"""Cut the map window out of the raw OSM extract into data/work/osm.pkl.

Keeps geometry in local metres (E, N) and every tag, grouped by element type.
"""
import pickle
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import osmium
import shapely
from common import FETCH_E, FETCH_N, FETCH_S, FETCH_W, RAW, WORK, ll_to_local, log

SRC = str(RAW / "osm" / "Chicago.osm.pbf")
box = shapely.box(FETCH_W, FETCH_S, FETCH_E, FETCH_N)
wkb = osmium.geom.WKBFactory()
nodes, lines, areas = [], [], []


def inside(lon, lat):
    return FETCH_W <= lon <= FETCH_E and FETCH_S <= lat <= FETCH_N


class H(osmium.SimpleHandler):
    def node(self, n):
        if len(n.tags) and inside(n.location.lon, n.location.lat):
            nodes.append((n.id, n.location.lon, n.location.lat, dict(n.tags)))

    def way(self, w):
        if not len(w.tags):
            return
        try:
            pts = [(n.lon, n.lat) for n in w.nodes if n.location.valid()]
        except osmium.InvalidLocationError:
            return
        if len(pts) < 2:
            return
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        if max(xs) < FETCH_W or min(xs) > FETCH_E or max(ys) < FETCH_S or min(ys) > FETCH_N:
            return
        lines.append((w.id, pts, [n.ref for n in w.nodes], dict(w.tags), w.is_closed()))

    def area(self, a):
        if not len(a.tags):
            return
        try:
            g = shapely.from_wkb(wkb.create_multipolygon(a))
        except Exception:  # noqa: BLE001 - broken multipolygons are skipped and counted
            H.bad += 1
            return
        if g.intersects(box):
            areas.append((("w" if a.from_way() else "r") + str(a.orig_id()), g, dict(a.tags)))


H.bad = 0
H().apply_file(SRC, locations=True, idx="flex_mem")


def proj(c):
    x, y = ll_to_local(c[:, 0], c[:, 1])
    c = c.copy()
    c[:, 0], c[:, 1] = x, y
    return c


out = {
    "nodes": [(i, *ll_to_local(lo, la), t) for i, lo, la, t in nodes],
    "lines": [
        (i, shapely.transform(shapely.LineString(p), proj), refs, t, cl)
        for i, p, refs, t, cl in lines
    ],
    "areas": [(i, shapely.transform(g, proj), t) for i, g, t in areas],
}
with open(WORK / "osm.pkl", "wb") as f:
    pickle.dump(out, f, protocol=5)
log("nodes", len(nodes), "lines", len(lines), "areas", len(areas), "bad areas", H.bad)
