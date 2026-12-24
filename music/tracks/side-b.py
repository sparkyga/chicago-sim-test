"""Side B. A record that lay somewhere in the city: the last slow dance of an evening long ago. It begins small and worn, a gramophone in somebody's room; a cello has the part of the singer. While it
plays (from bar 4) the walls move apart, and for the middle part (bar 17) one stands in the hall itself, with a violin and all the players around. The tune falls: C, B, A, A flat,
G, each time with a turn on the spot, as dancers do, and a leap. Then it is a record again, the needle sticks (bar 30), jumps to the last chord, and runs out."""
import numpy as np

from studio import *
from studio.dsp import F, band, drift, eq, warp

t = Track("Side B", bpm=66, key="C major", seed=1937, loud=-20, disc=True, rare=.2, line="The last dance, a long time ago")
t.breathe(4, 0.02)
VERSE = "| C6 | E7 | Am7 | Fm6 | C/E Ebdim7 | Dm7 G7 | C6 | G7sus4 |"
t.section("small", 0)
t.chords("| G7sus4 |"), t.chords(VERSE)
t.section("the walls move", 9)
t.chords(VERSE)
t.section("in the hall", 17)
t.chords("| Abmaj7 | Fm7 | Bbm7 | Eb7 | Abmaj7 | Fm7 | Dm7b5 | G7 |")
t.section("everybody", 25)
t.chords("| C6 | E7 | Am7 | Fm6 | C/E Ebdim7 |")
t.section("stuck", 30)
t.chords("| Dm7 | . | C6 | . |")
T = 1 / 3
STUCK, TURN = 30, 2.0  # the groove that will not let go, and how many beats one turn of the plate is


def worn(x, p):
    """Shellac: the middle of the sound, one channel, a plate that is not quite round. The same plate for everybody."""
    n = x.shape[1]
    i = np.arange(n, dtype=float)
    y = warp(x.mean(0), i + 13 * np.sin(2 * np.pi * 1.3 * i / SR) + 55 * drift(n, 0.2, dice("this very record")) - 200)
    y = eq(band(band(y, 150, None, 2), None, 3600, 2), ("bell", 900, 2.0, 0.8), ("bell", 2600, -3.0, 1.0))
    top = np.sqrt((y ** 2).mean()) * 6 + 1e-9
    y = (np.tanh(y / top + .05) - np.tanh(.05)) * F(top)
    a, L = int(p.track.time(STUCK * 4) * SR), int((p.track.time(STUCK * 4 + TURN) - p.track.time(STUCK * 4)) * SR)
    turn = y[a:a + L].copy()
    turn[:900] *= np.linspace(0, 1, 900).astype(F)
    turn[-900:] *= np.linspace(1, 0, 900).astype(F)
    y[a - 400:a] *= np.linspace(1, 0, 400).astype(F)  # the needle leaves its groove, and further down it lands again: no cut through a wave
    for k in range(4):
        y[a + k * L:a + (k + 1) * L] = turn[:len(y[a + k * L:a + (k + 1) * L])]
    y[a + 4 * L:a + 4 * L + 400] *= np.linspace(0, 1, len(y[a + 4 * L:a + 4 * L + 400])).astype(F)
    return np.array([y, y], F)


class Both:
    """The same player twice: on the record, in somebody's room, and in the hall. Writes to both, and the faders cross."""
    def __init__(self, name, voice, level, pan=0.0, hall=-7, fx=(), **k):
        self.small = t.part(name, voice, level=level, fx=[*fx, worn], room=-8, **k)
        self.big = t.part(f"{name} there", voice, level=level + .5, pan=pan, room=-13, hall=hall, church=-13, fx=list(fx), **k)
        self.small.ride((0, 0), (5, 0), (9, -6), (12, -20), (12.1, -60), (28.4, -60), (28.5, -18), (29.8, 0), (40, 0))
        self.big.ride((0, -60), (3.9, -60), (4, -30), (6, -14), (9, -4), (12, 0), (28, 0), (29.7, -14), (30, -60), (40, -60))

    def play(self, bar, what, both=True, **k):
        for p, on in ((self.small, not 12 <= bar < 25), (self.big, both and bar < STUCK)):
            if on:
                p.play(bar, what, **k)
        return self


NOTES = "e4:2/3 f4:1/3 d4:2/3 e4:1/3 c5:2 | d4:2/3 e4:1/3 c#4:2/3 d4:1/3 b4:2 | c4:2/3 d4:1/3 b3:2/3 c4:1/3 a4:2 | ab4:2 g4:1 f4:1 | g4:2/3 a4:1/3 f#4:2/3 g4:1/3 a4:2 | f4:2/3 g4:1/3 e4:2/3 f4:1/3 e4:2 | d4:1 g4:3"
TUNE = line(NOTES)
ce = Both("singer", "cello", 0, pan=-0.12, mute=0.45)
vl = Both("violin", "violin", -1.5, pan=0.22, mute=0.6, fx=[tone(("bell", 2400, -4.5, 0.9))])
cl = Both("clarinet", "clarinet", -6, pan=-0.3)
ce.play(1, TUNE, v=(.5, .56, .44))
vl.play(9, TUNE, v=(.46, .56, .46), up=12)
cl.play(9, "-:2 g4:2/3 a4:1/3 g4:1 | -:2 g#4:2/3 b4:1/3 g#4:1 | -:2 e4:2/3 g4:1/3 e4:1 | -:2 d4:1 ab4:1 | e4:2 eb4:2 | d4:2 b3:2 | e4:4", v=.36)
vl.play(17, "eb5:3 c5:1 | g5:3 f5:1 | f5:2 db5:1 c5 | c5:3 -:1 | eb5:3 c5:1 | ab5:3 g5:1 | f5:2 d5:1 c5 | b4:3 -:1", v=(.5, .66, .5))
cl.play(17, "-:3 ab4:1 | c5:2 ab4:2 | -:3 f4:1 | g4:2 f4:1 eb4 | -:3 ab4:1 | c5:4 | ab4:3 -:1 | f4:3 -:1", v=.4)
vl.play(25, TUNE.cut(0, 19.4), v=(.56, .62), up=12)
ce.play(25, TUNE.cut(0, 20), v=(.5, .56)).play(30, TUNE.cut(20, 22), v=.5).play(32, "d4:1 g4:4", v=(.44, .34))

# The rhythm: a guitar on every beat, a bass on one and three, a brush that goes round.
gt = Both("guitar", "nylon", -9, pan=-0.35, hall=-12, ring=0.22, where=0.12)
CHOP = ((0, .4, .8), (1, .3, 1), (2, .4, .8), (3, .3, 1))
for p, a, b in ((gt.small, 0, 12), (gt.small, 28, STUCK), (gt.big, 4, STUCK)):
    p.comp(a, b, CHOP, 3, 50, 64, v=.45)
gt.small.comp(STUCK, STUCK + .5, CHOP[:2], 3, 50, 64, v=.45).hold(32, 33.5, 3, 50, 64, v=.4)
for q in (gt.small, gt.big):  # not under the B of the turn
    q.notes = [n for n in q.notes if not (n[0] in (13.0, 45.0, 109.0) and n[1] == pitch("c4"))]
ba = Both("bass", "upright", -4, pan=0.05, hall=-16)
BASS = "c2:1.8 -:.2 g2:1.8 -:.2 | e2:1.8 -:.2 b1:1.8 -:.2 | a1:1.8 -:.2 e2:1.8 -:.2 | f2:1.8 -:.2 ab1:1.8 -:.2 | e2:1.8 -:.2 eb2:1.8 -:.2 | d2:1.8 -:.2 g1:1.8 -:.2 | c2:1.8 -:.2 g1:1.8 -:.2 | g1:1.8 -:.2 b1:1 d2"
ba.play(0, "g1:1.8 -:.2 d2:1.8 -:.2", both=False, v=.5).play(1, BASS, v=.5).play(9, BASS, v=.52)
ba.play(17, "ab1:1.8 -:.2 eb2:1.8 -:.2 | f2:1.8 -:.2 c2:1.8 -:.2 | bb1:1.8 -:.2 f2:1.8 -:.2 | eb2:1.8 -:.2 bb1:1.8 -:.2 | ab1:1.8 -:.2 eb2:1.8 -:.2 | f2:1.8 -:.2 c2:1.8 -:.2 | d2:1.8 -:.2 ab1:1.8 -:.2 | g1:1.8 -:.2 d2:1 b1", v=.54)
ba.play(25, line(BASS).cut(0, 20), v=.54).play(30, "d2:1.8", v=.5).play(32, "c2:4", v=.46)
br = Both("brush", "brush", -16, pan=0.3, hall=-12)
for p, a, b in ((br.small, 0, 12), (br.small, 28, STUCK), (br.big, 4, STUCK)):
    p.beat(a, b, ".x.x", v=.5, step=1.0)
for bar in range(9, STUCK):  # on the record one hears only the taps
    br.big.hit(bar, .42, beat=0, long=1.6).hit(bar, .36, beat=2, long=1.6)
# A piano that fills the holes, from above.
pi = Both("piano", "piano", -6, pan=0.3, old=1.4, felt=0.4)
pi.play(0, "d5+f5:1 c5+e5:1/3 a4+c5 g4 f4:1 -:1", both=False, v=.4).play(4, "-:3 c5:1/3 d5 f5", v=.34).play(8, "-:1 g4:1/3 a4 c5 d5 e5 g5 a5:1", v=.4)
pi.play(12, "-:3 c5:1/3 d5 f5", v=.34).play(15, "-:1 e5:1/3 g5 a5 c6:1 a5:1/3 g5 e5", v=.38).play(16, "d5:1/3 c5 g4 f4:1 b4:1 eb5:.8 -:.2", v=.4)
pi.play(20, "-:1 g5:1/3 bb5 g5 eb5:1 bb4:1/3 g4 eb4", v=.38).play(24, "-:1 f4:1/3 g4 b4 d5:1 f5:1", v=.4).play(26, "-:3 b4:1/3 d5 e5", v=.36).play(28, "-:3 c5:1/3 d5 f5", v=.36)

# Only there.
s = t.part("strings", level=-9, a=0.7, d=1.4, mute=0.6, hall=-6, church=-10, spread=0.5)
s.play(12, "ab3+d4:4 | g3+c4:2 a3+c4 | a3+c4 b3+f4 | c4+g4:4 | c4+f4", v=(.3, .45))
s.play(17, "c4+g4:4 | c4+ab4 | db4+f4 | bb3+g4 | c4+eb4 | c4+ab4 | c4+f4 | b3+f4 | c4+g4 | b3+g#4 | g3+e4 | c4+f4 | c4+e4:2 c4+eb4", v=(.5, .56, .4))
mb = t.part("mirrors", "celesta", level=-10, hall=-5, sky=-10, pan=-0.1, spread=0.7)  # light from a ball of mirrors
for bar, some in zip(range(17, 25), ("c6 eb6 g6", "c6 f6 eb6", "f5 bb5 f6", "g5 eb6 bb5", "c6 eb6 g6", "c6 f6 eb6", "d6 f6 ab5", "d6 g6 b5")):
    for i in range(6):
        mb.note(bar, some.split()[(0, 2, 1, 0, 1, 2)[i]], 1.5, .3 + .015 * (bar - 17) + .04 * (i == 0), beat=i * T * 2)

# The needle.
dust = t.part("dust", "crackle", level=-27, dust=3, hiss=.25)
dust.bed(0, 8, (.05, 14)).bed(29, 34.5, (3, .4))
pop = t.part("pop", "tick", level=-16, m=60, fx=[tone(("high", 1500, -8))])
for k in range(5):
    pop.hit(STUCK, .8, beat=k * TURN + .02)
for k in range(2):
    pop.hit(33.7 + k * .5, .4 - .1 * k)
t.excuse("doubled", "the same players twice, on the record and in the hall")
t.tail = 2.5
