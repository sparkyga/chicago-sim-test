// What a frame costs at busy places: draw calls, triangles, time of the game step, garbage. URL picks the version.
//   URL=http://localhost:5173/ node budget.cjs out.json [phone]   ONLY=beach,Clark picks places
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright'), fs = require('fs');
const PLACES = [['beach start', 2067, 655, -2.95], ['Wrigley plaza', -530, -3085, -1.2], ['Wrigley field', -477, -3104, 0.6], ['Clark and Addison', -459, -3018, 0.3], ['Belmont and Clark', -51, -2226, 0.9], ['Milwaukee/Damen', -2288, 1048, 0.8], ['zoo seal pool', 1294, -167, 0.6], ['zoo farm', 1358, 270, 2.5], ['Wieners Circle', 516, -1131, 2.4], ['Music Box', -1118, -3309, 1.6], ['Belmont L', -276, -2192, 0.2], ['Oak Street Beach', 2160, 1880, 2.6], ['Conservatory', 1180, -60, 1.5], ['North Pond', 1165, -560, -1.2], ['mini golf', 1246, -1537, 1.2], ['side street', -1880, -640, 0]];
(async () => {
  const out = process.argv[2], phone = process.argv[3] === 'phone', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext({ viewport: { width: 640, height: 360 } }), p = await ctx.newPage(); p.setDefaultTimeout(120000);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
  await p.addInitScript(([ph]) => { localStorage.setItem('chicago-sim.settings', JSON.stringify({ time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: ph ? 320 : 560, shadows: true, renderScale: 1, life: 1 })); localStorage.setItem('chicago-sim.save', JSON.stringify({ v: 1, tutorial: true })); }, [phone]);
  await p.goto(process.env.URL); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled);
  const rows = await p.evaluate(async (places) => {
    sim.paused = true; sim.play(); sim.game.tutorial.stop(false); const R = sim.stage.renderer, info = R.info, res = [];
    for (const [n, x, z, yaw] of places) {
      const T0 = performance.now(); await sim.teleport(x, z, yaw); const T1 = performance.now(); for (let i = 0; i < 60 && sim.game.street && !sim.game.street.ready; i++) await new Promise((r) => setTimeout(r, 200));
      sim.advance(4, 1 / 30); for (let i = 0; i < 3; i++) sim.draw();
      let calls = 0, tris = 0; const was = info.autoReset; info.autoReset = false; info.reset(); sim.stage.render(1 / 60, sim.stage.camera.position.y - sim.world.surface(sim.player.x, sim.player.z).y); calls = info.render.calls; tris = info.render.triangles; info.autoReset = was;
      const gl = R.getContext(), px = new Uint8Array(4); sim.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const d0 = performance.now(); for (let i = 0; i < 4; i++) { sim.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } const draw = (performance.now() - d0) / 4;
      const steps = 240, t0 = performance.now(); gc(); const h0 = performance.memory.usedJSHeapSize; const a = performance.now(); for (let i = 0; i < steps; i++) sim.advance(1 / 60); const ms = (performance.now() - a) / steps, h1 = performance.memory.usedJSHeapSize;
      res.push({ n, calls, tris: Math.round(tris / 1000), ms: +ms.toFixed(2), draw: +draw.toFixed(0), land: +((T1 - T0) / 1000).toFixed(1), kb: +((h1 - h0) / steps / 1024).toFixed(1), people: sim.game.street?.walkers?.all?.length ?? 0 }); void t0;
    }
    gc(); return { rows: res, heap: +(performance.memory.usedJSHeapSize / 1e6).toFixed(0), geos: info.memory.geometries, tex: info.memory.textures, progs: info.programs.length };
  }, process.env.ONLY ? PLACES.filter((q) => process.env.ONLY.split(',').some((k) => q[0].startsWith(k))) : PLACES);
  fs.writeFileSync(out, JSON.stringify(rows, null, 1)); console.log(rows.rows.map((r) => `${r.n.padEnd(18)} ${String(r.calls).padStart(4)} calls ${String(r.tris).padStart(5)}k tris ${String(r.ms).padStart(6)} ms ${String(r.draw).padStart(5)} ms drawn, ${r.people} people, landed in ${r.land} s ${String(r.kb).padStart(7)} KB/frame`).join('\n')); console.log(`heap ${rows.heap} MB, ${rows.geos} geometries, ${rows.tex} textures, ${rows.progs} programs${errs.length ? `, ERRORS ${errs.slice(0, 5).join(' | ')}` : ''}`);
  await b.close();
})();
