"""Cut the city around the map out of the raw OSM extract into data/work/beyond_osm.pkl, for build_beyond.py and build_skyline.py.

Only what is seen from far away: buildings, streets, rails, water, parks, piers. Geometry in local metres (E, N).
Past BEYOND, as far as the ground plan reaches, only streets and land use: there everything is haze and pattern.
"""
import pickle
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import osmium
import shapely
from common import BEYOND, HORIZON, RAW, WORK, ll_to_local, local_to_ll, log

SRC = str(RAW / "osm" / "Chicago.osm.pbf")


def window(x0, y0, x1, y1):
    lo, la = local_to_ll([x0, x0, x1, x1], [y0, y1, y0, y1])
    return min(lo), min(la), max(lo), max(la)


W, S, E, N = window(*BEYOND)
W2, S2, E2, N2 = window(-HORIZON, -HORIZON, HORIZON, HORIZON)
box, wide = shapely.box(W, S, E, N), shapely.box(W2, S2, E2, N2)
STREETS = ("motorway", "motorway_link", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified")
wkb = osmium.geom.WKBFactory()
lines, areas = [], []
AREA = ("building", "building:part", "man_made", "natural", "leisure", "landuse", "waterway", "water", "amenity", "aeroway")
LINE = ("highway", "railway", "waterway", "man_made", "natural")


class H(osmium.SimpleHandler):
    def way(self, w):
        t = dict(w.tags)
        if not any(k in t for k in LINE):
            return
        p = [(n.lon, n.lat) for n in w.nodes if n.location.valid()]
        if len(p) < 2:
            return
        a, b, c, d = min(q[0] for q in p), min(q[1] for q in p), max(q[0] for q in p), max(q[1] for q in p)
        if c > W and a < E and d > S and b < N or (t.get("highway") in STREETS or t.get("railway") == "rail") and c > W2 and a < E2 and d > S2 and b < N2:
            lines.append((w.id, shapely.LineString(p), t, w.is_closed()))

    def area(self, a):
        t = dict(a.tags)
        if not any(k in t for k in AREA):
            return
        try:
            g = shapely.from_wkb(wkb.create_multipolygon(a))
        except Exception:  # noqa: BLE001 - broken outlines are skipped
            return
        if g.intersects(box) or not ("building" in t or "building:part" in t) and g.area > 1.5e-6 and g.intersects(wide):
            areas.append((("w" if a.from_way() else "r") + str(a.orig_id()), g, t))


H().apply_file(SRC, locations=True, idx="flex_mem")


def proj(c):
    x, y = ll_to_local(c[:, 0], c[:, 1])
    return np.stack([x, y], 1)


out = {"areas": [(i, shapely.transform(g, proj), t) for i, g, t in areas], "lines": [(i, shapely.transform(g, proj), t, c) for i, g, t, c in lines]}
(WORK / "beyond_osm.pkl").write_bytes(pickle.dumps(out, protocol=5))
log("areas", len(areas), "lines", len(lines), "buildings", sum("building" in t for _i, _g, t in areas), f"{(WORK / 'beyond_osm.pkl').stat().st_size / 1e6:.0f} MB")
