"""One Sailboat. A drawbridge over the river. Two marimbas turn like gears, one with five teeth and one with four, so together they are one line that takes four
bars to come round. The steel deck hums under every car. A boat blows the signal of the river, one long and one short, four beats and one, and everything here
is built on it. A bell rings at the barrier, the two marimbas rise apart like the leaves of the bridge, the hum stops, light falls through, and the boat goes
through the gap from left to right. The leaves come down, lock, and forty cars drive on. Far off to the right the boat asks the next bridge."""
from studio import *
from studio.dsp import curve, pan

t = Track("One Sailboat", bpm=98, key="F# minor", meter=5, seed=1902, where="river water:.3", line="Forty cars wait")
t.quality = 6
t.section("traffic", 0)
t.chords("| F#m11 | . | . | . | Dmaj9 | . | . | . | F#m11 | . | . | . | Bm11 | . | Dmaj9 | . |")
t.section("signal", 16)
t.chords("| F#m11 | . | . | . |")
t.section("it opens", 20)
t.chords("| A69 | . | . | . | Dmaj9 | . | . | . |")
t.section("one sailboat", 28)
t.chords("| Dmaj9 | . | . | . | A69/C# | . | Bm11 | . | F#m11 | . | E69sus4 | . | Dmaj9 | . | . | . |")
t.section("it closes", 44)
t.chords("| Bm11 | . | . | . | E9sus4 | . |")
t.section("traffic", 50)
t.chords("| F#m11 | . | . | . | Dmaj9 | . | F#m11 | . | . | . |")

STEPS = [m for m in range(33, 104) if m % 12 in (1, 4, 6, 9, 11)]  # C# E F# A B, all the way up
RIGHT, LEFT = STEPS.index(66), STEPS.index(59)  # where the two stand when the bridge is closed


def gear(p, a, b, base, teeth, late=0.0, v=.42, keep=lambda i: True):
    """A wheel that turns from bar a to bar b, a tooth a beat. `base` is where it stands, one number for every bar."""
    for i in range((b - a) * 5):
        if keep(i):
            k = base[i // 5] if isinstance(base, tuple) else base
            p.note(a + i // 5, STEPS[k + teeth[(i + 5 * a) % len(teeth)]], 1.0, v + (.05 if i % 5 == 0 else 0) + (.05 if i % 7 == 3 else 0), i % 5 + late)


def leaf(side):
    """A leaf of the bridge also moves outward while it rises."""
    return lambda x, p: pan(x, curve(x.shape[1], [(t.time(b * 5), side * w) for b, w in ((20, .2), (28, .6), (44, .6), (50, .2))]))


FIVE, FOUR, LIFT = (0, 3, 1, 4, 2), (1, 2, 0, 3), (0, 1, 2, 3, 4, 5, 6, 6)
r = t.part("right", "marimba", level=0, spread=0, room=-13, hall=-10, fx=[leaf(1)])
l = t.part("left", "marimba", level=-1, spread=0, room=-13, hall=-10, fx=[leaf(-1)])
gear(r, 0, 20, RIGHT, FIVE), gear(l, 2, 20, LEFT, FOUR, .5)
gear(r, 20, 28, tuple(RIGHT + i for i in LIFT), FIVE, 0, .42), gear(l, 20, 28, tuple(LEFT - i for i in LIFT), FOUR, .5)
gear(r, 28, 44, RIGHT + 6, FIVE, 0, .34, lambda i: i % 7 in (0, 2)), gear(l, 28, 44, LEFT - 6, FOUR, .5, .44, lambda i: i % 5 in (0, 3))
gear(r, 44, 50, tuple(RIGHT + 6 - i for i in range(6)), FIVE, 0, .42), gear(l, 44, 50, tuple(LEFT - 6 + i for i in range(6)), FOUR, .5)
gear(r, 50, 59, RIGHT, FIVE, 0, .44), gear(l, 50, 57, LEFT, FOUR, .5, .43)
r.ride((0, 0), (57, 0), (59, -8))

b = t.part("bass", "upright", level=-3)
LONG = ((0, 3.6, 1), (4, .9, .7))
b.roots(4, 17, 28, .55, rhythm=LONG).roots(50, 57, 28, .6, rhythm=LONG)
lock = t.part("lock", "tom", level=-9, m=30, length=0.5, room=-12, hall=-9)
lock.hit(50, .8)

# The deck hums when a car crosses: a swell each, sometimes two at once.
c = t.part("cars", "pad", level=-6, top=1500, a=0.9, d=1.6, moves=0.8, hall=-8, spread=0.7)
SING = {"F#m11": "c#3 f#3 a3 c#4 e4", "Dmaj9": "d3 f#3 a3 e4", "Bm11": "d3 f#3 a3 e4"}
g = dice("cars", 1902)


def traffic(a, b, every, v=.45):
    x, last = a * 5.0, None
    while x < b * 5 - 2:
        some = [n for n in SING[t.chord_at(x).name].split() if n != last]
        last = some[g.integers(len(some))]
        until = next(e for s, e, _ in t.spans() if s - 1e-6 <= x < e - 1e-6)
        c.note(0, last, float(min(g.uniform(2.5, 4.5), until - x + .5)), float(v * g.uniform(.7, 1.1)), x)
        x += float(g.uniform(.6, 1.4)) * every


traffic(0, 17, 2.2), traffic(50, 54, 1.1, .55), traffic(54, 58, 2.4)

h = t.part("horn", level=-2, far=0.9, hall=-4, sky=-8, pan=-0.5)
h.play(8, "c#4:4 c#4:.9", v=.42).play(13, "c#4:4 c#4:.9", v=.5)
q = t.part("bridge", "horn", level=-2, far=0.2, hall=-6, pan=0.1)
q.play(16, "f#3:4 f#3:.9", v=.55)
n = t.part("next", "horn", level=-8, far=1.0, hall=-2, sky=-4, pan=0.6)
n.play(58, "c#4:4 c#4:.9", v=.4)
d = t.part("barrier", "vibes", level=-13, pan=0.3, hall=-8)
for i in range(18):
    d.note(17, "e6", 1.0, .5 - .018 * i, i)

s = t.part("boat", "cello", level=1, mute=0.75, hall=-6, room=-14, fx=[tone(("bell", 2700, -5, 0.7)), lambda x, p: pan(x, curve(x.shape[1], [(t.time(28 * 5), -0.7), (t.time(44 * 5), 0.7)]))])
s.play(28, "c#4:4 c#4:.9 -:.1 | f#4:4 e4:1 | a4:5 | -:5 | c#4:4 e4:1 | a4:4 f#4:1 | b4:5 | -:5 | c#5:4 b4:1 | a4:4 f#4:1 | e4:5 | -:5 | a4:4 f#4:1 | c#4:5 | -:5", v=(.4, .6, .36))
w = t.part("light", "pad", level=-7, top=2000, a=2.5, d=3.0, hall=-5, spread=0.4)
w.play(21, "e4+a4:15 c#4+b4:10 a3+e5:30 a3+e5:10 a3+f#5:10 a3+e5:10 b3+f#5:10 a3+e5:30 b3+e5:10 b3+b4:5 e4+a4:5", v=(.2, .5, .5, .24))  # it opens with the bridge: a frame for whoever goes through
t.excuse("line", "gears do not breathe")
t.tail = 7
