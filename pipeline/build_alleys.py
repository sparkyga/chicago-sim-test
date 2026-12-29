"""The wooden poles of the alleys, for the browser to put up: public/data/alleys.bin. src/world/build/alleys.ts draws them, with their wires.

  x, z     the foot, in eighths of a metre from the corner of the first tile, x east and z south
  y        height of the ground there, in centimetres
  a        where its arm points, out over the alley: 256 steps to the circle, 0 east, a quarter turn north
  f        1 the next pole hangs on the same wires, 2 a transformer, 4 a street light, 8 a drain in the middle of the alley here,
           64 none to the houses, because the L is near
  la, lb   further pairs of poles with a wire between them, where two alleys meet

The map knows the alleys but not their poles. By rule: one row along one side, 30 to 40 m apart, close to the edge, never before a garage, a door, a drive or a
path, not beside the L, not in parks, and none where nearly every house was built after 1985: there the wires lie in the ground. One row goes on across the side
streets as long as the alley does. Which side it is follows from where there is more room. Nothing stands where a hand-built place has something (hands.json).
Works on the finished tiles in public/data/c, so run it after them. `--look out.png X Z R [out2.png X Z R …]` draws pieces of the result."""
from __future__ import annotations

import gzip
import json
import pickle
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from binfmt import pack
from common import ROOT, WORK, log
from PIL import Image, ImageDraw
from scipy.ndimage import median_filter
from shapely.ops import linemerge

DATA = ROOT / "public" / "data"
man = json.loads((DATA / "manifest.json").read_text())
S, X0, Z0, NX, NZ = int(man["chunk"]), man["x0"], man["z0"], man["nx"], man["nz"]
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
play = shapely.Polygon([(x, -z) for x, z in man["play"]])
zoo = shapely.union_all([g for _w, g, t in osm["areas"] if t.get("tourism") == "zoo" and play.intersects(g)]).buffer(14)
inner = play.buffer(190).difference(zoo).difference(play.exterior.buffer(40))  # beyond the edge one still sees them; at the edge itself stand the barricades of src/landmarks/border
shapely.prepare(inner)


def tile(f):
    b = gzip.decompress(f.read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])["a"]
    t = {"u1": np.uint8, "i1": np.int8, "u2": np.uint16, "i2": np.int16, "u4": np.uint32, "i4": np.int32, "f4": np.float32}
    return {k: np.frombuffer(b, t[d], m, 8 + n + o) for k, (d, o, m) in h.items()}


# ------------------------------------------------------------------------------------------- the ground, half a metre to a cell --
N = S * 2
cls, house = np.zeros((NZ * N, NX * N), np.uint8), np.zeros((NZ * N, NX * N), bool)
hgt = np.zeros((NZ * 128 + 1, NX * 128 + 1), np.int16)
rings, tops, peaks, years, doors, things = [], [], [], [], [], []
for i, j, *_ in man["chunks"]:
    a = tile(DATA / "c" / f"{i}_{j}.bin")
    if "cls" in a:
        cls[j * N:(j + 1) * N, i * N:(i + 1) * N] = a["cls"].reshape(N, N)
        hgt[j * 128:(j + 1) * 128 + 1, i * 128:(i + 1) * 128 + 1] = a["hgt"].reshape(129, 129)
    ox, oz = X0 + i * S, Z0 + j * S
    for x, y, r in (("tx", "ty", 0.7), ("px", "py", 0.9)):
        if x in a:
            things += [(ox + u / 65535 * S, -(oz + v / 65535 * S), r) for u, v in zip(a[x], a[y])]
    if "bstyle" not in a or not len(a["bstyle"]):
        continue
    P = a["vxy"].reshape(-1, 2) * 0.01 + S / 2 + [ox, oz]
    im = Image.new("1", (N + 80, N + 80))
    d = ImageDraw.Draw(im)
    for b in range(len(a["bstyle"])):
        q = a["bp0"][b]
        r0, r1 = a["rv0"][a["pr0"][q]], a["rv0"][a["pr0"][q] + 1]
        R = P[r0:r1] * [1, -1]
        if len(R) < 3:
            continue
        rings.append(shapely.Polygon(R))
        tops.append((a["pz1"][q] - a["bgmed"][b]) / 100)
        peaks.append((a["pz1"][q:a["bp0"][b + 1]].max() - a["bgmed"][b]) / 100)  # with the parts on top
        years.append(1850 + int(a["byear"][b]) if a["byear"][b] else 0)
        d.polygon([tuple(v) for v in (P[r0:r1] - [ox, oz]) * 2 + 39.5], fill=1)
        for k in range(r1 - r0):
            A, B, f = R[k], R[(k + 1) % len(R)], a["vf"][r0 + k]
            L = float(np.hypot(*(B - A)))
            if L < 0.9 or not (f & 4 or a["bstyle"][b] == 0 and f & 3 in (2, 3) and L > 3.2):
                continue
            u, h = (B - A) / L, min(L / 2, 2.8 if a["bstyle"][b] == 0 else 0.8)
            m = [(A + B) / 2] if L < 9 or a["bstyle"][b] else [A + u * L * (e + 0.5) / int(L / 5.4) for e in range(int(L / 5.4))]
            for c in m:  # the ground before a garage door or a front door: five metres deep, on both sides of the wall
                w = np.array([-u[1], u[0]]) * 5
                doors.append(shapely.Polygon([c - u * h - w, c + u * h - w, c + u * h + w, c - u * h + w]))
    m = np.asarray(im)
    y0, x0 = j * N - 40, i * N - 40
    v0, u0 = max(0, -y0), max(0, -x0)
    v1, u1 = min(N + 80, NZ * N - y0), min(N + 80, NX * N - x0)
    house[y0 + v0:y0 + v1, x0 + u0:x0 + u1] |= m[v0:v1, u0:u1]
tops, years = np.array(tops), np.array(years)
ring_tree, door_tree = shapely.STRtree(rings), shapely.STRtree(doors)
thing_tree = shapely.STRtree([shapely.Point(x, y) for x, y, _r in things])
by_hand = json.loads((Path(__file__).parent / "hands.json").read_text())
spots = shapely.STRtree([shapely.Point(float(p.split(",")[0]), -float(p.split(",")[1])) for p in by_hand.pop("spots", "").split()])
hands = np.zeros((NZ * S, NX * S), bool)
for z, row in by_hand.items():
    for r in row.split():
        x, n = (r + ":0").split(":")[:2]
        x = int(x) - int(X0)
        hands[int(z) - int(Z0), max(0, x):x + int(n) + 1] = True
bad_file = Path(__file__).parent / "alleys.json"
bad = shapely.STRtree([shapely.Point(x, -z).buffer(r) for x, z, r in json.loads(bad_file.read_text())] if bad_file.exists() else [shapely.Point(1e6, 1e6)])  # where the finished game has something in the way (tests/tools/poles.mjs), and how far round it


def cell(p):
    """Row and column of points (E, N)."""
    c = np.floor((np.atleast_2d(p)[:, :2] * [1, -1] - [X0, Z0]) * 2).astype(int)
    return np.clip(c[:, 1], 0, NZ * N - 1), np.clip(c[:, 0], 0, NX * N - 1)


def height(p):
    q = (np.atleast_2d(p) * [1, -1] - [X0, Z0]) / 2
    c = np.clip(np.floor(q).astype(int), 0, [NX * 128 - 1, NZ * 128 - 1])
    f = np.clip(q - c, 0, 1)
    H = hgt.astype(float)
    return (H[c[:, 1], c[:, 0]] * (1 - f[:, 0]) + H[c[:, 1], c[:, 0] + 1] * f[:, 0]) * (1 - f[:, 1]) + (H[c[:, 1] + 1, c[:, 0]] * (1 - f[:, 0]) + H[c[:, 1] + 1, c[:, 0] + 1] * f[:, 0]) * f[:, 1]


OPEN = np.zeros(256, bool)
OPEN[[K.LAWN, K.GRASS, K.DIRT, K.PAVED, K.PARKING, K.LOT_PAINT, K.BUILDING, K.CITY, K.MEADOW, K.FLOWERS, K.WALL, K.PLAZA, K.PLAYGROUND, K.WOODS]] = True
WALK = [q[1] for q in osm["lines"] if q[3].get("highway") in ("footway", "path", "cycleway", "steps", "pedestrian") and q[3].get("tunnel") != "yes" and play.intersects(q[1])]
MAIN = [q[1] for q in osm["lines"] if q[3].get("highway") in ("primary", "secondary", "trunk", "motorway", "motorway_link", "tertiary") and play.intersects(q[1])]
ROADS = [q[1] for q in osm["lines"] if q[3].get("highway") in ("residential", "unclassified", "living_street", "tertiary", "secondary", "primary") and play.intersects(q[1])]
# Every track that is not in a tunnel, also past the edge where one still sees it, and the ways of the trains as the game drives them (names.json, x y z in twentieths of a metre).
RAIL = [q[1] for q in osm["lines"] if q[3].get("railway") in ("rail", "light_rail", "subway") and q[3].get("tunnel") != "yes" and q[1].intersects(play.buffer(400))]
for r in json.loads((DATA / "names.json").read_text())["trains"]:
    c = np.array(r["p"], float).reshape(-1, 3)[:, [0, 2]] / 20 * [1, -1]
    RAIL += [shapely.LineString(c[k:k + 11]) for k in range(0, len(c) - 1, 10)]  # in short pieces, which are found faster
CLEAR, AWAY, HOUSES = 15.0, 12.0, 42.0  # how far from a track a pole stands, a wire hangs, and wires to the houses begin: those are up to 30 m long
PARK = [g for _w, g, t in osm["areas"] if t.get("leisure") in ("park", "garden", "nature_reserve", "golf_course") and g.area > 1500 and play.intersects(g)]
walk_tree, main_tree, road_tree, rail_tree, park_tree = (shapely.STRtree(v) for v in (WALK, MAIN, ROADS, RAIL, PARK))


def far(tree, pts, d):
    """Which points have nothing of this within d metres."""
    ok = np.ones(len(pts), bool)
    ok[tree.query(pts, predicate="dwithin", distance=d)[0]] = False
    return ok


def through(p, n, q, m):
    """Would the wires between two poles run through a house? The cables hang a hand beside the pole and seven metres up, the last of the high wires at the end of the arm. What only brushes a wall is left as it is."""
    for out, up in ((0.15, 6.4), (1.85, 11.0)):
        g = shapely.LineString([np.array(p) - np.array(n) * out, np.array(q) - np.array(m) * out])
        if any(peaks[k] > up and g.intersects(rings[k].buffer(-0.35)) for k in ring_tree.query(g)):
            return True
    return False


lines = [q[1] for q in osm["lines"] if q[3].get("service") == "alley" and q[3].get("tunnel") is None and q[3].get("layer", "0") == "0" and inner.intersects(q[1])]
lines = [shapely.get_coordinates(g) for g in linemerge(shapely.union_all(lines)).geoms]
# Where a third alley comes in, the row goes straight on.
node = {}
for i, c in enumerate(lines):
    for e in (0, -1):
        node.setdefault(tuple(np.round(c[e], 1)), []).append(i)


def away(c, e):
    """Which way a line leaves its end."""
    g = shapely.LineString(c)
    v = shapely.get_coordinates(g.interpolate(min(6, g.length / 2) if e == 0 else max(g.length - 6, g.length / 2)))[0] - c[e]
    return v / max(1e-6, np.hypot(*v))


for at, on in node.items():
    here = [(i, e) for i in dict.fromkeys(on) if lines[i] is not None for e in (0, -1) if tuple(np.round(lines[i][e], 1)) == at]
    pairs = sorted((float(away(lines[i], e) @ away(lines[k], f)), i, e, k, f) for n, (i, e) in enumerate(here) for k, f in here[n + 1:] if i != k)
    if pairs and pairs[0][0] < -0.9:
        _c, i, e, k, f = pairs[0]
        A, B = lines[i] if e else lines[i][::-1], lines[k] if f == 0 else lines[k][::-1]
        lines[i], lines[k] = np.vstack([A, B[1:]]), None
        for m in node.values():  # its other end belongs to the longer line now
            m[:] = [i if q == k else q for q in m]
lines = [shapely.LineString(c) for c in lines if c is not None]
lines = [g for g in lines if g.length > 34]
lines.sort(key=lambda g: (-g.length, g.coords[0]))
STEP = 0.5
poles, links, skipped, none = [], [], 0, {"new": 0.0, "tall": 0.0}
total = 0.0


def row(L):
    """Points along an alley, half a metre apart, and which way it runs there."""
    t = np.arange(0, L.length, STEP)
    q = shapely.get_coordinates(shapely.line_interpolate_point(L, t))
    e = shapely.get_coordinates(shapely.line_interpolate_point(L, np.minimum(t + 1.5, L.length))) - shapely.get_coordinates(shapely.line_interpolate_point(L, np.maximum(t - 1.5, 0)))
    return t, q, e / np.maximum(1e-6, np.hypot(*e.T))[:, None]


for number, L in enumerate(lines):
    t, q, u = row(L)
    P = shapely.points(q)
    base = shapely.contains(inner, P) & far(rail_tree, P, CLEAR) & far(park_tree, P, 0.5)
    if poles:  # not two at one corner
        A = np.array([(o["x"], o["y"]) for o in poles])
        A = A[(np.abs(A - q.mean(0)) < np.ptp(q, axis=0) / 2 + 200).all(1)]
        if len(A):
            base &= (np.hypot(q[:, None, 0] - A[None, :, 0], q[:, None, 1] - A[None, :, 1]) > 15).all(1)
    # What stands along it, 60 m forward and back: new houses have their wires in the ground, and between towers there are none either.
    for a in range(0, len(t), 80):
        g = shapely.LineString(q[a:a + 81]) if len(q[a:a + 81]) > 1 else None
        if g is None:
            continue
        k = ring_tree.query(g.buffer(42))
        k = k[[rings[i].area > 45 and tops[i] > 4.6 for i in k]] if len(k) else k
        if len(k):
            w = np.array([min(rings[i].area, 500.0) for i in k])
            y = years[k]
            known = y > 0
            if known.any() and (w * (known & (y >= 1985))).sum() > 0.8 * (w * known).sum():
                base[a:a + 80] = False
                none["new"] += g.length
            elif (w * (tops[k] > 34)).sum() > 0.45 * w.sum():
                base[a:a + 80] = False
                none["tall"] += g.length
    both = []
    for side in (1, -1):
        n = np.column_stack([-u[:, 1], u[:, 0]]) * side
        D = np.arange(0.9, 4.6, 0.1)
        G = cls[cell((q[None] + n[None] * D[:, None, None]).reshape(-1, 2))].reshape(len(D), -1)
        out = G != K.ALLEY
        edge = median_filter(np.where(out.any(0), D[out.argmax(0)], 9.0), 9, mode="nearest")
        p = q + n * np.maximum(edge - 0.3, 1.3)[:, None]
        near_i, near_d = ring_tree.query_nearest(shapely.points(p), max_distance=0.36, return_distance=True, all_matches=False)
        push = np.zeros(len(p))
        push[near_i[0]] = 0.36 - near_d  # a hand's breadth off every wall
        p = p - n * push[:, None]
        near_i, near_d = ring_tree.query_nearest(shapely.points(p), max_distance=0.36, return_distance=True, all_matches=False)
        push = np.zeros(len(p))
        push[near_i[0]] = 0.36 - near_d  # a hand's breadth off every wall
        p = p - n * push[:, None]
        pts = shapely.points(p)
        beyond, behind = cls[cell(q + n * (edge + 0.5)[:, None])], cls[cell(q + n * (edge + 1.4)[:, None])]
        ok = base & (edge > 1.55) & (edge < 4.3) & (cls[cell(q)] == K.ALLEY) & OPEN[beyond] & OPEN[behind] & ~house[cell(p)] & ~house[cell(p + n * -0.25)] & ~hands[tuple(v // 2 for v in cell(p))]
        w = np.flatnonzero(ok)
        for tree, d in ((ring_tree, 0.31), (rail_tree, CLEAR), (door_tree, 0.45), (walk_tree, 1.6), (thing_tree, 0.9), (spots, 4.0), (bad, 0.01), (road_tree, 7.5), (main_tree, 14.0)):
            if len(w):
                ok[w] &= far(tree, pts[w], d)
                w = np.flatnonzero(ok)
        price = np.where(np.isin(beyond, [K.PARKING, K.LOT_PAINT]), 1.2, 0.0) + np.where(house[cell(q + n * (edge + 0.6)[:, None])], 0.0, 0.25)
        both.append((t[w], np.full(len(w), side), p[w], n[w], price[w]))
    T, side, p, n, price = (np.concatenate(v) for v in zip(*both))
    if len(T) < 2:
        skipped += 1
        continue
    o = np.argsort(T, kind="stable")
    T, side, p, n, price = T[o], side[o], p[o], n[o], price[o]
    # The cheapest row: every pole as near to 34 m from the last one as the doors allow, on the same side if that is possible, and no long stretch without any.
    EMPTY, FRESH, ACROSS = 1 / 5.0, 10.0, 9.0
    cost, back = np.full(len(T), np.inf), np.full(len(T), -1)
    lo, hi = np.searchsorted(T, T - 47.5), np.searchsorted(T, T - 20.0, side="right")
    for k in range(len(T)):
        c, b = T[k] * EMPTY, -1  # a row that begins here
        if hi[k] > lo[k]:
            m = slice(lo[k], hi[k])
            v = cost[m] + ((T[k] - T[m] - 34) / 6.0) ** 2 + ACROSS * (side[m] != side[k])
            j = int(v.argmin())
            if v[j] < c:
                c, b = v[j], int(lo[k]) + j
        if lo[k]:  # or the last one ended further back, and here begins another
            v = cost[:lo[k]] + (T[k] - T[:lo[k]]) * EMPTY + FRESH
            j = int(v.argmin())
            if v[j] < c:
                c, b = v[j], -2 - j
        cost[k], back[k] = c + price[k], b
    k = int((cost + (L.length - T) * EMPTY).argmin())
    chain = []
    while k != -1:
        b = int(back[k])
        chain.append((k, b >= 0))
        k = b if b >= -1 else -2 - b
    chain.reverse()
    if len(chain) < 2:
        skipped += 1
        continue
    total += L.length
    at0, since = len(poles), 1 + int(L.length) % 3
    hits = shapely.get_coordinates(shapely.intersection(shapely.union_all([ROADS[k] for k in road_tree.query(L.buffer(8))]), L.buffer(1.0))) if len(road_tree.query(L.buffer(8))) else np.zeros((0, 2))
    for e, (i, joined) in enumerate(chain):
        x, y = p[i]
        if joined and rail_tree.query(shapely.LineString([p[chain[e - 1][0]], p[i]]), predicate="dwithin", distance=AWAY).size:
            joined = False
        if joined and through(p[chain[e - 1][0]], n[chain[e - 1][0]], p[i], n[i]):
            joined = False
        if e and joined:
            poles[-1]["f"] |= 1
        ends = len(hits) and np.hypot(*(hits - [x, y]).T).min() < 34
        near = e and poles[-1]["f"] & 4 and joined
        f = (4 if ends and not (near and np.hypot(poles[-1]["x"] - x, poles[-1]["y"] - y) < 30) else 0)
        since += 1
        if since > 3 - int(T[i]) % 2 and not f & 4:
            f |= 2
            since = 0
        if e % 2 == 1:
            f |= 8
        if len(rail_tree.query(shapely.Point(x, y), predicate="dwithin", distance=HOUSES)):
            f |= 64
        poles.append({"x": x, "y": y, "a": float(np.arctan2(-n[i][1], -n[i][0])), "f": f, "line": number})
    # An alley whose rows are too short for a transformer gets one all the same.
    if len(chain) > 2 and not any(o["f"] & 2 for o in poles[at0:]):
        poles[at0 + len(chain) // 2]["f"] |= 2

# Where an alley ends at another one, the last pole of its row hangs on the nearest pole there.
xy = np.array([(o["x"], o["y"]) for o in poles])
at = np.array([o["line"] for o in poles])
line_tree = shapely.STRtree(lines)
for i, L in enumerate(lines):
    own = np.flatnonzero(at == i)
    if not len(own):
        continue
    for e in (0, -1):
        E = np.array(L.coords[e])
        for m in line_tree.query(shapely.Point(E), predicate="dwithin", distance=3.0):
            other = np.flatnonzero(at == m)
            if m == i or not len(other):
                continue
            a = own[np.hypot(*(xy[own] - E).T).argmin()]
            d = np.hypot(*(xy[other] - xy[a]).T)
            b = other[d.argmin()]
            g = shapely.LineString([xy[a], xy[b]])
            over = ring_tree.query(g, predicate="intersects")
            if through(xy[a], -np.array([np.cos(poles[a]["a"]), np.sin(poles[a]["a"])]), xy[b], -np.array([np.cos(poles[b]["a"]), np.sin(poles[b]["a"])])) or g.length > 48 or np.hypot(*(xy[a] - E)) > 40 or len(over) and tops[over].max() > 6.5 or len(rail_tree.query(g, predicate="dwithin", distance=AWAY)):
                continue
            links.append((int(a), int(b)))
            break

out = dict(
    x=np.round((xy[:, 0] - X0) * 8).astype(np.uint16), z=np.round((-xy[:, 1] - Z0) * 8).astype(np.uint16), y=np.round(height(xy)).astype(np.int16),
    a=(np.round(np.array([o["a"] for o in poles]) / (2 * np.pi) * 256).astype(int) & 255).astype(np.uint8), f=np.array([o["f"] for o in poles], np.uint8),
    la=np.array([a for a, _b in links], np.uint16), lb=np.array([b for _a, b in links], np.uint16))
if "--look" not in sys.argv or "--write" in sys.argv:
    blob = pack(out, dict(x0=X0, z0=Z0))
    (DATA / "alleys.bin").write_bytes(blob)
    log("alleys.bin", len(blob), "bytes")
fl = out["f"]
gaps = [np.hypot(*(xy[i + 1] - xy[i])) for i in range(len(poles) - 1) if fl[i] & 1]
log(len(poles), "poles along", round(total / 1000), "km,", skipped, "alleys without, no poles between new houses", round(none["new"] / 1000), "km and towers", round(none["tall"] / 1000), "km;", int((fl & 2 > 0).sum()), "transformers,", int((fl & 4 > 0).sum()), "lights,", len(links), "links, gaps", np.percentile(gaps, [5, 50, 95]).round(1).tolist())

A = sys.argv[sys.argv.index("--look") + 1:] if "--look" in sys.argv else []
for k in range(0, len(A) - 3, 4):
    name, x, z, r = A[k], *map(float, A[k + 1:k + 4])
    px = 1000 / (2 * r)
    f = lambda c: [((v[0] - x + r) * px, (-v[1] - z + r) * px) for v in c]
    im = Image.new("RGB", (1000, 1000), "#d8d4c8")
    v, u = np.mgrid[0:1000, 0:1000] / px
    c = cls[cell(np.column_stack([(u + x - r).ravel(), -(v + z - r).ravel()]))].reshape(1000, 1000)
    im = Image.fromarray(np.where((c == K.ALLEY)[..., None], [165, 160, 152], np.where(np.isin(c, [K.STREET, K.PAINT_WHITE, K.PAINT_YELLOW])[..., None], [120, 122, 130], [214, 218, 200])).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for i in ring_tree.query(shapely.box(x - r, -z - r, x + r, -z + r)):
        d.polygon(f(rings[i].exterior.coords), "#b98" if tops[i] > 4.6 else "#cba")
    for i in door_tree.query(shapely.box(x - r, -z - r, x + r, -z + r)):
        d.polygon(f(doors[i].exterior.coords), None, "#e6a0a0")
    for i, o in enumerate(poles):
        if abs(o["x"] - x) > r + 50 or abs(-o["y"] - z) > r + 50:
            continue
        for b in [i + 1] * (o["f"] & 1) + [b for a, b in links if a == i]:
            d.line(f([xy[i], xy[b]]), "#222", 2)
        (cx, cy), = f([xy[i]])
        d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], "#c22" if o["f"] & 2 else "#fd2" if o["f"] & 4 else "#642", "#000")
    im.save(name)
