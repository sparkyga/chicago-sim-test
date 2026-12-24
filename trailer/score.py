"""The music of the film of three minutes, on the clock of tempo.py: bar n begins at second 2n, 120 beats a minute.

The tune is the one of the first film (TUNE in music.py). There it goes round; here it grows up. It is told slowly at dawn, played by everybody at Wrigley Field, sung high over the city,
handed from one instrument to the next at the games, turned dark for the races without changing a note (the chords change), danced in threes in the cinema, and comes home a tone higher.

    0    dawn             A minor to C          134  quests           D minor; organ, silence, a waltz from 142.5
    14   first steps      C                     154  it is Chicago    B flat, climbing
    32   the way          A minor, C at 44      166  yours            D, five chords, then the world stands still
    48   wheels           F, A flat at 69       170.5 a song          D: the tune, on a phone from 173.5
    72   people           B flat                176  night            G, A, and at 178.5 the last chord, D
    88   games            G, C at 104           183.62 one dry note
    118  races            A minor

    .venv/bin/python trailer/score.py [out.wav]     play, check, picture beside it    --check only reads the score    --stems folder    --only part part

It is played by the studio of the game's songs (music/studio) and read by their checks (music/check.py). What is different: the time is exact, nothing evens out the quiet places,
and a few moments happen to the whole band at once (under water, the phone, the swans, the fader).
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

SECONDS = 184.0
LAST = 183.62  # the dry note, right after the fish is in the water again

t = Track("One Day", bpm=120, key="C major", seed=1837, loud=-14, kind="groove", line="The film")
t.tail = 2.0


def at(second, names, each=0):
    """Chords from a second on: names, and how many beats each lasts (0: a whole bar)."""
    for i, c in enumerate(names.split()):
        t.harmony.append((second * 2 + i * (each or 4), chord(c)))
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
for n, s in dict(dawn=0, steps=14, way=32, wheels=48, up=69, people=72, games=86, races=118, quests=134, Chicago=154, yours=166, night=176).items():
    t.section(n, s / 2)
at(0, "Am9"), at(6, "Em7/G Fmaj7"), at(11, "Cmaj9"), at(12.5, "G13sus4")
at(14, "Cmaj9 Am9 Fmaj9 Cmaj9/E Dm9"), at(23.5, "G9sus4"), at(26.5, "Dbmaj9"), at(29, "Fmaj9"), at(30.5, "G9sus4")
at(32, "Am9"), at(34.5, "Fmaj9"), at(36.5, "Dm9"), at(38, "Cmaj9/E Fmaj9"), at(42, "Dm9"), at(42.5, "G9sus4"), at(44, "Cmaj9"), at(46, "Am7 C9sus4", 2)
at(48, "Fmaj9 Dm9 Bbmaj9 C9sus4 Bbmaj9"), at(58, "C9 Dm7", 2), at(60, "Gm9 Am7 Bbmaj9"), at(66, "Fmaj9"), at(67, "C9sus4 Eb9sus4", 2)
at(69, "Abmaj9 Dbmaj9", 3)
at(72, "Bbmaj9 Gm9 Ebmaj9"), at(78.5, "F9sus4"), at(80, "Ebmaj9"), at(83, "Cm9"), at(84.5, "D9sus4")
at(88, "G6 Em9 Cmaj9"), at(94, "Am9 D9sus4", 2), at(96, "Gmaj9 Em9 Cmaj9"), at(102, "Am9 D9sus4", 2)
at(104, "Cmaj9 Am9"), at(108, "Fmaj9"), at(108.5, "G9sus4"), at(110, "Dm9 Em7"), at(114, "Fmaj9 G9sus4", 2), at(116, "Cmaj9")
at(118, "Am"), at(120, "Am9"), at(122, "G6"), at(122.5, "Fmaj9"), at(124.5, "Dm9"), at(126, "Cmaj9"), at(127, "Dm9 Em7", 3), at(130, "Fmaj9 G6", 2), at(132, "G9sus4 Cmaj9", 2)
at(134, "Dm9 Bbmaj7", 4), at(140.5, "Dm9"), at(144, "Gm9 Am7 Bbmaj9", 3), at(149.5, "F/A Gm9", 3), at(152.5, "Dm9")
at(154, "Bbmaj9 Gm11 Ebmaj9 F6/A"), at(162, "Bbmaj9 C6 Dm7 A9sus4/E", 2)
at(166, "Dmaj9"), at(168.5, "Gmaj9"), at(170.5, "Dmaj9 Bm9 Gmaj9"), at(177.5, "A9sus4"), at(178.5, "Dmaj9")
t.bars = 92
for key, a, b in (("Ab major", 68, 72), ("Bb major", 72, 84.5), ("G major", 84.5, 104), ("D minor", 134, 154), ("Bb major", 154, 163), ("D major", 165, 184)):
    t.into(key, a / 2, b / 2)

# The tune, and what answers it.
TUNE = line("-:.5 b4 e5:.75 g4:1.25! d5:1 | a4:1.75 d5:.75 e5:.5 b4:1 | -:.5 a4 g5:.75 c5:1.25! e5:1 | a4:1.75 c5:.75 d5:1.5")
ANSWER = line("f5:1.5 e5:.5 a4:.75 c5:1.25 | g5:1.5 e5:.5 b4:.75 d5:1.25 | a5:1.5 g5:.5 c5:.75 e5:1.25 | c6:1 a5:.5 g5 d5:2")


def S(p, second, what, v=.5, **k):
    """A melody from a second on. No bar lines in it unless it begins on one."""
    return p.play(second / 2, what, v=v, **k)


# Where the band plays its groove, in bars. 104.5 to 108.5 is half as fast.
GROOVE = [(22, 23.75), (24, 33), (33.5, 34.5), (44, 52.25), (55, 58.5), (60, 61.25), (62.25, 63), (63.5, 66), (85.25, 86), (88, 88.25), (88.25, 89.25)]
FOUR = "X...X...X...X..."
# ------------------------------------------------------------------ drums --
kick = t.part("kick", level=4, loose=1.5)
kick.beat(8.5, 10, "x.......", v=.5, click=.03).beat(10, 11.75, "x...o...", v=.55, click=.05).hit(13.3, .9, length=1.6).beat(19, 21.25, "x.....o.x.......", v=.5, click=.05)
for a, b in GROOVE:
    kick.beat(a, b, FOUR, v=.95)
kick.hit(34.5, .95, length=1.5).beat(36, 41.5, "x.........o.....", v=.42, click=.03)
for s_, v_ in ((86.0, .5), (86.35, .38), (87.0, .55), (87.35, .42)):  # the pitcher's heart
    kick.hit(s_ / 2, v_, click=0)
kick.beat(52.25, 54.25, "x..........o....", v=.7).beat(58.5, 59, "x.x.xxxx", v=.7)
for i, s_ in enumerate((118, 118.5, 119)):
    kick.hit(s_ / 2, .7, length=.7)
kick.beat(59.75, 60, "Xxxx", v=.9).hit(66, .9, length=1.5).hit(66.5, .9, length=1.4)
kick.beat(79, 80, "x.......o.......", v=.4, click=.03).beat(80, 81, "x...o...x...o...", v=.5, click=.05).beat(81, 82, FOUR, v=.7).beat(82, 83, "x...x...x.x.x.xx", v=.75).beat(83, 84.25, FOUR, v=.95)
kick.hit(89.25, 1, length=1.6)
BACK = "....X.......X..."
clap = t.part("clap", level=-1, room=-10, hall=-15, loose=1.5)
for a, b in ((22, 23.75), (24, 33), (44, 52.25), (55, 58.5), (60, 61.25), (63.5, 66), (85.25, 86), (88.25, 89.25)):
    clap.beat(np.ceil(a) if a == 63.5 else a, b, BACK, v=.9)
clap.beat(81, 82, BACK, v=.6).beat(52.25, 54.25, "........X.......", v=.7).beat(82.5, 83, "o...o.xx", v=.7).beat(58.5, 59, "..o.xxxX", v=.6).beat(83, 84.25, "o...", v=.8)
clap.beat(55.75, 56.5, "X..xX..xX..x", v=.7)  # the rope
hats = t.part("hat", level=-7.5, length=0.055, hold=0.045, pan=0.12, late=2, loose=3)
for a, b in GROOVE:
    hats.beat(a, b, "..x...X...x...X.", v=.9)
hats.beat(45, 52, "............o..o", v=.6).beat(83, 84.25, "..X.", v=.8)
shake = t.part("shaker", level=-8.5, pan=-0.22, late=3, loose=3)
shake.beat(8.5, 10, "o...x...", v=.5).beat(10, 11.75, "o.x.o.x.", v=.6).beat(16, 17.25, "o...", v=.5).beat(18.25, 21.25, "x.o.x.o.x.o.x.oo", v=.65).beat(36, 41.5, "..o...x...o...x.", v=.5)
for a, b in GROOVE:
    shake.beat(a, b, "xoxoXoxoxoxoXoxo" if 60 <= a < 66 else "x.o.X.o.x.o.X.oo", v=.8)
shake.beat(52.25, 54.25, "o...x...o...x...", v=.6).beat(61.25, 62.25, "xoxoXoxo", v=.5).beat(78, 81, "o.x.o.x.o.x.o.xo", v=.5).beat(81, 83, "x.o.X.o.x.o.X.oo", v=.7)
low, high = t.part("conga low", "conga", level=-5, m=55, pan=-0.3, room=-12, loose=3), t.part("conga high", "conga", level=-7, m=62, pan=0.3, room=-12, loose=3)
for a, b in ((25, 33), (45, 52.25), (55, 58), (63.5, 66), (85.25, 86), (88.25, 89.25)):
    low.beat(a, b, "......x........x .......x......xo", v=.8)
    high.beat(a, b, "...x......x..o.. ..x.......xx....", v=.75)
low.beat(19, 21.25, "......x.......x.", v=.6), high.beat(19, 21.25, "...o......x..o..", v=.55)
tom = t.part("tom", level=-4, m=45, room=-12, hall=-12, loose=2)
tom.beat(54.25, 55, "o.oooooxxxxX", v=.75).beat(62, 62.25, "xxxX", v=.8).beat(34.25, 34.5, "x.xx", v=.7).beat(82, 83, "o.....x.x.x.xxxx", v=.8).beat(59.75, 60, "..xX", v=.9)
rim_ = t.part("rim", level=-9, pan=0.35, room=-10, loose=3)
rim_.beat(24, 33, "...x......x.....", v=.7).beat(47, 52.25, "...x..o...x....o", v=.7).beat(55, 58, "...x..o...x....o", v=.7).beat(36, 41.5, "....o.......o..o", v=.45)
tick_ = t.part("tick", level=-12, pan=0.25, room=-8, loose=2)
tick_.beat(16, 17.25, "x...", v=.6).beat(18.25, 19, "x.o.", v=.5).beat(24, 25, "x.", v=.7).beat(38.5, 39.25, "x.x.x.......", v=.6).beat(70.25, 76.25, "x.o.", v=.5)  # the projector, together with the real one
crash_ = t.part("crash", level=-7, hall=-12, loose=2)
for s_, v in ((44, .8), (48, .6), (58, .6), (67, .6), (69, .8), (88, .95), (93, .5), (110, .7), (116, .6), (119.5, .9), (124.5, .6), (127, .8), (133, .7), (166, .8), (170.5, .75), (176, .9), (178.5, 1)):
    crash_.hit(s_ / 2, v)
for s_ in (50, 51.5, 53, 54.5, 56, 59, 61, 63, 64, 65, 68, 94, 95.5, 97, 98.5, 100, 101.5, 103, 111.5, 113, 114.5, 130):  # a small cymbal on every cut
    crash_.hit(s_ / 2, .3)
snap_ = t.part("snap", level=-6, room=-8, hall=-10, loose=0)
snap_.hit(21.25, .9).hit(83.25 + 1, .9)  # Teleport, and the shutter
swell = t.part("swell", "crash", level=-10, seconds=0.4, rise=2.6, hall=-10)
for s_, v in ((11, .7), (44, .8), (110, .6), (166, .8), (26.5, .5)):
    swell.hit((s_ - 2.6) / 2, v)

# ------------------------------------------------------------------- bass --
WALK = ((0, .62, 1), (.75, .3, .64), (1.5, .55, .82), (2.5, .42, .72, 7), (3.5, .42, .74)), ((0, .62, 1), (.75, .3, .64), (1.5, .42, .8, 12), (2, .4, .7), (2.75, .3, .62), (3.5, .42, .76))
RUN = ((0, .4, 1), (.5, .2, .6), (.75, .2, .7), (1, .4, .8, 12), (1.5, .2, .62), (1.75, .2, .7), (2, .4, .9), (2.5, .2, .6), (2.75, .2, .7), (3, .4, .8, 12), (3.5, .2, .66), (3.75, .2, .74))
TWO = ((0, .62, 1), (.75, .3, .64), (1.5, .4, .8), (2, .62, .95), (2.75, .3, .64), (3.5, .42, .76))
changes = {round(a, 3) for a, b, c in t.spans()}
bass = t.part("bass", level=2.5, loose=1.5, fx=[ducks(0.55)])
for a, b in GROOVE:
    for i in np.arange(a, b, 1):
        bass.roots(i, min(b, i + 1), 28, .82, rhythm=RUN if 60 <= i < 66 else TWO if round(i * 4 + 2, 3) in changes else WALK[int(i) % 2])
bass.roots(83, 84.25, 28, .9, rhythm=((0, .45, 1), (1, .45, .9), (2, .45, .95), (3, .45, .9))).roots(52.25, 54.25, 28, .7, rhythm=((0, 1.4, 1), (2.75, .8, .8)))
bass.roots(79, 81, 28, .6, rhythm=((0, 1.4, 1), (1.5, .4, .7), (2, 1.4, .9), (3.5, .4, .8))).roots(81, 83, 28, .75, rhythm=((0, .7, 1), (1, .7, .8), (2, .7, .95), (3, .7, .9))).roots(59.75, 60, 28, .9, rhythm=((0, .4, 1), (.5, .2, .9), (.75, .2, .9)), every=1)
deep = t.part("deep", "bass", level=-3, open=0.6, a=0.15, d=0.5, loose=3)
deep.roots(2, 5.5, 28, v=.3, long=.95).roots(5.5, 7, 28, v=.6, long=.95).roots(34.5, 36, 28, v=.6, long=.95).roots(61.25, 62.25, 28, v=.6, long=.9).roots(66, 67, 28, v=.7, long=.9)
deep.note(13.3, "db2", 4.5, .5).note(75.25, "g1", 2, .2).roots(77, 81, 28, v=.42, long=.95).roots(84.25, 85.25, 28, v=.5, long=.95).note(89.25, "d2", 6.5, .7)
up = t.part("upright", level=-2, room=-12)
up.roots(8.5, 10, 31, .5, rhythm=((0, .9, 1), (1, .9, .7, 7)), every=.5).roots(10, 11.75, 31, .5, rhythm=((0, .45, 1), (1, .45, .8, 7)), every=.5).roots(19, 21.25, 31, .55, rhythm=((0, 1.3, 1), (1.5, .4, .7), (2.5, .9, .8, 7)))
up.roots(36, 41.5, 31, .55, rhythm=((0, 1.3, 1), (1.5, .4, .6), (2.5, .9, .8, 7))).roots(41.5, 42.25, 31, .5, rhythm=((0, 1, 1), (1, 1, .7, 7)))
WALTZES = [142.5, 144, 145.5, 147, 149.5, 151]
for s_ in [141] + WALTZES:  # one, and nobody on two and three
    c = t.chord_at(s_ * 2)
    up.note(0, 31 + (c.bass - 31) % 12, 1.6, .5, beat=s_ * 2)

# ----------------------------------------------------------------- chords --
FEEL = ((0, .55, .72), (.75, .35, .55), (1.5, 1.0, .82), (2.75, .35, .55), (3.5, .4, .7)), ((.75, .4, .62), (1.5, 1.1, .82), (2.75, .35, .55), (3.5, .4, .66))
keys = t.part("keys", "tines", level=-2.5, room=-14, hall=-13, loose=4, fx=[wander(0.3), ducks(0.22)])
keys.hold(5.5, 6.75, 4, 52, 71, v=.45).comp(8.5, 11.5, ((0, 1.4, .8), (2.5, .8, .6)), 3, 55, 71, v=.5).comp(19, 21.25, ((0, .9, .8), (1.5, .6, .7), (2.5, .8, .6)), 3, 55, 71, v=.55)
for a, b in GROOVE:
    for i in np.arange(a, b, 1):
        if 46 <= i or i < 44:
            keys.comp(i, min(b, i + 1), FEEL[int(i) % 2], 4, *((57, 74) if 24 <= i < 28 or i >= 85 else (53, 70)), v=.8)
keys.hold(44, 46, 4, 53, 70, v=.7).comp(52.25, 54.25, ((0, 1.6, .8), (2, 1.6, .7)), 3, 53, 70, v=.6)
keys.comp(36, 41.5, ((0, .9, .8), (1.5, .6, .6), (2.5, 1.1, .7)), 3, 53, 69, v=.5).hold(41.5, 42.75, 4, 53, 70, v=.45)
piano_ = t.part("piano", level=-1.5, room=-12, hall=-14, loose=4, fx=[ducks(0.16)])
CHOP = ((0, .35, .8), (.75, .35, .66), (1.5, .6, .86), (2.5, .32, .62), (3.25, .5, .8))
for a, b in ((30, 33), (55, 58), (60, 61.25), (63.5, 66), (85.25, 86)):
    piano_.comp(a, b, CHOP, 4, 60, 77, v=.8)
piano_.comp(44, 46, ((0, 1.8, 1), (2.5, .6, .7)), 4, 53, 74, v=.8)
CLOTHES = ("d4 f#4 a4 e5", "f#4 a4 c#5 f#5", "d4 e4 b4 f#5", "f#4 a4 d5 a5", "e4 a4 c#5 b5")
for i, c in enumerate(CLOTHES):  # a chord a beat, each one higher
    piano_.chord(83, "a3 " + c, .45, .74 + .03 * i, .004, beat=i)
for i in (0, 1, 2):  # three lights
    piano_.chord(59, "a2 e3 a3", .4, .7 + .05 * i, .002, beat=i)
piano_.chord(59, "a2 e3 a3 e4 a4", .9, 1, .002, beat=3)
piano_.chord(88, "g2 d3 b3 f#4 a4", 1, .9, .004).comp(88.25, 89.25, CHOP, 4, 59, 78, v=.9)
piano_.chord(89.25, "d2 a2 f#3 a3 e4 a4", 7, .9, .012)
felt = t.part("felt", level=0, room=-14, hall=-5, pedal=True)
felt.chord(2, "a2 e3 c4", 4, .3, .05).chord(3, "g2 d3 b3", 4, .34, .05).chord(4, "f2 c3 a3", 6, .4, .05).chord(5.5, "c2 g2 e3 b3", 3, .66, .01).chord(6.25, "g2 d3 f3 c4", 3, .5, .02)
felt.play(2, TUNE.slow(2).cut(0, 20), v=(.36, .5, .58))  # b at 4.5, e at 5.0, a at 8.0, b at 11.0
for i, v_ in ((77, .42), (78, .46), (79, .36), (80, .32)):  # small broken chords that always fall: in the rain twice as many
    felt.arp(i, i + 1, "3 2 1 0 3 2 1 0 3 1 2 0 3 1 2 0" if i == 78 else "3 2 1 0 3 1 2 0", .25 if i == 78 else .5, 4, 62, 82, v=v_)
S(felt, 156, "g2+d3:3", v=.5)
org = t.part("organ", level=-3, bars="808604000", room=-8, hall=-2, fx=[leslie(((0, .75), (67, 5.8), (68.5, .9)))])
org.play(67, "d3+a3+f4+a4+e5:3 d3+bb3+f4+a4+d5:1 bb2+f3+d4+a4+d5:4", v=(.5, .55, .4))

# ------------------------------------------------------------- who sings --
pl = t.part("pluck", level=0, hall=-9, echo=-10, loose=3, fx=[ducks(0.13)])
S(pl, 14, "c5:.5 g4 b4 e5 -:.5 g4:.5 d5:1 c5:.5 g4 b4:1", v=.46)
S(pl, 17, "a4:.5 c5 b4:1", v=.5), S(pl, 18, "a4:.5 -:.5 g5:.75! c5:.75 e5:.5 a4:1", v=.55), S(pl, 20, "g4:.5 b4 e5 g5 d5 e5 g4 b4", v=.55)
S(pl, 22, "a5:.75! d5:.25 f5:.5 a5 c6:1", v=.66), S(pl, 23.5, "g4:1 a4 c5 d5", v=(.5, .72)), S(pl, 25.5, "g5:1", v=.75)  # off the ground; the ladder; nothing under the feet
S(pl, 29, "c5:.25 e5 g5 a5 c6:1", v=.65), S(pl, 30.5, "d5:.5 g5 a5 f5:1.5", v=.46)
S(pl, 38, TUNE.cut(0, 8), v=.55), S(pl, 42, "d5:1", v=.6)
S(pl, 44, TUNE.cut(0, 4) + TUNE.cut(12, 16), v=.72)
S(pl, 48, TUNE.up(5), v=(.7, .78)), S(pl, 59, "a4:.5 d5", v=.7), S(pl, 60, ANSWER.up(5).cut(0, 12), v=(.72, .82)), S(pl, 67, "f6:.5 d6 c6 g5 f6! eb6 db6 bb5", v=.82)
S(pl, 88, TUNE.up(7).cut(0, 12), v=(.8, .86)), S(pl, 110, ANSWER.cut(0, 12), v=(.76, .86)), S(pl, 116, "e5:1! g5:1! c6:2!", v=.85)
S(pl, 152.5, "e5:1 a5 d5:1", v=.6, ring=1.6)  # three lines that say ???: it begins, and stops
S(pl, 154, "-:.5 a4 d5:.75 f4:1.25 c5:1", v=.5)
S(pl, 170.5, TUNE.up(2).cut(0, 11), v=(.82, .8)), S(pl, 176, "-:.5 f#5 b5:.75! d5:1.25! a5:1 d6:1!", v=.9)
S(pl, 178.5, "-:1 f#5:1 b5 d5:2 a5:1.5", v=(.7, .4), ring=1.5)
run = t.part("run", "pluck", level=-4, ring=0.4, hall=-9, echo=-12, pan=0.2, loose=3, fx=[ducks(0.13)])
run.arp(16, 17.25, "0 - 2 - 1 - 3 -", .25, 4, 62, 80, v=.4).arp(18.25, 19, "0 1 2 3 1 2 3 0+", .25, 4, 62, 81, v=(.6, .8))  # the blue line, a turn on every beat
run.arp(28, 29, "0 1 2 3 1 2 3 0+ 2 3 0+ 1+ 3 0+ 1+ 2+", .25, 4, 60, 77, v=(.5, .85))  # the bar of points fills
run.arp(60, 61.25, "0 2 1 3 2 1", .25, 4, 60, 77, v=.6).arp(63.5, 66, "0 2 1 3 2 1", .25, 4, 60, 79, v=(.6, .75)).arp(82, 83, "0 1 2 3 2 1", .25, 4, 62, 84, v=(.45, .85))
harp = t.part("harp", level=-4, hall=-7, room=-14)
S(harp, 10.5, "g4:.125 b4 d5 e5 g5 b5 d6 e6 g6:2", v=(.35, .6)), S(harp, 81.5, "eb4:.125 f4 g4 bb4 c5 d5 eb5 f5 g5 bb5 c6 d6 eb6 g6 bb6:1.25", v=(.45, .75))
harp.arp(34.5, 36, "0 1 2 3 0+ 1+", .5, 4, 56, 74, v=.5).arp(80, 82, "0 2 1 3 0+ 2 1+ 3", .25, 4, 62, 79, v=.36)
S(harp, 168.5, "g3:.25 d4 f#4 a4 b4 d5 f#5 a5 b5 d6 f#6:1", v=(.5, .3))
bell = t.part("bell", "celesta", level=-5, hall=-5, echo=-12)
S(bell, 35, "c6+c7:2", v=.8), S(bell, 40.5, "e6:.5 a6:1", v=.5), S(bell, 42.5, "d7:.25 a6 g6 d6 a5 g5", v=(.7, .3)), S(bell, 46, "a5:.25 d6 g6:1", v=.6), S(bell, 58, "g5:.25 c6 d6 g6:1", v=.75), S(bell, 117, "e6:.25 g6 c7:1", v=.7)
S(bell, 127, "a5:2 -:1", v=.6), S(bell, 128.5, "b5:2", v=.65), S(bell, 133, "g6:.25 e6 g6 b6:2", v=.75), S(bell, 160, "-:.5 c6 f6:.75 a5:1.25! d6:1", v=.6), S(bell, 164, "c6:1 e6 a6 b6", v=.5)
S(bell, 106.5, "-:.5 b5 e6:.75 g5:1.25! d6:1", v=.6)
S(bell, 156, "g5:.25 d6", v=.4)
vio = t.part("violin", level=0, mute=.5, hall=-4, pan=-.12)
S(vio, 69, "g5:1 c6:2 f6:2 eb6:.9", v=(.65, .85, .6)), S(vio, 168.5, "f#6:3.9", v=.3)
hn = t.part("horn", level=-1, far=.6, hall=-3, pan=.15)
S(hn, 11, "g3:3 c4:3", v=.55), S(hn, 69, "c4:3 ab3:3", v=.55), S(hn, 160, "c4:3 d4:1", v=.5), S(hn, 162, "f4:2 g4 a4 b4", v=(.6, .85))
cel = t.part("cello", level=-2, mute=.5, hall=-5, pan=-.2)
S(cel, 158, "-:.5 d4 g4:.75 bb3:1.25! f4:1 c4:2.5 a3:1.5", v=.7), S(cel, 75, "d4:.5 f4 bb3:1 g3:1.5", v=.62), S(cel, 83, "eb3:1 g3:.5 f3:1.5", v=.55)
WAY = "a3:3 c4:1 f4:3 e4:1 d4:3 c4:1 f3:2 g3:1.8"
HOME = "f#3:3 a3:1 d4:2"
for one, more in ((hn, .02), (cel, 0)):  # the breath of the one and the edge of the other
    S(one, 48, WAY, v=.5 + more), S(one, 110, "d4:3 c4:1 b3:3 d4:1 c4:2 b3:1.8", v=.64 + more), S(one, 170.5, HOME, v=.6 + more), S(one, 176, "b3:1 d4:2 e4:2 a3:6", v=(.8 + more, .9, .5))
cl = t.part("clarinet", level=0, hall=-9, room=-10, pan=.1)
S(cl, 72, "-:.5 a4 d5:.75 f4:1.25 c5:1.5", v=.6)  # what one says; the cello has the question at 75
S(cl, 80, "bb4:.25 c5 g4:.5 bb4:.25 c5 eb5:.75", v=.6), S(cl, 66, "e4:.5 a4:.55 c4:.9", v=.62), S(cl, 126, "b4:.5 e5:.55 g4:.9", v=.62)  # the swans, twice
gt = t.part("nylon", level=-1, room=-10, hall=-12, pan=-.25)
S(gt, 78.5, "bb4:.5 d5:.5 g4:.5 bb4:1", v=.66), S(gt, 77, "f4:.5 bb4 d5", v=.5), gt.arp(41.5, 42.5, "0 2 1 3 2 1", .5, 4, 55, 74, v=.42), gt.arp(77, 80, "0 2 1 3 2 1 3 2", .5, 4, 55, 72, v=(.5, .6))

# Every game has somebody else at the tune, and it changes hands at every cut.
many = {"marimba": t.part("marimba", level=0, room=-9, hall=-13, pan=-.3, loose=3), "vibes": t.part("vibes", level=0, room=-12, hall=-9, pan=.3, loose=3),
        "guitar": t.part("guitar", level=0, mute=.4, room=-10, hall=-12, pan=-.15, loose=3), "kalimba": t.part("kalimba", level=0, room=-10, hall=-11, pan=.2, loose=3),
        "clar2": t.part("clar2", "clarinet", level=0, room=-10, hall=-12, pan=-.1), "bells2": t.part("bells2", "piano", level=0, room=-10, hall=-12, pan=.1, loose=3)}
ALONG = TUNE.up(7).cut(12, 16) + TUNE.up(7) + TUNE.cut(0, 8) + line("-:.5 a4 g5:.5")  # from 94 to 108.75
CUTS = [(94, "marimba"), (95.5, "vibes"), (97, "guitar"), (98.5, "kalimba"), (100, "clar2"), (101.5, "bells2"), (103, "marimba"), (104.5, "kalimba"), (106.5, "vibes")]
for (a, w), b in zip(CUTS, [c[0] for c in CUTS[1:]] + [108.5]):
    x = ALONG.cut((a - 94) * 2, (b - 94) * 2)
    many[w].play(a / 2, x.up(-12) if w in ("clar2", "guitar") else x, v=.8)
S(many["vibes"], 156, "-:.5 f5 bb5:.75 d5:1.25! a5:1", v=.62)  # each season has the same four notes, on something else
many["marimba"].arp(55, 56, "0 2 - 1 3 - 2 -", .25, 4, 55, 72, v=.6)
many["kalimba"].arp(55, 55.75, "0 3 1+ 2 0+ 3 2+ 1", .25, 4, 67, 84, v=.6)  # bumpers
many["guitar"].comp(59.75, 61.25, ((0, .3, 1), (.75, .3, .8), (1.5, .3, .9), (2.25, .3, .8), (3, .3, .9)), 3, 52, 67, v=.7)

# ---------------------------------------------------------------- the air --
pad_ = t.part("pad", level=-6, top=1700, a=.5, d=.9, moves=.6, hall=-9, fx=[ducks(0.38)])
pad_.hold(1.4, 5.5, 3, 55, 71, v=.3).hold(5.5, 6.7, 4, 52, 72, v=.55).hold(8.5, 12.75, 3, 52, 69, v=.4).hold(18.25, 21, 3, 52, 69, v=.42)
pad_.hold(22, 23.75, 3, 55, 72, v=.5).hold(28, 33, 3, 55, 72, v=.55).hold(34.5, 35.75, 5, 48, 72, v=.75).hold(36, 42.5, 3, 53, 69, v=.36)
pad_.hold(44, 52.25, 3, 55, 72, v=.5).hold(52.25, 55, 4, 53, 72, v=.55).hold(60, 63, 4, 55, 72, v=.6).hold(63.5, 66, 4, 55, 72, v=.6).hold(66, 67, 4, 55, 74, v=.6)
pad_.hold(74.75, 76.75, 3, 53, 69, v=.33).hold(84.25, 85.25, 4, 57, 78, v=.6).hold(85.25, 86, 3, 57, 74, v=.5).hold(88, 90.8, 4, 57, 76, v=.8)
sea = t.part("under water", "pad", level=-3, top=600, a=.15, d=.5, moves=1.0, hall=-5)
S(sea, 26.6, "db3+ab3+f4+c5:4.6", v=.7)
st = t.part("strings", level=-3, mute=.35, hall=-6)
st.hold(5.5, 6.75, 4, 60, 79, v=(.6, .75)).hold(22, 23.75, 3, 64, 81, v=.5).hold(30, 33, 3, 65, 84, v=(.5, .7)).hold(33.5, 34.5, 3, 65, 84, v=.75).hold(34.5, 35.9, 4, 60, 77, v=(.8, .5))
st.hold(44, 47, 3, 66, 84, v=.6).hold(55, 59, 3, 64, 83, v=.6).hold(54.25, 55, 4, 57, 76, v=(.45, .8))
S(st, 120, TUNE.cut(0, 5), v=.8), S(st, 122.5, "a5:2.5 e5:1.5", v=.6), S(st, 124.5, "f5:2 d5:.9", v=.8), S(st, 127, "f5:2 d5:1 g5:2 e5:1 a5:2 b5 c6:1", v=(.75, .95))  # the same tune over other chords, and higher with every ring
st.hold(79, 80, 3, 55, 74, v=.45).hold(80, 83, 4, 58, 79, v=(.55, .95)).hold(83, 84.25, 3, 66, 83, v=.7).hold(85.25, 86, 3, 66, 83, v=.55)
S(st, 176, "d5:2 f#5:1 b5 e5 a5:6.5", v=(.9, .95, .55)), st.hold(89.25, 90.8, 4, 50, 66, v=.6)
ch = t.part("choir", level=-6, hall=-3, vowel="ah")
ch.hold(34.5, 35.9, 3, 55, 72, v=.6).hold(88, 90.6, 4, 54, 74, v=.75).hold(44, 45.9, 3, 55, 72, v=.55)

# ------------------------------------------------------------- the cinema --
box_ = t.part("cylinder", level=-1, hall=-6, room=-12)
<<<<<<< HEAD
S(box_, 142.5, "e5:1 a5 c5 g5:2 d5:1 a5 g5 e5 d5 c6 f5 a5:2", v=(.5, .62, .5)), S(box_, 149.5, "c5:1 a5 g5 bb4 d5 a5", v=(.55, .45))
=======
S(box_, 142.5, "e5:1 a5 c5 g5:2 d5:1 a5 g5 e5 d5 c6 f5 a5:2", v=(.5, .62, .5)), S(box_, 149.5, "f5:1 a5 c5 d5 bb4 f5", v=(.55, .45))
>>>>>>> 5da5bd992d5c214dc3574c2b40398405cc7a7831
rh = t.part("rhodes", level=-6, room=-12, hall=-9)
for s_ in WALTZES:
    b = s_ * 2
    c = voicing(t.chord_at(b), 3, 53, 69)
    rh.chord(0, c, .7, .42, .01, beat=b + 1).chord(0, c, .7, .34, .01, beat=b + 2)
rh.hold(76.25, 76.9, 3, 53, 69, v=.4)
for s_ in (66, 126):  # the swans: a chord on the second beat, as if there were a third
    rh.chord(0, voicing(t.chord_at(s_ * 2), 3, 53, 69), .8, .5, .01, beat=s_ * 2 + 1)
    up.note(0, 31 + (t.chord_at(s_ * 2).bass - 31) % 12, .9, .6, beat=s_ * 2)

last = t.part("last", "pluck", level=-3, ring=.28, loose=0)
last.note(LAST / 2, "d4", .6, .8)

t.echo.update(beats=0.75, keep=0.36, times=5)
<<<<<<< HEAD
# The limits are made for songs that run beside a game. A film may be quieter and louder.
t.excuse("range", "the dawn, the dark cinema and the last train are in one piece")
t.excuse("jump", "nobody breathes before the bat")
t.excuse("end", "the last sound is a dry note after silence")
=======
>>>>>>> 5da5bd992d5c214dc3574c2b40398405cc7a7831


def hush(a, b, keep=()):
    """Between two seconds only these play: what begins there goes, and what sounds until then stops."""
    for p in t.parts.values():
        if p.name not in keep:
            p.notes = [(n[0], n[1], min(n[2], a * 2 - n[0]) if n[0] < a * 2 and n[1] else n[2], *n[3:]) for n in p.notes if not a * 2 - 1e-6 <= n[0] < b * 2 - 1e-6]


SWANS = ("clarinet", "rhodes", "upright")
hush(42.5, 43.9, ("snap", "swell", "bell")), hush(66, 67, SWANS), hush(126, 127, SWANS), hush(25.6, 26.6), hush(35.0, 36.5, ("bell", "pad")), hush(173.5, 176, ("pluck", "guitar", "keys", "bass", "kick", "clap", "hat", "strings", "pad"))
# The band goes home one by one while the switches go: who is silent from when, until the phone.
for who, s_ in (("crash", 172), ("conga low", 172), ("conga high", 172), ("piano", 172.25), ("horn", 172.25), ("cello", 172.25), ("strings", 172.5), ("shaker", 172.5), ("clap", 172.75), ("bass", 172.75), ("hat", 173), ("kick", 173), ("keys", 173.25), ("pad", 173.0)):
    p = t.parts[who]
    p.notes = [(n[0], n[1], min(n[2], s_ * 2 - n[0]) if n[0] < s_ * 2 and n[1] else n[2], *n[3:]) for n in p.notes if not s_ * 2 - 1e-6 <= n[0] < 173.5 * 2 - 1e-6]
# And on the phone they are all there again, but small.
keys.comp(86.75, 88, FEEL[0], 4, 57, 74, v=.8), kick.beat(86.75, 88, FOUR, v=.95), hats.beat(86.75, 88, "..x.", v=.9), clap.beat(86.75, 88, "....X...", v=.9), bass.roots(86.75, 88, 28, .82, rhythm=((0, .62, 1), (1.5, .4, .8), (2, .6, .9), (3.5, .4, .8)))

RANK = "pluck violin cylinder felt last bell horn organ strings clarinet cello nylon marimba vibes guitar kalimba clar2 bells2 bass deep upright harp run piano rhodes keys choir under-water pad".replace("-", " ").split()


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
FADER = [(0, -11), (7, -10), (10.9, -9), (11, -5.5), (13, -5.5), (14, -3.5), (25.4, -2), (25.55, -9), (26.55, -12), (26.6, -1), (29, -1.5), (32, -3), (42.5, -3), (43.9, -3), (44, -2), (47.4, -2), (47.5, -8), (47.97, -10), (48, -1.5), (57, -1), (58, -.5),
         (65.95, 0), (66, -1), (66.95, -1), (67, 0), (68.95, .5), (69, 2), (71.6, 0), (72, -2.5), (85.6, -2.5), (86, -9), (87.95, -9), (88, .5), (104.4, 0), (104.6, -1), (108.5, -1), (109.95, 0), (110, .5), (117.8, .5), (118, -1.5), (119.4, -1.5), (119.5, .5),
         (125.95, .5), (126, -1), (126.95, -1), (127, .5), (133, 0), (134, -3), (137.9, -4), (138.3, -14), (139.2, -40), (139.6, -90), (140.4, -90), (140.45, -3), (152.5, -3), (153.9, -4), (154, -.5), (155.9, -.5), (156, -3.5), (157.9, -3.5), (158, -3.2), (159.9, -3), (160, -1.5), (161.9, -1.2), (162, .3), (163.9, .5), (164, 1.5), (165.9, 1.5), (166, 2.5), (168.4, 2.5), (168.5, 1),
<<<<<<< HEAD
         (170.4, -1), (170.5, 1), (173.4, 0), (173.5, 0), (175.95, 0), (176, 1.6), (177.8, 1.3), (178.5, 1.3), (180.5, 1), (181.5, -10), (182, -90), (183.5, -90), (183.55, 0), (184, 0)]
=======
         (170.4, -1), (170.5, 1), (173.4, 0), (173.5, 0), (175.95, 0), (176, 2), (178.4, 2), (178.5, 1.5), (180.5, 1), (181.5, -10), (182, -90), (183.5, -90), (183.55, 0), (184, 0)]
>>>>>>> 5da5bd992d5c214dc3574c2b40398405cc7a7831


def lane(n, points):
    s, v = np.array(points, float).T
    return db(np.interp(np.arange(n) / SR, s, v)).astype(np.float32)


def scene(x, y, a, b, into=.02, out=.03):
    """y instead of x between two seconds."""
    k = np.interp(np.arange(x.shape[1]) / SR, (a - into, a, b, b + out), (0, 1, 1, 0)).astype(np.float32)
    return x * (1 - k) + y * k


def under_water(x):
    """26.6 to 29: nothing above 500 Hz gets through, and it sways."""
    n = x.shape[1]
    y = band(band(x, None, 420), None, 700)
    return y * (1.5 + .25 * np.sin(2 * np.pi * 1.3 * np.arange(n) / SR)).astype(np.float32)


def phone(x):
    """173.5 to 176: a loudspeaker as large as a fingernail, in the middle of the picture."""
    m = band(band(x.mean(0), 520, 3600), 520, 3600)
    m = np.tanh(3.0 * m / (np.abs(m[int(173.5 * SR):176 * SR]).max() + 1e-9)) * np.abs(m[int(173.5 * SR):176 * SR]).max() * .75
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
            if not np.isfinite(x).all():
                raise SystemExit(f"{who} is broken: not a number at {np.isnan(x[0]).argmax() / SR:.2f} s")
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
    x = scene(scene(x, under_water(x), 26.6, 28.95, .02, .06), phone(x), 173.5, 175.98, .01, .01)
    x = x * lane(n, FADER)
    most = 0.0
    for _ in range(4):
        x = x * np.float32(db(t.loud - master.loudness(x)))
        x, held = master.limit(x, float(db(-2)))
        if 20 * np.log10(held.min()) < -most:
            print(f"held most at {held.argmin() * 48 / SR:.2f} s: {20 * np.log10(held.min()):.1f} dB")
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
