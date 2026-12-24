"""Paint on the streets, and the walls along the expressways.

Lane lines run along whole blocks and end at the bar where cars stop, which lies in front of the crosswalk. Where the number of
lanes changes, a line eases over to its new place. Nothing is painted inside a junction. Reads osm.pkl and roads.pkl through
network.py. Output: data/work/paint.pkl {paint, deck, walls}: polygons by surface class for the ground and for bridges, and
barriers as lines with the height of the road or None.
"""
import math
import pickle
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import network as net
import numpy as np
import shapely
from common import WORK, log
from network import FAST, RAMP, SIGNAL, STOPS

T0 = time.time()
ground, deck = [], []
COLOR = {"white": K.PAINT_WHITE, "yellow": K.PAINT_YELLOW}
ONTO = 7.5  # how far bridge decks run on over the road at their ends


def quad(p, q, half):
    d = q - p
    d = d / max(np.hypot(*d), 1e-6)
    n = np.array([-d[1], d[0]]) * half
    return shapely.Polygon([p + n, q + n, q - n, p - n])


def put(L, u0, u1, g, cls):
    """File a painted shape between two distances along a link: on the ground, on a bridge, or on both where one runs into the other."""
    for q in L["spans"]:
        if not (u1 > q["s0"] - ONTO and u0 < q["s1"] + ONTO):
            continue
        if q["r"]["bridge"]:
            deck.append((cls, g))
        elif u1 > q["s0"] and u0 < q["s1"]:
            ground.append((cls, g))


def stripe(L, prof, u0, u1, cls, half, dash=None, less=None):
    """A line along a link: `prof` gives its offset. `less` is an area where it is left out."""
    if u1 - u0 < 1:
        return
    if dash:
        on, gap = dash
        k = math.floor(u0 / (on + gap)) * (on + gap)  # the pattern starts at the end of the link, so both sides of a road match
        while k < u1 - 0.8:
            a, b = max(k, u0), min(k + on, u1)
            if b - a > 0.6 * on:
                p = net.beside(L, np.array([a, b]), prof(np.array([a, b])))
                g = quad(p[0], p[1], half)
                if less is None or not less.intersects(g):
                    put(L, a, b, g, cls)
            k += on + gap
        return
    cuts = sorted({u0, u1, *[c for q in L["spans"] for c in (q["s0"], q["s1"]) if u0 < c < u1]})
    for a, b in zip(cuts, cuts[1:]):
        t = np.unique(np.concatenate([[a, b], L["s"][(L["s"] > a) & (L["s"] < b)], np.arange(a, b, 3.0)]))
        g = shapely.LineString(net.beside(L, t, prof(t))).simplify(0.02).buffer(half, cap_style="flat", join_style="mitre")
        if less is not None:
            g = g.difference(less)
        for p in getattr(g, "geoms", [g]):
            if p.geom_type == "Polygon" and p.area > 0.05:
                put(L, a, b, p, cls)


# ---------------------------------------------------------------- lane lines --
blocks = {L["i"]: net.block(L) for L in net.links if L["k"] in (FAST, RAMP) and all("edge" in net.section(q["r"]) for q in L["spans"])}


def chains(L):
    """The painted lines of a link followed from span to span: (colour, style, {span: offset})."""
    done, open_ = [], []
    for k, q in enumerate(L["spans"]):
        S, sg = net.section(q["r"]), 1 if q["f"] else -1
        here = [(sg * x, c, st if isinstance(st, str) or q["f"] else 1 - st) for x, c, st in S["lines"]]
        shift = q["mid"] - L["spans"][k - 1]["mid"] if k else 0.0
        pairs, used, mine = sorted((abs(x + shift - o[2][k - 1]), a, b) for a, (x, c, st) in enumerate(here) for b, o in enumerate(open_) if (c, st) == o[:2]), set(), {}
        for d, a, b in pairs:
            if d < (3.6 if here[a][1] == "yellow" else 2.1) and a not in mine and b not in used and all((here[a][0] - here[a2][0]) * (open_[b][2][k - 1] - open_[b2][2][k - 1]) >= 0 for a2, b2 in mine.items()):
                mine[a] = b
                used.add(b)
        nxt = []
        for a, (x, c, st) in enumerate(here):
            o = open_[mine[a]] if a in mine else (c, st, {})
            o[2][k] = x
            nxt.append(o)
        done += [o for b, o in enumerate(open_) if b not in used]
        open_ = nxt
    return done + open_


def limit(L, e, x, middle):
    """How far from an end of a link a line at an offset stops."""
    q = (L["i"], e)
    others = [(O, z) for O, z in net.G[net.find(net.tip_node(L, e))] if O is not L and not net.inner(O)]
    if not others:
        return 0.0 if isinstance(net.tip_node(L, e), str) else 1.0
    if L["k"] in (FAST, RAMP) and all(net.kind_at(O, z) in (FAST, RAMP) for O, z in others):
        return 0.0
    if L["k"] == FAST:
        return 0.0
    comes = L["go"][0 if e else 1] and (middle is None or (x <= middle + 0.3 if e else x >= middle - 0.3))
    if comes and q in net.bars:
        return net.stops_at(L, e, x) + net.STOP_BAR
    far = net.beyond(L, e, x, 0)
    return max(net.begin[q][1], far + 0.5 if far else 0.0)


for L in net.links:
    if net.inner(L):
        continue
    G = [net.G[net.find(L[n])] for n in ("a", "b")]
    near = [blocks[O["i"]] for g in G for O, _x in g if O is not L and O["i"] in blocks] if L["i"] in blocks else []
    others = shapely.union_all(near) if near else None
    one = any(q["r"]["oneway"] for q in L["spans"])
    for colour, style, at_ in chains(L):
        ks = sorted(at_)
        a, b = L["spans"][ks[0]], L["spans"][ks[-1]]
        whole = net.ease(dict(spans=L["spans"][ks[0]: ks[-1] + 1], len=L["len"]), [at_[k] for k in ks])

        def prof(t, whole=whole):
            wl, wr = net.curbs(L, t)
            return (wl - wr) / 2 + net.offset(whole, t)

        def middle(q):
            m = net.section(q["r"]).get("middle")
            return None if m is None or one else m * (1 if q["f"] else -1) + q["mid"]

        u0 = limit(L, 0, float(prof(np.array([0.0]))[0]), middle(a)) if ks[0] == 0 else a["s0"]
        u1 = L["len"] - limit(L, 1, float(prof(np.array([L["len"]]))[0]), middle(b)) if ks[-1] == len(L["spans"]) - 1 else b["s1"]
        cls, fast = COLOR[colour], L["i"] in blocks
        if style == "dash":
            stripe(L, prof, u0, u1, cls, 0.08 if fast else 0.07, (3.0, 9.0) if fast else (3.0, 6.0))
        elif style == "edge":
            stripe(L, prof, u0, u1, cls, 0.09, None, None if others is None else others.buffer(-0.12))
            if others is not None and colour == "white":  # dots where a ramp joins or leaves
                t = np.arange(u0, u1, 1.0)
                if len(t) > 3:
                    inside = shapely.contains_xy(others, *net.beside(L, t, prof(t)).T)
                    for run in np.split(np.flatnonzero(inside), np.flatnonzero(np.diff(np.flatnonzero(inside)) > 1) + 1):
                        if len(run) > 8:
                            stripe(L, prof, float(t[run[0]]) + 1, float(t[run[-1]]), cls, 0.08, (1.0, 3.0))
        elif isinstance(style, int):  # beside a turn lane: solid near the junction
            m = 26.0
            s0, s1 = (max(u0, u1 - m), u1) if style == 0 else (u0, min(u1, u0 + m))
            stripe(L, prof, s0, s1, cls, 0.07)
            stripe(L, prof, *((u0, s0) if style == 0 else (s1, u1)), cls, 0.07, (3.0, 6.0))
        else:
            stripe(L, prof, u0, u1, cls, 0.06 if colour == "yellow" else 0.07)
log("lane lines", len(ground), "on bridges", len(deck), f"{time.time()-T0:.0f}s")

# ---------------------------------------------------------- stop bars, arrows --
ARROW = {"T": [(-1.5, 0.08), (0.6, 0.08), (0.6, 0.34), (1.6, 0), (0.6, -0.34), (0.6, -0.08), (-1.5, -0.08)],
         "L": [(-1.5, 0.08), (0.2, 0.08), (0.33, 0.2), (0.33, 0.35), (0.05, 0.35), (0.5, 1.0), (0.95, 0.35), (0.67, 0.35), (0.67, 0.12), (0.42, -0.08), (-1.5, -0.08)]}
ARROW["R"] = [(x, -y) for x, y in reversed(ARROW["L"])]
nbar = narrow = 0
for (i, e), (a, b, d0, d1) in net.bars.items():
    L = net.links[i]
    if L["len"] < 9:
        continue
    where = lambda lat, d: net.beside(L, np.array([L["len"] - d if e else d]), lat)[0]  # noqa: E731
    g = shapely.Polygon([where(a, d0), where(b, d1), where(b, d1 + net.STOP_BAR), where(a, d0 + net.STOP_BAR)])
    h = net.arriving(L, e)
    if any(O is not L and not net.inner(O) and O["len"] > L["len"] and abs(net.wrap(net.arriving(O, x) - h)) < 0.6 and O["body"].buffer(-1).contains(g.centroid) for O, x in net.G[net.find(net.tip_node(L, e))]):
        continue  # a slip road that still runs on the pavement of the street it leaves
    u = L["len"] - max(d0, d1) if e else max(d0, d1)
    put(L, u - 0.5, u + 0.5, g.buffer(0), K.PAINT_WHITE)
    nbar += 1
    q = L["spans"][-1 if e else 0]
    if q["r"]["hw"] not in net.MARKED:
        continue
    T, left, right, _bike = net.lanes(q, 0 if e else 1)
    sg = -1 if e else 1
    for lat, kind in [(left, "L"), (right, "R")] + ([(v, "T") for v in T] if left is not None or right is not None else []):
        if lat is None:
            continue
        for back in (9.0, 27.0):
            u = net.stops_at(L, e, q["mid"] + sg * lat) + back
            if u + 2 > min(L["len"] * 0.6, q["s1"] - q["s0"]) or kind == "T" and back > 10:
                continue
            t = np.array([L["len"] - u if e else u])
            wl, wr = net.curbs(L, t)
            p = net.beside(L, t, float((wl - wr)[0]) / 2 + sg * lat)[0]
            h = net.heading(L["c"], L["s"], float(t[0]), back=not e)
            c, s = math.cos(h), math.sin(h)
            put(L, float(t[0]) - 1, float(t[0]) + 1, shapely.Polygon([(p[0] + x * c - y * s, p[1] + x * s + y * c) for x, y in ARROW[kind]]), K.PAINT_WHITE)
log("stop bars", nbar)

# ---------------------------------------------------------------- crosswalks --
street = [r for r in net.all_roads if r["hw"] in net.CLASS and not r["bridge"] and r["geom"].intersects(net.content)]
polys = [net.ribbon(r) for r in street]
tree = shapely.STRtree(polys)
marks = []  # rank, area, shapes
ribbed = []
for g, t in net.walk_lines:
    mk = t.get("crossing:markings") or ("zebra" if t.get("crossing") in ("uncontrolled", "marked", "traffic_signals") else "no")
    if not net.content.intersects(g):
        continue
    idx = tree.query(g, predicate="intersects")
    if not len(idx):
        continue
    U = shapely.union_all([polys[i] for i in idx]).buffer(3.4, quad_segs=4).buffer(-3.4, quad_segs=4)
    inside = g.intersection(U)
    for ln in getattr(inside, "geoms", [inside]):
        if ln.geom_type != "LineString" or not 2.5 < ln.length < 45:
            continue
        a, b = (shapely.get_coordinates(ln)[k] for k in (0, -1))
        W = float(np.hypot(*(b - a)))
        if W < 2.5:
            continue
        d = (b - a) / W
        n = np.array([-d[1], d[0]])
        rank = max(net.RANK[net.CLASS[street[i]["hw"]]] for i in idx)
        for q, o in ((a, -1), (b, 1)):  # the ribbed plate where the curb is lowered
            c = q + d * o * 0.5
            p = quad(c - n * 0.7, c + n * 0.7, 0.3)
            if p.intersection(U).area < 0.1 * p.area and not any(w.dwithin(p, 0.25) for w in ribbed[-400:]):
                ribbed.append(p)
                ground.append((K.TACTILE, p))
        if mk == "no" or t.get("bridge") not in (None, "no"):
            continue
        shapes = []
        if mk.startswith(("lines", "ladder", "dashes")):
            shapes += [quad(a + n * s + d * 0.3, b + n * s - d * 0.3, 0.15) for s in (-1.55, 1.55)]
        if not mk.startswith(("lines", "dashes")):
            # The bars lie in the direction of the traffic, also where the crosswalk runs at an angle.
            k = net.link_tree.query_nearest(shapely.Point((a + b) / 2))[0]
            L = net.links[int(k)]
            h = net.heading(L["c"], L["s"], L["line"].project(shapely.Point((a + b) / 2)))
            v = np.array([math.cos(h), math.sin(h)])
            v = v * math.copysign(1, v @ n)
            if v @ n < 0.72:
                v = n
            m = max(2, int(round((W - 0.6) / 1.25)))
            for i in range(m):
                c, half = a + d * ((i + 0.5) * W / m), 1.4 / (v @ n)
                e0, e1, x = c - v * half, c + v * half, d * 0.28
                shapes.append(shapely.Polygon([e0 - x, e1 - x, e1 + x, e0 + x]))
        marks.append((-rank, -W, quad(a, b, 1.75), shapes))
marks.sort(key=lambda q: q[:2])
have, area = [], shapely.Polygon()
for _r, _w, box, shapes in marks:  # where two crosswalks meet, the wider street keeps its bars
    if area.intersects(box):
        shapes = [p for g in shapes for p in getattr(g.difference(area), "geoms", [g.difference(area)]) if p.geom_type == "Polygon" and p.area > 0.45 * min(1.5, g.area)]
    ground += [(K.PAINT_WHITE, g) for g in shapes]
    have.append(box)
    area = shapely.union_all([q for q in have if q.dwithin(box, 60)] + [box]) if len(have) < 4 else shapely.union_all([have[i] for i in range(len(have) - 1, -1, -1) if have[i].dwithin(box, 60)][:12])
log("crosswalks", len(marks), f"{time.time()-T0:.0f}s")

# --------------------------------------------------- walls along expressways --
# A concrete barrier along the expressway: halfway between two carriageways, else at the edge of the pavement. The Drive has one only
# in its middle, ramps have them where they run beside something.
walls, done = [], []
fast = sorted((L for L in net.links if L["i"] in blocks), key=lambda L: (L["k"], -L["len"]))
ids = [L["i"] for L in fast]
btree = shapely.STRtree([blocks[i] for i in ids])
for L in fast:
    drive = "Lake Shore" in (L["name"] or "") or L["k"] == RAMP and any("Lake Shore" in (O["name"] or "") for n in ("a", "b") for O, _x in net.G[net.find(L[n])])
    ahead = 1 if L["go"][0] else -1  # left of the traffic is left of the link, or right
    ends = {net.find(L["a"]), net.find(L["b"])}
    streets = [O["body"].buffer(2.5) for f in ends for O, _x in net.G[f] if O["k"] not in (FAST, RAMP)]
    t = np.unique(np.concatenate([L["s"], np.arange(0, L["len"], 4.0), [L["len"]]]))
    wl, wr = net.curbs(L, t)
    n = net.at(L["n"], L["s"], t)
    for side in (1, -1):
        if L["k"] == RAMP and drive or drive and side != ahead:
            continue
        p = net.beside(L, t, (wl if side == 1 else -wr) - side * 0.12)
        vals = [(1 if q["f"] else -1) * net.section(q["r"])["edge"][0 if q["f"] == (side == 1) else 1] for q in L["spans"]]
        e = net.beside(L, t, (wl - wr) / 2 + net.offset(net.ease(L, vals), t))  # the edge of the lanes
        rays = shapely.linestrings(np.stack([e + n * side * 0.05, e + n * side * 7], 1))
        got = np.full(len(t), np.inf)
        a, b = btree.query(rays, predicate="intersects")
        m = np.array([ids[k] != L["i"] for k in b], bool)
        if m.any():
            np.minimum.at(got, a[m], shapely.distance(shapely.points(e[a[m]]), shapely.intersection(rays[a[m]], np.array([blocks[ids[k]] for k in b[m]], object))))
        beside_ = np.isfinite(got)
        half = got / 2 < np.hypot(*(p - e).T) + 1.1
        p[half] = e[half] + (n * side * got[:, None] / 2)[half]
        ok = ~(got < 1.1)  # where lanes run together there is none
        if drive:
            ok &= beside_
        for run in np.split(np.flatnonzero(ok), np.flatnonzero(np.diff(np.flatnonzero(ok)) > 1) + 1):
            if len(run) < 3:
                continue
            g = shapely.LineString(p[run])
            near = [w for w in done if w.dwithin(g, 1.0)] + [q for q in streets if q.intersects(g)]
            if near:
                g = g.difference(shapely.union_all([w.buffer(1.0, cap_style="flat") if w.geom_type == "LineString" else w for w in near]))
            for w in getattr(g, "geoms", [g]):
                if w.geom_type == "LineString" and w.length > 6:
                    done.append(w)
                    walls.append((L["i"], side, shapely.get_coordinates(shapely.segmentize(w.simplify(0.05), 8.0))))
# Close the gaps of a few metres where two pieces of a wall end.
tips = [(k, e, w[-1 if e else 0], w[-2 if e else 1]) for k, (_i, _s, w) in enumerate(walls) for e in (0, 1)]
pairs = sorted((float(np.hypot(*(p - q))), a, b) for a, (k, _e, p, _p) in enumerate(tips) for b, (m, _f, q, _q) in enumerate(tips[:a]) if m != k and abs(p[0] - q[0]) < 9 and abs(p[1] - q[1]) < 9)
used, closed = set(), 0
for d, a, b in pairs:
    if a in used or b in used or not 0.05 < d < 9:
        continue
    (ka, _ea, p, p1), (kb, _eb, q, q1) = tips[a], tips[b]
    u = (q - p) / d
    if (p - p1) @ u / np.hypot(*(p - p1)) < 0.75 or (q - q1) @ -u / np.hypot(*(q - q1)) < 0.75:
        continue
    g = shapely.LineString([p, q])
    if any(net.links[i]["line"].intersects(g) for i in net.link_tree.query(g, predicate="intersects")):
        continue
    used |= {a, b}
    closed += 1
    walls.append((walls[ka][0], walls[ka][1], np.array([p, q])))
log("barriers", len(walls), "km", round(sum(p.length for p in done) / 1000, 1), "gaps closed", closed)

ground = [(k, p) for k, p in ground if p.is_valid and p.area > 0.02 and net.content.buffer(40).intersects(p)]
deck = [(k, p) for k, p in deck if p.is_valid and p.area > 0.02]
(WORK / "paint.pkl").write_bytes(pickle.dumps(dict(paint=ground, deck=deck, walls=walls), protocol=5))
log("painted shapes", len(ground), "on bridges", len(deck), f"{time.time()-T0:.0f}s")
