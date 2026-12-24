/** Performances: pieces of movement one after the other, as in a film, each flowing into the next; and small things laid on top of a body that already moves.
 *
 *    const HELLO = cut([{ m: 'wave', from: 0.05, to: 2 }, { m: 'wave', from: 1.4, to: 2, fade: 0.15 }, { m: 'idle', from: 1, to: 1.6, fade: 0.5 }], { top: (t, b) => tip(b, 0, 0.1 * bell(t, 0.4, 0.8)) });
 *    A.update(dt, 'ride', 0, { motion: { motion: HELLO, t } });       person.motion = HELLO;       mover.play(HELLO, { upper: true });
 *
 *  A piece is a recording of clips.ts by its name or any other `Motion`, such as a hand-made `move` of moves.ts. While the next one fades in, the one before goes on moving, so nothing
 *  stands still at a cut. Feet that stand in both take a step. With `back` the performance goes on for ever: after the last piece comes the one with that number.
 *  `top` gets the finished body, solved, and may bend it further with the tools below. */
import { clip, clipsReady, type Motion } from './clips';
import { B, Body, type V3 } from './rig';
import { between, head, nudge, plant, reach, toward, type Reach } from './solve';

export interface Piece {
  m: string | Motion;
  /** What to take of it, in its own seconds. A loop may run on past its end. With `to` before `from` it runs backwards. */
  from?: number; to?: number;
  speed?: number;
  /** Left and right swapped. */
  mirror?: boolean;
  /** Seconds in which it takes over from the piece before. */
  fade?: number;
}
export interface Cutting {
  /** Number of the piece that comes after the last one. */
  back?: number;
  /** Laid on top: seconds since the start (they go on counting when it begins again) and the solved body. */
  top?: (t: number, b: Body) => void;
  /** How far the hands are closed, right and left, and pointing fingers: numbers, or worked out for every moment. */
  grip?: readonly [number, number] | ((t: number, o: [number, number], point: [number, number]) => void);
}

const { sin, cos, min, max, abs, exp, PI } = Math;
export const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));
/** 0 before a, 1 after b, smooth between. */
export const ramp = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a || 1e-6)); return k * k * (3 - 2 * k); };
/** Up from a to b, down again from c to d. */
export const span = (t: number, a: number, b: number, c: number, d: number) => ramp(t, a, b) * (1 - ramp(t, c, d));
/** A single soft bump around `at`, `w` wide in all. */
export const bell = (t: number, at: number, w: number) => { const u = (t - at) / w; return abs(u) < 0.5 ? 0.5 + 0.5 * cos(u * 2 * PI) : 0; };
/** What is left of a knock at `at`: it swings out and dies away. `hz` swings a second, `die` how fast. */
export const ring = (t: number, at: number, hz: number, die: number) => (t < at ? 0 : exp(-(t - at) * die) * cos((t - at) * hz * 2 * PI));

const A = new Body(), W = new Body();
interface Reel { m: Motion; a: number; way: number; mirror: boolean; fade: number; at: number; d: number }

export class Cut implements Motion {
  readonly loop: boolean;
  readonly grips: [number, number] = [0.3, 0.3];
  readonly points: [number, number] = [0, 0];
  private R: Reel[] = []; private sure = false; private end = 1;
  constructor(private pieces: readonly Piece[], private o: Cutting = {}) { this.loop = o.back !== undefined; }

  /** Lengths of recordings are known only when these are there. */
  private table() {
    if (this.sure) return;
    this.sure = clipsReady();
    let at = 0;
    this.R = this.pieces.map((p) => { const m = typeof p.m === 'string' ? clip(p.m) : p.m, a = p.from ?? 0, b = p.to ?? m.length, v = p.speed ?? 1, r = { m, a, way: b < a ? -v : v, mirror: !!p.mirror, fade: p.fade ?? 0.25, at, d: abs(b - a) / v }; at += r.d; return r; });
    this.end = at;
  }
  get length() { this.table(); return this.end; }
  /** When piece `i` begins. */
  start(i: number) { this.table(); return this.R[i].at; }

  private one(r: Reel, u: number, b: Body) {
    const t = r.a + u * r.way;
    r.m.sample(r.m.loop ? t : clamp(t, 0, r.m.length), b);
    if (r.mirror) b.mirror(); else b.solve();
    return b;
  }
  sample(t: number, out: Pick<Body, 'hips' | 'q'>) {
    this.table();
    const { R, o, end } = this, n = R.length, back = o.back;
    let s = max(0, t), again = false;
    if (back === undefined) s = min(s, end); else if (s >= end) { const b = R[back].at; s = b + ((s - b) % (end - b)); again = true; }
    let i = n - 1;
    while (i > 0 && s < R[i].at) i--;
    const r = R[i], u = s - r.at, q = again && i === back ? R[n - 1] : i ? R[i - 1] : null;
    this.one(r, u, A);
    if (q && u < r.fade) between(this.one(q, q.d + u, W), A, A, ramp(u, 0, r.fade));
    o.top?.(t, A);
    const g = o.grip;
    if (g) { if (typeof g === 'function') { this.points[0] = this.points[1] = 0; g(t, this.grips, this.points); } else { this.grips[0] = g[0]; this.grips[1] = g[1]; } } else { const m = r.m.grips; this.grips[0] = m?.[0] ?? 0.3; this.grips[1] = m?.[1] ?? 0.3; }
    out.hips[0] = A.hips[0]; out.hips[1] = A.hips[1]; out.hips[2] = A.hips[2]; out.q.set(A.q);
  }
}
export const cut = (pieces: readonly Piece[], o?: Cutting) => new Cut(pieces, o);

// ------------------------------------------------------------------ on top --
const Q = new Float32Array(8), AT: V3 = [0, 0, 0], TO: V3 = [0, 0, 0], R0: Reach = { at: AT }, F = [new Float64Array(7), new Float64Array(7)];
/** Slow drifting between -1 and 1 that never repeats soon. */
export const drift = (t: number, seed: number) => (sin(t * 0.61 + seed * 11.3) + sin(t * 0.37 + seed * 23.9) + 0.6 * sin(t * 1.03 + seed * 5.1)) / 2.6;

/** Turn the head a little further: to the left, down, tipped to the right. */
export function tip(b: Body, left: number, down: number, side = 0) { nudge(b, B.neck, -down * 0.4, left * 0.4, side * 0.45); nudge(b, B.head, -down * 0.6, left * 0.6, side * 0.55); b.solve(B.neck); }
/** Look somewhere, whatever the trunk does: `k` 0 to 1 is how much that counts. */
export function look(b: Body, left: number, down: number, side = 0, k = 1) {
  if (k <= 0) return;
  const n = B.neck * 4;
  Q.set(b.q.subarray(n, n + 8)); head(b, left, down, side);
  if (k < 1) for (const e of [0, 4]) toward(b.q, Q, b.q, k, e, n + e, n + e);
  b.solve(B.neck);
}
/** Which way the fingers point and the palm looks, now. */
function reads(b: Body, i: 0 | 1, tips: V3, palm: V3) {
  const o = (i ? B.handL : B.handR) * 4, w = b.w, x = w[o], y = w[o + 1], z = w[o + 2], v = w[o + 3], k = i ? 1 : -1;
  tips[0] = -2 * (x * y - v * z); tips[1] = -(1 - 2 * (x * x + z * z)); tips[2] = -2 * (y * z + v * x); palm[0] = k * 2 * (x * z + v * y); palm[1] = k * 2 * (y * z - v * x); palm[2] = k * (1 - 2 * (x * x + y * y));
}
const TIPS: V3 = [0, 0, 0], PALM: V3 = [0, 0, 0];
/** Turn a hand, or bring it somewhere; what is left out stays as it is. `k` is how much of it counts. Wrists, as everywhere. */
export function hand(b: Body, i: 0 | 1, o: { at?: V3 | null; bend?: V3 | null; palm?: V3 | null; tips?: V3 | null; k?: number }) {
  const k = o.k ?? 1;
  if (k <= 0) return;
  const s = (i ? B.upperL : B.upperR) * 3, e = s + 3, h = s + 6, p = b.p;
  for (let c = 0; c < 3; c++) { AT[c] = o.at ? o.at[c] : p[h + c]; TO[c] = o.bend ? o.bend[c] : p[e + c] - (p[s + c] + p[h + c]) / 2; }
  if (!o.palm && !o.tips) { reads(b, i, TIPS, PALM); R0.palm = PALM; R0.tips = TIPS; } else { R0.palm = o.palm ?? null; R0.tips = o.tips ?? null; }
  R0.bend = TO; R0.wrist = true; R0.k = k; R0.grip = 0;
  reach(b, i, R0);
}
/** Shoulders up (and ahead) by themselves, right and left in radians: arms and hands stay where they are. */
export function shoulders(b: Body, up: number, ahead = 0, left = up) {
  for (const i of [0, 1] as const) {
    const h = i ? B.handL : B.handR, s = h - 2, e = h - 1, p = b.p;
    for (let c = 0; c < 3; c++) { AT[c] = p[h * 3 + c]; TO[c] = p[e * 3 + c] - (p[s * 3 + c] + p[h * 3 + c]) / 2; }
    reads(b, i, TIPS, PALM);
    reach(b, i, { at: AT, bend: TO, palm: PALM, tips: TIPS, wrist: true, up: i ? left : up, fore: ahead });
  }
}
/** Move the hips; the feet stay where they are. */
export function sway(b: Body, x: number, y: number, z: number) {
  for (const i of [0, 1] as const) { const f = i ? B.footL : B.footR; F[i].set(b.p.subarray(f * 3, f * 3 + 3)); F[i].set(b.w.subarray(f * 4, f * 4 + 4), 3); }
  b.hips[0] += x; b.hips[1] += y; b.hips[2] += z; b.solve();
  for (const i of [0, 1] as const) plant(b, i, F[i], F[i].subarray(3));
}
/** Breath, and the small drifting of somebody who holds a pose: for hand-made moves, which would stand quite still. `sits` leaves the hips alone. */
export function alive(b: Body, t: number, k = 1, seed = 0.3, sits = false) {
  const r = sin(t * 1.75 + seed * 7) * 0.014 * k;
  nudge(b, B.chest, r, 0.03 * k * drift(t * 1.1, seed), 0.014 * k * drift(t * 0.8, seed + 0.2)); nudge(b, B.collarR, 0, 0, -r * 1.4); nudge(b, B.collarL, 0, 0, r * 1.4);
  nudge(b, B.head, -r + 0.03 * k * drift(t * 1.3, seed + 0.5), 0.06 * k * drift(t * 0.9, seed + 0.7), 0.03 * k * drift(t * 0.7, seed + 0.1));
  if (sits) b.solve(); else sway(b, 0.006 * k * drift(t * 0.9, seed + 0.9), 0, 0.011 * k * drift(t * 0.7, seed + 0.4));
}
