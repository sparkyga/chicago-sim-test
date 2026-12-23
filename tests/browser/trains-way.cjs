// Trains and everybody else: no two trains in one place at any time, and nobody comes to harm on the tracks or beside them.
// (What stands in their way is checked by trains-clear.)
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true, xp: 5000 } });
  const t = suite('trains-way');

  // The timetable repeats, so one round of it covers every meeting there can be.
  const meet = await p.evaluate(() => {
    const T = sim.game.trains, H = T.HEADWAY, HW = 1.4, HL = 7.3, out = { gap: 9, at: null, cars: 0 };
    const cars = (l, clock) => { const r = [], n = /Brown/.test(l.route.line) ? 6 : 8, t0 = clock - l.phase; for (let k = Math.ceil((t0 - l.total) / H); k <= Math.floor(t0 / H); k++) { const s = l.pos(t0 - k * H); for (let i = 0; i < n; i++) { const u = s + ((n - 1) / 2 - i) * 14.95; if (u < l.from || u > l.till) continue; const q = l.car(u, {}); r.push({ ...q, c: Math.cos(q.a), n: Math.sin(q.a), far: Math.abs(sim.world.clampToPlay(q.x, q.z)[0] - q.x) + Math.abs(sim.world.clampToPlay(q.x, q.z)[1] - q.z) > 250 }); } } return r; };
    const span = (q, ux, uz) => { const c = q.x * ux + q.z * uz, e = HL * Math.abs(q.c * ux - q.n * uz) + HW * Math.abs(q.n * ux + q.c * uz); return [c - e, c + e]; };
    const gap = (a, d) => { let g = -1e9; for (const q of [a, d]) for (const [ux, uz] of [[q.c, -q.n], [q.n, q.c]]) { const [a0, a1] = span(a, ux, uz), [b0, b1] = span(d, ux, uz); g = Math.max(g, b0 - a1, a0 - b1); } return g; };
    for (let s = 0; s < H; s += 1) {
      const all = T.lines.map((l) => cars(l, 9000 + s)); out.cars = Math.max(out.cars, all.reduce((n, r) => n + r.length, 0));
      for (const [i, j] of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [4, 5]]) for (const a of all[i]) if (!a.far) for (const d of all[j]) if (Math.abs(a.x - d.x) < 16 && Math.abs(a.z - d.z) < 16 && Math.abs(a.y - d.y) < 4) { const g = gap(a, d); if (g < out.gap) { out.gap = g; out.at = [i, j, s, Math.round(a.x), Math.round(a.z)]; } }
    }
    return out;
  });
  t.ok(meet.gap > 0.15, `trains never touch: closest ${(meet.gap * 100).toFixed(0)} cm between lines ${meet.at.slice(0, 2)} at (${meet.at.slice(3)}), up to ${meet.cars} cars out at once`);

  // On the tracks: the train brakes, sounds its horn, waits, then moves whoever is still there out of the way.
  const safe = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, W = sim.world, G = g.garage, F = T.fleet, out = {}, q = {};
    W.radius = 260;
    const go = (s) => sim.advance(s, 1 / 30), l = T.lines[2], st = T.stations.find((k) => k.plan.id === 'addison-red');
    /** Put the player on the track, `s` metres along line 2, with a train `back` metres before that spot. */
    const stand = async (s, back) => { F.late.clear(); F.known.clear(); l.at(s, q); const x = q.x, y = q.y, z = q.z; if (Math.hypot(P.x - x, P.z - z) > 60) await sim.teleport(x, z); go(0.3); let a = 0, b = l.total; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (l.pos(m) + 59.8 < s - back) a = m; else b = m; } F.clock = l.phase + 4 * T.HEADWAY + a; P.x = x; P.z = z; P.y = y - 0.1; P.vx = P.vy = P.vz = 0; P.grounded = true; said(); return y; };
    const lead = (s) => { let d = 1e9, r = null; for (const tr of F.list) if (tr.line === l) { const e = s - F.constructor.carAt(tr, 0) - 7.3; if (e > -140 && e < d) { d = e; r = tr; } } return { d, tr: r }; };
    const s0 = l.nearest(st.plan.x, st.plan.z).s - 330;
    let y = await stand(s0, 150), min = 1e9, slow = 1, stopped = 0, t0 = 0;
    for (; t0 < 60; t0 += 0.25) { go(0.25); const k = lead(s0); if (!k.tr) break; slow = Math.min(slow, k.tr.rate); if (Math.hypot(P.x - q.x, P.z - q.z) > 3 || P.y < y - 2) break; min = Math.min(min, k.d); if (k.tr.v < 0.4) stopped += 0.25; }
    out.brakes = { min: +min.toFixed(1), slow: +slow.toFixed(2), stopped, seconds: t0 };
    const n = l.nearest(P.x, P.z, s0, 60); out.aside = { d: +n.d.toFixed(1), kind: P.on.kind, said: said(), free: !W.collision.blocked(P.x, P.z, P.y + 0.3, P.y + 1.6) };
    go(28); out.runs = F.list.some((tr) => tr.line === l && tr.late > 0 && tr.rate > 0.9);
    // By a platform: put up onto it.
    const sp = l.halts.find((h) => h.id === 'addison-red').s + 20; await stand(sp, 90); for (let i = 0; i < 160 && l.nearest(P.x, P.z, sp, 60).d < 1.3; i++) go(0.25);
    const at = st.on(...st.local(P.x, P.z)); out.plat = !!at && Math.abs(P.y - st.height(at, ...st.local(P.x, P.z))) < 0.1;
    // Riding a bicycle there, and one left on the track.
    G.forget(); y = await stand(s0, 130); G.summon('bike'); go(0.2); out.bike0 = G.riding && Math.abs(P.y - y) < 1; const v = G.current; let hit = 1e9; for (let i = 0; i < 200 && G.current && l.nearest(v.x, v.z, s0, 60).d < 1.2; i++) { go(0.25); hit = Math.min(hit, lead(l.nearest(v.x, v.z, s0, 60).s).d); }
    out.bike = { hit: +hit.toFixed(1), off: +((k) => (Math.abs(l.at(k.s, {}).y - P.y) > 3 ? 9 : k.d))(l.nearest(P.x, P.z, s0, 60)).toFixed(1), said: said() }; // down in the street is well off the track
    G.forget(); await stand(s0, 130); G.summon('bike'); go(0.2); tap('KeyE'); go(0.3); out.left0 = G.current ? +l.nearest(G.current.x, G.current.z, s0, 60).d.toFixed(1) : 99; l.at(s0, q); P.place(q.x + 9, q.z); for (let i = 0; i < 200 && G.current; i++) go(0.25); out.left = { gone: !G.current, said: said() };
    // Nobody walks through a closed train.
    const h = l.halts.findIndex((k) => k.id === 'addison-red'), pl = st.plan.plats[0]; await sim.teleport(...st.world(...st.plan.door)); F.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3; go(0.1); const tr = F.list.find((k) => k.line === l && k.halt === h); l.car(F.constructor.carAt(tr, 3), q); const c = Math.cos(q.a), s = Math.sin(q.a), zz = 2.4 * tr.side; P.x = q.x + zz * s; P.z = q.z + zz * c; P.y = q.y + 1.12; P.vy = 0; P.yaw = q.a - Math.PI / 2 + (Math.PI / 2) * tr.side; hold(['KeyW'], 1.5);
    const dx = P.x - q.x, dz = P.z - q.z; out.wall = +Math.abs(dx * s + dz * c).toFixed(2); void pl;
    return out;
  });
  t.ok(safe.brakes.slow < 0.1 && safe.brakes.min > 0.2 && safe.brakes.stopped >= 4, `a train brakes for someone on the track and waits ${JSON.stringify(safe.brakes)}`);
  t.ok(safe.aside.d > 1.7 && safe.aside.free && /right of way/.test(safe.aside.said) && safe.runs, `then they stand aside, unharmed, and the train goes on ${JSON.stringify(safe.aside)}`);
  t.ok(safe.plat, 'beside a platform they end up on it');
  t.ok(safe.bike0 && safe.bike.off > 1.7 && safe.left0 < 1.5 && safe.left.gone && /needed the track/.test(safe.left.said), `the same goes for a bicycle, ridden or left there ${JSON.stringify([safe.bike, safe.left0, safe.left])}`);
  t.ok(safe.wall > 1.7, `the side of a car is solid (${safe.wall} m from its middle)`);

  // Toes over the edge while a train comes in: a nudge back, nothing more, and the train takes no notice.
  const edge = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, F = T.fleet, out = { shift: 0, step: 0, rate: 1, low: 0, n: 0 };
    for (const [id, r] of [['belmont', 0], ['addison-red', 3], ['southport', 0]]) {
      const st = T.stations.find((s) => s.plan.id === id), l = T.lines[r], H = l.halts.find((h) => h.id === id), pl = st.plan.plats[st.platOf(r)], c0 = l.phase + 3 * T.HEADWAY;
      await sim.teleport(...st.world(...st.plan.door)); for (let i = 0; i < 300 && !g.sites.live.has(`station:${id}:near`); i++) sim.advance(1 / 30, 1 / 30);
      for (const x of [-40, 3, 22, 40]) {
        const lo = pl.lo === r, z = lo ? st.span(pl, x)[0] + 0.02 : st.span(pl, x)[1] - 0.02, [X, Z] = st.world(x, z), y = st.height(pl, x, z);
        F.clock = c0 + H.from - 16; P.x = X; P.z = Z; P.y = y + 0.01; P.vx = P.vy = P.vz = 0; let px = X, pz = Z; out.n++;
        for (let t = 0; t < 17; t += 1 / 30) { sim.advance(1 / 30, 1 / 30); const tr = F.list.find((q) => q.line === l && Math.abs(q.s - H.s) < 200); if (tr) out.rate = Math.min(out.rate, tr.rate); out.step = Math.max(out.step, Math.hypot(P.x - px, P.z - pz)); out.low = Math.min(out.low, P.y - y); px = P.x; pz = P.z; }
        out.shift = Math.max(out.shift, Math.hypot(P.x - X, P.z - Z));
      }
    }
    return out;
  });
  t.ok(edge.shift < 0.45 && edge.step < 0.2 && edge.rate > 0.99 && edge.low > -0.1, `at the very edge an arriving train only nudges people back: ${edge.shift.toFixed(2)} m, never more than ${edge.step.toFixed(2)} m at once (${edge.n} places)`);

  // The cutting before the Blue Line's tunnel: the railing holds, and whoever a train meets down there ends up on the street.
  const cut = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, W = sim.world, l = T.lines[5], o = T.lines[4], p = {}, q = {}, s0 = l.nearest(-1657.6, 1669.7).s, out = {};
    const at = (s, d) => { l.at(s, p); o.at(o.nearest(p.x, p.z).s, q); const L = Math.hypot(p.x - q.x, p.z - q.z); return [p.x + ((p.x - q.x) / L) * d, p.z + ((p.z - q.z) / L) * d]; }, put = (x, z, y) => { P.x = x; P.z = z; P.y = y; P.vx = P.vy = P.vz = 0; };
    const [x, z] = at(s0 - 64, 5), [tx, tz] = at(s0 - 64, 0), y = p.y;
    await sim.teleport(x, z); for (let i = 0; i < 300 && !g.sites.live.has('mouth:blue'); i++) sim.advance(1 / 30, 1 / 30);
    put(x, z, W.floor(x, z, 9).y); out.up = P.y - y; P.yaw = Math.atan2(x - tx, z - tz); hold(['KeyW', 'ShiftLeft'], 2); out.rail = l.nearest(P.x, P.z).d;
    let lo = 0, hi = l.total; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (l.pos(m) < s0 - 64 - 110) lo = m; else hi = m; }
    put(tx, tz, y); T.fleet.clock = l.phase + 5 * T.HEADWAY + lo; for (let i = 0; i < 300 && l.nearest(P.x, P.z).d < 1.6; i++) sim.advance(0.25, 1 / 30);
    sim.advance(0.5, 1 / 30); out.aside = l.nearest(P.x, P.z).d; out.rise = P.y - y;
    return out;
  });
  t.ok(cut.up > 2 && cut.rail > 2.4 && cut.aside > 3 && cut.rise > 2, `the railing beside the cutting holds, and from down on the track people are put up on the street ${JSON.stringify(Object.fromEntries(Object.entries(cut).map(([k, v]) => [k, +v.toFixed(1)])))}`);
  t.end(errs);
  await b.close();
})();
