"""How the ordinary buildings are dressed: which ones were built as a row, of what material and brick, what the shops sell, and
the number on the front door.

Real: year, height, storeys, outline, which walls touch, the kind of shop, most house numbers, and what the county knows of three homes in four (homes.py): wood
or brick, the year where the map has none, flats, cellar, closed porch, garage. Inferred: all this for the others, and the colour of the brick, by year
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


def lot(row, k):
    """The number from 0 to 1 that `dice` in src/world/build/look.ts draws for a row."""
    n = (row * 977 + k * 131 + 7) & 0xFFFFFFFF
    n = ((n ^ (n >> 15)) * 0x2C1B3C6D) & 0xFFFFFFFF
    n = ((n ^ (n >> 12)) * 0x297A2D39) & 0xFFFFFFFF
    return (n ^ (n >> 15)) / 0x100000000


def paged(tree):
    """The buildings that have a page in src/world/book. Their pages were written before the eyes of somebody who saw the lots drawn for them, so these stay."""
    pts = {(float(x), -float(z)) for f in sorted((Path(__file__).resolve().parents[1] / "src/world/book").glob("*.ts")) for x, z in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)[\],]", f.read_text())}
    pts |= {(231.0, -z) for z in (-349, -342, -336, -329, -322, -316, -310, -303, -296, -290)}  # one row in lincolneast.ts is written as a sum
    return set(tree.query(shapely.points(sorted(pts)), predicate="intersects")[1].tolist())


def part_of_city(e, n):
    """0 the west and north with cottages and two-flats, 1 Lakeview and the middle, 2 Lincoln Park, DePaul and Old Town, 3 along the lake and the Gold Coast."""
    if e > 900 + (-n) * 0.25 or n < -1000 and e > 900:
        return 3
    if n < 1300 and e > -900:
        return 2
    return 1 if e > -1500 else 0


CIVIC, CANOPY = 9, 15
HOMES = Path(__file__).resolve().parent / "homes.json"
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


def to_lab(v):
    """A colour as the eye sees it."""
    c = np.array([v >> 16, v >> 8 & 255, v & 255]) / 255
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92) @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]]) / (0.9505, 1, 1.089)
    x, y, z = np.where(c > 0.008856, np.cbrt(c), 7.787 * c + 16 / 116)
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def facing(b):
    """Which way the door looks."""
    f = b["flags"].get((0, 0, 0))
    k = [i for i in range(len(f)) if f[i] & 4] if f is not None else []
    if not k:
        return 0.0, 0.0
    (x, y), (u, v) = shapely.get_coordinates(b["parts"][0][0][0].exterior)[k[0]:k[0] + 2]
    d = max(1e-6, np.hypot(v - y, x - u))
    return (v - y) / d, (x - u) / d


def front(b):
    """Middle, way it looks and length of the wall with the door."""
    f = b["flags"].get((0, 0, 0))
    k = [i for i in range(len(f)) if f[i] & 4] if f is not None else []
    if not k:
        return 0.0, 0.0, 0.0, 0.0, 0.0
    c = shapely.get_coordinates(b["parts"][0][0][0].exterior)
    (x, y), (u, v) = max(((c[i], c[i + 1]) for i in k), key=lambda e: np.hypot(*(e[1] - e[0])))
    d = max(1e-6, np.hypot(v - y, x - u))
    return (x + u) / 2, (y + v) / 2, (v - y) / d, (x - u) / d, d


def kind_of(s, y, wall, part, pitched, h, area, size, key):
    """What a home is made of. The shares are those of 5,900 pages whose walls and year are on record. `wall`: 1 wood, 2 brick or stone, 3 both, 4 plaster, 0 not known."""
    r = dice(key, "material")
    if s in (COURTYARD, STORE):
        return s
    if y >= 1985 or s == MODERN:
        if area > 420 and h > 9 or h > 14.5:
            return MODERN  # of brick or not says its colour, see below
        # Brick, stone, boards, the rest panels: 1,740 pages by decade, record and roof, with half of their panels taken for brick, for of 100 new fronts on street photos of 2022 only 6 have panels.
        # What the county calls wood is often a wooden house behind a front of brick.
        late = 0 if 0 < y < 1998 else 1 if y < 2009 else 2
        brick, stone, wood = ((0.86, 0.05, 0.02), (0.8, 0.05, 0.02), (0.56, 0.07, 0.02))[late] if wall in (0, 2, 4) else ((0.5, 0, 0.45), (0.38, 0, 0.55), (0.2, 0, 0.65))[late] if wall == 1 else ((0.5, 0, 0.42), (0.75, 0.07, 0.05), (0.4, 0, 0.35))[late]
        if pitched and wall in (0, 1) and late:
            brick, wood = brick - 0.1, wood + 0.1
        return BRICK if r < brick else GREYSTONE if r < brick + stone else FRAME if r < brick + stone + wood else MODERN
    if wall == 0:
        if y < 1940 and pitched and h < 11.5:
            wall = 1 if r < (0.72, 0.6, 0.42, 0.1)[part] else 2
        elif y < 1940 and h < 7.2 and size < 4:
            wall = 1 if r < (0.4, 0.3, 0.15, 0.0)[part] else 2
    if r < (0, 0.95 if pitched else 0.8, 0, 0.55 if pitched else 0.2, 0.2)[wall]:
        return FRAME
    stone = 0 if h < 7.2 or y >= 1945 else (0.07, 0.33, 0.17, 0.4)[part] * (1 if 1886 <= y < 1912 else 0.5)
    return GREYSTONE if dice(key, "stone") < stone else BRICK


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
    # ---- what the county knows of a home, see homes.py ----
    yr0, st0 = yr.copy(), st.copy()
    county, book, told = {}, paged(tree), np.zeros(len(B), int)
    if HOMES.exists():
        L = json.loads(HOMES.read_text())
        for q, i in zip(*tree.query(shapely.points([(v[0], -v[1]) for v in L]), predicate="intersects").tolist()):
            if st[i] in (FRAME, BRICK, GREYSTONE, COURTYARD, STORE, MODERN):
                county[i] = dict(zip("walls year new flats cellar porch cars garage".split(), L[q][2:]))
    hung = re.findall(r"^\s*\[(-?[\d.]+), (-?[\d.]+)\]", (Path(__file__).resolve().parents[1] / "src/world/hung.ts").read_text(), re.M)
    made = set(tree.query(shapely.points([(float(x), -float(z)) for x, z in hung]), predicate="intersects")[1].tolist()) if hung else set()

    def outgrown(i):
        """Does the house of the map's year, with the storeys the map gives it, not fill the walls that the survey measured? Then it is gone, though the county does not say that its newer year is that of a new house."""
        P = [(q[2] - (B[i]["gmed"] or 0), sum(g.area for g in q[0])) for q in B[i].get("parts") or [] if len(q) > 2 and q[2] is not None]
        return bool(P) and lv[i] > 0 and (max(t for t, a in P if a >= 0.4 * max(k for _, k in P)) - 1.6) / lv[i] > 5

    # The year where the map has none, and where another house has been built since: also when a house as high as four new floors has no more floors than that on the map, for old ones are lower. A page or a hand-made thing keeps what it was made for.
    for i, v in county.items():
        if v["year"] and i not in book and i not in made and (not yr[i] or v["new"] and yr[i] < 1945 <= v["year"] or yr[i] < 1945 and v["year"] >= 1985 and outgrown(i) or yr[i] < 1945 and v["year"] >= 1990 and h[i] >= 13.4 and lv[i] <= 4):
            yr[i] = told[i] = v["year"]
            if st[i] in (FRAME, BRICK, GREYSTONE, STORE) and yr[i] >= 1992:
                st[i] = MODERN
            elif st[i] == MODERN and yr[i] < 1980:
                st[i] = COURTYARD if area[i] > 420 and h[i] > 9 else BRICK
    # Without any year: what the houses beside it have on this side of 1945, for blocks were built up in a few years. The look then knows that it is a guess.
    guess = np.zeros(len(B), bool)
    lost = [i for i in np.flatnonzero(np.isin(st, (FRAME, BRICK, GREYSTONE, STORE, MODERN)) & (yr == 0)) if i not in book and i not in made]
    old = np.flatnonzero(np.isin(st, (FRAME, BRICK, GREYSTONE)) & (yr > 1860) & (yr < 1945))
    mid = shapely.centroid(geo)
    near = shapely.STRtree(mid[old])
    a, t = near.query(mid[lost], predicate="dwithin", distance=70)
    some = defaultdict(list)
    for i, j in zip(a.tolist(), t.tolist()):
        some[i].append(int(yr[old[j]]))
    for n, i in enumerate(lost):
        # The map calls new what the city's list of buildings does not have.
        yr[i] = told[i] = 2004 if st[i] == MODERN else sorted(some[n])[len(some[n]) // 2] if some[n] else 1900
        guess[i] = True
    log("homes on record", len(county), "with a year the map did not have", int(((told > 0) & ~guess).sum()), "year guessed for", int(guess.sum()), "buildings with a page", len(book))
    # ---- rows: neighbours with the same year, height and size, touching or a gangway apart ----
    wall = np.array([county[i]["walls"] if i in county else 0 for i in range(len(B))])

    def rows(yr, st, sure):
        """The first house of the row every house belongs to. `sure`: the walls on record must not differ."""
        up = list(range(len(B)))

        def root(i):
            while up[i] != i:
                up[i] = up[up[i]]
                i = up[i]
            return i

        home = np.isin(st, (FRAME, BRICK, GREYSTONE, MODERN)) & fronted
        a, t = tree.query(geo, predicate="dwithin", distance=2.6)
        m = (a < t) & home[a] & home[t] & ((st[a] == MODERN) == (st[t] == MODERN)) & (pitched[a] == pitched[t])
        if sure:
            m &= ~told_by[a] & ~told_by[t] & ((wall[a] == wall[t]) | (wall[a] == 0) | (wall[t] == 0))
        a, t = a[m], t[m]
        gap = shapely.distance(geo[a], geo[t])
        ratio = np.maximum(area[a], area[t]) / np.maximum(1, np.minimum(area[a], area[t]))
        known = (yr[a] == yr[t]) & (yr[a] > 0)
        if sure:
            # Counted on 8,215 pairs of neighbours that both have a page: of those as good as equal in height, size, width and line of the front 7 to 9 in 10 are one design, whatever their years, of
            # those roughly equal 6 to 7 if their year is the same or not known, of those that only have the year in common and are alike from afar 4. All other pairs differ.
            back, wide, high = np.abs(((face[t] - face[a])[:, :2] * face[a][:, 2:4]).sum(1)), np.abs(face[a][:, 4] - face[t][:, 4]), np.abs(top[a] - top[t])
            same = ((face[a] * face[t])[:, 2:4].sum(1) > 0.9)
            maybe = known | (yr[a] == 0) | (yr[t] == 0)
            tight, close, near_ = ((high < x) & (ratio < y) & (back < z) & (wide < w) for x, y, z, w in ((0.3, 1.05, 0.3, 0.25), (0.5, 1.1, 0.6, 0.5), (0.9, 1.22, 1.2, 1)))
            luck = np.array([dice(B[i]["id"], B[j]["id"], "row") for i, j in zip(a.tolist(), t.tolist())])
            like = same & (tight | maybe & close | maybe & near_ & (luck < 0.35))
        else:
            like = np.where(known, (np.abs(top[a] - top[t]) < 0.9) & (ratio < 1.22), (np.abs(top[a] - top[t]) < 0.3) & (ratio < 1.1) & (gap < 0.5) & ((yr[a] == 0) | (yr[t] == 0)))
        for i, j in zip(a[like], t[like]):
            i, j = root(i), root(j)
            if i != j:
                up[max(i, j)] = min(i, j)
        g = np.array([root(i) for i in range(len(B))])
        return g, Counter(g.tolist())

    face = np.array([front(b) for b in B])
    # A page was written over the lots drawn before anything of this was known, and so were hand-made things: those houses keep them.
    told_by = np.zeros(len(B), bool)
    told_by[sorted(book | made)] = True
    group, size = rows(np.where(guess, 0, yr), st, True)
    first, count = rows(yr0, st0, False)
    # Houses of one build are of one year, also where the records differ or know it of one only.
    kin = defaultdict(list)
    for i in np.flatnonzero(np.isin(st, (FRAME, BRICK, GREYSTONE, MODERN)) & ~told_by).tolist():
        kin[int(group[i])].append(i)
    for l in kin.values():
        real = sorted(int(yr[i]) for i in l if yr[i] and not guess[i])
        for i in l if len(l) > 1 and real else ():
            if yr[i] != real[len(real) // 2]:
                yr[i] = told[i] = real[len(real) // 2]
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
    log("buildings with hand-made things on them", len(made))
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
        g = int(first[i])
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
        part, y, s = part_of_city(c.x, c.y), int(yr0[g]), st0[g]
        if i in made:
            s = st0[i]
        elif s in (FRAME, BRICK, GREYSTONE):
            hh, r = h[g], dice(key, "material")
            if y >= 1940:
                s = BRICK
            elif pitched[g] and hh < 11.5:
                s = FRAME if r < (0.72, 0.6, 0.42, 0.1)[part] else BRICK
            elif hh < 7.2 and count[g] < 4:
                s = FRAME if r < (0.4, 0.3, 0.15, 0.0)[part] else BRICK
            elif hh > 7.2 and (1884 <= y <= 1914 or y == 0 and r < 0.35):
                s = GREYSTONE if dice(key, "stone") < (0.12, 0.26, 0.2, 0.3)[part] else BRICK
            else:
                s = BRICK
            if wall[i] == 1 or wall[i] == 2:
                s = FRAME if wall[i] == 1 else GREYSTONE if s == GREYSTONE else BRICK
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
    # ---- the others by their record, by decade and by what stands beside them ----
    know = np.zeros(len(B), int)  # what else the look needs to know. 1024: the tone is a colour of colors.json, 512: the year is a guess
    seen = json.loads((Path(__file__).resolve().parent / "colors.json").read_text())
    lab = np.array([to_lab(int(v, 16)) for v in seen["colors"]])
    dress = np.isin(st, (FRAME, BRICK, GREYSTONE, COURTYARD, STORE, MODERN)) & ~told_by
    look[dress] = 0
    mid = shapely.get_coordinates(shapely.centroid(geo))
    ahead = np.array([facing(b) for b in B])
    roots = np.array(sorted({int(group[i]) for i in np.flatnonzero(dress)}, key=lambda g: (round(ahead[g][0]), round(ahead[g][1]), *(mid[g] // 60).tolist(), *mid[g].tolist())))
    members = defaultdict(list)
    for i in np.flatnonzero(dress):
        members[int(group[i])].append(int(i))
    a, t = tree.query(geo[dress], predicate="dwithin", distance=19)
    a = np.flatnonzero(dress)[a]
    m = (a != t) & np.isin(st[t], (FRAME, BRICK, GREYSTONE, COURTYARD, STORE, MODERN)) & ((ahead[a] * ahead[t]).sum(1) > 0.7)
    beside_ = defaultdict(set)
    for i, j in zip(a[m].tolist(), t[m].tolist()):
        if group[i] != group[j]:
            beside_[int(group[i])].add(int(group[j]) if dress[j] else j)
    done, worn = {}, Counter()
    for g in roots.tolist():
        key, y, w, part = B[g]["id"], int(yr[g]), int(max((wall[i] for i in members[g]), key=lambda v: v > 0)), part_of_city(*mid[g])
        s = kind_of(st[g], y, w, part, bool(pitched[g]), h[g], area[g], size[g], key)
        born = y or (2002 if s == MODERN else 1895)
        # Large blocks since 1985 are mostly of brick, too. Their colour is one of face brick then, and look.ts gives them no panels.
        k = {FRAME: "frame", GREYSTONE: "greystone", MODERN: "modern"}.get(s, "brick")
        if s == MODERN and dice(key, "block") < (0.75 if born < 2009 else 0.5) and (area[g] > 420 and h[g] > 9 or h[g] > 14.5):
            k = "brick"
        w_ = np.array(next(v for v in seen[k]["era"] if born < v[0])[1:], float) * (np.array(seen[k]["part"][part]) + 1) / (np.sum(seen[k]["part"], 0) + 4)
        if k in ("brick", "frame"):  # how much more or less often street photos show it than the pages say, see "street" in colors.json
            w_ = w_ * np.array(seen[k]["street"][born >= 1946 and k == "brick"])
        by = [done[j] for j in sorted((j for j in beside_[g] if j in done), key=lambda j: ((mid[j] - mid[g]) ** 2).sum())]
        # Of ten colours and forty lots the pair that is least like what stands beside it. Two colours are alike under 12, two lots under 0.3.
        best = None
        for n in range(10):
            c = int(np.searchsorted(np.cumsum(w_), dice(key, "colour", n) * w_.sum(), "right").clip(0, len(w_) - 1)) + seen[k]["at"]
            p = sum(max(0.0, 1 - np.linalg.norm(lab[c] - lab[q[0]]) / 12) for q in by[:5]) + n * 0.03
            if best is None or p < best[0]:
                best = (p, c)
        c, best = best[1], None
        for n in range(40):
            r = zlib.crc32(repr((key, n)).encode()) & 0xFFFF if n else zlib.crc32(str(key).encode()) & 0xFFFF
            d = [lot(r, q) for q in (4, 5, 7, 9, 40)]
            p = sum(sum(max(0.0, 1 - abs(u - v) / 0.3) for u, v in zip(d, q[1])) for q in by if q[2] == s) + n * 0.004
            if best is None or p < best[0]:
                best = (p, r, d)
        done[g] = (c, best[2], s)
        worn[k] += len(members[g])
        for i in members[g]:
            style[i], tone[i], look[i], know[i] = s, c, best[1], 1024 | (512 if guess[i] else 0)
    log("dressed by record and decade", dict(worn))
    # ---- what else the look needs to know: flats, cellar, a closed porch; of garages, what they are made of and for how many cars ----
    for i, v in county.items():
        deep = v["cellar"]
        if deep == 1 and not told_by[i] and sum(county[j]["cellar"] > 1 for j in members[int(group[i])] if j in county) * 2 > size[int(group[i])]:
            deep = 2  # brothers stand on one level
        know[i] |= min(15, v["flats"]) | deep << 4 | (v["porch"] << 7 | 256 if v["walls"] or v["cellar"] else 0)
    log("styles before", np.bincount(st, minlength=16).tolist())
    log("styles after ", np.bincount(style, minlength=16).tolist())
    log("shops with a known trade", int(((sell & 31) > 0).sum()), "public buildings by kind", np.bincount(sell[st == CIVIC] & 31).tolist(), "canopies over pumps", int((sell[st == CANOPY] & 1).sum()))
    num = np.array([0 if b["style"] in (GARAGE, 14, 15) else number(b) for b in B])
    # Garages carry the number of the house in front of them.
    own, garages = np.flatnonzero((num > 0) & fronted), np.flatnonzero(st == GARAGE)
    behind = own[shapely.STRtree(geo[own]).nearest(geo[garages])]
    num[garages] = num[behind]
    for i, j in zip(garages.tolist(), behind.tolist()):
        v = county.get(j)
        if v and v["cars"] and v["garage"] and i not in made and shapely.distance(geo[i], geo[j]) < 32:
            know[i] = 1 if v["garage"] == 1 else 2
            know[i] |= min(4, v["cars"]) << 2
            tone[i] = pick(dice(B[i]["id"], "garage"), *((4, 3, 0, 3, 4, 0, 3, 0) if know[i] & 3 == 1 else (0, 1, 4, 0, 0, 4, 0, 3)))
    log("garages on record", int((know[garages] > 0).sum()))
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
                 "row": look[o].astype(np.uint16), "trade": sell[o].astype(np.uint8), "num": num[o].astype(np.uint16),
                 "year": np.where(told[o] > 0, told[o] - 1800, 0).clip(0, 255).astype(np.uint8), "home": know[o].astype(np.uint16)})
    (OUT / "houses.bin").write_bytes(blob)
    log("houses.bin", len(blob), "bytes")


if __name__ == "__main__":
    main()
