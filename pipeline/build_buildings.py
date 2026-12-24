"""Merge OSM and City of Chicago footprints and read heights from LiDAR.

For every building: base elevation, eave / roof height, roof shape (flat,
gable, hip) and, for larger buildings, stacked height levels so towers on
podiums, setbacks and penthouses come out as separate volumes.
Output: data/work/buildings.pkl
"""
import json
import multiprocessing as mp
import pickle
import re
import sys
import time
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from common import CUSTOM, HAND, LAKE_Z, RAW, WORK, Grid, content_polygon, footprint, is_canopy, ll_to_local, log
from scipy import ndimage as ndi

G = {}


def num(s, d=None):
    m = re.match(r"\s*(-?\d+(\.\d+)?)", str(s if s is not None else ""))
    return float(m.group(1)) if m else d


# ---------------------------------------------------------------- per roof --
def init():
    ras = WORK / "ras"
    g = json.loads((ras / "grid.json").read_text())
    G.update(g)
    for k in ("bmax", "bcnt", "omax", "ocnt", "gcnt", "vmax"):
        G[k] = np.load(ras / f"{k}.npy", mmap_mode="r")
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    G["dem"] = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)


def main_angle(poly):
    """Dominant wall direction (radians, modulo 90 degrees)."""
    c = shapely.get_coordinates(poly.exterior)
    d = np.diff(c, axis=0)
    L = np.hypot(d[:, 0], d[:, 1])
    a = np.arctan2(d[:, 1], d[:, 0])
    z = (L * np.exp(4j * a)).sum()
    return float(np.angle(z) / 4)


def fit_roof(u, v, z):
    """Best simple roof over points in the building frame. Returns dict."""
    flat = np.median(z)
    r0 = np.abs(z - flat)
    rf = float(np.sqrt(np.mean(np.sort(r0)[: int(len(r0) * 0.92)] ** 2)))
    best = dict(kind="flat", rms=rf, top=float(flat))
    if len(z) < 40:
        return best
    for axis in (0, 1):
        d, t = (v, u) if axis == 0 else (u, v)  # ridge runs along t
        lo, hi = np.percentile(d, [1, 99])
        w = hi - lo + 0.8
        tl, th = np.percentile(t, [1, 99])
        ln = th - tl + 0.8
        if w < 3.2:
            continue
        mid = (lo + hi) / 2
        for c in mid + np.linspace(-0.22, 0.22, 9) * w:
            a = np.abs(d - c)
            for hip in (False, True):
                if hip:
                    if ln < w * 1.05:
                        continue
                    e = np.abs(t - (tl + th) / 2) - (ln / 2 - w / 2)
                    x = np.maximum(a, e)
                else:
                    x = a
                A = np.stack([np.ones_like(x), -x], 1)
                keep = np.ones(len(x), bool)
                for _ in range(2):
                    p, *_r = np.linalg.lstsq(A[keep], z[keep], rcond=None)
                    r = np.abs(z - A @ p)
                    keep = r <= np.quantile(r, 0.92)
                s = p[1]
                if not 0.22 < s < 2.4:
                    continue
                rms = float(np.sqrt(np.mean(r[keep] ** 2)))
                if s * w / 2 < 0.85:
                    continue
                score = rms * (1.12 if hip else 1.0)
                if score < best["rms"] * (0.62 if best["kind"] == "flat" else 1.0) and rms < 0.75:
                    best = dict(kind="hip" if hip else "gable", rms=score, axis=axis, off=float(c), slope=float(s),
                                top=float(p[0]), t0=float((tl + th) / 2), rf=rf)
    return best


def levels(z, area, tall):
    """Peaks of the roof height distribution."""
    step = 0.5
    lo, hi = np.floor(z.min()), np.ceil(z.max()) + 1
    h, e = np.histogram(z, bins=np.arange(lo, hi + step, step))
    s = ndi.gaussian_filter1d(h.astype(float), 1.2)
    sep = 5 if tall else 4
    need = max(12 * 4, 0.025 * len(z))
    pk = [i for i in range(len(s)) if s[i] > 0 and s[i] == s[max(0, i - sep): i + sep + 1].max()]
    out = []
    for i in pk:
        a, b = max(0, i - 2), i + 3
        if h[a:b].sum() >= need * 0.6:
            m = (z >= e[a]) & (z < e[min(b, len(e) - 1)])
            out.append(float(np.median(z[m])))
    out = sorted(set(round(x, 2) for x in out))
    merged = []
    for x in out:
        if merged and x - merged[-1] < (2.4 if tall else 1.7):
            continue
        merged.append(x)
    return merged


def work(job):
    k, poly, tall_hint = job
    from rasterio import features
    from affine import Affine

    out = dict(k=k)
    ext = shapely.get_coordinates(shapely.segmentize(poly.exterior, 3.0))
    zg = G["dem"].bilinear(ext[:, 0], ext[:, 1])
    out["base"], out["gmed"] = float(zg.min()), float(np.median(zg))
    th = main_angle(poly)
    out["th"] = th
    ca, sa = np.cos(th), np.sin(th)
    R = np.array([[ca, sa], [-sa, ca]])  # world -> building frame
    cen = shapely.get_coordinates(poly.centroid)[0]
    uv = (shapely.get_coordinates(poly.exterior) - cen) @ R.T
    pad = 2.0
    u0, v0 = uv.min(0) - pad
    u1, v1 = uv.max(0) + pad
    nu, nv = int(np.ceil((u1 - u0) / 0.5)), int(np.ceil((v1 - v0) / 0.5))
    if nu * nv > 3_000_000 or nu < 3 or nv < 3:
        return out
    uu, vv = np.meshgrid(u0 + (np.arange(nu) + 0.5) * 0.5, v1 - (np.arange(nv) + 0.5) * 0.5)
    X = uu * ca - vv * sa + cen[0]
    Y = uu * sa + vv * ca + cen[1]
    inner = poly.buffer(-0.45)
    if inner.is_empty or inner.area < 4:
        inner = poly
    ins = shapely.contains_xy(inner, X, Y)
    c = np.clip(((X - G["x0"]) / G["res"]).astype(int), 0, G["w"] - 1)
    r = np.clip(((G["y1"] - Y) / G["res"]).astype(int), 0, G["h"] - 1)
    n_in = int(ins.sum())
    if n_in < 8:
        return out
    b, o = G["bmax"][r, c], G["omax"][r, c]
    gnd = (G["gcnt"][r, c] > 0) & (b < -1e8)
    zb = np.where(b > -1e8, b - LAKE_Z, np.nan)
    zo = np.where((o > -1e8) & (o < 700), o - LAKE_Z, np.nan)
    # The vendor stopped classifying "building" about 157 m above the lake, so
    # the tops of the tallest towers are in the unclassified set.
    top_b = np.where(ins & np.isfinite(zb), zb, -1).max()
    if top_b > 148:
        hi = np.isfinite(zo) & (zo > 150) & (zo < 330)
        zb = np.where(hi, np.fmax(zb, zo), zb)
    hb = np.isfinite(zb) & ins & (zb - out["gmed"] > 1.6)
    ho = np.isfinite(zo) & ins & (zo - out["gmed"] > 2.0)
    out["cov"], out["ocov"], out["gcov"] = hb.sum() / n_in, ho.sum() / n_in, (gnd & ins).sum() / n_in
    src = "b"
    Z, H = zb, hb
    if out["cov"] < 0.28 and out["ocov"] > 0.3:
        src, Z, H = "o", zo, ho
        # stray high returns (birds, wires): keep the bulk only
        q = np.percentile(zo[ho], [25, 75])
        H = ho & (zo < q[1] + 25)
    if H.sum() < max(6, 0.12 * n_in):
        return out
    out["src"] = src
    z = Z[H]
    if len(z) > 50:
        z_hi = np.percentile(z, 99.7) + 2.5
        H &= Z <= z_hi
        z = Z[H]
    out["h50"], out["h95"] = float(np.median(z)), float(np.percentile(z, 95))
    tall = out["h95"] - out["gmed"] > 28
    fit = None
    if poly.area < 2600 and out["h95"] - out["gmed"] < 34:
        fit = fit_roof(uu[H], vv[H], z)
        if fit["kind"] != "flat":
            out["roof"] = fit
            return out
    lv = levels(z, poly.area, tall)
    # Courtyards: open ground inside the outline.
    court = gnd & ins
    court = ndi.binary_opening(court, np.ones((5, 5)))
    has_court = court.sum() * 0.25 > 30
    if (len(lv) <= 1 and not has_court) or poly.area < 45:
        out["top"] = float(np.median(z)) if len(lv) != 1 else lv[0]
        return out
    vals = np.array(([out["gmed"]] if has_court else []) + lv)
    med = ndi.median_filter(np.where(H, Z, np.nan_to_num(np.nanmedian(z))), 3)
    lab = np.full(H.shape, -1, np.int32)
    lab[H] = np.abs(med[H][:, None] - vals[None]).argmin(1)
    if has_court:
        lab[court] = 0
        lab[(lab == 0) & ~court] = 1 if len(vals) > 1 else 0
    known = lab >= 0
    if not known.any():
        return out
    ii = ndi.distance_transform_edt(~known, return_distances=False, return_indices=True)
    lab = lab[tuple(ii)]
    # Clean the label map: majority vote, then drop small islands.
    for _ in range(2):
        votes = np.stack([ndi.uniform_filter((lab == q).astype(np.float32), 5) for q in range(len(vals))])
        lab = votes.argmax(0)
    amin = max(12.0, 0.012 * poly.area)
    for q in range(len(vals)):
        cc, n = ndi.label(lab == q)
        if not n:
            continue
        sz = ndi.sum(ins, cc, np.arange(1, n + 1)) * 0.25
        for m in np.nonzero(sz < amin)[0]:
            blob = cc == m + 1
            ring = ndi.binary_dilation(blob) & ~blob
            if ring.any():
                lab[blob] = np.bincount(lab[ring]).argmax()
    tr = Affine(0.5, 0, u0, 0, -0.5, v1)
    parts = []
    used = [q for q in range(len(vals)) if (lab[ins] == q).any()]
    prev = None
    for n, q in enumerate(used):
        if has_court and q == 0:
            continue
        m = np.isin(lab, [w for w in used if w >= q])
        if len(used) > 1 and not (prev is None and not has_court):
            kn = np.ones((3, 3))
            m = ndi.binary_closing(ndi.binary_opening(np.pad(m, 4, mode="edge"), kn, iterations=2), kn, iterations=2)[4:-4, 4:-4]
        if prev is None and not has_court:
            region = poly
        else:
            gs = [shapely.geometry.shape(s) for s, val in features.shapes(m.astype(np.uint8), m, transform=tr) if val]
            if not gs:
                continue
            g = shapely.union_all(gs).simplify(0.62)
            g = shapely.transform(g, lambda a: a @ R + cen)
            region = shapely.intersection(g.buffer(0), poly if prev is None else prev[0])
        ps = [p for p in getattr(region, "geoms", [region]) if p.geom_type == "Polygon" and p.area > 6]
        if not ps:
            continue
        reg = shapely.union_all(ps)
        parts.append((ps, None if prev is None else prev[1], float(vals[q])))
        prev = (reg, float(vals[q]))
    if parts:
        out["parts"] = parts
        out["top"] = parts[-1][2]
    return out


# ------------------------------------------------------------------- merge --
def one_poly(g):
    if g.geom_type == "MultiPolygon":
        g = max(g.geoms, key=lambda p: p.area)
    if g.geom_type != "Polygon":
        return None
    return g


def tidy(p):
    """Drop tiny jogs and near-collinear points; keep corners."""
    q = p.simplify(0.22)
    if q.is_empty or not q.is_valid or q.geom_type != "Polygon" or q.area < 3:
        q = p.buffer(0)
        q = one_poly(q) if not q.is_empty else None
    if q is None:
        return None
    holes = [h for h in q.interiors if shapely.Polygon(h).area > 6]
    return shapely.orient_polygons(shapely.Polygon(q.exterior, holes))


def main():
    t0 = time.time()
    region = content_polygon()
    shapely.prepare(region)
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    city = json.loads((RAW / "footprints" / "chicago_footprints.geojson").read_text())["features"]
    cid = {}
    for f in city:
        cid[str(f["properties"]["bldg_id"]).split(".")[0]] = f
    B = []
    parts_osm = []
    skip, elsewhere, others = Counter(), set(), []  # city ids and outlines of what stands in the skyline or past the edge of the map
    for wid, g, t in osm["areas"]:
        if "building:part" in t and "building" not in t:
            parts_osm.append((one_poly(g), t))
            continue
        b = t.get("building")
        city_id = str(t.get("chicago:building_id", "")).split(";")[0]
        if wid in HAND:
            elsewhere.add(city_id)
            continue
        if b in (None, "no", "bridge", "construction") or t.get("location") == "underground":
            skip[str(b)] += b is not None
            continue
        p = one_poly(g)
        if p is None or p.area < 6:
            continue
        if not region.intersects(p):
            elsewhere.add(city_id)
            others.append(p)
            continue
        p = tidy(p)
        if p is None:
            continue
        B.append(dict(src="osm", id=wid, poly=p, tags=t, cid=city_id))
    n_osm = len(B)
    have = {b["cid"] for b in B if b["cid"]} | elsewhere
    tree = shapely.STRtree([b["poly"] for b in B] + others)
    joined = 0
    for b in B:
        f = cid.get(b["cid"])
        b["city"] = f["properties"] if f else None
        joined += f is not None
    # City footprints that OSM does not have at all.
    extra = 0
    cp = []
    for k, f in cid.items():
        if k in have or f["properties"].get("bldg_statu") != "ACTIVE" or f["properties"].get("demolished"):
            continue
        ring = f["geometry"]["coordinates"][0]
        a = np.array(ring[0])
        x, y = ll_to_local(a[:, 0], a[:, 1])
        p = shapely.Polygon(np.stack([x, y], 1))
        if not p.is_valid:
            p = one_poly(p.buffer(0))
        if p is None or p.area < 14 or not region.intersects(p):
            continue
        cp.append((p, f["properties"], k))
    log("osm", n_osm, "joined to city records", joined, "city-only candidates", len(cp))
    init()
    vac = [g for _w, g, t in osm["areas"] if t.get("landuse") in ("construction", "brownfield", "greenfield") or t.get("amenity") == "parking" and "building" not in t]
    vtree = shapely.STRtree(vac)
    for p, prop, k in cp:
        ov = sum(p.intersection(tree.geometries[i]).area for i in tree.query(p))
        if ov > 0.12 * p.area:
            continue
        c = p.representative_point()
        if len(vtree.query(c, predicate="intersects")):
            continue
        q = tidy(p)
        if q is None:
            continue
        w = work((0, q, None))
        if w.get("cov", 0) > 0.55 and w.get("h50", 0) - w["gmed"] > 2.2:
            B.append(dict(src="city", id="c" + k, poly=q, tags={}, cid=k, city=prop))
            extra += 1
    log("city-only buildings confirmed by LiDAR and added", extra, f"{time.time()-t0:.0f}s")
    # Two OSM outlines on top of each other: keep the larger.
    geo = [b["poly"] for b in B]
    tree = shapely.STRtree(geo)
    drop = set()
    a, b_ = tree.query(geo, predicate="intersects")
    m = a < b_
    for i, j in zip(a[m], b_[m]):
        s = geo[i].intersection(geo[j]).area
        if s > 0.6 * min(geo[i].area, geo[j].area):
            drop.add(i if geo[i].area < geo[j].area else j)
    B = [b for i, b in enumerate(B) if i not in drop]
    log("overlapping duplicates dropped", len(drop))
    jobs = [(i, b["poly"], None) for i, b in enumerate(B)]
    with mp.get_context("spawn").Pool(4, initializer=init) as pool:
        for r in pool.imap_unordered(work, jobs, chunksize=200):
            B[r["k"]]["lidar"] = r
    log("roofs measured", f"{time.time()-t0:.0f}s")
    # ---------------------------------------------------------- final heights
    ptree = shapely.STRtree([p for p, _ in parts_osm])
    st = Counter()
    for b in B:
        L, t, c = b["lidar"], b["tags"], b["city"] or {}
        lev = num(t.get("building:levels")) or (num(c.get("stories")) if num(c.get("stories"), 0) > 0 else None)
        b["levels"] = lev
        b["year"] = int(num(c.get("year_built"), 0) or num(t.get("start_date"), 0) or 0)
        gm = L["gmed"]
        tag_h = num(t.get("height"))
        area = b["poly"].area
        h = None
        if "roof" in L:
            f = L["roof"]
            h = f["top"] - gm
        elif "top" in L:
            h = L["top"] - gm
        # Rebuilt since 2017: no city id, and OSM says it is far taller.
        want = tag_h or (lev * 3.2 + 1.0 if lev else None)
        new = not b["cid"] and want is not None and (h is None or h < 0.62 * want) and want > 8
        if h is None or h < 1.8 or new:
            if want:
                h, b["hsrc"] = want, "osm-height" if tag_h else "levels"
            else:
                kind = t.get("building", "yes")
                h = 3.6 if area < 75 or kind in ("garage", "garages", "shed", "carport") else 4.5 if kind in ("roof", "service") else 8.5
                b["hsrc"] = "default"
            b["bare2017"] = L.get("gcov", 0) > 0.5 and L.get("cov", 0) < 0.1
            b["parts"] = [([b["poly"]], None, gm + h)]
            sub = [i for i in ptree.query(b["poly"], predicate="intersects") if parts_osm[i][0].intersection(b["poly"]).area > 0.7 * parts_osm[i][0].area]
            if new and sub:
                ps = []
                for i in sorted(sub, key=lambda i: num(parts_osm[i][1].get("height"), 0) or (num(parts_osm[i][1].get("building:levels"), 0) or 0) * 3.2):
                    pt = parts_osm[i][1]
                    ph = num(pt.get("height")) or (num(pt.get("building:levels"), 0) or 0) * 3.2 + 1
                    q = tidy(parts_osm[i][0])
                    if q is not None and ph > 3:
                        ps.append(([q], None, gm + ph))
                if ps:
                    b["parts"] = ps
                    h = ps[-1][2] - gm
            b["roof"] = None
        else:
            b["hsrc"] = "lidar"
            b["roof"] = L.get("roof")
            b["parts"] = L.get("parts") or [([b["poly"]], None, gm + h)]
        b["h"], b["base"], b["gmed"], b["th"] = float(h), L["base"], gm, L["th"]
        st[b["hsrc"]] += 1
        st["roof " + (b["roof"]["kind"] if b["roof"] else "flat")] += 1
        st["multi-level"] += len(b["parts"]) > 1
    st["bare ground in 2017"] = sum(bool(b.get("bare2017")) for b in B)
    log("height source / roofs", dict(st))
    hs = np.array([b["h"] for b in B])
    log("height pct", np.percentile(hs, [1, 5, 25, 50, 75, 95, 99, 100]).round(1))
    ck = [(b["h"], b["levels"]) for b in B if b["hsrc"] == "lidar" and b["levels"] and b["levels"] >= 1]
    ra = np.array([h / l for h, l in ck])
    log("lidar height per storey: median", np.median(ra).round(2), "p10/p90", np.percentile(ra, [10, 90]).round(2), "n", len(ra))
    for b in sorted(B, key=lambda b: -b["h"])[:16]:
        c = b["poly"].centroid
        log(f"  {b['h']:6.1f} m {b['hsrc']:10s} lv {b['levels']} parts {len(b['parts'])} yr {b['year']} ({c.x:.0f},{c.y:.0f}) {b['tags'].get('name') or (b['city'] or {}).get('bldg_name1')} {b['tags'].get('addr:housenumber','')} {b['tags'].get('addr:street','')}")
    for b in B:
        b["custom"] = b["id"] in CUSTOM
    (WORK / "buildings.pkl").write_bytes(pickle.dumps(B, protocol=5))
    (WORK / "buildings_simple.pkl").write_bytes(pickle.dumps([footprint(b) for b in B if not b["custom"] and not is_canopy(b)], protocol=5))
    log("buildings", len(B), f"{time.time()-t0:.0f}s")


if __name__ == "__main__":
    main()
