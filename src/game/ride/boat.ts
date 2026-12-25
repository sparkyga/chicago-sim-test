import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, flagPole, hull, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Craft } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring } from './feel';
import { glass, Hands, type P, type Rim, rim, sheet } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, min, max, PI } = Math;
const LAMP = 1, GLOSS = 10, WHITE = 0xf5f4ee, CANVAS = 0xc75b39, DARK = 0x2c3135, BLACK = 0x17191b, STEEL = 0xb9bec2, CREAM = 0xe8e2d2, RED = 0xe4002b;
/** Whoever drives is on the right side. Floor, wheel, the lever of the throttle. */
const Z = 0.42, FLOOR = 0.145, WHEEL_AT: Rim = { x: 0.62, y: 0.93, z: Z, r: 0.17, rake: 0.42 }, LEVER = { x: 0.6, y: 0.8, z: 0.8, l: 0.19 };

export function boat(): Model {
  const m = blank(), S = new Shape();
  // The outline of the hull is known to the water, which is cut out inside it (render/materials.ts).
  hull(S, [[-2.7, -0.28, 0.88, -0.08, 1.02, 0.62], [-0.6, -0.32, 0.98, -0.04, 1.14, 0.66], [1.1, -0.26, 0.86, 0.06, 1.06, 0.76], [2.2, -0.05, 0.5, 0.26, 0.72, 0.86], [3.0, 0.5, 0.03, 0.62, 0.05, 0.95]], WHITE, 0x17646e, CREAM, 0.14);
  for (const s of [1, -1]) { const p = [[-2.7, 0.36, s * 0.975], [1.1, 0.46, s * 0.985], [1.1, 0.56, s * 1.015], [-2.7, 0.46, s * 1.0]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], RED, GLOSS); }
  // Two chairs with round backs on posts, a bench behind, the deck in front with a dashboard under it.
  for (const s of [1, -1]) { S.tube([[0.0, FLOOR, s * Z], [0.0, 0.42, s * Z]], [0.09, 0.06], 10, STEEL, GLOSS); S.tube([[-0.24, 0.5, s * Z], [-0.2, 0.5, s * Z], [0.2, 0.505, s * Z], [0.25, 0.49, s * Z]], [[0.2, 0.045], [0.235, 0.07], [0.235, 0.07], [0.2, 0.04]], 12, CANVAS); sheet(S, [0.62, 0.78, 0.94, 1.03].map((y, i) => Array.from({ length: 9 }, (_, k): P => { const a = ((k - 4) / 4) * 1.25; return [-0.02 - cos(a) * 0.235 - i * 0.022, y - (i === 3 ? 0.05 * (a / 1.25) ** 2 : 0), s * Z + sin(a) * 0.235]; })), CANVAS, 0, true); }
  S.tube([[-2.16, 0.5, 0], [-1.66, 0.5, 0]], [[0.8, 0.08], [0.8, 0.07]], 14, CANVAS); S.box(-1.9, 0.32, 0, 0.5, 0.34, 1.56, CREAM); S.box(-2.2, 0.72, 0, 0.1, 0.4, 1.56, CANVAS);
  S.box(1.42, 0.62, 0, 0.78, 0.3, 1.5, WHITE, GLOSS); S.quad([1.03, 0.77, 0.75], [1.03, 0.77, -0.75], [0.88, 0.86, -0.72], [0.88, 0.86, 0.72], WHITE, GLOSS, true); S.quad([0.88, 0.86, 0.72], [0.88, 0.86, -0.72], [0.8, 0.62, -0.7], [0.8, 0.62, 0.7], DARK); S.quad([0.8, 0.62, 0.7], [0.8, 0.62, -0.7], [1.03, 0.47, -0.7], [1.03, 0.47, 0.7], DARK);
  for (const [q, r] of [[0.3, 0.036], [0.42, 0.046], [0.54, 0.036]]) { S.tube([[0.862, 0.775, q], [0.838, 0.782, q]], [r + 0.006, r + 0.004], 14, STEEL, GLOSS); S.disc(0.836, 0.782, q, r, 14, 0xf5f4ee, 0, -1); }
  S.tube([[WHEEL_AT.x + 0.02, WHEEL_AT.y - 0.01, Z], [0.86, 0.8, Z]], [0.022, 0.03], 8, DARK); S.box(LEVER.x + 0.02, 0.7, LEVER.z + 0.03, 0.2, 0.18, 0.09, DARK); S.cylZ(LEVER.x, LEVER.y, LEVER.z + 0.01, 0.045, 0.05, 12, BLACK);
  S.box(2.6, 0.92, 0, 0.2, 0.06, 0.12, STEEL, GLOSS); S.box(2.75, 0.98, 0, 0.06, 0.06, 0.1, 0x7dff9a, LAMP); S.tube([[-2.5, 0.66, -0.9], [-2.5, 1.35, -0.9]], [0.015, 0.015], 5, STEEL); S.ball(-2.5, 1.38, -0.9, 0.05, 0.05, 0.05, 8, 0xffffff, LAMP);
  for (const s of [1, -1]) S.tube([[1.5, 0.83, s * 0.92], [2.1, 1.02, s * 0.74], [2.7, 1.1, s * 0.3], [2.86, 1.1, 0]], [0.014, 0.014, 0.014, 0.014], 6, STEEL, GLOSS); // rail around the bow
  m.root.add(solid(S), glass((G) => { sheet(G, [0.74, 0.4, 0, -0.4, -0.74].map((q) => [[1.36 - 0.22 * (q / 0.74) ** 2 + 0.06, 0.77, q], [1.1 - 0.2 * (q / 0.74) ** 2 + 0.05, 1.02, q * 0.94], [0.98 - 0.18 * (q / 0.74) ** 2 + 0.03, 1.18, q * 0.86]] as P[]), 0xffffff, 0, true); }));
  // The outboard turns with the wheel.
  const E = new Shape(); E.tube([[-0.02, -0.12, 0], [-0.03, 0.02, 0], [-0.04, 0.2, 0], [-0.03, 0.3, 0]], [[0.14, 0.12], [0.2, 0.15], [0.19, 0.145], [0.1, 0.08]], 12, BLACK, GLOSS); E.quad([-0.23, 0.04, 0.136], [0.16, 0.04, 0.136], [0.15, 0.09, 0.138], [-0.22, 0.09, 0.138], RED, GLOSS, true); E.quad([-0.23, 0.04, -0.136], [0.16, 0.04, -0.136], [0.15, 0.09, -0.138], [-0.22, 0.09, -0.138], RED, GLOSS, true); E.box(-0.03, -0.45, 0, 0.13, 0.66, 0.08, BLACK, GLOSS); E.box(0.12, -0.05, 0, 0.12, 0.2, 0.18, DARK);
  const motor = part(m.root, E, -2.86, 0.62), helm = rim(m.root, WHEEL_AT, BLACK, 0.0135, (W) => { for (const a of [PI / 2, PI / 2 + 2.1, PI / 2 - 2.1]) W.beam([0.01, 0, 0], [0, sin(a) * 0.165, cos(a) * 0.165], 0.018, STEEL); W.tube([[0.02, 0, 0], [-0.015, 0, 0]], [0.034, 0.03], 10, DARK); });
  const T = new Shape(); T.beam([0, 0, 0], [0, LEVER.l, 0], 0.016, STEEL, GLOSS); T.cylZ(0, LEVER.l, -0.025, 0.017, 0.09, 9, RED, GLOSS); const lever = part(m.root, T, LEVER.x, LEVER.y, LEVER.z);
  const flag = flagPole(m.root, -2.62, 0.6, 0.55);
  new Boat(m, { helm, lever, motor, flag });
  return m;
}

/** Over the side with one hand on the rim, a foot on the chair's side of the floor, and down. */
const IN: Plan = {
  time: 0.62, beside: [0.0, 1.5, 0.5],
  hip: { a: 0.02, b: 0.95, via: [[0.05, 1.42, 1.12], [0.06, 1.28, 0.8]] }, near: { a: 0.28, b: 0.95, via: [[0.1, 0.98, 1.1], [0.3, 0.7, 0.8]] }, far: { a: 0.03, b: 0.66, via: [[0.2, 1.05, 1.06], [0.4, 0.6, 0.76]] },
  hold: { a: 0.25, b: 0.95 }, reach: { a: 0.3, b: 0.9 }, bow: [[0.3, 0.3, 0.2, 0.4], [0.7, 0.25, 0.05, 0.1], [1, 0, 0, 0]], down: 1,
};
/** The other foot first. */
const OTHER: Plan = { ...IN, near: IN.far, far: IN.near, time: IN.time + 0.04 };

/** Out of the water: hands on the rim, up with a pull, the belly over it, then the legs. */
const PULL: Plan = {
  time: 0.84, beside: [0.0, 1.5, 0.5],
  hip: { a: 0, b: 0.97, via: [[0, 0.24, 1.44], [0.02, 0.86, 1.2], [0.05, 1.0, 0.82]] }, near: { a: 0, b: 0.95, via: [[0.1, -0.35, 1.55], [0.12, 0.28, 1.5], [0.24, 0.86, 1.06], [0.42, 0.55, 0.74]] }, far: { a: 0.06, b: 0.99, via: [[-0.1, -0.4, 1.6], [-0.12, 0.1, 1.6], [0, 0.84, 1.12], [0.36, 0.55, 0.7]] },
  hold: { a: 0, b: 0.97, via: [[0.24, 0.76, 1.08], [0.24, 0.78, 1.06], [0.3, 0.84, 0.98]] }, reach: { a: 0, b: 0.95, via: [[-0.2, 0.76, 1.08], [-0.2, 0.78, 1.06], [0.0, 0.88, 0.86]] }, bow: [[0.3, 0.5, 0.1, 1.2], [0.56, 0.85, 0.1, 1.0], [0.82, 0.35, 0, 0.3], [1, 0, 0, 0]],
};

/** One hand on the wheel, the other on the throttle. At speed whoever drives stands up and lets the knees take the waves. */
export class Boat extends Craft {
  plan = IN; also = [OTHER]; swim = PULL; gaze = -0.12; wet = true;
  private readonly hands = new Hands(WHEEL_AT, [0.35, PI - 0.45], 1.2); private turn2 = 0; private throw = 0; private stands = 0; private readonly knees = new Spring(); private readonly fore = new Spring(); private readonly side = new Spring(); private hit = 0;
  constructor(m: Model, private o: { helm: THREE.Object3D; lever: THREE.Object3D; motor: THREE.Object3D; flag: THREE.Object3D }) { super(m); this.hands.off[0] = 1; }
  reset(_f: Feel) { this.hands.reset(); this.turn2 = this.throw = this.stands = 0; for (const s of [this.knees, this.fore, this.side]) s.set(0); }

  move(f: Feel, dt: number, V: Vehicle, q: Drive) {
    const o = this.o, h = V.hull;
    this.hands.update(2.4 * (f.steer / (abs(f.steer) + 0.22)), dt); this.turn2 = this.hands.turn; o.helm.rotation.x = -this.turn2; o.motor.rotation.y = -f.steer * 0.7;
    const gas = !V.live ? 0 : q.fwd < 0 ? -0.55 : q.fwd * (q.boost ? 1 : 0.62); this.throw += (gas - this.throw) * lag(dt, 0.08); o.lever.rotation.z = 0.25 - this.throw * 0.75;
    o.motor.rotation.z = V.live ? 0.02 * sin(f.t * 60) * (h ? min(1, 0.3 + h.rev) : 1) * 0.4 : 0;
    // The flag streams back with speed.
    o.flag.rotation.y = PI / 2 + 0.35 * sin(f.t * (3 + abs(f.v) * 0.6)) * (1 - 0.6 * soft(4, 16, abs(f.v))); o.flag.rotation.z = 0.05 * sin(f.t * 7);
    const want = V.live && (abs(f.v) > 11.5 || (this.stands > 0.5 && abs(f.v) > 8)) ? 1 : 0; this.stands += (want - this.stands) * lag(dt, 0.2);
    this.frame.take(this.model.root);
  }

  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, k = soft(0, 1, this.stands), fast = soft(5, 20, abs(f.v));
    // Waves come up from below: the knees give, the trunk stays where it was.
    this.knees.v += f.kick * mix(0.22, 0.75, k);
    const give = clamp(this.knees.to(0, mix(2.4, 1.5, k), mix(0.45, 0.42, k), dt), -mix(0.03, 0.2, k), mix(0.05, 0.06, k)), fore = this.fore.to(clamp(-f.a * 0.012 + f.pitch * 0.35, -0.14, 0.16), 1.6, 0.5, dt), out = this.side.to(clamp(f.c * 0.006 - f.roll * 0.2, -0.14, 0.14), 1.4, 0.5, dt);
    s.hip(mix(0.03, 0.12, k) - fore * 0.3 * k, mix(0.668, FLOOR + 0.84, k) + give, Z + out * 0.25); p.seat = true;
    p.lean = mix(0.02, 0.2, k) + fore * (1 - 0.3 * k) - give * mix(1.2, 0.8, k) + 0.03 * fast; p.hips[1] = -0.08 * (1 - k); p.spine[1] = 0.05 * (1 - k);
    p.chest[2] = out * 1.2 - f.roll * 0.35; p.spine[2] = out * 0.5 - f.roll * 0.2; p.hips[2] = -f.roll * 0.2 * k; p.twist = -0.06 + clamp(this.turn2 * 0.05, -0.1, 0.1);
    // Feet: under the dashboard, or wide apart and firm.
    s.foot(0, mix(0.62, 0.26, k), FLOOR + 0.075, Z + mix(0.12, 0.2, k), 0.12 * (1 - k), 0.06 + 0.14 * k); s.foot(1, mix(0.56, 0.02, k), FLOOR + 0.075, Z - mix(0.12, 0.17, k), 0.12 * (1 - k), 0.06 + 0.2 * k); p.knee[0] = p.knee[1] = 0.1;
    this.floor = FLOOR;
    // The left hand on the wheel, the right one on the lever, or on the horn beside the dials.
    this.hands.hold(s);
    const t = 0.25 - this.throw * 0.75; s.hand(0, LEVER.x - sin(t) * LEVER.l, LEVER.y + cos(t) * LEVER.l, LEVER.z - 0.025).bar(0, 0, 0, -1); p.grip[0] = 0.86;
    this.hit += ((f.horn < 0.45 ? 1 : 0) - this.hit) * lag(dt, 0.05);
    if (this.hit > 0.01) { const h = p.hands[0], e = this.hit; h[0] = mix(h[0], 0.8, e); h[1] = mix(h[1], 0.75, e); h[2] = mix(h[2], 0.62, e); p.grip[0] = mix(p.grip[0], 0.9, e); p.point[0] = e; }
    this.within(s); this.holds(s, 0.55);
    this.head(f, s, dt, { down: 0.02 + 0.03 * fast, level: 0.8 });
  }
}
void max;
