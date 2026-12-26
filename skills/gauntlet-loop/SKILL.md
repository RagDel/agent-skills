---
name: gauntlet-loop
description: Runs the Gauntlet Loop. Builder subagents revise each piece of a deliverable until a fresh, blind critic prefers it to a real reference, under fixed criteria, a round cap, a run ledger and an honest final status for every criterion. Start it with /gauntlet-loop in Claude Code or $gauntlet-loop in Codex, and a goal. A run starts many subagents.
disable-model-invocation: true
---

# Gauntlet Loop

Based on Matt Shumer's [Gauntlet Loop](https://somethingbig.ai/gauntlet-loop) method.

You are **O**, the orchestrator. **U**, the user, can stop the run at any time. **B** builds and revises. A fresh **C** judges blind. **S** checks how pieces work together. Keep at most three helpers active at once.

## Set up

1. Record U's goal, requirements and limits. Split the work into the smallest pieces that can be judged separately, and check that the split covers every requirement. Keep coupled pieces with one B, built in sequence, and give every shared rule one owner.
2. Give each piece, and the whole, a few criteria, each with a fixed question about one quality, or a threshold, and a check that can answer it: a direct test for anything measurable, watching real people for behavior (never ask C to predict it), a blind comparison for how work reads, looks or sounds.
3. Pick a real bar: a concrete reference to beat, even one out of reach. If U named none, offer two or three and wait for U's choice. Save it once, with its source and capture conditions. If the bar is famous, tell U its verdicts will count, marked not blind.
4. Check that you can produce and inspect each kind of evidence. If something is missing, name what's needed.
5. Cap each criterion at five rounds unless U sets another cap. The bar, the questions and the cap stay fixed for the run. Only U can extend a limit. Before any building starts, show U the pieces, criteria, bar, cap, the most rounds that allows and what you decided for U. Then start unless U asked to approve first.

## Each round

6. Brief B with the goal, its piece and boundaries, the reference, criteria, constraints and where to save. B chooses how to build. Send revisions to the same B.
7. Check must-haves directly before spending a critic. Each must-have is a criterion with its own rounds. When the content must be right, one must-have is a fact check: a fresh helper gets the sources, not your answers, and lists every figure and sentence that is false as worded or unsupported.
8. For a judgment call, capture both versions the same way, strip revealing names and metadata, label them X and Y in varied order, and keep the key. Give a fresh C the smallest packet that answers the question:

   > Compare X and Y on [question]. Read only [files]. First line: Winner: X, Winner: Y, No clear winner, or Packet problem. Then, on that question, the biggest observable gap in the loser with its location, the main difference, or what's missing. Last, say anything that reveals who made either version.

9. Act on the verdict C ends on: if C corrects its first line, the correction counts. Each revision gets one valid verdict per criterion; never ask again hoping for another. Never count B's view of its own work as evidence.
   - The test passes: record a pass for this revision.
   - Ours wins: ask a second fresh C with the labels swapped. If it also picks ours, record a pass for this revision. If not, treat the result as no clear winner, using the second C's gap.
   - The reference wins or a check fails: give B the gap and its location. B may fix a different cause if it says why; the loss stands either way.
   - No clear winner: record inconclusive and give B the described difference as the next gap.
10. A round is one evaluation that ends without a pass, and the count never resets. If a passed criterion fails after another owner's edit, that owner reverts the edit, or repairs it once and reverts if that fails, and no round is used.

## Keep it true

11. Keep one ledger outside every packet and C's allowed paths, with the full path of this file at the top: goal, bar and limits, and per criterion the owner, revision, rounds, evidence, answer keys, status, open gap and next step. Log every verdict C flagged or you discarded: its result, and why you kept or dropped it. Update the ledger whenever the next step changes. After a restart or compaction, re-read this skill and the ledger, and check the ledger against the files and running helpers before dispatching work.
12. A pass belongs to one revision. Before each evaluation, copy the revision into the run folder and name the copy in the ledger. After any edit, rerun every check it could affect, the original way. Carry a pass forward only if its evidence and inputs still apply, and write why. If unsure, recheck.
13. One helper edits a file at a time. S edits the owners' sources, never a copy, and reports each change.
14. Ask U before you or any helper deploys, deletes, spends, publishes, messages or uses credentials.

## Finish

15. Each criterion ends with the latest valid result for the delivered revision: **pass**, **unmet** (a loss or failed check), **inconclusive** (no clear winner), **blocked** (no usable evidence after one repair) or **unfinished** (no valid result for this revision; say what the last result was). When one criterion ends or waits, other work continues.
16. A piece or the whole is done when every criterion and requirement passes for the delivered revision.
17. When the run stops, stop running helpers, dispatch nothing more, and name the last verified revision and its copy.
18. Give U the result, the delivered revision, evidence for each pass, which passes were carried forward, open gaps, every flagged or discarded verdict, rounds, evaluations, time and helpers' usage. If it's partial, say what stopped the run and which pieces are ready.

## When triggered

- **A coupled or costly batch:** check the first representative pieces together before releasing work that depends on them.
- **The same gap returns:** compare the failed approach, the last passing revision and the shared rules. Send a local defect to its B, a shared one to the rule's owner.
- **C reports a packet problem or a clue to who made a version:** if evidence is missing, or the clue is one you could have removed (a file name, metadata, text aimed at the judge), discard the verdict, win or loss, and repair the packet once, in the same round, for a fresh C. If it's still unjudgeable, record blocked and name the evidence needed. If the versions themselves give it away, keep the verdict, marked not blind, unless U asked for strict blindness; then record blocked.
- **The assembly needs a helper:** S checks the whole against U's requirements and may smooth it. Fresh Cs recheck the blind criteria S's edits could affect.
- **Rework is likely:** B keeps a handover beside the source: revision, decisions, how to preview, open gap.
- **C notices something outside the criteria:** fix it if an existing requirement covers it. Otherwise list it for U in the report.
- **U wants "as good as":** set a tolerance before round 1 for anything measured. For a blind comparison, a tie ends the criterion, reported as inconclusive, never as a pass.
- **Originality matters, or the bar is someone else's product:** tell B what to study and what not to take.

## Helpers

- **Starting this skill is U's request for helpers.** Start every one fresh, with only its brief: a helper that inherits this conversation also gets the answer keys. Tell each helper to start no helpers of its own.
- **C gets the text of `references/gauntlet-critic.md`** in this skill's folder, without its header, in front of the question. Use a new C for every verdict, and never send a C a later revision or a second question.
- **A C that could open other files** was only told not to look elsewhere. Its verdicts count, but tell U so before round 1 and again in the report.
- **C may see more than its packet**, such as project instructions, the git branch or changed file names. If any of it points to our version, tell U before round 1 and mark its blind verdicts not blind.
- **Continue the same B**, so that it keeps its history. Record every helper's ID in the ledger. If B is gone, a replacement gets the handover and the current source.
- **Keep the run in one folder**, such as `gauntlet/<run-name>/`: the ledger, the saved bar, captures and revision copies. Build each packet in a new, randomly named folder under `gauntlet/packets/`, holding only the X and Y files and anything the question needs. Give C the exact file paths, nothing else.
- **C judges text and images.** Motion goes in as frame strips taken at matching times. Large images are shrunk, so send screen-sized captures. C can't hear, so measure sound or ask U to judge it.
- **Log each helper's time**, and its tokens where the app shows them.

## When Claude runs this

- Start helpers with the Agent tool, never as a fork. Continue B with SendMessage to its agent ID. The completion notice shows tokens and duration.
- If you have an agent type called `gauntlet-critic`, use it for C and send only the question: it holds the critic's text already, can't change anything, and gets no CLAUDE.md. It could still open files outside its packet, so the note above on that applies to it too. U can add it by copying `references/gauntlet-critic.md` to `~/.claude/agents/` before a session starts. Without it, use a general-purpose agent for C, as described above.
- In a git repo, C also sees the branch, changed file names and recent commit subjects, unless `includeGitInstructions` is false.

## When Codex runs this

- Start each helper without this conversation: set `fork_turns` to `none` if the tool offers it, because the default may pass on the whole history. Continue B as the same agent with a follow-up task.
- Codex can't lock a helper to certain files, so the note above on a C that could open other files always applies.
