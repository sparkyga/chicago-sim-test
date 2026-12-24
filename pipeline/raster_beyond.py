"""Turn the LiDAR around the map into coarse rasters (data/work/ras_beyond), as rasterize_lidar.py does for the map itself.

near_*  1 m, where every house gets its own roof: up to BEYOND_NEAR past the detailed map, and downtown
wide_*  2 m, all of BEYOND
  bmax  highest building return   omax  highest unclassified return   vmax  highest vegetation return
  gsum / gcnt  ground returns     bcnt  building returns
dem8.npy  ground every 8 m in metres above the lake. Where the map itself has its finer terrain, that is used.

usage: raster_beyond.py [--raster | --ground]    only the rasters, or only dem8.npy, which needs prepare_dem.py
"""
import json
import multiprocessing as mp
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import laspy
import numpy as np
import pyproj
from common import BEYOND, LAKE_Z, NEAR_BOX, PROJ_LOCAL, RAW, RX0, RX1, RY0, RY1, WORK, log
from scipy import ndimage as ndi

OUT = WORK / "ras_beyond"
KIND = {"bmax": np.float32, "omax": np.float32, "vmax": np.float32, "gsum": np.float32, "gcnt": np.uint8, "bcnt": np.uint8}
GRIDS = {"near": (NEAR_BOX, 1.0, ("bmax", "omax", "vmax", "gcnt")), "wide": (BEYOND, 2.0, tuple(KIND))}


def shape(g):
    (x0, y0, x1, y1), res, _ = GRIDS[g]
    return int(round((y1 - y0) / res)), int(round((x1 - x0) / res))


def tiles():
    return {p.stem: p for d in ("laz", "beyond") for p in (RAW / "lidar" / d).glob("*.laz") if int(p.stem.split("-")[0]) <= 9}


def work(job):
    """One band of the map, all rasters. Bands start on whole cells of both grids."""
    n, top, bottom, paths = job
    tr = pyproj.Transformer.from_crs("EPSG:3857", PROJ_LOCAL, always_xy=True)
    A = {}
    for g, ((x0, y0, x1, y1), res, kinds) in GRIDS.items():
        r0, r1 = max(0, int((y1 - top) / res)), min(shape(g)[0], int((y1 - bottom) / res))
        if r1 > r0:
            A[g] = (r0, r1, {k: np.full((r1 - r0) * shape(g)[1], -1e9 if k.endswith("max") else 0, KIND[k]) for k in kinds})
    pts = 0
    for p in paths:
        las = laspy.read(p)
        x, y = tr.transform(np.asarray(las.x), np.asarray(las.y))
        z, c = np.asarray(las.z).astype(np.float32), np.asarray(las.classification)
        for g, (r0, r1, a) in A.items():
            (gx0, _y0, gx1, gy1), res, _k = GRIDS[g]
            w = shape(g)[1]
            i, j = np.floor((x - gx0) / res).astype(np.int64), np.floor((gy1 - y) / res).astype(np.int64)
            ok = (i >= 0) & (i < w) & (j >= r0) & (j < r1)
            if not ok.any():
                continue
            pts += int(ok.sum()) if g == "wide" else 0
            q, zz, cc = ((j - r0) * w + i)[ok], z[ok], c[ok]
            for k, sel in (("bmax", cc == 6), ("omax", (cc == 1) | (cc == 17)), ("vmax", (cc >= 3) & (cc <= 5))):
                np.maximum.at(a[k], q[sel], zz[sel])
            s = cc == 2
            if "gsum" in a:
                np.add.at(a["gsum"], q[s], zz[s] - LAKE_Z)
                np.add.at(a["bcnt"], q[cc == 6], 1)
            np.add.at(a["gcnt"], q[s], 1)
    for g, (r0, r1, a) in A.items():
        for k, v in a.items():
            m = np.load(OUT / f"{g}_{k}.npy", mmap_mode="r+")
            m[r0:r1] = v.reshape(r1 - r0, -1)
            m.flush()
    return n, pts


def ground():
    """Heights every 8 m from the ground returns. Gaps under roofs and water are filled from around them."""
    s, n = (np.load(OUT / f"wide_{k}.npy", mmap_mode="r") for k in ("gsum", "gcnt"))
    h, w = s.shape[0] // 4, s.shape[1] // 4
    S = np.asarray(s, np.float64).reshape(h, 4, w, 4).sum((1, 3))
    N = np.asarray(n, np.float64).reshape(h, 4, w, 4).sum((1, 3))
    z = np.where(N > 0, S / np.maximum(N, 1), 0)
    ok = (N > 0) & (z > -3) & (z < 40)
    med = ndi.median_filter(np.where(ok, z, 5.0), 5)
    ok &= np.abs(z - med) < 4  # basements and gravel pits aside, one cell is not a cliff
    out, done = np.zeros((h, w)), np.zeros((h, w), bool)
    for sig in (0.8, 2, 5, 14, 40):
        a, b = ndi.gaussian_filter(np.where(ok, z, 0.0), sig), ndi.gaussian_filter(ok.astype(float), sig)
        m = ~done & (b > 0.08)
        out[m], done[m] = (a / np.maximum(b, 1e-9))[m], True
    x0, _y0, _x1, y1 = BEYOND
    d = np.asarray(np.load(WORK / "dem.npy", mmap_mode="r"))
    fine = d.reshape(d.shape[0] // 8, 8, d.shape[1] // 8, 8).mean((1, 3))
    r, c = int((y1 - RY1) / 8), int((RX0 - x0) / 8)
    # Over the last 100 m the two terrains pass into each other.
    e = np.minimum(np.arange(fine.shape[1]), np.arange(fine.shape[1])[::-1])[None, :]
    f = np.minimum(np.arange(fine.shape[0]), np.arange(fine.shape[0])[::-1])[:, None]
    t = np.clip(np.minimum(e, f) / 6, 0, 1)
    box = out[r: r + fine.shape[0], c: c + fine.shape[1]]
    out[r: r + fine.shape[0], c: c + fine.shape[1]] = box * (1 - t) + fine * t
    np.save(OUT / "dem8.npy", out.astype(np.float32))
    log("ground", out.shape, "filled", f"{1 - ok.mean():.2f}", "pct", np.percentile(out, [1, 5, 25, 50, 75, 95, 99]).round(1))


if __name__ == "__main__":
    t0 = time.time()
    assert (RX1 - RX0) % 8 == 0 and (RY1 - RY0) % 8 == 0 and (RX0 - BEYOND[0]) % 8 == 0 and (BEYOND[3] - RY1) % 8 == 0
    OUT.mkdir(parents=True, exist_ok=True)
    if "--ground" not in sys.argv:
        for g, (_b, _r, kinds) in GRIDS.items():
            for k in kinds:
                np.lib.format.open_memmap(OUT / f"{g}_{k}.npy", mode="w+", dtype=KIND[k], shape=shape(g))
        meta, P = json.loads((RAW / "lidar" / "ept.json").read_text())["bounds"], tiles()
        to = pyproj.Transformer.from_crs(PROJ_LOCAL, "EPSG:3857", always_xy=True)
        size = meta[3] - meta[0]

        def rows(k):
            d, _x, y, _z = map(int, k.split("-"))
            return meta[1] + y * size / 2**d, meta[1] + (y + 1) * size / 2**d

        span, jobs = {k: rows(k) for k in P}, []
        x0, y0, x1, y1 = BEYOND
        B = 22
        for i in range(B):
            top, bottom = y1 - i * (y1 - y0) / B, y1 - (i + 1) * (y1 - y0) / B
            my = to.transform([x0, x1, x0, x1], [bottom, bottom, top, top])[1]
            jobs.append((i, top, bottom, [str(P[k]) for k in P if span[k][1] > min(my) - 2 and span[k][0] < max(my) + 2]))
        with mp.get_context("spawn").Pool(3) as pool:
            tot = 0
            for i, n in pool.imap_unordered(work, jobs):
                tot += n
                log(f"band {i} {n / 1e6:.1f}M points {time.time() - t0:.0f}s")
        log(f"total {tot / 1e6:.0f}M points {time.time() - t0:.0f}s")
    if "--raster" not in sys.argv:
        ground()
    log(f"{time.time() - t0:.0f}s")
