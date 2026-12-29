// Where a thing along the street leaves whoever walks there less than 1.5 m, or stands in something: benches, hydrants, racks, shelters, boxes, planters, signs, poles, beside trunks and walls.
// `--lanes` (from walks.mjs) adds what stands on a front walk or before a door. `--write` looks for a better place close by for each and writes the list for pipeline/build_walks.py.
//   node tests/tools/passage.mjs [folder] [--max 6] [--json file] [--lanes file] [--write pipeline/walks.json]      a few seconds, from the files in public/data alone
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { load } from './streets.mjs';

const args = process.argv.slice(2), opt = (n, v) => { const i = args.indexOf(`--${n}`); return i < 0 ? v : args[i + 1]; }, dir = args[0] && !args[0].startsWith('--') ? args[0] : 'public/data', M = load(dir), most = Number(opt('max', 6));
const pack = (f) => { const b = gunzipSync(readFileSync(f)), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), n = new DataView(buf).getUint32(4, true), h = JSON.parse(b.subarray(8, 8 + n).toString()), T = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array }, a = {}; for (const [k, [t, o, l]] of Object.entries(h.a)) a[k] = new T[t](buf, 8 + n + o, l); return { a, m: h.m }; };
export const NAMES = { 0: 'lamp', 1: 'signal', 2: 'stop sign', 3: 'bench', 4: 'bus stop', 5: 'hydrant', 6: 'bike dock', 7: 'bike rack', 8: 'bin', 9: 'column', 14: 'mailbox', 16: 'pay box', 17: 'sign', 21: 'planter', 22: 'newspaper box', 23: 'board', 30: 'pole', 31: 'trunk', 32: 'shelter' };
/** Half length along its front and half depth, metres. */
const SIZE = { 0: [0.12, 0.12], 1: [0.15, 0.15], 2: [0.06, 0.06], 3: [0.85, 0.3], 4: [0.1, 0.1], 5: [0.2, 0.2], 7: [0.4, 0.1], 8: [0.3, 0.3], 9: [0.4, 0.4], 14: [0.3, 0.3], 16: [0.25, 0.2], 17: [0.05, 0.05], 21: [0.45, 0.45], 22: [0.24, 0.24], 23: [0.3, 0.25], 30: [0.15, 0.15] };
const T = [], add = (x, z, k, ux, uz, own) => { const [a, b] = own ?? SIZE[k] ?? [0, 0]; if (a) T.push({ x, z, k, ux, uz, a, b }); };
for (const p of M.props) if (!p.high) { add(p.x, p.z, p.k, p.ux, p.uz); if (p.k === 4 && p.v) T.push({ x: p.x, z: p.z, k: 32, ux: p.ux, uz: p.uz, a: 0, b: 0, v: p.v }); }
const S = pack(`${dir}/street.bin`); for (let i = 0; i < S.a.x.length; i++) { const g = (S.a.a[i] / 256) * Math.PI * 2; add(S.m.x0 + S.a.x[i] / 8, S.m.z0 + S.a.z[i] / 8, S.a.t[i], Math.cos(g), -Math.sin(g)); }
const A = pack(`${dir}/alleys.bin`); for (let i = 0; i < A.a.x.length; i++) add(M.man.x0 + A.a.x[i] / 8, M.man.z0 + A.a.z[i] / 8, 30, 1, 0);
for (const t of M.trees) add(t.x, t.z, 31, 1, 0, [t.r, t.r]);
const near = new Map(), key = (i, j) => i * 100003 + j; for (const t of T) { const k = key(Math.floor(t.x / 4), Math.floor(t.z / 4)); if (near.has(k)) near.get(k).push(t); else near.set(k, [t]); }
const around = (x, z, r) => { const o = []; for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) o.push(...(near.get(key(i, j)) ?? [])); return o; };
const HARD = new Set([6, 7, 8, 10, 18, 25, 33, 37, 45]), lines = new Map();
for (const w of M.walks) if (!w.k) for (let i = 0; i + 3 < w.p.length; i += 2) { const s = w.p.slice(i, i + 4), l = Math.hypot(s[2] - s[0], s[3] - s[1]); if (l > 0.3) for (let d = 0; d <= l; d += 4) { const k = key(Math.floor((s[0] + ((s[2] - s[0]) * d) / l) / 8), Math.floor((s[1] + ((s[3] - s[1]) * d) / l) / 8)); if (!lines.has(k)) lines.set(k, new Set()); lines.get(k).add(s); } }
const lanes = new Map(), wrong = new Set(); if (opt('lanes')) for (const q of JSON.parse(readFileSync(opt('lanes'), 'utf8'))) { const x = [q[0], q[2], q[4], q[6]], z = [q[1], q[3], q[5], q[7]]; for (let i = Math.floor((Math.min(...x) - 0.5) / 4); i <= Math.floor((Math.max(...x) + 0.5) / 4); i++) for (let j = Math.floor((Math.min(...z) - 0.5) / 4); j <= Math.floor((Math.max(...z) + 0.5) / 4); j++) { const k = key(i, j); if (lanes.has(k)) lanes.get(k).push(q); else lanes.set(k, [q]); } }
/** Is a circle on a front walk or before a door? */
const onLane = (x, z, r) => (lanes.get(key(Math.floor(x / 4), Math.floor(z / 4))) ?? []).some((q) => { let on = false, near = false; for (let i = 0, j = 6; i < 8; j = i, i += 2) { if (q[i + 1] > z !== q[j + 1] > z && x < ((q[j] - q[i]) * (z - q[i + 1])) / (q[j + 1] - q[i + 1]) + q[i]) on = !on; const dx = q[j] - q[i], dz = q[j + 1] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - q[i] - dx * t, z - q[i + 1] - dz * t) < r) near = true; } return on || near; });
const out = {}, bad = (n, t, note = '') => { if (M.inPlay(t.x, t.z)) (out[n] ??= []).push([Math.round(t.x * 10) / 10, Math.round(t.z * 10) / 10, note]); };
/** The widest way through at a place, over a metre of the walk that runs there, between everything on the list. */
function free(t, [bx, bz, ux, uz], list) {
  const nx = -uz, nz = ux; let least = 99;
  for (const along of [-0.4, 0, 0.4]) {
    const v0 = (t.x - bx) * nx + (t.z - bz) * nz, at = (v) => [t.x + ux * along + nx * (v - v0), t.z + uz * along + nz * (v - v0)]; let run = 0, top = 0;
    for (let v = -4; v <= 4.01; v += 0.1) { const [x, z] = at(v), ok = HARD.has(M.at(x, z)) && !list.some((o) => { const dx = x - o.x, dz = z - o.z; return Math.abs(dx * o.ux + dz * o.uz) < o.b && Math.abs(-dx * o.uz + dz * o.ux) < o.a; }); run = ok ? run + 0.1 : 0; if (run > top) top = run; }
    least = Math.min(least, top);
  }
  return least;
}
for (const t of T) {
  if (t.k === 31 || !t.a) continue; const name = NAMES[t.k];
  // The walk it stands at: along the nearest line on which people go, a cut across.
  let best = null, bd = 4; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of lines.get(key(Math.floor(t.x / 8) + i, Math.floor(t.z / 8) + j)) ?? []) { const dx = s[2] - s[0], dz = s[3] - s[1], q = Math.max(0, Math.min(1, ((t.x - s[0]) * dx + (t.z - s[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(t.x - s[0] - dx * q, t.z - s[1] - dz * q); if (d < bd) { bd = d; const l = Math.hypot(dx, dz); best = [s[0] + dx * q, s[1] + dz * q, dx / l, dz / l]; } }
  const own = around(t.x, t.z, 3).filter((o) => o !== t);
  for (const o of own) { const d = Math.hypot(o.x - t.x, o.z - t.z), r = Math.min(t.a, t.b) + Math.min(o.a, o.b); if (d < r && (o.k !== 31 || t.k !== 31) && (T.indexOf(o) > T.indexOf(t) || o.k === 31)) bad(`${[name, NAMES[o.k]].sort().join(' in ')}`, t, d.toFixed(2)); }
  const hits = onLane(t.x, t.z, 0.1) && t.k !== 9; if (hits) { bad(`${name} on a front walk or before a door`, t); wrong.add(t); }
  if (!best) continue; const w0 = free(t, best, own), w1 = free(t, best, [...own, t]); if (w0 > 1.2 && w1 < 1.45 && w1 < w0 - 0.15) { bad(`${name} narrows the walk`, t, `${w1.toFixed(1)} of ${w0.toFixed(1)}`); wrong.add(t); t.w = w1; }
}
for (const [k, v] of Object.entries(out).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(v.length).padStart(6)}  ${k.padEnd(34)} ${v.filter((_, i) => i % Math.ceil(v.length / most) === 0).map((p) => `${p[0]},${p[1]} (${p[2]})`).join('  ')}`);
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(out));
if (opt('write')) {
  // The nearest place where it is not in the way: on the sidewalk or the strip at the curb, clear of doors, walks, drives, trunks and each other. What may not be missed hardly moves along the street.
  const FIRM = new Set([6, 7, 11, 12, 13, 15, 24, 25]), ROAD = new Set([1, 2, 30, 31, 32]), FAR = { 0: 4, 1: 0.6, 2: 1.2, 4: 1.6, 5: 1, 3: 4, 7: 6, 8: 5, 14: 4, 16: 4, 17: 6, 21: 6, 22: 6, 23: 5 }, GO = new Set([8, 17, 21, 22, 23]), S_ = M.man.chunk, rows = []; let moved = 0, gone = 0, left = [];
  const tile = (x, z) => `${Math.floor((x - M.man.x0) / S_)}:${Math.floor((z - M.man.z0) / S_)}`, walls = new Map(); for (const h of M.houses) for (let i = 0, j = h.r.length - 2; i < h.r.length; j = i, i += 2) { const l = Math.hypot(h.r[i] - h.r[j], h.r[i + 1] - h.r[j + 1]); for (let d = 0; d <= l; d += 0.4) { const x = h.r[j] + ((h.r[i] - h.r[j]) * d) / (l || 1), z = h.r[j + 1] + ((h.r[i + 1] - h.r[j + 1]) * d) / (l || 1), k = key(Math.floor(x), Math.floor(z)); walls.set(k, true); } }
  for (const t of wrong) {
    if (!(t.k in FAR) || !M.inPlay(t.x, t.z)) { left.push(t); continue; }
    let line = null, bd = 6; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of lines.get(key(Math.floor(t.x / 8) + i, Math.floor(t.z / 8) + j)) ?? []) { const dx = s[2] - s[0], dz = s[3] - s[1], q = Math.max(0, Math.min(1, ((t.x - s[0]) * dx + (t.z - s[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(t.x - s[0] - dx * q, t.z - s[1] - dz * q); if (d < bd) { bd = d; const l = Math.hypot(dx, dz); line = [s[0] + dx * q, s[1] + dz * q, dx / l, dz / l]; } }
    if (!line) { left.push(t); continue; } const [, , ux, uz] = line, r = Math.max(t.a, t.b), own = around(t.x, t.z, 12).filter((o) => o !== t); let best = null, cost = 1e9;
    for (let u = -FAR[t.k]; u <= FAR[t.k] + 0.01; u += 0.2) for (let v = -2.6; v <= 2.61; v += 0.1) {
      const c = Math.hypot(u, v * 1.2); if (c >= cost || c < 0.05) continue; const x = t.x + ux * u - uz * v, z = t.z + uz * u + ux * v; if (tile(x, z) !== tile(t.x, t.z)) continue;
      if (![0, 1, 2, 3, 4, 5, 6, 7].every((k) => FIRM.has(M.at(x + Math.cos(k * 0.785) * (r + 0.1), z + Math.sin(k * 0.785) * (r + 0.1)))) || !FIRM.has(M.at(x, z))) continue;
      let curb = 9; for (let k = 0; k < 16; k++) for (let d = 0.4; d < 3.2; d += 0.2) if (ROAD.has(M.at(x + Math.cos(k * 0.3927) * d, z + Math.sin(k * 0.3927) * d))) { curb = Math.min(curb, d); break; } if (curb > 3 && t.k !== 3) continue; // it stays at the curb
      if (own.some((o) => o.a && Math.hypot(o.x - x, o.z - z) < Math.min(o.a, o.b) + r + 0.4) || onLane(x, z, r + 0.15)) continue;
      let house = false; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (walls.has(key(Math.floor(x) + i, Math.floor(z) + j))) house = true; if (house) continue;
      const n = { ...t, x, z }, w = free(n, line, [...own, n]), was = free(n, line, own); if (w < 1.5 && was - w > 0.1) continue;
      best = [x, z]; cost = c;
    }
    const at = [t.k, Math.round(t.x * 100) / 100, Math.round(t.z * 100) / 100]; if (best) { rows.push([...at, Math.round(best[0] * 100) / 100, Math.round(best[1] * 100) / 100]); moved++; [t.x, t.z] = best; } else if (GO.has(t.k)) { rows.push(at); gone++; } else left.push(t);
  }
  rows.sort((a, b) => a[2] - b[2] || a[1] - b[1]); writeFileSync(opt('write'), `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`); const say = {}; for (const t of left) say[NAMES[t.k]] = (say[NAMES[t.k]] ?? 0) + 1; console.log(`${opt('write')}: ${moved} moved, ${gone} taken away, left where they are: ${JSON.stringify(say)}`);
}
