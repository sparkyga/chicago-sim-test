"""Nearly Midnight. Five church clocks strike twelve over the snow, and no two agree: each has its own pace, and one can count along. The punctual one makes the
bars, seven seconds each. Behind a closed window somebody looks for the tune of the music box from "Once a Year", with one hand, and starts twice. At the last
stroke of the punctual clock all five meet, once and by accident, and are a chord; the window opens on it, and there the tune is with everything that belongs
to it. Then it is too cold, the window closes before the last note, and the late clock counts on alone."""
from studio import *

t = Track("Nearly Midnight", bpm=60, key="Db major", meter=7, seed=2359, days="holidays", hour="night late", rare=2, line="Five church clocks, five opinions")
t.section("street", 0)
t.chords("| Bbm11 | . | . | Gbmaj9 | . | Ebm11 | . | Bbm9 | . | Bmaj9#11 | . |")
t.section("open", 11)
t.chords("| Dbmaj9 | Bbm9 | Dbmaj9/Ab | Gbmaj13 | Ebm11 | Gbmaj9#11 | Gbmaj9/Bb | Ab9sus4 |")
t.section("street", 19)
t.chords("| Gbmaj9#11 | . | . |")

CLOCKS = {  # first stroke, seconds between two, pitch, level, side, how far away
    "punctual": (0, 7, "eb5", -4, -0.25, dict(church=-9, sky=-9)),
    "large": (7, 10, "bb3", -5, 0.35, dict(church=-8, sky=-7)),
    "hurried": (50, 4.5, "f5", -4.5, 0.55, dict(church=-10, sky=-8)),
    "far": (34.5, 8.5, "ab5", -9, -0.6, dict(sky=-2)),
    "late": (77, 6.5, "c5", -5, 0.1, dict(church=-9, sky=-8)),
}
for name_, (first, every, m, level, side, rooms_) in CLOCKS.items():
    c = t.part(name_, "bowl", level=level, pan=side, spread=0, loose=25, takes=3, **rooms_)
    for k in range(12):
        c.note(0, m, 9, .5, first + every * k)
for q in CLOCKS:
    t.parts[q].fx.append(tone(("bell", 300, -2.5, 0.8), ("high", 950, 3.0, 0.7)))  # clear cold air
t.parts["far"].fx.append(tone(("bell", 988, -16, 6)))  # its own third would be out of the key

WINDOW = sweep((0, 1900), (10.85, 1900), (11.0, 5000), (18.3, 5000), (18.55, 1700), (30, 1700))
TUNE = line("f4:2 eb4:1 ab4:4 | f4:2 eb4:1 ab3:4 | c4:2 db4:1 f4:4 | eb4:7 | gb4:2 eb4:1 ab4:4 | gb4:2 eb4:1 db4:4 | db5:2 ab4:1 gb4:4 | eb4:7", meter=7)
k = t.part("keys", "tines", level=0, room=-12, hall=-7, fx=[wander(0.25), tone(("high", 4500, -12)), WINDOW])
k.play(3, "-:1 f4:2 eb4:1 ab4:3 | -:1 f4:2 eb4:1 ab3:3 | -:7 | -:1 f4:2 eb4:1 ab4:3 | -:1 f4:2 eb4:1 ab3:3 | -:1 db4:2 eb4:1 f4:3 | -:1 eb4:4 -:2 | -:1 gb4:2 eb4:1 ab4:3", v=(.4, .46, .42))
k.play(11, TUNE, up=12, v=(.6, .66, .5))
for bar, c in enumerate(("c4 eb4", "db4 f4", "c4 eb4", "ab3 db4", "db4 gb4", "bb3 f4", "bb3 db4", "bb3 gb4")):  # the left hand has found what lies under the long notes
    k.chord(11 + bar, c, 4, .44, roll=.03, beat=3 if bar not in (3, 7) else 1)
k.play(19, "-:1 f4:2 eb4:1 ab4:3 | -:1 f4:2 eb4:1 ab3:3", v=(.42, .36))  # and once more from the start
k.ride((0, -6), (10.8, -6), (11, 0), (18.3, 0), (18.6, -6), (30, -6))

a = t.part("night", "pad", level=-9, top=1000, a=1.2, d=3.5, hall=-5, sky=-10)
a.play(0, "bb2+f3:21 gb2+db3:14 eb2+bb2:14 bb2+f3:14 b2+f#3:13", v=(.4, .5)).play(18, "-:4 gb2+db3:20", v=.42)
f = t.part("frost", "strings", level=-12, a=4.0, d=2.5, mute=0.7, hall=-5, sky=-10, pan=-0.15)
f.play(5, "db5:41", v=.4)
f.ride((5, -12), (10.9, 0))
r = t.part("room", "strings", level=-8, a=0.5, d=1.4, hall=-7, spread=0.4)
r.play(11, "f3+ab3:28 gb3+bb3:25", v=(.5, .56, .4))
w = t.part("breath", "crash", level=-20, seconds=1.8, rise=3.8, hall=-8)  # the last seconds before it
w.hit(10.5, .7)
b = t.part("sub", level=-8, a=0.25, d=1.2)
b.play(11, "db2:7 bb1 ab1 gb1 eb2 gb1 bb1 ab1:4", v=(.55, .6, .45))
t.tail = 9
