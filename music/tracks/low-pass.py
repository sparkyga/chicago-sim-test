"""Low Pass. A race in the air. From up there what is near flies by and what is far hardly moves, and it is all the same city: one figure of four notes, long, short, middle, middle,
runs at several speeds at once: in the plucked line (near), in the bass, in the strings, and up high in a few lights on the ground, which pass slowly. When the plane pulls up
(bar 20) the figure slows down and the strings go on alone, in a dive (bar 32) it gets faster and faster until the ground is there, and the filter opens."""
from studio import *

t = Track("Low Pass", bpm=156, key="Gb major", seed=156, loud=-16, kind="groove", where="air water:.3 lake:.3", doing="race", line="Lower than anybody asked for")

GROUND = "| Bmaj9 | . | Ebm9 | . | Abm11 | . | Gbmaj9/Bb | Db9sus4 |"
LOW1, UP1, HIGH1, DIVE1, LOW2, UP2, HIGH2, DIVE2, LOW3, END = 4, 20, 24, 32, 36, 60, 62, 70, 74, 90
t.section("off", 0)
t.chords("| Bmaj9 | . | Db9sus4 | . |")
t.section("low", LOW1)
t.chords(GROUND + " x2")
t.section("up", UP1)
t.chords("| Bmaj9 | . | Db9sus4 | . |")
t.section("high", HIGH1)
t.chords("| Gbmaj9 | . | Ab6/Gb | . | Bmaj9/Gb | . | Abm11/Gb | . |")
t.section("dive", DIVE1)
t.chords("| Db9sus4 | . | . | . |")
t.section("low", LOW2)
t.chords(GROUND + " x3")
t.section("up", UP2)
t.chords("| Bmaj9 | . |")
t.section("high", HIGH2)
t.chords("| Ebm9 | . | Db6/Eb | . | Bmaj9/Eb | . | Db9sus4/Eb | . |")
t.section("dive", DIVE2)
t.chords("| Db9sus4 | . | . | . |")
t.section("low", LOW3)
t.chords(GROUND + " x2")
t.section("away", END)
t.chords("| Bmaj9 | . | Ebm9 | . | Gbmaj9 | . | . | . |")
LOW = ((LOW1, UP1), (LOW2, UP2), (LOW3, END))
OPEN = [sweep((0, 500), (LOW1, 1700), (UP1, 2300), (UP1 + 3, 850), (DIVE1, 700), (LOW2 - .1, 2200), (LOW2, 2600), (UP2, 3000), (UP2 + 1.5, 850), (DIVE2, 700), (LOW3 - .1, 2600), (LOW3, 3000), (END, 3600), (END + 5, 380), (END + 8, 300))]

# The figure, 3 : 1 : 2 : 2, its answer from above, and what they grow into.
K = "Gb major"
UP, DOWN = line("5:3 1':1 7:2 3':2", K), line("3':3 2':1 1':2 5:2", K)
REST = line("3':3 2':1 2':4", K)
HIGHER, BACK = line("7:3 3':1 2':2 5':2", K), line("5':3 3':1 2':2 1':2", K)
PEAK = line("5':3 6':1 5':2 3':2 | 3':3 5':1 6':2 1'':2 | 1'':3 7':1 5':2 3':2 | 3':3 2':1 2':4", K)

kick = t.part("kick", level=3.5, loose=3)
sn = t.part("clap", level=-2, room=-10, hall=-15, loose=4, pan=0.04)
br = t.part("rim", level=-8, room=-12, loose=5, pan=-0.3)
ride = t.part("ride", level=-7.5, wash=.35, pan=0.25, room=-14, hall=-16, loose=5)
hat = t.part("hat", level=-11, length=0.03, dark=1.2, pan=-0.25, loose=5)
for a, b in ((0, LOW1), *LOW):
    kick.beat(a, b, "X.........X..... X..o......X.....", v=.95)
    sn.beat(a, b, "....X.......X...", v=.85)
    br.beat(a, b, ".......o........ .......o.x......", v=.8)
    hat.beat(a, b, "x.o.x.o.x.o.x.oo", v=.7)
for a, b, v in ((LOW1 + 8, UP1, .6), (HIGH1, DIVE1, .4), (LOW2, UP2, .65), (HIGH2, DIVE2, .4), (LOW3, END, .7)):
    ride.beat(a, b, "x.o.x.o.x.o.x.o.", v=v)
for a, b in ((UP1, DIVE1), (UP2, DIVE2)):
    kick.beat(a, b, "x...............", v=.6)
kick.beat(END, END + 4, "x...............", v=.6)
cr = t.part("crash", level=-7, hall=-10)
for x, v in ((0, .5), (LOW1, .6), (UP1, .5), (LOW2, .9), (UP2, .5), (LOW3, .9), (END, .8)):
    cr.hit(x, v)
up = t.part("swell", "crash", level=-13, seconds=0.4, rise=4.5, hall=-10, fx=[tone(("high", 4500, -5))])
for x in (LOW2, LOW3):
    up.hit(x - 2.95, .85)

# Near: sixteenths. In a dive the ground comes up: the same figure twice as fast, and twice as fast again.
near = t.part("near", "guitar", level=-1.5, mute=.55, hall=-10, echo=-12, pan=0.1, spread=0.5, loose=5, fx=OPEN + [ducks(0.15)])
RIFF = UP.slow(.25) + DOWN.slow(.25)
CLIMB, TOP, OVER = HIGHER.slow(.25) + BACK.slow(.25), PEAK.cut(0, 16).slow(.25), PEAK.cut(16, 32).slow(.25)
for a, some in ((0, (RIFF,)), (LOW1, (RIFF, RIFF, RIFF, CLIMB)), (LOW2, (RIFF, RIFF, CLIMB, RIFF, TOP, OVER)), (LOW3, (CLIMB, RIFF, TOP, OVER))):  # it goes where the strings go, four times as fast
    for i, r in enumerate(some):
        near.play(a + 4 * i, r * int(16 / r.long), v=.62, up=-12, long=.85)
for d in (DIVE1, DIVE2):
    near.play(d, UP, v=.5, up=-12).play(d + 2, UP.slow(.5), v=.58, up=-12).play(d + 3, RIFF, v=(.62, .74), up=-12)
for u in (UP1, UP2):
    near.play(u, RIFF, v=.6, up=-12).play(u + 1, UP.slow(.5), v=.54, up=-12)
near.play(UP1 + 2, DOWN, v=.46, up=-12).play(END, RIFF.cut(0, 2), v=.6, up=-12).play(END + 2, DOWN, v=.46, up=-12)

# A little further: the bass, in eighths.
b = t.part("bass", level=2, loose=4, fx=[ducks(0.5)])
for x, y in ((0, LOW1), *LOW):
    b.roots(x, y, 28, .82, rhythm=((0, 1.4, 1), (1.5, .4, .7), (2, .9, .8, 7), (3, .9, .82, 12)))
for x, y in ((UP1, LOW2), (UP2, LOW3), (END, END + 8)):
    b.roots(x, y, 28, .5, long=.95)

b.notes = [(at, pitch("db3") if m % 12 == 5 and t.chord_at(at).name == "Gbmaj9/Bb" else m, *more) for at, m, *more in b.notes]

# Further: the strings, in quarters. Up high they take twice as long.
s = t.part("strings", level=0, a=0.10, d=0.5, mute=0.55, hall=-7, sky=-15, spread=0.35, pan=-0.05, fx=[tone(("bell", 2900, -5, 0.8))])
s.play(LOW1 + 8, UP + DOWN + UP + REST, v=(.5, .62, .52))
s.play(HIGH1, UP.slow(2) + DOWN.slow(2), v=(.42, .54, .44), up=-12)
s.play(LOW2, UP + DOWN + UP + REST, v=(.56, .64, .56)).play(LOW2 + 8, HIGHER + BACK + UP + REST, v=(.58, .68, .56)).play(LOW2 + 16, PEAK, v=(.62, .74, .6))
s.play(HIGH2, UP.slow(2) + DOWN.slow(2), v=(.42, .54, .44), up=-12)
s.play(LOW3, HIGHER + BACK + UP + REST, v=(.6, .7, .6)).play(LOW3 + 8, PEAK, v=(.64, .76, .6))
s.play(END, UP.slow(2), v=(.55, .4))
# When it gets fast, a piano strikes what the strings hold.
pi = t.part("piano", level=-0.5, felt=.1, room=-13, hall=-12, pan=0.12, spread=0.2, loose=5, fx=[ducks(0.15)])
pi.play(LOW2 + 16, PEAK, v=(.6, .72, .6)).play(LOW3, HIGHER + BACK + UP + REST, v=(.62, .7, .62)).play(LOW3 + 8, PEAK, v=(.66, .78, .62)).play(LOW3, HIGHER + BACK + UP + REST, v=(.5, .6, .5), up=-12).play(LOW3 + 8, PEAK, v=(.54, .66, .5), up=-12)

# Up there the ground is a few lights that pass slowly.
far = t.part("lights", "harp", level=-4, ring=1.3, hall=-5, sky=-9, echo=-9, pan=0.2, spread=0.5)
far.play(HIGH1, UP + line("3':3 2':1 1':2 6:2", K) + UP + DOWN, v=(.4, .5, .42)).play(HIGH2, (UP + DOWN) * 2, v=(.4, .5, .42))
far.play(END + 2, UP.slow(2) + DOWN.slow(2), v=(.46, .26))

# Air: soft saws under the filter. What can stay stays.
air = t.part("air", "saws", level=-5, a=0.03, d=0.35, cut=3200, opens=1.2, cents=8, spread=0.5, hall=-10, fx=OPEN + [chorus(0.5), ducks(0.5)])
CLOSE = {"Bmaj9": "gb3+bb3+db4+eb4", "Ebm9": "gb3+bb3+db4", "Abm11": "gb3+cb4+eb4", "Gbmaj9/Bb": "gb3+ab3+db4", "Db9sus4": "gb3+ab3+cb4+eb4", "Gbmaj9": "gb3+bb3+db4", "Ab6/Gb": "ab3+c4+eb4", "Bmaj9/Gb": "gb3+bb3+eb4",
         "Abm11/Gb": "ab3+cb4+eb4", "Db6/Eb": "f3+ab3+bb3", "Bmaj9/Eb": "gb3+bb3+db4", "Db9sus4/Eb": "gb3+ab3+cb4"}
for x, y, c in t.spans():
    air.play(x / 4, line(f"{CLOSE[c.name]}:{y - x}", meter=999), v=.5)
air.ride((0, 0), (END, 0), (END + 4, -5), (END + 8, -24)), b.ride((0, 0), (END, 0), (END + 4, -4), (END + 8, -24))
t.echo.update(beats=0.75, keep=0.36)
t.tail = 5
