import { toward } from '../../anim/quat';
import { B, type Body } from '../../anim/rig';

/** Radians a second that a shoulder, an elbow and a wrist can do. The end of a throw is just below that. */
const MOST: [number, number][] = [[B.upperR, 22], [B.foreR, 26], [B.handR, 30], [B.upperL, 22], [B.foreL, 26], [B.handL, 30]];

/** Arms that never jump. A game tells hands where to be, and what it tells them changes from one picture to the next: a ball is caught, another hand takes over, a pose ends.
 *  Whatever is faster than an arm is spread over the next few pictures. Slower things pass untouched. */
export class Supple {
  private readonly q = new Float32Array(MOST.length * 4); private known = false;
  /** Who hits a ball with a racket, a bat or an open hand is quicker than who dribbles one: `quick` times that. */
  constructor(private readonly quick = 1) {}
  /** Somebody who appears, or has been put somewhere else, was nowhere before. */
  reset() { this.known = false; }
  /** Look at a body that is ready to be shown. True if it had to be held back; then it is solved again. */
  settle(b: Body, dt: number) {
    const { q } = this, Q = b.q; let held = false;
    for (let i = 0; i < MOST.length; i++) {
      const o = MOST[i][0] * 4, e = i * 4, most = MOST[i][1] * this.quick * dt;
      if (this.known && dt > 0) {
        const a = 2 * Math.acos(Math.min(1, Math.abs(q[e] * Q[o] + q[e + 1] * Q[o + 1] + q[e + 2] * Q[o + 2] + q[e + 3] * Q[o + 3])));
        if (a > most) { toward(q, e, Q, o, most / a); for (let k = 0; k < 4; k++) Q[o + k] = q[e + k]; held = true; continue; }
      }
      for (let k = 0; k < 4; k++) q[e + k] = Q[o + k];
    }
    this.known = true; if (held) b.solve();
    return held;
  }
}
