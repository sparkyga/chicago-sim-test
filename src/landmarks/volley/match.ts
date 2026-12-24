import { GO, SPAN, TOUCH, type Move } from './keys';

/** Beach volleyball two against two without graphics: the ball, the rules, the timing, and everybody who is not the player.
 *  Tests play thousands of games with it.
 *
 *  Court frame in metres: x runs from our baseline (negative) over the net (0) to theirs, z to the right as we look at the net, y up from the sand.
 *  Headings: 0 looks along x, positive turns left, so ours look at 0 and theirs at PI. Only gravity acts on the ball: the moment and the place of
 *  every touch are known as soon as the one before has happened. */

export const HALF = 8, WIDE = 4, NET = 2.24, R = 0.105, G = 9.81;
/** Seconds between letting go and the touch, how long the ring closes before that, and how far off the moment one may be. */
export const LEAD = 0.16, RING = 0.8, WINDOW = 0.2;
/** Running in sand and in snow. */
export const RUN = 4.4, SNOW = 3.8;
/** A touch without running reaches this far, a dive this far, and getting up takes this long. */
export const REACH = 0.9, DIVE = 1.9, UP = 0.9;
/** Held for the first of these a jump begins, for the second it is a full one, and that is how high the hand is then. */
const HOLD = [0.35, 0.75] as const, HIGH = [2.1, 2.45] as const;
/** Heights at which a ball is taken: on the forearms, in the fingers. */
const LOW = TOUCH.bump[1], FINGERS = 1.78;
/** The ball is in the air for so long between the left hand and the right one of whoever serves. */
const POINTS = 5, TIRED = 12, TOSS = 0.62;
const { min, max, abs, sqrt, exp, PI, atan2, cos, sin, sign } = Math;
/** Length of an arrow. The browser's own makes garbage with every call, and this is called some thousand times for a picture. */
export const hypot = (x: number, y: number, z = 0) => sqrt(x * x + y * y + z * z);
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));

export interface P3 { x: number; y: number; z: number }
const at3 = (x: number, y: number, z: number): P3 => ({ x, y, z });

/** One flight of the ball. */
export class Arc {
  constructor(readonly t: number, readonly x: number, readonly y: number, readonly z: number, readonly vx: number, readonly vy: number, readonly vz: number) {}
  at(t: number, o: P3 = at3(0, 0, 0)): P3 { const d = t - this.t; o.x = this.x + this.vx * d; o.y = this.y + this.vy * d - (G * d * d) / 2; o.z = this.z + this.vz * d; return o; }
  /** When it comes down through a height, or Infinity if it never gets there. */
  down(y: number) { const q = this.vy * this.vy + 2 * G * (this.y - y); return q < 0 ? Infinity : this.t + (this.vy + sqrt(q)) / G; }
  /** When it is over the net, or Infinity. */
  get over() { const d = this.vx ? -this.x / this.vx : -1; return d > 1e-6 ? this.t + d : Infinity; }
  get top() { return this.y + max(0, this.vy) ** 2 / (2 * G); }
  get speed() { return hypot(this.vx, this.vz); }
}
/** From a over a highest point to b. */
export function lob(t: number, a: P3, b: P3, top: number) { const h = max(top, a.y + 0.02, b.y + 0.02), up = sqrt(2 * G * (h - a.y)), T = up / G + sqrt((2 * (h - b.y)) / G); return new Arc(t, a.x, a.y, a.z, (b.x - a.x) / T, up, (b.z - a.z) / T); }
/** From a to b in T seconds. */
export const drive = (t: number, a: P3, b: P3, T: number) => new Arc(t, a.x, a.y, a.z, (b.x - a.x) / T, (b.y - a.y) / T + (G * T) / 2, (b.z - a.z) / T);
/** From a to b as fast as `v` and the net allow: the lower the hand, the higher and slower it has to go. */
export function smash(t: number, a: P3, b: P3, v: number, clear = 0.12) {
  for (let T = max(0.3, hypot(b.x - a.x, b.z - a.z) / v), k = 0; ; T += 0.01, k++) { const f = drive(t, a, b, T); if (k > 150 || f.at(f.over, Q).y > NET + clear) return f; }
}
const Q = at3(0, 0, 0);

/** How good a touch is, 0 to 1, by how many seconds it was off. A fast ball or a hurried one forgives less. */
export const quality = (e: number, hard = 0) => { const q = abs(e) * (1 + 0.6 * hard); return q <= 0.04 ? 1 : q >= WINDOW ? 0 : 1 - (q / WINDOW) ** 1.4; };

/** What people of a level can do. */
export const skill = (l: number) => ({ run: 3.3 + 1.5 * l, react: 0.42 - 0.18 * l, dig: 0.55 + 0.33 * l, set: 0.72 + 0.24 * l, hit: 0.62 + 0.28 * l, aim: 0.15 + 0.7 * l });

/** A place on the sand seen from a heading: ahead and to the right of it. */
export const fwd = (h: number, a: number, r = 0): [number, number] => [cos(h) * a + sin(h) * r, -sin(h) * a + cos(h) * r];
/** Heading from one place to another. */
export const toward = (x0: number, z0: number, x1: number, z1: number) => atan2(-(z1 - z0), x1 - x0);

export type Kind = 'serve' | 'pass' | 'set' | 'hit' | 'free' | 'block';
/** What a body does for a touch. */
export interface Doing {
  move: Move;
  /** The touch, in seconds of the match. */
  at: number;
  /** Where the body is at the touch, and which way it looks. */
  x: number; z: number; face: number;
  /** Held back by the player: the body waits before the end of its swing. */
  held: boolean;
  /** When the player let go. */
  loose: number | null;
  /** Height of the jump against a full one. */
  lift: number;
  /** The ball at the touch. */
  ball: P3;
}
export interface Man {
  readonly id: number; readonly side: 0 | 1; readonly human: boolean;
  /** The half that is his own: -1 to our left, 1 to our right. */
  half: -1 | 1;
  level: number; skill: ReturnType<typeof skill>;
  x: number; z: number; vx: number; vz: number; face: number;
  doing: Doing | null;
  /** Down in the sand or in the air until then. */
  busy: number;
  /** Starts to run then: he has seen where it goes. */
  wakes: number;
  /** Goes there while nothing else is on: to the bench, to the ball. */
  goal: { x: number; z: number; v: number } | null;
}
/** Who touches the ball next, where and when. */
export interface Plan {
  man: Man; kind: Kind; move: Move; at: number;
  /** The ball then. */
  ball: P3;
  /** Where the body stands then, and which way it looks. */
  x: number; z: number; face: number;
  /** Will land out if nobody touches it. */
  out: boolean;
  /** 0..1: how fast and how far off it is. */
  hard: number;
  /** For a hit of a computer player: where to. */
  aim: P3 | null;
}
export type Phase = 'wait' | 'lesson' | 'ready' | 'toss' | 'rally' | 'point' | 'over';
export type Why = 'ace' | 'kill' | 'tip' | 'block' | 'out' | 'net' | 'fault' | 'shank' | 'missed';
export type News =
  | { what: 'touch'; kind: Kind; man: Man; q: number; /** Seconds off the moment, for the player. */ e: number | null; ball: P3; soft: boolean; dive: boolean; hard: number }
  | { what: 'bounce'; ball: P3; v: number; out: boolean } | { what: 'net'; ball: P3; v: number }
  | { what: 'block'; man: Man; ball: P3; stuffed: boolean } | { what: 'mine' | 'jump' | 'dive' | 'throw' | 'catch' | 'pick'; man: Man }
  | { what: 'point'; side: 0 | 1; why: Why; by: Man } | { what: 'over'; side: 0 | 1 } | { what: 'lesson'; step: number; good: boolean };

export class Match {
  t = 0;
  phase: Phase = 'wait'; since = 0;
  pts: [number, number] = [0, 0];
  readonly men: readonly [Man, Man, Man, Man];
  server: 0 | 1 = 0; private order: [0 | 1, 0 | 1] = [0, 0];
  /** The ball in the air. */
  arc: Arc | null = null;
  /** The side the ball is on or coming to, and how often they have touched it. */
  side: 0 | 1 = 0; n = 0;
  plan: Plan | null = null;
  /** Whoever touched it last, and how the point would end if nobody touches it any more. */
  last: Man | null = null; private then: Why = 'kill';
  crossings = 0;
  won: 0 | 1 | null = null;
  readonly news: News[] = [];

  // ---- the player ----
  /** The stick, in the frame of the court: runs, and aims while the button is held. */
  readonly pad = { x: 0, z: 0 };
  hold = false; private downAt = -9; private eager = false;
  /** Seconds off the moment, once the button has come up for this ball. */
  private off: number | null = null; private soft = false;
  /** The stick when the button came up: that is where the ball goes. */
  private aim = { x: 0, z: 0 };
  run = RUN;
  private corners: string[] = [];

  /** Hardness of the last hit, and how good the pass and the set of this rally were. */
  private power = 0; private passQ = 1; private setQ = 1;
  /** The ball in somebody's fingers: from, to, since, until, and what happens then. */
  private cradle: { a: P3; b: P3; t0: number; t1: number; go: () => void } | null = null;
  /** Held by somebody who will throw or serve it. */
  private keeper: Man | null = null;
  private rolling: { t: number; x: number; z: number; vx: number; vz: number } | null = null;
  /** Thrown to somebody who will catch it, who is on the way to get it from the sand, and since when the server has it. */
  private given: { a: P3; t0: number; t1: number; to: Man } | null = null; private getter: Man | null = null; private got = 0;
  private tossAt = 0; private jumped = false;
  private lesson: { step: number; tries: number; next: number; done: () => void } | null = null;

  constructor(readonly rnd: () => number = Math.random, human = true, readonly half = HALF, levels: number[] = [0.5, 0.5, 0.05, 0.05]) {
    const man = (id: number): Man => { const side = (id >> 1) as 0 | 1; return { id, side, human: human && !id, half: id % 2 ? -1 : 1, level: levels[id], skill: skill(levels[id]), x: side ? 5.2 : -5.2, z: id % 2 ? -2 : 2, vx: 0, vz: 0, face: side ? PI : 0, doing: null, busy: 0, wakes: 0, goal: null }; };
    this.men = [man(0), man(1), man(2), man(3)];
  }

  // ------------------------------------------------------------------ small things --
  private gauss() { return sqrt(-2 * Math.log(1 - this.rnd() * 0.999999)) * cos(6.283185 * this.rnd()); }
  private go(p: Phase) { this.phase = p; this.since = this.t; }
  private tell(n: News) { this.news.push(n); }
  mates(s: 0 | 1): [Man, Man] { return s ? [this.men[2], this.men[3]] : [this.men[0], this.men[1]]; }
  other(m: Man) { return this.men[m.id ^ 1]; }
  /** x of a place so many metres from the net on somebody's side. */
  X(side: 0 | 1, d: number) { return side ? d : -d; }
  /** Metres from the net. */
  deep(m: { x: number; side: 0 | 1 }) { return m.side ? m.x : -m.x; }
  setLevel(side: 0 | 1, l: number) { for (const m of this.mates(side)) { m.level = l; m.skill = skill(l); } }
  private outside(p: P3) { return abs(p.x) > this.half + R * 0.5 || abs(p.z) > WIDE + R * 0.5; }

  /** Begin a game, or the next one with new people. */
  start(server: 0 | 1 = this.rnd() < 0.5 ? 0 : 1) {
    this.pts = [0, 0]; this.won = null; this.server = server; this.lesson = null; this.corners = []; this.getter = null;
    for (const m of this.men) { m.goal = null; if (m.busy <= this.t) m.doing = null; }
    if (this.keeper && this.keeper !== this.serving && this.keeper.busy <= this.t) this.got = this.t;
    this.ready();
  }
  /** The ball is there now, from what went on before: whoever needs it gets it in a gentle arc, or somebody picks it up. */
  from(p: P3) {
    this.keeper = this.rolling = this.arc = null;
    if (p.y < 0.4) this.rolling = { t: this.t - 0.4, x: p.x, z: p.z, vx: 0, vz: 0 }; else this.given = { a: { ...p }, t0: this.t, t1: this.t + 1, to: this.wants };
  }
  /** Which way the ball goes: along x and z. */
  get heading(): [number, number] { const a = this.arc, g = this.given; return a ? [a.vx, a.vz] : g ? [g.to.x - g.a.x, g.to.z - g.a.z] : [0, 0]; }
  /** Three throws from the mate before the first game. */
  teach(done: () => void) {
    this.pts = [0, 0]; this.won = null; this.lesson = { step: 0, tries: 0, next: this.t + 1.2, done };
    this.go('lesson'); this.arc = this.plan = null; this.cradle = this.rolling = this.given = null; this.keeper = this.men[1];
  }

  // ------------------------------------------------------------------- the player --
  /** The button goes down. `lag` is how long that took to get here. */
  press(lag = 0) { if (this.hold) return; this.hold = true; this.downAt = this.t - lag; if (this.phase === 'ready' && this.serving.human) this.eager = true; }
  /** The button comes up. */
  let(soft: boolean, lag = 0) {
    if (!this.hold) return;
    this.hold = false;
    this.act(this.t - lag, soft);
  }
  /** Taken away from the player: a menu, a call. Counts as nothing. */
  drop() { this.hold = false; this.eager = false; }

  /** When the rings of the player meet, or null while no ball is his. */
  get due(): number | null {
    if (this.phase === 'toss' && this.serving.human && this.off === null) return this.tossAt - LEAD;
    const p = this.plan;
    if (!p || this.off !== null || !(this.phase === 'rally' || this.phase === 'lesson')) return null;
    return p.man.human ? p.at - LEAD : this.up(p);
  }
  /** Is the player at the net while they are about to hit? Then this is when he has to let go for the block. */
  private up(p: Plan): number | null { const m = this.men[0]; return m.human && p.man.side === 1 && p.kind === 'hit' && m.busy <= this.t && !m.doing && this.deep(m) < 1.35 && abs(m.z - p.ball.z) < 1.8 ? p.at + 0.07 - 0.36 : null; }

  private act(at: number, soft: boolean) {
    const due = this.due;
    if (due === null) return;
    // After a quick tap whichever is nearer counts: the press or the letting go.
    const p = this.plan, down = this.downAt - due, e = at - this.downAt < 0.25 && abs(down) < abs(at - due) ? down : at - due;
    if (e < -0.35) return; // got ready and let go again: that was not for this ball
    if (p && !p.man.human) { this.jump(this.men[0]); return; }
    this.off = clamp(e, -0.35, WINDOW); this.soft = soft; this.aim.x = this.pad.x; this.aim.z = this.pad.z;
    const d = this.men[0].doing;
    if (d?.held) { d.held = false; d.loose = this.t; } // whoever serves swings at his own time
  }

  // --------------------------------------------------------------------- serving --
  get serving(): Man { return this.mates(this.server)[this.order[this.server]]; }
  private line(m: Man) { return at3(this.X(m.side, this.half + 0.3), 0, m.half * 1.3); }
  private ready() {
    this.go('ready');
    this.plan = null; this.cradle = null; this.n = 0; this.crossings = 0; this.last = null; this.off = null; this.eager = false;
  }

  // ------------------------------------------------------- the ball comes back --
  /** Who needs the ball while it is not in play. */
  private get wants(): Man { return this.lesson ? this.men[1] : this.serving; }
  /** After a point: whoever is nearest on that side picks the ball up and throws it to the server. The next thing that happens to it, and when. */
  private back(): [number, () => void] | null {
    const T = this.t, s = this.wants, g = this.given, k = this.keeper, a = this.arc;
    if (a) return [max(T, a.down(R)), () => { const b = a.at(this.t); this.tell({ what: 'bounce', ball: b, v: 3, out: false }); this.lie(b, a.vx, a.vz); }]; // it still falls down from the net
    if (g) return [g.t1, () => { this.given = null; this.keeper = g.to; this.got = this.t; this.tell({ what: 'catch', man: g.to }); }];
    if (k) {
      if (k === s) return null;
      const d = k.doing;
      if (d?.move === 'throw') return [max(T, d.at), () => this.give(k, s)];
      return [max(T, this.got + 0.2), () => { const at = this.t - SPAN.throw.from; k.doing = this.still(k, 'throw', at, toward(k.x, k.z, s.x, s.z)); k.busy = at + 0.2; }];
    }
    const r = this.rolling;
    if (!r) { this.keeper = s; this.got = T; return null; }
    if (T - r.t > 7) { this.given = { a: { ...this.where(Q) }, t0: T, t1: T + 1.4, to: s }; this.rolling = null; return this.back(); } // nobody gets there: somebody else threw it
    const m = this.getter;
    if (m?.doing?.move === 'pick') return [max(T, m.doing.at), () => { this.rolling = null; this.getter = null; this.keeper = m; this.got = this.t; this.tell({ what: 'pick', man: m }); }];
    if (T - r.t < 0.2) return null;
    const b = this.where(Q), far = (q: Man) => hypot(q.x - b.x, q.z - b.z), stick = hypot(this.pad.x, this.pad.z) > 0.12;
    if (!m || (m.human && stick)) {
      // The player only if nobody else is about as near, and he does not want to be somewhere else.
      let best: Man | null = null, d = 1e9;
      for (const q of this.mates(b.x > 0 ? 1 : 0)) { const e = far(q) + (q.human ? (stick ? 99 : 2.5) : 0) - (q === s ? 1 : 0) + max(0, q.busy - T) * 3; if (e < d) { d = e; best = q; } }
      this.getter = best;
    }
    for (const q of this.mates(b.x > 0 ? 1 : 0)) if (q.busy <= T && !q.doing && (q === this.getter ? far(q) < 0.95 : q.human && far(q) < 0.6)) return [T, () => {
      const h = toward(q.x, q.z, b.x, b.z), at = this.t - SPAN.pick.from, [x, z] = fwd(h, TOUCH.pick[0]);
      this.getter = q; q.doing = { ...this.still(q, 'pick', at, h), x: b.x - x, z: b.z - z, ball: { ...b } }; q.busy = at + 0.3;
    }];
    return null;
  }
  /** A move on the spot. */
  private still(m: Man, move: Move, at: number, face: number): Doing { const T = TOUCH[move], [x, z] = fwd(face, T[0], T[2]); return { move, at, x: m.x, z: m.z, face, held: false, loose: null, lift: 1, ball: at3(m.x + x, T[1], m.z + z) }; }
  /** Out of both hands in an arc over the net, or over whoever stands in between. */
  private give(m: Man, to: Man) {
    const a = { ...(m.doing?.ball ?? this.where()) }, d = hypot(to.x - a.x, to.z - a.z);
    let long = 0.62 + 0.036 * d;
    if (a.x * to.x < 0) { const u = clamp(a.x / (a.x - to.x), 0.02, 0.98), low = a.y + (1.06 - a.y) * u; long = max(long, sqrt((2 * (NET + 0.45 - low)) / (G * u * (1 - u)))); }
    this.keeper = null; this.given = { a, t0: this.t, t1: this.t + min(2.2, long), to };
    this.tell({ what: 'throw', man: m });
  }
  /** It lies where it came down, or rolls a little: never so far that nobody gets there. */
  private lie(b: P3, vx: number, vz: number) {
    const X = this.half + 2.7, Z = WIDE + 2.5;
    this.rolling = { t: this.t, x: b.x, z: b.z, vx: (clamp(b.x + vx * 0.1, -X, X) - b.x) * 2.4, vz: (clamp(b.z + vz * 0.1, -Z, Z) - b.z) * 2.4 };
    this.arc = null; this.getter = null;
  }
  private toss(m: Man) {
    this.go('toss'); this.off = null; this.keeper = this.rolling = null;
    this.tossAt = this.t + 1.0;
    m.face = m.side ? PI : 0; m.vx = m.vz = 0;
    const [x, z] = fwd(m.face, GO.float(0) - GO.float(-1.05));
    m.doing = { move: 'float', at: this.tossAt, x: m.x + x, z: m.z + z, face: m.face, held: false, loose: null, lift: 1, ball: at3(0, 0, 0) }; m.doing.ball = this.held(m);
    m.busy = this.tossAt + SPAN.float.to;
  }
  private serve(m: Man, q: number, e: number | null) {
    const s = m.side ? -1 : 1, L = this.half, ball = this.held(m), to = (1 - m.side) as 0 | 1;
    this.go('rally'); this.crossings = 0;
    const deep = clamp(5.9 + (m.human ? 1.5 * this.aim.x : this.gauss() * 0.8) + (1 - q) * this.gauss() * 1.2, 1.8, L - 0.3), wide = clamp((m.human ? 2.9 * this.aim.z : (this.rnd() * 2 - 1) * 3) + (1 - q) * this.gauss() * 0.8, -3.7, 3.7);
    const bad = m.human ? q <= 0 || this.rnd() < 0.1 * (1 - q) : this.rnd() < 0.1 - 0.04 * m.level;
    let arc: Arc;
    if (bad && this.rnd() < 0.5) arc = drive(this.t, ball, at3(s * 0.15, NET - 0.3 - 0.5 * this.rnd(), wide * 0.5), 0.55);
    else arc = clearNet(this.t, ball, bad ? at3(s * (L + 0.5 + 1.3 * this.rnd()), R, wide) : at3(s * deep, R, wide), m.human ? 1.35 - 0.3 * q : 1.35 - 0.2 * m.level * this.rnd());
    this.then = bad ? 'fault' : 'ace';
    this.tell({ what: 'touch', kind: 'serve', man: m, q, e, ball: { ...ball }, soft: false, dive: false, hard: 0 });
    this.fly(arc, to, 0, m, 0.2 + 0.25 * q);
  }
  /** Where the ball meets the hand of a server. */
  private held(m: Man): P3 { const d = m.doing!, [x, z] = fwd(d.face, TOUCH.float[0], TOUCH.float[2]); return at3(d.x + x, TOUCH.float[1], d.z + z); }

  // --------------------------------------------------------------------- flights --
  /** The ball leaves somebody. `side` is where it goes, `n` how many touches that side has had. */
  private fly(arc: Arc, side: 0 | 1, n: number, by: Man, power = 0) {
    this.arc = arc; this.side = side; this.n = n; this.last = by; this.power = power; this.cradle = this.keeper = this.rolling = this.given = null;
    if (!n) this.crossings++;
    this.off = null; this.jumped = false;
    this.plan = this.lesson ? this.feed(arc, by) : !n ? this.receive(arc, side) : n === 1 ? this.second(arc) : this.third(arc);
    const p = this.plan;
    if (!p) return;
    // Whoever covers the court alone behind a block reads the hitter: he starts sooner, the better he is.
    const m = p.man, reads = !n && !m.human && this.deep(this.other(m)) < 1.6 ? 1 - 0.55 * clamp(m.level) : 1;
    m.wakes = this.t + (m.human ? 0 : m.skill.react * (0.8 + 0.4 * this.rnd()) * (n ? 0.4 : reads));
    if (!p.man.human) { if (p.man.busy <= this.t) p.man.doing = this.doing(p); if (p.man.side === 0 && !n) this.tell({ what: 'mine', man: p.man }); }
  }
  /** The move for a plan. */
  private doing(p: Plan, held = false): Doing { return { move: p.move, at: p.at, x: p.x, z: p.z, face: p.face, held, loose: null, lift: clamp((p.ball.y - 2.02) / 0.42, 0.1, 1), ball: p.ball }; }

  /** Where the body stands so that this move meets the ball, looking this way. */
  private stand(ball: P3, move: Move, face: number): { x: number; z: number; face: number } { const T = TOUCH[move], [x, z] = fwd(face, T[0], T[2]); return { x: ball.x - x, z: ball.z - z, face }; }
  /** Seconds a man needs to have the ball in reach at a place, without counting how fast he sees it. */
  private takes(m: Man, x: number, z: number, reach = REACH) { return max(0, hypot(x - m.x, z - m.z) - reach) / (m.human ? this.run : m.skill.run) + 0.06; }

  /** Over the net: whoever gets there with less trouble takes it, as high as he can. */
  private receive(a: Arc, side: 0 | 1): Plan | null {
    const end = a.at(a.down(R)), out = this.outside(end) || (side ? end.x < 0 : end.x > 0), miss = max(0, abs(end.x) - this.half, abs(end.z) - WIDE);
    const plans = this.mates(side).filter((m) => m.busy < a.down(LOW)).map((m) => this.best(a, m, out)).sort((p, q) => p.rush - q.rush);
    if (!plans.length) return null;
    // A ball between two people belongs to the half it is in, as long as he gets there.
    let p = plans[0];
    if (plans[1] && plans[1].rush < 0.95 && plans[1].man.half * end.z > 0.6 && p.man.half * end.z < 0 && plans[1].rush - p.rush < 0.35) p = plans[1];
    if (out && !p.man.human && miss > 0.25 + 0.5 * this.rnd() * (1.1 - p.man.level)) return null; // let it go
    return p;
  }
  /** The best moment for one man to take a ball that comes over. `rush` 1 means that he only just gets there. */
  private best(a: Arc, m: Man, out: boolean): Plan & { rush: number } {
    // A hard ball leaves no time to lean far out: whoever is not the player reaches less for it.
    const react = m.human ? 0.25 : m.skill.react * (this.deep(this.other(m)) < 1.6 ? 1 - 0.55 * clamp(m.level) : 1), arm = m.human ? REACH : REACH - 0.42 * this.power, face = (x: number, z: number) => toward(x, z, this.X(m.side, 1.4), z * 0.3);
    let plan: (Plan & { rush: number }) | null = null, cost = 1e9;
    for (let k = 0; k <= 5; k++) {
      const y = LOW - (k * (LOW - 0.5)) / 5, t = a.down(y);
      if (!Number.isFinite(t)) continue;
      const b = a.at(t);
      if (m.side ? b.x < 0.3 : b.x > -0.3) continue;
      const S = this.stand(b, 'bump', face(b.x, b.z)), rush = (this.takes(m, S.x, S.z, arm) + react) / max(0.05, t - this.t), dive = rush > 1.02, c = rush + k * 0.05;
      if (c < cost) { cost = c; plan = { man: m, kind: 'pass', move: 'bump', at: t, ball: b, ...S, out, hard: 0, aim: null, rush }; if (dive) this.stretch(plan, react); }
    }
    plan ??= { man: m, kind: 'pass', move: 'bump', at: a.down(0.5), ball: a.at(a.down(0.5)), x: m.x, z: m.z, face: m.face, out, hard: 1, aim: null, rush: 9 };
    plan.hard = clamp(0.55 * min(1.3, plan.rush) + 0.75 * this.power - 0.25);
    return plan;
  }
  /** Too far for the feet: a dive, if that is enough. */
  private stretch(p: Plan & { rush?: number }, react: number) {
    const m = p.man, h = toward(m.x, m.z, p.ball.x, p.ball.z), S = this.stand(p.ball, 'dig', h), r = (this.takes(m, S.x, S.z, m.human ? DIVE - TOUCH.dig[0] : 0.55) + react) / max(0.05, p.at - this.t);
    Object.assign(p, S, { move: 'dig' }); p.rush = r;
  }

  /** The mate of whoever passed sets it, with the fingers if there is time to get under it. */
  private second(a: Arc): Plan {
    const m = this.other(this.last!), hitter = this.last!, spot = this.spot(hitter), t = a.down(FINGERS);
    if (Number.isFinite(t)) { const b = a.at(t), S = this.stand(b, 'set', toward(b.x, b.z, spot.x, spot.z)); if (this.takes(m, S.x, S.z, 0.5) + (m.human ? 0.2 : 0.12) < t - this.t) return { man: m, kind: 'set', move: 'set', at: t, ball: b, ...S, out: false, hard: 0.3 * (1 - this.passQ), aim: null }; }
    return this.dig(m, a, spot, 'set');
  }
  /** From below: later, and from farther away. */
  private dig(m: Man, a: Arc, spot: P3, kind: Kind): Plan {
    const t = min(a.down(LOW), a.over - 0.12), b = a.at(t), move: Move = b.y > 1.5 ? 'set' : 'bump', S = this.stand(b, move, toward(b.x, b.z, spot.x, spot.z)), p: Plan = { man: m, kind, move, at: t, /* about to cross the net while it is still high: with the fingers */ ball: b, ...S, out: false, hard: 0.25, aim: null };
    if (move === 'bump' && this.takes(m, S.x, S.z) + 0.15 > t - this.t) this.stretch(p, 0.15);
    return p;
  }
  /** Where somebody wants the ball for a hit: on his side of the setter, so that nobody runs into the other. */
  private spot(m: Man): P3 { const s = this.other(m), z = clamp(m.z * 0.6 + m.half * 0.95, -2.9, 2.9), d = z - s.z; return at3(this.X(m.side, 0.9), HIGH[1], abs(d) < 1.3 ? clamp(s.z + (d || m.half) / abs(d || 1) * 1.3, -3, 3) : z); }

  /** The third touch: a jump if there is time for one, else over from below. */
  private third(a: Arc): Plan {
    const m = this.other(this.last!), near = this.deep({ x: a.at(a.down(HIGH[0])).x, side: m.side });
    if (a.top > HIGH[0] + 0.15 && near < 3.4 && m.busy <= this.t) {
      const h = m.human ? this.reachUp(a) : HIGH[1] - 0.16 * (1 - clamp(m.level * 1.6 + 0.2)), t = a.down(h), b = a.at(t), aim = m.human ? null : this.choose(m, b), S = this.stand(b, 'spike', clamp(aim ? wrap(toward(b.x, b.z, aim.x, aim.z) - (m.side ? PI : 0)) : 0, -0.55, 0.55) + (m.side ? PI : 0));
      const start = fwd(S.face, GO.spike(-0.75));
      if (m.human || (hypot(S.x + start[0] - m.x, S.z + start[1] - m.z) - 0.4) / m.skill.run < t - 0.75 - this.t) return { man: m, kind: 'hit', move: 'spike', at: t, ball: b, ...S, out: false, hard: 0.35 * (1 - this.setQ), aim };
    }
    const p = this.dig(m, a, at3(this.X((1 - m.side) as 0 | 1, 5), 0, 0), 'free');
    return p;
  }
  /** How high the player will jump: the longer the button has been held, the higher. */
  private reachUp(a: Arc) { const t = a.down(HIGH[1]), held = t - max(this.hold ? this.downAt : this.t, a.t - 0.1); return HIGH[0] + (HIGH[1] - HIGH[0]) * clamp((held - HOLD[0]) / (HOLD[1] - HOLD[0])); }

  /** Where a computer player hits to: into the open, if he looks. */
  private choose(m: Man, b: P3): P3 {
    const side = (1 - m.side) as 0 | 1, foes = this.mates(side), L = this.half;
    let best = at3(this.X(side, 4.5 + this.rnd() * 1.6), R, (this.rnd() * 2 - 1) * 2.6), score = -1;
    if (this.rnd() < m.skill.aim) for (const [d, z] of [[L - 1.1, 3.2], [L - 1.1, -3.2], [2.9, 3.1], [2.9, -3.1]] as const) {
      let free = 9;
      for (const q of foes) free = min(free, this.deep(q) < 1.4 ? (sign(z - b.z) === sign(b.z) || d < 4 ? 1 : 3) : hypot(this.deep(q) - d, q.z - z));
      const c = free + this.rnd() * 1.4;
      if (c > score) { score = c; best = at3(this.X(side, d), R, z); }
    }
    return best;
  }

  // --------------------------------------------------------------------- touches --
  /** The moment of a plan has come. */
  private resolve(p: Plan) {
    const m = p.man;
    if (m.human) {
      const e = this.off ?? (this.hold ? WINDOW * 0.93 : null); // still held: the ball hits stiff arms
      if (this.off === null) Object.assign(this.aim, this.pad);
      if (e === null) { this.plan = null; return; }
      const d = hypot(p.x - m.x, p.z - m.z), arm = p.kind === 'hit' ? clamp(1 - (d - 0.5) / 0.6) : p.move === 'dig' ? 0.6 * clamp((0.98 - d) / 0.25) : d < 0.45 ? 1 : d < REACH ? 0.85 : 0; // as far as the hands of the figure get
      if (!arm) { this.plan = null; return; }
      this.touch(p, quality(e, p.hard) * arm, e, this.soft);
      return;
    }
    const d = hypot(p.x - m.x, p.z - m.z), s = m.skill, tired = max(0, this.crossings - TIRED) * 0.03;
    if (d > (p.kind === 'hit' ? 0.9 : p.move === 'dig' ? 0.6 : REACH) || this.t < m.wakes) { this.plan = null; return; }
    const well = this.rnd();
    let q: number;
    if (p.kind === 'pass') q = well < s.dig * (1 - 0.42 * p.hard) * (p.move === 'dig' ? 0.8 : 1) + 0.12 - tired ? 0.35 + 0.65 * this.rnd() : 0;
    else if (p.kind === 'set') q = well < s.set * (0.75 + 0.25 * this.passQ) * (p.move === 'bump' ? 0.85 : 1) - tired ? 0.45 + 0.55 * this.rnd() : 0.2;
    else if (p.kind === 'free') q = well < 0.9 - tired ? 0.6 + 0.4 * this.rnd() : 0;
    else q = well < s.hit + 0.1 * this.setQ + 0.02 - tired ? 0.5 + 0.5 * this.rnd() : 0;
    this.touch(p, q, null, p.kind === 'hit' && this.rnd() < 0.06 + 0.22 * m.level);
  }

  private touch(p: Plan, q: number, e: number | null, soft: boolean) {
    const m = p.man, b = p.ball;
    if (m.doing) { m.doing.x = m.x; m.doing.z = m.z; m.doing.held = false; if (m.human) m.doing.loose ??= this.t; }
    if (p.move === 'dig') { m.busy = this.t + UP; this.tell({ what: 'dive', man: m }); } else if (p.kind === 'hit') m.busy = this.t + 0.45;
    this.tell({ what: 'touch', kind: p.kind, man: m, q, e, ball: { ...b }, soft, dive: p.move === 'dig', hard: p.hard });
    if (this.lesson) { this.taught(p, q); return; }
    if (p.kind === 'pass') this.pass(m, b, q, soft); else if (p.kind === 'set') this.set(m, p, q, soft); else if (p.kind === 'free') this.over(m, b, q, soft); else this.hit(m, b, q, soft);
  }
  /** High to the net for the mate. */
  private pass(m: Man, b: P3, q: number, soft: boolean) {
    this.passQ = q;
    if (q < 0.12) { this.shank(m, b, 1); return; }
    const r = (0.3 + 1.6 * (1 - q)) * sqrt(this.rnd()), a = this.rnd() * 2 * PI, mate = this.other(m);
    this.fly(lob(this.t, b, at3(this.X(m.side, clamp(1.3 + r * cos(a), 0.45, 7)), FINGERS, clamp(mate.z * 0.35 + (m.human ? 0.9 * this.aim.z : 0) + r * sin(a), -4.8, 4.8)), (soft ? 5.6 : 4.3) + 0.3 * (1 - q)), m.side, 1, m);
  }
  /** Up along the net for the hitter. In the fingers it rests for a tenth of a second. */
  private set(m: Man, p: Plan, q: number, soft: boolean) {
    this.setQ = q;
    const b = p.ball, spot = this.spot(this.other(m)), r = 0.12 + 0.95 * (1 - q), to = at3(this.X(m.side, clamp(0.9 + abs(this.gauss()) * r, 0.55, 5)), HIGH[1], clamp(spot.z + (m.human ? 1.7 * this.aim.z : 0) + this.gauss() * r, -3.7, 3.7)), top = (soft ? 4.9 : 4) + 0.4 * (1 - q) * this.rnd();
    if (p.move === 'bump') { this.fly(lob(this.t, b, to, top + 0.4), m.side, 2, m); return; }
    const [x, z] = fwd(p.face, TOUCH.set[0] - 0.05), up = at3(p.x + x, TOUCH.set[1] + 0.12, p.z + z);
    this.arc = null; this.plan = null; this.last = m;
    this.cradle = { a: { ...b }, b: up, t0: this.t, t1: this.t + 0.1, go: () => this.fly(lob(this.t, up, to, top), m.side, 2, m) };
  }
  /** Over the net from below, high and deep. */
  private over(m: Man, b: P3, q: number, soft: boolean) {
    const side = (1 - m.side) as 0 | 1, bad = q < 0.12 || this.rnd() < 0.04 + 0.1 * (1 - q), aim = m.human ? this.aim : { x: 0.3 * this.rnd(), z: this.rnd() * 2 - 1 };
    this.then = 'kill';
    if (bad && this.rnd() < 0.6) { this.then = 'net'; this.fly(drive(this.t, b, at3(this.X(side, 0.1), 1.6, b.z * 0.6), 0.55), side, 0, m); return; }
    const to = at3(this.X(side, clamp(5.6 + 1.5 * aim.x + this.gauss() * 0.4 * (1.5 - q) + (bad ? 3 : 0), 2.5, this.half + 2)), R, clamp(2.7 * aim.z + this.gauss() * 0.5 * (1.5 - q), -4.6, 4.6));
    if (bad || this.outside(to)) this.then = 'out';
    this.fly(rise(this.t, b, to, soft ? 5.6 : 4.4, 0.4), side, 0, m, 0.05);
  }

  /** From above: hard, or softly over the front man. */
  private hit(m: Man, b: P3, q: number, soft: boolean) {
    const side = (1 - m.side) as 0 | 1, L = this.half, human = m.human;
    let to: P3, v: number;
    if (human) {
      const { x, z } = this.aim, len = hypot(x, z), r = 0.2 + 0.55 * (1 - q);
      // No stick: deep down the middle. Sideways: the corner. Back: short. Forward: as deep as it goes.
      const d = len < 0.25 ? 5.6 : x < -0.4 ? 3 : x > 0.4 ? L - 0.9 : L - 1.5, w = abs(z) < 0.3 ? b.z * 0.4 : sign(z) * 3.25;
      to = at3(this.X(side, d + this.gauss() * r), R, w + this.gauss() * r);
      v = 13 + 6 * q * (0.5 + 0.5 * clamp((b.y - HIGH[0]) / (HIGH[1] - HIGH[0])));
      this.corners.push(`${d > 4.5 ? 'deep' : 'short'} ${w > 0 ? 'right' : 'left'}`); if (this.corners.length > 3) this.corners.shift();
    } else { const c = this.plan?.aim ?? this.choose(m, b); to = at3(c.x + this.gauss() * 0.3, R, c.z + this.gauss() * 0.3); v = 11 + 7 * (0.5 + 0.5 * this.rnd()) * m.level + 2; }
    const bad = q <= 0 || (human && this.rnd() < 0.05 + 0.16 * (1 - q));
    this.then = bad ? 'out' : soft ? 'tip' : 'kill';
    if (bad && this.rnd() < 0.45) { this.then = 'net'; this.fly(drive(this.t, b, at3(this.X(side, 0.1), NET - 0.3 - 0.6 * this.rnd(), b.z + (to.z - b.z) * 0.15), 0.12), side, 0, m); return; }
    if (bad) { if (this.rnd() < 0.55) to.x = this.X(side, L + 0.6 + 1.8 * this.rnd()); else to.z = sign(to.z || 1) * (WIDE + 0.5 + 1.3 * this.rnd()); }
    const arc = soft && !bad ? rise(this.t, b, at3(this.X(side, clamp(this.deep({ x: to.x, side }) > 5 ? 3.4 : 2.4, 1.6, 4.5) + this.gauss() * 0.3), R, clamp(to.z, -3.7, 3.7)), b.y + 0.35, 0.5) : smash(this.t, b, to, v);
    if (!this.blocked(arc, m, side, q)) this.fly(arc, side, 0, m, soft ? 0.05 : clamp((v - 8) / 11) * (b.y > 2.3 ? 1 : 0.6));
  }

  /** Where the ball of the player would land if he let go now, for the sign in the sand. Null while there is nothing to aim. */
  aimed(o: P3): P3 | null {
    const { x, z } = this.pad, p = this.plan, L = this.half, len = hypot(x, z);
    o.y = 0;
    if (this.phase === 'toss' && this.serving.human && this.off === null) { o.x = clamp(5.9 + 1.5 * x, 1.8, L - 0.3); o.z = 2.9 * z; return o; }
    if (!p?.man.human || !this.hold || this.off !== null) return null;
    if (p.kind === 'hit') { o.x = this.lesson ? L - 2 + 0.8 * x : len < 0.25 ? 5.6 : x < -0.4 ? 3 : x > 0.4 ? L - 0.9 : L - 1.5; o.z = this.lesson ? clamp(p.ball.z * 0.5 + 2.6 * z, -3.6, 3.6) : abs(z) < 0.3 ? p.ball.z * 0.4 : sign(z) * 3.25; return o; }
    if (p.kind === 'free') { o.x = clamp(5.6 + 1.5 * x, 2.5, L); o.z = clamp(2.7 * z, -3.8, 3.8); return o; }
    return null;
  }

  /** Somebody at the net with the hands up. */
  private blocked(arc: Arc, by: Man, side: 0 | 1, q: number): boolean {
    const t = arc.over, at = arc.at(t);
    if (at.y > 2.62) return false;
    for (const m of this.mates(side)) {
      const d = m.doing;
      if (d?.move !== 'block' || abs(at.z - m.z) > (m.human ? 0.55 : 0.5) || abs(t - d.at) > (m.human ? 0.12 : 0.17)) continue;
      if (!m.human && this.rnd() > 0.35 + 0.35 * m.level - (by.human ? 0.3 * clamp(2 * q - 1) : 0)) continue; // a hit at the very top goes past the hands more often
      // It takes a moment from the one hand to the other.
      const stuffed = m.human || this.rnd() < 0.65, a = arc.at(this.t);
      this.arc = null; this.plan = null; this.last = by;
      this.cradle = { a, b: at, t0: this.t, t1: t, go: () => {
        this.tell({ what: 'block', man: m, ball: at, stuffed });
        this.then = 'block';
        if (stuffed) this.fly(drive(t, at, at3(this.X(by.side, 0.7 + 1.5 * this.rnd()), R, clamp(at.z + this.gauss() * 0.5, -3.7, 3.7)), 0.42), by.side, 0, m, 1);
        else this.fly(lob(t, at, at3(this.X(side, 3 + 2 * this.rnd()), LOW, clamp(at.z + this.gauss() * 1.2, -4, 4)), 3.4), side, 0, m, 0.1);
      } };
      return true;
    }
    return false;
  }

  /** Off the arms and away. */
  private shank(m: Man, b: P3, n: number) { const a = this.rnd() * PI, back = m.side ? 1 : -1, d = 3 + 3 * this.rnd(); this.then = 'shank'; this.fly(lob(this.t, b, at3(b.x + back * sin(a) * d, R, b.z + cos(a) * d), b.y + 1 + this.rnd()), m.side, n, m); }

  // ----------------------------------------------------------------- at the net --
  private jump(m: Man) {
    if (m.busy > this.t || m.doing) return;
    m.doing = { move: 'block', at: this.t + 0.36, x: m.x, z: m.z, face: m.side ? PI : 0, held: false, loose: this.t, lift: 1, ball: at3(0, NET + 0.18, m.z) };
    m.busy = this.t + 0.75;
    this.tell({ what: 'jump', man: m });
  }
  /** Computer players at the net go up with the hitter. */
  private rise() {
    const p = this.plan!;
    this.jumped = true;
    for (const m of this.mates((1 - p.man.side) as 0 | 1)) if (!m.human && !m.doing && m.busy <= this.t && this.deep(m) < 1.2 && abs(m.z - p.ball.z) < 0.9) { this.jump(m); m.doing!.at = p.at + 0.07 + 0.1 * (this.rnd() - 0.5) * (1.3 - m.level); }
  }
  /** Two hits in a row to one corner, and there is somebody. */
  get waited(): string | null { const c = this.corners, n = c.length; return n > 1 && c[n - 1] === c[n - 2] ? c[n - 1] : null; }

  // ----------------------------------------------------------------- moving on --
  /** Move on. Whatever happens in between happens at its own time. */
  step(dt: number) {
    const end = this.t + dt;
    for (let guard = 0; guard < 100; guard++) {
      const [t, run] = this.next();
      if (t > end) break;
      this.advance(t);
      run();
    }
    this.advance(end);
  }
  /** The next thing that happens, and when. */
  private next(): [number, () => void] {
    const T = this.t, never: [number, () => void] = [Infinity, () => {}];
    if (this.lesson) return this.lessonNext() ?? never;
    switch (this.phase) {
      case 'ready': {
        const b = this.back(); if (b) return b;
        const m = this.serving, l = this.line(m), there = this.keeper === m && hypot(m.x - l.x, m.z - l.z) < 0.3 && this.men.every((q) => q.busy <= T);
        if (there && m.human) return this.eager ? [max(T, this.got + 0.25), () => { this.eager = false; this.toss(m); }] : never;
        if (there) return [max(T, this.got + 0.35, this.since + 0.4), () => this.toss(m)];
        return T - this.since > 14 && !m.human ? [T, () => { m.x = l.x; m.z = l.z; }] : never; // the player may take all the time he wants
      }
      case 'toss': {
        const m = this.serving, wait = m.human && this.off === null && this.hold ? 0.04 : 0;
        return [this.tossAt + wait, () => {
          if (!m.human) { this.serve(m, 0.45 + 0.55 * this.rnd() * (0.6 + 0.4 * m.level), null); return; }
          const e = this.off ?? (this.hold ? WINDOW * 0.93 : null);
          if (this.off === null) Object.assign(this.aim, this.pad);
          if (e === null) { this.go('ready'); this.given = { a: this.held(m), t0: this.t, t1: this.t + 0.36, to: m }; m.busy = this.t + 0.3; m.doing = null; return; } // nobody hit it: he catches it again
          this.serve(m, quality(e), e);
        }];
      }
      case 'point': {
        const b = this.won === null || this.arc ? this.back() : null, end = this.since + (this.won === null ? 1.4 : 1.7);
        return b && b[0] < end ? b : [end, () => { if (this.won === null) this.ready(); else this.go('over'); }];
      }
      case 'over': return this.arc ? this.back() ?? never : never;
      case 'rally': break;
      default: return never;
    }
    if (this.cradle) { const c = this.cradle; return [c.t1, () => { this.cradle = null; c.go(); }]; }
    const a = this.arc, p = this.plan;
    if (!a) return never;
    let out = never;
    const add = (t: number, run: () => void) => { if (t < out[0]) out = [t, run]; };
    if (p) {
      const wait = p.man.human && this.off === null && this.hold ? 0.04 : p.man.human && this.off !== null && this.off > LEAD ? T : 0;
      add(max(p.at + (wait === T ? 0 : wait), wait === T ? T : 0), () => this.resolve(p));
      if (p.kind === 'hit' && !this.jumped) add(p.at + 0.07 - 0.36, () => this.rise());
    }
    const o = a.over;
    if (o < Infinity) { const h = a.at(o, Q); if (h.y < NET + R * 0.6 && abs(h.z) < WIDE + 0.7) add(max(T, o - R / abs(a.vx)), () => this.caught()); }
    add(a.down(R), () => this.bounce());
    return out;
  }
  /** Everybody runs until a moment. */
  private advance(end: number) {
    while (this.t < end - 1e-9) {
      const d = min(1 / 60, end - this.t);
      for (const m of this.men) this.lead(m, d);
      this.t += d;
      for (const s of [0, 1] as const) { const [a, b] = this.mates(s), dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz); if (l < 0.55 && l > 1e-4 && a.busy <= this.t && b.busy <= this.t) { const k = ((0.55 - l) / l) * 0.5; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; } }
    }
    this.t = end;
  }

  // ------------------------------------------------------------------- running --
  private to(m: Man, x: number, z: number, v: number, d: number, k = 11) {
    const dx = x - m.x, dz = z - m.z, l = hypot(dx, dz), w = min(v, l * 9), e = 1 - exp(-k * d);
    m.vx += ((l ? (dx / l) * w : 0) - m.vx) * e; m.vz += ((l ? (dz / l) * w : 0) - m.vz) * e;
    m.x += m.vx * d; m.z += m.vz * d;
  }
  private stop(m: Man, d: number, k = 10) { const e = exp(-k * d); m.vx *= e; m.vz *= e; m.x += m.vx * d; m.z += m.vz * d; }
  /** One man for one moment. */
  private lead(m: Man, d: number) {
    const T = this.t, g = m.doing, x0 = m.x, z0 = m.z;
    if (g) {
      const S = SPAN[g.move], t = T - g.at;
      if (g.move === 'pick' && t > 0 && this.wants !== m) { const s = this.wants; g.face += clamp(wrap(toward(m.x, m.z, s.x, s.z) - g.face) * 9, -7, 7) * d; } // comes up and turns to whoever serves
      if (t > S.to) m.doing = null;
      else if (t > S.from && !(g.held && t > S.wait)) { // the body goes along with its move
        const [x, z] = fwd(g.face, GO[g.move](t)), v = m.human ? this.run : m.skill.run;
        if (t < 0 && T < m.wakes) this.stop(m, d); // has not seen it yet
        else this.to(m, g.x + x, g.z + z, t < 0 ? v * (g.move === 'dig' ? 1.3 : 1.05) : 7, d, t < 0 && g.move !== 'spike' ? 13 : 30);
        m.x = m.side ? max(0.38, m.x) : min(-0.38, m.x);
        m.face += wrap(g.face - m.face) * (1 - exp(-16 * d)); return;
      } else if (t > S.from) { this.stop(m, d); m.face = g.face; return; }
    }
    if (m.busy > T) { this.stop(m, d); return; }
    if (m.human) this.steer(m, d); else this.play(m, d);
    this.clampIn(m, x0, z0);
  }
  /** Nobody goes under the net, or farther out than this; who comes from farther out walks in. */
  private clampIn(m: Man, x: number, z: number) { const n = 0.4, out = (edge: number, v: number) => (abs(v) > edge + 0.2 ? abs(v) : edge), L = out(this.half + 2.4, x), W = out(WIDE + 2.2, z); m.x = m.side ? clamp(m.x, n, L) : clamp(m.x, -L, -n); m.z = clamp(m.z, -W, W); }
  /** To the ball in the sand, so that it lies before the feet. */
  private fetch(m: Man, d: number) { const b = this.where(P), l = hypot(b.x - m.x, b.z - m.z) || 1, k = 0.42 / l; this.to(m, b.x - (b.x - m.x) * k, b.z - (b.z - m.z) * k, 4.2, d); this.turn(m, null, d); }
  /** Where the body of a plan has to be now: on the way into its move. */
  private along(p: Plan): [number, number] { const [x, z] = fwd(p.face, GO[p.move](clamp(this.t - p.at, SPAN[p.move].from, 0))); return [p.x + x, p.z + z]; }

  /** A computer player. */
  private play(m: Man, d: number) {
    const p = this.plan, T = this.t, v = m.skill.run;
    if (p?.man === m && !m.doing && p.at - T > 0.1) m.doing = this.doing(p); // he was still down or in the air when this ball became his
    if (p?.man === m && (this.phase === 'rally' || this.phase === 'lesson')) { if (T < m.wakes) this.stop(m, d); else { const [x, z] = this.along(p); this.to(m, x, z, v, d); } this.turn(m, p, d); return; }
    if (m.goal) { this.to(m, m.goal.x, m.goal.z, m.goal.v, d); this.turn(m, null, d); return; }
    if (m === this.getter && this.rolling) { this.fetch(m, d); return; }
    if (this.phase === 'over' || (this.phase === 'point' && T - this.since < 0.8)) { this.stop(m, d); return; }
    const [x, z, w] = this.place(m); this.to(m, x, z, min(w, v), d); this.turn(m, null, d);
  }
  /** Where somebody belongs who does not play the ball now, and how fast he goes there. */
  place(m: Man): [number, number, number] {
    const s = m.side, X = (dd: number) => this.X(s, dd), rally = this.phase === 'rally', p = this.plan;
    if ((this.phase === 'ready' || this.phase === 'point') && this.serving === m) { const l = this.line(m); return [l.x, l.z, hypot(l.x - m.x, l.z - m.z) > 3 ? 2.7 : 1.7]; }
    if (rally && this.side === s) { // our ball, and it is the other one's
      const h = this.spot(m);
      if (this.n === 0) return [X(1.6), p ? p.ball.z * 0.3 : m.z * 0.4, 9]; // I will set
      if (this.n === 1) return [X(2.7), h.z, 9]; // I will hit
      return [X(3), m.z * 0.6, 3]; // behind the hitter
    }
    if (rally && this.side !== s && this.n) { // they build something up
      const mate = this.other(m), who = this.n === 1 ? this.last! : this.other(this.last!), z0 = p?.kind === 'hit' ? p.ball.z : this.spot(who).z, up = s && m.id & 1 && m.level > 0.35;
      if (up) return [X(0.55), clamp(z0 * 0.97, -3.4, 3.4), 9]; // one of the better pairs goes to the net
      const alone = this.deep(mate) < 1.6 || (s && mate.level > 0.35), w = s ? this.waited : null;
      if (w && (alone || (w.endsWith('right') ? 1 : -1) * m.half > 0)) return [X(w.startsWith('deep') ? 6.6 : 3.4), w.endsWith('right') ? 2.8 : -2.8, 9]; // seen this before
      return alone ? [X(5.6), -z0 * 0.35, 9] : [X(5.3), m.half * 2.05, 9];
    }
    return [X(rally ? 5.2 : 5.3), m.half * 2.05, rally ? 3.4 : 1.7];
  }
  private turn(m: Man, p: Plan | null, d: number) {
    const v = hypot(m.vx, m.vz), run = v > 1.8 && p?.kind !== 'hit', ahead = m.side ? PI : 0, g = this.given, k = this.keeper === m, b = this.where(P), at = toward(m.x, m.z, b.x, b.z);
    // Who gets a ball thrown looks at it; who has one looks at whoever gets it, or over the net.
    const want = g?.to === m && g.t1 - this.t < 1 ? at : p && !run ? p.face : run ? toward(0, 0, m.vx, m.vz) : k ? (m !== this.wants ? toward(m.x, m.z, this.wants.x, this.wants.z) : this.lesson ? toward(m.x, m.z, this.men[0].x, this.men[0].z) : ahead) : m === this.getter ? at : clamp2(at - ahead) * 0.6 + ahead;
    m.face += clamp(wrap(want - m.face) * 10, -11, 11) * d; // half a turn takes a third of a second
  }

  /** The player: the stick runs. With the button held the last step to the ball comes by itself, and the run-up to a hit. */
  private steer(m: Man, d: number) {
    const T = this.t, p = this.plan?.man === m ? this.plan : null, stick = hypot(this.pad.x, this.pad.z), v = this.run;
    if (p?.kind === 'hit') {
      const a = this.arc!;
      if (this.hold) { const h = this.reachUp(a), t = a.down(h); if (abs(t - p.at) > 1e-4 && T < p.at - 0.52) { p.at = t; a.at(t, p.ball); Object.assign(p, this.stand(p.ball, 'spike', p.face)); if (m.doing) Object.assign(m.doing, this.doing(p, m.doing.held)); } }
      else if (p.at - T < HOLD[0] && this.off === null) { this.plan = this.dig(m, a, at3(5, 0, 0), 'free'); return; } // too late to jump
    }
    // Too far for the feet after all: with the button held he throws himself at it.
    if (p && p.kind !== 'hit' && p.move === 'bump' && !m.doing && (this.hold || this.off !== null) && p.at - T < 0.44 && hypot(p.x - m.x, p.z - m.z) - 0.75 * v * (p.at - T) > REACH * 0.7) this.stretch(p, 0);
    if (p && (this.hold || this.off !== null)) {
      const S = SPAN[p.move];
      if (!m.doing && T >= p.at + S.from && (p.kind === 'hit' || p.move === 'dig' || hypot(p.x - m.x, p.z - m.z) < REACH)) { m.doing = this.doing(p, this.hold); if (!this.hold) m.doing.loose = T; }
      const [x, z] = this.along(p), dist = hypot(x - m.x, z - m.z), left = p.at - T + S.plant[0] * (p.kind === 'hit' ? 0 : 1);
      if (p.kind === 'hit' || dist < 1 || p.move === 'dig') { this.to(m, x, z, clamp(dist / max(0.05, left), 1.4, v), d); this.turn(m, p, d); return; }
    }
    // Wants to serve: he goes to the line by himself, and the stick already aims.
    if (this.eager && this.phase === 'ready' && this.keeper === m) { const l = this.line(m); this.to(m, l.x, l.z, 3.2, d); this.turn(m, null, d); return; }
    if (stick > 0.12) { // running; far enough the last step still comes by itself
      const l = max(1, stick), e = 1 - exp(-13 * d);
      m.vx += ((this.pad.x / l) * v - m.vx) * e; m.vz += ((this.pad.z / l) * v - m.vz) * e; m.x += m.vx * d; m.z += m.vz * d;
      this.turn(m, p, d); return;
    }
    if (p) { this.stop(m, d); this.turn(m, p, d); return; }
    if (m === this.getter && this.rolling) { this.fetch(m, d); return; }
    if (this.phase === 'over' || (this.phase === 'point' && T - this.since < 0.8)) { this.stop(m, d); this.turn(m, null, d); return; }
    // Hands off the stick: walk to where one is needed next.
    const [x, z, w] = this.place(m); this.to(m, x, z, min(w, this.phase === 'rally' ? 2.8 : 2.4), d); this.turn(m, null, d);
  }

  // ----------------------------------------------------------------- the end of a point --
  private caught() {
    const a = this.arc!, t = this.t, b = a.at(t), v = a.speed, by = this.last!;
    this.tell({ what: 'net', ball: b, v });
    this.arc = new Arc(t, b.x, b.y, b.z, -a.vx * 0.04, min(0, a.vy) * 0.25, a.vz * 0.1); this.cradle = null;
    this.award((1 - by.side) as 0 | 1, this.then === 'fault' || (by.doing?.move === 'float') ? 'fault' : 'net', by);
  }
  private bounce() {
    const a = this.arc!, b = a.at(this.t), out = this.outside(b), by = this.last!, far = (b.x > 0 ? 1 : 0) !== by.side;
    this.tell({ what: 'bounce', ball: b, v: hypot(a.vx, a.vy - G * (this.t - a.t), a.vz), out });
    this.lie(b, a.vx, a.vz);
    if (far && !out) this.award(by.side, this.then === 'fault' || this.then === 'out' || this.then === 'net' ? 'kill' : this.then, by);
    else this.award((1 - by.side) as 0 | 1, this.n && this.then !== 'shank' && !(this.then === 'fault') ? 'missed' : this.then === 'shank' ? 'shank' : this.then === 'fault' ? 'fault' : 'out', by);
  }
  private award(side: 0 | 1, why: Why, by: Man) {
    this.pts[side]++;
    if (this.server !== side) { this.server = side; this.order[side] = (1 - this.order[side]) as 0 | 1; }
    this.plan = null; this.off = null; this.go('point');
    if (this.pts[side] >= POINTS) this.won = side;
    this.tell({ what: 'point', side, why, by });
    if (this.won !== null) this.tell({ what: 'over', side });
  }

  /** Where the ball is. */
  where(o: P3 = at3(0, 0, 0)): P3 {
    const T = this.t, c = this.cradle, r = this.rolling, k = this.keeper, g = this.given;
    if (c) { const u = clamp((T - c.t0) / (c.t1 - c.t0)); o.x = c.a.x + (c.b.x - c.a.x) * u; o.y = c.a.y + (c.b.y - c.a.y) * u * u; o.z = c.a.z + (c.b.z - c.a.z) * u; return o; }
    if (this.phase === 'toss') { // up from the left hand, 0.62 s before it is hit
      const m = this.serving, b = this.held(m), up = this.tossAt - TOSS, [x, z] = fwd(m.face, 0.48, 0.1), d = m.doing!, [u, v] = fwd(d.face, GO.float(-TOSS) - GO.float(0)), a = at3(d.x + u + x, 1.84, d.z + v + z);
      if (T < up) { const u = clamp((T - this.since) / (up - this.since)); o.x = a.x; o.y = 1.14 + 0.7 * u * u; o.z = a.z; return o; }
      return drive(up, a, b, TOSS).at(T, o);
    }
    if (g) { // it comes to his hands, wherever he goes
      const L = g.t1 - g.t0, u = clamp((T - g.t0) / L), [x, z] = fwd(g.to.face, 0.4); o.x = g.a.x + (g.to.x + x - g.a.x) * u; o.z = g.a.z + (g.to.z + z - g.a.z) * u; o.y = g.a.y + (1.06 - g.a.y) * u + (G * L * L * u * (1 - u)) / 2; return o;
    }
    if (this.arc) { this.arc.at(T, o); if (o.y < R) o.y = R; return o; }
    if (k) { const [x, z] = fwd(k.face, 0.4); o.x = k.x + x; o.y = 1.06; o.z = k.z + z; return o; }
    if (r) { const d = T - r.t, e = (1 - exp(-2.4 * d)) / 2.4; o.x = r.x + r.vx * e; o.z = r.z + r.vz * e; o.y = R + 0.32 * abs(sin(d * 7.5)) * exp(-4.5 * d); return o; }
    o.x = o.z = 0; o.y = R; return o;
  }
  /** Is the ball in somebody's hands? */
  get inHand(): Man | null { return this.phase === 'toss' && this.t < this.tossAt - TOSS ? this.serving : this.arc || this.cradle || this.given ? null : this.keeper; }
  /** Has it in his hands, or gets it in a moment. */
  holds(m: Man) { return this.inHand === m || (this.given?.to === m && this.given.t1 - this.t < 0.3); }

  // ------------------------------------------------------------------ the lesson --
  /** Joss throws: two to pass back, one at the net to hit. Whatever goes wrong is thrown again, twice at most. */
  private lessonNext(): [number, () => void] | null {
    const l = this.lesson!, joss = this.men[1];
    if (this.cradle) { const c = this.cradle; return [c.t1, () => { this.cradle = null; c.go(); }]; }
    const a = this.arc;
    if (a) {
      const p = this.plan;
      let out: [number, () => void] = [a.down(R), () => { const b = a.at(this.t); this.tell({ what: 'bounce', ball: b, v: 6, out: false }); this.lie(b, a.vx, a.vz); this.plan = null; this.after(l.step === 2 && this.last === this.men[0] && b.x > 0); }];
      if (p) { const t = p.at + (p.man.human && this.off === null && this.hold ? 0.04 : 0); if (t < out[0]) out = [t, () => this.resolve(p)]; }
      return out;
    }
    const b = this.back(); if (b) return b;
    if (this.keeper !== joss) return null;
    if (joss.doing?.move !== 'throw') return [max(this.t, l.next + SPAN.throw.from, this.got + 0.3), () => { const me = this.men[0], at = this.t - SPAN.throw.from; joss.doing = this.still(joss, 'throw', at, toward(joss.x, joss.z, me.x, me.z)); joss.busy = at + 0.3; }];
    return [max(this.t, joss.doing.at), () => {
      // From his hands: high and slow, to a place where the player can be.
      const from = { ...joss.doing!.ball }, me = this.men[0];
      this.keeper = this.rolling = null; this.passQ = this.setQ = 1; this.tell({ what: 'throw', man: joss });
      if (l.step < 2) { const to = at3(clamp(me.x, -6.5, -3.5) + 0.5, LOW, clamp(me.z, -3, 3)); this.fly(lob(this.t, from, to, 3.9), 0, 0, joss); } else this.fly(lob(this.t, from, at3(-0.9, HIGH[1], clamp(me.z * 0.8, -2.5, 2.5)), 4.2), 0, 2, joss);
    }];
  }
  /** The player takes what Joss throws, and Joss catches what comes back. */
  private feed(a: Arc, by: Man): Plan | null {
    const me = this.men[0], joss = this.men[1];
    if (by === joss) { if (this.lesson!.step === 2) return this.third(a); return this.best(a, me, false); }
    const t = a.down(1.3), b = a.at(t); return { man: joss, kind: 'pass', move: 'set', at: t, ball: b, x: b.x + 0.4, z: b.z, face: PI, out: false, hard: 0, aim: null };
  }
  private taught(p: Plan, q: number) {
    const l = this.lesson!, me = this.men[0];
    if (p.man === this.men[1]) { this.arc = null; this.plan = null; this.keeper = p.man; this.got = this.t; this.tell({ what: 'catch', man: p.man }); this.after(true); return; } // caught
    if (l.step === 2) { const b = p.ball, L = this.half; const to = at3(q > 0 ? L - 2 + 0.8 * this.aim.x : L + 1.2, R, clamp(b.z * 0.5 + 2.6 * this.aim.z, -3.6, 3.6)); this.fly(q > 0 ? smash(this.t, b, to, 16) : drive(this.t, b, at3(0.1, 1.9, b.z), 0.15), 1, 0, me); this.plan = null; return; }
    if (q < 0.12) { this.shank(me, p.ball, 1); this.plan = null; return; }
    const joss = this.men[1], r = 1.2 * (1 - q); this.fly(lob(this.t, p.ball, at3(joss.x + 0.3 + r * this.gauss() * 0.5, 1.3, joss.z + r * this.gauss() * 0.5), 4.1), 0, 1, me);
  }
  private after(good: boolean) {
    const l = this.lesson!;
    if (!good && ++l.tries < 3) { this.tell({ what: 'lesson', step: l.step, good }); l.next = this.t + 1.3; return; }
    this.tell({ what: 'lesson', step: l.step, good }); l.tries = 0; l.step++; l.next = this.t + 1.3;
    if (l.step > 2) { const done = l.done; this.lesson = null; this.go('wait'); done(); }
  }
}
const P = at3(0, 0, 0);
const wrap = (a: number) => { const d = (a + PI) % (2 * PI); return (d < 0 ? d + 2 * PI : d) - PI; }, clamp2 = (a: number) => clamp(wrap(a), -1.3, 1.3);
/** Over the net with room, from below: the apex goes up until it clears it. */
function rise(t: number, a: P3, b: P3, top: number, clear: number) { let f = lob(t, a, b, top); for (let k = 0; k < 60 && f.at(f.over, Q).y < NET + clear; k++) f = lob(t, a, b, (top += 0.15)); return f; }
/** A serve: as fast as asked, but over the net. */
function clearNet(t: number, a: P3, b: P3, T: number) { for (let k = 0; ; T += 0.02, k++) { const f = drive(t, a, b, T); if (k > 60 || f.at(f.over, Q).y > NET + 0.3) return f; } }
