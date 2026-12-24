"""The Way Back. A side street in the sun, going home. Eight houses, a bar each, and the reed piano knows them all. The way home gets shorter every time one walks it: the second
round has seven houses, the next six, because one no longer looks at some of them. Then somebody on a porch has a long story (bar 23, a cello), and one can only nod.
After that five, four, three, two, and the last round is the first house alone, which is one's own."""
from studio import *

t = Track("The Way Back", bpm=78, key="A major", seed=78, loud=-20, where="home busy:.3 park:.3", hour="day gold:.6", sky="clear cloud heat:.6", doing="walk ride:.5 fish:.3", early=True, line="Eight houses, then seven, then six")
t.quality = 6
t.tempo((0, 76), (2, 78), (23, 78), (24, 72), (31, 72), (32, 80), (45, 80), (50, 64))

#        chord        the tune                             the cello, low           the guitar's answer, high
HOUSE = {
    1: ("Amaj9", "-:.5 e5 b4:1 c#5:2", "e3:4", "-:4"),
    2: ("C#m7", "-:.5 e5 g#4:1 b4:2", "g#3:4", "-:4"),
    3: ("F#m9", "-:.5 c#5 g#4:1 a4:2", "a3:4", "-:4"),
    4: ("F#m7/E", "b4:1.5 a4:.5 f#4:2", "f#3:4", "-:2 c#6:.5 a5 e5:1"),
    5: ("Dmaj9", "-:.5 a4 g#5:1 f#5:2", "f#3:4", "-:4"),
    6: ("A/C#", "c#5:1.5 b4:.5 a4:1 e4", "e3:3 c#3:1", "-:4"),
    7: ("Bm9", "-:.5 d5 a4:1 c#5:2", "d3:4", "-:4"),
    8: ("E9sus4", "a4:1.5 f#4:.5 b4:1 -:1", "b2:4", "-:3 e5:.5 f#5"),
}
ROUNDS = ((1, 2, 3, 4, 5, 6, 7, 8), (1, 2, 3, 4, 5, 7, 8), (1, 3, 4, 5, 7, 8), (1, 3, 5, 7, 8), (1, 5, 7, 8), (1, 5, 8), (1, 8), (1,))
NAMES = "eight seven six five four three two home".split()

w = t.part("tune", "wurli", level=0, room=-12, hall=-10, echo=-17, pan=0.04, fx=[tremolo(4.2, 0.12), tone(("bell", 4200, 3, .7))])
c = t.part("cello", level=-5, room=-13, hall=-8, pan=-0.25, mute=0.45, press=0.3)
g = t.part("answer", "nylon", level=-5, room=-10, hall=-11, pan=0.3)
h = t.part("gilt", "celesta", level=-8, hall=-7, pan=0.2)

t.section("the corner", 0)
t.chords("| Amaj9 | E9sus4 |")
w.chord(0, "g#3 c#4 e4 b4", 3.6, .34, .05).chord(1, "a3 d4 f#4 b4", 3, .34, .05)
bar, starts = 2, []
for i, r in enumerate(ROUNDS):
    if i == 3:
        t.section("a long story", bar)
        STORY = bar
        t.chords("| Fmaj9 | . | Dm9 | . | Bbmaj9 | . | Gm9 | E9sus4 |")
        bar += 8
    t.section(NAMES[i], bar)
    starts.append(bar)
    hard = (.5, .54, .56, .58, .56, .52, .48, .42)[i]
    for j, n in enumerate(r):
        chord_, tune, low, answer = HOUSE[n]
        t.chords("| " + ("Dmaj9" if i == 7 else chord_) + " |")
        if i == 7:
            w.play(bar, "-:.5 e5 b4:3", v=hard)
        elif i == 3:  # the story is still in one's ear: the cello has the tune, and the piano walks beside it
            c.play(bar + j, tune, up=-12, v=.6)
        else:
            w.play(bar + j, tune, v=hard)
        if i in (1, 2, 4):
            c.play(bar + j, low, v=.42)
        if i in (0, 2, 4):
            g.play(bar + j, answer, v=.42)
        if i in (2, 4) and n in (1, 5):
            h.play(bar + j, tune, up=12, v=.34)
    bar += len(r)
t.section("the door", bar)
t.chords("| . | . |")
END = bar + 2

# The story. It goes on and on, and the piano nods.
c.play(STORY, "-:1 e4:.5 c4 a3:1 g4 | e4:1.5 c4:.5 d4:1 -:1 | -:.5 f4 c4 e4 a4:2 | c4:2.5 -:1.5 | -:.5 f4 d4 c4 a4:1.5 f4:.5 | c5:1 a4:.5 f4 d4:1 -:1 | -:.5 bb4 f4 a4 d4:1.5 f4:.5 | e4:3 -:1", v=(.5, .66, .5))
for at, two in ((1, "e5 c5"), (3, "f5 e5"), (5, "f5 d5"), (7, "e5 b4")):
    w.play(STORY + at, "-:2.5 {}:.5 {}:1".format(*two.split()), v=.36)

n = t.part("nylon", level=-6, room=-11, hall=-15, pan=-0.2, spread=0.15)
R = starts
n.arp(0, 2, "0 - 2 1 3 - 2 -", 0.5, 4, 52, 68, v=(.38, .46))
n.arp(R[0], R[1], "0 - 2 1 3 - 2 -", 0.5, 4, 50, 65, v=.42)
n.arp(R[1], R[2], "0 - 2 1 3 1 2 -", 0.5, 4, 50, 65, v=.44)
n.arp(R[2], STORY, "0 1 2 1 3 1 2 -", 0.5, 4, 50, 65, v=(.46, .4))
n.comp(STORY, STORY + 8, ((0, 3.5, 1),), 3, 50, 63, v=.36, roll=.05)
n.arp(R[3], R[4], "0 1 2 3 2 1 2 1", 0.5, 4, 69, 84, v=.40)  # above the cello, and out of the way of its long notes
n.rest(R[3] + 2, R[3] + 4).play(R[3] + 2, "-:.5 c#5 e5 f#5 e5 c#5 e5 - | -:.5 a4 b4 f#5 a5 f#5 b4 -", v=.38)
n.arp(R[4], R[6], "0 1 2 1 3 1 2 -", 0.5, 4, 50, 65, v=(.46, .4)).arp(R[6], R[7], "0 - 2 - 3 - 2 -", 0.5, 4, 50, 65, v=(.38, .3))
n.chord(R[7], "d3 a3 c#4", 6, .34, .06)

b = t.part("upright", level=-4, room=-15, spread=0)
b.roots(R[1], R[2], 28, v=.5, rhythm=((0, 2.7, 1),))
b.roots(R[2], STORY, 28, v=.54, rhythm=((0, 1.7, 1), (2, 1.6, .75)))
b.roots(STORY, STORY + 8, 28, v=.40)
b.roots(R[3], R[6], 28, v=.56, rhythm=((0, 1.7, 1), (2, 1.6, .75))).roots(R[6], R[7], 28, v=.44, rhythm=((0, 3, 1),)).note(R[7], "d2", 6, .4)
s = t.part("strings", level=-11, hall=-7, spread=0.4)
s.hold(STORY, STORY + 8, 2, 64, 76, v=(.3, .4)).hold(R[3], R[4] + 2, 2, 76, 88, v=(.34, .4)).hold(R[7], END, 3, 57, 73, v=(.34, .24))
r = t.part("brush", level=-14, room=-12, pan=0.18)
r.beat(R[2], STORY, "..x...x.", v=.42, step=.5).beat(R[3], R[6], "..x..ox.", v=.46, step=.5)
t.tail = 6
