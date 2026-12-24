"""Above Freezing. A clear day at the end of winter, and the gutters begin to drip. Every drop falls at its own wrong moment; but each of them belongs somewhere,
and every eight bars, when it comes round again, it is less wrong. So the drops turn into a rhythm and the rhythm into a tune: drip, drip, splash, and down.
The first drops are only E, F sharp and B. The third, which makes it warm, is let in with the sun, and when everything runs a bird has the tune
too. At the end one gutter is left: drip, drip, and the splash does not come."""
import numpy as np

from studio import *

t = Track("Above Freezing", bpm=100, key="E major", seed=33, days="spring winter:.6", hour="day dawn:.5 gold:.4", sky="clear cloud:.6", line="The gutters are running")
ROUND, AWAY = "| Emaj9 | . | C#m11 | . | Amaj9 | . | B9sus4 | . |", "| Dmaj9#11 | . | . | . | Amaj9/C# | . | B9sus4 | . |"
t.section("ice", 0), t.chords("| Eadd9 | . | . | . | . | . | . | . | x2")
t.section("drops", 16), t.chords("| Eadd9 | . | . | . | Amaj9 | . | . | . |")
t.section("nearly", 24), t.chords(ROUND)
t.section("it runs", 32), t.chords(ROUND + " x2")
t.section("sun on the wall", 48), t.chords(AWAY)
t.section("it runs", 56), t.chords(ROUND + " x2")

WRONG = (2.6, 1.5, .7, .22, 0, 0, 0, 0, 0)  # beats, the usual error in each round of eight bars
SHARE = (.16, .34, .6, .86, 1, 1, 1, 1, 1)  # how many of the drops fall already
COLD = {8: 6, 1: 11}  # before the sun comes G sharp is still F sharp and C sharp still B
luck = dice("thaw", 33)


def settle(p, first, last, what, v=.45, share=SHARE, long=3.0, warm=2, how=lambda c: 1.0, **k):
    """A pattern of eight bars that falls into place, round after round. Each note keeps its own luck: when it joins, and to which side it is wrong."""
    for beat, m, g in what:
        joins, side = float(luck.uniform()), float(np.clip(luck.normal(), -1.8, 1.8))
        for c in range(first, last):
            if joins < share[c]:
                x = c * 32 + beat + side * WRONG[c]
                n = m + (COLD.get(m % 12, m % 12) - m % 12) * (c < warm) if m else 0
                if x >= 0:
                    p.notes.append((x, n, long if m else 0, float(v * g * how(c)), dict(k)))


def eighths(s, g=1.0):
    """One sign for each eighth: a note, or a dot."""
    return [(i / 2, pitch(w), g) for i, w in enumerate(s.replace("|", "").split()) if w != "."]


TUNE = eighths("""b4 . . b4 . . f#5 . | e5 . . c#5 . . . . | b4 . . b4 . . f#5 . | e5 . . g#5 . . . .
                  c#5 . . c#5 . . g#5 . | f#5 . . e5 . . . . | b4 . . c#5 . . e5 . | f#5 . . . . . . .""")
RUN = eighths("""e4 b4 g#4 . b4 e4 . g#4 | . b4 g#4 e4 . b4 g#4 . | c#4 g#4 e4 . g#4 c#4 . e4 | . g#4 e4 c#4 . g#4 e4 .
                 c#4 e4 b4 . e4 c#4 . b4 | . e4 c#4 b4 . e4 c#4 . | f#4 b4 e4 . b4 f#4 . e4 | . b4 f#4 e4 . b4 f#4 .""", .8)
HIGH = eighths(""". . . . . . . . | . . . . . . b5 . | . . . . . . . . | . . . . . . e6 b5 | . . . . . . . . | . . . . . . c#6 . | . . . . . . . . | . . . f#6 . . e6 b5""")

d = t.part("drops", "harp", level=0, room=-14, hall=-7, spread=0.4)
settle(d, 0, 6, TUNE, .5)
d.play(48, "b4:3 f#5:5 e5:3 c#5:5 c#5:3 g#5:5 f#5:3 e5:5", up=12, v=(.3, .36))  # while the sun is on the wall there is only a drop now and then
settle(d, 7, 8, TUNE, .54)
d.play(64, "b4:1.5 b4 f#5:1 | e5:1.5 c#5:2.5 | b4:1.5 b4 f#5:1 | e5:1.5 g#5:2.5 | -:4 | b4:1.5 b4 f#5:1 | e5:1.5 c#5:2.5 | b4:1.5 b4:2.5", v=(.5, .36), long=2.0)  # and the splash does not come
r = t.part("run", "marimba", level=-6, room=-14, hall=-9, spread=0.6)
settle(r, 1, 6, RUN, .42, long=1.0)
settle(r, 7, 8, RUN, .44, long=1.0)
settle(r, 8, 9, RUN[:20], .4, long=1.0)
i = t.part("ice", "glass", level=-7, room=-15, hall=-5, sky=-9, spread=0.6)
i.note(0, "b5", 6, .5)
settle(i, 0, 9, HIGH + [(3.0, pitch("e5"), 1), (11.5, pitch("b5"), .9), (17, pitch("f#5"), 1), (25.5, pitch("b4"), 1)], .45, share=(.8, .8, .8, 1, 1, 1, 1, 1, 1), long=5.0)
k = t.part("sill", "rim", level=-13, room=-10, hall=-14, pan=0.3)  # drops on tin, which turn out to be the beat
settle(k, 0, 6, [(4 * b + x, 0, g) for b in range(8) for x, g in ((1, 1), (2.5, .6), (3, .9))], .7)
k.beat(56, 68, "....x.....o.x...", v=.7)
br = t.part("brush", level=-12, pan=-0.2, room=-12)
br.beat(32, 48, "o...x..oo...x...", v=.6).beat(56, 68, "o...x..oo...x...", v=.65)
b = t.part("bass", "upright", level=-3)
b.roots(24, 32, 28, .45, rhythm=((0, 3.5, 1),), every=2)
b.roots(32, 48, 28, .6, rhythm=((0, 1.4, 1), (1.5, 1.3, .8), (3, .9, .85))).roots(48, 56, 28, .5, rhythm=((0, 3.6, 1),)).roots(56, 68, 28, .62, rhythm=((0, 1.4, 1), (1.5, 1.3, .8), (3, .9, .85)))
a = t.part("air", "strings", level=-9, a=1.6, d=3.0, mute=0.7, hall=-5, spread=0.4)
a.play(0, "e3+b3:80 e3+c#4:16", v=(.36, .42))
SKY = "g#3+b3+f#4:8 g#3+b3+e4:8 e3+c#4+g#4:8 f#3+c#4+e4:8"
for bar in (24, 32, 40, 56):
    a.play(bar, SKY, v=.44)
a.play(48, "d3+a3:16 e3+a3:16", v=(.5, .56, .46)).play(64, "g#3+b3+f#4:8 g#3+b3+e4:9", v=(.44, .3))
c = t.part("wall", "cello", level=-1, mute=0.6, hall=-6, pan=-0.12)
c.play(48, "b3:3 f#4:5 e4:3 c#4:4.6 -:.4 c#4:3 g#4:5 f#4:3 e4:4", v=(.45, .6, .46))  # the bones of the tune, at half the speed
f = t.part("bird", "flute", level=-3, air=0.6, hall=-6, pan=0.25)
f.play(40, "b5:1.5 b5:1.3 -:.2 f#6:1 | e6:1.5 c#6:2.3 -:.2", v=(.4, .5)).play(44, "c#6:1.5 c#6:1.3 -:.2 g#6:1 | f#6:1.5 e6:2.3 -:.2", v=(.42, .5))
f.play(58, "b5:1.5 b5:1.3 -:.2 f#6:1 | e6:1.5 g#6:2.3 -:.2", v=(.45, .55)).play(62, "b5:1.5 c#6:1.5 e6:1 | f#6:3.6 -:.4", v=(.45, .5))
t.excuse("line", "a gutter does not breathe, and the cello has only eight notes")
t.tail = 6
