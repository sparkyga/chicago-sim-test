"""Basketball, tennis and pickleball courts: where the lines, hoops and nets go.

The map outlines each court or slab. This works out the frame of every single
court, how far the paving can run on around it, and a height for the paving that
clears the drawn ground. Sizes of the lines are the official ones; where a slab
is smaller, the lines shrink with it.
Output: public/data/courts.json

  courts  k kind (0 basketball, 1 half court, 2 tennis, 3 pickleball), x z centre, a turn (0 east, a quarter turn north),
          l w half length and half width of the lines, m paving beyond them (+x, -x, +z, -z in the court's own frame),
          n h paving heights in cm on a grid of n[0] by n[1] cells, g group, f flags, s side of the net with the racket
  groups  x z r centre and reach, masts floodlights as [x, z]
"""
import json
import math
import pickle
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from common import CHUNK, CX0, CY1, NCX, NCY, OUT, WORK, Grid, content_polygon, inner_polygon, log, play_polygon
from scipy import ndimage as ndi

FULL, HALF, TENNIS, PICKLE = range(4)
CHAIN, LIT, ROOF, PRIVATE, CROSS, ASPHALT = 1, 2, 4, 8, 16, 32
# Paving beyond the lines at most: behind the short sides, beside the long sides.
ROOM = {FULL: (1.8, 1.3), HALF: (1.8, 1.3), TENNIS: (6.4, 3.4), PICKLE: (2.4, 1.3)}
SOFT = (K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.COURT, K.PITCH, K.PAVED, K.DIRT)
GAP = 24.0  # courts closer than this belong together
CLEAR = 0.025  # paving above the drawn ground
# Courts to leave out. (The two in the middle of the supermarket roof at Clark and Burton were here; that roof is drawn by hand in grounds/roofs.ts with room for all four, and they stand at the end of the list.)
BLOCKED = set()

osm = pickle.loads((WORK / "osm.pkl").read_bytes())
B = pickle.loads((WORK / "buildings2.pkl").read_bytes())
btree = shapely.STRtree([b["poly"] for b in B])
region, play, inner = content_polygon(), play_polygon(), inner_polygon()
x0, y1, res = np.load(WORK / "dem_meta.npy")
D = np.load(WORK / "dem.npy", mmap_mode="r")
dem = Grid(D, x0, y1, res)
parks = [g for _w, g, t in osm["areas"] if t.get("leisure") == "park"]
masts = np.array([(x, y) for _i, x, y, t in osm["nodes"] if t.get("man_made") == "mast" and t.get("tower:type") == "lighting"])


def ground(i, j, memo={}):
    if (i, j) not in memo:
        p = WORK / "ground" / f"{i}_{j}.npz"
        memo[i, j] = dict(np.load(p)) if 0 <= i < NCX and 0 <= j < NCY and p.exists() else None
    return memo[i, j]


def classes_at(P):
    """Surface class per point from the half-metre raster."""
    c, r = (P[:, 0] - CX0) / CHUNK, (CY1 - P[:, 1]) / CHUNK
    out = np.zeros(len(P), np.uint8)
    for i, j in {(int(a), int(b)) for a, b in zip(np.floor(c), np.floor(r))}:
        g = ground(i, j)
        m = (np.floor(c) == i) & (np.floor(r) == j)
        if g is not None:
            out[m] = g["ras"][np.clip(((r[m] - j) * 512).astype(int), 0, 511), np.clip(((c[m] - i) * 512).astype(int), 0, 511)]
    return out


def drawn(P):
    """Height of the ground triangles as the browser draws them."""
    a, b, c, d = P[:, 0].min(), P[:, 1].min(), P[:, 0].max(), P[:, 1].max()
    H = np.full(len(P), -np.inf)
    pts = shapely.points(P)
    for i in range(int((a - CX0) // CHUNK), int((c - CX0) // CHUNK) + 1):
        for j in range(int((CY1 - d) // CHUNK), int((CY1 - b) // CHUNK) + 1):
            g = ground(i, j)
            if g is None or not len(g["gi"]):
                continue
            q = g["gxy"].astype(float) * (CHUNK / 65535)
            X, Y = CX0 + i * CHUNK + q[:, 0], CY1 - j * CHUNK - q[:, 1]
            I = g["gi"]
            near = (X[I].max(1) > a) & (X[I].min(1) < c) & (Y[I].max(1) > b) & (Y[I].min(1) < d)
            I = I[near]
            Z = dem.bilinear(X, Y) + np.where(np.isin(g["gk"], K.LOW), 0, K.CURB)
            t = shapely.STRtree(shapely.polygons(np.stack([X[I], Y[I]], -1)))
            p, k = t.query(pts, predicate="intersects")
            A, Bb, C = (np.stack([X[I[k, e]], Y[I[k, e]], Z[I[k, e]]], -1) for e in range(3))
            s, dd = P[p], (Bb[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - Bb[:, 0]) * (A[:, 1] - C[:, 1])
            u = ((Bb[:, 1] - C[:, 1]) * (s[:, 0] - C[:, 0]) + (C[:, 0] - Bb[:, 0]) * (s[:, 1] - C[:, 1])) / dd
            v = ((C[:, 1] - A[:, 1]) * (s[:, 0] - C[:, 0]) + (A[:, 0] - C[:, 0]) * (s[:, 1] - C[:, 1])) / dd
            np.maximum.at(H, p, u * A[:, 2] + v * Bb[:, 2] + (1 - u - v) * C[:, 2])
    return H


def rect(g):
    """Centre, direction of the long side, length and width."""
    rc = shapely.get_coordinates(g.minimum_rotated_rectangle)[:4]
    u, v = rc[1] - rc[0], rc[3] - rc[0]
    lu, lv = np.hypot(*u), np.hypot(*v)
    if lu < lv:
        u, lu, lv = v, lv, lu
    return rc.mean(0), u / lu, float(lu), float(lv)


def turn(u):
    """A quarter turn."""
    return np.array([-u[1], u[0]])


def make(kind, c, u, l, w, slab, t, wid, flags=0):
    return dict(kind=kind, c=np.array(c, float), u=np.array(u, float), l=l, w=w, slab=slab, t=t, id=wid, f=flags)


# ------------------------------------------------------------------ courts --
areas = {w: (g, t) for w, g, t in osm["areas"] if t.get("leisure") == "pitch" and region.contains(g.centroid)
         and any(s in t.get("sport", "") for s in ("tennis", "basketball", "pickleball")) and "table_tennis" not in t.get("sport", "")}
# One private court that the map holds as two halves, end to end.
if "w1000929598" in areas and "w1000929599" in areas:
    a, b = areas["w1000929598"], areas.pop("w1000929599")
    areas["w1000929598"] = (shapely.union_all([a[0], b[0]]).convex_hull, a[1])

C = []
for wid, (g, t) in areas.items():
    c, u, lu, lv = rect(g)
    v, sp, hoops = turn(u), t["sport"], int(t.get("hoops", 0) or 0)
    f = (PRIVATE if t.get("access") == "private" else 0) | (ASPHALT if t.get("surface") in ("asphalt", "concrete", "paved") else 0)
    if lv < 5:  # a hoop on a driveway, not a court
        continue
    if "basketball" in sp:
        f |= CHAIN if t.get("surface") in ("asphalt", "concrete", "paved") and not f & PRIVATE else 0
        if hoops == 1 or (lu < 16.5 and hoops != 2):  # half court; a side of about 15 m is its baseline
            if lu > 13.9:
                u, lu, lv = v, lv, lu
            C.append(make(HALF, c, u, min(lu / 2 - 0.35, 7.16), min(lv / 2 - 0.35, 7.62), (lu / 2, lv / 2), t, wid, f))
            continue
        # Two courts side by side, played across the slab.
        two = lu > 36 or (hoops == 4 and lv > 17)
        exact = abs(lu - 25.6) < 0.5 and abs(lv - 15.24) < 0.5  # the outline is the lines, as on a regulation court
        for k in (-1, 1) if two else (0,):
            q, d, a, b = (c + u * k * lu / 4, v, lv, lu / 2) if two else (c, u, lu, lv)
            e = 0 if exact else 0.55
            C.append(make(FULL, q, d, min(a / 2 - e, 14.33), min(b / 2 - e, 7.62), (a / 2, b / 2), t, wid, f | (CROSS if hoops == 4 and not two else 0)))
    elif "pickleball" in sp or lu < 15:
        C.append(make(PICKLE, c, u, 6.705, 3.05, (lu / 2, lv / 2), t, wid, f))
    else:  # full size, or two thirds of it for children
        s = 1 if lu > 22 else (lu / 2 - 0.05) / 11.885
        C.append(make(TENNIS, c, u, 11.885 * s, 5.485 * s, (lu / 2, lv / 2), t, wid, f))

# Roofs.
keep = []
for q in C:
    p = shapely.Point(q["c"])
    q["y"] = None
    for i in btree.query(p, predicate="within"):
        b = B[i]
        tops = [hi for ps, _lo, hi in b["parts"] for s in ps if s.contains(p)]
        q["y"], q["f"] = max(tops) if tops else b["gmed"] + b["h"], q["f"] | ROOF
        part = shapely.union_all([s for ps, _lo, hi in b["parts"] for s in ps if hi > q["y"] + 0.3])
        body = b["poly"].buffer(-0.4)
        q["over"], q["body"] = part, body
    if q["id"] in BLOCKED:
        continue
    if q["y"] is not None:
        box = shapely.Polygon([q["c"] + q["u"] * q["l"] * a + turn(q["u"]) * q["w"] * b for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))])
        if not q["body"].contains(box) or q["over"].intersects(box):
            log("no room on the roof", q["id"], q["t"]["sport"])
            continue
    keep.append(q)
C = keep


def lines(q):
    r = turn(q["u"])
    return shapely.Polygon([q["c"] + q["u"] * q["l"] * a + r * q["w"] * b for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))])


# Pickleball lines painted on a tennis court: the tennis court wins.
full = [lines(q) for q in C if q["kind"] == TENNIS]
C = [q for q in C if q["kind"] != PICKLE or all(lines(q).intersection(t).area < 3 for t in full)]


def corners(q, m=(0, 0, 0, 0), grow=0.0):
    u, r = q["u"], -turn(q["u"])  # +x, and +z to its right
    a, b, c, d = q["l"] + m[0] + grow, q["l"] + m[1] + grow, q["w"] + m[2] + grow, q["w"] + m[3] + grow
    return [q["c"] + u * s + r * o for s, o in ((a, c), (a, -d), (-b, -d), (-b, c))]


# ------------------------------------------------------------------ paving --
boxes = [shapely.Polygon(corners(q)) for q in C]
tree = shapely.STRtree(boxes)
for i, q in enumerate(C):
    back, side = ROOM[q["kind"]]
    u, r, l, w = q["u"], -turn(q["u"]), q["l"], q["w"]
    # Plane of the court itself, to notice where the ground turns up or down beside it.
    s = np.stack(np.meshgrid(np.linspace(-l, l, 9), np.linspace(-w, w, 7)), -1).reshape(-1, 2)
    P = q["c"] + s[:, :1] * u + s[:, 1:] * r
    fit = np.linalg.lstsq(np.column_stack([np.ones(len(s)), s]), dem.bilinear(P[:, 0], P[:, 1]), rcond=None)[0]
    lim = [max(back, 0), max(back, 0), side, side]
    base = [max(0, q["slab"][0] - l)] * 2 + [max(0, q["slab"][1] - w)] * 2
    m = [0.0] * 4
    for e, (d, half, other) in enumerate(((u, l, w), (-u, l, w), (r, w, l), (-r, w, l))):
        o = r if e < 2 else u
        most, x = max(lim[e], base[e]), 0.0
        while x < most - 1e-6:
            x1 = min(most, x + 0.1)
            strip = q["c"] + d * (half + x1) + np.linspace(-other, other, 23)[:, None] * o
            if x1 > base[e] + 1e-6:
                if q["y"] is None:
                    line = shapely.LineString(strip)
                    ok = np.isin(classes_at(strip), SOFT).all() and not any(B[k]["poly"].distance(line) < 0.4 for k in btree.query(line.buffer(0.5)))
                    at = (strip - q["c"]) @ np.stack([u, r], 1)
                    ok = ok and np.abs(dem.bilinear(strip[:, 0], strip[:, 1]) - np.column_stack([np.ones(len(at)), at]) @ fit).max() < 0.14
                else:
                    ok = q["body"].contains(shapely.LineString(strip)) and not q["over"].intersects(shapely.LineString(strip).buffer(0.3))
                if not ok:
                    break
            x = x1
        # Neighbours share the space between them.
        for k in tree.query(shapely.Polygon(corners(q)).buffer(most + 8)):
            if k == i:
                continue
            n = C[k]
            rel = np.array([(p - q["c"]) @ np.stack([d, o], 1) for p in corners(n)])
            if rel[:, 1].min() < other + 1 and rel[:, 1].max() > -other - 1 and rel[:, 0].min() > half - 0.3:
                gap = max(0.0, rel[:, 0].min() - half)
                # Half each, or more when the neighbour does not need its half. Where they nearly meet, they do.
                mine = max(gap / 2, gap - max(*ROOM[n["kind"]], n["slab"][0] - n["l"], n["slab"][1] - n["w"]))
                x = gap / 2 + 0.04 if abs(mine - gap / 2) < 0.1 and x > mine - 0.4 else min(x, mine)
        m[e] = round(float(x), 2)
    q["m"] = m

# ------------------------------------------------------------------ groups --
adj = shapely.STRtree(boxes).query(np.array([b.buffer(GAP if C[i]["y"] is None else GAP * 2) for i, b in enumerate(boxes)], object), predicate="intersects")
label = list(range(len(C)))


def root(i):
    while label[i] != i:
        i = label[i]
    return i


for a, b in adj.T:
    if (C[a]["y"] is None) == (C[b]["y"] is None):
        label[root(a)] = root(b)
ids = sorted({root(i) for i in range(len(C))}, key=lambda k: (not inner.contains(shapely.Point(C[k]["c"])), round(float(C[k]["c"][0]) / 500), float(C[k]["c"][1])))
G = {k: n for n, k in enumerate(ids)}

# Ground under the paving, evened out over a few metres.
groups = []
for k in ids:
    own = [i for i in range(len(C)) if root(i) == k]
    pts = np.array([p for i in own for p in corners(C[i], C[i]["m"])])
    lo, hi = pts.min(0) - 12, pts.max(0) + 12
    c0, c1, r0, r1 = int((lo[0] - x0) / res), int((hi[0] - x0) / res), int((y1 - hi[1]) / res), int((y1 - lo[1]) / res)
    tile = Grid(ndi.gaussian_filter(np.array(D[r0:r1, c0:c1], float), 2.2 / res), x0 + c0 * res, y1 - r0 * res, res)
    lift = 0.0
    for i in own:
        q = C[i]
        u, r, m = q["u"], -turn(q["u"]), q["m"]
        nu, nv = max(2, math.ceil((2 * q["l"] + m[0] + m[1]) / 6.2)), max(2, math.ceil((2 * q["w"] + m[2] + m[3]) / 6.2))
        su, sv = np.linspace(-q["l"] - m[1], q["l"] + m[0], nu + 1), np.linspace(-q["w"] - m[3], q["w"] + m[2], nv + 1)
        q["n"], q["su"], q["sv"] = (nu, nv), su, sv
        P = q["c"] + su[:, None, None] * u + sv[None, :, None] * r
        if q["y"] is not None:
            q["h"] = np.full((nu + 1, nv + 1), q["y"] + 0.04)
            continue
        q["h"] = tile.bilinear(P[..., 0], P[..., 1]) + K.CURB
        # How far the drawn ground pokes through.
        a, b = np.meshgrid(np.arange(su[0], su[-1] + 0.01, 0.5), np.arange(sv[0], sv[-1] + 0.01, 0.5), indexing="ij")
        W = q["c"] + a.reshape(-1, 1) * u + b.reshape(-1, 1) * r
        ii, jj = np.clip(np.searchsorted(su, a.ravel(), "right") - 1, 0, nu - 1), np.clip(np.searchsorted(sv, b.ravel(), "right") - 1, 0, nv - 1)
        fu, fv = (a.ravel() - su[ii]) / (su[ii + 1] - su[ii]), (b.ravel() - sv[jj]) / (sv[jj + 1] - sv[jj])
        # Two triangles per cell, cut from corner (0, 0) to corner (1, 1): three nodes and their weights per sample.
        far, k3 = fu > fv, nv + 1
        q["at"] = np.stack([ii * k3 + jj, np.where(far, (ii + 1) * k3 + jj, ii * k3 + jj + 1), (ii + 1) * k3 + jj + 1], 1)
        q["by"] = np.stack([1 - np.maximum(fu, fv), np.abs(fu - fv), np.minimum(fu, fv)], 1)
        q["need"] = drawn(W)
        q["poke"] = float((q["need"] - (q["h"].ravel()[q["at"]] * q["by"]).sum(1)).max())
        lift = max(lift, q["poke"])
    lift = min(lift, 0.045)  # the whole group goes up a little, a bad corner by itself
    for i in own:
        q = C[i]
        if q["y"] is not None:
            continue
        h = q["h"].ravel() + lift + CLEAR
        for _ in range(4000):
            d = q["need"] + CLEAR * 0.8 - (h[q["at"]] * q["by"]).sum(1)
            e = int(d.argmax())
            if d[e] < 1e-3:
                break
            h[q["at"][e]] += q["by"][e] * d[e] / (q["by"][e] ** 2).sum()
        q["bump"] = float((h - q["h"].ravel()).max() - lift - CLEAR)
        q["h"] = h.reshape(q["h"].shape)
    tags = [C[i]["t"].get("lit") for i in own]
    mid = pts.mean(0)
    public = any(p.contains(shapely.Point(C[i]["c"])) for i in own for p in parks) and not any(C[i]["f"] & PRIVATE for i in own)
    # Where the map does not say, courts in parks are taken to be lit.
    lit = "yes" in tags or ("no" not in tags and public and any(C[i]["kind"] < 3 for i in own))
    M = []
    if lit:
        near = [p for p in masts if min(shapely.Polygon(corners(C[i], C[i]["m"])).distance(shapely.Point(p)) for i in own) < 9] if len(masts) else []
        if near:
            M = near
        else:  # by rule: around the paving, off the paths and streets
            u, r = C[own[0]]["u"], -turn(C[own[0]]["u"])
            e = (pts - mid) @ np.stack([u, r], 1)
            (ua, va), (ub, vb) = e.min(0) - 0.6, e.max(0) + 0.6
            long = ub - ua > vb - va
            n = 3 if max(ub - ua, vb - va) > 44 else 2
            for s in np.linspace(0.16, 0.84, n) if n > 1 else (0.5,):
                for o in (0, 1):
                    p = mid + (u * (ua + (ub - ua) * s) + r * (vb if o else va) if long else u * (ub if o else ua) + r * (va + (vb - va) * s))
                    pt = shapely.Point(p)
                    if np.isin(classes_at(p[None]), SOFT).all() and not any(B[k2]["poly"].distance(pt) < 1 for k2 in btree.query(pt.buffer(2))) and not any(shapely.Polygon(corners(C[i], C[i]["m"])).distance(pt) < 0.3 for i in own):
                        M.append(p)
    for i in own:
        C[i]["f"] |= LIT if lit else 0
    groups.append(dict(x=round(float(mid[0]), 1), z=round(float(-mid[1]), 1), r=round(float(np.hypot(*(pts - mid).T).max()), 1), masts=[[round(float(p[0]), 1), round(float(-p[1]), 1)] for p in M]))
    log(f"group {G[k]} at {mid[0]:.0f} {-mid[1]:.0f}:", [(("full", "half", "tennis", "pickle")[C[i]["kind"]], C[i]["id"]) for i in own], "lift", round(lift, 3), "lit", tags, lit, len(M), "masts", "roof" if C[own[0]]["y"] is not None else "")

# The racket leans on the net post nearest to a path or sidewalk.
WALK = (K.PATH, K.SIDEWALK, K.PLAZA, K.TRAIL)
out = []
for i in sorted(range(len(C)), key=lambda i: G[root(i)]):
    q = C[i]
    u, r = q["u"], -turn(q["u"])
    side = 1
    if q["kind"] == TENNIS:
        far = []
        for s in (1, -1):
            d = np.arange(q["w"], q["w"] + 45, 0.5)
            hit = np.nonzero(np.isin(classes_at(q["c"] + r * s * d[:, None]), WALK))[0]
            far.append(d[hit[0]] if len(hit) else 99)
        side = 1 if far[0] <= far[1] else -1
    out.append(dict(k=q["kind"], x=round(float(q["c"][0]), 2), z=round(float(-q["c"][1]), 2), a=round(math.atan2(u[1], u[0]), 4), l=round(q["l"], 2), w=round(q["w"], 2),
                    m=q["m"], n=list(q["n"]), h=np.round(q["h"] * 100).astype(int).ravel().tolist(), g=G[root(i)], f=q["f"], s=side))
    log(("full", "half", "tennis", "pickle")[q["kind"]], q["id"], "at", out[-1]["x"], out[-1]["z"], "lines", round(q["l"] * 2, 1), "x", round(q["w"] * 2, 1), "beyond", q["m"], "cells", q["n"], "pokes", round(q.get("poke", 0), 3), "raised by itself", round(q.get("bump", 0), 3), "" if play.contains(shapely.Point(q["c"])) else "outside the playable area")
(OUT / "courts.json").write_text(json.dumps(dict(courts=out, groups=groups), separators=(",", ":")))
log("courts.json", round((OUT / "courts.json").stat().st_size / 1024, 1), "kB,", {n: sum(q["kind"] == k for q in C) for k, n in enumerate(("full", "half", "tennis", "pickleball"))}, len(groups), "groups")
