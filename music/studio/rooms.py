"""Rooms and machines: what a sound passes through on its way. Every effect is a function that is set up first and then used on a part:

    piano = t.part("felt", fx=[tape(wow=0.6), chorus(0.3)])

An effect takes stereo sound and the part it belongs to (for tempo, seed and drum hits) and gives stereo sound of the same length.
"""
from functools import lru_cache

import numpy as np
from scipy.signal import oaconvolve, resample_poly, sosfilt

from .dsp import F, SR, TAU, _rbj, band, clock, curve, db, dice, drift, eq, noise, pan, soft, warp

# ------------------------------------------------------------------ rooms --
# Seconds until it is gone, seconds before it starts, how slowly it swells, how much shorter the high notes are, near walls, how far left and right differ.
ROOMS = {
    "room": (0.75, 0.004, 0.004, 0.75, 14, 0.8),  # a living room with books
    "plate": (1.9, 0.008, 0.003, 0.95, 0, 1.0),  # a sheet of steel in a cellar: dense and bright, for drums and plucks
    "hall": (3.0, 0.024, 0.030, 0.62, 9, 1.0),  # wood, some hundred seats
    "church": (5.6, 0.034, 0.055, 0.50, 6, 1.0),  # stone
    "sky": (10.0, 0.050, 0.35, 0.42, 0, 1.0),  # no walls at all: it opens slowly behind the note
}


@lru_cache(None)
def space(name, take=0):
    """The answer of a room to a click: noise that dies away, high notes first, and a few near walls. Low notes are the same left and right."""
    rt, pre, swell, dark, walls, wide = ROOMS[name]
    r, t = dice("space", name, take), clock(min(rt * 1.15, 9.5))
    x = np.zeros((2, len(t)), F)
    for f, k, g in ((62, 0.9, 0.35), (125, 1.05, 0.6), (250, 1.08, 0.9), (500, 1, 1), (1000, 0.95, 1), (2000, 0.8, 0.85), (4000, 0.6, 0.62), (8000, 0.42, 0.36), (13500, 0.3, 0.12)):
        k = k if f <= 1000 else 1 - (1 - k) * (1 - dark) / 0.38 if dark > 0.62 else k * (dark / 0.62) ** np.log2(f / 1000)
        n = noise(len(t), r, ch=2)
        n[1] = n[0] if f < 200 else wide * n[1] + (1 - wide) * n[0]
        x += g * band(n, f / 1.42, min(f * 1.42, 19000)) * np.exp(-6.91 * t / (rt * k)).astype(F)
    x *= (1 - np.exp(-t / swell)).astype(F)
    f, h = np.fft.rfftfreq(len(t), 1 / SR), np.abs(np.fft.rfft(x)) ** 2
    x /= np.sqrt(h[:, (f > 250) & (f < 2500)].mean())  # what goes in comes out as loud
    for _ in range(walls):
        at = r.uniform(0.004, 0.012 + 0.012 * rt)
        for c, late in ((0, 0), (1, r.uniform(-0.0006, 0.0006))):
            i = int((at + late) * SR)
            x[c, i:i + 24] += (r.choice((-1, 1)) * r.uniform(0.05, 0.16) * np.hanning(24) * 0.35).astype(F)
    return np.pad(x * soft(len(t), 0.0005, 0.3 * rt), ((0, 0), (int(pre * SR), 0)))


def echo_of(x, name, r):
    """x in one of the rooms. The large ones breathe: two takes of the same room, and the sound wanders slowly from one to the other."""
    n, two = x.shape[1], ROOMS[name][0] > 2
    out = np.array([oaconvolve(x[c], space(name)[c])[:n] for c in (0, 1)], F)
    if two:
        w = 0.25 * np.pi * (1 + np.clip(0.8 * drift(n, 0.08, r), -1, 1)).astype(F)
        for c in (0, 1):
            out[c] = out[c] * np.cos(w) + (oaconvolve(x[c], space(name, 1)[c])[:n] * np.sin(w)).astype(F)
    return out


def repeats(x, seconds, keep=0.42, times=6, low=260, high=3600, r=None, wow=0.4):
    """A tape echo: repeats that go from side to side, each darker than the last, on a tape that does not run quite evenly."""
    out, y, d = np.zeros_like(x), band(x.mean(0), low, high * 1.2, 1), int(seconds * SR)
    if wow and r is not None:
        y = warp(y, np.arange(len(y)) + 40 * wow * drift(len(y), 0.4, r) - 60 * wow)
    for i in range(1, times + 1):
        if i * d >= len(y):
            break
        y = band(y, None, high, 1) * F(keep if i > 1 else 1)
        for c, g in enumerate((0.92, 0.38) if i % 2 else (0.38, 0.92)):
            out[c, i * d:] += g * y[:len(y) - i * d]
    return out


# --------------------------------------------------------------- machines --
def tape(wow=0.5, flutter=0.5, drive=0.3, age=0.4):
    """An old tape recorder. `wow` is how much the pitch sways (1 is a cassette left in a car), `drive` how hard it is hit, `age` how much of the top is gone."""
    def run(x, p):
        n, r = x.shape[1], dice("tape", p.name, p.track.seed)
        at = np.arange(n, dtype=float)
        at += wow * (75 * drift(n, 0.16, r) + 13 * np.sin(TAU * (0.62 * at / SR + 0.15 * drift(n, 0.1, r)))) + flutter * (0.5 * drift(n, 7, r) + 0.25 * np.sin(TAU * 11.3 * at / SR)) - 200 * wow
        x = warp(x, at)
        if drive:
            top = np.sqrt((x ** 2).mean()) * 4.5 / (0.25 + drive) + 1e-9
            x = (np.tanh(x / top + 0.06) - np.tanh(0.06)).astype(F) * F(top)
        return eq(x, ("bell", 78, 1.5 * age, 0.9), ("high", 5200, -7 * age, 0.6)) if age else x
    return run


def chorus(depth=0.5, rate=0.55):
    """The two buttons on a synthesizer of 1982: a late copy on each side whose distance sways, against each other."""
    def run(x, p):
        n = x.shape[1]
        t = np.arange(n, dtype=float)
        tri = lambda q: 2 * np.abs(2 * ((rate * t / SR + q) % 1) - 1) - 1
        mono = band(x.mean(0), None, 9000, 1)
        wet = np.array([warp(mono, t - SR * (0.0036 + 0.0017 * tri(q))) for q in (0.0, 0.5)])
        return (x + depth * wet) / np.sqrt(1 + 0.6 * depth ** 2).astype(F)
    return run


def wander(depth=0.32, ms=11.5, sway=2.5, rate=0.55):
    """A copy that comes late from the other side, never the same: makes a single line wide. The amplifier of the trailer's electric piano."""
    def run(x, p):
        i = np.arange(x.shape[1], dtype=float)
        late = [SR / 1000 * (ms + sway * np.sin(TAU * rate * i / SR + c * np.pi * 0.6)) for c in (0, 1)]
        return x + F(depth) * np.array([warp(x[1 - c], i - late[c]) for c in (0, 1)])
    return run


def tremolo(rate=4.6, depth=0.3, sides=True):
    """Louder and softer, or with `sides` from left to right as in a suitcase piano."""
    def run(x, p):
        w = depth * np.sin(TAU * rate * np.arange(x.shape[1]) / SR + 0.8 * drift(x.shape[1], 0.1, dice("trem", p.name)))
        return (x * np.array([1 + w, 1 - w if sides else 1 + w])).astype(F)
    return run


def leslie(speed=((0, 0.75),), drive=0.25):
    """A speaker that turns. `speed` in turns a second over (bar, turns); 0.75 is slow, 6.6 fast."""
    def run(x, p):
        n = x.shape[1]
        t = [(p.track.time(b * p.track.meter), v) for b, v in speed]
        w = curve(n, t if len(t) > 1 else [(0, t[0][1]), (1, t[0][1])])
        w = np.convolve(np.pad(w[::64], 700, "edge"), np.hanning(1401) / 700, "valid")[: len(w[::64])]
        turn = TAU * np.cumsum(np.interp(np.arange(n), np.arange(len(w)) * 64, w)) / SR
        m = x.mean(0)
        if drive:
            top = np.sqrt((m ** 2).mean()) * 5 / (0.3 + drive) + 1e-9
            m = (np.tanh(m / top + 0.1) - np.tanh(0.1)).astype(F) * F(top)
        lo, i = band(m, None, 800), np.arange(n, dtype=float)
        hi, out = m - lo, []
        for side in (-1, 1):
            a = np.sin(turn + side * 1.2)
            out.append(warp(hi, i - 22 + 15 * a) * (0.72 + 0.28 * a) + lo * (1 + 0.14 * np.sin(0.86 * turn + side * 0.9)))
        return np.array(out, F)
    return run


def drive(amount=0.5, tone=6000):
    """A small amplifier turned up. It bends the loud moments and leaves the soft ones."""
    def run(x, p):
        y = np.array([resample_poly(c, 2, 1) for c in x], F)
        top = np.sqrt((y ** 2).mean()) * 4 / (0.2 + amount) + 1e-9
        y = (np.tanh(y / top + 0.12) - np.tanh(0.12)) * top
        return band(np.array([resample_poly(c, 1, 2)[:x.shape[1]] for c in y], F), 25, tone, 1)
    return run


def sweep(*points, res=0.0):
    """A lowpass filter that moves: (bar, Hz) points, straight lines in between. `res` up to 1 makes it whistle a little."""
    def run(x, p):
        n, B = x.shape[1], 128
        t, f = np.array([(p.track.time(b * p.track.meter), np.log2(h)) for b, h in points]).T
        cut = 2 ** np.interp(np.arange(0, n, B) / SR, t, f)
        out, z = np.empty_like(x), None
        for i, c in enumerate(cut):
            w = TAU * min(c, 18000) / SR
            q, s = 0.7 + 2.2 * res, np.sin(w)
            al, k = s / (2 * q), np.cos(w)
            sos = np.array([[(1 - k) / 2, 1 - k, (1 - k) / 2, 1 + al, -2 * k, 1 - al]]) / (1 + al)
            sos = np.concatenate((sos, sos)) if res else sos
            if z is None:
                z = np.zeros((len(sos), 2, 2))
            out[:, i * B:(i + 1) * B], z = sosfilt(sos, x[:, i * B:(i + 1) * B], zi=z)
        return out
    return run


def tone(*moves):
    """Tone controls: ("low" | "high" | "bell", Hz, dB, width) each."""
    return lambda x, p: eq(x, *moves)


def ducks(depth=0.5, back=0.25, who="kick"):
    """Steps back for a moment after every kick and comes up again, which makes house music breathe. `who` is the part that pushes."""
    def run(x, p):
        s = clock(back + 0.01)
        shape = np.minimum(1, s / 0.006) * np.where(s < 0.05, 1, 0.5 + 0.5 * np.cos(np.pi * np.clip((s - 0.05) / (back - 0.04), 0, 1)))
        g = np.ones(x.shape[1], F)
        for t, v in p.track.hits(who):
            i = int(round(t * SR))
            if 0 <= i < len(g):
                k = min(len(shape), len(g) - i)
                g[i:i + k] = np.minimum(g[i:i + k], 1 - depth * min(1, v) * shape[:k])
        return x * g
    return run


def width(k):
    """0 is mono, 1 as it is, 1.4 wider."""
    def run(x, p):
        m, s = x.mean(0), 0.5 * (x[0] - x[1]) * F(k)
        return np.array([m + s, m - s])
    return run


def squash(x, over=-18.0, ratio=2.0, attack=0.02, release=0.25, knee=6.0):
    """A gentle hand on the fader: what is louder than `over` dB grows only by 1/ratio."""
    B = 64
    k = x.shape[1] // B + 1
    e = np.pad((x ** 2).mean(0), (0, k * B - x.shape[1])).reshape(k, B).mean(1)
    d = 10 * np.log10(e + 1e-12) - over
    want = np.where(d < -knee / 2, 0, np.where(d > knee / 2, d, (d + knee / 2) ** 2 / (2 * knee))) * (1 / ratio - 1)
    a, r, v, g = 1 - np.exp(-B / SR / attack), 1 - np.exp(-B / SR / release), 0.0, np.empty(k)
    for i, w in enumerate(want):
        v += (w - v) * (a if w < v else r)
        g[i] = v
    return x * db(np.interp(np.arange(x.shape[1]), np.arange(k) * B + B / 2, g)).astype(F), g


def walks(a, b, start=-0.8, end=0.8):
    """Somebody who passes: from one side to the other between two bars, nearest in the middle. Before and after it stands still. Set the sends into rooms high, for the street."""
    def run(x, p):
        t0, t1 = (p.track.time(q * p.track.meter) for q in (a, b))
        u = np.clip((np.arange(x.shape[1]) / SR - t0) / (t1 - t0), 0, 1)
        near = db(-7 * (2 * u - 1) ** 2).astype(F)
        return pan(x, start + (end - start) * (0.5 - 0.5 * np.cos(np.pi * u))) * near
    return run
