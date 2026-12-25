import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';
import { sign, solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Driver } from './cab';
import { Lamps, Sprung } from './craft';
import { type Feel, lag, mix, soft } from './feel';
import { glass, Hands, lamp, type P, type Rim, rim, sheet } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, max, PI } = Math;
const LAMP = 1, GLOSS = 10, TAIL = 11, GLOW = 12;
const TYRE = 0x1c1c1e, DARK = 0x2c3135, BLACK = 0x17191b, MEAT = 0xa93c20, BUN = 0xd99f57, MUSTARD = 0xf6c711, AMBER = 0xff9a1f;
const WHEEL_AT: Rim = { x: 0.23, y: 1.705, z: 0, r: 0.145, rake: 0.75 }, HIP = { x: -0.22, y: 1.435, z: 0 };
/** Middle of the sausage by its length, its radius, and the hole one sits in. */
const mid = (x: number) => 1.42 + 0.24 * ((2 * x) / 6.1) ** 2, R = 0.4, HOLE = [-0.66, 0.56] as const;

export function hotdog(): Model {
  const m = blank(), S = new Shape(), D = new Shape(), body = new THREE.Group(), dog = new THREE.Group(); m.root.add(body); body.add(dog);
  /** Long round-ended roll along x that curves up at the ends. */
  const roll = (r: number, L: number, y: number, z: number, h: number, code = 0, k = 1) => {
    const p: number[][] = [], q: number[] = [], add = (x: number, e: number) => { p.push([x, y + 0.1 * ((2 * x) / L) ** 2 * k, z]); q.push(r * max(0.03, e)); };
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * (PI / 2); add(-L / 2 + r * (1 - sin(a)), sin(a)); }
    for (let i = 1; i < 12; i++) add(-L / 2 + r + ((L - 2 * r) * i) / 12, 1);
    for (let i = 6; i >= 0; i--) { const a = (i / 6) * (PI / 2); add(L / 2 - r * (1 - sin(a)), sin(a)); }
    S.tube(p, q, 16, h, code);
  };
  for (const s of [0.42, -0.42]) roll(0.5, 4.7, 0.98, s, BUN, GLOSS);
  S.tube([[-2.2, 0.62, 0], [2.2, 0.62, 0]], [[0.6, 0.25], [0.6, 0.25]], 12, 0xc98a45);
  for (let i = 0; i < 40; i++) { const x = -2.1 + ((i * 37) % 42) * 0.1, a = 0.3 + ((i * 53) % 10) * 0.12, s = i % 2 ? 1 : -1; S.ball(x, 0.98 + sin(a) * 0.5, s * (0.42 + cos(a) * 0.5), 0.022, 0.016, 0.016, 4, 0x2f2a26); }
  for (const s of [0.4, -0.4]) { S.tube([[2.24, 0.98, s], [2.3, 0.98, s]], [0.14, 0.13], 14, 0xb9bec2, GLOSS); S.disc(2.302, 0.98, s, 0.115, 14, 0xfff5dc, LAMP); S.disc(-2.32, 0.98, s, 0.09, 12, 0xa01818, TAIL, -1); S.disc(-2.32, 0.78, s, 0.045, 10, 0xb8651a, 0, -1); S.disc(2.3, 0.78, s, 0.045, 10, 0xb8651a, 0, 1); }
  // Running boards, to climb up on.
  for (const s of [1, -1]) { S.box(-0.1, 0.42, s * 0.98, 1.7, 0.05, 0.22, DARK); S.box(-0.1, 0.45, s * 0.98, 1.6, 0.012, 0.18, 0x4b5257); }
  body.add(solid(S));
  // ---- the sausage: whole in front and behind, open on top where one sits ----
  const ring = (x: number, r: number, a: number): P => [x, mid(x) + cos(a) * r, sin(a) * r], tip = (x: number) => { const e = 3.05 - R, d = abs(x) - e; return d > 0 ? R * Math.sqrt(max(0.0009, 1 - (d / R) ** 2)) : R; }, all = Array.from({ length: 19 }, (_, i) => (i / 18) * 2 * PI);
  const xs = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), end = Array.from({ length: 7 }, (_, i) => 3.05 - R + R * sin((i / 6) * PI / 2 * 0.998));
  for (const X of [[...end.map((x) => -x).reverse(), ...xs(-2.5, HOLE[0], 6)], [...xs(HOLE[1], 2.5, 6), ...end]]) sheet(D, [...all].reverse().map((a) => X.map((x) => ring(x, tip(x), a))), MEAT, GLOSS);
  const lip = 0.86, open = Array.from({ length: 13 }, (_, i) => lip + (i / 12) * (2 * PI - 2 * lip)), O = xs(HOLE[0], HOLE[1], 5); // from the right edge under the belly to the left one
  sheet(D, [...open].reverse().map((a) => O.map((x) => ring(x, R, a))), MEAT, GLOSS); sheet(D, open.map((a) => O.map((x) => ring(x, R - 0.035, a))), 0x5b2417);
  for (const [x, d] of [[HOLE[0], 1], [HOLE[1], -1]] as const) for (let i = 1; i < all.length; i++) { const p = ring(x, R - 0.01, all[i - 1]), q = ring(x, R - 0.01, all[i]), c: P = [x, mid(x), 0]; if (d > 0) D.quad(c, q, p, c, 0x4a1d12); else D.quad(c, p, q, c, 0x4a1d12); }
  { const e = R + 0.012, L = [...O.map((x) => ring(x, e, lip)), ...[...O].reverse().map((x) => ring(x, e, -lip))]; const front = [0.6, 0.3, 0, -0.3, -0.6].map((k) => ring(HOLE[1] + 0.03, e, lip * k)), back = [-0.6, -0.3, 0, 0.3, 0.6].map((k) => ring(HOLE[0] - 0.03, e, lip * k)); const loop = [...L.slice(0, O.length), ...front, ...L.slice(O.length), ...back]; loop.push(loop[0]); D.tube(loop, loop.map(() => 0.034), 7, 0x3a1a12, 0, false); } // padded rim
  // Mustard, relish, tomatoes, a pickle.
  const mus: number[][] = []; for (let i = 0; i <= 40; i++) { const x = -2.5 + i * 0.125; if (x > HOLE[0] - 0.1 && x < HOLE[1] + 0.32) continue; mus.push([x, mid(x) + 0.41, sin(i * 1.25) * 0.17]); }
  for (const f of [(p: number[]) => p[0] < 0, (p: number[]) => p[0] > 0]) D.tube(mus.filter(f), mus.filter(f).map(() => 0.055), 7, MUSTARD, GLOSS);
  for (let i = 0; i < 26; i++) { const x = -2 + i * 0.16, s = i % 2 ? 1 : -1; D.ball(x, 1.42 + 0.03 * (i % 3), s * (0.44 + 0.03 * (i % 4)), 0.07, 0.05, 0.06, 6, 0x3fae49, GLOSS); }
  for (let i = 0; i < 4; i++) D.ball(-1.5 + i * 1.05, 1.36, 0.56, 0.24, 0.17, 0.05, 10, 0xd8301f, GLOSS);
  D.tube([[-1.9, 1.3, -0.62], [0, 1.27, -0.66], [1.9, 1.3, -0.62]], [0.05, 0.12, 0.05], 8, 0x6b9a2f, GLOSS);
  // Seat, dashboard, pedals.
  D.box(-0.24, 1.29, 0, 0.42, 0.1, 0.4, DARK); D.box(-0.49, 1.52, 0, 0.09, 0.52, 0.4, DARK); D.box(0.0, 1.075, 0, 1.0, 0.03, 0.42, 0x33302c); D.box(0.46, 1.6, 0, 0.06, 0.24, 0.52, DARK); for (const q of [-0.09, 0.09]) D.disc(0.428, 1.64, q, 0.042, 12, 0xf5f4ee, 0, -1); D.tube([[0.25, 1.69, 0], [0.44, 1.56, 0]], [0.018, 0.024], 7, BLACK); for (const q of [-0.08, 0.08]) D.box(0.44, 1.2, q, 0.02, 0.09, 0.07, BLACK);
  dog.add(solid(D));
  dog.add(glass((G) => sheet(G, [0.3, 0.17, 0, -0.17, -0.3].map((q) => [[0.6 - 0.9 * q * q * 1.6, 1.79 + 0.05 * (1 - (q / 0.3) ** 2), q], [0.5 - 0.9 * q * q * 1.6, 1.94 + 0.04 * (1 - (q / 0.3) ** 2), q * 0.95], [0.44 - 0.9 * q * q * 1.6, 2.04 + 0.03 * (1 - (q / 0.3) ** 2), q * 0.86]] as P[]), 0xffffff, 0, true)));
  const helm = rim(dog, WHEEL_AT, BLACK, 0.0125, (W) => { W.beam([0, 0, -0.14], [0, 0, 0.14], 0.022, 0x3a3f42); W.beam([0, 0, 0], [0, -0.14, 0], 0.022, 0x3a3f42); W.tube([[0.015, 0, 0], [-0.018, 0, 0]], [0.036, 0.03], 10, MUSTARD, GLOSS); });
  for (const s of [1, -1]) { const q = sign('NO KETCHUP', 2.1, 0.3, '#fff6d8', '#a3271b', 0.3, 800); q.position.set(0, 0.74, s * 0.93); q.rotation.y = s > 0 ? -PI / 2 : PI / 2; body.add(q); }
  const lamps = new Lamps({ brake: lamp(body, (L) => { for (const s of [0.4, -0.4]) L.disc(-2.326, 0.98, s, 0.095, 12, 0xff2418, GLOW, -1); }), left: lamp(body, (L) => { L.disc(-2.326, 0.78, -0.4, 0.05, 10, AMBER, GLOW, -1); L.disc(2.306, 0.78, -0.4, 0.05, 10, AMBER, GLOW, 1); }), right: lamp(body, (L) => { L.disc(-2.326, 0.78, 0.4, 0.05, 10, AMBER, GLOW, -1); L.disc(2.306, 0.78, 0.4, 0.05, 10, AMBER, GLOW, 1); }) });
  for (const z of [0.74, -0.74]) for (const x of [1.5, -1.5]) { const W = new Shape(); W.wheel(0, 0, 0, 0.36, 0.22, 22, TYRE, 0xf3c10f); for (const d of [1, -1]) W.tube([[0, 0, d * 0.115], [0, 0, d * 0.14]], [0.08, 0.06], 10, 0xb9bec2, GLOSS); const p = new THREE.Group(); p.position.set(x, 0.36, z); m.root.add(p); if (x > 0) m.steer.push(p); m.wheels.push({ o: part(p, W), r: 0.36 }); }
  new Hotdog(m, { body, dog, helm }, lamps);
  return m;
}

/** Up on the running board, a hand on the rim, a leg over the edge, and down into it. */
const IN: Plan = {
  time: 0.72, beside: [-0.15, 1.28, 1.1], land: [-0.15, 1.3, -0.4, [0.05, 1.15]],
  hip: { a: 0.04, b: 0.95, via: [[-0.12, 1.45, 0.98], [-0.14, 1.98, 0.55], [-0.2, 1.86, 0.16]] }, near: { a: 0.4, b: 0.96, via: [[-0.05, 1.5, 0.95], [0.05, 1.95, 0.42], [0.18, 1.8, 0.08]] }, far: { a: 0.05, b: 0.72, via: [[0.05, 0.56, 0.98], [0.1, 1.9, 0.62], [0.22, 1.88, 0.02]] },
  hold: { a: 0.08, b: 0.98, via: [[0.05, 1.74, 0.4], [-0.1, 1.74, 0.4]] }, reach: { a: 0.05, b: 0.9, via: [[0.3, 1.78, 0.32], [0.3, 1.8, 0.1]] }, bow: [[0.25, 0.35, 0.3, 0.8], [0.55, 0.45, 0.22, 0.4], [0.85, 0.12, 0, 0.05], [1, 0, 0, 0]],
};
/** Onto the rim first, then both legs in at once. */
const RIM: Plan = {
  ...IN, time: 0.76, hip: { a: 0.02, b: 0.96, via: [[-0.12, 1.5, 1.02], [-0.14, 1.94, 0.74], [-0.16, 1.92, 0.36]] },
  near: { a: 0.3, b: 0.95, via: [[0.12, 1.3, 1.02], [0.3, 1.95, 0.6], [0.32, 1.85, 0.14]] }, far: { a: 0.22, b: 0.88, via: [[0.14, 1.2, 1.02], [0.34, 1.98, 0.56], [0.36, 1.82, 0.02]] }, bow: [[0.25, 0.3, 0.2, 0.7], [0.55, 0.12, 0.05, 0.45], [0.85, 0.05, 0, 0.05], [1, 0, 0, 0]],
};

/** A hot dog on wheels. The sausage lies in its bun as loosely as a real one, and whoever drives sits in the sausage. */
export class Hotdog extends Driver {
  plan = IN; also = [RIM]; gaze = -0.12; brow = [0.145, 0.19] as const; hop = null; half: [number, number] = [2.4, 0.98]; pipe = [-1.7, 1.86, 0] as const; // the sausage steams
  private readonly jelly: Sprung; private hit = 0;
  constructor(m: Model, private o: { body: THREE.Object3D; dog: THREE.Object3D; helm: THREE.Object3D }, lamps: Lamps) { super(m, new Hands(WHEEL_AT, [0.25, PI - 0.25], 1.2, 0.16), new Sprung(o.body, { dive: 0.0045, lean: 0.0065, hz: 1.5, firm: 0.36, room: 0.07, cy: 0.45 }), lamps); this.jelly = new Sprung(o.dog, { dive: 0.0055, lean: 0.0085, hz: 2.6, firm: 0.13, room: 0.05, cy: 1.1 }); }
  reset(f: Feel) { super.reset(f); this.jelly.reset(); }
  move(f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    const { o } = this;
    this.springs.update(f, dt); this.jelly.update(f, dt); this.lamps.update(f, dt); this.slip = this.slides(f);
    if (f.live) o.body.position.y += 0.001 * sin(f.t * 75) * (1 - soft(0, 3, abs(f.v)));
    this.hands.update(this.helm(f.steer, 2.6), dt); o.helm.rotation.x = -this.hands.turn;
    this.frame.take(this.model.root).inner(o.body).inner(o.dog);
  }
  sit(f: Feel, s: Sketch, dt: number) {
    const p = this.drives(f, s, dt, HIP.x, HIP.y, HIP.z, 1.09, 0.36, { lean: 0.0, knees: 0.02, apart: 0.075 });
    this.hit += ((f.horn < 0.5 ? 1 : 0) - this.hit) * lag(dt, 0.05); this.hands.off[0] = this.hit;
    if (this.hit > 0.01) { const h = p.hands[0], k = this.hit; h[0] = mix(h[0], WHEEL_AT.x - 0.045, k); h[1] = mix(h[1], WHEEL_AT.y + 0.045, k); h[2] = mix(h[2], 0.01, k); p.grip[0] = mix(p.grip[0], 0.4, k); }
  }
}
