---
name: 3d-character-modeler
description: "Create, edit and refine 3D characters in Blender, especially natural hands, articulated fingers, grips, proportions, orientation and continuous wrist, elbow, shoulder, neck and ankle connections. Use for character modeling, reference matching, posing corrections and local anatomy or mesh repairs across projects and visual styles. Excludes environment modeling, general Blender troubleshooting and export-only tasks."
---

# 3D Character Modeler

Build readable character forms with plausible articulation and connected volumes. Work on the editable model and judge its visible form: continuous skin alone does not establish convincing anatomy.

## Establish the local target

- Follow the current brief and intended output: an editable model, live 3D asset or rendered sprite source. Anatomy guides construction; it does not impose realism, five digits, symmetry or standard body ratios. Distinguish a target from an image documenting a failure; preserve approved identity, dimensions and style during corrections.
- Confirm the active source, affected mesh and any rig. Resolve character forward/up, anatomical left/right and palm direction before rotations. Compare dimensions in a consistent space, accounting for object, parent and armature transforms.
- Triage references once. A perspective lineup is not a calibrated turntable, even when called a spritesheet. Use it for identity, silhouette and pose; match camera/projection before interpreting proportions. Tiny, shadowed or occluded hands and feet cannot specify exact joint geometry. Infer conservative, style-consistent anatomy and state consequential assumptions at the next checkpoint. Request a close-up only when the missing evidence prevents a consequential decision; do not repeatedly chase detail absent from the pixels.
- Respect the requested stage and any time/attempt budget. For review-only work, diagnose without editing. A local repair does not authorize a new rig, animation, export or engine integration.

## Use a suitable source and the working setup

Use the existing Blender tools. Scripting is an implementation choice, not a requirement or a task for the user. Do not add installations, a harness or a new pipeline for routine modeling. Identify the actual geometry source; a bridge is not a mesh generator.

When using a bridge, establish a successful read-only response from the intended Blender scene before the first edit, after a scene load/restart, and at checkpoints. A successful ordinary scene request counts; avoid redundant polling. A selected UI tab, client setup guide or process-status label is not end-to-end evidence. On failure, distinguish a script/argument error or busy operation from lost connectivity; respect a known running job and do not resubmit an uncertain mutation. Allow one read-only recheck with a finite tool timeout; a recheck already attempted counts. If connectivity remains unavailable or cannot be established, retain the last known state, pause Blender edits and notify the user. Do not silently switch to headless editing or another connection. Recheck after recovery before resuming. This requires no particular bridge product.

For creation or a stalled structural repair, consider an available editable base or local replacement component by silhouette, anatomy and required motion. Avoid defaulting to a whole organic figure assembled from primitives or rebuilding approved regions. Preserve existing rigs, actions, materials and identity; replacement parts must fit coherently. New paid services are not assumed prerequisites.

If export, materials or motion delivery is in scope, prove one representative asset through the existing delivery path early, before repeating the construction across a batch. Reuse a working texture/export method instead of multiplying an unverified one.

## Agree through proportionate checkpoints

For a substantial per-character build or rebuild, default to four user checkpoints:

| Checkpoint | Decision to approve |
| --- | --- |
| 1. Proportions and pose | Silhouette, scale, limb placement and orientation. |
| 2. Hands, feet and connections | Articulated digit form, grips and joint transitions before detailed finishing or texture work. |
| 3. Appearance | Materials, costume and character identity. |
| 4. Finished result | The requested final model and intended use; existing motion or delivery only when in scope. |

Show front, back, left and right with stable framing at each checkpoint; add hand/foot close-ups at checkpoint 2. These images are one coherent review set, not four separate review cycles. Ask for approval or concrete changes and pause dependent modeling until explicit input; elapsed time is not approval. Work autonomously between agreed checkpoints, correcting clear local failures before presenting them. The user may waive, merge or change gates, typically to three to five. Small repairs need only the relevant close-ups/context and fewer checkpoints, not a forced whole-character sequence.

Use checkpoints to settle uncertain design choices before expensive downstream work. If scope or the budget no longer fits, present the best recoverable state and the concrete tradeoff before a substantial extension. Do not invent completion-time guarantees or fixed revision quotas.

## Load only the relevant anatomy

- For hands, fingers, palm rotation or grips, read [hands-and-articulation.md](references/hands-and-articulation.md). This is the priority reference for recurring hand defects.
- For wrist, elbow, shoulder, neck or ankle/foot form, read the affected section of [connected-joints.md](references/connected-joints.md), including its shared repair method. Do not audit all body regions for a local request.

## Make a focused geometric correction

Identify the cause before editing: geometry, pose, weights, constraints, material or camera. Compare a neutral material or rest state with the failing view when needed; texture contamination is not a reason to resculpt sound anatomy. Fix the dominant cause before polish.

Keep a recoverable state and isolate the region plus its transition. Verify selections on the far side and between digits. Preserve UVs, shape keys, weights and protected geometry; change topology only where needed.

For posing, rotate segments around joint centers and preserve lengths and useful volume. Correct bad pivots or weights rather than distorting the rest mesh. On an unrigged mesh, inspect the Pose brush's inferred pivot and selection; consult the [version-appropriate manual](https://docs.blender.org/manual/en/5.2/sculpt_paint/sculpting/brushes/pose.html) for unfamiliar controls.

For shape repairs, rebuild a local patch if it cannot express the intended form. Author joint planes, finger pads and distinct toe masses before texture polish. Protect them and digit gaps during smoothing/remeshing; avoid whole-character operations for local defects. Inspect their survival after any broad operation instead of accepting a smoother result automatically. Preserve deliberate clothing seams and mechanical separations.

If the source is procedural, fix the generator when it would otherwise recreate the defect. Keep the saved source and the model actually reviewed consistent.

## Inspect, revise, finish

Inspect fresh views under comparable framing and lighting. Use the checkpoint set when due; between gates, inspect the changed region and its dependencies, not the whole character repeatedly. Hand close-ups need front, side and three-quarter coverage plus wrist context. Reuse available view tools and add views only to resolve a specific uncertainty.

Require positive form: recognizable joint transitions and pads, intentional toe separation, preserved proportions and continuous attachments. Absence of gaps or collisions alone cannot pass anatomy. Report pre-existing defects outside scope without silently fixing them or blocking the local repair on them. For required motion, inspect a relevant existing pose/action and grips; static work needs no animation suite.

For sprite sources, inspect the target projection and final-size silhouette early with consistent scale and registration. Screen-plane directions are not automatically turntable yaw. For live 3D, check the intended application view when delivery is in scope; a Blender preview alone does not prove runtime readiness.

**Revise visible failures before finishing**, within agreed gates and limits. Keep a correction only when comparison shows improvement without damage; otherwise revert it. After two similar unproductive attempts, change the diagnosis, method, selection or source component instead of repeating the loop. Finish when the requested feature and affected neighbors pass, with any agreed approval; an explicit user limit takes precedence.

If viewing tools or source data prevent verification, retain the best recoverable state and report the limitation. Never claim an unseen result was verified. Report the saved artifact, correction and views inspected concisely. Use existing notes when useful; do not add scoring systems or review logs by default.
