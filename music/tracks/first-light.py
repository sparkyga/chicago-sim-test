"""First Light. The lake before anybody is up: a felt piano says three notes and waits. Each time the third note is another one.
Glass holds what the piano let go of, strings come with the sun (bar 24) and leave again. It stops on a question."""
from studio import *

t = Track("First Light", bpm=58, key="D lydian", seed=11, where="lake water:.6 park:.4", hour="dawn day:.35", sky="clear cloud fog", doing="walk fish", line="The lake, before anybody is up")
t.breathe(4, 0.045)
t.tempo((0, 56), (16, 58), (26, 62), (32, 57), (46, 50))

t.section("three notes", 0)
t.chords("| Dmaj9 | . | E/D | . | Bm11 | . | Dmaj7#11 | . |")
t.section("glass", 8)
t.chords("| Dmaj9 | . | E/D | . | F#m7 | . | Bm9 | E6 |")
t.section("light", 16)
t.chords("| Amaj9/C# | . | Dmaj9 | . | F#m11 | . | Bm9 | E9sus4 |")
t.chords("| Amaj9 | . | Dmaj9#11 | . | C#m7 | F#m9 | Bm11 | . |")
t.section("day", 32)
t.chords("| Dmaj9 | . | E/D | . | Bm11 | . | Dmaj7#11 | . |")
t.chords("| E/D | . | . |")

p = t.part("felt", level=0, pedal=True, room=-15, hall=-8)
# Right hand
p.play(0, "f#4:1 a4 e5:2 | -:4 | g#4:1 b4 f#5:2 | -:4 | f#4:1 a4 e5:1.5 d5:.5 | c#5:3 -:1 | -:2 a4:1 g#4:1 | -:4", v=(.36, .5, .38))
p.play(8, "f#4:1 a4 e5:2 | -:2 f#5:1 e5 | b4:3 g#4:1 | -:4 | a4:1 c#5 g#5:2 | -:1 f#5:1 e5 c#5 | d5:2.5 c#5:.5 b4:1 | -:2 g#4:1 b4", v=(.38, .56, .44))
p.play(16, "c#5:3 -:1 | -:1 b4 c#5 e5 | f#5:3 e5:1 | -:4 | -:1 a4 c#5 e5 | b5:2 a5:1 e5:1 | f#5:2 d5:1 c#5 | b4:2 -:1 e5:1", v=(.42, .6, .52))
p.play(24, "e5:1 g#5 c#6:2 | -:1 b5:1 g#5 e5 | f#5:3 e5:1 | -:2 g#5:1 f#5 | e5:2 b4:2 | -:1 c#5:1 e5 g#5 | f#5:3 d5:1 | -:4", v=(.62, .66, .46))
p.play(32, "f#4:1 a4 e5:2 | -:4 | b4:1 g#4 e4:2 | -:4 | f#4:1 a4 d5:2 | -:2 c#5:2 | -:2 a4:1 g#4:1 | -:4", v=(.44, .42, .34))
p.play(40, "f#4:1 b4 g#4:2 | -:4 | -:4", v=(.34, .28))
# Left hand: two or three notes a chord, never on every beat
l = t.part("left", "felt", level=-5, pedal=True, room=-15, hall=-9)
for bar, what, v in (
    (0, "d2+d3:2 a3 | - f#3", .34), (2, "d3:2 b3 | -:4", .34), (4, "b1+b2:2 f#3 | - a3", .36), (6, "d2+d3:2 a3 | - c#4", .32),
    (8, "d2+d3:2 a3 | c#4:2 a3", .36), (10, "d3:2 b3 | - e4", .35), (12, "f#3:2 c#4 | e4:2 c#4", .38), (14, "b2:1 f#3 a3:2 | e3:2 b3", .38),
    (16, "c#3:1 e3 a3:2 | - e4", .40), (18, "d3:1 a3 c#4:2 | f#3:2 a3", .42), (20, "f#3:1 c#4 e4:2 | b3:2 a3", .42), (22, "b2:1 f#3 a3:2 | e3:1 b3 d4:2", .44),
    (24, "a2:1 e3 c#4:1 b3 | g#3:2 e4", .50), (26, "d3:1 a3 c#4:1 e4 | a3:2 c#4", .48), (28, "c#3:1 g#3 e4:2 | f#3:1 c#4 a3:2", .44), (30, "b2:1 f#3 a3:2 | d4:2 a3", .40),
    (32, "d2+d3:2 a3 | - c#4", .36), (34, "d3:2 b3 | -:4", .33), (36, "b1+b2:2 f#3 | - a3", .33), (38, "d3:2 a3 | -:4", .30), (40, "d2+d3:2 b3 | - e4:2 | -:4", .28)):
    l.play(bar, what, v=v)

# Glass takes the last note of the piano and keeps it.
g = t.part("glass", level=-11, rub=0.10, hall=-5, sky=-10, pan=0.25)
g.play(8, "-:3 e6:5 | -:3 f#6:5 | -:3 c#6:5 | -:2 a5:4 b5:2", v=(.3, .38))
g.play(16, "-:4 | -:4 | -:3 a5:5 | -:4 | -:3 e6:5", v=.34)
g.play(26, "-:3 c#6:5 | -:4 | -:4 | -:3 e6:5", v=.36)
g.play(32, "-:3 e6:5 | -:3 b5:5 | -:3 a5:5 | -:3 g#5:5 | -:3 f#6:5", v=(.34, .22))

s = t.part("strings", level=-9, mute=0.5, a=1.6, d=2.6, hall=-4, spread=0.4)
s.hold(16, 32, 3, 57, 70, v=(.3, .45, .62, .7, .45, .3))
s.ride((15, -10), (20, -3), (24, 0), (27, 0), (32, -8))
b = t.part("sub", level=-9, warm=0.4, a=0.5, d=1.2)
b.roots(16, 32, 33, v=.5)
b.ride((16, -6), (24, 0), (32, -5))
c = t.part("cello", level=-7, hall=-6, pan=-0.2)
c.play(20, "c#4:3 b3:1 | a3:4 | f#3:3 a3:1 | b3:4 | c#4:3 e4:1 | b3:3 a3:1 | a3:4 | a3:2 c#4:2 | b3:4 | a3:4 | a3:4 | a3:3 -:1", v=(.35, .6, .6, .3))
w = t.part("waves", level=-16, every=9.5)
w.bed(0, 43, (6, 9))
w.ride((0, -3), (24, 0), (43, -3))
t.tail = 9
