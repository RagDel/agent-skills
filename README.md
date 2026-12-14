# Agent skills

Learn a topic one question at a time. Codex can use both editions. Claude Code users can install Mini. Both wait for your answer and adapt the next question to what you understood.

| Edition | Best for | Try it |
| --- | --- | --- |
| [Adaptive Tutor](skills/adaptive-tutor/SKILL.md) | Seven modes including Socratic dialogue, teach-back and mastery checks. Optional HTML activities use Python 3.10+. | `$adaptive-tutor Teach me SQL joins in 10 minutes. Use a bookstore example.` |
| [Adaptive Tutor Mini](skills/adaptive-tutor-mini/SKILL.md) | Learn, Practice or Test me. Follow a short visual path with regular checkpoints. | `$adaptive-tutor-mini Teach me SQL joins using a bookstore example.` |

## Install

Run the commands for the editions you want in your project with [the skills CLI](https://github.com/vercel-labs/skills). Add `-g` to install for your user across projects.

**Codex**

Use `$adaptive-tutor-mini` to choose Mini explicitly. With both installed, the full tutor remains the default for general tutoring requests.

```sh
npx skills add RagDel/agent-skills --skill adaptive-tutor -a codex
npx skills add RagDel/agent-skills --skill adaptive-tutor-mini -a codex
```

**Claude Code**

Mini was previously published as `adaptive-tutor-claude`. After installing Mini, try `/adaptive-tutor-mini Teach me SQL joins using a bookstore example.`

```sh
npx skills add RagDel/agent-skills --skill adaptive-tutor-mini -a claude-code
```

For manual installation, download the repository ZIP from **Code → Download ZIP**. Copy the complete folder for your edition from `skills/` into your project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Start a fresh session and try the example above.

Interactive visuals depend on your client. If it cannot display them, ask for a text diagram and answer in chat.
