"""Open Late. A busy street at dusk. Over a door a neon sign comes on, letter by letter from the back: N, then E N, then P E N. The O is dead. So the figure of the
electric piano, four notes that climb, always begins with a hole on the first beat, and everybody else leaves that hole open too: the chords come half a beat early.
While the signs go on, the bass goes down with the sun, step by step. Late (bar 40) the O lights up after all, low and round and alone on its beat, and for sixteen bars
one hears what the word was. Then it is out again, and at closing time the letters go the way they came."""
from studio import *

t = Track("Open Late", bpm=91, key="F# major", seed=92, loud=-18.5, kind="groove", where="busy home:.3", hour="gold night:.7", sky="clear cloud rain:.6 snow:.5 heat:.5", doing="walk ride", early=True, line="The first letter of the sign has been out for years")
t.tempo((0, 91), (64, 91), (70, 82))

DOWN = "| Bmaj9 | A#m7 | G#m9 | . | Emaj9 | D#m7 | C#9sus4 | . |"
GLOW = "| Emaj9 | . | D#m7 | . | G#m9 | . | C#9sus4 | . |"
t.section("N, E N, P E N", 0)
t.chords(DOWN), t.chords(DOWN)
t.section("neon", 16)
t.chords(GLOW)
t.section("P E N", 24)
t.chords(DOWN), t.chords(DOWN)
t.section("O P E N", 40)
t.chords(DOWN), t.chords(DOWN)
t.section("neon", 56)
t.chords(GLOW)
t.section("closing", 64)
t.chords("| Bmaj9 | A#m7 | G#m9 | . | Emaj9 | . |")

# One round of the sign: bar, the four letters, and how it flickers in the bar after.
SIGN = ((0, "f#4 a#4 c#5 d#5", "-:1 d#5:.5 d#5:1 c#5:1.5"), (2, "d#4 f#4 a#4 c#5", "-:1 c#5:.5 c#5:1 b4:1.5"), (4, "b4 d#5 f#5 g#5", "-:1 g#5:.5 g#5:1 f#5:1.5"), (6, "f#4 b4 c#5 d#5", "-:1 d#5:.5 d#5:2.5"))
k = t.part("tune", "tines", level=0, room=-13, hall=-11, echo=-15, late=6, fx=[wander(0.3)])
o = t.part("O", "vibes", level=-1, hall=-8, room=-14, late=4, hard=1700)


def sign(bar, letters, v=.6, flicker=(0, 1, 2, 3), rounds=(0, 1, 2, 3)):
    """`letters` is how many of the four are lit, counted from the back; `flicker` in which of the four lines the last one stutters."""
    for i in rounds:
        at, word, after = SIGN[i]
        for j, n in enumerate(word.split()):
            if j >= max(1, 4 - letters):
                k.note(bar + at, n, 1.75 if j == 3 else .7, v * (.86 + .06 * j), .75 * j)
        if letters == 4:  # the O, and an octave below it, where nobody else is
            o.note(bar + at, word.split()[0], 2.6, v * .9)
            k.note(bar + at, pitch(word.split()[0]) - 12, 2.6, v * 1.1)
        if i in flicker:
            k.play(bar + at + 1, after, v=v * .86)


sign(0, 1, .52, (0, 1), rounds=(0, 1)), sign(0, 2, .54, (2,), rounds=(2, 3))
sign(8, 3, .58, (0, 1, 2)), sign(24, 3, .62, (0, 2)), sign(32, 3, .56, (), rounds=(0, 2, 3))
sign(40, 4, .70, (0, 2)), sign(48, 4, .74, (0, 1, 2, 3))
sign(64, 3, .54, (0,), rounds=(0,)), sign(64, 2, .48, (1,), rounds=(1,)), sign(64, 1, .42, (), rounds=(2,))

c = t.part("keys", "rhodes", level=-5, room=-14, hall=-14, late=9, bark=0.7, fx=[tremolo(3.8, 0.2), chorus(0.25)])
HANDS = {i: next(v for x, y, v in c.voicings(4, 54, 67) if x <= 4 * i + .1 < y) for i in range(70)}


def early(a, b, v):
    """The chord of every bar comes half a beat before it, so nobody plays on the first beat. A soft one follows in every second bar."""
    for i in range(a, b):
        c.chord(i - 1, HANDS[i], 1.8, v, .008, 3.5)
        if i % 2:
            c.chord(i, HANDS[i], .5, v * .66, .006, 2)


def after(a, b, v):
    """Where the O is lit its beat belongs to it: the chords answer."""
    for i in range(a, b):
        for at, long, h in ((3, .8, .9),) if i % 2 == 0 else ((0, 1.2, 1), (1.75, .5, .66), (3, .8, .8)):
            c.chord(i, HANDS[i], long, v * h, .006, at)


c.hold(0, 3, 4, 54, 67, v=.40)
early(4, 16, .50), early(16, 24, .44), early(24, 40, .50), after(40, 56, .60), early(57, 64, .42)
c.chord(56, HANDS[56], 3, .5).hold(64, 70, 4, 54, 67, v=(.44, .3))

WALK = line("b1:1.75 -:.75 f#2:.5 d#2 c#2 | a#1:1.75 -:.75 f2:.5 c#2 a1 | g#1:1.75 -:.75 d#2:.5 f#2 g#2 | g#2:1 -:.5 d#2:1 -:.5 d#2:.5 d#2 | e2:1.75 -:.75 b1:.5 e2 f2 | d#2:1.75 -:.75 a#1:.5 c#2 d2 | c#2:1.75 -:.75 g#1:.5 b1 c#2 | c#2:2 -:1 g#1:.5 a#1")
OTHER = line("b1:1.5 b1:.5 -:.5 d#2:.5 f#2 d#2 | a#1:1.5 a#1:.5 -:.5 c#2:.5 f2 c#2 | g#1:1.5 g#1:.5 -:.5 b1:.5 d#2 f#2 | g#2:1.5 f#2:.5 d#2:1 b1:.5 c#2 | e2:1.5 e2:.5 -:.5 g#2:.5 b2 g#2 | d#2:1.5 d#2:.5 -:.5 f#2:.5 a#2 f#2 | c#2:1.5 c#2:.5 -:.5 f#2:.5 g#2 b2 | c#2:1 g#2:.5 f#2 d#2:1 c#2:.5 a#1")
PLAIN = line("b1:2.5 -:1.5 | a#1:2.5 -:1.5 | g#1:2.5 -:1.5 | g#1:2 -:1 d#2:1 | e2:2.5 -:1.5 | d#2:2.5 -:1.5 | c#2:2.5 -:1.5 | c#2:2 -:1 g#1:.5 a#1")
SLOW = line("e2:1.75 -:.75 b1:1.5 | e2:2.5 b1:.5 c#2 e2 | d#2:1.75 -:.75 a#1:1.5 | d#2:2.5 a#1:.5 f#1 a1 | g#1:1.75 -:.75 d#2:1.5 | g#1:2.5 b1:.5 d#2 d2 | c#2:1.75 -:.75 g#1:1.5 | c#2:2 -:1 g#1:.5 a#1")
b = t.part("upright", level=-2, room=-13, spread=0, late=6)
b.play(4, WALK.cut(16, 32), v=.56).play(8, WALK, v=.60).play(16, SLOW, v=.56).play(24, OTHER, v=.62).play(32, PLAIN, v=.56).play(40, WALK, v=.70).play(48, OTHER, v=.70)
b.play(56, "e2:3 -:1 | -:4 | d#2:3 -:1 | -:3.2 a1:.8 | g#1:3 -:1 | -:3.2 d2:.8 | c#2:3 -:1 | -:3 a#1:1", v=.48).play(64, "b1:4 | a#1:4 | g#1:4 | g#1:3 -:1 | e2:4", v=(.54, .4))

# Brushes: they stir on every beat and tap on two and four.
st = t.part("stir", "brush", level=-13, long=0.42, room=-14, pan=-0.15, spread=0)
br = t.part("brush", level=-6, room=-12, hall=-20, pan=0.1)
kk = t.part("kick", level=-5, low=52, click=0.03, length=0.8)
for a, z, v in ((8, 16, .62), (24, 32, .70), (40, 56, .78)):
    br.beat(a, z, "....x..o.o..x... ....x..o....x.oo", v=v)
for a, z, v in ((8, 16, .62), (24, 40, .66), (40, 56, .78)):
    kk.beat(a, z, "x.........x..... x......o..x.....", v=v)
br.beat(39, 40, "..........o.x.xx", v=.6).beat(55, 56, "........o.o.x.x.", v=.4)
for a, z in ((4, 16), (24, 56), (64, 66)):
    st.beat(a, z, "x.o.x.o.", v=.7, step=0.5)
sh = t.part("shaker", level=-13, pan=-0.3, late=3, length=0.018)
sh.beat(24, 32, "o.o.o.oxo.o.o.ox", v=.6).beat(40, 56, "o.xoo.xoo.xoo.xo", v=.7)

# The glow around the letters: a long line that slides.
n = t.part("neon", "lead", level=-2, glide=0.09, hall=-5, echo=-13, pan=-0.12, fx=[chorus(0.35)])
n.play(16, "-:2 d#5:1 f#5:.5 g#5 | d#5:3 c#5:1 | a#4:1.5 c#5:.5 f#5:2 | f5:1 c#5:2 -:1 | -:1 b4:1 a#4:.5 b4 f#5:1 | g#5:2.5 f#5:.5 d#5:1 | c#5:1 f#5:1.5 d#5:.5 c#5:1 | b4:2.5 -:1.5", v=(.44, .62, .46))
n.play(57, "-:2 f#5:1 c#5 | d#5:3 a#4:1 | g#4:2.5 -:1.5 | -:1 b4:1 a#4:.5 b4 d#5:1 | c#5:2 b4:1 g#4 | f#4:4", v=(.40, .5, .36))
p = t.part("pad", level=-9, top=1500, a=0.9, d=1.6, hall=-7, spread=0.4)
SKY = "b5+d#6:8 a#5+c#6:8 a#5+d#6:8 g#5+c#6:8"
p.play(16, SKY, v=.5).play(48, "f#5+c#6:4 f5+c#6:4 f#5+a#5:8 g#5+d#6:4 f#5+c#6:4 f#5+b5:8", v=(.4, .55)).play(56, SKY, v=.40)
t.excuse("line", "letters that light up one after the other climb")
t.echo.update(beats=0.75, keep=0.36)
t.tail = 7
