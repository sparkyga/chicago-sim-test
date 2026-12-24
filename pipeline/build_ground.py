"""Cut the surface polygons into watertight per-chunk triangle meshes.

Every chunk is noded together with an 8 m lattice (refined to 4 / 2 m where the
terrain bends) and polygonised, so neighbouring surfaces share vertices and the
mesh can follow the terrain without cracks. Output: data/work/ground/*.npz

usage: build_ground.py [--flat] [i,j i,j ...]   (default: all chunks)
"""
import multiprocessing as mp
import pickle
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import cv2
import numpy as np
import shapely
from common import CHUNK, NCX, NCY, WORK, Grid, chunk_box, content_polygon, log
from scipy import ndimage as ndi

FLAT = "--flat" in sys.argv
OUT = WORK / ("ground_flat" if FLAT else "ground")
CELL, MARGIN, GRIDS = 8.0, 24.0, 0.02
G = {}


def smooth_shore(ras):
    """A single cell of lake with land on three sides is a slip of the raster: the quay as it is drawn has no such notch, and one would swim in it."""
    land = (ras != K.LAKE) & (ras != K.NONE)
    p = np.pad(ras, 1)
    side = np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]])
    firm = np.pad(land, 1)
    firm = np.stack([firm[:-2, 1:-1], firm[2:, 1:-1], firm[1:-1, :-2], firm[1:-1, 2:]]) & ~np.isin(side, K.WATER)
    r, c = np.nonzero((ras == K.LAKE) & (firm.sum(0) >= 3))
    ras[r, c] = side[firm.argmax(0)[r, c], r, c]
    return ras


def strips():
    """A house right at the roadway still has a sidewalk: the two metres in front of it, where that leaves the street
    wide enough. Not for what spans a street, such as a station on a viaduct."""
    d = pickle.loads((WORK / "layers.pkl").read_bytes())
    st = np.array([g for k, _, g in d["layers"] if k == K.STREET], object)
    b = np.array(pickle.loads((WORK / "buildings_simple.pkl").read_bytes()), object)
    i, j = shapely.STRtree(st).query(b, predicate="dwithin", distance=0.5)
    over = np.bincount(i, shapely.area(shapely.intersection(b[i], st[j])), len(b)) / shapely.area(b)
    near = b[np.setdiff1d(i, np.flatnonzero(over > 0.4))]
    zone = shapely.union_all(near).buffer(30)
    road = shapely.intersection(shapely.union_all(st[shapely.intersects(st, zone)]), zone)
    out = shapely.intersection(shapely.buffer(near, 2.0, join_style="mitre", mitre_limit=2), road)
    narrow = lambda g: shapely.difference(g, g.buffer(-2.4).buffer(2.5))
    tight = shapely.difference(narrow(shapely.difference(road, shapely.union_all(out))), narrow(road).buffer(0.2)).buffer(0.3)
    keep = (shapely.area(shapely.intersection(shapely.buffer(out, 5), tight)) < 12) & (shapely.area(out) > 3)
    log("sidewalks laid in front of houses at the roadway", int(keep.sum()), "of", len(near), "area", round(float(shapely.area(out[keep]).sum())))
    (WORK / "strips.pkl").write_bytes(pickle.dumps([p for g in out[keep] for p in polys(g) if p.area > 1.5]))


def settle(q, wall, free):
    """Triangles at the foot of a wall that go with their neighbours, so that it does not end in teeth across the lane. q: corners, free: who may change."""
    code = (q[..., 0].astype(np.uint64) << np.uint64(16)) | q[..., 1].astype(np.uint64)
    a, b = code[:, [0, 1, 2]].ravel(), code[:, [1, 2, 0]].ravel()
    key = np.stack([np.minimum(a, b), np.maximum(a, b)], 1)
    _u, side = np.unique(key, axis=0, return_inverse=True)
    side, own = side.ravel(), np.repeat(np.arange(len(q)), 3)
    order = np.argsort(side, kind="stable")
    s, o = side[order], own[order]
    pair = np.flatnonzero(s[1:] == s[:-1])
    m, n = np.r_[o[pair], o[pair + 1]], np.r_[o[pair + 1], o[pair]]
    wall = wall.copy()
    for _turn in range(4):
        by = np.bincount(m, wall[n], len(q))
        all_ = np.bincount(m, minlength=len(q))
        wall = np.where(free, np.where(wall, by >= np.minimum(2, all_), by >= 2), wall)
    return wall


def banks(x0, y1, around=24):
    """Where the ground is as steep as a wall for more than a few metres, on a grid of 2 m around a chunk. Single steep triangles in a
    lawn are not concrete."""
    z = G["dem"].bilinear(*np.meshgrid(np.arange(x0 - around + 1, x0 + CHUNK + around, 2.0), np.arange(y1 + around - 1, y1 - CHUNK - around, -2.0)))
    lab, _n = ndi.label(np.hypot(*np.gradient(z, 2.0)) > 0.8, np.ones((3, 3)))
    big = np.bincount(lab.ravel()) >= 14
    big[0] = False
    return Grid(ndi.binary_dilation(big[lab], np.ones((3, 3))), x0 - around, y1 + around, 2.0)


def init(flat):
    G["flat"] = flat
    d = pickle.loads((WORK / ("layers_flat.pkl" if flat else "layers.pkl")).read_bytes())
    if not flat:  # where a bridge meets the ground, the road goes on
        ends = pickle.loads((WORK / "decks.pkl").read_bytes())
        prio = {}
        for k, p, _ in d["layers"]:
            prio[k] = min(p, prio.get(k, 99))
        d["layers"] = [*d["layers"], *((k, prio.get(k, 9), g) for k, g in ends["flat"])]
        d["paint"] = [*d["paint"], *pickle.loads((WORK / "paint.pkl").read_bytes())["paint"], *ends["fpaint"]]
        d["layers"] += [(K.SIDEWALK, 0, g) for g in pickle.loads((WORK / "strips.pkl").read_bytes())]
    d["layers"].sort(key=lambda t: t[1])
    G["lc"] = np.array([k for k, _, _ in d["layers"]])
    G["lp"] = np.array([p for _, p, _ in d["layers"]])
    G["lg"] = np.array([g for _, _, g in d["layers"]], object)
    G["lt"] = shapely.STRtree(G["lg"])
    G["pc"] = np.array([k for k, _ in d["paint"]])
    G["pg"] = np.array([g for _, g in d["paint"]], object)
    G["pt"] = shapely.STRtree(G["pg"])
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    G["dem"] = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
    G["region"] = content_polygon()
    if not flat:
        osm = pickle.loads((WORK / "osm.pkl").read_bytes())
        river = shapely.union_all([g for _i, g, t in osm["areas"] if t.get("natural") == "water" and t.get("water") in ("river", "canal")])
        shapely.prepare(river)
        G["hand"] = shapely.union_all([g.buffer(100) for _w, g, _r, t, _c in osm["lines"] if t.get("highway") and (
            t.get("bridge") not in (None, "no") and g.intersects(river) or "Bloomingdale" in t.get("name", "") or "606" in t.get("name", ""))])
        shapely.prepare(G["hand"])
    b = WORK / "buildings_simple.pkl"
    if b.exists():
        g = pickle.loads(b.read_bytes())
        G["bg"] = np.array([q.buffer(-0.7) for q in g], object)
        G["bt"] = shapely.STRtree(G["bg"])


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    return [p for p in getattr(g, "geoms", []) for p in polys(p)]


def solid(g):
    """Only the polygon parts of a geometry (overlay can leave lines/points)."""
    if g.geom_type in ("Polygon", "MultiPolygon"):
        return g
    return shapely.MultiPolygon(polys(g))


def lattice(x0, y0, x1, y1):
    """8 m grid lines over the expanded box plus refinement where needed."""
    ex0, ey0, ex1, ey1 = x0 - CELL, y0 - CELL, x1 + CELL, y1 + CELL
    L = []
    for v in np.arange(ex0, ex1 + 0.1, CELL):
        L.append([(v, ey0), (v, ey1)])
    for v in np.arange(ey0, ey1 + 0.1, CELL):
        L.append([(ex0, v), (ex1, v)])
    if G["flat"]:
        return shapely.linestrings(np.array(L))
    # Heights on a 1 m lattice over the box.
    n = int(round((ex1 - ex0)))
    gx = ex0 + np.arange(n + 1)
    gy = ey0 + np.arange(n + 1)
    Z = G["dem"].bilinear(*np.meshgrid(gx, gy))

    def bad(step, tol):
        """Cells of size `step` whose surface strays from a plane pair."""
        m = n // step
        a = Z[:-1:step, :-1:step][:m, :m]
        b = Z[:-1:step, step::step][:m, :m]
        c = Z[step::step, :-1:step][:m, :m]
        d = Z[step::step, step::step][:m, :m]
        err = np.zeros((m, m))
        for u in range(0, step + 1, max(1, step // 4)):
            for v in range(0, step + 1, max(1, step // 4)):
                fu, fv = u / step, v / step
                z = Z[v: v + m * step: step, u: u + m * step: step][:m, :m]
                e = a * (1 - fu) * (1 - fv) + b * fu * (1 - fv) + c * (1 - fu) * fv + d * fu * fv
                err = np.maximum(err, np.abs(z - e))
        return err > tol

    b8 = bad(8, 0.13)
    b4 = bad(4, 0.16)
    for r, c in zip(*np.nonzero(b8)):
        cx, cy = ex0 + c * 8, ey0 + r * 8
        L.append([(cx + 4, cy), (cx + 4, cy + 8)])
        L.append([(cx, cy + 4), (cx + 8, cy + 4)])
        for dr in (0, 1):
            for dc in (0, 1):
                if b4[2 * r + dr, 2 * c + dc]:
                    qx, qy = cx + 4 * dc, cy + 4 * dr
                    L.append([(qx + 2, qy), (qx + 2, qy + 4)])
                    L.append([(qx, qy + 2), (qx + 4, qy + 2)])
    return shapely.linestrings(np.array(L))


def chunk(job):
    i, j = job
    OUT = WORK / ("ground_flat" if G["flat"] else "ground")
    t0 = time.time()
    x0, y0, x1, y1 = chunk_box(i, j)
    box = shapely.box(x0, y0, x1, y1)
    region = G["region"]
    if not region.intersects(box):
        return i, j, None
    big = shapely.box(x0 - MARGIN, y0 - MARGIN, x1 + MARGIN, y1 + MARGIN)
    ebox = shapely.box(x0 - CELL, y0 - CELL, x1 + CELL, y1 + CELL)
    idx = np.sort(G["lt"].query(big, predicate="intersects"))
    acc = shapely.Polygon()
    cls_p, cls_k = [], []
    pr = G["lp"][idx] * 100 + G["lc"][idx]
    street = shapely.Polygon()
    for key in np.unique(pr):
        sel = idx[pr == key]
        k = int(G["lc"][sel[0]])
        u = shapely.union_all(G["lg"][sel])
        if k in (K.STREET, K.HIGHWAY):  # round the kerb returns
            u = u.buffer(3.4, quad_segs=4).buffer(-3.4, quad_segs=4)
            u = u.buffer(-0.8, quad_segs=2).buffer(0.8, quad_segs=2)
        elif k in (K.ALLEY, K.SERVICE, K.SIDEWALK, K.PATH, K.TRAIL):
            u = u.buffer(0.5, quad_segs=2).buffer(-0.5, quad_segs=2)
        u = solid(shapely.intersection(u, ebox))
        u = solid(shapely.set_precision(solid(shapely.difference(u, acc)).simplify(0.05), GRIDS))
        if u.is_empty:
            continue
        if k in (K.STREET, K.HIGHWAY):
            street = solid(street.union(u))
        acc = solid(shapely.union_all([acc, u], grid_size=GRIDS))
        for p in polys(u):
            if p.area > 0.4:
                cls_p.append(p)
                cls_k.append(k)
    # Paint only exists on its own surface.
    pp, pk = [], []
    pi = G["pt"].query(ebox, predicate="intersects")
    if len(pi):
        on_street = np.isin(G["pc"][pi], (K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN))
        for sel, mask in ((pi[~on_street], None), (pi[on_street], street)):
            if not len(sel):
                continue
            for k in np.unique(G["pc"][sel]):
                u = solid(shapely.union_all(G["pg"][sel[G["pc"][sel] == k]], grid_size=GRIDS))
                if mask is None:
                    want = (K.PARKING,) if k == K.LOT_PAINT else (K.SIDEWALK, K.PLAZA, K.PAVED) if k == K.TACTILE else (K.COURT, K.PITCH)
                    m = shapely.union_all([p for p, q in zip(cls_p, cls_k) if q in want] or [shapely.Polygon()])
                else:
                    m = mask
                u = solid(shapely.intersection(u, solid(m), grid_size=GRIDS))
                u = solid(shapely.intersection(u, ebox, grid_size=GRIDS))
                for p in polys(u):
                    if p.area > 0.02:
                        pp.append(p)
                        pk.append(int(k))
    allp = np.array(cls_p + pp, object)
    lines = [shapely.boundary(p) for p in allp]
    lines.append(shapely.boundary(region))
    lines = np.array(lines, object)
    lines = shapely.intersection(lines, ebox)
    lat = lattice(x0, y0, x1, y1)
    noded = shapely.union_all(np.concatenate([lines, lat]), grid_size=GRIDS)
    faces = shapely.get_parts(shapely.polygonize([noded]))
    cen = shapely.point_on_surface(faces)
    cx, cy = shapely.get_x(cen), shapely.get_y(cen)
    keep = (cx > x0) & (cx < x1) & (cy > y0) & (cy < y1) & (shapely.area(faces) > 1e-4)
    faces, cen = faces[keep], cen[keep]
    keep = shapely.contains(region, cen)
    faces, cen = faces[keep], cen[keep]
    if not len(faces):
        return i, j, None
    kind = np.full(len(faces), K.LAWN, np.uint8)
    if len(cls_p):
        a, b = shapely.STRtree(np.array(cls_p, object)).query(cen, predicate="within")
        kind[a] = np.array(cls_k, np.uint8)[b]
    if len(pp):
        a, b = shapely.STRtree(np.array(pp, object)).query(cen, predicate="within")
        kind[a] = np.array(pk, np.uint8)[b]
    # Coverage raster (0.5 m) for surface lookups and the overview map, before hidden faces go.
    ras = np.zeros((512, 512), np.uint8)
    order = np.argsort(np.isin(kind, (K.PAINT_WHITE, K.PAINT_YELLOW, K.LOT_PAINT, K.COURT_PAINT, K.TACTILE)))
    flat = {K.PAINT_WHITE: K.STREET, K.PAINT_YELLOW: K.STREET, K.PAINT_GREEN: K.STREET, K.LOT_PAINT: K.PARKING, K.COURT_PAINT: K.COURT, K.TACTILE: K.SIDEWALK}
    for f in order[::-1]:
        c = shapely.get_coordinates(faces[f].exterior)
        q = np.stack([(c[:, 0] - x0), (y1 - c[:, 1])], 1) * 2
        cv2.fillPoly(ras, [np.round(q * 16 - 8).astype(np.int32)], int(flat.get(int(kind[f]), kind[f])), shift=4)
    # Drop land faces hidden inside buildings.
    if "bt" in G:
        land = ~np.isin(kind, K.WATER)
        a, _b = G["bt"].query(faces, predicate="within")
        hid = np.zeros(len(faces), bool)
        hid[a] = True
        faces, kind = faces[~(hid & land)], kind[~(hid & land)]
    # Triangulate.
    tri = shapely.get_parts(shapely.constrained_delaunay_triangles(faces), return_index=True)
    T, own = tri
    c = shapely.get_coordinates(T).reshape(-1, 4, 2)[:, :3]
    area = (c[:, 1, 0] - c[:, 0, 0]) * (c[:, 2, 1] - c[:, 0, 1]) - (c[:, 2, 0] - c[:, 0, 0]) * (c[:, 1, 1] - c[:, 0, 1])
    ok = np.abs(area) > 1e-6
    c, own, area = c[ok], own[ok], area[ok]
    area2 = np.abs(area)
    c[area < 0] = c[area < 0][:, ::-1]  # counter-clockwise seen from above
    q = np.stack([(c[..., 0] - x0), (y1 - c[..., 1])], -1) * (65535 / CHUNK)
    q = np.clip(np.round(q), 0, 65535).astype(np.uint32)
    tk = kind[own]
    if not G["flat"]:  # a bank as steep as a wall is one: concrete. The same for what looks like a road that climbs a bank
        h = G["dem"].bilinear(c[..., 0], c[..., 1])
        u, v = np.concatenate([c[:, 1] - c[:, 0], (h[:, 1] - h[:, 0])[:, None]], 1), np.concatenate([c[:, 2] - c[:, 0], (h[:, 2] - h[:, 0])[:, None]], 1)
        n = np.cross(u, v)
        steep = np.hypot(n[:, 0], n[:, 1]) / np.maximum(np.abs(n[:, 2]), 1e-9)
        road = np.isin(tk, (K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN))
        mid = c.mean(1)
        near = shapely.contains_xy(G["hand"], *mid.T)  # the crossings built by hand are fitted to the ground as it was with 0.42
        wall = (steep > 0.95) & (area2 > 0.02) & banks(x0, y1).nearest(*mid.T) & ~np.isin(tk, (*K.WATER, K.ROCK, K.SAND, K.STEPS, K.PIER))
        up = road & (steep > np.where(near, 0.42, 0.8))
        up[~near] = settle(q, up | wall, road & ~near)[~near] & road[~near]
        tk = np.where(up | wall, K.WALL, tk).astype(np.uint8)
    # Edges where the surface height jumps: kerbs and water banks.
    code = (q[..., 0].astype(np.uint64) << np.uint64(16)) | q[..., 1].astype(np.uint64)
    e0 = code[:, [0, 1, 2]].ravel()
    e1 = code[:, [1, 2, 0]].ravel()
    ek = np.repeat(tk, 3)
    fwd = {}
    lvl = np.where(np.isin(ek, K.WATER), 0, np.where(np.isin(ek, K.LOW), 1, 2))
    for a, b, k, lv in zip(e0.tolist(), e1.tolist(), ek.tolist(), lvl.tolist()):
        fwd[(a, b)] = (k, lv)
    sk = []
    for (a, b), (k, lv) in fwd.items():
        o = fwd.get((b, a))
        if o and lv > o[1]:
            sk.append((a >> 16, a & 65535, b >> 16, b & 65535, k, o[0]))
    skirts = np.array(sk, np.uint16).reshape(-1, 6)
    # Vertices are shared inside a class, split between classes.
    water = np.isin(tk, K.WATER)
    res = {}
    for name, m in (("g", ~water), ("w", water)):
        qq, kk = q[m].reshape(-1, 2), np.repeat(tk[m], 3)
        key = (qq[:, 0].astype(np.uint64) << np.uint64(24)) | (qq[:, 1].astype(np.uint64) << np.uint64(8)) | kk.astype(np.uint64)
        uq, inv = np.unique(key, return_inverse=True)
        res[name + "xy"] = np.stack([(uq >> np.uint64(24)) & np.uint64(65535), (uq >> np.uint64(8)) & np.uint64(65535)], 1).astype(np.uint16)
        res[name + "k"] = (uq & np.uint64(255)).astype(np.uint8)
        res[name + "i"] = inv.reshape(-1, 3).astype(np.uint32)
    np.savez_compressed(OUT / f"{i}_{j}.npz", skirts=skirts, ras=smooth_shore(ras), **res)
    return i, j, (len(res["gxy"]), len(res["gi"]), len(res["wi"]), len(skirts), round(time.time() - t0, 1))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [tuple(map(int, a.split(","))) for a in sys.argv[1:] if "," in a] or [(i, j) for j in range(NCY) for i in range(NCX)]
    t0 = time.time()
    if len(jobs) == NCX * NCY:  # full build: chunk indices may have changed meaning
        for old in OUT.glob("*.npz"):
            old.unlink()
    if not FLAT:
        strips()
    with mp.get_context("spawn").Pool(4, initializer=init, initargs=(FLAT,)) as p:
        n = v = tr = 0
        for i, j, r in p.imap_unordered(chunk, jobs, chunksize=1):
            if r:
                n += 1
                v += r[0]
                tr += r[1]
                if len(jobs) < 12 or n % 40 == 0:
                    log(i, j, r, f"{time.time()-t0:.0f}s")
    log(f"chunks {n} verts {v} tris {tr} {time.time()-t0:.0f}s")
