"""Download the raw OpenStreetMap extract for Chicago (BBBike city extract).

Data (c) OpenStreetMap contributors, ODbL 1.0.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import requests
from common import RAW, USER_AGENT, log

URL = "https://download.bbbike.org/osm/bbbike/Chicago/Chicago.osm.pbf"
dst = RAW / "osm" / "Chicago.osm.pbf"
dst.parent.mkdir(parents=True, exist_ok=True)
with requests.get(URL, stream=True, timeout=120, headers={"User-Agent": USER_AGENT}) as r:
    r.raise_for_status()
    (RAW / "osm" / "last_modified.txt").write_text(r.headers.get("Last-Modified", "?"))
    tmp = dst.with_suffix(".part")
    with open(tmp, "wb") as f:
        for b in r.iter_content(1 << 20):
            f.write(b)
    tmp.rename(dst)
log("osm", dst.stat().st_size)
