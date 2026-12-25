import * as THREE from 'three';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Sketch } from '../../anim/modes';
import type { V3 } from '../../anim/rig';
import type { Drive, Vehicle } from '../vehicles';
import { ball, Cycle } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring, wrap } from './feel';
import type { Plan } from './transit';

const { sin, cos, min, max, abs, PI } = Math, TAU = PI * 2;
const LAMP = 1, GLOSS = 10, TAIL = 11, TYRE = 0x1c1c1e, STEEL = 0xb9bec2, DARK = 0x2c3135, BLACK = 0x17191b, SKY = 0x5fb8e2;

/** Middle of the cranks, their length, how far out the pedals are; the saddle; where the fork turns. */
const HUB = { x: -0.08, y: 0.31, r: 0.17, z: 0.142 }, SADDLE = { x: -0.25, y: 1.09 }, FORK = { x: 0.42, y: 0.8 };
/** Metres for one turn of the pedals in each gear, and the pace in turns a second at which a rider changes up or down. */
const GEARS = [1.9, 3.1, 4.6, 6.6, 7.8], FAST = 1.47, SLOW = 0.86;

export function bike(): Model {
  const m = blank(), S = new Shape(), f = SKY;
  // Frame: two tubes that one can step over, seat tube, stays, saddle.
  S.tube([[HUB.x, HUB.y, 0], [0.35, 0.8, 0]], [0.03, 0.026], 8, f, GLOSS); S.tube([[-0.13, 0.5, 0], [0.33, 0.86, 0]], [0.02, 0.02], 7, f, GLOSS); S.tube([[0.375, 0.74, 0], [0.335, 0.9, 0]], [0.028, 0.028], 8, f, GLOSS);
  S.tube([[HUB.x, 0.3, 0], [-0.21, 0.88, 0]], [0.024, 0.02], 8, f, GLOSS); S.tube([[-0.21, 0.85, 0], [-0.235, 0.98, 0]], [0.013, 0.013], 6, STEEL); S.cylZ(HUB.x, HUB.y, 0, 0.032, 0.09, 10, STEEL);
  for (const s of [0.05, -0.05]) { S.tube([[-0.53, 0.34, s], [HUB.x, 0.31, s * 0.6]], [0.012, 0.014], 5, f, GLOSS); S.tube([[-0.53, 0.34, s], [-0.18, 0.8, s * 0.4]], [0.01, 0.012], 5, f, GLOSS); }
  S.ball(-0.27, 0.99, 0, 0.14, 0.045, 0.085, 12, BLACK); S.ball(-0.15, 0.985, 0, 0.12, 0.03, 0.035, 10, BLACK); for (const s of [0.045, -0.045]) S.hoop(-0.33, 0.93, s, 0.028, 0.012, 8, STEEL, STEEL);
  // Chain, its guard and the little wheel at the back.
  for (const y of [0.075, -0.075]) S.beam([HUB.x, HUB.y + y, 0.058], [-0.53, 0.34 + y * 0.45, 0.058], 0.011, 0x55595c); S.cylZ(-0.53, 0.34, 0.058, 0.036, 0.012, 12, 0x6c7174);
  S.quad([-0.45, 0.432, 0.071], [0.02, 0.44, 0.071], [0.02, 0.36, 0.071], [-0.45, 0.375, 0.071], f, GLOSS, true); S.quad([-0.45, 0.432, 0.05], [0.02, 0.44, 0.05], [0.02, 0.44, 0.071], [-0.45, 0.432, 0.071], f, GLOSS, true);
  S.box(-0.875, 0.64, 0, 0.03, 0.07, 0.1, 0xe02020, TAIL); S.box(-0.85, 0.64, 0, 0.03, 0.02, 0.03, DARK);
  const fender = (cx: number, cy: number, a0: number, a1: number, n: number, P: Shape) => { for (let i = 0; i < n; i++) { const q = (k: number): [number, number] => { const a = a0 + ((a1 - a0) * k) / n; return [cx + cos(a) * 0.373, cy + sin(a) * 0.373]; }, [x0, y0] = q(i), [x1, y1] = q(i + 1); for (const [u, v] of [[0.034, 0.012], [0.012, -0.012], [-0.012, -0.034]]) { const e = (z: number) => (abs(z) > 0.02 ? 0.008 : 0), p = (x: number, y: number, z: number) => { const l = Math.hypot(x - cx, y - cy); return [x - ((x - cx) / l) * e(z), y - ((y - cy) / l) * e(z), z]; }; P.quad(p(x0, y0, u), p(x1, y1, u), p(x1, y1, v), p(x0, y0, v), f, GLOSS, true); } } };
  fender(-0.53, 0.34, 0.5, 3.35, 9, S); S.tube([[-0.53, 0.34, 0.055], [-0.89, 0.42, 0.034]], [0.004, 0.004], 4, STEEL);
  m.root.add(solid(S));

  const F = new Shape();
  for (const s of [0.045, -0.045]) F.tube([[0.11, -0.46, s], [0.02, -0.02, s * 0.7]], [0.012, 0.014], 6, f, GLOSS);
  F.tube([[0.03, -0.05, 0], [-0.03, 0.27, 0]], [0.02, 0.016], 7, STEEL); F.tube([[-0.13, 0.303, 0.33], [-0.03, 0.28, 0.16], [-0.02, 0.27, 0], [-0.03, 0.28, -0.16], [-0.13, 0.303, -0.33]], [0.0125, 0.012, 0.012, 0.012, 0.0125], 7, DARK);
  for (const s of [1, -1]) { F.tube([[-0.075, 0.2925, s * 0.222], [-0.133, 0.304, s * 0.342]], [0.0175, 0.0165], 8, BLACK); F.tube([[-0.05, 0.283, s * 0.2], [-0.035, 0.27, s * 0.23], [-0.066, 0.272, s * 0.31]], [0.006, 0.005, 0.0045], 5, STEEL); } // grips, and brake levers in reach of the fingers
  fender(0.11, -0.46, -0.1, 2.5, 8, F);
  const bx = 0.2, bw = 0.17, bh = 0.2; // basket
  for (const s of [bw, -bw]) F.box(bx, 0.13, s, 0.26, bh, 0.012, 0x4a5054); for (const s of [0.13, -0.13]) F.box(bx + s, 0.13, 0, 0.012, bh, bw * 2, 0x4a5054); F.box(bx, 0.03, 0, 0.26, 0.012, bw * 2, 0x4a5054); F.tube([[0.33, 0.23, bw], [0.33, 0.23, -bw], [0.07, 0.23, -bw], [0.07, 0.23, bw], [0.33, 0.23, bw]], [0.009, 0.009, 0.009, 0.009, 0.009], 5, DARK, 0, false);
  F.ball(0.14, -0.06, 0, 0.045, 0.045, 0.045, 8, 0xfff4d8, LAMP);
  F.ball(-0.045, 0.312, -0.178, 0.027, 0.02, 0.027, 10, 0xd7b45a, GLOSS, -0.2, 1); F.cylZ(-0.042, 0.296, -0.178, 0.012, 0.02, 6, STEEL); // bell
  const fork = part(m.root, F, FORK.x, FORK.y), hoop = () => { const H = new Shape(); H.hoop(0, 0, 0, 0.34, 0.022, 24, TYRE, 0xc4c9cc); H.box(0.2, 0, 0.012, 0.05, 0.022, 0.006, 0xf2a33a); H.box(-0.2, 0, -0.012, 0.05, 0.022, 0.006, 0xf2a33a); return H; };
  m.steer.push(fork);
  const w1 = part(fork, hoop(), 0.11, -0.46), w2 = part(m.root, hoop(), -0.53, 0.34);
  m.wheels.push({ o: w1, r: 0.34 }, { o: w2, r: 0.34 });
  const R = new Shape(); R.beam([0, 0, 0], [-0.036, 0.006, -0.012], 0.009, STEEL); R.ball(-0.04, 0.006, -0.014, 0.009, 0.007, 0.011, 6, STEEL);
  const lever = part(fork, R, -0.05, 0.301, -0.2);

  const C = new Shape(); C.cylZ(0, 0, 0.058, 0.088, 0.01, 18, 0x8f9497); C.cylZ(0, 0, 0.066, 0.05, 0.008, 12, DARK); C.cylZ(0, 0, 0, 0.018, 0.19, 8, STEEL);
  for (const s of [1, -1]) C.tube([[0, 0, s * 0.084], [HUB.r * s, 0, s * 0.092]], [[0.016, 0.009], [0.012, 0.008]], 6, STEEL, GLOSS);
  const crank = part(m.root, C, HUB.x, HUB.y), pedals = [1, -1].map((s) => { const P = new Shape(); P.box(0, 0, 0, 0.095, 0.018, 0.085, BLACK); P.cylZ(0, 0, -s * 0.045, 0.007, 0.09, 6, STEEL); for (const x of [0.046, -0.046]) P.box(x, 0, 0, 0.006, 0.014, 0.06, 0xf2a33a); return part(crank, P, HUB.r * s, 0, s * HUB.z); });
  const K = new Shape(); K.tube([[0, 0, 0], [0, -0.245, -0.045], [0.03, -0.253, -0.055]], [0.01, 0.009, 0.007], 6, DARK);
  const stand = part(m.root, K, -0.235, 0.27, -0.055);
  new Bike(m, { fork, crank, pedals, stand, lever, wheels: [w1, w2] });
  return m;
}

interface Parts { fork: THREE.Object3D; crank: THREE.Object3D; pedals: THREE.Object3D[]; stand: THREE.Object3D; lever: THREE.Object3D; wheels: THREE.Object3D[] }

/** Beside it with a hand on the bars, a leg swings over the back wheel, down onto the saddle. */
const ON: Plan = {
  time: 0.62, beside: [-0.02, 0.44, 0.3], land: [-0.1, 0.47, 1, [0.07, 0.3]],
  hip: { a: 0.08, b: 0.92, via: [[-0.04, 0.95, 0.36], [-0.06, 0.99, 0.2]] },
  near: { a: 0.02, b: 0.3 }, lift: { a: 0.7, b: 1 }, far: { a: 0.12, b: 0.9, via: [[-0.62, 0.62, 0.44], [-0.72, 1.12, 0.06], [-0.42, 0.86, -0.32]] },
  hold: { a: 0, b: 0.26 }, reach: { a: 0.02, b: 0.4, via: [[0.22, 1.12, 0.2]] },
  bow: [[0.18, 0.2, 0.08, 0.25], [0.5, 0.42, 0.24, 0.12], [0.8, 0.16, 0.05, 0], [1, 0, 0, 0]],
};
/** The frame is low in the middle: the leg goes through there, the trunk stays up. */
const THROUGH: Plan = {
  ...ON, time: 0.56, far: { a: 0.12, b: 0.86, via: [[0.12, 0.42, 0.36], [0.19, 0.66, 0.1], [0.17, 0.52, -0.17]] }, hip: { a: 0.08, b: 0.94, via: [[-0.08, 0.93, 0.36], [-0.08, 0.95, 0.18]] },
  reach: { a: 0.05, b: 0.5, via: [[0.24, 1.14, 0.18]] }, bow: [[0.2, 0.1, 0.1, 0.3], [0.5, 0.1, 0.2, 0.12], [0.8, 0.05, 0.04, 0], [1, 0, 0, 0]],
};

/** A city bike and whoever pedals it. */
export class Bike extends Cycle {
  plan = ON; also = [THROUGH]; gaze = -0.31; brow = [0.02, 0.21] as const;
  /** Angle of the right pedal, from ahead over the top, and how fast it turns. */
  private q = 0.75; private spin = 0; private gear = 0; private dev = GEARS[0];
  /** Out of the saddle, 0 to 1; how long it has been worth it; the bike rocks under them. */
  private up = 0; private effort = 0; private rock = 0;
  /** The body above the hips; the hips above the saddle; the bike under them. */
  private readonly bob = new Spring(); private readonly sag = new Spring(); private readonly fore = new Spring(); private readonly yaw = new Spring(); private readonly nose = new Spring();
  private skid = 0; private side = 1; private bend = 0; private push = 0; private wob = 0;
  private readonly foots: [V3, V3] = [[0, 0, 0], [0, 0, 0]]; private readonly toes: [number, number] = [0, 0];

  constructor(m: Model, private o: Parts) { super(m); for (const l of this.legs) { l.back = -0.3; l.ahead = 0.28; l.pace = 0.2; } }

  reset(f: Feel) { super.reset(f); for (const s of [this.bob, this.sag, this.fore, this.yaw, this.nose]) s.set(0); this.up = this.effort = this.rock = this.spin = this.skid = this.push = 0; this.gear = 0; }

  move(f: Feel, dt: number, V: Vehicle, q: Drive) {
    const R = this.model.root, v = f.v, a = abs(v), lean = f.roll;
    // The foot goes down as it comes to rest, and up again when it goes on.
    const slow = this.slow(f), walks = this.walks(f), still = f.live && (slow || walks), other = this.legs[1 - this.foot], leg = this.legs[this.foot];
    if (f.live && !leg.down && !other.down && !leg.moving) this.foot = lean > 0.035 ? 0 : lean < -0.02 ? 1 : this.foot;
    if (f.live) {
      if (still) leg.send(true, 0.26, 0.03, 0.1); else if (leg.down && (f.gas > 0.1 ? v > 0.55 || f.going > 0.1 : v > 1.3)) leg.send(false, 0.34, 0.07, 0.05);
      if (walks && a > 0.05) other.send(true, 0.24, 0.05, 0.08); else if (!walks) other.send(false, 0.3, 0.05, 0.06);
    }
    this.rest += ((still ? 1 : f.live ? 0 : 1) - this.rest) * lag(dt, still ? 0.13 : 0.16);
    this.prop += ((f.live ? 0 : 1) - this.prop) * lag(dt, f.live ? 0.05 : 0.09);

    // Pedals. The gear follows the pace; the feet stop where the bike leans over or there is nothing to do.
    const push = f.live && f.gas > 0.15 && v > -0.2 && f.air < 0.05 && abs(lean) < 0.44 && !still;
    this.push += ((push ? 1 : 0) - this.push) * lag(dt, 0.12);
    const pace = v / GEARS[this.gear]; if (pace > FAST && this.gear < GEARS.length - 1) this.gear++; else if (pace < SLOW && this.gear > 0 && v < GEARS[this.gear] * SLOW) this.gear--;
    this.dev += (GEARS[this.gear] - this.dev) * lag(dt, 0.1);
    if (push) this.spin += (-(TAU * v) / this.dev - this.spin) * lag(dt, 0.07);
    else {
      // Level, right foot ahead; in a bend the outer one down; with a foot on the ground the other one ready to push off.
      const down = leg.down || this.rest > 0.4, goal = down ? (this.foot ? 0.75 : PI + 0.75) : abs(lean) > 0.14 ? (lean < 0 ? -PI / 2 : PI / 2) : 0, h = min(dt, 0.05);
      this.spin += (wrap(goal - this.q) * 95 - this.spin * 17) * h;
    }
    this.q += this.spin * dt;

    // Out of the saddle: to get going with everything there is, now and then on the way, and uphill.
    const hard = push && ((f.flat && v > 1.5) || (f.pitch > 0.07 && v < 7));
    this.effort = hard ? this.effort + dt : max(0, this.effort - 2 * dt);
    const stands = hard && f.pitch < 0.07 ? this.effort < 3.2 || (this.effort - 3.2) % 9 > 6.4 : hard;
    this.up += ((stands ? 1 : 0) - this.up) * lag(dt, stands ? 0.13 : 0.16);
    this.rock += (-0.105 * cos(this.q) * this.up * soft(0.5, 3, v) - this.rock) * lag(dt, 0.03);
    // Slow bikes wobble.
    this.wob = (0.05 * sin(f.t * 5.1) + 0.035 * sin(f.t * 8.3 + 1)) * soft(0.4, 1.2, a) * (1 - soft(1.6, 4.5, a)) * (f.live ? 1 : 0);

    // A locked back wheel swings out to one side.
    const locks = f.brake > 0.6 && v > 1.2 && f.air < 0.02 && (this.skid > 0.05 || v > 4.2);
    if (locks && this.skid < 0.05) this.side = abs(f.hand) > 0.2 ? Math.sign(f.hand) : f.t % 2 < 1 ? 1 : -1;
    this.skid += ((locks ? 1 : 0) - this.skid) * lag(dt, locks ? 0.11 : 0.09); this.slip = this.skid;
    const out = this.yaw.to(this.side * 0.3 * (locks ? 1 : 0) * soft(1, 5, v), 1.7, 0.75, dt);

    const lift = this.nose.to(f.air > 0.02 ? clamp(f.vy * 0.045, -0.1, 0.24) : 0, 3.4, 0.6, dt), ready = this.foot ? -1 : 1;
    this.tilt = this.rock + this.wob * 0.5 + ready * 0.1 * leg.low * this.rest - 0.075 * this.prop * (1 - leg.low) + 0.3 * out * 0.3;
    // Turned about the front wheel, so that only the back one slides; nose up about the back one.
    const c = cos(out), n = sin(out), y0 = V.yaw + PI / 2, X = 0.53 * (1 - c), Z = 0.53 * n;
    R.position.x += X * cos(y0) + Z * sin(y0); R.position.z += -X * sin(y0) + Z * cos(y0); R.position.y += max(0, lift) * 0.4 + f.bump * 0.35;
    R.rotation.set(R.rotation.x + this.tilt, R.rotation.y + out, R.rotation.z + lift);
    this.frame.take(R);

    const o = this.o, turn = f.steer - out * 0.8 + this.wob + (f.live ? 0 : 0.42 * this.prop);
    this.bend = turn; o.fork.rotation.y = turn;
    if (this.skid > 0.3) o.wheels[1].rotation.z += (v * dt) / 0.34; // it does not turn: undo what the vehicle has done
    o.crank.rotation.z = this.q; for (const i of [0, 1]) { this.shoe(i as 0 | 1); o.pedals[i].rotation.z = this.toes[i] - this.q; }
    o.stand.rotation.set(-0.22 * this.prop, 0, -1.45 * (1 - this.prop));
    const ring = f.horn < 0.5 ? max(0, sin((f.horn / 0.25) * PI * 1.0)) : 0; o.lever.rotation.set(0, -0.75 * ring, 0);
    void q;
  }
  /** Where the foot of one side stands on its pedal: toes up a little as it pushes down, heel up as it comes round behind. */
  private shoe(i: 0 | 1) {
    const q = this.q + (i ? PI : 0), toe = (this.toes[i] = -0.13 + 0.19 * cos(q - 0.35) - 0.2 * this.up * (0.65 - 0.35 * sin(q)));
    ball(this.foots[i], HUB.x + cos(q) * HUB.r, HUB.y + sin(q) * HUB.r, i ? -HUB.z : HUB.z, toe);
  }

  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, { up, rest, q } = this, a = abs(f.v), fast = soft(5, 12, a), ds = this.foot ? -1 : 1, air = f.air > 0.03 ? 1 : 0, crouch = fast * (0.4 + 0.6 * this.push);
    // The bike goes up and down under a body that would rather stay where it is.
    if (f.down === 0) this.sag.v -= min(3.2, f.hit * 0.42);
    this.bob.x = clamp(this.bob.x - f.jolt * 0.85 - f.bump * 0.12, -0.12, 0.14);
    const bob = this.bob.to(0, 2.8, 0.5, dt), sag = this.sag.to(air ? 0.045 + 0.1 * soft(1, 4, abs(f.vy)) : 0, air ? 4.2 : 2.6, 0.55, dt), fore = this.fore.to(clamp(f.a * 0.014 - f.brake * 0.05, -0.09, 0.06), 2.6, 0.7, dt);
    const beat = sin(q) * this.push, drive = cos(q) * this.push, lean = f.roll + this.tilt, off = max(0, sag) + max(0, bob) * 0.8; // off the saddle
    // Hips: on the saddle, over the pedals, or in front of the saddle with a foot on the ground. When the bike rocks, they stay where they are.
    const X = mix(mix(SADDLE.x + 0.035 * crouch, -0.05, up), 0.055, rest), Y = mix(mix(SADDLE.y, 1.118 + 0.014 * abs(drive), up), 0.925, rest), Z = mix(0.017 * -beat, -this.rock * 1.12 + 0.028 * drive, up) * (1 - rest) + ds * 0.035 * rest;
    s.hip(X + fore + (air ? -0.03 : 0), Y + min(0, sag) * (up + rest) + off, Z);
    p.seat = true;
    p.lean = mix(mix(0.37 + 0.17 * crouch - (this.inside ? 0.17 : 0) /* sitting up one sees one's hands */, 0.53, up), 0.1, rest) + (fore > 0 ? fore : -1.5 * fore) * (1 - rest) - min(0, sag) * 2.2 - min(0, bob) * 1.4 + 0.12 * air + 0.02 * abs(beat);
    // The pelvis drops on the side of the leg that is stretched, the shoulders answer. In a turn the shoulders go with the bars.
    p.hips[2] = (-0.075 * beat * (1 - up) - this.rock * 0.75 * up) * (1 - rest) - lean * 0.12 + ds * 0.07 * rest; p.hips[0] = 0.05 * drive * (1 - rest); p.hips[1] = 0.1 * (1 - up);
    p.chest[2] = 0.065 * beat * (1 - up) - this.rock * 0.95 * up - lean * 0.22 * (1 - rest) - this.tilt * 0.7 * rest; p.spine[2] = p.chest[2] * 0.4;
    p.twist = clamp(this.bend * 0.42, -0.35, 0.35) - 0.04 * drive * up + 0.035 * drive * (1 - up); p.chest[1] = 0.1 + 0.05 * crouch;
    p.shrug[0][0] = p.shrug[1][0] = 0.03 + 0.05 * crouch - min(0, bob) * 0.6; p.elbow[0] = p.elbow[1] = 0.12 * crouch + 0.1 * up;

    this.bars(s, this.bend, FORK.x, FORK.y, -0.106, 0.2985, 0.287, 0.415, -0.082, -0.905);
    // Feet: on the pedals, or down. The knee inside the bend points into it.
    const walk = this.walks(f), n = soft(0.12, 0.5, abs(lean)) * (1 - this.push) * 0.42;
    this.floor = null;
    for (const i of [0, 1] as const) {
      const l = this.legs[i], z = i ? -1 : 1, at = this.foots[i];
      l.update(dt, this.frame, this.ground, at, this.toes[i], 0.02, walk ? 0.04 : 0.09, z * (walk ? 0.2 : 0.255), 0.12, f.v);
      s.foot(i, l.at[0], l.at[1], l.at[2], l.toe, l.out);
      p.edge[i] = l.edge; p.knee[i] = mix(-0.06, 0.12, l.low) + (lean * z > 0 ? n : 0);
      if (l.floor !== null) this.floor = l.floor;
    }
    this.within(s); this.holds(s);
    // The thumb on the bell, fingers over the brakes.
    const ring = f.horn < 0.55 ? 1 : 0; p.thumb[1] = ring; p.point[0] = p.point[1] = 0.55 * f.brake * (1 - ring);
    this.head(f, s, dt, { down: 0.06 - 0.03 * fast });
  }
}
