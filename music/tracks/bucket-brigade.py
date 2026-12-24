"""Bucket Brigade. A race on land, driven by kids with plastic buckets on the corner. A gallop, four beats of three. A piano runs in front with a figure of five strokes, the
buckets and a muted guitar hear it and hand it on: first a whole bar behind (bar 2), then half a bar (bar 18). The kids have four bars to themselves (bar 34) and everybody catches
their breath. Then they are one beat behind (bar 44), then neck and neck (bar 60), and on the last stretch the buckets are in front and the piano is the one who follows."""
from studio import *

t = Track("Bucket Brigade", bpm=132, key="A major", seed=132, loud=-16, kind="groove", where="busy home park:.8 lake:.6 river:.6", doing="race", line="Five gallons each, upside down")

STAIRS = "| A69 | Bm9 | A/C# | Dmaj9 | E9sus4 | . | F#m9 | Dmaj9 |"
TURN = "| A69 | Bm9 | A/C# | Dmaj9 | E9sus4 | . | Gmaj9 | E9sus4 |"
ONE, HALF, KIDS, REST, BEAT, NECK, LAST, OVER = 2, 18, 34, 38, 44, 60, 76, 80
t.section("count in", 0)
t.chords("| A69 | . |")
t.section("a bar behind", ONE)
t.chords(STAIRS), t.chords(TURN)
t.section("half a bar", HALF)
t.chords(STAIRS), t.chords(TURN)
t.section("kids", KIDS)
t.chords("| A69 | . | . | . |")
t.section("breath", REST)
t.chords("| F#m9 | . | Dmaj9 | . | Bm9 | E9sus4 |")
t.section("one beat", BEAT)
t.chords(STAIRS), t.chords(TURN)
t.section("neck and neck", NECK)
t.chords(STAIRS), t.chords(TURN)
t.section("in front", LAST)
t.chords("| A69 | Bm9 | Dmaj9 | E9sus4 | A69 | . |")

T = 1 / 3
kick = t.part("kick", level=3, loose=3)
kick.beat(0, ONE, "x..x..x..x..", v=.6, step=T).beat(ONE, KIDS, "X..X..X..X..", v=.92, step=T).beat(KIDS, REST, "x..x..x..x..", v=.7, step=T).beat(REST, BEAT - 1, "x...........", v=.6, step=T)
kick.beat(BEAT - 1, BEAT, "x..x..x.xxxx", v=.6, step=T).beat(BEAT, OVER, "X..X..X..X..", v=.95, step=T).hit(OVER, .95)
clap = t.part("clap", level=-3, room=-10, hall=-16, loose=5)
clap.beat(ONE + 8, REST, "...X.....X..", v=.8, step=T).beat(BEAT, OVER, "...X.....X..", v=.9, step=T)
tam = t.part("tambourine", level=-12, pan=0.25, room=-14, loose=5)
tam.beat(HALF, KIDS, "..x..X..x..X", v=.75, step=T).beat(BEAT, OVER, "..x..X..x..X", v=.85, step=T)

# The kids: what they always play, and a roll into every eighth bar. The pails are chosen by ear on the sidewalk: A, F sharp and B, which are in every chord here.
rim = t.part("rim pail", "pail", where="rim", level=-4, pan=0.34, room=-13, loose=6, takes=6)
mid = t.part("small pail", "pail", where="mid", size=1.10, level=-3.5, pan=-0.34, room=-13, loose=6, takes=6)
low = t.part("big pail", "pail", where="low", size=1.18, level=-1, pan=-0.05, room=-13, loose=5, takes=6)
for a, b in ((0, KIDS), (BEAT, OVER + 1)):
    rim.beat(a, b, "x.x.xx.x.x.o", v=.6, step=T)
    mid.beat(a, b, "..o..o.xo..o ..o.xo..o.xx", v=.65, step=T)
    low.beat(a, b, "X....x...x.. X....x.x...x", v=.7, step=T)
rim.beat(REST, BEAT, "x.x.xx.x.x.o", v=.45, step=T)


def roll(bar, beat=2.0, beats=2.0, v=.8):
    n = int(round(beats * 6))
    for i in range(n):
        (mid if i % 3 else rim).hit(bar, v * (.35 + .65 * i / n), beat=beat + i / 6)


for b in (1, ONE + 7, ONE + 15, HALF + 7, BEAT + 7, BEAT + 15, NECK + 7, NECK + 15, LAST + 3):
    roll(b, 3.0 if b in (ONE + 7, HALF + 7) else 2.0, 1.0 if b in (ONE + 7, HALF + 7) else 2.0)
low.beat(KIDS, REST, "X..X..X..... X....X..X... X...X...X... X.....X.....", v=.8, step=T)
mid.beat(KIDS, REST, ".xx.xx.....x .xx.x..x..xx ..X...X...X. ............", v=.75, step=T)
rim.beat(KIDS, REST, "......X.xx.. x..x..X.x... o.o.o.o.o.o. X.X.X.......", v=.8, step=T)
roll(REST - 1, 2.0, 2.0, .85)

# The figure: five strokes over four beats, x.x.x..x.x..
STROKES = (0, 2 * T, 4 * T, 7 * T, 3.0)
pi = t.part("piano", level=0, room=-12, hall=-15, pan=0.12, spread=0.2, loose=5, felt=0.1, fx=[ducks(0.12)])
gt = t.part("guitar", level=-1.5, mute=0.45, room=-13, hall=-16, pan=-0.24, spread=0.1, loose=5, fx=[drive(0.35), ducks(0.1)])
hit = t.part("answer", "pail", where="low", size=1.325, level=-0.5, pan=-0.15, room=-11, hall=-18, loose=4, takes=6)
hit2 = t.part("answer rim", "pail", where="rim", level=-1, pan=-0.05, room=-11, hall=-18, loose=4, takes=6)


def call(bar, notes, v=.7, beat=0.0, long=.5, strokes=STROKES):
    """The figure on top, and under it two notes of whatever chord is there, as a hand in church would take them; only notes the figure has too."""
    for s, n in zip(strokes, notes.split()):
        m, c = pitch(n), t.chord_at(bar * 4 + beat + s)
        some = [q for q in c.notes(m - 14, m - 3) if q % 12 in (9, 11, 1, 4, 6)]
        one = max(some)
        two = max((q for q in some if q <= one - 3), default=one)
        pi.note(bar, m, long, v, beat=beat + s).note(bar, one, long, v * .8, beat=beat + s)
        if two != one:
            pi.note(bar, two, long, v * .72, beat=beat + s)


def answer(bar, notes, v=.7, beat=0.0, long=.45, strokes=STROKES):
    for i, (s, n) in enumerate(zip(strokes, notes.split())):
        gt.note(bar, pitch(n) - 12, long, v, beat=beat + s)
        hit2.hit(bar, v * (1.1 if i in (1, 3) else .75), beat=beat + s)
        if i in (0, 2, 4):
            hit.hit(bar, v * 1.15, beat=beat + s)


CALLS = ("e5 f#5 a5 f#5 e5", "e5 f#5 b5 a5 f#5", "f#5 a5 c#6 b5 a5", "a5 f#5 e5 c#5 b4", "e5 f#5 a5 f#5 e5", "f#5 b5 c#6 b5 a5", "a5 b5 e6 c#6 b5", "b5 a5 f#5 e5 f#5")
for i, c in enumerate(CALLS):
    call(ONE + 2 * i, c, .64), answer(ONE + 2 * i + 1, c, .68)
# Half a bar: three strokes and three strokes, and every fourth bar nobody.
SHORT = ("e5 f#5 a5", "f#5 a5 b5", "a5 b5 c#6", "", "f#5 a5 b5", "a5 b5 c#6", "e6 c#6 b5", "", "e5 f#5 a5", "f#5 a5 b5", "a5 b5 c#6", "", "c#6 b5 a5", "b5 c#6 e6", "e6 c#6 b5", "b5 a5 f#5")
for i, c in enumerate(SHORT):
    if c:
        call(HALF + i, c, .68), answer(HALF + i, c, .7, beat=2)
# Out of breath: the same five notes, twice as slow.
SLOW = tuple(2 * s for s in STROKES)
for i, c in enumerate(("e5 f#5 a5 f#5 e5", "e5 f#5 b5 a5 f#5", "f#5 a5 c#6 b5 a5")):
    call(REST + 2 * i, c, .45, strokes=SLOW, long=1.6)
# One beat behind.
CHASE = (CALLS[0], CALLS[1], CALLS[2], "", CALLS[4], CALLS[5], CALLS[6], "", CALLS[0], CALLS[1], CALLS[2], "", CALLS[5], CALLS[6], CALLS[6], CALLS[7])
for i, c in enumerate(CHASE):
    if c:
        call(BEAT + i, c, .7), answer(BEAT + i, c, .74, beat=1)
# Side by side, then a sprint: strokes that are all the same length, up and up.
for i, c in enumerate((CALLS[0], CALLS[1], CALLS[2], "", CALLS[4], CALLS[5], CALLS[6], "")):
    if c:
        call(NECK + i, c, .76), answer(NECK + i, c, .8)
SPRINT = "e5 f#5 a5 f#5 a5 b5 | f#5 a5 b5 a5 b5 c#6 | a5 b5 c#6 b5 c#6 e6 | c#6 b5 a5 c#6 b5 a5 | b5 a5 f#5 b5 c#6 e6 | e6 c#6 b5 e6 c#6 b5 | b5 c#6 e6 f#6 e6 b5 | e6 c#6 b5 a5 b5 c#6"
SIXES = tuple(2 * T * i for i in range(6))
for i, c in enumerate(SPRINT.split(" | ")):
    call(NECK + 8 + i, c, .72 + .01 * i, strokes=SIXES), answer(NECK + 8 + i, c, .76 + .01 * i, strokes=SIXES)
for i, c in enumerate(CALLS[:4]):
    answer(LAST + i, c, .82), call(LAST + i, c, .68, beat=1)

GALLOP = ((0, .6, 1), (2 * T, .3, .6), (1, .55, .85, 7), (1 + 2 * T, .3, .6), (2, .6, .95), (2 + 2 * T, .3, .6), (3, .5, .8, 12), (3 + 2 * T, .3, .7, 7))
b = t.part("bass", level=2, loose=4, fx=[ducks(0.5)])
b.roots(0, ONE, 28, .6, long=.95).roots(ONE, KIDS, 28, .8, rhythm=GALLOP).roots(KIDS, REST, 28, .6, rhythm=((0, .6, 1), (2 * T, .3, .5)), every=2)
b.roots(REST, BEAT, 28, .5, long=.95).roots(BEAT, OVER, 28, .84, rhythm=GALLOP).note(OVER, "a1", 3, .8)
b.notes = [(at, pitch("e2") if m == pitch("g#2") and t.chord_at(at).name == "A/C#" else m, *more) for at, m, *more in b.notes]  # a sixth chord has no fifth above its bass

# An organ, only where there is room for it: before a door opens, and while everybody breathes.
o = t.part("organ", level=-5, bars="878000000", room=-14, hall=-8, spread=0.2, fx=[leslie(((0, 0.75), (HALF + 13, 0.75), (HALF + 14, 6.4), (KIDS, 6.4), (REST, 0.75), (BEAT - 1.5, 0.75), (BEAT - .5, 6.4), (BEAT + 1, 6.4)), 0.3)])
o.play(HALF + 14, "b3+d4+a4:4 | a3+d4+f#4", v=.6).play(REST, "a3+c#4+e4:8 | a3+e4+f#4 | a3+d4+f#4:4 | b3+d4+f#4", v=(.45, .7))
s = t.part("strings", level=-3.5, a=0.35, d=0.7, hall=-8, mute=0.45, spread=0.4)
s.play(NECK, "c#6:8 | e6:4 f#6 | e6:8 | a6:4 f#6 | c#6:8 | e6:4 f#6 | a6:8 | f#6:4 e6", v=(.5, .66)).play(LAST, "c#6:8 | f#6:4 e6 | c#6:6", v=(.6, .5))
cr = t.part("crash", level=-8, hall=-12)
for x, v in ((0, .6), (ONE, .5), (HALF, .6), (KIDS, .5), (BEAT, .85), (NECK, .9), (LAST, .7), (OVER, .8)):
    cr.hit(x, v)
up = t.part("swell", "crash", level=-10, seconds=0.4, rise=3.0, hall=-10)
up.hit(BEAT - 1.72, .8)
t.tail = 4
