"""After You. A busy sidewalk by day. Somebody comes from below (a violin, low), somebody from above (a clarinet, high), each with the same little gait: a step, a quick step,
and they stand. One goes up, the other down. In the middle they meet (bar 28): both step left, both step right, and both wait for the other. Then they are past each other, the violin
high and the clarinet low, in another key, and the two tunes that were alone until now turn out to fit together. At the end each goes on, and looks back once."""
from studio import *

t = Track("After You", bpm=88, key="C major", seed=88, loud=-19.5, swing=0.3, where="busy home:.3 river:.3", hour="day gold:.6 dawn:.4", sky="clear cloud", doing="walk ride:.6 game:.4", early=True, line="Both step left. Both step right")
t.quality = 6
t.breathe(8, 0.02)
t.tempo((0, 86), (4, 88), (26, 88), (29, 76), (35, 72), (36, 88), (52, 88), (62, 70))

FAR = "| Cmaj9 | Em7 | Am9 | . | Fmaj9 | C/E | Dm9 | G9sus4 |"
t.section("the street", 0)
t.chords("| Cmaj9 | . | Am9 | . |")
t.section("from below", 4)
t.chords(FAR)
t.section("from above", 12)
t.chords(FAR)
t.section("closer", 20)
t.chords("| Fmaj9 | Em7 | Dm9 | C/E | Fmaj9 | G9sus4 | Am9 | G9sus4 |")
t.section("after you", 28)
t.chords("| Fmaj9 | . | Gm9 | . | Ebmaj9 | . | F9sus4 | . |")
t.section("past", 36)
t.into("Bb major", 32, 52)
t.chords("| Bbmaj9 | Dm7 | Gm9 | . | Ebmaj9 | Bb/D | Cm9 | F9sus4 | Bbmaj9 | Dm7 | Gm9 | . | Ebmaj9 | Bb/D | Cm9 | F9sus4 |")
t.section("each goes on", 52)
t.chords("| Ebmaj9 | . | Dm7 | . | Cm9 | . | Fmaj9 | . | Fmaj9 | . |")

# The one from below: a step, a quick step, and stands. Every second bar it only stands, and there the other one has room.
UP = line("g3:1 a3:.5 d4:2.5 | b3:3 -:1 | g3:1 a3:.5 e4:2.5 | e4:3 -:1 | a3:1 c4:.5 g4:2.5 | e4:3 -:1 | f4:1 e4:.5 c4:2.5 | d4:3 -:1")
DOWN = line("-:4 | a5:1 g5:.5 d5:2.5 | -:4 | g5:1 e5:.5 b4:2.5 | -:4 | a5:1 g5:.5 c5:2.5 | -:4 | f5:1 c5:.5 a4:2.5")
v = t.part("violin", level=0, room=-12, hall=-9, pan=-0.22, mute=0.5, press=0.3)
c = t.part("clarinet", level=0, room=-12, hall=-9, pan=0.22)
v.play(4, UP, v=(.44, .56, .48))
c.play(12, DOWN, v=(.44, .54, .46))
# Closer: first a bar each, then half a bar each.
v.play(20, "a3:1 c4:.5 g4:2.5 | -:4 | c4:1 d4:.5 a4:2.5 | -:4 | f4:1 g4:.5 e4:.5 -:2 | f4:1 g4:.5 d4:.5 -:2 | e4:1 g4:.5 a4:2.5 | -:4", v=(.46, .62))
c.play(21, "g5:1 e5:.5 b4:2.5 | -:4 | e5:1 d5:.5 g4:2.5 | -:2 c5:1 a4:.5 g4:.5 | -:2 c5:1 a4:.5 g4:.5 | -:4 | -:1.5 g4:.5 a4:2", v=(.46, .6))
# Both to the left, both to the right, and again. Then nobody, then both at once: go ahead. Then a laugh.
v.play(28, "-:1 a4:.5 c5:2.5 | -:1 c5:.5 a4:2.5 | -:1 bb4:.5 d5:2.5 | -:1 d5:.5 bb4:2.5 | -:4 | -:1 g4:.5 bb4 d5:2 | c5:.5 bb4 c5 g4 -:2 | -:4", v=(.5, .6, .5))
c.play(28, "-:1 f4:.5 a4:2.5 | -:1 a4:.5 f4:2.5 | -:1 g4:.5 bb4:2.5 | -:1 bb4:.5 g4:2.5 | -:4 | -:1 eb4:.5 g4 bb4:2 | a4:.5 g4 a4 eb4 -:2 | -:4", v=(.5, .6, .5))
# Past: the violin has gone up to where it is light, the clarinet down, and both say what they said before.
v.play(36, UP, up=10, v=(.5, .64, .54)).play(44, UP, up=10, v=(.56, .7, .5))
c.play(36, DOWN, up=-14, v=(.52, .62, .54)).play(44, DOWN, up=-14, v=(.56, .66, .46))
v.play(52, "-:4 | bb4:1 c5:.5 f5:2.5 | -:4 | -:4 | -:4 | g4:1 bb4:.5 d5:2.5 | -:4 | -:4 | g4:1 a4:.5 e5:2.5", v=(.46, .36))
c.play(54, "-:4 | f4:1 d4:.5 a3:2.5 | -:4 | -:4 | -:4 | a4:1 g4:.5 c4:2.5", v=(.44, .34))

# Everybody else on the sidewalk: five steps round and round over bars of four, below both.
g = t.part("guitar", level=-8, mute=0.75, room=-12, hall=-16, pan=-0.35, spread=0.2, echo=-16)
FIVE = "0 - 2 1 - 3 - 1 2 -"
g.arp(0, 4, FIVE, 0.5, 4, 48, 63, v=(.36, .46))
g.arp(4, 12, "0 - 2 - 1 - - 2 - -", 0.5, 4, 67, 81, v=.36)  # while the violin is low they walk above it
g.arp(12, 20, FIVE, 0.5, 4, 52, 67, v=.46).arp(20, 28, "0 - 2 - - 1 - - 2 -", 0.5, 3, 52, 65, v=(.44, .36))
g.arp(36, 52, FIVE, 0.5, 4, 51, 66, v=(.44, .5, .44)).arp(52, 60, "0 - 2 - - 1 - - 2 -", 0.5, 4, 53, 67, v=(.42, .28))

g.rest(39, 40).rest(47, 48)  # the clarinet stands on the ninth, a half step under them

k = t.part("keys", "rhodes", level=-7, room=-14, hall=-12, bark=0.6, fx=[tremolo(3.4, 0.16), chorus(0.2)])
k.comp(0, 4, ((0, 3.2, 1),), 3, 64, 76, v=.40, roll=.03)
k.rest(3, 4).comp(4, 12, ((1.5, 2.2, 1),), 3, 69, 84, v=.38, roll=.02)
k.comp(12, 20, ((0, 1.6, 1), (2.5, 1.2, .7)), 4, 52, 67, v=.42, roll=.012)
k.comp(20, 28, ((0, 3.4, 1),), 3, 52, 64, v=.42, roll=.02)
k.comp(36, 44, ((1.5, 2.2, 1),), 2, 79, 91, v=.34, roll=.02).comp(44, 52, ((0, 1.6, 1), (2.5, 1.2, .7)), 2, 79, 91, v=.38, roll=.012)
k.rest(42, 43).rest(50, 51)  # there the violin passes a half step below them
k.comp(52, 62, ((0, 3.4, 1),), 4, 55, 72, v=.40, roll=.035)

b = t.part("upright", level=-4, room=-15, spread=0)
b.roots(4, 12, 28, v=.48, rhythm=((0, 2.6, 1), (3, .8, .65)))


def stroll(a, z, v):
    """Root, fifth, and a step before the next bar. Where the third is in the bass the root takes the place of the fifth."""
    for i in range(a, z):
        c = t.chord_at(i * 4)
        b.roots(i, i + 1, 28, v=v, rhythm=((0, 1.8, 1), (2, 1.3, .8, 7 if c.bass == c.root else 8), (3.5, .45, .6)))


stroll(12, 20, .54), b.roots(20, 28, 28, v=.5, rhythm=((0, 2.6, 1), (3, .8, .65)))
stroll(36, 52, .58), b.roots(52, 60, 28, v=.44, rhythm=((0, 3, 1),))
# Nobody moves while the two of them are at it: only air under them.
p = t.part("pad", level=-9, top=1200, a=1.0, d=1.8, hall=-8, spread=0.4)
p.play(28, "f2+c3+g3:8 g2+d3+f3:8 eb2+bb2+f3+g3:8 f2+c3+g3+bb3:8", v=(.42, .5)).hold(56, 62, 3, 52, 66, v=(.4, .3))
s = t.part("steps", "brush", level=-14, room=-12, pan=0.15)
s.beat(12, 28, "x.o.x.oo", v=.42, step=.5).beat(36, 52, "x.o.x.oo", v=.5, step=.5).beat(52, 58, "x...o...", v=.36, step=.5)
t.tail = 6
