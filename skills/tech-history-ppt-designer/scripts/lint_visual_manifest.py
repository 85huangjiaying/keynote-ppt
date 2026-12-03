#!/usr/bin/env python3
"""Lint visual-manifest.json before user-facing delivery."""
import json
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

def fail(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)

def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: lint_visual_manifest.py visual-manifest.json", file=sys.stderr)
        return 2
    path = Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    errors = 0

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
