# Resume and check a naming decision

## Scope and ownership

Read the supplied rejections, earlier work and existing ledger for this specific decision. Keep unrelated briefs separate. Preserve older suggestions even when the audience changes. A client veto differs from a draft that merely lost a comparison. Keep the distinction and any banned *directions* in notes. Keep live rivals in a separate comparison list. They may actually coexist with the winner.

For ongoing work with project files, reuse the established ledger or use `naming-history/<brief-slug>.json` in the relevant writable project. Keep the same slug across sessions. No project, a one-off chat, read-only work or a preference against files calls for conversation history only. Never write into the skill or research vault for ordinary naming work. State the actual scope if uniqueness matters. For quick or review-only requests use existing exclusions without creating a ledger.

## Data

Use UTF-8 JSON. Use strings for exact decimals or identifiers. The helpers reject duplicate keys, numbers that would change value on rewrite and invalid forms. Start an empty ledger with `{"rounds":[]}`. Here is a continuing one.

```json
{
  "objective": "Name one ferry service",
  "metadata": {"market": "English"},
  "rounds": [
    {"rejected": [{"name": "Knot", "spoken": ["not"], "concept": "rope pun"}],
     "notes": "Owner vetoed rope jokes."},
    {"candidates": ["Copper Quay"], "incumbents": ["Bellwether"]}
  ]
}
```

Each round takes one or more names across `candidates`, `rejected`, `incumbents` and `variants` arrays. Only include groups you need. Use optional text `notes` for reasons, variant parents, unresolved checks and the public shortlist. Save factual outcomes, without private deliberations. Top-level `objective`, `criteria`, `project` and `brief` are optional context. An optional top-level `rivals` array of strings is preserved as context. Check these separately with `compare_forms.py`. Put other project details under the `metadata` object. In a legacy ledger inspect unexpected fields before migrating a copy. Move actual name arrays into rounds. Only those arrays are screened.

Each entry can be the exact display string or an object with `name`, optional `spoken` (nonempty array of readings) and optional `concept` (one short premise tag). When sound or conceptual freshness matters, use consistent keys across old and new forms where feasible. Specify the variety in metadata or notes. Keys can be broad respellings or transcriptions using the same conventions. Spoken keys preserve case (stress or distinct sound symbols) and normalize to NFC. Concept keys ignore case. Match the *idea*, such as a pun on the fare, independently of the shape, such as a two-word command.

## Screen, resolve and record

Run these examples from the skill folder using Python 3.9+ and paths to the actual data files. When elsewhere use absolute script paths. Helpers need no packages or network. A fresh draft is just an array.

```json
["Copper-Quay", {"name":"Not","spoken":["not"]}, {"name":"Tie One On","concept":"rope pun"}, "Glass Ferry", "Glass Ferry"]
```

```sh
python scripts/check_round.py history.json draft.json
```

Read-only by default. Exit 0 means no flags, 1 means inspect the JSON matches and 2 means invalid input or file error. The example flags indices 0, 1, 2 and 4. Each match includes the earlier form and its zero-based location.

- `repeat` means NFC and case-folded equality. Carryovers are never fresh. Review flags cover compatibility characters, spacing, hyphens, formatting, variation selectors, diacritics, punctuation and a single edit or adjacent swap in stripped sequences of at least four characters. Review meaningful differences in the actual language.
- `review_spoken` and `review_concept` require matching supplied keys on both sides. The script does no speech or semantic inference. **Always** inspect sounds, shared stressed parts, abbreviations, translations, recurring metaphors and vetoes by hand too. Reject recycled ideas presented as new. Preserve legitimate family patterns and label requested variants with their parent.
- Check discarded attempts before replacements are forgotten. Record discarded forms in a separate round before retrying or include them at the front of the next screening array and resolve those matches. Recheck the whole revised slate. Keep previously accepted names out of fresh-only arrays.

For a continuing project, save all screened forms once per batch in one reviewed **round object**, including discards and non-fresh forms under their proper groups. An incumbent may reappear. Append it manually or use the following explicit write mode with a separate round file.

```sh
python scripts/check_round.py history.json round.json --record
```

This validates and appends the round, atomically replacing the existing ledger, and prints its index. It does **no screening** and does not deduplicate. Use one writer, reread the last round before retrying a write, and preserve the original before migration. Resume from the last recorded batch. A failed check is never evidence of freshness. If Python is unavailable, perform the corresponding comparisons manually, including within the draft, and describe any consequential gaps.

For actual coexisting rivals, written counts and a shuffled public list see [comparing forms](criteria.md#comparing-written-forms).
