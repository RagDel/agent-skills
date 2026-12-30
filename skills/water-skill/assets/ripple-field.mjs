// Local, constant-speed surface waves in metres and seconds. Y is up.
// The square spans [-span/2, span/2] on X and Z. Both arrays are indexed
// zIndex * size + xIndex, starting at (-span/2, -span/2). No flow or obstacles.
export class RippleField {
  #velocity
  #retention
  #lag = 0

  constructor({ size = 129, span = 6, speed = 1.35, damping = 1.5, wakeGain = 1 } = {}) {
    if (!Number.isSafeInteger(size) || size < 9 || !(span > 0 && speed > 0 && damping >= 0 && wakeGain >= 0)
        || !Number.isFinite(span + speed + damping + wakeGain)) throw new RangeError('Invalid ripple grid')
    this.size = size
    this.span = span
    this.speed = speed
    this.wakeGain = wakeGain // scales drag forcing independently of wave speed
    this.dx = span / (size - 1)
    // Five-point Laplacian: keep c * dt / dx <= 0.5, below 1/sqrt(2).
    this.dt = 1 / Math.max(120, Math.ceil(2 * speed / this.dx))
    this.height = new Float32Array(size * size)
    this.foam = new Float32Array(size * size)
    this.#velocity = new Float32Array(size * size)
    this.#retention = new Float32Array(size * size)
    // Damping is a velocity loss rate per second. Increase it near fixed
    // edges to soften echoes. Treat dimensions, speed and timestep as fixed.
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const edge = Math.min(i, j, size - 1 - i, size - 1 - j)
      const margin = Math.max(0, 1 - edge / (0.13 * (size - 1)))
      this.#retention[j * size + i] = Math.exp(-(damping + 80 * speed / span * margin ** 2) * this.dt)
    }
  }

  reset() {
    this.height.fill(0)
    this.foam.fill(0)
    this.#velocity.fill(0)
    this.#lag = 0
  }

  sample(x, z) {
    const { span, dx, size, height: h } = this
    if (!(Math.max(Math.abs(x), Math.abs(z)) < span / 2)) return 0
    const u = (x + span / 2) / dx, v = (z + span / 2) / dx
    const i = Math.min(Math.floor(u), size - 2), j = Math.min(Math.floor(v), size - 2)
    const a = u - i, b = v - j, k = j * size + i
    return (1 - b) * ((1 - a) * h[k] + a * h[k + 1])
         + b * ((1 - a) * h[k + size] + a * h[k + size + 1])
  }

  // One impact. Strength is the positive centre depression in metres.
  splash(x, z, radius, strength) {
    if (strength > 0) this.#stamp(x, z, radius, strength, 0, 0)
  }

  // Call once per active substep. Supply the wetted radius and velocity
  // relative to water (m/s). Limit extreme drag speeds to bound forcing.
  wake(x, z, radius, vx, vz) {
    const speed = Math.hypot(vx, vz)
    if (!(speed > 0 && this.wakeGain > 0)) return
    const scale = Math.min(1, 2.5 * this.speed / speed)
    this.#stamp(x, z, 1.8 * radius, 0, vx * scale, vz * scale)
  }

  #stamp(x, z, radius, depth, vx, vz) {
    const { size, span, dx, speed, dt } = this
    if (!(radius > 0) || Math.max(Math.abs(x), Math.abs(z)) >= span / 2
        || !Number.isFinite(x + z + radius + depth + vx + vz)) return
    const r = Math.max(radius, 3 * dx) // Resolve the impulse across several cells.
    const cx = (x + span / 2) / dx, cz = (z + span / 2) / dx
    const x0 = Math.max(1, Math.ceil(cx - r / dx)), x1 = Math.min(size - 2, Math.floor(cx + r / dx))
    const z0 = Math.max(1, Math.ceil(cz - r / dx)), z1 = Math.min(size - 2, Math.floor(cz + r / dx))
    const bubbles = depth ? 3 * depth / r : this.wakeGain * dt * 5 * Math.max(0, Math.hypot(vx, vz) / speed - 0.5)
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
      const a = (i - cx) * dx / r, b = (j - cz) * dx / r
      const u = a * a + b * b
      if (u >= 1) continue
      const k = j * size + i, w = (1 - u) ** 2
      // The radial depression and rim balance in the continuous disc.
      // For a moving body, push ahead and pull behind with a signed dipole.
      if (depth) this.height[k] += depth * (4 * u - 1) * w
      else this.#velocity[k] += this.wakeGain * dt * 3 * speed / r * (a * vx + b * vz) * w
      this.foam[k] = Math.min(1, this.foam[k] + bubbles * 6.75 * u * w)
    }
  }

  // Drop excess time on stalls. beforeStep(dt) can advance a body and add its wake.
  advance(seconds, beforeStep) {
    if (!(seconds > 0 && Number.isFinite(seconds))) return 0
    const { size: n, dx, dt, speed, height: h, foam } = this
    const v = this.#velocity, keep = this.#retention
    const gain = dt * (speed / dx) ** 2, fade = Math.exp(-2 * dt)
    this.#lag += Math.min(seconds, 0.1, 32 * dt)
    const steps = Math.floor(this.#lag / dt + 1e-9)
    this.#lag = Math.max(0, this.#lag - steps * dt)
    for (let s = 0; s < steps; s++) {
      beforeStep?.(dt)
      // Read one time slice everywhere before integrating the new height.
      for (let j = 1; j < n - 1; j++) for (let k = j * n + 1; k < (j + 1) * n - 1; k++) {
        const lap = h[k - 1] + h[k + 1] + h[k - n] + h[k + n] - 4 * h[k]
        v[k] = (v[k] + gain * lap) * keep[k]
      }
      for (let k = 0; k < h.length; k++) {
        h[k] += dt * v[k]
        foam[k] *= fade
      }
    }
    return steps
  }
}
