# Neutral skills and two versions

## Contents

- [Decide](#decide)
- [Write a neutral skill](#write-a-neutral-skill)
- [What differs between Claude and Codex](#what-differs-between-claude-and-codex)
- [Build two versions](#build-two-versions)
- [Rename a skill](#rename-a-skill)

## Decide

List what the skill does for its user, then ask of each feature: does it still work, equally well, if the instructions name no agent?

| Situation | Choice |
| --- | --- |
| Knowledge, rules, writing, git, files, scripts, web pages opened in a browser | Neutral |
| Only tool names, the start command or a settings file differ | Neutral with agent sections |
| One agent lacks an extra that the skill can do without, and a plain route gives the same result | Neutral with agent sections |
| The core experience uses controls that each app builds differently, and plain text would be clearly worse | Two versions |

A skill written by or for one agent is not a reason to split it. Often only a few words tie it to that agent.

## Write a neutral skill

- Describe the action rather than the tool: "ask the user", "open the page in a browser", "search the files".
- Say "the agent", or address the reader directly, instead of naming one product.
- Give the plain route first. Add a richer route as "if your app can …".
- Put necessary differences under a heading that names the agent, such as "When Claude runs this". The other agent can then skip that section, and the checker accepts tool names there.
- Refer to bundled files by their place in the skill, such as "`scripts/check.py` in this skill's folder", never by an install location. Agents usually run from the user's project, so a bare relative path in a command can fail.
- Use scripts that run on Windows, macOS and Linux, and state what they need.

## What differs between Claude and Codex

Apps change quickly. Check the current documentation or the tools in your session before you rely on this table. If you cannot check, use it and say that you did not.

| | Claude Code | Codex |
| --- | --- | --- |
| Start a skill | `/name` | `$name`, or pick it from `/skills`; `@` in ChatGPT |
| Project folder | `.claude/skills/` | `.agents/skills/` |
| Personal folder | `~/.claude/skills/` | `~/.agents/skills/`; many installations also use `~/.codex/skills/` |
| Start only when named | `disable-model-invocation: true` in SKILL.md | `policy:` with `allow_implicit_invocation: false` in `agents/openai.yaml` |
| Cards in the chat | Widget tools in the desktop app | The Visualize plugin, where the app and account offer it |
| In a terminal | Plain text and a question prompt | Plain text, and a question prompt in some modes |
| Commands that run while the skill loads | `!` followed by a command in backticks | None known |

An `agents/openai.yaml` file is optional. It can hold the display name, the start setting above and the tools a skill depends on. It can stay in a neutral skill, because Claude Code has no documented use for it.

## Build two versions

1. Start both from the same current source, so neither misses a recent fix.
2. Name them `<name>-claude` and `<name>-codex`. Change the folder, the `name` field, the title, the example prompts and any message that starts the skill.
3. Keep the purpose, rules and quality bar the same. Files without agent-specific content stay identical in both; the checker lists which ones match.
4. Rebuild each feature with what that app really offers. Read the app's own guide, or look at the tools available, rather than translating tool names one for one.
5. Give each version a plain route for when its controls are missing, for example in a terminal.
6. Remove the other agent's wording, tools and settings files.
7. Say which agent it is for in the description, so that the right one starts.
8. If an equal feature is not possible, choose the closest useful one and tell the user about the difference.

When you fix one version later, check whether the other needs the same fix.

## Rename a skill

A rename breaks the start command for everyone who installed the skill, so do it only for a good reason.

- Use `git mv`, so that the history follows the files.
- Compare the installed copies first, so that personal changes move to the new name.
- Search the whole repository for the old name: README, install commands, example prompts, settings files and messages sent by cards.
- Add the old and new names to the README's rename table.
- Avoid reusing an old name for a different skill. If it happens, say so in the README.
