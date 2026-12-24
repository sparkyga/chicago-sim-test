import json,sys,numpy as np
A=json.load(open(sys.argv[1]));LN=json.load(open(sys.argv[2]))
def prof(d,i):
    nx,no=d['nx'],d['no'];c=d['c'];st=d['st'];O=d['O'];mid=no//2
    r=np.isin(c[i],[1,2,30,31,32,4]); 
    cand=[j for j in range(mid-12,mid+13) if r[j]]
    if not cand: return None
    m=min(cand,key=lambda j:abs(j-mid));L=R=m
    while L>0 and (r[L-1] or r[max(0,L-2)]): L-=1
    while R<no-1 and (r[R+1] or r[min(no-1,R+2)]): R+=1
    w=lambda j:c[i,j] in(6,7,8,40,45)
    a=L-1
    while a>0 and (w(a) or w(max(0,a-2))): a-=1
    b=R+1
    while b<no-1 and (w(b) or w(min(no-1,b+2))): b+=1
    return [round(-O+j*st,2) for j in (a+1,L,R+1,b)]
for n,d in A.items():
    nx,no=d['nx'],d['no'];d['c']=np.array(d['cls']).reshape(nx,no);k=np.array(d['dk']).reshape(nx,no);st=d['st'];s0=d['S0'];l=d['l'];mid=no//2;w=d['way']
    on=[i for i in range(nx) if k[i,mid-12:mid+12].mean()>.95];a,b=on[0],on[-1]
    print('==',n,'l',round(l,1),'slab',s0+a*st,s0+(b+1)*st,'WAY edge',w['edge'],'road',w['road'],'deck',w.get('deck'))
    P=[(s0+(i+.5)*st,prof(d,i)) for i in range(a+8,b-8)];P=[p for p in P if p[1]];s=np.array([p[0] for p in P]);V=np.array([p[1] for p in P])
    out=[]
    for j in range(4):
        ok=np.ones(len(s),bool)
        for _ in range(4):
            q=np.polyfit(s[ok],V[ok,j],1);e=np.abs(np.polyval(q,s)-V[:,j]);ok=e<max(.2,np.median(e)*1.5)
        out.append((round(np.polyval(q,s[0]),2),round(np.polyval(q,s[-1]),2)))
    print('  was [[%.1f, %s], [%.1f, %s]]'%(s[0],', '.join(str(o[0]) for o in out),s[-1],', '.join(str(o[1]) for o in out)))
    f=lambda i:(lambda p:'%.0f:%s'%(s0+(i+.5)*st,p))(np.round(np.median([q for q in (prof(d,i+e) for e in range(-3,4)) if q] or [[0]*4],0),1).tolist())
    print('  before',' '.join(f(i) for i in range(int((-32-s0)/st),a,14)));print('  after ',' '.join(f(i) for i in range(b+3,min(nx-3,int((l+30-s0)/st)),14)))
    E=w.get('ends') or [[],[]];print('  ends',E)
    for q in LN[n]['L']:
        x=[p[0] for p in q['q']];y=[p[1] for p in q['q']]
        if q['k']!=3 and max(x)-min(x)>15: g=x[0]<x[-1];X,Y=(x,y) if g else (x[::-1],y[::-1]);print('  lane',q['k'],'>' if g else '<',' '.join('%d:%.1f'%(t,np.interp(t,X,Y)) for t in (-25,-8,0,l/4,l/2,l*3/4,l,l+10,l+20) if X[0]<=t<=X[-1]))
