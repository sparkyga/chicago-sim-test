"""Side Street. Three blocks of brick two-flats in the afternoon. A nylon guitar walks, a clarinet hums a tune that is five bars long because nobody is in a
hurry: a step, a step, a long one, back a little. The guitar hums it too, in the middle (bar 25) somebody opens a window and the clarinet goes up, and at the end they change places."""
from studio import *

t = Track("Side Street", bpm=84, key="G major", seed=5, loud=-19.5, swing=0.55, where="home busy:.3 park:.3", hour="day gold:.5", sky="clear cloud", doing="walk ride:.5 game:.5", early=True, line="Three blocks without a car")
t.breathe(5, 0.02)
t.tempo((0, 80), (5, 84), (45, 84), (51, 66))

A = "| Gmaj9 | Bm7 | Cmaj9 | Am9 | D9sus4 | Gmaj9 | Bm7 | Em9 | A13 | D9sus4 |"
t.section("walk", 0)
t.chords("| Gmaj9 | Bm7 | Cmaj9 | Am9 | D9sus4 |")
t.section("clarinet", 5)
t.chords(A)
t.section("guitar", 15)
t.chords(A)
t.section("window", 25)
t.chords("| Cmaj9 | D/C | Bm7 | Em7 | Am7 | Cmaj9 | D/C | Bm7 | E9sus4 | Am7 D9sus4 |")
t.section("both", 35)
t.chords(A)
t.section("walk", 45)
t.chords("| Gmaj9 | Bm7 | Cmaj9 | Am9 | Cmaj9 | . |")

g = t.part("nylon", level=-3, room=-10, hall=-15, pan=-0.2, spread=0.15)
g.arp(0, 5, "- 2 1 3 2 1 3 -", 0.5, 4, 55, 72, v=(.4, .5))
g.arp(5, 10, "- 2 1 3 - 1 2 -", 0.5, 4, 55, 72, v=.42)
g.roots(0, 10, 40, v=.46, rhythm=((0, 1.9, 1), (2, 1.9, .7, 7)))  # the thumb
g.arp(10, 15, "0 2 1 3 - 1 2 -", 0.5, 4, 55, 72, v=.42)
g.arp(15, 25, "0 - 1 - 2 - 1 -", 0.5, 3, 55, 69, v=.40)
g.arp(25, 35, "0 2 1 3 2 1 3 2", 0.5, 4, 55, 74, v=(.42, .56, .46))
g.arp(35, 45, "0 2 1 3 - 1 2 -", 0.5, 4, 55, 72, v=.46)
g.arp(45, 50, "0 2 1 3 2 1 3 -", 0.5, 4, 50, 71, v=(.44, .3))
g.chord(50, "c3 g3 b3 e4", 4, .32, .05)

HUM = line("b3:1 d4 f#4:1.5 e4:.5 | d4:3 -:1 | e4:1 g4 b4:1.5 a4:.5 | g4:2 e4:1 c4 | a3:1 c4:.5 e4:1.5 -:1 | b3:1 d4 f#4:1.5 e4:.5 | f#4:3 -:1 | g4:1 b4 d5:1.5 b4:.5 | c#5:1.5 a4:.5 f#4:2 | e4:3 -:1")
c = t.part("clarinet", level=0, room=-13, hall=-9, pan=0.12)
c.play(5, HUM, v=(.42, .55, .46))
c.play(25, "-:1 g4 b4 e5 | f#5:3 e5:1 | d5:2 b4:1 a4 | g4:3 -:1 | -:1 c5 b4 g4 | -:1 g4 b4 d5 | e5:1.5 f#5:.5 a5:2 | f#5:1.5 e5:.5 d5:2 | b4:2 -:1 d5:1 | c5:2 b4:.5 a4 -:1", v=(.46, .62, .44))
c.play(35, HUM.cut(0, 20), v=(.46, .6)).play(40, "b3:4 | a3 | g3 | g3 | a3:3 -:1", v=(.5, .4))  # then it goes under the guitar
c.play(47, "e4:1 g4 b4:1.5 a4:.5 | g4:3 -:1", v=(.4, .3))

# The guitar hums the tune in its own octave, and later answers where the clarinet breathes.
q = t.part("answer", "nylon", level=-1, room=-10, hall=-12, pan=0.05, spread=0.1)
q.play(15, "b4:1 d5 f#5:1.5 e5:.5 | d5:1.5 b4:.5 a4:1 -:1 | e5:1 g5 b5:1.5 a5:.5 | g5:1 e5:.5 d5 c5:1 -:1 | e5:.5 d5 c5 a4 g4:1 -:1", v=(.46, .54, .46))
q.play(20, "b4:1 d5 f#5:1.5 a5:.5 | f#5:2.5 d5:.5 -:1 | g5:1 f#5:.5 e5 d5:1 b4 | c#5:1 e5:.5 g5 f#5:2 | e5:3 -:1", v=(.5, .56, .44))
q.play(36, "-:2 f#5:.5 e5 d5:1 | -:4 | -:4 | -:2.5 g5:.5 e5 d5", v=.44)
q.play(40, "b4:1 d5 f#5:1.5 a5:.5 | f#5:2.5 d5:.5 -:1 | g5:1 f#5:.5 e5 d5:1 b4 | c#5:1.5 e5:.5 f#5:2 | e5:3 -:1", v=(.5, .58, .44))

b = t.part("upright", level=-3, room=-16)
b.roots(10, 15, 28, v=.5, rhythm=((0, 1.7, 1), (2, 1.5, .8, 7)))
b.roots(15, 25, 28, v=.56, rhythm=((0, 1.7, 1), (2, 1.3, .8, 7), (3.5, .45, .6)))
b.roots(25, 35, 28, v=.54, rhythm=((0, 2.6, 1), (3, .9, .7)))
b.roots(35, 45, 28, v=.58, rhythm=((0, 1.7, 1), (2, 1.3, .8, 7), (3.5, .45, .6)))
b.roots(45, 51, 28, v=.44, long=.8)
w = t.part("brush", level=-13, pan=0.2, room=-10)
w.beat(15, 25, "..x...x.", v=.5, step=.5).beat(35, 45, "..x..ox.", v=.55, step=.5).beat(25, 35, "......x.", v=.4, step=.5)
sw = t.part("sweep", "brush", level=-17, long=0.8, pan=-0.1, room=-10)
sw.beat(15, 25, "x.x.", v=.4, step=1).beat(35, 45, "x.x.", v=.4, step=1)
t.tail = 5
