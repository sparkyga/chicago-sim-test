"""The music of the trailer: 88 seconds at 120 beats a minute, made here from sine waves and noise.

A warm house groove in C, a calm middle for the fishing, and the same tune again a fourth higher and fuller.
One bar is two seconds. Cuts lie on beats, so parts come and go at the cuts of the film.

    0  calm, dawn          keys, pad, the tune once and slowly        F  C/E | Dm  Gsus
    8  groove in C         drums, bass, electric piano                C  Am  F  Dm-Gsus
   40  calm, golden hour   keys, pad, plucked line, a chord a shot    F | Dm | C | Bb  Csus
   52  groove in F         and a piano, congas, more bass             F  Dm  Bb  Csus
   76  thinned out         Dm  Bb  Csus
   80  last chord          F, damped at 85.3, silent from 85.5
   87.5                    one dry note

    .venv/bin/python trailer/music.py [out.wav] [--stems folder]
"""
import argparse
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import fft
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, oaconvolve, resample_poly, sosfilt, sosfiltfilt

SR, SECONDS = 48000, 88
N = SR * SECONDS
SWING = 0.010  # seconds that every second sixteenth comes late. Quarters and eighths are exact.
OUT = Path(__file__).resolve().parent / "out"
rng = np.random.default_rng(1837)  # the year Chicago became a city, and the same music every time

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda v: 10 ** (v / 20)
at = lambda bar, step=0: bar * 2 + step / 8 + (SWING if step % 2 == 1 else 0)
clock = lambda s: np.arange(int(s * SR)) / SR


def band(x, lo=None, hi=None, order=2):
    """Keep what lies between two frequencies."""
    kind = ("band", [lo, hi]) if lo and hi else ("high", lo) if lo else ("low", hi)
    return sosfilt(butter(order, kind[1], kind[0], fs=SR, output="sos"), x)


def soft(n, a, r):
    """1 with rounded ends, a seconds in and r seconds out."""
    e, a, r = np.ones(n), min(n, max(2, int(a * SR))), min(n, max(2, int(r * SR)))
    e[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    e[n - r:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(1, r + 1) / r)
    return e


class Bus:
    """One instrument in stereo."""

    def __init__(self):
        self.x = np.zeros((2, N), np.float32)

    def add(self, y, t, gain=1.0, pan=0.0):
        y = np.atleast_2d(y)
        i, a = int(round(t * SR)), 0.25 * np.pi * (1 + pan)
        o = max(0, -i)
        k = min(y.shape[1] - o, N - max(0, i))
        if k > 0:
            for c, g in enumerate((np.cos(a), np.sin(a))):
                self.x[c, max(0, i):max(0, i) + k] += (gain * g * 1.41421356 * y[min(c, len(y) - 1), o:o + k]).astype(np.float32)


# ------------------------------------------------------------------ drums --
@lru_cache(None)
def kick(dull=False):
    """A round drum: a sine that falls to 50 Hz, and a little skin."""
    t = clock(0.42)
    f = 50 + 118 * np.exp(-t / 0.022) + (0 if dull else 260 * np.exp(-t / 0.0045))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.where(t < 0.05, 1, np.exp(-(t - 0.05) / 0.105))
    x = np.tanh(1.5 * x) / np.tanh(1.5)
    if not dull:
        x += 0.10 * band(rng.standard_normal(len(t)), 900, 4200) * np.exp(-t / 0.004)
    return x * soft(len(t), 0.0008, 0.09)


@lru_cache(None)
def clap(i=0):
    """Three hands almost together, then the room."""
    t, x = clock(0.5), []
    e = sum(g * np.where(t >= s, np.exp(-(t - s) / d), 0) for s, d, g in ((0, 0.0035, 0.8), (0.0105, 0.0035, 0.7), (0.0215, 0.055, 1.0)))
    mid = rng.standard_normal(len(t))
    for _ in range(2):
        n = 0.75 * mid + 0.6 * rng.standard_normal(len(t))
        x.append((band(n, 850, 2300) + 0.45 * band(n, 2300, 6200)) * e)
    return np.array(x) * soft(len(t), 0.0004, 0.1) * 0.55


@lru_cache(None)
def hat(i=0, length=0.03, hold=0.0):
    """Thin metal: six square waves that do not fit together, and noise, high up only."""
    t, x = clock(hold + length * 6 + 0.02), []
    for _ in range(2):
        ring = sum(np.sign(np.sin(2 * np.pi * f * 1.52 * t + rng.uniform(0, 6))) for f in (263, 400, 421, 474, 587, 845))
        x.append(band(band(0.16 * ring + 0.8 * rng.standard_normal(len(t)), 7000, None, 3), None, 11500, 1))
    return np.array(x) * np.where(t < hold, 1, np.exp(-(t - hold) / length)) * soft(len(t), 0.0012, 0.03) * 0.5


@lru_cache(None)
def shake(i=0):
    """A shaker: the beads need a moment to arrive, so its loudest point is 14 ms after it starts."""
    t = clock(0.11)
    e = np.where(t < 0.014, (t / 0.014) ** 2, np.exp(-(t - 0.014) / 0.022))
    return np.array([band(rng.standard_normal(len(t)), 4200, 9500) for _ in range(2)]) * e * soft(len(t), 0.001, 0.03) * 0.5


@lru_cache(None)
def conga(m, slap=False):
    t = clock(0.4)
    f, d = hz(m) * (1 + 0.10 * np.exp(-t / 0.012)), 0.035 if slap else 0.11
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t / d) + 0.28 * np.sin(1.58 * ph) * np.exp(-t / (0.35 * d)) + 0.14 * np.sin(2.24 * ph) * np.exp(-t / (0.25 * d))
    return (x + (0.5 if slap else 0.16) * band(rng.standard_normal(len(t)), 700, 3200) * np.exp(-t / 0.006)) * soft(len(t), 0.0007, 0.1)


@lru_cache(None)
def cymbal(seconds=2.6):
    """A soft crash: many thin partials, the high ones gone first."""
    t, x = clock(seconds), []
    for _ in range(2):
        n = rng.standard_normal(len(t))
        x.append(band(n, 2600, 5200) * np.exp(-t / 0.62) * 0.8 + band(n, 5200, 10500) * np.exp(-t / 0.34))
    return np.array(x) * soft(len(t), 0.004, 0.6) * 0.4


# ---------------------------------------------------------------- strings --
@lru_cache(None)
def bass(m, length, vel):
    """Round and simple: the overtones of a string through a filter that closes."""
    f, t = hz(m), clock(length + 0.05)
    cut, x = 170 + (240 + 420 * vel) * np.exp(-t / 0.075), 0
    for k in range(1, 15):
        x = x + np.sin(2 * np.pi * k * f * t) * k ** -0.85 / (1 + (k * f / cut) ** 2.4)
    x = np.tanh(1.1 * x * (0.72 + 0.28 * np.exp(-t / 0.22)))
    return x * soft(len(t), 0.005, 0.045) * vel


@lru_cache(None)
def tines(m, vel, length):
    """Electric piano: a struck bar that sings, with a short bright start. Harder is brighter."""
    f, t = hz(m), clock(length + 0.45)
    tau, w = 1.7 * 2 ** ((60 - m) / 26), 2 * np.pi * f * t
    ring = 0.34 * np.exp(-t / (0.16 * tau)) + 0.66 * np.exp(-t / tau)
    i1 = (0.25 + 0.85 * vel) * np.exp(-t / (0.35 * tau)) + 0.16
    one = lambda c: np.sin(w * 2 ** (c / 1200) + i1 * np.sin(w * 2 ** (c / 1200) + 0.4))
    x = one(0) * ring + 0.17 * vel * np.sin(7.03 * w) * np.exp(-t / 0.045) + 0.05 * vel * np.sin(4.02 * w) * np.exp(-t / 0.12)
    x = x + 0.05 * vel * band(rng.standard_normal(len(t)), 250, 1400) * np.exp(-t / 0.007)
    off = np.where(t < length, 1, np.exp(-(t - length) / 0.07)) * soft(len(t), 0.0022, 0.08)
    return np.array([x + 0.3 * one(-3.5) * ring, x + 0.3 * one(3.5) * ring]) * off * (0.35 + 0.65 * vel) * 0.6


@lru_cache(None)
def piano(m, vel, length):
    """A real piano is too much for a page of code. Three strings a note, slightly stiff, struck an eighth along, and a soundboard."""
    f, t = hz(m), clock(length + 0.35)
    k = np.arange(1, int(min(34, 7600 / f)) + 1)[:, None]
    stiff = 3.2e-4 * 2 ** ((m - 60) / 9)
    fk = f * k * np.sqrt(1 + stiff * k * k) / np.sqrt(1 + stiff)
    a = np.abs(np.sin(np.pi * k / 7.7)) * k ** -0.75 * np.exp(-fk / (900 + 2100 * vel))
    tau = 2.4 * 2 ** ((60 - m) / 22) / (1 + 0.32 * (k - 1))
    fall = 0.7 * np.exp(-t / (0.22 * tau)) + 0.3 * np.exp(-t / tau)
    x = [(a * fall * np.sin(2 * np.pi * fk * 2 ** (c / 1200) * t + 0.7 * k)).sum(0) for c in (-0.7, 0.05, 0.75)]
    thud = band(rng.standard_normal(len(t)), 180, 1500) * np.exp(-t / 0.009) * 0.10 * vel
    y = np.array([x[1] + 0.75 * x[0] + 0.35 * x[2], x[1] + 0.75 * x[2] + 0.35 * x[0]]) + thud
    off = np.where(t < length, 1, np.exp(-(t - length) / 0.055)) * soft(len(t), 0.0012, 0.08)
    return y * off * (0.3 + 0.7 * vel) * 0.62


@lru_cache(None)
def pluck(m, vel, ring=1.0):
    """A soft plucked string, somewhere between harp and guitar."""
    f, t = hz(m), clock(1.5 * ring + 0.1)
    k = np.arange(1, int(min(16, 6500 / f)) + 1)[:, None]
    fk, a = f * k * np.sqrt(1 + 1.1e-4 * k * k), np.abs(np.sin(np.pi * k * 0.29)) * k ** -1.15 * np.exp(-f * k / (1300 + 1900 * vel))
    tau = ring * 0.62 * (440 / f) ** 0.45 / (1 + 0.38 * (k - 1) ** 1.25)
    x = (a * np.exp(-t / tau) * np.sin(2 * np.pi * fk * t)).sum(0)
    x = x + 0.07 * vel * band(rng.standard_normal(len(t)), 1200, 3600) * np.exp(-t / 0.004)
    return x * soft(len(t), 0.0016, 0.25 * ring) * (0.3 + 0.7 * vel)


def pad(notes, seconds, top=1100, cents=13):
    """Many players who are never quite together: every overtone is a narrow hump of noise (the PADsynth idea of Paul Nasca)."""
    L = fft.next_fast_len(int((seconds + 0.2) * SR), real=True)
    f, mag = np.arange(L // 2 + 1) * SR / L, np.zeros(L // 2 + 1)
    for m in notes:
        f0 = hz(m)
        for k in range(1, int(5200 / f0) + 1):
            c, w = f0 * k, f0 * k ** 0.8 * (2 ** (cents / 1200) - 1)
            lo, hi = np.searchsorted(f, (c - 4 * w, c + 4 * w))
            mag[lo:hi] += (60 / m) ** 0.5 * k ** -1.15 / (1 + (c / top) ** 2.6) * np.exp(-((f[lo:hi] - c) / w) ** 2) / np.sqrt(w)
    x = np.array([fft.irfft(mag * np.exp(2j * np.pi * rng.random(len(f))), L) for _ in range(2)])[:, :int(seconds * SR)]
    return 0.16 * x / np.sqrt((x ** 2).mean()) * np.sqrt(len(notes) / 4)


# ------------------------------------------------------------------ rooms --
def space(rt, seed, pre, low=1.0):
    """The echo of a room as noise that dies away in `rt` seconds, high notes first."""
    r, t = np.random.default_rng(seed), clock(rt * 1.25)
    x = np.zeros((2, len(t)))
    for fc, k, g in ((160, 1.0, 0.5 * low), (320, 1.05, 0.85 * low), (640, 1, 1), (1280, 0.92, 0.9), (2560, 0.75, 0.62), (5120, 0.52, 0.36), (9500, 0.34, 0.14)):
        n = band(r.standard_normal((2, len(t))), fc / 1.42, fc * 1.42)
        x += g * n / np.sqrt((n ** 2).mean()) * np.exp(-6.91 * t / (rt * k))
    x *= 1 - np.exp(-t / 0.011)
    x /= np.sqrt((x ** 2).sum(1, keepdims=True))
    for _ in range(9):  # the nearest walls
        x[r.integers(2), int(r.uniform(0.004, 0.045) * SR)] += r.choice((-1, 1)) * r.uniform(0.05, 0.13)
    return np.pad(x * soft(len(t), 0.0005, 0.2), ((0, 0), (int(pre * SR), 0))).astype(np.float32)


def through(x, ir):
    return np.array([oaconvolve(x[c], ir[c])[:N] for c in (0, 1)], np.float32)


def echoes(x, step=0.375, keep=0.42, times=5):
    """Repeats that go from side to side and get darker."""
    out, y, d = np.zeros_like(x), band(x.mean(0), 260, 3800, 1), int(step * SR)
    for i in range(1, times + 1):
        y = band(y, None, 3400, 1) * keep
        for c, g in enumerate((0.9, 0.3) if i % 2 else (0.3, 0.9)):
            out[c, i * d:] += (g * y[:N - i * d]).astype(np.float32)
    return out


def sweep(t0, t1, f0, f1, gain, shape=2.0):
    """Air that rises or falls from one height to another."""
    n, y = int((t1 - t0) * SR), 0
    u, x = np.arange(n) / n, rng.standard_normal((2, n))
    pos = np.log2(f0) + (np.log2(f1) - np.log2(f0)) * u
    for o in np.arange(np.log2(240), np.log2(9000), 0.5):
        y = y + band(x, 2 ** (o - 0.3), 2 ** (o + 0.3), 1) * np.exp(-((pos - o) / 0.55) ** 2)
    return y * u ** shape * soft(n, 0.05, 0.03) * gain


# ------------------------------------------------------------------ score --
# Chords as notes for the right hand. The bass has the root.
C = {
    "C": (59, 62, 64, 67), "Am": (48, 59, 64, 67), "F": (57, 60, 64, 67), "Dm": (53, 60, 64, 69), "G": (53, 57, 60, 64),
    "F2": (64, 67, 69, 72), "Dm2": (60, 64, 65, 69), "Bb2": (62, 65, 69, 72), "C2": (58, 62, 65, 69),
    "Gm3": (58, 62, 65, 69), "Am3": (60, 64, 67, 72), "Bb3": (62, 65, 69, 74), "C3": (67, 70, 74, 77),
    "F4": (60, 64, 69, 79), "Dm4": (60, 64, 69, 77), "Bb4": (62, 65, 69, 72), "Am4": (60, 64, 67, 72), "Gm4": (58, 65, 69, 74), "C4": (58, 65, 70, 74),
}
b = {k: Bus() for k in ("kick", "clap", "hats", "perc", "bass", "keys", "piano", "pad", "pluck", "fx")}
kicks = []


def hit(t, v=1.0, dull=False):
    b["kick"].add(kick(dull), t, v)
    kicks.append((t, v * (0.45 if dull else 1)))


def drums(bar, claps=1.0, hats=1.0, shaker=0.0, congas=0.0, steps=(0, 4, 8, 12), ride=0.0):
    for s in steps:
        hit(at(bar, s))
    for s in (4, 12):
        if claps:
            b["clap"].add(clap(bar % 3), at(bar, s), claps)
    for s in (2, 6, 10, 14):
        if hats:
            b["hats"].add(hat((bar * 4 + s) % 5, 0.055, 0.045), at(bar, s), hats * (1 if s % 8 == 6 else 0.88), 0.12)
    for s in range(16):
        if shaker:
            b["hats"].add(shake((bar * 7 + s) % 6), at(bar, s) - 0.014, shaker * (0.62, 0.34, 0.9, 0.42)[s % 4] * rng.uniform(0.92, 1.05), -0.22)
        if ride and s % 4 != 2:
            b["hats"].add(hat(9 + s % 3, 0.016), at(bar, s), ride * (0.5 if s % 4 == 0 else 0.8), 0.28)
    if congas:
        for s, m, g, slap in ((3, 62, 0.55, 0), (6, 62, 0.35, 1), (10, 62, 0.6, 0), (11, 62, 0.4, 0), (14, 55, 0.8, 0)) if bar % 2 == 0 else ((2, 62, 0.35, 1), (3, 62, 0.5, 0), (7, 55, 0.65, 0), (10, 62, 0.55, 0), (14, 55, 0.75, 0), (15, 55, 0.45, 0)):
            b["perc"].add(conga(m, bool(slap)), at(bar, s), congas * g, 0.3 if m == 62 else -0.25)


def line(bar, notes, vel=1.0):
    """Bass. Each note: step, pitch, length in sixteenths, how hard."""
    for s, m, n, v in notes:
        b["bass"].add(bass(m, n / 8 - 0.012, round(v * vel, 3)), at(bar, s))


def chord(bus, voice, name, t, length, vel, spread=0.004, gain=1.0):
    """One chord, the notes a few thousandths of a second apart like fingers."""
    c = C[name] if isinstance(name, str) else name
    for i, m in enumerate(c):
        b[bus].add(voice(m, round(vel * (0.9 + 0.1 * (i == len(c) - 1)), 3), length), t + i * spread, gain, 0.16 * (i / max(1, len(c) - 1) * 2 - 1))


FEEL = {  # step, length, how hard
    "a": ((0, 2.6, 0.62), (3, 1.4, 0.42), (6, 4.2, 0.74), (11, 1.5, 0.42), (14, 1.5, 0.55)),
    "b": ((3, 1.6, 0.52), (6, 4.4, 0.72), (11, 1.5, 0.42), (14, 1.4, 0.5)),
    "c1": ((0, 2.6, 0.6), (3, 2.2, 0.5)), "c2": ((8, 1.6, 0.5), (10, 3.2, 0.72), (14, 1.6, 0.55)),
    "p": ((0, 1.5, 0.72), (3, 1.4, 0.6), (6, 2.4, 0.8), (10, 1.3, 0.58), (13, 2.2, 0.74)),
    "q": ((2, 1.4, 0.62), (5, 1.4, 0.6), (8, 1.8, 0.7), (11, 1.4, 0.6), (14, 1.8, 0.78)),
}


def comp(bar, name, feel, vel=1.0, bus="keys", voice=tines, gain=1.0):
    for s, n, v in FEEL[feel]:
        chord(bus, voice, name, at(bar, s), n / 8 - 0.01, v * vel, 0.003, gain)


# The tune: up from below to one high note, and down again. Notes: step from the bar, pitch, how hard.
TUNE = [(2, 67, .55), (4, 71, .6), (7, 76, .85), (12, 74, .6), (16, 71, .7), (23, 72, .5), (26, 76, .6), (28, 71, .6),
        (34, 67, .55), (36, 69, .6), (39, 76, .85), (44, 72, .6), (48, 69, .7), (55, 72, .5), (58, 74, .65)]


def tune(bar, up=0, vel=1.0, frm=0, to=64, gain=1.0):
    for s, m, v in TUNE:
        if frm <= s < to:
            b["pluck"].add(pluck(m + up, round(v * vel, 3)), at(bar + s // 16, s % 16), gain, 0.18 if s % 3 else -0.18)


def notes(bus, voice, seq, **k):
    for t, m, v, *n in seq:
        b[bus].add(voice(m, v, *n), t, k.get("gain", 1), k.get("pan", 0) + rng.uniform(-0.15, 0.15))


def bed(t0, t1, chords, gain, top=1100, a=0.5, r=0.9):
    """Pad under a stretch."""
    n = t1 - t0 + r
    b["pad"].add(pad(chords, n, top) * soft(int(n * SR), a, r), t0, gain)


def backwards(name, t, seconds, gain, voice=tines):
    """The chord that is coming, played backwards out of its own echo, up to the moment it begins."""
    y = np.zeros((2, int((seconds + 1) * SR)))
    for m in C[name]:
        x = voice(m, 0.6, 0.5)[:, :y.shape[1]]
        y[:, :x.shape[1]] += x
    y = np.array([oaconvolve(y[c], HALL[c])[:int(seconds * SR)] for c in (0, 1)])[:, ::-1]
    y *= np.linspace(0, 1, y.shape[1]) ** 1.5 * soft(y.shape[1], 0.05, 0.012)
    b["fx"].add(y / np.abs(y).max(), t - seconds, gain)


def compose():
    # 0 to 8: dawn over the lake, then the first roofs (5.0).
    bed(0, 3, (41, 48, 57, 64, 67), 0.62, 700, 1.5, 0.9)
    bed(3, 5, (40, 48, 55, 59, 67), 0.70, 800, 0.6, 0.8)
    bed(5, 6.5, (38, 50, 57, 60, 64), 0.76, 950, 0.5, 0.6)
    bed(6.5, 8, (43, 50, 53, 57, 60, 64), 0.88, 1300, 0.4, 0.25)
    chord("keys", tines, (53, 60, 64, 69), 0.0, 2.8, 0.40, 0.05)
    notes("keys", tines, [(1.0, 67, .42, 0.6), (1.5, 69, .46, 0.6), (2.0, 76, .62, 1.5)])
    chord("keys", tines, (52, 59, 62, 67), 3.0, 1.9, 0.42, 0.04)
    notes("keys", tines, [(3.5, 74, .50, 0.9), (4.25, 71, .46, 1.0)])
    chord("keys", tines, "Dm", 5.0, 1.4, 0.50, 0.02)
    chord("keys", tines, "G", 6.5, 1.3, 0.52, 0.02)
    for i, m in enumerate((62, 69, 72, 76, 72, 69, 67, 69, 72, 74, 76, 79)):
        b["pluck"].add(pluck(m, round(0.42 + 0.028 * i, 3)), 5 + i * 0.25, 0.9, -0.25 if i % 2 else 0.25)
    b["fx"].add(sweep(6.0, 8.0, 500, 7000, 0.30), 6.0)
    backwards("C", 8.0, 1.5, 0.30)
    for i, v in enumerate((0.3, 0.45, 0.65)):  # a small run into the first beat
        b["perc"].add(conga((62, 62, 55)[i]), at(3, 13 + i), v, 0.2)

    # 8 to 40: the groove in C. Four bars go round four times.
    walk = {"C": ((0, 36, 2.6, .95), (3, 36, 1.3, .62), (6, 36, 2.4, .82), (10, 31, 1.7, .72), (14, 35, 1.8, .74)),
            "Am": ((0, 33, 2.6, .95), (3, 33, 1.3, .62), (6, 33, 2.4, .82), (10, 40, 1.7, .70), (14, 31, 1.8, .76)),
            "F": ((0, 29, 2.6, 1.0), (3, 29, 1.3, .65), (6, 41, 2.2, .74), (10, 36, 1.7, .72), (14, 40, 1.8, .70)),
            "DmG": ((0, 38, 2.6, .90), (3, 38, 1.6, .62), (6, 33, 1.6, .74), (8, 31, 2.6, .95), (11, 31, 1.4, .65), (14, 35, 1.8, .76))}
    for bar in range(4, 20):
        k, t = (bar - 4) % 4, bar * 2
        talk = bar in (17, 18)  # 34 to 38: somebody is speaking
        last = bar == 19
        drums(bar, claps=0 if t < 12 or talk else 1, hats=0.8 if t < 12 else 0.45 if talk else 1, shaker=0 if t < 12 else 0.55 if talk else 1.0 if t >= 28 and t < 33 else 0.75,
              congas=0.55 if 28 <= t < 33 else 0, steps=(0, 4) if bar == 11 or last else (0, 4, 8, 12))
        if not last:
            line(bar, walk[("C", "Am", "F", "DmG")[k]])
        if k < 3:
            comp(bar, ("C", "Am", "F")[k], "ab a"[k] if k != 2 else "a", 0.92 if talk else 1)
        elif not last:
            comp(bar, "Dm", "c1")
            comp(bar, "G", "c2")
        if t >= 16 and k < 3:
            bed(t, t + 2, {0: (55, 59, 64, 71), 1: (57, 60, 64, 71), 2: (53, 57, 64, 72)}[k], 0.42 if t < 24 else 0.5, 1000 if t < 24 else 1400, 0.25, 0.35)
        elif t >= 16:
            bed(t, t + 1, (53, 57, 60, 69), 0.42 if t < 24 else 0.5, 1200, 0.2, 0.25)
            bed(t + 1, t + 2, (55, 57, 60, 65, 72), 0.42 if t < 24 else 0.5, 1500, 0.2, 0.3)
    line(19, ((0, 38, 3.4, .9), (4, 33, 1.6, .7), (6, 38, 1.6, .7), (8, 31, 6.5, .8)))
    chord("keys", tines, "Dm", at(19), 0.42, 0.62)
    chord("keys", tines, "Dm", at(19, 6), 0.2, 0.5)
    chord("keys", tines, "G", at(19, 8), 0.95, 0.6, 0.015)
    tune(8, frm=8, vel=0.85, gain=0.9)  # Wrigley Field from 18.0
    tune(12, vel=0.95)
    tune(16, vel=0.8, to=8, gain=0.8)
    for t in (8, 12, 24):
        b["fx"].add(cymbal(), t, 0.5 if t == 12 else 0.7)
    b["fx"].add(sweep(22.5, 24, 400, 6000, 0.20), 22.5)
    for i, (s, m, v) in enumerate(((8, 62, .5), (10, 62, .6), (11, 62, .45), (12, 55, .8), (14, 55, .6), (15, 55, .75))):
        b["perc"].add(conga(m), at(11, s), v, 0.25 - 0.1 * i)  # 23.0, the pitcher winds up
    b["fx"].add(sweep(38.6, 40, 3500, 700, 0.16, 1.2), 38.6)
    backwards("F", 40.0, 1.0, 0.34)

    # 40 to 52: golden hour. Every shot has its own chord: the cast, the bite (43.0), the fish (45.0), the zoo (48.0).
    bed(40, 43, (41, 48, 57, 64, 67), 0.92, 900, 0.35, 0.7)
    bed(43, 45, (38, 50, 57, 65, 69), 0.62, 600, 0.5, 0.5)
    bed(45, 48, (36, 48, 55, 59, 64, 74), 1.0, 1300, 0.25, 0.8)
    bed(48, 50, (46, 53, 57, 62, 72), 0.86, 1000, 0.4, 0.5)
    bed(50, 52, (48, 53, 58, 62, 69), 0.95, 1500, 0.3, 0.2)
    chord("keys", tines, "F", 40.0, 2.8, 0.52, 0.035)
    chord("keys", tines, "Dm", 43.0, 1.8, 0.36, 0.03)
    chord("keys", tines, (52, 59, 62, 67), 45.0, 1.4, 0.58, 0.02)
    chord("keys", tines, (55, 59, 62, 64), 46.5, 1.4, 0.44, 0.02)
    chord("keys", tines, (57, 60, 62, 65), 48.0, 0.9, 0.48, 0.01)
    chord("keys", tines, (57, 60, 62, 65), at(24, 11), 0.5, 0.42, 0.005)
    chord("keys", tines, "C2", 50.0, 0.9, 0.52, 0.01)
    chord("keys", tines, "C2", at(25, 11), 0.5, 0.56, 0.005)
    notes("pluck", pluck, [(40.5, 67, .55), (41.0, 69, .6), (41.5, 76, .8), (42.25, 72, .5), (42.5, 74, .55),
                           (43.0, 69, .38), (43.5, 69, .32), (44.0, 69, .38), (44.5, 69, .32),
                           (45.0, 67, .6), (45.125, 71, .62), (45.25, 74, .66), (45.375, 76, .7), (45.5, 79, .85), (46.25, 76, .6), (46.5, 74, .6), (47.0, 71, .55), (47.5, 67, .5)])
    for i, m in enumerate((65, 69, 72, 69, 74, 72, 69, 72, 65, 69, 72, 69, 77, 74, 72, 69)):  # small feet
        b["pluck"].add(pluck(m, round(0.46 + 0.1 * (i % 4 == 0), 3), 0.42), at(24, i), 0.85, 0.3 * (-1) ** i)
    for i, m in enumerate((65, 70, 74, 70, 77, 74, 70, 74, 67, 70, 74, 77, 74, 77, 79, 81)):
        b["pluck"].add(pluck(m, round(0.5 + 0.022 * i, 3), 0.42), at(25, i), 0.85, 0.3 * (-1) ** i)
    for i in range(32):
        b["hats"].add(shake(i % 6), at(24, i) - 0.014, (0.15 + 0.6 * i / 32) * (0.62, 0.34, 0.9, 0.42)[i % 4], -0.2)
    for s, v in ((0, 0.4), (4, 0.5), (8, 0.62), (12, 0.75)):
        hit(at(25, s), v, True)
    for s, v in ((8, 0.35), (12, 0.5), (14, 0.6), (15, 0.75)):
        b["clap"].add(clap(1), at(25, s), v)
    b["fx"].add(sweep(50, 52, 350, 8000, 0.32), 50)
    backwards("F2", 52.0, 1.0, 0.30, piano)

    # 52 to 76: the groove again, in F, with more in it. One bar a game until 60, then the day goes by.
    walk = {"F": ((0, 29, 2.6, 1.0), (3, 29, 1.3, .66), (6, 41, 1.7, .78), (8, 29, 1.6, .7), (10, 36, 1.7, .74), (14, 40, 1.8, .72)),
            "Dm": ((0, 38, 2.6, .92), (3, 38, 1.3, .62), (6, 38, 1.7, .78), (8, 26, 1.6, .7), (10, 33, 1.7, .74), (14, 36, 1.8, .74)),
            "Bb": ((0, 34, 2.6, .95), (3, 34, 1.3, .64), (6, 46, 1.7, .72), (8, 34, 1.6, .7), (10, 41, 1.7, .70), (14, 35, 1.8, .74)),
            "C": ((0, 36, 2.6, .95), (3, 36, 1.3, .64), (6, 48, 1.7, .70), (8, 36, 1.6, .7), (10, 43, 1.7, .70), (14, 40, 1.8, .74)),
            "Gm": ((0, 31, 2.6, 1.0), (3, 31, 1.3, .66), (6, 43, 1.7, .76), (8, 31, 1.6, .7), (10, 38, 1.7, .72), (14, 32, 1.8, .74)),
            "Am": ((0, 33, 2.6, .98), (3, 33, 1.3, .64), (6, 45, 1.7, .74), (8, 33, 1.6, .7), (10, 40, 1.7, .70), (14, 33, 1.8, .74)),
            "BbAm": ((0, 34, 2.6, .95), (3, 34, 1.3, .64), (6, 46, 1.7, .74), (8, 33, 2.6, .95), (11, 33, 1.3, .64), (14, 45, 1.7, .72)),
            "GmC": ((0, 31, 2.6, 1.0), (3, 31, 1.3, .66), (6, 43, 1.7, .74), (8, 36, 2.6, .95), (11, 36, 1.3, .64), (14, 48, 1.7, .72))}
    plan = [("F", "F2"), ("Dm", "Dm2"), ("Bb", "Bb2"), ("C", "C2"), ("Gm", "Gm3"), ("Am", "Am3"), ("Bb", "Bb3"), ("C", "C3"), ("F", "F4"), ("Dm", "Dm4"), ("BbAm", ""), ("GmC", "")]
    pads = {"F": (53, 60, 64, 69, 79), "Dm": (53, 57, 64, 69, 77), "Bb": (53, 58, 62, 69, 74), "C": (55, 58, 65, 69, 74), "Gm": (55, 58, 65, 69, 74), "Am": (52, 60, 64, 67, 76)}
    for i, (root, up) in enumerate(plan):
        bar, t = 26 + i, 52 + 2 * i
        look = bar == 33  # 66 to 69: new clothes on every beat
        drums(bar, claps=1.0, hats=1.05, shaker=0.95, congas=0.75, ride=0.7 if bar >= 30 else 0.45, steps=(0, 4, 8, 12) if bar != 37 else (0, 4, 8, 12, 14))
        line(bar, walk[root])
        if up:
            if not look:
                comp(bar, up, "p" if i % 2 == 0 else "q", 1.0, "piano", piano)
            bed(t, t + 2, pads[root], 0.52, 1500 + 90 * i, 0.2, 0.3)
            chord("keys", tines, tuple(m - 12 if m > 66 else m for m in C[up]), at(bar, 6), 0.55, 0.6)
        else:
            for h, (r, c) in enumerate((("Bb", "Bb4"), ("Am", "Am4")) if bar == 36 else (("Gm", "Gm4"), ("C", "C4"))):  # 72 to 76: four vehicles, a chord each
                bed(t + h, t + h + 1, pads[r], 0.6, 2400, 0.12, 0.2)
                for s, n, v in ((0, 1.6, .85), (3, 1.4, .68), (6, 1.8, .78)):
                    chord("piano", piano, c, at(bar, 8 * h + s), n / 8 - 0.01, v, 0.003)
                chord("keys", tines, c, at(bar, 8 * h), 0.7, 0.7)
    for i in range(6):  # 66.0 to 68.5, one chord a beat, each a little higher
        c = ((58, 62, 65, 70), (62, 65, 67, 74), (65, 67, 70, 77), (67, 70, 74, 79), (64, 69, 72, 76), (69, 72, 76, 79))[i]
        chord("piano", piano, c, 66 + i / 2, 0.24, 0.74 + 0.03 * i, 0.002)
        b["clap"].add(clap(2), 66 + i / 2, 0.0 if i % 2 else 0.45)
    tune(26, 5, 0.95, gain=0.95)
    tune(34, 5, 1.0, to=32, gain=1.0)
    notes("pluck", pluck, [(72.0, 81, .8), (72.75, 77, .55), (73.0, 79, .8), (73.75, 76, .55), (74.0, 77, .8), (74.75, 74, .55), (75.0, 74, .75), (75.25, 77, .7), (75.5, 79, .8), (75.75, 82, .9)])
    for i in range(48):  # the hours run from 60 to 66
        c = ((67, 70, 74, 77, 74, 70), (69, 72, 76, 79, 76, 72), (70, 74, 77, 81, 77, 74))[i // 16]
        b["pluck"].add(pluck(c[i % 6], 0.42 if i % 4 else 0.55, 0.36), at(30, i), 0.7, 0.45 * (-1) ** i)
    for t, g in ((52, 0.8), (60, 0.7), (68, 0.6), (72, 0.75), (76, 0.6)):
        b["fx"].add(cymbal(), t, g)
    for t in (58.75, 67.25, 74.6):
        b["fx"].add(sweep(t, t + 1.25, 600, 7500, 0.18), t)
    for s, m, v in ((10, 62, .6), (11, 62, .5), (12, 55, .8), (13, 62, .5), (14, 62, .65), (15, 55, .85)):
        b["perc"].add(conga(m), at(37, s), 0.8 * v, 0.1)

    # 76 to 80: a small green door. Three notes for three locks, and a slow heart.
    bed(76, 78, (38, 50, 57, 65, 72), 0.80, 700, 0.25, 0.6)
    bed(78, 79, (46, 53, 57, 62, 69), 0.78, 850, 0.3, 0.4)
    bed(79, 80, (48, 53, 58, 62, 69), 0.84, 1200, 0.25, 0.2)
    chord("keys", tines, "Dm", 76.0, 1.8, 0.50, 0.03)
    chord("keys", tines, "Bb2", 78.0, 0.9, 0.42, 0.03)
    chord("keys", tines, "C2", 79.0, 0.9, 0.46, 0.02)
    b["bass"].add(bass(38, 1.6, 0.6), 76.0)
    notes("pluck", pluck, [(76.5, 81, .62, 1.4), (77.0, 77, .55, 1.4), (77.5, 76, .58, 1.6)])
    for t in (76.0, 77.0, 78.0, 79.0):
        hit(t, 0.62 if t == 76 else 0.5, True)
    b["fx"].add(sweep(78.6, 80, 500, 5000, 0.16), 78.6)
    backwards("F2", 80.0, 1.4, 0.34)

    # 80: the last chord, and the tune once more, slowly.
    hit(80.0, 0.9)
    b["fx"].add(cymbal(4.0), 80.0, 0.55)
    bed(80, 85, (41, 48, 57, 60, 64, 67, 72), 1.2, 1300, 0.12, 0.6)
    b["bass"].add(bass(29, 4.4, 0.8) * np.exp(-clock(4.45) / 2.6), 80.0)
    chord("piano", piano, (41, 53, 60, 64, 69), 80.0, 5.2, 0.72, 0.012)
    chord("keys", tines, (57, 64, 67, 72), 80.0, 5.2, 0.62, 0.02)
    notes("pluck", pluck, [(80.5, 72, .62, 1.7), (81.0, 76, .64, 1.7), (81.5, 81, .8, 2.0), (82.5, 79, .55, 2.0), (83.5, 72, .42, 2.0)])


# -------------------------------------------------------------------- mix --
LEVEL = {"kick": -8.0, "clap": -17.0, "hats": -20.0, "perc": -17.0, "bass": -12.5, "keys": -16.0, "piano": -15.5, "pad": -13.0, "pluck": -14.5, "fx": -17.0}
CUT = {"clap": 420, "hats": 4000, "perc": 130, "keys": 150, "piano": 170, "pad": 130, "pluck": 240, "fx": 250}  # nobody but kick and bass below
DUCK = {"bass": 0.55, "keys": 0.26, "piano": 0.18, "pad": 0.42, "pluck": 0.15, "fx": 0.2, "room": 0.3}  # how far each steps back for the kick
ROOM = {"clap": 0.30, "hats": 0.07, "perc": 0.28, "keys": 0.20, "piano": 0.24, "pluck": 0.12, "kick": 0.02}
FAR = {"keys": 0.22, "pluck": 0.34, "pad": 0.30, "fx": 0.25, "clap": 0.05, "piano": 0.08}
HALL = space(2.7, 60614, 0.024)


def lane(points):
    """Loudness over the film, in dB, straight between the points."""
    t, v = np.array(points, float).T
    return db(np.interp(np.arange(N) / SR, t, v)).astype(np.float32)


def dips(depth):
    """1, and lower for a moment after every kick: down in 6 ms, back within a quarter of a second."""
    t = clock(0.26)
    shape = np.minimum(1, t / 0.006) * np.where(t < 0.05, 1, 0.5 + 0.5 * np.cos(np.pi * np.clip((t - 0.05) / 0.21, 0, 1)))
    g = np.ones(N, np.float32)
    for s, v in kicks:
        i = int(round(s * SR))
        k = min(len(shape), N - i)
        g[i:i + k] = np.minimum(g[i:i + k], 1 - depth * min(1, v) * shape[:k])
    return g


def limit(x, ceiling=0.708, step=48, look=5, back=0.16):
    """Hold the peaks under the ceiling, between the samples too: look ahead a few milliseconds, let go slowly, never bend the wave itself."""
    up = np.abs(np.array([resample_poly(c, 4, 1) for c in x])).max(0)
    p = up[:x.shape[1] * 4].reshape(-1, step * 4).max(1)
    g = np.minimum(1, ceiling / np.maximum(p, 1e-9))
    g = minimum_filter1d(g, 2 * look + 1)
    k, v = 1 - np.exp(-step / SR / back), 1.0
    for i, want in enumerate(g):
        v = want if want < v else v + (want - v) * k
        g[i] = v
    g = np.convolve(np.pad(g, look, "edge"), np.hanning(2 * look + 3)[1:-1] / np.hanning(2 * look + 3).sum(), "valid")
    return x * np.interp(np.arange(x.shape[1]), np.arange(len(g)) * step + step / 2, g).astype(np.float32), 20 * np.log10(g.min())


def write(path, x):
    """24 bit WAV."""
    import wave
    path.parent.mkdir(parents=True, exist_ok=True)
    i = (np.clip(x, -1, 1).T * 8388607).round().astype("<i4")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2), w.setsampwidth(3), w.setframerate(SR)
        w.writeframes(i.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())


def main():
    p = argparse.ArgumentParser()
    p.add_argument("out", nargs="?", default=str(OUT / "music.wav"))
    p.add_argument("--stems", help="also write every instrument by itself into this folder")
    o = p.parse_args()
    compose()
    stems, room, far = {}, np.zeros((2, N), np.float32), np.zeros((2, N), np.float32)
    trem = 0.09 * np.sin(2 * np.pi * 4 * np.arange(N) / SR).astype(np.float32)
    for k, bus in b.items():
        x = bus.x * db(LEVEL[k])
        if k in CUT:
            x = band(x, CUT[k]).astype(np.float32)
        if k == "keys":  # the slow shimmer from side to side that such pianos have
            x = band(x, None, 6500, 1).astype(np.float32) * np.array([1 + trem, 1 - trem])
        if k == "pluck":
            x = x + echoes(x) * lane(((0, -7), (8, -7), (8.1, -11), (40, -11), (40.1, -7), (52, -8), (52.1, -13), (76, -13), (76.1, -6), (88, -6)))
        if k == "kick":
            x = np.repeat(x.mean(0, keepdims=True), 2, 0)
        if k in DUCK:
            x = x * dips(DUCK[k])
        room += ROOM.get(k, 0) * x
        far += FAR.get(k, 0) * x
        stems[k] = x
    calm = lane(((0, 0), (8, 0), (8.2, -5), (39.5, -5), (40, 0), (51.5, 0), (52.2, -6), (75.8, -6), (76.2, 1), (88, 1)))
    wet = through(room, space(0.75, 312, 0.008)) + through(far * calm, HALL)
    stems["room"] = band(wet, 190).astype(np.float32) * dips(DUCK["room"])
    shut = np.interp(np.arange(N) / SR, (0, 84.6, 85.45, 88), (1, 1, 0, 0)).astype(np.float32) ** 2  # a hand on the strings: silence at 85.5
    for k in stems:
        stems[k] = stems[k] * shut
    end = np.zeros((2, N), np.float32)  # the dry note
    y = pluck(53, 0.8, 0.45) + 0.5 * pluck(65, 0.6, 0.3)[:0].sum()
    i = int(87.5 * SR)
    y = y[:N - i] * soft(min(len(y), N - i), 0.001, 0.12)
    end[:, i:i + len(y)] = 0.30 * y
    stems["pluck"] = stems["pluck"] + end
    x = sum(stems.values())
    x = sosfiltfilt(butter(1, 24, "high", fs=SR, output="sos"), x).astype(np.float32)
    x, most = limit(x)
    write(Path(o.out), x)
    print(f"{o.out}: {x.shape[1] / SR:.3f} s, peak {20 * np.log10(np.abs(x).max()):.1f} dB, limiter at most {most:.1f} dB")
    if o.stems:
        for k, v in stems.items():
            write(Path(o.stems) / f"{k}.wav", v)


if __name__ == "__main__":
    sys.exit(main())
