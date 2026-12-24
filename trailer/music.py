"""The music of the trailer: 88 seconds at 120 beats a minute, made here from sine waves and noise.

A warm house groove in C, a calm middle for the fishing, then the same tune a fourth higher and fuller.
One bar is two seconds. Cuts lie on beats, so parts come and go with the shots.

    0     calm, dawn          keys, pad, the tune once and slowly       F  C/E | Dm  Gsus
    8     groove in C         drums, bass, electric piano               C  Am  F  Dm-Gsus, four times
    33    thinner             somebody is speaking (until 37)
    40    calm, golden hour   keys, pad, plucked line, a chord a shot   F | Dm | C | Bb  Csus, a lift from 50
    52    groove in F         and a piano, congas, more bass            F  Dm  Bb  Csus | Gm  Am  Bb  Csus | F  Dm  Bb-Am  Gm-Csus
    76    thinned out         three notes for three locks               Dm  Bb  Csus
    80    last chord          F, silent from 85.5
    87.5  one dry note, after the goat

    .venv/bin/python trailer/music.py [out.wav] [--shots folder] [--stems folder] [--check]

Film first: at 23 s the music holds its breath until the bat meets the ball, and the last note waits for the goat. When that
is, stands in the sound.json of the two shots.
--stems writes every instrument by itself too. --check only reads the score and names notes that rub against each other.
"""
import argparse
import json
import wave
from functools import lru_cache, wraps
from pathlib import Path

import numpy as np
from scipy import fft
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, oaconvolve, resample_poly, sosfilt

SR, SECONDS = 48000, 88
N = SR * SECONDS
SWING = 0.010  # seconds that every second sixteenth comes late. Quarters and eighths are exact.
OUT = Path(__file__).resolve().parent / "out"
rng = np.random.default_rng(1837)  # the year Chicago became a city, and the same music every time


def hz(m):
    """Pitch of a note by its number. 60 is the C in the middle, 69 the A of 440."""
    return 440 * 2 ** ((m - 69) / 12)


def db(v):
    return 10 ** (v / 20)


def at(bar, step=0):
    """Time of a sixteenth, counted from the start of a bar."""
    return bar * 2 + step / 8 + (SWING if step % 2 == 1 else 0)


def clock(seconds):
    return np.arange(int(seconds * SR)) / SR


def band(x, lo=None, hi=None, order=2):
    """Keep what lies between two frequencies."""
    kind = ("band", [lo, hi]) if lo and hi else ("high", lo) if lo else ("low", hi)
    return sosfilt(butter(order, kind[1], kind[0], fs=SR, output="sos"), x)


def soft(n, a, r):
    """1 with rounded ends, `a` seconds in and `r` seconds out."""
    e, a, r = np.ones(n), min(n, max(2, int(a * SR))), min(n, max(2, int(r * SR)))
    e[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    e[n - r:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(1, r + 1) / r)
    return e


KEPT = []


def kept(f):
    """Every sound is made once and remembered."""
    g = lru_cache(None)(wraps(f)(lambda *a: f(*a).astype(np.float32)))
    KEPT.append(g)
    return g


# ------------------------------------------------------------------ drums --
@kept
def kick(dull=False):
    """A round drum: a sine that falls to 49 Hz, and a little skin."""
    t = clock(0.42)
    f = 49 + 140 * np.exp(-t / 0.028) + (0 if dull else 260 * np.exp(-t / 0.005))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.where(t < 0.05, 1, np.exp(-(t - 0.05) / 0.105))
    x = np.tanh(2 * x) / np.tanh(2)  # overtones, for small speakers
    if not dull:
        x += 0.16 * band(rng.standard_normal(len(t)), 900, 4500) * np.exp(-t / 0.004)
    return x * soft(len(t), 0.0008, 0.09)


@kept
def clap(i=0):
    """Three hands almost together, then what the room gives back. The second one is the beat, so it is played 10.5 ms early."""
    t = clock(0.5)
    e = sum(g * np.where(t >= s, np.exp(-(t - s) / d), 0) for s, d, g in ((0, 0.0035, 0.8), (0.0105, 0.0035, 0.7), (0.0215, 0.06, 1.0)))
    mid, x = rng.standard_normal(len(t)), []
    for _ in range(2):
        n = 0.75 * mid + 0.6 * rng.standard_normal(len(t))
        x.append((0.75 * band(n, 800, 6500, 1) + 0.8 * band(n, 950, 1700)) * e)
    return np.array(x) * soft(len(t), 0.0004, 0.1) * 0.55


@kept
def hat(i=0, length=0.03, hold=0.0):
    """Thin metal: six square waves that do not fit together, and noise, high up only."""
    t, x = clock(hold + length * 6 + 0.02), []
    for _ in range(2):
        ring = sum(np.sign(np.sin(2 * np.pi * f * 1.52 * t + rng.uniform(0, 6))) for f in (263, 400, 421, 474, 587, 845))
        x.append(band(band(0.16 * ring + 0.8 * rng.standard_normal(len(t)), 6500, None, 3), None, 9500, 1))
    return np.array(x) * np.where(t < hold, 1, np.exp(-(t - hold) / length)) * soft(len(t), 0.0012, 0.03) * 0.5


@kept
def shake(i=0):
    """A shaker. The beads need a moment to arrive: it is loudest 14 ms after it starts, so it is played that much early."""
    t = clock(0.11)
    e = np.where(t < 0.014, (t / 0.014) ** 2, np.exp(-(t - 0.014) / 0.022))
    return np.array([band(rng.standard_normal(len(t)), 3300, 8800) for _ in range(2)]) * e * soft(len(t), 0.001, 0.03) * 0.5


@kept
def rim():
    """A stick on the edge of a drum."""
    t = clock(0.12)
    x = np.sin(2 * np.pi * 1720 * t) * np.exp(-t / 0.009) + 0.7 * np.sin(2 * np.pi * 930 * t) * np.exp(-t / 0.014) + 0.4 * np.sin(2 * np.pi * 415 * t) * np.exp(-t / 0.02)
    return (x + 0.4 * band(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.003)) * soft(len(t), 0.0006, 0.04) * 0.6


@kept
def conga(m, slap=False):
    t = clock(0.4)
    d, ph = 0.035 if slap else 0.11, 2 * np.pi * np.cumsum(hz(m) * (1 + 0.10 * np.exp(-t / 0.012))) / SR
    x = np.sin(ph) * np.exp(-t / d) + 0.28 * np.sin(1.58 * ph) * np.exp(-t / (0.35 * d)) + 0.14 * np.sin(2.24 * ph) * np.exp(-t / (0.25 * d))
    return (x + (0.5 if slap else 0.2) * band(rng.standard_normal(len(t)), 700, 3600) * np.exp(-t / 0.006)) * soft(len(t), 0.0007, 0.1)


@kept
def cymbal(seconds=2.6):
    """A soft crash: the high part goes first."""
    t, x = clock(seconds), []
    for _ in range(2):
        n = rng.standard_normal(len(t))
        x.append(0.8 * band(n, 2600, 5200) * np.exp(-t / 0.62) + band(n, 5200, 10500) * np.exp(-t / 0.36))
    return np.array(x) * soft(len(t), 0.004, 0.6) * 0.4


# ----------------------------------------------------- strings, bars, players --
@kept
def bass(m, vel, length):
    """Round and simple: the overtones of a string through a filter that closes."""
    f, t, x = hz(m), clock(length + 0.05), 0
    cut = 230 + (260 + 480 * vel) * np.exp(-t / 0.08)
    for k in range(1, 17):
        x = x + np.sin(2 * np.pi * k * f * t) * k ** -0.8 / (1 + (k * f / cut) ** 2.4)
    return np.tanh(1.1 * x * (0.72 + 0.28 * np.exp(-t / 0.22))) * soft(len(t), 0.005, 0.045) * vel


@kept
def tines(m, vel, length):
    """Electric piano: a struck bar that sings, with a short bright start. Harder is brighter."""
    f, t = hz(m), clock(length + 0.45)
    tau, w = 1.7 * 2 ** ((60 - m) / 26), 2 * np.pi * f * t
    ring = 0.34 * np.exp(-t / (0.16 * tau)) + 0.66 * np.exp(-t / tau)
    bright = vel * (0.9 * np.exp(-t / 0.08) + 1.0 * np.exp(-t / (0.4 * tau))) + 0.3

    def bar(cents):
        p = w * 2 ** (cents / 1200)
        return np.sin(p + bright * np.sin(p + 0.4)) * ring

    x = bar(0) + 0.24 * vel * np.sin(7.03 * w) * np.exp(-t / 0.06) + 0.08 * vel * np.sin(4.02 * w) * np.exp(-t / 0.15)
    x = x + 0.22 * vel * np.sin(w + 1.3 * np.exp(-t / 0.2) * np.sin(9 * w)) * np.exp(-t / 0.45)  # the glassy part
    x = x + 0.06 * vel * band(rng.standard_normal(len(t)), 250, 1800) * np.exp(-t / 0.007)
    off = np.where(t < length, 1, np.exp(-(t - length) / 0.07)) * soft(len(t), 0.0022, 0.08)
    return np.array([x + 0.3 * bar(-3.5), x + 0.3 * bar(3.5)]) * off * (0.35 + 0.65 * vel) * 0.6


@kept
def piano(m, vel, length):
    """Three strings a note, slightly stiff, struck an eighth along, with the thud of the hammer. A sketch of a piano, but struck and not switched."""
    f, t = hz(m), clock(length + 0.35)
    k = np.arange(1, int(min(34, 9000 / f)) + 1)[:, None]
    stiff = 3.2e-4 * 2 ** ((m - 60) / 9)
    fk = f * k * np.sqrt(1 + stiff * k * k) / np.sqrt(1 + stiff)
    a = np.abs(np.sin(np.pi * k / 7.7)) * k ** -0.7 * np.exp(-fk / (1300 + 3200 * vel))
    tau = 2.4 * 2 ** ((60 - m) / 22) / (1 + 0.32 * (k - 1))
    fall = 0.7 * np.exp(-t / (0.22 * tau)) + 0.3 * np.exp(-t / tau)
    s = [(a * fall * np.sin(2 * np.pi * fk * 2 ** (c / 1200) * t + 0.7 * k)).sum(0) for c in (-0.7, 0.05, 0.75)]
    thud = 0.12 * vel * band(rng.standard_normal(len(t)), 180, 2200) * np.exp(-t / 0.009)
    off = np.where(t < length, 1, np.exp(-(t - length) / 0.055)) * soft(len(t), 0.0012, 0.08)
    return (np.array([s[1] + 0.75 * s[0] + 0.35 * s[2], s[1] + 0.75 * s[2] + 0.35 * s[0]]) + thud) * off * (0.3 + 0.7 * vel) * 0.62


@kept
def pluck(m, vel, ring=1.0):
    """A soft plucked string, somewhere between harp and guitar."""
    f, t = hz(m), clock(1.5 * ring + 0.1)
    k = np.arange(1, int(min(18, 9000 / f)) + 1)[:, None]
    fk, a = f * k * np.sqrt(1 + 1.1e-4 * k * k), np.abs(np.sin(np.pi * k * 0.29)) * k ** -1.0 * np.exp(-f * k / (2600 + 4200 * vel))
    tau = ring * 0.62 * (440 / f) ** 0.45 / (1 + 0.38 * (k - 1) ** 1.2)
    x = (a * np.exp(-t / tau) * np.sin(2 * np.pi * fk * t)).sum(0) + 0.09 * vel * band(rng.standard_normal(len(t)), 1200, 5000) * np.exp(-t / 0.004)
    return x * soft(len(t), 0.0014, 0.25 * ring) * (0.3 + 0.7 * vel)


def pad(notes, seconds, top=1100, cents=12):
    """Many players who are never quite together: every overtone is a narrow hump of noise (PADsynth, an idea of Paul Nasca)."""
    L = fft.next_fast_len(int((seconds + 0.2) * SR), real=True)
    f, mag = np.arange(L // 2 + 1) * SR / L, np.zeros(L // 2 + 1)
    for m in notes:
        f0 = hz(m)
        for k in range(1, int(7000 / f0) + 1):
            c, w = f0 * k, f0 * k ** 0.8 * (2 ** (cents / 1200) - 1)
            lo, hi = np.searchsorted(f, (c - 4 * w, c + 4 * w))
            mag[lo:hi] += (60 / m) ** 0.5 / k / (1 + (c / top) ** 2.2) * np.exp(-((f[lo:hi] - c) / w) ** 2) / np.sqrt(w)
    a, b = (fft.irfft(mag * np.exp(2j * np.pi * rng.random(len(f))), L)[:int(seconds * SR)] for _ in range(2))
    x = np.array([a + 0.35 * b, b + 0.35 * a])
    return 0.16 * x / np.sqrt((x ** 2).mean()) * np.sqrt(len(notes) / 4)


# ------------------------------------------------------------------ rooms --
def space(rt, seed, pre):
    """The echo of a room: noise that dies away in `rt` seconds, high notes first, and a few near walls."""
    r, t = np.random.default_rng(seed), clock(rt * 1.25)
    x = np.zeros((2, len(t)))
    for f, k, g in ((160, 1.0, 0.6), (320, 1.05, 0.9), (640, 1, 1), (1280, 0.94, 1), (2560, 0.8, 0.85), (5120, 0.58, 0.6), (9500, 0.38, 0.3)):
        x += g * band(r.standard_normal((2, len(t))), f / 1.42, f * 1.42) * np.exp(-6.91 * t / (rt * k))
    x *= 1 - np.exp(-t / 0.011)
    f, h = np.fft.rfftfreq(len(t), 1 / SR), np.abs(np.fft.rfft(x)) ** 2
    x /= np.sqrt(h[:, (f > 250) & (f < 2500)].mean())  # what goes in as loud as a voice comes out as loud
    for _ in range(9):
        x[r.integers(2), int(r.uniform(0.004, 0.045) * SR)] += r.choice((-1, 1)) * r.uniform(0.08, 0.2)
    return np.pad(x * soft(len(t), 0.0005, 0.2), ((0, 0), (int(pre * SR), 0))).astype(np.float32)


ROOM, HALL = space(0.8, 312, 0.006), space(2.6, 60614, 0.022)


def through(x, ir):
    return np.array([oaconvolve(x[c], ir[c])[:x.shape[1]] for c in (0, 1)], np.float32)


def echoes(x, step=0.375, keep=0.42, times=5):
    """Repeats that go from side to side and get darker."""
    out, y, d = np.zeros_like(x), band(x.mean(0), 260, 4200, 1), int(step * SR)
    for i in range(1, times + 1):
        y = band(y, None, 3800, 1) * keep
        for c, g in enumerate((0.9, 0.3) if i % 2 else (0.3, 0.9)):
            out[c, i * d:] += (g * y[:N - i * d]).astype(np.float32)
    return out


def sweep(t0, t1, f0, f1, shape=2.0):
    """Air that rises or falls from one height to another."""
    n, y = int((t1 - t0) * SR), 0
    u, x = np.arange(n) / n, rng.standard_normal((2, n))
    pos = np.log2(f0) + (np.log2(f1) - np.log2(f0)) * u
    for o in np.arange(np.log2(240), np.log2(9000), 0.5):
        y = y + band(x, 2 ** (o - 0.3), 2 ** (o + 0.3), 1) * np.exp(-((pos - o) / 0.55) ** 2) * 2 ** (-(o - 10) / 2)  # every height equally loud
    return y * u ** shape * soft(n, 0.05, 0.03)


# ---------------------------------------------------------------- playing --
bus = {k: np.zeros((2, N), np.float32) for k in ("kick", "clap", "hats", "perc", "bass", "keys", "piano", "pad", "pluck", "fx")}
score, kicks = [], []  # who plays which note from when to when, and every kick


def add(k, y, t, gain=1.0, pan=0.0):
    y = np.atleast_2d(y)
    i, a = int(round(t * SR)), 0.25 * np.pi * (1 + pan)
    o = max(0, -i)
    n = min(y.shape[1] - o, N - max(0, i))
    for c, g in enumerate((np.cos(a), np.sin(a))):
        bus[k][c, max(0, i):max(0, i) + n] += (gain * g * np.sqrt(2) * y[min(c, len(y) - 1), o:o + n]).astype(np.float32)


VOICE = {"bass": bass, "keys": tines, "piano": piano, "pluck": pluck}


def note(k, m, t, vel, length, gain=1.0, pan=0.0):
    """One note. For the plucked string, `length` is how long it rings compared with a normal one.
    Hands are never exact: three thousandths of a second and a little strength either way. Drums and bass are."""
    score.append((k, m, t, t + (0.35 * length if k == "pluck" else length)))
    if not READ:
        if k != "bass":
            t, vel = t + rng.uniform(-0.003, 0.003), vel * rng.uniform(0.94, 1.05)
        add(k, VOICE[k](m, round(vel * 25) / 25, round(length, 3)), max(0, t), gain, pan)


def chord(k, c, t, length, vel, spread=0.004, gain=1.0):
    """The notes a few thousandths of a second apart, like fingers, the top one a little harder."""
    for i, m in enumerate(c):
        note(k, m, t + i * spread, vel * (1 if i == len(c) - 1 else 0.9), length, gain, 0.4 * (i / max(1, len(c) - 1) * 2 - 1))


def bed(t0, t1, c, gain, top=1100, a=0.5, r=0.9, fade=1e9):
    """The pad under a stretch. With `fade` it dies away in about so many seconds."""
    score.extend(("pad", m, t0, t1) for m in c)
    if not READ:
        n = t1 - t0 + r
        add("pad", pad(c, n, top) * soft(int(n * SR), a, r) * np.exp(-clock(n) / fade), t0, gain)


def air(t0, t1, f0, f1, gain, shape=2.0):
    if not READ:
        add("fx", sweep(t0, t1, f0, f1, shape), t0, gain)


def crash(t, gain, seconds=2.6):
    if not READ:
        add("fx", cymbal(seconds), t, gain)


def backwards(k, c, t, seconds, gain):
    """The chord that is coming, played backwards out of its own echo, up to the moment it begins."""
    if READ:
        return
    y = np.zeros((2, int((seconds + 1) * SR)), np.float32)
    for m in c:
        x = VOICE[k](m, 0.6, 0.5)[:, :y.shape[1]]
        y[:, :x.shape[1]] += x.astype(np.float32)
    y = through(y, HALL)[:, :int(seconds * SR)][:, ::-1]
    y = y * np.linspace(0, 1, y.shape[1]) ** 1.5 * soft(y.shape[1], 0.05, 0.012)
    add("fx", y / np.abs(y).max(), t - seconds, gain)


def hit(t, v=1.0, dull=False):
    kicks.append((t, v * (0.45 if dull else 1)))
    if not READ:
        add("kick", kick(dull), t, v)


BEADS = (0.62, 0.34, 0.9, 0.42)  # how hard the shaker is on each sixteenth of a beat


def drums(bar, claps=1.0, hats=1.0, shaker=0.0, congas=0.0, ride=0.0, rims=0.0, steps=(0, 4, 8, 12), thin=(0, 0), rest=(0, 0), bare=None):
    """One bar. Between the two times in `thin` it holds back, between those in `rest` it is silent, and at `bare` nobody claps."""
    inside = lambda s, w: w[0] <= at(bar, s) < w[1]

    def play(k, s, y, gain, pan=0.0, early=0.0):
        if not READ and not inside(s, rest):
            add(k, y, at(bar, s) - early, gain, pan)

    for s in steps:
        if not inside(s, rest):
            hit(at(bar, s))
    for s in (4, 12):
        if claps and not inside(s, thin) and at(bar, s) != bare:
            play("clap", s, clap(bar % 3), claps, 0, 0.0105)
    for s in (2, 6, 10, 14):
        play("hats", s, hat((bar * 4 + s) % 5, 0.055, 0.045), hats * (1 if s % 8 == 6 else 0.88) * (0.45 if inside(s, thin) else 1), 0.12)
    for s in range(16):
        if shaker:
            play("hats", s, shake((bar * 7 + s) % 6), shaker * BEADS[s % 4] * rng.uniform(0.92, 1.05) * (0.65 if inside(s, thin) else 1), -0.22, 0.014)
        if ride and s % 4 != 2:
            play("hats", s, hat(9 + s % 3, 0.016), ride * (0.5 if s % 4 == 0 else 0.8), 0.28)
    for s, v in ((3, 0.8), (6, 0.4), (10, 1), (15, 0.5)) if bar % 2 else ((3, 0.8), (10, 1)):
        if rims:
            play("perc", s, rim(), rims * v, 0.35)
    if congas:
        two = ((2, 62, .35, True), (3, 62, .5), (7, 55, .65), (10, 62, .55), (14, 55, .75), (15, 55, .45))
        for s, m, g, *slap in two if bar % 2 else ((3, 62, .55), (6, 62, .35, True), (10, 62, .6), (11, 62, .4), (14, 55, .8)):
            play("perc", s, conga(m, *slap), congas * g, 0.3 if m == 62 else -0.25)


def roll(bar, hits, gain=1.0):
    """A small run on the congas into something new. Hits: step, pitch, how hard."""
    if not READ:
        for i, (s, m, v) in enumerate(hits):
            add("perc", conga(m), at(bar, s), gain * v, 0.25 - 0.1 * i)


def line(bar, notes, frm=0, to=16):
    """The bass. Notes: step, pitch, length in sixteenths, how hard."""
    for s, m, n, v in notes:
        if frm <= s < to:
            note("bass", m, at(bar, s), v, n / 8 - 0.012)


def deep(m, t0, t1, vel):
    """A bass note that comes and goes softly, under the calm parts."""
    score.append(("bass", m, t0, t1))
    if not READ:
        x = bass(m, vel, t1 - t0 + 0.25)
        add("bass", x * soft(len(x), 0.15, 0.35), t0)


FEEL = {  # where the chords fall: step, length, how hard
    "a": ((0, 2.6, .62), (3, 1.4, .42), (6, 4.2, .74), (11, 1.5, .42), (14, 1.5, .55)),
    "A": ((0, 2.6, .62), (3, 1.4, .42), (6, 2.2, .74), (9, 1.3, .4), (11, 1.5, .5), (14, 1.5, .55)),
    "b": ((3, 1.6, .52), (6, 4.4, .72), (11, 1.5, .42), (14, 1.4, .5)),
    "c": ((0, 2.6, .6), (3, 2.2, .5)),
    "d": ((8, 1.6, .5), (10, 3.2, .72), (14, 1.6, .55)),
    "p": ((0, 1.5, .72), (3, 1.4, .6), (6, 2.4, .8), (10, 1.3, .58), (13, 2.2, .74)),
    "q": ((0, 1.2, .66), (3, 1.4, .62), (5, 1.4, .58), (8, 1.8, .7), (11, 1.4, .6), (14, 1.6, .78)),
}


def comp(k, bar, c, feel, vel=1.0, frm=0, to=16):
    for s, n, v in FEEL[feel]:
        if frm <= s < to:
            chord(k, c, at(bar, s), n / 8 - 0.01, v * vel, 0.003)


# The tune: two notes up, a long fall, and up again halfway. The second time it starts lower and gets higher, once. Step from the first bar, pitch, how hard.
TUNE = ((2, 71, .55), (4, 76, .7), (7, 67, .85), (12, 74, .6), (16, 69, .7), (23, 74, .5), (26, 76, .6), (28, 71, .6),
        (34, 69, .55), (36, 79, .75), (39, 72, .85), (44, 74, .6), (48, 69, .7), (55, 72, .5), (58, 74, .65))


def tune(bar, up=0, vel=1.0, frm=0, to=64):
    for s, m, v in TUNE:
        if frm <= s < to:
            note("pluck", m + up, at(bar + s // 16, s % 16), v * vel, 1.0, 1.0, 0.18 if s % 3 else -0.18)


def plucks(notes, pan=0.0):
    for i, (t, m, v, *ring) in enumerate(notes):
        note("pluck", m, t, v, *(ring or [1.0]), 1.0, pan or 0.2 * (-1) ** i)


# ------------------------------------------------------------------ score --
# Chords for the right hand. The bass has the root.
CM9, AM9, FM9, DM9, G13 = (59, 62, 64, 67), (48, 59, 64, 67), (57, 60, 64, 67), (53, 60, 64, 69), (53, 57, 60, 64)
WALK_C = {
    "C": ((0, 36, 2.6, .95), (3, 36, 1.3, .62), (6, 36, 2.4, .82), (10, 31, 1.7, .72), (14, 35, 1.8, .74)),
    "Am": ((0, 33, 2.6, .95), (3, 33, 1.3, .62), (6, 33, 2.4, .82), (10, 40, 1.7, .70), (14, 31, 1.8, .76)),
    "F": ((0, 29, 2.6, 1.0), (3, 29, 1.3, .65), (6, 41, 2.2, .74), (10, 36, 1.7, .72), (14, 36, 1.8, .74)),
    "DmG": ((0, 38, 2.6, .90), (3, 38, 1.6, .62), (6, 33, 1.6, .74), (8, 31, 2.6, .95), (11, 31, 1.4, .65), (14, 33, 1.8, .76)),
}
WALK_F = {
    "F": ((0, 29, 2.6, 1.0), (3, 29, 1.3, .66), (6, 41, 1.7, .78), (8, 29, 1.6, .70), (10, 36, 1.7, .70), (14, 36, 1.8, .74)),
    "Dm": ((0, 38, 2.6, .92), (3, 38, 1.3, .62), (6, 38, 1.7, .78), (8, 26, 1.6, .70), (10, 33, 1.7, .74), (14, 36, 1.8, .74)),
    "Bb": ((0, 34, 2.6, .95), (3, 34, 1.3, .64), (6, 46, 1.7, .72), (8, 34, 1.6, .70), (10, 41, 1.7, .70), (14, 34, 1.8, .74)),
    "C": ((0, 36, 2.6, .95), (3, 36, 1.3, .64), (6, 48, 1.7, .70), (8, 36, 1.6, .70), (10, 43, 1.7, .70), (14, 31, 1.8, .76)),
    "Gm": ((0, 31, 2.6, 1.0), (3, 31, 1.3, .66), (6, 43, 1.7, .76), (8, 31, 1.6, .70), (10, 38, 1.7, .72), (14, 31, 1.8, .74)),
    "Am": ((0, 33, 2.6, .98), (3, 33, 1.3, .64), (6, 45, 1.7, .74), (8, 33, 1.6, .70), (10, 40, 1.7, .70), (14, 33, 1.8, .74)),
    "BbAm": ((0, 34, 2.6, .95), (3, 34, 1.3, .64), (6, 46, 1.7, .74), (8, 33, 2.6, .95), (11, 33, 1.3, .64), (14, 45, 1.7, .72)),
    "GmC": ((0, 31, 2.6, 1.0), (3, 31, 1.3, .66), (6, 43, 1.7, .74), (8, 36, 2.6, .95), (11, 36, 1.3, .64), (14, 48, 1.7, .72)),
}


def dawn():
    """0 to 8. The lake, and from 5.0 the first roofs in the sun."""
    bed(0, 3, (41, 48, 57, 64, 67), 0.62, 900, 1.5, 0.9)
    bed(3, 5, (40, 48, 55, 59, 67), 0.70, 1000, 0.6, 0.8)
    bed(5, 6.5, (38, 50, 57, 60, 64), 0.78, 1200, 0.5, 0.6)
    bed(6.5, 8, (43, 50, 57, 60, 64), 0.90, 1800, 0.4, 0.25)
    for m, a, b in ((41, 0.1, 3), (40, 3, 5), (38, 5, 6.5), (31, 6.5, 7.9)):
        deep(m, a, b, 0.42)
    chord("keys", DM9, 0.1, 2.7, 0.42, 0.05)
    chord("keys", (52, 59, 62, 67), 3.0, 1.9, 0.44, 0.04)
    chord("keys", DM9, 5.0, 1.4, 0.52, 0.02)
    chord("keys", G13, 6.5, 1.3, 0.55, 0.02)
    for t, m, v, n in ((1.0, 69, .44, .6), (1.5, 76, .54, .6), (2.0, 67, .62, 1.5), (3.5, 74, .52, .9), (4.25, 71, .48, 1.0)):
        note("keys", m, t, v, n)
    plucks([(5 + i / 4, m, 0.36 + 0.026 * i) for i, m in enumerate((62, 69, 72, 76, 72, 69, 67, 69, 72, 74, 76, 79))])
    air(6.0, 8.0, 500, 7000, 0.55)
    backwards("keys", CM9, 8.0, 1.5, 0.5)
    roll(3, ((13, 62, .3), (14, 62, .45), (15, 55, .65)))


def when(shots, shot, name):
    """The moments at which the game played a sound of this name, in seconds from the start of the shot, as the rig wrote them down."""
    f = Path(shots) / shot / "sound.json"
    heard = lambda e: e[1] == "play" and e[2][0] == name or name == "crack" and e[1] == "hiss" and e[2][0] == 1900  # the bat is made of single sounds now, this is its wood
    return [e[0] / 30 for e in json.loads(f.read_text()) if heard(e)] if f.exists() else []


def moments(shots):
    """What the music waits for: the bat on the ball, the beat on which the drums come back after it, and the last note, behind the goat.
    The drums come back with the hit if the ball is hit on a beat, else on the next one."""
    hit = min(25.9, 23 + (when(shots, "batting", "crack") or [0.5])[0])
    back = 23.0 if hit < 23.4 else round(hit * 2) / 2 if abs(hit * 2 - round(hit * 2)) < 0.1 else np.ceil(hit * 2 + 0.2) / 2
    bleat = 85 + max(when(shots, "goat", "bleat") or [0]) + 0.55  # that is how long a goat goes on
    print(f"the bat meets the ball at {hit:.2f}, the drums come back at {back:.1f}, the last note is at {min(87.65, max(87.5, bleat + 0.15)):.2f}"
          + (f". THE GOAT BLEATS UNTIL {bleat:.2f}, over that note" if bleat > 87.65 else ""))
    return hit, back, min(87.65, max(87.5, bleat + 0.15))


def groove_in_c():
    """8 to 40. Four bars go round four times."""
    together = abs(HIT - BACK) < 0.06
    for bar in range(4, 20):
        k, t, last = bar % 4, bar * 2, bar == 19
        train = 28 <= t < 33
        drums(bar, claps=t >= 12, hats=0.8 if t < 12 else 1, shaker=0 if t < 12 else 1.05 if train else 0.75, congas=0.6 if train else 0, rims=0 if t < 12 else 0.6,
              steps=(0, 4) if last else (0, 4, 8, 12), thin=(33, 37), rest=(23, BACK), bare=BACK if together else None)  # there the bat is the clap
        if bar in (11, 12):
            continue
        easy = 0.9 if bar in (17, 18) else 1
        g, top = (0.62, 1300) if t < 24 else (0.78, 1900)
        if k < 3:
            line(bar, WALK_C[("C", "Am", "F")[k]])
            comp("keys", bar, (CM9, AM9, FM9)[k], ("aba", "AbA")[bar // 4 % 2 == 0][k], easy)
            if t >= 16:
                bed(t, t + 2, ((55, 59, 64, 71), (57, 64, 67, 71), (53, 57, 64, 72))[k], g, top, 0.25, 0.35)
        elif not last:
            line(bar, WALK_C["DmG"])
            comp("keys", bar, DM9, "c")
            comp("keys", bar, G13, "d")
        if k == 3 and t >= 16:
            bed(t, t + 1, (53, 57, 60, 69), g, top, 0.2, 0.25)
            bed(t + 1, t + 2, (53, 60, 62, 69, 72), g, top, 0.2, 0.3)
    # The pitcher winds up at 23.0, and nobody breathes until the bat meets the ball. Then the ball flies, and the drums with it.
    hush, k = HIT - 0.08, int(round((BACK - 24) * 8))
    line(11, WALK_C["DmG"], 0, 8)
    comp("keys", 11, DM9, "c")
    bed(22, 23, (53, 57, 60, 69), 0.62, 1300, 0.2, 0.25)
    if BACK > 23:
        chord("keys", G13, 23.0, hush - 23.05, 0.6, 0.02)
        deep(31, 23.0, hush - 0.1, 0.6)
        bed(23, hush, (53, 60, 62, 69, 72), 0.62, 2600, 0.3, 0.1)
        air(23.0, hush, 350, 5000, 0.5)
        for i in range(int(np.ceil((hush - 23) * 8))):
            if i % 4 == 0 and 23 + i / 8 < HIT - 0.2:
                hit(23 + i / 8, 0.5 + 0.015 * i, True)
            if not READ:
                add("hats", shake(i % 6), 23 + i / 8 + (SWING if i % 2 else 0) - 0.014, (0.3 + 0.025 * i) * BEADS[i % 4], -0.22)
    else:
        line(11, WALK_C["DmG"], 8)
        comp("keys", 11, G13, "d")
    if 23 < BACK < 24:
        note("bass", 31, BACK, 1.0, 0.22)
        chord("keys", G13, BACK, 0.22, 0.8)
        line(11, WALK_C["DmG"], k + 18)
        comp("keys", 11, G13, "d", 1, k + 18)
    if 0 < k < 16:
        note("bass", 36, BACK, 1.0, 0.31)
        chord("keys", CM9, BACK, 0.34, 0.8)
    if k < 16:
        line(12, WALK_C["C"], k + 3 if k > 0 else 0)
        comp("keys", 12, CM9, "a", 1, k + 3 if k > 0 else 0)
        bed(max(24, BACK), 26, (55, 59, 64, 71), 0.78, 1900, 0.1, 0.35)
    up = BACK if BACK > 23 else np.ceil(HIT * 8) / 8
    plucks([(up + i / 8, m, 0.62 + 0.05 * i) for i, m in enumerate((67, 71, 74, 76, 79, 83))])
    crash(24 if BACK == 23 else BACK + 0.5 * together, 0.9)
    # The last bar lets go.
    line(19, ((0, 38, 3.4, .9), (4, 33, 1.6, .7), (6, 38, 1.6, .7), (8, 31, 6.5, .8)))
    chord("keys", DM9, at(19), 0.42, 0.62)
    chord("keys", DM9, at(19, 6), 0.2, 0.5)
    chord("keys", G13, at(19, 8), 0.95, 0.6, 0.015)
    tune(8, vel=0.9, frm=16)  # from 18.0, up over the stands of Wrigley Field
    tune(12, frm=16)
    tune(16, vel=0.8, to=8)
    for t, g in ((8, 0.8), (12, 0.6), (15, 0.4), (18, 0.6), (28, 0.5), (37, 0.5)):
        crash(t, g)
    roll(7, ((4, 62, .4), (6, 62, .5), (7, 55, .6)))
    roll(18, ((4, 62, .4), (6, 62, .5), (7, 55, .6)))
    air(38.6, 40, 3500, 700, 0.35, 1.2)
    backwards("keys", FM9, 40.0, 1.0, 0.55)


def golden_hour():
    """40 to 52. Every shot has its own chord: the cast, the bite at 43.0, the fish at 45.0, the zoo at 48.0."""
    bed(40, 43, (41, 48, 57, 64, 67), 0.92, 1200, 0.35, 0.7)
    bed(43, 45, (38, 53, 57, 60, 69), 0.60, 800, 0.5, 0.5)
    bed(45, 48, (36, 48, 55, 59, 64, 74), 1.0, 1800, 0.25, 0.8)
    bed(48, 50, (46, 53, 57, 62, 72), 0.86, 1500, 0.4, 0.5)
    bed(50, 52, (48, 53, 58, 62, 67), 0.95, 2000, 0.3, 0.2)
    for m, a, b in ((41, 40, 43), (38, 43, 45), (36, 45, 48), (34, 48, 50), (36, 50, 51.9)):
        deep(m, a, b, 0.45)
    chord("keys", FM9, 40.0, 2.8, 0.54, 0.035)
    chord("keys", DM9, 43.0, 1.8, 0.38, 0.03)
    chord("keys", (52, 59, 62, 67), 45.0, 1.4, 0.6, 0.02)
    chord("keys", (55, 59, 62, 64), 46.5, 1.4, 0.46, 0.02)
    for t, n, v in ((48.0, 0.9, .5), (at(24, 11), 0.5, .44)):
        chord("keys", (57, 60, 62, 65), t, n, v, 0.01)
    for t, n, v in ((50.0, 0.9, .54), (at(25, 11), 0.5, .58)):
        chord("keys", (58, 62, 65, 67), t, n, v, 0.01)
    plucks([(40.5, 69, .55), (41.0, 76, .68), (41.5, 67, .8), (42.25, 72, .5), (42.5, 74, .55),
            (43.0, 69, .38), (43.5, 69, .32), (44.0, 62, .42),  # wait for it
            (45.0, 67, .6), (45.125, 71, .62), (45.25, 74, .66), (45.375, 76, .7), (45.5, 79, .85), (46.25, 76, .6), (46.5, 74, .6), (47.0, 71, .55), (47.5, 67, .5)])
    plucks([(at(24, i), m, 0.46 + 0.1 * (i % 4 == 0), 0.42) for i, m in enumerate((65, 69, 72, 69, 74, 72, 69, 72, 65, 69, 72, 69, 77, 74, 72, 69))])  # small feet
    plucks([(at(25, i), m, 0.5 + 0.022 * i, 0.42) for i, m in enumerate((65, 70, 74, 70, 77, 74, 70, 74, 67, 70, 74, 77, 74, 77, 79, 81))])
    # The lift, from 50.0.
    for s, v in ((0, 0.4), (4, 0.5), (8, 0.62), (12, 0.75)):
        hit(at(25, s), v, True)
    if not READ:
        for i in range(16):
            add("hats", shake(i % 6), at(25, i) - 0.014, (0.2 + 0.6 * i / 16) * BEADS[i % 4], -0.2)
        for s, v in ((8, 0.3), (12, 0.45), (14, 0.5), (15, 0.65)):
            add("clap", clap(1), at(25, s) - 0.0105, v)
    air(50, 52, 350, 8000, 0.6)
    backwards("piano", (64, 67, 69, 72), 52.0, 1.0, 0.5)


def groove_in_f():
    """52 to 76, with more in it. A chord for each game until 60, then the hours go by, clothes change at 66 and vehicles at 72."""
    top = {"F": (64, 67, 69, 72), "Dm": (60, 65, 69, 76), "Bb": (62, 65, 69, 74), "C": (58, 62, 65, 72), "Gm": (58, 62, 65, 69), "Am": (60, 64, 67, 72), "C6": (60, 64, 67, 74)}
    low = {"F": (57, 60, 64), "Dm": (53, 57, 60), "Bb": (53, 58, 62), "C": (53, 58, 62), "Gm": (53, 58, 62), "Am": (52, 55, 60), "C6": (55, 60, 64)}
    wide = {"F": (53, 60, 64, 69, 79), "Dm": (50, 57, 65, 69, 76), "Bb": (53, 58, 62, 69, 74), "C": (55, 58, 65, 67, 74), "Gm": (55, 58, 65, 69, 74), "Am": (52, 60, 64, 67, 76), "C6": (55, 60, 64, 69, 74)}
    for i, r in enumerate(("F", "Dm", "Bb", "C", "Gm", "Am", "Bb", "C", "F", "Dm")):
        bar, t = 26 + i, 52 + 2 * i
        drums(bar, hats=1.05, shaker=0.95, congas=0.8, ride=0.45 if t < 60 else 0.7, rims=0.5)
        line(bar, WALK_F[r])
        bed(t, t + 2, wide[r], 0.80, 1900 + 110 * i, 0.2, 0.3)
        chord("keys", low[r], at(bar, 6), 0.55, 0.6)
        if t != 66 and t != 68:
            comp("piano", bar, top[r], "pq"[i % 2])
    comp("piano", 34, top["F"], "d")
    rise = ((58, 62, 65, 70), (62, 65, 67, 74), (65, 67, 70, 77), (67, 70, 74, 79), (64, 69, 72, 76), (69, 72, 76, 79))
    for i, c in enumerate(rise):  # 66.0 to 68.5, a chord a beat, each a little higher
        chord("piano", c, 66 + i / 2, 0.24, 0.66 + 0.03 * i, 0.002)
        if i % 2 == 0 and not READ:
            add("clap", clap(1), 66 + i / 2 - 0.0105, 0.45)
    for bar, two in ((36, ("Bb", "Am")), (37, ("Gm", "C6"))):  # four vehicles, a second each. The flying L car hums an E and a B
        drums(bar, hats=1.05, shaker=0.95, congas=0.8, ride=0.7, steps=(0, 4, 8, 12) if bar == 36 else (0, 4, 8, 12, 14))
        line(bar, WALK_F["BbAm" if bar == 36 else "GmC"])
        for h, r in enumerate(two):
            bed(bar * 2 + h, bar * 2 + h + 1, wide[r], 0.95, 3000, 0.12, 0.2)
            chord("keys", low[r], at(bar, 8 * h), 0.7, 0.7)
            for s, n, v in ((0, 1.6, .85), (3, 1.4, .68), (6, 1.8, .78)):
                chord("piano", top[r], at(bar, 8 * h + s), n / 8 - 0.01, v, 0.003)
    tune(26, 5)
    run = ((67, 69, 74, 77), (69, 72, 76, 79), (69, 74, 77, 81))
    plucks([(at(30, i), run[i // 16][(0, 1, 2, 3, 2, 1, 2, 1)[i % 8]], 0.6 if i % 4 == 0 else 0.46, 0.4) for i in range(48)])  # the clock runs from 60 to 66
    plucks([(69.0, 76, .6), (69.25, 79, .55), (69.5, 81, .9), (70.25, 79, .55), (70.5, 84, .95), (71.0, 81, .65), (71.25, 79, .55), (71.5, 76, .6)])  # the pin drops at 69.5, one stands there at 70.5
    plucks([(72.0, 81, .85), (72.75, 74, .55), (73.0, 79, .85), (73.75, 72, .55), (74.0, 77, .85), (74.75, 74, .55), (75.0, 74, .75), (75.25, 76, .7), (75.5, 79, .8), (75.75, 81, .9)])
    for t, g in ((52, 0.9), (54, 0.35), (56, 0.35), (58, 0.35), (60, 0.8), (66, 0.5), (69, 0.5), (70.5, 0.5), (72, 0.8), (73, 0.4), (74, 0.4), (75, 0.4), (76, 0.7)):
        crash(t, g)
    for t in (58.75, 67.75, 74.6):
        air(t, t + 1.25, 600, 7500, 0.4)
    roll(29, ((12, 55, .5), (13, 62, .4), (14, 62, .5), (15, 55, .6)))
    roll(37, ((10, 62, .6), (11, 62, .5), (12, 55, .8), (13, 62, .5), (14, 62, .65), (15, 55, .85)), 0.8)


def small_door():
    """76 to 80. Three notes for three locks, and a slow heart."""
    bed(76, 78, (38, 50, 57, 60, 69), 0.80, 900, 0.25, 0.6)
    bed(78, 79, (46, 53, 57, 62, 69), 0.78, 1100, 0.3, 0.4)
    bed(79, 80, (48, 53, 58, 62, 69), 0.84, 1700, 0.25, 0.2)
    chord("keys", (53, 60, 64, 69), 76.0, 1.8, 0.52, 0.03)
    chord("keys", (57, 62, 65, 69), 78.0, 0.9, 0.44, 0.03)
    chord("keys", (58, 62, 65, 69), 79.0, 0.9, 0.48, 0.02)
    for m, a, b in ((38, 76, 78), (34, 78, 79), (36, 79, 79.9)):
        deep(m, a, b, 0.55)
    plucks([(76.5, 76, .6, 1.4), (77.0, 81, .62, 1.4), (77.5, 74, .68, 1.7)])  # the tune begins, and stops before its fall
    for t in (76, 77, 78, 79):
        hit(t, 0.62 if t == 76 else 0.5, True)
    air(78.6, 80, 500, 5000, 0.35)
    backwards("piano", (64, 67, 69, 72), 80.0, 1.4, 0.55)


def title():
    """80 to 85.5. One chord, and the tune once more, slowly."""
    hit(80.0, 0.9)
    crash(80.0, 0.6, 4.0)
    bed(80, 85, (41, 48, 57, 60, 64, 67, 72), 1.35, 2200, 0.12, 0.6, 2.6)
    note("bass", 29, 80.0, 0.8, 1.2)
    deep(41, 80.8, 85, 0.35)
    chord("piano", (41, 53, 60, 64, 69), 80.0, 5.2, 0.74, 0.012)
    chord("keys", (57, 64, 67, 72), 80.0, 5.2, 0.64, 0.02)
    plucks([(80.5, 76, .62, 1.7), (81.0, 81, .7, 1.7), (81.5, 72, .8, 2.0), (82.5, 79, .58, 2.0), (83.5, 72, .45, 2.0)])


def rubs():
    """Notes that sound together a semitone apart, or an octave more: they would sound out of tune."""
    s, seen = sorted(score, key=lambda e: e[2]), set()
    for i, (k, m, a, b) in enumerate(s):
        for q, n, c, d in s[i + 1:]:
            if c > b - 0.06:
                break
            if abs(m - n) in (1, 13, 25) and min(b, d) - c > 0.06 and (key := (k, m, q, n, int(c))) not in seen:
                seen.add(key)
                yield f"{c:6.2f} s  {k} {m} and {q} {n}"


# -------------------------------------------------------------------- mix --
LEVEL = {"kick": -11.5, "clap": -4.0, "hats": -11.5, "perc": -12.0, "bass": -11.5, "keys": -17.0, "piano": -17.5, "pad": -11.0, "pluck": -15.0, "fx": -9.5}
CUT = {"clap": 420, "hats": 3500, "perc": 130, "keys": 150, "piano": 170, "pad": 130, "pluck": 240, "fx": 250}  # below this only kick and bass
RIDE = {  # louder and softer over the film, in dB
    "keys": ((0, 3), (5, 1.5), (8, 0), (40, 0), (40.1, 1), (52, 1), (52.1, 0), (88, 0)),
    "pad": ((0, 2.5), (5, 1), (8, 0), (88, 0)),
    "pluck": ((0, -4), (7.9, -3), (8, -1), (40, -1), (40.1, -3.5), (45, -3.5), (50, -3.5), (52, -1.5), (52.1, 0), (76, 0), (76.1, -2.5), (88, -2.5)),
}
DUCK = {"bass": 0.55, "keys": 0.26, "piano": 0.18, "pad": 0.42, "pluck": 0.15, "fx": 0.2, "room": 0.3}  # how far each steps back for a kick
NEAR = {"kick": 0.03, "clap": 0.35, "hats": 0.10, "perc": 0.35, "keys": 0.25, "piano": 0.30, "pluck": 0.20}  # sent into the small room
FAR = {"clap": 0.08, "keys": 0.30, "piano": 0.12, "pad": 0.30, "pluck": 0.45, "fx": 0.30}  # and into the hall


SHUT = ((0, 0), (84.6, 0), (85.0, -9), (85.3, -30), (85.45, -140), (88, -140))  # a hand on the strings: silence at 85.5


def lane(points):
    """Loudness over the film in dB, straight between the points."""
    t, v = np.array(points, float).T
    return db(np.interp(np.arange(N) / SR, t, v)).astype(np.float32)


def dips(depth):
    """1, and less for a moment after every kick: down in 6 ms, back within a quarter of a second."""
    t = clock(0.26)
    shape = np.minimum(1, t / 0.006) * np.where(t < 0.05, 1, 0.5 + 0.5 * np.cos(np.pi * np.clip((t - 0.05) / 0.21, 0, 1)))
    g = np.ones(N, np.float32)
    for s, v in kicks:
        i = int(round(s * SR))
        g[i:i + len(shape)] = np.minimum(g[i:i + len(shape)], 1 - depth * min(1, v) * shape[:N - i])
    return g


def wander(x):
    """A copy that comes 9 to 14 ms late, never the same on both sides."""
    n, i = x.shape[1], np.arange(x.shape[1])
    late = lambda side: SR * (0.0115 + 0.0025 * np.sin(2 * np.pi * 0.55 * i / SR + side))
    return np.array([np.interp(i - late(c * np.pi * 0.6), i, x[1 - c]) for c in (0, 1)], np.float32)


def limit(x, ceiling, step=48, look=5, back=0.16):
    """Hold the peaks under the ceiling, between the samples too. It looks a few milliseconds ahead and lets go slowly, so the wave itself is never bent."""
    p = np.max([np.abs(resample_poly(c, 4, 1)).reshape(-1, step * 4).max(1) for c in x], 0)
    g, k, v = np.minimum(1, ceiling / np.maximum(p, 1e-9)), 1 - np.exp(-step / SR / back), 1.0
    g = minimum_filter1d(g, 2 * look + 3)
    for i, want in enumerate(g):
        v = want if want < v else v + (want - v) * k
        g[i] = v
    w = np.hanning(2 * look + 3)[1:-1]
    g = np.convolve(np.pad(g, look, "edge"), w / w.sum(), "valid")
    return x * np.interp(np.arange(x.shape[1]), np.arange(len(g)) * step + step / 2, g).astype(np.float32), g


def write(path, x):
    """24 bit WAV."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    i = (np.clip(x, -1, 1).T * 8388607).round().astype("<i4")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2), w.setsampwidth(3), w.setframerate(SR)
        w.writeframes(i.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())


def mix():
    """One instrument after another, each at its place, then the rooms they stand in and the dry note."""
    near, far = np.zeros((2, N), np.float32), np.zeros((2, N), np.float32)
    shimmer = 0.09 * np.sin(2 * np.pi * 4 * np.arange(N) / SR).astype(np.float32)
    for k in list(bus):
        x = bus.pop(k) * np.float32(db(LEVEL[k]))
        if k in CUT:
            x = band(x, CUT[k]).astype(np.float32)
        if k in ("clap", "hats", "fx"):  # nothing hisses
            x = band(x, None, 8500, 1).astype(np.float32)
        if k == "keys":  # through its amplifier: a wandering copy on each side, and the slow shimmer from left to right
            x = (x + 0.32 * wander(x)) * np.array([1 + shimmer, 1 - shimmer])
        if k in RIDE:
            x = x * lane(RIDE[k])
        if k == "pluck":
            x = x + echoes(x) * lane(((0, -7), (8, -7), (8.1, -11), (40, -11), (40.1, -7), (52, -8), (52.1, -13), (76, -13), (76.1, -6), (88, -6)))
        x = x * dips(DUCK.get(k, 0))
        near += NEAR.get(k, 0) * x
        far += FAR.get(k, 0) * x
        yield k, x * lane(SHUT)
    far *= lane(((0, 3), (8, 3), (8.2, -3), (39.5, -3), (40, 3), (51.5, 3), (52.2, -4), (75.8, -4), (76.2, 3), (88, 3)))
    yield "room", band(through(near, ROOM) + through(far, HALL), 190).astype(np.float32) * dips(DUCK["room"]) * lane(SHUT)
    y = pluck(53, 0.8, 0.45)
    i = int(LAST * SR)
    y = 0.3 * y[:N - i] * soft(min(len(y), N - i), 0.001, 0.12)
    yield "last", np.pad(y, (i, N - i - len(y)))[None].repeat(2, 0).astype(np.float32)


def main():
    global READ, HIT, BACK, LAST
    p = argparse.ArgumentParser()
    p.add_argument("out", nargs="?", default=OUT / "music.wav")
    p.add_argument("--stems", help="write every instrument by itself into this folder too")
    p.add_argument("--check", action="store_true", help="only read the score, and name notes that rub against each other")
    p.add_argument("--shots", default=OUT, help="where the filmed shots are: the music waits for the bat and for the goat")
    o = p.parse_args()
    READ, (HIT, BACK, LAST) = o.check, moments(o.shots)
    for part in (dawn, groove_in_c, golden_hour, groove_in_f, small_door, title):
        part()
    if o.check:
        print("\n".join(rubs()) or "nothing rubs", f"\n{len(score)} notes, {len(kicks)} kicks")
        return
    for f in KEPT:
        f.cache_clear()
    x = np.zeros((2, N), np.float32)
    for k, y in mix():
        x += y
        if o.stems:
            write(Path(o.stems) / f"{k}.wav", y)
    x, held = limit(band(x, 22, None, 1).astype(np.float32), db(-3))
    write(o.out, x)
    print(f"{o.out}: {x.shape[1] / SR:.3f} s, peak {20 * np.log10(np.abs(x).max()):.1f} dB, held back by more than 1 dB for {np.mean(held < db(-1)) * SECONDS:.1f} s, at most {-20 * np.log10(held.min()):.1f} dB (at {held.argmin() / len(held) * SECONDS:.2f} s)")


if __name__ == "__main__":
    main()
