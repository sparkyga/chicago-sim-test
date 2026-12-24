"""Window Fan. Ninety-six degrees, and only the fan moves; everything one hears comes through its blades. Somebody on a porch picks a guitar as slowly as it goes.
A reed piano has a figure of three notes, up a step and down a fourth, and mostly is too lazy for more. Under it the chords melt: C, C flat, B flat, while two notes
stay where they are, and one of them stands above it all like the air over a hot street. Some streets away an ice cream truck goes by (bar 28) with a tune that has no
idea how hot it is. When it is gone the piano has that tune in its fingers, six times as slow, and it turns out to be a sad one. Before the last note somebody
switches off the fan."""
from studio import *
from studio.dsp import curve, pan

t = Track("Window Fan", bpm=52, key="Eb major", meter=3, seed=96, where="home busy park:.5 lake:.4", sky="heat", line="It moves the heat from one side of the room to the other")
t.tempo((0, 52), (28, 52), (42, 51), (57, 46))

MELT = "| Cm9 | . | Cbmaj9 | . | Bb9sus4 | . "
t.section("fan", 0)
t.chords("| Ebmaj9 | . | Abm69 | . | Ebmaj9 | . | Abm69 | . " + MELT + "| . | . |")
t.section("lower", 16)
t.chords("| Ebmaj9 | . | Abm69 | . " + MELT + "| Ebmaj9 | . |")
t.section("truck", 28)
t.chords("| Ebmaj9 | . | . | . | . | . | . | . | . | . | . | . |")
t.section("in the fingers", 40)
t.chords("| Abmaj9 | . | Ebmaj9/G | Cm9 | Fm9 | Abm69 | Ebmaj9 | . | Abmaj9 | . | Ebmaj9/G | Gm7 | Cm9 | Abm69 | . | . | . |")

BLADES = leslie(speed=((0, 2.7), (54, 2.7), (56.5, 1.3), (58.5, 0.25)), drive=0.2)
SWAY = tape(wow=0.8, flutter=0.4, drive=0.3, age=0.35)
w = t.part("wurli", level=0, room=-14, hall=-13, late=18, fx=[SWAY, BLADES])
l = t.part("left", "wurli", level=-6, room=-14, hall=-13, late=10, fx=[SWAY, BLADES])
g = t.part("guitar", "nylon", level=-5, room=-12, hall=-14, pan=0.2, spread=0.1, late=6, fx=[tone(("bell", 2800, -6, 1.5))])
# Every chord twice: three notes for the left hand, four strings for the guitar.
HANDS = {"E": ("g3 d4 f4", "bb4 d5 f5 bb5"), "a": ("ab3 b3 f4", "b4 eb5 f5 ab5"), "c": ("eb3 bb3 d4", "g4 bb4 d5 g5"), "C": ("eb3 bb3 db4", "gb4 bb4 db5 gb5"), "b": ("eb3 ab3 c4", "f4 c5 eb5 f5"),
         "A": ("g3 c4 eb4", "eb5 g5 bb5 c6"), "G": ("g3 bb3 d4", "g4 bb4 d5 g5"), "f": ("ab3 c4 eb4", "c5 eb5 g5 c6"), "k": ("c3 g3 bb3", "g4 bb4 eb5 g5")}
GO, BACK = ((0, 0, 1), (2 / 3, 1, .7), (1, 2, .85), (2, 3, .9), (8 / 3, 2, .6)), ((0, 1, .8), (1, 2, .7), (5 / 3, 1, .6))


def pick(bar, what, how, v=.42):
    """The guitar: (beat, string, how hard)."""
    for beat, s, h in how:
        g.note(bar, HANDS[what][1].split()[s], 2.4, v * h, beat)


def sway(bar, what, v=.42, again=True, strings=.42):
    """A chord for two bars, and once more, softer, when the swing comes back."""
    l.chord(bar, HANDS[what][0], 4.2 if again else 6.3, v, .045)
    if again:
        l.chord(bar + 1, HANDS[what][0], 1.1, v * .72, .02, 5 / 3)
    if strings:
        pick(bar, what, GO, strings), pick(bar + 1, what, BACK, strings)


for i, what in enumerate("EaEacCbb"):
    sway(2 * i, what, .40 + .01 * i, i not in (0, 7), .40 + .01 * i)
w.play(0, "-:5/3 bb4:1/3 c5:1 | g4:2 -:1 | -:5/3 bb4:1/3 cb5:1 | f4:2 -:1", v=.46)
w.play(4, "-:5/3 bb4:1/3 c5:1 | g4:5/3 f4:1/3 eb4:1 | -:5/3 bb4:1/3 cb5:1 | ab4:5/3 -:4/3", v=.48)
w.play(8, "-:5/3 bb4:1/3 c5:1 | g4:2 -:1 | -:5/3 bb4:1/3 cb5:1 | gb4:2 -:1 | -:5/3 bb4:1/3 c5:1 | f4:3", v=(.5, .56, .48))
for i, what in enumerate("EacCbE"):
    sway(16 + 2 * i, what, .46, i != 5, .46)
w.play(16, "-:5/3 bb4:1/3 c5:1 | g4:2/3 bb4:1/3 d5:2 | -:5/3 db5:1/3 cb5:1 | ab4:2/3 f4:1/3 eb4:2", v=(.52, .58, .5))
w.play(20, "-:5/3 bb4:1/3 c5:1 | g4:2/3 c5:1/3 d5:2 | -:5/3 db5:1/3 cb5:1 | gb4:2 -:1 | -:5/3 bb4:1/3 c5:1 | f4:2 -:1 | -:2 bb4:1 | g4:3", v=(.56, .6, .42))

# The truck. Its tune is in its own time; it comes nearer, turns, and is gone. On the porch nobody stops for it.
song = line("c6:.5 g5:.25 ab5 | bb5:.5 eb5 | f5:.25 g5 ab5 f5 | g5:1 | c6:.5 g5:.25 ab5 | bb5:.5 d6 | c6:.25 bb5 ab5 f5 | eb5:1", meter=1)
low = line("eb4:.5 c4 | g4 eb4 | f4 d4 | eb4:1 | eb4:.5 c4 | g4 d4 | f4 d4 | eb4:1", meter=1)
street = lambda x, p: pan(x, curve(x.shape[1], [(p.track.time(3 * b), v) for b, v in ((29, -.8), (38, .8))]))
m = t.part("truck", "musicbox", level=-6, low=420, high=4200, hall=-5, room=-10, loose=3, fx=[tape(wow=0.9, flutter=0.6, drive=0.3, age=0.4), BLADES, street])
for i in range(4):
    m.play(28 + i * 8 / 3, song, v=.6).play(28 + i * 8 / 3, low, v=.4)
m.ride((28, -24), (31, -12), (34.5, 0), (36, -1), (39, -18))
for bar in range(28, 40, 2):
    sway(bar, "E", .34, False, .36 if bar < 38 else 0)
w.play(33, "-:5/3 bb4:1/3 c5:1 | g4:3", v=.40)

# The same tune: a quarter note of the truck is now a whole bar.
w.play(40, "c5:3 | g4:1.5 ab4 | bb4:3 | eb4:3 | f4:1.5 g4 | ab4:1.5 f4 | g4:3 | -:3", v=(.5, .56, .46))
w.play(48, "c5:3 | g4:1.5 ab4 | bb4:3 | d5:3 | c5:1.5 bb4 | ab4:1.5 f4:3", v=(.52, .58, .42))
for bar, what, bars in ((40, "A", 2), (42, "G", 1), (43, "k", 1), (44, "f", 1), (45, "a", 1), (46, "E", 2), (48, "A", 2), (50, "G", 1), (51, "G", 1), (52, "k", 1), (53, "a", 1)):
    l.chord(bar, HANDS[what][0], 8 if bar == 53 else 3 * bars, .42, .05)
    if bar > 41:
        pick(bar, what, GO, .40), bars == 2 and pick(bar + 1, what, BACK, .38)
pick(54, "a", BACK, .32)

v = t.part("vibes", level=-7, motor=2.7, hall=-7, room=-16, pan=-0.22, fx=[SWAY])
v.play(9, "-:2 d5:1 | -:3 | -:2 db5:1 | -:3 | -:1 eb5:2", v=.42)
v.play(17, "-:3 | -:3 | -:1 bb5:1 ab5 | -:3 | -:1 d5:1 g5 | -:3 | -:1 gb5:1 db5 | -:3 | -:1 eb5:1 ab5 | g5:3", v=(.42, .5, .4))
v.play(41, "-:3 | -:2 d5:1 | g5:3 | -:3 | -:2 f5:1 | d5:3 | c5:2 bb4:1", v=(.4, .46, .38))
v.play(49, "-:1 eb5:1 g5 | -:2 f5:1 | -:2 f5:1 | -:3 | -:2 eb5:1 | -:6", v=(.42, .34))

h = t.part("haze", "strings", level=-13, a=3.5, d=3.5, players=5, mute=0.8, noise_=0.2, high=1250, spread=0, hall=-8, fx=[BLADES])
for bar, bars in ((6, 10), (22, 18.5), (46, 8)):
    h.note(bar, "bb5", 3 * bars, .4)

b = t.part("upright", level=-4, room=-13, spread=0, late=14)
for bar, a, z in ((0, "eb2", "bb1"), (2, "ab1", "bb1"), (4, "eb2", "bb1"), (6, "ab1", "bb1"), (8, "c2", "c2"), (10, "b1", "b1"), (12, "bb1", None), (14, None, "d2"), (16, "eb2", "bb1"), (18, "ab1", "bb1"), (20, "c2", "c2"), (22, "b1", "b1"), (24, "bb1", "bb1"), (26, "eb2", None), (28, "eb2", None), (30, "eb2", None), (32, "eb2", None), (34, "eb2", None), (36, "eb2", None), (38, "eb2", "bb1")):
    if a:
        b.note(bar, a, 3.6, .46 if 26 < bar < 38 else .56)
    if z:
        b.note(bar + 1, z, .9, .40, 2)
b.play(40, "ab1:4 -:1 ab1:1 | g1:3 | c2:3 | f1:3 | ab1:2 bb1:1 | eb2:4 -:2 | ab1:4 -:1 ab1:1 | g1:3 | g1:3 | c2:3 | ab1:4", v=(.54, .4))
t.tail = 9
