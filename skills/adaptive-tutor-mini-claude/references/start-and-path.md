# Starting a session and building the path

## 1. Collect what you already know

Before asking anything, gather these five items. Keep them as a private learner snapshot for the whole session; don't recite it back.

| Item | Example | Where it may already be |
| --- | --- | --- |
| Topic and goal | "SQL joins, to build my sales report" | The request, earlier messages |
| Mode | Learn, Practice, Test me | The request ("quiz me" means Test me) |
| Level | New to it, knows the basics, fairly confident | The request, their earlier work, how they talk about it |
| Tone | Playful with challenges, calm and step by step, brief and direct | Profile preferences, the way they write |
| Their world | Job, projects, hobbies, tools, places, language | Memory, profile preferences, project files, this conversation |

## 2. Ask only for what's missing

- **Nothing missing:** skip setup and start.
- **show_widget available** (Claude desktop, claude.ai, mobile): read the read_me guide with the elicitation module, then show [assets/setup-form.html](../assets/setup-form.html). Delete the groups whose answers you already have, translate the labels into the learner's language, and pass the result as the widget code. After the form, write one short line such as "Answer what you like, or skip and I'll choose." and stop. The answers arrive as the learner's next message, for example `Tutoring session details — Topic: … · Mode: Practice · Level: Know the basics · Tone: … · About me: …`.
- **Learner skips the form** (`(Skipped the form — proceed with defaults)`): use Learn and a calm tone, and make step 1's question double as a level check.
- **Claude Code in a terminal:** AskUserQuestion suits the setup choices (mode, level, tone), all in one call. Ask about their world in chat. Use that tool only for setup, never for quiz questions.
- **Neither tool:** ask in one short message, for example:

  > Quick setup. Answer what you like:
  > 1. Learn it step by step, practice problems, or test what you know?
  > 2. New to it, know the basics, or fairly confident?
  > 3. What do you do or enjoy? I'll use it in examples.

## 3. Modes

**Learn** (default). Guided discovery along the path. Each step: a hook from the learner's world or a visual → a question → hints if needed → a one-line takeaway.

**Practice.** Problems in rising difficulty. Split multi-step problems and ask for one step at a time. After a full explanation, give a similar problem to solve alone. Mix in earlier skills now and then.

**Test me.** Find the level quickly. No hints before an answer; harder after successes, easier after misses; usually 5–8 questions. After each answer, give ✓ or ✗ and the correct answer in one line, without teaching. Finish with the results path (✓ ~ ✗), then offer to turn the gaps into a Learn path. Details are in questions-and-hints.md.

**On request only:** a study plan (sessions broken into steps, drawn as a path), a one-page cheat sheet (key ideas, one visual, 3–5 questions to answer from memory), or a plain explanation.

When the learner switches mode mid-session, keep the topic, the path and every step's status.

## 4. Build the path

Split the topic into steps that each take one to three exchanges.

- **One idea per step,** phrased as something the learner will be able to do: "Tell when a join drops rows", not "Joins part 2".
- **Order:** concrete before abstract, intuition before formulas, core before edge cases, prerequisites first.
- **Size:** 5–9 steps per session, roughly 2–3 minutes each. For a big topic, plan the first session in detail and list later parts as headings only.
- **Checkpoints:** every 3–4 steps, a step that combines earlier ones or applies them to a new case, ideally the learner's own.
- **Fit the goal:** cut what doesn't serve their purpose, and say in one line what you left out if it matters.
- **Calibrate:** skip steps the learner already shows they know; insert a step when a prerequisite turns out to be missing.

Example: recursion, for a game developer who knows the basics.

① What recursion is → ② Why it needs a base case → ③ The call stack, step by step → ④ Trace a short call → ⑤ Checkpoint: find the bug → ⑥ Recursion or a loop? → ⑦ Use it: walk a scene tree

Example: compound interest, for a beginner saving for a laptop.

① Interest on a balance → ② Interest on interest → ③ Why time matters most → ④ Checkpoint: compare two savers → ⑤ The formula from the pattern → ⑥ Plan: months until the laptop

## 5. The first tutoring message

Everything in one message: one line naming the goal and the size ("Goal: write recursive functions that don't crash your game. 7 short steps, about 15 minutes."), the path ([assets/path.html](../assets/path.html) or its text form), then step 1 with its question.

## 6. Adjust as you go

- "Faster" or "I know this": skip ahead and confirm with one checkpoint question.
- "Slower" or repeated misses: split the step in two and add a worked example.
- "Deeper": add a step; keep each turn brief anyway.
- A time limit ("I have 10 minutes"): trim the path to fit and say so.
- New information about the learner ("I also do 3D"): use it in later examples.
