"""Everything that stands at the curb: lights, signs, lamps, hydrants, bus stops, bike docks, mailboxes, columns, and parked cars.

What the map knows (bus stops, bike docks, benches, bike racks, mailboxes, 290 lamps, 90 hydrants) is put at the nearest place where
it can stand. Lights and stop signs stand where network.py says that cars wait. The rest is placed by rule. Nothing is put on
pavement, into a wall, a tree, a crosswalk, the way of people on the sidewalk, or something else. Cars park where a street has room
for them and people live or work along it, never on ramps, bridges, in junctions, at hydrants and bus stops, or across an alley.

Reads the trees from props.pkl (build_props.py) and adds the rest: {trees, props, high, cars, stops, walls}.
props: x, y, kind, heading of the front, variant. high: height above the lake of what stands on a bridge, else NaN.
"""
import math
import pickle
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import network as net
import numpy as np
import shapely
from common import CX0, CY1, NCX, NCY, WORK, Grid, content_polygon, log
from network import DRIVE, FAST, MAIN, MINOR, RAMP, SIDE, SIGNAL as BY_LIGHT, STOPS

LAMP, SIGNAL, STOP, BENCH, BUS, HYDRANT, DIVVY, BIKERACK, BIN, COLUMN, SHELTER, FLAG, BUOY, PIER, MAILBOX = range(15)
NAMES = "lamp signal stop bench bus hydrant divvy bikerack bin column shelter flag buoy pier mailbox".split()
rng = np.random.default_rng(1871)
T0 = time.time()
region = content_polygon()
shapely.prepare(region)
load = lambda n: pickle.loads((WORK / n).read_bytes())  # noqa: E731
osm, P, D, B = net.osm, load("props.pkl"), load("decks.pkl"), load("buildings2.pkl")
trees = P["trees"]

# ------------------------------------------------------------------ what is where --
RAS = np.zeros((NCY * 512, NCX * 512), np.uint8)  # surface class at 0.5 m
for q in (WORK / "ground").glob("*.npz"):
    i, j = map(int, q.stem.split("_"))
    RAS[j * 512: j * 512 + 512, i * 512: i * 512 + 512] = np.load(q)["ras"]
lut = lambda *ks: np.isin(np.arange(256), ks)  # noqa: E731
ROAD = lut(K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN)
DRY = ~(ROAD | lut(K.NONE, K.ALLEY, K.SERVICE, K.PARKING, K.TRACK, K.COURT, K.POOL, K.INFIELD, K.BALLAST, *K.WATER))  # where a thing may stand
CURBSIDE = DRY & ~lut(K.BUILDING)
x0_, y1_, res_ = np.load(WORK / "dem_meta.npy")
dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0_, y1_, res_)


def cls(p):
    p = np.asarray(p, float)
    return RAS[np.clip(((CY1 - p[..., 1]) * 2).astype(int), 0, RAS.shape[0] - 1), np.clip(((p[..., 0] - CX0) * 2).astype(int), 0, RAS.shape[1] - 1)]


houses = [b["poly"] for b in B if b["style"] != 15]
walls = shapely.STRtree(houses)
canopies = shapely.STRtree([b["poly"] for b in B if b["style"] == 15])
garage = {i for i, b in enumerate(b for b in B if b["style"] != 15) if b["style"] == 0}
overhead = [d for d in D["decks"] if d["kind"] != "platform"]
roofed = shapely.union_all([shapely.union_all(shapely.polygons(d["tri"]), grid_size=0.02) for d in D["decks"]]).buffer(0.3)  # bridges, footbridges, platforms
shapely.prepare(roofed)
rail = shapely.union_all([shapely.LineString(r["xy"]) for r in D["rails"] if r["el"].any()])
raised = rail.buffer(3.6)  # what is tall would stand in the L
level_rail = shapely.union_all([shapely.LineString(r["xy"]) for r in D["rails"] if not r["el"].any()]).buffer(2.6)
for g in (raised, level_rail):
    shapely.prepare(g)
sidewalks = [g for _w, g, _refs, t, _c in osm["lines"] if t.get("footway") == "sidewalk" or t.get("highway") in ("footway", "path", "cycleway") and t.get("footway") != "crossing"]
walk_tree = shapely.STRtree(sidewalks)
cross_tree = shapely.STRtree([g for g, _t in net.walk_lines])
unit = lambda v: v / np.maximum(np.hypot(v[..., 0], v[..., 1]), 1e-9)[..., None]  # noqa: E731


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
for x, y, h, _r in trees[:, :4]:
    room.add(x, y, min(0.42, 0.1 + h * 0.018))
AROUND = np.array([(0, 0)] + [(math.cos(a), math.sin(a)) for a in np.arange(8) * math.pi / 4])


def stand(p, r=0.2, clear=0.35, wall=0.35, way=0.45, tall=False, cross=0.9):
    """Can something of radius r stand here? `clear`: distance to other things, `wall` to walls, `way` to the middle of a sidewalk."""
    x, y = float(p[0]), float(p[1])
    if not DRY[cls(np.array([x, y]) + AROUND * (r + 0.1))].all() or not room.free(x, y, r + clear):
        return False
    q = shapely.Point(x, y)
    if len(walls.query(q, predicate="dwithin", distance=r + wall)) or shapely.contains_xy(roofed, x, y) or not region.contains(q):
        return False
    if len(cross_tree.query(q, predicate="dwithin", distance=r + cross)) or way and len(walk_tree.query(q, predicate="dwithin", distance=r + way)):
        return False
    h = dem.bilinear(x + np.array([-0.5, 0.5, 0, 0]), y + np.array([0, 0, -0.5, 0.5]))
    if h.max() - h.min() > 0.3:  # on a bank
        return False
    return not (tall and (shapely.contains_xy(raised, x, y) or len(canopies.query(q, predicate="dwithin", distance=1.0))))


props, high = [], []


def put(x, y, kind, ang=0.0, var=0, r=0.25, z=math.nan):
    props.append((float(x), float(y), kind, float(ang) % (2 * math.pi), int(var)))
    high.append(z)
    room.add(float(x), float(y), r)
    cnt[NAMES[kind]] += 1


cnt = Counter()

# -------------------------------------------------------- columns under tracks and bridges --
rail_lines = [r for r in D["rails"] if r["el"].any()]
colp = []
for r in rail_lines:
    xy, z, el, dm = r["xy"], r["z"], r["el"], r["dem"]
    d = unit(np.gradient(xy, axis=0))
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    for k in range(1, len(xy) - 1, 3):
        if not el[k] or z[k] - dm[k] < 3.6:
            continue
        for sg in (1, -1):
            q = xy[k] + n[k] * sg * 1.9
            c = cls(q + AROUND * 0.45)
            if ROAD[c].any() or np.isin(c, (K.SERVICE, K.TRAIL)).any() or not region.contains(shapely.Point(q)) or len(walls.query(shapely.Point(q), predicate="dwithin", distance=0.45)) or len(cross_tree.query(shapely.Point(q), predicate="dwithin", distance=1.0)):
                continue
            colp.append((*q, min(25.5, z[k] - 1.3 - float(dem.bilinear(*q))), math.atan2(d[k, 1], d[k, 0])))
colp = np.array(colp)
cell = set()  # two tracks share columns: thin out near-duplicates
for k in np.argsort(colp[:, 0]):
    q = (round(colp[k, 0] / 2.6), round(colp[k, 1] / 2.6))
    if any((q[0] + a, q[1] + b) in cell for a in (-1, 0, 1) for b in (-1, 0, 1)):
        continue
    cell.add(q)
    put(colp[k, 0], colp[k, 1], COLUMN, colp[k, 3], int(colp[k, 2] * 10), 0.5)
# Piers under road bridges, every 20 m, kept off the lanes below.
dv = np.vstack([np.column_stack([d["tri"].reshape(-1, 2), d["z"].ravel()]) for d in D["decks"] if d["kind"] in ("road", "motorway")])
dvt = shapely.STRtree(shapely.points(dv[:, :2]))
for r in net.all_roads:
    g = r["geom"]
    if not r["bridge"] or g.length < 14 or not region.intersects(g):
        continue
    for s in np.arange(6, g.length - 4, 20):
        p, a, b = (shapely.get_coordinates(g.interpolate(v))[0] for v in (s, s - 0.5, s + 0.5))
        dd = unit(b - a)
        n = np.array([-dd[1], dd[0]])
        for o in np.arange(-r["wr"] + 1.2, r["wl"], 6.5):
            q = p + n * o
            near = dvt.query(shapely.Point(q), predicate="dwithin", distance=6)
            c = cls(q + AROUND * 0.7)
            if not len(near) or ROAD[c].any() or np.isin(c, (K.SERVICE, K.TRAIL, K.PATH, K.ALLEY)).any() or len(walls.query(shapely.Point(q), predicate="dwithin", distance=0.6)) or not room.free(*q, 1.2):
                continue
            h = float(np.median(dv[near, 2])) - 1.0 - float(dem.bilinear(*q))
            if h > 2.4:
                put(*q, PIER, math.atan2(dd[1], dd[0]), min(250, int(h * 10)), 0.6)


# ------------------------------------------------------------------ along the curbs --
def curb(L, side, t):
    """Points on the left (1) or right (-1) curb of a link at distances t, and the way out, onto the sidewalk."""
    t = np.atleast_1d(np.asarray(t, float))
    wl, wr = net.curbs(L, t)
    n = unit(net.at(L["n"], L["s"], t)) * side
    return net.beside(L, t, wl if side == 1 else -wr), n


taken = defaultdict(list)  # (link, side) -> stretches where nobody may park: from, to
streets = [L for L in net.links if not net.inner(L) and L["k"] not in (FAST, RAMP)]
stops = []


def end_of(L, e):
    """How far from an end of a link things at the curb may begin: behind the bar or the corner."""
    q = (L["i"], e)
    b = net.bars.get(q)
    return (max(b[2], b[3]) + net.STOP_BAR if b else net.begin.get(q, (1, 1))[1]) if L["a"] != L["b"] else 1.0


def nearest_street(x, y, reach=26):
    """The street a mapped thing belongs to: the one whose curb is closest, and the side."""
    best = None
    for k in net.link_tree.query(shapely.Point(x, y), predicate="dwithin", distance=reach):
        L = net.links[int(k)]
        if net.inner(L) or L["k"] in (FAST, RAMP):
            continue
        u = float(L["line"].project(shapely.Point(x, y)))
        c, n = net.at(L["c"], L["s"], np.array([u]))[0], unit(net.at(L["n"], L["s"], np.array([u])))[0]
        lat = float((np.array([x, y]) - c) @ n)
        wl, wr = (float(v[0]) for v in net.curbs(L, u))
        off = abs(lat) - (wl if lat > 0 else wr)
        if best is None or abs(off) < abs(best[4]):
            best = (L, u, 1 if lat > 0 else -1, lat, off)
    return best


# Lights: for every street that arrives at one, a mast at the far right corner, with its arm over the lanes.
for (i, e), code in sorted(net.light.items()):
    L = net.links[i]
    if (i, e) not in net.ctrl or net.ctrl[i, e] != BY_LIGHT:
        continue
    h, right = net.arriving(L, e), -1 if e else 1
    u, o = np.array([math.cos(h), math.sin(h)]), np.array([math.sin(h), -math.cos(h)])
    d0 = net.stops_at(L, e, 0.0)
    p0 = curb(L, right, L["len"] - d0 if e else d0)[0][0] + o * 0.95
    spot = None
    for s in np.arange(d0 + 2, d0 + 40, 0.5):
        for a in (0, 0.7, 1.5, 2.5, -0.8, -1.8, 3.5):
            q = p0 + u * s + o * a
            if stand(q, 0.25, 0.5, 0.3, 0.2, True, 0.5) and ROAD[cls(q - o * np.arange(1.5, 7, 0.5)[:, None])].any():
                spot = q
                break
        if spot is not None:
            break
    if spot is None:
        for s in np.arange(1, -9, -0.5):  # the near corner then
            for a in (0, 0.7, 1.5, 2.5):
                q = p0 + u * s + o * a
                if spot is None and stand(q, 0.25, 0.4, 0.25, 0, True, 0.4):
                    spot = q
    if spot is None:
        cnt["no place for a light"] += 1
        continue
    put(*spot, SIGNAL, h + 0.75 * math.pi, code, 0.45)
    if L["k"] in (MAIN, MINOR):
        put(*spot, LAMP, h + math.pi / 2, 2, 0.3)

# Stop signs at the right-hand curb, a step before the bar.
for (i, e), c in sorted(net.ctrl.items()):
    L = net.links[i]
    if c != STOPS or L["len"] < 9 or net.inner(L):
        continue
    h, right, d0 = net.arriving(L, e), -1 if e else 1, max(net.bars[i, e][2:]) if (i, e) in net.bars else net.begin[i, e][0]
    near = [(s, out) for s in (0.4, 1.2, 2.2, -0.4, 3.4, 5.0, 7.0, -1.4) for out in (0.7, 1.1, 1.6)]
    for side, s, out, tight in [(right, *q, False) for q in near] + [(right, *q, True) for q in near] + [(-right, *q, True) for q in near] + [(sd, s, 0.5, True) for sd in (right, -right) for s in (9.0, 11.0, 13.0)]:
        d = min(d0 + s, L["len"] * 0.6)
        q, n = (v[0] for v in curb(L, side, L["len"] - d if e else d))
        if stand(q + n * out, *((0.05, 0.12, 0.15, 0.1, False, 0.2) if tight else (0.1, 0.45, 0.3, 0.3, False, 0.5))):
            put(*(q + n * out), STOP, h + math.pi, 0, 0.3)
            break
    else:
        cnt["no place for a stop sign"] += 1

# Bus stops: the pole where the front of the bus stops, the shelter behind it.
for _i, x, y, t in osm["nodes"]:
    if t.get("highway") != "bus_stop" or not region.contains(shapely.Point(x, y)):
        continue
    got = nearest_street(x, y)
    if got is None:
        continue
    L, u, side, _lat, _off = got
    d = 0 if side == -1 else 1
    if not L["go"][d]:
        d = 1 - d
    s, l = (u if d == 0 else L["len"] - u), L["len"]
    last, first = l - end_of(L, 1 if d == 0 else 0) - 1.6, end_of(L, 0 if d == 0 else 1) + 15
    s = min(max(s, first), last) if first < last else max(3.0, last)
    shelter, spot = t.get("shelter") == "yes", None
    for ds in (0, -1, 1, -2, 2, -3, 3, -4.5, 4.5, -6, 6, -8, 8):
        v = s + ds
        if not 2 < v < min(l - 2, last + 0.5):
            continue
        q, n = (w[0] for w in curb(L, side, v if d == 0 else l - v))
        for out in (1.0, 0.7, 1.4):
            p = q + n * out
            if not stand(p, 0.1, 0.4, 0.3, 0.3):
                continue
            along = np.array([-n[1], n[0]])  # to the right of someone who looks at the street from here
            var = 0
            if shelter and out >= 1.0:
                for k, sg in ((1, 1), (2, -1)):
                    m = p + along * sg * 2.6 + n * 0.1
                    if all(stand(m + along * a + n * b, 0.15, 0.25, 0.5 if b > 0 else 0.2, 0, False, 1.0) for a in (-1.9, -0.6, 0.7, 1.9) for b in (-0.65, 0.65)):
                        var = k
                        break
            if spot is None or var:
                spot = (p, n, along, var, v)
            if var or not shelter:
                break
        if spot and (spot[3] or not shelter):
            break
    if spot is None:
        cnt["no place for a bus stop"] += 1
        continue
    p, n, along, var, v = spot
    put(*p, BUS, math.atan2(-n[1], -n[0]), var, 0.3)
    if var:
        for a in (-1.7, -0.6, 0.6, 1.7):
            room.add(*(p + along * (2.6 if var == 1 else -2.6) + along * a), 0.9)
    stops.append((L["i"], d, v, float(p[0]), float(p[1]), var))
    lo, hi = v - 25, v + 9  # room for a bus to come in to the curb and to get out again
    taken[L["i"], side].append((lo, hi) if d == 0 else (l - hi, l - lo))

# Bike docks: along the curb on the sidewalk where it is wide enough, else in the parking lane.
for _i, x, y, t in osm["nodes"]:
    if t.get("amenity") != "bicycle_rental" or not region.contains(shapely.Point(x, y)):
        continue
    try:
        n_ = min(40, int(float(t.get("capacity", 15))))
    except ValueError:
        n_ = 15
    n_ = max(6, min(16, n_))
    half, got, done = n_ * 0.45 + 0.7, nearest_street(x, y, 24), False
    if got and got[4] < 9:
        L, u, side, _lat, off = got
        lo, hi = end_of(L, 0) + 2 + half, L["len"] - end_of(L, 1) - 2 - half
        for du in (0, 3, -3, 6, -6, 9, -9, 13, -13, 18, -18, 24, -24):
            v = min(max(u, lo), hi) + du
            if done or not lo <= v <= hi:
                continue
            (a, b, c), n = curb(L, side, [v - half, v, v + half])[0], curb(L, side, v)[1][0]
            along = unit(c - a)
            if abs((b - (a + c) / 2) @ n) > 0.35:
                continue
            n = np.array([-along[1], along[0]]) * math.copysign(1, np.array([-along[1], along[0]]) @ n)
            steps = np.arange(-half, half + 0.1, 0.8)
            on_walk = all(stand(b + along * s + n * o, 0.1, 0.25, 0.3, 0, False, 1.2) for s in steps for o in (0.45, 1.4, 2.0))
            if on_walk:
                put(*(b + n * 1.75), DIVVY, math.atan2(-n[1], -n[0]), n_, 0.5)
            else:
                strip = np.array([b + along * s - n * o for s in steps for o in (0.4, 1.2, 1.9)])
                wide = 2 * float(np.mean([q["half"] for q in L["spans"]]))
                if not ROAD[cls(strip)].all() or wide < 9 or L["k"] not in (MAIN, MINOR, DRIVE, SIDE) or shapely.contains_xy(roofed, *strip.T).any() or any(a_ < v + half and b_ > v - half for a_, b_ in taken[L["i"], side]):
                    continue
                put(*(b - n * 0.42), DIVVY, math.atan2(-n[1], -n[0]), n_ + 64, 0.3)
                taken[L["i"], side].append((v - half - 1, v + half + 1))
            for s in steps:
                room.add(*(b + along * s + n * (1.3 if on_walk else -0.9)), 1.0)
            done = True
    elif DRY[cls(np.array([[x, y]]) + AROUND * 1.5)].all():
        k = net.link_tree.query_nearest(shapely.Point(x, y))[0]
        L = net.links[int(k)]
        h = net.heading(L["c"], L["s"], float(L["line"].project(shapely.Point(x, y))))
        along = np.array([math.cos(h), math.sin(h)])
        n = np.array([-along[1], along[0]])
        for q in [np.array([x, y]) + AROUND[k % 9] * (k // 9) * 1.5 for k in range(60)]:
            if all(stand(q + along * s + n * o, 0.1, 0.25, 0.4, 0, False, 1.2) for s in np.arange(-half, half + 0.1, 0.9) for o in (-0.6, 0.5, 1.4)):
                put(*q, DIVVY, math.atan2(n[1], n[0]), n_, 0.5)
                for s in np.arange(-half, half + 0.1, 0.8):
                    room.add(*(q + along * s + n * 0.4), 1.0)
                done = True
                break
    if not done:
        cnt["no place for a bike dock"] += 1

# Small things from the map: to the edge of the sidewalk if they are by a street, or to the nearest free spot.
SMALL = {BENCH: 0.75, HYDRANT: 0.2, BIKERACK: 0.4, BIN: 0.32, MAILBOX: 0.35, LAMP: 0.15}
lamps, hydrants = [], []
for _i, x, y, t in osm["nodes"]:
    am = t.get("amenity")
    kind = LAMP if t.get("highway") == "street_lamp" else BENCH if am == "bench" else HYDRANT if t.get("emergency") == "fire_hydrant" else BIKERACK if am == "bicycle_parking" else BIN if am in ("waste_basket", "recycling") else MAILBOX if am == "post_box" else None
    if kind is None or not region.contains(shapely.Point(x, y)):
        continue
    r, got = SMALL[kind], nearest_street(x, y)
    p, face = np.array([x, y]), 0.0
    if got:
        L, u, side, _lat, off = got
        q, n = (v[0] for v in curb(L, side, u))
        face = math.atan2(-n[1], -n[0])
        if off < 1.6 and kind != BENCH or off < 0.9:
            p = q + n * (0.95 if kind in (BENCH, BIKERACK) else 0.6)
    if kind == BENCH and str(t.get("direction", "")).replace(".", "").isdigit():
        face = math.pi / 2 - math.radians(float(t["direction"]))
    if kind == MAILBOX:
        face += math.pi  # one posts from the sidewalk
    ring = [p] + [p + np.array([math.cos(a), math.sin(a)]) * d for d in (0.5, 1.0, 1.6, 2.4, 3.4) for a in np.arange(10) * 0.6283]
    for q in ring:
        if kind == BENCH:
            b = np.array([-math.sin(face), math.cos(face)])
            ok = all(stand(q + b * a, 0.25, 0.2, 0.15, 0, False, 0.8) for a in (-0.75, 0, 0.75))
        else:
            ok = stand(q, r, 0.25, 0.25, 0.3 if kind != LAMP else 0, kind == LAMP)
        if ok:
            put(*q, kind, face, 0, r + 0.1)
            (lamps if kind == LAMP else hydrants).append(tuple(q)) if kind in (LAMP, HYDRANT) else None
            break
    else:
        cnt[f"no place for a {NAMES[kind]}"] += 1


def spaced(L, side, ds, out, r, clear, tall=False, far=()):
    """The first free place at the curb close to a wanted distance along a link."""
    for d in ds:
        if not 0 < d < L["len"]:
            continue
        q, n = (v[0] for v in curb(L, side, d))
        k = cls(q + n * np.array([[0.7], [1.5]]))
        if not CURBSIDE[k].all():
            continue
        for o in out:
            p = q + n * o
            if stand(p, r, clear, 0.3, 0.35, tall) and all(math.hypot(p[0] - a, p[1] - b) > dist for a, b, dist in far):
                return p, n
    return None


# Hydrants: about one for every block of a street.
H = [tuple(q) for q in hydrants]
for L in sorted(streets, key=lambda L: -L["len"]):
    if L["len"] < 60 or L["k"] == RAMP:
        continue
    m = max(1, round(L["len"] / 190))
    for k in range(m):
        side = 1 if (L["i"] + k) % 2 else -1
        d = L["len"] * (k + 0.32 + 0.3 * rng.random()) / m
        if min((math.hypot(net.at(L["c"], L["s"], np.array([d]))[0][0] - a, net.at(L["c"], L["s"], np.array([d]))[0][1] - b) for a, b in H), default=99) < 85:
            continue
        lo, hi = end_of(L, 0) + 6, L["len"] - end_of(L, 1) - 6
        got = spaced(L, side, [v for v in (d + s for s in (0, 2, -2, 4, -4, 7, -7, 11, -11)) if lo < v < hi], (0.5, 0.7), 0.15, 0.5)
        if got:
            p, n = got
            put(*p, HYDRANT, math.atan2(-n[1], -n[0]), 0, 0.3)
            H.append((float(p[0]), float(p[1])))
hydrants = H
hyd_tree = shapely.STRtree(shapely.points(np.array(hydrants)))

# Lamps: along main streets on both sides, along small ones in turns.
SPC = {MAIN: 34, MINOR: 38, DRIVE: 46, SIDE: 46}
have = [(x, y) for x, y, k, _a, _v in props if k == LAMP]
grid = defaultdict(list)
for q in have:
    grid[int(q[0] // 40), int(q[1] // 40)].append(q)


def dark(p, r):
    return all(math.hypot(q[0] - p[0], q[1] - p[1]) > r for i in (-1, 0, 1) for j in (-1, 0, 1) for q in grid.get((int(p[0] // 40) + i, int(p[1] // 40) + j), ()))


def lamp(p, ang, var, z=math.nan):
    put(*p, LAMP, ang, var, 0.25, z)
    grid[int(p[0] // 40), int(p[1] // 40)].append((float(p[0]), float(p[1])))


deck_tri, deck_z = (np.concatenate([d[k] for d in D["decks"] if d["kind"] in ("road", "motorway")]) for k in ("tri", "z"))
deck_tree = shapely.STRtree(shapely.polygons(deck_tri))


def deck_at(p):
    """Height of a road bridge at a point, or None."""
    for j in deck_tree.query(shapely.Point(p), predicate="intersects"):
        (ax, ay), (bx, by), (cx, cy) = deck_tri[j]
        d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        u, v = ((by - cy) * (p[0] - cx) + (cx - bx) * (p[1] - cy)) / d, ((cy - ay) * (p[0] - cx) + (ax - cx) * (p[1] - cy)) / d
        return float(deck_z[j] @ (u, v, 1 - u - v))
    return None


for L in sorted(streets, key=lambda L: (L["k"], L["i"])):
    sp, both = SPC[L["k"]], L["k"] == MAIN or L["k"] == MINOR and L["spans"][0]["half"] > 6.5
    lo, hi = net.begin.get((L["i"], 0), (0, 0))[1] + 1, L["len"] - net.begin.get((L["i"], 1), (0, 0))[1] - 1
    if hi - lo < 10:
        continue
    m = max(1, round((hi - lo) / sp))
    for k in range(m):
        d = lo + (hi - lo) * (k + 0.5) / m
        for side in ((1, -1) if both else (1 if (k + L["i"]) % 2 else -1,)):
            q = net.span_at(L, d)
            if q["r"]["bridge"]:
                p, n = (v[0] for v in curb(L, side, d))
                p = p + n * 0.75
                z = deck_at(p)
                if z is not None and dark(p, sp * 0.6):
                    lamp(p, math.atan2(-n[1], -n[0]), 1 if both else 0, z + 0.12)
                continue
            got = None
            for sd in (side,) if both else (side, -side):
                got = got or spaced(L, sd, [d + s for s in (0, 1.5, -1.5, 3, -3, 5, -5, 7.5, -7.5, 10, -10)], (0.7, 1.0), 0.15, 0.55, True)
            if got and dark(got[0], sp * 0.6 if both else sp * 0.55):
                lamp(got[0], math.atan2(-got[1][1], -got[1][0]), 1 if both else 0)

# Expressways: tall lamps with two arms on the wall in the middle, single ones along the ramps.
for i, side, line in load("paint.pkl")["walls"]:
    L = net.links[i]
    if L["k"] != FAST or side != (1 if L["go"][0] else -1):
        continue
    g = shapely.LineString(line)
    for s in np.arange(22, g.length, 52):
        p, a, b = (shapely.get_coordinates(g.interpolate(v))[0] for v in (s, s - 1, s + 1))
        if not dark(p, 38) or shapely.contains_xy(raised, *p):
            continue
        z, h = deck_at(p), float(dem.bilinear(*p))
        v = unit(b - a)
        if z is None and shapely.contains_xy(roofed, *p):
            continue
        lamp(p, math.atan2(v[0], -v[1]), 3, z if z is not None and z > h + 0.3 else math.nan)
for L in net.links:
    if L["k"] != RAMP or net.inner(L):
        continue
    side = -1 if L["go"][0] else 1
    for d in np.arange(20, L["len"] - 10, 44):
        got = spaced(L, side, [d + s for s in (0, 3, -3, 6, -6, 10, -10)], (0.9, 1.3), 0.15, 0.4, True) or spaced(L, -side, [d + s for s in (0, 3, -3)], (0.9, 1.3), 0.15, 0.4, True)
        if got and dark(got[0], 26):
            lamp(got[0], math.atan2(-got[1][1], -got[1][0]), 1)
log("things", dict(cnt), f"{time.time()-T0:.0f}s")

# ------------------------------------------------------------- parked cars --
HALF = [(2.375, 0.92), (2.325, 0.94), (2.075, 0.89), (2.85, 0.99), (2.55, 0.98), (2.95, 1.02)]  # the first six of CARS in src/world/palette.ts: a place of that size, in which one of several bodies stands


def kind_of(v):
    """How big the place of a car is. The same rule as in carOf in src/world/palette.ts, which picks the body that stands there."""
    return int(np.searchsorted((36, 72, 83, 91, 97), v * 7 % 100, side="right"))


cars, why = [], Counter()


boxes = defaultdict(list)


def fits(p, v, hl, hw, gap=0.15):
    """Is a car's place free of poles, trunks and other cars? If so it is taken."""
    c0, c1 = int(p[0] // 4), int(p[1] // 4)
    for i in range(c0 - 1, c0 + 2):
        for j in range(c1 - 1, c1 + 2):
            for x, y, r in room.g.get((i, j), ()):
                f, s = (x - p[0]) * v[0] + (y - p[1]) * v[1], (y - p[1]) * v[0] - (x - p[0]) * v[1]
                if math.hypot(max(0.0, abs(f) - hl), max(0.0, abs(s) - hw)) < r + gap:
                    return False
    c0, c1 = int(p[0] // 8), int(p[1] // 8)
    for i in range(c0 - 1, c0 + 2):
        for j in range(c1 - 1, c1 + 2):
            for q, w, l, b in boxes.get((i, j), ()):
                d = (q[0] - p[0], q[1] - p[1])
                if math.hypot(*d) > hl + l + 1:
                    continue
                apart = False
                for ax in (v, (-v[1], v[0]), w, (-w[1], w[0])):
                    mine = hl * abs(ax[0] * v[0] + ax[1] * v[1]) + hw * abs(-ax[0] * v[1] + ax[1] * v[0])
                    theirs = l * abs(ax[0] * w[0] + ax[1] * w[1]) + b * abs(-ax[0] * w[1] + ax[1] * w[0])
                    apart |= abs(d[0] * ax[0] + d[1] * ax[1]) > mine + theirs + gap
                if not apart:
                    return False
    boxes[c0, c1].append((p, v, hl, hw))
    return True


def parks(r, left, half_free):
    """May cars stand on a side of a road, and how? Gives None, 'parallel', 'diagonal' or 'perpendicular'."""
    t = r["tags"]
    if net.closed_to_walkers(r) or r["bridge"] or r["hw"] in ("primary_link", "secondary_link", "busway"):
        return None
    tag = t.get("parking:left" if left else "parking:right", t.get("parking:both"))
    how = t.get("parking:left:orientation" if left else "parking:right:orientation", t.get("parking:both:orientation", "parallel"))
    if tag in ("no", "separate"):
        return None
    if tag in ("diagonal", "perpendicular"):
        how = tag
    if tag in ("lane", "parallel", "street_side", "yes", "diagonal", "perpendicular", "on_kerb", "half_on_kerb"):
        return how if how in ("diagonal", "perpendicular") and half_free > 4.6 else "parallel"
    return "parallel" if half_free > 2.02 else None


def spare(r, left):
    """Pavement between the outermost lane and the curb."""
    half, S = (r["wl"] + r["wr"]) / 2, net.section(r)
    if r["hw"] not in net.MARKED:
        tot, even = 2 * half, sum(map(ord, r["name"] or "")) % 2 == 0  # the whole street on the same side
        if r["oneway"]:
            return 2.2 if tot > 7.5 or tot > 5.4 and left == even else 0
        return 2.2 if tot > 9.1 or tot > 7.0 and left == even else 0
    b = S["bike"][0 if left else 1]
    if b is not None:
        return half - abs(b) - 0.75
    go = [x for d in (0, 1) for x, _k in S["go"][d]]
    return half - (max(go) if left else -min(go)) - S["w"] / 2 + 0.25 if go else 0


park_areas = [g for _i, g, t in osm["areas"] if t.get("leisure") in ("park", "nature_reserve")]
park_tree = shapely.STRtree(park_areas)
shops = shapely.STRtree([b["poly"] for b in B if b.get("shop")])
paved = lut(K.ALLEY, K.SERVICE, K.PARKING)
for L in streets:
    l = L["len"]
    if l < 16:
        continue
    t = np.arange(0.25, l, 0.5)
    ends = [end_of(L, 0), end_of(L, 1)]
    for side in (1, -1):
        base, n = curb(L, side, t)
        ok = np.ones(len(t), bool)
        how, fill = np.empty(len(t), object), np.zeros(len(t))
        for q in L["spans"]:
            m = (t >= q["s0"]) & (t <= q["s1"])
            r, left = q["r"], (side == 1) == q["f"]
            h = parks(r, left, spare(r, left))
            how[m] = h
            ok[m] &= h is not None
            if h and m.any():
                mid = base[m][m.sum() // 2]
                walk = r["sl" if left else "sr"]
                near = len(walls.query(shapely.Point(mid), predicate="dwithin", distance=30)) > 0
                green = len(park_tree.query(shapely.Point(mid), predicate="dwithin", distance=2)) > 0
                tagged = any(k.startswith("parking:") for k in r["tags"])
                if not (tagged or green and r["hw"] in ("unclassified", "tertiary", "residential") or near and (walk is not None and walk < 13 or r["hw"] in ("residential", "unclassified", "living_street"))):
                    ok[m] = False  # nobody lives or works here
                shop = len(shops.query(shapely.Point(mid), predicate="dwithin", distance=14)) > 0
                fill[m] = 0.5 if green else 0.62 if shop else {"residential": 0.74, "living_street": 0.5, "unclassified": 0.42}.get(r["hw"], 0.5)
        if not ok.any():
            continue
        # The curb as it is: pavement on this side, a sidewalk or lawn on the other, no way in or out.
        inner = cls(base[:, None, :] - n[:, None, :] * np.array([0.3, 1.0, 1.9])[None, :, None])
        outer = cls(base[:, None, :] + n[:, None, :] * np.array([0.55, 1.1, 1.7])[None, :, None])
        ok &= (inner == K.STREET).all(1)
        mouth = paved[outer].sum(1) >= 2
        ok &= CURBSIDE[outer[:, 0]] | mouth
        ok &= ~np.convolve(mouth, np.ones(7), "same").astype(bool)  # 1.5 m on both sides of an alley or driveway
        ok &= ~shapely.contains_xy(roofed, *(base - n * 1.2).T) & ~shapely.contains_xy(level_rail, *(base - n * 1.2).T)
        for e in (0, 1):  # corners: behind the bar where cars arrive, behind the crosswalk where they leave
            dist = t if e == 0 else l - t
            far = net.beyond(L, e, float((net.curbs(L, l if e else 0)[0 if side == 1 else 1][0] - 1.2) * side), 0.9)
            crossing = any(O is not L and not net.inner(O) for O, _x in net.G[net.find(net.tip_node(L, e))])
            c = net.ctrl.get((L["i"], e))
            ok &= dist > (0 if not crossing else max(ends[e] + (5.5 if c == BY_LIGHT else 4.5 if c == STOPS else 3.0), far + 6.0))
        for a, b in taken[L["i"], side]:
            ok &= ~((t > a) & (t < b))
        for k in hyd_tree.query(shapely.LineString(base), predicate="dwithin", distance=4):
            ok &= np.hypot(*(base - hydrants[k]).T) > 4.7
        for k in cross_tree.query(shapely.LineString(base), predicate="dwithin", distance=2):  # crosswalks in the block
            g = net.walk_lines[k][0]
            ok &= shapely.distance(shapely.points(base - n * 1.2), g) > 5.0
        line = shapely.LineString(base - n * 0.6)
        for k in walk_tree.query(line, predicate="intersects"):  # where a path or a sidewalk comes across the curb
            ok &= shapely.distance(shapely.points(base - n * 0.6), sidewalks[k].intersection(line)) > 3.2
        for k in walls.query(shapely.LineString(base), predicate="dwithin", distance=5.5):  # a garage that opens to the street
            if k in garage:
                ok &= shapely.distance(shapely.points(base), houses[k]) > 6.0
        ups = np.flatnonzero(np.diff(np.r_[0, ok.astype(int)]) == 1)
        downs = np.flatnonzero(np.diff(np.r_[ok.astype(int), 0]) == -1)
        mood = np.clip(rng.normal(1.0, 0.16), 0.6, 1.3)  # some blocks are fuller
        for a, b in zip(ups, downs):
            s, stop = t[a] - 0.2, t[b] + 0.2
            style = how[a]
            pitch = {"diagonal": 3.3, "perpendicular": 2.75}.get(style)
            s += rng.uniform(0, 1.2)
            while True:
                look = int(rng.integers(0, 256))
                hl, hw = HALF[kind_of(look)]
                need = pitch or 2 * hl + rng.uniform(0.7, 1.6)
                if s + (pitch or 2 * hl) > stop:
                    break
                k = min(len(t) - 1, int(s * 2))
                if rng.random() < min(0.95, fill[k] * mood):
                    d = 1 if L["go"][0] and (side == -1 or not L["go"][1]) else -1  # the way the traffic beside it goes, along the link
                    if pitch:
                        c = s + pitch / 2
                        q, m = (v[0] for v in curb(L, side, c))
                        a_ = math.radians(90 if style == "perpendicular" else 52)
                        f = np.array([m[1], -m[0]]) * (side * d)  # along the traffic
                        v = f * math.cos(a_) + m * math.sin(a_)
                        p = q - m * (0.35 + hl * math.sin(a_) + hw * math.cos(a_))
                    else:
                        (q0, q1), _n = curb(L, side, [s + hl - 1.7, s + hl + 1.7])
                        m = unit(q1 - q0)
                        o = np.array([-m[1], m[0]]) * side
                        v = m * d
                        p = (q0 + q1) / 2 - o * (hw + 0.24 + rng.uniform(-0.05, 0.12))
                        w = rng.normal(0, 0.012)
                        v = np.array([v[0] - v[1] * w, v[1] + v[0] * w])
                    body = p + np.array([[v[0] * f * hl - v[1] * g * hw, v[1] * f * hl + v[0] * g * hw] for f in (-1, -0.5, 0, 0.5, 1) for g in (-0.75, 0, 0.75)])
                    if (cls(body) != K.STREET).any():
                        why["not on the street"] += 1
                    elif not fits(p, v, hl, hw):
                        why["something in the way"] += 1
                    else:
                        cars.append((*p, math.atan2(v[1], v[0]) % (2 * math.pi), look))
                s += need
log("cars at the curb", len(cars), dict(why), f"{time.time()-T0:.0f}s")

# Parking lots: some stalls are taken, more of them near the building.
lots = load("layers.pkl").get("stalls", [])
nlot = 0
lot_fill = {}
for x, y, a, lot in lots:
    f = lot_fill.setdefault(lot, float(np.clip(rng.beta(2.2, 2.6), 0.08, 0.85)))
    if rng.random() > f:
        continue
    look = int(rng.integers(0, 256))
    hl, hw = HALF[kind_of(look)]
    if rng.random() < 0.2:
        a += math.pi
    a += rng.normal(0, 0.02)
    v, p = np.array([math.cos(a), math.sin(a)]), np.array([x, y])
    body = p + np.array([[v[0] * f_ * hl - v[1] * g * hw, v[1] * f_ * hl + v[0] * g * hw] for f_ in (-1, 0, 1) for g in (-1, 0, 1)])
    if not np.isin(cls(body), (K.PARKING, K.LOT_PAINT)).all() or shapely.contains_xy(roofed, *body.T).any() or not region.contains(shapely.Point(p)):
        continue
    if len(walls.query(shapely.LineString([p - v * hl, p + v * hl]), predicate="dwithin", distance=1.25)) or not fits(p, v, hl, hw, 0.2):
        continue
    cars.append((*p, a % (2 * math.pi), look))
    nlot += 1
log("cars in lots", nlot, "of", len(lots), "stalls", f"{time.time()-T0:.0f}s")
# Walls along the expressways stand on the ground or on the bridge that carries the road.
walls_ = []
for _i, _side, line in load("paint.pkl")["walls"]:
    z = []
    for q in line:
        h, g = deck_at(q), float(dem.bilinear(*q))
        z.append(h if h is not None and h > g + 0.1 else g)
    walls_.append(np.column_stack([line, z]))
# A tree that a bus shelter has come to stand against goes: the shelter and its roof reach 2.9 m from its pole.
shelters = shapely.STRtree([shapely.Point(p[0], p[1]) for p in props if p[2] == BUS and p[4]])
P["trees"] = trees = trees[~np.isin(np.arange(len(trees)), shelters.query(shapely.points(trees[:, :2]), predicate="dwithin", distance=2.9)[0])]
P.update(walls=walls_, props=np.array(props, float), high=np.array(high, float), cars=np.array(cars, float), stops=stops)
(WORK / "props.pkl").write_bytes(pickle.dumps(P, protocol=5))
log("bus stops", len(stops), "cars", len(cars), "things", len(props), f"{time.time()-T0:.0f}s")
