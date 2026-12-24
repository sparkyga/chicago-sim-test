"""Nothing Biting. A rod, a pier, an afternoon. A cast: a harp that hurries upwards and rings; far out something drops into the water, and rings spread from there, two voices that
move apart and grow softer. Then nothing. Every bar has five beats, one more than one expects, because waiting is the point. Now and then a steel guitar has a thought of four notes.
Once something nibbles (bar 13): everybody holds their breath, a cloud goes by in another key, and it was nothing. After the last cast the rings close."""
from studio import *

t = Track("Nothing Biting", bpm=50, key="Db major", meter=5, seed=5, loud=-21, where="lake park:.7 river:.6 water:.6", hour="day gold night:.8 dawn:.6 late:.5", sky="clear cloud:.9 fog:.8 rain:.6", doing="fish", line="Waiting is most of it")
t.breathe(4, 0.03)

t.section("cast", 0)
t.chords("| Dbmaj9 | . | . | Gbmaj9/Db | Dbmaj9 | . | Ebm11 | Gbmaj9/Db |")
t.section("further out", 8)
t.chords("| Bbm9 | . | Gbmaj9 | . | Dbmaj9 |")
t.section("nibble", 13)
t.chords("| Dbmaj9 | Amaj9 | . | . | Bmaj9 | Ab9sus4 |")
t.section("nothing", 19)
t.chords("| Dbmaj9 | . | . | Gbmaj9/Db | Dbmaj9 | . | Gbmaj9/Db | . |")

h = t.part("harp", level=0, room=-15, hall=-7, sky=-16, pan=-0.15, spread=0.3, ring=1.3)
r = t.part("rings", "glass", level=-5, rub=0.05, hall=-6, sky=-10, pan=0.1, spread=0.9)
d = t.part("drop", "felt", level=-4, pedal=True, room=-14, hall=-6)


def cast(bar, notes, v=.5):
    """The rod comes over: every note a little earlier than the last."""
    beat, step = 0.0, .56
    for i, n in enumerate(notes.split()):
        h.note(bar, n, 9, v * (.7 + .3 * i / 6), beat=beat)
        beat, step = beat + step, step * .74


def rings(bar, beat, low, high, v=.42):
    """Two voices that start on one note and move apart, softer and slower each time."""
    step = 1.0
    for a, b in zip(low.split(), high.split()):
        for n in {a, b}:
            r.note(bar, n, 4, v, beat=beat)
        beat, step, v = beat + step, step * 1.16, v * .8


cast(0, "db3 ab3 eb4 f4 ab4 c5 eb5"), d.note(0, "db2", 9, .42, beat=3.5).note(0, "db3", 9, .3, beat=3.5)
rings(0, 4.5, "f5 eb5 c5 ab4 f4", "f5 ab5 c6 eb6 f6")
cast(8, "bb2 f3 db4 f4 ab4 c5 f5", .52), d.note(8, "bb1", 9, .4, beat=4).note(8, "bb2", 9, .3, beat=4)
rings(9, 0, "f5 db5 c5 ab4", "f5 ab5 c6 db6")
cast(19, "db3 ab3 eb4 f4 ab4 c5 eb5", .4), d.note(19, "db2", 9, .36, beat=3.5).note(19, "db3", 9, .26, beat=3.5)
rings(19, 4.5, "ab4 c5 eb5 f5", "eb6 c6 ab5 f5", .34)  # the water closes again

# Thoughts. A steel guitar picks a note and leans into the next one.
g = t.part("steel", level=0, hall=-5, sky=-14, echo=-15, pan=0.12, spread=0.1)
beat = 60 / 50


def think(bar, a, b, c, e, v=.5, low=()):
    """Four notes: one that slides up to a second, a third that is held, and a last one, lower."""
    up = pitch(a) - pitch(b)
    g.note(bar, b, 2.3, v, bend=up, after=1.45 * beat, glide=.32)
    g.note(bar, c, 3.4, v * .95, beat=2, bend=1, after=.02, glide=.2)
    g.note(bar + 1, e, 3.6, v * .8, bend=2 if e != "ab4" else 1, after=.12, glide=.3)
    for i, n in enumerate(low):
        g.note(bar + (i == 2), n, (2.0, 3.2, 3.4)[i], v * .7, beat=(0, 2, 0)[i])


think(3, "ab4", "bb4", "f4", "eb4", .46)
think(6, "ab4", "bb4", "db5", "ab4", .5)
think(10, "db5", "eb5", "bb4", "ab4", .54, ("gb4", "db4", "db4"))
think(22, "ab4", "bb4", "f4", "eb4", .44, ("db4", "ab3", "ab3"))
g.note(25, "bb4", 5, .36, bend=-2, after=1.45 * beat, glide=.5)

# Something down there.
for bar, b, v in ((13, 1.0, .3), (13, 1.32, .24), (13, 4.0, .27), (13, 4.3, .22), (13, 4.55, .18)):
    h.note(bar, "f3", .3, v, beat=b)
# A cloud. The same thought in another key, and a step higher, from somebody else.
c = t.part("cello", level=-1, mute=0.5, hall=-5, sky=-14, pan=-0.12)
c.play(14, line("-:1 e4:1.5 f#4:.5 c#4:2 | b3:4 -:1 | -:1 f#4:1.5 g#4:.5 d#4:2 | c#4:4 -:1", meter=5), v=(.34, .52, .34))
bw = t.part("bowl", level=-7, hall=-6, sky=-9, pan=0.25)
bw.note(14, "c#4", 9, .4).note(17, "f#4", 9, .3)

# Water: one slow breath to a bar, and in between a little light on it. Each cast stops it for a moment.
w = t.part("water", "pad", level=-9, top=800, a=2.6, d=4.2, moves=0.4, hall=-9, spread=0.3)
WATER = {0: "ab3+f4", 1: "db3+ab3+eb4", 2: "db3+ab3+f4", 3: "db3+bb3+f4", 4: "db3+ab3+f4", 5: "db3+ab3+c4", 6: "eb3+bb3+gb4", 7: "db3+bb3+f4", 8: "f3+ab3+db4", 9: "f3+ab3", 10: "db3+gb3+bb3", 11: "db3+bb3+f4", 12: "db3+ab3+eb4",
         14: "e3+a3+b3", 15: "e3+a3+c#4", 16: "e3+a3+b3", 17: "eb3+gb3+db4", 18: "eb3+gb3+db4", 19: "ab3+f4", 20: "db3+ab3+eb4", 21: "db3+ab3+f4", 22: "db3+bb3+f4", 23: "db3+ab3+eb4", 24: "db3+ab3+f4", 25: "db3+bb3+f4", 26: "db3+gb3+f4"}
for a, n in WATER.items():
    if a in (0, 8, 19):  # while the line flies the water waits for the drop
        w.play(a + (.8 if a == 8 else .7), line(n + ":2.6", meter=99), v=.42)
    else:
        w.play(a, line(n + ":4", meter=5), v=.42)
li = t.part("light", "strings", level=-15, a=2.4, d=3.2, mute=0.75, hall=-3, sky=-10, spread=0.4, pan=0.1)
for a, n in ((1.4, "ab5"), (3.5, "f5"), (5.5, "eb5+ab5"), (7.5, "f5"), (9.5, "f5"), (11.5, "bb5"), (12.6, "ab5"), (14.5, "b5"), (16.5, "c#6"), (18.4, "bb5"), (20.5, "ab5"), (22.5, "f5"), (24.5, "eb5+ab5")):
    li.play(a, line(n + ":4", meter=99), v=.4)
s = t.part("sub", level=-7, a=1.6, d=2.4, warm=0.3)
for a, n in ((1, "db2"), (3, "db2"), (5, "db2"), (6, "eb2"), (7, "db2"), (9, "bb1"), (10, "gb1"), (12, "db2"), (14, "a1"), (17, "b1"), (18, "ab1"), (20, "db2"), (22, "db2"), (24, "db2"), (25, "gb1")):
    s.note(a, n, 3.0, .42)
t.echo.update(beats=1.25, keep=0.4)
t.tail = 10
