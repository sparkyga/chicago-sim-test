import * as THREE from 'three';
import type { Shape } from '../../world/build/shape';
import { Ball, type Hoop } from './ball';
import { basketball, cityball, type Cast } from './cast';
import type { Hoops, Yard } from './hoops';

const { cos, sin, PI } = Math;
/** Five crates of five balls. The last ball of a crate has the colours of the city. */
export const CRATES = 5, EACH = 5, ALL = CRATES * EACH;
const WIDE = 0.5, TALL = 0.29, COLORS = [0x2f6fa8, 0xb8402f, 0x3c7a4e, 0xd19a2c, 0x5c6165];

/** A milk crate, open at the top or upside down, its foot at `y`. */
function crate(S: Shape, y: number, c: number, down: boolean) {
  const w = WIDE / 2, t = 0.02, at = (h: number) => (down ? y + TALL - h : y + h), dark = [16, 8, 0].reduce((o, s) => o | (Math.round(((c >> s) & 255) * 0.72) << s), 0);
  for (const s of [-1, 1]) {
    for (const [h, k] of [[0.02, 0.04], [0.15, 0.03], [TALL - 0.025, 0.05]]) { S.box(0, at(h), s * (w - t / 2), WIDE, k, t, c); S.box(s * (w - t / 2), at(h), 0, t, k, WIDE - 2 * t, c); }
    for (const q of [-1, 1]) S.box(s * (w - 0.022), y + TALL / 2, q * (w - 0.022), 0.044, TALL, 0.044, c);
    for (const q of [-0.15, -0.05, 0.05, 0.15]) { S.box(q, y + TALL / 2, s * (w - t / 2), 0.016, TALL - 0.06, 0.014, dark, 0, 'tb'); S.box(s * (w - t / 2), y + TALL / 2, q, 0.014, TALL - 0.06, 0.016, dark, 0, 'tb'); }
  }
  for (const q of [-0.16, -0.055, 0.055, 0.16]) { S.box(q, at(0.012), 0, 0.02, 0.018, WIDE - 0.04, dark, 0, 'lr'); S.box(0, at(0.012), q, WIDE - 0.04, 0.016, 0.02, dark, 0, 'fk'); }
}
/** Something of a kitchen timer: a body with a slanted face, and the knob on it that turns. */
const timer = (S: Shape) => { S.box(0, 0.035, 0, 0.075, 0.07, 0.1, 0xf1ede2); S.box(-0.012, 0.075, 0, 0.05, 0.012, 0.09, 0xd8d2c4); };
const knob = (S: Shape) => { S.tube([[-0.006, 0, 0], [0.012, 0, 0]], [0.036, 0.034], 14, 0xc8362b); S.box(0.016, 0.017, 0, 0.008, 0.03, 0.007, 0xffffff); };

/** Where a ball lies in a crate that stands at the origin: four below and one on top, which goes first. */
export const BED: [number, number, number][] = [[0, 0.615, 0], [0.122, 0.45, 0.122], [-0.122, 0.45, 0.122], [0.122, 0.45, -0.122], [-0.122, 0.45, -0.122]];
const Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);

/** The same crates from twenty steps away, where nobody can tell the slats apart: a box each, and the ball on top. */
export const AFAR = COLORS.map((c) => (S: Shape) => { const d = [16, 8, 0].reduce((o, s) => o | (Math.round(((c >> s) & 255) * 0.84) << s), 0); S.box(0, TALL, 0, WIDE, TALL * 2, WIDE, d, 0, 'b'); S.box(0, TALL * 2 - 0.03, 0, WIDE + 0.01, 0.05, WIDE + 0.01, c, 0, 'b'); S.ball(0, 0.615, 0, 0.12, 0.12, 0.12, 8, 0xd0692b, 0, 0, 1); });
/** What the crates, their balls and the timer look like, for the cast of a yard; and the simple shapes that throw their shadows. */
export const RACK: { parts: ((S: Shape) => void)[]; shades: [number, (S: Shape) => void][] } = {
  parts: [...Array.from({ length: ALL }, (_, i) => (i % EACH === EACH - 1 ? cityball(12) : basketball(10))), ...COLORS.map((c) => (S: Shape) => { crate(S, 0, c, true); crate(S, TALL + 0.004, c, false); }), timer, knob],
  shades: [...Array.from({ length: ALL }, (_, i): [number, (S: Shape) => void] => [i, basketball(6)]), ...COLORS.map((_, i): [number, (S: Shape) => void] => [ALL + i, (S) => S.box(0, TALL, 0, WIDE, TALL * 2, WIDE, 0)])],
};

/** The crates with their balls and the timer: beside the bench, or set out on the court. They are drawn with the balls of the yard, as its parts from `first` on. */
export class Rack {
  readonly balls: Ball[];
  /** Which balls are on their own: thrown, not lying in a crate any more. */
  readonly loose = new Set<number>();
  private turn: THREE.Quaternion[];
  /** Where the crates stand and how they are turned (0 points east, as models have it). */
  readonly at: { x: number; y: number; z: number; a: number }[] = [];
  private cast: Pick<Cast, 'put' | 'hide'>;
  constructor(private H: Hoops, private y: Yard, first: number) {
    this.balls = Array.from({ length: ALL }, () => new Ball(y.hoops, y.ground));
    this.turn = this.balls.map((_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.3, i * 2.1, i * 0.7)));
    this.cast = { put: (i, ...q) => y.cast.put(first + i, ...q), hide: (i) => y.cast.hide(first + i) };
  }

  /** Put the crates down, all of them full. */
  set(at: Rack['at']) {
    this.at.splice(0, 9, ...at); this.loose.clear();
    at.forEach((c, i) => { this.cast.put(ALL + i, c.x, c.y, c.z, Q.setFromAxisAngle(UP, c.a)); for (let k = 0; k < EACH; k++) this.bed(i * EACH + k); });
    this.dial(1); this.afar(this.simple);
  }
  private simple = false;
  /** Draw them from afar, or as they are. The parts for it lie just before those of the rack; whoever calls it leaves the others out of the picture. */
  afar(yes: boolean) { this.simple = yes; this.at.forEach((c, i) => { if (yes) this.cast.put(i - CRATES, c.x, c.y, c.z, Q.setFromAxisAngle(UP, c.a)); else this.cast.hide(i - CRATES); }); }
  /** Where a ball lies in its crate. */
  home(i: number): [number, number, number] { const c = this.at[Math.floor(i / EACH)], [u, v, w] = BED[i % EACH], a = cos(c.a), b = sin(c.a); return [c.x + u * a + w * b, c.y + v, c.z - u * b + w * a]; }
  private bed(i: number) { const [x, y, z] = this.home(i), b = this.balls[i]; b.place(x, y, z); b.still = true; this.cast.put(i, x, y, z, this.turn[i]); }
  /** The timer on the corner of the first crate: 1 is wound up, 0 is when it rings. */
  dial(left: number, jolt = 0) {
    const c = this.at[0], a = c.a, u = WIDE / 2 - 0.05, w = -WIDE / 2 + 0.06, x = c.x + u * cos(a) + w * sin(a), z = c.z - u * sin(a) + w * cos(a), y = c.y + TALL * 2 + 0.006 + jolt * 0.006;
    this.cast.put(ALL + CRATES, x, y, z, Q.setFromAxisAngle(UP, a + jolt * 0.2));
    this.cast.put(ALL + CRATES + 1, x + 0.04 * cos(a), y + 0.036, z - 0.04 * sin(a), Q.setFromAxisAngle(UP, a).multiply(new THREE.Quaternion().setFromAxisAngle(X, -left * PI * 1.6)));
  }
  /** Take a ball out: from now on it is drawn by whoever holds it, until `free`. */
  take(i: number) { this.cast.hide(i); return this.balls[i]; }
  free(i: number) { this.loose.add(i); }
  /** Draw a ball where it is, on its way out of the crate. */
  show(i: number) { const b = this.balls[i]; this.cast.put(i, b.x, b.y, b.z, this.turn[i]); }
  /** The balls that fly, bounce and roll. */
  step(dt: number, play: boolean) {
    if (dt <= 0) return;
    for (const i of this.loose) {
      const b = this.balls[i];
      if (!b.still) { b.step(dt); b.loosen(dt, Math.random); this.H.hear(this.y, b, false); this.H.roll(this.turn[i], b, dt); }
      this.H.nudge(this.y, b, play);
      this.cast.put(i, b.x, b.y, b.z, this.turn[i]);
    }
  }
}
/** Five places round a ring: metres from its middle, and degrees to the side. The same everywhere, so that one record is fair. */
export const RING_AT = 6, TURNS = [-75, -38, 0, 38, 75];
export function place(h: Hoop, i: number, far = RING_AT): { x: number; z: number; yaw: number } {
  const j = Math.max(0, Math.min(CRATES - 1, Math.floor(i))), k = Math.min(CRATES - 1, j + 1), a = ((TURNS[j] + (TURNS[k] - TURNS[j]) * (i - j)) * PI) / 180, x = h.x + (h.dx * cos(a) - h.dz * sin(a)) * far, z = h.z + (h.dz * cos(a) + h.dx * sin(a)) * far;
  return { x, z, yaw: Math.atan2(x - h.x, z - h.z) };
}
