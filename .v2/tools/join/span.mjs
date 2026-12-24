// Railroad bridges that were made longer (span() in worker.ts), from the map as the game builds it: x, z, metres, and what still lies on nothing.   node .v2/tools/go.mjs .v2/tools/join/span.mjs
import { readFileSync } from 'node:fs';
import { boot, pause } from '../../../tests/sim/boot.mjs';
import { parsePack, unzip } from '../../../src/world/format';
import { STRETCHES } from '../../../src/landmarks/exteriors/underpasses.data';
const s = await boot({ settings: { life: 0 }, radius: 200 }), W = s.world, seen = new Set(), out = []; let bare = 0;
const up = (a) => { let m = 0; for (let l = 0; l + 1 < (a.t0?.length ?? 0); l++) for (let i = a.t0[l]; i + 1 < a.t0[l + 1]; i++) if ((a.tf[i] & 3) === 3) m += Math.hypot(a.txy[i * 2 + 2] - a.txy[i * 2], a.txy[i * 2 + 3] - a.txy[i * 2 + 1]) / 100; return m; };
for (const [, L] of STRETCHES) {
  const [x, z] = L[L.length >> 1]; await s.put(x, z, 0, 30); for (let k = 0; k < 300 && !W.isReady(x, z, 60); k++) { s.frame(); await pause(); }
  const c = W.chunkAt(x, z), k = `${c.i}_${c.j}`; if (seen.has(k)) continue; seen.add(k);
  const b = readFileSync(`public/data/c/${k}.bin`), was = parsePack(await unzip(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))).a, n = up(c.raw) - up(was);
  for (let l = 0; l + 1 < (c.raw.t0?.length ?? 0); l++) for (let i = c.raw.t0[l]; i + 1 < c.raw.t0[l + 1]; i++) if ((c.raw.tf[i] & 3) === 2) { const X = c.x0 + 128 + c.raw.txy[i * 2] / 100, Z = c.z0 + 128 + c.raw.txy[i * 2 + 1] / 100; if (W.inPlay(X, Z) && c.raw.tz[i] / 100 - W.surface(X, Z).y > 1.2) bare++; }
  out.push(`${k} ${Math.round(x)},${Math.round(z)} +${n.toFixed(1)} m`);
}
console.log(out.join('\n')); console.log(`${bare} corners of rails more than 1.2 m above the ground without a bridge`); process.exit(0);
