"""Window Fan. Ninety-six degrees, and only the fan moves; everything one hears comes through its blades. Somebody on a porch picks a guitar as slowly as it goes.
A reed piano has a figure of three notes, up a step and down a fourth, and mostly is too lazy for more. Under it the chords melt: C, C flat, B flat, while two notes
stay where they are. Some streets away an ice cream truck goes by (bar 16), in a key and at a pace of its own, with a tune that has no idea how hot it is. When it is
gone the piano has that tune in its fingers, six times as slow, and it turns out to be a sad one. The second time somebody switches off the fan before the last note."""
from studio import *
from studio.dsp import curve, pan

t = Track("Window Fan", bpm=52, key="Eb major", meter=3, seed=96, where="home busy park:.5 lake:.4", sky="heat", line="It moves the heat from one side of the room to the other")
t.tempo((0, 52), (28, 52), (44, 51), (52, 50), (61, 44))

t.section("fan", 0)
t.chords("| Ebmaj9 | . | Abm69 | . | Ebmaj9 | . | Abm69 | . | Cm9 | . | Cbmaj9 | . | Bb9sus4 | . | . | . |")
t.section("truck", 16)
t.chords("| Ebmaj9 | . | . | . | . | . | . | . | . | . | . | . |")
t.section("in the fingers", 28)
t.chords("| Ebmaj9 | . | Abmaj9 | Abm69 | Gm7 | Fm9 | Cbmaj9 | Bb9sus4 | Ebmaj9/G | . | Abmaj9 | . | Cm9 | Gm7 | Cbmaj9 | Bb9sus4 |")
t.section("fan", 44)
t.chords("| Ebmaj9 | . | Abm69 | . | Cm9 | . | Cbmaj9 | . |")
t.section("off", 52)
t.chords("| Ebmaj9/G | . | Abmaj9 | Abm69 | Cm9 | Gm7 | . | . | . |")

BLADES = leslie(speed=((0, 2.7), (55.5, 2.7), (58, 1.2), (60.5, 0.2)), drive=0.2)
SWAY = tape(wow=0.8, flutter=0.4, drive=0.3, age=0.2)
w = t.part("wurli", level=0, room=-14, hall=-13, late=18, fx=[SWAY, BLADES])
l = t.part("left", "wurli", level=-6, room=-14, hall=-13, late=10, fx=[SWAY, BLADES])
g = t.part("guitar", "nylon", level=-4, room=-12, hall=-14, pan=0.2, spread=0.1, late=6, fx=[tone(("bell", 2800, -6, 1.5))])
# Every chord twice: three notes for the left hand, four strings for the guitar.
HANDS = {"E": ("g3 d4 f4", "bb4 d5 f5 bb5"), "a": ("ab3 b3 f4", "b4 eb5 f5 ab5"), "c": ("eb3 bb3 d4", "g4 bb4 d5 g5"), "C": ("eb3 bb3 db4", "gb4 bb4 db5 gb5"), "b": ("eb3 ab3 c4", "f4 c5 eb5 f5"),
         "A": ("g3 c4 eb4", "g4 bb4 c5 g5"), "G": ("g3 bb3 d4", "f4 bb4 d5 f5"), "f": ("ab3 c4 eb4", "eb4 g4 c5 eb5"), "e": ("g3 bb3 f4", "f4 bb4 d5 f5")}
GO, BACK = ((0, 0, 1), (2 / 3, 1, .7), (1, 2, .85), (2, 3, .9), (8 / 3, 2, .6)), ((0, 1, .8), (1, 2, .7), (5 / 3, 1, .6))
SLOW, ONE = ((0, 0, 1), (1, 2, .75), (5 / 3, 3, .8)), ((0, 1, .8), (2, 0, .55))


def pick(bar, what, how, v=.42):
    """The guitar: (beat, string, how hard)."""
    for beat, s, h in how:
        g.note(bar, HANDS[what][1].split()[s], 2.4, v * h, beat)


def sway(bar, what, v=.42, again=True):
    """A chord for two bars, and once more, softer, when the swing comes back."""
    l.chord(bar, HANDS[what][0], 4.2 if again else 6.3, v, .045)
    if again:
        l.chord(bar + 1, HANDS[what][0], 1.1, v * .72, .02, 5 / 3)


for i, what in enumerate("EaEacCbb"):
    sway(2 * i, what, .40 + .01 * i, i not in (0, 7))
    if i not in (4, 5, 6):  # while the chords melt it only listens
        pick(2 * i, what, GO, .41), pick(2 * i + 1, what, BACK if i != 3 else ONE, .41)
w.play(0, "-:5/3 bb4:1/3 c5:1 | g4:2 -:1 | -:5/3 bb4:1/3 cb5:1 | f4:2 -:1", v=.46)
w.play(4, "-:5/3 bb4:1/3 c5:1 | g4:5/3 f4:1/3 eb4:1 | -:5/3 bb4:1/3 cb5:1 | ab4:5/3 -:4/3", v=.48)
w.play(8, "-:5/3 bb4:1/3 c5:1 | g4:2/3 bb4:1/3 d5:2 | -:5/3 bb4:1/3 cb5:1 | gb4:2 -:1 | -:5/3 bb4:1/3 c5:1 | f4:3", v=(.5, .56, .48))

# The truck, four times round. It comes nearer, turns, and is gone. The guitar gives up while it is near.
song = line("f5:.25 bb5 d6:.5 | g5:.25 bb5 c6:.5 | a5:.25 f5 g5 eb5 | f5:1 | f5:.25 bb5 d6:.5 | g5:.25 bb5 eb6:.5 | d6:.25 c6 a5 c6 | bb5:1", meter=1).slow(.94)
low = line("bb4:.5 f4 | eb4 g4 | f4 c5 | bb4 f4 | bb4 f4 | eb4 g4 | f4 c5 | bb4:1", meter=1).slow(.94)
street = lambda x, p: pan(x, curve(x.shape[1], [(p.track.time(3 * b), v) for b, v in ((17, -.8), (26, .8))]))
m = t.part("truck", "musicbox", level=-6, low=420, high=6000, hall=-5, room=-10, loose=3, fx=[tape(wow=0.9, flutter=0.6, drive=0.3, age=0.4), BLADES, street])
for i in range(4):
    m.play(16.4 + i * song.long / 3, song, v=.6).play(16.4 + i * song.long / 3, low, v=.4)
m.ride((16, -26), (19, -12), (22, 0), (23.5, -1), (26.6, -20))
for bar in range(16, 28, 2):
    sway(bar, "E", .35)
pick(16, "E", GO, .38), pick(17, "E", BACK, .36), pick(18, "E", SLOW, .32), pick(25, "E", ONE, .32), pick(26, "E", GO, .36), pick(27, "E", ONE, .34)
w.play(20, "-:5/3 bb4:1/3 c5:1 | g4:3", v=.38)

# The same tune in the key of the porch: a quarter note of the truck is now a whole bar.
w.play(28, "bb4:1.5 eb5 | g5:3 | c5:1.5 eb5 | f5:3 | d5:1.5 bb4 | c5:1.5 ab4 | bb4:3 | -:3", v=(.48, .56, .44))
w.play(36, "bb4:1.5 eb5 | g5:3 | c5:1.5 eb5 | ab5:3 | g5:1.5 f5 | d5:1.5 f5 | eb5:4 -:2", v=(.50, .62, .44))
for bar, what, bars, how in ((28, "E", 2, None), (30, "A", 1, None), (31, "a", 1, None), (32, "G", 1, SLOW), (33, "f", 1, ONE), (34, "C", 1, SLOW), (35, "b", 1, GO), (36, "e", 2, GO), (38, "A", 2, GO), (40, "c", 1, SLOW), (41, "G", 1, SLOW), (42, "C", 1, SLOW), (43, "b", 1, BACK)):
    l.chord(bar, HANDS[what][0], 3 * bars, .42, .05)
    if how:
        pick(bar, what, how, .40), bars == 2 and pick(bar + 1, what, BACK, .38)
for i, what in enumerate("EacC"):
    sway(44 + 2 * i, what, .42)
    pick(44 + 2 * i, what, GO if i != 2 else SLOW, .40), pick(45 + 2 * i, what, BACK, .38)
w.play(44, "-:5/3 bb4:1/3 c5:1 | g4:2 -:1 | -:3 | -:3 | -:5/3 bb4:1/3 c5:1 | g4:2/3 c5:1/3 d5:2 | -:5/3 db5:1/3 cb5:1 | gb4:2 -:1", v=(.46, .5, .44))
w.play(52, "bb4:1.5 eb5 | g5:3 | c5:1.5 eb5 | ab5:3 | g5:1.5 f5 | d5:1.5 f5:4.5", v=(.46, .5, .36))
for bar, what, long, v in ((52, "e", 6, .40), (54, "A", 3, .40), (55, "a", 3, .40), (56, "c", 3, .38), (57, "G", 3.4, .36), (58, "G", 3.4, .32), (59, "G", 6, .28)):
    l.chord(bar, HANDS[what][0], long, v, .05)
pick(52, "e", GO, .36), pick(53, "e", ONE, .34), pick(54, "A", SLOW, .34)

v = t.part("vibes", level=-7, motor=2.7, hall=-7, room=-16, pan=-0.22, fx=[SWAY])
v.play(9, "-:3 | -:2 db5:1 | -:3 | -:1 eb5:2 | -:3 | c5:1 f5:2", v=(.42, .46))
v.play(29, "-:3 | -:3 | -:2 b4:1 | -:3 | -:2 g4:1 | gb4:3 | -:1 f4 ab4", v=(.38, .42))
v.play(39, "-:2 c5:1 | -:3 | -:2 bb4:1 | -:1 bb4 db5", v=(.42, .46))
v.play(46, "-:1 eb5 f5 | ab5:2 -:1 | -:3 | -:3 | -:2 gb5:1 | db5:3", v=(.42, .36))

# One note stands above it all like the air over a hot street, and comes and goes.
h = t.part("haze", "strings", level=-13, a=3.5, d=3.5, players=5, mute=0.8, noise_=0.2, high=1250, spread=0, hall=-8, fx=[BLADES])
for bar, bars in ((7, 7), (17, 9), (34, 4), (45, 4), (52, 6)):
    h.note(bar, "bb5", 3 * bars, .4)

# The breath of the fan itself, once a bar, nearly nothing.
a = t.part("air", "brush", level=-21, long=1.5, spread=0, hall=-14, high=6500, fx=[BLADES])
a.beat(0, 57, "x..", v=.6, step=1)

b = t.part("upright", level=-4, room=-13, spread=0, late=14)
for bar, a, z in ((0, "eb2", "bb1"), (2, "ab1", "bb1"), (4, "eb2", "bb1"), (6, "ab1", "bb1"), (8, "c2", "c2"), (10, "b1", "b1"), (12, "bb1", None), (14, None, "d2"), (16, "eb2", None), (18, "eb2", None), (20, "eb2", None), (22, "eb2", None), (24, "eb2", None), (26, "eb2", "bb1"),
                  (44, "eb2", "bb1"), (46, "ab1", "bb1"), (48, "c2", "c2"), (50, "b1", "b1")):
    if a:
        b.note(bar, a, 4.4 if 14 < bar < 27 else 3.6, .46 if 16 < bar < 27 else .56)
    if z:
        b.note(bar + 1, z, .9, .40, 2)
b.play(28, "eb2:5 bb1:1 | ab1:3 | ab1:3 | g1:3 | f1:3 | b1:3 | bb1:2 d2:1 | g2:5 g2:1 | ab2:5 ab2:1 | c2:3 | g1:3 | b1:3 | bb1:2 d2:1", v=.52)
b.play(52, "g1:5 g1:1 | ab1:3 | ab1:3 | c2:3 | g1:3 | g1:3 | g1:5", v=(.5, .34))
t.tail = 9
