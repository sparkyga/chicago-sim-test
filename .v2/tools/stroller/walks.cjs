// writes $OUT/walks.json, which town, wild and feet read
const R=require('path').resolve(__dirname,'../../..')+'/';const {open}=require(R+'tests/browser/lib.cjs');
(async()=>{const {b,p}=await open({w:100,h:100,settings:{life:1}});await p.waitForFunction(()=>sim.game.street.ready,null,{timeout:150000});
const r=await p.evaluate(()=>{const N=sim.game.street.net,c=[];for(let i=0;i<N.walks;i++){const a=[N.fx[N.wa[i]],N.fz[N.wa[i]]],b=[N.fx[N.wb[i]],N.fz[N.wb[i]]];const l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(l<25||N.wv[i+1]-N.wv[i]>1)continue;c.push([a[0],a[1],b[0],b[1]].map(v=>Math.round(v*10)/10));}return {c,k:Object.keys(N),w:sim.world.manifest?.play??null}});
require('fs').writeFileSync(process.env.OUT+'/walks.json',JSON.stringify(r.c));console.log(r.c.length,r.k.join(' '),JSON.stringify(r.w));await b.close()})()
