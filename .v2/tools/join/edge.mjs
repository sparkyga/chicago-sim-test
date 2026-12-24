// Cross-section of a crossing: height and class outwards from the walk, and what is solid there.   node .v2/tools/go.mjs .v2/tools/join/edge.mjs halsted -25 1
import { boot } from '../../../tests/sim/boot.mjs';
import { WAY } from '../../../src/landmarks/exteriors/river';
import { spot, top } from '../../../src/landmarks/exteriors/crossings';
const s = await boot({ settings: { life: 0 }, radius: 150 }), W = s.world;
for (let k = 0; k + 2 < process.argv.slice(2).length; k += 3) {
  const [n, q, d] = [process.argv[2 + k], +process.argv[3 + k], +process.argv[4 + k]], w = WAY[n]; await s.put(...spot(w, q, 0)); s.run(1); console.log(n, q, d, 'top', top(w, Math.max(0, q)).toFixed(2));
  for (const e of [-1.5, 0, 1.5]) { const l = []; for (let o = (d < 0 ? w.road[0] : w.road[1]) + d * 0.6, i = 0; i < 24; i++, o += d * 0.4) { const [x, z] = spot(w, q + e, o), y0 = top(w, Math.max(0, q)), f = W.floor(x, z, y0 + 1); l.push(`${o.toFixed(1)}:${f.y.toFixed(1)}${W.collision.blocked(x, z, f.y + 0.4, f.y + 1.2) ? '#' : ''}${f.kind[0]}`); } console.log(` ${q + e}`, l.join(' ')); }
  const [x, z] = spot(w, q, (d < 0 ? w.road[0] : w.road[1]) + d * 4); console.log(' at', x.toFixed(1), z.toFixed(1)); for (const [X, Z] of [[x, z]]) for (const c of W.chunks.values()) for (const g of c.solids.segs) { const m = Math.hypot((g.ax + g.bx) / 2 - X, (g.az + g.bz) / 2 - Z); if (m < 9) console.log('  seg', [g.ax, g.az, g.bx, g.bz, g.y0, g.y1].map((v) => v.toFixed(1)).join(' ')); }
}
process.exit(0);
