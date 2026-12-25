import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Cycle } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring } from './feel';
import type { Plan } from './transit';

const { sin, max, min, abs, PI } = Math;
const LAMP = 1, GLOSS = 10, TAIL = 11, GLOW = 12, TYRE = 0x1c1c1e, STEEL = 0xb9bec2, DARK = 0x2c3135, BLACK = 0x17191b, GREEN = 0x9be37a, RED = 0xd31f36;
/** Top of the deck, and the joint the bars turn in. */
const DECK = 0.202, FORK = { x: 0.42, y: 0.34 };

export function scooter(): Model {
  const m = blank(), S = new Shape();
  // Deck with rounded ends and grip tape, the neck that carries the bars, a fender with the tail light.
  S.tube([[-0.43, 0.165, 0], [-0.4, 0.165, 0], [0.24, 0.165, 0], [0.3, 0.17, 0]], [[0.07, 0.022], [0.095, 0.032], [0.095, 0.032], [0.06, 0.03]], 12, DARK); S.box(-0.075, 0.1985, 0, 0.62, 0.008, 0.172, 0x474d52); for (const z of [0.093, -0.093]) S.box(-0.075, 0.168, z, 0.6, 0.014, 0.006, GREEN, GLOSS);
  S.tube([[0.26, 0.172, 0], [0.36, 0.24, 0], [0.405, 0.35, 0]], [[0.042, 0.03], [0.036, 0.034], [0.034, 0.034]], 9, GREEN, GLOSS);
  for (let i = 0; i < 6; i++) { const a = 0.55 + i * 0.36, b = a + 0.36, q = (t: number, z: number): number[] => [-0.48 + Math.cos(t) * 0.143, 0.12 + sin(t) * 0.143, z]; S.quad(q(a, 0.034), q(b, 0.034), q(b, -0.034), q(a, -0.034), GREEN, GLOSS, true); }
  S.box(-0.622, 0.2, 0, 0.018, 0.04, 0.055, RED, TAIL);
  m.root.add(solid(S));
  const F = new Shape();
  F.tube([[0.07, -0.2, 0.034], [0.055, -0.06, 0.034]], [0.012, 0.014], 6, DARK); F.tube([[0.07, -0.2, -0.034], [0.055, -0.06, -0.034]], [0.012, 0.014], 6, DARK); F.box(0.05, -0.05, 0, 0.05, 0.03, 0.09, DARK);
  F.tube([[0.04, -0.06, 0], [0, 0.04, 0], [-0.095, 0.7, 0]], [0.026, 0.026, 0.021], 9, GREEN, GLOSS); F.cylZ(0.002, 0.045, 0, 0.034, 0.075, 10, DARK);
  F.tube([[-0.112, 0.718, 0.245], [-0.1, 0.716, 0], [-0.112, 0.718, -0.245]], [0.013, 0.014, 0.013], 7, BLACK); for (const s of [1, -1]) { F.tube([[-0.109, 0.7178, s * 0.125], [-0.1125, 0.718, s * 0.25]], [0.0185, 0.0175], 8, BLACK); F.tube([[-0.095, 0.712, s * 0.1], [-0.07, 0.695, s * 0.13], [-0.085, 0.692, s * 0.225]], [0.006, 0.005, 0.0045], 5, STEEL); }
  F.box(-0.045, 0.62, 0, 0.05, 0.055, 0.055, 0xfff4d8, LAMP); F.box(-0.085, 0.748, 0, 0.085, 0.018, 0.065, DARK); F.box(-0.09, 0.7585, 0, 0.066, 0.004, 0.05, 0x4fd0ff, GLOW); F.box(-0.115, 0.735, 0.1, 0.012, 0.016, 0.026, 0xf08a24, GLOSS);
  const wheel = () => { const W = new Shape(); W.wheel(0, 0, 0, 0.12, 0.05, 20, TYRE, 0x2f3438); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; for (const z of [0.0385, -0.0385]) W.beam([0, 0, z], [Math.cos(a) * 0.066, sin(a) * 0.066, z], 0.014, 0xb9bec2); } return W; };
  const fork = part(m.root, F, FORK.x, FORK.y), w1 = part(fork, wheel(), 0.07, -0.22), w2 = part(m.root, wheel(), -0.48, 0.12); m.steer.push(fork);
  m.wheels.push({ o: w1, r: 0.12 }, { o: w2, r: 0.12 });
  const K = new Shape(); K.tube([[0, 0, 0], [-0.02, -0.155, -0.075]], [0.008, 0.007], 5, STEEL);
  const stand = part(m.root, K, -0.12, 0.148, -0.085);
  new Scooter(m, { fork, stand });
  return m;
}

/** The far foot goes onto the deck, the near one stays on the ground: it will push off. */
const ON: Plan = {
  time: 0.42, beside: [-0.1, 0.3, 0.2], land: [-0.05, 0.42, 0.5, [0.05, 0.28]],
  hip: { a: 0.05, b: 0.95 }, near: { a: 0, b: 0.35 }, lift: { a: 0.55, b: 0.95 }, far: { a: 0.25, b: 0.85, via: [[-0.02, 0.42, 0.12]] },
  hold: { a: 0, b: 0.5 }, reach: { a: 0.05, b: 0.62, via: [[0.2, 1.08, 0.05]] }, bow: [[0.3, 0.16, 0.08, 0.2], [1, 0, 0, 0]],
};
/** The same foot comes round behind the back wheel, without haste. */
const ROUND: Plan = { ...ON, time: 0.5, far: { a: 0.18, b: 0.92, via: [[-0.42, 0.34, 0.2], [-0.38, 0.4, 0.02]] }, hold: { a: 0, b: 0.4 }, reach: { a: 0, b: 0.45, via: [[0.22, 1.1, 0.08]] }, bow: [[0.4, 0.24, 0.05, 0.1], [1, 0, 0, 0]] };

/** An electric scooter. One foot pushes off, then both stand on the deck, one behind the other, and the knees do the rest. */
export class Scooter extends Cycle {
  plan = ON; also = [ROUND]; gaze = -0.18; brow = [0.04, 0.2] as const;
  private readonly bob = new Spring(); private readonly fore = new Spring(); private readonly nose = new Spring(); private readonly side = new Spring(); private readonly crouch = new Spring();
  private bend = 0; private kick = 0;

  constructor(m: Model, private o: { fork: THREE.Object3D; stand: THREE.Object3D }) { super(m); this.foot = 0; for (const l of this.legs) { l.back = -0.46; l.ahead = 0.24; l.pace = 0.22; } }
  reset(f: Feel) { super.reset(f); for (const s of [this.bob, this.fore, this.nose, this.side, this.crouch]) s.set(0); this.kick = 0; }

  move(f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    this.slip = f.air > 0.02 ? 0 : 0.6 * soft(0.7, 1, f.brake) * soft(4, 8, f.v);
    const R = this.model.root, v = f.v, a = abs(v), still = f.live && (this.slow(f) || this.walks(f)), leg = this.legs[this.foot], ds = this.foot ? -1 : 1;
    if (f.live) { if (still) leg.send(true, 0.22, 0.03, 0.05); else if (leg.down && f.air > 0.02) leg.send(false, 0.14, 0.03, 0.02); else if (leg.down && (f.gas > 0.1 ? v > 2.3 || f.going > 0.9 : v > 1.3)) leg.send(false, 0.28, 0.07, 0.03); }
    this.rest += ((still ? 1 : f.live ? 0 : 1) - this.rest) * lag(dt, still ? 0.13 : 0.14);
    this.kick += ((leg.down && !still ? 1 : 0) - this.kick) * lag(dt, 0.07);
    this.prop += ((f.live ? 0 : 1) - this.prop) * lag(dt, f.live ? 0.05 : 0.09);
    const lift = this.nose.to(f.air > 0.02 ? clamp(f.vy * 0.05, -0.12, 0.2) : clamp(f.a * 0.002, -0.02, 0.012), 3.6, 0.6, dt), wob = (0.03 * sin(f.t * 4.3) + 0.02 * sin(f.t * 7.1 + 1)) * soft(0.4, 1.2, a) * (1 - soft(2, 6, a)) * (f.live ? 1 : 0);
    this.tilt = ds * 0.045 * leg.low * this.rest - 0.13 * this.prop * (1 - leg.low) + wob * 0.4;
    R.position.y += max(0, lift) * 0.35 + f.bump * 0.4; R.rotation.x += this.tilt; R.rotation.z += lift;
    this.frame.take(R);
    this.bend = f.steer + wob + (f.live ? 0 : 0.5 * this.prop); this.o.fork.rotation.y = this.bend;
    this.o.stand.rotation.set(0, 0, 1.38 * (1 - this.prop));
  }

  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, a = abs(f.v), fast = soft(5, 12, a), { rest, kick } = this, ds = this.foot ? -1 : 1, leg = this.legs[this.foot], front = this.foot ? 0 : 1, lean = f.roll + this.tilt, air = f.air > 0.03 ? 1 : 0;
    // The deck jumps, the hips do not: the knees take it. Down after a hop they give way and come up again.
    if (f.down === 0) this.bob.v -= min(3.4, f.hit * 0.62);
    this.bob.x = clamp(this.bob.x - f.jolt * 0.9 - f.bump * 0.3, -0.2, 0.05);
    const bob = clamp(this.bob.to(air ? -0.05 + 0.045 * soft(1.5, 3.4, abs(f.vy)) : 0, air ? 4 : 2.3, 0.5, dt), -0.24, 0.035), fore = this.fore.to(clamp(f.a * 0.011 - f.brake * 0.055, -0.13, 0.07), 2.2, 0.62, dt), into = this.side.to(clamp(-lean * 0.1, -0.05, 0.05), 2, 0.7, dt), low = this.crouch.to(0.035 + 0.03 * fast + 2.4 * f.rough + (f.flat ? 0.03 : 0) + 0.05 * f.brake, 1.8, 0.8, dt);
    const both = 1 - max(rest, kick); // weight on two feet
    s.hip(mix(mix(-0.075, 0.03, kick), -0.02, rest) + fore, DECK + 0.905 - low + bob - 0.06 * kick, -into + ds * (0.1 * rest + 0.05 * kick));
    p.seat = true;
    p.lean = mix(0.07 + 0.1 * fast, 0.05, rest) + (fore > 0 ? 1.6 * fore : -2 * fore) + 0.24 * kick - bob * 0.9 + low * 0.5;
    // Hips turned a little to the side of the foot behind, shoulders square to the bars.
    p.hips[0] = -ds * 0.24 * both; p.spine[0] = ds * 0.1 * both; p.twist = clamp(this.bend * 0.4, -0.3, 0.3); p.hips[2] = -lean * 0.1 - ds * 0.08 * rest; const ease = both * soft(1, 4, a), shift = 0.035 * (sin(f.t * 0.9) + 0.5 * sin(f.t * 2.1 + 1)) * ease; p.chest[2] = -lean * 0.3 - this.tilt * 0.6 - shift; p.spine[2] = -lean * 0.12 + 1.6 * shift; p.hips[2] -= 0.5 * shift; p.lean += 0.02 * sin(f.t * 1.4) * ease; // whoever stands on a deck shifts about on it
    p.shrug[0][0] = p.shrug[1][0] = 0.02 - bob * 0.5; p.elbow[0] = p.elbow[1] = 0.1 + 0.2 * fast;
    this.bars(s, this.bend, FORK.x, FORK.y, -0.1105, 0.7175, 0.188, 0.028, 0, -1);
    p.thumb[0] = 0.75 * soft(0.1, 0.5, f.gas); if (f.horn < 0.3) p.thumb[1] = 1; p.point[0] = p.point[1] = 0.6 * f.brake;
    // Feet: one ahead, the other behind it across the deck, or on the ground beside it.
    this.floor = null;
    const z = 0.03;
    s.foot(front as 0 | 1, 0.09, DECK + 0.075, -ds * z, 0, 0.04); p.knee[front] = 0.05 + (lean * -ds > 0 ? 0.1 : 0);
    AT[0] = -0.235; AT[1] = DECK + 0.075; AT[2] = ds * (z + 0.005);
    leg.update(dt, this.frame, this.ground, AT, 0, 0.62, f.v < -0.1 ? -0.05 : 0.04, ds * 0.215, 0.1, f.v);
    s.foot(this.foot, leg.at[0], leg.at[1], leg.at[2], leg.toe, leg.out); p.edge[this.foot] = leg.edge; p.knee[this.foot] = 0.1; if (leg.floor !== null) this.floor = leg.floor;
    this.within(s); this.holds(s);
    this.head(f, s, dt, { down: 0.05 });
  }
}
const AT: [number, number, number] = [0, 0, 0];
