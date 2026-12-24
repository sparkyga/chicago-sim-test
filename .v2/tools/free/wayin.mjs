// How does a player get into a closed place?   wayin.mjs x,z,y SIZE [more spots]
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, REAL, Walker } from '@/tests/sim/ways.mjs';
const [size, ...spots] = process.argv.slice(2), S = +size, s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, n = Math.round(S / CELL);
for (const p of spots) {
  const [x, z, y] = p.split(',').map(Number); await load(s, x, z, Math.min(170, S));
  const F = new Field(Math.floor(x - S / 2), Math.floor(z - S / 2), n, n); F.tile(W, F.x0, F.z0, S); F.done(); F.spread(F.streets());
  const w = new Walker(s), P = w.P, p0 = F.find(x, y, z, 1), inside = new Set([p0]), q = [p0], got = [];
  for (let h = 0; h < q.length; h++) { const a = F.at(q[h]), e = F.height(q[h]); for (const d of [1, -1, F.nx, -F.nx]) for (const r of F.all(a + d)) if (!inside.has(r) && !F.state(r) && Math.abs(F.height(r) - e) < 0.6 && F.flags(r) & REAL) { inside.add(r); q.push(r); } }
  const tried = new Set(); let k = 0;
  for (const r of q) { const a = F.at(r), i = a % F.nx, j = Math.floor(a / F.nx); for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const c = (j + v) * F.nx + i + u; if (i + u < 0 || j + v < 0 || i + u >= F.nx || j + v >= F.nz) continue; for (const o of F.all(c)) if (F.state(o) === 1 && !tried.has(o) && F.flags(o) & REAL && Math.abs(F.height(o) - F.height(r)) < 9) { tried.add(o); if (k++ % 3) continue;
    for (const run of [false, true]) { w.put(F.x(F.at(o)), F.height(o), F.z(F.at(o))); w.slow = run ? 1 : 0; let how = ''; const tx = F.x(a), tz = F.z(a); for (let t = 0; t < 2.6; t += 1 / 30) { w.step(Math.atan2(P.x - tx, P.z - tz), run); if (P.climb) how = `${P.climb.kind} over ${(P.climb.edge[1]).toFixed(2)}, rise ${P.climb.rise.toFixed(2)}`; if (w.firm) { const e = F.find(P.x, P.y, P.z); if (e >= 0 && inside.has(e)) { got.push([F.x(F.at(o)).toFixed(1), F.z(F.at(o)).toFixed(1), F.height(o).toFixed(2), '->', P.x.toFixed(1), P.z.toFixed(1), P.y.toFixed(2), how, run ? 'run' : 'walk'].join(' ')); break; } } } } } } }
  console.log(p, `${inside.size} places, ${tried.size} starts around, ${got.length} got in`); for (const g of got.filter((_, i) => i % Math.ceil(got.length / 14) === 0)) console.log('   ', g);
}
process.exit(0);
