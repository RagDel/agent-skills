import { test } from "node:test";
import assert from "node:assert/strict";
import { SnowField } from "./snow-field.mjs";

const make = () => new SnowField({ size: 101, cell: .02, depth: .18 });
const at = (field, i, j) => field.height[(field.center + j) * field.size + field.center + i];
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);

test("a stamp compresses a bounded layer and forms banks from a fraction of the cut", () => {
  const f = make();
  f.stamp(0, 0, .14, .3);
  near(at(f, 0, 0), -.18);
  let loose = 0, cut = 0;
  for (const h of f.height) {
    if (h > 0) loose += h;
    else cut -= h;
  }
  assert.ok(loose > 0 && loose < cut * .56);
  assert.ok(f.packed.every(x => x >= 0 && x <= 1));
  near(f.packed[(f.height.length - 1) / 2], 1);
  const once = f.height.slice();
  for (let i = 0; i < 10; i++) f.stamp(0, 0, .14, .3);
  assert.deepEqual(f.height, once);
});

test("continuous contact covers fast movement, never bridges a lift or independent stamps", () => {
  const f = make();
  f.drag(-.8, 0, .1, .08);
  f.drag(-.3, 0, .1, .08);
  f.lift();
  f.drag(.3, 0, .1, .08);
  f.drag(.8, 0, .1, .08);
  for (let i = 15; i <= 40; i++) {
    near(at(f, i, 0), -.08);
    near(at(f, -i, 0), -.08);
  }
  const once = f.height.slice();
  for (let i = 0; i < 10; i++) f.drag(.8, 0, .1, .08);
  assert.deepEqual(f.height, once);
  f.stamp(0, -.5, .12, .07);
  f.stamp(0, .5, .12, .07);
  assert.equal(at(f, 0, 0), 0);
});

test("straight sweeps and refill agree at different frame rates", () => {
  const sweep = (frames, z) => {
    const f = make();
    for (let i = 0; i <= frames; i++) f.drag(-.7 + 1.4 * i / frames, z * i / frames, .12, .14);
    f.lift();
    for (let i = 0; i < frames; i++) f.refill(1 / frames, Math.LN2);
    return f;
  };
  for (const z of [0, .6]) {
    const one = sweep(1, z);
    near(at(one, -35, 0), -.07);
    for (const fps of [30, 60, 120]) {
      const other = sweep(fps, z);
      one.height.forEach((v, i) => near(v, other.height[i]));
      one.packed.forEach((v, i) => near(v, other.packed[i]));
    }
  }
});

test("calm preserves a mark and weather softens both banks and hollows", () => {
  const f = make();
  f.stamp(0, 0, .18, .16);
  const before = f.height.slice();
  f.refill(100, 0);
  assert.deepEqual(f.height, before);
  f.refill(10, Math.LN2 / 10);
  near(at(f, 0, 0), -.08);
  f.height.forEach((v, i) => near(v, before[i] * (v > 0 ? 2 ** -1.5 : .5)));
});

test("a mark at the boundary cannot wrap to the opposite side", () => {
  const f = make();
  f.stamp(-1, .2, .14, .12);
  near(at(f, -50, 10), -.12);
  for (let j = -50; j <= 50; j++) assert.equal(at(f, 50, j), 0);
});

test("boot marks are handed, rotate with the step and never deepen on repeat", () => {
  const left = new SnowField({ size: 101, cell: .005 });
  const right = new SnowField({ size: 101, cell: .005 });
  const turn = new SnowField({ size: 101, cell: .005 });
  left.boot(0, 0, 0, "left");
  right.boot(0, 0, 0, "right");
  turn.boot(0, 0, Math.PI / 2, "left");
  assert.ok(at(left, -5, 6) < at(left, 5, 6));
  assert.ok(at(left, 0, 17) < at(left, 0, -21));
  for (let j = -40; j <= 40; j++) {
    for (let i = -40; i <= 40; i++) {
      const cut = Math.min(0, at(left, i, j));
      near(cut, Math.min(0, at(right, -i, j)));
      near(cut, Math.min(0, at(turn, j, -i)));
    }
  }
  const old = left.height.slice();
  left.boot(0, 0, 0, "left");
  assert.deepEqual(left.height, old);
});

test("diagonal sweeps grazing a cell leave its bank stable", () => {
  function diagonal(frames) {
    const f = new SnowField({ size: 65, cell: .025 });
    for (let i = 0; i <= frames; i++) {
      const t = 2 * i / frames - 1;
      f.drag(t * .6, t * .8, .125, .1);
    }
    return f.height;
  }
  const many = diagonal(30);
  diagonal(1).forEach((value, i) => near(value, many[i]));
});
