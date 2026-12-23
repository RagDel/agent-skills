# Unity Editor operational reference

## 1. Connect to the intended project

Find the project root containing `ProjectSettings/ProjectVersion.txt`, `Assets` and `Packages`. Read the manifest, package lock and affected files. Match the Editor version and render pipeline. Preserve existing project setup and respect concurrent edits.

**Unity CLI.** Distinguish the `unity` CLI from the Editor executable. Inspect its path, `unity --version` and local help. With the [project Pipeline package](https://docs.unity.com/en-us/unity-cli/unity-pipeline/unity-pipeline-package), these read-only examples apply to CLI 1.4. Substitute the absolute root and check installed syntax.

```text
unity editors --installed --json
unity pipeline editors --json
unity command --project-path "<root>" --detail compact --json
unity command --project-path "<root>" editor status --json
```

Installed Editors, running instances and reachable Pipeline servers are different checks. Some earlier CLIs call discovery `unity pipeline list`. Verify both path and instance when there are duplicates. Keep `--project-path` on subsequent calls. Never silently fall back to the first open project.

**Hidden session for repeated edits.** Reuse the intended Editor if already open. Otherwise, for nonvisual work with Pipeline installed, launch the matching Editor executable once in the background with `-batchmode -nographics -projectPath "<root>" -logFile "<dedicated log>"`. Omit `-quit`. Track its PID and wait with a timeout for project-scoped `editor status` to report ready. Send subsequent commands to that same instance. At task end, quit only an Editor you started after confirming its identity and clean state. Leave user sessions open. Use a graphics-enabled run for visual checks.

If no server answers, distinguish a closed Editor, missing package, compilation or license failure and a routing error. Inspect the first relevant Editor log entry. Where available, `unity license status` and `unity auth status` distinguish licensing from sign-in. Keep account details private. Leave license selection and acceptance of terms to the owner.

**Setup only when requested.** Preserve pinned versions. Check `unity pipeline install --help` for `--no-skill` to avoid installing additional agent instructions. Inspect manifest and lock changes. A suggestion to install an agent plugin is optional. Avoid unrelated global configuration or Editor upgrades.

**MCP.** [Unity CLI can host MCP](https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli) independently of the deprecated AI Assistant server. Direct CLI operation needs no MCP configuration. For requested setup, inspect `unity mcp configure --help` and preview changes from the project root. Verify the destination, project argument and existing entries. Ask before broadening permissions or changing configuration outside the requested scope.

[CoplayDev](https://github.com/CoplayDev/unity-mcp) and [CoderGamester](https://github.com/CoderGamester/mcp-unity) expose different schemas. Use the installed release and actual capabilities for inspection, edits, saving, diagnostics, tests or capture. General scene access alone establishes neither input injection nor animation authoring.

### Codex

For project-local setup, preview `unity mcp configure codex --local --project-path "<root>" --dry-run`. The current directory can determine where the configuration goes. Check whether the preview also proposes relaxing network restrictions.

### Claude Code

Unity CLI 1.4.0 rejects `--local` for the `claude-code` client. For a project-only request, keep using direct CLI commands or an existing project integration. If the user requests user-wide setup, preview `unity mcp configure claude-code --project-path "<root>" --dry-run`. The project argument selects the Editor target. Check the configuration scope separately.

## 2. Edit and save the correct object

Resolve duplicate names by scene and hierarchy. Distinguish an instance override, a prefab asset, a variant and an imported model. Preserve the returned identifier type and reacquire session IDs after reloads.

- For an instance, prefer serialized properties. With direct editor scripting, handle Undo and [record prefab instance modifications](https://docs.unity3d.com/6000.6/Documentation/ScriptReference/PrefabUtility.RecordPrefabInstancePropertyModifications.html) where applicable. Verify the intended override survives reopening without altering sibling instances.
- For an ordinary prefab asset, use [isolated prefab contents](https://docs.unity3d.com/6000.6/Documentation/ScriptReference/PrefabUtility.LoadPrefabContents.html) when appropriate. Save to the intended path, unload in cleanup and check a representative instance. Preserve variant inheritance.
- Protect unsaved scenes and prefab stages. Keep editor-only APIs outside runtime assemblies. Do not change domain reload settings to mask a connection problem.

## 3. Import and preserve references

Use Unity asset operations and preserve `.meta` files. For referenced clip, mesh or material sub-assets, compare [GUID and 64-bit local file ID](https://docs.unity3d.com/6000.6/Documentation/ScriptReference/AssetDatabase.TryGetGUIDAndLocalFileIdentifier.html) and inspect real prefab or controller references after reimport.

Check the actual importer and format. Runtime GLB loading and Editor import may use different packages. Preserve the editable source. Confirm dimensions, axes, rest pose, normals, texture color space, packed channels, alpha and shader compatibility where affected. Verify the result at the intended camera distance.

For deformation changes, separate [imported weights and optimized transforms](https://docs.unity3d.com/6000.6/Documentation/Manual/FBXImporter-Rig.html) from [runtime skinning quality](https://docs.unity3d.com/6000.6/Documentation/ScriptReference/QualitySettings-skinWeights.html). Check that required attachment or IK transforms remain exposed. Compare a representative bend or contact after import.

## 4. Integrate animation and events

Inspect Humanoid Avatar mapping or the Generic root, rest pose, clip sub-assets, Animator controller and any custom Playables. An empty `ModelImporter.clipAnimations` can mean the importer still uses default takes. Inspect `defaultClipAnimations` before editing splits. Preserve masks, events and loop settings.

Trace input or AI through movement and facing. Determine which of controller, physics, navigation and animation owns displacement and yaw. [OnAnimatorMove affects root motion](https://docs.unity3d.com/6000.6/Documentation/ScriptReference/Animator-applyRootMotion.html). Changing `applyRootMotion` during playback reinitializes the Animator. Check for duplicate displacement or rotation.

Verify the actual player dispatches the intended event once. Test the affected blend, interruption or disable path for late events. For a foot swap after a partial turn, check clip selection, resets, root motion and phase compatibility before considering sampled pose matching. Compare poses in actor-local space if needed.

## 5. Verify and recover

For asynchronous [Editor commands](https://docs.unity.com/en-us/unity-cli/reference/editor-project-commands), inspect the reply and final state. Use supported `--wait` or bounded job polling. Asset refresh, compilation, domain reload and Play Mode are separate transitions. After a lost reply check for an already-applied change before resubmitting.

Choose evidence for the claim. Check saved state after reopening when persistence matters. Verify the test framework is present and expected test names actually ran to completion. Empty or skipped results are inconclusive. Use Edit Mode for editor logic, Play Mode for interactions, Game view for appearance and normal-speed playback for timing. Headless checks cannot establish visible quality. Keep [Player automation](https://docs.unity.com/en-us/unity-cli/unity-cli-security) confined to development testing.

For levels, measure clearances with actual colliders and navigation settings. Traverse affected routes and verify spawn points and camera bounds. Preserve hand-placed objects during regeneration.

## Adapted source

Reviewed commit: `f122637a26c584ae1d3e48470d11874517913748`.

- [game-animation-integration](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-animation-integration/SKILL.md)
- [game-level-design](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-level-design/SKILL.md)
- [gameplay-visual-review](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/gameplay-visual-review/SKILL.md)
- [feature-handoff](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/feature-handoff/SKILL.md)
- [materials-to-game](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/materials-to-game/SKILL.md)
