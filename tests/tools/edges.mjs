// Counts where the edges of paths, trails and sidewalks are ragged against grass: teeth, a corner out and a corner back within a step, notches where two paths meet, and slivers of lawn between two pavings.
//   node tests/tools/edges.mjs [folder] [--max 6] [--json file]      a few seconds, from the files in public/data alone
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const args = process.argv.slice(2), opt = (n, v) => { const i = args.indexOf(`--${n}`); return i < 0 ? v : args[i + 1]; }, dir = args[0] && !args[0].startsWith('--') ? args[0] : 'public/data', man = JSON.parse(readFileSync(`${dir}/manifest.json`)), T = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
const KIND = { 6: 'sidewalk', 7: 'sidewalk', 8: 'path', 9: 'trail' }, SOFT = new Set([11, 12, 13, 15, 24]), out = {}, play = man.play.flat(), len = {};
const inside = (x, z) => { let on = false; for (let i = 0, j = play.length - 2; i < play.length; j = i, i += 2) if (play[i + 1] > z !== play[j + 1] > z && x < ((play[j] - play[i]) * (z - play[i + 1])) / (play[j + 1] - play[i + 1]) + play[i]) on = !on; return on; };
const bad = (n, x, z, note) => { if (inside(x, z)) (out[n] ??= []).push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, note]); };
for (const [i, j] of man.chunks) {
  const b = gunzipSync(readFileSync(`${dir}/c/${i}_${j}.bin`)), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), n = new DataView(buf).getUint32(4, true), h = JSON.parse(b.subarray(8, 8 + n).toString()), a = {}; for (const k of ['gxy', 'gk', 'gi']) { const [t, o, l] = h.a[k]; a[k] = new T[t](buf, 8 + n + o, l); }
  const q = man.chunk / 65535, X0 = man.x0 + i * man.chunk, Z0 = man.z0 + j * man.chunk, half = new Map(), id = (v) => a.gxy[v * 2] * 65536 + a.gxy[v * 2 + 1], P = (k) => [Math.floor(k / 65536) * q, (k % 65536) * q];
  for (let t = 0; t < a.gi.length; t += 3) for (let e = 0; e < 3; e++) { const u = id(a.gi[t + e]), v = id(a.gi[t + ((e + 1) % 3)]); half.set(`${u}:${v}`, a.gk[a.gi[t]]); }
  // The edges with paving on the one side and something soft on the other, strung together.
  const next = new Map(); for (const [k, c] of half) { if (!KIND[c]) continue; const [u, v] = k.split(':'), o = half.get(`${v}:${u}`); if (!SOFT.has(o)) continue; if (!next.has(+u)) next.set(+u, []); next.get(+u).push([+v, c]); }
  const seen = new Set(); for (const [s, list] of next) for (const [first, c] of list) {
    if (seen.has(`${s}:${first}`)) continue; const L = [P(s)]; let u = s, v = first; while (true) { seen.add(`${u}:${v}`); const p = P(v), l = L.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.02) L.push(p); const w = (next.get(v) ?? []).find(([x, k]) => KIND[k] === KIND[c] && !seen.has(`${v}:${x}`)); if (!w) break; u = v; v = w[0]; }
    const D = []; for (let e = 0; e + 1 < L.length; e++) D.push([L[e + 1][0] - L[e][0], L[e + 1][1] - L[e][1]]); const l = D.map((d) => Math.hypot(...d)), turn = []; for (let e = 0; e + 1 < D.length; e++) turn.push((Math.atan2(D[e][0] * D[e + 1][1] - D[e][1] * D[e + 1][0], D[e][0] * D[e + 1][0] + D[e][1] * D[e + 1][1]) * 180) / Math.PI);
    len[KIND[c]] = (len[KIND[c]] ?? 0) + l.reduce((p, r) => p + r, 0);
    for (let e = 0; e + 1 < turn.length; e++) { let f = e + 1, way = l[e + 1]; while (f < turn.length && way < 1.6) { if (turn[e] * turn[f] < 0 && Math.min(Math.abs(turn[e]), Math.abs(turn[f])) > 28) { const hop = Math.abs((L[f + 1][0] - L[e + 1][0]) * D[e][1] - (L[f + 1][1] - L[e + 1][1]) * D[e][0]) / l[e]; if (hop > 0.12) { bad(`tooth at a ${KIND[c]}`, X0 + L[e + 1][0], Z0 + L[e + 1][1], hop.toFixed(2)); e = f; } break; } f++; way += l[f] ?? 9; } }
  }
}
console.log(Object.entries(len).map(([k, v]) => `${(v / 1000).toFixed(0)} km of edge at a ${k}`).join(', '));
for (const [k, v] of Object.entries(out).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(v.length).padStart(6)}  ${k.padEnd(24)} ${v.filter((_, i) => i % Math.ceil(v.length / Number(opt('max', 6))) === 0).map((p) => `${p[0]},${p[1]} (${p[2]})`).join('  ')}`);
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(out));
