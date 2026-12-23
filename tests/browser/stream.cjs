// Crosses the map and counts chunks, geometry and solids.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('stream');

  // Streaming: cross the map and watch chunk and geometry counts.
  const st = await p.evaluate(async () => {
    const W = sim.world; let maxC = 0, waits = 0;
    // What is solid without belonging to a loaded chunk: people to talk to, the carts in the alleys. Driving there and back must not add to it.
    const more = () => W.collision.count - [...W.chunks.values()].reduce((s, c) => s + c.solids.prisms.length + c.solids.segs.length + c.solids.posts.length, 0);
    await sim.teleport(-2275, -3700, 0); sim.advance(1); const m0 = more();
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
    return { maxC, waits, g0, g1, g2: sim.stage.renderer.info.memory.geometries, errors: W.stats.errors, m0, m1: more() };
  });
  t.ok(st.maxC < 50 && st.errors === 0, `5.7 km crossing: at most ${st.maxC} chunks loaded, ${st.errors} errors, waited ${st.waits} times`);
  t.ok(st.g2 < 420, `geometries on the GPU stay bounded (${st.g1} then ${st.g2})`);
  t.ok(st.m1 <= st.m0, `nothing solid is left behind by chunks that are gone (${st.m0} other solid things there before, ${st.m1} after)`);
  t.end(errs);
  await b.close();
})();
