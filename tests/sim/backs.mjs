// One of the parts that tests/tools/backs.mjs starts: builds what stands behind and on the houses of every so many-th tile, as in houses.sim.mjs, and counts it.
import './env.mjs';
import { writeFileSync } from 'node:fs';
import { tally } from '../../src/world/build/backs';
import { HeightGrid } from '../../src/world/build/ground';
import { cutCorners, dress, settle } from '../../src/world/build/look';
import { buildProps } from '../../src/world/build/props';
import { pages } from '../../src/world/book/shelf';
import { inRing } from '../../src/world/collision';
import { loadPack } from '../../src/world/format';
import { STYLE } from '../../src/world/palette';

const [, , part, parts, file] = process.argv, man = await (await fetch('data/manifest.json')).json(), S = man.chunk, roofs = await loadPack('data/roofs.bin'), looks = { ...(await loadPack('data/houses.bin')).a, roof: roofs.a.roof, tint: Uint32Array.from(roofs.m.colours, (h) => parseInt(h, 16)) }, PAGES = await pages();
const N = { tiles: 0, 'old flats of brick and stone': 0 }, bad = [], where = []; tally.to = [];
for (const [i, j] of man.chunks.filter((_, k) => k % parts === Number(part))) {
  const p = await loadPack(`data/c/${i}_${j}.bin`), a = p.a; if (!a.bstyle) continue;
  dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES); cutCorners(a); settle(a, S);
  const pads = [], x0 = man.x0 + i * S, z0 = man.z0 + j * S; tally.to.length = 0; buildProps(p, S, new HeightGrid(a.hgt), [], [], [], pads); N.tiles++;
  for (let b = 0; b < a.bstyle.length; b++) if (a.bstyle[b] >= STYLE.BRICK && a.bstyle[b] <= STYLE.COURTYARD && !(a.bflag[b] & 24) && a.byear[b] < 166 && a.pz1[a.bp0[b]] - a.bgmed[b] > 650) N['old flats of brick and stone']++;
  for (const q of tally.to) { N[q.what] = (N[q.what] ?? 0) + 1; where.push([Math.round(x0 + q.x), Math.round(z0 + q.z), q.what]); }
  const rings = Array.from(a.bstyle, (st, b) => { const r = [], n = a.pr0[a.bp0[b]]; for (let k = a.rv0[n]; k < a.rv0[n + 1]; k++) r.push(S / 2 + a.vxy[k * 2] / 100, S / 2 + a.vxy[k * 2 + 1] / 100); return st === STYLE.CANOPY ? null : r; }).filter(Boolean);
  for (let q = 0; q < pads.length; q += 9) {
    const [x, z, w, u0, u1, w0, w1] = pads.slice(q, q + 7), c = Math.cos(w), s = Math.sin(w);
    for (const [u, o] of [[u1, w0], [u1, w1], [(u0 + u1) / 2, w0], [(u0 + u1) / 2, w1]]) {
      const X = x + u * c + o * s, Z = z - u * s + o * c; if (X < 0 || Z < 0 || X >= S || Z >= S) continue;
      const k = a.cls[Math.floor(Z * 2) * 512 + Math.floor(X * 2)], h = k >= 1 && k <= 6 ? 'pavement' : rings.some((r) => Math.hypot(r[0] - X, r[1] - Z) < 200 && inRing(r, X, Z)) ? 'a house' : ''; if (h) { bad.push(`${h} at ${Math.round(x0 + x)},${Math.round(z0 + z)}`); break; }
    }
  }
}
writeFileSync(file, JSON.stringify({ N, bad, where })); process.exit(0);
