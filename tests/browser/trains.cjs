// Every L station: arrive from the map, walk in through the gates, up the stairs and to the edge of the platform.
// Platforms fit the trains, and a fall onto the track is not the end.
const { open, suite } = require('./lib.cjs');
const { readFileSync } = require('fs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('trains');
  await p.evaluate(readFileSync(`${__dirname}/trains.page.js`, 'utf8'));

  // Arrive the way the map does it, then walk up.
  const walks = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, W = sim.world, out = [];
    for (const st of T.stations) {
      const r = [...st.tracks.keys()][0], R = g.atlas.trains[r], stop = R.stops.map(([n, d]) => { const i = Math.round(d / R.step) * 3; return { n, x: R.p[i] / 20, z: R.p[i + 2] / 20 }; }).sort((a, b) => Math.hypot(a.x - st.plan.x, a.z - st.plan.z) - Math.hypot(b.x - st.plan.x, b.z - st.plan.z))[0];
      g.goTo(stop.x, stop.z); await settle();
      const [lx, lz] = st.local(P.x, P.z), [dx, dz] = st.plan.door, [sx, sz] = st.plan.stand ?? st.plan.door, look = st.yaw(st.plan.look[0] - lx, st.plan.look[1] - lz), turn = Math.abs(((P.yaw - look + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const res = { id: st.plan.id, away: Math.hypot(lx - sx, lz - sz), turn, ground: P.on.kind, up: [] };
      for (const i of st.plan.plats.keys()) {
        const way = T.crowd.wayUp(st, i);
        // Who lands beside the door walks up from there, by the point of the way that is nearest, and then once more from the door like everybody else.
        if (!i && st.plan.stand) { const far = way.slice(0, 4).map((q) => Math.hypot(q[0] - P.x, q[2] - P.z)), bad = bot(way.slice(far.indexOf(Math.min(...far)))), [x, z] = st.local(P.x, P.z), at = st.on(x, z); res.up.push({ from: 'stand', bad: bad && st.local(bad[2], bad[4]).map((v) => +v.toFixed(1)), on: !!at && st.plan.plats.indexOf(at) === i, off: at ? Math.abs(P.y - st.height(at, x, z)) : 9 }); }
        if (i || st.plan.stand) { const [X, Z] = st.world(dx, dz); P.place(X, Z); }
        const bad = bot(way.slice(1)), [x, z] = st.local(P.x, P.z), at = st.on(x, z);
        res.up.push({ bad: bad && st.local(bad[2], bad[4]).map((v) => +v.toFixed(1)), on: !!at && st.plan.plats.indexOf(at) === i, off: at ? Math.abs(P.y - st.height(at, x, z)) : 9 });
      }
      // Past every bench, shelter and column there is a way along the edge, also while a train stands there.
      res.tight = st.plan.plats.flatMap((pl, i) => [pl.lo, pl.hi].flatMap((r, e) => {
        const bad = [], free = (x, z) => { const [X, Z] = st.world(x, z), h = st.height(pl, x, z), c = W.collision.resolve(X, Z, h, h + 1.8, 0.36, 0.5); return !c.hx && !c.hz; };
        for (let x = pl.from + 1; r !== undefined && x < pl.to - 1; x += 0.2) { const s = st.span(pl, x), k = e ? -1 : 1; let ok = false; for (let d = 0.36; d < Math.min(2.4, s[1] - s[0] - 0.3) && !ok; d += 0.12) ok = free(x, s[e] + k * d); if (!ok) bad.push(+x.toFixed(1)); }
        return bad.length ? [{ id: st.plan.id, i, e, bad }] : [];
      }));
      out.push(res);
    }
    return out;
  });
  const lost = walks.filter((w) => w.away > 1.6 || w.turn > 0.2 || w.ground === 'roof');
  t.ok(walks.length === 14 && !lost.length, `the map puts visitors in front of all ${walks.length} stations, facing them ${JSON.stringify(lost)}`);
  const stuck = walks.flatMap((w) => w.up.map((u, i) => ({ id: w.id, i, ...u })).filter((u) => u.bad || !u.on || u.off > 0.12));
  t.ok(!stuck.length, `all ${walks.reduce((s, w) => s + w.up.filter((u) => !u.from).length, 0)} platforms are reached on foot through doors, gates and stairs ${JSON.stringify(stuck)}`);

  const tight = walks.flatMap((w) => w.tight);
  t.ok(!tight.length, `every platform can be walked from end to end, past benches and shelters and a standing train ${JSON.stringify(tight).slice(0, 400)}`);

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
  const tracks = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, st = T.stations.find((s) => s.plan.id === 'southport'), q = st.plan.plats[0], x = -8, z0 = st.span(q, x)[0], [X, Z] = st.world(x, z0 + 0.8);
    await sim.teleport(...st.world(...st.plan.door)); for (let i = 0; i < 300 && !g.sites.live.has('station:southport:near'); i++) sim.advance(1 / 30, 1 / 30);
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

  t.end(errs);
  await b.close();
})();
