// Plan of a piece of the city: ground, water (paler is shallower), decks, solids; heights printed on a grid.   node .v2/tools/fishing/go.mjs .v2/tools/fishing/map.mjs out.png x0 z0 x1 z1 [pixels per metre] [date]
import { boot } from '@/tests/sim/boot.mjs';
import { Plan } from './plan.mjs';
const [out, ...n] = process.argv.slice(2), [x0, z0, x1, z1, k = 8] = n.slice(0, 5).map(Number), time = n[5] ?? '2026-12-23T18:00:00-06:00';
const s = await boot({ radius: 260, time }); await s.put((x0 + x1) / 2, (z0 + z1) / 2); s.run(0.5);
const W = s.world, P = new Plan(x0, z0, x1, z1, k).world(W).grid(10); P.save(out);
for (let z = z0; z <= z1; z += (z1 - z0) / 12) console.log(`${z.toFixed(0).padStart(6)} ${Array.from({ length: 16 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 15, q = W.surface(x, z), f = W.floor(x, z, 1e4); return `${q.water ? '~' : ' '}${(q.water && f.kind === 'water' ? q.y : f.y).toFixed(2)}`.padStart(7); }).join('')}`);
process.exit(0);
