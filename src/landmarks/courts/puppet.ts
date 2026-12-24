import type { Motion } from '../../anim/clips';
import { amble, Sketch } from '../../anim/modes';
import { B, Body, type V3 } from '../../anim/rig';
import { between, pose as solve, type Pose } from '../../anim/solve';
import { toLocal, toWorld, type Spot } from './doll';
import { at, fill, lead, type Row } from './moves';
import { R } from './ball';

const { hypot, min, max, sin, cos } = Math;

/** The body of somebody who is moved from here and drawn by People: walks, or plays rows of numbers, and finds its way from one to the other. Give it to a person as
 *  `move: { motion: puppet, t: 0 }`. Everything is in the frame of the figure, as if it were of average height. */
export class Puppet implements Motion {
  readonly length = 1; readonly loop = false;
  readonly grips: [number, number] = [0.3, 0.3];
  readonly body = new Body();
  private readonly S = new Sketch();
  private was = new Body(); private fade = 1; private over = 0.2; private kind = '';
  private at: Spot = { x: 0, y: 0, z: 0, yaw: 0 };
  /** Nobody looks: then nothing is worked out. */
  asleep = false;
  /** Place in the stride. */
  private stride = Math.random();
  constructor(readonly size = 1) { solve(this.body, this.S.p); }

  sample(_t: number, b: Pick<Body, 'hips' | 'q'>) { const o = this.body; b.hips[0] = o.hips[0]; b.hips[1] = o.hips[1]; b.hips[2] = o.hips[2]; b.q.set(o.q); }

  /** From the world into the frame of the figure, and back. */
  inside(s: Spot, x: number, y: number, z: number): V3 { const p = toLocal(s, x, y, z), k = 1 / this.size; return [p[0] * k, p[1] * k, p[2] * k]; }
  outside(s: Spot, p: V3): V3 { const k = this.size; return toWorld(s, [p[0] * k, p[1] * k, p[2] * k]); }

  /** Go on in another frame, with the body where it was. */
  private go(to: Spot, kind: string, seconds: number) {
    const { at: s, body: b } = this;
    if (kind !== this.kind) {
      const first = !this.kind;
      this.kind = kind;
      const [x, y, z] = this.inside(to, ...this.outside(s, [b.hips[0], b.hips[1], b.hips[2]])), d = (s.yaw - to.yaw) / 2, c = cos(d), n = sin(d), q = b.q, [i, j, k, w] = [q[0], q[1], q[2], q[3]];
      b.hips[0] = x; b.hips[1] = y; b.hips[2] = z;
      q[0] = c * i + n * k; q[1] = c * j + n * w; q[2] = c * k - n * i; q[3] = c * w - n * j;
      b.solve();
      if (!first && hypot(to.x - s.x, to.z - s.z) < 2.5) { this.was.copy(b); this.fade = 0; this.over = seconds; } else this.fade = 1;
    }
    this.at.x = to.x; this.at.y = to.y; this.at.z = to.z; this.at.yaw = to.yaw;
  }
  private mixed(dt: number, p: Pose) {
    for (const i of [0, 1] as const) this.grips[i] = p.grip?.[i] ?? 0.3;
    if (this.fade >= 1) return;
    this.fade = min(1, this.fade + dt / this.over);
    const k = this.fade * this.fade * (3 - 2 * this.fade);
    if (k < 1) between(this.was, this.body, this.body, k);
  }

  /** A row at a spot. `ball` is where the ball is in the frame of the figure, for the hands that hold it. */
  play(dt: number, to: Spot, kind: string, r: Row, ball: V3 | null, seconds = 0.2) {
    if (this.asleep) { this.kind = ''; return; }
    this.go(to, kind, seconds);
    const p = fill(this.S, r, ball);
    solve(this.body, p); this.mixed(dt, p);
    // A hand that holds a ball is on it, also in the middle of a change.
    if (ball && this.fade < 1) for (const i of [0, 1] as const) if (at.on(r, i) > 0.95) { const n = p.palm![i]!, l = hypot(n[0], n[1], n[2]) || 1; lead(this.body, p, i, [ball[0] - (n[0] / l) * R, ball[1] - (n[1] / l) * R, ball[2] - (n[2] / l) * R]); }
  }
  /** Walking or running at a speed, with `hands` to change the pose, and places that palms have to reach exactly. */
  walk(dt: number, to: Spot, speed: number, hands?: (p: Pose) => void, reach?: [V3 | null, V3 | null]) {
    if (this.asleep) { this.kind = ''; return; }
    const v = max(0.3, speed / this.size);
    this.stride = (this.stride + (dt * v) / (2 * (0.62 + v * 0.19))) % 1;
    this.go(to, 'walk', 0.24);
    const p = this.S.rest().p;
    amble(this.S, this.stride, v);
    p.look = 0.04;
    hands?.(p);
    solve(this.body, p); this.mixed(dt, p);
    if (reach) for (const i of [0, 1] as const) if (reach[i]) lead(this.body, p, i, reach[i]!);
  }
  /** How far the right foot is ahead of the left one. */
  get lead() { const p = this.body.p; return p[B.footR * 3] - p[B.footL * 3]; }
}
