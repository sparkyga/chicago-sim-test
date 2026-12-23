// Walking, jumping, walls, boundary and chunk streaming.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('walk');
  const start = await p.evaluate(() => { sim.input.active = true; document.querySelector('.start').hidden = true; return [sim.player.x, sim.player.z]; });
  t.ok(start[0] < -2200, 'spawns at Damen, North and Milwaukee');

  // Open road, away from walls.
  const walk = await p.evaluate(async () => {
    await sim.teleport(-2275, 1200, Math.PI); // Damen Ave, facing south
    const a = [sim.player.x, sim.player.z];
    sim.input.set('KeyW', true); sim.advance(5); sim.input.set('KeyW', false); sim.advance(0.5);
    const w = Math.hypot(sim.player.x - a[0], sim.player.z - a[1]);
    const c = [sim.player.x, sim.player.z];
    sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true); sim.advance(5); sim.input.set('ShiftLeft', false); sim.input.set('KeyW', false); sim.advance(0.5);
    const r = Math.hypot(sim.player.x - c[0], sim.player.z - c[1]);
    let top = 0; const y0 = sim.player.y;
    sim.input.set('Space', true); sim.advance(1 / 60); sim.input.set('Space', false);
    for (let i = 0; i < 90; i++) { sim.advance(1 / 60); top = Math.max(top, sim.player.y - y0); }
    return { w, r, top, back: sim.player.y - y0, dz: sim.player.z - a[1] };
  });
  t.ok(walk.w > 15 && walk.w < 20, `walks ${walk.w.toFixed(1)} m in 5 s`);
  t.ok(walk.r > 38 && walk.r < 50, `runs ${walk.r.toFixed(1)} m in 5 s`);
  t.ok(walk.dz > 0, 'heading south increases z');
  t.ok(walk.top > 0.8 && walk.top < 1.4 && Math.abs(walk.back) < 0.4, `jumps ${walk.top.toFixed(2)} m and lands`);

  // Fuzz: run in random directions from random places; never end up inside a wall or outside the map.
  const fuzz = await p.evaluate(async () => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = { runs: 0, inside: 0, out: 0, touched: 0, nan: 0, where: [] };
    const W = sim.world, P = sim.player;
    for (let s = 0; s < 18; s++) {
      const x = -3000 + rnd() * 4800, z = -3700 + rnd() * 5800;
      await sim.teleport(x, z, 0);
      for (let k = 0; k < 10; k++) {
        let sx, sz, tries = 0;
        do { sx = x + (rnd() - 0.5) * 400; sz = z + (rnd() - 0.5) * 400; } while (tries++ < 50 && (W.surface(sx, sz).water || W.collision.blocked(sx, sz, W.surface(sx, sz).y + 0.1, W.surface(sx, sz).y + 1.5) || !W.inPlay(sx, sz)));
        if (tries > 50) continue;
        P.place(sx, sz, rnd() * 7);
        if (P.on.kind === 'roof') continue;
        sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true);
        const x0 = P.x, z0 = P.z;
        for (let n = 0; n < 8; n++) {
          sim.advance(1);
          if (!Number.isFinite(P.x + P.y + P.z)) out.nan++;
          if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) { out.inside++; out.where.push([P.x, P.y, P.z].map((v) => +v.toFixed(2))); break; }
          if (!W.inPlay(P.x, P.z) && Math.hypot(...[0, 1].map((i) => W.clampToPlay(P.x, P.z)[i] - [P.x, P.z][i])) > 0.01) out.out++;
        }
        if (Math.hypot(P.x - x0, P.z - z0) < 55) out.touched++;
        out.runs++;
      }
      sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false);
    }
    return out;
  });
  t.ok(fuzz.runs > 100 && !fuzz.inside && !fuzz.out && !fuzz.nan, `fuzz: ${fuzz.runs} runs, ${fuzz.touched} stopped by walls, ${fuzz.inside} inside walls, ${fuzz.out} outside the map ${JSON.stringify(fuzz.where)}`);

  // Streaming: cross the map and watch chunk and geometry counts.
  const st = await p.evaluate(async () => {
    const W = sim.world; let maxC = 0, waits = 0;
    await sim.teleport(-2275, 2000, 0);
    const g0 = sim.stage.renderer.info.memory.geometries; sim.draw();
    const g1 = sim.stage.renderer.info.memory.geometries;
    for (let z = 2000; z > -3700; z -= 25) {
      sim.player.x = -2275; sim.player.z = z;
      sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 4));
      while (!W.isReady(-2275, z, 40)) { waits++; W.update(-2275, z); await new Promise((r) => setTimeout(r, 4)); }
      maxC = Math.max(maxC, W.chunks.size);
    }
    await sim.teleport(-2275, -3700, 0); sim.draw();
    return { maxC, waits, g0, g1, g2: sim.stage.renderer.info.memory.geometries, errors: W.stats.errors, solids: W.collision.count, sum: [...W.chunks.values()].reduce((s, c) => s + c.solids.prisms.length + c.solids.segs.length + c.solids.posts.length, 0) };
  });
  t.ok(st.maxC < 50 && st.errors === 0, `5.7 km crossing: at most ${st.maxC} chunks loaded, ${st.errors} errors, waited ${st.waits} times`);
  t.ok(st.g2 < 420, `geometries on the GPU stay bounded (${st.g1} then ${st.g2})`);
  t.ok(st.solids === st.sum, 'collision world matches loaded chunks');

  // Boundary.
  const edge = await p.evaluate(async () => {
    const r = {};
    for (const [n, x, z, yaw] of [['west', -3080, 600, Math.PI / 2], ['east', 2600, 1200, -Math.PI / 2], ['south', 900, 2190, Math.PI], ['north', -1000, -3790, 0]]) {
      await sim.teleport(x, z, yaw);
      sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true); sim.advance(12); sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false);
      const c = sim.world.clampToPlay(sim.player.x, sim.player.z);
      r[n] = Math.hypot(c[0] - sim.player.x, c[1] - sim.player.z);
    }
    return r;
  });
  t.ok(Object.values(edge).every((d) => d < 0.01), `boundary holds on all sides ${JSON.stringify(edge)}`);
  t.end(errs);
  await b.close();
})();
