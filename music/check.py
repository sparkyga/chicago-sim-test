"""Everything that can be known about a track without hearing it. Limits that are broken are errors, and render.py then writes no file for the game.

    python music/check.py                  reads every score again (seconds; no sound)
    python music/check.py late-train       the score, and the file in public/music
    python music/check.py late-train --at 89   who makes which tones at that second: for shrill, muddy or crowded moments

A limit that is broken on purpose is excused in the score: t.excuse("silence", "the wait before the last verse is the point"), and
notes that are meant to rub with t.allow(bar, to, "why").
"""
import argparse
import runpy
import sys
from itertools import combinations
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import SR, VOICES, master, theory  # noqa: E402
from studio.dsp import band, hz  # noqa: E402
from studio.picture import COLORS, DIM, INK, LINE, Sheet, spectrogram  # noqa: E402

HERE = Path(__file__).resolve().parent
TRACKS, SONGS, FILES, OUT = HERE / "tracks", HERE.parent / "src/core/songs", HERE.parent / "public/music", HERE / "out"
SUSTAIN = {"pad", "saws", "strings", "choir", "organ", "sub"}  # they sound as long as they are held
# Seconds after which a struck or plucked note no longer gets in anybody's way.
FADES = {"felt": 1.6, "piano": 1.6, "rhodes": 2.0, "tines": 1.8, "wurli": 1.4, "vibes": 2.0, "glass": 1.8, "bowl": 2.5, "nylon": 1.3, "guitar": 1.3, "harp": 1.4, "celesta": 1.2, "musicbox": 1.0, "marimba": 0.5, "kalimba": 0.8, "pluck": 1.1, "upright": 1.0, "bass": 1.5}
# What a track of each kind may do: (least, most). "calm" is nearly everything, "groove" has a beat.
LIMITS = {
    "calm": dict(length=(110, 320), range=(2.5, 16), jump=(0, 15), notes=(0.25, 4.5), rush=(0, 9), silence=(0, 9), again=(0, 0.5)),
    "groove": dict(length=(90, 320), range=(1.0, 12), jump=(0, 13), notes=(2, 24), rush=(0, 34), silence=(0, 4), again=(0, 0.72)),
}


def load(name):
    """The Track in tracks/<name>.py. The file name is its id."""
    f = TRACKS / f"{name}.py"
    if not f.exists():
        raise SystemExit(f"no track called {name}. There are: {' '.join(names())}")
    return runpy.run_path(str(f))["t"]


def names():
    return sorted(f.stem for f in TRACKS.glob("*.py"))


class Report:
    def __init__(self, t):
        self.t, self.rows, self.used = t, [], set()

    def say(self, what, ok, text, soft=False):
        """ok True, or False: an error unless excused, or only a remark if `soft`."""
        k = what.split()[0]
        if not ok and k in self.t.excused:
            self.used.add(k)
            self.rows.append(("meant", what, f"{text}  ({self.t.excused[k]})"))
        else:
            self.rows.append(("ok" if ok else "look" if soft else "ERROR", what, text))

    def within(self, what, v, lim, unit="", fmt="{:.1f}", soft=False):
        self.say(what, lim[0] <= v <= lim[1], f"{fmt.format(v)}{unit}   ({lim[0]:g} to {lim[1]:g})", soft)

    @property
    def errors(self):
        return [r for r in self.rows if r[0] == "ERROR"]

    def show(self, all_=True):
        for s, w, x in self.rows:
            if all_ or s != "ok":
                print(f"  {s:5s} {w:16s} {x}")


# ------------------------------------------------------------------ score --
def tones(t):
    """All pitched notes as they are heard: (start, end, number, how hard, part), seconds."""
    out = []
    for p in t.parts.values():
        if p.kind == "hit" or p.voice in ("kick",):
            continue
        for at, m, v, s, how in p.events():
            if m:
                e = at + s if p.kind == "line" or p.voice in SUSTAIN else at + min(s, FADES.get(p.voice, 1.5) * (1.6 if m < 50 else 1))
                out.append((at, e, m, v, p.name))
    return sorted(out)


def bar_of(t, s):
    g = np.array([t.time(b * t.meter) for b in range(int(t.bars) + 2)])
    i = int(np.clip(np.searchsorted(g, s, "right") - 1, 0, len(g) - 2))
    return i + (s - g[i]) / (g[i + 1] - g[i])


def free(t, bar, what=""):
    return any(a <= bar * t.meter + 1e-6 < b and w in ("", what) for a, b, _, w in t.free)


def rubs(t, ns):
    """Notes that sound out of tune together (a half step, or one and an octave), and intervals too close for the bass."""
    bad, low, seen = [], [], set()
    beat = 60 / t._tempo[0][1]
    for i, (a, b, m, v, p) in enumerate(ns):
        for c, d, n, w, q in ns[i + 1:]:
            if c >= b - 0.05:
                break
            both, gap = min(b, d) - c, abs(m - n)
            if both < 0.12 or not gap:
                continue
            x, bar = (min(m, n), max(m, n)), bar_of(t, c)
            key, who = (x, round(bar * 2)), (p, q) if m < n else (q, p)
            if key in seen or free(t, bar):
                continue
            if p == q and t.parts[p].kind == "note" and t.parts[p].voice not in SUSTAIN and c - a > 0.25:
                continue  # one step after another on strings that already die away
            # A major seventh turned over (b and c side by side) is a colour high up and only if both belong to the chord.
            ch = t.chord_at(bar * t.meter)
            if gap in (1, 13) and both > 0.3 * beat and both > 0.2 and not (gap == 1 and x[0] >= 59 and ch.has(m) and ch.has(n) and both < 1.2):
                bad.append((bar, *who, x, both)), seen.add(key)
            elif theory.muddy(*x) and both > 0.3 and not free(t, bar, "low"):
                low.append((bar, *who, x, both)), seen.add(key)
    return bad, low


def strangers(t):
    """Long melody notes that belong neither to the chord nor to the key, and long ones that hang a half step above a note of the chord."""
    out, hang, long_ = [], [], 0
    for p in t.parts.values():
        if p.kind == "hit" or VOICES[p.voice]["kind"] == "field":
            continue
        for beat, m, long, v, how in p.notes:
            if not m or long < 0.9:
                continue
            ch, bar = t.chord_at(beat), beat / t.meter
            if free(t, bar):
                continue
            long_ += 1
            if ch.has(m):
                continue
            if m % 12 not in theory.scale(t.key_at(beat)):
                # the next chord may explain it
                if not t.chord_at(beat + 0.75).has(m):
                    out.append((bar, p.name, m, ch.name))
            elif long >= 1.9 and any((m - c) % 12 == 1 for c in ch.tones):
                hang.append((bar, p.name, m, ch.name))
    return out, hang, long_


def melody(t, p):
    """How a line is built: range, steps and leaps, where it is highest, how much it breathes."""
    top = {}
    for beat, m, long, v, how in p.notes:
        if m and m > top.get(round(beat, 3), (0, 0))[0]:
            top[round(beat, 3)] = (m, long)
    at = sorted(top)
    if len(at) < 6:
        return None
    ms = np.array([top[a][0] for a in at])
    d = np.diff(ms)
    gaps = [b - (a + top[a][1]) for a, b in zip(at, at[1:])]
    rests = sum(g for g in gaps if g > 0.9)
    run, longest = at[0], 0
    for a, b, g in zip(at, at[1:], gaps):
        if g > 0.9:
            longest, run = max(longest, a - run), b
    longest = max(longest, at[-1] - run)
    leaps = [i for i in range(len(d) - 1) if abs(d[i]) > 7 and np.sign(d[i + 1]) == np.sign(d[i]) and abs(d[i + 1]) > 2]
    return dict(low=ms.min(), high=ms.max(), step=np.mean(np.abs(d) <= 2), leap=np.mean(np.abs(d) > 7), peak=bar_of(t, t.time(at[int(ms.argmax())])), rest=rests / max(1e-9, at[-1] - at[0]), breath=longest, onward=len(leaps), same=np.mean(d == 0))


def doubled(t, who, ns):
    """How much of the time a lead sounds somebody else has the same note, and who. A listener then hears one voice less than was written."""
    mine, by, both, all_ = [n for n in ns if n[4] == who], {}, 0.0, 0.0
    for a, b, m, v, p in mine:
        at = np.zeros(max(1, int((b - a) * 50)), bool)
        for c, d, n, w, q in ns:
            if q != who and n == m and min(b, d) > max(a, c) + 0.05:
                i, j = int((max(a, c) - a) * 50), int((min(b, d) - a) * 50)
                at[i:j] = True
                by[q] = by.get(q, 0) + (j - i) / 50
        both, all_ = both + at.sum() / 50, all_ + len(at) / 50
    return both / max(all_, 1e-9), sorted(by, key=lambda q: -by[q])


def outer(t):
    """Fifths and octaves in a row between the bass and the highest held voice, from chord to chord."""
    bass = next((p for p in t.parts.values() if p.voice in ("sub", "upright", "bass", "cello")), None)
    bad = []
    for p in t.parts.values():
        if p.voice not in ("pad", "strings", "choir", "saws", "organ") or bass is None:
            continue
        pairs = []
        for a, b, c in t.spans():
            up = [m for s, m, l, v, h in p.notes if s <= a + 0.5 < s + l]
            lo = [m for s, m, l, v, h in bass.notes if a - 0.01 <= s < b]
            pairs.append((a, lo[0], max(up)) if up and lo else None)
        for x, y in zip(pairs, pairs[1:]):
            if x and y and x[1] != y[1] and x[2] != y[2] and (x[2] - x[1]) % 12 == (y[2] - y[1]) % 12 in (0, 7) and np.sign(x[1] - y[1]) == np.sign(x[2] - y[2]) and abs(x[2] - y[2]) < 6:
                bad.append((y[0] / t.meter, p.name))
    return bad


def again(t):
    """How many bars are exactly like an earlier one (steps, pitches, who), drums left out, and how long one pattern runs."""
    bars = [[] for _ in range(int(np.ceil(t.bars)))]
    for p in t.parts.values():
        for beat, m, long, v, how in p.notes:
            i = int(beat // t.meter + 1e-6)
            if m and i < len(bars):
                bars[i].append((p.name, round((beat - i * t.meter) * 12), m))
    keys = [frozenset(b) for b in bars]
    n = sum(bool(k) for k in keys)
    M = np.array([[len(a & b) / max(1, len(a | b)) if a and b else 0 for b in keys] for a in keys])
    same = sum(any(k == q for q in keys[:i]) for i, k in enumerate(keys) if k)
    return same / max(1, n), M


def score(t, r):
    ns, L = tones(t), LIMITS[t.kind]
    n, sec = len(ns), t.seconds
    r.within("length", sec, L["length"], " s", "{:.0f}")
    hits = sum(len(p.events()) for p in t.parts.values() if p.kind == "hit")
    starts = np.array(sorted({round(e[0], 2) for e in ns} | {round(e[0], 2) for p in t.parts.values() if p.kind == "hit" for e in p.events()}))
    r.within("notes", len(starts) / sec, L["notes"], " starts a second", "{:.2f}")
    rush = max((np.sum((starts >= s) & (starts < s + 4)) / 4 for s in np.arange(0, sec, 2)), default=0)
    r.within("rush", rush, L["rush"], " starts a second in the busiest four seconds")
    bad, low = rubs(t, ns)
    say = lambda l: "; ".join(f"bar {b:.1f} {p} {theory.name(x[0])} with {theory.name(x[1])}{f' ({q})' if q != p else ''} {s:.1f} s" for b, p, q, x, s in l[:6]) + (f" and {len(l) - 6} more" if len(l) > 6 else "")
    r.say("rubs", not bad, say(bad) or "no half steps against each other")
    r.say("low intervals", not low, say(low) or "clean")
    out, hang, k = strangers(t)
    tell = lambda l: "; ".join(f"bar {b:.2f} {p} {theory.name(m)} over {c}" for b, p, m, c in l[:6]) + (f" and {len(l) - 6} more" if len(l) > 6 else "")
    r.say("strangers", not out, tell(out) or f"all {k} long notes belong to the chord or the key")
    r.say("hanging", len(hang) <= max(1, 0.02 * k), tell(hang) or "no long note a half step above the chord")
    par = outer(t)
    r.say("parallels", len(par) <= 1, "; ".join(f"bar {b:g} {p}" for b, p in par) or "bass and top voice go their own ways", soft=True)
    for p in t.parts.values():
        if VOICES[p.voice]["kind"] == "field" or p.kind == "hit" or not p.notes:
            continue
        ms = [x[1] for x in p.notes]
        v = VOICES[p.voice]
        if min(ms) < v["lo"] - 2 or max(ms) > v["hi"] + 2:
            r.say("compass", False, f"{p.name}: {theory.name(min(ms))} to {theory.name(max(ms))}, the {p.voice} goes from {theory.name(v['lo'])} to {theory.name(v['hi'])}")
        if p.level >= -3 and p.voice not in SUSTAIN and not p.broken and (q := melody(t, p)):
            r.say("line", q["leap"] < 0.35 and q["onward"] < 4 and q["breath"] < (t.meter * 5 if t.kind == "calm" else 99),
                  f"{p.name}: {theory.name(q['low'])} to {theory.name(q['high'])}, highest in bar {q['peak']:.0f} of {t.bars:g}, {q['step']:.0%} steps, {q['leap']:.0%} wide leaps ({q['onward']} go on the same way), silent {q['rest']:.0%}, longest phrase {q['breath']:.0f} beats", soft=True)
            same, by = doubled(t, p.name, ns)
            r.say("doubled", same < 0.3, f"{p.name}: {same:.0%} of the time {' and '.join(by[:2]) or 'nobody'} {'have' if len(by[:2]) > 1 else 'has'} the same note" + ("" if same < 0.3 else ": whoever leads owns the octave, move them out of it"), soft=True)
    a, M = again(t)
    r.within("again", a, L["again"], " of the bars were there before, note for note", "{:.2f}")
    if ns:
        m = np.array([e[2] for e in ns])
        lo, hi = np.percentile(m, (4, 96))
        r.say("register", hi - lo >= 22, f"most notes from {theory.name(lo)} to {theory.name(hi)}")
    last = [c for a, b, c in t.spans()][-2:]
    if t.kind == "calm" and len(last) == 2:
        r.say("ending", not ((last[0].root - last[1].root) % 12 == 7 and 10 in [(x - last[0].root) % 12 for x in last[0].tones] and 4 in [(x - last[0].root) % 12 for x in last[0].tones]), f"{last[0].name} to {last[1].name}: " + "it closes like a hymn; let it stop instead of end", soft=True) if (last[0].root - last[1].root) % 12 == 7 else r.say("ending", True, f"{last[0].name} to {last[1].name}")
    return ns, M


# ------------------------------------------------------------------ sound --
def sound(t, x, r, facts=None):
    L, sec = LIMITS[t.kind], x.shape[1] / SR
    lufs, pk = master.loudness(x), master.peak(x)
    r.within("loudness", lufs, (t.loud - 0.8, t.loud + 0.8), " LUFS")
    r.say("peak", pk <= -1.0, f"{pk:.1f} dBTP   (-1 at most)")
    r.say("clipping", (np.abs(x) >= 0.999).sum() == 0, f"{(np.abs(x) >= 0.999).sum()} samples at the edge")
    r.within("range", master.span(x), L["range"], " LU between quiet and loud")
    s = master.blocks(x, 1.0, 0.25)
    mids = s[8:-24]
    up = np.max(s[4:] - np.maximum(s[:-4], lufs - 14)) if len(s) > 8 else 0
    r.within("jump", max(0, float(up)), L["jump"], " LU louder within a second, at most")
    # Silence: quieter than 32 LU below the track. The first and last seconds do not count.
    q, run, longest, where = master.blocks(x, 0.4, 0.1) < lufs - 30, 0, 0, 0
    for i, v in enumerate(q[:-80]):
        run = run + 1 if v else 0
        if run > longest:
            longest, where = run, i
    r.within("silence", longest / 10, L["silence"], f" s at most, until {where / 10:.0f} s")
    b, ref = master.balance(x), master.reference(t.kind)
    o, oref = master.octaves(b), master.octaves(ref)
    off = o - oref
    r.rows.append(("ok", "balance", "Hz   " + " ".join(f"{int(k):6d}" for k in master._oct)))
    r.rows.append(("ok", "", "is   " + " ".join(f"{v:6.1f}" for v in o)))
    r.rows.append(("ok", "", "off  " + " ".join(f"{v:+6.1f}" for v in off)))
    under, over = master.SPREAD[t.kind]
    far = [(int(k), d) for k, d, u, v in zip(master._oct, off, under, over) if not -u <= d <= v]
    r.say("balance", not far, "; ".join(f"{k} Hz {d:+.0f} dB" for k, d in far) + ", further than nine out of ten pieces by people" if far else "within what music by people does")
    # Mud and harshness as the ear meets them: moments, not averages.
    k = 8192
    m = x.mean(0)[:x.shape[1] // k * k].reshape(-1, k) * np.hanning(k)
    P = np.abs(np.fft.rfft(m, axis=1)) ** 2
    f = np.arange(P.shape[1]) * SR / k
    on = np.where(P.sum(1) > P.sum(1).max() * 1e-3)[0]
    P = P[on]
    tot = P[:, (f > 60) & (f < 12000)].sum(1)
    mud = 10 * np.log10(P[:, (f >= 200) & (f < 400)].sum(1) / tot + 1e-9)
    r.say("mud", np.mean(mud > -1.6) < 0.25, f"200 to 400 Hz: {np.median(mud):.1f} dB of the whole, nearly alone {np.mean(mud > -1.6):.0%} of the time")
    third = np.array([P[:, (f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))].sum(1) for c in (2000, 2520, 3175, 4000, 5040)])
    harsh = 10 * np.log10(third.max(0) / tot + 1e-9)
    r.say("harsh", np.percentile(harsh, 98) < (-6.5 if t.kind == "groove" else -9), f"loudest third of an octave from 2 to 5 kHz: {np.percentile(harsh, 98):.1f} dB of the whole in the worst moments, such as {on[harsh.argmax()] * k / SR:.0f} s (bar {bar_of(t, on[harsh.argmax()] * k / SR):.1f})")
    # A whistle: one narrow line that stands out of the average for the whole track.
    A = 10 * np.log10(P.mean(0) + 1e-12)
    i = np.where((f > 2000) & (f < 9000))[0]
    from scipy.ndimage import median_filter
    lift = A[i] - median_filter(A, 61)[i]
    j = i[lift.argmax()]
    part_ = 10 * np.log10(P[:, j - 2:j + 3].sum() / tot.sum())
    r.say("whistle", lift.max() < 22 or part_ < -28, f"{f[j]:.0f} Hz stands {lift.max():.0f} dB out of its surroundings, {part_:.0f} dB of the whole")
    r.say("dc", np.abs(x.mean(1)).max() < 1e-3, f"{np.abs(x.mean(1)).max():.5f}")
    c = float(np.corrcoef(x)[0, 1])
    lo = band(x, None, 140, 4)
    cl = float(np.corrcoef(lo)[0, 1])
    mono = 10 * np.log10(np.mean(x.mean(0) ** 2) / np.mean(x ** 2) + 1e-12)
    lean = 10 * np.log10(np.mean(x[0] ** 2) / np.mean(x[1] ** 2))
    r.say("stereo", 0.2 < c < 0.985 and cl > 0.55 and mono > -2.6 and abs(lean) < 1.5, f"left and right {c:.2f} alike, below 140 Hz {cl:.2f}, in mono {mono:.1f} dB, leans {lean:+.1f} dB")
    cents, share = tuning(x)
    r.say("tuning", abs(cents) < 9, f"{cents:+.1f} cents against 440, {share:.0%} together")
    bad = [f"{n} at {', '.join(f'{a:.1f}' for a in v['clicks'][:4])} s" for n, v in (facts or {}).items() if isinstance(v, dict) and v.get("clicks")]
    r.say("clicks", not bad, "; ".join(bad) or "none")
    end, start = master.blocks(x[:, -int(1.2 * SR):], 0.4, 0.1), master.blocks(x[:, :int(0.6 * SR)], 0.1, 0.1)
    tail = 20 * np.log10(np.abs(x[:, -441:]).max() + 1e-9)
    r.say("end", tail < -58 and end.max() < lufs - 14, f"last second {end.max():.0f} LUFS, last sample {tail:.0f} dB")
    r.say("start", 20 * np.log10(np.abs(x[:, :441]).max() + 1e-9) < -40, f"begins at {20 * np.log10(np.abs(x[:, :441]).max() + 1e-9):.0f} dB")
    if facts:
        h = facts["heard"]
        lost = [k for k, v in h.items() if v < 0.12 and k not in t.excused]
        r.say("covered", not lost, "  ".join(f"{k} {v:.2f}" for k, v in h.items()), soft=True)
        d = facts["leaned"]
        r.say("held", facts["held"] < (7 if t.kind == "groove" else 4), f"the limiter presses single peaks down by {facts['held']:.1f} dB at most: more is heard as a gulp")
        r.say("leaned", np.abs(d).max() < 2.95, f"the master moved the balance by {d.min():+.1f} to {d.max():+.1f} dB", soft=True)
    return s, o, oref, b, ref


def moment(t, second):
    """The strongest tones of every part at one moment, and how loud each part is there."""
    from studio import desk
    desk._track, t._src = t, desk._source()
    print(f"{t.title}, {second:g} s, bar {bar_of(t, second):.1f}, {t.chord_at(bar_of(t, second) * t.meter).name}")
    for p in t.parts.values():
        f = desk._make(p.name)
        x = np.load(f[1]).mean(0) * desk.db(-24 + p.level - f[2])
        Path(f[1]).unlink()
        m = x[max(0, int((second - 0.09) * SR)):int((second + 0.1) * SR)]
        S, hz_, got = np.abs(np.fft.rfft(m * np.hanning(len(m)), 1 << 16)), np.arange((1 << 15) + 1) * SR / (1 << 16), []
        for _ in range(5):
            i = int(S.argmax())
            got.append((hz_[i], 20 * np.log10(S[i] + 1e-9)))
            S[(hz_ > hz_[i] - 25) & (hz_ < hz_[i] + 25)] = 0
        if got[0][1] > -20:
            print(f"  {p.name:12s}" + "   ".join(f"{a:5.0f} Hz {d:3.0f} dB" for a, d in sorted(got) if d > got[0][1] - 30))


def tuning(x):
    """Where the strongest tones between 200 and 1500 Hz lie against the equal scale of 440, in cents, and how much they agree."""
    k = 1 << 15
    m = x.mean(0)
    at = range(0, len(m) - k, max(k, len(m) // 160))
    z, full = 0, 1e-12
    w = np.hanning(k)
    for a in at:
        S = np.abs(np.fft.rfft(m[a:a + k] * w))
        lo, hi = int(200 * k / SR), int(1500 * k / SR)
        i = np.where((S[lo:hi] > S[lo - 1:hi - 1]) & (S[lo:hi] >= S[lo + 1:hi + 1]) & (S[lo:hi] > S[lo:hi].max() * 0.15))[0] + lo
        l, c, h = (np.log(S[i + j] + 1e-12) for j in (-1, 0, 1))
        f = (i + 0.5 * (l - h) / (l - 2 * c + h + 1e-12)) * SR / k
        n = 69 + 12 * np.log2(f / 440)
        z, full = z + np.sum(S[i] * np.exp(2j * np.pi * n)), full + S[i].sum()
    return float(np.angle(z) / (2 * np.pi) * 100), float(np.abs(z) / full)


# ---------------------------------------------------------------- picture --
def picture(t, path, ns, M, x=None, got=None, facts=None):
    """Piano roll, spectrogram, loudness, balance and likeness of the bars on one sheet."""
    W, X, sec = 1500, 60, t.seconds
    parts = [p for p in t.parts.values()]
    col = {p.name: COLORS[i % len(COLORS)] for i, p in enumerate(parts)}
    s = Sheet(W + X + 20, 1240)
    s.text(X, 6, f"{t.title}   {t.key}, {t._tempo[0][1]:g} beats a minute, {t.bars:g} bars of {t.meter}, {sec:.0f} s", size=16)
    k = X
    for p in parts:
        s.text(k, 28, p.name, col[p.name], 13)
        k += 9 * len(p.name) + 18
    y, H = 66, 470
    s.roll(X, y, W, H, ns, 0, sec, 24, 100, col)
    px = lambda beat: X + t.time(beat) / sec * W
    for b in range(int(t.bars) + 1):
        if b % 4 == 0:
            s.d.line((px(b * t.meter), y, px(b * t.meter), y + H), fill=LINE)
            s.text(px(b * t.meter) + 2, y + H - 14, b, DIM, 10)
    end = -99
    for a, b, c in t.spans():
        if px(a) > end:
            s.text(px(a), 50, c.name, DIM, 10)
            end = px(a) + 6.2 * len(c.name)
    for b, n in t.form:
        s.d.line((px(b * t.meter), y - 4, px(b * t.meter), y + H + 8), fill=INK)
        s.text(px(b * t.meter) + 3, y + 2, n, INK, 12)
    for i, p in enumerate([p for p in parts if p.kind == "hit"]):
        for at, m, v, q, h in p.events():
            s.d.point((X + at / sec * W, y + H + 4 + 3 * (i % 5)), fill=col[p.name])
    if x is not None:
        s.paste(spectrogram(x * 2, W, 330, 24, 128, -78, sec), X, 560)
        s.graph(X, 900, W, 110, [(got[0], COLORS[1])], -50, -8, (-40, -30, -20, -10), fill=True)
        s.text(X + 6, 902, "loudness, LUFS over a second", DIM, 11)
        s.graph(X, 1040, 560, 170, [(got[4], DIM), (got[3], COLORS[0])], -55, 0, (-40, -20, -10))
        s.text(X + 6, 1042, "balance 31 Hz to 16 kHz in thirds, grey is the reference", DIM, 11)
        if facts:
            for i, (k, v) in enumerate(facts["heard"].items()):
                yy = 1044 + i * 15
                s.text(X + 610, yy, f"{k}", col.get(k, INK), 11)
                s.d.rectangle((X + 700, yy + 3, X + 700 + 160 * v, yy + 11), fill=col.get(k, INK))
                s.text(X + 868, yy, f"{v:.2f}  {facts[k]['level']:+.0f} dB, {facts[k]['notes']}", DIM, 11)
    n = len(M)
    q = max(1, 176 // max(1, n))
    a = np.kron(M, np.ones((q, q)))[..., None] * np.array(COLORS[1]) + 18
    s.paste(np.clip(a, 0, 255).astype(np.uint8), W - 180, 1040)
    s.text(W - 180, 1024, "bars that are alike", DIM, 11)
    s.save(path)


def whole(name, x=None, facts=None, show=True, draw=True):
    """All checks for one track. Without sound only the score is read."""
    t = load(name) if isinstance(name, str) else name
    r = Report(t)
    ns, M = score(t, r)
    got = sound(t, x, r, facts) if x is not None else None
    for k in t.excused:
        if k not in r.used and k not in t.parts and x is not None:
            r.say("excuse", False, f"{k!r} is excused, but nothing is wrong with it", soft=True)
    if show:
        r.show()
    return t, r, ns, M, got


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("names", nargs="*")
    p.add_argument("--picture", action="store_true")
    p.add_argument("--at", type=float, help="a second of the track")
    o = p.parse_args()
    bad = 0
    if o.at is not None:
        moment(load(o.names[0]), o.at)
        return
    for n in o.names or names():
        f = FILES / f"{n}.mp3"
        x = master.load(f) if o.names and f.exists() else None
        print(f"{n}")
        t, r, ns, M, got = whole(n, x, show=bool(o.names))
        if not o.names:
            r.show(False)
        if o.picture:
            picture(t, OUT / f"{n}.png", ns, M, x, got)
            print(OUT / f"{n}.png")
        bad += len(r.errors)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
