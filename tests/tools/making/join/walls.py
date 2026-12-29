"""Turns what walls.mjs found into src/landmarks/exteriors/viaducts.walls.ts:  python walls.py IN.json [IN.json ...]"""
import json, math, sys
import shapely
SKIP = [(-3137, -1838, 25), (-2760, -1350, 25), (-2660, -1369, 25), (-1980, -575, 25), (1490, -1379, 50), (2235, 1970, 35), (-3116, -845, 30)]  # x, z, radius: walks that are on the bridge themselves, tunnels for walkers, banks that are right as they are
rows = []
for u in sorted((u for f in sys.argv[1:] for u in json.load(open(f))), key=lambda u: -len(u["line"])):
    L = u["line"]
    if any(math.hypot(L[len(L) // 2][0] - x, L[len(L) // 2][1] - z) < r for x, z, r in SKIP):
        continue
    # Along the walk the line is a little rough: keep only the corners that matter.
    keep = [L[0]]
    g = shapely.LineString([q[:2] for q in L]).simplify(0.35)
    for x, z in list(g.coords)[1:]:
        k = min(range(len(L)), key=lambda i: math.hypot(L[i][0] - x, L[i][1] - z))
        if math.hypot(L[k][0] - keep[-1][0], L[k][1] - keep[-1][1]) > 1.2:
            keep.append(L[k])
    if len(keep) < 2 or shapely.LineString([q[:2] for q in keep]).length < 2.5:
        continue
    line = shapely.LineString([q[:2] for q in keep])
    if any(shapely.LineString([q[:2] for q in r[2]]).buffer(1.2).intersection(line).length > 0.5 * line.length for r in rows):
        continue
    rows.append((u["side"], min(5.5, max(q[3] for q in L)), [q[:3] for q in keep]))
rows.sort(key=lambda r: (round(r[2][0][0] / 80), r[2][0][1]))
with open("src/landmarks/exteriors/viaducts.walls.ts", "w") as f:
    f.write("/** Walls that hold a bank beside a sidewalk below a bridge, where the map has none. Made by tests/tools/making/join/walls.mjs and walls.py on a map without them. Which side of the way the bank\n *  is on (1: right), how far before the wall the ground goes level, then the foot of the wall: x, z and height of the ground. */\n")
    f.write("export const WALLS: [side: 1 | -1, reach: number, line: [x: number, z: number, y: number][]][] = [\n")
    for s, r, p in rows:
        f.write(f"  [{s}, {r:g}, [{', '.join('[' + ', '.join(f'{v:g}' for v in q) + ']' for q in p)}]],\n")
    f.write("];\n")
print(len(rows), "walls,", round(sum(shapely.LineString([q[:2] for q in r[2]]).length for r in rows)), "m")
