# Movement and contact

Use the smallest model that answers the shot. Measure a familiar width D, such as a float diameter. Decide how many D separate crests, how high a crest rises beside the float and how long it takes to travel D. Then choose scene units. Example for a toy pond with D = 0.5 m and travel time 0.4 s, the local speed is 1.25 m/s. A 0.02 m crest is 4% of D. These are starting choices for that shot.

## Surface model

- **Ambient only.** A few directional waves can move a silhouette. For each, use `phase = k * dot(dir, xz) - omega * t + phase0` with unit dir, `k = 2*pi / wavelength` and `omega = k * phaseSpeed`. Sum `A*sin(phase)` for height and `A*k*dir*cos(phase)` for slope. Vary direction and phase without randomizing every frame. For choppier Gerstner displacement derive normals from displaced tangents and limit steepness before the mesh folds.
- **Sparse taps.** A finite list of radial packets is often enough. Localize the crest near `distance = speed * age`, soften the start at the origin, decay with age and remove faint packets. Leave the origin where the disturbance occurred.
- **Repeated contact.** Use a local height field for overlapping waves and continued travel after release. Fit several grid cells across the smallest impulse. Keep broad swells analytic outside a small interaction patch. If the patch follows the player, preserve world positions when scrolling it. A single-valued height cannot overturn or tear. Use extra geometry for that.
- **One moving waterline.** Define the displaced height, slope, velocity and coordinate mapping once. Feed the mesh, reflection distortion, refraction, contacts and float probes from it. Use central differences divided by twice the cell spacing for grid slopes. Combine the analytic and simulated slopes before detail. Keep tiny shading normals out of buoyancy. Check bounds and culling under the largest crest.

## Optional JavaScript field

[RippleField](../assets/ripple-field.mjs) is an original CPU reference for small, bounded, Y-up ponds. Copy it next to the caller if useful. No runtime packages. Here a float travels for one second, then the field continues unaided.

```js
import { RippleField } from './ripple-field.mjs'
const field = new RippleField({ size: 129, span: 6, speed: 1.35, damping: 1.5, wakeGain: 0.4 })
field.splash(-0.9, 0, 0.34, 0.08) // once, positive centre depression in metres
const travelSteps = Math.round(1 / field.dt)
let step = 0, x = -0.9
function update(elapsedSeconds) {
  field.advance(elapsedSeconds, dt => {
    if (step >= travelSteps) return
    const next = -0.9 + 1.2 * (++step / travelSteps)
    field.wake(next, 0, 0.23, (next - x) / dt, 0)
    x = next
  })
  return field.sample(x, 0)  // height relative to still water
}
```

- Call `update` every rendered frame with that frame's delta, including after release. Place a single impact on the simulation timeline. Inject the moving wake **per physics step** using horizontal velocity relative to the water. Subdivide long drags along the path. Suppress teleport spikes.
- `height` and `foam` are persistent Float32Arrays. Index `j*size+i` maps to `(i*dx-span/2, j*dx-span/2)` on XZ. Sample bilinearly in metres. Outside returns zero. Match the grid to mesh vertices or [upload the data](threejs.md). The example omits wind, shoreline obstacles, advection, spray and buoyancy. Foam is a stationary decaying mask for subsequent shading.
- Configure at construction. Adjust `wakeGain` to change wake and foam strength independently of speed. Default 1 is pronounced. Try 0.25–0.5 for a light toy. `reset()` clears the field and elapsed remainder. Also reset the caller's clock, emitter and particles for repeatable comparisons. Margins attenuate waves before a fixed boundary. They can still reflect. The module resolves impulses over at least three cells in radius. Replace subcell landing effects with cosmetic rings if the minimum footprint looks too large.
- For a centered second-order wave equation with a five-point spatial Laplacian on a square grid, keep `c*dt/dx` below `1/sqrt(2)`. The module uses at most 0.5. Re-evaluate the bound for another solver. Damping reduces velocity by `exp(-rate*dt)` per step. For that multiplier alone, `rate = ln(2)/halfLife`. Actual visible settling also depends on propagation, geometry and boundaries. Use a fixed accumulator, cap long stalls and avoid unbounded catch-up. The example drops excess beyond 0.1 s or 32 substeps per frame, whichever is smaller.

## Choreograph a contact

1. **Enter.** Detect crossing of the displaced surface along the motion path. Scale an impulse by wetted footprint and relative downward speed. Push the center down, raise a rim and let it rebound. Avoid a new impact every frame an object stays submerged.
2. **Move and stop.** Push on the leading side and pull on the trailing side. Scale by relative velocity. In still water a stopped object stops making new drag waves. Keep integrating the old field. A current passing a fixed post can continue to generate a wake.
3. **Float.** Sample under several points. Follow their mean plus the desired freeboard with a damped spring, orient from their differences and constrain the response to the object's mass. Keep shading detail out. Reduce coupling if the float keeps driving its own oscillation.
4. **Meniscus.** At displaced point P near the contact, use signed distance to the body. For a sphere, `gap = length(P-center)-radius`. In a thin wet band use `w = physicalWidth + 0.5*fwidth(gap)`, `band = (physicalWidth/w)*exp(-abs(gap)/w)` with positive width in a fragment shader. Perturb slope along the horizontal distance gradient. Choose the sign for the material's wetting. Clip to actual contact and suppress it when the object lifts clear. Check zoomed and grazing angles. A continuous opaque white outline reads as foam.
5. **Foam.** Accumulate entrained air at breaking crests, strong shear or impact. Advect with current where appropriate, decay separately from height and break the mask into irregular clusters. Leave calm stretches clear. For a stylized shore line, keep the intentionally drawn trim separate from turbulence.
6. **Spray.** A large impact first lifts a connected rim or ribbons. Thin unevenly with stretch, tear openings and detach beads inheriting local motion. Stretch fresh beads along velocity, relax toward round, apply gravity and drag. For a small tap a ripple may suffice. Keep sheets rooted in the evolving surface. Use pooling and cap live particles.
7. **Return.** Compare old and new signed separation from the moving water. Interpolate the descending crossing, stamp a smaller bounded disturbance for a significant hit and retire the bead. Skip tiny impacts or merge nearby hits. Keep secondary events from recursively spawning full sprays.

## Replay test

For a baseline with Node.js, run [check-wake.mjs](../scripts/check-wake.mjs) from the skill folder with `node scripts/check-wake.mjs`. It tows a 40 cm float for 1.5 s, then follows the strongest forward crest and measures the maximum absolute height across the grid for the rest of a 12 s run. It compares all physics steps at 30 and 90 render fps and three damping settings. Use it to distinguish solver changes from shader issues. Its times describe this example only.

Freeze wind for one run. Record D, first crest radius and time at two moments. Check speed from their difference. After release measure time until residual height stays below a declared threshold in a region that still contains the wave. Check for boundary echoes separately. Repeat with the same physics inputs at 30 and 60 rendered frames per second. Divergence suggests frame-dependent forcing or damping. The callback sees the previous completed state. Distinguish the physics step that crosses the threshold from the next rendered frame. A ring that vanishes on release suggests state was deleted. A ring fixed to the float suggests object-local coordinates. If only a still was supplied, suggest this replay instead of estimating the timing.

For the stability bound see [Finite difference methods for wave motion, equations 93–101](https://hplgit.github.io/num-methods-for-PDEs/doc/pub/wave/html/._wave004.html). The clip and source illustrate [contact and spray](clip-and-lab.md).
