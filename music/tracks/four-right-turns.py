"""Four Right Turns. Late, after a long walk: once around the block, and again. A block has two long sides and two short ones, and at every corner the music turns with it, up a
minor third; four of them make an octave, and one is back where one started. The last note of each side stays while the ground turns under it: it was a fifth and is a major seventh.
The steps are bars of seven that read the same from both ends. The second time round (bar 12) somebody walks one bar behind, and out of a window on the far side comes a tune
from an old record. One stops (bar 24). Then the whole walk again backwards, as a tape would play it (bar 26), and then in both directions at once (bar 38): on every side the
two meet in the middle and change places. At home one stops, and whoever was behind walks on."""
from studio import *

t = Track("Four Right Turns", bpm=88, key="C lydian", meter=7, seed=4, loud=-20.5, where="home busy park:.7 lake:.6 river:.7", hour="night late gold:.5 day:.3", after=60, line="And back where you started, more or less")
t.quality = 6

WAY = ["Cmaj13", "D69/C", "Cmaj13", "G5", "Ebmaj13", "Bb5", "F#maj13", "G#69/F#", "F#maj13", "Db5", "Amaj13", "E5"]
MORE = [{"G5": "G6sus2", "Bb5": "Bb6sus2", "Db5": "Db69", "E5": "E6sus2"}.get(c, c) for c in WAY]  # with somebody else on the sidewalk
PEACE = [{"D69/C": "G69/C", "G#69/F#": "C#69/F#"}.get(c, c) for c in MORE]  # all five notes of the tune in one chord, so that it may run both ways
sheet = lambda l: "| " + " | ".join(l) + " |"
ALONE, TWO, STOP, BACK, BOTH, HOME = 0, 12, 24, 26, 38, 50
t.section("around the block", ALONE)
t.chords(sheet(WAY))
t.section("somebody behind", TWO)
t.chords(sheet(MORE))
t.section("stop", STOP)
t.chords("| E2 | . |")
t.section("backwards", BACK)
t.chords(sheet(MORE[-1:] + WAY[-2::-1]))
t.section("both ways", BOTH)
t.chords(sheet(PEACE))
t.section("home", HOME)
t.chords(sheet(PEACE[:3] + ["G5", "G5"]))

SIDES = [line(s, meter=7) for s in (
    "e5:3 d5:1 g4 a4:2 | b4:3 a4:1 e5 d5:2 | g5:3 e5:1 a4 b4:2 | d5:5 -:2",
    "g5:3 f5:1 bb4 c5:2 | f5:5 -:2",
    "a#4:3 g#4:1 c#4 d#4:2 | e#4:3 d#4:1 a#4 g#4:2 | c#5:3 a#4:1 d#4 e#4:2 | g#4:5 -:2",
    "c#5:3 b4:1 e4 f#4:2 | b4:5 -:2")]
WALK = SIDES[0] + SIDES[1] + SIDES[2] + SIDES[3]
CORNERS = (0, 4, 6, 10)
pace = [(0, 86)]  # one slows down a little at every corner
for lap, turns in ((ALONE, (4, 6, 10, 12)), (TWO, (4, 6, 10)), (BACK, (2, 6, 8, 12)), (BOTH, (4, 6, 10, 12))):
    for c_ in turns:
        pace += [(lap + c_ - .5, 89), (lap + c_, 82), (lap + c_ + .7, 89)]
    if lap == TWO:
        pace += [(STOP - .5, 86), (STOP, 74), (BACK, 82)]
t.tempo(*pace, (HOME + 5, 78))

p = t.part("felt", level=0, pedal=True, room=-15, hall=-8, pan=-0.05, fx=[tape(wow=0.35, flutter=0.3, drive=0.15, age=0.2)])
p.play(ALONE, WALK, v=(.42, .5, .44)).play(TWO, WALK, v=(.46, .54, .46)).play(BOTH, WALK, v=(.52, .6, .5)).play(HOME, SIDES[0].cut(0, 10), v=(.46, .36))
l = t.part("left", "felt", level=-6, pedal=True, room=-15, hall=-9)
for c, n in zip(CORNERS, ("c3+g3", "eb3+bb3", "f#2+c#3", "a2+e3")):
    l.play(ALONE + c, line(n + ":6", meter=99), v=.36)

# Seven steps to a bar, the same from both ends.
st = t.part("steps", "rhodes", level=-9, bark=0.6, hall=-10, spread=0.2, pan=0.1, fx=[tremolo(2.9, 0.3), chorus(0.3)])
for a, b, v in ((2, STOP, .34), (BOTH, HOME + 3, .4)):
    st.arp(a, b, "0 2 1 3 1 2 0", 1, 4, 52, 70, v=v)
st.notes = [(at, m - 2 if at // 7 == TWO + 1 and m % 12 == 6 or at // 7 == TWO + 7 and m % 12 == 0 else m, *more) for at, m, *more in st.notes]  # no thirds where the tune leans on the fourth

heel = t.part("heels", "tick", level=-15.5, m=79, room=-10, hall=-12, pan=0.06)
heel.beat(2, STOP - .5, "o..o..o", v=.6, step=1).beat(BOTH, HOME + 3, "o..o..o", v=.7, step=1)

# Whoever it is: the same way, one bar later.
c = t.part("cello", level=-2, mute=0.55, hall=-6, pan=0.2)
c.play(TWO + 1, WALK.cut(0, 77), v=(.38, .5, .44), up=-12).play(HOME + 1, SIDES[0], v=(.4, .32, .18), up=-12)

# At every corner a fifth stays: the tune holds one of its notes, and this is the other.
h = t.part("horizon", "strings", level=-12, a=2.6, d=3.2, mute=0.7, hall=-4, sky=-10, spread=0.4)
STAY = ((2.6, 2.4, "g5"), (4.8, 2.0, "bb5"), (8.4, 2.4, "c#5+c#6"), (10.8, 2.3, "e5"))
for lap in (ALONE, TWO, BOTH):
    for a, bars, n in STAY:
        h.play(lap + a, line(f"{n}:{bars * 7}", meter=99), v=.4)
for a, bars, n in STAY:
    h.play(BACK + 12 - a - bars, line(f"{n}:{bars * 7}", meter=99), v=.4)
h.play(HOME + 1, line("d5+g5:24", meter=99), v=.36)

# A lamp at every corner.
w = t.part("lamps", "bowl", level=-9, hall=-5, sky=-9, spread=0.6)
for lap in (TWO, BOTH):
    for c_, n in zip(CORNERS, ("e4", "g4", "a#3", "c#4")):
        w.note(lap + c_, n, 9, .4)
w.note(STOP, "b3", 12, .42).note(HOME, "e4", 9, .36)
b = t.part("sub", level=-7, a=0.5, d=1.6, warm=0.35)
b.roots(TWO, STOP, 33, .5, long=.7).note(STOP, "e2", 12, .4).roots(BACK, BOTH, 33, .4, long=.6).roots(BOTH, HOME + 2, 28, .5, long=.75)

# A window on the far side: somebody plays an old record, in a time of its own.
r = t.part("window", "cello", level=-11, mute=0.3, hall=-8, pan=0.5, fx=[width(0), tone(("low", 420, -16), ("high", 2300, -16)), tape(wow=0.7, age=0.5)])
SONG = line("a#3:2/3 a3:1/3 a#3:2/3 b3:1/3 f#4:2 | g#3:2/3 g3:1/3 g#3:2/3 a#3:1/3 e#4:2 | f#3:2/3 e#3:1/3 f#3:2/3 g#3:1/3 d#4:2").slow(66 / 88 * 1.78)
r.play(TWO + 6.6, SONG, v=(.4, .5, .36), up=12)
t.allow(TWO + 6, TWO + 10, "the record in the window does not know what we play")

# The way back. The record in the window runs backwards too.
rb = t.part("window back", "rewind", who="wurli", level=-12, hall=-8, pan=-0.5, far=.4, fx=[width(0), tone(("low", 420, -14), ("high", 2300, -14)), tape(wow=0.7, age=0.5)])
rb.play(BACK + 3, SONG.back(), v=(.36, .5, .4), up=12)
t.allow(BACK + 2, BACK + 6, "the record in the window does not know what we play")
bw = t.part("back", "rewind", level=0, room=-15, hall=-7, pan=0.08, far=.5)
bw.play(BACK, WALK.back(), v=(.44, .56, .46))
ch = t.part("ground", "strings", level=-10, a=1.6, d=2.4, mute=0.6, hall=-5, spread=0.5)
ch.play(STOP, line("b3+e4+f#4:13", meter=99), v=.4)
UNDER = ["c3+g3+d4", "e3+a3+d4", "e3+b3+d4", "d3+g3+d4", "eb3+g3+d4", "f3+bb3+f4", "c#3+a#3+f4", "d#3+g#3+c4", "c#3+a#3+f4", "c#3+g#3+c#4", "e3+g#3+c#4", "e3+b3+e4"]


def under(p, bar, v):
    """Three notes of each chord, below the tune: what can stay stays."""
    p.play(bar, line(" | ".join(f"{n}:7" for n in (UNDER[::-1] if bar == BACK else UNDER)), meter=7), v=v)


under(ch, BACK, (.34, .5))
bl = t.part("lamps back", "rewind", who="bowl", level=-9, hall=-6, spread=0.6)
for c_, n in zip((2, 6, 8, 12), ("c#4", "a#3", "g4", "e4")):
    bl.note(BACK + c_ - 1.2, n, 8.4, .4)
# Both at once: one from this end of the side, one from the other.
bb, at = t.part("other way", "rewind", level=-2.5, room=-15, hall=-7, pan=0.4, far=.5), BOTH
for s_ in SIDES:
    bb.play(at, s_.back(), v=(.46, .54, .46))
    at += s_.long / 7
# Where they meet, in the middle of a side, they change places: each is on the note the other comes from.
g = t.part("meeting", "glass", level=-9, rub=0.03, hall=-5, sky=-8, spread=0.6)
for bar, n in ((2, "d6+g6"), (5, "c6+f6"), (8, "c#6+g#6"), (11, "f#5+b5")):
    g.play(BOTH + bar, line(n + ":7", meter=99), v=.4)
pa = t.part("pad", level=-10, top=1200, a=1.6, d=2.6, hall=-7, spread=0.5)
UNDER[3], UNDER[7] = "g3+d4", "d#3+g#3+d#4"
under(pa, BOTH, (.45, .6))
pa.play(HOME, line("c3+g3+d4:7 | e3+a3+d4 | c3+g3+d4", meter=7), v=(.45, .3))
t.tail = 9
