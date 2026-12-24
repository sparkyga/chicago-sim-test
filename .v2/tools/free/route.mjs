// The way the flood found from a place, step by step where it changes height, and how far the real player follows it.   route.mjs SWEEPFILE x,y,z ...
import { readFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, follow, load, MORE, REAL, WET, Walker } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, w = new Walker(s), S = 260;
for (const a of process.argv.slice(2)) {
  const [x, y, z] = a.split(',').map(Number); await load(s, x, z, 180);
  const F = new Field(Math.floor(x - S / 2), Math.floor(z - S / 2), S / CELL, S / CELL); F.tile(W, F.x0, F.z0, S); F.done(); const st = F.streets(); F.spread(st);
  let p = F.find(x, y, z, 1.4); console.log(`${a}: place ${p < 0 ? 'none' : `${F.height(p).toFixed(2)} state ${F.state(p)} steps ${F.steps(p)}`}`); if (p < 0) continue;
  const next = (p) => { const c = F.at(p), h = F.height(p) * 100, o = F.over(p), wet = F.flags(p) & WET; let b = -1, d = F.steps(p); for (const k of [1, -1, F.nx, -F.nx]) for (const q of F.all(c + k)) { const e = F.steps(q), g = F.height(q) * 100, m = Math.max(h, g) + 180; if (F.state(q) === 1 && e < d && g - h <= (wet ? 165 : 108) && m <= F.over(q) && (g <= h || m <= o)) { d = e; b = q; } } return b; };
  let n = 0, out = []; for (let q = p, l = null; q >= 0 && n < 4000; q = next(q), n++) { const g = F.height(q); if (l === null || Math.abs(g - l) > 0.3 || n % 60 === 0) out.push(`${n}: ${F.x(F.at(q)).toFixed(1)}, ${F.z(F.at(q)).toFixed(1)} at ${g.toFixed(2)}${F.flags(q) & REAL ? '' : ' rim'}${q < F.N ? '' : ' under'}`); l = g; }
  console.log(`   ${n} steps`, out.slice(0, 60).join(' | '));
  const r = follow(F, w, p, 1e4); console.log('   follow', r.ok, r.t.toFixed(0), 's', r.ok ? '' : `halts at ${r.at.map((v) => v.toFixed(2))} left ${r.left}`);
}
process.exit(0);
