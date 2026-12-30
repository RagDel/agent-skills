# Clip and lab

This guide follows @wobsobby's [30-second realistic water breakdown](https://x.com/wobsobby/status/2135856472932368562). The notes below work without the video. Times are approximate. The film uses moving comparisons, so avoid measuring wave speed from an uncalibrated wipe or camera move.

## What to look at

| Clip time | Visible evidence | Repeatable test in another scene |
|---|---|---|
| 0–2.5 s | A sharp split passes across the red striped ball. One side is opaque blue. On the other the submerged bed, reflection and moving surface are all visible. | Hold one composition and one action. Compare the same pixels with one contribution changed. |
| 5 and 7.5 s | Transmission reveals individual rocks. Absorption changes their color and contrast while their outlines remain readable. | Put identical pale markers in a shallow and deep area. First recover both, then tune the difference. |
| 10–12.5 s | The stripe has a recognizable reflection and the bank fills more of the view as the camera gets low. | Show the mirror alone before tuning Fresnel. Check the real object, reflected copy and submerged portion separately. |
| 12.8–14.3 s | A small peak to the left spreads outward. The stripe in the reflection kinks as the wave travels. The real painted stripe stays coherent. | Follow a single crest across a reflected straight edge. The distortion should travel with that crest. |
| 15 and 17.5 s | Looking down, the underwater rock pattern bends, then bright caustic threads stand out across it. | Toggle distortion and focused light separately. Bending changes apparent position. Focused light changes brightness on the receiver. |
| 20 and 22.5 s | Small facets break up broad forms. The glints vary with the changing view. | Freeze the large waves, move the camera and check glint direction and sparkle density. |
| 25–26.55 s | A localized pale patch appears. On the left a raised splash separates into bright beads while the ring widens. | Check surface foam and airborne spray independently. Look for an irregular connected edge before detached particles. |
| 27.67–29.65 s | The ball falls. At about 28.32 s a sheet hugs its sides. By 28.65 s beads hang above a widening disturbance. Around 28.98 s the ball has risen again. The stripe's reflection keeps changing as the ring travels. | Review frames before contact, at the rim, after separation and after rebound. Watch whether contact, bobbing, spray and the reflected shape agree. |

The post asks about a still object's wake, meniscus and returning droplets. Treat those as tests. The short edited sequence does not establish a universal damping time or prove which individual droplet caused a ripple.

## Translate feedback into an edit

Give a scene landmark, the change to make and something to preserve. For example, choose one of these directions after isolating the failure.

- **“It looks like tinted glass.”** Keep the shallow tiles legible from above. Increase the path-dependent loss toward the deep end. Compare both from a low camera before touching the overall palette.
- **“The whole pond is boiling.”** Keep the wake height and speed. Reduce fine slope strength and distant sparkle until broad quiet reflections return between impacts.
- **“The float has a white sticker around it.”** Remove persistent foam from resting contact. Use a narrow bend in the reflected stripe at the waterline and reserve bubbles for motion.
- **“The splash feels like confetti.”** Keep the first ring. Let an uneven sheet rise before beads separate. Follow a few larger beads back to smaller rings and check that the surface settles.

## Live comparison and implementation

The [original source link](https://github.com/dxu/water-shader-lab) now leads to [wobble-fx](https://github.com/dxu/wobble-fx). Open wobsobby's [Realistic water lab](https://dxu.github.io/wobble-fx/realistic-water/) to orbit, compare Shoreline and Overhead, drag the ball or tap the pond. The built-in breakdown is useful for visual isolation. When comparing two dynamic effects exactly, replay identical input in a controlled scene.

- The lab exposes eleven [layer controls](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/breakdown.mjs#L1-L35). Turning off Transparency disables Absorption, Refraction and Caustics. Reflections gates Fresnel. Waves and Fine ripples are separate controls. Sunlight groups lighting cues. The [switch logic](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/breakdown.mjs#L99-L112) and the [render code](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/pond.mjs#L282-L363) explain why a visibility switch need not stop computation.
- [The pond shader](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/pond.mjs#L301-L363) places a thin meniscus inside the fine-detail contribution, uses an artist-adjusted reflection weight and bends screen samples relative to a flat interface. Its constants suit this ball and backdrop. Use a dielectric baseline for new scenes, then tune with the target view. The [GPU caustic pass](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/wave-light.mjs#L3-L18) adds wave focusing to the stylized cell-edge light.
- [The motion solver](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/waves.js#L111-L142) applies signed forcing around a moving contact and advances a damped grid. Damping lives here. There is no separate damping slider in the inspected UI. The [float response](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/pond.mjs#L181-L211) samples the field.
- [Sheet breakup](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/sheets.mjs#L120-L145), [drop re-entry](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/spray.mjs#L94-L132) and [foam shading](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water/docs/pond.mjs#L376-L392) connect stretch, falling droplets and trapped air. Only eligible returns should disturb the field. This avoids turning a single splash into an endless cascade.

These source links pin the inspected revision. The small code assets in this skill are independent examples with a different solver and optical model. Use the source as a technical reference. The clip, demo artwork and upstream project are not bundled.
