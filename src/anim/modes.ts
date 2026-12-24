import type { V3 } from './rig';
import { ANKLE, HIP, type Pose } from './solve';

/** What people do when they are not walking: poses that move with the time, made by hand. The gestures of the player use the same ones. */

const { sin, cos, min, max, abs, floor, PI } = Math, TAU = PI * 2;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Slow drifting between -1 and 1 that never repeats soon. */
export const drift = (t: number, seed: number) => (sin(t * 0.61 + seed * 11.3) + sin(t * 0.37 + seed * 23.9) + 0.6 * sin(t * 1.03 + seed * 5.1)) / 2.6;
/** From one side to the other and staying there for a while: -1 to 1. */
export const sides = (t: number, every: number, seed: number) => { const v = sin((t / every + seed) * TAU) * 3.2; return clamp(v * 0.75 + 0.25 * clamp(v, -1, 1), -1, 1); };

/** A pose that is filled again and again without making anything new. */
export class Sketch {
  private readonly keep = Array.from({ length: 8 }, (): V3 => [0, 0, 0]);
  readonly p = { hip: [0, HIP, 0], lean: 0, twist: 0, look: 0, face: 0, tilt: 0, hands: [[0, 0, 0], [0, 0, 0]], feet: [[0, 0, 0], [0, 0, 0]], toe: [0, 0], hips: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], shrug: [[0, 0], [0, 0]], elbow: [0, 0], knee: [0, 0], out: [0, 0], edge: [0, 0], bend: [null, null], bar: [null, null], palm: [null, null], tips: [null, null], grip: [0.27, 0.27], point: [0, 0], thumb: [0, 0], hold: [1, 1], seat: false } as unknown as Required<Pose>;
  constructor() { this.rest(); }

  /** Somebody who stands and lets the arms hang. */
  rest() {
    const p = this.p;
    p.lean = 0.02; p.twist = p.look = p.face = p.tilt = 0; p.seat = false;
    set(p.hip, 0, HIP, 0); set(p.hands[0], 0.05, 0.865, 0.265); set(p.hands[1], 0.05, 0.865, -0.265); set(p.feet[0], 0.01, ANKLE, 0.105); set(p.feet[1], -0.015, ANKLE, -0.105);
    set(p.hips, 0, 0, 0); set(p.spine, 0, 0, 0); set(p.chest, 0, 0, 0);
    for (const a of [p.toe, p.elbow, p.knee, p.out, p.edge, p.point, p.thumb, p.shrug[0], p.shrug[1]]) a[0] = a[1] = 0;
    p.grip[0] = p.grip[1] = 0.27; p.hold[0] = p.hold[1] = 1;
    for (const i of [0, 1] as const) p.bend[i] = p.bar[i] = p.palm[i] = p.tips[i] = null;
    return this;
  }
  hip(x: number, y: number, z = 0) { set(this.p.hip, x, y, z); return this; }
  hand(i: 0 | 1, x: number, y: number, z: number) { set(this.p.hands[i], x, y, z); return this; }
  /** Both hands, mirrored. */
  hands(x: number, y: number, z: number) { return this.hand(0, x, y, z).hand(1, x, y, -z); }
  foot(i: 0 | 1, x: number, y: number, z: number, toe = 0, out = 0) { set(this.p.feet[i], x, y, z); this.p.toe[i] = toe; this.p.out[i] = out; return this; }
  bend(i: 0 | 1, x: number, y: number, z: number) { this.p.bend[i] = set(this.keep[i], x, y, z); return this; }
  palm(i: 0 | 1, x: number, y: number, z: number) { this.p.palm[i] = set(this.keep[2 + i], x, y, z); return this; }
  tips(i: 0 | 1, x: number, y: number, z: number) { this.p.tips[i] = set(this.keep[4 + i], x, y, z); return this; }
  bar(i: 0 | 1, x: number, y: number, z: number) { this.p.bar[i] = set(this.keep[6 + i], x, y, z); return this; }
}
function set(a: V3, x: number, y: number, z: number) { a[0] = x; a[1] = y; a[2] = z; return a; }

/** Rows of numbers with the time first. Gives a smooth way through them, which stops where two rows are the same. */
export function keyed(rows: number[][], t: number, out: number[]) {
  let i = 0;
  while (i < rows.length - 2 && t > rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], l = b[0] - a[0], u = clamp((t - a[0]) / l), p = rows[i - 1], q = rows[i + 2];
  for (let k = 1; k < a.length; k++) { const m = p ? ((b[k] - p[k]) / (b[0] - p[0])) * l : 0, n = q ? ((q[k] - a[k]) / (q[0] - a[0])) * l : 0, d = b[k] - a[k]; out[k] = a[k] + u * (m + u * (3 * d - 2 * m - n + u * (m + n - 2 * d))); }
  return out;
}

/** Fills the sketch for somebody at `t` seconds. `ph` from 0 to 1 is different for everybody, `v` a speed or the progress from 0 to 1. */
export type Doing = (s: Sketch, t: number, ph: number, v: number) => void;
const kind = (ph: number, n: number, salt = 0) => floor((((ph * 7.31 + salt * 0.377) % 1) + 1) % 1 * n);

/** Weight on one leg, and on the other after a while. */
function ease_(s: Sketch, t: number, ph: number, deep = 1) {
  const w = sides(t, 17 + 9 * ph, ph) * deep, p = s.p, r = max(0, w), l = max(0, -w), side = kind(ph, 2, 5) ? 1 : -1;
  p.hip[2] += 0.036 * w; p.hip[1] -= 0.004 + 0.006 * (1 - abs(w)); p.hips[2] = -0.075 * w; p.spine[2] = 0.028 * w; p.chest[2] = 0.045 * w; p.hips[0] = 0.07 * w;
  // The free leg stands a little ahead and outward, its knee loose.
  s.foot(0, 0.01 + 0.055 * l, ANKLE, 0.1 + 0.035 * l, 0, 0.06 + 0.2 * l); s.foot(1, -0.015 + 0.055 * r, ANKLE, -0.1 - 0.035 * r, 0, 0.06 + 0.2 * r);
  p.knee[0] = 0.12 * l; p.knee[1] = 0.12 * r;
  p.lean = 0.018 + 0.012 * drift(t * 0.5, ph + 0.3); p.twist = 0.05 * side * drift(t * 0.3, ph) - 0.03 * w;
  p.face = 0.34 * drift(t * 0.55, ph + 0.7); p.look = 0.06 + 0.1 * drift(t * 0.43, ph + 0.2); p.tilt = 0.05 * drift(t * 0.31, ph + 0.5);
}

const stand: Doing = (s, t, ph) => {
  ease_(s, t, ph);
  const p = s.p, z = p.hip[2], b = 0.008 * sin(t * 1.7 + ph * 9);
  switch (kind(ph, 6)) {
    case 0: case 1: s.hand(0, 0.04 + b, 0.862, 0.262 + z).hand(1, 0.055 - b, 0.862, -0.262 + z); break;
    case 2: s.hand(0, 0.075, 0.935, 0.205 + z).hand(1, 0.075, 0.935, -0.205 + z).tips(0, 0.35, -1, -0.25).tips(1, 0.35, -1, 0.25); s.bend(0, -0.8, 0, 0.75).bend(1, -0.8, 0, -0.75); p.grip[0] = p.grip[1] = 0.1; break; // in the pockets
    case 3: s.hand(0, 0.015, 0.995, 0.225 + z).bend(0, -0.35, 0, 1).tips(0, 0.75, -0.45, -0.5).palm(0, 0, 0, -1); p.grip[0] = 0.12; s.hand(1, 0.05, 0.862, -0.262 + z); break; // one on the hip
    case 4: s.hand(0, 0.2, 0.945, 0.035 + z).hand(1, 0.185, 0.93, -0.035 + z).tips(0, 0.15, -0.55, -0.8).tips(1, 0.2, -0.6, 0.8).palm(0, -1, 0, 0).palm(1, -1, 0, 0); p.grip[0] = p.grip[1] = 0.3; break; // folded in front
    default: s.hand(0, -0.165, 0.94, 0.05 + z).hand(1, -0.18, 0.92, -0.05 + z).bend(0, -0.9, 0, 0.7).bend(1, -0.9, 0, -0.7).tips(0, -0.1, -0.5, -0.85).tips(1, -0.1, -0.5, 0.85); // behind the back
  }
};

const sit: Doing = (s, t, ph) => {
  const p = s.p, k = kind(ph, 5), a = drift(t * 0.4, ph), b = drift(t * 0.29, ph + 0.4), w = sides(t, 31, ph);
  p.seat = true;
  s.hip(-0.02, 0.45, 0.012 * w);
  p.lean = -0.07 + 0.03 * a; p.twist = 0.04 * b; p.face = 0.24 * drift(t * 0.5, ph + 0.7); p.look = 0.05 + 0.09 * b; p.hips[1] = -0.05; p.spine[1] = 0.05;
  s.foot(0, 0.4 + 0.05 * max(0, w), ANKLE, 0.13, 0, 0.1).foot(1, 0.41 + 0.05 * max(0, -w), ANKLE, -0.13, 0, 0.1);
  if (k === 1) { // elbows on the knees
    p.lean = 0.42 + 0.03 * a; p.hips[1] = 0.1; p.look = -0.25 + 0.05 * b; s.hand(0, 0.43, 0.66, 0.045).hand(1, 0.41, 0.655, -0.05).bend(0, -0.2, -1, 0.5).bend(1, -0.2, -1, -0.5).tips(0, 0.75, -0.35, -0.6).tips(1, 0.75, -0.45, 0.6); p.grip[0] = p.grip[1] = 0.45;
  } else if (k === 2) cross(s, 0.42, 0.02);
  else if (k === 3) { s.foot(0, 0.5, 0.17, -0.1, 0.25, -0.1); p.knee[0] = -0.35; s.foot(1, 0.36, ANKLE, -0.1); s.hand(0, 0.29, 0.62, 0.06).hand(1, 0.25, 0.63, -0.02).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 0.8, 0, -0.6).tips(1, 0.6, 0, 0.8); } // one leg over the other
  else { s.hand(0, 0.27 + 0.01 * a, 0.575, 0.135).hand(1, 0.28 + 0.01 * b, 0.575, -0.13).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, -0.05, -0.25).tips(1, 1, -0.05, 0.25); p.grip[0] = p.grip[1] = 0.2; } // on the thighs
};
/** Arms crossed in front of a chest whose shoulders are `y` above the seat of the trunk; `x` leans out. */
function cross(s: Sketch, y: number, x: number) {
  const p = s.p, h = p.hip[1] + y - 0.24;
  s.hand(0, 0.185 + x + p.hip[0], h + 0.03, -0.075 + p.hip[2]).hand(1, 0.16 + x + p.hip[0], h - 0.005, 0.085 + p.hip[2]).bend(0, 0.15, -1, 0.62).bend(1, 0.15, -1, -0.62);
  s.tips(0, -0.25, 0.28, -1).tips(1, -0.35, -0.12, 1).palm(0, -1, -0.1, 0.2).palm(1, -1, 0.1, -0.2); p.grip[0] = 0.15; p.grip[1] = 0.3; p.shrug[0][1] = p.shrug[1][1] = 0.16;
}

const cheer: Doing = (s, t, ph) => {
  const p = s.p, k = kind(ph, 3), f = 1.35 + 0.25 * ph, c = ((t * f + ph) % 1 + 1) % 1, up = k === 2 ? 0 : max(0, sin(c * TAU)) * 0.13, dip = k === 2 ? 0.02 + 0.02 * sin(c * TAU * 2) : 0.075 * max(0, -sin(c * TAU)), a = sin(t * 7.3 + ph * 5), b = sin(t * 6.1 + ph * 9);
  s.hip(0, HIP - dip + up, 0.01 * a); p.lean = -0.05 + dip * 0.9; p.look = -0.32; p.face = 0.15 * drift(t, ph); p.twist = 0.08 * b;
  s.foot(0, 0.02, ANKLE + up * 0.92, 0.15, -0.75 * ease(0, 0.06, up)).foot(1, -0.03, ANKLE + up * 0.92, -0.15, -0.75 * ease(0, 0.06, up));
  const y = up + p.hip[1] - HIP - up;
  if (k === 1) { s.hand(0, 0.12 + 0.03 * a, 1.72 + 0.09 * a + up + y, 0.25).hand(1, 0.16, 1.2 + 0.03 * b + up + y, -0.27).bend(0, 0.1, -0.3, 1); p.grip[0] = 1; p.grip[1] = 1; } // a fist
  else { s.hand(0, 0.03 + 0.04 * a, 1.77 + 0.03 * b + up + y, 0.33 + 0.04 * a).hand(1, 0.03 + 0.04 * b, 1.77 + 0.03 * a + up + y, -0.33 - 0.04 * b).bend(0, 0.15, -0.3, 1).bend(1, 0.15, -0.3, -1).palm(0, 1, 0, -0.3).palm(1, 1, 0, 0.3); p.grip[0] = p.grip[1] = k ? 0.15 : 0.9; }
};

const wave: Doing = (s, t, ph) => {
  ease_(s, t, ph, 0.5);
  const p = s.p, w = sin(t * 7.6), big = 0.8 + 0.4 * ((ph * 5) % 1);
  s.hand(0, 0.13, 1.6 + 0.012 * cos(t * 15.2), 0.4 + 0.075 * w * big).bend(0, 0.05, -1, 0.75).palm(0, 1, 0.05, 0.05 * w).tips(0, 0, 1, 0.12 + 0.42 * w * big); p.grip[0] = 0.06;
  p.lean = -0.01; p.tilt = 0.05; p.face *= 0.25; p.look = 0; p.shrug[0][0] = 0.06; p.chest[2] += 0.03 * w; s.hand(1, 0.05, 0.865, -0.265 + p.hip[2]);
};

const clap: Doing = (s, t, ph) => {
  const p = s.p, f = 2.7 + 0.7 * ph, c = abs(cos(t * f * PI + ph * 3)), o = 0.03 + 0.085 * c, y = kind(ph, 2) ? 1.2 : 1.12;
  ease_(s, t, ph, 0.6);
  s.hand(0, 0.27, y + 0.012 + 0.02 * c, o).hand(1, 0.27, y - 0.01, -0.028 - 0.03 * c).bend(0, -0.25, -1, 0.85).bend(1, -0.25, -1, -0.85).palm(0, -0.1, -0.1, -1).palm(1, 0.1, 0.35, 1).tips(0, 0.62, 0.8, -0.1).tips(1, 0.75, 0.65, 0.25);
  p.grip[0] = p.grip[1] = 0.12; p.look = 0.03; p.lean = 0.05 + 0.012 * c; p.face *= 0.5;
};

const point: Doing = (s, t, ph) => {
  ease_(s, t, ph, 0.7);
  const p = s.p, a = drift(t * 1.4, ph);
  s.hand(0, 0.5, 1.42 + 0.015 * a, 0.13 + 0.02 * a).bend(0, -0.1, -1, 0.5).palm(0, -0.1, -0.6, -1).tips(0, 1, 0.12, -0.06); p.point[0] = 1; p.grip[0] = 0.95;
  p.twist = 0.12; p.lean = 0.05; p.face = 0.06 * a; p.look = -0.04; p.shrug[0][1] = 0.12;
  s.hand(1, 0.015, 0.995, -0.235 + p.hip[2]).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1);
};

const shout: Doing = (s, t, ph) => {
  ease_(s, t, ph, 0.4);
  const p = s.p, a = sin(t * 3 + ph * 4);
  p.lean = 0.1 + 0.05 * a; p.look = -0.12 - 0.05 * a; p.face *= 0.3;
  s.hand(0, 0.215 + 0.03 * a, 1.47, 0.085).hand(1, 0.215 + 0.03 * a, 1.47, -0.085).bend(0, 0.1, -1, 0.7).bend(1, 0.1, -1, -0.7).tips(0, -0.35, 1, -0.25).tips(1, -0.35, 1, 0.25).palm(0, -0.3, 0, -1).palm(1, -0.3, 0, 1); p.grip[0] = p.grip[1] = 0.35;
};

const work: Doing = (s, t, ph) => {
  const p = s.p, a = t * 2.3 + ph * 6, busy = 0.5 + 0.5 * sides(t, 9, ph), r = 0.055 + 0.03 * busy;
  ease_(s, t, ph, 0.7);
  s.hand(0, 0.39 + r * cos(a), 1.055 + 0.008 * sin(a * 2), 0.09 + 0.09 * sin(a) * busy).hand(1, 0.36 + 0.02 * sin(a * 0.5), 1.05, -0.17 + 0.02 * cos(a * 0.7)).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, -0.1, -0.35).tips(1, 1, -0.1, 0.4);
  p.lean = 0.15 + 0.02 * sin(a); p.look = 0.62 - 0.2 * busy + 0.1 * drift(t * 0.7, ph); p.face = 0.12 * sin(a * 0.5); p.twist = 0.05 * sin(a) * busy; p.grip[0] = p.grip[1] = 0.45;
};

const carry: Doing = (s, t, ph) => {
  ease_(s, t, ph, 0.7);
  const p = s.p, z = p.hip[2];
  s.hand(0, 0.33, 1.05, 0.215 + z).hand(1, 0.33, 1.05, -0.215 + z).palm(0, 0, 0.8, -0.7).palm(1, 0, 0.8, 0.7).tips(0, 1, 0, -0.25).tips(1, 1, 0, 0.25); p.grip[0] = p.grip[1] = 0.35; p.lean = -0.03; p.look = 0.1 + 0.05 * drift(t, ph);
};

const phone: Doing = (s, t, ph) => {
  ease_(s, t, ph);
  const p = s.p, z = p.hip[2], both = kind(ph, 2), tap = 0.004 * sin(t * 9) * max(0, sides(t, 5, ph));
  s.hand(0, 0.255, 1.13 + tap, 0.075 + z).bend(0, -0.35, -1, 0.35).palm(0, -0.85, 0.55, -0.1).tips(0, 0.45, 0.8, -0.32); p.grip[0] = 0.55;
  if (both) { s.hand(1, 0.25, 1.125 - tap, -0.055 + z).bend(1, -0.35, -1, -0.35).palm(1, -0.8, 0.5, 0.35).tips(1, 0.5, 0.8, 0.35); p.grip[1] = 0.5; } else { s.hand(1, 0.075, 0.935, -0.205 + z).tips(1, 0.35, -1, 0.25).bend(1, -0.8, 0, -0.75); p.grip[1] = 0.1; }
  p.look = 0.72 + 0.05 * drift(t, ph) - 0.5 * ease(0.93, 1, sin(t * 0.33 + ph * 20)); p.face = 0.06; p.lean = 0.05;
};

/** The throw of a pitcher, from the first move to where it ends, two feet farther ahead. The ball leaves the hand at 0.68. */
const PITCH = [
  // time, hips x y z, lean, twist, hips turn, right hand, left hand, right foot, left foot, toes, foot turn r l, head
  [0.0, 0, 0.9, 0, 0.03, 0, 0, 0.2, 1.17, 0.045, 0.22, 1.17, -0.04, 0, 0.075, 0.1, 0.02, 0.075, -0.1, 0, 0, 0, 0, 0],
  [0.15, -0.03, 0.9, 0.03, 0.0, -0.65, -0.4, 0.16, 1.25, 0.12, 0.2, 1.25, 0.04, 0, 0.075, 0.08, 0.03, 0.14, -0.06, 0, -0.3, 0.8, -0.2, 0.05],
  [0.33, -0.06, 0.9, 0.035, -0.08, -1.45, -0.7, -0.03, 1.2, 0.24, 0.05, 1.21, 0.23, 0, 0.075, 0.06, 0.15, 0.56, 0.2, 0, -0.25, 1.35, -1.2, 0.1],
  [0.49, 0.16, 0.83, 0.03, 0.02, -1.4, -0.45, -0.38, 1.02, 0.13, 0.55, 1.22, 0.03, -0.01, 0.08, 0.06, 0.62, 0.2, 0.0, -0.05, 0.1, 1.35, -0.5, 0.05],
  [0.6, 0.42, 0.75, 0.0, 0.08, -0.95, 0.25, 0.02, 1.4, 0.36, 0.78, 1.12, -0.2, 0.0, 0.12, 0.07, 0.93, 0.075, -0.05, -0.55, 0, 0.9, -0.05, 0],
  [0.68, 0.57, 0.73, -0.02, 0.45, 0.35, 0.3, 1.08, 1.47, 0.18, 0.78, 0.98, -0.2, 0.08, 0.19, 0.09, 0.93, 0.075, -0.05, -1.0, 0, 0.5, -0.05, 0],
  [0.79, 0.68, 0.73, -0.05, 0.95, 1.0, 0.25, 1.17, 0.62, -0.17, 0.62, 0.98, -0.42, 0.12, 0.45, 0.14, 0.93, 0.075, -0.05, -1.3, 0, 0.3, -0.05, 0],
  [1.0, 0.72, 0.83, 0.0, 0.42, 0.2, 0, 1.02, 0.86, 0.15, 1.0, 0.9, -0.12, 0.8, 0.075, 0.2, 0.92, 0.075, -0.15, 0, 0, 0.2, 0.2, 0],
];
/** How far ahead of its beginning a pitch ends. */
export const STRIDE = 0.78;
const K: number[] = [];
const pitch: Doing = (s, _t, _ph, v) => {
  const p = s.p, k = keyed(PITCH, clamp(v), K);
  s.hip(k[1], k[2], k[3]); p.lean = k[4]; p.twist = k[5]; p.hips[0] = k[6];
  s.hand(0, k[7], k[8], k[9]).hand(1, k[10], k[11], k[12]).foot(0, k[13], k[14], k[15], k[19], k[21]).foot(1, k[16], k[17], k[18], k[20], k[22]);
  p.look = k[23] - 0.3 * p.lean; p.grip[0] = v < 0.68 ? 0.7 : 0.25; p.grip[1] = 0.6;
  const c = ease(0.52, 0.62, v) * (1 - ease(0.68, 0.74, v)); // the elbow leads, the hand lies back
  if (c > 0.02) s.bend(0, mix(-0.5, 0.7, c), -0.35, 1);
};

const bat: Doing = (s, _t, ph, v) => {
  const p = s.p, c = clamp(v), k = ease(0.1, 0.75, c);
  s.hip(0, 0.84, 0.03 - 0.1 * k); p.twist = mix(-0.55, 1.35, k) + 0; p.lean = 0.16; p.face = mix(1.25, 1.1, k); p.hips[0] = 0.5 * k; void ph;
  s.foot(0, 0, ANKLE + 0.05 * k, 0.24, -0.7 * k, 0.1 - 0.6 * k).foot(1, 0.02, ANKLE, -0.26 - 0.08 * k, 0, 0.35 * k);
  const a = mix(0.9, -2.1, k); s.hand(0, 0.3 * cos(a) + 0.12, mix(1.33, 1.2, sin(k * PI)), 0.3 * sin(a)).hand(1, 0.3 * cos(a + 0.12) + 0.13, mix(1.26, 1.18, sin(k * PI)), 0.3 * sin(a + 0.12)); p.grip[0] = p.grip[1] = 0.95;
};

const lean: Doing = (s, t, ph) => {
  ease_(s, t, ph);
  s.p.lean = -0.035 + 0.01 * drift(t, ph);
  cross(s, 0.445, 0.01 + 0.004 * sin(t * 1.7));
};

const dance: Doing = (s, t, ph) => {
  const p = s.p, k = kind(ph, 3), b = t * (1.72 + 0.12 * k) * PI + ph * 0.4, x = sin(b), y = sin(b * 2), d = abs(cos(b)), z = 0.055 * x;
  s.hip(0.015 * y, HIP - 0.045 - 0.035 * d, z); p.hips[2] = -0.13 * x; p.hips[0] = 0.12 * sin(b + 0.6); p.spine[2] = 0.05 * x; p.chest[2] = 0.09 * x; p.lean = 0.05 + 0.03 * d; p.twist = 0.16 * sin(b - 0.5); p.look = 0.06 * d; p.tilt = 0.08 * sin(b - 0.3); p.face = 0.2 * drift(t, ph);
  s.foot(0, 0.03, ANKLE + 0.05 * max(0, -x), 0.15, -0.45 * max(0, -x), 0.15).foot(1, -0.03, ANKLE + 0.05 * max(0, x), -0.15, -0.45 * max(0, x), 0.15);
  if (k === 0) s.hand(0, 0.25 + 0.06 * y, 1.17 + 0.09 * x, 0.27).hand(1, 0.25 - 0.06 * y, 1.17 - 0.09 * x, -0.27); // rolling fists
  else if (k === 1) s.hand(0, 0.12 + 0.05 * y, 1.62 + 0.08 * d, 0.3 + 0.08 * x).hand(1, 0.12 - 0.05 * y, 1.62 + 0.08 * d, -0.3 + 0.08 * x).palm(0, 1, 0, -0.4).palm(1, 1, 0, 0.4); // hands up
  else s.hand(0, 0.2 + 0.14 * x, 1.08 + 0.06 * d, 0.24).hand(1, 0.2 - 0.14 * x, 1.08 + 0.06 * d, -0.24).bend(0, -0.8, -0.8, 0.8).bend(1, -0.8, -0.8, -0.8);
  p.grip[0] = p.grip[1] = k === 1 ? 0.2 : 0.7; p.shrug[0][0] = 0.06 * x; p.shrug[1][0] = -0.06 * x;
};

const crouch: Doing = (s, t, ph) => {
  const p = s.p, a = drift(t * 0.6, ph);
  s.hip(-0.13, 0.42, 0.015 * a); p.lean = 0.5; p.look = -0.32 + 0.05 * a; p.hips[1] = 0.05;
  s.foot(0, 0.0, ANKLE + 0.045, 0.19, -0.42, 0.4).foot(1, 0.02, ANKLE + 0.045, -0.19, -0.42, 0.4); p.knee[0] = p.knee[1] = 0.25;
  s.hand(0, 0.33, 0.55, 0.17).hand(1, 0.38, 0.6 + 0.02 * a, -0.1).tips(0, 0.6, -0.5, -0.5).tips(1, 0.6, -0.4, 0.5);
};

/** Underhand: the arm goes back, comes through low and lets go; a step with the other foot goes with it. */
const toss: Doing = (s, _t, _ph, v) => {
  const p = s.p, c = clamp(v), k = ease(0, 0.48, c), r = ease(0.5, 0.7, c), e = ease(0.82, 1, c), a = mix(mix(mix(0.4, -0.95, k), 1.4, r), 0.2, e), go = r * (1 - e), dip = 0.05 * k * (1 - e);
  s.hip(-0.03 * k * (1 - r) + 0.11 * go, HIP - dip - 0.03 * go, -0.015 * go); p.lean = 0.05 + 0.16 * k * (1 - e) + 0.08 * go; p.twist = -0.3 * k * (1 - r) + 0.22 * go; p.look = -0.1; p.shrug[0][1] = 0.12 * go;
  s.foot(0, -0.02 - 0.06 * go, ANKLE + 0.055 * go, 0.11, -0.55 * go, 0.1).foot(1, 0.02 + 0.34 * go, ANKLE + 0.3 * go * (1 - go), -0.1, 0, 0.05);
  const x = p.hip[0] + 0.4 * sin(p.lean), y = p.hip[1] + 0.445; // the shoulder
  s.hand(0, x + 0.5 * sin(a), y - 0.5 * cos(a), 0.21).hand(1, 0.12 + 0.1 * go - 0.1 * k * (1 - r), 0.93, -0.27 - 0.05 * go); p.grip[0] = c < 0.6 ? 0.55 : 0.12; s.palm(0, sin(a + 1.2), -cos(a + 1.2) * 1 + 0.2, -0.35);
};

// ----------------------------------------------------- gestures of the player --
const inout = (t: number, up: number, end: number, down: number) => ease(0, up, t) * (1 - ease(end, end + down, t));

/** Shoulders up, palms up, head to one side. */
export const shrug: Doing = (s, t) => {
  const p = s.p, k = inout(t, 0.3, 1.5, 0.45), q = k * (1 + 0.18 * sin(clamp((t - 0.35) / 0.5) * PI));
  p.shrug[0][0] = p.shrug[1][0] = 0.42 * q; p.shrug[0][1] = p.shrug[1][1] = 0.1 * k; p.tilt = 0.17 * k; p.face = -0.08 * k; p.look = 0.1 - 0.16 * k; p.lean = 0.02 - 0.05 * k; p.hip[1] -= 0.006 * k; p.knee[0] = 0.06 * k;
  for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, mix(0.05, 0.2, k), mix(0.865, 1.07 + 0.03 * q, k), z * mix(0.265, 0.43, k)).palm(i, mix(-0.3, -0.1, k), k * 1.3, z * mix(-0.8, 0.12, k)).tips(i, mix(0.1, 0.62, k), mix(-1, 0.05, k), z * mix(0, 0.75, k)).bend(i, -0.55, -1, z * 0.12); }
  p.grip[0] = p.grip[1] = 0.27 - 0.17 * k;
};

/** Both arms, and then everything at once. */
export const flex: Doing = (s, t) => {
  const p = s.p, a = inout(t, 0.4, 1.55, 0.35), b = ease(1.6, 2.0, t) * (1 - ease(3.0, 3.4, t)), q = 0.02 * sin(t * 9), k = max(a, b);
  p.lean = -0.07 * a + 0.24 * b; p.twist = 0.3 * a - 0.12 * b; p.hips[0] = -0.12 * a; p.chest[1] = -0.1 * a + 0.08 * b; p.face = -0.2 * a; p.look = -0.12 * a + 0.1 * b; p.hip[1] -= 0.045 * b + 0.01 * a; p.shrug[0][0] = p.shrug[1][0] = 0.12 * b; p.shrug[0][1] = p.shrug[1][1] = 0.22 * b;
  s.foot(0, 0.03 + 0.12 * b, ANKLE, 0.15, 0, 0.12).foot(1, -0.05, ANKLE, -0.17, 0, 0.12);
  for (const i of [0, 1] as const) {
    const z = i ? -1 : 1;
    s.hand(i, 0.05 + 0.02 * a + 0.24 * b, 0.865 + (0.77 + q) * a + (0.24 + q) * b, z * (0.265 + 0.1 * a - 0.15 * b)).bend(i, -0.55 * (1 - k) + 0.05 * a - 0.1 * b, -0.6 * (1 - k) - 0.12 * a, z * (0.2 + 0.9 * k));
    if (a > 0.3) s.tips(i, 0, 0.35, -z).palm(i, -0.35, -0.5, -z * 0.2); else if (b > 0.3) s.palm(i, -0.6, 0, -z).tips(i, 0.6, -0.4, -z * 0.8);
  }
  p.grip[0] = p.grip[1] = 0.27 + 0.73 * k;
};

/** Arms like a W, up to a V and back. */
export const double_u: Doing = (s, t) => {
  const p = s.p, k = inout(t, 0.35, 3.1, 0.5), v = 0.5 - 0.5 * cos(clamp((t - 0.5) / 2.6) * PI * 6), b = abs(sin(t * 3.6));
  p.lean = -0.06 * k; p.look = 0.05 - 0.3 * k; p.hip[1] += 0.008 * k - 0.03 * k * (1 - v); s.foot(0, 0.02, ANKLE + 0.045 * v * k, 0.14, -0.4 * v * k).foot(1, -0.02, ANKLE + 0.045 * v * k, -0.14, -0.4 * v * k); p.hip[1] += 0.04 * v * k; p.tilt = 0.05 * (b - 0.5) * k;
  for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.05 - 0.01 * k, mix(0.865, mix(1.44, 1.78, v), k), z * mix(0.265, mix(0.52, 0.5, v), k)).bend(i, -0.3, -1, z * 0.35).palm(i, 1, 0, -z * 0.15).tips(i, 0, 1, z * 0.35); }
  p.grip[0] = p.grip[1] = 0.27 - 0.2 * k;
};

/** Down on all fours, and what one says there. */
export const goat: Doing = (s, t) => {
  const p = s.p, k = ease(0, 0.6, t), b = max(0, sin(t * 2.6)) * k, w = sin(t * 1.3) * k, tap = max(0, sin(t * 5.2)) * (sin(t * 0.8) > 0.2 ? k : 0);
  s.hip(-0.32 * k, mix(HIP, 0.56, k), 0.02 * w); p.lean = 1.45 * k; p.hips[1] = 0.35 * k; p.spine[1] = 0.05 * k; p.look = 0.06 - 1.28 * k + 0.75 * (1 - b) * k * 0.6; p.face = 0.35 * w; p.hips[0] = 0.08 * w;
  s.foot(0, -0.2 * k, ANKLE + 0.02 * k, 0.12, -0.2 * k).foot(1, -0.34 * k, ANKLE + 0.02 * k, -0.12, -0.2 * k);
  s.hand(0, mix(0.05, 0.2, k), mix(0.865, 0.07, k) + 0.08 * tap, 0.17).hand(1, mix(0.05, 0.15, k), mix(0.865, 0.07, k), -0.17).bend(0, mix(-1, 0.2, k), mix(-0.5, 0.2, k), 0.8).bend(1, mix(-1, 0.2, k), mix(-0.5, 0.2, k), -0.8);
  if (k > 0.5) { s.tips(0, 1, -0.45 - 0.7 * tap, 0.1).tips(1, 1, -0.45, -0.1); p.grip[0] = p.grip[1] = 0.12; }
};

/** Sitting down on the ground: a hand goes back first. */
const DOWN = [
  // time, hips x y z, lean, right hand, left hand, right foot, left foot, toes r l, look
  [0.0, 0, 0.9, 0, 0.02, 0.05, 0.865, 0.265, 0.05, 0.865, -0.265, 0.01, 0.075, 0.105, -0.015, 0.075, -0.105, 0, 0, 0.1],
  [0.3, -0.1, 0.7, 0.01, 0.5, 0.12, 0.62, 0.3, 0.3, 0.66, -0.24, 0.02, 0.075, 0.115, 0.03, 0.075, -0.115, 0, 0, 0.3],
  [0.62, -0.24, 0.35, 0.03, 0.34, -0.36, 0.16, 0.3, 0.32, 0.48, -0.2, 0.06, 0.1, 0.13, 0.1, 0.09, -0.13, -0.3, -0.2, 0.2],
  [0.86, -0.26, 0.135, 0.01, -0.02, -0.44, 0.07, 0.25, 0.16, 0.42, -0.2, 0.22, 0.09, 0.13, 0.3, 0.08, -0.14, 0.1, 0.2, 0.1],
  [1.25, -0.24, 0.125, 0, -0.2, -0.53, 0.07, 0.2, 0.17, 0.5, -0.11, 0.42, 0.075, 0.16, 0.2, 0.075, -0.13, 0.25, 0, 0.0],
];
const KD: number[] = [];
export const sitDown: Doing = (s, t, ph) => {
  const k = keyed(DOWN, min(t, 1.25), KD), p = s.p, still = ease(1, 1.6, t), a = drift(t * 0.5, ph) * still;
  s.hip(k[1], k[2], k[3]); p.lean = k[4] + 0.03 * a; p.look = k[19] + 0.06 * drift(t * 0.4, 0.4) * still; p.face = 0.3 * a; p.chest[1] = 0.1 * still;
  s.hand(0, k[5], k[6], k[7]).hand(1, k[8], k[9], k[10]).foot(0, k[11], k[12], k[13], k[17], 0.12 * still).foot(1, k[14], k[15], k[16], k[18], 0.05);
  if (t > 0.5) { s.palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6).bend(0, -1, 0.1, 0.55); p.grip[0] = 0.08; }
};

/** V1's way of walking, in the frame of the new body. `v` in metres per second, `ph` the place in the stride. */
export function amble(s: Sketch, ph: number, v: number) {
  const p = s.p, run = clamp((v - 2.2) / 1.6), stride = 0.62 + v * 0.19, plant = 0.62 - 0.27 * run, foot = (i: 0 | 1, f: number) => {
    const u = ((f % 1) + 1) % 1, h = stride * plant;
    if (u < plant) { const k = u / plant; s.foot(i, h * (0.5 - k), ANKLE + ease(0.62, 1, k) * 0.07, i ? -0.07 : 0.07, 0.22 * (1 - ease(0, 0.16, k)) - 0.75 * ease(0.6, 1, k)); return; }
    const w = (u - plant) / (1 - plant), e = w * w * (3 - 2 * w);
    s.foot(i, h * (e - 0.5), ANKLE + sin(w * PI) * (0.075 + 0.2 * run) + 0.07 * (1 - w), i ? -0.07 : 0.07, mix(-0.75, 0.22, e));
  };
  foot(0, ph); foot(1, ph + 0.5);
  const a = sin(ph * TAU + 0.9), amp = 0.17 + 0.14 * run;
  s.hip(0, HIP - 0.012 - 0.04 * run + abs(cos(ph * TAU)) * (0.018 + 0.05 * run), 0.02 * sin(ph * TAU + PI * 0.5)); p.lean = 0.035 + 0.16 * run; p.twist = a * (0.1 + 0.08 * run); p.hips[0] = -a * 0.17;
  for (const i of [0, 1] as const) { const q = i ? a : -a, z = i ? -1 : 1; if (run > 0.3) s.hand(i, 0.12 + q * amp, 1.12 + q * 0.12, z * 0.24); else s.hand(i, 0.04 + q * amp, 0.88 + abs(q) * 0.03, z * 0.25); }
}

/** By the names of People's modes. Walking is not among them. */
export const DOING: Record<string, Doing> = { stand, sit, cheer, wave, clap, point, shout, work, carry, phone, pitch, bat, lean, dance, crouch, toss };
