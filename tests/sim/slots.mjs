// One part of `node tests/tools/trunks.mjs --slots`: drops the player into every gap beside a trunk that is narrower than a person, from the roof edge, and writes down the trunks that keep somebody in.
import { writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';
import { crack, drop, Walker } from './ways.mjs';

const [, , part, parts, file, every] = process.argv, s = await boot({ radius: 135, settings: { life: 0 }, save: { xp: 1e6 } }), { game: G, world: W } = s, { x0, z0, chunk } = W.man, w = new Walker(s), jam = []; let gaps = 0;
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
const all = W.man.chunks.filter(([i]) => i % Number(every || 1) === 0).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = all.slice(Math.round((part * all.length) / parts), Math.round(((+part + 1) * all.length) / parts));
for (const [i, j] of mine) {
  const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk, t0 = Date.now(); s.player.x = x; s.player.z = z;
  while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); }
  const c = W.chunkAt(x, z), M = c?.trees ?? [];
  for (let o = 0; o < M.length; o += 16) if (M[o + 5] > 0) for (let k = 0; k < 9; k++) {
    const X = c.x0 + M[o + 12], Z = c.z0 + M[o + 14], q = crack(W, X + (k ? Math.cos(k * 0.7854) * 0.6 : 0), Z + (k ? Math.sin(k * 0.7854) * 0.6 : 0)); if (!q) continue; gaps++;
    if (drop(w, q) && Math.hypot(w.P.x - q.x, w.P.z - q.z) < 4) { jam.push([+X.toFixed(2), +Z.toFixed(2)]); break; } // farther away nobody is caught there: only the ground is not loaded
  }
}
writeFileSync(file, JSON.stringify({ gaps, jam })); process.exit(0);
