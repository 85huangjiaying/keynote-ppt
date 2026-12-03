#!/usr/bin/env python3
"""Lint visual-manifest.json before user-facing delivery."""
from __future__ import annotations

import json
import hashlib
import re
import struct
import sys
from pathlib import Path

REQUIRED_QA = [
    "rendered_in_browser",
    "contact_sheet_reviewed",
    "every_slide_reviewed_at_100_percent",
    "title_overlap_free",
    "text_clipping_free",
    "subject_crop_safe",
    "hard_image_edges_free",
    "diagram_connections_valid",
    "page_edge_check_passed",
    "export_matches_preview",
    "color_source_declared",
    "default_blue_purple_palette_absent_or_justified",
    "high_chroma_area_controlled",
    "grayscale_hierarchy_passed",
    "negative_space_intent_declared",
    "accidental_dead_zone_free",
    "support_layer_semantic",
    "title_content_gap_safe",
    "repeated_layout_signature_controlled",
    "visual_weight_balanced",
    "editable_delivery_or_exception_declared",
    "static_resolved_state_passed",
    "frame_scale_passed",
    "web_chrome_absent",
    "text_measured_after_fonts_loaded",
    "real_copy_wireframe_reviewed",
    "page_plan_linted",
    "page_lifecycle_current",
    "design_adherence_passed",
    "parameter_stress_passed_or_not_applicable",
    "review_notes_recorded",
    "subject_identity_preserved",
    "image_treatment_family_consistent",
    "outline_shadow_geometry_consistent",
    "texture_scope_respected",
    "sticker_treatment_justified_or_not_applicable",
]

REQUIRED_COLOR = [
    "color_source",
    "neutral_base",
    "primary_accent",
    "high_chroma_area_target",
    "purple_usage",
    "cyan_usage",
    "gradient_meaning",
    "color_semantics",
]

FRAME_ROLES = {
    "cover", "section", "claim", "evidence", "comparison", "mechanism",
    "data", "case", "closure",
}

COMPOSITION_POSTURES = {
    "centered", "rule-of-thirds", "asymmetric", "split", "layered",
    "strip", "custom",
}

IMAGE_OBJECT_MODES = {
    "full-bleed", "evidence-frame", "photographic-cutout",
    "material-collage", "texture-field",
}

INTEGRITY_LOCKS = {
    "pixel-faithful", "color-faithful", "crop-only", "conceptual",
}

EXTRACTION_MODES = {"alpha-cutout", "crop", "none"}

EDGE_LANGUAGES = {
    "native", "clean-scissor", "paper-border", "torn",
    "soft-feather", "geometric-mask",
}

SUPPORT_SUBSTRATES = {
    "none", "paper-offset", "color-field", "shadow-only", "material-plate",
}

TEXTURE_SCOPES = {"none", "background-only", "support-only", "all-noncritical"}

def fail(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)


def resolve_evidence_path(manifest_path: Path, value: object) -> Path | None:
    if not isinstance(value, str) or not value.strip():
        return None
    candidate = Path(value)
    return candidate if candidate.is_absolute() else manifest_path.parent / candidate


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def png_size(path: Path) -> tuple[int, int] | None:
    try:
        with path.open("rb") as handle:
            header = handle.read(24)
        if header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
            return None
        return struct.unpack(">II", header[16:24])
    except OSError:
        return None


def valid_bbox(value: object) -> bool:
    return (
        isinstance(value, list)
        and len(value) == 4
        and all(isinstance(v, (int, float)) for v in value)
        and all(0 <= v <= 1 for v in value)
        and value[0] + value[2] <= 1.0001
        and value[1] + value[3] <= 1.0001
    )


def valid_iso_timestamp(value: object) -> bool:
    return isinstance(value, str) and bool(
        re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})", value)
    )

def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: lint_visual_manifest.py visual-manifest.json", file=sys.stderr)
        return 2
    path = Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    errors = 0

    canvas = data.get("canvas")
    if not (
        isinstance(canvas, list)
        and len(canvas) == 2
        and all(isinstance(v, int) and v > 0 for v in canvas)
    ):
        fail("canvas must be [width,height] with positive integer values")
        errors += 1
        canvas = [0, 0]

    deck_evidence = data.get("render_evidence")
    if not isinstance(deck_evidence, dict):
        fail("missing render_evidence for the deck")
        errors += 1
    else:
        if not deck_evidence.get("renderer"):
            fail("render_evidence missing renderer")
            errors += 1
        if deck_evidence.get("deterministic_inputs") is not True:
            fail("render_evidence.deterministic_inputs must be true")
            errors += 1
        if not valid_iso_timestamp(deck_evidence.get("rendered_at")):
            fail("render_evidence.rendered_at must be an ISO-8601 timestamp")
            errors += 1
        contact_path = resolve_evidence_path(path, deck_evidence.get("contact_sheet_path"))
        if contact_path is None or not contact_path.is_file():
            fail("render_evidence.contact_sheet_path does not exist")
            errors += 1
        else:
            expected_hash = str(deck_evidence.get("contact_sheet_sha256", "")).lower()
            actual_hash = sha256_file(contact_path)
            if expected_hash != actual_hash:
                fail("render_evidence.contact_sheet_sha256 does not match the file")
                errors += 1

    color = data.get("color_contract")
    if not isinstance(color, dict):
        fail("missing color_contract")
        errors += 1
    else:
        for key in REQUIRED_COLOR:
            if key not in color:
                fail(f"color_contract missing {key}")
                errors += 1
        if color.get("color_source") in (None, "", "generic-ai", "default-tech"):
            fail("color_source may not be generic-ai/default-tech")
            errors += 1
        if color.get("purple_usage") == "generic-atmosphere" or color.get("cyan_usage") == "generic-atmosphere":
            fail("cyan/purple may not be declared as generic atmosphere")
            errors += 1

    slides = data.get("slides")
    if not isinstance(slides, list) or not slides:
        fail("slides must be a non-empty list")
        return 1

    for i, slide in enumerate(slides, 1):
        page = slide.get("page", i)
        if not slide.get("claim"):
            fail(f"page {page}: missing claim")
            errors += 1
        frame = slide.get("frame_contract")
        if not isinstance(frame, dict):
            fail(f"page {page}: missing frame_contract")
            errors += 1
        else:
            if frame.get("frame_role") not in FRAME_ROLES:
                fail(f"page {page}: unsupported frame_contract.frame_role")
                errors += 1
            if not frame.get("resolved_state"):
                fail(f"page {page}: frame_contract missing resolved_state")
                errors += 1
            if frame.get("composition_posture") not in COMPOSITION_POSTURES:
                fail(f"page {page}: unsupported frame_contract.composition_posture")
                errors += 1
            if not frame.get("primary_focal"):
                fail(f"page {page}: frame_contract missing primary_focal")
                errors += 1
            if not valid_bbox(frame.get("focal_bbox_norm")):
                fail(f"page {page}: frame_contract.focal_bbox_norm must be a normalized [x,y,w,h]")
                errors += 1
            scale_roles = frame.get("scale_roles")
            if not isinstance(scale_roles, dict) or any(not scale_roles.get(key) for key in ("macro", "meso", "micro")):
                fail(f"page {page}: frame_contract.scale_roles must declare macro, meso, and micro")
                errors += 1
            if not isinstance(frame.get("editable_props"), list):
                fail(f"page {page}: frame_contract.editable_props must be a list")
                errors += 1
            if frame.get("editable_props") and not frame.get("prop_schema_path"):
                fail(f"page {page}: editable frame requires frame_contract.prop_schema_path")
                errors += 1
            if not isinstance(frame.get("stress_cases"), list):
                fail(f"page {page}: frame_contract.stress_cases must be a list")
                errors += 1
            if not isinstance(frame.get("locked_invariants"), list) or not frame.get("locked_invariants"):
                fail(f"page {page}: frame_contract.locked_invariants must be a non-empty list")
                errors += 1
            if not isinstance(frame.get("anti_ai_negative"), list) or not frame.get("anti_ai_negative"):
                fail(f"page {page}: frame_contract.anti_ai_negative must be a non-empty list")
                errors += 1

        evidence = slide.get("render_evidence")
        if not isinstance(evidence, dict):
            fail(f"page {page}: missing render_evidence")
            errors += 1
        else:
            screenshot_path = resolve_evidence_path(path, evidence.get("screenshot_path"))
            if screenshot_path is None or not screenshot_path.is_file():
                fail(f"page {page}: render_evidence.screenshot_path does not exist")
                errors += 1
            else:
                actual_size = png_size(screenshot_path)
                if actual_size is None:
                    fail(f"page {page}: render evidence must be a valid PNG")
                    errors += 1
                else:
                    stated_size = (evidence.get("width"), evidence.get("height"))
                    if stated_size != actual_size:
                        fail(f"page {page}: render evidence dimensions do not match the PNG")
                        errors += 1
                    if canvas != [0, 0] and list(actual_size) != canvas:
                        fail(f"page {page}: screenshot dimensions do not match canvas")
                        errors += 1
                expected_hash = str(evidence.get("sha256", "")).lower()
                actual_hash = sha256_file(screenshot_path)
                if expected_hash != actual_hash:
                    fail(f"page {page}: render_evidence.sha256 does not match the PNG")
                    errors += 1
            if not valid_iso_timestamp(evidence.get("reviewed_at")):
                fail(f"page {page}: render_evidence.reviewed_at must be an ISO-8601 timestamp")
                errors += 1
        hero = slide.get("hero_asset")
        if hero:
            bbox = hero.get("subject_bbox_norm")
            if not (isinstance(bbox, list) and len(bbox) == 4 and all(isinstance(v, (int, float)) for v in bbox)):
                fail(f"page {page}: hero_asset.subject_bbox_norm must be [x,y,w,h]")
                errors += 1
            elif any(v < 0 or v > 1 for v in bbox) or bbox[0] + bbox[2] > 1.0001 or bbox[1] + bbox[3] > 1.0001:
                fail(f"page {page}: subject bbox is outside normalized image bounds")
                errors += 1
            for key in ["focal_point_norm", "must_preserve", "recommended_layout", "mask_direction"]:
                if key not in hero:
                    fail(f"page {page}: hero_asset missing {key}")
                    errors += 1
            image_object = hero.get("image_object_contract")
            if not isinstance(image_object, dict):
                fail(f"page {page}: hero_asset missing image_object_contract")
                errors += 1
            else:
                if image_object.get("object_mode") not in IMAGE_OBJECT_MODES:
                    fail(f"page {page}: unsupported image object_mode")
                    errors += 1
                if image_object.get("integrity_lock") not in INTEGRITY_LOCKS:
                    fail(f"page {page}: unsupported image integrity_lock")
                    errors += 1
                if image_object.get("extraction_mode") not in EXTRACTION_MODES:
                    fail(f"page {page}: unsupported image extraction_mode")
                    errors += 1
                if image_object.get("edge_language") not in EDGE_LANGUAGES:
                    fail(f"page {page}: unsupported image edge_language")
                    errors += 1
                if image_object.get("support_substrate") not in SUPPORT_SUBSTRATES:
                    fail(f"page {page}: unsupported image support_substrate")
                    errors += 1
                if image_object.get("texture_scope") not in TEXTURE_SCOPES:
                    fail(f"page {page}: unsupported image texture_scope")
                    errors += 1
                for key in ["occlusion_plan", "family_id", "source_preservation"]:
                    if not isinstance(image_object.get(key), str) or not image_object.get(key).strip():
                        fail(f"page {page}: image_object_contract missing {key}")
                        errors += 1
                edge_width = image_object.get("edge_width_px_at_1600")
                if not isinstance(edge_width, (int, float)) or not 0 <= edge_width <= 80:
                    fail(f"page {page}: edge_width_px_at_1600 must be between 0 and 80")
                    errors += 1
                mode = image_object.get("object_mode")
                extraction = image_object.get("extraction_mode")
                if mode in {"photographic-cutout", "material-collage"} and extraction != "alpha-cutout":
                    fail(f"page {page}: {mode} requires alpha-cutout extraction")
                    errors += 1
                if mode == "evidence-frame" and extraction == "alpha-cutout":
                    fail(f"page {page}: evidence-frame may not use alpha-cutout extraction")
                    errors += 1
                shadow = image_object.get("shadow_geometry")
                if shadow not in (None, "none"):
                    if not isinstance(shadow, dict):
                        fail(f"page {page}: shadow_geometry must be an object, null, or 'none'")
                        errors += 1
                    else:
                        direction = shadow.get("direction_deg")
                        offset = shadow.get("offset_px")
                        blur = shadow.get("blur_px")
                        opacity = shadow.get("opacity")
                        if not isinstance(direction, (int, float)) or not 0 <= direction <= 360:
                            fail(f"page {page}: shadow direction_deg must be between 0 and 360")
                            errors += 1
                        if not (isinstance(offset, list) and len(offset) == 2 and all(isinstance(v, (int, float)) for v in offset)):
                            fail(f"page {page}: shadow offset_px must be [x,y]")
                            errors += 1
                        if not isinstance(blur, (int, float)) or not 0 <= blur <= 120:
                            fail(f"page {page}: shadow blur_px must be between 0 and 120")
                            errors += 1
                        if not isinstance(opacity, (int, float)) or not 0 <= opacity <= 1:
                            fail(f"page {page}: shadow opacity must be between 0 and 1")
                            errors += 1
        neg = slide.get("negative_space_contract")
        if not isinstance(neg, dict):
            fail(f"page {page}: missing negative_space_contract")
            errors += 1
        else:
            for key in ["density_mode", "primary_reading_task", "title_bbox_norm", "primary_content_bbox_norm", "hero_bbox_norm", "intentional_negative_space", "unassigned_voids", "visual_weight_balance", "support_layer_count", "repeated_module_signature"]:
                if key not in neg:
                    fail(f"page {page}: negative_space_contract missing {key}")
                    errors += 1
            if neg.get("density_mode") not in ("speaker-led", "reading-first"):
                fail(f"page {page}: density_mode must be speaker-led or reading-first")
                errors += 1
            for bbox_key in ["title_bbox_norm", "primary_content_bbox_norm", "hero_bbox_norm"]:
                bbox = neg.get(bbox_key)
                if not (isinstance(bbox, list) and len(bbox) == 4 and all(isinstance(v, (int, float)) for v in bbox)):
                    fail(f"page {page}: {bbox_key} must be [x,y,w,h]")
                    errors += 1
                elif any(v < 0 or v > 1 for v in bbox) or bbox[0] + bbox[2] > 1.0001 or bbox[1] + bbox[3] > 1.0001:
                    fail(f"page {page}: {bbox_key} outside normalized canvas")
                    errors += 1
            if neg.get("support_layer_count") not in (0, 1, 2):
                fail(f"page {page}: support_layer_count must be 0, 1, or 2")
                errors += 1
        qa = slide.get("qa", {})
        for gate in REQUIRED_QA:
            if qa.get(gate) is not True:
                fail(f"page {page}: QA gate {gate} is not true")
                errors += 1
    if errors:
        print(f"FAILED: {errors} issue(s)", file=sys.stderr)
        return 1
    print(f"PASS: {len(slides)} slide(s) satisfy subject, color, density, and release gates")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
