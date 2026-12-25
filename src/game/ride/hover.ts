import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Craft } from './craft';
import { clamp, type Feel, lag, Spring } from './feel';
import { glass, Hands, type P, plate, type Rim, rim, sheet, veil } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, max, PI } = Math;
const LAMP = 1, GLOSS = 10, TAIL = 11, ORANGE = 0xf26b21, RUBBER = 0x23272a, DARK = 0x2c3135, WHITE = 0xf5f4ee, STEEL = 0xb9bec2, RED = 0xd31f36, BLACK = 0x17191b;
const Z = -0.42, FLOOR = 0.7, WHEEL_AT: Rim = { x: 0.6, y: 1.32, z: Z, r: 0.165, rake: 0.55 }, LEVER = { x: 0.42, y: 1.0, z: 0.0, l: 0.26 }, FAN = { x: -1.75, y: 1.72 };

export function hover(): Model {
  const m = blank(), S = new Shape(), body = new THREE.Group(), round = (r: number, y: number, k = 1) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * PI * 2, c = cos(a), s = sin(a), e = 1 / Math.pow(abs(c) ** 4 + abs(s) ** 4, 0.25); return [c * e * (2.3 + r) * k, y, s * e * (1.05 + r) * k]; }); m.root.add(body);
  // The skirt is a bag of its own, sewn from fingers: full of air it stands round, without it it sags.
  const K = new Shape(), n = 72, edge = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * PI * 2, c = cos(a), s = sin(a), e = 1 / Math.pow(abs(c) ** 4 + abs(s) ** 4, 0.25); return [c * e * 2.3, 0, s * e * 1.05]; }); K.tube(edge, edge.map((_, i) => (i % 2 ? [0.36, 0.325] : [0.332, 0.312]) as [number, number]), 12, RUBBER, 0, false); const skirt = part(m.root, K, 0, 0.36);
  const deck = round(-0.02, 0.69).slice(0, 32).reverse(); plate(S, deck, ORANGE, GLOSS); sheet(S, [0.54, 0.69].map((y) => [...round(-0.02, y)].reverse()), ORANGE, GLOSS); plate(S, round(-0.06, 0.55).slice(0, 32), DARK); S.box(0.45, FLOOR - 0.012, 0, 2.1, 0.02, 1.7, 0x4b5257); S.tube(round(0.0, 0.69), round(0, 0).map(() => 0.034), 6, WHITE, GLOSS, false);
  // The hood is one arch after another, down to the deck in front.
  const X = [1.02, 1.3, 1.6, 1.85, 2.02, 2.12], W = [0.84, 0.84, 0.82, 0.77, 0.68, 0.56], H = [0.3, 0.33, 0.29, 0.21, 0.11, 0], arch = (i: number, t: number): P => { const c = cos(t * PI), q = sin(t * PI); return [X[i], 0.68 + H[i] * Math.pow(q, 0.45), W[i] * Math.sign(c) * Math.pow(abs(c), 0.45)]; };
  sheet(S, Array.from({ length: 17 }, (_, t) => X.map((_x, i) => arch(i, t / 16))), ORANGE, GLOSS); S.quad([1.02, 0.66, -0.8], [1.02, 0.66, 0.8], [0.98, 1.08, 0.74], [0.98, 1.08, -0.74], DARK, 0, true);
  for (const s of [0.42, -0.42]) { S.box(0.1, 0.82, s, 0.5, 0.2, 0.52, DARK); S.tube([[-0.14, 0.96, s], [-0.08, 0.96, s], [0.28, 0.97, s], [0.33, 0.95, s]], [[0.22, 0.045], [0.26, 0.07], [0.26, 0.07], [0.22, 0.045]], 12, 0x3a4147); S.tube([[-0.16, 1.0, s], [-0.21, 1.28, s], [-0.28, 1.54, s]], [[0.26, 0.05], [0.26, 0.055], [0.2, 0.04]], 12, 0x3a4147); S.tube([[2.02, 0.82, s * 1.2], [2.07, 0.82, s * 1.2]], [0.11, 0.1], 14, STEEL, GLOSS); S.disc(2.072, 0.82, s * 1.2, 0.088, 14, 0xfff5dc, LAMP); }
  for (const q of [-0.54, -0.42, -0.3]) S.disc(0.996, 1.0, q, 0.045, 12, 0xf5f4ee, 0, -1); S.box(LEVER.x, 0.86, 0, 0.3, 0.3, 0.16, DARK); S.tube([[WHEEL_AT.x + 0.02, WHEEL_AT.y - 0.02, Z], [1.0, 0.95, Z]], [0.02, 0.028], 8, DARK);
  // Engine and fan behind, in a ring with a cage.
  const ring: number[][] = Array.from({ length: 33 }, (_, i) => [FAN.x, FAN.y + sin((i / 32) * 6.2832) * 1.02, cos((i / 32) * 6.2832) * 1.02]); S.tube(ring, ring.map(() => [0.2, 0.05] as [number, number]), 10, WHITE, GLOSS, false); for (const s of [1, -1]) S.beam([FAN.x, 0.7, s * 0.5], [FAN.x, FAN.y, 0], 0.06, STEEL); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; S.beam([FAN.x + 0.19, FAN.y, 0], [FAN.x + 0.15, FAN.y + sin(a) * 1.0, cos(a) * 1.0], 0.012, STEEL); } for (const r of [0.35, 0.7]) S.tube(Array.from({ length: 25 }, (_, i) => [FAN.x + 0.17, FAN.y + sin((i / 24) * 6.2832) * r, cos((i / 24) * 6.2832) * r]), Array(25).fill(0.008), 4, STEEL, 0, false);
  S.box(-1.4, 0.98, 0, 0.55, 0.6, 0.6, 0x3a4045); for (let i = 0; i < 4; i++) S.box(-1.4, 0.85 + i * 0.1, 0, 0.5, 0.02, 0.63, 0x55595c); S.tube([[-1.35, 1.2, 0.22], [-1.5, 1.42, 0.26]], [0.035, 0.035], 7, STEEL, GLOSS); S.box(-2.3, 0.85, 0, 0.06, 0.12, 1.2, RED, TAIL);
  body.add(solid(S), glass((G) => sheet(G, [0.74, 0.4, 0, -0.4, -0.74].map((q) => [[1.2 - 0.18 * (q / 0.74) ** 2, 0.95, q], [1.0 - 0.16 * (q / 0.74) ** 2, 1.22, q * 0.96], [0.86 - 0.14 * (q / 0.74) ** 2, 1.46, q * 0.88]] as P[]), 0xffffff, 0, true)));
  const fins = [0.42, -0.42].map((q) => { const F = new Shape(); F.box(-0.2, 0, 0, 0.42, 1.5, 0.045, WHITE, GLOSS); F.box(-0.2, 0.45, 0, 0.43, 0.14, 0.05, RED, GLOSS); return part(body, F, -1.98, 1.65, q); });
  const B = new Shape(); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2, c = cos(a), s = sin(a); B.quad([0.04, s * 0.05, c * 0.05], [-0.04, s * 0.94 - c * 0.1, c * 0.94 + s * 0.1], [0.04, s * 0.94 + c * 0.1, c * 0.94 - s * 0.1], [0.04, s * 0.05, c * 0.05], 0x2a2e31, 0, true); } B.tube([[-0.08, 0, 0], [0.12, 0, 0]], [0.1, 0.05], 10, RED, GLOSS); const fan = part(body, B, FAN.x, FAN.y), blur = veil(0.95, 0.1); blur.position.set(FAN.x, FAN.y, 0); body.add(blur);
  const helm = rim(body, WHEEL_AT, BLACK, 0.013, (W) => { for (const a of [PI / 2, PI / 2 + 2.1, PI / 2 - 2.1]) W.beam([0, 0, 0], [0, sin(a) * 0.16, cos(a) * 0.16], 0.018, STEEL); }), T = new Shape(); T.beam([0, 0, 0], [0, LEVER.l, 0], 0.018, STEEL, GLOSS); T.tube([[0, LEVER.l - 0.05, 0], [0, LEVER.l + 0.055, 0]], [0.021, 0.024], 9, RED, GLOSS); const lever = part(body, T, LEVER.x, LEVER.y, LEVER.z);
  new Hover(m, { body, skirt, fins, fan, blur, helm, lever });
  return m;
}

const IN: Plan = {
  time: 0.66, beside: [0.25, 1.75, 0.6], land: [0.25, 1.75, -0.3, [0.35, 1.6]],
  hip: { a: 0.02, b: 0.95, via: [[0.38, 1.42, 1.3], [0.32, 1.5, 0.78]] }, near: { a: 0.3, b: 0.96, via: [[0.4, 1.0, 1.35], [0.55, 0.95, 0.75]] }, far: { a: 0.03, b: 0.62, via: [[0.45, 1.1, 1.35], [0.6, 0.95, 0.8]] }, lift: { a: 0.35, b: 0.98 },
  hold: { a: 0.4, b: 0.95 }, reach: { a: 0.4, b: 0.95 }, bow: [[0.3, 0.35, 0.2, 0.45], [0.7, 0.2, 0, 0.1], [1, 0, 0, 0]],
};
/** The other foot first. */
const OTHER: Plan = { ...IN, near: IN.far, far: IN.near, time: IN.time + 0.04 };

/** It floats on its own wind and slides through every bend, so whoever drives leans against it all the time. */
export class Hover extends Craft {
  plan = IN; also = [OTHER]; gaze = -0.17; hop = null; half: [number, number] = [2.3, 1.35];
  private readonly hands = new Hands(WHEEL_AT, [0.35, PI - 0.5], 1.2); private air = 0; private spun = 0; private throw = 0; private readonly lay = new Spring(); private readonly fore = new Spring(); private readonly side = new Spring(); private readonly rock = new Spring();
  constructor(m: Model, private o: { body: THREE.Object3D; skirt: THREE.Object3D; fins: THREE.Object3D[]; fan: THREE.Object3D; blur: THREE.Object3D; helm: THREE.Object3D; lever: THREE.Object3D }) { super(m); this.hands.off[0] = 1; }
  reset(f: Feel) { this.hands.reset(); for (const s of [this.lay, this.fore, this.side, this.rock]) s.set(0); this.air = f.live ? 1 : 0; }
  move(f: Feel, dt: number, V: Vehicle, q: Drive) {
    const o = this.o, on = V.live ? 1 : 0;
    // Air into the skirt: it takes a second to stand up, and longer to settle again.
    this.air += (on - this.air) * lag(dt, on ? 0.35 : 0.8); const k = 0.5 + 0.5 * this.air, puff = 0.012 * sin(f.t * 23) * this.air * (0.5 + abs(this.throw));
    o.skirt.scale.set(1 + 0.03 * (1 - this.air), k + puff, 1 + 0.05 * (1 - this.air)); o.skirt.position.y = 0.36 * k; const sink = 0.3 * (1 - this.air), wave = this.rock.to(clamp(f.w * 0.05, -0.09, 0.09), 1.1, 0.35, dt);
    o.body.position.y = -sink + puff * 0.4; o.body.rotation.set(wave + 0.006 * sin(f.t * 2.1) * this.air, 0, clamp(-f.a * 0.006, -0.05, 0.05) + 0.005 * sin(f.t * 1.7) * this.air);
    const gas = !V.live ? 0 : q.fwd * (q.boost ? 1 : 0.65); this.throw += (gas - this.throw) * lag(dt, 0.1); o.lever.rotation.z = 0.3 - this.throw * 0.7;
    this.spun += (on * (0.35 + 0.65 * abs(this.throw)) - this.spun) * lag(dt, on ? 0.4 : 1.2); const fast = this.spun > 0.3; o.fan.visible = !fast; o.blur.visible = fast; o.fan.rotation.x += this.spun * 38 * dt; o.blur.rotation.x += 2.4 * dt; for (const n of o.fins) n.rotation.y = -f.steer * 0.7;
    this.hands.update(2.4 * f.steer / (abs(f.steer) + 0.25), dt); o.helm.rotation.x = -this.hands.turn;
    this.frame.take(this.model.root).inner(o.body);
  }
  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p; this.lay.v += f.kick * 0.2;
    const give = clamp(this.lay.to(0, 2.2, 0.45, dt), -0.03, 0.06), fore = this.fore.to(clamp(-f.a * 0.011, -0.09, 0.12), 1.5, 0.5, dt), into = this.side.to(clamp(-f.w * 0.11, -0.2, 0.2), 1.5, 0.55, dt);
    s.hip(0.02, 1.135 + max(0, give), Z); p.seat = true; p.lean = -0.02 + fore * 1.4 - give; p.hips[1] = -0.08; p.spine[1] = 0.06; p.chest[2] = into; p.spine[2] = into * 0.5; p.twist = -into * 0.4;
    s.foot(0, 0.62, FLOOR + 0.075, Z + 0.1, 0.2, 0.04); s.foot(1, 0.58, FLOOR + 0.075, Z - 0.13, 0.2, 0.08); p.knee[0] = p.knee[1] = 0.1;
    this.hands.hold(s);
    // The right hand has the lever between the seats.
    const t = 0.3 - this.throw * 0.7; s.hand(0, LEVER.x - sin(t) * LEVER.l, LEVER.y + cos(t) * LEVER.l, LEVER.z).bar(0, -sin(t), cos(t), 0); p.grip[0] = 0.88; if (f.horn < 0.4) p.thumb[0] = 1;
    this.floor = FLOOR; this.holds(s, 0.55); this.head(f, s, dt, { down: 0.03, level: 0.5, reach: 1.1 });
  }
}
