import type { Catch } from './odds';

/** Fishing through a hole in the ice: one button, a jig that sinks by itself, and marks on a round sounder. Rules only, no graphics.
 *  Nothing pressed: the jig sinks. A tap lifts it. Held: line comes in. Stay beside a mark with calm taps until it takes the jig, then press. */
export const ICE = {
  sink: 0.42, lift: 0.34, wind: 1.1,       // metres per second down, metres per tap, metres per second up while held
  near: 0.36,                              // this close to its depth a fish looks at the jig
  look: 0.03, tap: 0.13, fuss: 0.22, bore: 0.10, // interest per second beside it, per good tap, lost per hasty tap, lost per second when the jig is away
  calm: [0.5, 1.3] as [number, number],    // a good tap comes this long after the last one
  follow: 0.32,                            // a fish past half interest swims after the jig, metres per second
  window: 1.0, stay: [14, 28] as [number, number], gap: [3, 9] as [number, number],
};
/** Somebody on the sounder: depth, interest from 0 to 1, seconds it will still stay, how fast it drifts, and who it is. */
export interface Mark { d: number; m: number; t: number; v: number; what: Catch }

export class Hole {
  /** Depth of the jig. */
  y = 0.3;
  t = 0;
  marks: Mark[] = [];
  bite: { k: Mark; t: number } | null = null;
  /** What has just happened: `mark` somebody comes, `tap`, `good` and `hasty` how a tap was taken by whoever is near, `bite`, `hook`, `late`. */
  cues: ('mark' | 'tap' | 'good' | 'hasty' | 'bite' | 'hook' | 'late')[] = [];
  private last = -9; private next = 1;

  /** `one` gives the next fish that comes by, and at which depth. `pace` below 1 brings them sooner. */
  constructor(readonly deep: number, private rnd: () => number, private one: () => { d: number; what: Catch }, private pace: () => number = () => 1) {}

  /** `hold` the button is down, `press` it went down in this step, `held` for how long. Gives the fish that has been hooked. */
  step(dt: number, hold: boolean, press: boolean, held: number): Mark | null {
    const R = this.rnd;
    this.t += dt;
    if (this.bite) {
      const b = this.bite;
      b.t += dt;
      if (press) { this.cues.push('hook'); this.marks.splice(this.marks.indexOf(b.k), 1); this.bite = null; return b.k; }
      if (b.t > ICE.window) { this.cues.push('late'); b.k.m = 0.2; b.k.t = Math.min(b.k.t, 4); this.bite = null; }
      return null;
    }
    if (press) {
      const since = this.t - this.last;
      this.last = this.t; this.y = Math.max(0.1, this.y - ICE.lift); this.cues.push('tap');
      for (const k of this.marks) if (Math.abs(k.d - this.y) < ICE.near + 0.1) { const good = since >= ICE.calm[0] && since <= ICE.calm[1], bad = since < ICE.calm[0]; k.m += good ? ICE.tap : bad ? -ICE.fuss : 0.04; this.cues.push(good ? 'good' : bad ? 'hasty' : 'tap'); }
    }
    if (hold && held > 0.25) this.y = Math.max(0.1, this.y - ICE.wind * dt); else if (!hold) this.y = Math.min(this.deep - 0.05, this.y + ICE.sink * dt);
    if ((this.next -= dt) <= 0 && this.marks.length < 3) { this.next = (ICE.gap[0] + (ICE.gap[1] - ICE.gap[0]) * R()) * this.pace(); this.marks.push({ ...this.one(), m: 0, t: ICE.stay[0] + (ICE.stay[1] - ICE.stay[0]) * R(), v: 0 }); this.cues.push('mark'); }
    for (const k of this.marks) {
      k.t -= dt; k.v += ((R() - 0.5) * 0.5 - k.v) * dt * 1.5;
      const gap = this.y - k.d, by = Math.abs(gap) < ICE.near;
      k.m = Math.max(0, k.m + (by ? ICE.look : -ICE.bore) * dt);
      k.d += k.m > 0.5 ? Math.sign(gap) * Math.min(Math.abs(gap), ICE.follow * dt) : k.v * dt;
      k.d = Math.min(this.deep - 0.1, Math.max(0.5, k.d));
      if (k.m >= 1 && Math.abs(gap) < 0.25) { this.bite = { k, t: 0 }; this.cues.push('bite'); break; }
    }
    this.marks = this.marks.filter((k) => k.t > 0 || k.m > 0.6);
    return null;
  }

  /** The line comes up with a fish, or empty: the jig starts again from the top, and whoever was near has gone off. */
  again() { this.y = 0.3; this.bite = null; for (const k of this.marks) { k.m = 0; k.t = Math.min(k.t, 3 + 6 * this.rnd()); } }
}
