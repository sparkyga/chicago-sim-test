// What hangs over a line and stands beside it: for a way of points, the ground or water, the lowest thing overhead, and how far walls are to both sides at a height.
//   node .v2/tools/plane/run.mjs .v2/tools/plane/bridges.mjs name height x,z x,z ...      (name only keeps parallel runs apart)
import { boot } from '@/tests/sim/boot.mjs';
const [, H0, ...pts] = process.argv.slice(2), H = Number(H0), way = pts.map((p) => p.split(',').map(Number)), s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world;
let was = '', from = 0, d = 0; const out = [];
for (let i = 1; i < way.length; i++) {
  const [a, b] = [way[i - 1], way[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
  for (let k = 0; k < l; k += 2.5) {
    const x = a[0] + ux * k, z = a[1] + uz * k; if (k % 150 < 2.5) await s.put(x, z);
    const g = W.surface(x, z), top = W.ceiling(x, z, g.y + 0.8), side = (q) => { let r = 0; while (r < 60 && !W.collision.blocked(x - uz * r * q, z + ux * r * q, g.y + H - 1, g.y + H + 1)) r += 1; return r; };
    out.push({ d: d + k, x, z, y: g.y, wet: g.water, top: top - g.y, l: side(-1), r: side(1) });
  }
  d += l;
}
let low = null; for (const p of [...out, { top: Infinity }]) { if (p.top < 40) { low ??= { a: p, h: 1e9 }; low.h = Math.min(low.h, p.top); low.b = p; } else if (low) { console.log(`overhead from ${low.a.d.toFixed(0)} to ${low.b.d.toFixed(0)} m at (${low.a.x.toFixed(0)}, ${low.a.z.toFixed(0)}): ${low.h.toFixed(1)} m of air`); low = null; } }
for (let i = 0; i < out.length; i += 16) { const q = out.slice(i, i + 16); console.log(`${q[0].d.toFixed(0).padStart(5)} m (${q[0].x.toFixed(0)}, ${q[0].z.toFixed(0)}) ground ${q[0].y.toFixed(1)} ${q[0].wet ? 'water' : 'land '} free at ${H} m: left ${Math.min(...q.map((p) => p.l))} right ${Math.min(...q.map((p) => p.r))}`); }
process.exit(0);
