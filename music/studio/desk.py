"""The desk: a Track with its chords and its time, Parts that play in it, and the mix.

Positions are bars, counted from 0, and may have fractions (2.5 is the middle of the third bar). Lengths are beats. How hard is 0 to 1.
`level` is how loud a part is when it plays, against the others: 0 is the lead, -8 lies behind it. The desk measures and sets it, so numbers mean the
same for a thin glass and a thick pad. Everything that is chance has a name and a seed.
"""
import hashlib
import json
import multiprocessing as mp
import os
import time as _time
from functools import lru_cache
from pathlib import Path

import numpy as np

from . import master, rooms, theory
from .dsp import F, SR, band, curve, db, dice, drift, eq, pan, soft, through
from .theory import Chord, Line, chord, line, pitch, voicing
from .voices import VOICES, halo

LOW = {"kick": 28, "tom": 30, "sub": 26, "bass": 32, "upright": 34, "felt": 55, "piano": 60, "rhodes": 60, "wurli": 80, "organ": 60, "cello": 50, "horn": 60, "violin": 180, "tines": 60, "joint": 40, "train": 32,
       "pad": 110, "saws": 110, "strings": 120, "choir": 150, "guitar": 80, "nylon": 75, "clap": 420, "hat": 3500, "shaker": 2500, "conga": 130, "brush": 250, "ride": 400, "crash": 450}
WHERE = "lake park home busy river rail air water".split()
HOURS = "dawn day gold night late".split()
SKIES = "clear cloud rain snow storm fog heat".split()
DAYS = "spring summer autumn winter holidays firstsnow opening".split()
DOING = "walk ride fish game race".split()


KEPT = Path(__file__).resolve().parents[1] / "out" / "kept"  # sounds of parts that did not change since the last time
_track = None  # what the helpers of render() work on


def _source():
    h = hashlib.sha1()
    for f in ("dsp", "voices", "drums", "theory", "desk"):
        h.update((Path(__file__).parent / f"{f}.py").read_bytes())
    return h.hexdigest()


def _make(who):
    """One part up to its fader, in a process of its own. Gives numbers, and leaves the sound in a file."""
    t, p, t0 = _track, _track.parts[who], _time.time()
    key = hashlib.sha1(repr((t._src, t.samples, t.seed, p.name, p.voice, p.spread, p.takes, sorted(p.how.items()), p.events(), [(t.time(a * t.meter), t.time(b * t.meter), f, sorted(h.items())) for a, b, f, h in p.beds])).encode()).hexdigest()[:20]
    f = KEPT / f"{key}.npy"
    if f.exists():
        x = np.load(f)
        f.touch()
    else:
        x = p.sound()
        KEPT.mkdir(parents=True, exist_ok=True)
        tmp = KEPT / f"{key}.{who}.{os.getpid()}.tmp.npy"
        np.save(tmp, x)
        tmp.rename(f)
    if p.pedal and p.voice in ("felt", "piano"):
        x = x + through(x, halo()) * F(db(-19))
    x = band(x, p.low, p.high) if p.high else band(x, p.low)
    for g in p.fx:
        x = np.asarray(g(x, p), F)[:, :t.samples]
    if p.pan:
        x = pan(x, p.pan)
    if p.rides:
        x = x * db(curve(t.samples, [(t.time(b * t.meter), d) for b, d in p.rides])).astype(F)
    now = master.loudness(x)
    out = KEPT / f"{key}.{who}.{os.getpid()}.mix.npy"  # two people may be playing the same score
    np.save(out, x)
    return who, str(out), now, clicks(x, [e[0] for e in p.events()]) if p.voice not in ("rain", "crackle", "radiator", "joint", "train") else [], _time.time() - t0


def clicks(x, starts, over=13.0):
    """Moments at which the top of the spectrum jumps for a millisecond though nobody struck anything: a cut wave, a loop that does not close."""
    y = (band(np.atleast_2d(x).mean(0), 5000, None, 4) ** 2)
    k = len(y) // 44
    e = 10 * np.log10(y[:k * 44].reshape(k, 44).mean(1) + 1e-14)
    if k < 200:
        return []
    from scipy.ndimage import percentile_filter
    top = e.max()
    around = np.maximum(percentile_filter(e, 94, 81), top - 50)  # the pulses of a bowed string come every few milliseconds and are no clicks
    at = np.where((e > around + over) & (e > top - 30) & (e > -75))[0] * 44 / SR
    s = np.sort(np.array(starts)) if len(starts) else np.array([-9.0])
    i = np.clip(np.searchsorted(s, at + 0.004) - 1, 0, len(s) - 1)
    at = at[(at - s[i] > 0.05) | (at < s[i] - 0.004)]
    return [float(a) for j, a in enumerate(at) if not j or a - at[j - 1] > 0.02]


def tags(s, known, what):
    """"lake park:.5" as weights. Nothing means it does not matter."""
    out = {}
    for w in s.split():
        k, _, g = w.partition(":")
        if k not in known:
            raise ValueError(f"{what}: {k!r} is none of {' '.join(known)}")
        out[k] = float(g or 1)
    return out


@lru_cache(4000)
def _note(who, m, v, s, take, how):
    e = VOICES[who]
    return np.atleast_2d(e["f"](m, v / 25, s, dice(who, m, take), **dict(how))).astype(F)


@lru_cache(4000)
def _hit(who, v, take, how):
    return np.atleast_2d(VOICES[who]["f"](v / 25, dice(who, take), **dict(how))).astype(F)


def even(who, how, ms):
    """Evens out an instrument, as a piano technician does: dB to add to each of these notes so that all are equally loud. A box of wood favours single
    notes by up to ten dB. A tenth of that is left. What was measured once is kept on disk."""
    h = hashlib.sha1(repr((how, [(Path(__file__).parent / f"{f}.py").read_bytes() for f in ("dsp", "voices", "drums")])).encode()).hexdigest()[:16]
    f, e = KEPT / f"even-{who}-{h}.json", VOICES[who]
    known = json.loads(f.read_text()) if f.exists() else {}
    new = sorted({int(m) for m in ms} - {int(m) for m in known})
    for m in new:
        r = dice("even", who, m)
        x = e["f"]([(0.0, m, 0.6, 1.2)], r, **dict(how)) if e["kind"] == "line" else e["f"](m, 0.6, 1.2, r, **dict(how))
        known[str(m)] = round(-24 - max(master.blocks(np.atleast_2d(x), 0.4, 0.1)[:14]), 2)
    if new:
        KEPT.mkdir(parents=True, exist_ok=True)
        t = f.with_suffix(f".{os.getpid()}.tmp")
        t.write_text(json.dumps(known))
        t.rename(f)
    return {int(m): float(np.clip(0.9 * v, -30, 30)) for m, v in known.items()}


class Part:
    """One instrument on the desk. Every method that writes notes gives the part back, so they can follow each other."""

    def __init__(self, track, name, voice, level=0.0, pan=0.0, low=None, high=None, loose=9.0, late=0.0, pedal=False, spread=0.25, takes=4, fx=(), sends=None, why="", **how):
        if voice not in VOICES:
            raise ValueError(f"no instrument called {voice!r}. There are: {' '.join(sorted(VOICES))}")
        self.track, self.name, self.voice, self.level, self.pan = track, name, voice, level, pan
        self.low, self.high, self.loose, self.late, self.pedal, self.spread, self.takes = LOW.get(voice, 140) if low is None else low, high, loose, late, pedal, spread, takes
        self.fx, self.sends, self.how, self.kind, self.why = list(fx), sends or {}, how, VOICES[voice]["kind"], why
        self.notes, self.rides, self.beds, self._last, self.broken = [], [], [], {}, False  # broken: made of chords, not a melody

    # -------------------------------------------------------------- writing --
    def note(self, bar, m, long=1.0, v=0.5, beat=0.0, **how):
        """One note, by number or name."""
        self.notes.append((bar * self.track.meter + beat, pitch(m) if isinstance(m, str) else int(m), long, v, how))
        return self

    def play(self, bar, what, v=0.5, key=None, octave=4, up=0, long=1.0, shape=0.006, **how):
        """A melody: text or a Line. `v` may be a curve over the whole line, such as (0.4, 0.6, 0.45). High notes come a little louder, the last a little softer."""
        t = self.track
        l = line(what, t.key_at(bar * t.meter) if key is None and any(w[0].isdigit() for w in what.replace("+", " ").split()) else key, octave, t.meter) if isinstance(what, str) else what
        if not l.tones:
            return self
        mid = np.mean([e.m for e in l.tones])
        for i, e in enumerate(l.tones):
            g = float(np.interp(e.at / max(l.long, 1e-9), np.linspace(0, 1, len(v)), v)) if np.ndim(v) else v
            g += e.v + shape * (e.m - mid) + (0.025 if e.at % t.meter == 0 else 0) - (0.04 if i == len(l.tones) - 1 and i else 0)
            n = e.long * long
            self.notes.append((bar * t.meter + e.at, e.m + up, max(n, 5.0) if e.ring and self.kind == "note" else n, float(np.clip(g, 0.06, 1)), how))
        return self

    def chord(self, bar, notes, long=2.0, v=0.5, roll=0.02, beat=0.0, top=1.12, **how):
        """Notes together, from below a few hundredths of a second apart like fingers, the top one a little harder. Notes are numbers, or a text such as "d3 a3 f#4"."""
        c = [pitch(n) for n in notes.split()] if isinstance(notes, str) else list(notes)
        for i, m in enumerate(c):
            self.notes.append((bar * self.track.meter + beat, int(m), long, min(1.0, v * (top if i == len(c) - 1 and i else 0.94)), {**how, "_late": i * roll}))
        return self

    # Everything below reads the chords of the track.
    def voicings(self, n=4, lo=52, hi=76, rub=False, top=None):
        """One voicing for every chord of the track: (beat, until, notes), each as close to the last as it can be."""
        k = (n, lo, hi, rub, top)
        if k not in self._last or self._last[k][0] != len(self.track.harmony):
            out, near = [], None
            for a, b, c in self.track.spans():
                near = voicing(c, n, lo, hi, near, top, rub)
                out.append((a, b, near))
            self._last[k] = (len(self.track.harmony), out)
        return self._last[k][1]

    def _inside(self, a, b, **k):
        m = self.track.meter
        return [(max(x, a * m), min(y, b * m), c) for x, y, c in self.voicings(**k) if y > a * m + 1e-6 and x < b * m - 1e-6]

    def hold(self, a, b, n=4, lo=52, hi=76, v=0.5, over=0.0, tie=True, **how):
        """Held chords from bar a to bar b. A note that stays in the next chord is not struck again. `over` is how many beats each lasts into the next."""
        open_, k = {}, {q: how.pop(q) for q in ("rub", "top") if q in how}
        lv = (lambda beat: float(np.interp((beat / self.track.meter - a) / (b - a), np.linspace(0, 1, len(v)), v))) if np.ndim(v) else (lambda beat: v)
        for x, y, c in self._inside(a, b, n=n, lo=lo, hi=hi, **k):
            for m in [m for m in open_ if m not in c or not tie]:
                s = open_.pop(m)
                self.notes.append((s, m, x - s + over, lv(s), how))
            for m in c:
                open_.setdefault(m, x)
            end = y
        for m, s in open_.items():
            self.notes.append((s, m, end - s, lv(s), how))
        return self

    def comp(self, a, b, rhythm, n=4, lo=52, hi=76, v=0.5, roll=0.006, every=1, **how):
        """Chords in a rhythm: (beat, length, how hard) three by three, repeated every `every` bars. How hard is multiplied with `v`."""
        self.broken = True
        m, k = self.track.meter, {q: how.pop(q) for q in ("rub", "top") if q in how}
        spans = self._inside(a, b, n=n, lo=lo, hi=hi, **k)
        for bar in np.arange(a, b, every):
            for beat, long, g in rhythm:
                at = bar * m + beat
                if at < b * m - 1e-6:
                    c = next(c for x, y, c in spans if x - 1e-6 <= at < y - 1e-6)
                    self.chord(0, c, long, v * g, roll, at, **how)
        return self

    def arp(self, a, b, pattern, step=0.5, n=4, lo=52, hi=76, v=0.5, long=None, **how):
        """A broken chord. The pattern counts the notes of the voicing from below, 0 first; - is a rest, + a note an octave up (`0 2 1+ 3 - 2`). It starts anew in every bar
        if it fills whole bars, and runs on otherwise."""
        self.broken = True
        m, toks, k = self.track.meter, pattern.split(), {q: how.pop(q) for q in ("rub", "top") if q in how}
        spans, i, at = self._inside(a, b, n=n, lo=lo, hi=hi, **k), 0, a * m
        while at < b * m - 1e-6:
            w = toks[i % len(toks)]
            if w not in "-r":
                c = next(c for x, y, c in spans if x - 1e-6 <= at < y - 1e-6)
                j = int(w.strip("+!?"))
                g = (float(np.interp((at / m - a) / (b - a), np.linspace(0, 1, len(v)), v)) if np.ndim(v) else v) + 0.13 * (w.count("!") - w.count("?")) + (0.04 if abs(at % m) < 1e-6 else 0)
                self.notes.append((at, c[j % len(c)] + 12 * (j // len(c) + w.count("+")), long or step, float(np.clip(g, 0.05, 1)), how))
            i, at = i + 1, at + step
        return self

    def roots(self, a, b, lo=28, v=0.5, long=0.95, rhythm=None, every=1, **how):
        """The bass: the lowest note of each chord, above `lo`. With a rhythm of (beat, length, how hard[, half steps up]) it repeats every `every` bars, else each is held."""
        self.broken = True
        t, m = self.track, self.track.meter
        low = lambda c: lo + (c.bass - lo) % 12
        for x, y, c in t.spans():
            x, y = max(x, a * m), min(y, b * m)
            if y <= x:
                continue
            if rhythm is None:
                self.notes.append((x, low(c), (y - x) * long, v, how))
                continue
            for bar in np.arange(a, b, every):
                for beat, l, g, *up in rhythm:
                    at = bar * m + beat
                    if x - 1e-6 <= at < y - 1e-6:
                        self.notes.append((at, low(c) + (up[0] if up else 0), min(l, y - at) if not up else l, v * g, how))
        return self

    def drops(self, a, b, each=2.0, lo=67, hi=91, v=0.4, grid=0.5, long=3.0, seed=0, leap=14, **how):
        """Single notes that fall by chance, about one every `each` beats: always notes of the chord, never the same twice, no jump wider than `leap`,
        more often off the beat than on it. Over a major seventh they leave out the root, which would rub against it."""
        t, m = self.track, self.track.meter
        r, at, last = dice(t.seed, self.name, "drops", a, seed), a * m, None
        while True:
            at += max(grid, r.exponential(each * 0.6) + each * 0.4)
            q = round(at / grid) * grid
            if q >= b * m - 1e-6:
                return self
            c = t.chord_at(q)
            good = [n for n in c.notes(lo, hi) if n % 12 != c.root or (c.root + 11) % 12 not in c.tones]
            some = [n for n in good if n != last and (last is None or abs(n - last) <= leap)] or good
            w = np.array([(0.6 if n % 12 == c.root else 1.0) * (1.6 if last is not None and 2 < abs(n - last) < 8 else 1.0) for n in some])
            last = int(r.choice(some, p=w / w.sum()))
            self.notes.append((q, last, long, float(np.clip(v * r.uniform(0.7, 1.15), 0.05, 1)), how))

    def beat(self, a, b, pattern, v=1.0, step=0.25, **how):
        """Drums. One sign a step: X hard, x normal, o soft, . nothing, or 1 to 9. A pattern longer than a bar goes on over the bar line."""
        s = pattern.replace(" ", "").replace("|", "")
        g = {"X": 1.0, "x": 0.8, "o": 0.45, ".": 0}
        n = int(round((b - a) * self.track.meter / step))
        for i in range(n):
            q = g.get(s[i % len(s)], None)
            q = int(s[i % len(s)]) / 9 if q is None else q
            if q:
                self.notes.append((a * self.track.meter + i * step, 0, 0, float(min(1, q * v)), how))
        return self

    def hit(self, bar, v=0.8, beat=0.0, **how):
        self.notes.append((bar * self.track.meter + beat, 0, 0, v, how))
        return self

    def bed(self, a, b, fade=(4.0, 6.0), **how):
        """A sound of a place from bar a to bar b, with seconds to come and go."""
        self.beds.append((a, b, fade, how))
        return self

    def ride(self, *points):
        """The fader over the track: (bar, dB) points."""
        self.rides = list(points)
        return self

    def rest(self, a, b):
        """Take out what was written between two bars."""
        m = self.track.meter
        self.notes = [n for n in self.notes if not a * m - 1e-6 <= n[0] < b * m - 1e-6]
        return self

    # -------------------------------------------------------------- playing --
    def events(self):
        """What is really played: seconds, note, how hard, seconds held. Hands are never exact, but the same hands every time."""
        t, r = self.track, dice(self.track.seed, self.name, "hands")
        ns = sorted(self.notes, key=lambda n: (n[0], n[1]))
        lag, out, change = 0.0, [], [a for a, b, c in t.spans()] + [t.bars * t.meter]
        for beat, m, long, v, how in ns:
            lag = 0.8 * lag + 0.6 * r.standard_normal()
            at = t.time(t.swung(beat)) + (self.late + self.loose * (0.55 * lag + 0.45 * r.standard_normal())) / 1000 + how.get("_late", 0)
            end = t.time(t.swung(beat + long)) + how.get("_late", 0)
            if self.pedal and self.kind == "note":
                up = next((c for c in change if c > beat + 0.55), t.bars * t.meter)
                end = min(max(end, t.time(up) + 0.09), at + (self.pedal if self.pedal is not True else 9.0))
            out.append((max(0.0, at), m, float(np.clip(v * (1 + 0.045 * r.standard_normal()), 0.04, 1)), max(0.04, end - at), {k: q for k, q in how.items() if k != "_late"}))
        return out

    def sound(self):
        """The part by itself, before level and room."""
        n, x = self.track.samples, np.zeros((2, self.track.samples), F)
        ev = self.events()
        gain = even(self.voice, tuple(sorted(self.how.items())), [e[1] for e in ev]) if self.kind in ("note", "line") else {}
        if self.kind == "note":
            for i, (t, m, v, s, how) in enumerate(ev):
                h = tuple(sorted({**self.how, **how}.items()))
                y = _note(self.voice, m, max(1, round(v * 25)), round(s / 0.04) * 0.04, i % self.takes, h)
                y = pan(y, np.clip(self.spread * (m - 64) / 24, -0.6, 0.6)) if self.spread else y
                self._put(x, y, t, db(gain[m]))
        elif self.kind == "line":
            k = 0
            while k < len(ev):  # one breath: until a pause of a third of a second, or a note with other wishes
                j = k + 1
                while j < len(ev) and ev[j][0] - (ev[j - 1][0] + ev[j - 1][3]) < 0.33 and ev[j][4] == ev[k][4]:
                    j += 1
                t0 = ev[k][0]
                all_ = float(np.average([gain[e[1]] for e in ev[k:j]], weights=[e[3] for e in ev[k:j]]))
                y = VOICES[self.voice]["f"]([(t - t0, m, v * db(np.clip(gain[m] - all_, -9, 9)), s) for t, m, v, s, _ in ev[k:j]], dice(self.track.seed, self.name, k), **{**self.how, **ev[k][4]})
                self._put(x, np.atleast_2d(y), t0, db(all_))
                k = j
        elif self.kind == "hit":
            for i, (t, m, v, s, how) in enumerate(ev):
                self._put(x, _hit(self.voice, max(1, round(v * 25)), i % self.takes, tuple(sorted({**self.how, **how}.items()))), t - EARLY.get(self.voice, 0), 1.0)
        for i, (a, b, fade, how) in enumerate(self.beds):
            t0, t1 = self.track.time(a * self.track.meter), min(self.track.time(b * self.track.meter), n / SR)
            y = VOICES[self.voice]["f"](t1 - t0, dice(self.track.seed, self.name, "bed", i), **{**self.how, **how})
            self._put(x, np.atleast_2d(y) * soft(np.shape(y)[-1], *fade), t0, 1.0)
        return x

    @staticmethod
    def _put(x, y, t, g):
        i = int(round(t * SR))
        o, n = max(0, -i), min(y.shape[1], x.shape[1] - i)
        if n > o:
            x[:, i + o:i + n] += F(g) * (y[:, o:n] if len(y) == 2 else y[[0, 0], o:n])


EARLY = {"clap": 0.0105, "shaker": 0.014}  # their loudest moment comes after their start


class Track:
    """A piece: its time, its chords, its parts, and where in the city it fits."""

    def __init__(self, title, bpm=70, key="C major", meter=4, seed=1, loud=-20.0, kind="calm", swing=0.0, where="", hour="", sky="", days="", doing="", early=False, after=0, rare=1.0, disc=False, line=""):
        self.title, self.key, self.meter, self.seed, self.loud, self.kind, self.swing, self.blurb = title, key, meter, seed, loud, kind, swing, line
        self.fits = dict(where=tags(where, WHERE, "where"), hour=tags(hour, HOURS, "hour"), sky=tags(sky, SKIES, "sky"), days=tags(days, DAYS, "days"), doing=tags(doing, DOING, "doing"), early=early, after=after, rare=rare, disc=disc)
        self.parts, self.harmony, self.form, self._tempo, self._breath, self._clock = {}, [], [], [(0, bpm)], None, None
        self.bars, self.tail, self.spaces, self.echo, self.free = 0, 6.0, {}, dict(beats=0.75, keep=0.42, times=6, low=260, high=3600), []
        self.excused, self.turns = {}, []

    # ----------------------------------------------------------------- time --
    def tempo(self, *points):
        """(bar, beats a minute) points, gliding from one to the next. Two points at the same bar make a step."""
        self._tempo, self._clock = [(b * self.meter, v) for b, v in points], None
        return self

    def breathe(self, bars=4, depth=0.03):
        """Every phrase of so many bars begins a little slowly, moves on in the middle and settles at its end."""
        self._breath, self._clock = (bars * self.meter, depth), None
        return self

    def time(self, beat):
        """Seconds at which a beat falls."""
        if self._clock is None:
            g = np.arange(0, (self.bars + 40) * self.meter * 24 + 1) / 24
            v = np.interp(g, *np.array(self._tempo, float).T)
            if self._breath:
                v = v * (1 - self._breath[1] * np.cos(2 * np.pi * g / self._breath[0]))
            self._clock = g, 0.3 + np.r_[0, np.cumsum(2.5 / (0.5 * (v[1:] + v[:-1])))]
        g, s = self._clock
        return float(np.interp(beat, g, s)) if np.ndim(beat) == 0 else np.interp(beat, g, s)

    def swung(self, beat):
        """The second half of every beat comes late: 0 is even, 1 are triplets."""
        if not self.swing:
            return beat
        w, u = np.floor(beat), beat % 1
        k = 0.5 + self.swing / 6
        return w + (u * 2 * k if u < 0.5 else k + (u - 0.5) * 2 * (1 - k))

    # ---------------------------------------------------------------- chords --
    def chords(self, text, at=None):
        """A lead sheet: bars between |, each shared evenly by what stands in it. A dot holds the chord before. `x4` at the end plays it four times.
        Goes on where the last one stopped, or from bar `at`. Gives the bar after its last one."""
        body, _, times = text.partition(" x")
        bar = self.bars if at is None else at
        for _ in range(int(times or 1)):
            for b in [b.split() for b in body.replace("\n", " ").split("|") if b.strip()]:
                for i, c in enumerate(b):
                    if c != ".":
                        self.harmony.append((bar * self.meter + i * self.meter / len(b), chord(c)))
                bar += 1
        self.harmony.sort(key=lambda h: h[0])
        self.bars, self._clock = max(self.bars, bar), None
        return bar

    def spans(self):
        """(from, to, chord) in beats. The same chord again is one long one."""
        out = []
        for i, (a, c) in enumerate(self.harmony):
            b = self.harmony[i + 1][0] if i + 1 < len(self.harmony) else self.bars * self.meter
            if out and out[-1][2] == c:
                out[-1] = (out[-1][0], b, c)
            else:
                out.append((a, b, c))
        return out

    def chord_at(self, beat) -> Chord:
        return next((c for a, b, c in self.spans() if a - 1e-6 <= beat < b - 1e-6), self.harmony[-1][1])

    def into(self, key, bar, to):
        """Between two bars the piece is in another key: for steps written as digits, and so that the checks know its notes."""
        self.turns.append((bar * self.meter, to * self.meter, key))

    def key_at(self, beat):
        return next((k for a, b, k in self.turns if a - 1e-6 <= beat < b - 1e-6), self.key)

    def section(self, name, bar):
        """A name for a part of the form, for the pictures and the checks."""
        self.form.append((bar, name))
        return bar

    # ----------------------------------------------------------------- parts --
    def part(self, name, voice=None, level=0.0, **k):
        """A new part. Sends into rooms are written as room=-14, hall=-9, echo=-12 (dB against the part itself)."""
        sends = {s: k.pop(s) for s in (*rooms.ROOMS, "echo") if s in k and k[s] is not None}
        p = Part(self, name, voice or name, level, sends=sends, **k)
        if name in self.parts:
            raise ValueError(f"there is already a part called {name!r}")
        self.parts[name] = p
        return p

    def allow(self, bar, to, why, what=""):
        """Says that notes which rub between these bars are meant. With what="low" only close intervals in the bass are."""
        self.free.append((bar * self.meter, to * self.meter, why, what))

    def excuse(self, check, why):
        """Says that a limit of check.py does not hold for this track, and why: excuse("silence", "the wait before the last verse is the point")."""
        self.excused[check] = why

    def hits(self, who):
        return [(t, v) for t, m, v, s, h in self.parts[who].events()] if who in self.parts else []

    @property
    def seconds(self):
        return self.time(self.bars * self.meter) + self.tail

    @property
    def samples(self):
        return int(self.seconds * SR)

    # ------------------------------------------------------------------- mix --
    def render(self, only=None, stems=None, say=print, jobs=4):
        """Play everything and mix it. Gives the master, and what the desk learnt about every part."""
        t0, n = _time.time(), self.samples
        dry, sent, facts = np.zeros((2, n), F), {}, {}
        global _track
        _track, self._src = self, _source()
        some = [p.name for p in self.parts.values() if not only or p.name in only]
        with mp.get_context("fork").Pool(min(jobs, len(some))) as pool:
            for who, f, now, bad, took in pool.imap(_make, some):
                p, x = self.parts[who], np.load(f)
                Path(f).unlink()
                if now < -100:
                    say(f"  {who}: silent")
                    continue
                x *= F(db(-24 + p.level - now))
                dry += x
                for s, g in p.sends.items():
                    sent.setdefault(s, np.zeros((2, n), F))
                    sent[s] += x * F(db(g))
                facts[who] = dict(voice=p.voice, level=p.level, notes=len(p.notes), third=_third(x), clicks=bad, took=took)
                if stems:
                    master.wav(stems / f"{who}.wav", x)
        if "echo" in sent:
            e = self.echo
            y = repeats_of(self, sent.pop("echo"), e)
            facts["(echo)"] = dict(voice="", third=_third(y), notes=0, level=None)
            dry += y
            far = next((s for s in ("sky", "church", "hall") if s in sent), None)
            if far:
                sent[far] += y * F(0.35)
        for s in list(sent):
            y = band(rooms.echo_of(band(sent.pop(s), 170, 9500, 1), s, dice(self.seed, s)), 150, None)
            y = eq(y, ("bell", 310, -2.0, 0.9))
            facts[f"({s})"] = dict(voice="", third=_third(y), notes=0, level=None)
            dry += y
        dry *= soft(n, 0.02, min(self.tail * 0.8, 5.0))
        x, leaned, held = master.finish(dry, self.loud, self.kind, say=say)
        x = master.trim(x)
        facts["*heard"], facts["*leaned"], facts["*held"] = _heard(facts), leaned, held  # no part is called that
        old = sorted(KEPT.glob("*.npy"), key=lambda f: -f.stat().st_mtime)
        for f in old[90:]:  # about 5 GB at most
            f.unlink(missing_ok=True)
        say(f"{self.title}: {self.seconds:.0f} s of music in {_time.time() - t0:.0f} s (" + ", ".join(f"{k} {f['took']:.0f}" for k, f in facts.items() if isinstance(f, dict) and "took" in f) + ")")
        return x, facts


def repeats_of(t, x, e):
    b = t._tempo[0][1]
    return rooms.repeats(x, e["beats"] * 60 / b, e["keep"], e["times"], e["low"], e["high"], dice(t.seed, "echo"))


def _third(x, hop=0.5):
    """Energy in thirds of an octave for every half second, for the question who covers whom."""
    n = int(hop * SR)
    k = x.shape[1] // n
    P = sum(np.abs(np.fft.rfft(c[:k * n].reshape(k, n) * np.hanning(n).astype(F))) ** 2 for c in x)
    f = np.arange(P.shape[1]) / hop
    return np.array([P[:, (f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))].sum(1) for c in master.BANDS]).T.astype(F) + 1e-9


def _heard(facts):
    """For every part: how much of its sound lies where nothing louder covers it, while it plays. Below 0.3 one hardly notices it."""
    all_, out = sum(f["third"] for f in facts.values()), {}
    for k, f in facts.items():
        if k.startswith("("):
            continue
        e = f["third"] * _ear()
        on = e.sum(1) > e.sum(1).max() * 0.05
        free = f["third"] > 0.6 * (all_ - f["third"])
        out[k] = float(np.median((e * free).sum(1)[on] / e.sum(1)[on])) if on.any() else 0.0
    return out


def _ear():
    """Roughly how much each band counts at a low volume."""
    f = master.BANDS
    return (f ** 2 / (f ** 2 + 180 ** 2) / (1 + (f / 9000) ** 4)).astype(F)
