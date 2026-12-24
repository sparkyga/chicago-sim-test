// node .v2/tools/stroller/sheet.cjs spots.json out-prefix [shards]   spots: {k:'third'|'cam'|'look', x,z,yaw,pitch, y, up, tx,ty,tz, l, set:{}, js, wait}
const fs=require('fs');const {fork}=require('child_process');
const R=require('path').resolve(__dirname,'../../..')+'/';process.env.URL=process.env.URL||'http://localhost:5173/';
const [,,list,out,sh='3',me='']=process.argv;const all=JSON.parse(fs.readFileSync(list));const W=+(process.env.W||480),H=+(process.env.H||300),C=+(process.env.C||4),RW=+(process.env.ROWS||4);
if(me===''){const n=Math.min(+sh,all.length);Promise.all(Array.from({length:n},(_,i)=>new Promise(r=>fork(__filename,[list,out,String(n),String(i)]).on('exit',r)))).then(async()=>{
 const {open}=require(R+'tests/browser/lib.cjs');const {chromium}=require(R+'node_modules/playwright');const b=await chromium.launch(),q=await b.newPage();
 for(let k=0;k*C*RW<all.length;k++){const it=all.slice(k*C*RW,(k+1)*C*RW);await q.setViewportSize({width:C*W,height:Math.ceil(it.length/C)*H});
 await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${C},${W}px);font:600 13px sans-serif}div{position:relative}img{display:block;width:${W}px;height:${H}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:1px 4px}</style>`+it.map((s,i)=>{const f=`${out}.${k*C*RW+i}.jpg`;return `<div>${fs.existsSync(f)?`<img src="data:image/jpeg;base64,${fs.readFileSync(f,'base64')}">`:'none'}<span>${k*C*RW+i} ${s.l||''}</span></div>`}).join(''));
 await q.screenshot({path:`${out}-${k}.jpg`,type:'jpeg',quality:82});}
 for(let i=0;i<all.length;i++)try{if(!process.env.KEEP)fs.unlinkSync(`${out}.${i}.jpg`)}catch{};await b.close();console.log('done')});}
else (async()=>{const {open}=require(R+'tests/browser/lib.cjs');const i0=+me,n=+sh;const base={time:'noon',weather:'clear',season:'summer',life:+(process.env.LIFE||1),viewRadius:+(process.env.NEAR||380)};
 const {b,p,errs}=await open({w:W,h:H,settings:base,save:{tutorial:true}});
 await p.waitForFunction(()=>sim.game.street.ready,null,{timeout:150000}).catch(()=>{});
 await p.evaluate(()=>{for(const e of document.querySelectorAll('body > *:not(#app)'))e.style.visibility='hidden';sim.store.data.camera.foot='third';});
 const lo=Math.floor(all.length*i0/n),hi=Math.floor(all.length*(i0+1)/n);
 for(let i=lo;i<hi;i++){const s=all[i];try{const info=await p.evaluate(async([s,base])=>{
  Object.assign(sim.settings,base,s.set||{});sim.game.applySettings();const c=sim.stage.camera;
  if(sim.player.vehicle||sim.game.ride)try{sim.game.dismount?.()}catch{}
  await sim.teleport(s.x,s.z,s.yaw||0,s.pitch??-0.08);sim.advance(s.wait??2.5,1/30);
  let r;if(s.js)r=await (0,eval)(`(async()=>{${s.js}})()`);
  if(s.k&&s.k!=='third'){sim.game.avatar.root.visible=false;const g=sim.world.surface(s.x,s.z).y;let x=s.cx??s.x,z=s.cz??s.z,y=s.y??(g+(s.up??1.7));c.position.set(x,y,z);
   if(s.k==='look'){const d=[s.tx-x,s.ty-y,s.tz-z];c.rotation.set(Math.atan2(d[1],Math.hypot(d[0],d[2])),Math.atan2(-d[0],-d[2]),0)}else c.rotation.set(s.pitch||0,s.yaw||0,0);
   sim.game.rooms.update(c.position);if(s.far)for(let i=0;i<400;i++){sim.world.see(c.position);if(sim.world.beyond.settled())break;await new Promise(r=>setTimeout(r,20));}
   sim.stage.render(0,y-g);sim.game.avatar.root.visible=true;}
  else if(s.k==='third'||!s.k)sim.draw();
  return r;},[s,base]);if(info!=null)console.log(i,s.l,JSON.stringify(info));
  fs.writeFileSync(`${out}.${i}.jpg`,await p.screenshot({type:'jpeg',quality:85}));}catch(e){console.log('ERR',i,s.l,e.message.slice(0,200));}}
 if(errs.length)console.log(me,[...new Set(errs)].join('\n').slice(0,1200));await b.close();process.exit(0)})();
