"""Names for the map, the street sign and search, and the train routes.

Output: public/data/names.json
  hoods    outline and label point of each neighborhood or area
  streets  street names and their centre lines (whole metres)
  addr     linear fit from map metres to Chicago address numbers
  trains   one path per direction with stops, following the mapped tracks
"""
import heapq
import json
import pickle
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from common import OUT, RAW, WORK, content_polygon, ll_to_local, log, play_polygon
from scipy.spatial import cKDTree
from shapely.geometry import shape

play, content = play_polygon(), content_polygon()
osm = pickle.loads((WORK / "osm.pkl").read_bytes())
REF = {"W": {"Western": 2400, "Damen": 2000, "Ashland": 1600, "Racine": 1200, "Halsted": 800, "Southport": 1400, "Larrabee": 600},
       "N": {"Division": 1200, "North": 1600, "Armitage": 2000, "Fullerton": 2400, "Diversey": 2800, "Belmont": 3200, "Addison": 3600}}

# ------------------------------------------------------------------ streets --
SHORT = {"Avenue": "Ave", "Street": "St", "Boulevard": "Blvd", "Drive": "Dr", "Parkway": "Pkwy", "Court": "Ct", "Place": "Pl", "Road": "Rd", "Terrace": "Ter", "Lane": "Ln", "Square": "Sq"}


FIX = {"Kennedy Express Reversable Lane": "Kennedy Expressway", "Kennedy Express Reversible Lane": "Kennedy Expressway", "Kennedy Express Reversable Ln": "Kennedy Expressway", "Kennedy Express Reversible Ln": "Kennedy Expressway", "Kennedy Fullerton Rd": "", "Western Kennedy Rd": "", "Kennedy Fullerton Road": "", "Western Kennedy Road": "", "North Broadway": "Broadway", "Saint Michaels Court": "St. Michael's Ct"}


def short(n):
    n = FIX.get(n, n)
    n = n.replace("North Jean Baptiste Point DuSable Lake Shore Drive", "DuSable Lake Shore Dr").replace("Jean Baptiste Point DuSable Lake Shore Drive", "DuSable Lake Shore Dr")
    w = n.split()
    if len(w) > 2 and w[0] in ("North", "South", "East", "West"):
        w = w[1:]
    if len(w) > 1 and w[-1] in SHORT:
        w[-1] = SHORT[w[-1]]
    return " ".join(w)


KEEP = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street", "pedestrian", "cycleway", "footway", "path"}
names, lines, raw = {}, [], defaultdict(list)
for _i, g, _r, t, closed in osm["lines"]:
    hw, n = t.get("highway"), t.get("name")
    if hw not in KEEP or not n or hw in ("cycleway", "footway", "path") and n not in ("The 606", "Bloomingdale Trail", "Lakefront Trail", "Lakefront Bike Trail"):
        continue
    if closed and t.get("area") == "yes" or not content.intersects(g):
        continue
    if short(n) and not short(n)[0].isdigit():
        raw[short(n)].append(g)
pts = {"W": [], "N": []}
for n in sorted(raw):
    m = shapely.line_merge(shapely.union_all(raw[n])) if len(raw[n]) > 1 else raw[n][0]
    k = names.setdefault(n, len(names))
    for g in getattr(m, "geoms", [m]):
        if g.geom_type != "LineString":
            continue
        c = np.round(shapely.get_coordinates(g.simplify(1.2))).astype(int)
        lines.append([k] + np.column_stack([c[:, 0], -c[:, 1]]).ravel().tolist())
    for ax in "WN":
        for key, num in REF[ax].items():
            if n in (f"{key} Ave", f"{key} St", f"{key} Pkwy"):
                c = shapely.get_coordinates(shapely.segmentize(m, 60))
                pts[ax].append(np.column_stack([c, np.full(len(c), num)]))
addr = {}
for ax in "WN":
    q = np.vstack(pts[ax])
    A = np.column_stack([np.ones(len(q)), q[:, 0], -q[:, 1]])
    keep = np.ones(len(q), bool)
    for _ in range(4):
        co = np.linalg.lstsq(A[keep], q[keep, 2], rcond=None)[0]
        keep = np.abs(A @ co - q[:, 2]) < 25
    addr[ax] = [float(f"{v:.6g}") for v in co]
    log("address fit", ax, addr[ax], "rms", np.sqrt(np.mean((A[keep] @ co - q[keep, 2]) ** 2)).round(1), "kept", keep.mean().round(2))


def at(w, n):
    """Map metres (E, N) of an address crossing, from the fit."""
    (a, b, c), (d, e, f) = addr["W"], addr["N"]
    return tuple(np.linalg.solve([[b, -c], [e, -f]], [w - a, n - d]))


# ------------------------------------------------------------ neighborhoods --
RENAME = {"Boystown": "Northalsted", "River North": "Near North Side", "Rush & Division": "Gold Coast", "Streeterville": "Gold Coast"}
SKIP = {"Avondale", "Logan Square", "Uptown"}
city = defaultdict(list)
for f in json.loads((RAW / "neighborhoods" / "neighborhoods.geojson").read_text())["features"]:
    n = f["properties"]["pri_neigh"]
    g = shapely.transform(shape(f["geometry"]), lambda c: np.column_stack(ll_to_local(c[:, 0], c[:, 1]))).buffer(0)
    if n not in SKIP and g.intersection(play).area > 2000:
        city[RENAME.get(n, n)].append(g)
city = {n: shapely.union_all(g).buffer(0) for n, g in city.items()}
isle = next(g for i, g, t in osm["areas"] if t.get("name") == "Goose Island" and t.get("place") == "island")
park = shapely.union_all([g for i, g, t in osm["areas"] if t.get("leisure") in ("park", "marina", "nature_reserve", "golf_course") and g.representative_point().x > 700 and g.area > 9000 and "Seward" not in t.get("name", "")] +
                         [g for i, g, t in osm["areas"] if t.get("natural") == "beach" or t.get("tourism") == "zoo"])


def block(w0, w1, n0, n1):
    return shapely.Polygon([at(w0, n0), at(w1, n0), at(w1, n1), at(w0, n1)])


# Drawn here from the address grid, because the city file has no outline for them.
own = {
    "Goose Island": isle,
    "Roscoe Village": block(2400, 1830, 3200, 3600),
    "Southport Corridor": block(1520, 1280, 3200, 3990),
    "Lakeview East": block(690, 100, 2800, 3800).difference(city["Northalsted"]),
}
hoods, taken = [], shapely.Polygon()
order = [(n, own[n]) for n in own] + sorted(city.items(), key=lambda q: q[1].area)
for n, g in order:
    g = shapely.make_valid(g.intersection(play).difference(taken))
    if n == "Lakeview East" or n == "Lincoln Park" or n == "Lake View":
        g = g.difference(park.buffer(4))
    parts = [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > 12000]
    if not parts:
        log("skipped", n)
        continue
    taken = taken.union(shapely.union_all(parts).buffer(0.01))
    big = max(parts, key=lambda p: p.area)
    lab = shapely.maximum_inscribed_circle(big, tolerance=5).coords[0]
    rings = []
    for p in parts:
        c = np.round(shapely.get_coordinates(p.simplify(4).exterior)).astype(int)
        rings.append(np.column_stack([c[:-1, 0], -c[:-1, 1]]).ravel().tolist())
    hoods.append({"n": n, "at": [round(lab[0]), round(-lab[1])], "r": rings})
rest = shapely.make_valid(play.difference(taken))
log("neighborhoods", len(hoods), [h["n"] for h in hoods], "unassigned km2", round(rest.area / 1e6, 2))

# ------------------------------------------------------------------- trains --
pos, out, meta = {}, defaultdict(list), {}
for i, g, refs, t, _c in osm["lines"]:
    if t.get("railway") != "subway" or t.get("service"):
        continue
    c = shapely.get_coordinates(g)
    for r, p in zip(refs, c):
        pos[r] = p
    d = t.get("railway:preferred_direction", "both")
    for a, b in zip(refs, refs[1:]):
        L = float(np.hypot(*(pos[a] - pos[b])))
        if d in ("forward", "both"):
            out[a].append((b, L))
        if d in ("backward", "both"):
            out[b].append((a, L))
        meta[a, b] = meta[b, a] = t.get("tunnel") == "yes"
stops = defaultdict(list)
for i, x, y, t in osm["nodes"]:
    if t.get("public_transport") == "stop_position" and i in pos:
        stops[t.get("name")].append((i, x, y))


def route(a, goals):
    """Shortest legal way from node a to any goal node."""
    best, back, heap = {a: 0.0}, {}, [(0.0, a)]
    while heap:
        d, u = heapq.heappop(heap)
        if u in goals:
            path = [u]
            while u != a:
                u = back[u]
                path.append(u)
            return path[::-1]
        if d > best[u]:
            continue
        for v, L in out[u]:
            if d + L < best.get(v, 1e18):
                best[v] = d + L
                back[v] = u
                heapq.heappush(heap, (d + L, v))
    return None


def near(name, x=None, y=None, r=260):
    q = stops[name]
    return {i for i, a, b in q if x is None or np.hypot(a - x, b - y) < r}


BR = [("Sedgwick", 932, -1065), ("Armitage", -218, -225), ("Fullerton", -234, 577), ("Diversey", -259, 1398), ("Wellington", -271, 1825), ("Belmont", -276, 2197),
      ("Southport", -1130, 2647), ("Paulina", -1731, 2635), ("Addison", -2051, 3027), ("Irving Park", -2068, 3793)]
RD = [("Fullerton", -234, 577), ("Belmont", -276, 2197), ("Addison", -301, 3056), ("Sheridan", -435, 3764)]
BL = [("Damen", -2276, -1140), ("Western", -3061, -453)]
D = pickle.loads((WORK / "decks.pkl").read_bytes())
RXY = np.vstack([q["xy"] for q in D["rails"] if q["net"] == "L"])
RZ = np.concatenate([q["z"] for q in D["rails"] if q["net"] == "L"])
tree = cKDTree(RXY)


def run(line, color, to, seq):
    nodes, stop_nodes = None, []
    for k, (n, x, y) in enumerate(seq):
        goals = near(n, x, y)
        if nodes is None:
            # Start from whichever platform track can reach the next station soonest.
            nx = near(*seq[1])
            opts = [p for p in (route(g, nx) for g in goals) if p]
            p = min(opts, key=lambda q: sum(np.hypot(*(pos[a] - pos[b])) for a, b in zip(q, q[1:])))
            nodes, stop_nodes = p, [p[0], p[-1]]
        elif k > 1:
            p = route(nodes[-1], goals)
            if p is None:
                log("no path", line, to, n)
                return None
            nodes += p[1:]
            stop_nodes.append(p[-1])
    # Run on past both ends to the edge of the map or into the tunnel.
    def extend(u, fwd):
        rev = defaultdict(list)
        if not fwd:
            for a in out:
                for b, L in out[a]:
                    rev[b].append((a, L))
        path, prev = [], None
        for _ in range(600):
            nb = [v for v, _L in (out[u] if fwd else rev[u]) if v != prev and v not in path]
            if not nb:
                break
            if prev is not None:
                d0 = pos[u] - pos[prev]
                nb.sort(key=lambda v: -np.dot(d0, pos[v] - pos[u]) / (np.hypot(*(pos[v] - pos[u])) + 1e-9))
            prev, u = u, nb[0]
            path.append(u)
            if not content.buffer(260).contains(shapely.Point(pos[u])):
                break
        return path
    nodes = extend(nodes[0], False)[::-1] + nodes + extend(nodes[-1], True)
    P = np.array([pos[n] for n in nodes])
    tun = np.array([meta[a, b] for a, b in zip(nodes, nodes[1:])] + [False])
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    where = [float(L[nodes.index(s)]) for s in stop_nodes]
    # Keep surface track plus a short piece of tunnel at each portal.
    open_ = np.nonzero(~tun[:-1])[0]
    lo, hi = L[open_[0]], L[open_[-1] + 1]
    s = np.arange(max(0, lo - 130), min(L[-1], hi + 130), 6.0)
    q = np.column_stack([np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1])])
    d, i = tree.query(q)
    z = np.where(d < 4, RZ[i], np.nan)
    ok = np.isfinite(z)
    z = np.interp(s, s[ok], z[ok])
    under = s < lo - 1, s > hi + 1  # drop away steadily inside the tunnel
    z = np.where(under[0], z - (lo - s) * 0.05, np.where(under[1], z - (s - hi) * 0.05, z))
    ker = np.ones(5) / 5
    z = np.convolve(np.pad(z, 2, mode="edge"), ker, "valid")
    flat = np.round(np.column_stack([q[:, 0], z, -q[:, 1]]) * 20).astype(int).ravel().tolist()
    st = [[n, round(w - s[0], 1)] for (n, _x, _y), w in zip(seq, where) if s[0] <= w <= s[-1]]
    log(line, to, "length", round(s[-1] - s[0]), "stops", st, "track match", ok.mean().round(3), "z", z.min().round(1), z.max().round(1))
    return {"line": line, "to": to, "color": color, "step": 6, "p": flat, "stops": st}


trains = [run("Brown Line", "#62361b", "Kimball", BR), run("Brown Line", "#62361b", "the Loop", BR[::-1]),
          run("Red Line", "#c60c30", "Howard", RD), run("Red Line", "#c60c30", "95th", RD[::-1]),
          run("Blue Line", "#00a1de", "O'Hare", BL), run("Blue Line", "#00a1de", "Forest Park", BL[::-1])]
res = {"hoods": hoods, "streets": {"names": list(names), "lines": lines}, "addr": addr, "trains": [t for t in trains if t]}
(OUT / "names.json").write_text(json.dumps(res, separators=(",", ":")))
log("names.json", round((OUT / "names.json").stat().st_size / 1024), "kB", len(names), "streets", len(lines), "lines")
