# Criterion cards

Pick the rows the brief makes consequential. For each record **criterion · priority · target or comparator · evidence · result and unit · judgment**. Use the same anchors for every candidate. A score can be a count, a ratio, a distance, a categorical finding or a stated preference. Define any requested rating bands against a source or brief and show the underlying units. Set the denominator before seeing the responses. Keep eligible omissions and failures visible. Record missing follow-up separately and identify whether a rate uses the original cohort or only the people observed.

For creative merit use the [editorial tests](evaluation.md#positive-creative-case) alongside these measurements. If there are no audience observations, skip the response measures unless the user specifically asks for a study design.

## Direct inspection

| Criterion | Operation and usable result | Where the inference ends |
| --- | --- | --- |
| Compliance with the brief | Decompose hard conditions and preferences. Record satisfied, contradicted or unresolved for each, with the word, line, source or layout that decides it. Report “two confirmed of three specified, one unresolved” when appropriate. | A missing required feature can rule out a candidate even when it matches many preferences. A supplied lore convention can be checked. Felt authenticity needs a source, target readers, or an explicitly editorial judgment. |
| Fit in the actual surface | Apply the named operation to the exact public form. Use the specified unit for length, and compare visible output with the deployable reference. For pixel limits inspect the named font, size, locale and renderer. | A code-point count can settle only a compatible limit. Missing rendering, narrator or screen-reader output remains untested. |
| Collision and closest rivals | Freeze the set that can coexist. Inspect identities after the platform's actual transformation. Count exact collisions and name the rivals. Record minimum spelling distance, ties and exact homophones separately, with the sound transcription and variety if available. | Distance can identify rivals for testing. Equal distance does not imply equal confusion. Similarity between two mutually exclusive proposals has a different cost from a collision with an existing entity. |
| Naming system, story or offer | Check supplied faction, era, semantic anchors, family marker, portfolio hierarchy, tier and reveal boundary separately. Quote the particular line, root or published reference. Apply a rule to the phase and audience that can actually see it. | “The surname is visible before chapter four” can be verified. “Readers will guess the culprit” needs observation. If an interface always includes a descriptor, distinguish the bare name from this deployed form. |
| Construction, variants and novelty within a set | For words or proper names being combined, identify retained spans, shared sounds, constituent order and unintended parses. Count exact matches or reused stems among a stated peer set. Inventory attested and merely derivable aliases separately. | These can settle a construction brief. Origin, source recovery, perceived novelty and voluntary nickname adoption are distinct. A speaker can recover both source words and infer an unintended meaning. |

**Desk example.** If a menu shows the first seven characters, *Glass Harbor* and an existing *Glass Haven* both display as *Glass H*. One inspected collision is sufficient to miss an explicit distinct-label requirement. If *Glass* is a required family marker and both cities appear in full in a novel, the same shared word meets that condition. Whether a reader confuses the cities after a chapter break is unmeasured.

## Audience observations

| Criterion | Observation and raw units |
| --- | --- |
| First reading and production | Present the printed form once. Count accepted first readings / eligible readers, modal reading and share, plus rival pronunciations. Declare the local variants accepted. For effort after a model, record restarts / attempts and median cue-to-speech onset for correct trials with their count. |
| Heard repetition, spelling and lookup | After one audio exposure, count correct first repetitions, first spellings and first correct destination selections in their respective tasks. Record the mistaken form or destination, search surface and locale. Use separate groups when spelling practice or a correction could teach the next response. |
| Delayed form recall | Keep exposure, cue and delay equal. Ask for names before showing options. For a single answer per cue report mutually exclusive exact, approximate-only, wrong or intruded names, and omissions per eligible exposed respondent. For multi-response free recall, report target recovery and extra intrusions separately. Define accepted spellings or phonemes in advance. |
| Recognition and referent binding | On old/new trials report hits / target trials **and** false alarms / comparable lure trials. For identity, give the role, item or scene cue and ask for its name, or give a name and require selecting its bearer. Keep correct, specific wrong referent and omission counts. Record cue direction. |
| Liking and fit to a brief | For personal liking, collect an anchored judgment or counterbalanced pairwise wins, losses and ties. Ask a separate question for fit to the specified product, role or speaker relationship. Report segment and exposure. A single agent can make an editorial choice and label it accordingly. |
| Meaning, novelty and blend discovery | Ask for open associations before suggesting a trait. Blind-code intended and unwanted responses per eligible person. For blends ask for meaning before source guesses. Report A, B, both, intended relation, and frequent alternate readings. For perceived originality, compare with realistic peers in a fixed category and record prior familiarity. |
| Full form, voluntary use and aliases | Define eligible reference opportunities and what canonical and accepted forms mean in this scene. Code correct full names, correct alternate names, descriptions, omissions and wrong referents. For retention among correct uses, named references here mean full plus accepted alternative names for the right referent. Keep wrong names separate. Report named references / opportunities, full / named references, and full / opportunities. Track speaker, relationship, first mention, repetition and who introduced the alias. When named references = 0, full / named is undefined. |
| Transmission and persistence | Follow independent chains from the same starting form. At each handoff record the exact form and whether the right referent arrived. Show success among links reached and among all chains started. For later sessions record exposure, interval, opportunities and attrition. |
| Use-specific task | Specify the action, comparison set, unit and failure. Examples include the right waypoint from a call, the right ingredient for a recipe, matching a statement descriptor to a purchase, or correctly attributing a new product to its parent company. Report first correct selections / eligible opportunities, named confusions and median successful time where relevant. |

**Worked observation.** Suppose 30 eligible referrals yield 12 canonical names, 6 correct aliases, 9 descriptions and 3 omissions. Named use is 18/30, exact among named uses is 12/18, exact per opportunity is 12/30. The descriptions might still identify the company. To report successful identification, the receiver must supply evidence of which company was meant. Summing those three rates would count the same events repeatedly.

Report independent people, names and trials. For matched independent groups, raw rates and their difference can be useful even without a cutoff. Use intervals appropriate to the observations and recognize repeated measures or shared chains. If provided data are paired, a paired significance calculation needs the pairs. Preserve ties and disagreement. A matched descriptive difference alone does not establish a reliable population advantage. If rankings switch between groups or channels, show the separate decisions. [NIST on binomial intervals](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)

## Comparing written forms

Recompute each reported mechanical result on the final public spelling. The helper reports NFC code points and whitespace-delimited tokens. For example, “Where the Water Waits” contains four tokens. A hyphenated compound without whitespace is one token under this rule. Use the deployment's own tokenizer if it defines words differently. These counts establish neither reading time nor spoken effort.

For a supplied shortlist or roster, the Python 3.9+ helper accepts a UTF-8 JSON object with a nonempty string array `candidates` and optional string array `rivals`. These are the only fields. An example follows.

```json
{"candidates": ["Glass Harbor", "West Lift"], "rivals": ["Glass Haven", "East Lift"]}
```

From the skill directory run:

```sh
python scripts/compare_forms.py names.json --prefix 7
```

To get a clean review list, run `python scripts/compare_forms.py names.json --shuffle` instead. It emits only shuffled candidate strings. Decode the JSON to preserve the actual characters when presenting them. A shuffle can leave the order unchanged. Keep origins and intended meanings apart. For coexisting alternatives, supply the relevant neighbors separately during the decision. A shuffle alone cannot blind a reader who knows the names.

Omit the prefix option unless it represents the stated environment or an explicitly labeled simulation. The script compares each proposal to the existing rivals and, separately, to the other proposals. If candidates will all ship together, inspect the second group for actual conflicts too. It reports all ties for minimum unit-cost edit distance. A missing comparison set yields a null distance. It uses case folding and NFC, retains diacritics, punctuation and spaces, and measures Unicode code points. Prefixes are taken from the NFC surface before case folding. An application that strips accents, truncates by bytes, adds an ellipsis or uses variable-width glyphs requires its own check. No edit-distance cutoff has been validated here as a threshold for human confusion.

## Evidence behind the distinctions

A one-off aided trial and an unaided encounter can yield different results. Report whether a speaker spelled the name or the screen showed a hint. The audio-only brand experiments distinguish spelling recovery from recall. Liking and memory diverged in a controlled study of invented words. Experimental studies of blends measure source recognition; natural nickname-use counts require opportunities to refer. These results guide task selection. Rating thresholds must come from the deployment brief or an appropriate calibration sample. [Luna, Carnevale and Lerman on heard brand names](https://doi.org/10.1016/j.jcps.2012.02.003) · [Matzinger and Košić on appeal and memory](https://doi.org/10.1371/journal.pone.0336597) · [Seyfarth and Myslín on recovering blend sources](https://escholarship.org/uc/item/3p38k0gw)
