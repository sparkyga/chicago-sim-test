"""Once a Year. A music box that lives in a drawer until December. The first thing one hears is the last note of its tune, because last year the spring ran out
just before it. Then it is wound up, and a piano listens. The tune never changes, for it is a cylinder; only the light around it does. When it stops again
before its last note, the piano goes on from exactly that note, in a key of its own, and has to find back when somebody turns the key. Then all of them at
once: the bass climbs for an octave, a horn comes down through it, and the room sings along, a bar late. At the end the box stops where it stopped last year."""
from studio import *

t = Track("Once a Year", bpm=126, key="Eb major", meter=6, seed=1224, days="holidays", rare=2, line="It lives in a drawer until December")
t.tempo((0, 116), (2, 124), (6, 130), (15, 130), (17, 120), (19.4, 74), (20, 100), (28, 106), (30, 104), (33, 112), (34, 128), (41, 126), (44, 122), (47, 110), (50, 78), (51.5, 46))

t.section("last year", 0)
t.chords("| Ebadd9 | . | Ebadd9 | Bb69/D | Cm9 | Bb9sus4 | Ab69 | Dbmaj9 | Bb9sus4 | Ebadd9 | Abmaj9 | Bb9sus4 |")
t.section("this year", 12)
t.chords("| Ebadd9 | Bb69/D | Cm9 | Bb9sus4 | Gbmaj9 | Bmaj9#11 | Abm9 | Bb9sus4 |")
t.section("without it", 20)
t.chords("| Badd9 | . | Emaj13 | . | G#m9 | . | Amaj9 | . | Emaj13 | . | Abm9 | . | . | . |")
t.section("all", 34)
t.chords("| Abmaj9 | Bb69 | Cm9 | Bb69/D | Eb9sus4 | Fm9 | Gbmaj9 | Abm69 | Ebadd9 | . |")
t.section("alone", 44)
t.chords("| Ebadd9 | Bb69/D | Cm9 | Bb9sus4 | Ab69 | Dbmaj9 | Bb9sus4 | Bb9sus4 Dbmaj9 |")

# The cylinder: eight bars, then nothing for two. Tune, filling and bass are pricked on the same brass, so they always come together.
TUNE = line("g5:2 f5:1 bb5:3 | g5:2 f5:1 c5:3 | d5:2 eb5:1 g5:3 | f5:6 | ab5:2 f5:1 bb5:3 | ab5:2 f5:1 eb5:3 | eb6:2 bb5:1 ab5:3 | f5:3 eb5:3", meter=6)
FILL = line("-:4 f5:1 bb4 | -:4 f5:1 bb4 | -:4 d5:1 c5 | -:3 bb4:1 c5 f5 | -:4 eb5:1 bb4 | -:4 ab5:1 f5 | -:4 eb5:1 bb4 | -:6", meter=6)
DEEP = line("eb4:6 | d4:6 | c4:6 | bb3:6 | ab3:6 | eb4:6 | ab3:6 | bb3:3 eb4:3", meter=6)
for name_, l, level, v in (("box", TUNE, 0, .5), ("comb", FILL, -7, .42), ("deep", DEEP, -7, .42)):
    q = t.part(name_, "cylinder", level=level, room=-14, hall=-8, sky=-10, loose=2)
    for bar, a, b in ((0, 45, 48), (2, 0, 48), (12, 0, 45), (31.5, 45, 48), (34, 0, 48), (44, 0, 45)):
        q.play(bar, l.cut(a, b).rings(), v=v, shape=0)
    q.ride((0, 0), (33.9, 0), (34, 2), (42, 2), (44, 0))
key = t.part("key", "tick", level=-12, room=-12)
for bar, beat in ((0, 2.6), (0, 4.3), (1, 0.0), (1, 1.7), (30, 3.2), (30, 4.8), (31, 0.4)):
    for i in range(8):
        key.hit(bar, (.35, .5, .55, .6, .6, .55, .5, .8)[i], beat + 0.11 * i + 0.004 * i * i, m=79 if i < 7 else 74)

p = t.part("piano", "felt", level=-4, pedal=True, room=-14, hall=-9)
p.play(6, "ab2:1 c4+eb4:5 | db3:1 c4+f4:5 | bb2:1 ab3+c4+eb4:5 | eb3:1 bb3+g4:5 | ab2+eb3:6 | bb2+f3:6", v=(.4, .42, .36))
p.play(12, "eb3:1 bb3+f4:3 g4:2 | d3:1 bb3+g4:3 f4:2 | c3:1 bb3+eb4:5 | bb2:1 ab3+eb4:3 d4:2", v=.4)
p.play(16, "gb2:1 db3+ab3:3 bb3:2 | b2:1 eb3+bb3:3 ab3:2 | ab2:1 eb3+gb3:5 | bb2:1 f3+ab3:5", v=(.44, .36))
p.play(20, "b1:1 f#2 d#3 f#3:3 | b3:6 | e2:1 b2 d#3 f#3:3 | -:6 | g#1:1 d#2 b2 f#3:3 | b3:6 | a1:1 e2 c#3 g#3:3 | -:6 | e2:1 b2 f#3 g#3:3 | -:6 | ab1:1 eb2 b2 gb3:3 | -:6 | ab1:1 eb2 b2 gb3:3 | -:6", v=.42)
p.play(34, "ab1+ab2:6 | bb1+bb2:6 | c2+c3:6 | d2+d3:6 | eb2+eb3:6 | f2+f3:6 | gb2:6 | ab2:6 | eb2+bb2:6", v=(.44, .6, .4))
p.chord(51, "db2 ab2 f3 c4", 9, .36, roll=.13, beat=3)  # not the missing note, only something under the one that is left
r = t.part("right", "felt", level=0, pedal=True, room=-14, hall=-8)
r.play(10, "g4:2 f4:1 c4:3 | bb3:5 -:1", v=.46)  # it tries a few notes
r.play(19, "-:3 d#4:3 | d#4:4? c#4:2 | f#4:6 | d#4:4 c#4:2 | g#3:6 | a#3:4 b3:2 | d#4:6 | c#4:6 | -:2 b3:2 a3 | e4:4 c#4:2 | b3:6 | ab3:2 b3:1 eb4:3 | eb4:3? -:3", v=(.5, .6, .44))

# The light: two strings that move by half steps, inward when the box stops, upward when it is wound again.
s = t.part("strings", level=-6, a=1.0, d=1.6, hall=-5, spread=0.3)
s.play(16, "db4+gb4:12 b3+gb4:6 c4+f4:6 b3+f#4:8", v=(.42, .5, .34))
s.play(30, "b3+gb4:24 c4+g4:6 bb3:24 ab3:6 db4:6 b3:6 bb3:21", v=(.44, .5, .26))
o = t.part("room", "strings", level=-13, a=2.5, d=4.0, hall=-5, spread=0.2)
o.play(0, "eb3+bb3:36", v=.4).play(42, "eb3+bb3:24", v=.4)
w = t.part("warm", "pad", level=-7, a=1.8, d=2.4, hall=-5, spread=0.3)  # while the piano is alone with it
w.play(22, "g#4+b4:12 f#4+a#4:12 e4+g#4:12 g#4+b4:14", v=(.3, .42, .34))
m = t.part("choir", level=-1, vowel="oh", a=0.3, d=1.0, hall=-5, spread=0.2)
m.play(35, TUNE.cut(0, 14) + line("f5:1 g5:3 f5:6", meter=6) + TUNE.cut(24, 48), up=-24, v=(.5, .66, .42))  # one note is not quite remembered
h = t.part("horn", level=-3, far=0.6, hall=-5, pan=0.1)
h.play(34, "g4:6 f4 eb4 d4 db4 c4 bb3 ab3 g3:12", v=(.5, .6, .36))
b = t.part("sub", level=-9, a=0.3, d=0.8)
b.roots(34, 44, 32, .6)
hp = t.part("harp", level=-5, hall=-7, pan=0.1)
hp.play(33, "ab2:.5 eb3 ab3 b3 eb4 gb4 ab4 b4 eb5 gb5 ab5 b5", v=(.3, .6))
for i, c in enumerate(("ab3 c4 eb4 g4", "bb3 d4 f4 g4", "g3 c4 eb4 g4", "f3 bb3 d4 f4", "ab3 db4 f4 bb4", "ab3 c4 eb4 ab4", "bb3 db4 f4 ab4", "ab3 b3 eb4 f4")):
    for j in range(12):
        hp.note(34 + i, c.split()[(0, 1, 2, 3, 2, 1)[j % 6]], 6 - j / 2 if j > 7 else 2, .36 + .02 * i + (.06 if j % 6 == 0 else 0), j / 2)
hp.chord(42, "eb3 bb3 f4 g4", 6, .4, roll=.09)
t.allow(41, 42, "whoever sings along passes the b flat, beside the c flat of the strings")
t.excuse("line", "a cylinder does not breathe")
t.tail = 7
