// Heights, bridges, railings, tracks, ceilings, water and shelving beaches.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('terrain');
  await p.evaluate(() => { sim.input.active = true; document.querySelector('.start').hidden = true; });

  const br = await p.evaluate(async () => { // North Avenue bridge over the river, eastbound
    await sim.teleport(-640, 1026, -Math.PI / 2);
    const P = sim.player, W = sim.world, out = { water: 0, low: 1e9, high: -1e9, kinds: {} };
    P.x = -640; P.z = 1026; P.y = W.floor(P.x, P.z, 1e4).y;
    sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true);
    for (let i = 0; i < 170; i++) { sim.advance(0.1); const s = W.surface(P.x, P.z); if (s.water) { out.water++; out.low = Math.min(out.low, P.y); out.high = Math.max(out.high, P.y); } out.kinds[P.on.kind] = (out.kinds[P.on.kind] || 0) + 1; }
    sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false);
    return { ...out, x: P.x };
  });
  t.ok(br.water > 20 && br.low > 3 && br.high < 9, `walks over the river on the bridge: ${br.water} steps above water at ${br.low.toFixed(1)} to ${br.high.toFixed(1)} m`);

  const rail = await p.evaluate(async () => { // walk into every kind of railing found nearby
    const W = sim.world, P = sim.player, out = { tried: 0, through: 0 };
    const segs = [...W.chunks.values()].flatMap((c) => c.solids.segs).filter((s) => Math.hypot(s.bx - s.ax, s.bz - s.az) > 2);
    // First those on bridges, stairs and platforms, then some of them: fences of gardens are segments as well, and there are many.
    const rails = segs.map((s) => { const l = Math.hypot(s.bx - s.ax, s.bz - s.az), nx = -(s.bz - s.az) / l, nz = (s.bx - s.ax) / l, x = (s.ax + s.bx) / 2 - nx * 1.2, z = (s.az + s.bz) / 2 - nz * 1.2, f = W.floor(x, z, s.y1); return { x, z, nx, nz, f, on: f.kind === 'deck' && Math.abs(f.y - s.y0 - 0.4) <= 0.6 }; }).filter((r) => r.on);
    for (let i = 0; i < rails.length && out.tried < 60; i += Math.max(1, Math.floor(rails.length / 60))) {
      const { x, z, nx, nz, f } = rails[i];
      // Some are hundreds of metres away, and what is far from the player is put away: wait until it is there again.
      await sim.teleport(x, z);
      P.place(x, z, Math.atan2(-nx, -nz)); P.x = x; P.z = z; P.y = f.y; P.grounded = true;
      sim.input.set('KeyW', true); sim.advance(1.2); sim.input.set('KeyW', false);
      out.tried++;
      if (P.y < f.y - 1) out.through++;
    }
    return out;
  });
  t.ok(rail.tried > 15 && rail.through === 0, `railings hold: ${rail.tried} tried, ${rail.through} walked through`);

  const L = await p.evaluate(async () => { // under and on the L near Armitage
    await sim.teleport(-222, 100, 0);
    const W = sim.world, P = sim.player;
    let best = null;
    for (let x = -240; x < -200; x += 0.5) W.chunkAt(x, 100).decks.each(x, 100, (y, th, cls) => { if (cls === 42 && !best) best = { x: x + 1.2, y, th }; });
    P.place(best.x, 100); const under = P.y;
    const ceil = W.ceiling(best.x, 100, under + 1);
    P.x = best.x; P.z = 100; P.y = best.y + 2; P.vy = 0; sim.advance(1.5);
    return { under, ceil, top: best.y, stand: P.y, kind: P.on.kind };
  });
  t.ok(L.under < L.ceil - 3 && Math.abs(L.stand - L.top) < 0.1, `L track: street ${L.under.toFixed(1)}, underside ${L.ceil.toFixed(1)}, stands on the ties at ${L.stand.toFixed(1)} m`);

  const lake = await p.evaluate(async () => { // wade and swim out from North Avenue Beach, then back
    const W = sim.world, P = sim.player;
    // On the sand: south of it, from z = 800 on, the shore is a wall of concrete.
    await sim.teleport(2000, 600, -Math.PI / 2);
    let x = 2000; while (!W.surface(x, 600).water && x < 2400) x += 1;
    await sim.teleport(x - 4, 600, -Math.PI / 2);
    const y0 = P.y, log = [];
    sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true);
    for (let i = 0; i < 40; i++) { sim.advance(1); log.push([P.x, P.y, P.swimming]); }
    sim.input.set('KeyW', false);
    P.yaw = Math.PI / 2; sim.input.set('KeyW', true); sim.advance(60); sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false);
    return { y0, wade: log.some((l) => !l[2] && l[1] < 0), swim: log[39][2], y: log[39][1], out: log[39][0] - x, back: !W.surface(P.x, P.z).water || P.x < x + 5 };
  });
  t.ok(lake.wade && lake.swim && lake.y < -1, `beach shelves: wades, then swims ${lake.out.toFixed(0)} m out (feet at ${lake.y.toFixed(1)} m)`);
  t.ok(lake.back, 'swims back to the beach');

  const roof = await p.evaluate(async () => { // stand on pitched and flat roofs without sinking or floating
    await sim.teleport(-1035, 1480, 0);
    const W = sim.world, P = sim.player, out = { n: 0, bad: 0, pitched: 0 };
    for (const c of W.chunks.values()) for (const q of c.solids.prisms) {
      if (q.style < 0 || q.style === 16 || out.n > 250 || q.rings[0].length < 8) continue; // 16 are front steps, see tests/sim/city.sim.mjs
      const x = (q.minX + q.maxX) / 2, z = (q.minZ + q.maxZ) / 2, f = W.collision.floor(x, z, 1e4);
      if (f.prism !== q) continue;
      out.n++; if (q.roof) out.pitched++;
      P.x = x; P.z = z; P.y = f.y + 0.5; P.vy = 0; P.vx = P.vz = 0; P.grounded = false; sim.advance(0.6, 1 / 30);
      if (Math.abs(P.y - W.collision.floor(P.x, P.z, 1e4).y) > 0.15) out.bad++;
    }
    return out;
  });
  t.ok(roof.n > 100 && roof.pitched > 20 && roof.bad === 0, `stands on ${roof.n} roofs (${roof.pitched} pitched), ${roof.bad} wrong`);
  t.end(errs);
  await b.close();
})();
