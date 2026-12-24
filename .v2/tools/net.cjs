const { chromium } = require(process.cwd() + '/node_modules/playwright');
const url = process.env.URL, mode = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: 900, height: 520 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 140)); });
  await ctx.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  await ctx.addInitScript(() => { if (!localStorage.getItem('chicago-sim.settings')) localStorage.setItem('chicago-sim.settings', JSON.stringify({ time: 'noon', weather: 'clear', season: 'summer', auto: false, life: 0, viewRadius: 320, shadows: false, renderScale: 0.6 })); });
  const n = {}, hit = (k) => (n[k] = (n[k] ?? 0) + 1), st = () => p.evaluate(() => ({ go: document.querySelector('.go')?.textContent, dis: document.querySelector('.go')?.disabled, lead: document.querySelector('.card p').textContent, btns: [...document.querySelectorAll('.card button')].filter((e) => !e.hidden).map((e) => e.textContent) }));
  const ready = (ms = 40000) => p.waitForFunction(() => { const g = document.querySelector('.go'); return g && (!g.disabled || g.textContent === 'Could not load'); }, null, { timeout: ms }).then(() => 1, () => 0);
  if (mode === 'flaky') await ctx.route('**/data/**', (r) => (hit(r.request().url()) === 1 ? r.abort() : r.continue()));
  if (mode === 'far') await ctx.route('**/data/far/3_2.bin', (r) => r.fulfill({ status: 404, body: 'x' }));
  if (mode === 'dead') await ctx.route('**/data/overview.bin', (r) => r.abort());
  await p.goto(url); const ok = await ready();
  console.log(mode, ok, JSON.stringify(await st()), Object.keys(n).length, errs.slice(0, 3));
  if (mode === 'chunk') {
    await p.click('.go'); await ctx.route('**/data/c/**', (r) => r.abort());
    await p.evaluate(() => { sim.game.tutorial.stop(false); sim.game.goTo(-1200, -1500); }); await p.waitForTimeout(9000);
    const q = () => p.evaluate(() => ({ note: [...document.querySelectorAll('.mid .note')].filter((e) => !e.hidden).map((e) => e.textContent), settled: sim.game.settled, errs: sim.world.stats.errors, menu: sim.menu.isOpen }));
    console.log('gone', JSON.stringify(await q()));
    await ctx.setOffline(true); await p.waitForTimeout(500); console.log('offline', JSON.stringify(await q()));
    await p.keyboard.press('m'); await p.waitForTimeout(300); console.log('map', JSON.stringify(await q())); await p.screenshot({ path: '/tmp/v2out/scratch/net.png' }); await p.keyboard.press('m');
    await ctx.setOffline(false); await ctx.unroute('**/data/c/**'); await p.waitForFunction(() => sim.game.settled, null, { timeout: 20000 }).catch(() => {}); console.log('back', JSON.stringify(await q()));
  }
  await b.close();
})();
