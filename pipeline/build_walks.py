"""Walks in one piece and free to pass, in the finished tiles. Two things, and both give the same when they are run again; run it after build_curbs.py and build_street.py.

One: a path of the map is a line with a width, and it lies on the paving the city has surveyed, so that a grey fringe of that paving stuck out on both sides of it. A walk is path over its
whole width now, a square is paving all over, and no path sticks out into a sidewalk. The far map (overview.bin) follows.

Two: things on the sidewalks that are in the way move, by the list walks.json, in the tiles and in street.bin: benches, lamps, signs, racks, baskets, boxes.

The list is made by `node tests/tools/walks.mjs --lanes L` and then `node tests/tools/passage.mjs --lanes L --write pipeline/walks.json`: kind, x, z, and the new x and z, or nothing more for
what is taken away. A thing that is not found where the list says has been moved already."""
from __future__ import annotations

import gzip
import json
import struct
import sys
import time
from multiprocessing import Pool
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from binfmt import pack

DATA = Path(__file__).resolve().parent.parent / "public" / "data"
T = {"u1": np.uint8, "i1": np.int8, "u2": np.uint16, "i2": np.int16, "u4": np.uint32, "i4": np.int32, "f4": np.float32}
PER = ["px", "py", "pt", "pa", "pv", "ph"]


def read(f):
    b = gzip.decompress(f.read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])
    return h.get("m", {}), {k: np.frombuffer(b, T[d], m, 8 + n + o).copy() for k, (d, o, m) in h["a"].items()}


def change(a, names, x, z, t, rows, put, near):
    """Moves what the rows name among the things at x, z; returns how many were found."""
    keep, found = np.ones(len(x), bool), 0
    for k, u, v, *to in rows:
        d = np.where((t == k) & keep, np.hypot(x - u, z - v), 9)
        i = int(d.argmin()) if len(d) else -1
        if i < 0 or d[i] > near:
            continue
        found += 1
        if to:
            put(i, *to)
        else:
            keep[i] = False
    if not keep.all():
        for k in names:
            if k in a:
                a[k] = a[k][keep]
    return found


man = json.loads((DATA / "manifest.json").read_text())
S, X0, Z0 = man["chunk"], man["x0"], man["z0"]
WALKS = (K.SIDEWALK, K.PLAZA, K.PATH)
DONE = 1  # written into overview.bin when the map has been through this, or a second run would find a little more each time
ROUND, NECK = 1.25, 2.4  # half of the widest path that is taken for a tongue in a sidewalk, half of the narrowest square


def parts(g, least):
    return [q for q in shapely.get_parts(shapely.get_parts(g)) if q.geom_type == "Polygon" and q.area > least]


def union(q):
    return shapely.union_all(q, grid_size=0.002) if len(q) else shapely.Polygon()


def outline(ij):
    """Sidewalk, square and path of a tile, in metres of the world."""
    m, a = read(DATA / "c" / f"{ij[0]}_{ij[1]}.bin")
    if not np.isin(a["gk"], WALKS[1:]).any():
        return None
    t = a["gi"].reshape(-1, 3)
    k, c = a["gk"][t[:, 0]], (a["gxy"].reshape(-1, 2) * (S / 65535) + [X0 + ij[0] * S, Z0 + ij[1] * S])[t]
    out = []
    for w in WALKS:
        q = shapely.polygons(c[k == w]) if (k == w).any() else np.array([])
        out.append(union(q[shapely.area(q) > 1e-6]) if len(q) else shapely.Polygon())
    return out


def sort(job):
    """What becomes sidewalk, square or path in one piece of paving that hangs together."""
    side, square, path = job
    tongue = union(parts(side.buffer(ROUND, join_style="mitre", mitre_limit=2).buffer(-ROUND - 0.002, join_style="mitre", mitre_limit=2).intersection(path), 0.01)) if not side.is_empty else shapely.Polygon()
    path = path.difference(tongue)
    both = union([square, path])
    wide = [q for q in parts(both.buffer(-NECK).buffer(NECK + 0.03, quad_segs=12).intersection(both), 30) if q.intersection(square).area > 0.45 * q.area]
    wide, squares, paths = union(wide), [], []
    near = wide.buffer(0.03)
    for q in parts(both.difference(wide), 0.004):  # the rest is all of one kind, piece by piece
        touch = q.boundary.intersection(near).length if not wide.is_empty else 0
        if touch and (q.area < 4 or touch > 0.3 * q.length) or q.intersection(path).area < 0.25 * q.area:
            squares.append(q)
        else:
            paths.append(q)
    return tongue, union([wide, *squares]).intersection(path), union(paths).intersection(square)


def repave(job):
    """The new triangles and the new raster of a tile. A third part of the job names the kinds of ground that may change, otherwise the walks themselves."""
    (i, j), areas, *of = job
    of = of[0] if of else WALKS
    m, a = read(DATA / "c" / f"{i}_{j}.bin")
    t, xy, q = a["gi"].reshape(-1, 3).astype(np.int64), a["gxy"].reshape(-1, 2).astype(np.int64), S / 65535
    kind, tri = a["gk"][t[:, 0]].copy(), shapely.polygons(xy[t].astype(float))
    areas = [union(parts(shapely.transform(g, lambda c: (c - [X0 + i * S, Z0 + j * S]) / q), 0)) for g in areas]
    size, cut, changed = np.maximum(shapely.area(tri), 1e-9), {}, 0.0
    walk, share = np.flatnonzero(np.isin(kind, of)), {}
    for w, area in zip(WALKS, areas):
        shapely.prepare(area)
        cand = walk[(kind[walk] != w) & shapely.intersects(area, tri[walk])]
        for n, g in zip(cand, shapely.intersection(tri[cand], area, grid_size=1)):  # on the grid of the tile, so that both sides of a cut fit
            if g.area > 0.015 * size[n]:
                share.setdefault(int(n), []).append((g, w))
    for n, l in share.items():
        changed += sum(g.area for g, _w in l) * q * q
        if l[0][0].area > 0.985 * size[n]:
            kind[n] = l[0][1]
        else:
            rest = shapely.difference(tri[n], shapely.union_all([p for g, _w in l for p in parts(g, 0)], grid_size=1), grid_size=1)
            cut[n] = [(p, k) for g, k in [*l, (rest, kind[n])] for p in parts(g, 0)]
    # The new corners on the edges of the triangles that were cut: whoever shares an edge gets them too, or the ground would have slits.
    on, name = {}, lambda u, v: (u, v) if u < v else (v, u)  # noqa: E731
    P = [tuple(c) for c in xy.tolist()]
    pieces = []
    for n, l in cut.items():
        T = [P[v] for v in t[n]]
        for p, k in l:
            c = [(min(65535, max(0, round(u))), min(65535, max(0, round(v)))) for u, v in shapely.get_coordinates(p.exterior)[:-1]]
            holes = [[(round(u), round(v)) for u, v in shapely.get_coordinates(h)[:-1]] for h in p.interiors]
            for u, v in c:
                if (u, v) in T:
                    continue
                for e in range(3):
                    A, B = T[e], T[(e + 1) % 3]
                    l2 = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2
                    f = ((u - A[0]) * (B[0] - A[0]) + (v - A[1]) * (B[1] - A[1])) / l2
                    if 0 < f < 1 and abs((u - A[0]) * (B[1] - A[1]) - (v - A[1]) * (B[0] - A[0])) <= 1.1 * l2 ** 0.5:
                        on.setdefault(name(A, B), set()).add((u, v))
            pieces.append((c, holes, k))

    def full(c):
        """A ring with everything that lies on the edges of the old triangles."""
        out = []
        for e, A in enumerate(c):
            B = c[(e + 1) % len(c)]
            out.append(A)
            more = on.get(name(A, B))
            if more:
                out += sorted((p for p in more if p not in (A, B)), key=lambda p: (p[0] - A[0]) ** 2 + (p[1] - A[1]) ** 2)
        return out

    new, gxy, gk, out = {}, xy.tolist(), a["gk"].tolist(), []

    def corner(c, k):
        c = (int(c[0]), int(c[1]), int(k))
        if c not in new:
            new[c] = len(gk)
            gxy.append(c[:2])
            gk.append(int(k))
        return new[c]

    up = lambda c: (c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[2][0] - c[0][0]) * (c[1][1] - c[0][1])  # noqa: E731
    turn = np.sign(np.median([up([P[v] for v in w]) for w in t[:400]]))

    def fill(c, holes, k):
        g = shapely.Polygon(c, holes) if len(c) > 2 else shapely.Polygon()
        for g in parts(g if g.is_valid else shapely.make_valid(g), 1):
            for d in shapely.get_parts(shapely.constrained_delaunay_triangles(g)):
                v = shapely.get_coordinates(d)[:3].round().tolist()
                if up(v):
                    out.append([corner(p, k) for p in (v if up(v) * turn > 0 else v[::-1])])

    code = xy[:, 0] * 65536 + xy[:, 1]
    split = np.array([min(u[0] * 65536 + u[1], v[0] * 65536 + v[1]) * 2 ** 32 + max(u[0] * 65536 + u[1], v[0] * 65536 + v[1]) for u, v in on], np.uint64)
    e0, e1 = code[t].astype(np.uint64), code[np.roll(t, -1, 1)].astype(np.uint64)
    shared = np.isin(np.minimum(e0, e1) * np.uint64(2 ** 32) + np.maximum(e0, e1), split).any(1)
    gone = np.zeros(len(t), bool)
    gone[list(cut)] = True
    same = ~gone & ~shared & (kind == a["gk"][t[:, 0]])
    for n in np.flatnonzero(~gone & ~same):
        T = [P[v] for v in t[n]]
        F = full(T) if shared[n] else T
        if len(F) == 3:
            out.append([corner(c, kind[n]) for c in T])
        else:
            fill(F, [], kind[n])
    for c, holes, k in pieces:
        fill(c, holes, k)
    cls, y, x = a["cls"].reshape(512, 512), *((np.mgrid[0:512, 0:512] * 0.5 + 0.25) / q)
    for w, area in zip(WALKS, areas):
        if not area.is_empty:
            r, c = np.nonzero(np.isin(cls, of) & (cls != w))
            hit = shapely.contains_xy(area, x[r, c], y[r, c])
            cls[r[hit], c[hit]] = w
    a["gxy"], a["gk"], a["gi"], a["cls"] = np.array(gxy, np.uint16).ravel(), np.array(gk, np.uint8), np.concatenate([t[same], np.array(out, np.int64).reshape(-1, 3)]).astype(np.uint16 if len(gk) < 65536 else np.uint32).ravel(), cls.ravel()
    c = a["gxy"].reshape(-1, 2)[a["gi"].reshape(-1, 3)].astype(float)
    hole = (size.sum() - np.abs((c[:, 1, 0] - c[:, 0, 0]) * (c[:, 2, 1] - c[:, 0, 1]) - (c[:, 2, 0] - c[:, 0, 0]) * (c[:, 1, 1] - c[:, 0, 1])).sum() / 2) * q * q
    if abs(hole) > 0.5:  # rounding leaves a few hundredths
        raise RuntimeError(f"tile {i}_{j}: {hole:.2f} m2 of ground are missing, or lie twice if it is less than nothing")
    return (i, j), pack(a, m), changed, len(t), len(a["gi"]) // 3, cls


def tick(what, t=[time.time()]):  # noqa: B006
    if "--time" in sys.argv:
        print(f"{time.time() - t[0]:6.1f} s {what}", flush=True)
    t[0] = time.time()


def pave():
    todo = [(c[0], c[1]) for c in man["chunks"]]
    m, ov = read(DATA / "overview.bin")
    if m.get("walks") == DONE and "--again" not in sys.argv:
        print("paths: done before")
        return
    far, done = ov["cls"].reshape(m["h"], m["w"]), []
    with Pool() as p:
        O = [o for o in p.map(outline, todo, 8) if o]
        tick("outlines")
        side, square, path = (union([o[w] for o in O if not o[w].is_empty]) for w in range(3))
        # Pieces that hang together, each with the sidewalks beside its paths. A path with neither sidewalk nor square is right as it is.
        P, Q, W = shapely.STRtree(parts(path, 0)), parts(square, 0), shapely.STRtree(parts(side, 0))
        jobs = []
        for g in parts(union([square, path]).buffer(0.004), 0.01):
            mine = [P.geometries[k] for k in P.query(g, predicate="intersects")]
            if mine:
                r = union(mine)
                about = r.buffer(4)
                jobs.append((union([W.geometries[k].intersection(about) for k in W.query(about, predicate="intersects")]), g.intersection(square) if Q else shapely.Polygon(), r))
        tick(f"{len(jobs)} pieces")
        R = p.map(sort, jobs, 1)
        tick("sorted")
        areas = [shapely.STRtree([c for r in R for c in parts(r[w], 0.01)]) for w in range(3)]
        tiles = []
        for i, j in todo:
            box = shapely.box(X0 + i * S, Z0 + j * S, X0 + i * S + S, Z0 + j * S + S)
            mine = [union([c for k in a.query(box, predicate="intersects") for c in parts(a.geometries[k].intersection(box), 0)]) for a in areas]
            if sum(g.area for g in mine) > 0.05:
                tiles.append(((i, j), mine))
        tick(f"{len(tiles)} tiles")
        done = p.map(repave, tiles, 2)
        tick("cut")
    for (i, j), b, _c, _n, _o, cls in done:
        (DATA / "c" / f"{i}_{j}.bin").write_bytes(b)
        part = far[j * 128:j * 128 + 128, i * 128:i * 128 + 128]
        n = np.stack([(cls.reshape(128, 4, 128, 4) == w).sum((1, 3)) for w in WALKS])
        on = np.isin(part, WALKS) & (n.sum(0) > 0)
        part[on] = np.array(WALKS, np.uint8)[n.argmax(0)][on]
    (DATA / "overview.bin").write_bytes(pack(ov, {**m, "walks": DONE}))
    print(f"paths: {sum(d[2] for d in done):.0f} m2 changed in {len(done)} tiles, {sum(d[3] for d in done)} triangles there are {sum(d[4] for d in done)} now")


def things():
    rows = json.loads((Path(__file__).parent / "walks.json").read_text())
    tiles, found = {}, 0
    for r in rows:
        if r[0] < 16:
            tiles.setdefault((int((r[1] - X0) // S), int((r[2] - Z0) // S)), []).append(r)
    for (i, j), mine in sorted(tiles.items()):
        f = DATA / "c" / f"{i}_{j}.bin"
        m, a = read(f)
        x0, z0, q = X0 + i * S, Z0 + j * S, S / 65535

        def put(k, x, z, a=a, x0=x0, z0=z0, q=q):
            a["px"][k], a["py"][k] = round((x - x0) / q), round((z - z0) / q)

        n = change(a, PER, x0 + a["px"] * q, z0 + a["py"] * q, a["pt"], mine, put, 0.04)
        found += n
        if n:
            f.write_bytes(pack(a, m))
    f = DATA / "street.bin"
    m, a = read(f)

    def put(k, x, z):
        a["x"][k], a["z"][k] = round((x - m["x0"]) * 8), round((z - m["z0"]) * 8)

    n = change(a, ["x", "z", "t", "a", "v"], m["x0"] + a["x"] / 8, m["z0"] + a["z"] / 8, a["t"], [r for r in rows if r[0] >= 16], put, 0.04)
    if n:
        f.write_bytes(pack(a, m))
    print(f"walks: {len(rows)} on the list, {found} moved or taken away in {len(tiles)} tiles, {n} in street.bin")


if __name__ == "__main__":
    pave()
    things()
