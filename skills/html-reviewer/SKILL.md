---
name: html-reviewer
description: Present work for preview or review in interactive HTML with grouped alternatives, clear selection states, and durable user notes. Use across projects and content types when the user asks to preview, compare, inspect, or review material; honor an explicitly requested format or analysis-only response.
---

# HTML Reviewer

Make work easy to inspect, compare and annotate. For preview or review requests, default to an interactive HTML reviewer when there is material to show. This applies to documents, plans, designs, data, code changes, media and other work; it is not an asset-only workflow. An ordinary question asking for an assessment, with no useful visual or annotatable material, does not require a new app.

Adapt the broad structure below to the content and project. Reuse a suitable existing reviewer and its authoritative notes instead of creating a competing review surface. Respect an explicit request for another format, inline feedback only, or no server. Skill invocation does not authorize generation, publication, deployment or paid operations.

## Organize the review

- Give the review a clear title, scope and stable display order. Keep a summary of what is new or awaiting a choice, with search and useful filters when the collection warrants them.
- Group related items with restrained, distinct accent colors and visible group names. Use labels, borders and text so color is never the only signal. Keep status colors distinct from group accents.
- Show concise names, descriptions and relevant tags. Use a renderer suited to each item: readable text, a diff, a table, an image, playable media, an embedded preview or a link to the actual artifact. Do not turn every type into an image or force audio-specific controls.
- Always show a publication timestamp beside each reviewed item/version title, including date, time and timezone. Save `published_at` with the exact reviewed identity when that version is first published; keep it unchanged on reload, approval or later edits to other items. Do not substitute the current time or a file modification time. Preserve historical timestamps; if only a dated archive is known, label it “Published by” with its provenance, and if no reliable time exists, show “Publication time unavailable” rather than inventing one.
- For each file-backed item, place a small **Open file location** icon beside its name or controls. Give it a tooltip, an accessible label naming the item and a comfortable hit target. In a local reviewer, reveal the exact reviewed file selected in the system file manager. If native reveal is unavailable, offer an accurately labeled copy-path or source-link fallback; omit the action for material with no file or source location.
- Give different tag meanings distinct, consistent colors. For example, distinguish a new item, its content type and its alternative relationship instead of tinting every tag with the group color. Keep secondary metadata quieter; reuse the same tag color across groups. Preserve readable text contrast and explicit labels, and reserve approval/status colors for their stated decisions so a category tag cannot look approved.
- Make originals, current versions and alternatives recognizable. Label alternatives within their family and show exactly what each is an alternative to; provide a visible link to that reference when available.
- Keep lifecycle and decision states separate. **New** describes the review round; **Alternative** describes a relationship; **Approved** records an explicit decision. A new alternative remains a candidate until selected.
- Distinguish **Primary candidate**, **Secondary candidate**, **Needs changes**, **Rejected** and **Approved** in plain language. A preferred or provisional candidate is not final approval. Show any partial approval, condition or intended-use restriction next to the status.
- Place an editable note beside or immediately below each item. User-authored note text is **red**, including saved-note displays and restored drafts. Choose a red with at least 4.5:1 contrast on the actual background; preserve readable focus, selection and error states.
- Support comfortable narrow-screen use and keyboard operation. Keep comparison context visible, and use explicit controls instead of surprising autoplay or navigation.

## Zoom and pan

Every visual asset in a preview (image, sprite, animation, tile, texture, map) gets its own **1×, 2×, 3× and 4×** buttons, and the user can move it inside its frame by **holding the middle mouse button, with a hand cursor**. This is the default on every new or revised preview page; the user does not have to ask.

Use the bundled [assets/zoom-pan.js](assets/zoom-pan.js) instead of writing it again: copy it beside the page, or paste it into the page when that must be a single file. Put `data-zoom` on an image, or call `ZoomPan(canvas, {label, zoom, focus})` for an animation; the top of the file lists the options. If a page needs its own version, keep what the script guarantees:

- 1× is the asset's native size and each step is an exact multiple of it. One asset pixel covers a whole number of real screen pixels, also when the display is scaled (125%, 150%), and pixel art is never smoothed.
- Holding the middle button pans at every zoom, shows the closed-hand cursor, and does not start the browser's autoscroll. The wheel still scrolls the page and the left button keeps its normal use.
- Zooming keeps the same spot in view and does not restart an animation. A button puts the asset back in the middle.
- Buttons have accessible names and show which zoom is on. Keys 1 to 4, the arrow keys and 0 do the same when the frame has focus. One finger moves an enlarged asset on a touch screen.

When several assets are compared, add one control that zooms all of them together. Non-visual material (text, tables, code, audio) needs no zoom buttons.

## Identity and approval

Before publication, find the project's artwork or content versioning rule. Check the displayed name against its family, predecessor, scope of change and published alternatives, independently of the reviewer release. Verify both names in the running page. Preserve exact identities when correcting a display alias.

For artwork decision rows, use this order directly above the note: a filled checkbox displaying the current decision, then **Rejected X** (red), **Candidate ?** (yellow), and **Approved ✓** (green). Use colored backgrounds with legible neutral text and symbols. Give the indicator an accessible name without a visible “Status” label. The three buttons explicitly set the decision on that exact asset; retain prior decisions and keep note edits independent. Keep Final distinct from Approved.

Use a stable item ID plus the exact reviewed content identity, such as `id@sha256` or `id@immutable-version`. For non-file material, create an immutable snapshot or deterministic content hash. A mutable URL or filename alone is insufficient. Retain source paths or references so a later agent can locate the actual content.

Keep a machine-readable catalog describing each item's identity, group, display order, content type, title, source, tags, round and status. Store explicit relationships such as `alternative_of`, `derived_from` or `supersedes` with the referenced **ID and version/hash**, not just “option B.” Adapt the schema to the project rather than adopting a media-specific format.

Pin decisions to the reviewed identity and scope. Preserve existing decisions when adding entries. Changed content gets a new identity; retain old notes and approval history without silently moving them to the new version. Missing notes, empty notes, unseen items and “no objection” are not approvals or rejections. A request for alternatives does not revoke unrelated approvals.

If approval controls are useful, make their effects explicit and save the exact decision separately from free text. Comments can contain requests or preferences, but must not silently toggle status, authorize spending or trigger external actions. Preserve uncertainty and qualifications when interpreting feedback on the next turn.

## Durable notes

Notes must survive closing the browser, the agent app and the computer. Use one authoritative on-disk store in a stable project location, accessible to future agents. A local server is a suitable default; an existing application backend is also acceptable. Browser storage is a secondary recovery draft, never the only copy described as saved. Do not use a hosted page as the reviewer unless the user asks for one, because it usually cannot write the on-disk store.

- Keep the reviewer, catalog and notes in the project the work belongs to, never in a temporary session or scratch folder that may be deleted. If no project folder is open, ask where to keep them before collecting notes.
- Read the existing catalog, notes and launch documentation before edits. Choose one canonical location and server per review; do not split real notes across worktrees or copied reviewers. Record the actual location in the review's documentation.
- **Autosave every note by default.** Save after a short typing pause, on blur, and immediately on screenshot paste. No Save click required. Show pending, saving, conflict and retry states. Show **Saved** only after durable acknowledgement. Keep unacknowledged drafts and warn before closing with pending edits where supported.
- Accept one or more screenshots pasted directly into any note box, even without text. Assign order at paste time, before asynchronous processing. Preserve duplicates and clipboard order. Save full images on disk with an ordered attachment list (position and agent-readable relative path) on the exact note, version and frame. Text edits must retain attachments. Number the previews and open originals on click.
- Verify two rapid pastes survive a text edit and restart in order. On follow-up, open the saved images in that order alongside the note. “First screenshot” means the first pasted, regardless of filename or upload completion time.
- Update one entry at a time using its expected revision. Serialize writes, write a temporary file in the same directory, flush it, and atomically replace the authoritative file, or use a transactional database with equivalent guarantees. Retain recoverable history or backups appropriate to the project.
- Reject stale revisions rather than overwriting a newer note. Preserve the local draft, show the saved version and offer an explicit resolution. Unrelated items' notes must remain intact.
- Preserve empty-string clears as intentional updates. Keep revision and timestamp metadata. On malformed stored data, preserve the file and refuse destructive replacement; report how to recover it.
- Keep drafts keyed to the same item identity. Reconcile drafts against current server revisions on reopen; never overwrite current notes automatically or attach an old draft to revised content.
- Persist the catalog and feedback in readable JSON or another documented format with item ID, content identity, note, decision, revision and timezone-aware timestamps. Track the last change to text or attachments separately from decision changes. A resave must not refresh unchanged feedback. Optional exports never replace autosave.

If the user explicitly requests a static-only deliverable, explain its persistence limits and provide a deliberate save/export path. Do not claim browser-local drafts have the same durability as acknowledged disk saves.

## Operate and resume

Keep local services bound to loopback, serve only intended content, validate writes and confine paths. Render note text as text, and sandbox untrusted executable previews. Do not expose an arbitrary file-reading or writing endpoint.

For native file reveal, resolve the requested item identity through the server's catalog, check the current file identity and confine the resolved path to intended review roots. Accept no arbitrary client path or shell command. Require an explicit user click and use a platform file-manager API or argument-safe process launch. Do not claim that a browser `file://` link opens a containing folder reliably; report reveal failures without changing notes or approval state.

Provide a short local launcher and restart instructions identifying the canonical notes path. The user must not depend on a server tied to an agent session, such as a background task or a preview. Check an occupied port belongs to the intended reviewer before reusing it. On Windows, launch background helpers hidden. Data persistence does not imply that the server restarts automatically after reboot; install no startup task or service unless requested.

On feedback requests, read the authoritative store directly, including older item and frame notes outside the current view. Match exact versions, compare revisions including intentional clears and flag unmatched identities. Keep interpretations separate from the user's original wording.

**Reconcile before acting.** For each request, check the current prompt, relevant chat instructions, decisions, successor versions and verified outcomes. Follow the latest applicable user instruction for that specific scope across chat and notes. Use edit times as evidence only. Editing one part of a note does not renew the rest. Skip completed, withdrawn or superseded requests unless the user reopens them.

Complete still-relevant, authorized work in scope. If conflicting instructions could undo newer work and intent is unclear, preserve that part and ask while continuing elsewhere. Record decisive chat instructions and their scope in the handoff. Link each addressed revision to its verified outcome. Recheck and report what remains open before delivery.

## When Claude runs this skill

- A claude.ai artifact is a hosted page: do not publish the reviewer as one unless the user asks.
- Check the page in the built-in browser pane. Its mouse tool has no middle button, so test the pan on `.zp-view` with synthetic events: `pointerdown` with `button: 1, buttons: 4`, `pointermove` with `buttons: 4`, then `pointerup`. Report that a physical middle-button press was not tested.

## Verify and deliver

Validate the behaviors that matter with disposable fixtures, never fabricated choices in real user notes: save and reload, restart and reload, stale-revision conflict, failed-save draft recovery, and preservation of earlier identities when adding or revising an item. Inspect representative wide and narrow layouts, red-note contrast, distinct tag colors and their contrast, grouping, status labels and alternative references. Check that file-location actions target the exact item and reject unknown identities, changed or missing files and paths outside the allowed roots. For visual assets, try every zoom button and the middle-mouse pan. Use the content-specific checks needed for playable or embedded material.

Deliver the reviewer link or file, briefly state where notes are saved, and provide restart instructions if a server is required. Distinguish technical verification from the user's content approval. Keep the review's owning documentation current so future work finds the same authoritative catalog and notes.
