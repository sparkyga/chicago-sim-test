// Measures the crossings on the map as it is: road and railings in the middle of the slab, and the sections of the approaches. Copy into tests/sim, run, take out again; the numbers go into WAY in exteriors/river.ts after new street data.
import { boot, pause } from './boot.mjs';
import { WAY } from '../../src/landmarks/exteriors/river';
import { long, spot, top } from '../../src/landmarks/exteriors/crossings';
import { C } from '../../src/world/classes';
const s = await boot({ settings: { life: 0 } }), { world: W } = s, med = (l) => [...l].sort((a, b) => a - b)[l.length >> 1], r2 = (v) => Math.round(v * 20) / 20;
for (const [n, w] of Object.entries(WAY)) {
  const l = long(w), [mx, mz] = spot(w, l / 2, 0); await s.put(mx, mz, 0, top(w, l / 2) + 1); s.run(0.3); for (let i = 0; i < 60; i++) { s.frame(); await pause(); }
  const cut = (d) => { const c = []; for (let o = -17; o <= 17.01; o += 0.05) { const [x, z] = spot(w, d, o); let b = 0; W.chunkAt(x, z)?.decks?.each(x, z, (h, _t, e) => { if (Math.abs(h - top(w, d)) < 0.6) b = e; }); c.push([o, b]); } const on = c.filter((q) => q[1]), road = on.filter((q) => q[1] === C.STREET); return on.length && road.length ? [on[0][0], road[0][0], road.at(-1)[0], on.at(-1)[0]] : null; };
  const [d0, d1] = w.deck ?? [0, l], L = []; for (let d = d0 + (d1 - d0) * 0.2; d <= d0 + (d1 - d0) * 0.8; d += 1) { const q = cut(d); if (q) L.push(q); }
  const m = [0, 1, 2, 3].map((j) => r2(med(L.map((q) => q[j]))));
  console.log(n, 'was', JSON.stringify([w.edge[0], ...w.road, w.edge[1]]), 'now', JSON.stringify(m), 'spread', [0, 1, 2, 3].map((j) => (Math.max(...L.map((q) => q[j])) - Math.min(...L.map((q) => q[j]))).toFixed(1)).join(' '));
  w.ends?.forEach((E, i) => E.forEach((e) => {
    const c = []; for (let o = -20; o <= 20.01; o += 0.1) { const [x, z] = spot(w, e[0], o), f = W.surface(x, z); c.push([o, f.water ? 0 : f.cls]); }
    const st = (k) => k === C.STREET || (k >= 28 && k <= 36) || k === C.PAINT_WHITE || k === C.PAINT_YELLOW, mid = c.findIndex((q) => q[0] >= (e[2] + e[3]) / 2 && st(q[1])); let a = mid, b = mid; while (a > 0 && (st(c[a - 1][1]) || st(c[a - 4]?.[1]))) a--; while (b < c.length - 1 && (st(c[b + 1][1]) || st(c[b + 4]?.[1]))) b++;
    const walk = (k) => k === C.SIDEWALK || k === C.CURB; let p = a, q = b; while (p > 0 && walk(c[p - 1][1])) p--; while (q < c.length - 1 && walk(c[q + 1][1])) q++;
    console.log('   end', i, 'was', JSON.stringify(e), 'now', JSON.stringify([e[0], ...[p, a, b, q].map((j) => +(c[j]?.[0] ?? NaN).toFixed(1))]));
  }));
}
process.exit(0);
