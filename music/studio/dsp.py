"""The workbench: pitch, time, chance, filters, and a fast way to add up dying sines. Everything else is made of these.

Sound is float32, mono (n,) or stereo (2, n), 44100 samples a second. Chance always comes from `dice("some name", 3)`, never from a
global generator, so the same score gives the same file, and a change in one part leaves the others alone.
"""
import zlib
from functools import lru_cache

import numpy as np
from scipy import fft
from scipy.signal import butter, oaconvolve, sosfilt

SR = 44100
F = np.float32
TAU = 2 * np.pi


def hz(m):
    """Pitch of a note by its number. 60 is the C in the middle, 69 the A of 440."""
    return 440 * 2 ** ((np.asarray(m, float) - 69) / 12) if np.ndim(m) else 440 * 2 ** ((m - 69) / 12)


def db(v):
    return 10 ** (np.asarray(v, float) / 20) if np.ndim(v) else 10 ** (v / 20)


def level(x):
    """Plain loudness of a sound in dB: the root of the mean square."""
    return 10 * np.log10(np.mean(np.square(x, dtype=float)) + 1e-20)


def dice(*name):
    """Repeatable chance, a generator of its own for every name."""
    return np.random.default_rng(zlib.crc32(repr(name).encode()))


def clock(seconds):
    return np.arange(int(seconds * SR)) / SR


def soft(n, a, r):
    """1 with rounded ends, `a` seconds in and `r` seconds out."""
    e, a, r = np.ones(n, F), min(n, max(2, int(a * SR))), min(n, max(2, int(r * SR)))
    e[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    e[n - r:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(1, r + 1) / r)
    return e


def curve(n, points, bend=1.0):
    """A line through (second, value) points, one value a sample. `bend` above 1 keeps it low for longer."""
    t, v = np.array(points, float).T
    y = np.interp(np.arange(n) / SR, t, v)
    return y if bend == 1 else v.min() + np.ptp(v) * ((y - v.min()) / (np.ptp(v) or 1)) ** bend


def drift(n, rate, r):
    """A slow aimless line around 0 with a spread of 1, about `rate` turns a second. For everything a hand or an old machine does."""
    if rate < 20 and n > 4000:  # slow enough to know it every 64 samples
        few = _drift(n // 64 + 2, rate * 64, r)
        return np.interp(np.arange(n) / 64, np.arange(len(few)), few)
    return _drift(n, rate, r)


def _drift(n, rate, r):
    k = max(4, int(n / SR * rate * 2) + 4)
    p = r.standard_normal(k + 3)
    at = np.arange(n) * (rate * 2 / SR) + 1
    i = at.astype(np.int64)
    i = np.minimum(i, k)
    u = at - i
    a, b, c, d = p[i - 1], p[i], p[i + 1], p[np.minimum(i + 2, k + 2)]
    return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))


# ---------------------------------------------------------------- filters --
@lru_cache(4096)
def _butter(order, lo, hi):
    kind = ("band", [lo, hi]) if lo and hi else ("high", lo) if lo else ("low", hi)
    return butter(order, kind[1], kind[0], fs=SR, output="sos").astype(F)


def band(x, lo=None, hi=None, order=2):
    """Keep what lies between two frequencies."""
    return sosfilt(_butter(order, lo, min(hi, 0.49 * SR) if hi else None), np.asarray(x, F)).astype(F)


def _rbj(kind, f, gain, q):
    """The filters of every mixing desk, by Robert Bristow-Johnson's recipe."""
    A, w = 10 ** (gain / 40), TAU * min(f, 0.49 * SR) / SR
    c, s = np.cos(w), np.sin(w)
    al = s / (2 * q)
    if kind == "bell":
        b, a = (1 + al * A, -2 * c, 1 - al * A), (1 + al / A, -2 * c, 1 - al / A)
    elif kind in ("low", "high"):
        g, z = (1 if kind == "low" else -1), 2 * np.sqrt(A) * al
        b = (A * ((A + 1) - g * (A - 1) * c + z), g * 2 * A * ((A - 1) - g * (A + 1) * c), A * ((A + 1) - g * (A - 1) * c - z))
        a = ((A + 1) + g * (A - 1) * c + z, -g * 2 * ((A - 1) + g * (A + 1) * c), (A + 1) + g * (A - 1) * c - z)
    elif kind == "pass":  # a resonance: only what is near f
        b, a = (al, 0, -al), (1 + al, -2 * c, 1 - al)
    else:
        raise ValueError(kind)
    return np.array([[b[0], b[1], b[2], a[0], a[1], a[2]]], float) / a[0]


def eq(x, *moves):
    """Tone controls. Each move is (kind, Hz, dB, width): "low" and "high" lift or lower everything beyond, "bell" a region, width 0.7 is normal."""
    sos = np.concatenate([_rbj(k, f, g, *(q or [0.7])) for k, f, g, *q in moves])
    return sosfilt(sos.astype(F), np.asarray(x, F)).astype(F)


def through(x, ir):
    """x as it sounds in a room or a body with this answer to a click. Same length as x."""
    x, ir = np.atleast_2d(x), np.atleast_2d(ir)
    return np.array([oaconvolve(x[min(c, len(x) - 1)], ir[min(c, len(ir) - 1)])[:x.shape[1]] for c in range(max(len(x), len(ir)))], F)


# ------------------------------------------------------------------ makers --
def modes(f, tau, a, n, phase=0.0, block=512):
    """A sum of dying sines: pitch in Hz, time to fall to 37 % in seconds, loudness (one row, or two for left and right).
    A product of two small tables instead of a loop over samples, so a piano note of ten seconds takes 20 ms."""
    f, tau = np.asarray(f, float), np.asarray(tau, float)
    keep = f < 0.46 * SR
    f, tau, a, phase = f[keep], np.broadcast_to(tau, keep.shape)[keep], np.atleast_2d(a)[:, keep], np.broadcast_to(phase, keep.shape)[keep]
    w = (-1 / np.maximum(tau, 1e-4) + 1j * TAU * f) / SR
    rows = np.exp(np.outer(np.arange(-(-n // block)) * block, w) + 1j * phase)
    cols = np.exp(np.outer(w, np.arange(block)))
    re, im = cols.real.astype(F), cols.imag.astype(F)
    out = [((rows.imag * g).astype(F) @ re + (rows.real * g).astype(F) @ im).reshape(-1)[:n] for g in a]
    return np.array(out) if len(out) > 1 else out[0]


@lru_cache(256)
def _table(amps, phases):
    s = np.zeros(2049, complex)
    k = np.arange(1, len(amps) + 1)
    s[k] = np.array(amps) * np.exp(1j * (np.array(phases) - np.pi / 2)) * 2048
    y = fft.irfft(s, 4096)
    return np.append(y, y[0]).astype(F)


def wave(turns, amps, phases=None):
    """An oscillator: `turns` is how many cycles have passed at each sample, `amps` how loud each overtone is."""
    amps = tuple(np.round(np.asarray(amps, float), 6))
    y = _table(amps, tuple(np.round(phases, 4)) if phases is not None else (0.0,) * len(amps))
    at = (turns % 1.0) * 4096
    i = at.astype(np.int32)
    return y[i] + (at - i).astype(F) * (y[i + 1] - y[i])


def saw(f, top=14000, tilt=1.0):
    """How loud the overtones of a saw are up to `top` Hz, so that nothing folds back."""
    k = np.arange(1, max(1, min(400, int(top / f))) + 1)
    return k ** -tilt * np.cos(0.5 * np.pi * np.minimum(1, k * f / (1.05 * top)) ** 4)


def warp(x, at):
    """Read a sound at moments between its samples (cubic): for tape that does not run evenly, for bends and moving echoes."""
    if x.ndim > 1:
        return np.array([warp(c, at[min(i, len(at) - 1)] if np.ndim(at) > 1 else at) for i, c in enumerate(x)])
    x = np.concatenate((np.zeros(2, F), x, np.zeros(4, F)))
    at = np.clip(at + 2, 1, len(x) - 4)
    i = at.astype(np.int64)
    u = (at - i).astype(F)
    a, b, c, d = x[i - 1], x[i], x[i + 1], x[i + 2]
    return (b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))).astype(F)


def noise(n, r, lo=None, hi=None, order=2, ch=1):
    x = r.standard_normal((ch, n) if ch > 1 else n).astype(F)
    return band(x, lo, hi, order) if lo or hi else x


def pan(x, p):
    """Put a sound between left (-1) and right (1) without changing how loud it is. A stereo sound is leaned over."""
    a = 0.25 * np.pi * (1 + np.asarray(p, float))
    g = (np.sqrt(2) * np.cos(a), np.sqrt(2) * np.sin(a))
    x = np.atleast_2d(x)
    return np.array([x[min(c, len(x) - 1)] * np.asarray(g[c], F) for c in (0, 1)], F)
