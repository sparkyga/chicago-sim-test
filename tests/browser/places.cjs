// Every place and every neighborhood in the journal can be reached and counted on foot, and quest markers lead somewhere sensible.
const { open, suite } = require('./lib.cjs');
const { bot } = require('../tools/bot.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 320 } }), t = suite('places');
  const run = (f, a) => p.evaluate(f, a);
  await bot(p);
  await run(() => {
    const W = sim.world;
    window.load = async (x, z, r) => { const t0 = performance.now(); W.update(x, z); while (!W.isReady(x, z, r) && performance.now() - t0 < 20000) { W.update(x, z); await new Promise((q) => setTimeout(q, 3)); } };
    /** Height where a person could stand, or null. */
    window.stand = (x, z) => { const s = W.surface(x, z); if (!W.inPlay(x, z)) return null; const f = W.floor(x, z, s.y + 0.57); if (f.kind === 'water') return null; const q = W.collision.resolve(x, z, f.y, f.y + 1.8, 0.34, 0.55); return Math.hypot(q.x - x, q.z - z) > 0.05 || W.ceiling(x, z, f.y + 0.6) < f.y + 1.8 ? null : f.y; };
    /** Spread out on foot from a point until a street or a park path is met. */
    window.out = (x0, z0, y0, R = 170) => {
      const seen = new Set(['0,0']), q = [[0, 0, y0]];
      while (q.length) {
        const [i, j, y] = q.pop();
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const I = i + a, J = j + c, k = `${I},${J}`, x = x0 + I, z = z0 + J;
          if (seen.has(k) || Math.hypot(I, J) > R || !W.inPlay(x, z)) continue;
          let yy = y, ok = true;
          for (const h of [0.5, 1]) { const X = x0 + i + a * h, Z = z0 + j + c * h, f = W.floor(X, Z, yy + 0.57), s = W.surface(X, Z); if ((!s.water && s.y > yy + 0.55) || f.kind === 'water' || f.y < yy - 1.4) { ok = false; break; } const v = W.collision.resolve(X, Z, f.y, f.y + 1.8, 0.34, 0.55); if (Math.hypot(v.x - X, v.z - Z) > 0.3) { ok = false; break; } yy = f.y; }
          if (!ok) continue;
          seen.add(k); q.push([I, J, yy]);
          const s = W.surface(x, z);
          if ([1, 6, 7, 8, 9, 25].includes(s.cls) && Math.abs(yy - s.y) < 0.3 && seen.size > 60) return true;
        }
      }
      return false;
    };
  });

  let r = await run(async () => {
    const { PLACES } = await import('/src/game/places.ts'), bad = [], thin = [];
    for (const q of PLACES) {
      await load(q.x, q.z, Math.max(40, q.r + 20));
      const pts = [], st = Math.max(0.9, q.r / 16);
      let n = 0;
      for (let x = q.x - q.r; x <= q.x + q.r; x += st) for (let z = q.z - q.r; z <= q.z + q.r; z += st) { const d = Math.hypot(x - q.x, z - q.z); if (d >= q.r - 0.5) continue; n++; const y = stand(x, z); if (y !== null) pts.push([x, z, y]); }
      let ok = false;
      for (let k = 0; k < 14 && !ok && pts.length; k++) { const [x, z, y] = pts[Math.floor(((k + 0.5) / 14) * pts.length)]; ok = out(x, z, y); }
      if (!ok || !sim.world.inPlay(q.x, q.z)) bad.push(q.id); else if (pts.length / n < 0.05) thin.push(`${q.id} ${((100 * pts.length) / n).toFixed(0)}%`);
    }
    return { n: PLACES.length, bad, thin };
  });
  t.ok(!r.bad.length && !r.thin.length, `all ${r.n} places can be reached on foot ${r.bad.concat(r.thin).join(', ')}`);

  r = await run(async () => {
    const bad = [], H = sim.atlas.hoods;
    for (const h of H) {
      let ok = false;
      // A few spots inside the border that lie in the playable area.
      const c = []; for (const g of h.rings) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < g.length; i += 2) { x0 = Math.min(x0, g[i]); x1 = Math.max(x1, g[i]); z0 = Math.min(z0, g[i + 1]); z1 = Math.max(z1, g[i + 1]); } for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = x0 + ((x1 - x0) * i) / 12, z = z0 + ((z1 - z0) * j) / 12; if (sim.world.inPlay(x, z) && sim.atlas.hoodAt(x, z)?.name === h.name) c.push([x, z]); } }
      for (const [x, z] of c.filter((_, i) => i % Math.ceil(c.length / 4) === 0)) { await load(x, z, 40); for (let k = 0; k < 40 && !ok; k++) { const X = x + (k % 8) * 3, Z = z + Math.floor(k / 8) * 3, y = stand(X, Z); if (y !== null && sim.atlas.hoodAt(X, Z)?.name === h.name) ok = out(X, Z, y, 60); } if (ok) break; }
      if (!ok) bad.push(h.name);
    }
    return { n: H.length, bad };
  });
  t.ok(!r.bad.length, `all ${r.n} neighborhoods can be entered on foot ${r.bad.join(', ')}`);

  // Teleport to every quest marker and to the places on the water, as from the map.
  r = await run(async () => {
    const { QUESTS } = await import('/src/game/quests.ts'), { PLACES } = await import('/src/game/places.ts'), P = sim.player, res = {}, W = sim.world;
    const go = async (x, z, face) => { sim.game.goTo(x, z, face ? { face: [x, z] } : {}); const t0 = performance.now(); while (!sim.game.settled && performance.now() - t0 < 20000) { sim.advance(0.05); await new Promise((q) => setTimeout(q, 4)); } sim.advance(0.4); return { d: Math.round(Math.hypot(P.x - x, P.z - z)), wet: P.swimming || sim.garage.riding, in: W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6) }; };
    for (const q of QUESTS) if (q.x !== undefined && ['trail606', 'dibs', 'buoys', 'rings', 'sprint'].includes(q.id)) { const g = await go(q.x, q.z); res[q.id] = { ...g, o: prompt_() }; }
    for (const id of ['northpond', 'southpond', 'northbeach', 'lilypool', 'belmontharbor', 'diverseyharbor', 'cortland']) { const q = PLACES.find((v) => v.id === id); res[id] = { ...(await go(q.x, q.z, true)), seen: sim.store.data.places.includes(id) }; }
    return res;
  });
  const jobs = ['trail606', 'dibs', 'buoys', 'rings', 'sprint'];
  t.ok(jobs.every((k) => r[k].d < 7 && !r[k].wet && !r[k].in), `markers of the five jobs lead to their start: ${jobs.map((k) => `${k} ${r[k].d} m${r[k].o ? ` "${r[k].o}"` : ''}`).join(', ')}`);
  const wet = Object.keys(r).filter((k) => !jobs.includes(k));
  t.ok(wet.every((k) => !r[k].wet && !r[k].in && r[k].seen), `teleporting to a pond, harbor or beach ends on its shore: ${wet.map((k) => `${k} ${r[k].d} m${r[k].wet ? ' WET' : ''}${r[k].seen ? '' : ' NOT COUNTED'}`).join(', ')}`);
  t.end(errs);
  await b.close();
})();
