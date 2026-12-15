---
name: skill-publisher
description: Publish custom agent skills to a GitHub repository, or update the ones already there, so that other people can install them in Claude Code or Codex. Use when the user wants to upload, share, release, rename or sync their own skills, to check whether an installed or published copy is newer, or to decide between one neutral skill and separate Claude and Codex versions. Not for writing a skill from scratch or for ordinary code commits.
---

# Skill Publisher

Take a skill that works on the user's computer and publish it so that a stranger can find it, install it and trust it. Works for a first upload and for later updates.

## First, see what was asked

| Request | Do |
| --- | --- |
| A question, such as "which copy is newer?" or "can this work in both agents?" | The steps that answer it, from 1 to 3. Change nothing, report and stop. |
| Check a skill | Read the files, and run the first command of step 6 on them as they are. Report what you find. Do not edit or commit. |
| Prepare a skill for a later upload | Steps 1 to 6, on a branch. Do not push. |
| Upload, publish or update | All steps. |

`<this-skill>` in the commands is the folder that holds this file. Without Python, do the same checks by reading the files and the git history.

## Workflow

### 1. Find the skill and the repository

- Locate the installed skill and note whether it is a real folder or a link. A linked folder may be shared by several agents, or be part of the repository itself.
- Use the repository the user names. Otherwise look for a local clone or a GitHub repository of theirs that already holds skills. If there are several candidates, or none, ask. Never assume an account or repository name.
- Read the repository's README, licence, folder layout and recent commits, and follow the style you find there.

### 2. Compare before copying

Installed skills and published copies drift apart, and the published one is sometimes newer. Run `git fetch` in the clone, then:

```sh
python <this-skill>/scripts/check_skills.py compare <installed-skill> <repo>/skills/<name>
```

| Result | What to do |
| --- | --- |
| `NEW` | Continue as a first upload. |
| `SAME` | Nothing to copy. Continue only if something else needs to change. |
| `INSTALLED CHANGED` | Show the user what changed, then bring only those changes into the published copy. |
| `REPO NEWER` | Do not publish the installed copy. Offer to update the installed one. |
| `BOTH CHANGED` | Merge by hand and keep what each side meant. Ask if they conflict. |
| `UNCERTAIN` | Nothing proves which copy is newer. Read the differences, start from the closest version if it names one, merge by hand, and ask the user where it matters. |
| `REMOVED` | It was published under this name before. Find out whether it was renamed or withdrawn before you continue. |

Keep the fingerprint that the command prints; step 8 needs it. The installed copy may hold private details that were removed for an earlier upload, so never copy whole files over the published ones without reading the differences.

### 3. Choose one neutral skill or two versions

Prefer one neutral skill. Two versions mean that every later fix has to be made twice. Pick the first option that keeps every useful feature:

1. **Neutral:** the instructions work in any agent as written.
2. **Neutral with agent sections:** the same skill, plus a section for what differs, such as "When Claude runs this".
3. **Two versions:** only when a neutral skill would lose something the user would notice, such as clickable cards that each app builds in its own way.

For two versions, end both names with the agent: `<name>-claude` and `<name>-codex`. Do not keep a plain `<name>` beside them. Tell the user which option you chose and why, in a sentence or two. Read [references/versions.md](references/versions.md) before you make a skill neutral, split one, or rename one.

### 4. Prepare the files

Start a new branch from the latest published version, as described in [references/publishing.md](references/publishing.md). If the clone holds other work, or the installed skill is linked to it, use a separate checkout, so that neither changes under the user.

Copy only what the skill needs to run. Leave out caches, logs, local settings, test output and private notes. Replace personal paths, names and project details with general wording. A rule that only fits the user's own client or project becomes a general one if strangers would want it; otherwise leave it out.

Keep the behaviour the same apart from that, and tell the user about every change they would notice.

### 5. Update the main README

Describe every skill in the repository's main README, in the style it already has, with no README inside the skill folder. Read [references/readme-guide.md](references/readme-guide.md) for a block to use when there is no style yet, the install commands and the rename table.

### 6. Review

Read the skill's scripts, hooks and embedded commands before you run any of them. Then check the files, adding `--word` for each private word worth looking for, such as the user's name, employer or clients:

```sh
python <this-skill>/scripts/check_skills.py check <repo> --skill <name> --word <private-word>
```

Fix every `FAIL`. Judge every `LOOK`: fix it or be able to say why it is fine. A clean result does not prove that nothing private is left, so also read every file yourself and go through [references/rubric.md](references/rubric.md).

Commit on the branch, then check what a push would really publish, including older commits and authors:

```sh
python <this-skill>/scripts/check_skills.py outgoing <repo> --skill <name> --word <private-word>
```

Every commit and file it lists must belong to this upload. Remove anything else before you go on. Warn the user if their own clone holds unpublished private commits, because a normal push would publish them.

### 7. Ask, then publish

Uploading to a public repository is hard to take back, because copies can remain after a deletion. Do not merge or push yet. Show the user the final result:

- the repository, and whether it is public or private (`gh repo view --json visibility`, or ask);
- the commit, the files in it, and the names and emails that become visible;
- what is new, changed, renamed or removed, in plain words;
- anything from the review that they should decide;
- what was tested and what was not.

Push only after a clear yes to this result. An earlier request to upload starts the work, but does not replace this yes. If the commit changes afterwards, run `outgoing` again and ask again. A git skill or project rules may decide how commits and branches look. Three rules here come first, because they keep unrelated private work from being published: branch from the latest published version, push only the approved commit, and wait for the yes.

### 8. Confirm and report

Check on GitHub that the files and README arrived. Then remember this upload, so that the next comparison can tell intended differences from new edits. Use the fingerprint from step 2:

```sh
python <this-skill>/scripts/check_skills.py record <installed-skill> <repo>/skills/<name> --reviewed <fingerprint> --commit <published-commit>
```

The published commit is normally the one the user approved. After a pull request it can be a different one; see [references/publishing.md](references/publishing.md).

If it refuses because the installed skill changed in the meantime, compare again and look at the change first.

If the skill was renamed or improved on the way, offer to update the installed copy. Keep the user's private details and personal rules in it, keep the old copy until the new one works, and ask before deleting it. Then compare, and record the new state.

Report in a few plain sentences: what is published and where, how to start it in each agent, what you changed, and what nobody has tested yet.
