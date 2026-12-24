// Pictures and films of rides from the real game. Needs the game server (game-up); SITE=http://localhost:5174/ takes another copy, such as version 1.
//   node .v2/tools/ride/pic.cjs out.png (or out.jpg --quality 76) [--phone | --side | --size 640x360] [--cols 4] [--scale 1] [--when summer|dusk|night|winter|rain] [--set '{}'] [--save '{}'] [--ui] "name::js" ...
// The code of a view may use everything in help.js: await on('bike'), drive(['KeyW'], 2), look('side'), eye(), chase() …
// A view called film:N:dt:name:: takes N pictures, dt seconds apart; its code runs once and may set window.each = (t, dt) => …, which runs before every step.
const path = require('path'), { readFileSync, writeFileSync } = require('fs'), ROOT = path.join(__dirname, '../../..');
if (process.env.SITE) process.env.URL = process.env.SITE; else if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs')), { devices } = require(path.join(ROOT, 'node_modules/playwright'));
const WHEN = { summer: { time: 'noon', weather: 'clear', season: 'summer' }, winter: { time: 'noon', weather: 'clear', season: 'winter' }, snow: { time: 'noon', weather: 'snow', season: 'winter' }, rain: { time: 'noon', weather: 'rain', season: 'autumn' }, dusk: { time: 'sunset', weather: 'clear', season: 'autumn' }, night: { time: 'night', weather: 'clear', season: 'summer' }, frost: { time: 'morning', weather: 'clear', season: 'winter' } };
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { cols: 4, size: '640x360', scale: 1, when: 'summer' }, views = [];
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (['--phone', '--side', '--ui'].includes(k)) o[k.slice(2)] = true; else if (k.startsWith('--')) o[k.slice(2)] = a[++i]; else views.push(k); }
  let [w, h] = o.size.split('x').map(Number), device;
  if (o.phone || o.side) { const { defaultBrowserType, ...d } = devices['iPhone 14 Pro']; [w, h] = o.side ? [844, 390] : [390, 844]; device = { ...d, viewport: { width: w, height: h }, deviceScaleFactor: 1 }; }
  const { b, p, errs } = await open({ w, h, device, settings: { viewRadius: 260, life: 0, ...WHEN[o.when], ...(device ? { shadows: false } : {}), ...JSON.parse(o.set || '{}') }, save: { tutorial: true, xp: 99999, door: true, ...JSON.parse(o.save || '{}') } });
  await p.evaluate(readFileSync(path.join(__dirname, 'help.js'), 'utf8'));
  if (!o.ui) await p.addStyleTag({ content: 'body > *:not(#app) { visibility: hidden !important; } #app { visibility: visible !important; }' });
  const shots = [], snap = async (name) => { await p.evaluate(() => { sim.draw(); window.after?.(); }); await p.waitForTimeout(40); shots.push([name, (await p.screenshot()).toString('base64')]); };
  for (const v of views) {
    const i = v.indexOf('::'), name = i < 0 ? '' : v.slice(0, i), js = i < 0 ? v : v.slice(i + 2), f = /^film:(\d+):([\d.]+):?(.*)$/.exec(name);
    const r = await p.evaluate(`(async () => { window.each = null; ${js} })()`).catch((e) => 'ERR ' + e.message);
    if (r !== undefined && r !== null) console.log(`${name}: ${typeof r === 'string' ? r : JSON.stringify(r)}`);
    if (!f) { await snap(name); continue; }
    await p.evaluate(() => { window.T = 0; });
    for (let k = 0; k < Number(f[1]); k++) { if (k) await p.evaluate((dt) => { for (let s = 0; s < dt - 1e-6; s += 1 / 60) { window.each?.(window.T, 1 / 60); sim.advance(1 / 60); window.T += 1 / 60; } }, Number(f[2])); else await p.evaluate(() => { window.each?.(0, 0); }); await snap(`${f[3]} ${(k * Number(f[2])).toFixed(2)}`); }
  }
  const s = Number(o.scale), W = Math.round(w * s), H = Math.round(h * s), cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * (W + 3), height: rows * (H + 3) } });
  await q.setContent(`<style>body{margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${W + 3}px);font:600 12px sans-serif}div{position:relative;width:${W + 3}px;height:${H + 3}px}img{display:block;width:${W}px;height:${H}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:1px 6px}</style>${shots.map(([n, d]) => `<div><img src="data:image/png;base64,${d}"><span>${n}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot(/\.jpg$/.test(out) ? { type: 'jpeg', quality: Number(o.quality ?? 76) } : {}));
  console.log(`${out} ${cols * (W + 3)}x${rows * (H + 3)}${errs.length ? `\n${errs.join('\n').slice(0, 3000)}` : ', no console errors'}`);
  await b.close();
})();
