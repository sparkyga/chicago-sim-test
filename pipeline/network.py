"""The street network, once for everybody: where streets are cut into links, which nodes make one junction, how the pavement is
divided into lanes, who stops where, and which lights go together. The paint (paint_streets.py), the lamps, signs, lights and parked
cars (build_props.py) and the traffic (build_streets.py) all take it from here, so that they agree.

Needs osm.pkl and roads.pkl. A module, not a step: `import network as net`.
"""
import math
import pickle
from collections import Counter, defaultdict

import numpy as np
import shapely
from common import WORK, content_polygon, inner_polygon, log
from shapely.ops import substring

content = content_polygon()
shapely.prepare(content)
# Cars go 125 m past the line. Farther out there would be loops behind it, and twice as many streets for which road works would have to stay
# open. Links end at that line on both sides of it (`cars` says which side), so paint, signs and parked cars go on to the end of the map.
core = inner_polygon()
shapely.prepare(core)
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
all_roads = pickle.loads((WORK / "roads.pkl").read_bytes())

# Link classes, controls, movements and walks, numbered as in src/landmarks/street/net.ts.
FAST, RAMP, MAIN, MINOR, DRIVE, SIDE = range(6)
FREE, STOPS, SIGNAL, MERGE = range(4)
CLASS = {"motorway": FAST, "trunk": FAST, "motorway_link": RAMP, "primary": MAIN, "secondary": MAIN, "primary_link": MAIN, "secondary_link": MAIN,
         "tertiary": MINOR, "unclassified": DRIVE, "residential": SIDE, "living_street": SIDE}
RANK = {FAST: 5, RAMP: 3, MAIN: 4, MINOR: 3, DRIVE: 2, SIDE: 1}
MARKED = ("primary", "secondary", "tertiary", "motorway", "motorway_link", "trunk")

wrap = lambda a: (a + math.pi) % (2 * math.pi) - math.pi  # noqa: E731


# ------------------------------------------------------------- line helpers --
def length(c):
    return np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))])


def normals(c):
    """Left-hand normals at the vertices, stretched at bends so that an offset line stays parallel."""
    d = np.diff(c, axis=0)
    d /= np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-9)[:, None]
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    m = np.vstack([n[:1], n]) + np.vstack([n, n[-1:]])
    return 2 * m / np.maximum((m * m).sum(1), 0.6)[:, None]


def at(c, s, t):
    """Points at distances t along a line with vertex distances s."""
    return np.stack([np.interp(t, s, c[:, 0]), np.interp(t, s, c[:, 1])], 1)


def heading(c, s, t, back=False):
    """Direction of travel, as a math angle, over the 6 m around a distance along the line."""
    p = at(c, s, np.array([max(0, t - 3), min(s[-1], t + 3)]))
    h = math.atan2(p[1, 1] - p[0, 1], p[1, 0] - p[0, 0])
    return h + math.pi if back else h


# ------------------------------------------------------------------- widths --
def ease_length(r, e):
    """Metres over which a piece of road goes from its width at an end to its own."""
    return min(0.45 * r["geom"].length, 3 + 5 * max(abs(a - b) for a, b in zip(r[f"w{e}"], (r["wl"], r["wr"]))))


def width(r, s):
    """Distance from the centre line to the left and right curb at distances s along a piece of road."""
    s, l = np.asarray(s, float), r["geom"].length
    out = []
    for k, w in enumerate((r["wl"], r["wr"])):
        v = np.full(s.shape, w)
        for e, d in ((0, s), (1, l - s)):
            j = r[f"w{e}"][k] - w
            if abs(j) > 0.01:
                f = np.clip(1 - d / ease_length(r, e), 0, 1)
                v = v + j * f * f * (3 - 2 * f)
        out.append(v)
    return out


def ribbon(r, ends=True, more=(0.0, 0.0)):
    """The pavement of a piece of road, or a strip that is wider than it to the left and right."""
    g, parts = r["geom"], []
    taper = [ease_length(r, e) if max(abs(a - b) for a, b in zip(r[f"w{e}"], (r["wl"], r["wr"]))) > 0.05 else 0.0 for e in (0, 1)]
    body = substring(g, taper[0], g.length - taper[1]) if any(taper) else g
    for w, sg in ((r["wl"] + more[0], 1), (r["wr"] + more[1], -1)):
        if w > 0.05 and body.length > 0.05:
            parts.append(body.buffer(sg * w, single_sided=True, quad_segs=4))
    for e, t in enumerate(taper):
        if not t:
            continue
        c = shapely.get_coordinates(substring(g, 0, t) if e == 0 else substring(g, g.length - t, g.length))
        c = shapely.get_coordinates(shapely.segmentize(shapely.LineString(c), 2.0))
        s, n = length(c) + (0 if e == 0 else g.length - t), normals(c)
        wl, wr = width(r, s)
        L, R = c + n * (wl + more[0])[:, None], c - n * (wr + more[1])[:, None]
        for k in range(len(c) - 1):
            parts.append(shapely.MultiPoint([L[k], L[k + 1], R[k + 1], R[k]]).convex_hull)
    if ends:
        c = shapely.get_coordinates(g)
        for q, w in ((c[0], r["w0"]), (c[-1], r["w1"])):
            parts.append(shapely.Point(q).buffer(min(w), quad_segs=4))
    return shapely.union_all([p if p.is_valid else p.buffer(0) for p in parts if not p.is_empty])


def closed_to_walkers(r):
    """Nobody walks here: an expressway, a ramp, or a street that is one in all but name."""
    return r["hw"].startswith(("motorway", "trunk")) or r["tags"].get("foot") == "no" and r["sl"] is None and r["sr"] is None


def ramps():
    """Connecting roads of the expressways that the map calls streets: one way, closed to walkers, and joined to a ramp."""
    fast, n = {q for r in all_roads if r["hw"] in ("motorway", "motorway_link") for q in r["refs"]}, 0
    turn = [r for r in all_roads if r["hw"] in CLASS and r["hw"] not in ("motorway", "motorway_link", "trunk", "primary") and r["oneway"] and closed_to_walkers(r)]
    while True:
        got = [r for r in turn if r["hw"] != "motorway_link" and fast & {r["refs"][0], r["refs"][-1]}]
        if not got:
            return n
        for r in got:
            r["hw"], n = "motorway_link", n + 1
            fast |= {r["refs"][0], r["refs"][-1]}


# ------------------------------------------------- one-way streets side by side --
def share():
    """Two carriageways without a median between them were each measured to the far kerb: divide what lies between."""
    big = [r for r in all_roads if r["hw"] in CLASS and r["geom"].intersects(content)]
    tree, new = shapely.STRtree([r["geom"] for r in big]), []
    for r in big:
        g = r["geom"]
        if not r["oneway"] or g.length < 4:
            continue
        n = max(3, int(g.length / 10))
        u = (np.arange(n) + 0.5) / n * g.length
        p = shapely.get_coordinates(shapely.line_interpolate_point(g, u))
        d = shapely.get_coordinates(shapely.line_interpolate_point(g, np.minimum(u + 1, g.length))) - shapely.get_coordinates(shapely.line_interpolate_point(g, np.maximum(u - 1, 0)))
        d /= np.hypot(*d.T)[:, None]
        for side, key in ((1, "wl"), (-1, "wr")):
            found = []
            for q, v in zip(p, d):
                m = np.array([-v[1], v[0]]) * side
                ray, near = shapely.LineString([q + m * 0.5, q + m * (r[key] + 10)]), []
                for k in tree.query(ray, predicate="intersects"):
                    o = big[k]
                    x = ray.intersection(o["geom"])
                    if o is r or x.geom_type != "Point" or bool(o["bridge"]) != bool(r["bridge"]):
                        continue
                    a = o["geom"].project(x)
                    w = np.subtract(*(shapely.get_coordinates(o["geom"].interpolate(a + e))[0] for e in (1, -1))) if 1 < a < o["geom"].length - 1 else np.array([1e-9, 0])
                    w = w / max(np.hypot(*w), 1e-6)
                    if abs(w @ v) > 0.94:
                        near.append((math.hypot(x.x - q[0], x.y - q[1]), o["wl" if (q[0] - x.x) * -w[1] + (q[1] - x.y) * w[0] > 0 else "wr"]))
                if near:
                    found.append(min(near))
            if len(found) >= n / 2:
                D, theirs = np.median([f[0] for f in found]), np.median([f[1] for f in found])
                if r[key] + theirs > D + 0.3:
                    new.append((r, key, max(1.6, D * r[key] / (r[key] + theirs))))
    for r, key, v in new:
        k, was = int(key == "wr"), r[key]
        r[key], r["shy_" + key] = float(v), True
        for e in ("w0", "w1"):  # its ends move along
            r[e] = tuple(max(1.6, w + float(v) - was) if j == k else w for j, w in enumerate(r[e]))
    log("widths shared between carriageways", len(new), "km", round(sum(r["geom"].length for r, _k, _v in new) / 1000, 1))


log("streets that are ramps", ramps())
share()


# -------------------------------------------------------------------- lanes --
def turns_of(r, d, n):
    """What the lanes of one direction are for, from the left: sets of 'left', 'through', 'right'."""
    t = r["tags"]
    raw = t.get("turn:lanes") if r["oneway"] else t.get("turn:lanes:forward" if d == 0 else "turn:lanes:backward")
    if not raw:
        return None
    out = [{"left" if "left" in q or q == "reverse" else "right" if "right" in q else "through" for q in lane.split(";") if q and q != "none" and not q.startswith("merge")} or {"through"} for lane in raw.split("|")]
    return out if len(out) == n else None


def section(r):
    """How the pavement of a piece of road is divided. Distances count from the middle between the curbs, to the left of the way
    the road is drawn. `go` has the lanes of the two directions, each from the middle of the road outwards: (distance, kind), where
    the kind is 'T' for a lane that goes on, 'L' and 'R' for turn lanes; `both` is a middle lane for left turns from both sides;
    `lines` are painted lines: (distance, 'yellow' or 'white', style), where the style is 'solid', 'dash', 'edge' of a fast road, 'bike',
    or 0 or 1 for the line beside a turn lane of that direction; `bike` the middle of the bike lane on each side."""
    if "section" in r:
        return r["section"]
    half, n, t, hw = (r["wl"] + r["wr"]) / 2, int(r["lanes"] or 0), r["tags"], r["hw"]
    S = dict(go=[[], []], both=None, lines=[], bike=[None, None], w=3.2)
    if hw in ("motorway", "trunk", "motorway_link"):
        n = max(n, 1 if hw == "motorway_link" else 3)
        left, right = (1.0, 1.0) if half * 2 > n * 3.4 + 2 else (0.3, 0.3)
        slack = 2 * half - left - right
        w = S["w"] = min(3.65 if n > 1 or hw == "motorway" else 4.2, slack / n)
        x = half - left - max(0.0, slack - n * w) * 0.3  # the wider shoulder is on the right
        S["go"][0] = [(x - (i + 0.5) * w, "T") for i in range(n)]
        S["lines"] = [(x, "yellow", "edge"), (x - n * w, "white", "edge")] + [(x - i * w, "white", "dash") for i in range(1, n)]
        S["edge"] = (x, x - n * w)
        r["section"] = S
        return S
    lane = lambda *k: any(str(t.get(q, "")) == "lane" for q in k)  # noqa: E731
    bikes = [half > 5.2 and hw in MARKED and lane("cycleway", "cycleway:both", "cycleway:left"), half > 5.2 and hw in MARKED and lane("cycleway", "cycleway:both", "cycleway:right")]
    if hw in MARKED:
        for k, sg in ((0, 1), (1, -1)):
            if bikes[k]:
                S["bike"][k] = sg * (half - 3.05)
                S["lines"] += [(sg * (half - 2.3), "white", "bike"), (sg * (half - 3.8), "white", "bike")]
    if r["oneway"]:
        n = max(n, 1) if hw in MARKED else 1
        w = S["w"] = min(3.4, 2 * half / n)
        kinds = turns_of(r, 0, n) or [{"through"}] * n
        if not any("through" in q for q in kinds):
            kinds = [*kinds[:-1], {"through"}]
        S["go"][0] = [((n / 2 - i - 0.5) * w, "T" if "through" in k or n == 1 else "L" if "left" in k else "R") for i, k in enumerate(kinds)]
        S["lines"] += [((n / 2 - i) * w, "white", "dash" if S["go"][0][i - 1][1] == S["go"][0][i][1] else 0) for i in range(1, n)]
    elif hw not in MARKED:
        side = half - 2.3 if hw in ("residential", "unclassified", "living_street") else half - 0.4
        x = min(2.1, max(1.35, (0.14 + side) / 2))
        S["go"] = [[(-x, "T")], [(x, "T")]]
    else:
        num = lambda k: int(t[k]) if str(t.get(k, "")).isdigit() else None  # noqa: E731
        f, b = num("lanes:forward"), num("lanes:backward")
        if f is None or b is None or f + b != n or min(f, b) < 1:
            f = b = max(1, n // 2)
            middle = n in (3, 5, 7)
        else:
            middle = False
        side = lambda k: 2 * (3.8 if any(bikes) else 1.1 if k > 2 else 0.4)  # noqa: E731  curb, parked cars and bicycles
        while f + b > 2 and (2 * half - side(f + b + middle)) / (f + b + middle) < 2.5:  # more lanes on the map than there is room for
            f, b = f - (f >= b and f > 1), b - (b >= f and b > 1)
        room = 2 * half - side(f + b + middle)
        w = S["w"] = min(3.2, max(2.75, room / (f + b + middle)))
        c = 0.0 if middle else max(-1.0, min(1.0, (f - b) / 2)) * w  # the middle line moves over for a turn lane
        first = 1.55 if middle else 0.0
        for d, k, sg in ((0, f, -1), (1, b, 1)):
            kinds = turns_of(r, d, k) or [{"through"}] * k
            if not any("through" in q for q in kinds):  # a street that ends: its last lane counts as the one that goes on
                kinds = [*kinds[:-1], {"through"}]
            S["go"][d] = [(c + sg * (first + (i + 0.5) * w), "T" if "through" in q else "L" if "left" in q else "R") for i, q in enumerate(kinds)]
            S["lines"] += [(c + sg * (first + i * w), "white", "dash" if S["go"][d][i - 1][1] == S["go"][d][i][1] else d) for i in range(1, k)]
        if middle:
            S["both"] = 0.0
            for sg in (-1, 1):
                S["lines"] += [(sg * 1.55, "yellow", "solid"), (sg * 1.3, "yellow", "dash")]
        else:
            S["lines"] += [(c - 0.14, "yellow", "solid"), (c + 0.14, "yellow", "solid")]
        S["middle"] = c
    r["section"] = S
    return S


# -------------------------------------------------------------------- links --
raw = []  # road, node ids, coordinates; cut where the mapped ground ends, and where the traffic does
edges = shapely.union_all([content.boundary, core.boundary])
for r in all_roads:
    if r["hw"] not in CLASS or not r["geom"].intersects(content):
        continue
    c, refs = shapely.get_coordinates(r["geom"]), r["refs"]
    zone = shapely.contains_xy(content, c[:, 0], c[:, 1]).astype(int) + shapely.contains_xy(core, c[:, 0], c[:, 1])
    ids, pts, now, cuts = [], [], 0, 0

    def close():
        if len(ids) > 1 and now:
            raw.append((r, list(ids), np.array(pts)))

    for k in range(len(c)):
        if k and (zone[k] != zone[k - 1] or not zone[k]):  # a long piece may pass both lines
            seg = shapely.LineString(c[k - 1: k + 1])
            hit = sorted(shapely.get_coordinates(seg.intersection(edges)), key=lambda q: np.hypot(*(q - c[k - 1])))
            for h, q in enumerate(hit):
                mid = (q + (hit[h + 1] if h + 1 < len(hit) else c[k])) / 2
                to = int(content.contains(shapely.Point(mid))) + int(core.contains(shapely.Point(mid)))
                if to == now:
                    continue
                if now:
                    ids.append(f"edge{r['id']}_{cuts}")
                    pts.append(q)
                    close()
                cuts += 1
                ids, pts, now = [f"edge{r['id']}_{cuts}"], [q], to
                cuts += 1
        if not k:
            now = zone[0]
        if now:
            ids.append(refs[k])
            pts.append(c[k])
    close()
deg = Counter()
for _r, ids, _c in raw:
    for k, n in enumerate(ids):
        deg[n] += 1 if k in (0, len(ids) - 1) else 2
pieces, touch = [], defaultdict(list)  # node, node, coordinates, road
for r, ids, c in raw:
    cut_at = [0] + [k for k in range(1, len(ids) - 1) if deg[ids[k]] != 2] + [len(ids) - 1]
    for a, b in zip(cut_at, cut_at[1:]):
        touch[ids[a]].append(len(pieces))
        touch[ids[b]].append(len(pieces))
        pieces.append((ids[a], ids[b], c[a: b + 1], r))

links, seen = [], set()
ends_here = lambda n: len(touch[n]) != 2  # noqa: E731
for i, (a, b, _c, _r) in enumerate(pieces):  # join pieces where nothing else meets them
    if i in seen or not (ends_here(a) or ends_here(b)):
        continue
    first = n = a if ends_here(a) else b
    cur, parts = i, []
    while True:
        seen.add(cur)
        pa, pb, pc, pr = pieces[cur]
        fwd = pa == n
        parts.append((pc if fwd else pc[::-1], pr, fwd))
        n = pb if fwd else pa
        nxt = [q for q in touch[n] if q not in seen]
        if ends_here(n) or not nxt:
            break
        cur = nxt[0]
    c = np.vstack([p[0] if k == 0 else p[0][1:] for k, p in enumerate(parts)])
    c = c[np.concatenate([[True], np.hypot(*np.diff(c, axis=0).T) > 0.05])]
    if length(c)[-1] < 1:
        continue
    L = dict(i=len(links), a=first, b=n, c=c, s=length(c), n=normals(c), spans=[])
    L["len"] = L["s"][-1]
    kind, name, s = Counter(), Counter(), 0.0
    for pc, r, f in parts:
        l = length(pc)[-1]
        kind[CLASS[r["hw"]]] += l
        name[r["name"]] += l
        # Each span keeps its own width and lanes. Offsets count to the left of a to b.
        wl, wr = (r["wl"], r["wr"]) if f else (r["wr"], r["wl"])
        shy = (r.get("shy_wl", False), r.get("shy_wr", False))
        L["spans"].append(dict(s0=s, s1=s + l, wl=wl, wr=wr, alone=shy if f else shy[::-1], r=r, f=f, mid=(wl - wr) / 2, half=(wl + wr) / 2, line=shapely.LineString(pc),
                               from_=float(r["geom"].project(shapely.Point(pc[0])))))
        s += l
    L["k"], L["name"] = kind.most_common(1)[0][0], name.most_common(1)[0][0]
    L["go"] = [all(f or not r["oneway"] for _p, r, f in parts), all(not f or not r["oneway"] for _p, r, f in parts)]  # may be driven a to b, b to a
    L["line"] = shapely.LineString(c)
    L["cars"] = core.contains(L["line"].interpolate(0.5, normalized=True))
    L["body"] = shapely.union_all([q["line"].buffer(max(q["wl"], q["wr"]), cap_style="flat") for q in L["spans"]])
    links.append(L)
link_tree = shapely.STRtree([L["line"] for L in links])


def span_at(L, u):
    return next((q for q in L["spans"] if q["s0"] - 1e-6 <= u <= q["s1"] + 1e-6), L["spans"][-1])


def curbs(L, u):
    """Distance from the middle line of a link to its left and right curb at distances u along it."""
    u = np.atleast_1d(np.asarray(u, float))
    l, r = np.zeros(len(u)), np.zeros(len(u))
    for q in L["spans"]:
        m = (u >= q["s0"] - 1e-6) & (u <= q["s1"] + 1e-6)
        if m.any():
            a, b = width(q["r"], np.clip(q["from_"] + (u[m] - q["s0"]) * (1 if q["f"] else -1), 0, q["r"]["geom"].length))
            l[m], r[m] = (a, b) if q["f"] else (b, a)
    return l, r


def lanes(q, d):
    """Lanes of a span for travel direction d (0 is a to b), as distances to the right of the middle: those that go on, nearest the
    middle of the road first; the left turn lane, the right turn lane and the bike lane, or None."""
    S, e = section(q["r"]), d if q["f"] else 1 - d
    one = q["r"]["oneway"]
    sg = -1 if e == 0 else 1  # what is right for this direction, in distances to the left of the drawn road
    here = S["go"][e]
    T = [sg * x for x, k in here if k == "T"]
    left = [sg * x for x, k in here if k == "L"]
    right = [sg * x for x, k in here if k == "R"]
    both = None if S["both"] is None else 0.0
    b = S["bike"][1 if e == 0 else 0]
    return (sorted(T) if not one else T), (left[-1] if left else both), (right[0] if right else None), (None if b is None else sg * b)


def kind_at(L, e):
    """Class of a link at one end: what starts as a ramp may go on as a street."""
    return RAMP if L["k"] != FAST and L["spans"][-1 if e else 0]["r"]["hw"] == "motorway_link" else L["k"]


def arriving(L, e):
    """Heading of a car that arrives at end e (0 is a, 1 is b)."""
    d = min(4, L["len"] / 2)
    return heading(L["c"], L["s"], L["len"] - d if e else d, back=not e)


# ------------------------------------------------- junctions of several nodes --
parent = {}


def find(n):
    parent.setdefault(n, n)
    while parent[n] != n:
        parent[n] = parent[parent[n]]
        n = parent[n]
    return n


inner = lambda L: find(L["a"]) == find(L["b"])  # noqa: E731
tip_node = lambda L, e: L["b"] if e else L["a"]  # noqa: E731


def arms_of():
    G = defaultdict(list)
    for L in links:
        G[find(L["a"])].append((L, 0))
        G[find(L["b"])].append((L, 1))
    return G


def crossing_edge(L, e, others):
    """Metres from the end of a link to where the roadway of the crossing streets stops."""
    c = L["c"] if e == 0 else L["c"][::-1]
    s = length(c)
    h = heading(c, s, 3)
    t = np.arange(0, min(L["len"], 46) + 0.01, 0.5)
    p, n = at(c, s, t), np.array([-math.sin(h), math.cos(h)])
    edge = 0.0
    for O, x in others:
        a = abs(wrap(arriving(O, x) + math.pi - h))
        if a > math.radians(152):  # the same street going on
            continue
        for lat in (0, 2.2, -2.2):
            m = shapely.contains_xy(O["body"], *(p + n * lat).T) & (t < (14 if a < math.radians(28) else 40))
            if m.any():
                edge = max(edge, float(t[m][-1]) + 0.5)
    return edge


JOIN = [(74, 1995)]  # middles of short links that the traffic of another street runs over: the ends are one junction as well
while True:  # a link too short to hold a car between two junctions makes them one junction
    G, joined = arms_of(), 0
    for L in links:
        fa, fb = find(L["a"]), find(L["b"])
        if fa == fb or L["k"] == FAST or L["len"] >= 60 or len(G[fa]) < 3 or len(G[fb]) < 3:
            continue
        gap = L["len"] - sum(crossing_edge(L, e, [(O, x) for O, x in G[f] if O is not L and not inner(O)]) for e, f in ((0, fa), (1, fb)))
        mid = at(L["c"], L["s"], np.array([L["len"] / 2]))[0]
        if gap < 13 or any(np.hypot(*(mid - q)) < 15 for q in JOIN):
            parent[fa] = fb
            joined += 1
    if not joined:
        break
log("links", len(links), "junctions", len(G))


# ---------------------------------------------------------- lights and stops --
def crossed(L, e, arms):
    """Do other streets cross the way of a car that arrives here?"""
    h = arriving(L, e)
    return any(O is not L and not inner(O) and math.radians(28) < abs(wrap(arriving(O, x) - h)) < math.radians(152) for O, x in arms)


tips = {n for L in links for n in (L["a"], L["b"])}
G = arms_of()
pos = {}  # middle of each junction
for f, arms in G.items():
    pos[f] = np.mean([L["c"][-1 if e else 0] for L, e in arms], 0)

# Junctions with lights: a mapped signal belongs to the nearest one where streets cross.
lit = set()
_p = [(f, L["c"][-1 if e else 0]) for f, arms in G.items() for L, e in arms if len({(O["i"], x) for O, x in arms if not inner(O)}) >= 3 and not any(O["k"] == FAST for O, _x in arms)]
_tree = shapely.STRtree(shapely.points([q for _f, q in _p]))
for _i, x, y, t in osm["nodes"]:
    if t.get("highway") == "traffic_signals" and content.contains(shapely.Point(x, y)):
        near = _tree.query(shapely.Point(x, y), predicate="dwithin", distance=28)
        if len(near):
            lit.add(_p[min(near, key=lambda k: np.hypot(*(_p[k][1] - (x, y))))][0])

signed, all_way = set(), set()  # (link, end) with a stop sign; junctions where everyone stops
for i, x, y, t in osm["nodes"]:
    if t.get("highway") not in ("stop", "give_way") or not content.contains(shapely.Point(x, y)):
        continue
    if i in tips and deg[i] >= 3:
        if t.get("stop") != "minor":
            all_way.add(find(i))
        continue
    q = shapely.Point(x, y)
    L = links[int(link_tree.nearest(q))]
    if L["line"].distance(q) > 2.5:
        continue
    u, d = L["line"].project(q), t.get("direction")
    sp = span_at(L, u)
    e = int(sp["f"]) if sp["r"]["oneway"] else int((d == "forward") == sp["f"]) if d in ("forward", "backward") else int(u > L["len"] / 2)
    signed.add((L["i"], e))

# Light programs of 60 seconds. A light is one byte: the program in the low three bits, and when it starts, in steps of 60/32 s, above.
# 0 and 1: two streets with equal shares; 2, 3, 4: three streets; 5 and 6: a main street and a small one.
PROGRAMS = 7
ctrl, light = {}, {}  # (link, end) -> what cars arriving there have to do, and the byte of their light
phases = {}  # junction -> {(link, end): which of its streets the arm belongs to}, with every arm, also those that only lead away


def streets_at(arms):
    """The arms of a junction as streets: two arms opposite each other, or of one name, belong together. At most three."""
    out = [(L, e) for L, e in arms if not inner(L)]
    h = [arriving(L, e) for L, e in out]
    group = list(range(len(out)))
    opposite = sorted((abs(abs(wrap(h[a] - h[b])) - math.pi) - (0.5 if out[a][0]["name"] and out[a][0]["name"] == out[b][0]["name"] else 0.0), a, b) for a in range(len(out)) for b in range(a))
    size = Counter()
    for off, a, b in opposite:
        if off < math.radians(36) and group[a] != group[b] and size[group[a]] + size[group[b]] < 2:  # the best partner first
            g0, g1 = group[a], group[b]
            size[g0] += 2 + size.pop(g1, 0)
            group = [g0 if q == g1 else q for q in group]
    for a in range(len(out)):  # both carriageways of a divided street, and slip roads
        for b in range(a):
            if group[a] != group[b] and abs(wrap(h[a] - h[b])) < math.radians(60 if out[a][0]["name"] and out[a][0]["name"] == out[b][0]["name"] else 20):
                group = [group[b] if q == group[a] else q for q in group]
    return out, h, group


for f, arms in G.items():
    come = [(L, e) for L, e in arms if not inner(L) and L["go"][0 if e else 1]]
    if any(L["k"] == FAST for L, _e in arms) or all(kind_at(L, e) == RAMP for L, e in arms):
        ctrl.update({(L["i"], e): MERGE for L, e in come})
        continue
    if f in lit:
        out, h, group = streets_at(arms)
        first = {}
        for (L, e), g in zip(out, group):
            first.setdefault(g, []).append((L, e))
        # The streets that see traffic, the widest first; arms that nobody comes from go with the street next to them.
        busy = sorted((g for g in first if any((L["i"], e) in {(O["i"], x) for O, x in come} for L, e in first[g])), key=lambda g: (-max(RANK[L["k"]] for L, _e in first[g]), -len(first[g]), g))
        while len(busy) > 3:  # what is left over goes with the street whose direction is nearest
            g = busy.pop()
            a = np.mean([[math.cos(2 * h[k]), math.sin(2 * h[k])] for k in range(len(out)) if group[k] == g], 0)
            to = max(busy, key=lambda q: float(a @ np.mean([[math.cos(2 * h[k]), math.sin(2 * h[k])] for k in range(len(out)) if group[k] == q], 0)))
            group = [to if q == g else q for q in group]
        if not busy:
            continue
        turn = {g: k for k, g in enumerate(busy)}
        rank = [max(RANK[L["k"]] for L, _e in first[g]) for g in busy]
        prog = [2, 3, 4] if len(busy) == 3 else [5, 6] if len(busy) == 2 and rank[0] == RANK[MAIN] and rank[1] <= RANK[DRIVE] else [0, 1]
        x, y = pos[f]
        start = int(round((x - y) / 12.0 / 60 * 32)) % 32  # a green wave: the start travels with the traffic
        phases[f] = {}
        for (L, e), g in zip(out, group):
            k = turn.get(g)
            if k is None:  # nobody comes from there: it counts with the street it is closest to in direction
                k = min(range(len(busy)), key=lambda j: min(abs(math.sin(arriving(L, e) - arriving(O, z))) for O, z in first[busy[j]]))
            phases[f][L["i"], e] = prog[k] | start << 3
        for L, e in come:
            ctrl[L["i"], e], light[L["i"], e] = SIGNAL, phases[f][L["i"], e]
        continue
    sign = {(L["i"], e) for L, e in come if (L["i"], e) in signed}
    top = max((RANK[L["k"]] for L, _e in come), default=0)
    streets = {L["name"] or L["i"] for L, _e in arms if not inner(L)}
    for L, e in come:
        q = (L["i"], e)
        if not crossed(L, e, arms):
            ctrl[q] = STOPS if q in sign and len(come) > 2 else FREE
        elif f in all_way or q in sign:
            ctrl[q] = STOPS
        else:  # nothing mapped here: the smaller street stops, and two small ones both do
            ctrl[q] = STOPS if not sign and (RANK[L["k"]] < top or top <= RANK[DRIVE] and len(streets) > 1) else FREE
log("controls", {k: sum(v == c for v in ctrl.values()) for c, k in enumerate(("free", "stop", "signal", "merge"))}, "junctions with lights", len(phases), "of them with three streets", sum(any(v & 7 == 4 for v in q.values()) for q in phases.values()))

# --------------------------------------------------- crosswalks and stop lines --
walk_lines = [(g, t) for _w, g, _refs, t, _c in osm["lines"] if (t.get("footway") == "crossing" or t.get("path") == "crossing" or t.get("cycleway") == "crossing") and t.get("tunnel") in (None, "no") and t.get("bridge") in (None, "no")]
walk_tree = shapely.STRtree([g for g, _t in walk_lines])
begin, zebra = {}, {}  # (link, end) -> (where a car stops, first point of departing cars), as distances from that end; crosswalks there
STOP_GAP, STOP_BAR = 1.2, 0.45  # from the crosswalk to the bar, and how thick that is
for f, arms in G.items():
    for L, e in arms:
        if inner(L):
            continue
        q = (L["i"], e)
        others = [(O, x) for O, x in arms if O is not L and not inner(O)]
        kinds = {kind_at(O, x) for O, x in others} | {kind_at(L, e)}
        if not others:
            begin[q] = (1.0, 1.0)
        elif FAST in kinds or kinds == {RAMP}:
            t = 26.0 if L["k"] == FAST else 18.0
            big = [O for O, _x in others if O["k"] == FAST]
            if kind_at(L, e) == RAMP and big:  # a ramp is a road of its own once it has left the outer lane
                g = shapely.LineString(L["c"] if e == 0 else L["c"][::-1])
                u = np.arange(min(15, g.length * 0.3), min(110, g.length * 0.6) + 1, 2.0)
                far = shapely.distance(shapely.line_interpolate_point(g, u), shapely.union_all([O["line"] for O in big])) > max(s["half"] for O in big for s in O["spans"]) - 2
                t = float(u[far.argmax()] if far.any() else u[-1])
            begin[q] = (min(t, L["len"] * 0.42),) * 2
        else:
            h = arriving(L, e)
            cross = [(O, x) for O, x in arms if inner(O) and math.radians(28) < abs(wrap(arriving(O, x) - h)) < math.radians(152)]  # streets inside a wide junction
            edge = crossing_edge(L, e, others + cross)
            if ctrl.get(q) == FREE and not any(math.radians(28) < abs(wrap(arriving(O, x) - h)) < math.radians(152) for O, x in others):
                begin[q] = (min(4.0, L["len"] * 0.3),) * 2
                continue
            g = shapely.LineString(L["c"] if e == 0 else L["c"][::-1])
            lo, hi, Z = edge - 3.5, edge + (24 if ctrl.get(q) == SIGNAL else 13), []
            for w in walk_tree.query(g, predicate="intersects"):
                x = g.intersection(walk_lines[w][0])
                if any(p.geom_type == "Point" and lo <= g.project(p) <= hi for p in getattr(x, "geoms", [x])):
                    Z.append(walk_lines[w][0].buffer(1.55, cap_style="flat"))
            zebra[q] = Z
            stop = edge + (2.0 if L["k"] in (SIDE, DRIVE) else 3.0)
            begin[q] = (stop, max(edge + 1.5, min(stop, edge + 5.0)))


def beyond(L, e, lat, w=0.95):
    """Distance from an end of a link to the far side of its crosswalks along a line `lat` metres left of the middle (of a to b), or 0."""
    Z = zebra.get((L["i"], e), [])
    if not Z:
        return 0.0
    u = np.arange(0, min(L["len"] * 0.6, 48), 0.25)
    t = L["len"] - u if e else u
    c, n, far = at(L["c"], L["s"], t), at(L["n"], L["s"], t), 0.0
    c = c + n * (lat(t)[:, None] if callable(lat) else lat)
    for z in Z:
        for x in (-w, 0, w) if w else (0,):
            m = shapely.contains_xy(z, *(c + n * x).T)
            if m.any():
                far = max(far, float(u[m][-1]))
    return far


# ----------------------------------------------------- lines along a whole link --
def ease(L, vals):
    """Breakpoints (distance, offset) from one offset per span, with a gentle change between spans."""
    out = [(0.0, vals[0])]
    for q, a, b in zip(L["spans"][1:], vals, vals[1:]):
        if abs(a - b) > 0.02:
            u = q["s0"]
            w = 30 + 25 * abs(a - b) if L.get("k") == FAST else 6 + 9 * abs(a - b)
            w = max(2.0, min(w, 2 * u - 2, 2 * (L["len"] - u) - 2))
            out += [(u + (f - 0.5) * w, a + (b - a) * v) for f, v in ((0.0, 0.0), (0.25, 0.156), (0.5, 0.5), (0.75, 0.844), (1.0, 1.0)) if u + (f - 0.5) * w > out[-1][0] + 0.05]
    return out + [(L["len"], out[-1][1])]


def offset(line, t):
    return np.interp(t, [q[0] for q in line], [q[1] for q in line])


def beside(L, t, off):
    """Points `off` metres left of the middle line of a link at distances t along it."""
    return at(L["c"], L["s"], t) + at(L["n"], L["s"], t) * np.broadcast_to(np.asarray(off, float), np.shape(t))[:, None]


bars = {}  # (link, end) -> the bar cars stop at: lateral offsets of its two ends (left of a to b), and how far each is from the end of the link
for q, c in ctrl.items():
    L, e = links[q[0]], q[1]
    if c not in (STOPS, SIGNAL) or inner(L):
        continue
    d = 0 if e else 1  # the direction of travel of those who arrive
    sp = L["spans"][-1 if e else 0]
    S, sg = section(sp["r"]), 1 if sp["f"] else -1
    u = np.array([max(0.0, L["len"] - begin[q][0]) if e else min(L["len"], begin[q][0])])
    wl, wr = (float(v[0]) for v in curbs(L, u))
    mid = (wl - wr) / 2
    if sp["r"]["oneway"]:
        a, b = wl - 0.25, -wr + 0.25
        if d:
            a, b = b, a
    else:
        a, b = mid + sg * S.get("middle", 0.0), (-wr + 0.25) if d == 0 else wl - 0.25
        if S["both"] is not None:
            a += (-1.3 if d == 0 else 1.3) * -1  # the middle lane belongs to those who turn left here
        a += 0.3 if d == 1 else -0.3
    lat = np.linspace(a, b, 5)
    far = np.array([beyond(L, e, float(x), 0) for x in lat])
    base = begin[q][0]
    if (far > 0).sum() >= 2:
        k = np.polyfit(np.arange(5)[far > 0], far[far > 0], 1) if (far > 0).sum() > 2 else np.array([0.0, far.max()])
        d0, d1 = float(np.polyval(k, 0)), float(np.polyval(k, 4))
        if abs(d0 - d1) > 3.2:  # a slanting crosswalk: straight across, behind all of it
            d0 = d1 = float(far.max())
        d0, d1 = d0 + STOP_GAP, d1 + STOP_GAP
    else:
        d0 = d1 = base
    most = L["len"] * 0.45
    bars[q] = (a, b, min(d0, most), min(d1, most))


def stops_at(L, e, lat):
    """How far from the end of a link the bar is for a lane at an offset."""
    q = bars.get((L["i"], e))
    if q is None:
        return begin[L["i"], e][0]
    f = np.clip((lat - q[0]) / (q[1] - q[0]) if abs(q[1] - q[0]) > 0.01 else 0.5, 0, 1)
    return float(q[2] + (q[3] - q[2]) * f)


def block(L, more=0.0):
    """The lanes of an expressway or a ramp as an area, without the shoulders."""
    t = np.unique(np.concatenate([L["s"], np.arange(0, L["len"], 6.0), [L["len"]]]))
    wl, wr = curbs(L, t)
    sides = []
    for k in (0, 1):
        vals = [(-1 if not q["f"] else 1) * section(q["r"])["edge"][k if q["f"] else 1 - k] for q in L["spans"]]
        sides.append(beside(L, t, (wl - wr) / 2 + offset(ease(L, vals), t) + (more if k == 0 else -more)))
    g = shapely.Polygon(np.vstack([sides[0], sides[1][::-1]]))
    return g if g.is_valid else g.buffer(0)
