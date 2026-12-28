"""Owner: sound. Only with earshot: hands the sounds that earshot made to effects.py and ambience.py. They stay in audio-src/parts, so build.py runs without earshot.
Made with:  earshot make --spec audio-src/parts.json -o audio-src/parts"""
import json, pathlib, re
from dsp import *
HERE = pathlib.Path(__file__).resolve().parent / 'parts'
def files(name):
    """The takes of the last call. manifest.json names them; older files in the folder do not count."""
    f = [HERE / s['file'] for s in json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))['sounds'] if re.fullmatch(re.escape(name) + r'(_\d+)?', s['name'])]
    if not f: raise FileNotFoundError(f'no part "{name}" in {HERE}')
    return f
def slow(x, semi):
    """As on a tape: minus is lower, slower and bigger."""
    if not semi: return x
    q = 2 ** (semi / 12); x = shape(x, lambda f: 1 - sm(SR / 2 / q * .9, SR / 2 / q, f)) if q > 1 else x
    i = np.arange(int((len(x) - 1) / q)) * q; j = i.astype(int); w = i - j; return x[j] * (1 - w) + x[j + 1] * w
def level(xs, loud=-18):
    """Makes the takes of one sound as loud as each other. If a hard hit would clip, all of them get quieter: cues.js makes up for it. Use it again after mixing in layers."""
    xs = [x * db(loud - loudest(x)) for x in (ends(x, .002, min(.05, len(x) / SR / 4)) for x in xs)]; k = min(1, .85 / max(np.abs(x).max() for x in xs)); return [x * k for x in xs]
def takes(name, semi=0, hit=None, fall=None, loud=-18):
    """All takes of a single sound, mono, for effects.py. hit: the loudest moment comes at most this many seconds after the start, and what lies before is cut. fall: seconds after which it has died away."""
    out = []
    for f in files(name):
        x = slow(read(f, 1)[0], semi)
        if hit is not None: w = int(.005 * SR); p = int(np.argmax(np.convolve(x ** 2, np.ones(w), 'same'))); x = x[max(0, p - int(hit * SR)):]
        x = x[max(0, int(np.argmax(np.abs(x) > .015 * np.abs(x).max())) - int(.005 * SR)):]  # no quiet lead: a sound starts with its event
        if fall: x = x[:int(fall * SR)]; x = x * (1 - sm(fall * .35, fall, np.arange(len(x)) / SR))
        out.append(x)
    return level(out, loud)
def bed(name, keep=1.0, seconds=1.5):
    """A loop that was asked for as "a seamless loop of N seconds", as the closed stereo circle that ambience.py returns. keep: the share of its slow ups and downs that is left, 0 to 1."""
    x = read(files(name)[0])
    if keep == 1: return x
    n = x.shape[-1]; p = (shape(x, lambda f: f > 60) ** 2).sum(0); t = np.minimum(np.arange(n), n - np.arange(n)) / SR; w = np.exp(-.5 * (t / (seconds / 2)) ** 2); w /= w.sum()
    e = 10 * np.log10(np.maximum(np.fft.irfft(np.fft.rfft(p) * np.fft.rfft(w), n), 1e-12)); return x * db((keep - 1) * (e - e.mean()))
