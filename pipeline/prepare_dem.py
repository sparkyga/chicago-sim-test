"""Resample the USGS 1 m DEM into the local frame and smooth it for rendering.

dem_raw.npy   1 m, metres above the lake surface, NaN outside the survey
dem0.npy      1 m, smoothed on flat ground (removes curb steps and car noise),
              left sharp where the ground is steep (embankments, revetments).
              grade_streets.py makes dem.npy from it.
"""
import pickle
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cv2
import numpy as np
import pyproj
import rasterio
import shapely
from common import LAKE_Z, PROJ_LOCAL, RAW, RX0, RX1, RY0, RY1, WORK, log

X0, X1, Y0, Y1, RES = RX0, RX1, RY0, RY1, 1.0
t0 = time.time()
W, H = int((X1 - X0) / RES), int((Y1 - Y0) / RES)
tr = pyproj.Transformer.from_crs(PROJ_LOCAL, "EPSG:26916", always_xy=True)
out = np.full((H, W), np.nan, np.float32)
# The local frame and UTM differ by a near-constant small rotation: transform a
# coarse grid and interpolate it, which is exact to well under a millimetre.
st = 40
gx = np.arange(0, W + st, st) + 0.5
gy = np.arange(0, H + st, st) + 0.5
E, N = tr.transform(*np.meshgrid(X0 + gx * RES, Y1 - gy * RES))
mapx = cv2.resize(E, None, fx=1, fy=1)
cc, rr = np.meshgrid((np.arange(W)) / st, (np.arange(H)) / st)
Ef = cv2.remap(E.astype(np.float64).astype(np.float32) - np.float32(446000), cc.astype(np.float32), rr.astype(np.float32), cv2.INTER_LINEAR)
Nf = cv2.remap((N - 4641000).astype(np.float32), cc.astype(np.float32), rr.astype(np.float32), cv2.INTER_LINEAR)
for tile in ("x44y464", "x44y465", "x45y464"):
    with rasterio.open(RAW / "dem" / f"dem_{tile}.tif") as ds:
        a = ds.read(1)
        a[a < -9000] = np.nan
        b = ds.bounds
        mx = (Ef + 446000 - b.left).astype(np.float32) - 0.5
        my = (b.top - 4641000 - Nf).astype(np.float32) - 0.5
        v = cv2.remap(a, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=np.nan)
        near = cv2.remap(a, mx, my, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=np.nan)
        v = np.where(np.isnan(v), near, v)
        out = np.where(np.isnan(out), v, out)
raw = out - LAKE_Z
# The survey levels the lake, and with it a breakwater that stands free in it. It gets the height of the others.
for _i, g, t in pickle.loads((WORK / "osm.pkl").read_bytes())["areas"]:
    if t.get("man_made") == "breakwater":
        m = np.zeros((H, W), np.uint8)
        cv2.fillPoly(m, [np.round(np.stack([(c[:, 0] - X0) / RES - 0.5, (Y1 - c[:, 1]) / RES - 0.5], 1) * 16).astype(np.int32) for c in [shapely.get_coordinates(getattr(g, "geoms", [g])[0].exterior)]], 1, shift=4)
        m = m > 0
        if m.any() and np.nanmedian(np.nan_to_num(raw[m])) < 0.3:
            raw[m] = 1.7
            log("breakwater raised", t.get("name"), int(m.sum()), "m2")
np.save(WORK / "dem_raw.npy", raw.astype(np.float32))
nod = np.isnan(raw)
f = np.where(nod, 0, raw).astype(np.float32)
k = (~nod).astype(np.float32)


def blur(sig):
    n = cv2.GaussianBlur(k, (0, 0), sig)
    return cv2.GaussianBlur(f, (0, 0), sig) / np.maximum(n, 1e-4)


soft, fine = blur(3.2), blur(0.8)
el = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
relief = cv2.dilate(np.where(nod, -99, f), el) - cv2.erode(np.where(nod, 99, f), el)
relief = cv2.GaussianBlur(np.clip(relief, 0, 5), (0, 0), 1.5)
w = np.clip((relief - 0.45) / 0.55, 0, 1)
w = w * w * (3 - 2 * w)
dem = soft * (1 - w) + fine * w
dem[nod & (cv2.GaussianBlur(k, (0, 0), 0.8) < 0.02)] = 0.0  # open lake
np.save(WORK / "dem0.npy", dem.astype(np.float32))
np.save(WORK / "dem_meta.npy", np.array([X0, Y1, RES]))
log("dem", dem.shape, "nodata", float(nod.mean()), "pct", np.nanpercentile(raw, [0, 1, 5, 25, 50, 75, 95, 99, 100]).round(2),
    f"steep share {(w > 0.5).mean():.3f}", f"{time.time()-t0:.0f}s")
