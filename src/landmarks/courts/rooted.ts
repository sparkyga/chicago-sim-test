import { B, type Body } from '../../anim/rig';
import { plant } from '../../anim/solve';
import type { Avatar } from '../../game/avatar';
import { Supple } from './supple';

const { sin, cos, hypot, atan2, abs, max, exp, PI } = Math, wrap = (a: number) => atan2(sin(a), cos(a));
/** A step takes this long. It is taken when the pose is this far from where the foot stands, in metres, or turned by so much. */
const STEP = 0.18, FAR = 0.15, ROUND = 0.6;
interface Sole { X: number; Z: number; yaw: number; down: boolean; x: number; z: number; turn: number; step: number }

/** Feet that stay where they stand. A pose knows nothing of the ground: when the figure is moved along or turned under it, its feet would glide. Here the ball of a foot that carries is nailed to the world,
 *  and when the pose has gone on too far it takes a small step there, one foot after the other. Feet that the pose lifts by itself are left alone, and so is whoever lies or sits. */
export class Rooted {
  private readonly feet = [0, 1].map((): Sole => ({ X: 0, Z: 0, yaw: 0, down: false, x: 0, z: 0, turn: 0, step: 0 })); private known = false; private at = [0, 0];
  reset() { this.known = false; }
  /** A body that is ready to be shown, and where the figure is: place, and turn about the upright axis. `free`: somebody else has made real steps already, and here they are only remembered. True if a foot had to be moved. */
  settle(b: Body, x: number, z: number, turn: number, dt: number, free = false): boolean {
    const c = cos(turn), s = sin(turn), p = b.p, cut = !this.known || hypot(x - this.at[0], z - this.at[1]) > 0.7 || dt <= 0, lies = p[B.hips * 3 + 1] < 0.5;
    this.at[0] = x; this.at[1] = z; this.known = true; let moved = false;
    for (const i of [0, 1] as const) {
      const K = this.feet[i], a = (i ? B.footL : B.footR) * 3, t = (i ? B.toeL : B.toeR) * 3, dx = p[t] - p[a], dy = p[t + 1] - p[a + 1], dz = p[t + 2] - p[a + 2], X = x + c * p[t] + s * p[t + 2], Z = z + c * p[t + 2] - s * p[t], o = (i ? B.footL : B.footR) * 4, w = b.w, /* by the axis from side to side: a foot that stands on its toes points nowhere */ yaw = turn + atan2(2 * (w[o] * w[o + 2] + w[o + 3] * w[o + 1]), 1 - 2 * (w[o] * w[o] + w[o + 1] * w[o + 1])), down = p[t + 1] < 0.052 && p[a + 1] < 0.17;
      if (cut || free || lies) { K.X = X; K.Z = Z; K.yaw = yaw; K.down = down; K.x = K.z = K.turn = K.step = 0; continue; }
      let lift = 0;
      if (K.step > 0) {
        K.step = max(0, K.step - dt); const u = 1 - K.step / STEP, k = 1 - u * u * (3 - 2 * u);
        K.x = (K.X - X) * k; K.z = (K.Z - Z) * k; K.turn = wrap(K.yaw - yaw) * k; lift = 0.06 * sin(PI * u); K.down = false;
      } else if (down) {
        if (!K.down) { K.down = true; K.X = X + K.x; K.Z = Z + K.z; K.yaw = yaw + K.turn; }
        K.x = K.X - X; K.z = K.Z - Z; K.turn = wrap(K.yaw - yaw);
        const d = hypot(K.x, K.z), other = this.feet[1 - i];
        if ((d > FAR || abs(K.turn) > ROUND) && (other.step < 0.4 * STEP || d > 0.42)) K.step = STEP;
      } else { K.down = false; const k = exp(-12 * dt); K.x *= k; K.z *= k; K.turn *= k; }
      if (hypot(K.x, K.z) < 0.002 && abs(K.turn) < 0.01 && !lift) continue;
      // Turned about the ball of the foot, and put where it stands.
      const C = cos(K.turn), S = sin(K.turn), q = o, h = sin(K.turn / 2), g = cos(K.turn / 2), [e, f, m, n] = [w[q], w[q + 1], w[q + 2], w[q + 3]];
      AT[0] = p[t] - (C * dx + S * dz) + c * K.x - s * K.z; AT[1] = p[t + 1] - dy + lift; AT[2] = p[t + 2] - (C * dz - S * dx) + s * K.x + c * K.z;
      TURN[0] = g * e + h * m; TURN[1] = g * f + h * n; TURN[2] = g * m - h * e; TURN[3] = g * n - h * f;
      plant(b, i, AT, TURN); moved = true;
    }
    if (moved) b.solve();
    return moved;
  }
}
const AT = [0, 0, 0] as [number, number, number], TURN = new Float32Array(4);

/** Both for the player's figure, after it has been put into its pose and before anybody asks where its hands are. */
export class Poise {
  readonly feet = new Rooted(); readonly arms: Supple;
  constructor(quick = 1) { this.arms = new Supple(quick); }
  reset() { this.feet.reset(); this.arms.reset(); }
  settle(A: Avatar, dt: number, free = false) {
    const { position: P, rotation: R } = A.root, f = this.feet.settle(A.body, P.x, P.z, R.y, dt, free), a = this.arms.settle(A.body, dt);
    if (f || a) A.figure.set(A.body);
  }
}
