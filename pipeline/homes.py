"""Which homes are of wood and which of brick, from the public records of the Cook County Assessor (datacatalog.cookcountyil.gov, 2025).

Writes pipeline/homes.json: a point inside each home, and 1 for wood or 2 for brick. build_houses.py reads it; where a home is not in it, lots are drawn
as before. Joined by address. Left out: houses without a number on the map, mixed walls, stucco, condominiums, addresses with several records that differ.
"Wood" may be covered with siding. Takes some minutes, one request at a time. Run it only when the records are wanted anew.
"""
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import numpy as np
import pyproj
import build_houses as H
from common import LAT0, LON0

SHORT = dict(NORTH="N", SOUTH="S", WEST="W", EAST="E", AVENUE="AVE", STREET="ST", PLACE="PL", BOULEVARD="BLVD", ROAD="RD", DRIVE="DR", COURT="CT", PARKWAY="PKWY", TERRACE="TER")


def ask(name, **k):
    url = f"https://datacatalog.cookcountyil.gov/resource/{name}.json?" + urllib.parse.urlencode({"$" + a: b for a, b in k.items()})
    for wait in (0.4, 5, 20):
        time.sleep(wait)
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "reference-reader/1.0 (generic automated client)"}), timeout=60).read())
        except OSError as e:
            print("again:", e, flush=True)
    raise SystemExit("the records do not answer")


def short(t):
    v = t.upper().split()
    return " ".join([SHORT.get(v[0], v[0]), *v[1:-1], SHORT.get(v[-1], v[-1])])


class Done(Exception):
    pass


def buildings():
    """What build_houses.py works on, stopped before it writes."""
    got = {}

    def stop(_):
        got.update(sys._getframe(1).f_locals)
        raise Done
    keep, H.pack = H.pack, stop
    try:
        H.main()
    except Done:
        pass
    H.pack = keep
    return got["B"]


def main():
    B = [b for b in buildings() if b["style"] in (H.FRAME, H.BRICK, H.GREYSTONE) and b["poly"].area >= 55 and b["tags"].get("addr:street") and re.match(r"\d", b["tags"].get("addr:housenumber", ""))]
    c = np.array([b["poly"].centroid.coords[0] for b in B])
    back = pyproj.Transformer.from_crs(f"+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +x_0=0 +y_0=0 +ellps=WGS84", "EPSG:4326", always_xy=True)
    (w, s), (e, n) = back.transform(*c.min(0)), back.transform(*c.max(0))
    rows = ask("nj4t-kc8j", select="pin,class", where=f"year='2025' and lat>{s:.5f} and lat<{n:.5f} and lon>{w:.5f} and lon<{e:.5f}", limit=400000)
    pins = sorted({p["pin"] for p in rows if p.get("class", "").startswith("2") and p["class"] not in ("299", "200", "241")})
    print(len(B), "homes with an address,", len(rows), "lots,", len(pins), "with a home", flush=True)
    walls = defaultdict(set)
    for i in range(0, len(pins), 250):
        q = "year=2025 and pin in(" + ",".join(f"'{v}'" for v in pins[i:i + 250]) + ")"
        where = {a["pin"]: a.get("prop_address_full", "").upper() for a in ask("3723-97qp", select="pin,prop_address_full", where=q, limit=1000)}
        for r in ask("x54s-btds", select="pin,char_ext_wall", where=q, limit=2000):
            m = re.match(r"(\d+)\s+([NSEW]\s+.*?\s+(?:AVE|ST|PL|BLVD|RD|DR|CT|PKWY|TER))\b", where.get(r["pin"], ""))
            if m:
                walls[f"{m[1]} {m[2]}"].add(r.get("char_ext_wall"))
        if i % 5000 == 0:
            print(i, len(walls), flush=True)
    out = []
    for b in B:
        k = walls.get(re.match(r"\d+", b["tags"]["addr:housenumber"])[0] + " " + short(b["tags"]["addr:street"]), ())
        kind = {"Frame": 1, "Masonry": 2}.get(next(iter(k))) if len(k) == 1 else None
        if kind:
            p = b["poly"].representative_point()
            out.append([round(p.x, 1), round(-p.y, 1), kind])
    out.sort()
    (HERE / "homes.json").write_text("[\n" + ",\n".join(",".join(json.dumps(v, separators=(",", ":")) for v in out[i:i + 8]) for i in range(0, len(out), 8)) + "\n]\n")
    print(len(out), "homes known,", sum(v[2] == 1 for v in out), "of wood")


if __name__ == "__main__":
    main()
