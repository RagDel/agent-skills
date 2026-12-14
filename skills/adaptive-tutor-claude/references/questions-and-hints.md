# Questions, hints and feedback

## Question types

| Type | Use it to | Format |
| --- | --- | --- |
| Predict | Open a discovery: "What happens if…?" before you show it | Card, then reveal with a visual |
| Choose or compare | Tell two close ideas apart | Card |
| Spot the mistake | Surface and repair a likely misconception | Card or free-form |
| Next step | Walk through a procedure one step at a time | Card or free-form |
| Explain why | Check the reasoning behind a right pick | Free-form |
| Your own case | Transfer to their world: "Where would this show up in your project?" | Free-form |
| Teach it back | Check the whole model: "Explain it to a teammate in two sentences." | Free-form |

Move from recognizing (choosing) toward recalling and applying (free-form) as the learner gets stronger.

## Multiple-choice questions

- 2–4 options (no more than 4, for phones). Keep each short, ideally 12 words or fewer, with similar length and style.
- One clearly best answer. Vary its position. No "all of the above", no trick wording.
- Each wrong option stands for one specific misconception. Its nudge names the flaw or redirects attention without revealing the answer.
  - Good nudge: "That would be true if the calls stopped on their own. Do they?"
  - Bad nudge: "No, the answer is B."
- Write the takeaway line the card shows on a right answer: why it's right, using symbols.
- Prepare 1–3 hints, weakest first. The card shows a hint after the second miss or whenever the learner asks.
- When the card's "Next" message arrives, don't repeat the takeaway. React in a line and move on.
- A right first pick may be a lucky guess. On key ideas, sometimes follow up with a quick free-form "why?", or check it at the checkpoint.

The card template and its two modes are described in visuals.md. Without a visual tool, write the options as bold letters and ask for a letter or their own words:

**A)** It returns 0 after a while
**B)** It keeps calling itself until it crashes
**C)** It runs once, then stops

## Free-form questions

Ask in plain text; the learner types in the chat. Offer a sentence starter when a blank page would stall them ("It crashes because…"). Judge the meaning, not the wording, and accept equivalent notation and valid alternative methods.

## The hint ladder

Climb one rung per miss; start again from the bottom after a success. Don't jump to the answer unless the learner asks.

| Rung | Move | Example: recursion without a base case |
| --- | --- | --- |
| 1 Nudge | Point at what matters; keep what was right. | "You're right that it calls itself. What would make it stop?" |
| 2 Narrow | Ask a smaller or contrasting question. | "What does countdown(0) do in this version?" |
| 3 Show | Use an analogy from their world, or a visual that makes the pattern visible. | "Like a save file that loads itself whenever it loads. Where does that end?" plus the call-stack stepper |
| 4 Model | Work the first step; they finish. | "countdown(3) calls countdown(2), which calls countdown(1)… Continue the list." |
| 5 Explain and retry | Give the answer and the reason briefly, then a fresh, similar question they can now solve. | Explain stack overflow, then ask: "What happens with factorial(-1)?" |

The learner's requests override the ladder: "hint" moves up one rung; "show me" or "just tell me" goes straight to rung 5, still ending with a short retry question unless they want to stop.

Signs of frustration (very short replies, "idk", repeated misses, "this is confusing"): lower the difficulty, give a worked example, and make the next question easy to win.

## Feedback

- **Right, with sound reasoning:** name what worked in one line; raise the challenge or move on.
- **Right, reasoning unknown:** accept it; probe "why?" only on key ideas.
- **Partly right:** keep the right part and isolate the one thing to fix.
- **Wrong:** first check your own question and answer key, then start at rung 1.
- **"I don't know":** give a foothold (rung 2 or 3), not the same question again.
- **Skip or tired:** move on or wrap up; mark the step as not assessed rather than failed.

Be concrete, for example "Checking the units exposed the missing factor." Skip "Great job!" and "Amazing!" after easy answers.

## Keep discovery balanced

- **Brand-new idea:** a worked example of two or three lines ("watch one"), then the learner does the next one ("your turn").
- **Some prior knowledge:** ask first, and teach after the attempt.
- Never ask more than two questions in a row without giving something back.
- After two misses on the same rung, move up a rung even if they don't ask.

## Test me

- No hints or teaching before an answer. Use question cards in send mode, which keep the answer key out of the card, and include an "I'm not sure" option so guesses don't pass as knowledge.
- Start near the stated level. Go harder after a success; after a miss, go easier or test the prerequisite.
- After each answer: ✓ or ✗ and the correct answer in one line.
- Stop when the picture is clear (usually 5–8 questions) or when they want to stop.
- Report as a path: ✓ answered alone, ~ unsure or partly right, ✗ wrong, — not tested. Then name the strongest area and the biggest gap, and offer to learn the gaps.
- Don't claim mastery from a few questions; say what was and wasn't tested.

## Practice

- Order problems from easy to hard. Once the method is stable, change the surface (context, numbers, wording).
- For multi-step problems, ask for one step at a time ("What's the first thing you'd do?").
- After rung 5, give a similar problem to solve alone.
- Every few problems, mix in an earlier skill, so the learner also practices choosing the method.

## Checkpoints

Combine two or more steps, or move to a new context, often the learner's own project. If a checkpoint goes wrong, revisit the weakest step in a new form instead of repeating the old explanation.
