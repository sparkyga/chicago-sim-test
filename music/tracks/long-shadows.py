"""Long Shadows. The park in the last hour of sun, and the tune of the trailer remembered at half its speed. First only three notes of it come back, then a
line, then all of it, once (bar 16). A cloud passes (bar 24, a borrowed B flat minor) and a horn and a cello across the lagoon go on alone. After that it is forgotten again, note by note."""
from studio import *

t = Track("Long Shadows", bpm=60, key="F major", seed=60, where="park lake:.6 home:.5", hour="gold", sky="clear cloud", doing="walk ride:.6 fish game:.5", early=True, line="The hour when everybody is ten feet tall")
t.breathe(4, 0.035)
t.tempo((0, 58), (8, 60), (16, 63), (24, 60), (32, 58), (41, 50))

t.section("three notes", 0)
t.chords("| Fmaj9 | . | Dm9 | . | Bbmaj9 | . | C9sus4 | . |")
t.section("a line", 8)
t.chords("| Fmaj9 | Dm9 | Bbmaj9 | Gm9 C9sus4 | Fmaj9 | Dm9 | Bbmaj9 | C9sus4 |")
t.section("the tune", 16)
t.chords("| Fmaj9 | Dm9 | F/Bb | Gm9 C9sus4 | Fmaj9/A | Am7/D | F/Bb | C9sus4 |")
t.section("a cloud", 24)
t.chords("| Bbmaj9 | Bbm6 | Am7 | Dm9 | Gm9 | C9sus4 | Bbmaj9 | C9sus4 |")
t.section("three notes", 32)
t.chords("| Fmaj9 | . | Dm9 | . | Bbmaj9 | . | Fmaj9 | . | Bbmaj9 | . |")

TUNE = line("-:.5 c5 e5:.75 a5:1.25! g5:1 | e5:1.75 g5:.75 a5:.5 d5:1 | -:.5 c5 d5:.75 a5:1.25! f5:1 | d5:1.75 f5:.75 g5:1.5")  # not quite as it was: one remembers it, one does not play it
p = t.part("pluck", level=0, pan=0.06, room=-14, hall=-6, echo=-8, ring=1.7)
p.play(0, "-:.5 c5 e5:.75 a5:2.25 | -:4 | -:.5 c5 e5:.75 a5:1.25 g5:1 | e5:4 | -:.5 c5 d5:.75 a5:2.25 | -:4 | -:4 | d5:1.75 f5:.75 g5:1.5", v=(.42, .56, .5))
p.play(8, TUNE.cut(0, 8), v=(.5, .56)).play(10, "-:.5 c5 d5:.75 a5:2.25 | -:4", v=.5)
p.play(12, TUNE.cut(0, 6), v=(.54, .58)).play(14, "-:.5 c5 d5:.75 a5:1.25 f5:1 | -:1 d5:.75 f5 g5:1.5", v=(.56, .5))
p.play(16, TUNE, v=(.58, .68, .6)).play(22, "-:.5 c5 d5:.75 a5:1.25! f5:1 | d5:1 f5 g5 c6", v=(.64, .7))
p.play(32, "-:.5 c5 e5:.75 a5:2.25 | -:4 | -:.5 c5 e5:.75 a5:1.25 g5:1 | -:4 | -:.5 c5 d5:3 | -:4 | -:.5 c5 e5:3 | -:4 | a5:4 | -:4", v=(.5, .42, .34))
# Small lights between the leaves while the tune is whole.
r = t.part("leaves", "pluck", level=-10, ring=0.45, hall=-6, pan=0.3, spread=0.5)
r.arp(12, 16, "- 2 1 0 - 1 2 3", 0.25, 4, 77, 96, v=(.24, .3))
r.arp(16, 24, "0 2 1 3 2 1 3 2 1 2 -", 0.25, 4, 77, 96, v=(.3, .38, .3))

k = t.part("keys", "tines", level=-4, room=-14, hall=-9, fx=[wander(0.32), tremolo(4.0, 0.09)])
k.comp(0, 8, ((0, 5.5, 1),), 4, 52, 72, v=(.46), roll=.035, every=2)
k.comp(8, 16, ((0, 2.6, 1), (2.75, 1.2, .72)), 4, 52, 70, v=.46, roll=.02)
k.comp(16, 20, ((0, 1.6, 1), (1.75, .8, .6), (2.75, 1.2, .8)), 3, 60, 71, v=.5, roll=.012)
k.comp(20, 22, ((0, 1.6, 1), (2.75, 1.2, .8)), 3, 70, 88, v=.44, roll=.012)  # out of the way: here the horn answers
k.comp(22, 24, ((0, 1.6, 1), (1.75, .8, .6), (2.75, 1.2, .8)), 3, 60, 71, v=.5, roll=.012)
k.comp(24, 32, ((0, 3.4, 1),), 4, 67, 86, v=.40, roll=.05)  # up where the tune was: the horn is alone
k.comp(32, 42, ((0, 5.5, 1),), 4, 52, 72, v=.42, roll=.045, every=2)
d = t.part("deep", "bass", level=-6, open=0.6, a=0.15, d=0.6)
d.roots(0, 8, 29, v=.38, long=.92).roots(24, 32, 29, v=.44, long=.92).roots(32, 42, 29, v=.36, long=.9)
b = t.part("bass", level=-4, open=0.7, d=0.09)
b.roots(8, 16, 29, v=.5, rhythm=((0, 2.5, 1), (2.75, 1.1, .7)))
b.roots(16, 20, 29, v=.56, rhythm=((0, 1.6, 1), (1.75, .8, .6), (2.75, .7, .75), (3.5, .45, .6, 7)))
b.roots(20, 24, 29, v=.56, rhythm=((0, 1.6, 1), (1.75, .8, .6), (2.75, 1.1, .75)))
a = t.part("pad", level=-8, top=1200, a=1.4, d=2.4, hall=-5, spread=0.4)
# Three voices that move by step or stay: A A A Bb, C C D D, G A A G. They rest while the tune is whole and while the horn is alone.
turn = line("a3+c4+g4:4 a3+c4+a4 a3+d4+a4 bb3+d4+a4:2 bb3+d4+g4:2 a3+c4+g4:4 a3+c4+a4 a3+d4+a4 bb3+d4+g4")
a.play(0, "a3+c4+g4:8 a3+c4+a4 a3+d4+a4 bb3+d4+g4", v=(.4, .46)).play(8, turn, v=(.46, .56))
a.play(32, "a3+c4+g4:8 a3+c4+a4 a3+d4+a4 a3+c4+g4 a3+d4", v=(.45, .3))

# A horn and a cello as one voice: the breath of the one and the edge of the other.
h = t.part("horn", level=-3, far=0.7, hall=-2, sky=-9, pan=-0.18)
c = t.part("cello", level=-3, mute=0.6, hall=-2, sky=-9, pan=-0.1)
for one in (h, c):
    one.play(16, "a3:4 | f3:3 -:1 | d4:4 | bb3:2 g3:1.5 -:.5 | c4:1 e4 a4:2 | e4:1 g4 c4:1.5 -:.5 | d4:4 | bb3:3 -:1", v=(.36, .54, .42))
    one.play(24, "f3:1 a3 d4:2 | db4:3 -:1 | c4:2 a3:1 g3 | a3:3 -:1 | bb3:1 d4 f4:2 | d4:3 -:1 | d4:2 c4:1 a3 | g3:3 -:1", v=(.5, .56, .42))
t.excuse("doubled", "horn and cello are one voice")
t.echo.update(beats=0.75, keep=0.45, times=5)
t.tail = 8
