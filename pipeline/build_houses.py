"""How the ordinary buildings are dressed: which ones were built as a row, of what material and brick, and what the shops sell.

Real: year, height, storeys, outline, which walls touch, the kind of shop. Inferred: material, and the colour of the brick, by year
and by part of the city (red pressed brick of the 1880s in Lincoln Park and Old Town, brown and buff of the 1910s further west and
north). The city records no material. Reads buildings2.pkl and osm.pkl and writes public/data/houses.bin beside the chunks, in the
order of the buildings in them. Run it after write_chunks.py; the game falls back to a lottery where the two do not match.
"""
import gzip
import json
import pickle
import struct
import sys
import zlib
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from binfmt import pack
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


def pick(r, *share):
    """Index by shares that need not add up to one."""
    r *= sum(share)
    for i, s in enumerate(share):
        r -= s
        if r <= 0:
            return i
    return len(share) - 1


def main():
    B = pickle.loads((WORK / "buildings2.pkl").read_bytes())
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    man = json.loads((OUT / "manifest.json").read_text())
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
    # ---- material and colour, one decision per row ----
    style, tone, look, sell = st.copy(), np.zeros(len(B), int), np.zeros(len(B), int), np.zeros(len(B), int)
    for i, b in enumerate(B):
        g = int(group[i])
        key = B[g]["id"]
        look[i] = zlib.crc32(str(key).encode()) & 0xFFFF
        o = trade(b["tags"])
        sell[i] = o or (sells[i].most_common(1)[0][0] if i in sells else 0)
        c = geo[g].centroid
        part, y, s = part_of_city(c.x, c.y), int(yr[g]), st[g]
        if s in (FRAME, BRICK, GREYSTONE):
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
    log("styles before", np.bincount(st, minlength=16).tolist())
    log("styles after ", np.bincount(style, minlength=16).tolist())
    log("shops with a known trade", int((sell > 0).sum()))
    # ---- in the order of the chunks ----
    nx, nz, size_, x0, z0 = man["nx"], man["nz"], man["chunk"], man["x0"], man["z0"]
    have = {(c[0], c[1]) for c in man["chunks"]}
    cell = defaultdict(list)
    for k, b in enumerate(B):
        c = b["poly"].centroid
        i, j = int((c.x - x0) // size_), int((-c.y - z0) // size_)
        if (i, j) in have:
            cell[j * nx + i].append(k)
    at, order = [0], []
    for k in range(nx * nz):
        order += cell.get(k, [])
        at.append(len(order))
    o = np.array(order)
    # The chunks as they are must agree, or the houses would swap their clothes.
    bad = 0
    for i, j in sorted(have):
        raw = (OUT / "c" / f"{i}_{j}.bin").read_bytes()
        raw = gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw
        n = struct.unpack("<I", raw[4:8])[0]
        head = json.loads(raw[8:8 + n])["a"]
        k = j * nx + i
        want = np.array([B[q]["seed"] for q in o[at[k]:at[k + 1]]], np.uint16)
        got = np.frombuffer(raw, "<u2", head["bseed"][2], 8 + n + head["bseed"][1]) if "bseed" in head else np.zeros(0, np.uint16)
        bad += len(want) != len(got) or bool((want != got).any())
    log("chunks that do not match", bad, "of", len(have))
    blob = pack({"at": np.array(at, np.uint32), "seed": np.array([B[q]["seed"] for q in order], np.uint16), "style": style[o].astype(np.uint8), "tone": tone[o].astype(np.uint8),
                 "row": look[o].astype(np.uint16), "trade": sell[o].astype(np.uint8)})
    (OUT / "houses.bin").write_bytes(blob)
    log("houses.bin", len(blob), "bytes")


if __name__ == "__main__":
    main()
