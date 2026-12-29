// One of the parts that tests/tools/garages.mjs starts: every garage of every so many-th tile with the walls that get a door, as in the walls of render/walls.ts, and what is before them.
import './env.mjs';
import { writeFileSync } from 'node:fs';
import { polesOf } from '../../src/world/build/alleys';
import { cutCorners, dress, settle } from '../../src/world/build/look';
import { pages } from '../../src/world/book/shelf';
import { inRing } from '../../src/world/collision';
import { loadPack } from '../../src/world/format';
import { STYLE } from '../../src/world/palette';

const [, , part, parts, file] = process.argv, man = await (await fetch('data/manifest.json')).json(), S = man.chunk, roofs = await loadPack('data/roofs.bin'), looks = { ...(await loadPack('data/houses.bin')).a, roof: roofs.a.roof, tint: Uint32Array.from(roofs.m.colours, (h) => parseInt(h, 16)) }, PAGES = await pages();
const lines = await loadPack('data/alleys.bin'), N = {}, where = [], shut = [], add = (k, x, z) => { N[k] = (N[k] ?? 0) + 1; if (x !== undefined) where.push([+x.toFixed(1), +z.toFixed(1), k]); };
for (const [i, j] of man.chunks.filter((_, k) => k % parts === Number(part))) {
  const p = await loadPack(`data/c/${i}_${j}.bin`), a = p.a; if (!a.bstyle) continue;
  dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES); cutCorners(a); settle(a, S);
  const X0 = man.x0 + i * S, Z0 = man.z0 + j * S, n = man.chunk * 2, kind = (x, z) => (x < 0 || z < 0 || x >= S || z >= S ? -1 : a.cls[Math.floor(z * 2) * n + Math.floor(x * 2)]);
  const rings = Array.from(a.bstyle, (st, b) => { const r = [], q = a.pr0[a.bp0[b]]; for (let k = a.rv0[q]; k < a.rv0[q + 1]; k++) r.push(S / 2 + a.vxy[k * 2] / 100, S / 2 + a.vxy[k * 2 + 1] / 100); return st === STYLE.CANOPY ? [] : r; });
  const P = polesOf(lines, X0, Z0, S, 0), G = a.gates;
  for (let k = 0; k < P.n; k++) for (let g = 0; g < G.length; g += 5) { const dx = P.x[k] - G[g], dz = P.z[k] - G[g + 1], out = dx * G[g + 2] + dz * G[g + 3], off = Math.abs(dz * G[g + 2] - dx * G[g + 3]); if (out > 0 && out < 2.6 && off < G[g + 4] - 0.1) { add('poles before a garage door', X0 + P.x[k], Z0 + P.z[k]); shut.push([X0 + G[g] + G[g + 2], Z0 + G[g + 1] + G[g + 3], G[g + 4] + 0.3].map((v) => Math.round(v * 10) / 10)); break; } }
  for (let b = 0; b < a.bstyle.length; b++) if (a.bstyle[b] === STYLE.GARAGE && !(a.bflag[b] & 16)) {
    const r = rings[b], m = r.length / 2, D = []; let edge = false, area = 0; for (let k = 0; k < m; k++) { const l = (k + 1) % m; area += r[k * 2] * r[l * 2 + 1] - r[l * 2] * r[k * 2 + 1]; } area = Math.abs(area / 2);
    const s = a.rv0[a.pr0[a.bp0[b]]]; if (area < 16) { add('sheds'); continue; }
    for (let k = 0; k < m; k++) {
      const l = (k + 1) % m, dx = r[l * 2] - r[k * 2], dz = r[l * 2 + 1] - r[k * 2 + 1], L = Math.hypot(dx, dz); if (L <= 2.2) continue; const nx = -dz / L, nz = dx / L, x = r[k * 2] + dx / 2, z = r[k * 2 + 1] + dz / 2;
      let to = 0.25, wall = 9; while (to < 9) { const c = kind(x + nx * to, z + nz * to); if (c < 0) edge = true; if (c >= 1 && c <= 5) break; if (wall > 8 && rings.some((q, o) => o !== b && q.length && Math.abs(q[0] - x) < 60 && Math.abs(q[1] - z) < 60 && inRing(q, x + nx * to, z + nz * to))) wall = to; to += 0.25; }
      D.push({ L, to, wall, door: (a.vf[s + k] & 3) >= 2 && L > 3.2, x, z });
    }
    add('garages'); const has = D.filter((d) => d.door), x = X0 + r[0], z = Z0 + r[1]; if (edge) { add('at the edge of a tile'); continue; }
    if (!has.length) add(D.some((d) => d.to < 6 && d.wall > d.to) ? 'without a door, though paving is near' : 'without a door, no paving near', x, z);
    else if (!has.some((d) => d.to < 6 && d.wall > d.to)) add(D.some((d) => !d.door && d.to < 6 && d.wall > d.to) ? 'no door to the paving, but another wall has it' : 'no door to the paving, no wall has it', x, z);
    for (const d of has) add(d.wall < 3 && d.wall < d.to ? 'doors right before a wall' : d.to < 6 ? 'doors to the paving' : 'doors into a yard', X0 + d.x, Z0 + d.z);
    if (has.length > 1) add('with several doors'); if (has.length > 1 && has.every((d) => d.to < 6)) add('with several doors, all to paving');
  }
}
writeFileSync(file, JSON.stringify({ N, where, shut })); process.exit(0);
