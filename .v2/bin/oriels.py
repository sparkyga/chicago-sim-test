#!/usr/bin/env python3
"""oriels: .v2/oriels-lakevieweast.txt, one house a line, becomes src/landmarks/hoods/lakevieweast-oriels.data.ts.

A line:   x,z | top | text | pieces | options
  top      height of the roof edge of the main wall as read on the grid of the photo. All heights are scaled to the height the survey gives (0: no scaling, heights are real metres).
  options  h=… the real height of that roof edge, if the survey measured something else (a tower, a chimney).  high=… the walls of the page end there.  cam=x,z a standpoint that says which wall is meant.
Pieces, `;` between them. f is the MIDDLE of the piece and w its width, both as shares of the whole front from its left end; y are heights; colours 0x…:
  o f w y0 y1 colour sill sill …   a bay that stands out before the wall from y0 to y1, with a window at every sill. h= height of its windows; b= colour of the panels under them; trim=; frame= of the windows;
        n=6 a round one (without n: three sides); d=.9 how far it stands out in metres; foot=1 it stands on the ground (y0 0); code=brick|stone|boards what it is made of (without: painted metal);
        at=1 round the LEFT corner of the front, at=-1 the right one: then f is 0 and w its width in METRES, n=8 or 12;
        top=cone|dome|gable|crest with up= its height and tc= its colour (cone: a pointed roof; crest: a low arch)
  g f w y h colour       a gable on the wall: y its foot, h its height.  eye=round|pair a window in it, code=brick|boards|shingle, roof= colour of its roof, deep= metres it goes back
  a f width height colour    an arched door of stone, width in METRES.  leaf= colour of the door, porch=1 two columns and a beam before it
  r f w y y …            iron balconies that stand out, one at each height (their floor).  d= metres deep, c= colour, door=1 a glass door behind each
  p f w y0 y1 colour     a flat panel of another colour or stuff.  code=brick|stone|hewn (rough blocks)|boards|cut (smooth stone)
  t f w y0 y1 colour     dark timber framing over plaster (the plaster is the wall or a panel p)
  m f w y h colour       a steep strip of roof on top of the wall (mansard).  n=2 dormers, round=1 with arched windows
  s f w y drop out colour colour2   cloth over a shop: height at the wall, metres it drops, metres it stands out; with a second colour striped
  k y h d colour         a cornice along the whole front: foot, height, metres it stands out
  c f width y out colour     a straight stair to a door at height y, width and out in METRES
  e f y radius           a round window in a square of pale stone"""
import json, math, os, re, sys, gzip
if '-h' in sys.argv: print(__doc__); sys.exit()
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline']
import shapely, look
S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); K = {}
for b in B: q = b['poly'].representative_point(); K[f'{q.x:.1f},{-q.y:.1f}'] = b
CODE = dict(brick='M.BRICK', stone='M.STONE', hewn='M.HEWN', boards='M.BOARDS', cut='M.CONCRETE', shingle='M.SHINGLE')
def line_of(b, cam):
    """The front as one straight line from end to end, bays in the outline left out, and how far they stand out."""
    g = b['poly'].simplify(.25).exterior; g = g if g.is_ccw else shapely.LinearRing(g.coords[::-1]); c = list(g.coords); q = b['poly'].centroid; best = None
    for (ax, ay), (bx, by) in zip(c[:-1], c[1:]):
        l = math.hypot(bx - ax, by - ay)
        if l < 1.2: continue
        nx, ny = (by - ay) / l, -(bx - ax) / l; to = math.hypot(cam[0] - q.x, -cam[1] - q.y); f = (nx * (cam[0] - q.x) + ny * (-cam[1] - q.y)) / to; w = l * (f if f > 0.55 else 0)
        if best is None or w > best[0]: best = (w, (ax, ay), ((bx - ax) / l, (by - ay) / l), (nx, ny))
    _, a, u, n = best; s = [(x - a[0]) * u[0] + (y - a[1]) * u[1] for x, y in c]; o = [(x - a[0]) * n[0] + (y - a[1]) * n[1] for x, y in c]; near = [t for t, e in zip(s, o) if e > -3]; lo, hi = min(near), max(near); P = lambda t, e: (a[0] + u[0] * t + n[0] * e, a[1] + u[1] * t + n[1] * e); cut = b['poly'].buffer(0).intersection(shapely.Polygon([P(lo - 9, .2), P(hi + 9, .2), P(hi + 9, 9), P(lo - 9, 9)])); bumps = []
    for q in getattr(cut, 'geoms', [cut]):
        if q.geom_type != 'Polygon' or q.area < .4: continue
        T = [(x - a[0]) * u[0] + (y - a[1]) * u[1] - lo for x, y in q.exterior.coords]; bumps.append((min(T), max(T), max((x - a[0]) * n[0] + (y - a[1]) * n[1] for x, y in q.exterior.coords)))
    return (a[0] + u[0] * lo, a[1] + u[1] * lo), (a[0] + u[0] * hi, a[1] + u[1] * hi), bumps
out, at = [], {}; mid0 = lambda q: (q[0] + q[1]) / 2
def mute(t, much=.3):  # paint and metal glow in the light of the game: a third less colour, a little darker
    def f(m): v = int(m[0], 16); c = [v >> 16, v >> 8 & 255, v & 255]; g = c[0] * .3 + c[1] * .59 + c[2] * .11; k = much if max(c) - min(c) > 24 else .1; return '0x%06x' % sum(round((a + (g - a) * k) * .95) << q for a, q in zip(c, (16, 8, 0)))
    return re.sub(r'0x[0-9a-f]{6}', f, t)
for l in open('.v2/oriels-lakevieweast.txt'):
    l = l.split('#')[0].strip()
    if not l: continue
    k, top, what, *rest = [v.strip() for v in l.split('|')]; k = '%.1f,%.1f' % eval(k); b = K[k]; cam = S[k][0][8:10] if k in S else None; opt = dict(v.split('=') for v in rest[1].split()) if len(rest) > 1 else {}
    if 'cam' in opt: cam = eval(opt['cam'])
    e0, e1, bumps = line_of(b, cam); L = math.dist(e0, e1); h = float(opt.get('h', b.get('h') or 8)); sc = h / float(top) if float(top) else 1; y = lambda v: round(float(v) * sc, 2); m = lambda v: round(float(v) * L, 2); R = {}; used = set()
    for p in rest[0].split(';'):
        t = p.split(); kv = dict(v.split('=') for v in t if '=' in v); v = [q for q in t if '=' not in q]; z = {}
        if v[0] == 'o':
            z = dict(t=m(v[1]), w=m(v[2]) if 'at' not in kv else float(v[2]), y=[y(v[3]), y(v[4])], ys=[y(q) for q in v[6:]], c=v[5])
            # Where the survey has the bay in its outline, it stands there and is as wide, with a hand's breadth to spare.
            near = min(bumps, key=lambda q: abs((q[0] + q[1]) / 2 - z['t']) if 'at' not in kv else abs((0 if kv['at'] == '1' else L) - (q[0] + q[1]) / 2), default=None)
            if near and near[1] - near[0] < 0.75 * L:
                if near in used and abs(mid0(near) - z['t']) < 2.5: continue  # two bays on the photo, one broad one in the survey
                mid, wide, d = (near[0] + near[1]) / 2, near[1] - near[0], near[2]
                if 'at' not in kv and abs(mid - z['t']) < min(2.6, 0.3 * L) and near not in used:
                    used.add(near); z.update(t=round(mid, 2), w=round(wide + .24, 2), snap=1, d=round(max(float(kv.get('d', 0)), d + .12), 2))
                elif 'at' in kv and abs(mid - (0 if kv['at'] == '1' else L)) < 0.45 * L: used.add(near); r = max(float(v[2]), wide + .3, d + .5) / 2; z.update(t=round(mid, 2), w=round(2 * r, 2), cx=round(d + .12 - r * .94, 2))
            for a in ('h', 'up'):
                if a in kv: z[a] = y(kv[a])
            for a in ('b', 'tc', 'trim', 'frame', 'n', 'at'):
                if a in kv: z[a] = kv[a]
            if 'd' in kv and 'd' not in z: z['d'] = float(kv['d'])
            if 'code' in kv: z['code'] = CODE[kv['code']]
            if 'foot' in kv: z['foot'] = 'true'
            if 'top' in kv: z['top'] = f"'{kv['top']}'"
            R.setdefault('oriels', []).append(z)
        elif v[0] == 'g':
            z = dict(t=m(v[1]), w=m(v[2]), y=y(v[3]), h=y(v[4]), c=v[5])
            if 'eye' in kv: z['eye'] = f"'{kv['eye']}'"
            if 'roof' in kv: z['roof'] = kv['roof']
            if 'deep' in kv: z['deep'] = kv['deep']
            if 'code' in kv: z['code'] = CODE[kv['code']]
            R.setdefault('gables', []).append(z)
        elif v[0] == 'a': z = dict(t=m(v[1]), w=float(v[2]), h=y(v[3]), c=v[4], **({'leaf': kv['leaf']} if 'leaf' in kv else {}), **({'porch': 'true'} if 'porch' in kv else {})); R.setdefault('arches', []).append(z)
        elif v[0] == 'r': z = dict(t=m(v[1]), w=m(v[2]), ys=[y(q) for q in v[3:]], **({'door': 'true'} if 'door' in kv else {}), **({'d': kv['d']} if 'd' in kv else {}), **({'c': kv['c']} if 'c' in kv else {})); R.setdefault('rails', []).append(z)
        elif v[0] == 'p': z = dict(t=m(v[1]), w=m(v[2]), y=[y(v[3]), y(v[4])], c=v[5], **({'code': CODE[kv['code']]} if 'code' in kv else {})); R.setdefault('panels', []).append(z)
        elif v[0] == 'c': z = dict(t=m(v[1]), w=float(v[2]), y=y(v[3]), out=float(v[4]), c=v[5]); R.setdefault('climbs', []).append(z)
        elif v[0] == 's': z = dict(t=m(v[1]), w=m(v[2]), y=y(v[3]), drop=float(v[4]), out=float(v[5]), c=v[6], **({'c2': v[7]} if len(v) > 7 else {})); R.setdefault('cloths', []).append(z)
        elif v[0] == 'm': z = dict(t=m(v[1]), w=m(v[2]), y=y(v[3]), h=y(v[4]), c=v[5], **({'n': int(kv['n'])} if 'n' in kv else {}), **({'round': 'true'} if 'round' in kv else {})); R.setdefault('steeps', []).append(z)
        elif v[0] == 't': z = dict(t=m(v[1]), w=m(v[2]), y=[y(v[3]), y(v[4])], c=v[5]); R.setdefault('timbers', []).append(z)
        elif v[0] == 'e': R.setdefault('eyes', []).append([m(v[1]), y(v[2]), float(v[3])])
        elif v[0] == 'k': R['crown'] = [y(v[1]), y(v[2]), float(v[3]), v[4]]
    for q in R.get('oriels', []) + R.get('gables', []) + R.get('rails', []):
        if 'at' in q or q.pop('snap', 0): continue
        lo, hi = max(.3 if 'y' in q and isinstance(q['y'], list) else .12, q['t'] - q['w'] / 2), min(L - (.3 if 'y' in q and isinstance(q['y'], list) else .12), q['t'] + q['w'] / 2); q['t'], q['w'] = round((lo + hi) / 2, 2), round(hi - lo, 2)
    js = lambda v: '[' + ', '.join(map(js, v)) + ']' if isinstance(v, list) else '{ ' + ', '.join(f'{a}: {js(c)}' for a, c in v.items()) + ' }' if isinstance(v, dict) else str(v)
    out.append(mute(f"  // {what}\n  {{ a: [{e0[0]:.2f}, {-e0[1]:.2f}], b: [{e1[0]:.2f}, {-e1[1]:.2f}], y: {b['gmed']:.2f}, " + ', '.join(f'{a}: {js(v)}' for a, v in R.items()) + ' },')); at[k] = {**({'top': 'coping', 'edge': 'none'} if 'crown' in R or 'steeps' in R or any(q.get('w', 0) > 1.9 for q in R.get('gables', [])) else {}), **({'high': float(opt['high'])} if 'high' in opt else {})}; print(what[:46], f'front {L:.1f} m, bays in the outline {[(round(q[0], 1), round(q[1], 1), round(q[2], 1)) for q in bumps]}, scale {sc:.2f}')
open('src/landmarks/hoods/lakevieweast-oriels.data.ts', 'w').write("import { M } from '../../game/art';\nimport type { House } from './lakevieweast-oriels';\n\n/** Oriels, towers, gables, stone doors and balconies in Lake View East, after street photos of 2022 to 2024. Made by .v2/bin/oriels.py from what was measured on them. */\nexport const ORIELS: House[] = [\n" + '\n'.join(out) + '\n];\n')
json.dump(at, open('.v2/oriels-at.json', 'w'))
