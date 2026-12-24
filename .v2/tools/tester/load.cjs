// How much is downloaded and how long it takes, for a built site: until one can start, after a jump, and riding 650 m along the lake. URL picks the version, served by count.mjs; run it alone on the machine.
//   URL=http://localhost:5202/ node .v2/tools/tester/load.cjs [phone]
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright');
(async () => {
  const phone = process.argv[2] === 'phone', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 480, height: 270 } }), p = await ctx.newPage(); p.setDefaultTimeout(100000);
  await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
  await p.addInitScript((ph) => { localStorage.setItem('chicago-sim.settings', JSON.stringify({ time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: ph ? 320 : 560, renderScale: 0.5 })); localStorage.setItem('chicago-sim.save', JSON.stringify({ v: 1, tutorial: true })); }, phone);
  const tell = async (what, t) => { const [n, sum, l] = await (await fetch(`${process.env.URL}__count`)).json(); console.log(`${what}: ${(t / 1000).toFixed(1)} s, ${n} files, ${(sum / 1e6).toFixed(2)} MB; most: ${l.map(([k, v]) => `${k} ${(v / 1e6).toFixed(2)}`).join(', ')}`); };
  await (await fetch(`${process.env.URL}__count`)).json();
  let t = Date.now(); await p.goto(process.env.URL); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled); await tell('until one can start', Date.now() - t);
  await p.evaluate(() => { sim.paused = true; sim.play(); sim.game.tutorial.stop(false); }); await p.waitForTimeout(3000); await tell('the first seconds', 3000);
  for (const [name, x, z] of [['Clark and Addison', -459, -3018], ['zoo farm', 1358, 270], ['Old Town', 1253, 936]]) {
    const r = await p.evaluate(async ([x, z]) => { const t0 = performance.now(), wait = () => new Promise((q) => setTimeout(q, 0)); await sim.teleport(x, z, 0); const near = performance.now() - t0; while (performance.now() - t0 < 40000 && !sim.world.isReady(x, z, 300)) { sim.advance(1 / 60); await wait(); } return [near, performance.now() - t0]; }, [x, z]);
    await tell(`jump to ${name}, on one's feet after ${(r[0] / 1000).toFixed(1)} s, 300 m around stand after`, r[1]);
  }
  await b.close();
})();
