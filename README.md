# Agent skills

Custom skills for Codex and Claude Code: two interactive tutors and a reviewer for inspecting an agent's work.

## Adaptive Tutor

Learn a topic one question at a time. Codex can use both editions. Claude Code users can install Mini. Both wait for your answer and adapt the next question to what you understood.

| Edition | Best for | Try it |
| --- | --- | --- |
| [Adaptive Tutor](skills/adaptive-tutor/SKILL.md) | Seven modes including Socratic dialogue, teach-back and mastery checks. Optional HTML activities use Python 3.10+. | `$adaptive-tutor Teach me SQL joins in 10 minutes. Use a bookstore example.` |
| [Adaptive Tutor Mini](skills/adaptive-tutor-mini/SKILL.md) | Learn, Practice or Test me. Follow a short visual path with regular checkpoints. | `$adaptive-tutor-mini Teach me SQL joins using a bookstore example.` |

## HTML Reviewer

[HTML Reviewer](skills/html-reviewer/SKILL.md) tells your agent to present work as an interactive local page. Compare alternatives, approve or reject each version, and leave notes with pasted screenshots. Notes are saved to disk so an agent can pick them up in a later session. It is written for both Codex and Claude Code, and needs an agent that can edit files and run a local server.

Try it: `$html-reviewer Show me these three logo options side by side.`

## Install

Run the commands for the skills you want in your project with [the skills CLI](https://github.com/vercel-labs/skills). Add `-g` to install for your user across projects.

**Codex**

Use `$adaptive-tutor-mini` to choose Mini explicitly. With both installed, the full tutor remains the default for general tutoring requests.

```sh
npx skills add RagDel/agent-skills --skill adaptive-tutor -a codex
npx skills add RagDel/agent-skills --skill adaptive-tutor-mini -a codex
npx skills add RagDel/agent-skills --skill html-reviewer -a codex
```

**Claude Code**

Mini was previously published as `adaptive-tutor-claude`. After installing Mini, try `/adaptive-tutor-mini Teach me SQL joins using a bookstore example.` Start the reviewer with `/html-reviewer`.

```sh
npx skills add RagDel/agent-skills --skill adaptive-tutor-mini -a claude-code
npx skills add RagDel/agent-skills --skill html-reviewer -a claude-code
```

For manual installation, download the repository ZIP from **Code → Download ZIP**. Copy the complete folder for each skill you want from `skills/` into your project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Start a fresh session and try an example above.

The tutors' interactive visuals depend on your client. If it cannot display them, ask for a text diagram and answer in chat.
