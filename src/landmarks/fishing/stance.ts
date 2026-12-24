import * as THREE from 'three';
import { ANKLE, HIP, type Avatar, type Pose } from '../../game/avatar';
import type { RodModel } from './tackle';

/** How the angler stands. A handful of numbers are eased toward what the moment asks for; hands, feet and rod
 *  follow from them, so every change of pose is smooth. Avatar frame: +x ahead, +y up, +z right. */

type V = [number, number, number];
const { sin, cos, exp, min, max, PI } = Math;
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export interface Want {
  /** Rod: up from level (0 ahead, half a turn behind), and to the right. */
  el: number; az: number;
  /** 0..1: rod swung back over the shoulder. */
  back: number;
  /** 0..1: how hard something pulls. */
  pull: number;
  /** -1..1: body and rod leaned over. */
  lean: number;
  /** 0..1: left hand on the reel rather than on the butt. */
  reel: number;
  /** 0..1: a catch held up in the left hand, or across both. */
  one: number; two: number;
  /** 0..1: arms forward, letting go. */
  give: number;
  /** How fast it all follows, per second. */
  rate: number;
}
export const REST: Want = { el: 0.5, az: 0, back: 0, pull: 0, lean: 0, reel: 1, one: 0, two: 0, give: 0, rate: 9 };

export class Stance {
  now: Want = { ...REST };
  /** Angle of the reel's handle. */
  crank = 0;
  /** Where a catch goes, in the avatar's frame. */
  readonly left = new THREE.Vector3(); readonly both = new THREE.Vector3();
  /** In first person the catch is lifted into view. */
  high = 0;
  private t = 0;
  private q = new THREE.Quaternion(); private e = new THREE.Euler(0, 0, 0, 'YZX'); private v = new THREE.Vector3();

  reset() { this.now = { ...REST, el: 1.1, rate: 9 }; this.crank = 0; }

  /** Ease toward `w`, bend the figure and put the rod in its hands. */
  apply(dt: number, w: Want, A: Avatar, rod: RodModel) {
    const n = this.now, k = 1 - exp(-w.rate * dt);
    this.t += dt;
    for (const f of ['el', 'az', 'back', 'pull', 'lean', 'reel', 'one', 'two', 'give'] as const) n[f] += (w[f] - n[f]) * (f === 'one' || f === 'two' ? 1 - exp(-9 * dt) : k);
    const breath = sin(this.t * 1.6) * 0.005, put = max(n.one, n.two), free = 1 - put;

    // Right hand: beside the belt, so that the butt passes the hip; at the shoulder for the cast, at the side while a catch is shown.
    let grip = mix([0.22 - 0.03 * n.pull, 1.05 + 0.07 * n.pull + breath, 0.185 + 0.05 * n.lean], [0.03, 1.5, 0.27], n.back);
    grip = mix(grip, [0.1, 1.02 + breath, 0.35], n.one);
    // With both hands full the rod stands on its butt beside the right foot, or sticks under the arm if it is short.
    const short = rod.length < 1;
    grip = mix(grip, short ? [0.02, 1.13, 0.26] : [0.04, rod.butt + 0.015, 0.4], n.two);
    const el = n.el * free + (n.one * 1.36 + n.two * (short ? 2.75 : 1.5)) * (put ? 1 / (n.one + n.two) : 0) * put, az = n.az * free + 0.25 * put;
    this.e.set(0, -az, el);
    this.q.setFromEuler(this.e);
    rod.mesh.position.set(...grip);
    rod.mesh.quaternion.copy(this.q);
    rod.turn.z = this.crank;

    // Left hand: on the reel, or on the butt for the cast.
    const at = (x: number, y: number, z: number): V => { this.v.set(x, y, z).applyQuaternion(this.q); return [grip[0] + this.v.x, grip[1] + this.v.y, grip[2] + this.v.z]; };
    const knob = at(rod.axle[0] + cos(this.crank) * rod.crank, rod.axle[1] + sin(this.crank) * rod.crank, -0.055), butt = at(-0.2, 0, 0);
    let lh = mix(butt, knob, n.reel * (1 - n.back)), rh: V = [grip[0], grip[1], grip[2]];
    const up = this.high, one: V = [0.34 + 0.13 * up + 0.08 * n.give, 1.36 + 0.09 * up - 0.3 * n.give + breath, -0.2 + 0.16 * up], arms: V = [0.36 + 0.12 * up + 0.12 * n.give * (1 - up), 1.17 - 0.02 * up - 0.3 * n.give + breath, 0.17];
    lh = mix(lh, one, n.one); lh = mix(lh, [arms[0], arms[1], -arms[2]], n.two); rh = mix(rh, arms, n.two);
    this.left.set(...one); this.both.set(arms[0] + 0.015, arms[1], 0);

    const lean = 0.03 - 0.17 * n.pull - 0.06 * n.two + 0.12 * n.give - 0.1 * n.back * free, side = n.lean * free;
    const p: Pose = {
      hip: [-0.04 * n.pull, HIP - 0.015 - 0.05 * n.pull + breath * 0.4, -0.05 * side], lean, twist: (-0.16 - 0.1 * n.back - 0.1 * side) * free, // little, or the hips come through the shirt
      look: 0.28 * free - 0.1 * n.pull + 0.1 * n.two * (1 - n.give),
      hands: [rh, lh], bend: [[-1, -0.55, 0.5 + 0.8 * n.back], [-1 + up * n.one, -0.75 + 0.5 * up * n.one, -0.55 - 0.45 * up * n.one] /* in first person the elbow stays out of the picture */],
      feet: [[-0.13 - 0.1 * n.pull, ANKLE, 0.13 + 0.03 * n.pull], [0.13 + 0.1 * n.pull, ANKLE, -0.12]], toe: [0, 0],
    };
    // Fists around the rod and on the knob of the reel; a catch lies on open hands.
    const way = (x: number, y: number, z: number): V => { this.v.set(x, y, z).applyQuaternion(this.q); return [this.v.x, this.v.y, this.v.z]; }, r = n.reel * (1 - n.back), up2: V = [0.1, 1, 0.15], tips: V = [0.9, 0.1, 0.35];
    p.bar = [n.two > 0.5 ? null : way(1, 0, 0), put > 0.5 ? null : r > 0.5 ? way(0, 0, 1) : way(1, 0, 0)];
    p.palm = [n.two > 0.5 ? [0.1, 1, -0.15] : null, put > 0.5 ? up2 : null]; p.tips = [n.two > 0.5 ? [0.9, 0.1, -0.35] : null, put > 0.5 ? tips : null];
    A.snap(p, dt);
  }

  /** Swing the rod up at once, for the strike. */
  jerk() { this.now.el = min(1.35, this.now.el + 0.45); }
  /** A small tug, to make the bait move. */
  flick() { this.now.el = min(1.1, this.now.el + 0.32); }
}

/** Shortest way from one angle to another. */
export const turnTo = (a: number, b: number) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; else if (d < -PI) d += PI * 2; return d; };
