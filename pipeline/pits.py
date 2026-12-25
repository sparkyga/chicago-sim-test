"""Buildings that stand too deep. The ground of the map was measured in April 2017. Where a building pit was open that day the
house stands on the floor of the pit, and its shop windows are half under the ground. The survey of 2022 has the ground there as it is now.

Only houses of 2016 and later, whose lot the survey of 2017 shows as a pit, and the few of ALSO, looked at one by one: many old
houses of West Town do stand a metre below the street, and the survey of 2022 draws a flat plane over such narrow yards.

    python -I pipeline/pits.py      adds to pipeline/pits.json what it finds in public/data; renew.py uses the file

pits.json: at (a point in the outline: x east, z south), ground (metres above the lake), cells (height grid of 2 m: column, row, cm)."""
import json
import sys
from pathlib import Path

import numpy as np
import shapely

sys.path.insert(0, str(Path(__file__).resolve().parent))
import today

FILE = Path(__file__).resolve().parent / "pits.json"
ALSO = [(47, -573), (-396, -2819), (-402, -2829), (303, 337)]  # in or beside a pit of 2017, year unknown or old
X0, Y1, STEP = -3584.0, 4352.0, 2.0


def main():
    man, bl = today.chunks()
    B, S = today.houses(man, bl), today.Survey()
    H = np.full((34 * 128 + 1, 28 * 128 + 1), np.nan)
    for (i, j), a in bl.items():
        h = a("hgt")
        if len(h):
            H[j * 128: j * 128 + 129, i * 128: i * 128 + 129] = h.reshape(129, 129) * 0.01
    solid = [b for b in B if b["style"] not in (0, 15) and not b["flag"] & 4 and b["poly"].area >= 40]
    all_ = shapely.STRtree([b["poly"] for b in B])
    old = json.loads(FILE.read_text()) if FILE.exists() else []
    have = shapely.MultiPoint([(r["at"][0], -r["at"][1]) for r in old]) if old else shapely.Point()
    out = []
    for b in solid:
        p = b["poly"] if b["poly"].geom_type == "Polygon" else b["poly"].convex_hull
        also = any(p.distance(shapely.Point(x, -z)) < 1 for x, z in ALSO)
        if not (also or b["year"] >= 2016) or p.intersects(have):
            continue
        c = shapely.get_coordinates(shapely.segmentize(p.buffer(2.2).exterior, 1.5))
        r = S.at("g22", c[:, 0], c[:, 1])
        r = r[np.isfinite(r)]
        x, y = S.cells(p, step=1.0)
        q = S.at("g22", x, y)
        q = q[np.isfinite(q)]
        if len(r) < 6 or len(q) < 6:
            continue
        low, g = np.percentile(r, 20), float(min(np.median(r), np.median(q)))
        col, row = np.round((x - X0) / STEP).astype(int), np.round((Y1 - y) / STEP).astype(int)
        if low - b["g"] < 0.4 or g - b["g"] < 0.7 or g - np.nanmedian(H[row, col]) < 0.6:
            continue
        # The pit around the house, but not the yard of a neighbour that stands low.
        far = 4 + 0.5 * p.area ** 0.5
        u0, v0, u1, v1 = p.buffer(far).bounds
        C, R = np.meshgrid(np.arange(int((u0 - X0) / STEP), int((u1 - X0) / STEP) + 2), np.arange(int((Y1 - v1) / STEP), int((Y1 - v0) / STEP) + 2))
        C, R = C.ravel(), R.ravel()
        X, Y = X0 + C * STEP, Y1 - R * STEP
        now = S.at("g22", X, Y)
        now = np.where(shapely.contains_xy(p, X, Y), g, now)
        m = shapely.contains_xy(p.buffer(far), X, Y) & (now - H[R, C] > 0.3)
        for k in all_.query(p.buffer(far + 2), predicate="intersects"):
            if B[k] is not b and B[k]["g"] < g - 0.4:
                m &= ~shapely.contains_xy(B[k]["poly"].buffer(1.5), X, Y)
        at = p.representative_point()
        out.append({"at": [round(at.x, 1), round(-at.y, 1)], "ground": round(g, 2), "cells": [[int(c), int(r), int(round(h * 100))] for c, r, h in zip(C[m], R[m], now[m])]})
        print(out[-1]["at"], f"area {p.area:.0f} year {b['year']} from {b['g']:.2f} to {g:.2f}, {int(m.sum())} heights")
    FILE.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in old + out) + "\n]\n")
    print("new", len(out), "in the file", len(old) + len(out))


if __name__ == "__main__":
    main()
