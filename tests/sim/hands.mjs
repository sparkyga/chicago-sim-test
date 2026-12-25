// One part of what tests/tools/hands.mjs starts: walks a strip of the map tile by tile and writes down where hand-built places have fences, railings and low walls on the ground.
import { writeFileSync } from 'node:fs';
import { PLACES } from '../../src/game/places';
import { FRONTS } from '../../src/landmarks/exteriors/fronts';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file] = process.argv, s = await boot({ radius: 200, settings: { life: 0 } }), { game: G, world: W } = s, { x0, z0, nx, chunk } = W.man, out = new Set(), seen = new Set();
for (let i = 0; i < 40; i++) await pause(25); // some modules add their places only when their data has come
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
const T = W.man.chunks.filter(([i, j]) => W.past(x0 + (i + 0.5) * chunk, z0 + (j + 0.5) * chunk)[0] < chunk * 0.71 + 40).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = T.slice(Math.round((part * T.length) / parts), Math.round(((+part + 1) * T.length) / parts));
/** A line in cells of a metre, if it stands on the ground. */
const line = (ax, az, bx, bz, y0, y1) => { if (y1 - y0 < 0.45) return; for (let k = 0, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)); k <= n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, g = W.surface(x, z); if (g.loaded && y0 < g.y + 0.9 && y1 > g.y + 0.35) out.add(`${Math.floor(x)},${Math.floor(z)}`); } };
for (const [i, j] of mine) {
  const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk, t0 = Date.now();
  while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 180) && G.sites.ready(x, z)) break; await pause(); }
  for (const [id, b] of G.sites.live) { if (!b.solids || seen.has(id)) continue; const q = G.sites.list.find((v) => v.id === id); if (!W.isReady(q.x, q.z, 60)) continue; seen.add(id);
    for (const e of b.solids.segs ?? []) if (!e.shut) line(e.ax, e.az, e.bx, e.bz, e.y0, e.y1);
    for (const p of b.solids.prisms ?? []) if (p.z1 - p.z0 < 4 && !p.roof) for (const r of p.rings) { const l = r.length; if (l !== 8 || Math.min(Math.hypot(r[2] - r[0], r[3] - r[1]), Math.hypot(r[4] - r[2], r[5] - r[3])) > 0.7) continue; line((r[0] + r[6]) / 2, (r[1] + r[7]) / 2, (r[2] + r[4]) / 2, (r[3] + r[5]) / 2, p.z0, p.z1); line((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[4] + r[6]) / 2, (r[5] + r[7]) / 2, p.z0, p.z1); }
  }
}
// Where quests, games and places begin, and where one arrives.
const spots = [...(G.quests.list ?? []), ...(G.games.list ?? [])].flatMap((q) => [q, ...(q.spots ?? [])]).concat(Object.values(PLACES)).filter((q) => Number.isFinite(q.x) && Number.isFinite(q.z)).map((q) => [q.x, q.z]).concat(Object.values(FRONTS).map((f) => [f[0], f[1]]));
writeFileSync(file, JSON.stringify({ cells: [...out], spots })); console.log(`part ${part}: ${mine.length} tiles, ${seen.size} places, ${out.size} cells`); process.exit(0);
