"""The county's picture from the air of spring 2025, in squares of 512 m at 0.3 m a pixel, for build_roofs.py: data/work/roofs/{x}_{z}.jpg.

One request at a time, some five minutes for the whole map; what is there is not asked for again.
"""
import io
import math
import sys
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pyproj
from build_houses import unpack  # noqa: F401 - the reader of finished tiles, for whoever imports this
from common import LAT0, LON0, OUT, WORK, log
from PIL import Image

SIDE, PX, YEAR = 512, 1707, 2025
DIR = WORK / "roofs"
BACK = pyproj.Transformer.from_crs(f"+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs", "EPSG:4326", always_xy=True)


def squares():
    """The squares that hold a tile with buildings: x and z of their north-west corner."""
    import json

    m = json.loads((OUT / "manifest.json").read_text())
    return sorted({(math.floor((m["x0"] + (i + 0.5) * m["chunk"]) / SIDE) * SIDE, math.floor((m["z0"] + (j + 0.5) * m["chunk"]) / SIDE) * SIDE) for i, j, *_ in m["chunks"]
                   if len(unpack(OUT / "c" / f"{i}_{j}.bin")("bstyle"))})


def fetch(x, z):
    p = DIR / f"{x}_{z}.jpg"
    if p.exists():
        return
    c = [BACK.transform(a, b) for a, b in ((x, -z), (x + SIDE, -z), (x + SIDE, -z - SIDE), (x, -z - SIDE))]
    w, s, e, n = (c[0][0] + c[3][0]) / 2, (c[2][1] + c[3][1]) / 2, (c[1][0] + c[2][0]) / 2, (c[0][1] + c[1][1]) / 2
    rows = round(PX * (n - s) / (e - w))  # the server keeps its pixels square in degrees
    u = f"https://gis.cookcountyil.gov/imagery/rest/services/CookOrtho{YEAR}/ImageServer/exportImage?bbox={w:.7f},{s:.7f},{e:.7f},{n:.7f}&bboxSR=4326&imageSR=4326&size={PX},{rows}&format=jpg&f=image"
    for k in range(3):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Claude-User/1.0 (roof colours for a map, one request at a time)"}), timeout=60).read()
            if d[:2] == b"\xff\xd8":
                break
        except OSError:
            if k == 2:
                raise
        time.sleep(3 * (k + 1))
    else:
        raise SystemExit(d[:300])
    Image.open(io.BytesIO(d)).convert("RGB").resize((PX, PX), Image.LANCZOS).save(p, quality=90)
    time.sleep(0.4)


if __name__ == "__main__":
    DIR.mkdir(parents=True, exist_ok=True)
    S = squares()
    log("squares", len(S))
    for k, q in enumerate(S):
        fetch(*q)
        if k % 20 == 19:
            log("fetched", k + 1)
    log("done")
