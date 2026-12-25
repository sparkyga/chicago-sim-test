"""The newer survey: surface and bare ground of April 2022 (Cook County, Illinois Height Modernization, public domain, served by the Illinois State
Geological Survey), and the surface of 2017 as the same office made it, so that the two can be compared cell by cell.

Everything lands on one grid of half a metre in local metres (E, N), heights in metres above NAVD88: data/work/now/{s22,g22,s17}.npy with grid.json.
Resumable: tiles that are there are skipped. renew.py reads it.
"""
import json
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import pyproj
import rasterio
import requests
from rasterio.io import MemoryFile
from rasterio.warp import Resampling, reproject
from common import PROJ_LOCAL, RAW, USER_AGENT, WORK, content_polygon, log

B = "https://data.isgs.illinois.edu/arcgis/rest/services/Elevation/IL_Cook_{}/ImageServer/exportImage"
SETS = {"s22": ("DSM_2022", 0.5), "g22": ("DTM_2022", 1.0), "s17": ("DSM_2018", 0.5)}
FT = 0.3048006096012192
W, S, E, N = -3712.0, -2816.0, 2688.0, 4352.0
TILE = 512.0
IL = "EPSG:6455"
to_il = pyproj.Transformer.from_crs(PROJ_LOCAL, IL, always_xy=True)


def get(job):
    name, i, j = job
    p = RAW / "now" / name / f"{i}_{j}.tif"
    if p.exists():
        return p.stat().st_size
    x0, y1 = W + i * TILE, N - j * TILE
    c = np.array([to_il.transform(x, y) for x in (x0 - 4, x0 + TILE + 4) for y in (y1 + 4, y1 - TILE - 4)])
    (a, b), (d, e) = np.floor(c.min(0)), np.ceil(c.max(0))
    step = 1.0 if SETS[name][1] < 1 else 2.0
    for t in range(6):
        try:
            r = requests.get(B.format(SETS[name][0]), timeout=120, headers={"User-Agent": USER_AGENT}, params=dict(
                bbox=f"{a},{b},{d},{e}", bboxSR=6455, imageSR=6455, size=f"{int((d - a) / step)},{int((e - b) / step)}", format="tiff", pixelType="F32",
                interpolation="RSP_BilinearInterpolation", compression="LZ77", f="image"))
            r.raise_for_status()
            if not r.content[:2] in (b"II", b"MM"):
                raise RuntimeError(r.text[:200])
            p.parent.mkdir(parents=True, exist_ok=True)
            p.with_suffix(".part").write_bytes(r.content)
            p.with_suffix(".part").rename(p)
            return len(r.content)
        except Exception:  # noqa: BLE001 - retried, then raised
            if t == 5:
                raise
            time.sleep(2 * 2**t)


def lay(job):
    """One tile, warped onto the local grid."""
    name, i, j = job
    res = SETS[name][1]
    n = int(TILE / res)
    out = np.full((n, n), np.nan, np.float32)
    tr = rasterio.transform.from_origin(W + i * TILE, N - j * TILE, res, res)
    with rasterio.open(RAW / "now" / name / f"{i}_{j}.tif") as d:
        a = d.read(1)
        a = np.where((a < 400) | (a > 3000), np.nan, a * FT).astype(np.float32)
        reproject(a, out, src_transform=d.transform, src_crs=IL, dst_transform=tr, dst_crs=PROJ_LOCAL, src_nodata=np.nan, dst_nodata=np.nan, resampling=Resampling.bilinear)
    return name, i, j, out


def main():
    t0 = time.time()
    land = content_polygon()
    ni, nj = int((E - W) / TILE), int((N - S) / TILE)
    import shapely

    cells = [(i, j) for i in range(ni) for j in range(nj) if land.intersects(shapely.box(W + i * TILE, N - (j + 1) * TILE, W + (i + 1) * TILE, N - j * TILE))]
    jobs = [(k, i, j) for k in SETS for i, j in cells]
    with ThreadPoolExecutor(6) as ex:
        for n, q in enumerate(ex.map(get, jobs)):
            if n % 40 == 0:
                log(f"{n}/{len(jobs)} {time.time() - t0:.0f}s")
    (WORK / "now").mkdir(exist_ok=True)
    for k, (_, res) in SETS.items():
        A = np.full((int((N - S) / res), int((E - W) / res)), np.nan, np.float32)
        n = int(TILE / res)
        with ThreadPoolExecutor(4) as ex:
            for _, i, j, a in ex.map(lay, [(k, i, j) for i, j in cells]):
                A[j * n: (j + 1) * n, i * n: (i + 1) * n] = a
        np.save(WORK / "now" / f"{k}.npy", A)
        log(k, A.shape, "min/median/max", np.nanpercentile(A[::16, ::16], [0, 50, 100]).round(1))
    (WORK / "now" / "grid.json").write_text(json.dumps(dict(x0=W, y1=N, res={k: r for k, (_, r) in SETS.items()})))
    log(f"{time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
