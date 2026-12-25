"""What the shops sell today: the active business licenses of the city (data.cityofchicago.org, "Business Licenses - Current Active", open to everybody),
laid on the buildings of the map by house number and street. Writes trades.json beside this file, one entry for each building with a licensed shop on its
ground floor: x, z, trade as in TRADES of build_houses.py, how many shops. Only trade and place are kept, no names. build_houses.py reads it.

Usage: trades.py [YYYY-MM-DD]   (the day the licenses must still be valid, today if left out)
"""
import datetime
import json
import pickle
import re
import sys
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

import pyproj
import shapely

from build_houses import TRADES, trade
from common import WORK, log

HERE = Path(__file__).resolve().parent
P4 = "+proj=tmerc +lat_0=41.92 +lon_0=-87.65 +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs"
DIR = dict(NORTH="N", SOUTH="S", WEST="W", EAST="E")
TYPE = dict(AVENUE="AVE", STREET="ST", PLACE="PL", BOULEVARD="BLVD", ROAD="RD", DRIVE="DR", COURT="CT", PARKWAY="PKWY", TERRACE="TER", SQUARE="SQ", PLAZA="PLZ", LANE="LN")
# (words in the name, trade), then (words in the activity, trade); the first that fits counts. A shop that fits nothing has no trade here, the map may know one.
NAME = [(r"PIZZ", "pizza"), (r"\bTACO|TAQUER|MEXIC|BURRITO|CANTINA|TORTILL|TAMALE", "taqueria"), (r"SUSHI|RAMEN|THAI|NOODLE|\bPHO\b|\bWOK\b|IZAKAYA|DUMPLING|KOREAN|VIETNAM|CHINESE|JAPAN|\bSAIGON\b", "noodles"),
        (r"BAKERY|BAKE SHOP|BAGEL|DONUT|DOUGHNUT|CUPCAKE|PATISS|BOULANG|COOKIE", "bakery"), (r"COFFEE|ESPRESSO|STARBUCK|\bCAFFE|\bROASTER|BOBA|BUBBLE TEA|\bTEA\b|GELATO|ICE CREAM|CREAMERY", "cafe"),
        (r"BOOK", "books"), (r"FLORIST|FLORAL|FLOWER|BLOOM|PLANT", "florist"), (r"OPTIC|EYEWEAR|EYE CARE|\bVISION|WARBY", "optician"), (r"HARDWARE|\bPAINTS?\b", "hardware"), (r"JEWEL|DIAMOND", "jeweler"),
        (r"\bBIKE|BICYCLE|CYCLERY|\bCYCLES\b", "bike"), (r"LAUNDROMAT|COIN LAUNDRY|\bLAUNDRY", "laundry"), (r"TAILOR|ALTERATION", "tailor"), (r"\bDENTAL|DENTIST", "dentist"), (r"\bBANK\b", "bank"), (r"BARBER", "hair"),
        (r"GALLERY|\bFRAMING|\bFRAMES\b", "gallery"), (r"WIRELESS|T-MOBILE|VERIZON|\bAT&T|PHONE REPAIR|CRICKET", "phone")]
WHAT = [("Hospital|Animal Grooming|Animal Treats|Animal Day Care|Animal Boarding", "pet"), ("^Tavern|; Tavern|Tavern - ", "tavern"), ("Food and Dining|With Dining Area|On-Premises Consumption", "restaurant"),
        ("Hair Services", "hair"), ("Hair, Nail", "hair"), ("Nail Services", "nails"), ("Clothing / Accessories", "clothes"), ("Jewelry", "jeweler"), ("Dry Cleaning|Laundry Service", "cleaner"), ("Clothing Alterations", "tailor"),
        ("Health Club|Fitness|Yoga|Combat", "gym"), ("Sale of Furniture", "furniture"), ("Flowers", "florist"), ("Cell Phones", "phone"), ("Sale of Art", "gallery"), ("Packaged Liquor|Tobacco", "liquor"),
        ("Coffee", "cafe"), ("Without Dining Area", "restaurant"), ("Consumption of Liquor on Premises", "restaurant"), ("Perishable Foods", "grocer"), ("Real Estate Management|Real Estate Broker", "realty")]
SKIP = re.compile(r"Home Based|Peddler|Street Performer|Vacation|Shared Housing|Valet|Parking|Raffles|Scavenger|Hotel|Catering|Special Event|Shared Kitchen User|Administrative|Hazardous|Consulting|Storage|Residential", re.I)
UP = re.compile(r"\b(2ND|3RD|[4-9]TH|1\dTH|FL(OOR)? ?[2-9]|[2-9]|[2-9]\d\d\w?|1\d\d\d|[2-9]F|2-\d)\b(?! ?-? ?1)", re.I)


def key(d, name, kind):
    return f"{DIR.get(d.upper(), d.upper())} {name.upper()} {TYPE.get(kind.upper(), kind.upper())}".strip()


def street(s):
    w = s.upper().split()
    return key(w[0], " ".join(w[1:-1]), w[-1]) if len(w) > 2 and (w[0] in DIR or w[0] in DIR.values()) else s.upper()


def span(s):
    n = [int(q) for q in re.findall(r"\d+", s)]
    return (n[0], max(n[0], n[1]) if len(n) > 1 and n[1] < n[0] + 60 else n[0]) if n else None


def sells(name, acts):
    a = "; ".join(sorted(acts))
    if "Tavern - " in a:
        return "tavern"
    if any(q in a for q in ("Hospital", "Animal")):
        return "pet"
    for r, t in NAME:
        if re.search(r, name):
            return t
    return next((t for r, t in WHAT if re.search(r, a)), None)


def main():
    day = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    B = pickle.load(open(WORK / "buildings2.pkl", "rb"))
    x0, y0, x1, y1 = -3600, -2400, 3900, 4400
    to, back = pyproj.Transformer.from_crs(P4, "EPSG:4326", always_xy=True), pyproj.Transformer.from_crs("EPSG:4326", P4, always_xy=True)
    (w, s), (e, n) = to.transform(x0, y0), to.transform(x1, y1)
    q = {"$select": "doing_business_as_name,address,business_activity,license_description,latitude,longitude", "$limit": 50000,
         "$where": f"latitude between {s} and {n} and longitude between {w} and {e} and expiration_date>='{day}'"}
    rows = json.loads(urllib.request.urlopen(urllib.request.Request("https://data.cityofchicago.org/resource/uupf-x98q.json?" + urllib.parse.urlencode(q), headers={"User-Agent": "Claude-User/1.0"}), timeout=120).read())
    log("licenses", len(rows))
    # ---- shops: one for each name at an address ----
    shops = defaultdict(set)
    for r in rows:
        act = r.get("business_activity") or r["license_description"]
        m = re.match(r"([\d-]+)\s+([NSEW]) (.+?) (ST|AVE|PL|BLVD|RD|DR|CT|PKWY|TER|SQ|PLZ|LN)\b\s*(.*)", re.sub(r"\s+", " ", r["address"].upper().strip()))
        if not m or SKIP.search(act) or UP.search(m[5]) and not re.search(r"\b(1|1ST|GROUND|FIRST)\b", m[5]):
            continue
        x, y = back.transform(float(r["longitude"]), float(r["latitude"]))
        shops[span(m[1]), key(m[2], m[3], m[4]), r.get("doing_business_as_name", "").upper(), round(x), round(y)].add(act)
    # ---- the buildings of a street ----
    on = defaultdict(list)
    for i, b in enumerate(B):
        t, c = b["tags"], b["city"] or {}
        for num, st in ((t.get("addr:housenumber"), t.get("addr:street") and street(t["addr:street"])), (c.get("label_hous"), c.get("st_name1") and key(c.get("pre_dir1", ""), c["st_name1"], c.get("st_type1", "")))):
            v = span(num or "")
            if v and v[0] and st:
                on[st].append((*v, i))
    got, still, lost = defaultdict(Counter), set(), 0
    for (num, st, name, x, y), acts in shops.items():
        k = sells(name, acts)
        best = None
        for a, b, i in on.get(st, ()):
            if a % 2 != num[0] % 2:
                continue
            g = B[i]["poly"]
            off = max(a - num[1], num[0] - b, 0)
            if off > 6 or not B[i]["front"] or B[i]["style"] == 0:
                continue
            c = (off, 0 if B[i]["shop"] else 1, -g.area, i)
            best = min(best, c) if best else c
        if not best or B[best[3]]["poly"].centroid.distance(shapely.Point(x, y)) > 120:
            lost += 1
            continue
        i = best[3]
        got[i][k] += 1
        # The same business as on the map: then the map knows best what it is, a pharmacy sells tobacco too.
        word = re.findall(r"[A-Z0-9]{4,}", (B[i]["tags"].get("name") or "").upper())
        if trade(B[i]["tags"]) and word and word[0] in name:
            still.add(i)
    # ---- what the sign says: the trade the map knows too, else the one that is there most, else the one people look for ----
    rank = {t: n for n, t in enumerate("tavern restaurant pizza taqueria noodles cafe bakery grocer books florist hardware bike pet clothes furniture jeweler optician gym hair nails laundry cleaner liquor tailor phone gallery realty dentist bank".split())}
    out, same, other = [], 0, 0
    for i, c in sorted(got.items()):
        total, was = sum(c.values()), trade(B[i]["tags"])
        c.pop(None, None)
        t = TRADES[was] if i in still else next((t for t in c if TRADES.index(t) == was), None) or (min(c, key=lambda t: (-c[t], rank[t])) if c else None)
        if was and t:
            same, other = same + (TRADES.index(t) == was), other + (TRADES.index(t) != was)
        p = B[i]["poly"].representative_point()
        out.append([round(p.x, 1), round(-p.y, 1), TRADES.index(t) if t else 0, min(3, total)])
    log("buildings with a licensed shop", len(out), "with a trade", sum(1 for o in out if o[2]), "drawn with a shop", sum(1 for i in got if B[i]["shop"]), "as the map says", same, "not", other, "licenses without a building", lost)
    (HERE / "trades.json").write_text("[" + ",\n".join(json.dumps(o, separators=(",", ":")) for o in out) + "]\n")


if __name__ == "__main__":
    main()
