"""60 spots spread over all neighborhoods: camera on the sidewalk of a street, some metres from a cross street, looking along it at the fronts.
Writes spots.json beside this file. Needs data/work/roads2.pkl and class1m.npy, which only the machine with the full pipeline has; elsewhere edit spots.json."""
import pickle, json, sys
from pathlib import Path
H=Path(__file__).resolve().parent; W=str(H.parents[2])+'/'
sys.path.insert(0, W+'pipeline')
import numpy as np, shapely, shapely.ops
R=pickle.load(open(W+'data/work/roads2.pkl','rb'))
c1=np.load(W+'data/work/class1m.npy', mmap_mode='r')
print(c1.shape, file=sys.stderr)
from common import CX0, CY1
import re
def named(n):
    # "Roscoe" matches "West Roscoe Street"
    g=[r['geom'] for r in R if r['name'] and re.search(r'\b'+n+r'\b', r['name']) and r['hw'] not in('motorway','motorway_link','service')]
    if not g: raise SystemExit('no street '+n)
    return shapely.union_all(g)
def cls(x,y):
    r=int(CY1-y); c=int(x-CX0)
    return int(c1[r,c]) if 0<=r<c1.shape[0] and 0<=c<c1.shape[1] else 0
# name, street, cross, direction from the cross street, metres, side of the street to stand on (compass), what to look at: 'along' toward direction; swing in degrees towards the fronts across (o) or on this side (s)
S=[
('rv1','Roscoe','Oakley','e',40,'n','o'),('rv2','Hamilton','Roscoe','n',60,'w','o'),('rv3','Addison','Hoyne','w',50,'s','o'),('rv4','Belmont','Damen','w',50,'n','o'),
('nc1','Byron','Hoyne','e',60,'n','o'),('nc2','Lincoln','Addison','n',60,'e','o'),
('sp1','Southport','Roscoe','n',60,'w','o'),('sp2','Greenview','Cornelia','n',60,'e','o'),
('wv1','Clark','Newport','n',50,'e','o'),('wv2','Newport','Wilton','w',50,'n','o'),('wv3','Kenmore','Grace','s',60,'w','o'),
('le1','Broadway','Roscoe','n',60,'w','o'),('le2','Pine Grove','Roscoe','n',50,'w','o'),('le3','Sheridan','Cornelia','n',60,'w','o'),('le4','Hawthorne','Broadway','e',90,'n','o'),('le5','Barry','Sheridan','w',60,'s','o'),
('lv1','Belmont','Sheffield','w',50,'n','o'),('lv2','Racine','Barry','s',50,'w','o'),('lv3','Oakdale','Seminary','e',50,'n','o'),('lv4','Ashland','Barry','n',60,'e','o'),('lv5','Lincoln','Wellington','s',60,'e','o'),
('dp1','Fullerton','Racine','w',50,'n','o'),('dp2','Kenmore','Belden','s',60,'e','o'),('dp3','Bissell','Armitage','n',60,'w','o'),('dp4','Armitage','Dayton','w',50,'n','o'),('dp5','Webster','Southport','w',60,'n','o'),
('lp1','Burling','Willow','n',60,'w','o'),('lp2','Cleveland','Dickens','n',60,'w','o'),('lp3','Deming','Clark','w',60,'n','o'),('lp4','Lincoln Park West','Belden','s',60,'e','o'),('lp5','Arlington','Clark','w',60,'n','o'),('lp6','Clark','Fullerton','n',80,'w','o'),
('ot1','Wells','Schiller','n',60,'e','o'),('ot2','Crilly','Eugenie','n',40,'w','o'),('ot3','Orleans','Menomonee','s',40,'w','o'),('ot4','Menomonee','Sedgwick','e',50,'n','o'),('ot5','Sandburg','Burton','s',70,'w','o'),
('gc1','Astor','Schiller','n',60,'w','o'),('gc2','Dearborn','Goethe','n',50,'w','o'),('gc3','Lake Shore','Scott','n',50,'w','s'),('gc4','Division','State','w',50,'n','o'),
('nn1','Larrabee','Division','n',80,'w','o'),('nn2','Clybourn','Halsted','n',90,'e','o'),('nn3','Kingsbury','Blackhawk','n',60,'w','o'),('nn4','Cherry','Division','n',90,'w','o'),
('bt1','Damen','Wabansia','n',50,'w','o'),('bt2','Moffat','Leavitt','w',60,'n','o'),('bt3','Cortland','Hoyne','w',60,'n','o'),('bt4','Western','Armitage','n',70,'e','o'),('bt5','Armitage','Oakley','e',60,'n','o'),
('wp1','Milwaukee','Honore','n',50,'e','o'),('wp2','Pierce','Leavitt','e',60,'n','o'),('wp3','Le Moyne','Wood','e',60,'n','o'),
('uv1','Thomas','Oakley','e',60,'n','o'),('uv2','Division','Wood','w',50,'n','o'),('uv3','Augusta','Wood','w',50,'n','o'),('uv4','Cortez','Hoyne','w',60,'n','o'),('wt1','Noble','Blackhawk','s',50,'e','o'),
('cc1','Clybourn','Webster','n',80,'e','o'),('cc2','Elston','Cortland','n',90,'e','o'),
]
D=dict(n=(0,1),s=(0,-1),e=(1,0),w=(-1,0))
out=[]
for id,a,b,d,m,side,look in S:
    A,B=named(a),named(b)
    X=A.intersection(B)
    if X.is_empty:
        p,q=shapely.ops.nearest_points(A,B); X=p
        if p.distance(q)>25: print('far apart',id,p.distance(q),file=sys.stderr)
    X=X.centroid if X.geom_type!='Point' and X.length>0 or X.geom_type=='MultiPoint' else X
    P=(X.x,X.y) if X.geom_type=='Point' else (X.centroid.x,X.centroid.y)
    # walk along A from there: pick the point of A at distance m in direction d
    ring=shapely.Point(P).buffer(m).exterior.intersection(A)
    c=[ (g.x,g.y) for g in getattr(ring,'geoms',[ring]) if g.geom_type=='Point']
    if not c: print('no ring',id,file=sys.stderr); continue
    v=np.array(D[d]); t=max(c,key=lambda q:(np.array(q)-P)@v)
    # direction of the street there, in direction d
    ring2=shapely.Point(t).buffer(12).exterior.intersection(A); c2=[(g.x,g.y) for g in getattr(ring2,'geoms',[ring2]) if g.geom_type=='Point']
    f=max(c2,key=lambda q:(np.array(q)-t)@v); u=np.array(f)-t; u/=np.hypot(*u)
    n=np.array([-u[1],u[0]]); s=np.array(D[side]); n=n if n@s>0 else -n
    # out to the sidewalk
    k=None; o=2
    while o<30:
        q=np.array(t)+n*o
        if cls(*q) in (6,7,33): k=o; break
        o+=0.5
    if k is None: print('no walk',id,file=sys.stderr); k=8
    w=0
    while w<8 and cls(*(np.array(t)+n*(k+w))) in (6,7,33): w+=0.5
    e=np.array(t)+n*(k+min(w*0.5,2.2))
    # aim: a point across the street 34 m ahead, on the far building line (or this side)
    aim=np.array(t)+u*30-n*(k+5)*(1 if look=='o' else -1)
    a_=aim-e; yaw=np.arctan2(-a_[0],a_[1])  # yaw 0 looks north (+y here)
    out.append(dict(id=id,x=round(float(e[0]),1),z=round(float(-e[1]),1),yaw=round(float(yaw),3),what=f'{a} at {b}'))
json.dump(out,open(H/'spots.json','w'),indent=0)
print(len(out)); [print(o) for o in out]
