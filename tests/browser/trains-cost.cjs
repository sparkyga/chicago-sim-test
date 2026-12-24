// What the L costs: triangles and draw calls from a platform with a train in, and time when no train is near.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('trains-cost');
  // Budget, seen from the platform with a train in. Shadow passes count.
  const cost = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, R = sim.stage.renderer.info, out = [];
    sim.world.radius = 500;
    for (const id of ['belmont', 'addison-red', 'southport', 'diversey', 'wellington']) {
      const st = T.stations.find((s) => s.plan.id === id), q = st.plan.plats[0], r = q.lo ?? q.hi, l = T.lines[r], h = l.halts.findIndex((k) => k.id === id);
      await sim.teleport(...st.world(...st.plan.door)); for (let i = 0; i < 300 && !g.sites.live.has(`station:${id}:near`); i++) sim.advance(1 / 30, 1 / 30);
      T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 6;
      const x = (q.from + q.to) / 2 + 18, e = st.span(q, x), z = q.lo !== undefined ? e[0] + 1.3 : e[1] - 1.3;
      [P.x, P.z] = st.world(x, z); P.y = st.height(q, x, z) + 0.02; P.vy = 0; P.pitch = 0; sim.advance(0.4, 1 / 30);
      const mine = () => [T.fleet.root, T.crowd.people.root, ...[...g.sites.live].filter(([k]) => k.startsWith('station')).map(([, v]) => v.root)].filter(Boolean);
      const count = () => { R.autoReset = false; R.reset(); sim.stage.render(0, 8); const v = [R.render.calls, R.render.triangles]; R.autoReset = true; return v; };
      let calls = 0, tris = 0;
      for (const a of [0, 1.57, 3.14, 4.71]) {
        P.yaw = st.yaw(1, 0) + a; sim.advance(1 / 30, 1 / 30); sim.advance(1 / 30, 1 / 30);
        const on = count(), M = mine(), v = M.map((o) => o.visible); M.forEach((o) => (o.visible = false)); const off = count(); M.forEach((o, i) => (o.visible = v[i]));
        calls = Math.max(calls, on[0] - off[0]); tris = Math.max(tris, on[1] - off[1]);
      }
      out.push({ id, calls, tris, near: T.fleet.near.n });
    }
    // Time spent on trains nobody can see.
    await sim.teleport(1200, -1500); sim.advance(0.1, 1 / 30);
    const t0 = performance.now(); for (let i = 0; i < 300; i++) { T.fleet.clock += 1 / 60; T.crowd.begin(); T.fleet.update(1 / 60); T.crowd.end(1 / 60); T.ride.update(1 / 60); T.guard.update(1 / 60, false); T.presence.update(1 / 60, null); }
    return { out, idle: (performance.now() - t0) / 300, list: T.fleet.list.length };
  });
  t.ok(cost.out.every((c) => c.tris < 90000 && c.calls <= 25), `on the platform with a train in: ${cost.out.map((c) => `${c.id} ${(c.tris / 1000).toFixed(0)}k triangles, ${c.calls} draw calls`).join('; ')}`);
  t.ok(cost.idle < 0.6, `out of sight the trains take ${cost.idle.toFixed(3)} ms per frame`);
  t.end(errs);
  await b.close();
})();
