"""Bridges, viaducts, station platforms and rail lines: everything above ground.

Road and path decks are cut into a planar partition like the ground, but every
vertex carries its own height, read from LiDAR returns on the deck. Rail lines
become centre-line polylines with heights.
Output: data/work/decks.pkl {faces per chunk, edges, rails}
"""
import json
import multiprocessing as mp
import pickle
import sys
import time
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from common import CHUNK, CX0, CY1, LAKE_Z, WORK, Grid, content_polygon, log
from scipy import ndimage as ndi
from shapely.ops import linemerge

G = {}
STEP = 2.0  # spacing of the deck height lattice
EXT = 7.0  # how far decks run onto the approaches


def rasters():
    ras = WORK / "ras"
    G.update(json.loads((ras / "grid.json").read_text()))
    for k in ("omax", "gsum", "gcnt"):
        G[k] = np.load(ras / f"{k}.npy", mmap_mode="r")


def init():
    rasters()
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    G["dem"] = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
    G["bank"] = Grid(np.load(WORK / "dem0.npy", mmap_mode="r"), x0, y1, res)  # before the streets were cut through


def cells(x, y):
    c = np.clip(((x - G["x0"]) / G["res"]).astype(int), 0, G["w"] - 1)
    r = np.clip(((G["y1"] - y) / G["res"]).astype(int), 0, G["h"] - 1)
    return r, c


def top_peak(v, frac=0.34, win=0.55):
    """Highest height at which many returns agree: the deck, not what is under it."""
    v = np.sort(v[np.isfinite(v)])
    if len(v) < 6:
        return np.nan
    hi = np.searchsorted(v, v + win)
    n = hi - np.arange(len(v))
    if n.max() < 5:
        return np.nan
    ok = np.nonzero(n >= max(5, frac * n.max()))[0]
    # last run of qualifying starts; its best-supported position
    i = ok[-1]
    lo = np.searchsorted(v, v[i] - win)
    j = lo + int(n[lo: i + 1].argmax())
    return float(np.median(v[j: hi[j]]))


def observations(x, y, rad, mask=None):
    """LiDAR heights (class 1 tops and ground means) around each point."""
    k = int(rad / 0.5)
    o = (np.arange(-k, k + 1)) * 0.5
    dx, dy = np.meshgrid(o, o)
    X, Y = x[:, None] + dx.ravel()[None], y[:, None] + dy.ravel()[None]
    r, c = cells(X, Y)
    a = G["omax"][r, c].astype(float)
    a = np.where((a > -1e8) & (a < 700), a - LAKE_Z, np.nan)
    n = G["gcnt"][r, c]
    g = np.where(n > 0, G["gsum"][r, c] / np.maximum(n, 1) - LAKE_Z, np.nan)
    if mask is not None:
        m = mask(X, Y)
        a, g = np.where(m, a, np.nan), np.where(m, g, np.nan)
    return a, g


# ------------------------------------------------------------------- decks --
def deck_field(U, core):
    """Smooth deck height on a 2 m lattice over geometry U."""
    x0, y0, x1, y1 = U.bounds
    x0, y1 = np.floor(x0 / STEP) * STEP - 8, np.ceil(y1 / STEP) * STEP + 8
    w, h = int((x1 + 8 - x0) / STEP) + 1, int((y1 - y0 + 8) / STEP) + 1
    gx, gy = np.meshgrid(x0 + (np.arange(w) + 0.5) * STEP, y1 - (np.arange(h) + 0.5) * STEP)
    near = shapely.contains_xy(U.buffer(1.2), gx, gy)
    dem = G["dem"].bilinear(gx, gy)
    Z = np.full(gx.shape, np.nan)
    shapely.prepare(U)
    ii = np.nonzero(near.ravel())[0]
    for s in range(0, len(ii), 4000):
        q = ii[s: s + 4000]
        a, g = observations(gx.ravel()[q], gy.ravel()[q], 3.0, lambda X, Y: shapely.contains_xy(U, X, Y))
        for n, k in enumerate(q):
            Z.ravel()[k] = top_peak(np.concatenate([a[n], g[n]]))
    good = np.isfinite(Z)
    if good.sum() < 4:
        return None
    # Reject local outliers (trucks, sign gantries, gaps showing the river).
    fill = Z.copy()
    idx = ndi.distance_transform_edt(~good, return_distances=False, return_indices=True)
    fill = fill[tuple(idx)]
    med = ndi.median_filter(fill, 11)
    bad = np.abs(fill - med) > 0.7
    good &= ~bad
    if good.sum() < 4:
        return None
    s = 1.6
    num = ndi.gaussian_filter(np.where(good, np.nan_to_num(Z), 0.0), s)
    den = ndi.gaussian_filter(good.astype(float), s)
    idx = ndi.distance_transform_edt(den < 0.02, return_distances=False, return_indices=True)
    F = (num / np.maximum(den, 1e-6))[tuple(idx)]
    # Settle onto the terrain at the abutments, never below it.
    d = F - dem
    t = np.clip((d - 0.12) / 0.5, 0, 1)
    F = dem + np.maximum(d, 0) * t * t * (3 - 2 * t)
    return Grid(F, x0, y1, STEP)


def ribbon(g, wl, wr):
    ps = [g.buffer(wl, single_sided=True), g.buffer(-wr, single_sided=True)]
    ps = [p if p.is_valid else p.buffer(0) for p in ps]
    return shapely.union_all(ps)


def extend(g, a, b):
    c = shapely.get_coordinates(g)
    if a:
        d = c[0] - c[1]
        c = np.vstack([c[0] + d / max(np.hypot(*d), 1e-6) * EXT, c])
    if b:
        d = c[-1] - c[-2]
        c = np.vstack([c, c[-1] + d / max(np.hypot(*d), 1e-6) * EXT])
    return shapely.LineString(c)


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    return [p for q in getattr(g, "geoms", []) for p in polys(q)]


def solid(g):
    return g if g.geom_type in ("Polygon", "MultiPolygon") else shapely.MultiPolygon(polys(g))


def group(job):
    """One connected deck: returns triangles, kerbs and outer edges."""
    gid, feats, plates, paint, fixed = job
    P = 0.02
    U = shapely.union_all([f["poly"] for f in feats] + plates, grid_size=P)
    U = solid(U.buffer(0.15, join_style="mitre").buffer(-0.15, join_style="mitre"))
    if U.is_empty:
        return None
    F = fixed if fixed is not None else deck_field(U, U)
    if F is None:
        return None
    H = (lambda x, y: np.full(np.shape(x), F)) if isinstance(F, float) else F.bilinear
    acc, cp, ck = shapely.Polygon(), [], []
    for f in sorted(feats, key=lambda f: f["prio"]):
        u = solid(shapely.set_precision(solid(f["poly"].intersection(U).difference(acc)), P))
        if u.is_empty:
            continue
        acc = solid(shapely.union_all([acc, u], grid_size=P))
        cp.append(u)
        ck.append(f["cls"])
    pp, pk = [], []
    road = shapely.union_all([p for p, k in zip(cp, ck) if k in (K.STREET, K.HIGHWAY)] or [shapely.Polygon()])
    for k, q in paint:
        u = solid(shapely.intersection(q, solid(road), grid_size=P))
        if not u.is_empty:
            pp.append(u)
            pk.append(k)
    x0, y0, x1, y1 = U.bounds
    C = 4.0
    gx = CX0 + np.arange(np.floor((x0 - CX0) / C), np.ceil((x1 - CX0) / C) + 1) * C
    gy = CY1 - np.arange(np.floor((CY1 - y1) / C), np.ceil((CY1 - y0) / C) + 1) * C
    lat = [[(v, y0 - 9), (v, y1 + 9)] for v in gx] + [[(x0 - 9, v), (x1 + 9, v)] for v in gy]
    lines = [shapely.boundary(U), *[shapely.boundary(p) for p in cp + pp], *shapely.linestrings(np.array(lat))]
    faces = shapely.get_parts(shapely.polygonize([shapely.union_all(lines, grid_size=P)]))
    cen = shapely.point_on_surface(faces)
    keep = shapely.contains(U, cen) & (shapely.area(faces) > 2e-4)
    faces, cen = faces[keep], cen[keep]
    if not len(faces):
        return None
    kind = np.full(len(faces), K.SIDEWALK, np.uint8)
    for ps, ks in ((cp, ck), (pp, pk)):
        if ps:
            a, b = shapely.STRtree(np.array(ps, object)).query(cen, predicate="within")
            kind[a] = np.array(ks, np.uint8)[b]
    T, own = shapely.get_parts(shapely.constrained_delaunay_triangles(faces), return_index=True)
    c = shapely.get_coordinates(T).reshape(-1, 4, 2)[:, :3]
    ar = (c[:, 1, 0] - c[:, 0, 0]) * (c[:, 2, 1] - c[:, 0, 1]) - (c[:, 2, 0] - c[:, 0, 0]) * (c[:, 1, 1] - c[:, 0, 1])
    ok = np.abs(ar) > 1e-5
    c, own, ar = c[ok], own[ok], ar[ok]
    c[ar < 0] = c[ar < 0][:, ::-1]
    z = H(c[..., 0], c[..., 1])
    dem = G["dem"].bilinear(c[..., 0], c[..., 1])
    lift = (z - dem).max(1) > 0.05  # coincident faces belong to the ground mesh
    # There the road goes on at ground level, but no ground way covers it: tell the ground what it is. The same under the
    # first bit of deck, or lawn, which lies a kerb higher than a road, would stick out of it.
    flush = (z - dem).min(1) < 0.3
    low = shapely.union_all(T[ok][flush], grid_size=P) if flush.any() and fixed is None else shapely.Polygon()
    flat = [(k, q) for k, u in zip(ck, cp) for q in polys(shapely.intersection(u, low, grid_size=P)) if q.area > 0.3]
    fpaint = [(k, q) for k, u in zip(pk, pp) for q in polys(shapely.intersection(u, low, grid_size=P)) if q.area > 0.02]
    c, z, tk = c[lift], z[lift], kind[own[lift]]
    if not len(c):
        return dict(flat=flat, fpaint=fpaint)
    q = np.round(c * 50).astype(np.int64)
    key = (q[..., 0] << 32) + (q[..., 1] & 0xFFFFFFFF)
    lvl = np.where(np.isin(tk, K.LOW), 0, 1)
    fwd = {}
    for t in range(len(c)):
        for a, b in ((0, 1), (1, 2), (2, 0)):
            fwd[(int(key[t, a]), int(key[t, b]))] = (t, a, b)
    kerb, edge = [], []
    for (a, b), (t, i, j) in fwd.items():
        o = fwd.get((b, a))
        if o is not None:
            if lvl[t] > lvl[o[0]]:
                kerb.append((*c[t, i], z[t, i], *c[t, j], z[t, j]))
            continue
        edge.append((*c[t, i], z[t, i], *c[t, j], z[t, j]))
    E = np.array(edge).reshape(-1, 6)
    if len(E):
        d = E[:, 3:5] - E[:, :2]
        L = np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-6)
        n = np.stack([d[:, 1], -d[:, 0]], 1) / L[:, None]
        m = (E[:, :2] + E[:, 3:5]) / 2 + n * 0.9
        drop = (E[:, 2] + E[:, 5]) / 2 - G["dem"].bilinear(m[:, 0], m[:, 1])
    else:
        drop = np.zeros(0)
    main = max(feats, key=lambda f: f["poly"].area)["kind"] if feats else "foot"
    return dict(id=gid, tri=c, z=z, k=tk, kerb=np.array(kerb).reshape(-1, 6), edge=E, drop=drop, kind=main, area=U.area, flat=flat, fpaint=fpaint)


def slabs():
    """The walls that hold the banks beside streets (grade_streets.py), each with a slab behind it at the height of the bank."""
    q, out = pickle.loads((WORK / "banks.pkl").read_bytes()), []
    keep, houses = q["keep"], q["houses"]
    for n, b in enumerate(q["banks"]):
        face, back, top, foot, end = (np.asarray(b[k], float) for k in ("face", "back", "top", "foot", "end"))
        for i in range(len(face)):  # not over a trail that runs along the top, nor into a house
            for f in (0.05,) if b["thin"][i] else (1, 0.8, 0.6, 0.45, 0.3, 0.12):
                g = shapely.LineString([face[i], face[i] + (back[i] - face[i]) * f]).buffer(0.3)
                if not keep.intersects(g) and not (houses is not None and houses.intersects(g)):
                    break
            back[i] = face[i] + (back[i] - face[i]) * f
            end[i] = end[i] if f == 1 else top[i]
        cls, tri, z = getattr(K, b["cls"]), [], []
        for i in range(len(face) - 1):
            for t in ((0, 1, 2), (0, 2, 3)):
                P, h = [face[i], back[i], back[i + 1], face[i + 1]], [top[i], end[i], end[i + 1], top[i + 1]]
                tri.append([P[k] for k in t])
                z.append([h[k] for k in t])
        E, kind, thick = [], [], []
        for i in range(len(face) - 1):
            E.append((*face[i + 1], top[i + 1], *face[i], top[i]))
            kind.append(5)
            thick.append(max(top[i] - foot[i], top[i + 1] - foot[i + 1]) + 0.4)
        for i, (u, v) in ((0, (face, back)), (-1, (back, face))):
            h = {id(face): top, id(back): end}
            E.append((*u[i], h[id(u)][i], *v[i], h[id(v)][i]))
            kind.append(6)
            thick.append(top[i] - foot[i] + 0.4)
        out.append(dict(id=200000 + n, tri=np.array(tri), z=np.array(z), k=np.full(len(tri), cls, np.uint8), kerb=np.zeros((0, 6)), edge=np.array(E), drop=np.zeros(len(E)), kind="bank", area=0.0,
                        ekind=np.array(kind), ethick=np.array(thick)))
    return out


# -------------------------------------------------------------------- main --
def main():
    t0 = time.time()
    init()
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    roads = pickle.loads((WORK / "roads2.pkl").read_bytes())
    region = content_polygon()
    shapely.prepare(region)
    # Which nodes touch ordinary ground ways: decks run on past those.
    ground_nodes, FOOT = set(), {"footway": K.SIDEWALK, "cycleway": K.TRAIL, "path": K.PATH, "pedestrian": K.PLAZA, "steps": K.STEPS, "track": K.TRAIL}
    for _i, g, refs, t, _c in osm["lines"]:
        if t.get("highway") and t.get("bridge") in (None, "no"):
            ground_nodes.update(refs)
    feats = []
    for r in roads:
        if not r["bridge"] or not region.intersects(r["geom"]):
            continue
        g = extend(r["geom"], r["refs"][0] in ground_nodes, r["refs"][-1] in ground_nodes)
        cls = K.HIGHWAY if r["hw"].startswith(("motorway", "trunk")) else K.SERVICE if r["hw"] == "service" else K.STREET
        kind = "motorway" if cls == K.HIGHWAY else "road"
        feats.append(dict(poly=ribbon(g, r["wl"], r["wr"]), cls=cls, prio=0, kind=kind, layer=r["layer"], line=r["geom"]))
        if kind == "road" and cls == K.STREET:
            feats.append(dict(poly=ribbon(g, r["wl"] + 2.0, r["wr"] + 2.0), cls=K.SIDEWALK, prio=5, kind="road", layer=r["layer"], line=r["geom"]))
    rails, plat = [], []
    for wid, g, refs, t, closed in osm["lines"]:
        hw, br = t.get("highway"), t.get("bridge")
        if hw in FOOT and br not in (None, "no") and t.get("tunnel") in (None, "no") and region.intersects(g) and not (closed and t.get("area") == "yes"):
            w = 1.6 if hw == "cycleway" else 1.1 if hw == "steps" else 1.3
            try:
                w = float(str(t.get("width", "")).split()[0]) / 2
            except (ValueError, IndexError):
                pass
            cls = K.BOARDWALK if t.get("surface") == "wood" or br == "boardwalk" else FOOT[hw]
            e = extend(g, refs[0] in ground_nodes, refs[-1] in ground_nodes)
            feats.append(dict(poly=ribbon(e, max(w, 0.9), max(w, 0.9)), cls=cls, prio=2, kind="steps" if hw == "steps" else "boardwalk" if br == "boardwalk" else "foot", layer=int(float(t.get("layer", 1) or 1)) if str(t.get("layer", "1")).lstrip("-").isdigit() else 1, line=g))
        rw = t.get("railway")
        if rw in ("subway", "light_rail", "rail") and t.get("tunnel") in (None, "no") and region.buffer(200).intersects(g):
            rails.append((g, refs, t))
    flines = np.array([f["line"] for f in feats], object)
    ftree = shapely.STRtree(flines)
    railg = shapely.union_all([g for g, _r, _t in rails])
    plates = []
    for wid, g, t in osm["areas"]:
        if t.get("man_made") == "bridge" and region.intersects(g):
            hit = ftree.query(g, predicate="intersects")
            lf = sum(flines[i].intersection(g).length for i in hit)
            if lf > 8 and lf > 0.9 * railg.intersection(g).length:
                plates.append(g)
        elif (t.get("railway") == "platform" or t.get("public_transport") == "platform") and region.intersects(g) and g.area > 60:
            plat.append((wid, g, t))
    log("deck features", len(feats), "bridge outlines used", len(plates), "platforms", len(plat), "rail ways", len(rails))
    # Connected groups.
    allg = [f["poly"] for f in feats] + plates
    tree = shapely.STRtree(allg)
    a, b = tree.query(allg, predicate="intersects")
    par = list(range(len(allg)))

    def find(i):
        while par[i] != i:
            par[i] = par[par[i]]
            i = par[i]
        return i

    for i, j in zip(a, b):
        if i < j:
            li = feats[i]["layer"] if i < len(feats) else None
            lj = feats[j]["layer"] if j < len(feats) else None
            if (li is None or lj is None or li == lj) and allg[i].intersection(allg[j]).area > 0.5:
                par[find(i)] = find(j)
    groups = defaultdict(lambda: ([], []))
    for i in range(len(allg)):
        k = find(i)
        if i < len(feats):
            groups[k][0].append({q: v for q, v in feats[i].items() if q != "line"})
        else:
            groups[k][1].append(allg[i])
    dp = pickle.loads((WORK / "paint.pkl").read_bytes())["deck"]
    ptree = shapely.STRtree([p for _k, p in dp])
    jobs = []
    for n, (fs, ps) in enumerate(groups.values()):
        if not fs:
            continue
        U = shapely.union_all([f["poly"] for f in fs] + ps)
        jobs.append((n, fs, ps, [dp[i] for i in ptree.query(U, predicate="intersects")], None))
    # ------------------------------------------------ rail lines with heights
    lines = []
    byname = defaultdict(list)
    for g, refs, t in rails:
        el = t.get("bridge") not in (None, "no")
        byname[("L" if t["railway"] != "rail" else "metra", t.get("service") is not None)].append((g, el, t))
    for (net, svc), L in byname.items():
        merged = linemerge([g for g, _e, _t in L])
        bt = shapely.STRtree([g for g, _e, _t in L])
        for m in getattr(merged, "geoms", [merged]):
            if m.length < 12:
                continue
            n = max(2, int(m.length / 4) + 1)
            s = np.linspace(0, m.length, n)
            p = shapely.get_coordinates(shapely.line_interpolate_point(m, s))
            near = bt.query_nearest(shapely.points(p), all_matches=False)[1]
            el = np.array([L[k][1] for k in near])
            dem, bank = G["dem"].bilinear(p[:, 0], p[:, 1]), G["bank"].bilinear(p[:, 0], p[:, 1])
            el |= bank - dem > 1.2  # a street passes below, whatever the map says
            ob, og = observations(p[:, 0], p[:, 1], 2.5)
            z = np.full(n, np.nan)
            for q in range(n):
                v = np.concatenate([ob[q], og[q]])
                lim = 2.5 if el[q] else -0.5
                v = v[(v > dem[q] + lim) & (v < dem[q] + 14)]
                z[q] = top_peak(v)
            z = np.where(el, z, np.where(np.isfinite(z) & (np.abs(z - dem) < 0.8), z, dem + 0.1))
            ok = np.isfinite(z)
            if ok.sum() < 2:
                z, ok = dem + 0.1, np.ones(n, bool)
            z = np.interp(s, s[ok], z[ok])
            k = max(3, int(min(120, m.length) / (m.length / (n - 1))) | 1)
            zz = ndi.median_filter(z, min(k, 31), mode="nearest")  # trains on the track are shorter than this
            z = np.where(np.abs(z - zz) > 0.6, zz, z)
            z = ndi.gaussian_filter1d(z, 4, mode="nearest")
            lines.append(dict(net=net, service=svc, xy=p, z=z, el=el, dem=dem))
    log("rail lines", len(lines), "km", round(sum(len(r["z"]) for r in lines) * 4 / 1000, 1), f"{time.time()-t0:.0f}s")
    # Platforms sit about 1.1 m above the nearest rail.
    rp = np.vstack([r["xy"] for r in lines])
    rz = np.concatenate([r["z"] for r in lines])
    rel = np.concatenate([r["el"] for r in lines])
    rt = shapely.STRtree(shapely.points(rp))
    pn = 0
    for wid, g, t in plat:
        near = rt.query(g, predicate="dwithin", distance=6)
        if not len(near):
            continue
        near = near[rel[near]] if rel[near].any() else near
        z = float(np.median(rz[near])) + 1.1
        if z - float(G["dem"].bilinear(*g.centroid.coords[0])) < 1.5:
            continue
        pn += 1
        jobs.append((100000 + pn, [dict(poly=p, cls=K.PLATFORM, prio=0, kind="platform", layer=2) for p in polys(g)], [], [], z))
    log("groups", len(jobs), "raised platforms", pn)
    D, flat, fpaint = [], [], []
    jobs.sort(key=lambda j: -sum(f["poly"].area for f in j[1]))
    with mp.get_context("spawn").Pool(4, initializer=init) as pool:
        for r in pool.imap_unordered(group, jobs, chunksize=2):
            if r:
                flat += r.pop("flat")
                fpaint += r.pop("fpaint")
                if r:
                    D.append(r)
    D += slabs()
    log("decks", len(D), "triangles", sum(len(d["tri"]) for d in D), "edges", sum(len(d["edge"]) for d in D), f"{time.time()-t0:.0f}s")
    log("left to the ground at the ends", len(flat), "pieces", round(sum(p.area for _k, p in flat)), "m2")
    kinds = defaultdict(int)
    for d in D:
        kinds[d["kind"]] += 1
    log(dict(kinds))
    for d in sorted(D, key=lambda d: -d["area"])[:14]:
        c = d["tri"].reshape(-1, 2).mean(0)
        log(f"  {d['kind']:9s} {d['area']:7.0f} m2 at ({c[0]:.0f},{c[1]:.0f}) z {d['z'].min():.1f}..{d['z'].max():.1f} max drop {d['drop'].max() if len(d['drop']) else 0:.1f}")
    (WORK / "decks.pkl").write_bytes(pickle.dumps(dict(decks=D, rails=lines, flat=flat, fpaint=fpaint), protocol=5))


if __name__ == "__main__":
    main()
