"""Late Train. The last car of an L train, after midnight. A muted guitar counts windows in sevens while the wheels count in fours. Somebody far below plays a
trumpet: a call that falls, the same call lower, and an answer that climbs in the same rhythm, over a cello that goes down in half steps. On the bridge (bar 28) the wheels go quiet and the electric piano remembers it.
At the last stop only the first note of the call is left."""
from studio import *

t = Track("Late Train", bpm=78, key="E dorian", seed=78, where="rail busy:.5 river:.5 home:.4", hour="night late", doing="ride walk", line="Last car, after midnight")
t.tempo((0, 78), (54, 78), (60, 56))

ROUND = "| Em9 | . | A13 | . | Cmaj9 | . | Bm7 | Bm11 |", "| Em9 | . | A13 | . | Am9 | . | Cmaj9 | D9sus4 |"
t.section("windows", 0)
t.chords("| Em9 | . | . | . |"), t.chords(ROUND[0]), t.chords(ROUND[1])
t.section("trumpet", 20)
t.chords(ROUND[1].replace("Cmaj9", "G6"))  # bass and cello go down in tenths
t.section("bridge", 28)
t.chords("| Cmaj9 | . | Bm11 | . | Am9 | . | D9sus4 | . |")
t.section("windows", 36)
t.chords(ROUND[0])
t.section("trumpet", 44)
t.chords(ROUND[1].replace("Cmaj9", "G6"))
t.section("last stop", 52)
t.chords("| Em9 | . | A13 | . | Em9 | . | . | . | . |")

j = t.part("joint", level=-11, room=-14)
j.beat(2, 28, "o.x...o.x....... o.x...o.o.......", v=.7)
j.beat(28, 36, "................ o.o.............", v=.4)
j.beat(36, 57, "o.x...o.x....... o.x...o.o.......", v=.7)
j.beat(57, 59, "o.x...o.x.......", v=.45)
tk = t.part("hat", level=-21, length=0.02, dark=0.6, pan=0.3, room=-12)
tk.beat(12, 28, "..o...o...o..oo. ..o...o...o...x.", v=.5)
tk.beat(40, 54, "..o...o...o..oo. ..o...o...o...x.", v=.5)

g = t.part("guitar", level=-2, mute=0.72, echo=-7, hall=-14, pan=-0.18, spread=0.1, fx=[tone(("bell", 2900, -5, 0.8))])
g.arp(0, 4, "0 2 1 3 - 2 1", 0.5, 4, 55, 74, v=(.34, .46))
g.arp(4, 20, "0 2 1 3 - 2 1", 0.5, 4, 55, 74, v=(.46, .58, .54))
g.arp(20, 28, "0 - 1 - 2 - 1", 0.5, 4, 52, 69, v=.42)
g.arp(36, 44, "0 2 1 3 - 2 1+ 3 1", 0.5, 4, 55, 74, v=(.44, .6))
g.arp(44, 52, "0 - 1 2 - 1 -", 0.5, 4, 52, 69, v=.46)
g.arp(52, 57, "0 2 1 3 - 2 1", 0.5, 4, 55, 74, v=(.46, .26))

b = t.part("sub", level=-5, warm=0.32, a=0.05)
walk = ((0, 2.4, 1), (2.75, 1.0, .7), (6.5, .5, .5), (7, .9, .6))
b.roots(4, 28, 31, .6, rhythm=walk, every=2)
b.roots(28, 36, 31, .45)
b.ride((0, 0), (27.8, 0), (28, -6), (35.8, -6), (36, 0))
b.roots(36, 56, 31, .6, rhythm=walk, every=2)

k = t.part("rhodes", level=-5, fx=[tremolo(3.4, 0.22), chorus(0.3)], hall=-9, bark=0.7)
k.comp(12, 20, ((0.5, 3.0, 1), (4.5, 1.2, .7), (6.0, 1.8, .85)), 3, 52, 69, v=.44, every=2)
k.play(10, "-:2 f#5:1 e5:.5 d5 | b4:3 -:1", v=(.34, .4))  # it knows the call already
k.comp(20, 28, ((0.5, 5.0, 1), (6.0, 1.8, .7)), 3, 52, 67, v=.40, every=2)
k.hold(28, 36, 3, 52, 64, v=(.42, .38))
k.play(28, "e5:3 d5:1 | b4:3 -:1 | d5:3 b4:1 | a4:3 -:1 | c5:3 b4:1 | g4:3 -:1 | a4:2 c5:1 e5 | d5:3 -:1", v=(.5, .56, .5))
k.comp(36, 44, ((0.5, 3.0, 1), (4.5, 1.2, .7), (6.0, 1.8, .85)), 3, 52, 69, v=.46, every=2)
k.comp(44, 52, ((0.5, 5.0, 1), (6.0, 1.8, .7)), 3, 52, 67, v=.42, every=2)
k.hold(52, 61, 4, 52, 71, v=(.42, .24), over=.2)

call = line("-:1 f#5:2 e5:.5 d5 | b4:3 -:1 | -:1 c#5:2 b4:.5 a4 | f#4:3 -:1")
h = t.part("trumpet", level=-2, far=1.0, hall=-2, sky=-10, pan=0.25, fx=[tone(("high", 1900, -7, 0.6))])
h.play(20, call, v=(.46, .5)).play(24, "-:1 g4:2 a4:.5 b4 | e5:3 -:1 | d5:1.5 e5:.5 b4:2 | a4:3 -:1", v=(.42, .6, .42))
h.play(44, call.cut(0, 8), v=(.5, .54)).play(46, "-:.5 e5 c#5:1.5 b4:.5 a4 c#5 | f#5:3 -:1 | -:1 b4:2 c5:.5 e5 | g5:3 -:1 | d5:1.5 e5:.5 b4:2 | a4:3 -:1", v=(.54, .64, .42))
h.play(54, "-:1 f#5:6", v=.36)

# Under the trumpet a cello walks down in half steps, D C# C B A: the sevenths and thirds of the chords.
c = t.part("cello", level=-6, mute=0.7, hall=-8, pan=-0.1)
c.play(20, "d3:8 c#3:8 c3:8 b2:4 a2:4", v=(.45, .55))
c.play(36, "d3:8 c#3:8 e3:8 d3:4 b2:4 d3:8 c#3:8 c3:8 b2:4 a2:4 b2:8", v=(.42, .62, .4))
a = t.part("pad", level=-11, top=1300, a=2.0, d=3.0, hall=-6, spread=0.5)
a.play(28, "e4+g4:8 e4+a4:8 e4+g4:16", v=.5)
a.play(52, "b4+d5:8 b4+c#5:8 b4+d5:12", v=(.5, .3))
f = t.part("train", level=-20)
f.bed(0, 12, (0.5, 8))
t.tail = 7
