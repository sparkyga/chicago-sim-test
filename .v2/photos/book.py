#!/usr/bin/env python3
"""book: turns the lines of the helpers into pages, checked against the survey, src/world/book/PART-photos.ts. See .v2/briefs/photos.md.

  .venv/bin/python .v2/photos/book.py PART [SET …]     takes the lines of the sets PART and PART-… (or the named ones); a later set wins
  KEPT=1 takes only the lines in .v2/photos/lines/PART.txt, where every run keeps them. That needs neither pictures nor $OUT.
  DRY=1 only says what it would do.   Writes $OUT/photos/PART/doubt.txt: houses it did not dare to change, with the reason.

A page after a photo that somebody wrote by hand stays, a page guessed from records goes out of its file, and what it knew that a photo cannot show (a shop, the height of the walls, the roof from the air) goes along."""
import sys
if len(sys.argv) < 2: print(__doc__); sys.exit()
from pick import *
from lines import F, LEAF, kept as kept_lines, read
part = sys.argv[1]; SETS = [] if os.environ.get('KEPT') else sys.argv[2:] or [os.path.basename(p) for p in sorted(glob.glob(f'{D}/{part}*'), key=os.path.getmtime) if re.fullmatch(part + r'(-.*)?', os.path.basename(p)) and os.path.exists(p + '/sheets.json') and '-proof' not in p]
src = lambda n: re.findall(r"'(\w+)'", n) if "'" in n else re.findall(r'(\w+):', n)
IX = open('src/world/book/index.ts').read(); lst = lambda n: src(re.search(rf'export const {n} = ([\[{{].*?[\]}}]) as const', IX, re.S)[1])
KIND, TRIM, FRAME, WIN, OVER, CREST, EDGE, METAL, BAY, ENTRY, TRADES = map(lst, 'KIND TRIM FRAME WINDOW OVER CREST EDGE METAL BAY ENTRY TRADES'.split())
WALL = [f'brick {c}' for c in 'red darkred orange rose brown darkbrown tan yellow cream grey black white'.split()] + [f'stone {c}' for c in 'limestone greystone tan brown grey white cream'.split()] + ['paint ' + c for c in 'white cream yellow tan beige lightgrey grey darkgrey black lightblue blue darkblue sage green darkgreen brown red pink purple orange'.split()]
HEX = [int(h, 16) for h in re.findall(r'0x([0-9a-f]{6})', re.search(r'WALL = \[(.*?)\];', open('src/world/book/photo.ts').read(), re.S)[1])]; assert len(HEX) == len(WALL)
TC = [int(h, 16) for h in re.findall(r'0x([0-9a-f]{6})', re.search(r'TRIMS = \[(.*?)\]', open('src/world/build/look.ts').read())[1])]
SELL = {'tavern': 'bar pub tavern brewery club', 'restaurant': 'restaurant food diner grill sushi thai indian chicken burger sandwich deli', 'taqueria': 'taqueria mexican tacos burrito', 'pizza': 'pizza', 'cafe': 'cafe coffee tea icecream juice', 'cleaner': 'cleaner cleaners drycleaner', 'hair': 'hair salon barber beauty spa waxing massage tattoo', 'clothes': 'clothes clothing boutique fashion bridal shoes', 'grocer': 'grocer grocery market convenience', 'bakery': 'bakery donuts', 'bank': 'bank', 'dentist': 'dentist dental clinic medical doctor health chiropractor therapy', 'books': 'books comics', 'hardware': 'hardware paint', 'florist': 'florist flowers', 'liquor': 'liquor wine', 'nails': 'nails', 'optician': 'optician optical glasses eyewear', 'phone': 'phone phones', 'furniture': 'furniture interior design mattress rugs lighting', 'realty': 'realty office insurance lawyer property agency', 'tailor': 'tailor', 'pet': 'pet pets vet veterinary dog', 'bike': 'bike bikes bicycle bicycles', 'laundry': 'laundry laundromat', 'gym': 'gym fitness yoga dance pilates martial', 'noodles': 'noodles ramen pho chinese vietnamese korean asian', 'jeweler': 'jeweler jewelry', 'gallery': 'gallery art frames'}
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'; rgb = lambda c: np.array([c >> 16, c >> 8 & 255, c & 255], float)
def eave(b):
    """Height of the front wall: to the edge of the roof."""
    r = b['roof']
    if not r: return b['h']
    c = b['poly'].centroid; X = shapely.get_coordinates(b['poly'].exterior) - [c.x, c.y]; u = X[:, 0] * math.cos(b['th']) + X[:, 1] * math.sin(b['th']); v = -X[:, 0] * math.sin(b['th']) + X[:, 1] * math.cos(b['th']); d = abs((v if r['axis'] == 0 else u) - r['off']); t = u if r['axis'] == 0 else v; k = max(0, (np.ptp(t) - np.ptp(v if r['axis'] == 0 else u)) / 2); d = np.maximum(d, abs(t - r['t0']) - k) if r['kind'] == 'hip' else d; return max(2.5, r['top'] - r['slope'] * d.max() - b['gmed'])
def page(l, b, j, old):
    """One line as a page, or a reason why not."""
    if l['wall'] == '-' or l['floors'] == '-': return 'no wall or floors'
    if l['roof'] == 'side' and j['w'] < 9.5 and re.search('gable', l['note']) and not re.search(r'\b(two|twin|three|small|little|tiny|double)\b[a-z ]*gable', l['note']): l = {**l, 'roof': 'gable'}  # one gable to the street before a roof along it: what one sees is the gable
    m, c = l['wall'].split(); n = int(l['floors'].split('+')[0]); year = j['year'] or 1905; note = l['note'].lower(); shop = l['ground'].startswith('shop') or l['ground'] == '-' and bool(b['shop']) or bool((old or {}).get('sells')) and not (l['see'] == 'y' and l['ground'] in ('home', 'garage', 'blank')); p = {}; flat = l['roof'] in ('flat', 'mansard', '-'); sure = (j['shift'][2] if len(j['shift']) > 2 else 0)
    level = flat and (l['see'] == 'y' or not b['roof'] or b['roof']['top'] - b['gmed'] - eave(b) < 1.6); tops = [(sum(g.area for g in q[0]), q[2] - b['gmed']) for q in b['parts']]; H = max(v for a, v in tops if a > 0.35 * max(q[0] for q in tops)) if level and not b['roof'] else b['h'] if level else eave(b)  # what the survey says the front is high
    pitched = bool(b['roof']) and b['roof']['top'] - b['gmed'] - eave(b) > 1.6
    # Is it this house at all? The survey knows the height and the roof, the picture the floors.
    lo, hi = (n + (0.35 if '+a' in l['floors'] else 0)) * 2.5, (n + ('+a' in l['floors']) + ('+b' in l['floors']) * 0.6) * 4.3 + 1.8 + (1.2 if n == 1 or shop else 0); top = b['h']
    if b['style'] in (9, 10, 11, 12, 13): return 'a church, a school or a tower: that is work by hand'
    if re.search(r'under construction|sheathing|being built|scaffold|house wrap', note): return 'still being built in the picture'
    if year > 1965 and re.search('bracket|cottage|victorian', note) and j['w'] > 11: return f'an old house in the picture, one of {year} in the record'
    if n < 1 or n > 12: return f'{n} floors'
    if top < lo or eave(b) > hi: return f"{l['floors']} floors in a picture, but {eave(b):.1f} to {top:.1f} m high"
    if flat and pitched and l['wall'].startswith('brick') is False and l['edge'] == 'plain' and sure < 0.02: return 'flat in the picture, pitched on the map'
    if l['roof'] == 'gable' and not b['roof'] and sure < 0.02 and b['h'] < 9 and not ('wood' in j['walls'] and m in ('boards', 'shingles')): return 'a gable in the picture, flat on the map'
    up = max((q[2] - b['gmed'] for q in b['parts']), default=top); big = max((sum(g.area for g in q[0]) for q in b['parts'] if q[2] - b['gmed'] > up - 0.5), default=0) / b['poly'].area
    peak = None
    if l['roof'] == 'gable' and not b['roof'] and not shop and big > 0.7 and 4.5 < j['w'] < 11 and b['poly'].area < 260:  # dormers and additions spoil the fit of the survey: the photo knows better
        h95 = (b.get('lidar') or {}).get('h95', 0) - b['gmed']; ridge = top + min(1.3, max(0.3, h95 - top)); st_ = 1.0 if '+b' in l['floors'] else 0.6; e_ = min(max(st_ + n * 3.0 + 0.4, ridge - 1.05 * j['w'] / 2), ridge - 0.55 * j['w'] / 2); m_ = front(b)['n']; peak = [round(e_, 1), round(ridge, 1), round(math.degrees(math.atan2(m_[1], m_[0])) % 180)]; H = e_
    if l['roof'] == 'gable' and b['roof'] and not shop and j['w'] < 11 and b['poly'].area < 260:  # the ridge of the survey runs along the street, the triangle in the photo looks at it
        m_ = front(b)['n']; a_ = b['th'] + (0 if b['roof']['axis'] == 0 else math.pi / 2)
        if abs(math.cos(a_) * m_[0] + math.sin(a_) * m_[1]) < 0.6: ridge = b['h']; e_ = min(max((1.0 if '+b' in l['floors'] else 0.6) + n * 3.0 + 0.4, ridge - 1.05 * j['w'] / 2), ridge - 0.55 * j['w'] / 2); peak = [round(e_, 1), round(ridge, 1), round(math.degrees(math.atan2(m_[1], m_[0])) % 180)]; H = e_
    p['gable'] = peak; p['hip'] = None
    if l['roof'] == 'hip' and not shop and b['poly'].area < 420 and (b['roof'] and b['roof']['kind'] == 'gable' or not b['roof'] and big > 0.7):
        e_ = eave(b) if b['roof'] else min((1.0 if '+b' in l['floors'] else 0.6) + n * 3.0 + 0.4, top - 1.3); m_ = front(b)['n']
        if top - e_ > 1.2: p['hip'] = [round(e_, 1), round(top, 1), round(math.degrees(math.atan2(m_[1], m_[0])) % 180)]; H = e_
    p['kind'] = {'brick': 'store' if shop else 'brick', 'stone': 'greystone', 'boards': 'frame', 'shingles': 'frame', 'stucco': 'modern' if year > 1945 or flat else 'frame', 'panels': 'modern', 'concrete': 'modern'}[m]
    if b['style'] in (4, 7, 8): p['kind'] = KIND[b['style']]
    w = f"{m if m in ('brick', 'stone') else 'paint'} {c}"; p['wall'] = WALL.index(w if w in WALL else 'paint ' + c if 'paint ' + c in WALL else 'brick brown'); col = rgb(HEX[p['wall']])
    st = int(l['steps']) if l['steps'] != '-' else 6 if '+b' in l['floors'] else 2; base = 0 if shop else max(st * 0.175, 0.75 if '+b' in l['floors'] else 0.15)
    edge = 0.4 if p['kind'] == 'frame' else 0.8; wall = (old or {}).get('high') or H; fl = n
    if not shop:
        full = base + fl * 2.72 + edge; m_ = front(b)['n']
        if (wall - base - edge) / fl < 2.7 and l['roof'] == 'gable' and '+b' in l['floors'] and j['w'] < 11 and b['poly'].area < 260 and b['h'] - full > 0.3 * j['w'] / 2: p['gable'] = [round(full, 1), round(b['h'], 1), round(math.degrees(math.atan2(m_[1], m_[0])) % 180)]; wall = full  # a high basement and long stairs stay, the edge of the roof goes up
        while base > 0.45 and (wall - base - edge) / fl < 2.7: base -= 0.15
        if (wall - base - edge) / fl < 2.6 and l['roof'] in ('gable', 'side', 'hip') and fl > 1:
            e_ = base + fl * 2.72 + edge; m_ = front(b)['n']
            if l['roof'] == 'gable' and j['w'] < 11 and b['poly'].area < 260 and b['h'] - e_ > 0.28 * j['w'] / 2: p['gable'] = [round(e_, 1), round(b['h'], 1), round(math.degrees(math.atan2(m_[1], m_[0])) % 180)]; wall = e_  # both floors stand under a flatter roof than the survey guessed
            else: fl -= 1  # the upper row stands in the triangle of the roof
        u_ = (wall - base - edge) / fl
        if l['roof'] == 'mansard' and n < 5 and (not b['roof'] or level) and (over_ := 1.9 if '+a' in l['floors'] else 1.3):  # what the survey measured is the top of the steep roof, and the game puts that on top of the wall: lower where no windows are in it
            while base > 0.6 and b['h'] - over_ < base + n * 2.75 + 0.4: base -= 0.15
            p['cut'] = round(min(max(b['h'] - over_, base + n * 2.75 + 0.4), base + n * 3.6 + 0.4, b['h'] - 0.4), 1); u_ = (p['cut'] - base - 0.4) / fl
        elif u_ > 4.3 and flat and b['h'] < 17 and j['w'] < 16 and l['see'] == 'y':  # the survey measured a top floor that stands back from the street, and the front ends lower
            p['cut'] = round(base + n * 3.35 + edge + 0.2, 1); u_ = 3.3
        if u_ > 4.4 and l['roof'] == 'gable' and b['roof'] and fl < 3 and j['w'] < 11 and b['poly'].area < 260:  # a storey and a half: the windows upstairs begin in the wall and end in the triangle, so the edge of the roof hangs lower than the survey guessed
            e_ = max(base + fl * 3.3 + edge, b['h'] - 1.25 * j['w'] / 2); m_ = front(b)['n']; u_ = (e_ - base - edge) / fl
            if b['h'] - e_ > 1.5: p['gable'] = [round(e_, 1), round(b['h'], 1), round(math.degrees(math.atan2(m_[1], m_[0])) % 180)]
        if not 2.65 < u_ < 4.6: fl = None
    elif n == 1: fl = None
    elif not 2.65 < (wall - 4.2 - edge) / (n - 1) < 4.8: fl = None
    p['floors'] = fl; p['base'] = None if shop else min(15, round(base / 0.15))
    t = l['trim']; p['trim'] = {'white': 'white', 'cream': 'limestone' if m in ('brick', 'stone') else 'cream', 'tan': 'limestone', 'beige': 'cream', 'stone': 'limestone', 'grey': 'grey', 'lightgrey': 'grey', 'darkgrey': 'dark', 'black': 'dark', 'brown': 'brown', 'green': 'green', 'red': 'red', '-': None}.get(t, 'limestone' if m in ('brick', 'stone') else 'white') if t != '=' else TRIM[int(np.argmin([((rgb(q) - col) ** 2).sum() for q in TC]))]
    k, _, f = (l['windows'] + '  ').split(' ')[:3] if l['windows'] != '-' else ('-', 0, ''); f = f or ''
    p['frame'] = {'white': 'white', 'black': 'black', 'dark': 'black', 'darkgrey': 'black', 'brown': 'brown', 'darkbrown': 'brown', 'bronze': 'bronze', 'green': 'green', 'darkgreen': 'green', 'cream': 'cream', 'tan': 'cream', 'beige': 'cream', 'grey': 'grey', 'red': 'oxblood', 'blue': 'grey', 'lightgrey': 'grey'}.get(f)
    p['win'] = k if k in WIN else None; p['head'] = 'none' if p['kind'] == 'modern' else {'-': None}.get(l['heads'], l['heads']); old_ = year < 1945
    if p['kind'] == 'modern' and m == 'brick': p['head'] = 'stone'
    if p['kind'] == 'frame' and p['head'] in ('stone', 'brick', None): p['head'] = 'wood' if old_ else 'none'
    e, _, tin = l['edge'].partition(' '); peak = l['roof'] in ('gable', 'side', 'hip')
    p['top'], p['edge'] = ('gable', 'none') if peak or e == 'eave' and pitched else ('mansard', 'frieze' if e == 'cornice' else 'none') if l['roof'] == 'mansard' else {'plain': ('coping', 'none'), 'cornice': ('metal', 'frieze'), 'stone': ('stone', 'band'), 'step': ('step', 'none'), 'piers': ('piers', 'none'), 'curve': ('curve', 'none'), 'gable': ('gable', 'none'), 'eave': ('coping', 'none')}.get(e, (None, None))
    tin_ = re.search(r'\b(dark|black|green|brown|metal|tin|copper|bracket(ed|s)?|wooden|projecting)\b[a-z ,]* cornice|cornice[a-z ,]* (brackets?|of (metal|tin|wood))', note)  # what the helper calls so is no edge of stone
    if e == 'cornice' and not tin and not tin_ and m in ('brick', 'stone') and (year >= 1908 or m == 'stone'): p['top'], p['edge'] = 'stone', 'band'; e = 'stone'  # by then the edge that stands out is of stone, or of the brick itself
    if tin and e == 'cornice' and not peak: p['metal'] = {'green': 'green', 'darkgreen': 'green', 'turquoise': 'green', 'brown': 'brown', 'red': 'brown', 'darkred': 'brown', 'white': 'cream', 'cream': 'cream', 'tan': 'cream', 'beige': 'cream', 'lightgrey': 'cream', 'yellow': 'cream'}.get(tin, 'black')
    elif e == 'cornice' and not peak: p['metal'] = 'green' if 'green cornice' in note else 'black' if t == 'black' or re.search(r'(dark|black)[a-z ,]* cornice', note) else {'green': 'green', 'brown': 'brown', 'red': 'brown'}.get(t, 'cream' if m not in ('brick', 'stone') and t in ('white', 'cream', 'tan') else 'brown' if m == 'brick' else None)  # else the dice of the house decide, as they do for all
    if l['roof'] == 'mansard' and not p.get('metal'): p['metal'] = 'cream' if t in ('white', 'cream') and e == 'cornice' else 'black'  # the gutter at its foot
    bay = l['bay'].split(); p['bay'] = None if l['bay'] == '-' else {'none': 'none', 'slant': 'slant', 'square': 'square', 'round': 'slant'}[bay[0]]
    if bay[0] == 'round' and re.search(r'round(ed)?[a-z ]* corner|corner[a-z ]* round', note): p['bay'] = 'none'  # the corner of the house is round, that is no bay
    if len(bay) > 2 and re.search(r'turret|cone roof|conical|witch|(pointed|spire)[a-z ]* roof (on|over) (the )?(corner )?bay|corner tower', note): p['bay'] = 'turret'
    if len(bay) > 2 and (bay[2][-1] == '1' and (n > 1 or l['entry'] == 'full')): p['bay'] = 'none'  # a bow window in the garden floor is none that goes up the house
    d = l['door']; p['door'] = {'L': 2, 'C': 5, 'R': 8}.get(d[0]) if d != '-' and '+' not in d else None
    if p['door'] is None and len(bay) > 1 and bay[1] in 'LR' and p['bay'] not in (None, 'none'): p['door'] = 8 if bay[1] == 'L' else 2  # beside the bay
    if p['door'] == 5 and len(bay) > 1 and bay[1] in 'LR' and p['bay'] not in (None, 'none'): p['door'] = 6 if bay[1] == 'L' else 4  # the game puts the bay on the side where the door is not
    p['porch'] = {'flat': 'none', 'recess': 'none', 'hood': 'hood', 'porch': 'posts', 'piers': 'piers', 'full': 'wide', 'stack': 'stack', 'awning': 'awning'}.get(l['entry']) if not shop else None
    marks = 0 if not re.search(r'\bbands?\b|stripe|belt', note) else 1; marks |= 2 if re.search(r'quoin|corner ?stones|cut stone at the corners', note) else 0; marks |= 4 if '+b' in l['floors'] else 0; marks |= 8 if re.search(r'(stone|rubble|rough)[a-z ]* (base|foot|ground|basement|foundation)', note) else 0; p['marks'] = marks
    p['set'] = 1 if re.search('lozenge|diamond|shield', note) else 2 if 'sunk' in note else 0 if m == 'brick' else None
    p['more'] = (1 if level and b['roof'] else 0) | (2 if shop else 4 if l['ground'] in ('home', 'garage', 'blank') else 0) | (8 if d in ('LL', 'CC', 'RR') else 0)
    s = l['ground'].split()[1:] if shop else []; p['sells'] = next((TRADES.index(k) for k, v in SELL.items() if s and s[0].strip('.,').lower() in v.split() + [k]), 0) or None
    k, q = k, int(l['windows'].split()[1]) if re.match(r'\w+ \d', l['windows']) else 0; b0 = l['bay'].split()  # how the windows stand to the door
    if l['entry'] == 'full' and p['bay'] not in (None, 'none') and n > 1: b0 = b0[:2] + ['2']  # the porch goes across under the bay
    p['more2'] = (1 if k in ('triple', 'pair', 'wide') and q == 2 and l['bay'] == 'none' and d in ('L', 'R', 'LL', 'RR') else 2 if k == 'tall' and q in (2, 3) and l['bay'] == 'none' else 0) | (4 if len(b0) > 2 and b0[2][0] == '2' and n > 1 and p['bay'] not in (None, 'none') else 0) | (8 if re.search(r'stone (facing )?(on |over |around |round )?(the )?(ground|first|lower) floor(?! (window|arch|frame))|(ground|first|lower) floor (of|in) [a-z ]*stone', note) else 0)
    p['more2'] |= 16 if d in ('L', 'R', 'LL', 'RR') and not shop and not p['gable'] and not p['hip'] and (not b['roof'] or p['more'] & 1) and wing(b, front(b), d[0] == 'R') else 0
    if p['more2'] & 16: p['more2'] = p['more2'] & ~3 | (k in ('triple', 'pair', 'wide'))  # one window over the door in the wing, and the others have the main wall for themselves
    p['attic'] = (int(re.search(r'\+a(\d)?', l['floors'])[1] or 1) if '+a' in l['floors'] else 0) if l['roof'] in ('gable', 'mansard') and fl and fl == n else None  # in the triangle, or dormers in a steep roof
    if p['attic'] and l['roof'] == 'gable':
        up_ = r'(gable|attic|peak|triangle|top)'; near = lambda w: re.search(rf'\b({w})\b(?! (door|roof|porch))[a-z -]*\b{up_}\b|\b{up_}\b[a-z -]*\b({w})\b[a-z ]*(window|group)', note)
        if p['attic'] == 1 and near('triple|three[a-z-]*|group(ed)?|row of|band of') and 'window' in note: p['attic'] = 3
        if near('arched|arch|round|half-?round|rounded|palladian|fan|semicircular|half-?moon|venetian') and 'window' in note and not re.search(r'(round|small|tiny)[a-z ]* (vent|hole)', note): p['attic'] = 4
    if p['attic'] and p['attic'] > 4: p['attic'] = 3
    if p['more2'] & 4 and p.get('metal') is None and m in ('brick', 'stone'): p['metal'] = 'cream' if m == 'stone' or c in ('white', 'cream', 'grey', 'yellow', 'tan') else 'brown'  # a bay that hangs over the first floor is of pressed metal in the game
    if not shop and re.search(r'(enclosed|closed|glazed|glassed|screened)[- a-z]* porch|sun ?porch|porch[a-z ]* (closed|enclosed|glazed)', note): p['porch'] = 'closed'
    p['upper'] = None; tone = r'(white|cream|yellow|tan|beige|light ?gr[ae]y|dark ?gr[ae]y|gr[ae]y|black|light ?blue|dark ?blue|blue|green|brown|red)'
    if not shop and n > 1 and m == 'brick' and (u := re.search(tone + r'[a-z ]* (boards|siding|shingles|panels)[a-z ,]* (above|upstairs|over the (ground|first|lower)|on (the )?(upper|second|top)|on top)|(?:upper|second|top) (?:floors?|part|storey)[a-z ]* (?:of|in|with) ' + tone + r'[a-z ]* (boards|siding|shingles)', note)): p['upper'] = HEX[WALL.index('paint ' + (u[1] or u[7]).replace(' ', '').replace('gray', 'grey'))]
    elif not shop and n > 1 and m in ('boards', 'shingles') and p['kind'] == 'frame' and re.search(r'brick (below|ground floor|first floor|lower floor)|(ground|first|lower) floor (of|in) [a-z ]*brick', note):
        u = re.search(tone.replace('light ?gr[ae]y|', '') + r'[a-z ]*brick', note); p['upper'] = HEX[p['wall']]; p['kind'] = 'brick'; p['wall'] = WALL.index('brick ' + {'light grey': 'grey', 'dark grey': 'grey', 'beige': 'tan', 'gray': 'grey', 'green': 'brown', 'blue': 'grey'}.get(u[1], u[1]) if u and 'brick ' + u[1] in WALL else 'brick brown')
    if p['upper'] is not None and p['floors'] and (wall - base - 0.8) / p['floors'] < 2.65: p['floors'] = None  # a frame house that became brick below has the higher edge of brick houses
    p['row'] = min(q, 35) or None; p['sashes'] = l['sashes'] if re.fullmatch(r'([1-9Bw] ?)+', l['sashes']) else None
    p['leaf'] = LEAF.index(l['leaf']) if l['leaf'] in LEAF and not shop else None
    p['more3'] = (1 if l['entry'] == 'recess' and not shop else 0) | (2 if l['entry'] in ('hood', 'porch', 'piers', 'full') and re.search(r'pediment|(small|little|gabled|pointed)[a-z ]*(gable|roof|hood|porch)[a-z ,]* (over|at|above|on)?[a-z ]*(door|entrance|entry|porch|steps|stairs)|gabled (entry |front )?(porch|hood)|gable (over|on|above|at) (the )?(porch|door|entry|steps|stairs)', note) else 0) | (4 if l['entry'] in ('porch', 'piers') and re.search(r'(balcony|terrace|balustrade|rail|railing)[a-z ]* (over|on|above|on top of) (the )?(front |entry )?porch|porch[a-z ]* with (a )?(balcony|terrace)', note) else 0) | (8 if 'glass block' in note or 'glass-block' in note else 0) | (16 if l['ground'] == 'blank' and d == '-' and l['entry'] in ('-', 'flat') else 0)
    hue = lambda c: LEAF.index(c) if c in LEAF and c not in ('wood', 'glass') else None; paint, _, cloth = l['front'].partition('/')
    if cloth in ('', '-') and (q := re.search(r'\b(red|green|blue|black|brown|white|yellow|orange|grey|cream|purple)\b(?: (?!and|with|over)\w+){0,2} (awnings?|canopy|cloth)\b', note)): cloth = ('dark' if re.search('dark ' + q[1], note) and q[1] in ('red', 'green', 'blue') else '') + q[1]
    if paint in ('', '-') and (q := re.search(r'\b(red|green|blue|black|brown|white|yellow|orange|grey|cream|purple)\b(?: (?!and|with|over)\w+){0,2} (shop ?fronts?|store ?fronts?|shop windows?|shop frames?)\b', note)): paint = q[1]
    p['paint'] = hue(paint) if shop else None; p['cloth'] = hue(cloth) if shop or p['porch'] == 'awning' else None
    p['dormer'] = (2 if re.search(r'hip[a-z]*[a-z ]* dormer', note) else 1) if l['roof'] == 'hip' and ('+a' in l['floors'] or 'dormer' in note) else 0
    return p
def wing(b, h, right):
    """Does the front step back on the side of the door, with room for one there?"""
    f = (b.get('flags') or {}).get((0, 0, 0)); C = list(b['parts'][0][0][0].exterior.coords)
    if f is None or len(f) < len(C) - 1: return False
    E = [(C[i], C[i + 1], math.dist(C[i], C[i + 1]), int(f[i])) for i in range(len(C) - 1)]; M = max((e for e in E if e[3] & 7 == 6), key=lambda e: e[2], default=None)
    if not M: return False
    m, n, r = ((M[0][0] + M[1][0]) / 2, (M[0][1] + M[1][1]) / 2), h['n'], h['r']
    for p, q, l, g in E:
        if g & 3 != 2 or (p, q, l, g) == M or l < 1.3 or l > 5: continue
        x, y = (p[0] + q[0]) / 2 - m[0], (p[1] + q[1]) / 2 - m[1]; back = -(x * n[0] + y * n[1]); at = x * r[0] + y * r[1]
        if abs((q[0] - p[0]) * r[0] + (q[1] - p[1]) * r[1]) > 0.9 * l and 0.4 < back < 7 and (at > M[2] / 2 if right else at < -M[2] / 2): return True
    return False
def letters(p, month):
    i = lambda L, v: '-' if v is None or v not in L else B36[L.index(v)]; num = lambda v: '-' if v is None else B36[v]
    return ''.join([i(KIND, p['kind']), B36[p['wall'] // 36], B36[p['wall'] % 36], num(p['floors']), num(p['base']), i(TRIM, p['trim']), i(FRAME, p['frame']), i(WIN, p['win']), i(OVER, p['head']), i(CREST, p['top']), i(EDGE, p['edge']), i(METAL, p.get('metal')), i(BAY, p['bay']), num(p['door']), i(ENTRY, p['porch']), num(p['marks']), num(p['set']), num(p['more']), num(p['sells'])]) + (lambda m: B36[m // 36] + B36[m % 36])((int(month[:4]) - 2014) * 12 + int(month[5:7]) - 1) + B36[p['more2']] + num(p['attic']) + num(p['leaf']) + B36[p['more3']] + B36[p['dormer']] + num(p['paint']) + num(p['cloth']) + num(p['row'])
def without(text, at):
    """The text of a file of the book without the entry for this place: a page in braces, or one line of a list."""
    for m in re.finditer(r'\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*(?=[\],])', text):
        if abs(float(m[1]) - at[0]) > 0.001 or abs(float(m[2]) - at[1]) > 0.001: continue
        a = m.start()
        if re.search(r'\bat:\s*$', text[max(0, a - 6):a]):
            q, dep = a, 0
            while q > 0:
                q -= 1
                if text[q] == '}': dep += 1
                elif text[q] == '{':
                    if dep == 0: break
                    dep -= 1
            a = q
        elif text[a - 1] == '(':  # late([x, z], 'what', { … })
            a -= 1
            while re.match(r'[\w.]', text[a - 1]): a -= 1
            if text[a - 4:a] == 'at: ' or text[a:].startswith('('): return None
        k, dep, quote = a, 0, None
        while text[k] not in '[{(': k += 1
        while True:
            ch = text[k]
            if quote: quote = None if ch == quote and text[k - 1] != '\\' else quote
            elif ch in '\'"`': quote = ch
            elif ch in '[{(': dep += 1
            elif ch in ']})':
                dep -= 1
                if dep == 0: break
            k += 1
        k += 1
        while k < len(text) and text[k] == ' ': k += 1
        if k < len(text) and text[k] == ',': k += 1
        while k < len(text) and text[k] == ' ': k += 1
        line = text.rfind('\n', 0, a) + 1
        if not text[line:a].strip() and (k >= len(text) or text[k] == '\n'): a, k = line, k + 1
        return text[:a] + text[k:]
    return None
def main():
    osm, H, T = city(); by = {b['id']: b for b in H}; best = {}; stat = collections.Counter()
    # The lines that are kept in the repository, then those of the sheets on this machine: they win.
    mine = kept_lines(part, True); extra = {at for at, v in kept_lines(part).items() if at not in mine or mine[at][2] != v[2]}  # those of other files stay in them
    for at, (month, sure, l) in kept_lines(part).items():
        k = T.query(shapely.Point(at[0], -at[1]), predicate='within')
        if not len(k): continue
        b = H[int(k[0])]; h = front(b); r = record(b); st, n = streets(b); stat['kept lines'] += 1
        if h: best[b['id']] = (l, dict(id=b['id'], at=list(at), ad=f'{n} {st}'.replace('North ', 'N ').replace('West ', 'W ').replace(' Avenue', '').replace(' Street', '').strip() or '-', date=month, shift=[0, 0, sure], w=round(h['u1'] - h['u0'], 1), **r))
    new = set()
    for s in SETS:
        X = D + '/' + s; J = json.load(open(X + '/sheets.json')); L = read(X)
        for n, l in L.items():
            j = J.get(str(n)); stat['lines'] += 1
            if not j: continue
            if l['see'] in 'hw': stat['hidden' if l['see'] == 'h' else 'wrong']  += 1; continue
            if j['id'] not in new or best[j['id']][0]['see'] == 'p' or l['see'] == 'y': best[j['id']] = (l, j); new.add(j['id'])
    # What an earlier run has written stays, unless these lines know better: also what it took over from pages that are gone by now.
    f = f'src/world/book/{part}-photos.ts'; had = {}
    for q in (open(f).read().split('\n') if os.path.exists(f) else []):
        if (m := re.match(r"  \[(-?[\d.]+), (-?[\d.]+), '[^']*'(?:, \{ (.*) \})?\], // ([^:]*)", q)): had[float(m[1]), float(m[2])] = (q, m[3], m[4])
    def kept(at):
        out = {}
        for k, v in re.findall(r"(\w+): ('[^']*'|\[[^\]]*\]|[^,]+)", (had.get(tuple(at)) or ('', '', ''))[1] or ''): out[k] = v[1:-1] if v[0] == "'" else json.loads(v) if v[0] == '[' else v == 'true' if v in ('true', 'false') else int(v, 16) if v.startswith('0x') else float(v)
        if 'high' in out and abs(out['high'] * 10 - round(out['high'] * 10)) > 1e-4: del out['high']
        return out
    os.makedirs('.v2/photos/lines', exist_ok=True)
    for i, (l, j) in best.items():
        if i in new: extra.discard(tuple(j['at']))
    with open(f'.v2/photos/lines/{part}.txt', 'w') as o:  # so that this can run again on any machine when the book learns a new word
        for l, j in sorted((v for v in best.values() if tuple(v[1]['at']) not in extra), key=lambda a: a[1]['at']): o.write(f"{j['at'][0]:g},{j['at'][1]:g}|{j['date'][:7]}|{(j['shift'][2] if len(j['shift']) > 2 else 0):.3f}|" + re.sub(r'(\|-)+$', '', '|'.join(str(l[k]) for k in F[1:])) + '\n')
    S = [by[i] for i in best]; K = known(S); rows, gone, doubt = [], [], []
    for b, (how, old) in zip(S, K):
        l, j = best[b['id']]
        if how == 'hand': stat['hand stays'] += 1; continue
        if old and LISTED.search(old.get('what', '')):  # only a front that is clearly seen, and nothing of the old page but its place and the colour of the roof from the air
            if l['see'] != 'y': stat['listing stays'] += 1; continue
            old = {k: old[k] for k in ('at', 'what', 'file', 'roof') if k in old}
        old = old or kept(j['at']) or None; p = page(l, b, j, old)
        if isinstance(p, str): stat['doubt'] += 1; doubt.append(f"{j['at'][0]},{j['at'][1]}  {j['ad']}  {p}  ({'|'.join(str(l[k]) for k in ('floors', 'roof', 'wall', 'note'))})"); continue
        more = {k: old[k] for k in ('high', 'roof', 'sells', 'is', 'round') if old and k in old}
        if old and old.get('kind') in ('industrial', 'courtyard', 'bigbox'): more['kind'] = old['kind']
        if l['see'] == 'y' and l['ground'] in ('home', 'garage', 'blank'): more.pop('sells', None)  # a licence can be for a flat upstairs
        if p['sells']: more.pop('sells', None)
        if more.get('sells'): p['more'] = p['more'] & ~4 | 2
        if old and 'at' in old: gone.append(old); stat['guess replaced'] += 1
        if p['upper'] is not None: more['upper'] = p['upper']
        if p['sashes']: more['sashes'] = p['sashes'].strip()
        if p['hip']: more['hip'] = p['hip']; more.pop('high', None)
        if p['gable']: more['gable'] = p['gable']; more.pop('high', None)
        if p.get('cut'): more['high'] = p['cut'] + 0.001  # a millimetre more marks a height that was worked out here: the next run works it out again
        if p['more'] & 1 and 'high' not in more: more['high'] = round(b['h'] - 0.2, 1) + 0.001  # the front goes up as high as the highest that was measured
        if p.get('cut'): stat['ends lower'] += 1
        rows.append((streets(b)[0], int((re.match(r'\d+', streets(b)[1]) or [0])[0]), j['at'], letters(p, j['date']), more, j['ad'], l['note'], old if old and 'at' in old else None)); stat['pages'] += 1; stat[p['kind']] += 1; stat['mansards'] += l['roof'] == 'mansard'; stat['wings'] += p['more2'] // 16; stat['hips'] += bool(p['hip']); stat['gables'] += bool(p['gable']); stat['floors unsure'] += p['floors'] is None and not p['more'] & 2
    os.makedirs(f'{D}/{part}', exist_ok=True); rows.sort(key=lambda r: r[:2]); print(dict(stat)); open(f'{D}/{part}/doubt.txt', 'w').write('\n'.join(doubt) + '\n')
    if os.environ.get('DRY'): return
    js = lambda m: ', { ' + ', '.join(f"{k}: " + (f"0x{v:06x}" if k in ('roof', 'upper') else f"'{v}'" if isinstance(v, str) else str(v).lower() if isinstance(v, bool) else '[' + ', '.join(f'{q:g}' for q in v) + ']' if isinstance(v, list) else f'{v:.7g}') for k, v in m.items()) + ' }' if m else ''
    clean = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^\x20-\x7e]', '', s)).strip(' -')
    files = {g: open(g).read() for g in glob.glob('src/world/book/*.ts') if not g.endswith(('-photos.ts', 'photo.ts', 'index.ts', 'shelf.ts'))}; first = dict(files); stuck = set()
    for o in gone:
        for g in files:
            if (t := without(files[g], o['at'])) is not None: files[g] = t.replace('([] as const)', '([] as any[])'); break
        else:
            r = next(r for r in rows if r[-1] is o); rows.remove(r); stuck.add(tuple(r[2])); doubt.append(f"{o['at'][0]},{o['at'][1]}  {r[5]}  its guessed page is made in a loop of {o['file']}: take it out there by hand and run again  ({o['what'][:80]})")
    open(f'{D}/{part}/doubt.txt', 'w').write('\n'.join(doubt) + '\n')
    for g, t in files.items():
        if t != first[g]: open(g, 'w').write(t)
    text = {tuple(r[2]): f"  [{r[2][0]:g}, {r[2][1]:g}, '{r[3]}'{js(r[4])}], // {r[5]}{': ' + clean(r[6]) if clean(r[6]) else ''}" for r in rows}
    tried = {tuple(best[i][1]['at']) for i in best}; text |= {k: v[0] for k, v in had.items() if k not in text and k not in tried and k not in stuck}
    street = lambda q: (lambda a: (re.sub(r'^[\d-]+ ', '', a), int((re.match(r'\d+', a) or [0])[0])))(q.split('], // ')[1].split(':')[0]); body = ''.join(q + '\n' for q in sorted(text.values(), key=lambda q: (street(q), q)))
    open(f, 'w').write(f"import {{ photos }} from './photo';\n\n/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */\nexport const seen = photos([\n{body}]);\n")
    name = re.sub(r'\W', '', part) + 'Photos'; sh = open('src/world/book/shelf.ts').read()
    if f"'./{part}-photos'" not in sh: sh = sh.replace('Record<string, Part<Page[]>> = {\n', f"Record<string, Part<Page[]>> = {{\n  {name}: part(() => import('./{part}-photos'), (m) => m.seen),\n"); open('src/world/book/shelf.ts', 'w').write(sh)
    print(len(text), 'pages in', f, '|', len(gone) - len(stuck), 'guessed ones taken out', '|', len(doubt), 'left alone, see', f'{D}/{part}/doubt.txt')
if __name__ == '__main__': main()
