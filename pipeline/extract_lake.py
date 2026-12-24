"""Lake Michigan shoreline from the OSM extract.

Writes data/work/lake_ways.pkl (shoreline ways, lon/lat) and data/work/outer.npy,
a coarse lake / land raster that carries the coast to the horizon.
"""
import pickle
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cv2
import numpy as np
import osmium
from common import OUTER_HALF, OUTER_RES, RAW, WORK, ll_to_local, log

SRC = str(RAW / "osm" / "Chicago.osm.pbf")
LAKE = 1205149  # OSM relation id of Lake Michigan


class Rel(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.want = set()

    def relation(self, r):
        if r.id == LAKE:
            self.want.update(m.ref for m in r.members if m.type == "w")


class Ways(osmium.SimpleHandler):
    def __init__(self, want):
        super().__init__()
        self.want, self.got = want, []

    def way(self, w):
        if w.id in self.want:
            self.got.append((w.id, [(n.lon, n.lat) for n in w.nodes if n.location.valid()], dict(w.tags)))


if "--raster-only" in sys.argv:
    got = pickle.loads((WORK / "lake_ways.pkl").read_bytes())
else:
    rel = Rel()
    rel.apply_file(SRC, osmium.osm.osm_entity_bits.RELATION)
    ways = Ways(rel.want)
    ways.apply_file(SRC, locations=True, idx="flex_mem")
    got = ways.got
    (WORK / "lake_ways.pkl").write_bytes(pickle.dumps(got))

# Draw the shoreline as a wall and flood the lake from an offshore point.
n = int(2 * OUTER_HALF / (OUTER_RES / 2))
im = np.zeros((n, n), np.uint8)
for _i, pts, _t in got:
    if len(pts) < 2:
        continue
    x, y = ll_to_local([p[0] for p in pts], [p[1] for p in pts])
    q = np.stack([(np.array(x) + OUTER_HALF), (OUTER_HALF - np.array(y))], 1) / (OUTER_RES / 2)
    cv2.polylines(im, [np.round(q).astype(np.int32)], False, 1, 1)
cv2.floodFill(im, np.zeros((n + 2, n + 2), np.uint8), (int((OUTER_HALF + 9000) / (OUTER_RES / 2)), n // 2), 2)
# Breakwaters and cribs out on the lake are far thinner than a cell and would become rows of square islands.
rest = (im != 2).astype(np.uint8)
_, lab = cv2.connectedComponents(rest, connectivity=8)
im[(rest > 0) & ~np.isin(lab, np.unique(lab[cv2.erode(rest, np.ones((3, 3), np.uint8)) > 0]))] = 2
lake = (im == 2).astype(np.uint8)
out = (lake[::2, ::2] + lake[1::2, ::2] + lake[::2, 1::2] + lake[1::2, 1::2] >= 2).astype(np.uint8)
np.save(WORK / "outer.npy", out)
log("shoreline ways", len(got), "outer raster", out.shape, f"lake share {out.mean():.2f}")
