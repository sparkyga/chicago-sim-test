"""Other People's Windows. Houses in the evening, and behind every lit window somebody practices the same little piece. First a child at a piano, with a wrong note, a
stop and another try. A violin, two floors up. Then (bar 22) somebody has it on an old record, in a warmer key and with a band that swings. A music box beside a bed plays it
half as fast. From the corner (bar 38) one hears all of them, each a bar behind the other: a round, and nobody in it knows. When one looks back the child plays the end
once more, without a mistake."""
from studio import *

t = Track("Other People's Windows", bpm=72, key="G major", seed=54, where="home park:.4", hour="night gold:.5", sky="clear cloud", line="Everybody is practicing something")
t.breathe(4, 0.03)
t.tempo((0, 71), (22, 73), (30, 70), (38, 74), (46, 71), (54, 58))

ROUND = "| Gmaj9 | Em9 | Am9 | D9sus4 | Gmaj9 | Cmaj9 | Am11 | Cmaj9 |"
t.section("a piano", 0)
t.chords("| Gmaj9 | Em9 | Cmaj9 | . | Gmaj9 | Em9 | Am9 | . | Am9 | D9sus4 | Gmaj9 | Cmaj9 | Am11 | Cmaj9 |")
t.section("a violin", 14)
t.chords(ROUND)
t.section("a record", 22)
t.chords("| Bbmaj9 | Gm9 | Cm9 | F9sus4 | Bbmaj9 | Ebmaj9 | Cm11 | Ebmaj9 |")
t.section("a music box", 30)
t.chords("| Gmaj9 | . | Em9 | . | Am9 | . | D9sus4 | . |")
t.section("the corner", 38)
t.chords(ROUND)
t.section("once more", 46)
t.chords("| Gmaj9 | . | Gmaj9 | Cmaj9 | Am11 | Cmaj9 | . | . |")

tune = line("b4:2 d5:1 a4 | b4:2 g4 | a4:2 c5:1 b4 | a4:3 -:1 | b4:2 d5:1 a4 | b4:2 e5 | d5:2 c5:1 a4 | g4:3 -:1")

# The child. The left hand knows its three notes better than the right one knows the tune.
HOUSE = dict(room=-9, hall=-14)
p = t.part("child", "piano", level=0, old=1.5, pan=-0.28, spread=0.1, pedal=True, loose=16, high=3800, **HOUSE)
q = t.part("left hand", "piano", level=-7, old=1.5, pan=-0.28, spread=0.1, pedal=True, loose=14, high=3000, **HOUSE)
BROKEN = {"G": "g3 d4 b3 d4", "e": "e3 b3 g3 b3", "a": "a3 e4 c4 e4", "D": "d3 a3 g3 a3", "C": "c3 g3 e3 g3", "o": "g3 d4 a3 d4"}


def broken(bar, what, beats=4, v=.36):
    for i in range(int(beats * 2)):
        q.note(bar, BROKEN[what].split()[i % 4], .5, v * (1.1 if i % 4 == 0 else .9), i / 2)


p.play(1, "b4:2 d5:1 a4 | b4:2 -:2", v=(.30, .26))
broken(1, "e", 4, .24), broken(2, "C", 2, .22)
p.play(4, "b4:2 d5:1 a4 | b4:2 g4 | a4:2 c#5:1 -:1 | -:4", v=(.46, .5, .46))
broken(4, "G"), broken(5, "e"), broken(6, "a", 3)
t.allow(6, 7, "a wrong note, and a stop")
p.play(8, "a4:2 c5:1 b4 | a4:3 -:1 | b4:2 d5:1 a4 | b4:2 e5 | d5:2 c5:1 a4 | g4:3 -:1", v=(.40, .54, .42))
for bar, what in enumerate("aDGCaC"):
    broken(8 + bar, what, 4 if bar < 5 else 2, .36 if bar < 5 else .3)

# Two floors up.
v = t.part("violin", level=-1, hall=-7, room=-12, pan=0.3, mute=0.6)
v.play(14, tune, v=(.40, .60, .42))

# The record: another key, a guitar and three friends, and it swings.
OLD = tape(wow=0.6, flutter=0.4, drive=0.25, age=0.35)
g = t.part("guitar", level=0, room=-12, hall=-16, low=110, high=5200, pan=-0.1, spread=0.1, fx=[OLD])
SWUNG = line("b4:5/3 a4:1/3 d5:1 a4 | b4:4/3 a4:2/3 g4:2 | a4:5/3 b4:1/3 c5:1 b4 | a4:2 -:5/3 d5:1/3 | b4:5/3 a4:1/3 d5:1 a4 | b4:4/3 d5:2/3 e5:2 | d5:4/3 b4:2/3 c5:1 a4 | g4:3 -:1").up(-9)
g.play(22, SWUNG, v=(.46, .60, .46))
keys = t.part("record keys", "rhodes", level=-7, room=-12, low=200, high=3600, fx=[OLD])
keys.comp(22, 30, ((0, 1.4, .9), (5 / 3, .5, .6), (3, .8, .7)), 4, 55, 71, v=.46)
br = t.part("record brush", "brush", level=-11, room=-12, high=5000)
br.beat(22, 30, "o..x.oo..x.o", v=.7, step=1 / 3)

# Beside a bed.
m = t.part("music box", "musicbox", level=-3, hall=-7, room=-14, pan=0.22)
m.play(30, tune.cut(0, 16).slow(2).up(12), v=(.5, .4))

# The corner: a round.
p.play(38, tune, v=(.44, .5)), v.play(39, tune.cut(0, 28), v=(.46, .5, .4))
g.play(40, tune.cut(0, 24).up(-12), v=(.42, .52, .4)), m.play(41, tune.cut(0, 20).up(12), v=(.42, .5, .36))
for bar, what in enumerate("GeaDoCaC"):
    broken(38 + bar, what)
# Without a mistake.
p.play(48, tune.cut(16, 32), v=(.42, .46, .34))
for bar, what in enumerate("GCa"):
    broken(48 + bar, what, 4, .32)

# The street itself: two notes, one below and one above every tune, that belong to all of these chords.
s = t.part("strings", level=-8, a=1.8, d=2.4, hall=-5, spread=0.4, mute=0.7)
s.play(0, "d4+a5:56", v=.45).play(14, "d4+a5:32", v=.5).play(30, "b3+d4+a4:8 b3+d4+g4:8 c4+e4+g4:8 c4+e4+a4:8", v=(.55, .48)).play(38, "a3+d4:32", v=.5).play(46, "d4+a5:28", v=.42)
b = t.part("upright", level=-5, room=-13, spread=0)
WALK = ((0, 2.3, 1), (2.5, 1.2, .7, 7))
b.roots(3, 6, 31, .5).roots(8, 14, 31, .52).roots(14, 22, 31, .54, rhythm=WALK).roots(22, 30, 31, .58, rhythm=((0, .9, 1), (1, .9, .7, 7), (2, .9, .9), (3, .6, .7, 7), (11 / 3, .3, .5, 4)))
b.roots(30, 38, 31, .5).roots(38, 43, 31, .58, rhythm=WALK).roots(43, 46, 31, .56).roots(48, 53, 31, .48)
t.tail = 8
