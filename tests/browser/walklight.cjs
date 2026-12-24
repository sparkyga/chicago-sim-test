// "Walk" in a browser: what the flat ones cost, that he is really on the wall and in the beam, that nothing is left behind, and that a phone gets its light. The story is played in tests/sim/walk.sim.mjs.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');

(async () => {
  const t = suite('walklight');
  const begin = async (at, stage, o = {}) => {
    const q = await open({ w: 800, h: 450, settings: { time: 'night', viewRadius: 320 }, save: { tutorial: true, counts: stage ? { 'walk:at': stage } : {} }, ...o });
    await q.p.evaluate(async ([x, z]) => {
      const { tales } = await import('/src/landmarks/walk.ts'), { follow } = await import('/tests/sim/walkbot.mjs'), G = sim.game, T = tales[0]; sim.store.data.camera.foot = 'first'; await sim.teleport(x, z, 0, 0);
      const us = { player: G.player, garage: G.garage, world: sim.world, quests: G.quests, frame: (dt) => sim.advance(dt, dt) };
      Object.assign(window, { G, T, bot: (now, more = 0, o = {}) => { const r = follow(us, T, { until: () => T.now === now, ...o }); if (more) follow(us, T, { most: more, ...o }); return r.time; } });
      /** Triangles and calls of what this quest adds to the picture. */
      window.cost = () => { const R = sim.stage.renderer.info.render, own = [T.root, ...['walk-street', 'walk-doors'].map((id) => G.sites.live.get(id)?.root).filter(Boolean)], was = own.map((e) => e.visible); sim.draw(); const a = [R.triangles, R.calls]; for (const e of own) e.visible = false; sim.draw(); const b = [R.triangles, R.calls]; own.forEach((e, i) => { e.visible = was[i]; }); return [a[0] - b[0], a[1] - b[1]]; };
      /** The brightest and the reddest pixel near a place of his picture. */
      window.pixel = (A, s, v) => { sim.draw(); const c = sim.stage.camera, o = [0, 0, 0]; A.at.put(s, 0, v, o); const p = c.position.clone().set(...o).project(c), gl = sim.stage.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, n = 9, b = new Uint8Array(n * n * 4); gl.readPixels(Math.round((p.x / 2 + 0.5) * W) - 4, Math.round((p.y / 2 + 0.5) * H) - 4, n, n, gl.RGBA, gl.UNSIGNED_BYTE, b); let best = [0, 0, 0]; for (let i = 0; i < b.length; i += 4) if (b[i] + b[i + 1] + b[i + 2] > best[0] + best[1] + best[2]) best = [b[i], b[i + 1], b[i + 2]]; return best; };
    }, at);
    const { errs } = q, real = () => errs.filter((e) => !/ways\.bin net::ERR_ABORTED/.test(e)); // the survey of ways is let go when one jumps away
    return { ...q, get errs() { return real(); } };
  };
  const wall = async () => {
    const q = await begin([-1157, -3003], 0), { b, p } = q, run = (f, a) => p.evaluate(f, a);
    let r = await run(() => { bot('walks', 4); return { px: pixel(T.M, T.man.S, T.man.y + 1.0), c: cost() }; });
    t.ok(Math.min(...r.px) > 215, `he is white on the wall (${r.px})`); t.ok(r.c[0] < 20000 && r.c[1] <= 12, `on the first wall ${r.c[0]} triangles in ${r.c[1]} calls`);
    r = await run(() => { bot('in the light', 3); return { px: pixel(T.M, T.man.S, 1.0), c: cost() }; });
    t.ok(Math.min(...r.px) > 200, `and on the ground in the beam (${r.px})`);
    r = await run(() => { const s = G.sites, ms = ['walk-street'].map((id) => { const e = s.list.find((q) => q.id === id); const l = []; for (let i = 0; i < 5; i++) { const t0 = performance.now(), n = e.build(); l.push(performance.now() - t0); n.root?.traverse((m) => m.geometry?.dispose()); } return l.sort((a, b) => a - b)[2]; }); return ms; });
    t.ok(r[0] < 25, `sign, square, bar and daisies are built in ${r[0].toFixed(0)} ms`);
    r = await run(async () => { const R = sim.stage.renderer.info.memory, m = () => [R.geometries, R.textures]; T.reset(); sim.draw(); const a = m(); await sim.teleport(-1153, -2800, 0, 0); for (let i = 0; i < 3; i++) { sim.advance(0.5); sim.draw(); } return { gone: !T.root.parent, a }; });
    t.ok(r.gone, 'a hundred metres away nothing of him is in the scene');
    t.ok(q.errs.length === 0, `no console errors so far${q.errs.join('\n')}`); await b.close();
  };
  const bar = async () => {
    const q = await begin([-1156, -3100], 2), { b, p } = q, run = (f, a) => p.evaluate(f, a);
    let r = await run(() => { bot('chase', 6); const c = cost(); bot('letter', 6); return { c, d: cost(), a: pixel(T.M, T.man.S, T.man.y + 0.98), h: pixel(T.H, T.hand.S, 1.6) }; });
    t.ok(Math.max(r.c[0], r.d[0]) < 20000 && Math.max(r.c[1], r.d[1]) <= 12, `with the hand behind him ${r.c}, while it reads ${r.d} triangles and calls`);
    t.ok(r.a[0] > 180 && r.a[2] < 140 && r.h[0] > 200 && r.h[2] < 90, `he blushes like the other letters (${r.a}), the hand is orange (${r.h})`); t.ok(q.errs.length === 0, `no console errors so far${q.errs.join('\n')}`); await b.close();
  };
  const lobby = async () => {
    const q = await begin([-1158.5, -3292], 5), { b, p } = q, run = (f, a) => p.evaluate(f, a);
    const r = await run(() => { bot('doors', 5); const c = cost(); bot('two', 1); const d = cost(); bot('row', 3); return { c, d, white: T.ROW.flat.root.visible }; });
    t.ok(Math.max(r.c[0], r.d[0]) < 20000 && Math.max(r.c[1], r.d[1]) <= 12, `in the lobby ${r.c}, then ${r.d} triangles and calls`); t.ok(r.white, 'and then two heads sit among the seats'); t.ok(q.errs.length === 0, `no console errors so far${q.errs.join('\n')}`); await b.close();
  };
  const phone = (name, d) => async () => {
    const q = await begin([-1157, -3003], 0, { device: d }), { b, p } = q, run = (f, a) => p.evaluate(f, a);
    const r = await run(async () => { bot('edge', 4, { lamp: () => false }); sim.hud.tick(0.02); sim.draw(); const e = [...document.querySelectorAll('.hud *')].filter((q) => q.textContent.trim() === 'Light' && q.offsetParent).at(-1), k = e?.getBoundingClientRect(), before = G.garage.lit; if (e) { const c = document.elementFromPoint(k.x + k.width / 2, k.y + k.height / 2); for (const n of ['pointerdown', 'pointerup', 'click']) c.dispatchEvent(new PointerEvent(n, { bubbles: true, pointerId: 5, pointerType: 'touch', clientX: k.x + 5, clientY: k.y + 5 })); } sim.advance(0.1); return { label: !!e, before, after: G.garage.lit, k: k && [k.width, k.height] }; });
    t.ok(r.label && !r.before && r.after, `phone ${name}: a finger on "Light" gives him light (${JSON.stringify(r)})`); t.ok(q.errs.length === 0, `no console errors${q.errs.join('\n')}`); await b.close();
  };
  // Two pages at a time: each draws in software and takes a core or more.
  const todo = [wall, bar, lobby, phone('upright', devices['iPhone 13']), phone('sideways', devices['iPhone 13 landscape'])], one = async () => { for (let f = todo.shift(); f; f = todo.shift()) await f(); };
  await Promise.all([one(), one()]);
  t.end([]);
})();
