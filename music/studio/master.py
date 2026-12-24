"""The last room: how loud a track is, how its bass, middle and top stand to each other, and the file that comes out.

Loudness is measured the way broadcasters do it (ITU-R BS.1770, EBU R 128), in LUFS. The balance is held against `CALM` or `GROOVE`: how loud each
octave is in music of this kind. The numbers are the middle between the music of the trailer and what 46 calm clips and 31 with a beat from the Free Music
Archive measure (those that listeners like); the two agree within 1.5 dB. `SPREAD` is how far nine out of ten of these clips stray from it: people like
dark music, and hardly any with more between 200 and 700 Hz.
"""
import subprocess

import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import fftconvolve, resample_poly, sosfilt

from .dsp import F, SR, band, db, soft
from .rooms import squash

BANDS = 1000 * 2 ** (np.arange(-15, 13) / 3)  # 31 Hz to 16 kHz in thirds of an octave
_oct = np.array([31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000])
# dB of each octave against the whole.
CALM = dict(zip(_oct.astype(int), (-24.0, -10.3, -8.3, -5.9, -5.8, -10.8, -17.4, -22.6, -29.4, -41.0)))
GROOVE = dict(zip(_oct.astype(int), (-15.3, -5.0, -7.8, -8.4, -9.0, -11.3, -16.5, -19.8, -21.0, -29.0)))
SPREAD = {"calm": ((30, 22, 10, 7, 8, 6.5, 7, 14, 21, 27), (18, 8, 5, 3.5, 3.8, 5, 6.5, 8, 11, 18)), "groove": ((20, 10, 7, 5.5, 7.5, 7, 7, 11, 17, 22), (7, 4, 4, 5, 5, 4, 6, 5, 6, 9))}


def reference(kind="calm"):
    """The balance to aim for, in dB for every band of BANDS."""
    c = GROOVE if kind == "groove" else CALM
    y = np.interp(np.log2(BANDS), np.log2(_oct), list(c.values()))
    return y - 10 * np.log10(np.sum(10 ** (y / 10)))


def _kweight():
    a = []
    K, Q, V = np.tan(np.pi * 1681.974450955533 / SR), 0.7071752369554196, 10 ** (3.999843853973347 / 20)
    B, d = V ** 0.4996667741545416, 1 + K / Q + K * K
    a.append([(V + B * K / Q + K * K) / d, 2 * (K * K - V) / d, (V - B * K / Q + K * K) / d, 1, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d])
    K, Q = np.tan(np.pi * 38.13547087602444 / SR), 0.5003270373238773
    d = 1 + K / Q + K * K
    a.append([1, -2, 1, 1, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d])
    return np.array(a)


KW = _kweight()


def blocks(x, seconds=0.4, hop=0.1):
    """Loudness of every short stretch, in LUFS."""
    y = np.cumsum(np.pad((sosfilt(KW, np.atleast_2d(x).astype(float)) ** 2).sum(0), (1, 0)))
    if len(np.atleast_2d(x)) == 1:
        y = y * 2
    w, h = int(seconds * SR), int(hop * SR)
    i = np.arange(0, max(1, len(y) - w), h)
    return -0.691 + 10 * np.log10((y[np.minimum(i + w, len(y) - 1)] - y[i]) / w + 1e-12)


def loudness(x):
    """Integrated loudness in LUFS: quiet stretches do not count."""
    b = blocks(x)
    b = b[b > -70]
    if not len(b):
        return -120.0
    mean = lambda q: 10 * np.log10(np.mean(10 ** (q / 10)))
    return float(mean(b[b > mean(b) - 10]))


def span(x):
    """How much the loudness changes over a track, in LU."""
    b = blocks(x, 3.0, 1.0)
    b = b[b > -70]
    b = b[b > 10 * np.log10(np.mean(10 ** (b / 10))) - 20] if len(b) else b
    return float(np.percentile(b, 95) - np.percentile(b, 10)) if len(b) > 3 else 0.0


def peak(x):
    """The highest point in dB, between the samples too."""
    return float(20 * np.log10(max(np.abs(resample_poly(c, 4, 1)).max() for c in np.atleast_2d(x)) + 1e-12))


def balance(x, per=8192):
    """How loud each band is against the whole, in dB, over the stretches that are not nearly silent."""
    m = np.atleast_2d(x)
    k = m.shape[1] // per
    if not k:
        return np.full(len(BANDS), -60.0)
    w = np.hanning(per)
    P = sum((np.abs(np.fft.rfft(c[:k * per].reshape(k, per) * w)) ** 2) for c in m)
    e = P.sum(1)
    P = P[e > e.max() * 1e-4].mean(0)
    f = np.arange(len(P)) * SR / per
    E = np.array([P[(f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))].sum() for c in BANDS]) + 1e-12
    return 10 * np.log10(E / E.sum())


def octaves(b):
    """Thirds of an octave added up to octaves: the ten numbers to read."""
    p = 10 ** (np.asarray(b) / 10)
    return np.array([10 * np.log10(sum(p[i] for i, c in enumerate(BANDS) if o / 2 ** 0.5 <= c * 1.0001 < o * 2 ** 0.5) + 1e-12) for o in _oct])


def lean(x, kind, most=3.0, half=0.6):
    """Lean the balance a little towards the reference, never more than `most` dB. Says what it did: a composer should mend larger faults in the score."""
    d = np.clip(half * (reference(kind) - balance(x)), -most, most)
    d[BANDS < 40] = min(0, d[BANDS < 40].mean())
    d = np.convolve(np.pad(d, 2, "edge"), np.array([1, 2, 3, 2, 1]) / 9, "valid")
    L = 4096
    f = np.arange(L // 2 + 1) * SR / L
    h = np.fft.irfft(db(np.interp(np.log2(np.maximum(f, 20)), np.log2(BANDS), d)), L)
    h = np.roll(h, L // 2) * np.hanning(L)
    return np.array([fftconvolve(c, h)[L // 2:L // 2 + len(c)] for c in x], F), d


def limit(x, ceiling, step=48, look=5, back=0.16):
    """Hold the peaks under the ceiling, between the samples too. It looks ahead and lets go slowly, so the wave itself is never bent."""
    n = -(-x.shape[1] // step)
    p = np.max([np.abs(resample_poly(np.pad(c, (0, n * step - len(c))), 4, 1)).reshape(n, step * 4).max(1) for c in x], 0)
    g, k, v = np.minimum(1, ceiling / np.maximum(p, 1e-9)), 1 - np.exp(-step / SR / back), 1.0
    if g.min() >= 1:
        return x, g
    g = minimum_filter1d(g, 2 * look + 3)
    for i, want in enumerate(g):
        v = want if want < v else v + (want - v) * k
        g[i] = v
    w = np.hanning(2 * look + 3)[1:-1]
    g = np.convolve(np.pad(g, look, "edge"), w / w.sum(), "valid")
    return x * np.interp(np.arange(x.shape[1]), np.arange(n) * step + step / 2, g).astype(F), g


def finish(x, lufs=-20.0, kind="calm", top=-2.0, say=print):
    """From the mix to the master: no rumble, bass in the middle, balance, loudness, peaks."""
    x = band(x, 27, None)
    side = band(0.5 * (x[0] - x[1]), 130, None, 2)
    mid = 0.5 * (x[0] + x[1])
    x = np.array([mid + side, mid - side], F)
    x, moved = lean(x, kind)
    x = x * F(db(lufs - loudness(x)))
    x, eased = squash(x, lufs + 1, 1.6 if kind == "calm" else 1.4, 0.06, 0.9, 8.0)  # so that quiet bars are still heard beside a street
    held = np.ones(1)
    for _ in range(3):
        x = x * F(db(lufs - loudness(x)))
        x, g = limit(x, float(db(top)))
        held = g if g.min() < held.min() else held
    say(f"master: leaned {moved.min():+.1f} to {moved.max():+.1f} dB towards the reference, loud bars eased by {-eased.min():.1f} dB, peaks held back by {-20 * np.log10(held.min()) + 0.0:.1f} dB at most")
    return x, moved, float(-20 * np.log10(held.min()))


def trim(x, floor=-66.0, more=0.4):
    """Cut the end where nothing is heard any more."""
    e = np.abs(x).max(0) > db(floor)
    n = min(x.shape[1], x.shape[1] - int(e[::-1].argmax()) + int(more * SR))
    return x[:, :n] * soft(n, 0.001, more)


def mp3(x, path, title="", quality=5):
    """The file for the game. Quality 5 is about 100 to 130 kbit/s, and less where there is little to hear."""
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libmp3lame", "-q:a", str(quality), "-compression_level", "0", "-metadata", f"title={title}", "-map_metadata:s", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", str(path)],
                   input=np.asarray(x, "<f4").T.tobytes(), check=True)


def load(path):
    """Read any sound file as the game's browser would."""
    d = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(d, "<f4").reshape(-1, 2).T.astype(F)


def wav(path, x):
    """24 bit, for listening outside the game."""
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(path)], input=np.asarray(x, "<f4").T.tobytes(), check=True)
