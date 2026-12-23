"""Window-read the USGS 3DEP 1 m bare-earth DEM (Cook County 2017 LiDAR).

Only the part covering the map is transferred (HTTP range reads through GDAL).
"""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np

os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
if "SSL_CERT_FILE" in os.environ:
    os.environ.setdefault("CURL_CA_BUNDLE", os.environ["SSL_CERT_FILE"])
import pyproj
import rasterio
from rasterio.windows import from_bounds
from common import FETCH_E, FETCH_N, FETCH_S, FETCH_W, RAW, log

BASE = (
    "https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/"
    "IL_4_County_QL1_LiDAR_2016_B16/TIFF/USGS_1M_16_{}_IL_4_County_QL1_LiDAR_2016_B16.tif"
)
t = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:26916", always_xy=True)
xs, ys = t.transform(
    [FETCH_W, FETCH_E, FETCH_W, FETCH_E], [FETCH_S, FETCH_S, FETCH_N, FETCH_N]
)
W, E, S, N = min(xs) // 1, max(xs) // 1 + 1, min(ys) // 1, max(ys) // 1 + 1
log("utm window", W, E, S, N)
for tile in ("x44y464", "x44y465", "x45y464", "x45y465"):
    try:
        with rasterio.open("/vsicurl/" + BASE.format(tile)) as ds:
            b = ds.bounds
            w, e, s, n = max(W, b.left), min(E, b.right), max(S, b.bottom), min(N, b.top)
            if w >= e or s >= n:
                log(tile, "outside window")
                continue
            win = from_bounds(w, s, e, n, ds.transform).round_offsets().round_lengths()
            a = ds.read(1, window=win)
            prof = ds.profile
            prof.update(
                driver="GTiff", height=a.shape[0], width=a.shape[1],
                transform=ds.window_transform(win), compress="deflate", predictor=3,
                tiled=True, blockxsize=256, blockysize=256, BIGTIFF="NO",
            )
            dst = RAW / "dem" / f"dem_{tile}.tif"
            dst.parent.mkdir(parents=True, exist_ok=True)
            with rasterio.open(dst, "w", **prof) as o:
                o.write(a, 1)
            v = a[a != ds.nodata] if ds.nodata is not None else a.ravel()
            log(tile, a.shape, "crs", ds.crs, "nodata", ds.nodata, "min/max", v.min(), v.max(), "valid", v.size / a.size)
    except rasterio.errors.RasterioIOError as ex:
        log(tile, "unavailable:", str(ex)[:120])
