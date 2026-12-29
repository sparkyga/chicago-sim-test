#!/usr/bin/env python3
"""The colour of the roof for every page that does not say one, read off the county's picture from the air of spring 2025 (as `air` gets them, one at a time).

  .venv/bin/python .v2/bin/roofs.py depaul lincolnwest          the book files to fill in: adds `roof: 0x…` at the end of the pages `{ at: [x, z], … }`, about a second a tile of 300 by 210 m
  DRY=1                                                         only counts
Most flat roofs in the city are white or pale by now, the rules make them dark. Left as they are: roofs in the shadow of a tower, under trees, smaller than 90 m2."""
import sys,re,os,math,json,importlib.util,types
sys.path.insert(0,'pipeline')
import shapely,look,numpy as np
from PIL import Image,ImageDraw
src=open('.v2/bin/air').read(); src=src[:src.index("px = int(os.environ")]; src=src.replace("if len(sys.argv) < 3: print(__doc__); sys.exit()",""); A={'__file__':os.path.abspath('.v2/bin/air')}; exec(compile(src,'air','exec'),A)
osm,B=look.load(); T=shapely.STRtree([b['poly'] for b in B]); jobs=[]
if len(sys.argv) < 2: print(__doc__); sys.exit()
for f in sys.argv[1:]:
    for n,l in enumerate(open(f'src/world/book/{f}.ts')):
        m=re.search(r'\bat: \[(-?[\d.]+), (-?[\d.]+)\]',l)
        if not m or 'roof: 0x' in l: continue
        x,z=float(m[1]),float(m[2]); k=T.query(shapely.Point(x,-z),predicate='within')
        if not len(k): continue
        P=B[min(k,key=lambda k:B[k]['poly'].area)]['poly']
        if P.area<90: continue
        jobs.append((f,n,P,P.representative_point()))
W,H,PX=300,210,1000; cells={}
for j in jobs: cells.setdefault((math.floor(j[3].x/W),math.floor(-j[3].y/H)),[]).append(j)
print(len(jobs),'roofs',len(cells),'tiles',flush=True); out=[]
for i,(c,L) in enumerate(sorted(cells.items())):
    cx,cz=(c[0]+.5)*W,(c[1]+.5)*H
    try: I=A['get']('2025',cx,cz,W+40,H+28,PX)
    except SystemExit as e: print('no',c,e); continue
    a=np.asarray(I).astype(float); s=PX/(W+40)
    for f,n,P,_ in L:
        q=P.buffer(-1.6); q=max(getattr(q,'geoms',[q]),key=lambda g:g.area) if not q.is_empty else P
        M=Image.new('L',I.size); ImageDraw.Draw(M).polygon([((x-cx+(W+40)/2)*s,(-y-cz+(H+28)/2)*s) for x,y in q.exterior.coords],fill=1); m=np.asarray(M)>0
        if m.sum()<60: continue
        p=a[m]; lum=p.mean(1); med=np.median(p,0); out.append((f,n,[round(v) for v in med],round(float((lum>205).mean()),2),round(float((lum<85).mean()),2)))
count, F = {}, {}
for f, n, (r, g, b), hi, lo in out:
    l = .3 * r + .59 * g + .11 * b; warm = (r - b) / max(l, 1)
    if l < 95 and b >= r + 4 or hi > .12 and lo > .3 and l < 150: k, c = 'in shadow', None
    elif g > r + 6 and g > b + 6 and l < 170: k, c = 'under trees or grass', None
    elif l >= 222: k, c = 'white', 0xdcdad3
    elif l >= 178: k, c = 'pale', 0xc3c0b8
    elif l >= 128: k, c = 'grey', 0xa39885 if warm > .14 else 0x9c9a95
    elif l >= 88: k, c = 'dark', 0x7d6f61 if warm > .16 else 0x757371
    else: k, c = 'black', 0x524f4d
    count[k] = count.get(k, 0) + 1
    if c: F.setdefault(f, {})[n] = c
print(count)
for f, d in F.items():
    if os.environ.get('DRY'): break
    p = f'src/world/book/{f}.ts'; L = open(p).read().split('\n')
    for n, c in d.items(): i = L[n].rindex(' }'); L[n] = L[n][:i] + f', roof: 0x{c:06x}' + L[n][i:]
    open(p, 'w').write('\n'.join(L))
