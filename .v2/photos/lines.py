#!/usr/bin/env python3
"""lines: what the helpers wrote about the houses on the sheets.   lines.py SET            checks the form, says what is missing or cannot be read
  lines.py SET --jobs            the messages for the helpers, one for each 15 sheets that nobody has read yet
  lines.py SET --proof truth.txt [file]                                 counts field by field how often they agree with somebody who looked closely"""
import collections, glob, json, os, re, sys
D = os.environ.get('OUT', '/tmp/v2out') + '/photos'; F = 'n see floors steps roof wall trim bay door entry windows heads edge ground note leaf front sashes'.split()
BRICK = 'red darkred orange rose brown darkbrown tan yellow cream grey black white'.split(); STONE = 'limestone greystone tan brown grey white cream'.split(); PAINT = 'white cream yellow tan beige lightgrey grey darkgrey black lightblue blue darkblue sage green darkgreen brown red pink purple orange'.split()
OK = dict(see='[yphw]', floors=r'\d+(\+a[\d-]?)?(\+b)?', steps=r'\d+', roof='flat|gable|side|hip|mansard', wall=r'(brick|stone|boards|shingles|stucco|panels|concrete) \w+', trim='white|cream|grey|black|brown|green|red|=|\\w+', bay=r'none|(slant|square|round) (L|C|R|LR|LCR) \d(-\d+)?', door=r'L|C|R|LL|CC|RR|L\+R|L\+C|C\+R|L\+C\+R', entry='flat|recess|hood|porch|piers|full|stack|awning',
    windows=r'(tall|pair|triple|wide|small|french|steel|slider) (\d+|-)( [\w-]+)?', heads='stone|arch|round|hood|brick|wood|none', edge=r'plain|cornice( \w+)?|stone|step|piers|curve|gable|eave', ground=r'home|garage|blank|shop.*|other.*', note='.*', leaf=r'\w+', front=r'(\w+|-)/(\w+|-)', sashes=r'([1-9Bw] ?)+')
LEAF = 'red darkred orange yellow green darkgreen turquoise blue darkblue purple white cream grey black brown wood glass'.split()
def line(s):
    v = [a.strip() for a in s.strip().strip('`').split('|')]
    if not v or not v[0].isdigit(): return None
    more = v[-2:] if len(v) > 18 and re.fullmatch('[0-3]', v[-2]) else []; v = v[:-2] if more else v; v += ['-'] * (len(F) - len(v)); l = dict(zip(F, v)); l['sure'] = int(more[0]) if more else -1; l['why'] = more[1] if more else ''; l['bad'] = [k for k, r in OK.items() if l[k] not in ('-', '') and not re.fullmatch(r, l[k])]; l['n'] = int(l['n']); l['see'] = l['see'].lower()[:1] or 'h'
    for k in l['bad']: l[k] = '-' if k != 'see' else 'h'
    if l['leaf'] == '-' and (q := re.search(r'\b(red|blue|green|teal|turquoise|yellow|orange|black|white|brown|wooden|grey|purple)\b(?: (?!and|with|over|beside)\w+){0,2} doors?\b', l['note'].lower())): l['leaf'] = {'teal': 'turquoise', 'wooden': 'wood'}.get(q[1], q[1])  # lines from before there was a field for it
    if l['leaf'] not in LEAF: l['leaf'] = '-'
    if l['wall'] != '-':
        m, c = l['wall'].split()[:2]
        if m not in ('brick', 'stone'): c = {'darkbrown': 'brown', 'darkred': 'red', 'lightgreen': 'sage', 'orange': 'orange', 'rose': 'pink', 'limestone': 'cream'}.get(c, c); l['wall'] = f'{m} {c}'
        if m == 'stone' and c not in STONE: c = {'lightgrey': 'grey', 'darkgrey': 'grey', 'beige': 'cream', 'yellow': 'tan'}.get(c, c); l['wall'] = f'{m} {c}'
        if c not in (BRICK if m == 'brick' else STONE if m == 'stone' else PAINT) and c not in PAINT: l['bad'].append('wall ' + l['wall']); l['wall'] = '-'
    return l
def fits(l, j):
    """Can this line belong to this house? Stricter than book.py: these are the houses whose first picture was hidden or showed a neighbor. Height and roof of the survey against floors and roof of the photo."""
    if l['floors'] == '-': return True  # no page comes of it
    n = int(l['floors'].split('+')[0]); h = j['h']; low = 1.0 if '+b' in l['floors'] else 0; up = '+a' in l['floors']; pitched = j['roof'] == 'pitched'; h -= 3.2 if re.search(r'set back|terrace', l['note']) and h > n * 4 else 0
    if l['roof'] == 'flat': return (not pitched or h < n * 3.6 + low + 2.2) and n * 2.7 + low * 0.6 <= h <= n * (4.3 if n > 1 else 6.5) + low * 1.4 + 0.6
    if l['roof'] in ('gable', 'hip', 'side', 'mansard'): return n * 2.6 + 0.8 <= h <= n * 3.6 + low * 1.4 + (6.5 if up else 5.2) and (pitched or l['roof'] == 'mansard' or l['roof'] == 'gable' and j['w'] < 9.5)
    return n * 2.6 <= h <= n * 4.3 + low + 3
def kept(part, own=False):
    """The lines of a part that are kept as text in the repository, PART.txt and PART-….txt, by place: {(x, z): (month, how sure the place of the camera is, line)}."""
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines'); out = {}
    for f in [f'{here}/{part}.txt'] if own else sorted(f for f in glob.glob(f'{here}/{part}*.txt') if re.fullmatch(re.escape(part) + r'([^a-z].*)?\.txt', os.path.basename(f))):
      for s in (open(f) if os.path.exists(f) else []):
        if (m := re.match(r'(-?[\d.]+),(-?[\d.]+)\|([\d-]+)\|([\d.-]+)\|(.*)', s)) and (l := line('0|' + m[5])) and l['see'] in 'yp':
            at = (float(m[1]), float(m[2])); was = out.get(at)  # of two lines for a house one in PART-own.txt counts, then the clearer one, then the newer picture
            if not was or (f.endswith('-own.txt'), l['see'] == 'y', m[3]) > (out[at][3], was[2]['see'] == 'y', was[0]): out[at] = (m[3], float(m[4]), l, f.endswith('-own.txt'))
    return {k: v[:3] for k, v in out.items()}
def read(X):
    """All lines of a set, by number. A later file wins."""
    out = {}
    for f in sorted(glob.glob(X + '/read/*.txt'), key=os.path.getmtime):
        for s in open(f):
            if (l := line(s)): out[l['n']] = l
    return out
def close(a, b):
    """Colours that nobody could tell apart in a photo."""
    G = [{'red', 'orange'}, {'red', 'darkred'}, {'red', 'rose'}, {'darkred', 'darkbrown'}, {'darkred', 'brown'}, {'brown', 'darkbrown'}, {'tan', 'yellow'}, {'tan', 'cream'}, {'yellow', 'cream'}, {'orange', 'tan'}, {'rose', 'brown'}, {'white', 'cream'}, {'cream', 'beige'}, {'tan', 'beige'}, {'lightgrey', 'grey'}, {'grey', 'darkgrey'}, {'darkgrey', 'black'}, {'white', 'lightgrey'}, {'lightblue', 'lightgrey'}, {'lightblue', 'blue'}, {'blue', 'grey'}, {'limestone', 'cream'}, {'greystone', 'grey'}, {'greystone', 'tan'}, {'limestone', 'tan'}, {'sage', 'green'}, {'sage', 'lightgrey'}, {'yellow', 'beige'}, {'sage', 'cream'}, {'limestone', 'greystone'}]
    (m, c), (n, d) = a.split(), b.split(); W = ('boards', 'shingles', 'stucco', 'panels'); return (m == n or m in W and n in W) and (c == d or {c, d} in G)
if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit()
    X = D + '/' + sys.argv[1]; J = json.load(open(X + '/sheets.json'))
    if '--jobs' in sys.argv:
        R = read(X); S = collections.defaultdict(list); os.makedirs(X + '/read', exist_ok=True)
        for n in map(int, J): S[J[str(n)]['sheet']].append(n)
        S = {s: v for s, v in S.items() if not all(n in R for n in v)}; K = sorted(S, key=lambda s: min(S[s]))
        while K:
            g = [s for s in K[:15] if s[0] == K[0][0]]; K = K[len(g):]; n = [a for s in g for a in S[s]]
            print(f"First read {os.path.abspath(os.path.dirname(__file__))}/{'strip' if re.search('-(strip|test)$', sys.argv[1]) else 'prompt'}.md: it is your task. Your sheets: {X}/{g[0]}.jpg to {g[-1]}.jpg, {len(g)} of them (houses {min(n)} to {max(n)}, {'about 4' if re.search('-(strip|test)$', sys.argv[1]) else 12} on a sheet). Read them all in one message, then write your lines to {X}/read/{g[0]}.txt. Look at nothing else.\n")
        sys.exit()
    if '--keep' in sys.argv:  # the lines of PART-rest and PART-strip as text into lines/PART-rest.txt, where book.py finds them
        part = sys.argv[1].rsplit('-', 1)[0]; f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines', part + '-rest.txt'); T = {}; n = collections.Counter()
        for s in (open(f) if os.path.exists(f) else []): a, b = s.split('|', 1); T[a] = b
        for e in ('strip', 'rest'):
            Y = f'{D}/{part}-{e}'
            if not os.path.exists(Y + '/sheets.json'): continue
            J = json.load(open(Y + '/sheets.json'))
            for k, l in read(Y).items():
                j = J.get(str(k)); n[e, l['see']] += 1
                if not j or l['see'] not in 'yp' or e == 'strip' and l["sure"] < 3: continue
                if not fits(l, j): n[e, 'other height or roof'] += 1; T.pop(f"{j['at'][0]:g},{j['at'][1]:g}", None); continue
                if e == 'strip': l['note'] = l['note'] if l['note'] != '-' else ''; sure = 0.04
                else: sure = j['shift'][2] if len(j['shift']) > 2 else 0
                T[f"{j['at'][0]:g},{j['at'][1]:g}"] = f"{j['date'][:7]}|{sure:.3f}|" + '|'.join(str(l[q]) or '-' for q in F[1:]) + '\n'
        open(f, 'w').writelines(f'{a}|{b}' for a, b in sorted(T.items(), key=lambda t: [float(v) for v in t[0].split(',')])); print(len(T), 'lines in', f, dict(n)); sys.exit()
    if '--proof' in sys.argv:
        t = {l['n']: l for s in open(sys.argv[3]) if (l := line(s))}; r = {l['n']: l for s in open(sys.argv[4]) if (l := line(s))} if len(sys.argv) > 4 else read(X); C = collections.defaultdict(lambda: [0, 0, 0]); W = []
        both = [n for n in t if n in r and t[n]['see'] in 'yp' and r[n]['see'] in 'yp']; print('seen by both', len(both), 'only by the helper', [n for n in t if n in r and t[n]['see'] in 'hw' and r[n]['see'] in 'yp'], 'only in truth', [n for n in t if n in r and t[n]['see'] in 'yp' and r[n]['see'] in 'hw'])
        for n in both:
            for k in F[2:-4]:
                a, b = t[n][k], r[n][k]
                if a == '-': continue
                if b == '-': C[k][2] += 1; continue
                same = {'floors': lambda: a.split('+')[0] == b.split('+')[0], 'steps': lambda: abs(int(a) - int(b)) <= 3, 'wall': lambda: close(a, b), 'bay': lambda: a.split()[:2] == b.split()[:2], 'door': lambda: a[0] == b[0] and ('+' in a) == ('+' in b), 'windows': lambda: a.split()[0] == b.split()[0] and abs(int(a.split()[1]) - int(b.split()[1])) <= 1, 'ground': lambda: a.split()[0] == b.split()[0]}.get(k, lambda: a == b)()
                C[k][0 if same else 1] += 1
                if not same and k in ('floors', 'wall', 'bay', 'door', 'roof'): W.append(f'{n}:{k} {a} / {b}')
        for k in F[2:-3]: g, w, m = C[k]; print(f'{k:8s} right {g:3d} wrong {w:3d} not seen {m:3d}   {100 * g / max(1, g + w):.0f} %')
        print('; '.join(W)); sys.exit()
    R = read(X); miss = [n for n in map(int, J) if n not in R]; print(len(J), 'houses,', len(R), 'lines,', len(miss), 'missing', miss[:40]); print(collections.Counter(l['see'] for l in R.values()))
    for l in R.values():
        if l['bad']: print(l['n'], l['bad'])
