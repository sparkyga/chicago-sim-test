// Two houses side by side that look the same and are no row. Started by tests/tools/twins.mjs.
import { census } from './census.mjs';
const box = (process.env.BOX ?? '-99999,-99999,99999,99999').split(',').map(Number), A = (await census()).filter((h) => h.front && !['garage', 'deck', 'canopy'].includes(h.kind) && h.front.x > box[0] && h.front.x < box[2] && h.front.z > box[1] && h.front.z < box[3] && h.H > 5);
const far = (p, q) => Math.max(...p.map((v, i) => Math.abs(v - q[i]))), G = new Map(), key = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`; for (const h of A) { const k = key(h.front.x, h.front.z); (G.get(k) ?? G.set(k, []).get(k)).push(h); }
let n = 0; const out = [];
for (const a of A) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const b of G.get(key(a.front.x + i * 20, a.front.z + j * 20)) ?? []) {
  if (a === b || a.front.x + a.front.z * 1e-3 >= b.front.x + b.front.z * 1e-3) continue; const f = a.front, g = b.front, d = Math.hypot(f.x - g.x, f.z - g.z);
  if (d > (f.L + g.L) / 2 + 3.5 || f.nx * g.nx + f.nz * g.nz < 0.9 || Math.abs((g.x - f.x) * f.nx + (g.z - f.z) * f.nz) > 5) continue; n++;
  const K = a.K, Q = b.K; if (K.row && K.row === Q.row) continue; const hue = far(a.paint, b.paint); if (a.made || b.made || a.kind !== b.kind || a.pitched !== b.pitched || (process.env.LOOSE ? hue > 16 || K.top !== Q.top : hue > 26 || K.win !== Q.win || K.top !== Q.top || K.bay !== Q.bay || K.head !== Q.head || a.n !== b.n || K.trim !== Q.trim)) continue;
  out.push([a, b, hue]);
}
console.log(`${n} pairs side by side, ${out.length} alike`); for (const [a, b, h] of out) console.log(`${a.front.x.toFixed(1)},${a.front.z.toFixed(1)} ${a.page ? 'page' : 'rule'} | ${b.front.x.toFixed(1)},${b.front.z.toFixed(1)} ${b.page ? 'page' : 'rule'} | ${a.kind} ${a.n} floors, hue ${h}, ${a.year || '?'} ${b.year || '?'}`);
process.exit(0);
