"""Holding Pattern. High over the city, waiting to be let down. The harmony goes round in three turns, C, E, A flat and C again, always a third up, and in that
circle every voice climbs a step or stays, forever: all of them sing the same line, one chord apart, and a piano touches them one after the other. When the high ones
fade the low ones have come in, so after twelve chords everything is exactly where it was. The ground itself is missing, for nobody plays the root, and so the
chords are cold. Once, in the middle, the clouds open and the bass comes in: the same notes are warm now, and a tune climbs from the horn to the violin, each
time beginning where it ended. Then the ground is gone again, and the first chord is back. Only a glass takes one more step."""
import numpy as np

from studio import *

t = Track("Holding Pattern", bpm=66, key="C major", seed=1903, where="air", line="Always climbing, never higher")
t.breathe(3, 0.03)
CHORDS = []  # (first bar, bars, root)
for bar, long, many in ((0, 3, 6), (18, 2, 6), (30, 3, 3), (39, 2, 1)):  # first bar, bars a chord, how many chords
    for i in range(many):
        root = ("C", "E", "Ab")[len(CHORDS) % 3]
        CHORDS.append((bar + i * long, long, root))
        t.chords(f"| {root}maj9 " + "| . " * (long - 1) + "|")
t.section("no ground", 0), t.section("the tune", 9), t.section("clouds open", 18), t.section("no ground", 30)

ROOT = {"C": 0, "E": 4, "Ab": 8}
CLIMB = {4: 2, 2: 1, 11: 0, 7: 1}  # a third becomes the next ninth, the ninth the next seventh, the seventh stays and is the fifth, the fifth becomes the third


TUNE = {"C": "g4 d5 e5 b4", "E": "b4 f#5 g#5 d#5", "Ab": "eb5 bb5 c6 g5"}


def aside(k, m):
    """Whether the tune of this chord needs the octave this note lies in. Then the voice steps aside and goes on afterwards, where it would have been."""
    if not 3 <= k <= 11:
        return False
    n = [pitch(x) - 12 * (6 <= k <= 8) for x in TUNE[CHORDS[k][2]].split()]
    return min(n) - 1 <= m <= max(n) + 1


def voice(m, first, last, come=0.0, go=0.0):
    """One voice from chord to chord, by the rule. `m` is its note in the chord `first`; it comes and goes over so many chords, so nobody hears it."""
    held = CHORDS[first][0]
    for k in range(first, last + 1):
        bar, long, root = CHORDS[k]
        up = CLIMB[(m - ROOT[root]) % 12]
        if aside(k, m):
            if held < bar:
                pad.note(held, m, (bar - held) * 4, .45)
            if long == 3:  # it takes its step, is heard for three beats, and makes room
                pad.note(bar, m, 3.0, .42)
            held = bar + long
        elif up or k == last or aside(k + 1, m):
            here = min(1.0, (k - first + 1) / (come + 1), (last - k + 1) / (go + 1)) * float(np.interp(k, (0, 4, 5, 6, 11, 12, 15), (.44, .48, .4, .56, .64, .44, .34)))
            pad.note(held, m, (bar + long - held) * 4, here)
            if long == 2:
                touch.note(held, m, 7, here * .9, 0.02 * (m % 7))
            held = bar + long
        m += up


pad = t.part("voices", "pad", level=-3, a=1.3, d=1.8, top=1400, moves=0.7, hall=-6, sky=-12, spread=0.5)
touch = t.part("touch", "felt", level=-5, pedal=True, room=-15, hall=-7, spread=0.35)
for m in ("e3", "b3", "g4", "d5"):
    voice(pitch(m), 0, 11, 0, 2)
voice(pitch("e3"), 6, 15, 1), voice(pitch("e4"), 9, 15, 2), voice(pitch("b4"), 9, 15, 2), voice(pitch("eb3"), 11, 15)

for bar, long, root in CHORDS:
    if long == 3 or bar == 39:  # with more time the piano touches the whole chord, slowly from below, and lets it hang
        for i, m in enumerate(sorted(m for a, m, l, v, h in pad.notes if a - .1 <= bar * 4 < a + l - .1)):
            touch.note(bar, m, 9, .42, 1.5 * i)

g = t.part("glass", level=-7, room=-14, hall=-6, sky=-8, pan=0.2)
for k, a, b in ((0, "d5", "e5"), (1, "f#5", "g#5"), (2, "bb5", "c6"), (12, "d5", "e5"), (13, "f#5", "g#5"), (14, "bb5", "c6"), (15, "d6", "e6")):
    g.play(CHORDS[k][0] + 1, f"{a}:2 {b}:6", v=(.5, .42) if k < 12 else (.44, .34))

def tune(p, k, up=0, v=(.45, .6, .5)):
    """Fifth, ninth, third, and down to the seventh, which is where the next one begins."""
    bar, long, root = CHORDS[k]
    a, b, c, d = TUNE[root].split()
    p.play(bar, f"-:3 {a}:1 | {b}:3 {c}:1 | {d}:3 -:1" if long == 3 else f"{a}:1 {b}:2 {c}:1 | {d}:3.7 -:.3", up=up, v=v)


vi = t.part("violin", level=-2, mute=0.8, hall=-5, room=-15, pan=-0.12, fx=[tone(("bell", 2100, -3, 1.0))])
hn = t.part("horn", level=-1, far=0.5, hall=-7, room=-14, pan=0.1)
for k in (3, 4, 5):
    tune(vi, k)
for i in range(3):
    tune(hn, 6 + i, -12, (.46 + .05 * i, .58 + .05 * i, .5 + .04 * i)), tune(vi, 9 + i, 0, (.5 + .04 * i, .62 + .04 * i, .54))

b = t.part("ground", "sub", level=-6, a=0.5, d=1.4, warm=0.35)
b.play(18, "c2:8 e2 ab1 c2 e2 ab1:9", v=(.5, .62, .5))
l = t.part("land", "felt", level=-4, pedal=True, room=-14, hall=-8)
l.play(18, "c2+c3:2 g2 e3:4 | e2+e3:2 b2 g#3:4 | ab1+ab2:2 eb3 c4:4 | c2+c3:2 g2 e3:4 | e2+e3:2 b2 g#3:4 | ab1+ab2:2 eb3 c4:4".replace("| ", ""), v=(.42, .55, .46))
h = t.part("harp", level=-7, hall=-7, pan=0.25)
for k in range(6, 12):
    bar, long, root = CHORDS[k]
    lo = 74 if k < 9 else 52  # above the horn, below the violin
    c = [m for m in chord(f"{root}maj9").notes(lo, lo + 22) if (m - ROOT[root]) % 12]
    for i in range(16):
        h.note(bar + i // 8, c[(0, 2, 4, 6, 5, 3, 1, 3)[i % 8] % len(c)], 2.0 if i < 13 else (16 - i) / 2, .36 + .03 * (k - 6) + (.05 if i % 4 == 0 else 0), (i % 8) / 2)
t.excuse("line", "each phrase begins where the last one ended, that is the point")
t.tail = 8
