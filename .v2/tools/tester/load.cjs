// What is downloaded until one can start, and in the first minute of riding north along the lake. URL picks the version.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright'), zlib = require('zlib');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), phone = process.argv[2] === 'phone', ctx = await b.newContext({ viewport: { width: 960, height: 540 } }), p = await ctx.newPage(); p.setDefaultTimeout(120000);
  const got = [], errs = []; p.on('pageerror', (e) => errs.push(e.message)); let phase = 'start';
  p.on('response', async (r) => { try { const u = new URL(r.url()); if (u.protocol === 'data:' || u.protocol === 'blob:') return; const h = phase, body = await r.body(); const t = /\.(js|css|html|json|webmanifest)$|\/$/.test(u.pathname); got.push({ h, u: u.pathname, raw: body.length, gz: t ? zlib.gzipSync(body, { level: 6 }).length : body.length }); } catch { /* gone */ } });
  await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
  if (phone) await p.addInitScript(() => localStorage.setItem('chicago-sim.settings', JSON.stringify({ viewRadius: 320, renderScale: 0.8, auto: false })));
  const t0 = Date.now(); await p.goto(process.env.URL); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled); const ready = Date.now() - t0;
  await p.waitForTimeout(3000); phase = 'ride';
  await p.click('.go'); await p.evaluate(async () => { sim.paused = true; sim.game.tutorial.stop(false); sim.input.set('Digit1', true); sim.advance(1 / 60); sim.input.set('Digit1', false); sim.advance(0.5); });
  const n = await p.evaluate(async () => { const P = sim.player; for (let i = 0; i < 60; i++) { P.x = 2067 - i * 6; P.z = 655 - i * 9; if (sim.garage.current) { sim.garage.current.x = P.x; sim.garage.current.z = P.z; } sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 150)); } return sim.world.chunks.size; });
  await p.waitForTimeout(1500);
  const sum = (l) => { const k = (f) => (l.reduce((a, q) => a + q[f], 0) / 1e6).toFixed(2); return `${l.length} files, ${k('raw')} MB, ${k('gz')} MB with text packed`; };
  console.log(`start button after ${(ready / 1000).toFixed(1)} s on this machine\nuntil then and shortly after: ${sum(got.filter((q) => q.h === 'start'))}\nriding 650 m: ${sum(got.filter((q) => q.h === 'ride'))}; ${n} blocks loaded`);
  console.log('biggest:', got.sort((a, c) => c.gz - a.gz).slice(0, 9).map((q) => `${q.u.split('/').pop()} ${(q.gz / 1000).toFixed(0)} KB`).join(', ')); if (errs.length) console.log('ERRORS', errs.slice(0, 4).join(' | ')); await b.close();
})();
