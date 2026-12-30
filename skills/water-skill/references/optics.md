# Optics and light

Work in linear light. The short [GLSL functions](../assets/water-optics.glsl) cover an above-water view, Y up, metres and a smooth dielectric approximation. Port the math to the project's node graph or shader language. Let an existing physical shader own terms it already evaluates.

## Calibrate the still surface

**Transmission** needs an image of something behind the interface. Check that the bed and submerged part of the subject exist in that input. First show the input undistorted. Check depth order and the waterline before changing color. If the water shader already composites a sampled background, another ordinary alpha blend over the same background can wash out the effect.

**Absorption** removes light along the underwater path. Tune the shortest and longest visible paths together.

- Let `P` be the displaced surface hit and `B` a valid submerged hit. Estimate `L = length(B - P)` in metres, with both points in one coordinate system. Vertical depth helps place shoreline foam. It gives the wrong optical path for a grazing view. Raw device depth is nonlinear under ordinary perspective.
- In a homogeneous medium, `T = exp(-sigma * L)` per color channel. For intuitive art direction choose the fraction of bed light to retain after a reference distance D, then `sigma = -log(clamp(retainedRGB, 0.001, 1)) / D` for D > 0. For example, retaining (0.50, 0.80, 0.90) over one metre gives approximately (0.693, 0.223, 0.105) per metre. At two metres each retained fraction squares. This example favors blue-green. Use local sediment, light and style to choose the actual palette.
- Start with `through = bedLit * T + deepLight * (1 - T)`. Absorption alone darkens. The second term approximates light scattered toward the eye. Treat sigma as effective extinction when scattering matters. If the bed pass already includes underwater fog, avoid applying that same path twice. For an unseen bottom, use a deep-water fallback.
- Debug with `L` as grayscale and `T` as RGB. A thin wet edge approaches the bed color. A constant tint despite changing path points to units, a clamped thickness or a missing depth sample.

**Reflection** supplies an image. **Fresnel** controls its angular weight. Debug them in that order. Show the reflection alone and track one stripe or post as the camera moves. A warped or detached reflection calls for projection or clipping work. A well-placed image that dominates every angle calls for examining the weight, relative light levels and exposure.

Use normalized `N` and surface-to-eye `V` in the same space. For air to water with n about 1.333, `F0 = ((1 - n) / (1 + n))² ≈ 0.0204`. For a smooth surface, approximate `F = F0 + (1 - F0) * (1 - clamp(dot(N,V),0,1))^5`, then `mix(through, reflectedLight, F)`. The power denotes exponentiation. The reflected fraction rises toward the horizon. Two percent of a brilliant sky can still be visible overhead. For a rough direct specular BRDF, use its own half-vector Fresnel term. Avoid multiplying it by the view weight twice.

For a camera crossing underwater, switch medium, orient the normal against the incident ray, swap the index ratio and attenuate the underwater segment to the eye. Handle total internal reflection when no refracted ray exists. The above-water helper alone cannot do this.

## Put motion in the right place

| Cue | Build or adjust | Isolate the failure |
|---|---|---|
| Displacement and surface normals | Use actual height for silhouette, contact and broad slopes. Add filtered detail slopes in consistent tangent axes before normalizing. Use different directions, scales and rates for wind detail. Fade unresolved frequencies with footprint. | Freeze the detail layer. A moving crest should still move the reflection and bend the bed. If the outline stays straight at a low angle, increasing normal strength cannot raise it. |
| Refraction | Trace or approximate `refract(-V, N, 1/1.333)`. For mild ripple distortion, subtract the flat-interface refracted direction, project a bounded offset scaled by available thickness and validate the new hit. This approximation sacrifices the static shift through a flat surface. | Check one stone, one thin post and a screen edge. Turning refraction off should stabilize the stone and leave the reflection alive. Foreground smears need [sample rejection](threejs.md). |
| Caustics | Modulate direct light on the submerged receiver before view attenuation. Project animated, warped Voronoi edge bands in world or light space. Tune cell size, edge width, contrast and speed separately. Fade in shade, at negligible depth, in turbid water and where sunlight cannot reach. For hero shots derive focusing from neighboring refracted rays. | Freeze time and orbit. The pattern should stay on the same stone in the world. Mute the sun and check that its focused light vanishes. Keep dark gaps between bright filaments. |
| Specular highlights | Align glints with the scene light, view and instantaneous normals. Trade a needle-sharp peak for a slightly wider, lower one as ripples become subpixel. Account for a sun disc already in the reflection. | Turn off bloom, pan slowly and check playback at output size. Uniform glitter usually needs directionality, filtered slopes or higher roughness. An overexposed sheet needs a light or energy check first. |

After each change compare at the actual play distance. For a graphic style, quantize a smooth weight into a few stable bands, soften their pixel edges and simplify the normals. Preserve the angle, depth and motion relationships that let people read the material.

## Further reading

- [PBRT on dielectric interfaces](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission) and [transmittance](https://pbr-book.org/4ed/Volume_Scattering/Transmittance) give the physical model.
- [LearnOpenGL on Fresnel and energy](https://learnopengl.com/PBR/Theory) explains the Schlick approximation. [GPU Gems on water](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) separates geometric waves and fine surface detail.
