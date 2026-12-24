# Blender asset production reference

Use only the relevant section for props (1), connections (1–2), optional generation (3), materials (4), rigging (5) or delivery (6). Check the connected tool's schema and Blender version.

## 1. Source, prop construction and ownership

Identify the source path, scene, target objects and saved revision. Inspect dimensions, transforms, modifiers, UVs, materials, armatures, Actions, constraints and dependencies only where they affect the requested work. Distinguish geometry, rigging, shading, camera and engine-interpretation defects before choosing a repair.

**Props.** Set scale from known dimensions or a mating part. Flag estimates. Check the silhouette at the intended viewing distance before detailing. Keep moving parts independently controllable, place pivots on the physical axes and test clearance through the required range.

For an existing open project, read its scene identity through the connection before editing. A background session loading the same filename can still contain a different in-memory scene. Save to a distinct output when using an independent process; do not overwrite newer unsaved desktop work. A tool timeout can leave a mutation running: inspect state or job identity before retrying. Use the established connection's recovery workflow; do not silently migrate a live task to another bridge.

## 2. Choose the actual tool route

| Route | Documented purpose | Consequence for this workflow |
| --- | --- | --- |
| Local Blender with Python | Create, inspect, edit or export assets in a separate process | Use a separate output file. If the task requires the open desktop scene, use a verified live connection. |
| Higgsfield generation MCP / CLI | Remote asset generation and job management | Useful for selected reference images or candidate meshes; does not itself establish access to the current Blender scene. |
| Higgsfield Blender Bridge | Connects the Blender add-on to an agent through the cloud bridge | Appropriate candidate when work must appear in the open scene; discover connected tools and verify the actual scene. |
| Community MCP for Blender | Scene inspection, object/material edits and Python execution through its add-on/server | A separate implementation; assess its capabilities and current configuration rather than equating it with Higgsfield. |

The official [Higgsfield MCP page](https://higgsfield.ai/mcp) publishes the generation endpoint. Its [Blender page](https://higgsfield.ai/plugins/blender) distinguishes that endpoint from `https://bridge.higgsfield.ai/mcp`, which reaches the add-on. The [community implementation](https://github.com/ahujasid/mcp-for-blender) has its own installation and execution model. Its Hyper3D Rodin integration is a model-provider option; Hyper3D and Higgsfield are different services.

**Newest installed Blender (Windows, PowerShell):**

```powershell
$blender = Get-ChildItem "$env:ProgramFiles\Blender Foundation\*\blender.exe","$env:LOCALAPPDATA\Programs\Blender Foundation\*\blender.exe","${env:ProgramFiles(x86)}\Steam\steamapps\common\Blender\blender.exe" -ErrorAction SilentlyContinue | Sort-Object { [version]($_.VersionInfo.ProductVersion -replace '[^\d.].*') } | Select-Object -Last 1 -ExpandProperty FullName; $blender
```

If nothing is found, check which program opens `.blend` files, then ask the user.

**Add-ons of that version** (a normal start, without factory settings). `True` means loaded; also read the output for errors:

```powershell
& $blender -b --python-expr "import bpy, addon_utils; print({a: addon_utils.check(a)[1] for a in bpy.context.preferences.addons.keys()})"
```

**Safe background run:** set `BLENDER_USER_RESOURCES` to an existing scratch folder, then `blender -b --factory-startup -P script.py -- args`. This run has none of the user's add-ons. If the script needs one, start normally: no `--factory-startup`, and no `read_factory_settings()` in the script. On 5.3.1 for Windows, both deleted the unpacked libraries of the user's add-ons when run with the user's own folder; one normal start rebuilt them.

## 3. Images or generated meshes, when useful

Before sharing files or prompts with a remote service or spending credits, confirm the user has authorized the service, inputs and cost. If the service is unavailable or unapproved, work locally where possible.

Use an approved image as the edit input and state the exact change. For modeling references, choose readable projection and lighting; do not require a strict-front sheet when a local material repair already has sufficient evidence. Generated side/back views contain inferred design, so mark uncertain hidden details. Preserve anatomical left/right explicitly, independent of image-left/image-right. A front-view likeness is not proof of calibrated orthographic geometry.

When remote generation is actually needed, discover the operation and schema, check the requested count and available task budget, retain input identity, prompt, model identifier and request ID, and resume rather than duplicate uncertain submissions. The [official CLI](https://github.com/higgsfield-ai/cli) documents model discovery, generation, cost and job retrieval; inspect current help instead of hardcoding historical model IDs. Only still-image and mesh operations belong here. A service's lack of retexturing support is not permission to regenerate an accepted mesh.

Import a candidate into an isolated collection or inspection file. Check silhouette from gameplay distance, topology around required deformation, disconnected parts, internal geometry, UV layout, texture paths, scale and orientation. Choose local repairs or a more suitable base when generated topology cannot support the required motion. Model generation success does not imply usable skinning or engine readiness.

## 4. Material editing and bake-down

For recoloring, compare the same lighting and camera before and after; preserve geometry and UVs. Confirm whether the requested texture is base color, a mask, normal detail or a packed data map. Keep source images editable and save changed image data explicitly, not only the `.blend`.

For a high-to-low bake, retain the textured source and create a separate target. Choose its density from silhouette, camera distance and deformation needs. Inspect UV overlaps, seams, consistent texel density and padding. In a small representative bake, verify the active destination image, selected-to-active direction and cage/ray coverage before processing the full asset. Diagnose black or missing regions as target, UV, projection or material problems before regenerating textures.

The [Blender bake manual](https://docs.blender.org/manual/en/5.0/render/cycles/baking.html) explains active image targets and projection controls. The [glTF material documentation](https://docs.blender.org/manual/en/5.0/addons/import_export/scene_gltf2.html) covers exportable node arrangements: glTF normal textures contain tangent-space data; metallic/roughness and occlusion channels require explicit interpretation. These links cover Blender 5.0; use the installed version's manual for version-specific controls. Use color treatment appropriate to each map and document channel packing for the receiving engine. A procedural Blender shader may require baking or a runtime recreation. Verify relevant seams, roughness, transparency and lighting response in the intended renderer.

## 5. Rigging and clips

Preserve the control rig and approved Actions. Establish forward/up, scene units, bind pose, bone mapping and destination influence limits. Diagnose incorrect articulation through joints, bone rolls, constraints and weights before editing sound geometry. Test critical ranges on a representative pose before building a library.

Block support, contact, impact and recovery. Inspect actual deformed soles and intersecting surfaces, not merely controller positions. Preserve gameplay event times. Check nearby interpolated frames and the loop seam; extra keys do not cure an incorrect constraint or pivot.

Track Action, compatible slot where supported, intended frame range, effective frame rate (`fps / fps_base`), loop policy and root displacement. An interval between frames `a` and `b` lasts `(b-a)/effective_fps`; an exported sequence's sample count is a separate quantity. Decide whether a duplicated endpoint belongs in a looping clip and verify the exporter's sampling behavior. Changing frame rate without resampling changes playback timing. Restore ordinary playback; verify saved animation setup in a reopened copy when changing Action binding, ranges or other setup whose persistence matters. Do not close unsaved work to perform that check.

## 6. Export and acceptance

Use the receiving project's format and exporter version. Bake evaluated runtime motion onto a copy when constraints or control bones cannot transfer, and preserve the authoring rig. Include intended meshes, required bones and clips only. For independent model/clip files, verify their bind basis on the actual receiving model; compatible names alone are insufficient.

- **Fine details.** Check strings, wires and markings after import at target resolution. If missing, inspect exported geometry and materials. If they flicker or disappear only at distance, check projected thickness and filtering. Preserve editable curves and text. Convert or bake a delivery copy only as needed.
- **Synchronized motion.** Verify Action slots and exported clip grouping. For a single glTF Scene clip, check whether *Split Animation by Object* is enabled. Play rig, prop and corrective shape-key tracks together in the destination. Compare contact, release, intermediate frames and loop seams at matching times. If correctives vanish, check shape-key export and modifier application.

For a new export path or changed export structure, reimport a copy from an independent directory so missing dependencies cannot resolve through the authoring location. Check relevant scale, materials, clip length, first pose, contacts and root displacement. For a routine update through a proven path, focus on the affected output rather than repeating every check. Geometry comparisons must account for seam-related vertex duplication and coordinate conversion. If engine access is absent, report the checks actually completed without claiming engine verification.

For a multi-asset delivery, retain a small manifest: source/export paths, tool versions, dimensions/axes, material-map roles, clip names and durations, root motion, loop policy, events and unresolved issues. A single local edit may need only a brief note. Do not add a production ledger for its own sake.

## Pinned upstream provenance

Adapted from commit `f122637a26c584ae1d3e48470d11874517913748` of `witnesstodark/mr-mak-workspace`:

- [blender-game-animation](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/blender-game-animation/SKILL.md) and [engine-handoff reference](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/blender-game-animation/references/engine-handoff.md): Actions, contact review and independent import checks.
- [materials-to-game](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/materials-to-game/SKILL.md): preservation, bake and channel checks.
- [image-reference-workflow](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/image-reference-workflow/SKILL.md), [character-sheet-pipeline](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/character-sheet-pipeline/SKILL.md), [higgsfield-workflow](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/higgsfield-workflow/SKILL.md), [fal-ai-generation](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/fal-ai-generation/SKILL.md): reference fidelity and resumable jobs, rewritten to remove mandatory providers, installations, video and project-specific machinery.
