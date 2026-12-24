# Counts of a run of look.cjs against V1: python3 .v2/tools/green/cmp.py $OUT/pics/after      (V1's are in v1-counts.json, "Far", 640x360)
import glob, json, sys
a, b = json.load(open('.v2/tools/green/v1-counts.json')), {}
for f in glob.glob(sys.argv[1] + '/info*.json'):
    for k, v in json.load(open(f)).items(): b.setdefault(k, {}).update(v)
for c in ('summer', 'fall', 'snow', 'spring', 'night', 'xmas'):
    q = [(b[k][c][1] / a[k][c][1], b[k][c][0] - a[k][c][0], k) for k in b if c in b[k] and c in a.get(k, {})]
    if q: print(c.ljust(7), len(q), 'spots: triangles x%.2f, worst x%.2f (%s); calls %+.1f, worst %+d (%s)' % (sum(v[0] for v in q) / len(q), *max(q)[::2], sum(v[1] for v in q) / len(q), *max((v[1], v[2]) for v in q)))
