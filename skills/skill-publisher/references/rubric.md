# Review rubric

Answer each row with pass or fail and a short reason. There is no score: one serious failure is not balanced by ten passes. A failure under "Must pass" blocks the upload until it is fixed. A failure under "Quality" may stay only if the user knows about it and accepts it.

Read the actual files for this, not your memory of them.

## Must pass

| Question | Passes when |
| --- | --- |
| **Is it private?** | No passwords, keys, personal details, local paths, client or employer names, or private project facts. Screenshots, examples and test data count too. |
| **May the user share it?** | They wrote it, or the original licence allows sharing and the required credit and licence text are included. If you cannot tell where something came from, ask. |
| **Is it safe to install?** | It does what its description says. Scripts do nothing surprising, and actions that delete, send, publish or cost money ask first. Adding such a question is a change to mention to the user. |
| **Does the published copy match the intended one?** | No newer work is overwritten, and no file that the skill needs is missing. |
| **Is the version choice right?** | It is neutral unless that loses something the user would notice. Two versions end in `-claude` and `-codex`, and neither is missing a feature without a stated reason. |

## Quality

| Question | Passes when |
| --- | --- |
| **Will it start at the right time?** | The description says what the skill does and when to use it, in words a user would type. It excludes a similar request only if a mix-up is likely. |
| **Does it work for a stranger?** | It does not rely on the user's folders, accounts, other skills or habits, or it says what to do without them. Personal taste is labelled as a default that can be changed. |
| **Are the instructions lean?** | Each one changes what the agent does. Long detail sits in reference files, and SKILL.md says when to read each one. |
| **Does it work without the extras?** | It says what to do when a tool, plugin or app feature is missing. |
| **Are requirements stated?** | Apps, plugins, other skills, language versions and accounts are in the README block. |
| **Is the licence complete?** | The file holds the full licence text, not only its name, or the user chose to publish without one. |
| **Is the README block honest?** | Every example prompt and promised feature matches the files as they are now. |

## Testing

Test what the change touches, as close to real use as you can:

- **Before running anything:** read the scripts, hooks, embedded commands, tool permissions and downloads. Run an unfamiliar skill only with made-up data in a temporary folder, without access to accounts or private files. Some agents run embedded commands as soon as a skill loads, so read first and load later.
- **Scripts:** run them with a normal input and a wrong one.
- **Cards and pages:** open them, click through the main path and the empty or wrong path, and check a narrow and a wide screen.
- **Instructions:** give a fresh agent a realistic request and the skill. Do not tell it what you expect. Offer this before the upload of a new or heavily changed skill. It takes time and tokens, so let the user decide. Also try a request that should start the skill and a similar one that should not.
- **Install commands:** run them in an empty folder after publishing, if the user agrees to the download.

Keep three groups apart in the report: tested in the real app, tested with a stand-in, and not tested. A card that worked in a browser with a fake chat belongs in the second group.
