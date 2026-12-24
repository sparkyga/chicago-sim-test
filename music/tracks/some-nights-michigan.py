"""Some Nights, Michigan. Sixty miles of lake, and when cold air lies under warm the lights of the other shore stand in the sky, upside down. So the tune of the left
hand has a mirror image: every step down is a step up, around the D in the middle, which is the water. It has to be this scale; dorian is the only one that is its own
mirror image. First there is only the shore. Then (bar 9) its image comes, one bar late and unsteady. Then (bar 18) both stand still, note against note. At the end only
the image is left, higher than it should be, until both sink into the one note between them. The bars mirror too: two, three, two."""
from studio import *

t = Track("Some Nights, Michigan", bpm=72, key="D dorian", meter=7, seed=62, where="lake park:.3", hour="night late:.7", sky="clear", line="Sixty miles of water, and some nights one sees across. It is upside down")
t.tempo((0, 72), (9, 72), (18, 75), (26, 72), (34, 60))
t.breathe(2, 0.03)

ROUND = "| Dm11 | Em7add11 | Fmaj9#11 | C69/E | G9 | Am9 | Dm13 | Dm11 |"
t.section("the shore", 0)
t.chords("| Dm11 |" + ROUND[1:])
t.section("an image, late", 9)
t.chords(ROUND + " Dm11 |")
t.allow(14.2, 14.4, "the image is a bar late, its F belongs to the bar before")
t.section("both", 18)
t.chords(ROUND)
t.section("only the image", 26)
t.chords("| Dm11 | Em7add11 | Fmaj9#11 | C69/E | G9 | Am9 | Dm13 | . | . |")

WATER = pitch("d4")
shore = line("d4:2 c4:3 a3:2 | g3:5 -:2 | e3:2 f3:3 a3:2 | g3:5 -:2 | d4:2 b3:3 g3:2 | a3:2 c4:3 e4:2 | c4:2 b3:3 d4:2 | -:7", meter=7)
near = line("d4:2 c4:2 b3:1 a3:2 | g3:4 -:1 a3:1 g3 | e3:2 f3:2 g3:1 a3:2 | g3:5 -:2 | d4:2 b3:2 a3:1 g3:2 | a3:2 c4:2 d4:1 e4:2 | c4:2 b3:3 d4:2 | -:7", meter=7)
image = lambda l: l.flip(t.key, WATER)

p = t.part("shore", "piano", level=0, pedal=True, room=-14, hall=-9, spread=0.1)
p.play(1, shore, v=(.44, .54, .46)).play(9, near, v=(.46, .56, .48)).play(18, near, v=(.52, .64, .52))
q = t.part("image", "piano", level=-2, pedal=True, hall=-5, sky=-7, spread=0.1, fx=[tape(wow=0.9, flutter=0.3, drive=0.1, age=0.5)])
q.play(10, image(shore), v=(.36, .5, .42)).play(18, image(near), v=(.52, .64, .52)).play(26, image(shore).up(12).cut(0, 42), v=(.5, .54, .42))
# They meet in the water.
p.play(32, shore.cut(42, 49), v=.40).play(33, "-:2 d4:5", v=.34)
q.play(32, image(shore).cut(42, 49), v=.38)

# Lights on the water, up and down again, seven beats like everything here. Never a note that is next to one of the image.
w = t.part("lights", "harp", level=-7, room=-14, hall=-8, pan=0.15, spread=0.3, fx=[tone(("bell", 3520, -10, 2.0))])
D, E, F, C, G, A, D13 = "a4 d5 f5 a5 c6", "a4 d5 g5 b5 d6", "c5 f5 g5 a5 c6", "g4 d5 e5 g5 a5", "b4 d5 f5 a5 b5", "g4 c5 e5 g5 b5", "a4 c5 e5 a5 d6"
OPEN = "a4 d5 g5 a5 d6"
for bar, what in enumerate((D, D, E, F, C, G, A, OPEN, OPEN, D, E, F, C, G, "g4 c5 g5 a5 c6", D13, OPEN, OPEN, OPEN, E, OPEN, "g4 d5 e5 g5 c6", "b4 d5 g5 a5 b5", "c5 e5 g5 a5 e6", OPEN, "a4 c5 g5 a5 d6")):
    if bar < 9:  # calm water
        for i, k in enumerate("0123432"):
            w.note(bar, what.split()[int(k)], 2.6, (.38 + .006 * bar) * (1.1 if i == 0 else 1), i)
        continue
    for i, k in enumerate("01232344323210"):
        w.note(bar, what.split()[int(k)], 1.6, (.34 + .005 * bar) * (1.12 if i == 0 else 1), i / 2)
for bar in range(26, 33):  # and calm again
    for i, k in enumerate("0123210"):
        w.note(bar, OPEN.split()[int(k)], 2.6, .40 - .015 * (bar - 26), i)

b = t.part("sub", level=-5, warm=0.3, a=0.3, d=1.2, spread=0)
b.roots(1, 9, 38, .40, long=.7).roots(9, 26, 38, .5, long=.85).roots(26, 33, 38, .42, long=.7)
s = t.part("strings", level=-7, a=1.8, d=2.4, hall=-4, spread=0.4, mute=0.6)
s.play(18, "d5+a5:7 d5+g5:7 e5+g5:7 e5+g5:7 d5+a5:7 e5+b5:7 d5+a5:7 e5+a5:7", v=(.42, .6, .4)).play(26, "d4+a4:14 c4+a4:14 d4+a4:21", v=(.34, .3))
t.tail = 9
