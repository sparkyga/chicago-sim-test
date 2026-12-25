"""Houses that renew_find.py left alone, because something of the game speaks of their place, though another house stands there now. pipeline/raised.json has those that were looked at one by one:
the height of the laser survey of 2022, floors and year of the permit or the county. The outline stays unless `ring` has another, a shop unless `shop` says so. Puts them into pipeline/today.json, needs none of the big
downloads, and can run again and again. After renew_find.py, before renew.py.

    raised.py --from COMMIT      the chunks as they were before renew.py: the same commit as there
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import shapely
import today
from build_buildings import main_angle
from common import log

HERE = Path(__file__).resolve().parent
MODERN = 6

commit = sys.argv[sys.argv.index("--from") + 1]
with tempfile.TemporaryDirectory() as d:
    subprocess.run(f"git archive {commit} public/data/c public/data/manifest.json | tar -x --strip-components=2 -C {d}", shell=True, check=True, cwd=HERE.parent)
    today.OUT = Path(d)
    B = today.houses(*today.chunks())
T = json.loads((HERE / "today.json").read_text())
ring = lambda r: [[round(float(x), 2), round(float(-y), 2)] for x, y in shapely.get_coordinates(r)[:-1]]
n = 0
for r in json.loads((HERE / "raised.json").read_text()):
    pt = shapely.Point(r["at"][0], -r["at"][1])
    b = min((b for b in B if b["poly"].distance(pt) < 0.5), key=lambda b: b["poly"].area, default=None)
    if b is None or b["poly"].geom_type != "Polygon":
        sys.exit(f"no house at {r['at']}: {r['what']}")
    p, flags = b["poly"], b["vf"]
    if "ring" in r:
        p = shapely.orient_polygons(shapely.Polygon([(x, -z) for x, z in r["ring"]]))
        flags = r.get("flags") or [1, 6, 1, 3]
    c, key = p.centroid, [b["i"], b["j"], b["b"]]
    k = f"t{round(c.x)}_{round(-c.y)}"
    for w in ("gone", "houses"):  # from an earlier run
        T[w] = [q for q in T[w] if not (q.get("b") == key and q["why"] == "raised" or q["id"] == k and q["why"] == "raised")]
    if any(q.get("b") == key for w in ("gone", "houses") for q in T[w]):
        sys.exit(f"today.json knows it already: {r['what']}")
    ground = b["g"]
    T["gone"].append(dict(b=key, at=[round(b["poly"].centroid.x, 1), round(-b["poly"].centroid.y, 1)], seed=b["seed"], area=round(b["poly"].area, 1), style=b["style"], why="raised", id=None))
    T["houses"].append(dict(at=[round(c.x, 1), round(-c.y, 1)], b=None, id=k, seed=b["seed"], why="raised", year=r["year"] or b["year"], levels=r["floors"], style=MODERN if r["year"] > 1990 else b["style"],
                            shop=r.get("shop", b["flag"] & 1), h=r["h"], g=round(ground, 2), base=round(b["base"], 2), th=round(main_angle(p), 5), front=6.0, roof=None,
                            parts=[[None, round(ground + r["h"], 2), [[ring(p.exterior)]]]], flags=[[int(f) for f in flags][: len(ring(p.exterior))]], tags={}, permit=None, measured=0))
    n += 1
line = lambda r: json.dumps(r, ensure_ascii=False, separators=(",", ":"))
(HERE / "today.json").write_text('{"gone":[\n' + ",\n".join(map(line, T["gone"])) + '\n],"houses":[\n' + ",\n".join(map(line, T["houses"])) + '\n],"lots":[\n' + ",\n".join(map(line, T["lots"])) + "\n]}\n")
log("houses put right by hand", n)
