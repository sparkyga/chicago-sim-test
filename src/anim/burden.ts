import { B, type Body } from './rig';

/** What hands carry is heavy: it goes up and down with the steps, a moment later than the hips and a little farther, and swings to the side with them. Add it to the place where the hands hold it, and to the thing itself. */
export class Burden {
  /** Ahead, up, to the right, in metres. */
  readonly at: [number, number, number] = [0, 0, 0];
  private high = NaN; private y = 0; private vy = 0; private z = 0; private vz = 0;
  /** `weight` from 0 for a paper cup to 1 for a full crate. Anybody who stands holds still. */
  update(dt: number, b: Body, weight = 0.5) {
    const i = B.hips * 3, h = b.p[i + 1], s = b.p[i + 2];
    if (!(this.high === this.high) || Math.abs(h - this.high) > 0.3) { this.high = h; this.y = this.vy = this.z = this.vz = 0; }
    dt = Math.min(dt, 0.05); this.high += (h - this.high) * (1 - Math.exp(-2.5 * dt));
    const n = Math.max(1, Math.ceil(dt / 0.017)), e = dt / n, w = 30 - 9 * weight, k = w * w, c = 2 * w * (0.62 - 0.17 * weight), up = Math.max(-0.05, Math.min(0.05, h - this.high)), side = Math.max(-0.04, Math.min(0.04, s));
    for (let j = 0; j < n; j++) { this.vy += ((up - this.y) * k - this.vy * c) * e; this.y += this.vy * e; this.vz += ((side * 0.8 - this.z) * k - this.vz * c) * e; this.z += this.vz * e; }
    this.at[0] = 0.25 * this.y; this.at[1] = this.y; this.at[2] = this.z;
    return this.at;
  }
}
