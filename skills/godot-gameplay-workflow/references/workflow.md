# Godot operational reference

Use the installed Godot version and select only the sections needed for the requested integration. Import, animation, and level procedures are independent branches; an ordinary scene correction does not require all three. Source attribution is retained below.

## 1. Establish the working project

Locate `project.godot` and inspect the affected `.tscn`, `.tres`, script, and source-asset files. Record the installed editor version, renderer, main scene or test scene, GDScript versus C#, and any plugin that controls the affected system. Read repository instructions and current changes before editing. Do not upgrade the engine or change the renderer to make an example fit. Documentation under `/stable/` moves over time: switch to the project's version when an API or import property differs.

Check whether an editor is already open and whether affected scenes/resources have unsaved changes. Establish ownership and the authoritative version before external rewrites, reloads, or a second import process. A disk snapshot cannot protect unsaved editor content. If relevant dirty state is unresolved, continue nonconflicting work while identifying the state needed before that conflicting write.

Resolve the executable from existing configuration or an observed installation. Confirm its `--version` and relevant `--help` flags. Godot's documented `--headless --path <project> --import` performs an import pass with an editor-capable executable; it does not visually inspect anything. `--check-only` is for parsing a supplied script with `--script`, not a universal project test command. C# changes need the project's actual .NET build path. Use existing test tooling if present rather than inventing a test runner. [Godot command-line reference](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html)

Inspect a discovered MCP's live schema before using it. A bridge may expose only scene operations or only start/stop functions; its presence does not establish screenshot, debugger, animation-authoring, or input-injection capabilities. If engine access is absent, complete justified file changes and report runtime checks as pending.

## 2. Preserve source and import ownership

Decide whether the defect belongs to the Blender source, Godot importer, an inherited/wrapper scene, or runtime code. Preserve editable sources. For a new Blender transfer, prefer a reviewed glTF/GLB export when reproducibility across machines matters. Direct `.blend` import delegates conversion to an installed Blender; it is convenient but adds that environment dependency. Keep an established working format unless the requested change needs a different route. [Godot supported 3D formats](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html)

Before replacing a model, inspect dimensions, orientation, skeleton/rest pose, animation names, attachment nodes, materials, and external textures. Reuse stable names where possible so downstream paths remain meaningful. Test the exported artifact, not merely the source application's viewport. Keep a record of exporter settings when they explain a repeated failure.

Place gameplay logic, collision, and scene-specific adjustments in a wrapper or inherited scene as appropriate to the existing project. Godot provides Import and Advanced Import settings plus post-import scripting; choose the least elaborate route that survives reimport. Do not edit a generated imported scene and expect those changes to survive. Material extraction and overrides need deliberate ownership, especially when source material names change. [Import configuration](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html), [advanced import settings](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/advanced_import_settings.html)

Preserve source-adjacent `.import` metadata and applicable UID sidecars. Follow the project's version-control conventions; for Godot 4.1 and later, `.godot/` is generated cache data. Do not erase it as a first debugging step or rewrite global Git settings. Load imported runtime assets through the appropriate resource-loading path; a raw file read that works in the editor may fail after export. [Import process](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/import_process.html), [Godot version-control guidance](https://docs.godotengine.org/en/stable/tutorials/best_practices/version_control_systems.html)

## 3. Integrate animation without changing gameplay accidentally

Trace the chain from input or AI intent to movement, facing, animation selection, and damage/effect dispatch. Identify which layer owns translation and yaw. If extracting root motion, verify coordinate conversion and its application to the controller; do not also leave the same authored displacement visually applied. If controller-driven, establish which clips are in place and whether animation speed follows actual displacement or desired speed.

Inspect `AnimationPlayer`, animation libraries, target NodePaths, skeleton paths, loop flags, and any `AnimationTree`. The tree consumes the player's animations and controls advanced blending; when linked, drive playback through the tree rather than also calling playback methods on its player. Imported animations can remain in their imported scene while an enclosing gameplay scene owns the tree. Inspect state-machine transitions and parameters before adding a new graph. [AnimationTree guide](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html), [AnimationTree API](https://docs.godotengine.org/en/stable/classes/class_animationtree.html)

Start with observable faults: wrong rest pose, bad root path, unexpected reset, loop discontinuity, wrong transition rule, or duplicated motion. If a partial turn still exits with a support-foot swap, compare the evaluated pose with candidate phases in actor-local space. Make the anatomy mapping explicit. Cache reusable information when profiling or repeated use warrants it; avoid building a motion-matching subsystem for a single import correction. Use the project's actual Godot event route rather than borrowing another engine's event API.

For contact or release events, inspect the actual method track, signal, state-machine callback, or gameplay scheduler. Confirm what happens when playback seeks, loops, pauses, or blends. Ensure canceled actions cannot dispatch a late hit or projectile. Keep authoritative game state in the existing gameplay authority; visual events may trigger presentation only where that architecture requires it. Exercise one representative normal transition and the specific interruption that motivated the change, expanding only if failures reveal wider coupling.

## 4. Apply scene and level changes

For an existing scene, record its identity, actor size, units, orientation, collision layers/masks, navigation setup, and camera limits. Distinguish visual terrain from walkable or blocked space. A user request to implement a layout already authorizes routine scene edits; reserve an additional choice for unresolved alternatives that materially affect their intent.

Keep generated objects identifiable and separate from manually authored objects. Re-read the affected scene before applying a generated placement manifest. When source content changes, reconcile the affected IDs rather than rebuilding over manual edits. Measure narrow passages with the actual collider and navigation-agent settings. Run representative traversal and encounter transitions; a top-down plan does not prove native reachability, avoidance, or pacing.

For shared resources, confirm whether an edit should affect every instance or only one. Avoid solving a local material or shape issue by accidentally modifying a reused resource globally. Verify saved scene behavior by reopening or reloading the relevant resource when persistence is in doubt.

## 5. Verify, recover, and hand off

For changes requiring visual or timing verification, use a short scenario through production code. Keep camera, lighting, actor, action, and seed comparable where relevant. Native screenshots suit layout and material inspection; timing needs a local gameplay capture or repeatable playback sequence. Local capture is not generative video. Choose file/import checks alone when those establish the requested result, and keep runtime claims limited to what was actually observed.

If importing fails, inspect the first relevant importer or parser error, source paths, and version mismatch before changing settings. If a tool disconnects, re-establish project/editor identity and current state before retrying a write; a timeout may have followed a successful operation. Repair only affected state and preserve manual work. Stop repeated identical attempts when no new evidence supports another retry.

Deliver the practical result, changed scene/assets/scripts, relevant settings, actual verification, and any runtime or aesthetic uncertainty. Include source revision and capture scenario when sharing evidence. Use a compact handoff for interrupted or multi-agent work; a small completed correction does not need a separate report hierarchy.

## Adapted source

Reviewed commit: `f122637a26c584ae1d3e48470d11874517913748`.

- [game-animation-integration](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-animation-integration/SKILL.md)
- [game-level-design](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-level-design/SKILL.md)
- [gameplay-visual-review](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/gameplay-visual-review/SKILL.md)
- [feature-handoff](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/feature-handoff/SKILL.md)
- [materials-to-game](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/materials-to-game/SKILL.md)
