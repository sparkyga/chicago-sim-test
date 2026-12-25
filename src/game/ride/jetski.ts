import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, hull, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Craft } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring } from './feel';
import type { Plan } from './transit';

const { sin, abs, max, min } = Math;
const LAMP = 1, GLOSS = 10, RED = 0xe4002b, WHITE = 0xf5f4ee, BLACK = 0x1b1d20, SEAT = 0x23272a, STEEL = 0xb9bec2, SKY = 0x5fb8e2;
const PIVOT = { x: 0.5, y: 0.88 }, FLOOR = 0.3;

export function jetski(): Model {
  const m = blank(), S = new Shape();
  hull(S, [[-1.45, -0.16, 0.44, -0.02, 0.5, 0.3], [0, -0.2, 0.46, 0, 0.55, 0.36], [0.9, -0.1, 0.32, 0.12, 0.42, 0.46], [1.55, 0.3, 0.02, 0.36, 0.03, 0.56]], RED, BLACK, 0x24282b, FLOOR);
  for (const s of [1, -1]) { S.box(-0.2, FLOOR + 0.006, s * 0.31, 1.2, 0.012, 0.18, 0x3c4348); for (let i = 0; i < 7; i++) S.box(-0.7 + i * 0.17, FLOOR + 0.015, s * 0.31, 0.03, 0.01, 0.17, 0x55595c); const q = [[-1.42, 0.17, s * 0.487], [0.6, 0.24, s * 0.497], [0.6, 0.29, s * 0.51], [-1.42, 0.21, s * 0.493]]; if (s < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], WHITE, GLOSS); S.ball(-1.42, 0.02, s * 0.3, 0.06, 0.05, 0.05, 8, BLACK); }
  // Seat with a step in it, a tank between the knees, a nose with a stripe, a grip and a step at the back.
  S.tube([[-1.32, 0.5, 0], [-1.0, 0.56, 0], [-0.72, 0.665, 0], [-0.4, 0.655, 0], [-0.05, 0.64, 0], [0.3, 0.63, 0]], [[0.17, 0.13], [0.2, 0.18], [0.2, 0.18], [0.175, 0.17], [0.16, 0.16], [0.15, 0.12]], 14, SEAT); S.tube([[-0.72, 0.848, 0], [-0.4, 0.828, 0], [-0.05, 0.804, 0]], [[0.09, 0.012], [0.085, 0.012], [0.07, 0.012]], 8, 0x3a4045);
  S.tube([[0.2, 0.6, 0], [0.55, 0.66, 0], [0.9, 0.64, 0], [1.2, 0.56, 0], [1.42, 0.47, 0]], [[0.24, 0.18], [0.29, 0.21], [0.27, 0.18], [0.18, 0.12], [0.05, 0.05]], 14, WHITE, GLOSS); S.tube([[0.62, 0.868, 0], [0.9, 0.822, 0], [1.2, 0.682, 0], [1.4, 0.52, 0]], [[0.07, 0.008], [0.075, 0.009], [0.06, 0.008], [0.02, 0.006]], 8, SKY, GLOSS); S.box(1.33, 0.56, 0, 0.06, 0.06, 0.15, 0xfff5dc, LAMP);
  S.tube([[-1.2, 0.66, 0.13], [-1.34, 0.72, 0.1], [-1.34, 0.72, -0.1], [-1.2, 0.66, -0.13]], Array(4).fill(0.014), 6, STEEL, GLOSS); S.box(-1.5, -0.02, 0, 0.14, 0.14, 0.2, BLACK);
  m.root.add(solid(S));
  const F = new Shape(); F.tube([[0.14, -0.2, 0], [0.02, 0.05, 0], [-0.05, 0.14, 0]], [0.06, 0.05, 0.042], 8, BLACK); F.box(-0.045, 0.19, 0, 0.09, 0.06, 0.14, BLACK); F.box(-0.08, 0.215, 0, 0.05, 0.012, 0.1, 0x4fd0ff, 12);
  F.tube([[-0.142, 0.176, 0.385], [-0.05, 0.165, 0.12], [-0.05, 0.165, -0.12], [-0.142, 0.176, -0.385]], [0.0135, 0.015, 0.015, 0.0135], 7, STEEL); for (const s of [1, -1]) { F.tube([[-0.0885, 0.1697, s * 0.23], [-0.1435, 0.1762, s * 0.388]], [0.0195, 0.0185], 8, BLACK); F.tube([[-0.02, 0.16, s * 0.2], [-0.03, 0.158, s * 0.26], [-0.075, 0.164, s * 0.35]], [0.006, 0.006, 0.005], 5, RED); F.tube([[0.1, 0.02, s * 0.16], [0.13, 0.15, s * 0.3]], [0.01, 0.01], 5, BLACK); F.ball(0.13, 0.19, s * 0.33, 0.03, 0.045, 0.075, 9, WHITE, GLOSS); }
  const bars = part(m.root, F, PIVOT.x, PIVOT.y);
  new JetSki(m, bars);
  return m;
}

/** From the side: a hand on the bars, a leg over the seat. Out of the water one comes up over the footwell. */
const IN: Plan = {
  time: 0.58, beside: [-0.35, 1.0, 0.6],
  hip: { a: 0.02, b: 0.94, via: [[-0.42, 0.98, 0.56], [-0.42, 1.08, 0.24]] }, near: { a: 0.08, b: 0.55, via: [[-0.2, 0.62, 0.62]] }, far: { a: 0.2, b: 0.94, via: [[-0.75, 0.7, 0.62], [-0.95, 1.1, 0.12], [-0.5, 0.8, -0.34]] },
  hold: { a: 0, b: 0.4 }, reach: { a: 0.1, b: 0.6 }, bow: [[0.25, 0.4, 0.25, 0.5], [0.6, 0.4, 0.15, 0.15], [1, 0, 0, 0]], down: 0.95,
};
/** The knee high and over the seat in front. */
const KNEE: Plan = {
  ...IN, time: 0.6, far: { a: 0.18, b: 0.92, via: [[-0.36, 0.72, 0.62], [-0.2, 1.14, 0.2], [-0.2, 0.92, -0.26]] }, hip: { a: 0.02, b: 0.94, via: [[-0.46, 1.0, 0.54], [-0.5, 1.12, 0.24]] },
  bow: [[0.25, 0.25, 0.25, 0.5], [0.6, 0.1, 0.25, 0.2], [1, 0, 0, 0]],
};

/** Out of the water: a knee into the footwell, up along the seat, a leg over it. */
const PULL: Plan = {
  time: 0.78, beside: [-0.35, 1.0, 0.6],
  hip: { a: 0, b: 0.96, via: [[-0.42, 0.18, 0.92], [-0.42, 0.72, 0.66], [-0.42, 1.04, 0.36]] }, near: { a: 0, b: 0.62, via: [[-0.3, -0.35, 1.05], [-0.25, 0.46, 0.78]] }, far: { a: 0.12, b: 0.96, via: [[-0.5, -0.4, 1.1], [-0.72, 0.4, 0.86], [-0.95, 1.08, 0.14], [-0.5, 0.8, -0.34]] },
  hold: { a: 0, b: 0.6, via: [[0.0, 0.42, 0.56], [0.02, 0.5, 0.52]] }, reach: { a: 0, b: 0.8, via: [[-0.5, 0.86, 0.1], [-0.5, 0.88, 0.08], [-0.2, 0.95, 0]] }, bow: [[0.3, 0.55, 0.1, 1.0], [0.6, 0.5, 0.1, 0.35], [1, 0, 0, 0]],
};

/** Down behind the bars when it goes fast, up on both legs when the water gets rough, and into the bend with the whole body. */
export class JetSki extends Craft {
  plan = IN; also = [KNEE]; swim = PULL; gaze = -0.17; wet = true;
  private readonly knees = new Spring(); private readonly fore = new Spring(); private readonly lean = new Spring(); private up = 0; private rough = 0; private bend = 0; private shake = 0;
  constructor(m: Model, private bars2: THREE.Object3D) { super(m); }
  reset(_f: Feel) { for (const s of [this.knees, this.fore, this.lean]) s.set(0); this.up = this.rough = this.bend = 0; }

  move(f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    const a = abs(f.v);
    this.rough += (min(1, abs(f.kick) * 1.6) - this.rough) * lag(dt, abs(f.kick) > 0.2 ? 0.15 : 0.9);
    // Up on the legs in chop and in the air; flat out on smooth water one stays down.
    const want = f.live && a > 5 ? max(soft(0.1, 0.45, this.rough), f.air > 0.08 ? 1 : 0) : 0; this.up += (want - this.up) * lag(dt, want > this.up ? 0.12 : 0.3);
    this.shake = 0.012 * sin(f.t * 31) * soft(8, 22, a);
    this.bend += (clamp(f.steer * 0.8, -0.36, 0.36) + this.shake - this.bend) * lag(dt, 0.03); this.bars2.rotation.y = this.bend;
    this.frame.take(this.model.root);
  }

  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, a = abs(f.v), fast = soft(9, 25, a), { up } = this, air = f.air > 0.08 ? 1 : 0, low = fast * (1 - up);
    this.knees.v += f.kick * mix(0.2, 0.7, up);
    const give = clamp(this.knees.to(air ? 0.05 : 0, mix(2.3, 1.7, up), 0.45, dt), -mix(0.02, 0.17, up), 0.09), fore = this.fore.to(clamp(-f.a * 0.01, -0.1, 0.12), 1.8, 0.55, dt), into = this.lean.to(clamp(-f.w * 0.16 - f.hand * 0.12, -0.3, 0.3) * soft(3, 11, a) * (1 - 0.8 * soft(0.12, 0.5, abs(f.roll))) /* where the hull lies over by itself, one stays in line with it */, 2, 0.7, dt);
    s.hip(mix(-0.4 - 0.05 * low, -0.4, up) - fore * 0.5, mix(0.925, 1.075, up) + give, into * 0.55); p.seat = true;
    p.lean = mix(0.2 + 0.4 * low, 0.5, up) + fore * 1.1 - give * 0.9 + (f.flat ? 0.1 * low : 0);
    p.hips[2] = into * 0.4 - f.roll * 0.12; p.spine[2] = into * 0.45 - f.roll * 0.16; p.chest[2] = into * 0.95 - f.roll * 0.36; p.twist = clamp(this.bend * 0.85, -0.42, 0.42) - into * 0.2; /* the outer shoulder follows its grip */ p.chest[1] = 0.1 + 0.08 * low;
    p.shrug[0][0] = p.shrug[1][0] = 0.03 + 0.05 * low; p.elbow[0] = p.elbow[1] = 0.25 * low + 0.15;
    this.bars(s, this.bend, PIVOT.x, PIVOT.y, -0.1155, 0.173, 0.308, 0.33, -0.039, -0.943);
    p.point[0] = 0.7 * soft(0.1, 0.6, f.gas); if (f.horn < 0.35) p.thumb[1] = 1;
    // Feet in the wells, the one outside the bend pushes.
    s.foot(0, mix(0.0, -0.14, up) - into * 0.2, FLOOR + 0.09, 0.3, 0.04, 0.06); s.foot(1, mix(0.0, -0.14, up) + into * 0.2, FLOOR + 0.09, -0.3, 0.04, 0.06);
    p.knee[0] = 0.12 - into * 0.6; p.knee[1] = 0.12 + into * 0.6;
    this.floor = null; this.within(s); this.holds(s);
    this.head(f, s, dt, { down: 0.02, level: 0.85, reach: 1.1 });
  }
}
