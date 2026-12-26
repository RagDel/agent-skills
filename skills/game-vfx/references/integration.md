# Native VFX behavior and integration

Read the sections needed for native effect behavior, integration, or performance review. Match documentation to the installed engine, pipeline, package, and target device. For project changes, follow the applicable engine workflow's current-state and persistence handling when available; inspect live MCP capabilities instead of assuming graph editing is exposed.

For a standalone native asset, use only the lifecycle and renderer checks relevant to its specified behavior. Full gameplay event mapping and crowd tests apply when integration is requested.

## Lifecycle and event contract

For each layer record ID, owner, recipient, source anchor, local/world space, begin/hold/end conditions, residual lifetime, visibility rule, and cleanup path. Record verified animation markers or event names; leave unknown tuning values explicit.

An animation cue can own anticipation, while gameplay owns release and confirmed contact. A projectile visual should follow the actual projectile rather than independently guessing travel time. Reapplying a status should update or extend the intended effect instead of accidentally creating a new stack. If the game intentionally predicts effects for responsiveness, preserve and test the project's reconciliation behavior.

Define pool reset comprehensively: emission state, age, seed where relevant, trail history, attachment transform, materials, and delayed callbacks. When an owner teleports, its trail must not bridge the map unless that is the intended effect. When a world-space emitter moves, older particles should retain the intended independent motion. Keep post-hit residuals alive only under a documented owner that can release them.

Material effects must compose with existing team tint, hit flash, selection, and damage states. Restoring a cached whole material after an effect ends can overwrite a newer state. Use the project's established composition mechanism and remove only the contribution this effect owns. VFX work does not authorize adding damage, buffs, or balance rules.

## Godot branch

Use 2D or 3D particle nodes appropriate to the scene. `GPUParticles2D` uses a process material/shader; CPU particles remain an option where platform constraints or measurement support that choice. Test the selected renderer and export. Godot's 2D guide documents particle flipbooks and notes that some tutorial details may lag the current release. [Godot 2D particles](https://docs.godotengine.org/en/stable/tutorials/2d/particle_systems_2d.html) [Godot 3D particle documentation](https://docs.godotengine.org/en/stable/tutorials/3d/particles/index.html)

Verify `local_coords`, visibility bounds, one-shot restart, lifetime, fixed FPS, and interpolation explicitly. Lower fixed FPS is not a substitute for time scaling; interpolation can smooth the visible result. Incorrect visibility bounds can make an otherwise correct effect disappear near the camera edge. Follow the actual class reference for the installed version. [GPUParticles2D](https://docs.godotengine.org/en/stable/classes/class_gpuparticles2d.html)

For 2D pixel effects, test texture filtering, atlas cell dimensions, animation steps, and viewport scaling together. Choose whether particles snap to the game pixel grid, and compare their movement with the character's motion. For 3D effects, include depth intersections, fog, lighting, and render-scale changes in the native review.

## Unity branch

Inspect Unity version, render pipeline, target graphics APIs, and existing VFX packages. The built-in Particle System is often a practical choice for small effects, broad pipeline coverage, and direct C# particle control. VFX Graph is suitable when its GPU simulation/graph workflow and platform support fit the project; its scale claims are not a performance guarantee. [Unity particle-system comparison](https://docs.unity3d.com/6000.0/Documentation/Manual/ChoosingYourParticleSystem.html)

Check the installed VFX Graph package's requirements before selecting it. The reviewed 17.0 documentation requires compute-shader and SSBO support and describes pipeline/platform restrictions. Do not infer WebGL, mobile, or every URP target is supported just because the editor preview works. [VFX Graph 17.0 requirements](https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.0/manual/System-Requirements.html)

For a Particle System flipbook, configure grid/sprite layout and its lifetime/FPS-driven playback to match the source frames. Confirm the last frame and looping behavior. [Unity TextureSheetAnimationModule](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/ParticleSystem.TextureSheetAnimationModule.html) Verify simulation space, stop behavior, trail clearing, bounds, and material parameters after pooled reuse. MCP access may expose component editing without graph authoring; inspect the live tool surface before promising either.

For Unity trails, stopping `emitting` prevents new points but leaves existing history to age out. If interruption requires immediate disappearance, stop emission and clear the trail; if the design allows a residual fade, retain it deliberately. Reset trail history before pooled reuse or a teleport that should not draw a connecting streak. [TrailRenderer.emitting](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/TrailRenderer-emitting.html), [TrailRenderer.Clear](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/TrailRenderer.Clear.html).

## Three.js branch

Reuse the project's renderer and effect loop. `Points` supplies point-cloud rendering; `InstancedMesh` can batch repeated geometry/materials with separate transforms. Neither automatically supplies gameplay ownership, pooling, or a complete particle editor. [Three.js Points](https://threejs.org/docs/pages/Points.html) [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)

Keep simulation time separate from display refresh; handle long tab-background gaps according to the game's policy. Check transparency sorting and overdraw at actual device pixel ratio. On removal, release owned GPU resources when no longer used; removing an object from the scene alone does not dispose its geometry, material, and textures. Shared resources require shared ownership. [Three.js disposal guide](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)

## Runtime review

Measure an effect at its intended camera and expected concurrency, then a plausible busy case. Record frame-time context, active systems, transparent overlap, allocations, and resource growth as relevant. A low particle count can still cause expensive full-screen overdraw. Compare OFF/ON using matching seed, action, camera, and lighting where possible.

Review flash and motion behavior, including combined simultaneous effects. Provide the project's reduced-intensity alternative without concealing essential attack information. Microsoft's photosensitivity guidance addresses flash frequency, luminance, screen coverage, and patterns; a manual look is not a formal passing assessment. [XAG 118](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/118)

Select relevant acceptance cases: cancel during windup; miss a target; confirm one hit; reapply a status; teleport; despawn; unload the scene; reuse the pooled effect; view against bright/dark terrain; overlap several instances. Deliver observed results and normal-speed playback evidence for a motion change. Slow motion and close-ups are useful supplementary evidence.

