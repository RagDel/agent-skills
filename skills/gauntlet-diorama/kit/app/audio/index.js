// Owner: sound. Loads the sounds after the first pictures, starts them with the first click, follows the events of the animation and the place of the camera.
import * as THREE from 'three';
import { TARGET } from '../core/layout.js';
import { BANK, FILES } from './bank.js';
import { BEDS, CUES, MAX_VOICES, nextGap, semitones } from './cues.js';
import { RATE, FLOOR, NORMAL, createMixer, limiterBoost, lin, loud } from './mixer.js';
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
/** Where the sliders stand on the first visit: the SFX at half of the music. */
const START = { music: NORMAL, sounds: 'music' in FILES ? NORMAL / 2 : NORMAL };
/** Remembers the two sliders: [position now, position to come back to after switching off]. */
const memory = { get(k) { try { const v = JSON.parse(localStorage.getItem('__SLUG__.' + k)); if (v?.length === 2 && v.every((x) => x >= 0 && x <= 1)) return v; } catch { /* private window */ } return [START[k], START[k]]; }, set(k, v) { try { localStorage.setItem('__SLUG__.' + k, JSON.stringify(v)); } catch { /* private window */ } } };

export function create(ctx) {
  const S = { music: 0, sounds: 0, started: false, frames: 0, boost: 1, error: null };
  const buffers = {}, loops = {}, voices = new Set(), played = {}, thinned = {}, ready = {}, own = {}, last = {}, listeners = new Set();
  let ac = null, mix = null, shift = 0, touched = -1; const v = new THREE.Vector3(), e = new THREE.Vector3();
  const saved = { music: memory.get('music'), sounds: memory.get('sounds') }; S.music = saved.music[0]; S.sounds = saved.sounds[0];
  const changed = () => listeners.forEach((f) => f()), alive = () => ac && ac.state === 'running';

  // Loading. Nothing here holds up the picture: it begins after the first frames, and decoding runs beside the page.
  async function load() {
    const dec = new OfflineAudioContext(2, 1, RATE); limiterBoost().then((b) => { S.boost = b; if (mix) mix.trim.gain.value = 1 / b; });
    for (const [name, url] of Object.entries(FILES)) try {
      const r = await fetch(url); if (!r.ok) throw new Error(r.status); const b = await dec.decodeAudioData(await r.arrayBuffer()); seal(b, BANK.loops[name]); buffers[name] = b;
      if (name === 'effects') { const d = b.getChannelData(0); let k = 0; for (let i = 1; i < RATE * 0.25; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i; shift = k / b.sampleRate - BANK.marker; } else startLoop(name);
    } catch (x) { S.error = `${name}: ${x.message}`; console.warn('sound', S.error); }
  }
  /** The file goes on a little before and after the loop. Slide the last 30 ms into what stands before the start, so the join is exact. */
  function seal(b, L) { if (!L) return; const K = Math.round(b.sampleRate * 0.03), a = Math.round(L.start * b.sampleRate), z = a + Math.round(L.length * b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) { const x = b.getChannelData(c); for (let i = 1; i <= K; i++) { const w = i / K; x[z - K + i - 1] = x[z - K + i - 1] * (1 - w) + x[a - K + i - 1] * w; } } }
  function startLoop(name) {
    if (!mix || !buffers[name] || loops[name]) return; const L = BANK.loops[name], g = new GainNode(ac, { gain: 0 }), src = new AudioBufferSourceNode(ac, { buffer: buffers[name], loop: true, loopStart: L.start, loopEnd: L.start + L.length }), at = ac.currentTime + 0.05, from = name === 'music' ? 0 : Math.random() * L.length;
    const near = new GainNode(ac, { gain: nearness(name) }); src.connect(g).connect(near).connect(name === 'music' ? mix.music : mix.beds); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(lin(BEDS[name].db), at + BEDS[name].fade); src.start(at, L.start + from);
    const l = loops[name] = { src, near, at, from, length: L.length, playing: true }; src.onended = () => { l.playing = false; };
  }
  /** Browsers allow sound only after a click, a tap or a key. */
  function wake() {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (!ac) {
      ac = new AudioContext({ sampleRate: RATE, latencyHint: 'interactive' }); mix = createMixer(ac, S.boost); mix.music.gain.value = loud(S.music); mix.sounds.gain.value = loud(S.sounds); ac.onstatechange = changed;
      for (const n of Object.keys(buffers)) if (n !== 'effects') startLoop(n);
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().then(() => { S.started = true; changed(); }, () => {}); else if (!S.started) { S.started = true; changed(); }
  }

  /** How strongly a background loop is heard from where the camera is, 0 to 1. Set by near(ctx) in cues.js. */
  const nearness = (name) => BEDS[name].near?.(ctx) ?? 1;
  function play(name, d = {}, asPart = false) {
    const c = CUES[name], b = buffers.effects; if (!c || !b || !mix || !S.sounds || document.hidden || ac.state === 'interrupted') return;
    const t = ac.currentTime, direct = asPart || performance.now() - touched < 8, mine = [...voices].filter((q) => q.name === name);
    if (!alive() && !direct) return;
    if (!direct && (t < (ready[name] ?? 0) || (c.own && t < (own[name + d.id] ?? 0)) || mine.length >= c.max || voices.size >= MAX_VOICES - 4)) { thinned[name] = (thinned[name] ?? 0) + 1; return; }
    if (mine.length >= c.max) stop(mine[0]); if (voices.size >= MAX_VOICES) stop(voices.values().next().value);
    ready[name] = t + nextGap(c); if (c.own) own[name + d.id] = t + c.own;
    const clip = typeof c.clip === 'function' ? c.clip(d) : c.clip ?? name, takes = BANK.clips[clip]; let k = Math.floor(Math.random() * takes.length); if (takes.length > 1 && k === last[clip]) k = (k + 1) % takes.length; last[clip] = k;
    // Where it is: left or right on the screen, near or far.
    const p = d.x === undefined ? e.copy(TARGET) : e.set(d.x, d.y ?? 0, d.z ?? 0), dist = Math.max(6, p.distanceTo(ctx.camera.position)); v.copy(p).applyMatrix4(ctx.camera.matrixWorldInverse); const behind = v.z > 0; v.applyMatrix4(ctx.camera.projectionMatrix);
    const pan = behind ? 0 : Math.min(0.8, Math.max(-0.8, v.x * 0.7)), level = lin((typeof c.db === 'function' ? c.db(d) : c.db) + (Math.random() * 3 - 1.5)) * (0.5 + 0.5 * Math.min(1, d.strength ?? 1)) * Math.min(1.35, Math.pow(30 / dist, 0.5));
    const cut = c.cut?.(d, ctx) ?? 20000, rate = semitones(c.semi ?? 0) * (c.rate?.(d) ?? 1);
    const src = new AudioBufferSourceNode(ac, { buffer: b, playbackRate: rate }), lp = new BiquadFilterNode(ac, { type: 'lowpass', frequency: cut, Q: 0.4 }), g = new GainNode(ac, { gain: level }), pn = new StereoPannerNode(ac, { pan });
    src.connect(lp).connect(g).connect(pn).connect(mix.single); const o = { name, src, g }; voices.add(o); src.onended = () => { voices.delete(o); pn.disconnect(); };
    src.start(t, takes[k][0] + shift, takes[k][1]); if (!asPart) played[name] = (played[name] ?? 0) + 1;
    if (c.also && !asPart) for (const n of c.also) play(n, d, true);
  }
  function stop(o) { voices.delete(o); const t = ac.currentTime; o.g.gain.setTargetAtTime(0, t, 0.02); o.src.stop(t + 0.12); }

  /** kind: 'music' or 'sounds'. pos: 0 (silent) to 1. */
  function setLevel(kind, pos, seconds) {
    S[kind] = Math.min(1, Math.max(0, +pos || 0)); saved[kind] = [S[kind], S[kind] || saved[kind][1] || START[kind]]; memory.set(kind, saved[kind]); if (mix) mix.turn(mix[kind], loud(S[kind]), seconds);
    if (kind === 'sounds' && !S.sounds) voices.forEach((o) => o.src.stop(ac.currentTime + 0.4)); changed();
  }
  const turn = (kind, on) => setLevel(kind, on ? saved[kind][1] || START[kind] : 0, on ? 0.6 : 0.35);

  if (!ctx.frozen) {
    ctx.events.on('touch', () => { touched = performance.now(); });
    for (const name of Object.keys(CUES)) ctx.events.on(name, (d) => play(name, d));
    for (const g of GESTURES) addEventListener(g, wake, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (S.started) ac.resume(); });
  }
  return {
    /** Which buttons the page shows. */
    has: { music: 'music' in FILES, sounds: Object.keys(FILES).some((n) => n !== 'music') },
    update() { if (ctx.frozen) return; if (++S.frames === 4) setTimeout(load, 0); if (alive() && S.frames % 6 === 0) for (const [n, l] of Object.entries(loops)) if (BEDS[n].near) l.near.gain.setTargetAtTime(nearness(n), ac.currentTime, 0.25); },
    /** The sliders. */
    setLevel: (kind, pos) => setLevel(kind, pos),
    /** Off, and back to where the slider was. */
    setMusic: (on) => turn('music', on), setSounds: (on) => turn('sounds', on),
    onChange(f) { listeners.add(f); return () => listeners.delete(f); },
    /** True from the first click on. Before it the buttons show a choice, not a sound. */
    get awake() { return !!ac && S.started; },
    state: () => ({ context: ac ? ac.state : ctx.frozen ? 'off' : 'waiting', musicOn: S.music > 0, soundsOn: S.sounds > 0, musicLevel: S.music, soundsLevel: S.sounds, musicTime: loops.music && ac.currentTime > loops.music.at ? (ac.currentTime - loops.music.at) % loops.music.length : 0, voices: voices.size, played: { ...played }, thinned: { ...thinned }, error: S.error,
      loops: Object.entries(loops).map(([name, l]) => ({ name, playing: l.playing && ac.state === 'running', length: l.length, loopStart: l.src.loopStart, loopEnd: l.src.loopEnd })) }),
    meter: () => (mix ? mix.meter() : Object.fromEntries(['music', 'sounds', 'master'].map((k) => [k, { rms: FLOOR, peak: FLOOR }]))),
    /** For tests only. */
    get inside() { return { ac, mix, buffers, bank: BANK, cues: CUES, shift, boost: S.boost }; },
  };
}
