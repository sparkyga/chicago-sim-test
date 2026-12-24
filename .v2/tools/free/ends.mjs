// Where a walker home came to a halt: what is around, where the way went on, and whether the real player finds a way from there.   ends.mjs x,y,z ...
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, search, Walker, REAL } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P, S = 180;
for (const a of process.argv.slice(2)) {
  const [x, y, z] = a.split(',').map(Number); await load(s, x, z, 150);
  const F = new Field(Math.floor(x - S / 2), Math.floor(z - S / 2), S / CELL, S / CELL); F.tile(W, F.x0, F.z0, S); F.done(); F.spread(F.streets());
  const p = F.find(x, y, z, 1.4), near = W.collision.near(x, z, 0.8).map((q) => `prism ${q.style} ${q.z0.toFixed(1)}..${q.z1.toFixed(1)}${q.roof ? ' roof' : ''}`), posts = W.collision.posts.near(x, z, 0.8, []).map((q) => `post r${q.r.toFixed(2)} ${q.y0.toFixed(1)}..${q.y1.toFixed(1)}`), segs = W.collision.segs.near(x, z, 0.8, []).map((q) => `seg ${q.y0.toFixed(1)}..${q.y1.toFixed(1)}`);
  let nx = null; if (p >= 0) { let d = F.steps(p); for (const k of [1, -1, F.nx, -F.nx]) for (const q of F.all(F.at(p) + k)) if (F.state(q) === 1 && F.steps(q) < d) { d = F.steps(q); nx = q; } }
  console.log(`${a}: place ${p < 0 ? 'none' : `${F.height(p).toFixed(2)}, ${F.steps(p)} steps from the street`}, next ${nx === null ? '-' : `${(F.x(F.at(nx)) - x).toFixed(1)}, ${(F.z(F.at(nx)) - z).toFixed(1)} at ${F.height(nx).toFixed(2)} ${F.flags(nx) & REAL ? '' : 'rim'}`}; around: ${[...near, ...posts, ...segs].join('; ') || 'nothing'}`);
  w.put(x, y, z); let far = 0; for (let k = 0; k < 8; k++) { w.put(x, y, z); w.slow = 0; for (let t = 0; t < 1.5; t += 1 / 30) { w.step((k * Math.PI) / 4, false); far = Math.max(far, Math.hypot(P.x - x, P.z - z)); } }
  if (p >= 0) { F.vis.fill(0); F.xv.fill(0); for (const q of F.streets()) F.mark(q, 1); const r = search(F, w, p, 900); console.log(`   gets ${far.toFixed(1)} m in some direction; ${r.path ? `reaches the street in ${r.time.toFixed(0)} s${r.path.some((m) => m.how) ? ` by ${[...new Set(r.path.map((m) => m.how).filter(Boolean))].join('+')}` : ''}` : `does not reach the street (${r.tried} places tried${r.all ? ', all' : ''})`}`); } else console.log(`   gets ${far.toFixed(1)} m in some direction`);
}
process.exit(0);
