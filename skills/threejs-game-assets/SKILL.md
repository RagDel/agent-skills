---
name: threejs-game-assets
description: Build or repair procedural and imported Three.js game assets, materials, and animation. Use for asset-focused browser-game work; exclude ordinary web UI, Blender anatomy edits, and standalone raster generation.
---

# Three.js game assets

Adapted for both procedural and imported assets. See the [source and changes](NOTICE.md) for attribution and licence details.

Inspect the project's installed Three.js version, renderer, framework, asset source and scene conventions. Preserve the chosen representation and render loop; a GLB material fix does not call for reconstructing the model in code.

- For procedural construction or reference-driven reconstruction, read [procedural.md](references/procedural.md).
- For imported assets, materials, animation, shared resources or runtime defects, read [runtime.md](references/runtime.md).

Choose a relevant acceptance view or scenario. For visual comparisons, keep camera, lighting, exposure and animation time comparable. Inspect additional views when the asset will be seen from them. Numeric similarity alone cannot establish likeness, topology or gameplay suitability.

For analysis or design, deliver the requested specification or diagnosis. For implementation, work in the existing project and keep editable sources and runtime dependencies traceable. When the task includes generating raster assets, use the user's chosen provider or an available image-generation workflow. Confirm authorization before sending inputs to a service or spending credits. If generation is unavailable, use supplied assets where possible and flag any missing images. Skip generation for shader, geometry or UV work alone.

For instance-specific edits, inspect material/texture sharing before mutation; clone only the resources that need independent changes. A material clone may still share its texture. Preserve ownership during disposal as well as editing.

Verify affected loading, interaction and animation in the actual browser route when available, and run the relevant existing build checks. Measure rendering cost when performance is part of the task or a plausible regression. State unavailable checks precisely.

Full `img2threejs` reconstruction is a separate optional framework. Use it only when selected and available, with its actual dependencies; do not invent its tools or impose its mandatory passes on ordinary asset work.
