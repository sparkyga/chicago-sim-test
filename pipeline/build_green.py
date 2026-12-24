"""Gardens, hedges and small green things of the map, for the browser to plant: public/data/green.bin.

  gk, ga, go, gxy   gardens: kind, turn of the longer side (0..255 for half a circle), first corner of each (one more at the end), corners x z
  ho, hxy           hedges: the same without kinds
  sk, sxy           single things: kind and place
Corners are in eighths of a metre, x east and z south. Kinds of garden: 1 for show, 2 plots with raised beds, 3 a planted patch, 4 rows of a small
farm. Kinds of things: 0 picnic table, 1 planter, 2 shrub.
"""
from __future__ import annotations

import json
import pickle
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from binfmt import pack
from common import ROOT, WORK, log

DATA = ROOT / "public" / "data"
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
play = shapely.Polygon([(x, -z) for x, z in json.loads((DATA / "manifest.json").read_text())["play"]]).buffer(40)
shapely.prepare(play)
# Drawn by hand elsewhere: the garden before the conservatory, and the lily pool.
HAND = {"r10573331"}
PLOTS = {"w1022933035"}  # a small park in spite of its tag


def turn(g):
    c = shapely.get_coordinates(shapely.minimum_rotated_rectangle(g))
    a, b = max(((c[i], c[i + 1]) for i in range(min(4, len(c) - 1))), key=lambda e: np.hypot(*(e[1] - e[0])))
    return int(round((np.arctan2(b[1] - a[1], b[0] - a[0]) % np.pi) / np.pi * 256)) % 256


gardens = []
for wid, g, t in osm["areas"]:
    lu, lei, kind = t.get("landuse"), t.get("leisure"), None
    if lu == "allotments" or t.get("garden:type") in ("community", "school") and wid not in PLOTS and "min_height" not in t:
        kind = 2
    elif lu == "farmland":
        kind = 4
    elif lei == "garden" and t.get("natural") != "wetland" and "min_height" not in t:
        kind = 1 if "name" in t and g.area > 150 or wid in PLOTS else 3
    if kind is None or wid in HAND or "building" in t or not play.intersects(g):
        continue
    g = g.intersection(play)  # corners are kept in 16 bits, which end just past the map
    for q in getattr(g, "geoms", [g]):
        q = q.simplify(0.4)
        if q.is_empty or q.geom_type != "Polygon" or q.area < 6:
            continue
        gardens.append((kind, turn(q), shapely.get_coordinates(q.exterior)[:-1]))
hedges = [shapely.get_coordinates(q[1].simplify(0.3)) for q in osm["lines"] if q[3].get("barrier") == "hedge" and play.intersects(q[1])]
things = []
for _i, a, n, t in osm["nodes"]:
    k = 0 if t.get("leisure") == "picnic_table" else 1 if t.get("man_made") == "planter" else 2 if t.get("natural") == "shrub" else None
    if k is not None and play.contains(shapely.Point(a, n)):
        things.append((k, a, n))


def corners(rings):
    c = np.vstack(rings) if rings else np.zeros((0, 2))
    return np.round(c * [8, -8]).astype(np.int16).ravel()


off = lambda rings: np.cumsum([0] + [len(r) for r in rings]).astype(np.uint32)
rings = [r for _k, _a, r in gardens]
out = dict(gk=np.array([k for k, _a, _r in gardens], np.uint8), ga=np.array([a for _k, a, _r in gardens], np.uint8), go=off(rings), gxy=corners(rings), ho=off(hedges), hxy=corners(hedges),
           sk=np.array([k for k, *_ in things], np.uint8), sxy=corners([np.array([[a, n]]) for _k, a, n in things]))
man = json.loads((DATA / "manifest.json").read_text())
b = pack(out, {"x0": man["x0"], "z0": man["z0"]})
(DATA / "green.bin").write_bytes(b)
log(f"green.bin: {len(gardens)} gardens ({', '.join(f'{n} of kind {k}' for k, n in zip(*np.unique(out['gk'], return_counts=True)))}), {len(hedges)} hedges, {len(things)} things, {len(b)} bytes")
