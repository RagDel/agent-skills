---
name: snow-skill
description: Build, art-direct or troubleshoot visible snow in games, dioramas, shaders and rendered scenes. Use for snow cover, tracks, sparkling snow, powder, snowfall or windblown snow when the look or motion of snow is the task.
---

# Snow

Start with the user's shot. Identify the camera distance, light, wind, snow condition and what touches it. Preserve the project's art style, scale, engine and performance target. For a critique, point to a visible cue and suggest a test. For implementation, make the change in the existing scene and check the result.

**CHANGE ONE LAYER AT A TIME** when diagnosing. Save a baseline. Match the camera path, exposure, random seed and input for comparisons. Use temporary switches or matched captures. Choose the layers the shot needs.

## Find the first change that matters

| What looks wrong | Try this first | How to tell it worked |
| --- | --- | --- |
| Flat white sheet | Block in broad **snowdrifts**, add **accumulation** on exposed ledges and branches, then **deformation** at contacts. | With flakes hidden, a low view shows depth, weight and a broken silhouette. |
| Rock, plaster or foam | Reduce coarse bump strength. Add local **subsurface scattering** across thin sunlit edges. | A backlit print has a luminous lip and a legible floor. |
| Gray or oddly colored shade | Check **skylight** and sky visibility separately from direct shadow. | Open shade follows the sky. A sheltered crevice stays distinct. |
| Plastic, crawling or glittering everywhere | Separate **crystal grains** from **glints**. Pin grain and facet identity to the material. Change brightness with light and view. | Orbit, stop and return. Individual points flash in place relative to the snow and settle when still. |
| Air feels empty or like confetti | Isolate kicked-up **powder**, **snowfall** through depth and low, wind-driven **spindrift**. | Stop the actor and then the wind. Spray and drift settle while flakes can keep falling. |
| Tracks vanish or linger implausibly | Drive **refill** from available fresh or transported snow and elapsed time. | Rims soften and troughs become shallower. In calm, dry weather tracks can persist. |
| Ring pasted onto the screen | Use an **ice halo** when a directional light shines through airborne ice crystals. | The ring stays centered on the light with a constant angular radius as the camera pans and zooms. |

For a new scene, get the ground, shade and object contact convincing before adding fine detail or air. For a targeted fix, start at the matching row and leave working layers alone.

- [Light and surface](references/light-and-surface.md) covers shading, grain scale, stable glints, light changes and the optional GLSL fragment.
- [Contact and weather](references/contact-and-weather.md) explains where snow sticks, how it moves and how to use the JavaScript examples for boot prints, trails and refill.
- [Video and demo guide](references/reference-shots.md) maps the 39-second @wobsobby clip to controls, source files and repeatable comparisons. Use it for matching the example or planning a review.

## Check the result at delivery scale

Test the requested view first. Choose the most revealing second check, such as a grazing angle for depth, a slow camera move for glints or a landing and lift for tracks. Compare the same action before and after. On constrained devices, protect readable contact, lighting and silhouettes before spending on particles, extra samples or post effects.

Report the change, the evidence and any unverified behavior briefly. A still can establish appearance. Motion, frame cost and device claims need their own checks. For another iteration, identify the single control most likely to improve the remaining issue.
