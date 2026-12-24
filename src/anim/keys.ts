import type { Motion } from './clips';
import { B, Body, N, REST, type V3 } from './rig';
import { head, loose, reach, step, type Reach, type Step } from './solve';

/** Moves made by hand: a few key poses and a smooth way through them. A `Keyed` is a `Motion` like the recorded clips.
 *
 *    const THROW = new Keyed([{ t: -1, hip: [0, 0.9, 0], R: […], L: […], rf: […], lf: […] }, …]);
 *    avatar.update(dt, 'ride', 0, { motion: { motion: THROW, t: THROW.at(T) } });       // T in the time of the keys: 0 is the moment that counts
 *    person.move = { motion: THROW, t: THROW.at(T) };                                   // somebody drawn by People
 *    THROW.ball; THROW.tool;                                                            // after that: where the thing in the hand is, in the frame of the figure
 *    new Keyed(keys, { holds: 'both', loop: true })                                     // both hands grip the tool; begins again at the end
 *
 *  Whoever plays it decides how time passes: held back while a button is down, faster on the way through, standing still at the end. */
export interface Key {
  /** Seconds. 0 is the moment that counts: the ball leaves the hand, the club meets it. */
  t: number;
  /** Middle of the hips: +x ahead, +y up, +z to the right of the figure, metres. 0.925 is standing straight. */
  hip: V3;
  /** Degrees, all counted from the figure and not from each other. Hips turned to the left, leaning forward, tipped to the right; then the chest. */
  hy?: number; hl?: number; hs?: number; cy?: number; cl?: number; cs?: number;
  /** Head turned to the left, up. */
  look?: [number, number];
  /** Wrists, and the way the elbows point. Left out, they hang where they would on a person: try that first. */
  R?: V3; L?: V3; eR?: V3; eL?: V3;
  /** An arm by its angle, in place of R or L: degrees forward from hanging down, degrees outward, and how long it is made, up to 1 for a straight one. For whatever swings. */
  aR?: V3; aL?: V3;
  /** Ball of the foot: x, z, turned to the left, heel up in degrees, height off the ground. A foot that carries weight has the same x and z in neighbouring keys. */
  rf: number[]; lf: number[];
  /** Where the fingers point and where the palms face. */
  fR?: V3; fL?: V3; pR?: V3; pL?: V3;
  /** How far the hands are closed: 0 flat, 0.3 relaxed, 1 a fist. */
  gR?: number; gL?: number;
  /** From the right hand along whatever it holds, and where a ball, a bag or a stone is. Null: gone. */
  tool?: V3; ball?: V3 | null;
  /** Straight from the key before to this one, without a curve. */
  snap?: boolean;
}

/** Columns of a row of numbers. The last ones may be missing in a key; each group of them has a weight, which goes from 0 to 1 where they come in. */
const AT = { hip: 0, hips: 3, chest: 6, look: 9, R: 11, L: 14, eR: 17, eL: 20, rf: 23, lf: 28, gR: 33, gL: 34, fR: 35, pR: 38, fL: 41, pL: 44, tool: 47, ball: 50, weR: 53, weL: 54, wfR: 55, wpR: 56, wfL: 57, wpL: 58, wtool: 59, wball: 60 }, WIDE = 61;
const LOOSE = [['eR', 'weR'], ['eL', 'weL'], ['fR', 'wfR'], ['pR', 'wpR'], ['fL', 'wfL'], ['pL', 'wpL'], ['tool', 'wtool'], ['ball', 'wball']] as const;
const { sin, cos, min, max, sqrt, abs, PI } = Math, D = PI / 180;

/** Turned to the left by y, then leaning forward by l and tipped to the right by s in its own frame. Degrees. */
function turn(o: Float64Array, y: number, l: number, s: number) {
  const a = (y * D) / 2, b = (-l * D) / 2, c = (s * D) / 2, sy = sin(a), cy = cos(a), sz = sin(b), cz = cos(b), sx = sin(c), cx = cos(c);
  // y · z, then · x
  const X = sy * sz, Y = sy * cz, Z = cy * sz, W = cy * cz;
  o[0] = W * sx + X * cx; o[1] = Y * cx + Z * sx; o[2] = Z * cx - Y * sx; o[3] = W * cx - X * sx;
  return o;
}
/** Halfway between two turns. */
function half(o: Float64Array, a: Float64Array, b: Float64Array) { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; let l = 0; for (let i = 0; i < 4; i++) { o[i] = a[i] + s * b[i]; l += o[i] * o[i]; } l = 1 / (sqrt(l) || 1); for (let i = 0; i < 4; i++) o[i] *= l; return o; }
/** conj(a) · b into the turns of a body. */
function rel(q: Float32Array, i: number, a: Float64Array, b: Float64Array) { const x = -a[0], y = -a[1], z = -a[2], w = a[3], k = i * 4; q[k] = w * b[0] + x * b[3] + y * b[2] - z * b[1]; q[k + 1] = w * b[1] - x * b[2] + y * b[3] + z * b[0]; q[k + 2] = w * b[2] + x * b[1] - y * b[0] + z * b[3]; q[k + 3] = w * b[3] - x * b[0] - y * b[1] - z * b[2]; }
function spin(o: Float64Array, q: Float64Array, x: number, y: number, z: number) { const [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; }

const HIPS = new Float64Array(4), SPINE = new Float64Array(4), CHEST = new Float64Array(4), FOOT = new Float64Array(4), V = new Float64Array(3), ROW = new Float64Array(WIDE), WORK = new Body();
const ANKLES = [new Float64Array(3), new Float64Array(3)], STEP: Step = { at: ANKLES[0], floor: 0 }, REACH: Reach = { at: [0, 0, 0], wrist: true };
const vec = (): V3 => [0, 0, 0], HAND = vec(), ELBOW = vec(), TIPS = vec(), PALM = vec();
const WORK2 = new Body(), set2 = (r: Float64Array, k: number, x: number, y: number, z: number) => { r[k] = x; r[k + 1] = y; r[k + 2] = z; };
const LONG = 0.43 + 0.42 - 0.0015;

export class Keyed implements Motion {
  readonly length: number;
  /** Time of the first key and of the last one. */
  readonly from: number; readonly to: number;
  /** After `sample`: right and left hand, 0 flat to 1 a fist. */
  readonly grips: [number, number] = [0.3, 0.3];
  /** After `sample`: where the ball is and which way the tool points, in the frame of the figure. Null when it is not there. */
  ball: V3 | null = null; tool: V3 | null = null;
  /** For somebody who turns on the spot: how far the feet are from where the keys have them, right and left: ahead, to the right, turned to the left in degrees, up. */
  feet: readonly ArrayLike<number>[] | null = null;
  private rows: Float64Array[]; private times: number[]; private snaps: boolean[];
  private keepBall = vec(); private keepTool = vec();

  readonly loop: boolean;
  private bars: [boolean, boolean];

  /** `holds`: the hands that close around the tool, thumb toward its far end, as on a club, a rod or a racket. */
  constructor(keys: Key[], o: { loop?: boolean; holds?: 'R' | 'L' | 'both' } = {}) {
    this.loop = !!o.loop; this.bars = [o.holds === 'R' || o.holds === 'both', o.holds === 'L' || o.holds === 'both'];
    this.times = keys.map((k) => k.t); this.snaps = keys.map((k) => !!k.snap);
    this.from = keys[0].t; this.to = keys[keys.length - 1].t; this.length = this.to - this.from;
    this.rows = keys.map((k) => {
      const r = new Float64Array(WIDE), set = (at: number, v: readonly number[]) => { for (let i = 0; i < v.length; i++) r[at + i] = v[i]; };
      set(AT.hip, k.hip); set(AT.hips, [k.hy ?? 0, k.hl ?? 0, k.hs ?? 0]); set(AT.chest, [k.cy ?? 0, k.cl ?? 0, k.cs ?? 0]); set(AT.look, k.look ?? [0, 0]);
      if (k.R) set(AT.R, k.R); if (k.L) set(AT.L, k.L); set(AT.rf, k.rf); set(AT.lf, k.lf); r[AT.gR] = k.gR ?? 0.3; r[AT.gL] = k.gL ?? 0.3;
      for (const [n, w] of LOOSE) { const v = k[n]; if (v) { set(AT[n], v); r[AT[w]] = 1; } }
      return r;
    });
    // What is missing in one key has the value of the nearest one that has it: it then fades in where it stands instead of coming from the middle of the body.
    for (const [n, w] of LOOSE) this.rows.forEach((r, i) => { if (r[AT[w]]) return; let best = -1; this.rows.forEach((q, j) => { if (q[AT[w]] && (best < 0 || abs(j - i) < abs(best - i))) best = j; }); if (best >= 0) for (let e = 0; e < 3; e++) r[AT[n] + e] = this.rows[best][AT[n] + e]; });
    // Arms given by an angle: from where the shoulder is in that key. It comes along a little with the arm, hence more than one try.
    keys.forEach((k, i) => { for (const s of [0, 1] as const) { const a = s ? k.aL : k.aR, z = s ? -1 : 1, o = B.upperR * 3 + (s ? (B.upperL - B.upperR) * 3 : 0); if (a) for (let n = 0; n < 4; n++) { this.sample(k.t - this.from, WORK2); const p = WORK2.solve().p, f = a[0] * D, u = a[1] * D, l = 0.52 * a[2]; set2(this.rows[i], s ? AT.L : AT.R, p[o] + l * sin(f) * cos(u), p[o + 1] - l * cos(f) * cos(u), p[o + 2] + z * l * sin(u)); } } });
  }

  /** Seconds since the start for a time of the keys, held between the first and the last one. */
  at(T: number) { return this.loop ? T - this.from : min(this.length, max(0, T - this.from)); }

  /** The numbers at a moment: a smooth curve by time. A value that is the same in two keys stays exactly there in between, so planted feet do not slide. */
  private row(t: number) {
    const { rows, times, loop, length } = this, n = rows.length, T = this.from + (loop ? ((t % length) + length) % length : min(length, max(0, t)));
    let i = 0;
    while (i < n - 2 && T > times[i + 1]) i++;
    const a = rows[i], b = rows[i + 1], h = times[i + 1] - times[i], u = h > 0 ? min(1, max(0, (T - times[i]) / h)) : 1, u2 = u * u, u3 = u2 * u, straight = this.snaps[i + 1];
    const p = i ? rows[i - 1] : loop ? rows[n - 2] : null, q = i < n - 2 ? rows[i + 2] : loop ? rows[1] : null, hp = i ? times[i] - times[i - 1] : loop ? times[n - 1] - times[n - 2] : 1, hq = i < n - 2 ? times[i + 2] - times[i + 1] : loop ? times[1] - times[0] : 1;
    const c0 = 2 * u3 - 3 * u2 + 1, c1 = u3 - 2 * u2 + u, c2 = 3 * u2 - 2 * u3, c3 = u3 - u2;
    for (let k = 0; k < AT.weR; k++) {
      const x = a[k], y = b[k];
      if (straight) { ROW[k] = x + (y - x) * u; continue; }
      if (x === y) { ROW[k] = x; continue; }
      const m1 = p && p[k] !== x ? ((y - p[k]) / (h + hp)) * h : 0, m2 = q && q[k] !== y ? ((q[k] - x) / (h + hq)) * h : 0;
      ROW[k] = c0 * x + c1 * m1 + c2 * y + c3 * m2;
    }
    const e = u2 * (3 - 2 * u);
    for (let k = AT.weR; k < WIDE; k++) ROW[k] = a[k] + (b[k] - a[k]) * e;
    ROW[AT.wball] = a[AT.wball] && (b[AT.wball] || u <= 0) ? 1 : u >= 1 ? b[AT.wball] : 0; // a ball is there or it is not: it leaves at the last key that has it
    return ROW;
  }

  /** Write the pose at t seconds since the start. */
  sample(t: number, b: Pick<Body, 'hips' | 'q'>) {
    const r = this.row(t), w = WORK;
    if (this.feet) for (const i of [0, 1] as const) { const f = i ? AT.lf : AT.rf, e = this.feet[i]; r[f] += e[0]; r[f + 1] += e[1]; r[f + 2] += e[2]; r[f + 4] += e[3]; }
    // The trunk.
    turn(HIPS, r[3], r[4], r[5]); turn(CHEST, r[6], r[7], r[8]); half(SPINE, HIPS, CHEST);
    w.q.fill(0); for (let i = 3; i < N * 4; i += 4) w.q[i] = 1;
    for (let i = 0; i < 4; i++) w.q[i] = HIPS[i];
    rel(w.q, B.spine, HIPS, SPINE); rel(w.q, B.chest, SPINE, CHEST);
    // Where the ankles have to be, and how far the hips must come down for legs that are too short for it.
    let low = 0;
    for (const i of [0, 1] as const) {
      const f = i ? AT.lf : AT.rf, A = ANKLES[i], s = i ? -1 : 1;
      turn(FOOT, r[f + 2], r[f + 3], 0); spin(A, FOOT, -0.115, 0.045, 0);
      A[0] += r[f]; A[1] += 0.03 + max(0, r[f + 4]); A[2] += r[f + 1];
      const o = REST[B.thighR]; spin(V, HIPS, o[0], o[1], s * abs(o[2]));
      const dx = A[0] - r[0] - V[0], dz = A[2] - r[2] - V[2], y = r[1] + V[1] - A[1], flat = dx * dx + dz * dz;
      if (y > 0 && flat < LONG * LONG) low = max(low, y - sqrt(LONG * LONG - flat));
    }
    w.hips[0] = r[0]; w.hips[1] = r[1] - low; w.hips[2] = r[2];
    w.solve();
    head(w, r[AT.look] * D, -r[AT.look + 1] * D);
    for (const i of [0, 1] as const) { const f = i ? AT.lf : AT.rf; STEP.at = ANKLES[i]; STEP.yaw = r[f + 2] * D; STEP.toe = -r[f + 3] * D; step(w, i, STEP); }
    for (const i of [0, 1] as const) {
      const at = i ? AT.L : AT.R, e = i ? AT.eL : AT.eR, f = i ? AT.fL : AT.fR, p = i ? AT.pL : AT.pR, bar = this.bars[i], wf = bar ? 0 : r[i ? AT.wfL : AT.wfR], wp = bar ? r[AT.wtool] : r[i ? AT.wpL : AT.wpR], k = max(wf, wp), palm = bar ? AT.tool : p;
      for (let j = 0; j < 3; j++) { HAND[j] = r[at + j]; TIPS[j] = r[f + j]; PALM[j] = r[palm + j]; }
      const we = r[i ? AT.weL : AT.weR]; loose(ELBOW, w, i, HAND);
      if (we > 0) { const l = we / (sqrt(r[e] ** 2 + r[e + 1] ** 2 + r[e + 2] ** 2) || 1); for (let j = 0; j < 3; j++) ELBOW[j] = ELBOW[j] * (1 - we) + r[e + j] * l; }
      REACH.at = HAND; REACH.bend = ELBOW; REACH.tips = REACH.palm = REACH.bar = null; REACH.k = 1;
      if (k < 1) reach(w, i, REACH);
      // Fingers and palm turn from hanging loosely to where the key wants them.
      if (k > 0) { REACH.tips = wf > 0 ? TIPS : null; if (wp > 0) REACH[bar ? 'bar' : 'palm'] = PALM; REACH.k = k; reach(w, i, REACH); }
      this.grips[i] = bar ? 0.3 + 0.62 * k : r[i ? AT.gL : AT.gR];
    }
    b.hips[0] = w.hips[0]; b.hips[1] = w.hips[1]; b.hips[2] = w.hips[2]; b.q.set(w.q);
    this.ball = r[AT.wball] > 0.5 ? this.out(this.keepBall, r, AT.ball) : null;
    this.tool = r[AT.wtool] > 0.02 ? this.out(this.keepTool, r, AT.tool) : null;
  }
  private out(o: V3, r: Float64Array, k: number) { o[0] = r[k]; o[1] = r[k + 1]; o[2] = r[k + 2]; return o; }
}
