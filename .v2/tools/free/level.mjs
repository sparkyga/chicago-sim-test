// One level of the map around spots, as the sweep sees it, and where the real player gets to.   level.mjs OUT.png SIZE x,z,y [x,z,y ...]
// green: same level and open, yellow: same level, no certain way out, white to black: other heights, red: where the player's search went, blue: water
import { boot } from '@/tests/sim/boot.mjs';
import { png } from '@/tests/sim/draw.mjs';
import { CELL, Field, load, search, Walker, WET, REAL } from '@/tests/sim/ways.mjs';
const [out, size, ...spots] = process.argv.slice(2), S = +size, s = await boot({ radius: 200, settings: { life: 0 } }), K = 4, n = Math.round(S / CELL), cols = Math.min(3, spots.length), rows = Math.ceil(spots.length / cols), W = cols * n * K + (cols - 1) * 6, H = rows * n * K + (rows - 1) * 6, img = new Uint8Array(W * H * 3).fill(255);
for (const [k, p] of spots.entries()) {
  const [x, z, y] = p.split(',').map(Number); await load(s, x, z, Math.min(170, S));
  const F = new Field(Math.floor(x - S / 2), Math.floor(z - S / 2), n, n); F.tile(s.world, F.x0, F.z0, S); F.done(); F.spread(F.streets());
  const w = new Walker(s), p0 = F.find(x, y, z, 1), r = p0 >= 0 ? search(F, w, p0, 1500) : null, ox = (k % cols) * (n * K + 6), oz = Math.floor(k / cols) * (n * K + 6);
  const put = (i, j, c) => { for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) img.set(c, ((oz + j * K + v) * W + ox + i * K + u) * 3); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * n + i; let b = -1, d = 1e9; for (const q of F.all(a)) { const e = Math.abs(F.height(q) - y); if (e < d) { d = e; b = q; } } const e = F.height(b) - y, wet = F.flags(b) & WET, real = F.flags(b) & REAL, l = Math.max(0, Math.min(255, 128 + e * 12)); put(i, j, wet ? [70, 130, 200] : Math.abs(e) < 0.6 && real ? (F.state(b) === 1 ? [150, 210, 140] : [250, 220, 90]) : real ? [l, l, l] : [l, l * 0.8, l * 0.7]); }
  const dot = (X, Z, c, q = 1) => { const u = Math.round((X - F.x0) / CELL * K) + ox, v = Math.round((Z - F.z0) / CELL * K) + oz; for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) if (u + b >= 0 && u + b < W && v + a >= 0 && v + a < H) img.set(c, ((v + a) * W + u + b) * 3); };
  for (const m of r?.nodes ?? []) dot(m.x, m.z, [220, 30, 30]); for (const m of r?.path ?? []) dot(m.x, m.z, [20, 20, 220], 2); dot(x, z, [0, 0, 0], 3);
  console.log(p, 'place', p0, r?.path ? `out in ${r.time.toFixed(1)} s: ${r.path.map((m) => `(${m.x.toFixed(1)}, ${m.z.toFixed(1)}, ${m.y.toFixed(1)}${m.how ? ` ${m.how}` : ''})`).join(' ')}` : `no way out, ${r?.tried} places tried${r?.all ? ', all' : ''}`);
}
png(out, W, H, img); console.log(out, W, H); process.exit(0);
