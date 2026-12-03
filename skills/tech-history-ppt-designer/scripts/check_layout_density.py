#!/usr/bin/env python3
"""Check layout-density contracts in visual-manifest.json.

This is a contract linter, not a substitute for visual review.
"""
import json
import sys
from collections import Counter
from pathlib import Path

VALID_ROLES = {"focus", "breathing", "transition", "anticipation", "speaker-safe", "image-protection"}


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: check_layout_density.py visual-manifest.json", file=sys.stderr)
        return 2
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    errors = []
    signatures = []
    for slide in data.get("slides", []):
        page = slide.get("page", "?")
        c = slide.get("negative_space_contract")
        if not isinstance(c, dict):
            errors.append(f"page {page}: missing negative_space_contract")
            continue
        signatures.append(c.get("repeated_module_signature", "none"))
        for item in c.get("intentional_negative_space", []):
            if item.get("role") not in VALID_ROLES:
                errors.append(f"page {page}: invalid negative space role {item.get('role')}")
        if c.get("unassigned_voids") and slide.get("qa", {}).get("accidental_dead_zone_free") is True:
            errors.append(f"page {page}: unassigned_voids not empty but accidental_dead_zone_free=true")
        if c.get("support_layer_count", 0) > 1 and c.get("density_mode") == "speaker-led":
            errors.append(f"page {page}: speaker-led slide has more than one support layer")
    for i in range(len(signatures)-2):
        sig = signatures[i]
        if sig not in (None, "none") and signatures[i:i+3] == [sig, sig, sig]:
            errors.append(f"pages {i+1}-{i+3}: repeated layout signature '{sig}' three times")
    if errors:
        for e in errors:
            print("ERROR:", e, file=sys.stderr)
        return 1
    print(f"PASS: {len(signatures)} slide density contracts checked")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
