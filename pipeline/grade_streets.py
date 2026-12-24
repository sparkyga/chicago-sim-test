"""Take the bumps and holes out of the terrain below the streets.

The bare-earth model has no bridges. Where a street passes below a railway, the bank is drawn right across it, and beside the
river it drops to the water before the bridge begins. No street is that steep: here every stretch of street with a slope of more
than 9 % is laid anew, with the least change to the measured ground that keeps it below 6 %. The bank beside it stays and gets a
wall at the sidewalk.

Reads dem0.npy (from prepare_dem.py), roads.pkl through network.py, osm.pkl, the city's footprints and the LiDAR rasters. Writes
dem.npy, which everything after it uses, and banks.pkl, the walls, which build_decks.py passes on. Runs before build_decks.py and
build_buildings.py.
"""
import pickle
import sys
import time
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_decks as lidar
import cv2
import network as net
import numpy as np
import shapely
from common import WORK, Grid, log
from scipy import ndimage as ndi
from scipy import sparse
from scipy.optimize import linprog

T0 = time.time()
CELL, SLOPE, BAD, REACH = 2, 0.06, 0.09, 26  # metres; the steepest street allowed; what counts as wrong; cells on both sides that may change
x0, y1, res = np.load(WORK / "dem_meta.npy")
raw = np.load(WORK / "dem0.npy")
# Two rules came late: the mouth of a tunnel cuts nothing out of the street above it, and a ramp that climbs to a bridge leaves no mound in the
# lane below. They hold only at these places (x, y, radius), because the bridges built by hand are fitted to the ground everywhere else.
PLACES = [(2180, -1938, 45), (-832, -2236, 45)]
at_place = lambda g: any(g.distance(shapely.Point(x, y)) < r for x, y, r in PLACES)  # noqa: E731
H, W = raw.shape[0] // CELL, raw.shape[1] // CELL
Z = raw[: H * CELL, : W * CELL].reshape(H, CELL, W, CELL).mean((1, 3)).astype(np.float32)

roads = [r for r in net.all_roads if (r["hw"] in net.CLASS or r["service"] == "alley") and not r["bridge"] and r["layer"] <= 0 and r["geom"].intersects(net.content) and r["geom"].length > 1]
px = lambda c, k: np.round(np.stack([(c[:, 0] - x0) / k, (y1 - c[:, 1]) / k], 1) * 16 - 8).astype(np.int32)  # noqa: E731


def fill(a, g, v, k):
    for p in getattr(g, "geoms", [g]):
        if p.geom_type == "Polygon" and not p.is_empty:
            cv2.fillPoly(a, [px(shapely.get_coordinates(q), k) for q in (p.exterior, *p.interiors)], v, shift=4)


# Which road each cell belongs to, and how sure its height is: the pavement counts, the sidewalk only follows.
own, sure = np.full((H, W), -1, np.int32), np.zeros((H, W), np.float32)
gaps = 4.0  # metres to both sides over which two carriageways grow together
at_bridge = {n for r in net.all_roads if r["bridge"] for n in (r["refs"][0], r["refs"][-1])}
at_bridge |= {n for _w, _g, refs, t, _c in net.osm["lines"] if t.get("highway") and t.get("tunnel") not in (None, "no") and at_place(_g) for n in (refs[0], refs[-1])}
caps = [not at_bridge & {r["refs"][0], r["refs"][-1]} for r in roads]  # no round end that would reach out under the bridge, or past the mouth of a tunnel into the street above it
pave = [net.ribbon(r, e) for r, e in zip(roads, caps)]
verge = []
for r, e in zip(roads, caps):
    walk = [0.6, 0.6] if r["hw"] == "service" else [1.0 if r[s] is None or r[s] > r[w] + 7 else r[s] + 1.4 - r[w] for w, s in (("wl", "sl"), ("wr", "sr"))]
    verge.append(net.ribbon(r, e, walk))
area = shapely.union_all(verge).buffer(gaps).buffer(-gaps)  # with the strip between two carriageways
side = np.zeros((H, W), np.uint8)
for g in verge:
    fill(side, g, 1, CELL)
strip = area.difference(shapely.union_all(verge).buffer(0.05))
strip = [g for g in getattr(strip, "geoms", [strip]) if g.geom_type == "Polygon" and g.area < 1500]
for g in strip:
    fill(side, g, 1, CELL)
# Where two overlap, the one that climbs to a bridge gives way: it hangs over the other, which would get a mound in its lane.
for i in sorted(range(len(roads)), key=lambda i: (roads[i]["hw"] != "service", caps[i] or not at_place(roads[i]["geom"]))):
    fill(own, pave[i], i, CELL)
    fill(sure, pave[i], 1.0, CELL)
paved = sure > 0
_d, near = ndi.distance_transform_edt(~paved, return_indices=True)
own = np.where(paved | (side > 0) & (_d < 5), own[tuple(near)], -1)  # a sidewalk goes with the pavement next to it
sure = np.where(own < 0, 0, np.where(cv2.erode(sure, np.ones((3, 3))) > 0, 1.0, np.where(sure > 0, 0.6, 0.12))).astype(np.float32)
fine, above = np.zeros((H * CELL, W * CELL), np.uint8), np.zeros((H * CELL, W * CELL), np.uint8)
for g in (*verge, *strip):
    fill(fine, g, 1, 1)
protected = []
middle, D0 = shapely.STRtree([r["geom"] for r in roads]), Grid(raw, x0, y1, res)
for _w, g, _refs, t, _c in net.osm["lines"]:  # what runs along the top of a bank beside a street keeps its ground, but not where it crosses one
    if g.intersects(net.content) and (t.get("railway") in ("rail", "subway", "light_rail") or t.get("highway") == "cycleway" and t.get("cycleway") != "crossing" or "Trail" in t.get("name", "")):
        u = np.arange(0, g.length + 1.9, 2.0)
        pt = shapely.line_interpolate_point(g, u)
        q = shapely.get_coordinates(pt)
        a, b = middle.query_nearest(pt, max_distance=26, all_matches=False)
        if not len(a):
            continue
        near = np.array([roads[i]["geom"] for i in b], object)
        c = shapely.get_coordinates(shapely.line_interpolate_point(near, shapely.line_locate_point(near, pt[a])))
        up_there = np.zeros(len(q), bool)  # higher than the street next to it. A sidewalk that dips below a railway with its street is not
        up_there[a] = D0.bilinear(q[a, 0], q[a, 1]) - D0.bilinear(c[:, 0], c[:, 1]) > 1.5
        if not up_there.any():
            continue
        x = [g.intersection(roads[i]["geom"]) for i in middle.query(g, predicate="intersects")]
        a = [shapely.LineString(q[k: k + 2]).buffer(2.7) for k in range(len(q) - 1) if up_there[k] and up_there[k + 1] and (q[k] != q[k + 1]).any()]
        if a:
            a = shapely.union_all(a)
            protected.append(a.difference(shapely.union_all(x).buffer(26)) if x else a)
            fill(above, protected[-1], 1, 1)

# Below a bridge the terrain is a guess.
over = np.zeros((H, W), np.uint8)
for _w, g, _refs, t, _c in net.osm["lines"]:
    if t.get("railway") in ("rail", "subway", "light_rail", "disused", "abandoned") and t.get("bridge") not in (None, "no") and g.intersects(net.content):
        fill(over, g.buffer(4.5, cap_style="flat"), 1, CELL)
    elif t.get("highway") in ("cycleway", "footway", "path") and t.get("bridge") not in (None, "no") and g.length > 12 and g.intersects(net.content):
        fill(over, g.buffer(3.0, cap_style="flat"), 1, CELL)
for r in net.all_roads:
    if r["bridge"] and r["geom"].intersects(net.content):
        fill(over, net.ribbon(r, False, (1.5, 1.5)), 1, CELL)
sure[over > 0] *= 0.03

# Next to a bridge the laser saw the road, but filed it with the bridge.
lidar.rasters()
ends = defaultdict(list)
for r in net.all_roads:
    if r["bridge"] and r["hw"] in net.CLASS and r["geom"].intersects(net.content):
        for n in (r["refs"][0], r["refs"][-1]):
            ends[n].append(r)
seen = 0
for i, r in enumerate(roads):
    if r["hw"] == "service":
        continue
    for e in (0, 1):
        if r["refs"][-1 if e else 0] not in ends:
            continue
        l = r["geom"].length
        s = np.arange(0.5, min(l, 46), 1.0)
        p = shapely.get_coordinates(shapely.line_interpolate_point(r["geom"], l - s if e else s))
        a, g = lidar.observations(p[:, 0], p[:, 1], 2.5)
        z = np.array([lidar.top_peak(np.concatenate([a[k], g[k]])) for k in range(len(s))])
        z[~(np.abs(z - ndi.generic_filter(z, np.nanmedian, 9, mode="nearest")) < 0.5)] = np.nan
        low = D0.bilinear(p[:, 0], p[:, 1])
        m = np.isfinite(z) & (z - low > 0.25) & (z - low < 9)
        if m.sum() < 3 or np.nanmin(np.where(m, s, np.nan)) > 25:
            continue
        near = np.zeros((H, W), np.uint8)
        c0, r0, c1, r1 = [int(v) for v in ((p[:, 0].min() - x0) / CELL - 12, (y1 - p[:, 1].max()) / CELL - 12, (p[:, 0].max() - x0) / CELL + 13, (y1 - p[:, 1].min()) / CELL + 13)]
        yy, xx = np.nonzero(own[r0: r1, c0: c1] == i)
        q = np.stack([x0 + (xx + c0 + 0.5) * CELL, y1 - (yy + r0 + 0.5) * CELL], 1)
        k = np.hypot(q[:, None, 0] - p[None, :, 0], q[:, None, 1] - p[None, :, 1]).argmin(1)
        ok = m[k] & (z[k] > Z[yy + r0, xx + c0] + 0.2) & (np.hypot(*(q - p[k]).T) < 16)
        Z[yy[ok] + r0, xx[ok] + c0] = z[k][ok]
        sure[yy[ok] + r0, xx[ok] + c0] = np.maximum(sure[yy[ok] + r0, xx[ok] + c0], 0.8)
        seen += int(ok.sum())
log("beside bridges, taken from the laser", seen * CELL * CELL, "m2")

# Two cells side by side belong together on one road, or where two roads meet. A ramp beside a street has a height of its own.
meet = defaultdict(list)
at_node = defaultdict(set)
for i, r in enumerate(roads):
    c = shapely.get_coordinates(r["geom"])
    for k, n in enumerate(r["refs"]):
        at_node[n].add((i, tuple(c[min(k, len(c) - 1)])))
for s in at_node.values():
    for i, p in s:
        for j, _q in s:
            if i != j:
                meet[i, j].append(p)


def joined(a, b, rr, cc):
    """For neighbouring cells of roads a and b: do they have one surface?"""
    ok = a == b
    for k in np.flatnonzero(~ok):
        for p in meet.get((int(a[k]), int(b[k])), ()):
            if np.hypot(x0 + (cc[k] + 0.5) * CELL - p[0], y1 - (rr[k] + 0.5) * CELL - p[1]) < 34:
                ok[k] = True
                break
    return ok


def edges(m):
    """Pairs of neighbouring cells inside a mask that belong together, as flat indices."""
    out = []
    for dr, dc in ((0, 1), (1, 0)):
        both = m[: H - dr, : W - dc] & m[dr:, dc:]
        rr, cc = np.nonzero(both)
        ok = joined(own[rr, cc], own[rr + dr, cc + dc], rr, cc)
        out.append(np.stack([rr[ok] * W + cc[ok], (rr[ok] + dr) * W + cc[ok] + dc], 1))
    return np.vstack(out)


road = own >= 0
E = edges(road)
z = Z.ravel()
on = paved.ravel()[E].sum(1)
jump = np.abs(z[E[:, 0]] - z[E[:, 1]])
steep = E[(on == 2) & (jump > BAD * CELL) | (on == 1) & (jump > 0.45)]
bad = np.zeros(H * W, bool)
bad[steep.ravel()] = True
log("pairs", len(E), f"{time.time()-T0:.0f}s")
log("cells", int(road.sum()), "too steep", int(bad.sum()), f"{time.time()-T0:.0f}s")
# Grow along the roads, step by step, so that nothing jumps from one road to the next.
n = H * W
A = sparse.csr_matrix((np.ones(len(E) * 2, np.float32), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n))
zone = bad.astype(np.float32)
for _k in range(REACH):
    zone = np.minimum(1, zone + A @ zone)
zone = zone > 0
count, lab = sparse.csgraph.connected_components(A[zone][:, zone], directed=False)
index = np.flatnonzero(zone)
log("cells that may move", len(index), "in", count, f"{time.time()-T0:.0f}s")
new, worst = z.astype(np.float64).copy(), []
order = np.argsort(lab, kind="stable")
cuts = np.r_[0, np.flatnonzero(np.diff(lab[order])) + 1, len(order)]
local = np.full(n, -1)
for a, b in zip(cuts, cuts[1:]):
    I = index[order[a:b]]
    if not bad[I].any():
        continue
    local[I] = np.arange(len(I))
    S = A[I].tocoo()
    i, jg = S.row, S.col
    j = local[jg]
    inside, m = (j >= 0) & (i < j), len(I)
    p, q = i[inside], j[inside]
    out = j < 0
    step = SLOPE * CELL
    rows, cols, vals, rhs = [], [], [], []
    k = 0

    def add(terms, b_):
        """Rows of sum(terms) <= b."""
        global k
        N_ = len(b_)
        for c, v in terms:
            rows.append(np.arange(k, k + N_)), cols.append(c), vals.append(np.full(N_, float(v)))
        rhs.append(b_)
        k += N_

    # heights m, distance to the measured height m, slack for each inner edge
    ne = len(p)
    for sg in (1, -1):
        add([(p, sg), (q, -sg), (2 * m + np.arange(ne), -1)], np.full(ne, step))
        add([(np.arange(m), sg), (m + np.arange(m), -1)], sg * z[I].astype(float))
    if out.any():  # what lies outside stays where it is
        for sg in (1, -1):
            lim = np.maximum(step, np.abs(z[I[i[out]]] - z[jg[out]]))
            add([(i[out], sg)], sg * z[jg[out]] + lim)
    N = 2 * m + ne
    cost = np.r_[np.zeros(m), np.maximum(sure.ravel()[I], 0.004), np.full(ne, 40.0)]
    got = linprog(cost, A_ub=sparse.csr_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(k, N)), b_ub=np.concatenate(rhs),
                  bounds=np.column_stack([np.r_[np.full(m, -5.0), np.zeros(m + ne)], np.full(N, np.inf)]), method="highs-ipm" if m > 1500 else "highs")
    local[I] = -1
    if got.x is None:
        log("no solution", m, got.message)
        continue
    new[I] = got.x[:m]
    d = np.abs(got.x[:m] - z[I])
    r, c = np.divmod(I[d.argmax()], W)
    worst.append((round(float(d.max()), 1), int((d > 0.2).sum() * CELL * CELL), (roads[own.flat[I[d.argmax()]]]["name"] or "-"), round(x0 + (c + 0.5) * CELL), round(-(y1 - (r + 0.5) * CELL)), m))
worst.sort(reverse=True)
log("places laid anew", len(worst), f"{time.time()-T0:.0f}s", worst[:60])
# Round off the breaks in the slope.
deg = np.asarray(A.sum(1)).ravel()
fix = zone & (deg > 0)
for _k in range(8):
    new[fix] = 0.5 * new[fix] + 0.5 * ((A @ new)[fix] / deg[fix])
new = new.reshape(H, W)
# Back to one metre. The cells beside a road get its height for the interpolation only.
use = zone.reshape(H, W)
_d, near = ndi.distance_transform_edt(~use, return_indices=True)
full = new[tuple(near)].astype(np.float32)
up = cv2.resize(full, (W * CELL, H * CELL), interpolation=cv2.INTER_LINEAR)
dem = raw.copy()
m = (fine > 0) & (cv2.dilate(use.astype(np.uint8), np.ones((3, 3), np.uint8)).repeat(CELL, 0).repeat(CELL, 1) > 0)
own1 = own.repeat(CELL, 0).repeat(CELL, 1)
m &= (own1 >= 0) | (cv2.dilate((own1 >= 0).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
# A street beside the graded one, and much higher or lower, keeps its own ground.
local = np.zeros((H * CELL, W * CELL), bool)
for x, y, r in PLACES:
    local[int(y1 - y) - r: int(y1 - y) + r, int(x - x0) - r: int(x - x0) + r] = True
m &= ~local | use.repeat(CELL, 0).repeat(CELL, 1) | (own1 == own[tuple(near)].repeat(CELL, 0).repeat(CELL, 1)) | (np.abs(raw[: H * CELL, : W * CELL] - up) < 1.0)
m &= ~((above > 0) & (raw[: H * CELL, : W * CELL] - up > 1.0))

# Walls. Where the bank stands more than 90 cm above the edge of the sidewalk, a wall holds it. The ground is a grid of 2 m, which
# cannot make a step: it goes on level for a while behind the wall and rises there, and a slab as high as the bank covers that.
BACK, DEEP = 2.9, 5.8
laid, bank_g = Grid(np.where(np.pad(m, ((0, raw.shape[0] - m.shape[0]), (0, raw.shape[1] - m.shape[1]))), np.pad(up, ((0, raw.shape[0] - up.shape[0]), (0, raw.shape[1] - up.shape[1])), mode="edge"), raw), x0, y1, res), D0
houses = shapely.STRtree(footprints := [g for _i, g, t in net.osm["areas"] if "building" in t and g.intersects(net.content)])
keep_out = shapely.union_all(protected).buffer(0.2)
shapely.prepare(area)
banks, behind = [], np.zeros((H * CELL, W * CELL), np.uint8)
rails = shapely.STRtree([g for _w, g, _r, t, _c in net.osm["lines"] if t.get("railway") in ("rail", "subway", "light_rail", "disused")])
for poly in getattr(area, "geoms", [area]):
    poly = shapely.orient_polygons(poly)
    for ring in (poly.exterior, *poly.interiors):
        if ring.length < 12:
            continue
        c = shapely.get_coordinates(shapely.segmentize(ring.simplify(0.25), 2.5))[:-1]
        d = np.roll(c, -1, 0) - np.roll(c, 1, 0)
        d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]
        n = np.stack([d[:, 1], -d[:, 0]], 1)  # away from the street
        low = laid.bilinear(*(c - n * 0.7).T)
        rise = bank_g.bilinear(*(c + n * 1.3).T) - low
        if (rise > 0.9).sum() < 2:
            continue
        top = np.maximum(bank_g.bilinear(*(c + n * 2.4).T), bank_g.bilinear(*(c + n * 3.4).T))
        need = (rise > 0.9) & (top - low > 0.9) & ~shapely.contains_xy(area, *(c + n * 1.5).T)
        for f in (0.4, 1.6, 3.0):
            q = shapely.points(c + n * f)
            need[np.unique(houses.query(q, predicate="within")[0])] = False
        need = ndi.binary_closing(np.r_[need[-4:], need, need[:4]], np.ones(3))[4:-4]
        if not need.any():
            continue
        # Where tracks cross on a bridge, the wall goes on below it from bank to bank, up to the girders.
        under = np.zeros(len(c), bool)
        under[np.unique(rails.query(shapely.points(c), predicate="dwithin", distance=5.0)[0])] = True
        gap = ndi.binary_closing(np.pad(need, 20, mode="wrap"), np.ones(19))[20:-20] & ~need & ndi.binary_dilation(under, np.ones(5)) & ~shapely.contains_xy(area, *(c + n * 1.5).T)
        if gap.any() and (~gap & need).any():
            k = np.arange(len(c))
            top[gap] = np.interp(k[gap], k[need], top[need], period=len(c))
            need |= gap
        below = np.zeros(len(c), bool)
        below[np.unique(rails.query(shapely.points(c + n * 0.8), predicate="dwithin", distance=2.6)[0])] = True
        below |= gap
        top[below] = np.maximum(low[below] + 2.2, top[below] - 1.9)
        k0 = int(np.flatnonzero(~need)[0]) if not need.all() else 0
        order = np.r_[k0: len(c), 0: k0]
        run = need[order]
        for part in np.split(np.arange(len(c)), np.flatnonzero(np.diff(run.astype(int))) + 1):
            if not run[part[0]]:
                continue
            ids = order[part]
            if len(ids) * 2.5 < 5:
                continue
            t = ndi.gaussian_filter1d(np.minimum(top[ids], low[ids] + 9), 1.0, mode="nearest")
            face, out = c[ids], c[ids] + n[ids] * DEEP
            banks.append(dict(face=face, back=out, top=t, foot=low[ids], thin=below[ids], end=bank_g.bilinear(*out.T), cls="BALLAST" if len(rails.query(shapely.LineString(face).buffer(7), predicate="intersects")) else "GRASS"))
            for j in range(len(ids) - 1):
                g = shapely.MultiPoint([face[j] - n[ids[j]] * 0.4, face[j + 1] - n[ids[j + 1]] * 0.4, face[j + 1] + n[ids[j + 1]] * BACK, face[j] + n[ids[j]] * BACK]).convex_hull
                fill(behind, g, 1, 1)
(WORK / "banks.pkl").write_bytes(pickle.dumps(dict(banks=banks, keep=keep_out, houses=shapely.union_all([footprints[i] for i in np.unique(houses.query([shapely.LineString(b["face"]).buffer(DEEP + 1) for b in banks], predicate="intersects")[1])]) if banks else None), protocol=5))
log("walls", len(banks), "metres", round(sum(shapely.LineString(b["face"]).length for b in banks)), f"{time.time()-T0:.0f}s")
other = (fine > 0) & ~m & local  # another street beside the cut: it keeps its ground, whatever lies behind the wall
m |= (behind > 0) & (above == 0) & ~other
keep = (above > 0) & (raw[: H * CELL, : W * CELL] - up > 1.0)
m &= ~keep
# A soft edge outside the sidewalk, or the bank beside the street would be a saw.
k = cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0)
k = np.clip((k - 0.12) / 0.7, 0, 1)
k[keep | other] = 0
dem[: H * CELL, : W * CELL] += (up - raw[: H * CELL, : W * CELL]) * k
log("area changed by more than 10 cm", int((np.abs(dem - raw) > 0.1).sum()), "m2, up to", round(float(np.abs(dem - raw).max()), 1), "m")
np.save(WORK / "dem.npy", dem.astype(np.float32))
log(f"done {time.time()-T0:.0f}s")
