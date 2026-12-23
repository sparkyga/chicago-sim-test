"""Decide what every wall faces and what kind of building it belongs to.

Wall flags: 0 party wall / narrow gangway (blank), 1 side, 2 street front,
3 rear or yard; +4 marks the wall that carries the main entrance.
Styles are inferred (size, height, year built, tags, land use): plausible, not
surveyed. Output: data/work/buildings2.pkl
"""
import pickle
import sys
import time
import zlib
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
from common import WORK, log

GARAGE, FRAME, BRICK, GREYSTONE, COURTYARD, STORE, MODERN, INDUSTRIAL, BIGBOX, CIVIC, TOWER_OLD, TOWER_CONCRETE, TOWER_GLASS, CHURCH, DECK, CANOPY = range(16)
NAMES = "garage frame brick greystone courtyard store modern industrial bigbox civic tower_old tower_concrete tower_glass church parking canopy".split()
PARTY, SIDE, FRONT, REAR, DOOR = 0, 1, 2, 3, 4


def main():
    t0 = time.time()
    B = pickle.loads((WORK / "buildings.pkl").read_bytes())
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    lay = pickle.loads((WORK / "layers.pkl").read_bytes())["layers"]
    streets = np.array([g for k, _p, g in lay if k in (K.STREET, K.HIGHWAY)], object)
    alleys = np.array([g for k, _p, g in lay if k in (K.ALLEY, K.SERVICE)], object)
    geo = np.array([b["poly"] for b in B], object)
    top = np.array([b["gmed"] + b["h"] for b in B])
    # ---- walls ----
    P0, P1, own, z0, z1, ref = [], [], [], [], [], []
    for i, b in enumerate(B):
        for pi, (ps, lo, hi) in enumerate(b["parts"]):
            lo = b["gmed"] if lo is None else lo
            for qi, p in enumerate(ps):
                p = shapely.orient_polygons(p)
                ps[qi] = p
                for ri, ring in enumerate([p.exterior, *p.interiors]):
                    c = shapely.get_coordinates(ring)
                    n = len(c) - 1
                    P0.append(c[:-1])
                    P1.append(c[1:])
                    own.append(np.full(n, i))
                    z0.append(np.full(n, lo))
                    z1.append(np.full(n, hi))
                    ref.append((i, pi, qi, ri, n))
    P0, P1 = np.vstack(P0), np.vstack(P1)
    own, z0, z1 = map(np.concatenate, (own, z0, z1))
    d = P1 - P0
    L = np.hypot(d[:, 0], d[:, 1])
    nrm = np.stack([d[:, 1], -d[:, 0]], 1) / np.maximum(L, 1e-6)[:, None]  # outward for CCW rings
    M = (P0 + P1) / 2
    A = M + nrm * 0.06
    rays = shapely.linestrings(np.stack([A, M + nrm * 32], 1))
    pts = shapely.points(A)

    def nearest(targets, valid=None):
        out = np.full(len(rays), np.inf)
        a, t = shapely.STRtree(targets).query(rays, predicate="intersects")
        if valid is not None:
            m = valid(a, t)
            a, t = a[m], t[m]
        x = shapely.distance(pts[a], shapely.intersection(rays[a], targets[t]))
        np.minimum.at(out, a, x)
        return out

    db = nearest(geo, lambda a, t: (own[a] != t) & (top[t] > z0[a] + 0.45 * (z1[a] - z0[a])))
    ds, da = nearest(streets), nearest(alleys)
    f = np.full(len(rays), REAR, np.uint8)
    f[(da < np.minimum(db, 24))] = REAR
    f[db < 5.0] = SIDE
    f[ds < np.minimum(db, 30)] = FRONT
    f[db < 1.7] = PARTY
    log("walls", len(rays), "party/side/front/rear", np.bincount(f, minlength=4).tolist(), f"{time.time()-t0:.0f}s")
    k = 0
    for i, pi, qi, ri, n in ref:
        B[i].setdefault("flags", {})[(pi, qi, ri)] = f[k: k + n].copy()
        B[i].setdefault("front", 0)
        if pi == 0 and ri == 0:
            fr = f[k: k + n] == FRONT
            if fr.any():
                # Entrance: the front wall facing along the long axis of the lot.
                c, s = np.cos(B[i]["th"]), np.sin(B[i]["th"])
                uv = (shapely.get_coordinates(B[i]["poly"].exterior)) @ np.array([[c, -s], [s, c]])
                ext = np.ptp(uv, axis=0)
                ax = np.array([c, s]) if ext[0] >= ext[1] else np.array([-s, c])
                al = np.abs(nrm[k: k + n] @ ax)
                score = np.where(fr, al * 6 + np.minimum(L[k: k + n], 9) - 0.12 * ds[k: k + n].clip(0, 30), -99)
                j = int(score.argmax())
                B[i]["flags"][(pi, qi, ri)][j] |= DOOR
                B[i]["front"] = float(ds[k + j])
        k += n
    # ---- use hints from points of interest and land use ----
    shops = [(x, y) for _i, x, y, t in osm["nodes"] if "shop" in t or t.get("amenity") in (
        "restaurant", "bar", "cafe", "fast_food", "bank", "pharmacy", "pub", "ice_cream", "nightclub") or "office" in t]
    tree = shapely.STRtree(geo)
    a, t = tree.query(shapely.points(shops), predicate="dwithin", distance=1.5)
    shop_n = Counter(t.tolist())
    lu = [(g, t["landuse"]) for _i, g, t in osm["areas"] if t.get("landuse") in ("industrial", "retail", "commercial", "railway")]
    lt = shapely.STRtree([g for g, _ in lu])
    a, t = lt.query(shapely.point_on_surface(geo), predicate="intersects")
    use = {int(x): lu[y][1] for x, y in zip(a, t)}
    amen = {}
    for g, w in ((g, t.get("amenity")) for _i, g, t in osm["areas"] if t.get("amenity") in ("school", "place_of_worship", "hospital", "university")):
        for q in tree.query(g, predicate="intersects"):
            amen.setdefault(int(q), w)
    arterial = [r["geom"] for r in pickle.loads((WORK / "roads.pkl").read_bytes()) if r["hw"] in ("secondary", "primary", "tertiary")]
    at = shapely.STRtree(arterial)
    near_art = np.zeros(len(B), bool)
    near_art[at.query(geo, predicate="dwithin", distance=16)[0]] = True
    st = Counter()
    for i, b in enumerate(B):
        t, area, h, yr = b["tags"], b["poly"].area, b["h"], b["year"]
        bt = t.get("building", "yes")
        rnd = zlib.crc32(str(b["id"]).encode())
        b["seed"] = rnd & 0xFFFF
        r = (rnd >> 16) / 65535
        shop = shop_n.get(i, 0) > 0 or "shop" in t or bt in ("retail", "commercial") or t.get("amenity") in ("restaurant", "bar", "cafe", "fast_food", "bank", "pharmacy")
        pitched = b["roof"] is not None
        am = t.get("amenity") or amen.get(i)
        fl = b["flags"][(0, 0, 0)] & 3
        fronted = (fl == FRONT).any()
        if (bt == "roof" or bt == "carport") and h < 14:
            s = CANOPY
        elif am == "place_of_worship" and h > 7 or bt in ("church", "cathedral", "chapel", "synagogue", "temple"):
            s = CHURCH if h > 6 else CIVIC
        elif h < 40 and (t.get("amenity") == "parking" or bt == "parking" or "PARKING" in ((b["city"] or {}).get("bldg_name1") or "").upper()):
            s = DECK
        elif (bt in ("garage", "garages", "shed") or area < 80) and h < 6.0 and not (fronted and area > 60 and shop):
            s = GARAGE
        elif h > 27:
            s = TOWER_OLD if (0 < yr < 1945 or yr == 0 and r < 0.12) else TOWER_GLASS if (yr >= 1995 or (yr == 0 and r > 0.62)) else TOWER_CONCRETE
        elif bt in ("industrial", "warehouse") or use.get(i) == "industrial" and area > 220:
            s = INDUSTRIAL
        elif am in ("school", "hospital", "university") and area > 350 or bt in ("school", "hospital", "university", "college", "public", "civic", "library", "fire_station", "museum"):
            s = CIVIC
        elif area > 1300 and h < 11 and (shop or use.get(i) in ("retail", "commercial")):
            s = BIGBOX
        elif area > 1100 and h < 12 and (0 < yr < 1965) and not pitched and r < 0.45:
            s = INDUSTRIAL
        elif yr >= 1992 or yr == 0 and not b["cid"]:
            s = MODERN
        elif shop and near_art[i] or near_art[i] and h < 14 and r < 0.35 and use.get(i) in ("retail", "commercial"):
            s = STORE
        elif area > 420 and h > 9:
            s = COURTYARD
        elif pitched and h < 11.5:
            s = FRAME if r < 0.62 else BRICK
        elif h < 7.2 and r < 0.4:
            s = FRAME
        elif 1880 <= yr <= 1920 and h > 8 and r > 0.76:
            s = GREYSTONE
        else:
            s = BRICK if r < 0.9 or h > 10.5 else FRAME
        b["style"], b["shop"] = s, bool(shop and fronted)
        st[NAMES[s]] += 1
    log("styles", dict(st.most_common()))
    log("with shopfront", sum(b["shop"] for b in B), "with entrance", sum(bool((b["flags"][(0, 0, 0)] & DOOR).any()) for b in B))
    (WORK / "buildings2.pkl").write_bytes(pickle.dumps(B, protocol=5))
    log(f"{time.time()-t0:.0f}s")


if __name__ == "__main__":
    main()
