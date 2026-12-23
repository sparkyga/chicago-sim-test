"""Trees, street furniture, parked cars and viaduct columns.

Trees come from LiDAR canopy height. Signals, stop signs, benches, bus stops,
bike docks and hydrants come from OSM. Street lamps between mapped ones and
all parked cars are placed by rule, not surveyed.
Output: data/work/props.pkl
"""
import json
import pickle
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import cv2
import numpy as np
import shapely
from common import CHUNK, CX0, CY1, LAKE_Z, NCX, NCY, WORK, Grid, content_polygon, log

LAMP, SIGNAL, STOP, BENCH, BUS, HYDRANT, DIVVY, BIKERACK, BIN, COLUMN, SHELTER, FLAG, BUOY, PIER = range(14)
rng = np.random.default_rng(606)
t0 = time.time()
W1, H1 = NCX * 256, NCY * 256

# Class raster at 1 m for the whole map, and building mask.
full = np.zeros((H1, W1), np.uint8)
for p in (WORK / "ground").glob("*.npz"):
    i, j = map(int, p.stem.split("_"))
    full[j * 256: j * 256 + 256, i * 256: i * 256 + 256] = np.load(p)["ras"][::2, ::2]
np.save(WORK / "class1m.npy", full)
B = pickle.loads((WORK / "buildings2.pkl").read_bytes())
bmask = np.zeros((H1, W1), np.uint8)
for b in B:
    if b["style"] == 15:
        continue
    c = shapely.get_coordinates(b["poly"].exterior)
    cv2.fillPoly(bmask, [np.round(np.stack([(c[:, 0] - CX0), (CY1 - c[:, 1])], 1) * 16).astype(np.int32)], 1, shift=4)
region = content_polygon()
shapely.prepare(region)


def at(a, x, y):
    c = np.clip((np.asarray(x) - CX0).astype(int), 0, W1 - 1)
    r = np.clip((CY1 - np.asarray(y)).astype(int), 0, H1 - 1)
    return a[r, c]


ROAD = (K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN)
HARD = ROAD + (K.ALLEY, K.SERVICE, K.PARKING, K.TRACK, K.COURT, K.POOL, K.INFIELD, K.PIER) + K.WATER + (K.NONE,)


def mask(ids):
    """Lookup-table version of isin: the raster has 44 million cells."""
    lut = np.zeros(256, bool)
    lut[list(ids)] = True
    return lut[full]


def nearest_zero(m):
    """Distance to, and flat index of, the closest zero cell."""
    d, lab = cv2.distanceTransformWithLabels(m.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    z = np.flatnonzero(m.ravel() == 0)
    back = np.zeros(len(z) + 1, np.int64)
    back[lab.ravel()[z]] = z
    return d, back[lab]


road = mask(ROAD)
walk = mask((K.SIDEWALK, K.LAWN, K.GRASS, K.PAVED, K.PLAZA))
hard = mask(HARD) | (bmask > 0)
soft_dist, soft_idx = nearest_zero(hard)
log("masks", f"{time.time()-t0:.0f}s")


def nudge(x, y, lim):
    """Move points off roads, water and buildings to the closest free metre."""
    c = np.clip((x - CX0).astype(int), 0, W1 - 1)
    r = np.clip((CY1 - y).astype(int), 0, H1 - 1)
    d = soft_dist[r, c]
    nr, nc = np.divmod(soft_idx[r, c], W1)
    mv = d > 0
    x2 = np.where(mv, CX0 + nc + 0.5, x)
    y2 = np.where(mv, CY1 - nr - 0.5, y)
    return x2, y2, d <= lim


# ------------------------------------------------------------------- trees --
g = json.loads((WORK / "ras" / "grid.json").read_text())
vm = np.load(WORK / "ras" / "vmax.npy", mmap_mode="r")
c0, r0 = int((CX0 - g["x0"]) * 2), int((g["y1"] - CY1) * 2)
v = np.array(vm[r0: r0 + H1 * 2, c0: c0 + W1 * 2])
v = np.maximum(np.maximum(v[::2, ::2], v[1::2, ::2]), np.maximum(v[::2, 1::2], v[1::2, 1::2]))
x0, y1, res = np.load(WORK / "dem_meta.npy")
dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
dc, dr = int(CX0 - x0), int(y1 - CY1)
d1 = np.array(dem.a[dr: dr + H1, dc: dc + W1])
chm = np.where(v > -1e8, v - LAKE_Z - d1, 0).astype(np.float32)
chm[(chm > 38) | (chm < 0)] = 0  # wires, birds
chm = np.maximum(chm, cv2.medianBlur(chm, 3) * 0.999)
sm = cv2.GaussianBlur(chm, (0, 0), 1.3)
mx5 = cv2.dilate(sm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
mx9 = cv2.dilate(sm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
pk = (sm == np.where(sm > 12, mx9, mx5)) & (sm > 2.6) & (chm > 3.2)
r, c = np.nonzero(pk)
h = np.maximum(cv2.dilate(chm, np.ones((5, 5)))[r, c] * 0.97, sm[r, c])
lab = np.zeros(full.shape, np.int32)
lab[r, c] = np.arange(1, len(r) + 1)
d, ii = nearest_zero(lab == 0)
own = lab.ravel()[ii]
hh = np.concatenate([[0], h])
canopy = (chm > np.maximum(2.2, 0.4 * hh[own])) & (d < 9)
A = np.bincount(own[canopy], minlength=len(r) + 1)[1:]
rad = np.clip(np.sqrt(A / np.pi), 0.9, 7.5)
x, y = CX0 + c + 0.5, CY1 - r - 0.5
# Vehicles, sign gantries, masts and track structure are often classed as vegetation.
away = at(soft_dist, x, y)
hwy = cv2.dilate(mask((K.HIGHWAY,)).astype(np.uint8), np.ones((5, 5), np.uint8))
false = (at(hwy, x, y) > 0) & (away > 1.4) | at(road, x, y) & (away > 3.2) | at(mask(K.WATER), x, y) & (away > 2.2)
L_lines = shapely.union_all([shapely.LineString(q["xy"]) for q in pickle.loads((WORK / "decks.pkl").read_bytes())["rails"] if q["el"].any()]).buffer(3.2)
shapely.prepare(L_lines)
false |= shapely.contains_xy(L_lines, x, y)
log("dropped as not trees", int(false.sum()))
rad = np.minimum(rad, 0.55 * h + 0.5)
x, y, ok = nudge(x.astype(float), y.astype(float), 4.5)
ok &= shapely.contains_xy(region, x, y) & (rad > 1.0) & ~false
T = np.stack([x, y, h, rad], 1)[ok]
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
extra = np.array([(x, y) for _i, x, y, t in osm["nodes"] if t.get("natural") == "tree"])
near = shapely.STRtree(shapely.points(T[:, :2])).query(shapely.points(extra), predicate="dwithin", distance=4.0)[0]
miss = np.setdiff1d(np.arange(len(extra)), near)
ex = extra[miss]
ex = ex[shapely.contains_xy(region, ex[:, 0], ex[:, 1]) & (at(bmask, ex[:, 0], ex[:, 1]) == 0)]
T = np.vstack([T, np.column_stack([ex, rng.uniform(5, 8, len(ex)), rng.uniform(1.6, 2.6, len(ex))])])
T = T[np.argsort(-T[:, 2])]
log("trees", len(T), "from OSM only", len(ex), "height pct", np.percentile(T[:, 2], [5, 50, 95]).round(1), "crown radius pct", np.percentile(T[:, 3], [5, 50, 95]).round(1), f"{time.time()-t0:.0f}s")

# --------------------------------------------------------- street furniture --
props = []  # x, y, type, heading (radians, direction the front faces), variant


def put(x, y, kind, ang=0.0, var=0):
    props.append((float(x), float(y), kind, float(ang) % (2 * np.pi), int(var)))


roads = pickle.loads((WORK / "roads2.pkl").read_bytes())
main = [r for r in roads if r["hw"] != "service" and not r["bridge"] and region.intersects(r["geom"])]
lines = np.array([r["geom"] for r in main], object)
rtree = shapely.STRtree(lines)
nodes = {}
deg = Counter()
for r in main:
    cc = shapely.get_coordinates(r["geom"])
    if len(cc) != len(r["refs"]):
        continue
    for k, n in enumerate(r["refs"]):
        nodes[n] = cc[k]
        deg[n] += 1 if k in (0, len(cc) - 1) else 2
xing = {n for n, d in deg.items() if d >= 3}


def frame(r, s):
    g = r["geom"]
    p, q = (shapely.get_coordinates(g.interpolate(v))[0] for v in (max(0, s - 0.5), min(g.length, s + 0.5)))
    d = (q - p) / max(np.hypot(*(q - p)), 1e-6)
    return shapely.get_coordinates(g.interpolate(s))[0], d, np.array([-d[1], d[0]])


def cutouts(r, pad):
    cc = shapely.get_coordinates(r["geom"])
    if len(cc) != len(r["refs"]):
        return [(0, pad), (r["geom"].length - pad, r["geom"].length)]
    sd = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(cc, axis=0).T))])
    out = [(0, pad * 0.6), (sd[-1] - pad * 0.6, sd[-1])]
    for k, n in enumerate(r["refs"]):
        if n in xing:
            out.append((sd[k] - pad, sd[k] + pad))
    return out


cnt = Counter()
mapped = []
for _i, x, y, t in osm["nodes"]:
    if not region.contains(shapely.Point(x, y)):
        continue
    hw, am = t.get("highway"), t.get("amenity")
    kind = LAMP if hw == "street_lamp" else BUS if hw == "bus_stop" else BENCH if am == "bench" else HYDRANT if t.get("emergency") == "fire_hydrant" else \
        DIVVY if am == "bicycle_rental" else BIKERACK if am == "bicycle_parking" else BIN if am in ("waste_basket", "recycling") else None
    if kind is None:
        continue
    q = shapely.Point(x, y)
    k = rtree.nearest(q)
    r = main[k]
    s = r["geom"].project(q)
    p, d, n = frame(r, s)
    off = np.dot(np.array([x, y]) - p, n)
    face = np.arctan2(*(-np.sign(off or 1) * n)[::-1])
    if kind in (LAMP, BUS, HYDRANT) and at(road, x, y):  # mapped on the roadway: push to the kerb
        x, y = p + n * np.sign(off or 1) * ((r["wl"] if off > 0 else r["wr"]) + 0.8)
    if kind == BENCH and str(t.get("direction", "")).replace(".", "").isdigit():
        face = np.pi / 2 - np.radians(float(t["direction"]))
    if at(bmask, x, y):
        continue
    if kind == LAMP:
        mapped.append((x, y))
    var = 0
    if kind == BUS and t.get("shelter") == "yes":
        var = 1
    if kind == DIVVY:
        try:
            var = min(40, int(float(t.get("capacity", 15))))
        except ValueError:
            var = 15
    put(x, y, kind, face, var)
    cnt[kind] += 1

# Stop signs: right-hand kerb, facing the driver who must stop.
for _i, x, y, t in osm["nodes"]:
    if t.get("highway") not in ("stop", "give_way") or not region.contains(shapely.Point(x, y)):
        continue
    q = shapely.Point(x, y)
    k = rtree.nearest(q)
    r = main[k]
    s = r["geom"].project(q)
    if r["geom"].distance(q) > 2:
        continue
    p, d, n = frame(r, s)
    fwd = t.get("direction") != "backward"
    if t.get("direction") not in ("forward", "backward"):
        fwd = s > r["geom"].length / 2
    if r["oneway"]:
        fwd = True
    dv = d if fwd else -d
    side = -n if fwd else n
    px, py = p + side * ((r["wr"] if fwd else r["wl"]) + 0.7)
    if at(road, px, py) or at(bmask, px, py):
        continue
    put(px, py, STOP, np.arctan2(-dv[1], -dv[0]))
    cnt[STOP] += 1

# Traffic signals: one mast per corner between neighbouring arms.
sig = np.array([(x, y) for _i, x, y, t in osm["nodes"] if t.get("highway") == "traffic_signals" and region.contains(shapely.Point(x, y))])
done = np.zeros(len(sig), bool)
xy = {n: nodes[n] for n in xing}
xn = np.array(list(xy.values()))
xtree = shapely.STRtree(shapely.points(xn))
used = set()
for q in sig:
    near = xtree.query(shapely.Point(q), predicate="dwithin", distance=28)
    if not len(near):
        continue
    k = near[np.hypot(*(xn[near] - q).T).argmin()]
    if any(np.hypot(*(xn[k] - xn[u])) < 26 for u in used):
        continue
    used.add(k)
    p = xn[k]
    hit = rtree.query(shapely.Point(p), predicate="dwithin", distance=16)
    arms = []
    ring = shapely.Point(p).buffer(19).exterior
    for i in hit:
        z = lines[i].intersection(ring)
        for w in getattr(z, "geoms", [z]):
            if w.geom_type == "Point":
                a = np.arctan2(w.y - p[1], w.x - p[0])
                if not any(abs((a - b + np.pi) % (2 * np.pi) - np.pi) < 0.35 for b in arms):
                    arms.append(a)
    arms.sort()
    if len(arms) < 3:
        continue
    for a, b in zip(arms, arms[1:] + [arms[0] + 2 * np.pi]):
        gap = b - a
        if gap < 0.5 or gap > 2.6:
            continue
        m = (a + b) / 2
        for dd in np.arange(6, 26, 0.5):  # first dry spot along the corner bisector
            px, py = p[0] + dd * np.cos(m), p[1] + dd * np.sin(m)
            if not at(road, px, py):
                if not at(bmask, px, py):
                    put(px + 0.5 * np.cos(m), py + 0.5 * np.sin(m), SIGNAL, m + np.pi)
                    cnt[SIGNAL] += 1
                break

# Lamps between the mapped ones.
mt = shapely.STRtree(shapely.points(mapped)) if mapped else None
SPC = {"primary": 34, "secondary": 34, "tertiary": 40, "residential": 46, "unclassified": 46, "living_street": 46, "motorway": 55, "trunk": 50, "motorway_link": 50}
for r in main:
    sp = SPC.get(r["hw"])
    if not sp or r["geom"].length < 12:
        continue
    cut = cutouts(r, 9)
    s, side = sp * 0.35, 1
    both = r["hw"] in ("primary", "secondary")
    while s < r["geom"].length:
        if not any(a < s < b for a, b in cut):
            p, dd, n = frame(r, s)
            for sg in ((1, -1) if both else (side,)):
                w = (r["wl"] if sg > 0 else r["wr"]) + 0.75
                px, py = p + n * sg * w
                if not at(hard, px, py) and not (mt is not None and len(mt.query(shapely.Point(px, py), predicate="dwithin", distance=sp * 0.55))):
                    put(px, py, LAMP, np.arctan2(*(-sg * n)[::-1]), 1 if both else 0)
                    cnt["lamps by rule"] += 1
        side = -side
        s += sp

# ------------------------------------------------------------- parked cars --
hy = np.array([(p[0], p[1]) for p in props if p[2] in (HYDRANT, BUS, DIVVY, STOP)])
hyt = shapely.STRtree(shapely.points(hy))
cars = []
strips = shapely.STRtree(pickle.loads((WORK / "strips.pkl").read_bytes()))  # sidewalk laid by build_ground.py: no parking
for r in main:
    if r["hw"] not in ("residential", "tertiary", "secondary", "unclassified", "living_street") or r["geom"].length < 20:
        continue
    t = r["tags"]
    tot = r["wl"] + r["wr"]
    if tot < 7.0:
        continue
    fill = {"residential": 0.66, "living_street": 0.4}.get(r["hw"], 0.42)
    cut = cutouts(r, 13 if r["hw"] == "residential" else 19)
    for sg in (1, -1):
        if tot < 8.2 and sg == -1:
            continue
        w = r["wl"] if sg > 0 else r["wr"]
        s = rng.uniform(2, 6)
        while s < r["geom"].length - 3:
            if rng.random() < fill and not any(a < s < b for a, b in cut):
                p, dd, n = frame(r, s)
                px, py = p + n * sg * (w - 1.12)
                edge = p + n * sg * (w + 0.5)
                spot = shapely.Point(px, py)
                laid = len(strips.query(spot, predicate="dwithin", distance=1.0)) > 0
                if (laid or at(road, px, py)) and at(walk, *edge) and not len(hyt.query(spot, predicate="dwithin", distance=5.2)):
                    al, look = dd if (sg < 0 or r["oneway"]) else -dd, rng.integers(0, 256)
                    if not laid:
                        cars.append((px, py, np.arctan2(al[1], al[0]) % (2 * np.pi), look))
            s += rng.uniform(5.6, 7.4)
cars = np.array(cars)
log("parked cars", len(cars), f"{time.time()-t0:.0f}s")

# ------------------------------------------------------- viaduct columns ----
D = pickle.loads((WORK / "decks.pkl").read_bytes())
road1 = mask(ROAD + (K.SERVICE, K.TRAIL)) | (bmask > 0)
rail = [r for r in D["rails"] if r["el"].any()]
colp = []
for r in rail:
    xy, z, el, dm = r["xy"], r["z"], r["el"], r["dem"]
    d = np.gradient(xy, axis=0)
    d /= np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-6)[:, None]
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    for k in range(1, len(xy) - 1, 3):
        if not el[k] or z[k] - dm[k] < 3.6:
            continue
        for sg in (1, -1):
            q = xy[k] + n[k] * sg * 1.9
            if at(road1, *q) or not region.contains(shapely.Point(q)):
                continue
            colp.append((*q, min(25.5, z[k] - 1.3 - float(dem.bilinear(*q))), np.arctan2(d[k, 1], d[k, 0])))
# Piers under road bridges, every 20 m, kept off the lanes below.
dv = np.vstack([np.column_stack([d["tri"].reshape(-1, 2), d["z"].ravel()]) for d in D["decks"] if d["kind"] in ("road", "motorway")])
dvt = shapely.STRtree(shapely.points(dv[:, :2]))
npier = 0
for r in roads:
    if not r["bridge"] or r["geom"].length < 14 or not region.intersects(r["geom"]):
        continue
    for s in np.arange(6, r["geom"].length - 4, 20):
        p, dd, n = frame(r, s)
        for o in np.arange(-r["wr"] + 1.2, r["wl"], 6.5):
            q = p + n * o
            near = dvt.query(shapely.Point(q), predicate="dwithin", distance=6)
            if not len(near) or at(road1, *q):
                continue
            h = float(np.median(dv[near, 2])) - 1.0 - float(dem.bilinear(*q))
            if h > 2.4:
                put(q[0], q[1], PIER, np.arctan2(dd[1], dd[0]), min(250, int(h * 10)))
                npier += 1
log("bridge piers", npier)
colp = np.array(colp)
# Two tracks share columns: thin out near-duplicates and drop those standing in the neighbouring track's way.
keep, tr = [], None
order = np.argsort(colp[:, 0])
cell = set()
for k in order:
    q = (round(colp[k, 0] / 2.6), round(colp[k, 1] / 2.6))
    if any((q[0] + a, q[1] + b) in cell for a in (-1, 0, 1) for b in (-1, 0, 1)):
        continue
    cell.add(q)
    keep.append(k)
colp = colp[keep]
for q in colp:
    put(q[0], q[1], COLUMN, q[3], int(q[2] * 10))
log("columns", len(colp), {("lamp signal stop bench bus hydrant divvy bikerack bin column shelter flag buoy pier".split()[k] if isinstance(k, int) else k): v for k, v in cnt.items()}, f"{time.time()-t0:.0f}s")

ROADS = (K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN)
WET = (K.RIVER, K.POND, K.LAKE)


def off_road(XY, ras, bad, wanted):
    """Move the points that stand on ground classes `bad` to the nearest ground of one of the kinds in `wanted`, a list of
    (classes, metres), and a step further in, so that nothing stands on the edge. Gives points, moved, and what stays."""
    has = lambda ks: np.isin(np.arange(48), ks)
    bad, wanted = has(bad), [(has(ks), m) for ks, m in wanted]
    c, r = ((XY[:, 0] - CX0) * 2).astype(int), ((CY1 - XY[:, 1]) * 2).astype(int)
    h, w = ras.shape
    ok = (c >= 12) & (r >= 12) & (c < w - 12) & (r < h - 12)
    o = np.arange(-11, 12)
    dc, dr = np.meshgrid(o, o)
    d = np.hypot(dc, dr) / 2
    XY, keep, moved = XY.copy(), np.ones(len(XY), bool), np.zeros(len(XY), bool)
    for i in np.nonzero(ok & bad[ras[r.clip(0, h - 1), c.clip(0, w - 1)] % 48])[0]:
        k = ras[r[i] - 11: r[i] + 12, c[i] - 11: c[i] + 12] % 48
        for kinds, reach in wanted:
            e = np.where(kinds[k], d, 99)
            m = int(e.argmin())
            if e.flat[m] <= reach:
                f = 1 + 0.6 / max(e.flat[m], 0.5)
                if not kinds[ras[r[i] + round(dr.flat[m] * f), c[i] + round(dc.flat[m] * f)] % 48]:
                    f = 1  # a narrow strip: stay on it
                XY[i] = CX0 + (c[i] + dc.flat[m] * f + 0.5) / 2, CY1 - (r[i] + dr.flat[m] * f + 0.5) / 2
                moved[i] = True
                break
        else:
            keep[i] = False
    return XY, moved, keep


def settle(P):
    """The laser finds the top of a crown, which often hangs over the road or stops at a roof: its trunk belongs on the
    nearest lawn or curb, clear of the walls. Trees with none close by are left out, such as gantries over an expressway.
    The same for lamps, signs and bike racks that the map puts into a lane or a wall. Bike docks, columns and buoys may stand there."""
    decks = shapely.union_all([shapely.Polygon(t) for d in D["decks"] if d["kind"] in ("road", "motorway") for t in d["tri"]]).buffer(0.5)
    P["trees"] = P["trees"][~shapely.contains_xy(decks, P["trees"][:, 0], P["trees"][:, 1])]  # none on a bridge or below it
    ras = np.zeros((NCY * 512, NCX * 512), np.uint8)
    for p in (WORK / "ground").glob("*.npz"):
        i, j = map(int, p.stem.split("_"))
        ras[j * 512: j * 512 + 512, i * 512: i * 512 + 512] = np.load(p)["ras"]
    soft, firm = (K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.DIRT, K.FLOWERS), (K.SIDEWALK, K.PAVED, K.PLAZA)
    house = np.zeros_like(ras)
    for b in B:
        if b["style"] != 15:
            c = shapely.get_coordinates(b["poly"].exterior)
            cv2.fillPoly(house, [np.round(np.stack([(c[:, 0] - CX0), (CY1 - c[:, 1])], 1) * 32 - 8).astype(np.int32)], 1, shift=4)
    by = ras.copy()
    by[cv2.distanceTransform(1 - house, cv2.DIST_L2, 5) < 2.4] = K.BUILDING  # 1.2 m from the wall
    ras[house > 0] = K.BUILDING
    T = P["trees"].copy()
    cell = lambda q: ras[((CY1 - q[:, 1]) * 2).astype(int).clip(0, ras.shape[0] - 1), ((q[:, 0] - CX0) * 2).astype(int).clip(0, ras.shape[1] - 1)]
    fine = ~np.isin(cell(T), (*ROADS, K.TRAIL, *WET, K.BUILDING))  # only too close to a wall: better there than not at all
    T[:, :2], moved, keep = off_road(T[:, :2], by, (*ROADS, K.TRAIL, *WET, K.BUILDING), [(soft, 5.4), (firm, 3.4)])
    log("trees moved off roads and away from walls", int(moved.sum()), "left out", int((~(keep | fine)).sum()), "in narrow gaps", int((fine & ~keep).sum()))
    T = T[keep | fine]
    a, b = shapely.STRtree(shapely.points(T[:, :2])).query(shapely.points(T[:, :2]), predicate="dwithin", distance=1.8)
    twin = np.unique(np.where(T[a, 2] < T[b, 2], a, np.where(T[a, 2] > T[b, 2], b, np.maximum(a, b)))[a != b])
    log("too close to a taller tree", len(twin))
    T = np.delete(T, twin, 0)
    roofs = shapely.STRtree([b["poly"] for b in B if b["style"] == 15])  # canopies: nothing grows through them
    below = lambda q, d: np.isin(np.arange(len(q)), roofs.query(shapely.points(q[:, :2]), predicate="dwithin", distance=d)[0])
    P["trees"] = T[~below(T, 0.6)]
    Q = P["props"].copy()
    kind = Q[:, 2].astype(int)
    fixed = np.isin(kind, (DIVVY, COLUMN, BUOY, PIER))
    Q[:, :2], moved, keep = off_road(Q[:, :2], ras, (*ROADS, K.BUILDING), [((*firm, *soft), 5.4)])
    Q[fixed, :2] = P["props"][fixed, :2]
    keep |= fixed
    log("lamps and signs moved", int((moved & ~fixed).sum()), "left out", int((~keep).sum()))
    keep &= ~((kind == LAMP) & below(Q, 0.4))
    log("under canopies: trees", len(T) - len(P["trees"]), "street lamps", int(((kind == LAMP) & below(Q, 0.4)).sum()))
    P["props"] = Q[keep]


P = dict(trees=T, props=np.array(props), cars=cars)
settle(P)
(WORK / "props.pkl").write_bytes(pickle.dumps(P, protocol=5))
