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

When `visualize` is available and inline interaction fits, read its current skill and use [assets/answer-card.html](../assets/answer-card.html) with [scripts/render_activity.py](../scripts/render_activity.py). The reusable card supports single choice and short answers, optional reasoning, and explicit Hint / Show explanation / Skip actions. It submits to the current chat with the host-supported follow-up action. It does not grade in the browser.

1. Verify the item and acceptance criteria privately. Write a UTF-8 JSON configuration in the current task's writable output directory. Include only learner-visible content. **Never put solutions, correctness flags, hidden hints, or answer keys in the configuration or rendered file**, even for a mastery check. HTML source is accessible to the learner.
2. Use this schema (all values are plain text):

   ```json
   {
     "id": "probability-conditional-01",
     "topic": "Conditional probability",
     "mode": "Socratic",
     "question": "A bag contains 3 red and 2 blue counters. Given that the drawn counter is not blue, what is the probability it is red?",
     "responseMode": "choice",
     "options": ["3/5", "1", "2/5"],
     "reasonPrompt": "What possibilities remain after the condition? (optional)",
     "progress": "Current challenge: reason about the remaining possibilities"
   }
   ```

   Required: a fresh item `id`, `topic`, `question`, `responseMode` (`choice` or `short`). For `choice`, supply 2–5 distinct options; for `short`, omit options. Optional: `mode`, `reasonPrompt` (choice only), `placeholder`, `progress`. Use progress only for the actual current target or observed achievement, not a fabricated score. The helper rejects unknown fields to reduce accidental answer leakage; still inspect the visible wording for clues.
3. Run `python <skill-dir>/scripts/render_activity.py --config <absolute-json-path> --output <absolute-output-path>/tutor-question-01.html`. Use a fresh output file for each new question so earlier conversation cards are not silently replaced. Read back the rendered file and check the controls when changing the template.
4. Place the actual visualization reference at the end of the final response using the current visualize contract. Keep conceptual explanation outside the card; the card contains the task and its controls. Do not duplicate the question as another quiz beneath it.
5. Wait. A choice click only selects; **Send answer** submits. Treat a returned answer as the next learning turn, not another skill invocation requiring setup. The payload identifies the item and question; evaluate the learner's answer, not the button label alone. If an older card is submitted after the lesson has moved on, handle it as that item's attempt and then reconnect to the current target. Do not reset the session or blindly mark it as the current item.

The card allows an alternative answer and can request help without first requiring an answer. Its optional reason field should clarify thought, not turn every choice into a lengthy writing exercise. Use a short-answer card when uncued recall is the aim. Mastery checks may use choice for genuine discrimination targets, but should use independent application when that is the capability being tested.

Keep each answer choice in its own full-width native radio row with a wrapping label. Sentence-length answers can overflow compact `.btn` controls in `.viz-grid` columns. Use the unchanged `.form-check`, `.form-check-input`, and `.form-check-label` utilities, with wrapping inherited from the plain options container. Do not shrink, truncate, or hide answer text to make it fit. When changing the template, check long labels at 320, 360, and 736px, keyboard and label selection, and that choosing an option and typing an alternative clear each other. Selection stays local until Send answer; disable radio inputs too while sending.

Do not use a clarification-only user-input tool to administer academic quiz answers. If rendering is unsupported or becomes a burden, ask a concise free-text task in ordinary chat, following host rules. If a user reports missing controls, change the rendering route or use that fallback immediately. Never claim controls are visible merely because a file was written. Host confirmation or delivery cannot be proven by a simulated bridge test.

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
