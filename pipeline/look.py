"""Look things up in the processed map, for placing hand-built models.

  python pipeline/look.py near X Z R      everything within R metres of a point
  python pipeline/look.py name REGEX      buildings, areas and points whose name matches
  python pipeline/look.py ring ID [TOL]   outline of a building, area or line as [x, z] corners
  python pipeline/look.py ground X Z ...  bare ground height at points

Coordinates are the app's: x metres east, z metres south, y metres up. IDs are
OpenStreetMap's with a letter for the kind: w209908896, r17238872, n123.
"""
from __future__ import annotations

import json
import pickle
import re
import sys

import numpy as np
import shapely

from common import WORK, Grid
from today import update

SHOW = ("name", "building", "building:part", "building:levels", "building:material", "roof:shape", "height", "min_height", "level", "amenity", "tourism", "leisure",
        "attraction", "historic", "man_made", "natural", "landuse", "sport", "barrier", "highway", "railway", "surface", "entrance", "artwork_type", "species", "cuisine", "start_date")


def short(tags):
    return {k: tags[k] for k in SHOW if k in tags}


def box(g):
    a, b, c, d = g.bounds
    return f"x {a:.1f}..{c:.1f} z {-d:.1f}..{-b:.1f}"


def load():
    return pickle.loads((WORK / "osm.pkl").read_bytes()), update(pickle.loads((WORK / "buildings2.pkl").read_bytes()))


def building(b, extra=""):
    print(f"building {b['id']}{extra} {box(b['poly'])} area {b['poly'].area:.0f} height {b['h']:.1f} ground {b['gmed']:.2f} holes {len(b['poly'].interiors)}", short(b["tags"]))


def near(x, z, r):
    osm, B = load()
    p = shapely.Point(x, -z)
    for b in B:
        d = b["poly"].distance(p)
        if d < r:
            building(b, f" ({d:.0f} m)")
    for wid, g, t in osm["areas"]:
        d = g.distance(p)
        if d < r and "building" not in t and g.area < 60000:
            print(f"area {wid} ({d:.0f} m) {box(g)} area {g.area:.0f}", short(t))
    for wid, g, refs, t, *_ in osm["lines"]:
        d = g.distance(p)
        if d < r and "building" not in t:
            print(f"line w{wid} ({d:.0f} m) {box(g)} length {g.length:.0f}", short(t))
    for i, a, n, t in osm["nodes"]:
        d = np.hypot(a - p.x, n - p.y)
        if d < r and any(k in t for k in SHOW):
            print(f"point n{i} ({d:.0f} m) x {a:.1f} z {-n:.1f}", short(t))


def name(rx):
    osm, B = load()
    pat = re.compile(rx, re.I)
    for b in B:
        if pat.search(b["tags"].get("name", "")):
            building(b)
    for wid, g, t in osm["areas"]:
        if pat.search(t.get("name", "")) and "building" not in t:
            print(f"area {wid} {box(g)} area {g.area:.0f}", short(t))
    for wid, g, refs, t, *_ in osm["lines"]:
        if pat.search(t.get("name", "")):
            print(f"line w{wid} {box(g)} length {g.length:.0f}", short(t))
    for i, a, n, t in osm["nodes"]:
        if pat.search(t.get("name", "")):
            print(f"point n{i} x {a:.1f} z {-n:.1f}", short(t))


def ring(want, tol=0.15):
    osm, B = load()
    pts = lambda c: json.dumps([[round(a, 2), round(-n, 2)] for a, n in c])
    found = [("building", b["poly"], b["tags"]) for b in B if str(b["id"]) == want]
    found += [("area", g, t) for wid, g, t in osm["areas"] if wid == want]
    found += [("line", g, t) for wid, g, refs, t, *_ in osm["lines"] if f"w{wid}" == want]
    for kind, g, t in found:
        print(kind, want, short(t))
        g = g.simplify(tol)
        for q in getattr(g, "geoms", [g]):
            if q.geom_type == "Polygon":
                print("  outline", pts(q.exterior.coords[:-1]))
                for h in q.interiors:
                    print("  hole", pts(h.coords[:-1]))
            else:
                print("  line", pts(q.coords))


def ground(*q):
    a = np.array(q, float).reshape(-1, 2)
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
    for x, z in a:
        print(f"x {x} z {z}: y {float(dem.bilinear(x, -z)):.2f}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cmd, *rest = sys.argv[1:]
    if cmd == "near":
        near(*map(float, rest[:3]))
    elif cmd == "name":
        name(rest[0])
    elif cmd == "ring":
        ring(rest[0], *map(float, rest[1:]))
    elif cmd == "ground":
        ground(*rest)
    else:
        sys.exit(__doc__)
