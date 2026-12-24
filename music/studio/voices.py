"""The instruments. Each one is a small model of the real thing: what is struck, plucked or blown, what rings, and what it stands on.

Three kinds:
    note    f(m, v, s, r, **how)      one note: number, how hard (0 to 1), seconds held, chance. Gives the sound with its tail.
    line    f(notes, r, **how)        one player who breathes: a whole phrase of (start, number, how hard, seconds), slurred where notes touch.
    hit     f(v, r, **how)            a drum.
Loudness is not a worry here: `desk.py` measures every instrument over its range and evens it out.
"""
import numpy as np
from scipy.signal import sosfilt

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
    a = a * bumps("upright", f) / np.sqrt(1 + (64 / f) ** 4)
    # Two ways a string swings: straight up, which the board soon drinks up, and sideways, which stays.
    slow = 1.15 * 2 ** ((60 - m) / 17)
    loss = 1.07 * np.clip(2 ** ((m - 60) / 13), 0.28, 2.6) * (f / 1000) ** 1.7
    t1, t2 = (1 / (1 / (slow * c) + loss * d) * np.exp(q.normal(0, 0.1, len(k))) for c, d in ((1, 1), (3.3, 0.42)))
    n = int((s + 0.55) * SR)
    ff, tt, aa, ph, side = [], [], [], [], []
    for share, t, off, turn in ((0.52, t1, -0.30, 0.0), (0.26, t1 * 0.9, 0.42, 0.25), (0.22, t2, 0.08, 0.5)):
        ff.append(f * 2 ** ((off * old + q.normal(0, 0.16, len(k))) / 1200))
        tt.append(t), aa.append(share * a), ph.append(turn * q.normal(0, 1, len(k))), side.append(q.normal(0, 0.16, len(k)))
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
        w = np.sin(TAU * (motor * np.arange(len(x)) / SR) + r.uniform(0, 6))
        x = np.array([x * (1 - 0.22 * (1 + w)), x * (1 - 0.22 * (1 + np.roll(w, int(0.12 * SR / motor))))], F)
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


@voice("note", 43, 96, 64)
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
def bass(m, v, s, r, open=1.0):
    """The round bass of the trailer: the overtones of a string through a filter that closes."""
    f, t = float(hz(m)), clock(s + 0.06)
    x, cut = np.zeros(len(t)), 230 + (260 + 480 * v) * open * np.exp(-t / 0.08)
    for k in range(1, 17):
        x += np.sin(TAU * k * f * t) * k ** -0.8 / (1 + (k * f / cut) ** 2.4)
    return (np.tanh(1.1 * x * (0.72 + 0.28 * np.exp(-t / 0.22))) * soft(len(t), 0.005, 0.055)).astype(F) * v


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


@voice("note", 40, 91, 62)
def strings(m, v, s, r, a=0.28, d=0.7, players=5, mute=0.6, noise_=1.0):
    """A small string section as an old tape keyboard keeps it: each player with a vibrato of their own, bow and wood. `mute` 1 is dark."""
    n, f0 = int((s + d) * SR), float(hz(m))
    out, t = np.zeros((2, n), F), np.arange(n) / SR
    amps = saw(f0, 9000, 1.05 + 0.15 * mute)
    for i in range(players):
        come = np.clip((t - r.uniform(0.05, 0.5)) / 0.9, 0, 1)
        cents = r.normal(0, 5) + 3 * drift(n, 0.4, r) + come * r.uniform(9, 17) * np.sin(TAU * np.cumsum(r.uniform(4.7, 5.9) * (1 + 0.05 * drift(n, 0.5, r))) / SR + r.uniform(0, 6))
        x = wave(np.cumsum(f0 * 2 ** (cents / 1200)) / SR + r.random(), amps) * (1 + 0.10 * drift(n, 1.4, r)).astype(F)
        late = int(r.uniform(0, 0.05) * SR)
        out += pan(np.r_[np.zeros(late, F), x[:n - late]], r.uniform(-0.7, 0.7) if players > 1 else 0)
    out /= np.sqrt(players)
    bow = noise(n, r, 1500, 5500, 1, 2) * (0.020 * noise_ * (1 + 0.5 * drift(n, 3, r))).astype(F)
    out = eq(out + bow, ("bell", 285, 3.5, 1.4), ("bell", 460, 2.5, 1.6), ("bell", 1250, -3.0, 1.0), ("bell", 2700, 2.5 - 5 * mute, 1.2), ("high", 4200, -4 - 9 * mute, 0.6))
    return out * soft(n, a, d) * v


VOWEL = {  # where the throat and the mouth ring: Hz and width of the first four tones
    "oo": ((330, 70), (760, 90), (2300, 170), (3100, 250)),
    "oh": ((450, 75), (850, 90), (2450, 170), (3150, 250)),
    "ah": ((690, 90), (1120, 110), (2550, 180), (3200, 250)),
    "eh": ((520, 80), (1650, 120), (2500, 180), (3250, 250)),
    "mm": ((250, 60), (900, 260), (2100, 300), (2900, 350)),
}


@voice("note", 43, 84, 62)
def choir(m, v, s, r, a=0.5, d=1.1, vowel="oo", singers=5, air=1.0):
    """A few people singing one vowel, some distance away: "oo", "oh", "ah", "eh" or "mm"."""
    n, f0 = int((s + d) * SR), float(hz(m))
    t, src = np.arange(n) / SR, np.zeros((2, n), F)
    amps = saw(f0, 7000, 1.45)
    for i in range(singers):
        come = np.clip((t - r.uniform(0.2, 0.7)) / 1.0, 0, 1)
        cents = r.normal(0, 7) + 5 * drift(n, 0.6, r) + 1.6 * drift(n, 9, r) + come * r.uniform(14, 26) * np.sin(TAU * np.cumsum(r.uniform(4.9, 5.9) * (1 + 0.04 * drift(n, 0.6, r))) / SR + r.uniform(0, 6)) - 35 * np.exp(-t / 0.09)
        src += pan(wave(np.cumsum(f0 * 2 ** (cents / 1200)) / SR + r.random(), amps) * (1 + 0.12 * drift(n, 1.1, r)).astype(F), r.uniform(-0.75, 0.75) if singers > 1 else 0)
    src = src / np.sqrt(singers) + 0.012 * air * noise(n, r, 500, 7000, 1, 2)
    size, sos = 1.0 if m >= 57 else 0.88, []  # deeper voices have longer throats
    for f, w in VOWEL[vowel]:
        q = np.exp(-np.pi * w / SR)
        c = -2 * q * np.cos(TAU * f * size / SR)
        sos.append([1 + c + q * q, 0, 0, 1, c, q * q])
    return sosfilt(np.array(sos), src).astype(F) * soft(n, a, d) * v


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
    from scipy.signal import fftconvolve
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
    if breath:  # air that hangs around the tones: noise that turns with them
        loud, width = breath
        for k, q in ((1, 1.0), (2, 0.8), (3, 0.55), (4, 0.4)):
            a = band(r.standard_normal((2, n)), None, width, 1) * np.sqrt(SR / width / 3)
            out += (loud * q * g * (a[0] * np.sin(TAU * ((k * turns) % 1.0)) + a[1] * np.cos(TAU * ((k * turns) % 1.0)))).astype(F)
    return out


def _blown(notes, r, shape, hiss=(0.0, 1000, 6000), chiff=0.0, breath=None, most=24, **how):
    p, g, v = phrase(notes, r, **how)
    g = g * (1 + 0.10 * v)
    x = overtones(p, g, shape, r, most, breath)
    n = len(x)
    air = noise(n, r, *hiss[1:], 1) * g.astype(F) ** 0.7 * hiss[0]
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
    return _blown(notes, r, shape, (0.020 * air, 900, 7000), 0.05 * air, (0.030 * air, 160), 6, a=0.075, d=0.11, vib=(4.7, 11, 0.30), glide=0.028)


@voice("line", 50, 86, 62)
def clarinet(notes, r, air=1.0):
    """Clarinet in the low, dark register, hollow and calm, without vibrato."""
    def shape(k, f, g):
        high = np.clip((f / k - 380) / 300, 0, 1)
        even = 0.03 + 0.35 * high
        return g ** 1.15 * (1.0 if k % 2 else even) * k ** -(0.95 - 0.1 * g) / (1 + (f / (900 + 1500 * g)) ** 2.6)
    return _blown(notes, r, shape, (0.007 * air, 700, 5000), 0.012 * air, (0.010 * air, 120), 19, a=0.06, d=0.10, vib=(4.6, 3, 0.8), glide=0.022, wander=2.0, swell=0.3)


@voice("line", 48, 82, 60)
def horn(notes, r, far=0.5):
    """Flugelhorn or soft horn. The louder it is, the brighter; `far` 1 is across a park."""
    def shape(k, f, g):
        cut = 420 + 1500 * g ** 1.4 * (1 - 0.45 * far)
        return g ** 1.2 * k ** -0.35 / (1 + (f / cut) ** 2.9)
    x = _blown(notes, r, shape, (0.006, 800, 4000), 0.0, (0.012, 140), 22, a=0.085, d=0.14, vib=(5.1, 9, 0.45), glide=0.04, swell=0.28)
    return eq(x, ("bell", 520, 2.0, 1.0), ("high", 3000, -6 * far))


@voice("line", 54, 88, 67)
def trumpet(notes, r, far=0.6):
    """Trumpet with a mute in it, somewhere down the street at night."""
    def shape(k, f, g):
        return g ** 1.15 * k ** -0.15 / (1 + (f / (700 + 2300 * g)) ** 2.4) * (0.35 + 0.65 / (1 + (420 / f) ** 2))
    x = _blown(notes, r, shape, (0.010, 1500, 7000), 0.01, (0.010, 150), 26, a=0.05, d=0.10, vib=(5.3, 14, 0.4), glide=0.03, swell=0.25)
    return eq(x, ("bell", 1500, 5.0, 1.6), ("bell", 550, -4.0, 1.0), ("high", 3400, -9 * far))


@voice("line", 36, 84, 57)
def cello(notes, r, mute=0.5):
    """One bowed string, cello or viola by its height, played without hurry."""
    p, g, v = phrase(notes, r, a=0.13, d=0.22, vib=(5.2, 15, 0.25), glide=0.05, dip=0.18, swell=0.3, wander=4.0)
    n, f0 = len(p), float(hz(np.mean([m for _, m, _, _ in notes])))
    x = wave(np.cumsum(hz(p)) / SR, saw(f0, 8000, 1.05)) * (g * (1 + 0.05 * v)).astype(F)
    rough = 1 + 0.06 * band(r.standard_normal(n), None, 60, 1) * np.sqrt(SR / 180)
    x = x * rough.astype(F) + noise(n, r, 900, 5000, 1) * (0.022 * g).astype(F)
    x = eq(x, ("bell", 105, 3, 1.4), ("bell", 220, 4, 1.8), ("bell", 420, 2.5, 1.8), ("bell", 900, -3, 1.2), ("bell", 2100, 2.5, 1.4), ("high", 3200, -5 - 8 * mute))
    return band(x, 45, 7000, 1)


@voice("line", 48, 96, 72)
def lead(notes, r, glide=0.07, bright=0.35, warble=6):
    """A quiet synthesizer that slides from note to note: between a sine and a triangle."""
    def shape(k, f, g):
        return g * ((1.0 if k == 1 else 0) + bright * (k % 2) * k ** -1.9 * (k > 1) + bright * 0.25 * (k == 2)) / (1 + (f / 3500) ** 2)
    p, g, v = phrase(notes, r, a=0.05, d=0.25, vib=(4.6, warble, 0.35), glide=glide, dip=0.05, swell=0.12, wander=1.5)
    return overtones(p, g, shape, r, 9)
