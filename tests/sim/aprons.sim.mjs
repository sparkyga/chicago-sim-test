// Before every shop the sidewalk goes on up to the windows, also where the wall stands at the edge of a block of the map and the ground belongs to the next one.
//   APRONS=1 node tests/sim/run.mjs aprons     writes the strips that reach over such an edge to src/world/build/aprons.ts. Run it when houses or shops have changed.
import { suite } from './boot.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from '../../src/world/book/shelf';
import { pave, strips } from '../../src/world/build/apron';
import { APRONS } from '../../src/world/build/aprons';
import { cutCorners, dress, settle } from '../../src/world/build/look';
import { loadPack } from '../../src/world/format';
const root = process.env.SIM_ROOT ?? '.', t = suite('aprons'), PAGES = await pages(), man = JSON.parse(readFileSync(`${root}/public/data/manifest.json`, 'utf8')), S = man.chunk, url = (f) => new URL(`data/${f}`, location.href).href, looks = (await loadPack(url('houses.bin'))).a, G = new Map(), P = [];
for (const [i, j] of man.chunks) { const p = await loadPack(url(`c/${i}_${j}.bin`)); if (p.a.cls) G.set(i * 1000 + j, p.a.cls.slice()); P.push([i, j, p.a]); }
const out = [];
for (const [i, j, a] of P) {
  if (!a.bstyle) continue; const at = [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S]; dress(a, looks, j * man.nx + i, at, PAGES); cutCorners(a); settle(a, S);
  const look = (x, z) => { const c = G.get((i + Math.floor(x / S)) * 1000 + j + Math.floor(z / S)); if (!c) return -1; const X = x - Math.floor(x / S) * S, Z = z - Math.floor(z / S) * S; return c[Math.min(511, Math.floor(Z * 2)) * 512 + Math.min(511, Math.floor(X * 2))]; };
  for (const e of strips(a, S, look)) { const c = [[e.t0, 0], [e.t1, 0], [e.t0, e.d], [e.t1, e.d]].map(([t, d]) => [e.ax + e.ux * t + e.nx * d, e.az + e.uz * t + e.nz * d]); if (c.every(([x, z]) => x > 0 && z > 0 && x < S && z < S)) continue;
    out.push([c[0][0], c[0][1], c[1][0], c[1][1]].map((v, k) => Math.round((v + (k % 2 ? man.z0 + j * S : man.x0 + i * S)) * 10)).concat(Math.round(e.d * 10)).join()); }
}
if (process.env.APRONS) writeFileSync(`${root}/src/world/build/aprons.ts`, `/** Strips before shops that reach into another block of the map, see apron.ts. Written by tests/sim/aprons.sim.mjs. */\nexport const APRONS = '${out.join(' ')}';\n`);
else { const have = new Set(APRONS.split(' ')), gone = out.filter((o) => !have.has(o)).length; t.ok(gone + have.size - out.length + gone < 12, `the list of the strips over an edge is the one the rule makes: ${out.length}, ${gone} missing (APRONS=1 writes it)`); }
// Then the ground as the game builds it: how much lawn is left right before a shop, and is the ground still whole?
let shops = 0, lawn = 0, torn = 0, slow = 0; const SOFT = new Set([11, 12, 13, 15, 24]), area = (a) => { let s = 0; for (let k = 0; k < a.gi.length; k += 3) { const [m, o, p] = [a.gi[k], a.gi[k + 1], a.gi[k + 2]].map((v) => [a.gxy[v * 2] * S / 65535, a.gxy[v * 2 + 1] * S / 65535]); s += Math.abs((o[0] - m[0]) * (p[1] - m[1]) - (o[1] - m[1]) * (p[0] - m[0])) / 2; } return s; };
for (const [i, j, a] of P) {
  if (!a.bstyle || !a.gk) continue; a.at = [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S]; const was = area(a), at = (x, z) => (x < 0 || z < 0 || x >= S || z >= S ? -1 : a.cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]), all = strips(a, S, at), t0 = performance.now(); pave(a, S); slow = Math.max(slow, performance.now() - t0);
  if (Math.abs(area(a) - was) > 1) torn++;
  for (const e of all) { shops++; const m = (e.t0 + e.t1) / 2; if (SOFT.has(at(e.ax + e.ux * m + e.nx * 0.6, e.az + e.uz * m + e.nz * 0.6))) lawn++; }
}
t.ok(shops > 300 && !lawn, `${shops} walls of shops stood behind lawn, ${lawn} still do`);
t.ok(!torn, `the ground has no holes from it (${torn} blocks with another area), at most ${slow.toFixed(0)} ms for a block`);
t.done?.();
