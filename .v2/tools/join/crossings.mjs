// raw map in the frame of every crossing: class and height of deck and ground
import { World } from '/src/world/world.ts';
import { writeFileSync } from 'node:fs';
if (process.env.RAW) { World.prototype.level = () => {}; World.prototype.clearing = () => {}; World.prototype.lower = () => {}; }
import { boot } from '/tests/sim/boot.mjs';
import { WAY } from '/src/landmarks/exteriors/river.ts';
import { long, spot, top } from '/src/landmarks/exteriors/crossings.ts';
const s = await boot({ settings: { life: 0 } }), W = s.world, res = {}, out = process.argv[2];
for (const [n, w] of Object.entries(WAY)) {
  const l = long(w); await s.put(...spot(w, l / 2, 0), 0, 20);
  const S0 = -40, S1 = l + 40, O = 22, st = 0.25, nx = Math.round((S1 - S0) / st), no = Math.round(2 * O / st), cls = [], y = [], dk = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < no; j++) { const [x, z] = spot(w, S0 + (i + .5) * st, -O + (j + .5) * st), g = W.surface(x, z); let Y = g.water ? 0 : g.y, c = g.cls, d = 0; const t = top(w, Math.max(0, Math.min(l, S0 + i * st))); W.chunkAt(x, z)?.decks?.each(x, z, (h, th, k) => { if (h < t + 2.5 && h > t - 3 && h >= Y - 0.05) { Y = h; c = k; d = 1; } }); cls.push(c); y.push(+Y.toFixed(2)); dk.push(d); }
  res[n] = { l, S0, O, st, nx, no, cls, y, dk, way: w };
}
writeFileSync(out, JSON.stringify(res)); process.exit(0);
