// Pictures for checking work by eye. One browser, several views, one tiled PNG.
//   node tests/tools/shot.cjs out.png [options] view [view ...]
// Views (x east, z south, y up, metres; yaw 0 looks north, positive turns left; pitch in radians, up is positive):
//   free:x,z,up,yaw,pitch      camera `up` metres above the ground there (chunks around it are loaded first)
//   cam:x,y,z,yaw,pitch        camera at an exact height, for interiors
//   look:x,y,z,tx,ty,tz        camera at one point looking at another
//   eye:x,z,up,tx,tz,tup     the same with heights above the ground at each of the two points
//   me:x,z,yaw,pitch           the player's own view with the interface, standing there
//   third:x,z,yaw,pitch        the same in third person
//   js:code                    run code, then picture whatever the game shows (sim.* is available)
// Options: --cols N  --size WxH (per view, default 960x540)  --time noon|morning|sunset|night  --weather clear|cloudy|rain|storm|snow|fog
//   --season summer|autumn|winter|spring  --pre "js run once first"  --wait seconds (let the world run before each picture)
//   --xp N  --door (hunt finished)  --near N (detail radius)
// The dev server is URL, or http://localhost:$PORT/, or http://localhost:5173/.
const { writeFileSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../browser/lib.cjs');

(async () => {
  const a = process.argv.slice(2), out = a.shift(), views = [], o = { cols: 2, size: '960x540', wait: 0 }, st = {};
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    if (!k.startsWith('--')) { views.push(k); continue; }
    const n = k.slice(2);
    if (n === 'door') o.door = true; else if (['time', 'weather', 'season'].includes(n)) st[n] = a[++i]; else o[n] = a[++i];
  }
  if (!out || !views.length) { console.log('usage: node tests/tools/shot.cjs out.png [options] view ...  (see the top of the file)'); process.exit(1); }
  const [w, h] = o.size.split('x').map(Number);
  if (o.near) st.viewRadius = Number(o.near);
  const { b, p, errs } = await open({ w, h, settings: st, save: { tutorial: true, xp: Number(o.xp || 0), door: !!o.door } });
  if (o.pre) await p.evaluate(o.pre);
  const shots = [];
  for (const v of views) {
    const [kind, ...rest] = v.split(':'), body = rest.join(':'), n = body.split(',').map(Number);
    await p.evaluate(async ([kind, body, n, wait]) => {
      const c = sim.stage.camera, see = (x, y, z, yaw, pitch) => { c.position.set(x, y, z); c.rotation.set(pitch, yaw, 0); sim.game.rooms.update(c.position); sim.stage.air.sheltered = !!sim.game.rooms.at(x, y, z); };
      const ui = (on) => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = on ? '' : 'hidden'; };
      const foot = sim.store.data.camera;
      const step = () => { if (wait) sim.advance(wait, 1 / 30); else sim.advance(0.2, 1 / 10); };
      if (kind === 'js') { ui(true); await (0, eval)(`(async () => { ${body} })()`); step(); sim.draw(); return; }
      if (kind === 'me' || kind === 'third') { ui(true); foot.foot = kind === 'me' ? 'first' : 'third'; await sim.teleport(n[0], n[1], n[2] || 0, n[3] || 0); step(); sim.hud.tick(20); sim.hud.tick(20); document.querySelector('.notes').replaceChildren(); sim.draw(); return; }
      ui(false);
      const [x, z] = kind === 'free' || kind === 'eye' ? [n[0], n[1]] : [n[0], n[2]];
      const at = sim.world.clampToPlay(x, z);
      await sim.teleport(at[0], at[1], 0, 0); sim.game.avatar.root.visible = false; step(); sim.game.avatar.root.visible = false;
      if (kind === 'free') see(x, sim.world.floor(x, z, 1e4).y * 0 + sim.world.surface(x, z).y + (n[2] ?? 1.7), z, n[3] || 0, n[4] || 0);
      else if (kind === 'eye') { const y = sim.world.surface(x, z).y + n[2], d = [n[3] - x, (sim.world.chunkAt(n[3], n[4]) ? sim.world.surface(n[3], n[4]).y : y - n[2]) + n[5] - y, n[4] - z]; see(x, y, z, Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))); }
      else if (kind === 'cam') see(x, n[1], z, n[3] || 0, n[4] || 0);
      else { const d = [n[3] - n[0], n[4] - n[1], n[5] - n[2]]; see(n[0], n[1], n[2], Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))); }
      for (let i = 0; i < 600; i++) { sim.world.see(c.position); if (sim.world.beyond.settled()) break; await new Promise((r) => setTimeout(r, 20)); } // what stands around the map
      sim.stage.render(0, c.position.y - sim.world.surface(x, z).y);
    }, [kind, body, n, Number(o.wait)]);
    shots.push((await p.screenshot()).toString('base64'));
  }
  const cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * w, height: rows * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);font:600 15px sans-serif}div{position:relative}img{display:block;width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:2px 7px}</style>${shots.map((s, i) => `<div><img src="data:image/png;base64,${s}"><span>${i + 1}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot());
  console.log(`${out}: ${views.length} views${errs.length ? `\n${errs.join('\n').slice(0, 2500)}` : ', no console errors'}`);
  await b.close();
})();
