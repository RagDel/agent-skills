// Owner: O. Starts the renderer, loads the parts, runs the clock, camera, pointer and events.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAM, FOV, IMG, LIMITS, LOOK, TARGET, WORLD } from './core/layout.js';
import { createApproach } from './core/approach.js';
import { createAwake } from './core/awake.js';
import { createFilm } from './core/film.js';
import { createPace } from './core/pace.js';
import { createPicker } from './core/pick.js';
import { createTravel } from './core/travel.js';
import { U } from './core/style.js';
import { createPost } from './core/post.js';
import { VIEWS } from './core/views.js';
import { PARTS } from './parts.js';
THREE.ColorManagement.enabled = false;
const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) && Number.isFinite(+q.get(k)) ? +q.get(k) : d);
const frozen = q.has('t') ? num('t', 0) : null;
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('t') });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(LOOK.background); renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = Object.assign(new THREE.PerspectiveCamera(FOV, 1, LIMITS.clip, LIMITS.depth), { zoom: num('zoom', 1) }), post = createPost(renderer, camera);
const bus = new Map();
const events = { on(n, f) { (bus.get(n) ?? bus.set(n, new Set()).get(n)).add(f); return () => bus.get(n).delete(f); }, emit(n, d = {}) { log.push([n, +ctx.t.toFixed(3)]); if (log.length > 400) log.shift(); bus.get(n)?.forEach((f) => f(d)); } };
const log = [];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** ctx is what every part receives. hits: objects with userData.part (a name; 'arm:3' counts as 'arm') and userData.onHit(hit, ctx). A thing that only hides others gets an empty onHit and userData.silent = true. solids and floor: only in an open world, see core/travel.js. */
const ctx = { THREE, scene, camera, renderer, U, events, hits: [], solids: [], floor: null, t: frozen ?? 0, frozen: frozen !== null, reduced, query: q, parts: {}, pointer: new THREE.Vector2(9, 9), pointerActive: false };
// Left button turns, right button pans, wheel and middle button zoom; one finger turns, two fingers zoom and pan.
if (WORLD) canvas.addEventListener('wheel', (e) => { e.preventDefault(); e.stopImmediatePropagation(); film?.stop(); place(e); travel.wheel(e.deltaY * (e.deltaMode === 1 ? 33 : 1)); }, { capture: true, passive: false }); // before the controls get it
const controls = new OrbitControls(camera, canvas), WHEEL_ZOOM = 1, DRAG_ZOOM = 5; let room = LIMITS.roam, film = null;
Object.assign(controls, { enableDamping: frozen === null, enablePan: true, zoomSpeed: WHEEL_ZOOM, minDistance: LIMITS.near, maxDistance: LIMITS.far, minPolarAngle: LIMITS.up, maxPolarAngle: LIMITS.down, zoomToCursor: true, rotateSpeed: 0.7 });
const picker = ctx.picker = createPicker(ctx), travel = WORLD ? createTravel(ctx, controls) : null, approach = WORLD ? null : createApproach(ctx, controls);
/** What is left of a mouse swing must not move the view on. */
const calm = () => { controls._sphericalDelta?.set(0, 0, 0); controls._panOffset?.set(0, 0, 0); };
export function setView(name = 'front') {
  film?.stop(); travel?.stop(); approach?.stop(); calm(); Object.assign(controls, { minDistance: LIMITS.near, maxDistance: LIMITS.far, minPolarAngle: LIMITS.up, maxPolarAngle: LIMITS.down });
  const v = VIEWS[name];
  if (v) { const [az, el, d, at] = v, a = az * Math.PI / 180, e = el * Math.PI / 180; controls.target.set(...(at ?? TARGET.toArray())); camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(controls.target); }
  else { controls.target.copy(TARGET); camera.position.set(0, CAM.y, CAM.z); }
  if (q.has('az') && name === (q.get('view') ?? 'front')) { if (q.has('at')) controls.target.set(...q.get('at').split(',').map(Number)); const a = num('az', 0) * Math.PI / 180, e = num('el', 5) * Math.PI / 180; camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(num('dist', 34)).add(controls.target); }
  widen(); controls.update();
}
const widen = (from = LIMITS.roam, at = controls.target) => { if (!WORLD) room = from.map((r, i) => Math.max(r, Math.abs(at.getComponent(i) - TARGET.getComponent(i)))); };
/** Gives the camera back to the user exactly as it stands. If it is outside the normal limits, they reach this far until the next way back, so nothing jumps. */
function handBack() {
  calm(); if (WORLD) return travel.take();
  const d = Math.min(LIMITS.far, Math.max(LIMITS.near, camera.position.distanceTo(film.look))), f = camera.getWorldDirection(new THREE.Vector3()), tilt = Math.acos(Math.min(1, Math.max(-1, -f.y))); controls.target.copy(camera.position).addScaledVector(f, d); controls.minPolarAngle = Math.min(LIMITS.up, tilt); controls.maxPolarAngle = Math.max(LIMITS.down, tilt); widen();
}
/** Ends a pan at its limit: camera and target go back together, so the view stops and does not turn. */
function keepInside() { for (let i = 0; i < 3; i++) { const v = controls.target.getComponent(i), m = TARGET.getComponent(i), d = Math.min(m + room[i], Math.max(m - room[i], v)) - v; if (d) { controls.target.setComponent(i, v + d); camera.position.setComponent(i, camera.position.getComponent(i) + d); } } }
let quality = num('dpr', Math.min(Math.max(devicePixelRatio || 1, 1.5), 2)) , W = 0, H = 0; // fine lines need more samples than a plain screen has
const full = quality, pace = ctx.pace = createPace(q.has('dpr') || frozen !== null, (k) => { const v = Math.min(full, Math.max(Math.min(1, full), quality * k)); if (v === quality) return false; quality = v; resize(); return true; }, () => quality === full);
function resize() {
  W = innerWidth; H = innerHeight; renderer.setPixelRatio(quality); renderer.setSize(W, H, false); post.setSize(Math.round(W * quality), Math.round(H * quality));
  camera.aspect = W / H; const need = IMG.w / IMG.h; camera.fov = camera.aspect >= need ? FOV : 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * need / camera.aspect) * 180 / Math.PI; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize(); setView(q.get('view') ?? 'front');
// Pointer: a short press of the left button or one finger without movement is a touch on the scene, everything else moves the camera.
let down = null;
const place = (e) => { const r = canvas.getBoundingClientRect(); ctx.pointer.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
const pick = () => picker.pick(ctx.pointer);
// Any click, key, wheel or touch ends the film. A click that ends it touches nothing; everything else goes on as usual.
let ended = -1, finger = false; addEventListener('pointerdown', (e) => { finger = e.pointerType === 'touch'; approach?.stop(); ended = film?.on ? e.pointerId : -1; film?.stop(); }, { capture: true }); addEventListener('wheel', () => { approach?.stop(); film?.stop(); }, { capture: true, passive: true });
addEventListener('keydown', (e) => { if (['Shift', 'Control', 'Alt', 'AltGraph', 'Meta'].includes(e.key)) return; if (film?.on) { film.stop(); if (e.code === 'KeyP') e.preventDefault(); } if (!['KeyV', 'KeyC', 'KeyM', 'KeyN'].includes(e.code)) { travel?.stop(); approach?.stop(); } }, { capture: true });
/** The cursor shows what the mouse would do here; its look is in page/cursors.js. */
const aim = (e) => { if (!film?.on && e.pointerType === 'mouse' && !e.buttons) canvas.dataset.cursor = pick() ? 'point' : 'idle'; };
canvas.addEventListener('pointerdown', (e) => { down = e.button === 0 && e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId } : null; controls.zoomSpeed = e.button === 1 ? DRAG_ZOOM : WHEEL_ZOOM; canvas.dataset.cursor = ['turn', 'zoom', 'pan'][e.button] ?? 'idle'; place(e); });
canvas.addEventListener('pointerdown', (e) => { place(e); travel?.press(e); }, { capture: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => travel?.release(e), { capture: true });
/** Twice on a thing: the camera goes to it. false: there is nothing. */
const visit = () => { if (WORLD) return travel.visit(travel.under(finger ? .03 : .012)); const h = pick(); if (!h || h.object.userData.silent) return false; widen(room, approach.visit(h)); return true; };
canvas.addEventListener('dblclick', (e) => { place(e); if (ended === -1 && !finger) visit(); });
canvas.addEventListener('wheel', () => { controls.zoomSpeed = WHEEL_ZOOM; }, { capture: true, passive: true });
canvas.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); }); // no automatic scrolling
addEventListener('contextmenu', (e) => e.preventDefault()); // a pan may also end over a button
canvas.addEventListener('pointermove', (e) => { place(e); ctx.pointerActive = true; aim(e); });
canvas.addEventListener('pointerleave', () => { ctx.pointerActive = false; });
canvas.addEventListener('pointerup', (e) => { place(e); aim(e); if (!down || down.id !== e.pointerId) return; const still = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && performance.now() - down.t < 600; down = null; if (still) ctx.tap(e); });
/** A touch on whatever is at this point of the screen. Two taps of a finger are counted here: phones are too strict about the place, or do not report them at all. */
let tap = null;
ctx.tap = (e) => { if (ended === e.pointerId) return; place(e); const h = pick(); if (h) { events.emit('touch', { part: h.object.userData.part, point: h.point }); h.object.userData.onHit(h, ctx); }
  if (e.pointerType !== 'touch') return; const a = tap, now = performance.now(); tap = null;
  if (!a || now - a.t > 500 || Math.hypot(e.clientX - a.clientX, e.clientY - a.clientY) > 40) tap = { clientX: e.clientX, clientY: e.clientY, t: now }; else if (!visit()) { place(a); visit(); }
};
events.on('reset-view', () => setView('front'));
const state = window.__diorama = { img: IMG, ready: false, frames: 0, world: WORLD, ctx, camera, controls, travel, approach, get film() { return film; }, setView, log, post, get time() { return ctx.t; }, info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }), errors: [] };
const updates = [];
/** For the tests: everything as it is at time t. */
state.tick = (t) => { ctx.t = U.uTime.value = t; for (const p of updates) p.update(t, 0, ctx); };
try { film = createFilm(ctx, { begin() { travel?.stop(); approach?.stop(); canvas.dataset.cursor = 'none'; }, end(whole) { canvas.dataset.cursor = 'idle'; if (whole) setView('front'); else handBack(); } }); } catch (e) { console.error(e); state.errors.push(e.message); }
ctx.film = film; if (frozen === null) createAwake(() => film?.on);
for (const [name, load] of PARTS) {
  if (q.has('only') && !q.get('only').split(',').includes(name)) continue;
  if (q.has('skip') && q.get('skip').split(',').includes(name)) continue;
  try { const part = await (await load()).create(ctx); if (!part) continue; ctx.parts[name] = part; if (part.object) scene.add(part.object); if (part.update) updates.push(part); } catch (e) { console.error(name, e); state.errors.push(name + ': ' + e.message); }
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); if (!pace.due(now)) return; const dt = Math.min((now - last) / 1000 || 0, 0.05); last = now;
  if (frozen === null) ctx.t += dt; const step = frozen === null ? dt : 0;
  U.uTime.value = ctx.t; if (film?.on) film.update(dt); else { approach?.update(dt); controls.dampingFactor = 1 - .93 ** (dt * 60); /* the same at every frame rate */ controls.update(); if (WORLD) travel.update(dt); else keepInside(); }
  for (const p of updates) p.update(ctx.t, step, ctx); if (film?.on) film.show(film.time); else travel?.clear(); // after the things have moved, so the film stays exactly beside them
  renderer.info.reset(); post.render(scene); state.frames++;
}
// Shaders are prepared while the loading picture is still up; otherwise the first frame stands still for two seconds.
for (const p of updates) p.update(ctx.t, 0, ctx);
renderer.setRenderTarget(post.main); await renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); post.render(scene);
requestAnimationFrame(frame); state.ready = true; document.documentElement.dataset.ready = '1'; events.emit('ready');
