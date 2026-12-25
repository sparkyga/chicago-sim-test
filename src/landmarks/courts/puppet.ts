import { Sketch } from '../../anim/modes';
import { Mover } from '../../anim/mover';
import { B, Body, type V3 } from '../../anim/rig';
import { between, grab, nudge, plant, pose as solve, reach, read, stand, type Pose, type Reach } from '../../anim/solve';
import { toLocal, toWorld, type Spot } from './doll';
import { at, fill, lead, type Row } from './moves';
import { R } from './ball';
import { Supple } from './supple';

const { hypot, min, sin, cos } = Math;
const WISH: Reach = { at: [0, 0, 0] }, FEET = [new Float32Array(4), new Float32Array(4)];

/** The body of somebody who is moved from here and drawn by People: walks with the engine of anim/mover.ts, or plays rows of numbers, and finds its way from one to the
 *  other. Give it to a person as `bones: { body, grip }`. Everything is in the frame of the figure, as if it were of average height. */
export class Puppet {
  readonly body = new Body();
  readonly grip: [number, number] = [0.3, 0.3];
  private readonly S = new Sketch(); private readonly M: Mover; private readonly now: Pose = { ...stand(), grip: [0.3, 0.3], bend: [null, null], bar: [null, null], palm: [null, null], tips: [null, null] };
  private was = new Body(); private fade = 1; private over = 0.2; private readonly treads: [number, number] = [-1, -1]; private kind = '';
  private readonly arms = new Supple();
  private at: Spot = { x: 0, y: 0, z: 0, yaw: 0 };
  /** Nobody looks: then nothing is worked out. */
  asleep = false;
  /** `ground` gives the height of the paving at a place of the world. */
  constructor(readonly size = 1, seed = 1, ground?: (x: number, z: number) => number) {
    this.M = new Mover(seed); solve(this.body, this.S.p);
    if (ground) this.M.go.floor = (x, z) => ground(x * size, z * size) / size;
  }

  /** From the world into the frame of the figure, and back. */
  inside(s: Spot, x: number, y: number, z: number): V3 { const p = toLocal(s, x, y, z), k = 1 / this.size; return [p[0] * k, p[1] * k, p[2] * k]; }
  outside(s: Spot, p: V3): V3 { const k = this.size; return toWorld(s, [p[0] * k, p[1] * k, p[2] * k]); }

  /** Go on in another frame, with the body where it was. True if something else begins. */
  private go(to: Spot, kind: string, seconds: number) {
    const { at: s, body: b } = this, other = kind !== this.kind;
    if (other) {
      const first = !this.kind;
      this.kind = kind;
      const [x, y, z] = this.inside(to, ...this.outside(s, [b.hips[0], b.hips[1], b.hips[2]])), d = (s.yaw - to.yaw) / 2, c = cos(d), n = sin(d), q = b.q, [i, j, k, w] = [q[0], q[1], q[2], q[3]];
      b.hips[0] = x; b.hips[1] = y; b.hips[2] = z;
      q[0] = c * i + n * k; q[1] = c * j + n * w; q[2] = c * k - n * i; q[3] = c * w - n * j;
      b.solve();
      if (!first && hypot(to.x - s.x, to.z - s.z) < 2.5) { this.was.copy(b); this.fade = 0; this.over = seconds; this.treads[0] = this.treads[1] = -1; } else { this.fade = 1; this.M.reset(); this.arms.reset(); }
    }
    this.at.x = to.x; this.at.y = to.y; this.at.z = to.z; this.at.yaw = to.yaw;
    return other;
  }
  private mixed(dt: number) {
    if (this.fade >= 1) return;
    this.fade = min(1, this.fade + dt / this.over);
    const k = this.fade * this.fade * (3 - 2 * this.fade);
    if (k < 1) between(this.was, this.body, this.body, k, this.treads);
  }

  /** A row at a spot. `ball` is where the ball is in the frame of the figure, for the hands that hold it. */
  play(dt: number, to: Spot, kind: string, r: Row, ball: V3 | null, seconds = 0.2) {
    if (this.asleep) { this.kind = ''; return; }
    this.go(to, kind, seconds);
    const p = fill(this.S, r, ball);
    solve(this.body, p); this.mixed(dt);
    for (const i of [0, 1] as const) this.grip[i] = p.grip![i];
    // A hand that holds a ball is on it, also in the middle of a change.
    if (ball && this.fade < 1) for (const i of [0, 1] as const) if (at.on(r, i) > 0.95) { const n = p.palm![i]!, l = hypot(n[0], n[1], n[2]) || 1; lead(this.body, p, i, [ball[0] - (n[0] / l) * R, ball[1] - (n[1] / l) * R, ball[2] - (n[2] / l) * R]); }
    this.arms.settle(this.body, dt);
  }
  /** Walking or running with a speed over the ground. One hand may be busy with a ball: `arm` says how, `palm` is where exactly, and the back bends over it. */
  walk(dt: number, to: Spot, vx: number, vz: number, hand: 0 | 1 = 0, palm: V3 | null = null, arm?: (p: Pose, i: 0 | 1, palm: V3) => void) {
    if (this.asleep) { this.kind = ''; return; }
    const { M, body: b, now: p } = this, k = 1 / this.size, g = M.go;
    if (this.go(to, 'walk', 0.24) && this.fade < 1) { M.adopt(b); this.fade = 1; } // the engine takes the body over in whatever pose it is
    g.x = to.x * k; g.y = to.y * k; g.z = to.z * k; g.yaw = to.yaw; g.vx = vx * k; g.vz = vz * k; g.vy = 0; g.ground = true;
    for (const i of [0, 1] as const) { const on = palm && i === hand ? 1 : 0; g.hands[i] += (on - g.hands[i]) * (1 - Math.exp(-13 * dt)); this.grip[i] = M.running ? 0.5 : 0.27; }
    M.update(dt); b.copy(M.body);
    if (!palm || !arm) { this.arms.settle(b, dt); return; }
    // Bent over it a little, the feet where they are.
    for (const i of [0, 1]) FEET[i].set(b.w.subarray((i ? B.footL : B.footR) * 4, (i ? B.footL : B.footR) * 4 + 4));
    read(b, p); p.palm = [null, null]; p.tips = [null, null]; p.bend = [null, null]; p.bar = [null, null];
    b.hips[1] -= 0.045; nudge(b, B.spine, -0.08); nudge(b, B.chest, -0.07); nudge(b, B.neck, 0.05); nudge(b, B.head, 0.06); b.solve();
    for (const i of [0, 1] as const) plant(b, i, p.feet[i], FEET[i]);
    arm(p, hand, palm); this.grip[hand] = 0.1;
    reach(b, hand, grab(WISH, p, hand)); lead(b, p, hand, palm); this.arms.settle(b, dt);
  }
  /** How far the right foot is ahead of the left one. */
  get lead() { const p = this.body.p; return p[B.footR * 3] - p[B.footL * 3]; }
}
