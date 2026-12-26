// Owner: O. Plays the camera flight written in ../film.js: from the opening view, past the stops, and back to it. You normally change only the route.
import * as THREE from 'three';
import { CAM, TARGET } from './layout.js';
import { route } from '../film.js';
/** Every movement is averaged over this many seconds before and after, so corners and changes of speed are soft. */
const SOFT = .8, TAPS = 6, START = new THREE.Vector3(0, CAM.y, CAM.z);
export function createFilm(ctx, { begin, end }) {
  if (!route) return null;
  const stops = [{ t: 0, eye: START, look: TARGET }, ...[...route.stops].sort((a, b) => a.t - b.t), { t: route.length, eye: START, look: TARGET }], T = stops.map((s) => s.t), N = T.length, cues = [...(route.cues ?? [])].sort((a, b) => a.t - b.t), vecs = () => T.map(() => new THREE.Vector3());
  if (T.some((t, i) => i && t - T[i - 1] < .25)) throw new Error('film.js: the stops must lie at least 0.25 s apart, between 0 and length');
  const E = vecs(), L = vecs(), ME = vecs(), ML = vecs(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), eye = new THREE.Vector3(), look = new THREE.Vector3(), ray = new THREE.Raycaster(), m4 = new THREE.Matrix4(); let s = -1;
  const put = (v, p) => { const x = typeof p === 'function' ? p(ctx) : p; return Array.isArray(x) ? v.set(...x) : v.copy(x); };
  /** Speed at each stop: the mean of both sides, never much faster than the slower one, so nothing overshoots and two equal stops are a pause. */
  function slopes(P, M) { for (let i = 1; i < N - 1; i++) { const h = T[i] - T[i - 1], k = T[i + 1] - T[i]; a.copy(P[i]).sub(P[i - 1]).divideScalar(h); b.copy(P[i + 1]).sub(P[i]).divideScalar(k); M[i].copy(a).multiplyScalar(k).addScaledVector(b, h).divideScalar(h + k).clampLength(0, 2 * Math.min(a.length(), b.length())); } }
  function add(out, P, M, t, w) { let i = 0; while (i < N - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, q = u * u, r = q * u; out.addScaledVector(P[i], w * (2 * r - 3 * q + 1)).addScaledVector(M[i], w * h * (r - 2 * q + u)).addScaledVector(P[i + 1], w * (3 * q - 2 * r)).addScaledVector(M[i + 1], w * h * (r - q)); }
  /** Places the camera where it is t seconds into the film. The stops are asked every time, so a stop at a moving thing moves with it. */
  function show(t) {
    stops.forEach((p, i) => { put(E[i], p.eye); put(L[i], p.look); }); slopes(E, ME); slopes(L, ML); eye.set(0, 0, 0); look.set(0, 0, 0);
    const u = Math.min(1, t / 2 / SOFT, (route.length - t) / 2 / SOFT), wide = SOFT * u * (2 - u); let sum = 0; for (let i = -TAPS; i <= TAPS; i++) sum += 1 + Math.cos(Math.PI * i / (TAPS + 1)); for (let i = -TAPS; i <= TAPS; i++) { const w = (1 + Math.cos(Math.PI * i / (TAPS + 1))) / sum, x = Math.min(route.length, Math.max(0, t + wide * i / TAPS)); add(eye, E, ME, x, w); add(look, L, ML, x, w); }
    ctx.camera.position.copy(eye); ctx.camera.lookAt(look); ctx.camera.updateMatrixWorld();
  }
  /** For cues: the same reaction as a click on this thing, now. n: which one, if there are several of this name, also inside one InstancedMesh. */
  ctx.touch = (part, n = 0) => { const [o, i] = ctx.hits.filter((h) => h.userData.onHit && !h.userData.silent && (h.userData.part === part || String(h.userData.part).split(':')[0] === part)).flatMap((h) => (h.isInstancedMesh ? Array.from({ length: h.count }, (_, k) => [h, k]) : [[h]]))[n] ?? []; if (!o) return console.warn('film.js: nothing to touch is called ' + part);
    o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); o.updateWorldMatrix(true, false); c.copy(o.geometry.boundingSphere.center); if (i !== undefined) { o.getMatrixAt(i, m4); c.applyMatrix4(m4); } c.applyMatrix4(o.matrixWorld); ray.set(ctx.camera.position, a.copy(c).sub(ctx.camera.position).normalize()); const hit = ray.intersectObject(o, false).find((h) => h.instanceId === i) ?? { object: o, instanceId: i, point: c.clone(), distance: c.distanceTo(ctx.camera.position) }; ctx.events.emit('touch', { part: o.userData.part, point: hit.point }); o.userData.onHit(hit, ctx); };
  return { length: route.length, show, look, get on() { return s >= 0; }, get time() { return s; },
    start() { if (s >= 0) return; s = 0; begin(); ctx.events.emit('film', { on: true }); },
    /** whole: it reached its end. Otherwise the user took over, and the camera stays exactly where it is. */
    stop(whole = false) { if (s < 0) return; s = -1; end(whole); ctx.events.emit('film', { on: false }); },
    update(dt) { if (s < 0) return; const from = s; s = Math.min(route.length, s + dt); show(s); for (const q of cues) if (q.t >= from && (q.t < s || s >= route.length)) q.do(ctx); if (s >= route.length) this.stop(true); } };
}
