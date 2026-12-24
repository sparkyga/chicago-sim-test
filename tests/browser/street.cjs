// Moving traffic: how it behaves by itself, around the player, and when it is switched off.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { life: 1, viewRadius: 320, shadows: false }, save: { xp: 5000 } }), t = suite('street');
  const run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await p.waitForFunction(() => sim.game.street.ready, null, { timeout: 150000 });
  await run(() => {
    window.L = sim.game.street; window.T = L.traffic; window.N = L.net; window.P = sim.player; window.G = sim.garage;
    /** Put the player somewhere close by without it counting as a jump, which would bring new traffic. */
    window.shift = (x, z, y = sim.world.surface(x, z).y) => { P.x = x; P.z = z; P.y = y; P.vx = P.vz = P.vy = 0; L.last = [x, z]; };
    window.near = (r) => T.cars.filter((c) => Math.hypot(c.x - P.x, c.z - P.z) < r);
    const box = (c) => { const l = c.len / 2, w = c.hw; return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([a, b]) => [c.x + c.hx * a - c.hz * b, c.z + c.hz * a + c.hx * b]); };
    const cross = (A, B, axes) => { for (const [ux, uz] of axes) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of A) { const d = x * ux + z * uz; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const [x, z] of B) { const d = x * ux + z * uz; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } if (a1 < b0 || b1 < a0) return false; } return true; };
    const axes = (c) => [[c.hx, c.hz], [-c.hz, c.hx]];
    window.touch = (a, b) => Math.abs(a.x - b.x) < 13 && Math.abs(a.z - b.z) < 13 && Math.abs(a.y - b.y) < 2.5 && cross(box(a), box(b), [...axes(a), ...axes(b)]);
    /** Let the world run and note everything that should not happen. */
    window.watch = (seconds, each) => {
      const o = { steps: 0, cars: 0, in200: 0, max: 0, overlap: [], off: [], spin: [], jump: 0, frozen: [], red: T.faults.red, ms: [], sunk: [] }, was = new Map(), pairs = new Set();
      for (let i = 0; i < seconds * 30; i++) {
        sim.advance(1 / 30, 1 / 30);
        o.steps++; o.cars += T.cars.length; o.max = Math.max(o.max, T.cars.length); o.in200 += near(200).length; o.ms.push(L.ms);
        for (const c of T.cars) {
          const q = was.get(c.id), at = `${Math.round(c.x)},${Math.round(c.z)}`;
          if (q) {
            const d = Math.hypot(c.x - q[0], c.z - q[1]); let h = Math.abs(c.yaw - q[2]) % (2 * Math.PI); if (h > Math.PI) h = 2 * Math.PI - h;
            if (d > c.v / 30 + 0.35) o.jump++;
            if (h > 0.02 && h > d * (c.kind === 5 ? 0.9 : 0.4)) o.spin.push(at);
          }
          was.set(c.id, [c.x, c.z, c.yaw]);
          if (c.still > 100) o.frozen.push(at);
          if (i % 5 === 0) {
            const s = sim.world.surface(c.x, c.z), up = N.deck(N.way[c.track], c.r);
            if (up === null && !c.crossing && Math.abs(s.y - c.y) > 0.6) o.sunk.push(at);
          }
        }
        if (i % 3 === 0) for (let a = 0; a < T.cars.length; a++) for (let b = a + 1; b < T.cars.length; b++) if (touch(T.cars[a], T.cars[b])) { const k = `${T.cars[a].id}/${T.cars[b].id}`; if (!pairs.has(k)) { pairs.add(k); o.overlap.push(`${Math.round(T.cars[a].x)},${Math.round(T.cars[a].z)}`); } }
        each?.(i);
      }
      for (const k of ['cars', 'in200']) o[k] /= o.steps;
      o.ms = o.ms.sort((a, b) => a - b)[o.ms.length >> 1]; // the middle one: other programs on the machine interrupt some of them
      o.red = T.faults.red - o.red;
      return o;
    };
  });

  // Two minutes at Belmont and Clark, on the sidewalk.
  await go(-51.5, -2226.8, 0.9);
  let r = await run(() => { const o = watch(120); return { ...o, kinds: [0, 1, 2, 3, 4, 5].map((k) => T.cars.filter((c) => c.kind === k).length) }; });
  t.ok(r.in200 > 12 && r.in200 < 40, `${r.in200.toFixed(1)} vehicles within 200 m of Belmont and Clark, ${r.cars.toFixed(0)} in all`);
  t.ok(!r.overlap.length, `none of them overlap in two minutes ${r.overlap.join(' ')}`);
  t.ok(!r.spin.length && !r.jump, `none turns on the spot or jumps ${[...new Set(r.spin)].slice(0, 5).join(' ')} ${r.jump}`);
  t.ok(r.red === 0, `nobody runs a red light (${r.red})`);
  t.ok(!r.frozen.length, `nobody stands longer than a light cycle ${[...new Set(r.frozen)].slice(0, 5).join(' ')}`);
  t.ok(!r.sunk.length, `wheels on the ground ${[...new Set(r.sunk)].slice(0, 5).join(' ')}`);
  t.ok(r.ms < 1.5, `${r.ms.toFixed(2)} ms per frame`);

  // One car for 500 m: on the right side of its street, at a sensible speed.
  r = await run(() => {
    const c = near(320).filter((q) => q.kind < 4 && q.v > 4 && q.move >= 0).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], id = c.id;
    let d = 0, top = 0, wrong = 0, n = 0, turn = 0, t = 0, px = c.x, pz = c.z;
    while (d < 500 && t < 200 && c.live && c.id === id) {
      shift(c.x + 40, c.z + 40, sim.world.floor(c.x + 40, c.z + 40, 1e4).y + 60); // keep up with it, out of its way
      sim.advance(1 / 30, 1 / 30); t += 1 / 30;
      d += Math.hypot(c.x - px, c.z - pz); px = c.x; pz = c.z; top = Math.max(top, c.v);
      if (!c.crossing) { n++; if (c.d < -0.3 && N.first(N.way[c.track] ^ 1) >= 0) wrong++; } else turn++;
    }
    return { d, top, wrong, n, turn, t };
  });
  t.ok(r.d >= 500 && r.wrong === 0 && r.top < 15.5, `a car followed for ${r.d.toFixed(0)} m keeps right, at up to ${(r.top / 0.447).toFixed(0)} mph, in ${r.t.toFixed(0)} s`);

  // Step out in front of one.
  await go(-51.5, -2226.8, 0.9);
  r = await run(() => {
    const honks = [], real = L.honk.bind(L); T.onHonk = (c) => { honks.push(c.id); real(c); };
    for (let i = 0; i < 900; i++) {
      const c = near(120).find((q) => q.kind < 4 && q.v > 7 && !q.crossing && q.path.len - q.s > 45 && N.kind[N.way[q.track] >> 1] === 2 && !T.cars.some((o) => o !== q && Math.hypot(o.x - q.x - q.hx * 20, o.z - q.z - q.hz * 20) < 16)); // with nobody in between
      if (!c) { sim.advance(0.2, 1 / 30); continue; }
      const q = [0, 0], s = c.s + 24, P0 = c.path; let k = 0; while (k < P0.n - 2 && P0.s[k + 1] < s) k++; const f = (s - P0.s[k]) / (P0.s[k + 1] - P0.s[k]); q[0] = P0.x[k] + (P0.x[k + 1] - P0.x[k]) * f; q[1] = P0.z[k] + (P0.z[k + 1] - P0.z[k]) * f;
      shift(q[0], q[1]);
      let min = 99, t = 0; const id = c.id;
      while (t < 9) { sim.advance(1 / 30, 1 / 30); t += 1 / 30; min = Math.min(min, (P.x - c.x) * c.hx + (P.z - c.z) * c.hz - c.len / 2); }
      const moved = Math.hypot(P.x - q[0], P.z - q[1]), v = c.v, mine = honks.filter((h) => h === id).length;
      // Walk into its bumper, then go away.
      const yaw = Math.atan2(P.x - c.x, P.z - c.z); P.yaw = yaw; hold(['KeyW'], 2.5);
      const gap = Math.hypot(P.x - c.x, P.z - c.z), in_ = Math.abs((P.x - c.x) * c.hx + (P.z - c.z) * c.hz) < c.len / 2 && Math.abs((P.z - c.z) * c.hx - (P.x - c.x) * c.hz) < c.hw;
      const x = c.x, z = c.z; shift(P.x - c.hz * 9, P.z + c.hx * 9); sim.advance(6, 1 / 30);
      return { min, moved, v, mine, gap, in_, on: Math.hypot(c.x - x, c.z - z) };
    }
    return null;
  });
  t.ok(r && r.min > 0.4 && r.v < 0.3 && r.moved < 0.05, `a car stops ${r?.min.toFixed(1)} m short of the player and does not push`);
  t.ok(r && r.mine === 1, `it honks once (${r?.mine})`);
  t.ok(r && !r.in_ && r.gap > 1, 'it is solid');
  t.ok(r && r.on > 3, `it drives on when the way is free (${r?.on.toFixed(0)} m in 6 s)`);

  // On a bike in the middle of it: along a long lane, a stop in the middle of the block, then off the bike and away.
  await go(-560, -2203, -1.57);
  r = await run(() => {
    const near_ = N.near(P.x, P.z, 500, []), S = { d: 1e9 };
    for (const l of near_) for (const w of [l * 2, l * 2 + 1]) { const t = N.first(w); if (t < 0 || N.kind[l] !== 2) continue; const Q = N.path(t); if (Q.len < 130) continue; for (let i = 0; i < Q.n; i++) { const d = Math.hypot(Q.x[i] - P.x, Q.z[i] - P.z); if (d < S.d) Object.assign(S, { d, Q }); } }
    const Q = S.Q, on = (s) => { let i = 0; while (i < Q.n - 2 && Q.s[i + 1] < s) i++; const f = (s - Q.s[i]) / (Q.s[i + 1] - Q.s[i]); return [Q.x[i] + (Q.x[i + 1] - Q.x[i]) * f, Q.z[i] + (Q.z[i + 1] - Q.z[i]) * f]; };
    let s = 8; const a = on(s), c = on(s + 4); shift(a[0], a[1]); P.yaw = Math.atan2(a[0] - c[0], a[1] - c[1]);
    tap('Digit1'); const v = G.current; let hits = 0, d = 0, x = P.x, z = P.z;
    const over = () => { for (const c of near(9)) { const dx = v.x - c.x, dz = v.z - c.z; if (Math.abs(dx * c.hx + dz * c.hz) < c.len / 2 && Math.abs(dz * c.hx - dx * c.hz) < c.hw) hits++; } };
    const o = watch(30, () => { while (s < Q.len - 40 && Math.hypot(on(s)[0] - v.x, on(s)[1] - v.z) < 6) s += 0.5; const q = on(s); v.yaw = Math.atan2(v.x - q[0], v.z - q[1]); sim.input.set('KeyW', s < Q.len - 45); over(); d += Math.hypot(P.x - x, P.z - z); x = P.x; z = P.z; });
    sim.input.set('KeyW', false); hold(['KeyS'], 0.4);
    const e = watch(14, over), behind = near(14).length;
    tap('KeyE');
    const walk = !G.riding, h = [-Math.sin(v.yaw), -Math.cos(v.yaw)], went = new Set(); let stuck = 0;
    shift(v.x - h[1] * 8, v.z + h[0] * 8);
    const l = watch(40, () => { for (const c of T.cars) { if (c.aside) went.add(c.id); stuck = Math.max(stuck, c.stuck); } over(); });
    return { hits, d, overlap: o.overlap.length + e.overlap.length + l.overlap.length, behind, id: v.def.id, walk, went: went.size, stuck };
  });
  t.ok(r.id === 'bike' && r.hits === 0 && !r.overlap && r.d > 60 && r.walk, `a bike rides ${r.d.toFixed(0)} m in a lane and stops there, and nobody drives over it (${r.hits}, ${r.overlap})`);
  t.ok(r.stuck < 25, `left in the lane it does not hold anyone up for long: ${r.went} went around, the longest wait was ${r.stuck.toFixed(0)} s`);

  // Off, on, more.
  await go(-51.5, -2226.8, 0.9);
  r = await run(() => {
    const S = sim.settings, set = (n) => { S.life = n; sim.advance(1 / 30, 1 / 30); return [T.cars.length, L.walkers.all.length, sim.world.collision.moving.length]; };
    const some = set(1), off = set(0), again = set(1), more = set(2), back = set(1);
    return { some, off, again, more, back };
  });
  t.ok(r.off.every((n) => n === 0), `off means nobody, at once (${r.off})`);
  t.ok(r.again[0] > 15 && r.more[0] > r.again[0] * 1.3 && r.back[0] < r.more[0], `some and more work at once: ${r.some[0]}, ${r.again[0]}, ${r.more[0]}, ${r.back[0]} vehicles`);

  // Here, there and everywhere.
  const spots = [[1905, 760], [-1240, 1000], [102, -606], [-3110, -880], [1290, -300], [-2280, 1056], [-1050, -2590], [2300, 1700], [-57, -2230]];
  const all = { cars: 0, solid: 0, boxes: 0, children: [], geo: [] };
  for (let k = 0; k < 14; k++) {
    const [x, z] = spots[k % spots.length];
    await go(x, z);
    const q = await run(() => { sim.advance(1.5, 1 / 30); sim.draw(); const m = sim.stage.renderer.info.memory; return { cars: T.cars.length, far: T.cars.filter((c) => Math.hypot(c.x - P.x, c.z - P.z) > (N.kind[N.way[c.track] >> 1] <= 1 ? 560 : 420)).length, solid: sim.world.collision.moving.length, boxes: L.boxes.size, tex: m.textures, kids: L.fleet.root.children.length }; });
    all.cars = Math.max(all.cars, q.cars); all.solid = Math.max(all.solid, q.solid); all.boxes = Math.max(all.boxes, q.boxes); all.far = Math.max(all.far ?? 0, q.far); all.geo.push(q.tex); all.children.push(q.kids);
  }
  t.ok(all.cars <= 230 && /* beside the Kennedy; 60 in ordinary streets */ all.far === 0 && all.solid <= 30 && all.boxes <= 81, `after 14 jumps: at most ${all.cars} vehicles, ${all.solid} solid, none left behind (${all.far})`);
  t.ok(new Set(all.children).size === 1, 'the scene does not grow');

  // What it costs in the busiest places, shadows included.
  let worst = { tri: 0, calls: 0, most: 0 };
  await run(() => { sim.settings.shadows = true; sim.game.applySettings(); });
  for (const [x, z, yaw] of [[-51.5, -2226.8, 0.9], [-3110, -880, 0], [1905, 760, 2.5]]) {
    await go(x, z, yaw);
    const q = await run(() => {
      sim.advance(8, 1 / 30);
      const I = sim.stage.renderer.info.render, R = [L.fleet.root, L.walkers.people.root], count = () => { sim.draw(); return [I.triangles, I.calls]; };
      const on = count(), v = R.map((o) => o.visible), was = L.fleet.root.parent;
      for (const o of R) o.removeFromParent(); const off = count(); for (const o of R) was.add(o);
      return { tri: on[0] - off[0], calls: on[1] - off[1], n: T.cars.length + L.walkers.all.length };
    });
    if (q.tri > worst.tri) worst = { ...q, most: worst.most };
    worst.most = Math.max(worst.most, q.calls);
  }
  t.ok(worst.tri < 60000 && worst.most <= 12, `${worst.tri} triangles for ${worst.n} vehicles and people, ${worst.most} draw calls at most, shadows included`);
  t.end(errs);
  await b.close();
})();
