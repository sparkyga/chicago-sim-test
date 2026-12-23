/** A friendly tennis rally without graphics, so tests can play thousands of them.
 *  Court frame in metres: x runs from the near baseline (negative) to the far one, z to the right, y up from the court. */

export const L = 11.885, W = 4.115, NET = 0.914, POST = 1.07, POSTS = 6.4;
const G = 9.81, R = 0.033;
/** Share of the upward and of the forward speed that a bounce leaves. */
const UP = 0.69, ON = 0.74;
/** Seconds from pressing to the racket meeting the ball, when timed well. */
export const SWING = 0.15;
/** How far in front or behind the right spot the ball may be when the arm comes through: a slow ball leaves more time than a fast one.
 *  The share of it that is left after n strokes. */
const FRONT = 2, BEHIND = 2, left = (n: number) => Math.max(0.5, 1 - 0.018 * n);
/** Metres to the side that the shot goes when the swing is as early or late as it can be. */
const PULL = 5.5;
/** Where the ball should be, from the middle of the body: in front and to the side. */
const AHEAD = 0.35, BESIDE = 0.75;
/** Running speeds, and how far a player leans or steps for a ball by himself. */
const RUN = 5.2, MATE = 4.8, STEP = 0.5, STRETCH = 0.55;

export interface Point { x: number; y: number; z: number }
interface Leg extends Point { t: number; vx: number; vy: number; vz: number }

export const netAt = (z: number) => NET + (POST - NET) * Math.min(1, Math.abs(z) / POSTS);

/** The whole way of a ball, worked out when it is hit: one arc after another, each starting with a bounce. */
export class Path {
  readonly legs: Leg[] = [];
  /** When it hit the net, if it did. */
  net: number | null = null;

  constructor(t: number, x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    let l: Leg = { t, x, y, z, vx, vy, vz };
    for (let i = 0; i < 6; i++) {
      this.legs.push(l);
      let end = l.t + (l.vy + Math.sqrt(l.vy * l.vy + 2 * G * Math.max(0, l.y - R))) / G;
      const cross = l.vx ? l.t - l.x / l.vx : -1;
      if (this.net === null && cross > l.t + 1e-4 && cross < end) {
        const q = this.on(l, cross);
        if (Math.abs(q.z) < POSTS && q.y - R * 0.5 < netAt(q.z)) { // caught by the net: it drops at its foot
          this.net = end = cross;
          l = { t: cross, x: -Math.sign(l.vx) * 0.05, y: q.y, z: q.z, vx: -l.vx * 0.045, vy: Math.min(0, l.vy - G * (cross - l.t)) * 0.2, vz: l.vz * 0.15 };
          continue;
        }
      }
      const q = this.on(l, end), fall = l.vy - G * (end - l.t);
      l = { t: end, x: q.x, y: R, z: q.z, vx: l.vx * ON, vy: -fall * UP, vz: l.vz * ON };
    }
  }

  private on(l: Leg, t: number): Point { const d = t - l.t; return { x: l.x + l.vx * d, y: l.y + l.vy * d - (G * d * d) / 2, z: l.z + l.vz * d }; }
  /** Where the ball is. After the last arc it rolls out. */
  at(t: number, out: Point = { x: 0, y: 0, z: 0 }): Point {
    let i = this.legs.length - 1;
    while (i > 0 && this.legs[i].t > t) i--;
    const l = this.legs[i], d = t - l.t, last = i === this.legs.length - 1, k = last ? (1 - Math.exp(-0.9 * d)) / 0.9 : d;
    out.x = l.x + l.vx * k; out.z = l.z + l.vz * k; out.y = last ? R : Math.max(R, l.y + l.vy * d - (G * d * d) / 2);
    return out;
  }
  /** The bounces: the first is 1. Infinity when there is none on record. */
  bounce(n: number) { return this.legs[this.net !== null ? n + 1 : n]?.t ?? Infinity; }
  /** First moment the ball is at this x, or null. */
  when(x: number): number | null {
    for (let i = 0; i < this.legs.length; i++) {
      const l = this.legs[i], end = this.legs[i + 1]?.t ?? l.t + 1, t = l.vx ? l.t + (x - l.x) / l.vx : -1;
      if (t >= l.t - 1e-6 && t <= end) return t;
    }
    return null;
  }
}

/** Speed that sends a ball from a to the ground at (x, z), going up to `top` on the way. */
function send(a: Point, x: number, z: number, top: number) {
  const vy = Math.sqrt(2 * G * Math.max(0.05, top - a.y)), t = vy / G + Math.sqrt((2 * Math.max(0.1, top - R)) / G);
  return { vx: (x - a.x) / t, vy, vz: (z - a.z) / t, t };
}

export interface Stroke {
  kind: 'fore' | 'back' | 'serve';
  /** When the arm started and when it meets the ball. A swing at nothing has `hit` false. */
  from: number; at: number; hit: boolean;
  /** The meeting point, in the court's frame. */
  x: number; y: number; z: number;
  /** 1 is right in the middle of the strings. */
  clean: number;
  /** Behind the ideal moment, as a share of what is still possible: -1 is the earliest, 1 the latest. */
  late: number;
  /** Sideways step the body takes until then. */
  step: number; stepped: number;
}
export interface Player {
  /** +1 looks along x, from the near end. */
  face: 1 | -1;
  x: number; z: number; vx: number; vz: number;
  stroke: Stroke | null;
}
export type Phase = 'ready' | 'toss' | 'live' | 'over';
export type Lost = '' | 'net' | 'missed' | 'early' | 'late' | 'reach' | 'wide' | 'bounce';

/** How the partner plays. */
interface Plan { t: number; x: number; z: number; back: boolean; strain: number; can: boolean }

export class Rally {
  t = 0;
  /** Strokes in this rally, both players' together. */
  n = 0;
  phase: Phase = 'ready';
  /** Time the phase began. */
  since = 0;
  lost: Lost = '';
  path: Path | null = null;
  /** Who plays the next ball: +1 the near player. */
  turn: 1 | -1 = -1;
  readonly near: Player = { face: 1, x: -L - 0.6, z: 0, vx: 0, vz: 0, stroke: null };
  readonly far: Player = { face: -1, x: L + 0.6, z: 0, vx: 0, vz: 0, stroke: null };
  private plan: Plan | null = null;
  /** Plans for the near player too, when nobody is holding the keys. */
  private own: Plan | null = null;
  private free = 0;
  /** How late the near player's last swing at this ball was, or null when there was none. */
  private tried: number | null = null;
  private side = 1;
  /** Limits for the near player: behind the baseline, inside it, and to the sides. */
  back = 4; inside = 5.5; wide = 6.3;
  /** Two computer players do not serve while this is set. */
  wait = false;
  /** Hurry on the way to the baselines, and how far out one has to go around a net post. */
  rush = 1; round = 7;
  /** Asked to serve before both are in place. */
  private eager = false;

  /** `both` lets the computer play both ends, for people seen from afar. */
  constructor(private rnd: () => number = Math.random, readonly both = false) {}

  private gauss() { return Math.sqrt(-2 * Math.log(1 - this.rnd() * 0.999999)) * Math.cos(6.283185 * this.rnd()); }
  private go(p: Phase) { this.phase = p; this.since = this.t; }

  /** Start over, ready to serve. */
  reset() { this.n = 0; this.eager = false; this.lost = ''; this.path = null; this.plan = this.own = null; this.near.stroke = this.far.stroke = null; this.turn = -1; this.go('ready'); }

  /** One tap of the button. `lag` is how long it took from the finger to here. */
  press(lag = 0) {
    if (this.phase === 'ready' || (this.phase === 'over' && this.t - this.since > 0.45)) { this.reset(); if (this.set) this.serve(); else this.eager = true; } else if (this.phase === 'live') this.swing(lag);
  }

  /** Both are somewhere near their baselines. */
  private get set() { return this.near.x < -L + (this.rush > 1 ? 1.8 : 5.6) && this.far.x > L - 5.6; }
  private serve() {
    const p = this.near;
    this.go('toss');
    p.stroke = { kind: 'serve', from: this.t, at: this.t + 0.62, hit: true, x: p.x + AHEAD * p.face, y: 1.02, z: p.z + BESIDE * p.face, clean: 1, late: 0, step: 0, stepped: 0 };
  }

  /** The near player swings now. Timing sets the direction, position how clean the hit is. */
  private swing(lag: number) {
    const p = this.near, f = p.face;
    if (this.t < this.free) return;
    const s: Stroke = { kind: 'fore', from: this.t, at: this.t + SWING, hit: false, x: p.x + AHEAD * f, y: 1, z: p.z + BESIDE * f, clean: 0, late: 0, step: 0, stepped: 0 };
    p.stroke = s;
    this.free = this.t + 0.42;
    const due = this.turn === 1 && this.path ? this.path.when(p.x + AHEAD * f) : null;
    if (this.turn === 1) this.tried = 2;
    if (due === null || !this.path) return;
    const v = Math.abs(this.path.legs[this.path.legs.length > 1 && due > this.path.bounce(1) ? 1 : 0].vx), dt = this.t - lag + SWING - due;
    s.late = this.tried = (dt * v) / ((dt < 0 ? FRONT : BEHIND) * left(this.n));
    const there = this.path.at(due), aside = f * (there.z - p.z);
    s.kind = aside > -0.12 ? 'fore' : 'back';
    if (Math.abs(s.late) > 1 || due > this.path.bounce(2)) return;
    // Early swings meet the ball farther in front, late ones farther back.
    const at = this.path.when(p.x + (AHEAD - s.late * (s.late < 0 ? 0.95 : 0.75)) * f), q = this.path.at(at ?? due), z = f * (q.z - p.z), gap = Math.abs(z) - BESIDE, step = Math.sign(gap) * Math.min(STEP, Math.abs(gap)) * Math.sign(z || 1), rest = Math.abs(gap) - Math.abs(step);
    s.at = Math.max(this.t + 0.06, at ?? due);
    [s.x, s.y, s.z] = [q.x, q.y, q.z];
    if (rest > STRETCH || q.y > 2.45) return;
    s.hit = true;
    s.step = step * f;
    s.clean = Math.max(0, 1 - (rest / STRETCH) ** 1.5) * (q.y > 1.7 ? 1 - (q.y - 1.7) / 1.1 : q.y < 0.3 ? 0.55 : 1);
  }

  /** The near player's shot goes over: toward the partner, off to a side by the timing. */
  private reply(s: Stroke) {
    const f = this.near.face, a = { x: s.x, y: s.y, z: s.z }, c = s.clean, k = s.kind === 'back' ? -1 : 1;
    const aside = s.kind === 'serve' ? 0 : k * f * Math.sign(s.late) * Math.max(0, Math.abs(s.late) - 0.1) * PULL;
    const z = this.far.z * 0.55 + aside + this.gauss() * (0.25 + 1.5 * (1 - c)), x = f * (7.9 + 1.2 * c + this.gauss() * (0.25 + 1.1 * (1 - c)));
    const top = c < 0.2 && this.rnd() < 0.6 ? Math.max(a.y + 0.05, 1.05) : Math.max(a.y + 0.7, 2.35 + 1.5 * (1 - c) + this.gauss() * 0.12);
    const v = send(a, x, z, top);
    this.fly(a, v, -1);
  }

  /** The partner's ball: into reach of the near player, and as the rally grows a bit more to the sides, lower and faster. */
  private feed(a: Point, strain: number, to: Player) {
    const n = this.n, f = to.face, g = to === this.near ? 1 : 0.4, spread = Math.min(4.1, 0.6 + 0.22 * n) * g, r = this.rnd() * 2 - 1;
    // Later on he likes the other corner.
    this.side = this.rnd() < 0.62 ? -this.side : this.side;
    const lean = Math.min(0.75, n * 0.02), want = (r * (1 - lean) + this.side * lean * (0.5 + 0.5 * this.rnd())) * spread, near = to.z * (0.85 - 0.45 * Math.min(1, n / 30));
    const hand = this.rnd() < 0.62 ? 1 : -1, z = Math.max(-W - 0.4, Math.min(W + 0.4, near + want + this.gauss() * strain * 1.2)) + hand * BESIDE * f;
    const x = f * (Math.max(-L - 1.6, Math.min(-L + 2.2, to.x * f)) + AHEAD + (this.rnd() * 2 - 1) * Math.min(1.3, n * 0.03));
    let top = Math.max(1.6, 2.75 - 0.045 * n) + this.gauss() * 0.07 + strain * 0.35;
    top = Math.max(top, a.y + 0.45);
    for (let tries = 0; ; tries++) {
      const up = UP * Math.sqrt(2 * G * (top - R)), rise = (up * up) / (2 * G), y = Math.min(1.12, rise * 0.93), after = (up + Math.sqrt(Math.max(0, up * up - 2 * G * (y - R)))) / G;
      // Land where the bounce carries it to that point: distance before and after the bounce share one speed.
      const first = Math.sqrt((2 * (top - a.y)) / G) + Math.sqrt((2 * (top - R)) / G), k = first / (first + ON * after), v = send(a, a.x + (x - a.x) * k, a.z + (z - a.z) * k, top), p = new Path(this.t, a.x, a.y, a.z, v.vx, v.vy, v.vz);
      if (p.net === null || tries > 5) { this.fly(a, v, f === 1 ? 1 : -1); return; }
      top += 0.2;
    }
  }

  private fly(a: Point, v: { vx: number; vy: number; vz: number }, turn: 1 | -1) {
    this.path = new Path(this.t, a.x, a.y, a.z, v.vx, v.vy, v.vz);
    this.turn = turn; this.tried = null;
    this.n++;
    if (turn === -1) this.plan = this.meet(this.far); else if (this.both) this.own = this.meet(this.near);
  }

  /** Where to run so that the ball comes to a good height beside the body, with the least hurry. */
  private meet(p: Player): Plan {
    const P = this.path!, t1 = P.bounce(1), t2 = P.bounce(2), q = { x: 0, y: 0, z: 0 };
    let best: Plan = { t: t2, x: p.x, z: p.z, back: false, strain: 9, can: false }, score = Infinity;
    if (P.net !== null) return best;
    for (let t = Math.max(this.t + 0.35, t1 + 0.12); t < t2 - 0.05; t += 0.035) {
      P.at(t, q);
      if (q.x * p.face > -1.1 || q.x * p.face < -L - 5.5) continue;
      for (const back of [false, true]) {
        const x = q.x - AHEAD * p.face, z = q.z - (back ? -1 : 1) * BESIDE * p.face, d = Math.max(0, Math.hypot(x - p.x, z - p.z) - 0.35), v = d / Math.max(0.05, t - this.t - 0.14), s = v + Math.abs(q.y - 1.05) * 1.6 + (back ? 0.5 : 0);
        if (s < score) { score = s; best = { t, x, z, back, strain: Math.min(1, v / MATE), can: v <= MATE }; }
      }
    }
    return best;
  }

  /** Whoever the computer plays: run, get set, hit, and walk back to the middle. */
  private play(p: Player, plan: Plan | null, dt: number) {
    const mine = this.phase === 'live' && this.turn === (p === this.near ? 1 : -1) && plan;
    let tx = -p.face * (L + 0.5), tz = 0, v = 2.6;
    if (mine) { [tx, tz] = [plan.x, plan.z]; v = MATE * (plan.can ? Math.min(1, 0.45 + plan.strain * 0.75) : 1); } else if (this.phase === 'over' || this.phase === 'ready') v = 0;
    if (p.face * p.x > -0.4) { // on the wrong side of the net: around the post
      tz = Math.sign(p.z || 1) * this.round;
      tx = Math.abs(p.z) < this.round - 0.3 ? p.x : -p.face * 1.3;
      v = 0;
    }
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (!v) v = d > 3.5 || Math.abs(tx) < L ? 4.8 * this.rush : 1.8; // back to the middle, at a jog when it is far
    const hold = p.stroke && this.t < p.stroke.at + 0.22 && this.t > p.stroke.at - 0.05 ? 0.25 : 1, w = Math.min(v, d * 5) * hold, k = 1 - Math.exp(-11 * dt);
    p.vx += ((d ? (dx / d) * w : 0) - p.vx) * k; p.vz += ((d ? (dz / d) * w : 0) - p.vz) * k;
    p.x += p.vx * dt; p.z += p.vz * dt;
    if (!mine || !plan.can || !this.path) return;
    if (!p.stroke && this.t > plan.t - 0.3) {
      const q = this.path.at(plan.t);
      p.stroke = { kind: plan.back ? 'back' : 'fore', from: plan.t - 0.16, at: plan.t, hit: true, x: q.x, y: q.y, z: q.z, clean: 1 - 0.4 * plan.strain ** 2, late: 0, step: 0, stepped: 0 };
    }
    if (p.stroke?.hit && this.t >= p.stroke.at) {
      const s = p.stroke;
      s.hit = false;
      this.feed(s, plan.strain, p === this.near ? this.far : this.near);
    }
  }

  /** Move on. mx is toward the net and mz to the right, each -1 to 1. */
  step(dt: number, mx = 0, mz = 0) {
    if (dt <= 0) return;
    this.t += dt;
    const p = this.near;
    for (const q of [p, this.far]) if (q.stroke && this.t > q.stroke.at + 0.75) q.stroke = null;
    if (this.both) this.play(p, this.own, dt); else {
      const s = p.stroke, busy = s && this.t < s.at + 0.16 ? (s.kind === 'serve' ? 0 : 0.3) : 1, k = 1 - Math.exp(-13 * dt), l = Math.max(1, Math.hypot(mx, mz));
      const run = RUN * busy * (this.phase === 'ready' ? this.rush : 1);
      p.vx += ((mx / l) * run - p.vx) * k; p.vz += ((mz / l) * run - p.vz) * k;
      p.x += p.vx * dt; p.z += p.vz * dt;
      if (s?.step && s.at > s.from) { // the last step to the ball
        const want = s.step * Math.min(1, (this.t - s.from) / (s.at - s.from));
        p.z += want - s.stepped; s.stepped = want;
      }
      p.x = Math.max(-L - this.back, Math.min(-L + this.inside, p.x)); p.z = Math.max(-this.wide, Math.min(this.wide, p.z));
    }
    this.play(this.far, this.plan, dt);
    if (this.eager && this.set) { this.eager = false; this.serve(); }
    const s = p.stroke;
    if (s?.hit && !(this.both && s.kind !== 'serve') && this.t >= s.at) { s.hit = false; if (this.phase === 'toss') this.go('live'); this.reply(s); }
    if (this.phase === 'live') this.judge(); else if (this.both && !this.wait && this.t - this.since > (this.phase === 'over' ? 2.6 : 1.4) && this.phase !== 'toss') { this.reset(); this.serve(); }
  }

  /** Has the ball got away? */
  private judge() {
    const P = this.path;
    if (!P) return;
    const mine = this.turn === 1, over = (why: Lost) => { this.lost = why; this.go('over'); };
    if (P.net !== null && this.t >= P.net) { over('net'); return; }
    if (this.t < P.bounce(2) || (mine && this.near.stroke?.hit)) return;
    if (!mine) { over('wide'); return; }
    const q = this.tried;
    over(q === null ? 'missed' : q < -1 ? 'early' : q > 1 ? 'late' : 'reach');
  }
}
