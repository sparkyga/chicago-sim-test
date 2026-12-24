"""Best of Three. A small game that nobody has to win. Everything comes in threes: three rounds, phrases of three bars: a throw, an answer, and a bar to watch it fly.
The figure is two bounces on one note and a throw, and every throw goes a step further: a sixth, a seventh, an octave, a ninth. In round one the kalimba serves and the marimba
returns it, until it misses one. In round two it is the other way round, and the last one goes over the fence: somebody whistles while they look for it, in another key (bar 27).
In round three both throw at once, one up and one down, like a fan that opens, and a rally closes it again, down to a single note. At the end only the bounces are left."""
from studio import *

t = Track("Best of Three", bpm=96, key="Eb major", seed=33, loud=-18, kind="groove", swing=0.5, hour="day gold:.8 dawn:.7 night:.35 late:.3", doing="game", line="Nobody is keeping score")

SERVE = "| Ebmaj9 | Cm9 | Bb9sus4 | Abmaj9 | Ebmaj9/G | Cm9 | Fm11 | Gm7 | Abmaj9 | Dbmaj9 | Abmaj9/C | Bb9sus4 |"
t.section("to the line", 0)
t.chords("| Abmaj9 | Ebmaj9/G | Bb9sus4 |")
t.section("round one", 3)
t.chords(SERVE)
t.section("round two", 15)
t.chords("| Cm9 | Ebmaj9 | Bb9sus4 | Ebmaj9/G | Abmaj9 | Cm9 | Gm7 | Fm11 | Abmaj9 | Abmaj9/C | Dbmaj9 | Bb9sus4 |")
t.section("over the fence", 27)
t.chords("| Gbmaj9 | Ebm9 | Abm11 | Bmaj9 | Bbm7 | Ebm9 | Abm11 | Bmaj9 | Bb9sus4 |")
t.section("round three", 36)
t.chords(SERVE)
t.section("who won", 48)
t.chords("| Ebmaj9 | Cm9 | Bb9sus4 | Abmaj9 | Ebmaj9/G | Cm9 | Abmaj9 | . | . |")

# The players. Every throw starts on the last beat of the bar before.
k = t.part("kalimba", level=0, room=-14, hall=-11, echo=-14, pan=0.22, spread=0.15)
m = t.part("marimba", level=-1, room=-13, hall=-15, pan=-0.24, spread=0.15, hard=1300)
UP = ("g5:1.5 f5:.5", "ab5:1.5 g5:.5", "bb5:1.5 ab5:.5", "c6:1.5 bb5:.5")
BACK = ("eb4:1.5 d4:.5", "f4:1.5 eb4:.5 -:.5 c4 bb3:1", "g4:1.5 f4:.5", "ab4:1.5 g4:.5 -:.5 eb4 f4:1")
throw = lambda two, far: line(f"{two}:.5 {two}? {far}", meter=99)


def bounce(p, bar, m, v=.5, first=1.0, less=0.80, times=9):
    """A ball that nobody catches: every hop is a little shorter and softer than the last."""
    beat = 0.0
    for i in range(times):
        p.note(bar, m, .4, v * .86 ** i, beat=beat)
        beat, first = beat + first, first * less


def swap(p, a, b, **to):
    """Other notes of the chord where one of the players lands a half step away."""
    p.notes = [(at, pitch(to[theory_name(n)]) if a <= at / 4 < b and theory_name(n) in to else n, *more) for at, n, *more in p.notes]


theory_name = lambda n: "c db d eb e f gb g ab a bb b".split()[n % 12] + str(n // 12 - 1)
bounce(k, 0, "bb4", .5, less=.78, times=8)
for i in range(4):
    k.play(3 + 3 * i - .25, throw("bb4", UP[i]), v=.52 + .03 * i)
    if i < 3:
        m.play(4 + 3 * i - .25 * (i < 2), throw("g3", BACK[i]), v=.52 + .03 * i)  # the third time it has to think
        k.play(16 + 3 * i - .25, throw("bb4", UP[i]), v=.55 + .03 * i)
    m.play(15 + 3 * i - .25, throw("g3", BACK[i]), v=.56 + .03 * i)
bounce(m, 13, "bb3", .62, first=1.25, times=11)  # missed
k.play(25 - .25, throw("bb4", "c6:.75 eb6:.75 g6:2.5"), v=(.6, .7, .5))  # too hard

# Two thumbs that never stop: a pattern of three beats, which fits into three bars four times.
th = t.part("thumbs", "kalimba", level=-9, room=-14, hall=-12, pan=0.1, spread=0.5)
th.arp(1, 3, "0 2 - 1 3 -", 0.5, 4, 62, 77, v=(.24, .34)).arp(3, 15, "0 2 - 1 3 -", 0.5, 4, 62, 77, v=.32)
th.arp(15, 27, "0 2 1 - 3 1", 0.5, 4, 62, 77, v=(.34, .4)).arp(36, 48, "0 2 1 - 3 1", 0.5, 4, 62, 77, v=(.36, .44)).arp(48, 54, "0 2 - 1 3 -", 0.5, 4, 62, 77, v=(.34, .2))
for a in (6, 19, 39):
    swap(th, a, a + 1, g4="bb4", g5="eb5")
for a in (12.5, 17.5, 38.5):
    swap(th, a, a + .5, ab4="f4")

# The ground.
sh = t.part("shaker", level=-13, pan=-0.3, late=4)
sh.beat(1, 27, "x.o.X.o.x.o.X.oo", v=.75).beat(33, 56, "x.o.X.o.x.o.X.oo", v=.8)
kick = t.part("kick", level=-2, click=0.03)
kick.beat(3, 14, "X.........x.....", v=.75).beat(15, 27, "X.........x.....", v=.8).beat(36, 54, "X.........x.....", v=.85)
sn = t.part("snap", level=-9, room=-8, hall=-14, pan=0.1)
sn.beat(3, 15, "............x...", v=.75).beat(15, 27, "....x.......x...", v=.75).beat(36, 48, "....x.......x...", v=.85).beat(48, 54, "............x...", v=.7)
b = t.part("upright", level=-2)
ONE = """eb2:1.5 -:1 bb2:.5 -:1 | c2:1.5 -:1 g2:.5 -:1 | bb1:2 -:.5 f2:.5 c2 bb1 | ab1:1.5 -:1 eb2:.5 -:1 | g1:1.5 -:1 bb1:.5 eb2 -:.5 | c2:2 -:.5 g1:.5 c2 eb2 |
f2:1.5 -:1 c2:.5 -:1 | g2:1.5 -:1 d2:.5 g2 -:.5 | ab2:2 -:.5 eb2:.5 ab1 c2 | db2:1.5 -:1 ab2:.5 -:1 | c2:1.5 -:1 ab1:.5 c2 -:.5 | bb1:3 -:1"""
TWO = """c2:1 -:.5 c2 g2 -:.5 bb1 c2 | eb2:1 -:.5 eb2 bb2 -:.5 g2 eb2 | bb1:1.5 -:1 f2:.5 bb1 a1? | g1:1 -:.5 g1 eb2 -:.5 f2 g2 | ab1:1 -:.5 ab1 eb2 -:.5 c2 bb1 | c2:1.5 -:1 g2:.5 eb2 c2 |
g1:1 -:.5 g1 d2 -:.5 f2 g2 | f2:1 -:.5 f2 c2 -:.5 f1 g1 | ab1:1.5 -:1 eb2:.5 ab2 bb2 | c3:1 -:.5 c2 g2 -:.5 eb2 c2 | db2:1 -:.5 db2 ab2 -:1.5 | bb1:3 -:1"""
THREE = """eb2:1 -:.5 eb2 bb2 -:.5 g2 eb2 | c2:1 -:.5 c2 g2 -:.5 eb2 c2 | bb1:1.5 -:1 f2:.5 c2 bb1 | ab1:1 -:.5 ab1 eb2 -:.5 c2 ab1 | g1:1 -:.5 g1 eb2 -:.5 g2 eb2 | c2:1.5 -:1 g2:.5 eb2 c2 |
f2:1 -:.5 f2 c3 -:.5 ab2 f2 | g2:1 -:.5 g2 d2 -:.5 f2 g2 | ab2:1.5 -:1 eb2:.5 ab1 c2 | db2:1 -:.5 db2 ab2 -:.5 f2 db2 | c2:1 -:.5 c2 ab1 -:.5 c2:1 | bb1:3 -:1"""
b.play(1, "g1:1.5 -:1 eb2:.5 -:1 | bb1:2 -:.5 f2:.5 bb1 d2?", v=.5).play(3, ONE.replace("\n", " "), v=(.56, .62)).play(15, TWO.replace("\n", " "), v=(.6, .66))
b.roots(27, 36, 30, .5, long=.8).play(36, THREE.replace("\n", " "), v=(.64, .7)).play(48, line(ONE.replace("\n", " ")).cut(0, 24), v=(.6, .45)).note(54, "ab1", 6, .45)
w = t.part("wurli", level=-5, room=-14, hall=-14, fx=[tremolo(4.2, 0.25), chorus(0.25)])
w.hold(0, 1, 4, 51, 67, v=.4)
w.comp(0, 15, ((8.5, .4, .8), (9.5, 1.6, 1), (11.5, .3, .6)), 4, 51, 67, v=.52, every=3)
w.comp(15, 27, ((2.5, .35, .6), (6.5, .35, .65), (8.5, .4, .8), (9.5, 1.6, 1), (11.5, .3, .6)), 4, 51, 67, v=.54, every=3)
w.comp(36, 48, ((2.5, .35, .6), (6.5, .35, .65), (8.5, .4, .85), (9.5, 1.2, 1), (11, .3, .6), (11.5, .3, .75)), 4, 51, 67, v=.58, every=3)
w.comp(48, 54, ((8.5, .4, .8), (9.5, 1.6, 1), (11.5, .3, .6)), 4, 51, 67, v=(.5), every=3)
w.hold(54, 57, 4, 51, 67, v=.35)
a = t.part("pad", level=-12, top=1700, a=0.9, d=1.4, hall=-7, spread=0.4)
a.play(15, "d5+g5:8 | eb5+ab5:4 | d5+f5 | c5+eb5 | bb4+d5:8 | c5+eb5:4 | c5+g5 | c5+eb5 | c5+f5:7 -:1", v=(.3, .5))
a.play(27, "bb3+ab4:4 | bb3+f4 | b3+gb4 | bb3+eb4 | db4+f4:8 | b3+gb4:4 | bb3+eb4 | c4+f4:3 -:1", v=.5)
a.play(36, "d5+g5:8 | eb5+ab5:4 | c5+eb5 | bb4+f5 | bb4+d5 | c5+eb5 | bb4+d5 | c5+g5 | c5+f5 | c5+eb5 | c5+f5", v=.55, up=12)
a.play(48, "d5+g5:8 | eb5+ab5:4 | c5+eb5 | bb4+f5 | bb4+d5 | c5+eb5:12", v=(.4, .2))
tb = t.part("tambourine", level=-17, room=-12, pan=0.25)
tb.beat(36, 48, "....x.......x.o.", v=.7)

# Over the fence.
f = t.part("whistle", level=-1, hall=-7, sky=-14, pan=0.3)
f.play(26.75, line("db5:.5 db5? | bb5:2.5 ab5:.5 gb5:1 | f5:2.5 -:1.5 | -:3 db5:.5 db5? | b5:2.5 bb5:.5 ab5:1 | ab5:2.5 -:1.5 | -:3 db5:.5 db5? | db6:2 b5:.5 bb5:.5 ab5:1 | gb5:1 eb5 f5:2 | -:.5 f5:2.5", meter=1), v=(.45, .6, .4))
g = t.part("nylon", level=-6, room=-13, hall=-12, pan=-0.2, spread=0.3)
g.arp(27, 35, "0 2 1 3 2 1", 0.5, 4, 53, 72, v=(.4, .5, .42)).hold(35, 36, 4, 53, 72, v=.42)
swap(g, 30, 31, bb4="gb4", bb3="b3")

# Both at once, and the way back to each other: one comes down while the other climbs, until they meet on the note where every throw began.
FAN = (("g5:1.5 f5:.5", "bb3:1.5 c4:.5"), ("ab5:1.5 g5:.5", "ab3:1.5 bb3:.5"), ("bb5:1.5 ab5:.5", "g3:1.5 ab3:.5"), ("c6:1.5 bb5:.5", "f3:1.5 ab3:.5"))
RALLY = (("g5:1 f5 eb5 d5 | c5 bb4", "bb3:1 c4 eb4 f4 | ab4 bb4"), ("bb5:1 g5 f5 d5 | c5 bb4", "bb3:1 c4 eb4 f4 | g4 bb4"), ("d6:1 bb5 g5 f5 | eb5 bb4", "g3:1 bb3 d4 f4 | g4 bb4"))
for i, (hi, lo) in enumerate(FAN):
    k.play(36 + 3 * i - .25, throw("bb4", hi), v=.6 + .03 * i)
    m.play(36 + 3 * i - .25, throw("g4", lo), v=.6 + .03 * i)
for i, (hi, lo) in enumerate(RALLY):
    k.play(37 + 3 * i, line(hi), v=(.5, .56)), m.play(37 + 3 * i + .125, line(lo), v=(.46, .54))
bounce(m, 46, "bb3", .62, first=1.25, times=11)
k.play(48 - .25, throw("bb4", UP[0]), v=.5).play(51 - .25, line("bb4:.5 bb4?", meter=99), v=.42)
m.play(49 - .25, line("g3:.5 g3?", meter=99), v=.45).play(52 - .25, line("g3:.5 g3? eb4:2", meter=99), v=.4)
bounce(k, 54, "bb4", .42, less=.84, times=10)
t.echo.update(beats=1.0, keep=0.36)
t.tail = 4
