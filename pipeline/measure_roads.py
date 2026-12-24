"""Collect drivable ways and measure curb-to-curb widths from the LiDAR.

For each street the ground returns are averaged along the street at fixed
offsets from the centreline. A curb shows as a gutter dip followed by a
10-20 cm step. Then the widths are made to agree along each street: a change
has to be supported by some length of street, and none reaches a mapped
sidewalk. Result: data/work/roads.pkl with left/right curb offsets.

usage: measure_roads.py            all of it
       measure_roads.py --smooth   only make the widths agree, with the measurements there are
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
from scipy import sparse
from scipy.optimize import linprog

warnings.filterwarnings("ignore", category=RuntimeWarning)

MAIN = {
    # class: (default half width m, search min, search max)
    "motorway": (7.5, 4.5, 14.0), "motorway_link": (3.6, 2.5, 7.0), "trunk": (6.5, 4.0, 13.0),
    "primary": (8.5, 4.5, 13.0), "primary_link": (4.0, 2.5, 8.0),
    "secondary": (6.6, 4.0, 12.5), "secondary_link": (4.0, 2.5, 8.0),
    "tertiary": (6.0, 3.6, 10.0), "residential": (5.0, 3.0, 8.5),
    "unclassified": (5.0, 3.0, 9.5), "living_street": (3.5, 2.2, 7.0), "busway": (3.6, 2.5, 7.0),
}
TO_WALK = {"primary": 1.9, "secondary": 2.2, "tertiary": 2.6, "residential": 3.0}  # usual distance from the curb to the middle of the sidewalk
SERVICE_HALF = {"alley": 2.35, "driveway": 1.5, "parking_aisle": 3.0, "drive-through": 1.7}


def num(s, default=None):
    m = re.match(r"\s*(\d+(\.\d+)?)", str(s or ""))
    return float(m.group(1)) if m else default


def sidewalks(main_roads, osm):
    """Distance from each centreline to the mapped sidewalk on each side."""
    lines = [g for _w, g, _refs, t, _c in osm["lines"] if t.get("footway") == "sidewalk" and t.get("highway") in ("footway", "path", "pedestrian", "cycleway") and t.get("tunnel") in (None, "no") and t.get("bridge") in (None, "no")]
    tree = shapely.STRtree(lines)
    for r in main_roads:
        r["sl"] = r["sr"] = None
        g = r["geom"]
        if r["bridge"] or g.length < 15 or r["hw"].startswith("motorway"):
            continue
        s = np.arange(6, g.length - 5, 9.0)
        if not len(s):
            continue
        p = shapely.get_coordinates(shapely.line_interpolate_point(g, s))
        q = shapely.get_coordinates(shapely.line_interpolate_point(g, np.minimum(s + 0.5, g.length)))
        v = q - p
        v /= np.maximum(np.linalg.norm(v, axis=1), 1e-6)[:, None]
        n = np.stack([-v[:, 1], v[:, 0]], 1)
        for key, sg in (("sl", 1), ("sr", -1)):
            rays = shapely.linestrings(np.stack([p, p + sg * n * 22], 1))
            a, b = tree.query(rays, predicate="intersects")
            if len(a) < 2:
                continue
            x = shapely.distance(shapely.points(p[a]), shapely.intersection(rays[a], np.array(lines, object)[b]))
            d = np.full(len(rays), np.inf)
            np.minimum.at(d, a, x)
            d = d[np.isfinite(d)]
            if len(d) >= max(2, 0.3 * len(rays)):
                r[key] = float(np.median(d))


def agree(roads, osm):
    """One width for each piece of road: as measured, but a street changes its width only where some length of it says so,
    and the curb stays clear of the sidewalk on the map. `wl` and `wr` hold for the piece, `w0` and `w1` at its two ends, where it
    meets the next piece halfway."""
    main_roads = [r for r in roads if r["hw"] in MAIN]
    sidewalks(main_roads, osm)
    log("roads", len(roads), "main", len(main_roads), "both curbs measured", sum(1 for r in main_roads if r["L"] and r["R"]))
    stats = defaultdict(list)
    for r in main_roads:
        if r["L"] and r["R"]:
            stats[(r["hw"], r["oneway"])].append((r["L"] + r["R"]) / 2)
    med = {k: float(np.median(v)) for k, v in stats.items() if len(v) >= 8}
    for k, v in sorted(stats.items()):
        log(f"{k[0]:15s} oneway={k[1]!s:5s} n={len(v):4d} curb-to-curb median {2*np.median(v):5.1f} m  p10 {2*np.percentile(v,10):5.1f} p90 {2*np.percentile(v,90):5.1f}")
    # Pairs of ends where a street goes on.
    ends, deg = defaultdict(list), defaultdict(int)
    for i, r in enumerate(main_roads):
        c = shapely.get_coordinates(r["geom"])
        for e, k in ((0, 0), (1, -1)):
            q = shapely.get_coordinates(r["geom"].interpolate(min(12, r["geom"].length) if e == 0 else max(0, r["geom"].length - 12)))[0] - c[k]
            ends[r["refs"][k]].append((i, e, q / max(np.hypot(*q), 1e-6)))
        for k, n in enumerate(r["refs"]):
            deg[n] += 1 if k in (0, len(r["refs"]) - 1) else 2
    pairs = []
    for n, a in ends.items():
        used = set()
        for c, i, e, j, f in sorted((float(u @ v), i, e, j, f) for x, (i, e, u) in enumerate(a) for j, f, v in a[x + 1:]):
            r, o = main_roads[i], main_roads[j]
            fast = [q["hw"].startswith(("motorway", "trunk")) for q in (r, o)]
            if c < -0.9 and i != j and not {(i, e), (j, f)} & used and r["name"] == o["name"] and fast[0] == fast[1]:
                used |= {(i, e), (j, f)}
                pairs.append((i, e, j, f, deg[n] == 2))
    # The least total change: to the measurements, by their length and clarity, and from piece to piece.
    N = len(main_roads)
    lo, hi, rows, cols, vals, rhs, cost = np.zeros(2 * N), np.zeros(2 * N), [], [], [], [], [np.zeros(2 * N)]
    extra = 2 * N

    def gap(terms, b, w):
        """A cost of w for every metre by which a sum of terms differs from b."""
        nonlocal extra
        for sg in (1, -1):
            k = len(rhs)
            for q, v in terms:
                rows.append(k), cols.append(q), vals.append(sg * v)
            rows.append(k), cols.append(extra), vals.append(-1.0)
            rhs.append(sg * b)
        cost.append(np.array([w]))
        extra += 1

    for i, r in enumerate(main_roads):
        d, low, _hi = MAIN[r["hw"]]
        d, most, l, fast = med.get((r["hw"], r["oneway"]), d), MAIN[r["hw"]][0] * 1.7, r["geom"].length, r["hw"].startswith(("motorway", "trunk"))
        for k, side, walk in ((0, "L", "sl"), (1, "R", "sr")):
            top = most if r[walk] is None else max(low, min(most, r[walk] - 1.2))
            lo[2 * i + k], hi[2 * i + k] = min(low, top), top
            m, sure = r[side], np.clip(((r.get(side + "s") or 0) - 0.05) / 0.07, 0.3, 1)
            if m and m > top + 0.6:
                m = None  # something behind the sidewalk
            if m:
                gap([(2 * i + k, 1.0)], min(m, top), l * sure * (0.5 if fast else 1))
            if fast:  # lanes and shoulders, or curbs right beside the lanes where the limit is that of a city street
                n, slow = r["lanes"] or (1 if r["hw"] == "motorway_link" else 3), (num(r["tags"].get("maxspeed"), 45 if "Lake Shore" in (r["name"] or "") else 55)) <= 45
                gap([(2 * i + k, 1.0)], min(top, n * 1.68 + 0.5 if slow else n * 1.83 + ((1.0, 1.5) if r["hw"] == "motorway_link" else (1.2, 2.4))[k]), 0.4 * l)
            elif not m:  # as far from the sidewalk as usual, if that is the one on this side
                w = d if r[walk] is None else r[walk] - TO_WALK.get(r["hw"], 2.4)
                gap([(2 * i + k, 1.0)], min(w if w < 1.35 * d else d, top), 0.08 * l)
    for i, e, j, f, mid in pairs:
        for k in (0, 1):  # left of the one is left of the other if they run the same way
            gap([(2 * i + k, 1.0), (2 * j + (k if e != f else 1 - k), -1.0)], 0.0, 45.0 if mid else 22.0)
    A = sparse.csr_matrix((vals, (rows, cols)), shape=(len(rhs), extra))
    got = linprog(np.concatenate(cost), A_ub=A, b_ub=rhs, bounds=np.column_stack([np.concatenate([lo, np.zeros(extra - 2 * N)]), np.concatenate([hi, np.full(extra - 2 * N, np.inf)])]), method="highs-ds")
    x = np.round(got.x[: 2 * N], 2)
    for i, r in enumerate(main_roads):
        r["wl"], r["wr"] = float(x[2 * i]), float(x[2 * i + 1])
        r["w0"] = r["w1"] = (r["wl"], r["wr"])
        r["measured"] = r["L"] is not None and r["R"] is not None
    jumps = [0, 0]
    for i, e, j, f, mid in pairs:
        r, o = main_roads[i], main_roads[j]
        a, b = (r["wl"], r["wr"]), (o["wl"], o["wr"]) if e != f else (o["wr"], o["wl"])
        jumps[mid] += max(abs(a[0] - b[0]), abs(a[1] - b[1])) > 0.6
        if mid:
            m = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            r[f"w{e}"], o[f"w{f}"] = m, m if e != f else m[::-1]
    for r in roads:
        if r["hw"] == "service":
            h = SERVICE_HALF.get(r["service"], 2.4)
            r["wl"] = r["wr"] = h
            r["w0"] = r["w1"] = (h, h)
            r["measured"] = False
    log("streets that go on", len(pairs), "with a change of width over 0.6 m: in the block", jumps[1], "at a junction", jumps[0])


def main():
    if "--smooth" in sys.argv:
        roads = pickle.loads((WORK / "roads.pkl").read_bytes())
        agree(roads, pickle.loads((WORK / "osm.pkl").read_bytes()))
        (WORK / "roads.pkl").write_bytes(pickle.dumps(roads, protocol=5))
        return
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
    agree(roads, osm)
    (WORK / "roads.pkl").write_bytes(pickle.dumps(roads, protocol=5))
    main_roads = [r for r in roads if r["hw"] in MAIN]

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
