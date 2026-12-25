"""What is newer than the first map: building outlines of 2022 (Cook County GIS), permits of the city since the first survey, and what the assessor
of the county says was built since. Public records; only address, date and what was done, no persons. -> data/raw/now/{outlines,permits,county}.json
"""
import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import pyproj
import requests
from common import FETCH_E, FETCH_N, FETCH_S, FETCH_W, PROJ_LOCAL, RAW, USER_AGENT, content_polygon, ll_to_local, log

DST = RAW / "now"
DST.mkdir(parents=True, exist_ok=True)
S = requests.Session()
S.headers["User-Agent"] = USER_AGENT
GIS = "https://gis.cookcountyil.gov/traditional/rest/services/buildingFootprint_2022/MapServer/0/query"
to_il = pyproj.Transformer.from_crs(PROJ_LOCAL, "EPSG:6455", always_xy=True)
to_loc = pyproj.Transformer.from_crs("EPSG:6455", PROJ_LOCAL, always_xy=True)


def ask(url, **k):
    for t in range(6):
        try:
            r = S.get(url, params=k, timeout=90)
            r.raise_for_status()
            j = r.json()
            if isinstance(j, dict) and "error" in j:
                raise RuntimeError(str(j["error"])[:200])
            return j
        except Exception:  # noqa: BLE001 - retried, then raised
            if t == 5:
                raise
            time.sleep(1.5 * 2**t)


def outlines():
    x0, y0, x1, y1 = content_polygon().bounds
    T = 500.0
    boxes = [(x, y) for x in np.arange(x0, x1, T) for y in np.arange(y0, y1, T)]

    def one(q):
        c = np.array([to_il.transform(q[0] + a, q[1] + b) for a in (0, T) for b in (0, T)])
        out, off = [], 0
        while True:
            j = ask(GIS, where="1=1", geometry=",".join(f"{v:.0f}" for v in (*c.min(0), *c.max(0))), geometryType="esriGeometryEnvelope", inSR=6455, outSR=6455, spatialRel="esriSpatialRelIntersects",
                    outFields="OBJECTID,Year,Ground_Z,Max_Point,Height", returnGeometry="true", geometryPrecision=2, resultOffset=off, resultRecordCount=2000, orderByFields="OBJECTID", f="json")
            out += j["features"]
            if not j.get("exceededTransferLimit"):
                return out
            off += len(j["features"])

    got = {}
    with ThreadPoolExecutor(4) as ex:
        for F in ex.map(one, boxes):
            for f in F:
                a = f["attributes"]
                rings = [np.round(np.stack(to_loc.transform(*np.array(r)[:, :2].T), 1), 2).tolist() for r in f["geometry"]["rings"]]
                got[a["OBJECTID"]] = dict(id=a["OBJECTID"], year=a["Year"], ground=a["Ground_Z"], top=a["Max_Point"], h=a["Height"], rings=rings)
    (DST / "outlines.json").write_text(json.dumps(list(got.values())))
    log("outlines of 2022:", len(got))


def lots():
    """The lots of land with their addresses, as the county has them today."""
    x0, y0, x1, y1 = content_polygon().bounds
    T = 250.0
    land = content_polygon()
    import shapely

    boxes = [(x, y) for x in np.arange(x0, x1, T) for y in np.arange(y0, y1, T) if land.intersects(shapely.box(x, y, x + T, y + T))]
    U = "https://gis.cookcountyil.gov/traditional/rest/services/CookViewer3Parcels/MapServer/0/query"

    def one(q):
        c = np.array([to_il.transform(q[0] + a, q[1] + b) for a in (0, T) for b in (0, T)])
        out, off = {}, 0
        while True:
            j = ask(U, where="1=1", geometry=",".join(f"{v:.0f}" for v in (*c.min(0), *c.max(0))), geometryType="esriGeometryEnvelope", inSR=6455, outSR=6455, spatialRel="esriSpatialRelIntersects",
                    outFields="PIN10,street_address", returnGeometry="true", geometryPrecision=1, resultOffset=off, resultRecordCount=1000, orderByFields="OBJECTID", f="json")
            for f in j["features"]:
                a = f["attributes"]
                k = (a["PIN10"], (a["street_address"] or "").strip())
                if f.get("geometry", {}).get("rings") and k not in out:
                    r = np.array(f["geometry"]["rings"][0])[:, :2]
                    out[k] = np.round(np.stack(to_loc.transform(*r.T), 1), 2).tolist()
            if not j.get("exceededTransferLimit"):
                return out
            off += len(j["features"])

    got = {}
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(one, boxes):
            got.update(r)
    (DST / "lots.json").write_text(json.dumps([[*k, v] for k, v in got.items()]))
    log("lots", len(got), "pins", len({k[0] for k in got}))


def permits():
    out = []
    for t, k in (("PERMIT - WRECKING/DEMOLITION", "down"), ("PERMIT - NEW CONSTRUCTION", "new"), ("PERMIT - RENOVATION/ALTERATION", "alter")):
        o = 0
        while True:
            w = f"permit_type='{t}' and issue_date>'2015-06-01' and latitude between '{FETCH_S}' and '{FETCH_N}' and longitude between '{FETCH_W}' and '{FETCH_E}'"
            if k == "alter":  # only where the outside changes
                w += " and (upper(work_description) like '%ADDITION%' or upper(work_description) like '%STORY%')"
            r = ask("https://data.cityofchicago.org/resource/ydr8-5enu.json", **{"$select": "id,issue_date,street_number,street_direction,street_name,work_description,latitude,longitude,reported_cost", "$where": w, "$order": "issue_date,id", "$limit": 5000, "$offset": o})
            for p in r:
                x, y = ll_to_local(float(p["longitude"]), float(p["latitude"]))
                out.append(dict(k=k, date=p["issue_date"][:10], at=[round(x, 1), round(-y, 1)], no=p.get("street_number"), street=" ".join(p.get(q, "") for q in ("street_direction", "street_name")).title(),
                                cost=float(p.get("reported_cost") or 0), text=re.sub(r"\s+", " ", p.get("work_description", "")).lower()))
            o += len(r)
            if len(r) < 5000:
                break
        log(k, sum(p["k"] == k for p in out))
    (DST / "permits.json").write_text(json.dumps(out))


def county():
    """Homes whose year of building the assessor gives as 2015 or later, by parcel."""
    at = {}
    for a in np.arange(FETCH_S, FETCH_N, 0.01):
        for p in ask("https://datacatalog.cookcountyil.gov/resource/pabr-t5kh.json", **{"$select": "pin,lat,lon,class", "$where": f"lat>={a:.4f} and lat<{a + 0.01:.4f} and lon>{FETCH_W} and lon<{FETCH_E}", "$limit": 200000}):
            at[p["pin"]] = p
    log("parcels", len(at))
    out, o = [], 0
    while True:
        r = ask("https://datacatalog.cookcountyil.gov/resource/x54s-btds.json", **{"$select": "pin,year,class,char_yrblt,char_type_resd,char_ext_wall,char_bldg_sf,char_apts,char_land_sf", "$where": "year>='2024' and char_yrblt>='2015' and township_code in ('74','73','77','70','71')", "$limit": 50000, "$offset": o, "$order": "pin,year"})
        out += r
        o += len(r)
        if len(r) < 50000:
            break
    best = {}
    for r in out:
        if r["pin"] in at:
            best[r["pin"]] = r
    res = []
    for pin, r in best.items():
        x, y = ll_to_local(float(at[pin]["lon"]), float(at[pin]["lat"]))
        res.append(dict(at=[round(x, 1), round(-y, 1)], built=int(float(r["char_yrblt"])), kind=r.get("char_type_resd"), wall=r.get("char_ext_wall"), sf=r.get("char_bldg_sf"), units=r.get("char_apts"), land=r.get("char_land_sf"), cls=r.get("class")))
    (DST / "county.json").write_text(json.dumps(res))
    log("homes built since 2015 by the county:", len(res))


W, SS, E, N, TILE = -3712.0, -2816.0, 2688.0, 4352.0, 512.0  # the grid of fetch_2022.py


def photos(years=(2022, 2025), res=0.5):
    """The map from the air in spring, one picture a year on the grid of the surveys: data/work/now/p{year}.npy (N, E, 3)."""
    import cv2
    import shapely

    land = content_polygon()
    cells = [(i, j) for i in range(int((E - W) / TILE)) for j in range(int((N - SS) / TILE)) if land.intersects(shapely.box(W + i * TILE, N - (j + 1) * TILE, W + (i + 1) * TILE, N - j * TILE))]
    (RAW.parent / "work" / "now").mkdir(parents=True, exist_ok=True)

    def one(job):
        y, i, j = job
        p = DST / f"p{y}" / f"{i}_{j}.jpg"
        if not p.exists():
            p.parent.mkdir(exist_ok=True)
            p.write_bytes(chip(y, W + i * TILE, N - j * TILE, TILE, int(TILE / res)))
        return job, cv2.imdecode(np.frombuffer(p.read_bytes(), np.uint8), cv2.IMREAD_COLOR)

    for y in years:
        n = int(TILE / res)
        A = np.zeros((int((N - SS) / res), int((E - W) / res), 3), np.uint8)
        with ThreadPoolExecutor(6) as ex:
            for (_, i, j), a in ex.map(one, [(y, i, j) for i, j in cells]):
                A[j * n: (j + 1) * n, i * n: (i + 1) * n] = a
        np.save(RAW.parent / "work" / "now" / f"p{y}.npy", A)
        log("photo", y, A.shape)


def chip(y, x0, y1, size, px):
    """A square of the picture of year y, north up in local metres. The grid of the state leans against ours by half a degree: warped."""
    import cv2

    c = np.array([to_il.transform(a, b) for a, b in ((x0, y1), (x0 + size, y1), (x0 + size, y1 - size), (x0, y1 - size))])
    lo, hi = c.min(0) - 3, c.max(0) + 3
    n = [int((hi[k] - lo[k]) / (size / 0.3048006 / px)) for k in (0, 1)]
    for t in range(6):
        try:
            r = S.get(f"https://gis.cookcountyil.gov/imagery/rest/services/CookOrtho{y}/ImageServer/exportImage", timeout=90, params=dict(
                bbox=f"{lo[0]},{lo[1]},{hi[0]},{hi[1]}", bboxSR=6455, imageSR=6455, size=f"{n[0]},{n[1]}", format="jpg", compressionQuality=88, bandIds="0,1,2", interpolation="RSP_BilinearInterpolation", f="image"))
            r.raise_for_status()
            a = cv2.imdecode(np.frombuffer(r.content, np.uint8), cv2.IMREAD_COLOR)
            if a is None:
                raise RuntimeError(r.text[:200])
            break
        except Exception:  # noqa: BLE001 - retried, then raised
            if t == 5:
                raise
            time.sleep(1.5 * 2**t)
    s = np.float32([[(q[0] - lo[0]) / (hi[0] - lo[0]) * n[0], (hi[1] - q[1]) / (hi[1] - lo[1]) * n[1]] for q in c[:3]])
    M = cv2.getAffineTransform(s, np.float32([[0, 0], [px, 0], [px, px]]))
    return cv2.imencode(".jpg", cv2.warpAffine(a, M, (px, px), flags=cv2.INTER_LINEAR), [cv2.IMWRITE_JPEG_QUALITY, 92])[1].tobytes()


if __name__ == "__main__":
    for f in sys.argv[1:] or ("outlines", "permits", "county", "lots", "photos"):
        globals()[f]()
