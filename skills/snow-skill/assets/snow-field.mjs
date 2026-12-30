// Local Y-up snow patch. All distances in metres. The untouched surface is
// supplied by the caller. Add height[j * size + i] to it before computing normals.
// Texel (i, j) is at ((i - center) * cell, (j - center) * cell) in world XZ.
// Use several cells per radius. One drag contact per field, any number of stamps.
export class SnowField {
  constructor({ size = 257, cell = 0.025, depth = 0.2 } = {}) {
    if (!Number.isInteger(size) || size < 2 || !(cell > 0) || !(depth > 0) ||
        !Number.isFinite(cell) || !Number.isFinite(depth)) {
      throw new RangeError("Expected size >= 2 and positive cell and depth");
    }
    this.size = size;
    this.cell = cell;
    this.depth = depth;
    this.center = (size - 1) / 2;
    this.height = new Float32Array(size * size); // signed displacement
    this.packed = new Float32Array(size * size); // exposed compression, 0..1
  }

  #previous = null;
  #ringRadius = 0;
  #ring = [];

  // Independent circular impression, also used to build the sole below.
  stamp(x, z, radius, sink) {
    this.#press(x, z, x, z, radius, sink, true);
  }

  // One planted print. Yaw in radians about +Y, toes point down -Z at zero.
  // A boot is about 34 cm long at scale 1. Use finer cells for a close-up.
  boot(x, z, yaw, foot, sink = 0.075, scale = 1) {
    if (foot !== "left" && foot !== "right") throw new RangeError("Choose left or right");
    const side = foot === "left" ? -1 : 1;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const sole = (u, v, r, pressure) =>
      this.stamp(x + scale * (u * c + v * s), z + scale * (v * c - u * s),
                 scale * r, sink * pressure);
    // Heel, narrower waist, then a tapered forefoot with a little toe pressure.
    for (let j = 0; j <= 4; j++) sole(0, 0.057 + 0.009 * j, 0.069, 1.12);
    for (let j = 0; j <= 8; j++) sole(0.013 * side, 0.049 - 0.007 * j, 0.051, 0.69);
    for (let j = 0; j <= 13; j++) {
      const t = j / 13;
      sole(0.010 * side * (1 - t), -0.015 - 0.102 * t,
           0.079 - 0.015 * t, 0.92 + 0.10 * Math.sin(t * Math.PI));
    }
  }

  // Sweep a fixed footprint continuously. Lift before a jump, teleport or tool change.
  drag(x, z, radius, sink) {
    const { x: ax, z: az } = this.#previous ?? { x, z };
    const moving = !this.#previous || x !== ax || z !== az;
    this.#press(ax, az, x, z, radius, sink, moving);
    this.#previous = { x, z };
  }

  lift() {
    this.#previous = null;
  }

  // Scatter part of each newly cut column into a ring around it. The overlapping
  // rings form soft banks. Material carried outside the patch or over a cut is lost.
  #bank(i, j, removed) {
    const { size, height, depth } = this;
    const share = 0.55 * removed / this.#ring.length;
    for (const [di, dj] of this.#ring) {
      const x = i + di, z = j + dj;
      if (x < 0 || x >= size || z < 0 || z >= size) continue;
      const k = z * size + x;
      if (height[k] >= 0) height[k] = Math.min(depth * 0.4, height[k] + share);
    }
  }

  #press(ax, az, bx, bz, radius, sink, bank) {
    if (![ax, az, bx, bz, radius, sink].every(Number.isFinite) || radius <= 0 || sink < 0) {
      throw new RangeError("Expected finite positions, positive radius and nonnegative sink");
    }
    const { size, cell, center, depth, height, packed } = this;
    sink = Math.min(sink, depth);
    const r = radius / cell;
    if (r !== this.#ringRadius) {
      this.#ringRadius = r;
      this.#ring = Array.from({ length: 32 }, (_, n) => {
        const angle = n * Math.PI / 16;
        return [Math.round(r * Math.cos(angle)), Math.round(r * Math.sin(angle))];
      });
    }
    ax = ax / cell + center;
    az = az / cell + center;
    bx = bx / cell + center;
    bz = bz / cell + center;
    const dx = bx - ax, dz = bz - az, length2 = dx * dx + dz * dz;
    const i0 = Math.max(0, Math.ceil(Math.min(ax, bx) - r));
    const i1 = Math.min(size - 1, Math.floor(Math.max(ax, bx) + r));
    const j0 = Math.max(0, Math.ceil(Math.min(az, bz) - r));
    const j1 = Math.min(size - 1, Math.floor(Math.max(az, bz) + r));

    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const projection = (i - ax) * dx + (j - az) * dz;
        const t = length2 ? Math.max(0, Math.min(1, projection / length2)) : 0;
        const d = Math.hypot(i - ax - t * dx, j - az - t * dz) / r;
        // A rounding error right on the edge must not erase a positive bank.
        if (d >= 1 - 1e-10) continue;
        const k = j * size + i;
        // An absolute target keeps repeated contact from digging indefinitely.
        const target = Math.fround(-sink * (1 - d * d) ** 2);
        const removed = Math.min(0, height[k]) - target;
        if (removed <= 0) continue;
        height[k] = target;
        packed[k] = Math.max(packed[k], Math.min(1, -target / depth));
        if (bank) this.#bank(i, j, removed);
      }
    }
  }

  // Call with elapsed seconds and a local weather rate in inverse seconds.
  // 0 preserves tracks. Math.LN2 / 10 gives a ten-second hollow half-life.
  refill(dt, rate) {
    if (![dt, rate].every(Number.isFinite) || dt < 0 || rate < 0) {
      throw new RangeError("Expected nonnegative elapsed seconds and refill rate");
    }
    if (!dt || !rate) return;
    const cut = Math.exp(-dt * rate), rim = Math.exp(-1.5 * dt * rate);
    const { height, packed } = this;
    for (let i = 0; i < height.length; i++) {
      height[i] *= height[i] < 0 ? cut : rim;
      packed[i] *= cut * cut;
    }
  }
}
