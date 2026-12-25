// Ruth's booth and the barn at night in a browser: what they cost, a finger on a lamp, eyelids that stay shut on a phone, a mouse, a controller's stick. Rules and talks are in tests/sim/farm.sim.mjs and moo.sim.mjs.
const { open, suite } = require('./lib.cjs'), { devices } = require('playwright');
(async () => {
  const t = suite('farm'), all = [];
  const begin = async (o) => {
    const q = await open({ save: { xp: 100, tutorial: true }, ...o, settings: { viewRadius: 220, ...(o.settings ?? {}) } });
    await q.p.evaluate(async () => {
      const G = sim.game, P = sim.player, ruth = (await import('/src/landmarks/ruth.ts')).games[0], moo = (await import('/src/landmarks/moo.ts')).barns[0], plan = await import('/src/landmarks/moo/plan.ts'); Object.assign(window, { G, P, ruth, moo, plan }); sim.input.lock = () => {};
      window.ready = async (f) => { for (let i = 0; i < 900 && !(f() && G.sites.ready(P.x, P.z)); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 0)); } sim.advance(0.5); };
      window.booth = async () => { await sim.teleport(1339.8, 307.2, 2.55); await ready(() => ruth.booth); tap('KeyE'); sim.advance(4.5); ruth.cow.wait = 1e9; return ruth.phase; };
      window.barn = async () => { const at = (x, z) => { const [X, , Z] = plan.DAIRY.world(x, 0, z); Object.assign(P, { x: X, z: Z, vx: 0, vy: 0, vz: 0 }); P.y = sim.world.floor(X, Z, plan.FLOOR + 0.4).y; sim.advance(0.3); }; const [X, , Z] = plan.DAIRY.world(0, 0, 9.4); await sim.teleport(X, Z, 0); await ready(() => moo.stage); at(0, 9.3); tap('KeyE'); sim.advance(1.6); at(-0.4, 2.7); tap('KeyE'); sim.advance(1); return G.act?.title; };
      window.cost = (ids) => { const R = sim.stage.renderer, roots = ids.map((id) => G.sites.live.get(id).root), one = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; }, a = one(), was = roots.map((q) => q.visible); roots.forEach((q) => { q.visible = false; }); const b = one(); roots.forEach((q, i) => { q.visible = was[i]; }); return [a[0] - b[0], a[1] - b[1], a[0]]; };
      window.took = (id) => { const s = G.sites.live.get(id), f = s.update; const ms = []; s.update = (...a) => { const t0 = performance.now(); f(...a); ms.push(performance.now() - t0); }; for (let i = 0; i < 240; i++) sim.advance(1 / 60, 1 / 60); s.update = f; return ms.sort((a, b) => a - b)[ms.length >> 1]; };
      window.built = async (id) => { const s = G.sites.list.find((q) => q.id === id), f = s.build, ms = []; for (let i = 0; i < 2; i++) { G.sites.drop(id); await ready(() => G.sites.live.has(id)); sim.draw(); } s.build = () => { const t0 = performance.now(), r = f(); ms.push(performance.now() - t0); return r; }; const M = sim.stage.renderer.info.memory; for (let n = 0, g = -1; n < 10 && g !== M.geometries; n++) { g = M.geometries; for (let i = 0; i < 5; i++) { G.sites.drop(id); await ready(() => G.sites.live.has(id)); sim.draw(); } } /* the houses around are still drawn for the first time; what leaks goes on for ever */ ms.length = 0; const m0 = [M.geometries, M.textures]; for (let i = 0; i < 5; i++) { G.sites.drop(id); await ready(() => G.sites.live.has(id)); sim.draw(); } s.build = f; return [ms.sort((a, b) => a - b)[ms.length >> 1], M.geometries - m0[0], M.textures - m0[1]]; };
    });
    return q;
  };
  const touch = () => { const { defaultBrowserType, ...d } = devices['iPhone 14 Pro']; return { ...d, viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }; };
  await Promise.all([(async () => {
    const { b, p, errs } = await begin({ w: 960, h: 540 }), run = (f, a) => p.evaluate(f, a);
    let r = await run(async () => ({ phase: await booth(), cost: cost(['ruth']), ms: took('ruth') })); t.ok(r.phase === 'ours' && r.cost[0] < 45000 && r.cost[1] <= 30, `the booth with hen and cow: ${r.cost[0]} triangles in ${r.cost[1]} calls, shadows included`); t.ok(r.ms < 1, `${r.ms.toFixed(2)} ms a frame`);
    // The mouse is captured: moving it moves the frame, a click sets the lamp, and nobody turns round.
    await run(() => { const y = P.yaw; window.yaw0 = y; for (let i = 0; i < 6; i++) { sim.input.turn(12, 0); sim.advance(1 / 60); } }); await p.mouse.down(); await run(() => sim.advance(1 / 60)); await p.mouse.up(); r = await run(() => [ruth.b, Math.abs(P.yaw - window.yaw0)]); t.ok(r[0][5] === 'O' && r[1] < 1e-6, `the mouse to the right and a click: ${r[0]}`);
    r = await run(async () => { tap('KeyE'); sim.advance(0.5); return built('ruth'); }); t.ok(r[0] < 60 && r[1] <= 1 && r[2] <= 1, `built in ${r[0].toFixed(0)} ms, and nothing is left behind (${r.slice(1)})`);
    all.push(...errs); await b.close();
  })(), (async () => {
    const { b, p, errs } = await begin({ device: touch(), settings: { time: 'night', season: 'winter', weather: 'snow', shadows: false } }), run = (f, a) => p.evaluate(f, a);
    let r = await run(async () => ({ title: await barn(), cost: cost(['moo', 'zoo-barns']), ms: took('moo') })); t.ok(r.title === 'On a bale' && r.cost[0] < 100000 && r.cost[1] <= 40, `barn and guests: ${r.cost[0]} triangles in ${r.cost[1]} calls`); t.ok(r.ms < 1.2, `${r.ms.toFixed(2)} ms a frame`);
    const button = p.locator('button, .btn, .touch *').filter({ hasText: 'Close your eyes' }).last(); await button.dispatchEvent('pointerdown', { pointerType: 'touch', pointerId: 5, isPrimary: true, bubbles: true }); await run(() => sim.advance(1 / 60)); await p.evaluate(() => dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', pointerId: 5 }))); r = await run(() => { sim.input.set('Space', false); sim.advance(4); return [moo.shut, moo.lid, document.querySelector('.lidsay').hidden, document.querySelector('.lidsay').textContent]; }); t.ok(r[0] && r[1] === 1 && !r[2], `one touch, and the eyes stay shut: "${r[3]}"`);
    r = await run(() => { const q = document.querySelector('.lidsay div').getBoundingClientRect(), k = [...document.querySelectorAll('.touch button, .touch .key')].map((e) => e.getBoundingClientRect()).filter((e) => e.width && e.height); return { in: q.left >= 0 && q.right <= innerWidth, over: k.some((e) => e.left < q.right && e.right > q.left && e.top < q.bottom && e.bottom > q.top) }; }); t.ok(r.in && !r.over, 'the words are on the screen and no button lies on them');
    r = await run(async () => { tap('Space'); sim.advance(0.5); const n = moo.stage.now; tap('KeyE'); sim.advance(0.3); return [n, document.querySelector('.lids').hidden, await built('moo')]; }); t.ok(r[0] === 'cards' && r[1] && r[2][0] < 60 && r[2][1] <= 1 && r[2][2] <= 1, `opened: ${r[0]}; built in ${r[2][0].toFixed(0)} ms, nothing left behind (${r[2].slice(1)})`);
    all.push(...errs); await b.close();
  })(), (async () => {
    const { b, p, errs } = await begin({ device: touch(), settings: { shadows: false } }), run = (f, a) => p.evaluate(f, a); await run(() => booth());
    const at = await run(() => { sim.draw(); const v = new (sim.stage.camera.position.constructor)(...ruth.booth.B.world(0.4, 1.39, 0.27)).project(sim.stage.camera); return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]; }); await p.touchscreen.tap(...at); const r = await run(() => { sim.advance(1 / 60); return ruth.b; }); t.ok(r[5] === 'O', `a finger on the lamp at the right: ${r}`);
    const s = await run(() => { sim.advance(3); const a = ruth.cursor; ruth.cursor = 4; sim.input.stick = [-1, 0]; sim.advance(0.1); const c = ruth.cursor; sim.input.stick = [0, 0]; sim.advance(0.1); return [a, c]; }); t.ok(s[1] === 3, 'the stick moves the frame by one lamp');
    all.push(...errs); await b.close();
  })()]);
  t.end(all);
})();
