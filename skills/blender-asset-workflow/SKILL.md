---
name: blender-asset-workflow
description: "Create or revise Blender game props, materials, rigs, animation clips and exports. Use for asset production and delivery. Skip character anatomy, static posing and local body or grip repairs."
---

# Blender asset workflow

Identify whether the request concerns prop design, a material edit, rig or clip authoring, or export. Preserve the existing asset, working connection and approved content. For character creation, anatomy, static posing or local body and grip repairs, use a character modeling workflow such as `3d-character-modeler` if available. Keep character review steps out of material-only and export-only work.

Before editing, identify the source `.blend`, scene, affected objects and Blender version through the available tools. Establish whether the connection controls the open desktop scene or a separate process; preserve unsaved work. A timed-out mutation may still be running: inspect its state before retrying or changing connections.

First make two checks (commands: section 2 of the reference):

1. **Newest version.** Use the newest Blender installed on this computer, unless the project names a version. Search both the system and the per-user folders; do not trust PATH or a path written down earlier. If an older one is already open, tell the user before editing in it.
2. **Working add-ons.** Add-ons are kept per version. Check that the user's add-ons are enabled and loaded in that version. If one that the task needs is missing or fails, tell the user, and use the newest version where it works.

Give background runs their own settings folder (`BLENDER_USER_RESOURCES`). Factory settings used with the user's folder can delete the libraries of their add-ons.

Read only the relevant branch of [workflow.md](references/workflow.md) for:

- Prop construction, scale and pivots (section 1), connection choice (1–2) or optional image/mesh generation (3). Higgsfield generation and Blender control are separate. Video generation is outside this workflow.
- Texturing or baking: section 4. Keep geometry and UVs when editing only appearance; save changed images as well as the `.blend`.
- Rigging or clips: section 5. Preserve approved Actions, verify compatible slots, timing, contacts and loop behavior.
- Requested engine delivery (section 6). Check fine details and synchronized motion where relevant. Prove one export before repeating across a batch.

Inspect the changed feature in its intended view. Report source inspection, export verification and actual engine verification separately; a successful tool response establishes none of the later stages. Finish with saved artifacts, the relevant comparison and any unverified requested step.
