---
name: game-vfx
description: Design, build, or review real-time game particles, trails, flipbooks, impacts, and status shaders. Use for effect assets, motion, attachment, lifecycle, and rendering behavior; excludes cinematic video and unrelated image editing.
---

# Game VFX

Distinguish a concept, standalone asset, engine integration, and review. For design or asset creation, use the requested style, scale, motion, and available references; a complete game project is not required. Read [workflow.md](references/workflow.md). For native effect behavior or integration, also read relevant sections of [integration.md](references/integration.md).

Describe each layer's purpose, silhouette, timing, attachment, and intensity. Use a suitable sprite/flipbook, particle emitter, mesh, trail, or shader. Respect an established renderer and art direction; verify actual editor/MCP capabilities before promising graph edits.

For ordinary generated raster concepts or textures, use the image generation that your app or an installed skill offers, or the provider the user chose. Without any, make them procedurally or ask for source images. Native edits and deterministic exports use their existing tools. For pixel-art flipbook, grid and palette work, use a pixel-art skill if one is installed; other flipbooks follow their source tools. Painting/exporting frames alone does not require lifecycle implementation.

For integration, bind travel and contact to actual gameplay events. Define local/world space, emission stop, residual lifetime, cleanup, and pooled reset. Select relevant cancellation, teleport, despawn, and reuse cases. Preserve other material contributions and existing gameplay rules.

Review standalone work against the requested appearance and motion; an isolated native preview can verify an engine asset. For integrated effects, check relevant gameplay zoom, competing effects, and accessibility settings; measure rendering cost when part of the task or a plausible regression. Deliver editable assets and appropriate evidence. Distinguish a concept, native preview, and tested gameplay without requiring implementation for design-only work.
