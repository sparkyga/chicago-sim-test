// What the triangles in the ballpark are, with the player at bat.   URL=… node .v2/tools/weight/bat.cjs
process.argv[1] = 'batting.cjs'; const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const { b, p } = await open({ w: 640, h: 360, save: { tutorial: true }, before: require('./noop.cjs') });
  p.on('console', (m) => { if (m.text().startsWith('#')) console.log(m.text()); }); const t0 = Date.now();
  const r = await p.evaluate(async () => {
    const plan = await import('/src/landmarks/wrigley/plan.ts'), P = sim.player, [x, z] = plan.fromHome(-1.2, 1.5); console.log('# in ' + performance.now()); await sim.teleport(x, z, 0); console.log('# there ' + performance.now()); P.y = plan.at ? P.y : 0; sim.advance(1.5); for (let i = 0; i < 20; i++) { sim.advance(0.1); sim.draw(); }
    console.log('# drawn ' + performance.now()); const label = document.querySelector('.prompt span')?.textContent; tap('KeyE'); sim.advance(3); sim.draw(); const out = [];
    const on = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const add = (root, id) => root.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, c = g.index ? g.index.count : g.getAttribute('position').count, n = g.isInstancedBufferGeometry ? g.instanceCount : 1; out.push([id, o.name || o.parent?.name || o.type, Math.round(c / 3), n, Math.round(c / 3 * n), on(o), Math.round(Math.min(c, g.drawRange.count) / 3 * n), o.material.name || o.material.type]); });
    for (const [id, s] of sim.game.sites.live) if (id.startsWith('wrigley') && s.root) add(s.root, id);
    for (const c of sim.stage.scene.children) if (c.name === 'ballgame' || c.name === 'batting') add(c, c.name);
    const waste = [];
    for (const [id, s] of sim.game.sites.live) if (id.startsWith('wrigley') && s.root) s.root.traverse((o) => { if (!o.isMesh || !o.geometry.index) return; const g = o.geometry, P = g.attributes.position.array, I = g.index.array, seen = new Map(), k = (i) => [0, 1, 2].map((e) => Math.round(P[i * 3 + e] * 500)).join(); let zero = 0, dup = 0, back = 0, tiny = 0, low = 0;
      for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], u = [0, 1, 2].map((e) => P[b + e] - P[a + e]), v = [0, 1, 2].map((e) => P[c + e] - P[a + e]), A = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; if (A < 1e-7) { zero++; continue; } if (A < 2e-4) tiny++;
        const q = [k(I[t]), k(I[t + 1]), k(I[t + 2])], r = q.indexOf([...q].sort()[0]), f = [q[r], q[(r + 1) % 3], q[(r + 2) % 3]].join('|'), w = [q[r], q[(r + 2) % 3], q[(r + 1) % 3]].join('|'); if (seen.has(f)) dup++; if (seen.has(w)) back++; seen.set(f, 1); }
      waste.push([id, I.length / 3, 'zero', zero, 'dup', dup, 'back', back, 'tiny', tiny, o.material.name]); });
    return { waste: waste.filter((w) => w[1] > 1000), label, act: sim.game.act?.title, all: out.reduce((s, e) => s + e[4], 0), out: out.sort((a, b) => b[4] - a[4]).slice(0, 60) };
  });
  console.log(r.label, r.act, r.all); for (const e of r.out) console.log(e.join(' ')); for (const w of r.waste) console.log(w.join(' ')); await b.close();
})();
