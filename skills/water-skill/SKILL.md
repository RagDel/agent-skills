---
name: water-skill
description: Build, tune, explain or critique real-time water shaders and surface interactions in games, dioramas and interactive 3D scenes. Use for water that looks flat, glassy or noisy, incorrect reflections or underwater distortion, wakes, ripple damping, foam, menisci and splash breakup. Includes Three.js guidance. Skip general shader work, water gameplay rules, sound, and offline fluid simulation alone.
---

# Water Shaders

Find the first visible cue that fails at the intended camera. Fix that cue, replay the same action, then decide whether more effects would help. Respect the user's request for critique, explanation or implementation. For a review, keep the project unchanged.

## Read the scene

- Identify the body of water, art direction, scale anchor, playable views, interaction and budget. Inspect the actual renderer, scene units, light, existing water passes and target hardware before prescribing APIs or numbers. Use footage or a running scene when available. Describe unobserved behavior as a hypothesis.
- Pick a visual target the user can recognize. For a clear pond, a stone should stay identifiable through a passing crest. From the bank, the reflected skyline should take over. For a murky harbor, use a piling, its reflection and a wake instead of requiring a visible bottom.
- Start with the project's own landmarks. If a test scene helps, use the clip's idea of a striped float, a patterned bed at two depths, a dark bank and a bright sky. One stripe reveals mirror alignment, distortion, contact and bobbing.
- Match the shot. A close pool can justify a mirrored camera and local impacts. A distant sea needs a readable horizon, swell and filtered glints. For a river, align drift and foam with the current and separate persistent obstacle wakes from transient impacts. For stylized water, simplify the value groups and shape language while keeping consistent motion and contact.

## Choose a path

| What the user sees | What to check first | Read when needed |
|---|---|---|
| Painted blue sheet, invisible depth, glass or chrome | Freeze waves, compare the same shallow and deep markers from overhead and near the surface. Is the reflected image missing, misaligned or just too strong? | [Optics and light](references/optics.md) |
| Sliding bed, doubled objects, flicker or mobile slowdown | Inspect undistorted color, depth, mirror and displaced normal individually. Check pass order, units and resolution. | [Three.js and rendering](references/threejs.md) |
| Tiny ocean, frozen wake, hovering float, white outline or confetti | Poke once, drag steadily, stop, then drop once. Follow one crest, the waterline and one returning drop. | [Movement and contact](references/motion.md) |
| Explaining the water breakdown or turning feedback into a specific edit | Compare the time-coded cues, switch dependencies and source evidence. | [Clip and lab](references/clip-and-lab.md) |

## Work in layers

1. Establish **transmission and absorption** against a still surface. Separate what is below the water from how much of it survives the path.
2. Place the **reflection**. Use **planar reflections** for close subjects when mirror alignment is important and the extra render fits the budget. Check **Fresnel** by moving the camera. Add **wave displacement** at a believable scale, then **refraction** driven by its slope. Keep these signals coherent before adding detail.
3. Add **fine surface normals, caustics and specular highlights** only where light, scale and visibility support them. Preserve quiet areas. Place focused light on submerged receivers and glints on the interface.
4. For interactive shots, share the moving surface across **damping, wake, meniscus, foam and spray**. A disturbance leaves the source, persists and dies. Use the optional [small JS ripple field](assets/ripple-field.mjs) when it fits. See the movement guide for integration and [the wake check](scripts/check-wake.mjs) for a repeatable numerical test.

Use this order for a fresh build. In an existing scene isolate the reported fault first. Skip layers the shot cannot benefit from. Retain the chosen engine and style.

## Prove the change

- Match camera, exposure, seed, simulation time and input for comparisons. Hide one contribution while leaving other state intact. Check prerequisites first. To measure cost, actually skip the pass or update.
- Check appropriate angles, a moving view and the closest contact. On interaction work, compare a resting frame, impact, expanding front and decay after release. Measure crest travel against the scale anchor and report observed settling time for the test. A still cannot establish damping or breakup.
- When performance matters, replay at two frame rates and the target resolution. Check frame cost, edge artifacts, clipping, shimmer, stalls and resize. Separate desktop emulation from physical device results.
- Lead with the visible result or most important diagnosis. Give the evidence, change or smallest next test, and any remaining uncertainty. Translate controls into a request such as “Keep the stripe straight on the float. Let its reflection bend as the ring passes, then settle.” Avoid a list of every technique unless asked.
