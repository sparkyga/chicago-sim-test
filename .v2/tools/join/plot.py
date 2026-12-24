import json,sys
from PIL import Image,ImageDraw
import numpy as np
A=json.load(open(sys.argv[1]));B=json.load(open(sys.argv[2]));names=sys.argv[4].split(',');LN={'old':json.load(open(sys.argv[1].replace('raw','lanes'))),'new':json.load(open(sys.argv[2].replace('raw','lanes')))}
P={1:(98,100,109),2:(98,100,109),3:(145,141,135),4:(130,130,130),5:(112,113,122),6:(211,204,191),8:(224,207,166),9:(154,147,140),11:(145,183,108),12:(132,178,101),13:(181,184,102),14:(95,143,83),24:(185,154,119),28:(60,120,180),30:(255,255,255),31:(243,198,74),32:(95,174,116),25:(183,178,168),40:(255,240,200),45:(200,60,40)}
z=4
rows=[]
for n in names:
  for t,D in(('old',A),('new',B)):
    d=D[n];nx,no=d['nx'],d['no'];c=np.array(d['cls']).reshape(nx,no).T;y=np.array(d['y']).reshape(nx,no).T;k=np.array(d['dk']).reshape(nx,no).T
    im=np.zeros((no,nx,3),np.uint8)+np.array([200,80,200],np.uint8)
    for q,v in P.items(): im[c==q]=v
    im[k==0]=(im[k==0]*0.72).astype(np.uint8)
    g=np.abs(np.diff(y,axis=1,append=y[:,-1:]))>0.16; im[g]=(255,0,0)
    g=np.abs(np.diff(y,axis=0,append=y[-1:]))>0.16; im[g]=(255,0,0)
    I=Image.fromarray(im).resize((nx*2,no*2),0);r=ImageDraw.Draw(I);X=lambda s:(s-d['S0'])/d['st']*2;Y=lambda o:(o+d['O'])/d['st']*2
    w=B[n]['way'];l=d['l'];dd=w.get('deck',[0,l])
    for o,col in zip([w['edge'][0],w['road'][0],w['road'][1],w['edge'][1]],[(0,255,255),(255,255,0),(255,255,0),(0,255,255)]): r.line([X(dd[0]),Y(o),X(dd[1]),Y(o)],col)
    E=w.get('ends') or [[],[]]
    for i,e in enumerate(E):
      S=[[dd[i],w['edge'][0],*w['road'],w['edge'][1]]]+e
      for a,b in zip(S,S[1:]):
        for j in range(4): r.line([X(a[0]),Y(a[j+1]),X(b[0]),Y(b[j+1])],((0,255,255),(255,255,0),(255,255,0),(0,255,255))[j])
        r.line([X(b[0]),Y(b[1]),X(b[0]),Y(b[4])],(255,0,255))
    for s in range(int(d['S0']),int(l+40),10): r.line([X(s),0,X(s),5],(255,255,255)); r.text((X(s)+1,4),str(s),(255,255,255))
    for o in range(-20,21,5): r.line([0,Y(o),5,Y(o)],(255,255,255)); r.text((6,Y(o)-5),str(o),(255,255,255))
    for q in LN[t][n]['L']: r.line([v for p in q['q'] for v in (X(p[0]),Y(p[1]))],{0:(80,255,80),1:(255,140,0),2:(255,140,0),3:(150,200,255)}[q['k']])
    for q in LN[t][n]['K']: r.line([v for p in q for v in (X(p[0]),Y(p[1]))],(160,60,255))
    r.text((60,20),n+' '+t,(255,255,255)); rows.append(I)
W=max(i.width for i in rows);H=sum(i.height+4 for i in rows);O=Image.new('RGB',(W,H));h=0
for i in rows: O.paste(i,(0,h)); h+=i.height+4
O.save(sys.argv[3])
