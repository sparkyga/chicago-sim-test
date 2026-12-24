// One sheet of several states of the interface. Needs bundle.mjs and site.mjs; TAG=<tag> picks a bundle (default now), SITE another address.
// Drawing in 3D is off, which makes it quick, except for views whose name begins with 3d. fake.js puts pretend modules into the game.
//   node .v2/tools/look.cjs out.png --cols 2 --save "$(cat .v2/tools/save.json)" --pre "await sim.teleport(-459,-3018,0.3); $(cat .v2/tools/fake.js)" "quests::sim.menu.open('journal','quests')" "3d street::sim.menu.close()"
// node .v2/tools/look.cjs out.png [--phone|--side|--notch] [--size WxH] [--cols N] [--scale S] [--save '{}'] [--set '{}'] [--pre js] "name::js" ...   one sheet of several states of the interface
const path = require('path'), { writeFileSync } = require('fs');
process.env.URL = `${process.env.SITE || 'http://localhost:6532/'}${process.env.TAG || 'now'}/`;
const ROOT = path.join(__dirname, '../..');
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs'));
const { devices } = require(path.join(ROOT, 'node_modules/playwright'));
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { cols: 2, size: '1280x720', scale: 1 }, views = [];
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (k === '--phone' || k === '--side' || k === '--notch' || k === '--live') o[k.slice(2)] = true; else if (k.startsWith('--')) o[k.slice(2)] = a[++i]; else views.push(k); }
  let [w, h] = o.size.split('x').map(Number), device;
  if (o.phone || o.side) { const { defaultBrowserType, ...d } = devices['iPhone 14 Pro']; if (o.size === '1280x720') [w, h] = o.side ? [844, 390] : [390, 844]; device = { ...d, viewport: { width: w, height: h }, deviceScaleFactor: 1 }; }
  const settings = { viewRadius: 260, ...(device ? { renderScale: 0.6, shadows: false } : {}), ...JSON.parse(o.set || '{}') };
  const { b, p, errs, ctx } = await open({ w, h, device, settings, save: { tutorial: true, ...JSON.parse(o.save || '{}') }, q: o.q || '', live: false, before: (_c, p) => p.addInitScript(() => { const G = WebGL2RenderingContext.prototype; window.realDraw = false; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const f = G[n]; G[n] = function (...a) { if (window.realDraw) f.apply(this, a); }; } }) });
  if (o.notch) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: o.side ? { top: 0, bottom: 21, left: 59, right: 59 } : { top: 59, bottom: 34, left: 0, right: 0 } }); }
  if (o.pre) await p.evaluate(`(async () => { ${o.pre} })()`);
  const shots = [];
  for (const v of views) {
    const i = v.indexOf('::'), name = i < 0 ? '' : v.slice(0, i), js = i < 0 ? v : v.slice(i + 2);
    const r = await p.evaluate(`(async () => { ${js} })()`).catch((e) => 'ERR ' + e.message);
    if (r !== undefined) console.log(`${name}: ${typeof r === 'string' ? r : JSON.stringify(r)}`);
    await p.evaluate((real) => { window.realDraw = real; sim.draw(); window.realDraw = false; }, name.startsWith('3d'));
    await p.waitForTimeout(120);
    shots.push([name, (await p.screenshot()).toString('base64')]);
  }
  const s = Number(o.scale), W = Math.round(w * s), H = Math.round(h * s), cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * (W + 6), height: rows * (H + 6) } });
  await q.setContent(`<style>body{margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${W + 6}px);font:600 14px sans-serif}div{position:relative;width:${W + 6}px;height:${H + 6}px}img{display:block;width:${W}px;height:${H}px}span{position:absolute;right:6px;bottom:6px;background:#e4002bdd;color:#fff;padding:1px 6px}</style>${shots.map(([n, d]) => `<div><img src="data:image/png;base64,${d}"><span>${n}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot());
  console.log(`${out}${errs.length ? `\n${errs.join('\n').slice(0, 3000)}` : ', no console errors'}`);
  await b.close();
})();
