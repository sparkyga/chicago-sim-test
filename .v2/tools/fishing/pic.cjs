// Pictures of fishing from the player's camera: one browser, several moments, one sheet. Needs the game server (game-up).
//   node .v2/tools/fishing/pic.cjs out.png [--phone | --side | --size 1280x720] [--cols 2] [--scale 1] [--when summer|winter|dusk] [--set '{}'] [--save '{}'] "name::js" ...
// --when live --clock 2026-12-20T18:00:00-06:00 shows a certain hour of a certain day.
// The code of a view may use everything in help.js: at(x, z, yaw), cast(0.6), key(), run(seconds), third(), first() … V1 to compare: URL=http://localhost:6532/v1/
const path = require('path'), { readFileSync, writeFileSync } = require('fs'), ROOT = path.join(__dirname, '../../..');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs')), { devices } = require(path.join(ROOT, 'node_modules/playwright'));
const WHEN = { summer: { time: 'noon', weather: 'clear', season: 'summer' }, winter: { time: 'night', weather: 'snow', season: 'winter' }, live: { time: 'live', weather: 'clear', season: 'live' }, dusk: { time: 'sunset', weather: 'clear', season: 'autumn' }, snowday: { time: 'noon', weather: 'snow', season: 'winter' }, night: { time: 'night', weather: 'clear', season: 'summer' } };
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { cols: 2, size: '1280x720', scale: 1, when: 'summer' }, views = [];
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (['--phone', '--side'].includes(k)) o[k.slice(2)] = true; else if (k.startsWith('--')) o[k.slice(2)] = a[++i]; else views.push(k); }
  let [w, h] = o.size.split('x').map(Number), device;
  if (o.phone || o.side) { const { defaultBrowserType, ...d } = devices['iPhone 14 Pro']; [w, h] = o.side ? [844, 390] : [390, 844]; device = { ...d, viewport: { width: w, height: h }, deviceScaleFactor: 2 }; }
  const { b, p, errs } = await open({ w, h, device, before: o.clock ? (_c, q) => q.clock.setFixedTime(new Date(o.clock)) : undefined, settings: { viewRadius: 320, ...WHEN[o.when], ...(device ? { shadows: false } : {}), ...JSON.parse(o.set || '{}') }, save: { tutorial: true, xp: 400, ...JSON.parse(o.save || '{}') } });
  await p.evaluate(readFileSync(path.join(__dirname, 'help.js'), 'utf8')); await p.evaluate(() => window.ready?.());
  const shots = [];
  for (const v of views) {
    const i = v.indexOf('::'), name = i < 0 ? '' : v.slice(0, i), js = i < 0 ? v : v.slice(i + 2);
    await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = ''; });
    const r = await p.evaluate(`(async () => { ${js} })()`).catch((e) => 'ERR ' + e.message);
    if (r !== undefined && r !== null) console.log(`${name}: ${typeof r === 'string' ? r : JSON.stringify(r)}`);
    await p.evaluate(() => { if (!window.EYE) { sim.draw(); return; } const [x, y, z, a, b, c] = window.EYE, q = sim.stage.camera; sim.draw(); q.fov = window.FOV ?? 60; q.updateProjectionMatrix(); q.position.set(x, y, z); q.rotation.set(Math.atan2(b - y, Math.hypot(a - x, c - z)), Math.atan2(x - a, z - c), 0); sim.game.rooms.update(q.position); sim.stage.render(0, 3); window.EYE = null; });
    await p.waitForTimeout(60);
    shots.push([name, (await p.screenshot()).toString('base64')]);
  }
  const s = Number(o.scale), W = Math.round(w * s), H = Math.round(h * s), cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * (W + 4), height: rows * (H + 4) } });
  await q.setContent(`<style>body{margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${W + 4}px);font:600 13px sans-serif}div{position:relative;width:${W + 4}px;height:${H + 4}px}img{display:block;width:${W}px;height:${H}px}span{position:absolute;left:0;bottom:4px;background:#000b;color:#fff;padding:1px 6px}</style>${shots.map(([n, d]) => `<div><img src="data:image/png;base64,${d}"><span>${n}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot());
  console.log(`${out}${errs.length ? `\n${errs.join('\n').slice(0, 3000)}` : ', no console errors'}`);
  await b.close();
})();
