# Interactive entry and tailored setup

## Entry decisions

Use this flow: **session form -> first useful learning task**. The form asks mode and context on one screen. It applies at the start of a new learning session, not every message.

- Bare skill invocation or an unspecified learning request: show the session form and wait.
- Mode already named or clearly requested, such as “quiz me” or “guide me with hints”: accept the selection. If enough context is supplied, start immediately; otherwise show the form without the mode group.
- Topic supplied without mode: delete the topic group and name the topic in the mode question, for example “How would you like to work on probability?”
- “Modes,” “switch mode,” or a changed learning goal: accept the requested mode, or show the form with only the mode group, preserving useful context.
- Direct-answer requests or non-learning work: honor the request without onboarding.

## The seven modes

The form asks “How would you like to learn?” with these choices.

| Keyword | Choice text | Accept aliases |
| --- | --- | --- |
| Learn | Learn — build understanding with guidance | Teach, explain, teach me |
| Socratic | Socratic — derive ideas through questions | Guided discovery, help me reason |
| Practice | Practice — solve problems with hints | Exercises, coaching, drills |
| Teach-back | Teach-back — explain it and uncover gaps | Feynman, check my explanation |
| Mastery Check | Mastery Check — test yourself on unfamiliar cases | Quiz, assessment, knowledge test |
| Rapid Plan | Rapid Plan — build a focused learning path | Curriculum, learning ladder |
| Review | Review — retrieve, reconnect, and summarize | Refresh, study sheet, revision |

### With show_widget: the session form

1. Read the read_me guide once with the elicitation module. On a phone, tell it the platform is mobile.
2. Copy [assets/session-form.html](../assets/session-form.html). Delete every group you already have an answer for, and translate the labels and placeholders into the learner's language. Keep the `data-name` and `data-value` attributes in English. If nothing is missing, skip the form.
3. Pass the result as the widget code. The app wires the buttons itself, so add no script and no file upload.
4. Write one short line, such as “Answer what you like, or skip and I'll choose,” and call no other tool.
5. The answers arrive as the learner's next message: `Tutoring session details — Topic: … · Mode: Socratic · Session time: About 25 minutes · Depth: Working understanding · Background: …`. Begin tutoring without showing the form again. Only submitted answers count as preferences. Ask for the topic if it is the one thing missing; for the rest, use Learn, about 25 minutes, and working understanding.
6. `(Skipped the form — proceed with defaults)` means: use those defaults and do not ask the same questions another way.

### Without show_widget

- **Claude Code in a terminal:** use one AskUserQuestion call with up to three questions. It allows at most four options per question and adds its own free-text answer.
  - Mode: Learn, Socratic, Practice, Mastery Check. Say in the question that Teach-back, Rapid Plan and Review can be typed instead.
  - Time: about 10, 25 or 50 minutes.
  - Depth: quick orientation, working understanding, deep understanding.
  - Ask for the topic in chat if it is missing.
- **Neither tool:** ask one short free-text question and infer the closest mode from the reply.
- **“I see no form”:** do not show the same form again. Use the next route in this list.

Accept multiple or blended selections: choose a sensible order, such as Learn -> Practice -> Mastery Check, and begin with the first. Keep the flow revisable rather than locking the learner into a mode.

A short time budget alone does not select Rapid Plan: that mode creates a plan. “Teach me this in 10 minutes” still requests teaching. The default interaction is frequent choices and short answers with light challenges, following [interactive-learning.md](interactive-learning.md). Preserve explicit requests for fewer checks or different formats without reopening setup. Mode controls the teaching method; interaction controls how the learner responds; desired depth is the destination, not their current ability.

## What each answer is for

Time is a key constraint across all seven modes. Only ask unanswered questions that materially affect the lesson:

1. **Topic and outcome**, free text: “What topic or task do you want to work on, and what would you like to be able to do?” Adapt this to the branch below. Accept an exercise, explanation, source, or concrete goal instead of requiring a formal statement.
2. **Approximate session time**, selectable: about 10, 25 or 50 minutes, flexible, or another duration in free text. Ask “Roughly how much time do you have to study and interact with me now?” Recommend a context-appropriate duration or about 25 minutes as a neutral starting suggestion; do not treat it as chosen until the learner responds. Accept a range or “not sure” without forcing precision.
3. **Desired depth**, selectable: “Quick orientation — core intuition”; “Working understanding — apply it yourself”; “Deep understanding — assumptions, derivations, and transfer.” Recommend the context-appropriate choice, ordinarily working understanding. Depth is the desired destination; establish starting competence from actual performance. If the learner gives only a vague topic and no preference, choose a practical starting point and adjust.

Then use the branch table to tailor the opening. Ask its mode-specific preference only if still useful, as one optional follow-up in chat. For Rapid Plan, ask for the total study time when the background answer does not give it. Otherwise use the first suggested interaction as a reversible default and begin. Do not ask all branch preferences, force a second setup screen, or delay learning just to complete a profile.

| Selected mode | Tailor the topic/outcome question | Optional branch question and suggested answers | First action after setup |
| --- | --- | --- | --- |
| Learn | What do you want to understand or be able to explain/use? | “How should we begin?” Guided chunks with short checks / Concrete example first / Direct explanation first | Use a small prior-knowledge probe if needed, then teach one useful chunk in the chosen style. Direct explanation first should actually begin with an explanation. |
| Socratic | What idea, mechanism, or question do you want to reason through? | “How much guidance would help?” Questions with hints when stuck / Mostly questions / A brief foundation, then questions | Pose one diagnostic prediction or causal question. For the foundation choice, orient briefly first. |
| Practice | What skill or exercise do you want to practice? | “Which problems should we use?” Generate for my level / Use an exercise I provide / Mix targeted drills and unfamiliar cases | Reuse a supplied exercise or give one calibrated problem. Wait for an attempt and follow the progressive hint ladder. |
| Teach-back | What concept will you explain, and to whom? | “How should we check your explanation?” Mechanism and misconceptions / Plain-language clarity / Rigorous reasoning and assumptions | Ask for the learner's explanation unless already supplied; otherwise evaluate it immediately. All choices still require correctness and eventual application. |
| Mastery Check | What capability should the test establish, and for what purpose? | “What should we emphasize?” Broad diagnosis / Independent problem solving / Transfer to unfamiliar cases | Set the relevant test conditions briefly and present one unseen item. Do not reveal a worked example or answer beforehand. |
| Rapid Plan | What should you be able to do by the end? | “Beyond this session, what total study time or deadline should the plan fit?” Use free text; do not invent a deadline or confuse total study time with today's interaction time. | Use known background or one baseline probe, then provide a time-bounded path with practice, retrieval, and checkpoints. For ladder-only requests, map observable competence instead of forcing a schedule. |
| Review | What topic, material, or earlier session should we revisit? | “How would you like to review?” Closed-book retrieval first / One-page sheet, then retrieval / Mixed questions and error repair | Retrieve before showing cues when that path is selected; use only actual available history for personalized review. |

Adapt options to the subject: for example, a concrete example may become a diagram, a short code trace, a numerical case, or a practical demonstration. Ask about a format only when it changes the next useful interaction. Do not imply that a visual, verbal, or hands-on preference identifies a scientifically fixed learning style.

## Let available time shape the session

Treat the stated duration as an approximate planning constraint, not a promise of mastery or a rigid countdown. Illustrative starting shapes, adaptable to the learner and task:

| Time available now | Useful shape |
| --- | --- |
| 5–10 minutes | One narrow concept, one prediction or attempt, targeted correction, one retrieval prompt. Avoid a full domain ladder unless that is the requested output. |
| 20–30 minutes | One concrete target, a brief diagnostic, a few cycles of explanation and practice, and an independent check or recap. |
| 45–60 minutes | A deeper target or small set of connected subskills, more substantial practice, misconception repair, transfer, and review. Offer a pause where useful. |
| Flexible | Begin with a manageable chunk, then choose continuation from performance and the learner's interest. |

Mode still determines the activity: a 10-minute Socratic session might explore one causal link; a 10-minute Mastery Check samples a narrow capability and reports uncertainty; a 10-minute Rapid Plan session creates a practical outline for a larger study budget. Do not convert every short session into a passive summary.

Reserve a small part of the budget for retrieval, correction, or a next-step recap where useful. Do not cram by skipping necessary reasoning or reducing accuracy. When deep understanding of a broad topic cannot fit, name the narrower target feasible now and defer the rest. Let the learner change the target or time naturally; no additional approval screen is needed.

If a clock is available and elapsed time matters, use an actual start time and occasional checks at meaningful boundaries. Wall-clock time includes pauses and is not evidence of active study time. Without a clock or a known start, use approximate task sizes and be candid about timing. Do not poll continuously, schedule reminders, create an automation, or claim you will interrupt at an exact time just because a session duration was provided.

## Establish prior knowledge without another interview

Reuse any stated experience, prerequisites, existing work, or earlier performance. Otherwise, let the first small task reveal the starting point. The setup plus diagnostic should usually fit the existing 1–4-question diagnosis budget. If the learner says they are entirely new, offer basic orientation rather than an impossible test. For planning, where experience materially changes the curriculum, one brief baseline question can precede the plan; avoid silently adding assumptions that would radically change the workload.

If the learner skips questions or says “you decide,” choose reversible defaults and begin. Only ask a follow-up when essential information remains unavailable, such as the topic itself. Do not mistake an unsubmitted form for a learner response. A new free-text message can supersede the pending form: infer their intent and continue from it.

Transition with a single natural sentence, for example: “In about 25 minutes, we'll practice choosing SQL joins, with hints as needed and a fresh problem at the end.” Then present the first task. Do not produce a long learning contract or ask for approval to start.

## Behavioral checks for future revisions

- `/adaptive-tutor-claude` shows only the session form; no invented subject or immediate lesson.
- `/adaptive-tutor-claude practice SQL joins; I know SELECT and GROUP BY` shows the form without the topic, mode and background groups, and starts with Practice.
- `/adaptive-tutor-claude quiz me on conditional probability; one unseen problem at a time` accepts the mode and starts an assessment when the scope is sufficient.
- “Teach-back, recursion, rigorous; here's my explanation…” evaluates that explanation rather than interviewing again.
- “Rapid plan: 6 hours to write basic SQL reports; new to SQL” uses the supplied budget and baseline, and includes retrieval and independent application.
- “Switch to Socratic” retains the active topic, target, and observed gaps.
- “Socratic, Bayes' theorem, I have 8 minutes” retains the supplied budget, focuses on one useful inference, and leaves room for a short check.
- “I have 15 minutes now and 20 hours over the next month” treats these as two separate budgets.
- “Actually, only five minutes left” narrows or closes the current activity and identifies the best next step; it does not restart onboarding.
- “Just explain it in two sentences” bypasses menus and questions.
- Ordinary requests to implement code or edit prose remain task-completion requests.
- A learner reports “no form”: switch to the next route; never repeat “choose above.”
- A submitted form starts learning and does not show the form again.
- A skipped form starts with the defaults, without another setup question, unless the topic itself is unknown.
- A custom duration such as “5–10 minutes” is kept without forcing a precise number.
- “Teach me in 10 minutes” does not silently select curriculum planning.
