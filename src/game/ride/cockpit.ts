import type { Sketch } from '../../anim/modes';
import type { Pose } from '../../anim/solve';
import type { Model } from '../models';
import { pilot, plane as seaplane } from '../seaplane';
import type { Drive, Vehicle } from '../vehicles';
import type { V3 } from '../../anim/rig';
import { ball, Craft } from './craft';
import { clamp, type Feel, Spring } from './feel';
import type { Plan } from './transit';

/** The seaplane and its pilot are made in ../seaplane.ts. Here is how one gets in: onto the float, onto the wing, a leg over the edge, down into the seat. */
export function plane(): Model { const m = seaplane(); new Cockpit(m); return m; }

const IN: Plan = {
  time: 0.86, beside: [-0.75, 1.95, 0.9], land: [-0.75, 1.95, -0.6, [-0.7, 1.7]],
  hip: { a: 0, b: 0.96, via: [[-0.72, 1.5, 1.2], [-0.62, 2.36, 0.86], [-1.15, 2.72, 0.42], [-1.5, 2.36, 0.08]] },
  near: { a: 0.2, b: 0.98, via: [[-0.7, 0.8, 1.2], [-0.45, 1.64, 0.82], [-0.95, 2.52, 0.46], [-0.95, 2.1, 0.12]] }, far: { a: 0, b: 0.84, via: [[-0.55, 0.66, 1.16], [-0.4, 1.62, 0.78], [-0.9, 2.56, 0.3], [-0.95, 2.1, 0] ] },
  hold: { a: 0.5, b: 0.98, via: [[-1.2, 2.5, 0.42]] }, reach: { a: 0.4, b: 0.92, via: [[-1.0, 2.5, 0.2]] }, bow: [[0.2, 0.3, 0.1, 1.1], [0.5, 0.34, 0.05, 0.9], [0.78, 0.2, 0, 0.25], [1, 0, 0, 0]],
};

/** The same way, begun in the water: a knee on the float first. */
const PULL: Plan = {
  ...IN, time: 0.88,
  hip: { a: 0, b: 0.98, via: [[-0.75, 0.46, 1.52], [-0.7, 1.24, 1.2], [-0.72, 2.02, 0.86], [-1.2, 2.7, 0.34]] },
  near: { a: 0, b: 0.98, via: [[-0.7, 0.2, 1.5], [-0.66, 0.62, 1.24], [-0.45, 1.62, 0.82], [-0.95, 2.52, 0.46], [-0.95, 2.1, 0.12]] }, far: { a: 0.04, b: 0.94, via: [[-0.8, -0.35, 1.7], [-0.6, 0.5, 1.24], [-0.4, 1.5, 0.8], [-0.9, 2.56, 0.3], [-0.95, 2.1, 0]] },
  hold: { a: 0, b: 0.98, via: [[-0.55, 0.62, 1.2], [-0.5, 1.7, 0.85], [-1.1, 2.5, 0.42], [-1.2, 2.5, 0.42]] }, reach: { a: 0, b: 0.94, via: [[-0.95, 0.62, 1.2], [-0.8, 1.75, 0.7], [-1.0, 2.5, 0.2]] }, bow: [[0.18, 0.5, 0.1, 1.2], [0.4, 0.34, 0.05, 1.0], [0.78, 0.2, 0, 0.25], [1, 0, 0, 0]],
};

/** A pose that somebody else has worked out, for whoever expects a sketch. */
export function trace(s: Sketch, a: Pose) {
  const p = s.p;
  s.hip(a.hip[0], a.hip[1], a.hip[2]); p.lean = a.lean; p.look = a.look ?? 0; p.face = a.face ?? 0; p.tilt = a.tilt ?? 0; p.twist = a.twist ?? 0; p.seat = !!a.seat;
  for (const k of ['chest', 'spine', 'hips'] as const) { const q = a[k]; if (q) for (let e = 0; e < 3; e++) p[k][e] = q[e]; }
  for (const i of [0, 1] as const) {
    const h = a.hands[i], f = a.feet[i], b = a.bar?.[i], l = a.palm?.[i], t = a.tips?.[i], e = a.bend?.[i];
    s.hand(i, h[0], h[1], h[2]).foot(i, f[0], f[1], f[2], a.toe?.[i] ?? 0, a.out?.[i] ?? 0); if (b) s.bar(i, b[0], b[1], b[2]); if (l) s.palm(i, l[0], l[1], l[2]); if (t) s.tips(i, t[0], t[1], t[2]); if (e) s.bend(i, e[0], e[1], e[2]);
    p.grip[i] = a.grip?.[i] ?? (b ? 0.9 : p.grip[i]); if (a.knee) p.knee[i] = a.knee[i] ?? 0;
  }
  return p;
}

const FOOT: V3 = [0, 0, 0];

export class Cockpit extends Craft {
  plan = IN; swim = PULL; hop = null; half: [number, number] = [3.2, 1.6]; wet = true;
  private v: Vehicle | null = null; private readonly lay = new Spring();
  reset() { this.lay.set(0); }
  move(f: Feel, _dt: number, v: Vehicle, _q: Drive) { this.v = v; this.wet = !v.flight || v.flight.wet; if (v.grounded) this.lay.v += f.kick * 0.1; this.frame.take(this.model.root); }
  sit(_f: Feel, s: Sketch, dt: number) {
    const v = this.v; s.rest();
    if (v?.flight) trace(s, pilot(v.flight, v.throttle, v.roll));
    const give = clamp(this.lay.to(0, 2, 0.5, dt), -0.025, 0.025); s.p.hip[1] += Math.max(0, give) * 0.6; s.p.lean -= give; // afloat, waves come up through the seat
    const pedals = this.model.air?.pedals; if (pedals) for (const i of [0, 1] as const) { const q = pedals[i].position; ball(FOOT, q.x - 0.012, q.y - 0.02, q.z, 0.5); s.foot(i, FOOT[0], FOOT[1], FOOT[2], 0.5, s.p.out[i]); }
    s.p.twist -= 0.1 * Math.max(0, v?.throttle ?? 0); this.floor = null; this.holds(s, 0.54, s.p.lean + 0.12, dt);
  }
}
