import type { Motion } from '../anim/clips';
import { bell, cut, drift, ramp, span, tip } from '../anim/cut';
import { drawn } from '../anim/gestures';
import { B, Body } from '../anim/rig';
import { nudge } from '../anim/solve';
import { held, speech, type Hands, type Speech } from '../anim/speech';
import type { Person } from '../render/people';

/** How somebody who has something to do takes notice of the player: the eyes come up after a moment, then the head; whoever comes nearer or stays is met, and the feet step round. They nod, say their line with
 *  their hands, listen, and go back to what they did. Nobody stares, and nobody stays turned to a player who only stands there. */

/** What somebody does when nobody is near, and what is left of it when somebody is. */
export interface Task {
  /** A loop on top of standing legs, or, with `whole`, of the whole body. */
  work?: Motion | null; whole?: boolean;
  /** How the hands hold on to what they have. */
  still?: Motion | null;
  /** Hands that may talk and wave. */
  free: Hands;
  /** They sit: they turn head and shoulders, but not round. `work` is then the way they sit, with what the hands do. */
  sits?: boolean;
}
export interface You { /** Eyes. */ x: number; y: number; z: number; /** Metres away on the ground. */ d: number }

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), { max, min, abs, exp } = Math;

/** From the shoulders down to the hands: `top` over `base`, coming and going within a moment. For those who sit. */
function onLap(base: Motion, top: Motion, hands: Hands, length: number): Motion {
  const b = new Body(), grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0];
  return { length, loop: false, grips, points, sample(t, o) {
    base.sample(t, o); const k = span(t, 0, 0.35, length - 0.45, length);
    top.sample(t, b);
    for (const i of [0, 1] as const) {
      const own = (hands === 'right' && i === 1) || (hands === 'left' && i === 0) || hands === 'none', w = own ? 0 : k, from = (i ? B.collarL : B.collarR) * 4;
      if (w) for (let e = from; e < from + 16; e += 4) { const s = o.q[e] * b.q[e] + o.q[e + 1] * b.q[e + 1] + o.q[e + 2] * b.q[e + 2] + o.q[e + 3] * b.q[e + 3] < 0 ? -w : w; let l = 0; for (let c = 0; c < 4; c++) { o.q[e + c] = o.q[e + c] * (1 - w) + b.q[e + c] * s; l += o.q[e + c] ** 2; } l = 1 / Math.sqrt(l); for (let c = 0; c < 4; c++) o.q[e + c] *= l; }
      grips[i] = (base.grips?.[i] ?? 0.3) * (1 - w) + (top.grips?.[i] ?? 0.3) * w; points[i] = (top.points?.[i] ?? 0) * w;
    }
  } };
}
const mirrored = (m: Motion): Motion => { const grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0], b = new Body(); return { get length() { return m.length; }, loop: m.loop, grips, points, sample(t, o) { m.sample(t, b); b.mirror(); o.hips.set(b.hips); o.q.set(b.q); for (const i of [0, 1] as const) { grips[i] = m.grips?.[1 - i] ?? 0.3; points[i] = m.points?.[1 - i] ?? 0; } } }; };

// ------------------------------------------------------------------ answers --
const calm = { t: 0 };
void calm;
/** Waves back: the recorded one, a little shorter. */
export const BACK = cut([{ m: 'wave', from: 0.08, to: 2.04 }, { m: 'idle', from: 2, to: 2.7, fade: 0.6 }], { grip: (t, g) => { g[0] = 0.3 - 0.24 * span(t, 0.2, 0.4, 2, 2.4); g[1] = 0.3; }, top: (t, b) => { const k = span(t, 0.22, 0.42, 1.9, 2.2); if (k) { nudge(b, B.head, 0, 0, 0.08 * k); b.solve(B.neck); } } });
/** For somebody who bows, claps, cheers, dances: small ones. All for the upper body. */
const ANSWERS = {
  heart: drawn((s, t) => { const k = span(t, 0.1, 0.5, 1.5, 2); s.hand(0, 0.06 + 0.11 * k, 0.87 + 0.34 * k, 0.265 - 0.24 * k).palm(0, -k, 0, -(1 - k)).tips(0, 0.3 * (1 - k), -1 + 1.3 * k, -k).bend(0, -0.4, -0.7, 0.8); s.p.grip[0] = 0.25; s.p.lean = 0.02 + 0.2 * bell(t, 1.0, 1.1); s.p.look = 0.25 * bell(t, 1.0, 1.1); }, { length: 2.1 }),
  fist: drawn((s, t) => { const k = span(t, 0.05, 0.3, 1.1, 1.6), q = bell(t, 0.62, 0.3) + bell(t, 0.95, 0.3); s.hand(0, 0.05 + 0.15 * k, 0.87 + (0.62 + 0.06 * q) * k, 0.265 + 0.07 * k).bend(0, 0.05, -1, 0.7).palm(0, -0.3 * k, 0, -1).tips(0, 0.1, k * 2 - 1, 0); s.p.grip[0] = 0.3 + 0.7 * k; s.p.lean = -0.03 * k; }, { length: 1.7 }),
  clap: drawn((s, t) => { const k = span(t, 0.05, 0.35, 2.6, 3), c = abs(Math.sin(((t - 0.35) * Math.PI) / 0.42)), z = (v: number, a: number) => v * k + a * (1 - k); s.hand(0, z(0.27, 0.05), z(1.15 + 0.02 * c, 0.87), z(0.03 + 0.09 * c, 0.265)).hand(1, z(0.27, 0.05), z(1.13, 0.87), z(-0.03 - 0.03 * c, -0.265)).bend(0, -0.25, -1, 0.85).bend(1, -0.25, -1, -0.85); if (k > 0.3) s.palm(0, -0.1, -0.1, -1).palm(1, 0.1, 0.35, 1).tips(0, 0.62, 0.8, -0.1).tips(1, 0.75, 0.65, 0.25); s.p.grip[0] = s.p.grip[1] = 0.2; s.p.lean = 0.04; }, { length: 3 }),
  think: drawn((s, t) => { const k = span(t, 0.1, 0.5, 2.3, 2.9); s.hand(0, 0.05 + 0.09 * k, 0.87 + 0.72 * k, 0.265 - 0.11 * k + 0.012 * Math.sin(t * 13) * k).bend(0, 0.1, -0.6, 1); if (k > 0.2) s.palm(0, -0.4, -0.5, -0.8).tips(0, -0.25, 0.6, -0.7); s.p.grip[0] = 0.5; s.p.tilt = 0.1 * k; }, { length: 3 }),
  shrug: drawn((s, t) => { const k = span(t, 0.1, 0.4, 1.1, 1.5); s.p.shrug[0][0] = s.p.shrug[1][0] = 0.3 * k; for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.05 + 0.16 * k, 0.87 + 0.15 * k, z * (0.265 + 0.12 * k)).palm(i, -0.3 * (1 - k), 1.2 * k, -z * (1 - k)).tips(i, 0.1 + 0.6 * k, -1 + k, z * 0.7 * k).bend(i, -0.7, -1, z * 0.15); } s.p.tilt = 0.14 * k; s.p.grip[0] = s.p.grip[1] = 0.15; }, { length: 1.6 }),
};
export type Answer = keyof typeof ANSWERS | 'nod' | 'no' | 'bob' | 'up' | 'wave' | 'stare';

export class Manners {
  state: 'busy' | 'glance' | 'meet' | 'after' = 'busy';
  private t = 0; private cool = 0; private far = 0; private waited = 0; private was = 99;
  private said: { s: Speech; t: number } | null = null; private act: { a: Answer; t: number; after: number } | null = null;
  private nod: [number, number, number] = [0, 0, 0]; private hear = 0; private work: Motion | null = null;
  private readonly slow: number; private readonly seed: number;
  /** Time in the loop of their work, or -1 while they do something else. */
  clock = 0;
  constructor(readonly q: Person, public task: Task) { this.seed = q.phase; this.slow = 0.22 + 0.4 * ((q.phase * 7.7) % 1); this.clock = 0; }

  private go(s: Manners['state']) { this.state = s; this.t = 0; }
  /** Say a line: gives the seconds it takes. */
  speak(text: string) { const { task: T } = this, s = speech(text, T.free, T.still); this.said = { s, t: 0 }; this.act = null; if (this.state !== 'meet') this.go('meet'); this.waited = 0; return s.length; }
  /** Answer a gesture, after a moment of understanding it. Not in the middle of a sentence. */
  answer(a: Answer) { if (this.said || this.act) return false; this.act = { a, t: -this.slow - 0.15, after: a === 'nod' || a === 'no' ? 1.1 : a === 'up' ? 3 : a === 'bob' ? 3.4 : a === 'stare' ? 2.4 : a === 'wave' ? BACK.length - 0.3 : ANSWERS[a].length }; return true; }
  get speaking() { return !!this.said; }

  /** One frame. `home` is the way they face at work, `asks` that they wait for an answer. */
  update(dt: number, you: You, home: number, asks: boolean) {
    const { q, task: T, nod } = this, to = Math.atan2(q.x - you.x, q.z - you.z), side = abs(wrap(to - q.yaw)), level = abs(you.y - q.y - 1.55) < 2.2, near = level ? you.d : 99, comes = dt > 0 ? (this.was - near) / dt : 0;
    this.was = near; this.t += dt; this.cool -= dt;
    const talks = !!this.said || asks || !!this.act;
    // ---- what has their attention ----
    if (talks && this.state !== 'meet') this.go('meet');
    if (this.state === 'busy') {
      const sees = near < 7.5 && (side < 1.9 || near < 3);
      if (sees && this.cool <= 0) { if ((this.waited += dt) > this.slow * (side > 1.2 ? 2 : 1)) { this.waited = 0; this.go('glance'); } } else this.waited = 0;
    } else if (this.state === 'glance') {
      if (near < 4.4 && (comes > 0.4 || this.t > 0.9 || near < 2.6)) this.go('meet'); else if (this.t > 1.5 + 1.4 * this.seed || near > 9) { this.cool = 7 + 8 * this.seed; this.go('busy'); }
    } else if (this.state === 'meet') {
      this.far = near > 5.4 ? this.far + dt : 0; this.waited = talks || comes > 0.3 ? 0 : this.waited + dt;
      if (!talks && this.far > 0.35) this.go('after'); else if (!talks && this.waited > 7 + 4 * this.seed) { this.waited = 0; this.cool = 14; this.go('busy'); } // still there, and nothing to say: then there is work
    } else if (this.t > 1.1 || (near < 4 && comes > 0.5)) { if (near < 4 && comes > 0.5) this.go('meet'); else { this.cool = 2.5; this.go('busy'); } }

    // ---- the head ----
    const minds = this.state !== 'busy';
    q.look = minds ? you : null; nod[0] = nod[1] = nod[2] = 0;
    if (this.state === 'meet' && !talks) nod[1] += 0.17 * bell(this.t, 0.62 + this.slow, 0.5) - 0.05 * bell(this.t, 0.35 + this.slow, 0.3); // good day
    this.hear += ((asks ? 1 : 0) - this.hear) * (1 - exp(-4 * dt));
    if (this.hear > 0.02) { const u = this.t % 3.1; nod[2] += 0.09 * this.hear; nod[1] += this.hear * 0.1 * (bell(u, 1.6, 0.4) + 0.7 * bell(u, 2.0, 0.36)); }

    // ---- the hands ----
    let work: Motion | null = this.state === 'meet' ? T.still ?? null : T.work ?? null, whole = this.state !== 'meet' && !!T.whole;
    if (T.sits) { work = T.work ?? null; whole = true; }
    if (this.said) {
      const a = this.said; a.t += dt;
      a.s.nod(a.t, NOD); for (let i = 0; i < 3; i++) nod[i] += NOD[i];
      const m = a.s.motion;
      if (m && a.t < a.s.length - 0.45) { if (T.sits) work = this.lap(a, m, a.s.length); else { work = m; whole = false; } }
      if (a.t >= a.s.length) this.said = null;
    } else if (this.act) {
      const a = this.act; a.t += dt;
      if (a.t > 0) {
        const u = a.t;
        if (a.a === 'nod') nod[1] += 0.18 * bell(u, 0.3, 0.45) + 0.12 * bell(u, 0.7, 0.4); else if (a.a === 'no') nod[0] += 0.24 * Math.sin(u * 11) * bell(u, 0.55, 1.1); else if (a.a === 'bob') nod[1] += 0.13 * max(0, Math.sin(u * 12.2)) * span(u, 0, 0.4, 2.8, 3.4); else if (a.a === 'up') q.look = { x: q.x - Math.sin(q.yaw) * 8, y: q.y + 12, z: q.z - Math.cos(q.yaw) * 8 }; else if (a.a === 'stare') nod[2] += 0.16 * span(u, 0.3, 0.8, 1.8, 2.3); else {
          const free = T.free === 'none' ? null : a.a === 'wave' ? (T.free === 'left' ? LEFTY : BACK) : (a.a === 'clap' || a.a === 'shrug') && T.free !== 'both' ? null : T.free === 'left' ? (this.other ??= mirrored(ANSWERS[a.a])) : ANSWERS[a.a];
          if (free && u < a.after - 0.45) { if (T.sits) work = this.lap(a, free, a.after); else { work = T.free !== 'both' && T.still ? this.keep(a, free, T.still, T.free === 'left' ? 0 : 1) : free; whole = false; } } else if (!free) nod[1] += 0.16 * bell(u, 0.35, 0.5);
        }
      }
      if (a.t >= a.after) { this.act = null; this.other = null; }
    }
    if (whole) { if (q.motion !== work) q.motion = work; q.over = null; } else { q.motion = null; if (q.over !== work) q.over = work; }
    q.nod = nod;
    if (this.work !== work) { this.work = work; this.clock = 0; } else this.clock += dt;
    if (work !== T.work) this.clock = -1;

    // ---- the feet: a moment after the head ----
    if (!T.sits) {
      const want = this.state === 'meet' && (this.t > 0.3 || side < 0.6) && (talks || side > 0.35 || abs(wrap(to - q.yaw)) < 0.35) ? to : this.state === 'busy' ? home : q.yaw, a = wrap(want - q.yaw);
      q.yaw += max(-2.8 * dt, min(2.8 * dt, a * (1 - exp(-5 * dt))));
    }
  }
  private other: Motion | null = null;
  /** These are made once for each sentence and each answer. */
  private lapped: { of: object; m: Motion } | null = null;
  private lap(of: object, top: Motion, length: number) { if (this.lapped?.of !== of) this.lapped = { of, m: onLap(this.task.work ?? SEAT, top, this.task.free, length) }; return this.lapped.m; }
  private keep(of: object, top: Motion, still: Motion, side: 0 | 1) { if (this.lapped?.of !== of) this.lapped = { of, m: held(top, still, side) }; return this.lapped.m; }
}
const NOD: [number, number, number] = [0, 0, 0], LEFTY = mirrored(BACK), SEAT = drawn((s) => { s.p.seat = true; s.hip(-0.02, 0.45, 0).foot(0, 0.4, 0.075, 0.13).foot(1, 0.41, 0.075, -0.13).hand(0, 0.27, 0.575, 0.135).hand(1, 0.28, 0.575, -0.13).palm(0, 0, -1, 0).palm(1, 0, -1, 0); }, { top: (t, b) => tip(b, 0.1 * drift(t, 0.3), 0) });
void ramp;
