import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Cycle, Lamps, Sprung } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring } from './feel';
import type { Plan } from './transit';

const { sin, max, min, abs } = Math;
const LAMP = 1, GLOSS = 10, TAIL = 11, GLOW = 12, TYRE = 0x1c1c1e, STEEL = 0xb9bec2, DARK = 0x2c3135, BLACK = 0x17191b, MINT = 0x9fd6c4, SEAT = 0x7a3b2a, RED = 0xd31f36, AMBER = 0xff9a1f;
const FORK = { x: 0.42, y: 0.65 }, FLOOR = 0.317;

export function moped(): Model {
  const m = blank(), S = new Shape(), c = MINT, body = new THREE.Group();
  m.root.add(body);
  // The back with its two round cheeks, a floor to put the feet on, and a shield before the knees, rolled at its edges.
  S.ball(-0.42, 0.5, 0, 0.47, 0.25, 0.2, 18, c, GLOSS); for (const s of [1, -1]) { S.ball(-0.45, 0.46, s * 0.13, 0.36, 0.19, 0.12, 14, c, GLOSS); S.tube([[-0.2, 0.42, s * 0.235], [-0.45, 0.49, s * 0.249], [-0.68, 0.45, s * 0.225]], [0.006, 0.008, 0.006], 5, STEEL, GLOSS); }
  S.tube([[-0.16, 0.44, 0], [-0.02, 0.34, 0], [0.1, 0.285, 0], [0.36, 0.28, 0], [0.42, 0.33, 0]], [[0.15, 0.1], [0.165, 0.045], [0.17, 0.03], [0.17, 0.03], [0.14, 0.04]], 10, c, GLOSS); S.box(0.17, FLOOR - 0.009, 0, 0.42, 0.016, 0.3, DARK); for (const z of [-0.1, -0.05, 0.05, 0.1]) S.box(0.17, FLOOR, z, 0.4, 0.006, 0.012, 0x4b5257);
  const sheet = (n: number, y0: number, y1: number, w: (t: number) => number, x: (t: number) => number) => { for (let i = 0; i < n; i++) for (let k = -3; k < 3; k++) { const p = (t: number, q: number): number[] => [x(t) - 0.06 * (q / 3) ** 2 + (abs(q) === 3 ? -0.015 : 0), y0 + (y1 - y0) * t, (w(t) * q) / 3], a = i / n, b = (i + 1) / n; S.quad(p(a, k + 1), p(a, k), p(b, k), p(b, k + 1), c, GLOSS, true); } };
  sheet(6, 0.29, 0.985, (t) => 0.17 + 0.075 * sin(min(1, t * 1.35) * 1.5708) - 0.1 * soft(0.78, 1, t), (t) => 0.43 - 0.095 * t + 0.03 * soft(0.3, 0, t));
  for (const s of [1, -1]) S.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0.43 - 0.095 * t + 0.03 * soft(0.3, 0, t) - 0.072, 0.29 + 0.695 * t, s * (0.172 + 0.075 * sin(min(1, t * 1.35) * 1.5708) - 0.1 * soft(0.78, 1, t))]; }), Array(9).fill(0.009), 5, STEEL, GLOSS);
  S.tube([[0.37, 0.4, 0], [0.33, 0.98, 0]], [0.045, 0.045], 9, c, GLOSS); S.box(0.375, 0.71, 0, 0.035, 0.05, 0.1, STEEL);
  // Seat: wide behind, narrow in front, so that a foot reaches the ground.
  S.tube([[-0.8, 0.8, 0], [-0.74, 0.8, 0], [-0.5, 0.795, 0], [-0.34, 0.775, 0], [-0.18, 0.768, 0], [-0.06, 0.745, 0]], [[0.05, 0.025], [0.13, 0.05], [0.158, 0.06], [0.145, 0.055], [0.1, 0.05], [0.045, 0.025]], 12, SEAT); S.tube([[-0.8, 0.765, 0], [-0.45, 0.75, 0], [-0.08, 0.72, 0]], [[0.09, 0.02], [0.15, 0.02], [0.05, 0.02]], 10, DARK);
  S.tube([[-0.78, 0.78, 0.12], [-0.98, 0.79, 0.09], [-0.98, 0.79, -0.09], [-0.78, 0.78, -0.12]], [0.009, 0.009, 0.009, 0.009], 6, STEEL, GLOSS); S.tube([[-0.85, 0.66, 0], [-0.9, 0.655, 0]], [[0.05, 0.05], [0.042, 0.042]], 10, STEEL, GLOSS); S.box(-0.905, 0.655, 0, 0.012, 0.055, 0.07, RED, TAIL); S.box(-0.885, 0.56, 0, 0.01, 0.075, 0.15, 0xe9ecef);
  for (const s of [1, -1]) { S.ball(-0.84, 0.6, s * 0.12, 0.022, 0.022, 0.022, 7, 0xb8651a); S.ball(0.36, 0.84, s * 0.205, 0.022, 0.022, 0.022, 7, 0xb8651a); }
  S.tube([[-0.3, 0.27, 0.17], [-0.62, 0.27, 0.19], [-0.8, 0.29, 0.19]], [0.025, 0.045, 0.04], 9, STEEL, GLOSS); S.cylZ(-0.5, 0.24, 0.1, 0.1, 0.12, 12, DARK);
  body.add(solid(S));
  const lamp = (f: (L: Shape) => void) => { const L = new Shape(); f(L); return part(body, L); };
  const brake = lamp((L) => L.box(-0.908, 0.655, 0, 0.014, 0.06, 0.075, 0xff2418, GLOW)), blink = [-1, 1].map((s) => lamp((L) => { L.ball(-0.84, 0.6, s * 0.12, 0.026, 0.026, 0.026, 8, AMBER, GLOW); L.ball(0.36, 0.84, s * 0.205, 0.026, 0.026, 0.026, 8, AMBER, GLOW); }));
  // Head with lamp, bars and mirrors. It turns; the shield does not.
  const F = new Shape();
  F.tube([[-0.055, 0.3, 0], [-0.095, 0.385, 0]], [0.045, 0.05], 10, c, GLOSS); F.ball(-0.085, 0.425, 0, 0.115, 0.075, 0.125, 14, c, GLOSS); F.tube([[0.012, 0.425, 0], [0.03, 0.425, 0]], [0.072, 0.07], 14, STEEL, GLOSS); F.disc(0.0315, 0.425, 0, 0.062, 14, 0xfff4d8, LAMP); F.disc(-0.168, 0.462, 0, 0.034, 12, 0xf5f4ee, 0, -1);
  F.tube([[-0.17, 0.468, 0.355], [-0.128, 0.455, 0.1], [-0.128, 0.455, -0.1], [-0.17, 0.468, -0.355]], [[0.013, 0.013], [0.022, 0.028], [0.022, 0.028], [0.013, 0.013]], 8, c, GLOSS); for (const s of [1, -1]) { F.tube([[-0.1515, 0.4625, s * 0.22], [-0.173, 0.469, s * 0.365]], [0.0185, 0.0175], 8, BLACK); F.tube([[-0.12, 0.45, s * 0.2], [-0.09, 0.44, s * 0.25], [-0.115, 0.452, s * 0.35]], [0.006, 0.006, 0.005], 5, STEEL); F.tube([[-0.13, 0.46, s * 0.17], [-0.11, 0.66, s * 0.27]], [0.006, 0.006], 5, STEEL); F.ball(-0.115, 0.69, s * 0.285, 0.014, 0.045, 0.06, 10, DARK); F.disc(-0.13, 0.69, s * 0.285, 0.044, 12, 0xbfd3dc, 9, -1); }
  const head = part(body, F, FORK.x, FORK.y); m.steer.push(head);
  const wheel = () => { const W = new Shape(); W.wheel(0, 0, 0, 0.22, 0.1, 22, TYRE, 0xd9dcd8); W.cylZ(0, 0, 0, 0.05, 0.13, 10, STEEL, GLOSS); return W; };
  const U = new Shape(); U.tube([[0.2, -0.43, 0.062], [0.06, -0.2, 0.05], [0, -0.05, 0]], [0.022, 0.026, 0.03], 7, c, GLOSS);
  const under = part(m.root, U, FORK.x, FORK.y), w1 = part(under, wheel(), 0.23, -0.43), w2 = part(m.root, wheel(), -0.5, 0.22); m.steer.push(under);
  const G = new Shape(); G.ball(0.225, -0.35, 0, 0.27, 0.15, 0.092, 14, c, GLOSS, -0.15, 1); G.tube([[0.44, -0.26, 0], [0.3, -0.185, 0], [0.16, -0.2, 0]], [0.004, 0.009, 0.004], 5, STEEL, GLOSS); const guard = part(body, G, FORK.x, FORK.y); m.steer.push(guard);
  m.wheels.push({ o: w1, r: 0.22 }, { o: w2, r: 0.22 });
  const K = new Shape(); K.tube([[0, 0, 0], [-0.02, -0.215, -0.12]], [0.012, 0.01], 6, DARK); const stand = part(m.root, K, -0.12, 0.235, -0.1);
  new Moped(m, { body, stand, turns: [head, under, guard] }, new Lamps({ brake, left: blink[0], right: blink[1] }));
  return m;
}

/** Through the gap between seat and shield, and down on the seat. */
const ON: Plan = {
  time: 0.5, beside: [-0.06, 0.4, 0.35], land: [-0.12, 0.5, 0.9, [0.02, 0.33]],
  hip: { a: 0.12, b: 0.95, via: [[-0.08, 0.93, 0.26]] }, near: { a: 0, b: 0.3 }, lift: { a: 0.68, b: 1 }, far: { a: 0.15, b: 0.72, via: [[0.13, 0.56, 0.26], [0.17, 0.52, -0.02]] },
  hold: { a: 0, b: 0.4 }, reach: { a: 0.02, b: 0.5, via: [[0.18, 1.18, 0.1]] }, bow: [[0.25, 0.14, 0.14, 0.3], [0.6, 0.16, 0.08, 0.1], [1, 0, 0, 0]],
};
/** Or over the back of the seat, as on a big one. */
const OVER: Plan = {
  ...ON, time: 0.64, hip: { a: 0.08, b: 0.94, via: [[-0.1, 0.95, 0.36], [-0.12, 1.02, 0.2]] }, far: { a: 0.12, b: 0.92, via: [[-0.66, 0.66, 0.46], [-0.8, 1.16, 0.08], [-0.46, 0.9, -0.36]] },
  bow: [[0.2, 0.22, 0.08, 0.25], [0.5, 0.42, 0.24, 0.12], [0.8, 0.16, 0.05, 0], [1, 0, 0, 0]],
};

/** A moped with a floor for the feet: one sits upright as on a chair, puts a foot down at the lights and feels the springs. */
export class Moped extends Cycle {
  plan = ON; also = [OVER]; gaze = -0.17; brow = [0.15, 0.195] as const; pipe = [-0.84, 0.29, 0.19] as const;
  private readonly springs: Sprung; private readonly bob = new Spring(); private readonly fore = new Spring(); private readonly side = new Spring(); private bend = 0;

  constructor(m: Model, private o: { body: THREE.Object3D; stand: THREE.Object3D; turns: THREE.Object3D[] }, private lamps: Lamps) { super(m); this.springs = new Sprung(o.body, { dive: 0.0062, lean: 0, hz: 2, firm: 0.42, room: 0.05, cy: 0.35 }); for (const l of this.legs) { l.back = -0.32; l.ahead = 0.3; l.pace = 0.2; } }
  reset(f: Feel) { super.reset(f); this.springs.reset(); for (const s of [this.bob, this.fore, this.side]) s.set(0); }

  move(f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    const R = this.model.root, v = f.v, walks = this.walks(f), still = f.live && (this.slow(f) || walks), leg = this.legs[this.foot], other = this.legs[1 - this.foot];
    if (f.live && !leg.down && !other.down && !leg.moving) this.foot = f.roll > 0.05 ? 0 : f.roll < -0.03 ? 1 : this.foot;
    if (f.live) { if (still) leg.send(true, 0.24, 0.03, 0.09); else if (leg.down && (f.gas > 0.1 ? v > 0.9 : v > 1.3)) leg.send(false, 0.32, 0.08, 0.08); if (still && ((walks && v < -0.05) || f.still > 1.6)) other.send(true, 0.3, 0.03, 0.09); else if (!still) other.send(false, 0.28, 0.08, 0.08); }
    this.rest += ((still ? 1 : f.live ? 0 : 1) - this.rest) * lag(dt, 0.14); this.prop += ((f.live ? 0 : 1) - this.prop) * lag(dt, f.live ? 0.05 : 0.09);
    this.tilt = (this.foot ? -1 : 1) * 0.075 * leg.low * this.rest * (1 - 0.7 * other.low) - 0.1 * this.prop * (1 - leg.low);
    R.rotation.x += this.tilt;
    this.springs.update(f, dt); this.lamps.update(f, dt); this.slip = f.air > 0.02 ? 0 : 0.8 * soft(0.7, 1, f.brake) * soft(4, 8, v);
    // An engine that idles makes everything tremble a little.
    if (f.live) this.o.body.position.y += 0.0012 * sin(f.t * 95) * (1 - soft(0, 3, abs(v)));
    this.frame.take(R).inner(this.o.body);
    this.bend = f.steer + (f.live ? 0 : 0.45 * this.prop); for (const t of this.o.turns) t.rotation.y = this.bend;
    this.o.stand.rotation.set(0.35 * (1 - this.prop), 0, -1.62 * (1 - this.prop));
  }

  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, fast = soft(8, 17, abs(f.v)), { rest } = this, ds = this.foot ? -1 : 1, leg = this.legs[this.foot], both = this.legs[1 - this.foot].low, lean = f.roll + this.tilt;
    if (f.down === 0) this.bob.v -= min(2.4, f.hit * 0.35);
    this.bob.x = clamp(this.bob.x - f.jolt * 0.5 - f.bump * 0.2, -0.07, 0.07);
    const bob = this.bob.to(f.air > 0.03 ? 0.06 : 0, 2.5, 0.45, dt), fore = this.fore.to(clamp(-f.a * 0.009, -0.06, 0.09), 1.9, 0.5, dt), out = this.side.to(clamp(-lean * 0.08, -0.04, 0.04), 1.8, 0.6, dt);
    s.hip(mix(-0.35, -0.2, rest), mix(0.948, 0.908, rest) + max(0, bob), ds * 0.03 * rest * (1 - both) - out * 0.6);
    p.seat = true;
    p.lean = mix(0.08 + 0.12 * fast, 0.04, rest) + fore * 1.5 - min(0, bob) * 2; p.hips[1] = -0.06; p.spine[1] = 0.05 - min(0, bob);
    p.twist = clamp(this.bend * 0.42, -0.32, 0.32); p.hips[2] = -lean * 0.06 + ds * 0.05 * rest * (1 - both); p.chest[2] = -lean * 0.2 - this.tilt * 0.6; p.spine[2] = -lean * 0.1;
    p.shrug[0][0] = p.shrug[1][0] = 0.02 - min(0, bob) * 0.8; p.elbow[0] = p.elbow[1] = 0.12;
    this.bars(s, this.bend, FORK.x, FORK.y, -0.1615, 0.4655, 0.288, 0.147, -0.044, -0.988);
    p.point[0] = p.point[1] = 0.6 * f.brake; if (f.horn < 0.35) p.thumb[1] = 1;
    this.floor = null;
    for (const i of [0, 1] as const) {
      const l = this.legs[i], z = i ? -1 : 1, open = lean * z > 0 ? soft(0.12, 0.45, abs(lean)) : 0; // the knee inside the bend
      AT[0] = 0.13; AT[1] = FLOOR + 0.068; AT[2] = z * (0.115 + 0.01 * open);
      l.update(dt, this.frame, this.ground, AT, 0, 0.06 + 0.12 * open, this.walks(f) ? -0.12 : -0.06, z * 0.3, 0.14, f.v);
      s.foot(i, l.at[0], l.at[1], l.at[2], l.toe, l.out); p.edge[i] = l.edge; p.knee[i] = mix(0.1 + 0.32 * open, 0.12, l.low); if (l.floor !== null) this.floor = l.floor;
    }
    if (max(leg.low, both) > 0.05) this.within(s);
    this.holds(s); this.head(f, s, dt, { down: 0.04 });
  }
}
const AT: [number, number, number] = [0, 0, 0];
