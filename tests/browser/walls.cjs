// Runs in random directions from random places: never through a wall, never farther past the edge of the map than its last scenery.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('walls');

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
        P.place(sx, sz, rnd() * 7); sim.advance(1 / 60); // what one stands on is read when time passes: else a run that ended on a landing passes for one on a roof, and all after it are left out
        if (P.on.kind === 'roof') continue;
        sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true);
        const x0 = P.x, z0 = P.z;
        for (let n = 0; n < 8; n++) {
          sim.advance(1);
          if (!Number.isFinite(P.x + P.y + P.z)) out.nan++;
          if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) { out.inside++; out.where.push([P.x, P.y, P.z].map((v) => +v.toFixed(2))); break; }
          if (W.past(P.x, P.z)[0] > 100.5) out.out++;
        }
        if (Math.hypot(P.x - x0, P.z - z0) < 55) out.touched++;
        out.runs++;
      }
      sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false);
    }
    return out;
  });
  t.ok(fuzz.runs > 100 && !fuzz.inside && !fuzz.out && !fuzz.nan, `fuzz: ${fuzz.runs} runs, ${fuzz.touched} stopped by walls, ${fuzz.inside} inside walls, ${fuzz.out} outside the map ${JSON.stringify(fuzz.where)}`);
  t.end(errs);
  await b.close();
})();
