"""Collect drivable ways and measure curb-to-curb widths from the LiDAR.

For each street the ground returns are averaged along the street at fixed
offsets from the centreline. A curb shows as a gutter dip followed by a
10-20 cm step. Result: data/work/roads.pkl with left/right curb offsets.
"""
import json
import pickle
import re
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import warnings

import numpy as np
import shapely
from common import WORK, log

warnings.filterwarnings("ignore", category=RuntimeWarning)

MAIN = {
    # class: (default half width m, search min, search max)
    "motorway": (7.5, 4.5, 14.0), "motorway_link": (3.6, 2.5, 7.0), "trunk": (6.5, 4.0, 13.0),
    "primary": (8.5, 4.5, 13.0), "primary_link": (4.0, 2.5, 8.0),
    "secondary": (6.6, 4.0, 12.5), "secondary_link": (4.0, 2.5, 8.0),
    "tertiary": (6.0, 3.6, 10.0), "residential": (5.0, 3.0, 8.5),
    "unclassified": (5.0, 3.0, 9.5), "living_street": (3.5, 2.2, 7.0), "busway": (3.6, 2.5, 7.0),
}
SERVICE_HALF = {"alley": 2.35, "driveway": 1.5, "parking_aisle": 3.0, "drive-through": 1.7}


def num(s, default=None):
    m = re.match(r"\s*(\d+(\.\d+)?)", str(s or ""))
    return float(m.group(1)) if m else default


def main():
    ras = WORK / "ras"
    g = json.loads((ras / "grid.json").read_text())
    gs, gc = (np.load(ras / f"{k}.npy", mmap_mode="r") for k in ("gsum", "gcnt"))
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    off = np.arange(0.25, 14.6, 0.25)
    roads = []
    for wid, geom, refs, t, _closed in osm["lines"]:
        hw = t.get("highway")
        if hw == "construction":
            hw = t.get("construction") if t.get("construction") in MAIN else None
        if hw not in MAIN and hw != "service":
            continue
        if t.get("area") == "yes" or t.get("tunnel") == "yes":
            continue
        r = dict(id=wid, geom=geom, refs=refs, hw=hw, name=t.get("name"), lanes=num(t.get("lanes")),
                 oneway=t.get("oneway") in ("yes", "-1", "reversible"), service=t.get("service"),
                 bridge=t.get("bridge") not in (None, "no"), layer=int(num(t.get("layer"), 0) or 0),
                 passage=t.get("tunnel") == "building_passage", tags=t, L=None, R=None)
        roads.append(r)
        if hw == "service" or r["bridge"] or geom.length < 24:
            continue
        end = min(9.0, geom.length * 0.2)
        s = np.arange(end, geom.length - end, 0.8)
        if len(s) < 12:
            continue
        p = shapely.get_coordinates(shapely.line_interpolate_point(geom, s))
        q = shapely.get_coordinates(shapely.line_interpolate_point(geom, np.minimum(s + 0.4, geom.length)))
        v = q - p
        n = np.linalg.norm(v, axis=1)
        ok = n > 1e-6
        p, v = p[ok], v[ok] / n[ok][:, None]
        nrm = np.stack([-v[:, 1], v[:, 0]], 1)

        def prof(sign):
            X = p[:, None, :] + sign * nrm[:, None, :] * off[None, :, None]
            c = np.clip(((X[..., 0] - g["x0"]) / g["res"]).astype(int), 0, g["w"] - 1)
            rr = np.clip(((g["y1"] - X[..., 1]) / g["res"]).astype(int), 0, g["h"] - 1)
            k = gc[rr, c].astype(float)
            z = np.where(k > 0, gs[rr, c] / np.maximum(k, 1), np.nan)
            return z

        zl, zr = prof(1), prof(-1)
        base = np.nanmedian(np.concatenate([zl[:, :6], zr[:, :6]], 1), axis=1)[:, None]
        _d, lo, hi = MAIN[hw]
        for side, z in (("L", zl), ("R", zr)):
            m = np.nanmedian(z - base, axis=0)
            best, bs = None, 0.055
            for i, d in enumerate(off):
                if d < lo or d > hi:
                    continue
                inn, out = m[max(0, i - 4): i], m[i + 1: i + 5]
                if len(out) < 3 or np.isnan(inn).all() or np.isnan(out).all():
                    continue
                st = np.nanmean(out) - np.nanmean(inn)
                if st > bs + 0.004:
                    best, bs = d, st
            if best is not None and bs < 0.45:
                r[side] = float(best)
                r[side + "s"] = float(bs)
    main_roads = [r for r in roads if r["hw"] in MAIN]
    det = [r for r in main_roads if r["L"] and r["R"]]
    log("roads", len(roads), "main", len(main_roads), "both curbs measured", len(det))
    # Smooth along each named street: weighted median of nearby pieces.
    by = defaultdict(list)
    for r in main_roads:
        by[(r["name"], r["hw"], r["oneway"])].append(r)
    stats = defaultdict(list)
    for r in main_roads:
        if r["L"] and r["R"]:
            stats[(r["hw"], r["oneway"])].append((r["L"] + r["R"]) / 2)
    med = {k: float(np.median(v)) for k, v in stats.items() if len(v) >= 8}
    for k, v in sorted(stats.items()):
        log(f"{k[0]:15s} oneway={k[1]!s:5s} n={len(v):4d} curb-to-curb median {2*np.median(v):5.1f} m  p10 {2*np.percentile(v,10):5.1f} p90 {2*np.percentile(v,90):5.1f}")
    for key, rs in by.items():
        d = med.get((key[1], key[2]), MAIN[key[1]][0])
        cen = np.array([shapely.get_coordinates(r["geom"].centroid)[0] for r in rs])
        out = []
        for i, r in enumerate(rs):
            dist = np.linalg.norm(cen - cen[i], axis=1)
            w = np.array([q["geom"].length for q in rs]) * np.exp(-dist / 180)
            w[i] *= 2.0
            res = []
            for side in "LR":
                have = np.array([q[side] is not None for q in rs])
                vals = np.array([q[side] or 0 for q in rs])
                if key[0] is None:
                    have &= np.arange(len(rs)) == i
                ww = np.where(have, w, 0)
                if ww.sum() < 12:
                    res.append(d)
                    continue
                o = np.argsort(vals)
                cs = np.cumsum(ww[o])
                res.append(float(vals[o][np.searchsorted(cs, cs[-1] / 2)]))
            out.append(res)
        for r, (a, b) in zip(rs, out):
            lim = MAIN[r["hw"]][0] * 1.7
            r["wl"], r["wr"] = min(a, lim), min(b, lim)
            r["measured"] = r["L"] is not None and r["R"] is not None
    for r in roads:
        if r["hw"] == "service":
            h = SERVICE_HALF.get(r["service"], 2.4)
            r["wl"] = r["wr"] = h
            r["measured"] = False
    (WORK / "roads.pkl").write_bytes(pickle.dumps(roads, protocol=5))
    # Boundary streets
    def fit(names, axis, lo, hi):
        c = np.vstack([shapely.get_coordinates(shapely.segmentize(r["geom"], 10)) for r in main_roads if r["name"] in names])
        c = c[(c[:, axis] > lo) & (c[:, axis] < hi)]
        a, b = np.polyfit(c[:, axis], c[:, 1 - axis], 1)
        return a, b, float(np.abs(np.polyval((a, b), c[:, axis]) - c[:, 1 - axis]).max())
    log("Western x=f(y)", fit({"North Western Avenue"}, 1, -2400, 2300))
    log("Belmont y=f(x)", fit({"West Belmont Avenue"}, 0, -3200, 700))
    log("Augusta y=f(x)", fit({"West Augusta Boulevard"}, 0, -3200, -300))
    log("Oak y=f(x)", fit({"West Oak Street", "East Oak Street"}, 0, 300, 2140))


if __name__ == "__main__":
    main()
