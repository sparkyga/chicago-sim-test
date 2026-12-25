import type { Pack } from '../format';
import type { HeightGrid } from './ground';
import type { Shape } from './shape';

/** The poles of the alleys with their wires: where they stand says alleys.bin (pipeline/build_alleys.py), what hangs on them this file. A pole is a piece of street furniture
 *  like a lamp, so clearings leave it out and a walker or the jetpack stops at it. Wires are only seen. */
export const POLE = 15;
/** What a pole carries, as numbered by the pipeline: wires on to the next one, a transformer, a light, a drain beside it, an arm to both sides, no arm at all. */
export const HAS = { NEXT: 1, CAN: 2, LIGHT: 4, DRAIN: 8, WIDE: 16, BARE: 32 } as const;
/** Codes of the two edges of a wire. The normal is the way it runs, as long as the wire is thick (1 is four centimetres), and the shader pulls the edges apart: see propMaterial. */
export const WIRE = [17, 18] as const;
const WOOD = [0x75685b, 0x6a5b4d, 0x80756a, 0x5f5145], TIN = [0x9ba0a1, 0x8b9294, 0xa9aba6], IRON = 0x565a5c, REACH = 48;
/** Where the lamp on a pole hangs: height, and how far out. */
export const ALLEY_LAMP = [7.3, 1.5] as const;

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
export const tall = (id: number) => 10.5 + Math.round(rnd(id) * 6) * 0.2;
/** Where the high wires sit: along the arm, and over the top of the pole. */
const pins = (f: number): [number, number][] => (f & HAS.BARE ? [[0, 0.22]] : f & HAS.WIDE ? [[-1.1, -0.12], [0.55, -0.12], [1.15, -0.12]] : [[0.02, 0.22], [1.05, -0.12], [1.85, -0.12]]);
const spot = (P: Poles, i: number, out: number, y: number): V3 => [P.x[i] + Math.cos(P.a[i]) * out, P.y[i] + y, P.z[i] - Math.sin(P.a[i]) * out];

/** Everything that hangs between two poles: thin high wires, a thicker one below for the houses, and the black cables of telephone and television. */
export function span(P: Poles, i: number, j: number): Wire[] {
  const out: Wire[] = [], hi = tall(P.id[i]), hj = tall(P.id[j]), A = pins(P.f[i]), B = pins(P.f[j]), l = Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]), sag = (l / 34) ** 2;
  const turn = Math.cos(P.a[i] - P.a[j]) < 0; // the row changes sides: nothing crosses over
  for (let k = 0; k < Math.max(A.length, B.length); k++) {
    const p = A[Math.min(k, A.length - 1)], n = turn ? B.length - 1 - k : k, q = B[Math.max(0, Math.min(n, B.length - 1))];
    out.push({ a: spot(P, i, p[0], hi + p[1]), b: spot(P, j, q[0], hj + q[1]), sag: 0.42 * sag, r: 0.008, c: 0x3b3e40 });
  }
  const w = rnd(P.id[i] * 3 + 1);
  out.push({ a: spot(P, i, 0.17, hi - 3.2), b: spot(P, j, 0.17, hj - 3.2), sag: 0.5 * sag, r: 0.017, c: 0x232527 });
  out.push({ a: spot(P, i, 0.15, hi - 4.35), b: spot(P, j, 0.15, hj - 4.35), sag: (0.5 + 0.25 * w) * sag, r: 0.022, c: 0x1c1d1f });
  if (w > 0.35) out.push({ a: spot(P, i, -0.15, hi - 4.7), b: spot(P, j, -0.15, hj - 4.7), sag: (0.6 + 0.3 * w) * sag, r: 0.014, c: 0x232527 });
  return out;
}
/** A point of a wire, `t` from 0 to 1. */
export const along = (w: Wire, t: number): V3 => [w.a[0] + (w.b[0] - w.a[0]) * t, w.a[1] + (w.b[1] - w.a[1]) * t - 4 * w.sag * t * (1 - t), w.a[2] + (w.b[2] - w.a[2]) * t];

function draw(S: Shape, w: Wire, n: number) {
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const p = along(w, i / n), q = along(w, Math.max(0, i - 1) / n), s = along(w, Math.min(n, i + 1) / n), dx = s[0] - q[0], dy = s[1] - q[1], dz = s[2] - q[2], l = Math.hypot(dx, dy, dz) / (w.r * 25);
    k = S.put(p[0], p[1], p[2], dx / l, dy / l, dz / l, w.c, WIRE[0]); S.put(p[0], p[1], p[2], dx / l, dy / l, dz / l, w.c, WIRE[1]);
    if (i) S.idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k);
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
export function drawPole(S: Shape, f: number, id: number) {
  const h = tall(id), wood = WOOD[Math.floor(rnd(id * 7) * 4)], tin = TIN[Math.floor(rnd(id * 5) * 3)];
  S.cyl(0, 0, 0, h, 0.165, 0.105, 6, wood, 0, false);
  S.quad([-0.09, h, 0.06], [0.09, h, 0.06], [0.09, h, -0.06], [-0.09, h, -0.06], wood);
  if (!(f & HAS.BARE)) {
    const wide = f & HAS.WIDE, u0 = wide ? -1.25 : -0.22, u1 = wide ? 1.25 : 1.98, y = h - 0.32;
    S.box((u0 + u1) / 2, y, 0.13, u1 - u0, 0.12, 0.09, wood, 0, wide ? '' : 'k');
    for (const s of wide ? [-1, 1] : [1]) S.beam([0, y - 0.72, 0.13], [s * (wide ? 0.7 : 1.05), y - 0.05, 0.13], 0.045, wide ? IRON : wood);
  }
  for (const [x, y] of pins(f)) S.cyl(x, x > 0.1 || x < -0.1 ? 0.13 : 0, h + y - (y > 0 ? 0.24 : 0.17), h + y + 0.02, 0.05, 0.03, 4, 0x8f8a80, 0, false);
  // What holds the cables, and the pipe in which some of them come up out of the ground.
  S.box(0.15, h - 3.2, 0, 0.1, 0.22, 0.12, 0x8b9090, 0, 'kb'); S.box(0, h - 4.5, 0, 0.36, 0.1, 0.1, IRON, 0, 'b');
  if (rnd(id * 11) < 0.3) S.box(-0.02, 2.3, 0.19, 0.09, 4.6, 0.07, 0x9aa09f, 0, 'bl');
  if (f & HAS.CAN) {
    S.cyl(0.47, 0, h - 2.55, h - 1.65, 0.25, 0.25, 8, tin); S.cyl(0.47, 0, h - 1.65, h - 1.6, 0.27, 0.2, 8, tin, 0, true);
    for (const z of [-0.1, 0.1]) S.cyl(0.47, z, h - 1.6, h - 1.36, 0.035, 0.03, 4, 0x6d5a4c, 0, false);
    for (const y of [h - 1.85, h - 2.35]) S.box(0.17, y, 0, 0.16, 0.07, 0.16, IRON, 0, 'fk');
    draw(S, { a: [0.47, h - 1.38, 0.1], b: [f & HAS.BARE ? 0 : 1.05, h - 0.1, f & HAS.BARE ? 0 : 0.13], sag: 0.12, r: 0.008, c: 0x3b3e40 }, 2);
    draw(S, { a: [0.6, h - 2.2, 0.2], b: [0.17, h - 3.15, 0.05], sag: 0.25, r: 0.014, c: 0x232527 }, 3);
  }
  if (f & HAS.LIGHT) {
    const [y, r] = ALLEY_LAMP;
    S.beam([0.1, y - 0.35, 0], [r - 0.2, y + 0.04, 0], 0.055, 0x8b8f8d);
    S.box(r, y, 0, 0.62, 0.1, 0.26, 0x8b8f8d, 0, 'b'); S.quad([r - 0.28, y - 0.051, -0.11], [r + 0.28, y - 0.051, -0.11], [r + 0.28, y - 0.051, 0.11], [r - 0.28, y - 0.051, 0.11], 0xfff2d8, 1);
  }
  if (f & HAS.DRAIN) {
    const y = 0.015, s = 0.3, x = 2.05; S.quad([x - s, y, s], [x + s, y, s], [x + s, y, -s], [x - s, y, -s], 0x5f6263);
    for (let k = -2; k < 3; k++) S.quad([x - s * 0.8, y + 0.006, k * 0.1 + 0.03], [x + s * 0.8, y + 0.006, k * 0.1 + 0.03], [x + s * 0.8, y + 0.006, k * 0.1 - 0.03], [x - s * 0.8, y + 0.006, k * 0.1 - 0.03], 0x17191a);
  }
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

/** The wires of a chunk: from pole to pole, and from every house to the nearest one. */
export function hangWires(a: Pack['a'], size: number, S: Shape, H: HeightGrid) {
  const P = (a as unknown as { poles?: Poles }).poles; if (!P) return;
  // Some have been cleared away since. Of those of the neighbours nobody knows it here; the pipeline keeps them off such places.
  const key = (x: number, z: number) => Math.round(x * 4) * 4096 + Math.round(z * 4), left = new Set<number>(), up = new Uint8Array(P.n), own = new Uint8Array(P.n);
  for (let i = 0; i < a.px.length; i++) if (a.pt[i] === POLE) left.add(key((a.px[i] / 65535) * size, (a.py[i] / 65535) * size));
  for (let i = 0; i < P.n; i++) { own[i] = P.x[i] >= 0 && P.z[i] >= 0 && P.x[i] < size && P.z[i] < size ? 1 : 0; up[i] = !own[i] || left.has(key(P.x[i], P.z[i])) ? 1 : 0; }
  S.at(0, 0, 0);
  for (const [i, j] of P.more) if (own[i] && up[i] && up[j]) { const l = Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]); for (const w of span(P, i, j)) draw(S, w, l > 24 ? 4 : 2); }
  if (!a.bstyle) return;
  const { bstyle, bflag, bp0, pr0, rv0, vxy, pz1, bgmed, bseed } = a, c = size / 2, busy = new Uint8Array(P.n), rings: { r: Float64Array; box: number[]; top: number }[] = [];
  const ring = (b: number) => (rings[b] ??= (() => { const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], r = Float64Array.from({ length: (e - s) * 2 }, (_, i) => c + vxy[s * 2 + i] * 0.01); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]); } return { r, box: [x0, z0, x1, z1], top: pz1[bp0[b]] * 0.01 }; })());
  const within = (r: Float64Array, x: number, z: number) => { let o = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) o = !o; return o; };
  for (let b = 0; b < bstyle.length; b++) {
    if (!FED.has(bstyle[b]) || bflag[b] & 4) continue;
    const R = ring(b), g = bgmed[b] * 0.01, high = Math.min(R.top - g - 0.45, 5.6 + (bseed[b] % 8) * 0.12); if (high < 3.2) continue;
    // The pole that is nearest to one of its walls, and where on that wall.
    let best = 30, who = -1, wx = 0, wz = 0;
    for (let i = 0; i < P.n; i++) {
      if (!up[i] || busy[i] > 5 || P.x[i] < R.box[0] - best || P.x[i] > R.box[2] + best || P.z[i] < R.box[1] - best || P.z[i] > R.box[3] + best) continue;
      for (let e = 0, r = R.r; e < r.length; e += 2) {
        const f = (e + 2) % r.length, dx = r[f] - r[e], dz = r[f + 1] - r[e + 1], l = Math.hypot(dx, dz); if (l < 1.2) continue;
        const t = Math.max(0.35 / l, Math.min(1 - 0.35 / l, ((P.x[i] - r[e]) * dx + (P.z[i] - r[e + 1]) * dz) / l / l)), x = r[e] + dx * t, z = r[e + 1] + dz * t, d = Math.hypot(x - P.x[i], z - P.z[i]);
        if (d < best) { best = d; who = i; wx = x; wz = z; }
      }
    }
    if (who < 0 || best < 2.5) continue;
    const w: Wire = { a: spot(P, who, 0.1, tall(P.id[who]) - 3.35), b: [wx, H.at(wx, wz) + high, wz], sag: 0.35 * (best / 20) ** 2 + 0.12, r: 0.011, c: 0x26282a };
    // Not through the house of somebody else.
    let free = true;
    for (let k = 0; k < bstyle.length && free; k++) { if (k === b || bflag[k] & 4 && !pz1[bp0[k]]) continue; const Q = ring(k); if (Q.top < Math.min(w.b[1], w.a[1]) - 0.6 || Math.max(w.a[0], w.b[0]) < Q.box[0] || Math.min(w.a[0], w.b[0]) > Q.box[2] || Math.max(w.a[2], w.b[2]) < Q.box[1] || Math.min(w.a[2], w.b[2]) > Q.box[3]) continue; for (let t = 1; t < 16 && free; t++) { const p = along(w, t / 16); if (p[1] < Q.top + 0.2 && within(Q.r, p[0], p[2])) free = false; } }
    if (!free) continue;
    busy[who]++; draw(S, w, best > 14 ? 3 : 2);
  }
}
