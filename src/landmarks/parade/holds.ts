import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { Motion } from '../../anim/clips';
import { Sketch } from '../../anim/modes';
import { B, Body } from '../../anim/rig';
import { nudge, pose } from '../../anim/solve';
import type { Shape } from '../../world/build/shape';
import { bass, cymbalL, cymbalR, mallet, piccolo, ring, slide, snare, SNARE, stick, trombone, trumpet, tuba, type P3 } from './brass';

export const KINDS = ['trombone', 'trumpet', 'piccolo', 'snare', 'bass', 'cymbals', 'tuba'] as const;
export type Kind = (typeof KINDS)[number];

/** A hand on an instrument, in the frame of the instrument: the middle of the grip and the way it runs, or the wrist with the way palm and fingers look. */
interface Grip { at: P3; bar?: P3; palm?: P3; tips?: P3; grip: number; elbow?: P3 }
interface Plan {
  /** What hangs on the chest, what slides on it, and what is in the hands. */
  body: (() => Shape) | null; slides?: () => Shape; hands?: [() => Shape, () => Shape];
  hold: [Grip, Grip] | null;
  /** Down: where the pivot goes, and how far it is turned. */
  pivot: P3; to: P3; turn: P3;
}
const { sin, cos, PI, min, max } = Math;
const T: P3 = (() => { const a = 0.78, u = -sin(a) * 0.3, v = cos(a) * 0.4, l = Math.hypot(u, v); return [u / l, (v * 0.795) / l, (-v * 0.607) / l]; })();
export const PLANS: Record<Kind, Plan> = {
  trumpet: { body: trumpet, pivot: [0.36, 1.5, 0], to: [0.29, 1.14, 0.01], turn: [0, 0.12, -0.95], hold: [
    { at: [0.262, 1.522, 0.072], palm: [0.1, -0.5, -0.85], tips: [0.86, 0.28, -0.42], grip: 0.42, elbow: [-0.25, -1, 0.75] }, { at: [0.366, 1.488, -0.014], bar: [0.08, 1, 0.05], grip: 0.95, elbow: [-0.1, -1, -0.62] }] },
  trombone: { body: trombone, slides: slide, pivot: [0.187, 1.505, 0], to: [0.2, 1.2, -0.03], turn: [0, 0.1, -0.86], hold: [
    { at: [0.236, 1.502, 0.012], bar: [0, 1, 0], grip: 0.6, elbow: [-0.2, -1, 0.7] }, { at: [0.188, 1.5, -0.012], bar: [0.1, 1, 0], grip: 0.95, elbow: [0.05, -1, -0.75] }] },
  piccolo: { body: piccolo, pivot: [0.128, 1.545, 0.17], to: [0.23, 1.17, 0.0], turn: [0.95, 0, 0.3], hold: [
    { at: [0.135, 1.538, 0.255], bar: [0, 0.05, -1], grip: 0.62, elbow: [-0.3, -0.75, 1] }, { at: [0.138, 1.538, 0.125], bar: [0, 0.05, -1], grip: 0.62, elbow: [0.5, -0.8, -0.8] }] },
  tuba: { body: tuba, pivot: [0, 1.1, 0], to: [0, 1.1, 0], turn: [0, 0, 0], hold: [
    { at: [0.236, 1.236, 0.105], palm: [0.15, -1, -0.1], tips: [0.9, -0.12, -0.42], grip: 0.36, elbow: [-0.4, -0.8, 0.8] }, { at: ((p) => [p[0] + 0.004, p[1], p[2] - 0.006])(ring(0.78)) as P3, bar: T, grip: 0.9, elbow: [0.1, -1, -0.7] }] },
  snare: { body: snare, hands: [stick, stick], pivot: [0, 1, 0], to: [0, 1, 0], turn: [0, 0, 0], hold: null },
  bass: { body: bass, hands: [mallet, mallet], pivot: [0, 1, 0], to: [0, 1, 0], turn: [0, 0, 0], hold: null },
  cymbals: { body: null, hands: [cymbalR, cymbalL], pivot: [0, 1, 0], to: [0, 1, 0], turn: [0, 0, 0], hold: null },
};

const S = new Sketch(), E = new Euler(), Q = new Quaternion(), V = new Vector3(), M1 = new Matrix4(), ONE = new Vector3(1, 1, 1), HIPS = new Body();
const ease = (k: number) => k * k * (3 - 2 * k), mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** What trunk, head and arms of one musician do on top of marching: an instrument held, raised and lowered, and played. Set the numbers, and the rest follows. */
export class Playing implements Motion {
  readonly length = 1; readonly loop = true;
  readonly grips: [number, number] = [0.9, 0.9];
  /** 1: at the lips, or ready to strike. 0: held low. */
  up = 0;
  /** How far the slide of a trombone is out, in metres. */
  out = 0;
  /** Right and left stick, mallet or cymbal: 0 touches, 1 is as far away as it gets. */
  lift: [number, number] = [0, 0];
  /** The trunk: turned to the left, and tipped to the right, in radians. And a bow. */
  turn = 0; tip = 0; bow = 0;
  /** Head: turned to the left, and down. */
  face = 0; look = 0.03;
  /** Where the instrument is, seen from the chest; and in the frame of a figure that stands still. */
  readonly rel = new Matrix4(); readonly still = new Matrix4();
  private readonly body = new Body(); private was = [NaN, 0, 0, 0, 0, 0];
  readonly plan: Plan;
  constructor(readonly kind: Kind) { this.plan = PLANS[kind]; }

  /** Work out the body, if anything has changed. */
  private solve() {
    const w = this.was, L = this.lift;
    if (Math.abs(w[0] - this.up) < 1e-4 && Math.abs(w[1] - this.out) < 5e-4 && Math.abs(w[2] - L[0]) < 2e-3 && Math.abs(w[3] - L[1]) < 2e-3 && Math.abs(w[4] - this.face) < 2e-3 && Math.abs(w[5] - this.look) < 2e-3) return;
    w[0] = this.up; w[1] = this.out; w[2] = L[0]; w[3] = L[1]; w[4] = this.face; w[5] = this.look;
    S.rest(); const p = S.p, k = ease(this.up), P = this.plan, X = this.still; p.lean = -0.015; p.look = this.look; p.face = this.face;
    // The instrument turns about the place where the left hand has hold of it.
    const d = 1 - k; E.set(P.turn[0] * d, P.turn[1] * d, P.turn[2] * d); X.compose(V.set(mix(P.to[0], P.pivot[0], k) + 0.05 * sin(PI * k) * (P.hold && this.kind !== 'tuba' ? 1 : 0), mix(P.to[1], P.pivot[1], k), mix(P.to[2], P.pivot[2], k)), Q.setFromEuler(E), ONE).multiply(M1.makeTranslation(-P.pivot[0], -P.pivot[1], -P.pivot[2]));
    if (P.hold) for (const i of [0, 1] as const) {
      const g = P.hold[i]; V.set(g.at[0] + (i ? 0 : this.out), g.at[1], g.at[2]).applyMatrix4(X); S.hand(i, V.x, V.y, V.z);
      if (g.bar) { V.fromArray(g.bar).applyQuaternion(Q); S.bar(i, V.x, V.y, V.z); } if (g.palm) { V.fromArray(g.palm).applyQuaternion(Q); S.palm(i, V.x, V.y, V.z); } if (g.tips) { V.fromArray(g.tips).applyQuaternion(Q); S.tips(i, V.x, V.y, V.z); }
      if (g.elbow) S.bend(i, g.elbow[0], g.elbow[1] - 0.6 * d, g.elbow[2] * (1 - 0.3 * d)); p.grip[i] = this.grips[i] = g.grip;
    } else this[this.kind as 'snare' | 'bass' | 'cymbals'](k);
    pose(this.body, p);
    this.rel.copy(M1.compose(V.fromArray(this.body.p, B.chest * 3), Q.fromArray(this.body.w, B.chest * 4), ONE).invert()).multiply(X);
  }

  private snare(k: number) {
    const { x, y, z } = SNARE;
    for (const i of [0, 1] as const) {
      const s = i ? -1 : 1, h = this.lift[i] * k, tx = x + 0.012, ty = y + 0.01 + 0.27 * h, tz = z + 0.05 * s, gx = 0.125 - 0.012 * h, gy = 1.05 + 0.045 * h, gz = z + s * (0.235 + 0.012 * h);
      S.hand(i, gx, gy, gz).bar(i, tx - gx, ty - gy, tz - gz).tips(i, 0.35, -0.55, -0.6 * s).bend(i, -0.55, -0.6, 0.75 * s); S.p.grip[i] = this.grips[i] = 0.9;
    }
    S.p.look = this.look + 0.06;
  }
  private bass(k: number) {
    for (const i of [0, 1] as const) {
      const s = i ? -1 : 1, h = this.lift[i], a = h * k, gx = 0.285 - 0.09 * a, gy = 1.05 + 0.13 * a - 0.09 * (1 - k), gz = 0.392 + 0.075 * a + 0.03 * (1 - k), tx = 0.46 - 0.12 * a - 0.06 * (1 - k), ty = 1.03 + 0.31 * a - 0.2 * (1 - k), tz = 0.232 + 0.3 * a + 0.12 * (1 - k);
      S.hand(i, gx, gy, gz * s).bar(i, tx - gx, ty - gy, (tz - gz) * s).bend(i, -0.7, -0.35, 0.8 * s); S.p.grip[i] = this.grips[i] = 0.95;
    }
  }
  private cymbals(k: number) {
    const a = this.lift[0], open = 0.055 + 0.3 * a, rise = 0.2 * sin(PI * min(1, a * 1.1));
    for (const i of [0, 1] as const) { // the right one comes up from below as the other goes down
      const s = i ? -1 : 1, x = mix(0.12, 0.34 - 0.05 * a, k), y = mix(0.93, 1.17 + rise + (i ? 0.1 : -0.1) * (1 - a) * (a < 0.4 ? a / 0.4 : 1) , k), z = mix(0.31, open, k);
      S.hand(i, x, y, z * s).palm(i, 0, 0, -s).tips(i, mix(0.12, 0.5, k), mix(-1, 0.85, k), 0.1 * s * a).bend(i, -0.35, -0.7, 0.9 * s); S.p.grip[i] = this.grips[i] = 0.85;
    }
  }

  sample(_: number, o: Pick<Body, 'hips' | 'q'>) {
    this.solve(); const h = HIPS;
    h.copy(this.body);
    if (this.turn || this.tip || this.bow) { nudge(h, B.spine, -this.bow * 0.5, this.turn * 0.45, this.tip * 0.45); nudge(h, B.chest, -this.bow * 0.45, this.turn * 0.55, this.tip * 0.55); nudge(h, B.neck, this.bow * -0.2, -this.turn * 0.5, -this.tip * 0.6); }
    o.hips.set(h.hips); o.q.set(h.q);
  }
}
export const clamp01 = (v: number) => max(0, min(1, v));
