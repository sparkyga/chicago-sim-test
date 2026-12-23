"""Downtown beyond the south edge of the map, as distant scenery.

Reads the raw OpenStreetMap extract (once; the cut-out is kept in data/work/skyline_osm.pkl) and writes
public/data/skyline.bin: stacked outlines of the towers from Oak Street to Roosevelt Road, a carpet of plain
boxes for what stands between them, and a coarse ground map with streets, parks, river and harbor walls.
Buildings that the map itself already draws are left out, and so are the towers in HAND, which
src/landmarks/skyline/towers.ts builds by hand over the same outlines.

  .venv/bin/python pipeline/build_skyline.py
"""
import pickle
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cv2
import numpy as np
import shapely
from binfmt import pack
from common import LAKE_Z, OUT, RAW, WORK, Grid, content_polygon, ll_to_local, log

# Cut-out in lon / lat, and the ground map in app metres (x east, z south).
W, E, S, N = -87.6960, -87.5800, 41.8600, 41.9025
GX, GZ, GRES, GW, GH = -3456, 1700, 6, 1450, 784
CX, CZ, UNIT = 900, 4200, 0.25  # outlines are stored as int16 around this point
STREET_Y = 5.2  # the land lies flat at this height
TALL = 45
WEST = 3350  # west of the river the carpet of blocks goes this far
CELL, FLAT = 128, 3012  # the land is cut into cells of this size, larger ones south of FLAT where it is level

HAND = {
    "w31064573": "875 North Michigan", "w380868216": "Willis Tower", "w64594680": "Trump Tower", "w64388609": "Aon Center",
    "w464802811": "St. Regis", "w64388666": "Two Prudential", "w64627674": "Water Tower Place", "r19385699": "Lake Point Tower",
    "w150408224": "Lake Point Tower", "w284822929": "Marina City", "w1177923716": "Marina City", "w230613007": "Chase Tower",
    "w210671717": "150 North Michigan", "w64398410": "Franklin Center", "w686996484": "Centennial Wheel",
}

# Wall types, as in src/landmarks/skyline/material.ts.
PLAIN, PUNCHED, FRAME, GLASS, PIERS, RIBBON, STEEL, SLAB, LANTERN, METAL = 0, 1, 2, 3, 4, 5, 6, 7, 8, 11
# The most visible towers get their real colour and wall type, from memory of the real buildings.
# id: (type, colour) or (type, colour, roof height of a pyramid or hip on top)
LOOK = {
    "w144016002": (GLASS, 0xDCE4E6), "w143828634": (FRAME, 0xCFC5B4), "w143771556": (STEEL, 0x2A2E31), "w143771555": (STEEL, 0x2A2E31),
    "w144015987": (FRAME, 0xCBBFAE), "w144015994": (PUNCHED, 0xC9B69A), "w304102906": (GLASS, 0x9FB7C2), "w144015971": (FRAME, 0xB8A995),
    "w210678674": (FRAME, 0xC4B6A1), "w144124767": (GLASS, 0xA9BFCA), "w143834539": (GLASS, 0xB4C2C8), "w143830547": (PUNCHED, 0xCDB898, 22),
    "w159959831": (FRAME, 0xD8D0C2), "w75684995": (PUNCHED, 0xC8B092), "w159959827": (PUNCHED, 0xB58B7A), "w210307636": (PIERS, 0xE3DED2),
    "w144126594": (FRAME, 0xC7B59B), "w220527044": (FRAME, 0xCFC6B6), "w210679944": (FRAME, 0xCFC6B6), "w159142371": (PUNCHED, 0xB9A58E),
    "w210680523": (PUNCHED, 0xCDB58F, 14), "w159959828": (PUNCHED, 0x9A5F45), "w210679106": (FRAME, 0xBFB4A4), "w151989532": (PUNCHED, 0xB9A58C),
    "w210680531": (PUNCHED, 0xC8B08C, 12), "w216923153": (GLASS, 0x9DB5BF), "w210680704": (GLASS, 0x8FA6B2), "w312634710": (GLASS, 0xD4DDE0),
    "w159798681": (FRAME, 0xA89F92), "w210680553": (FRAME, 0xB9AB98), "w331693155": (GLASS, 0x9DB5BF), "w178936172": (GLASS, 0xB5C2C6),
    "w173328321": (GLASS, 0xB5C2C6), "w173328331": (GLASS, 0xB5C2C6), "w178936175": (FRAME, 0xB7AD9D), "w173328351": (FRAME, 0xB7AD9D),
    "w173328326": (FRAME, 0xC7BCAA), "w158621274": (PUNCHED, 0xC5B8A3), "w173328372": (GLASS, 0xA6BAC2), "w285863488": (FRAME, 0xB7A48F),
    "w173328304": (STEEL, 0x7A4F3C), "w205124174": (FRAME, 0xC9BDA9), "w205124172": (FRAME, 0xC9BDA9), "w509906353": (PUNCHED, 0xD9CFBB),
    "w357501101": (GLASS, 0x3F8F8C), "w153567401": (GLASS, 0x8FB0B5), "w173328373": (GLASS, 0x9FB6C0), "w173328363": (GLASS, 0xB3C2C4),
    "w173328309": (PUNCHED, 0xC6AE8E), "w144126597": (GLASS, 0x7F98A3), "w153735900": (PUNCHED, 0xC9BDA6), "w508827814": (GLASS, 0xA9BDC6),
    "w212016122": (FRAME, 0xC8C0B4), "w173328352": (FRAME, 0xC3B7A5), "w351479126": (GLASS, 0x7D9098), "w151974818": (FRAME, 0xBFB7AA),
    "w150407241": (PIERS, 0xCFC8B8), "w153291615": (FRAME, 0xCABFAE), "w153567403": (PIERS, 0xCBBDA3), "w1361811949": (GLASS, 0xA3B5BB),
    "w285867424": (FRAME, 0x8A7A68), "w330309811": (GLASS, 0x9FB3BB), "w153320989": (GLASS, 0x9DB1B9), "r17460539": (PUNCHED, 0xF0EEE6),
    "w127107027": (PIERS, 0x878262), "w153320986": (GLASS, 0x84A6B5), "w64596068": (STEEL, 0x202427), "w28293211": (PUNCHED, 0xE6D9BD),
    "w118061326": (GLASS, 0x9FB3A6), "w1274706595": (GLASS, 0xC3CCC9), "w147399567": (PUNCHED, 0xC9BFA9), "w144710192": (PUNCHED, 0xCFC6B3),
    "w144710189": (STEEL, 0x2C3032), "w236770799": (STEEL, 0x2C3032), "w147399564": (PUNCHED, 0xE9E4D6, 10), "w235920251": (PIERS, 0x7B5D4B),
    "w839664090": (GLASS, 0xA9C0CC), "w509957160": (GLASS, 0xB4C2C6), "w330745077": (GLASS, 0xA5B9C2), "w95486966": (GLASS, 0x6F8792),
    "w95486958": (STEEL, 0x4F4035), "r15937049": (SLAB, 0xEBEDEB), "w95486962": (SLAB, 0xEBEDEB), "w723250169": (GLASS, 0x8EA6B0),
    "w124865488": (PUNCHED, 0xD2C3A0, 13), "w64391028": (GLASS, 0xCBD5D2), "w124873924": (PUNCHED, 0xCBBFA7), "w124865463": (GLASS, 0x9AB0BA),
    "w127107023": (STEEL, 0x4A4C4C), "w127107024": (STEEL, 0x4A4C4C), "w64391366": (PIERS, 0xC9C4BB), "w64390087": (PIERS, 0x7C8A84),
    "w330309437": (GLASS, 0x9CBCCB), "w116017092": (GLASS, 0x6FAE9F), "w147013355": (GLASS, 0xA6BAC4), "w330879260": (GLASS, 0xA9BFCA),
    "w1006031002": (STEEL, 0x3C4A55), "w95486952": (STEEL, 0x3A2F29), "w127107034": (PIERS, 0xB7AE9C), "w144846547": (PIERS, 0xD9DBD8),
    "w95486950": (SLAB, 0xCFC7B8), "w95486960": (GLASS, 0x8FA9B8), "w136662656": (GLASS, 0xA3B6BF),
    "w676025639": (GLASS, 0xA9BDC7), "w95486949": (GLASS, 0xA2B6BF), "w64888389": (STEEL, 0x6B4A37), "w147397547": (FRAME, 0xCDBFA4),
    "w124434705": (PIERS, 0x8F9B9F), "w137127809": (GLASS, 0xAEBFC6), "w686200364": (PIERS, 0xB08673), "w124873925": (GLASS, 0x6D7F87),
    "w147013360": (GLASS, 0x7F9DB0), "w64888440": (PUNCHED, 0xCBC3B1), "w124865479": (GLASS, 0x8EA7B5),
    "w124865458": (PIERS, 0xD6D2C8), "w147478372": (GLASS, 0x9DB2BD), "w217881356": (PIERS, 0x826E67), "r20449794": (FRAME, 0xB5A58F),
    "w148685510": (GLASS, 0xC3CCCE), "w145814406": (PUNCHED, 0xB9937C), "w124865497": (RIBBON, 0xD5D7D5),
    "w144351493": (PIERS, 0xB98F7C), "w64887962": (GLASS, 0xA5BAC5), "w64391613": (PIERS, 0x3F4344), "w64888258": (PIERS, 0xC7C0AE),
    "w64393495": (PUNCHED, 0xB58C7C, 14), "w73693773": (STEEL, 0x202427), "w64391487": (STEEL, 0x202427), "r17414022": (PUNCHED, 0xC6AC88, 16),
    "w147350208": (PUNCHED, 0xB99583), "w28951633": (PIERS, 0xB9B1A1, 16), "w124865485": (RIBBON, 0xA8322A), "w846471647": (GLASS, 0xA9BDC6),
    "w148882920": (RIBBON, 0x7D4F43), "w509032412": (GLASS, 0x9FB0B8), "w151479984": (GLASS, 0xA2B8C2), "w151371817": (GLASS, 0xA5B3B8),
    "w1013794039": (GLASS, 0xA9B6BB), "w530011771": (GLASS, 0x8D989C), "w147217811": (PUNCHED, 0xA2705A), "w330525225": (GLASS, 0x9DB1B9),
}
ROOFCOL = {"w143830547": 0x7D8B86, "w210680523": 0x6F8F80, "w28951633": 0x7F9C8E, "w64393495": 0x77AC9C, "r17414022": 0x9A8567}
PALE = [0xD8CFBF, 0xC7BFB2, 0xB9A995, 0xE0D9CC, 0xC4B49C, 0xB48A70]
BLUE = [0x9DB8C4, 0xAEBFC6, 0x8AA6B3, 0xC2CCCE, 0x7F97A3]
OLD = [0xB0785A, 0xC8A67C, 0x9A5F4B, 0xD4C09C, 0xC9BEA8]
LOW = [0xA8674F, 0xB57A5E, 0xC9B697, 0xB9A78F, 0xA0705A, 0xCDBFA9, 0x9B948A, 0xD6CBB8, 0xAC7C68, 0x967063, 0xC4BCAE, 0xB18A6E]

# Ground map classes. The colours are in src/landmarks/skyline/material.ts.
BLOCK, ROAD, GREEN, SEA, RAIL, ROOF, STONE, SAND, RIVER = 1, 2, 3, 4, 5, 6, 7, 8, 9
WIDTH = {"motorway": 13, "trunk": 13, "primary": 17, "secondary": 15, "tertiary": 12, "residential": 9, "unclassified": 9, "motorway_link": 7, "trunk_link": 7, "primary_link": 8}


# ----------------------------------------------------------------- input ----
def read_osm():
    src, cache = RAW / "osm" / "Chicago.osm.pbf", WORK / "skyline_osm.pkl"
    if cache.exists() and cache.stat().st_mtime > src.stat().st_mtime:
        return pickle.loads(cache.read_bytes())
    import osmium

    wkb, areas, lines = osmium.geom.WKBFactory(), [], []
    keep = ("building", "building:part", "man_made", "natural", "leisure", "landuse", "waterway", "water")

    class H(osmium.SimpleHandler):
        def way(self, w):
            t = dict(w.tags)
            if not ("highway" in t or "railway" in t):
                return
            p = [(n.lon, n.lat) for n in w.nodes if n.location.valid()]
            if len(p) > 1 and max(q[0] for q in p) > W and min(q[0] for q in p) < E and max(q[1] for q in p) > S and min(q[1] for q in p) < N:
                lines.append((shapely.LineString(p), t))

        def area(self, a):
            t = dict(a.tags)
            if not any(k in t for k in keep):
                return
            try:
                g = shapely.from_wkb(wkb.create_multipolygon(a))
            except Exception:  # noqa: BLE001 - broken outlines are skipped
                return
            if g.intersects(shapely.box(W, S, E, N)):
                areas.append((("w" if a.from_way() else "r") + str(a.orig_id()), g, t))

    H().apply_file(str(src), locations=True, idx="flex_mem")

    def proj(c):
        x, y = ll_to_local(c[:, 0], c[:, 1])
        return np.stack([x, y], 1)

    out = {"areas": [(i, shapely.transform(g, proj), t) for i, g, t in areas], "lines": [(shapely.transform(g, proj), t) for g, t in lines]}
    cache.write_bytes(pickle.dumps(out, protocol=5))
    return out


def num(s):
    m = re.match(r"\s*([\d.]+)\s*('|ft)?", str(s or ""))
    return float(m[1]) * (0.3048 if m[2] else 1) if m else 0.0


def height(t):
    return num(t.get("height")) or num(t.get("building:levels")) * 3.4


def colour(t):
    s = t.get("building:colour", "")
    named = {"tan": 0xC9B08C, "brown": 0x8A6248, "grey": 0x9A9C9C, "lightgrey": 0xD2D3D0, "black": 0x26292B, "beige": 0xD5C7A9, "white": 0xE9E9E5, "lightbrown": 0xB08F6C, "silver": 0xB9C2C6, "lightblue": 0xA9C4D0}
    return int(s[1:], 16) if re.fullmatch(r"#[0-9a-fA-F]{6}", s) else named.get(s)


def polys(g, least=1.0):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area >= least]


# ------------------------------------------------------------- buildings ----
class Lidar:
    """Roof heights for the first streets beyond the map, where the scan still reaches."""

    def __init__(self):
        import json

        ras = WORK / "ras"
        self.g = json.loads((ras / "grid.json").read_text())
        self.b = np.load(ras / "bmax.npy", mmap_mode="r")
        x0, y1, res = np.load(WORK / "dem_meta.npy")
        self.dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)

    def __call__(self, p):
        g = self.g
        a, b, c, d = p.bounds
        if b < -2600 or c - a > 200:
            return 0
        X, Y = np.meshgrid(np.arange(a, c, 1.0), np.arange(b, d, 1.0))
        X, Y = X.ravel(), Y.ravel()
        m = shapely.contains_xy(p.buffer(-0.5), X, Y)
        if m.sum() < 12:
            return 0
        X, Y = X[m], Y[m]
        z = self.b[np.clip(((g["y1"] - Y) / g["res"]).astype(int), 0, g["h"] - 1), np.clip(((X - g["x0"]) / g["res"]).astype(int), 0, g["w"] - 1)]
        ok = z > -1e8
        if ok.mean() < 0.4:
            return 0
        h = float(np.median(z[ok])) - LAKE_Z - float(self.dem.bilinear(p.centroid.x, p.centroid.y))
        return h if 2 < h < 120 else 0


def stack(poly, h, parts):
    """Slabs that do not overlap in height: [(outline, bottom, top)]. Mapped parts may, which would flicker."""
    P = [(g, num(t.get("min_height")) or num(t.get("building:min_level")) * 3.4, height(t)) for g, t in parts]
    P = [(g, a, b) for g, a, b in P if b - a > 1.5]
    if not P:
        return [(p, 0, h) for p in polys(poly, 4)] if h else []
    cover = shapely.union_all([g for g, a, b in P])
    if cover.area < 0.6 * poly.area:
        P.append((poly, 0, min(h, min(b for g, a, b in P)) or 8))
    cuts = sorted({round(v, 1) for g, a, b in P for v in (a, b)} | {0.0})
    keep = [cuts[0]]
    for c in cuts[1:]:
        if c - keep[-1] > 3.2 or c == cuts[-1]:
            keep.append(c)
    out = []
    for a, b in zip(keep, keep[1:]):
        m = (a + b) / 2
        g = [q for q, lo, hi in P if lo < m < hi]
        if g:
            out += [(p, a, b) for p in polys(shapely.union_all(g).buffer(0.4, join_style="mitre").buffer(-0.4, join_style="mitre"), 10)]
    # One slab above another with the same outline is one slab.
    res = []
    for p, a, b in out:
        for i, (q, c, d) in enumerate(res):
            if abs(d - a) < 0.2 and q.symmetric_difference(p).area < 0.06 * p.area:
                res[i] = (q, c, b)
                break
        else:
            res.append((p, a, b))
    return res


def rows_of(gs):
    """Houses that stand wall to wall or nearly so, as a few long blocks: [(outline, share of it that is built)]."""
    u = shapely.union_all([g.buffer(1.7, join_style="mitre") for g in gs]).buffer(-1.7, join_style="mitre")

    def split(p, depth=0):
        r = p.minimum_rotated_rectangle
        if p.area / r.area > 0.62 or p.area < 260 or depth > 7:
            return [p]
        e = np.array(r.exterior.coords)
        a = max(e[1] - e[0], e[2] - e[1], key=lambda v: np.hypot(*v))
        a, c = a / np.hypot(*a), np.array(r.centroid.coords[0])
        t = np.array([-a[1], a[0]]) * 1e4
        half = shapely.Polygon([c - t, c + t, c + t - a * 1e4, c - t - a * 1e4])
        return [w for q in (p.intersection(half), p.difference(half)) for k in polys(q, 60) for w in split(k, depth + 1)]

    return [q for p in polys(u, 60) for q in split(p)]


def main():
    osm = read_osm()
    log("areas", len(osm["areas"]), "lines", len(osm["lines"]))
    have = pickle.loads((WORK / "buildings2.pkl").read_bytes())
    drawn = {str(b["id"]) for b in have}
    region = content_polygon()
    lidar = Lidar()
    parts = [(i, g, t) for i, g, t in osm["areas"] if "building:part" in t]
    ptree = shapely.STRtree([g for _i, g, _t in parts])
    hand = shapely.union_all([g for i, g, _t in osm["areas"] if i in HAND]).buffer(1)
    slabs, low, seen = [], [], []

    todo = [(i, g, t) for i, g, t in osm["areas"] if t.get("building") not in (None, "no", "roof", "construction") and i not in HAND and i not in drawn and not region.intersects(g)]
    todo.sort(key=lambda q: -q[1].area)
    geo = [g for _i, g, _t in todo]
    tree = shapely.STRtree(geo)
    for k, (i, g, t) in enumerate(todo):
        x, z = g.centroid.x, -g.centroid.y
        if hand.contains(g.centroid) or not (-3450 < x < 5200 and z < 6350) or t.get("location") == "underground":
            continue
        # An outline inside a larger building is a part of it that somebody mapped as a building.
        if any(o < k and todo[o][0] in LOOK for o in tree.query(g.centroid, predicate="intersects")):
            continue
        sub = [(parts[q][1], parts[q][2]) for q in ptree.query(g.buffer(1), predicate="intersects") if parts[q][0] != i and parts[q][1].intersection(g.buffer(1)).area > 0.6 * parts[q][1].area]
        h = height(t)
        top = max([h] + [height(u) for _g, u in sub])
        seed = int(re.sub(r"\D", "", i)) % 251
        if top < TALL:
            h = lidar(g) or top or (3.4 if g.area < 70 else 8 if g.area < 200 else 10 if g.area < 700 else 13)
            low.append((g, h, seed, colour(t)))
            continue
        st, col, tip = PLAIN, 0, 0
        if i in LOOK:
            st, col, *r = LOOK[i]
            tip = r[0] if r else 0
        else:
            mat, year, c = t.get("building:material", ""), num(t.get("start_date")), colour(t)
            r = seed / 251
            st = GLASS if mat == "glass" or year > 2003 else PUNCHED if 0 < year < 1945 or mat in ("brick", "limestone", "stone") else FRAME if r < 0.55 else GLASS if r < 0.72 else PIERS if r < 0.86 else PUNCHED
            col = c or (BLUE if st == GLASS else OLD if st == PUNCHED else PALE)[seed % 5]
        s = stack(g, top if not sub else h, sub)
        hi = max(b for _p, _a, b in s)
        for p, a, b in s:
            crown = i == "w147350208" and a >= 274  # the lit glass cylinders on 311 South Wacker
            mast = p.area < 45 and b - a > 9
            slabs.append((p, a, b, LANTERN if crown else METAL if mast else st, 0xF4F6EE if crown else 0xD4D6D4 if mast else col, seed, tip if b == hi else 0, ROOFCOL.get(i, 0)))
        seen.append((top, t.get("name")))
    log("towers", len(seen), "slabs", len(slabs), "low buildings", len(low))

    # ------------------------------------------------------------ outlines --
    xy, rn, y0, y1, st, rgb, sd, tip, tcol = [], [], [], [], [], [], [], [], []
    tri = 0

    def put(p, a, b, style, col, seed, tp=0, tc=0, tol=1.0):
        nonlocal tri
        q = p.simplify(tol)
        if q.is_empty or q.geom_type != "Polygon":
            q = p
        c = np.array(shapely.orient_polygons(shapely.Polygon(q.exterior)).exterior.coords)[:-1]
        if len(c) > 60:
            c = np.array(shapely.orient_polygons(shapely.Polygon(p.simplify(3).exterior)).exterior.coords)[:-1]
        xy.append(np.stack([(c[:, 0] - CX) / UNIT, (-c[:, 1] - CZ) / UNIT], 1).round().astype(np.int16))
        rn.append(len(c)); y0.append(round(a * 10)); y1.append(round(b * 10)); st.append(style)
        rgb.append([(col >> s) & 255 for s in (16, 8, 0)]); sd.append(seed); tip.append(tp)
        tcol.append([(tc >> s) & 255 for s in (16, 8, 0)])
        tri += len(c) * (3 if tp else 2) + (0 if tp else len(c) - 2)

    for p, a, b, style, col, seed, tp, tc in slabs:
        put(p, a, b, style, col, seed, tp, tc, 0.8 if b - a > 30 else 1.6)
    towers = tri
    # Larger low buildings keep their outline, small ones become boxes, the smallest are only painted on the ground.
    box, paint, west = [], [], []

    def block(g, h, seed):
        r = g.minimum_rotated_rectangle
        e = np.array(r.exterior.coords)
        u, v = e[1] - e[0], e[2] - e[1]
        lu, lv = np.hypot(*u), np.hypot(*v)
        f = np.sqrt(max(0.45, g.area / r.area))
        box.append((r.centroid.x, -r.centroid.y, lu * f / 2, lv * f / 2, np.arctan2(u[1], u[0]) % np.pi, h, seed % len(LOW), seed))

    for g, h, seed, c in low:
        x, z = g.centroid.x, -g.centroid.y
        near = z < 3450 and x > -350  # what the beach, the rooftops and a jetpack look down on
        paint.append((g, seed))
        if near and (h > 17 or g.area > 1500) or h > 30 and x > -1200 or z < 4700 and x > 300 and g.area > 3500:
            put(max(polys(g), key=lambda q: q.area), 0, h, PUNCHED if h > 9 else PLAIN, c or LOW[seed % len(LOW)], seed, tol=2.2)
        elif near and g.area > 60 or z < 4700 and x > -350 and h > 11 and g.area > 330:
            block(g, h, seed)
        elif x <= -350 and z < WEST and g.area > 45:
            west.append((g, h))
    # West of the river there are thousands of houses: whole rows become one block.
    tall_w = shapely.STRtree([g for g, _h in west])
    for n, p in enumerate(rows_of([g for g, _h in west])):
        k = tall_w.query(p, predicate="intersects")
        w = [west[i][0].area for i in k]
        block(p, float(np.average([west[i][1] for i in k], weights=w)) if len(k) else 8, (n * 37) % 251)
    log("outlines", len(rn), "triangles", tri, f"(towers {towers})", "boxes", len(box), "triangles", len(box) * 10)

    # ---------------------------------------------------------------- land --
    water = [g for _i, g, t in osm["areas"] if (t.get("natural") == "water" or t.get("waterway") == "riverbank" or t.get("water") in ("river", "lake", "canal", "harbour")) and "building" not in t and t.get("intermittent") != "yes"]
    ways = pickle.loads((WORK / "lake_ways.pkl").read_bytes())
    shore = [shapely.LineString(np.stack(ll_to_local([q[0] for q in p], [q[1] for q in p]), 1)) for _i, p, _t in ways if len(p) > 1]
    frame = shapely.box(GX, -(GZ + GH * GRES), GX + GW * GRES, -GZ)
    cells = [c for c in shapely.polygonize([shapely.node(shapely.union_all([*[s.intersection(frame.buffer(500)) for s in shore], frame.buffer(400).exterior]))]).geoms]
    lake = shapely.union_all([c for c in cells if c.contains(shapely.Point(5000, -5000))])
    river = shapely.union_all([g for g in water if g.area > 1500 and g.area < 3e6 and not g.contains(shapely.Point(5000, -5000))])
    land = frame.difference(lake).difference(river.buffer(0.1))
    walls = [g for _i, g, t in osm["areas"] if t.get("man_made") in ("breakwater", "pier", "groyne") and g.area > 200 and g.intersects(frame) and not region.contains(g)]
    log("lake", f"{lake.intersection(frame).area / 1e6:.1f} km2", "river", f"{river.intersection(frame).area / 1e6:.2f} km2", "land", f"{land.area / 1e6:.1f} km2", "walls", len(walls))

    G = np.zeros((GH, GW), np.uint8)

    def fill(gs, v):
        for g in gs:
            for p in polys(g):
                q = [np.round(np.stack([(np.array(r.coords)[:, 0] - GX) / GRES - 0.5, (-np.array(r.coords)[:, 1] - GZ) / GRES - 0.5], 1) * 16).astype(np.int32) for r in [p.exterior, *p.interiors]]
                cv2.fillPoly(G, q, v, cv2.LINE_8, 4)

    fill([land], BLOCK)
    fill([g for _i, g, t in osm["areas"] if t.get("leisure") in ("park", "garden", "pitch", "golf_course", "dog_park") or t.get("landuse") in ("grass", "recreation_ground", "cemetery", "village_green") or t.get("natural") in ("wood", "grassland", "scrub")], GREEN)
    fill([g for _i, g, t in osm["areas"] if t.get("natural") == "beach"], SAND)
    fill([g for _i, g, t in osm["areas"] if t.get("landuse") == "railway"], RAIL)
    for g, t in osm["lines"]:
        if t.get("tunnel") in ("yes", "building_passage") or num(t.get("layer")) < 0 or str(t.get("layer", "0")).startswith("-"):
            continue
        w = 5 if t.get("railway") == "rail" else WIDTH.get(t.get("highway"), 0)
        if w:
            q = np.round(np.stack([(np.array(g.coords)[:, 0] - GX) / GRES - 0.5, (-np.array(g.coords)[:, 1] - GZ) / GRES - 0.5], 1) * 16).astype(np.int32)
            cv2.polylines(G, [q], False, RAIL if t.get("railway") == "rail" else ROAD, max(1, round(w / GRES)), cv2.LINE_8, 4)
    fill([g for g, _s in paint if g.area > 40], ROOF)
    # Street trees and back yards outside the Loop, as green dots.
    rnd = np.random.default_rng(4)
    for g, t in osm["lines"]:
        if t.get("highway") in ("residential", "tertiary") and g.length > 40:
            for d in np.arange(6, g.length, 11):
                a, b = g.interpolate(d), g.interpolate(d + 1)
                nx, ny = -(b.y - a.y), b.x - a.x
                for k in (-8.5, 8.5):
                    c, r = int((a.x + nx * k - GX) / GRES), int((-(a.y + ny * k) - GZ) / GRES)
                    if rnd.random() < (0.75 if a.x < 700 else 0.3) and 0 <= c < GW and 0 <= r < GH and G[r, c] in (BLOCK, ROOF):
                        G[r, c] = GREEN
    yard = (G == BLOCK) & (rnd.random(G.shape) < 0.42) & (np.arange(GW)[None, :] * GRES + GX < 500)
    G[yard] = GREEN
    fill(walls, STONE)
    fill([river.buffer(6)], RIVER)
    fill([lake.intersection(frame).difference(shapely.union_all(walls))], SEA)
    # Harbor walls stand a little out of the water; wide piers are land.
    thin = [w for w in walls if w.buffer(-9).is_empty]
    for w in thin:
        for p in polys(w.difference(region.buffer(-90)).difference(land), 60):
            put(p, -8, -3.3, PLAIN, 0xB3AEA4, 1, tol=2)
    # The land without the river, cut into cells so that it can follow the ground. Edges on cell borders get no wall.
    solid = shapely.union_all([land, *[w.buffer(1) for w in walls if w not in thin]]).intersection(frame).difference(region).buffer(-1.5).buffer(1.5).simplify(2.5)
    lx, ln, lk = [], [], []
    x = GX
    rows = [*range(GZ - GZ % CELL, FLAT - CELL, CELL), 2944, 3328, 3840, 4352, 4864, 5376, 5888, 6400, 6912]
    for z0, z1 in zip(rows, rows[1:]):
        size = CELL if z1 <= 2944 else 4 * CELL
        for x in range(GX, GX + GW * GRES, size):
            for p in polys(solid.intersection(shapely.box(x, -z1, x + size, -z0)), 60):
                p = shapely.orient_polygons(p)
                for n, r in enumerate([p.exterior, *[h for h in p.interiors if shapely.Polygon(h).area > 400]]):
                    c = np.array(r.coords)[:-1]
                    lx.append(np.stack([(c[:, 0] - CX) / UNIT, (-c[:, 1] - CZ) / UNIT], 1).round().astype(np.int16)); ln.append(len(c)); lk.append(1 if n else 0)
    log("land pieces", len(ln), "corners", sum(ln), "walls", len(thin))
    # Where the sheet of water ends: on the border of the map over land, and 60 m inside it over the lake.
    q = np.array(region.exterior.coords)[:-1]
    south = sorted((a, -b) for a, b in q if b < -1900)
    ne = max(((a, -b) for a, b in q if b > 1000), key=lambda c: c[0] + c[1])  # the corner off Belmont
    (ax, az), (bx, bz) = south[-2], south[-1]
    on = lambda z: bx + (ne[0] - bx) * (bz - z) / (bz - ne[1]) - 60
    zl = az + (bz - az) * (2680 - ax) / (bx - ax)
    edge = np.array([*south[:-1], (2680, zl), (2680, zl - 62), (on(zl - 62), zl - 62), (on(GZ), GZ)], np.float32)

    B = np.array([b[:4] for b in box])
    data = pack({
        "xy": np.concatenate(xy).ravel(), "rn": np.array(rn, np.uint8), "y0": np.array(y0, np.int16), "y1": np.array(y1, np.int16), "st": np.array(st, np.uint8),
        "rgb": np.array(rgb, np.uint8).ravel(), "sd": np.array(sd, np.uint8), "tip": np.array(tip, np.uint8), "tcol": np.array(tcol, np.uint8).ravel(),
        "bx": np.stack([(B[:, 0] - CX) / UNIT, (B[:, 1] - CZ) / UNIT, B[:, 2] / 0.1, B[:, 3] / 0.1], 1).round().astype(np.int16).ravel(),
        "ba": np.array([b[4] / np.pi * 256 for b in box]).round().astype(int).__mod__(256).astype(np.uint8), "bh": np.array([min(255, b[5] * 4) for b in box]).round().astype(np.uint8),
        "bc": np.array([b[6] for b in box], np.uint8), "bs": np.array([b[7] for b in box], np.uint8), "low": np.array(LOW, np.uint32),
        "lx": np.concatenate(lx).ravel(), "ln": np.array(ln, np.uint16), "lk": np.array(lk, np.uint8), "edge": edge.ravel(), "ground": G.ravel(),
    }, {"cell": CELL, "cx": CX, "cz": CZ, "unit": UNIT, "gx": GX, "gz": GZ, "gres": GRES, "gw": GW, "gh": GH, "y": STREET_Y})
    (OUT / "skyline.bin").write_bytes(data)
    log("skyline.bin", f"{len(data) / 1000:.0f} KB")


if __name__ == "__main__":
    main()
