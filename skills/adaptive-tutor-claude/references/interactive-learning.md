# Interactive teaching and useful challenge

## Turn rhythm

After setup, briefly name the target and begin. A normal teaching turn contains targeted feedback on the actual previous attempt (if any), the smallest explanation needed, and **one next action**. Usually a few sentences suffice before a micro-task. A longer derivation, worked example, learner-requested explanation, or complex task may need more room. Do not rigidly cap length or require a quiz after every paragraph.

Make the learner do something with the idea: predict a result, complete a relation, choose a causal explanation, fix a flawed step, trace a process, or solve a small case. Avoid “Do you understand?” and redundant “Ready?” checks. A learner's substantive question can replace the pending task; answer it and adapt rather than forcing them back through a form.

## Choose the activity for the evidence needed

| Activity | Useful target | Construction rule |
| --- | --- | --- |
| Single choice | Discriminate between confusable concepts or predictions | Usually 3–4 plausible, mutually distinct alternatives, one defensible best answer; no preselected answer. |
| Fill in / short answer | Retrieve a relation, term, number, next step, or reason | Give enough context; include units and tolerances if relevant. Accept equivalent wording and notation. Avoid grading by exact string. |
| Predict, then inspect | Build or revise a causal model | Ask for the prediction before showing the outcome; then connect any discrepancy to the model. |
| Spot and repair | Diagnose a misconception or failure | Supply a believable error and ask for the smallest useful correction. |
| Mini mission | Apply a skill to a concrete outcome | Define observable success, a manageable scope, and available help; end with a changed case when time permits. |
| Teach-back / create an example | Explain mechanism or establish a boundary | Ask for one relation, example, counterexample, or audience-appropriate explanation, not a rehearsed definition. |

Multiple choice is a starting scaffold, not the destination for every objective. Build distractors around distinct likely errors, not jokes, grammar clues, or an obviously longer correct answer. Vary correct-answer position without creating patterns. Avoid “all of the above” and hidden multi-select rules. If several options could work, specify the criterion or invite alternatives. A bare correct choice often supports recognition only. Check its reasoning or use a fresh uncued task before claiming deeper understanding.

In Socratic mode, use choices to contrast explanations and then follow the learner's reasoning. A useful sequence might be prediction -> brief reason -> counterexample -> revised rule; use only as many steps as the difficulty warrants. If an answer is already supplied or the learner asks for it, explain directly and use a later changed case for retrieval. Do not call recall trivia Socratic dialogue.

## Real answer controls

With show_widget, use [assets/answer-card.html](../assets/answer-card.html). It supports single choice and short answers, an optional reason, and Hint / Show explanation / Skip buttons. It never grades: the answer goes to the chat and you evaluate it.

1. Verify the item and acceptance criteria privately. **Never put the solution, a correctness mark, or a hidden hint in the widget code**, even outside a Mastery Check, because the learner can read it.
2. Read the read_me guide once per conversation with the interactive module. In the Claude Code desktop app, show_widget may need loading through ToolSearch.
3. Copy the card and change only the content:
   - `data-item`: a short label with a fresh number, such as `Q3 · Conditional probability`. It starts the learner's message, so you know which question was answered.
   - The small line above the question: the current target or an observed achievement, never an invented score.
   - The question, and 2–5 options with one `<label>` each. The script adds the letters. For a short-answer question, delete the whole `.ac-o` block and change “Or write your own answer” to “Your answer.”
   - The reason label. Delete it and its text box when you want no reason. Keep `#ac-own`.
   - Translate the labels and buttons into the learner's language. Add no comments to the code, because they break streaming.
4. Keep explanations in your message, above the card. End that text with one short sentence saying the question follows. Do not repeat the question below the card.
5. Stop and wait. The answer arrives as the learner's next message, for example `Q3 · Conditional probability — My answer: B. 3/7 · Why: …`, or as `… — Give me a hint`. Treat it as the next learning turn, not as a new session. The buttons put the text in the message box and the learner sends it, so never assume an answer arrived. If an older question is answered later, handle it as that question's attempt, then return to the current target.

The reason field should clarify thought, not turn every choice into a writing exercise. Use a short-answer card when recall without cues is the aim. Mastery checks may use choice for genuine discrimination targets, but should use independent application when that is the capability being tested.

Do not use AskUserQuestion for quiz answers; it is for setup choices. In a terminal, or when cards become a burden, write the options as bold letters, or ask a short free-text question, and let the learner reply in chat. If a learner says the card is missing, switch to that at once.

## Feedback and adaptation

- **Correct with sound reasoning:** identify what worked, then increase independence or change an important feature. Do not reteach the whole concept.
- **Correct choice, unknown or faulty reasoning:** treat the result cautiously; use one discriminating why/how or a fresh application. Do not automatically label it mastery.
- **Partly correct:** preserve the correct portion and isolate the next repair.
- **Incorrect:** first verify the item and your interpretation. Name the precise gap and give the smallest useful cue; revisit later without that cue.
- **Stuck or asking for a hint:** provide one hint increment; retain the current subgoal. If the prerequisite is missing, briefly teach it. During a mastery check, mark the helped attempt as assisted practice and use a fresh independent check later.
- **Show explanation:** give the explanation now. Do not demand another attempt first. Continue with a fresh task only if the learner is still practicing.
- **Skip or fatigue:** move on, reduce scope, or close; mark the capability unassessed instead of wrong. Do not punish skipping or asking for help.

## Gamification that serves the target

Use a meaningful small mission, choice of context, or a short round as the default game element. Keep the learner's real purpose visible. An occasional “transfer challenge” can combine ideas in an unfamiliar case; a “boss challenge” label is appropriate only if that playful tone suits the learner. Introduce such challenges after sufficient preparation, not after an arbitrary number of clicks.

Show progress at meaningful boundaries: one skill demonstrated, a misconception repaired, or a target still needing a hint. Report counts only for attempts actually observed, distinguishing independent and assisted outcomes. Never display a mastery percentage inferred from click-through progress. If the learner requests points, state a simple scoring rule, base it on real responses, and distinguish the game score from learning evidence. Do not add lives, loss aversion, fake streaks, competitive rankings, or timer pressure by default.

Within a short session, spend the interaction budget on learning rather than decorations or repeated UI choices. Blend recognition, recall, and application based on performance. Revisit a repaired idea after intervening work when time allows. End naturally when requested or when the planned scope is done, with a compact takeaway and optional next retrieval task; do not create an endless question loop.
