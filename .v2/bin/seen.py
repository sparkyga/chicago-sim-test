"""For every building the three best street pictures: id, date, metres, angle to the wall, turn from the middle of the picture, 360 or not, whether the camera stands in the street of the address.
Made once from all squares that `photo` keeps in $OUT/photo; the result is .v2/seen.json.gz. No need to run it again."""
import json,os,sys,glob,re,math,collections,time
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')); sys.path.insert(0,'pipeline')
import numpy as np, shapely, look
from common import PLAY
t0=time.time(); osm,B=look.load(); H=[b for b in B if b['poly'].area>25]; G=np.array([b['poly'] for b in H]); T=shapely.STRtree(G); play=shapely.Polygon(PLAY)
P=[p for f in glob.glob(''+os.environ.get('OUT','/tmp/v2out')+'/photo/m_*.json') for p in json.load(open(f)) if p[4]>='2017']; seen=set(); P=[p for p in P if not (p[3] in seen or seen.add(p[3]))]
X=np.array([p[0] for p in P]); Y=-np.array([p[1] for p in P]); C=np.array([p[2] for p in P]); PANO=np.array([p[5] for p in P],bool); FOV=np.array([p[6] for p in P],float); YR=np.array([int(p[4][:4]) for p in P]); MO=np.array([int(p[4][5:7]) for p in P]); PT=shapely.points(X,Y); PTREE=shapely.STRtree(PT)
print(len(P),'pictures;',PANO.sum(),'of 360 degrees; years',dict(sorted(collections.Counter(YR.tolist()).items())),round(time.time()-t0),'s')
W=[(g,t['name']) for _,g,_,t,*_ in osm['lines'] if t.get('highway') in ('primary','secondary','tertiary','residential','unclassified','living_street','trunk','motorway') and t.get('name')]; WT=shapely.STRtree([w[0] for w in W]); a,b=WT.query_nearest(PT,max_distance=14,all_matches=False); STREET=np.full(len(P),-1); STREET[a]=b; short=lambda s: re.sub(r'^(North|South|East|West|N|S|E|W)\s+','',s or '').lower()
SN=[short(w[1]) for w in W]
I=[i for i,b in enumerate(H) if b['poly'].area>55 and play.contains(b['poly'].centroid)]; reach=np.array([34+math.sqrt(H[i]['poly'].area)/2+0.6*(H[i].get('h') or 8) for i in I])
bi,pi=PTREE.query(shapely.buffer(shapely.centroid(G[I]),reach),predicate='intersects'); ii=np.array(I)[bi]
d=shapely.distance(PT[pi],G[ii]); ok=(d>=3)&(d<=40); bi,pi,ii,d=bi[ok],pi[ok],ii[ok],d[ok]
near=shapely.get_point(shapely.shortest_line(PT[pi],G[ii]),1); ex,ey=shapely.get_x(near),shapely.get_y(near); ce=shapely.centroid(G[ii]); tx,ty=(shapely.get_x(ce)+ex)/2,(shapely.get_y(ce)+ey)/2
brg=np.degrees(np.arctan2(tx-X[pi],ty-Y[pi]))%360; off=(brg-C[pi]+540)%360-180; ok=PANO[pi]|(np.abs(off)<=FOV[pi]/2-4)
own=np.array([short((H[i].get('tags') or {}).get('addr:street')) for i in ii]); st=np.array([SN[s] if s>=0 else '' for s in STREET[pi]]); front=np.where(own=='',(st!='').astype(int),np.where(own==st,2,0))
# angle to the wall that is nearest: by the way from the camera to the nearest point against the box of the house
bx=shapely.oriented_envelope(G[ii]); c0=shapely.get_coordinates(bx).reshape(-1,5,2) if len(bx) else np.zeros((0,5,2)); w=np.degrees(np.arctan2(c0[:,1,0]-c0[:,0,0],c0[:,1,1]-c0[:,0,1])); sq=np.abs(((brg-w)%90)); sq=np.minimum(sq,90-sq)
score=d+0.35*sq+np.maximum(0,2024-YR[pi])*0.8+np.where(PANO[pi],0,np.abs(off)*0.12+3)+np.where((MO[pi]>=5)&(MO[pi]<=10),5,0)+np.where(front==2,0,np.where(front==1,6,60))
k=np.where(ok)[0]; k=k[np.lexsort((score[k],bi[k]))]; r=np.zeros(len(k),int); g=bi[k]; first=np.r_[True,g[1:]!=g[:-1]]; idx=np.arange(len(k)); r=idx-np.maximum.accumulate(np.where(first,idx,0)); k=k[r<24]
s=shapely.linestrings(np.stack([np.stack([X[pi[k]],Y[pi[k]]],1),np.stack([ex[k]+(X[pi[k]]-ex[k])*0.03,ey[k]+(Y[pi[k]]-ey[k])*0.03],1)],1)); q,h=T.query(s,predicate='intersects'); bad=np.zeros(len(k),bool); bad[q[h!=ii[k][q]]]=True; k=k[~bad]
print(len(k),'views tested',round(time.time()-t0),'s')
R=collections.defaultdict(list)
for j in k:
    if len(R[ii[j]])<3: R[ii[j]].append([P[pi[j]][3],P[pi[j]][4],round(float(d[j])),round(float(sq[j])),round(float(off[j]),1),int(PANO[pi[j]]),int(FOV[pi[j]]),int(front[j]),round(float(X[pi[j]]),1),round(float(-Y[pi[j]]),1)])
pts=[(float(m[1]),float(m[2]),os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]',open(f).read())]; PX=np.array([[p[0],p[1]] for p in pts])
tot=collections.defaultdict(lambda:[0,0,0,0]); out={}
for i in I:
    c=H[i]['poly'].representative_point(); part=pts[int(((PX-[c.x,-c.y])**2).sum(1).argmin())][2]; t=tot[part]; t[0]+=1; v=R.get(i)
    if v: t[1]+=1; t[2]+=v[0][7]==2 or v[0][7]==1; t[3]+=v[0][7]>0 and v[0][1]>='2022'; out[f'{c.x:.1f},{-c.y:.1f}']=v
print(f"{'part':18s} houses  seen  front  since 2022"); 
for p,t in sorted(tot.items(),key=lambda a:-a[1][2]): print(f'{p:18s} {t[0]:6d} {t[1]:5d} {t[2]:5d} {t[3]:5d}')
print('all',[sum(t[q] for t in tot.values()) for q in range(4)],round(time.time()-t0),'s'); json.dump(out,open(os.environ.get('OUT','/tmp/v2out')+'/seen.json','w'),separators=(',',':')); print(os.path.getsize(os.environ.get('OUT','/tmp/v2out')+'/seen.json')//1024,'KB')
