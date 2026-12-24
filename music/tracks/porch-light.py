"""Porch Light. Two porches across a side street, after dinner. On the left an electric piano says something, on the right a guitar has the answer, and neither
interrupts. In the middle (bar 16) somebody walks by, from left to right, whistling both halves as one tune in a key of their own. Then the two of them try
it together, once. One light goes out, and the last question stays without an answer."""
from studio import *

t = Track("Porch Light", bpm=66, key="Eb major", seed=66, swing=0.3, where="home busy:.5 park:.4", hour="night late:.5", sky="clear cloud", doing="walk ride:.4 game:.4", early=True, line="Two porches, one tune")
t.breathe(4, 0.03)
t.tempo((0, 63), (8, 66), (32, 66), (40, 50))

ROUND = "| Ebmaj9 | Gm7/D | Cm7 | Bb9sus4 | Abmaj9 | Gm7 | Fm9 | Bb9sus4 |"
t.section("by turns", 0)
t.chords(ROUND + " x2")
t.section("somebody passes", 16)
t.chords("| Gbmaj9 | Bbm7/F | Ebm9 | Db9sus4 | Bmaj9 | Bbm7 | Abm9 | Bb9sus4 |")
t.into("Gb major", 16, 23)
t.section("together", 24)
t.chords(ROUND)
t.section("one light", 32)
t.chords("| Ebmaj9 | Gm7/D | Cm7 | . | Abmaj9 | . | . | . |")

ASK = line("bb4:1.5 g4:.5 ab4:1 bb4 | d5:3 -:1"), line("c5:1.5 ab4:.5 bb4:1 c5 | d5:1 bb4:2 -:1")
SAY = line("-:1 c5:1.5 bb4:.5 g4:1 | f4:3 -:1"), line("-:1 ab4:1.5 g4:.5 eb4:1 | f4:3 -:1")
k = t.part("left", "rhodes", level=0, pan=-0.28, spread=0.1, room=-10, hall=-10, bark=0.75, fx=[tremolo(3.2, 0.18, False)])
g = t.part("right", "guitar", level=0, pan=0.38, spread=0.1, room=-9, hall=-9, ring=1.2, fx=[tone(("bell", 2095, -8, 1.0)), chorus(0.2)])  # C5 and F5 share an overtone at 2095 Hz
k.play(0, ASK[0], v=.44).play(4, ASK[1], v=.48).play(8, ASK[0], v=.5).play(12, "c5:1.5 ab4:.5 bb4:1 eb5 | d5:1.5 bb4:.5 g4:1 -:1", v=.54)
g.play(2, SAY[0], v=.48).play(6, SAY[1], v=.46).play(10, "-:1 c5:1 d5:.5 eb5 bb4:1 | f5:3 -:1", v=.54).play(14, SAY[1], v=.46)
# Together: the right porch answers while the last note of the question still hangs there, and the left one says it after them, first a third higher, then in the same words.
k.play(24, ASK[0], v=.56).play(26, "-:1 eb5:1.5 d5:.5 bb4:1 | ab4:3 -:1", v=.48).play(28, "c5:1.5 ab4:.5 bb4:1 c5 | d5:3 -:1", v=.6).play(30, "-:1 c5:1.5 bb4:.5 g4:1 | ab4:3 -:1", v=.48)
g.play(25, SAY[0], v=.54).play(29, SAY[0], v=.54)
k.play(32, ASK[0], v=.44).play(36, "c5:1.5 ab4:.5 bb4:1 c5 | -:4", v=(.38, .3))
g.play(34, "-:1 c5:1.5 bb4:.5 g4:1 | g4:3 -:1", v=.38)

# Whoever plays has a few soft notes under the other hand, an octave below.
u = t.part("left hand", "rhodes", level=-8, pan=-0.24, spread=0.1, room=-10, hall=-10, bark=0.6, fx=[tremolo(3.2, 0.18, False)])
def under(bar, *chords, v=.4):
    for i, c in enumerate(chords):
        u.chord(bar + i, c, 2.2, v, .025).chord(bar + i, c, 1.2, .75 * v, .02, beat=2.5)
for a in (0, 8, 24, 32):
    under(a, "eb3 bb3 d4", "f3 bb3")
for a in (4, 12, 28):
    under(a, "eb3 c4", "f3 bb3 d4")
under(36, "eb3 c4", "eb3 c4", v=.3)
s = t.part("right hand", "guitar", level=-8, pan=0.34, spread=0.1, room=-9, hall=-9, ring=1.3, fx=[tone(("bell", 2150, -5, 0.7)), chorus(0.2)])
for a in (2, 6, 10, 14, 26, 30, 34):
    s.arp(a, a + 2, "- 0 1 2 - 1 2 -", 0.5, 3, 51, 63, v=.4)

w = t.part("whistle", "lead", level=-4, bright=0.12, warble=14, glide=0.05, room=-12, hall=-4, low=300, fx=[walks(16, 24)])
w.play(16, "db6:1.5 bb5:.5 cb6:1 db6 | f6:3 -:1 | -:1 eb6:1.5 db6:.5 bb5:1 | ab5:3 -:1 | eb6:1.5 cb6:.5 db6:1 eb6 | f6:1 db6:2 -:1 | -:1 cb6:1.5 bb5:.5 gb5:1 | ab5:3 -:1", v=(.4, .6, .4))
p = t.part("pad", level=-8, top=1000, a=1.8, d=3.0, hall=-6, spread=0.5)
p.play(16, "bb3+f4:4 ab3+db4:4 db4+gb4 cb4+eb4 bb3+eb4 ab3+db4 bb3+eb4 ab3+eb4", v=(.44, .56, .4))
p.play(32, "bb3+f4:8 bb3+eb4 bb3+eb4:16", v=(.3, .24))
b = t.part("upright", level=-4, room=-15)
b.roots(8, 16, 29, v=.5, rhythm=((0, 2.6, 1), (3, .9, .6)))
b.roots(16, 24, 29, v=.46, long=.9)
b.roots(24, 32, 29, v=.54, rhythm=((0, 1.8, 1), (2, .9, .6), (3, .9, .7)))
b.roots(32, 38, 29, v=.42, long=.9)
t.tail = 7
