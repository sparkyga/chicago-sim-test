"""Download the USGS LiDAR for the city around the map: enough points for roofs, trees and ground seen from far away.

Up to 2.6 km past the detailed map, and downtown, about 1.3 points per square metre (depth 9), which shows roof shapes and
single trees. Farther out 0.3 (depth 8), which gives the height of a house. About 0.9 GB. Tiles that fetch_lidar.py already
has are not fetched again. Resumable.
"""
import json
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import pyproj
import requests
import shapely
from common import BEYOND, BEYOND_NEAR, PROJ_LOCAL, RAW, USER_AGENT, content_polygon, log

EPT = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/USGS_LPC_IL_4County_Cook_2017_LAS_2019"
S = requests.Session()
S.headers["User-Agent"] = USER_AGENT
S.mount("https://", requests.adapters.HTTPAdapter(pool_maxsize=16, max_retries=4))
meta = S.get(EPT + "/ept.json", timeout=60).json()
to = pyproj.Transformer.from_crs(PROJ_LOCAL, "EPSG:3857", always_xy=True)
b = meta["bounds"]
size = b[3] - b[0]


def merc(g):
    return shapely.transform(shapely.segmentize(g, 500), lambda c: np.stack(to.transform(c[:, 0], c[:, 1]), 1))


wide = merc(shapely.box(*BEYOND))
near = merc(content_polygon().buffer(BEYOND_NEAR + 100).union(shapely.box(-600, -6200, 4300, 0)).intersection(shapely.box(*BEYOND)))
for g in (wide, near):
    shapely.prepare(g)


def hit(key):
    d, x, y, _ = key
    if d > 9:
        return False
    s = size / 2**d
    q = shapely.box(b[0] + x * s, b[1] + y * s, b[0] + (x + 1) * s, b[1] + (y + 1) * s)
    return (near if d == 9 else wide).intersects(q)


def fetch(name):
    r = S.get(f"{EPT}/ept-hierarchy/{name}.json", timeout=60)
    r.raise_for_status()
    return r.json()


todo, tiles = ["0-0-0-0"], {}
with ThreadPoolExecutor(12) as ex:
    while todo:
        res = list(ex.map(fetch, todo))
        todo = []
        for h in res:
            for k, n in h.items():
                key = tuple(map(int, k.split("-")))
                if hit(key):
                    if n == -1:
                        todo.append(k)
                    elif n > 0:
                        tiles[k] = n
by = {}
for k, n in tiles.items():
    c = by.setdefault(int(k.split("-")[0]), [0, 0])
    c[0] += 1
    c[1] += n
log({d: (c[0], f"{c[1] / 1e6:.1f} M") for d, c in sorted(by.items())})
dst, have = RAW / "lidar" / "beyond", RAW / "lidar" / "laz"
dst.mkdir(parents=True, exist_ok=True)
(RAW / "lidar" / "ept.json").write_text(json.dumps(meta))
loc = threading.local()


def get(k):
    for p in (dst / f"{k}.laz", have / f"{k}.laz"):
        if p.exists():
            return 0
    s = getattr(loc, "s", None)
    if s is None:
        s = loc.s = requests.Session()
        s.headers["User-Agent"] = USER_AGENT
    p = dst / f"{k}.laz"
    for a in range(6):
        try:
            r = s.get(f"{EPT}/ept-data/{k}.laz", timeout=60)
            r.raise_for_status()
            t = p.with_suffix(".part")
            t.write_bytes(r.content)
            t.rename(p)
            return len(r.content)
        except Exception:  # noqa: BLE001 - retried, then raised
            if a == 5:
                raise
            time.sleep(1.5 * 2**a)


t0, tot = time.time(), 0
with ThreadPoolExecutor(14) as ex:
    for i, n in enumerate(ex.map(get, tiles)):
        tot += n
        if i % 1000 == 0:
            log(f"{i}/{len(tiles)} {tot / 1e6:.0f} MB {time.time() - t0:.0f}s")
log(f"done {len(tiles)} tiles, {tot / 1e6:.0f} MB new, {time.time() - t0:.0f}s")

# Year built and storeys of the same buildings, without outlines: the shapes come from OpenStreetMap.
from common import local_to_ll  # noqa: E402

lo, la = local_to_ll([BEYOND[0], BEYOND[0], BEYOND[2], BEYOND[2]], [BEYOND[1], BEYOND[3], BEYOND[1], BEYOND[3]])
r = S.get("https://data.cityofchicago.org/resource/syp8-uezg.csv", timeout=600, params={
    "$select": "bldg_id,year_built,stories", "$where": f"within_box(the_geom, {max(la)}, {min(lo)}, {min(la)}, {max(lo)}) AND (year_built > 0 OR stories > 0)", "$order": "bldg_id", "$limit": 900000})
r.raise_for_status()
(RAW / "footprints").mkdir(parents=True, exist_ok=True)
(RAW / "footprints" / "beyond_years.csv").write_text(r.text)
log("years built", r.text.count("\n"), "rows", len(r.text) // 1000, "kB")
