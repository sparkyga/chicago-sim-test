"""Loose pieces of ground, in the finished tiles. Run it after build_wider.py; a second run changes nothing.

A bank as steep as a wall is concrete on this map (build_ground.py), triangle by triangle: single grey triangles lay in lawns, walks and lanes where the ground is a little rough. A piece of
less than LOOSE m2 with one kind of ground around nearly all of it becomes that ground. Then what shards.json names, each by its outline:
  level   heights inside it are those of a line beside it: a bank of the survey that lay in the lanes below a bridge or on an alley; a third number says from how many centimetres on
  paint   the ground inside it becomes the kind of ground named, where it is one of those named after it: stripes over stripes, a slab across a roadway

  .venv/bin/python pipeline/build_shards.py [--count]      five seconds; --count only counts"""
from __future__ import annotations

import json
import sys
from multiprocessing import Pool
from pathlib import Path

import build_walks as W
import classes as K
import numpy as np
import shapely
from binfmt import pack
from build_walks import DATA, S, X0, Z0, man, read
from build_wider import curbs
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

LOOSE, SHARE, RISE = 14.0, 0.8, 0.035  # m2; how much of the rim lies at one kind of ground; how much a level rises from its line outward, for the rain
SOFT = (K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.FLOWERS, K.DIRT)
WALK = (K.SIDEWALK, K.PLAZA, K.PATH, K.PAVED, K.TRAIL)
ROADS = tuple(k for k in K.LOW if k != K.WALL)
KINDS = np.zeros(256, int)
KINDS[list(SOFT)], KINDS[list(WALK)], KINDS[list(ROADS)], KINDS[K.WALL] = 1, 2, 3, 9
LIST = Path(__file__).parent / "shards.json"


def loose(a):
    """Triangles of loose concrete, and what each becomes."""
    t, xy = a["gi"].reshape(-1, 3), a["gxy"].reshape(-1, 2).astype(np.int64)
    kind = a["gk"][t[:, 0]]
    if not (kind == K.WALL).any():
        return np.zeros(0, int), np.zeros(0, np.uint8)
    v = (xy[:, 0] << 16 | xy[:, 1])[t]
    e, f = v.ravel(), np.roll(v, -1, 1).ravel()
    _, name = np.unique(np.minimum(e, f) << 32 | np.maximum(e, f), return_inverse=True)
    o = np.argsort(name, kind="stable")
    s = np.flatnonzero(name[o[1:]] == name[o[:-1]])
    m, n = np.concatenate([o[s], o[s + 1]]), np.concatenate([o[s + 1], o[s]]) // 3
    long = np.hypot(*(np.roll(xy[t], -1, 1) - xy[t]).reshape(-1, 2).T)[m] * (S / 65535)
    m //= 3
    wall = kind == K.WALL
    kin = wall[m] & wall[n]
    _, part = connected_components(coo_matrix((np.ones(kin.sum()), (m[kin], n[kin])), (len(t), len(t))), directed=False)
    c = xy[t] * (S / 65535)
    size = np.bincount(part, np.abs((c[:, 1, 0] - c[:, 0, 0]) * (c[:, 2, 1] - c[:, 0, 1]) - (c[:, 2, 0] - c[:, 0, 0]) * (c[:, 1, 1] - c[:, 0, 1])) / 2)
    rim = wall[m] & ~wall[n]
    by = np.stack([np.bincount(part[m[rim & (KINDS[kind[n]] == g)]], long[rim & (KINDS[kind[n]] == g)], len(size)) for g in (1, 2, 3)])
    around = np.bincount(part[m[rim]], long[rim], len(size))
    ok = (size < LOOSE) & (around > 0) & (by.max(0) > SHARE * around)
    to = np.zeros(len(size), np.uint8)
    for p in np.unique(part[wall & ok[part]]):
        g = by[:, p].argmax() + 1
        q = rim & (part[m] == p) & (KINDS[kind[n]] == g)
        k = np.bincount(kind[n[q]], long[q], 256)
        if g == 3:
            k[[K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN]] = 0
        to[p] = k.argmax() if k.any() else K.STREET
    which = np.flatnonzero(wall & ok[part])
    return which, to[part[which]]


def recolor(a, which, to):
    """Triangles of another kind get corners of their own, the raster follows, and the curbs around them."""
    t, n = a["gi"].reshape(-1, 3).astype(np.int64), len(a["gk"])
    xy = a["gxy"].reshape(-1, 2)
    tri = xy[t[which]].astype(float)
    t[which] = np.arange(n, n + 3 * len(which)).reshape(-1, 3)
    a["gxy"], a["gk"] = np.concatenate([xy, tri.reshape(-1, 2).astype(np.uint16)]).ravel(), np.concatenate([a["gk"], np.repeat(to, 3)])
    a["gi"] = t.astype(np.uint16 if len(a["gk"]) < 65536 else np.uint32).ravel()
    cls = a["cls"].reshape(512, 512)
    for p, k in zip(tri / 65535 * 512, to):
        x0, z0 = np.floor(p.min(0)).astype(int)
        x1, z1 = np.ceil(p.max(0)).astype(int)
        z, x = np.mgrid[max(0, z0):min(512, z1 + 1), max(0, x0):min(512, x1 + 1)]
        g = shapely.Polygon(p)
        if x.size and g.area > 0:
            hit = shapely.contains_xy(g, x + 0.5, z + 0.5)
            cls[z[hit], x[hit]] = k
    a["cls"] = cls.ravel()
    boxes = shapely.get_parts(shapely.union_all(shapely.box(*(tri.min(1) - 4).T, *(tri.max(1) + 4).T)))
    for b in boxes:
        curbs(a, b.bounds)


def tile(job):
    (i, j), level, paint, count = job
    f = DATA / "c" / f"{i}_{j}.bin"
    m, a = read(f)
    x0, z0 = X0 + i * S, Z0 + j * S
    n, painted, nodes = 0, 0.0, 0
    if count:
        return len(loose(a)[0]), 0, 0, False
    for ring, k, of in paint:
        g = shapely.Polygon(ring)
        t = a["gi"].reshape(-1, 3)
        t = t[np.isin(a["gk"][t[:, 0]], of)]  # not from the raster, which knows no paint
        if shapely.area(shapely.intersection(shapely.polygons(a["gxy"].reshape(-1, 2)[t] / 65535 * S + [x0, z0]), g)).sum() < max(0.15, 0.01 * g.area):
            continue
        keep, W.WALKS = W.WALKS, (k,)
        try:
            _, b, m2, *_x = W.repave(((i, j), [g.intersection(shapely.box(x0, z0, x0 + S, z0 + S))], tuple(of)))
        finally:
            W.WALKS = keep
        if m2 > 0.05:
            f.write_bytes(b)
            painted += m2
            m, a = read(f)
            b = g.buffer(1).bounds
            curbs(a, [(b[0] - x0) / S * 65535, (b[1] - z0) / S * 65535, (b[2] - x0) / S * 65535, (b[3] - z0) / S * 65535])
            f.write_bytes(pack(a, m))
    for ring, line, *least in level:
        g, l, h = shapely.Polygon(ring), shapely.LineString(line), a["hgt"].reshape(129, 129)
        z, x = np.mgrid[0:129, 0:129] * 2.0
        r, c = np.nonzero(shapely.contains_xy(g, x + x0, z + z0))
        if not len(r):
            continue
        p = shapely.points(x[r, c] + x0, z[r, c] + z0)
        q = shapely.get_coordinates(shapely.line_interpolate_point(l, shapely.line_locate_point(l, p)))
        u, v = np.clip((q[:, 0] - x0) / 2, 0, 127.99), np.clip((q[:, 1] - z0) / 2, 0, 127.99)
        iu, iv = u.astype(int), v.astype(int)
        fu, fv = u - iu, v - iv
        y = (h[iv, iu] * (1 - fu) + h[iv, iu + 1] * fu) * (1 - fv) + (h[iv + 1, iu] * (1 - fu) + h[iv + 1, iu + 1] * fu) * fv + shapely.distance(l, p) * RISE * 100
        y = np.round(y).astype(h.dtype)
        if least:  # the line lies in the area itself: only what is off by more than this, or a second run would lift it a little more
            y = np.where(np.abs(y - h[r, c]) > least[0], y, h[r, c])
        nodes += int((np.abs(y - h[r, c]) > 1).sum())
        h[r, c] = y
        a["hgt"] = h.ravel()
        f.write_bytes(pack(a, m))
    for _ in range(4):  # what lay between two of them may be loose now
        which, to = loose(a)
        n += len(which)
        if not len(which):
            break
        recolor(a, which, to)
        f.write_bytes(pack(a, m))
    return n, painted, nodes, bool(n or painted or nodes)


def main():
    D, near = json.loads(LIST.read_text()), {}
    for k in ("level", "paint"):
        for r in D[k]:
            b = shapely.Polygon(r[0]).bounds
            for i in range(int((b[0] - X0) // S), int((b[2] - X0) // S) + 1):
                for j in range(int((b[1] - Z0) // S), int((b[3] - Z0) // S) + 1):
                    near.setdefault((i, j), {"level": [], "paint": []})[k].append(r)
    none = {"level": [], "paint": []}
    with Pool() as pool:
        R = pool.map(tile, [((c[0], c[1]), near.get((c[0], c[1]), none)["level"], near.get((c[0], c[1]), none)["paint"], "--count" in sys.argv) for c in man["chunks"]], 8)
    print(f"{sum(r[0] for r in R)} triangles of loose concrete, {sum(r[1] for r in R):.0f} m2 of paint and slabs, {sum(r[2] for r in R)} points of the ground level, {sum(r[3] for r in R)} tiles changed")


if __name__ == "__main__":
    main()
