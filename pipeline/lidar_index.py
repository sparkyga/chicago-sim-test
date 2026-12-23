"""List the EPT (Entwine) octree tiles that cover the map, with point counts."""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pyproj
import requests
from common import FETCH_E, FETCH_N, FETCH_S, FETCH_W, RAW, USER_AGENT, WORK, log

EPT = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/USGS_LPC_IL_4County_Cook_2017_LAS_2019"
S = requests.Session()
S.headers["User-Agent"] = USER_AGENT
S.mount("https://", requests.adapters.HTTPAdapter(pool_maxsize=16, max_retries=4))
meta = S.get(EPT + "/ept.json", timeout=60).json()
(RAW / "lidar").mkdir(parents=True, exist_ok=True)
(RAW / "lidar" / "ept.json").write_text(json.dumps(meta))
t = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:3857", always_xy=True)
x0, y0 = t.transform(FETCH_W, FETCH_S)
x1, y1 = t.transform(FETCH_E, FETCH_N)
b = meta["bounds"]
size = b[3] - b[0]


def hit(key):
    d, x, y, _ = key
    s = size / 2**d
    ax, ay = b[0] + x * s, b[1] + y * s
    return ax < x1 and ax + s > x0 and ay < y1 and ay + s > y0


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
                if not hit(key):
                    continue
                if n == -1:
                    todo.append(k)
                elif n > 0:
                    tiles[k] = n
        log("tiles", len(tiles), "next", len(todo))
by = {}
for k, n in tiles.items():
    d = int(k.split("-")[0])
    c = by.setdefault(d, [0, 0])
    c[0] += 1
    c[1] += n
for d in sorted(by):
    vox = size / 128 / 2**d * 0.744
    log(f"depth {d:2d}  tiles {by[d][0]:6d}  points {by[d][1]/1e6:9.1f} M  voxel {vox:.2f} m")
(WORK / "lidar_tiles.json").write_text(json.dumps(tiles))
