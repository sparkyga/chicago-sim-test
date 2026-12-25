"""What changed since the first map (outlines of 2015, heights of April 2017): which buildings are gone, which are new, which look different.

Proof, in this order: the surface of 2022 against the surface of 2017, cell by cell under every roof; the outlines the county drew in 2022; photos from the air of
spring 2022 and spring 2025; the permits of the city; the years of the assessor. A permit alone never takes a house away. What was looked at by eye stands in LOOK.
Reads the chunks as they were before (git show BEFORE:public/data/...), writes pipeline/today.json, which renew.py builds into the chunks.
"""
from __future__ import annotations

import json
import pickle
import re
import sys
import zlib
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
import build_buildings as one
import today
import classes as K
from classes import ALLEY, HIGHWAY, PAINT_GREEN, PAINT_WHITE, PAINT_YELLOW, SERVICE, STREET
from common import HAND, LAKE_Z, OUT, RAW, WORK, Grid, content_polygon, log

HERE = Path(__file__).resolve().parent
NOW = RAW / "now"
CACHE = WORK / "now"
MODERN, CIVIC, CHURCH, DECK, GARAGE = 6, 9, 13, 14, 0
norm = lambda s: re.sub(r"\s+", " ", re.sub(r"\b(n|s|e|w|avenue|ave|av|street|st|place|pl|court|ct|boulevard|blvd|drive|dr|road|rd|terrace|ter|parkway|pkwy|pkw|lane|ln|apt.*|unit.*)\b", "", s.lower())).strip()


def sound(p):
    p = p if p.is_valid else p.buffer(0)
    return p


# ---------------------------------------------------------------- sources --
class Lots:
    """Lots of today by address, and what was asked for or built on them."""

    def __init__(self):
        self.lot, self.street, self.poly, self.addr = {}, defaultdict(list), [], []
        seen = {}
        for pin, ad, r in json.loads((NOW / "lots.json").read_text()):
            m = re.match(r"(\d+)\s+(.*)", ad)
            if len(r) < 4:
                continue
            if pin not in seen:
                p = sound(shapely.Polygon(r))
                if p.area < 20:
                    continue
                seen[pin] = len(self.poly)
                self.poly.append(p)
                self.addr.append(ad)
            if m:
                self.lot.setdefault((norm(m[2]), int(m[1])), self.poly[seen[pin]])
        for s, n in self.lot:
            self.street[s].append(n)
        self.poly = np.array(self.poly, object)
        self.tree = shapely.STRtree(self.poly)
        self.permits = json.loads((NOW / "permits.json").read_text())
        for p in self.permits:
            p["lot"], p["how"] = self.find(p)
        self.ptree = shapely.STRtree([p["lot"] for p in self.permits])
        self.county = json.loads((NOW / "county.json").read_text())
        self.ctree = shapely.STRtree([shapely.Point(c["at"][0], -c["at"][1]) for c in self.county])

    def find(self, p):
        pt, n = shapely.Point(p["at"][0], -p["at"][1]), re.match(r"\d+", p["no"] or "")
        if n:
            s, n = norm(p["street"]), int(n[0])
            if (s, n) in self.lot:
                return self.lot[s, n], "lot"
            c = [x for x in self.street.get(s, []) if x % 2 == n % 2 and abs(x - n) <= 4 and self.lot[s, x].distance(pt) < 60]
            if c:
                return self.lot[s, min(c, key=lambda x: abs(x - n))], "near"
        return pt.buffer(6), "point"

    def asked(self, poly, kinds, a="2016", b="9999"):
        """Permits for the ground under an outline."""
        c = poly.representative_point()
        out = [self.permits[i] for i in self.ptree.query(poly.buffer(-0.5), predicate="intersects")]
        return sorted((p for p in out if p["k"] in kinds and a <= p["date"] < b and p["how"] != "point" and (p["lot"].contains(c) or p["lot"].intersection(poly).area > 0.35 * min(p["lot"].area, poly.area))), key=lambda p: p["date"])

    def built(self, poly):
        """Year and record of the assessor for a home under an outline."""
        q = [self.county[i] for i in self.ctree.query(poly.buffer(1), predicate="intersects")]
        if not q:
            c = poly.representative_point()
            for i in self.tree.query(c, predicate="intersects"):
                q += [self.county[k] for k in self.ctree.query(self.poly[i], predicate="intersects")]
        return max(q, key=lambda r: r["built"]) if q else None


WORDS = dict(one=1, two=2, three=3, four=4, five=5, six=6, seven=7, eight=8, nine=9, ten=10)


def storeys(text):
    """Floors in the words of a permit: '3 story', 'three (3) story', '4-story', '2 1/2 story'."""
    t = re.sub(r"\((\d+)\)", r" \1 ", text)
    n = []
    for m in re.finditer(r"\b(\d+|" + "|".join(WORDS) + r")\s*(?:1/2|\.5)?\s*-?\s*(?:stories|story|storey|stry|sty|floors)\b", t):
        v = WORDS.get(m[1]) or int(m[1])
        if 1 <= v <= 80:
            n.append(v)
    return max(n) if n else None


# ---------------------------------------------------------------- the walls --
class Streets:
    """What a wall looks at, read from the ground classes of the chunks: as build_facades.py, with a grid in place of the layers."""

    def __init__(self, man, blocks):
        n, self.x0, self.y1 = 512, man["x0"], -man["z0"]
        self.g = np.zeros((man["nz"] * n, man["nx"] * n), np.uint8)
        for (i, j), a in blocks.items():
            c = a("cls")
            if len(c):
                self.g[j * n: j * n + n, i * n: i * n + n] = c.reshape(n, n)

    def rays(self, M, nrm):
        """Distance to the next street and the next alley, up to 32 m."""
        t = np.arange(0.25, 32, 0.5)
        X, Y = M[:, None, 0] + nrm[:, None, 0] * t, M[:, None, 1] + nrm[:, None, 1] * t
        k = self.g[np.clip(((self.y1 - Y) * 2).astype(int), 0, self.g.shape[0] - 1), np.clip(((X - self.x0) * 2).astype(int), 0, self.g.shape[1] - 1)]
        first = lambda m: np.where(m.any(1), t[m.argmax(1)], np.inf)
        return first(np.isin(k, (STREET, HIGHWAY, PAINT_WHITE, PAINT_YELLOW, PAINT_GREEN))), first(np.isin(k, (ALLEY, SERVICE)))


def walls(new, solid, tops, streets):
    """Flags for the walls of every new building: 0 party, 1 side, 2 front, 3 rear, +4 the main door."""
    tree = shapely.STRtree(solid)
    for b in new:
        b["flags"], b["front"] = {}, 0.0
        for pi, (ps, lo, hi) in enumerate(b["parts"]):
            lo = b["gmed"] if lo is None else lo
            for qi, p in enumerate(ps):
                p = ps[qi] = shapely.orient_polygons(p)
                for ri, ring in enumerate([p.exterior, *p.interiors]):
                    c = shapely.get_coordinates(ring)
                    P0, P1 = c[:-1], c[1:]
                    d = P1 - P0
                    L = np.hypot(*d.T)
                    nrm = np.stack([d[:, 1], -d[:, 0]], 1) / np.maximum(L, 1e-6)[:, None]
                    M = (P0 + P1) / 2
                    A = M + nrm * 0.06
                    R = shapely.linestrings(np.stack([A, M + nrm * 32], 1))
                    db = np.full(len(R), np.inf)
                    for a, t in zip(*tree.query(R, predicate="intersects")):
                        if solid[t] is not b["poly"] and tops[t] > lo + 0.45 * (hi - lo):
                            db[a] = min(db[a], shapely.distance(shapely.Point(A[a]), R[a].intersection(solid[t])))
                    ds, da = streets.rays(M, nrm)
                    f = np.full(len(R), 3, np.uint8)
                    f[da < np.minimum(db, 24)] = 3
                    f[db < 5.0] = 1
                    f[ds < np.minimum(db, 30)] = 2
                    f[db < 1.7] = 0
                    if pi == 0 and ri == 0 and (f == 2).any() and not b["front"]:
                        cs, sn = np.cos(b["th"]), np.sin(b["th"])
                        ext = np.ptp(shapely.get_coordinates(b["poly"].exterior) @ np.array([[cs, -sn], [sn, cs]]), axis=0)
                        ax = np.array([cs, sn]) if ext[0] >= ext[1] else np.array([-sn, cs])
                        j = int(np.where(f == 2, np.abs(nrm @ ax) * 6 + np.minimum(L, 9) - 0.12 * ds.clip(0, 30), -99).argmax())
                        b["front"] = float(ds[j])
                        f[j] |= 4
                    b["flags"][pi, qi, ri] = f


# ---------------------------------------------------------------- heights --
def survey_of_2022(S):
    """Lets build_buildings.work() read the surface of 2022 as it read the points of 2017."""
    s, g = np.asarray(S.a["s22"]), np.asarray(S.a["g22"])
    up = s - np.repeat(np.repeat(g, 2, 0), 2, 1)
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    one.G.update(x0=S.x0, y1=S.y1, res=0.5, w=s.shape[1], h=s.shape[0], bmax=np.where(up > 1.6, s, -1e9).astype(np.float32), omax=np.full((1, 1), -1e9, np.float32), gcnt=(up < 0.5).astype(np.uint8),
                 dem=Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res))


class Flat:
    """An array that is the same everywhere."""

    def __init__(self, v):
        self.v = v

    def __getitem__(self, k):
        return np.full(np.shape(k[0]), self.v, np.float32)


def measure(poly):
    """Levels, roof and height of one outline in 2022, or None where nothing stands."""
    L = one.work((0, poly, None))
    gm = L["gmed"]
    if "roof" in L:
        h = L["roof"]["top"] - gm
    elif "top" in L:
        h = L["top"] - gm
    else:
        return None
    if h < 1.8:
        return None
    return dict(poly=poly, parts=L.get("parts") or [([poly], None, gm + h)], roof=L.get("roof"), h=float(h), base=L["base"], gmed=gm, th=L["th"])


def plain(poly, h):
    """A simple block of a given height, for what no survey has seen yet."""
    g = one.G["dem"]
    ext = shapely.get_coordinates(shapely.segmentize(poly.exterior, 3.0))
    zg = g.bilinear(ext[:, 0], ext[:, 1])
    gm = float(np.median(zg))
    return dict(poly=poly, parts=[([poly], None, gm + h)], roof=None, h=float(h), base=float(zg.min()), gmed=gm, th=one.main_angle(poly))


# Files of the game that speak in places of the map. What they stand on was drawn by hand from newer photos than the first map: it stays as it is.
STANDS = re.compile(r"src/landmarks/(hoods|exteriors|courts|zoo|jobs|fields|street|trains/(plans|track|station)|wrigley\.|walk\.|musicbox\.|elks\.|conservatory\.|beachhouse\.|wieners\.|parade)|src/game/(places|start|routes)|src/world/hung")
FREE = [  # numbers that only look like places: x, z of the houses (in 2017) they fell on
    (-1440, -1437), (-662, -675), (-476, 320), (-25, 77), (10, -1246), (-2451, -2050), (-61, -55), (-52, 306), (-297, 303), (-99, 302), (-768, -1467), (-136, -153), (461, 617),
    (159, 446), (456, 509), (410, 597), (450, 656), (371, 644), (692, 567),  # points of a painted picture in the zoo
    (-2451, -2045), (-765, -1463), (-65, 20), (466, 623),
    (303, 337),  # the size of a sign in the stations
    (-305, -2670), (-302, -2659), (-297, -2645), (-263, -2372), (-265, -2365), (-264, -2357), (-264, -2349), (-266, -2389),  # taken down for the new tracks north of Belmont
]


CODE = "594910a0"  # the game as it was when this was found. What was built by hand after that stands on the new houses, and must not bring the old ones back


def stands():
    """Every pair of numbers in the code of the game that can be a place."""
    import subprocess

    old = WORK / "code"
    if not (old / "src").exists():
        old.mkdir(parents=True, exist_ok=True)
        subprocess.run(f"git archive {CODE} src | tar -x -C {old}", shell=True, check=True, cwd=HERE.parent)
    num = r"(-?\d{1,4}(?:\.\d+)?)"
    out = []
    root = old
    for f in sorted((root / "src").rglob("*.ts")):
        name = str(f.relative_to(root))
        if not STANDS.match(name):
            continue
        for n, line in enumerate(f.read_text().split("\n"), 1):
            for rx in (num + r",\s*" + num, r"x: ?" + num + r",\s*z: ?" + num):
                for m in re.finditer(rx, line):
                    x, z = float(m[1]), float(m[2])
                    if max(abs(x), abs(z)) > 60 and abs(x) < 3600 and abs(z) < 4300 and ("bloomingdale" not in name or 450 < z < 900):
                        out.append((x, z, name.replace("src/", ""), n))
    return out


# ------------------------------------------------------------- comparisons --
def under(S, p):
    """What the two surveys saw under an outline."""
    X, Y = S.cells(p)
    if len(X) < 4:
        return None
    a, c, g = S.at("s17", X, Y), S.at("s22", X, Y), S.at("g22", X, Y)
    m = np.isfinite(a) & np.isfinite(c) & np.isfinite(g)
    if m.sum() < 4:
        return None
    a, c, g = a[m], c[m], g[m]
    r = S.a["s22"]
    q, w = ((S.y1 - Y[m]) * 2).astype(int), ((X[m] - S.x0) * 2).astype(int)
    near = np.stack([r[np.clip(q + u, 0, r.shape[0] - 1), np.clip(w + v, 0, r.shape[1] - 1)] for u, v in ((0, 1), (0, -1), (1, 0), (-1, 0))]) - LAKE_Z
    rough = float((np.abs(near - c).max(0) > 0.9).mean())  # twigs jump from cell to cell, roofs do not
    return dict(rough=rough, t22=float(np.percentile(c - g, 85)), c17=float((a - g > 2).mean()), c22=float((c - g > 2).mean()), h17=float(np.median(a - g)), h22=float(np.median(c - g)), far=float((np.abs(c - a) > 1.2).mean()))


class Photos:
    def __init__(self):
        self.a = {y: np.load(CACHE / f"p{y}.npy", mmap_mode="r") for y in (2022, 2025)}

    def alike(self, poly, R=6):
        """How much a roof looks the same in 2022 and 2025: best correlation over shifts of up to 3 m. Below 0.45 it is another roof or none."""
        import cv2

        if poly.is_empty:
            return 1.0
        x0, y0, x1, y1 = poly.bounds
        c0, r0, c1, r1 = int((x0 + 3712) * 2) - 2, int((4352 - y1) * 2) - 2, int((x1 + 3712) * 2) + 3, int((4352 - y0) * 2) + 3
        h, w = self.a[2022].shape[:2]
        if c0 - R < 0 or r0 - R < 0 or c1 + R >= w or r1 + R >= h:
            return 1.0
        a = cv2.cvtColor(np.asarray(self.a[2022][r0:r1, c0:c1]), cv2.COLOR_BGR2GRAY).astype(np.float32)
        b = cv2.cvtColor(np.asarray(self.a[2025][r0 - R: r1 + R, c0 - R: c1 + R]), cv2.COLOR_BGR2GRAY).astype(np.float32)
        m = np.zeros(a.shape, np.uint8)
        for p in getattr(poly, "geoms", [poly]):
            q = shapely.get_coordinates(p.exterior)
            cv2.fillPoly(m, [np.round(np.stack([(q[:, 0] + 3712) * 2 - c0 - 0.5, (4352 - q[:, 1]) * 2 - r0 - 0.5], 1)).astype(np.int32)], 1)
        r = cv2.matchTemplate(b, a, cv2.TM_CCOEFF_NORMED, mask=cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(np.float32))
        return float(np.nanmax(np.where(np.isfinite(r), r, -1)))


def neat(p):
    """An outline of the county in the manner of the others: no jogs, no slivers."""
    q = one.one_poly(p.buffer(-0.6, join_style="mitre").buffer(0.6, join_style="mitre", mitre_limit=2)) if p.area > 30 else one.one_poly(p)
    if q is None or q.is_empty:
        return None
    q = one.tidy(q.simplify(0.35))
    if q is not None and len(q.exterior.coords) > 14 + q.area / 25:  # a saw
        q = one.tidy(one.one_poly(q.buffer(0.8, join_style="mitre").buffer(-1.6, join_style="mitre").buffer(0.8, join_style="mitre")).simplify(0.9))
    return q if q is not None and q.is_valid and q.area > 12 else None


def elsewhere():
    """Outlines of the towers of downtown, of what is drawn by hand among them, and of the houses around the map."""
    osm = pickle.loads((WORK / "osm.pkl").read_bytes())
    out = [g for i, g, _ in osm["areas"] if i in HAND]
    q = today.unpack(OUT / "skyline.bin")
    m = today.about(OUT / "skyline.bin")
    xy, n, y0, o = q("xy").reshape(-1, 2).astype(float), q("rn"), q("y0"), 0
    for k, c in enumerate(n):
        r = xy[o: o + c] * m["unit"] + [m["cx"], m["cz"]]
        o += c
        if not y0[k] and c > 2:
            out.append(sound(shapely.Polygon(np.stack([r[:, 0], -r[:, 1]], 1))))
    return [g for g in out if not g.is_empty]


def main():
    import subprocess

    before = sys.argv[sys.argv.index("--before") + 1] if "--before" in sys.argv else "d0c2adcb"
    old = WORK / "before"
    if not (old / "manifest.json").exists():  # the chunks as they were made from the first map
        old.mkdir(parents=True, exist_ok=True)
        subprocess.run(f"git archive {before} public/data/c public/data/manifest.json | tar -x --strip-components=2 -C {old}", shell=True, check=True, cwd=HERE.parent)
    today.OUT = old
    man, blocks = today.chunks()
    B = today.houses(man, blocks)
    S, F, L = today.Survey(), Photos(), Lots()
    survey_of_2022(S)
    one.G["omax"] = Flat(-1e9)
    ids(B)
    code = stands()
    ct = shapely.STRtree(shapely.points([(x, -z) for x, z, *_ in code]))
    free = shapely.points([(x, -z) for x, z in FREE])
    held, hold = {}, json.loads((HERE / "looked.json").read_text())["hold"]  # an old front with a new house behind it, towers the survey cuts short
    for n, b in enumerate(B):
        q = ct.query(b["poly"].buffer(1.2), predicate="intersects")
        if len(q) and not shapely.dwithin(b["poly"], free, 3).any():
            held[n] = sorted({f"{code[i][2]}:{code[i][3]}" for i in q})
        if any(b["poly"].distance(shapely.Point(x, -z)) < 0.5 for x, z in hold):
            held[n] = ["seen by eye"]
    log("houses the game stands on", len(held))
    O = [neat(sound(shapely.Polygon(o["rings"][0], o["rings"][1:]))) for o in json.loads((NOW / "outlines.json").read_text())]
    region = content_polygon()
    shapely.prepare(region)
    far = elsewhere()  # what the skyline or the city around the map draws
    ft = shapely.STRtree(far)
    O = np.array([o for o in O if o is not None and region.contains(o.centroid) and sum(o.intersection(far[k]).area for k in ft.query(o, predicate="intersects")) < 0.25 * o.area], object)
    geo = np.array([b["poly"] for b in B], object)
    ot, area, oa = shapely.STRtree(O), shapely.area(geo), shapely.area(O)
    i, k = ot.query(geo, predicate="intersects")
    ar = shapely.area(shapely.intersection(geo[i], O[k]))
    cov, cp = np.bincount(i, ar, len(B)) / area, np.bincount(k, ar, len(O)) / oa
    hits = defaultdict(list)
    for a, o, s in zip(i, k, ar):
        hits[a].append((int(o), s))
    st, gone, new = Counter(), {}, []
    lost = lambda n, why, sure=1: gone.__setitem__(n, why)
    again, pieces, skipped = [], set(), []
    for n, b in enumerate(B):
        s = b["s"] = under(S, b["poly"])
        if s is None or b["style"] == 15 or b["flag"] & 4:
            continue
        if n in held:
            if s["far"] > 0.5 or s["c22"] < 0.25 or s["c17"] < 0.25:
                b["held"] = held[n]
            continue
        small = b["style"] == GARAGE
        if s["c22"] < 0.25 and cov[n] < 0.2:
            if s["c17"] > 0.6:
                b["same"] = F.alike(b["poly"])
                if b["same"] < 0.45 and str(b.get("id", ""))[:1] in "wr" and not (b.get("tags") or {}).get("chicago:building_id"):
                    b["late"] = True  # an outline drawn since, for what was built after the survey
                else:
                    lost(n, "gone 2022")
            elif s["c17"] < 0.25:
                b["same"] = F.alike(b["poly"])
                if b["same"] < 0.45 and not small:
                    b["late"] = True  # mapped after the survey: the photos decide
                elif not small or b["same"] >= 0.45:
                    lost(n, "never seen")
            continue
        if s["c22"] < 0.6:
            st["half there"] += 1
            b["same"] = F.alike(b["poly"])
            if s["c22"] < 0.35 and s["c17"] > 0.6 and cov[n] < 0.35 and b["h"] < 28:
                lost(n, "gone 2022")
            elif b["same"] < 0.45:
                b["late"] = True
            continue
        mine = [(o, a) for o, a in hits[n] if a > 0.3 * min(area[n], oa[o])]
        whole = shapely.union_all([O[o] for o, _ in mine]) if mine else None
        iou = whole.intersection(b["poly"]).area / whole.union(b["poly"]).area if mine else 0
        b["iou"] = iou
        if s["c17"] >= 0.25 and b["h"] > 28 and s["t22"] < b["h"] * 1.25:  # the grid of 2022 cuts towers short: the first survey stands
            st["tower as before"] += s["far"] > 0.5
            continue
        if s["c17"] < 0.25 or s["far"] > 0.5:
            again.append((n, iou, mine, whole, small))
    left = [b["poly"] for n, b in enumerate(B) if n not in gone]
    changed = {n for n, *_ in again}
    firm = [(B[n]["poly"]) for n in range(len(B)) if n not in gone and n not in changed]
    ft = shapely.STRtree(firm)
    grown = shapely.Polygon()
    for n, iou, mine, whole, small in again:
        b = B[n]
        s = b["s"]
        if mine:  # a row can be one outline: take the neighbours that stand as before out of it
            rest = [firm[q] for q in ft.query(whole, predicate="intersects")]
            if rest:
                whole = whole.difference(shapely.union_all(rest).buffer(0.35, join_style="mitre"))
                whole = one.one_poly(whole.buffer(-0.7, join_style="mitre").buffer(0.7, join_style="mitre", mitre_limit=2)) if not whole.is_empty else whole
            iou = whole.intersection(b["poly"]).area / whole.union(b["poly"]).area if whole is not None and not whole.is_empty else 0
        y = L.built(b["poly"])
        P = L.asked(b["poly"], ("new", "down"), "2015-06", "2022-05")
        fresh = s["c17"] < 0.25 or any(p["k"] == "new" and not garage(p["text"]) for p in P) or (y is not None and y["built"] >= 2016)
        if not fresh and s["rough"] > 0.5 and s["c17"] >= 0.25:
            st["under trees"] += 1
            continue
        if small and not (s["c17"] < 0.25 or iou < 0.5):
            st["garage, trees over it"] += 1
            continue
        if not mine:
            st["changed, no outline of 2022"] += 1
            if s["c17"] >= 0.25 and not fresh:
                continue
        if not mine or iou >= 0.68:
            new.append(dict(n=n, poly=b["poly"], fresh=fresh, why="new on bare ground" if s["c17"] < 0.25 else "built anew" if fresh else "changed"))
        elif not fresh and not small and len(mine) == 1 and s["h22"] - s["h17"] < 4.5 and whole.geom_type == "Polygon" and b["poly"].intersection(whole).area > 0.75 * area[n] and neat(whole) is not None and not grown.intersects(whole.buffer(-0.3)):
            new.append(dict(n=n, poly=neat(whole), fresh=False, why="changed"))  # the old house, with something added
            grown = grown.union(whole)
            st["old house grown"] += 1
            continue
        else:
            for o, _ in mine:
                pieces.add(o)
            lost(n, "built anew" if fresh else "changed")
        st[f"{'garage ' if small else ''}{'fresh' if fresh else 'changed'} {'same outline' if not mine or iou >= 0.68 else 'other outline'}"] += 1
    # Drawn whole by hand, so the game leaves the mapped house out near the player. From afar it is this one that is seen: its height has to be right.
    for x, z in json.loads((HERE / "looked.json").read_text())["afar"]:
        for n, b in enumerate(B):
            if n in held and n not in gone and b["poly"].contains(shapely.Point(x, -z)):
                m = measure(b["poly"])
                if m is None:
                    continue
                new.append(dict(n=n, poly=b["poly"], fresh=b["s"]["c17"] < 0.25, why="new on bare ground" if b["s"]["c17"] < 0.25 else "changed", made=plain(b["poly"], m["h"])))
                st["by hand, height for the distant view"] += 1
    # Outlines of 2022 that no house of the map stands in.
    keep = [B[n]["poly"] for n in range(len(B)) if n not in gone]
    keep += [q["poly"] for q in new if q["n"] is not None]
    kt = shapely.STRtree(keep)
    for o in sorted(pieces | set(np.flatnonzero(cp < 0.3).tolist())):
        p = O[o]
        rest = [keep[q] for q in kt.query(p, predicate="intersects")]
        if rest:
            p = p.difference(shapely.union_all(rest).buffer(0.3, join_style="mitre"))
            p = p.buffer(-0.8, join_style="mitre").buffer(0.8, join_style="mitre", mitre_limit=2)
        for q in getattr(p, "geoms", [p]):
            q = neat(q) if not q.is_empty else None
            if q is None or q.area < 14:
                continue
            if q.area < 62 and (q.area < 0.85 * oa[o] or np.sort(np.linalg.norm(np.diff(shapely.get_coordinates(q.minimum_rotated_rectangle)[:3], axis=0), axis=1))[0] < 2.8):
                st["sliver"] += 1
                continue
            s = under(S, q)
            if s is None or s["c22"] < 0.6:
                st["outline with nothing in it"] += 1
                continue
            old_ = s["c17"] > 0.6 and s["far"] < 0.4
            same = F.alike(q)
            if old_ and same < 0.55:
                st["missing before, gone by 2025"] += 1
                continue
            near = ct.query(q.buffer(1.2), predicate="intersects")
            if len(near) and not shapely.dwithin(q, free, 3).any():
                st["outline where the game has something of its own"] += 1
                skipped.append((q, sorted({f"{code[i][2]}:{code[i][3]}" for i in near})))
                continue
            y, P = L.built(q), L.asked(q, ("new",), "2015-06", "2022-05")
            new.append(dict(n=None, poly=q, fresh=not old_, why="missing before" if old_ else "new", o=int(o), same=same))
            st["missing before" if old_ else f"new outline {'big' if q.area > 60 else 'small'}"] += 1
    nt = shapely.STRtree([q["poly"] for q in new])
    for n, why in list(gone.items()):  # what only changed must stand in some form
        if why in ("changed", "built anew"):
            p = B[n]["poly"]
            if sum(p.intersection(new[q]["poly"]).area for q in nt.query(p, predicate="intersects")) < 0.3 * p.area and B[n]["s"]["c22"] > 0.6:
                del gone[n]
                st["changed, stays for want of an outline"] += 1
    log(dict(st))
    log("gone", Counter((w, B[n]["style"] == GARAGE) for n, w in gone.items()))
    pickle.dump(dict(B=B, gone=gone, new=new, skipped=skipped, held=held), open(CACHE / "first.pkl", "wb"))
    streets = Streets(man, blocks)
    if "--first" not in sys.argv:
        after(B, gone, new, L, F, S, held, streets)
    write(B, gone, new, L, streets, S, (ct, code, free), skipped)


# ------------------------------------------------------ after April 2022 --
def tall(n):
    """What a new house of n storeys measures in this part of the city, from 400 that the survey of 2022 and a permit both know."""
    return 5.5 if n == 1 else 3.05 * n + 3.1


def frame(lot, streets):
    """A lot as a box: the middle of its front, the way in, its width and depth, and how far the roadway is."""
    q = shapely.get_coordinates(lot.minimum_rotated_rectangle)[:4]
    c, best = q.mean(0), None
    for k in range(4):
        a, b = q[k], q[(k + 1) % 4]
        m = (a + b) / 2
        n = (m - c) / np.linalg.norm(m - c)
        ds, _ = streets.rays((m - n)[None], n[None])
        w, d = np.linalg.norm(b - a), np.linalg.norm(q[(k + 2) % 4] - b)
        s = ds[0] + (0 if w <= d else 12)
        if best is None or s < best[0]:
            best = (s, m, -n, w, d, ds[0])
    return best[1:]


def box(m, u, a, b, l, r):
    """From a to b metres into the lot, from l to r across it."""
    v = np.array([-u[1], u[0]])
    return shapely.orient_polygons(shapely.Polygon([m + u * a + v * l, m + u * a + v * r, m + u * b + v * r, m + u * b + v * l]))


def real(p):
    """A permit for a whole new building, not for a tent, an antenna, a shop inside or a pool."""
    t = p["text"]
    if storeys(t) and re.search(r"\b(sfr|residen\w+|dwelling|d\.?u\.?|building|town ?ho\w+|single.family)", t) and re.search(r"\b(new|erect|construct\w*|prop\w*ed)\b", t) and not re.search(r"existing|interior|tenant|repair|addition|revis|trailer|\btent", t[:130]):
        return True  # whatever fence, pergola and bin come with it
    if garage(t) or re.search(r"\b(tent|trailers?|stage|antenna|wireless|cellular|radios?|telecom|scaffold|sign|kiosk|circus|carnival|festival|fence only|pergola|swimming pool|parking lot|trash enclosure|playground)\b", t[:110]) or t.startswith("permit expires"):
        return False
    if re.search(r"interior|tenant|build ?-?out|existing|repair|addition", t[:110]) and not re.search(r"erect|new (\w+ ){0,4}(building|construction|residence|sfr|home)|construct", t):
        return False
    return bool(storeys(t) or re.search(r"residen|building|dwelling|d\.? ?u\.?|single.family|sfr|town ?ho|house|home|foundation|caisson|construct", t))


def by_number(B, L):
    """Permits whose address no lot has any more. The old house still carries its number on the map; and who tears down 3018 may build 3020:
    a permit to build goes with the one to tear down within six numbers of it, on the same side of the street, if that has none of its own."""
    at = defaultdict(list)
    for k, b in enumerate(B):
        t, c = b.get("tags") or {}, b.get("city") or {}
        no = [int(x) for x in re.findall(r"\d+", t.get("addr:housenumber") or c.get("label_hous") or "")][:2]
        st = norm(re.sub(r"\b(north|south|east|west)\b", "", (t.get("addr:street") or c.get("st_name1") or "").lower()))
        if no and st and b["style"] != GARAGE:
            for x in range(no[0], (no[1] if len(no) > 1 and 0 < no[1] - no[0] < 60 else no[0]) + 1, 2):
                at[st, x].append(k)
    n, number = Counter(), lambda p: int((re.match(r"\d+", p["no"] or "0") or ["0"])[0])
    late = [p for p in L.permits if p["k"] != "alter" and p["date"] >= "2022-01"]
    for p in late:
        if p["how"] != "lot":
            pt = shapely.Point(p["at"][0], -p["at"][1])
            for k in at.get((norm(p["street"]), number(p)), []):
                if B[k]["poly"].distance(pt) < 70:
                    i = L.tree.query(B[k]["poly"].representative_point(), predicate="intersects")
                    if len(i):
                        p["lot"], p["how"] = min((L.poly[q] for q in i), key=lambda g: g.area), "lot"
                        n[p["k"], "found by the number of the house"] += 1
                        break
    down = [p for p in late if p["k"] == "down" and p["how"] == "lot" and not garage(p["text"])]
    build = defaultdict(list)
    for p in late:
        if p["k"] == "new" and real(p):
            build[norm(p["street"])].append(p)
    more = []
    for d in down:
        near = [p for p in build[norm(d["street"])] if number(p) % 2 == number(d) % 2 and abs(number(p) - number(d)) <= 6 and p["date"] >= str(int(d["date"][:4]) - 1)]
        if near and not any(p["how"] == "lot" and p["lot"].equals(d["lot"]) for p in near):
            p = min(near, key=lambda p: (abs(number(p) - number(d)), p["date"]))
            more.append(dict(p, lot=d["lot"], how="lot", paired=True))
            n["new", "goes with a permit to tear down beside it"] += 1
    L.permits += more
    log("addresses found by number", dict(n))


def nearby(B, L, F):
    """An address that no lot has today: the lot beside it that looks different in 2025 is the one. Otherwise nobody knows which."""
    tree = shapely.STRtree([b["poly"] for b in B])
    n = Counter()
    for p in L.permits:
        if p["how"] == "lot" or p["k"] == "alter" or p["date"] < "2022-01" or p["date"] > "2025-04" or not (p["k"] == "down" or real(p)):
            continue
        best = None
        for i in L.tree.query(p["lot"], predicate="dwithin", distance=9 if p["how"] == "near" else 16):
            g = L.poly[i]
            if not 80 < g.area < 1500:
                continue
            on = [B[k] for k in tree.query(g, predicate="intersects") if B[k]["style"] != GARAGE and B[k]["poly"].intersection(g).area > 0.5 * min(B[k]["poly"].area, g.area) and (B[k].get("s") or {}).get("c22", 0) > 0.6]
            if on:
                v = min(F.alike(b["poly"]) for b in on)
                if best is None or v < best[0]:
                    best = (v, g)
        if best and best[0] < 0.42:
            p["lot"], p["how"] = best[1], "photo"
        n[p["k"], p["how"]] += 1
    log("addresses found by photo", dict(n))


PIECE = re.compile(r"remove (?:the |a |an |existing |rear |front )*(?:[\w/-]+ ){0,5}(?:addition|portion|section|canopy|porch(?:es)?|stairs?|chimney|water tank|deck|coach ?house)\b(?! and)|partial demo|interior demo")


def late(B, gone, new, L, F, held, S):
    """Lots where something changed after the survey, with what speaks for it."""
    by_number(B, L)
    nearby(B, L, F)
    tree = shapely.STRtree([b["poly"] for b in B])
    nt = shapely.STRtree([q["poly"] for q in new])
    lots = {}
    for p in L.permits:
        if p["k"] == "alter" or p["how"] == "point" or p["date"] < "2020-06" or p["lot"].area < 60 or p["k"] == "down" and (garage(p["text"]) or PIECE.search(p["text"])) or p["k"] == "new" and not real(p):
            continue
        lots.setdefault(p["lot"].wkb, dict(lot=p["lot"], down=[], new=[]))[p["k"]].append(p)
    for n in gone:  # and every house that went without a permit
        b = B[n]
        if b["style"] == GARAGE or b["poly"].area < 45:
            continue
        c = b["poly"].representative_point()
        i = L.tree.query(c, predicate="intersects")
        lot = min((L.poly[k] for k in i), key=lambda q: q.area, default=None)
        if lot is not None:
            lots.setdefault(lot.wkb, dict(lot=lot, down=[], new=[]))
    out = []
    for q in lots.values():
        g = q["lot"]
        q["in"] = [int(k) for k in tree.query(g, predicate="intersects") if B[k]["poly"].intersection(g).area > 0.5 * min(B[k]["poly"].area, g.area)]
        q["old"] = [n for n in q["in"] if n not in gone and B[n]["style"] != GARAGE and not B[n].get("late") and B[n].get("s") and B[n]["s"]["c22"] > 0.6]
        q["went"] = [n for n in q["in"] if n in gone and B[n]["style"] != GARAGE]
        q["now"] = [int(k) for k in nt.query(g, predicate="intersects") if new[k]["poly"].area > 60 and (under(S, new[k]["poly"]) or dict(h22=0))["h22"] > 5.2 and new[k]["poly"].intersection(g).area > 0.5 * min(new[k]["poly"].area, g.area)]
        q["mapped"] = [n for n in q["in"] if B[n].get("late")]
        q["held"] = any(n in held for n in q["in"])
        q["same"] = min([F.alike(B[n]["poly"]) for n in q["old"]] + [F.alike(new[k]["poly"]) for k in q["now"]] or [F.alike(g.buffer(-2)) if g.area > 100 else 1])
        q["paired"] = bool(q["new"]) and all(p.get("paired") for p in q["new"])
        out.append(q)
    return out


def tree_of(B, memo={}):
    if id(B) not in memo:
        memo[id(B)] = shapely.STRtree([b["poly"] for b in B])
    return memo[id(B)]


TODAY, DONE, GONE = "2026-12", "2025-12", "2026-11"  # permitted from DONE on: the house is not finished yet. To be torn down with a permit from GONE on: it may well stand still


def standing(S, g, solid, st):
    """What the survey of 2022 saw on a lot that no outline covers."""
    x0, y0, x1, y1 = g.bounds
    X, Y = np.meshgrid(np.arange(x0 + 0.25, x1, 0.5), np.arange(y0 + 0.25, y1, 0.5))
    m = shapely.contains_xy(g.buffer(-0.2), X, Y)
    for k in st.query(g, predicate="intersects"):
        m &= ~shapely.contains_xy(solid[k].buffer(0.8), X, Y)
    up = m & (np.nan_to_num(S.at("s22", X, Y) - S.at("g22", X, Y)) > 2.6)
    import rasterio.features
    from affine import Affine
    from scipy import ndimage as ndi

    up = ndi.binary_opening(up, np.ones((7, 7)))
    ps = [shapely.geometry.shape(q) for q, v in rasterio.features.shapes(up.astype(np.uint8), up, transform=Affine(0.5, 0, x0, 0, 0.5, y0)) if v]
    if not ps:
        return None
    p = max(ps, key=lambda q: q.area)
    r = p.minimum_rotated_rectangle
    p = r if p.area > 0.86 * r.area else neat(p.buffer(0.1).simplify(0.9))
    if p is None or p.area < 55:
        return None
    s = under(S, p)
    return p if s and s["c22"] > 0.85 and s["rough"] < 0.4 else None


def after(B, gone, new, L, F, S, held, streets):
    """The city from April 2022 to today: takes away, puts up, and says which lots are empty."""
    seen, eye = {}, json.loads((HERE / "looked.json").read_text())
    for x, z in eye["left"]:  # stood in 2022 and not any more
        new[:] = [q for q in new if q["n"] is not None or q["poly"].distance(shapely.Point(x, -z)) > 0.5]
        for n, b in enumerate(B):
            if n not in gone and n not in held and b["poly"].distance(shapely.Point(x, -z)) < 0.5:
                gone[n] = "torn down since"
    Q = late(B, gone, new, L, F, held, S)  # keeps numbers of `new`: nothing may be taken out of it from here on, but for what puts them right
    for k in ("new", "empty", "paved", "keep"):
        for x, z in eye[k]:
            seen[x, z] = k
    stay = {n for x, z in eye["stay"] for n in range(len(B)) if B[n]["poly"].distance(shapely.Point(x, -z)) < 0.5}
    far = shapely.STRtree(elsewhere())
    drawn = [d for d in json.loads((HERE / "drawn.json").read_text()) if "wait" not in d]
    st, L.empty = Counter(), []
    alive = [n for n in range(len(B)) if n not in gone]
    solid = [B[n]["poly"] for n in alive] + [q["poly"] for q in new if q["n"] is None]
    tree = shapely.STRtree(solid)
    dt = shapely.STRtree([shapely.Polygon([(x, -z) for x, z in d["ring"]]) for d in drawn]) if drawn else None
    for q in Q:
        g = q["lot"]
        c = g.centroid
        v = seen.get((round(c.x), round(-c.y)))
        D = max((p for p in q["down"]), key=lambda p: p["date"], default=None)
        N = max((p for p in q["new"]), key=lambda p: p["date"], default=None)
        d, n = D["date"] if D else "", N["date"] if N else ""
        first = min((p["date"] for p in q["new"] if p["date"] >= (d[:4] and str(int(d[:4]) - 1) or "2020")), default=n)  # a later one is a revision
        if v == "keep" and D and N and D["how"] == "lot" and N["how"] == "lot" and d >= "2022-01":
            v = None  # both permits for this very lot say more than a small picture
        if q["held"] or len(far.query(c, predicate="dwithin", distance=4)) or v == "keep" or dt is not None and len(dt.query(c, predicate="dwithin", distance=1)):
            st["left to those who know it"] += 1
            continue
        fl = max([storeys(p["text"]) or 0 for p in q["new"]] or [0])
        if q["now"]:
            k = max(q["now"], key=lambda k: new[k]["poly"].area)
            m = new[k]
            h = under(S, m["poly"])
            y = L.built(m["poly"])
            if m["fresh"] and y and y["built"] >= 2022 and h and h["t22"] < 6 and m["poly"].area > 85 and 100 < g.area < 1000:  # a hole and a cellar when the plane came
                new[:] = [x for x in new if x is not m]
                for z in Q:  # the numbers after it have moved up
                    z["now"] = [i - (i > k) for i in z["now"] if i != k]
                build(B, gone, new, L, g, fl or {"1": 1, "2": 2, "3": 3}.get(str(y["kind"])[:1], 3), y["built"], streets, N["text"] if N else "", st)
                log("begun in 2022:", round(c.x), round(-c.y), y["built"], fl)
                st["begun in 2022"] += 1
                continue
            if m["fresh"] and 1 < fl < 9 and n > "2021-01" and h and h["t22"] < 0.62 * tall(fl) and m["poly"].area > 85 and F.alike(m["poly"]) < 0.6:  # half built when the plane came
                m.update(made=plain(m["poly"], tall(fl)), till=n, year=int(first[:4]) + 1)
                st["half built in 2022"] += 1
            continue
        if q["old"]:
            exact = D and D["how"] in ("lot", "photo")
            if D and d > "2025-04" and v is None:  # no photo since: the permit has to speak of this very house
                a, h = storeys(D["text"]), B[max(q["old"], key=lambda k: B[k]["poly"].area)]["h"]
                exact = exact and D["how"] == "lot" and not (a and not 2.0 * a + 0.4 < h < 4.4 * a + 4)
            go = v in ("new", "empty", "paved") or exact and d >= "2022-01" and (N is not None and n >= str(int(d[:4]) - 1) or d < "2025-05" and q["same"] < 0.45)
            if D and re.search(r"partial|interior|rear (porch|addition)|coach house|(remove|wreck)[^.]{0,30}(garage|shed|porch)[^.]{0,12}$", D["text"]) and v is None and N is None:
                go = False
            if stay & set(q["old"]):
                go = False
            if v is None and not any(p["date"] < GONE for p in q["down"]):
                go = False
            if go and v is None and (g.area > 1500 or sum(B[k]["poly"].area for k in q["old"]) > 700) and q["same"] > 0.5:  # a permit on a big lot speaks of something on it, not of all
                own = {x for k in q["old"] for x in re.findall(r"\d+", (B[k].get("tags") or {}).get("addr:housenumber") or "")}
                if not {(re.match(r"\d+", p["no"] or "0") or ["0"])[0] for p in q["down"]} & own:
                    go = False
            if not go:
                st["torn down on paper only" if D and d >= "2022-01" else "stands"] += 1
                if D and d >= "2022-01":
                    for k in q["old"]:
                        B[k]["paper"] = d
                continue
            num = lambda k: re.findall(r"\d+", (B[k].get("tags") or {}).get("addr:housenumber") or "")
            meant = [k for k in q["old"] if {(re.match(r"\d+", p["no"] or "0") or ["0"])[0] for p in q["down"]} & set(num(k))]
            young = False
            for k in q["old"]:
                if g.area > 1500 and v is None and meant and k not in meant and num(k):
                    continue  # another building on the same big lot
                if re.match(r"[wr]\d+$", str(B[k].get("id"))) and int(B[k]["id"][1:]) > 600_000_000 and v is None and not (B[k].get("tags") or {}).get("chicago:building_id"):
                    # Drawn into the map by somebody in the last years: that is the new house already, with the height of the old one.
                    if N and D and fl and B[k]["poly"].geom_type == "Polygon" and B[k]["poly"].area > 60:
                        new.append(dict(n=k, poly=B[k]["poly"], fresh=True, why="built since", made=plain(B[k]["poly"], tall(fl)), till=n, year=min(2026, int(first[:4]) + 1), floors=fl))
                        st["on the map since, now with its floors"] += 1
                    young = True
                    continue
                gone[k] = "torn down since"
        elif q["mapped"]:
            if fl or N:
                for k in q["mapped"]:
                    b = B[k]
                    f = fl or max(1, round((b["h"] - 2.9) / 3.05))
                    if b["poly"].area > 60 and b["poly"].geom_type == "Polygon" and f < 12:
                        new.append(dict(n=k, poly=b["poly"], fresh=True, why="built since", made=plain(b["poly"], tall(f)), till=n or TODAY, year=min(2026, int(first[:4]) + 1) if first else 2024, floors=f))
                        b["late"] = True
                        st["mapped since, now with its floors"] += 1
            continue
        elif not q["went"] and v is None:
            p = standing(S, g, solid, tree) if N else None
            if p is not None:
                new.append(dict(n=None, poly=p, fresh=True, why="new", same=1))
                st["measured in 2022, no outline"] += 1
                continue
            if not N or any(solid[k].intersection(g).area > 0.25 * g.area for k in tree.query(g, predicate="intersects")):
                continue
            if q["same"] > 0.62 and first < "2024-08":
                st["permit, nothing built by 2025"] += 1
                continue
            if young:
                continue
        state = "new" if v == "new" else v if v and not (N and first > "2025-04") else "new" if N and first < DONE else "site" if N else "empty"
        for k in q["in"]:  # what stood behind the house
            if B[k]["style"] == GARAGE and k not in gone and k not in held and (state == "new" or F.alike(B[k]["poly"]) < 0.5):
                gone[k] = "torn down since"
        st[state] += 1
        if state == "new":
            if 100 < g.area < 1000 and (fl or 3) <= (6 if g.area > 500 else 5):
                build(B, gone, new, L, g, fl or 3, int(first[:4]) + 1 if first else 2024, streets, N["text"] if N else "", st)
            else:
                st["too big a lot for the rule"] += 1
                if any(k in gone for k in q["in"]):  # else it is a park, or a yard as it was
                    L.empty.append(dict(kind="look", poly=g, why=[n, N["no"] + " " + N["street"] if N else "", N["text"][:120] if N else ""]))
        else:
            L.empty.append(dict(kind=state, poly=one.one_poly(g), why=[d or n, (D or N or dict(no="", street=""))["no"] + " " + (D or N or dict(no="", street=""))["street"]]))
    for m in new:  # half built when the plane came: as high as its permit says
        if m["fresh"] and "made" not in m and m["poly"].area > 85 and F.alike(m["poly"]) < 0.6:
            P = [p for p in L.asked(m["poly"], ("new",), "2020-03", "2023") if real(p)]
            fl, h = max([storeys(p["text"]) or 0 for p in P] or [0]), measure(m["poly"])
            if 1 < fl < 9 and h and h["h"] < 0.66 * tall(fl):
                m.update(made=plain(m["poly"], tall(fl)), till=P[-1]["date"], year=int(P[-1]["date"][:4]) + 1, floors=fl)
                st["half built in 2022"] += 1
    for d in eye["down"]:  # known to be gone, whatever stands on it in the code of the game
        c = shapely.Point(d["at"][0], -d["at"][1])
        for n, b in enumerate(B):
            if n not in gone and b["poly"].distance(c) < 0.3:
                gone[n] = "torn down since"
        new[:] = [q for q in new if q["poly"].distance(c) > 0.3]
        i = [k for k in L.tree.query(c, predicate="intersects")]
        if d.get("lot") and i:
            g = one.one_poly(min((L.poly[k] for k in i), key=lambda q: q.area))
            L.empty[:] = [q for q in L.empty if q["poly"].intersection(g).area < 0.5 * q["poly"].area]
            L.empty.append(dict(kind=d["lot"], poly=g, why=["2026", d["what"]], sure=True))
    for d in eye["build"]:  # a house by rule on a lot, though something else stands in its way
        c = shapely.Point(d["at"][0], -d["at"][1])
        g = one.one_poly(min((L.poly[k] for k in L.tree.query(c, predicate="intersects")), key=lambda q: q.area))
        for k in tree_of(B).query(g, predicate="intersects"):
            if B[k]["poly"].intersection(g).area > 0.6 * B[k]["poly"].area:
                gone[int(k)] = "torn down since"
        new[:] = [q for q in new if q["poly"].intersection(g).area < 0.6 * q["poly"].area]
        L.empty[:] = [q for q in L.empty if q["poly"].intersection(g).area < 0.5 * q["poly"].area]
        build(B, gone, new, L, g, d["floors"], d["year"], streets, d["what"], st)
    for d in drawn:  # large ones, outlined by eye on the photo of 2025 or from the map of today
        p = shapely.Polygon([(x, -z) for x, z in d["ring"]])
        for k in shapely.STRtree([b["poly"] for b in B]).query(p, predicate="intersects"):
            if k not in gone and (k not in held or d.get("over")) and B[k]["poly"].intersection(p).area > 0.3 * B[k]["poly"].area:
                gone[int(k)] = "torn down since"
        new[:] = [q for q in new if q["poly"].intersection(p).area < 0.3 * q["poly"].area]
        new.append(dict(n=None, poly=p, fresh=True, why="built since", made=plain(p, d.get("h") or tall(d["floors"])), kind=d.get("kind"), drawn=True, till="2026", year=d["year"], floors=d["floors"]))
        st["drawn"] += 1
    for d in eye["sites"]:
        p = shapely.Polygon([(x, -z) for x, z in d["ring"]]).buffer(0)
        for k in shapely.STRtree([b["poly"] for b in B]).query(p, predicate="intersects"):
            if k not in gone and k not in held and B[k]["poly"].intersection(p).area > 0.5 * B[k]["poly"].area:
                gone[int(k)] = "torn down since"
        new[:] = [q for q in new if q["poly"].intersection(p).area < 0.3 * q["poly"].area]
        L.empty[:] = [q for q in L.empty if q["poly"].intersection(p).area < 0.5 * q["poly"].area]
        L.empty.append(dict(kind="site", poly=one.one_poly(p), why=["2026", d["what"]]))
    for n in stay & set(gone):
        del gone[n]
    # Green or bare: the photo says it.
    for q in L.empty:
        if q["kind"] in ("empty", "look") and not q.get("sure"):
            x, y = S.cells(q["poly"], 1.0)
            i, j = ((4352 - y) * 2).astype(int), ((x + 3712) * 2).astype(int)
            ok = (i >= 0) & (j >= 0) & (i < F.a[2025].shape[0]) & (j < F.a[2025].shape[1])
            c = np.median(np.asarray(F.a[2025][i[ok], j[ok]], float), 0) if ok.any() else np.zeros(3)
            q["kind"] = "green" if c[1] - c[2] > 7 and c[1] < 190 else "bare"
            st["green" if q["kind"] == "green" else "bare"] += 1
    apart = []
    for q in L.empty:  # lots of flats lie on top of each other: each piece of ground once
        g = one.one_poly(q["poly"].difference(shapely.union_all([a["poly"] for a in apart]).buffer(0.02))) if apart else q["poly"]
        if g is not None and g.area > 20:
            q["poly"] = g
            apart.append(q)
    L.empty[:] = apart
    log("after the survey", dict(st))


def build(B, gone, new, L, g, floors, year, streets, text, st):
    """A house on a lot, as nine in ten new ones stand there: 0.9 of its width, in line with the neighbours, 23 m deep, a garage at the alley."""
    m, u, w, D, ds = frame(g, streets)
    v = np.array([-u[1], u[0]])
    reach = g.buffer(9)
    line = []
    for b in [b for n, b in enumerate(B) if n not in gone and b["style"] != GARAGE and b["poly"].area > 60 and b["poly"].intersects(reach)] + [q for q in new if q["poly"].area > 60 and q["poly"].intersects(reach)]:
        P = shapely.get_coordinates(b["poly"].exterior if b["poly"].geom_type == "Polygon" else b["poly"].convex_hull.exterior) - m
        if abs((P @ v).mean()) < w * 1.7 and -2 < (P @ u).min() < 12:
            line.append((P @ u).min())
    a = float(np.clip(np.median(line), 0.2, 9)) if line else 3.3
    b = min(a + 23, D - (9 if D > 30 else 2))
    if D < 20:
        b = D - 1.5
    if b - a < 8 or w < 4.5:
        st["no room for a house"] += 1
        return
    side = 0.05 * w
    p = box(m, u, a, b, -w / 2 + side, w / 2 - side)
    p = one.one_poly(p.intersection(g.buffer(-0.15)))
    firm = [x["poly"] for n, x in enumerate(B) if n not in gone and x["poly"].intersects(p)] + [q["poly"] for q in new if q["poly"].intersects(p)]
    if firm:
        p = one.one_poly(p.difference(shapely.union_all(firm).buffer(0.25, join_style="mitre")).buffer(-0.8, join_style="mitre").buffer(0.8, join_style="mitre"))
    p = one.tidy(p) if p is not None and p.area > 40 else None
    if p is None:
        st["no room for a house"] += 1
        return
    new.append(dict(n=None, poly=p, fresh=True, why="built since", made=plain(p, tall(floors)), till="2026", year=min(year, 2026), floors=floors))
    if D > 31 and "attached" not in text.replace("detached", ""):
        k = one.one_poly(box(m, u, D - 6.9, D - 0.7, -w / 2 + side, w / 2 - side).intersection(g.buffer(-0.15)))
        if k is not None and k.area > 24 and not any(k.intersects(x["poly"]) for n, x in enumerate(B) if n not in gone) and not any(k.intersects(q["poly"]) for q in new):
            new.append(dict(n=None, poly=one.tidy(k), fresh=True, why="built since", made=dict(plain(k, 3.4), shed=True), till="2026", year=min(year, 2026), floors=1))


class Ground:
    """Where no house stands, whatever an outline says: on tracks, in streets, on the water. And in parks, whose small things are made by hand."""

    HARD = (K.STREET, K.HIGHWAY, K.SIDEWALK, K.ALLEY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN, *K.WATER, K.SAND, K.PIER, K.TRAIL, K.BALLAST, K.PITCH, K.COURT, K.PLAYGROUND, K.STEPS, K.TRACK)

    def __init__(self, streets):
        osm = pickle.loads((WORK / "osm.pkl").read_bytes())
        self.s = streets
        self.rail = shapely.STRtree([g for _i, g, _r, t, _c in osm["lines"] if t.get("railway") in ("subway", "light_rail", "rail") and not t.get("tunnel")])
        self.park = shapely.STRtree([g for _i, g, t in osm["areas"] if t.get("leisure") in ("park", "garden", "golf_course", "nature_reserve", "marina") or t.get("tourism") == "zoo" or t.get("natural") in ("beach", "water")])

    def wrong(self, p):
        if len(self.rail.query(p, predicate="dwithin", distance=1.0)):
            return "a viaduct"
        if p.area < 250 and len(self.park.query(p.centroid, predicate="intersects")):
            return "in a park"
        x0, y0, x1, y1 = p.bounds
        X, Y = np.meshgrid(np.arange(x0, x1, 0.5), np.arange(y0, y1, 0.5))
        m = shapely.contains_xy(p, X, Y)
        g = self.s.g
        k = g[((self.s.y1 - Y[m]) * 2).astype(int).clip(0, g.shape[0] - 1), ((X[m] - self.s.x0) * 2).astype(int).clip(0, g.shape[1] - 1)]
        return "on a street, on tracks or in water" if len(k) and np.isin(k, self.HARD).mean() > 0.62 else None


class Uses:
    """What build_facades.py knows of the use of a building: shops, land, schools, big streets."""

    def __init__(self):
        osm = pickle.loads((WORK / "osm.pkl").read_bytes())
        self.shops = shapely.STRtree(shapely.points([(x, y) for _i, x, y, t in osm["nodes"] if "shop" in t or t.get("amenity") in ("restaurant", "bar", "cafe", "fast_food", "bank", "pharmacy", "pub", "ice_cream", "nightclub") or "office" in t]))
        lu = [(g, t["landuse"]) for _i, g, t in osm["areas"] if t.get("landuse") in ("industrial", "retail", "commercial", "railway")]
        am = [(g, t["amenity"]) for _i, g, t in osm["areas"] if t.get("amenity") in ("school", "place_of_worship", "hospital", "university")]
        self.land, self.amen = [(shapely.STRtree([g for g, _ in q]), [w for _, w in q]) for q in (lu, am)]
        self.big = shapely.STRtree([g for _i, g, _r, t, _c in osm["lines"] if t.get("highway") in ("secondary", "primary", "tertiary")])
        self.marks = [(shapely.Point(x, y), t) for _i, x, y, t in osm["nodes"] if t.get("addr:housenumber")]

    def of(self, tree, p):
        q = tree[0].query(p.representative_point(), predicate="intersects")
        return tree[1][q[0]] if len(q) else None


def dress(b, u, old):
    """The style by the rules of build_facades.py."""
    p, area, h, yr, t = b["poly"], b["poly"].area, b["h"], b["year"], b["tags"]
    r = (zlib.crc32(str(b["id"]).encode()) >> 16) / 65535
    bt, use, am = t.get("building", "yes"), u.of(u.land, p), t.get("amenity") or u.of(u.amen, p)
    shop = len(u.shops.query(p, predicate="dwithin", distance=1.5)) > 0 or bt in ("retail", "commercial")
    art, front = len(u.big.query(p, predicate="dwithin", distance=16)) > 0, b["front"] > 0
    pitched = b["roof"] is not None
    if am == "place_of_worship" and h > 7 or bt in ("church", "cathedral", "chapel", "synagogue", "temple"):
        s = CHURCH if h > 6 else CIVIC
    elif h < 40 and (t.get("amenity") == "parking" or bt == "parking"):
        s = DECK
    elif (b.get("shed") and (not front or area < 62) or bt in ("garage", "garages", "shed") or area < 80) and h < 6.0 and not (front and area > 60 and shop):
        s = GARAGE
    elif h > 27:
        s = 10 if 0 < yr < 1945 else 12 if yr >= 1995 or yr == 0 and r > 0.62 else 11
    elif bt in ("industrial", "warehouse") or use == "industrial" and area > 220:
        s = 7
    elif am in ("school", "hospital", "university") and area > 350 or bt in ("school", "hospital", "university", "college", "public", "civic", "library", "fire_station", "museum"):
        s = CIVIC
    elif area > 1300 and h < 11 and (shop or use in ("retail", "commercial")):
        s = 8
    elif yr >= 1992 or yr == 0 and not old:
        s = MODERN
    elif shop and art:
        s = 5
    elif area > 420 and h > 9:
        s = 4
    elif pitched and h < 11.5:
        s = 1 if r < 0.62 else 2
    elif h < 7.2 and r < 0.4:
        s = 1
    else:
        s = 2 if r < 0.9 or h > 10.5 else 1
    b["style"], b["shop"] = s, bool(shop and front)


def shed(S, p):
    """The height of a garage: where its roof is, under the deck, the vine and the tree. None for everything else."""
    if p.area > 140:
        return None
    X, Y = S.cells(p)
    c = S.at("s22", X, Y) - S.at("g22", X, Y)
    c = c[np.isfinite(c)]
    if len(c) < 8:
        return None
    low = float(np.percentile(c, 25))
    if low < 4.8:
        return min(4.5, max(2.7, low))
    s = under(S, p)
    return 3.4 if s["rough"] > (0.4 if p.area < 62 else 0.6) else None


def write(B, gone, new, L, streets, S, code, skipped):
    """Shapes, walls and clothes for everything new, and pipeline/today.json."""
    u, out, st = Uses(), [], Counter()
    new = [q for q in new if q["n"] is None or q["n"] not in gone]  # measured again, and torn down since
    # Nothing stands in anything else: what is surer comes first.
    rank = {"changed": 0, "new on bare ground": 0, "built anew": 0, "new": 1, "missing before": 2, "built since": 3}
    new.sort(key=lambda q: (q["n"] is None, rank[q["why"]] if "drawn" not in q else 0))
    redo = {q["n"] for q in new if q["n"] is not None}
    firm = [b["poly"] for n, b in enumerate(B) if n not in gone and n not in redo] + [q["poly"] for q in new if q["n"] is not None]
    ft, kept, mine, no = shapely.STRtree(firm), [], [], Ground(streets)
    for q in new:
        if q["n"] is None:
            p = q["poly"]
            bad = None if "drawn" in q else no.wrong(p)
            if q["why"] in ("new", "missing before") and p.area > 140 and not bad and not L.built(p) and (under(S, p) or dict(rough=1))["rough"] > 0.6:
                bad = "only trees"
            if bad:
                st[bad] += 1
                continue
            near = code[0].query(p.buffer(1.2), predicate="intersects")
            if len(near) and not shapely.dwithin(p, code[2], 3).any() and "drawn" not in q:
                st["the game has something of its own there"] += 1
                skipped.append((p, sorted({f"{code[1][i][2]}:{code[1][i][3]}" for i in near})))
                continue
            hit = [firm[k] for k in ft.query(p, predicate="intersects")] + [k for k in mine if k.intersects(p)]
            if sum(p.intersection(h).area for h in hit) > 0.25 * p.area:
                st["stood in another one"] += 1
                continue
            mine.append(p)
        kept.append(q)
    new = kept
    for q in new:
        n = q["n"]
        low = shed(S, q["poly"]) if not q.get("made") and not q.get("till") and (n is None or B[n]["style"] == GARAGE or B[n]["s"]["c17"] < 0.25) else None
        m = q.get("made") or (measure(q["poly"]) if low is None else plain(q["poly"], low))
        if m and low is not None:
            m["shed"] = True
        if m is None or m["h"] < 2:
            st["nothing to measure"] += 1
            if n is not None and n in gone:
                del gone[n]
            continue
        b = B[n] if n is not None else {}
        c = m["poly"].centroid
        same = n is not None and b.get("id")
        if n is not None and not same:
            gone[n] = q["why"]  # only the chunks know it: it goes to the end of its chunk
        if n is not None:
            b["new"] = True
        m.update(id=b["id"] if same else f"t{round(c.x)}_{round(-c.y)}", why=q["why"], at=[round(c.x, 1), round(-c.y, 1)])
        m["seed"] = b["seed"] if same else zlib.crc32(m["id"].encode()) & 0xFFFF
        m["tags"] = {"building": q["kind"]} if q.get("kind") else {k: v for k, v in (b.get("tags") or {}).items() if k in ("name", "building", "amenity", "shop", "addr:housenumber", "addr:street", "building:levels")}
        a = next((L.addr[i] for i in L.tree.query(m["poly"].representative_point(), predicate="intersects") if re.match(r"[1-9]", L.addr[i])), None)
        if a and "addr:housenumber" not in m["tags"]:
            m["tags"].update({"addr:housenumber": re.match(r"\d+", a)[0], "addr:street": re.sub(r"^\d+\s+", "", a).title()})
        P = L.asked(m["poly"], ("new",), "2015-06")
        P = [p for p in P if not garage(p["text"]) and (q.get("till") or p["date"] < "2022-05")]
        y = L.built(m["poly"])
        if q["fresh"]:
            m["year"] = max(2016, y["built"]) if y else min(2022, int(P[-1]["date"][:4]) + 1) if P else 2018
            if q.get("till"):
                m["year"] = q["year"]
        else:
            m["year"] = b.get("year", 0)
        f = q.get("floors") or (max([storeys(p["text"]) or 0 for p in P] or [0]) if q["fresh"] else 0)
        if not f and n is not None and not q["fresh"] and abs(b["h"] - m["h"]) < 1.6:
            f = b.get("levels", 0)
        elif f and not 2.5 < m["h"] / f < 5:
            f = 0
        if not f:  # counted on the roof that covers most of it, not on the head of the stairs
            ar = [sum(p.area for p in ps) for ps, _, _ in m["parts"]] + [0]
            main = m["parts"][int(np.argmax([x - y for x, y in zip(ar, ar[1:])]))][2] - m["gmed"]
            f = max(1, round((main - 2.9) / 3.05)) if q["fresh"] else max(1, round((main - 1.2) / 3.3))
        m.update(levels=int(min(f, 90)), n=n, old=not q["fresh"], q=q, was=b.get("style"), wasshop=bool(b.get("flag", 0) & 1), permit=[P[-1]["date"], P[-1]["text"][:150]] if P else None)
        out.append(m)
    went = [B[n] for n in gone]
    solid = [b["poly"] for n, b in enumerate(B) if n not in gone and not b.get("new")] + [m["poly"] for m in out]
    tops = np.array([b["g"] + b["h"] for n, b in enumerate(B) if n not in gone and not b.get("new")] + [m["gmed"] + m["h"] for m in out])
    walls(out, solid, tops, streets)
    r2 = lambda v: round(float(v), 2)
    ring = lambda r: [[r2(x), r2(-y)] for x, y in shapely.get_coordinates(r)[:-1]]
    rows = []
    for m in out:
        dress(m, u, m["old"])
        if m["old"] and m["was"] is not None and abs(m["h"] - B[m["n"]]["h"]) < 4:
            m["style"], m["shop"] = m["was"], m["wasshop"]
        st[m["why"], today.STYLES[m["style"]]] += 1
        f = m["roof"]
        rows.append(dict(at=m["at"], b=[B[m["n"]][k] for k in "ijb"] if m["n"] is not None and m["id"][0] != "t" else None, id=m["id"], seed=m["seed"], why=m["why"], year=m["year"], levels=m["levels"], style=m["style"], shop=int(m["shop"]), h=r2(m["h"]), g=r2(m["gmed"]), base=r2(m["base"]), th=round(m["th"], 5), front=r2(m["front"]),
                         roof=f and dict(kind=f["kind"], axis=f["axis"], off=r2(f["off"]), slope=round(f["slope"], 3), top=r2(f["top"]), t0=r2(f["t0"])),
                         parts=[[None if lo is None else r2(lo), r2(hi), [[ring(p.exterior), *(ring(h) for h in p.interiors)] for p in ps]] for ps, lo, hi in m["parts"]],
                         flags=[m["flags"][k].tolist() for k in sorted(m["flags"])], tags=m["tags"], permit=m["permit"], measured=int("made" not in m["q"])))
    line = lambda d: json.dumps(d, separators=(",", ":"))
    lost = [dict(b=[b["i"], b["j"], b["b"]], at=[round(b["poly"].centroid.x, 1), round(-b["poly"].centroid.y, 1)], seed=b["seed"], area=round(b["poly"].area, 1), style=b["style"], why=gone[b_n], id=b.get("id")) for b_n, b in ((n, B[n]) for n in sorted(gone))]
    lots = [dict(kind=q["kind"], ring=ring(q["poly"].exterior), why=q["why"]) for q in getattr(L, "empty", [])]
    (HERE / "today.json").write_text('{"gone":[\n' + ",\n".join(map(line, lost)) + '\n],"houses":[\n' + ",\n".join(map(line, rows)) + '\n],"lots":[\n' + ",\n".join(map(line, lots)) + "\n]}\n")
    pickle.dump(dict(B=B, gone=gone, out=out, empty=getattr(L, "empty", []), skipped=skipped), open(CACHE / "report.pkl", "wb"))
    log("written: gone", len(lost), "new or measured again", len(rows), dict(st), (HERE / "today.json").stat().st_size)


def garage(t):
    return bool(re.search("garage", t)) and not re.search("residence|dwelling|building with|story|storey|mixed|townho|single family|sfr|d\\.u|unit", t.replace("garage", ""))


def ids(B):
    """The name of every building in the map, its tags and its number, from the look-up data."""
    old = pickle.loads((WORK / "buildings2.pkl").read_bytes())
    t = shapely.STRtree([b["poly"] for b in old])
    for a, c in zip(*t.query([b["poly"].representative_point() for b in B], predicate="intersects")):
        if old[c]["seed"] == B[a]["seed"]:
            B[a]["id"], B[a]["tags"], B[a]["city"] = old[c]["id"], old[c]["tags"], old[c]["city"]


if __name__ == "__main__":
    main()
