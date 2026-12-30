"""Which houses a part has and which pictures show each of them. Used by sheets.py and book.py."""
from base import *
def streets(b): t = b.get('tags') or {}; return t.get('addr:street', ''), t.get('addr:housenumber', '')
def houses(part, only=None):
    osm, H, T = city(); hd = hoods(); hx = np.array([(a[0], a[1]) for a in hd]); play = shapely.Polygon(PLAY); out = []
    for b in H:
        c = b['poly'].centroid
        if b['poly'].area < 45 or b['style'] in (0, 14, 15) or not play.contains(c) or hd[int(((hx - [c.x, -c.y]) ** 2).sum(1).argmin())][2] != part: continue
        s, n = streets(b)
        if only and not re.search(only, s, re.I): continue
        out.append(b)
    return out
def picks(S, pics=None):
    """For every house its front and its pictures, the best first."""
    osm, H, T = city(); P = pics or Pics([b['poly'] for b in S]); A = []
    for b in S:
        h = front(b); A.append((b, h, sorted(((s, p) for p in P.near(b['poly'], 42) if (s := sight(p, h, b, H, T)) is not None), key=lambda a: a[0]) if h else []))
    return A
# ------------------------------------------------------------------ what is known already
GUESS = re.compile(r"guess|record|census|permit|licen[cs]e|^New brick house|no photo|\((?:[^()]*\b(?:county|survey|air|year)\b[^()]*)\)\s*$", re.I)
SEEN = re.compile(r"\b(?:red|brown|tan|yellow|gold|golden|cream|white|grey|gray|black|blue|green|pale|dark|orange|rose|buff|pink|limestone|copper|violet)\b|\bbays?\b|window|sash|gable[ds]?\b|porch|cornice|door|stair|steps|boards|shingle|siding|arch|parapet|balcon|panel|trim|lintel|awning|frames|glass|canopy|painted|corner tower|turret|column|pier|band|brackets|after (?:a|the) (?:photo|picture|street)|seen from|street (?:camera|photo|picture)", re.I)
LISTED = re.compile(r'photos? in (?:a )?listings?\b|listing photo|picture its listing', re.I)  # rests on a photo of a listing: a sure street photo takes its place
def guessed(p):
    """Was this page of the book written from records, without anybody seeing the front? Such a page gives way to a photo."""
    if LISTED.search(p['what']) and not re.search(r'after a street picture of 20|street photo of 20', p['what']): return not p.get('made')
    if str(p.get('file')).endswith('Streets'): return False  # main streets looked at one by one
    if re.search(r'after a street picture of 20', p['what']): return False  # read by hand off a picture, whatever else the page rests on
    if p.get('file') == 'rest': return not p.get('made') and not re.search(r'(?<!no )(?<!air )(photo|picture)', p['what'])  # that file says of itself that nobody has seen these fronts
    if re.search(r'street photo of 20\d\d', p['what']): return False  # written after a photo, whatever else the sentence says
    if re.search(r'Streets$|streets', p.get('file', '')) and not re.search(r'guess|no photo', p['what']): return False  # main streets were looked at one by one
    return not p.get('made') and (bool(GUESS.search(p['what'])) or not SEEN.search(p['what']))
OWN = [(0, 0, os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md')]  # the files book.py writes itself: what stands in them is never held against new lines
def book():
    """What the book says of buildings: a tree over their places, and the pages. Made anew when a file of the book has changed."""
    f = D + '/book.json'; old = os.path.getmtime(f) if os.path.exists(f) else 0
    if any(os.path.getmtime(g) > old for g in glob.glob('src/world/book/*.ts') + ['src/world/hung.ts'] if os.path.basename(g) != 'photo.ts' and not any(os.path.basename(g) == h[2] + '-photos.ts' for h in OWN)): subprocess.run(['node', '.v2/bin/pages.mjs', f], check=True, stdout=subprocess.DEVNULL, env={**os.environ, 'FULL': '1'})
    J = json.load(open(f)); P = J['pages']; return shapely.points([(p['at'][0], -p['at'][1]) for p in P]), P, shapely.points([(a, -b) for a, b in J['hung']])
def known(S):
    """For every house: 'hand' (drawn or looked at by somebody, stays as it is), 'guess' or '' and its page."""
    Q, P, hung = book(); T = shapely.STRtree([b['poly'] for b in S]); out = [('', None)] * len(S)
    for i, k in zip(*[a.tolist() for a in T.query(hung, predicate='within')]): out[k] = ('hand', None)
    c = D + '/cleared.json'; old = os.path.getmtime(c) if os.path.exists(c) else 0  # what is drawn whole by hand takes the mapped building away
    if any(os.path.getmtime(g) > old for g in glob.glob('src/landmarks/**/*.ts', recursive=True)): subprocess.run(['node', 'tests/tools/cleared.mjs', c], check=True, stdout=subprocess.DEVNULL)
    W = shapely.union_all([shapely.Polygon([(x, -z) for x, z in r]).buffer(0) for r in json.load(open(c)) if len(r) > 2]); shapely.prepare(W)
    for k in set(T.query(W, predicate='intersects').tolist()):
        if W.intersection(S[k]['poly']).area > 0.6 * S[k]['poly'].area: out[k] = ('hand', None)
    inside = sorted(zip(*[a.tolist() for a in T.query(Q, predicate='within')])); got = {i for i, _ in inside}; HT = city()[2]
    for i, k in zip(*[a.tolist() for a in T.query(Q, predicate='dwithin', distance=2.5)]):  # a page just beside a house and in no other one: the outlines of the game differ a little from these
        if i not in got and not len(HT.query(Q[i], predicate='within')): inside.append((i, k)); got.add(i)
    for i, k in inside:
        if P[i]['file'].endswith('Photos'): continue
        if out[k][1] is not None and not guessed(P[i]): out[k] = ('hand', P[i]); continue  # two pages for one house: the one somebody has seen counts
        if out[k][1] is None: out[k] = ('hand' if out[k][0] == 'hand' or not guessed(P[i]) else 'guess', P[i])
    return out
_r = None
def record(b):
    """What the county knows of a home: walls, year, flats."""
    global _r
    if _r is None: L = json.load(open('pipeline/homes.json')); _r = L, shapely.STRtree([shapely.Point(r[0], -r[1]) for r in L])
    k = _r[1].query(b['poly'], predicate='intersects'); r = _r[0][int(k[0])] if len(k) else None
    return dict(walls=['', 'wood', 'brick', 'wood+brick', 'stucco'][r[2]] if r else '', year=(r[3] if r and r[3] else b.get('year')) or 0, flats=r[5] if r else 0, levels=int(b.get('levels') or 0))
_n = None
def rebuilt(b):
    """The day of the last permit for a new building at this address, or ''. A picture from before shows what stood there earlier, one from the next ten months a building site."""
    global _n
    if _n is None:
        _n = collections.defaultdict(list)
        for f in glob.glob('.v2/permits/*.md'):
            for m in re.finditer(r'^- new (\S+) (\d+) [NSEW] (.+?) \[(-?\d+), (-?\d+)\] (.*)$', open(f).read().split('## Garages')[0], re.M):
                if re.search(r'stor(?:y|ies|ey)|residen|famil|building|dwelling|home|house|unit', m[6]) and not re.search(r'\btent|canop|temporar|stage|addition|trailer|sign\b', m[6]): _n[int(m[2])].append((m[1], re.sub(r'\W', '', m[3].lower().rsplit(' ', 1)[0]), int(m[4]), int(m[5])))
    s, n = streets(b); v = [int(a) for a in re.findall(r'\d+', n)][:2]; q = b['poly'].centroid; s = re.sub(r'\W', '', re.sub(r'^(north|south|east|west) ', '', s.lower()).rsplit(' ', 1)[0])
    if not v: return ''
    lo, hi = min(v), max(v) if len(v) > 1 and 0 <= v[-1] - v[0] < 60 else min(v)
    return max((d for k in range(lo, hi + 1, 2) for d, t, x, z in _n.get(k, []) if t == s and math.hypot(x - q.x, z + q.y) < 60), default='')
def shows(p, b, year, new):
    """Can this picture show the house that stands there now? Not if a permit for a new building or the year of the house is later."""
    if year and int(p[3][:4]) < year: return False
    if new: a = int(p[3][:4]) * 12 + int(p[3][5:7]) - int(new[:4]) * 12 - int(new[5:7]); return a >= 10
    return True
def paged(part):
    """Places that have a page after a photo, or a line with floors and a wall that the survey contradicts, here or in any branch that is fetched."""
    out = set(); f = f'src/world/book/{part}-photos.ts'; B = [b.strip() for b in subprocess.run(['git', 'branch', '-r', '--format=%(refname:short)', '--list', 'origin/claude/v2-finish-*'], capture_output=True, text=True).stdout.split() if 'photo-rest' not in b]
    for e in ('', '-rest'):
        g = f'.v2/photos/lines/{part}{e}.txt'
        for s in [open(g).read() if os.path.exists(g) else ''] + [subprocess.run(['git', 'show', f'{b}:{g}'], capture_output=True, text=True).stdout for b in B]: out |= {(float(m[1]), float(m[2])) for m in re.finditer(r'^(-?[\d.]+),(-?[\d.]+)\|[^|]*\|[^|]*\|[yp]\|\d[^|]*\|[^|]*\|[^|]*\|\w+ \w+\|', s, re.M)}
    for s in [open(f).read() if os.path.exists(f) else ''] + [subprocess.run(['git', 'show', f'{b}:{f}'], capture_output=True, text=True).stdout for b in B]: out |= {(float(m[1]), float(m[2])) for m in re.finditer(r"^  \[(-?[\d.]+), (-?[\d.]+), '", s, re.M)}
    return out
