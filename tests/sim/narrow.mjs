// One part of what tests/tools/narrow.mjs starts: walks along lines of points and measures how wide the way is there.
import { readFileSync, writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';

const [, , part, parts, list, file] = process.argv, all = JSON.parse(readFileSync(list, 'utf8')), mine = all.slice(Math.round((part * all.length) / parts), Math.round(((+part + 1) * all.length) / parts)), s = await boot({ radius: 150, settings: { life: 0 } }), { game: G, world: W } = s, K = W.collision, bad = [];
let at = [1e9, 1e9];
for (const [x, z, nx, nz] of mine) {
  if (Math.hypot(x - at[0], z - at[1]) > 45) { at = [x, z]; const t0 = Date.now(); while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); } }
  const y = W.surface(x, z).y; let run = 0, best = 0; const g = W.ground ? W.ground(x, z) : y;
  for (let o = -1.5; o <= 1.501; o += 0.15) { const X = x + nx * o, Z = z + nz * o, h = W.surface(X, Z).y, e = K.resolve(X, Z, g + 0.35, g + 1.8, 0.07, 0.05); if (Math.hypot(e.x - X, e.z - Z) < 0.01 && Math.abs(h - g) < 0.4) best = Math.max(best, run += 0.15); else run = 0; }
  if (best < 1.05) { const near = [...G.sites.live.keys()].map((k) => [k, G.sites.list.find((q) => q.id === k)]).filter(([, q]) => q && Math.hypot(q.x - x, q.z - z) < 25).sort((a, b) => Math.hypot(a[1].x - x, a[1].z - z) - Math.hypot(b[1].x - x, b[1].z - z)).slice(0, 3).map(([k]) => k); bad.push([x, z, Math.round(best * 100) / 100, Math.round((y - g) * 100) / 100, near.join(' ')]); }
}
writeFileSync(file, JSON.stringify(bad)); console.log(`part ${part}: ${mine.length} points, ${bad.length} narrow`); process.exit(0);
