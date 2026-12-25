"""Fences and walls between the ground and the houses, for the browser to put up: public/data/fences.bin. Those of the map (`barrier` in OpenStreetMap),
and by rule those that the map does not know: school yards, playgrounds, dog parks, ball courts, parking lots along sidewalks, empty lots, railroads, gas
stations, yards of industry, small parks, churches. The fences of houses are not in here, src/world/build/yards.ts makes them.

  fk, fh, ft   kind (KIND below, src/world/build/fences.ts reads it), height in decimetres, a number of its own for shades and colours
  hc           where hand-built places have fences and railings: squares of two metres, row by row, each as the steps from the last one
  fo, fxy      first corner of each (one more at the end), corners x z in eighths of a metre, x east and z south

A fence ends where a street, an alley, a path or a building is, with a gate where a way crosses it. Nothing stands where a hand-built place has a fence
already (hands.json, made by tests/tools/hands.mjs). Then a flood from the streets looks for ground that nobody can reach any more and opens a gate there.
Works on the finished tiles in public/data/c, so run it last. `--look out.png X Z R [out2.png X Z R …]` draws pieces of the result.
"""
from __future__ import annotations

import gzip
import json
import pickle
import struct
import sys
import zlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from binfmt import pack
from common import ROOT, WORK, log
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.ops import substring

DATA = ROOT / "public" / "data"
KIND = dict(iron=0, plain=1, link=2, slats=3, boards=4, planks=5, brickiron=6, picket=7, guard=8, brick=9, stone=10, ply=11, pipe=12)
man = json.loads((DATA / "manifest.json").read_text())
S, X0, Z0, NX, NZ = int(man["chunk"]), man["x0"], man["z0"], man["nx"], man["nz"]
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
play = shapely.Polygon([(x, -z) for x, z in man["play"]])
shapely.prepare(play)
zoo = shapely.union_all([g for _w, g, t in osm["areas"] if t.get("tourism") == "zoo" and play.intersects(g)]).buffer(14)  # built by hand from end to end, gates included
inner = play.buffer(-6).difference(zoo)  # at the edge stand the barricades of src/landmarks/border, and one has to get to them
shapely.prepare(inner)


# ------------------------------------------------------------------------------------------------ the ground, half a metre to a cell --
def tile(f):
    b = gzip.decompress(f.read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])["a"]
    t = {"u1": np.uint8, "i1": np.int8, "u2": np.uint16, "i2": np.int16, "u4": np.uint32, "i4": np.int32, "f4": np.float32}
    return {k: np.frombuffer(b, t[d], m, 8 + n + o) for k, (d, o, m) in h.items()}


N = S * 2
cls, house = np.zeros((NZ * N, NX * N), np.uint8), np.zeros((NZ * N, NX * N), bool)
for i, j, *_ in man["chunks"]:
    a = tile(DATA / "c" / f"{i}_{j}.bin")
    if "cls" in a:
        cls[j * N:(j + 1) * N, i * N:(i + 1) * N] = a["cls"].reshape(N, N)
    if "bstyle" not in a or not len(a["bstyle"]):
        continue
    P = (a["vxy"].reshape(-1, 2) * 0.01 + S / 2) * 2 + 40  # with a margin: houses hang over the edge of their tile
    im = Image.new("1", (N + 80, N + 80))
    d = ImageDraw.Draw(im)
    for b in range(len(a["bstyle"])):
        for q in range(a["bp0"][b], a["bp0"][b + 1]):
            if a["pz0"][q] > a["bgmed"][b] + 200:  # hangs high over the ground
                continue
            for n, r in enumerate(range(a["pr0"][q], a["pr0"][q + 1])):
                ring = [tuple(v) for v in P[a["rv0"][r]:a["rv0"][r + 1]] - 0.5]
                if len(ring) > 2:
                    d.polygon(ring, fill=0 if n else 1)
    m = np.asarray(im)
    y0, x0 = j * N - 40, i * N - 40
    v0, u0 = max(0, -y0), max(0, -x0)
    v1, u1 = min(N + 80, NZ * N - y0), min(N + 80, NX * N - x0)
    house[y0 + v0:y0 + v1, x0 + u0:x0 + u1] |= m[v0:v1, u0:u1]
hands = np.zeros((NZ * S, NX * S), bool)
by_hand = json.loads((Path(__file__).parent / "hands.json").read_text())
spots = shapely.STRtree([shapely.Point(float(p.split(",")[0]), -float(p.split(",")[1])) for p in by_hand.pop("spots", "").split()])  # where quests, games and places begin
for z, row in by_hand.items():
    for r in row.split():
        x, n = (r + ":0").split(":")[:2]
        x = int(x) - int(X0)
        hands[int(z) - int(Z0), max(0, x):x + int(n) + 1] = True


def wide(m, n):
    """The same mask, n cells wider."""
    return ndimage.binary_dilation(m, ndimage.generate_binary_structure(2, 1 + (n > 1)), iterations=n) if m.any() else m


def half(t):
    """Where a kind of ground is, a metre to a cell."""
    m = t[cls]
    return m[::2, ::2] | m[1::2, ::2] | m[::2, 1::2] | m[1::2, 1::2]


hand1, hand3 = wide(hands, 1), wide(hands, 3)


def cell(p):
    """Row and column of points (E, N)."""
    c = np.floor((np.atleast_2d(p)[:, :2] * [1, -1] - [X0, Z0]) * 2).astype(int)
    return np.clip(c[:, 1], 0, NZ * N - 1), np.clip(c[:, 0], 0, NX * N - 1)


def among(*names):
    t = np.zeros(256, bool)
    t[[getattr(K, n) for n in names]] = True
    return t


ROAD = among("STREET", "HIGHWAY", "ALLEY", "SERVICE", "PAINT_WHITE", "PAINT_YELLOW", "PAINT_GREEN", "LAKE", "RIVER", "POND", "TIES", "DECK", "PIER")
WAY = among("PATH", "TRAIL", "STEPS", "BOARDWALK")
SIDE = among("SIDEWALK")
KEEP = ROAD | WAY | SIDE  # no fence stands on these
WATER = among("LAKE", "RIVER", "POND")
FAST = among("HIGHWAY")
SOFT = among("LAWN", "GRASS", "MEADOW", "FLOWERS", "DIRT", "WOODS")
HARD = among("PARKING", "PAVED", "LOT_PAINT", "PLAYGROUND", "COURT", "SERVICE", "DIRT", "CITY")
ROAD[40] = KEEP[40] = True  # the curb
kerb = ndimage.binary_dilation(half(among("STREET", "PAINT_WHITE", "PAINT_YELLOW")), iterations=6, mask=~(half(SIDE | among("SERVICE", "ALLEY"))))  # from the street to the sidewalk: a strip of grass where nobody fences anything in
walks, wet, fast, alleys, rails = wide(half(SIDE), 3), wide(half(WATER), 3), wide(half(FAST), 7), wide(half(among("ALLEY")), 3), wide(half(among("BALLAST", "TIES")), 8)


drive_ = wide(half(FAST), 22)  # walls beside an expressway are its barriers
core = ndimage.binary_erosion(half(among("BALLAST", "TIES")), iterations=3)  # between two tracks


def by(m):
    """Asks a mask of metres about points."""
    return lambda q: m[tuple(v // 2 for v in cell(q))]



# --------------------------------------------------------------------------------------------------------- the ways through --
WIDE = {"footway": 2.4, "path": 2.4, "cycleway": 3.4, "steps": 2.4, "pedestrian": 4.0, "service": 6.4, "track": 4.0, "corridor": 0}
ways, width = [], []
for q in osm["lines"]:
    h = q[3].get("highway")
    if not h or not play.intersects(q[1]) or q[3].get("tunnel") == "yes" or q[3].get("layer", "0") not in ("0",) or WIDE.get(h, 9) == 0:
        continue
    ways.append(q[1])
    width.append(WIDE.get(h, 12.0))
ways, width = np.array(ways, object), np.array(width)
way_tree = shapely.STRtree(ways)
# Tracks on the ground, also where the L comes down into its tunnel. A train is 2.8 m wide.
tracks = np.array([q[1] for q in osm["lines"] if q[3].get("railway") in ("rail", "light_rail", "subway") and q[3].get("tunnel") != "yes" and q[3].get("bridge") != "yes" and play.intersects(q[1])], object)
track_tree = shapely.STRtree(tracks)
gate_nodes = [shapely.Point(a, n) for _i, a, n, t in osm["nodes"] if t.get("barrier") in ("gate", "lift_gate", "swing_gate", "entrance") or t.get("entrance") and "building" not in t]
gate_tree = shapely.STRtree(gate_nodes)
areas = [(w, g, t) for w, g, t in osm["areas"] if play.intersects(g)]
bodies = [(w, g, t) for w, g, t in areas if "building" in t]


class Set:
    """Areas of one sort, to be asked what is near."""

    def __init__(self, f):
        self.list = [(w, g if g.is_valid else g.buffer(0), t) for w, g, t in areas if f(t)]
        self.tree = shapely.STRtree([g for _w, g, _t in self.list])

    def at(self, g, d=0.0):
        return [self.list[k] for k in self.tree.query(g, predicate="dwithin", distance=d)]


out, tally, where = [], {}, {}


def seed(g):
    return zlib.crc32(np.round(shapely.get_coordinates(g)[:1] * 4).astype(np.int32).tobytes()) / 2 ** 32


def dens(L, step=0.5):
    n = max(1, int(np.ceil(L.length / step)))
    t = np.linspace(0, L.length, n + 1)
    return t, shapely.get_coordinates(shapely.line_interpolate_point(L, t))


def shifted(c, closed, far=False):
    """Every edge moves up to 1.8 m to the side, off the sidewalk or street that the map has drawn over it, or up to 7 m: some outlines run along the curb."""
    E = []
    for a, b in zip(c[:-1], c[1:]):
        l = np.hypot(*(b - a))
        if l < 0.05:
            continue
        n = np.array([-(b[1] - a[1]), b[0] - a[0]]) / l
        q = a + (b - a) * np.linspace(0, 1, max(2, int(l / 0.5) + 1))[:, None]
        best, off = 1e9, 0.0
        for d in (0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.8, -1.8, *((2.5, -2.5, 3.2, -3.2, 4, -4, 5, -5, 6, -6, 7, -7) if far else ())):
            r, s = cell(q + n * d)
            cost = (KEEP[cls[r, s]] | house[r, s] | kerb[r // 2, s // 2]).mean() + abs(d) * (0.04 if far else 0.06)
            if cost < best - 1e-6:
                best, off = cost, d
        E.append([a + n * off, b + n * off])
    if not E:
        return None
    P = [E[0][0]]
    for (a, b), (c2, d) in zip(E[:-1], E[1:]):
        u, v = b - a, d - c2
        k = u[0] * v[1] - u[1] * v[0]
        p = a + u * (((c2 - a)[0] * v[1] - (c2 - a)[1] * v[0]) / k) if abs(k) > 0.3 * np.hypot(*u) * np.hypot(*v) else (b + c2) / 2
        P.append(p if np.hypot(*(p - b)) < (10 if far else 3) else (b + c2) / 2)
    P.append(E[-1][1])
    if closed and len(P) > 3:
        P[0] = P[-1] = (P[0] + P[-1]) / 2
    return np.array(P)


stood = np.zeros(cls.shape, bool)  # what is up already, a metre wide, so that nothing is put up twice
close = np.zeros(hands.shape, bool)  # the same three metres wide, for what comes by rule
block = hand3 | kerb
DISC = [(i, j) for i in range(-2, 3) for j in range(-2, 3) if i * i + j * j <= 5]


def runs(ok):
    e = np.flatnonzero(np.diff(np.concatenate([[0], ok.astype(np.int8), [0]])))
    return list(zip(e[::2], e[1::2] - 1))


def put(line, kind, h, why, only=None, move=True, least=1.6, rule=True, tight=False):
    """Puts up a fence along a line (E, N), but for the pieces where it cannot stand. `only(points)`: where it is wanted. Gives the last piece."""
    fresh, last = [], None
    for part in getattr(line, "geoms", [line]):
        if part.is_empty or part.geom_type not in ("LineString", "LinearRing") or part.length < least:
            continue
        c = shapely.get_coordinates(part.simplify(0.25))
        c = shifted(c, np.allclose(c[0], c[-1]), rule) if move else c
        if c is None or len(c) < 2 or not np.isfinite(c).all():
            continue
        L = shapely.LineString(c)
        if L.length < least:
            continue
        t, q = dens(L)
        r, s = cell(q)
        ok = ~KEEP[cls[r, s]] & ~house[r, s] & shapely.contains_xy(inner, q)
        if hand3[r // 2, s // 2].mean() > (0.6 if rule else 0.35):  # somebody has fenced this in, and knows where its gates are
            tally[why, "stands already"] = tally.get((why, "stands already"), 0) + L.length
            continue
        ok &= ~(block if rule else hand1)[r // 2, s // 2]
        if rule and ok.any():  # the middle of a path stays free, also where the two run side by side
            pq = shapely.points(q)
            ok &= shapely.distance(pq, ways[way_tree.nearest(pq)]) > 0.8
        near = track_tree.query(L, predicate="dwithin", distance=2)  # no fence in the way of a train
        if len(near):
            ok &= shapely.distance(shapely.points(q)[:, None], tracks[near][None, :]).min(axis=1) > 1.9
        for k in spots.query(L, predicate="dwithin", distance=2):  # room for whoever stands there
            ok &= np.hypot(*(q - shapely.get_coordinates(spots.geometries[k])[0]).T) > 2
        if rule:  # nobody fences a beach against the lake
            ok &= ~by(wet)(q)
        if only is not None:
            ok &= only(q)
        for a, b in runs(close[r // 2, s // 2] if rule and not tight else stood[r, s]):  # a fence may meet another or cross it, but not run beside it
            if t[b] - t[a] > 3:
                ok[a:b + 1] = False
        doors = []
        for k in way_tree.query(L, predicate="intersects"):
            for p in shapely.get_coordinates(shapely.intersection(L, ways[k])):
                doors.append((p, width[k]))
        for k in gate_tree.query(L, predicate="dwithin", distance=1.5):
            doors.append((shapely.get_coordinates(gate_nodes[k])[0], 1.8))
        for p, w in doors:
            ok &= np.hypot(*(q - p).T) > w / 2
        for a, b in runs(ok):
            if t[b] - t[a] < least:
                continue
            if t[b] - t[a] < 6 and hand3[r[a] // 2, s[a] // 2] and hand3[r[b] // 2, s[b] // 2]:  # between two ends of a fence built by hand: that is its gate
                continue
            P = shapely.get_coordinates(substring(L, t[a], t[b]))
            fresh.append(P)
            out.append([KIND[kind], h, seed(part), P])
            where.setdefault((why, kind), []).append(P)
            tally[why, kind] = tally.get((why, kind), 0) + float(t[b] - t[a])
            last = P
            leaf(P, [w for p, w in doors if np.hypot(*(p - P[-1])) < w / 2 + 0.6], kind, h, out[-1][2])
    for P in fresh:
        r, s = cell(dens(shapely.LineString(P))[1])
        for i, j in DISC:
            stood[np.clip(r + i, 0, stood.shape[0] - 1), np.clip(s + j, 0, stood.shape[1] - 1)] = True
        for i in range(-3, 4):
            for j in range(-3, 4):
                if i * i + j * j < 12:
                    close[np.clip(r // 2 + i, 0, close.shape[0] - 1), np.clip(s // 2 + j, 0, close.shape[1] - 1)] = True
    return last


def leaf(P, w, kind, h, tone):
    """A gate that stands open where a path goes through."""
    if not w or max(w) > 3 or kind not in ("iron", "plain", "link", "slats", "boards", "picket") or h > 25:
        return
    u = P[-1] - P[-2]
    u /= max(1e-6, np.hypot(*u))
    for side in (1, -1):
        E = P[-1] + np.array([-u[1], u[0]]) * side * 1.1 + u * 0.12
        r, s = cell(dens(shapely.LineString([P[-1], E]), 0.3)[1][1:])
        if not (ROAD[cls[r, s]] | SIDE[cls[r, s]] | house[r, s]).any():
            out.append([KIND[kind], h, tone, np.array([P[-1], E])])
            return


def edge(g, d=0.0):
    g = g.buffer(d) if d else g
    return shapely.MultiLineString([p.exterior for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > 3])


# ------------------------------------------------------------------------------------------------------------------ of the map --
lei = lambda *v: lambda t: t.get("leisure") in v
use = lambda *v: lambda t: t.get("landuse") in v
schools = Set(lambda t: t.get("amenity") in ("school", "kindergarten") and "building" not in t)
playgrounds, dogs, pools, parks = Set(lei("playground")), Set(lei("dog_park")), Set(lei("swimming_pool")), Set(lei("park"))
churches = Set(lambda t: t.get("amenity") == "place_of_worship" and "building" not in t or t.get("landuse") == "religious")
pitches = Set(lei("pitch"))
lots = Set(lambda t: t.get("amenity") == "parking" and "building" not in t and t.get("parking", "surface") == "surface")
yards, sites, waste = Set(use("industrial", "railway")), Set(use("construction")), Set(use("brownfield", "greenfield"))
plots, fuel, seats = Set(lambda t: t.get("landuse") == "allotments" or t.get("garden:type") == "community"), Set(lambda t: t.get("amenity") == "fuel" and "building" not in t), Set(lei("outdoor_seating"))
graves = Set(use("cemetery"))


def grass(g):
    """Share of soft ground inside an area."""
    x0, y0, x1, y1 = g.bounds
    X, Y = np.meshgrid(np.arange(x0, x1, 2.0), np.arange(y0, y1, 2.0))
    q = np.column_stack([X.ravel(), Y.ravel()])
    q = q[shapely.contains_xy(g, q)]
    return float(SOFT[cls[cell(q)]].mean()) if len(q) else 0.0


def school(g):
    """The yards that the city greened have black iron, the others chain link."""
    return ("plain", 14) if grass(g) > 0.25 else ("link", 18)


def court(t):
    return ("link", 30) if "tennis" in t.get("sport", "") or "pickleball" in t.get("sport", "") else ("link", 24) if "ball" in t.get("sport", "") else ("link", 12)


ORDER = [(graves, lambda g, t: ("stone", 20)), (sites, lambda g, t: ("ply", 23)), (pools, lambda g, t: ("iron", 18)), (dogs, lambda g, t: ("plain", 14)), (playgrounds, lambda g, t: ("plain", 12)), (pitches, lambda g, t: court(t)),
         (plots, lambda g, t: ("picket", 10)), (seats, lambda g, t: ("plain", 10)), (schools, lambda g, t: school(g)), (churches, lambda g, t: ("iron", 12)), (lots, lambda g, t: ("plain", 11)), (waste, lambda g, t: ("link", 18)),
         (yards, lambda g, t: ("link", 21)), (parks, lambda g, t: ("iron", 12))]
houses_at = shapely.STRtree([g for _w, g, _t in bodies])


def guess(L, t):
    """Kind and height of a mapped fence: from its tags, else from what it encloses."""
    b, f, m = t["barrier"], t.get("fence_type", ""), t.get("material", "")
    kind, h = None, None
    if f in ("railing", "metal", "bars", "pole", "wrought_iron") or m in ("metal", "iron", "steel"):
        kind = "iron" if seed(L) < 0.6 else "plain"
    elif f in ("chain_link", "wire", "barbed_wire"):
        kind = "link"
    elif f in ("wood", "split_rail", "wood_plank", "privacy") or m == "wood":
        kind = "pipe" if f == "split_rail" else "boards"
    if b == "guard_rail":
        return "guard", 7
    if b == "jersey_barrier":
        return "stone", 8
    c = shapely.get_coordinates(L)
    if len(c) > 3 and np.hypot(*(c[0] - c[-1])) < 6:  # round something: that says more than what lies around it
        ring = shapely.Polygon(c).buffer(0)
        for s, k in ORDER[2:7]:
            inside = [(g, tt) for _w, g, tt in s.at(ring) if ring.contains(g.centroid)]
            if inside and sum(g.area for g, _t in inside) > 0.35 * ring.area:
                return k(*inside[0])
    for s, k in ORDER:
        for _w, g, tt in s.at(L, 3):
            if L.intersection(g.buffer(3)).length > 0.6 * L.length:
                kk, hh = k(g, tt)
                kind, h = kind or kk, h or hh
                break
        if h:
            break
    if kind is None:
        q = dens(L)[1]
        kind, h = ("link", 21) if by(rails)(q).mean() > 0.4 else ("boards", 18) if by(alleys)(q).mean() > 0.4 and not by(walks)(q).any() else ("iron", 12)
    h = h or {"iron": 12, "plain": 11, "link": 15, "boards": 18, "pipe": 10}.get(kind, 12)
    try:
        v = float(str(t.get("height", "")).split()[0])
        h = int(round(min(3.6, max(0.4, v)) * 10))
    except (ValueError, IndexError):
        pass
    return kind, h


count = 0
# Two of the map that routes cannot cope with, because they know squares of six metres: one hugs the path below the Damen Avenue Bridge, the other closes a parking lot on Cleveland
# through which they get round an alley that runs across the squares.
LEAVE = {1320444241, 1303524504, 1395631226}  # the last one lies across the Lakefront Trail north of North Avenue
mapped = [(q[1], q[3]) for q in osm["lines"] if q[0] not in LEAVE and q[3].get("barrier") in ("fence", "wall", "retaining_wall", "guard_rail", "yes", "jersey_barrier")]
mapped += [(edge(g), t) for _w, g, t in areas if t.get("barrier") in ("fence", "wall", "retaining_wall")]
for L, t in mapped:
    if not play.intersects(L) or t.get("layer", "0") not in ("0",) or t.get("level", "0") != "0" or t.get("indoor") == "yes" or t.get("tunnel") == "yes" or t.get("location") == "underground":
        continue
    b = t["barrier"]
    if b in ("wall", "retaining_wall", "yes"):  # those along the expressways and the water are there already: decks.ts, the quays
        free = lambda q: ~by(drive_ if b == "wall" else fast)(q) & ~by(wet)(q) & ~by(core)(q)
        brick = "brick" in t.get("material", "") or "brick" in t.get("wall", "") or seed(L) < 0.45
        try:
            h = int(round(min(3, max(0.3, float(t["height"]))) * 10))
        except (KeyError, ValueError):
            h = 20 if graves.at(L, 3) else 5 if b == "retaining_wall" else 10 if L.length < 60 else 15
        put(L, "brick" if brick and b != "retaining_wall" else "stone", h, b, only=free, rule=False)
    else:
        k, h = guess(L if L.geom_type == "LineString" else L.geoms[0], t)
        put(L, k, h, b, only=(lambda q: ~by(fast)(q)) if b == "guard_rail" else None, rule=False)
    count += 1
log(f"{count} mapped fences and walls")


# -------------------------------------------------------------------------------------------------------------------- by rule --
walkside, back = by(walks), by(alleys)
for _w, g, _t in sites.list:
    if g.area < 60000:
        put(edge(g, -0.3), "ply" if g.area < 6000 else "link", 23, "construction")
for q in json.loads((Path(__file__).parent / "today.json").read_text())["lots"]:  # where a house is gone since the map was measured
    g = shapely.Polygon([(x, -z) for x, z in q["ring"]]).buffer(0)
    s, k = seed(g), q["kind"]
    if k == "site":  # screened chain link round a house that is being built, boards round anything larger
        put(edge(g, -0.4), "ply" if g.area > 700 else "slats" if s < 0.6 else "link", 23 if g.area > 700 else 18, "building site")
    elif k == "bare" and s < 0.8:
        put(edge(g, -0.4), "link", 18, "empty lot")
    elif k == "green" and s < 0.65:  # a garden beside a house, or grass that somebody mows
        put(edge(g, -0.4), "iron" if s < 0.4 else "link", 13, "empty lot", only=lambda p: walkside(p) | back(p))
    elif k == "paved" and s < 0.78:
        put(edge(g, -0.35), "plain", 11, "parking lot", only=walkside)
for _w, g, _t in pools.list:
    if g.area > 25:
        put(edge(g, 2.5), "iron", 18, "pool")
if pitches.list:
    tennis = shapely.union_all([g.buffer(3.2, join_style="mitre") for _w, g, t in pitches.list if "tennis" in t.get("sport", "")])
    put(edge(tennis), "link", 30, "tennis")
    for _w, g, t in pitches.list:
        if "basketball" in t.get("sport", ""):
            put(edge(g.buffer(2.0, join_style="mitre")), "link", 30, "basketball", only=walkside)
for _w, g, _t in dogs.list:
    put(edge(g, -0.2), "plain", 14, "dog park")
for _w, g, _t in playgrounds.list:
    put(edge(g, 0.4), "plain", 12, "playground")
for _w, g, _t in schools.list:
    k, h = school(g)
    front = lambda q: walkside(q) & (shapely.distance(shapely.points(q), houses_at.geometries[houses_at.nearest(shapely.points(q))]) < 14)
    put(edge(g, -0.4), k, h, "school", only=lambda q: ~front(q))
    if seed(g) < 0.6:  # a low one before the building
        put(edge(g, -0.4), "plain", 11, "school front", only=lambda q: front(q) & SOFT[cls[cell(q)]])
for _w, g, _t in plots.list:
    if g.area > 60:
        put(edge(g, 0.3), "picket" if seed(g) < 0.3 else "link", 12, "garden plots")
for _w, g, _t in seats.list:
    put(edge(g, -0.1), "plain", 10, "outdoor seating")
for _w, g, t in parks.list:
    if g.area < 16000:
        put(edge(g, -0.4), "iron", 12, "park", only=walkside)
for _w, g, _t in churches.list:
    if seed(g) < 0.7:
        put(edge(g, -0.4), "iron", 12, "church", only=lambda q: walkside(q) & SOFT[cls[cell(q)]])
for _w, g, _t in fuel.list:
    put(edge(g, -0.4), "boards" if seed(g) < 0.4 else "brick", 18, "gas station", only=lambda q: ~walkside(q))
for _w, g, t in lots.list:
    s = seed(g)
    if g.area > 120 and s < 0.78:
        put(edge(g, -0.35), "plain" if s < 0.5 else "iron" if s < 0.66 else "link" if s < 0.73 else "pipe", 11 if s < 0.66 else 12 if s < 0.73 else 9, "parking lot", only=walkside)
for _w, g, _t in waste.list:
    if g.area < 60000:
        put(edge(g, -0.4), "link", 18, "empty lot", only=lambda q: ~HARD[cls[cell(q)]] | walkside(q))
for _w, g, t in yards.list:
    if t.get("landuse") == "industrial":
        put(edge(g, -0.4), "slats" if seed(g) < 0.35 else "link", 21, "industry", only=lambda q: (walkside(q) | back(q)) & (HARD | SOFT)[cls[cell(q)]])
    else:
        put(edge(g, -0.3), "link", 18, "railroad", only=lambda q: ~by(fast)(q) & ~by(core)(q))


# Along the alleys nearly every yard is closed: by a garage, or by a fence with a gate beside it. One for each house, whose number decides what it is made of.
homes = [g for _w, g, _t in bodies if g.area > 55]
home_tree = shapely.STRtree(homes)
for L in [q[1] for q in osm["lines"] if q[3].get("service") == "alley" and play.intersects(q[1]) and q[1].length > 12]:
    c, q = dens(L, 0.5)
    u = np.gradient(q, axis=0)
    u /= np.maximum(1e-6, np.hypot(*u.T))[:, None]
    for side in (1, -1):
        n = np.column_stack([-u[:, 1], u[:, 0]]) * side
        D = np.arange(1.5, 8.0, 0.25)
        G = np.array([cls[cell(q + n * d)] for d in np.arange(1.5, 12.0, 0.25)])
        B = np.array([house[cell(q + n * d)] for d in np.arange(1.5, 12.0, 0.25)])
        soft = SOFT[G] & ~B
        at = np.where((soft | B).any(0), (soft | B).argmax(0), 0)  # the first step off the paving
        i = np.arange(len(q))
        ok = (at < len(D)) & (at > 0) & soft[at, i] & soft[np.minimum(at + 2, 41), i] & soft[np.minimum(at + 6, 41), i] & soft[np.minimum(at + 11, 41), i] & soft[np.minimum(at + 16, 41), i]  # and no garage door right behind it, nor a strip too narrow to be a yard
        d = D[np.minimum(at, len(D) - 1)] + 0.3
        p = q + n * d[:, None]
        ok &= ~kerb[tuple(v // 2 for v in cell(p))]
        lot = home_tree.nearest(shapely.points(q + n * (d + 7)[:, None]))
        cuts = np.flatnonzero((np.diff(ok.astype(int)) != 0) | (np.abs(np.diff(d)) > 0.8) | (np.diff(lot) != 0)) + 1
        for a, b in zip(np.concatenate([[0], cuts]), np.concatenate([cuts, [len(q)]])):
            P = p[a:min(b + 1, len(q))] if b < len(q) and ok[b - 1] and abs(d[min(b, len(q) - 1)] - d[b - 1]) < 0.8 else p[a:b]
            if not ok[a:b].all() or len(P) < 4:
                continue
            g, s = homes[lot[a]], seed(homes[lot[a]])
            long = shapely.LineString(P).length
            if long < 1.6 or s * 997 % 1 > (0.9 if g.area < 260 else 0.66):
                continue
            kind, h = ("boards", 18) if s < 0.52 else ("planks", 18) if s < 0.64 else ("link", 15) if s < 0.80 else ("iron", 16) if s < 0.93 else ("slats", 18)
            line = shapely.LineString(P).simplify(0.3)
            if long > 2.8:
                last = put(substring(line, 0, line.length - 1.5), kind, h, "alley", move=False, least=1.0, tight=True)
                if last is not None:
                    leaf(last, [1.5], kind, h, s)
            elif long > 1.6:
                leaf(shapely.get_coordinates(substring(line, 0, 0.3)) - (P[1] - P[0]) * 0.1, [1.5], kind, h, s)

# ----------------------------------------------------------------------------------------------- nobody gets locked in or kept out --
def lay(P, m, v=True):
    r, s = cell(dens(shapely.LineString(P), 0.2)[1])
    m[r, s] = v


def rooms(m):
    """Ground that hangs together for somebody a metre wide: a number for every cell."""
    free = ~m
    free[:-1, :-1] &= free[1:, :-1] & free[:-1, 1:] & free[1:, 1:]
    return ndimage.label(free)[0]


solid = house | WATER[cls] | (cls == K.NONE)
opened = 0
turn, open_ = 0, None
while turn < 10:  # up to five times without what is built by hand, then with it: a fence must not stand before the gate of another one either
    if turn >= 5 and open_ is None:
        solid = solid | hands.repeat(2, 0).repeat(2, 1)
        before = rooms(solid)
        open_ = before == int(np.bincount(before.ravel())[1:].argmax()) + 1
        del before
    m = solid.copy()
    for _k, h, _t, P in out:
        if h >= 6:
            lay(P, m)
    lab = rooms(m)
    size = np.bincount(lab.ravel())
    size[0] = 0
    main = int(size.argmax())
    todo = {}
    for f, (_k, h, _t, P) in enumerate(out):
        L = shapely.LineString(P)
        if h < 6 or L.length < 2.4:
            continue
        t, q = dens(L)
        n = np.gradient(q, axis=0)
        n = np.column_stack([-n[:, 1], n[:, 0]]) / np.maximum(1e-6, np.hypot(*n.T))[:, None]
        a, b = (lab[cell(q + n * d + [-0.25, 0.25])] for d in (1.1, -1.1))
        for u, v, w in ((a, b, -1.1), (b, a, 1.1)):  # w: which side is the closed one
            for i in np.flatnonzero((u == main) & (v != main) & (v > 0) & (size[v] >= (40 if turn < 5 else 16))):
                if 1.0 < t[i] < L.length - 1.0:
                    r, s = cell(q[i])
                    if turn >= 5 and not open_[cell(q[i] + n[i] * w + [-0.25, 0.25])][0]:  # closed by hand, on purpose
                        continue
                    cost = (0 if walks[r[0] // 2, s[0] // 2] else 5) + abs(t[i] / L.length - 0.5)
                    if v[i] not in todo or cost < todo[v[i]][0]:
                        todo[v[i]] = (cost, f, t[i])
    turn = turn + 1 if todo else 5 if turn < 5 else 10
    cut = {}
    for _c, f, at in todo.values():
        cut.setdefault(f, []).append(at)
    for f in sorted(cut, reverse=True):
        k, h, tone, P = out.pop(f)
        L, a = shapely.LineString(P), 0.0
        for at in [*sorted(cut[f]), None]:
            e = L.length if at is None else max(a, at - 0.95)
            if e - a > 0.4:
                out.append([k, h, tone, shapely.get_coordinates(substring(L, a, e))])
            if at is not None:
                a, opened = min(L.length, at + 0.95), opened + 1
log(f"{opened} gates opened in fences that had closed a place, {len(todo)} places left closed")
more = 0  # iron along a park has a gate every seventy metres at least, so that nobody walks around half of it
for f in range(len(out) - 1, -1, -1):
    k, h, tone, P = out[f]
    L = shapely.LineString(P)
    if k not in (KIND["iron"], KIND["plain"], KIND["picket"]) or L.length < 90:
        continue
    out.pop(f)
    n = int(np.ceil(L.length / 70))
    a = 0.0
    for i in range(1, n + 1):
        e = L.length if i == n else L.length * i / n - 0.95
        out.append([k, h, tone, shapely.get_coordinates(substring(L, a, e))])
        if i < n:
            leaf(out[-1][3], [1.9], "iron" if k == KIND["iron"] else "plain", h, tone)
            a, more = e + 1.9, more + 1
log(f"{more} gates in long ones")

# --------------------------------------------------------------------------------------------------------------------- the file --
out.sort(key=lambda f: (round(-f[3][0][1] / 256), f[3][0][0]))
C = [np.round(P * [8, -8]).astype(np.int32) for *_f, P in out]
C = [c[np.concatenate([[True], (np.diff(c, axis=0) != 0).any(1)])] for c in C]
ok = [i for i, c in enumerate(C) if len(c) > 1 and np.abs(c).max() < 32767]
made = np.flatnonzero((hands[::2, ::2] | hands[1::2, ::2] | hands[::2, 1::2] | hands[1::2, 1::2]).ravel())  # so that the houses, whose fences are made in the browser, keep out as well
b = pack(dict(hc=np.diff(made, prepend=0).astype(np.uint32), fk=np.array([out[i][0] for i in ok], np.uint8), fh=np.array([out[i][1] for i in ok], np.uint8), ft=np.array([int(out[i][2] * 255) for i in ok], np.uint8),
              fo=np.cumsum([0] + [len(C[i]) for i in ok]).astype(np.uint32), fxy=np.vstack([C[i] for i in ok]).astype(np.int16).ravel()), {"x0": X0, "z0": Z0, "w": NX * S // 2})
(DATA / "fences.bin").write_bytes(b)
for k, v in sorted(tally.items()):
    log(f"  {k[0]:16s} {k[1]:15s} {v / 1000:6.2f} km")
log(f"fences.bin: {len(ok)} pieces, {sum(shapely.LineString(out[i][3]).length for i in ok) / 1000:.1f} km, {len(b)} bytes")

if "--spots" in sys.argv:  # the longest ones of each sort, and where to stand to see them
    for k, l in sorted(where.items()):
        for P in sorted(l, key=lambda P: -shapely.LineString(P).length)[2:20:6]:
            e = int(np.argmax(np.hypot(*np.diff(P, axis=0).T)))
            m, u = (P[e] + P[e + 1]) / 2, P[e + 1] - P[e]
            n = np.array([-u[1], u[0]]) / max(1e-6, np.hypot(*u))
            f = lambda d: (~house[cell(m + n * np.linspace(0.5, 9, 18)[:, None] * d)]).mean() + SIDE[cls[cell(m + n * np.linspace(0.5, 9, 18)[:, None] * d)]].mean()
            n = n if f(1) >= f(-1) else -n
            v = m + n * 5 - u / max(1e-6, np.hypot(*u)) * 5
            d = m - v
            print(k, f"free:{v[0]:.0f},{-v[1]:.0f},1.7,{np.arctan2(-d[0], d[1]):.2f},-0.08")

LOOK = sys.argv[sys.argv.index("--look") + 1:] if "--look" in sys.argv else []
for i in range(0, len([a for a in LOOK if not a.startswith("--")]) // 4 * 4, 4):
    pic, x, z, r = LOOK[i], *map(float, LOOK[i + 1:i + 4])
    j0, i0, n = int((z - r - Z0) * 2), int((x - r - X0) * 2), int(r * 4)
    base = np.full((n, n, 3), 225, np.uint8)
    for m, c in ((SOFT, (190, 215, 165)), (SIDE, (205, 200, 190)), (among("STREET", "HIGHWAY"), (120, 120, 130)), (among("ALLEY", "SERVICE"), (165, 160, 155)), (among("PARKING", "LOT_PAINT"), (150, 150, 165)), (WAY, (225, 205, 150)), (WATER, (120, 170, 200)), (among("BALLAST", "TIES"), (150, 120, 100)), (among("PLAYGROUND", "COURT", "PITCH"), (220, 170, 120))):
        base[m[cls[j0:j0 + n, i0:i0 + n]]] = c
    base[house[j0:j0 + n, i0:i0 + n]] = (150, 95, 85)
    hh = hands[j0 // 2:j0 // 2 + n // 2, i0 // 2:i0 // 2 + n // 2].repeat(2, 0).repeat(2, 1)
    base[:hh.shape[0], :hh.shape[1]][hh] = (235, 120, 235)
    q = max(1, round(1400 / n))
    im = Image.fromarray(base).resize((n * q, n * q), 0)
    d = ImageDraw.Draw(im)
    col = ["#000", "#224", "#06c", "#0aa", "#850", "#b70", "#a22", "#fff", "#f80", "#c00", "#555", "#0a0", "#808"]
    for k, h, _t, P in out:
        d.line([((a - X0) * 2 * q - i0 * q, (-e - Z0) * 2 * q - j0 * q) for a, e in P], fill=col[k], width=max(2, q))
    im.save(pic)
