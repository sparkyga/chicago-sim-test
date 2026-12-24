"""Names, scales, chords, voicings and lines. No sound here, only which notes, so it can be read and checked in a moment.

    pitch("f#4")                       66. c4 is the C in the middle
    chord("Gmaj7#11/D")                its notes, its root and its bass
    voicing("Em9", 4, 52, 76, near=v)  four notes in that range that move as little as possible from the last ones
    line("g3 b3:1.5 e4 | d4:3 -")      a melody: name:beats, - is a rest, | must fall on a bar line
    line("5, 7, 3:2 2", "C major", 4)  the same with steps of a scale. , is an octave lower and ' one higher, 7b and 4# are beside it
"""
import re
from dataclasses import dataclass, field, replace
from fractions import Fraction
from functools import lru_cache
from itertools import combinations, product

import numpy as np

LETTER = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}
SIGN = {"": 0, "#": 1, "b": -1, "x": 2, "bb": -2}
MODES = {
    "major": (0, 2, 4, 5, 7, 9, 11), "minor": (0, 2, 3, 5, 7, 8, 10), "dorian": (0, 2, 3, 5, 7, 9, 10), "phrygian": (0, 1, 3, 5, 7, 8, 10),
    "lydian": (0, 2, 4, 6, 7, 9, 11), "mixolydian": (0, 2, 4, 5, 7, 9, 10), "harmonic": (0, 2, 3, 5, 7, 8, 11), "pentatonic": (0, 2, 4, 7, 9), "blues": (0, 3, 5, 6, 7, 10),
}
# What a chord is made of, as half steps above its root. Colours that lie above the seventh are written an octave up.
KINDS = {
    "": (0, 4, 7), "m": (0, 3, 7), "5": (0, 7), "2": (0, 2, 7), "4": (0, 5, 7), "sus2": (0, 2, 7), "sus4": (0, 5, 7), "sus": (0, 5, 7), "dim": (0, 3, 6), "aug": (0, 4, 8),
    "6": (0, 4, 7, 9), "m6": (0, 3, 7, 9), "69": (0, 4, 7, 9, 14), "6/9": (0, 4, 7, 9, 14), "m69": (0, 3, 7, 9, 14), "add9": (0, 4, 7, 14), "madd9": (0, 3, 7, 14), "add11": (0, 4, 7, 17), "madd11": (0, 3, 7, 17),
    "7": (0, 4, 7, 10), "9": (0, 4, 7, 10, 14), "13": (0, 4, 7, 10, 14, 21), "7b9": (0, 4, 7, 10, 13), "7#9": (0, 4, 7, 10, 15), "7#11": (0, 4, 7, 10, 18), "9#11": (0, 4, 7, 10, 14, 18), "7b13": (0, 4, 7, 10, 20),
    "maj7": (0, 4, 7, 11), "maj9": (0, 4, 7, 11, 14), "maj13": (0, 4, 7, 11, 14, 21), "maj7#11": (0, 4, 7, 11, 18), "maj9#11": (0, 4, 7, 11, 14, 18), "maj7sus2": (0, 2, 7, 11), "add9#11": (0, 4, 7, 14, 18), "69#11": (0, 4, 7, 9, 14, 18),
    "m7": (0, 3, 7, 10), "m9": (0, 3, 7, 10, 14), "m11": (0, 3, 7, 10, 14, 17), "m13": (0, 3, 7, 10, 14, 21), "m7b5": (0, 3, 6, 10), "dim7": (0, 3, 6, 9), "mmaj7": (0, 3, 7, 11), "mmaj9": (0, 3, 7, 11, 14), "m7add11": (0, 3, 7, 10, 17),
    "7sus4": (0, 5, 7, 10), "9sus4": (0, 5, 7, 10, 14), "13sus4": (0, 5, 7, 10, 14, 21), "7sus2": (0, 2, 7, 10), "maj9sus4": (0, 5, 7, 11, 14), "sus24": (0, 2, 5, 7), "6sus4": (0, 5, 7, 9), "6sus2": (0, 2, 7, 9), "69sus4": (0, 5, 7, 9, 14),
}
NAMES = ("C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B")


def pitch(s):
    m = re.fullmatch(r"([a-g])(#|bb|b|x)?(-?\d)", s.strip().lower())
    if not m:
        raise ValueError(f"not a note: {s!r} (write f#4 or bb3)")
    return LETTER[m[1]] + SIGN[m[2] or ""] + 12 * (int(m[3]) + 1)


def name(m):
    return f"{NAMES[int(m) % 12]}{int(m) // 12 - 1}"


def tone(s):
    """The pitch class of C, F#, Bb."""
    return (LETTER[s[0].lower()] + SIGN[s[1:]]) % 12


@lru_cache(None)
def scale(key):
    """Pitch classes of "D lydian", from the first step up."""
    root, mode = key.split()
    return tuple((tone(root) + i) % 12 for i in MODES[mode])


def step(key, n, octave=4):
    """Note number of a step of a scale. 1 is the first one, 8 the same an octave up, 0 the one below the first."""
    s, root = MODES[key.split()[1]], tone(key.split()[0])
    o, i = divmod(n - 1, len(s))
    return 12 * (octave + 1 + o) + root + s[i]


def move(m, n, key):
    """A note n steps further along the scale. Notes beside the scale keep their distance to it."""
    s, root = MODES[key.split()[1]], tone(key.split()[0])
    o, q = divmod(m - root, 12)
    i = max(j for j, e in enumerate(s) if e <= q)
    d, j = divmod(i + n, len(s))
    return root + 12 * (o + d) + s[j] + (q - s[i])


# ----------------------------------------------------------------- chords --
@dataclass(frozen=True)
class Chord:
    name: str
    root: int  # pitch class
    bass: int  # pitch class
    tones: tuple  # pitch classes, the root first
    guides: tuple  # the ones that say what kind of chord it is

    def has(self, m):
        return int(m) % 12 in self.tones or int(m) % 12 == self.bass

    def near(self, m, lo=0, hi=127):
        """The chord note closest to m."""
        return min((n for n in range(max(lo, m - 12), min(hi, m + 12) + 1) if n % 12 in self.tones), key=lambda n: (abs(n - m), n))

    def notes(self, lo, hi):
        """All its notes in a range."""
        return [n for n in range(lo, hi + 1) if n % 12 in self.tones]


@lru_cache(None)
def chord(s):
    m = re.fullmatch(r"([A-G])(#|b)?(.*?)(?:/([A-G])(#|b)?)?", s)
    if not m or m[3] not in KINDS:
        raise ValueError(f"no chord called {s!r}. Kinds: {' '.join(KINDS)}")
    root, kind = tone(m[1] + (m[2] or "")), KINDS[m[3]]
    bass = tone(m[4] + (m[5] or "")) if m[4] else root
    guides = [i for i in kind if i in (3, 4, 10, 11, 6, 8)] or [i for i in kind if i in (2, 5, 14)][:1]
    if 5 in kind:
        guides.append(5)
    return Chord(s, root, bass, tuple((root + i) % 12 for i in kind), tuple(sorted({(root + i) % 12 for i in guides})))


# The lowest note each interval may stand on before it turns to mud, by the half steps in it: the table arrangers use. An open fifth goes down to B flat 1, a third only to B flat 2.
LOWEST = {1: 52, 2: 51, 3: 48, 4: 46, 5: 45, 6: 45, 7: 34, 8: 43, 9: 41, 10: 40, 11: 41, 13: 40, 14: 39}


def muddy(a, b):
    """Two notes too close together for how low they are."""
    return min(a, b) < LOWEST.get(abs(b - a), 0)


@lru_cache(20000)
def _voicings(c, n, lo, hi, rub):
    """Every way to place n different chord notes in a range that sounds clean, with a price for what sounds less good."""
    out, spots = [], {p: [m for m in range(lo, hi + 1) if m % 12 == p] for p in c.tones}
    fifth = next((p for p in c.tones if (p - c.root) % 12 == 7), None)
    for some in combinations(dict.fromkeys(c.tones), min(n, len(set(c.tones)))):
        if n >= len(c.guides) and not set(c.guides) <= set(some):
            continue
        base = 3.0 * (c.root in some and n < 5 and c.bass == c.root) + 1.0 * (fifth in some and len(c.tones) > n)
        for v in product(*(spots[p] for p in some)):
            v = tuple(sorted(v))
            if any(muddy(a, b) for a, b in combinations(v, 2)) or any(b - a > 12 for a, b in zip(v[1:], v[2:])) or (n > 2 and v[-1] - v[0] < 7):
                continue
            pairs = [b - a for a, b in combinations(v, 2)]
            if 13 in pairs or 25 in pairs or (1 in pairs and not rub):
                continue
            wide = np.diff(v)
            out.append((v, base + 0.35 * float(np.std(wide)) + 0.6 * sum(p == 2 for p in pairs) + (0.8 if v[-1] - v[-2] < 3 else 0)))
    return out


def voicing(c, n=4, lo=52, hi=76, near=None, top=None, rub=False):
    """n notes of a chord. `near` is the voicing before: every voice moves as little as it can. `top` is where the highest note should lie."""
    c = chord(c) if isinstance(c, str) else c
    all_ = _voicings(c, n, lo, hi, rub)
    if not all_:
        raise ValueError(f"no clean way to play {n} notes of {c.name} between {name(lo)} and {name(hi)}")
    mid = (lo + hi) / 2

    def price(e):
        v, p = e
        p += 0.12 * abs(np.mean(v) - mid)
        if top is not None:
            p += 1.5 * abs(v[-1] - top)
        if near:
            a, b = (near, v) if len(near) <= len(v) else (v, near)
            p += 0.5 * sum(min(abs(x - y) for y in b) for x in a) + 0.35 * abs(v[-1] - near[-1])
            p += 1.5 * sum(1 for i, j in combinations(range(min(len(v), len(near))), 2) if (v[j] - v[i]) % 12 in (0, 7) and v[j] - v[i] == near[j] - near[i] and v[i] != near[i] and (v[j] - v[i]) % 12 == 0)
            p += 2.0 * (tuple(v) == tuple(near))  # something should move
        return p
    return min(all_, key=price)[0]


# ------------------------------------------------------------------ lines --
@dataclass(frozen=True)
class Tone:
    at: float  # beats from the start of the line
    long: float  # beats
    m: int
    v: float = 0.0  # louder or softer than the line, about -0.3 to 0.3
    ring: bool = False


@dataclass(frozen=True)
class Line:
    """A melody that can be turned over in the hand: every method gives a new one."""
    tones: tuple = ()
    long: float = 0.0

    def __add__(self, o):
        return Line(self.tones + tuple(replace(t, at=t.at + self.long) for t in o.tones), self.long + o.long)

    def __mul__(self, n):
        return sum((self for _ in range(n - 1)), self)

    def up(self, half):
        """Higher by half steps."""
        return Line(tuple(replace(t, m=t.m + half) for t in self.tones), self.long)

    def steps(self, n, key):
        """Higher by steps of a scale: the same shape, other intervals."""
        return Line(tuple(replace(t, m=move(t.m, n, key)) for t in self.tones), self.long)

    def slow(self, k):
        """k times as slow."""
        return Line(tuple(replace(t, at=t.at * k, long=t.long * k) for t in self.tones), self.long * k)

    def flip(self, key, axis=None):
        """Upside down around a note (the first one), along a scale."""
        axis = self.tones[0].m if axis is None else axis

        def turned(m):
            n = 0
            while move(axis, n, key) < m:
                n += 1
            while move(axis, n, key) > m:
                n -= 1
            return move(axis, -n, key)
        return Line(tuple(replace(t, m=turned(t.m)) for t in self.tones), self.long)

    def back(self):
        """From the end to the start."""
        return Line(tuple(sorted((replace(t, at=self.long - t.at - t.long) for t in self.tones), key=lambda t: t.at)), self.long)

    def cut(self, a, b):
        """Only the beats from a to b."""
        return Line(tuple(replace(t, at=t.at - a, long=min(t.long, b - t.at)) for t in self.tones if a <= t.at < b), b - a)

    def only(self, *which):
        """Only these notes, counted from 0. The others become rests."""
        return Line(tuple(t for i, t in enumerate(self.tones) if i in which), self.long)

    def louder(self, d):
        return Line(tuple(replace(t, v=t.v + d) for t in self.tones), self.long)

    def rings(self):
        return Line(tuple(replace(t, ring=True) for t in self.tones), self.long)


def line(s, key=None, octave=4, meter=4):
    """Read a melody. Tokens: `g#4:1.5` a note and its beats (the beats stay until changed), `-:2` a rest, `d4+a4` together, `!` louder and
    `?` softer (twice for more), `~` lets it ring, `|` checks that a bar is full. With a key, `5` `7b,` `3'` are steps of its scale (`b4` is always the note b)."""
    tones, at, long = [], 0.0, 1.0
    for tok in s.split():
        if tok == "|":
            if abs(at / meter - round(at / meter)) > 1e-6:
                raise ValueError(f"the bar line after {at:g} beats is not at the end of a bar of {meter}: {s!r}")
            at = round(at / meter) * meter * 1.0  # thirds add up to whole bars again
            continue
        body, _, beats = tok.partition(":")
        if beats:
            marks = beats.lstrip("0123456789./")
            long, body = float(Fraction(beats[:len(beats) - len(marks)])), body + marks
        v, ring = 0.13 * (body.count("!") - body.count("?")), "~" in body
        body = body.strip("!?~")
        if body not in ("-", "r"):
            for b in body.split("+"):
                q = re.fullmatch(r"(\d+)([#b]?)([,']*)", b)
                if q:
                    if not key:
                        raise ValueError(f"{b!r} is a step of a scale, but no key is given")
                    m = step(key, int(q[1]), octave) + SIGN[q[2]] + 12 * (q[3].count("'") - q[3].count(","))
                else:
                    m = pitch(b)
                tones.append(Tone(at, long, m, v, ring))
        at += long
    return Line(tuple(tones), at)
