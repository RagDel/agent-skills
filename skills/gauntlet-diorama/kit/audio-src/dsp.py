"""Owner: sound. Shared signal tools. Everything that loops is built on a circle, so the end already meets the beginning."""
import numpy as np, subprocess, imageio_ffmpeg
SR = 48000
db = lambda x: 10 ** (np.asarray(x) / 20)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

def shape(x, gain, pad=0):
    """Filter by a gain curve over frequency. Circular when pad is 0; pad>0 gives room for the tail of a single sound."""
    n = x.shape[-1] + pad; f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, n) * gain(f), n)[..., :x.shape[-1]]

def band(lo, hi, w=0.35):
    """Smooth band pass, edges w octaves wide."""
    def g(f):
        l = np.log2(np.maximum(f, 1e-3)); return sm(np.log2(lo) - w, np.log2(lo) + w, l) * (1 - sm(np.log2(hi) - w, np.log2(hi) + w, l))
    return g
def bell(fc, width):
    return lambda f: np.exp(-0.5 * (np.log2(np.maximum(f, 1e-3) / fc) / width) ** 2)
def tilt(per_oct, f0=500.0, floor=25.0):
    return lambda f: db(per_oct * np.log2(np.maximum(f, floor) / f0)) * (f > 18)

def circ(n, pts):
    """Closed smooth curve through (position 0..1, value) points."""
    p = sorted(pts); x = np.array([a for a, _ in p]); y = np.array([b for _, b in p], float); k = len(x)
    X = np.concatenate([x - 1, x, x + 1]); Y = np.tile(y, 3); q = np.arange(n) / n; i = np.searchsorted(X, q, 'right') - 1
    t = (q - X[i]) / (X[i + 1] - X[i]); t = t * t * (3 - 2 * t); return Y[i] * (1 - t) + Y[i + 1] * t
def wander(n, r, steps, lo=0.0, hi=1.0):
    """Slow closed random curve with about `steps` turns."""
    return circ(n, [((i + r.uniform(-.3, .3)) / steps % 1, r.uniform(lo, hi)) for i in range(steps)])
def put(buf, sig, at):
    """Adds sig into the circular buffer at sample `at`."""
    n = buf.shape[-1]; at = int(at) % n; m = sig.shape[-1]; i = (at + np.arange(m)) % n
    if m > n: raise ValueError('longer than the loop')
    buf[..., i] += sig

def ends(x, a=0.002, b=0.03):
    n = x.shape[-1]; k = max(2, int(a * SR)); m = max(2, int(b * SR)); w = np.ones(n); w[:k] = sm(0, 1, np.arange(k) / k); w[-m:] *= 1 - sm(0, 1, np.arange(m) / (m - 1)); return x * w

def _k(f):
    f = np.maximum(f, 1e-3); z = np.exp(-2j * np.pi * f / SR)
    h1 = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z * z) / (1 - 1.69065929318241 * z + 0.73248077421585 * z * z)
    h2 = (1 - 2 * z + z * z) / (1 - 1.99004745483398 * z + 0.99007225036621 * z * z); return np.abs(h1 * h2)
def blocks(x, size=.4, hop=.1):
    x = np.atleast_2d(x); y = shape(x, _k) if x.shape[-1] > 4800 else shape(np.pad(x, ((0, 0), (0, 4800))), _k); e = np.concatenate([[0], np.cumsum((y ** 2).sum(0))]); n = int(size * SR); s = np.arange(0, max(1, y.shape[-1] - n + 1), int(hop * SR)); f = np.minimum(s + n, y.shape[-1])
    return (e[f] - e[s]) / n
lk = lambda p: -0.691 + 10 * np.log10(np.maximum(p, 1e-14))
def lufs(x):
    """Integrated loudness after ITU-R BS.1770-4. A mono sound counts as heard from two speakers' phantom centre at unity in one channel."""
    p = blocks(x); q = p[lk(p) > -70]
    if not len(q): return -99.0
    q = q[lk(q) > lk(q.mean()) - 10]; return float(lk(q.mean()))
def loudest(x): return float(lk(blocks(x).max()))
def true_peak(x):
    x = np.atleast_2d(x); best = 0.0
    for c in x:
        for i in range(0, len(c), 1 << 17):
            s = c[max(0, i - 256): i + (1 << 17) + 256]; X = np.fft.rfft(s); best = max(best, np.abs(np.fft.irfft(X, len(s) * 4) * 4)[1024 if i else 0:-1024 or None].max(initial=0))
    return float(20 * np.log10(best + 1e-9))

def room(seconds, seed, lo=2.2, hi=0.45, pre=0.03):
    """Impulse response of a room: early echoes and a tail whose high notes die first. Stereo."""
    r = np.random.default_rng(seed); n = int(seconds * SR); t = np.arange(n) / SR; out = np.zeros((2, n))
    for c in range(2):
        w = r.standard_normal(n)
        for fc in 62.5 * 2.0 ** np.arange(0, 8.5, .5):
            rt = lo * (hi / lo) ** sm(np.log2(200), np.log2(9000), np.log2(fc)); out[c] += shape(w, bell(fc, .28)) * np.exp(-6.9 * t / rt)
        out[c] *= sm(pre, pre + .05, t)
        for _ in range(9):
            p = int(r.uniform(.012, .085) * SR); out[c, p] += r.choice([-1, 1]) * r.uniform(2, 5) * np.exp(-p / SR * 14)
    return out / np.sqrt((out ** 2).sum(1).mean())
def wet(x, ir):
    """Circular convolution: the tail of the end rings into the beginning."""
    n = x.shape[-1]; return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)

def write(path, x, rate='128k'):
    x = np.atleast_2d(x); assert np.abs(x).max() < 1, 'clips'; codec = ['-c:a', 'libmp3lame', '-b:a', rate, '-compression_level', '0'] if str(path).endswith('.mp3') else ['-c:a', 'pcm_s16le']
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(len(x)), '-i', '-', *codec, '-map_metadata', '-1', str(path)], input=x.T.astype('<f4').tobytes(), check=True)
def read(path, ch=2):
    o = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', str(path), '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-'], capture_output=True, check=True).stdout; return np.frombuffer(o, '<f4').reshape(-1, ch).T.astype(float)
