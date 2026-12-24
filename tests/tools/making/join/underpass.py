"""Turns what underpass.mjs found into src/landmarks/exteriors/underpasses.data.ts:  python underpass.py IN.json [IN.json ...]"""
import glob, json, sys
USE = {9991, 2247, 2248, 13062, 13255, 16805, 9245, 9202, 9144, 9150, 10229, 9789, 13377, 8298, 7551, 7547, 7163, 2896, 7298, 1955, 1956, 2879, 2224, 5912, 2214, 18075, 11221, 6181, 59, 490, 2237, 16387, 16766, 9266, 16836, 10096, 3281, 3420, 7325, 755}
WALLED = {59, 490, 755}  # a wall of the map stands there already: only the walk goes down
SAG = {9144: 0.3, 11221: 0.5}  # the girders are low there: the walk dips, at most 7 in 100
rows = []
for u in (u for f in sys.argv[1:] for u in json.load(open(f))):
    if u["w"] not in USE:
        continue
    L = u["line"]
    if u["w"] == 490 and L[0][2] > 4:  # goes on from walk 755, which ends lower
        L = [[*q[:2], round(3.12 + 0.27 * k / (len(L) - 1), 2), *q[3:]] for k, q in enumerate(L)]
    if any(r[1][0][0] == L[0][0] and r[1][0][1] == L[0][1] for r in rows):
        continue
    pick = sorted({*range(0, len(L), 3), len(L) - 1})
    if len(pick) > 2 and pick[-1] - pick[-2] == 1:
        pick.pop(-2)
    pts = []
    for k in pick:
        near = L[max(0, k - 1): k + 2]
        dip = min(SAG.get(u["w"], 0), 0.07 * min(k, len(L) - 1 - k))
        pts.append((L[k][0], L[k][1], round(L[k][2] - dip, 2), 0 if u["w"] in WALLED else round(max(q[3] for q in near), 1), min(4.0, max(1.0, min(q[4] for q in near)))))
    rows.append((u["side"], pts))
rows.sort(key=lambda r: (round(r[1][0][0] / 80), r[1][0][1]))
with open("src/landmarks/exteriors/underpasses.data.ts", "w") as f:
    f.write("/** Made by tests/tools/making/join/underpass.mjs and underpass.py from the walks of the street network, on a map without these corrections. Side of the street (1: to the left of the line, seen\n *  along it with north up), then points: x, z, height of the walk, height of the bank behind it, metres to the curb. */\n")
    f.write("export const STRETCHES: [side: 1 | -1, line: [x: number, z: number, y: number, bank: number, curb: number][]][] = [\n")
    for s, p in rows:
        f.write(f"  [{s}, [{', '.join('[' + ', '.join(f'{v:g}' for v in q) + ']' for q in p)}]],\n")
    f.write("];\n")
print(len(rows), "stretches")
