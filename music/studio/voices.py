"""The instruments. Each one is a small model of the real thing: what is struck, plucked or blown, what rings, and what it stands on.

Three kinds:
    note    f(m, v, s, r, **how)      one note: number, how hard (0 to 1), seconds held, chance. Gives the sound with its tail.
    line    f(notes, r, **how)        one player who breathes: a whole phrase of (start, number, how hard, seconds), slurred where notes touch.
    hit     f(v, r, **how)            a drum.
Loudness is not a worry here: `desk.py` measures every instrument over its range and evens it out.
"""
from functools import lru_cache

import numpy as np
from scipy.signal import fftconvolve, sosfilt

from .dsp import F, SR, TAU, band, clock, curve, db, dice, drift, eq, hz, modes, noise, pan, saw, soft, through, warp, wave

VOICES = {}


def voice(kind, lo, hi, ref=60, **how):
    """Register an instrument with the range it sounds good in."""
    def keep(f):
        VOICES[f.__name__] = dict(f=f, kind=kind, lo=lo, hi=hi, ref=ref, how=how, about=(f.__doc__ or "").split("\n")[0])
        return f
    return keep


def gone(s, tail, fall):
    """Held for s seconds, then let go: a damper that takes `fall` seconds to calm the string."""
    t = clock(s + tail)
    return (np.where(t < s, 1, np.exp(-(t - s) / fall)) * soft(len(t), 0.0004, min(0.12, tail * 0.5))).astype(F)


def bumps(who, f, depth=2.5, per=5):
    """The voice of one particular wooden box: a line of small hills and valleys in dB over pitch, always the same for the same name."""
    g = dice("box", who).normal(0, depth, 12 * per)
    return db(np.interp(np.log2(np.maximum(f, 20) / 20) * per, np.arange(len(g)), np.convolve(np.pad(g, 1, "edge"), (0.25, 0.5, 0.25), "valid")))


# --------------------------------------------------------- struck strings --
def struck(m, v, s, r, felt=1.0, old=1.0, near=1.0):
    """One key of an upright. `felt` 1 is the practice strip between hammers and strings, 0 the bare hammer. `old` is how far out of tune it is."""
    q = dice("key", m)
    f0 = float(hz(m + (old * q.normal(0, 1.7) + 9 * ((m - 62) / 44) ** 3) / 100))
    stiff = 1.2 * (np.exp(0.0926 * m - 13.64) + np.exp(-0.0847 * m - 5.82))  # Rauhala and others, 2007
    k = np.arange(1, int(min(46, 9000 / f0)) + 2)
    f = f0 * k * np.sqrt((1 + stiff * k * k) / (1 + stiff))
    # The softer the hammer and the touch, the longer it lies against the string and the fewer overtones survive.
    cut = ((250 + 560 * v ** 1.5) * felt + (620 + 2300 * v ** 1.5) * (1 - felt)) * 2 ** ((m - 60) / (24 + 10 * felt)) * np.exp(q.normal(0, 0.06) + r.normal(0, 0.04))
    a = np.abs(np.sin(np.pi * k * 0.122)) / (k ** 0.9 * np.sin(np.pi * 0.122)) * (1 + (f / cut) ** 2) ** -(1.05 + 0.15 * felt)
    a = a * bumps("upright", f, 3.2) / np.sqrt(1 + (64 / f) ** 4)
    # Two ways a string swings: straight up, which the board soon drinks up, and sideways, which stays. On a real piano (the recordings of the University of
    # Iowa) overtones lose 12 to 30 dB in their first second, each at a pace of its own, and then a quarter of that. Evenly falling ones sound electric.
    loss = 1.07 * np.clip(2 ** ((m - 60) / 13), 0.28, 2.6) * (f / 1000) ** 1.7
    t1 = 1 / (1 / (0.52 * 2 ** ((60 - m) / 30)) + loss) * np.exp(q.normal(0, 0.38, len(k)))
    t2 = 1 / (1 / (3.6 * 2 ** ((60 - m) / 17)) + 0.42 * loss) * np.exp(q.normal(0, 0.19, len(k)))
    n = int((s + 0.55) * SR)
    ff, tt, aa, ph, side = [], [], [], [], []
    for share, t, off, turn in ((0.46, t1, -0.32, 0.0), (0.30, t1 * 0.85, 0.45, 0.25), (0.24, t2, 0.08, 0.5)):
        ff.append(f * 2 ** ((off * old + q.normal(0, 0.22, len(k))) / 1200))
        tt.append(t), aa.append(share * a * np.exp(q.normal(0, 0.25, len(k)))), ph.append(turn * q.normal(0, 1, len(k))), side.append(q.normal(0, 0.16, len(k)))
    p = np.clip((m - 60) / 60 * 0.55 * near + np.concatenate(side) * near, -0.8, 0.8)
    al = 0.25 * np.pi * (1 + p)
    x = modes(np.concatenate(ff), np.concatenate(tt), np.concatenate(aa) * np.array([np.cos(al), np.sin(al)]) * 1.41, n, np.concatenate(ph))
    t = np.arange(n) / SR
    x *= (1 - np.exp(-(t / ((0.0011 + 0.0016 * felt) * 2 ** ((60 - m) / 40))) ** 1.6)).astype(F)
    x *= gone(s, 0.55, 0.05 + 0.05 * 2 ** ((60 - m) / 24)) if m < 90 else soft(n, 0.0004, 0.2)
    # What the microphones hear besides: the key landing on its bed, the breath of the felt, and wood.
    wood = modes(np.array([82, 124, 173, 217, 291, 362, 468, 633]) * np.exp(r.normal(0, 0.03, 8)), r.uniform(0.010, 0.030, 8), r.uniform(0.3, 1, 8) * np.array([1, 0.9, 0.8, 0.7, 0.5, 0.35, 0.25, 0.15]), min(n, 8000), r.uniform(0, 6, 8))
    puff = noise(len(wood), r, 180, 1500 + 900 * (1 - felt), 1) * np.exp(-np.arange(len(wood)) / SR / 0.007)
    late = int(r.uniform(0.002, 0.006) * SR)
    x[:, late:len(wood) + late] += ((0.030 + 0.018 * felt) * wood + 0.10 * puff)[:n - late] * (0.45 + 0.55 * v) * near
    if s < 6:  # the damper comes down on the string
        i, h = int(s * SR), noise(3500, r, 120, 900, 1) * np.exp(-np.arange(3500) / SR / 0.012)
        x[:, i:i + 3500] += 0.010 * 2 ** ((60 - m) / 14) * near * h[:max(0, n - i)][:x[:, i:i + 3500].shape[1]]
    return x * v ** 1.35


@voice("note", 28, 98, 60)
def felt(m, v, s, r, old=1.0, near=1.0):
    """Felt piano: an old upright with the practice strip down, microphones close. Round, a little out of tune, one hears the wood."""
    return struck(m, v, s, r, 1.0, old, near)


@voice("note", 28, 100, 62)
def piano(m, v, s, r, old=0.7, felt=0.25):
    """The same upright with the strip up: brighter, for grooves and for one clear line."""
    return struck(m, v, s, r, felt, old, 0.6)


def halo():
    """All the other strings of a piano, which sing along softly while the pedal is down. An answer to a click, for `through`."""
    r, m = dice("halo"), np.repeat(np.arange(33, 90), 4)
    k = np.tile(np.arange(1, 5), 57)
    f = hz(m) * k * np.exp(r.normal(0, 0.0006, len(m)))
    a = k ** -1.1 / (1 + (f / 1100) ** 2) * np.sqrt(np.minimum(1, f / 150))
    x = modes(f, 1.5 * 2 ** ((60 - m) / 26) / k ** 0.5, a * r.normal(0, 1, (2, len(m))), int(3.2 * SR), r.uniform(0, TAU, len(m)))
    x *= curve(x.shape[1], ((0, 0), (0.035, 1), (2.2, 1), (3.2, 0)))
    return (x / np.sqrt((x ** 2).sum(1).mean())).astype(F)


# --------------------------------------------------- electric pianos, organ --
@voice("note", 28, 96, 60)
def rhodes(m, v, s, r, bark=1.0, bell=1.0):
    """Electric piano: a tuning fork swinging in front of a pickup. Soft is nearly a sine, hard growls."""
    q, t = dice("tine", m), clock(s + 0.5)
    f = float(hz(m + q.normal(0, 1.1) / 100))
    slow = 2.5 * 2 ** ((60 - m) / 21)
    x = modes([f, f * 2 ** (0.9 / 1200)], [slow, slow * 2.1], [0.76, 0.24], len(t))  # the tine and the bar it is bolted to
    x = x * (1 - np.exp(-t / 0.0011)) + bell * modes([6.27 * f, 17.55 * f], [0.10 * 2 ** ((60 - m) / 40), 0.022], [0.055 * v, 0.03 * v ** 2], len(t))
    reach = (0.17 + 0.80 * v ** 1.2) * 2 ** ((56 - m) / 38) * bark
    y = 1 / (1 + (reach * x + 0.40 + q.normal(0, 0.035)) ** 2)
    y = np.diff(y, prepend=y[0]) / (TAU * f / SR) / (reach * 0.62)
    knock = noise(2600, r, 220, 1700, 1) * np.exp(-np.arange(2600) / SR / 0.0055)
    y[:2600] += 0.035 * (0.3 + v) * knock[:len(y)][:2600]
    return (y * gone(s, 0.5, 0.065)).astype(F) * v ** 1.25


@voice("note", 33, 92, 60)
def wurli(m, v, s, r):
    """Reed piano: a steel tongue in a comb. More nasal than the other one, dies sooner, a little sad."""
    q, t = dice("reed", m), clock(s + 0.4)
    f = float(hz(m + q.normal(0, 2.2) / 100))
    slow = 1.35 * 2 ** ((60 - m) / 24)
    x = modes([f], [slow], [1.0], len(t)) * (1 - np.exp(-t / 0.0016)) + modes([6.3 * f], [0.05], [0.05 * v], len(t))
    reach = (0.25 + 0.50 * v) * 2 ** ((58 - m) / 60)
    y = 1 / (1 - reach * x * 0.92) - 1
    y = band(y, 0.7 * f, 5200, 1) / reach
    knock = noise(2200, r, 300, 2500, 1) * np.exp(-np.arange(2200) / SR / 0.004)
    y[:2200] += 0.05 * v * knock
    return (y * gone(s, 0.4, 0.045)).astype(F) * v ** 1.25


WHEELS = np.array([0.5, 1.5, 1, 2, 3, 4, 5, 6, 8])  # the nine drawbars


@voice("note", 29, 96, 60)
def organ(m, v, s, r, bars="848000000", a=0.012, click=0.5, breath=0.0):
    """Tonewheel organ, invented in this city. `bars` are the nine drawbars. Give it `leslie` on the desk."""
    n, f = int((s + 0.25) * SR), hz(m) * WHEELS * 2 ** (dice("wheel", m).normal(0, 0.35, 9) / 1200)
    f = np.where(f > 5900, f / 2, f)
    g = np.array([0 if c == "0" else 10 ** (-3 * (8 - int(c)) / 20) for c in bars]) * (1 + 0.04 * dice("contact", m).normal(0, 1, 9))
    x = modes(f, 1e5, g, n, dice("start", m, round(s, 2)).uniform(0, TAU, 9))
    x = x * curve(n, ((0, 0), (a, 1), (s, 1), (s + 0.05, 0), (s + 0.25, 0)))
    c = noise(900, r, 900, 5000, 1) * np.exp(-np.arange(900) / SR / 0.003)
    x[:900] += 0.18 * click * c[:len(x)]
    return x.astype(F) * (0.55 + 0.45 * v)


# ---------------------------------------------------------- bars and glass --
def bar(m, v, s, r, who, ratios, amps, falls, slow, hard, tail=1.2, damp=0.10, rub=0.0, knock=0.0, box=None, twin=0.0, old=1.0):
    """Anything stiff that is struck: metal, wood, glass. Ratios of its tones, how loud, and how long each rings compared with the lowest."""
    q, n = dice(who, m), int((s + tail) * SR)
    f0 = float(hz(m + old * q.normal(0, 1.2) / 100))
    f = f0 * np.array(ratios) * np.exp(np.r_[0, q.normal(0, 0.006, len(ratios) - 1)])
    a = np.array(amps) * (1 + (f / (hard * (0.35 + 1.1 * v))) ** 2) ** -0.6 / (1 + (f0 / (hard * (0.35 + 1.1 * v))) ** 2) ** -0.6 * np.exp(q.normal(0, 0.12, len(f)))
    t = slow * 2 ** ((60 - m) / 30) * np.array(falls)
    if twin:  # nothing is perfectly round: two tones almost the same, beating slowly
        f, t, a = np.r_[f, f + twin * q.uniform(0.6, 1.4, len(f))], np.r_[t, t * 1.1], np.r_[a, a * 0.55]
    x = modes(f, t, a, n, q.uniform(-0.4, 0.4, len(f)))
    e = np.arange(n) / SR
    x = x * (1 - np.exp(-(e / rub) ** 1.5) if rub else 1 - np.exp(-e / 0.0006))
    if knock:
        k = noise(1800, r, *(box or (400, 4000)), 1) * np.exp(-np.arange(1800) / SR / 0.004)
        x[:1800] += (knock * (0.4 + 0.6 * v) * k)[:n]
    return (x * gone(s, tail, damp)).astype(F) * v ** 1.2


@voice("note", 53, 96, 69)
def vibes(m, v, s, r, hard=1100, motor=0.0):
    """Vibraphone with soft mallets. `motor` is how fast the discs turn, in turns a second; 0 leaves them open."""
    x = bar(m, v, s, r, "vibes", (1, 3.98, 10.3), (1, 0.16, 0.05), (1, 0.30, 0.07), 3.4, hard, 0.7, 0.16, knock=0.02, box=(300, 1800))
    if motor:
        w = TAU * (motor * np.arange(len(x)) / SR) + r.uniform(0, 6)
        x = np.array([x * (1 - 0.22 * (1 + np.sin(w - late))) for late in (0, 0.75)], F)
    return x


@voice("note", 45, 96, 65)
def marimba(m, v, s, r, hard=800):
    """Wood over tubes, yarn mallets. Short and warm."""
    return bar(m, v, max(s, 1.0), r, "marimba", (1, 3.93, 9.6), (1, 0.14, 0.05), (1, 0.22, 0.07), 0.62, hard, 0.5, 0.2, knock=0.05, box=(250, 1500))


@voice("note", 52, 91, 67)
def kalimba(m, v, s, r):
    """Thumb piano: steel tongues on a wooden box, a small buzz in it."""
    x = bar(m, v, max(s, 1.2), r, "kalimba", (1, 5.6, 14.8), (1, 0.13, 0.04), (1, 0.10, 0.03), 0.95, 1500, 0.6, 0.15, knock=0.10, box=(160, 900))
    buzz = np.maximum(0, x / (np.abs(x).max() + 1e-9) - 0.35) ** 2
    return x + 0.10 * band(buzz, 1500, 6000, 1) * np.abs(x).max()


@voice("note", 60, 103, 76)
def celesta(m, v, s, r):
    """Small steel plates over wooden boxes, played with keys. Snow."""
    return bar(m, v, max(s, 0.8), r, "celesta", (1, 2.76, 5.4, 8.9), (1, 0.05, 0.05, 0.02), (1, 0.35, 0.16, 0.08), 1.9, 2600, 0.7, 0.12, knock=0.03, box=(500, 3000))


@voice("note", 60, 103, 79)
def musicbox(m, v, s, r):
    """A comb of steel teeth, slightly wrong, on somebody's shelf."""
    return bar(m, v, max(s, 1.4), r, "comb", (1, 6.27, 17.5), (1, 0.09, 0.03), (1, 0.14, 0.04), 1.2, 3500, 0.5, 0.2, knock=0.05, box=(900, 5000), old=4.0)


@voice("note", 55, 100, 74)
def glass(m, v, s, r, rub=0.012, twin=0.7):
    """Wine glasses, touched rather than struck. A larger `rub` (0.3) is a wet finger going round."""
    return bar(m, v, s, r, "glass", (1, 2.32, 4.25, 6.63), (1, 0.13, 0.05, 0.02), (1, 0.5, 0.28, 0.15), 2.6, 1500, 1.6, 0.5, rub=rub, twin=twin)


@voice("note", 40, 84, 60)
def bowl(m, v, s, r):
    """A bronze bowl or a church bell far off: long, slow beats."""
    return bar(m, v, s, r, "bowl", (0.5, 1, 1.19, 1.5, 2.0, 2.74, 4.1), (0.25, 1, 0.30, 0.16, 0.30, 0.10, 0.05), (1.6, 1, 0.8, 0.6, 0.6, 0.35, 0.2), 4.2, 1100, 2.5, 1.2, rub=0.004, twin=0.45)


# ---------------------------------------------------------- plucked strings --
def string(f, n, t60, high, where=0.13, finger=1400, r=None, fuzz=0.04):
    """A string that carries one wave round and round: what comes back is a little softer and duller each time (Karplus and Strong, and Smith).
    Rings `t60` seconds at its own pitch and `high` seconds at 3 kHz, plucked at `where` of its length by something soft up to `finger` Hz."""
    P = SR / f
    g = 10 ** (-3 / (f * t60))
    b = np.clip((1 - 10 ** (-3 / (f * high)) / g) / (2 * (1 - np.cos(TAU * 3000 / SR))), 0, 0.25)
    whole = int(P - 2.5)  # the three taps of the loss take one sample, the four of the interpolation one and a bit
    u = P - whole - 1
    lag = np.array([np.prod([(u - j) / (i - j) for j in range(4) if j != i]) for i in range(4)])
    h = np.convolve(g * np.array([b, 1 - 2 * b, b]), lag)
    L = len(h) - 1
    x = np.zeros(int(P * 2) + 64)
    x[8] = 1.0
    x[8 + int(round(where * P))] -= 0.94  # what a pluck at this place takes away
    x = band(band(x, None, finger, 1), None, max(1.6 * f, finger * 0.35), 1).astype(float)
    x /= np.abs(x).max() + 1e-12
    if fuzz and r is not None:
        x[:int(P) + 8] += fuzz * band(r.standard_normal(int(P) + 8), 700, 6000, 1)
    y = np.zeros(n + whole + L + 1)
    o = whole + L
    m = min(len(x), n)
    y[o:o + m] = x[:m]
    for i in range(o + 8, o + n, whole):
        j = min(i + whole, o + n)
        y[i:j] += np.convolve(y[i - whole - L:j - whole], h, "valid")
    return y[o:o + n]


def box(who, peaks, direct=1.0, seconds=0.12):
    """The body an instrument stands on or is made of: (Hz, how sharp, how loud) for each of its tones."""
    f, q, a = np.array(peaks, float).T
    r = dice("body", who)
    x = modes(f, q / (np.pi * f), a * f / 400 * np.array([np.ones(len(f)), 1 + r.normal(0, 0.18, len(f))]), int(seconds * SR), r.uniform(-0.6, 0.6, len(f)))
    x = 0.02 * x * soft(x.shape[1], 0.0002, seconds * 0.4)
    x[:, 0] += direct
    return x.astype(F)


NYLON = ((98, 14, 1.0), (196, 18, 0.9), (232, 20, 0.6), (287, 22, 0.55), (392, 24, 0.5), (487, 22, 0.4), (561, 24, 0.32), (710, 24, 0.3), (905, 26, 0.22), (1180, 26, 0.18), (1650, 26, 0.12), (2300, 26, 0.10))


@voice("note", 40, 84, 59)
def nylon(m, v, s, r, where=0.17, ring=1.0):
    """Classical guitar, played with the flesh of the fingers."""
    q = dice("fret", m)
    f, n = float(hz(m + q.normal(0, 1.4) / 100)), int((s + 0.35) * SR)
    t60 = ring * 6.0 * 2 ** ((52 - m) / 20)
    finger = 650 + 1800 * v ** 1.2
    where = float(np.clip(where + r.normal(0, 0.012), 0.06, 0.4))
    x = 0.6 * string(f, n, 0.45 * t60, 0.30 + 0.15 * v, where, finger, r) + 0.4 * string(f * 2 ** (1.1 / 1200), n, t60, 0.45, where, finger * 0.7)
    x = through(x.astype(F), box("nylon", NYLON, 0.55))
    return x * gone(s, 0.35, 0.07) * soft(n, 0.0042 - 0.0022 * v, 0.01) * v ** 1.2


@voice("note", 40, 88, 60)
def guitar(m, v, s, r, mute=0.0, ring=1.0, where=0.13, tone=2200):
    """Electric guitar, clean, on its warm pickup through a small amplifier. `mute` 1 is the heel of the hand on the strings."""
    q = dice("fret e", m)
    f, n = float(hz(m + q.normal(0, 1.2) / 100)), int((s + 0.3) * SR)
    t60 = ring * 6.5 * 2 ** ((52 - m) / 22) * (1 - 0.93 * mute)
    high = 0.62 * (1 - 0.88 * mute)
    finger = (1300 + 3000 * v) * (1 - 0.55 * mute)
    x = 0.7 * string(f, n, 0.6 * t60, high, where, finger, r, 0.03) + 0.3 * string(f * 2 ** (0.8 / 1200), n, t60, high * 1.3, where, finger)
    k = max(1, int(0.21 * SR / f))  # the pickup sits a fifth along and hears nothing of what stands still there
    x = x - 0.8 * np.r_[np.zeros(k), x[:-k]]
    x = np.tanh(1.5 * x * (0.5 + v)) / 1.5
    x = eq(x, ("bell", 210, 2.5), ("bell", 480, -2.0, 1.0), ("bell", tone, 3.0, 1.2))
    x = band(band(x, 75, None), None, 1.5 * tone, 3)
    return (x * gone(s, 0.3, 0.045) * soft(n, 0.0022, 0.01)).astype(F) * (0.35 + 0.65 * v)


@voice("note", 34, 96, 64)
def harp(m, v, s, r, ring=1.0):
    """Harp: gut strings that nobody dampens."""
    f, n = float(hz(m + dice("gut", m).normal(0, 1.3) / 100)), int((s + 0.8) * SR)
    x = string(f, n, ring * 5.5 * 2 ** ((55 - m) / 22), 0.5, 0.36, 900 + 2600 * v, r, 0.02)
    x = through(x.astype(F), box("harp", ((130, 9, 0.7), (210, 11, 0.8), (330, 12, 0.6), (520, 14, 0.4), (810, 14, 0.25)), 0.7))
    return x * gone(s, 0.8, 0.35) * v ** 1.2


@voice("note", 45, 96, 67)
def pluck(m, v, s, r, ring=1.0):
    """The soft plucked line of the trailer, somewhere between harp and guitar. It rings as long as it likes."""
    f, n = float(hz(m)), int((1.5 * ring + 0.1) * SR)
    k = np.arange(1, int(min(18, 9000 / f)) + 1)
    fk, a = f * k * np.sqrt(1 + 1.1e-4 * k * k), np.abs(np.sin(np.pi * k * 0.29)) / k * np.exp(-f * k / (2600 + 4200 * v))
    x = modes(fk, ring * 0.62 * (440 / f) ** 0.45 / (1 + 0.38 * (k - 1) ** 1.2), a, n)
    x[:900] += 0.05 * v * noise(900, r, 1200, 5000, 1) * np.exp(-np.arange(900) / SR / 0.004)
    return x * soft(n, 0.0014, 0.25 * ring) * (0.3 + 0.7 * v)


# ------------------------------------------------------------------ basses --
@voice("note", 24, 60, 38)
def upright(m, v, s, r, ring=1.0):
    """Double bass, plucked. A thump, a round note, and a little growl that comes after it."""
    q, n = dice("bass", m), int((s + 0.25) * SR)
    f0 = float(hz(m + q.normal(0, 2.0) / 100))
    k = np.arange(1, 25)
    f = f0 * k * np.sqrt(1 + 6e-5 * k * k)
    a = np.abs(np.sin(np.pi * k * 0.21)) / k ** 1.05 * (1 + (f / (300 + 620 * v)) ** 2) ** -0.9 * bumps("double bass", f, 3.0) / np.sqrt(1 + (52 / f) ** 4)
    t = ring * 1.05 * 2 ** ((38 - m) / 26) / (1 + 0.16 * (k - 1) ** 1.25)
    e = np.arange(n) / SR
    x = modes(f, t, a, n) * (1 - np.exp(-(e / 0.0045) ** 1.4))
    x = x + 0.20 * modes(f[2:9], t[2:9] * 1.5, a[2:9], n, 1.0) * np.minimum(1, e / 0.12)  # the growl
    b = 2 ** (0.16 / 12 * np.exp(-np.arange(n) / SR / 0.05))  # pulled a little sharp by the finger
    x = warp(x, np.cumsum(b) - b[0])
    thump = modes([58, 97, 148, 239], [0.045, 0.035, 0.022, 0.014], np.array([0.5, 0.42, 0.28, 0.16]) * r.uniform(0.7, 1.2, 4), n, 0.4)
    skin = noise(1500, r, 300, 2200, 1) * np.exp(-np.arange(1500) / SR / 0.006)
    x = x + 0.32 * thump * (0.4 + 0.6 * v)
    x[:1500] += (0.03 * v * skin)[:n]
    return (x * gone(s, 0.25, 0.055)).astype(F) * v ** 1.1


@voice("note", 24, 60, 36)
def bass(m, v, s, r, open=1.0, a=0.005, d=0.055):
    """The round bass of the trailer: the overtones of a string through a filter that closes. With a=0.15, d=0.4 it comes and goes softly, for calm parts."""
    f, t = float(hz(m)), clock(s + max(0.06, d))
    x, cut = np.zeros(len(t)), 230 + (260 + 480 * v) * open * np.exp(-t / 0.08)
    for k in range(1, 17):
        x += np.sin(TAU * k * f * t) * k ** -0.8 / (1 + (k * f / cut) ** 2.4)
    return (np.tanh(1.1 * x * (0.72 + 0.28 * np.exp(-t / 0.22))) * soft(len(t), a, d)).astype(F) * v


@voice("note", 21, 55, 33)
def sub(m, v, s, r, a=0.12, d=0.35, warm=0.22):
    """A sine under the floor, with just enough above it that a phone plays something too."""
    n = int((s + d) * SR)
    turns = hz(m) * np.arange(n) / SR
    x = wave(turns, (1, warm, warm * 0.45, warm * 0.12))
    return (x * soft(n, a, d)).astype(F) * v


# ------------------------------------------------------------- held chords --
def spread_tones(f0, n, r, amp, cents, top):
    """Many players who are never quite together: every overtone is a narrow hump of noise (PADsynth, an idea of Paul Nasca)."""
    L = 2 ** int(np.ceil(np.log2(max(n, 65536))))
    f, mag = np.arange(L // 2 + 1) * SR / L, np.zeros(L // 2 + 1)
    for k in range(1, int(top / f0) + 1):
        c, w = f0 * k, f0 * k ** 0.8 * (2 ** (cents / 1200) - 1)
        lo, hi = np.searchsorted(f, (c - 4 * w, c + 4 * w))
        mag[lo:hi] += amp(k, c) * np.exp(-((f[lo:hi] - c) / w) ** 2) / np.sqrt(w)
    y = np.fft.irfft(mag * np.exp(2j * np.pi * r.random((2, len(f)))), L)[:, :n]
    y /= np.sqrt((y ** 2).mean()) + 1e-12
    return np.array([y[0] + 0.4 * y[1], y[1] + 0.4 * y[0]], F) / 1.08


@voice("note", 36, 91, 60)
def pad(m, v, s, r, a=1.2, d=2.0, top=1100, cents=11, moves=0.5, hollow=0.0):
    """Warm pad: a crowd of soft voices. `a` and `d` are the seconds it takes to come and go, `top` how bright, `moves` how much the light changes."""
    n, f0 = int((s + d) * SR), float(hz(m))
    tone_ = lambda c: lambda k, f: (1 - hollow * (k % 2 == 0)) / k / (1 + (f / c) ** 2.2)
    x = spread_tones(f0, n, r, tone_(top * 0.75), cents, 7000)
    if moves:
        bright = spread_tones(f0, n, r, tone_(top * 1.9), cents * 1.2, 9000)
        w = np.clip(0.5 + 0.35 * drift(n, 0.11, r), 0, 1) * moves
        x = x * np.cos(0.5 * np.pi * w).astype(F) + bright * np.sin(0.5 * np.pi * w).astype(F) * 0.8
    return x * soft(n, a, d) * v


@voice("note", 36, 88, 60)
def saws(m, v, s, r, a=0.5, d=1.2, cut=900, opens=1.6, cents=7, sweep=1.5):
    """An analog synthesizer of 1980: three saws a note that drift, through a filter that opens and closes again. Give it `chorus` on the desk."""
    n, f0 = int((s + d) * SR), float(hz(m))
    out = np.zeros((2, n), F)
    for i, c in enumerate((-cents, 0.6, cents)):
        turns = np.cumsum(f0 * 2 ** ((c + 1.6 * drift(n, 0.35, r)) / 1200)) / SR + r.random()
        out += pan(wave(turns, saw(f0)), 0.55 * (i - 1)) * (0.8 if i == 1 else 0.6)
    e = np.minimum(np.arange(n) / SR / max(a, 0.02), 1) * np.exp(-np.arange(n) / SR / (sweep * 2.2))
    dull, open_ = band(out, None, cut, 3), band(out, None, cut * opens, 3)
    return (dull + (open_ - dull) * e.astype(F)) * soft(n, a, d) * v


WOOD = {  # what a wooden box makes of a string's overtones, in dB by Hz, as measured
    "cello": ((60, -26), (79, -13), (99, -4), (125, -4), (157, -3.5), (198, 2), (250, -1.5), (315, 0), (400, -1), (500, -3), (630, -2.5), (794, 3), (1000, 0.6), (1260, 0), (1590, 0.5), (2000, 3), (2520, -4.5), (3175, -11), (4000, -16), (5040, -21), (6350, -21), (8000, -24), (10000, -32), (16000, -45)),
    "violin": ((150, -30), (198, -16), (270, 0), (315, 0), (400, 2), (500, 0.8), (630, 0.3), (794, 0), (1590, 0), (2000, 4.6), (2520, 3.5), (3175, 0), (4000, -5), (5040, -11), (6350, -17), (8000, -19), (10000, -20), (16000, -30)),
}


@lru_cache(64)
def wood(who, take=0, fine=6.5):
    """The answer of a cello or violin to a click: its coarse curve, and dozens of narrow hills and valleys of its own. A vibrato that swings overtones over them is what makes a string alive."""
    r, L = dice("wood", who, take), 8192
    lf = np.log2(np.maximum(np.arange(L // 2 + 1) * SR / L, 30))
    g = np.arange(5, 14.5, 0.035)
    y = np.interp(lf, np.log2([p[0] for p in WOOD[who]]), [p[1] for p in WOOD[who]])
    y = y + fine * np.interp(lf, g, 1.63 * np.convolve(r.normal(0, 1, len(g) + 2), (0.25, 0.5, 0.25), "valid")) * np.clip((lf - 6.3) / 1.2, 0, 1)
    c = np.fft.irfft(y * np.log(10) / 20, L)  # the shortest answer that has this curve
    c[1:L // 2] *= 2
    c[L // 2 + 1:] = 0
    h = np.fft.irfft(np.exp(np.fft.rfft(c)), L)[:4096]
    return (h * soft(4096, 0.00005, 0.03)).astype(F)


@voice("note", 40, 91, 62)
def strings(m, v, s, r, a=0.28, d=0.7, players=7, mute=0.45, noise_=0.5):
    """A small string section as an old tape keyboard keeps it: each player with a vibrato, a bow and a box of their own. `mute` 1 is dark."""
    n, f0 = int((s + d) * SR), float(hz(m))
    out, t = np.zeros((2, n), F), np.arange(n) / SR
    amps = saw(f0, 10000, 1.12 + 0.45 * mute)
    for i in range(players):
        come = np.clip((t - r.uniform(0.05, 0.6)) / 0.9, 0, 1)
        cents = r.normal(0, 4.5) + 3 * drift(n, 0.4, r) + 1.5 * drift(n, 10, r) + come * r.uniform(9, 19) * np.sin(TAU * np.cumsum(r.uniform(4.8, 6.1) * (1 + 0.07 * drift(n, 0.6, r))) / SR + r.uniform(0, 6))
        x = wave(np.cumsum(f0 * 2 ** (cents / 1200)) / SR + r.random(), amps) * (1 + 0.12 * drift(n, 2.2, r)).astype(F)
        x = x + 0.022 * noise_ * noise(n, r, 700, 8000, 1) * (1 + 0.3 * drift(n, 4, r)).astype(F)
        late = int(r.uniform(0, 0.07) * SR)
        x = np.r_[np.zeros(late, F), x[:n - late]] * soft(n, 0.02 + a * r.uniform(0.5, 1.2), 0.05)
        out += pan(fftconvolve(x, wood("cello" if m < 58 else "violin", 1 + i % 4))[:n].astype(F), -0.7 + 1.4 * i / (players - 1) if players > 1 else 0)
    return eq(out / np.sqrt(players), ("high", 3000, -7 * mute, 0.6)) * soft(n, a, d) * v


VOWEL = {  # where the throat and the mouth ring: Hz and width of the first five tones
    "oo": ((330, 85), (780, 120), (2250, 190), (3100, 260), (3900, 400)),
    "oh": ((450, 85), (880, 110), (2450, 180), (3150, 260), (3900, 400)),
    "ah": ((680, 95), (1110, 120), (2550, 190), (3200, 260), (3900, 400)),
    "eh": ((520, 90), (1650, 130), (2500, 190), (3250, 260), (3900, 400)),
    "mm": ((250, 70), (1000, 260), (2100, 300), (2900, 350), (3700, 450)),
}


@voice("note", 43, 84, 62)
def choir(m, v, s, r, a=0.5, d=1.1, vowel="ah", singers=9, air=1.5, bright=0.0):
    """A few people singing one vowel, some distance away: "ah", "oh", "eh", and "oo" or "mm", which are nearly a pad. No two throats are the same."""
    n, f0 = int((s + d) * SR), float(hz(m))
    t, out = np.arange(n) / SR, np.zeros((2, n), F)
    amps = saw(f0, 9000, 1.25 - 0.25 * bright)
    for i in range(singers):
        come = np.clip((t - r.uniform(0.15, 0.8)) / 1.0, 0, 1)
        cents = r.normal(0, 8) + 6 * drift(n, 0.6, r) + 2.5 * drift(n, 11, r) - r.uniform(15, 60) * np.exp(-t / r.uniform(0.05, 0.13))
        cents = cents + come * r.uniform(12, 28) * np.sin(TAU * np.cumsum(r.uniform(4.9, 6.1) * (1 + 0.06 * drift(n, 0.6, r))) / SR + r.uniform(0, 6))
        x = wave(np.cumsum(f0 * 2 ** (cents / 1200)) / SR + r.random(), amps) * (1 + 0.14 * drift(n, 1.6, r)).astype(F)
        x = x + 0.05 * air * noise(n, r, 400, 9000, 1) * (1 + 0.4 * drift(n, 5, r)).astype(F)
        size, sos = (1.0 if m >= 57 else 0.87) * r.uniform(0.94, 1.07), []  # deeper voices have longer throats
        for f, w in VOWEL[vowel]:
            q = np.exp(-np.pi * w * r.uniform(0.9, 1.4) / SR)
            c = -2 * q * np.cos(TAU * f * r.uniform(0.97, 1.03) * size / SR)
            sos.append([1 + c + q * q, 0, 0, 1, c, q * q])
        late = int(r.uniform(0, 0.12) * SR)
        x = sosfilt(np.array(sos), np.r_[np.zeros(late), x[:n - late]]) * soft(n, 0.05 + a * r.uniform(0.6, 1.3), 0.05)
        out += pan(x.astype(F), -0.75 + 1.5 * i / (singers - 1) if singers > 1 else 0)
    return out / np.sqrt(singers) * soft(n, 0.5 * a, d) * v


# ----------------------------------------------- players who breathe or bow --
def phrase(notes, r, a=0.07, d=0.12, glide=0.035, dip=0.3, vib=(5.0, 12, 0.35), swell=0.22, wander=3.0, tail=0.25):
    """Pitch (in half steps) and breath (0 to 1) of one player over a phrase. Notes that touch are slurred, long ones grow and fade, and the
    vibrato (how fast, how wide in cents, after how long) only comes when there is time for it."""
    end = max(t + s for t, m, v, s in notes)
    n = int((end + d + tail) * SR)
    t, p, g, wob = np.arange(n) / SR, np.full(n, float(notes[0][1])), np.zeros(n), np.zeros(n)
    for i, (t0, m, v, s) in enumerate(notes):
        i0, i1 = int(t0 * SR), int((t0 + s) * SR)
        p[i0:] = m
        before = i and t0 <= notes[i - 1][0] + notes[i - 1][3] + 0.04
        after = i + 1 < len(notes) and notes[i + 1][0] <= t0 + s + 0.04
        up, down = (0.045 if before else a), (0.045 if after else d)
        u = np.clip((t - t0) / max(s, 1e-3), 0, 1)
        e = np.clip((t - t0) / up, 0, 1) ** 1.3 * np.clip(1 - (t - t0 - s) / down, 0, 1) ** 1.6
        if before:
            e *= 1 - dip * np.exp(-((t - t0 - 0.01) / 0.03) ** 2)
        g = np.maximum(g, e * v * (1 - swell + swell * np.sin(np.pi * np.minimum(1, 0.18 + 0.72 * u))))
        wob[i0:i1 + int(d * SR)] = (np.clip((t - t0 - vib[2]) / 0.6, 0, 1) * min(1, s / 0.9))[i0:i1 + int(d * SR)]
    w = np.hanning(int(glide * SR) * 2 + 1)
    smooth = lambda y, w: np.convolve(np.pad(y, len(w) // 2, "edge"), w / w.sum(), "valid") if len(y) * len(w) < 5e5 else _smooth(y, w)
    p, wob = smooth(p, w), smooth(wob, np.hanning(int(0.09 * SR) * 2 + 1))
    turns = np.cumsum(vib[0] * (1 + 0.06 * drift(n, 0.5, r))) / SR
    v = np.sin(TAU * turns + r.uniform(0, 6)) * wob
    p = p + (vib[1] * v + wander * drift(n, 0.7, r) - 22 * np.exp(-t / 0.05)) / 100
    return p, g * (1 + 0.05 * drift(n, 1.7, r)), v


def _smooth(y, w):
    return fftconvolve(np.pad(y, len(w) // 2, "edge"), w / w.sum(), "valid")


def overtones(p, g, shape, r, most=24, breath=None):
    """Add up the overtones of one player. `shape(k, f, g)` says how loud overtone k is at this pitch and this breath."""
    n = len(p)
    turns = np.cumsum(hz(p)) / SR
    c = np.arange(0, n + 256, 256)
    pc, gc = np.interp(c, np.arange(n), hz(p)), np.interp(c, np.arange(n), g)
    out = np.zeros(n, F)
    for k in range(1, most + 1):
        h = shape(k, k * pc, gc) * (k * pc < 14000)
        if h.max() < 1e-4:
            continue
        out += (np.sin(TAU * ((k * turns) % 1.0)) * np.interp(np.arange(n), c, h)).astype(F)
    if breath:  # air that hangs around the upper tones: noise that turns with them
        loud, width = breath
        for k, q in ((2, 0.5), (3, 0.5), (4, 0.4)):
            a = band(r.standard_normal((2, n)), None, width, 1) * np.sqrt(SR / width / 3)
            out += (loud * q * g * (a[0] * np.sin(TAU * ((k * turns) % 1.0)) + a[1] * np.cos(TAU * ((k * turns) % 1.0)))).astype(F)
    return out


def _blown(notes, r, shape, hiss=(0.0, 1000, 6000), chiff=0.0, breath=None, most=24, **how):
    p, g, v = phrase(notes, r, **how)
    g = g * (1 + 0.10 * v)
    x = overtones(p, g, shape, r, most, breath)
    n = len(x)
    air = noise(n, r, *hiss[1:], 2) * g.astype(F) ** 0.7 * hiss[0]  # on real ones it lies 35 to 45 dB below the tones above 1 kHz, and 50 to 60 below that
    if chiff:
        for t0, m, s_v, s in notes:
            i = int(max(0, t0 - 0.01) * SR)
            c = noise(3600, r, 600, 5000, 1) * np.sin(np.linspace(0, np.pi, 3600)) ** 2 * chiff * s_v
            air[i:i + 3600] += c[:max(0, n - i)][:3600].astype(F)
    return x + air


@voice("line", 60, 93, 72)
def flute(notes, r, air=1.0):
    """Wooden flute, more air than metal. Loud low notes get an octave in them."""
    def shape(k, f, g):
        return g ** 1.1 * np.array([0, 1, 0.30, 0.13, 0.06, 0.03, 0.015])[k] * (0.35 + 0.9 * g) ** (k - 1) * np.minimum(1, (900 / f) ** 0.25) if k < 7 else 0 * f
    return _blown(notes, r, shape, (0.013 * air, 1300, 9000), 0.04 * air, (0.012 * air, 140), 6, a=0.075, d=0.11, vib=(4.7, 11, 0.30), glide=0.028)


@voice("line", 50, 86, 62)
def clarinet(notes, r, air=1.0):
    """Clarinet in the low, dark register, hollow and calm, without vibrato."""
    def shape(k, f, g):
        high = np.clip((f / k - 380) / 300, 0, 1)
        even = 0.03 + 0.35 * high
        return g ** 1.15 * (1.0 if k % 2 else even) * k ** -(0.95 - 0.1 * g) / (1 + (f / (900 + 1500 * g)) ** 2.6)
    return _blown(notes, r, shape, (0.0065 * air, 1200, 9000), 0.012 * air, (0.006 * air, 110), 19, a=0.06, d=0.10, vib=(4.6, 3, 0.8), glide=0.022, wander=2.0, swell=0.3)


HORN = np.log2([80, 110, 165, 220, 262, 330, 440, 550, 700, 860, 1050, 1310, 1570, 1830, 2100, 2600, 3300, 5000, 9000])
LOUD = np.array([-19, -15, -10, -6, -3, -1.5, 0, 0, -5, -10, -15, -23, -29, -35, -42, -52, -62, -80, -100.0])  # overtones of a horn, played out
MILD = np.array([-19, -15, -10, -6, -3, -1.5, 0, -6, -11, -17, -23, -33, -38, -42, -46, -54, -66, -84, -100.0])  # and very softly


@voice("line", 41, 82, 60)
def horn(notes, r, far=0.5):
    """Soft horn, nearly without vibrato and without any breath, which would turn it into a flute. The louder, the brighter; `far` 1 is across a park."""
    def shape(k, f, g):
        lf, w = np.log2(np.maximum(f, 60)), np.clip(g / 0.4, 0, 1.35) * (1 - 0.35 * far)
        a, b = np.interp(lf, HORN, MILD), np.interp(lf, HORN, LOUD)
        return g ** 1.15 * 10 ** ((a + (b - a) * w) / 20)
    p, g, v = phrase(notes, r, a=0.075, d=0.18, vib=(5.0, 5, 0.5), glide=0.03, swell=0.35, dip=0.25)
    return band(overtones(p, g * (1 + 0.06 * v), shape, r, 18), 60, None, 1)


@voice("line", 54, 88, 67)
def trumpet(notes, r, far=0.6):
    """Trumpet with a mute in it, somewhere down the street at night."""
    def shape(k, f, g):
        return g ** 1.15 * k ** -0.15 / (1 + (f / (700 + 2300 * g)) ** 2.4) * (0.35 + 0.65 / (1 + (420 / f) ** 2))
    x = _blown(notes, r, shape, (0.010, 1200, 3500), 0.01, (0.006, 140), 26, a=0.05, d=0.10, vib=(5.3, 14, 0.4), glide=0.03, swell=0.25)
    return eq(x, ("bell", 1500, 5.0, 1.6), ("bell", 550, -4.0, 1.0), ("high", 3400, -9 * far))


def bowed(notes, r, who, take=0, mute=0.35, press=0.4, vib=(5.3, 17, 0.35), fine=6.5):
    """One bowed string: the harder the bow the more of the edge, a grip that is never even, some hair on the string, and the box it all goes through."""
    p, g, v = phrase(notes, r, a=0.11, d=0.20, vib=vib, glide=0.032, dip=0.22, swell=0.42, wander=4.0)
    n, f0 = len(p), float(hz(np.mean([m for _, m, _, _ in notes])))
    t = np.cumsum(hz(p) * 2 ** (1.6 * drift(n, 11, r) / 1200)) / SR
    edge = (np.clip(g / max(g.max(), 1e-6), 0, 1) ** 1.5 * (1 - 0.55 * mute)).astype(F)
    x = wave(t, saw(f0, 11000, 1.0)) * edge + wave(t, saw(f0, 11000, 1.55)) * (1 - edge)
    grip = 1 + 0.10 * drift(n, 7, r) + 0.05 * band(r.standard_normal(n), None, 45, 1) * np.sqrt(SR / 140)
    hair = noise(n, r, 500, 9000, 1) * (0.10 + 0.05 * drift(n, 5, r))
    x = x * (g * grip * (1 + 0.06 * v)).astype(F) + (0.3 * press * hair * g ** 0.8).astype(F)
    for t0, m, vv, s in notes:  # the bow bites
        i, e = int(t0 * SR), np.arange(5000) / 500
        k = noise(5000, r, 250, 4500, 1) * np.exp(-e / 2.6) * np.minimum(1, e) * 0.10 * vv
        x[i:i + 5000] += k[:max(0, n - i)][:len(x[i:i + 5000])]
    return fftconvolve(x, wood(who, take, fine))[:n].astype(F)


@voice("line", 36, 81, 57)
def cello(notes, r, mute=0.35, press=0.4):
    """Cello, or a viola by its height, played without hurry. `press` is how much of the bow one hears."""
    return bowed(notes, r, "cello", 0, mute, press)


@voice("line", 48, 96, 72)
def lead(notes, r, glide=0.07, bright=0.35, warble=6):
    """A quiet synthesizer that slides from note to note: between a sine and a triangle."""
    def shape(k, f, g):
        return g * ((1.0 if k == 1 else 0) + bright * (k % 2) * k ** -1.9 * (k > 1) + bright * 0.25 * (k == 2)) / (1 + (f / 3500) ** 2)
    p, g, v = phrase(notes, r, a=0.05, d=0.25, vib=(4.6, warble, 0.35), glide=glide, dip=0.05, swell=0.12, wander=1.5)
    return overtones(p, g, shape, r, 9)


# ------------------------------------------------------------ later arrivals --
@voice("line", 55, 100, 74)
def violin(notes, r, mute=0.45, press=0.4):
    """One violin, somebody practising two floors up. `mute` is a real one, a clamp on the bridge: it takes the glare between 2 and 4 kHz away."""
    x = bowed(notes, r, "violin", 6, mute, press, (5.6, 16, 0.3), 4.5)  # the sixth of twelve: the one without a hill where the ear is sorest
    return eq(x, ("bell", 2450, -8 * mute, 0.6), ("high", 4200, -6 * mute, 0.6))


@voice("note", 33, 96, 60)
def tines(m, v, s, r):
    """The electric piano of the trailer: a struck bar that sings, with a short bright start. Brighter and more glassy than the rhodes."""
    f, t = float(hz(m)), clock(s + 0.45)
    tau, w = 1.7 * 2 ** ((60 - m) / 26), TAU * f * t
    ring = 0.34 * np.exp(-t / (0.16 * tau)) + 0.66 * np.exp(-t / tau)
    bright = v * (0.9 * np.exp(-t / 0.08) + np.exp(-t / (0.4 * tau))) + 0.3
    one = lambda c: np.sin(w * 2 ** (c / 1200) + bright * np.sin(w * 2 ** (c / 1200) + 0.4)) * ring
    x = one(0) + 0.24 * v * np.sin(7.03 * w) * np.exp(-t / 0.06) + 0.08 * v * np.sin(4.02 * w) * np.exp(-t / 0.15)
    x = x + 0.22 * v * np.sin(w + 1.3 * np.exp(-t / 0.2) * np.sin(9 * w)) * np.exp(-t / 0.45)
    x = x + 0.06 * v * noise(len(t), r, 250, 1800) * np.exp(-t / 0.007)
    return (np.array([x + 0.3 * one(-3.5), x + 0.3 * one(3.5)]) * gone(s, 0.45, 0.07) * soft(len(t), 0.0022, 0.08)).astype(F) * (0.35 + 0.65 * v)


WALNUT = ((290, 8, 0.9), (430, 9, 0.8), (610, 10, 0.7), (880, 11, 0.55), (1270, 12, 0.45), (1900, 13, 0.35), (2700, 14, 0.25))


@voice("note", 55, 100, 76)
def cylinder(m, v, s, r, up=1.0, long=1.2):
    """A music box of the better kind: two steel teeth for every note, never quite alike, on a case of walnut. Rounder than `musicbox`, and wide."""
    q, n = dice("tooth", m), int((max(s, 1.6) + 0.7) * SR)
    f = float(hz(m + q.normal(0, 2.0) / 100)) * np.array([1, 2.003, 3.01, 4.2, 6.27, 9.4, 17.5])  # a bar held at one end, and what the case adds to it
    a = np.array([1, 0.18 * up, 0.12 * up, 0.06 * up, 0.03 * up, 0.008 * up, 0.006 * up]) * np.exp(q.normal(0, 0.25, 7))
    t = long * 1.7 * 2 ** ((60 - m) / 28) * np.array([1, 0.55, 0.42, 0.30, 0.16, 0.09, 0.04])
    apart = q.uniform(0.25, 0.65) * np.array([1, 1.7, 2.4, 3, 4, 5, 6])  # Hz: the two teeth beat slowly, the softer one more on the right
    x = modes(np.r_[f - apart, f + apart], np.r_[t, t * q.uniform(0.85, 1.2, 7)], np.array([np.r_[a * 0.74, a * 0.14], np.r_[a * 0.66, a * 0.30]]), n, np.r_[np.zeros(7), q.uniform(-0.8, 0.8, 7)])
    x *= (1 - np.exp(-np.arange(n) / SR / 0.0005)).astype(F)
    x[:, :1400] += 0.05 * noise(1400, r, 1200, 7000, 1) * np.exp(-np.arange(1400) / SR / 0.0022).astype(F)  # the pin lets go
    return through(x, box("walnut", WALNUT, 0.7)) * gone(max(s, 1.6), 0.7, 0.18) * v ** 1.1


@voice("line", 72, 98, 81)
def whistle(notes, r, air=1.0, slide=0.075, scoop=110, shake=30, second=0.007):
    """Somebody who whistles with their hands in their pockets: nearly a sine, a ring of air around it, and slides where others have steps."""
    p, g, v = phrase(notes, r, a=0.045, d=0.075, vib=(5.9, shake, 0.26), glide=slide, dip=0.10, swell=0.30, wander=7.0)
    n = len(p)
    t = np.arange(n) / SR
    for i, (t0, m, vv, s) in enumerate(notes):  # lips look for the note from below
        if not i or t0 > notes[i - 1][0] + notes[i - 1][3] + 0.04:
            p = p - np.where(t >= t0, scoop / 100 * np.exp(-np.maximum(0, t - t0) / 0.045), 0)
    turns = np.cumsum(hz(p)) / SR
    x = np.sin(TAU * (turns % 1.0)) + second * np.sin(TAU * ((2 * turns) % 1.0) + 0.4)
    a = band(r.standard_normal((2, n)), None, 230, 1) * np.sqrt(SR / 690)  # breath that takes the pitch of the mouth
    near = a[0] * np.sin(TAU * (turns % 1.0)) + a[1] * np.cos(TAU * (turns % 1.0))
    x = x * (1 + 0.08 * drift(n, 8, r)) + 0.040 * air * near + 0.016 * air * noise(n, r, 1800, 9000, 1)
    return (x * g ** 1.1 * (1 + 0.12 * v)).astype(F)


@voice("note", 45, 90, 64)
def steel(m, v, s, r, bend=0.0, after=0.12, glide=0.16, swell=0.05, open_=1.0, shake=13, ring=1.0, bright=1.0, where=0.19):
    """Pedal steel guitar: a string under a bar of steel, knees that pull it to its pitch, and a foot on the volume pedal that opens as the string dies.
    `bend` is how many half steps away it is picked (-2 is the usual one), `after` how many seconds it stays there, `glide` how long the pull takes, `swell` how slowly the foot comes down."""
    q = dice("bar", m)
    f, n = float(hz(m + bend + q.normal(0, 1.2) / 100)), int((s + 0.7) * SR)
    t, long = np.arange(n) / SR, int(n * 2 ** (max(0, -bend) / 12)) + 400
    t60 = ring * 9.0 * 2 ** ((55 - m) / 26)
    x = 0.65 * string(f, long, 0.7 * t60, 0.60 * bright, where, 1500 + 2600 * v, r, 0.03) + 0.35 * string(f * 2 ** (0.9 / 1200), long, t60, 0.80 * bright, where, 1500)
    k = max(1, int(0.16 * SR / f))  # the pickup, close to the end of the string
    x = x - 0.55 * np.r_[np.zeros(k), x[:-k]]
    u = np.clip((t - after) / glide, 0, 1)
    path = -bend * (0.5 - 0.5 * np.cos(np.pi * u))  # half steps from where it was picked
    wob = shake / 100 * np.clip((t - after - (glide if bend else 0) - 0.3) / 0.6, 0, 1) * np.sin(TAU * np.cumsum(5.3 * (1 + 0.07 * drift(n, 0.5, r))) / SR + r.uniform(0, 6))
    y = warp(x.astype(F), np.cumsum(2 ** ((path + wob + 0.02 * drift(n, 0.8, r)) / 12)))
    foot = np.minimum(1, open_ + (1 - open_) * (t / max(swell, 0.01)) ** 1.4) * 10 ** (np.minimum(6.0, 0.55 * 60 / t60 * t) / 20)
    y = np.tanh(1.4 * y * foot * (0.5 + v)) / 1.4
    y = eq(band(y, 100, None), ("bell", 240, 2.0), ("bell", 520, -2.0, 1.0), ("bell", 1700, 2.5, 0.9), ("high", 4200, -5.0))
    return (y * gone(s, 0.7, 0.16)).astype(F) * (0.35 + 0.65 * v)


@voice("line", 28, 98, 64)
def rewind(notes, r, who="felt", far=0.5):
    """A tape that runs backwards, with any struck or plucked instrument on it (`who`): a note swells out of nothing and stops at the moment at which it was struck. It is written as it
    is heard, from the start of the swell to the beat on which it ends, so `line(...).back()` is the real thing. `far` is how long the far end of a note takes to come."""
    n = int((max(t + s for t, m, v, s in notes) + 0.1) * SR)
    out = np.zeros((2, n), F)
    for t0, m, v, s in notes:
        k = int(s * SR)
        x = np.atleast_2d(VOICES[who]["f"](m, float(np.clip(v, 0.05, 1)), s, dice("rewind", who, m, round(s, 2))))[:, :k]
        x = (x if len(x) == 2 else x[[0, 0]]) * soft(x.shape[1], 0.012, far * s)
        i = int(max(0, t0) * SR)
        out[:, i:i + x.shape[1]] += x[:, ::-1][:, :n - i]
    return out


@voice("line", 43, 84, 64)
def slide(notes, r, ring=1.0, scoop=0.7, glide=0.15, shake=8, pick=1.0, tone=1500):
    """Slide guitar: a glass tube on the strings, through a small clean amplifier. Notes that touch are slid into and picked again only after `pick` seconds, the first
    of a phrase comes from `scoop` half steps below, and long ones shake by `shake` cents once they have arrived."""
    n = int((max(t + s for t, m, v, s in notes) + 0.7) * SR)
    t, p, wob, picked = np.arange(n) / SR, np.full(n, notes[0][1] - scoop), np.zeros(n), []
    for i, (t0, m, v, s) in enumerate(notes):
        tied = i > 0 and t0 <= notes[i - 1][0] + notes[i - 1][3] + 0.04
        a = notes[i - 1][1] if tied else m - scoop
        w = glide * (0.7 + 0.09 * abs(m - a)) if tied else 0.6 * glide
        at = t0 - 0.4 * w * tied
        p = np.where(t >= at, a + (m - a) * (0.5 - 0.5 * np.cos(np.pi * np.clip((t - at) / w, 0, 1))), p)
        wob = np.where((t >= t0) & (t < t0 + s + 0.3), np.clip((t - t0 - 0.32) / 0.7, 0, 1) * min(1, s / 0.9), wob)
        if not tied or t0 - notes[picked[-1]][0] > pick:
            picked.append(i)
    p = p + (shake * np.sin(TAU * np.cumsum(5.0 * (1 + 0.07 * drift(n, 0.6, r))) / SR) * _smooth(wob, np.hanning(int(0.16 * SR) + 1)) + 2.0 * drift(n, 0.8, r)) / 100
    x = np.zeros(n)
    for i, after in zip(picked, picked[1:] + [len(notes)]):  # a string that stays on one note, read faster and slower
        t0, m, v, s = notes[i]
        held = notes[after - 1][0] + notes[after - 1][3] - t0
        o = slice(int(t0 * SR), min(n, int((t0 + held + 0.6) * SR)))
        at = np.cumsum(2 ** ((p[o] - m) / 12)) - 1
        f, long, t60, finger = float(hz(m)), int(at[-1]) + 8, ring * 12.0 * 2 ** ((52 - m) / 40), 1100 + 2400 * v
        high = min(0.9, 700 / f)  # with more than this the loop of `string` would grow instead of fade
        y = 0.6 * string(f, long, 0.6 * t60, 0.8 * high, 0.16, finger, r, 0.02) + 0.4 * string(f * 2 ** (0.9 / 1200), long, t60, high, 0.16, finger)
        k = max(1, int(0.23 * SR / f))  # the pickup, as on the other electric guitar
        y = warp((y - 0.75 * np.r_[np.zeros(k), y[:-k]]).astype(F), at) * np.exp(-np.maximum(0, t[:len(at)] - held) / 0.09) * soft(len(at), 0.003, 0.05)
        x[o] += y * (0.35 + 0.65 * v)
    e = np.sqrt(fftconvolve(x ** 2, np.hanning(int(0.06 * SR) + 1), "same").clip(0)) + 1e-9
    x = x * (e / e.max() + 0.03) ** -0.35  # the amplifier holds on to what grows quiet
    top = np.abs(x).max()
    x = eq((np.tanh(1.3 * x / top) * top).astype(F), ("bell", 230, 2.0), ("bell", 520, -1.5, 1.0), ("bell", tone, 3.0, 1.1))
    glass = np.minimum(1, np.abs(np.gradient(p)) * SR / 30) * noise(n, r, 1100, 4200) * 0.004 * np.abs(x).max()
    return (band(band(x, 80, None), None, 1.7 * tone, 3) + glass).astype(F)
