"""Download USGS 3DEP LiDAR tiles (EPT, Cook County 2017) covering the map.

Depths 0..MAX_DEPTH only: about 14 points per square metre, which is enough for
the 0.5 m surface model used here. Resumable: existing files are skipped.
"""
import json
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import requests
from common import RAW, USER_AGENT, WORK, log

MAX_DEPTH = 10
EPT = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/USGS_LPC_IL_4County_Cook_2017_LAS_2019"
tiles = json.loads((WORK / "lidar_tiles.json").read_text())
keys = [k for k in tiles if int(k.split("-")[0]) <= MAX_DEPTH]
dst = RAW / "lidar" / "laz"
dst.mkdir(parents=True, exist_ok=True)
loc = threading.local()


def get(k):
    p = dst / f"{k}.laz"
    if p.exists():
        return p.stat().st_size
    s = getattr(loc, "s", None)
    if s is None:
        s = loc.s = requests.Session()
        s.headers["User-Agent"] = USER_AGENT
    for a in range(6):
        try:
            r = s.get(f"{EPT}/ept-data/{k}.laz", timeout=60)
            r.raise_for_status()
            t = p.with_suffix(".part")
            t.write_bytes(r.content)
            t.rename(p)
            return len(r.content)
        except Exception as ex:  # noqa: BLE001 - retried, then raised
            if a == 5:
                raise
            time.sleep(1.5 * 2**a)


t0 = time.time()
tot = 0
with ThreadPoolExecutor(14) as ex:
    for i, n in enumerate(ex.map(get, keys)):
        tot += n
        if i % 500 == 0:
            log(f"{i}/{len(keys)} {tot/1e6:.0f} MB {time.time()-t0:.0f}s")
log(f"done {len(keys)} tiles {tot/1e6:.0f} MB {time.time()-t0:.0f}s")
