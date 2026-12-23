---
name: godot-gameplay-workflow
description: Implement and repair Godot scene integration, model imports, gameplay animation, and navigation. Use for engine-specific persistence or runtime behavior; excludes standalone asset authoring, UI/audio/VFX design, engine comparisons, and trivial text edits.
---

# Godot gameplay workflow

Work against the installed Godot version and existing scene architecture. Consult only the relevant sections of [the workflow reference](references/workflow.md) when import, animation, level, or recovery details are needed. UI, sound, and VFX workflows own their domain decisions; use these procedures for a concrete Godot integration concern, without loading unrelated domain skills.

Identify `project.godot`, installed version, language, affected scene, and relevant renderer/platform constraints. Use an available editor, verified executable, or discovered MCP schema; a bridge is optional. File inspection does not establish runtime behavior.

Preserve scene/resource identity, import settings, and unrelated input/autoload behavior. Use wrapper or inherited scenes for gameplay additions around imported assets; fix source or import settings when they own the defect. Treat import caches as derived data.

Before rewriting affected scenes/resources or running a second import process, check for an active editor and reconcile relevant unsaved work or concurrent ownership. Keep temporary runtime experiments separate from authored changes.

For animation, inspect the actual skeleton, libraries, graph, and event route. Assign movement and rotation authority once; avoid duplicated controller/root motion. Test the interruption or event cancellation affected by the change. Use pose matching only for an observed defect that simpler corrections do not solve.

For level changes, reconcile the current scene revision and measure clearances against the actual actor/navigation setup. Traverse affected routes when making runtime reachability claims.

Choose checks that establish the requested result. Import/parsing success does not prove appearance or timing; use native playback for those claims. Save intended changes, restore temporary settings, and report actual checks and remaining uncertainty. Follow existing repository/Git rules; this skill adds no separate approval or publishing process.
