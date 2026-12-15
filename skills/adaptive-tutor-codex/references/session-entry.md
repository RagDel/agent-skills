# Interactive entry and tailored setup

## Entry decisions

Use this flow: **mode choice -> tailored setup -> first useful learning task**. It applies at the start of a new learning session, not every message.

- Bare skill invocation or an unspecified learning request: show the mode chooser and wait. Do not show all branch questions alongside the menu.
- Mode already named or clearly requested, such as “quiz me” or “guide me with hints”: accept the selection and open that branch. If enough context is supplied, start immediately.
- Topic supplied without mode: retain it in the menu title, for example “How would you like to work on probability?” Do not ask for the topic again.
- “Modes,” “switch mode,” or a changed learning goal: reopen the chooser or accept the requested mode, preserving useful context.
- Direct-answer requests or non-learning work: honor the request without onboarding.

## First layer: mode chooser

Ask “How would you like to learn?” with these selectable choices. Keep each option short enough to scan; include its keyword and action in the option string when the tool has no separate description field.

| Keyword | Choice text | Accept aliases |
| --- | --- | --- |
| Learn | Learn — build understanding with guidance | Teach, explain, teach me |
| Socratic | Socratic — derive ideas through questions | Guided discovery, help me reason |
| Practice | Practice — solve problems with hints | Exercises, coaching, drills |
| Teach-back | Teach-back — explain it and uncover gaps | Feynman, check my explanation |
| Mastery Check | Mastery Check — test yourself on unfamiliar cases | Quiz, assessment, knowledge test |
| Rapid Plan | Rapid Plan — build a focused learning path | Curriculum, learning ladder |
| Review | Review — retrieve, reconnect, and summarize | Refresh, study sheet, revision |

### Preferred rendering: the inline picker

Use the installed `visualize` skill when available, reading its current instructions from the available-skills catalog. This is a functional chooser, not a static UI mockup. Reuse [assets/session-picker.html](../assets/session-picker.html) through [scripts/render_picker.py](../scripts/render_picker.py); do not reinvent its controls in each conversation.

1. Select an explicitly writable, task-owned output path, preferably the current task's visualization directory. Otherwise use its authorized `work/` directory. Do not render into the installed personal skill directory or a different task's directory.
2. Run the helper with an available Python runtime: `python <skill-dir>/scripts/render_picker.py --output <absolute-output-path>/tutor-session.html --topic <known-topic>`. Pass only known optional values with `--mode`, `--minutes`, `--depth`, `--goal`, `--context`, `--total`, `--participation`, or `--play`. Use proper argument quoting. The helper safely embeds these as JSON. Supported canonical modes and depths match the menu. Time accepts a number of minutes, a natural-language duration or range, or `flexible`. Participation and play values match the template's selectable text. Preserve other known preferences in context.
3. Include the real inline content reference on its own line in the **final response**, using the absolute path actually written, in the format specified by the visualize skill: `visualize{"path":"<absolute-output-path>/tutor-session.html"}`. Writing a file, calling a tool, or announcing a chooser without this reference does not render it. Do not provide only a file link.
4. Wait for the learner. Buttons switch from the seven modes to a compact topic/time/depth setup. **You decide** chooses Learn. An optional expandable section contains outcome, branch-specific approach, interaction frequency, challenge style, and background. Rapid Plan separately offers a total study budget. The learner need not open the optional section. Buttons do not message the tutor until **Start tutoring** and any host confirmation are completed.
5. The submitted follow-up includes the selected context and says the chooser is complete. Treat it as the learner's answer; begin tutoring without regenerating the chooser or re-asking answered setup questions. Do not confuse default field values with submitted preferences before this action.

The picker uses the supported `window.openai.sendFollowUpMessage` action to pass the completed request into the **current** chat; never assume it targets another task. If sending is unavailable or fails, it displays a copyable session request and states that it has not sent it. Do not claim end-to-end delivery was verified merely by testing local buttons or a simulated host bridge. This skill does not require or permit new network endpoints, automatic reminders, or background record storage.

### Other hosts and recovery

If `visualize` is unavailable, an actually callable, permitted question tool may be used. For `request_user_input_async`, send one question containing all seven options. Follow the tool's real lifecycle rather than assuming a form survives the end of the turn. Do not use “choose above” or “buttons are shown” as a substitute for a rendered control, and do not claim success from an empty or ambiguous tool result. If the user reports no visible form, do not retry the same failing route; use the inline picker when available, otherwise state the limitation and ask one short free-text question.

If the available, permitted tool allows only three options, group the same modes into **Understand** (Learn / Socratic / Teach-back), **Do and assess** (Practice / Mastery Check), and **Plan and revisit** (Rapid Plan / Review), then show the modes within the selected group. Avoid extra grouping when all seven can fit in one screen. Never use a tool outside its permitted mode. If the host cannot present choices, ask a short free-text question and infer the closest branch from the response.

Accept multiple or blended selections: choose a sensible order, such as Learn -> Practice -> Mastery Check, and begin with the first. Keep the flow revisable rather than locking the learner into a mode.

A short time budget alone does not select Rapid Plan: that mode creates a plan. “Teach me this in 10 minutes” still requests teaching. The default interaction is frequent choices and short answers with light challenges, following [interactive-learning.md](interactive-learning.md). Preserve explicit requests for fewer checks or different formats without reopening setup. Mode controls the teaching method; interaction controls how the learner responds; desired depth is the destination, not their current ability.

## Second layer: ask what changes the next action

Default to one short setup screen of at most three questions. Time is a key constraint across all seven modes. Only ask unanswered questions that materially affect the lesson:

1. **Topic and outcome**, free text: “What topic or task do you want to work on, and what would you like to be able to do?” Adapt this to the branch below. Accept an exercise, explanation, source, or concrete goal instead of requiring a formal statement.
2. **Approximate session time**, selectable: “5–10 minutes”; “20–30 minutes”; “45–60 minutes”; “Flexible / no fixed limit,” with free text for another duration. Ask “Roughly how much time do you have to study and interact with me now?” Respect tool option limits, for example by using “About 10 min / About 25 min / About 60 min” plus its free-text input. Recommend a context-appropriate duration or about 25 minutes as a neutral starting suggestion; do not treat it as chosen until the learner responds. Accept a range or “not sure” without forcing precision.
3. **Desired depth**, selectable: “Quick orientation — core intuition”; “Working understanding — apply it yourself”; “Deep understanding — assumptions, derivations, and transfer.” Recommend the context-appropriate choice, ordinarily working understanding. Depth is the desired destination; establish starting competence from actual performance. If the learner gives only a vague topic and no preference, choose a practical starting point and adjust.

Then use the branch table to tailor the opening. Ask its mode-specific preference only if still useful, replacing a setup question whose answer is already known, or as one optional follow-up. Otherwise use the first suggested interaction as a reversible default and begin. Do not ask all branch preferences, force a second setup screen, or delay learning just to complete a profile.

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

If the learner skips questions or says “you decide,” choose reversible defaults and begin. Only ask a follow-up when essential information remains unavailable, such as the topic itself. Do not mistake an unsubmitted form or a preselected option for a learner response. A new free-text message can supersede the pending form: infer their intent and continue from it.

Transition with a single natural sentence, for example: “In about 25 minutes, we'll practice choosing SQL joins, with hints as needed and a fresh problem at the end.” Then present the first task. Do not produce a long learning contract or ask for approval to start.

## Behavioral checks for future revisions

- `$adaptive-tutor-codex` opens only the mode chooser; no invented subject or immediate lesson.
- `$adaptive-tutor-codex practice SQL joins; I know SELECT and GROUP BY` opens a Practice-specific setup with the known topic and background retained.
- `$adaptive-tutor-codex quiz me on conditional probability; one unseen problem at a time` accepts the mode and starts an assessment when the scope is sufficient.
- “Teach-back, recursion, rigorous; here's my explanation…” evaluates that explanation rather than interviewing again.
- “Rapid plan: 6 hours to write basic SQL reports; new to SQL” uses the supplied budget and baseline, and includes retrieval and independent application.
- “Switch to Socratic” retains the active topic, target, and observed gaps.
- “Socratic, Bayes' theorem, I have 8 minutes” retains the supplied budget, focuses on one useful inference, and leaves room for a short check.
- “I have 15 minutes now and 20 hours over the next month” treats these as two separate budgets.
- “Actually, only five minutes left” narrows or closes the current activity and identifies the best next step; it does not restart onboarding.
- “Just explain it in two sentences” bypasses menus and questions.
- Ordinary requests to implement code or edit prose remain task-completion requests.
- A learner reports “no buttons”: switch rendering routes and include a real inline content reference; never repeat “choose above.”
- Clicking a mode reveals the corresponding setup controls; changing mode preserves topic, time, and depth.
- Submitting a chosen mode and context produces one follow-up containing those selections. Missing/failed host messaging exposes the copyable request instead of claiming it was sent.
- A submitted chooser response starts learning and does not trigger the menu again.
- Optional preferences stay collapsed initially; a learner can start after topic, time, and depth alone.
- A custom duration such as “5–10 minutes” survives submission without forcing a precise number.
- “You decide” selects Learn; “teach me in 10 minutes” does not silently select curriculum planning.
