"""Crossings of bicycles do not lie over those on foot, in the finished tiles and in street.bin. Run it after build_shards.py; a second run changes nothing.

Where a way for bicycles crosses a street beside or through a crosswalk, both had white bars there, two sets at different angles over each other, with green ones on top. The crosswalk keeps its
bars, whole and in their own rhythm; the white and the green ones of the bicycles end where it begins.

How the bars of a crosswalk lie is read off the part of it that no bicycle crosses: where the first one is, how far apart they are, how they slant.

  .venv/bin/python pipeline/build_stripes.py [--find] [--count]      five seconds; --find makes stripes.json anew (one minute, needs data/work/osm.pkl, and the tiles as build_ground.py leaves them)"""
from __future__ import annotations

import json
import math
import pickle
import sys
from multiprocessing import Pool
from pathlib import Path

import build_walks as W
import classes as K
import numpy as np
import shapely
from binfmt import pack
from build_walks import DATA, S, X0, Z0, man, read
from build_wider import curbs

LIST, HALF, BAR, LONG, GREEN = Path(__file__).parent / "stripes.json", 1.45, 0.28, 1.4, 20  # half a crosswalk, half a bar across and along, the number of a green bar in street.bin
marks = lambda t: t.get("crossing:markings") or ("zebra" if t.get("crossing") in ("uncontrolled", "marked", "traffic_signals") else "no")  # noqa: E731


def white(box):
    """The white paint of the map inside a box."""
    out = []
    for i in range(int((box[0] - X0) // S), int((box[2] - X0) // S) + 1):
        for j in range(int((box[1] - Z0) // S), int((box[3] - Z0) // S) + 1):
            f = DATA / "c" / f"{i}_{j}.bin"
            if f.exists():
                _m, a = read(f)
                t = a["gi"].reshape(-1, 3)
                g = shapely.polygons(a["gxy"].reshape(-1, 2)[t[a["gk"][t[:, 0]] == K.PAINT_WHITE]] / 65535 * S + [X0 + i * S, Z0 + j * S])
                out.append(g[shapely.intersects(g, shapely.box(*box))])
    return shapely.union_all(np.concatenate(out), grid_size=0.01) if out else shapely.Polygon()


def fit(job):
    """The bars of one crosswalk, or nothing where they cannot be read."""
    line, over = job
    c = shapely.get_coordinates(line)
    a, b = c[0], c[-1]
    w = float(np.hypot(*(b - a)))
    d = (b - a) / w
    n = np.array([-d[1], d[0]])
    box = line.buffer(HALF, cap_style="flat")
    paint = white(box.buffer(1).bounds)
    u, v = np.meshgrid(np.arange(0.05, w, 0.1), np.arange(-1.15, 1.2, 0.23))
    u, v = u.ravel(), v.ravel()
    p = a + u[:, None] * d + v[:, None] * n
    free = ~shapely.contains_xy(shapely.union_all(over).buffer(0.1), *p.T)
    p, u, v = p[free], u[free], v[free]
    if len(u) < 200:
        return None
    on = shapely.contains_xy(paint, *p.T)
    if on.mean() < 0.08:
        return None
    best = (0, 0, 0, 0)
    for lean in np.arange(-0.8, 0.81, 0.1):
        q = u - v * lean
        for step in np.arange(1.1, 1.42, 0.02):
            h = np.exp(2j * math.pi * q / step)
            at = float(np.angle(h[on].mean())) / 2 / math.pi * step  # where the bars lie in their rhythm
            hit = np.abs((q - at + step / 2) % step - step / 2) < BAR
            lo, hi = q[on & hit].min(initial=99), q[on & hit].max(initial=-99)
            hit &= (q > lo - 0.1) & (q < hi + 0.1)
            s = (hit & on).sum() / max(1, (hit | on).sum())
            if s > best[0]:
                best = (s, lean, step, at)
    s, lean, step, at = best
    if s < 0.6:
        return None
    e = n + d * lean
    bars = [shapely.Polygon([o - e * LONG - d * BAR, o + e * LONG - d * BAR, o + e * LONG + d * BAR, o - e * LONG + d * BAR]) for o in (a + d * (at + step * i) for i in range(-1, int(w / step) + 2))]
    for o in list(bars):  # nothing new on the sidewalk or where the crosswalk ends
        if not box.buffer(0.35).contains(o.centroid):
            bars.remove(o)
    return round(s, 2), bars


def find():
    with open(Path(__file__).resolve().parent.parent / "data" / "work" / "osm.pkl", "rb") as f:
        osm = pickle.load(f)
    flip = lambda g: shapely.transform(g, lambda c: c * [1, -1])  # noqa: E731
    G = [(flip(g), t) for _w, g, _r, t, *_x in osm["lines"] if "crossing" in (t.get("footway"), t.get("path"), t.get("cycleway")) and t.get("tunnel") in (None, "no") and t.get("bridge") in (None, "no") and marks(t) != "no"]
    ride = [g.buffer(1.55, cap_style="flat") for g, t in G if t.get("cycleway") == "crossing"]
    walk = [g for g, t in G if t.get("cycleway") != "crossing"]
    tree, jobs = shapely.STRtree(ride), []
    for g in walk:
        box = g.buffer(HALF, cap_style="flat")
        over = [ride[i] for i in tree.query(box, predicate="intersects") if ride[i].intersection(box).area > 1]
        if over:
            jobs.append((g, over))
    lanes = [g for g, t in G if t.get("cycleway") == "crossing"]
    for n, g in enumerate(lanes):  # and where two of them lie over each other, the first keeps its bars
        over = [ride[i] for i in tree.query(ride[n], predicate="intersects") if i > n and ride[i].intersection(ride[n]).area > 1]
        if over:
            jobs.append((g, over))
    with Pool() as pool:
        R = pool.map(fit, jobs, 1)
    every = shapely.STRtree([g.buffer(HALF, cap_style="flat") for g in walk])
    for (g, _o), q in zip(jobs, R):  # where two crosswalks meet, the longer one keeps its bars
        for i in every.query(g.buffer(HALF, cap_style="flat"), predicate="intersects") if q else ():
            if (walk[i].length, i) > (g.length, -1) and not walk[i].equals(g):
                q[1][:] = [b for b in q[1] if b.intersection(every.geometries[i]).area < 0.3 * b.area]
    rows = [[[[round(x, 2), round(z, 2)] for x, z in shapely.get_coordinates(shapely.union_all(over).intersection(g.buffer(HALF, cap_style="flat")).convex_hull)[:-1]], [[[round(x, 2), round(z, 2)] for x, z in shapely.get_coordinates(b)[:-1]] for b in r[1]]] for (g, over), r in zip(jobs, R) if r]
    LIST.write_text("[\n" + ",\n".join(json.dumps(r) for r in rows) + "\n]\n")
    print(f"{len(rows)} of {len(jobs)} crosswalks under a crossing of bicycles are read; not read:", [tuple(round(v) for v in shapely.get_coordinates(g.centroid)[0]) for (g, _o), r in zip(jobs, R) if not r])


def tile(job):
    (i, j), rows, count = job
    here, f = shapely.box(X0 + i * S, Z0 + j * S, X0 + i * S + S, Z0 + j * S + S), DATA / "c" / f"{i}_{j}.bin"
    zone = shapely.union_all([z for z, _b in rows]).intersection(here)
    bars = shapely.union_all([b for _z, l in rows for b in l]).intersection(zone)
    keep, W.WALKS = W.WALKS, (K.STREET, K.PAINT_WHITE)
    try:
        _, b, m2, *_x = W.repave(((i, j), [zone.difference(bars), bars], (K.STREET, K.PAINT_WHITE)))
    finally:
        W.WALKS = keep
    if m2 > 0.6 and not count:
        f.write_bytes(b)
        m, a = read(f)
        for z, _b in rows:
            g = z.buffer(1).bounds
            curbs(a, [(g[0] - here.bounds[0]) / S * 65535, (g[1] - here.bounds[1]) / S * 65535, (g[2] - here.bounds[0]) / S * 65535, (g[3] - here.bounds[1]) / S * 65535])
        f.write_bytes(pack(a, m))
    return m2


def main():
    if "--find" in sys.argv:
        find()
    count, near, have = "--count" in sys.argv, {}, {(c[0], c[1]) for c in man["chunks"]}
    rows = [(shapely.Polygon(z), [shapely.Polygon(b) for b in l]) for z, l in json.loads(LIST.read_text())]
    for r in rows:
        b = r[0].bounds
        for i in range(int((b[0] - X0) // S), int((b[2] - X0) // S) + 1):
            for j in range(int((b[1] - Z0) // S), int((b[3] - Z0) // S) + 1):
                if (i, j) in have:
                    near.setdefault((i, j), []).append(r)
    with Pool() as pool:
        R = pool.map(tile, [(k, v, count) for k, v in near.items()], 1)
    f = DATA / "street.bin"
    m, a = read(f)
    out = (a["t"] == GREEN) & shapely.contains_xy(shapely.union_all([z for z, _l in rows]).buffer(0.25), m["x0"] + a["x"] / 8, m["z0"] + a["z"] / 8)
    if out.any() and not count:
        for k in ("x", "z", "t", "a", "v"):
            a[k] = a[k][~out]
        f.write_bytes(pack(a, m))
    print(f"{len(rows)} crosswalks, {sum(r for r in R if r > 0.6):.0f} m2 of paint changed in {sum(r > 0.6 for r in R)} tiles, {out.sum()} green bars taken out")


if __name__ == "__main__":
    main()
