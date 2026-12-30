// The map files of the finished game, a quarter smaller than those in the repository and with the same in them: src/world/tight.ts says how, and takes it back when a file is read.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { constants, gunzipSync, gzip, gzipSync } from 'node:zlib';
import { guess, lamplight } from '../src/world/tight';

const pack = promisify(gzip), SIZE = { u1: 1, i1: 1, u2: 2, i2: 2, u4: 4, i4: 4, f4: 4 }, WHOLE = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array };
const cost = (b) => gzipSync(b, { level: 4, strategy: constants.Z_DEFAULT_STRATEGY }).length;

/** An array of a file as `loose` wants it. */
export function tighten(b, n, size, how) {
  if (how === '') return b;
  const a = new WHOLE[size](b.buffer.slice(b.byteOffset, b.byteOffset + n * size)), d = how === 'b' ? a : new WHOLE[size](n), k = Number(how.slice(1)), M = 32 - size * 8, out = new Uint8Array(n * size);
  if (how !== 'b') for (let i = 0; i < n; i++) { const v = ((a[i] - (how[0] === 'm' ? guess(a, i, k) : i < k ? 0 : a[i - k])) << M) >> M; d[i] = (v << 1) ^ (v >> 31); }
  const c = how[0] === 'c' ? k : 1, L = n / c;
  for (let i = 0; i < n; i++) for (let s = 0, at = (i % c) * L + Math.floor(i / c); s < size; s++) out[n * s + at] = d[i] >>> (s * 8);
  return out;
}
/** The ways to write an array that are worth a try. */
const ways = (n, size) => { const w = Math.sqrt(n); return ['', ...(size > 1 ? ['b'] : []), 'd1', 'd2', 'd3', 'd4', ...[2, 3, 4].filter((k) => n % k === 0).map((k) => `c${k}`), ...(Number.isInteger(w) && w > 40 ? [`m${w}`] : [])]; };

/** Arrays by name, as [kind, bytes, how many], and the few words at the head. */
export function open(file) {
  const b = gunzipSync(file), n = b.readUInt32LE(4), h = JSON.parse(b.subarray(8, 8 + n).toString());
  return { m: h.m, a: Object.fromEntries(Object.entries(h.a).map(([k, [t, o, c]]) => [k, [t, new Uint8Array(b.buffer.slice(b.byteOffset + 8 + n + o, b.byteOffset + 8 + n + o + c * SIZE[t])), c]])) };
}
/** One file. `known` keeps what was best for the arrays of files like this one: the first few of them are tried, the others follow. */
export async function shut({ a, m }, known = new Map()) {
  const head = {}, body = []; let off = 0;
  for (const [k, [t, b, n]] of Object.entries(a)) {
    const s = SIZE[t], w = ways(n, s), q = known.get(k) ?? known.set(k, { tries: 0, sum: {} }).get(k);
    if (n > 40 && q.tries < 6) { q.tries++; for (const h of w) q.sum[h] = (q.sum[h] ?? 0) + cost(tighten(b, n, s, h)); }
    const how = n > 40 ? Object.keys(q.sum).filter((h) => w.includes(h)).sort((x, y) => q.sum[x] - q.sum[y])[0] ?? '' : '', p = tighten(b, n, s, how), pad = (4 - (p.length % 4)) % 4;
    head[k] = how ? [t, off, n, how] : [t, off, n]; body.push(p, new Uint8Array(pad)); off += p.length + pad;
  }
  let j = JSON.stringify({ a: head, m }); j += ' '.repeat((4 - (Buffer.byteLength(j) % 4)) % 4); const h = Buffer.alloc(8); h.write('CHI1'); h.writeUInt32LE(Buffer.byteLength(j), 4);
  return pack(Buffer.concat([h, Buffer.from(j), ...body]), { level: 9 });
}

/** The lamps of the map, as `lamplight` wants them, from blocks as `open` gives them. */
export function lampsOf(blocks) {
  const L = [];
  for (const { a, m } of blocks) for (let q = 0, x = a.px && new Uint16Array(a.px[1].buffer), z = a.py && new Uint16Array(a.py[1].buffer); q < (a.pt?.[2] ?? 0); q++) if (a.pt[1][q] === 0) L.push([(m.i * 65535 + x[q]) * 2 + (a.pv[1][q] ? 0 : 1), (m.j * 65535 + z[q]) * 2]);
  return Uint32Array.from(L.flat());
}
/** The light of the lamps is a picture that hardly packs. The lamps do, and what is different in the picture. */
export function unlight(ov, lamps) {
  const [t, b, n] = ov.a.aux, x = b.slice(), L = lamplight(lamps, Math.sqrt(n / 4)); for (let i = 0; i < L.length; i++) x[i * 4] -= L[i];
  return { m: ov.m, a: { ...ov.a, aux: [t, x, n], lamps: ['u4', new Uint8Array(lamps.buffer), lamps.length] } };
}

/** Every map file below a folder. Gives the bytes before and after. */
export async function tightenAll(dir) {
  const sum = [0, 0], put = async (f, p, known) => { const was = statSync(f).size, b = await shut(p, known), ok = b.length < was; if (ok) writeFileSync(f, b); sum[0] += was; sum[1] += ok ? b.length : was; };
  const files = (d) => readdirSync(d).filter((f) => f.endsWith('.bin') && readFileSync(join(d, f)).subarray(0, 2).equals(Buffer.from([0x1f, 0x8b])));
  const lit = [];
  for (const d of ['c', 'far', 'beyond']) {
    const known = new Map(), L = files(join(dir, d)).filter((f) => !(d === 'beyond' && f === 'far.bin')), one = async () => { for (let f = L.shift(); f; f = L.shift()) { const p = open(readFileSync(join(dir, d, f))); if (d === 'c') lit.push(p); await put(join(dir, d, f), p, /^r?\d/.test(f) ? known : new Map()); } };
    await Promise.all([one(), one(), one(), one()]);
  }
  { // tiles end to end in one file, and a list of where each begins
    const f = join(dir, 'beyond/far.bin'), l = join(dir, 'beyond/index.json'), b = readFileSync(f), q = JSON.parse(readFileSync(l, 'utf8')), known = new Map(), out = []; let at = 0;
    for (const e of q.far) { const p = await shut(open(b.subarray(e[2], e[2] + e[3])), known); e[2] = at; e[3] = p.length; at += p.length; out.push(p); }
    writeFileSync(f, Buffer.concat(out)); writeFileSync(l, JSON.stringify(q)); sum[0] += b.length; sum[1] += at;
  }
  const lamps = lampsOf(lit.sort((p, q) => p.m.j - q.m.j || p.m.i - q.m.i));
  for (const f of files(dir)) { const p = open(readFileSync(join(dir, f))); await put(join(dir, f), f === 'overview.bin' ? unlight(p, lamps) : p); }
  return sum;
}
