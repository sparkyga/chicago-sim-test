"""No Wake. A small boat at five knots, in six. At anchor the bass never leaves its B flat and the kalimba rocks above it. Then (bar 12) the boat is under way:
the bass goes down step by step and a flute rides one wave after another, up a fifth, up a little more, and back. In the end it lies at anchor again."""
from studio import *

t = Track("No Wake", bpm=156, meter=6, key="Bb major", seed=12, where="water lake:.5 river:.6", hour="", sky="clear cloud fog:.5", doing="ride walk:.7 fish game:.4", line="Five knots, and nobody minds")
t.breathe(4, 0.05)
t.tempo((0, 146), (12, 154), (44, 156), (58, 142), (64, 118))

t.section("anchor", 0)
t.chords("| Bb69 | . | Eb69/Bb | . | Bb69 | . | Eb69/Bb | . | Bb69 | . | F9sus4/Bb | . |")
WAY = "| Ebmaj9 | . | Dm7 | . | Cm9 | . | Bbmaj9 | . | Abmaj9 | . | Ebmaj9/G | . | Cm11 | . | F9sus4 | . |"
t.section("under way", 12)
t.chords(WAY)
t.section("open water", 28)
t.chords(WAY)
t.section("anchor", 44)
t.chords("| Ebmaj9 | . | Cm9 | . | F9sus4/Bb | . | Eb69/Bb | . |")
t.chords("| Bb69 | . | Eb69/Bb | . | Bb69 | . | Eb69/Bb | . | Bb69 | . | . | . |")
t.into("Eb major", 20, 22), t.into("Eb major", 36, 38)

k = t.part("kalimba", level=-3, room=-12, hall=-8, pan=-0.2, spread=0.35, pedal=1.6)
k.arp(0, 12, "0 1 2 3 2 1", 1, 4, 65, 84, v=(.34, .44))
k.arp(12, 20, "0 2 1 - 2 1", 1, 4, 74, 91, v=(.40, .46)).arp(20, 28, "0 2 1 3 2 1", 1, 4, 55, 72, v=(.50, .46))  # above the flute, then below it
k.arp(28, 36, "0 1 3 - - -", 1, 4, 65, 84, v=.46).arp(36, 44, "0 1 3 2 - 1", 1, 4, 55, 72, v=(.52, .46))  # leaves the second half of the bar to the flute, then joins in
k.arp(44, 58, "0 1 2 3 2 1", 1, 4, 65, 84, v=(.42, .3))
k.arp(58, 63, "0 1 2 - - -", 1, 4, 65, 84, v=(.3, .24))
m = t.part("marimba", level=-5, room=-14, hall=-12, pan=0.15)
m.comp(4, 58, ((0, 3, 1), (3, 2, .66)), 2, 50, 64, v=.42).rest(20, 28).rest(36, 44)  # not while the kalimba is down here too

FL = "g4:2 d5:1 f5:3 | d5:3 -:3 | f4:2 c5:1 d5:3 | c5:3 -:3 | eb4:2 bb4:1 c5:3 | bb4:3 -:3 | d4:2 a4:1 c5:3 | a4:3 -:3 | c5:2 g5:1 bb5:3 | g5:3 -:3 | bb4:2 d5:1 f5:3 | g5:3 -:3 | eb5:2 f5:1 bb5:3 | g5:2 f5:1 eb5:3 | c5:6 | -:6"
f = t.part("flute", level=0, room=-14, hall=-5, sky=-14, pan=0.12)
f.play(12, FL, v=(.42, .5, .58, .46))
f.play(28, "-:3 bb4:1 c5 f5 | g5:4 f5:1 d5 | -:3 a4:1 c5 d5 | f5:4 d5:1 c5 | -:3 g4:1 bb4 c5 | eb5:4 d5:1 bb4 | -:3 f4:1 g4 c5 | d5:5 -:1 | c5:2 eb5:1 bb5:3 | c6:3 bb5:2 -:1 | g5:2 bb5:1 d6:3 | bb5:3 -:3 | eb5:2 g5:1 bb5:3 | f5:3 eb5:3 | c5:6 | f5:3 -:3", v=(.46, .58, .68, .5))
f.play(46, "eb4:2 bb4:1 c5:3 | bb4:3 -:3 | c4:2 g4:1 bb4:3 | g4:3 -:3 | -:6 | -:6 | -:6 | f4:2 c5:1 d5:3 | bb4:3 -:3", v=(.44, .34))

s = t.part("saws", level=-9, cut=700, opens=2.0, a=1.6, d=2.2, hall=-8, spread=0.3, fx=[chorus(0.5)])
# Two voices in sixths that rock at anchor, and lie under the flute on the way.
UNDER = line("g3+bb3:12 f3+c4 g3+bb3 f3+c4 eb3+c4 f3+bb3 eb3+bb3 g3+bb3", meter=6)
s.play(4, "f3+d4:12 g3+eb4 f3+d4 g3+eb4", v=(.4, .46)).play(12, UNDER, v=(.46, .56)).play(28, UNDER, v=(.52, .6))
s.play(44, "g3+bb3:24 g3+eb4:24 f3+d4:12 g3+eb4 f3+d4 g3+eb4 f3+d4:24", v=(.5, .32))
s.ride(*[(b, g) for i in range(0, 64, 4) for b, g in ((i, -6), (i + 2, 0))], (64, -8))  # a swell every four bars
b = t.part("sub", level=-6, warm=0.4, a=0.25, d=0.9)
b.roots(0, 64, 33, v=.5, long=.94)
g = t.part("glass", level=-13, rub=0.06, hall=-5, sky=-9, pan=0.3)
g.drops(4, 12, each=8, lo=81, hi=93, v=.3, long=8, grid=1).drops(30, 44, each=9, lo=82, hi=94, v=.32, long=8, grid=1, seed=2).drops(52, 62, each=9, lo=81, hi=93, v=.26, long=8, grid=1)
t.tail = 7
