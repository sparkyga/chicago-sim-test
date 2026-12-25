import * as THREE from 'three';
import { Burden } from '../../anim/burden';
import type { Pose } from '../../anim/solve';
import { ANKLE } from '../../anim/solve';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { ease, rod } from '../shows/kit';
import { SEAT } from './plan';

export type Bite = 'burger' | 'hotdog' | 'popsicle' | 'slush' | 'cocoa';
const { cos, sin, PI } = Math;
/** Everything lies in the frame of the right hand: along -y, the thumb toward +x, and the palm looks along -z. Built in three parts, so that a bite leaves out the last. */
const DRAW: Record<Bite, (S: Shape, mark: () => void) => void> = {
  burger(S, mark) {
    const o = [0.012, -0.082, -0.05], L: [r: number, z0: number, z1: number, c: number][] = [[0.05, 0.03, 0.012, 0xc98a45], [0.054, 0.012, -0.002, 0x5a3020], [0.057, -0.002, -0.006, 0xf0b32c], [0.06, -0.006, -0.011, 0x6fae3a], [0.052, -0.011, -0.02, 0xd59a50], [0.042, -0.02, -0.032, 0xd59a50]];
    for (let k = 0; k < 3; k++) { // three slices; the last one is on the side of the mouth
      const a0 = PI / 2 + PI / 3 + (k * 2 * PI) / 3, n = 7, p = (r: number, a: number, z: number) => [o[0] + cos(a) * r, o[1] + sin(a) * r, o[2] + z];
      L.forEach(([r, z0, z1, c], j) => { const r1 = j > 3 ? (j === 4 ? 0.047 : 0.02) : r; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 2.0944, b = a0 + ((i + 1) / n) * 2.0944; S.quad(p(r, a, z0), p(r, b, z0), p(r1, b, z1), p(r1, a, z1), c, 0, true); S.quad(p(0, 0, z0), p(r, a, z0), p(r, b, z0), p(r, b, z0), c, 0, true); S.quad(p(0, 0, z1), p(r1, a, z1), p(r1, b, z1), p(r1, b, z1), c, 0, true); } for (const a of [a0, a0 + 2.0944]) S.quad(p(0, 0, z0), p(r, a, z0), p(r1, a, z1), p(0, 0, z1), c, 0, true); }); mark();
    }
  },
  hotdog(S, mark) {
    const o = [0.014, -0.08, -0.046], X = [-0.1, -0.034, 0.034, 0.1]; // it lies across the fingers, its near end is on the side of the thumb
    for (let i = 0; i < 3; i++) { const a = o[0] + X[i], b = o[0] + X[i + 1], k = (x: number) => 1 - 0.4 * Math.max(0, (Math.abs(x - o[0]) - 0.07) / 0.03), T = (dy: number, dz: number, r: number, c: number, more = 0) => { const x0 = i === 0 ? a - more : a, x1 = i === 2 ? b + more : b, xs = [x0, (x0 + x1) / 2, x1]; S.tube(xs.map((x) => [x, o[1] + dy, o[2] + dz]), xs.map((x) => r * k(x)), 9, c, more ? M.GLOSS : 0); }; T(0.017, 0, 0.018, 0xd59a50); T(-0.017, 0, 0.018, 0xc88a42); T(0, 0.012, 0.02, 0xc88a42); T(0, -0.012, 0.0125, 0xa23c1f, 0.014); rod(S, Array.from({ length: 7 }, (_, q) => { const x = a + ((b - a) * q) / 6; return [x, o[1] + 0.006 * sin(x * 190), o[2] - 0.0245]; }), 0.003, 0xf2c010, M.GLOSS, 5); mark(); }
  },
  popsicle(S, mark) { const y = -0.078, z = -0.036; S.box(0.005, y, z, 0.11, 0.011, 0.004, 0xdcbf8c); for (const [a, b, c] of [[0.045, 0.085, 0x3f6fc4], [0.085, 0.122, 0xf3f1ea], [0.122, 0.15, 0xd8343f]] as const) { S.tube(b > 0.14 ? [[a, y, z], [b - 0.012, y, z], [b, y, z]] : [[a, y, z], [b, y, z]], b > 0.14 ? [[0.025, 0.012], [0.025, 0.012], [0.015, 0.007]] : [[0.025, 0.012], [0.025, 0.012]], 12, c, M.GLOSS); mark(); } },
  slush(S, mark) { const y = -0.08, z = -0.046; S.tube([[-0.06, y, z], [0.06, y, z]], [0.028, 0.038], 14, 0xf3f1ea); S.tube([[-0.02, y, z], [0.03, y, z]], [0.0325, 0.0365], 14, 0x3f8fc4, 0, false); S.tube([[0.055, y, z], [0.075, y, z], [0.09, y, z]], [0.036, 0.028, 0.01], 12, 0xd8343f, M.GLOSS); rod(S, [[0.02, y, z], [0.12, y + 0.004, z], [0.145, y + 0.024, z]], 0.0036, 0xf3f1ea, 0, 6); mark(); mark(); mark(); },
  cocoa(S, mark) { const y = -0.082, z = -0.045; S.tube([[-0.05, y, z], [0.055, y, z]], [0.034, 0.041], 14, 0x54748c); S.tube([[0.046, y, z], [0.05, y, z]], [0.034, 0.034], 12, 0x3a2114); mark(); mark(); mark(); },
};
const BITES = [2.2, 9.5, 17];
export const FED = 21;

/** What the player has in the right hand, in the chair and for a while afterwards. */
export class Mine {
  what: Bite | null = null;
  private m: THREE.Mesh | null = null; private ends: number[] = []; private eating = -1; private left = 3; private lift = 0; private shown = 0; private out = 0;
  /** Seconds left for something that is carried down the street. */
  private walk = 0;
  private readonly weight = new Burden();
  private readonly load = { hands: [[0.3, 1.08, 0.2], null] as [[number, number, number], null], bar: [[0.25, 1, -0.1], null] as Pose['bar'], grip: [0.8, 0.27] as [number, number] };
  constructor(private g: Game) {}
  give(w: Bite, eat = true) {
    this.clear(); const S = new Shape(); this.ends = [0]; DRAW[w](S, () => { this.ends.push(S.idx.n); }); this.m = solid(S, true); this.m.castShadow = true; this.what = w; this.left = 3; this.eating = eat ? 0 : -1; this.g.avatar.hold(this.m);
  }
  clear() { if (this.g.avatar.carrying === this.load) this.g.avatar.carrying = null; if (this.m) { this.g.avatar.hold(null); this.m.geometry.dispose(); } this.m = null; this.what = null; this.eating = -1; this.walk = 0; }
  /** Takes it along for so many seconds. */
  carry(seconds: number) { if (this.what) this.walk = seconds; }
  get carried() { return this.walk > 0; }
  update(dt: number) {
    this.lift = 0;
    if (this.eating >= 0 && this.what) {
      const a = this.eating, t = (this.eating += dt);
      for (const b of BITES) { this.lift = Math.max(this.lift, ease(t, b - 0.7, b - 0.1) * (1 - ease(t, b + 0.3, b + 1))); if (a < b && t >= b) { this.left--; this.m!.geometry.setDrawRange(0, this.ends[this.left]); audio.hiss(1500, 0.8, 0.09, 0.1); if (this.left && this.what !== 'cocoa') audio.hiss(2400, 0.9, 0.05, 0.06, 0.4); } }
      if (t > FED - 2 && this.left === 0) this.clear();
    }
    this.shown += ((this.what ? 1 : 0) - this.shown) * (1 - Math.exp(-6 * dt)); this.out += (this.lift - this.out) * (1 - Math.exp(-14 * dt));
    if (this.walk > 0) {
      const { g } = this, busy = !!g.act || (g.garage.riding && !g.garage.walking) || g.player.swimming; if ((this.walk -= dt) <= 0) { this.clear(); return; }
      if (busy) { this.clear(); return; }
      const h = this.load.hands[0]; h[0] = g.first ? 0.5 : 0.3; h[1] = g.first ? 1.36 : 1.08; h[2] = g.first ? 0.24 : 0.2; if (!g.first) { const b = this.weight.update(dt, g.avatar.body, 0.1); h[0] += b[0]; h[1] += b[1]; h[2] += b[2]; } g.avatar.carrying = this.load;
    }
  }
  /** Back in the webbing, arms on the armrests, legs out; and whatever there is to eat on its way to the mouth now and then. */
  pose(t: number): Pose {
    const h = SEAT.h, s = this.shown, u = this.out * (this.g.first ? 0.4 : 1) /* or there is nothing to be seen but a burger */, m = (a: number, b: number, k: number) => a + (b - a) * k, x = m(m(0.2, 0.3, s), 0.185, u), y = m(m(0.665, 0.70, s), h + 0.665, u), z = m(m(0.27, 0.19, s), 0.035, u), bar = s > 0.5;
    return { hip: [-0.02, h + 0.085, 0], lean: -0.24 + 0.16 * u, look: 0.1 + 0.05 * u + 0.012 * sin(t * 0.9), twist: 0, seat: true, hands: [[x, y, z], [0.17 + 0.004 * sin(t * 0.7), 0.665, -0.275]], palm: [bar ? null : [0, -1, 0], [0, -1, 0]], tips: [bar ? null : [1, -0.12, -0.05], [1, -0.12, 0.05]], bar: bar ? [[0.25 - 0.95 * u, 1 - 0.3 * u, -0.1], null] : undefined, bend: [[-0.3, -0.7, 0.9], [-0.4, -0.6, -0.9]], grip: [bar ? 0.75 : 0.35, 0.35], feet: [[0.47, ANKLE, 0.13], [0.39, ANKLE, -0.12]], toe: [0, 0], out: [0.2, 0.15] };
  }
}
