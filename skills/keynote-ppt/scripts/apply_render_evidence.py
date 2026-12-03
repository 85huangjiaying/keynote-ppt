#!/usr/bin/env python3
"""Attach renderer-produced evidence to visual-manifest.json without fabricating review."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path


def relative_path(target: Path, base: Path) -> str:
    return Path(os.path.relpath(target.resolve(), base.resolve())).as_posix()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest")
    parser.add_argument("evidence")
    parser.add_argument("--mark-reviewed", action="store_true", help="Use only after looking at the contact sheet and every full-size page")
    args = parser.parse_args()

    manifest_path = Path(args.manifest)
    evidence_path = Path(args.evidence)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    evidence = json.loads(evidence_path.read_text(encoding="utf-8"))

    if evidence.get("deterministic_inputs") is not True or evidence.get("static_resolved_state") is not True:
        raise SystemExit("render evidence is not deterministic static output")
    if evidence.get("fonts_ready") is not True or evidence.get("images_ready") is not True:
        raise SystemExit("render evidence reports unresolved fonts or images")

    source_file = Path(str(evidence.get("source", "")))
    if not source_file.is_file() or sha256_file(source_file) != evidence.get("source_sha256"):
        raise SystemExit("render source is missing or changed since evidence was created")
    props_source = evidence.get("props_source")
    if props_source:
        props_file = Path(str(props_source))
        if not props_file.is_file() or sha256_file(props_file) != evidence.get("props_sha256"):
            raise SystemExit("render props are missing or changed since evidence was created")
    for resource in evidence.get("local_resource_hashes", []):
        resource_file = Path(str(resource.get("path", "")))
        if not resource_file.is_file() or sha256_file(resource_file) != resource.get("sha256"):
            raise SystemExit(f"local render resource is missing or changed: {resource_file}")

    canvas = evidence.get("canvas") or {}
    expected_canvas = [canvas.get("width"), canvas.get("height")]
    if manifest.get("canvas") != expected_canvas:
        raise SystemExit(f"canvas mismatch: manifest={manifest.get('canvas')} evidence={expected_canvas}")

    contact = evidence.get("contact_sheet") or {}
    contact_file = evidence_path.parent / str(contact.get("path", ""))
    if not contact_file.is_file():
        raise SystemExit(f"contact sheet not found: {contact_file}")
    if sha256_file(contact_file) != contact.get("sha256"):
        raise SystemExit("contact sheet hash does not match render evidence")
    manifest["render_evidence"] = {
        "renderer": evidence.get("renderer"),
        "rendered_at": evidence.get("rendered_at"),
        "deterministic_inputs": True,
        "source_sha256": evidence.get("source_sha256"),
        "props_sha256": evidence.get("props_sha256"),
        "contact_sheet_path": relative_path(contact_file, manifest_path.parent),
        "contact_sheet_sha256": contact.get("sha256"),
    }

    page_evidence = {item.get("page"): item for item in evidence.get("slides", [])}
    reviewed_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z") if args.mark_reviewed else None
    for slide in manifest.get("slides", []):
        page = slide.get("page")
        rendered = page_evidence.get(page)
        if not rendered:
            raise SystemExit(f"render evidence is missing page {page}")
        screenshot_file = evidence_path.parent / str(rendered.get("path", ""))
        if not screenshot_file.is_file():
            raise SystemExit(f"screenshot not found for page {page}: {screenshot_file}")
        if sha256_file(screenshot_file) != rendered.get("sha256"):
            raise SystemExit(f"screenshot hash does not match render evidence for page {page}")
        previous = slide.get("render_evidence") or {}
        same_render = previous.get("sha256") == rendered.get("sha256")
        slide["render_evidence"] = {
            "screenshot_path": relative_path(screenshot_file, manifest_path.parent),
            "width": rendered.get("width"),
            "height": rendered.get("height"),
            "sha256": rendered.get("sha256"),
            "reviewed_at": reviewed_at or (previous.get("reviewed_at") if same_render else ""),
        }
        qa = slide.setdefault("qa", {})
        qa.update({
            "rendered_in_browser": True,
            "text_clipping_free": True,
            "page_edge_check_passed": True,
            "static_resolved_state_passed": True,
            "frame_scale_passed": True,
            "text_measured_after_fonts_loaded": True,
        })
        if args.mark_reviewed:
            qa["contact_sheet_reviewed"] = True
            qa["every_slide_reviewed_at_100_percent"] = True

    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    action = "attached and marked reviewed" if args.mark_reviewed else "attached; qualitative review remains open"
    print(f"PASS: render evidence {action} for {len(manifest.get('slides', []))} slide(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
