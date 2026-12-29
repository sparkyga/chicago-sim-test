"""Paths at the water lie level across, in the finished tiles. Run it after build_paths.py, once: a mark in overview.bin says that it is done.
Mark 1 is from its first version, without the lawn at the harbors: there only what is new is added, for a second closing would lift the docks as well.

The survey has a height every two metres, and beside a quay the next one is the water: so a path along the river or a harbor hung over the bank like a cloth, and its steep part was given the look of a wall.
Here every path within 5 m of the water keeps the height of its crown as far as its edge (a closing over 4 m, on paths alone, so that what slopes along the way still does), and the bank falls behind it.

  .venv/bin/python pipeline/build_quays.py [--dry]"""
from __future__ import annotations

import sys
from multiprocessing import Pool
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_walks as W
import classes as K
import numpy as np
from binfmt import pack
from scipy import ndimage as nd

S, X0, Z0, DATA = W.S, W.X0, W.Z0, W.DATA
WAYS = (K.PATH, K.TRAIL, K.PLAZA, K.BOARDWALK)
SOFT = (K.LAWN, K.GRASS, K.MEADOW, K.DIRT)
PARK = 300  # x: east of it is Lincoln Park
WET = (K.LAKE, K.RIVER, K.POND)
NEAR, REACH, LEAST, MOST = 5.0, 4, 0.12, 2.8  # metres from the water, metres of the closing, what is worth it, and what is too much
# North Avenue Beach: the hook and the wall before the chess pavilion are built by hand, on the ground as it is; and the path below the bridge at the mouth of Diversey Harbor
BUILT = ((2060, 530, 2500, 975), (1430, -1425, 1590, -1335))
M = 12  # metres of the tiles around that are looked at too


def load(ij):
    f = DATA / "c" / f"{ij[0]}_{ij[1]}.bin"
    a = W.read(f)[1]
    return ij, a["cls"].reshape(512, 512)[::2, ::2].copy(), a["hgt"].reshape(129, 129).copy() if "hgt" in a else None


def disc(r):
    y, x = np.mgrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r + 0.1


def h0(h):
    a = M // 2
    return np.round(h[a:a + 129, a:a + 129]).astype(np.int16)


def level(job):
    """New heights of a tile, and of its ground the triangles that were a wall only because the path hung there."""
    (i, j), cls, h, first = job  # cls a metre each and h with a margin of M metres
    way, wet = np.isin(cls, WAYS), np.isin(cls, WET)
    if not wet.any() or not way.any():
        return None
    dry = nd.distance_transform_edt(~wet)
    y, x = np.nonzero(way)
    H = np.full(cls.shape, -1e6)
    H[y, x] = nd.map_coordinates(h, [(y + 0.5) / 2, (x + 0.5) / 2], order=1)
    up = nd.grey_dilation(H, footprint=disc(REACH))
    up[~way] = 1e6
    flat = nd.grey_erosion(up, footprint=disc(REACH))
    lift = np.where(way & (dry < NEAR), flat - H, 0)
    lift[lift < LEAST * 100] = 0
    if not first:
        lift[:] = 0
        flat = np.where(way, H, flat)
    u, v = X0 + i * S - M, Z0 + j * S - M
    for a, b, c, d in BUILT:
        lift[max(0, int(b - v)):max(0, int(d - v)), max(0, int(a - u)):max(0, int(c - u))] = 0
    lab, n = nd.label(lift > 0, np.ones((3, 3)))
    for k, w in enumerate(nd.find_objects(lab), 1):  # a way that climbs from the water to a street or a bridge is a slope, not a cloth
        if np.percentile(lift[w][lab[w] == k], 90) > MOST * 100:
            lift[w][lab[w] == k] = 0
    # In the park a strip of lawn less than 3 m wide between a path and the lake or a harbor lies as high as the path: a quay, and the fence on it stands level. Along the river and the ponds the bank may fall.
    if u > PARK and (cls == K.LAKE).any():
        ways, (wy, wx) = nd.distance_transform_edt(~(way & (dry < NEAR)), return_indices=True)
        strip = np.isin(cls, SOFT) & (ways < 3.5) & (nd.distance_transform_edt(cls != K.LAKE) < 3.5)
        for a, b, c, d in BUILT:
            strip[max(0, int(b - v)):max(0, int(d - v)), max(0, int(a - u)):max(0, int(c - u))] = False
        sy, sx = np.nonzero(strip)
        old, top = nd.map_coordinates(h, [(sy + 0.5) / 2, (sx + 0.5) / 2], order=1), flat[wy[sy, sx], wx[sy, sx]]
        ok = (top - old > LEAST * 100) & (top - old < MOST * 100)
        flat[sy[ok], sx[ok]] = top[ok]
        lift[sy[ok], sx[ok]] = (top - old)[ok]
    if not lift.any():
        return None if first else ((i, j), h0(h), None, 0.0, 0.0, np.zeros((256, 256), bool), [0, 0])
    # the points of the grid beside what is lifted take the height of the nearest place there
    d, (py, px) = nd.distance_transform_edt(lift == 0, return_indices=True)
    n = h.shape[0]
    gy, gx = np.mgrid[0:n, 0:n] * 2
    gy, gx = np.minimum(gy, cls.shape[0] - 1), np.minimum(gx, cls.shape[1] - 1)
    new = h.copy()
    on = d[gy, gx] < 2.2
    new[on] = np.maximum(h[on], flat[py[gy[on], gx[on]], px[gy[on], gx[on]]])
    a = M // 2
    return (i, j), np.round(new[a:a + 129, a:a + 129]).astype(np.int16), None, float((lift > 0).sum()), float(lift.max()) / 100, (d[M:M + 256, M:M + 256] < 4) & way[M:M + 256, M:M + 256], [int(q) - M for q in np.unravel_index(lift.argmax(), lift.shape)[::-1]]


def write(r):
    (i, j), new, _own, _n, _m, on, _at = r
    f = DATA / "c" / f"{i}_{j}.bin"
    m, a = W.read(f)
    a["hgt"] = new.ravel()
    t = a["gi"].reshape(-1, 3)
    kind = a["gk"][t[:, 0]]
    p = a["gxy"].reshape(-1, 2)[t] * (S / 65535)
    c = p.mean(1)
    u, v = np.minimum(c.astype(int), 255).T
    # how steep the triangle lies now
    y = nd.map_coordinates(new.astype(float) / 100, [p[..., 1].ravel() / 2, p[..., 0].ravel() / 2], order=1, mode="nearest").reshape(-1, 3)
    (ax, az), (bx, bz) = (p[:, 1] - p[:, 0]).T, (p[:, 2] - p[:, 0]).T
    da, db, two = y[:, 1] - y[:, 0], y[:, 2] - y[:, 0], ax * bz - az * bx
    two = np.where(np.abs(two) < 1e-6, 1e-6, two)
    steep = np.hypot((da * bz - db * az) / two, (db * ax - da * bx) / two)
    way = np.isin(a["cls"].reshape(512, 512)[np.minimum((c[:, 1] * 2).astype(int), 511), np.minimum((c[:, 0] * 2).astype(int), 511)], WAYS)
    fix = np.flatnonzero((kind == K.WALL) & (on[v, u] | way & (steep < 0.5)))
    if len(fix):  # corners belong to one kind each, so these triangles get their own
        half = np.minimum((c[fix] * 2).astype(int), 511)
        k = a["cls"].reshape(512, 512)[half[:, 1], half[:, 0]]
        first = len(a["gk"])
        a["gk"] = np.concatenate([a["gk"], np.repeat(k, 3).astype(np.uint8)])
        a["gxy"] = np.concatenate([a["gxy"], a["gxy"].reshape(-1, 2)[t[fix].ravel()].ravel()])
        t = t.astype(np.int64)
        t[fix] = first + np.arange(len(fix) * 3).reshape(-1, 3)
        a["gi"] = t.astype(np.uint16 if len(a["gk"]) < 65536 else np.uint32).ravel()
    f.write_bytes(pack(a, m))
    return len(fix)


def main():
    m, ov = W.read(DATA / "overview.bin")
    done = m.get("quays", 0)
    if done > 1 and "--dry" not in sys.argv:
        print("quays: done before")
        return
    todo = [(c[0], c[1]) for c in W.man["chunks"]]
    with Pool() as p:
        T = {ij: (c, h) for ij, c, h in p.map(load, todo, 8) if h is not None}
        jobs = []
        for (i, j), (c0, h0) in T.items():
            cls, h = np.zeros((256 + 2 * M,) * 2, np.uint8), np.pad(h0.astype(float), M // 2, mode="edge")
            for b in (-1, 0, 1):
                for a in (-1, 0, 1):
                    if (i + a, j + b) in T:
                        c, g = T[i + a, j + b]
                        for big, small, n, w in ((cls, c, 256, M), (h, g, 128, M // 2)):
                            y0, x0, k = w + b * n, w + a * n, len(small)
                            ys, xs = slice(max(0, y0), min(len(big), y0 + k)), slice(max(0, x0), min(len(big), x0 + k))
                            big[ys, xs] = small[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
            jobs.append(((i, j), cls, h, not done))
        R = [r for r in p.map(level, jobs, 4) if r]
        N = {r[0]: r[1] for r in R}
        for (i, j), h in list(N.items()):  # neighbors share the points on their edge
            for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                q = (i + a, j + b)
                if q in T:
                    o = N.get(q, T[q][1])
                    mine, its = tuple((slice(None) if d == 0 else 128 if d > 0 else 0) for d in (b, a)), tuple((slice(None) if d == 0 else 0 if d > 0 else 128) for d in (b, a))
                    top = np.maximum(h[mine], o[its])
                    if (top != o[its]).any():
                        N.setdefault(q, o.copy())[its] = top
                    h[mine] = top
        have = {r[0] for r in R}
        R += [(q, h, None, 0, 0, np.zeros((256, 256), bool), (0, 0)) for q, h in N.items() if q not in have]
        print(f"quays: {sum(r[3] for r in R):.0f} m2 of path lifted by up to {max([r[4] for r in R], default=0):.1f} m in {len(R)} tiles")
        if "--dry" not in sys.argv:
            print(f"{sum(p.map(write, R, 2))} triangles are path again and no wall")
            (DATA / "overview.bin").write_bytes(pack(ov, {**m, "quays": 2}))
        if "--list" in sys.argv:
            for r in sorted(R, key=lambda r: -r[4])[:40]:
                print(X0 + r[0][0] * S + r[6][0], Z0 + r[0][1] * S + r[6][1], f"{r[4]:.1f} m, {r[3]:.0f} m2")


if __name__ == "__main__":
    main()
