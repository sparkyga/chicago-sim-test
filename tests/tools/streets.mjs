// Counts everything odd on the streets of the whole map, from the files in public/data alone. tests/data.test.mjs uses it.
//   node tests/tools/streets.mjs [folder] [--list check] [--max 12]      one line per check: how many, and where the first ones are
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const T = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
function read(file) {
  const b = gunzipSync(readFileSync(file)), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), n = new DataView(buf).getUint32(4, true), head = JSON.parse(b.subarray(8, 8 + n).toString()), a = {};
  for (const [k, [t, off, len]] of Object.entries(head.a)) a[k] = new T[t](buf, 8 + n + off, len);
  return { a, m: head.m };
}
export const LAMP = 0, SIGNAL = 1, STOP = 2, BENCH = 3, BUS = 4, HYDRANT = 5, DIVVY = 6, BIKERACK = 7, BIN = 8, COLUMN = 9, PIER = 13, MAILBOX = 14;
const NAMES = { 0: 'lamp', 1: 'signal', 2: 'stop sign', 3: 'bench', 4: 'bus stop', 5: 'hydrant', 6: 'bike dock', 7: 'bike rack', 8: 'bin', 9: 'column', 13: 'pier', 14: 'mailbox' };
const ROAD = new Uint8Array(256), WALK = new Uint8Array(256), WATER = new Uint8Array(256);
for (const k of [1, 2, 30, 31, 32]) ROAD[k] = 1;
for (const k of [6, 7, 8, 9, 10, 18, 25, 33, 37]) WALK[k] = 1;
for (const k of [27, 28, 29]) WATER[k] = 1;

/** Things by square of the map, for quick looks at what is close. */
class Near {
  constructor(size = 16) { this.c = size; this.m = new Map(); }
  add(x0, z0, x1, z1, v) { for (let i = Math.floor(x0 / this.c); i <= Math.floor(x1 / this.c); i++) for (let j = Math.floor(z0 / this.c); j <= Math.floor(z1 / this.c); j++) { const k = i * 65536 + j, l = this.m.get(k); if (l) l.push(v); else this.m.set(k, [v]); } }
  get(x, z, r) { const o = new Set(); for (let i = Math.floor((x - r) / this.c); i <= Math.floor((x + r) / this.c); i++) for (let j = Math.floor((z - r) / this.c); j <= Math.floor((z + r) / this.c); j++) for (const v of this.m.get(i * 65536 + j) ?? []) o.add(v); return o; }
}
const segment = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(px - ax - dx * t, pz - az - dz * t), t]; };
const inRing = (r, x, z) => { let on = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) on = !on; return on; };

export function load(dir) {
  const man = JSON.parse(readFileSync(`${dir}/manifest.json`)), S = man.chunk, W = man.nx * 512, H = man.nz * 512, cls = new Uint8Array(W * H), N = man.nx * 128 + 1, hgt = new Int16Array(N * (man.nz * 128 + 1));
  const M = { man, cars: [], props: [], trees: [], houses: [], rails: [], decks: [], edges: [], cls, W, H };
  for (const [i, j] of man.chunks) {
    const { a } = read(`${dir}/c/${i}_${j}.bin`), X = man.x0 + i * S, Z = man.z0 + j * S, q = S / 65535;
    for (let r = 0; r < 512; r++) cls.set(a.cls.subarray(r * 512, r * 512 + 512), (j * 512 + r) * W + i * 512);
    for (let r = 0; r < 129; r++) hgt.set(a.hgt.subarray(r * 129, r * 129 + 129), (j * 128 + r) * N + i * 128);
    for (let k = 0; k < (a.cx?.length ?? 0); k++) { const v = (a.cv[k] * 7) % 100, t = v < 36 ? 0 : v < 72 ? 1 : v < 83 ? 2 : v < 91 ? 3 : v < 97 ? 4 : 5, g = (a.ca[k] / 256) * Math.PI * 2; M.cars.push({ x: X + a.cx[k] * q, z: Z + a.cy[k] * q, ux: Math.cos(g), uz: -Math.sin(g), l: [2.375, 2.325, 2.075, 2.85, 2.55, 2.95][t], w: [0.92, 0.94, 0.89, 0.99, 0.98, 1.02][t], t }); }
    for (let k = 0; k < (a.px?.length ?? 0); k++) { const g = (a.pa[k] / 256) * Math.PI * 2; M.props.push({ x: X + a.px[k] * q, z: Z + a.py[k] * q, k: a.pt[k], ux: Math.cos(g), uz: -Math.sin(g), v: a.pv[k], high: !!a.ph && a.ph[k] > -32768 }); }
    for (let k = 0; k < (a.tx?.length ?? 0); k++) M.trees.push({ x: X + a.tx[k] * q, z: Z + a.ty[k] * q, h: a.th[k] * 0.2, r: Math.min(0.42, 0.1 + a.th[k] * 0.2 * 0.018), crown: a.tr[k] * 0.05 });
    for (let b = 0; b < a.bstyle.length; b++) { const p = a.pr0[a.bp0[b]], s = a.rv0[p], n = a.rv0[p + 1] - s, r = new Float64Array(n * 2); for (let k = 0; k < n; k++) { r[k * 2] = X + S / 2 + a.vxy[(s + k) * 2] / 100; r[k * 2 + 1] = Z + S / 2 + a.vxy[(s + k) * 2 + 1] / 100; } M.houses.push({ r, style: a.bstyle[b], f: a.vf.slice(s, s + n), flag: a.bflag[b], seed: a.bseed[b], h: a.bh[b] / 100 }); }
    if (a.t0) for (let l = 0; l + 1 < a.t0.length; l++) for (let k = a.t0[l]; k + 1 < a.t0[l + 1]; k++) M.rails.push({ ax: X + S / 2 + a.txy[k * 2] / 100, az: Z + S / 2 + a.txy[k * 2 + 1] / 100, bx: X + S / 2 + a.txy[k * 2 + 2] / 100, bz: Z + S / 2 + a.txy[k * 2 + 3] / 100, y: a.tz[k] / 100, up: a.tf[k] & 1 });
    if (a.dek) for (let k = 0; k < a.dek.length; k++) if (a.dek[k] === 2 || a.dek[k] === 5) M.edges.push([X + a.dex[k * 4] * q, Z + a.dex[k * 4 + 1] * q, X + a.dex[k * 4 + 2] * q, Z + a.dex[k * 4 + 3] * q, (a.dez[k * 2] + a.dez[k * 2 + 1]) / 200]);
    if (a.di) for (let t = 0; t < a.di.length; t += 3) { const v = [a.di[t], a.di[t + 1], a.di[t + 2]]; M.decks.push({ r: v.flatMap((e) => [X + a.dxy[e * 2] * q, Z + a.dxy[e * 2 + 1] * q]), y: v.map((e) => a.dz[e] / 100), k: a.dk[v[0]] }); }
  }
  M.at = (x, z) => { const u = Math.floor((x - man.x0) * 2), v = Math.floor((z - man.z0) * 2); return u < 0 || v < 0 || u >= W || v >= H ? 0 : cls[v * W + u]; };
  M.ground = (x, z) => { const u = Math.min(N - 1.001, Math.max(0, (x - man.x0) / 2)), v = Math.min(man.nz * 128 - 0.001, Math.max(0, (z - man.z0) / 2)), i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * N + i; return ((hgt[o] * (1 - f) + hgt[o + 1] * f) * (1 - g) + (hgt[o + N] * (1 - f) + hgt[o + N + 1] * f) * g) / 100; };
  // The street network: lines of the links with their class, stop lines, crossings.
  const { a, m } = read(`${dir}/streets.bin`), sum = (n) => { const o = new Uint32Array(n.length + 1); for (let i = 0; i < n.length; i++) o[i + 1] = o[i] + n[i]; return o; }, lv = sum(a.lv);
  M.links = [];
  for (let i = 0, k = 0; i < m.links; i++) { let x = a.lx[i], z = a.lz[i]; const p = [x / 100, z / 100]; for (let v = lv[i] + 1; v < lv[i + 1]; v++) { x += a.vd[k++]; z += a.vd[k++]; p.push(x / 100, z / 100); } M.links.push({ i, p, k: a.lk[i] & 7, one: a.lk[i] > 7, a: a.la[i], b: a.lb[i], tracks: [] }); }
  for (let t = 0; t < m.tracks; t++) M.links[a.tl[t] >> 1].tracks.push({ t, back: a.tl[t] & 1, kind: a.tk[t] & 3, ctrl: a.tc[t], sign: a.tg?.[t] ?? 0, s0: a.t0[t] / 10, s1: a.t1[t] / 10 });
  { const lh = sum(a.lh); M.links.forEach((l, i) => { l.a = a.la[i]; l.b = a.lb[i]; l.up = lh[i + 1] > lh[i] ? Array.from(a.hz.subarray(lh[i], lh[i + 1]), (v) => v / 100) : null; }); }
  M.walks = [];
  for (let w = 0, v = 0; w < m.walks; w++) { const A = a.wa[w], B = a.wb[w]; let x = a.fx[A] / 10 + m.ox, z = a.fz[A] / 10 - m.oz; const p = [x, z]; for (let e = 0; e < a.wv[w]; e++, v++) { x += a.wx[v] / 10; z += a.wz[v] / 10; p.push(x, z); } p.push(a.fx[B] / 10 + m.ox, a.fz[B] / 10 - m.oz); M.walks.push({ p, k: a.wk[w], a: A, b: B }); }
  M.inPlay = (x, z) => inRing(man.play.flat(), x, z);
  return M;
}

/** All checks. Gives { name: [[x, z, note], …] }. */
export function audit(M) {
  const out = {}, bad = (n, o, note = '') => { (out[n] ??= []).push([o.x, o.z, note]); }, start = (...n) => { for (const k of n) out[k] ??= []; };
  const { cars, props, trees, at } = M;
  const links = new Near(32), walls = new Near(16), trunks = new Near(8), things = new Near(8), lots = new Near(8), cross = new Near(16), rails = new Near(16), decks = new Near(16);
  for (const l of M.links) for (let i = 0; i + 3 < l.p.length; i += 2) links.add(Math.min(l.p[i], l.p[i + 2]) - 1, Math.min(l.p[i + 1], l.p[i + 3]) - 1, Math.max(l.p[i], l.p[i + 2]) + 1, Math.max(l.p[i + 1], l.p[i + 3]) + 1, l);
  for (const h of M.houses) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < h.r.length; i += 2) { x0 = Math.min(x0, h.r[i]); x1 = Math.max(x1, h.r[i]); z0 = Math.min(z0, h.r[i + 1]); z1 = Math.max(z1, h.r[i + 1]); } h.box = [x0, z0, x1, z1]; if (h.style !== 15) walls.add(x0, z0, x1, z1, h); }
  for (const t of trees) trunks.add(t.x, t.z, t.x, t.z, t);
  for (const p of props) things.add(p.x, p.z, p.x, p.z, p);
  for (const c of cars) lots.add(c.x, c.z, c.x, c.z, c);
  for (const w of M.walks) if (w.k) for (let i = 0; i + 3 < w.p.length; i += 2) cross.add(Math.min(w.p[i], w.p[i + 2]), Math.min(w.p[i + 1], w.p[i + 3]), Math.max(w.p[i], w.p[i + 2]), Math.max(w.p[i + 1], w.p[i + 3]), [w, i]);
  for (const r of M.rails) rails.add(Math.min(r.ax, r.bx), Math.min(r.az, r.bz), Math.max(r.ax, r.bx), Math.max(r.az, r.bz), r);
  for (const d of M.decks) { const X = [d.r[0], d.r[2], d.r[4]], Z = [d.r[1], d.r[3], d.r[5]]; decks.add(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), d); }
  /** Distance to the nearest wall, less than 0 inside. */
  const wall = (x, z, r = 3) => { let d = r; for (const h of walls.get(x, z, r)) { const [a, b, c, e] = h.box; if (x < a - r || x > c + r || z < b - r || z > e + r) continue; let m = r; for (let i = 0, j = h.r.length - 2; i < h.r.length; j = i, i += 2) m = Math.min(m, segment(x, z, h.r[j], h.r[j + 1], h.r[i], h.r[i + 1])[0]); if (inRing(h.r, x, z)) m = -m || -0.001; if (m < d) d = m; } return d; };
  const street = (x, z, r, want = () => true) => { let best = null, d = r; for (const l of links.get(x, z, r)) if (want(l)) for (let i = 0; i + 3 < l.p.length; i += 2) { const [e] = segment(x, z, l.p[i], l.p[i + 1], l.p[i + 2], l.p[i + 3]); if (e < d) { d = e; const n = Math.hypot(l.p[i + 2] - l.p[i], l.p[i + 3] - l.p[i + 1]) || 1; best = { l, d, ux: (l.p[i + 2] - l.p[i]) / n, uz: (l.p[i + 3] - l.p[i + 1]) / n }; } } return best; };
  const box = (c, e = 0) => [[c.l + e, c.w + e], [c.l + e, -c.w - e], [-c.l - e, -c.w - e], [-c.l - e, c.w + e]].map(([p, q]) => [c.x + c.ux * p - c.uz * q, c.z + c.uz * p + c.ux * q]);
  const spots = (c) => { const o = []; for (const f of [-1, -0.5, 0, 0.5, 1]) for (const g of [-1, 0, 1]) o.push([c.x + c.ux * f * c.l - c.uz * g * c.w, c.z + c.uz * f * c.l + c.ux * g * c.w]); return o; };
  const inCar = (c, x, z, e = 0) => Math.abs((x - c.x) * c.ux + (z - c.z) * c.uz) < c.l + e && Math.abs((z - c.z) * c.ux - (x - c.x) * c.uz) < c.w + e;
  const touch = (a, b, e = 0) => { const A = box(a, e), B = box(b); for (const c of [a, b]) for (const [ux, uz] of [[c.ux, c.uz], [-c.uz, c.ux]]) { const f = (Q) => { const d = Q.map(([x, z]) => x * ux + z * uz); return [Math.min(...d), Math.max(...d)]; }, [a0, a1] = f(A), [b0, b1] = f(B); if (a1 < b0 || b1 < a0) return false; } return true; };

  // ------------------------------------------------------------------------------------------------------- parked cars --
  start('car on an expressway or ramp', 'car on or under a bridge', 'car not on pavement', 'car on a crosswalk', 'car in a junction', 'car within 9 m of a stop line or crosswalk', 'car at a hydrant', 'car at a bus stop', 'car across an alley or driveway', 'cars in each other', 'car against a tree', 'car in a wall', 'car on tracks', 'car at an angle to the street', 'car facing the traffic', 'car far from the curb', 'car in something');
  for (const c of cars) {
    const Q = spots({ ...c, l: c.l - 0.3, w: c.w - 0.3 }), k = Q.map(([x, z]) => at(x, z)), lot = k.filter((q) => q === 5).length > 7, fast = street(c.x, c.z, 9, (l) => l.k <= 1), own = street(c.x, c.z, 16);
    if (k.some((q) => q === 2) || (fast && own && fast.l === own.l)) bad('car on an expressway or ramp', c, fast ? `${fast.d.toFixed(1)} m from class ${fast.l.k}` : '');
    if ([...decks.get(c.x, c.z, 3)].some((d) => (ROAD[d.k] || d.k === 6) && Q.some(([x, z]) => inRing(d.r, x, z)))) bad('car on or under a bridge', c);
    if (k.some((q) => (lot ? q !== 5 : !ROAD[q]))) bad('car not on pavement', c, `${lot ? 'lot' : 'street'} ${[...new Set(k)].join(' ')}`);
    let near = 99, on = lot;
    for (const [w, i] of cross.get(c.x, c.z, 14)) { const X = [w.p[i], w.p[i + 1]], Y = [w.p[i + 2], w.p[i + 3]], l = Math.hypot(Y[0] - X[0], Y[1] - X[1]); for (let s = 0; s <= l; s += 0.5) { const x = X[0] + ((Y[0] - X[0]) * s) / (l || 1), z = X[1] + ((Y[1] - X[1]) * s) / (l || 1); if (!ROAD[at(x, z)]) continue; const a = Math.max(0, Math.abs((x - c.x) * c.ux + (z - c.z) * c.uz) - c.l), b = Math.max(0, Math.abs((z - c.z) * c.ux - (x - c.x) * c.uz) - c.w); near = Math.min(near, Math.hypot(a, b)); } }
    if (near < 0.25 && !lot) on = !!bad('car on a crosswalk', c, near.toFixed(1)) || true;
    // The crossing street's own pavement: closer to the middle of another street than its lanes are wide.
    const other = own && !lot && street(c.x, c.z, 6.5, (l) => l !== own.l && l.k > 1);
    if (other && Math.abs(other.ux * own.ux + other.uz * own.uz) < 0.85) bad('car in a junction', c, `${other.d.toFixed(1)} m`);
    if (!on && near < 6) bad('car within 9 m of a stop line or crosswalk', c, near.toFixed(1));
    for (const p of things.get(c.x, c.z, 24)) {
      const f = (p.x - c.x) * c.ux + (p.z - c.z) * c.uz, s = Math.abs((p.z - c.z) * c.ux - (p.x - c.x) * c.uz);
      if (!lot && p.k === HYDRANT && s < 5 && Math.abs(f) < c.l + 3) bad('car at a hydrant', c, `${(Math.abs(f) - c.l).toFixed(1)}`);
      if (!lot && p.k === BUS && s < 6 && Math.abs(p.ux * c.ux + p.uz * c.uz) < 0.6 && f > -c.l - 1 && f < 14) bad('car at a bus stop', c, f.toFixed(1));
      if (s < c.w + 0.3 && Math.abs(f) < c.l + 0.2) bad('car in something', c, NAMES[p.k]);
    }
    if (own && !lot) { // what the curb beside it opens to
      const sg = [1, -1].find((g) => { const x = c.x - c.uz * g * (c.w + 1.3), z = c.z + c.ux * g * (c.w + 1.3); return !ROAD[at(x, z)]; });
      if (sg) { let n = 0; for (const f of [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]) for (const o of [1.0, 1.8]) { const q = at(c.x + c.ux * f * c.l - c.uz * sg * (c.w + o), c.z + c.uz * f * c.l + c.ux * sg * (c.w + o)); if (q === 3 || q === 4 || q === 5) n++; } if (n > 1) bad('car across an alley or driveway', c, `${n}`); }
      let gap = 9; for (const g of [1, -1]) for (let o = 0; o < 4; o += 0.25) if (!ROAD[at(c.x - c.uz * g * (c.w + o), c.z + c.ux * g * (c.w + o))]) { gap = Math.min(gap, o); break; }
      if (gap > 1) bad('car far from the curb', c, gap.toFixed(1));
      const cos = Math.abs(c.ux * own.ux + c.uz * own.uz);
      if (cos < Math.cos(0.12)) bad('car at an angle to the street', c, `${((Math.acos(Math.min(1, cos)) * 180) / Math.PI).toFixed(0)}°`);
      const ways = own.l.tracks.filter((t) => t.kind !== 3), one = own.l.one, along = c.ux * own.ux + c.uz * own.uz;
      if (ways.length) { let px = 0, pz = 0, d = 99; for (let i = 0; i + 3 < own.l.p.length; i += 2) { const [e, t] = segment(c.x, c.z, own.l.p[i], own.l.p[i + 1], own.l.p[i + 2], own.l.p[i + 3]); if (e < d) { d = e; px = own.l.p[i] + (own.l.p[i + 2] - own.l.p[i]) * t; pz = own.l.p[i + 1] + (own.l.p[i + 3] - own.l.p[i + 1]) * t; } } const rs = (c.z - pz) * own.ux - (c.x - px) * own.uz, want = one ? (ways[0].back ? -1 : 1) : rs > 0 ? 1 : -1; if (cos > 0.9 && along * want < 0) bad('car facing the traffic', c, one ? 'one way' : 'two ways'); }
    }
    for (const o of lots.get(c.x, c.z, 6)) if (o !== c && (o.x > c.x || (o.x === c.x && o.z > c.z)) && touch(c, o)) bad('cars in each other', c);
    for (const t of trunks.get(c.x, c.z, 4)) if (inCar(c, t.x, t.z, t.r + 0.1)) bad('car against a tree', c);
    if (Math.min(...Q.map(([x, z]) => wall(x, z, 1))) < 0.15) bad('car in a wall', c);
    for (const r of rails.get(c.x, c.z, 4)) if (!r.up && segment(c.x, c.z, r.ax, r.az, r.bx, r.bz)[0] < 2.6) { bad('car on tracks', c); break; }
  }

  // ------------------------------------------------------------------------------------------------- street furniture --
  start('in the roadway', 'in water', 'in a wall', 'two things in one place', 'tree at a pole', 'on or below a bridge', 'sunk or floating', 'stop without a sign', 'light without a mast', 'two streets have green together', 'street without lamps', 'wall across a lane');
  const R = { [LAMP]: 0.2, [SIGNAL]: 0.2, [STOP]: 0.42, [BENCH]: 0.85, [BUS]: 0.25, [HYDRANT]: 0.2, [DIVVY]: 0.6, [BIKERACK]: 0.4, [BIN]: 0.32, [COLUMN]: 0.35, [PIER]: 0.5, [MAILBOX]: 0.35 };
  /** The ground a thing takes: points along its length. */
  const plan = (p) => { const o = [[p.x, p.z]], put = (mid, long, a, b) => { for (let s = -long / 2; s <= long / 2 + 0.01; s += Math.max(0.4, long / 16)) for (const e of [a, b]) o.push([p.x - p.uz * (mid + s) + p.ux * e, p.z + p.ux * (mid + s) + p.uz * e]); }; if (p.k === BENCH) put(0, 1.7, -0.22, 0.22); if (p.k === BUS && p.v) put(p.v === 2 ? -2.6 : 2.6, 4, -0.7, 0.7); if (p.k === DIVVY) put(0, Math.max(6, Math.min(16, p.v & 63)) * 0.9, p.v > 63 ? 0.1 : -0.4, 1.2); return p.k === DIVVY && p.v > 63 ? o.slice(1) : o; };
  for (const p of props) {
    const n = NAMES[p.k] ?? p.k, Q = plan(p), ks = Q.map(([x, z]) => at(x, z)), solid = p.k !== COLUMN && p.k !== PIER;
    if (p.k === LAMP && p.v === 3) continue; // on the wall in the middle of an expressway
    const lane = p.k === DIVVY && p.v > 63; // a bike dock in the parking lane: all of it belongs there
    if (solid && !p.high && (lane ? ks.some((k) => !ROAD[k]) : ks.some((k) => ROAD[k]))) bad('in the roadway', p, n);
    if (solid && !p.high && ks.some((k) => WATER[k])) bad('in water', p, n);
    if (Math.min(...Q.map(([x, z]) => wall(x, z, 1))) < (p.k === COLUMN ? -0.01 : 0.12)) bad('in a wall', p, n);
    for (const o of things.get(p.x, p.z, 3)) if (o !== p && !(p.k === LAMP && p.v === 2) && !(o.k === LAMP && o.v === 2) && (o.x > p.x || (o.x === p.x && o.z > p.z)) && Math.hypot(o.x - p.x, o.z - p.z) < R[p.k] + R[o.k] + 0.15) bad('two things in one place', p, `${n} and ${NAMES[o.k]}`);
    if (solid) for (const t of trunks.get(p.x, p.z, 2)) if (Q.some(([x, z]) => Math.hypot(x - t.x, z - t.z) < t.r + 0.25)) { bad('tree at a pole', p, n); break; }
    if (solid && !p.high) { const y = M.ground(p.x, p.z); for (const d of decks.get(p.x, p.z, 1)) if (inRing(d.r, p.x, p.z)) { const h = Math.max(...d.y) - y; if (h > 0.3 && h < 9) { bad('on or below a bridge', p, `${n} ${h.toFixed(1)}`); break; } } const g = Q.map(([x, z]) => M.ground(x, z)); if (Math.max(...g) - Math.min(...g) > 0.35) bad('sunk or floating', p, `${n} ${(Math.max(...g) - Math.min(...g)).toFixed(1)}`); }
  }

  // -------------------------------------------------------------------------------------------------- signs and lights --
  const ends = []; // where drivers arrive at a sign or a light: the stop line, the way they drive, what rules there
  for (const l of M.links) for (const back of [0, 1]) {
    const T = l.tracks.filter((t) => t.back === back && t.kind === 0), t = T[T.length - 1];
    if (!t || (t.ctrl !== 1 && t.ctrl !== 2)) continue;
    let s = back ? t.s0 : t.s1, i = 0;
    for (; i + 5 < l.p.length; i += 2) { const d = Math.hypot(l.p[i + 2] - l.p[i], l.p[i + 3] - l.p[i + 1]); if (s <= d) break; s -= d; }
    const dx = l.p[i + 2] - l.p[i], dz = l.p[i + 3] - l.p[i + 1], n = Math.hypot(dx, dz) || 1, f = s / n, g = back ? -1 : 1;
    ends.push({ l, x: l.p[i] + dx * f, z: l.p[i + 1] + dz * f, ux: (dx / n) * g, uz: (dz / n) * g, ctrl: t.ctrl, sign: t.sign, joint: back ? l.a : l.b, taken: false });
  }
  for (const [k, ctrl, far, none] of [[STOP, 1, 22, 'stop without a sign'], [SIGNAL, 2, 62, 'light without a mast']]) { // signs on streets without traffic in the game are not looked at: nobody arrives there
    // Which way drivers look at it. A mast stands with its arm at an angle: see pipeline/build_curbs.py.
    const mine = props.filter((p) => p.k === k).map((p) => { if (k === STOP) return p; const h = Math.atan2(-p.uz, p.ux) - 0.75 * Math.PI; return { ...p, ux: -Math.cos(h), uz: Math.sin(h) }; });
    for (const e of ends) if (e.ctrl === ctrl && !mine.some((p) => Math.hypot(p.x - e.x, p.z - e.z) < far && p.ux * e.ux + p.uz * e.uz < -0.75)) bad(none, e, mine.some((p) => Math.hypot(p.x - e.x, p.z - e.z) < far) ? 'one that faces elsewhere' : '');
  }
  // Two streets that cross must never have green or yellow at the same time. The table of light() in src/landmarks/street/net.ts.
  const G = [25, 25, 15, 15, 15, 33, 17, 25], B = [0, 30, 0, 20, 40, 0, 38, 0], open = (sign, t) => ((((t - (sign >> 3) * 1.875 - B[sign & 7]) % 60) + 60) % 60) < G[sign & 7] + 3, joints = new Map();
  for (const e of ends) if (e.ctrl === 2) joints.set(e.joint, [...(joints.get(e.joint) ?? []), e]);
  for (const J of joints.values()) for (let i = 0; i < J.length; i++) for (let j = 0; j < i; j++) if (Math.abs(J[i].ux * J[j].uz - J[i].uz * J[j].ux) > 0.8) { let n = 0; for (let t = 0; t < 60; t += 0.5) if (open(J[i].sign, t) && open(J[j].sign, t)) n++; if (n > 1) bad('two streets have green together', J[i], `${n / 2} s`); }
  for (const l of M.links) {
    if (l.k < 2) continue;
    let n = 0, dark = 0, x = 0, z = 0;
    for (let i = 0; i + 3 < l.p.length; i += 2) { const d = Math.hypot(l.p[i + 2] - l.p[i], l.p[i + 3] - l.p[i + 1]); for (let s = 0; s < d; s += 8) { const a = l.p[i] + ((l.p[i + 2] - l.p[i]) * s) / d, b = l.p[i + 1] + ((l.p[i + 3] - l.p[i + 1]) * s) / d; n++; if (![...things.get(a, b, 46)].some((p) => p.k === LAMP && Math.hypot(p.x - a, p.z - b) < 46)) { dark++; x = a; z = b; } } }
    if (n > 7 && dark > n * 0.35) bad('street without lamps', { x, z }, `${((dark / n) * 100).toFixed(0)} % of ${n * 8} m`);
  }
  for (const [ax, az, bx, bz, y] of M.edges) for (const l of links.get((ax + bx) / 2, (az + bz) / 2, 6)) for (let i = 0; i + 3 < l.p.length; i += 2) {
    const cx = l.p[i], cz = l.p[i + 1], dx = l.p[i + 2], dz = l.p[i + 3], o = (px, pz, qx, qz, rx, rz) => Math.sign((qx - px) * (rz - pz) - (qz - pz) * (rx - px));
    if (!l.tracks.length || o(ax, az, bx, bz, cx, cz) === o(ax, az, bx, bz, dx, dz) || o(cx, cz, dx, dz, ax, az) === o(cx, cz, dx, dz, bx, bz)) continue;
    const road = l.up ? l.up[Math.round(((i / 2 + 0.5) / (l.p.length / 2 - 1)) * (l.up.length - 1))] : M.ground((ax + bx) / 2, (az + bz) / 2);
    if (Math.abs(road - y) < 2) bad('wall across a lane', { x: (ax + bx) / 2, z: (az + bz) / 2 }, `class ${l.k} ${(y - road).toFixed(1)} m`);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const a = process.argv.slice(2), opt = {}, rest = [];
  while (a.length) { const k = a.shift(); if (k.startsWith('--')) opt[k.slice(2)] = a.shift(); else rest.push(k); }
  const dir = rest[0] ?? new URL('../../public/data', import.meta.url).pathname, t0 = Date.now(), M = load(dir), t1 = Date.now(), A = audit(M), max = Number(opt.max ?? 6);
  if (!readdirSync(dir).length) process.exit(1);
  console.log(`${M.cars.length} parked cars, ${M.props.length} things, ${M.trees.length} trees, ${M.links.length} links; read ${((t1 - t0) / 1000).toFixed(1)} s, checked ${((Date.now() - t1) / 1000).toFixed(1)} s`);
  for (const [k, l] of Object.entries(A)) if (!opt.list || k.includes(opt.list)) {
    const kinds = {}; for (const q of l) { const w = String(q[2]).replace(/[-\d.°]+/g, '').trim(); kinds[w] = (kinds[w] ?? 0) + 1; }
    console.log(`${String(l.length).padStart(6)}  ${k}${Object.keys(kinds).length > 1 ? `  {${Object.entries(kinds).map(([w, n]) => `${w || '-'} ${n}`).join(', ')}}` : ''}${l.length ? `  e.g. ${l.filter((_, i) => i % Math.max(1, Math.floor(l.length / max)) === 0).slice(0, max).map((q) => `${q[0].toFixed(0)},${q[1].toFixed(0)}${q[2] ? ` (${q[2]})` : ''}`).join('  ')}` : ''}`);
  }
}
