"""Green to Ashland. On wheels, down a long street, and every light turns green just in time. The road is a pulse in eighths that never stops. The lights are four notes of a
guitar, three eighths apart, near ones louder than far ones; they come a little early and against the beat, and a flute answers, for the wind. Under a viaduct (bar 36) it gets dark,
and a cello sees the same four lights slowly and from below. After it (bar 46) the band falls into step with them and they do not stop after four any more: a green wave, light after
light up to the horizon. At Ashland the fourth one stays red."""
from studio import *

t = Track("Green to Ashland", bpm=110, key="E major", seed=110, loud=-17.5, kind="groove", where="busy home:.8 lake:.7 river:.6 park:.5", hour="day gold night dawn:.7 late:.5", doing="ride", line="Every light, all the way")

ROAD = "| Amaj9 | . | B6/A | . | G#m7 | . | C#m9 | . | F#m9 | . | G#m7 | . | Amaj9 | . | B9sus4 | . |"
ONE, TWO, DARK, WAVE, END = 4, 20, 36, 46, 62
t.section("rolling", 0)
t.chords("| Amaj9 | . | B9sus4 | . |")
t.section("against the beat", ONE)
t.chords(ROAD)
t.section("faster", TWO)
t.chords(ROAD)
t.section("viaduct", DARK)
t.chords("| Cmaj9 | . | . | . | D69 | . | . | . | B9sus4 | . |")
t.section("in step", WAVE)
t.chords(ROAD)
t.section("Ashland", END)
t.chords("| Amaj9 | . | B6/A | . | Amaj9 | . | . |")
RED = END + 4 + 4.5 / 4  # where the fourth light should come
t.tempo((0, 109.5), (TWO, 110), (DARK, 110), (WAVE, 111.5), (END, 111.5), (END + 6, 110))

kick = t.part("kick", level=1, click=0.07)
kick.beat(ONE, TWO, "x.......x.......", v=.75).beat(TWO, DARK, "x.....o.x.......", v=.82)
kick.beat(DARK, DARK + 8, "x...............", v=.45).beat(WAVE, END + 4, "x.....x.....x.....x.....x.....o.", v=.92)
sn = t.part("brush", level=-8, room=-9, hall=-14, pan=0.06)
sn.beat(ONE, DARK, "....x.......x...", v=.8).beat(WAVE, END + 4, "....x.......x..o", v=.95)
hat = t.part("hat", level=-13, length=0.028, dark=1.3, pan=0.2, late=2)
hat.beat(0, TWO, "o...x...o...x...", v=.75).beat(TWO, DARK, "o.o.x.o.o.o.x.o.", v=.8).beat(DARK + 6, END + 4, "o.o.x.o.o.o.x.o.", v=.85)
sh = t.part("shaker", level=-16, pan=-0.3, late=3)
sh.beat(TWO, DARK, "x.o.X.o.x.o.X.oo", v=.7).beat(WAVE, END + 4, "x.o.X.o.x.o.X.oo", v=.8)
up = t.part("swell", "crash", level=-13, seconds=0.5, rise=4.2, hall=-10)
up.hit(WAVE - 2.05, .7)
cr = t.part("crash", level=-12, hall=-12)
cr.hit(TWO, .45).hit(WAVE, .8)

# The road.
pulse = t.part("pulse", "saws", level=-5, a=0.004, d=0.09, cut=2600, opens=1.2, cents=6, sweep=.2, spread=0.35, room=-14, hall=-15,
               fx=[sweep((0, 700), (ONE, 900), (TWO, 1100), (DARK - .5, 1600), (DARK + .2, 300), (WAVE - 4, 380), (WAVE - .1, 1500), (WAVE, 1700), (END, 2300), (END + 5, 1500)), chorus(0.35), ducks(0.22)])
pulse.arp(0, WAVE, "0! 1 2 0! 1 2 0! 1", 0.5, 3, 50, 66, v=.5, long=.34)
pulse.arp(WAVE, RED, "0! 1 2 0! 1 2 0! 1 2 0! 1 2 0! 1 2 1", 0.5, 3, 50, 66, v=.54, long=.34)
pulse.notes = [(at, pitch("c#4") if WAVE + 6 <= at / 4 < WAVE + 8 and m == pitch("d#4") else m, *more) for at, m, *more in pulse.notes]
pulse.ride((0, -1), (TWO, 0), (DARK - .2, 0), (DARK + .5, -5), (WAVE - 3, -5), (WAVE, 1), (END + 4, 0))
b = t.part("bass", level=0, fx=[ducks(0.4)])
b.roots(0, ONE, 28, .5, rhythm=((0, 3.4, 1), (3.5, .4, .6)))
b.roots(ONE, DARK, 28, .72, rhythm=((0, 1.3, 1), (1.5, .4, .6), (2, 1.3, .9), (3.5, .4, .65, 12)))
b.roots(DARK, WAVE, 28, .5, long=.96)
b.roots(WAVE, END + 4, 28, .78, rhythm=((0, 1.35, 1), (1.5, 1.35, .9), (3, 1.35, .95), (4.5, 1.35, .9), (6, .9, .9), (7, .4, .65, 7), (7.5, .4, .7, 12)), every=2)
b.note(END + 4, "a1", 4.4, .6)
b.ride((0, -2), (ONE - .1, -2), (ONE, 0), (DARK - .1, 0), (DARK, -6), (WAVE - .1, -5), (WAVE, 0))

# The lights.
g = t.part("guitar", level=0, room=-15, hall=-9, echo=-9, pan=-0.12, spread=0.2)
FOUR = ("f#4 b4 g#4 c#5", "f#4 b4 g#4 c#5", "g#4 c#5 b4 e5", "b4 e5 c#5 f#5")
ON = ("f#4 b4 g#4 c#5 b4", "d#5 c#5 f#5 d#5 g#5", "f#5 b4 d#5 g#4 b4", "c#5 b4 e5 c#5 g#5", "g#4 c#5 a4 e5 c#5", "f#5 d#5 g#5 f#5 b5", "b5 e5 g#5 c#5 e5", "f#5 e5 a5 f#5 c#6")


def lights(p, bar, notes, v=.6, early=0.0, up=0, far=.9, long=2.8):
    for i, n in enumerate(notes.split()):
        p.note(bar, pitch(n) + up, long, v * far ** i, beat=i * 1.5 - early)


lights(g, 0, FOUR[2], .52)
for a, v in ((ONE, .56), (TWO, .6)):
    for i, f in enumerate(FOUR):
        lights(g, a + 4 * i, f, v + .02 * i, .5)
far = t.part("far lights", "tines", level=-6, hall=-5, echo=-12, pan=0.3, spread=0.3)
for i, f in enumerate(ON):
    lights(g, WAVE + 2 * i, f, .6 + .01 * i, far=1.0, long=2.0)
    lights(far, WAVE + 2 * i, f, .46 + .01 * i, -1.5, up=12 if i < 6 else 0, far=1.0, long=1.6)  # one light behind: the other side of the street
lights(g, END, FOUR[0], .58), lights(g, END + 2, FOUR[1], .46), lights(g, END + 4, " ".join(FOUR[0].split()[:3]), .56, long=5)

# The wind.
f = t.part("flute", level=-2, room=-14, hall=-7, echo=-14, pan=0.25)
f.play(ONE + 2, "-:.5 d#5 c#5 d#5 b4:1.5 g#4:.5 | f#4:3 -:1", v=(.45, .5, .4)).play(ONE + 6, "-:.5 d#5 e5 g#5 f#5:1.5 e5:.5 | d#5:3 -:1", v=(.45, .55, .42))
f.play(ONE + 10, "-:.5 f#5 g#5 f#5 d#5:1.5 b4:.5 | c#5:3 -:1", v=(.48, .55, .42)).play(ONE + 14, "-:.5 e5 f#5 e5 c#5:1.5 b4:.5 | a4:3 -:1", v=(.46, .5, .4))
f.play(TWO + 2, "-:.5 d#5 f#5 d#5 b4:1 d#5:.5 f#5 | g#5:3 -:1", v=(.48, .58, .45)).play(TWO + 6, "-:.5 g#5 f#5 e5 d#5:1 e5:.5 g#5 | b5:3 -:1", v=(.5, .62, .5))
f.play(TWO + 10, "-:.5 b5 g#5 f#5 d#5:1.5 f#5:.5 | g#5:3 -:1", v=(.55, .58, .45)).play(TWO + 14, "-:.5 a5 f#5 e5 c#5:1.5 e5:.5 | f#5:3 -:1", v=(.52, .55, .4))
f.play(WAVE + 6, "-:.5 g#5 f#5 e5 d#5:1 e5:.5 g#5 | b5:3 -:1", v=(.5, .6, .5)).play(WAVE + 10, "-:.5 b5 g#5 f#5 d#5:1.5 f#5:.5 | b5:3 c#6:1 | b5:4 | g#5:3 -:1", v=(.55, .64, .5))

# A line that goes down one step every few bars, and the second time climbs one every two.
s = t.part("strings", level=-8, a=0.9, d=1.4, hall=-6, spread=0.3, mute=0.5)
s.play(0, "e4:24 d#4:16 c#4:16 b3:16 a3:8", v=(.3, .34))
s.play(TWO, "c#4:8 d#4:16 e4:16 f#4:8 g#4:8 a4:8", v=(.35, .6))
s.play(DARK, "b3+g4:16 a3+f#4:16 a3+e4:4 a3+f#4:4", v=(.4, .3, .6))
s.play(WAVE, "c#4+c#5:8 d#4+d#5:16 e4+e5:16 f#4+f#5:8 g#4+g#5:8 a4+a5:8", v=(.45, .65))

# Under the viaduct.
c = t.part("cello", level=-1, hall=-4, sky=-12, pan=-0.05)
c.play(DARK, "d4:3 g4 e4 a4:5 -:2 | e4:3 a4 f#4 b4:5 -:2", v=(.45, .55))
t.echo.update(beats=1.5, keep=0.34)
t.tail = 6
