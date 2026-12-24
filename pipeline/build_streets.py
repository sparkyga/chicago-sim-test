"""Street network for moving traffic and sidewalk network for people on foot.

Reads osm.pkl, roads.pkl, props.pkl, decks.pkl, buildings2.pkl, dem.npy and
ground/*.npz from data/work and writes public/data/streets.bin. It changes
nothing else, so it can be run by itself after build_curbs.py.

Traffic: network.py cuts the mapped centre lines at junctions into links and
says who stops where. Each driving direction of a link has tracks: lateral
distances from the centre line that follow the painted lanes and keep clear
of parked cars. Movements join the end
of one track to the start of another across a junction. The client draws them
with the same rule as `curve`, so the check here, that a car on it stays on the
pavement, holds there too. Dead ends are left out: a car can drive for ever.

People: mapped sidewalks, crossings and park paths, moved aside for trees and
street furniture.

Usage: build_streets.py [--debug x,z,r out.png ...]
"""
import math
import pickle
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import cv2
import network as net
import networkx as nx
import numpy as np
import shapely
from binfmt import pack
from common import CHUNK, CX0, CY1, NCX, NCY, OUT, WORK, Grid, content_polygon, log, play_polygon
from network import (DRIVE, FAST, FREE, MAIN, MERGE, MINOR, RAMP, SIDE, SIGNAL, STOPS, G, arriving, at, begin, ctrl, deg, ease, find, heading, inner, kind_at,
                     length, link_tree, links, normals, offset, tip_node, wrap)

T0 = time.time()
play = play_polygon()
driven = [L for L in links if L["cars"]]  # where cars go: the paint and the signs reach farther out
load = lambda n: pickle.loads((WORK / n).read_bytes())  # noqa: E731
osm, props = net.osm, load("props.pkl")

# Movements and walks, numbered as in the client.
STRAIGHT, LEFT, RIGHT = range(3)
WALK, CROSS, CROSS_LIT = range(3)
MPH = {FAST: 54, RAMP: 30, MAIN: 28, MINOR: 25, DRIVE: 22, SIDE: 18}
# CTA routes that run along these streets.
BUS = {"North Clark Street": 22, "North Broadway": 36, "North Halsted Street": 8, "North Ashland Avenue": 9, "North Western Avenue": 49, "West Belmont Avenue": 77,
       "West Diversey Parkway": 76, "West Diversey Avenue": 76, "West Fullerton Avenue": 74, "West Fullerton Parkway": 74, "West North Avenue": 72, "North Damen Avenue": 50,
       "West Irving Park Road": 80, "West Addison Street": 152, "West Division Street": 70, "West Armitage Avenue": 73, "North Milwaukee Avenue": 56,
       "North Lincoln Avenue": 11, "North Sheridan Road": 151, "North Stockton Drive": 151, "North Lake Shore Drive": 151, "North LaSalle Drive": 156, "North LaSalle Street": 156}
CAR_HW, BUS_HW = 0.93, 1.28  # half widths
DSTEP = 4.0  # spacing of heights along links with a bridge


# --------------------------------------------------------- ground and decks --
RAS = np.zeros((NCY * 512, NCX * 512), np.uint8)  # surface class at 0.5 m
for q in (WORK / "ground").glob("*.npz"):
    i, j = map(int, q.stem.split("_"))
    RAS[j * 512: j * 512 + 512, i * 512: i * 512 + 512] = np.load(q)["ras"]
ROAD = np.zeros(256, bool)
ROAD[[K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN]] = True
DECKS = [d for d in load("decks.pkl")["decks"] if d["kind"] in ("road", "motorway")]
deck_poly = shapely.union_all([shapely.union_all(shapely.polygons(d["tri"][ROAD[d["k"]]]), grid_size=0.02) for d in DECKS]).buffer(0.05)
shapely.prepare(deck_poly)
deck_tri, deck_z = (np.concatenate([d[k] for d in DECKS]) for k in ("tri", "z"))
deck_tree = shapely.STRtree(shapely.polygons(deck_tri))
_x, _y, _r = np.load(WORK / "dem_meta.npy")
dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), _x, _y, _r)


def cells(x, y):
    return np.clip(((CY1 - np.asarray(y)) * 2).astype(int), 0, NCY * 512 - 1), np.clip(((np.asarray(x) - CX0) * 2).astype(int), 0, NCX * 512 - 1)


def on_road(p):
    """Is each point on street pavement, on the ground or on a bridge?"""
    p = np.asarray(p)
    ok = ROAD[RAS[cells(p[..., 0], p[..., 1])]]
    if not ok.all():
        bad = ~ok
        ok[bad] = shapely.contains_xy(deck_poly, p[..., 0][bad], p[..., 1][bad])
    return ok


# ----------------------------------------------------------- heights, plates --
# Links with a bridge carry its height. The terrain has holes next to some
# bridges and where a path dives under a road; the client covers those with a
# plate of pavement. Streets that climb over a railway bank stay without cars.
def deck_at(p):
    """Height of a bridge at a point, or None."""
    for j in deck_tree.query(shapely.Point(p), predicate="intersects"):
        (ax, ay), (bx, by), (cx, cy) = deck_tri[j]
        d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        u, v = ((by - cy) * (p[0] - cx) + (cx - bx) * (p[1] - cy)) / d, ((cy - ay) * (p[0] - cx) + (ax - cx) * (p[1] - cy)) / d
        return float(deck_z[j] @ (u, v, 1 - u - v))
    return None


def onto_bridge(L, e):
    """Does a street that is not mapped as a bridge end on one, coming from about its height?"""
    c, s = (L["c"], L["s"]) if e == 0 else (L["c"][::-1], L["len"] - L["s"][::-1])
    h = deck_at(c[0])
    if h is None or float(dem.bilinear(*c[0])) > h - 1.5:
        return False
    far = at(c, s, np.array([min(L["len"], 26)]))[0]
    return abs(float(dem.bilinear(*far)) - h) < 1.6


level = {}


def surface(L, side):
    """Heights every metre along a line beside the middle of a link: the bridge where there is one, else the ground."""
    t = np.linspace(0, L["len"], max(2, int(math.ceil(L["len"])) + 1))
    off, span = np.zeros(len(t)), np.zeros(len(t), bool)
    for q in L["spans"]:
        off[(t >= q["s0"]) & (t <= q["s1"])] = side and q["mid"] + side * q["half"]
        if q["r"]["bridge"]:
            span |= (t > q["s0"] - 12) & (t < q["s1"] + 12)
    span |= (t < 12) & onto_bridge(L, 0) | (t > L["len"] - 12) & onto_bridge(L, 1)
    p = at(L["c"], L["s"], t) + at(L["n"], L["s"], t) * off[:, None]
    z = np.array(dem.bilinear(p[:, 0], p[:, 1]), float)
    if span.any():
        cand = defaultdict(list)
        for k, j in zip(*deck_tree.query(shapely.points(p), predicate="within")):
            (ax, ay), (bx, by), (cx, cy) = deck_tri[j]
            d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
            u = ((by - cy) * (p[k, 0] - cx) + (cx - bx) * (p[k, 1] - cy)) / d
            v = ((cy - ay) * (p[k, 0] - cx) + (ax - cx) * (p[k, 1] - cy)) / d
            cand[k].append(float(deck_z[j] @ (u, v, 1 - u - v)))
        last = z[0]
        for k in range(len(t)):
            if span[k] and cand[k]:
                z[k] = min(cand[k], key=lambda h: abs(h - last))
            elif span[k] and last - z[k] > 0.4:
                continue  # beside the end of a bridge: the level to look for is still that of the road
            last = z[k]
    for n, k in ((L["a"], 0), (L["b"], -1)):
        z[k] = max(z[k], level.get(n, -9))
    return t, z, span


# Corners that lie at the bottom of such a hole: the level of the streets that meet there, some metres back on both sides.
seen_from, found = defaultdict(list), {}
for L in driven:
    t, z, span = surface(L, 0)
    for n, q in ((L["a"], z), (L["b"], z[::-1])):
        q = q[:41]
        k = int(np.argmax(q > q.max() - 0.1))
        seen_from[n].append((float(q[k]), k, float(q[0]), float(np.abs(np.diff(q)).max(initial=0))))
for n, arms_ in seen_from.items():
    up = [q for q in arms_ if q[1] or q[3] < 0.2]  # one that only goes down from here lies in the hole, too
    if len(up) > 1 and min(q[0] for q in up) - max(q[2] for q in arms_) > 0.3 and max(q[3] for q in up) > 0.35:
        up = [q for q in up if q[0] > max(up)[0] - 1.2]
        found[n] = sum(q[0] / max(1, q[1]) for q in up) / sum(1 / max(1, q[1]) for q in up)
near_bridge = {n for L in driven if any(q["r"]["bridge"] for q in L["spans"]) for n in (L["a"], L["b"])}
for _turn in range(3):  # not between two railway banks, only by the water
    near_bridge |= {n for L in driven if L["len"] < 45 and L["a"] in found and L["b"] in found and {L["a"], L["b"]} & near_bridge for n in (L["a"], L["b"])}
level.update({n: h for n, h in found.items() if n in near_bridge})
log("corners in holes", {n: round(h, 1) for n, h in level.items()})


def closed(z, w):
    """The same heights with every dip narrower than w filled."""
    pad = np.pad(z, w, mode="edge")
    up = np.array([pad[k: k + w + 1].max() for k in range(len(pad) - w)])
    return np.array([up[k: k + w + 1].min() for k in range(len(up) - w)])[: len(z)]


plates, steep, left = [], [], []
for L in driven:
    t, z, span = surface(L, 0)
    L["z"], L["steep"], out = None, False, z
    if len(z) > 8 and (span.any() or np.abs(np.diff(z)).max() > 0.3):
        w = 96 if L["k"] == FAST else 44
        rows = [z] + [surface(L, k)[1] for k in (-0.8, -0.4, 0.4, 0.8)]
        full = [closed(q, w) for q in rows]
        depth, rough = np.array([f - q for f, q in zip(full, rows)]), np.array([np.abs(np.gradient(q)) for q in rows])
        deep = depth.max(0)
        out, k = full[0].copy() if span.any() else z.copy(), 0
        while k < len(z):
            if deep[k] > 0.25:
                e = k
                while e + 1 < len(z) and deep[e + 1: e + 6].max() > 0.25:  # one plate over neighbours
                    e += 1
                if ((depth[:, k: e + 1].max(1) > 0.55) & (rough[:, max(0, k - 1): e + 2].max(1) > 0.35)).any():
                    a, b = max(0, k - 2), min(len(z) - 1, e + 2)
                    wide = np.array([q[:len(z)] for q in rows])
                    while a > 0 and k - a < 9 and np.abs(np.diff(z[max(0, a - 2): a + 1])).max() > 0.2:  # to where the road is even again
                        a -= 1
                    while b < len(z) - 1 and b - e < 9 and np.abs(np.diff(z[b: b + 3])).max() > 0.2:
                        b += 1
                    even = [L[n] in level or (np.maximum(np.abs(wide[:, q] - z[q]) - 0.2, np.abs(wide[:, q] - wide[:, r])) < 0.3).sum() > 2 for n, q, r in (("a", a, a + 1), ("b", b, b - 1))]
                    line = np.interp(t[a: b + 1], [t[a], t[b]], [z[a], z[b]])
                    where = (L["name"], [round(float(v)) for v in at(L["c"], L["s"], np.array([t[(a + b) // 2]]))[0]], b - a)
                    if all(even) and (wide[:, a: b + 1] - line).max() < 0.6:  # nothing sticks out of it
                        out[a: b + 1] = line
                        plates.append((L, float(t[a]), float(t[b]), float(z[a]), float(z[b])))
                    else:
                        left.append((*where, even, round(float((wide[:, a: b + 1] - line).max()), 1)))
                k = e
            k += 1
        u = np.linspace(0, L["len"], max(2, int(math.ceil(L["len"] / DSTEP)) + 1))
        if span.any() or any(p[0] is L for p in plates):
            L["z"] = np.interp(u, t, out)
        before, slope = (np.abs(np.diff(np.interp(u, t, q))) / np.diff(u) for q in (z, out))
        if before.max() > 0.3 and slope.max() > 0.2:
            L["steep"] = True
            steep.append((L["name"], round(float(slope.max()), 2), [round(float(v)) for v in at(L["c"], L["s"], np.array([L["len"] * slope.argmax() / len(slope)]))[0]]))
plates = [p for p in plates if not p[0]["steep"]]
# Bridges have a railing or a parapet wherever the ground beside them is lower. Where a bridge ends at one of the holes, it
# stands across the road: write_chunks.py leaves those edges open.
across = defaultdict(list)
for d in DECKS:
    e = d["edge"]
    for k in np.nonzero(d["drop"] > 0.45)[0]:
        a, b, h = e[k, :2], e[k, 3:5], (e[k, 2] + e[k, 5]) / 2
        g = shapely.LineString([a, b])
        for w in link_tree.query(g, predicate="dwithin", distance=14):
            L = links[w]
            if not L["cars"] or L["z"] is None or L["steep"] or not L["body"].buffer(-0.4).intersects(g):
                continue
            u = L["line"].project(g.centroid)
            if abs(float(np.interp(u, np.linspace(0, L["len"], len(L["z"])), L["z"])) - h) < 0.9 and abs(math.sin(math.atan2(*(b - a)[::-1]) - heading(L["c"], L["s"], u))) > 0.35:
                across[d["id"], len(e)].append(int(k))
                break
(WORK / "streets_open.pkl").write_bytes(pickle.dumps(dict(across)))
log("railings across a road", {i: len(k) for (i, _), k in across.items()})
log("holes without an even end, left alone", left)
log("plates over holes", [(p[0]["name"], [round(float(v)) for v in at(p[0]["c"], p[0]["s"], np.array([(p[1] + p[2]) / 2]))[0]], round(p[2] - p[1])) for p in plates])
log("too steep to drive", steep)

# ------------------------------------------------------------------- tracks --
cars = props["cars"]
car_kind = np.array([0 if int(v) * 7 % 10 < 5 else 1 if int(v) * 7 % 10 < 9 else 2 for v in cars[:, 3]])
CAR_HL = [2.3, 2.32, 2.5]
car_tree = shapely.STRtree(shapely.points(cars[:, :2]))
OFFS = np.arange(-15, 15.01, 0.25)


def room(L):
    """Which lateral offsets are free, every metre along a link: kerbs, planted medians and parked cars."""
    t = np.linspace(0, L["len"], max(2, int(math.ceil(L["len"])) + 1))
    p, n = at(L["c"], L["s"], t), at(L["n"], L["s"], t)
    ok = on_road(p[:, None, :] + n[:, None, :] * OFFS[None, :, None])
    for k in car_tree.query(L["line"], predicate="dwithin", distance=max(q["half"] + abs(q["mid"]) for q in L["spans"]) + 1):
        x, y, a, _v = cars[k]
        l, w, ca, sa = CAR_HL[car_kind[k]], (0.91, 0.91, 0.97)[car_kind[k]], math.cos(a), math.sin(a)
        c = np.array([[l, w], [l, -w], [-l, -w], [-l, w]]) @ np.array([[ca, sa], [-sa, ca]]) + (x, y)
        u = shapely.line_locate_point(L["line"], shapely.points(c))
        i0, i1 = np.searchsorted(t, u.min() - 0.6), np.searchsorted(t, u.max() + 0.6)
        if i1 <= i0 or u.max() < 0.01:
            continue
        m = min(len(t) - 1, (i0 + i1) // 2)
        off = (c - p[m]) @ (n[m] / np.hypot(*n[m]))
        ok[i0: i1 + 1, np.searchsorted(OFFS, off.min() - 0.12): np.searchsorted(OFFS, off.max() + 0.12)] = False
    return t, ok


def strip(ok, d):
    """Limits of the free strip that holds offset d, for each metre."""
    lo, hi = np.ones(len(d)), -np.ones(len(d))
    for i, q in enumerate(np.clip(np.round((d - OFFS[0]) / 0.25).astype(int), 0, len(OFFS) - 1)):
        row = ok[i]
        free = np.nonzero(row)[0]
        if not len(free):
            continue
        q = q if row[q] else free[np.abs(free - q).argmin()]
        bad = np.nonzero(~row)[0]
        a, b = bad[bad < q], bad[bad > q]
        lo[i] = OFFS[a[-1]] + 0.13 if len(a) else OFFS[0]
        hi[i] = OFFS[b[0]] - 0.13 if len(b) else OFFS[-1]
    return lo, hi


def fit(L, t, ok, vals, hw, side=0, gap=0.28):
    """Move the offset of each span as little as possible so that a body of half width hw stays in the free strip.
    With `side`, it must also stay on its half of the road. None when there is no room."""
    vals = list(vals)
    run = (t >= min(begin[L["i"], 0]) - 0.5) & (t <= L["len"] - min(begin[L["i"], 1]) + 0.5)
    for turn in range(4):
        line = ease(L, vals)
        d = offset(line, t)
        lo, hi = strip(ok, d)
        g = gap if turn < 3 else 0.12
        lo, hi = lo + hw + g, hi - hw - g
        if not (run & ((d < lo - 0.02) | (d > hi + 0.02))).any():
            return line
        for k, q in enumerate(L["spans"]):
            m = run & (t >= q["s0"] - 6) & (t <= q["s1"] + 6)
            if not m.any():
                continue
            a, b = lo[m].max(), hi[m].min()
            if a > b + 0.05:
                return None
            vals[k] = min(max(vals[k], a), b) if a <= b else (a + b) / 2
            if side and (vals[k] - q["mid"]) * side < 1.02 + hw - CAR_HW:
                return None
    return None


tracks, of, lost = [], defaultdict(list), Counter()  # of: (link, direction) -> its tracks


def add(L, d, kind, base, line, **more):
    tr = dict(n=len(tracks), L=L, d=d, kind=kind, base=base, line=line, on=True, bus=False, lane=False, **{k: v for k, v in more.items() if k not in ("bus", "lane")})
    tr.update(more)
    of[L["i"], d].append(tr)
    tracks.append(tr)


for L in driven:
    if inner(L) or L["steep"] or L["len"] - max(begin[L["i"], 0]) - max(begin[L["i"], 1]) < 5:
        continue
    t, ok = room(L)
    spans, n = L["spans"], len(L["spans"])
    size = [q["s1"] - q["s0"] for q in spans]
    big = [k for k in range(n) if size[k] > 12] or list(range(n))
    one, quick = any(q["r"]["oneway"] for q in spans), L["k"] in (FAST, RAMP)
    middle = lambda line: [offset(line, (q["s0"] + q["s1"]) / 2) for q in spans]  # noqa: E731
    for d in (0, 1):
        if not L["go"][d]:
            continue
        rs = -1 if d == 0 else 1  # which way is right, in offsets that count to the left of a to b
        P = [net.lanes(q, d) for q in spans]  # lanes that go on, left and right turn lane, bicycles
        N = min(len(P[k][0]) for k in big)
        N = N if quick else min(N, 2)
        ref = min(big, key=lambda k: (len(P[k][0]), -size[k]))
        got = []
        for j in range(N):
            vals = [None] * n
            for step in (range(ref, n), range(ref, -1, -1)):  # follow the lane out from the span with the fewest
                last = P[ref][0][j]
                for k in step:
                    c = P[k][0]
                    last = vals[k] = c[min(j, len(c) - 1)] if not (one or quick) or len(c) == N else min(c, key=lambda q: abs(q - last))
            vals = [q["mid"] + rs * v for q, v in zip(spans, vals)]
            if one and not quick and N == 1:  # one lane between two rows of parked cars: the middle of what is free
                for k, q in enumerate(spans):
                    m = (t > max(q["s0"], begin[L["i"], 0][0])) & (t < min(q["s1"], L["len"] - begin[L["i"], 1][0]))
                    if m.any():
                        lo, hi = strip(ok[m], np.full(m.sum(), vals[k]))
                        if hi.min() > lo.max():
                            vals[k] += max(-1.3, min(1.3, (lo.max() + hi.min()) / 2 - vals[k]))
            line = ease(L, vals) if quick else fit(L, t, ok, vals, CAR_HW, 0 if one else rs)
            if line:
                got.append(line)
            else:
                lost[L["k"], j] += L["len"]
        if not got:
            continue
        for j, line in enumerate(got):
            wide = j == len(got) - 1 and L["k"] in (MAIN, MINOR) and fit(L, t, ok, middle(line), BUS_HW, 0 if one else rs, 0.16)
            add(L, d, "T", j, line, bus=bool(wide))
        if quick:
            continue
        way = range(n - 1, -1, -1) if d == 0 else range(n)  # from the junction back
        z = way[0]
        if L["k"] in (MAIN, MINOR) and L["len"] > 34:
            for kind, k0, near in (("L", 1, 0), ("R", 2, -1)):
                v, reach = middle(got[near]), 0.0
                for k in way:  # as far back as the turn lane goes
                    if P[k][k0] is None:
                        break
                    v[k] = spans[k]["mid"] + rs * P[k][k0]
                    reach += size[k]
                if not reach and kind == "R" and len(P[z][0]) > len(got) and not one:
                    v[z], reach = spans[z]["mid"] + rs * P[z][0][len(got)], size[z]
                line = fit(L, t, ok, v, CAR_HW) if reach > 13 else None
                if line:
                    add(L, d, kind, 0 if near == 0 else len(got) - 1, line, reach=reach)
        # Bicycles: in the painted lane, or right of the car lane where there is none.
        have = [k for k in range(n) if P[k][3] is not None]
        v, painted_m = middle(got[-1]), sum(size[k] for k in have)
        for k in range(n):
            q = k if k in have else min(have, key=lambda w: abs(w - k)) if have and size[k] < 60 else None
            v[k] = v[k] + rs * 0.95 if q is None else spans[q]["mid"] + rs * P[q][3]
        line = fit(L, t, ok, v, 0.32, gap=0.2)
        if line:
            add(L, d, "B", 0, line, lane=painted_m > 0.5 * L["len"])


def place(tr, t):
    """Points of a track at distances along its link."""
    L = tr["L"]
    return at(L["c"], L["s"], t) + at(L["n"], L["s"], t) * offset(tr["line"], t)[:, None]


for tr in tracks:  # up to the bar where this lane meets it
    L, d = tr["L"], tr["d"]
    q = (L["i"], 1 - d)
    stop = net.stops_at(L, 1 - d, float(offset(tr["line"], L["len"] - begin[q][0] if d == 0 else begin[q][0]))) + (net.STOP_BAR + 0.25 if q in net.bars else 0)
    stop, go = min(stop, L["len"] * 0.45), min(begin[L["i"], d][1], L["len"] * 0.45)
    tr["s"] = (go, L["len"] - stop) if d == 0 else (stop, L["len"] - go)  # its part of the link, from the a end
short = 0
for tr in tracks:  # a turn lane leaves the lane beside it some 50 m before the bar, or where it begins
    if tr["kind"] not in "LR":
        continue
    L, (lo, hi), up = tr["L"], tr["s"], tr["d"] == 0
    base = next(q for q in of[L["i"], tr["d"]] if q["kind"] == "T" and q["base"] == tr["base"])
    back = min(hi - lo, tr["reach"], 52.0)  # from the bar back to where the lane is wide enough
    if tr["kind"] == "L":  # a lane in the middle that both directions use for their left turns: half of it for each
        m = L["len"] / 2
        if any(q["kind"] == "L" and abs(float(offset(q["line"], m)) - float(offset(tr["line"], m))) < 2.2 for q in of[L["i"], 1 - tr["d"]]):
            back = min(back, (hi - m if up else m - lo) - 1.5)
            if back < 9:
                of[L["i"], tr["d"]].remove(tr)
                tr["on"] = None
                short += 1
                continue
    e = hi - back if up else lo + back
    t0 = float(offset(base["line"], e))
    gap, w = abs(float(offset(tr["line"], e)) - t0), min(16.0, 0.5 * back)
    if w < 3 * gap:
        of[L["i"], tr["d"]].remove(tr)
        tr["on"] = None
        short += 1
        continue
    end = e + w if up else e - w
    own = float(offset(tr["line"], end))
    pts = [(e + (end - e) * f, t0 + (own - t0) * (3 * f * f - 2 * f ** 3)) for f in (0, 0.2, 0.4, 0.6, 0.8, 1)]
    if up:
        tr["line"] = [q for q in base["line"] if q[0] < e - 0.05] + pts + [q for q in tr["line"] if q[0] > end + 0.05]
    else:
        tr["line"] = [q for q in tr["line"] if q[0] < end - 0.05] + pts[::-1] + [q for q in base["line"] if q[0] > e + 0.05]
tracks = [q for q in tracks if q["on"] is not None]
log("turn lanes too short to use", short)
log("tracks", len(tracks), dict(Counter(q["kind"] for q in tracks)), "bus", sum(q["bus"] for q in tracks), "bike lanes", sum(q["lane"] for q in tracks), "no room for, by class and lane", {k: round(v) for k, v in sorted(lost.items())}, f"{time.time()-T0:.0f}s")


# ---------------------------------------------------------------- movements --
def curve(p, u, q, v):
    """Path across a junction from point p with heading u to point q with heading v: straight, an arc, straight; or an
    S-bend where the two lines do not cross. src/landmarks/street/net.ts has the same rule."""
    w = q - p
    x = u[0] * v[1] - u[1] * v[0]
    th = math.atan2(x, u[0] * v[0] + u[1] * v[1])
    if abs(th) > 0.2:
        a, b = (w[0] * v[1] - w[1] * v[0]) / x, (u[0] * w[1] - u[1] * w[0]) / x  # to the crossing point, and on from it
        if a > 1.5 and b > 1.5:
            t = math.tan(abs(th) / 2)
            l = min(a, b, 60 * t)
            r, sg = l / t, 1 if th > 0 else -1
            c0, n = p + u * (a - l), np.array([-u[1], u[0]]) * sg
            m = max(4, math.ceil(abs(th) * r))
            f = abs(th) * np.arange(m + 1)[:, None] / m
            return np.vstack([p[None]] * int(a - l > 0.05) + [c0 + n * r + u * r * np.sin(f) - n * r * np.cos(f)] + [q[None]] * int(b - l > 0.05))
    h, m = np.hypot(*w) * 0.38, max(4, math.ceil(np.hypot(*w) / 2))
    t = np.linspace(0, 1, m + 1)[:, None]
    return (1 - t) ** 3 * p + 3 * t * (1 - t) ** 2 * (p + u * h) + 3 * t * t * (1 - t) * (q - v * h) + t ** 3 * q


def footprint(c, hl, hw, axle=1.35):
    """Corners of a vehicle that follows a path, every metre: the rear axle is on it and points along it, as in traffic.ts."""
    c = np.vstack([c[0] - (c[1] - c[0]) / max(np.hypot(*(c[1] - c[0])), 1e-6) * 4, c, c[-1] + (c[-1] - c[-2]) / max(np.hypot(*(c[-1] - c[-2])), 1e-6) * 4])
    s = length(c)
    t = np.arange(4, s[-1] - 4 + 0.01, 1.0) - axle
    d = at(c, s, t + 0.7) - at(c, s, t - 0.7)
    d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]
    n, m = np.stack([-d[:, 1], d[:, 0]], 1), at(c, s, t) + d * axle
    return np.stack([m + d * hl * i + n * hw * j for i in (1, -1) for j in (1, -1)], 1)


across = lambda q, w: float((w["p0"] - q["p1"]) @ (-q["u1"][1], q["u1"][0]))  # noqa: E731  how far left of lane q lane w starts


def connect(f, arms, drop):
    """Every movement across one junction."""
    moves, ways = [], nx.DiGraph()  # inside a junction of several nodes only permitted directions count
    for L, e in arms:
        ways.add_node(tip_node(L, e))
        if inner(L):
            ways.add_edges_from([(L["a"], L["b"])] * L["go"][0] + [(L["b"], L["a"])] * L["go"][1])
    for L, e in arms:
        come = {k: [q for q in of[L["i"], 1 - e] if q["kind"] == k] for k in "TLRB"} if not inner(L) else {}
        T = come.get("T")
        if not T:
            continue
        reach = nx.descendants(ways, tip_node(L, e)) | {tip_node(L, e)}
        turns = []
        for O, x in arms:
            go = {k: [q for q in of[O["i"], x] if q["kind"] == k] for k in "TB"} if not inner(O) and O is not L else {}
            if not go.get("T"):
                continue
            if tip_node(O, x) not in reach:
                drop["not permitted"] += 1
                continue
            u, v = T[0]["u1"], go["T"][0]["u0"]
            turns.append((math.atan2(u[0] * v[1] - u[1] * v[0], float(u @ v)), O, go, kind_at(O, x)))
        inputs = sum(1 for O, x in arms if not inner(O) and of.get((O["i"], 1 - x)))
        same = [q for q in turns if L["name"] and q[1]["name"] == L["name"] and abs(q[0]) < math.radians(62)]
        ahead = min(same or [q for q in turns if abs(q[0]) < math.radians(38)], key=lambda q: abs(q[0]), default=None)
        lk = kind_at(L, e)
        for th, O, go, mk in turns:
            quick = lk in (FAST, RAMP) and mk in (FAST, RAMP)
            out, pairs = go["T"], []
            k = STRAIGHT if ahead and (O is ahead[1] or abs(th) < 0.31 and abs(th - ahead[0]) < 0.3) else LEFT if th > (ahead[0] if ahead else 0) else RIGHT
            if quick:
                k = STRAIGHT if lk == mk == FAST else RIGHT
                if lk == mk == FAST:  # lanes go on; where their number changes, the odd one is on the side of the ramp
                    v, mid = out[0]["u0"], (out[0]["p0"] + out[-1]["p0"]) / 2
                    sides = [(shapely.get_coordinates(R["line"].interpolate(min(40, R["len"]) if x == 0 else max(0, R["len"] - 40)))[0] - mid) @ (-v[1], v[0]) for R, x in arms if kind_at(R, x) == RAMP]
                    k0 = len(out) - len(T) if sides and np.mean(sides) > 0 else 0
                    pairs = [(q, out[a + k0]) for a, q in enumerate(T) if 0 <= a + k0 < len(out)]
                elif len(turns) == 1 and inputs == 1:
                    for q in T:
                        w = min(out, key=lambda w: abs(across(q, w)))
                        if abs(across(q, w)) < 3.3 + 0.03 * np.hypot(*(w["p0"] - q["p1"])):
                            pairs.append((q, w))
                elif lk == FAST:  # leave from the lane on the side where the ramp is
                    left = np.mean([across(q, w) for q in T for w in out]) > 0
                    pairs.append((T[0], out[0]) if left else (T[-1], out[-1]))
                else:  # join the lane on the side the ramp comes from
                    v, mid = out[0]["u0"], (out[0]["p0"] + out[-1]["p0"]) / 2
                    left = np.mean([(q["p1"] - mid) @ (-v[1], v[0]) for q in T]) > 0
                    pairs.append((T[0], out[0]) if left else (T[-1], out[-1]))
            elif abs(th) > math.radians(128):
                drop["too sharp"] += 1
                continue
            elif k == STRAIGHT:
                pairs = list(zip(T, out))
            else:
                pairs = [((come["L"] or T)[0], out[0]) if k == LEFT else ((come["R"] or T)[-1], out[-1])]
            if come["B"] and go["B"] and k != LEFT and not quick:
                pairs.append((come["B"][0], go["B"][0]))
            for q, w in pairs:
                c, bike = curve(q["p1"], q["u1"], w["p0"], w["u0"]), q["kind"] == "B"
                if not quick:
                    seg = np.diff(c, axis=0)
                    turn = np.abs(np.diff(np.unwrap(np.arctan2(seg[:, 1], seg[:, 0]))))
                    ls = np.hypot(*seg.T)
                    if (turn / np.maximum(np.minimum(ls[1:], ls[:-1]), 0.4)).max(initial=0) > 1 / (2.2 if bike else 4.2):
                        drop["too tight"] += 1
                        continue
                    if (~on_road(footprint(c, *((0.8, 0.3, 0.5) if bike else (2.25, 0.9))))).mean() > 0.015:
                        drop["leaves the road"] += 1
                        continue
                moves.append(dict(i=q, o=w, k=k, c=c, same=bool(L["name"]) and L["name"] == O["name"]))
    return moves


def aim(q):
    """Point and heading at both ends of a track, from its part of the link."""
    L, d = q["L"], q["d"]
    for name, arrive in (("p1", True), ("p0", False)):
        x = q["s"][1] if (d == 0) == arrive else q["s"][0]
        c = place(q, np.array([x, min(L["len"], x + 1.5), max(0, x - 1.5)]))
        v = c[1] - c[2] if d == 0 else c[2] - c[1]
        q[name], q["u" + name[1]] = c[0], v / np.hypot(*v)


moves, drop, back = [], Counter(), []
for q in tracks:
    aim(q)
# An exit begins where one can get to it in one bend to the right. Closer to the fast road the way there would first swing to the left,
# across the lane beside it.
later = []
for f, arms in G.items():
    come = [q for L, e in arms if L["k"] == FAST for q in of[L["i"], 1 - e] if q["kind"] == "T"]
    on = [q for L, e in arms if L["k"] == FAST for q in of[L["i"], e] if q["kind"] == "T"]
    for L, e in arms if come and on else ():
        for q in of[L["i"], e] if L["k"] == RAMP else ():
            u, (lo, hi) = min(come, key=lambda w: np.hypot(*(w["p1"] - q["p0"])))["u1"], q["s"]
            left = np.array([-u[1], u[0]])
            last = min((w for w in come if w["u1"] @ u > 0.7), key=lambda w: w["p1"] @ left)  # the lane it leaves from
            if u @ q["u0"] < 0.7 or q["u0"] @ left > 0:  # exits on the right only
                continue
            t = np.arange(0, min(90.0, (hi - lo) * 0.6), 1.0)
            c = place(q, lo + t if q["d"] == 0 else hi - t)
            v = np.gradient(c, axis=0)
            v /= np.hypot(*v.T)[:, None]
            half = np.tan(np.arctan2(-(v @ left), v @ u) / 2)
            fine = -((c - last["p1"]) @ left) >= 0.55 * ((c - last["p1"]) @ u) * half
            if len(t) > 2 and not fine[0] and fine.any():
                extra = float(t[np.argmax(fine)])
                q["s"] = (lo + extra, hi) if q["d"] == 0 else (lo, hi - extra)
                aim(q)
                later.append(round(extra))
log("exits begin later", len(later), "by metres", later)
for f, arms in G.items():
    for turn in range(4):
        got, moved_back = connect(f, arms, drop if turn == 0 else Counter()), False
        if turn == 3:
            break
        for L, e in arms:  # a car that waits must not stand in anyone's way
            if inner(L) or ctrl.get((L["i"], e)) == MERGE:
                continue
            for q in of[L["i"], 1 - e]:
                hw = 0.35 if q["kind"] == "B" else BUS_HW if q["bus"] else 0.96
                lines = [(m["c"], hw + (0.35 if m["i"]["kind"] == "B" else CAR_HW) + 0.2, m) for m in got if m["i"]["L"] is not L]
                if not lines:
                    continue
                here = shapely.Point(q["p1"])
                by = [m for c, _w, m in lines if m["i"]["kind"] != "B" and here.distance(shapely.LineString(c)) < 14]  # those who turn may be delivery vans
                size = lambda m: (2.4, 0.95, 1.4) if m["k"] == STRAIGHT else (2.95, 1.02, 1.7)  # noqa: E731
                swept = shapely.polygons(np.concatenate([footprint(m["c"], *size(m))[:, [0, 1, 3, 2]] for m in by])) if by else np.zeros(0, object)
                lo, hi = q["s"]
                far = min(16.0, (hi - lo) * 0.5)
                for extra in np.arange(0, far, 1.0):
                    t = np.linspace(hi - extra - 5, hi - extra, 4) if q["d"] == 0 else np.linspace(lo + extra, lo + extra + 5, 4)
                    me = shapely.LineString(place(q, np.clip(t, 0, L["len"])))
                    if all(me.distance(shapely.LineString(c)) > w for c, w, _m in lines) and not shapely.dwithin(swept, me, hw + 0.05).any():
                        break
                else:
                    extra = 0
                if extra:
                    q["s"] = (lo, hi - extra) if q["d"] == 0 else (lo + extra, hi)
                    aim(q)
                    moved_back = True
                    back.append(extra)
        if not moved_back:
            break
    moves += got
log("stop lines moved back", len(back), "by metres", dict(sorted(Counter(int(v) for v in back).items())))

# A turn that runs over a lane of a third street would meet cars that do not expect it.
body, over = {}, []
for q in tracks:
    if q["L"]["k"] not in (FAST, RAMP):
        body[q["n"]] = shapely.LineString(place(q, np.linspace(*q["s"], max(3, int((q["s"][1] - q["s"][0]) / 2) + 1))))
spot = {n: f for f in G for L, e in G[f] for n in [(L["i"], e)]}
for m in moves:
    L, O = m["i"]["L"], m["o"]["L"]
    line = shapely.LineString(m["c"])
    for R, _x in G[spot[L["i"], 1 - m["i"]["d"]]]:
        if inner(R) or R is L or R is O:
            continue
        for q in of[R["i"], 0] + of[R["i"], 1]:
            w = sum(0.35 if t["kind"] == "B" else 0.92 for t in (q, m["i"]))
            if w > 1 and q["n"] in body and line.distance(body[q["n"]]) < w and body[q["n"]].intersection(line.buffer(w)).length > 1.5:
                m["over"] = R
log("turns over a third street", sum("over" in m for m in moves), "of them on the main line", [(m["i"]["L"]["name"], [round(v) for v in m["c"][len(m["c"]) // 2]]) for m in moves if "over" in m and m["k"] == STRAIGHT and m["same"]])
moves = [m for m in moves if "over" not in m or m["k"] == STRAIGHT and m["same"]]
log("movements", len(moves), "dropped", dict(drop), f"{time.time()-T0:.0f}s")

# Keep what can be driven round for ever. The expressway and the Drive leave the map: their ends count as joined.
slot = lambda q: (q["L"]["i"], q["d"], q["base"], q["kind"] == "B")  # noqa: E731
for bike in (False, True):
    g = nx.DiGraph()
    g.add_edges_from((slot(m["i"]), slot(m["o"])) for m in moves if (m["i"]["kind"] == "B") == bike)
    for q in tracks:
        if not bike and q["L"]["k"] == FAST:
            first, last = (q["L"]["a"], q["L"]["b"]) if q["d"] == 0 else (q["L"]["b"], q["L"]["a"])
            g.add_edges_from([(slot(q), "out")] * isinstance(last, str) + [("out", slot(q))] * isinstance(first, str))
    keep = max(nx.strongly_connected_components(g), key=len)
    for q in tracks:
        if (q["kind"] == "B") == bike:
            q["on"] = slot(q) in keep
moves = [m for m in moves if m["i"]["on"] and m["o"]["on"]]
served = {m["i"]["n"] for m in moves}
for q in tracks:  # turn lanes that lead nowhere, and lanes of a wide street that end
    if q["kind"] != "T" and q["n"] not in served:
        q["on"] = False
km = Counter()
for q in tracks:
    if q["kind"] == "T" and q["base"] == 0 and q["on"]:
        km[q["L"]["k"]] += q["L"]["len"] / 1000
log("driven, km by class", {k: round(v) for k, v in sorted(km.items())}, "tracks", sum(q["on"] for q in tracks), "movements", len(moves))

# ------------------------------------------------------------------- people --
B = load("buildings2.pkl")
wall = np.zeros_like(RAS)
shop, stoops = [], []
BASE = {1: 0.8, 2: 1.1, 3: 1.3, 4: 1.1, 9: 1.0, 13: 1.6}  # raised ground floors, as in src/world/build/props.ts
for b in B:
    if b["style"] == 15:
        continue
    c = shapely.get_coordinates(b["poly"].exterior)
    cv2.fillPoly(wall, [np.round(np.stack([(c[:, 0] - CX0) * 2, (CY1 - c[:, 1]) * 2], 1) * 16 - 8).astype(np.int32)], 1, shift=4)
    if b.get("shop"):
        shop.append(b["poly"])
    elif b["style"] in BASE:
        fl = b["flags"].get((0, 0, 0))
        q = c[:-1]
        if fl is None or len(fl) != len(q):
            continue
        for k in np.nonzero((fl & 3 == 2) & (fl & 4 > 0))[0]:
            v = q[(k + 1) % len(q)] - q[k]
            l = float(np.hypot(*v))
            if l > 2.6:
                v /= l
                u = min(max(l * (0.2 + 0.15 * ((b["seed"] & 255) % 5)), 1.1), l - 1.1)
                for far in np.arange(0.6, 1 + 0.28 * (max(3, round(BASE[b["style"]] / 0.19)) - 1), 0.8):
                    stoops.append((*(q[k] + v * u + np.array([v[1], -v[0]]) * far), 0.95))
by_wall = cv2.dilate(wall, np.ones((3, 3), np.uint8))
shops = shapely.STRtree(shop)

solid = [(x, y, min(0.42, 0.1 + h * 0.018)) for x, y, h, _r in props["trees"]] + stoops
LONG = {3: (0.0, 1.4, 0.35), 4: (2.6, 4.0, 0.8), 6: (0.0, 0.0, 0.95)}  # benches, bus shelters, bike docks: middle, length and half depth, to the right
for x, y, t, a, v in props["props"]:
    rx, ry = math.sin(a), -math.cos(a)
    if t == 6 and v >= 64:
        continue  # in the parking lane
    if t in LONG and (t != 4 or v):
        mid, long, half = LONG[t]
        long, fwd = (max(6, min(16, v)) * 0.9, 0.4) if t == 6 else (long, 0.0)
        mid = -mid if v == 2 else mid
        solid += [(x + rx * (mid + o) + math.cos(a) * fwd, y + ry * (mid + o) + math.sin(a) * fwd, half) for o in np.arange(-long / 2, long / 2 + 0.1, 0.7)]
    solid.append((x, y, {0: 0.2, 1: 0.25, 5: 0.25, 7: 0.4, 8: 0.35, 9: 0.45, 13: 0.6, 14: 0.4}.get(int(t), 0.12)))
for (x, y, a, _v), k in zip(cars, car_kind):  # parked cars, for the few who step off the kerb
    solid += [(x + math.cos(a) * o, y + math.sin(a) * o, 1.0) for o in (-1.4, -0.5, 0.5, 1.4)]
solid = np.array(solid)
solid_tree = shapely.STRtree(shapely.points(solid[:, :2]))

GOOD = np.full(256, 1.2)  # how gladly people walk on each surface
GOOD[[K.SIDEWALK, K.PLAZA, K.PATH, K.TRAIL, K.PIER, K.PAVED, K.BOARDWALK, K.DECK]] = 0
GOOD[[K.ALLEY, K.SERVICE, K.PARKING]] = 0.3
GOOD[ROAD] = 6
GOOD[[K.NONE, *K.WATER, K.POOL]] = 60
zone = content_polygon().buffer(-30)  # people walk on past the line, so that the streets behind it are not dead
park = shapely.union_all([g for _i, g, t in osm["areas"] if t.get("leisure") in ("park", "nature_reserve") or t.get("natural") == "beach"])
zoo = shapely.union_all([g for _i, g, t in osm["areas"] if t.get("tourism") == "zoo"]).buffer(3)
shapely.prepare(park)
foot = []  # nodes, coordinates, crossing?, tags
for _w, g, refs, t, closed in osm["lines"]:
    hw, fw = t.get("highway"), t.get("footway")
    if hw not in ("footway", "path", "cycleway", "pedestrian") or t.get("tunnel") not in (None, "no") or t.get("bridge") not in (None, "no") or t.get("indoor") == "yes" or closed and t.get("area") == "yes" or t.get("access") in ("private", "no"):
        continue
    if not zone.contains(g) or fw not in ("sidewalk", "crossing", "traffic_island") and not park.contains(g) or zoo.intersects(g):
        continue
    foot.append((refs, shapely.get_coordinates(g), fw == "crossing" or t.get("path") == "crossing"))
fdeg, fpos = Counter(), {}
for refs, c, _x in foot:
    for k, n in enumerate(refs):
        fpos[n] = c[k]
        fdeg[n] += 1 if k in (0, len(refs) - 1) else 2


def clear(p):
    """Room around points: distance to the nearest trunk, pole or stoop, less than 0 inside a wall."""
    d = np.full(p.shape[:-1], 9.0)
    lo, hi = p.reshape(-1, 2).min(0) - 1.6, p.reshape(-1, 2).max(0) + 1.6
    for k in solid_tree.query(shapely.box(*lo, *hi)):
        d = np.minimum(d, np.hypot(p[..., 0] - solid[k, 0], p[..., 1] - solid[k, 1]) - solid[k, 2])
    d[wall[cells(p[..., 0], p[..., 1])] > 0] = -1
    return d


NEAR = np.array([(math.cos(a) * r, math.sin(a) * r) for r in np.arange(0, 2.5, 0.3) for a in np.arange(0, 6.2, 0.3927)])
moved = {}
for n, d in fdeg.items():  # corners and joins: the nearest free spot
    if d != 2:
        p = fpos[n] + NEAR
        d = clear(p)
        cost = np.hypot(*NEAR.T) + GOOD[RAS[cells(*p.T)]] + np.where(d < 0.4, 40, np.clip(0.8 - d, 0, 1) * 2) + by_wall[cells(*p.T)]
        moved[n] = p[int(cost.argmin())]
SIDEWAYS = np.arange(-3.6, 3.61, 0.2)
main_line = shapely.union_all([L["line"] for L in links if L["k"] in (MAIN, MINOR)])
shapely.prepare(main_line)
walks, narrow, along, unmarked, fast_line = [], 0, 0, 0, shapely.union_all([L["line"] for L in driven if L["k"] == FAST])
for refs, c, x in foot:
    stops_at = [0] + [k for k in range(1, len(refs) - 1) if fdeg[refs[k]] != 2] + [len(refs) - 1]
    for a, b in zip(stops_at, stops_at[1:]):
        na, nb, q = refs[a], refs[b], c[a: b + 1]
        s = length(q)
        if na == nb or s[-1] < 0.5 or x and fast_line.intersects(shapely.LineString(q)):
            continue
        t = np.linspace(0, s[-1], max(2, int(math.ceil(s[-1])) + 1))
        p, n = at(q, s, t), at(normals(q), s, t)
        reach = min(4.0, s[-1] / 2)
        p += (moved.get(na, q[0]) - q[0]) * np.clip(1 - t / reach, 0, 1)[:, None] + (moved.get(nb, q[-1]) - q[-1]) * np.clip(1 - (s[-1] - t) / reach, 0, 1)[:, None]
        if not x and len(t) > 2:  # the cheapest line past trees and poles
            grid = p[:, None, :] + n[:, None, :] * SIDEWAYS[None, :, None]
            d = clear(grid)
            cost = GOOD[RAS[cells(grid[..., 0], grid[..., 1])]] + np.where(d < 0.36, 50, np.clip(0.8 - d, 0, 1) * 4) + np.abs(SIDEWAYS) * 0.2 + by_wall[cells(grid[..., 0], grid[..., 1])]
            zero = len(SIDEWAYS) // 2
            best, back = np.full(len(SIDEWAYS), 1e9), np.zeros((len(t), len(SIDEWAYS)), int)
            best[zero] = 0
            for k in range(1, len(t)):
                opts = np.stack([np.concatenate([np.full(max(0, m), 1e9), best[max(0, -m): len(best) - max(0, m)], np.full(max(0, -m), 1e9)]) + 0.5 * abs(m) for m in (-2, -1, 0, 1, 2)])
                pick = opts.argmin(0)
                best, back[k] = opts.min(0) + cost[k], np.arange(len(SIDEWAYS)) - (pick - 2)
            k, way = zero, [zero]
            for m in range(len(t) - 1, 0, -1):
                k = back[m, k]
                way.append(k)
            way = way[::-1]
            if d[np.arange(len(t)), way].min() < 0.2 or GOOD[RAS[cells(*grid[np.arange(len(t)), way].T)]].max() > 50:
                narrow += 1
                continue
            p = grid[np.arange(len(t)), way]
        parts = [(na, nb, p, x)]
        if not x:  # a sidewalk that runs over a street without a crosswalk on the map: the same as a crosswalk
            on = np.flatnonzero(ROAD[RAS[cells(*p.T)]])
            runs = [r for r in np.split(on, np.flatnonzero(np.diff(on) > 2) + 1) if len(r) > 2]
            if any(len(r) > 28 for r in runs):  # along the street rather than over it
                along += 1
                continue
            parts, k, n0 = [], 0, na
            for r in runs:
                e, f = max(k, r[0] - 1), min(len(p) - 1, r[-1] + 1)
                if e > k:
                    unmarked += 1
                    parts.append((n0, f"u{unmarked}", p[k: e + 1], False))
                    n0 = f"u{unmarked}"
                unmarked += 1
                n1 = nb if f == len(p) - 1 else f"u{unmarked}"
                parts.append((n0, n1, p[e: f + 1], True))
                k, n0 = f, n1
            if k < len(p) - 1:
                parts.append((n0, nb, p[k:], False))
        for n0, n1, q, over in parts:
            g = shapely.LineString(q)
            kind, busy = WALK, 0.0
            if over:
                kind = CROSS
                hit = [k for k in link_tree.query(g, predicate="intersects")] or [int(link_tree.nearest(g))]
                L = links[min(hit, key=lambda k: links[k]["line"].distance(g.centroid))]
                e = int(L["line"].project(g.centroid) > L["len"] / 2)
                code = net.phases.get(find(tip_node(L, e)), {}).get((L["i"], e))
                if code is not None and L["line"].distance(g) < 12 and abs(L["line"].project(g.centroid) - (L["len"] if e else 0)) < 45:
                    kind, busy = CROSS_LIT, code / 255  # the light of the street that is crossed
            else:
                m = shapely.line_interpolate_point(g, np.arange(1, g.length, 5.0)) if g.length > 2 else np.array([g.centroid])
                front = np.zeros(len(m), bool)
                front[np.unique(shops.query(m, predicate="dwithin", distance=9)[0])] = True
                busy = 0.12 + 0.2 * (main_line.distance(g) < 16) + 0.68 * front.mean()
                if park.contains(g.centroid):
                    busy = 0.3
            walks.append((n0, n1, shapely.get_coordinates(g.simplify(0.12)), kind, busy))
g = nx.Graph()
g.add_edges_from((w[0], w[1]) for w in walks)
islands = set().union(*[c for c in nx.connected_components(g) if len(c) > 100])  # the river and the expressway part the city
walks = [w for w in walks if w[0] in islands]
log("walks", len(walks), "km", round(sum(length(w[2])[-1] for w in walks) / 1000), dict(Counter(w[3] for w in walks)), "too narrow", narrow, "along a street", along, "pieces over a street without a crosswalk", unmarked, f"{time.time()-T0:.0f}s")

# -------------------------------------------------------------------- write --
dm = lambda a: np.round(np.asarray(a, float) * 10)  # noqa: E731
cm = lambda a: np.round(np.asarray(a, float) * 100)  # noqa: E731
tracks = [q for q in tracks if q["on"]]
used_links = sorted({q["L"]["i"] for q in tracks} | {p[0]["i"] for p in plates})
new = {i: k for k, i in enumerate(used_links)}
joint = {n: k for k, n in enumerate(sorted({find(n) for i in used_links for n in (links[i]["a"], links[i]["b"]) if not isinstance(n, str)}))}
for k, q in enumerate(tracks):
    q["n"] = k
A = {k: [] for k in ("lk", "lm", "la", "lb", "lx", "lz", "vd", "hz", "tl", "tk", "tc", "tg", "tr", "t0", "t1", "bs", "bd", "mo", "mt", "lv", "lh", "tp", "tm")}

for i in used_links:
    L = links[i]
    c = L["c"]
    gap = np.hypot(*np.diff(c, axis=0).T)
    if gap.max() > 300:  # steps are stored in 16 bits
        t = np.unique(np.concatenate([L["s"], *[np.linspace(a, b, int((b - a) / 300) + 2) for a, b in zip(L["s"], L["s"][1:]) if b - a > 300]]))
        c = at(c, L["s"], t)
    q = cm(np.stack([c[:, 0], -c[:, 1]], 1)).astype(int)
    A["lk"].append(L["k"] | 8 * any(s["r"]["oneway"] for s in L["spans"]))
    top = [float(str(s["r"]["tags"].get("maxspeed", "")).split()[0]) for s in L["spans"] if str(s["r"]["tags"].get("maxspeed", "")).endswith("mph")]
    A["lm"].append(int(min(MPH[L["k"]], max(top) if top and L["k"] != FAST else 99)) if L["k"] != FAST else 54 if "Kennedy" in (L["name"] or "") else 46)
    A["la"].append(joint.get(find(L["a"]), 65535))
    A["lb"].append(joint.get(find(L["b"]), 65535))
    A["lx"].append(q[0, 0])
    A["lz"].append(q[0, 1])
    A["vd"].append(np.diff(q, axis=0).ravel())
    A["lv"].append(len(q))
    h = [] if L["z"] is None else cm(L["z"])
    A["hz"].append(np.asarray(h))
    A["lh"].append(len(h))
by_track = defaultdict(list)
for m in moves:
    if m["i"]["on"] and m["o"]["on"]:
        by_track[m["i"]["n"]].append(m)
for q in tracks:
    L = q["L"]
    A["tl"].append(new[L["i"]] * 2 + q["d"])
    A["tk"].append("TLRB".index(q["kind"]) | q["base"] << 2 | q["bus"] << 5 | q["lane"] << 6)
    A["tc"].append(ctrl.get((L["i"], 1 - q["d"]), FREE))
    A["tg"].append(net.light.get((L["i"], 1 - q["d"]), 0))
    A["tr"].append(BUS.get(L["name"], 0) if q["bus"] else 0)
    A["t0"].append(dm(q["s"][0]))
    A["t1"].append(dm(q["s"][1]))
    line = [p for k, p in enumerate(q["line"]) if k in (0, len(q["line"]) - 1) or not abs(p[1] - q["line"][k - 1][1]) + abs(p[1] - q["line"][k + 1][1]) < 0.005]
    A["bs"].append(dm([p[0] for p in line]))
    A["bd"].append(cm([p[1] for p in line]))
    A["tp"].append(len(line))
    M = by_track[q["n"]]
    A["mo"].append([m["o"]["n"] for m in M])
    A["mt"].append([m["k"] | m["same"] << 2 for m in M])
    A["tm"].append(len(M))
flat = lambda k, t: np.concatenate([np.atleast_1d(np.asarray(v)) for v in A[k]]).astype(t) if A[k] else np.zeros(0, t)  # noqa: E731
kind = dict(lk="u1", lm="u1", la="u2", lb="u2", lx="i4", lz="i4", vd="i2", hz="i2", tl="u2", tk="u1", tc="u1", tg="u1", tr="u1", t0="u2", t1="u2", bs="u2", bd="i2", mo="u2", mt="u1", lv="u2", lh="u2", tp="u1", tm="u1")
arrays = {k: flat(k, np.dtype(t)) for k, t in kind.items()}

P = {k: [] for k in ("px", "pz", "py", "pn")}  # plates: left and right kerb every few metres
for L, a, b, za, zb in plates:
    t = np.linspace(a, b, max(2, int((b - a) / 3) + 1))
    c, n = at(L["c"], L["s"], t), at(L["n"], L["s"], t)
    w = [next((q for q in L["spans"] if q["s0"] <= v <= q["s1"]), L["spans"][-1]) for v in t]
    l, r = c + n * np.array([q["wl"] for q in w])[:, None], c - n * np.array([q["wr"] for q in w])[:, None]
    P["px"].append(cm(np.stack([l[:, 0], r[:, 0]], 1)).ravel())
    P["pz"].append(cm(np.stack([-l[:, 1], -r[:, 1]], 1)).ravel())
    P["py"].append(cm(np.interp(t, [a, b], [za, zb])))
    side = [1 if any(q["alone"][k] for q in w) else 5 if ROAD[RAS[cells(*(e + n * (1 - 2 * k) * 1.1).T)]].mean() > 0.3 else 0 for k, e in enumerate((l, r))]
    P["pn"].append([len(t), L["k"] | side[0] << 3 | side[1] << 4])  # to the left and right a sidewalk, or nothing (8, 16), or more pavement (40, 80)
for k, t in (("px", "i4"), ("pz", "i4"), ("py", "i2"), ("pn", "u1")):
    arrays[k] = (np.concatenate(P[k]) if P[k] else np.zeros(0)).astype(np.dtype(t))

# Bus stops that a route passes: the way, where the front of the bus stops along it, the pole, and on which side of it the shelter is.
bus_way = {(q["L"]["i"], q["d"]) for q in tracks if q["bus"] and BUS.get(q["L"]["name"])}
S = [(new[i] * 2 + d, s_, x, y, v) for i, d, s_, x, y, v in props["stops"] if (i, d) in bus_way]
for k, t, f in (("bw", "u2", lambda q: q[0]), ("bo", "u2", lambda q: round(q[1] * 10)), ("bx", "i4", lambda q: round(q[2] * 100)), ("bz", "i4", lambda q: round(-q[3] * 100)), ("bv", "u1", lambda q: q[4])):
    arrays[k] = np.array([f(q) for q in S], np.dtype(t))
log("bus stops served", len(S), "of", len(props["stops"]))

ids = {}
fx, fz, W = [], [], {k: [] for k in ("wa", "wb", "wk", "ww", "wx", "wz")}
OX, OZ = 0.0, 800.0
wv = []
for na, nb, c, k, busy in walks:
    for n, q in ((na, c[0]), (nb, c[-1])):
        if n not in ids:
            ids[n] = len(ids)
            fx.append(dm(q[0] - OX))
            fz.append(dm(-q[1] + OZ))
    W["wa"].append(ids[na])
    W["wb"].append(ids[nb])
    W["wk"].append(k)
    W["ww"].append(round(min(1, busy) * 255))
    q = np.vstack([[fx[ids[na]], fz[ids[na]]], np.stack([dm(c[1:-1, 0] - OX), dm(-c[1:-1, 1] + OZ)], 1)])  # steps from the first corner
    W["wx"].append(np.diff(q[:, 0]))
    W["wz"].append(np.diff(q[:, 1]))
    wv.append(len(c) - 2)
arrays.update(fx=np.array(fx).astype(np.int32), fz=np.array(fz).astype(np.int32), wv=np.array(wv, np.uint8), wa=np.array(W["wa"], np.uint16), wb=np.array(W["wb"], np.uint16),
              wk=np.array(W["wk"], np.uint8), ww=np.array(W["ww"], np.uint8), wx=np.concatenate(W["wx"]).astype(np.int16), wz=np.concatenate(W["wz"]).astype(np.int16))
names = sorted({links[k]["name"] or "" for k in used_links})
arrays["ln"] = np.array([names.index(links[k]["name"] or "") for k in used_links], np.uint16)
blob = pack(arrays, {"names": names, "links": len(used_links), "tracks": len(tracks), "joints": len(joint), "walks": len(walks), "ox": OX, "oz": OZ, "dstep": DSTEP})
(OUT / "streets.bin").write_bytes(blob)
log(f"streets.bin {len(blob)/1024:.0f} kB, {len(used_links)} links, {len(tracks)} tracks, {sum(len(v) for v in by_track.values())} movements, {len(joint)} junctions, {len(ids)} corners, {time.time()-T0:.0f}s")


# -------------------------------------------------------------------- check --
def debug(x, z, r, out, scale=8):
    """Picture of the network over the ground, for checking by eye."""
    y, n = -z, int(2 * r * scale)
    gx, gy = np.meshgrid(x - r + (np.arange(n) + 0.5) / scale, y + r - (np.arange(n) + 0.5) / scale)
    pal = np.full((256, 3), 190, np.uint8)
    pal[[K.STREET, K.HIGHWAY]] = 90
    pal[[K.SIDEWALK, K.PLAZA, K.PATH, K.TRAIL]] = (200, 215, 220)
    pal[[K.LAWN, K.GRASS, K.PITCH]] = (150, 190, 150)
    pal[[K.ALLEY, K.SERVICE, K.PARKING]] = 140
    im, here = pal[RAS[cells(gx, gy)]].copy(), shapely.Point(x, y)
    px = lambda q: np.round(np.stack([(q[:, 0] - x + r) * scale, (y + r - q[:, 1]) * scale], 1) * 16).astype(np.int32)  # noqa: E731
    line = lambda q, c, w=1: cv2.polylines(im, [px(np.asarray(q))], False, c, w, cv2.LINE_AA, 4)  # noqa: E731
    for k, p in load("paint.pkl")["paint"]:
        if p.distance(here) < r * 1.5:
            cv2.fillPoly(im, [px(shapely.get_coordinates(p.exterior))], (235, 235, 235) if k != K.PAINT_YELLOW else (60, 190, 230), cv2.LINE_AA, 4)
    for q in solid_tree.query(here, predicate="dwithin", distance=r * 1.5):
        cv2.circle(im, tuple(int(v) for v in px(solid[q: q + 1, :2])[0]), int(solid[q, 2] * scale * 16), (60, 90, 60), -1, cv2.LINE_AA, 4)
    for q in car_tree.query(here, predicate="dwithin", distance=r * 1.5):
        cx, cy, a, _v = cars[q]
        c = np.array([[2.3, 0.91], [2.3, -0.91], [-2.3, -0.91], [-2.3, 0.91]]) @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]) + (cx, cy)
        cv2.fillPoly(im, [px(c)], (120, 110, 100), cv2.LINE_AA, 4)
    for w in walks:
        if shapely.LineString(w[2]).distance(here) < r * 1.5:
            line(w[2], {WALK: (160, 60, 160), CROSS: (60, 60, 60), CROSS_LIT: (255, 0, 0)}[w[3]], 2)
    colour = dict(T=(40, 40, 230), L=(230, 60, 200), R=(230, 140, 30), B=(40, 170, 40))
    for q in tracks:
        if q["L"]["line"].distance(here) < r * 1.5:
            line(place(q, np.linspace(*q["s"], 60)), colour[q["kind"]], 2)
            cv2.circle(im, tuple(int(v) // 16 for v in px(q["p1"][None])[0]), 4, {FREE: (0, 220, 0), STOPS: (0, 0, 180), SIGNAL: (0, 255, 255), MERGE: (255, 255, 255)}[ctrl.get((q["L"]["i"], 1 - q["d"]), FREE)], -1)
    for m in moves:
        if np.hypot(*(m["c"][0] - (x, y))) < r * 1.5:
            line(m["c"], colour["B"] if m["i"]["kind"] == "B" else (20, 160, 250))
    for hx, hy, _t, ang, _v in props["props"][props["props"][:, 2] == 1]:
        c = px(np.array([[hx, hy], [hx + 3 * math.cos(ang + math.pi / 4), hy + 3 * math.sin(ang + math.pi / 4)]])) // 16
        cv2.arrowedLine(im, tuple(map(int, c[0])), tuple(map(int, c[1])), (0, 0, 0) if abs(math.sin(ang + math.pi / 4)) > 0.707 else (255, 0, 0), 2)
    cv2.imwrite(out, im)


if "--debug" in sys.argv:
    k = sys.argv.index("--debug")
    for a, b in zip(sys.argv[k + 1:: 2], sys.argv[k + 2:: 2]):
        debug(*map(float, a.split(",")), b)
