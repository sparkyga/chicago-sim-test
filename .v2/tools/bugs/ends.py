"""Both ends of every mapped bridge, with 30 m of the way that goes on from there, for ends.mjs. Needs data/work/osm.pkl. Writes $OUT/ends.json."""
import collections
import json
import os
import pickle

import shapely
from shapely.ops import substring

d = pickle.load(open("data/work/osm.pkl", "rb"))
play = shapely.Polygon([(x, -z) for x, z in json.load(open("public/data/manifest.json"))["play"]])
FOOT = {"footway", "path", "cycleway", "pedestrian", "steps", "track"}
lines = [(w, g, r, t) for w, g, r, t, *_ in d["lines"] if t.get("highway") and not t.get("tunnel")]
at = collections.defaultdict(list)
for k, (w, g, r, t) in enumerate(lines):
    for n in (r[0], r[-1]):
        at[n].append(k)


def on(n, w, foot, far=30):
    """The ways that go on from a node: points without the first one."""
    out = []
    for k in at[n]:
        w2, g2, r2, t2 = lines[k]
        if w2 == w or (t2["highway"] in FOOT) != foot:
            continue
        g2 = shapely.LineString(g2.coords if r2[0] == n else g2.coords[::-1])
        out.append(list(substring(g2, 0, min(far, g2.length)).coords)[1:])
    return out or [[]]


out = []
for w, g, r, t in lines:
    if not t.get("bridge") or not play.intersects(g):
        continue
    foot, c = t["highway"] in FOOT, list(g.coords)
    for end, (n, back) in enumerate(((r[0], c[::-1]), (r[-1], c))):
        for q in on(n, w, foot):
            out.append(dict(id=w, foot=foot, hw=t["highway"], name=t.get("name", ""), end=end, pts=[(round(x, 2), round(-y, 2)) for x, y in back + q]))
json.dump(out, open(os.environ["OUT"] + "/ends.json", "w"))
print(len(out), "ends")
