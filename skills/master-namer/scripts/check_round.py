"""Check fresh proposals against a decision's ledger, or record a reviewed batch."""

import argparse
import json
import os
from pathlib import Path
import sys
import tempfile
import unicodedata

if __name__ == "__main__":
    sys.dont_write_bytecode = True
from name_inputs import array, comparison_key, decode, display, fields


GROUPS = ("candidates", "rejected", "incumbents", "variants")
TOP = ("rounds", "objective", "criteria", "brief", "project", "metadata", "rivals")


def form_keys(name):
    exact = comparison_key(name)
    compatible = unicodedata.normalize("NFKC", exact).casefold()
    joined = "".join(c for c in compatible if not c.isspace()
                     and unicodedata.category(c) not in {"Pd", "Cf"}
                     and not ("\ufe00" <= c <= "\ufe0f" or "\U000e0100" <= c <= "\U000e01ef"))
    bare = "".join(c for c in unicodedata.normalize("NFD", joined) if c.isalnum())
    return exact, compatible, joined, bare


def one_edit_or_swap(left, right):
    """Single insertion, deletion, substitution or adjacent transposition."""
    if len(left) > len(right):
        left, right = right, left
    if len(left) < 4 or len(right) > len(left) + 1:
        return False
    for i, (a, b) in enumerate(zip(left, right)):
        if a != b:
            if len(left) != len(right):
                return left[i:] == right[i + 1:]
            return (left[i + 1:] == right[i + 1:]
                    or (left[i:i + 2] == right[i:i + 2][::-1]
                        and left[i + 2:] == right[i + 2:]))
    return len(left) != len(right)


def match_kind(first, second):
    levels = ("repeat", "review_compatibility", "review_spacing_hyphen_or_format",
              "review_marks_or_punctuation")
    for kind, a, b in zip(levels, first, second):
        if a and a == b:
            return kind
    if one_edit_or_swap(first[-1], second[-1]):
        return "review_spelling"
    return None


def entry(value, path):
    if isinstance(value, str):
        value = {"name": value}
    fields(value, ("name", "spoken", "concept"), path)
    name = display(value.get("name"), f"{path}.name")
    # Keys describe human-supplied readings and premises. Never infer them from letters.
    sounds = set()
    if "spoken" in value:
        for i, sound in enumerate(array(value["spoken"], f"{path}.spoken")):
            sounds.add(unicodedata.normalize("NFC", display(sound, f"{path}.spoken[{i}]")))
        if not sounds:
            raise ValueError(f"{path}.spoken must contain a reading when supplied")
    concept = comparison_key(display(value["concept"], f"{path}.concept")) if "concept" in value else None
    return path, name, form_keys(name), sounds, concept


def round_entries(record, path):
    fields(record, (*GROUPS, "notes"), path)
    if "notes" in record and not isinstance(record["notes"], str):
        raise ValueError(f"{path}.notes must be text")
    entries = []
    for group in GROUPS:
        group_path = f"{path}.{group}"
        for i, item in enumerate(array(record.get(group, []), group_path)):
            entries.append(entry(item, f"{group_path}[{i}]"))
    if not entries:
        raise ValueError(f"{path} requires at least one recorded form")
    return entries


def history_entries(history):
    fields(history, TOP, "history (put other project details under metadata)")
    if "metadata" in history and not isinstance(history["metadata"], dict):
        raise ValueError("history.metadata must be an object")
    for i, rival in enumerate(array(history.get("rivals", []), "history.rivals")):
        display(rival, f"history.rivals[{i}]")
    entries = []
    for i, record in enumerate(array(history.get("rounds"), "history.rounds")):
        entries.extend(round_entries(record, f"history.rounds[{i}]"))
    return entries


def check_round(history, draft):
    seen = history_entries(history)
    if not array(draft, "draft"):
        raise ValueError("draft must contain at least one name")
    findings = []
    for i, value in enumerate(draft):
        current = entry(value, f"draft[{i}]")
        _, name, keys, sounds, concept = current
        matches = []
        for location, previous, other_keys, other_sounds, other_concept in seen:
            kinds = [match_kind(keys, other_keys)]
            if sounds & other_sounds:
                kinds.append("review_spoken")
            if concept and concept == other_concept:
                kinds.append("review_concept")
            for kind in filter(None, kinds):
                matches.append({"kind": kind, "at": location, "name": previous})
        if matches:
            findings.append({"draft_index": i, "name": name, "matches": matches})
        seen.append(current)
    return findings


def record_round(path, original, history, record):
    """Single-writer append. Check the original again just before atomic replacement."""
    if path.is_symlink():
        raise ValueError("record directly in a regular ledger file, not a symlink")
    history_entries(history)
    round_entries(record, "record")
    history["rounds"].append(record)
    content = json.dumps(history, ensure_ascii=False, allow_nan=False, indent=2) + "\n"
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as handle:
        temp = Path(handle.name)
    try:
        temp.write_bytes(content.encode("utf-8"))
        if path.read_bytes() != original:
            raise ValueError("ledger changed during append, recheck and retry")
        os.replace(temp, path)
    finally:
        if temp.exists():
            temp.unlink()
    return {"recorded_index": len(history["rounds"]) - 1}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("history", type=Path, help="existing UTF-8 ledger with a rounds array")
    parser.add_argument("input", type=Path, help="draft array, or one round object with --record")
    parser.add_argument("--record", action="store_true",
                        help="append a reviewed record instead of screening a fresh draft")
    args = parser.parse_args()
    try:
        original = args.history.read_bytes()
        history = decode(original)
        data = decode(args.input.read_bytes())
        if args.record:
            print(json.dumps(record_round(args.history, original, history, data)))
            return 0
        findings = check_round(history, data)
    except (OSError, ValueError, RecursionError) as error:
        parser.error(str(error))
    print(json.dumps(findings, ensure_ascii=True, indent=2))
    return int(bool(findings))


if __name__ == "__main__":
    sys.exit(main())
