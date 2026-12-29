"""Where the Kennedy and its ramps pass over a street: middle of the crossing, the way the upper road runs, half its width. Writes src/landmarks/exteriors/viaducts.girders.ts.
  .venv/bin/python tests/tools/making/join/girders.py"""
import math, sys
sys.path.insert(0, "pipeline")
import shapely
import look
from common import PLAY
osm, _ = look.load(); play = shapely.Polygon(PLAY).buffer(15)
no = (None, "no")
L = [(g, t) for _w, g, _r, t, *_ in osm["lines"] if t.get("highway") and play.intersects(g)]
low = [(g, t) for g, t in L if t["highway"] in ("primary", "secondary", "tertiary", "residential", "unclassified", "primary_link", "secondary_link", "tertiary_link", "motorway", "motorway_link") and t.get("bridge") in no and t.get("tunnel") in no]
over = [(g, t) for g, t in L if t["highway"] in ("motorway", "motorway_link") and t.get("bridge") not in no and "Lake Shore" not in t.get("name", "")]
T, rows = shapely.STRtree([g for g, _ in low]), []
for g, t in over:
    lanes = int(t.get("lanes", "1" if t["highway"] == "motorway_link" else "3")); half = lanes * 1.85 + (1.6 if lanes < 3 else 2.6)
    hit = [p for i in T.query(g, predicate="intersects") for p in getattr(shapely.intersection(g, low[i][0]), "geoms", [shapely.intersection(g, low[i][0])]) if p.geom_type == "Point"]
    if not hit:
        continue
    s = sorted(g.project(p) for p in hit); groups = [[s[0]]]
    for v in s[1:]:
        (groups[-1].append(v) if v - groups[-1][-1] < 90 else groups.append([v]))
    for q in groups:
        m = (q[0] + q[-1]) / 2; a, b, p = g.interpolate(max(0, m - 8)), g.interpolate(min(g.length, m + 8)), g.interpolate(m); l = math.hypot(b.x - a.x, b.y - a.y) or 1
        if play.contains(p):
            rows.append((round(p.x, 1), round(-p.y, 1), round((b.x - a.x) / l, 3), round(-(b.y - a.y) / l, 3), round(half, 1), t.get("name", t["highway"])))
rows.sort()
with open("src/landmarks/exteriors/viaducts.girders.ts", "w") as f:
    f.write("/** Where the Kennedy and its ramps pass over a street. Made by tests/tools/making/join/girders.py: the middle of the crossing (x, z), the way the upper road runs, half its width. */\nexport const DECKS: [x: number, z: number, ux: number, uz: number, half: number][] = [\n")
    for i in range(0, len(rows), 4):
        f.write("  " + " ".join(f"[{', '.join(f'{v:g}' for v in r[:5])}]," for r in rows[i: i + 4]) + "\n")
    f.write("];\n")
print(len(rows), "decks"); [print(r) for r in rows]

# Lamps below the railroad and the Kennedy: two over each street, near its curbs, a third of the way in from either side.
U = [(g, t) for g, t in L if t["highway"] in ("primary", "secondary", "tertiary", "residential", "unclassified") and t.get("bridge") in no and t.get("tunnel") in no]
W = [(g, t) for _w, g, _r, t, *_ in osm["lines"] if play.intersects(g) and t.get("bridge") not in no and (t.get("railway") == "rail" or t.get("highway") == "motorway")]
S, P = shapely.STRtree([g for g, _ in U]), []
for g, t in W:
    for i in S.query(g, predicate="intersects"):
        h, tt = U[i]; q = shapely.intersection(g, h)
        for p in getattr(q, "geoms", [q]):
            if p.geom_type != "Point" or not play.contains(p):
                continue
            s = h.project(p); a, b = h.interpolate(max(0, s - 3)), h.interpolate(min(h.length, s + 3)); l = math.hypot(b.x - a.x, b.y - a.y) or 1; ux, uy = (b.x - a.x) / l, (b.y - a.y) / l; wide = 4.6 if tt["highway"] in ("primary", "secondary") else 3.2
            for e in (1, -1):
                x, y = p.x - uy * e * wide, p.y + ux * e * wide
                if all(math.hypot(x - m, y - n) > 6.5 for m, n in P):
                    P.append((x, y))
P.sort()
with open("src/landmarks/exteriors/viaducts.girders.ts", "a") as f:
    f.write("/** Lamps below the railroad and the Kennedy, over the curb lanes: x, z in turn. */\nexport const LAMPS = [" + ", ".join(f"{x:.1f},{-y:.1f}" for x, y in P) + "];\n")
print(len(P), "lamps")
