import type { V3 } from '../../anim/rig';
import { Sketch } from '../../anim/modes';
import type { Avatar, Extra, Gait, Pose } from '../../game/avatar';
import { fill, palm, type Row } from './moves';
import { Supple } from './supple';

/** A place in the world with a direction to face, as the player's yaw has it. */
export interface Spot { x: number; y: number; z: number; yaw: number }
const { sin, cos, PI } = Math;

/** From the frame of a figure (ahead, up, right) to the world, and back. */
export function toWorld(s: Spot, o: V3): V3 { const a = sin(s.yaw), c = cos(s.yaw); return [s.x - a * o[0] + c * o[2], s.y + o[1], s.z - c * o[0] - a * o[2]]; }
export function toLocal(s: Spot, x: number, y: number, z: number): V3 { const a = sin(s.yaw), c = cos(s.yaw), dx = x - s.x, dz = z - s.z; return [-a * dx - c * dz, y - s.y, c * dx - a * dz]; }

/** Shows the player's figure walking, or playing rows of its own at a spot. A figure that stands for a shot stands still while the player still rolls to a stop,
 *  so the two are not always at the same place; whenever it changes, the body finds its way from where it was seen last. */
export class Doll {
  readonly S = new Sketch();
  private was = '';
  private at: Spot = { x: 0, y: 0, z: 0, yaw: 0 };
  /** Height of the camera in the world while the player looks out of this figure, or null. Its neck then stays behind and below. */
  eye: number | null = null;
  private back = 0.13; private low = 0;
  private readonly arms = new Supple();
  constructor(private A: Avatar) {}
  /** The last thing in every picture. */
  private settle(dt: number) { const { A } = this; if (this.arms.settle(A.body, dt)) A.figure.set(A.body); }

  /** Go on from whatever the figure did before. */
  begin() { const R = this.A.root; this.was = ''; this.arms.reset(); this.at = { x: R.position.x, y: R.position.y, z: R.position.z, yaw: R.rotation.y - PI / 2 }; }

  /** Move the frame of the figure without moving the figure. */
  private go(to: Spot, kind: string, seconds: number) {
    const { A, at: s } = this, b = A.body;
    if (kind !== this.was) {
      this.was = kind;
      const [x, y, z] = toLocal(to, ...toWorld(s, [b.hips[0], b.hips[1], b.hips[2]])), d = (s.yaw - to.yaw) / 2, c = cos(d), n = sin(d), q = b.q, [i, j, k, w] = [q[0], q[1], q[2], q[3]];
      // Frames differ by a turn about the upright axis only.
      b.hips[0] = x; b.hips[1] = y; b.hips[2] = z;
      q[0] = c * i + n * k; q[1] = c * j + n * w; q[2] = c * k - n * i; q[3] = c * w - n * j;
      b.solve();
      if (Math.hypot(to.x - s.x, to.z - s.z) < 2.5) A.change(seconds);
    }
    Object.assign(s, to);
    const o = this.eye === null ? 0 : this.back;
    A.root.position.set(to.x + sin(to.yaw) * o, to.y - (o ? this.low : 0), to.z + cos(to.yaw) * o); A.root.rotation.set(0, to.yaw + PI / 2, 0);
  }
  private follow(dt: number, quick: number) {
    if (this.eye === null) { this.back = 0.13; this.low = 0; return; }
    const n = this.A.joint('neck', NECK), k = 1 - Math.exp(-quick * dt);
    this.back += (n[0] + 0.13 - this.back) * k; this.low += (Math.max(0, this.at.y + n[1] + 0.17 - this.eye) - this.low) * k;
  }

  /** A row at a spot. `ball` is where the ball is in the frame of the spot, for hands that hold it. */
  play(dt: number, to: Spot, kind: string, r: Row, ball: V3 | null, seconds = 0.17) {
    this.go(to, kind, seconds);
    this.A.update(dt, 'ride', 0, { pose: fill(this.S, r, ball), exact: true });
    this.settle(dt); this.follow(dt, 14);
  }
  /** Walking, running, jumping, with `hands` to change the pose, such as an arm that dribbles. `at` are the places that palms have to reach exactly. */
  walk(dt: number, to: Spot, gait: Gait, speed: number, extra: Extra, hands?: (p: Pose) => void, at?: [V3 | null, V3 | null]) {
    this.go(to, 'walk', 0.2);
    this.A.update(dt, gait, speed, extra);
    if (hands) this.A.adjust(hands);
    this.follow(dt, 3);
    if (hands && at) this.A.adjust((p) => { for (const i of [0, 1] as const) { const w = at[i]; if (!w) continue; const q = palm(this.A.body, i); for (let e = 0; e < 3; e++) p.hands[i][e] += w[e] - q[e]; } });
    this.settle(dt);
  }
}
const NECK: V3 = [0, 0, 0];

/** Keeps the bounces in time with the feet, whatever it is that moves them. One bounce a step at a walk, one every two steps at a run. */
export class Beat {
  /** Part of the bounce: the hand has the ball at 0. */
  b = 0;
  /** Seconds of a step. */
  private step = 0.36; private since = 0; private ahead = 0;
  /** `lead` is how far the right foot is ahead of the left one, `hit` the part of a bounce at which the ball meets the ground, `hand` 1 for the right. */
  update(dt: number, speed: number, lead: number, hit: number, hand: 1 | -1, quick = 1) {
    const walks = speed > 0.35, runs = speed > 2.3, n = runs ? 2 : 1;
    let rate = 1 / 0.56;
    this.since += dt;
    if (walks) {
      if (lead * this.ahead < 0 && this.since > 0.1) {
        // The feet pass each other. Half a step from now the one that is coming forward lands: the ball comes down with the foot of the other side.
        if (this.since < 0.9) this.step += (this.since - this.step) * 0.5;
        this.since = 0;
        const lands: 1 | -1 = lead > 0 ? 1 : -1, want = hit - 0.5 / n - (n === 2 && lands === hand ? 0.5 : 0), e = (((want - this.b) % 1) + 1.5) % 1 - 0.5;
        this.late = e;
      }
      this.ahead = lead || this.ahead;
      rate = (1 / (n * this.step)) * (1 + Math.max(-0.3, Math.min(0.3, this.late * 1.2)));
      this.late -= Math.sign(this.late) * Math.min(Math.abs(this.late), Math.abs(rate - 1 / (n * this.step)) * dt);
    } else { this.since = 1; this.late = 0; }
    const was = this.b;
    this.b = (this.b + dt * rate * quick) % 1;
    return was < hit && (this.b >= hit || this.b < was);
  }
  private late = 0;
}
