// Houses whose front looks over the edge of a block of the map, or stands beyond it, need to know the ground there: their steps, porches and walks lie in the next block.
//   BORDERS=1 node tests/sim/run.mjs borders     writes what the ground is there to src/world/build/borders.ts. Run it when the tiles or the front walls of houses have changed.
import { suite } from './boot.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from '../../src/world/book/shelf';
import { cutCorners, dress, lookOf, settle } from '../../src/world/build/look';
import { DIGITS, LONG } from '../../src/world/build/border';
import { BORDERS } from '../../src/world/build/borders';
import { inRing } from '../../src/world/collision';
import { loadPack } from '../../src/world/format';
const root = process.env.SIM_ROOT ?? '.', t = suite('borders'), PAGES = await pages(), man = JSON.parse(readFileSync(`${root}/public/data/manifest.json`, 'utf8')), S = man.chunk, url = (f) => new URL(`data/${f}`, location.href).href, looks = (await loadPack(url('houses.bin'))).a, G = new Map();
const outline = (a, b, dx = 0, dz = 0) => { const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1]; return Float32Array.from(a.vxy.subarray(s * 2, e * 2), (v, i) => v * 0.01 + S / 2 + (i % 2 ? dz : dx)); }, box = (r) => { const x = r.filter((_, i) => !(i % 2)), z = r.filter((_, i) => i % 2); return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; };
for (const [i, j] of man.chunks) { const { a } = await loadPack(url(`c/${i}_${j}.bin`)); G.set(`${i},${j}`, { i, j, a, cls: a.cls?.slice(), rings: Array.from(a.bstyle ?? [], (_, b) => outline(a, b)) }); }
/** Kind of ground anywhere, in metres from the corner of a block. */
const ground = (i, j, x, z) => { const u = Math.floor(x / S), v = Math.floor(z / S), c = G.get(`${i + u},${j + v}`)?.cls; return c ? c[Math.min(511, Math.floor((z - v * S) * 2)) * 512 + Math.min(511, Math.floor((x - u * S) * 2))] : -1; };
const paved = (k) => k < 0 || k >= 1 && k <= 6 || k === 9, home = (a, b) => a.bstyle[b] >= 1 && a.bstyle[b] <= 6 && !(a.bflag[b] & 21), out = [];
for (const { i, j, a } of G.values()) {
  if (!a.bstyle) continue; const need = [0, 1, 2, 3].map(() => new Uint8Array(LONG)); dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES);
  for (let b = 0; b < a.bstyle.length; b++) {
    if (!home(a, b)) continue; const s = a.rv0[a.pr0[a.bp0[b]]], r = outline(a, b), m = r.length / 2;
    for (let q = 0; q < m; q++) {
      if ((a.vf[s + q] & 7) !== 6) continue; const n = (q + 1) % m, x = r[q * 2], z = r[q * 2 + 1], l = Math.hypot(r[n * 2] - x, r[n * 2 + 1] - z), ux = (r[n * 2] - x) / l, uz = (r[n * 2 + 1] - z) / l; if (l < 1.2) continue;
      for (let o = -1.5; o <= l + 1.5; o += 0.4) for (let d = 0; d < 14; d += 0.4) { const X = x + ux * o - uz * d, Z = z + uz * o + ux * d, O = [-X, X - S, -Z, Z - S], k = O.findIndex((v) => v >= 0); if (k < 0) continue; if (O.filter((v) => v >= 0).length > 1) break; need[k][Math.floor((k < 2 ? Z : X) * 2)] = 1; if (paved(ground(i, j, X, Z))) break; }
    }
  }
  const [du, dv] = [[-1, 0], [1, 0], [0, -1], [0, 1]].reduce((p, [u, v]) => (p[0].push(u), p[1].push(v), p), [[], []]);
  need.forEach((N, k) => {
    if (!N.includes(1)) return; const o = G.get(`${i + du[k]},${j + dv[k]}`), other = o ? o.rings.map((r) => Float32Array.from(r, (v, q) => v + (q % 2 ? dv[k] : du[k]) * S)).map((r) => ({ r, b: box(r) })).filter(({ b }) => b[0] < S + 31 && b[1] > -31 && b[2] < S + 31 && b[3] > -31) : [];
    const A = Array.from(N, (on, u) => {
      if (!on) return null; const w = (u + 0.5) / 2; let p = 0, h = 0;
      for (; p < 40; p++) {
        const f = (p + 0.5) / 2, X = k === 0 ? -f : k === 1 ? S + f : w, Z = k === 2 ? -f : k === 3 ? S + f : w; if (paved(ground(i, j, X, Z))) break;
        if (other.some(({ r, b }) => X > b[0] && X < b[1] && Z > b[2] && Z < b[3] && inRing(r, X, Z))) { if (p > h + 1) break; h = p + 1; } // a house that begins further out ends the free ground as paving does
      }
      if (p === 40) p = DIGITS.length - 2; else if (p > 14) p -= p % 2; // far away a metre is close enough, and the list shorter
      h += h % 2;
      return [p, h];
    });
    // A single square that differs from both beside it by one is only the raster.
    for (let u = 1; u < LONG - 1; u++) if (A[u] && A[u - 1] && A[u + 1]) for (const v of [0, 1]) if (A[u][v] !== A[u - 1][v] && A[u - 1][v] === A[u + 1][v] && Math.abs(A[u][v] - A[u - 1][v]) < 2) A[u][v] = A[u - 1][v];
    let l = ''; for (let u = 0, n; u < LONG; u += n) { const K = String(A[u]); n = 1; while (u + n < LONG && n < DIGITS.length - 1 && String(A[u + n]) === K) n++; if (A[u]?.[1]) l += `!${DIGITS[A[u][1]]}`; l += (A[u] ? DIGITS[A[u][0]] : '_') + DIGITS[n]; }
    out.push([Math.round(man.x0 + (i + 0.5) * S), Math.round(man.z0 + (j + 0.5) * S), k, l.replace(/(?:_.)+$/, '')].join());
  });
}
if (process.env.BORDERS) { writeFileSync(`${root}/src/world/build/borders.ts`, `/** Written by tests/sim/borders.sim.mjs, see border.ts. */\nexport const BORDERS = '${out.join(' ')}';\n`); console.log(`${out.length} edges, ${out.join(' ').length} letters`); }
else { const have = new Set(BORDERS.split(' ')), gone = out.filter((o) => !have.has(o)).length; t.ok(gone <= 6 && have.size - out.length + gone <= 6, `the ground across the edges is the one of the map: ${out.length} edges, ${gone} missing or changed (BORDERS=1 writes it)`); }
// Then the houses there: who has a door over the ground has steps to it, as the others have.
if (!process.env.BORDERS) {
  const N = { edge: [0, 0], else: [0, 0] };
  for (const { a } of G.values()) { if (!a.bstyle) continue; cutCorners(a); settle(a, S); for (let b = 0; b < a.bstyle.length; b++) if (home(a, b)) { const r = outline(a, b), s = a.rv0[a.pr0[a.bp0[b]]], m = r.length / 2; let far = -99, L = 0; for (let q = 0; q < m; q++) if ((a.vf[s + q] & 7) === 6) { const n = (q + 1) % m, x = (r[q * 2] + r[n * 2]) / 2, z = (r[q * 2 + 1] + r[n * 2 + 1]) / 2, l = Math.hypot(r[n * 2] - r[q * 2], r[n * 2 + 1] - r[q * 2 + 1]); if (l > L) { L = l; far = Math.max(-x, x - S, -z, z - S); } } if (!L) continue; const K = lookOf(a, b), q = N[far > -4 ? 'edge' : 'else']; q[0]++; if (K.inside) q[1]++; } }
  const f = (q) => (100 * q[1]) / q[0]; t.ok(f(N.edge) < f(N.else) + 6, `${N.edge[0]} houses look over an edge, and ${f(N.edge).toFixed(1)} % of them have their steps inside, of the other ${N.else[0]} ${f(N.else).toFixed(1)} %`);
}
t.done?.();
