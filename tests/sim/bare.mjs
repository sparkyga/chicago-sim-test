// One of the parts that tests/tools/bare.mjs starts: long high walls beside an alley, and what kind of wall the map and look.ts make of them.
import './env.mjs';
import { writeFileSync } from 'node:fs';
import { PLAIN } from '../../src/world/build/facades';
import { cutCorners, dress, settle } from '../../src/world/build/look';
import { pages } from '../../src/world/book/shelf';
import { loadPack } from '../../src/world/format';
import { STYLE } from '../../src/world/palette';

const [, , part, parts, file] = process.argv, man = await (await fetch('data/manifest.json')).json(), S = man.chunk, roofs = await loadPack('data/roofs.bin'), looks = { ...(await loadPack('data/houses.bin')).a, roof: roofs.a.roof, tint: Uint32Array.from(roofs.m.colours, (h) => parseInt(h, 16)) }, PAGES = await pages(), out = [];
for (const [i, j] of man.chunks.filter((_, k) => k % parts === Number(part))) {
  const a = (await loadPack(`data/c/${i}_${j}.bin`)).a; if (!a.bstyle) continue;
  dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES); cutCorners(a); settle(a, S);
  const kind = (x, z) => (x < 0 || z < 0 || x >= S || z >= S ? 0 : a.cls[Math.floor(z * 2) * S * 2 + Math.floor(x * 2)]);
  for (let b = 0; b < a.bstyle.length; b++) if (a.bstyle[b] !== STYLE.CANOPY && !(a.bflag[b] & 16)) for (let q = a.bp0[b]; q < a.bp0[b + 1]; q++) {
    const s = a.rv0[a.pr0[q]], e = a.rv0[a.pr0[q] + 1], h = (a.pz1[q] - a.bgmed[b]) / 100; if (h < 6 || a.pz0[q] > a.bgmed[b] + 200) continue;
    for (let v = s; v < e; v++) {
      const w = v + 1 < e ? v + 1 : s, ax = S / 2 + a.vxy[v * 2] / 100, az = S / 2 + a.vxy[v * 2 + 1] / 100, dx = S / 2 + a.vxy[w * 2] / 100 - ax, dz = S / 2 + a.vxy[w * 2 + 1] / 100 - az, L = Math.hypot(dx, dz); if (L < 10) continue;
      const nx = -dz / L, nz = dx / L; if (![0.25, 0.5, 0.75].every((t) => [1, 1.5, 2, 2.5, 3, 4].some((o) => kind(ax + dx * t + nx * o, az + dz * t + nz * o) === 3))) continue;
      out.push([Math.round(man.x0 + i * S + ax + dx / 2), Math.round(man.z0 + j * S + az + dz / 2), a.vf[v] & 3, a.vf[v] & PLAIN ? 1 : 0, a.bstyle[b], Math.round(L), Math.round(h), a.page?.[b] ? 1 : 0]);
    }
  }
}
writeFileSync(file, JSON.stringify(out)); process.exit(0);
