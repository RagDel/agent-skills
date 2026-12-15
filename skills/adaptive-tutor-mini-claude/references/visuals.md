# Visuals

## When to draw

Draw when the idea has a shape: a process, a structure, a quantity, a comparison or a change over time. Skip it for definitions, single facts and anything a few words say better. One visual per turn, small enough to take in at a glance.

Use visuals because the content calls for them, not because someone is a "visual learner". A well-chosen picture helps everyone; a decorative one distracts everyone.

## Which visual for which idea

| The idea is… | Show it as | Make it with |
| --- | --- | --- |
| A process or sequence | Stepper: click through, one change per step | [assets/stepper.html](../assets/stepper.html) |
| A mechanism changing over time | Stepper, or gentle motion that shows the behavior | stepper.html; the read_me diagram module |
| A relationship between quantities | Graph the learner changes with a slider | [assets/explorer.html](../assets/explorer.html) |
| Data or measurements | Bar or line chart | The read_me chart module (Chart.js) |
| A comparison of 2–4 things | Table in your message | Markdown |
| Parts inside parts | Structural diagram | The read_me diagram module |
| Cause and effect, or a decision | Arrow chain or small flowchart (≤5 boxes) | The read_me diagram module, or text arrows |
| A misconception | ✗ wrong vs ✓ right side by side | Table, or two colored columns |
| Code | Code block with the key line marked `← here` | Markdown |
| Where the learner is | Path of steps with status | [assets/path.html](../assets/path.html) |

## Color means something

Give each color one job and keep it for the whole session. The same concept keeps the same color in every visual. Add a one-line legend the first time a color carries meaning, use at most 2–3 meaningful colors per visual, and always pair color with a symbol or label.

| Meaning | HTML (CSS variables) | SVG (ramp class) | Text only |
| --- | --- | --- | --- |
| Focus, current step | `--bg-accent`, `--text-accent` | `c-blue` | 🟦 ▶ |
| Right, done | `--bg-success`, `--text-success` | `c-green` | 🟩 ✓ |
| Mistake, misconception | `--bg-danger`, `--text-danger` | `c-red` | 🟥 ✗ |
| Careful, assumption, shaky | `--bg-warning`, `--text-warning` | `c-amber` | 🟨 ~ |
| Context, given | `--bg-neutral`, `--text-secondary` | `c-gray` | ⬜ |
| Categories, when needed | none | `c-purple`, `c-teal`, `c-coral`, `c-pink` | none |

## Arrows and symbols

- **In diagrams:** a solid arrow means "leads to" or "flows to"; a dashed line means optional, feedback, or "maybe". Label an arrow only when its two ends don't already say what it means.
- **In text:** → leads to · ⇒ therefore · ↔ both ways · ↑ ↓ goes up or down · ≈ roughly · ≠ is not · ✓ right · ✗ wrong · ~ shaky · ① ② ③ steps · ▶ current · `← here` in code.
- **Takeaway lines** use them, for example `Rate ↑ → growth speeds up ⇒ start early.`

## Animation and interaction

- **Stepper** for processes and change. The learner clicks Next; each step changes one thing and has a caption of 15 words or fewer. Seven steps at most.
- **Explorer** for relationships. A slider changes a graph. Ask for a prediction first ("At how many tries does it pass 50%?"), then let them check, then ask what they noticed.
- **Reveal after answering.** The question card shows its takeaway once the answer is right. For a prediction, show the result visual in your next message.
- **Clickable parts.** Where curiosity is likely, make a diagram part send a follow-up: `sendPrompt('Tell me more about the call stack')`.
- **Motion** only to show behavior (flow, growth, rotation): CSS on transform and opacity, loops of 2 s or less, inside `@media (prefers-reduced-motion: no-preference)`. Nothing decorative.

## Tables

Put tables in your message as markdown, never inside a widget. Four columns at most and short cells, so they fit on a phone. Tables suit comparisons, ✗ vs ✓ contrasts and "when to use which".

## Where visuals can render

1. **show_widget.** Claude's inline visual tool, with a read_me guide. In the Claude Code desktop app it is mcp__visualize__show_widget, which may need loading through ToolSearch. Before the first widget in a conversation, read the guide once with the modules you need: interactive for cards, steppers and explorers; elicitation for the setup form; diagram for flowcharts; chart for data. On a phone, tell the guide the platform is mobile. Follow its design rules, and end the text before each widget with one short sentence saying the visual follows.
2. **Artifacts,** when there is no show_widget: for an occasional larger visual such as an interactive HTML page, an SVG or a Mermaid flowchart. Keep the questions in the chat.
3. **Text only,** for example in a terminal: markdown tables, diagrams in code blocks drawn with arrows and box characters, and colored squares for color (🟦 focus, 🟩 right, 🟥 mistake, 🟨 careful, ⬜ context) with a legend the first time.

   ```
   countdown(3)
    └─▶ countdown(2)
         └─▶ countdown(1)
              └─▶ countdown(0)   🟩 base case → return
   ```

   Path in text: `✓ ① What recursion is → ▶ ② Base case → ③ Call stack → ④ Trace a call → ⑤ Checkpoint`

**About sendPrompt.** Buttons inside widgets use sendPrompt. It puts the text in the learner's message box and they send it themselves; some apps send it at once. Keep these messages short and readable, end the button's label with ↗, and never assume one arrived.

## Phones

Single column. At most 4 options, each 12 words or fewer. Diagrams with 5 boxes or fewer, flowing top to bottom. Tables with 3 columns or fewer.

## Templates in assets/

Each file is a complete, working widget filled with example content. Copy it, replace the example content, and keep the structure, class names and script. Don't add comments, which break streaming. Send one widget per tool call.

| File | Use for | Change |
| --- | --- | --- |
| question-card.html | Every multiple-choice question | Step label, question, options, nudges, hints, takeaway, mode |
| stepper.html | Processes, mechanisms, step-by-step change | SVG parts (`data-k` names) and the steps array |
| explorer.html | Relationships between quantities | Formula, axes, labels, slider range, readout |
| path.html | The learning path and progress | Step names and status classes |
| setup-form.html | Session setup | Delete groups already answered; translate the labels |

### Question card

- **Check mode** (`data-mode="check"`, for Learn and Practice): put `data-ok` on the right option and a `data-fb` nudge on every wrong one. A wrong pick shows its nudge; a second miss also shows the first hint. A right pick shows the `.tq-why` takeaway and a "Next step" button that sends a summary such as `✓ Step 2 of 7 · Base case: right on try 2 (first picked A), 1 hint. Next.` The letters match the card you wrote, so you know exactly what was picked.
- **Send mode** (`data-mode="send"`, for Test me): delete `data-ok`, `data-fb`, `.tq-hints`, `.tq-why` and the whole `.tq-bar`, and add an "I'm not sure" option. A click sends `Step 4 of 8 · My answer: B. …`, so the answer key stays with you.
- **Hints:** 1–3 `<p>` in `.tq-hints`, weakest first. When they run out, the Hint button turns into "Explain it ↗", which asks you to explain another way.
- Keep the right answer out of every nudge and hint.

### Stepper

- Draw each moving part as `<g data-k="name" class="c-gray">` holding its shapes and text. Use another ramp only when the color carries a meaning, such as `c-green` for the base case.
- Steps array entries: `{c: "caption", show: ["names visible"], hl: ["names shown in the focus color"]}`. Change one thing per step.
- The focus color is `c-blue`. Parts with a lasting meaning keep their own color.

### Explorer

- Replace the formula `f(n, p)`, the axis ranges and labels, the slider's range and label, and the readout sentence. Round every number you display.
- Pair it with a prediction question before, and a "what did you notice?" question after.
