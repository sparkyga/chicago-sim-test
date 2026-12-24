"""Lake Effect. The first snow of the year. A tune that only falls, a piano under it that only climbs, like flakes and chimney smoke. In the rest
after every line a music box remembers how it began. In the middle (bar 24) the city is muffled: a far choir, and one violin two floors up. Then the tune again, and flakes further and further apart."""
from studio import *

t = Track("Lake Effect", bpm=72, meter=3, key="Db major", seed=31, where="", hour="", sky="snow", days="firstsnow winter:.6 holidays:.6", doing="walk ride:.5 fish game:.4", line="Nobody has walked here yet")
t.quality = 6
t.breathe(8, 0.06)
t.tempo((0, 68), (8, 72), (24, 66), (40, 72), (56, 66), (66, 50))

FALL = "| Dbmaj9 | . | Bbm9 | . | Gbmaj9 | . | Ab9sus4 | . | Dbmaj9 | . | Bbm9 | . | Ebm7add11 | . | Ab9sus4 | . |"
t.section("smoke", 0)
t.chords("| Dbmaj9 | . | Bbm9 | . | Gbmaj9 | . | Ab9sus4 | . |")
t.section("flakes", 8)
t.chords(FALL)
t.section("muffled", 24)
t.chords("| Gbmaj9 | . | Ebm7add11 | . | Bbm9 | . | Ab9sus4 | . | Gbmaj9 | . | Gbm6 | . | Dbmaj9/F | . | Ab9sus4 | . |")
t.section("flakes", 40)
t.chords(FALL)
t.section("white", 56)
t.chords("| Dbmaj9 | . | Gbmaj9 | . | Dbmaj9 | . | Gbmaj9 | . | Dbmaj9 | . |")

p = t.part("smoke", "felt", level=-5, pedal=True, room=-15, hall=-8, pan=-0.1)
p.arp(0, 24, "0 1 2 3 - -", 1, 4, 53, 67, v=(.36, .44))
p.arp(24, 40, "0 - 2 - - -", 1, 4, 77, 94, v=.26)
p.arp(40, 56, "0 1 2 3 - -", 1, 4, 53, 67, v=(.40, .46))
p.arp(56, 66, "0 1 2 - - -", 1, 4, 53, 72, v=(.34, .24))
l = t.part("low", "felt", level=-6, pedal=True, room=-15, hall=-9)
l.roots(0, 66, 34, v=.36, long=.98)

TUNE = line("f5:2 eb5:1 | c5:3 | db5:2 bb4:1 | ab4:2 -:1 | bb4:2 db5:1 | f5:3 | eb5:2 db5:1 | bb4:2 -:1 | f5:2 eb5:1 | c5:2 bb4:1 | db5:2 ab4:1 | f4:2 -:1 | bb4:1 db5 eb5 | ab5:3 | gb5:1 eb5 db5 | bb4:2 -:1", meter=3)
c = t.part("celesta", level=-4.5, pedal=True, room=-14, hall=-6, pan=0.12, spread=0.15)
c.play(8, TUNE, v=(.36, .46, .4), up=12).play(41, TUNE, v=(.40, .50, .36), up=12)  # the second time a bar late: a canon, flakes of two sizes
d = t.part("tune", "felt", level=0, pedal=True, room=-15, hall=-7, pan=0.05)
d.play(8, TUNE, v=(.42, .54, .44)).play(40, TUNE, v=(.48, .6, .42))
d.play(58, "f5:2 eb5:1 | c5:3 | -:3 | -:3 | f5:2 eb5:1 | -:3 | -:3 | f5:3", v=(.4, .26))
c.play(58, "f6:2 eb6:1 | c6:3 | -:3 | -:3 | f6:2 eb6:1 | -:3 | -:3 | f6:3", v=(.42, .26))
m = t.part("musicbox", level=-9, hall=-4, sky=-9, pan=-0.35, spread=0.2)  # in the rest after every line, what the line began with, quickly
for bar, what in ((11, "f6 eb6 c6"), (15, "eb6 db6 bb5"), (19, "f6 eb6 c6"), (23, "gb6 eb6 db6")):
    for i, n in enumerate(what.split()):
        m.note(bar, n, 1, .40 - .04 * i, beat=1.5 + i / 2)

h = t.part("choir", level=-7, a=1.4, d=2.4, hall=-3, sky=-10, spread=0.4)
h.play(24, "db3+bb3:6 gb3+bb3 db3+ab3 eb3+gb3 db3+bb3 eb3+a3 eb3+ab3 eb3+gb3", v=(.4, .56, .44))  # low voices: the violin has the middle to itself
h.play(40, "ab3+f4:6 ab3+f4 bb3+f4 bb3+eb4 ab3+f4 ab3+f4 bb3+gb4 bb3+eb4", v=(.4, .46, .34))
v = t.part("violin", level=-1, mute=0.6, press=0.25, hall=-2, sky=-10, pan=0.22)
v.play(24, "db5:2 f5:1 | bb5:3 | -:1 ab5:1 gb5 | db5:2 -:1 | c5:2 f5:1 | ab5:3 | -:1 gb5:1 eb5 | bb4:2 -:1 | db5:2 f5:1 | bb5:2 db6:1 | eb6:3 | db6:1 a5 -:1 | ab5:3 | f5:2 eb5:1 | bb4:2 db5:1 | eb5:3", v=(.4, .62, .4), up=-12)
g = t.part("glass", level=-11, rub=0.01, hall=-4, sky=-8, pan=0.4, spread=0.5)
g.drops(2, 8, each=5, lo=77, hi=90, v=.3, long=4, grid=1).drops(57, 65, each=6, lo=77, hi=90, v=.28, long=4, grid=1)
t.tail = 9
