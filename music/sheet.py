"""Many instruments on one picture: python music/sheet.py out.png felt:60 rhodes:48:v=.35 strings:72:s=4 (name:note:options)"""
import sys
import numpy as np
from studio import *
from studio import master
from studio.picture import *
from audition import numbers
out=sys.argv[1]; items=sys.argv[2:]
W,H=300,330; cols=min(6,len(items)); rows=-(-len(items)//cols)
s=Sheet(20+cols*(W+20), rows*(H+110)+10)
for i,it in enumerate(items):
    v,*rest=it.split(":"); m=int(rest[0]) if rest and rest[0] else VOICES[v]["ref"]; how={}
    for h in rest[1:]:
        k,q=h.split("="); how[k]=float(q) if q.replace(".","",1).isdigit() else q
    e=VOICES[v]; r=dice("sheet",v,m); hard=how.pop("v",0.55); L=how.pop("s",2.2)
    x={"note":lambda:e["f"](m,hard,L,r,**how),"line":lambda:e["f"]([(0,m,hard,.8),(.8,m+4,hard*1.1,.5),(1.3,m+2,hard,L)],r,**how),"hit":lambda:e["f"](hard,r,**how),"field":lambda:e["f"](20.,r,**how)}[e["kind"]]()
    x=np.atleast_2d(x); x=x/(np.abs(x).max()+1e-9)
    X,Y=20+(i%cols)*(W+20),(i//cols)*(H+110)+4
    s.text(X,Y,f"{it}  {x.shape[1]/SR:.1f}s",size=12)
    s.paste(spectrogram(x*0.7,W,H),X,Y+18)
    env=np.array([np.abs(q).max()+1e-6 for q in np.array_split(x,W,axis=1)])
    s.graph(X,Y+H+24,W,50,[(20*np.log10(env),COLORS[1])],-60,0,(-40,-20),fill=True)
    if e["kind"] in("note","line"):
        rise,fall,c,cents,t,at=numbers(x,m)
        print(f"{it:26s} rise {rise:6.1f} ms  falls {fall[0]:.2f} {fall[1]:.2f} {fall[2]:.2f}  centre {c:6.0f}  {cents:+5.1f} c  "+" ".join(f"{q:4.0f}" for q in t[:10]))
from pathlib import Path
s.save(Path(out)); print(out)
