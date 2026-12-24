"""Where the hundreds of the address grid lie, from all mapped house numbers. Prints the tables of src/game/grid.ts.

A linear formula (`addr` in names.json) is a few houses off nearly everywhere: blocks are not equally long, and in a block of a hundred
the numbers only go up to about 60. This finds the start of each block and how numbers run through a block.
"""
import json
import pickle
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from common import OUT, WORK, log

osm, addr = pickle.loads((WORK / "osm.pkl").read_bytes()), json.loads((OUT / "names.json").read_text())["addr"]
houses = []
for e in [*osm["nodes"], *osm["areas"]]:
    t = next(q for q in e if isinstance(q, dict))
    h, s = t.get("addr:housenumber", ""), t.get("addr:street", "")
    if not re.fullmatch(r"\d+", h) or s.split(" ")[0] not in ("North", "West", "East"):
        continue
    g = next((q for q in e if hasattr(q, "geom_type")), None)
    x, y = (e[1], e[2]) if g is None else (lambda c: (c.x, c.y))(g.representative_point())
    houses.append((s[0], int(h), x, -y))

AT = np.array([0, 15, 30, 45, 60, 70.0])
for ax, sides, lo, hi in (("W", "WE", -100, 2600), ("N", "N", 800, 4300)):
    a = addr[ax]
    q = np.array([(-h if s == "E" else h, a[0] + a[1] * x + a[2] * z) for s, h, x, z in houses if s in sides])
    q = q[(np.abs(q[:, 0] - q[:, 1]) < 90) & (np.abs(q[:, 0]) % 100 <= 70) & (q[:, 0] >= lo) & (q[:, 0] < hi + 100)]
    n, u = q.T
    sg = np.where(n < 0, -1, 1)
    b, h, ks = (np.abs(n) // 100 * sg).astype(int), np.abs(n) % 100, np.arange(lo // 100 - 1, hi // 100 + 2)
    i, j = b - ks[0], b + sg - ks[0]
    S, c = ks * 100.0, np.array([0.05, 0.27, 0.5, 0.73, 0.93, 1.0])
    for _ in range(25):  # block starts and the run through a block in turn, far-off numbers count little
        w = np.interp(h, AT, c)
        r = S[i] * (1 - w) + S[j] * w - u
        W, M, y = 1 / np.maximum(3, np.abs(r)), np.eye(len(ks)) * 0.05, 0.05 * (ks * 100.0 + 2)
        for p, v in ((i, 1 - w), (j, w)):
            np.add.at(M, (p, i), W * v * (1 - w)); np.add.at(M, (p, j), W * v * w); np.add.at(y, p, W * v * u)
        S = np.linalg.solve(M, y)
        f = (u - S[i]) / (S[j] - S[i])
        c = np.array([np.median(f[np.abs(h - k) <= 3]) if (np.abs(h - k) <= 3).sum() > 50 else v for k, v in zip(AT, c)])
    log(ax, len(n), "houses, off by", np.percentile(np.abs(r), [50, 80, 95]).round(1), "units for 50, 80 and 95 of 100; block", dict(zip(AT.astype(int).tolist(), c.round(3).tolist())))
    log(" from", int(ks[1] * 100), "on:", (S[1:-1] - ks[1:-1] * 100).round().astype(int).tolist())
