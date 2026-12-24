"""All Green. Three in the morning, and down the whole avenue the traffic lights go on changing for nobody. Somebody walks: a plucked line in eighths, 116 steps a
minute, and it still stops at every red. A light is three notes that stand like the lamps, green below, yellow in the middle, red on top, and from light to light it
is a fifth. The near one sets the blocks, six bars each, and with every green comes a new chord; the far ones have cycles of their own and drift. Once (bar 24) all of
them turn green together, a wave from near to far, five fifths on top of each other. A bell strikes three, there are voices, and one can walk down the middle of
the street and whistle. Then the lights drift apart again, and the steps are
somewhere else. At the end the near one turns green, and nobody goes."""
import numpy as np

from studio import *
from studio.dsp import SR

t = Track("All Green", bpm=58, key="D major", seed=3, where="busy home river:.6 rail:.4", hour="late", after=40, line="Nobody there, and one still waits at red")
t.tempo((0, 58), (24, 58), (26, 56), (40, 58), (51, 53))

t.section("a block", 0)
t.chords("| Bm7add11 | . | . | . | . | . |")
t.section("a block", 6)
t.chords("| E9sus4 | . | . | . | . | . |")
t.section("a block", 12)
t.chords("| A69sus4 | . | . | . | . | . |")
t.section("a block", 18)
t.chords("| Bm7add11 | . | . | . | E9sus4 | A69sus4 |")
t.section("all green", 24)
t.chords("| Gmaj13 | . | . | . | . | . | Cmaj9#11 | . | E9sus4 | . | A69sus4 | . | D69 | . | Gmaj13 | . |")
t.section("a block", 40)
t.chords("| Bm7add11 | . | . | . | . | . | E9sus4 | . | . | . | . | . | . |")

# The lights from near to far: green, yellow, red; beats of each; when it is first noticed; how far away.
WAVE, END = 96, 209
LIGHTS = (("one", "d3 f#3 a3", (12, 4, 8), 0, dict(level=-3, room=-14, hall=-12, pan=-0.1)),
          ("two", "a3 b3 d4", (11, 3, 9), 14, dict(level=-4, room=-16, hall=-9, pan=0.3)),
          ("three", "e4 f#4 a4", (12, 3, 11), 5, dict(level=-4, hall=-6, sky=-12, pan=-0.3)),
          ("four", "b4 d5 e5", (13, 3, 12), 27, dict(level=-6, hall=-4, sky=-8, pan=0.25)),
          ("five", "f#5 a5 b5", (15, 3, 13), 40, dict(level=-9, hall=-2, sky=-4, pan=-0.2)))
for i, (name, lamps, long, first, how) in enumerate(LIGHTS):
    p = t.part(name, "rhodes", bark=0.6, bell=0.7, spread=0, fx=[chorus(0.25)], **how)
    for k in range(-8, 9):
        at = WAVE + 1.5 * i + k * sum(long) + (40 + 3 * i if k > 0 else 0)  # that one time it stays green for longer
        for j, (n, beats) in enumerate(zip(lamps.split(), long)):
            if first <= at < END:
                p.note(0, n, min(beats, 9), (.52, .40, .46)[j], at)
            at += beats + (40 + 3 * i if k == 0 and j == 0 else 0)

# Steps. They go while the near light is green, slow down at yellow and stand still at red.
w = t.part("steps", "pluck", level=-3, room=-13, hall=-11, echo=-14, pan=0.08, spread=0.15, fx=[tone(("bell", 2940, -6, 1.5))])
WALK = "0 2 1 3 2 4 1 3 0 2 4 3"
for bar in (0, 6, 12, 18):
    w.arp(bar, bar + 3, WALK, 0.5, 5, 57, 79, v=(.40, .52, .46)).arp(bar + 3, bar + 4, "2 1 0 -", 1.0, 5, 57, 79, v=(.42, .3))
w.arp(24, 40, WALK, 0.5, 5, 57, 79, v=(.44, .54, .48, .36))
w.arp(40, 43, WALK, 0.5, 5, 57, 79, v=(.42, .34)).arp(43, 44, "2 1 0 -", 1.0, 5, 57, 79, v=.3).arp(46, 49, WALK, 0.5, 5, 57, 79, v=(.32, .14))

f = t.part("feet", "brush", level=-18, room=-12, hall=-10, spread=0)
for a, b, v in ((0, 3, .8), (6, 9, .8), (12, 15, .8), (18, 21, .8), (24, 40, .85), (40, 43, .7), (46, 47.5, .5), (47.5, 49, .3)):
    f.beat(a, b, "ox", v=v, step=0.5)
    if b - a == 3:
        f.beat(b, b + 1, "xoo.", v=v * .8, step=1)

# The street breathes, in its own time: eleven seconds in and out.
breath = lambda x, p: (x * (0.2 + 0.8 * np.sin(np.pi * np.arange(x.shape[1]) / SR / 11.0) ** 2)).astype("f4")
o = t.part("organ", level=-9, bars="008420000", a=0.6, click=0.0, spread=0, fx=[breath, leslie(speed=((0, 0.6),), drive=0.15)], hall=-8)
o.play(0, "b1:24 e2:24 a1+a2:24 b1:16 e2:4 a1+a2:4 g1+g2:24 c2:8 e2:8 a1+a2:8 d2:8 g1+g2:8 b1:24 e2:22", v=.5)
# What one hears when one stands still: a chord that swells while the light is red.
q = t.part("waiting", "organ", level=-6, bars="006300000", a=2.4, click=0.0, spread=0.2, fx=[leslie(speed=((0, 0.7),), drive=0.1)], hall=-7, sky=-12)
for bar, what in ((3.25, "f#3 b3 e4"), (9.25, "a3 d4 f#4"), (15.25, "a3 b3 e4"), (21.25, "f#3 b3 d4"), (43.25, "f#3 b3 e4"), (49.25, "a3 d4 f#4")):
    q.chord(bar, what, 10.6, .5, 0)
s = t.part("floor", "sub", level=-5, warm=0.3, a=0.5, d=2.0, spread=0)
s.play(24, "g1:22 -:2 c2:7 -:1 e2:7 -:1 a1:7 -:1 d2:7 -:1 g1:7 -:1 b1:10", v=(.56, .5, .4))
s.play(0, "b1:10 -:14 e2:10 -:14 a1:10 -:14 b1:10", v=.4)

# Voices, only this once.
v = t.part("voices", "choir", level=-5, singers=9, a=1.8, d=4.0, spread=0.3, hall=-4, sky=-8)
for i, n in enumerate(("d3", "a3", "e4", "b4", "f#5")):
    v.note(24, n, 21 - i, (.56, .56, .54, .48, .38)[i], 1.5 * i + .5, vowel="ah")

b = t.part("bell", "bowl", level=-8, hall=-4, sky=-6, pan=0.35)
for i in range(3):
    b.note(26, "b3", 5, .5 - .04 * i, i * 3.0)

c = t.part("whistle", "lead", level=0, room=-14, hall=-6, echo=-16, pan=-0.05, bright=0.2, glide=0.09, warble=8)
c.play(28, "-:2 f#4:1 a4 | b4:3 d5:1 | e5:2.5 d5:.5 b4:1 | a4:3 -:1 | -:1 b4:1 d5 e5 | f#5:3 e5:.5 d5 | e5:2 b4 | d5:3 -:1 | -:1 a5:2 f#5:1 | e5:1.5 f#5:.5 d5:2 | b4:2 a4:1 f#4 | b4:5", v=(.42, .62, .4))
t.excuse("parallels", "the organ is the bass an octave higher")
t.echo.update(beats=0.75, keep=0.36)
t.tail = 9
