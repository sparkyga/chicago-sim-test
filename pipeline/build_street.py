"""What stands along the streets by rule, for the browser to put up: public/data/street.bin. src/world/build/street.ts draws it.

  x, z     where, in eighths of a metre from the corner of the first tile, x east and z south
  t        what it is, numbered as in street.ts
  a        where its front looks: 256 steps to the circle, 0 east, a quarter turn north
  v        which one of its kind, or how wide it is in tenths of a metre

From the map: humps (89 on streets), the bikeways that are kept apart from the cars with their crossings, cafes. By rule: a pay box and its sign on each side of
every block of a shopping street, litter baskets at the corners there, planters, grates round trees, a few newspaper boxes by the L, signs on poles along all
streets (permits and street cleaning beside houses, snow route and tow zone on main streets), humps in some alleys. Nothing stands in a door, a crossing, a ramp, a drive,
in the way of a walker or where a hand-built place has something (hands.json, street.json). Works on the finished tiles in public/data/c, so run it after them.
`--look out.png X Z R` draws a piece of the result."""
from __future__ import annotations

import gzip
import json
import math
import pickle
import struct
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from binfmt import pack
from common import ROOT, WORK, log
from PIL import Image, ImageDraw
from scipy.ndimage import median_filter

BIN = 8  # as in props.ts
PAY, SIGN, HUMP, WAND, GREEN, PLANTER, GRATE, NEWS, BOARD = range(16, 25)
NAMES = {BIN: "baskets", PAY: "pay boxes", SIGN: "signs", HUMP: "humps", WAND: "curbs and posts", GREEN: "green bars", PLANTER: "planters", GRATE: "grates", NEWS: "newspaper boxes", BOARD: "boards"}
PERMIT, CLEAN, SNOW, TOW = range(4)
TURN = math.radians(55)  # signs look toward the cars that come along their curb, and a little into the street
DATA = ROOT / "public" / "data"
man = json.loads((DATA / "manifest.json").read_text())
S, X0, Z0, NX, NZ = int(man["chunk"]), man["x0"], man["z0"], man["nx"], man["nz"]
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
play = shapely.Polygon([(x, -z) for x, z in man["play"]])
inner = play.buffer(150).difference(play.exterior.buffer(12))
shapely.prepare(inner)
rng = np.random.default_rng(1837)


def read(f):
    b = gzip.decompress(f.read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])
    t = {"u1": np.uint8, "i1": np.int8, "u2": np.uint16, "i2": np.int16, "u4": np.uint32, "i4": np.int32, "f4": np.float32}
    return h.get("m", {}), {k: np.frombuffer(b, t[d], m, 8 + n + o) for k, (d, o, m) in h["a"].items()}


# ------------------------------------------------------------------------------------------- the ground, half a metre to a cell --
N = S * 2
cls = np.zeros((NZ * N, NX * N), np.uint8)
rings, styles, tops, years, doors, things, cars, trees = [], [], [], [], [], [], [], []
for i, j, *_ in man["chunks"]:
    _m, a = read(DATA / "c" / f"{i}_{j}.bin")
    if "cls" in a:
        cls[j * N:(j + 1) * N, i * N:(i + 1) * N] = a["cls"].reshape(N, N)
    ox, oz = X0 + i * S, Z0 + j * S
    if "tx" in a:
        trees += [(ox + u / 65535 * S, -(oz + v / 65535 * S)) for u, v in zip(a["tx"], a["ty"])]
    if "px" in a:
        things += [(ox + u / 65535 * S, -(oz + v / 65535 * S), int(t), int(w)) for u, v, t, w in zip(a["px"], a["py"], a["pt"], a["pv"])]
    if "cx" in a:
        cars += [(ox + u / 65535 * S, -(oz + v / 65535 * S), w / 256 * 2 * math.pi) for u, v, w in zip(a["cx"], a["cy"], a["ca"])]
    if "bstyle" not in a or not len(a["bstyle"]):
        continue
    P = (a["vxy"].reshape(-1, 2) * 0.01 + S / 2 + [ox, oz]) * [1, -1]
    for b in range(len(a["bstyle"])):
        q = a["bp0"][b]
        r0, r1 = a["rv0"][a["pr0"][q]], a["rv0"][a["pr0"][q] + 1]
        R = P[r0:r1]
        if len(R) < 3:
            continue
        rings.append(shapely.Polygon(R))
        styles.append(int(a["bstyle"][b]))
        tops.append((a["pz1"][q] - a["bgmed"][b]) / 100)
        years.append(1850 + int(a["byear"][b]) if a["byear"][b] else 0)
        for k in range(r1 - r0):
            A, B = R[k], R[(k + 1) % len(R)]
            L = float(np.hypot(*(B - A)))
            if L < 0.9 or not (a["vf"][r0 + k] & 4 or styles[-1] == 0 and L > 3.2):
                continue
            u = (B - A) / L
            w, h = np.array([-u[1], u[0]]) * 7, min(L / 2, 2.6 if styles[-1] == 0 else 0.8)
            c = (A + B) / 2
            doors.append(shapely.Polygon([c - u * h - w, c + u * h - w, c + u * h + w, c - u * h + w]))
styles, tops, years = np.array(styles), np.array(tops), np.array(years)
trees, cars = np.array(trees), np.array(cars)
ring_tree, door_tree = shapely.STRtree(rings), shapely.STRtree(doors)
car_tree, tree_tree = shapely.STRtree(shapely.points(cars[:, :2])), shapely.STRtree(shapely.points(trees))
hands = np.zeros((NZ * S, NX * S), bool)
by_hand = json.loads((Path(__file__).parent / "hands.json").read_text())
spots = shapely.STRtree([shapely.Point(float(p.split(",")[0]), -float(p.split(",")[1])) for p in by_hand.pop("spots", "").split()])
for z, row in by_hand.items():
    for r in row.split():
        x, n = (r + ":0").split(":")[:2]
        x = int(x) - int(X0)
        hands[int(z) - int(Z0), max(0, x):x + int(n) + 1] = True
bad_file = Path(__file__).parent / "street.json"
bad = shapely.STRtree([shapely.Point(x, -z).buffer(r) for x, z, r in json.loads(bad_file.read_text())] if bad_file.exists() else [shapely.Point(1e6, 1e6)])  # where the finished game has something in the way (tests/tools/things.mjs), and how far round
_m, AL = read(DATA / "alleys.bin")
poles = np.column_stack([AL["x"] / 8 + X0, -(AL["z"] / 8 + Z0)])


def cell(p):
    c = np.floor((np.atleast_2d(p)[:, :2] * [1, -1] - [X0, Z0]) * 2).astype(int)
    return np.clip(c[:, 1], 0, NZ * N - 1), np.clip(c[:, 0], 0, NX * N - 1)


lut = lambda *ks: np.isin(np.arange(256), ks)  # noqa: E731
ROAD = lut(K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN)
FIRM = lut(K.SIDEWALK, K.PLAZA, K.LAWN, K.GRASS, K.PAVED, K.DIRT, K.FLOWERS, K.MEADOW)
TOUCH = lut(K.TACTILE, K.ALLEY, K.SERVICE, K.PARKING, K.TRAIL, K.TRACK)

# ------------------------------------------------------------------------------------------- lines of the map --
W = osm["lines"]
ground = lambda t: t.get("tunnel") in (None, "no") and t.get("bridge") in (None, "no") and t.get("layer", "0") == "0"  # noqa: E731
ROADS = [(q[1], q[3]) for q in W if q[3].get("highway") in ("residential", "unclassified", "living_street", "tertiary", "secondary", "primary") and play.intersects(q[1])]
road_tree = shapely.STRtree([g for g, _t in ROADS])
walk_tree = shapely.STRtree([q[1] for q in W if q[3].get("highway") in ("footway", "path", "steps", "pedestrian") and q[3].get("footway") != "crossing" and play.intersects(q[1])])
M, T = read(DATA / "streets.bin")
off = lambda n: np.concatenate([[0], np.cumsum(n.astype(int))])  # noqa: E731
walks, wv = [], off(T["wv"])  # the lines on which people walk in the game
for i in np.flatnonzero(T["wk"] == 0):
    c = [np.array([T["fx"][T[k][i]], T["fz"][T[k][i]]], float) for k in ("wa", "wb")]
    d = np.column_stack([T["wx"][wv[i]:wv[i + 1]], T["wz"][wv[i]:wv[i + 1]]]).astype(float).cumsum(0) + c[0]
    walks.append(shapely.LineString((np.vstack([c[0], d, c[1]]) * 0.1 + [M["ox"], -M["oz"]]) * [1, -1]))
tread = shapely.STRtree(walks)
cross_tree = shapely.STRtree([q[1] for q in W if (q[3].get("footway") == "crossing" or q[3].get("cycleway") == "crossing") and play.intersects(q[1])])
rail_tree = shapely.STRtree([q[1] for q in W if q[3].get("railway") in ("rail", "light_rail", "subway") and q[3].get("tunnel") != "yes" and play.intersects(q[1])])
SHOP = [(n[1], n[2]) for n in osm["nodes"] if n[3].get("shop") or n[3].get("amenity") in ("restaurant", "bar", "pub", "cafe", "fast_food", "bank", "ice_cream")]
SHOP += [shapely.get_coordinates(g.centroid)[0] for _w, g, t in osm["areas"] if (t.get("shop") or t.get("amenity") in ("restaurant", "bar", "pub", "cafe", "fast_food", "bank")) and play.intersects(g)]
shop_tree = shapely.STRtree(shapely.points(SHOP))


class Room:
    """What stands where: circles, filed by squares of 4 m."""

    def __init__(self):
        self.g = defaultdict(list)

    def add(self, x, y, r):
        self.g[int(x // 4), int(y // 4)].append((x, y, r))

    def free(self, x, y, r):
        a, b = int(x // 4), int(y // 4)
        return all(math.hypot(q[0] - x, q[1] - y) >= q[2] + r for i in (a - 1, a, a + 1) for j in (b - 1, b, b + 1) for q in self.g.get((i, j), ()))


room = Room()
for x, y in trees:
    room.add(x, y, 0.35)
for x, y in poles:
    room.add(x, y, 0.3)
for x, y, t, v in things:
    room.add(x, y, {4: 0.5, 6: 3.2, 7: 0.5, 3: 0.9}.get(t, 0.3))
    if t == 4 and v:  # a shelter stands to one side of its pole
        for q in np.arange(8) * math.pi / 4:
            room.add(x + 2.7 * math.cos(q), y + 2.7 * math.sin(q), 1.0)
out, cnt = [], Counter()


def put(x, y, t, a=0.0, v=0, r=0.25):
    out.append((float(x), float(y), t, float(a), int(v)))
    cnt[t] += 1
    if r:
        room.add(float(x), float(y), r)


AROUND = np.array([(0, 0)] + [(math.cos(a), math.sin(a)) for a in np.arange(8) * math.pi / 4])


def stand(p, r=0.2, clear=0.35, wall=0.5, way=0.45, cross=1.2):
    """Can something of radius r stand here? As in build_curbs.py: on the sidewalk or the strip at the curb, out of every way."""
    q = shapely.Point(p)
    if not FIRM[cls[cell(np.asarray(p) + AROUND * (r + 0.1))]].all() or not room.free(p[0], p[1], r + clear) or not inner.contains(q):
        return False
    if hands[tuple(v[0] // 2 for v in cell(p))] or len(spots.query(q, predicate="dwithin", distance=3.0)) or len(bad.query(q, predicate="intersects")):
        return False
    if len(ring_tree.query(q, predicate="dwithin", distance=r + wall)) or len(door_tree.query(q, predicate="dwithin", distance=r)) or len(rail_tree.query(q, predicate="dwithin", distance=4.5)):
        return False
    if way and len(tread.query(q, predicate="dwithin", distance=r + 0.35)):
        return False
    return not len(cross_tree.query(q, predicate="dwithin", distance=r + cross)) and not (way and len(walk_tree.query(q, predicate="dwithin", distance=r + way)))


# ------------------------------------------------------------------------------------------- the streets, cut into blocks --
STEP, FAR = 0.5, 15.0
REACH = np.arange(1.5, FAR, 0.25)


class Side:
    """One side of a block: where the curb is, every half metre, and where something may stand behind it."""

    def __init__(self, q, u, s, rank):
        self.n = np.column_stack([-u[:, 1], u[:, 0]]) * s
        G = ROAD[cls[cell((q[None] + self.n[None] * REACH[:, None, None]).reshape(-1, 2))]].reshape(len(REACH), -1)
        e = np.where((~G).any(0), REACH[(~G).argmax(0)], 99.0)
        self.e = median_filter(e, 7, mode="nearest")
        self.q, self.u, self.s, self.rank = q, u, s, rank
        flat = np.abs(np.roll(self.e, 3) - self.e) + np.abs(np.roll(self.e, -3) - self.e) < 0.8
        at = lambda d: cls[cell(q + self.n * (self.e + d)[:, None])]  # noqa: E731
        self.ok = (self.e < 14) & (e < 14) & flat & FIRM[at(0.35)] & FIRM[at(0.9)] & ~ROAD[at(2.5)] & ~ROAD[at(4.0)]
        near = np.zeros(len(q), bool)
        for d in (0.35, 1.2):
            near |= TOUCH[at(d)]
        w = np.convolve(near, np.ones(7), "same") > 0  # not within 1.5 m of a drive or an alley
        self.ok &= ~w

    def spot(self, k, back):
        return self.q[k] + self.n[k] * (self.e[k] + back)

    def face(self, k):
        """The way from the sidewalk to the street."""
        return math.atan2(-self.n[k][1], -self.n[k][0])


by = defaultdict(list)
for g, t in ROADS:
    if ground(t) and t.get("name") and t.get("junction") is None:
        by[t["name"], t["highway"] in ("primary", "secondary", "tertiary")].append(g)
blocks = []
for (name, main), G in sorted(by.items()):
    m = shapely.line_merge(shapely.union_all(G))
    for L in getattr(m, "geoms", [m]):
        if L.length < 45 or not inner.intersects(L):
            continue
        cuts = {0.0, L.length}
        for k in road_tree.query(L, predicate="intersects"):
            if ROADS[k][1].get("name") != name:
                for c in shapely.get_coordinates(L.intersection(ROADS[k][0])):
                    cuts.add(float(L.project(shapely.Point(c))))
        cuts = sorted(cuts)
        for a, b in zip(cuts, cuts[1:]):
            if b - a < 45:
                continue
            t = np.arange(a + 7, b - 7, STEP)
            q = shapely.get_coordinates(shapely.line_interpolate_point(L, t))
            e = shapely.get_coordinates(shapely.line_interpolate_point(L, np.minimum(t + 1.5, L.length))) - shapely.get_coordinates(shapely.line_interpolate_point(L, np.maximum(t - 1.5, 0)))
            u = e / np.maximum(1e-6, np.hypot(*e.T))[:, None]
            mid = q[len(q) // 2]
            if not inner.contains(shapely.Point(mid)):
                continue
            sides = [Side(q, u, s, main) for s in (1, -1)]
            for sd in sides:
                line = shapely.LineString(np.column_stack([sd.q[:, 0] + sd.n[:, 0] * np.minimum(sd.e, 14), sd.q[:, 1] + sd.n[:, 1] * np.minimum(sd.e, 14)])[::4])
                sd.near = ring_tree.query(line, predicate="dwithin", distance=9 if main else 14)
                sd.shops = int((styles[sd.near] == 5).sum()) + len(shop_tree.query(line, predicate="dwithin", distance=14))
                sd.homes = int(np.isin(styles[sd.near], (1, 2, 3, 4, 6)).sum())
            blocks.append(dict(name=name, main=main, L=b - a, sides=sides, shop=main and any(sd.shops >= max(3, (b - a) / 40) for sd in sides) or any(sd.shops >= (b - a) / 16 for sd in sides)))
log("blocks", len(blocks), "with shops", sum(b["shop"] for b in blocks), "main", sum(b["main"] for b in blocks))


def seek(sd, at, reach, back=(0.5,), **kw):
    """The free spot nearest to the middle of a stretch, in steps of half a metre: index and point."""
    n = len(sd.q)
    for d in range(0, int(reach / STEP)):
        for k in {at + d, at - d}:
            if 0 <= k < n and sd.ok[k]:
                for b in back:
                    p = sd.spot(k, b)
                    if stand(p, **kw):
                        return k, p
    return None


# ------------------------------------------------------------------------------------------- bikeways kept apart from the cars --
# Their lines are on the map to the half metre. Between them and the cars lies a low curb of concrete, a piece with a gap after it, and a white post at every end. Where cars park
# between the two in the game as well, the posts stand on the side of the bicycles.
lv = off(T["lv"])
vd = T["vd"].reshape(-1, 2)
links = []
k = 0
for i in range(len(T["lv"])):
    n = int(T["lv"][i])
    d = np.vstack([[T["lx"][i], T["lz"][i]], vd[k:k + n - 1]]).astype(float).cumsum(0) * 0.01
    k += n - 1
    links.append(d * [1, -1])
tp, lanes = off(T["tp"]), []
for i in range(len(T["tl"])):
    if T["tk"][i] & 3 == 3:
        continue  # bicycles
    c = links[T["tl"][i] >> 1]
    c = c[::-1] if T["tl"][i] & 1 else c
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))])
    r, d = T["bs"][tp[i]:tp[i + 1]] * 0.1, T["bd"][tp[i]:tp[i + 1]] * 0.01
    t = np.arange(r[0], r[-1], 3.0) if len(r) > 1 and r[-1] - r[0] > 3 else r
    if len(t) < 2:
        continue
    p = np.column_stack([np.interp(t, s, c[:, 0]), np.interp(t, s, c[:, 1])])
    e = np.gradient(p, axis=0)
    e /= np.maximum(1e-6, np.hypot(*e.T))[:, None]
    lanes.append(shapely.LineString(p + np.column_stack([e[:, 1], -e[:, 0]]) * np.interp(t, r, d)[:, None]))
lane_tree = shapely.STRtree(lanes)
bikeways = [(q[1], q[3]) for q in W if q[3].get("highway") == "cycleway" and ground(q[3]) and "Trail" not in q[3].get("name", "") and play.intersects(q[1])]
for g, t in bikeways:
    if t.get("cycleway") == "crossing":  # green bars across the way of the cars
        for d in np.arange(0.6, g.length, 1.2):
            p, e = shapely.get_coordinates(shapely.line_interpolate_point(g, [d, min(d + 0.3, g.length), max(d - 0.3, 0)])), None
            e = p[1] - p[2]
            if ROAD[cls[cell(p[0] + AROUND * 0.7)]].all() and inner.contains(shapely.Point(p[0])) and not len(bad.query(shapely.Point(p[0]), predicate="intersects")):
                put(*p[0], GREEN, math.atan2(e[1], e[0]), 0, 0)
        continue
    if not len(road_tree.query(g, predicate="dwithin", distance=12)):
        continue
    for d in np.arange(3.0, g.length - 2.0, 6.0):
        p = shapely.get_coordinates(shapely.line_interpolate_point(g, [d, min(d + 1, g.length), max(d - 1, 0)]))
        e = (p[1] - p[2]) / max(1e-6, np.hypot(*(p[1] - p[2])))
        p, n = p[0], np.array([-e[1], e[0]])
        if not ROAD[cls[cell(p)]].all() or not inner.contains(shapely.Point(p)):
            continue
        k = road_tree.query_nearest(shapely.Point(p), all_matches=False)
        R = ROADS[int(k[0])][0]
        c = shapely.get_coordinates(R.interpolate(R.project(shapely.Point(p))))[0]
        n = n if n @ (c - p) > 0 else -n
        for w in (1.35, 1.1, 1.6, 0.95):
            m = p + n * w
            E = [m + e * f for f in (-2.3, -1.2, 0, 1.2, 2.3)]
            if not ROAD[cls[cell(np.array(E))]].all() or not ROAD[cls[cell(np.array([m + n * 1.2 + e * f for f in (-2.3, 0, 2.3)]))]].all():
                continue
            seg = shapely.LineString([E[0], E[-1]])
            if len(lane_tree.query(seg, predicate="dwithin", distance=1.62)) or len(cross_tree.query(seg, predicate="dwithin", distance=1.6)) or len(bad.query(seg, predicate="intersects")):
                continue
            hit = False
            for q in car_tree.query(seg, predicate="dwithin", distance=3.2):
                x, y, a = cars[q]
                for f in E:
                    v = f - [x, y]
                    if abs(v[0] * math.cos(a) + v[1] * math.sin(a)) < 2.75 and abs(-v[0] * math.sin(a) + v[1] * math.cos(a)) < 1.2:
                        hit = True
            if hit or any(not room.free(*f, 0.4) for f in E):
                continue
            put(*m, WAND, math.atan2(e[1], e[0]), 0, 0)
            for f in E:
                room.add(*f, 0.3)
            break

# ------------------------------------------------------------------------------------------- humps --
humps = []


def room_for(p, u, half=11.0, gap=0.35, quiet=0.0):
    """How far a hump reaches to the left and right here, up to the curbs or to a car that is parked there, and how wide the roadway is."""
    p, n = np.asarray(p, float), np.array([-u[1], u[0]])
    D = np.arange(0, half, 0.25)
    road = ROAD | lut(K.ALLEY)
    if not road[cls[cell(p)]].all() or not inner.contains(shapely.Point(p)) or any(math.hypot(p[0] - x, p[1] - y) < 25 for x, y in humps):
        return None
    if quiet and len(road_tree.query(shapely.Point(p), predicate="dwithin", distance=quiet)):
        return None
    w = []
    for s in (1, -1):
        free = np.ones(len(D), bool)
        for f in (-1.7, 0, 1.7):
            free &= road[cls[cell(p + n * s * D[:, None] + u * f)]]
        w.append(D[(~free).argmax()] - gap if (~free).any() else 0)
    if min(w) < 0.9:
        return None
    full = sum(w)
    for q in car_tree.query(shapely.Point(p), predicate="dwithin", distance=14):
        v = cars[q][:2] - p
        if abs(v @ u) < 4.4:
            c = float(v @ n)
            w[0 if c > 0 else 1] = min(w[0 if c > 0 else 1], abs(c) - 1.1)
    if min(w) < 0.9 or sum(w) < 2.8 or len(cross_tree.query(shapely.Point(p), predicate="dwithin", distance=5)) or len(bad.query(shapely.Point(p + n * (w[0] - w[1]) / 2), predicate="dwithin", distance=1.0)):
        return None
    if any(math.hypot(x - p[0], y - p[1]) < 2.2 for x, y in poles[(np.abs(poles - p) < 3).all(1)] if abs((np.array([x, y]) - p) @ n) < sum(w) / 2 - 0.4):
        return None
    return p, u, n, w, full


def hump(places, share=0.8, **kw):
    """The best of some places near each other: where most of the roadway is free, and the first of those."""
    best, most = None, share
    for k, (p, u) in enumerate(places):
        r = room_for(p, u, **kw)
        if r and sum(r[3]) / r[4] - 0.004 * k > most:
            best, most = r, sum(r[3]) / r[4] - 0.004 * k
    if best is None:
        return False
    p, u, n, w, _full = best
    put(*(p + n * (w[0] - w[1]) / 2), HUMP, math.atan2(u[1], u[0]), min(255, round(sum(w) * 10)), 0)
    humps.append((float(p[0]), float(p[1])))
    return True


def along(g, d):
    p = shapely.get_coordinates(shapely.line_interpolate_point(g, [d, min(d + 1, g.length), max(d - 1, 0)]))
    return p[0], (p[1] - p[2]) / max(1e-6, np.hypot(*(p[1] - p[2])))


alleys = [q[1] for q in W if q[3].get("service") == "alley" and ground(q[3]) and inner.intersects(q[1])]
small = [g for g, t in ROADS if t["highway"] in ("residential", "unclassified", "living_street") and ground(t)] + alleys
small_tree = shapely.STRtree(small)
mapped = 0
for n in osm["nodes"]:
    if n[3].get("traffic_calming") in ("hump", "bump"):
        k = small_tree.query_nearest(shapely.Point(n[1], n[2]), max_distance=3, all_matches=False)
        if len(k):
            g = small[int(k[0])]
            d = g.project(shapely.Point(n[1], n[2]))
            mapped += hump([along(g, float(np.clip(d + f, 0, g.length))) for f in (0, 2, -2, 4, -4, 6, -6, 8, -8, 11, -11, 14, -14)], 0.55)
merged = shapely.line_merge(shapely.union_all(alleys))
for i, g in enumerate(sorted(merged.geoms, key=lambda g: (-g.length, g.coords[0]))):
    if g.length > 90 and rng.random() < 0.3:
        for f in ((0.3, 0.7) if g.length > 150 else (0.5,)):
            hump([along(g, g.length * f + d) for d in (0, 3, -3, 6, -6)], quiet=16)
in_alleys = len(humps) - mapped
for b in blocks:  # two on a quiet block here and there, where the map says nothing
    if not b["main"] and not b["shop"] and b["L"] > 110 and rng.random() < 0.07:
        sd = b["sides"][0]
        for f in (0.33, 0.67):
            k = int(len(sd.q) * f)
            hump([(sd.q[k + d], sd.u[k + d]) for d in sorted(range(-44, 45, 4), key=abs) if 0 <= k + d < len(sd.q)])
log("humps on the map that found their place", mapped, "in alleys", in_alleys, "by rule on streets", len(humps) - mapped - in_alleys)

# ------------------------------------------------------------------------------------------- along the curbs --
for bi, b in enumerate(blocks):
    for si, sd in enumerate(b["sides"]):
        rng = np.random.default_rng((1, bi, si))  # dice of its own, so that a thing that has to move changes nothing elsewhere
        n = len(sd.q)
        if sd.ok.sum() < 30:
            continue
        if b["shop"]:
            got = seek(sd, n // 2, b["L"] * 0.3, (0.55, 0.7), r=0.25, clear=0.5)
            if got:
                k, p = got
                put(*p, PAY, sd.face(k), 0, 0.3)
                q = p + sd.u[k] * 1.3  # the sign on its own post beside it
                if stand(q, 0.06, 0.25):
                    put(*q, SIGN, sd.face(k) + TURN, 8, 0.1)
            if sd.shops >= 2:
                for at in (3, n - 4):  # at both corners a basket, seen from the crossing
                    if rng.random() < 0.8:
                        got = seek(sd, at, 9, (0.6, 0.75), r=0.32, clear=0.4, cross=0.9)
                        if got:
                            put(*got[1], BIN, sd.face(got[0]), 0, 0.35)
                deep = sd.shops >= b["L"] / 22
                for at in np.arange(14, n * STEP - 10, 19.0) if deep and rng.random() < 0.55 else ():
                    got = seek(sd, int(at / STEP), 4, (0.75,), r=0.42, clear=0.8, way=0.35)
                    if got:
                        put(*got[1], PLANTER, sd.face(got[0]), int(rng.integers(0, 4)), 0.7)
        side = 1 if sd.s > 0 else 0
        if b["main"]:
            kinds = [SNOW, TOW if b["shop"] else CLEAN]
            gap = 62.0
        else:
            kinds, gap = ([PERMIT, CLEAN] if sd.homes >= 3 else [CLEAN]), 46.0
        have = len(sd.near) > 2
        phase = float(rng.uniform(0.15, 0.6))
        for i, at in enumerate(np.arange(gap * phase, n * STEP - 3, gap) if have else ()):
            got = seek(sd, int(at / STEP), 9, (0.45, 0.6), r=0.06, clear=0.45)
            if got:
                put(*got[1], SIGN, sd.face(got[0]) + TURN, kinds[(i + side) % len(kinds)] + (4 if rng.random() < 0.35 and b["main"] else 0), 0.15)

# Grates round the trees of shopping streets, on pavement only.
shop_lines = [shapely.LineString(sd.q[::6]) for b in blocks if b["shop"] for sd in b["sides"][:1] if len(sd.q) > 12]
for i in np.unique(tree_tree.query(shop_lines, predicate="dwithin", distance=13)[1]):
    p = trees[i]
    c = cls[cell(p + AROUND * 0.75)]
    if (c == K.SIDEWALK).sum() + (c == K.PAVED).sum() + (c == K.PLAZA).sum() >= 8 and inner.contains(shapely.Point(p)) and not hands[tuple(v[0] // 2 for v in cell(p))]:
        k = road_tree.query_nearest(shapely.Point(p), all_matches=False)
        R = ROADS[int(k[0])][0]
        _c, e = along(R, R.project(shapely.Point(p)))
        put(*p, GRATE, math.atan2(e[1], e[0]), 0, 0)

# Newspaper boxes: two or three in a row at a corner beside the L and at a few other corners of shopping streets.
stations = [(n[1], n[2]) for n in osm["nodes"] if n[3].get("public_transport") == "station" or n[3].get("railway") in ("station", "subway_entrance")]
near = shapely.STRtree(shapely.points(stations))
for bi, b in enumerate(blocks):
    if b["shop"]:
        for si, sd in enumerate(b["sides"]):
            rng = np.random.default_rng((2, bi, si))
            for at in (8, len(sd.q) - 9):
                if at < 8 or rng.random() > (0.5 if len(near.query(shapely.Point(sd.q[at]), predicate="dwithin", distance=70)) else 0.05):
                    continue
                got = seek(sd, at, 8, (0.6,), r=0.3, clear=0.9)
                if got:
                    k, p = got
                    row = [p + sd.u[k] * f for f in (-0.56, 0, 0.56)][: int(rng.integers(2, 4))]
                    first = int(rng.integers(0, 4))
                    for i, q in enumerate(row):
                        if stand(q, 0.22, 0.0 if i else 0.3):
                            out.append((*map(float, q), NEWS, sd.face(k) + math.pi, (first + i) % 5))
                            cnt[NEWS] += 1
                    for q in row:
                        room.add(*q, 0.3)

# Boards before cafes, on the side of the walk where the house is, turned to who walks by.
for x, y, t in [(n[1], n[2], n[3]) for n in osm["nodes"]] + [(*shapely.get_coordinates(g.centroid)[0], t) for _w, g, t in osm["areas"] if g.area < 900]:
    if t.get("amenity") not in ("cafe", "ice_cream") and t.get("shop") not in ("bakery", "coffee", "florist") or not inner.contains(shapely.Point(x, y)):
        continue
    best = None
    k = road_tree.query_nearest(shapely.Point(x, y), max_distance=40, all_matches=False)
    if not len(k):
        continue
    R = ROADS[int(k[0])][0]
    c, e = along(R, R.project(shapely.Point(x, y)))
    n = np.array([x, y]) - c
    L = np.hypot(*n)
    if L < 3:
        continue
    n = np.array([-e[1], e[0]]) * (1 if np.array([-e[1], e[0]]) @ n > 0 else -1)
    for f in (1.8, -1.8, 2.6, -2.6, 3.6, -3.6):
        for d in np.arange(L + 4, 4, -0.2):  # from the house outwards to the first firm ground
            p = c + n * d + e * f
            if stand(p, 0.28, 0.35, 0.18, 0.4):
                best = (p, math.atan2(e[1], e[0]))
                break
        if best:
            break
    if best:
        put(*best[0], BOARD, best[1], int(abs(x) * 7 + abs(y)) % 6, 0.4)

out.sort(key=lambda o: (int((o[0] - X0) // S), int((-o[1] - Z0) // S), o[2]))
A = np.array(out, float)
arrays = dict(x=np.round((A[:, 0] - X0) * 8).astype(np.uint16), z=np.round((-A[:, 1] - Z0) * 8).astype(np.uint16), t=A[:, 2].astype(np.uint8),
              a=(np.round(A[:, 3] / (2 * math.pi) * 256).astype(int) & 255).astype(np.uint8), v=A[:, 4].astype(np.uint8))
blob = pack(arrays, dict(x0=X0, z0=Z0))
(DATA / "street.bin").write_bytes(blob)
log("street.bin", len(blob), "bytes,", len(out), "things:", {NAMES[k]: v for k, v in sorted(cnt.items())})

if "--look" in sys.argv:
    name, x, z, r = sys.argv[sys.argv.index("--look") + 1:][:4]
    x, z, r = float(x), float(z), float(r)
    px = 1000 / (2 * r)
    f = lambda c: [((v[0] - x + r) * px, (-v[1] - z + r) * px) for v in c]  # noqa: E731
    v, u = np.mgrid[0:1000, 0:1000] / px
    c = cls[cell(np.column_stack([(u + x - r).ravel(), -(v + z - r).ravel()]))].reshape(1000, 1000)
    im = Image.fromarray(np.where(ROAD[c][..., None], [120, 122, 130], np.where((c == K.ALLEY)[..., None], [165, 160, 152], np.where((c == K.SIDEWALK)[..., None], [205, 205, 205], [214, 218, 200]))).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for i in ring_tree.query(shapely.box(x - r, -z - r, x + r, -z + r)):
        d.polygon(f(rings[i].exterior.coords), "#b98")
    for x_, y_, a in cars[(np.abs(cars[:, :2] - [x, -z]) < r).all(1)]:
        q = np.array([[2.3, 0.95], [2.3, -0.95], [-2.3, -0.95], [-2.3, 0.95]])
        d.polygon(f(np.column_stack([x_ + q[:, 0] * math.cos(a) - q[:, 1] * math.sin(a), y_ + q[:, 0] * math.sin(a) + q[:, 1] * math.cos(a)])), "#446")
    for g in lanes:
        if g.distance(shapely.Point(x, -z)) < r * 1.5:
            d.line(f(g.coords), "#ee8")
    col = {BIN: "#000", PAY: "#f0f", SIGN: "#c22", HUMP: "#fff", WAND: "#fff", GREEN: "#0f6", PLANTER: "#060", GRATE: "#333", NEWS: "#06f", BOARD: "#f80"}
    for q in out:
        if abs(q[0] - x) < r and abs(-q[1] - z) < r:
            (cx, cy), = f([q[:2]])
            d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], col[q[2]], "#000")
            d.line([cx, cy, cx + 10 * math.cos(q[3]), cy - 10 * math.sin(q[3])], "#000")
    im.save(name)
