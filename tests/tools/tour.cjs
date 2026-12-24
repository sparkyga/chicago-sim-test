// Many views on contact sheets, for walking the whole map with the eyes: the same list of spots before and after a change.
//   node tests/tools/tour.cjs spots.json outdir [--from N] [--to N] [--cols 4] [--rows 3] [--size 640x360] [--life 1] [--wait 3] [--time noon] [--weather clear] [--season summer] [--near 320]
// spots.json is a list of [x, z, metres up, yaw, pitch, label]. Writes outdir/01.jpg, 02.jpg …
const { writeFileSync, readFileSync, mkdirSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../browser/lib.cjs');

(async () => {
  const a = process.argv.slice(2), [list, out] = a, o = { from: 0, to: 1e9, cols: 4, rows: 3, size: '640x360', life: 1, wait: 3, near: 320, time: 'noon', weather: 'clear', season: 'summer' };
  for (let i = 2; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1];
  if (!out) { console.log('usage: node tests/tools/tour.cjs spots.json outdir  (see the top of the file)'); process.exit(1); }
  mkdirSync(out, { recursive: true });
  const [w, h] = o.size.split('x').map(Number), all = JSON.parse(readFileSync(list, 'utf8')).map((s, i) => [i, s]).slice(Number(o.from), Number(o.to)), per = o.cols * o.rows, t0 = Date.now();
  const { b, p, errs } = await open({ w, h, settings: { time: o.time, weather: o.weather, season: o.season, life: Number(o.life), viewRadius: Number(o.near) }, save: { tutorial: true } });
  if (Number(o.life)) await p.waitForFunction(() => sim.game.street.ready, null, { timeout: 150000 });
  await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  const q = await b.newPage({ viewport: { width: o.cols * w, height: o.rows * h } });
  let shots = [];
  const page = async (n) => {
    await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${o.cols},${w}px);font:600 14px sans-serif}div{position:relative}img{display:block;width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:1px 6px}</style>${shots.map(([i, s, png]) => `<div><img src="data:image/jpeg;base64,${png}"><span>${i} ${s[5] ?? ''} ${s[0]},${s[1]}</span></div>`).join('')}`);
    writeFileSync(`${out}/${String(n).padStart(2, '0')}.jpg`, await q.screenshot({ type: 'jpeg', quality: 88 }));
    shots = [];
  };
  for (const [i, s] of all) {
    await p.evaluate(async ([x, z, up, yaw, pitch, wait]) => {
      const c = sim.stage.camera, at = sim.world.clampToPlay(x, z);
      await sim.teleport(at[0], at[1], yaw, pitch);
      sim.game.avatar.root.visible = false;
      if (wait) sim.advance(wait, 1 / 30); else sim.advance(0.2, 1 / 10);
      sim.game.avatar.root.visible = false;
      c.position.set(x, Math.max(sim.world.surface(x, z).y, sim.world.floor(x, z, sim.world.surface(x, z).y + 1).y) + up, z); c.rotation.set(pitch, yaw, 0);
      sim.stage.render(0, up);
    }, [...s.slice(0, 5), Number(o.wait)]);
    shots.push([i, s, (await p.screenshot({ type: 'jpeg', quality: 90 })).toString('base64')]);
    if (shots.length === per || i === all[all.length - 1][0]) { await page(Math.floor(i / per)); console.log(`${out}/${String(Math.floor(i / per)).padStart(2, '0')}.jpg ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
  }
  if (errs.length) console.log(errs.join('\n').slice(0, 2000));
  await b.close();
})();
