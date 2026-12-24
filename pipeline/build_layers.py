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
import numpy as np
import shapely
from common import CUSTOM, HAND, WORK, content_polygon, log
from shapely.ops import linemerge, substring

t0 = time.time()
FLAT = "--flat" in sys.argv  # stage 1: no elevated decks, bridges lie at grade
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
roads = pickle.loads((WORK / "roads.pkl").read_bytes())
region = content_polygon().buffer(40)
shapely.prepare(region)
layers = []  # (class, priority, polygon)
paint = []  # (class, polygon)
deck_paint = []  # the same, for roads on bridges


def add(cls, prio, g):
    if g is None or g.is_empty:
        return
    if not g.is_valid:
        g = g.buffer(0)
    for p in getattr(g, "geoms", [g]):
        if p.geom_type == "Polygon" and p.area > 0.3 and region.intersects(p):
            layers.append((cls, prio, p))


def ribbon(g, wl, wr, ends=True):
    """Polygon of a centreline with different left and right widths."""
    parts = []
    if wl > 0.05:
        parts.append(g.buffer(wl, single_sided=True, quad_segs=4))
    if wr > 0.05:
        parts.append(g.buffer(-wr, single_sided=True, quad_segs=4))
    if ends:
        c = shapely.get_coordinates(g)
        r = min(wl, wr)
        parts += [shapely.Point(c[0]).buffer(r, quad_segs=4), shapely.Point(c[-1]).buffer(r, quad_segs=4)]
    return shapely.union_all([p if p.is_valid else p.buffer(0) for p in parts])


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
    p = ribbon(r["geom"], r["wl"], r["wr"], ends)
    r["poly"] = p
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
sw_lines = [g for g, t in walk if t.get("footway") == "sidewalk"]
sw_tree = shapely.STRtree(sw_lines)

# Distance from each street centreline to the mapped sidewalk on each side.
for r in main:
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
        a, b = sw_tree.query(rays, predicate="intersects")
        if len(a) < 2:
            continue
        x = shapely.distance(shapely.points(p[a]), shapely.intersection(rays[a], np.array(sw_lines, object)[b]))
        d = np.full(len(rays), np.inf)
        np.minimum.at(d, a, x)
        d = d[np.isfinite(d)]
        if len(d) >= max(2, 0.3 * len(rays)):
            r[key] = float(np.median(d))

ZONED = ("primary", "secondary", "tertiary")
for r in main:
    if r["bridge"] or r["hw"] not in ZONED:
        continue
    out = []
    for w, s in ((r["wl"], r["sl"]), (r["wr"], r["sr"])):
        z = 3.2 if s is None else np.clip(s + 1.3 - w, 1.8, 6.5)
        out.append(w + z)
    add(K.SIDEWALK, 8, ribbon(r["geom"], out[0], out[1], False))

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
    add(k, 3 if k == K.ALLEY else 4, ribbon(r["geom"], r["wl"], r["wr"]))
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


def painted(line, cls, half, dash=None, s0=0.0, s1=None):
    """Solid or dashed stripe along a line between two distances."""
    s1 = line.length if s1 is None else s1
    if s1 - s0 < 1.0:
        return
    if dash is None:
        g = substring(line, s0, s1)
        if g.length > 0.5:
            paint.append((cls, g.buffer(half, cap_style="flat", join_style="mitre")))
        return
    on, gap = dash
    s = s0 + gap / 2
    while s + on < s1:
        a, b = (shapely.get_coordinates(line.interpolate(x))[0] for x in (s, s + on))
        paint.append((cls, seg_poly(a, b, half)))
        s += on + gap


# Crosswalks from mapped crossings, drawn in their tagged style.
ncw = 0
for g, t in cross:
    mk = t.get("crossing:markings") or ("zebra" if t.get("crossing") in ("uncontrolled", "marked", "traffic_signals") else "no")
    if mk == "no" or t.get("bridge") not in (None, "no"):
        continue
    idx = street_tree.query(g, predicate="intersects")
    if not len(idx):
        continue
    inside = g.intersection(shapely.union_all([street_polys[i] for i in idx]))
    if inside.is_empty:
        continue
    if inside.geom_type == "MultiLineString":
        inside = linemerge(inside)
    for ln in getattr(inside, "geoms", [inside]):
        if ln.geom_type != "LineString" or not 2.5 < ln.length < 45:
            continue
        ncw += 1
        a, b = (shapely.get_coordinates(ln)[k] for k in (0, -1))
        d = (b - a) / np.hypot(*(b - a))
        n = np.array([-d[1], d[0]])
        L = np.hypot(*(b - a))
        if mk.startswith(("lines", "ladder", "dashes")):
            for s in (-1.55, 1.55):
                paint.append((K.PAINT_WHITE, seg_poly(a + n * s + d * 0.3, b + n * s - d * 0.3, 0.15)))
        if not mk.startswith(("lines", "dashes")):
            k = max(2, int(round((L - 0.6) / 1.25)))
            for i in range(k):
                m = a + d * ((i + 0.5) * L / k)
                paint.append((K.PAINT_WHITE, seg_poly(m - n * 1.4, m + n * 1.4, 0.28)))

# Lane lines, cut back at intersections.
arms = defaultdict(list)
for ri, r in enumerate(main):
    for k, nd in enumerate(r["refs"]):
        arms[nd].append((ri, k, 1 if k in (0, len(r["refs"]) - 1) else 2))
MARKED = ("primary", "secondary", "tertiary", "motorway", "motorway_link", "trunk")
ground_paint = paint
for ri, r in enumerate(main):
    if r["hw"] not in MARKED or r["geom"].length < 14:
        continue
    paint = deck_paint if r["bridge"] and not FLAT else ground_paint
    g = r["geom"]
    cc = shapely.get_coordinates(g)
    if len(cc) != len(r["refs"]):
        continue
    sd = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(cc, axis=0).T))])
    cuts = []
    if not r["hw"].startswith("motorway"):
        for k, nd in enumerate(r["refs"]):
            if sum(a[2] for a in arms[nd]) >= 3:
                oth = [max(main[j]["wl"], main[j]["wr"]) for j, _k, _n in arms[nd] if j != ri and main[j]["name"] != r["name"]]
                if oth:
                    e = max(oth) + 6.5
                    cuts.append((sd[k] - e, sd[k] + e))
    free, s = [], 0.0
    for a, b in sorted(cuts):
        if a > s:
            free.append((s, a))
        s = max(s, b)
    if s < g.length:
        free.append((s, g.length))
    wl, wr = r["wl"], r["wr"]
    mid = (wl - wr) / 2
    half = (wl + wr) / 2
    lanes = int(r["lanes"] or 0)
    t = r["tags"]
    bike = any(str(t.get(k, "")) == "lane" for k in ("cycleway", "cycleway:both", "cycleway:right"))
    bikeL = any(str(t.get(k, "")) == "lane" for k in ("cycleway", "cycleway:both", "cycleway:left"))

    def off(o):
        q = g.offset_curve(mid + o) if abs(mid + o) > 0.02 else g
        if q.geom_type == "MultiLineString":
            q = max(q.geoms, key=lambda z: z.length)
        return q

    lines = []  # (offset, class, half width, dash)
    if r["hw"].startswith("motorway") or r["hw"] == "trunk":
        n = max(lanes, 1 if r["hw"] == "motorway_link" else 3)
        lw = min(3.7, 2 * half / n)
        for i in range(1, n):
            lines.append(((i - n / 2) * lw, K.PAINT_WHITE, 0.08, (3.0, 9.0)))
        lines.append((n / 2 * lw, K.PAINT_YELLOW, 0.08, None))
        lines.append((-n / 2 * lw, K.PAINT_WHITE, 0.08, None))
    else:
        park = 2.3
        if r["oneway"]:
            n = max(lanes, 1)
            lw = min(3.4, 2 * half / n)
            for i in range(1, n):
                lines.append(((i - n / 2) * lw, K.PAINT_WHITE, 0.07, (3.0, 7.0)))
        else:
            if lanes in (3, 5, 7):
                for sg in (-1, 1):
                    lines.append((sg * 1.55, K.PAINT_YELLOW, 0.06, None))
                    lines.append((sg * 1.3, K.PAINT_YELLOW, 0.06, (3.0, 7.0)))
                for i in range(1, (lanes - 1) // 2):
                    for sg in (-1, 1):
                        lines.append((sg * (1.55 + 3.2 * i), K.PAINT_WHITE, 0.07, (3.0, 7.0)))
            else:
                for sg in (-1, 1):
                    lines.append((sg * 0.14, K.PAINT_YELLOW, 0.06, None))
                for i in range(1, max(1, lanes // 2)):
                    for sg in (-1, 1):
                        lines.append((sg * 3.2 * i, K.PAINT_WHITE, 0.07, (3.0, 7.0)))
        if bike and half > 5.2:
            lines += [(-(half - park), K.PAINT_WHITE, 0.07, None), (-(half - park - 1.5), K.PAINT_WHITE, 0.07, None)]
        if bikeL and half > 5.2:
            lines += [(half - park, K.PAINT_WHITE, 0.07, None), (half - park - 1.5, K.PAINT_WHITE, 0.07, None)]
    for o, cls, hw, dash in lines:
        q = off(o)
        if q.is_empty or q.length < 2:
            continue
        f = q.length / g.length
        for a, b in free:
            painted(q, cls, hw, dash, a * f, b * f)

paint = ground_paint

# Parking stalls along aisles inside mapped lots.
lots = [g for _w, g, t in osm["areas"] if t.get("amenity") == "parking" and "building" not in t and t.get("parking") not in ("underground", "multi-storey", "rooftop")]
lot_tree = shapely.STRtree(lots)
nst = 0
for r in service:
    if r["service"] != "parking_aisle" or r["bridge"] or r["layer"] > 0 or r["geom"].length < 8:
        continue
    g = r["geom"]
    hit = lot_tree.query(g, predicate="intersects")
    if not len(hit):
        continue
    lot = shapely.union_all([lots[i] for i in hit]).buffer(-0.4)
    shapely.prepare(lot)
    for s in np.arange(3.0, g.length - 2.0, 2.75):
        p, q = (shapely.get_coordinates(g.interpolate(x))[0] for x in (s, s + 0.3))
        d = (q - p) / max(np.hypot(*(q - p)), 1e-6)
        n = np.array([-d[1], d[0]])
        for sg in (-1, 1):
            a, b = p + n * sg * 3.3, p + n * sg * 8.2
            if lot.contains(shapely.Point(a)) and lot.contains(shapely.Point(b)):
                paint.append((K.LOT_PAINT, seg_poly(a, b, 0.06)))
                nst += 1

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
log("crosswalks", ncw, "paint polygons", len(paint), "stall lines", nst, f"{time.time()-t0:.0f}s")
for r in main:
    r.pop("poly", None)
(WORK / ("layers_flat.pkl" if FLAT else "layers.pkl")).write_bytes(pickle.dumps(dict(layers=layers, paint=paint, deck_paint=deck_paint), protocol=5))
if not FLAT:
    (WORK / "roads2.pkl").write_bytes(pickle.dumps(roads, protocol=5))
