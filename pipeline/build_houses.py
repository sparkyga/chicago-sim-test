"""How the ordinary buildings are dressed: which ones were built as a row, of what material and brick, what the shops sell, and
the number on the front door.

Real: year, height, storeys, outline, which walls touch, the kind of shop, most house numbers, wood or brick for most homes (homes.py). Inferred: the
material of all others, and the colour of the brick, by year
and by part of the city (red pressed brick of the 1880s in Lincoln Park and Old Town, brown and buff of the 1910s further west and
north). Reads buildings2.pkl and osm.pkl and writes public/data/houses.bin beside the chunks, in the
order of the buildings in them. Run it after write_chunks.py; the game falls back to a lottery where the two do not match. Houses that
only the chunks know, because somebody built them from a newer list, are taken over from there: without address, but with all the rest.
What changed since the first map comes from today.json, see renew_find.py, and what the shops sell today from trades.json, see trades.py.
"""
import gzip
import json
import pickle
import re
import struct
import sys
import zlib
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from binfmt import pack
from classes import PLATFORM
from common import OUT, WORK, log

GARAGE, FRAME, BRICK, GREYSTONE, COURTYARD, STORE, MODERN = range(7)
# Must match TRADES in src/world/build/look.ts.
TRADES = "none tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery".split()
KIND = [  # (key, values, trade), first match wins
    ("cuisine", "mexican tex-mex taco", "taqueria"), ("cuisine", "pizza", "pizza"), ("cuisine", "sushi ramen thai chinese korean asian japanese vietnamese noodle", "noodles"),
    ("amenity", "bar pub nightclub", "tavern"), ("amenity", "cafe ice_cream", "cafe"), ("amenity", "restaurant fast_food", "restaurant"), ("amenity", "bank", "bank"),
    ("amenity", "dentist clinic doctors pharmacy", "dentist"), ("amenity", "veterinary", "pet"), ("shop", "dry_cleaning", "cleaner"), ("shop", "laundry", "laundry"),
    ("shop", "hairdresser tattoo", "hair"), ("shop", "beauty cosmetics massage", "nails"), ("shop", "clothes shoes fashion_accessories second_hand boutique bag", "clothes"),
    ("shop", "convenience supermarket deli greengrocer butcher cheese health_food", "grocer"), ("shop", "bakery pastry confectionery chocolate", "bakery"), ("shop", "coffee tea", "cafe"),
    ("shop", "books stationery comics copyshop music", "books"), ("shop", "hardware houseware paint doityourself", "hardware"), ("shop", "florist garden_centre", "florist"),
    ("shop", "alcohol wine tobacco e-cigarette cannabis", "liquor"), ("shop", "optician", "optician"), ("shop", "mobile_phone electronics computer", "phone"),
    ("shop", "furniture bed interior_decoration carpet kitchen antiques", "furniture"), ("office", "", "realty"), ("shop", "tailor", "tailor"), ("shop", "pet pet_grooming", "pet"),
    ("shop", "bicycle", "bike"), ("leisure", "fitness_centre sports_centre", "gym"), ("shop", "jewelry watches", "jeweler"), ("shop", "art frame gift toys", "gallery"),
]


# Walls that carry hand-made signs were painted by lot when those were made. The same lot, in the colours of today's palette.
LOT = {1: range(9), 2: (0, 1, 3, 2, 8, 4, 1, 6, 2), 3: range(4), 4: (3, 6, 0, 7, 1), 5: (0, 8, 1, 7, 4, 7), 6: (0, 1, 3, 4, 5, 6, 0), 7: range(5), 8: range(4), 9: range(4), 10: range(4), 11: range(5), 12: range(4), 13: range(4), 14: range(2), 15: range(2)}


def trade(t):
    for k, v, name in KIND:
        if k in t and (not v or any(q in v.split() for q in t[k].split(";"))):
            return TRADES.index(name)
    return 0


def dice(*key):
    """A stable number from 0 to 1 for anything."""
    return zlib.crc32(repr(key).encode()) / 0xFFFFFFFF


def part_of_city(e, n):
    """0 the west and north with cottages and two-flats, 1 Lakeview and the middle, 2 Lincoln Park, DePaul and Old Town, 3 along the lake and the Gold Coast."""
    if e > 900 + (-n) * 0.25 or n < -1000 and e > 900:
        return 3
    if n < 1300 and e > -900:
        return 2
    return 1 if e > -1500 else 0


CIVIC, CANOPY = 9, 15
# What a public building is, in the order of PUBLIC in src/world/build/look.ts.
PUBLIC = [("fire_station", 5), ("library", 4), ("university college dormitory", 3), ("hospital clinic", 2), ("school", 1)]


def number(b):
    """The house number: from the map, else from the city's records, else counted from the grid: 800 to the mile, north from Madison and
    west and east from State, even on the north and west sides of a street."""
    for s in (b["tags"].get("addr:housenumber"), (b["city"] or {}).get("label_hous")):
        m = re.match(r"\d+", s or "")
        if m and 0 < int(m[0]) < 10000:
            return int(m[0])
    f = b["flags"].get((0, 0, 0))
    k = [i for i in range(len(f)) if f[i] & 4] if f is not None else []
    if not k:
        return 0
    c = shapely.get_coordinates(b["parts"][0][0][0].exterior)
    (x, y), (u, v) = c[k[0]], c[k[0] + 1]
    out = np.array([v - y, x - u]) / max(1e-6, np.hypot(v - y, x - u))  # the way the door looks
    n, even = (0.4958 * y + 2091.6, out[0] > 0) if abs(out[0]) > 0.35 else (abs(822.2 - 0.4979 * x), out[1] < 0)
    n = int(n)
    return max(1, n + (n % 2 if even else 1 - n % 2))


def pick(r, *share):
    """Index by shares that need not add up to one."""
    r *= sum(share)
    for i, s in enumerate(share):
        r -= s
        if r <= 0:
            return i
    return len(share) - 1


def unpack(path):
    raw = path.read_bytes()
    raw = gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw
    n = struct.unpack("<I", raw[4:8])[0]
    head = json.loads(raw[8:8 + n])["a"]
    return lambda k: np.frombuffer(raw, "<" + head[k][0], head[k][2], 8 + n + head[k][1]) if k in head else np.zeros(0, int)


def from_block(a, b, cx, cz, name):
    """What a chunk says of its building b, in the words of buildings2.pkl."""
    q0, q1 = int(a("bp0")[b]), int(a("bp0")[b + 1])
    s, e = (int(a("rv0")[r]) for r in (a("pr0")[q0], a("pr0")[q0] + 1))
    xy, y, g = a("vxy").reshape(-1, 2)[s:e] * 0.01, a("byear"), float(a("bgmed")[b]) * 0.01
    ends, poly = np.roll(xy, -1, 0), shapely.Polygon([(cx + x, -(cz + z)) for x, z in xy])
    return {"id": name, "poly": poly if poly.is_valid else poly.buffer(0), "parts": [([poly],)], "flags": {(0, 0, 0): a("vf")[s:e]} if poly.is_valid else {}, "tags": {}, "city": None, "h": float(a("pz1")[q0:q1].max()) * 0.01 - g, "gmed": g,
            "year": int(y[b]) + 1800 if len(y) and y[b] else 0, "levels": float(a("bfl")[b]), "style": int(a("bstyle")[b]), "roof": True if a("proof")[q0] >= 0 else None,
            "front": float(np.hypot(*(ends - xy).T)[(a("vf")[s:e] & 3) == 2].sum()), "seed": int(a("bseed")[b])}


def main():
    from today import record, update

    B = update(pickle.loads((WORK / "buildings2.pkl").read_bytes()))  # with what renew.py put into the chunks
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    man = json.loads((OUT / "manifest.json").read_text())
    # ---- which houses are in which chunk, in their order there ----
    nx, nz, size_, x0, z0 = man["nx"], man["nz"], man["chunk"], man["x0"], man["z0"]
    blocks = {(i, j): unpack(OUT / "c" / f"{i}_{j}.bin") for i, j, *_ in man["chunks"]}
    cell = defaultdict(list)
    for k, b in enumerate(B):
        c = b["poly"].centroid
        cell[int((-c.y - z0) // size_) * nx + int((c.x - x0) // size_)].append(k)
    known, seq = len(B), {}
    went = defaultdict(set)
    for g in record()[0]:
        went[tuple(g["b"][:2])].add(g["b"][2])
    for (i, j), a in sorted(blocks.items()):
        want, got, p, s = cell.get(j * nx + i, []), a("bseed"), 0, []
        first = [n for n in range(len(got) + len(went[i, j])) if n not in went[i, j]]  # the number each had before houses went: its lots are drawn by it
        for b, seed in enumerate(got):
            q = next((n for n in range(p, len(want)) if B[want[n]]["seed"] == seed), None)
            if q is None:
                s.append(len(B))
                B.append(from_block(a, b, x0 + (i + 0.5) * size_, z0 + (j + 0.5) * size_, f"{i}_{j}_{first[b]}"))
            else:
                s.append(want[q])
                p = q + 1
        seq[j * nx + i] = s
    log("houses only the chunks know", len(B) - known, "and that no chunk has", known - sum(1 for s in seq.values() for q in s if q < known))
    geo = np.array([b["poly"] for b in B], object)
    tree = shapely.STRtree(geo)
    area = shapely.area(geo)
    h = np.array([b["h"] for b in B])
    yr = np.array([b["year"] for b in B])
    lv = np.array([b["levels"] or 0 for b in B])
    st = np.array([b["style"] for b in B])
    top = np.array([b["gmed"] for b in B]) + h
    pitched = np.array([b["roof"] is not None for b in B])
    fronted = np.array([b["front"] > 0 for b in B])
    # ---- rows: neighbours with the same year, height and size, touching or a gangway apart ----
    up = list(range(len(B)))

    def root(i):
        while up[i] != i:
            up[i] = up[up[i]]
            i = up[i]
        return i

    home = np.isin(st, (FRAME, BRICK, GREYSTONE, MODERN)) & fronted
    a, t = tree.query(geo, predicate="dwithin", distance=2.6)
    m = (a < t) & home[a] & home[t] & ((st[a] == MODERN) == (st[t] == MODERN)) & (pitched[a] == pitched[t])
    a, t = a[m], t[m]
    gap = shapely.distance(geo[a], geo[t])
    ratio = np.maximum(area[a], area[t]) / np.maximum(1, np.minimum(area[a], area[t]))
    known = (yr[a] == yr[t]) & (yr[a] > 0)
    like = np.where(known, (np.abs(top[a] - top[t]) < 0.9) & (ratio < 1.22), (np.abs(top[a] - top[t]) < 0.3) & (ratio < 1.1) & (gap < 0.5) & ((yr[a] == 0) | (yr[t] == 0)))
    for i, j in zip(a[like], t[like]):
        i, j = root(i), root(j)
        if i != j:
            up[max(i, j)] = min(i, j)
    group = np.array([root(i) for i in range(len(B))])
    size = Counter(group.tolist())
    log("rows of two or more", sum(1 for v in size.values() if v > 1), "with", sum(v for v in size.values() if v > 1), "houses, longest", max(size.values()))
    # ---- shops ----
    pts = [(x, y, trade(t)) for _i, x, y, t in osm["nodes"]]
    pts = [p for p in pts if p[2]]
    q, w = tree.query(shapely.points([(x, y) for x, y, _ in pts]), predicate="dwithin", distance=1.5)
    sells = defaultdict(Counter)
    for i, j in zip(q, w):
        sells[int(j)][pts[int(i)][2]] += 1
    every = [(x, y) for _i, x, y, t in osm["nodes"] if "shop" in t or "office" in t or t.get("amenity") in (
        "restaurant", "bar", "cafe", "fast_food", "bank", "pharmacy", "pub", "ice_cream", "nightclub", "dentist", "clinic", "veterinary") or t.get("leisure") == "fitness_centre"]
    tenants = Counter(tree.query(shapely.points(every), predicate="dwithin", distance=1.5)[1].tolist())
    inside, pumps = {}, set()
    for _i, g, t in osm["areas"]:
        if t.get("amenity") in ("school", "hospital", "clinic", "university", "college", "library", "fire_station"):
            for i in tree.query(g, predicate="intersects"):
                inside.setdefault(int(i), t["amenity"])
        elif t.get("amenity") == "fuel":
            pumps.update(tree.query(g, predicate="dwithin", distance=8).tolist())
    # Buildings that other modules hang things on keep the look they were made for.
    hung = re.findall(r"^\s*\[(-?[\d.]+), (-?[\d.]+)\]", (Path(__file__).resolve().parents[1] / "src/world/hung.ts").read_text(), re.M)
    made = set(tree.query(shapely.points([(float(x), -float(z)) for x, z in hung]), predicate="intersects")[1].tolist()) if hung else set()
    log("buildings with hand-made things on them", len(made))
    # What the county knows: a home of wood or of brick, see homes.py.
    known_walls, homes = {}, Path(__file__).resolve().parent / "homes.json"
    if homes.exists():
        rec = json.loads(homes.read_text())
        for q, i in zip(*tree.query(shapely.points([(x, -z) for x, z, _ in rec]), predicate="intersects").tolist()):
            known_walls[i] = rec[q][2]
    log("homes whose walls the county knows", len(known_walls))
    # What the city's licenses say is sold there today, see trades.py.
    licensed, shops = {}, Path(__file__).resolve().parent / "trades.json"
    if shops.exists():
        rec = json.loads(shops.read_text())
        for q, i in zip(*tree.query(shapely.points([(x, -z) for x, z, _t, _n in rec]), predicate="intersects").tolist()):
            licensed.setdefault(i, rec[q][2:])
    log("buildings with a licensed shop", len(licensed))
    # ---- material and colour, one decision per row ----
    style, tone, look, sell = st.copy(), np.zeros(len(B), int), np.zeros(len(B), int), np.zeros(len(B), int)
    for i, b in enumerate(B):
        g = int(group[i])
        key = B[g]["id"]
        look[i] = zlib.crc32(str(key).encode()) & 0xFFFF
        o = trade(b["tags"])
        paid = licensed.get(i, (0, 0))[0]
        sell[i] = paid or o or (sells[i].most_common(1)[0][0] if i in sells else 0)
        # How many shops the map has in it, up to three. Public buildings and canopies have no trade, so the number says what they are.
        sell[i] |= min(3, tenants[i] or (1 if o else 0)) << 5
        if b["style"] == CIVIC:
            tags = {b["tags"].get("building"), b["tags"].get("amenity"), inside.get(i)}
            sell[i] = next((n for w, n in PUBLIC if tags & set(w.split())), 6)
        elif b["style"] == CANOPY:
            sell[i] = 1 if i in pumps else 0
        if i in made:
            sell[i] |= 128
        c = geo[g].centroid
        part, y, s = part_of_city(c.x, c.y), int(yr[g]), st[g]
        if i in made:
            s = st[i]
        elif s in (FRAME, BRICK, GREYSTONE):
            hh, r = h[g], dice(key, "material")
            if y >= 1940:
                s = BRICK
            elif pitched[g] and hh < 11.5:
                s = FRAME if r < (0.72, 0.6, 0.42, 0.1)[part] else BRICK
            elif hh < 7.2 and size[g] < 4:
                s = FRAME if r < (0.4, 0.3, 0.15, 0.0)[part] else BRICK
            elif hh > 7.2 and (1884 <= y <= 1914 or y == 0 and r < 0.35):
                s = GREYSTONE if dice(key, "stone") < (0.12, 0.26, 0.2, 0.3)[part] else BRICK
            else:
                s = BRICK
            if i in known_walls:
                s = FRAME if known_walls[i] == 1 else GREYSTONE if s == GREYSTONE else BRICK
        style[i] = s
        r = dice(key, "tone")
        if s in (BRICK, STORE, COURTYARD):  # red, deep red, brown red, orange red | brown, plum | buff, cream, tan
            old = 0 < y < 1902 or y == 0 and part >= 2
            if old:
                w = [(5, 3, 3, 3, 1, 1, 1, 1, 1), (6, 4, 3, 3, 1, 1, 1, 1, 1), (8, 5, 4, 4, 1, 2, 1, 0.5, 0.5), (7, 5, 5, 2, 2, 2, 1, 1, 1)][part]
            elif 0 < y < 1932 or y == 0:
                w = (3, 2, 4, 2, 5, 3, 4, 3, 3)
            else:
                w = (3, 1, 2, 4, 3, 1, 4, 5, 5)
            tone[i] = pick(r, *w)
        else:
            tone[i] = int(r * 254)
        if i in made and s in LOT:
            tone[i] = LOT[s][b["seed"] * 7919 % len(LOT[s])]
    log("styles before", np.bincount(st, minlength=16).tolist())
    log("styles after ", np.bincount(style, minlength=16).tolist())
    log("shops with a known trade", int(((sell & 31) > 0).sum()), "public buildings by kind", np.bincount(sell[st == CIVIC] & 31).tolist(), "canopies over pumps", int((sell[st == CANOPY] & 1).sum()))
    num = np.array([0 if b["style"] in (GARAGE, 14, 15) else number(b) for b in B])
    # Garages carry the number of the house in front of them.
    own, garages = np.flatnonzero((num > 0) & fronted), np.flatnonzero(st == GARAGE)
    num[garages] = num[own[shapely.STRtree(geo[own]).nearest(geo[garages])]]
    log("house numbers", int((num > 0).sum()), "of them on the map or in the records", sum(1 for b in B if b["style"] and (b["tags"].get("addr:housenumber") or (b["city"] or {}).get("label_hous"))))
    # ---- in the order of the chunks ----
    at, order = [0], []
    for k in range(nx * nz):
        order += seq.get(k, [])
        at.append(len(order))
    o = np.array(order)
    rails, plats = [], []
    for (i, j), arr in sorted(blocks.items()):
        # Rails and platforms, for the houses beside them: a chunk knows nothing of what lies in the next one.
        cx, cz = x0 + (i + 0.5) * size_, z0 + (j + 0.5) * size_
        t0, xy = arr("t0").astype(int), arr("txy").reshape(-1, 2) * 0.01
        for a0, a1 in zip(t0, t0[1:]):
            if a1 - a0 > 1:
                rails.append(shapely.LineString([(cx + x, -(cz + z)) for x, z in xy[a0:a1]]))
        di, dk, dxy = arr("di").reshape(-1, 3), arr("dk"), arr("dxy").reshape(-1, 2) * size_ / 65535
        plats += [shapely.Polygon([(cx - size_ / 2 + x, -(cz - size_ / 2 + z)) for x, z in dxy[q]]) for q in di if dk[q[0]] == PLATFORM]
    beside = np.zeros(len(B), int)
    beside[np.unique(tree.query(np.array(rails, object), predicate="dwithin", distance=4.9)[1])] = 16
    beside[np.unique(tree.query(np.array(plats, object), predicate="dwithin", distance=4.4)[1])] += 32
    log("houses beside rails", int((beside & 16 > 0).sum()), "and platforms", int((beside & 32 > 0).sum()))
    blob = pack({"at": np.array(at, np.uint32), "seed": np.array([B[q]["seed"] for q in order], np.uint16), "style": (style + beside)[o].astype(np.uint8), "tone": tone[o].astype(np.uint8),
                 "row": look[o].astype(np.uint16), "trade": sell[o].astype(np.uint8), "num": num[o].astype(np.uint16)})
    (OUT / "houses.bin").write_bytes(blob)
    log("houses.bin", len(blob), "bytes")


if __name__ == "__main__":
    main()
