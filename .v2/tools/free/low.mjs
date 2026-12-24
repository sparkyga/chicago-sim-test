// What closes a waterway to boats: decks too low, by place, with the height of their underside over the water; and which waters hang together for each boat.
import { boot } from '@/tests/sim/boot.mjs';
import { load } from '@/tests/sim/ways.mjs';
import { Water, GRID } from '@/tests/sim/afloat.mjs';
const s = await boot({ radius: 330, settings: { life: 0 } }), W = s.world, S = 240, [a0, , b0, b1] = W.span, low = [], comps = new Map();
const tiles = []; for (let z = b0; z < b1; z += S) for (let x = a0; x < 2500; x += S) { let wet = 0, dry = 0; for (let v = 0; v < S; v += 10) for (let u = 0; u < S; u += 10) if (W.inPlay(x + u, z + v)) W.surface(x + u, z + v).water ? wet++ : dry++; if (wet > 2 && dry > 2) tiles.push([x, z]); }
for (const [x0, z0] of tiles) {
  await load(s, x0 + S / 2, z0 + S / 2, 180);
  for (let z = z0; z < z0 + S; z += 1.5) for (let x = x0; x < x0 + S; x += 1.5) { if (!W.inPlay(x, z)) continue; const q = W.surface(x, z); if (!q.water) continue; let under = 1e9; const c = W.ceiling(x, z, q.y - 1.5); if (c - q.y < 3.2) under = c - q.y; if (under < 3.2) { const e = low.find((l) => Math.hypot(l.x - x, l.z - z) < 14); if (e) { e.n++; e.min = Math.min(e.min, under); e.max = Math.max(e.max, under); } else low.push({ x, z, n: 1, min: under, max: under, cls: q.cls }); } }
}
for (const l of low.sort((a, b) => b.n - a.n)) if (l.n > 2) console.log(`(${l.x.toFixed(0)}, ${l.z.toFixed(0)}) class ${l.cls}: ${l.n} cells, underside ${l.min.toFixed(2)} to ${l.max.toFixed(2)} m over the water`);
process.exit(0);
