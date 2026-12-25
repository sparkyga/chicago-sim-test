import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { ball, Craft } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring, wrap } from './feel';
import { plate } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, PI } = Math;
const LAMP = 1, GLOSS = 10, PLUME = 0xfbfaf6, RED = 0xd31f36, STEEL = 0xb9bec2, BLACK = 0x17191b, WOOD = 0x8a6b4d;
/** Whoever pedals sits on the left. The cranks, the lever between the seats, the root of the neck. */
const Z = -0.27, HUB = { x: 0.42, y: 0.62, r: 0.15, z: 0.17 }, HIP = { x: -0.37, y: 0.785 }, LEVER = { x: -0.02, y: 0.44, l: 0.42 }, NECK = { x: 1.12, y: 0.45 };

export function swan(): Model {
  const m = blank(), S = new Shape();
  S.ball(-0.1, 0.28, 0, 1.75, 0.62, 0.92, 22, PLUME, GLOSS, -1, 0.25); S.ball(-1.5, 0.6, 0, 0.42, 0.36, 0.38, 14, PLUME, GLOSS); S.ball(1.08, 0.37, 0, 0.5, 0.2, 0.6, 26, PLUME, GLOSS); plate(S, Array.from({ length: 32 }, (_, i) => { const a = (-i / 32) * 2 * PI; return [-0.1 + 1.71 * cos(a), 0.385, 0.9 * sin(a)]; }), PLUME, GLOSS);
  S.quad([-0.78, 0.4, 0.62], [0.9, 0.4, 0.62], [0.9, 0.4, -0.62], [-0.78, 0.4, -0.62], WOOD); S.box(-0.35, 0.62, 0, 0.5, 0.12, 1.1, RED); S.box(-0.35, 0.5, 0, 0.44, 0.16, 1.04, 0x7a1220); S.tube([[-0.62, 0.66, 0], [-0.66, 0.9, 0], [-0.71, 1.18, 0]], [[0.55, 0.05], [0.56, 0.055], [0.5, 0.04]], 12, RED); S.ball(1.52, 1.02, 0, 0.05, 0.05, 0.05, 6, 0xfff4d8, LAMP);
  S.box(HUB.x, 0.47, 0, 0.14, 0.16, 0.9, WOOD); S.box(LEVER.x, 0.43, 0, 0.16, 0.04, 0.1, STEEL);
  m.root.add(solid(S));
  // Wings and tail, which it cannot always keep still.
  const wings = [1, -1].map((s) => { const W = new Shape(); W.ball(-0.75, 0.0, s * 0.02, 1.0, 0.42, 0.15, 18, 0xffffff, GLOSS); W.ball(-1.15, 0.16, s * 0.06, 0.78, 0.32, 0.12, 16, 0xf1efe8, GLOSS); W.ball(-1.5, 0.3, s * 0.07, 0.5, 0.2, 0.08, 12, 0xffffff, GLOSS); return part(m.root, W, 0.3, 0.55, s * 0.8); });
  const T = new Shape(); for (const [z, a] of [[0, 0], [0.12, 0.14], [-0.12, -0.14]]) T.tube([[0, 0, z], [-0.28, 0.2, z * 1.5], [-0.5, 0.42, z * 1.7 + a * 0.2]], [[0.13, 0.12], [0.1, 0.08], [0.02, 0.02]], 9, PLUME, GLOSS); const tail = part(m.root, T, -1.68, 0.66);
  const N = new Shape(), at = (x: number, y: number, z = 0) => [x - NECK.x, y - NECK.y, z];
  N.tube([at(1.05, 0.35), at(1.42, 0.7), at(1.44, 1.15), at(1.3, 1.6), at(1.38, 2.0), at(1.62, 2.18)], [0.36, 0.26, 0.19, 0.155, 0.135, 0.13], 14, PLUME, GLOSS); const neck = part(m.root, N, NECK.x, NECK.y);
  const H = new Shape(), h = (x: number, y: number, z = 0) => [x - 1.56, y - 2.13, z] as [number, number, number]; H.ball(...h(1.74, 2.17), 0.21, 0.145, 0.13, 14, PLUME, GLOSS); H.tube([h(1.88, 2.14), h(2.02, 2.09), h(2.22, 2.03)], [[0.07, 0.065], [0.06, 0.045], [0.03, 0.018]], 9, 0xf08a24, GLOSS); H.tube([h(1.88, 2.1), h(2.0, 2.05), h(2.16, 2.01)], [[0.055, 0.03], [0.045, 0.02], [0.02, 0.008]], 8, 0xc96f1a, GLOSS); H.ball(...h(1.89, 2.21), 0.05, 0.05, 0.05, 8, BLACK); for (const s of [1, -1]) { H.ball(...h(1.84, 2.19, s * 0.1), 0.028, 0.034, 0.022, 8, BLACK, GLOSS); H.ball(...h(1.848, 2.202, s * 0.118), 0.008, 0.01, 0.006, 5, 0xffffff, 12); }
  const headG = part(neck, H, 1.56 - NECK.x, 2.13 - NECK.y);
  const cranks = [Z, -Z].map((q) => { const C = new Shape(); C.cylZ(0, 0, 0, 0.022, 0.3, 8, STEEL); C.cylZ(0, 0, 0, 0.07, 0.03, 14, STEEL); for (const s of [1, -1]) C.beam([0, 0, s * 0.12], [HUB.r * s, 0, s * 0.12], 0.025, STEEL, GLOSS); return part(m.root, C, HUB.x, HUB.y, q); }), pedals = cranks.map((c) => [1, -1].map((s) => { const P = new Shape(); P.box(0, 0, 0, 0.11, 0.022, 0.11, BLACK); P.box(0.052, 0, 0, 0.006, 0.018, 0.08, 0xf2a33a); return part(c, P, HUB.r * s, 0, s * HUB.z); }));
  const L = new Shape(); L.tube([[0, 0, 0], [0.02, LEVER.l * 0.5, 0], [0, LEVER.l, 0]], [0.014, 0.013, 0.013], 7, STEEL, GLOSS); L.tube([[0.004, LEVER.l - 0.07, 0], [0, LEVER.l + 0.045, 0]], [0.021, 0.023], 9, RED, GLOSS); const lever = part(m.root, L, LEVER.x, LEVER.y, 0);
  new Swan(m, { wings, tail, neck, head: headG, cranks, pedals, lever });
  return m;
}

/** Over the wing, a foot on the floor, and down on the bench. */
const IN: Plan = {
  time: 0.62, beside: [-0.1, 1.5, 0.5],
  hip: { a: 0.02, b: 0.95, via: [[-0.05, 1.5, 1.15], [-0.15, 1.36, 0.72]] }, near: { a: 0.28, b: 0.96, via: [[0.1, 1.16, 1.0], [0.3, 0.85, 0.6]] }, far: { a: 0.03, b: 0.68, via: [[0.15, 1.2, 0.98], [0.35, 0.85, 0.55]] },
  hold: { a: 0.3, b: 0.95 }, reach: { a: 0.3, b: 0.95 }, bow: [[0.3, 0.3, 0.2, 0.35], [0.7, 0.2, 0, 0.1], [1, 0, 0, 0]], down: 1,
};
/** The other foot first. */
const OTHER: Plan = { ...IN, near: IN.far, far: IN.near, time: IN.time + 0.04 };
/** Out of the water, over the wing on the belly. It puts up with that. */
const PULL: Plan = {
  time: 0.84, beside: [-0.1, 1.5, 0.5],
  hip: { a: 0, b: 0.97, via: [[-0.1, 0.32, 1.4], [-0.1, 1.04, 1.12], [-0.15, 1.2, 0.72]] }, near: { a: 0, b: 0.96, via: [[0, -0.3, 1.5], [0.02, 0.42, 1.42], [0.14, 1.1, 1.0], [0.32, 0.86, 0.55]] }, far: { a: 0.06, b: 0.99, via: [[-0.2, -0.35, 1.55], [-0.22, 0.25, 1.5], [-0.05, 1.08, 1.04], [0.3, 0.86, 0.5]] },
  hold: { a: 0, b: 0.97, via: [[0.14, 1.0, 0.9], [0.14, 1.02, 0.88], [0.16, 1.06, 0.8]] }, reach: { a: 0, b: 0.97, via: [[-0.3, 1.0, 0.9], [-0.3, 1.02, 0.88], [-0.2, 1.06, 0.7]] }, bow: [[0.3, 0.5, 0.1, 1.2], [0.56, 0.8, 0.1, 1.0], [0.82, 0.3, 0, 0.3], [1, 0, 0, 0]],
};
const F1: [number, number, number] = [0, 0, 0];

/** A bird made of plastic. One leans back, pedals, and it nods with every stroke. */
export class Swan extends Craft {
  plan = IN; also = [OTHER]; swim = PULL; gaze = -0.16; wet = true;
  private q = 0.6; private spin = 0; private push = 0; private hard = 0; private readonly lay = new Spring(); private readonly bow = new Spring(); private readonly sway = new Spring();
  constructor(m: Model, private o: { wings: THREE.Object3D[]; tail: THREE.Object3D; neck: THREE.Object3D; head: THREE.Object3D; cranks: THREE.Object3D[]; pedals: THREE.Object3D[][]; lever: THREE.Object3D }) { super(m); }
  reset(_f: Feel) { this.spin = this.push = this.hard = 0; for (const s of [this.lay, this.bow, this.sway]) s.set(0); }

  move(f: Feel, dt: number, V: Vehicle, q: Drive) {
    const o = this.o, on = V.live && abs(q.fwd) > 0.15, v = f.v;
    this.push += ((on ? 1 : 0) - this.push) * lag(dt, 0.12); this.hard += ((on && f.flat ? 1 : 0) - this.hard) * lag(dt, 0.25);
    // The paddle wheel slips: from a stop the legs are faster than the boat.
    if (on) this.spin += (-Math.sign(q.fwd) * (2.2 + abs(v) / 0.62) - this.spin) * lag(dt, 0.12); else this.spin += (wrap(0.25 - this.q) * 30 - this.spin * 9) * Math.min(dt, 0.05);
    this.q += this.spin * dt;
    const beat = sin(this.q * 2 + 0.7), nod = this.bow.to((0.055 + 0.05 * this.hard) * beat * this.push + clamp(-f.a * 0.03, -0.08, 0.08), 3, 0.6, dt), side = this.sway.to(clamp(-f.w * 0.16, -0.16, 0.16), 1.2, 0.45, dt);
    o.neck.rotation.set(side, clamp(f.w * 0.25, -0.2, 0.2), -nod); o.head.rotation.set(-side * 0.7, clamp(f.steer * 0.5 + f.w * 0.3, -0.5, 0.5), nod * 1.5 + 0.03 * sin(f.t * 0.9) + (f.horn < 0.5 ? 0.3 * sin(f.horn * 12.6) : 0));
    const fly = 0.03 * sin(f.t * 1.3) + 0.09 * this.hard * (0.6 + 0.4 * sin(f.t * 15)) + (f.horn < 0.6 ? 0.22 * abs(sin(f.horn * 15)) : 0); o.wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.set(-s * fly * 1.3, -s * fly * 0.5, 0); });
    o.tail.rotation.set(0, 0.16 * sin(this.q) * this.push + 0.3 * Math.max(0, sin(f.t * 0.37) - 0.94) * 16 * sin(f.t * 18), 0);
    for (const c of o.cranks) c.rotation.z = this.q; for (const l of o.pedals) l.forEach((p, i) => { p.rotation.z = this.toe(i) - this.q; }); o.lever.rotation.set(-f.steer * 0.55, 0, 0.12);
    this.frame.take(this.model.root);
  }
  private toe(i: number) { const q = this.q + (i ? PI : 0); return 0.72 + 0.17 * sin(q) - 0.06 * this.hard; }

  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, { q, push, hard } = this, beat = sin(q) * push, lay = this.lay.to(clamp(f.kick * 0.1, -0.1, 0.1), 1.2, 0.5, dt);
    s.hip(HIP.x + 0.05 * hard, HIP.y, Z + 0.012 * beat); p.seat = true;
    // Relaxed it lies in the bench and rolls with the knees; in a hurry it sits up and works.
    p.lean = mix(-0.16, 0.3 + 0.05 * abs(beat), hard) + lay; p.hips[2] = -0.06 * beat; p.chest[2] = 0.05 * beat - f.roll * 0.4; p.spine[2] = 0.02 * beat; p.twist = -0.1 * (1 - hard) + 0.05 * beat; p.hips[1] = -0.1 * (1 - hard); p.spine[1] = 0.12 * (1 - hard);
    for (const i of [0, 1] as const) { const a = q + (i ? PI : 0), toe = this.toe(i); ball(F1, HUB.x + cos(a) * HUB.r, HUB.y + sin(a) * HUB.r, Z + (i ? -HUB.z : HUB.z), toe); s.foot(i, F1[0], F1[1], F1[2], toe, 0.03); p.knee[i] = 0.12 + 0.12 * (1 - hard); }
    // The right hand on the lever, the left arm over the side, or both hands at it when there is no time to lose.
    const r = -f.steer * 0.55, n = LEVER.l - 0.012; s.hand(0, LEVER.x - sin(0.12) * n, LEVER.y + cos(0.12) * cos(r) * n, sin(r) * n).bar(0, -0.12, cos(r), sin(r)); p.grip[0] = 0.88;
    const e = soft(0.2, 0.8, hard); s.hand(1, mix(-0.4, -0.02, e) + 0.015 * sin(f.t * 1.1), mix(1.0, 0.77 + 0.03 * sin(q + PI), e), mix(-0.8, -0.47, e)).palm(1, 0, -1, mix(0, 0.1, e)).tips(1, mix(0.35, 0.9, e), mix(-0.55, -0.35, e), mix(-0.8, -0.1, e)); p.grip[1] = mix(0.3, 0.35, e);
    this.floor = null;
    this.head(f, s, dt, { down: mix(-0.04, 0.06, hard) + 0.02 * beat, level: 0.6, about: 1.3 });
    p.tilt += 0.05 * beat;
  }
}
