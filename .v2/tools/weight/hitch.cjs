// Which single pieces of work take long: a minute on foot, on a bicycle, in the air and by train, frame by frame, without painting. Times are of this machine: a phone takes three to five times as long.
//   URL=… node .v2/tools/weight/hitch.cjs [walk ride fly train] [SECS=60] [OVER=8]
const { open } = require('../../../tests/browser/lib.cjs'), parts = process.argv.slice(2), SECS = +(process.env.SECS ?? 60), OVER = +(process.env.OVER ?? 8);
(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320, shadows: true }, save: { tutorial: true, xp: 1e5 }, before: require('./noop.cjs') });
  await p.evaluate(() => {
    const g = sim.game, W = sim.world, T = (window.T = new Map()); let deep = [];
    const wrap = (o, k, name) => { const f = o[k]; if (typeof f !== 'function') return; o[k] = function (...a) { const t = performance.now(), mine = { in: 0 }; deep.push(mine); try { return f.apply(this, a); } finally { deep.pop(); const d = performance.now() - t, own = d - mine.in; if (deep.length) deep.at(-1).in += d; const n = typeof name === 'function' ? name(...a) : name; let q = T.get(n); if (!q) T.set(n, (q = [])); q.push(own); } }; };
    for (const s of g.sites.list) wrap(s, 'build', 'build ' + s.id); wrap(W, 'attach', 'block'); wrap(W, 'enrich', 'block: yards'); wrap(W, 'detach', 'block away'); wrap(W, 'request', 'block asked'); wrap(W, 'see', 'world.see'); wrap(W, 'update', 'world.update');
    for (const k of ['ground', 'tall', 'patch', 'see', 'drop']) wrap(W.beyond, k, 'beyond.' + k); wrap(W, 'farHouses', 'far houses'); wrap(W, 'farTreeMesh', 'far trees');
    for (const k of ['grove', 'yards', 'sprigs']) for (const m of ['add', 'update', 'remove']) if (W.green[k]?.[m]) wrap(W.green[k], m, `${k}.${m}`); wrap(W.collision, 'add', 'collision.add'); wrap(W.collision, 'remove', 'collision.remove');
    g.each.forEach((f, i) => { const n = `each ${i} ${String(f).replace(/\s+/g, ' ').slice(0, 110)}`, o = { f }; wrap(o, 'f', n); g.each[i] = o.f; });
    sim.stage.before.forEach((f, i) => { const o = { f }; wrap(o, 'f', `before ${i} ${String(f).slice(0, 60)}`); sim.stage.before[i] = o.f; });
    for (const k of Object.keys(g)) if (g[k] && typeof g[k] === 'object' && typeof g[k].update === 'function' && g[k] !== sim.player) wrap(g[k], 'update', `game.${k}`); wrap(sim.player, 'update', 'player'); const F = g.finder, R = F?.router; if (R) { wrap(R, 'work', 'router.work'); if (R.scout) wrap(R.scout, 'work', 'scout.work'); }
    wrap(sim.stage.renderer, 'render', 'three.render'); for (const s of g.trains.stations) wrap(s, 'work', 'station ahead ' + s.plan.id); if (sim.atlas) wrap(sim.atlas, 'update', 'atlas'); wrap(sim.hud, 'update', 'hud');
    window.go = async (secs, step) => { const M = []; for (let i = 0; i < secs * 60; i++) { step?.(i / 60); const t = performance.now(); sim.advance(1 / 60); sim.draw(); M.push(performance.now() - t); await new Promise((r) => setTimeout(r, 1)); } M.sort((a, b) => a - b); return { mid: M[M.length >> 1], p99: M[(M.length * 0.99) | 0], most: M.at(-1), over33: M.filter((v) => v > 33).length }; };
  });
  for (const k of parts.length ? parts : ['walk', 'ride', 'fly', 'train']) {
    const r = await p.evaluate(async ([k, secs]) => {
      const g = sim.game, P = sim.player; for (const q of ['KeyW', 'ShiftLeft', 'Space']) sim.input.set(q, false); g.leaveAct(); sim.garage.retire?.(true); await sim.teleport(-459, -3018, k === 'train' ? 0 : 0.6); await go(2); let did = '';
      if (k === 'ride' || k === 'fly') { sim.garage.summon(k === 'ride' ? 'bike' : 'jetpack'); did = `${sim.garage.def?.id}`; }
      if (k === 'train') { const T = g.trains; did = Object.getOwnPropertyNames(Object.getPrototypeOf(T.ride)).join(); const l = T.lines[2], st = T.stations.find((s) => s.plan.id === 'addison-red'); const pl = st.platOf(l.route.id ?? 2), [x, z] = st.world(0, 0); await sim.teleport(x, z, 0); }
      T.clear(); if (k === 'fly') sim.input.set('Space', true); if (k !== 'train') { sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true); }
      let bx = P.x, bz = P.z, far = 0; const x0 = P.x, z0 = P.z;
      const r = await go(secs, (t) => { if (k === 'fly') sim.input.set('Space', P.y < 90); if (Math.abs(t % 1.5) < 0.01) { if (Math.hypot(P.x - bx, P.z - bz) < 2 && k !== 'train') P.yaw += 1.3; bx = P.x; bz = P.z; } });
      return { did, r, way: Math.round(Math.hypot(P.x - x0, P.z - z0)), T: [...T].map(([n, a]) => [n, Math.max(...a), a.length, a.reduce((s, v) => s + v, 0)]) };
    }, [k, SECS]);
    console.log(`\n${k} ${r.did.slice(0, 60)}, ${r.way} m: a frame ${r.r.mid.toFixed(1)} ms in the middle, ${r.r.p99.toFixed(0)} at 99 %, ${r.r.most.toFixed(0)} at most, ${r.r.over33} over 33`);
    for (const [n, m, c, s] of r.T.filter((e) => e[1] > OVER).sort((a, b) => b[1] - a[1]).slice(0, 18)) console.log(`  ${m.toFixed(0)} ms at most, ${(s / c).toFixed(2)} mean, ${c} times  ${n}`);
  }
  if (errs.length) console.log(errs.slice(0, 2).join('\n').slice(0, 500)); await b.close();
})();
