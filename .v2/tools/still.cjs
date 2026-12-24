// Two pictures five seconds apart while the world stands still, and where they differ: node .v2/tools/still.cjs out.png x,z,yaw [--weather …] [--time …] [--season …]
const { writeFileSync } = require('fs'); if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), at = a.shift().split(',').map(Number), st = { life: 1 }; for (let i = 0; i < a.length; i += 2) st[a[i].slice(2)] = a[i + 1];
  const { b, p, errs } = await open({ w: 960, h: 540, settings: st, save: { tutorial: true, xp: 900 } });
  await p.evaluate(async ([x, z, yaw]) => { sim.store.data.camera.foot = 'first'; await sim.teleport(x, z, yaw, 0); sim.advance(6, 1 / 30); for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; if (!sim.game.hold(true)) throw new Error('refused'); sim.advance(1, 1 / 30); const c = sim.stage.camera, q = [c.position.clone(), c.rotation.clone()]; window.shoot = () => { c.position.copy(q[0]); c.rotation.copy(q[1]); sim.game.avatar.root.visible = false; sim.stage.render(0, 2); }; shoot(); }, at);
  const one = (await p.screenshot()).toString('base64'); const sounds = await p.evaluate(() => { sim.advance(5, 1 / 30); shoot(); return sim.game.holding; }); const two = (await p.screenshot()).toString('base64');
  const r = await p.evaluate(async ([one, two]) => {
    const get = (s) => new Promise((k) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 960; c.height = 540; const x = c.getContext('2d'); x.drawImage(i, 0, 0); k(x.getImageData(0, 0, 960, 540)); }; i.src = 'data:image/png;base64,' + s; });
    const A = await get(one), B = await get(two), cells = new Map(); let n = 0; for (let i = 0; i < A.data.length; i += 4) { const d = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]); if (d > 24) { n++; const k = `${Math.floor((i / 4 % 960) / 60) * 60},${Math.floor(i / 4 / 960 / 60) * 60}`; cells.set(k, (cells.get(k) ?? 0) + 1); } }
    return { n, where: [...cells].sort((a, b) => b[1] - a[1]).slice(0, 8) };
  }, [one, two]);
  const q = await b.newPage({ viewport: { width: 1920, height: 540 } }); await q.setContent(`<style>body{margin:0;display:flex}</style><img src="data:image/png;base64,${one}"><img src="data:image/png;base64,${two}">`); writeFileSync(out, await q.screenshot());
  console.log(out, sounds, `${r.n} pixels differ`, JSON.stringify(r.where), errs.join('\n').slice(0, 800)); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 800)); process.exit(1); });
