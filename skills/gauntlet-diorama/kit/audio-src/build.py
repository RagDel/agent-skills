"""Owner: sound. Makes every sound file and app/audio/bank.js.  Usage: python audio-src/build.py [music] [ambience] [effects]   (nothing = all)
You write, for this image: ambience.py with LOOPS = {'wind': (function, '128k')}; each function returns a circular stereo array (2, n).
effects.py with make() -> {'clip-name': [take, take, ...]}, mono arrays. music.py with compose() -> circular stereo array; leave music.py out for a diorama without music.
Loops carry half a second of themselves before and after, so the padding of MP3 never touches the seam."""
import sys, json, pathlib, numpy as np
sys.stdout.reconfigure(encoding='utf-8')
from dsp import *
import importlib.util
have = lambda m: importlib.util.find_spec(m) is not None
here = pathlib.Path(__file__).resolve().parent; out = here.parent / 'app/assets/audio'; out.mkdir(parents=True, exist_ok=True); info = here / 'bank.json'; bank = json.loads(info.read_text()) if info.exists() else {'loops': {}, 'clips': {}}
want = set(sys.argv[1:]) or {'music', 'ambience', 'effects'}; PAD = .5
def loop(name, x, loud, rate):
    x = x / max(np.abs(x).max(), 1e-12) * .5; x = x * db(loud - lufs(x)); tp = true_peak(x)
    if tp > -2.5: print('  softened', name, round(tp, 1)); lim = db(-3.0); k = np.abs(x).max(0); g = np.minimum(1, lim / np.maximum(k, 1e-9)); w = int(.004 * SR); g = np.array(g); m = np.lib.stride_tricks.sliding_window_view(np.concatenate([g[-w:], g, g[:w]]), 2 * w + 1).min(1); ker = np.hanning(2 * w + 3)[1:-1]; ker /= ker.sum(); K = np.zeros(len(m)); K[:len(ker)] = ker; m = np.roll(np.fft.irfft(np.fft.rfft(m) * np.fft.rfft(K), len(m)), -w); x = x * np.minimum(m, 1)
    p = int(PAD * SR); write(out / f'{name}.mp3', np.concatenate([x[:, -p:], x, x[:, :p]], 1), rate); bank['loops'][name] = {'start': PAD, 'length': x.shape[1] / SR, 'lufs': round(lufs(x), 2)}; print(name, x.shape[1] / SR, 's', round(lufs(x), 1), 'LUFS, true peak', round(true_peak(x), 1), round((out / f'{name}.mp3').stat().st_size / 1e6, 2), 'MB')
if 'ambience' in want and have('ambience'):
    import ambience
    for n, (make, rate) in ambience.LOOPS.items(): loop(n, make(), -20, rate)
if 'music' in want and have('music'):
    import music
    loop('music', music.compose(), -20, '128k')
if 'effects' in want and have('effects'):
    import effects
    # One file for all single sounds. The click at 0.1 s tells the page how much silence the decoder added.
    x, clips, at = [np.zeros(int(.1 * SR)), np.array([.9]), np.zeros(int(.2 * SR) - 1)], {}, .3
    for name, takes in effects.make().items():
        clips[name] = []
        for s in takes: clips[name].append([round(at, 6), round(len(s) / SR, 4)]); gap = int(.12 * SR); x += [s, np.zeros(gap)]; at += (len(s) + gap) / SR
        print(name, [(round(loudest(s), 1), round(20 * np.log10(np.abs(s).max()), 1)) for s in takes])
    write(out / 'effects.mp3', np.concatenate(x), '96k'); bank['clips'] = clips; bank['marker'] = .1; print('effects', round(at, 1), 's', round((out / 'effects.mp3').stat().st_size / 1e6, 2), 'MB')
info.write_text(json.dumps(bank)); files = list(bank['loops']) + (['effects'] if bank['clips'] else [])
urls = ''.join(f"  '{n}': new URL('../assets/audio/{n}.mp3', import.meta.url).href,\n" for n in files)
(here.parent / 'app/audio/bank.js').write_text('// Made by audio-src/build.py. Do not edit by hand.\nexport const FILES = {\n' + urls + '};\nexport const BANK = ' + json.dumps({'marker': .1, **bank}) + ';\n')
