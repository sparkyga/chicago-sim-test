"""Turn OSM features and measured roads into prioritised surface polygons.

Output data/work/layers.pkl: list of (class, priority, polygon) plus markings.
Lower priority number wins where polygons overlap.
"""
import pickle
import sys
import time
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import network as net
import numpy as np
import shapely
from common import CUSTOM, HAND, WORK, content_polygon, log
from shapely.ops import linemerge

t0 = time.time()
FLAT = "--flat" in sys.argv  # stage 1: no elevated decks, bridges lie at grade
osm, roads = net.osm, net.all_roads  # with the widths of the streets shared out
region = content_polygon().buffer(40)
shapely.prepare(region)
layers = []  # (class, priority, polygon)
paint = []  # (class, polygon): lines of parking lots and courts. Those of the streets come from paint_streets.py


def add(cls, prio, g):
    if g is None or g.is_empty:
        return
    if not g.is_valid:
        g = g.buffer(0)
    for p in getattr(g, "geoms", [g]):
        if p.geom_type == "Polygon" and p.area > 0.3 and region.intersects(p):
            layers.append((cls, prio, p))


# ------------------------------------------------------------------ streets --
main = [r for r in roads if r["hw"] != "service"]
service = [r for r in roads if r["hw"] == "service"]
bridge_nodes = set()
for r in roads:
    if r["bridge"]:
        bridge_nodes.update((r["refs"][0], r["refs"][-1]))
street_polys = []
for r in main:
    if r["bridge"] and not FLAT:
        continue
    ends = FLAT or not (r["refs"][0] in bridge_nodes or r["refs"][-1] in bridge_nodes)
    p = net.ribbon(r, ends)
    street_polys.append(p)
    add(K.HIGHWAY if r["hw"].startswith(("motorway", "trunk")) else K.STREET, 1, p)
street_tree = shapely.STRtree(street_polys)

# Trees mapped inside the Drive's pavement stand in planted medians.
drive = shapely.union_all([p for r, p in zip([r for r in main if not (r["bridge"] and not FLAT)], street_polys) if r["hw"].startswith(("motorway", "trunk"))])
shapely.prepare(drive)
inside = [q for q in (shapely.Point(x, y) for _i, x, y, t in osm["nodes"] if t.get("natural") == "tree") if drive.contains(q)]
if inside:
    beds = shapely.union_all([q.buffer(1.5, quad_segs=4) for q in inside]).buffer(6, quad_segs=4).buffer(-6, quad_segs=4).intersection(drive)
    add(K.GRASS, 0, beds)
    log("planted medians: trees", len(inside), "area", round(beds.area), "beds", len(getattr(beds, "geoms", [beds])))

# --------------------------------------------------------------- sidewalks --
walk, cross = [], []
for wid, g, refs, t, closed in osm["lines"]:
    hw = t.get("highway")
    if hw in ("footway", "path", "pedestrian", "steps", "cycleway", "track", "corridor") and t.get("tunnel") in (None, "no"):
        if t.get("indoor") == "yes" or hw == "corridor":
            continue
        if t.get("footway") == "crossing" or t.get("cycleway") == "crossing":
            cross.append((g, t))
        elif t.get("bridge") in (None, "no") and not (closed and t.get("area") == "yes"):
            walk.append((g, t))
ZONED = ("primary", "secondary", "tertiary")
for r in main:
    if r["bridge"] or r["hw"] not in ZONED or net.closed_to_walkers(r):
        continue
    more = []
    for w, s in ((r["wl"], r["sl"]), (r["wr"], r["sr"])):
        more.append(3.2 if s is None or s > w + 9 else float(np.clip(s + 1.3 - w, 1.8, 6.5)))
    add(K.SIDEWALK, 8, net.ribbon(r, False, more))

# Walks, trails and park paths.
for g, t in walk:
    hw, fw, sf = t["highway"], t.get("footway"), t.get("surface")
    w = None
    try:
        w = float(str(t.get("width", "")).split()[0]) / 2
    except (ValueError, IndexError):
        pass
    if fw == "sidewalk":
        add(K.SIDEWALK, 6, g.buffer(w or 0.85, cap_style="square", quad_segs=3))
    elif hw == "cycleway":
        add(K.TRAIL, 5, g.buffer(w or 1.7, quad_segs=3))
    elif hw == "steps":
        add(K.STEPS, 5, g.buffer(w or 1.3, cap_style="flat"))
    elif sf == "wood":
        add(K.BOARDWALK, 5, g.buffer(w or 1.2, cap_style="flat"))
    elif hw == "pedestrian":
        add(K.PLAZA, 7, g.buffer(w or 3.0, quad_segs=3))
    elif fw == "traffic_island":
        add(K.SIDEWALK, 0, g.buffer(0.9, cap_style="flat"))
    else:
        add(K.PATH, 7, g.buffer(w or 1.15, quad_segs=3))
for g, t in cross:  # the part of a crossing outside the roadway is a ramp
    add(K.SIDEWALK, 6, g.buffer(1.1, cap_style="flat"))

# ------------------------------------------------------------------ service --
for r in service:
    if r["bridge"] or r["layer"] > 0:
        continue
    k = {"alley": K.ALLEY, "parking_aisle": K.PARKING}.get(r["service"], K.SERVICE)
    add(k, 3 if k == K.ALLEY else 4, net.ribbon(r))
    if k == K.ALLEY:
        add(K.PAVED, 20, r["geom"].buffer(r["wl"] + 1.3, cap_style="flat"))

# -------------------------------------------------------------------- water --
lake_ways = pickle.loads((WORK / "lake_ways.pkl").read_bytes())
from common import ll_to_local  # noqa: E402

near = []
for _i, pts, t in lake_ways:
    if t.get("man_made") or t.get("building") or len(pts) < 2:
        continue
    a = np.array([ll_to_local(*q) for q in pts])
    if a[:, 0].min() > 3300 or a[:, 1].min() > 6000 or a[:, 1].max() < -3400:
        continue
    near.append(shapely.LineString(a))
shore = linemerge(near)
shore = max(getattr(shore, "geoms", [shore]), key=lambda g: g.length)
c = shapely.get_coordinates(shore)
if c[0, 1] < c[-1, 1]:
    c = c[::-1]
ring = np.vstack([c, [[9000, c[-1, 1]], [9000, c[0, 1]]]])
lake = shapely.Polygon(ring).buffer(0)
log("shoreline", round(shore.length), "m; lake polygon", lake.geom_type, "contains offshore point", lake.contains(shapely.Point(2800, 0)))
add(K.LAKE, 11, lake.intersection(region))

LEVEL = {}
for wid, g, t in osm["areas"]:
    nat, lei, man, am, lu = (t.get(k) for k in ("natural", "leisure", "man_made", "amenity", "landuse"))
    if t.get("indoor") == "yes" or t.get("location") == "underground":
        continue
    lay = str(t.get("layer", "0"))
    if wid in CUSTOM or wid in HAND:
        add(K.PLAZA, 16, g)
    if nat == "water":
        kind, nm = t.get("water"), t.get("name", "")
        if kind in ("harbour", "lagoon") or "Harbor" in nm:
            add(K.LAKE, 10, g)
        elif kind in ("river", "canal") or "Turning Basin" in nm:
            add(K.RIVER, 10, g)
        elif g.area > 250:
            add(K.POND, 10, g)
        else:
            add(K.POOL, 9, g)
    elif lei == "swimming_pool" and lay == "0" and t.get("roof") is None:
        add(K.POOL, 9, g)
    elif man in ("pier", "breakwater", "groyne", "quay"):
        add(K.ROCK if man in ("breakwater", "groyne") and t.get("surface") != "concrete" else K.PIER, 9 if man != "quay" else 12, g)
    elif nat in ("beach", "sand", "shingle"):
        add(*((K.INFIELD, 12) if t.get("sport") == "baseball" else (K.SAND, 13)), g)
    elif nat in ("bare_rock", "rock"):
        add(K.ROCK, 12, g)
    elif lei == "pitch":
        sp = t.get("sport", "")
        if "beachvolley" in sp or t.get("surface") == "sand":
            add(K.SAND, 12, g)
        elif any(s in sp for s in ("tennis", "basketball", "pickleball", "skate")):
            add(K.COURT, 9, g)
        else:
            add(K.PITCH, 13, g)
    elif lei == "track":
        add(K.TRACK, 12, g)
    elif lei == "playground":
        add(K.PLAYGROUND, 14, g)
    elif am == "parking" and t.get("parking") not in ("underground", "multi-storey", "rooftop") and "building" not in t:
        add(K.PARKING, 15, g)
    elif t.get("highway") in ("pedestrian", "footway") or t.get("place") == "square":
        add(K.PLAZA, 8, g)
    elif t.get("highway") == "service":
        add(K.SERVICE, 4, g)
    elif t.get("area:highway") == "traffic_island":
        add(K.SIDEWALK, 0, g)
    elif nat in ("wood", "scrub"):
        add(K.WOODS, 17, g)
    elif nat in ("wetland", "grassland") or lu == "meadow":
        add(K.MEADOW, 17, g)
    elif lu == "flowerbed":
        add(K.FLOWERS, 14, g)
    elif lu == "grass" or lei in ("dog_park",) or lu in ("village_green", "recreation_ground"):
        add(K.GRASS, 18, g)
    elif lei == "garden":
        add(K.LAWN if g.area < 400 else K.GRASS, 18, g)
    elif t.get("golf") in ("fairway", "tee", "green", "bunker"):
        k, pr = {"fairway": (K.LAWN, 17), "tee": (K.PITCH, 15), "green": (K.PITCH, 15), "bunker": (K.SAND, 14)}[t["golf"]]
        add(k, pr, g)
    elif lei in ("park", "golf_course") or lu == "cemetery":
        add(K.GRASS, 19, g)
    elif lu == "railway":
        add(K.BALLAST, 21, g)
    elif lu in ("construction", "brownfield"):
        add(K.DIRT, 22, g)
    elif lu in ("industrial", "commercial", "retail", "institutional") or am in ("fuel", "school"):
        add(K.PAVED, 23, g)
    elif lu == "residential":
        add(K.LAWN, 24, g)
for wid, g, refs, t, closed in osm["lines"]:
    if closed:
        continue
    if t.get("man_made") == "pier":
        add(K.PIER, 9, g.buffer(1.1, cap_style="flat"))
    elif t.get("man_made") in ("breakwater", "groyne"):
        add(K.ROCK, 9, g.buffer(2.2, cap_style="flat"))
    elif t.get("railway") in ("rail", "disused") and t.get("bridge") in (None, "no"):
        add(K.BALLAST, 21, g.buffer(2.3, cap_style="flat"))

# ---------------------------------------------------------------- markings --
def seg_poly(p, q, half):
    d = q - p
    d = d / max(np.hypot(*d), 1e-6)
    n = np.array([-d[1], d[0]]) * half
    return shapely.Polygon([p + n, q + n, q - n, p - n])


# Parking stalls along aisles inside mapped lots.
lots = [g for _w, g, t in osm["areas"] if t.get("amenity") == "parking" and "building" not in t and t.get("parking") not in ("underground", "multi-storey", "rooftop")]
lot_tree = shapely.STRtree(lots)
nst, stalls = 0, []  # and the stalls between the lines: middle, heading into the stall, lot
for r in service:
    if r["service"] != "parking_aisle" or r["bridge"] or r["layer"] > 0 or r["geom"].length < 8:
        continue
    g = r["geom"]
    hit = lot_tree.query(g, predicate="intersects")
    if not len(hit):
        continue
    lot = shapely.union_all([lots[i] for i in hit]).buffer(-0.4)
    shapely.prepare(lot)
    was = {}
    for s in np.arange(3.0, g.length - 2.0, 2.75):
        p, q = (shapely.get_coordinates(g.interpolate(x))[0] for x in (s, s + 0.3))
        d = (q - p) / max(np.hypot(*(q - p)), 1e-6)
        n = np.array([-d[1], d[0]])
        for sg in (-1, 1):
            a, b = p + n * sg * 3.3, p + n * sg * 8.2
            if lot.contains(shapely.Point(a)) and lot.contains(shapely.Point(b)):
                paint.append((K.LOT_PAINT, seg_poly(a, b, 0.06)))
                nst += 1
                if sg in was and s - was[sg][0] < 2.8:
                    c, v = ((a + b) / 2 + was[sg][1]) / 2, n * sg
                    stalls.append((float(c[0]), float(c[1]), float(np.arctan2(v[1], v[0])), int(hit[0])))
                was[sg] = (s, (a + b) / 2)

# Court lines on tennis and basketball courts.
for _w, g, t in osm["areas"]:
    if t.get("leisure") != "pitch" or g.geom_type not in ("Polygon", "MultiPolygon"):
        continue
    sp = t.get("sport", "")
    if not any(s in sp for s in ("tennis", "basketball", "pickleball", "soccer")) or not 60 < g.area < 14000:
        continue
    rc = shapely.get_coordinates(g.minimum_rotated_rectangle)[:4]
    u, v = rc[1] - rc[0], rc[3] - rc[0]
    lu_, lv = np.hypot(*u), np.hypot(*v)
    if lu_ < lv:
        u, v, lu_, lv = v, u, lv, lu_
    if g.area / (lu_ * lv) < 0.8:
        continue
    o = rc[0]
    P = lambda a, b: o + u * a + v * b  # noqa: E731
    m = 0.1
    cls = K.PAINT_WHITE if False else K.COURT_PAINT
    for a, b in ((P(m, m), P(1 - m, m)), (P(1 - m, m), P(1 - m, 1 - m)), (P(1 - m, 1 - m), P(m, 1 - m)), (P(m, 1 - m), P(m, m)), (P(0.5, m), P(0.5, 1 - m))):
        paint.append((cls, seg_poly(a, b, 0.06)))

paint = [(k, p) for k, p in paint if p.is_valid and p.area > 0.01 and region.intersects(p)]
tag = defaultdict(int)
for k, _p, _g in layers:
    tag[k] += 1
log("layers", len(layers), dict(sorted(tag.items())))
log("paint polygons", len(paint), "stall lines", nst, f"{time.time()-t0:.0f}s")
for r in roads:
    r.pop("section", None)
(WORK / ("layers_flat.pkl" if FLAT else "layers.pkl")).write_bytes(pickle.dumps(dict(layers=layers, paint=paint, stalls=stalls), protocol=5))
if not FLAT:
    (WORK / "roads2.pkl").write_bytes(pickle.dumps(roads, protocol=5))
