"""Cars take the ramp from Oak Street that dives under the Drive and comes up beside the beach (src/landmarks/exteriors/roadtunnel.ts).

The network leaves tunnels out, and with this one the way to the northbound Drive. This adds it to public/data/streets.bin: the northbound
Drive is cut in two where the ramp joins it, and a link of one lane leads there from the light at Oak Street. Its heights lie in the cut, not
on the ground above. Run it after build_streets.py; a second run finds its mark and does nothing.
"""
import gzip
import json
import math
import struct
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from binfmt import pack

FILE = Path(__file__).resolve().parent.parent / "public" / "data" / "streets.bin"
# The middle of the ramp as mapped (OpenStreetMap 57377095, 23891533, 23891544), x and z in metres, up to where it meets the Drive.
LINE = [(2145.8, 2130.0), (2153.9, 2129.5), (2168.0, 2068.7), (2180.7, 2008.0), (2184.4, 1987.3), (2186.1, 1970.9), (2186.1, 1945.7), (2186.3, 1934.3), (2185.2, 1920.2),
        (2183.4, 1910.0), (2180.1, 1894.3), (2175.4, 1877.2), (2169.4, 1860.5), (2160.2, 1837.2), (2143.4, 1791.0), (2135.4, 1765.3), (2129.3, 1740.7)]
# Height of the road every four metres from the light on, in centimetres: the floor of the cut and of the tunnel, and the ground where the ramp lies on it.
UP = [
    385, 380, 374, 374, 373, 372, 369, 362, 351, 340, 329, 318, 309, 300, 289, 275, 258, 241, 223, 203, 182, 162, 142, 122, 103, 83, 64, 44, 26, 7,
    -10, -25, -34, -32, -35, -39, -43, -47, -51, -56, -59, -63, -67, -71, -75, -78, -82, -86, -90, -93, -97, -101, -102, -100, -92, -81, -69, -56, -41, -24,
    -11, 5, 21, 37, 54, 70, 87, 105, 122, 140, 157, 175, 192, 209, 225, 241, 256, 269, 281, 292, 303, 312, 320, 325, 330, 333, 337, 341, 345, 349,
    352, 352, 353, 355, 355, 356, 357, 358, 359, 362, 367, 373, 380, 386, 389, 391,
]
RAMP, SIGNAL, MERGE, LEFT, RIGHT, SAME = 1, 2, 3, 1, 2, 4
GAP = 260  # decimetres: so far before and after a place where ways join, cars change over

b = gzip.decompress(FILE.read_bytes())
n = struct.unpack("<I", b[4:8])[0]
head = json.loads(b[8 : 8 + n])
A = {k: np.frombuffer(b, dtype="<" + d, count=c, offset=8 + n + o).copy() for k, (d, o, c) in head["a"].items()}
meta = head["m"]
if meta.get("oakramp"):
    print("the ramp at Oak Street is there already")
    sys.exit()


def lists(count, *names):
    """Arrays of pieces as lists, one for each owner."""
    at = np.concatenate([[0], np.cumsum(A[count].astype(int))])
    return [[A[k][at[i] : at[i + 1]].tolist() for i in range(len(at) - 1)] for k in names]


L, T = meta["links"], meta["tracks"]
way = A["tl"].astype(int)
points = []  # of every link, metres
at = 0
for i in range(L):
    p = [(A["lx"][i] / 100, A["lz"][i] / 100)]
    for _ in range(A["lv"][i] - 1):
        p.append((p[-1][0] + A["vd"][at] / 100, p[-1][1] + A["vd"][at + 1] / 100))
        at += 2
    points.append(p)
[high] = lists("lh", "hz")
steps, sides = lists("tp", "bs", "bd")
goes, turns = lists("tm", "mo", "mt")
length = lambda p: sum(math.dist(a, c) for a, c in zip(p, p[1:]))  # noqa: E731

# The northbound Drive: the fast link that passes closest to the end of the ramp, on its left.
end = LINE[-1]
best = (1e9,)
for i in range(L):
    if A["lk"][i] & 7:
        continue
    s = 0
    for k, (p, q) in enumerate(zip(points[i], points[i][1:])):
        l = math.dist(p, q)
        f = max(0, min(1, ((end[0] - p[0]) * (q[0] - p[0]) + (end[1] - p[1]) * (q[1] - p[1])) / l**2))
        c = (p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f)
        north = q[1] < p[1]
        if north and math.dist(c, end) < best[0]:
            best = (math.dist(c, end), i, k, s + l * f, c)
        s += l
    assert s > 0
off, drive, k, cut, joint = best
light = next(int(A["lb"][i]) for i in range(L) if math.dist(points[i][-1], LINE[0]) < 14 and (A["lk"][i] & 7) == 3)
J = meta["joints"]
whole = points[drive]
print(f"the ramp joins link {drive} {off:.1f} m from its middle, {cut:.0f} m along {length(whole):.0f}")

ways = {k: A[k].tolist() for k in ("lk", "lm", "la", "lb", "ln")}
tracks = {k: A[k].tolist() for k in ("tl", "tk", "tc", "tg", "tr", "t0", "t1")}
rest, ramp = L, L + 1
for name in ("lk", "lm", "ln"):
    ways[name].append(ways[name][drive])
ways["la"].append(J)
ways["lb"].append(ways["lb"][drive])
ways["lb"][drive] = J
points.append([joint, *whole[k + 1 :]])
points[drive] = [*whole[: k + 1], joint]
high.append([])
cut10, rest10 = round(length(points[drive]) * 10), round(length(points[rest]) * 10)
lanes = [t for t in range(T) if way[t] == drive * 2]
for t in lanes:
    assert len(set(sides[t])) == 1, "the lanes of the Drive bend here"
    for name in ("tk", "tc", "tg", "tr"):
        tracks[name].append(tracks[name][t])
    tracks["tl"].append(rest * 2)
    tracks["t0"].append(GAP)
    tracks["t1"].append(rest10 - (round(length(whole) * 10) - tracks["t1"][t]))
    steps.append([0, rest10])
    sides.append(sides[t][:2])
    goes.append(goes[t])
    turns.append(turns[t])
    goes[t], turns[t] = [len(tracks["tl"]) - 1], [SAME]
    tracks["t1"][t] = cut10 - GAP
    steps[t] = [0, cut10]
right = min(range(len(tracks["tl"]) - len(lanes), len(tracks["tl"])), key=lambda t: sides[t][0])  # the lane farthest right

line = [*LINE, joint]
ramp10 = round(length(line) * 10)
ways["lk"].append(RAMP | 8)
ways["lm"].append(30)
ways["ln"].append(0)
ways["la"].append(light)
ways["lb"].append(J)
points.append(line)
high.append(UP)
tracks["tl"].append(ramp * 2)
for name, v in (("tk", 0), ("tc", MERGE), ("tg", 0), ("tr", 0), ("t0", 230), ("t1", ramp10 - GAP)):
    tracks[name].append(v)
steps.append([0, ramp10])
sides.append([-185, -185])  # the right one of its two lanes
goes.append([right])
turns.append([RIGHT])
mine = len(tracks["tl"]) - 1
# From Oak Street with the light, to the left.
come = [t for t in range(T) if way[t] < 2 * L and tracks["tc"][t] == SIGNAL and not tracks["tk"][t] & 3 and ways["lb" if way[t] % 2 == 0 else "la"][way[t] // 2] == light and any(turns[t][q] & 3 == LEFT for q in range(len(turns[t])))
        and abs(points[way[t] // 2][0][1] - points[way[t] // 2][-1][1]) < 20]
assert len(come) == 1, come
goes[come[0]].append(mine)
turns[come[0]].append(LEFT)

flat = lambda l: [v for q in l for v in q]  # noqa: E731
vd = []
xy = [[(round(x * 100), round(z * 100)) for x, z in p] for p in points]
for p in xy:
    vd += [v for a, c in zip(p, p[1:]) for v in (c[0] - a[0], c[1] - a[1])]
new = {**ways, **tracks, "lx": [p[0][0] for p in xy], "lz": [p[0][1] for p in xy], "vd": vd, "lv": [len(p) for p in xy], "lh": [len(h) for h in high], "hz": flat(high),
       "tp": [len(s) for s in steps], "bs": flat(steps), "bd": flat(sides), "tm": [len(g) for g in goes], "mo": flat(goes), "mt": flat(turns)}
for name, v in new.items():
    a = np.array(v)
    info = np.iinfo(A[name].dtype)
    assert a.min() >= info.min and a.max() <= info.max, name
    A[name] = a.astype(A[name].dtype)
meta |= {"links": L + 2, "tracks": len(tracks["tl"]), "joints": J + 1, "oakramp": 1}
FILE.write_bytes(pack(A, meta))
print(f"{len(lanes) + 1} lanes more; the ramp is link {ramp}, {ramp10 / 10:.0f} m, lane {mine}, from lane {come[0]} into lane {right}")
