"""Other People's Windows. Houses in the evening, and behind every lit window somebody practices the same little piece. First a child at a piano, plain chords, a wrong
note in the third bar, a stop, and another try. A violin, two floors up. Then (bar 22) somebody has it on an old record, in a warmer key, with a guitar and a band that
swings. A music box beside a bed plays it half as fast. From the corner (bar 38) one hears all of them, each a bar behind the other: it is a round, and nobody in it
knows. When one looks back the child has begun once more, and this time the third bar is right."""
from studio import *

t = Track("Other People's Windows", bpm=72, key="G major", seed=54, where="home park:.4", hour="night gold:.5", sky="clear cloud rain:.6 snow:.5 heat:.5", line="Everybody is practicing something")
t.breathe(4, 0.03)
t.tempo((0, 71), (22, 73), (30, 70), (38, 74), (46, 70), (51, 62))

ROUND = "| Gmaj9 | Em9 | Am9 | D9sus4 | Gmaj9 | Cmaj9 | Am11 | Cmaj9 |"
t.section("a piano", 0)
t.chords("| G | Em | . | G | Em | Am | . | . | D | G | C | D | G | . |")
t.section("a violin", 14)
t.chords(ROUND)
t.section("a record", 22)
t.chords("| Bb69 | Gm9 | Cm9 | F9sus4 | Bb69 | Eb69 | Cm11 | Eb69 |")
t.section("a music box", 30)
t.chords("| Gmaj9 | . | Em9 | . | Am9 | . | D9sus4 | . |")
t.section("the corner", 38)
t.chords(ROUND)
t.section("once more", 46)
t.chords("| . | G | Em | Am | D | . |")

half = line("g4:1 e5:2 d5:1 | b4:3 -:1 | a4:1 c5:2 b4:1 | a4:3 -:1")
tune = half + line("g4:1 e5:2 d5:1 | e5:2 c5 | d5:1 c5 a4:2 | g4:3 -:1")

# The child. The left hand knows its three notes better than the right one knows the tune.
HOUSE = dict(room=-9, hall=-14)
p = t.part("child", "piano", level=0, old=1.5, pan=-0.2, spread=0.1, pedal=True, loose=16, high=3800, **HOUSE)
q = t.part("left hand", "piano", level=-6, old=1.5, pan=-0.2, spread=0.1, pedal=True, loose=14, high=3000, **HOUSE)
BROKEN = {"G": "g3 d4 b3 d4", "e": "e3 b3 g3 b3", "a": "a3 e4 c4 e4", "D": "d3 a3 f#3 a3", "C": "c3 g3 e3 g3"}


def broken(bar, what, beats=4, v=.38):
    for i in range(int(beats * 2)):
        q.note(bar, BROKEN[what].split()[i % 4], .5, v * (1.1 if i % 4 == 0 else .9), i / 2)


p.play(0, half.cut(0, 7), v=(.38, .34))
broken(0, "G", 4, .30), broken(1, "e", 3, .27)
p.play(3, "g4:1 e5:2 d5:1 | b4:3 -:1 | a4:1 c#5:1.5 -:1.5", v=(.46, .5, .5))
broken(3, "G"), broken(4, "e"), broken(5, "a", 2)
t.allow(5, 6, "a wrong note, and a stop"), t.excuse("jump", "the child stops, and begins again")
t.allow(40, 43, "in a round a passing note does not ask who else is there")
p.play(7, tune.cut(8, 32), v=(.40, .54, .42))
for bar, what in enumerate("aDGCDG"):
    broken(7 + bar, what, 4 if bar < 5 else 2)

# Two floors up. From here on one also hears the street: two notes, one below and one above every tune.
v = t.part("violin", level=-1, hall=-7, room=-12, pan=0.3, mute=0.6)
v.play(14, tune, v=(.42, .60, .42))
s = t.part("strings", level=-8, a=2.2, d=2.4, hall=-5, spread=0.4, mute=0.7)
s.play(13, "d4+a5:36", v=.48).play(30, "b3+d4+a4:8 b3+d4+g4:8 c4+e4+g4:8 c4+e4+a4:8", v=(.55, .48)).play(45, "d4+a5:11", v=.40)

# The record: another key, a guitar and three friends, and it swings.
OLD = tape(wow=0.6, flutter=0.4, drive=0.25, age=0.35)
g = t.part("guitar", level=0, room=-12, hall=-16, low=110, high=5200, pan=-0.1, spread=0.1, fx=[OLD])
g.play(22, line("g4:2/3 e5:7/3 d5:1 | b4:5/3 a4:1/3 b4:1 -:1 | a4:2/3 c5:7/3 b4:1 | a4:3 -:1 | g4:2/3 b4:1/3 e5:2 d5:1 | e5:5/3 d5:1/3 c5:2 | d5:4/3 c5:2/3 a4:5/3 b4:1/3 | g4:3 -:1").up(3), v=(.48, .60, .46))
keys = t.part("record keys", "rhodes", level=-7, room=-12, low=200, high=3600, fx=[OLD])
keys.comp(22, 30, ((0, 1.4, .9), (5 / 3, .5, .6), (3, .8, .7)), 4, 53, 68, v=.46)
br = t.part("record brush", "brush", level=-11, room=-12, high=5000)
br.beat(22, 30, "o..x.oo..x.o", v=.7, step=1 / 3)

# Beside a bed.
m = t.part("music box", "cylinder", level=-3, hall=-7, room=-14, pan=0.22)
m.play(30, half.slow(2).up(12), v=(.5, .4))

# The corner: a round.
p.play(38, tune, v=(.46, .52, .44)), g.play(39, tune.cut(0, 28).up(-12), v=(.44, .54, .42))
m.play(40, tune.cut(0, 24).up(12), v=(.38, .46, .34)), v.play(41, tune.cut(0, 20), v=(.42, .5, .36))
# And once more.
p.play(47, half, v=(.42, .46, .38))
for bar, what, beats in ((47, "G", 4), (48, "e", 4), (49, "a", 4), (50, "D", 2)):
    broken(bar, what, beats, .34)

b = t.part("upright", level=-5, room=-13, spread=0)
WALK = ((0, 2.3, 1), (2.5, 1.2, .7, 7))
b.roots(14, 22, 31, .54, rhythm=WALK).roots(22, 30, 31, .58, rhythm=((0, .9, 1), (1, .9, .7, 7), (2, .9, .9), (3, .6, .7, 7), (11 / 3, .3, .5, 4)))
b.roots(30, 38, 31, .5).roots(38, 46, 31, .56, rhythm=WALK)
t.tail = 6
