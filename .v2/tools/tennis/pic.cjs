// Pictures of the courts from the player's camera: one browser, several moments, one sheet. Needs the game server (game-up).
//   node .v2/tools/tennis/pic.cjs out.png [--at 2026-12-08T20:05:00-06:00] [--phone | --side | --size 1280x720] [--cols 2] [--scale 1] [--when summer|winter|dusk] [--set '{}'] [--save '{}'] "name::js" ...
// The code of a view may use everything in help.js: await go('irene'), await play('points'), bot(5), until('hit') …
const path = require('path'), { readFileSync, writeFileSync } = require('fs'), ROOT = path.join(__dirname, '../../..');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs')), { devices } = require(path.join(ROOT, 'node_modules/playwright'));
const WHEN = { summer: { time: 'live', weather: 'clear', season: 'summer' }, winter: { time: 'live', weather: 'snow', season: 'winter' }, dusk: { time: 'sunset', weather: 'clear', season: 'autumn' }, snowday: { time: 'noon', weather: 'snow', season: 'winter' }, night: { time: 'night', weather: 'clear', season: 'summer' } };
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { cols: 2, size: '1280x720', scale: 1, when: 'summer' }, views = [];
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (['--phone', '--side'].includes(k)) o[k.slice(2)] = true; else if (k.startsWith('--')) o[k.slice(2)] = a[++i]; else views.push(k); }
  let [w, h] = o.size.split('x').map(Number), device;
  if (o.phone || o.side) { const { defaultBrowserType, ...d } = devices['iPhone 14 Pro']; [w, h] = o.side ? [844, 390] : [390, 844]; device = { ...d, viewport: { width: w, height: h }, deviceScaleFactor: 2 }; }
  // The clock of the page: people keep hours. 8 pm on a day in December, or 3 pm in July.
  const at = o.at || (/winter|snow/.test(o.when) ? '2026-12-08T20:05:00-06:00' : '2026-07-11T15:05:00-05:00'), before = (_c, page) => page.addInitScript((t) => { const D = Date, off = new D(t).getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; }, at);
  const { b, p, errs } = await open({ w, h, device, before, settings: { viewRadius: 320, life: 1, ...WHEN[o.when], ...(device ? { shadows: false } : {}), ...JSON.parse(o.set || '{}') }, save: { tutorial: true, xp: 400, ...JSON.parse(o.save || '{}') } });
  await p.evaluate(readFileSync(path.join(__dirname, 'help.js'), 'utf8'));
  const shots = [];
  for (const v of views) {
    const i = v.indexOf('::'), name = i < 0 ? '' : v.slice(0, i), js = i < 0 ? v : v.slice(i + 2);
    const r = await p.evaluate(`(async () => { ${js} })()`).catch((e) => 'ERR ' + e.message);
    if (r !== undefined && r !== null) console.log(`${name}: ${typeof r === 'string' ? r : JSON.stringify(r)}`);
    await p.evaluate(() => { sim.draw(); });
    await p.waitForTimeout(60);
    shots.push([name, (await p.screenshot()).toString('base64')]);
  }
  const s = Number(o.scale), W = Math.round(w * s), H = Math.round(h * s), cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * (W + 4), height: rows * (H + 4) } });
  await q.setContent(`<style>body{margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${W + 4}px);font:600 13px sans-serif}div{position:relative;width:${W + 4}px;height:${H + 4}px}img{display:block;width:${W}px;height:${H}px}span{position:absolute;left:0;bottom:4px;background:#000b;color:#fff;padding:1px 6px}</style>${shots.map(([n, d]) => `<div><img src="data:image/png;base64,${d}"><span>${n}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot());
  console.log(`${out}${errs.length ? `\n${errs.join('\n').slice(0, 3000)}` : ', no console errors'}`);
  await b.close();
})();
