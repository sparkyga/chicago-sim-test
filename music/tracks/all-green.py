"""All Green. Three in the morning. Somebody walks home, and it is a double bass that does the walking, a note a step. One held tone is the traffic light: low is green,
in the middle yellow, high is red, and at red everything stands still, though there is nobody for miles. A block, a wait, another block, another chord, always the same
light. The fourth one stays red for ever (bar 26); farther down the street the others change. A step, and back. Then the bass goes, on red. And at that moment (bar 32)
the whole avenue turns green, a wave from near to far, five fifths on top of each other, a bell strikes three, and one can walk down the middle of the street and
whistle. The next light turns red again, but by then nobody listens to it any more."""
from studio import *

t = Track("All Green", bpm=88, key="F major", seed=3, where="busy home river:.6 rail:.4", hour="late", after=40, line="Nobody there, and one still waits at red")
t.tempo((0, 88), (26, 88), (30, 90), (60, 90), (76, 84))

t.section("a block", 0)
t.chords("| Dm9 | . | . | . | . | . | . |")
t.section("a block", 7)
t.chords("| Bbmaj9#11 | . | . | . | . | . | . | . |")
t.section("a block", 15)
t.chords("| Gm9 | . | . | . | . | . |")
t.section("a long one", 21)
t.chords("| Am7add11 | . | . | . | . | . | . | . | . | . | . |")
t.section("all green", 32)
t.chords("| Fmaj9 | . | . | . | Bbmaj9#11 | . | Dm9 | . | Gm9 | . | Am7add11 | . | Bbmaj9 | . | C9sus4 | . | Fmaj9 | . | Gm9 | . | Am7add11 | . | Dm9 | . | . | . | . | . |")
t.section("home", 60)
t.chords("| Bbmaj9 | . | . | . | Gm9 | . | . | . | Dm9 | . | . | . | . | . | . | . |")

b = t.part("walker", "upright", level=0, room=-12, hall=-17, spread=0, loose=14, ring=1.15)
b.play(0, "d2 f2 g2 a2 | c3 a2 g2:2/3 f2:1/3 e2:1 | f2 d2 a1 c2 | d2 e2 f2 g2 | a2:2 d2:1.5 -:.5", v=(.50, .56, .44))
b.play(7, "-:1 bb1 d2 f2 | a2 g2 e2 f2 | d2:2/3 d2:1/3 c2:1 bb1 d2 | f2 g2 a2 c3 | bb2 g2 e2 c2 | f2:2 bb1:1.5 -:.5", v=(.50, .58, .44))
b.play(15, "-:1 g1 bb1 d2 | f2 a2 g2 f2:2/3 e2:1/3 | d2:1 bb1 a1 c2 | d2:2 g1:1.5 -:.5", v=(.50, .56, .44))
b.play(21, "-:1 a1 c2 e2 | g2 a2 g2 d2 | e2:2/3 e2:1/3 c2:1 d2 g1 | a1 c2 d2 e2 | g2:2 a1:1.5 -:.5", v=(.50, .56, .44))
b.play(28, "-:1 a1 c2 -:1", v=.40)  # no
b.play(30, "-:1 a1 c2 d2 | c2 d2 c2 e2", v=(.46, .60))  # yes
b.play(32, "f2 g2 a2 c3 | d3 c3 a2 g2:2/3 f2:1/3 | f2:1 d2 c2 d2 | f2 a2 g2 f2", v=(.62, .58))
b.play(36, "bb1 d2 f2 g2 | a2 f2 d2 c2 | d2 f2 a2 g2:2/3 a2:1/3 | f2:1 d2 c2 a1 | g1 bb1 d2 f2 | a2 g2 f2 d2 | a1 c2 e2 g2:2/3 a2:1/3 | e2:1 d2 c2 a1", v=(.56, .60, .56))
b.play(44, "bb1 c2 d2 f2 | g2 f2 d2:2/3 c2:1/3 c2:1 | c2 d2 f2 g2 | bb2 g2 f2 e2 | f2 a2 c3 a2 | g2 f2 e2 f2 | g2 f2:2/3 f2:1/3 d2:1 bb1 | g1 a1 bb1 c2", v=(.56, .62, .56))
b.play(52, "a1 c2 d2 e2 | g2 e2 c2 a1 | d2 e2 f2 a2 | c3 a2 f2:2/3 e2:1/3 e2:1 | d2 a1 d2 f2 | g2 a2 g2 f2 | d2 f2 a2 c3 | a2 g2 f2 d2", v=(.56, .52))
b.play(60, "bb1 d2 f2 a2 | g2 f2 d2 c2 | bb1 a1 bb1 d2 | f2 a2 g2:2/3 f2:1/3 f2:1 | g2 d2 bb1 a1 | g1 bb1 c2 d2 | f2 g2 a2 g2 | f2 d2 c2 e2", v=(.50, .44))
b.play(68, "d2 f2 g2 a2 | c3 a2 g2 e2 | f2 d2 a1 c2 | d2 e2 f2 a2 | g2 f2 d2 c2 | d2 f2 a2 g2", v=(.44, .36))
b.ride((0, 0), (59, 0), (66, -7), (74, -24))
f = t.part("feet", "brush", level=-19, room=-10, hall=-14, spread=0)
for beat, m, long, v, how in list(b.notes):
    if long >= .9:
        f.hit(0, v * (1.1 if beat % 2 else .8), beat)
f.hit(27, .3, 2).hit(27, .4, 3).hit(29, .35, 1).hit(29, .3, 1.5).hit(29, .45, 2)
f.ride((0, 0), (59, 0), (66, -9), (74, -30))

# The light. It only ever has these three notes; the street under it changes.
o = t.part("light", "organ", level=-6, bars="008300000", a=0.02, click=0.5, spread=0, fx=[leslie(speed=((0, 0.7),), drive=0.15)], room=-16, hall=-8, pan=0.12)
for bar, bars, n in ((0, 4, "a3"), (4, 1, "c4"), (5, 2, "e4"), (7, 5, "a3"), (12, 1, "c4"), (13, 2, "e4"), (15, 3, "a3"), (18, 1, "c4"), (19, 2, "e4"), (21, 4, "a3"), (25, 1, "c4"), (26, 6, "e4"), (32, 6, "a3"),
                     (60, 1, "c4"), (61, 5, "e4"), (66, 5, "a3"), (71, 1, "c4"), (72, 4, "e4")):
    o.note(bar, n, 4 * bars - .06, .5)
o.ride((0, 0), (32, 0), (37, -14), (59, -4), (72, -6), (76, -12))
q = t.part("far lights", "organ", level=-9, bars="008000000", a=0.05, click=0.2, spread=0, hall=-3, sky=-5, pan=-0.3)
for bar, beats, n in ((13.5, 14, "e5"), (19, 10, "c5"), (26.5, 6, "a4"), (28, 4, "c5"), (29, 11, "e5")):
    q.note(bar, n, beats, .5)

# All of them, and only this once: from light to light a fifth.
v = t.part("voices", "choir", level=-5, singers=9, a=1.6, d=4.5, spread=0.3, hall=-4, sky=-8)
for i, n in enumerate(("f3", "c4", "g4", "d5", "a5")):
    v.note(32, n, 20 - i, (.56, .56, .52, .46, .36)[i], 1.5 * i, vowel="ah")
c = t.part("bell", "bowl", level=-9, hall=-4, sky=-6, pan=0.35)
for i in range(3):
    c.note(33 + i, "d4", 5, .5 - .05 * i, 1.0)

p = t.part("night", "strings", level=-11, a=2.2, d=2.8, hall=-5, spread=0.4, mute=0.8)
# At red the strings stand still too. They come back when the bass goes.
p.play(0, "a4+c5:20 -:8 a4+d5:24 -:8 a4+d5:16 -:8 g4+d5:20 -:12 g4+d5:8 -:4", v=(.4, .5, .44))
p.play(37, "a4+d5:4 a4+c5:8 bb4+d5:8 g4+c5:8 a4+d5:8 bb4+d5:8 g4+c5:8 bb4+d5:8 g4+c5:8 a4+c5:24", v=(.4, .55, .4))
p.play(60, "a4+d5:32 a4+c5:24", v=(.4, .3))

w = t.part("whistle", "lead", level=0, room=-14, hall=-6, echo=-16, pan=-0.08, bright=0.2, glide=0.08, warble=9)
w.play(36, "-:2 f5:1 c5:2/3 d5:1/3 | g5:3 a5:2/3 e5:1/3 | f5:1 d5:3", v=(.44, .56, .48))
w.play(40, "-:2 e5:1 bb4:2/3 c5:1/3 | f5:3 g5:2/3 d5:1/3 | e5:1 c5:3", v=(.44, .54, .44))
w.play(48, "-:2 a5:1 f5:2/3 g5:1/3 | c6:3 d6:2/3 a5:1/3 | bb5:1 g5:3", v=(.52, .64, .54))
w.play(52, "-:2 d5:1 a4:2/3 c5:1/3 | e5:3 f5:2/3 c5:1/3 | d5:5", v=(.44, .5, .36))
t.excuse("line", "a bass that walks rests at red lights and nowhere else"), t.excuse("far lights", "they are so far off that most of them is echo")
t.echo.update(beats=0.667, keep=0.3)
t.tail = 6
