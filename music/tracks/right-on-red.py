"""Right on Red. A race, anywhere. The bass goes down four steps while the tune goes up four, and then the same thing again twice as fast: sixteen bars, eight,
four, two, one. At the bottom of the stairs stands a red light: a complete stop, only the lamp blinks. Then on, into a tunnel (bar 32), a step lower and at half the beat,
where a guitar has the tune. There is no light in a tunnel, so it drives straight through and comes out an octave higher (bar 64). Now the tune answers itself at four times
the speed, then runs at two speeds at once. At the end the light is red again, and nobody drives on."""
from studio import *

t = Track("Right on Red", bpm=168, key="E minor", seed=43, loud=-16, kind="groove", swing=0.06, doing="race", line="After a complete stop, officially")
t.quality = 6

STAIRS = "| {0} | . | . | . | {1} | . | . | . | {2} | . | . | . | {3} | . | . | . | {0} | . | {1} | . | {2} | . | {3} | . | {0} | {1} | {2} | {3} | {0} {1} | {2} {3} | {0} {1} {2} {3} | {4} |"
t.section("green", 0)
t.chords(STAIRS.format("Em9", "D69", "Cmaj9", "Bm7", "Am9"))
t.section("tunnel", 32)
t.chords(STAIRS.format("Dm9", "C69", "Bbmaj9", "Am7", "B7sus4"))
t.into("D minor", 32, 64)
t.section("out", 64)
t.chords(STAIRS.format("Em9", "D69", "Cmaj9", "Bm7", "Am9"))
t.chords("| . |")

# The tune: always the same note at the bottom, and each time it starts one step higher. It fits at every speed.
TUNE = line("e5:.75 b4:.75 d5:1.5 -:1 | f#5:.75 b4:.75 e5:1.5 -:1 | g5:.75 b4:.75 f#5:1.5 -:1 | a5:.75 b4:.75 f#5:1 e5:.5 -:1")
FAST = line("e5:.5 b4 d5 - f#5 b4 e5 - | g5 b4 f#5 - a5 b4 f#5 -")  # in even steps: halved exactly it stumbles at this speed
TOP = line("e5:1 f#5 g5 a5 | b5:.8 -:3.2")

# A broken beat, soft, with brushes between the strokes.
kick, snare = t.part("kick", level=3.5), t.part("snare", level=0.5, room=-12, hall=-18)
ghost, hats, shake = t.part("brush", level=-11, pan=-0.08), t.part("hat", level=-9, length=0.04, hold=0.02, pan=0.14, late=2), t.part("shaker", level=-10, pan=-0.24, late=3)
cr, rim = t.part("crash", level=-7, hall=-12), t.part("rim", level=-3, room=-8, hall=-10)
def drive(a, b):
    kick.beat(a, b, "X.........X..... X......o..X.....", v=.95), snare.beat(a, b, "....X.......X... ....X.......X...", v=.85)
    ghost.beat(a, b, ".......o.o....o. ..o....o.o.....o", v=.8), hats.beat(a, b, "X.x.x.x.X.x.x.xo", v=.85), shake.beat(a, b, "o.x.o.X.o.x.o.X.", v=.7)
    for q in (15, 23, 27):  # two strokes before it goes twice as fast
        snare.beat(a + q, a + q + 1, "..............xX", v=.7)
def stairs(a, on=True):  # the last bars: everybody on every step, and the stop
    kick.beat(a, a + 2, "X.....x.X.....x.", v=.95).beat(a + 2, a + 3, "X...X...X...X...", v=.95).hit(a + 3, .95)
    snare.beat(a, a + 2, "....X.......X..x", v=.85).beat(a + 2, a + 3, "x...x...x...X.xx", v=.8)
    hats.beat(a, a + 3, "x.x.X.x.x.x.X.x.", v=.85), cr.hit(a + 3, .7)
    if on:
        snare.beat(a + 3, a + 4, "..............xX", v=.7)
drive(0, 28), stairs(28)
kick.beat(32, 63, "X.....x...o.....", v=.8), rim.beat(32, 63, "........X....... ........X.....o.", v=.8)
shake.beat(32, 63, "o.x.o.x.o.x.o.x.", v=.6), ghost.beat(40, 63, ".......o......o.", v=.7)
kick.beat(63, 64, "x...x...x...x...", v=.9), snare.beat(63, 64, "..o...o.o.o.x.xX", v=.7)  # no light in a tunnel: straight on
drive(64, 92), stairs(92, False)
cr.hit(0, .7).hit(64, .8)

bass = t.part("bass", level=2.5, fx=[ducks(0.45)])
def floor(a, lo):
    for i in range(a, a + 28):
        bass.roots(i, i + 1, lo, .8, rhythm=((0, 1.3, 1), (1.75, .4, .55), (2.5, 1.3, .85)) if i % 2 else ((0, 1.3, 1), (2.5, .9, .82), (3.5, .4, .6, 12)))
    bass.roots(a + 28, a + 30, lo, .84, rhythm=((0, .7, 1), (.75, .5, .6), (2, .7, 1), (2.75, .5, .6)))
    bass.roots(a + 30, a + 31, lo, .88, rhythm=((0, .7, 1), (1, .7, 1), (2, .7, 1), (3, .7, 1))).roots(a + 31, a + 32, lo, .85, rhythm=((0, .5, 1),))
floor(0, 33), floor(32, 31), floor(64, 33), bass.roots(63, 64, 31, .88, rhythm=((1, .7, 1), (2, .7, 1), (3, .7, 1)))

# Chords off the beat, below the tune. Not in the tunnel and not in the canon: there others have their octave.
keys = t.part("keys", "tines", level=-2, room=-14, hall=-14, echo=-14, fx=[wander(0.3), ducks(0.2)])
CHOP, STEP = ((0, .8, .9), (1.5, .4, .62), (3.25, .6, .8), (5.5, .5, .7), (6.75, .9, .84)), ((0, .6, 1), (1.5, .4, .7), (2.75, .6, .85))
def chords(a, b, v):
    for x, y, rhythm, every in ((a, a + 24, CHOP, 2), (a + 24, a + 28, STEP, 1), (a + 28, a + 30, ((0, .5, 1), (1.5, .3, .7), (2, .5, 1), (3.5, .3, .7)), 1), (a + 30, a + 31, tuple((i, .6, 1) for i in range(4)), 1), (a + 31, a + 32, ((0, .5, 1),), 1)):
        if x >= b:
            keys.comp(x, y, rhythm, 3, 57, 70, v=v, every=every)
chords(0, 0, .72), chords(64, 88, .76), keys.comp(63, 64, tuple((i, .6, 1) for i in range(4)), 3, 57, 68, v=.72)
keys.comp(64, 80, CHOP, 3, 57, 70, v=.74, every=2)
p = t.part("pad", level=-8, top=1500, a=0.8, d=1.2, hall=-7, spread=0.4)
p.play(32, "a4+c5:64 a4+c5:60", v=(.5, .4))  # the ceiling: what all four floors of the tunnel have in common

# The tune, at every speed by somebody else.
vb = t.part("vibes", level=0, motor=3.6, room=-14, hall=-8, echo=-12, hard=1500)
gt = t.part("guitar", level=0, pan=-0.12, room=-12, hall=-10, echo=-8, ring=1.2, fx=[tone(("bell", 2300, -4, 0.8))])
pl = t.part("pluck", level=0, hall=-9, echo=-9, fx=[ducks(0.15)])
vb.play(0, TUNE.slow(4), v=(.5, .66)).play(16, TUNE.slow(2), v=(.56, .7))
gt.play(32, TUNE.slow(4).up(-14), v=(.5, .66)).play(48, (TUNE.slow(2) + TUNE + FAST + line("e5:1 f#5 g5 a5 | b5:4")).up(-14), v=(.58, .7))
gt.play(64, TUNE.slow(4), v=(.5, .7)).play(80, TUNE.slow(2), v=(.6, .74))
for a in (24, 88):
    pl.play(a, TUNE, v=(.64, .76)).play(a + 4, FAST, v=.76).play(a + 6, TOP, v=.8)
for i in range(4):  # in the holes of the slow one the fast one
    pl.play(4 * i + 67, TUNE.cut(4 * i, 4 * i + 4), v=.56 + .03 * i)
pl.play(80, (TUNE.cut(4, 16) + TUNE.only(*[i for i in range(13) if i != 3]) + TUNE.cut(0, 4)).up(-12), v=(.56, .7))  # one stroke is left out: it would rub against the slow one
vb.play(92, FAST.up(12), v=.46).play(94, TOP.up(12), v=.56)

# A tenth above the bass, down the stairs with it.
st = t.part("strings", level=-3, a=0.4, d=0.8, mute=0.5, hall=-7, spread=0.4)
DOWN = line("g3:4 f#3 e3 d3")
st.play(16, DOWN.slow(2) + DOWN + DOWN.slow(.5) + line("g3:1 f#3 e3 d3 c3:.7 -:3.3"), v=(.5, .64))
st.play(48, (DOWN.slow(2) + DOWN + DOWN.slow(.5) + line("g3:1 f#3 e3 d3 c#3:4")).up(-2), v=(.5, .64))
st.play(64, DOWN.slow(4) + DOWN.slow(2) + DOWN + DOWN.slow(.5) + line("g3:1 f#3 e3 d3 c3:6 -:2"), v=(.5, .6, .68))

lamp = t.part("glass", level=-6, hall=-6, pan=0.3)
for a, m, n in ((31, "b5", 3), (95, "b5", 7)):
    for i in range(1, n + 1):
        lamp.note(a, m, 1, .5 - .03 * i, beat=i)
t.echo.update(beats=0.75, keep=0.4)
t.tail = 4
