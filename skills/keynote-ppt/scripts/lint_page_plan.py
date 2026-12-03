#!/usr/bin/env python3
"""Validate the persistent page storyboard and lifecycle."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

STATUSES = ["outline", "wireframe", "visual", "qa", "locked"]
ROLES = {"cover", "section", "claim", "evidence", "comparison", "mechanism", "data", "case", "closure"}
VISUAL_PRESETS = {"launch", "luminous"}
# 关系键与 references/why-it-works.md §2 查表一一对应
RELATIONS = {
    "convergence", "divergence", "attrition", "routing", "layers", "containment", "cycle", "intersection",
    "progression", "growth", "share", "comparison", "scale", "transformation", "ecosystem", "single_number",
    "vision", "outlier", "route", "timeline",
}
PLACEHOLDERS = re.compile(r"\b(?:lorem|ipsum|tbd|todo|placeholder)\b|真实标题|本页完整结论", re.I)


SKILL_ROOT = Path(__file__).resolve().parent.parent
CARD_ROOTS = {
    "usr": SKILL_ROOT / "references" / "launch-prompt-cards" / "usr",
    "apl": SKILL_ROOT / "references" / "launch-prompt-cards" / "apl",
    "pin": SKILL_ROOT / "references" / "visual-library" / "pinterest-669277194642234337" / "deep",
    "dv": SKILL_ROOT / "references" / "visual-library" / "pinterest-search-dataviz" / "deep",
}


def check_reference_cards(prefix: str, cards: object, errors: list[str]) -> None:
    """生成阶段只读结构化提示词卡，不读原图（references/launch-lessons.md §17）。"""
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from lint_reference_analysis import check as check_card

    if not isinstance(cards, list) or not cards:
        errors.append(f"{prefix}: visual_contract.reference_cards must list ≥1 prompt card (usr:01, apl:017, pin:073, dv:012); no fitting card → write the card first, never open the original image while generating")
        return
    for card in cards:
        ns, _, cid = str(card).rpartition(":")
        root = CARD_ROOTS.get(ns)
        path = root / f"{cid}.json" if root else None
        if not path or not path.exists():
            errors.append(f"{prefix}: reference card {card!r} does not exist; write it to the prompt-card standard before generating")
            continue
        for err in check_card(path):
            errors.append(f"{prefix}: reference card {card!r} is too thin, enrich it before use: {err}")


def check_visual_contract(prefix: str, contract: object, errors: list[str]) -> None:
    """why-it-works.md §0.2：关系 → 形 → 编码 → 唯一的光 → 降级，五项都要写成可审的句子。"""
    if not isinstance(contract, dict):
        errors.append(f"{prefix}: visual_contract must be an object (see references/why-it-works.md §0.2)")
        return
    if contract.get("relation") not in RELATIONS:
        errors.append(f"{prefix}: visual_contract.relation must be one of the §2 relation keys, got {contract.get('relation')!r}")
    if not str(contract.get("form", "")).strip():
        errors.append(f"{prefix}: visual_contract.form must name the family or template")
    encoding = contract.get("encoding")
    if not isinstance(encoding, dict) or not any(str(v).strip() for v in encoding.values()):
        errors.append(f"{prefix}: visual_contract.encoding must map visual channels to the data they encode")
    focus = str(contract.get("focus", "")).strip()
    if len(focus) < 6 or PLACEHOLDERS.search(focus):
        errors.append(f"{prefix}: visual_contract.focus must say what the single brightest element is and why")
    demoted = contract.get("demoted")
    if not isinstance(demoted, list) or not any(str(v).strip() for v in demoted):
        errors.append(f"{prefix}: visual_contract.demoted must list how reference elements are demoted (or '无：单主体页')")


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: lint_page_plan.py page-plan.json", file=sys.stderr)
        return 2
    path = Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    errors: list[str] = []
    if not data.get("message") or not data.get("narrative_arc") or not data.get("audience"):
        errors.append("project must declare audience, message, and narrative_arc")
    pages = data.get("pages")
    if not isinstance(pages, list) or not pages:
        errors.append("pages must be a non-empty list")
        pages = []
    preset = data.get("preset")
    if preset is not None and preset not in VISUAL_PRESETS | {"general"}:
        errors.append(f"project preset must be one of launch/luminous/general, got {preset!r}")
    seen_pages: set[int] = set()
    seen_ids: set[str] = set()
    for index, page in enumerate(pages, 1):
        number = page.get("page", index)
        page_id = str(page.get("id", ""))
        prefix = f"page {number}"
        if not isinstance(number, int) or number < 1 or number in seen_pages:
            errors.append(f"{prefix}: page number must be a unique positive integer")
        seen_pages.add(number)
        if not page_id or page_id in seen_ids:
            errors.append(f"{prefix}: id must be non-empty and unique")
        seen_ids.add(page_id)
        if page.get("status") not in STATUSES:
            errors.append(f"{prefix}: unsupported status {page.get('status')!r}")
        if page.get("role") not in ROLES:
            errors.append(f"{prefix}: unsupported role {page.get('role')!r}")
        if not page.get("claim") or PLACEHOLDERS.search(str(page.get("claim", ""))):
            errors.append(f"{prefix}: claim is missing or still placeholder copy")
        copy = page.get("real_copy")
        if not isinstance(copy, dict) or not any(str(value).strip() for value in copy.values()):
            errors.append(f"{prefix}: real_copy must contain real text")
        elif any(PLACEHOLDERS.search(str(value)) for value in copy.values()):
            errors.append(f"{prefix}: real_copy still contains placeholder text")
        if not page.get("source") and page.get("role") in {"evidence", "data", "case"}:
            errors.append(f"{prefix}: evidence/data/case page requires source")
        status_index = STATUSES.index(page.get("status")) if page.get("status") in STATUSES else 0
        if status_index >= STATUSES.index("wireframe"):
            if not page.get("primary_focal") or not page.get("locked_invariants"):
                errors.append(f"{prefix}: wireframe or later requires primary_focal and locked_invariants")
            if "visual_contract" in page or preset in VISUAL_PRESETS:
                if "visual_contract" not in page:
                    errors.append(f"{prefix}: {preset} preset requires visual_contract from wireframe on (references/why-it-works.md §0.2)")
                else:
                    check_visual_contract(prefix, page["visual_contract"], errors)
                    if preset in VISUAL_PRESETS and isinstance(page["visual_contract"], dict):
                        check_reference_cards(prefix, page["visual_contract"].get("reference_cards"), errors)
        if status_index >= STATUSES.index("qa") and not page.get("review_notes"):
            errors.append(f"{prefix}: qa or locked page requires review_notes")
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        print(f"FAILED: {len(errors)} issue(s)", file=sys.stderr)
        return 1
    print(f"PASS: {len(pages)} page(s) have valid lifecycle, real copy, and review state")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
