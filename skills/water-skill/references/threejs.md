# Three.js and rendering

Read the project's installed version, renderer, camera, tone mapping and post chain before changing the pipeline. Reuse an existing scene capture, reflection probe or simulation when possible. The pass order and diagnostics also transfer to other engines.

## Choose a render path

- A small decorative surface can use an environment reflection, Fresnel, projected or authored depth color and moving slopes. An environment cannot show an arbitrary nearby actor accurately. Use a planar pass when that actor or shoreline is important.
- Three.js documents [Water](https://threejs.org/docs/pages/Water.html) for WebGLRenderer and [WaterMesh](https://threejs.org/docs/pages/WaterMesh.html) for WebGPURenderer. Verify local addon availability. Inspect what the chosen material already computes before adding custom reflection or a second Fresnel. A mirror addon alone does not provide a complete interactive height field, receiver lighting and splash system.
- For custom WebGL GLSL, insert [water-optics.glsl](../assets/water-optics.glsl) before the calling shader's main function using the project's loader or a shader string. A plain browser cannot import GLSL as JS. For TSL or another engine, port the small functions into its material system.

## Pass order for a clear, interactive pond

1. **Simulate once.** Advance time before rendering. All views use the same positions, animation state and wave field. Avoid advancing the field in each mirror or material callback.
2. **Capture opaque color and sampleable depth** from the main camera without the water or spray. Include the bed and opaque interactors. Separate an unavailable bed from a foreground occluder. In Three.js a depth buffer alone is insufficient for sampling. Attach a [DepthTexture](https://threejs.org/docs/pages/DepthTexture.html) to the [render target](https://threejs.org/docs/pages/RenderTarget.html) if needed. Start single-sampled when diagnosing depth resolves.
3. **Capture the mirror** around the mean plane. Reflect the camera position, look direction and up vector. For plane point O and unit normal n, reflect a position P with `P - 2*n*dot(P-O,n)` and vectors with O zero. Use matching projection and a clip plane to reject submerged geometry. Check facing, clip bias and handedness with an asymmetric marker. Exclude the water and recursive reflectors. Save and restore target, viewport, scissor, visibility, clipping, XR and clear state as applicable, even on failure.
4. **Composite into a different target.** Initialize it with opaque color and matching depth, or use an explicit depth comparison plus background copy. Never sample an attachment while rendering to it. Keep foreground occlusion and output usable surface depth for the next pass. Sample the reflected image with the actual mirror view-projection. Start from the mean plane for stability, then perturb by slope. Fade unreliable projections toward an environment at steep slopes or missing coverage.
5. **Add surface foam, airborne sheets and drops** with correct occlusion. If a sheet refracts the completed water, give it a separate read-only copy or ping-pong target. Resolve tone mapping and display conversion once. In custom shaders match the project's [color management](https://threejs.org/manual/pages/color-management.html). Keep normals, depth and simulation textures as data. Reapply the project's fog and lighting conventions consistently.

## Refraction checks

For ordinary WebGL depth with lower-left UV and NDC z in [-1,1], reconstruct the opaque hit using `inverse(projection * view)` from the capture camera. Adjust depth convention for reversed, logarithmic, packed or WebGPU depth and check the UV origin. Perspective and orthographic view rays differ.

```glsl
vec3 unprojectWaterHit(vec2 uv, float rawDepth, mat4 invViewProjection) {
    vec4 h = invViewProjection * vec4(uv * 2.0 - 1.0, rawDepth * 2.0 - 1.0, 1.0);
    return h.xyz / h.w;
}
```

- Reject cleared depth and points at infinity before using the hit. Match viewport offsets, render scale, jitter and device pixels to the captured texture. Verify round-trip projection with a known world point.
- Compute a candidate distorted UV. Reject out-of-range projection before sampling. Re-sample **both** depth and color there. Reject sky, foreground, above-water and otherwise implausible hits. Use the water height at the candidate XZ or an appropriate water mask for ambiguous edges. Compare in consistent world or linear view units.
- Fade invalid offsets back toward the undistorted valid sample. If no valid bed exists, use a deep fallback. Clamping to the screen edge creates stretched streaks. Screen captures cannot recover hidden or off-camera geometry. A separate submerged pass or ray query may be justified for frequent disocclusions.
- If the reflected bank slides, verify the unperturbed mirror projection first. If stones swim with a stationary surface during a camera pan, visualize reconstructed world positions and receiver coordinates before retuning the waves.

## Bring the small ripple field into a scene

For a flat CPU plane in metre units, create `PlaneGeometry(span, span, size-1, size-1)` and apply `geometry.rotateX(-Math.PI/2)` once before updating vertex Y using `field.height[i]`. This maps increasing rows to increasing Z. Set the position attribute's `needsUpdate`, derive current normals and expand bounding volumes for crests. Apply the same transform when converting pointer hits or buoyancy probes into water-local positions. A shader-only displacement does not update CPU raycasts.

For GPU sampling, wrap the stable array in a [DataTexture](https://threejs.org/docs/pages/DataTexture.html) with the matching single-channel float format if supported. Flag changed data for upload once per frame. Use texel centers `(gridIndex + 0.5) / size`. Test one off-center impulse to catch flipping or transposition. Check support for float filtering separately from storage and rendering. Use explicit bilinear taps, a packed format or the CPU mesh when necessary.

## Cost and failure isolation

- Match camera, input and drawing-buffer size. Time the entire frame and each significant pass after warmup. Count render target pixels and extra scene draws. A shader branch that hides reflection may leave the entire mirror render running.
- On a fill-bound phone, try a half-width, half-height reflection first if the shot tolerates it. This quarters its pixel count. Check actor alignment before reducing update rate. For CPU pressure bound active particles and local grid size, avoid frame allocations and GPU readback, and retest wave speed after changing resolution.
- At lower quality preserve the most visible cue. Distant shots can trade local spray for silhouette and lighting. A close float usually benefits more from coherent contact than another layer of glitter. With no depth input, use an authored depth ramp and restrained distortion. State where the fallback fails.
- Resize or dispose render targets, textures, materials and listeners with their owner. Test a resize, camera orbit, pause/resume and repeated scene entry. If a reported artifact appears on one device, identify the untested device explicitly.
