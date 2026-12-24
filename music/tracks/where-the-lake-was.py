"""Where the Lake Was. Fog, and a horn out there that gives its signal: up a step, down a fifth, wait. It is always the same three notes; only what lies under them
changes, because one no longer knows where one stands. The fog has two colours a half step apart, and the horn belongs to both. Somebody feels their way along the
wall: a harp, the same call in small, and it sinks with the fog. Once the horn does not come when it should (bar 7), and there is nothing but fog. Late (bar 19) it
opens, wide and slowly, over a bass that hardly moves, and the signal turns out to be the beginning of a tune. Then it closes, and the horn goes on calling, farther off."""
from studio import *

t = Track("Where the Lake Was", bpm=66, key="Db major", meter=6, seed=40, where="lake water:.7 river:.5 park:.5 home:.3 busy:.3", sky="fog", line="It is still there, going by the sound")
t.tempo((0, 64), (17, 65), (19, 71), (25, 70), (28, 64), (33, 58))
t.breathe(2, 0.04)

t.section("signal", 0)
t.chords("| Dbmaj9 | . | Bbm11 | Dbmaj9 | Gbmaj9#11 | Dbmaj9 | Amaj9#11 | . | Gbmaj9#11 |")
t.section("lost", 9)
t.chords("| Dbmaj9 | Bbm11 | Ebm11 | Amaj9#11 | F#m11 | Amaj9#11 | . | C#m9 | Amaj9#11 | . |")
t.section("open", 19)
t.chords("| Emaj9 | . | F#/E | Amaj9/E | Amaj9 | F#m7add11 | Emaj9/G# | Amaj9#11 |")
t.section("signal", 27)
t.chords("| Dbmaj9 | Bbm11 | Dbmaj9 | Gbmaj9 | . | . |")

call = line("db4:1.5 eb4:3 ab3:4.5 -:3", meter=6)
h = t.part("horn", level=0, far=1.0, hall=-3, sky=-7, pan=0.08)
for bar, v in ((1, .40), (3, .44), (5, .50), (9, .52), (11, .46), (13, .42), (16, .54)):
    h.play(bar, call, v=v)
h.play(19, "c#4:1.5 d#4:3 g#3:1.5 | b3:1.5 e4:3 f#4:1.5 | g#4:3 f#4:1.5 c#4:1.5 | e4:4.5 -:1.5 | e4:1.5 g#4:3 b4:1.5 | c#5:3.5 b4:1.5 -:1 | g#4:1.5 d#4:3 e4:1.5 | c#4:1.5 d#4:3 g#3:7 -:.5", v=(.48, .58, .68, .44), far=0.35)
for bar, v in ((28.5, .42), (31, .34)):
    h.play(bar, call, v=v)
h.ride((0, 0), (12, 0), (13, -4), (15.8, -4), (16, 0), (28, 0), (28.4, -4), (30.8, -4), (31, -9))

# The fog: one low voice and two high ones, and the horn stands in the gap between them. When one gets lost, two of the three sink by a half step.
f = t.part("fog", "pad", level=-8, a=2.8, d=3.6, top=1000, cents=14, hall=-7, spread=0.3, pan=0.08)
HERE, LOST = "f3+c5+eb5", "e3+b4+d#5"
for bar, what, long, v in ((0, HERE, 16.5, .42), (3, HERE, 11, .46), (5, HERE, 6, .5), (6, LOST, 11.5, .54), (8, HERE, 5, .4), (9, HERE, 11, .5), (11, HERE, 6, .52), (12, LOST, 11, .56), (14, LOST, 11, .46), (16, LOST, 17, .58),
                           (27, HERE, 11, .5), (29, HERE, 6, .46), (30, "f3+bb4+eb5", 17, .42)):
    f.play(bar, f"{what}:{long}", v=v)

b = t.part("sub", level=-5, warm=0.32, a=0.35, d=1.2, spread=0)
b.roots(1, 7, 33, .5, rhythm=((0, 4.6, 1),)).roots(8, 15, 33, .5, rhythm=((0, 4.6, 1),)).roots(16, 18, 33, .5, rhythm=((0, 4.6, 1),))
b.play(19, "e2:11 -:1 e2:11 -:1 a1:5.4 -:.6 f#2:5.4 -:.6 g#2:5.4 -:.6 a1:5.4", v=(.5, .56, .5)).roots(27, 31, 33, .46, rhythm=((0, 4.6, 1),))

# Steps along the wall: the call in small, never twice at the same moment, and with the fog a half step lower.
p = t.part("harp", level=-3, room=-11, hall=-14, pan=0.2, spread=0.15)
p.play(2, "-:2.5 eb5:.5 f5:1 bb4:2", v=.44)
p.play(4, "-:1 eb5:.5 f5:1 bb4:1 c5:.5 ab4:2", v=.48)
p.play(6, "-:3 d#5:.5 e5:1 a4:1.5", v=.46)
p.play(8, "-:2 bb4:.5 f4:3.5", v=.38)
p.play(10, "-:1.5 eb5:.5 f5:1 bb4:1 c5:.5 ab4:.5 f4:1", v=.5)
p.play(12, "-:2 d#5:.5 e5:1 a4:1 b4:.5 g#4:1", v=.48)
p.play(14, "-:4.5 d#5:.5 e5:1", v=.38)
p.play(15, "-:2.5 a4:.5 e4:3", v=.36)
p.play(17, "-:1 d#5:.5 e5:1 b4:2 c#5:.5 e5:1 | g#4:.5 b4 c#5 d#5 g#5:4", v=(.44, .56))
p.chord(19, "e3 b3 g#4 d#5", 5, .5, .09).chord(20, "e3 b3 f#4 g#4", 5, .42, .09).chord(21, "e3 c#4 f#4 a#4", 5, .46, .09).chord(22, "e3 c#4 g#4 b4", 5, .44, .09)
p.arp(23, 25, "0 2 1 3 2 4 3 4 2 3 1 2", 0.5, 5, 52, 80, v=(.46, .6)).play(25, "g#3:.5 d#4 e4 b4 d#5 g#5 d#5 b4 e4 d#4 -:1 | e3:.5 b3 d#4 b4 d#5:4", v=(.5, .34))
p.play(29, "-:3 eb5:.5 f5:1 bb4:1.5", v=.40)

# The strings come down to meet the horn while it climbs, and go up again when it falls.
s = t.part("strings", level=-6, a=1.8, d=2.8, hall=-5, spread=0.4, pan=0.1, mute=0.2)
s.play(19, "e3+b4+g#5:6 e3+b4+g#5:6 e3+c#5+f#5:6 e3+b4+e5:6 e3+c#5+e5:6 c#3+a4+e5:6 e3+b4+g#5:6 e3+b4+d#5:5", v=(.4, .6, .36))

# A bell on a buoy. It has a time of its own and knows nothing of the bars.
o = t.part("bell", "bowl", level=-9, hall=-6, sky=-9, pan=-0.3)
for i, beat in enumerate((0, 17, 52, 64, 90.5, 106, 164, 183)):
    n = "g#4" if t.chord_at(beat).has(64) else "f4"
    o.note(0, n, 4, .46 - .008 * i, beat).note(0, n, 4, .30 - .006 * i, beat + 2.2)
t.tail = 9
