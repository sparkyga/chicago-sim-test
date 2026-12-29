// One part of what tests/tools/joints.mjs starts: goes over a strip of the map tile by tile. Everything that sticks out of a house is covered with points a hand apart. Points of two different things in one cell
// of 15 cm, or a point inside a wall, a car or a trunk, say that the two meet. One line for every pair of a house and a thing.
import { statSync, writeFileSync } from 'node:fs';
import { PEN } from '../../src/world/build/grow';
import { P } from '../../src/world/build/props';
import { inRing } from '../../src/world/collision';
import { boot, pause, THREE } from './boot.mjs';

const [, , part, parts, file, only, every = 1] = process.argv, near = only ? only.split(',').map(Number) : null, seen = new Map(), post = Worker.prototype.postMessage, back = self.postMessage;
// The gardens and the backs of the houses belong to somebody else and take most of the time. And what the worker makes is kept as it comes, before the world packs it.
Worker.prototype.postMessage = function (m) { if (m.type === 'near') m = { ...m, clear: [...(m.clear ?? []), { what: PEN, ring: new Float32Array([-9, -9, 999, -9, 999, 999, -9, 999]) }] }; const f = m.type === 'near' && m.at ? m.at.join() : ''; if (f) (this.want ??= new Map()).set(m.id, f); post.call(this, m); };
const get = (w) => { const f = w.onmessage; if (f && !f.joint) { const g = (e) => { const k = w.want?.get(e.data.id); if (k && e.data.res?.props) seen.set(k, e.data.res); f.call(w, e); }; g.joint = true; w.onmessage = g; } };
const send = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m) { get(this); send.call(this, m); };
const s = await boot({ radius: 190, settings: { life: 0 } }), { game: G, world: W } = s, { x0, z0, chunk } = W.man, K = W.collision, found = new Map();
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
const weigh = (i, j) => { const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk; return 40 + statSync(`${process.env.SIM_ROOT}/public/data/c/${i}_${j}.bin`).size / 1000 + 2 * G.sites.list.filter((q) => Math.hypot(q.x - x, q.z - z) < 180).length; }; // files with many houses are large
const all = W.man.chunks.filter(([i]) => i % every === 0).filter(([i, j]) => !near || Math.hypot(x0 + (i + 0.5) * chunk - near[0], z0 + (j + 0.5) * chunk - near[1]) < near[2] + 182).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), share = all.reduce((o, [i, j]) => [...o, o.at(-1) + weigh(i, j)], [0]), mine = all.filter((_, k) => { const f = ((share[k] + share[k + 1]) / 2 / share.at(-1)) * parts; return f >= +part && f < +part + 1; });
const CELL = 0.15, STEP = 0.13, CAR = [[2.375, 0.92, 1.5], [2.325, 0.94, 1.7], [2.075, 0.89, 1.5], [2.85, 0.99, 1.9], [2.55, 0.98, 1.9], [2.95, 1.02, 2.5]], NAME = Object.fromEntries(Object.entries(P).map(([k, v]) => [v, k.toLowerCase()])), FLATTER = new Set([P.HUMP, P.GREEN]), v = new THREE.Vector3(), M4 = new THREE.Matrix4(), I4 = new THREE.Matrix4();
const cell = (x, y, z) => (Math.floor(x / CELL) + 100) * 4e6 + (Math.floor(z / CELL) + 100) * 2000 + Math.floor((y + 20) / CELL);
/** Points on a triangle, a step apart, not on its very edge. */
const cover = (A, B, C, f) => { const l = Math.max(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2]), Math.hypot(C[0] - B[0], C[1] - B[1], C[2] - B[2])), n = Math.min(200, Math.max(1, Math.ceil(l / STEP))); for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const u = (i + 1 / 3) / n, w = (j + 1 / 3) / n, t = 1 - u - w; f(A[0] * t + B[0] * u + C[0] * w, A[1] * t + B[1] * u + C[1] * w, A[2] * t + B[2] * u + C[2] * w); } };
const note = (id, a, b, x, y, z, s = '') => { const k = `${id}|${a}|${b}`, e = found.get(k); if (e) { e.n++; } else found.set(k, { a, b, x: +x.toFixed(1), z: +z.toFixed(1), y: +y.toFixed(1), n: 1, s }); };
const t1 = Date.now(), T_ = {}; let houses = 0, t_ = 0; const lap = (n) => { const t = performance.now(); if (n) T_[n] = (T_[n] ?? 0) + t - t_; t_ = t; };
for (const [ci, cj] of mine) {
  const X0 = x0 + ci * chunk, Z0 = z0 + cj * chunk, X = X0 + chunk / 2, Z = Z0 + chunk / 2, t0 = Date.now(); lap();
  while (Date.now() - t0 < 9000) { W.update(X, Z); G.sites.update(0, X, Z); if (W.isReady(X, Z, 150) && G.sites.ready(X, Z)) break; await pause(); }
  lap('load'); const R = seen.get(`${X},${Z}`), c = W.chunkAt(X, Z); for (const k of seen.keys()) { const [x, z] = k.split(',').map(Number); if (Math.hypot(x - X, z - Z) > 900) seen.delete(k); }
  if (!R || !c || !R.keep.bstyle) continue;
  const a = R.keep, nb = a.bstyle.length, H = (x, z) => c.H.at(x, z), kind = (x, z) => (x < 0 || z < 0 || x >= chunk || z >= chunk ? 0 : a.cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]);
  // The walls of every house, those of the neighbouring tiles too, by squares of 4 m.
  const cells = new Map(), walls = (x, z) => { const i = Math.floor(x / 4), j = Math.floor(z / 4), k = i * 1000 + j; let l = cells.get(k); if (!l) { l = K.near(X0 + (i + 0.5) * 4, Z0 + (j + 0.5) * 4, 3, []).filter((p) => p.style >= 0 && p.style < 15 && p.z1 - p.z0 > 1.5); cells.set(k, l); } return l; };
  const deep = (r, x, z) => { let d = 1e9; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const dx = r[i] - r[j], dz = r[i + 1] - r[j + 1], ex = x - r[j], ez = z - r[j + 1], t = Math.max(0, Math.min(1, (ex * dx + ez * dz) / (dx * dx + dz * dz || 1))), u = ex - dx * t, w = ez - dz * t, q = u * u + w * w; if (q < d) d = q; } return Math.sqrt(d); };
  const own = Array.from({ length: nb }, (_, b) => { const o = []; for (let q = a.bp0[b]; q < a.bp0[b + 1]; q++) { const n = a.pr0[q], f = a.rv0[n], e = a.rv0[n + 1], r = new Float64Array((e - f) * 2); for (let i = 0; i < r.length; i++) r[i] = chunk / 2 + a.vxy[f * 2 + i] / 100; o.push(r); } return o; });
  const mineKey = own.map((o) => new Set(o.map((r) => `${(X0 + r[0]).toFixed(1)},${(Z0 + r[1]).toFixed(1)}`))), keyOf = new Map(), isOwn = (b, p) => { let k = keyOf.get(p); if (!k) keyOf.set(p, (k = `${p.rings[0][0].toFixed(1)},${p.rings[0][1].toFixed(1)}`)); return mineKey[b].has(k); };
  const inside = (x, y, z, b) => { const l = walls(x, z); for (let i = 0; i < l.length; i++) { const p = l[i]; if (y > p.z0 + 0.05 && y < p.z1 - 0.05 && (b < 0 || !isOwn(b, p)) && inRing(p.rings[0], X0 + x, Z0 + z)) { const d = deep(p.rings[0], X0 + x, Z0 + z); if (d > 0.12) return p; } } return null; };
  // Points of everything that sticks out, by cell: which house, and which part of it.
  const out = new Map(), cols = new Set(), names = [], ids = new Map(), last = [-1, '', 0], group = (b, n) => { if (last[0] === b && last[1] === n) return last[2]; const k = `${b}|${n}`; let g = ids.get(k); if (g === undefined) { g = names.length; ids.set(k, g); names.push([b, n]); } last[0] = b; last[1] = n; return (last[2] = g); };
  const cars = []; if (R.cars?.box) for (let i = 0; i < R.cars.box.length; i += 5) { const [x, z, w, y, t] = R.cars.box.subarray(i, i + 5), d = CAR[t] ?? CAR[0]; cars.push({ x, z, y, c: Math.cos(w), s: Math.sin(w), l: d[0] - 0.05, w: d[1] - 0.05, h: d[2] }); }
  const lot = new Map(), put = (m, o, r) => { for (let i = Math.floor((o.x - r) / 4); i <= Math.floor((o.x + r) / 4); i++) for (let j = Math.floor((o.z - r) / 4); j <= Math.floor((o.z + r) / 4); j++) { const k = i * 1000 + j; (m.get(k) ?? m.set(k, []).get(k)).push(o); } }, at = (m, x, z) => m.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) ?? [];
  for (const q of cars) put(lot, q, 3.2);
  const trunks = new Map(), T = R.trees?.m, spots = new Set(); if (T) for (let i = 0; i < T.length; i += 16) spots.add(`${T[i + 12].toFixed(2)},${T[i + 14].toFixed(2)}`);
  for (let i = 0; i < R.posts.length; i += 5) if (spots.has(`${R.posts[i].toFixed(2)},${R.posts[i + 1].toFixed(2)}`)) put(trunks, { x: R.posts[i], z: R.posts[i + 1], r: R.posts[i + 2], y: R.posts[i + 3], y1: Math.max(R.posts[i + 4], R.posts[i + 3] + 3) }, 0.6);
  /** The same questions for a point of a house and for one of a thing made by hand. */
  const ask = (id, n, x, y, z, s) => {
    for (const q of at(lot, x, z)) { const dx = x - q.x, dz = z - q.z; if (y > q.y + 0.2 && y < q.y + q.h && Math.abs(dx * q.c - dz * q.s) < q.l && Math.abs(dx * q.s + dz * q.c) < q.w) note(id, n, 'car', X0 + x, y - q.y, Z0 + z, s); }
    for (const q of at(trunks, x, z)) if (y > q.y + 0.1 && y < q.y1 && Math.hypot(x - q.x, z - q.z) < q.r + 0.05) note(id, n, 'trunk', X0 + x, y - q.y, Z0 + z, s);
  };
  const paved = (x, z) => { const k = kind(x, z); return k >= 1 && k <= 6; }; // the map knows it to half a metre
  let skin = new Map(), who = -1;
  const point = (b, n, x, y, z) => {
    if (b !== who) { skin = new Map(); who = b; }
    if (x < 0 || z < 0 || x >= chunk || z >= chunk) return;
    const m = Math.floor(x * 10) * 2600 + Math.floor(z * 10); let d = skin.get(m); // how far out of the wall, the same for all heights over a spot
    if (d === undefined) { d = 9; for (const r of own[b]) d = Math.min(d, inRing(r, x, z) ? 0 : deep(r, x, z)); skin.set(m, d); }
    if (d < 0.1) return;
    const id = `${ci}.${cj}.${b}`, g = H(x, z), up = y - g;
    if (n !== 'walk') {
      if (inside(x, y, z, b)) note(id, n, 'wall', X0 + x, up, Z0 + z);
      const k = kind(x, z); if (d > 0.55 && up > 0.3 && up < 2.1 && k >= 1 && k <= 6 && n !== 'post of a canopy' && [-0.3, 0.3].every((o) => paved(x + o, z) && paved(x, z + o))) note(id, n, k === 6 ? 'sidewalk' : k === 5 ? 'parking' : k === 3 || k === 4 ? 'alley' : 'roadway', X0 + x, up, Z0 + z);
      if (up < 0) return;
    } else { if (inside(x, y + 0.3, z, b)) note(id, n, 'wall', X0 + x, up, Z0 + z); y += 0.2; }
    ask(id, n, x, y, z);
    if (d < 0.3) return; // what lies flat on a wall may touch what somebody hung there
    const h = cell(x, y, z), e = group(b, n), l = out.get(h); if (!l) out.set(h, [e]); else if (!l.includes(e)) l.push(e);
    cols.add(Math.floor(x) * 1000 + Math.floor(z));
  };
  const sweep = (g, b0, of, f) => { const { pos, idx } = g; let b = 0; for (let i = 0; i < idx.length; i += 3) { const k = idx[i]; if (k < b0[0] || k >= b0[b0.length - 1]) continue; let lo = 0, hi = b0.length - 1; if (k >= b0[b] && k < b0[b + 1]) lo = b; else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (b0[m] <= k) lo = m; else hi = m; } b = lo; const n = of(b, k); if (!n || n === 'rear') continue; const [A, B, C] = [k, idx[i + 1], idx[i + 2]].map((q) => [pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]]); f(b, n, A, B, C); } };
  // Which side of the house a thing hangs on: the walls say it.
  const kinds = Array.from({ length: nb }, () => []); if (R.facades) { const { inf, pos, own: o } = R.facades; for (let b = 0; b < nb; b++) for (let k = o[b]; k + 3 < o[b + 1]; k += 4) { const f = inf[k * 4 + 1]; if (!(f & 224) && f & 16) kinds[b].push([pos[k * 3] + chunk / 2, pos[k * 3 + 2] + chunk / 2, pos[k * 3 + 3] + chunk / 2, pos[k * 3 + 5] + chunk / 2, f & 3]); } }
  const sideOf = (b, x, z) => { let d = 1e9, k = 2; for (const [ax, az, bx, bz, f] of kinds[b]) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(x - ax - dx * t, z - az - dz * t); if (e < d - 0.01) { d = e; k = f; } } return k; };
  const col = R.props.col, CODE = { 40: 'rail', 26: 'awning or canopy', 60: 'walk', 62: 'walk', 61: 'fire escape' }, ground = Array.from({ length: nb }, (_, b) => a.bgmed[b] / 100);
  sweep(R.props, R.props.houses, (b, k) => {
    const x = R.props.pos[k * 3], y = R.props.pos[k * 3 + 1], z = R.props.pos[k * 3 + 2], m = CODE[col[k * 4 + 3]]; if (m === 'walk') return m; if (col[k * 4] === 0xb4 && col[k * 4 + 1] === 0x90 && col[k * 4 + 2] === 0x3e) return 'post of a canopy';
    if (y > a.pz1[a.bp0[b]] / 100 + 0.3) return ''; const e = sideOf(b, x, z); if (e === 3) return ''; return e === 2 ? (m === CODE[26] ? m : y - ground[b] < 2.4 ? 'steps and porch' : 'porch above') : m === 'fire escape' ? m : 'side';
  }, (b, n, A, B, C) => cover(A, B, C, (x, y, z) => point(b, n, x, y, z)));
  if (R.facades) { const { inf, pos } = R.facades, STUFF = ['trim', 'cloth over a shop', 'trim', 'trim', 'sign', 'trim', 'cloth over a shop', 'trim', 'trim', 'sign', 'flag', 'cloth over a shop'], h = chunk / 2; sweep(R.facades, R.facades.own, (b, k) => { const f = inf[k * 4 + 1]; return a.bstyle[b] === 15 ? '' : f & 32 ? 'bay' : f & 64 ? STUFF[inf[k * 4 + 2]] ?? 'trim' : ''; }, (b, n, A, B, C) => cover(A, B, C, (x, y, z) => point(b, n, x + h, y, z + h))); }
  houses += nb;
  lap('attached');
  const FACADE = new Set(['bay', 'sign', 'flag', 'cloth over a shop']);
  // One house against another, and the porch of a house against its own bays, awnings and signs.
  for (const [h, l] of out) if (l.length > 1) for (const p of l) for (const q of l) { const [b, n] = names[p], [d, m] = names[q], x = (Math.floor(h / 4e6) - 100) * CELL, y = (h % 2000) * CELL - 20, z = (Math.floor((h % 4e6) / 2000) - 100) * CELL; if (n === 'walk' || m === 'walk') continue; if (b < d && n !== 'trim' && m !== 'trim') note(`${ci}.${cj}.${b}.${d}`, n < m ? n : m, `${n < m ? m : n} next door`, X0 + x, y - H(x, z), Z0 + z); else if (b === d && FACADE.has(n) && !FACADE.has(m) && !(n === 'bay' && m === 'steps and porch') && m !== 'trim') note(`${ci}.${cj}.${b}`, n, `own ${m}`, X0 + x, y - H(x, z), Z0 + z); }
  // Street furniture, wires and what is made by hand, against the same cells.
  const meet = (id, what, x, y, z) => { const l = out.get(cell(x, y, z)); if (l) for (const e of l) { const [b, n] = names[e]; note(`${ci}.${cj}.${b}.${id}`, n, what, X0 + x, y - H(x, z), Z0 + z, typeof id === 'string' ? id : ''); } };
  const close = (A, B, C) => { for (const p of [A, B, C, [(A[0] + B[0] + C[0]) / 3, 0, (A[2] + B[2] + C[2]) / 3]]) for (const [u, w] of [[0, 0], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]]) if (cols.has(Math.floor(p[0] + u) * 1000 + Math.floor(p[2] + w))) return true; return Math.hypot(A[0] - B[0], A[2] - B[2]) > 1.5 || Math.hypot(C[0] - B[0], C[2] - B[2]) > 1.5; };
  const things = new Map(), doorway = new Map(), D = R.doors, bars = (x, y, z, n, id) => { for (const d of at(doorway, x, z)) { const dx = x - d.x, dz = z - d.z, u = dx * d.c - dz * d.s, w = dx * d.s + dz * d.c, up = y - H(x, z); if (u > d.from && u < d.to && Math.abs(w) < 0.4 && up > 0.35 && up < 1.9) note(`${ci}.${cj}.d${d.i}.${id}`, 'door', n, X0 + d.x, up, Z0 + d.z, typeof id === 'string' ? id : ''); } };
  for (let i = 0; i < D.length; i += 4) { const e = D[i + 3]; put(doorway, { i, x: D[i], z: D[i + 1], c: Math.cos(D[i + 2]), s: Math.sin(D[i + 2]), from: e > 1 ? e - 0.6 : 0.35, to: (e || 0.9) + 0.6 }, (e || 1) + 1.2); }
  for (const l of new Set([...trunks.values()].flat())) bars(l.x, H(l.x, l.z) + 1, l.z, 'trunk', 0);
  for (const q of cars) for (let u = -q.l; u <= q.l; u += 0.3) for (let w = -q.w; w <= q.w; w += 0.3) { const x = q.x + u * q.c + w * q.s, z = q.z - u * q.s + w * q.c; bars(x, H(x, z) + 0.8, z, 'car', 0); }
  if (a.pt) sweep(R.props, R.props.items, (i) => (FLATTER.has(a.pt[i]) ? '' : NAME[a.pt[i]] ?? 'thing'), (i, n, A, B, C) => { if (!close(A, B, C) && !at(doorway, A[0], A[2]).length) return; cover(A, B, C, (x, y, z) => { meet(i, n, x, y, z); bars(x, y, z, n, i); }); });
  { const { pos, idx, houses: o } = R.props, end = o[o.length - 1]; for (let i = 0; i < idx.length; i += 3) { const k = idx[i]; if (k < end || (col[k * 4 + 3] !== 17 && col[k * 4 + 3] !== 18)) continue; const [A, , C] = [k, idx[i + 1], idx[i + 2]].map((q) => [pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]]), l = Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2]); for (let t = 0.3; t < l - 0.3; t += 0.12) { const f = t / l, x = A[0] + (C[0] - A[0]) * f, y = A[1] + (C[1] - A[1]) * f, z = A[2] + (C[2] - A[2]) * f; meet('', 'wire', x, y, z); const p = inside(x, y, z, -1); if (p && deep(p.rings[0], X0 + x, Z0 + z) > 0.4) note(`w${p.rings[0][0]},${p.rings[0][1]}`, 'wire', 'wall', X0 + x, y - H(x, z), Z0 + z, [X0 + A[0], Z0 + A[2], X0 + C[0], Z0 + C[2]].map((v) => v.toFixed(1)).join(' ')); } } }
  lap('things');
  const busy = new Uint8Array(65536), stir = (x, z, r) => { for (let j = Math.max(0, Math.floor(z - r)); j <= Math.min(255, z + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(255, x + r); i++) busy[j * 256 + i] = 1; }; // the square metres where a meeting is possible
  for (const k of cols) stir(Math.floor(k / 1000) + 0.5, (k % 1000) + 0.5, 0.1); for (const q of cars) stir(q.x, q.z, 3); for (const q of new Set([...trunks.values()].flat())) stir(q.x, q.z, 0.6); for (let i = 0; i < D.length; i += 4) stir(D[i], D[i + 1], (D[i + 3] || 1) + 0.8);
  for (const q of G.sites.list) { // what is made by hand
    const root = G.sites.live.get(q.id)?.root; if (!root || !q.id) continue; root.updateMatrixWorld(true);
    root.traverseVisible((o) => {
      const g = o.isMesh && o.geometry, p = g?.attributes?.position; if (!p || o.userData?.moves) return; const ix = g.index, n = ix ? ix.count : p.count, many = o.isInstancedMesh ? Math.min(o.count, 400) : 1; if (n > 3e6) return;
      if (!g.boundingBox) g.computeBoundingBox();
      for (let k = 0; k < many; k++) {
        if (o.isInstancedMesh) { o.getMatrixAt(k, I4); M4.multiplyMatrices(o.matrixWorld, I4); } else M4.copy(o.matrixWorld);
        const B = g.boundingBox.clone().applyMatrix4(M4); if (B.max.x < X0 || B.min.x > X0 + chunk || B.max.z < Z0 || B.min.z > Z0 + chunk) continue;
        const N = p.count, V = new Float32Array(N * 3), E = M4.elements; for (let i = 0; i < N; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); V[i * 3] = E[0] * x + E[4] * y + E[8] * z + E[12] - X0; V[i * 3 + 1] = E[1] * x + E[5] * y + E[9] * z + E[13]; V[i * 3 + 2] = E[2] * x + E[6] * y + E[10] * z + E[14] - Z0; }
        for (let i = 0; i + 2 < n; i += 3) {
          const a = (ix ? ix.getX(i) : i) * 3, b = (ix ? ix.getX(i + 1) : i + 1) * 3, c = (ix ? ix.getX(i + 2) : i + 2) * 3, lo = Math.max(0, Math.floor(Math.min(V[a], V[b], V[c]))), hi = Math.min(255, Math.floor(Math.max(V[a], V[b], V[c]))), l = Math.max(0, Math.floor(Math.min(V[a + 2], V[b + 2], V[c + 2]))), h = Math.min(255, Math.floor(Math.max(V[a + 2], V[b + 2], V[c + 2])));
          if (hi - lo > 40 || h - l > 40) continue; let any = false; for (let j = l; j <= h && !any; j++) for (let i = lo; i <= hi && !any; i++) if (busy[j * 256 + i]) any = true; if (!any) continue;
          cover([V[a], V[a + 1], V[a + 2]], [V[b], V[b + 1], V[b + 2]], [V[c], V[c + 1], V[c + 2]], (x, y, z) => { if (x < 0 || z < 0 || x >= chunk || z >= chunk || !busy[Math.floor(z) * 256 + Math.floor(x)] || y < H(x, z) + 0.15) return; meet(q.id, 'made by hand', x, y, z); ask(`${ci}.${cj}.${q.id}`, 'made by hand', x, y, z, q.id); bars(x, y, z, 'made by hand', q.id); });
        }
      }
    });
  }
  lap('hand'); if (process.env.LAPS && Date.now() - t0 > 5000) console.log(ci, cj, X, Z, Date.now() - t0, 'ms', JSON.stringify(T_));
}
if (process.env.LAPS) console.log(JSON.stringify(T_));
const list = [...found.values()].filter((q) => !near || Math.hypot(q.x - near[0], q.z - near[1]) < near[2]);
writeFileSync(file, JSON.stringify(list)); console.log(`part ${part}: ${mine.length} tiles, ${houses} houses, ${list.length} pairs, ${((Date.now() - t1) / 1000).toFixed(0)} s`); process.exit(0);
