import * as THREE from 'three';
import type { Motion } from '../../anim/clips';
import { DOING, keyed, Sketch } from '../../anim/modes';
import { B, type Body, type V3 } from '../../anim/rig';
import { pose, reach, type Reach } from '../../anim/solve';
import type { Avatar } from '../../game/avatar';
import type { Game } from '../../game/game';
import { Poise } from '../courts/rooted';

/** Somebody with a club in both hands. The figure looks at the ball (+x), the target lies to its left (-z).
 *
 *  A stroke is not one film but three: the way back, the way down and the way through. How far back the club goes is up to the player, so the way back is
 *  kept by its share of a full swing and not by time, and coming down always ends at the ball at the same moment. Only the trunk, the feet, the middle between
 *  the two hands and the club are given; both fists sit on the grip the way they do on a real one (`fists`), so they never let go of it. */

const { sin, cos, min, max, abs, hypot, PI } = Math, D = PI / 180;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a: number, b: number, k: number) => a + (b - a) * k, ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Metres from between the hands to the sole of the club. */
export const LONG = { putter: 0.86, wedge: 0.86, iron: 0.9, hybrid: 0.95, wood: 1.0, driver: 1.06 };
export type Stick = keyof typeof LONG;

// ------------------------------------------------------------------- the grip --
/** The shaft lies slanted in the hand, from the root of the little finger to the first joint of the index finger. Without that no wrist could bring arm and club nearly in line. */
const SLANT = 40 * D, CS = cos(SLANT), SS = sin(SLANT);
/** The middle of what a hand holds, from the wrist: toward the thumb, down the hand, out of the palm. And half the distance between the two hands along the grip. */
const SIDE = 0.004, DOWNHAND = 0.064, OUT = 0.032, APART = 0.041;
/** As far as an arm goes without being stiff. */
const ARM = 0.513;
const S = new Float64Array(3), F = new Float64Array(3), T = new Float64Array(3), X = new Float64Array(3), W = [new Float64Array(3), new Float64Array(3)], PALM = new Float64Array(3), R: Reach = { at: W[0], palm: PALM, tips: T, grip: 1, wrist: true };
const unit = (o: Float64Array) => { const l = hypot(o[0], o[1], o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; };

/** Both fists around a grip. `at` is its middle, `shaft` the way to the head of the club, `face` where the face of the club looks. The left hand is nearer to the end of the
 *  grip, its back looks where the face looks; the right palm does too. If an arm is too short, the club comes along. */
export function fists(b: Body, at: ArrayLike<number>, shaft: ArrayLike<number>, face: ArrayLike<number>, bend: [V3 | null, V3 | null] = [null, null], one = false) {
  for (let i = 0; i < 3; i++) { S[i] = shaft[i]; F[i] = face[i]; }
  unit(S); const d = S[0] * F[0] + S[1] * F[1] + S[2] * F[2]; for (let i = 0; i < 3; i++) F[i] -= S[i] * d; unit(F);
  // Down the hand, from the wrist to the knuckles, and toward the thumb.
  const c0 = F[1] * S[2] - F[2] * S[1], c1 = F[2] * S[0] - F[0] * S[2], c2 = F[0] * S[1] - F[1] * S[0];
  T[0] = c0 * CS + S[0] * SS; T[1] = c1 * CS + S[1] * SS; T[2] = c2 * CS + S[2] * SS; X[0] = S[0] * CS - c0 * SS; X[1] = S[1] * CS - c1 * SS; X[2] = S[2] * CS - c2 * SS;
  for (const s of [0, 1] as const) { const k = s ? -APART : APART, o = s ? -OUT : OUT; for (let i = 0; i < 3; i++) W[s][i] = at[i] + S[i] * k - X[i] * SIDE - T[i] * DOWNHAND - F[i] * o; }
  const hands = one ? RIGHT : BOTH;
  for (let pass = 0; pass < 2; pass++) for (const s of hands) {
    const u = (s ? B.upperL : B.upperR) * 3, x = W[s][0] - b.p[u], y = W[s][1] - b.p[u + 1], z = W[s][2] - b.p[u + 2], l = hypot(x, y, z), k = (l - ARM) / l;
    if (k > 0) for (const w of W) { w[0] -= x * k; w[1] -= y * k; w[2] -= z * k; }
  }
  for (const s of hands) { for (let i = 0; i < 3; i++) PALM[i] = s ? -F[i] : F[i]; R.at = W[s]; R.bend = bend[s]; reach(b, s, R); }
}
const RIGHT = [0] as const, BOTH = [1, 0] as const;
/** The place and the axes of a club in the frame of the right hand, the way `fists` holds it: its grip is at the origin, the shaft runs along -y, the face looks along +x. */
function grip(at: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3) { y.set(-CS, SS, 0); x.set(0, 0, -1); z.crossVectors(x, y); at.set(SIDE + y.x * APART, -DOWNHAND + y.y * APART, -OUT); }
const X3 = new THREE.Vector3(), Y3 = new THREE.Vector3(), Z3 = new THREE.Vector3(), M = new THREE.Matrix4();

// -------------------------------------------------------------------- figures --
/** Columns after the first: hips x y z; hips and chest turned left, leaning, chest tipped to the right (degrees); middle of the hands x y z; shaft x y z; face x y z;
 *  heels up right and left, right foot turned left; head down and turned left (degrees); where the right and the left elbow point. */
type Row = number[];
/** The way back by its share of a full swing. */
const BACK: Row[] = [
  [0.00, -0.12, 0.862, 0.000, 0, 0, 38, 5, 0.318, 0.785, -0.005, 0.44, -0.9, 0.03, 0, 0, -1, 0, 0, -6, 48, 0, -0.5, -0.8, 0.3, -0.7, -0.35, -0.6],
  [0.14, -0.12, 0.862, 0.008, -6, -20, 38, 4, 0.305, 0.795, 0.14, 0.44, -0.76, 0.46, 0.3, -0.35, -0.85, 0, 0, -6, 48, 0, -0.5, -0.8, 0.35, -0.5, -0.5, -0.6],
  [0.33, -0.115, 0.866, 0.022, -17, -46, 36, 2, 0.235, 0.905, 0.37, 0.22, -0.06, 0.97, 0.95, -0.2, -0.2, 0, 0, -6, 48, 0, -0.5, -0.8, 0.3, 0.1, -0.75, -0.6],
  [0.58, -0.1, 0.875, 0.04, -31, -74, 33, 0, 0.16, 1.17, 0.475, -0.2, 0.86, 0.42, 0.92, 0.3, -0.2, 0, 4, -6, 47, 0, -0.45, -0.9, 0.25, 0.5, -0.8, -0.2],
  [0.80, -0.09, 0.88, 0.05, -39, -88, 31, -2, 0.07, 1.38, 0.435, -0.3, 0.86, -0.42, 0.8, 0.45, 0.3, 0, 9, -6, 46, -2, -0.4, -0.95, 0.3, 0.55, -0.75, 0],
  [1.00, -0.085, 0.885, 0.055, -44, -96, 29, -3, -0.01, 1.5, 0.36, -0.2, 0.24, -0.95, 0.6, 0.78, 0.05, 0, 13, -6, 45, -4, -0.35, -0.95, 0.35, 0.55, -0.7, 0.1],
  [1.12, -0.082, 0.885, 0.06, -47, -101, 28, -4, -0.05, 1.53, 0.325, -0.14, -0.08, -0.98, 0.55, 0.83, -0.1, 0, 16, -6, 45, -6, -0.35, -0.95, 0.35, 0.55, -0.7, 0.1],
];
/** Coming down from a full swing and through the ball to the end, by the seconds since the hit. The hips go first, the club comes last. */
const SWING: Row[] = [
  [-0.340, -0.085, 0.885, 0.055, -44, -96, 29, -3, -0.01, 1.5, 0.36, -0.2, 0.24, -0.95, 0.6, 0.78, 0.05, 0, 13, -6, 45, -4, -0.35, -0.95, 0.35, 0.55, -0.7, 0.1],
  [-0.225, -0.085, 0.86, 0.005, -22, -86, 31, 0, 0.03, 1.38, 0.42, -0.34, 0.62, -0.7, 0.72, 0.62, 0.25, 0, 3, -6, 46, -3, -0.3, -0.95, 0.3, 0.55, -0.75, 0],
  [-0.130, -0.09, 0.85, -0.045, 3, -58, 34, 6, 0.13, 1.14, 0.455, -0.34, 0.94, 0.05, 0.9, 0.33, 0, 6, 0, -5, 47, 0, -0.2, -0.9, 0.4, 0.45, -0.8, -0.2],
  [-0.058, -0.1, 0.862, -0.085, 25, -25, 35, 13, 0.27, 0.905, 0.265, 0.02, 0.14, 0.99, 0.98, -0.1, 0, 15, 0, -3, 48, 2, -0.25, -0.7, 0.6, 0, -0.75, -0.6],
  [-0.024, -0.1, 0.877, -0.107, 34, -7, 34, 18, 0.33, 0.8, 0.06, 0.34, -0.6, 0.72, 0.62, -0.35, -0.6, 21, 0, 0, 48, 4, -0.35, -0.65, 0.6, -0.5, -0.5, -0.65],
  [0.000, -0.1, 0.884, -0.12, 40, 6, 34, 21, 0.345, 0.795, -0.095, 0.44, -0.9, 0.06, 0, 0, -1, 26, 0, 3, 48, 5, -0.35, -0.75, 0.5, -0.7, -0.3, -0.6],
  [0.026, -0.098, 0.9, -0.13, 47, 20, 31, 22, 0.365, 0.81, -0.24, 0.42, -0.68, -0.6, -0.55, 0.25, -0.75, 33, 0, 8, 47, 7, -0.3, -0.85, 0.4, -0.75, -0.35, -0.5],
  [0.065, -0.09, 0.91, -0.14, 56, 38, 27, 21, 0.325, 0.93, -0.42, 0.2, -0.1, -0.97, -0.93, -0.1, -0.2, 41, 0, 15, 44, 11, -0.15, -0.95, 0.2, -0.75, -0.6, -0.3],
  [0.125, -0.078, 0.92, -0.155, 66, 64, 19, 16, 0.18, 1.2, -0.55, -0.3, 0.72, -0.62, -0.85, -0.5, -0.15, 51, 0, 26, 34, 24, 0.15, -1, -0.05, -0.65, -0.8, -0.1],
  [0.210, -0.06, 0.932, -0.172, 77, 92, 9, 8, -0.07, 1.46, -0.44, -0.8, 0.56, 0.2, -0.55, -0.8, 0.04, 63, 0, 42, 14, 50, 0.35, -0.85, -0.35, -0.6, -0.75, -0.3],
  [0.330, -0.04, 0.945, -0.19, 86, 112, 0, 0, -0.2, 1.565, -0.3, -0.5, 0.08, 0.86, -0.1, -0.99, 0.03, 73, 0, 58, -4, 78, 0.25, -0.8, -0.55, -0.55, -0.65, -0.55],
  [0.500, -0.032, 0.95, -0.198, 89, 119, -5, -2, -0.25, 1.56, -0.2, 0.36, -0.24, 0.9, -0.2, -0.95, -0.17, 77, 0, 64, -8, 86, 0.2, -0.8, -0.6, -0.5, -0.6, -0.65],
  [0.900, -0.032, 0.95, -0.198, 88, 114, -5, -1, -0.245, 1.545, -0.2, 0.32, -0.27, 0.9, -0.2, -0.95, -0.21, 77, 0, 64, -9, 88, 0.2, -0.8, -0.6, -0.5, -0.6, -0.65],
];
/** Seconds from letting go to the ball. */
export const FALL = 0.34;
/** How far through the arms go, in seconds of a full swing, by how hard it was hit. A chip ends with the club pointing at the flag. */
const THROUGH = [[0, 0.02], [0.15, 0.034], [0.3, 0.056], [0.5, 0.1], [0.7, 0.19], [0.85, 0.42], [1, 0.9]];
const table = (t: number[][], x: number) => { let i = 0; while (i < t.length - 2 && x > t[i + 1][0]) i++; const [a, b] = [t[i], t[i + 1]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };

/** How somebody stands at a putt: hips x y, leaning, middle of the hands x y. Shoulders and arms are one piece that rocks about a point below the chin, hips and head stay where they are. */
const PUTT = { hip: [-0.14, 0.868], lean: 43 * D, grip: [0.305, 0.795], pivot: [0.16, 1.3], look: 62 * D, half: 0.165 };

// ------------------------------------------------------------ at the moment --
const N = BACK[0].length, HIT = SWING.findIndex((r) => !r[0]), A0: number[] = [], A1: number[] = [], A2: number[] = [];
const P = new Sketch(), GRIP = [0, 0, 0], SHAFT = [0, 0, 0], FACE = [0, 0, 0], TO = [0, 0, 0], ELBOWS: [V3, V3] = [[0, 0, 0], [0, 0, 0]];
/** Columns of the trunk and the feet. A short swing needs less of them. */
const BODY = [1, 2, 3, 4, 5, 6, 7, 17, 18, 19];
/** The ball of a foot stays where it is, the heel comes up. */
function plant(i: 0 | 1, x: number, z: number, left: number, heel: number) {
  const t = -heel, u = 0.115 * cos(t) + 0.045 * sin(t), v = 0.115 * sin(t) - 0.045 * cos(t);
  P.foot(i, x - u * cos(left), 0.03 - v, z + u * sin(left), t, (i ? left : -left) - 0.1);
}
/** Turn a vector by `a` about an axis that lies in the plane of x and y. */
function about(o: number[], nx: number, ny: number, a: number) { const c = cos(a), n = sin(a), [x, y, z] = o, d = (nx * x + ny * y) * (1 - c); o[0] = x * c + ny * z * n + nx * d; o[1] = y * c - nx * z * n + ny * d; o[2] = z * c + (nx * y - ny * x) * n; }

/** What the figure is doing. */
export type Doing = 'putt' | 'swing' | 'watch' | 'yes' | 'no' | 'walk';

export class Golfer {
  kind: Stick = 'putter'; long = LONG.putter;
  /** 0 a wedge, 1 a driver: how wide one stands, how far one bends down. */
  private big = 0;

  // ---- what the games set every frame ----
  /** Share of a full swing that the club is back, 0 to 1.12. */
  back = 0;
  /** Seconds since the ball was hit; before that the seconds left, as less than 0. Null while the club is only held back. */
  t: number | null = null;
  /** How hard it was hit, 0 to 1.1: how far the arms go through. */
  hard = 1;
  /** Where the middle of the ball lies, seen from the feet: ahead, up, to the right. The club finds it wherever it is, as far as arms go. */
  readonly ball: V3 = [0, 0, 0];
  /** Where to look while watching: left, down. */
  look: [number, number] = [0, 0];

  private clock = 0; private since = 0; private was: Doing = 'putt';
  /** The club as it hangs in the right hand, and how it should. */
  private at = new THREE.Vector3(); private turn = new THREE.Quaternion(); private fresh = true;

  /** Was it hit the way one wants to? Then the finish is held and looked at. */
  pure = false;
  /** After a full swing: seconds until the club comes down again, and which of a few things one does while the ball flies, and afterwards. Another one each time. */
  private held = 1; private way = 0; private swung = false; private flies = false;
  private other(n: number) { this.way = (this.way + 1 + Math.floor(Math.random() * (n - 1))) % n; }

  constructor(readonly A: Avatar) { [this.ball[0], this.ball[2]] = this.reach(false); this.ball[1] = 0.022; }

  /** Take a club into the hand, or put it away. */
  take(kind: Stick, club: THREE.Object3D | null) {
    this.kind = kind; this.long = LONG[kind]; this.big = clamp((this.long - LONG.wedge) / (LONG.driver - LONG.wedge));
    if (club || this.club) this.A.hold(club); // nobody else's things are taken out of the hand
    this.club = club; this.fresh = true;
    [this.ball[0], this.ball[2]] = this.reach(kind !== 'putter'); this.ball[1] = 0.022;
  }
  private club: THREE.Object3D | null = null;
  /** What is in the hand. */
  get holding() { return this.club; }

  /** Where the ball should lie for somebody who stands on level ground: ahead of the feet and to the right. */
  reach(full = this.kind !== 'putter'): [number, number] { const r = SWING[HIT], y = full ? r[9] + 0.05 * this.big : PUTT.grip[1], x = full ? r[8] + 0.015 * this.big : PUTT.grip[0], d = y - 0.022, z = full ? r[13] * this.long : 0; return [x + SPOT + Math.sqrt(max(0.01, this.long ** 2 - d * d - z * z)), full ? r[10] + z - 0.035 : -0.035]; }

  /** Middle of the hands and shaft for a club that touches the ball: from hands at x, y, z along the line to the ball, a club's length away from it. */
  private meet(x: number, y: number, z: number) {
    const by = this.ball[1], bz = this.ball[2], bx = this.ball[0] - SPOT, dx = x - bx, dy = y - by, dz = z - bz - 0.035, l = this.long / (hypot(dx, dy, dz) || 1);
    TO[0] = bx + dx * l; TO[1] = by + dy * l; TO[2] = bz + 0.035 + dz * l;
    LINE[0] = -dx; LINE[1] = -dy; LINE[2] = -dz; const u = hypot(dx, dy, dz) || 1; for (let i = 0; i < 3; i++) LINE[i] /= u;
  }

  // ------------------------------------------------------------ full swing --
  private readonly swinging: Motion = { length: 1, loop: true, sample: (_t, b) => {
    const g = clamp(this.back, 0, 1.12), t = this.t, big = this.big, small = 1 - ease(0.15, 0.7, t === null || t < 0 ? g : this.hard);
    let lies = 0;
    if (t === null) { keyed(BACK, g, A0); lies = 1 - ease(0, 0.3, g); } else if (t < 0) {
      // From wherever the club was. A short swing comes down a part of the same way: where a full one is as far from the ball.
      const k = clamp(1 + t / FALL), left = 1 - k ** 1.75, u = -FALL * (1 - (1 - min(1, g) * left) ** (1 / 1.75));
      keyed(BACK, g * left, A1); keyed(SWING, u, A2);
      const long = ease(0.05, 0.5, g), m = ease(0, 0.45, k) * long + ease(0.45, 0.85, k) * (1 - long);
      for (let i = 1; i < N; i++) A0[i] = mix(A1[i], A2[i], m);
      lies = ease(0.7, 1, k);
    } else { // as fast on as it came, and to an end
      const end = table(THROUGH, this.hard), q = (t * min(1, 0.2 + 0.85 * this.hard)) / end, u = this.hard > 0.98 ? t : (end * q) / (1 + q ** 3) ** (1 / 3);
      // Nobody stays there until the ball has landed: the club comes back down before the body, the same way.
      const U = min(u, 0.9); keyed(SWING, mix(U, min(U, 0.24), ease(this.held, this.held + 0.8, t)), A0); lies = 1 - ease(0, 0.05, u);
    }
    const a = A0, r = BACK[0], wait = t === null ? 1 - ease(0, 0.5, g) : 0, br = sin(this.clock * 1.75);
    if (small > 0) for (const i of BODY) a[i] = mix(a[i], r[i], small * 0.6);
    P.rest();
    const p = P.p, up = 0.02 * big * lies, dy = clamp(this.ball[1] - 0.022, -0.2, 0.3);
    P.hip(a[1] + 0.006 * wait * sin(this.clock * 0.9), a[2] + up, a[3] + 0.008 * wait * sin(this.clock * 0.63));
    const h = a[4] * D, c = a[5] * D;
    p.lean = (a[6] - 4 * big * lies - dy * 45) * D; p.hips[0] = h; p.spine[0] = (c - h) / 2; p.chest[0] = c - p.spine[0]; p.chest[2] = a[7] * D; p.spine[2] = a[7] * D * 0.45; p.hips[2] = -a[7] * D * 0.12; p.chest[1] = -0.012 * br;
    const after = t === null || t < 0 ? 0 : ease(0.12, 0.6, t);
    p.face = mix(a[21] * D, clamp(this.look[0], -0.3, 1.6), after); p.look = (mix(a[20] * D, 0.05 + this.look[1], after) - p.lean * 0.35) / 0.6; p.tilt = a[7] * D * 0.35;
    const wide = 0.04 * (big - 0.3);
    plant(0, 0.08, 0.215 + wide, a[19] * D, a[17] * D); plant(1, 0.08, -0.215 - wide, 20 * D, a[18] * D);
    p.knee[1] = t === null ? 0.12 * ease(0.3, 1, g) : 0; // the left knee gives inward on the way back
    for (let i = 0; i < 3; i++) { GRIP[i] = a[8 + i]; SHAFT[i] = a[11 + i]; FACE[i] = a[14 + i]; ELBOWS[0][i] = a[22 + i]; ELBOWS[1][i] = a[25 + i]; }
    if (lies > 0) { // the end of the club belongs to the ball, whatever the length and the ground
      const q = t === null ? r : SWING[HIT];
      this.meet(q[8] + 0.015 * big, q[9] + 0.05 * big + dy * 0.6, q[10]);
      for (let i = 0; i < 3; i++) { GRIP[i] += (TO[i] - q[8 + i]) * lies; SHAFT[i] += (LINE[i] - q[11 + i]) * lies; }
    }
    if (wait > 0) { const w = wait * max(0, sin(this.clock * 0.35)); SHAFT[2] += 0.018 * w * sin(this.clock * 2.1); SHAFT[1] += 0.008 * w; } // the head of the club is never quite still
    pose(b as Body, p, 0);
    fists(b as Body, GRIP, SHAFT, FACE, ELBOWS);
  } };

  // ------------------------------------------------------------------ putt --
  /** How far back the shoulders rock for this share of a full putt, in radians. */
  static rock = (s: number) => 0.075 + 0.44 * s;
  private readonly putting: Motion = { length: 1, loop: true, sample: (_t, b) => {
    const t = this.t, A = Golfer.rock(this.hard), fall = Golfer.fall(this.hard), br = sin(this.clock * 1.75), dy = clamp(this.ball[1] - 0.022, -0.2, 0.4);
    // Back as far as it is held, down like a pendulum that is pushed a little, and about as far through.
    const a = t === null ? this.back : t < 0 ? this.back * (1 - clamp(1 + t / fall) ** 1.7) : -((1.7 * A) / fall) * 0.17 * sin(min(1, t / 0.27) * (PI / 2)) * (1 - 0.25 * ease(0.5, 1.2, t));
    const up = t === null || t < 0 ? 0 : ease(0.35, 1.1, t), after = t === null || t < 0 ? 0 : ease(0.22, 0.75, t);
    P.rest();
    const p = P.p, [rx, rz] = this.reach(false), ox = clamp(this.ball[0] - rx, -0.25, 0.5), oz = clamp(this.ball[2] - rz, -0.45, 0.45);
    P.hip(PUTT.hip[0] + 0.004 * sin(this.clock * 0.9) + ox * 0.35, PUTT.hip[1] - 0.02 * abs(ox) + 0.012 * up, 0.006 * sin(this.clock * 0.63) + oz * 0.45);
    p.lean = PUTT.lean + ox * 0.5 - dy * 0.95 - 0.16 * up; p.hips[1] = 0.05; p.chest[1] = -0.012 * br;
    p.chest[0] = -a * 0.72; p.chest[2] = -a * 0.2 + oz * 0.25; p.look = (PUTT.look * (1 - 0.42 * after) - p.lean * 0.35) / 0.6; p.face = after * clamp(this.look[0], -0.3, 1.25);
    plant(0, 0.08, PUTT.half, -4 * D, 0); plant(1, 0.08, -PUTT.half, 8 * D, 0);
    this.meet(PUTT.grip[0] + ox * 0.62, PUTT.grip[1] + dy * 0.62, PUTT.pivot[1] * 0 + oz * 0.62);
    // Everything from the pivot down turns about a line square to the plane in which the club goes.
    const vx = PUTT.pivot[0] + ox * 0.4, vy = PUTT.pivot[1], vz = oz * 0.5, ex = this.ball[0] - vx, ey = this.ball[1] - vy, l = hypot(ex, ey), nx = -ey / l, ny = ex / l;
    GRIP[0] = TO[0] - vx; GRIP[1] = TO[1] - vy; GRIP[2] = TO[2] - vz; SHAFT[0] = LINE[0]; SHAFT[1] = LINE[1]; SHAFT[2] = LINE[2]; FACE[0] = FACE[1] = 0; FACE[2] = -1;
    about(GRIP, nx, ny, -a); about(SHAFT, nx, ny, -a * 1.06); about(FACE, nx, ny, -a);
    GRIP[0] += vx; GRIP[1] += vy + 0.05 * up; GRIP[2] += vz;
    set(ELBOWS[0], -0.55, -0.55, 0.65); set(ELBOWS[1], -0.55, -0.55, -0.65);
    pose(b as Body, p, 0);
    fists(b as Body, GRIP, SHAFT, FACE, ELBOWS);
  } };
  /** Seconds from letting go to the ball: a tap is quicker than a long putt. */
  static fall = (s: number) => 0.17 + 0.09 * min(1, s * 1.8);

  // --------------------------------------------------------------- waiting --
  private readonly standing: Motion = { length: 1, loop: true, sample: (_t, b) => {
    P.rest(); DOING.stand(P, this.clock, 0.02, 0); // the weight goes from one leg to the other
    const p = P.p, z = p.hip[2], T0 = this.since, m = this.was;
    p.face = clamp(this.look[0], -1.1, 1.1); p.look = 0.1 + this.look[1]; p.twist = p.face * 0.25;
    P.hand(1, 0.05, 0.865, -0.265 + z);
    if (m === 'watch' && this.flies) { // the ball is still in the air: a hand over the eyes, one on the hip, or neither
      const k = ease(0.25, 0.75, T0);
      if (this.way === 0) { P.hand(1, mix(0.05, 0.17, k) + 0.12 * sin(k * PI), mix(0.865, 1.61, k), mix(-0.265, -0.1, k) - 0.06 * sin(k * PI) + z * (1 - k)); if (k > 0.05) P.bend(1, 0.3 * k - 0.5 * (1 - k), -0.35, -1); if (k > 0.4) P.palm(1, -0.15, -1, 0.1).tips(1, 0.1, 0.12, 1); }
      else if (this.way === 1) { P.hand(1, mix(0.05, 0.015, k), mix(0.865, 0.995, k), mix(-0.265, -0.225, k) + z - 0.08 * sin(k * PI)); if (k > 0.05) P.bend(1, -0.4, 0, -1); if (k > 0.4) P.palm(1, 0, 0, 1).tips(1, 0.75, -0.45, 0.5); }
      p.lean += 0.03 * k; p.chest[2] += 0.03 * k * sin(this.clock * 0.8);
    }
    // The club rests on the ground a step ahead, the right hand on its grip.
    let ry = 0.86;
    if (m === 'yes' && this.way === 1) { // or the arm straight up, for everybody to see
      const k = ease(0.05, 0.38, T0) * (1 - ease(1.0, 1.5, T0)), d = ease(0, 0.12, T0) * (1 - ease(0.12, 0.32, T0));
      P.hand(1, 0.05 + 0.02 * k + 0.2 * sin(k * PI), mix(0.865, 1.84 + 0.02 * sin(T0 * 9), k), mix(-0.265, -0.3, k) + z);
      if (k > 0.05) P.bend(1, 0.2, -0.4, -1); if (k > 0.4) P.palm(1, 1, 0, 0.3).tips(1, 0, 1, -0.1);
      p.hip[1] -= 0.04 * d - 0.012 * k; p.lean -= 0.05 * k; p.look -= 0.12 * k; p.chest[2] += 0.05 * k;
    } else if (m === 'no' && this.way === 1) { // or nothing but a slow no, and a look at the shoes
      const k = ease(0, 0.4, T0) * (1 - ease(1.9, 2.5, T0));
      P.hand(1, mix(0.05, 0.015, k), mix(0.865, 0.995, k), mix(-0.265, -0.225, k) + z - 0.08 * sin(k * PI)); if (k > 0.05) P.bend(1, -0.4, 0, -1); if (k > 0.4) P.palm(1, 0, 0, 1).tips(1, 0.75, -0.45, 0.5);
      p.face = p.face * (1 - k) + 0.26 * k * sin((T0 - 0.35) * 6.5) * (1 - ease(1.3, 1.8, T0)); p.look += 0.42 * k; p.lean += 0.06 * k; p.hip[1] -= 0.012 * k;
    } else if (m === 'yes') { // small and dry: a fist at the hip
      const up = ease(0, 0.17, T0) * (1 - ease(0.17, 0.3, T0)), k = ease(0.14, 0.3, T0) * (1 - ease(0.75, 1.15, T0));
      P.hand(1, mix(0.05, 0.13, k) + 0.24 * up, mix(0.865, 1.08, k) + 0.5 * up, -0.265 - 0.05 * k + 0.05 * up + z);
      if (max(up, k) > 0.05) P.bend(1, mix(-0.5, -1, k), mix(-1, -0.35, k), -0.35).tips(1, mix(0.15, 0.75, k), mix(-1, 1, clamp((up + k) * 1.6)), 0.05).palm(1, 0, 0.1, 1);
      p.hip[1] -= 0.045 * up; p.lean += 0.1 * up - 0.06 * k; p.chest[0] += 0.12 * k; p.look -= 0.06 * k; p.knee[0] = p.knee[1] = 0.15 * up;
    } else if (m === 'no') { // so close: the head goes back, the knees give, a hand to the head
      const k = ease(0, 0.28, T0) * (1 - ease(1.0, 1.55, T0)), sink = ease(1.0, 1.4, T0) * (1 - ease(1.7, 2.3, T0));
      P.hand(1, mix(0.05, 0.02, k) + 0.16 * sin(k * PI), mix(0.865, 1.635, k), mix(-0.265, -0.125, k) - 0.05 * sin(k * PI) + z);
      if (k > 0.05) { P.bend(1, 0.45 * k - 0.4 * (1 - k), -0.6 * (1 - k), -1); if (k > 0.45) P.palm(1, -0.1, -0.95, 0.25).tips(1, 0.1, 0.12, 1); }
      p.hip[1] -= 0.05 * k; p.lean += 0.04 * k + 0.08 * sink; p.look += -0.42 * k + 0.32 * sink; p.face *= 1 - k; p.hips[1] = 0.06 * k; ry -= 0.03 * k;
    }
    pose(b as Body, p, 0);
    // One hand holds the club, the way it always does.
    const down = min(0.98, (ry - 0.025) / this.long), out = Math.sqrt(1 - down * down);
    GRIP[0] = 0.19; GRIP[1] = ry; GRIP[2] = 0.265 + z; SHAFT[0] = out * 0.97; SHAFT[1] = -down; SHAFT[2] = -out * 0.24; FACE[0] = -0.3; FACE[1] = 0; FACE[2] = -1; set(ELBOWS[0], -0.8, -0.5, 0.45);
    fists(b as Body, GRIP, SHAFT, FACE, ELBOWS, true);
  } };

  /** Show the figure at a place in the world, turned to `yaw` (the way it looks: at a ball that is a quarter turn to the left of the target). `speed` is for walking. */
  show(dt: number, what: Doing, x: number, y: number, z: number, yaw: number, speed = 0) {
    const { A } = this;
    this.clock += dt;
    // The ball is on its way and the club is down again: the figure stands and looks after it, whatever the game calls that.
    if (what === 'swing' && (this.t === null || this.t < 0)) { this.swung = true; this.flies = false; } else if (what === 'swing' && this.swung) { this.swung = false; this.held = (this.pure ? 0.75 : 0.35) + 0.45 * Math.random(); this.other(3); }
    const down = what === 'swing' && !this.swung && this.t !== null && this.t > this.held + 0.72;
    if (down) { what = 'watch'; this.flies = true; } else if (what !== 'watch') this.flies = false;
    const begins = what !== this.was;
    if (begins) { if (what === 'yes' || what === 'no') this.other(2); this.was = what; this.since = 0; } else this.since += dt;
    A.root.position.set(x, y, z); A.root.rotation.set(0, yaw + PI / 2, 0);
    if (what === 'walk') A.update(dt, 'stand', speed); else A.update(dt, 'ride', 0, { motion: { motion: what === 'putt' ? this.putting : what === 'swing' ? this.swinging : this.standing, t: 0, grip: what === 'putt' || what === 'swing' ? 1 : 0.95 } });
    if (begins && down) A.change(0.5); // no hurry
    this.poise.settle(A, dt, what === 'walk');
    this.hang(dt, what);
  }
  private readonly poise = new Poise(2);
  /** Only the club: somebody else walks the figure. */
  carry(dt: number) { if (this.was !== 'walk') { this.was = 'walk'; this.since = 0; } this.hang(dt, 'walk'); }
  private hang(dt: number, what: Doing) {
    const c = this.club;
    if (!c) return;
    if (what === 'walk') { // by the middle of the shaft, its head in front
      Y3.set(-0.94, 0.34, 0.04).normalize(); X3.set(0, 0, 1); Z3.crossVectors(X3, Y3).normalize(); X3.crossVectors(Y3, Z3);
      V.set(SIDE, -DOWNHAND, -OUT).addScaledVector(Y3, this.long * 0.46);
    } else { grip(V, X3, Y3, Z3); }
    Q.setFromRotationMatrix(M.makeBasis(X3, Y3, Z3));
    const k = this.fresh || what === 'swing' || (what === 'putt' && this.since > 0.3) ? 1 : 1 - Math.exp(-13 * dt);
    this.at.lerp(V, k); this.turn.slerp(Q, k); this.fresh = false;
    c.position.copy(this.at); c.quaternion.copy(this.turn);
  }
  /** Seconds since it began to do what it does. */
  get time() { return this.since; }
}
/** The middle of the face is this much farther out than the end of the shaft. */
const SPOT = 0.032;
const LINE = [0, 0, 0], V = new THREE.Vector3(), Q = new THREE.Quaternion();
const set = (o: V3, x: number, y: number, z: number) => { o[0] = x; o[1] = y; o[2] = z; };

const all = new WeakMap<Game, Golfer>();
/** The player as a golfer: one for all the games with a club. */
export const golferOf = (g: Game) => { let m = all.get(g); if (!m) all.set(g, (m = new Golfer(g.avatar))); return m; };
