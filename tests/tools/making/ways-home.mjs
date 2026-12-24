// A way off for every sea lion of src/landmarks/seventeen: along walks, round the first corner that hides it from where one said hello.   node tests/tools/making/go.mjs tests/tools/making/ways-home.mjs [numbers]
import { boot } from '/tests/sim/boot.mjs';
import { STRAYS } from '/src/landmarks/seventeen/plan';
import { C } from '/src/world/classes';
const s = await boot({ radius: 160, time: '2026-07-10T13:00:00-05:00', save: { tutorial: true } }), W = s.world, only = process.argv.slice(2).map(Number);
const FROM = { 6: [-2489, -1950.5], 7: [-2209.4, 1366.2], 13: [149.6, 1630] };
for (const q of STRAYS) {
  if (only.length ? !only.includes(q.n) : [2, 4, 9, 15].includes(q.n)) continue;
  const [sx, sz] = q.stand, [x0, z0] = FROM[q.n] ?? q.at; await s.go(sx, sz); const R = 62, N = 2 * R + 1, cost = new Float64Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), ys = new Float64Array(N * N), key = (i, j) => j * N + i, done = new Uint8Array(N * N), X = (i) => x0 + i - R, Z = (j) => z0 + j - R, eye = W.surface(sx, sz).y + 1.65;
  const step = (x, z, y) => { const f = W.floor(x, z, y + 0.6), sf = W.surface(x, z); if (Math.abs(f.y - y) > 0.45 || f.kind === 'water' || sf.water) return null; const cls = sf.cls; if (W.collision.tight(x, z, f.y + 0.3, f.y + 0.95, 0.42)) return null; const near = W.collision.tight(x, z, f.y + 0.3, f.y + 0.95, 0.75) ? 0.6 : 0; return [f.y, near + ([C.SIDEWALK, C.PLAZA, C.PATH, C.TRAIL, C.PAVED].includes(cls) ? 1 : [C.STREET, C.HIGHWAY].includes(cls) ? 5 : [C.ALLEY, C.SERVICE].includes(cls) ? 1.3 : [C.PARKING].includes(cls) ? 2.5 : 1.7)]; };
  const start = key(R, R), heap = [start]; cost[start] = 0; ys[start] = W.floor(x0, z0, W.surface(x0, z0).y + 0.8).y; let goal = -1, n = 0;
  const hid = (x, y, z) => [0.35, 0.95].every((h) => W.hidden(sx, eye, sz, x, y + h, z));
  while (heap.length) { let b = 0; for (let i = 1; i < heap.length; i++) if (cost[heap[i]] < cost[heap[b]]) b = i; const k = heap.splice(b, 1)[0]; if (done[k]) continue; done[k] = 1; n++; const i = k % N, j = Math.floor(k / N), x = X(i), z = Z(j), far = Math.hypot(x - sx, z - sz);
    if (far > 14 && hid(x, ys[k], z) && hid(x + 0.8, ys[k], z) && hid(x - 0.8, ys[k], z) && hid(x, ys[k], z + 0.8) && hid(x, ys[k], z - 0.8)) { goal = k; break; }
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { if (!a && !c) continue; const u = i + a, v = j + c; if (u < 0 || v < 0 || u >= N || v >= N) continue; const m = key(u, v); if (done[m]) continue; const t = step(X(u), Z(v), ys[k]); if (!t) continue; const d = cost[k] + Math.hypot(a, c) * t[1]; if (d < cost[m]) { cost[m] = d; from[m] = k; ys[m] = t[0]; heap.push(m); } } }
  if (goal < 0) { console.log(q.n, 'nothing hides it', n); continue; }
  let path = []; for (let k = goal; k >= 0; k = from[k]) path.unshift([X(k % N), Z(Math.floor(k / N)), ys[k]]);
  // Pull it straight where the straight line is as good.
  const free = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); let y = a[2]; for (let t = 0.4; t <= l; t += 0.4) { const x = a[0] + ((b[0] - a[0]) * t) / l, z = a[1] + ((b[1] - a[1]) * t) / l, r = step(x, z, y); if (!r || r[1] > 2) return false; y = r[0]; } return true; };
  const out = [path[0]]; let i = 0; while (i < path.length - 1) { let j = path.length - 1; while (j > i + 1 && !free(path[i], path[j])) j--; out.push(path[j]); i = j; }
  const len = out.reduce((a, p, k) => a + (k ? Math.hypot(p[0] - out[k - 1][0], p[1] - out[k - 1][1]) : 0), 0); console.log(`${q.n} ${len.toFixed(0)} m, ${(Math.hypot(out.at(-1)[0] - sx, out.at(-1)[1] - sz)).toFixed(0)} m off: ${JSON.stringify(out.slice(1).map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]))}`);
}
process.exit(0);
