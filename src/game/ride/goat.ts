import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import type { V3 } from '../../anim/rig';
import { Billy } from '../../landmarks/hunt/billy';
import { blank, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { ball, Craft } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring } from './feel';
import type { Plan } from './transit';

const { sin, cos, abs, max, min } = Math;

/** On living bones: see landmarks/hunt/billy.ts. */
export function goat(): Model { const m = blank(), b = new Billy(), g = new THREE.Group(); g.add(b.herd.mesh); m.root.add(g); m.beast = { billy: b, mount: g }; new Goat(m); return m; }

/** A foot into the stirrup, a hand into the wool of the neck, up, and the other leg over the back. */
const ON: Plan = {
  time: 0.72, beside: [-0.02, 0.66, 0.9], land: [-0.05, 0.62, -0.35, [0.02, 0.44]],
  hip: { a: 0.12, b: 0.92, via: [[0.0, 1.2, 0.5], [-0.05, 1.5, 0.2]] }, near: { a: 0, b: 0.3, via: [[0.06, 0.42, 0.5]] }, far: { a: 0.24, b: 0.94, via: [[-0.2, 0.62, 0.52], [-0.52, 1.32, 0.3], [-0.42, 1.42, -0.16], [-0.05, 0.92, -0.42]] },
  hold: { a: 0.02, b: 0.4, via: [[0.4, 1.3, 0.3]] }, reach: { a: 0.3, b: 0.95 }, lift: { a: 0.55, b: 0.96 }, bow: [[0.25, 0.3, 0.12, 0.7], [0.6, 0.42, 0.05, 0.3], [1, 0, 0, 0]],
};
/** Without the stirrup: a spring from both feet, and the leg goes over on the way. */
const SPRING: Plan = {
  ...ON, time: 0.62, hip: { a: 0.1, b: 0.94, via: [[-0.04, 0.86, 0.6], [-0.06, 1.38, 0.42], [-0.06, 1.5, 0.12]] }, near: { a: 0.2, b: 0.94, via: [[-0.08, 0.5, 0.56], [-0.04, 0.8, 0.48]] },
  far: { a: 0.22, b: 0.92, via: [[-0.26, 0.6, 0.5], [-0.5, 1.3, 0.2], [-0.32, 1.3, -0.24]] }, bow: [[0.18, 0.4, 0.1, 0.6], [0.6, 0.34, 0.05, 0.25], [1, 0, 0, 0]],
};
const LEAP: Plan = { time: 0.46, beside: [0, 0, 0], hip: { a: 0, b: 1, via: [[-0.03, 1.66, 0]] }, near: { a: 0.02, b: 0.96, via: [[0.02, 1.0, 0.42]] }, far: { a: 0.02, b: 0.96, via: [[0.02, 1.0, -0.42]] }, hold: { a: 0.1, b: 0.85 }, reach: { a: 0.1, b: 0.85 }, bow: [[0.3, 0.12, 0, 0], [1, 0, 0, 0]] };

/** A back that is never still: the hips go with it, the trunk above them stays quiet, the hands go with the neck. */
export class Goat extends Craft {
  plan = ON; also = [SPRING]; hop = LEAP; gaze = -0.2; brow = [0.14, 0.19] as const; half: [number, number] = [0.75, 0.3];
  private readonly saddle = new THREE.Vector3(-0.05, 1.16, 0); private readonly irons = [new THREE.Vector3(), new THREE.Vector3()]; private readonly reins = [new THREE.Vector3(), new THREE.Vector3()];
  private readonly seat = new Spring(); private readonly fore = new Spring(); private readonly side = new Spring(); private readonly calm = new Spring(); private tip = 0; private high = 1.16; private readonly at: V3 = [0, 0, 0];
  reset(_f: Feel) { for (const s of [this.fore, this.side]) s.set(0); this.seat.set(1.16); this.calm.set(1.16); }
  move(_f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    const { billy: b, mount } = this.model.beast!;
    b.spot(this.saddle, 'saddle', 1).applyQuaternion(mount.quaternion); for (const i of [0, 1]) { b.spot(this.irons[i], 'iron', i ? -1 : 1).applyQuaternion(mount.quaternion); b.spot(this.reins[i], 'rein', i ? -1 : 1).applyQuaternion(mount.quaternion); }
    this.high += (this.saddle.y - this.high) * lag(dt, 0.35); this.tip = b.seat().tilt; this.frame.take(this.model.root);
  }
  sit(f: Feel, s: Sketch, dt: number) {
    const p = s.rest().p, S = this.saddle, a = abs(f.v), run = soft(2.5, 9, a), air = f.air > 0.05 ? 1 : 0, up = f.vy > 0 ? air : 0, down = air - up;
    if (f.down === 0) this.seat.v -= min(1.2, f.hit * 0.12);
    // At a run one stands in the stirrups a little and lets the back come and go; it never comes through the seat.
    const half = 0.045 * run + 0.07 * air; this.seat.to(mix(S.y, this.high, 0.45 * run) + half, 4.2, 0.6, dt); this.seat.within(S.y - 0.004, S.y + 0.17);
    const hips = this.seat.x + 0.088, still = this.calm.to(hips, 1.6, 0.8, dt), rise = clamp(hips - still, -0.09, 0.09), fore = this.fore.to(clamp(f.a * 0.012 - f.brake * 0.06, -0.16, 0.12), 1.8, 0.55, dt), into = this.side.to(clamp(-f.w * 0.07, -0.18, 0.18), 1.8, 0.6, dt);
    s.hip(S.x - 0.03 - 0.03 * run + 0.35 * max(0, fore) * 0.3, hips, S.z + into * 0.1); p.seat = true;
    // The trunk folds as the hips come up, so that the head hardly moves.
    p.lean = 0.08 + 0.3 * run + (fore > 0 ? fore : -0.6 * fore) + 1.5 * rise + 0.3 * up - 0.12 * down - clamp(f.pitch, -0.4, 0.5) * -0.55; p.hips[1] = 0.06 - 0.35 * this.tip * (1 - 0.5 * run); p.spine[1] = 0.06 - 1.1 * rise; p.chest[1] = 0.05;
    p.hips[2] = into * 0.3 - f.roll * 0.2; p.spine[2] = into * 0.4 - f.roll * 0.15; p.chest[2] = into * 0.7 - f.roll * 0.25; p.twist = clamp(f.w * 0.1, -0.22, 0.22);
    for (const i of [0, 1] as const) {
      const z = i ? -1 : 1, r = this.reins[i], o = this.irons[i], turn = clamp(f.w * z * -0.02, -0.03, 0.05);
      // Reins in both fists, thumbs on top; the inner hand opens a little in a bend.
      s.hand(i, r.x, r.y, r.z + z * max(0, turn)).bar(i, 0.35, 0.92, -0.2 * z); p.grip[i] = 0.92; p.elbow[i] = 0.05;
      const toe = 0.16 + 0.1 * run; ball(this.at, o.x + 0.005, o.y - 0.011, o.z, toe); s.foot(i, this.at[0], this.at[1], this.at[2], toe, 0.12); p.knee[i] = 0.22;
    }
    this.floor = null; this.within(s, 0.83); this.holds(s, 0.55); this.head(f, s, dt, { down: 0.04 + 0.12 * up, level: 0.8, reach: 1.1 }); p.look -= rise * 0.8;
    void sin; void cos;
  }
}
