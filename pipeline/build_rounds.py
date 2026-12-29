"""Sidewalks go round the houses that stand on them, and crumbs of lawn in the paving are gone, in the finished tiles. Run it after build_walks.py; a second run finds nothing left to do.

A sidewalk of the map is a line, and here and there a bay, a corner or a whole house of the survey reaches over it: the walk ran into the wall, and beside it, toward the street, there was
lawn. The lawn becomes paving there, WIDE metres of it or up to the curb. Lots, drives and squares stay what they are.

A crumb is a piece of lawn smaller than a square metre (three without a tree), or narrower than 25 cm, with paving on all sides: what was left between two outlines that nearly fit.

  .venv/bin/python pipeline/build_rounds.py [--find] [--dry] [--list file]      ten seconds; --find makes rounds.json anew, the pieces of sidewalk with a house on them (needs data/work)"""
from __future__ import annotations

import json
import sys
from multiprocessing import Pool
from pathlib import Path

import build_walks as W
import classes as K
import numpy as np
import shapely
import shapely.ops
from build_walks import DATA, S, X0, Z0, man, parts, read, union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

HALF, LEFT, WIDE, REACH, NONE = 0.8, 0.35, 1.8, 7.0, 0.8  # half of a sidewalk; a house closer to its middle than this leaves too little; how wide it is beside a house; how far from the line the curb may be; a strip of lawn as narrow as this is none
SOFT = (K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.FLOWERS, K.DIRT)
ROADS = K.LOW
LIST = Path(__file__).parent / "rounds.json"


def tile(ij):
    """Raster of the classes and the outlines of all houses that stand on the ground, in metres of the world."""
    _, a = read(DATA / "c" / f"{ij[0]}_{ij[1]}.bin")
    at, out = [X0 + ij[0] * S + S / 2, Z0 + ij[1] * S + S / 2], []
    xy = a["vxy"].reshape(-1, 2) / 100 + at
    for b in range(len(a["bstyle"])):
        for p in range(a["bp0"][b], a["bp0"][b + 1]):
            r = a["pr0"][p]
            c = xy[a["rv0"][r]:a["rv0"][r + 1]]
            if len(c) > 2 and a["pz0"][p] < a["bgmed"][b] + 200:
                g = shapely.make_valid(shapely.Polygon(c))
                if g.area > 1:
                    out.append(g)
    # The lawns as they are drawn, for the strips too narrow to be one.
    t = a["gi"].reshape(-1, 3)
    c = (a["gxy"].reshape(-1, 2) * (S / 65535) + [X0 + ij[0] * S, Z0 + ij[1] * S])[t]
    q, k = shapely.polygons(c), a["gk"][t[:, 0]]
    return ij, a["cls"].reshape(512, 512), out, q[np.isin(k, SOFT) & (shapely.area(q) > 1e-6)], crumbs(a, t, c, k)


def crumbs(a, t, c, k):
    """Little lawns with paving around them, by the kind of paving."""
    xy = a["gxy"].reshape(-1, 2).astype(np.int64)
    v = (xy[:, 0] << 16 | xy[:, 1])[t]
    e, f = v.ravel(), np.roll(v, -1, 1).ravel()  # the edges, three to a triangle
    _, name = np.unique(np.minimum(e, f) << 32 | np.maximum(e, f), return_inverse=True)
    order = np.argsort(name, kind="stable")
    same = np.flatnonzero(name[order[1:]] == name[order[:-1]])
    m, n = order[same], order[same + 1]
    other = np.full(len(e), -1)
    other[m], other[n] = n // 3, m // 3
    soft, L = np.isin(k, SOFT), np.hypot(*(np.roll(c, -1, 1) - c).reshape(-1, 2).T)
    i = np.arange(len(e)) // 3
    kin = (other >= 0) & soft[i] & soft[other]
    _, part = connected_components(coo_matrix((np.ones(kin.sum()), (i[kin], other[kin])), (len(t), len(t))), directed=False)
    d1, d2 = c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]
    area = np.bincount(part, np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / 2)
    rim = soft[i] & ~kin
    around, by = np.bincount(part[i[rim]], L[rim], len(area)), [np.bincount(part[i[g]], L[g], len(area)) for g in (rim & (other >= 0) & (k[other] == w) for w in W.WALKS)]
    paved = np.sum(by, 0)
    tree = np.zeros(len(area), bool)  # with a tree in it, it is a pit
    if len(a.get("tx", ())) and soft.any():
        at = np.flatnonzero(soft)
        near = shapely.STRtree(shapely.polygons(xy[t[at]].astype(float))).query(shapely.points(a["tx"].astype(float), a["ty"].astype(float)).__array__(), predicate="dwithin", distance=1 / (S / 65535))[1]
        tree[part[at[near]]] = True
    small = (area > 0) & (around > 0) & (paved > 0.9 * around) & ((area < 1) | ((area < 4) & (2 * area < 0.25 * around)) | ((area < 3) & ~tree))
    which = np.argmax(by, 0)
    return [(int(which[part[n]]), c[n]) for n in np.flatnonzero(soft & small[part])]


def find(H):
    """The list: pieces of the sidewalks of the map that a house reaches into. The game's own ways leave these out, so they come from osm.pkl."""
    import look
    from common import PLAY

    out, play = [], shapely.transform(shapely.Polygon(PLAY), lambda c: c * [1, -1]).buffer(20)
    for _w, g, _r, t, *_ in look.load()[0]["lines"]:
        if t.get("footway") != "sidewalk" or t.get("tunnel") or t.get("bridge") or g.length < 1:
            continue
        g = shapely.transform(g, lambda c: c * [1, -1])
        if not play.intersects(g):
            continue
        near = H.geometries[H.query(g.buffer(LEFT), predicate="intersects")]
        if len(near):
            for c in parts_of(union(near).buffer(12).intersection(g)):
                out.append([[round(v, 2) for v in q] for q in shapely.get_coordinates(c).tolist()])
    out.sort()
    LIST.write_text("[\n" + ",\n".join(json.dumps(r) for r in out) + "\n]\n")
    print(f"{LIST.name}: {len(out)} pieces of sidewalk")


def parts_of(g):
    return [c for c in shapely.get_parts(shapely.line_merge(g) if g.geom_type == "MultiLineString" else g) if c.geom_type == "LineString" and c.length > 1]


def main():
    with Pool() as pool:
        T = pool.map(tile, [(c[0], c[1]) for c in man["chunks"]], 8)
    cls = np.zeros((man["nz"] * 512, man["nx"] * 512), np.uint8)
    for (i, j), c, *_ in T:
        cls[j * 512:j * 512 + 512, i * 512:i * 512 + 512] = c
    H = shapely.STRtree([g for t in T for g in t[2]])
    if "--find" in sys.argv:
        find(H)
    G, L, F = H.geometries, [shapely.LineString(r) for r in json.loads(LIST.read_text())], shapely.STRtree([q for t in T for q in t[3]])
    who, what = H.query(shapely.buffer(L, LEFT), predicate="intersects")

    def kind(x, z):
        u, v = ((np.asarray(x) - X0) * 2).astype(int), ((np.asarray(z) - Z0) * 2).astype(int)
        return cls[np.clip(v, 0, cls.shape[0] - 1), np.clip(u, 0, cls.shape[1] - 1)]

    found, rows = [], []
    for n in np.unique(who):
        line, near = L[n], union(G[what[who == n]])
        for g in parts(near.intersection(line.buffer(HALF, cap_style="flat")), 0.02):
            if g.distance(line) > LEFT:
                continue
            s = sorted(line.project(shapely.Point(c)) for c in shapely.get_coordinates(g))
            a, b = max(0, s[0] - 3.5), min(line.length, s[-1] + 3.5)
            if b - a < 1:
                continue
            piece = shapely.ops.substring(line, a, b)
            # The side of the street: where a roadway comes first, at most points along the piece.
            u = np.linspace(0, piece.length, max(3, int(piece.length)))
            p = shapely.get_coordinates(shapely.line_interpolate_point(piece, u))
            q = shapely.get_coordinates(shapely.line_interpolate_point(piece, np.minimum(u + 0.3, piece.length))) - shapely.get_coordinates(shapely.line_interpolate_point(piece, np.maximum(u - 0.3, 0)))
            q /= np.maximum(np.hypot(*q.T), 1e-6)[:, None]
            far = []
            for side in (1, -1):  # left of the line, then right, as shapely counts
                d = np.full(len(u), 99.0)
                for o in np.arange(REACH, 0, -0.25):
                    d[np.isin(kind(p[:, 0] - q[:, 1] * o * side, p[:, 1] + q[:, 0] * o * side), ROADS)] = o
                far.append(float(np.median(d)))
            if min(far) > REACH:
                continue
            side = 1 if far[0] <= far[1] else -1
            band = union([piece.buffer(side * (REACH + 1), single_sided=True, join_style="mitre", mitre_limit=2), piece.buffer(HALF, cap_style="flat")])
            stop = union([h for h in G[H.query(band, predicate="intersects")]])
            body = union([c for c in parts(stop.intersection(band), 0.02) if c.intersects(g)])
            new = body.buffer(WIDE, join_style="mitre", mitre_limit=1.6).intersection(band).difference(stop)
            # No slivers, and nothing that hangs on to nothing.
            new = union([c for c in parts(new.buffer(-0.2, join_style="mitre").buffer(0.2, join_style="mitre"), 0.3) if c.intersects(piece.buffer(HALF + 0.3))])
            if new.is_empty:
                continue
            soft = union(F.geometries[F.query(new.buffer(4), predicate="intersects")]).buffer(0.01).intersection(new.buffer(4, join_style="mitre")).difference(new)
            rest = soft.buffer(-NONE / 2, join_style="mitre").buffer(NONE / 2 + 0.02, join_style="mitre")
            new = union([new, *(c for c in parts(soft.difference(rest).intersection(new.buffer(NONE + 0.1, join_style="mitre")), 0.01) if c.distance(new) < 0.02)])
            x, z = shapely.get_coordinates(piece.interpolate(piece.length / 2))[0]
            found.append(new)
            rows.append([round(float(x), 1), round(float(z), 1), new])
    area = union(found)
    done, tiles, by = [], [], {}
    R = shapely.STRtree(parts(area, 0.05))
    little = 0
    for (i, j), c, _h, _q, few in T:
        few = [union([shapely.Polygon(p).buffer(0.004) for w, p in few if w == n and shapely.Polygon(p).area > 1e-6]) for n in range(3)]
        little += sum(shapely.get_num_geometries(g) for g in few if not g.is_empty)
        box = shapely.box(X0 + i * S, Z0 + j * S, X0 + i * S + S, Z0 + j * S + S)
        g = union([p for k in R.query(box, predicate="intersects") for p in parts(R.geometries[k].intersection(box), 0)])
        if g.is_empty and all(f.is_empty for f in few):
            continue
        if g.is_empty:
            tiles.append(((i, j), few, SOFT))
            continue
        # What of it is lawn now?
        v, u = np.nonzero(np.isin(c, SOFT))
        x, z = X0 + i * S + u * 0.5 + 0.25, Z0 + j * S + v * 0.5 + 0.25
        x0, z0, x1, z1 = g.bounds
        o = (x > x0) & (x < x1) & (z > z0) & (z < z1)
        on = shapely.contains_xy(g, x[o], z[o])
        for a, b in zip(x[o][on], z[o][on]):
            for r in rows:
                q = r[2].bounds
                if q[0] < a < q[2] and q[1] < b < q[3]:
                    by[r[0], r[1]] = by.get((r[0], r[1]), 0) + 0.25
        if on.sum() >= 4 or not all(f.is_empty for f in few):
            tiles.append(((i, j), [union([g, few[0]]) if on.sum() >= 4 else few[0], *few[1:]], SOFT))
    if "--list" in sys.argv:
        open(sys.argv[sys.argv.index("--list") + 1], "w").write(json.dumps([[*k, v] for k, v in sorted(by.items(), key=lambda e: -e[1])]))
    print(f"{len(rows)} times a house stands on a sidewalk; {sum(v >= 1 for v in by.values())} of them have lawn on the side of the street; {little} crumbs of lawn in the paving")
    if "--dry" in sys.argv:
        return
    with Pool() as pool:
        done = pool.map(W.repave, tiles, 2)
    for (i, j), b, *_x in done:
        (DATA / "c" / f"{i}_{j}.bin").write_bytes(b)
    print(f"{sum(d[2] for d in done):.0f} m2 of lawn paved in {len(done)} tiles, {sum(d[3] for d in done)} triangles there are {sum(d[4] for d in done)} now")


if __name__ == "__main__":
    main()
