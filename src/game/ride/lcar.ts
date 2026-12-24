import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { Shape } from '../../world/build/shape';
import { sign, solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Craft } from './craft';
import { clamp, type Feel, lag, soft, Spring } from './feel';
import { glass, type P, sheet } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, max, PI } = Math;
const LAMP = 1, GLOSS = 10, TAIL = 11, GLOW = 12, STEEL = 0xc3c9cd, RIB = 0xa4abb0, BLACK = 0x17191b, DARK = 0x2c3135, GREY = 0xd6d8d4, FRAME = 0x23282b, SEAT = 0x2f5f9e, BLUE = 0x009cda, YELLOW = 0xf3c10f;
/** Half the length and the width, the floor, sill and top of the windows, where the wall ends and the roof begins. */
const L = 7.3, HW = 1.42, FLOOR = 1.0, SILL = 1.86, HEAD = 2.68, EAVE = 3.12;
const HIP = { x: 6.33, y: 1.625, z: 0.72 }, POWER = { x: 6.77, y: 1.76, z: 0.47, l: 0.13 }, LIFT = { x: 6.77, y: 1.76, z: 0.97, l: 0.13 }, CAB = [5.95, 6.6] as const, FORE = [6.68, 7.06] as const;
const wide = (y: number) => HW - 0.05 * soft(1.9, 3.2, y) - 0.05 * soft(1.25, 0.85, y), nose = (y: number, z: number) => L + 0.16 - 0.1 * soft(1.7, 3.3, y) - 0.2 * (abs(z) / 1.42) ** 4;

export function lcar(): Model {
  const m = blank(), S = new Shape();
  /** A piece of one side wall, with its lining. */
  const wall = (s: number, x0: number, x1: number, y0: number, y1: number, h: number, code = GLOSS, o = 0) => {
    const ys = y1 - y0 > 0.5 ? [y0, (y0 * 2 + y1) / 3, (y0 + y1 * 2) / 3, y1] : [y0, y1], G = ys.map((y) => [[x0, y, s * (wide(y) + o)], [x1, y, s * (wide(y) + o)]] as P[]); sheet(S, s > 0 ? G : G.map((r) => [...r].reverse()), h, code); if (!o) { const I = ys.map((y) => [[x1, y, s * (wide(y) - 0.05)], [x0, y, s * (wide(y) - 0.05)]] as P[]); sheet(S, s > 0 ? I : I.map((r) => [...r].reverse()), GREY); }
  };
  const doors = [[-4.25, -2.95], [2.95, 4.25]] as const, panes = [[-6.95, -5.8], [-5.62, -4.5], [-2.7, -1.6], [-1.45, -0.12], [0.12, 1.45], [1.6, 2.7], [4.5, 5.65]] as const;
  for (const s of [1, -1]) {
    const gaps: (readonly [number, number])[] = [...doors, ...(s > 0 ? [CAB] : [])], holes = [...panes, ...(s < 0 ? [CAB] : []), FORE], spans: [number, number][] = []; let x = -L;
    for (const [a, b] of gaps) { spans.push([x, a]); x = b; } spans.push([x, L]);
    for (const [a, b] of spans) {
      wall(s, a, b, 0.85, SILL, STEEL); wall(s, a, b, HEAD, EAVE, STEEL); for (const y of [1.08, 1.22, 1.36, 1.5, 1.64]) wall(s, a, b, y, y + 0.045, RIB, GLOSS, 0.008); wall(s, a, b, 2.84, 3.04, BLUE, GLOSS, 0.007);
      let q = a; for (const [c, d] of holes) { if (d < a || c > b) continue; wall(s, q, c, SILL, HEAD, FRAME); q = d; } wall(s, q, b, SILL, HEAD, FRAME);
    }
    for (const [a, b] of gaps) { wall(s, a, b, 2.9, EAVE, STEEL); wall(s, a, b, 0.85, FLOOR, 0x8d9397); wall(s, a, b, 2.92, 3.04, BLUE, GLOSS, 0.007); }
    // Passengers' doors: shut in the air and shut now.
    for (const [a, b] of doors) for (const k of [0, 1]) { const w = (b - a) / 2, x0 = a + k * w + 0.012, x1 = x0 + w - 0.024, o = -0.03; wall(s, x0, x1, FLOOR, 1.74, 0xaeb5ba, GLOSS, o); wall(s, x0, x1, 2.68, 2.9, 0xaeb5ba, GLOSS, o); wall(s, x0, x0 + 0.1, 1.74, 2.68, 0xaeb5ba, GLOSS, o); wall(s, x1 - 0.1, x1, 1.74, 2.68, 0xaeb5ba, GLOSS, o); }
    // Benches along the walls, a ledge below the windows, a rail to hold on to.
    for (const [a, b] of [[-6.9, -4.5], [-2.7, 2.7], [4.5, 5.6]]) { const n = Math.round((b - a) / 0.48), w = (b - a) / n; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * w; S.box(c, FLOOR + 0.44, s * 1.08, w - 0.05, 0.07, 0.44, SEAT); S.quad([c + (w / 2 - 0.03) * s, FLOOR + 0.46, s * 1.27], [c - (w / 2 - 0.03) * s, FLOOR + 0.46, s * 1.27], [c - (w / 2 - 0.03) * s, FLOOR + 0.88, s * 1.33], [c + (w / 2 - 0.03) * s, FLOOR + 0.88, s * 1.33], SEAT); } S.box((a + b) / 2, FLOOR + 0.2, s * 1.2, b - a - 0.1, 0.38, 0.26, 0x55595c); }
    S.tube([[-6.6, 2.72, s * 0.72], [5.6, 2.72, s * 0.72]], [0.016, 0.016], 6, 0xd9dde0, GLOSS); S.box(-0.6, 3.27, s * 0.78, 12, 0.03, 0.18, 0xfff6df, 8);
    // Trucks and what lies between them.
    S.box(s * 4.9, 0.5, 0, 2.6, 0.5, 2.0, 0x34383b); for (const d of [-0.85, 0.85]) for (const z of [0.72, -0.72]) S.wheel(s * 4.9 + d, 0.36, z, 0.36, 0.12, 16, 0x54585b, 0x83898d); S.box(s * (L + 0.22), 0.72, 0, 0.36, 0.2, 0.3, DARK); S.tube([[s * (L + 0.36), 0.72, 0], [s * (L + 0.46), 0.72, 0]], [0.13, 0.13], 10, 0x54585b);
  }
  // Roof with round shoulders and its lining, front and back, floor.
  const R = [[1.37, EAVE], [1.33, 3.26], [1.2, 3.4], [0.95, 3.51], [0.5, 3.58], [0, 3.6]], prof = [...R, ...[...R].reverse().slice(1).map(([a, y]) => [-a, y])];
  /** Height of the roof above a place across the car. */
  const top = (z: number) => { const a = abs(z); for (let i = 1; i < R.length; i++) if (a >= R[i][0]) { const [p, q] = [R[i - 1], R[i]]; return p[1] + ((q[1] - p[1]) * (p[0] - a)) / (p[0] - q[0]); } return R[0][1]; };
  sheet(S, prof.map(([a, y]) => [-L - 0.02, -L + 0.3, 0, L - 0.35, nose(y, a) - 0.015].map((x): P => [x, y - 0.07 * soft(L - 0.4, L + 0.1, abs(x)), a])), STEEL, GLOSS); sheet(S, [...prof].reverse().map(([a, y]) => [-L + 0.05, 0, L].map((x): P => [x, Math.min(y, 3.36) - 0.05, a * 0.96])), 0xe9e8e2);
  S.box(-0.5, FLOOR - 0.04, 0, 13.6, 0.08, 2.7, 0x5a5f63); S.box(L - 0.35, FLOOR - 0.04, 0, 0.75, 0.08, 2.5, 0x5a5f63); S.quad([-L, 0.85, -1.36], [L, 0.85, -1.36], [L, 0.85, 1.36], [-L, 0.85, 1.36], 0x2b2f32); S.box(0, 0.62, 0, 5, 0.4, 2.2, 0x3b4043); for (const x of [-3.2, 3.2]) S.box(x, 3.66, 0, 2.4, 0.2, 1.5, 0x9aa1a6);
  /** A piece of the front (1) or the back (-1), from z0 to z1 as one stands before it. */
  const end = (d: number, z0: number, z1: number, y0: number, y1: number, h: number, code = GLOSS, o = 0, T = S) => {
    const n = max(1, Math.ceil(abs(z1 - z0) / 0.3)), zs = Array.from({ length: n + 1 }, (_, i) => z0 + ((z1 - z0) * i) / n), ys = y1 - y0 > 0.5 ? [y0, (y0 + y1) / 2, y1] : [y0, y1], G = ys.map((y) => zs.map((z): P => { const q = z * (wide(y) / HW); return [d * (nose(y, z) + o), y, q]; })); sheet(T, d > 0 ? G.map((r) => [...r].reverse()) : G, h, code);
  };
  for (const d of [1, -1]) {
    end(d, -1.42, 1.42, 0.85, SILL - 0.04, STEEL); { const zs = Array.from({ length: 17 }, (_, i) => -1 + i / 8), G = [0, 0.35, 0.7, 1].map((t) => zs.map((u): P => { const z = u * wide(HEAD), y = HEAD + 0.08 + (top(u * 1.37) - 0.085 - HEAD - 0.08) * t; return [d * nose(y, z), y, z * (y > EAVE ? 1 : wide(y) / wide(HEAD))]; })); sheet(S, d > 0 ? G.map((r) => [...r].reverse()) : G, 0x1a1d20, GLOSS); } for (const [a, b] of [[-1.42, -1.24], [-0.43, -0.37], [0.37, 0.43], [1.24, 1.42]]) end(d, a, b, SILL - 0.05, HEAD + 0.09, 0x1a1d20);
    end(d, -1.42, 1.42, 1.12, 1.36, BLUE, GLOSS, 0.006); end(d, -0.4, 0.4, 0.98, SILL - 0.04, 0xaeb5ba, GLOSS, 0.012); for (const z of [-0.95, 0.95]) { S.tube([[d * (L + 0.05), 1.24, z], [d * (L + 0.15), 1.24, z]], [0.12, 0.11], 14, STEEL, GLOSS); S.disc(d * (L + 0.153), 1.24, z, 0.095, 14, d > 0 ? 0xfff5dc : 0xd01818, d > 0 ? LAMP : TAIL, d); S.ball(d * (L + 0.0), 3.22, z * 1.12, 0.05, 0.05, 0.05, 6, d > 0 ? 0x66e0ff : 0xff2020, GLOW); }
    S.tube([[d * (L + 0.11), 1.05, 0.32], [d * (L + 0.17), 1.2, 0.32], [d * (L + 0.16), 1.7, 0.32], [d * (L + 0.1), 1.78, 0.32]], [0.012, 0.012, 0.012, 0.012], 5, YELLOW, GLOSS);
    // The inside of the ends.
    const I = (z0: number, z1: number, y0: number, y1: number) => { const x = d * (L - 0.06), p = [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]; if (d < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], GREY); }; I(-1.3, 1.3, FLOOR, SILL - 0.04); I(-1.3, 1.3, HEAD + 0.08, 3.3);
  }
  // The motorman's cab: a wall behind the stool with a window, the console.
  const back = (z0: number, z1: number, y0: number, y1: number) => S.box(5.82, (y0 + y1) / 2, (z0 + z1) / 2, 0.05, y1 - y0, z1 - z0, GREY); back(0.18, 1.34, FLOOR, 1.9); back(0.18, 1.34, 2.66, 3.3); back(0.18, 0.28, 1.9, 2.66); back(1.24, 1.34, 1.9, 2.66); S.box(6.6, FLOOR + 0.42, 0.2, 1.5, 0.84, 0.04, GREY);
  S.box(HIP.x - 0.02, HIP.y - 0.14, HIP.z, 0.42, 0.1, 0.46, DARK); S.box(HIP.x - 0.235, HIP.y + 0.16, HIP.z, 0.08, 0.42, 0.42, DARK); S.tube([[HIP.x, FLOOR, HIP.z], [HIP.x, HIP.y - 0.18, HIP.z]], [0.1, 0.055], 9, BLACK); S.tube([[HIP.x - 0.21, HIP.y - 0.12, HIP.z], [HIP.x - 0.24, HIP.y + 0.05, HIP.z]], [0.025, 0.025], 6, BLACK);
  sheet(S, [0.22, 0.5, 0.94, 1.3].map((z) => [[7.02, FLOOR, z], [6.98, 1.5, z], [6.68, 1.68, z], [6.68, 1.745, z], [6.92, 1.765, z], [7.08, 1.86, z], [7.28, 1.86, z]] as P[]).map((r) => [...r].reverse()), DARK); S.quad([6.68, 1.745, 0.22], [7.28, 1.86, 0.22], [7.02, FLOOR, 0.22], [6.98, 1.5, 0.22], DARK, 0, true);
  for (const [z, w] of [[0.6, 0.05], [0.72, 0.05], [0.84, 0.05]]) S.disc(6.998, 1.852, z, w, 14, 0xf5f4ee, 0, -1); S.box(7.1, 1.93, 1.12, 0.05, 0.13, 0.18, BLACK); S.box(7.073, 1.93, 1.12, 0.006, 0.1, 0.15, 0x66e0ff, GLOW); for (const [z, h] of [[0.36, RED], [0.36 + 0.07, 0x30a050]] as const) S.tube([[6.8, 1.75, z - 0.04], [6.8, 1.775, z - 0.04]], [0.018, 0.018], 8, h, GLOSS); for (const s of [POWER, LIFT]) S.tube([[s.x, s.y - 0.03, s.z], [s.x, s.y + 0.02, s.z]], [0.055, 0.04], 12, BLACK, GLOSS);
  S.box(6.82, FLOOR + 0.05, HIP.z, 0.26, 0.05, 0.5, 0x3a4045);
  for (const x of [-4.4, -2.8, -1.4, 0, 1.4, 2.8, 4.4]) S.tube([[x, FLOOR, x % 2.8 ? 0.25 : -0.25], [x, 3.3, x % 2.8 ? 0.25 : -0.25]], [0.017, 0.017], 7, 0xd9dde0, GLOSS);
  for (const s of [1, -1]) { S.box(s * 4.9, 0.12, 0, 2.2, 0.06, 1.6, 0x66e0ff, GLOW); S.box(0, 0.36, s * 1.1, 6, 0.06, 0.1, 0x66e0ff, GLOW); }
  for (const [y, z] of [[0.52, 1.5], [0.86, 1.46]]) S.box(6.3, y, z, 0.5, 0.03, 0.14, YELLOW); for (const x of [6.06, 6.54]) S.beam([x, 0.5, 1.47], [x, 0.96, 1.4], 0.025, YELLOW);
  m.root.add(solid(S));
  m.root.add(glass((G) => {
    for (const s of [1, -1]) for (const [a, b] of [...panes, ...(s < 0 ? [CAB] : []), FORE, ...doors.map(([p, q]) => [p + 0.11, q - 0.11] as const)]) { const g = [SILL - 0.13 * (doors.some((d) => a > d[0] && b < d[1]) ? 1 : 0), HEAD].map((y) => [[a, y, s * (wide(y) - 0.02)], [b, y, s * (wide(y) - 0.02)]] as P[]); sheet(G, s > 0 ? g : g.map((r) => [...r].reverse()), 0xffffff); }
    for (const d of [1, -1]) end(d, -1.26, 1.26, SILL - 0.05, HEAD + 0.09, 0xffffff, 0, -0.02, G); G.quad([5.85, 1.9, 0.28], [5.85, 1.9, 1.24], [5.85, 2.66, 1.24], [5.85, 2.66, 0.28], 0xffffff, 0, true);
  }));
  for (const d of [1, -1]) { const q = sign('ANYWHERE EXPRESS', 1.5, 0.27, '#ffffff', '#0a5ea8', 1.1); q.position.set(d * (nose(3.0, 0.75) + 0.05), 2.99, 0); q.rotation.y = d > 0 ? 0 : PI; m.root.add(q); }
  // Handles of the console, and the door of the cab.
  const [power, lift] = [POWER, LIFT].map((o, i) => { const H = new Shape(); H.tube([[0, 0, 0], [0, o.l, 0]], [0.012, 0.011], 7, 0xd9dde0, GLOSS); H.tube([[0, o.l, -0.058], [0, o.l, 0.058]], [0.018, 0.018], 9, i ? BLACK : RED, GLOSS); return part(m.root, H, o.x, o.y, o.z); });
  const D = new Shape(), w = CAB[1] - CAB[0] - 0.02, q = (a0: number, a1: number, c0: number, c1: number, h: number) => { for (const d of [1, -1]) { const o = d > 0 ? 0 : -0.045, p = [[a0, c0, wide(c0) + o], [a1, c0, wide(c0) + o], [a1, c1, wide(c1) + o], [a0, c1, wide(c1) + o]]; if (d < 0) p.reverse(); D.quad(p[0], p[1], p[2], p[3], h, GLOSS); } };
  q(0, w, FLOOR, SILL, STEEL); q(0, w, HEAD, 2.9, STEEL); q(0, 0.08, SILL, HEAD, FRAME); q(w - 0.08, w, SILL, HEAD, FRAME); D.tube([[0.06, 1.55, HW + 0.02], [0.06, 1.8, HW + 0.02]], [0.012, 0.012], 5, YELLOW, GLOSS); const door = new THREE.Group(); door.position.set(CAB[0] + 0.01, 0, 0); door.add(solid(D), glass((G) => G.quad([0.08, SILL, wide(SILL) - 0.02], [w - 0.08, SILL, wide(SILL) - 0.02], [w - 0.08, HEAD, wide(HEAD) - 0.02], [0.08, HEAD, wide(HEAD) - 0.02], 0xffffff))); m.root.add(door);
  new LCar(m, { power, lift, door });
  return m;
}
const RED = 0xd31f36;

/** Up two steps and in through the door of the cab, which slides back along the wall. */
const IN: Plan = {
  time: 0.82, beside: [6.35, 1.95, 1.2], land: [6.35, 1.95, -1.1, [6.42, 1.86]], only: 0,
  hip: { a: 0.04, b: 0.95, via: [[6.35, 1.35, 1.6], [6.33, 1.82, 1.32], [6.3, 1.78, 0.95]] }, near: { a: 0.3, b: 0.98, via: [[6.4, 0.62, 1.56], [6.42, 1.0, 1.5], [6.5, 1.14, 1.05]] }, far: { a: 0.03, b: 0.74, via: [[6.36, 0.62, 1.6], [6.45, 1.12, 1.2]] },
  hold: { a: 0.5, b: 0.98 }, reach: { a: 0.45, b: 0.94 }, bow: [[0.2, 0.22, 0.05, 1.3], [0.6, 0.2, 0, 0.9], [0.85, 0.12, 0, 0.2], [1, 0, 0, 0]],
};

/** An L car without tracks: there is nothing to steer, so the left hand has the power and the right one the height. */
export class LCar extends Craft {
  plan = IN; gaze = -0.15; hop = null; half: [number, number] = [7.6, 1.5];
  private p1 = 0; private p2 = 0; private k = 0; private want = 0; private readonly fore = new Spring(); private readonly side = new Spring(); private readonly lay = new Spring();
  constructor(m: Model, private o: { power: THREE.Object3D; lift: THREE.Object3D; door: THREE.Object3D }) { super(m); }
  reset(_f: Feel) { for (const s of [this.fore, this.side, this.lay]) s.set(0); }
  doorway(_side: 1 | -1, open: boolean) { const w = open ? 1 : 0; if (w !== this.want) { this.want = w; audio.hiss(2400, 0.6, 0.12, 0.3, 0, 0.02, 'bandpass', 1300); } }
  move(f: Feel, dt: number, V: Vehicle, q: Drive) {
    const o = this.o, on = V.live;
    this.p1 += ((on ? q.fwd * (q.boost ? 1 : 0.6) : 0) - this.p1) * lag(dt, 0.1); this.p2 += ((on ? q.up : 0) - this.p2) * lag(dt, 0.1); o.power.rotation.z = -this.p1 * 0.6; o.lift.rotation.z = this.p2 * 0.6;
    this.k += (this.want - this.k) * lag(dt, 0.08); o.door.position.x = CAB[0] + 0.01 - 0.66 * this.k; o.door.position.z = -0.055 * soft(0, 0.25, this.k);
    if (on && !V.grounded) { const R = this.model.root; R.position.y += 0.012 * sin(f.t * 1.3); } // it rides on nothing, and one can tell
    this.frame.take(this.model.root);
  }
  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p; this.lay.v += f.kick * 0.1;
    const give = clamp(this.lay.to(0, 2, 0.5, dt), -0.03, 0.03), fore = this.fore.to(clamp(-f.a * 0.006 - f.pitch * 0.35, -0.12, 0.14), 1.3, 0.55, dt), out = this.side.to(clamp(-f.roll * 0.35, -0.15, 0.15), 1.3, 0.55, dt);
    s.hip(HIP.x, HIP.y + max(0, give), HIP.z); p.seat = true; p.lean = 0.02 + fore - give; p.hips[1] = -0.08; p.spine[1] = 0.07; p.chest[2] = out; p.spine[2] = out * 0.4;
    const hand = (i: 0 | 1, o: typeof POWER, a: number) => { s.hand(i, o.x + sin(a) * o.l, o.y + cos(a) * o.l, o.z).bar(i, 0, 0, i ? 1 : -1); p.grip[i] = 0.84; }; hand(1, POWER, this.p1 * 0.6); hand(0, LIFT, -this.p2 * 0.6);
    s.foot(0, 6.76, FLOOR + 0.15, HIP.z + 0.1, 0.12, 0.08); s.foot(1, 6.72, FLOOR + 0.15, HIP.z - 0.11, 0.12, 0.08); p.knee[0] = p.knee[1] = 0.12;
    this.floor = null; this.holds(s, 0.55); this.head(f, s, dt, { down: 0.12 + 0.2 * soft(1, 6, -f.vy), level: 0.6, reach: 0.9 });
  }
}
