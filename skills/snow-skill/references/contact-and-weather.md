# Contact and weather

## Shape the resting snow

Use an object of known size to judge the depth, wavelength of the drifts and width of a print. Choose a snow condition first. Fresh powder takes deep soft impressions and throws dust. A packed path takes shallower marks and throws little. Wet, cohesive snow leaves heavier clumps. A sheltered hollow can stay soft beside an exposed crust.

**Snowdrifts.** Start with a few broad, uneven banks that break the horizon or the edge of a path. Sketch where wind arrives, scours a shoulder and deposits in shelter. Vary hollows and catches around trunks. Keep stretches of quiet snow between features. Inspect a grazing silhouette before adding ripples or small noise.

**Accumulation.** Combine upward support, exposure to falling snow and local retention. Use the original geometric normal to test slope. A top-down depth pass or an authored shelter mask keeps covered porches and undersides clean. Break coverage near the slope limit. Give nearby caps thickness, rounded overhangs and a shaded seam. At a distance, a coverage material or a relit card can suffice.

For a rotating prop, sample the incoming direction in world space and store the deposited load on the object's surface. Let a resting object collect on top and pick up a separate contact patch below. Keep the load attached as it moves, then shed some on a shake, sharp roll or impact. A world-up color mask alone continually repaints the prop.

## Make the surface remember

Use discrete prints for footfalls and a continuous sweep while a wheel, ski or rolling ball touches the snow. **BREAK THE SWEEP ON LIFT, TELEPORT OR CONTACT CHANGE.** For multiple actors, keep previous contact per actor or per wheel. A planted actor should stop digging.

1. For shallow distant marks, a normal or relief decal may suffice. For a visible lip, use a local heightfield or displaced mesh. A single XZ map cannot separate a bridge deck from the path below it. Use separate patches.
2. Keep the untouched surface and signed displacement separate. Bound each cut by the available snow above the substrate. Press toward the contact shape, keeping deeper prior cuts. Use a rotated, alternating sole stamp with heel, toe and a broken edge for hero footprints.
3. Put a fraction of newly displaced snow into uneven shoulders and compress the rest. Distinguish the packed trough from loose edges in grain and dust yield. Let unsupported rims slump briefly, preserving firmer walls.
4. Update normals, contact height, local shade, particles and visible surface from consistent heights. When updating textures, pad the changed area for neighboring samples and the reach of lighting. Keep both buffers coherent during partial updates.
5. For **refill**, gradually soften the rims, restore depressed height and bury the exposed packed surface with fresh loose snow. Use snowfall or transport into shelter as the supply. Keep time in seconds. A simple fraction per step is `1 - exp(-rate * dt)`. Preserve tracks when the design needs them to remain readable. Treat an instant reset or time-lapse as a separate control.

### Optional working patch

[`snow-field.mjs`](../assets/snow-field.mjs) is a dependency-free CPU example. Copy it into a compatible JavaScript project or port its contact logic. The default patch is 257 samples across, spaced 2.5 cm apart, with 20 cm of available depth. Distances below are illustrative metres.

```js
import { SnowField } from "./snow-field.mjs"
const patch = new SnowField()

function step(dt, ball, refillRate) {
  patch.refill(dt, refillRate)
  if (ball.grounded) patch.drag(ball.x, ball.z, 0.14, 0.09)
  else patch.lift()
}

function onFootfall(x, z, yaw, foot) {
  patch.boot(x, z, yaw, foot)
}
```

Pass patch-local XZ. Add `patch.height[j * patch.size + i]` to untouched Y. Sample coordinates are `(i - patch.center, j - patch.center) * patch.cell`. If uploading a texture, map index `i` to texel center `(i + 0.5) / patch.size` and verify the Z orientation. `patch.packed` gives an exposed compression mask. A zero refill rate preserves marks. `Math.LN2 / 10` halves hollow depth in ten seconds for testing.

Call `boot` once per planted step. Use `"left"` or `"right"` and yaw in radians around +Y, facing −Z at zero. Optional fifth and sixth arguments adjust sink and footprint scale. For a close-up, resolve the sole with finer cells and vary the pressure slightly between steps. A small, fixed, spatial irregularity along the lip helps break a perfect outline. For a single round mark use `stamp(x, z, radius, sink)`.

The patch supports one drag and many independent prints. It assumes uniform available depth, approximates displaced volume, and updates the whole grid during refill. It omits rendering, rigid-body motion, slumping and wind maps. Run `node --test assets/snow-field.test.mjs` from the skill folder to check changes. For a large world, tile by absolute coordinates and retain or retire old tracks deliberately.

## Give the air three sources

| Source | Birth and path | Stop test |
| --- | --- | --- |
| **Powder** | Emit once on impact, then by travel distance and fresh material displaced. Launch an outward crown on landing, side spray when ploughing, a toe scuff on lift. Dense clumps arc and land first. Fine dust rolls, catches backlight, then settles. | A stationary ball emits nothing new. The cloud detaches and thins. |
| **Snowfall** | Distribute flakes through depth with varied size, fall, phase and sway. Advect with shared wind. Wrap world volumes away from the view, fade near the eye and respect occlusion, roofs and ground. | Stop the camera. Flakes keep moving. Move sideways. Nearby flakes cross the scene faster. |
| **Spindrift** | Lift loose grains in gusts over exposed snow. Use sparse, shallow ribbons and short hops. Carry them past crests before gravity returns them to the surface. | Stop wind. Ribbons die away even if new flakes keep falling. |

For a falling-snow-only request, implement just the snowfall row. In 2D use a few parallax layers, authored cover masks and local puffs as needed. For a tight 3D budget, start with pooled clumps and softly fading dust sprites. Reserve a local volume for close interactions. Measure transparent overdraw before cutting the clarity of a print.

[Snow accumulation via a depth buffer](https://ep.liu.se/en/conference-article.aspx?Article_No=7&issue=13&series=ecp), [deformation in games](https://gdcvault.com/play/1020379/Deformable-Snow-Rendering-in-Batman), [observed wind-shaped terrain](https://tc.copernicus.org/articles/13/1267/2019/) and [near-surface snow transport](https://tc.copernicus.org/articles/18/1287/2024/) give additional context for those choices.
