# Three.js asset runtime

Read the installed versions and existing loader/render loop first. Reuse the project's framework lifecycle, including React Three Fiber when present. Do not create a second render loop or upgrade the runtime to match an unrelated example.

## Import and material changes

Inspect the actual node hierarchy, materials, meshes, skeletons and clips. Use a compatible `GLTFLoader` for glTF/GLB. Configure decoders/transcoders only for extensions the asset uses and verify their resources resolve in the deployment environment. [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html).

Preserve mesh and UVs for material-only work. Check material/texture ownership before modifying an instance: React Three Fiber's loader hooks cache results. Clone at the level that requires independence; a cloned material can still share its maps. [Loader caching](https://github.com/pmndrs/react-three-fiber/blob/master/docs/API/hooks.mdx).

Color maps such as base color/emissive generally need sRGB annotation; data maps such as normals/roughness normally do not. Inspect channel packing, normal-map orientation, output conversion and tone mapping before compensating with arbitrary light intensity. Custom shaders/postprocessing require their compatible output conversion. Follow the installed version. [Color management](https://threejs.org/manual/pages/color-management.html).

## Animation and interaction

Inspect which meshes use the skeleton, actual track target paths, clip duration, bind transforms and intended movement authority. Generated assets can be static or rigged; the file and playback provide evidence, not the generation provider's completion status.

Create actions against the intended root and advance the mixer using the project's time step. Observe multiple relevant times and transitions. Check loop seams, repeated starts, interruption and independent character instances when affected. Skeleton cloning must preserve independent animation for separately controlled instances. Do not impose a universal identity-bind matrix; use the imported or authored hierarchy correctly. [Animation system](https://threejs.org/manual/pages/animation-system.html).

Keep gameplay motion, collisions and input ownership in the established systems. A clip fix should not redesign combat or introduce root displacement twice. For requested particle or trail work, follow the project's effect lifecycle. Check when effects start, stop and release their resources. Use a dedicated workflow such as `game-vfx` if available.

## Verification and lifetime

Open the actual project route, inspect load/console errors, and reproduce the relevant interaction. Keep resolution, device pixel ratio, camera, exposure, seed and animation time comparable for visual diagnosis. Build/typecheck success does not establish visible animation. If browser access is unavailable, report source/build checks and leave visual verification pending.

When rendering cost matters, use a representative populated scene and record the device/runtime and scenario. An empty-scene frame-rate result does not characterize worst-case gameplay. Check instance count, transparent overlap, memory growth and allocations according to the change.

Removing an object from the scene does not release all GPU resources. Dispose feature-owned geometries, materials, textures, render targets and listeners when no longer used. Respect framework cleanup and cached/shared-resource ownership; disposing a resource still used by another instance can break it. Stop/unregister relevant animation work when removing its owner. [Cleanup](https://threejs.org/manual/pages/cleanup.html).

Deliver saved source, runtime asset dependencies and the observed result. Scope acceptance to the task: design-only work does not need an implemented preview, and a texture correction does not automatically require a benchmark suite.

## Provenance

Adapted from the MIT [gameplay-visual-review](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/gameplay-visual-review/SKILL.md) and the primary runtime documentation linked above. Added loader/resource ownership and preserved existing asset/framework choices. No upstream executable helper is included.
