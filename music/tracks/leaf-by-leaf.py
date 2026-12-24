"""Leaf by Leaf. A path in the park in October. A guitar plays a crown of broken chords, sixteen bars that come round, and every note of it is a leaf: once it has
fallen it is missing each time the chords come round again. A clarinet does what a leaf does, up a seventh with the wind and down step by step, and lands lower
every time. Behind the leaves, in the same octave, a slow line of strings has been there since the first bar; nobody notices. Then a gust takes nearly all of
them, and one can see the lake."""
from studio import *

t = Track("Leaf by Leaf", bpm=94, key="B minor", meter=3, seed=1031, where="park lake:.4 home:.4", days="autumn", hour="day gold night:.5", line="One can see the lake again")
t.breathe(4, 0.035)
t.tempo((0, 92), (44, 94), (54, 100), (55.8, 78), (56, 86), (74, 86), (83, 66))
ROUND = "| Bm9 | . | Gmaj9 | . | D69/F# | . | Em11 | . | Bm9 | . | F#m7 | . | Gmaj9 | . | A9sus4 | . |"
t.section("leaves", 0), t.chords(ROUND)
t.section("fewer", 16), t.chords(ROUND)
t.section("fewer", 32), t.chords(ROUND)
t.section("a gust", 48), t.chords("| Em11 | . | F#m7 | . | Gmaj9 | . | A9sus4 | . |")
t.section("the lake", 56), t.chords("| Dmaj9 | . | . | . | Gmaj9#11 | . | . | . | Bm11 | . | Gmaj9 | . | D69/F# | . | A9sus4 | . |")
t.section("bare", 72), t.chords("| Bm9 | . | Gmaj9 | . | D69/F# | . | Em11 | . | Gmaj9#11 | . | . |")

CROWN = {"Bm9": "a4 b4 d5 f#5 a5 b5", "Gmaj9": "g4 b4 d5 f#5 a5 b5", "D69/F#": "a4 b4 e5 f#5 a5 b5", "Em11": "g4 b4 d5 f#5 a5 b5", "F#m7": "a4 c#5 e5 f#5 a5 c#6",
         "A9sus4": "g4 b4 d5 e5 a5 b5", "Dmaj9": "a4 c#5 e5 f#5 a5 c#6", "Gmaj9#11": "a4 b4 d5 f#5 a5 c#6", "Bm11": "a4 b4 e5 f#5 a5 b5"}
TWIG = (0, 2, 1, 3, 2, 4, 3, 5, 4, 2, 3, 1)  # two bars, up and down again
wind = dice("october", 1031)
falls = [float(wind.uniform(13, 48)) if i % 6 else float(wind.uniform(34, 56)) for i in range(96)]  # the bar in which each leaf comes down; those on the beat hold longest
last = {6 * 2: 99, 6 * 4: 99, 6 * 9 + 3: 99, 6 * 13: 99}  # and a few that stay
g = t.part("leaves", "nylon", level=-2, room=-13, hall=-11, spread=0.5, pan=-0.1, fx=[tone(("bell", 2050, -8, 0.8))])
h = t.part("falling", "harp", level=-9, room=-14, hall=-6, spread=0.9)
for bar in (*range(0, 48), *range(56, 80)):
    c = CROWN[t.chord_at(bar * 3).name].split()
    for j in range(6):
        i = (bar % 16 if bar < 48 else (bar - 56) % 16) * 6 + j
        down = last.get(i, falls[i])
        if bar < down:
            g.note(bar, c[TWIG[(bar % 2) * 6 + j]], min(2.5, (2 - bar % 2) * 3 - j / 2 + .1), .42 + (.07 if j == 0 else 0) + .05 * float(wind.uniform(-1, 1)), j / 2)
            if down < bar + 16 and down < 48 and i % 2:  # its last time: it comes down
                k = TWIG[(bar % 2) * 6 + j]
                for n in range(1, k + 1):
                    h.note(bar, c[k - n], .8, .42 - .04 * n, j / 2 + n / 3)
# the gust
for bar in range(48, 55):
    c = CROWN[t.chord_at(bar * 3).name].split()
    for j in range(9 if bar < 54 else 6):
        n = [pitch(x) for x in c[::-1]] + [pitch(x) - 12 for x in c[::-1]]
        h.note(bar, n[(j + 2 * (bar % 2)) % 12], min(2.0, (2 - bar % 2) * 3 - j / 3), .3 + .035 * (bar - 48) - .012 * j, j / 3)

for j, m in enumerate("f#5 d5 b4 a4 f#4 d4".split()):  # the last one
    (h if j else g).note(81, m, 6, .5 - .04 * j, j * .5)
b = t.part("trunk", "nylon", level=-4, room=-14, hall=-12, spread=0)
u = t.part("root", "upright", level=-4, room=-16)
for bar in range(0, 82, 2):
    c = t.chord_at(bar * 3)
    b.note(bar, 40 + (c.bass - 40) % 12, 5.5, .5)
    if bar % 4 == 2 and bar < 72:
        b.note(bar + 1, 47 + (c.root + 7 - 47) % 12, 2.5, .36, 1)
    if 8 <= bar < 48 or 56 <= bar:
        u.note(bar, 28 + (c.bass - 28) % 12, 4.5 if bar < 56 else 5.8, .5)

cl = t.part("clarinet", level=0, air=0.7, room=-14, hall=-7, pan=0.12)
cl.play(7, "-:2 b3:1 | a4:2 g4:1 | f#4:3 | -:3 | -:2 b3:1 | a4:2 g4:1 | f#4:2 e4:1 | d4:3 | -:3", v=(.42, .52, .4))
cl.play(19, "-:2 b3:1 | a4:2 g4:1 | f#4:2 e4:1 | d4:3 | b3:3 | -:3 | -:3 | -:3 | -:2 b3:1 | b4:2 a4:1 | g4:2 f#4:1 | e4:2 d4:1 | b3:3 | a3:3 | f#3:3", v=(.44, .58, .4))
cl.play(39, "-:2 b3:1 | a4:3 | -:2 b3:1 | b4:2.5 -:.5 | -:2 e4:1 | d5:2.5 -:.5 | -:3 | -:1 e4:1 g4:1 | e5:3 | -:3", v=(.42, .62))
cl.play(58, "d4:3 | c#5:3 | c#5:2 b4:1 | a4:3 | -:3 | b3:3 | a4:6 | f#4:3 | e4:3 | d4:3 | -:3", v=(.44, .56, .4))
cl.play(75, "-:2 b3:1 | a4:2 g4:1 | f#4:3 | -:3 | -:2 b3:1 | a4:3 | -:3", v=(.44, .36))

s = t.part("lake", "strings", level=-4, a=1.6, d=2.0, mute=0.7, hall=-5, sky=-12, spread=0.4, fx=[tone(("bell", 2200, -8, 0.9))])
VIEW = "f#5:12 e5:6 d5:6 d5:6 c#5:6 b4:6 b4:6"
for bar in (0, 16, 32):
    s.play(bar, VIEW, v=.4)
s.play(48, "b4+d5:6 a4+c#5:6 b4+d5:6 b4+e5:6", v=(.4, .6))
s.play(56, "a4+f#5:18 b4+e5:6 b4+d5:12 a4+e5:6 b4+f#5:6", v=(.5, .56, .5))
low = t.part("shore", "strings", level=-8, a=1.8, d=2.4, mute=0.8, hall=-5, spread=0.2)
low.play(56, "d3+a3:12 g2+d3:12 b2+f#3:6 g2+d3:6 f#3+a3:6 a2+e3:6", v=(.4, .5, .4))
s.play(72, "f#5:12 e5:6 d5:15", v=(.42, .3))
s.ride((0, -9), (16, -8), (44, -4), (52, 0), (72, 0), (80, -4))
t.excuse("line", "leaves and trunks are not melodies")
t.excuse("doubled", "the lake lies behind the leaves in the same octave, until they are gone")
t.tail = 7
