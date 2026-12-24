"""What a run of the pipeline moved, against a commit: heights, surfaces and decks, by place. Whoever fits things to the map by hand needs to know.
    .venv/bin/python -I tests/tools/moved.py COMMIT        in the root of the project
"""
import sys,subprocess,gzip,struct,json; sys.path.insert(0,'pipeline')
import numpy as np
def un(b):
    b=gzip.decompress(b); n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); return {k:np.frombuffer(b,'<'+t[0]+t[1],s,8+n+o) for k,(t,o,s) in h['a'].items()}
man=json.load(open('public/data/manifest.json')); C=sys.argv[1]; S=man['chunk']
ch=subprocess.run(['git','diff','--name-only',C,'--','public/data/c'],capture_output=True,text=True).stdout.split(); print('files that differ',len(ch))
H=[];K=[];D=[]
for f in ch:
    i,j=map(int,f.split('/')[-1][:-4].split('_')); x0,z0=man['x0']+i*S,man['z0']+j*S
    a=un(subprocess.run(['git','show',f'{C}:{f}'],capture_output=True).stdout); b=un(open(f,'rb').read())
    h,g=a['hgt'].astype(int),b['hgt'].astype(int); n=int(len(h)**.5)
    d=np.abs(h-g).reshape(n,n); r,c=np.nonzero(d>=5)
    H+= [(x0+q*S/(n-1),z0+p*S/(n-1),d[p,q]/100) for p,q in zip(r,c)]
    if 'cls' in a and 'cls' in b:
        m=int(len(a['cls'])**.5); r,c=np.nonzero((a['cls']!=b['cls']).reshape(m,m)); K+=[(x0+(q+.5)*S/m,z0+(p+.5)*S/m) for p,q in zip(r,c)]
    for k in ('dxy','dz','dex','dez','dkbx'):
        if (k in a)!=(k in b) or k in a and (a[k].shape!=b[k].shape or (a[k]!=b[k]).any()): D.append((k,round(x0+S/2),round(z0+S/2)))
H=np.array(H).reshape(-1,3); K=np.array(K).reshape(-1,2)
def group(P,w=None,R=60):
    P=list(map(tuple,P)); out=[]
    from collections import defaultdict
    g=defaultdict(list)
    for p in P: g[round(p[0]/R),round(p[1]/R)].append(p)
    return sorted(((len(v),round(np.mean([q[0] for q in v])),round(np.mean([q[1] for q in v])),round(max(q[2] for q in v),1) if len(v[0])>2 else '') for v in g.values()),reverse=True)
print('ground moved by 5 cm or more (points of 2 m, x, z, most)',len(H)); print(*group(H)[:40],sep='\n')
print('surface class changed, cells of 0.25 m2',len(K)); print(*group(K)[:40],sep='\n')
from collections import defaultdict
e=defaultdict(set); [e[x,z].add(k) for k,x,z in D]; print('decks differ in blocks around'); print({k:sorted(v) for k,v in e.items()})
