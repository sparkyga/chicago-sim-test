// Moments of the farm on one sheet. Code runs in the page with G (game), P (player), sim, ruth (the match), moo (the barn), run(seconds), tap(code), pic(name) takes a picture.
//   URL=$URL node .v2/tools/farm/sheet.cjs out.png [--size 640x400] [--cols 4] [--phone|--side] [--time noon] [--weather clear] [--season summer] [--save '{}'] "code"
const { writeFileSync } = require('fs'), { open } = require('../../../tests/browser/lib.cjs'), { devices } = require('playwright');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { size: '640x400', cols: 4, save: '{}' }, st = { viewRadius: 220 }; let code = '';
  while (a.length) { const k = a.shift(); if (k === '--phone' || k === '--side') o[k.slice(2)] = 1; else if (['--time', '--weather', '--season'].includes(k)) st[k.slice(2)] = a.shift(); else if (k.startsWith('--')) o[k.slice(2)] = a.shift(); else code = k; }
  let [w, h] = o.size.split('x').map(Number), device; if (o.phone || o.side) { const { defaultBrowserType, ...d } = devices['iPhone 14 Pro']; [w, h] = o.side ? [844, 390] : [390, 844]; device = { ...d, viewport: { width: w, height: h }, deviceScaleFactor: 1 }; }
  const { b, p, errs } = await open({ w, h, device, settings: { ...st, ...(device ? { shadows: false, renderScale: 0.8 } : {}) }, save: { tutorial: true, xp: 0, visited: undefined, ...JSON.parse(o.save) } });
  const shots = []; await p.exposeFunction('shoot', async (n) => { shots.push([n, (await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')]); });
  const r = await p.evaluate(`(async () => { const G = sim.game, P = sim.player, ruth = (await import('/src/landmarks/ruth.ts')).games[0], moo = (await import('/src/landmarks/moo.ts').catch(() => ({}))).barns?.[0], tick = () => new Promise((r) => setTimeout(r, 0));
    const run = (s, dt = 1 / 30) => { for (let t = 0; t < s - 1e-9; t += dt) sim.advance(dt, dt); }, tap = (c) => { sim.input.set(c, true); sim.advance(1 / 60, 1 / 60); sim.input.set(c, false); sim.advance(1 / 60, 1 / 60); };
    const pic = async (n = '') => { sim.draw(); await shoot(n); }, ready = async () => { for (let i = 0; i < 500 && !G.sites.ready(P.x, P.z); i++) { sim.advance(1 / 30, 1 / 30); await tick(); } }, go = async (x, z, yaw = 0, pitch = 0) => { await sim.teleport(x, z, yaw, pitch); await ready(); run(0.4); quiet(); }, quiet = () => { sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); sim.hud.tick(20); sim.hud.tick(20); };
    sim.input.lock = () => {}; ${code} })()`).catch((e) => 'ERR ' + e.message.slice(0, 1200));
  if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r));
  const cols = Math.min(+o.cols, shots.length), q = await b.newPage({ viewport: { width: cols * (w + 4), height: Math.ceil(shots.length / cols) * (h + 4) } });
  await q.setContent(`<style>body{margin:0;background:#777;display:grid;grid-template-columns:repeat(${cols},${w + 4}px);font:600 13px sans-serif}div{position:relative;height:${h + 4}px}img{width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:1px 5px}</style>${shots.map(([n, s]) => `<div><img src="data:image/jpeg;base64,${s}"><span>${n}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot(out.endsWith('jpg') ? { type: 'jpeg', quality: 84 } : {})); console.log(out, shots.length, errs.length ? errs.join('\n').slice(0, 1500) : 'no errors'); await b.close();
})();
