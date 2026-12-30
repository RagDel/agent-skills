# Match the snow breakdown

This guide follows @wobsobby's [post and 39-second video](https://x.com/wobsobby/status/2137306964044697632). Use the [interactive demo](https://dxu.github.io/wobble-fx/snow/) and [source at the reviewed revision](https://github.com/dxu/wobble-fx/tree/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/snow) to isolate each layer. The same behavior can be implemented in another engine or art style.

## Where to look

Times are approximate. Source paths are relative to [`snow/docs/`](https://github.com/dxu/wobble-fx/tree/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/snow/docs).

| Clip | What to compare | Source |
| --- | --- | --- |
| 0–5 s | Opening split and impact, then the flat baseline. The clearing reads as winter even behind the ball. | `layers.mjs`, `breakdown.mjs` |
| 5–8 s | Skylight changes the tree shadow across unchanged ground. | `snow/ground.mjs`, `world/sky.mjs` |
| 8–11 s | Snowdrifts break the light boundary, then accumulation changes the spruce silhouettes. | `snow/drifts.mjs`, `world/bough.mjs` |
| 11–15 s | Deformation leaves separate, alternating boot marks and a continuous banked trench. | `snow/tracks.mjs`, `world/ball.mjs` |
| 15–17 s | The close-up isolates soft light through the edge of a depression. | `snow/light.mjs`, `snow/ground.mjs` |
| 17–21 s | Crystal grains appear as fine relief before the glints. Compare the in-focus lip with the blurred distant flashes. | `snow/crystals.mjs`, `snow/sparkle.mjs`, `picture.mjs` |
| 21–24 s | A local powder burst briefly obscures the ball. Snowfall then fills the air at several depths. | `powder/grains.mjs`, `powder/flow.mjs`, `powder/cloud.mjs`, `snow/flakes.mjs` |
| 24–28 s | Spindrift sweeps sideways across the surface. During refill, individual prints lose relief while the larger trench remains visible. | `snow/stream.mjs`, `snow/tracks.mjs` |
| 28–32 s | An ice halo arcs above the trees. The moving sun changes the whole clearing. | `world/sky.mjs`, `world/lights.mjs` |
| 32–39 s | Noon, sunset, moonlight and whiteout transform the same moving subject. The closing impact returns to warm low sun. | `world/lights.mjs`, `lab.mjs` |

## Reproduce the comparison

- **Depth.** Run **Play breakdown**, pause on the layer of interest and compare with its switch off. Click the ground for a print, drag for a trench, then move low with Shift-drag or the right button. The expanding white boundary is the comparison UI. Leave it out of the scene.
- **Sparkle.** Keep Crystal grains enabled. Toggle Glints off and on. Hold the sun fixed and orbit, then hold the camera fixed and drag the sky. Distinguish the stationary surface details from foreground flakes and lens blur.
- **Contact.** Focus the scene and press **SPACE** to drop the ball. Follow the first contact, side spray, trench and rest. Knock the tree to see a delayed local release of accumulated snow.
- **Weather.** Change wind separately from snowfall. Refill depends on Deformation. In the [tour code](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/snow/docs/main.mjs), the refill demonstration sets `lab.hurry = 95`. [Fresh snow](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/snow/docs/lab.mjs) can also bury tracks when automatic refill is disabled. Compare normal weather outside the tour.
- **Cost.** Compare [phone](https://dxu.github.io/wobble-fx/snow/?quality=phone) and [full](https://dxu.github.io/wobble-fx/snow/?quality=full) at the same shot. The demo thins distant detail and spends more resolution near the subject. Measure the actual target separately.

## Give the next agent a precise adjustment

> Keep this camera, light and ball path. Hide flakes and glints. Make the landing feel heavier by deepening the first contact within the available snow and lifting an uneven rim. Show the instant of impact and the settled track at the same scale.

> Keep the grain pattern and average brightness. Fix the glints that skate across this footprint. Show a short orbit, a stationary hold and a return to the start, with the sun fixed.

## Related techniques from the same repository

[Realistic water](https://github.com/dxu/wobble-fx/tree/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/realistic-water) keeps a CPU height proxy for contact without waiting for the GPU. [Fireworks](https://github.com/dxu/wobble-fx/tree/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/fireworks) evaluates trajectories from particle age, useful for cheap spray before collision. [Stylized water](https://github.com/dxu/wobble-fx/tree/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/stylized-water) demonstrates how a few shared controls can support separate looks. For stylized snow, try broad shadow shapes, sparse fixed sparkles and a clean rim first.

If incorporating upstream code, retain applicable notices and check the lab's [credits and licenses](https://github.com/dxu/wobble-fx/blob/e0d4f9c363c3f3f4b617d8ed5cc71d0ea4950ecf/snow/README.md#credits). The bundled examples are independent and require no repository checkout.
