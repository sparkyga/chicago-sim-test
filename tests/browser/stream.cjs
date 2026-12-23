// Crosses the map and counts chunks, geometry and solids.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('stream');

  // Streaming: cross the map and watch chunk and geometry counts.
  const st = await p.evaluate(async () => {
    const W = sim.world; let maxC = 0, waits = 0;
    /** Solid things that no loaded chunk and no landmark in range owns, 330 m away or more. Closer by there are carts in the alleys and people. */
    const left = () => {
      const own = new Set(), out = new Set(), P = sim.player, take = (s) => { for (const k of ['prisms', 'segs', 'posts']) for (const q of s?.[k] ?? []) own.add(q); };
      for (const c of W.chunks.values()) take(c.solids);
      for (const n of sim.game.sites.live.values()) take(n.solids);
      for (const k of ['prisms', 'segs', 'posts']) for (const cell of W.collision[k].grid.values()) for (const q of cell) if (!own.has(q) && Math.hypot((q.x ?? q.minX) - P.x, (q.z ?? q.minZ) - P.z) > 330) out.add(q);
      return out.size;
    };
    await sim.teleport(-2275, 2000, 0);
    const g0 = sim.stage.renderer.info.memory.geometries; sim.draw();
    const g1 = sim.stage.renderer.info.memory.geometries;
    for (let z = 2000; z > -3700; z -= 25) {
      sim.player.x = -2275; sim.player.z = z;
      sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 4));
      while (!W.isReady(-2275, z, 40)) { waits++; W.update(-2275, z); await new Promise((r) => setTimeout(r, 4)); }
      maxC = Math.max(maxC, W.chunks.size);
    }
    await sim.teleport(-2275, -3700, 0); sim.advance(1); sim.draw();
    return { maxC, waits, g0, g1, g2: sim.stage.renderer.info.memory.geometries, errors: W.stats.errors, left: left() };
  });
  t.ok(st.maxC < 50 && st.errors === 0, `5.7 km crossing: at most ${st.maxC} chunks loaded, ${st.errors} errors, waited ${st.waits} times`);
  t.ok(st.g2 < 420, `geometries on the GPU stay bounded (${st.g1} then ${st.g2})`);
  t.ok(st.left === 0, `nothing solid is left behind far away (${st.left})`);
  t.end(errs);
  await b.close();
})();
