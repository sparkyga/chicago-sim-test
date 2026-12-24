"""Full Ahead. A race. The band of the trailer, faster and leaner: everybody plays from the first bar, because the flag is down. The hook leans on the
off-beats and answers itself. Twice the drums let go (bars 24 and 56) as when a boat leaves the water, and land again. A piano takes over for the way home."""
from studio import *

t = Track("Full Ahead", bpm=126, key="A dorian", seed=126, loud=-16, kind="groove", where="water lake:.6", doing="race", line="For when somebody drops a flag")
t.quality = 6

A = "| Am9 | . | Fmaj9 | G6 |"
B = "| Dm9 | Em7 | Fmaj9 | G6 |"
t.section("go", 0)
t.chords(A + " x4")
t.section("lift", 16)
t.chords(B + " x2")
t.section("air", 24)
t.chords("| Fmaj9 | . | G6 | . | Am9 | . | Fmaj9 | G6 |")
t.section("land", 32)
t.chords(A + " x4")
t.section("lift", 48)
t.chords("| D9 | Em7 | Fmaj9 | G6 | x2")  # and here comes the f sharp
t.section("air", 56)
t.chords("| Fmaj9 | . | G6 | . |")
t.section("home", 60)
t.chords(A + " x4")
t.chords("| Am9 | . |")

FULL = [(0, 24), (28, 56), (60, 76)]  # where the drums play
kick = t.part("kick", level=4)
for a, b in FULL:
    kick.beat(a, b, "X...X...X...X...", v=.95)
kick.beat(27, 28, "x...x...x.x.x.xx", v=.6).beat(59, 60, "x...x...x.x.x.xx", v=.6).hit(76, .95)
clap = t.part("clap", level=-1, room=-10, hall=-16)
clap.beat(0, 24, "....X.......X...", v=.9).beat(28, 56, "....X.......X...", v=.9).beat(60, 76, "....X.......X...", v=.9)
hats = t.part("hat", level=-7, length=0.055, hold=0.045, pan=0.12, late=2)
shake = t.part("shaker", level=-8, pan=-0.22, late=3)
for a, b in FULL:
    hats.beat(a, b, "..x...X...x...X.", v=.9)
    shake.beat(a, b, "x.o.X.o.x.o.X.oo", v=.8)
shake.beat(24, 28, "o.o.x.o.o.o.x.oo", v=.5).beat(56, 60, "o.o.x.o.o.o.x.oo", v=.5)
low, high = t.part("conga low", "conga", level=-4, m=57, pan=-0.3, room=-12), t.part("conga high", "conga", level=-6, m=64, pan=0.3, room=-12)
for a, b in ((8, 24), (32, 56), (60, 76)):
    low.beat(a, b, "......x........x .......x......xo", v=.8)
    high.beat(a, b, "...x......x..o.. ..x.......xx....", v=.75)

BASS = ((0, .62, 1), (.75, .3, .64), (1.5, .42, .8, 12), (2, .3, .6), (2.75, .4, .72, 7), (3.5, .38, .76)), ((0, .62, 1), (.75, .3, .64), (1.5, .42, .8, 12), (2.5, .42, .7), (3, .3, .6, 12), (3.5, .38, .8, 10))
bass = t.part("bass", level=2.5, fx=[ducks(0.55)])
for a, b in FULL:
    for i in range(a, b):
        bass.roots(i, i + 1, 28, .82, rhythm=BASS[0] if i % 2 == 0 or i % 8 == 7 else ((0, .62, 1), (.75, .3, .64), (1.5, .42, .8, 12), (2.5, .42, .7), (3, .3, .6, 12), (3.5, .38, .8, 7)))
bass.roots(24, 27, 28, .5).roots(56, 59, 28, .5).roots(76, 77, 28, .8, long=.5)

CHOP = ((0, .5, .72), (.75, .35, .6), (1.5, .55, .8), (2.5, .32, .58), (3.25, .5, .74)), ((0, .3, .66), (.75, .35, .62), (1.25, .35, .58), (2, .45, .7), (2.75, .35, .6), (3.5, .4, .78))
keys = t.part("keys", "tines", level=-1.5, room=-14, hall=-16, fx=[wander(0.3), ducks(0.26)])
for a, b in ((0, 24), (28, 56)):
    for i in range(a, b):
        keys.comp(i, i + 1, CHOP[i % 2], 4, 53, 72, v=.86)
keys.hold(24, 28, 4, 53, 72, v=.6).hold(56, 60, 4, 53, 72, v=.6).hold(76, 78, 4, 53, 72, v=.7)

HOOK = line("a5:.75 d5 g5:1 -:.5 c5:.5 e5 | -:.25 c5:.75 d5 g5:1.25 -:.5 e5:.5 | a5:.75 g5 e5:1 -:.5 c5:.5 d5 | -:.25 b4:.75 d5 g5:1.25 -:1")
TURN = line("a5:.75 f5 d5:1 -:.5 e5:.5 f5 | -:.25 g5:.75 e5 b4:1.25 -:.5 d5:.5 | e5:.75 a5 g5:1 -:.5 c6:.5 a5 | -:.25 b5:.75 g5 d5:1.25 -:1")
pl = t.part("pluck", level=0, hall=-9, echo=-9, fx=[ducks(0.15)])
pl.play(4, HOOK, v=.62).play(8, HOOK, v=.7).play(12, HOOK.cut(0, 8) + TURN.cut(8, 16), v=.72)
pl.play(16, TURN, v=.74).play(20, TURN, v=.78)
pl.play(32, HOOK, v=.74).play(36, HOOK.cut(0, 8) + TURN.cut(8, 16), v=.76).play(40, HOOK, v=.74).play(44, HOOK.cut(0, 8) + TURN.cut(8, 16), v=.8)
UP = line("a5:.75 f#5 d5:1 -:.5 e5:.5 f#5") + TURN.cut(4, 16)
pl.play(48, UP, v=.8).play(52, UP, v=.84)
pl.play(60, HOOK, v=.8).play(64, HOOK.cut(0, 8) + TURN.cut(8, 16), v=.82).play(68, HOOK, v=.76).play(72, HOOK.cut(0, 6), v=.7)
# In the air: broken chords that climb towards the landing.
run = t.part("run", "pluck", level=-3, ring=0.5, hall=-7, echo=-10, pan=0.2)
run.arp(24, 28, "0 1 2 3 2 1", 0.25, 4, 60, 79, v=(.4, .75)).arp(56, 60, "0 1 2 3 2 1", 0.25, 4, 62, 82, v=(.4, .8))

# Two high notes above everybody, like sun on spray.
pad = t.part("pad", level=-7, top=2200, a=0.25, d=0.5, moves=0.6, hall=-9, fx=[ducks(0.42)])
LIFT, GO = line("a5+c6:4 b5+d6 a5+e6 b5+d6"), line("b5+e6:8 a5+e6:4 b5+e6:4")
pad.play(16, LIFT * 2 + line("a5+e6:8 b5+e6:8") + GO, v=.6).play(40, GO * 2 + LIFT * 2 + line("a5+e6:8 b5+e6:8") + GO * 4 + line("b5+e6:6"), v=(.5, .7, .6))
pi = t.part("piano", level=0, room=-12, hall=-16, fx=[ducks(0.18)])  # on the way home a piano takes over from the keys
for i in range(60, 76):
    pi.comp(i, i + 1, CHOP[i % 2], 4, 53, 72, v=.86)
cr = t.part("crash", level=-6, hall=-12)
for b in (0, 16, 28, 32, 48, 60, 76):
    cr.hit(b, .8 if b in (0, 28, 60) else .55)
up = t.part("swell", "crash", level=-9, seconds=0.4, rise=3.2, hall=-10)
up.hit(26.3, .8).hit(58.3, .8)
t.echo.update(beats=0.75, keep=0.38)
t.tail = 4
