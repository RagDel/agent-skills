// Owner: sound. The mixing desk: music | background loops and single sounds -> limiter -> speakers. Meters on all three.
export const RATE = 48000, FLOOR = -120;
const dB = (x) => (x > 1e-6 ? 20 * Math.log10(x) : FLOOR);
export const lin = (db) => Math.pow(10, db / 20);
/** Slider position (0 to 1) to loudness. NORMAL is the mix as it was made; the top of the slider is 6 dB louder, half of NORMAL is 12 dB quieter. */
export const NORMAL = 0.7, loud = (pos) => (pos / NORMAL) ** 2;

const limiter = (ac) => new DynamicsCompressorNode(ac, { threshold: -10, knee: 6, ratio: 20, attack: 0.002, release: 0.2 });
/** Browsers add a hidden boost to this node. Measure it with a quiet tone, so that it can be taken out again. */
export async function limiterBoost() {
  try {
    const ac = new OfflineAudioContext(1, RATE / 4, RATE), o = new OscillatorNode(ac, { frequency: 400 }), g = new GainNode(ac, { gain: 0.01 });
    o.connect(g).connect(limiter(ac)).connect(ac.destination); o.start(); const d = (await ac.startRendering()).getChannelData(0).subarray(RATE / 8);
    let s = 0; for (const v of d) s += v * v; const b = Math.sqrt(s / d.length) / (0.01 * Math.SQRT1_2); return b > 0.5 && b < 8 ? b : 1;
  } catch { return 1; }
}
/** Straight up to 0.7, then a round shoulder that never passes 0.85 (-1.4 dB). */
function shoulder() { const n = 8193, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.15 * Math.tanh((a - 0.7) / 0.15)); } return c; }

export function createMixer(ac, boost = 1) {
  const gain = (v = 1) => new GainNode(ac, { gain: v }), music = gain(), sounds = gain(), sum = gain(), out = gain();
  const beds = gain(), single = gain(), trim = gain(1 / boost); beds.connect(sounds); single.connect(sounds);
  music.connect(sum); sounds.connect(sum); sum.connect(limiter(ac)).connect(trim).connect(new WaveShaperNode(ac, { curve: shoulder() })).connect(out).connect(ac.destination);
  const watch = (node) => { const s = new ChannelSplitterNode(ac, { numberOfOutputs: 2 }), up = new GainNode(ac, { channelCount: 2, channelCountMode: 'explicit' }), a = [0, 1].map((i) => { const n = new AnalyserNode(ac, { fftSize: 32768 }); s.connect(n, i); return n; }), d = new Float32Array(32768); node.connect(up).connect(s);
    return () => { let e = 0, p = 0; for (const n of a) { n.getFloatTimeDomainData(d); for (let i = 0; i < d.length; i++) { const v = d[i]; e += v * v; if (v > p) p = v; else if (-v > p) p = -v; } } return { rms: +dB(Math.sqrt(e / d.length / 2)).toFixed(1), peak: +dB(p).toFixed(1) }; }; };
  const m = { music: watch(music), sounds: watch(sounds), master: watch(out) };
  return { trim, music, sounds, beds, single, out, meter: () => ({ music: m.music(), sounds: m.sounds(), master: m.master() }),
    /** Smooth way to a new level without a click; 0 ends at exact silence. */
    turn(node, to, seconds = 0.08, now = ac.currentTime) { const g = node.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + seconds); } };
}
