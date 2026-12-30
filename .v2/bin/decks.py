#!/usr/bin/env python3
"""decks: .v2/decks-lakevieweast.txt, one house a line, becomes src/landmarks/hoods/lakevieweast-decks.data.ts: flats over shops with open balconies deep in the wall, drawn whole.

A line:   x,z | roof | text | look | floors | columns | shops
  x,z      the place of the building as in list.txt.
  roof     height of the plain edge of the roof as measured on the photo with its grid; all heights are scaled to what the survey gives. 0: no scaling.
  text     address, year if known, what one sees, in one line.
  look     wall=0x… (brick) foot=0x… (ground floor) stone=1 (ground floor of pale stone blocks) line=0x… (stone lines) rail=0x… side=0x… (side walls) frame=0x… part=0,.6 (only this share of the front; the rest gets a line of its own) dots=1 (small stones at the top of the piers) h=… (height of the wall if the survey measured something else)
  floors   heights of the floors over the shop as on the photo, lowest first: where the foot of each balcony opening is.
  columns  from left to right, `;` between them, first the width as a share of the whole front, then
             n=2         open balconies side by side in this strip; n=1,2,1 with their widths as shares
             arch=.6     the top one ends in an arch that rises .6 m; all=1 every floor; one=1 a single arch over the whole strip
             from=1 floors=2   the first floor (0 is the one over the shop) that is open, and how many; the others are plain wall
             tall=1      two floors behind one tall opening with a deck between;  niche=1  a shallow recess with windows
             win=1.4,1.6,2     no balcony but windows: metres wide, high, panes across
             bay=1       a three sided bay with windows
             up=.9 step=1      the parapet of this strip is .9 m higher, in steps;  gable=1.4  a small gable on it;  board=0x…  closed parapets of this colour instead of rails;  color=0x…  another brick;  pier=.5  metres of brick between and beside the openings
  shops    `;` between them: left end, right end as shares, then name=… cloth=0x… (awning) bg=#… (board).  A house without a shop: `win door=.8` (where its front door is, as a share of the front)."""
import gzip, json, math, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
if '-h' in sys.argv: print(__doc__); sys.exit()
import shapely, look
S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); K = {}
for b in B: q = b['poly'].representative_point(); K[f'{q.x:.1f},{-q.y:.1f}'] = b
src = open('.v2/bin/oriels.py').read(); exec(src[src.index('def line_of'):src.index('out, at = ')]); exec(src[src.index('def mute'):src.index("for l in open('.v2/oriels")])
import subprocess, tempfile
T_ = tempfile.mkdtemp(); keys = ['%.1f,%.1f' % eval(l.split('|')[0]) for l in open('.v2/decks-lakevieweast.txt') if '|' in l and l[0] != '#']; json.dump({k: eval(k) for k in keys}, open(T_ + '/a.json', 'w')); subprocess.run(['node', '.v2/bin/middles.mjs', T_ + '/a.json', T_ + '/b.json'], check=True, stdout=subprocess.DEVNULL, env={**os.environ, 'OUT': T_}); MID = json.load(open(T_ + '/b.json'))
out, at = [], {}; num = lambda v: v if v.startswith('0x') else f'{float(v):g}'
for l in open('.v2/decks-lakevieweast.txt'):
    l = l.strip()
    if not l or l.startswith('#'): continue
    k, top, what, lk, fl, cols, *rest = [v.strip() for v in l.split('|')]; k = '%.1f,%.1f' % eval(k); b = K[k]; o = dict(v.split('=') for v in lk.split()); h = float(o.get('h', b.get('h') or 8)); sc = h / float(top) if float(top) else 1; y = lambda v: round(float(v) * sc, 2)
    cam = eval(o['cam']) if 'cam' in o else S[k][0][8:10]; a, e, _ = line_of(b, cam); L = math.dist(a, e); u = ((e[0] - a[0]) / L, (e[1] - a[1]) / L); n = (u[1], -u[0])
    if 'part' in o: a, e, L = (lambda f, t: ((a[0] + u[0] * L * f, a[1] + u[1] * L * f), (a[0] + u[0] * L * t, a[1] + u[1] * L * t), L * (t - f)))(*map(float, o['part'].split(',')))
    P = lambda t, d: (a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d)
    g = b['poly'].buffer(0).intersection(shapely.Polygon([P(-60, 0), P(L + 60, 0), P(L + 60, -90), P(-60, -90)])).union(shapely.Polygon([P(0, 0), P(L, 0), P(L, -2.5), P(0, -2.5)])); g = g.intersection(shapely.Polygon([P(0, 1), P(L, 1), P(L, -90), P(0, -90)])) if 'part' in o else g; g = max(getattr(g, 'geoms', [g]), key=lambda q: q.area); g = shapely.geometry.polygon.orient(shapely.Polygon(g.exterior).simplify(.25)); ring = [[round(x, 2), round(-v, 2)] for x, v in g.exterior.coords[:-1]]
    top_ = float(b.get('h') or 0); loft = ''
    if top_ - h > 1.3:  # the survey goes higher than the front: a storey set back from it
        q = b['poly'].buffer(0).intersection(shapely.Polygon([P(-60, -3.6), P(L + 60, -3.6), P(L + 60, -90), P(-60, -90)])).buffer(-.35); q = max(getattr(q, 'geoms', [q]), key=lambda v: v.area)
        if q.area > 30: q = shapely.geometry.polygon.orient(shapely.Polygon(q.exterior).simplify(.4)); loft = f", loft: {{ ring: {json.dumps([[round(x, 2), round(-v, 2)] for x, v in q.exterior.coords[:-1]])}, h: {top_:.2f} }}"
    C = []
    for c in cols.split(';'):
        w, *kv = c.split(); q = dict(w=float(w))
        for v in kv:
            m, v = v.split('=')
            q[m] = [float(t) for t in v.split(',')] if ',' in v else 'true' if m in ('all', 'one', 'tall', 'niche', 'bay', 'step') else v if v.startswith('0x') else float(v)
            if m == 'n' and isinstance(q[m], float): q[m] = int(q[m])
        C.append(q)
    R = []
    for s in (rest[0].split(';') if rest and not rest[0].startswith('win') else []):
        t = re.findall(r'(\w+)=("[^"]*"|\S+)', s); q = dict(a=float(s.split()[0]), b=float(s.split()[1]))
        for m, v in t: q[m] = v if v.startswith('0x') else float(v) if m == 'door' else "'" + v.strip('"').replace("'", '’') + "'"
        R.append(q)
    door = re.search(r'door=([\d.]+)', rest[0]) if rest and not R else None; door = f', door: {door[1]}' if door else ''
    js = lambda v: '[' + ', '.join(map(js, v)) + ']' if isinstance(v, list) else '{ ' + ', '.join(f'{m}: {js(c)}' for m, c in v.items()) + ' }' if isinstance(v, dict) else f'{v:g}' if isinstance(v, float) else str(v)
    look_ = ''.join(f', {m}: {o[m]}' for m in ('side', 'line', 'foot', 'rail', 'frame', 'cope') if m in o) + ''.join(f', {m}: true' for m in ('stone', 'dots') if m in o)
    out.append(mute(f"  // {what}\n  {{ id: '{k}', at: {js(MID[k])}, ring: {js(ring)}, y: {b['gmed']:.2f}, h: {h:.2f}, to: [[{n[0]:.3f}, {-n[1]:.3f}]], wall: {o['wall']}{look_}, ys: {js([y(v) for v in fl.split()])}, cols: {js(C)}, panes: {js(R)}{door}{loft} }},", .08)); at[k] = 1; print(what[:50], f'front {L:.1f} m, {h:.1f} m high, scale {sc:.2f}')
open('src/landmarks/hoods/lakevieweast-decks.data.ts', 'w').write("import type { Deck } from './lakevieweast-decks';\n\n/** Flats with open balconies in Lake View East, after street photos of 2022 to 2024. Made by .v2/bin/decks.py from what was measured on them. */\nexport const DECKS: Deck[] = [\n" + '\n'.join(out) + '\n];\n'); json.dump(at, open('.v2/decks-at.json', 'w'))
