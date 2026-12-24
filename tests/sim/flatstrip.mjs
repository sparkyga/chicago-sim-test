// Film strips of flat figures: what the walk light and everybody on the walls of Southport look like, stroke by stroke as the shader draws them. See tests/tools/flat.mjs.
import './env.mjs';
import { writeFileSync } from 'node:fs';
import { ready } from '../../src/anim/clips';
import * as W from '../../src/landmarks/walk/strips';
import { Ink } from '../../src/landmarks/walk/ink';
import { png } from './draw.mjs';

await ready;
const a = process.argv.slice(2), out = a.shift(), o = { size: 150, n: 10, wide: 1.7, high: 2, ground: 0.12, cols: 0, bright: 0 }, want = [];
for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) o[a[i].slice(2)] = Number(a[++i]); else want.push(a[i]);
/** One picture of the ink, as flat.ts does it. */
export function draw(px, W, X, Y, w, h, ink, m, ground, bright) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + 0.5 - w / 2) / m, y = (h - j - 0.5) / m - ground, e = 0.7 / m; let k = 0, all = 9, cut = 1, on = 0;
    for (let n = 0; n < ink.n; n++) {
      const q = n * 4, ax = ink.at[q], ay = ink.at[q + 1], bx = ink.at[q + 2] - ax, by = ink.at[q + 3] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by + 1e-9)));
      const d = ink.r[q + 1] < 0 ? Math.abs(Math.hypot(x - ax, y - ay) - Math.hypot(bx, by)) + ink.r[q + 1] : Math.hypot(x - ax - bx * t, y - ay - by * t) - (Math.abs(ink.r[q]) + (ink.r[q + 1] - Math.abs(ink.r[q])) * t), g = ink.r[q + 2] + (ink.r[q + 3] - ink.r[q + 2]) * t;
      const s = (v) => Math.max(0, Math.min(1, v)); if (ink.r[q] < 0) { k = Math.max(Math.min(k, cut), on); cut = 1; on = 0; } if (g > 0) cut = Math.min(cut, s((d - g) / e / 2 + 0.5)); on = Math.max(on, s(0.5 - d / e / 2)); all = Math.min(all, d);
    }
    k = Math.max(Math.min(k, cut), on);
    const back = bright ? [236, 214, 160] : [58, 46, 44], halo = 1 + 0.9 * Math.exp(-Math.max(0, all) * 5), rim = 0.6 * Math.max(0, Math.min(1, 1 - (all - 0.02) / 0.05)), at = ((Y + j) * W + X + i) * 3;
    for (let c = 0; c < 3; c++) px[at + c] = Math.min(255, Math.max(back[c] * halo * (1 - rim), 0) * (1 - k) + 246 * k);
    if (y < 0 && y > -1.5 / m) { px[at] = px[at + 1] = px[at + 2] = 110; }
  }
}
const names = want.length ? want : Object.keys(W.STRIPS), n = o.n, w = Math.round(o.wide * o.size), h = Math.round(o.high * o.size), w2 = n * w, px = new Uint8Array(w2 * h * names.length * 3);
names.forEach((name, row) => { const s = W.STRIPS[name](), ink = new Ink(); let t = 0; for (let i = 0; i < n; i++) { const T = (s.length * (i + (s.loop ? 0 : 0.0))) / (s.loop ? n : n - 1); while (t < T - 1e-6) { const d = Math.min(1 / 60, T - t); s.step(d); t += d; } s.draw(ink.clear()); draw(px, w2, i * w, row * h, w, h, ink, o.size, o.ground, o.bright); } });
png(out, w2, h * names.length, px);
console.log(`${out}: ${names.join(', ')}`);
