import type { Pack } from '../format';
import { C } from '../classes';
import type { HeightGrid } from './ground';
import type { Buf } from './mesh';
import type { Shape } from './shape';

/** The poles of the alleys with their wires: where they stand says alleys.bin (pipeline/build_alleys.py), what hangs on them this file. A pole is a piece of street furniture
 *  like a lamp, so clearings leave it out and a walker or the jetpack stops at it. Wires are only seen. */
export const POLE = 15;
/** What a pole carries, as numbered by the pipeline: wires on to the next one, a transformer, a light, a drain beside it, an arm to both sides, no arm at all, no wires to houses because the L is near. */
export const HAS = { NEXT: 1, CAN: 2, LIGHT: 4, DRAIN: 8, WIDE: 16, BARE: 32, ALONE: 64 } as const;
/** Codes of the two edges of a wire. The normal is the way it runs, as long as the wire is thick (1 is four centimetres), and the shader pulls the edges apart: see propMaterial. */
export const WIRE = [17, 18] as const;
const WOOD = [0x75685b, 0x6a5b4d, 0x80756a, 0x5f5145], TIN = [0x9ba0a1, 0x8b9294, 0xa9aba6], IRON = 0x565a5c, REACH = 48;
/** Where the lamp on a pole hangs: height, and how far out. */
export const ALLEY_LAMP = [7.3, 1.5] as const;

/** Four lists of faces: only for a block far away, for always, only for one close by, and what is so small that a phone leaves it out a few steps from the block. A shape draws into the one that is its `idx`. */
export interface Layers { far: Buf<Uint32Array>; main: Buf<Uint32Array>; near: Buf<Uint32Array>; tiny: Buf<Uint32Array> }

/** Poles in the metres of whoever asks. `id` counts through the whole map. */
export interface Poles { n: number; id: Int32Array; x: Float64Array; y: Float64Array; z: Float64Array; a: Float64Array; f: Uint8Array; at: Map<number, number>; more: [number, number][]; /** In the numbers of the street furniture: which one this is. */ who: Map<number, number> }
type V3 = [number, number, number];
/** A wire: its ends, how far it hangs through in the middle, how thick it is, its colour. */
export interface Wire { a: V3; b: V3; sag: number; r: number; c: number }

/** The poles in a square and a span around it, counted from its corner. */
export function polesOf(p: Pack, x0: number, z0: number, size: number, margin = REACH): Poles {
  const { x, y, z, a, f, la, lb } = p.a, ids: number[] = [], u = (x0 - p.m.x0) * 8, v = (z0 - p.m.z0) * 8, m = margin * 8, s = size * 8;
  for (let i = 0; i < x.length; i++) if (x[i] > u - m && x[i] < u + s + m && z[i] > v - m && z[i] < v + s + m) ids.push(i);
  const at = new Map(ids.map((id, i) => [id, i])), more: [number, number][] = [];
  for (let i = 0; i < la.length; i++) { const k = at.get(la[i]), l = at.get(lb[i]); if (k !== undefined && l !== undefined) more.push([k, l]); }
  for (let i = 0; i < ids.length; i++) if (f[ids[i]] & HAS.NEXT) { const l = at.get(ids[i] + 1); if (l !== undefined) more.push([i, l]); }
  return { n: ids.length, id: Int32Array.from(ids), x: Float64Array.from(ids, (i) => (x[i] - u) / 8), y: Float64Array.from(ids, (i) => y[i] * 0.01 + 0.12), z: Float64Array.from(ids, (i) => (z[i] - v) / 8), a: Float64Array.from(ids, (i) => (a[i] / 128) * Math.PI), f: Uint8Array.from(ids, (i) => f[i]), at, more, who: new Map() };
}

const rnd = (n: number) => { let t = Math.imul(n + 0x9e3779b9, 0x85ebca6b); t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
/** How high a pole stands out of the ground. */
export const tall = (id: number) => 10.8 + Math.round(rnd(id) * 6) * 0.2;
/** Where the high wires sit: along the arm, and over the top of the pole. */
const pins = (f: number): [number, number][] => (f & HAS.BARE ? [[0, 0.22]] : f & HAS.WIDE ? [[-1.1, -0.12], [0.55, -0.12], [1.15, -0.12]] : [[0.02, 0.22], [1.05, -0.12], [1.85, -0.12]]);
const spot = (P: Poles, i: number, out: number, y: number): V3 => [P.x[i] + Math.cos(P.a[i]) * out, P.y[i] + y, P.z[i] - Math.sin(P.a[i]) * out];

/** Everything that hangs between two poles: thin high wires, a thicker one below for the houses, and the black cables of telephone and television. */
export function span(P: Poles, i: number, j: number): Wire[] {
  const out: Wire[] = [], hi = tall(P.id[i]), hj = tall(P.id[j]), A = pins(P.f[i]), B = pins(P.f[j]), l = Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]), sag = Math.min(1.05, (l / 34) ** 2); // a long one is pulled tighter
  const turn = Math.cos(P.a[i] - P.a[j]) < 0; // the row changes sides: nothing crosses over
  for (let k = 0; k < Math.max(A.length, B.length); k++) {
    const p = A[Math.min(k, A.length - 1)], n = turn ? B.length - 1 - k : k, q = B[Math.max(0, Math.min(n, B.length - 1))];
    out.push({ a: spot(P, i, p[0], hi + p[1]), b: spot(P, j, q[0], hj + q[1]), sag: 0.42 * sag, r: 0.008, c: 0x3b3e40 });
  }
  const w = rnd(P.id[i] * 3 + 1);
  out.push({ a: spot(P, i, 0.17, hi - 3.2), b: spot(P, j, 0.17, hj - 3.2), sag: 0.5 * sag, r: 0.017, c: 0x232527 });
  out.push({ a: spot(P, i, 0.15, hi - 4.1), b: spot(P, j, 0.15, hj - 4.1), sag: (0.5 + 0.25 * w) * sag, r: 0.022, c: 0x1c1d1f });
  if (w > 0.35) out.push({ a: spot(P, i, -0.15, hi - 4.35), b: spot(P, j, -0.15, hj - 4.35), sag: (0.6 + 0.3 * w) * sag, r: 0.014, c: 0x232527 });
  return out;
}
/** A point of a wire, `t` from 0 to 1. */
export const along = (w: Wire, t: number): V3 => [w.a[0] + (w.b[0] - w.a[0]) * t, w.a[1] + (w.b[1] - w.a[1]) * t - 4 * w.sag * t * (1 - t), w.a[2] + (w.b[2] - w.a[2]) * t];

/** `far` gets it with half as many bends. */
function draw(S: Shape, w: Wire, n: number, far?: Buf<Uint32Array>, t0 = 0, t1 = 1) {
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const at = (k: number) => along(w, t0 + ((t1 - t0) * k) / n), p = at(i), q = at(Math.max(0, i - 1)), s = at(Math.min(n, i + 1)), dx = s[0] - q[0], dy = s[1] - q[1], dz = s[2] - q[2], l = Math.hypot(dx, dy, dz) / (w.r * 25);
    k = S.put(p[0], p[1], p[2], dx / l, dy / l, dz / l, w.c, WIRE[0]); S.put(p[0], p[1], p[2], dx / l, dy / l, dz / l, w.c, WIRE[1]);
    if (i) S.idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k);
    if (far && i && !(i % 2)) far.push(k - 4, k - 3, k + 1, k - 4, k + 1, k);
  }
}

/** Adds the poles of a chunk to its street furniture, before anything is cleared away. */
export function plantPoles(a: Record<string, any>, p: Pack, x0: number, z0: number, size: number) {
  const P = polesOf(p, x0, z0, size), mine: number[] = []; if (!P.n) return;
  for (let i = 0; i < P.n; i++) if (P.x[i] >= 0 && P.z[i] >= 0 && P.x[i] < size && P.z[i] < size) mine.push(i);
  const q = 65535 / size, n = a.px?.length ?? 0, add = (name: string, make: any, f: (i: number) => number) => { const o = new make(n + mine.length); if (n && a[name]) o.set(a[name]); mine.forEach((i, k) => { o[n + k] = f(i); }); a[name] = o; };
  add('px', Uint16Array, (i) => Math.round(P.x[i] * q)); add('py', Uint16Array, (i) => Math.round(P.z[i] * q));
  add('pt', Uint8Array, () => POLE); add('pa', Uint8Array, (i) => Math.round((P.a[i] / Math.PI) * 128) & 255); add('pv', Uint8Array, (i) => P.f[i]);
  if (a.ph) add('ph', Int16Array, () => -32768);
  mine.forEach((i) => P.who.set(Math.round(P.x[i] * q) * 65536 + Math.round(P.z[i] * q), P.id[i]));
  a.poles = P;
}

/** One pole in the frame of the furniture: its arm along local x, out over the alley. */
export function drawPole(S: Shape, f: number, id: number, L: Layers) {
  const h = tall(id), wood = WOOD[Math.floor(rnd(id * 7) * 4)], tin = TIN[Math.floor(rnd(id * 5) * 3)];
  S.cyl(0, 0, 0, h, 0.165, 0.105, 6, wood, 0, false);
  if (!(f & HAS.BARE)) {
    const wide = f & HAS.WIDE, u0 = wide ? -1.25 : -0.22, u1 = wide ? 1.25 : 1.98, y = h - 0.32;
    S.box((u0 + u1) / 2, y, 0.13, u1 - u0, 0.12, 0.09, wood, 0, 'fk'); S.idx = L.tiny; S.quad([u1, y - 0.06, 0.175], [u1, y - 0.06, 0.085], [u1, y + 0.06, 0.085], [u1, y + 0.06, 0.175], wood); if (wide) S.quad([u0, y - 0.06, 0.085], [u0, y - 0.06, 0.175], [u0, y + 0.06, 0.175], [u0, y + 0.06, 0.085], wood);
    for (const s of wide ? [-1, 1] : [1]) S.beam([0, y - 0.72, 0.13], [s * (wide ? 0.7 : 1.05), y - 0.05, 0.13], 0.045, wide ? IRON : wood);
  }
  S.idx = L.tiny;
  S.quad([-0.09, h, 0.06], [0.09, h, 0.06], [0.09, h, -0.06], [-0.09, h, -0.06], wood);
  for (const [x, y] of pins(f)) S.cyl(x, x > 0.1 || x < -0.1 ? 0.13 : 0, h + y - (y > 0 ? 0.24 : 0.17), h + y + 0.02, 0.05, 0.03, 3, 0x8f8a80, 0, false);
  // What holds the cables, and the pipe in which some of them come up out of the ground.
  S.box(0.15, h - 3.2, 0, 0.1, 0.22, 0.12, 0x8b9090, 0, 'kbt'); S.box(0, h - 4.2, 0, 0.36, 0.1, 0.1, IRON, 0, 'fk');
  if (rnd(id * 11) < 0.3) S.box(-0.02, 2.3, 0.19, 0.09, 4.6, 0.07, 0x9aa09f, 0, 'bl');
  if (f & HAS.CAN) {
    S.idx = L.main; S.cyl(0.47, 0, h - 2.55, h - 1.65, 0.25, 0.25, 7, tin, 0, false); S.idx = L.tiny; S.cyl(0.47, 0, h - 1.65, h - 1.6, 0.27, 0.2, 7, tin);
    for (const z of [-0.1, 0.1]) S.cyl(0.47, z, h - 1.6, h - 1.36, 0.035, 0.03, 3, 0x6d5a4c, 0, false);
    for (const y of [h - 1.85, h - 2.35]) S.box(0.17, y, 0, 0.16, 0.07, 0.16, IRON, 0, 'fk');
    draw(S, { a: [0.47, h - 1.38, 0.1], b: [f & HAS.BARE ? 0 : 1.05, h - 0.1, f & HAS.BARE ? 0 : 0.13], sag: 0.12, r: 0.008, c: 0x3b3e40 }, 2);
    draw(S, { a: [0.6, h - 2.2, 0.2], b: [0.17, h - 3.15, 0.05], sag: 0.25, r: 0.014, c: 0x232527 }, 3);
  }
  if (f & HAS.LIGHT) {
    const [y, r] = ALLEY_LAMP;
    S.beam([0.1, y - 0.35, 0], [r - 0.2, y + 0.04, 0], 0.055, 0x8b8f8d);
    S.idx = L.main; S.box(r, y, 0, 0.62, 0.1, 0.26, 0x8b8f8d, 0, 'b'); S.quad([r - 0.28, y - 0.051, -0.11], [r + 0.28, y - 0.051, -0.11], [r + 0.28, y - 0.051, 0.11], [r - 0.28, y - 0.051, 0.11], 0xfff2d8, 1);
  }
  S.idx = L.tiny;
  if (f & HAS.DRAIN) {
    const y = 0.035, s = 0.3, x = 2.05; S.quad([x - s, y, s], [x + s, y, s], [x + s, y, -s], [x - s, y, -s], 0x5f6263);
    for (let k = -2; k < 3; k++) S.quad([x - s * 0.8, y + 0.006, k * 0.1 + 0.03], [x + s * 0.8, y + 0.006, k * 0.1 + 0.03], [x + s * 0.8, y + 0.006, k * 0.1 - 0.03], [x - s * 0.8, y + 0.006, k * 0.1 - 0.03], 0x17191a);
  }
  S.idx = L.main;
}

/** The poles and wires of the whole map, for whoever sits on them, flies round them or needs the light they give. In world metres. */
export class Lines {
  private lots = new Map<string, Wire[]>();
  readonly all: Poles;
  constructor(private pack: Pack) { this.all = polesOf(pack, pack.m.x0, pack.m.z0, 1e5); for (let i = 0; i < this.all.n; i++) { this.all.x[i] += pack.m.x0; this.all.z[i] += pack.m.z0; } }
  /** Where the lights on the poles hang. */
  heads(): V3[] { const { n, f } = this.all, out: V3[] = []; for (let i = 0; i < n; i++) if (f[i] & HAS.LIGHT) out.push(spot(this.all, i, ALLEY_LAMP[1], ALLEY_LAMP[0])); return out; }
  /** The wires that begin in the square of 128 m round a point, the high thin ones first in every span. Not those to the houses. */
  near(x: number, z: number): Wire[] {
    const i = Math.floor(x / 128), j = Math.floor(z / 128), k = `${i}:${j}`; let l = this.lots.get(k);
    if (!l) { if (this.lots.size > 60) this.lots.clear(); const P = polesOf(this.pack, i * 128, j * 128, 128); l = P.more.filter(([a]) => P.x[a] >= 0 && P.z[a] >= 0 && P.x[a] < 128 && P.z[a] < 128).flatMap(([a, b]) => span(P, a, b)); for (const w of l) for (const p of [w.a, w.b]) { p[0] += i * 128; p[2] += j * 128; } this.lots.set(k, l); }
    return l;
  }
}

/** Styles of houses that get a wire of their own: see STYLE in classes. */
const FED = new Set([1, 2, 3, 4, 5, 6]);

/** Strokes of the letters on the signs: from and to, 0 to 1 to the right and up. */
const ABC: Record<string, number[][]> = {
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.38, 0.78, 0.38]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]], K: [[0, 0, 0, 1], [0, 0.42, 1, 1], [0.32, 0.6, 1, 0]], I: [[0.5, 0, 0.5, 1]], G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 0.48], [1, 0.48, 0.55, 0.48]],
};
/** A word on a wall that faces local +x, its middle at y and to the right of the middle by `u`. */
function letter(S: Shape, x: number, y: number, u: number, word: string, h: number, w: number, t: number, c: number) {
  [...word].forEach((l, i) => { for (const [a, b, d, e] of ABC[l]) {
    const at = u + (i - (word.length - 1) / 2) * w * 1.45 - w / 2, p = [at + a * w, y + (b - 0.5) * h], q = [at + d * w, y + (e - 0.5) * h], m = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / m) * t, ((q[0] - p[0]) / m) * t], k = [((q[0] - p[0]) / m) * t * 0.9, ((q[1] - p[1]) / m) * t * 0.9];
    S.quad([x, p[1] - k[1] - n[1], -(p[0] - k[0] - n[0])], [x, q[1] + k[1] - n[1], -(q[0] + k[0] - n[0])], [x, q[1] + k[1] + n[1], -(q[0] + k[0] + n[0])], [x, p[1] - k[1] + n[1], -(p[0] - k[0] + n[0])], c);
  } });
}

/** What hangs and stands at the garages, on some of them: a sign on the door, a hoop over it, a chair beside it, a ladder on the side. And the pipes that bring the rain down behind the houses. Seen only from close by. */
export function dressBacks(a: Pack['a'], size: number, S: Shape, H: HeightGrid, posts: number[], L: Layers) {
  const { bstyle, bflag, bp0, pr0, rv0, vxy, vf, pz1, bgmed, bseed, proof } = a, cls = a.cls as Uint8Array | undefined, c = size / 2; if (!bstyle || !cls) return;
  const kind = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? 0 : cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]);
  S.idx = L.tiny;
  for (let b = 0; b < bstyle.length; b++) {
    if (bflag[b] & 20 || bstyle[b] && !FED.has(bstyle[b])) continue; // hand-made, or it carries something hand-made
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], top = pz1[bp0[b]] * 0.01, g = bgmed[b] * 0.01, turn = (() => { let q = 0; for (let i = s, j = e - 1; i < e; j = i++) q += vxy[j * 2] * vxy[i * 2 + 1] - vxy[i * 2] * vxy[j * 2 + 1]; return Math.sign(q); })();
    let spent = false;
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, f = vf[i], ax = c + vxy[i * 2] * 0.01, az = c + vxy[i * 2 + 1] * 0.01, dx = c + vxy[j * 2] * 0.01 - ax, dz = c + vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, nx = uz * turn, nz = -ux * turn, w = Math.atan2(-nz, nx), dice = rnd(bseed[b] * 13 + (i - s));
      if (l < 2.6 || f & 8) continue; // 8: another module has hung something here
      const at = (t: number, out = 0): [number, number] => [ax + ux * t + nx * out, az + uz * t + nz * out];
      if (bstyle[b]) {
        if ((f & 3) !== 3 || spent || proof[bp0[b]] >= 0 || top - g < 4.5) continue;
        const [x, z] = at(dice < 0.5 ? 0.24 : l - 0.24, 0.05), y = H.at(x, z), h = top - 0.35 - y; if (kind(...at(l / 2, 0.6)) === C.BUILDING) continue;
        spent = true; S.at(x, y, z, w).box(0, h / 2 + 0.1, 0, 0.08, h, 0.09, [0xd9d5cb, 0x6b5a4a, 0x8b9090, 0x4a4c4e][bseed[b] % 4], 0, 'tbk'); S.box(0, h + 0.12, 0, 0.18, 0.2, 0.26, 0x8b9090, 0, 'bk');
        continue;
      }
      const [mx, mz] = at(l / 2), y = H.at(mx, mz) + 0.12, high = top - y;
      if ((f & 3) > 1 && l > 3.2 && [1.2, 2.2, 3.2].some((o) => kind(...at(l / 2, o)) === C.ALLEY)) {
        const m = l > 9 ? Math.floor(l / 5.4) : 1, half = Math.min(l / m / 2 - 0.35, l > 5.2 ? 2.45 : 1.4), first = at(l / m / 2, 0.025);
        if (dice < 0.17) {
          S.at(first[0], y, first[1], w); S.quad([0, 1.22, 0.2], [0, 1.22, -0.2], [0, 1.72, -0.2], [0, 1.72, 0.2], 0xf1efe8); S.quad([0.002, 1.25, 0.17], [0.002, 1.25, -0.17], [0.002, 1.27, -0.17], [0.002, 1.27, 0.17], 0xb3261e);
          letter(S, 0.004, 1.59, 0, 'NO', 0.13, 0.085, 0.012, 0xb3261e); letter(S, 0.004, 1.39, 0, 'PARKING', 0.075, 0.034, 0.005, 0xb3261e);
        } else if (dice < 0.21 && high > 2.7) { // the rim hangs at ten feet, whatever the garage is like
          S.at(first[0], y, first[1], w); S.box(0.1, 3.42, 0, 0.04, 0.82, 1.2, 0xe9e6de, 0, ''); S.box(0.03, Math.min(3.3, high - 0.25), 0, 0.12, 0.5, 0.12, 0x55595a, 0, 'k');
          for (const [q, v, r, h] of [[0.24, 3.37, 0.018, 0.2], [-0.24, 3.37, 0.018, 0.2], [0, 3.56, 0.258, 0.018], [0, 3.18, 0.258, 0.018]]) S.quad([0.123, v - h, q + r], [0.123, v - h, q - r], [0.123, v + h, q - r], [0.123, v + h, q + r], 0xb3372b); // the square to aim at
          const R = 0.225, P = (k: number, r: number, v: number) => [0.36 + Math.cos((k / 8) * 6.28319) * r, v, Math.sin((k / 8) * 6.28319) * r];
          for (let k = 0; k < 8; k++) { S.quad(P(k, R, 3.03), P(k + 1, R, 3.03), P(k + 1, R, 3.06), P(k, R, 3.06), 0xd9542b, 0, true); if (dice < 0.2) S.quad(P(k, 0.13, 2.68), P(k + 0.12, 0.13, 2.68), P(k + 1, R, 3.03), P(k + 0.88, R, 3.03), 0xe4e1d8, 0, true); }
          S.box(0.13, 3.045, 0, 0.06, 0.05, 0.16, 0xd9542b, 0, 'k');
        }
        const side = l / m / 2 - half;
        if (rnd(bseed[b] * 17 + 5) < 0.09 && side > 0.62) { // somebody sits here in summer, and in January the chair keeps a parking spot
          const [x, z] = at(l / m / 2 + half + side / 2, 0.42), p = [0x3f7a4c, 0xe9e6de, 0x2f5f86, 0x8b9090][bseed[b] % 4]; S.at(x, y, z, w + (dice - 0.5) * 0.8);
          S.box(0, 0.43, 0, 0.44, 0.04, 0.44, p); S.box(-0.21, 0.7, 0, 0.03, 0.42, 0.44, p, 0, 'b'); for (const q of [-0.2, 0.2]) for (const o of [-0.2, 0.2]) S.box(q, 0.21, o, 0.035, 0.42, 0.035, 0x9aa09f, 0, 'tb');
          posts.push(x, z, 0.24, y, y + 0.9);
        }
      } else if ((f & 3) === 1 && l > 4.6 && dice < 0.06 && high > 2.2 && kind(...at(l / 2, 0.9)) !== C.BUILDING) { // a ladder on two hooks
        const [x, z] = at(l / 2, 0.07); S.at(x, y, z, w); for (const v of [1.3, 1.68]) S.box(0, v, 0, 0.05, 0.07, 3.4, 0xb9bdc0, 0, 'k'); for (let k = -5; k < 6; k++) S.quad([0.01, 1.33, k * 0.3 + 0.018], [0.01, 1.33, k * 0.3 - 0.018], [0.01, 1.66, k * 0.3 - 0.018], [0.01, 1.66, k * 0.3 + 0.018], 0x9aa0a2);
      }
    }
  }
  S.idx = L.main;
}

/** The wires of a chunk: from pole to pole, and from every house to the nearest one. */
export function hangWires(a: Pack['a'], size: number, S: Shape, H: HeightGrid, L: Layers) {
  const P = (a as unknown as { poles?: Poles }).poles; if (!P) return;
  // Some have been cleared away since. Of those of the neighbours nobody knows it here; the pipeline keeps them off such places.
  const left = new Set<number | undefined>(), up = new Uint8Array(P.n), own = new Uint8Array(P.n);
  for (let i = 0; i < a.px.length; i++) if (a.pt[i] === POLE) left.add(P.who.get(a.px[i] * 65536 + a.py[i]));
  for (let i = 0; i < P.n; i++) { own[i] = P.x[i] >= 0 && P.z[i] >= 0 && P.x[i] < size && P.z[i] < size ? 1 : 0; up[i] = !own[i] || left.has(P.id[i]) ? 1 : 0; }
  S.at(0, 0, 0); S.idx = L.near;
  for (const [i, j] of P.more) if (up[i] && up[j]) {
    const l = Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]);
    span(P, i, j).forEach((w, k) => { // as far as the edge of the chunk: the rest is drawn by the next one, and a block out of sight stays out of the picture
      let lo = 0, hi = 1; for (const e of [0, 2]) { const d = w.b[e] - w.a[e]; if (Math.abs(d) < 1e-6) { if (w.a[e] < 0 || w.a[e] >= size) hi = -1; continue; } const s = -w.a[e] / d, t = (size - w.a[e]) / d; lo = Math.max(lo, Math.min(s, t)); hi = Math.min(hi, Math.max(s, t)); }
      if (hi - lo > 1e-3) draw(S, w, l * (hi - lo) > 24 ? 4 : 2, w.r > 0.015 || !k ? L.far : undefined, lo, hi);
    });
  }
  S.idx = L.main; if (!a.bstyle) return; S.idx = L.near;
  const { bstyle, bflag, bp0, pr0, rv0, vxy, pz1, bgmed, bseed } = a, c = size / 2, busy = new Uint8Array(P.n), cls = a.cls as Uint8Array | undefined, rings: { r: Float64Array; box: number[]; top: number; peak: number }[] = [];
  const ring = (b: number) => (rings[b] ??= (() => { const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], r = Float64Array.from({ length: (e - s) * 2 }, (_, i) => c + vxy[s * 2 + i] * 0.01); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]); } let peak = 0; for (let q = bp0[b]; q < bp0[b + 1]; q++) peak = Math.max(peak, pz1[q] * 0.01); return { r, box: [x0, z0, x1, z1], top: pz1[bp0[b]] * 0.01, peak }; })());
  const within = (r: Float64Array, x: number, z: number) => { let o = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) o = !o; return o; };
  for (let b = 0; b < bstyle.length; b++) {
    if (!FED.has(bstyle[b]) || bflag[b] & 4) continue;
    const R = ring(b), g = bgmed[b] * 0.01, high = Math.min(R.top - g - 0.45, 5.6 + (bseed[b] % 8) * 0.12); if (high < 3.7) continue; // twelve feet, as over a drive
    // The pole that is nearest to one of its walls, and where on that wall.
    let best = 30, who = -1, wx = 0, wz = 0;
    for (let i = 0; i < P.n; i++) {
      if (!up[i] || busy[i] > 5 || P.f[i] & HAS.ALONE || Math.min(P.x[i], P.z[i]) < -1.5 || Math.max(P.x[i], P.z[i]) > size + 1.5 /* nobody here knows the houses of the next block */ || P.x[i] < R.box[0] - best || P.x[i] > R.box[2] + best || P.z[i] < R.box[1] - best || P.z[i] > R.box[3] + best) continue;
      for (let e = 0, r = R.r; e < r.length; e += 2) {
        const f = (e + 2) % r.length, dx = r[f] - r[e], dz = r[f + 1] - r[e + 1], l = Math.hypot(dx, dz); if (l < 1.2) continue;
        const t = Math.max(0.35 / l, Math.min(1 - 0.35 / l, ((P.x[i] - r[e]) * dx + (P.z[i] - r[e + 1]) * dz) / l / l)), x = r[e] + dx * t, z = r[e + 1] + dz * t, d = Math.hypot(x - P.x[i], z - P.z[i]);
        if (d < best) { best = d; who = i; wx = x; wz = z; }
      }
    }
    if (who < 0 || best < 2.5) continue;
    const w: Wire = { a: spot(P, who, 0.1, tall(P.id[who]) - 3.35), b: [wx, H.at(wx, wz) + high, wz], sag: 0.35 * (best / 20) ** 2 + 0.12, r: 0.011, c: 0x26282a };
    // Not through the house of somebody else, not over a street, and no lower over an alley than a truck needs.
    let free = true;
    for (let t = 1; t <= 16 && free; t++) { const p = along(w, t / 16), k = p[0] < 0 || p[2] < 0 || p[0] >= size || p[2] >= size ? 0 : cls ? cls[Math.floor(p[2] * 2) * 512 + Math.floor(p[0] * 2)] : 0; if (k === C.STREET || p[1] - H.at(p[0], p[2]) < (k === C.ALLEY ? 4.3 : 2.95)) free = false; }
    for (let k = 0; k < bstyle.length && free; k++) { if (k === b || bflag[k] & 4 && !pz1[bp0[k]]) continue; const Q = ring(k); if (Q.peak < Math.min(w.b[1], w.a[1]) - 0.6 || Math.max(w.a[0], w.b[0]) < Q.box[0] || Math.min(w.a[0], w.b[0]) > Q.box[2] || Math.max(w.a[2], w.b[2]) < Q.box[1] || Math.min(w.a[2], w.b[2]) > Q.box[3]) continue; for (let n = Math.max(16, Math.ceil(best * 2)), t = 1; t < n && free; t++) { const p = along(w, t / n); if (p[1] < Q.peak + 0.2 && within(Q.r, p[0], p[2])) free = false; } }
    if (!free) continue;
    busy[who]++; draw(S, w, best > 14 ? 3 : 2);
  }
  S.idx = L.main;
}
