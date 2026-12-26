# Game VFX design and asset authoring

For native behavior or game integration, read the relevant sections of [integration.md](integration.md).

## Make the effect's job explicit

Identify whether the request is for a concept, standalone asset, integration, or review. Establish the intended meaning, appearance, motion, and scale from the supplied brief and references. Use available game camera/context when helpful; a project is not required for design. For an engine asset, record its target renderer and preview conditions. Inspect real triggers, owners, and concurrency only when runtime behavior or integration requires them.

Break a complex effect into layers only when they have different meaning or behavior. For example: charge glow, released bolt, confirmed-hit spark, and persistent scorch. Define silhouette, brightness, color role, timing, and intensity for each layer. Anticipation must leave the attack readable; decorative residuals must not look like another active hitbox. Preserve team and danger colors without relying on color alone to convey essential meaning.

Choose an implementation proportionate to the effect:

| Representation | Typical use | Principal check |
| --- | --- | --- |
| Sprite/flipbook | Authored hit bursts, pixel explosions | Frame order, footprint, alpha, playback timing |
| Particle emitter | Sparks, dust, scattered debris | Simulation space, bounds, concurrency |
| Mesh/ribbon/trail | Sword arcs, projectile trails | Attachment and history reset |
| Material/shader change | Dissolve, shield surface, status tint | State composition and restoration |
| Decal or ground sprite | Scorch, selection, persistent mark | Valid surface and lifetime |

This table is a starting point, not an aesthetic rule. Prefer the game's existing technique when it meets the requirement.

## Asset production and preview

Preserve editable emitters, shaders, textures, and flipbook masters. For ordinary generated raster concepts/textures, use the image generation that your app or an installed skill offers, or the provider the user chose. Use existing native tools for deterministic edits and frame export. Inspect transparency, silhouette, edge padding, and frame consistency. Image generation does not guarantee a coherent animation atlas. For pixel-art flipbooks, settle palette, grid, registration, timing metadata and export first, with a pixel-art skill if one is installed. Non-pixel flipbooks stay in their drawing, simulation or Blender render-to-frames route without pixel-art constraints. Verify delivered alpha, frame dimensions/order, padding and sampling.

A standalone deliverable can be a concept board, timing study, editable emitter, shader, or asset pack. Label hypothetical timings and proposed triggers as such. Use an isolated native preview to verify an engine asset when available; do not require game wiring to finish an asset request. A raster concept is complete when it meets the requested visual purpose, but does not establish runtime performance.

Review the requested appearance at representative scale/backgrounds and use normal-speed playback for motion. Include the source/editable files, relevant settings or timing notes, and the limits of the observed evidence. Detailed lifecycle tests and crowd profiling belong to integration or performance work.

## Source adaptation

Reworked from the pinned [game-vfx-workflow](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-vfx-workflow/SKILL.md), its [implementation reference](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-vfx-workflow/references/implementation.md), and [gameplay-visual-review](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/gameplay-visual-review/SKILL.md). Engine branches, flipbook constraints, accessibility, and scoped authoring/integration routes are additions.
