// Every L station: arrive from the map, walk in through the gates, up the stairs and to the edge of the platform.
// Platforms fit the trains, a fall onto the track is not the end, and the whole thing stays inside its budget.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('trains');
  await p.evaluate(() => {
    const g = sim.game, T = g.trains, P = sim.player, W = sim.world;
    W.radius = 230;
    window.settle = async () => { for (let i = 0; i < 4000 && !g.settled; i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 4)); } sim.advance(0.3, 1 / 30); };
    /** Walk through points like someone holding W and steering. Gives the place where it got stuck, or null. */
    window.bot = (pts, near = 0.45) => {
      sim.input.set('KeyW', true);
      let bad = null;
      for (const [x, , z] of pts) {
        let best = 1e9, still = 0;
        for (let n = 0; n < 1500; n++) {
          const d = Math.hypot(x - P.x, z - P.z);
          if (d < near) break;
          if (d < best - 0.05) { best = d; still = 0; } else if (++still > 60) { bad = [x, z, P.x, P.y, P.z]; break; }
          P.yaw = Math.atan2(P.x - x, P.z - z); sim.advance(1 / 30, 1 / 30);
        }
        if (bad) break;
      }
      sim.input.set('KeyW', false); sim.advance(0.3, 1 / 30);
      return bad;
    };
  });

  // Arrive the way the map does it, then walk up.
  const walks = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, W = sim.world, out = [];
    for (const st of T.stations) {
      const r = [...st.tracks.keys()][0], R = g.atlas.trains[r], stop = R.stops.map(([n, d]) => { const i = Math.round(d / R.step) * 3; return { n, x: R.p[i] / 20, z: R.p[i + 2] / 20 }; }).sort((a, b) => Math.hypot(a.x - st.plan.x, a.z - st.plan.z) - Math.hypot(b.x - st.plan.x, b.z - st.plan.z))[0];
      g.goTo(stop.x, stop.z); await settle();
      const [lx, lz] = st.local(P.x, P.z), [dx, dz] = st.plan.door, look = st.yaw(st.plan.look[0] - lx, st.plan.look[1] - lz), turn = Math.abs(((P.yaw - look + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const res = { id: st.plan.id, away: Math.hypot(lx - dx, lz - dz), turn, ground: P.on.kind, up: [] };
      for (const i of st.plan.plats.keys()) {
        if (i) { const [X, Z] = st.world(dx, dz); P.place(X, Z); }
        const way = T.crowd.wayUp(st, i), bad = bot(way.slice(1)), [x, z] = st.local(P.x, P.z), at = st.on(x, z);
        res.up.push({ bad: bad && st.local(bad[2], bad[4]).map((v) => +v.toFixed(1)), on: !!at && st.plan.plats.indexOf(at) === i, off: at ? Math.abs(P.y - st.height(at, x, z)) : 9 });
      }
      out.push(res);
    }
    return out;
  });
  const lost = walks.filter((w) => w.away > 1.6 || w.turn > 0.2 || w.ground === 'roof');
  t.ok(walks.length === 14 && !lost.length, `the map puts visitors in front of all ${walks.length} stations, facing them ${JSON.stringify(lost)}`);
  const stuck = walks.flatMap((w) => w.up.map((u, i) => ({ id: w.id, i, ...u })).filter((u) => u.bad || !u.on || u.off > 0.12));
  t.ok(!stuck.length, `all ${walks.reduce((s, w) => s + w.up.length, 0)} platforms are reached on foot through doors, gates and stairs ${JSON.stringify(stuck)}`);

  // Trains against platforms, worked out from where the cars and the platform edges are.
  const fit = await p.evaluate(() => {
    const T = sim.game.trains, F = T.fleet.constructor, q = {}, out = { gap: [9, -9], step: [9, -9], wrong: [], doors: 0 };
    for (const l of T.lines) for (const [h, H] of l.halts.entries()) {
      const st = T.stations.find((s) => s.plan.id === H.id), cars = /Brown/.test(l.route.line) ? 6 : 8, side = T.fleet.sideAt(l, h), pl = st.plan.plats[st.platOf(l.index)];
      for (let i = 0; i < cars; i++) {
        l.car(F.carAt({ s: H.s, cars }, i), q);
        for (const d of [3.55, -3.55]) for (const e of [-0.6, 0.6]) {
          const x = d + e, z = 1.45 * side, X = q.x + x * Math.cos(q.a) + z * Math.sin(q.a), Z = q.z - x * Math.sin(q.a) + z * Math.cos(q.a), [lx, lz] = st.local(X, Z), sp = st.span(pl, lx), gap = pl.lo === l.index ? sp[0] - lz : lz - sp[1], step = q.y + 1.1 + Math.sin(q.p) * x - st.height(pl, lx, pl.lo === l.index ? sp[0] : sp[1]);
          out.doors += 0.5;
          if (lx < pl.from + 0.2 || lx > pl.to - 0.2) out.wrong.push(`${H.id} ${l.route.to} car ${i} is off the platform`);
          out.gap = [Math.min(out.gap[0], gap), Math.max(out.gap[1], gap)]; out.step = [Math.min(out.step[0], step), Math.max(out.step[1], step)];
        }
      }
    }
    return out;
  });
  t.ok(!fit.wrong.length && fit.gap[0] > 0 && fit.gap[1] < 0.15, `${fit.doors} doors open onto a platform, gap ${fit.gap.map((v) => (v * 100).toFixed(0)).join(' to ')} cm ${JSON.stringify(fit.wrong.slice(0, 4))}`);
  t.ok(Math.max(...fit.step.map(Math.abs)) < 0.05, `floors level with platforms: ${fit.step.map((v) => (v * 100).toFixed(1)).join(' to ')} cm`);

  // Step off the edge, then climb back.
  const fall = await p.evaluate(() => {
    const g = sim.game, T = g.trains, P = sim.player, out = [];
    for (const id of ['western', 'damen']) {
      const st = T.stations.find((s) => s.plan.id === id), i = 0, q = st.plan.plats[i], x = -8, z0 = st.span(q, x)[0], [X, Z] = st.world(x, z0 + 0.8);
      if (Math.hypot(P.x - X, P.z - Z) > 700) continue;
      out.push([st, X, Z, x, z0, q]);
    }
    return out.length;
  });
  const tracks = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, st = T.stations.find((s) => s.plan.id === 'southport'), q = st.plan.plats[0], x = -8, z0 = st.span(q, x)[0], [X, Z] = st.world(x, z0 + 0.8);
    await sim.teleport(...st.world(...st.plan.door)); sim.advance(0.5, 1 / 30);
    const l = T.lines[q.lo], h = l.halts.findIndex((k) => k.id === 'southport');
    T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].to + 25; // the train has just gone
    P.x = X; P.z = Z; P.y = st.height(q, x, z0 + 0.8) + 0.05; P.vy = 0; P.yaw = st.yaw(0, -1);
    hold(['KeyW'], 0.7);
    sim.advance(0.6, 1 / 30);
    const down = P.y - l.at(l.nearest(P.x, P.z).s, { x: 0, y: 0, z: 0 }).y, offer = g.prompts.current?.label;
    tap('KeyE'); sim.advance(0.3, 1 / 30);
    const on = st.on(...st.local(P.x, P.z));
    return { down, offer, back: !!on && Math.abs(P.y - st.height(on, ...st.local(P.x, P.z))) < 0.05 };
  });
  t.ok(Math.abs(tracks.down + 0.15) < 0.15 && /Climb/.test(tracks.offer) && tracks.back, `walked off the edge onto the ties, and climbed back up ${JSON.stringify(tracks)}`);

  // Budget, seen from the platform with a train in. Shadow passes count.
  const cost = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, R = sim.stage.renderer.info, out = [];
    sim.world.radius = 500;
    for (const id of ['belmont', 'addison-red', 'southport']) {
      const st = T.stations.find((s) => s.plan.id === id), q = st.plan.plats[0], r = q.lo ?? q.hi, l = T.lines[r], h = l.halts.findIndex((k) => k.id === id);
      await sim.teleport(...st.world(...st.plan.door));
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
    await sim.teleport(1200, -1500); T.fleet.update(0);
    const t0 = performance.now(); for (let i = 0; i < 300; i++) { T.fleet.clock += 1 / 60; T.crowd.begin(); T.fleet.update(1 / 60); T.crowd.end(1 / 60); T.ride.update(1 / 60); T.guard.update(1 / 60, false); T.presence.update(1 / 60, null); }
    return { out, idle: (performance.now() - t0) / 300, list: T.fleet.list.length };
  });
  t.ok(cost.out.every((c) => c.tris < 90000 && c.calls <= 25), `on the platform with a train in: ${cost.out.map((c) => `${c.id} ${(c.tris / 1000).toFixed(0)}k triangles, ${c.calls} draw calls`).join('; ')}`);
  t.ok(cost.idle < 0.6, `out of sight the trains take ${cost.idle.toFixed(3)} ms per frame`);
  t.end(errs);
  await b.close();
})();
