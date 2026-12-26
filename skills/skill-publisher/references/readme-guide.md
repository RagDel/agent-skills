# The main README

Readers want to know what a skill does, whether it suits them and how to start it, without opening SKILL.md. One README at the top of the repository answers that for every skill. Leave README files out of the skill folders: agents may load them, and they go out of date.

Keep the repository's existing style if it has one. Otherwise use this order:

1. One sentence on what the collection is.
2. A table with each skill, what it does, and its name for each agent.
3. One block for each skill.
4. Install commands, and how to install by hand.
5. A rename table, if any name changed.
6. The licence.

## The block for each skill

````markdown
## Skill Title

What it does, in one or two sentences.

**Use it for** two or three real situations.

```text
$skill-name A realistic request, as a user would type it.
/skill-name Another one that shows a different use.
```

**What you get**

- The results or features that matter most, three or four at most.

**Requirements:** apps, plugins, other skills, language versions or accounts. Say what still works without them.
````

- Show `$` for Codex and `/` for Claude Code. Say once, near the top, which is which.
- For two versions, use one block and list both names. State the requirements for each.
- Search the skill's files for other skills that they name or rely on. For each one, state whether it is required or optional, where to get it, and what happens without it. Link to its block if it is in the same repository. If there are none, do not mention skills.
- Link to each SKILL.md for readers who want the full instructions.
- Promise only what the files do today. Leave out praise.
- Add a screenshot only if it is real, current and free of private information.

## Install commands

The [skills CLI](https://github.com/vercel-labs/skills) installs from a public GitHub repository, or a private one that the reader can access:

```sh
npx skills add <owner>/<repo> --skill <name> -a codex
npx skills add <owner>/<repo> --skill <name> -a claude-code
```

If you do not know the owner and repository name, ask, or give only the steps by hand. For a version made for one agent, show only that agent's command. Codex users can also ask the built-in `$skill-installer` to install from a repository. Explain how to install by hand as well: download the repository and copy the skill's complete folder to the agent's skills folder.

## Rename table

```markdown
### Updating from earlier names

Install the new version and try it. Before you delete the old folder, save any changes you made in it.

| Old name | New name |
| --- | --- |
| `old-name` | `new-name-codex` or `new-name-claude` |
```

## The repository description

The short "About" text on GitHub should cover all skills in one line. Read the skills before you write it, and suggest a change when a new skill no longer fits the text.
