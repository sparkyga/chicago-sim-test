import { Sketch } from './modes';
import { B, type Body, type V3 } from './rig';
import { gaze, reach, step, trunk, type Reach, type Step } from './solve';
import { hypot } from './quat';

/** Nothing under the feet: swimming, and hanging under a jetpack. Both follow the speed, and whatever hangs loose follows a little later. */

const { sin, cos, min, max, abs, exp, floor, PI } = Math, TAU = PI * 2;
const clamp = (v: number, m: number) => max(-m, min(m, v)), soft = (a: number, b: number, v: number) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Height of the water over the feet of somebody who swims, as in player.ts. */
export const WATER = 1.3;
/** One arm of the crawl, seen from the shoulder: part of the stroke, toward the head, away from the chest, outward. In front into the water, below the body to the hip, and back through the air. */
const CRAWL = [[0, 0.45, 0.03, -0.02], [0.13, 0.5, 0.09, 0], [0.27, 0.35, 0.31, 0.05], [0.4, 0.06, 0.42, -0.02], [0.51, -0.25, 0.33, 0], [0.61, -0.45, 0.06, 0.07], [0.73, -0.24, -0.18, 0.2], [0.85, 0.11, -0.25, 0.21], [0.94, 0.36, -0.1, 0.06]];
/** A smooth way through rows that begin again after the last one. */
function round(rows: number[][], u: number, out: number[]) {
  const n = rows.length, at = (i: number) => rows[((i % n) + n) % n], when = (i: number) => at(i)[0] + floor(i / n);
  u -= floor(u);
  let i = n - 1;
  while (i > 0 && u < rows[i][0]) i--;
  const l = when(i + 1) - when(i), t = (u - when(i)) / l, p = at(i - 1), a = at(i), b = at(i + 1), q = at(i + 2);
  for (let k = 1; k < a.length; k++) { const m = ((b[k] - p[k]) / (when(i + 1) - when(i - 1))) * l, e = ((q[k] - a[k]) / (when(i + 2) - when(i))) * l, d = b[k] - a[k]; out[k] = a[k] + t * (m + t * (3 * d - 2 * m - e + t * (m + e - 2 * d))); }
  return out;
}

export class Afloat {
  private readonly s = new Sketch(); private t = Math.random() * 20;
  private along = 0; private aside = 0; private crawl = 0; private stroke = 0; private kick = 0; private breaths = 0;
  private lean = 0; private leanV = 0; private bank = 0; private bankV = 0; private legs = 0; private legsV = 0; private side = 0; private sideV = 0; private up = 0; private drop = 0;
  private readonly at: V3 = [0, 0, 0]; private readonly pole: V3 = [0, 0, 0]; private readonly bar: V3 = [0, 0, 0]; private readonly row = [0, 0, 0, 0];
  private readonly arm: Reach = { at: this.at }; private readonly foot: Step = { at: [0, 0, 0] };
  /** How far the hands are closed. */
  grip = 0.1;
  /** Called when a hand comes down into the water: 0 is the right one, then where that is in the frame of the figure. */
  onstroke: ((hand: 0 | 1, x: number, z: number) => void) | null = null;

  /** Begin again, from standing in the air or in the water. */
  reset() { this.along = this.aside = this.crawl = this.lean = this.leanV = this.bank = this.bankV = this.legs = this.legsV = this.side = this.sideV = this.up = this.drop = 0; }

  /** A place in the frame of a bone, in the frame of the figure. */
  private from(b: Body, bone: number, x: number, y: number, z: number, o: V3, dir = false) {
    const i = bone * 4, w = b.w, X = w[i], Y = w[i + 1], Z = w[i + 2], W = w[i + 3], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x), p = bone * 3, k = dir ? 0 : 1;
    o[0] = k * b.p[p] + x + W * tx + Y * tz - Z * ty; o[1] = k * b.p[p + 1] + y + W * ty + Z * tx - X * tz; o[2] = k * b.p[p + 2] + z + W * tz + X * ty - Y * tx;
    return o;
  }

  /** In the water: `f` and `r` are metres a second ahead and to the right. Somebody who stays treads water; ahead it becomes a crawl. */
  swim(b: Body, dt: number, f: number, r: number) {
    this.t += dt;
    const e = 1 - exp(-6 * dt);
    this.along += (f - this.along) * e; this.aside += (r - this.aside) * e;
    this.crawl += (soft(0.5, 1.5, this.along) - this.crawl) * (1 - exp(-3.6 * dt));
    const k = this.crawl, t = this.t, s = this.s.rest().p, before = this.stroke, speed = hypot(this.along, this.aside);
    this.stroke += dt * (0.42 + 0.24 * max(0, this.along)) * (0.35 + 0.65 * k); this.kick += dt * (0.85 + 0.25 * speed) * (1 + k * 1.9);
    if (floor(this.stroke) !== floor(before)) this.breaths++;
    const u = this.stroke - floor(this.stroke), roll = 0.62 * cos(TAU * (u - 0.17)) * k, bob = 0.014 * sin(t * 1.9) * (1 - k * 0.5);
    this.s.hip(mix(-0.07, -0.3, k), mix(0.795, 1.17, k) + bob, 0);
    s.lean = mix(0.17 + 0.07 * clamp(this.along, 1), 1.47, k); s.twist = roll + 0.05 * sin(t * 1.1) * (1 - k);
    s.hips[1] = 0.72 * k; s.chest[2] = 0.12 * clamp(this.aside, 1) * (1 - k);
    trunk(b, s);
    // The face stays out of the water, or looks down and turns to the right for air on every second stroke.
    const air = this.breaths % 2 ? soft(0.5, 0.66, u) * (1 - soft(0.82, 0.98, u)) : 0;
    gaze(b, 0.1 * sin(t * 0.6) * (1 - k), mix(0.02, 1.32, k), -1.35 * air * k);
    for (const i of [0, 1] as const) {
      const z = i ? -1 : 1, T = i ? B.thighL : B.thighR, F = this.foot, q = F.at as V3;
      // Legs: each walks a circle of its own like a cyclist who sits upright, or beats up and down behind.
      const a = TAU * this.kick + (i ? PI : 0), c = cos(a), n = sin(a);
      b.solve(T);
      const X = b.p[T * 3], Y = b.p[T * 3 + 1];
      q[0] = mix(0.13 + 0.17 * c - 0.05 * this.along, X - 0.825 + 0.02 * n, k); q[1] = mix(0.24 + 0.115 * n, Y - 0.04 + 0.12 * n, k); q[2] = z * mix(0.17 + 0.06 * n, 0.085, k) + 0.05 * this.aside * (1 - k);
      F.toe = mix(-0.35 + 0.35 * c, -2.5 - 0.22 * c, k); F.yaw = -z * mix(0.35, 0, k); F.swivel = 0.35 * (1 - k); F.floor = null; step(b, i, F);
      // Arms: to and fro in front, palms down, or one after the other round the shoulder.
      const A = this.arm, w = t * 2.9 + (i ? 0.9 : 0), o = round(CRAWL, u + (i ? 0.5 : 0), this.row), S = i ? B.upperL : B.upperR;
      b.q.fill(0, (S - 1) * 4, S * 4); b.q[S * 4 - 1] = 1; b.solve(S - 1);
      const h = this.at;
      this.from(b, B.chest, o[2], 0.17 + o[1], z * (0.19 + o[3]), this.pole);
      h[0] = mix(0.33 + 0.05 * cos(w), this.pole[0], k); h[1] = mix(1.1 + 0.035 * sin(2 * w), this.pole[1], k); h[2] = mix(z * (0.36 + 0.15 * sin(w)), this.pole[2], k);
      // Elbows: down and out, or up and out over the water. Seen from the chest that is not far apart.
      this.from(b, B.chest, mix(-0.65, -1, k), mix(-0.8, 0.12, k), z * mix(0.8, 0.75, k), this.pole, true);
      A.bend = this.pole; A.palm = null; A.tips = null; A.grip = 0; A.bar = null; A.up = 0.05 * k; A.fore = 0;
      if (k < 0.5) { this.bar[0] = 0.1; this.bar[1] = -1; this.bar[2] = z * 0.35 * cos(w); A.palm = this.bar; }
      reach(b, i, A);
      if (k > 0.5 && this.onstroke) { const p = (u + (i ? 0.5 : 0)) % 1, p0 = (before - floor(before) + (i ? 0.5 : 0)) % 1; if (p < p0) this.onstroke(i, h[0] + 0.1, h[2]); }
    }
    this.grip = 0.12;
    return b;
  }

  /** Under a jetpack: speed and change of speed ahead and to the right, up, and how fast it turns to the left. `high` is how far the ground is below. */
  fly(b: Body, dt: number, f: number, r: number, vy: number, af: number, ar: number, turn: number, high = 50) {
    this.t += dt;
    const t = this.t, n = max(1, Math.ceil(dt / 0.02)), h = dt / n, S = this.s.rest(), s = S.p;
    af = clamp(af, 22); ar = clamp(ar, 22);
    this.up += (clamp(vy / 11, 1.3) - this.up) * (1 - exp(-5 * dt)); this.along += (f - this.along) * (1 - exp(-7 * dt));
    // The trunk leans into the way it is pushed. The legs are a pendulum: wind and thrust hold them back, braking throws them forward, a turn outward.
    const v = this.along, lean = 0.07 + 0.62 * soft(0, 30, v) - 0.3 * soft(0, 16, -v) + clamp(af * 0.018, 0.3), bank = clamp(turn * min(1, abs(v) / 9) * -0.2 + ar * 0.014 + r * 0.012, 0.5), g = 9.8 + 7 * max(-0.5, this.up);
    const wind = clamp(v * abs(v) * 0.0011, 0.7) + clamp(af * 0.3, 7) / g, out = clamp((turn * v * 0.55 + r * abs(r) * 0.01 + ar * 0.25) / g, 0.5);
    for (let i = 0; i < n; i++) {
      this.leanV += ((lean - this.lean) * 60 - this.leanV * 14) * h; this.lean += this.leanV * h; this.bankV += ((bank - this.bank) * 60 - this.bankV * 14) * h; this.bank += this.bankV * h;
      this.legsV += ((wind - this.legs) * 26 - this.legsV * 4.6) * h; this.legs += this.legsV * h; this.sideV += ((out - this.side) * 26 - this.sideV * 4.6) * h; this.side += this.sideV * h;
    }
    const land = soft(3.2, 0.7, high) * soft(0.1, -0.35, this.up), sway = 0.035 * sin(t * 1.7) + 0.02 * sin(t * 2.9 + 1), fast = soft(6, 26, abs(v));
    this.drop += (land - this.drop) * (1 - exp(-7 * dt));
    const L = this.lean, back = this.legs * (1 - this.drop) - 0.2 * this.drop;
    S.hip(-0.13 * sin(L) - 0.02 * fast, 0.93 + 0.012 * sin(t * 2.3) - 0.02 * L, -0.12 * this.bank);
    s.lean = L; s.hips[1] = clamp(back * 0.3, 0.2) - 0.06 * L; s.hips[2] = this.bank * 0.7 - this.side * 0.15; s.spine[2] = this.bank * 0.9; s.chest[2] = this.bank; s.twist = clamp(turn * 0.05, 0.2); s.hips[0] = clamp(turn * -0.06, 0.15);
    s.face = clamp(turn * 0.16, 0.5); s.look = -0.42 * soft(2, 26, v) - 0.12 * max(0, this.up) + 0.25 * max(0, -this.up); s.tilt = this.bank * 0.35;
    trunk(b, s);
    for (const i of [0, 1] as const) {
      const z = i ? -1 : 1, T = i ? B.thighL : B.thighR, F = this.foot, q = F.at as V3;
      b.solve(T);
      // One leg trails a little more than the other, its knee a little looser. Before the ground they come forward and bend.
      const a = back + (i ? 0.1 : -0.1) * (1 + 0.4 * fast) + sway * (i ? 1 : -0.8) + L * 0.12, bend = (i ? 0.06 : 0.026) * (1 - 0.35 * fast) + 0.05 * max(0, -this.up) + 0.12 * this.drop + 0.012 * sin(t * 1.3 + i * 2) /* they hang nearly straight, clear of the flames */, l = 0.845 - bend, c = this.side * 0.9 + z * 0.035 + 0.02 * sin(t * 1.1 + i);
      q[0] = b.p[T * 3] - sin(a) * l; q[1] = b.p[T * 3 + 1] - cos(a) * cos(c) * l; q[2] = b.p[T * 3 + 2] + sin(c) * l;
      F.toe = mix(-0.62 - a * 0.9 - 0.12 * max(0, this.up), 0.05, this.drop); F.yaw = -z * 0.1; F.swivel = 0.06; F.floor = null; step(b, i, F);
      // Both hands on the grips of the pack, which move with the chest.
      const A = this.arm, C = i ? B.collarL : B.collarR;
      b.q.fill(0, C * 4, C * 4 + 4); b.q[C * 4 + 3] = 1; b.solve(C);
      this.from(b, B.chest, GRIPS[0], GRIPS[1], z * GRIPS[2], this.at); this.from(b, B.chest, 0.25, 1, 0, this.bar, true); this.from(b, B.chest, -1, -0.5, z * 0.55, this.pole, true);
      A.bar = this.bar; A.bend = this.pole; A.palm = A.tips = null; A.grip = 0.95; A.up = 0.05 + 0.03 * max(0, this.up); A.fore = 0; reach(b, i, A);
    }
    this.grip = 0.95;
    return b;
  }
}
/** Where the grips of the jetpack are, in the frame of the chest: ahead, up, to the side. See `jetpack` in game/models.ts, which hangs 5 cm higher and 2 cm farther back. */
export const GRIPS: V3 = [0.235, -0.2, 0.262];
