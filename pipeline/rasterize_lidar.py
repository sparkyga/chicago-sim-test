"""Turn the LiDAR tiles into 0.5 m rasters in the local frame (data/work/ras).

bmax  highest building-class return        bcnt  building returns
vmax  highest vegetation return            vcnt  vegetation returns
omax  highest unclassified return (bridges, L track, vehicles, wires)
gsum/gcnt ground returns, isum intensity sum of ground returns
Four processes read tiles, each fills its own block of map rows, so no locks.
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
from common import FETCH_E, FETCH_N, FETCH_S, FETCH_W, PROJ_LOCAL, RAW, RX0, RX1, RY0, RY1, WORK, ll_to_local, log

RES = 0.5
X0, Y0 = RX0, RY0
X1, Y1 = RX1, RY1
W, H = int((X1 - X0) / RES), int((Y1 - Y0) / RES)
OUT = WORK / "ras"
LAZ = RAW / "lidar" / "laz"


def names():
    return {
        "bmax": np.float32, "bcnt": np.uint16, "vmax": np.float32, "vcnt": np.uint16,
        "omax": np.float32, "ocnt": np.uint16, "gsum": np.float64, "gcnt": np.uint16,
        "isum": np.float32,
    }


def open_all(mode):
    return {k: np.lib.format.open_memmap(OUT / f"{k}.npy", mode=mode, dtype=t, shape=(H, W)) if mode == "w+"
            else np.load(OUT / f"{k}.npy", mmap_mode=mode) for k, t in names().items()}


def tile_rows(k, meta):
    d, x, y, _ = map(int, k.split("-"))
    b = meta["bounds"]
    s = (b[3] - b[0]) / 2**d
    return b[1] + y * s, b[1] + (y + 1) * s


def work(job):
    i, r0, r1, keys = job
    tr = pyproj.Transformer.from_crs("EPSG:3857", PROJ_LOCAL, always_xy=True)
    h = r1 - r0
    n = h * W
    A = {k: np.full(n, -1e9 if k.endswith("max") else 0, dtype=t) for k, t in names().items()}
    pts = 0
    for k in keys:
        las = laspy.read(LAZ / f"{k}.laz")
        x, y = tr.transform(np.asarray(las.x), np.asarray(las.y))
        c = ((x - X0) / RES).astype(np.int64)
        r = ((Y1 - y) / RES).astype(np.int64)
        ok = (c >= 0) & (c < W) & (r >= r0) & (r < r1)
        if not ok.any():
            continue
        z = np.asarray(las.z)[ok]
        cl = np.asarray(las.classification)[ok]
        it = np.asarray(las.intensity)[ok]
        idx = (r[ok] - r0) * W + c[ok]
        pts += len(z)
        for tag, sel in (("b", cl == 6), ("v", (cl >= 3) & (cl <= 5)), ("o", (cl == 1) | (cl == 17))):
            if sel.any():
                np.maximum.at(A[tag + "max"], idx[sel], z[sel].astype(np.float32))
                np.add.at(A[tag + "cnt"], idx[sel], 1)
        g = cl == 2
        if g.any():
            np.add.at(A["gsum"], idx[g], z[g])
            np.add.at(A["gcnt"], idx[g], 1)
            np.add.at(A["isum"], idx[g], it[g].astype(np.float32))
    M = open_all("r+")
    for k in A:
        M[k][r0:r1] = A[k].reshape(h, W)
        M[k].flush()
    return i, pts


if __name__ == "__main__":
    t0 = time.time()
    OUT.mkdir(parents=True, exist_ok=True)
    open_all("w+")
    meta = json.loads((RAW / "lidar" / "ept.json").read_text())
    to3857 = pyproj.Transformer.from_crs(PROJ_LOCAL, "EPSG:3857", always_xy=True)
    keys = [p.stem for p in LAZ.glob("*.laz")]
    span = {k: tile_rows(k, meta) for k in keys}
    NB = 24
    edges = np.linspace(0, H, NB + 1).astype(int)
    jobs = []
    for i in range(NB):
        r0, r1 = int(edges[i]), int(edges[i + 1])
        ytop, ybot = Y1 - r0 * RES, Y1 - r1 * RES
        my = to3857.transform([X0, X1, X0, X1], [ybot, ybot, ytop, ytop])[1]
        lo, hi = min(my) - 2, max(my) + 2
        jobs.append((i, r0, r1, [k for k in keys if span[k][1] > lo and span[k][0] < hi]))
    with mp.get_context("spawn").Pool(4) as p:
        tot = 0
        for i, n in p.imap_unordered(work, jobs):
            tot += n
            log(f"band {i} {n/1e6:.1f}M pts  {time.time()-t0:.0f}s")
    (OUT / "grid.json").write_text(json.dumps(dict(res=RES, x0=X0, y1=Y1, w=W, h=H)))
    log(f"total {tot/1e6:.0f}M points {time.time()-t0:.0f}s")
