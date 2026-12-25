"""Notes for the neighborhood builders, one file a part, from what pipeline/renew_find.py found.   .venv/bin/python .v2/bin/new.py   writes .v2/new/<part>.md"""
import collections, glob, math, os, pickle, re, sys
sys.path.insert(0, 'pipeline')
import shapely
import renew_find as r, today
from common import PLAY, WORK
D = pickle.load(open(WORK / 'now/report.pkl', 'rb')); B, gone, out = D['B'], D['gone'], D['out']
pages = pickle.load(open('/tmp/v2out/pages.pkl', 'rb')) if os.path.exists('/tmp/v2out/pages.pkl') else []
pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]
play = shapely.Polygon(PLAY).buffer(30)
N = collections.defaultdict(lambda: collections.defaultdict(list))
where = lambda t: f"{t.get('addr:housenumber', '')} {t.get('addr:street', '')}".strip() or 'no address'
key = lambda s: (re.sub(r'^\S+ ', '', s[0]), int((re.match(r'\d+', s[0]) or [0])[0]))
for m in out:
    if m['style'] == 0 or m['poly'].area < 55 or not play.contains(m['poly'].centroid): continue
    x, z = m['at']; f = m['permit']; a = where(m['tags'])
    k = 'grown' if m['why'] == 'changed' else 'missing' if m['why'] == 'missing before' else 'new'
    N[part(x, z)][k].append((a, f"- [{x:.0f}, {z:.0f}] {a}{' ' + m['tags']['name'] if m['tags'].get('name') else ''}: {m['levels']} floors, {m['h']:.1f} m, {('about ' if not f else '') + str(m['year']) if m['year'] else 'year not known'}, {'height by rule' if 'made' in m['q'] else 'measured'}{'. Permit ' + f[0] + ': ' + f[1][:110] if f else ''}"))
for q in D['empty']:
    c = q['poly'].centroid
    if play.contains(c): N[part(c.x, -c.y)]['empty'].append((q['why'][1].strip() or 'z', f"- [{c.x:.0f}, {-c.y:.0f}] {q['why'][1].strip() or 'no address'}: " + dict(site='building site, new permit ' + q['why'][0], green='grass in 2025', bare='bare ground in 2025', paved='parking in 2025').get(q['kind'], q['kind'])))
for n, b in enumerate(B):
    c = b['poly'].centroid
    if not play.contains(c): continue
    if b.get('held') and b['style'] != 0:
        s = b['s']; N[part(c.x, -c.y)]['held'].append((where(b.get('tags') or {}), f"- [{c.x:.0f}, {-c.y:.0f}] {where(b.get('tags') or {})} {(b.get('tags') or {}).get('name', '')}: on the map {b['h']:.0f} m, measured {s['h17']:.0f} m in 2017 and {s['h22']:.0f} m in 2022 (middle of the roof). Stands in {', '.join(b['held'][:3])}"))
    if b.get('paper') and n not in gone: N[part(c.x, -c.y)]['paper'].append((where(b.get('tags') or {}), f"- [{c.x:.0f}, {-c.y:.0f}] {where(b.get('tags') or {})}: permit to tear down {b['paper']}"))
for p, f in D['skipped']:
    c = p.centroid
    if play.contains(c) and p.area > 55: N[part(c.x, -c.y)]['held'].append(('z', f"- [{c.x:.0f}, {-c.y:.0f}] an outline of {p.area:.0f} m2 that the map lacks, left out because {', '.join(f[:3])} stands there"))
for a, v, at, what, m, l in pages:
    if v == 'delete': N[a]['pages'].append((what, f"- [{at[0]:g}, {at[1]:g}] was: {what[:150]}. Now: " + (f"{m[0]}, {m[1]}, {m[2]:.1f} m, {m[3]} floors" if m else ', '.join(k for k, _ in l) or 'nothing')))
T = dict(pages=('Pages that went with their house', ''), held=('Left alone, because something made by hand stands there', 'The survey of 2022 or a newer outline says something else there. Check by eye: either the page is right already, or the place wants work.'), new=('New since April 2017', 'Outline and height of what stood in April 2022 are measured. "Height by rule": built later, outline from the lot or the map, height from the floors of the permit. Without a permit the year is a guess.'),
         grown=('Old houses that grew or lost something', 'Outline and height as in 2022; year, kind and page stay.'), missing=('Old houses the map lacked', 'They stood in 2017, 2022 and 2025. Kind and year by rule.'), empty=('Empty lots and building sites', ''), paper=('Torn down on paper only', 'A permit, but no proof: they stand. In the photo of spring 2025 they were still there, or the address does not fit the house.'))
for a in sorted(N):
    L = [f'# What is new in the map: {a}', '', 'x east, z south, metres. Made by `.v2/bin/new.py`. Surveys of April 2017 and spring 2022, photos from the air of spring 2022 and spring 2025, permits until December 2026.', '']
    for k, (h, s) in T.items():
        if N[a][k]: L += [f'## {h} ({len(N[a][k])})', ''] + ([s, ''] if s else []) + [t for _, t in sorted(N[a][k], key=key)] + ['']
    open(f'.v2/new/{a}.md', 'w').write('\n'.join(L))
    print(a, {k: len(v) for k, v in N[a].items()})
