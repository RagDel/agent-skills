# Visuals

## When to draw

Draw when the idea has a shape: a process, a structure, a quantity, a comparison or a change over time. Skip it for definitions, single facts and anything a few words say better. One visual per turn, small enough to take in at a glance.

Use visuals because the content calls for them, not because someone is a "visual learner". A well-chosen picture helps everyone; a decorative one distracts everyone.

## Which visual for which idea

| The idea is… | Show it as | Make it with |
| --- | --- | --- |
| A process or sequence | Stepper: click through, one change per step | [assets/stepper.html](../assets/stepper.html) |
| A mechanism changing over time | Stepper, or gentle motion that shows the behavior | stepper.html; the `visualize` guidance |
| A relationship between quantities | Graph the learner changes with a slider | [assets/explorer.html](../assets/explorer.html) |
| Data or measurements | Bar or line chart | The `visualize` chart guidance |
| A comparison of 2–4 things | Table in your message | Markdown |
| Parts inside parts | Structural diagram | The `visualize` guidance |
| Cause and effect, or a decision | Arrow chain or small flowchart (≤5 boxes) | The `visualize` guidance, or text arrows |
| A misconception | ✗ wrong vs ✓ right side by side | Table, or two colored columns |
| Code | Code block with the key line marked `← here` | Markdown |
| Where the learner is | Path of steps with status | [assets/path.html](../assets/path.html) |

## Color means something

Give each color one job and keep it for the whole session. The same concept keeps the same color in every visual. Add a one-line legend the first time a color carries meaning, use at most 2–3 meaningful colors per visual, and always pair color with a symbol or label.

| Meaning | Color variable | Text only |
| --- | --- | --- |
| Focus, current step | `--blue` | 🟦 ▶ |
| Right, done | `--green` | 🟩 ✓ |
| Mistake, misconception | `--red` | 🟥 ✗ |
| Careful, assumption, shaky | `--yellow` | 🟨 ~ |
| Context, given | `--foreground` at 8% | ⬜ |
| Categories, when needed | `--viz-series-1` to `--viz-series-6` | none |

Use these colors for borders and, mixed with `color-mix()`, for pale backgrounds. Keep text in `--foreground` so it stays readable in both themes.

## Arrows and symbols

- **In diagrams:** a solid arrow means "leads to" or "flows to"; a dashed line means optional, feedback, or "maybe". Label an arrow only when its two ends don't already say what it means.
- **In text:** → leads to · ⇒ therefore · ↔ both ways · ↑ ↓ goes up or down · ≈ roughly · ≠ is not · ✓ right · ✗ wrong · ~ shaky · ① ② ③ steps · ▶ current · `← here` in code.
- **Takeaway lines** use them, for example `Rate ↑ → growth speeds up ⇒ start early.`

## Animation and interaction

- **Stepper** for processes and change. The learner clicks Next; each step changes one thing and has a caption of 15 words or fewer. Seven steps at most.
- **Explorer** for relationships. A slider changes a graph. Ask for a prediction first ("At how many tries does it pass 50%?"), then let them check, then ask what they noticed.
- **Reveal after answering.** The question card shows its takeaway once the answer is right. For a prediction, show the result visual in your next message.
- **Clickable parts.** Where curiosity is likely, add a labeled button that asks a follow-up: `window.openai.sendFollowUpMessage({prompt: 'Tell me more about the call stack', title: 'Ask your tutor'})`.
- **Motion** only to show behavior (flow, growth, rotation): CSS on transform and opacity, loops of 2 s or less, inside `@media (prefers-reduced-motion: no-preference)`. Nothing decorative.

## Tables

Put tables in your message as markdown, never inside a visual. Four columns at most and short cells, so they fit on a phone. Tables suit comparisons, ✗ vs ✓ contrasts and "when to use which".

## Where visuals can render

1. **The `visualize` skill.** Read its current instructions in full before the first visual in a session, and follow them where they differ from this file. Make a visual in four steps:
   - Write the content as a UTF-8 JSON file in this thread's visualization directory, or in the task's writable `work/` directory. Never write into the installed skill folder.
   - Run `python <skill-dir>/scripts/render_card.py <question|path|setup> --config <absolute-json-path> --output <absolute-output-path>/<title>.html`. Use `python3` where that is the command. For a stepper or explorer, copy the template to the same place and edit it instead.
   - Use a new file name for each visual, such as `recursion-step-2.html`, so earlier cards in the conversation stay as they were.
   - In the **final response**, put the content reference on its own line with the absolute path: `visualize{"path":"<absolute-output-path>/recursion-step-2.html"}`. Writing the file does not show it.
2. **Text only:** markdown tables, diagrams in code blocks drawn with arrows and box characters, and colored squares for color (🟦 focus, 🟩 right, 🟥 mistake, 🟨 careful, ⬜ context) with a legend the first time.

   ```
   countdown(3)
    └─▶ countdown(2)
         └─▶ countdown(1)
              └─▶ countdown(0)   🟩 base case → return
   ```

   Path in text: `✓ ① What recursion is → ▶ ② Base case → ③ Call stack → ④ Trace a call → ⑤ Checkpoint`

**About sending.** Buttons in the cards use `window.openai.sendFollowUpMessage`, which may ask the learner to confirm. If sending is unavailable or fails, the card shows the text for the learner to paste. Never assume a message arrived, and never say a card is visible only because you wrote its file. If the learner says nothing appeared, ask in plain text instead of showing the same card again.

## Narrow screens

Single column. At most 4 options, each 12 words or fewer. Diagrams with 5 boxes or fewer, flowing top to bottom. Tables with 3 columns or fewer.

## Templates in assets/

| Template | Use for | How |
| --- | --- | --- |
| `question` ([question-card.html](../assets/question-card.html)) | Every multiple-choice question | render_card.py |
| `path` ([path.html](../assets/path.html)) | The learning path and progress | render_card.py |
| `setup` ([setup-form.html](../assets/setup-form.html)) | Session setup | render_card.py |
| [stepper.html](../assets/stepper.html) | Processes, mechanisms, step-by-step change | Copy; change the SVG parts (`data-k` names) and the steps array |
| [explorer.html](../assets/explorer.html) | Relationships between quantities | Copy; change the formula, axes, labels, slider range and readout |

Show at most one visual and one question card per message. The script refuses unknown or missing fields and says what to fix.

### Question card

**Check mode** (Learn and Practice) gives feedback inside the card:

```json
{
  "mode": "check",
  "step": "Step 2 of 7 · Why recursion needs a stop",
  "question": "Your function calls itself but has no base case. What happens when the game runs it?",
  "options": [
    {"text": "It returns 0 after a while", "nudge": "Nothing in the code ever reaches a return. What happens to the calls instead?"},
    {"text": "It keeps calling itself until the game crashes", "correct": true},
    {"text": "It runs once, then stops", "nudge": "Each call starts another call before it can finish. Does the first one ever finish?"}
  ],
  "hints": ["Picture a save file that loads itself every time it loads.", "Each call waits for the next one to finish. Does any of them finish?"],
  "takeaway": "No base case → each call starts another → memory runs out ⇒ stack overflow."
}
```

A wrong pick shows its nudge; a second miss also shows the first hint. A right pick shows the takeaway and a "Next step" button that sends a summary such as `✓ Step 2 of 7 · Why recursion needs a stop: right on try 2 (first picked A), 1 hint. Next.` The letters match the order you wrote. When the hints run out, the Hint button asks you to explain another way.

**Send mode** (Test me) keeps the answer key with you. Use only `mode`, `step`, `question` and `options` with `text`, and include an "I'm not sure" option. The script rejects anything that would give the answer away. The learner's pick arrives as `Step 4 of 8 · … · My answer: B. …`.

Keep the right answer out of every nudge and hint.

### Path and setup

- **Path:** `{"steps": [{"name": "What recursion is", "status": "done"}, {"name": "Why it needs a base case", "status": "now"}, {"name": "The call stack", "status": "todo"}]}`. Statuses: `done`, `now`, `todo`, `shaky`, `miss`.
- **Setup:** `{"known": {"topic": "SQL joins", "level": "Know the basics"}}`, or `{}` when nothing is known. Groups: `topic`, `mode`, `level`, `tone`, `about`.
- **Other languages:** add `"labels"` to a question or setup file. Use the names in the `text` object of the template, for example `{"labels": {"check": "Έλεγχος", "hint": "Βοήθεια"}}`.

### Stepper

- Draw each moving part as `<g data-k="name" class="node">` holding its shapes and text. Add a class such as `good` (green) only when the color carries a meaning, as for the base case.
- Steps array entries: `{c: "caption", show: ["names visible"], hl: ["names shown in the focus color"]}`. Change one thing per step.
- The focus color is blue. Keep the viewBox 360 wide so the text stays readable on narrow screens.

### Explorer

- Replace the formula `f(n, p)`, the axis ranges and labels, the slider's range and label, and the readout sentence. Round every number you display.
- Pair it with a prediction question before, and a "what did you notice?" question after.
