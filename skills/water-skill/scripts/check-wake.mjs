// Run with Node.js. Repeat a single tow, compare time histories, then change damping.
import assert from 'node:assert/strict'
import { RippleField } from '../assets/ripple-field.mjs'

const duration = 1.5, startX = -1.2, endX = 0.5, radius = 0.2
const horizon = 12, limit = 0.001  // seconds from launch, metres
function run(fps, damping) {
  const pond = new RippleField({ damping, wakeGain: 0.4 })
  const { dt, size, dx, span, height } = pond
  const stop = Math.round(duration / dt)
  const speed = (endX - startX) / (stop * dt)
  let tick = 0
  const peaks = [], front = []
  function measure() {
    let peak = 0
    for (let k = 0; k < height.length; k++) peak = Math.max(peak, Math.abs(height[k]))
    assert.ok(Number.isFinite(peak))
    peaks.push(peak)
    if (tick !== stop && tick !== stop + Math.round(1 / dt)) return
    // Strongest positive crest ahead of the stopped object, along its centerline.
    let best = 0, location
    const row = Math.floor(size / 2) * size
    for (let i = Math.ceil((endX + span / 2) / dx); i < size; i++) {
      if (height[row + i] <= best) continue
      best = height[row + i]
      location = i * dx - span / 2
    }
    front.push(location)
  }
  function beforeStep() {
    measure()
    if (++tick <= stop) {
      pond.wake(startX + (endX - startX) * tick / stop, 0, radius, speed, 0)
    }
  }
  for (let i = 0; i < fps * horizon; i++) pond.advance(1 / fps, beforeStep)
  measure()
  assert.equal(tick, Math.round(horizon / dt))
  assert.ok(peaks[stop] > limit && front[1] > front[0] + 0.5)
  let last = tick
  while (last > stop && peaks[last] < limit) last--
  assert.ok(tick - last > 1 / dt, 'Extend observation to check for echoes')
  const settled = (last + 1 - stop) * dt
  return { peaks, front, settled }
}

console.log('6 m pond, 0.4 m float, stop at 1.5 s. Times relative to stop.')
for (const damping of [0.5, 1.5, 4]) {
  const a = run(30, damping), b = run(90, damping)
  assert.deepEqual(a, b)
  console.log(`Damping ${damping}/s. Forward crest x at +0 s and +1 s: ${a.front.map(x => x.toFixed(3)).join(' m, ')} m. Below 1 mm through the remaining run from +${a.settled.toFixed(3)} s. 30/90 fps agree.`)
}
