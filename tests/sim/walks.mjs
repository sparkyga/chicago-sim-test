// One part of what tests/tools/walks.mjs starts: builds blocks of the map the way the workers do, takes the front walks out of what comes, and lays them beside the steps, the sidewalk and each other.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { C } from '../../src/world/classes';
import { STOOP } from '../../src/world/collision';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file, saved, near] = process.argv, call = self.onmessage, post = Worker.prototype.postMessage;
let jobs = new Map();
if (existsSync(saved)) jobs = deserialize(readFileSync(saved));
else { // what the finished game asks of the workers, with everything that is made by hand
  Worker.prototype.postMessage = function (m) { if (m.type === 'near' && ((m.want ?? 7) & 1) && !jobs.has(m.url)) jobs.set(m.url, structuredClone(m)); post.call(this, m); };
  const s = await boot({ radius: 150, settings: { life: 0 } }), { game: G, world: W } = s, { x0, z0, chunk } = W.man;
  for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
  const all = W.man.chunks.slice().sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = all.slice(Math.round((part * all.length) / parts), Math.round(((+part + 1) * all.length) / parts)), url = (i, j) => [...jobs.keys()].some((k) => k.endsWith(`/${i}_${j}.bin`));
  for (const [i, j] of mine) { const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk, t0 = Date.now(); while (Date.now() - t0 < 6000 && !url(i, j)) { W.update(x, z); G.sites.update(0, x, z); await pause(); } }
  const own = new Set(mine.map(([i, j]) => `${i}_${j}.bin`)); for (const k of jobs.keys()) if (!own.has(k.split('/').pop())) jobs.delete(k);
  writeFileSync(saved, serialize(jobs));
}
/** Ground one can walk on to a door, and roadways. */
const HARD = new Set([C.STREET, C.HIGHWAY, C.ALLEY, C.SERVICE, C.PARKING, C.SIDEWALK, C.PLAZA, C.PATH, C.TRAIL, C.STEPS, C.PIER, C.DECK, C.PAVED, C.CURB, C.TACTILE, C.BRICKS, C.COURT, C.PLAYGROUND, C.PLATFORM, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.BOARDWALK, C.REDBRICK, C.YELLOWBRICK]), ROAD = new Set([C.STREET, C.HIGHWAY, C.ALLEY, C.SERVICE, C.PARKING, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
const lanes = [], play = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/public/data/manifest.json`)).play.flat(), edges = [], out = {}, bad = (n, x, z, note) => { if (inRing(play, x, z)) (out[n] ??= []).push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, note]); }, count = { doors: 0, steps: 0, walks: 0, brick: 0, edge: 0, turned: 0 };
let res; self.postMessage = (m) => { res = m; };
/** The ground of a neighbouring block as it is on the map: kind of ground at a point of the world. */
const raw = new Map(), beyond = (x, z, size) => {
  const i = Math.floor((x + 3584) / size), j = Math.floor((z + 4352) / size), key = `${i}_${j}`; let t = raw.get(key);
  if (!t) { const f = `${process.env.SIM_ROOT}/public/data/c/${key}.bin`; t = { g: new Map(), a: null }; if (existsSync(f)) { const b = gunzipSync(readFileSync(f)), { a } = parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), q = size / 65535; t.a = a; for (let n = 0; n < a.gi.length; n += 3) { const v = [0, 1, 2].map((e) => a.gi[n + e]), X = v.map((k) => a.gxy[k * 2] * q), Z = v.map((k) => a.gxy[k * 2 + 1] * q); for (let c = Math.floor(Math.min(...X) / 4); c <= Math.floor(Math.max(...X) / 4); c++) for (let d = Math.floor(Math.min(...Z) / 4); d <= Math.floor(Math.max(...Z) / 4); d++) { const k = c * 100 + d, l = t.g.get(k); if (l) l.push([X, Z, a.gk[v[0]]]); else t.g.set(k, [[X, Z, a.gk[v[0]]]]); } } } raw.set(key, t); }
  if (!t.a) return -1; const u = x + 3584 - i * size, v = z + 4352 - j * size; for (const [X, Z, k] of t.g.get(Math.floor(u / 4) * 100 + Math.floor(v / 4)) ?? []) { const s = (a, b) => (X[b] - X[a]) * (v - Z[a]) - (Z[b] - Z[a]) * (u - X[a]), a = s(0, 1), b = s(1, 2), c = s(2, 0); if ((a >= 0 && b >= 0 && c >= 0 || a <= 0 && b <= 0 && c <= 0) && Math.abs(a + b + c) > 1e-6) return k; } return 0;
};
const spot = near ? near.split(',').map(Number) : null;
for (const [url, job] of jobs) {
  const X0 = job.at[0] - job.size / 2, Z0 = job.at[1] - job.size / 2; if (spot && (Math.abs(job.at[0] - spot[0]) > 128 || Math.abs(job.at[1] - spot[1]) > 128)) continue;
  const m = structuredClone(job); m.want = 3; await call({ data: m }); if (res.error) { console.log(url, res.error); continue; }
  const { props: P, steps, doors, keep, ground: G } = res.res, size = job.size;
  // The triangles of the ground, by squares of 4 m, for its exact outlines.
  const grid = new Map(), gi = G.idx, gp = G.pos; for (let t = 0; t < gi.length; t += 3) { const v = [gi[t] * 3, gi[t + 1] * 3, gi[t + 2] * 3], xs = v.map((k) => gp[k]), zs = v.map((k) => gp[k + 2]); if (Math.abs((xs[1] - xs[0]) * (zs[2] - zs[0]) - (xs[2] - xs[0]) * (zs[1] - zs[0])) < 1e-6) continue; const q = [xs, zs, G.cls[gi[t]], v.map((k) => gp[k + 1])]; for (let i = Math.floor(Math.min(...xs) / 4); i <= Math.floor(Math.max(...xs) / 4); i++) for (let j = Math.floor(Math.min(...zs) / 4); j <= Math.floor(Math.max(...zs) / 4); j++) { const k = i * 100 + j, l = grid.get(k); if (l) l.push(q); else grid.set(k, [q]); } }
  const inTri = (X, Z, x, z) => { const s = (i, j) => (X[j] - X[i]) * (z - Z[i]) - (Z[j] - Z[i]) * (x - X[i]), a = s(0, 1), b = s(1, 2), c = s(2, 0); return a >= -1e-6 && b >= -1e-6 && c >= -1e-6 || a <= 1e-6 && b <= 1e-6 && c <= 1e-6; };
  const tri = (x, z) => { for (const q of grid.get(Math.floor(x / 4) * 100 + Math.floor(z / 4)) ?? []) if (inTri(q[0], q[1], x, z)) return q; return null; };
  const at = (x, z) => (x < 0 || z < 0 || x >= size || z >= size ? -1 : tri(x, z)?.[2] ?? 0), rast = (x, z) => (x < 0 || z < 0 || x >= size || z >= size ? -1 : keep.cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]);
  const y = (x, z) => { const q = tri(x, z); if (!q) return null; const [X, Z, , H] = q, D = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]), a = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / D, b = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / D; return a * H[0] + b * H[1] + (1 - a - b) * H[2]; };
  // The pieces of all front walks.
  const slabs = []; const n4 = P.col.length / (P.pos.length / 3);
  for (let v = 0; v + 3 < P.pos.length / 3; v++) { const k = P.col[v * n4 + 3]; if (k !== 60 && k !== 62) continue; const q = [0, 1, 2, 3].map((e) => [P.pos[(v + e) * 3], P.pos[(v + e) * 3 + 2], P.pos[(v + e) * 3 + 1]]); slabs.push({ q, brick: k === 62 }); v += 3; }
  const quad = (q, x, z) => inTri(q.slice(0, 3).map((p) => p[0]), q.slice(0, 3).map((p) => p[1]), x, z) || inTri([q[0][0], q[2][0], q[3][0]], [q[0][1], q[2][1], q[3][1]], x, z);
  /** Height of a piece at a point: as the plane of the triangle there. */
  const level = (q, x, z) => { const [a, b, c] = inTri([q[0][0], q[1][0], q[2][0]], [q[0][1], q[1][1], q[2][1]], x, z) ? [q[0], q[1], q[2]] : [q[0], q[2], q[3]], D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]), u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (z - c[1])) / D, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (z - c[1])) / D; return u * a[2] + v * b[2] + (1 - u - v) * c[2]; };
  const close = new Map(); for (const s of slabs) { const x = s.q.map((p) => p[0]), z = s.q.map((p) => p[1]); for (let i = Math.floor(Math.min(...x) / 8); i <= Math.floor(Math.max(...x) / 8); i++) for (let j = Math.floor(Math.min(...z) / 8); j <= Math.floor(Math.max(...z) / 8); j++) { const k = i * 100 + j; if (close.has(k)) close.get(k).push(s); else close.set(k, [s]); } }
  const walk = (x, z) => (close.get(Math.floor(x / 8) * 100 + Math.floor(z / 8)) ?? []).find((s) => quad(s.q, x, z));
  count.walks += slabs.length; count.brick += slabs.filter((s) => s.brick).length;
  const F = []; // the foot of every flight: place, way out, half width
  for (let k = 0; k < steps.length; k += STOOP.n) { const [x, z, w, , , n, D, T, W, turn] = steps.slice(k, k + STOOP.n), c = Math.cos(w), e = -Math.sin(w), f = D + (n - 1) * T; if (!turn) F.push([x + c * f, z + e * f, c, e, W / 2, 1]); else F.push([x + c * (f + 0.55) - turn * 0 , z + e * (f + 0.55), turn * -e * -1 * -1, 0, 0.5, 2]); }
  for (let k = 0; k < doors.length; k += 4) if (Math.abs(doors[k + 3] - 0.95) < 1e-3) F.push([doors[k] + Math.cos(doors[k + 2]) * 0.6, doors[k + 1] - Math.sin(doors[k + 2]) * 0.6, Math.cos(doors[k + 2]), -Math.sin(doors[k + 2]), 0.6, 0]);
  for (const [x, z, c, e, w, what] of F) {
    if (what === 2) continue; if (!what && (x < 0 || z < 0 || x >= size || z >= size) || job.clear?.some((q) => q.what & 40 && inRing(q.ring, x, z))) continue;
    count.doors++; if (what) count.steps++;
    const p = (d, t) => [x + c * d - e * t, z + e * d + c * t], hard = (d, t) => { const q = p(d, t); return HARD.has(at(...q)); }, X = X0 + x, Z = Z0 + z;
    if (spot && Math.hypot(X - spot[0], Z - spot[1]) < 4) { console.log(X.toFixed(1), Z.toFixed(1), what ? 'steps' : 'level', c.toFixed(2), e.toFixed(2)); for (let t = -2.4; t <= 2.41; t += 0.2) { let l = ''; for (let d = -1; d < 12; d += 0.3) { const q = p(d, t), k = at(...q), b = rast(...q) === C.BUILDING; l += walk(...q) ? (HARD.has(k) ? '%' : 'w') : b ? 'H' : k < 0 ? '|' : ROAD.has(k) ? '=' : k === C.SIDEWALK ? '#' : HARD.has(k) ? '+' : '.'; } console.log(l); } }
    let to = -1, border = false; for (let d = 0.05; d < 30; d += 0.05) { const k = at(...p(d, 0)); if (k < 0) { border = true; break; } if (rast(...p(d, 0)) === C.BUILDING || k === C.BUILDING || rast(...p(d, 0)) === C.BUILDING) break; if (HARD.has(k)) { to = d; break; } }
    const has = (d, t) => !!walk(...p(d, t)); let bare = 0, any = 0; const till = to < 0 ? 8 : to; for (let d = 0.05; d < till; d += 0.1) if (has(d, 0)) any += 0.1; else bare += 0.1;
    if (to < 0) { count.edge += border; if (border) { for (let d = 0.05; d < 28; d += 0.05) { const q = p(d, 0); let k = at(...q); if (k < 0) k = beyond(X0 + q[0], Z0 + q[1], size); if (k < 0) break; if (HARD.has(k)) { edges.push([X0 + q[0], Z0 + q[1], ROAD.has(k) ? 1 : 2]); break; } } } if (border) bad(any ? 'edge of a tile, walk' : 'edge of a tile, no walk', X, Z, ''); else if (any > 0.3) count.turned++; else if (what) bad('steps without a way', X, Z, ''); continue; }
    if (what && any < 0.1 && to > 0.2) bad(to > 0.6 ? 'no walk' : 'strip of lawn below the steps', X, Z, to.toFixed(2));
    else if (what && bare > 0.2) bad('gap', X, Z, bare.toFixed(2));
    if (any > 0.1) {
      // How far the corners reach: over the first pavement, or short of it.
      const side = [-1, 1].map((o) => { let t = 0; while (t < 1.6 && has(to / 2, o * (t + 0.05))) t += 0.05; return t; }), t0 = -side[0] + 0.08, t1 = side[1] - 0.08;
      if (Math.abs(side[1] - side[0]) > 0.16 && !HARD.has(at(...p(to / 2, side[1] < side[0] ? t1 + 0.16 : t0 - 0.16)))) bad('beside the steps', X, Z, ((side[1] - side[0]) / 2).toFixed(2));
      for (const t of [t0, t1]) { let e = -1; for (let d = 0.05; d < to + 3; d += 0.05) { const k = at(...p(d, t)); if (k < 0) break; if (HARD.has(k)) { e = d; break; } } if (e < 0) continue; let miss = 0, over = 0; for (let d = 0.1; d < e; d += 0.05) if (!has(d, t)) miss += 0.05; for (let d = e + 0.05; d < e + 3 && has(d, t); d += 0.05) over += 0.05; if (miss > 0.2) { bad('a corner stops short', X, Z, miss.toFixed(2)); break; } if (over > 0.3) { bad('over the sidewalk', X, Z, over.toFixed(2)); break; } }
      let deep = 0, high = 0; for (let d = 0.1; d < to; d += 0.3) { const q = p(d, 0), s = walk(...q), g = y(...q); if (s && g !== null) { const h = level(s.q, ...q); if (h < g) deep = Math.max(deep, g - h); if (h > g + 0.16) high = Math.max(high, h - g); } } if (high) bad('floats', X, Z, high.toFixed(2)); if (deep > 0) bad('under the lawn', X, Z, deep.toFixed(2));
    }
  }
  for (const { q } of slabs) lanes.push(q.flatMap((v) => [Math.round((X0 + v[0]) * 100) / 100, Math.round((Z0 + v[1]) * 100) / 100])); for (let k = 0; k < doors.length; k += 4) { const c = Math.cos(doors[k + 2]), e = -Math.sin(doors[k + 2]), x = X0 + doors[k], z = Z0 + doors[k + 1], d = Math.max(1.8, doors[k + 3] + 0.6); lanes.push([[-0.2, -0.7], [-0.2, 0.7], [d, 0.7], [d, -0.7]].flatMap(([u, v]) => [Math.round((x + c * u - e * v) * 100) / 100, Math.round((z + e * u + c * v) * 100) / 100])); }
  // What stands on a front walk or right before a door: furniture and trunks.
  { const q = size / 65535, W = { 0: 'lamp', 2: 'stop sign', 3: 'bench', 4: 'bus stop', 5: 'hydrant', 6: 'bike dock', 7: 'bike rack', 8: 'bin', 9: 'column', 14: 'mailbox', 16: 'pay box', 17: 'sign', 21: 'planter', 22: 'newspaper box', 23: 'board' }, A = []; for (let k = 0; k < (keep.px?.length ?? 0); k++) if (W[keep.pt[k]]) A.push([keep.px[k] * q, keep.py[k] * q, W[keep.pt[k]]]); const t = res.res.trees; for (let k = 0; k < (t?.n ?? 0); k++) A.push([t.m[k * 16 + 12], t.m[k * 16 + 14], 'trunk']);
    for (const [x, z, n] of A) { if ([[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].some(([u, v]) => walk(x + u, z + v))) bad(`${n} on a front walk`, X0 + x, Z0 + z, ''); else for (let k = 0; k < doors.length; k += 4) { const c = Math.cos(doors[k + 2]), e = -Math.sin(doors[k + 2]), dx = x - doors[k], dz = z - doors[k + 1], d = dx * c + dz * e, w = Math.abs(dx * e - dz * c); if (d > -0.2 && d < Math.max(1.8, doors[k + 3] + 0.6) && w < 0.7) { bad(`${n} before a door`, X0 + x, Z0 + z, d.toFixed(1)); break; } } } }
  // Pieces that lie on paving of the map, in a house or on another walk.
  for (const s of slabs) { let hard = 0, wall = 0, road = 0, twice = 0, n = 0; const [A, B, D, E] = s.q; for (let i = 0.1; i < 1; i += 0.2) for (let j = 0.1; j < 1; j += 0.2) { const x = (A[0] * (1 - i) + E[0] * i) * (1 - j) + (B[0] * (1 - i) + D[0] * i) * j, z = (A[1] * (1 - i) + E[1] * i) * (1 - j) + (B[1] * (1 - i) + D[1] * i) * j, k = at(x, z); n++; if (ROAD.has(k)) road++; else if (HARD.has(k)) hard++; if (rast(x, z) === C.BUILDING) wall++; if ((close.get(Math.floor(x / 8) * 100 + Math.floor(z / 8)) ?? []).some((o) => o !== s && quad(o.q, x, z))) twice++; } const X = X0 + (A[0] + D[0]) / 2, Z = Z0 + (A[1] + D[1]) / 2; if (road > n * 0.2) bad('slab in a roadway', X, Z, ''); else if (hard > n * 0.3 && Math.hypot(E[0] - A[0], E[1] - A[1]) > 0.4) bad('slab over paving', X, Z, (hard / n).toFixed(1)); if (wall > n * 0.3) bad('slab in a house', X, Z, ''); if (twice > n * 0.3) bad('slab over slab', X, Z, ''); }
}
function inRing(r, x, z) { let on = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) on = !on; return on; }
writeFileSync(file, JSON.stringify({ out, count, edges, lanes })); process.exit(0);
