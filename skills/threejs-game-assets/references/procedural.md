# Procedural game assets and reference reconstruction

Choose procedural code when adjustability, repetition, or the user's requested representation makes it useful. Preserve existing authored assets when the task is to repair or integrate them. Detailed rigged characters do not automatically benefit from a reconstruction pipeline.

## Establish useful constraints

Inspect the actual gameplay camera, projection, unit convention, pivot, expected instances, interaction and device class. Use the project's existing performance budget or an observed baseline; do not impose a universal triangle count. Draw calls, shader complexity, transparent overlap and texture memory can dominate polygon cost.

For reference-driven work, distinguish observation from inference. A photograph specifies visible silhouette and identity cues, not accurate hidden geometry or calibrated dimensions. Match the camera before treating projected proportions as geometric measurements. Ask for missing evidence only when it blocks a consequential choice; otherwise label conservative assumptions.

## Construct by the shape's requirements

Start with recognition-defining proportions and a component hierarchy. Pick primitives, curves, extrusions, authored buffer geometry, or an existing mesh according to the form. Separate parameters from constructed objects so a correction remains reproducible; deterministic seeds help comparisons involving procedural noise.

Put pivots where parts move, sockets where they attach, and collision representations where the game consumes them. Use instancing for repeated geometry/materials where appropriate while retaining picking and culling requirements. Do not require a static prop to support exploded views or clickable parts unless requested.

Inspect silhouette and attachments at gameplay size before spending effort on small surface details. A deliberately stylized or low-poly result should preserve the agreed style. Additional generated reference views are design suggestions, not observed ground truth.

## Correct with interpretable evidence

Compare a reference view and required off-axis views under controlled framing. Diagnose camera/framing, proportion, attachment, material, lighting, animation and runtime issues separately enough to understand each correction. Keep the improved editable source consistent with what was actually rendered.

A silhouette score cannot establish eyes or interior details. A bright pixel cannot identify metallicity. A watertight topology check cannot rule out every self-intersection. Use measurements only with meaningful subject masks, coverage and thresholds; legitimate negative space should not be remodeled just to satisfy an inappropriate metric.

If repeated corrections stall, reconsider the representation, camera or missing evidence. Explain the concrete unresolved fidelity limit rather than promise exact reconstruction from an inadequate view. Respect any user-specified scope or attempt budget.

## Optional full framework

If the user selects the full `img2threejs` pipeline, inspect its installed version, profiles, dependencies and available browser/runtime adapters. That framework's state commands and gates belong to its implementation. A copied entrypoint is not a complete installation. Use its full documentation only for that selected route, and report skipped runtime checks separately from passing static tests.

## Sources and changes

Rewritten from the Apache-2.0 [img2threejs entrypoint](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/img2threejs/SKILL.md) and [self-correction reference](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/img2threejs/grimoire/review/self_correction.md). Mandatory framework state/generation rules are omitted; the workflow preserves user choice between code and imported assets. See the accompanying notices. No upstream generator is included.
