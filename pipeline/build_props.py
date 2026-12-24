"""Trees, from the canopy height of the LiDAR and from OSM.

Output: data/work/props.pkl {trees}. build_curbs.py adds what stands along the streets.
"""
import json
import pickle
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import cv2
import numpy as np
import shapely
from common import CHUNK, CX0, CY1, LAKE_Z, NCX, NCY, WORK, Grid, content_polygon, log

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


D = pickle.loads((WORK / "decks.pkl").read_bytes())


def settle(P):
    """The laser finds the top of a crown, which often hangs over the road or stops at a roof: its trunk belongs on the
    nearest lawn or curb, clear of the walls. Trees with none close by are left out, such as gantries over an expressway."""
    decks = shapely.union_all([shapely.Polygon(t) for d in D["decks"] if d["kind"] in ("road", "motorway", "bank") for t in d["tri"]]).buffer(0.5)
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
    lanes = (*ROADS, K.ALLEY, K.SERVICE, K.TRAIL)
    fine = ~np.isin(cell(T), (*lanes, *WET, K.BUILDING))  # only too close to a wall: better there than not at all
    T[:, :2], moved, keep = off_road(T[:, :2], by, (*lanes, *WET, K.BUILDING), [(soft, 5.4), (firm, 3.4)])
    log("trees moved off roads and away from walls", int(moved.sum()), "left out", int((~(keep | fine)).sum()), "in narrow gaps", int((fine & ~keep).sum()))
    T = T[keep | fine]
    a, b = shapely.STRtree(shapely.points(T[:, :2])).query(shapely.points(T[:, :2]), predicate="dwithin", distance=1.8)
    twin = np.unique(np.where(T[a, 2] < T[b, 2], a, np.where(T[a, 2] > T[b, 2], b, np.maximum(a, b)))[a != b])
    log("too close to a taller tree", len(twin))
    T = np.delete(T, twin, 0)
    roofs = shapely.STRtree([b["poly"] for b in B if b["style"] == 15])  # canopies: nothing grows through them
    below = lambda q, d: np.isin(np.arange(len(q)), roofs.query(shapely.points(q[:, :2]), predicate="dwithin", distance=d)[0])
    P["trees"] = T[~below(T, 0.6)]
    log("under canopies", len(T) - len(P["trees"]))


P = dict(trees=T)
settle(P)
(WORK / "props.pkl").write_bytes(pickle.dumps(P, protocol=5))
