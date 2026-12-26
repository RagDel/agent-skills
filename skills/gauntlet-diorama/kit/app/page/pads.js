// Owner: page. Only in an open world: two pads for the thumbs on touch screens. NEUTRAL drawing (face, knob): redraw it with the lines of your icons. The left one flies: it comes to wherever the thumb lands in the lower left part of the screen. The right one stays in its place: up and down raise and lower the camera, left and right turn it.
// At rest both are only a faint ring. Everything else on the screen works as before: one finger turns, two fingers move and zoom, a tap wakes a thing, also under the left pad.
import { both } from './icons.js';
const REACH = 44, DEAD = .14, PAIR = 260, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const chevron = { up: 'M54 17L60 11L66 17', down: 'M54 103L60 109L66 103', left: 'M17 54L11 60L17 66', right: 'M103 54L109 60L103 66' };
const knob = '<g class="stick"><circle class="halo" cx="60" cy="60" r="15"/><circle class="disc rim" cx="60" cy="60" r="15"/></g>';
const face = (marks) => `<svg viewBox="0 0 120 120"><g class="art"><circle class="halo" cx="60" cy="60" r="44"/><circle class="disc" cx="60" cy="60" r="44"/><circle class="rim" cx="60" cy="60" r="44"/>${marks.map((m) => both(chevron[m])).join('')}${knob}</g></svg>`;
/** steer(ahead, side, rise, turn): -1 to 1 each. begin(): a pad was taken. */
export function createPads(ctx, root, canvas, steer, begin) {
  const make = (id, marks) => { const d = document.createElement('div'); d.className = 'pad'; d.id = id; d.setAttribute('aria-hidden', 'true'); d.innerHTML = face(marks); root.append(d); return { el: d, knob: d.querySelector('.stick'), id: null, x: 0, y: 0 }; };
  const go = make('pad-go', []), lift = make('pad-lift', ['up', 'down', 'left', 'right']), scene = new Map();
  const home = (p) => { const r = p.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const curve = (v) => Math.sign(v) * clamp((Math.abs(v) - DEAD) / (1 - DEAD), 0, 1) ** 1.4, tell = () => steer(-curve(go.y), curve(go.x), -curve(lift.y), curve(lift.x));
  function set(p, dx, dy) { const l = Math.max(1, Math.hypot(dx, dy) / REACH); p.x = dx / REACH / l; p.y = dy / REACH / l; p.knob.style.transform = `translate(${(p.x * 30).toFixed(1)}px,${(p.y * 30).toFixed(1)}px)`; tell(); }
  function take(p, e, x, y) { p.id = e.pointerId; p.first = e; p.t = performance.now(); p.far = 0; [p.cx, p.cy] = [x, y]; p.el.classList.add('held'); }
  function drop(p) { if (p.id === null) return; p.id = null; p.el.classList.remove('held'); p.el.style.translate = ''; set(p, 0, 0); }
  const show = () => root.classList.add('touch');
  const usable = () => root.classList.contains('touch') && !root.querySelector('#tools.sliding');
  /** Where the left pad may be taken: the lower left of the screen, or its own place. */
  const lower = (e) => e.clientX < innerWidth * .46 && e.clientY > innerHeight * .5;
  addEventListener('pointerdown', (e) => {
    if (e.target !== canvas || e.pointerType !== 'touch' || !e.isTrusted) return; const now = performance.now();
    if (!usable()) { show(); scene.set(e.pointerId, now); return; }
    const [lx, ly] = home(lift);
    if (lift.id === null && Math.hypot(e.clientX - lx, e.clientY - ly) < 66) { take(lift, e, lx, ly); begin(); set(lift, e.clientX - lx, e.clientY - ly); e.stopPropagation(); return; }
    // Two fingers that land together belong together: they move and zoom, wherever they are.
    const pair = [...scene.values()].some((t) => now - t < PAIR);
    if (go.id === null && !pair && lower(e)) { const [hx, hy] = home(go), x = clamp(e.clientX, 62, innerWidth - 62), y = clamp(e.clientY, 62, innerHeight - 62); take(go, e, x, y); go.el.style.translate = `${(x - hx).toFixed(1)}px ${(y - hy).toFixed(1)}px`; e.stopPropagation(); return; }
    if (go.id !== null && now - go.t < PAIR && go.far < 10) { const f = go.first; drop(go); scene.set(f.pointerId, go.t); canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: f.pointerId, pointerType: 'touch', isPrimary: f.isPrimary, button: 0, buttons: 1, clientX: f.clientX, clientY: f.clientY, bubbles: true, cancelable: true })); }
    scene.set(e.pointerId, now);
  }, { capture: true });
  addEventListener('pointermove', (e) => { for (const p of [go, lift]) if (p.id === e.pointerId) { const dx = e.clientX - p.cx, dy = e.clientY - p.cy; if (p === go) { const far = Math.hypot(e.clientX - p.first.clientX, e.clientY - p.first.clientY); if (p.far < 10 && far >= 10) begin(); p.far = Math.max(p.far, far); if (p.far < 10) { e.stopPropagation(); return; } } set(p, dx, dy); e.stopPropagation(); } }, { capture: true });
  const end = (e) => { scene.delete(e.pointerId); for (const p of [go, lift]) if (p.id === e.pointerId) { const tap = p === go && p.far < 10 && performance.now() - p.t < 500 && e.type === 'pointerup'; drop(p); e.stopPropagation(); if (tap) { begin(); ctx.tap(e); } } };
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end, { capture: true });
  const letGo = () => { drop(go); drop(lift); scene.clear(); }; for (const n of ['blur', 'resize']) addEventListener(n, letGo); document.addEventListener('visibilitychange', letGo);
  if (matchMedia('(pointer: coarse)').matches) show();
  return { letGo };
}
