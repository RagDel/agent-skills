// Owner: O. Only for an open world (WORLD > 0 in layout.js). Travelling: the wheel goes to what is under the mouse, panning holds what is under the mouse, a double click flies there,
// keys and thumb pads fly, and the camera can neither enter a thing, nor go below the ground, nor leave the world.
import * as THREE from 'three';
import { LIMITS, WORLD } from './layout.js';
/** How far from the middle the point looked at may be, and where flying ends. REACH: things up to here can be visited by double click. */
const EDGE = WORLD * .92, REACH = WORLD * 1.06, FAR = LIMITS.far;
/**
 * ctx.solids holds one entry per thing the camera must not enter and can fly to: { name, at: Vector3 (world centre; a moving thing keeps this very vector up to date), r: visible radius (of a long thing: half its length),
 *  keep: radius the camera stays out of (default 1.14 r + 0.1), ring: { axis: Vector3, outer } for a thing with a flat disk around it: near its plane the camera stays outside `outer`,
 *  axes: [a, b, c], quat: Quaternion for long things such as a tower or a ship: half sizes of an ELLIPSOID the camera stays out of, so for a box take about 1.5 times its half sizes, visit: distance after a double click (default 4.4 r) }
 * ctx.floor(x, z), if the world has ground: height of the ground there. The camera stays LIMITS.over above it.
 */
export function createTravel(ctx, controls) {
  const { camera, solids, pointer } = ctx, ray = new THREE.Raycaster(), v = new THREE.Vector3(), w = new THREE.Vector3(), fwd = new THREE.Vector3(), q = new THREE.Quaternion();
  let left = 0, flight = null, held = null, rim = EDGE; const was = new THREE.Vector3(), excused = new Set();
  // Flying: ahead, to the side, up and down (up is always up in the world), and turning on the spot, as long as a key or pad is held. pace: present speed on each axis.
  const keys = { ahead: 0, side: 0, rise: 0, turn: 0 }, pace = { ahead: 0, side: 0, rise: 0, turn: 0 }, UP = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3(); let flying = false, aimAt = 0; const touches = new Set(), smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const least = (s) => s.keep ?? s.r * 1.14 + .1, over = (p) => (ctx.floor ? p.y - ctx.floor(p.x, p.z) - LIMITS.over : Infinity);
  /** The vector p turned and scaled so that the ellipsoid of s becomes a ball of radius 1. */
  const unit = (s, p) => { if (s.quat) p.applyQuaternion(q.copy(s.quat).invert()); return p.set(p.x / s.axes[0], p.y / s.axes[1], p.z / s.axes[2]); };
  /** Radius of s in the direction p. */
  const size = (s, p) => (s.axes ? p.length() / Math.max(1e-3, unit(s, w.copy(p)).length()) : s.r);
  /** The thing under the pointer; `slack` radians beside it also count. */
  function under(slack = 0) {
    ray.setFromCamera(pointer, camera); let best = null, near = Infinity;
    for (const s of solids) { v.copy(s.at).sub(camera.position); const d = v.length(), r = size(s, v); let off;
      if (s.axes) { unit(s, w.copy(v)); unit(s, fwd.copy(ray.ray.direction)); const t = w.dot(fwd) / fwd.lengthSq(); off = t > 0 ? (w.addScaledVector(fwd, -t).length() - 1) * Math.min(...s.axes) / d : 9; } else off = v.angleTo(ray.ray.direction) - Math.asin(Math.min(1, r / d));
      const far = d - r + Math.max(0, off) * 40; if (off < slack && far < near) { near = far; best = s; } }
    return best;
  }
  /** Way to the ground under the pointer, or 0. */
  function ground() { if (!ctx.floor) return 0; ray.setFromCamera(pointer, camera); for (let d = .5, i = 0; i < 90 && d < FAR; i++) { v.copy(ray.ray.direction).multiplyScalar(d).add(camera.position); const h = v.y - ctx.floor(v.x, v.z); if (h < .02) return d; d += Math.max(.1, h * .6); } return 0; }
  /** Moves the point looked at along the line of sight to the depth of what is under the pointer. The picture does not change. */
  function reach(slack, min = 0) {
    const s = under(slack), g = s ? 0 : ground(); camera.getWorldDirection(fwd); let d;
    if (s) { v.copy(s.at).sub(camera.position); const c = v.length(), r = size(s, v); d = v.dot(fwd) - r * (1 - smooth(1.6, 4, c / r)); d = Math.max(d, .25); } else d = g || Math.max(min, camera.position.distanceTo(controls.target));
    controls.target.copy(camera.position).addScaledVector(fwd, d); return d;
  }
  const stop = () => { left = 0; flight = null; held = null; };
  /** Free way from the camera to the closest thing, so that flying is slow beside a small thing and fast in empty space. */
  function room() { let n = Math.min(WORLD * .23, over(camera.position) + WORLD * .023); /* low over the ground is not slow */ for (const s of solids) { v.copy(camera.position).sub(s.at); n = Math.min(n, v.length() - (s.axes ? size(s, v) : least(s))); } return Math.max(0, n); }
  /** Distance for the point looked at (the one the left button turns around): the thing in the middle of the picture, or not too far ahead. */
  function anchor(max) {
    camera.getWorldDirection(fwd); let d = Math.min(max, camera.position.distanceTo(controls.target)), best = Infinity;
    for (const s of solids) { v.copy(s.at).sub(camera.position); const c = v.dot(fwd), off = Math.sqrt(Math.max(0, v.lengthSq() - c * c)); if (c > 0 && off < size(s, v) && c < best) best = c; }
    if (best < max) d = best; while (d > .3 && w.copy(camera.position).addScaledVector(fwd, d).length() > EDGE - .5) d *= .8; return Math.max(.3, d);
  }
  /** Pushes the camera out of everything solid, smoothly, along the line from the middle of the thing. A thing in which the film ended is excused until the camera has left it. */
  function pushOut() {
    let moved = false; for (const s of solids) {
      v.copy(camera.position).sub(s.at); const d = v.length(); if (d < 1e-5) v.set(0, 0, 1e-3); let push = 0;
      if (s.axes) { const l = unit(s, w.copy(v)).length(); if (l < 1) push = 1 / Math.max(l, 1e-3); }
      else { let min = least(s); if (s.ring && d < s.ring.outer * 1.05) min += (s.ring.outer * 1.05 - min) * (1 - smooth(.05, .42, Math.abs(v.dot(s.ring.axis)) / Math.max(d, 1e-5))); if (d < min) push = min / Math.max(v.length(), 1e-5); }
      if (!push) excused.delete(s); else if (!excused.has(s)) { camera.position.copy(s.at).addScaledVector(v, push); moved = true; }
    }
    const h = over(camera.position); if (h >= 0) excused.delete('floor'); else if (!excused.has('floor')) { camera.position.y -= h; controls.target.y -= h; /* or the view would turn */ moved = true; } return moved;
  }
  /** Between things that stand close together, one push can lead into the next thing. */
  function keepOut() { let n = 0; while (n < 16 && pushOut()) n++; return n > 0; }
  return { under, stop, reach: REACH,
    /** Is it still on the way to a thing? */
    get busy() { return !!flight; },
    /** After the things have moved: none of them may fly through the camera. */
    clear() { if (keepOut()) camera.updateMatrixWorld(); },
    /** After the film: go on from exactly here. */
    take() { stop(); for (const k in pace) pace[k] = 0; flying = false; excused.clear(); for (const s of [...solids, 'floor']) excused.add(s); keepOut(); camera.getWorldDirection(fwd); controls.target.copy(camera.position).addScaledVector(fwd, 12); controls.target.copy(camera.position).addScaledVector(fwd, anchor(FAR)); },
    wheel(dy) { flight = null; left += Math.max(-1.6, Math.min(1.6, dy * .00062)); left = Math.max(-2.4, Math.min(2.4, left)); },
    press(e) { flight = null; left = 0; if (e.pointerType === 'touch') touches.add(e.pointerId); if (e.button === 1 || e.button === 2 || touches.size === 2) { held = null; reach(.02); } },
    release(e) { touches.delete(e.pointerId); },
    /** Keys and thumb pads: -1 to 1 each. */
    fly(ahead, side, rise = 0, turn = 0) { Object.assign(keys, { ahead, side, rise, turn }); if (ahead || side || rise || turn) { left = 0; flight = null; held = null; } },
    /** Flies to the thing under the pointer, or to s, and keeps it in the middle, so the left button then turns around it. */
    visit(s = under(.012)) { if (!s) return false; stop(); const far = s.visit ?? s.r * 4.4; v.copy(camera.position).sub(s.at).normalize(); if (ctx.floor && v.y < .12) v.y = .12; if (Math.abs(v.y) > .8) v.y *= .4; v.normalize(); flight = { s, k: 0, from: camera.position.clone(), look: controls.target.clone(), to: v.clone().multiplyScalar(far), time: ctx.reduced ? .01 : 1.5 + .35 * Math.log2(1 + camera.position.distanceTo(s.at) / 8) }; ctx.events.emit('travel', { x: s.at.x, y: s.at.y, z: s.at.z, strength: .7 }); return true; },
    update(dt) {
      // after a flight the camera travels along with the thing, until it is moved away from it
      if (held) { v.copy(held.at).sub(was); was.copy(held.at); camera.position.add(v); controls.target.add(v); if (camera.position.distanceTo(held.at) > 3 * (held.visit ?? held.r * 4.4)) held = null; }
      if (flight) { const f = flight; f.k = Math.min(1, f.k + dt / f.time); const k = f.k * f.k * f.k * (f.k * (f.k * 6 - 15) + 10); controls.target.lerpVectors(f.look, f.s.at, k); w.copy(f.s.at).add(f.to); camera.position.lerpVectors(f.from, w, k); if (f.k >= 1) { flight = null; held = f.s; was.copy(held.at); } }
      else if (Math.abs(left) > .0008) { const part = left * (ctx.reduced ? 1 : 1 - Math.exp(-dt * 9)); left -= part; const d = reach(.03, part < 0 ? 12 : 5), k = Math.exp(part), n = Math.min(FAR, Math.max(.2, d * k)); ray.setFromCamera(pointer, camera); camera.position.addScaledVector(ray.ray.direction, d - n); controls.target.copy(camera.position).addScaledVector(fwd, n); }
      const ease = ctx.reduced ? 1 : 1 - Math.exp(-dt * 6), want = keys.ahead || keys.side || keys.rise || keys.turn; for (const k in pace) { pace[k] += (keys[k] - pace[k]) * ease; if (!keys[k] && Math.abs(pace[k]) < .004) pace[k] = 0; }
      if (flight) for (const k in pace) pace[k] = 0; const fly = !!(want || pace.ahead || pace.side || pace.rise || pace.turn) && !flight;
      if (fly) {
        // a short arm to the point looked at, so that turning while flying is looking around
        if (!flying) aimAt = anchor(3); const edge = Math.max(EDGE, camera.position.length()), speed = Math.min(WORLD * .18, .9 + room() * 1.6) / Math.max(1, Math.hypot(pace.ahead, pace.side, pace.rise)); camera.getWorldDirection(fwd); if (pace.turn) { fwd.applyAxisAngle(UP, -pace.turn * 1.15 * dt); camera.lookAt(w.copy(camera.position).add(fwd)); } right.set(1, 0, 0).applyQuaternion(camera.quaternion);
        // small steps, so that a slow frame cannot jump over a thing
        for (let i = 0; i < 3; i++) { camera.position.addScaledVector(fwd, pace.ahead * speed * dt / 3).addScaledVector(right, pace.side * speed * dt / 3).addScaledVector(UP, pace.rise * speed * dt / 3).clampLength(0, edge); keepOut(); }
        controls.target.copy(camera.position).addScaledVector(fwd, aimAt); flying = true; camera.updateMatrixWorld(); return;
      }
      if (flying) { flying = false; controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(fwd), anchor(FAR)); }
      rim = flight || held ? REACH : Math.max(EDGE, Math.min(rim, controls.target.length())); // back from a thing at the edge without a jump
      if (controls.target.length() > rim) { v.copy(controls.target).setLength(rim).sub(controls.target); controls.target.add(v); camera.position.add(v); }
      if (camera.position.length() > WORLD) { v.copy(camera.position).setLength(WORLD).sub(camera.position); camera.position.add(v); controls.target.add(v); } keepOut(); camera.lookAt(controls.target); camera.updateMatrixWorld();
    } };
}
