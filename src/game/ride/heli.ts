import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Craft } from './craft';
import { clamp, type Feel, lag, soft, Spring, wrap } from './feel';
import { glass, type P, plate, sheet, veil } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, max, min, sqrt, PI } = Math;
const LAMP = 1, GLOSS = 10, GLOW = 12, WHITE = 0xf5f4ee, RED = 0xd31f36, DARK = 0x2c3135, BLACK = 0x17191b, STEEL = 0xb9bec2, SKY = 0x8fcbe8;
const FLOOR = 0.76, HIP = { x: 0.48, y: 1.27 }, STICK = { x: 0.86, y: 0.79, l: 0.56 }, LIFT = { x: 0.34, y: 1.02, z: -0.3, l: 0.42 }, MAST = { x: -0.25, y: 3.0 }, TAIL = { x: -5.75, y: 2.35, z: 0.16 };
/** The bubble is made of rings across its length. `a` goes from the bottom of a ring over its right side to the top. */
const MID = 1.58, fat = (x: number) => sqrt(max(0, 1 - ((x - 0.62) / 1.26) ** 2)), egg = (x: number, a: number, k = 1): P => { const c = cos(a), f = fat(x) * k; return [x, MID - c * f * (c > 0 ? 1.02 : 0.95), sin(a) * f * 0.9]; };
/** Where a ring is as low as `y`. */
const low = (x: number, y: number) => { const f = fat(x) * 1.02; return f > MID - y ? Math.acos((MID - y) / f) : 0; };

export function heli(): Model {
  const m = blank(), S = new Shape(), seq = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), SILL = 1.0, BACK = 0.2, DOOR = 1.14, TOP = 2.25;
  // Behind the bubble: engine room, boom, fins. Its front wall is the back wall of the cabin.
  const X = [BACK, -0.2, -0.7, -1.2, -1.6, -1.82], W = [0.849, 0.845, 0.77, 0.6, 0.42, 0.36], U = [0.896, 0.9, 0.82, 0.63, 0.44, 0.36], D = [0.962, 0.95, 0.86, 0.66, 0.45, 0.36], C = [MID, MID, 1.59, 1.65, 1.72, 1.755], hull = (i: number, a: number): P => { const c = cos(a); return [X[i], C[i] - c * (c > 0 ? D[i] : U[i]), sin(a) * W[i]]; };
  sheet(S, seq(0, 2 * PI, 24).map((a) => X.map((_x, i) => hull(i, a)).reverse()), WHITE, GLOSS); plate(S, seq(2 * PI, (2 * PI) / 24, 23).map((a) => egg(BACK + 0.012, a, 0.995)), 0x4a525a);
  S.tube([[-1.7, 1.755, 0], [-3.4, 1.98, 0], [-5.6, 2.15, 0]], [0.36, 0.2, 0.11], 14, WHITE, GLOSS); S.tube([[-2.0, 1.795, 0], [-2.7, 1.888, 0]], [0.338, 0.274], 14, SKY, GLOSS, false); S.tube([[-2.95, 1.92, 0], [-3.4, 1.98, 0]], [0.249, 0.206], 14, SKY, GLOSS, false);
  S.quad([-5.1, 2.12, 0.02], [-5.75, 2.15, 0.02], [-6.0, 3.05, 0.02], [-5.65, 3.05, 0.02], RED, GLOSS, true); S.quad([-5.2, 2.1, -0.02], [-5.7, 2.12, -0.02], [-5.75, 1.6, -0.02], [-5.5, 1.6, -0.02], RED, GLOSS, true); S.box(-4.4, 2.05, 0, 0.42, 0.04, 1.5, WHITE, GLOSS); for (const s of [1, -1]) S.box(-4.4, 2.05, s * 0.76, 0.44, 0.26, 0.03, RED, GLOSS);
  S.ball(-0.5, 2.42, 0, 0.66, 0.3, 0.4, 16, WHITE, GLOSS); S.tube([[MAST.x, 2.5, 0], [MAST.x, MAST.y, 0]], [0.09, 0.06], 10, DARK); S.tube([[-1.2, 2.2, 0.2], [-1.55, 2.38, 0.24]], [0.08, 0.075], 10, STEEL, GLOSS);
  for (const s of [0.95, -0.95]) { S.tube([[-1.5, 0.16, s], [-1.4, 0.1, s], [1.3, 0.1, s], [1.62, 0.26, s]], [0.035, 0.04, 0.04, 0.03], 7, DARK); for (const x of [-0.65, 0.7]) S.tube([[x, 0.1, s], [x, 0.5, s * 0.8], [x, 0.78, s * 0.5]], [0.028, 0.03, 0.035], 7, DARK); S.box(0.62, 0.135, s, 0.5, 0.02, 0.13, 0x4b5257); }
  // Under the glass: a belly, a floor, a chair, a post with the instruments, pedals. It flies without its doors.
  const near = [BACK, 0.45, 0.7, 0.92, DOOR], nose = [DOOR, 1.3, 1.44, 1.56, 1.655]; sheet(S, seq(-1, 1, 12).map((t) => [...near, ...nose.slice(1)].map((x) => egg(x, t * low(x, SILL)))), WHITE, GLOSS); sheet(S, seq(-1, 1, 6).map((t) => [BACK, 0.45, 0.7, 0.92, DOOR, 1.22, 1.3, 1.34].map((x): P => [x, FLOOR, -0.985 * t * sin(low(x, FLOOR)) * fat(x) * 0.9])), 0x4b5257);
  sheet(S, seq(-1, 1, 12).map((t) => [...near, ...nose.slice(1)].map((x) => egg(x, -t * low(x, SILL), 0.985))), 0x6c757c);
  S.box(0.44, 0.94, 0, 0.44, 0.36, 0.48, DARK); S.tube([[0.24, 1.13, 0], [0.28, 1.13, 0], [0.62, 1.15, 0], [0.68, 1.13, 0]], [[0.22, 0.03], [0.25, 0.06], [0.25, 0.055], [0.2, 0.03]], 12, 0x7a3b2a); S.tube([[0.28, 1.18, 0], [0.26, 1.46, 0], [0.245, 1.78, 0]], [[0.25, 0.05], [0.25, 0.05], [0.19, 0.035]], 12, 0x7a3b2a);
  S.box(1.46, 1.02, 0, 0.1, 0.32, 0.14, DARK); S.box(1.43, 1.22, 0, 0.1, 0.2, 0.36, DARK); for (const [y, q] of [[1.27, 0.12], [1.27, 0], [1.27, -0.12], [1.17, 0.06], [1.17, -0.06]]) S.disc(1.378, y, q, 0.043, 12, 0xf5f4ee, 0, -1); S.box(LIFT.x - 0.02, 0.96, LIFT.z, 0.2, 0.14, 0.07, DARK);
  S.ball(1.35, 0.76, 0, 0.1, 0.08, 0.1, 8, 0xfff5dc, LAMP); S.ball(-5.98, 3.08, 0, 0.05, 0.05, 0.05, 6, 0xff2020, GLOW); for (const [a, h] of [[1.15, 0x30ff70], [-1.15, 0xff3030]]) { const q = hull(1, a); S.ball(q[0], q[1], q[2], 0.05, 0.035, 0.03, 6, h, GLOW); }
  // The frame that holds the glass: round the back, round the front of the doors, along the sill and over them.
  const hoop = (x: number, w: number, k = 1.004) => { const a = low(x, SILL); S.tube(seq(a, 2 * PI - a, 26).map((q) => egg(x, q, k)), Array(27).fill(w), 6, WHITE, GLOSS); }; hoop(BACK + 0.012, 0.022); hoop(DOOR, 0.016);
  { const L = [...near, ...nose.slice(1)], one = L.map((x) => egg(x, low(x, SILL), 1.004)); S.tube([...one, ...[...one].reverse().slice(1).map((p) => [p[0], p[1], -p[2]])], Array(L.length * 2 - 1).fill(0.019), 6, WHITE, GLOSS); } for (const a of [TOP, 2 * PI - TOP]) S.tube(near.map((x) => egg(x, a, 1.004)), Array(near.length).fill(0.015), 6, WHITE, GLOSS);
  m.root.add(solid(S), glass((G) => { sheet(G, seq(0, 1, 26).map((t) => [...nose, 1.75, 1.82, 1.862, 1.879].map((x) => { const a = low(x, SILL); return egg(x, a + t * (2 * PI - 2 * a)); })), 0xffffff); sheet(G, seq(TOP, 2 * PI - TOP, 10).map((a) => near.map((x) => egg(x, a))), 0xffffff); }));
  // Rotors: blades while one can see them, a veil when they are too fast.
  const blades = [1, -1].map((s) => { const B = new Shape(); B.box(s * 2.7, 0, 0, 5.1, 0.028, 0.3, 0x2b3034); B.box(s * 5.0, 0.002, 0, 0.5, 0.03, 0.302, 0xf3c10f); return B; }), R = new Shape(); R.cyl(0, 0, -0.06, 0.1, 0.15, 0.11, 10, DARK); R.box(0, 0.02, 0, 0.5, 0.05, 0.16, STEEL); const head = part(m.root, R, MAST.x, MAST.y + 0.05), wing = blades.map((B) => part(head, B, 0, 0.03)), disc = veil(5.24, 0.04, true); disc.position.set(MAST.x, MAST.y + 0.08, 0); m.root.add(disc);
  const T = new Shape(); T.box(0, 0, 0, 1.5, 0.12, 0.02, 0x2b3034); T.box(0, 0, 0, 0.12, 1.5, 0.02, 0x2b3034); T.cylZ(0, 0, 0, 0.05, 0.1, 8, STEEL); const tail = part(m.root, T, TAIL.x, TAIL.y, TAIL.z), blur = veil(0.76, 0.08); blur.position.set(TAIL.x, TAIL.y, TAIL.z); blur.rotation.y = PI / 2; m.root.add(blur);
  // Stick between the knees, lever at the left, pedals.
  const A = new Shape(); A.tube([[0, 0, 0], [0.03, 0.2, 0], [0, STICK.l - 0.1, 0]], [0.013, 0.012, 0.012], 7, STEEL); A.tube([[0, STICK.l - 0.1, 0], [-0.012, STICK.l + 0.045, 0]], [0.021, 0.025], 9, BLACK); A.ball(-0.01, STICK.l + 0.06, 0, 0.012, 0.01, 0.012, 6, RED); const stick = part(m.root, A, STICK.x, STICK.y), L = new Shape(); L.tube([[0, 0, 0], [LIFT.l - 0.1, 0, 0]], [0.013, 0.013], 7, STEEL); L.tube([[LIFT.l - 0.12, 0, 0], [LIFT.l + 0.04, 0, 0]], [0.017, 0.018], 9, BLACK); const lift = part(m.root, L, LIFT.x, LIFT.y, LIFT.z), pedals = [1, -1].map((s) => { const Q = new Shape(); Q.box(0, 0.05, 0, 0.02, 0.12, 0.09, BLACK); Q.beam([0, 0, 0], [0.12, -0.05, 0], 0.016, STEEL); return part(m.root, Q, 1.19, 0.84, s * 0.17); });
  new Heli(m, { head, wing, disc, tail, blur, stick, lift, pedals });
  return m;
}

/** A foot on the skid, a hand on the frame, and in from the side. */
const IN: Plan = {
  time: 0.66, beside: [0.62, 1.55, 0.9], land: [0.55, 1.6, -0.2, [0.7, 1.45]],
  hip: { a: 0.02, b: 0.94, via: [[0.6, 1.28, 1.12], [0.56, 1.4, 0.55]] }, near: { a: 0.35, b: 0.97, via: [[0.75, 0.75, 1.1], [0.95, 1.15, 0.5]] }, far: { a: 0.03, b: 0.62, via: [[0.8, 0.8, 1.05], [1.0, 1.2, 0.5]] }, lift: { a: 0.4, b: 0.98 },
  hold: { a: 0.4, b: 0.95 }, reach: { a: 0.35, b: 0.92 }, bow: [[0.25, 0.3, 0.15, 0.8], [0.6, 0.45, 0.1, 0.35], [0.85, 0.12, 0, 0.05], [1, 0, 0, 0]],
};

export class Heli extends Craft {
  plan = IN; gaze = -0.17; hop = null; half: [number, number] = [1.6, 1.05];
  private rev = 0; private sx = 0; private sz = 0; private up = 0; private yaw2 = 0; private readonly lay = new Spring(); private readonly fore = new Spring(); private readonly side = new Spring();
  constructor(m: Model, private o: { head: THREE.Object3D; wing: THREE.Object3D[]; disc: THREE.Object3D; tail: THREE.Object3D; blur: THREE.Object3D; stick: THREE.Object3D; lift: THREE.Object3D; pedals: THREE.Object3D[] }) { super(m); }
  reset(_f: Feel) { for (const s of [this.lay, this.fore, this.side]) s.set(0); }
  move(f: Feel, dt: number, V: Vehicle, q: Drive) {
    const o = this.o, on = V.live;
    this.rev += ((on ? 1 : 0) - this.rev) * lag(dt, on ? 0.55 : 2.2); if (on && !V.grounded && this.rev < 0.8) this.rev = 0.8;
    this.sx += ((on ? -q.fwd : 0) * 0.2 - this.sx) * lag(dt, 0.09); this.sz += ((on ? -q.side : 0) * 0.2 - this.sz) * lag(dt, 0.09); this.up += ((on ? q.up : 0) * 0.5 + (on && !V.grounded ? 0.4 : 0) - this.up) * lag(dt, 0.16); this.yaw2 += ((on ? clamp(wrap(q.yaw - V.yaw) * 1.4, -1, 1) : 0) - this.yaw2) * lag(dt, 0.12);
    // The blades hang when they rest, and rise when they carry.
    const fast = this.rev > 0.42; o.disc.visible = fast; for (const [i, w] of o.wing.entries()) { w.visible = !fast; w.rotation.z = (i ? 1 : -1) * (0.045 - 0.05 * soft(0, 0.4, this.rev)); } o.head.rotation.y += min(0.9, this.rev * 30 * dt); o.disc.rotation.set(-this.sz * 0.25, o.disc.rotation.y + 1.9 * dt, this.sx * 0.25); o.disc.position.y = MAST.y + 0.08 + 0.05 * this.up;
    o.tail.visible = !fast; o.blur.visible = fast; o.tail.rotation.z += min(1.1, this.rev * 46 * dt); o.blur.rotation.z += 2.7 * dt;
    o.stick.rotation.set(this.sz, 0, this.sx); o.lift.rotation.z = 0.25 + 0.5 * this.up; o.pedals.forEach((p, i) => { p.position.x = 1.19 + (i ? -1 : 1) * -0.05 * this.yaw2; });
    if (on && this.rev > 0.1) { const R = this.model.root, k = 0.0035 * this.rev * (V.grounded ? 1 : 0.4); R.position.y += k * sin(f.t * 71); R.position.x += k * sin(f.t * 63); }
    this.frame.take(this.model.root);
  }
  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, { sx, sz } = this; this.lay.v += f.kick * 0.12;
    const give = clamp(this.lay.to(0, 2, 0.5, dt), -0.03, 0.03), fore = this.fore.to(clamp(-f.a * 0.006 - f.pitch * 0.3, -0.12, 0.14), 1.4, 0.55, dt), out = this.side.to(clamp(-f.roll * 0.3 + sz * 0.2, -0.16, 0.16), 1.4, 0.55, dt);
    s.hip(HIP.x, HIP.y + max(0, give), 0); p.seat = true; p.lean = 0.0 + fore - give; p.hips[1] = -0.1; p.spine[1] = 0.08; p.chest[2] = out; p.spine[2] = out * 0.4;
    // Right hand on the stick, left hand on the lever at the side, feet on the pedals.
    const l = STICK.l - 0.02, ux = -sin(sx), uy = cos(sx) * cos(sz), uz = sin(sz); s.hand(0, STICK.x + ux * l, STICK.y + uy * l, uz * l).bar(0, ux - 0.08, uy, uz); p.grip[0] = 0.88; if (f.horn < 0.4) p.thumb[0] = 1;
    const a = 0.25 + 0.5 * this.up, e = LIFT.l - 0.04; s.hand(1, LIFT.x + cos(a) * e, LIFT.y + sin(a) * e, LIFT.z).bar(1, cos(a), sin(a), 0); p.grip[1] = 0.88;
    for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.foot(i, 1.06 + z * -0.05 * this.yaw2, 0.885, z * 0.17, 0.6, 0.05); p.knee[i] = 0.3; }
    this.floor = null; this.holds(s, 0.55);
    this.head(f, s, dt, { down: 0.1 + 0.25 * max(0, -this.up + (f.vy < -1 ? 0.3 : 0)) + 0.1 * abs(f.pitch), level: 0.6, reach: 0.9 });
  }
}
