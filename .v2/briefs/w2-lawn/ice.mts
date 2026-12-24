/** Fishing through a hole: one button, a jig that sinks by itself, marks on a round sounder. Rules and bots, no graphics.
 *  Nothing pressed: the jig sinks. A tap lifts it. Held: line comes in. Stay beside a mark with calm taps until it takes the jig, then press. */
export const ICE = {
  sink: 0.42, lift: 0.34, wind: 1.1,       // metres per second down, metres per tap, metres per second up while held
  near: 0.36,                              // this close to its depth a fish looks at the jig
  look: 0.03, tap: 0.13, fuss: 0.22, bore: 0.10, // interest per second beside it, per good tap, lost per hasty tap, lost per second when the jig is away
  calm: [0.5, 1.3] as [number, number],   // a good tap comes this long after the last one
  follow: 0.32,                            // a fish past half interest swims after the jig, metres per second
  window: 1.0, stay: [14, 28] as [number, number], gap: [3, 9] as [number, number],
};
export interface Mark { d: number; m: number; t: number; v: number; size: number }
export class Hole {
  y = 0.3; t = 0; last = -9; marks: Mark[] = []; bite: { k: Mark; t: number } | null = null; next = 1; cues: string[] = [];
  constructor(readonly deep: number, private rnd: () => number, private one: () => { d: number; size: number }) {}
  /** `hold` the button is down, `press` it went down in this step. */
  step(dt: number, hold: boolean, press: boolean, held: number) {
    const R = this.rnd; this.t += dt;
    if (this.bite) { const b = this.bite; b.t += dt; if (press) { this.cues.push('hook'); this.marks.splice(this.marks.indexOf(b.k), 1); this.bite = null; return b.k; } if (b.t > ICE.window) { this.cues.push('late'); b.k.m = 0.2; b.k.t = Math.min(b.k.t, 4); this.bite = null; } return null; }
    if (press) { const since = this.t - this.last; this.last = this.t; this.y = Math.max(0.1, this.y - ICE.lift); for (const k of this.marks) if (Math.abs(k.d - this.y) < ICE.near + 0.1) k.m += since >= ICE.calm[0] && since <= ICE.calm[1] ? ICE.tap : since < ICE.calm[0] ? -ICE.fuss : 0.04; }
    if (hold && held > 0.25) this.y = Math.max(0.1, this.y - ICE.wind * dt); else if (!hold) this.y = Math.min(this.deep - 0.05, this.y + ICE.sink * dt);
    if ((this.next -= dt) <= 0 && this.marks.length < 3) { this.next = ICE.gap[0] + (ICE.gap[1] - ICE.gap[0]) * R(); const o = this.one(); this.marks.push({ d: o.d, size: o.size, m: 0, t: ICE.stay[0] + (ICE.stay[1] - ICE.stay[0]) * R(), v: 0 }); }
    for (const k of this.marks) {
      k.t -= dt; k.v += ((R() - 0.5) * 0.5 - k.v) * dt * 1.5; const gap = this.y - k.d, by = Math.abs(gap) < ICE.near;
      k.m = Math.max(0, k.m + (by ? ICE.look : -ICE.bore) * dt); k.d += (k.m > 0.5 ? Math.sign(gap) * Math.min(Math.abs(gap), ICE.follow * dt) : k.v * dt); k.d = Math.min(this.deep - 0.1, Math.max(0.5, k.d));
      if (k.m >= 1 && Math.abs(gap) < 0.25) { this.bite = { k, t: 0 }; this.cues.push('bite'); break; }
    }
    this.marks = this.marks.filter((k) => k.t > 0 || k.m > 0.6);
    return null;
  }
}
