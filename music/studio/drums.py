"""Drums, small things that are shaken, and the sounds of a place: rain on a window, a train three streets away, a needle in a groove."""
import numpy as np

from .dsp import F, SR, TAU, band, clock, curve, db, dice, drift, hz, modes, noise, pan, soft
from .voices import voice


def _fall(n, s, start=0.0):
    t = np.arange(n) / SR
    return np.where(t < start, 1, np.exp(-(t - start) / s)).astype(F)


@voice("hit", 0, 0)
def kick(v, r, low=49, click=0.16, length=1.0):
    """A round drum: a sine that falls to its note, and a little skin. `click` 0 is a heartbeat in the next room."""
    t = clock(0.42 * length)
    f = low * (1 + 2.86 * np.exp(-t / 0.028) + (5.3 if click else 0) * np.exp(-t / 0.005))
    x = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < 0.05, 1, np.exp(-(t - 0.05) / (0.105 * length)))
    x = np.tanh(2 * x) / np.tanh(2)
    return ((x + click * noise(len(t), r, 900, 4500) * np.exp(-t / 0.004)) * soft(len(t), 0.0008, 0.09)).astype(F) * v


@voice("hit", 0, 0)
def clap(v, r):
    """Three hands almost together, then what the room gives back. The second one is the beat, 10 ms after the start."""
    t = clock(0.5)
    e = sum(g * np.where(t >= s, np.exp(-(t - s) / d), 0) for s, d, g in ((0, 0.0035, 0.8), (0.0105, 0.0035, 0.7), (0.0215, 0.06, 1.0)))
    n = 0.75 * noise(len(t), r) + 0.6 * noise(len(t), r, ch=2)
    return ((0.75 * band(n, 800, 6500, 1) + 0.8 * band(n, 950, 1700)) * e * soft(len(t), 0.0004, 0.1)).astype(F) * v


@voice("hit", 0, 0)
def hat(v, r, length=0.03, hold=0.0, dark=1.0):
    """Thin metal: six square waves that do not fit together, and noise, high up only. `length` 0.2 is open."""
    t = clock(hold + length * 6 + 0.02)
    ring = sum(np.sign(np.sin(TAU * f * 1.52 * t + r.uniform(0, 6))) for f in (263, 400, 421, 474, 587, 845))
    x = band(band(0.16 * ring + 0.8 * noise(len(t), r, ch=2), 6500, None, 3), None, 9500 / dark, 1)
    return (x * np.where(t < hold, 1, np.exp(-np.maximum(0, t - hold) / length)) * soft(len(t), 0.0012, 0.03)).astype(F) * v


@voice("hit", 0, 0)
def shaker(v, r, length=0.022):
    """Beads need a moment to arrive: loudest 14 ms after the start."""
    t = clock(0.05 + length * 3)
    e = np.where(t < 0.014, (t / 0.014) ** 2, np.exp(-(t - 0.014) / length))
    return (noise(len(t), r, 3300, 8800, ch=2) * e * soft(len(t), 0.001, 0.03)).astype(F) * v


@voice("hit", 0, 0)
def rim(v, r):
    """A stick on the edge of a drum."""
    n = int(0.12 * SR)
    x = modes([1720, 930, 415], [0.009, 0.014, 0.020], [1, 0.7, 0.4], n) + 0.4 * noise(n, r, 1500, 6000) * _fall(n, 0.003)
    return (x * soft(n, 0.0006, 0.04)).astype(F) * v


@voice("hit", 0, 0)
def conga(v, r, m=62, slap=False):
    """A hand on a skin. `m` is its note."""
    t = clock(0.4)
    d, ph = 0.035 if slap else 0.11, TAU * np.cumsum(hz(m) * (1 + 0.10 * np.exp(-t / 0.012))) / SR
    x = np.sin(ph) * np.exp(-t / d) + 0.28 * np.sin(1.58 * ph) * np.exp(-t / (0.35 * d)) + 0.14 * np.sin(2.24 * ph) * np.exp(-t / (0.25 * d))
    return ((x + (0.5 if slap else 0.2) * noise(len(t), r, 700, 3600) * np.exp(-t / 0.006)) * soft(len(t), 0.0007, 0.1)).astype(F) * v


@voice("hit", 0, 0)
def tom(v, r, m=43, length=0.35):
    """A deep drum with a felt mallet, for a heartbeat or far thunder."""
    t = clock(length * 4)
    x = np.sin(TAU * np.cumsum(hz(m) * (1 + 0.22 * np.exp(-t / 0.03))) / SR) * np.exp(-t / length) + 0.3 * np.sin(TAU * np.cumsum(hz(m) * 1.59 * (1 + 0.1 * np.exp(-t / 0.02))) / SR) * np.exp(-t / (0.3 * length))
    return ((x + 0.12 * noise(len(t), r, 100, 900, 1) * np.exp(-t / 0.02)) * soft(len(t), 0.003, 0.2)).astype(F) * v


@voice("hit", 0, 0)
def brush(v, r, long=0.0):
    """A wire brush on a snare drum: a tap, or with `long` a stroke of so many seconds."""
    if long:
        n = int((long + 0.12) * SR)
        u = np.arange(n) / SR / long
        x = noise(n, r, 1100, 7500, 1, 2) * (np.sin(np.pi * np.clip(u, 0, 1)) ** 1.6 * (1 + 0.25 * drift(n, 18, r))).astype(F)
        return band(x, None, 5200, 1) * 0.5 * v
    n = int(0.22 * SR)
    x = noise(n, r, 900, 7000, 1, 2) * (0.7 * _fall(n, 0.028) + 0.3 * _fall(n, 0.009))
    return ((x + 0.35 * modes([186, 331], [0.05, 0.03], [1, 0.6], n)) * soft(n, 0.0025, 0.05)).astype(F) * v


@voice("hit", 0, 0)
def snare(v, r, tight=1.0):
    """A soft snare drum, dry."""
    n = int(0.3 * SR)
    x = modes([188, 334, 421], [0.075, 0.045, 0.03], [1, 0.55, 0.3], n) + 0.75 * noise(n, r, 1300, 8000, 1, 2) * _fall(n, 0.055 / tight)
    return (np.atleast_2d(x) * soft(n, 0.0008, 0.08)).astype(F) * v


def _metal(who, n, lo, hi, count, fall, r):
    q = dice("metal", who)
    f = np.exp(q.uniform(np.log(lo), np.log(hi), count))
    return modes(f, fall * (lo * 2.5 / f) ** 0.7 * q.uniform(0.6, 1.4, count), q.uniform(0.4, 1, count) * q.normal(1, 0.35, (2, count)), n, r.uniform(0, 6, count)) / np.sqrt(count)


@voice("hit", 0, 0)
def ride(v, r, wash=0.4, bell=0.0):
    """A thin cymbal and the tip of a stick."""
    n = int(1.9 * SR)
    x = _metal("ride", n, 480, 9000, 60, 0.75, r) * wash * (1 - 0.6 * _fall(n, 0.02)) + 0.5 * noise(n, r, 4500, 10000, 1, 2) * _fall(n, 0.012) + 0.22 * noise(n, r, 5200, 9500, 1, 2) * _fall(n, 0.35) * wash
    if bell:
        x = x + bell * modes([742, 1118, 1871, 2790], [0.5, 0.35, 0.2, 0.12], [1, 0.8, 0.5, 0.3], n)
    return (x * soft(n, 0.0008, 0.5)).astype(F) * v


@voice("hit", 0, 0)
def crash(v, r, seconds=2.8, rise=0.004):
    """A soft cymbal: the high part goes first. With a long `rise` it is rolled with mallets and swells."""
    n = int((seconds + rise) * SR)
    t = np.arange(n) / SR
    e = lambda d: np.where(t < rise, (t / rise) ** 2.2, np.exp(-(t - rise) / d))
    x = 0.8 * noise(n, r, 2600, 5200, 2, 2) * e(0.24 * seconds) + noise(n, r, 5200, 10500, 2, 2) * e(0.14 * seconds) + 0.7 * _metal("crash", n, 320, 7000, 70, 0.9, r) * e(0.4 * seconds)
    return (x * soft(n, 0.004, 0.25 * seconds)).astype(F) * v


@voice("hit", 0, 0)
def tick(v, r, m=84):
    """A fingernail on wood. The smallest clock there is."""
    n = int(0.09 * SR)
    f = float(hz(m))
    return ((modes([f, 2.71 * f], [0.012, 0.006], [1, 0.4], n) + 0.25 * noise(n, r, 1500, 6000, 1) * _fall(n, 0.002)) * soft(n, 0.0008, 0.03)).astype(F) * v


@voice("hit", 0, 0)
def joint(v, r):
    """A steel wheel over the gap between two rails, heard from inside the car."""
    n = int(0.22 * SR)
    x = modes([61, 104, 171, 263], [0.05, 0.035, 0.022, 0.012], [1, 0.7, 0.4, 0.2], n, r.uniform(-0.5, 0.5, 4)) + 0.35 * noise(n, r, 250, 1700, 1) * _fall(n, 0.010) + 0.05 * noise(n, r, 1800, 5000, 1) * _fall(n, 0.02)
    return (x * soft(n, 0.002, 0.08)).astype(F) * v


# ----------------------------------------------------------------- places --
def _drops(n, r, rate, make, loud=0.9):
    """Small things that fall at random: `rate` a second, each made by `make(r)`."""
    out = np.zeros((2, n), F)
    kinds = [make(r) for _ in range(24)]
    for at in np.sort(r.uniform(0, n, r.poisson(rate * n / SR))).astype(int):
        x = pan(kinds[r.integers(24)] * np.exp(r.normal(0, loud)), r.uniform(-0.85, 0.85))[:, :n - at]
        out[:, at:at + x.shape[1]] += x
    return out


@voice("field", 0, 0)
def rain(s, r, heavy=0.4):
    """Rain on a window: a soft hush outside, and drops on the glass and the sill."""
    n = int(s * SR)
    hush = noise(n, r, 380, 5200, 1, 2) * (0.16 * (1 + 0.14 * drift(n, 0.25, r))).astype(F)
    hush = band(hush, None, 2600, 1)

    def glass_(r):
        f = np.exp(r.uniform(np.log(900), np.log(3800)))
        return modes([f, f * r.uniform(1.4, 1.9)], [r.uniform(0.004, 0.014), 0.005], [1, 0.5], 1600) * soft(1600, 0.0005, 0.01)

    def sill(r):
        f = r.uniform(300, 700)
        t = np.arange(2600) / SR
        return (np.sin(TAU * np.cumsum(f * (1 + 0.6 * t / 0.05)) / SR) * np.exp(-t / 0.012)).astype(F) * soft(2600, 0.001, 0.02)
    return hush + 0.10 * _drops(n, r, 14 + 60 * heavy, glass_) + 0.16 * _drops(n, r, 2 + 5 * heavy, sill, 0.6)


@voice("field", 0, 0)
def waves(s, r, every=8.5):
    """Small waves on sand: one breath every `every` seconds, never the same twice."""
    n = int(s * SR)
    out, t = np.zeros((2, n), F), 0.0
    low, high = noise(n, r, 120, 900, 1, 2), noise(n, r, 700, 5200, 1, 2)
    while t < s:
        L, g, side = r.uniform(0.8, 1.35) * every, r.uniform(0.5, 1.0), r.uniform(-0.4, 0.4)
        i, k = int(t * SR), int(L * 1.25 * SR)
        u = np.arange(k) / k
        come, wash = (np.sin(np.pi * np.clip(u / 0.62, 0, 1)) ** 2.2).astype(F), (np.clip((u - 0.34) / 0.12, 0, 1) * np.exp(-np.maximum(0, u - 0.46) / 0.16)).astype(F)
        j = min(n, i + k) - i
        out[:, i:i + j] += pan(low[:, i:i + j] * come[:j] * g + 0.5 * high[:, i:i + j] * wash[:j] * g ** 1.5, side)
        t += L
    return out * soft(n, 2.0, 3.0)


@voice("field", 0, 0)
def crickets(s, r, m=99):
    """A few crickets in the grass, each with its own beat."""
    n = int(s * SR)
    out, t = np.zeros((2, n), F), np.arange(n) / SR
    for i in range(4):
        f, rate, slow = hz(m) * r.uniform(0.93, 1.08), r.uniform(15, 21), r.uniform(0.55, 1.2)
        gate = np.clip(np.sin(TAU * slow * t + r.uniform(0, 6)) * 3 + 0.4, 0, 1) * np.clip(np.sin(TAU * rate * t) * 1.6, 0, 1)
        out += pan((np.sin(TAU * f * t) * gate * (0.6 + 0.3 * drift(n, 0.1, r))).astype(F) * r.uniform(0.3, 1), r.uniform(-0.9, 0.9))
    return out * 0.3


@voice("field", 0, 0)
def train(s, r):
    """The L, some streets away: it comes, it passes, it is gone. Rumble, a rhythm of wheels, steel that sings a little."""
    n = int(s * SR)
    u, t = np.arange(n) / n, np.arange(n) / SR
    come = np.sin(np.pi * u) ** 2.6
    beat = 1 + 0.5 * np.sin(TAU * 1.9 * t) * np.sin(TAU * 3.8 * t + 1) + 0.25 * drift(n, 6, r)
    x = noise(n, r, 45, 210, 2, 2) * (come * beat).astype(F) + 0.22 * noise(n, r, 250, 1100, 1, 2) * (come ** 1.6 * beat).astype(F)
    sing = modes([1130, 1702], [1e5, 1e5], [1, 0.6], n) * (come ** 3 * np.clip(drift(n, 0.5, r), 0, 1) * 0.02).astype(F)
    return pan(x + sing, 0.6 * (2 * u - 1)) * soft(n, 1.0, 1.5)


@voice("field", 0, 0)
def crackle(s, r, dust=6.0, hiss=1.0):
    """An old record: dust in the groove, and the room the needle hears."""
    n = int(s * SR)

    def pop(r):
        k = int(r.uniform(20, 90))
        return np.r_[0, np.hanning(k) * r.choice((-1, 1)) * np.r_[np.ones(k // 2), -0.5 * np.ones(k - k // 2)], 0].astype(F)
    x = 0.09 * np.tanh(_drops(n, r, dust, pop, 0.8) * 0.35 / 0.09)
    turn = 1 + 0.25 * np.sin(TAU * np.arange(n) / SR / 1.8)  # 33 turns a minute
    return band(x, 500, 6000, 1) + hiss * 0.018 * band(noise(n, r, 200, 7000, 1, 2), None, 3000, 1) * turn.astype(F)


@voice("field", 0, 0)
def wind(s, r, howl=0.2):
    """Wind between houses, never twice the same strength."""
    n = int(s * SR)
    g = np.clip(0.55 + 0.32 * drift(n, 0.13, r) + 0.12 * drift(n, 0.6, r), 0.05, 1.6)
    x = noise(n, r, 140, 700, 1, 2) * g.astype(F) + 0.35 * noise(n, r, 500, 2200, 1, 2) * (g ** 2).astype(F)
    f = 340 * 2 ** (0.35 * drift(n, 0.15, r))
    a = band(r.standard_normal((2, n)), None, 9, 1) * np.sqrt(SR / 27)
    ph = TAU * np.cumsum(f) / SR
    return x * 0.5 + howl * 0.16 * (a * np.sin(ph) * g ** 2).astype(F)


@voice("field", 0, 0)
def radiator(s, r, every=7.0):
    """Steam heat in an old apartment: a long breath from the valve, and now and then a knock in the pipes."""
    n = int(s * SR)
    g = np.clip(drift(n, 0.09, r), 0, 1.4) ** 1.5
    x = noise(n, r, 2300, 6500, 1, 2) * (0.05 * g).astype(F)
    t = r.uniform(2, every)
    while t < s - 1:
        for j in range(r.integers(1, 4)):
            k, f = modes(np.array([410, 873, 1370, 2210]) * r.uniform(0.9, 1.1), [0.05, 0.03, 0.02, 0.01], [1, 0.7, 0.5, 0.3], 6000), int((t + j * r.uniform(0.16, 0.3)) * SR)
            x[:, f:f + 6000] += pan(k * r.uniform(0.1, 0.5), 0.3)[:, :max(0, n - f)]
        t += r.exponential(every) + 1.5
    return x


@voice("field", 0, 0)
def hiss(s, r):
    """Tape that has nothing on it."""
    n = int(s * SR)
    return band(noise(n, r, 300, 9000, 1, 2), None, 5000, 1) * 0.05


# ------------------------------------------------------------ later arrivals --
@voice("hit", 0, 0)
def snap(v, r):
    """Two fingers. The thumb slides, then the finger lands in the hollow of the hand: a short burst with a little room in it, and hardly any tone."""
    n = int(0.16 * SR)
    f = 2150 * r.uniform(0.92, 1.08)
    x = 1.0 * band(noise(n, r, 0.62 * f, 1.7 * f, 2) * _fall(n, 0.0042), 0.6 * f, 1.9 * f, 1) + 0.35 * noise(n, r, 3500, 9000, 1) * _fall(n, 0.0018)
    x[: int(0.004 * SR)] *= np.linspace(0.5, 1, int(0.004 * SR)).astype(F)
    late = int(0.0014 * SR)  # the palm
    x[late:] += 0.55 * (noise(n, r, 480, 1300, 1) * _fall(n, 0.0065))[:-late]
    x = x + 0.05 * noise(n, r, 900, 4000, 1) * _fall(n, 0.028)
    return (x * soft(n, 0.0004, 0.05)).astype(F) * v


PAIL = {  # where a stick lands on a plastic pail that stands upside down: tones, seconds, loudness, how much click
    "low": ((92, 187, 318, 471, 655, 890), (0.085, 0.060, 0.036, 0.024, 0.017, 0.012), (1.0, 0.85, 0.45, 0.32, 0.22, 0.14), 0.16),
    "mid": ((168, 341, 552, 813, 1130, 1490), (0.050, 0.042, 0.027, 0.018, 0.013, 0.010), (0.8, 1.0, 0.6, 0.4, 0.28, 0.18), 0.24),
    "rim": ((410, 742, 1180, 1735, 2390, 3150), (0.024, 0.022, 0.017, 0.013, 0.010, 0.007), (0.35, 0.8, 1.0, 0.7, 0.45, 0.25), 0.40),
}


@voice("hit", 0, 0)
def pail(v, r, where="low", size=1.0):
    """A plastic pail upside down on the sidewalk, played with drumsticks: "low" is the middle of the bottom, "mid" near its edge, "rim" the rim. `size` 1.2 is a smaller one."""
    f, tau, a, click = PAIL[where]
    n = int(0.32 * SR)
    f = np.array(f) * size * r.uniform(0.985, 1.015)
    bend = 1 + 0.05 * v * np.exp(-np.arange(n) / SR / 0.012)  # hard hits push the skin of the pail up for a moment
    a = np.array(a) * r.uniform(0.85, 1.15, 6) * (0.45 + 0.55 * v) ** np.arange(6)
    t = np.cumsum(bend) / SR
    x = sum(g * np.sin(TAU * q * t + p) * np.exp(-np.arange(n) / SR / d) for q, d, g, p in zip(f, tau, a, r.uniform(-0.4, 0.4, 6)))
    x = x + click * (0.4 + 0.6 * v) * noise(n, r, 1500, 7500, 1) * _fall(n, 0.0032) + 0.05 * noise(n, r, 500, 2500, 1) * _fall(n, 0.03)
    return (x * soft(n, 0.0007, 0.08)).astype(F) * v


@voice("hit", 0, 0)
def tambourine(v, r, length=0.075):
    """Eight pairs of small cymbals in a wooden ring, and the heel of a hand."""
    n = int(0.4 * SR)
    q = dice("jingles")
    f, x = np.exp(q.uniform(np.log(5200), np.log(12500), 26)), np.zeros((2, n), F)
    for i in range(5):  # they do not all land at once
        late = int(abs(r.normal(0, 0.006)) * SR)
        y = modes(f * r.uniform(0.995, 1.005, 26), length * q.uniform(0.5, 1.3, 26), q.uniform(0.3, 1, 26) * r.normal(1, 0.35, (2, 26)), n - late, r.uniform(0, 6, 26))
        x[:, late:] += y * F(r.uniform(0.5, 1))
    x = 0.12 * x + 0.35 * noise(n, r, 6000, 12000, 1, 2) * _fall(n, 0.35 * length) + 0.10 * modes([340, 610], [0.014, 0.010], [1, 0.6], n)
    return (band(x, None, 11000, 1) * soft(n, 0.0015, 0.1)).astype(F) * v
