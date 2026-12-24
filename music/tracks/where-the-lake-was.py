"""Where the Lake Was. Fog, and a horn out there that gives its signal: up a fifth, down a step, wait. It is always the same three notes; only what lies under them
changes, because one no longer knows where one stands. The fog has two colours a half step apart, and the horn belongs to both. Somebody feels their way along the
wall: a harp, the same call in small. Once the horn does not come when it should (bar 7). Once it opens (bar 15), in a key that was only guessed at before, and the
signal turns out to be the beginning of a tune. Then it closes again. The last call breaks off, and the harp, by itself, puts the missing note."""
from studio import *

t = Track("Where the Lake Was", bpm=66, key="Db major", meter=6, seed=40, where="lake water:.7 river:.5 park:.5 home:.3 busy:.3", sky="fog", line="It is still there, going by the sound")
t.tempo((0, 63), (13, 65), (15, 71), (20, 70), (23, 63), (31, 56))
t.breathe(2, 0.04)

t.section("signal", 0)
t.chords("| Dbmaj9 | . | Bbm11 | Dbmaj9 | Gbmaj9#11 | Dbmaj9 | Amaj9#11 | . | Gbmaj9#11 |")
t.section("lost", 9)
t.chords("| Dbmaj9 | Bbm11 | Ebm11 | Amaj9#11 | F#m11 | Amaj9#11 |")
t.section("open", 15)
t.chords("| Emaj9 | B/D# | C#m9 | Amaj9#11 | E/G# | F#m7add11 | Amaj9#11 | . |")
t.section("signal", 23)
t.chords("| Dbmaj9 | Bbm11 | Dbmaj9 | Amaj9#11 | Gbmaj13 | . | . | . |")

call = line("ab3:1.5 eb4:3 db4:4.5 -:3", meter=6)
h = t.part("horn", level=0, far=1.0, hall=-3, sky=-7, pan=0.1)
for bar, v in ((1, .38), (3, .42), (5, .48), (9, .50), (11, .47), (13, .54), (23, .42), (25, .38)):
    h.play(bar, call, v=v)
h.play(15, "g#3:1.5 d#4:3 c#4:1.5 | b3:1.5 f#4:3 e4:1.5 | e4:1.5 g#4:3 b4:1.5 | c#5:3.5 b4:1.5 -:1 | g#4:3 f#4:1.5 e4:1.5 | c#4:3 -:3 | g#3:1.5 d#4:3 c#4:7 -:.5", v=(.48, .68, .44), far=0.35)
t.allow(16, 17, "the horn leans on the fourth and falls into the next chord")
h.play(27, "ab3:1.5 eb4:6", v=.34)

# The fog: one low voice and two high ones, and the horn stands in the gap between them. When one gets lost, two of the three sink by a half step.
f = t.part("fog", "pad", level=-8, a=2.8, d=3.6, top=1000, cents=14, hall=-7, spread=0.3, pan=0.08)
HERE, LOST = "f3+c5+eb5", "e3+b4+d#5"
for bar, what, long, v in ((0, HERE, 16.5, .42), (3, HERE, 11, .46), (5, HERE, 6, .5), (6, LOST, 11, .52), (8, HERE, 5, .4), (9, HERE, 11, .5), (11, HERE, 6, .54), (12, LOST, 17, .58),
                           (23, HERE, 11, .5), (25, HERE, 6, .46), (26, LOST, 6, .44), (27, "f3+bb4+eb5", 17, .4)):
    f.play(bar, f"{what}:{long}", v=v)

b = t.part("sub", level=-5, warm=0.32, a=0.35, d=1.2, spread=0)
b.roots(1, 15, 33, .5, rhythm=((0, 4.6, 1),)).roots(15, 22, 33, .54, rhythm=((0, 5.4, 1),)).roots(23, 28, 33, .46, rhythm=((0, 4.6, 1),))

# Steps along the wall: the call in small, and with the fog a half step lower.
p = t.part("harp", level=-3, room=-11, hall=-14, pan=0.2, spread=0.15)
p.play(2, "-:1.5 f4:.5 c5:4", v=.44)
p.play(4, "-:1.5 f4:.5 c5:1 bb4:3", v=.48)
p.play(6, "-:1.5 e4:.5 b4:1 a4:3", v=.48)
p.play(7, "-:2.5 e4:.5 b4:3 | -:1.5 f4:.5 c5:1 bb4:.5 c5 eb5:2", v=(.4, .5))
p.play(10, "-:1.5 f4:.5 c5:1 bb4:.5 c5 f5:2", v=.5)
p.play(12, "-:1.5 e4:.5 b4:1 a4:.5 b4 d#5:2", v=.5)
p.play(14, "-:1.5 e4:.5 b4:1 a4:.5 b4 c#5 d#5 e5", v=(.46, .6))
p.arp(15, 21, "0 1 2 3 4 3 2 4 3 2 1 2", 0.5, 5, 52, 80, v=(.42, .6, .48))
p.play(21, "e3:.5 b3 d#4 b4 d#5 g#5 d#5 b4 d#4 b3 -:1 | e3:.5 b3 d#4 b4 d#5:4", v=(.46, .32))
p.play(24, "-:1.5 f4:.5 c5:1 bb4:3", v=.44)
p.play(26, "-:1.5 e4:.5 b4:4", v=.4)
p.play(28, "-:3 db5:3", v=.38)

# While the horn climbs, the strings come down to meet it, and go up again when it falls.
s = t.part("strings", level=-6, a=1.6, d=2.6, hall=-5, spread=0.4, pan=0.1, mute=0.2)
s.play(15, "e3+b4+g#5:6 f#3+b4+f#5:6 e3+b4+e5:6 c#3+e4+d#5:6 e3+b4+e5:6 c#3+c#5+a5:6 e3+b4+g#5:6 e3+b4+d#5:5", v=(.4, .6, .36))

# A bell on a buoy. It has a time of its own and knows nothing of the bars.
o = t.part("bell", "bowl", level=-9, hall=-6, sky=-9, pan=-0.3)
for i, beat in enumerate((0, 17, 44, 62.5, 79, 140.5, 157.5, 174, 184)):
    n = "g#4" if t.chord_at(beat).has(64) else "f4"
    o.note(0, n, 4, .46 - .008 * i, beat).note(0, n, 4, .30 - .006 * i, beat + 2.2)
t.tail = 9
