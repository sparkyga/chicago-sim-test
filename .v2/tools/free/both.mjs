// Places that one run of the sweep calls open and another one closed: does the real player get home on the way the first one knows?   both.mjs OPENRUN x,z,y ...
import { readFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, follow, load, PEN, search, Walker } from '@/tests/sim/ways.mjs';
const [run, ...at] = process.argv.slice(2), s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, w = new Walker(s), S = 260;
for (const e of at) {
  const [x, z, y] = e.split(',').map(Number); await load(s, x, z, 190);
  for (const [dx, dz] of [[0, 0], [0.25, 0.25]]) {
    const F = new Field(Math.floor(x - S / 2) + dx, Math.floor(z - S / 2) + dz, S / CELL, S / CELL); F.tile(W, F.x0, F.z0, S); F.done(); F.spread(F.streets());
    let p = -1, d = 9; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) for (const q of F.all(F.cell(x + u * CELL, z + v * CELL))) { const h = Math.hypot(u, v) * CELL + Math.abs(F.height(q) - y); if (h < d) { d = h; p = q; } }
    const st = F.state(p); let out = ''; if (st === 1) { const r = follow(F, w, p, 60); out = `follow ${r.ok ? 'gets home' : `ends at ${r.at.map((v) => v.toFixed(2)).join(',')} with ${r.left} steps left`}, ${F.steps(p)} steps`; }
    const r = search(F, w, p, 3000); console.log(e, `grid ${dx}: state ${st} height ${F.height(p)}; ${out}; search ${r.path ? `out in ${r.time.toFixed(0)} s after ${r.tried} by ${r.path.map((m) => m.how).filter(Boolean).join('+') || 'foot'} at ${r.path.at(-1).x.toFixed(1)},${r.path.at(-1).y.toFixed(1)},${r.path.at(-1).z.toFixed(1)}` : `no way, ${r.tried} tried${r.all ? ', all' : ''}`}`);
  }
}
process.exit(0);
