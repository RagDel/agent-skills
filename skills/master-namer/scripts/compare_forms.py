"""Compare written name forms in a specified set. Uses only the Python standard library."""

import argparse
import json
import random
import sys
import unicodedata
from pathlib import Path


if __name__ == "__main__":
    sys.dont_write_bytecode = True
from name_inputs import array, comparison_key, decode, display, fields


def edit_distance(first, second):
    """Count insertions, deletions and substitutions of Unicode code points."""
    previous = list(range(len(second) + 1))
    for i, left in enumerate(first, start=1):
        current = [i]
        for j, right in enumerate(second, start=1):
            current.append(min(current[-1] + 1, previous[j] + 1, previous[j - 1] + (left != right)))
        previous = current
    return previous[-1]


def read_forms(data, field):
    values = array(data.get(field, []), field)
    return [{"group": field, "index": i, "form": display(s, f"{field}[{i}]")}
            for i, s in enumerate(values)]


def compare(candidate, others, prefix):
    surface = unicodedata.normalize("NFC", candidate["form"])
    key = comparison_key(surface)
    distances = [(edit_distance(key, comparison_key(item["form"])), item) for item in others]
    nearest = min((distance for distance, _ in distances), default=None)
    result = {
        **candidate,
        "length_nfc_code_points": len(surface),
        "whitespace_token_count": len(surface.split()),
        "compared_with": len(others),
        "min_edit_distance": nearest,
        "nearest": [item for distance, item in distances if distance == nearest],
    }
    if prefix is not None:
        visible = surface[:prefix]
        result["visible_prefix"] = visible
        result["prefix_collisions"] = [
            item for item in others
            if comparison_key(unicodedata.normalize("NFC", item["form"])[:prefix]) == comparison_key(visible)
        ]
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="UTF-8 JSON with candidates and optional rivals arrays")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--prefix", type=int, help="simulate showing the first N NFC code points")
    mode.add_argument("--shuffle", action="store_true", help="emit only shuffled public candidates")
    args = parser.parse_args()
    if args.prefix is not None and args.prefix < 1:
        parser.error("--prefix must be positive")
    try:
        data = decode(args.input.read_bytes())
        fields(data, ("candidates", "rivals"), "input")
        candidates = read_forms(data, "candidates")
        rivals = read_forms(data, "rivals")
        if not candidates:
            raise ValueError("supply at least one candidate")
    except (OSError, ValueError, RecursionError) as error:
        parser.error(str(error))

    if args.shuffle:
        names = [item["form"] for item in candidates]
        random.SystemRandom().shuffle(names)
        print(json.dumps(names, ensure_ascii=True, indent=2))
        return 0

    # Alternatives under consideration and names already in use have different consequences.
    results = []
    for i, candidate in enumerate(candidates):
        results.append({
            "candidate": candidate["form"],
            "existing_rivals": compare(candidate, rivals, args.prefix),
            "other_proposals": compare(candidate, candidates[:i] + candidates[i + 1:], args.prefix),
        })
    sys.stdout.write(json.dumps(results, ensure_ascii=True, indent=2) + "\n")


if __name__ == "__main__":
    main()
