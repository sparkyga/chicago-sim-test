// Can a visitor get into an enclosure of the zoo? The real player searches a way in from where people are let out of it.   pens.mjs PART PARTS [places to try]
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, search, Walker } from '@/tests/sim/ways.mjs';
import { ASHORE, LET_OUT, PENS } from '@/src/landmarks/zoo/pens';
import { inRing } from '@/src/world/collision';
const s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, w = new Walker(s), [part, parts, most = 1500] = process.argv.slice(2).map(Number);
for (const [id, [x, z]] of Object.entries({ ...LET_OUT, ...ASHORE }).filter((_, i) => i % parts === part)) {
  const R = PENS[id].ring, r = new Float32Array(R.flat()), X = R.map((p) => p[0]), Z = R.map((p) => p[1]), x0 = Math.min(x, ...X) - 15, z0 = Math.min(z, ...Z) - 15, S = Math.max(Math.max(x, ...X) + 15 - x0, Math.max(z, ...Z) + 15 - z0);
  await load(s, x0 + S / 2, z0 + S / 2, Math.min(170, S * 0.75));
  const F = new Field(Math.floor(x0), Math.floor(z0), Math.ceil(S / CELL), Math.ceil(S / CELL)); F.tile(W, F.x0, F.z0, S + 1); F.done();
  let inside = 0; for (let a = 0; a < F.N; a++) if (inRing(r, F.x(a), F.z(a))) for (const p of F.all(a)) { F.mark(p, 1); inside++; }
  const p0 = F.find(x, W.surface(x, z).y, z, 1.5), q = p0 < 0 ? null : search(F, w, p0, most);
  console.log(`${id}: ${inside} places inside; ${!q ? 'no start' : q.path ? `a way in: ${q.path.slice(-3).map((m) => `(${m.x.toFixed(1)}, ${m.z.toFixed(1)}, ${m.y.toFixed(1)}${m.how ? ` ${m.how}` : ''})`).join(' ')}` : `no way in, ${q.tried} places tried${q.all ? ', all' : ''}`}`);
}
process.exit(0);
