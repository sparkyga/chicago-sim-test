"""Some Nights, Michigan. Sixty miles of lake, and when cold air lies under warm the lights of the other shore stand in the sky, upside down. A piano, low: that is the
shore. Its tune has a mirror image, every step down a step up, around the D in the middle, which is the water and is always there. It has to be this scale; dorian is
the only one that is its own mirror image. The image comes a bar late and unsteady (bar 9), and a breath of wind takes it away (bar 17). Then (bar 21) both stand still,
note against note, the image high above the shore, and there are voices, or it is only the distance. At the end the image is left alone in the sky. The bars mirror
too: two, three, two."""
from studio import *

t = Track("Some Nights, Michigan", bpm=72, key="D dorian", meter=7, seed=62, where="lake water:.6 park:.3", hour="night late:.7", sky="clear", line="Sixty miles of water, and some nights you can see across. It is upside down")
t.tempo((0, 71), (17, 70), (21, 76), (29, 72), (35, 62))
t.breathe(2, 0.03)

ROUND = "| Dm11 | Em7add11 | Fmaj9#11 | C69/E | G9 | Am9 | Dm13 | Dm11 |"
t.section("the shore", 0)
t.chords(ROUND)
t.section("an image, late", 8)
t.chords(ROUND + " Dm11 |")
t.allow(13.4, 13.7, "the image is a bar late, and its F belongs to the bar before")
t.section("wind", 17)
t.chords("| G9 | Am9 | Dm13 | Dm11 |")
t.section("both", 21)
t.chords(ROUND)
t.section("only the image", 29)
t.chords("| Dm11 | Em7add11 | Fmaj9#11 | C69/E | G9 | Am9 |")

WATER = pitch("d4")
shore = line("d4:2 c4:3 a3:2 | g3:5 -:2 | e3:2 f3:1 a3:4 | g3:5 -:2 | d4:3 b3:2 g3:2 | a3:2 c4:1 e4:4 | d4:2 b3:3 d4:2 | -:7", meter=7)
near = line("d4:2 c4:2 b3:1 a3:2 | g3:4 -:1 a3:1 g3 | e3:2 f3:1 g3 a3:3 | g3:5 -:2 | d4:3 b3:1 a3 g3:2 | a3:2 c4:1 d4 e4:3 | d4:2 b3:3 d4:2 | -:7", meter=7)
image = lambda l: l.flip(t.key, WATER)

p = t.part("shore", "piano", level=0, pedal=True, room=-14, hall=-9, spread=0.1, pan=0.06, felt=0.15, fx=[width(0.7)])
p.play(0, shore, v=(.46, .54, .48)).play(8, near, v=(.48, .56, .50)).play(17, shore.cut(28, 49), v=(.40, .36)).play(21, near, v=(.54, .66, .52))
q = t.part("image", "piano", level=-2, pedal=True, hall=-4, sky=-7, spread=0.1, pan=0.12, felt=0.1, fx=[tape(wow=0.9, flutter=0.3, drive=0.1, age=0.1), tone(("bell", 2370, -5, 2.0))])
q.play(9, image(shore), v=(.38, .50, .30)).play(21, image(near).up(12), v=(.50, .62, .50)).play(29, image(shore).up(12).cut(0, 42), v=(.50, .52, .36))

# The left hand. Two, one and a half, one and a half, two: it goes up and comes back.
d = t.part("left hand", "piano", level=-7, pedal=True, room=-15, hall=-10, spread=0, pan=0.12, low=28, fx=[width(0.35)])
HAND = "d2 a2 f3 a2", "e2 b2 e3 b2", "f2 c3 f3 c3", "e2 c3 e3 c3", "g2 d3 f3 d3", "a2 e3 g3 e3", "d2 a2 f3 a2", "d2 a2 d3 a2"
for bar in list(range(16)) + list(range(17, 34)):
    i, v = (bar if bar < 16 else bar - 17 + 4 if bar < 21 else bar - 21) % 8, .44 if bar < 17 else .36 if bar < 21 else .52 if bar < 29 else .40
    for j, ((beat, long), n) in enumerate(zip(((0, 2), (2, 1.5), (3.5, 1.5), (5, 2)), HAND[i].split())):
        if j == 0 and 21 <= bar < 29 and n != "d2":  # deeper, now that the picture is whole
            n = n.replace("2", "1")
        if bar < 29 or j != 2:
            d.note(bar, n, long, v if j == 0 else v * .78, beat)
d.chord(16, "d2 a2", 6.5, .40, .12)

# The water: a D with a fifth below it and a fifth above, a chord that is its own mirror image. It lies an octave over the shore, so that the tune has the middle to
# itself, and when the image comes up there (bar 21) the upper fifth makes room.
o = t.part("water", "pad", level=-10, top=800, a=3.5, d=3.5, hall=-6, spread=0.3)
for bar, bars, v in ((0, 4, .40), (4, 4, .44), (8, 4, .46), (12, 5, .48), (17, 4, .36), (21, 4, .50), (25, 4, .54), (29, 6, .42)):
    o.play(bar, f"{'g4+d5+a5' if bar < 21 else 'g4+d5'}:{7 * bars}", v=v)

# Voices across the water.
v = t.part("voices", "choir", level=-7, singers=9, air=3.5, a=1.6, d=2.6, spread=0.3, hall=-3, sky=-6)
v.play(21, "f4+a4:6.6 -:.4 g4+b4:6.6 -:.4 a4+c5:6.6 -:.4 g4+c5:6.6 -:.4 g4+b4:6.6 -:.4 g4+c5:6.6 -:.4 f4+a4:6.6 -:.4 g4+a4:6.6 -:.4", v=(.40, .62, .44))
v.play(29, "a4:14 g4:14", v=(.40, .30))

# Lights on the water, here and there. Only D, G and A, which are next to nothing in this scale.
g = t.part("glints", "pluck", level=-9, hall=-6, echo=-9, spread=0.8, fx=[tone(("bell", 2349, -8, 2.0))])
g.drops(0, 8, 3.4, 84, 95, .34, .5, 2).drops(8, 17, 2.6, 84, 95, .38, .5, 2).drops(17, 21, 5, 84, 95, .30, .5, 2).drops(21, 29, 2.0, 84, 95, .40, .5, 2).drops(29, 35, 3.4, 84, 95, .34, .5, 2)
g.notes = [e for e in g.notes if e[1] % 12 in (2, 7, 9)]
t.echo.update(beats=1.5, keep=0.4)
t.tail = 10
