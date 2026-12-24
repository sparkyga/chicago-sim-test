// Small holes in what one stands on along the river, between quays, shores and the raster of the ground: does somebody who stops right there fall through, and do they get out again?   holes.mjs PART PARTS
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, REAL, search, Walker, WET } from '@/tests/sim/ways.mjs';
import { along, RIVER } from '@/src/landmarks/exteriors/banks';
const [part = 0, parts = 1] = process.argv.slice(2).map(Number), s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P, S = 80, tiles = new Set(), sum = { tiles: 0, holes: 0, fell: 0, back: 0 }, bad = [];
for (const L of RIVER) for (const q of along(L, 20)) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) tiles.add(`${Math.floor(q.x / S) + u},${Math.floor(q.z / S) + v}`);
for (const t of [...tiles].sort((a, b) => a.split(',')[1] - b.split(',')[1] || a.split(',')[0] - b.split(',')[0]).filter((_, i) => i % parts === part)) {
  const [i, j] = t.split(',').map(Number), x0 = i * S, z0 = j * S; if (!W.within(x0 + S / 2, z0 + S / 2, 40)) continue; await load(s, x0 + S / 2, z0 + S / 2, 120); sum.tiles++; const D = 0.1, N = S / D, open = new Uint8Array(N * N), list = [];
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const x = x0 + (a + 0.5) * D, z = z0 + (b + 0.5) * D; if (W.surface(x, z).water && W.floor(x, z, 14).kind === 'water') open[b * N + a] = 1; }
  for (let k = 0; k < N * N; k++) if (open[k] === 1) { const q = [k]; open[k] = 2; let edge = false; for (let h = 0; h < q.length; h++) { const a = q[h] % N, b = (q[h] / N) | 0; if (!a || !b || a === N - 1 || b === N - 1) edge = true; for (const e of [a && q[h] - 1, a < N - 1 && q[h] + 1, b && q[h] - N, b < N - 1 && q[h] + N]) if (e && open[e] === 1) { open[e] = 2; q.push(e); } } if (!edge && q.length < 1500) list.push(q); }
  for (const q of list) {
    const c = q[q.length >> 1], x = x0 + ((c % N) + 0.5) * D, z = z0 + (((c / N) | 0) + 0.5) * D; sum.holes++; let top = 0; for (let a = 0; a < 16; a++) top = Math.max(top, W.floor(x + Math.cos(a) * 0.6, z + Math.sin(a) * 0.6, 14).y);
    w.put(x, top + 0.05, z); P.grounded = true; w.fwd = 0; for (let e = 0; e < 2; e += 1 / 60) P.update(1 / 60, w.input); w.fwd = 1; if (P.y > top - 0.6) continue;
    sum.fell++; const at = [P.x, P.y, P.z], F = new Field(Math.floor(x) - 80, Math.floor(z) - 80, 160 / CELL, 160 / CELL); F.tile(W, F.x0, F.z0, 160); F.done(); F.spread(F.streets()); const r = search(F, w, -1, 2500, (p) => F.state(p) === 1 || (p < F.N && !(F.flags(p) & WET) && F.flags(p) & REAL && F.height(p) > top - 0.4), at); if (r.path) sum.back++; else bad.push(`${x.toFixed(2)}, ${z.toFixed(2)} (${(q.length * D * D).toFixed(2)} m2) from ${top.toFixed(1)} down to ${at.map((v) => v.toFixed(2)).join(', ')}`);
  }
}
console.log(`part ${part}: ${sum.tiles} squares, ${sum.holes} holes, ${sum.fell} fall through, ${sum.back} of them get out; caught: ${bad.length}`, bad.slice(0, 10).join(' | ')); process.exit(0);
