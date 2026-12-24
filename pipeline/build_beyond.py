"""The city around the map: everything one sees past the line, out to the horizon. Nobody ever gets there.

Reads what beyond_houses.py, raster_beyond.py and extract_beyond.py left in data/work and writes public/data/beyond/:
  index.json  the grid of tiles, which is the grid of the map's own far tiles (write_chunks.py) carried on
  plan.bin    the ground: classes every 4 m around the map and every 16 m to the horizon, land and water as outlines cut
              into cells, breakwaters, bridges and raised tracks
  far.bin     one pack per tile, end to end: tall and wide buildings, rows of houses as blocks, trees in clumps, street lamps
  I_J.bin     the single houses and trees of a tile near the map, fetched only when the player comes close to it

usage: build_beyond.py [plan] [tiles]     (default: both)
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
from binfmt import pack
from common import BEYOND, BEYOND_NEAR, CHUNK, CX0, CY1, HAND, HORIZON, LAKE_Z, NCX, NCY, NEAR_BOX, OUT, PLAN_BOX, PLAN_RES, WORK, Grid, content_polygon, ll_to_local, log
from scipy import ndimage as ndi
from shapely.ops import linemerge

T0 = time.time()
DST = OUT / "beyond"
T = 1024.0  # tile
AROUND = 7  # tiles before the map begins, west and north
TX0, TY1, NTX, NTY = CX0 - AROUND * T, CY1 + AROUND * T, 17, 23
PA, RA = PLAN_BOX, PLAN_RES
PB, RB = (-HORIZON, -HORIZON, HORIZON, HORIZON), 16.0  # the coarse ground plan
TALL = 12.5  # as in src/world/build/buildings.ts: from here on a building is never left out
UNIT = 0.5  # land outlines are kept in half metres
WALL, STEEL = 41, 44  # colours of the sides of bridges, as in src/render/beyond.ts
WIDTH = {"motorway": 13, "trunk": 13, "primary": 16, "secondary": 13.5, "tertiary": 12, "residential": 9.5, "unclassified": 9.5, "motorway_link": 7, "trunk_link": 7, "primary_link": 8, "secondary_link": 8, "tertiary_link": 8, "living_street": 7, "busway": 7}
LAMPS = {"primary": 34, "secondary": 34, "tertiary": 40, "residential": 46, "unclassified": 46, "living_street": 46, "motorway": 55, "trunk": 50, "motorway_link": 50}  # spacing, as in build_props.py
region = content_polygon()
shapely.prepare(region)
load = lambda n: pickle.loads((WORK / n).read_bytes())  # noqa: E731
RAS = WORK / "ras_beyond"
_x, _y, _r = np.load(WORK / "dem_meta.npy")
FINE = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), _x, _y, _r)
DEM = Grid(np.load(RAS / "dem8.npy"), BEYOND[0], BEYOND[3], 8.0)


def ground(x, y):
    """Bare ground: the map's own fine terrain where it reaches, so that both meet at the same height."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    a, z = FINE.a, DEM.bilinear(x, y)
    m = (x > FINE.x0 + 4) & (x < FINE.x0 + a.shape[1] - 4) & (y < FINE.y1 - 4) & (y > FINE.y1 - a.shape[0] + 4)
    if m.any():
        z = np.where(m, FINE.bilinear(x, y), z)
    return z


def polys(g, least=1.0):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area >= least]


def tunnel(t):
    return t.get("tunnel") not in (None, "no") or str(t.get("layer", "0")).startswith("-")


# -------------------------------------------------------------------- plan --
class Sheet:
    """A raster of ground classes to paint on."""

    def __init__(self, box, res):
        self.box, self.res = box, res
        self.a = np.zeros((int((box[3] - box[1]) / res), int((box[2] - box[0]) / res)), np.uint8)

    def px(self, c):
        return np.round(np.stack([(c[:, 0] - self.box[0]) / self.res - 0.5, (self.box[3] - c[:, 1]) / self.res - 0.5], 1) * 16).astype(np.int32)

    def fill(self, gs, k):
        """OpenCV also paints every cell that an outline touches, so outlines move in by half a cell first."""
        P = np.array([p for g in gs for p in polys(g, self.res * self.res * 0.4)], object)
        if not len(P):
            return
        B = shapely.bounds(P)
        P = P[(B[:, 2] > self.box[0]) & (B[:, 0] < self.box[2]) & (B[:, 3] > self.box[1]) & (B[:, 1] < self.box[3])]
        Q = shapely.buffer(P, -0.47 * self.res, join_style="mitre")
        lost = shapely.is_empty(Q)
        for g in Q[~lost]:
            for p in polys(g, 0):
                cv2.fillPoly(self.a, [self.px(shapely.get_coordinates(r)) for r in (p.exterior, *p.interiors)], int(k), cv2.LINE_8, 4)
        c = shapely.get_coordinates(shapely.point_on_surface(P[lost]))  # narrower than a cell: one spot
        i, j = ((c[:, 0] - self.box[0]) / self.res).astype(int), ((self.box[3] - c[:, 1]) / self.res).astype(int)
        ok = (i >= 0) & (j >= 0) & (i < self.a.shape[1]) & (j < self.a.shape[0])
        self.a[j[ok], i[ok]] = k

    def line(self, gs, k, width):
        for g in gs:
            for q in getattr(g, "geoms", [g]):
                cv2.polylines(self.a, [self.px(shapely.get_coordinates(q))], False, int(k), max(1, round(width / self.res)), cv2.LINE_8, 4)


def areas_by_class(osm):
    """What lies on the ground, lowest layer first."""
    L = defaultdict(list)
    for _i, g, t in osm["areas"]:
        if "building" in t or t.get("location") == "underground":
            continue
        nat, lei, lu, am, w = (t.get(k) for k in ("natural", "leisure", "landuse", "amenity", "water"))
        if nat == "water" or w or t.get("waterway") == "riverbank":
            k = "harbor" if w == "harbour" or "Harbor" in t.get("name", "") else "river" if w in ("river", "canal") or t.get("waterway") == "riverbank" else "pond"
            if t.get("intermittent") != "yes" and w != "wastewater":
                L[k].append(g)
        elif lu in ("industrial", "commercial", "retail", "institutional", "construction", "brownfield", "highway") or am in ("fuel", "school", "hospital", "university"):
            L["paved" if lu not in ("construction", "brownfield") else "dirt"].append(g)
        elif lu == "railway":
            L["rail"].append(g)
        elif am == "parking" and t.get("parking") not in ("underground", "multi-storey", "rooftop"):
            L["parking"].append(g)
        elif nat in ("wood", "scrub") or lu == "forest":
            L["woods"].append(g)
        elif nat in ("grassland", "wetland") or lu == "meadow" or lei == "nature_reserve":
            L["meadow"].append(g)
        elif nat in ("beach", "sand"):
            L["sand"].append(g)
        elif lei in ("park", "golf_course", "garden", "dog_park") or lu in ("grass", "recreation_ground", "cemetery", "village_green"):
            L["grass"].append(g)
        elif t.get("man_made") in ("breakwater", "groyne"):
            L["stone"].append(g)
        elif t.get("man_made") in ("pier", "quay"):
            L["pier"].append(g)
        elif lei == "pitch":
            L["court" if t.get("sport") in ("tennis", "basketball") else "pitch"].append(g)
    return L


def paint(S, osm, L, water, foot):
    """Streets, lots, parks and roofs on one sheet."""
    lake, river, land = water
    S.a[:] = K.LAWN
    order = (("pier", K.PIER), ("paved", K.PAVED), ("dirt", K.DIRT), ("grass", K.GRASS), ("meadow", K.MEADOW), ("woods", K.WOODS), ("pitch", K.PITCH), ("court", K.COURT), ("rail", K.BALLAST), ("parking", K.PARKING), ("sand", K.SAND), ("pond", K.POND))
    for n, k in order:
        S.fill(L[n], k)
    by = defaultdict(list)
    for _i, g, t, _c in osm["lines"]:
        if not tunnel(t):
            hw = t.get("highway")
            by["alley" if t.get("service") == "alley" else hw if hw else t.get("railway")].append(g)
    S.line(by["rail"], K.BALLAST, 5)
    S.line(by["alley"], K.ALLEY, 4.5)
    S.line(by["service"], K.SERVICE, 4)
    for k in ("primary", "secondary", "tertiary"):  # sidewalks run right along the larger streets
        S.line(by[k], K.SIDEWALK, WIDTH[k] + 8)
    for k in ("living_street", "residential", "unclassified", "tertiary_link", "secondary_link", "primary_link", "tertiary", "secondary", "primary"):
        S.line(by[k], K.STREET, WIDTH[k])
    for k in ("trunk_link", "motorway_link", "trunk", "motorway"):
        S.line(by[k], K.HIGHWAY, WIDTH[k])
    S.fill(foot, K.BUILDING)
    S.fill([river], K.RIVER)
    S.fill([lake], K.LAKE)
    S.fill(L["stone"], K.ROCK)  # breakwaters, thin as they are
    return S.a


def coarser(a, res, seed=3):
    """One cell for many, picked at random: from afar the picture has the same colours in the same shares as the fine one."""
    n = int(RB / res)
    h, w = a.shape[0] // n, a.shape[1] // n
    rnd = np.random.default_rng(seed)
    r, c = np.arange(h)[:, None] * n + rnd.integers(0, n, (h, w)), np.arange(w)[None, :] * n + rnd.integers(0, n, (h, w))
    return a[r, c]


def horizon_plan(osm, L, water, foot):
    """The coarse plan. Around the map it is taken from a fine one; past the last known building every third spot of a residential block is a roof."""
    Q = Sheet(PB, 8.0)
    far = paint(Q, osm, L, water, [])
    y, x = np.mgrid[0: far.shape[0], 0: far.shape[1]]
    rnd = np.random.default_rng(8).random(far.shape)
    out = (x * 8.0 + PB[0] < BEYOND[0]) | (x * 8.0 + PB[0] > BEYOND[2]) | (PB[3] - y * 8.0 > BEYOND[3]) | (PB[3] - y * 8.0 < BEYOND[1])
    far[out & (far == K.LAWN) & (rnd < 0.38)] = K.BUILDING
    far[out & (far == K.PAVED) & (rnd < 0.45)] = K.BUILDING
    far[out & (far == K.STREET) & (rnd < 0.45)] = K.LAWN  # at this size the streets come out twice too wide
    B = coarser(far, 8.0)
    fine = Sheet(BEYOND, 4.0)
    F = coarser(paint(fine, osm, L, water, foot), 4.0, 4)
    r, c = int((PB[3] - BEYOND[3]) / RB), int((BEYOND[0] - PB[0]) / RB)
    B[r: r + F.shape[0], c: c + F.shape[1]] = F
    return B


def shoreline():
    """Lake, river and land out to the horizon."""
    frame = shapely.box(*PB).buffer(-8)
    ways = load("lake_ways.pkl")
    shore = [shapely.LineString(np.stack(ll_to_local([q[0] for q in p], [q[1] for q in p]), 1)) for _i, p, _t in ways if len(p) > 1]
    net = shapely.node(shapely.union_all([*[s.intersection(frame.buffer(300)) for s in shore], frame.buffer(200).exterior]))
    lake = shapely.union_all([c for c in shapely.polygonize([net]).geoms if c.contains(shapely.Point(9000, -3000))]).intersection(frame)
    log("lake", f"{lake.area / 1e6:.0f} km2 of {frame.area / 1e6:.0f}")
    return frame, lake


def breakwaters(osm, lake):
    """Thin walls in the lake stand by themselves, wide piers are land."""
    S = [g for _i, g, t in osm["areas"] if t.get("man_made") in ("breakwater", "pier", "groyne", "quay") and g.area > 150 and not region.contains(g)]
    S += [g.buffer(2.6, cap_style="flat") for _i, g, t, c in osm["lines"] if t.get("man_made") in ("breakwater", "groyne") and not c and not region.contains(g)]
    thin = [g for g in S if g.buffer(-8).is_empty]
    return shapely.union_all(thin).difference(region.buffer(-20)), shapely.union_all([g.buffer(1) for g in S if not g.buffer(-8).is_empty])


def cut(g, size, box):
    """Pieces of an area on a square grid. The area is cut coarsely first, or every cell would look at every corner."""
    out = []
    x0, y0, x1, y1 = (np.floor(v / size) * size for v in box)  # squares begin on whole multiples: the app knows a shared border by that
    x1, y1 = x1 + size, y1 + size
    big = size * 8
    for bx in np.arange(x0, x1, big):
        for by in np.arange(y0, y1, big):
            q = shapely.clip_by_rect(g, bx, by, min(bx + big, x1), min(by + big, y1))
            if q.is_empty:
                continue
            for x in np.arange(bx, min(bx + big, x1), size):
                for y in np.arange(by, min(by + big, y1), size):
                    p = shapely.clip_by_rect(q, x, y, min(x + size, x1), min(y + size, y1))
                    out += [w for w in polys(p, 6)]
    return out


class Mesh:
    """Outlines with a height at every corner. Edges that lie on `seam` get no wall."""

    def __init__(self):
        self.x, self.y, self.n, self.k = [], [], [], []

    def put(self, p, kind, z):
        """kind: 0 land, 1 lake, 2 river; holes follow their outline with 16 added."""
        p = shapely.orient_polygons(p)
        for i, r in enumerate([p.exterior, *[h for h in p.interiors if shapely.Polygon(h).area > 60]]):
            c = shapely.get_coordinates(r)[:-1]
            q = np.round(c / UNIT)
            c = c[np.any(q != np.roll(q, 1, 0), 1)]
            if len(c) < 3:
                if i == 0:
                    return
                continue
            self.x.append(np.round(np.stack([c[:, 0], -c[:, 1]], 1) / UNIT).astype(np.int16))
            self.y.append(np.round(np.clip(z(c[:, 0], c[:, 1]) if callable(z) else np.full(len(c), z), -20, 300) * 100).astype(np.int16))
            self.n.append(len(c))
            self.k.append(kind + (16 if i else 0))


def terrain(frame, lake, river, thin, wide):
    """Land and water as cells. Fine next to the map, coarse far out; along the change of size both sides share their corners."""
    M = Mesh()
    lake, river, wide = lake.simplify(0.8), river.simplify(0.6), wide.simplify(0.6)
    hole = region.buffer(-1.0, join_style="mitre")  # a little under the edge of the map
    dry = shapely.union_all([frame.difference(lake), wide]).difference(river)
    wet, river = (g.buffer(0.7, join_style="mitre") for g in (lake.difference(wide), river))  # a little under the shore

    def z(x, y):
        """Lawn and sidewalk lie a curb above the terrain, but at the edge of the map this must not stick out of its streets."""
        return np.maximum(ground(x, y), 0.9) + 0.10 * np.clip(shapely.distance(region, shapely.points(x, y)) / 30 - 0.1, -1, 1)

    inner = shapely.box(CX0 - 1024, CY1 - NCY * CHUNK - 1024, CX0 + NCX * CHUNK - 512, CY1 + 1024)
    outer = shapely.box(BEYOND[0], BEYOND[1], BEYOND[2], BEYOND[3])
    rim = shapely.segmentize(hole.exterior, 9)
    hole = shapely.Polygon(rim)
    n0 = 0
    for zone, size in ((inner.difference(hole), 64.0), (outer.difference(inner).difference(hole), 256.0), (frame.difference(outer), 2048.0)):
        box = zone.bounds
        for g, kind, top in ((dry, 0, z), (river, 2, 0.0)):
            a = g.intersection(zone)
            for p in cut(a, size, box):
                if size > 64:
                    p = shapely.segmentize(p, 256.0 if size > 256 else 64.0) if p.distance(inner if size == 256 else outer) < 1 else p
                M.put(p, kind, top)
        log("cells", size, len(M.n) - n0, "corners", sum(M.n[n0:]), f"{time.time() - T0:.0f}s")
        n0 = len(M.n)
    for p in cut(wet.difference(hole), 2048.0, frame.bounds):
        M.put(p, 1, 0.0)
    log("lake cells", len(M.n) - n0, "corners", sum(M.n[n0:]))
    walls = Mesh()
    for p in polys(thin, 40):
        walls.put(p.simplify(1.0), 0, 1.9)
    return M, walls


# ------------------------------------------------------- bridges and tracks --
def bends(c, z, tol=0.35):
    """Which points of a line in space are needed to keep it within `tol` metres."""
    keep, todo = {0, len(c) - 1}, [(0, len(c) - 1)]
    P = np.column_stack([c, z])
    while todo:
        a, b = todo.pop()
        if b - a < 2:
            continue
        t = np.linspace(0, 1, b - a + 1)[1:-1, None]
        d = np.linalg.norm(P[a + 1: b] - (P[a] * (1 - t) + P[b] * t), axis=1)
        k = int(d.argmax())
        if d[k] > tol:
            keep.add(a + 1 + k)
            todo += [(a, a + 1 + k), (a + 1 + k, b)]
    return sorted(keep)


def decks(osm, wet):
    """Bridges over the river, viaducts of the expressways and the raised tracks of the L: ribbons with the height the laser saw."""
    x0, y0, x1, y1 = NEAR_BOX
    top = np.load(RAS / "near_omax.npy", mmap_mode="r")
    pos, cls, idx = [], [], []
    todo = defaultdict(list)
    for _i, g, t, _c in osm["lines"]:
        if t.get("bridge") in (None, "no") or region.contains(g) or tunnel(t):
            continue
        hw, rw = t.get("highway"), t.get("railway")
        if hw in WIDTH and (hw.startswith(("motorway", "trunk")) or g.intersects(wet)):
            todo[K.HIGHWAY if hw.startswith(("motorway", "trunk")) else K.STREET, WIDTH[hw] + (0 if hw.startswith(("motorway", "trunk")) else 5)].append(g)
        elif rw in ("subway", "light_rail") or rw == "rail" and g.intersects(wet):
            todo[K.TIES if rw != "rail" else K.BALLAST, 3.4 if rw != "rail" else 4.4].append(g)
    n = made = 0
    for (k, w), gs in todo.items():
        m = linemerge(shapely.union_all(gs).difference(region.buffer(-6)))
        for g in getattr(m, "geoms", [m]):
            if g.geom_type != "LineString" or g.length < 12:
                continue
            s = np.linspace(0, g.length, max(3, int(g.length / 14) + 2))
            c = shapely.get_coordinates(shapely.line_interpolate_point(g, s))
            e = ground(c[:, 0], c[:, 1])
            z = np.interp(s, [0, s[-1]], [e[0], e[-1]])
            near = (c[:, 0] > x0 + 3) & (c[:, 0] < x1 - 3) & (c[:, 1] > y0 + 3) & (c[:, 1] < y1 - 3)
            seen = np.full(len(s), np.nan)
            for q in np.flatnonzero(near):
                a, b = int(y1 - c[q, 1]), int(c[q, 0] - x0)
                v = np.asarray(top[a - 2: a + 3, b - 2: b + 3])
                v = v[v > -1e8] - LAKE_Z
                v = v[(v > e[q] + 1.5) & (v < e[q] + 22)]
                if len(v) > 2:
                    seen[q] = np.median(v)
            ok = np.isfinite(seen)
            if ok.sum() >= max(2, 0.4 * len(s)):
                z = ndi.median_filter(np.interp(s, s[ok], seen[ok]), 5, mode="nearest")
            elif k in (K.TIES, K.BALLAST):
                z = e + (6.6 if k == K.TIES else 5.0)
            z = np.maximum(z, e + 0.15) + 0.25
            keep = bends(c, z)
            s, c, z = s[keep], c[keep], z[keep]
            d = np.gradient(c, axis=0)
            d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]
            off = np.stack([-d[:, 1], d[:, 0]], 1) * w / 2
            l, r = c + off, c - off
            th = 1.5
            strips = ((l, z, r, z, k), (r, z, r, z - th, WALL if k in (K.HIGHWAY, K.BALLAST) else STEEL), (l, z - th, l, z, WALL if k in (K.HIGHWAY, K.BALLAST) else STEEL))
            for p, zp, q, zq, kk in strips:
                v = np.empty((2 * len(s), 3))
                v[::2], v[1::2] = np.column_stack([p[:, 0], zp, -p[:, 1]]), np.column_stack([q[:, 0], zq, -q[:, 1]])
                a = np.arange(0, 2 * len(s) - 2, 2)[:, None] + n
                idx.append(np.concatenate([a + [0, 1, 3], a + [0, 3, 2]], 1).ravel())
                pos.append(v)
                cls.append(np.full(len(v), kk))
                n += len(v)
            made += 1
    log("bridges and tracks", made, "triangles", sum(len(i) for i in idx) // 3)
    return np.concatenate(pos).astype(np.float32), np.concatenate(cls).astype(np.uint8), np.concatenate(idx).astype(np.uint32)


def plan():
    osm = load("beyond_osm.pkl")
    L = areas_by_class(osm)
    frame, lake = shoreline()
    lake = shapely.union_all([lake, *[g.buffer(3) for g in L["harbor"]]]).intersection(frame)
    thin, wide = breakwaters(osm, lake)
    # The shoreline goes around the breakwaters as well, a little wider: small islands of lawn. They are part of the wall.
    rim = [g for g in polys(frame.difference(lake)) if g.area < 60000 and g.intersection(thin).area > 0.25 * g.area]
    thin, lake = shapely.union_all([thin, *rim]).buffer(0.3).buffer(-0.3), shapely.union_all([lake, *[g.buffer(0.5) for g in rim]])
    log("walls in the lake", len(polys(thin)), "with a shore of their own", len(rim))
    L["stone"].append(thin)
    river = shapely.union_all([g for g in L["river"] if g.area > 900]).difference(lake)
    land = frame.difference(lake).union(wide)
    bld = load("beyond_bld.pkl")
    foot = [b["poly"] for b in bld if b["poly"].area > 30]
    foot += [g for b in load("buildings2.pkl") for g in [b["poly"]]]
    A = paint(Sheet(PA, RA), osm, L, (lake.difference(wide), river, land), foot)
    B = horizon_plan(osm, L, (lake.difference(wide), river, land), foot)
    names = {v: k for k, v in vars(K).items() if isinstance(v, int)}
    u, c = np.unique(A[A != K.LAKE], return_counts=True)
    log("plan", A.shape, B.shape, {names[a]: f"{100 * b / c.sum():.1f}" for a, b in sorted(zip(u, c), key=lambda q: -q[1])[:14]}, f"{time.time() - T0:.0f}s")
    M, W = terrain(frame, lake, river, thin, wide)
    shapely.prepare(river)
    dp, dk, di = decks(osm, river)
    blob = pack({"a": A.ravel(), "b": B.ravel(), "lx": np.concatenate(M.x).ravel(), "ly": np.concatenate(M.y), "ln": np.array(M.n, np.uint16), "lk": np.array(M.k, np.uint8),
                 "wx": np.concatenate(W.x).ravel(), "wn": np.array(W.n, np.uint16), "wk": np.array(W.k, np.uint8), "dp": dp.ravel(), "dk": dk, "di": di},
                {"aw": A.shape[1], "ah": A.shape[0], "ax": PA[0], "az": -PA[3], "ar": RA, "bw": B.shape[1], "bh": B.shape[0], "bx": PB[0], "bz": -PB[3], "br": RB, "unit": UNIT})
    (DST / "plan.bin").write_bytes(blob)
    np.save(WORK / "beyond_plan_a.npy", A)
    log(f"plan.bin {len(blob) / 1e6:.2f} MB, {len(M.n)} pieces, {sum(M.n)} corners, {time.time() - T0:.0f}s")


# ------------------------------------------------------------------- tiles --
def rows_of(gs, gap):
    """Houses that stand wall to wall or nearly so, as a few long blocks."""
    u = shapely.union_all(shapely.buffer(gs, gap, join_style="mitre", mitre_limit=2)).buffer(-gap, join_style="mitre", mitre_limit=2)

    def split(p, depth=0):
        r = p.minimum_rotated_rectangle
        if r.geom_type != "Polygon" or p.area / r.area > 0.62 or p.area < 330 or depth > 6:
            return [p]
        e = np.array(r.exterior.coords)
        a = max(e[1] - e[0], e[2] - e[1], key=lambda v: np.hypot(*v))
        a, c = a / np.hypot(*a), np.array(r.centroid.coords[0])
        t = np.array([-a[1], a[0]]) * 1e4
        half = shapely.Polygon([c - t, c + t, c + t - a * 1e4, c - t - a * 1e4])
        return [w for q in (p.intersection(half), p.difference(half)) for k in polys(q, 90) for w in split(k, depth + 1)]

    return [q for p in polys(u, 90) for q in split(p)]


def blocks(B):
    """Boxes for the low houses of a tile: middle, half length and half width, turn, base, height, kind, seed, share of pitched roofs."""
    out = []
    H = np.array([b["h"] - (0.22 * b["roof"]["slope"] * np.sqrt(b["poly"].area) if b["roof"] else 0) for b in B]).clip(2.6, 40)
    for lo, hi in ((0, 6.2), (6.2, 9.6), (9.6, 99)):  # one, two and more storeys
        k = np.flatnonzero((H >= lo) & (H < hi))
        if not len(k):
            continue
        g = np.array([B[i]["poly"] for i in k], object)
        R = rows_of(g, 2.3)
        if not R:
            continue
        t = shapely.STRtree(g)
        for p in R:
            q = t.query(p, predicate="intersects")
            if not len(q):
                continue
            a = shapely.area(g[q])
            e = np.array(p.minimum_rotated_rectangle.exterior.coords)
            u, v = e[1] - e[0], e[2] - e[1]
            if np.hypot(*u) < np.hypot(*v):
                u, v = v, u
            lu = np.hypot(*u)
            c = p.centroid
            st = Counter()
            for i, w in zip(q, a):
                st[B[k[i]]["style"]] += w
            main = B[k[q[int(a.argmax())]]]
            out.append((c.x, c.y, lu / 2, max(1.6, p.area / lu / 2), np.arctan2(u[1], u[0]) % np.pi, float(np.average([B[k[i]]["gmed"] for i in q], weights=a)), float(np.average(H[k[q]], weights=a)),
                        st.most_common(1)[0][0], main["seed"] & 255, float(np.average([B[k[i]]["roof"] is not None for i in q], weights=a))))
    return out


def canopy(name, box, res):
    """Height of the tree crowns above ground, on the grid of one of the LiDAR rasters."""
    v = np.asarray(np.load(RAS / f"{name}_vmax.npy", mmap_mode="r"))
    h, w = v.shape
    out = np.zeros((h, w), np.float32)
    x = box[0] + (np.arange(w) + 0.5) * res
    for r in range(0, h, 512):
        y = box[3] - (np.arange(r, min(r + 512, h)) + 0.5) * res
        X, Y = np.meshgrid(x, y)
        q = v[r: r + 512]
        c = np.where(q > -1e8, q - LAKE_Z - DEM.bilinear(X, Y), 0)
        c[(c > 34) | (c < 2)] = 0  # wires, birds, hedges
        out[r: r + 512] = c
    return out


def crowns(chm, x0, y1, res, blur, reach, least, most=9):
    """Tree tops in a canopy raster: x, y, height, crown radius. Works in bands to save memory."""
    out, H, pad = [], chm.shape[0], int(60 / res)
    for r0 in range(0, H, 3000):
        a, b = max(0, r0 - pad), min(H, r0 + 3000 + pad)
        c = chm[a:b]
        full = cv2.dilate(c, np.ones((3, 3)))
        sm = cv2.GaussianBlur(full, (0, 0), blur)
        k = int(reach / res) | 1
        big = cv2.dilate(sm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k + 4, k + 4)))
        few = cv2.dilate(sm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
        pk = (sm == np.where(sm > 12, big, few)) & (sm > least)
        r, q = np.nonzero(pk)
        h = cv2.dilate(c, np.ones((5, 5)))[r, q] * 0.98
        lab = np.ones(c.shape, np.uint8)
        lab[r, q] = 0
        d, own = cv2.distanceTransformWithLabels(lab, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        of = own[r, q]
        hh = np.zeros(own.max() + 1, np.float32)
        hh[of] = h
        m = (full > np.maximum(2.2, 0.4 * hh[own])) & (d < most / res)
        n = np.bincount(own[m], minlength=len(hh))[of]
        rad = np.clip(np.sqrt(n * res * res / np.pi), 0.9, most)
        keep = (r + a >= r0) & (r + a < r0 + 3000)
        out.append(np.column_stack([x0 + (q + 0.5) * res, y1 - (r + a + 0.5) * res, h, rad])[keep])
    return np.vstack(out)


def lamps(osm):
    """Street lamps by the rule of build_props.py, and those of the map itself: x, y, height above the lake."""
    out = []
    for _i, g, t, _c in osm["lines"]:
        hw = t.get("highway")
        sp = LAMPS.get(hw)
        if not sp or tunnel(t) or g.length < 12:
            continue
        s = np.arange(sp * 0.35, g.length, sp)
        p = shapely.get_coordinates(shapely.line_interpolate_point(g, s))
        d = shapely.get_coordinates(shapely.line_interpolate_point(g, np.minimum(s + 1, g.length))) - shapely.get_coordinates(shapely.line_interpolate_point(g, np.maximum(s - 1, 0)))
        d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]
        n, w = np.stack([-d[:, 1], d[:, 0]], 1), WIDTH.get(hw, 10) / 2 + 0.7
        for side in ((1, -1) if hw in ("primary", "secondary") else (0,)):
            sg = np.where(np.arange(len(s)) % 2, 1, -1) if side == 0 else np.full(len(s), side)
            out.append(np.column_stack([p + n * (sg * w)[:, None], np.full(len(s), 9.2 if side else 7.4)]))
    A = np.vstack(out)
    A = A[~shapely.contains_xy(region, A[:, 0], A[:, 1])]
    P = load("props.pkl")["props"]
    P = P[P[:, 2] == 0]
    h, arm = np.array([(7.4, 1.85), (9.2, 2.65), (8.9, 2.45), (12.5, 0)])[P[:, 4].astype(int).clip(0, 3)].T  # by variant, as the app draws them: here the light has to sit in the head of the lamp
    A = np.vstack([A, np.column_stack([P[:, 0] + arm * np.cos(P[:, 3]), P[:, 1] + arm * np.sin(P[:, 3]), h])])
    A[:, 2] += ground(A[:, 0], A[:, 1])
    return np.column_stack([A, np.zeros(len(A))])


def traffic(osm):
    """Straight stretches of the expressways and main streets for the lights of cars at night: start, end, height, metres per second."""
    out = []
    for _i, g, t, _c in osm["lines"]:
        hw = t.get("highway")
        fast = hw in ("motorway", "trunk")
        if not (fast or hw in ("primary", "secondary")) or tunnel(t) or g.length < 40:
            continue
        c = shapely.get_coordinates(g.simplify(5))
        c = shapely.get_coordinates(shapely.segmentize(shapely.LineString(c), 900))
        d = np.diff(c, axis=0)
        n = np.stack([d[:, 1], -d[:, 0]], 1) / np.maximum(np.hypot(*d.T), 1e-6)[:, None] * (3.0 if t.get("oneway") != "yes" else 0)  # the right-hand side
        ways = [(c[:-1] + n, c[1:] + n)] + ([(c[1:] - n, c[:-1] - n)] if t.get("oneway") != "yes" else [])
        for a, b in ways:
            m = np.hypot(*(b - a).T) > 25
            z = np.maximum(ground(a[:, 0], a[:, 1]), ground(b[:, 0], b[:, 1])) + (6.5 if t.get("bridge") not in (None, "no") and fast else 1.0)
            out.append(np.column_stack([a, b, z, np.full(len(a), 24 if fast else 11)])[m])
    return np.vstack(out)


def tile_of(x, y):
    return np.floor((np.asarray(x) - TX0) / T).astype(int), np.floor((TY1 - np.asarray(y)) / T).astype(int)


def split(A):
    """Rows of an array by tile."""
    i, j = tile_of(A[:, 0], A[:, 1])
    o = np.lexsort((j, i))
    cuts = np.nonzero(np.diff(i[o]) | np.diff(j[o]))[0] + 1
    return {(int(i[g[0]]), int(j[g[0]])): A[g] for g in np.split(o, cuts) if len(g)}


def trees_of(A, cx, cy, p):
    """Tree arrays as the far tiles of the map have them."""
    return {p + "x": np.round((A[:, 0] - cx) * 50).astype(np.int16), p + "y": np.round(-(A[:, 1] - cy) * 50).astype(np.int16), p + "g": np.round(ground(A[:, 0], A[:, 1]) * 100).astype(np.int16),
            p + "h": np.clip(np.round(A[:, 2] * 5), 1, 255).astype(np.uint8), p + "r": np.clip(np.round(A[:, 3] * 20), 1, 255).astype(np.uint8)}


def tiles():
    from write_chunks import pack_buildings

    osm, S = load("beyond_osm.pkl"), load("beyond_bld.pkl")
    sky = load("skyline_ids.pkl") if (WORK / "skyline_ids.pkl").exists() else set()
    S = [b for b in S if b["id"] not in sky]
    inside = [b for b in load("buildings2.pkl") if not (b["style"] in (0, 15) and b["h"] < 6) and not b.get("custom")]
    plan_a = np.load(WORK / "beyond_plan_a.npy")

    def where(x, y):
        """Ground class at points, from the fine plan; lawn outside of it."""
        c, r = ((x - PA[0]) / RA).astype(int), ((PA[3] - y) / RA).astype(int)
        ok = (c >= 0) & (r >= 0) & (c < plan_a.shape[1]) & (r < plan_a.shape[0])
        return np.where(ok, plan_a[r.clip(0, plan_a.shape[0] - 1), c.clip(0, plan_a.shape[1] - 1)], K.LAWN)

    # A tile shows single houses only if it has all of them. Those that reach past the finely measured belt stay rows at any distance.
    corners = lambda i, j: [shapely.Point(TX0 + (i + a) * T, TY1 - (j + b) * T) for a in (0, 1) for b in (0, 1)]  # noqa: E731
    fine = {(i, j) for i in range(NTX) for j in range(NTY) if max(region.distance(p) for p in corners(i, j)) < BEYOND_NEAR + 250}
    near, wide, low = defaultdict(list), defaultdict(list), defaultdict(list)
    for b in S:
        c = b["poly"].centroid
        k = tuple(int(v) for v in tile_of(c.x, c.y))
        a = b["poly"].area
        b["ch"] = 65535
        if k in fine:
            if b["h"] >= TALL or a >= 900:
                wide[k].append(b)
            else:
                near[k].append(b) if not (b["style"] == 0 and b["h"] < 6) else None
                low[k].append(b) if a > 75 else None
        elif b["h"] >= 18 or a >= 2600 and b["h"] > 5 or b["h"] >= 14 and a >= 1200:
            wide[k].append(b)
        elif a > 75:
            low[k].append(b)
    for b in inside:
        if b["h"] < TALL:
            c = b["poly"].centroid
            low[tuple(int(v) for v in tile_of(c.x, c.y))].append(b)
    log("near houses", sum(map(len, near.values())), "in", len(near), "tiles; wide", sum(map(len, wide.values())), "; in rows", sum(map(len, low.values())), f"{time.time() - T0:.0f}s")
    # Trees: single ones close to the map, clumps everywhere.
    c1 = canopy("near", NEAR_BOX, 1.0)
    one = crowns(c1, NEAR_BOX[0], NEAR_BOX[3], 1.0, 1.4, 7, 2.6)
    del c1
    c2 = canopy("wide", BEYOND, 2.0)
    many = crowns(c2, BEYOND[0], BEYOND[3], 2.0, 2.8, 26, 1.5, 13)
    del c2
    BAD = (K.HIGHWAY, K.LAKE, K.RIVER, K.POND, K.BALLAST, K.DIRT, K.ROCK, K.PIER)  # no trees there: gantries, masts, and what stood on a building site before it was cleared
    hand = shapely.union_all([g for i, g, _t in osm["areas"] if i in HAND]).buffer(10)  # the laser took the domes and railings of the pier for bushes
    shapely.prepare(hand)
    one, many = (A[~np.isin(where(A[:, 0], A[:, 1]), BAD) & ~shapely.contains_xy(hand, A[:, 0], A[:, 1])] for A in (one, many))
    many = many[many[:, 3] > 3.4]
    inn = shapely.contains_xy(region, one[:, 0], one[:, 1])
    log("trees", len(one), "on the map", int(inn.sum()), "(it has", len(load("props.pkl")["trees"]), "itself), height pct", np.percentile(one[:, 2], [5, 50, 95]).round(1), "radius", np.percentile(one[:, 3], [5, 50, 95]).round(1), "clumps", len(many), "height", np.percentile(many[:, 2], [5, 50, 95]).round(1), "radius", np.percentile(many[:, 3], [5, 50, 95]).round(1), f"{time.time() - T0:.0f}s")
    one = one[~inn & (one[:, 2] > 4.5) & (one[:, 3] > 1.0)]
    i, j = tile_of(one[:, 0], one[:, 1])
    one = one[[(int(a), int(b)) in fine for a, b in zip(i, j)]]
    lit = lamps(osm)
    red = [(c.x, c.y, b["gmed"] + b["h"] + 2.5, 1) for b in S if b["h"] > 75 for c in [b["poly"].centroid]]  # aircraft lamps outside downtown, where the skyline has its own
    log("lamps", len(lit), "red ones", len(red))
    one, many, lit, cars = split(one), split(many), split(np.vstack([lit, red])), split(traffic(osm))
    index = dict(tile=T, x0=TX0, z0=-TY1, nx=NTX, nz=NTY, around=AROUND, far=[], near=[])
    blob, at, tot = [], 0, Counter()
    for J in range(NTY):
        for I in range(NTX):
            k, cx, cy = (I, J), TX0 + (I + 0.5) * T, TY1 - (J + 0.5) * T
            A = pack_buildings(wide[k], cx, cy, False, far=True) if wide[k] else {}
            A.pop("bch", None)
            R = np.array(blocks(low[k])).reshape(-1, 10)
            if len(R):
                q = lambda v, s, t: np.clip(np.round(v * s), np.iinfo(t).min, np.iinfo(t).max).astype(t)  # noqa: E731
                A.update(rx=q(R[:, 0] - cx, 50, np.int16), rz=q(-(R[:, 1] - cy), 50, np.int16), rl=q(R[:, 2], 100, np.uint16), rw=q(R[:, 3], 100, np.uint16), ra=np.round(R[:, 4] / np.pi * 256).astype(int).astype(np.uint8),
                         ry=q(R[:, 5], 100, np.int16), rh=q(R[:, 6], 10, np.uint8), rs=q(R[:, 7], 1, np.uint8), rd=q(R[:, 8], 1, np.uint8), rp=q(R[:, 9], 255, np.uint8))
            if k in many:
                A.update(trees_of(many[k], cx, cy, "k"))
            if k in lit:
                l = lit[k]
                A.update(mx=np.round((l[:, 0] - cx) * 50).astype(np.int16), mz=np.round(-(l[:, 1] - cy) * 50).astype(np.int16), my=np.round(l[:, 2] * 50).astype(np.int16), mk=l[:, 3].astype(np.uint8))
            if k in cars:
                v = cars[k]
                A.update(vx=np.round((v[:, 0] - cx) * 20).astype(np.int16), vz=np.round(-(v[:, 1] - cy) * 20).astype(np.int16), vu=np.round((v[:, 2] - v[:, 0]) * 20).astype(np.int16), vw=np.round(-(v[:, 3] - v[:, 1]) * 20).astype(np.int16),
                         vy=np.round(v[:, 4] * 50).astype(np.int16), vs=v[:, 5].astype(np.uint8))
            if A:
                b = pack(A, {"I": I, "J": J, "cx": cx, "cz": -cy})
                index["far"].append([I, J, at, len(b)])
                blob.append(b)
                at += len(b)
                tot.update(rows=len(R), wide=len(wide[k]), clumps=len(many.get(k, ())), lamps=len(lit.get(k, ())), cars=len(cars.get(k, ())))
            if near[k] or k in one:
                N = pack_buildings(near[k], cx, cy, False, far=True)
                if k in one:
                    N.update(trees_of(one[k], cx, cy, "t"))
                    N["tc"] = np.full(len(one[k]), 65535, np.uint16)
                b = pack(N, {"I": I, "J": J, "cx": cx, "cz": -cy})
                (DST / f"{I}_{J}.bin").write_bytes(b)
                index["near"].append([I, J, len(b), len(near[k])])
                tot.update(houses=len(near[k]), trees=len(one.get(k, ())), near=len(b))
    keep = {f"{i}_{j}.bin" for i, j, *_ in index["near"]}
    for p in DST.glob("*_*.bin"):
        if p.name not in keep:
            p.unlink()
    (DST / "far.bin").write_bytes(b"".join(blob))
    (DST / "index.json").write_text(json.dumps(index, separators=(",", ":")))
    log("tiles", len(index["far"]), "near", len(index["near"]), dict(tot), f"far.bin {at / 1e6:.2f} MB, near tiles {tot['near'] / 1e6:.2f} MB, {time.time() - T0:.0f}s")


if __name__ == "__main__":
    DST.mkdir(parents=True, exist_ok=True)
    want = sys.argv[1:] or ["plan", "tiles"]
    if "plan" in want:
        plan()
    if "tiles" in want:
        tiles()
