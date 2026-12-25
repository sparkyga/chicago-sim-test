"""What the county knows about the homes on the map: the public records of the Cook County Assessor (datacatalog.cookcountyil.gov, 2025).

Writes pipeline/homes.json, one line of numbers for every home that is on record, in the order of FIELDS: a point inside it, its walls, the year it was built,
whether that is the year of the house that stands there now and not of a conversion, how many flats it has, its cellar, whether its back porch is closed, the garage. 0 stands for not known everywhere. build_houses.py reads it.

A lot is joined to a house by its address, else by lying under it. Condominiums have a year and a number of flats, no more. Several lots under one roof add up their
flats; where they differ in anything else, that is left out. "Wood" may be covered with siding. What was fetched is kept in WORK/homes: delete it to ask anew. One
request at a time, a second apart as the site asks for.
"""
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import numpy as np
import pyproj
import shapely
import build_houses as H
from common import LAT0, LON0, OUT, WORK

FIELDS = "x z walls year new flats cellar porch cars garage".split()
WALLS = {"Frame": 1, "Masonry": 2, "Frame + Masonry": 3, "Stucco": 4}
CELLAR = {"Slab": 1, "Crawl": 1, "Partial": 2, "Full": 2}  # 3 is a flat of its own down there, 4 rooms of the flat above
APTS = {"Two": 2, "Three": 3, "Four": 4, "Five": 5, "Six": 6}
SHORT = dict(NORTH="N", SOUTH="S", WEST="W", EAST="E", AVENUE="AVE", STREET="ST", PLACE="PL", BOULEVARD="BLVD", ROAD="RD", DRIVE="DR", COURT="CT", PARKWAY="PKWY", TERRACE="TER")
NEW = ("207", "208", "278", "295")  # classes of houses that are not old. Where the map has an older one, 17 of 20 pages agree with the county on these, but only half or fewer on the others
PLANE = f"+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +x_0=0 +y_0=0 +ellps=WGS84"


def ask(name, **k):
    url = f"https://datacatalog.cookcountyil.gov/resource/{name}.json?" + urllib.parse.urlencode({"$" + a: b for a, b in k.items()})
    for wait in (1.1, 8, 30):
        time.sleep(wait)
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Claude-User/1.0 (reads public records, one request at a time)"}), timeout=240).read())
        except OSError as e:
            print("again:", e, flush=True)
    raise SystemExit("the records do not answer")


def table(file, name, **k):
    """All rows of a question, asked once and kept."""
    path = WORK / "homes" / file
    if not path.exists():
        out = []
        while len(out) % 50000 == 0 and (d := ask(name, limit=50000, offset=len(out), **k)):
            out += d
            print(name, len(out), flush=True)
        path.parent.mkdir(exist_ok=True)
        path.write_text(json.dumps(out))
    return json.loads(path.read_text())


def fetch():
    man = json.loads((OUT / "manifest.json").read_text())
    back = pyproj.Transformer.from_crs(PLANE, "EPSG:4326", always_xy=True)
    (w, s), (e, n) = back.transform(man["x0"], -man["z0"] - man["nz"] * man["chunk"]), back.transform(man["x0"] + man["nx"] * man["chunk"], -man["z0"])
    lots = table("parcels.json", "nj4t-kc8j", select="pin,class,lat,lon", where=f"year='2025' and lat>{s:.5f} and lat<{n:.5f} and lon>{w:.5f} and lon<{e:.5f}", order="pin")
    here = "year=2025 and (" + " or ".join(f"pin like '{q}%'" for q in sorted({p["pin"][:4] for p in lots})) + ")"
    homes = table("homes.json", "x54s-btds", select="pin,card,class,char_bldg_sf,char_yrblt,char_apts,char_ext_wall,char_bsmt,char_bsmt_fin,char_porch,char_attic_type,char_gar1_size,char_gar1_cnst,char_gar1_att", where=here, order="pin,card")
    names = table("addr.json", "3723-97qp", select="pin,prop_address_full", where=here, order="pin")
    condo = table("condo.json", "3r7i-mrz4", select="pin10,char_yrblt,is_parking_space,is_common_area,count(pin) as n", where=here, group="pin10,char_yrblt,is_parking_space,is_common_area", order="pin10")
    # Blocks of seven flats and more, and shops with flats over them, are valued by other people.
    big = table("big.json", "csik-bsws", select="keypin,pins,class_es,yearbuilt,tot_units,property_type_use", where="year=2024 and (" + " or ".join(f"starts_with(keypin,'{q}-')" for q in sorted({p["pin"][:2] for p in lots})) + ")", order="keypin")
    return {p["pin"]: p for p in lots if p.get("lat")}, homes, {a["pin"]: (a.get("prop_address_full") or "").upper() for a in names}, condo, big


def short(t):
    v = t.upper().split()
    return " ".join([SHORT.get(v[0], v[0]), *v[1:-1], SHORT.get(v[-1], v[-1])])


def number(v):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return 0


class Done(Exception):
    pass


def buildings():
    """What build_houses.py works on, stopped before it writes, and which of them are on the map."""
    got = {}

    def stop(_):
        got.update(sys._getframe(1).f_locals)
        raise Done
    keep, H.pack, H.HOMES = H.pack, stop, HERE / "none"  # it must not look for what is only made here
    try:
        H.main()
    except Done:
        pass
    H.pack = keep
    return got["B"], got["order"]


def address(b):
    t, c = b["tags"], b["city"] or {}
    if t.get("addr:street") and (m := re.match(r"\d+", t.get("addr:housenumber", ""))):
        return f"{m[0]} {short(t['addr:street'])}"
    if c.get("st_name1") and (m := re.match(r"\d+", c.get("label_hous") or "")):
        return f"{m[0]} {c.get('pre_dir1', '')} {c['st_name1']} {c.get('st_type1', '')}"


def main():
    lots, homes, names, condo, big = fetch()
    B, order = buildings()
    ids = np.array([i for i in sorted(order) if B[i]["style"] in (H.FRAME, H.BRICK, H.GREYSTONE, H.COURTYARD, H.STORE, H.MODERN) and B[i]["poly"].area >= 35])
    geo = np.array([B[i]["poly"] for i in ids], object)
    tree, called = shapely.STRtree(geo), defaultdict(list)
    for n, i in enumerate(ids):
        if a := address(B[i]):
            called[a].append(n)
    there = pyproj.Transformer.from_crs("EPSG:4326", PLANE, always_xy=True)

    def join(keys, pin, taken=()):
        """Which house every one of these lots belongs to."""
        at = shapely.points(*there.transform([float(lots[pin(k)]["lon"]) for k in keys], [float(lots[pin(k)]["lat"]) for k in keys]))
        under, by, rest = defaultdict(list), defaultdict(list), []
        for a, n in zip(*tree.query(at, predicate="intersects").tolist()):
            under[a].append(n)
        for a, k in enumerate(keys):
            m = re.match(r"(\d+)\s+([NSEW]\s+.*?\s+(?:AVE|ST|PL|BLVD|RD|DR|CT|PKWY|TER))\b", names.get(pin(k), ""))
            near = [(B[ids[n]]["front"] <= 0, float(shapely.distance(at[a], geo[n])), n) for n in (called.get(f"{m[1]} {m[2]}", ()) if m else ())]
            near = [v for v in near if v[1] < 35]
            if near:
                by[min(near)[2]].append(k)
            else:
                rest.append(a)
        named = set(by) | set(taken)
        for a in rest:
            if n := next((n for n in under[a] if n not in named), None):
                by[n].append(keys[a])
        return {n: v for n, v in by.items() if n not in taken}

    cards = defaultdict(list)
    for c in homes:
        if c["pin"] in lots:
            cards[c["pin"]].append(c)
    one, out, how = lambda v: next(iter(v)) if len(v) == 1 else 0, {}, Counter()
    for n, pins in join(sorted(cards), lambda p: p).items():
        # A second house on the lot, mostly behind the first one, has a card of its own. The bigger one counts.
        C = [max(cards[p], key=lambda c: number(c.get("char_bldg_sf"))) for p in pins]
        years = sorted(number(c.get("char_yrblt")) for c in C)
        out[n] = [one({WALLS.get(c.get("char_ext_wall"), 0) for c in C}), years[len(years) // 2] if years[-1] - years[0] < 6 else 0, int(all(c["class"] in NEW and c.get("char_attic_type") == "None" for c in C)), sum(APTS.get(c.get("char_apts"), 1) if c["class"] in ("211", "212") else 1 for c in C),
                  one({3 if c.get("char_bsmt_fin") == "Apartment" else 4 if c.get("char_bsmt_fin") == "Formal Rec Room" and CELLAR.get(c.get("char_bsmt")) == 2 else CELLAR.get(c.get("char_bsmt"), 0) for c in C}),
                  one({1 if "Enclosed" in (c.get("char_porch") or "") else 0 for c in C}), one({number((c.get("char_gar1_size") or "0").split()[0]) for c in C}), one({WALLS.get(c.get("char_gar1_cnst"), 0) for c in C})]
        how["lots with a record"] += len(pins)
    flats, first = defaultdict(lambda: [0, 0]), {}
    for c in condo:
        e = flats[c["pin10"]]
        e[0] = max(e[0], number(c.get("char_yrblt")))
        e[1] += 0 if c.get("is_parking_space") or c.get("is_common_area") else number(c["n"])
    for p in sorted(lots, reverse=True):
        if p[:10] in flats:
            first[p[:10]] = p
    for n, L in join(sorted(first), first.get, out).items():
        years = {flats[k][0] for k in L}
        out[n] = [0, max(years) if max(years) - min(years) < 6 else 0, 0, sum(flats[k][1] for k in L), 0, 0, 0, 0]
        how["condominiums"] += 1
    blocks = {}
    for b in big:
        for p in re.findall(r"[\d-]{18}", b.get("pins") or b["keypin"]):
            if (p := p.replace("-", "")) in lots:
                blocks[p] = b
    for n, L in join(sorted(blocks), lambda p: p, out).items():
        year = {number(blocks[p].get("yearbuilt")) for p in L} - {0}
        out[n] = [0, one(year), 0, max(number(blocks[p].get("tot_units")) for p in L), 0, 0, 0, 0]
        how["blocks of flats and shops"] += 1
    rows = []
    for n, v in out.items():
        p = geo[n].representative_point()
        v[3] = min(v[3], 99)
        rows.append([round(p.x, 1), round(-p.y, 1), *v])
    rows.sort()
    (HERE / "homes.json").write_text("[\n" + ",\n".join(",".join(json.dumps(v, separators=(",", ":")) for v in rows[i:i + 8]) for i in range(0, len(rows), 8)) + "\n]\n")
    print(len(ids), "homes on the map,", len(rows), "on record,", dict(how))
    for k, name in enumerate(FIELDS[2:], 2):
        print(f"  {name}: known for", sum(v[k] > 0 for v in rows), Counter(v[k] for v in rows).most_common(8))


if __name__ == "__main__":
    main()
