// What stands around a spot: how far the walls are and how high, in eight directions, and where one gets to from there.   walls.mjs RUN [count] | x,y,z ...
import { readFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
const a = process.argv.slice(2), O = process.env.OUT; let L = [];
if (a[0].includes(',')) L = a.map((e) => e.split(',').map(Number)); else { const all = [0, 1, 2, 3].flatMap((i) => JSON.parse(readFileSync(`${O}/ways/${a[0]}.ladders.${i}.json`)).shut); console.log(all.length, 'shut,', all.filter((c) => c.wet).length, 'wet,', all.filter((c) => !c.gap).length, 'seen by the grid'); const l = all.filter((c) => !c.wet), n = Number(a[1] ?? 20); L = l.filter((_, i) => i % Math.ceil(l.length / n) === 0).map((c) => (c.spots ? c.spots[0] : [c.x, c.y, c.z])); }
const s = await boot({ radius: 250, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P, C = W.collision;
for (const [x, y, z] of L) {
  await load(s, x, z, 90); const out = [];
  for (let k = 0; k < 8; k++) { const dx = Math.cos(k * 0.7854), dz = Math.sin(k * 0.7854); let d = 0, top = null; for (; d < 3 && top === null; d += 0.05) { const u = x + dx * d, v = z + dz * d, h = C.tops(u, v, 0.02, y + 0.6, 200); if (h.length) top = Math.max(...h); else { const g = W.surface(u, v); if (g.y > y + 0.6 && !g.water) top = -g.y; } } out.push(top === null ? 'open' : `${d.toFixed(2)}m ${top < 0 ? 'ground ' : ''}+${(Math.abs(top) - y).toFixed(1)}`); }
  w.put(x, y, z); const g = W.surface(x, z); console.log(`${x},${y},${z} ${g.water ? 'water' : 'cls ' + g.cls} roof ${W.ceiling(x, z, y + 0.9) > 1e6 ? 'none' : (W.ceiling(x, z, y + 0.9) - y).toFixed(1)}: ${out.join(' | ')}`);
}
process.exit(0);
