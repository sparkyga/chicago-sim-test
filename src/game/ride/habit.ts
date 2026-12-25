import { drift, type Sketch } from '../../anim/modes';
import type { V3 } from '../../anim/rig';
import { EYES, type Craft } from './craft';
import { clamp, type Feel, mix, soft } from './feel';

/** What somebody does on a vehicle while there is nothing to do: at a light, or on a long straight way. A look to both sides, one over the shoulder, a hand off the bar that is shaken out or lies on the thigh for a while,
 *  fingers that tap, shoulders that go back. It begins after some seconds without steering and braking, and as soon as there is something to do the hand is back. */

const { abs, sin, max, min, random, PI } = Math;
type What = 'around' | 'behind' | 'back' | 'thigh' | 'shake' | 'tap';
const LONG: Record<What, number> = { around: 3.4, behind: 1.9, back: 2.4, thigh: 5, shake: 2.6, tap: 2.2 };

export class Habit {
  private what: What | null = null; private last: What | null = null; private t = 0; private long = 1; private wait = 4; private k = 0; private side: 1 | -1 = 1; private hand: 0 | 1 = 1; private quiet = 0; private clock = 0;
  private readonly at: V3 = [0, 0, 0];

  stop() { this.what = null; this.k = this.quiet = 0; this.wait = 3.5 + 4 * random(); }

  begin(w: What, hand: 0 | 1) { this.what = this.last = w; this.t = 0; this.long = LONG[w] * (0.85 + 0.4 * random()); this.side = random() < 0.5 ? 1 : -1; this.hand = hand; }

  /** After the vehicle has said how they sit. */
  add(dt: number, f: Feel, s: Sketch, c: Craft) {
    const p = s.p, a = abs(f.v), rests = a < 0.25 && f.gas < 0.05, calm = f.live && !c.inside && abs(f.hand) < 0.08 && f.brake < 0.1 && f.air < 0.01 && !(f.horn < 0.6) && abs(f.roll) < 0.12 && abs(f.pitch) < 0.09 && f.gas > -0.05 && !(f.flat && a > 1);
    this.clock += dt; this.quiet = calm ? this.quiet + dt : 0;
    if (!this.what) {
      if (this.quiet < this.wait) return;
      // One hand can go when both hold the same thing. The right one has the throttle, so on the way it stays; nobody lets go of a boat at speed.
      const bars = !!p.bar[0] && !!p.bar[1] && !('hands' in c) && (rests || (!c.wet && a < 12)), can: What[] = ['around', 'behind', 'back'];
      if (bars) { can.push('shake', 'tap', rests ? 'thigh' : 'shake'); if (rests) can.push('thigh'); }
      let w = can[Math.floor(random() * can.length)]; if (w === this.last) w = can[(can.indexOf(w) + 1) % can.length];
      this.begin(w, rests && random() < 0.4 ? 0 : 1);
    }
    this.t += dt;
    const go = calm && this.t < this.long, u = min(1, this.t / this.long); this.k = clamp(this.k + (go ? dt / 0.5 : -dt / (calm ? 0.5 : 0.16)), 0, 1);
    if (!go && this.k <= 0) { this.what = null; this.quiet = 0; this.wait = 3.5 + 7 * random(); return; }
    const k = this.k * this.k * (3 - 2 * this.k), z = this.side, own = 1 - EYES.k, i = this.hand, n = i ? -1 : 1, w = this.what;
    if (w === 'around') { const q = (soft(0.02, 0.2, u) - 2 * soft(0.44, 0.66, u) + soft(0.86, 1, u)) * z * own; p.face += 0.85 * q; p.twist += 0.1 * q; }
    else if (w === 'behind') { const q = k * z * own; p.face += 1.05 * q; p.twist += 0.2 * q; p.look += 0.08 * k; }
    else if (w === 'back') { const q = k * (0.8 + 0.2 * sin(u * PI)); p.chest[1] -= 0.12 * q; p.look -= 0.14 * q; p.tilt += 0.14 * sin(u * PI * 2) * k; for (const h of [0, 1] as const) { p.shrug[h][0] += 0.1 * q; p.shrug[h][1] -= 0.08 * q; } }
    else if (w === 'tap') { for (const h of rests ? [0, 1] as const : [1] as const) { const b = max(0, sin(this.clock * 13 + h * 2.1)) * k; p.point[h] = max(p.point[h], 0.5 * b); p.grip[h] -= 0.3 * k * (1 - b); } p.look += 0.05 * k; }
    else {
      // The hand lets go, swings out of the way and finds its place; the wrist follows the bar until it has left it.
      const h = p.hands[i], o = this.at, hang = w === 'shake', q = k;
      if (hang) { const r = sin(this.clock * 21) * soft(0.25, 0.4, u) * (1 - soft(0.6, 0.78, u)); o[0] = p.hip[0] + 0.03 + 0.012 * r; o[1] = p.hip[1] - 0.04 + 0.01 * r; o[2] = p.hip[2] + n * (0.3 + 0.02 * r); } else { o[0] = p.hip[0] + 0.23; o[1] = p.hip[1] + 0.045 + 0.004 * drift(this.clock, 0.2); o[2] = p.hip[2] + n * 0.15; }
      const l = p.hold[i]; h[0] = mix(h[0], o[0], q); h[1] = mix(h[1], o[1], q) + 0.05 * sin(q * PI); h[2] = mix(h[2], o[2], q) + n * 0.07 * sin(q * PI);
      if (q > 0.4) { p.bar[i] = null; if (hang) s.palm(i, 0, 0, -n).tips(i, 0.1, -1, 0.05 * n); else s.palm(i, 0, -1, 0).tips(i, 0.95, -0.2, -0.25 * n); }
      p.hold[i] = l * (q > 0.4 ? soft(0.5, 1, q) : 1 - soft(0, 0.36, q)); p.grip[i] = mix(p.grip[i], hang ? 0.3 : 0.18, soft(0.1, 0.7, q)); p.point[i] *= 1 - q; p.elbow[i] *= 1 - q;
      p.twist -= 0.05 * n * q; p.look += 0.12 * (hang ? sin(u * PI) : 0) * own; p.chest[2] += 0.03 * n * q;
    }
  }
}
