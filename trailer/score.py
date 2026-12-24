"""The music of the film of three minutes, on the clock of tempo.py: bar n begins at second 2n, 120 beats a minute.

The tune is the one of the first film (TUNE in music.py). There it goes round; here it grows up. It is told slowly at dawn, played by everybody at Wrigley Field, sung high over the city,
handed from one instrument to the next at the games, turned dark for the races without changing a note (the chords change), danced in threes in the cinema, and comes home a tone higher.

    0    dawn             A minor to C      74.5 journal, three notes for three lines
    7    first steps      C                 77   it is Chicago out there   B flat, climbing
    16   the way          A minor, C at 20  83   yours, D
    24   wheels           F, A flat at 32   87   night, D. Last chord at 89
    36   people           B flat            91   silence, one dry note at 92
    43   games            G, C at 52
    59   races            A minor
    67   quests           D minor, from 70 to 74.5 in threes

    .venv/bin/python trailer/score.py [out.wav]     play, check, picture beside it    --check only reads the score    --stems folder    --only part part

It is played by the studio of the game's songs (music/studio) and read by their checks (music/check.py). What is different: the time is exact, nothing evens out the quiet places,
and four moments happen to the whole band at once (SCENES).
"""
import argparse
import os
import subprocess
import multiprocessing as mp
import sys
import time
from pathlib import Path

for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"):
    os.environ.setdefault(k, "1")  # four parts are played at a time

import numpy as np  # noqa: E402
from scipy.signal import resample_poly  # noqa: E402

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "music"))
import check  # noqa: E402
from studio import *  # noqa: E402,F403
from studio import desk, master, rooms  # noqa: E402
from studio.dsp import band, db, dice, eq  # noqa: E402
from studio.theory import chord  # noqa: E402

SECONDS = 185.0
LAST = 184.0  # the dry note after the joke

t = Track("One Day", bpm=120, key="C major", seed=1837, loud=-14, kind="groove", line="The film")
t.tail = 1.0


def harmony(beat, *names, each=4):
    """Chords that do not begin with a bar."""
    for i, c in enumerate(names):
        t.harmony.append((beat + i * each, chord(c)))
    t.harmony.sort(key=lambda h: h[0])


def inside(self, a, b, n=4, lo=52, hi=76, rub=False, top=None):
    """Voicings only for the chords between a and b: a range that is too narrow for a chord of some other chapter does not matter."""
    m, out, near = self.track.meter, [], None
    for x, y, c in self.track.spans():
        if y > a * m + 1e-6 and x < b * m - 1e-6:
            near = voicing(c, n, lo, hi, near, top, rub)
            out.append((max(x, a * m), min(y, b * m), near))
    return out


desk.Part._inside = inside

t.section("dawn", 0), t.section("steps", 7), t.section("way", 16), t.section("wheels", 24), t.section("up", 32), t.section("people", 36), t.section("games", 43)
t.section("races", 59), t.section("quests", 67), t.section("Chicago", 77), t.section("yours", 83), t.section("night", 87)
t.chords("| Am9 | . | Em7/G | Fmaj7 | Cmaj9 | Dm11 | G13sus4 |")
t.chords("| Cmaj9 | Am9 | Fmaj9 | Cmaj9/E | Dm9 | G9sus4 | Fmaj9 Dbmaj9 | Dbmaj9 Fmaj9 | G9sus4 |")  # 13.5 to 14.5 is under water
t.chords("| Am9 | Fmaj9 | Dm9 | G9sus4 | Cmaj9 | Am9 | Fmaj9 | Gm9 C9sus4 |")
t.chords("| Fmaj9 | Dm9 | Bbmaj9 | C9sus4 | Gm9 | Am7 | Bbmaj9 | C9sus4 Eb9sus4 |")
t.into("Ab major", 31.5, 35)
t.chords("| Abmaj9 | Eb/G | Dbmaj9 | F9sus4 |")
t.into("Bb major", 35, 42)
t.chords("| Bbmaj9 | Gm9 | Ebmaj9 | F9sus4 | Ebmaj9 | Cm9 | Am7 D9sus4 |")
t.into("G major", 42, 51)
t.chords("| G6 | Em9 | Cmaj9 | Am9 D9sus4 | Gmaj9 | Em9 | Cmaj9 | Am9 D9sus4 | G9sus4 |")
t.chords("| Cmaj9 | Am9 | Fmaj9 | Dm9 G9sus4 | Cmaj9 | Fmaj9 | E7sus4 |")
t.chords("| Am | Am9 | G6 | Fmaj9 | Dm9 | Em7 | Fmaj9 G6 | Cmaj9 |")
t.into("D minor", 67, 77)
t.chords("| Dm9 | Bbmaj9 | . |")
harmony(280, "Dm9", "Gm9", "Am7", "Bbmaj9", "F/A", "Gm9", each=3)
harmony(298, "Bbmaj9")
harmony(302, "C9sus4")
harmony(306, "Dm9")
t.into("Bb major", 77, 81.5)
t.chords("| Bbmaj9 | Gm11 | Ebmaj9 | F6/A | Bbmaj9 C6 | Dm7 A9sus4/E |", at=77)
t.into("D major", 82.5, 93)
t.chords("| Dmaj9 | Bm9 | Gmaj9 | Em9 A9sus4 | Gmaj9 | A9sus4 | Dmaj9 | . | . |")
t.chords("| D5 |")
t.bars = 92

# The tune, and what answers it.
TUNE = line("-:.5 b4 e5:.75 g4:1.25! d5:1 | a4:1.75 d5:.75 e5:.5 b4:1 | -:.5 a4 g5:.75 c5:1.25! e5:1 | a4:1.75 c5:.75 d5:1.5")
ANSWER = line("f5:1.5 e5:.5 a4:.75 c5:1.25 | g5:1.5 e5:.5 b4:.75 d5:1.25 | a5:1.5 g5:.5 c5:.75 e5:1.25 | c6:1 a5:.5 g5 d5:2")
SLOW = TUNE.slow(2)

# ------------------------------------------------------------------ drums --
GROOVE = [(20, 23.75), (24, 32), (43, 57), (60, 62), (63, 66), (83, 86), (87, 89)]
kick = t.part("kick", level=4, loose=1.5)
kick.beat(9, 10, "x.......o.......", v=.5, click=.03).beat(10, 13, "x...o...x...o...", v=.5, click=.05).rest(12, 13)
kick.hit(11, .75, beat=1).hit(13, .9, beat=2, length=1.6)
kick.beat(19, 20, "x...x...x.x.....", v=.6)
for a, b in GROOVE:
    kick.beat(a, b, "X...X...X...X...", v=.95)
kick.hit(32, .95, length=1.5).beat(36, 41, "x.........o.....", v=.42, click=.03)
kick.hit(42, .5, beat=2, click=0).hit(42, .45, beat=2.75, click=0).hit(42, .55, beat=3.25, click=0)  # the pitcher's heart
kick.beat(57, 59, "x...x...x...x...x...x...x.x.x.x.", v=.8)
kick.hit(59, .8, length=1.5).hit(66, 1, length=1.4)
kick.beat(80, 81, "x...o...x...o...", v=.5, click=.05).beat(81, 82, "x...x...x...x...", v=.65).beat(82, 83, "x...x...x.x.x.xx", v=.75)
kick.hit(89, 1, length=1.6)
clap = t.part("clap", level=-1, room=-10, hall=-15, loose=1.5)
for a, b in ((20, 23.75), (24, 32), (43, 57), (60, 62), (63, 66), (83, 86), (87, 89)):
    clap.beat(a, b, "....X.......X...", v=.9)
clap.beat(82, 83, "........o...o.xx", v=.7).beat(58, 59, "........o.o.xxxX", v=.6)
hats = t.part("hat", level=-7.5, length=0.055, hold=0.045, pan=0.12, late=2, loose=3)
for a, b in GROOVE:
    hats.beat(a, b, "..x...X...x...X.", v=.9)
hats.beat(44, 57, "............o..o", v=.6)
shake = t.part("shaker", level=-8.5, pan=-0.22, late=3, loose=3)
shake.beat(10, 13, "o.x.o.x.o.x.o.x.", v=.6).beat(16, 17, "o...o...o...o...", v=.5).beat(17.5, 20, "x.o.x.o.x.o.x.oo", v=.65).beat(36, 41, "..o...x...o...x.", v=.5)
for a, b in GROOVE:
    shake.beat(a, b, "x.o.X.o.x.o.X.oo", v=.8)
shake.beat(60, 66, "xoxoXoxoxoxoXoxo", v=.7).beat(80, 83, "x.o.X.o.x.o.X.oo", v=.6)
low, high = t.part("conga low", "conga", level=-5, m=55, pan=-0.3, room=-12, loose=3), t.part("conga high", "conga", level=-7, m=62, pan=0.3, room=-12, loose=3)
for a, b in ((25, 32), (44, 57), (63, 66), (84, 86), (87, 89)):
    low.beat(a, b, "......x........x .......x......xo", v=.8)
    high.beat(a, b, "...x......x..o.. ..x.......xx....", v=.75)
low.beat(19, 20, "............x.xx", v=.8).beat(35.5, 36, "........", v=.5)
high.beat(19, 20, "........o.x...x.", v=.7).beat(41, 42, "..........o.x.xo", v=.6)
tom = t.part("tom", level=-4, m=45, room=-12, hall=-12, loose=2)
tom.beat(57, 59, "........x.....x.x..x..x.x.x.xxxx", v=.8).beat(62.5, 63, "x.x.x.xx", v=.8).beat(31.5, 32, "x..x..xx", v=.6).beat(81.5, 83, "o.....o.x..x..x.x.x.xxxx", v=.8)
rim_ = t.part("rim", level=-9, pan=0.35, room=-10, loose=3)
rim_.beat(24, 32, "...x......x.... ...x..o...x....o".replace(" ", "."), v=.7).beat(46, 57, "...x..o...x....o", v=.7).beat(36, 41, "....o.......o..o", v=.45)
tick_ = t.part("tick", level=-13, pan=0.25, room=-8, loose=2)
tick_.beat(16, 17, "x...x...x...x...", v=.6).beat(17.5, 19, "x.o.x.o.x.o.x.o.", v=.5)
tick_.beat(69.5, 74.5, "x.o.", v=.5)  # the projector, together with the real one
crash_ = t.part("crash", level=-7, hall=-12, loose=2)
for b, v in ((20, .8), (24, .6), (31, .5), (32, .7), (43, .9), (45, .5), (52, .7), (60, .85), (63, .7), (66, .8), (83, .85), (85, .45), (87, .9), (89, .9)):
    crash_.hit(b, v)
swell = t.part("swell", "crash", level=-10, seconds=0.4, rise=2.6, hall=-10)
swell.hit(2.7, .8).hit(18.7, .6).hit(30.7, .7).hit(57.7, .8).hit(81.7, .8).hit(12.3, .5)

# ------------------------------------------------------------------- bass --
WALK = ((0, .62, 1), (.75, .3, .64), (1.5, .55, .82), (2.5, .42, .72, 7), (3.5, .42, .74)), ((0, .62, 1), (.75, .3, .64), (1.5, .42, .8, 12), (2, .4, .7), (2.75, .3, .62), (3.5, .42, .76))
RUN = ((0, .4, 1), (.5, .2, .6), (.75, .2, .7), (1, .4, .8, 12), (1.5, .2, .62), (1.75, .2, .7), (2, .4, .9), (2.5, .2, .6), (2.75, .2, .7), (3, .4, .8, 12), (3.5, .2, .66), (3.75, .2, .74))
TWICE = (22 + 1, 31, 46, 50, 55)  # bars with two chords
bass = t.part("bass", level=2.5, loose=1.5, fx=[ducks(0.55)])
for a, b in GROOVE:
    for i in range(a, int(np.ceil(b))):
        two = i in TWICE or i == 65
        bass.roots(i, min(b, i + 1), 28, .82, rhythm=RUN if 60 <= i < 66 else ((0, .62, 1), (.75, .3, .64), (1.5, .4, .8), (2, .62, .95), (2.75, .3, .64), (3.5, .42, .76)) if two else WALK[i % 2])
bass.rest(56.75, 57).roots(57, 58, 28, .8, rhythm=((0, .4, 1), (1, .4, .8), (2, .4, .9), (3, .4, .9))).roots(58, 59, 28, .85, rhythm=((0, .3, 1), (.5, .3, .7), (1, .3, .8), (1.5, .3, .7), (2, .3, .9), (2.5, .3, .8), (3, .3, .95), (3.5, .3, .9)))
bass.roots(81, 83, 28, .7, rhythm=((0, .7, 1), (1, .7, .8), (2, .7, .95), (3, .7, .9)))
bass.roots(66, 67, 28, .85, long=.8)
deep = t.part("deep", "bass", level=-3, open=0.6, a=0.15, d=0.5, loose=3)
deep.roots(1, 7, 28, v=(.36), long=.95).roots(32, 36, 28, v=.55, long=.95).roots(59, 60, 28, v=.6, long=.9).roots(62, 63, 28, v=.6, long=.9)
deep.note(4, "c1", 7.5, .6).note(6, "g1", 3, .6).note(13, "db2", 3.6, .5, beat=2).note(67, "d2", 7, .3).note(74, "bb1", 7, .32, beat=2)
deep.roots(78, 81, 28, v=.45, long=.95).note(89, "d2", 8.5, .7)
up = t.part("upright", level=-2, room=-12)
up.roots(9, 12, 31, .5, rhythm=((0, .9, 1), (2, .9, .8, 7))).roots(17.5, 19, 31, .45, rhythm=((0, .8, 1), (2, .8, .8)))
up.roots(36, 41, 31, .55, rhythm=((0, 1.3, 1), (1.5, .4, .6), (2.5, .9, .8, 7))).roots(41, 42, 31, .5, rhythm=((0, 1.5, 1), (2, 1.5, .8)))
for i in range(6):  # one, and nobody on two and three
    b = 280 + 3 * i
    up.note(0, 28 + (t.chord_at(b).bass - 28) % 12 + (12 if (t.chord_at(b).bass - 28) % 12 < 3 else 0), 1.6, .5, beat=b)

# ----------------------------------------------------------------- chords --
FEEL = ((0, .55, .72), (.75, .35, .55), (1.5, 1.0, .82), (2.75, .35, .55), (3.5, .4, .7)), ((.75, .4, .62), (1.5, 1.1, .82), (2.75, .35, .55), (3.5, .4, .66))
keys = t.part("keys", "tines", level=-2.5, room=-14, hall=-13, loose=4, fx=[wander(0.3), ducks(0.22)])
keys.hold(4, 7, 4, 52, 71, v=.4).comp(9, 13, ((0, 1.4, .8), (2.5, .8, .6)), 3, 55, 71, v=.55)
for a, b in ((20, 23.75), (24, 32), (43, 56), (83, 86), (87, 89)):
    for i in range(a, int(np.ceil(b))):
        keys.comp(i, min(b, i + 1), FEEL[i % 2], 4, *((57, 74) if 24 <= i < 28 or 52 <= i < 56 or i >= 83 else (53, 70)), v=.8)
keys.rest(43, 45).hold(43, 45, 4, 53, 70, v=.7)
keys.comp(36, 41, ((0, .9, .8), (1.5, .6, .6), (2.5, 1.1, .7)), 3, 53, 69, v=.5).hold(41, 42, 4, 53, 70, v=.45).hold(42, 42.5, 4, 53, 70, v=.5)
piano_ = t.part("piano", level=-1.5, room=-12, hall=-14, loose=4, fx=[ducks(0.16)])
CHOP = ((0, .35, .8), (.75, .35, .66), (1.5, .6, .86), (2.5, .32, .62), (3.25, .5, .8))
for a, b in ((28, 31.5), (52, 56), (60, 62), (63, 65)):
    piano_.comp(a, b, CHOP, 4, 60, 77, v=.8)
piano_.comp(43, 45, ((0, 1.8, 1), (2.5, .6, .7)), 4, 53, 74, v=.8)
for i, c in enumerate(("d4 f#4 a4 e5", "f#4 a4 c#5 f#5", "d4 f#4 a4 b4", "f#4 a4 d5 a5")):  # clothes: a chord a beat, each higher
    piano_.chord(83, "a3 " + c, .45, .78, .004, beat=i)
piano_.comp(84, 86, CHOP, 4, 57, 76, v=.8).comp(87, 89, CHOP, 4, 59, 78, v=.85)
piano_.chord(89, "d2 a2 f#3 a3 e4 a4", 9, .85, .012)
for i in (1, 2, 3):  # three lights
    piano_.chord(59, "a2 e3 a3", .4, .7 + .05 * i, .002, beat=i)
piano_.chord(60, "a2 e3 a3 e4 a4", .5, 1, .002)
felt = t.part("felt", level=0, room=-14, hall=-5, pedal=True)
felt.chord(1, "a2 e3 c4", 4, .36, .05).chord(2, "g2 d3 b3", 4, .34, .05).chord(3, "f2 c3 a3", 4, .38, .05).chord(4, "c2 g2 e3 b3", 4, .62, .012).chord(6, "g2 d3 f3 c4", 4, .62, .012)
felt.play(1, SLOW.cut(0, 24), v=(.34, .5, .56))
felt.chord(67, "d2 a2 f3", 7, .25, .09)
for i in range(4):  # rain: small broken chords that always fall
    felt.arp(77 + i, 78 + i, "3 2 1 0 3 2 1 0" if i % 2 == 0 else "3 1 2 0 3 1 2 0", .5, 4, 62, 82, v=.42 - .03 * i)

# ------------------------------------------------------------- who sings --
pl = t.part("pluck", level=0, hall=-9, echo=-10, loose=3, fx=[ducks(0.13)])
pl.play(7, "c5:.5 g4 b4 e5 -:.5 g4:.5 d5:1 | c5:.5 g4 b4 e5 -:.5 a4:.5 b4:1", v=.46)
pl.play(9, TUNE.cut(0, 8), v=.52).play(11, "a5:.75! -:.25 d5:.5! f5 a5 c6 -:1", v=.6)  # off the ground, down again
pl.play(12, "g4:1 a4 c5 d5", v=(.5, .72)).play(13, "g5:1", v=.75)  # the ladder, and nothing under the feet
pl.play(14.5, "c5:.25 e5 g5 a5 c6:1", v=.62).play(15, "-:1 d5:.5 g5 a5 c6:1.5", v=.5)
pl.play(20, TUNE, v=(.66, .76)).play(24, TUNE.up(5), v=(.7, .78)).play(28, ANSWER.up(5).cut(0, 12) + line("f6:1 d6:.5 c6 f5:2"), v=(.7, .8))
pl.play(43, TUNE.up(7).cut(0, 12), v=(.78, .84))
pl.play(52, TUNE.cut(0, 12) + line("a4:1 d5:.75 c5:.25 d5:2"), v=.8).play(56, "e5:1! g5:1! c6:2!", v=.82)
pl.play(83, TUNE.up(2), v=(.8, .86)).play(87, "f#5:.5 b5:.75 d5:1.25! a5:1.5 | e5:.5 a5:.75 d5:.75! b5:1 d6:1!", v=.88)
pl.play(89, "-:1 f#5:1 b5 d5:2 a5:3", v=(.7, .4), ring=1.7)
pl.play(75, "-:2 e5:1 a5 | d5:2", v=.6, ring=1.6)  # three lines that say ???: it begins, and stops
# The way: sixteenths that take a turn on every beat.
run = t.part("run", "pluck", level=-4, ring=0.4, hall=-9, echo=-12, pan=0.2, loose=3, fx=[ducks(0.13)])
run.arp(16, 17, "0 - 2 - 1 - 3 -", .25, 4, 62, 80, v=.4).arp(17.5, 20, "0 1 2 3 1 2 3 0+", .25, 4, 62, 81, v=(.42, .74))
run.arp(30, 31, "0 1 2 3 1 2 3 0+ 2 3 0+ 1+ 3 0+ 1+ 2+", .25, 4, 60, 77, v=(.5, .85))  # the bar of points fills
run.arp(60, 62, "0 2 1 3 2 1", .25, 4, 60, 77, v=.6).arp(63, 66, "0 2 1 3 2 1", .25, 4, 60, 79, v=(.6, .75))
run.arp(81, 83, "0 1 2 3 2 1", .25, 4, 62, 84, v=(.45, .85))
harp = t.part("harp", level=-4, hall=-7, room=-14)
harp.play(3, "-:3 g4:.125 b4 d5 e5 g5 b5 d6 e6 | g6:2", v=(.35, .6)).play(6, "-:2 g4:.25 c5 d5 a5 c6 d6 f6 g6", v=(.3, .5)).play(40, "eb4:.125 f4 g4 bb4 c5 d5 eb5 f5 g5 bb5 c6 d6 eb6 g6 bb6:2.25", v=(.4, .7))
harp.arp(32, 35, "0 1 2 3 0+ 1+ 2+ 1+", .5, 4, 56, 74, v=.5).arp(79, 81, "0 2 1 3 0+ 2 1+ 3", .25, 4, 62, 79, v=.36)
bell = t.part("bell", "celesta", level=-5, hall=-5, echo=-12)
bell.play(17, "c6+c7:2", v=.8).play(21.5, "e6:.5 g6:1", v=.5).play(22, "a6:2", v=.5)
bell.play(31, "g5:.25 c6 d6 g6:1", v=.7)
bell.play(63.5, "a5:2", v=.6).play(64, "b5:2 d6:2", v=.65).play(65, "e6:2", v=.7).play(66, "g6:.25 e6 g6 b6:3", v=.7).play(79, "-:1 g6:1 d6 bb5 | c6:1 f6 -:2", v=.45)
vio = t.part("violin", level=-1, mute=.5, hall=-4, pan=-.12)
SKY = line("-:1 g5 c6:1.5 eb5:2.5 bb5:2 | -:1 f5 eb6:1.5 ab5:2.5 c6:2")
vio.play(32, SKY, v=(.6, .8, .42))
vio.play(67, "e6:6", v=(.22))
hn = t.part("horn", level=-1, far=.6, hall=-3, pan=.15)
hn.play(6, "d4:1 g4:3", v=.45).play(32, "c4:4 bb3:3 -:1 | ab3:2 f4:2 c4:3", v=(.5, .4))
hn.play(81, "f4:2 g4 a4:2 b4", v=(.5, .75))
cel = t.part("cello", level=-2, mute=.5, hall=-5, pan=-.2)
cel.play(77, "-:4 | -:4 | g3:4 | f3:2 c4", v=.5).play(37, "-:.5 d4 bb3:1 g3:1.5 -:.5", v=.55).play(41, "g3:2 eb3:2", v=.45)
TENOR = "e3:3 g3:1 | c4:3 g3:1 | a3:3 g3:1 | f3:2 d4:2 | c4:3 -:1"
HOME = "f#3:3 a3:1 | d4:3 a3:1 | b3:3 a3:1 | g3:1.8 -:2.2 | d4:2.5 b3:1.5 | e4:2.5 d4:1.5 | a3:8"
for one, up_ in ((hn, .02), (cel, 0)):  # the breath of the one and the edge of the other
    one.play(24, "a3:3 c4:1 | f4:3 e4:1 | d4:3 c4:1 | f3:2 g3:1.5 -:.5", v=.5 + up_).play(52, TENOR, v=.62 + up_).play(83, HOME, v=(.6 + up_, .75, .5))
cl = t.part("clarinet", level=-1, hall=-9, room=-10, pan=.1)
cl.play(36, "-:.5 a4 d5:.75 f4:1.25 c5:1", v=.6)  # the question; the cello answers a bar later
cl.play(38, "bb4:.5 d5:1 -:2.5", v=.62).play(39, "-:.5 c5:.25 d5 g4:.5 -:.5 c5:.25 d5 g4:.5 -:1", v=.55)
gt = t.part("nylon", level=-2, room=-10, hall=-12, pan=-.25)
gt.play(38, "-:2 g4:.5 bb4:1", v=.62).play(37, "-:2.5 f4:.5 bb4 d5", v=.5).arp(40, 42, "0 2 1 3 2 1 3 2", .5, 4, 55, 74, v=.42)

# Every game has somebody else at the tune: one second each.
HOP = TUNE.up(7) + TUNE.up(7).cut(0, 4) + line("a5:.5 d5 g5 a5 c6 d6 f6:1")
who = ["marimba", "vibes", "guitar", "kalimba", "clar2", "bells2", "marimba", "vibes", "guitar", "kalimba", "marimba", "vibes"]
many = {"marimba": t.part("marimba", level=0, room=-9, hall=-13, pan=-.3, loose=3), "vibes": t.part("vibes", level=-1, room=-12, hall=-9, pan=.3, loose=3),
        "guitar": t.part("guitar", level=0, mute=.4, room=-10, hall=-12, pan=-.15, loose=3), "kalimba": t.part("kalimba", level=0, room=-10, hall=-11, pan=.2, loose=3),
        "clar2": t.part("clar2", "clarinet", level=0, room=-10, hall=-12, pan=-.1), "bells2": t.part("bells2", "piano", level=0, room=-10, hall=-12, pan=.1, loose=3)}
for i, w in enumerate(who):
    part = HOP.cut(2 * i, 2 * i + 2)
    many[w].play(46 + i / 2, part.up(-12) if w in ("clar2", "guitar") else part, v=.8)
many["guitar"].comp(60, 62, ((0, .3, 1), (.75, .3, .8), (1.5, .3, .9), (2.25, .3, .8), (3, .3, .9)), 3, 52, 67, v=.7)
many["marimba"].arp(52, 56, "0 2 - 1 3 - 2 -", .25, 4, 55, 72, v=.55)

# ---------------------------------------------------------------- the air --
pad_ = t.part("pad", level=-6, top=1700, a=.5, d=1.0, moves=.6, hall=-9, fx=[ducks(0.38)])
pad_.hold(0.5, 4, 3, 55, 71, v=.35).hold(4, 6.75, 4, 52, 72, v=.5).hold(9, 13, 3, 52, 69, v=.4)
pad_.hold(17.5, 19.5, 3, 52, 69, v=.45).hold(20, 23.75, 3, 55, 72, v=.5).hold(28, 32, 3, 55, 72, v=.55).hold(32, 35, 5, 48, 72, v=.7)
pad_.hold(36, 42, 3, 53, 69, v=.36).hold(43, 52, 3, 55, 72, v=.5).hold(57, 58.75, 4, 52, 71, v=.6)
pad_.hold(60, 66, 4, 55, 72, v=.6).hold(66, 67, 4, 55, 74, v=.6).hold(74.5, 76.4, 3, 53, 69, v=.35)
pad_.hold(87, 91, 4, 57, 76, v=.8)
sea = t.part("under water", "pad", level=-3, top=600, a=.2, d=.6, moves=1.0, hall=-5)
sea.play(13.5, "db3+ab3+f4+c5:4", v=.7)
st = t.part("strings", level=-3, mute=.35, hall=-6)
st.hold(4, 6.75, 4, 60, 79, v=(.55, .7), a=.12).hold(20, 23.75, 3, 64, 81, v=.4).hold(28, 31.5, 3, 65, 84, v=(.5, .7)).hold(32, 35, 4, 60, 77, v=(.75, .5))
st.hold(43, 45.9, 3, 66, 84, v=.6).hold(52, 56, 3, 64, 83, v=.6).hold(57, 59, 4, 57, 76, v=(.5, .85))
st.play(60, TUNE.cut(0, 8), v=.8).play(62, TUNE.cut(8, 12), v=.6).play(63, "f5:3 d5:1 | g5:3 e5:1 | a5:2 b5:2 | c6:3.5", v=(.75, .9))  # the same tune over other chords
st.hold(79, 83, 4, 58, 79, v=(.4, .8)).hold(83, 86, 3, 66, 83, v=.6)
st.play(87, "d5:2.5 f#5:1.5 | b5:2.5 e5:1.5 | a5:9", v=(.9, .9, .5)).hold(89, 91, 4, 50, 66, v=.6)
ch = t.part("choir", level=-7, hall=-3, vowel="ah")
ch.hold(32, 35, 3, 55, 72, v=.6).hold(87, 90.5, 4, 54, 74, v=.7).hold(43, 44.9, 3, 55, 72, v=.55)

# ------------------------------------------------------------- the cinema --
box_ = t.part("cylinder", level=-1, hall=-6, room=-12)
WALTZ = line("e5:1 a5 c5 g5:2 d5:1 a5 g5 e5 d5 c6 f5 a5:2 c5:1 d5 g5:2", meter=3)
box_.play(70, WALTZ, v=(.5, .62, .5))
rh = t.part("rhodes", level=-6, room=-12, hall=-9)
for i in range(6):
    b = 280 + 3 * i
    c = voicing(t.chord_at(b), 3, 53, 69)
    rh.chord(0, c, .7, .42, .01, beat=b + 1).chord(0, c, .7, .34, .01, beat=b + 2)
rh.hold(74.5, 76, 3, 53, 69, v=.4)

last = t.part("last", "pluck", level=-3, ring=.45, loose=0)
last.note(92, "d4", .6, .8, beat=2 * (LAST - 184))

t.echo.update(beats=0.75, keep=0.36, times=5)

RANK = "pluck violin cylinder felt last bell horn strings clarinet cello nylon marimba vibes guitar kalimba clar2 bells2 bass deep upright harp run piano rhodes keys choir under-water pad".replace("-", " ").split()


def tidy():
    """Where a chord rubs against somebody who has more to say, it leaves that note out. Gives what is left over."""
    t._clock = (g := np.arange(0, (t.bars + 40) * t.meter + 1.0)), g * .5  # exact, from 0
    rank = lambda who: RANK.index(who) if who in RANK else 20
    gone = 0
    for _ in range(12):
        bad = check.rubs(t, check.tones(t))[0]
        for bar, p, q, pair, long in bad:
            who = max((p, q), key=rank)
            m = pair[0] if who == p else pair[1]
            ns, beat = t.parts[who].notes, bar * t.meter
            for e in [e for e in ns if e[1] == m and e[0] - .1 <= beat <= e[0] + max(e[2], 4) + .1][-1:]:
                ns.remove(e)
                gone += 1
        if not bad:
            break
    return gone

# --------------------------------------------------------------- the band --
# The fader over everything, seconds and dB: how much louder one chapter is than another, and where a hand lies on the strings.
FADER = [(0, -4), (7.9, -4), (8, -1.5), (13, -1.5), (14, -3), (18, -3), (26, -2), (26.9, -8), (27, -3), (32, -4), (39.9, -4.5), (40, -2), (47.4, -2), (47.5, -8), (47.97, -10), (48, -1.5), (56, -1.2), (62, 0), (63.9, 0), (64, 1), (68, 0), (69.9, -2), (70.1, -6), (71.9, -6), (72, -3), (84, -3),
         (84.9, -4), (85, -30), (85.95, -26), (85.99, .5), (104, 0), (104.01, .5), (117.95, .5), (118, -3), (119.95, -2), (120, 0), (133, 0), (134, -4), (137.6, -8), (137.95, -90), (138.98, -90), (139, -4), (149, -4), (152.6, -5), (153.2, -60), (153.95, -60), (154, -5),
         (160, -4), (165.9, -.5), (166, .8), (169.48, .8), (169.5, -60), (169.74, -60), (169.76, .8), (173.9, .8), (174, 2.5), (180, 1), (181.0, -12), (181.6, -90), (183.5, -90), (183.6, 0), (185, 0)]


def lane(n, points):
    s, v = np.array(points, float).T
    return db(np.interp(np.arange(n) / SR, s, v)).astype(np.float32)


def scene(x, y, a, b, into=.02, out=.03):
    """y instead of x between two seconds."""
    k = np.interp(np.arange(x.shape[1]) / SR, (a - into, a, b, b + out), (0, 1, 1, 0)).astype(np.float32)
    return x * (1 - k) + y * k


def under_water(x):
    """27 to 29: nothing above 500 Hz gets through, and it sways."""
    n = x.shape[1]
    y = band(band(x, None, 420), None, 700)
    return y * (1.5 + .25 * np.sin(2 * np.pi * 1.3 * np.arange(n) / SR)).astype(np.float32)


def phone(x):
    """172 to 174: a loudspeaker as large as a fingernail, in the middle of the picture."""
    m = band(band(x.mean(0), 520, 3600), 520, 3600)
    m = np.tanh(3.0 * m / (np.abs(m[172 * SR:174 * SR]).max() + 1e-9)) * np.abs(m[172 * SR:174 * SR]).max() * .75
    return np.array([m, m], np.float32)


def render(only=None, stems=None, jobs=4):
    """As Track.render does it, without the hand that makes quiet bars louder."""
    t0, n = time.time(), int(SECONDS * SR)
    desk._track, t._src = t, desk._source()
    some = [p.name for p in t.parts.values() if (p.notes or p.beds) and (not only or p.name in only)]
    # The dry note takes no part in loudness and rooms.
    dry, sent, facts = np.zeros((2, t.samples), np.float32), {}, {}
    with mp.get_context("fork").Pool(jobs) as pool:
        for who, f, now, bad, took in pool.imap_unordered(desk._make, sorted(some, key=lambda k: -len(t.parts[k].notes))):
            p, x = t.parts[who], np.load(f)
            Path(f).unlink()
            x *= np.float32(db(-24 + p.level - now))
            if stems:
                save(Path(stems) / f"{who}.wav", x[:, :n])
            dry += x
            for s, g_ in p.sends.items():
                sent.setdefault(s, np.zeros_like(dry))
                sent[s] += x * np.float32(db(g_))
            facts[who] = dict(voice=p.voice, level=p.level, notes=len(p.notes), third=desk._third(x), clicks=bad, took=took)
    if "echo" in sent:
        y = desk.repeats_of(t, sent.pop("echo"), t.echo)
        facts["(echo)"] = dict(voice="", third=desk._third(y), notes=0, level=None)
        dry += y
        sent["hall"] += y * np.float32(.35)
    for s in list(sent):
        y = band(rooms.echo_of(band(sent.pop(s), 170, 9500, 1), s, dice(t.seed, s)), 150, None)
        y = eq(y, ("bell", 310, -2.0, 0.9))
        facts[f"({s})"] = dict(voice="", third=desk._third(y), notes=0, level=None)
        dry += y
    x = band(dry, 27, None)
    side, mid = band(.5 * (x[0] - x[1]), 130, None, 2), .5 * (x[0] + x[1])
    x, moved = master.lean(np.array([mid + side, mid - side], np.float32), t.kind)
    x = x[:, :n]
    x = scene(scene(x, under_water(x), 27, 29, .02, .06), phone(x), 172, 173.98, .01, .01)
    x = x * lane(n, FADER)
    most = 0.0
    for _ in range(4):
        x = x * np.float32(db(t.loud - master.loudness(x)))
        x, held = master.limit(x, float(db(-2)))
        most = max(most, float(-20 * np.log10(held.min())))
    facts["*heard"], facts["*leaned"], facts["*held"] = desk._heard(facts), moved, most
    e = np.ones(n, np.float32)
    e[-2400:] = np.linspace(1, 0, 2400)
    print(f"{n / SR:.1f} s of music in {time.time() - t0:.0f} s, leaned {moved.min():+.1f} to {moved.max():+.1f} dB")
    return x * e, facts


def save(path, x):
    """24 bit at 48000 Hz, as the film wants it. The studio works at 44100."""
    y = np.array([resample_poly(c, 160, 147) for c in x], "<f4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(path)], input=y.T.tobytes(), check=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("out", nargs="?", default=HERE / "out/music.wav", type=Path)
    p.add_argument("--check", action="store_true")
    p.add_argument("--stems")
    p.add_argument("--only", nargs="*")
    o = p.parse_args()
    print(f"{tidy()} notes of chords left out")
    o.out.parent.mkdir(parents=True, exist_ok=True)
    if o.stems:
        Path(o.stems).mkdir(parents=True, exist_ok=True)
    if o.check:
        r = check.Report(t)
        check.score(t, r)
        r.show()
        return
    x, facts = render(o.only, o.stems)
    save(o.out, x)
    _, r, ns, M, got = check.whole(t, x, facts)
    check.picture(t, o.out.with_suffix(".png"), ns, M, x, got, facts)


if __name__ == "__main__":
    main()
