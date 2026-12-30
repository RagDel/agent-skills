# Light and surface

## Diagnose the white first

Pick a lit patch, its cast shadow and a narrow hollow in one frame. Disable bloom, auto-exposure changes and airborne snow for this comparison. Inspect linear values or a lower exposure before changing the material. If the lit patch is clipped, recover highlight room first. If the surface looks harsh, temporarily flatten the fine normals. This distinguishes rough geometry from missing light transport.

**Skylight.** Keep clean snow nearly neutral. Evaluate the directional key with its own shadow test and the environment with its own measure of visible sky. Sample the same sky that the camera sees, or approximate it with a hemisphere and a horizon color. Under a clear sky this usually makes open shade cool. Cloud, dusk and colored surroundings change the answer. A trunk blocks more of the sky at its base. Avoid applying the sun's shadow mask to the entire environment contribution.

**Subsurface scattering.** Watch a thin bank against low light. The sunward side feeds a soft glow just across the crest. In a deep hole, longer paths through snow can also bias the transmitted light toward blue. Separate that effect from open-sky fill.

- With a suitable material model, set scattering distances in scene units and compare the falloff to the actual lip thickness.
- For a heightfield, store direct irradiance and filter a fraction across nearby snow, with a tighter and a wider kernel. Keep a sharp component for contact. Reject taps across material boundaries and large depth jumps. Use a short up-light thickness estimate for backlit rims when available.
- On a tight budget, use wrapped diffuse and a restrained backlight term masked to thin exposed edges. Blend this approximation into the diffuse response. Keep it out of unlit interiors. If the whole surface looks waxy, reduce the radius or weight before raising contrast.

Restore the project's exposure and post effects. Sunlit slopes still need gradients and some headroom for flashes. Only the thin transition should glow.

## Give the crystals a place to live

**Grain** is the fine relief that remains when highlights are off. Vary density by patch. Combine low-amplitude, filtered slopes with occasional larger broken clumps on disturbed rims. Keep the packed floor smoother. Use steep-side projections or a local surface chart where a top projection stretches. Reserve geometry for grains large enough to resolve at the closest planned view. At distance, filter the detail into roughness.

**Glints** are occasional reflections from those facets. Give each candidate a stable center, orientation and strength. On static terrain, seed from absolute ground cells. On moving objects, use a rest-space chart and transform the tangent frame with the object. Preserve the seed across floating-origin shifts and scrolling texture windows. If the candidate window follows the camera, move its bounds by integer cells.

1. Work in a common space. From the surface, point unit vectors `L` at the source and `V` at the eye. Test the stored facet normal against `normalize(L + V)`, guarding a vanishing sum.
2. Use a narrow, smooth angular response. Include source radiance, shadow visibility, surface facing and depth occlusion. Let a few points be bright. Overcast light gives few hard flashes.
3. Filter with the projected pixel footprint. Fade unresolved candidates into the ordinary specular response or use a multiscale method. Reseeding per frame, hashing screen pixels or panning noise makes the sparkle swim.

### Optional shader

[`snow-glints.glsl`](../assets/snow-glints.glsl) is a small near-field accent for a high-precision GLSL ES 3.00 fragment stage. Insert the functions after the shader header, before `main`. Call from uniform control flow, before any discard, since the function measures derivatives. For a Y-up ground patch with a nonvertical slope and unit world-space directions, an example is

```glsl
float flecks = snowGlints(worldPos.xz, 0.016, macroNormal,
                          vec3(1., 0., 0.), toSun, toEye, sunVisibility);
linearColor += sunRadiance * flecks * glintGain;
```

The example pitch is the spacing of sample cells in metres. It represents clusters, independent of actual crystal diameter. At about 10 pixels per cell the example reaches full detail, fading out below roughly 3–4 pixels. Start with low gain in the existing lighting model. The shader handles a single key. The host supplies depth testing, shadows and the underlying specular material. Use a separate roughness response for the far field. For a moving receiver, supply unwrapped coordinates in metres and a tangent that rotates with its surface. Keep projected coordinates precise in large worlds.

**If nothing flashes**, inspect the visibility mask, key direction, cell size in pixels and exposure in that order. **If glints slide**, freeze the world, hide flakes, mark a patch by a footprint and orbit slowly. Inspect centers with constant brightness, then restore the angle test. Check a camera return and a stationary hold. Screen coordinates should move with the print. A time-only sparkle fails the hold.

## Relight the same patch

| Condition | Look for |
| --- | --- |
| Golden hour | Warm grazing rims with long cool shadows. |
| Noon | Readable packed and loose snow even with shorter shadows. |
| Sunset | Warmer illuminated powder, cooler hollows, shared haze color. |
| Moonlight | Lower luminance and fewer intense glints, with clear foreground shapes. |
| Whiteout | Broad diffuse fill, muted directional sparkle and low distant contrast. Retain the nearest contact cues. |

**Ice halo.** For sunlight refracting through randomly oriented ice crystals, evaluate `acos(clamp(dot(rayToSky, toSun), -1.0, 1.0))` on unit directions. Place the common halo's inner edge near 22° **radius** (convert to radians), with a subtle warm inner fringe and softer pale outer falloff. Draw in the sky behind geometry and fade with source visibility through cloud. A camera crop may show only an arc. Avoid tying its radius to pixels or hiding the entire arc when the disc passes outside the frame.

## Further reading

- The [University of Alaska Fairbanks](https://www.gi.alaska.edu/alaska-science-forum/blue-snow-and-ice) explains the color of light traveling through snow.
- [NVIDIA's multiscale material work](https://research.nvidia.com/publication/2016-02_real-time-rendering-procedural-multiscale-materials) and [Deliot and Belcour](https://arxiv.org/abs/2306.05051) offer more complete treatments of unresolved glints. The small shader above uses a simpler distance fade.
- [MetService](https://about.metservice.com/learning/22-circular-halos) describes the geometry and color of a circular halo.
