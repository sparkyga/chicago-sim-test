// From which cells does one get back to the streets? Reads the height fields of scan.mjs and floods backwards from the street network.
//   flood.mjs IN OUT [LAND cm] [WATER cm]: how high one gets from firm ground and, from the feet of a swimmer, out of the water. V1: 134 and 260.
import { readFileSync, writeFileSync } from 'node:fs';
import { png } from './plan.mjs';
import { CELL, NX, NZ, X0, Z0 } from './field.mjs';
const [inp, out, LAND = 134, WATER = 260] = process.argv.slice(2).map((a, i) => i > 1 ? Number(a) : a);
const rd = (n, T) => { const b = readFileSync(`${inp}.${n}`); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); }, low = rd('low', Int16Array), top = rd('top', Int16Array), bits = rd('bits', Uint8Array), N = NX * NZ, t0 = Date.now();
const VOID = -32000, vis = new Uint8Array(N);
class Queue { q = [new Uint32Array(1 << 20)]; h = 0; t = 0; push(v) { if (this.t === 1 << 20) { this.q.push(new Uint32Array(1 << 20)); this.t = 0; } this.q[this.q.length - 1][this.t++] = v; } get empty() { return this.q.length === 1 && this.h === this.t; } pop() { const v = this.q[0][this.h++]; if (this.h === 1 << 20 && this.q.length > 1) { this.q.shift(); this.h = 0; } return v; } }
// The street network: the largest piece of street and sidewalk that hangs together.
const lab = new Uint8Array(N); let best = null;
{ const D = [1, -1, NX, -NX]; for (let s = 0; s < N; s += 7) if (!lab[s] && bits[s] & 2 && low[s] === top[s] && low[s] !== VOID) { const q = new Queue(); q.push(s); lab[s] = 1; let n = 0; const first = s; while (!q.empty) { const a = q.pop(); n++; for (const d of D) { const b = a + d; if (b >= 0 && b < N && !lab[b] && bits[b] & 2 && low[b] === top[b] && low[b] !== VOID && Math.abs(low[a] - low[b]) < 50) { lab[b] = 1; q.push(b); } } } if (!best || n > best.n) best = { n, first }; } }
console.log(`street network: ${best.n} cells (${(best.n * CELL * CELL / 1e6).toFixed(2)} km2)`);
{ const D = [1, -1, NX, -NX], q = new Queue(), Q = new Queue(); q.push(best.first); vis[best.first] = 3; while (!q.empty) { const a = q.pop(); Q.push(a * 2); for (const d of D) { const b = a + d; if (b >= 0 && b < N && !vis[b] && bits[b] & 2 && low[b] === top[b] && low[b] !== VOID && Math.abs(low[a] - low[b]) < 50) { vis[b] = 3; q.push(b); } } }
  let n = 0;
  while (!Q.empty) {
    const v = Q.pop(), b = v >> 1, L = v & 1, yb = L ? top[b] : low[b], one = low[b] === top[b]; n++;
    for (const d of D) {
      const a = b + d; if (a < 0 || a >= N || low[a] === VOID || vis[a] === 3) continue;
      const same = low[a] === top[a], w = bits[a] & 1;
      if (!(vis[a] & 1)) { const ya = low[a], lim = w ? WATER : LAND; if (yb <= ya + lim && (L || one || ya - yb < 300)) { vis[a] |= same ? 3 : 1; Q.push(a * 2); if (same) continue; } }
      if (!same && !(vis[a] & 2)) { const ya = top[a]; if (yb <= ya + LAND && (L || one || ya - yb < 300)) { vis[a] |= 2; Q.push(a * 2 + 1); } }
    }
  }
  console.log(`flooded ${n} states in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
// What is left, in pieces.
const done = new Uint8Array(N), list = []; let cells = 0, all = 0;
for (let s = 0; s < N; s++) { if (low[s] !== VOID && bits[s] & 4) all++; for (const L of [0, 1]) {
  const bit = 1 << L; if (L && low[s] === top[s]) continue;
  if (low[s] === VOID || !(bits[s] & 4) || vis[s] & bit || done[s] & bit) continue;
  const st = [s * 2 + L]; done[s] |= bit; let n = 0, sx = 0, sz = 0, wet = 0, ymin = 1e9, ymax = -1e9; const some = [];
  while (st.length) { const v = st.pop(), a = v >> 1, l = v & 1, y = l ? top[a] : low[a], i = a % NX, j = (a / NX) | 0; n++; sx += i; sz += j; if (bits[a] & 1 && !l) wet++; if (y < ymin) ymin = y; if (y > ymax) ymax = y; if (n % 97 === 1 && some.length < 400) some.push(v);
    for (const d of [1, -1, NX, -NX, NX + 1, NX - 1, -NX + 1, -NX - 1]) { const b = a + d; if (b < 0 || b >= N || low[b] === VOID || !(bits[b] & 4)) continue; for (const k of [0, 1]) { if (k && low[b] === top[b]) continue; const yb = k ? top[b] : low[b]; if (vis[b] & (1 << k) || done[b] & (1 << k) || Math.abs(yb - y) > 60) continue; done[b] |= 1 << k; st.push(b * 2 + k); } } }
  cells += n;
  list.push({ n, area: n * CELL * CELL, x: +(X0 + (sx / n + 0.5) * CELL).toFixed(1), z: +(Z0 + (sz / n + 0.5) * CELL).toFixed(1), y: [ymin / 100, ymax / 100], wet: wet / n, L, some: some.map((v) => [+(X0 + ((v >> 1) % NX + 0.5) * CELL).toFixed(2), +(Z0 + (((v >> 1) / NX | 0) + 0.5) * CELL).toFixed(2), (v & 1 ? top[v >> 1] : low[v >> 1]) / 100]) });
} }
list.sort((a, b) => b.n - a.n);
writeFileSync(`${out}.json`, JSON.stringify({ cells: all, closed: cells, list }));
console.log(`${all} cells in play, ${cells} (${((cells / all) * 100).toFixed(2)} %) in ${list.length} pieces without a way out`);
for (const e of list.slice(0, 25)) console.log(`  ${e.area.toFixed(0)} m2 at (${e.x}, ${e.z}) y ${e.y.map((v) => v.toFixed(1)).join('..')} ${e.wet > 0.5 ? 'water' : e.L ? 'upper' : 'lower'}`);
// Picture, 4 cells to a pixel.
const K = Number(process.env.K ?? 4), W = Math.ceil(NX / K), H = Math.ceil(NZ / K), img = new Uint8Array(W * H * 3);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let bad = 0, wet = 0, street = 0, hi = 0, any = 0; for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) { const a = (j * K + v) * NX + i * K + u; if (i * K + u >= NX || j * K + v >= NZ || low[a] === VOID) continue; any = 1; if (bits[a] & 1) wet = 1; if (bits[a] & 2) street = 1; if (top[a] > low[a] + 50 || top[a] > 900) hi = 1; if (bits[a] & 4 && (vis[a] !== 3)) bad = Math.max(bad, vis[a] & 1 ? 1 : 2); }
  const c = !any ? [20, 20, 24] : bad === 2 ? [255, 40, 40] : bad ? [255, 150, 30] : wet ? [90, 150, 190] : street ? [150, 150, 156] : hi ? [110, 95, 85] : [140, 175, 120]; img.set(c, (j * W + i) * 3); }
png(`${out}.png`, W, H, img); console.log(`${out}.png ${W}x${H}`);
