// Owner: page. A few small buttons, a volume slider over each of the two sound buttons, one hint, and the keys. The picture stays free. The look (page.css, icons.js, keys.js, pads.js) is neutral: redraw it in the style of the image.
// In an open world (WORLD > 0) W A S D, the arrows, E and Q fly, and touch screens get two thumb pads. In a diorama the arrows turn, E and Q move the view up and down, and S is the key of the SFX.
import * as THREE from 'three';
import { CAM, LIMITS, TARGET, WORLD } from '../core/layout.js';
import { showCursors } from './cursors.js';
import { createHighlight } from './highlight.js';
import { ICONS } from './icons.js';
import { createKeys } from './keys.js';
import { createStatus } from './status.js';
import { createPads } from './pads.js';
const START = new THREE.Vector3(0, CAM.y, CAM.z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** A slider hides itself this long after it was last used. */
const REST = 3000;

export function create(ctx) {
  if (ctx.query.get('ui') === '0') return null;
  showCursors(); const root = document.createElement('div'), coarse = matchMedia('(pointer: coarse)').matches; root.id = 'page'; root.classList.toggle('world', !!WORLD); root.classList.toggle('touch', coarse);
  const button = (id, name) => `<button type="button" id="${id}" aria-label="${name}">${ICONS[id]}<span class="tip" aria-hidden="true"></span></button>`;
  const volume = (id, name) => `<div class="knob" id="${id}-knob">${button(id, name)}<div class="slide" id="${id}-slide"><input type="range" id="${id}-level" min="0" max="100" step="1" aria-label="${name} volume" aria-orientation="vertical"></div></div>`;
  root.innerHTML = `<p id="hint">${WORLD ? (coarse ? 'Left pad flies, right pad goes up, down and turns. Drag to look around, tap anything.' : 'Drag to turn, scroll or W A S D to fly, click anything. C shows all controls.') : coarse ? 'Drag to turn, use two fingers to zoom and move, tap anything.' : 'Drag to turn, right-drag to move, scroll to zoom, click anything. C shows all controls.'}</p><div id="tools" role="group" aria-label="View and sound">${button('help', 'Controls')}${button('film', 'Play the film')}${button('first', 'First view')}${volume('music', 'Music')}${volume('sounds', 'SFX')}</div>`;
  const status = createStatus(ctx.pace); document.body.append(root);
  const el = (id) => root.querySelector('#' + id), hint = el('hint'), tools = el('tools'), first = el('first'), sound = ctx.parts.sound, view = () => window.__diorama;
  const tip = (b, text, key) => { b.querySelector('.tip').innerHTML = coarse ? text : `${text}<kbd>${key}</kbd>`; };
  tip(first, 'Back to the first view', 'R'); tip(el('help'), 'Controls', 'C'); tip(el('film'), 'Play the film', 'P'); el('film').hidden = !ctx.film || ctx.frozen;

  // Music and SFX: a click on the button switches off and back, like the keys M and S (in a world M and N, because S flies back), and shows its slider for a moment. The mouse over it and the keyboard focus show the slider too. At 0 the sound is off.
  const KINDS = { music: ['musicOn', 'musicLevel', 'setMusic', 'M'], sounds: ['soundsOn', 'soundsLevel', 'setSounds', WORLD ? 'N' : 'S'] }; for (const id of Object.keys(KINDS)) if (!sound?.has[id] || ctx.frozen) { el(id + '-knob').hidden = true; delete KINDS[id]; }
  const slides = {}; let shut = null;
  for (const id of Object.keys(KINDS)) {
    const knob = el(id + '-knob'), b = el(id), input = el(id + '-level'); let timer = 0, held = false, over = false;
    const isOpen = () => knob.classList.contains('open'), rest = () => { clearTimeout(timer); if (isOpen()) timer = setTimeout(() => { if (!held && !over && !knob.querySelector(':focus-visible')) show(false); }, REST); };
    const show = (on) => { if (on && shut !== show) { shut?.(false); shut = show; } knob.classList.toggle('open', on); tools.classList.toggle('sliding', !!root.querySelector('.knob.open')); rest(); };
    b.addEventListener('click', () => { toggle(id); show(true); }); knob.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) show(true); });
    knob.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !e.buttons) { over = true; show(true); } }); knob.addEventListener('pointerleave', () => { over = false; rest(); });
    input.addEventListener('input', () => { sound.setLevel(id, input.value / 100); rest(); });
    input.addEventListener('pointerdown', () => { held = true; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (!held) return; held = false; input.blur(); rest(); });
    knob.addEventListener('focusout', rest); knob.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { b.focus(); show(false); } });
    slides[id] = (pos) => { const v = Math.round(pos * 100); if (+input.value !== v) input.value = v; input.style.setProperty('--at', v + '%'); input.setAttribute('aria-valuetext', v ? v + ' %' : 'Off'); }; show(false);
  }
  function paint() {
    if (!sound) return; const s = sound.state(); for (const [id, [flag, level, , key]] of Object.entries(KINDS)) { el(id).dataset.look = s[flag] ? (sound.awake ? 'on' : 'waiting') : 'off'; el(id).setAttribute('aria-pressed', String(s[flag])); tip(el(id), id === 'music' ? 'Music' : 'SFX', `${key}: ${s[flag] ? 'off' : 'on'}`); slides[id](s[level]); }
  }
  // Before the first click or key nothing can sound yet, so a first click on a button, M, S or N starts the sound instead of turning it off.
  let heard = false, armed = false; for (const n of ['keydown', 'pointerdown']) addEventListener(n, (e) => { if (!e.repeat) armed = heard; }, { capture: true });
  function toggle(id) { const [flag, , set] = KINDS[id]; sound[set](armed ? !sound.state()[flag] : true); }
  if (sound) { sound.onChange(paint); paint(); }

  // Hint: until the first action.
  let done = false; const act = () => { if (done) return; done = true; hint.classList.remove('shown'); };
  const canvas = document.getElementById('scene'); for (const n of ['pointerdown', 'wheel']) canvas.addEventListener(n, () => { glide = null; soon = false; act(); }, { capture: true, passive: true });
  setTimeout(() => { if (!done) hint.classList.add('shown'); }, ctx.frozen ? 0 : 1300);
  let calm = 0; const stir = () => { tools.classList.remove('calm'); clearTimeout(calm); calm = setTimeout(() => tools.classList.add('calm'), 6000); }; for (const n of ['pointermove', 'pointerdown', 'keydown']) addEventListener(n, stir, { passive: true }); stir();

  // Camera: keys and the way back.
  const push = { az: 0, el: 0, zoom: 0 }, ball = new THREE.Spherical(), from = new THREE.Spherical(), home = new THREE.Spherical().setFromVector3(START.clone().sub(TARGET)), off = new THREE.Vector3(), at = new THREE.Vector3(); let glide = null, then = 0, soon = false, shown = 0, lift = 0, pads = null;
  const marks = createHighlight(ctx), keys = createKeys({ world: !!WORLD, film: !el('film').hidden, music: !!KINDS.music, sounds: !!KINDS.sounds }, () => root.classList.contains('touch'), ctx.pace, status);
  // Flying in a world, and up and down in a diorama, by the place of the keys on the keyboard, so every language works. thumbs: what the pads add.
  const FLY = WORLD ? { KeyW: [1, 0], KeyS: [-1, 0], KeyD: [0, 1], KeyA: [0, -1], ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1], KeyE: [0, 0, 1], KeyQ: [0, 0, -1] } : { KeyE: [0, 0, 1], KeyQ: [0, 0, -1] }, held = new Set(), thumbs = [0, 0, 0, 0];
  const steer = () => { const v = [...thumbs]; for (const c of held) FLY[c].forEach((x, i) => { v[i] += x; }); view()?.travel?.fly(...v.map((x) => clamp(x, -1, 1))); }, letGo = () => { marks.hide(); pads?.letGo(); if (held.size) { held.clear(); steer(); } }, still = () => { push.az = push.el = push.zoom = 0; glide = null; soon = false; };
  addEventListener('keyup', (e) => { if (e.code === 'KeyV') marks.hide(); if (held.delete(e.code)) steer(); }); addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
  if (WORLD && !ctx.frozen) pads = createPads(ctx, root, canvas, (...v) => { v.forEach((x, i) => { thumbs[i] = x; }); steer(); }, () => { still(); act(); stir(); });
  const moved = () => ctx.camera.position.distanceTo(START) > .05 || view().controls.target.distanceTo(TARGET) > .05;
  /** The film begins in the first view: from elsewhere the camera first goes back there. */
  function play() { if (el('film').hidden || ctx.film.on) return; act(); keys.hide(); document.activeElement?.blur(); if (moved()) { back(); if (glide !== null) { soon = true; return; } } ctx.film.start(); }
  ctx.events.on('reset-view', () => { if (soon) { soon = false; ctx.film.start(); } }); ctx.events.on('film', ({ on }) => { still(); letGo(); for (const e of [root, document.getElementById('status')]) e.classList.toggle('playing', on); });
  function back() { letGo(); still(); act(); if (ctx.reduced || ctx.frozen) return ctx.events.emit('reset-view'); from.setFromVector3(off.copy(ctx.camera.position).sub(view().controls.target)); from.theta = Math.atan2(Math.sin(from.theta), Math.cos(from.theta)); at.copy(view().controls.target); glide = 0; }
  first.addEventListener('click', back); el('help').addEventListener('click', () => { act(); keys.toggle(); }); el('film').addEventListener('click', play);
  const TURN = { ArrowLeft: ['az', -1], ArrowRight: ['az', 1], ArrowUp: ['el', -1], ArrowDown: ['el', 1], '+': ['zoom', -1], '=': ['zoom', -1], '-': ['zoom', 1], _: ['zoom', 1] };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return; const k = e.key, l = k.toLowerCase(); if ((TURN[k] || FLY[e.code]) && e.target.type === 'range' && !e.code.startsWith('Key')) return;
    if (FLY[e.code] && !(e.shiftKey && TURN[k])) { e.preventDefault(); if (e.repeat || ctx.frozen) return; still(); act(); held.add(e.code); steer(); return; }
    if (TURN[k]) { const [p, s] = TURN[k]; push[p] = clamp(push[p] + s * (p === 'zoom' ? 0.09 : 0.13), -0.42, 0.42); glide = null; soon = false; act(); e.preventDefault(); }
    else if (e.repeat) return; else if (e.code === 'KeyV') { act(); marks.show(); } else if (e.code === 'KeyC') { act(); keys.toggle(); } else if (e.code === 'KeyP') play(); else if (k === 'Escape') keys.hide(); else if (l === 'r') back(); else if (l === 'm' && KINDS.music) toggle('music'); else if (KINDS.sounds && l === (WORLD ? 'n' : 's')) toggle('sounds');
  });
  function move(now) {
    const dt = Math.min((now - then) / 1000, 0.05); then = now; const D = view(); if (!D || ctx.film?.on) return; const { controls } = D, cam = ctx.camera;
    if (glide !== null) {
      glide = Math.min(1, glide + dt / 1.3); const k = glide * glide * (3 - 2 * glide); controls.target.lerpVectors(at, TARGET, k);
      ball.set(from.radius + (home.radius - from.radius) * k, from.phi + (home.phi - from.phi) * k, from.theta + (home.theta - from.theta) * k); cam.position.setFromSpherical(ball).add(controls.target); cam.lookAt(controls.target); if (glide >= 1) { glide = null; ctx.events.emit('reset-view'); }
    } else if (Math.abs(push.az) + Math.abs(push.el) + Math.abs(push.zoom) > 0.0005) {
      const k = ctx.reduced ? 1 : 1 - Math.exp(-dt * 7); ball.setFromVector3(off.copy(cam.position).sub(controls.target)); ball.theta += push.az * k; ball.phi = clamp(ball.phi + push.el * k, controls.minPolarAngle, controls.maxPolarAngle); ball.radius = clamp(ball.radius * Math.exp(push.zoom * k), controls.minDistance, controls.maxDistance);
      for (const p in push) push[p] *= 1 - k; cam.position.setFromSpherical(ball).add(controls.target); cam.lookAt(controls.target);
    }
    // Q and E in a diorama; main.js keeps the view inside the limits of panning.
    if (!WORLD) { lift += (held.has('KeyE') - held.has('KeyQ') - lift) * (ctx.reduced ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(lift) < .004) lift = 0; const y = lift * dt * LIMITS.roam[1] * .8; cam.position.y += y; controls.target.y += y; }
    const away = cam.position.distanceTo(START) > 0.7 || controls.target.distanceTo(TARGET) > 0.35; if (away !== first.classList.contains('shown')) first.classList.toggle('shown', away);
  }
  return { marks, update: () => { const now = performance.now(), dt = (now - shown) / 1000; shown = now; heard = !!sound?.awake; /* before a click, which wakes it */ move(now); marks.update(dt); status.update(now); } };
}
