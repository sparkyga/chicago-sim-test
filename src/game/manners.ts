import type { Motion } from '../anim/clips';
import { bell, cut, span } from '../anim/cut';
import { drawn } from '../anim/gestures';
import * as H from '../anim/habits';
import { DOING, Sketch } from '../anim/modes';
import { B, Body } from '../anim/rig';
import { nudge, pose as solve, type Pose } from '../anim/solve';
import { held, speech, type Hands, type Speech } from '../anim/speech';
import type { Mode, Person } from '../render/people';

/** How somebody who has something to do takes notice of the player. The eyes come up after a moment, whoever comes nearer is met: first the head turns, then the feet step round, and there is a nod.
 *  They say their line with their hands, listen, look after whoever leaves, and go back to what they did. Nobody stares, and nobody stays turned to a player who only stands there. */

/** What somebody does when nobody is near, and what is left of it when somebody is. */
export interface Task {
  /** A loop on top of standing legs, or, with `whole`, of the whole body. */
  work: Motion | null; whole?: boolean;
  /** How the hands hold on to what they have. */
  still?: Motion | null;
  /** Hands that may talk and wave. */
  free: Hands;
  /** They sit: head and shoulders turn, the feet do not. `work` is then how they sit and what the hands do. */
  sits?: boolean;
  /** Instead of a loop: a mode and perhaps a pose of People. */
  mode?: Mode; pose?: Person['pose'];
}
/** The player's face, and how far away it is on the ground. */
export interface You { x: number; y: number; z: number; d: number }
/** What the weather does to people. */
export type Sky = 'cold' | 'rain' | 'sun' | null;

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), { max, min, abs, exp } = Math;

/** From the shoulders down to the hands: `top` over `base`, coming and going within a moment. For those who sit. */
function onLap(base: Motion, from: number, top: Motion, hands: Hands, length: number): Motion {
  const b = new Body(), grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0];
  return { length: 1e6, loop: false, grips, points, sample(t, o) {
    base.sample(from + t, o); const k = span(t, 0, 0.35, length - 0.45, length);
    if (t < length) top.sample(t, b);
    for (const i of [0, 1] as const) {
      const w = hands === 'both' || hands === (i ? 'left' : 'right') ? k : 0, a = (i ? B.collarL : B.collarR) * 4;
      if (w) for (let e = a; e < a + 16; e += 4) {
        const s = o.q[e] * b.q[e] + o.q[e + 1] * b.q[e + 1] + o.q[e + 2] * b.q[e + 2] + o.q[e + 3] * b.q[e + 3] < 0 ? -w : w;
        let l = 0; for (let c = e; c < e + 4; c++) { o.q[c] = o.q[c] * (1 - w) + b.q[c] * s; l += o.q[c] ** 2; }
        l = 1 / Math.sqrt(l); for (let c = e; c < e + 4; c++) o.q[c] *= l;
      }
      grips[i] = (base.grips?.[i] ?? 0.3) * (1 - w) + (top.grips?.[i] ?? 0.3) * w; points[i] = (top.points?.[i] ?? 0) * w;
    }
  } };
}
/** The other hand. */
export function mirrored(m: Motion): Motion {
  const grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0], b = new Body();
  return { get length() { return m.length; }, loop: m.loop, grips, points, sample(t, o) { m.sample(t, b); b.mirror(); o.hips[0] = b.hips[0]; o.hips[1] = b.hips[1]; o.hips[2] = -b.hips[2]; o.q.set(b.q); for (const i of [0, 1] as const) { grips[i] = m.grips?.[1 - i] ?? 0.3; points[i] = m.points?.[1 - i] ?? 0; } } };
}
const K = new Sketch();
/** A mode of People, or a pose of somebody's own, as a movement: for those who sit and have no trade. */
function likeThis(mode: Mode, own: Person['pose'], phase: number, seat?: number): Motion {
  const grips: [number, number] = [0.3, 0.3], b = new Body();
  return { length: 1e6, loop: true, grips, sample(t, o) {
    let p: Pose = K.p;
    if (own) p = typeof own === 'function' ? own(t) : own; else { K.rest(); DOING[mode](K, t + phase * 60, phase, 0); p = K.p; if (mode === 'sit' && seat !== undefined) { const d = seat + 0.095 - K.p.hip[1]; K.p.hip[1] += d; K.p.hands[0][1] += d; K.p.hands[1][1] += d; } }
    solve(b, p); o.hips.set(b.hips); o.q.set(b.q); for (const i of [0, 1] as const) grips[i] = p.grip?.[i] ?? (p.bar?.[i] ? 0.92 : 0.27);
  } };
}

// ------------------------------------------------------------------ answers --
const { sin } = Math, still = (v: number, a: number, k: number) => v * k + a * (1 - k);
/** Waves back: the recorded one, a little shorter. */
export const BACK = cut([{ m: 'wave', from: 0.08, to: 2.04 }, { m: 'idle', from: 2, to: 2.7, fade: 0.6 }], { grip: (t, g) => { g[0] = 0.3 - 0.24 * span(t, 0.2, 0.4, 2, 2.4); g[1] = 0.3; }, top: (t, b) => { const k = span(t, 0.22, 0.42, 1.9, 2.2); if (k) { nudge(b, B.head, 0, 0, 0.08 * k); b.solve(B.neck); } } });
/** Small ones, for the upper body. */
const ANSWERS = {
  wave: BACK, shade: H.SHADE, skyward: H.SHADE_UP, rub: H.RUB, hug: H.HUG, drops: H.DROPS, flinch: H.FLINCH,
  /** A hand on the heart. */
  heart: drawn((s, t) => { const k = span(t, 0.1, 0.5, 1.5, 2); s.hand(0, 0.06 + 0.11 * k, 0.87 + 0.34 * k, 0.265 - 0.24 * k).palm(0, -k, 0, -(1 - k)).tips(0, 0.3 * (1 - k), -1 + 1.3 * k, -k).bend(0, -0.4, -0.7, 0.8); s.p.grip[0] = 0.25; s.p.lean = 0.02 + 0.2 * bell(t, 1.0, 1.1); s.p.look = 0.25 * bell(t, 1.0, 1.1); }, { length: 2.1 }),
  fist: drawn((s, t) => { const k = span(t, 0.05, 0.3, 1.1, 1.6), q = bell(t, 0.62, 0.3) + bell(t, 0.95, 0.3); s.hand(0, 0.05 + 0.15 * k, 0.87 + (0.62 + 0.06 * q) * k, 0.265 + 0.07 * k).bend(0, 0.05, -1, 0.7).palm(0, -0.3 * k, 0, -1).tips(0, 0.1, k * 2 - 1, 0); s.p.grip[0] = 0.3 + 0.7 * k; s.p.lean = -0.03 * k; }, { length: 1.7 }),
  clap: drawn((s, t) => { const k = span(t, 0.05, 0.35, 2.6, 3), c = abs(sin(((t - 0.35) * Math.PI) / 0.42)); s.hand(0, still(0.27, 0.05, k), still(1.15 + 0.02 * c, 0.87, k), still(0.03 + 0.09 * c, 0.265, k)).hand(1, still(0.27, 0.05, k), still(1.13, 0.87, k), still(-0.03 - 0.03 * c, -0.265, k)).bend(0, -0.25, -1, 0.85).bend(1, -0.25, -1, -0.85); if (k > 0.3) s.palm(0, -0.1, -0.1, -1).palm(1, 0.1, 0.35, 1).tips(0, 0.62, 0.8, -0.1).tips(1, 0.75, 0.65, 0.25); s.p.grip[0] = s.p.grip[1] = 0.2; s.p.lean = 0.04; }, { length: 3 }),
  /** Scratches the back of the head. */
  puzzled: drawn((s, t) => { const k = span(t, 0.1, 0.5, 2.3, 2.9); s.hand(0, still(-0.06, 0.05, k), still(1.66, 0.87, k), still(0.12 + 0.014 * sin(t * 15), 0.265, k)).bend(0, 0.2, 0.1, 1); if (k > 0.25) s.palm(0, 0.5, -0.1, -0.9).tips(0, -0.5, 0.75, -0.4); s.p.grip[0] = 0.4; s.p.tilt = 0.12 * k; s.p.look = 0.1 * k; }, { length: 3 }),
  shrug: drawn((s, t) => { const k = span(t, 0.1, 0.4, 1.1, 1.5); s.p.shrug[0][0] = s.p.shrug[1][0] = 0.3 * k; for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.05 + 0.16 * k, 0.87 + 0.15 * k, z * (0.265 + 0.12 * k)).palm(i, -0.3 * (1 - k), 1.2 * k, -z * (1 - k)).tips(i, 0.1 + 0.6 * k, -1 + k, z * 0.7 * k).bend(i, -0.7, -1, z * 0.15); } s.p.tilt = 0.14 * k; s.p.grip[0] = s.p.grip[1] = 0.15; }, { length: 1.6 }),
};
/** Those of the head alone, with how long they take. */
const HEADS = { nod: 1.1, no: 1.2, bob: 3.4, stare: 2.4, there: 2.6 };
/** Those that need both hands. */
const TWO = new Set<string>(['clap', 'shrug', 'rub', 'hug', 'flinch']);
export type Answer = keyof typeof ANSWERS | keyof typeof HEADS;
const other = new Map<Motion, Motion>(), left = (m: Motion) => { let o = other.get(m); if (!o) other.set(m, (o = mirrored(m))); return o; };
const NOD: [number, number, number] = [0, 0, 0];

export class Manners {
  state: 'busy' | 'glance' | 'meet' | 'after' = 'busy';
  sky: Sky = null;
  private t = 0; private cool = 0; private far = 0; private waited = 0; private was: You | null = null; private pace = 0;
  private said: { s: Speech; t: number } | null = null; private act: { a: Answer; t: number; long: number; to: You | null } | null = null;
  private nod: [number, number, number] = [0, 0, 0]; private hear = 0; private up = 0; private startled = 0; private moment = 0;
  private readonly slow: number; private readonly seed: number; private readonly sitting: Motion | null;

  constructor(readonly q: Person, private T: Task) {
    this.seed = q.phase; this.slow = 0.2 + 0.4 * ((q.phase * 7.7) % 1); this.moment = 6 + 14 * ((q.phase * 3.3) % 1);
    this.sitting = T.sits ? T.work ?? likeThis(T.mode ?? 'sit', T.pose, q.phase, q.seat) : null;
    q.nod = this.nod;
  }

  private go(s: Manners['state']) { this.state = s; this.t = 0; }
  /** Say a line. Gives the seconds it takes. */
  speak(text: string) { const s = speech(text, this.T.free, this.T.still); this.said = { s, t: 0 }; this.act = null; if (this.state !== 'meet') this.go('meet'); this.waited = 0; return s.length; }
  /** Answer a gesture, after a moment of understanding it, or do something small of their own. Not in the middle of a sentence. `to` is what they look at meanwhile, if not the player. */
  answer(a: Answer, to: You | null = null, soon = false) {
    if (this.said || (this.act && !soon)) return false;
    this.act = { a, t: soon ? -0.05 : -this.slow - 0.15, long: a in HEADS ? HEADS[a as keyof typeof HEADS] : ANSWERS[a as keyof typeof ANSWERS].length, to }; return true;
  }
  get speaking() { return !!this.said; }
  /** In the middle of their work, with nobody to look at. */
  get working() { return this.state !== 'meet' && !this.act; }
  /** Somebody else moves them from now on. */
  let() { const q = this.q; this.said = this.act = null; this.go('busy'); q.look = q.pose = q.motion = q.over = q.nod = null; q.lives = false; }

  /** One frame. `home` is the way they face at work, `asks` that they wait for an answer. */
  update(dt: number, you: You, home: number, asks: boolean) {
    const { q, T, nod } = this, to = Math.atan2(q.x - you.x, q.z - you.z), side = abs(wrap(to - q.yaw)), high = you.y - q.y - 1.55, near = abs(high) < 2.2 ? you.d : 99, was = this.was;
    let comes = 0;
    if (was && dt > 0) { comes = (was.d - you.d) / dt; this.pace += (Math.hypot(you.x - was.x, you.y - was.y, you.z - was.z) / dt - this.pace) * (1 - exp(-9 * dt)); if (this.pace > 80) this.pace = 0; Object.assign(was, you); } else this.was = { ...you };
    this.t += dt; this.cool -= dt; this.up -= dt; this.startled -= dt;
    const mine = !!this.said || asks || (!!this.act && this.act.a !== 'flinch' && this.state === 'meet'), fast = this.pace > 5;

    // ---- what has their attention ----
    if ((this.said || asks) && this.state !== 'meet') this.go('meet');
    if (this.state === 'busy') {
      const sees = near < 7.5 && (side < 1.9 || near < 3);
      if (sees && this.cool <= 0) { if ((this.waited += dt) > this.slow * (side > 1.2 ? 2 : 1)) { this.waited = 0; this.go('glance'); } } else this.waited = 0;
    } else if (this.state === 'glance') {
      if (near < 3.8 && !fast && (comes > 0.4 || this.t > 0.9 || near < 2.4)) this.go('meet'); else if (this.t > 1.4 + 1.4 * this.seed || near > 9) { this.cool = 7 + 8 * this.seed; this.go('busy'); }
    } else if (this.state === 'meet') {
      this.far = near > 5 ? this.far + dt : 0; this.waited = mine || comes > 0.3 ? 0 : this.waited + dt;
      if (!mine && this.far > 0.35) this.go('after'); else if (!mine && this.waited > 6 + 4 * this.seed) { this.waited = 0; this.cool = 12; this.go('busy'); } // still there, and nothing to say: then there is work
    } else if (near < 3.8 && comes > 0.5 && !fast) this.go('meet'); else if (this.t > 1.1) { this.cool = 3; this.go('busy'); }
    if (near < 2.7 && this.pace > 6.2 && comes > 1.5 && this.startled <= 0 && !this.said) { this.startled = 9; this.answer('flinch', null, true); }
    // Somebody in the air is worth a look, now and then.
    if (high > 4.5 && high < 60 && you.d < 45 && you.d + high > 9 && this.up <= 0 && !mine && this.state === 'busy' && this.pace > 0.5) { this.up = 26 + 20 * this.seed; this.answer('skyward', you); }

    // ---- the head ----
    const minds = this.state !== 'busy' || (!!this.act && this.act.t > 0 && this.act.a !== 'rub' && this.act.a !== 'hug' && this.act.a !== 'drops');
    q.look = minds ? this.act?.to ?? you : null; nod[0] = nod[1] = nod[2] = 0;
    if (this.state === 'meet' && !mine) nod[1] += 0.17 * bell(this.t, 0.62 + this.slow, 0.5) - 0.05 * bell(this.t, 0.35 + this.slow, 0.3); // good day
    this.hear += ((asks && !this.said ? 1 : 0) - this.hear) * (1 - exp(-4 * dt));
    if (this.hear > 0.02) { const u = this.t % 3.1; nod[2] += 0.09 * this.hear; nod[1] += this.hear * 0.1 * (bell(u, 1.6, 0.4) + 0.7 * bell(u, 2.0, 0.36)); }

    // ---- the hands ----
    let work = this.state === 'meet' ? T.still ?? null : T.work, whole = this.state !== 'meet' && !!T.whole;
    if (this.sitting) { work = this.sitting; whole = true; }
    if (this.said) {
      const a = this.said, m = a.s.motion; a.t += dt; a.s.nod(a.t, NOD); for (let i = 0; i < 3; i++) nod[i] += NOD[i];
      if (m && a.t < a.s.length - 0.45) { if (this.sitting) work = this.lap(a, m, a.s.length); else { work = m; whole = false; } }
      if (a.t >= a.s.length) this.said = null;
    } else if (this.act) {
      const a = this.act, u = (a.t += dt);
      if (u > 0) {
        if (a.a === 'nod') nod[1] += 0.18 * bell(u, 0.3, 0.45) + 0.12 * bell(u, 0.7, 0.4); else if (a.a === 'no') nod[0] += 0.24 * sin(u * 11) * bell(u, 0.55, 1.1); else if (a.a === 'bob') nod[1] += 0.13 * max(0, sin(u * 12.2)) * span(u, 0, 0.4, 2.8, 3.4); else if (a.a === 'stare') nod[2] += 0.16 * span(u, 0.3, 0.8, 1.8, 2.3); else if (a.a !== 'there') {
          const m = T.free === 'none' || (T.free !== 'both' && TWO.has(a.a) && a.a !== 'flinch') ? null : ANSWERS[a.a];
          if (m && u < a.long - 0.45) { const M = T.free === 'left' && !TWO.has(a.a) ? left(m) : m; if (this.sitting) work = this.lap(a, M, a.long); else { work = T.free !== 'both' && T.still ? this.keep(a, M, T.still, T.free === 'left' ? 0 : 1) : M; whole = false; } } else if (!m) nod[1] += 0.16 * bell(u, 0.35, 0.5);
        }
        if (a.a === 'skyward') q.look = you;
      }
      if (u >= a.long) this.act = null;
    } else if (this.sky && (this.moment -= dt) < 0) { // cold hands, a drop on the nose, the sun in the eyes
      this.moment = 15 + 14 * this.seed;
      if (this.sky === 'cold') this.answer(this.t % 1 < 0.5 ? 'rub' : 'hug', null, true); else if (this.sky === 'rain') this.answer('drops', null, true); else if (minds) this.answer('shade', null, true); else this.moment = 1;
    }
    this.wear(work, whole);

    // ---- the feet: a moment after the head ----
    if (T.sits) return;
    // Whoever leaves gets a look over the shoulder, no more.
    this.goes += ((comes < -0.7 && !this.said ? 1 : 0) - this.goes) * (1 - exp(-8 * dt));
    const want = this.state === 'meet' && (this.t > 0.3 || side < 0.6) && (mine || side > 0.35 || this.turning) ? (this.goes > 0.4 ? q.yaw : to) : this.state === 'busy' && !this.act ? home : q.yaw, a = wrap(want - q.yaw);
    this.turning = this.state === 'meet' && want === to && abs(a) > 0.06;
    q.yaw += max(-2.8 * dt, min(2.8 * dt, a * (1 - exp(-5 * dt))));
  }
  private turning = false; private goes = 0;
  /** Whether the loop of their work runs: with the clock of People that says where in it they are. */
  at = false;
  private wear(work: Motion | null, whole: boolean) {
    const { q, T } = this, own = !T.work && !this.sitting && !!(T.mode || T.pose) && this.state !== 'meet' && !work; // a mode of People, or a pose of their own
    this.at = !!work && work === T.work;
    q.mode = own ? T.mode ?? 'stand' : 'stand'; q.pose = own ? T.pose : null; q.lives = !T.sits && (!own || (q.mode === 'stand' && !q.pose));
    if (whole) { if (q.motion !== work) q.motion = work; q.over = null; } else { q.motion = null; if (q.over !== work) q.over = work; }
  }
  /** These are made once for each sentence and each answer. */
  private lapped: { of: object; m: Motion } | null = null;
  private lap(of: object, top: Motion, length: number) { if (this.lapped?.of !== of) this.lapped = { of, m: onLap(this.sitting!, 0, top, this.T.free, length) }; return this.lapped.m; }
  private keep(of: object, top: Motion, hold: Motion, side: 0 | 1) { if (this.lapped?.of !== of) this.lapped = { of, m: held(top, hold, side) }; return this.lapped.m; }
}
