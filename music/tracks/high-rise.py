"""High Rise. The skyline over the dark lake. Every chord is a tower: a harp puts one fifth on the other, a window at a time, and the strings keep the lights
on. From the top a reed piano takes the elevator, down a fifth, up a fourth, one step down, and while the towers go up the tune sinks from floor to floor over sixteen bars. The four
towers stand a third apart, and C and G are lit in all of them. Then all of it once more with the strings singing (bar 16), and the lights go out from the top."""
from studio import *

t = Track("High Rise", bpm=54, key="C lydian", seed=41, where="lake park busy:.4 air:.7", hour="night late:.7", sky="clear cloud", doing="walk ride:.5 fish", line="Somebody is always still up")
t.breathe(4, 0.04)
t.tempo((0, 52), (8, 55), (16, 57), (30, 56), (40, 44))

FOUR = "| Cmaj9#11 | . | . | . | Abmaj9#11 | . | . | . | Fmaj9#11 | . | . | . | Dbmaj9#11 | . | . | . |"
t.section("towers", 0)
t.chords(FOUR)
t.section("all lit", 16)
t.chords(FOUR)
t.section("lights out", 32)
t.chords("| Cmaj9#11 | . | . | . | Abmaj9#11 | . | Cmaj9 | . | . |")
for a in (0, 16):
    t.into("Ab lydian", a + 4, a + 8), t.into("F lydian", a + 8, a + 12), t.into("Db lydian", a + 12, a + 16)
t.into("Ab lydian", 36, 38)

TOWERS = "c2 g2 d3 a3 e4 b4 f#5", "ab2 eb3 bb3 f4 c5 g5 d6", "f2 c3 g3 d4 a4 e5 b5", "db2 ab2 eb3 bb3 f4 c5 g5"
h = t.part("harp", level=-1, room=-15, hall=-7, pan=-0.12, spread=0.35, ring=1.2)
h.broken = True  # towers, no tune
t.allow(0, 41, "a ninth with its fifth in between is what a tower of fifths stands on", "low")
for i, tower in enumerate(TOWERS):
    n = tower.split()
    for j, m in enumerate(n):  # one window a beat, brighter towards the top
        h.note(4 * i, m, 6, .34 + .03 * j, beat=j)
        h.note(16 + 4 * i, m, 5, .38 + .03 * j, beat=j / 2)
    for j, k in enumerate((5, 4, 3, 5, 4, 2, 5, 3, 4, 1, 3, 2)):  # the second time it wanders on, floor by floor
        h.note(16 + 4 * i, n[k], 4, .34 - .008 * j, beat=5 + .75 * j)
for j, m in enumerate("c2 g2 d3 a3 e4 b4".split()):
    h.note(32, m, 6, .36, beat=j)
for j, m in enumerate("ab2 eb3 bb3 f4".split()):
    h.note(36, m, 6, .32, beat=j)
for j, m in enumerate("c2 g2 d3".split()):
    h.note(38, m, 9, .30 - .03 * j, beat=1.5 * j)

DOWN = line("f#5:2 b4:1 e5 | d5:3 -:1"), line("d5:2 g4:1 c5 | bb4:3 -:1"), line("b4:2 e4:1 a4 | g4:3 -:1"), line("g4:2 c4:1 f4 | eb4:3 -:1")
w = t.part("wurli", level=0, room=-13, hall=-8, pan=0.15, spread=0.1, fx=[tremolo(4.2, 0.2), chorus(0.25)])
for i, d in enumerate(DOWN):
    w.play(4 * i + 2, d, v=(.5, .44), long=1.15)
w.play(34, "f#5:2 b4:2 | -:4", v=.42).play(37, "d5:4", v=.32)

# The lights that stay on: the upper floors of each tower, low and soft the first time.
s = t.part("strings", level=-9, a=2.4, d=3.4, mute=0.6, hall=-4, spread=0.5)
s.play(1, "a3+e4:12 bb3+f4:4", v=(.3, .36)).play(5, "bb3+f4:12 g3+d4:4", v=(.34, .4)).play(9, "g3+d4:12 eb3+bb3:4", v=.38).play(13, "eb3+bb3:12", v=(.4, .36))
s.play(16, "a3+e4:16 bb3+f4 g3+d4 eb3+bb3", v=(.4, .5, .46)).play(32, "a3+e4:16 bb3+f4:8 a3+e4:12", v=(.4, .22))
s.play(20, "g5:48", v=(.3, .45, .3))  # one light that all of them share
# The second time the strings have the tune, longer and with a way back up.
v = t.part("violins", "strings", level=-2, a=0.35, d=0.9, players=9, mute=0.45, hall=-4, pan=-0.1, spread=0.2)
v.play(16, "-:4 | f#5:3 b4:1 | e5:2 d5:1 e5 | f#5:3 -:1 | -:4 | d5:3 g4:1 | c5:2 bb4:1 c5 | d5:3 -:1 | -:4 | b4:3 e4:1 | a4:2 g4:1 a4 | b4:3 -:1 | -:4 | g4:3 c4:1 | f4:2 eb4:1 f4 | g4:3 -:1", v=(.5, .62, .56, .44))
b = t.part("sub", level=-6, warm=0.45, a=0.5, d=1.6)
for a, m, long in ((0, "c2", 15), (4, "ab1", 15), (8, "f1", 15), (12, "db2", 15), (16, "c2", 15), (20, "ab1", 15), (24, "f1", 15), (28, "db2", 15), (32, "c2", 15), (36, "ab1", 7.5), (38, "c2", 9)):
    b.note(a, m, long, .5)
t.tail = 9
