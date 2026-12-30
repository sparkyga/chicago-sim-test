import { boot, pause } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { parsePack, unzip } from '../../src/world/format';
import { fencesOf } from '../../src/world/build/fences';
const s=await boot({radius:135,settings:{life:0}}),W=s.world,G=s.game,x=+process.env.X,z=+process.env.Z,t0=Date.now();
while(Date.now()-t0<9000){W.update(x,z);G.sites.update(0,x,z);if(W.isReady(x,z,120)&&G.sites.ready(x,z))break;await pause();}
const c=W.chunkAt(x,z),p=parsePack(await unzip(new Uint8Array(readFileSync(process.env.SIM_ROOT+'/public/data/fences.bin')).buffer));
for(const f of fencesOf(p,256,c.x0,c.z0)){for(let i=0;i+1<f.line.length;i++){const [a,b]=[f.line[i],f.line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(Math.min(...[0,0.5,1].map(t=>Math.hypot(a[0]+(b[0]-a[0])*t+c.x0-x,a[1]+(b[1]-a[1])*t+c.z0-z)))>+(process.env.R??15))continue;
 let o='';for(let t=0.25;t<l;t+=0.5){const X=c.x0+a[0]+(b[0]-a[0])*t/l,Z=c.z0+a[1]+(b[1]-a[1])*t/l;o+=W.classAt(X,Z)+(W.collision.fences(X,Z,0.15).length?'|':'.')+' ';}
 console.log('k',f.kind,'h',f.h,(a[0]+c.x0).toFixed(1),(a[1]+c.z0).toFixed(1),'L',l.toFixed(1),'\n   ',o);}}
process.exit(0);
