"""Home Opener. The first game of the year, and the sun is out. The form is the game: nine innings of six bars, three outs for the visitors and three for the home
side. A guitar plays for the visitors and asks; the organ belongs to the park and answers. The tune is what the peanut seller sings, two notes that fall, and then the same two steps higher. In the
fifth a cloud passes. In the seventh everybody stands up for two bars, and the organist comes back a step higher, as they do. There is no bottom of the ninth,
because the home side is ahead: so it ends on a question."""
from studio import *

t = Track("Home Opener", bpm=104, key="A major", seed=1914, loud=-18, kind="groove", days="opening", hour="day gold night:.5", sky="clear cloud:.6", early=True, line="No bottom of the ninth, they were ahead")
t.quality = 6
TOP, BOTTOM = "| Amaj9 | F#m9 | Bm9 E9sus4 |", "| Dmaj9 | C#m7 F#m9 | Bm11 E9sus4 |"
UP = dict(zip("Amaj9 F#m9 Bm9 E9sus4 Dmaj9 C#m7 Bm11".split(), "Bmaj9 G#m9 C#m9 F#9sus4 Emaj9 D#m7 C#m11".split()))
higher = lambda s: " ".join(UP.get(w, w) for w in s.split())
for i in (1, 2, 3, 4):
    t.section(f"{i}", t.bars)
    t.chords(TOP), t.chords(BOTTOM)
t.section("5, a cloud", t.bars)
t.chords("| Fmaj9 | . | G69 |"), t.chords("| Fmaj9 | Em7 Am9 | Bm11 E9sus4 |")
t.section("6", t.bars)
t.chords(TOP), t.chords(BOTTOM)
t.section("7", t.bars)
t.chords(TOP)
t.section("stretch", t.bars)
t.chords("| F#9sus4 | . |"), t.chords(higher(BOTTOM))
t.section("8", t.bars)
t.chords(higher(TOP)), t.chords(higher(BOTTOM))
t.section("9, top only", t.bars)
t.chords(higher(TOP))

ASK = line("-:.5 e5:1 b4:.5 -:.5 c#5:.5 f#5:1 | e5:.5 a4:1 b4:.5 -:2 | -:.5 a4:.5 c#5:.5 f#5:1 e5:1.5")
AGAIN = line("-:.5 e5:1 b4:.5 -:.5 c#5:.5 g#5:.5 f#5:.5 | e5:.5 a4:1 b4:.5 -:1 e4:.5 f#4 | a4:.5 b4 c#5 f#5:1 e5:1.5")
CLOUD = line("-:.5 e5:1 c5:.5 -:2 | -:.5 e5:.5 g5:1 e5:.5 c5:1.5 | -:.5 b4:.5 d5:.5 e5:1 a4:1.5")
SAY = line("-:.5 e5:1 c#5:.5 -:.5 e5:.5 a5:1 | g#5:.5 e5:1 c#5:.5 -:2 | -:.5 f#4:.5 a4:.5 c#5:1 b4:1.5")
RUN = line("-:.5 e5+c#5:1 c#5+a4:.5 -:.5 e5+c#5:.5 a5+f#5:1 | g#5+e5:.5 e5+b4:1 c#5+g#4:.5 -:2 | -:.5 f#4:.25 a4 b4 c#5 e5 f#5 a5:1 b5:1")  # somebody scores
SHADE = line("-:.5 e5:1 c5:1 -:1.5 | -:.5 d5:1 b4:.5 e5:2 | -:.5 a4:.5 d5:.5 e5:1 b4:1.5")

g = t.part("guitar", level=0, room=-13, hall=-13, echo=-15, pan=-0.22, fx=[tone(("bell", 2218, -7, 1.5))])
for bar, l, up, v in ((0, ASK, 0, .5), (6, ASK, 0, .54), (12, AGAIN, 0, .58), (18, ASK.only(0, 1, 4, 5, 6, 9, 10), 0, .5), (24, CLOUD, 0, .46), (30, AGAIN, 0, .6), (36, ASK, 0, .6), (44, AGAIN, 2, .62), (50, ASK, 2, .5)):
    g.play(bar, l, up=up, v=v)
o = t.part("organ", level=0, bars="868300000", a=0.012, click=0.4, room=-13, hall=-10, pan=0.12, fx=[leslie(((0, .8), (38.8, .8), (39.6, 6.4), (43, 6.4), (43.6, .8), (52, .8)), drive=0.4)])
for bar, l, up, v in ((3, SAY, 0, .5), (9, SAY, 0, .55), (15, RUN, 0, .6), (21, SAY, -12, .6), (27, SHADE, 0, .45), (33, RUN, 0, .62), (41, SAY, 2, .65), (47, RUN, 2, .66)):
    o.play(bar, l, up=up, v=v)
o.play(39, "f#3+b3+e4:8 | -:4", v=.55).play(39, "-:2 g#4:2 b4:2 e5:1 f#5:.9", v=(.4, .6))

k = t.part("keys", "tines", level=-3, room=-14, hall=-14, fx=[wander(0.3)])
STAB = ((.5, .4, .7), (1.5, .8, .9), (3, .45, .7)), ((.5, .4, .7), (1.5, .8, .9), (2.75, .3, .55), (3.5, .45, .75))
for i in (*range(9, 18), *range(30, 39), *range(41, 50)):
    k.comp(i, i + 1, STAB[i % 2], 4, 54, 72, v=.62)
k.hold(24, 30, 4, 54, 72, v=.55)

b = t.part("bass", "upright", level=1)
WALK, STAND = ((0, 1.3, 1), (1.5, .8, .7), (2.5, .45, .75, 7), (3, .9, .85)), ((0, 1.4, 1), (2.5, 1.2, .75))
for a, e, how in ((3, 9, STAND), (9, 18, WALK), (18, 24, WALK), (24, 30, STAND), (30, 39, WALK), (41, 50, WALK), (50, 52, STAND)):
    for i in range(a, e):
        b.roots(i, i + 1, 31, .7, rhythm=how)

s = t.part("shaker", level=-9, pan=-0.3)
for a, e, v in ((0, 24, .75), (24, 30, .5), (30, 39, .85), (41, 50, .9), (50, 52, .6)):
    s.beat(a, e, "x.o.X.o.x.o.X.oo", v=v)
lo, hi = t.part("conga low", "conga", level=-4, m=55, pan=-0.3, room=-12), t.part("conga high", "conga", level=-5, m=62, pan=0.3, room=-12)
r, c, kk, h = t.part("rim", level=-11, pan=0.35, room=-12), t.part("clap", level=-7, room=-9, hall=-14), t.part("kick", level=-1, click=0.05), t.part("hat", level=-12, length=0.05, pan=0.2)
for a, e in ((6, 24), (30, 39), (41, 50)):
    lo.beat(a, e, "............x.x. .......x....x.xo", v=.8), hi.beat(a, e, "...x..o...x..o.. ..ox..o...x.....", v=.75)
for a, e in ((3, 18), (24, 30), (30, 39), (41, 50)):
    r.beat(a, e, "x..x..x...x.x...", v=.7)
for a, e in ((12, 18), (30, 39), (41, 50)):
    kk.beat(a, e, "x.......x.x.....", v=.8), c.beat(a, e, "....x.......x...", v=.85)
h.beat(41, 50, "..x...x...x...x.", v=.8)
c.beat(40, 41, "....x...x...x.x.", v=.7)  # everybody is up
t.tail = 5
