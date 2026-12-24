"""Whose Turn Is It. A small game in the evening, and two who have lost count: the vibraphone counts in twos, the guitar in threes, and only every sixth beat do they agree. First
they take turns. In the second verse (bar 20) each comes in a bar too early, then both talk at once (bar 36) until both stop to let the other go first (bar 48), and nobody does.
So the bass takes the turn (bar 56) and does it both ways, twos and then threes, and the others nod. After that (bar 72) each of them counts as the other did, and it fits. In the
end nobody takes the last turn."""
from studio import *

t = Track("Whose Turn Is It", bpm=138, key="G dorian", meter=3, seed=6, loud=-18, kind="groove", swing=0.6, hour="night gold:.8 late:.7 day:.3 dawn:.3", doing="game", line="After you. No, after you")
t.quality = 6

VERSE = "| Gm9 | . | Am7 | . | Bbmaj9 | . | Fmaj9/A | . | Gm9 | . | Am7 | . | Ebmaj9 | . | Dm7 | . |"
ONE, TWO, TALK, HUSH, BASS, FIT, LAST = 4, 20, 36, 48, 56, 72, 88
t.section("sit down", 0)
t.chords("| Gm9 | . | Am7 | . |")
t.section("turns", ONE)
t.chords(VERSE)
t.section("too early", TWO)
t.chords(VERSE)
t.section("both at once", TALK)
t.chords("| Ebmaj9 | . | F69 | . | Gm9 | . | Am7 | . | Bbmaj9 | . | C9sus4 | . |")
t.section("after you", HUSH)
t.chords("| C9sus4 | . | . | . | . | . | . | . |")
t.section("the bass", BASS)
t.chords("| Ebmaj9 | . | . | . | Dbmaj9 | . | . | . | Cm9 | . | . | . | Bbmaj9 | . | Am7 | D9sus4 |")
t.section("it fits", FIT)
t.chords(VERSE)
t.section("nobody", LAST)
t.chords("| Gm9 | . | Am7 | . | Gm9 | . | Am7 | . | Gm9 | . | . | . |")

v = t.part("vibes", level=0, motor=3.6, hard=1400, room=-14, hall=-9, pan=0.22, spread=0.2)
g = t.part("guitar", level=-1, room=-13, hall=-11, pan=-0.24, spread=0.15, tone=1900)

# Turns: four bars each. Twos go across the bar lines, threes sit on them.
V1, V2 = "d5:2 f5 e5 c5:4 -:2", "d5:2 f5 g5 e5:4 -:2"
G1, G2 = "bb4:1 d5 c5 | f5:3 | e5:1 c5 d5 | a4:3", "g5:1 f5 eb5 | d5:3 | c5:1 a4 g4 | f4:3"
v.play(ONE, V1, v=(.46, .52, .44)).play(ONE + 8, V2, v=(.48, .56, .46))
g.play(ONE + 4, G1, v=(.48, .54, .44)).play(ONE + 12, G2, v=(.52, .5, .42))
# Too early, each time.
v.play(TWO, "d5:2 f5 e5 c5 a4 -", v=(.5, .54, .46)).play(TWO + 7, "g4:1 a4 c5 d5:2 f5 g5 e5:4 -:2", v=(.46, .56, .48))
g.play(TWO + 3, "c5:1 bb4 a4 | bb4:1 d5 c5 | f5:3 | e5:1 c5 d5 | a4:3", v=(.48, .56, .46)).play(TWO + 11, "e4:1 g4 a4 | g5:1 f5 eb5 | d5:3 | c5:1 a4 c5 | d5:3", v=(.48, .56, .5))
# Both at once, up and up.
v.play(TALK, "g5:2 d5 bb4 a4 c5 d5 bb4 d5 f5 c5 e5 g5 d5 f5 a5 g5 bb5:4", v=(.48, .66))
g.play(TALK, "g4:1 f4 eb4 | d4:3 | a4:1 g4 f4 | d4:3 | bb4:1 a4 g4 | f4:3 | c5:1 a4 g4 | e4:3 | d5:1 c5 bb4 | a4:3 | f5:1 d5 c5 | bb4:2.4 -:.6", v=(.48, .66))
# After you.
v.play(HUSH + 2, "d5:1.6 -:1.4", v=.34).play(HUSH + 5, "d5:1 -:2", v=.36)
g.play(HUSH + 2, "bb4:1 c5:.6 -:1.4", v=.34).play(HUSH + 5, "bb4:1 -:2", v=.36)

# The bass: under everybody, and then in the middle.
b = t.part("upright", level=-1.5)
WALK = ((0, 2.3, 1), (3, 1.4, .8, 7), (5, .8, .7, 12))
b.roots(0, TALK, 31, .56, rhythm=WALK, every=2)
b.roots(TALK, HUSH, 31, .62, rhythm=((0, 1.7, 1), (2, .9, .7, 7), (3, 1.7, .9), (5, .8, .7, 12)), every=2)
b.play(HUSH, "c2:2 -:1 | -:3 | c2:2 -:1 | -:3 | g2:2 -:1 | c2:2 -:1 | -:3 | c3:1 d3 f3", v=(.5, .46, .54))
SOLO = "bb2:2 d3 g3 f3:1 eb3 d3 eb3:2.4 -:.6 | ab2:2 c3 f3 eb3:1 db3 c3 db3:2.4 -:.6 | g2:2 bb2 eb3 d3:1 c3 bb2 c3:2.4 -:.6 | f2:2 bb2 d3 c3:1 e3 g3 a3:2.4 -:.6"
b.play(BASS, SOLO, v=(.6, .7, .62))
b.roots(FIT, LAST, 31, .6, rhythm=WALK, every=2).roots(LAST, LAST + 8, 31, (.5), rhythm=WALK, every=2).note(LAST + 8, "g1", 5, .46)
b.notes = [(at, m - 4 if m % 12 == 4 and t.chord_at(at).name == "Fmaj9/A" else m, *more) for at, m, *more in b.notes]  # a third above this bass, not a fifth
low = t.part("sub", level=-11, a=0.3, d=1.0, warm=0.4)
low.roots(BASS, FIT, 24, .5, long=.9)
# The others nod.
for i, (a, c) in enumerate((("g4", "d5"), ("f4", "c5"), ("eb4", "bb4"), ("e4", "c5"))):
    g.note(BASS + 4 * i + 3, a, .8, .34, beat=2), v.note(BASS + 4 * i + 3, c, .8, .34, beat=2)

# Each as the other did, and then both as they are.
v.play(FIT, V1, v=(.52, .58, .48)), g.play(FIT, "bb4:2 d5 c5 e4:4 -:2", v=(.48, .54, .44))
g.play(FIT + 4, G1, v=(.52, .58, .46)), v.play(FIT + 4, "d5:1 f5 e5 | a5:3 | g5:1 e5 f5 | c5:3", v=(.52, .6, .48))
v.play(FIT + 8, "d5:2 f5 g5 e5:4 -:2 g5:2 d5 bb4 a4 c5 f5", v=(.56, .62, .5))
g.play(FIT + 8, "bb4:1 a4 g4 | d4:3 | c5:1 a4 g4 | e4:3 | g4:1 f4 eb4 | d4:3 | f4:1 e4 c4 | a3:3", v=(.52, .56, .46))
# Nobody.
v.play(LAST, "d5:2 f5 e5 -:6", v=(.46, .42)).play(LAST + 8, "d5:2 f5 e5:5", v=(.38, .3))
g.play(LAST + 4, "bb4:1 d5 c5 | -:3", v=(.42, .38))

# Behind them.
p = t.part("piano", level=-8, felt=0.5, room=-13, hall=-12, pan=0.06, spread=0.2)
p.comp(0, TALK, ((3, 1.2, .8), (4.5, 1.2, .7)), 3, 53, 67, v=.42, every=2)
p.comp(TALK, HUSH, ((0, 1.0, .8), (1.5, 1.2, .7)), 3, 53, 67, v=.46)
p.notes = [(at, pitch("f3") if TALK + 8 <= at / 3 < TALK + 10 and m == pitch("a3") else m, *more) for at, m, *more in p.notes]
p.comp(FIT, LAST, ((3, 1.2, .8), (4.5, 1.2, .7)), 3, 53, 67, v=.46, every=2).comp(LAST, LAST + 8, ((3, 1.2, .8), (4.5, 1.2, .7)), 3, 53, 67, v=.36, every=2)
a = t.part("pad", level=-11, top=1300, a=1.0, d=1.8, hall=-7, spread=0.4)
a.play(HUSH, "g4+d5:23", v=.42).play(BASS, "g4+bb4+d5:12 f4+c5+eb5:12 g4+bb4+eb5:12 a4+d5:6 g4+c5:3 g4+c5:3", v=(.4, .5)).play(FIT, "bb3+f4:6 g3+c4:6 d4+f4:6 c4+g4:6 bb3+f4:6 g3+c4:6 bb3+g4:6 a3+c4:6", v=(.4, .5))
r = t.part("ride", level=-13, wash=.3, pan=0.3, room=-14)
br = t.part("brush", level=-12, pan=-0.1, room=-12)
k = t.part("kick", level=-7, click=0.02)
for x, y, h in ((0, ONE, .6), (ONE, TWO, .75), (TWO, HUSH, .85), (FIT, LAST, .9), (LAST, LAST + 8, .6)):
    r.beat(x, y, "x.xox.", v=h, step=.5), br.beat(x, y, "..x.o.", v=h, step=.5), k.beat(x, y, "x..... ....o.", v=h, step=.5)
br.beat(HUSH, BASS, "..x.o.", v=.75, step=.5).beat(BASS, FIT, "..x.o.", v=.7, step=.5)
t.echo.update(beats=1.0, keep=0.3)
t.tail = 5
