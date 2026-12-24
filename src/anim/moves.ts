/** Moves made by hand: a few key poses with their times. Everything between them is filled in.
 *
 *    import { move } from '../anim/moves';
 *    // A toss underhand. t = 0 is the moment that counts: the ball leaves the hand.
 *    export const toss = move([
 *      { t: -1.0, hip: [0, 0.9, 0], cl: 4, R: [0.3, 1.0, 0.1], L: [0.3, 1.0, -0.1], rf: [0.1, 0.12, -8], lf: [0.1, -0.12, 8] },
 *      { t: -0.4, hip: [-0.04, 0.86, 0], cl: 16, cy: -24, R: [-0.42, 0.92, 0.32], lf: [0.32, -0.1, 4, 10, 0.06] },
 *      { t: -0.15, hip: [0.18, 0.82, 0], cl: 18, cy: -10, R: [-0.1, 0.64, 0.3], rf: [0.1, 0.12, -8, 24], lf: [0.56, -0.1, 2] },
 *      { t: 0, hip: [0.27, 0.82, 0], cl: 12, cy: 4, R: [0.72, 0.95, 0.2], rf: [0.1, 0.12, -8, 40], pR: [0.3, 0.9, 0] },
 *      { t: 0.5, hip: [0.4, 0.9, 0], cl: 5, R: [0.6, 1.2, 0.2], rf: [0.5, 0.12, -8] },
 *    ]);
 *    mover.play(toss)                     as a move of its own, like a recorded one: `length`, `sample(seconds since its first key, body)`
 *    toss.at(t, body)                     or in the clock of the keys, for a game that decides itself how far a swing has come (stop, go back, go slower)
 *    const w = toss.wish(t); w.R[0] += 0.05; put(body, w)       or changed on the way: a hand that follows the ball
 *
 *  Places are metres in the frame of the figure (`rig.ts`): x ahead, y up, z to its right, the ground at 0. Angles are DEGREES. What a key does not say:
 *    hip, R, L, rf, lf    stay as they were. So a foot that is not mentioned stands where it stands.
 *    angles, look         are 0
 *    eR eL, fR fL, pR pL  are as they would be by themselves: elbows hang, hands go on from the arm
 *
 *  Feet are given by the BALL of the foot, because that is what a foot turns on: `rf: [x, z, turned to the left, heel up, height off the ground]`. Everything after x and z may be
 *  left out. As long as x and z are the same in two keys the foot is nailed down between them and can only turn on its ball and lift its heel: a golfer's back foot, a batter's pivot.
 *  A foot that is on the ground in two keys at different places takes a step between them by itself.
 *
 *  The way between keys is a smooth curve by time that goes through all of them. For a key that wants something else:
 *    snap: true    straight into it at full speed, for the frame in which a club meets a ball
 *    late: 2       it begins slowly and hurries at the end (1 even, 2 a whip, 3 a crack); below 1 it hurries first and arrives softly
 *    stop: true    everything comes to rest there: the top of a backswing, a held finish
 *
 *  How to go about it: key the moment that counts first, then the moment before it when the body is farthest away, then start and end. Three to nine keys do. Hips lead, chest, arms and hands
 *  follow by a few hundredths of a second. Look at it: node tests/tools/strip.mjs $OUT/a.png --with src/…/yours.ts --sides side,quarter,front "body:return X.toss.at(t - 1, b)" */
import type { Motion } from './clips';
import { fromAxes, fromVec, mul, mulInv, type Nums, spin, toVec, toward } from './quat';
import { ARM, B, Body, type Bone, LEG, PARENT, REST, type V3 } from './rig';
import { face, reach, type Reach, step, type Step } from './solve';

export interface Key {
  /** Seconds. */
  t: number;
  /** Middle of the hips. 0.92 high is standing straight, 0.8 ready to go, 0.47 sitting on a chair. */
  hip?: V3;
  /** Hips: turned to the left, leaning ahead, tipped to the right. */
  hy?: number; hl?: number; hs?: number;
  /** The chest, the same. Counted from the figure, not from the hips: hy 40 and cy 0 is a twisted trunk. */
  cy?: number; cl?: number; cs?: number;
  /** The head, counted from the figure: turned to the left, up, tipped to the right. */
  look?: [number, number, number?];
  /** Wrists, right and left. With `barR` the middle of what the fist holds. */
  R?: V3; L?: V3;
  /** The way the elbows point. */
  eR?: V3 | null; eL?: V3 | null;
  /** The way the fingers point, and the way the palms face. One of them is enough. */
  fR?: V3 | null; fL?: V3 | null; pR?: V3 | null; pL?: V3 | null;
  /** What a hand holds runs this way, from the little finger to the thumb: the grip of a bat, a rod, a rope. */
  barR?: V3 | null; barL?: V3 | null;
  /** 0 flat hand, 0.27 relaxed, 1 fist. */
  gR?: number; gL?: number;
  /** Balls of the feet: x, z, turned to the left, heel up (toes up below 0), height off the ground. */
  rf?: readonly number[]; lf?: readonly number[];
  /** Things that go along, for whoever draws them: from the hand along a club or racket, where a ball is (null: gone). `with` takes more by name. */
  tool?: V3; ball?: V3 | null; with?: Record<string, readonly number[] | null>;
  /** Where the figure itself has got to: ahead, to the right, turned to the left. For moves that end somewhere else. All other places are still counted from where it began. */
  at?: [number, number, number?];
  /** Turn single bones on top of everything: to the left, ahead, to the right (as in `rig.ts` for a bone that hangs: ahead is backward for a thigh, bends a knee, stretches an elbow). */
  turn?: Partial<Record<Bone, V3>>;
  snap?: boolean; late?: number; stop?: boolean;
}
export interface Options {
  /** The last key is the first one again. */
  loop?: boolean;
  /** For left-handers: everything the other way round. */
  mirror?: boolean;
  /** Keys whose `cl` leans toward the front of the figure whichever way the chest is turned, whose hips go along by half, and whose `look` counts down. */
  ahead?: boolean;
}

const { sin, cos, min, max, abs, hypot, atan2, asin, sqrt, exp, PI } = Math, D = PI / 180;
/** Where the numbers of a pose are in its row. */
const HIP = 0, HA = 3, CA = 6, LOOK = 9, HR = 12, HL = 15, ER = 18, EL = 21, RF = 24, LF = 29, GRIP = 34, AT = 36, FR = 39, FL = 43, PR = 47, PL = 51, BR = 55, BL = 59, TOOL = 63, BALL = 67, WR = 71, WL = 74, FIXED = 77;
/** Groups of four: a place or a direction, and how much it counts. */
const GROUPS = [['fR', FR], ['fL', FL], ['pR', PR], ['pL', PL], ['barR', BR], ['barL', BL], ['tool', TOOL], ['ball', BALL]] as const;

/** One moment of a move, ready to be put on a body. Everything in it may be changed before that. */
export class Wish {
  readonly v: Float64Array;
  readonly hip: Float64Array; readonly hips: Float64Array; readonly chest: Float64Array; readonly look: Float64Array;
  readonly R: Float64Array; readonly L: Float64Array; readonly rf: Float64Array; readonly lf: Float64Array; readonly grip: Float64Array;
  /** Where the figure has got to: ahead, right, left turn in degrees. */
  readonly at: Float64Array;
  /** Three numbers and a fourth: 1 if the keys say something about it now, 0 if not. */
  readonly fR: Float64Array; readonly fL: Float64Array; readonly pR: Float64Array; readonly pL: Float64Array; readonly barR: Float64Array; readonly barL: Float64Array; readonly tool: Float64Array; readonly ball: Float64Array;
  /** How the hands are turned on the forearms: twist, and the bend of the wrist about its two axes, radians. Worked out from the directions in the keys. */
  readonly wR: Float64Array; readonly wL: Float64Array;
  /** Where the elbows point: how the arm ran and where its elbow was at the key before and at the key after, and how far it is between them. See `pole`. */
  readonly elbow = [new Float64Array(14), new Float64Array(14)] as const;
  /** Is this foot nailed to the ground now, and how high is it there? */
  readonly nailed: [boolean, boolean] = [true, true];
  /** What the keys carry `with` them, by name; the last number is 1 if it is there. */
  readonly with: Record<string, Float64Array> = {};
  constructor(size = FIXED) { const v = (this.v = new Float64Array(size)), s = (a: number, n: number) => v.subarray(a, a + n); this.hip = s(HIP, 3); this.hips = s(HA, 3); this.chest = s(CA, 3); this.look = s(LOOK, 3); this.R = s(HR, 3); this.L = s(HL, 3); this.rf = s(RF, 5); this.lf = s(LF, 5); this.grip = s(GRIP, 2); this.at = s(AT, 3); this.fR = s(FR, 4); this.fL = s(FL, 4); this.pR = s(PR, 4); this.pL = s(PL, 4); this.barR = s(BR, 4); this.barL = s(BL, 4); this.tool = s(TOOL, 4); this.ball = s(BALL, 4); this.wR = s(WR, 3); this.wL = s(WL, 3); }
}

export const move = (keys: readonly Key[], o: Options = {}) => new Move(keys, o);
export class Move implements Motion {
  readonly length: number; readonly loop: boolean;
  /** Time of the first key and of the last. */
  readonly start: number; readonly end: number;
  /** Its keys as rows of numbers, their speeds, and how each is reached. */
  private readonly t: number[]; private readonly x: Float64Array[]; private readonly m: Float64Array[]; private readonly how: number[];
  /** Feet that stay between this key and the next: bit 1 right, bit 2 left. */
  private readonly stay: number[];
  private readonly extra: { bone: number; at: number }[] = [];
  private readonly names: { name: string; at: number; n: number }[] = [];
  private readonly moves: boolean;
  /** Per arm and key: direction of the arm, direction of the elbow, speed at which that turns about the arm. */
  private readonly bends: [Float64Array[], Float64Array[]] = [[], []];
  private readonly w: Wish;
  /** Where the figure goes. Only for moves whose keys say `at`. */
  readonly root?: (t: number, out: Float32Array | number[]) => void;

  private readonly keys: readonly Key[];

  constructor(keys: readonly Key[], o: Options = {}) {
    if (keys.length < 2) throw new Error('A move needs two keys');
    const K = [...keys].sort((a, b) => a.t - b.t).map((k) => (o.ahead ? ahead(k) : k)).map((k) => (o.mirror ? mirrored(k) : k));
    this.keys = K;
    let size = FIXED;
    for (const k of K) for (const b in k.turn ?? {}) if (!this.extra.some((e) => e.bone === B[b as Bone])) { this.extra.push({ bone: B[b as Bone], at: size }); size += 3; }
    for (const k of K) for (const n in k.with ?? {}) if (k.with![n] && !this.names.some((e) => e.name === n)) { this.names.push({ name: n, at: size, n: k.with![n]!.length }); size += k.with![n]!.length + 1; }
    this.t = K.map((k) => k.t); this.start = K[0].t; this.end = K[K.length - 1].t; this.length = this.end - this.start; this.loop = !!o.loop;
    this.x = this.rows(K, size);
    const X = this.x, T = this.t, n = K.length, stay: number[] = (this.stay = Array.from({ length: n }, () => 0));
    // Feet that stay, exactly.
    for (let i = 0; i < n - 1; i++) for (const [f, bit] of [[RF, 1], [LF, 2]] as const) if (hypot(X[i][f] - X[i + 1][f], X[i][f + 1] - X[i + 1][f + 1]) < 0.012 && abs(X[i][f + 4] - X[i + 1][f + 4]) < 0.012) { stay[i] |= bit; for (const e of [0, 1, 4]) X[i + 1][f + e] = X[i][f + e]; }
    this.wrists();
    // Speeds at the keys: along the line from the key before to the key after. The ends are at rest, a loop goes round.
    this.m = X.map((x, i) => {
      const m = new Float64Array(size), a = i ? i - 1 : this.loop ? n - 2 : -1, b = i < n - 1 ? i + 1 : this.loop ? 1 : -1;
      if (a < 0 || b < 0 || K[i].stop) return m;
      const dt = (T[i] - T[a] + (i ? 0 : this.length)) % (this.length || 1) + ((T[b] - T[i] + (i < n - 1 ? 0 : this.length)) % (this.length || 1));
      for (let c = 0; c < size; c++) m[c] = (X[b][c] - X[a][c]) / dt;
      for (const [f, bit] of [[RF, 1], [LF, 2]] as const) if ((stay[a] | stay[i]) & bit || x[f + 4] < 0.004) { m[f] = m[f + 1] = m[f + 4] = 0; }
      return m;
    });
    this.how = K.map((k) => (k.snap ? 0 : k.late ?? 1));
    this.moves = K.some((k) => k.at);
    this.w = new Wish(size);
    for (const e of this.names) this.w.with[e.name] = this.w.v.subarray(e.at, e.at + e.n + 1);
    if (this.moves) this.root = (t, out) => { const w = this.wish(this.start + (this.loop ? t % this.length : min(t, this.length))); out[0] = w.at[0]; out[1] = w.at[1]; out[2] = w.at[2] * D; };
  }

  /** Hands and elbows are told by directions, but directions cannot be mixed: half way between up and down is nowhere. So every key gets the angles of its joints, and those are mixed. */
  private wrists() {
    const b = new Body(), w = new Wish(this.x[0].length);
    for (const at of [WR, WL]) {
      const side = at === WR ? 0 : 1, E = this.bends[side]; let was = 0;
      for (const x of this.x) {
        w.v.set(x); trunk(b, w, null);
        const e = new Float64Array(7), place = side ? w.L : w.R, way = x.subarray(side ? EL : ER, (side ? EL : ER) + 3) as Float64Array;
        elbow(b, side, place, way, e); E.push(e);
        for (let i = 0; i < 6; i++) w.elbow[side][i] = w.elbow[side][i + 6] = e[i];
        wrist(b, side, place, w.elbow[side], side ? w.fL : w.fR, side ? w.pL : w.pR, side ? w.barL : w.barR, x.subarray(at, at + 3) as Float64Array);
        // The way round that is nearer to the key before.
        while (x[at] - was > 3.5) x[at] -= 2 * PI; while (x[at] - was < -3.5) x[at] += 2 * PI;
        was = x[at];
      }
      // How fast the elbow turns about the arm at each key: the mean of before and after.
      const T = this.t, n = T.length, rate = (i: number): number => (i < 0 ? (this.loop ? rate(n - 2) : 0) : i > n - 2 ? (this.loop ? rate(0) : 0) : between(E[i], E[i + 1]) / (T[i + 1] - T[i] || 1));
      for (let i = 0; i < n; i++) E[i][6] = this.keys[i].stop || (!this.loop && (i === 0 || i === n - 1)) ? 0 : (rate(i - 1) + rate(i)) / 2;
    }
  }

  /** Keys to rows; what they leave out is filled in. */
  private rows(K: Key[], size: number): Float64Array[] {
    let was: Float64Array | null = null;
    const X = K.map((k) => {
      const x = new Float64Array(size), put = (at: number, v: readonly (number | undefined)[] | undefined, d: readonly number[], n = d.length) => { for (let e = 0; e < n; e++) x[at + e] = v?.[e] ?? (v ? 0 : was ? was[at + e] : d[e]); };
      put(HIP, k.hip, [0, 0.92, 0]); put(HR, k.R, [0.05, 0.885, 0.265]); put(HL, k.L, [0.05, 0.885, -0.265]); put(RF, k.rf, [0.11, 0.105, -6, 0, 0]); put(LF, k.lf, [0.09, -0.105, 6, 0, 0]); put(AT, k.at, [0, 0, 0]);
      [k.hy, k.hl, k.hs, k.cy, k.cl, k.cs, ...(k.look ?? [])].forEach((v, e) => { x[HA + e] = v ?? 0; });
      x.set(k.eR ?? [0, 0, 0], ER); x.set(k.eL ?? [0, 0, 0], EL); // nothing: where they hang by themselves
      x[GRIP] = k.gR ?? (k.barR || k.tool ? 0.9 : 0.27); x[GRIP + 1] = k.gL ?? (k.barL ? 0.9 : 0.27);
      for (const [g, at] of GROUPS) { const v = k[g]; if (v) { x.set(v, at); x[at + 3] = 1; } }
      for (const e of this.extra) x.set(k.turn?.[Object.keys(B)[e.bone] as Bone] ?? [0, 0, 0], e.at);
      for (const e of this.names) { const v = k.with?.[e.name]; if (v) { x.set(v, e.at); x[e.at + e.n] = 1; } }
      return (was = x);
    });
    // A direction that a key says nothing about keeps the one of its neighbour and only counts less and less.
    for (const [at, n] of [...GROUPS.map(([, at]) => [at, 3]), ...this.names.map((e) => [e.at, e.n])]) for (const step of [1, -1]) for (let i = step > 0 ? 1 : X.length - 2; i >= 0 && i < X.length; i += step) if (!X[i][at + n] && X[i].subarray(at, at + n).every((v) => !v)) for (let e = 0; e < n; e++) X[i][at + e] = X[i - step][at + e];
    return X;
  }

  /** Everything a pose says at `t` in the clock of the keys. It is the same object every time. */
  wish(t: number): Wish {
    const { t: T, x: X, m: M, w } = this, n = T.length, o = w.v;
    if (this.loop && this.length > 0) t = this.start + ((((t - this.start) % this.length) + this.length) % this.length);
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const a = X[i], b = X[i + 1], h = T[i + 1] - T[i] || 1e-6, q = this.how[i + 1], l = max(0, min(1, (t - T[i]) / h)), u = q > 0 && q !== 1 ? l ** q : l, u2 = u * u, u3 = u2 * u, c0 = 2 * u3 - 3 * u2 + 1, c1 = (u3 - 2 * u2 + u) * h, c2 = 3 * u2 - 2 * u3, c3 = (u3 - u2) * h, m0 = M[i], m1 = M[i + 1];
    if (q === 0) for (let c = 0; c < o.length; c++) o[c] = a[c] + (b[c] - a[c]) * u; else for (let c = 0; c < o.length; c++) o[c] = c0 * a[c] + c1 * m0[c] + c2 * b[c] + c3 * m1[c];
    // Straight into a key everything runs evenly, also the elbow.
    for (const side of [0, 1] as const) { const e = w.elbow[side], p = this.bends[side][i], n = this.bends[side][i + 1]; for (let k = 0; k < 6; k++) { e[k] = p[k]; e[k + 6] = n[k]; } e[12] = q === 0 ? 0 : c1 * p[6] + c3 * n[6]; e[13] = q === 0 ? u : c2; }
    // Weights fade evenly. A ball is there until the last key that has it.
    for (const [, at] of GROUPS) o[at + 3] = a[at + 3] + (b[at + 3] - a[at + 3]) * c2;
    o[BALL + 3] = a[BALL + 3] && (b[BALL + 3] || l <= 0) ? 1 : l >= 1 ? b[BALL + 3] : 0;
    for (const e of this.names) o[e.at + e.n] = a[e.at + e.n] && (b[e.at + e.n] || l <= 0) ? 1 : l >= 1 ? b[e.at + e.n] : 0;
    for (const [f, bit, s] of FEET) {
      const nailed = (w.nailed[s] = !!(this.stay[i] & bit) || l <= 0 || l >= 1);
      if (this.stay[i] & bit) { o[f] = a[f]; o[f + 1] = a[f + 1]; o[f + 4] = a[f + 4]; continue; }
      o[f + 4] = max(min(a[f + 4], b[f + 4], 0), o[f + 4]);
      if (!nailed && a[f + 4] < 0.01 && b[f + 4] < 0.01) { // on the ground there and here: a step
        const d = hypot(b[f] - a[f], b[f + 1] - a[f + 1]), k = max(0, min(1, (l - 0.08) / 0.84)), e = k * k * (3 - 2 * k), up = sin(PI * e);
        o[f] = a[f] + (b[f] - a[f]) * e; o[f + 1] = a[f + 1] + (b[f + 1] - a[f + 1]) * e; o[f + 4] = up * min(0.075, 0.015 + d * 0.22); o[f + 3] += up * min(22, d * 90) * (1 - e);
      }
    }
    return w;
  }

  /** What the keys ask for and no body can do, in words. Empty is good. For whoever writes moves, not for the game. */
  faults(): string[] {
    const b = new Body(), out: string[] = [], say = (k: string, t: number, d: number, what: string) => { const o = worst.get(k); if (!o || d > o[0]) worst.set(k, [d, `${t.toFixed(2)}: ${what} ${(d * 100).toFixed(0)} cm too far`]); }, worst = new Map<string, [number, string]>();
    for (let t = this.start; t <= this.end + 1e-6; t += 1 / 60) {
      const w = (this.at(t, b), this.w); b.solve();
      for (const [i, n] of [[0, 'right'], [1, 'left']] as const) {
        const W = i ? w.L : w.R, h = (i ? B.handL : B.handR) * 3, d = hypot(b.p[h] - W[0], b.p[h + 1] - W[1], b.p[h + 2] - W[2]), f = i ? w.lf : w.rf, a = (i ? B.footL : B.footR) * 3;
        ankle(f); const e = hypot(b.p[a] - AN[0], b.p[a + 1] - AN[1], b.p[a + 2] - AN[2]);
        if (!(i ? w.barL : w.barR)[3] && d > 0.05) say(`h${i}`, t, d, `the ${n} hand is told to go`);
        if (e > 0.03) say(`f${i}`, t, e, `the ${n} foot is told to go`);
      }
    }
    for (const [, s] of worst.values()) out.push(s);
    return out;
  }

  /** Put it on a body at `t` in the clock of the keys. */
  at(t: number, b: Body): Body {
    const w = this.wish(t);
    put(b, w);
    if (this.extra.length) { for (const e of this.extra) { const v = w.v; tilt(QA, 0, v[e.at], v[e.at + 1], v[e.at + 2]); mul(b.q, e.bone * 4, b.q, e.bone * 4, QA, 0); } b.solve(); }
    return b;
  }

  /** Like every `Motion`: seconds since the first key. A move that goes somewhere stays on the spot here, `root` says where to. */
  sample(t: number, b: Pick<Body, 'hips' | 'q'>) {
    const o = b as Body, w = (this.at(this.start + (this.loop ? t : min(t, this.length)), o), this.w);
    if (!this.moves) return;
    const a = -w.at[2] * D, x = o.hips[0] - w.at[0], z = o.hips[2] - w.at[1], c = cos(a), s = sin(a);
    o.hips[0] = x * c + z * s; o.hips[2] = -x * s + z * c;
    tilt(QA, 0, -w.at[2], 0, 0); mul(QB, 0, QA, 0, o.q, 0); for (let e = 0; e < 4; e++) o.q[e] = QB[e];
  }
}
const FEET: readonly (readonly [number, number, 0 | 1])[] = [[RF, 1, 0], [LF, 2, 1]];

// ------------------------------------------------------------------------------------------------------------------------------------ the body --
const QA = new Float64Array(4), QB = new Float64Array(4), QC = new Float64Array(4), QH = new Float64Array(4), QT = new Float64Array(4), V = [0, 0, 0], U = [0, 0, 0];
const REACH: Reach = { at: [0, 0, 0] }, STEP: Step = { at: [0, 0, 0] };
/** Turned to the left, then ahead, then to the right, degrees. */
function tilt(o: Nums, i: number, y: number, l: number, s: number) {
  const a = (y * D) / 2, b = (-l * D) / 2, c = (s * D) / 2, sy = sin(a), cy = cos(a), sz = sin(b), cz = cos(b), sx = sin(c), cx = cos(c), w = cy * cz, X = sy * sz, Y = sy * cz, Z = cy * sz;
  o[i] = w * sx + X * cx; o[i + 1] = Y * cx + Z * sx; o[i + 2] = Z * cx - Y * sx; o[i + 3] = w * cx - X * sx;
}
/** Give a bone of the trunk its turn and its place. */
function set(b: Body, i: number, q: Nums) { const P = PARENT[i]; if (P >= 0) { const r = REST[i]; spin(V, 0, b.w, P * 4, r[0], r[1], r[2]); for (let e = 0; e < 3; e++) b.p[i * 3 + e] = b.p[P * 3 + e] + V[e]; } face(b, i, q); }

/** Put a wish on a body, and solve it. */
export function put(b: Body, w: Wish): Body {
  trunk(b, w, w);
  arm(b, 0, w.R, w.elbow[0], w.wR, w.barR); arm(b, 1, w.L, w.elbow[1], w.wL, w.barL);
  foot(b, 0, w.rf, w.nailed[0]); foot(b, 1, w.lf, w.nailed[1]);
  return b;
}
/** Hips, back and head. Legs that stand and are too short for it bring the hips down. */
function trunk(b: Body, w: Wish, legs: Wish | null) {
  tilt(QH, 0, w.hips[0], w.hips[1], w.hips[2]); tilt(QC, 0, w.chest[0], w.chest[1], w.chest[2]); tilt(QT, 0, w.look[0], -w.look[1], w.look[2]);
  let low = 0;
  if (legs) for (const i of [0, 1] as const) {
    const f = i ? w.lf : w.rf;
    if (!w.nailed[i]) continue;
    ankle(f); spin(V, 0, QH, 0, 0, 0, i ? -LEG.half : LEG.half);
    const x = AN[0] - w.hip[0] - V[0], y = w.hip[1] + V[1] - AN[1], z = AN[2] - w.hip[2] - V[2], flat = x * x + z * z, room = LONG * LONG - flat;
    if (y > 0) low = max(low, y - (room > 0 ? sqrt(room) : 0));
  }
  for (let e = 0; e < 3; e++) b.hips[e] = b.p[e] = w.hip[e];
  if (low > 0) { low = min(low, 0.25); b.hips[1] -= low; b.p[1] -= low; }
  set(b, B.hips, QH);
  for (let e = 0; e < 4; e++) QA[e] = QH[e]; toward(QA, 0, QC, 0, 0.5); set(b, B.spine, QA); set(b, B.chest, QC);
  // A neck only turns so far.
  const dot = abs(QC[0] * QT[0] + QC[1] * QT[1] + QC[2] * QT[2] + QC[3] * QT[3]), a = 2 * Math.acos(min(1, dot)), k = a > 1.4 ? 1.4 / a : 1;
  for (let e = 0; e < 4; e++) QA[e] = QB[e] = QC[e]; toward(QA, 0, QT, 0, 0.45 * k); toward(QB, 0, QT, 0, k); set(b, B.neck, QA); set(b, B.head, QB);
}
const LONG = LEG.thigh + LEG.shin - 0.002, AN = [0, 0, 0];
/** Where the ankle is, from the ball of the foot. */
function ankle(f: Float64Array) { const yaw = f[2] * D, e = f[3] * D, l = 0.115 * cos(e) - 0.045 * sin(e); AN[0] = f[0] - l * cos(yaw); AN[1] = 0.03 + f[4] + 0.115 * sin(e) + 0.045 * cos(e); AN[2] = f[1] + l * sin(yaw); }

function foot(b: Body, side: 0 | 1, f: Float64Array, nailed: boolean) {
  ankle(f); STEP.at = AN; STEP.yaw = f[2] * D; STEP.toe = -f[3] * D; STEP.floor = nailed ? f[4] : f[4] < 0.12 ? 0 : null;
  step(b, side, STEP);
}

/** From the wrist to the middle of what a fist holds, in the frame of the hand (as in `solve.ts`). */
const HOLD = [0.004, -0.064, -0.032];
/** One arm. The wrist has its own angles; a hand that holds something turns it exactly the way it should run. */
function arm(b: Body, side: 0 | 1, at: Float64Array, e14: Float64Array, w: Float64Array, bar: Float64Array) {
  const s = side ? -1 : 1, F = (side ? B.foreL : B.foreR) * 4, H = F + 4, k = min(1, max(0, bar[3])), n = hypot(bar[0], bar[1], bar[2]) || 1, T = REACH.at as number[];
  let ox = 0, oy = 0, oz = 0, tw = w[0];
  for (let pass = k > 0.001 ? 0 : 3; pass < 4; pass++) {
    T[0] = at[0] - ox * k; T[1] = at[1] - oy * k; T[2] = at[2] - oz * k; REACH.bend = pole(b, side, T, e14); REACH.grip = 0;
    // An arm gives a little before it is quite straight, so that no elbow snaps when a place is too far away.
    const c = B.chest; spin(V, 0, b.w, c * 4, 0, 0.17, s * ARM.half); let far = 0; for (let e = 0; e < 3; e++) { V[e] += b.p[c * 3 + e]; far += (T[e] - V[e]) ** 2; }
    far = sqrt(far); if (far > 0.5) { const q = (0.5 + 0.055 * (1 - exp(-(far - 0.5) / 0.055))) / far; for (let e = 0; e < 3; e++) T[e] = V[e] + (T[e] - V[e]) * q; }
    reach(b, side, REACH);
    bare(b, F, H); // the forearm without its twist, in QC
    about(QA, w[0]); mul(QB, 0, QC, 0, QA, 0); fromVec(QA, 0, w[1], 0, w[2]); mul(QH, 0, QB, 0, QA, 0);
    if (k <= 0.001) break;
    // The shortest turn that takes what lies in the fist to where it should point.
    spin(V, 0, QH, 0, 1, 0, 0);
    const x = bar[0] / n, y = bar[1] / n, z = bar[2] / n, d = V[0] * x + V[1] * y + V[2] * z, cx = V[1] * z - V[2] * y, cy = V[2] * x - V[0] * z, cz = V[0] * y - V[1] * x, l = hypot(cx, cy, cz), a = (atan2(l, d) * k) / (l || 1);
    fromVec(QA, 0, cx * a, cy * a, cz * a); mul(QB, 0, QA, 0, QH, 0); for (let e = 0; e < 4; e++) QH[e] = QB[e];
    spin(V, 0, QH, 0, HOLD[0], HOLD[1], s * HOLD[2]); ox = V[0]; oy = V[1]; oz = V[2];
  }
  if (k > 0.001) { mulInv(QA, 0, QC, 0, QH, 0); tw = 2 * atan2(QA[1], QA[3]); while (tw - w[0] > PI) tw -= 2 * PI; while (tw - w[0] < -PI) tw += 2 * PI; }
  // Half of the twist is the forearm's.
  about(QA, max(-2, min(2, tw)) / 2); mul(QB, 0, QC, 0, QA, 0); face(b, F / 4, QB); face(b, H / 4, QH);
}
const about = (o: Nums, a: number) => { o[0] = 0; o[1] = sin(a / 2); o[2] = 0; o[3] = cos(a / 2); };
/** The forearm (at F, its hand at H) as it is before it twists: `reach` gives each of them half of the twist. */
function bare(b: Body, F: number, H: number) { mulInv(QA, 0, b.w, F, b.w, H); let own = 2 * atan2(QA[1], QA[3]); if (own > PI) own -= 2 * PI; else if (own < -PI) own += 2 * PI; about(QB, -own); mul(QC, 0, b.w, F, QB, 0); return own; }

/** Direction of the arm from about the shoulder to a place, into AX. The trunk has to be solved. */
function along(b: Body, side: 0 | 1, at: Nums) { const c = B.chest; spin(AX, 0, b.w, c * 4, 0, 0.17, side ? -ARM.half : ARM.half); for (let e = 0; e < 3; e++) AX[e] = at[e] - b.p[c * 3 + e] - AX[e]; const l = hypot(AX[0], AX[1], AX[2]) || 1; AX[0] /= l; AX[1] /= l; AX[2] /= l; }
const AX = [0, 0, 0], PO = [0, 0, 0];
/** Turn the elbow direction `p` (at `i`, after the arm direction it belongs to) along with the arm that now runs along AX. */
function carry(e: Float64Array, i: number, o: Nums) { const x = e[i], y = e[i + 1], z = e[i + 2], X = e[i + 3], Y = e[i + 4], Z = e[i + 5], k = (AX[0] * X + AX[1] * Y + AX[2] * Z) / max(0.05, 1 + x * AX[0] + y * AX[1] + z * AX[2]); o[0] = X - (x + AX[0]) * k; o[1] = Y - (y + AX[1]) * k; o[2] = Z - (z + AX[2]) * k; }
/** From one direction to another, about AX. */
const angle = (a: Nums, b: Nums) => atan2(AX[0] * (a[1] * b[2] - a[2] * b[1]) + AX[1] * (a[2] * b[0] - a[0] * b[2]) + AX[2] * (a[0] * b[1] - a[1] * b[0]), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
/** How far the elbow turns about the arm from one key to the next. */
function between(a: Float64Array, b: Float64Array) { AX[0] = b[0]; AX[1] = b[1]; AX[2] = b[2]; carry(a, 0, U); V[0] = b[3]; V[1] = b[4]; V[2] = b[5]; return angle(U, V); }
/** Where the elbow points now. The elbows of the keys before and after go along with the arm, and it is somewhere between the two. So it never flips, wherever the arm swings. */
function pole(b: Body, side: 0 | 1, at: Nums, e: Float64Array) {
  along(b, side, at); carry(e, 0, U); carry(e, 6, V);
  const a = e[12] + e[13] * angle(U, V), c = cos(a), s = sin(a);
  PO[0] = U[0] * c + (AX[1] * U[2] - AX[2] * U[1]) * s; PO[1] = U[1] * c + (AX[2] * U[0] - AX[0] * U[2]) * s; PO[2] = U[2] * c + (AX[0] * U[1] - AX[1] * U[0]) * s;
  return PO;
}
/** Direction of an arm and of its elbow in a key, from the way it is told to point, else from where it hangs by itself. */
function elbow(b: Body, side: 0 | 1, at: Float64Array, way: Float64Array, out: Float64Array) {
  const S = (side ? B.upperL : B.upperR) * 3, E = S + 3, T = REACH.at as number[], p = b.p;
  let x = way[0], y = way[1], z = way[2];
  along(b, side, at);
  const l0 = hypot(x, y, z) || 1, f0 = x * AX[0] + y * AX[1] + z * AX[2];
  if (hypot(x - AX[0] * f0, y - AX[1] * f0, z - AX[2] * f0) < 0.12 * l0) { // along the arm: that says nothing
    for (let e = 0; e < 3; e++) T[e] = at[e];
    REACH.bend = null; REACH.grip = 0; REACH.bar = null; reach(b, side, REACH);
    x = p[E] - p[S]; y = p[E + 1] - p[S + 1]; z = p[E + 2] - p[S + 2]; along(b, side, at);
  }
  const f = x * AX[0] + y * AX[1] + z * AX[2]; x -= AX[0] * f; y -= AX[1] * f; z -= AX[2] * f; const l = hypot(x, y, z) || 1;
  out[0] = AX[0]; out[1] = AX[1]; out[2] = AX[2]; out[3] = x / l; out[4] = y / l; out[5] = z / l;
}

/** The angles of a wrist, from the way its fingers point, its palm faces, or what it holds. The trunk has to be solved. */
function wrist(b: Body, side: 0 | 1, at: Float64Array, e14: Float64Array, f: Float64Array, p: Float64Array, bar: Float64Array, out: Float64Array) {
  const s = side ? -1 : 1, F = (side ? B.foreL : B.foreR) * 4, H = F + 4, T = REACH.at as number[];
  for (let e = 0; e < 3; e++) T[e] = at[e];
  REACH.bend = pole(b, side, T, e14); REACH.grip = 0; REACH.bar = null;
  if (bar[3] > 0.5) { REACH.bar = bar; REACH.grip = 0.9; }
  reach(b, side, REACH); REACH.bar = null; REACH.grip = 0;
  for (let e = 0; e < 4; e++) QH[e] = b.w[H + e];
  if (bar[3] <= 0.5 && (f[3] > 0.5 || p[3] > 0.5)) {
    // Along the fingers and out of the palm, else what the hand does by itself. The one that is wished for is exact, the other as near as it can be.
    const n = hypot(f[0], f[1], f[2]) || 1, m = hypot(p[0], p[1], p[2]) || 1, q = f[3] > 0.5, g = p[3] > 0.5;
    spin(V, 0, b.w, H, 0, 1, 0); spin(U, 0, b.w, H, 0, 0, 1);
    let yx = q ? -f[0] / n : V[0], yy = q ? -f[1] / n : V[1], yz = q ? -f[2] / n : V[2], zx = g ? (-s * p[0]) / m : U[0], zy = g ? (-s * p[1]) / m : U[1], zz = g ? (-s * p[2]) / m : U[2];
    const d = yx * zx + yy * zy + yz * zz;
    if (g && !q) { yx -= zx * d; yy -= zy * d; yz -= zz * d; const e = hypot(yx, yy, yz) || 1; yx /= e; yy /= e; yz /= e; } else { zx -= yx * d; zy -= yy * d; zz -= yz * d; const e = hypot(zx, zy, zz) || 1; zx /= e; zy /= e; zz /= e; }
    fromAxes(QH, 0, yy * zz - yz * zy, yz * zx - yx * zz, yx * zy - yy * zx, yx, yy, yz, zx, zy, zz);
  }
  bare(b, F, H); mulInv(QA, 0, QC, 0, QH, 0);
  let tw = 2 * atan2(QA[1], QA[3]); tw = tw > PI ? tw - 2 * PI : tw < -PI ? tw + 2 * PI : tw;
  about(QB, -tw); mul(QT, 0, QB, 0, QA, 0); toVec(V, 0, QT, 0);
  const l = hypot(V[0], V[2]), k = l > 1.35 ? 1.35 / l : 1; // a wrist bends about 80 degrees
  out[0] = tw; out[1] = V[0] * k; out[2] = V[2] * k;
}

// ------------------------------------------------------------------------------------------------------------------------------------ other keys --
const flip = (v: V3 | null | undefined) => (v ? ([v[0], v[1], -v[2]] as V3) : v), sole = (f: readonly number[] | undefined) => (f ? [f[0], -f[1], -(f[2] ?? 0), f[3] ?? 0, f[4] ?? 0] : f), neg = (v: number | undefined) => (v === undefined ? v : -v);
/** The same for a left-hander. */
export function mirrored(k: Key): Key {
  const o: Key = { ...k, hip: flip(k.hip) as V3 | undefined, hy: neg(k.hy), hs: neg(k.hs), cy: neg(k.cy), cs: neg(k.cs), R: flip(k.L) as V3 | undefined, L: flip(k.R) as V3 | undefined, eR: flip(k.eL), eL: flip(k.eR), fR: flip(k.fL), fL: flip(k.fR), pR: flip(k.pL), pL: flip(k.pR), barR: flip(k.barL), barL: flip(k.barR), gR: k.gL, gL: k.gR, rf: sole(k.lf), lf: sole(k.rf), tool: flip(k.tool) as V3 | undefined, ball: flip(k.ball) };
  if (k.look) o.look = [-k.look[0], k.look[1], -(k.look[2] ?? 0)];
  if (k.at) o.at = [k.at[0], -k.at[1], -(k.at[2] ?? 0)];
  if (k.with) o.with = Object.fromEntries(Object.entries(k.with).map(([n, v]) => [n, v && v.length === 3 ? [v[0], v[1], -v[2]] : v]));
  if (k.turn) o.turn = Object.fromEntries(Object.entries(k.turn).map(([n, v]) => [/[RL]$/.test(n) ? n.slice(0, -1) + (n.endsWith('R') ? 'L' : 'R') : n, [-v![0], v![1], -v![2]]])) as Key['turn'];
  return o;
}
/** Keys that lean toward the front of the figure, see `Options.ahead`. */
function ahead(k: Key): Key {
  const lean = k.cl ?? 0, q = [0, 0, 0, 1], y = [0, 0, 0, 1], turn = (l: number, t: number, s: number): V3 => {
    // To the right after ahead after the turn, all about the axes of the figure; read back as turn, ahead, right.
    tilt(q, 0, t, 0, 0); tilt(y, 0, 0, l, 0); mul(q, 0, y, 0, q, 0); tilt(y, 0, 0, 0, s); mul(q, 0, y, 0, q, 0);
    const x = [0, 0, 0], u = [0, 0, 0], z = [0, 0, 0]; spin(x, 0, q, 0, 1, 0, 0); spin(u, 0, q, 0, 0, 1, 0); spin(z, 0, q, 0, 0, 0, 1);
    return [atan2(-x[2], x[0]) / D, -asin(max(-1, min(1, x[1]))) / D, atan2(-z[1], u[1]) / D];
  };
  const [hy, hl, hs] = turn((k.hl ?? 0) + lean * (lean < 0 ? 0.3 : 0.5), k.hy ?? 0, k.hs ?? 0), [cy, cl, cs] = turn(lean, k.cy ?? 0, k.cs ?? 0);
  return { ...k, hy, hl, hs, cy, cl, cs, look: k.look && [k.look[0], -k.look[1], k.look[2]] };
}
/** Both hands on a bat or an axe: from the middle between them, the way it points (0 ahead, 90 to the right, and up), degrees. Goes into a key: `...both([0.1, 1.3, 0.3], 120, 55)`. */
export function both(middle: V3, around: number, up: number, apart = 0.045): Pick<Key, 'R' | 'L' | 'barR' | 'barL' | 'tool'> {
  const a = around * D, u = up * D, w: V3 = [cos(u) * cos(a), sin(u), cos(u) * sin(a)], on = (d: number): V3 => [middle[0] + w[0] * d, middle[1] + w[1] * d, middle[2] + w[2] * d];
  return { R: on(apart), L: on(-apart), barR: w, barL: w, tool: w };
}
