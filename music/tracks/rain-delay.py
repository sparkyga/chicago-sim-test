"""Rain Delay. One drop, E flat, falls from a gutter from the first bar to the last, every beat and a half, and never cares what happens under it. A vibraphone
slides down the window in fours. In the middle (bar 20) the chords turn to E major, far away, where the same drop is suddenly the sweetest note and the vibraphone
climbs up to it once (bar 24), and find their way back. Then the drops get fewer: it stops."""
from studio import *

t = Track("Rain Delay", bpm=54, key="Ab major", seed=54, where="", hour="", sky="rain storm:.5", doing="walk ride:.5 fish", line="The tarp is on the field")
t.quality = 6
t.breathe(8, 0.03)

t.section("drops", 0)
t.chords("| Abmaj9 | . | Dbmaj9 | Eb9sus4 |")
t.section("window", 4)
t.chords("| Abmaj9 | . | Fm9 | . | Dbmaj9 | . | Eb9sus4 | . |")
t.chords("| Cm7 | . | Dbmaj9 | . | Bbm11 | . | Eb9sus4 | . |")
t.section("far away", 20)
t.chords("| Emaj9 | . | C#m9 | . | Emaj9 | . | Dbmaj9 | Eb9sus4 |")
t.into("E major", 20, 26)
t.section("it stops", 28)
t.chords("| Abmaj9 | . | Fm9 | . | Dbmaj9 | . | Abmaj9 | . | Dbmaj9 | . |")

# The gutter.
d = t.part("drop", "felt", level=-9, pedal=2.2, room=-10, hall=-6, pan=0.22, spread=0)
r, at, gap = dice("drop"), 0.0, 1.5
while at < 37 * 4:
    if at > 28 * 4:
        gap += 0.16  # fewer and fewer
    if r.random() > (0.10 if at < 112 else 0.0) or at == 0:
        d.note(0, "eb6", 2, 0.30 + 0.10 * (round(at / 1.5) % 4 == 0) + 0.05 * r.normal(), beat=round(at * 4) / 4)
    if r.random() < 0.13 and 16 < at < 112:  # sometimes two at once
        d.note(0, "eb6", 1, 0.18, beat=round(at * 4) / 4 + 0.25)
    at += gap

# The window: four notes down, the first and the last one move.
v = t.part("vibes", level=0, motor=0.55, room=-14, hall=-6, pan=-0.12, pedal=True, spread=0.2)
v.play(4, "-:1 g5:1.5 eb5:.5 c5 bb4:2.5 -:2 | -:1 ab5:1.5 eb5:.5 c5 g4:2.5 -:2 | -:1 f5:1.5 eb5:.5 c5 ab4:2.5 -:2 | -:1 f5:1.5 db5:.5 bb4 ab4:2.5 -:2".replace(" | ", " "), v=(.42, .5, .44))
v.play(12, "-:1 g5:1.5 eb5:.5 c5 bb4:2.5 -:2 -:1 ab5:1.5 f5:.5 c5 ab4:1.5 c5:1 eb5 -:1 f5:1.5 db5:.5 bb4 ab4:2.5 -:2 -:1 bb4:1 db5 f5 ab5:3 -:1", v=(.46, .6, .5))
v.play(20, "b5:3 g#5:1 f#5:3 -:1 | g#5:3 f#5:1 d#5:3 -:1 | g#5:2 b5:1 d#6 f#5:3 -:1 | -:1 ab5:1.5 f5:.5 c5 f5:2.5 db5:1 -:1".replace(" | ", " "), v=(.5, .62, .5))
v.play(28, "-:1 g5:1.5 eb5:.5 c5 bb4:2.5 -:2 -:1 ab5:1.5 eb5:.5 c5 g4:2.5 -:2 -:1 f5:1.5 eb5:.5 c5:3 -:2 -:1 g5:1.5 eb5:3.5 -:2 -:1 f5:5 -:2", v=(.46, .4, .28))

s = t.part("strings", level=-7, a=1.8, d=2.6, mute=0.35, hall=-6, spread=0.4, fx=[tape(wow=0.45, flutter=0.3, drive=0.2, age=0.1)])
s.play(1, "g3+c4:4 ab3+c4 ab3+bb3", v=(.34, .4))
s.play(4, "g3+c4:8 g3+c4 ab3+c4 ab3+db4", v=(.42, .48))
s.play(12, "g3+bb3+eb4:8 ab3+c4+f4 ab3+db4+f4 ab3+db4+f4", v=(.46, .56))
s.play(20, "b3+f#4:8 b3+e4 f#4 c4+f4:4 bb3+f4", v=(.6, .68, .54))
s.play(28, "g3+c4+eb4:8 ab3+c4 ab3+c4+f4 g3+c4+eb4 ab3+c4", v=(.46, .26))
c = t.part("cello", level=-7, mute=0.8, hall=-7, pan=0.1)
c.play(20, "e3:3 f#3:1 g#3:3 -:1 | g#3:2 e3:2 c#3:3 -:1 | e3:3 f#3:1 b3:3 -:1 | f3:3 -:1 bb2:3 -:1".replace(" | ", " "), v=(.44, .58, .42))
b = t.part("sub", level=-7, warm=0.45, a=0.4, d=1.2)
b.roots(0, 38, 32, v=.5, long=.94)
b.ride((0, -5), (4, 0), (28, 0), (37, -5))
# What falls from the leaves afterwards.
g = t.part("glass", level=-13, rub=0.01, hall=-5, sky=-10, pan=-0.35, spread=0.5)
g.drops(12, 20, each=3.2, lo=80, hi=96, v=.34, long=4).play(20, "-:3 f#6:4 -:3 b5:4 -:2 g#6:4 -:3 d#6:4", v=.36).drops(28, 36, each=4.5, lo=80, hi=96, v=.28, long=4)
t.tail = 8
