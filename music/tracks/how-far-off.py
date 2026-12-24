"""How Far Off. A storm over the lake, from a window. The beat is a second and the bar is five of them, which is a mile of thunder. The piano is the weather: a flash,
two high notes that do not belong; somebody counts; then the answer from below, and the chord it brings explains the flash. Each time it comes sooner, 20, 10, 8, 6,
5, 4, 3, 2, 1, and cuts the tune of the cello shorter. The cello climbs, the thunder sinks, like a fan that opens, until both are one (bar 18). Then it only rains, and
the tune falls instead of climbing. When the storm has gone the drops find a pattern, the piano that used to interrupt accompanies, and the cello can say all of it
for the first time. The last flash gets no answer."""
from studio import *

t = Track("How Far Off", bpm=60, key="F minor", meter=5, seed=5, sky="storm", line="Count from the flash. Five is a mile")

t.section("four miles", 0)
t.chords("| Fm9 | . | . | . | Eb6 | . | . . . . Dbmaj9 | . | . | . . Cm11 . . | . | Bbm9 | . . . . Abm9 | . | . Gbmaj9#11 . . . | . . Fm7b5 . . | . Ebm9 . . Ddim7 | . |")
t.section("here", 18)
t.chords("| Dbmaj9 | . | Abmaj9/C | . | Bbm9 | Eb9sus4 |")
t.section("gone", 24)
t.chords("| Abmaj9/Eb | Eb9sus4 | Dbmaj9 | Cm7 | Dbmaj9 | Abmaj9/C | Bbm9 | Dbmaj9#11 | . | . | . | . |")

p = t.part("weather", "piano", level=-2, pedal=6.0, room=-16, hall=-6, sky=-8)
n = t.part("count", "marimba", level=-9, room=-10, hall=-14, pan=0.25)
d = t.part("tom", level=-6, hall=-2, sky=-5, length=0.55)


def flash(beat, high, gap, low=None, near=0.0, drum=None):
    """High notes at a beat, a quiet count, and after `gap` beats what comes from below."""
    p.chord(0, high, 3.0, .44 + .22 * near, .05, beat)
    for i in range(1, gap):
        n.note(0, high.split()[-1], .4, .30 + .02 * (i % 5 == 0) + .2 * near, beat + i)
    if low:
        p.chord(0, low, 5.0, .40 + .44 * near, .04, beat + gap)
        if gap > 1:  # and once more the flash, softly: now it belongs
            p.chord(0, high, 3.0, .28 + .1 * near, .05, beat + gap + .5)
        for at, v in ((0, 1), (.45, .5), (.8, .62), (1.5, .34), (2.4, .2))[:2 + round(3 * near)]:
            d.hit(0, (.25 + .75 * near) * v, beat + gap + at, m=pitch(low.split()[0]))


p.chord(0, "f3 c4", 5, .42)
flash(0, "bb5 g6", 20, "eb3 bb3", .0)
flash(24, "c6 ab6", 10, "db3 ab3 f4", .1)
flash(39, "c6 g6", 8, "c3 g3 eb4", .2)
flash(49, "db6 ab6", 6, "bb2 f3 db4", .32)
flash(59, "b5 gb6", 5, "ab2 eb3 b3 gb4", .44)
flash(67, "c6 f6", 4, "gb2 db3 bb3 f4", .55)
flash(74, "b5 ab6", 3, "f2 f3 b3 eb4", .66)
flash(79, "db6 gb6", 2, "eb2 eb3 bb3 gb4", .78)
flash(83, "b5 f6", 1, "d2 d3 ab3 f4", .9)
flash(90, "c6 f6 ab6", 0, "db2 db3 ab3 f4 c5", 1.0)
flash(114, "bb5 f6", 4, "eb2 eb3", .3)
flash(128, "c6 g6", 8, "c3 g3", .1)
flash(149, "c6 g6", 11, "db2 ab3", .0)
flash(169, "c6 g6", 0)
for beat in (24, 49, 59, 67, 74, 79, 83):
    t.allow(beat / 5 - .01, beat / 5 + .01, "a flash belongs to nothing yet")
t.allow(3, 3.1, "the tune leans on the sixth, and the answer cuts it there")

c = t.part("cello", level=0, room=-14, hall=-5, sky=-14, pan=-0.12, mute=0.5, press=0.3)
c.play(1, "ab3:2 g3:1 c4:2 | bb3:2 ab3:1 eb4:2 | db4:3 f4:2", v=(.32, .42))
c.play(5, "bb3:2 ab3:1 eb4:2 | c4:3 f4:1", v=(.36, .44))
c.play(8, "c4:2 bb3:1 f4:2 | db4:2", v=(.42, .50))
c.play(10, "eb4:2 d4:1 g4:2", v=(.48, .56))
c.play(12, "f4:2 eb4:1 ab4:1", v=(.54, .60))
c.play(13, "-:3 gb4:2 | f4:1", v=.62)
c.play(15, "ab4:2", v=.68)
c.play(16, "bb4:1 -:2 b4:3 -:4", v=(.72, .82))
tune = line("ab3:2 g3:1 c4:2 | bb3:2 ab3:1 eb4:2 | db4:3 f4:2 | eb4:3 c4:1 -:1 | f4:2 eb4:1 ab4:2 | g4:1.5 f4:.5 c4:3 | db4:2 f3:3 | ab3:2 g3:1 c4:7", meter=5)
c.play(24, tune, v=(.48, .66, .42))

# What hangs in the air: two notes over the cello that change only when the answer comes.
s = t.part("strings", level=-7, a=1.4, d=1.6, hall=-5, spread=0.4, mute=0.7)
s.play(0, "g4+c5+f5:20 bb4+eb5:14 ab4+f5:13 bb4+f5:8 db5+ab5:9 eb5+ab5:7 db5+f5:6 eb5+ab5:4 db5+gb5:3 d5+ab5:2.5", v=(.4, .5, .8))
s.play(18, "ab3+eb4+f4:10 ab3+c4+eb4:10 ab3+db4+f4:5 ab3+db4+f4:5", v=(.7, .5))
s.play(24, "c5+g5:5 bb4+f5:5 c5+f5:5 bb4+g5:5 c5+f5:5 c5+eb5:5 c5+f5:5 c5+f5:10", v=(.5, .62, .38))

# The same tune upside down: it falls.
v = t.part("violin", level=-2, hall=-4, sky=-9, pan=0.15, mute=0.75, press=0.25, fx=[tone(("bell", 2800, -9, 1.2))])
v.play(18, "-:.5 c6:1.5 db6:1 ab5:2 | bb5:3 f5:2 | ab5:2 bb5:1 eb5:2 | g5:1 ab5 c5:3 | f5:3 db5:2 | eb5:4 -:1", v=(.62, .56, .4))
v.play(28.6, tune.up(24).cut(0, 8), v=(.36, .44)).play(30.2, "eb5:3", v=.32)

r = t.part("rain", "felt", level=-8, pedal=2.0, room=-16, hall=-7, spread=0.4, fx=[tone(("high", 2100, -9))])
r.drops(18.2, 20, .12, 84, 98, .42, .25, 1.0).drops(20, 22, .2, 84, 98, .40, .25, 1.5).drops(22, 24, .5, 84, 98, .38, .5, 2).drops(32, 35, 4, 77, 91, .28, .5, 3)
r.notes = [e for e in r.notes if e[1] % 12 not in (1, 8) and not (abs(e[0] - 100.7) < .5 and e[1] % 12 == 7)]  # no A flat and no D flat in the rain: they would rub against the tune
# When the storm has gone the drops fall into a pattern, and what used to cut the cello off accompanies it.
for bar in range(24, 32):
    for i, n in enumerate(("bb4 f5 c5 eb5 bb5 f5 eb5 c5 f5 eb5", "bb4 eb5 c5 f5 bb5 eb5 f5 c5 eb5 bb4")[bar % 2].split()):
        if i % 2 == 0 or 28 <= bar < 31:
            r.note(bar, n, 2.2, (.37, .38, .40, .41, .43, .43, .40, .33)[bar - 24] * (1.12 if i in (0, 6) else 1), i / 2)

b = t.part("sub", level=-5, warm=0.32, a=0.2, d=1.0, spread=0)
for beat, m, long in ((20, "eb3", 8), (34, "db3", 8), (47, "c3", 6), (55, "bb2", 7), (64, "ab2", 6), (71, "gb2", 5), (77, "f2", 4), (81, "eb2", 2.6), (84, "d2", 3), (90, "db2", 9), (100, "c2", 9), (110, "bb2", 4.6), (115, "eb2", 4.6),
                      (120, "eb2", 9), (130, "db3", 4.6), (135, "c3", 4.6), (140, "db3", 4.6), (145, "c3", 4.6), (150, "bb2", 4.6), (155, "db2", 8)):
    b.note(0, m, long, .5, beat)
t.excuse("line", "lightning is not a tune")
t.tail = 8
