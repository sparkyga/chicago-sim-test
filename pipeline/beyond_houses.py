"""Every building around the map with its height, roof and kind: first half of build_beyond.py.

Outlines come from OpenStreetMap (beyond_osm.pkl), heights and roof shapes from the LiDAR rasters of raster_beyond.py,
the year built from the city. Within BEYOND_NEAR of the detailed map each house is measured like those on the map
itself (build_buildings.work), farther out it gets one height. Output: data/work/beyond_bld.pkl, a list of dicts like
those of build_buildings.py, with "near" for the houses that are drawn one by one.
"""
import csv
import multiprocessing as mp
import pickle
import sys
import time
import zlib
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_buildings as one
import cv2
import numpy as np
import shapely
from build_facades import (BIGBOX, BRICK, CHURCH, CIVIC, COURTYARD, FRAME, GARAGE, GREYSTONE, INDUSTRIAL, MODERN, NAMES, STORE, TOWER_CONCRETE, TOWER_GLASS,
                           TOWER_OLD)
from build_facades import DECK as PARKING
from common import BEYOND, BEYOND_NEAR, HAND, LAKE_Z, NEAR_BOX, RAW, WORK, Grid, content_polygon, log

RAS = WORK / "ras_beyond"
T0 = time.time()
num = one.num


def dem():
    return Grid(np.load(RAS / "dem8.npy"), BEYOND[0], BEYOND[3], 8.0)


def near_init():
    x0, y0, x1, y1 = NEAR_BOX
    one.G.update(x0=x0, y1=y1, res=1.0, w=int(x1 - x0), h=int(y1 - y0), dem=dem())
    for k in ("bmax", "omax", "gcnt"):
        one.G[k] = np.load(RAS / f"near_{k}.npy", mmap_mode="r")


def measure(j):
    try:
        return one.work(j)
    except Exception as e:  # noqa: BLE001 - one odd outline must not stop the rest
        return dict(k=j[0], error=repr(e))


def outlines():
    """Outlines of what stands outside the map: [id, polygon, tags], no doubles."""
    osm = pickle.loads((WORK / "beyond_osm.pkl").read_bytes())
    drawn = {str(b["id"]) for b in pickle.loads((WORK / "buildings2.pkl").read_bytes())}
    region = content_polygon()
    shapely.prepare(region)
    todo = [(i, g, t) for i, g, t in osm["areas"] if t.get("building") not in (None, "no", "roof", "construction", "bridge", "carport") and t.get("location") != "underground" and i not in HAND and i not in drawn]
    out = []
    for i, g, t in todo:
        p = one.one_poly(g)
        if p is None or p.area < 14:
            continue
        c = p.centroid
        if not (BEYOND[0] + 40 < c.x < BEYOND[2] - 40 and BEYOND[1] + 40 < c.y < BEYOND[3] - 40) or region.intersects(p):
            continue
        p = p.simplify(0.5)
        if p.geom_type != "Polygon" or not p.is_valid or p.area < 12:
            continue
        out.append((i, shapely.orient_polygons(shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 80])), t))
    out.sort(key=lambda q: -q[1].area)
    geo = np.array([p for _i, p, _t in out], object)
    # Inside a hand-built tower, or inside a larger building: a part of it that somebody mapped as a building.
    a, b = shapely.STRtree(geo).query(shapely.centroid(geo), predicate="intersects")
    twin = set(a[b < a].tolist())
    hand = shapely.union_all([g for i, g, _t in osm["areas"] if i in HAND]).buffer(1)
    twin |= set(np.flatnonzero(shapely.contains(hand, shapely.centroid(geo))).tolist())
    log("outlines", len(out), "doubles", len(twin), f"{time.time() - T0:.0f}s")
    return [q for k, q in enumerate(out) if k not in twin], osm


def coarse(geo, base):
    """Median and 95th percentile of the roof above ground, and how much of the outline the laser saw, from the 2 m raster."""
    x0, y0, x1, y1 = BEYOND
    lab = np.zeros((int((y1 - y0) / 2), int((x1 - x0) / 2)), np.int32)
    for k, p in enumerate(geo):
        c = shapely.get_coordinates(p.exterior)
        cv2.fillPoly(lab, [np.round(np.stack([(c[:, 0] - x0) / 2 - 0.5, (y1 - c[:, 1]) / 2 - 0.5], 1) * 16).astype(np.int32)], k + 1, cv2.LINE_8, 4)
    idx = np.flatnonzero(lab)
    own = lab.ravel()[idx] - 1
    cells = np.bincount(own, minlength=len(geo))
    out = {}
    for name in ("bmax", "omax"):
        z = np.load(RAS / f"wide_{name}.npy", mmap_mode="r").ravel()[idx] - LAKE_Z - base[own]
        ok = (z > 1.8) & (z < (460 if name == "omax" else 330))
        o, v = own[ok], z[ok]
        s = np.lexsort((v, o))
        o, v = o[s], v[s]
        n = np.bincount(o, minlength=len(geo))
        first = np.concatenate([[0], np.cumsum(n)[:-1]])
        pick = lambda q: np.where(n > 0, v[np.minimum(first + (np.maximum(n - 1, 0) * q).astype(int), max(len(v) - 1, 0))], 0)
        out[name] = (n / np.maximum(cells, 1), pick(0.5), pick(0.95), n)
    return out


def style(b, land, art, amen, rnd):
    """The same kinds as in build_facades.py, from what is known out here."""
    t, area, h, yr, r = b["tags"], b["poly"].area, b["h"], b["year"], (rnd >> 16) / 65535
    bt, am = t.get("building", "yes"), t.get("amenity") or amen
    shop = "shop" in t or bt in ("retail", "commercial") or am in ("restaurant", "bar", "cafe", "fast_food", "bank", "pharmacy")
    if am == "place_of_worship" and h > 7 or bt in ("church", "cathedral", "chapel", "synagogue", "temple"):
        return CHURCH if h > 6 else CIVIC
    if h < 40 and (am == "parking" or bt == "parking"):
        return PARKING
    if (bt in ("garage", "garages", "shed") or area < 80) and h < 6:
        return GARAGE
    if h > 27:
        return TOWER_OLD if 0 < yr < 1945 or yr == 0 and r < 0.12 else TOWER_GLASS if yr >= 1995 or yr == 0 and r > 0.62 else TOWER_CONCRETE
    if bt in ("industrial", "warehouse") or land == "industrial" and area > 220:
        return INDUSTRIAL
    if am in ("school", "hospital", "university", "college") and area > 350 or bt in ("school", "hospital", "university", "college", "public", "civic", "library", "fire_station", "museum"):
        return CIVIC
    if area > 1300 and h < 11 and (shop or land in ("retail", "commercial")):
        return BIGBOX
    if area > 1100 and h < 12 and 0 < yr < 1965 and not b["roof"] and r < 0.45:
        return INDUSTRIAL
    if yr >= 1992:
        return MODERN
    if art and (shop or h < 14 and r < 0.35 and land in ("retail", "commercial")):
        return STORE
    if area > 420 and h > 9:
        return COURTYARD
    if b["roof"] and h < 11.5:
        return FRAME if r < 0.55 else BRICK
    if h < 7.2 and r < 0.3:
        return FRAME
    return GREYSTONE if 1880 <= yr <= 1920 and h > 8 and r > 0.76 else BRICK if r < 0.92 or h > 10.5 else FRAME


def main():
    todo, osm = outlines()
    geo = np.array([p for _i, p, _t in todo], object)
    D = dem()
    cen = shapely.get_coordinates(shapely.centroid(geo))
    base = D.bilinear(cen[:, 0], cen[:, 1])
    area = shapely.area(geo)
    S = coarse(geo, base)
    log("coarse heights", f"seen {(S['bmax'][0] > 0.3).mean():.2f}", f"{time.time() - T0:.0f}s")
    near = shapely.distance(content_polygon(), shapely.points(cen)) < BEYOND_NEAR
    years = {r["bldg_id"].split(".")[0]: (int(num(r["year_built"], 0)), num(r["stories"], 0)) for r in csv.DictReader(open(RAW / "footprints" / "beyond_years.csv"))}
    city = (cen[:, 0] > -1500) & (cen[:, 0] < 4300) & (cen[:, 1] > NEAR_BOX[1] + 60) & (cen[:, 1] < -2000) & (S["bmax"][2] > 25)  # the towers of downtown, for their setbacks
    jobs = [(int(k), geo[k], None) for k in np.flatnonzero(near | city)]
    L = {}
    with mp.get_context("spawn").Pool(3, initializer=near_init) as pool:
        for r in pool.imap_unordered(measure, jobs, chunksize=200):
            L[r["k"]] = r
    log("roofs", len(L), "failed", sum("error" in r for r in L.values()), next((r["error"] for r in L.values() if "error" in r), ""), f"{time.time() - T0:.0f}s")
    land = [(g, t["landuse"]) for _i, g, t in osm["areas"] if t.get("landuse") in ("industrial", "retail", "commercial", "railway")]
    a, b_ = shapely.STRtree([g for g, _ in land]).query(shapely.points(cen), predicate="intersects")
    use = {int(k): land[q][1] for k, q in zip(a, b_)}
    am = [(g, t["amenity"]) for _i, g, t in osm["areas"] if "building" not in t and t.get("amenity") in ("school", "place_of_worship", "hospital", "university", "college")]
    a, b_ = shapely.STRtree([g for g, _ in am]).query(shapely.points(cen), predicate="intersects")
    amen = {int(k): am[q][1] for k, q in zip(a, b_)}
    art = np.zeros(len(geo), bool)
    art[shapely.STRtree([g for _i, g, t, _c in osm["lines"] if t.get("highway") in ("secondary", "primary", "tertiary")]).query(geo, predicate="dwithin", distance=16)[0]] = True
    out, src = [], Counter()
    for k, (i, p, t) in enumerate(todo):
        cid = str(t.get("chicago:building_id", "")).split(";")[0]
        yr, st = years.get(cid, (0, 0))
        lev, tag = num(t.get("building:levels")) or st or None, num(t.get("height"))
        want = tag or (lev * 3.2 + 1.0 if lev else None)
        q, b = L.get(k, {}), dict(id=i, poly=p, tags=t, cid=cid, year=yr if yr > 1800 else int(num(t.get("start_date"), 0) or 0), levels=lev, near=bool(near[k]), roof=None, custom=False)
        gm = float(q.get("gmed", base[k]))
        h, parts = None, None
        if "roof" in q:
            b["roof"], h = q["roof"], q["roof"]["top"] - gm
        elif "top" in q:
            h, parts = q["top"] - gm, q.get("parts")
        elif S["bmax"][0][k] > 0.22 and S["bmax"][3][k] > 2:
            h = float(S["bmax"][1][k] if S["bmax"][2][k] < 40 else 0.4 * S["bmax"][1][k] + 0.6 * S["bmax"][2][k])
        elif S["omax"][0][k] > 0.4 and S["omax"][3][k] > 3:
            h = float(S["omax"][1][k])
        # Finished after the flight of 2017, or never seen from the air.
        if h is None or h < 1.9 or want and want > 8 and h < 0.62 * want and (not cid or want > 40):
            src["tags" if want else "guess"] += 1
            h = want or (3.4 if area[k] < 70 else 8.0 if area[k] < 200 else 10.0 if area[k] < 700 else 8.0)
            b["roof"], parts = None, None
            b["seen"] = False
        else:
            src["lidar"] += 1
            b["seen"] = True
        b.update(h=float(h), gmed=gm, base=float(q.get("base", base[k])), th=q.get("th", 0.0) if q else 0.0, hsrc="lidar", parts=parts or [([p], None, gm + float(h))])
        if not q:
            b["th"] = one.main_angle(p)
        rnd = zlib.crc32(i.encode())
        b["seed"] = rnd & 0xFFFF
        b["style"], b["shop"] = style(b, use.get(k), art[k], amen.get(k), rnd), False
        out.append(b)
    H = np.array([b["h"] for b in out])
    log("buildings", len(out), dict(src), "near", int(near.sum()), "pitched", sum(b["roof"] is not None for b in out), "levels", sum(len(b["parts"]) > 1 for b in out))
    log("height pct", np.percentile(H, [1, 5, 25, 50, 75, 95, 99, 100]).round(1), "over 12.5 / 18 / 45 m", int((H >= 12.5).sum()), int((H >= 18).sum()), int((H >= 45).sum()))
    log("kinds", {NAMES[k]: v for k, v in Counter(b["style"] for b in out).most_common()})
    (WORK / "beyond_bld.pkl").write_bytes(pickle.dumps(out, protocol=5))
    log(f"{time.time() - T0:.0f}s")


if __name__ == "__main__":
    main()
