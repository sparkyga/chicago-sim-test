"""First Light. The lake before anybody is up. A felt piano asks one question: two short notes that fall, a long one far above them that hangs, and a step down that comes late.
It is asked three times, each time a step higher, and answered by falling. When the sun is up (bar 16) a cello asks it over light on the
water, and once at the very top (bar 28). At the end the question loses its answer, then its last note."""
from studio import *

t = Track("First Light", bpm=60, key="D lydian", seed=11, where="lake water:.6 park:.4", hour="dawn day:.35", sky="clear cloud fog", doing="walk fish", line="The lake, before anybody is up")
t.quality = 6
t.breathe(4, 0.05)
t.tempo((0, 57), (15, 59), (17, 64), (30, 62), (33, 57), (42, 48))

t.section("question", 0)
t.chords("| Dmaj9 | . | E/D | . | F#m9 | . | Bm11 | E9sus4 |")
t.chords("| Dmaj9 | . | E/D | . | F#m9 | . | Bm11 | E9sus4 |")
t.section("sun", 16)
t.chords("| Amaj9/C# | . | Dmaj9 | . | F#9sus4 | . | Bm9 | E9sus4 |")
t.chords("| Amaj9 | . | Dmaj9#11 | . | C#m9 | F#m9 | Bm11 | E9sus4 |")
t.section("question", 32)
t.chords("| Dmaj9 | . | E/D | . | Bm11 | . | Dmaj7#11 | . | Dmaj9 | . |")

p = t.part("felt", level=0, pedal=True, room=-15, hall=-8)
p.play(0, "b4:1 f#4 e5:3 d5:2 -:1 | c#5:1 g#4:1.5 f#5:2.5 e5:2 -:1 | d5:1 a4 g#5:4 f#5:2 | -:1 e5:1 c#5 b4:2 a4:2 -:1", v=(.4, .56, .4))
p.play(8, "b4:1 f#4 e5:1.5 f#5:.5 e5:2 d5:1 -:1 | c#5:1 g#4 f#5:3 e5:1.5 b4:.5 -:1 | d5:1 a4 g#5:2 a5:1 g#5:.5 f#5:1.5 -:1 | -:1 e5:1 f#5 d5:1.5 c#5:.5 b4:2 -:1", v=(.42, .62, .44))
# Light on the water: six notes that go round in bars of eight, so they never fall the same way twice.
w = t.part("water", "felt", level=-8, pedal=True, room=-16, hall=-6, spread=0.5)
w.arp(16, 24, "0 2 1 3 - 1", 0.5, 4, 69, 86, v=(.26, .4))
w.arp(24, 28, "0 2 3 1 2 3+ -", 0.5, 4, 69, 86, v=(.42, .4))
w.arp(29, 32, "0 2 1 3 - 1 - -", 0.5, 4, 69, 86, v=(.36, .22))
p.play(32, "b4:1 f#4 e5:4 -:2 | c#5:1 g#4:1.5 f#5:2.5 e5:2 -:1 | b4:1 f#4 d5:3 c#5:2 -:1 | -:2 a4:1 g#4:3 -:2 | b4:1 f#4:4 -:3", v=(.42, .46, .3))

l = t.part("left", "felt", level=-5, pedal=True, room=-15, hall=-9)
for bar, what, v in (
    (0, "d2+d3:5 a3:1 f#4:2", .36), (2, "d3:5 b3:1 e4:2", .36), (4, "f#2+c#3:5 a3:1 e4:2", .38), (6, "b1+b2:2 a3 e2+b2 f#3+d4", .38),
    (8, "d2:1 a2 e3 a3 f#3:2 a3", .36), (10, "d2:1 b2 e3 g#3 b3:2 e3", .37), (12, "f#2:1 c#3 e3 a3 c#4:2 a3", .40), (14, "b1:1 f#2 d3 a3 e2 b2 f#3 d4", .40),
    (16, "c#2:3 a2:5", .40), (18, "d2:3 a2:5", .40), (20, "f#2:8", .42), (22, "b1:2 f#2 e2 b2", .42),
    (24, "a1:3 e2:5", .50), (26, "d2:3 a2:5", .46), (28, "c#2:2 g#2 f#2 c#3", .42), (30, "b1:2 f#2 e2 b2", .38),
    (32, "d2+d3:5 a3:1 -:2", .36), (34, "d3:5 b3:1 e4:2", .34), (36, "b1+b2:5 f#3:1 a3:2", .34), (38, "d2+d3:5 a3:1 c#4:2", .32), (40, "d2+d3:8", .28)):
    l.play(bar, what, v=v)

c = t.part("cello", level=0, room=-16, hall=-6, pan=0.05)
c.play(16, "f#4:1 c#4 b4:3 a4:2 -:1 | f#4:2 e4:1 c#4:3 -:2 | -:4 | e4:1 b3 g#4:2 | f#4:4 | -:1 b3 d4 f#4", v=(.4, .55, .5))
c.play(24, "a4:1 e4 c#5:3 b4:2 -:1 | a4:1.5 g#4:.5 f#4:3 e4:2 -:1 | b4:1 f#4 d#5:2 | c#5:3 -:1 | a3:2 d4 b3:3 -:1", v=(.56, .58, .66, .5, .36))  # the question once more, on top, with the only d sharp there is
# Violas under the cello, two notes that hardly move, and one high violin note above it all while it is brightest.
s = t.part("strings", level=-8, a=2.2, d=3.0, hall=-4, spread=0.4, pan=0.1)
s.play(16, "e3+b3:8 f#3+a3:8 e3+b3:8 f#3+a3:4 f#3+b3:4 e3+b3:8 f#3+a3:8 g#3+b3:4 a3+c#4:4 f#3:8", v=(.35, .5, .6, .6, .4))
s.play(24, "b5:16 b5:4 c#6:4", v=(.3, .34, .24))
# The light comes before the sun and stays a while after it.
glow = t.part("glow", "strings", level=-14, a=3.0, d=4.5, mute=0.7, hall=-3, spread=0.4)
glow.play(8, "a3+e4:8 b3+e4 a3+e4:12 b3+e4:4", v=(.2, .4)).play(32, "b3+e4:16 a3+e4:24", v=(.5, .2))
g = t.part("glass", level=-12, rub=0.08, hall=-5, sky=-9, pan=0.25)
g.play(8, "-:6 d6:8 e6:7 c#6:3 -:2 -:1 a5:5", v=(.32, .4))
g.play(32, "-:6 e6:8 e6:9 b5:7 g#5:8", v=(.36, .22))
t.tail = 9
