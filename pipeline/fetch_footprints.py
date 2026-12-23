"""Download City of Chicago building footprints (data portal, syp8-uezg)."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import requests
from common import FETCH_E, FETCH_N, FETCH_S, FETCH_W, RAW, USER_AGENT, log

BASE = "https://data.cityofchicago.org/resource/syp8-uezg.geojson"
COLS = (
    "the_geom,bldg_id,bldg_statu,stories,no_stories,year_built,no_of_unit,"
    "bldg_sq_fo,bldg_name1,bldg_name2,z_coord,label_hous,pre_dir1,st_name1,"
    "st_type1,demolished,bldg_end_d,non_standa,vacancy_st,shape_area"
)
ring = (
    f"POLYGON(({FETCH_W} {FETCH_S},{FETCH_E} {FETCH_S},{FETCH_E} {FETCH_N},"
    f"{FETCH_W} {FETCH_N},{FETCH_W} {FETCH_S}))"
)
PAGE = 20000
out = []
off = 0
while True:
    r = requests.get(
        BASE,
        params={
            "$select": COLS,
            "$where": f"intersects(the_geom,'{ring}')",
            "$order": "bldg_id",
            "$limit": PAGE,
            "$offset": off,
        },
        timeout=300,
        headers={"User-Agent": USER_AGENT},
    )
    r.raise_for_status()
    fs = r.json()["features"]
    out += fs
    log("footprints", off, len(fs))
    if len(fs) < PAGE:
        break
    off += PAGE
dst = RAW / "footprints" / "chicago_footprints.geojson"
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(json.dumps({"type": "FeatureCollection", "features": out}))
log("footprints total", len(out), dst.stat().st_size)

# Neighborhood outlines for the map and the welcome banners.
r = requests.get("https://data.cityofchicago.org/resource/y6yq-dbs2.geojson", params={"$limit": 500}, timeout=120, headers={"User-Agent": USER_AGENT})
r.raise_for_status()
dst = RAW / "neighborhoods" / "neighborhoods.geojson"
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(json.dumps(r.json()))
log("neighborhoods", len(r.json()["features"]))
