"""Window Fan. Ninety-six degrees, and what one hears of the street comes through a fan. Somebody switches it on, and everything begins to turn: a guitar that is picked,
a reed piano. On this side of it sits somebody with a bottleneck on the strings and a figure of three notes, up a step and down a fourth, mostly too lazy for more.
Under it the chords melt: G sharp minor, G, F sharp, while two notes stay where they are. An ice cream truck comes (bar 16), and the fan is turned down to hear it. It stops in
the middle of its tune, because somebody is buying, goes on where it stopped, and is gone. Then the bottleneck has that tune, six times as slow, and it turns out to be a
sad one. The second time somebody switches the fan off before the last note."""
from studio import *

t = Track("Window Fan", bpm=52, key="B major", meter=3, seed=96, where="home busy park:.5 lake:.4", sky="heat", line="It moves the heat from one side of the room to the other")
t.tempo((0, 52), (28, 52), (44, 51), (52, 50), (61, 44))

t.section("fan", 0)
t.chords("| Bmaj9 | . | Em69 | . | Bmaj9 | . | Em69 | . | G#m9 | . | Gmaj9 | . | F#9sus4 | . | . | . |")
t.section("truck", 16)
t.chords("| Bmaj9 | . | . | . | . | . | . | . | . | . | . | . |")
t.section("in the fingers", 28)
t.chords("| Bmaj9 | . | Emaj9 | Em69 | D#m7 | C#m9 | Gmaj9 | F#9sus4 | Bmaj9/D# | . | Emaj9 | . | G#m9 | D#m7 | Gmaj9 | F#9sus4 |")
t.section("fan", 44)
t.chords("| Bmaj9 | . | Em69 | . | G#m9 | . | Gmaj9 | . |")
t.section("off", 52)
t.chords("| Bmaj9/D# | . | Emaj9 | Em69 | G#m9 | D#m7 | . | . | . |")

# On, turned down for the truck, up again, off.
BLADES = leslie(speed=((0, 0.5), (0.4, 0.7), (1.6, 2.7), (16.8, 2.7), (18, 1.0), (26, 1.0), (27.5, 2.7), (55.5, 2.7), (58, 1.2), (60.5, 0.2)), drive=0.2)
SWAY = tape(wow=0.8, flutter=0.4, drive=0.3, age=0.2)
s = t.part("slide", level=-1, room=-14, hall=-10, late=14, pan=-0.06)
w = t.part("wurli", level=-6, room=-14, hall=-13, late=10, fx=[SWAY, BLADES])
g = t.part("guitar", "nylon", level=-5, room=-12, hall=-14, pan=0.12, spread=0.1, late=6, fx=[BLADES])
# Every chord twice: three notes for the reed piano, four strings for the guitar.
HANDS = {"C": ("d#3 f#3 c#4", "f#4 a#4 c#5 f#5"), "f": ("e3 g3 c#4", "g4 b4 c#5 e5"), "a": ("b2 f#3 a#3", "d#4 f#4 a#4 d#5"), "A": ("b2 f#3 a3", "d4 f#4 a4 d5"), "G": ("b2 e3 g#3", "c#4 g#4 b4 c#5"),
         "F": ("g#3 b3 d#4", "d#4 f#4 g#4 d#5"), "e": ("d#3 f#3 a#3", "c#4 f#4 a#4 c#5"), "d": ("e3 g#3 b3", "b3 d#4 g#4 b4"), "E": ("d#3 f#3 c#4", "c#4 f#4 a#4 c#5")}
GO, BACK = ((0, 0, 1), (2 / 3, 1, .7), (1, 2, .85), (2, 3, .9), (8 / 3, 2, .6)), ((0, 1, .8), (1, 2, .7), (5 / 3, 1, .6))
SLOW, ONE = ((0, 0, 1), (1, 2, .75), (5 / 3, 3, .8)), ((0, 1, .8), (2, 0, .55))


def pick(bar, what, how, v=.42):
    """The guitar: (beat, string, how hard)."""
    for beat, i, h in how:
        g.note(bar, HANDS[what][1].split()[i], 2.4, v * h, beat)


def sway(bar, what, v=.42, again=True):
    """A chord for two bars, and once more, softer, when the swing comes back."""
    w.chord(bar, HANDS[what][0], 4.2 if again else 6.3, v, .045)
    if again:
        w.chord(bar + 1, HANDS[what][0], 1.1, v * .72, .02, 5 / 3)


for i, what in enumerate("CfCfaAGG"):
    sway(2 * i, what, .40 + .01 * i, i not in (0, 7))
    if i not in (4, 5, 6):  # while the chords melt it only listens
        pick(2 * i, what, GO, .41), pick(2 * i + 1, what, BACK if i != 3 else ONE, .41)
s.play(0, "-:5/3 f#4:1/3 g#4:1 | d#4:2 -:1 | -:5/3 f#4:1/3 g4:1 | c#4:2 -:1", v=.46)
s.play(4, "-:5/3 f#4:1/3 g#4:1 | d#4:5/3 c#4:1/3 b3:1 | -:5/3 f#4:1/3 g4:1 | e4:5/3 -:4/3", v=.48)
s.play(8, "-:5/3 f#4:1/3 g#4:1 | d#4:2/3 f#4:1/3 a#4:2 | -:5/3 f#4:1/3 g4:1 | d4:2 -:1 | -:5/3 f#4:1/3 g#4:1 | c#4:3", v=(.5, .56, .48))

# The truck, somewhere to the right. It comes nearer, stops after five of the eight bars, goes on from there, and is gone. The guitar gives up while it is near.
song = line("c#5:.25 f#5 a#5:.5 | d#5:.25 f#5 g#5:.5 | f5:.25 g#5 d#5 b4 | c#5:1 | c#5:.25 f#5 a#5:.5 | d#5:.25 f#5 b5:.5 | a#5:.25 g#5 f5 g#5 | f#5:1", meter=1).slow(.94)
low = line("f#4:.5 c#4 | b3 d#4 | c#4 g#4 | f#4 c#4 | f#4 c#4 | b3 d#4 | c#4 g#4 | f#4:1", meter=1).slow(.94)
m = t.part("truck", "musicbox", level=-6, low=420, high=6000, hall=-5, room=-10, pan=0.45, loose=3, fx=[tape(wow=0.9, flutter=0.6, drive=0.3, age=0.4), BLADES])
STOP, ROUND = 5 * .94, song.long / 3
for l, v in ((song, .6), (low, .4)):
    m.play(16.2, l, v=v).play(16.2 + ROUND, l.cut(0, STOP), v=v).play(22.4, l.cut(STOP, song.long), v=v).play(22.4 + (song.long - STOP) / 3, l, v=v)
m.ride((16, -24), (18.5, -8), (20, 0), (23, 0), (26.4, -22))
for bar in range(16, 28, 2):
    sway(bar, "C", .35)
pick(16, "C", GO, .38), pick(17, "C", BACK, .36), pick(18, "C", SLOW, .32), pick(26, "C", GO, .36), pick(27, "C", ONE, .34)
s.play(20, "-:5/3 f#4:1/3 g#4:1 | d#4:3", v=.40)

# The same tune in the key of the porch: a quarter note of the truck is now a whole bar.
s.play(28, "f#4:1.5 b4 | d#5:2 -:1 | g#4:1.5 b4 | c#5:2 -:1 | a#4:1.5 c#5 | g#4:1.5 e4 | f#4:3 | -:3", v=(.48, .56, .44))
s.play(36, "f#4:1.5 b4 | d#5:2 -:1 | g#4:1.5 b4 | e5:2 -:1 | d#5:1.5 c#5 | a#4:1.5 c#5 | b4:4 -:2", v=(.50, .62, .44))
for bar, what, bars, how in ((28, "C", 1, None), (29, "C", 1, ONE), (30, "F", 1, None), (31, "f", 1, ONE), (32, "e", 1, SLOW), (33, "d", 1, ONE), (34, "A", 1, SLOW), (35, "G", 1, GO), (36, "E", 2, GO), (38, "F", 2, GO), (40, "a", 1, SLOW), (41, "e", 1, SLOW), (42, "A", 1, SLOW), (43, "G", 1, BACK)):
    w.chord(bar, HANDS[what][0], 3 * bars, .42, .05)
    if how:
        pick(bar, what, how, .40), bars == 2 and pick(bar + 1, what, BACK, .38)
for i, what in enumerate("CfaA"):
    sway(44 + 2 * i, what, .42)
    pick(44 + 2 * i, what, GO if i != 2 else SLOW, .40), pick(45 + 2 * i, what, BACK, .38)
s.play(44, "-:5/3 f#4:1/3 g#4:1 | d#4:2 -:1 | -:3 | -:3 | -:5/3 f#4:1/3 g#4:1 | d#4:2/3 g#4:1/3 a#4:2 | -:5/3 a4:1/3 g4:1 | d4:2 -:1", v=(.46, .5, .44))
s.play(52, "f#4:1.5 b4 | d#5:2 -:1 | g#4:1.5 b4 | e5:3 | d#5:1.5 c#5 | a#4:1.5 c#5:4.5", v=(.46, .5, .36))
for bar, what, long, v in ((52, "E", 6, .40), (54, "F", 3, .40), (55, "f", 3, .40), (56, "a", 3, .38), (57, "e", 3.4, .36), (58, "e", 3.4, .32), (59, "e", 6, .28)):
    w.chord(bar, HANDS[what][0], long, v, .05)
pick(52, "E", GO, .36), pick(53, "E", ONE, .34), pick(54, "F", SLOW, .34)

v = t.part("vibes", level=-7, motor=2.7, hall=-7, room=-16, pan=-0.22, fx=[SWAY])
v.play(9, "-:3 | -:2 a4:1 | -:3 | -:1 b4:2 | -:3 | g#4:1 c#5:2", v=(.42, .46))
v.play(29, "-:3 | -:3 | -:2 g4:1 | -:3 | -:2 d#4:1 | d4:3 | -:1 c#4 e4", v=(.38, .42))
v.play(39, "-:2 g#4:1 | -:3 | -:2 f#4:1 | -:1 f#4 a4", v=(.42, .46))
v.play(46, "-:1 b4 c#5 | e5:2 -:1 | -:3 | -:3 | -:2 d5:1 | a4:3", v=(.42, .36))

# One note stands above it all like the air over a hot street, and comes and goes.
h = t.part("haze", "strings", level=-13, a=3.5, d=3.5, players=5, mute=0.8, noise_=0.2, high=1250, spread=0, hall=-8, fx=[BLADES])
for bar, bars in ((7, 7), (17, 11), (34, 4), (45, 4), (52, 6)):
    h.note(bar, "f#5", 3 * bars, .4)

# The breath of the fan itself, once a bar, nearly nothing.
a = t.part("air", "brush", level=-21, long=1.5, spread=0, hall=-14, high=6500, fx=[BLADES])
a.beat(1, 57, "x..", v=.6, step=1)

b = t.part("upright", level=-4, room=-13, spread=0, late=14)
for bar, x, z in ((0, "b1", "f#1"), (2, "e1", "f#1"), (4, "b1", "f#1"), (6, "e1", "f#1"), (8, "g#1", "g#1"), (10, "g1", "g1"), (12, "f#1", None), (14, None, "a#1"), (16, "b1", None), (18, "b1", None), (20, "b1", None), (22, "b1", None), (24, "b1", None), (26, "b1", "f#1"),
                  (44, "b1", "f#1"), (46, "e1", "f#1"), (48, "g#1", "g#1"), (50, "g1", "g1")):
    if x:
        b.note(bar, x, 4.4 if 14 < bar < 27 else 3.6, .46 if 16 < bar < 27 else .56)
    if z:
        b.note(bar + 1, z, .9, .40, 2)
b.play(28, "b1:5 f#1:1 | e1:3 | e1:3 | d#2:3 | c#2:3 | g1:3 | f#1:2 a#1:1 | d#2:5 d#2:1 | e2:5 e2:1 | g#1:3 | d#2:3 | g1:3 | f#1:2 a#1:1", v=.52)
b.play(52, "d#2:5 d#2:1 | e2:3 | e2:3 | g#1:3 | d#2:3 | d#2:3 | d#2:5", v=(.5, .34))
t.tail = 9
