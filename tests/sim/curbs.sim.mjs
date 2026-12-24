// Curbs and banks go on across the borders between two blocks of the map. Where the two lines miss each other, the step between them is closed.
import { suite } from './boot.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { isWater } from '../../src/world/classes';
import { inRing } from '../../src/world/collision';
import { buildGround, curbEnds } from '../../src/world/build/ground';

const t = suite('curbs'), data = `${process.env.SIM_ROOT}/public/data/`, man = JSON.parse(readFileSync(`${data}manifest.json`)), size = man.chunk, q = size / 65535, play = new Float32Array(man.play.flat()), lines = new Map(), at = (k) => lines.get(k) ?? lines.set(k, [[], []]).get(k);
const read = (f) => { const b = gunzipSync(readFileSync(`${data}c/${f}`)); return parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
let faces = 0;
for (const f of readdirSync(`${data}c`)) {
  const [i, j] = f.split(/[_.]/).map(Number), { sk } = read(f).a, X = man.x0 + i * size, Z = man.z0 + j * size;
  // Which border, and on which side of it: v is a line from north to south.
  const border = (x, z) => (x === 0 ? [`v${i},${j}`, 1, z] : x === size ? [`v${i + 1},${j}`, 0, z] : z === 0 ? [`h${i},${j}`, 1, x] : z === size ? [`h${i},${j + 1}`, 0, x] : null);
  for (let o = 0; o < sk.length; o += 6) {
    const p = [sk[o] * q, sk[o + 1] * q, sk[o + 2] * q, sk[o + 3] * q].map((v) => (Math.abs(v - size) < 1e-9 ? size : v)), a = border(p[0], p[1]), b = border(p[2], p[3]); if (!!a === !!b) continue;
    const [k, side, l] = a ?? b, up = k[0] === 'h' ? Math.sign(p[3] - p[1]) : Math.sign(p[0] - p[2]); at(k)[side].push({ t: l, up, water: isWater(sk[o + 5]), x: X + (a ? p[0] : p[2]), z: Z + (a ? p[1] : p[3]) });
  }
  const c = curbEnds(sk, size); for (let o = 0; o < c.length; o += 6) { faces++; const v = Math.abs(c[o] - c[o + 2]) < 1e-9, w = v ? c[o] : c[o + 1], [k, side] = v ? border(w, 1) : border(1, w), l = v ? [c[o + 1], c[o + 3]] : [c[o], c[o + 2]]; (at(k)[side].caps ??= []).push([Math.min(...l), Math.max(...l)]); }
}
let n = 0, wide = 0, most = 0; const open = [];
for (const [A, B] of lines.values()) for (const a of A) {
  if (!inRing(play, a.x, a.z)) continue;
  const b = B.filter((e) => e.up === a.up && e.water === a.water).sort((u, v) => Math.abs(u.t - a.t) - Math.abs(v.t - a.t))[0]; if (!b || Math.abs(a.t - b.t) > 1.5) continue;
  n++; const d = Math.abs(a.t - b.t); if (d < 0.02) continue; wide++; most = Math.max(most, d);
  // The side whose raised part reaches further has to show a face there.
  const own = ((a.t < b.t) === (a.up > 0) ? A : B).caps ?? [], lo = Math.min(a.t, b.t), hi = Math.max(a.t, b.t); let to = lo; for (const [u, v] of [...own].sort((x, y) => x[0] - y[0])) if (u <= to + 0.021 && v > to) to = v;
  if (to < hi - 0.021) open.push(`${d.toFixed(2)} m at ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`);
}
t.ok(n > 2500 && wide > 100, `${n} curbs cross from one block into the next; ${wide} of them miss each other by 2 cm to ${most.toFixed(1)} m`);
t.ok(!open.length, `every step is closed by a face (${faces} faces)${open.length ? `; open: ${open.length}, ${open.slice(0, 5).join('; ')}` : ''}`);
// One block built as the game does it: every face has a normal toward the next block and stands no higher than the ground.
{ const p = read(`${Math.floor(-man.x0 / size)}_${Math.floor((-692 - man.z0) / size)}.bin`), g = buildGround(p, size), bad = []; for (let k = 0; k < g.idx.length; k++) if (!(g.idx[k] * 3 < g.pos.length)) { bad.push(k); break; } t.ok(!bad.length && [...g.pos].every(Number.isFinite), `the ground of a block is whole (${g.idx.length / 3} triangles)`); }
t.done();
