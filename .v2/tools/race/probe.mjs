// Ground class, water (~) and depth or height on a grid:   node .v2/tools/race/go.mjs .v2/tools/race/probe.mjs x0 z0 x1 z1 step
import { boot } from '@/tests/sim/boot.mjs';
const s = await boot({ settings: { life: 0 } }), W = s.world, [x0, z0, x1, z1, d] = process.argv.slice(2).map(Number);
await s.put((x0 + x1) / 2, (z0 + z1) / 2);
for (let z = z0; z <= z1; z += d) console.log(String(z).padStart(7), Array.from({ length: Math.floor((x1 - x0) / d) + 1 }, (_, i) => { const x = x0 + i * d, q = W.surface(x, z); return `${String(q.cls).padStart(2)}${q.water ? '~' : ' '}${(q.water ? W.depth(x, z, q.cls) : W.floor(x, z, 1e4).y).toFixed(1).padStart(4)}`; }).join(' '));
process.exit(0);
