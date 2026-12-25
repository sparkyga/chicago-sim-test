/** Tennis and pickleball without graphics, so tests can play thousands of games.
 *  Court frame in metres: x runs from the near baseline (negative) to the far one, z to the right, y up from the court. */

export const L = 11.885, W = 4.115, NET = 0.914, POST = 1.07, POSTS = 6.4;
const G = 9.81;
const { min, max, abs, sign, hypot, sqrt, exp, cos, log } = Math;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** Seconds from letting go of the button to the strings meeting the ball. */
export const SWING = 0.15;
/** Seconds by which one may be early or late, and up to which it is perfect. A press shorter than TAP is a tap: with it coming down counts as much as going up. */
export const WINDOW = 0.17, PERFECT = 0.035, TAP = 0.2, BRIEF = 0.78;
/** Seconds of holding for a full swing. */
export const LOAD = 0.45;
/** The first throw of a serve: the ball leaves the hand after LIFT, the rings meet TOSS later, the strings meet it after another SWING. */
export const LIFT = 0.32, TOSS = 0.65;
/** How far a player steps for a ball by himself. */
const STEP = 0.6;
/** Share of the running speed that is left with the racket back, and how many seconds before the ball the feet are set for it. Whoever holds the button earlier than that can still run. */
const SET = 0.35, FEET = 0.6, EARLY = 0.85;
/** How hard feet can push off and brake, m/s². */
const START = 17, BRAKE = 22;
/** Just hitting: the share of the time window that is left after n strokes, and the share of the flight. After stroke 28 both go on shrinking, so it ends for everybody. */
export const left = (n: number) => (n <= 28 ? 1 - n / 56 : max(0.3, 0.5 - (n - 28) * 0.00625));
const quick = (n: number) => max(0.5, 1 - 0.01 * max(0, n - 28));
/** What the others are like, and how nerves work. Found by letting the model players of tests/sim/rackets.mjs play thousands of games. */
export interface Odds {
  /** In a game a long point tells on everybody: after `calm` strokes the window closes by `nerve` with each one, not below `low`, and the other one errs more by `tired`. */
  calm: number; nerve: number; low: number; tired: number;
  /** How much a full swing scatters when it is badly timed. */
  wild: number;
  /** By strength: running speed, pace, shots away from you, errors and the fewest there are. */
  v0: number; v1: number; pace: number; aim0: number; aim1: number; err0: number; err1: number; floor: number;
  /** How deep and how far to the side they play, and how much worse they get when they have to run. */
  deep: number; wide: number; hurry: number;
  /** How much worse they get with somebody at the net in front of them. */
  press: number;
  /** By strength: how often they come forward themselves. */
  net0: number; net1: number;
  /** How far they stand to the side that the last three shots went to, metres for each, and how much sooner they are off to there, seconds. */
  leans: number; know: number;
  /** What a slow ball that comes right to them is worth: played that much faster, and away from you that much more often. */
  easy: number; prey: number;
  /** How far from the right place they still get by, and how long it takes them to be at full speed. */
  reach: number; start: number;
}
const ODDS: Odds = { calm: 4.6, nerve: 0.038, low: 0.47, tired: 0.05, wild: 1.39, v0: 2.65, v1: 1.7, pace: 0.81, aim0: 0.3, aim1: 0.6, err0: 0.29, err1: 0.27, floor: 0.14, deep: 8.4, wide: 2.2, hurry: 2.7, press: 1.6, net0: 0, net1: 0.2, leans: 0.35, know: 0.08, easy: 0.08, prey: 0.15, reach: 0.23, start: 0.05 };

/** What differs between the two games, and between the grounds they are played on. */
export interface Kind {
  id: 'tennis' | 'pickle';
  /** Half length and half width of the lines, and the line across: of the service box, or of the kitchen. */
  L: number; W: number; S: number;
  /** Height of the net in the middle and at its posts, and how far out they stand. */
  net: number; post: number; posts: number;
  /** The ball, and the share of its upward and of its forward speed that a bounce leaves. */
  r: number; up: number; on: number;
  /** Where strings and ball meet, from the middle of the body: ahead, and to the side, on the backhand side as well. */
  ahead: number; beside: number; across: number;
  /** How much farther than his step he can stretch, which costs quality. */
  stretch: number;
  /** Seconds in the air after a gentle stroke, and what a full swing takes off. */
  slow: number; fast: number;
  /** Where shots land: this far to a side, and beyond the net without the stick, with it forward, with it back. */
  side: number; deep: number; deeper: number; short: number;
  /** Highest point and landing of a lob and of a drop shot. */
  lob: [number, number]; drop: [number, number];
  run: number;
  /** As near to the net as one gets, and what a ball out of the air leaves of the time window. And how long a volley of the others flies, against a stroke from the ground: one from above the net, which can be put away, and one from below it, which has to be lifted. */
  close: number; brisk: number; punch: [number, number];
  /** A ball above `high` is an overhead; on its way down one reaches it at `top`. */
  high: number; top: number;
  /** Serve: seconds in the air, what a perfect one takes off, where it lands beyond the net, and from what height. */
  serve: [slow: number, fast: number, x: number, y: number];
  odds: Odds;
}
export const TENNIS: Kind = { id: 'tennis', L, W, S: 6.4, net: NET, post: POST, posts: POSTS, r: 0.033, up: 0.69, on: 0.74, ahead: 0.42, beside: 0.78, across: 0.74, stretch: 0.55, slow: 1.42, fast: 0.47, side: 3.0, deep: 9.3, deeper: 10.7, short: 6.2, lob: [5.5, 10.5], drop: [1.7, 2.6], run: 5.2, close: 1.5, brisk: 0.5, punch: [0.9, 1.2], high: 1.9, top: 2.45, serve: [1.02, 0.32, 5.6, 2.56], odds: ODDS };
export const PICKLE: Kind = { id: 'pickle', L: 6.705, W: 3.05, S: 2.13, net: 0.86, post: 0.914, posts: 3.36, r: 0.037, up: 0.62, on: 0.70, ahead: 0.42, beside: 0.62, across: 0.52, stretch: 0.4, slow: 1.0, fast: 0.35, side: 2.1, deep: 5.1, deeper: 5.9, short: 3.1, lob: [3.6, 5.8], drop: [1.25, 1.35], run: 4.3, close: 0.9, brisk: 0.85, punch: [1.25, 1.8], high: 1.75, top: 2.2, serve: [1.05, 0.2, 5.0, 0.75], odds: { ...ODDS, nerve: 0.046, wild: 0.7, v1: 2, aim0: 0.27, aim1: 0.55, err1: 0.29, floor: 0.09, wide: 1.9, hurry: 2.35, press: 1.2, net0: 0.1, net1: 0.15, start: 0.06 } };

/** What is around a court: the wind, as an acceleration; a fence that throws the ball back, with its height; a roof's edge, behind which the ball is gone. */
export interface Around { wx?: number; wz?: number; fence?: [x0: number, x1: number, z0: number, z1: number, high: number] | null; edge?: [x0: number, x1: number, z0: number, z1: number] | null }
export interface Point { x: number; y: number; z: number }
export interface Leg extends Point { t: number; vx: number; vy: number; vz: number; /** How it began. */ why: 'hit' | 'floor' | 'net' | 'fence' }

export const netAt = (z: number, K: Kind = TENNIS) => K.net + (K.post - K.net) * min(1, abs(z) / K.posts);

/** The whole way of a ball, worked out when it is hit: one arc after another, each starting with a bounce. */
export class Path {
  readonly legs: Leg[] = [];
  /** When it hit the net, if it did. */
  net: number | null = null;
  /** It has fallen over the edge. */
  gone = false;
  private floor: number[] = [];
  /** When there is nothing more to wait for: it is down at the level of the floor beyond the edge, or has rolled for a while after the last arc on record. */
  private last = 0;
  private ax: number; private az: number;

  /** `spin` changes what the first bounce leaves of the speeds. */
  constructor(t: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, private K: Kind = TENNIS, private A: Around = {}, spin: { up?: number; on?: number } = {}) {
    let l: Leg = { t, x, y, z, vx, vy, vz, why: 'hit' };
    this.ax = A.wx ?? 0; this.az = A.wz ?? 0;
    for (let i = 0; i < 12 && this.floor.length < 6; i++) {
      this.legs.push(l);
      let end = l.t + (l.vy + sqrt(l.vy * l.vy + 2 * G * max(0, l.y - K.r))) / G, what: Leg['why'] = 'floor', wall = 0;
      const cross = this.net === null ? this.cross(l, 0) : -1;
      if (cross > l.t + 1e-4 && cross < end) { const q = this.on(l, cross); if (abs(q.z) < K.posts && q.y - K.r * 0.5 < netAt(q.z, K)) { end = cross; what = 'net'; } }
      const F = A.fence;
      if (F) for (let k = 0; k < 4; k++) { const past = k === 0 ? F[0] - l.x : k === 1 ? l.x - F[1] : k === 2 ? F[2] - l.z : l.z - F[3], c = past > -0.005 && past < 0.06 ? l.t /* it has come down right at its foot */ : this.cross(l, F[k], k > 1); if (c >= l.t && c < end && (k < 2 ? (k ? l.vx > 0 : l.vx < 0) : k === 3 ? l.vz > 0 : l.vz < 0)) { const q = this.on(l, c); if (q.y < F[4] && (k < 2 ? q.z > F[2] - 0.06 && q.z < F[3] + 0.06 : q.x > F[0] - 0.06 && q.x < F[1] + 0.06)) { end = c; what = 'fence'; wall = k; } } }
      const q = this.on(l, end), d = end - l.t, ux = l.vx + this.ax * d, uy = l.vy - G * d, uz = l.vz + this.az * d;
      if (what === 'net') { this.net = end; l = { t: end, x: -sign(ux) * 0.05, y: q.y, z: q.z, vx: -ux * 0.045, vy: min(0, uy) * 0.2, vz: uz * 0.15, why: what }; continue; } // caught by the net: it drops at its foot
      if (what === 'fence') { const b = wall < 2; l = { t: end, x: b ? F![wall] - sign(ux) * 0.03 : q.x, y: q.y, z: b ? q.z : F![wall] - sign(uz) * 0.03, vx: ux * (b ? -0.2 : 0.5), vy: uy * 0.5, vz: uz * (b ? 0.5 : -0.2), why: what }; continue; }
      const E = A.edge;
      if (E && (q.x < E[0] || q.x > E[1] || q.z < E[2] || q.z > E[3])) { this.gone = true; this.last = end; break; }
      const first = !this.floor.length;
      this.floor.push(end);
      l = { t: end, x: q.x, y: K.r, z: q.z, vx: ux * (first ? spin.on ?? K.on : K.on), vy: -uy * (first ? spin.up ?? K.up : K.up), vz: uz * (first ? spin.on ?? K.on : K.on), why: what };
    }
    if (!this.gone) this.last = l.t + 2;
  }

  /** When an arc is at this x, or at this z, or -1. */
  private cross(l: Leg, X: number, aside = false) {
    const a = (aside ? this.az : this.ax) / 2, b = aside ? l.vz : l.vx, c = (aside ? l.z : l.x) - X;
    if (abs(a) < 1e-6) return b ? l.t - c / b : -1;
    const D = b * b - 4 * a * c;
    if (D < 0) return -1;
    const s = sqrt(D), p = (-b - s) / (2 * a), q = (-b + s) / (2 * a), lo = min(p, q), hi = max(p, q);
    return lo > 1e-4 ? l.t + lo : hi > 1e-4 ? l.t + hi : -1;
  }
  private on(l: Leg, t: number): Point { const d = t - l.t; return { x: l.x + l.vx * d + (this.ax * d * d) / 2, y: l.y + l.vy * d - (G * d * d) / 2, z: l.z + l.vz * d + (this.az * d * d) / 2 }; }

  /** Where the ball is. After the last arc it rolls out. */
  at(t: number, out: Point = { x: 0, y: 0, z: 0 }): Point {
    let i = this.legs.length - 1;
    while (i > 0 && this.legs[i].t > t) i--;
    const l = this.legs[i], d = t - l.t, rolls = i === this.legs.length - 1 && !this.gone, k = rolls ? (1 - exp(-0.9 * d)) / 0.9 : d, w = rolls ? 0 : (d * d) / 2, F = this.A.fence;
    out.x = l.x + l.vx * k + this.ax * w; out.z = l.z + l.vz * k + this.az * w; out.y = rolls ? this.K.r : l.y + l.vy * d - (G * d * d) / 2;
    if (!this.gone && out.y < this.K.r) out.y = this.K.r;
    if (rolls && F) { out.x = clamp(out.x, F[0] + 0.05, F[1] - 0.05); out.z = clamp(out.z, F[2] + 0.05, F[3] - 0.05); }
    return out;
  }
  /** How fast it is, along the ground and all in all. */
  speed(t: number) { let i = this.legs.length - 1; while (i > 0 && this.legs[i].t > t) i--; const l = this.legs[i], d = t - l.t; return hypot(l.vx, l.vy - G * d, l.vz); }
  /** The bounces: the first is 1. Infinity when there is none on record. */
  bounce(n: number) { return this.floor[n - 1] ?? Infinity; }
  /** The same for whoever waits for it or counts up to it: a ball that has bounced once and gone over the edge of a roof never bounces again, and a loop up to that time never ends. */
  lands(n: number) { return min(this.bounce(n), this.last); }
  /** First moment after `from` that the ball is at this x, or null. */
  when(x: number, from = -Infinity): number | null {
    for (let i = 0; i < this.legs.length; i++) {
      const l = this.legs[i], end = this.legs[i + 1]?.t ?? l.t + 1, t = abs(x - l.x) < 1e-6 ? l.t : this.cross(l, x);
      if (t >= l.t - 1e-6 && t <= end && t >= from) return t;
    }
    return null;
  }
  /** When it comes down through this height before the first bounce, or null. */
  falls(y: number): number | null {
    const l = this.legs[0], top = l.y + (l.vy > 0 ? (l.vy * l.vy) / (2 * G) : 0);
    if (top < y) return null;
    const t = l.t + (l.vy + sqrt(max(0, l.vy * l.vy + 2 * G * (l.y - y)))) / G;
    return t < this.bounce(1) && (this.legs.length < 2 || t < this.legs[1].t) ? t : null;
  }
}

export interface Shot { vx: number; vy: number; vz: number; T: number }
/** Speed that lands the ball at (x, z) after T seconds; slower and higher when the net is in the way. */
export function send(a: Point, x: number, z: number, T: number, K: Kind = TENNIS, clear = 0.12, wx = 0, wz = 0): Shot {
  for (let k = 0; ; k++, T += 0.03) {
    const vx = (x - a.x) / T - (wx * T) / 2, vz = (z - a.z) / T - (wz * T) / 2, vy = (K.r - a.y + (G * T * T) / 2) / T, t = -a.x / ((x - a.x) / T), zn = a.z + ((z - a.z) / T) * t;
    if (k > 50 || t < 0 || t > T || a.y + vy * t - (G * t * t) / 2 > netAt(zn, K) + clear) return { vx, vy, vz, T };
  }
}
/** Seconds in the air for a ball that goes up to `top` on the way. */
const arc = (y: number, top: number, r: number) => sqrt((2 * max(0.02, top - y)) / G) + sqrt((2 * max(0.1, top - r)) / G);

export interface Stroke {
  kind: 'fore' | 'back' | 'over' | 'serve' | 'feed';
  /** Before the bounce: hardly any swing. */
  volley: boolean;
  /** Under the ball: a lob, a drop shot. */
  soft: boolean;
  /** When the arm started forward and when it meets the ball. A swing at nothing has `hit` false. */
  from: number; at: number; hit: boolean;
  /** The meeting point, in the court's frame. */
  x: number; y: number; z: number;
  /** 1 is right in the middle of the strings and right on time. */
  q: number; perfect: boolean;
  /** How far the racket was back, 0 to 1. */
  load: number;
  /** Seconds behind the ideal moment. */
  late: number;
  /** Where the shot is meant to go: beyond the net and to the side, or null for the friendly ball to the middle. */
  aim: [number, number] | null;
  /** Step the body takes until then: ahead, aside. */
  sx: number; sz: number; done: number;
  /** The ball was sent off: `hit` is false from then on, but it was not a miss. */
  gone: boolean;
}
/** Where and when somebody is going to meet the ball that is coming. */
export interface Meet extends Point { t: number; back: boolean; volley: boolean; over: boolean; /** Step toward it, ahead. */ sx: number }
interface Plan extends Meet { /** Where to stand for it. */ px: number; pz: number; need: number; can: boolean; from: number; /** A lob, a drop shot, or neither. */ soft: '' | 'lob' | 'drop' }
export interface Player {
  /** +1 looks along x, from the near end. */
  face: 1 | -1;
  x: number; z: number; vx: number; vz: number;
  stroke: Stroke | null;
  /** The racket is back since then. */
  load: { from: number; soft: boolean } | null;
  meet: Meet | null;
}
export type Phase = 'ready' | 'toss' | 'live' | 'over';
/** How it ended. `mate`: the partner netted a ball he had been sent running for. */
export type Lost = '' | 'net' | 'out' | 'missed' | 'early' | 'late' | 'reach' | 'wide' | 'mate' | 'double' | 'kitchen';

/** How somebody plays. */
export interface Skill { /** Running, m/s. */ v: number; /** Seconds to react. */ react: number; /** 0 to 1: how hard, how often away from the other one, how often into the net or out, how good the serve is. */ pace: number; aim: number; err: number; steady: number; lob: number; drop: number; /** How often he comes forward behind a good stroke of his own. */ net: number; /** How much harder than the rest of his game the first serve is. */ hard?: number }
/** Somebody of strength s: 0 has just begun, 1 is as good as they come here, and it goes on from there. */
export const skill = (s: number, K: Kind = TENNIS, lob = 0.05, drop = 0.03): Skill => { const O = K.odds; return { v: O.v0 + O.v1 * s, react: max(0.12, 0.38 - 0.14 * s), pace: O.pace * s, aim: min(0.95, O.aim0 + O.aim1 * s), err: max(O.floor, O.err0 - O.err1 * s), steady: min(1.2, 0.3 + 0.6 * s), lob, drop, net: min(0.8, O.net0 + O.net1 * s) }; };

export interface Event extends Point { k: 'hit' | 'floor' | 'net' | 'fence' | 'call' | 'fault' | 'point' | 'game' | 'toss' | 'catch'; /** 1 the near player, -1 the far one. */ who: 1 | -1; /** Speed of the touch, quality of the stroke, or centimetres from the line. */ v: number; stroke?: Stroke }

const player = (face: 1 | -1, K: Kind): Player => ({ face, x: -face * (K.L + 0.6), z: 0, vx: 0, vz: 0, stroke: null, load: null, meet: null });

/** One game: just hitting, points to 7, or two computer players seen from afar. */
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
  readonly near: Player; readonly far: Player;
  /** What has happened since somebody looked: sounds, marks and words are made from this. */
  readonly events: Event[] = [];

  // ---- points ----
  /** Near and far. */
  pts: [number, number] = [0, 0];
  /** Who served first, who serves now, and whether it is the second one. */
  first: 1 | -1 = 1; server: 1 | -1 = 1; second = false;
  /** Who won the last point, or the game once it is over. 0: nobody yet. */
  won: 0 | 1 | -1 = 0; done = false;
  /** Strokes of the longest point, and of all together. */
  longest = 0; strokes = 0;
  skill: Skill = { v: 4.8, react: 0.14, pace: 0, aim: 0, err: 0, steady: 1, lob: 0, drop: 0, net: 0 };
  /** Metres the partner had to go for the last ball. */
  sent = 0;
  /** Drop shots so far: they have been noticed. */
  private drops = 0;
  /** The far player is on his way to the net, or there: at this distance from it, and to this side. Null: he stays back. */
  private fore: [number, number] | null = null;

  /** Limits for the near player: behind the baseline, and to the sides. */
  back = 4; wide = 6.3;
  /** Two computer players do not serve while this is set, and neither does the far one. */
  wait = false;
  /** Hurry on the way to the baselines, and how far out one has to go around a net post. */
  rush = 1; round = 7;
  /** How fast the feet get going and stop, per second. Clay is slower. */
  grip = 13;
  around: Around = {};
  /** The stick, as of the last step: toward the net, and to the right. */
  private mx = 0; private mz = 0;
  private plan: Plan | null = null;
  /** Plans for the near player too, when nobody is holding the keys. */
  private own: Plan | null = null;
  private free = 0;
  /** What was wrong with the near player's last swing at this ball, or null when there was none. */
  private tried: Lost | null = null;
  private corner = 1;
  /** Asked to serve before both are in place. */
  private eager = false;
  /** The key that threw the ball up is still down. */
  private keeps = false;
  /** A button that is down, whatever it has done so far: the racket goes back with it as soon as a ball comes. */
  private holds: { soft: boolean } | null = null;
  /** To which sides the last three shots of the near player went, -1 to 1 each: the other one remembers. */
  private habit: number[] = [];
  /** Seconds the far player has been standing still. */
  private still = 0;
  /** Show the near player where to stand for the ball that comes, and that place. */
  hints = false; tip: { x: number; z: number; back: boolean } | null = null;
  /** Seconds that whoever serves takes before he does. */
  private pause = 1.4;
  private seen = 0;
  /** Out, in the net or in, known when the ball is hit. */
  private fate: '' | 'net' | 'out' = '';

  constructor(private rnd: () => number = Math.random, readonly mode: 'hit' | 'points' | 'both' = 'hit', public K: Kind = TENNIS) { this.near = player(1, K); this.far = player(-1, K); }

  private gauss() { return sqrt(-2 * log(1 - this.rnd() * 0.999999)) * cos(6.283185 * this.rnd()); }
  private go(p: Phase) { this.phase = p; this.since = this.t; }
  private tell(k: Event['k'], who: 1 | -1, x: number, y: number, z: number, v = 0, stroke?: Stroke) { this.events.push({ k, who, x, y, z, v, stroke }); }

  /** Start over, ready to serve. In a game this is the next point. */
  reset() {
    this.tip = null; this.n = 0; this.eager = this.keeps = false; this.lost = ''; this.path = null; this.plan = this.own = null; this.fate = ''; this.sent = 0; this.fore = null;
    for (const p of [this.near, this.far]) { p.stroke = null; p.meet = null; }
    this.turn = this.mode === 'points' ? (this.server === 1 ? -1 : 1) : -1;
    this.pause = 1 + 0.6 * this.rnd();
    this.go('ready');
  }
  /** A new game. */
  begin(first: 1 | -1 = 1) { this.pts = [0, 0]; this.first = this.server = first; this.second = this.done = false; this.won = 0; this.longest = this.strokes = this.drops = 0; this.habit.length = 0; this.reset(); }

  // ----------------------------------------------------------------- the button --
  /** The button goes down. `lag` is how long that took from the finger to here. */
  press(soft = false, lag = 0) {
    this.holds = { soft };
    if (this.phase === 'live') { if (!this.near.load) this.near.load = { from: this.t - lag, soft }; return; }
    if (this.phase === 'toss') { if (this.server === 1 && this.mode === 'points') this.strike(lag); return; }
    if (this.mode === 'points') {
      if (this.done) return;
      if (this.phase === 'over') { if (this.t - this.since > 0.7) this.next(); return; }
      if (this.server === 1) { if (this.set) this.lift(); else this.eager = true; this.keeps = true; }
      return;
    }
    if (this.phase === 'ready' || this.t - this.since > 0.45) { this.reset(); if (this.set) this.feedOff(); else this.eager = true; }
  }
  /** The button goes down at a moment when it starts nothing: it counts for the next ball. */
  hold(soft = false) { this.holds = { soft }; }
  /** The button comes up: that is the stroke. */
  release(lag = 0) {
    const p = this.near, l = p.load;
    this.holds = null;
    // Whoever holds the button from the throw on may let go when the rings meet, as with every other stroke.
    if (this.phase === 'toss' && this.keeps && this.mode === 'points' && this.t - this.since > LIFT + 0.25) this.strike(lag);
    this.keeps = false;
    if (!l) return;
    p.load = null;
    if (this.phase === 'live') this.swing(l, lag);
  }
  /** The button was taken away: nothing was meant by it. */
  drop() { this.near.load = this.holds = null; this.keeps = false; }

  /** Seconds until the rings meet around the ball, and how much one may be off; null when there is nothing to hit. */
  get cue(): { left: number; win: number } | null {
    if (this.phase === 'toss' && this.mode === 'points' && this.server === 1 && this.t > this.since + LIFT) return this.near.stroke && this.near.stroke.kind === 'serve' && this.near.stroke.done ? null : { left: this.since + LIFT + TOSS - this.t, win: WINDOW };
    const m = this.near.meet;
    return m && this.phase === 'live' && this.turn === 1 && !(this.near.stroke?.hit) ? { left: m.t - SWING - this.t, win: this.window(m) } : null;
  }
  private window(m: Meet) { return WINDOW * (m.over ? 0.75 : m.volley ? this.K.brisk : 1) * (this.mode === 'points' ? max(this.K.odds.low, 1 - this.K.odds.nerve * max(0, this.n - this.K.odds.calm)) : left(this.n)); }

  /** Where a shot would go now, by the stick: beyond the net and to the side. Null is the friendly ball to the middle. */
  aim(soft = this.near.load?.soft ?? false): [number, number] | null {
    const K = this.K, mx = this.mx, mz = this.mz;
    if (this.phase === 'toss' || this.phase === 'ready') { const s = this.box; return [K.serve[2], s * (K.W * 0.5) + clamp(mz * 1.2, -1, 1) * K.W * 0.33]; }
    if (soft) return mx < -0.35 ? [K.drop[1], clamp(mz * 1.15, -1, 1) * K.side * 0.85] : [K.lob[1], clamp(mz * 1.15, -1, 1) * K.side * 0.8];
    if (abs(mx) < 0.25 && abs(mz) < 0.25) return null;
    const x = clamp(mx * 1.15, -1, 1);
    return [x > 0 ? K.deep + (K.deeper - K.deep) * x : K.deep + (K.deep - K.short) * x, clamp(mz * 1.15, -1, 1) * K.side];
  }

  // --------------------------------------------------------------------- serving --
  /** On which side of the middle the ball has to come down: points begin on the right. */
  private get box(): number { const right = (this.pts[0] + this.pts[1]) % 2 ? -1 : 1; return -right * this.server; }
  /** Where the near or the far player stands when a point begins. */
  place(p: Player): [number, number] {
    const K = this.K, serves = this.server === p.face, s = this.box;
    if (this.mode !== 'points') return [-p.face * (K.L + 0.6), 0];
    const deep = K.id === 'pickle' ? 0.5 : 0.8;
    return serves ? [-p.face * (K.L + 0.12), -s * 0.6] : [-p.face * (K.L + deep), s * K.W * 0.7];
  }
  /** Both are somewhere near where they belong. */
  private get set() {
    const K = this.K;
    if (this.mode === 'points') { const [x, z] = this.place(this.near), [u, v] = this.place(this.far); return hypot(this.near.x - x, this.near.z - z) < 0.5 && hypot(this.far.x - u, this.far.z - v) < 1.2; }
    return this.near.x < -K.L + (this.rush > 1 ? 1.8 : 1.2) && this.far.x > K.L - 5.6;
  }
  private blank(p: Player, kind: Stroke['kind'], at: number): Stroke { return { kind, volley: false, soft: false, from: this.t, at, hit: false, x: p.x + this.K.ahead * p.face, y: 1, z: p.z + this.K.beside * p.face, q: 1, perfect: false, load: 0, late: 0, aim: null, sx: 0, sz: 0, done: 0, gone: false }; }

  /** Just hitting: the ball is dropped and played over, with one tap. */
  private feedOff() { const p = this.near; this.go('toss'); p.stroke = { ...this.blank(p, 'feed', this.t + 0.62), hit: true, y: 1.02 }; }

  /** The far player lets this one go. */
  leave() { this.plan = null; }
  /** The far player drops the ball and plays an easy one to the near player's forehand: for a lesson. */
  give() { const p = this.far; this.go('toss'); this.turn = 1; p.stroke = { ...this.blank(p, 'feed', this.t + 0.62), hit: true, y: 1.02 }; }
  private given(s: Stroke) {
    const K = this.K, g = K.L / L, T = 1.5 * g;
    this.n = 0; s.hit = false; s.gone = true;
    // Down in front, so that it comes up beside him at the height of the hips.
    this.fly(-1, s, this.to(s, clamp(this.near.x, -K.L - 1, -K.L + 1) + 4.6 * g, this.near.z + K.beside * 0.75, T, 1));
  }

  /** The ball goes up. */
  private lift(who: Player = this.near) {
    const K = this.K;
    this.eager = false; this.go('toss');
    const s = this.blank(who, 'serve', this.t + LIFT + TOSS + SWING);
    s.x = who.x + (K.id === 'pickle' ? 0.45 : 0.38) * who.face; s.z = who.z + (K.id === 'pickle' ? 0.5 : 0.08) * who.face; s.y = K.serve[3];
    who.stroke = s; who.vx = who.vz = 0;
    this.tell('toss', who.face, s.x, 1.7, s.z);
  }
  /** The near player swings at the ball he has thrown up. */
  private strike(lag: number) {
    const s = this.near.stroke, late = this.t - lag - (this.since + LIFT + TOSS);
    if (!s || s.done || late < -0.3) return; // far too early: the finger was still busy with the throw
    s.done = 1; s.late = late;
    s.perfect = abs(late) <= PERFECT; s.q = s.perfect ? 1 : max(0, 1 - (abs(late) / WINDOW) ** 1.5);
    s.at = clamp(this.since + LIFT + TOSS + SWING + late * 0.6, this.t + 0.07, this.t + 0.24);
    s.from = this.t; s.hit = true; s.aim = this.aim();
  }
  /** Off it goes, into the box or not. */
  private serve(p: Player, s: Stroke) {
    const K = this.K, f = p.face, box = this.box, me = p === this.near, pk = K.id === 'pickle', k = this.skill;
    let q = s.q;
    if (!me) { const e = abs(this.gauss()) * 0.05 * (1.4 - k.steady); q = s.q = max(0, 1 - e / 0.16); }
    const bad = this.second ? 0.02 + 0.3 * (1 - q) ** 2 : 0.03 + 0.55 * (1 - q) ** 1.6, fault = this.rnd() < bad * (pk ? 0.6 : 1), pace = this.second ? 0.1 : me ? q : min(1.15, k.pace * 0.8 + (k.hard ?? 0));
    const wide = me ? 0 : this.rnd() < k.aim ? (this.rnd() < 0.5 ? 1 : -1) : 0, aim = me ? s.aim : null, z = (aim ? aim[1] : box * K.W * 0.5 + wide * K.W * 0.32) + this.gauss() * 0.3 * (1.2 - 0.5 * q), T = K.serve[0] - K.serve[1] * pace;
    this.n = 0;
    if (fault && this.rnd() < 0.5) { this.fly(f, s, this.low(s, 9 * f, z, T)); return; }
    const x = f * (fault ? K.serve[2] + (pk ? 2.2 : 1.6) + this.rnd() : K.serve[2] + this.gauss() * 0.25), Z = fault ? z : box > 0 ? clamp(z, 0.25, K.W - 0.12) : clamp(z, 0.12 - K.W, -0.25);
    this.fly(f, s, this.to(s, x, Z, T, me ? 0 : 1));
  }
  /** A shot to a place; whoever knows the wind there allows for it. */
  private to(a: Point, x: number, z: number, T: number, knows = 0, clear = 0.12) { return send(a, x, z, T, this.K, clear, (this.around.wx ?? 0) * knows, (this.around.wz ?? 0) * knows); }
  /** One that ends in the net. */
  private low(a: Point, x: number, z: number, T: number): Shot { const vx = (x - a.x) / T, t = -a.x / vx, h = netAt(0, this.K) * (0.25 + 0.6 * this.rnd()); return { vx, vz: (z - a.z) / T, vy: (h - a.y + (G * t * t) / 2) / t, T }; }

  // ------------------------------------------------------------------- the stroke --
  /** Serves have to bounce, and in pickleball the ball after that as well. */
  private get must() { return this.mode === 'points' && this.n <= (this.K.id === 'pickle' ? 2 : 1); }

  /** Where the near player meets the ball if he goes on standing where he is. */
  private look(): Meet | null {
    const p = this.near, P = this.path, K = this.K, f = p.face;
    if (!P || this.turn !== 1 || P.net !== null || this.phase !== 'live') return null;
    const t1 = P.bounce(1), q = LOOK;
    if (!this.must) { // a high ball on its way down, for whoever stands under it
      const h = P.falls(K.top);
      if (h !== null) { P.at(h, q); const sx = f * (q.x - p.x) - 0.32; if (abs(sx) < 0.95 && abs(q.z - p.z) < 1.9) return { t: h, x: q.x, y: q.y, z: q.z, back: false, volley: true, over: true, sx }; }
    }
    const t = P.when(p.x + K.ahead * f, this.must ? t1 : -Infinity);
    if (t === null || t > P.bounce(2) + 0.02) return null;
    P.at(t, q);
    const aside = f * (q.z - p.z), was = p.meet, back = was && !was.over && abs(aside) < 0.3 ? was.back : aside < -0.12; // no changing of hands at the last moment
    return { t, x: q.x, y: q.y, z: q.z, back, volley: t < t1, over: false, sx: 0 };
  }

  /** Let go: timing makes the quality, the time held the pace, the stick the place. */
  private swing(l: { from: number; soft: boolean }, lag: number) {
    const p = this.near, f = p.face, K = this.K, m = this.look(), held = max(0, this.t - lag - l.from), P = this.path;
    if (this.t < this.free || this.turn !== 1) return;
    // Of a short press either end may have been the one that was meant: what is nearer to the right moment counts. Two chances in place of one, so it has to be a bit nearer.
    const tap = held < TAP; let e = m ? this.t - lag + SWING - m.t : 0;
    if (tap && abs(e - held) < abs(e)) e -= held;
    if (m && e < -0.4) return; // long before the ball: the racket is lowered again, and nothing is lost
    const s = (p.stroke = this.blank(p, 'fore', this.t + SWING));
    s.soft = l.soft; s.load = min(1, held / LOAD); s.q = 0; s.late = e;
    this.free = this.t + 0.42;
    if (!m || !P) { this.tried = 'reach'; return; }
    s.volley = m.volley; s.kind = m.over ? 'over' : m.back ? 'back' : 'fore';
    const win = this.window(m) * (tap ? BRIEF : 1), late = e / win;
    if (abs(late) > 1) { this.tried = e < 0 ? 'early' : 'late'; return; }
    this.tried = 'reach';
    // Early swings meet the ball farther in front, late ones farther back.
    const at = max(this.t + 0.06, m.over ? m.t + e * 0.5 : P.when(p.x + (K.ahead - late * (late < 0 ? 0.5 : 0.42)) * f, this.must ? P.bounce(1) : -Infinity) ?? m.t), q = P.at(at), z = f * (q.z - p.z);
    s.at = at; [s.x, s.y, s.z] = [q.x, q.y, q.z];
    const far = m.over ? 0.3 : m.back ? K.across : K.beside, gap = abs(z) - far, step = sign(gap) * min(STEP, abs(gap)) * sign(z || 1), over = max(0, (m.over ? max(0, gap) : abs(gap)) - STEP);
    if (over > K.stretch || q.y > K.top + 0.45) return;
    if (m.over && f * (q.x - p.x) - m.sx < -0.35) { this.tried = 'late'; return; } // it is behind his back already
    s.sx = m.sx * f; s.sz = step * f;
    s.perfect = abs(e) <= PERFECT * min(1, (win / WINDOW) * 1.4) && over < 0.1;
    s.q = (s.perfect ? 1 : 1 - abs(late) ** 1.5) * (1 - 0.5 * (over / K.stretch)) * (q.y < 0.22 ? 0.8 : 1);
    s.aim = s.soft || held > 0.12 ? this.aim(s.soft) : null;
    s.hit = true;
  }

  /** The near player's ball goes over. */
  private reply(s: Stroke) {
    const K = this.K, q = s.q, me = this.near, hitting = this.mode !== 'points', fast = hitting ? quick(this.n) : 1, load = s.soft ? 0 : s.load;
    // From inside the court it is not as far, so it does not take as long.
    const near = clamp((K.L + me.x) / K.L, 0, 1);
    if (s.kind !== 'feed' && this.habit.push(s.aim ? clamp(s.aim[1] / K.side, -1, 1) : 0) > 3) this.habit.shift();
    let [x, z] = s.aim ?? [K.deep, hitting ? this.far.z * 0.55 : this.gauss() * 0.23 * K.side];
    z += this.gauss() * (0.16 + 0.75 * (1 - q) + 0.28 * load + K.odds.wild * load * (1 - q)) * (K.side / 3); x += (this.gauss() * (0.25 + 0.95 * (1 - q) + 0.3 * load + 0.7 * K.odds.wild * load * (1 - q)) - 1.6 * (1 - q)) * (K.L / L);
    if (s.kind === 'feed') { this.fly(1, s, this.to(s, K.deep, this.far.z * 0.55 + this.gauss() * 0.3, K.slow)); return; }
    if (s.soft) {
      const drop = !!s.aim && s.aim[0] < K.L * 0.5, [top] = drop ? K.drop : K.lob;
      if (drop) { x = K.drop[1] + abs(this.gauss()) * 0.25 + 3.2 * (1 - q) * (K.L / L); this.drops++; }
      if (this.rnd() < (drop ? 0.05 + 0.4 * (1 - q) : 0.03 * (1 - q))) { this.fly(1, s, this.low(s, x, z, 1)); return; }
      this.fly(1, s, this.to(s, x, z, arc(s.y, max(s.y + 0.15, top - (drop ? 0 : 1.6 * (1 - q))), K.r), 0, drop ? 0.07 : 0.4), drop ? { on: 0.36, up: K.up * 0.9 } : undefined);
      return;
    }
    if (this.rnd() < 0.1 * (1 - q) ** 1.3) { this.fly(1, s, this.low(s, 9, z, K.slow)); return; }
    const T = (s.kind === 'over' ? 1.02 - 0.36 * load * q : (K.slow - K.fast * load * q) * (s.volley ? 0.85 : 1)) * (1 - 0.45 * near) * fast;
    this.fly(1, s, this.to(s, x, z, T));
  }

  /** Let the ball go. What is going to happen to it is known at once. */
  private fly(by: 1 | -1, a: Point, v: Shot, spin?: { up?: number; on?: number }) {
    const K = this.K, p = by === 1 ? this.near : this.far;
    if (this.phase !== 'live') this.go('live');
    this.path = new Path(this.t, a.x, a.y, a.z, v.vx, v.vy, v.vz, K, this.around, spin);
    this.seen = 0; this.turn = -by as 1 | -1; this.n++; this.tried = null;
    const P = this.path, q = P.at(P.lands(1)), points = this.mode === 'points', serve = points && this.n === 1;
    this.fate = P.net !== null ? 'net' : !points ? '' : (serve ? sign(q.z) !== this.box || abs(q.z) > K.W + K.r || (K.id === 'pickle' ? abs(q.x) > K.L + K.r || abs(q.x) < K.S : abs(q.x) > K.S + K.r) : abs(q.z) > K.W + K.r || abs(q.x) > K.L + K.r) || sign(q.x) !== by ? 'out' : '';
    this.tell('hit', by, a.x, a.y, a.z, p.stroke?.q ?? 1, p.stroke ?? undefined);
    this.longest = max(this.longest, this.n); this.strokes++;
    if (by === 1) { this.plan = this.think(this.far, this.skill); this.tip = null; } else if (this.mode === 'both') this.own = this.think(this.near, this.skill); else {
      if (this.holds && !this.near.load) this.near.load = { from: this.t, soft: this.holds.soft };
      if (this.hints) { const was = this.sent, t = this.think(this.near, HINT); this.sent = was; this.tip = t.can && this.fate === '' ? { x: t.px, z: t.pz, back: t.back } : null; }
    }
  }

  // --------------------------------------------------------------- computer players --
  /** How much the last three shots went to one side, -3 to 3: whoever waits for the next one stands a step over there, and is off sooner. */
  private get leans() { return this.mode === 'points' ? this.habit.reduce((a, b) => a + b, 0) : 0; }

  /** Where to run so that the ball comes to a good height beside the body, with the least hurry. */
  private think(p: Player, k: Skill): Plan {
    const P = this.path!, K = this.K, f = p.face, t1 = P.lands(1), t2 = P.lands(2), q = LOOK, wary = min(1, this.drops / 3) * (this.mode === 'points' ? 1 : 0), know = p === this.far && P.net === null ? this.leans * sign(P.at(t1).z) : 0, from = this.t + max(0.06, k.react * (0.85 + 0.3 * this.rnd()) * (1 - 0.3 * wary) - this.K.odds.know * clamp(know / 3, -0.5, 1));
    let best: Plan = { t: t2, x: p.x, y: 1, z: p.z, px: p.x, pz: p.z, back: false, volley: false, over: false, sx: 0, need: 9, can: false, from, soft: '' }, score = Infinity;
    if (P.net !== null) return best;
    const look = (t: number, volley: boolean) => {
      P.at(t, q);
      if (q.x * f > -0.7 || q.x * f < -K.L - 5.5 || (volley && (q.y < 0.45 || q.y > 2.3))) return;
      for (const back of [false, true]) {
        const over = q.y > K.high, side = over ? 0.3 : back ? K.across : K.beside, x = q.x - K.ahead * f, z = q.z - (back ? -1 : 1) * side * f, d = max(0, hypot(x - p.x, z - p.z) - K.odds.reach), v = d / max(0.05, t - from - K.odds.start), s = v + abs(q.y - (K.id === 'pickle' ? 0.8 : 1)) * 1.4 + (back ? 0.35 : 0) + (volley ? 0.5 : 0) + (over && back ? 9 : 0);
        if (s < score) { score = s; best = { t, x: q.x, y: q.y, z: q.z, px: x, pz: z, back, volley, over, sx: 0, need: v, can: true, from, soft: '' }; }
      }
    };
    // Whoever is close to the net does not wait for the bounce.
    if (abs(p.x) < K.L * 0.6 && !this.must) for (let t = this.t + 0.3; t < t1 - 0.02; t += 0.035) look(t, true);
    for (let t = max(this.t + 0.3, t1 + 0.06); t < t2 - 0.03; t += 0.03) look(t, false);
    best.can = best.need <= k.v * (this.mode === 'points' ? 1 : 1.02);
    this.sent = hypot(best.px - p.x, best.pz - p.z);
    if (this.mode === 'points' && !best.over) {
      // Over somebody who has come to the net, or short to somebody who stands far back.
      const o = p === this.far ? this.near : this.far, hurry = best.need / k.v, up = abs(o.x) < K.L * 0.62, r = this.rnd(), lob = up ? 0.2 + 1.5 * k.lob : k.lob * (hurry > 0.7 ? 2.5 : 1), drop = up && K.id === 'pickle' && abs(p.x) < K.L * 0.62 ? 0.45 : !up && abs(o.x) > K.L - 0.3 && hurry < 0.55 ? k.drop : 0;
      best.soft = r < lob ? 'lob' : r < lob + drop ? 'drop' : '';
    }
    return best;
  }

  /** A serve carries one into the court, and that takes a moment. */
  private landing(p: Player, dt: number) {
    const s = p.stroke, d = s ? this.t - s.at : 9;
    if (s?.kind !== 'serve' || this.phase === 'toss' || d > 0.42 || this.K.id === 'pickle') return false;
    p.vx = p.vz = 0; p.x += p.face * (d < 0.22 ? 1.9 : 0.5) * dt;
    return true;
  }

  /** Toward another speed, no faster than feet can push off or brake. */
  private push(p: Player, vx: number, vz: number, k: number, dt: number) {
    let x = (vx - p.vx) * k, z = (vz - p.vz) * k; const a = hypot(x, z), most = (x * p.vx + z * p.vz < 0 ? BRAKE : START) * min(1, this.grip / 11) * dt;
    if (a > most) { x *= most / a; z *= most / a; }
    p.vx += x; p.vz += z;
  }
  private step1(p: Player, x: number, z: number, v: number, dt: number) {
    // So fast that he can still stop there.
    const dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), w = min(v, d * 6, sqrt(2 * BRAKE * 0.8 * d)), k = 1 - exp(-min(11, this.grip) * dt);
    this.push(p, d ? (dx / d) * w : 0, d ? (dz / d) * w : 0, k, dt);
    p.x += p.vx * dt; p.z += p.vz * dt;
  }

  /** Whoever the computer plays: run, get set, hit, and go back to the middle. */
  private play(p: Player, plan: Plan | null, k: Skill, dt: number) {
    const mine = this.phase === 'live' && this.turn === p.face && plan, K = this.K, out = this.fate !== '' && this.turn === p.face;
    p.meet = mine && plan.can && this.path?.net === null ? plan : null;
    let [tx, tz] = this.phase === 'live' && this.fore && p === this.far ? [-p.face * this.fore[0], this.fore[1]] : this.phase === 'live' ? [-p.face * (K.L + 0.5 - (this.mode === 'points' && p === this.far ? min(2.4, 0.8 * this.drops) : 0)), p === this.far ? this.leans * this.K.odds.leans * (K.side / 3) : 0] : this.place(p), v = (this.fore && p === this.far ? 0.95 : 0.72) * k.v;
    if (mine) { [tx, tz] = this.t < plan.from ? [p.x, p.z] : [plan.px, plan.pz]; v = k.v * (plan.can ? min(1, 0.5 + (plan.need / k.v) * 0.7) : 1); }
    if (this.phase !== 'live') { // a stroll, or a jog when it is far
      const d = hypot(tx - p.x, tz - p.z); v = this.phase === 'over' && this.t - this.since < 1.1 ? 0 : (d > 3.5 || abs(p.x) < K.L * 0.8 ? 3.6 : 1.5) * this.rush;
      if (this.mode !== 'points' && this.phase === 'over' && this.t - this.since < 1.1 && d > 3.5) v = 3.6;
    }
    if (p.face * p.x > -0.4) { tz = sign(p.z || 1) * this.round; tx = abs(p.z) < this.round - 0.3 ? p.x : -p.face * 1.3; v = 4.8 * this.rush; } // on the wrong side of the net: around the post
    if (this.landing(p, dt)) return;
    const s = p.stroke, held = s && this.t < s.at + 0.2 && this.t > s.at - 0.05 && s.kind !== 'serve' ? 0.25 : s?.kind === 'serve' && this.phase === 'toss' ? 0 : 1;
    this.step1(p, tx, tz, v * held, dt);
    if (!mine || !plan.can || !this.path || out) return;
    if (!s && this.t > plan.t - 0.3) {
      const q = this.path.at(plan.t);
      p.stroke = { ...this.blank(p, plan.over ? 'over' : plan.back ? 'back' : 'fore', plan.t), from: plan.t - SWING, volley: plan.volley, soft: plan.soft !== '', hit: true, x: q.x, y: q.y, z: q.z, load: k.pace };
    }
    const m = p.stroke;
    if (!m?.hit || this.t < m.at) return;
    m.hit = false;
    // Not there in time after all.
    const gap = max(0, abs(m.x - p.x - K.ahead * p.face) - 0.5) + max(0, abs(abs(m.z - p.z) - (m.kind === 'back' ? K.across : K.beside)) - STEP);
    if (gap > K.stretch) { plan.can = false; p.meet = null; return; }
    m.gone = true;
    if (this.mode === 'points') this.answer(p, m, plan, k); else this.feed(p, m, plan, k);
  }

  /** In a game: away from the other one, into the net or out now and then. */
  private answer(p: Player, s: Stroke, plan: Plan, k: Skill) {
    const K = this.K, o = this.near, f = p.face, up = abs(o.x) < K.L * 0.62, hurry = min(1, plan.need / k.v), g = K.L / L, incoming = hypot(this.path!.legs[0].vx, this.path!.legs[0].vz) / (26 * (0.4 + 0.6 * g));
    const bad = this.rnd() < k.err * (1 + K.odds.tired * max(0, this.n - K.odds.calm)) * (0.35 + K.odds.hurry * hurry ** 2 + max(0, incoming - 0.62) + (s.y < 0.45 ? 0.5 : 0) - (s.kind === 'over' ? 0.2 : 0) + (up ? K.odds.press : 0)), open = -sign(o.z || this.rnd() - 0.5), gift = clamp((0.74 - incoming) / 0.14, 0, 1) * (1 - hurry), away = this.rnd() < k.aim * (up ? 1 - 0.5 * hurry : 1) + K.odds.prey * gift ? open : 0;
    const close = clamp((K.L - abs(p.x)) / K.L, 0, 1);
    // A volley from chest height goes where he likes. Taken lower it comes back softer, and not far from the middle: a low ball at his feet is an answer to somebody at the net.
    const lift = s.volley ? clamp((s.y - K.net - 0.1) / 0.45, 0, 1) : 1;
    let z = (away * (K.odds.wide + min(1, k.aim)) * (0.5 + 0.5 * lift) + (away ? 0 : this.gauss() * 0.9) + this.gauss() * (0.35 + 0.5 * hurry)) * (K.side / 3), x = f * (K.odds.deep + 1.4 * this.rnd()) * g, T = (K.slow + 0.08 - (K.fast + 0.03) * k.pace * (1 - 0.6 * hurry)) * (1 - 0.4 * close) * (1 - K.odds.easy * gift) * (s.volley ? K.punch[1] + (K.punch[0] - K.punch[1]) * lift : 1);
    s.q = 1 - 0.45 * hurry ** 2; s.aim = [abs(x), z];
    if (bad && this.rnd() < 0.45) { s.q = 0.2; this.fly(f, s, this.low(s, f * 9 * g, z, T)); return; }
    if (bad) { s.q = 0.3; if (this.rnd() < 0.7) x = f * (K.L + 0.35 + this.rnd()); else z = sign(z || 1) * (K.W + 0.3 + 0.7 * this.rnd()); this.fly(f, s, this.to(s, x, z, T, 1)); return; }
    z = clamp(z, -K.W + 0.35, K.W - 0.35);
    // Forward behind a ball to the side that he had time for. Whoever is up there stays, as long as nobody makes him run. Two at the net at once there are only in pickleball.
    const pk = K.id === 'pickle';
    this.fore = p === this.far && plan.soft !== 'lob' && (!up || pk) && (abs(p.x) < K.L * 0.62 ? hurry < 0.85 : hurry < 0.55 && (!!away || pk) && this.rnd() < k.net) ? [pk ? K.S + 0.3 : K.L * 0.27, z * 0.35] : null;
    if (plan.soft === 'lob') { this.fly(f, s, this.to(s, f * (K.L - 1.6 - this.rnd()), z * 0.6, arc(s.y, K.lob[0] - 0.8 * this.rnd(), K.r), 1, 0.4)); return; }
    if (plan.soft === 'drop') { this.fly(f, s, this.to(s, f * (K.drop[1] + 0.5 + this.rnd()), z, arc(s.y, max(s.y + 0.2, K.drop[0]), K.r), 1, 0.08), { on: 0.4, up: K.up * 0.9 }); return; }
    this.fly(f, s, this.to(s, x, z, T, 1));
  }

  /** Just hitting: into reach of the other one, and as the rally grows a bit more to the sides, lower and faster. */
  private feed(p: Player, s: Stroke, plan: Plan, k: Skill) {
    const n = this.n, K = this.K, to = p === this.near ? this.far : this.near, f = to.face, g = K.L / L, strain = min(1, plan.need / k.v), much = to === this.near ? 1 : 0.4, spread = min(4.1, 0.6 + 0.22 * n) * much * (K.side / 3), r = this.rnd() * 2 - 1;
    if (this.mode === 'hit' && this.sent > 4 * g && this.rnd() < 1 / 8) { s.q = 0.2; this.fly(p.face, s, this.low(s, 9 * p.face * g, to.z, K.slow)); return; }
    // Later on the other corner is more likely.
    this.corner = this.rnd() < 0.62 ? -this.corner : this.corner;
    const lean = min(0.75, n * 0.02), want = (r * (1 - lean) + this.corner * lean * (0.5 + 0.5 * this.rnd())) * spread, near = to.z * (0.85 - 0.45 * min(1, n / 30)), hand = this.rnd() < 0.62 ? 1 : -1, z = clamp(near + want + this.gauss() * strain * 1.2, -K.W - 0.4, K.W + 0.4) + hand * K.beside * f;
    // Somebody at the net gets a ball to volley.
    const up = to.x * f > -K.L * 0.62, x = f * (clamp(to.x * f, -K.L - 1.6 * g, -K.L + 2.2 * g) + K.ahead + (this.rnd() * 2 - 1) * min(1.3, n * 0.03) * g);
    s.q = 1 - 0.4 * strain ** 2;
    if (up) { const h = 0.95 + 0.6 * this.rnd(), X = to.x + K.ahead * f, T = (1.25 - 0.01 * min(30, n)) * g * quick(n), vx = (X - s.x) / T, Z = to.z + hand * K.beside * f + want * 0.4, t = -s.x / vx; let vy = (h - s.y + (G * T * T) / 2) / T; vy = max(vy, (netAt(0, K) + 0.2 - s.y + (G * t * t) / 2) / t); this.fly(p.face, s, { vx, vy, vz: (Z - s.z) / T, T }); return; }
    let top = (max(1.6, 2.75 - 0.045 * n) + this.gauss() * 0.07 + strain * 0.35) * (g < 1 ? 0.78 : 1);
    top = max(top, s.y + 0.45);
    const first0 = arc(s.y, top, K.r) * quick(n), rise0 = (K.r - s.y + (G * first0 * first0) / 2) / first0;
    if (n > 28) top = s.y + max(0.03, (max(0, rise0) * max(0, rise0)) / (2 * G));
    for (let tries = 0; ; tries++) {
      const up1 = K.up * sqrt(2 * G * (top - K.r)), rise = (up1 * up1) / (2 * G), y = min(1.12, rise * 0.93), after = (up1 + sqrt(max(0, up1 * up1 - 2 * G * (y - K.r)))) / G;
      // Land where the bounce carries it to that point: distance before and after the bounce share one speed.
      const first = arc(s.y, top, K.r), c = first / (first + K.on * after), v = { vx: ((x - s.x) * c) / first, vz: ((z - s.z) * c) / first, vy: sqrt(2 * G * max(0.02, top - s.y)), T: first }, t = -s.x / v.vx, h = s.y + v.vy * t - (G * t * t) / 2;
      if (h > netAt(s.z + v.vz * t, K) + 0.1 || tries > 12) { this.fly(p.face, s, v); return; }
      top += 0.12;
    }
  }

  // ------------------------------------------------------------------------- time --
  /** Move on. mx is toward the net and mz to the right, each -1 to 1. */
  step(dt: number, mx = 0, mz = 0) {
    if (dt <= 0) return;
    this.mx = mx; this.mz = mz;
    const n = max(1, Math.ceil(dt * 120 - 1e-6));
    for (let i = 0; i < n; i++) this.tick(dt / n, mx, mz);
  }

  private tick(dt: number, mx: number, mz: number) {
    const p = this.near, q = this.far;
    this.t += dt;
    for (const o of [p, q]) if (o.stroke && this.t > o.stroke.at + (o.stroke.kind === 'serve' ? 0.6 : 0.62)) o.stroke = null;
    if (this.mode === 'both') this.play(p, this.own, this.skill, dt); else this.walk(p, mx, mz, dt);
    this.play(q, this.plan, this.skill, dt); this.still = hypot(q.vx, q.vz) < 0.3 ? this.still + dt : 0;
    if (this.mode !== 'both') p.meet = this.look();
    this.serving();
    const s = p.stroke, o = q.stroke;
    if (o?.kind === 'feed' && o.hit && this.t >= o.at) this.given(o);
    if (s?.hit && this.t >= s.at && (this.mode !== 'both' || s.kind === 'feed')) { s.hit = false; s.gone = true; if (s.kind === 'serve') this.serve(p, s); else this.reply(s); }
    this.hear();
    if (this.phase === 'live') this.judge(); else if (this.mode === 'both' && !this.wait && this.t - this.since > (this.phase === 'over' ? 2.6 : 1.4) && this.phase !== 'toss') { this.reset(); this.feedOff(); }
  }

  /** The near player's feet: the stick, slower with the racket back, and the last step to the ball by themselves. */
  private walk(p: Player, mx: number, mz: number, dt: number) {
    const K = this.K, s = p.stroke, busy = s && this.t < s.at + 0.16, serves = s?.kind === 'serve' && (this.phase === 'toss' || busy), l = max(1, hypot(mx, mz)), idle = hypot(mx, mz) < 0.2;
    let v = K.run * (busy ? (s.kind === 'feed' ? 0 : 0.3) : 1) * (this.phase === 'ready' ? this.rush : 1), dx = mx / l, dz = mz / l, shuffle = 0;
    if (p.load && !busy) {
      // Feet set. The stick aims now, so it only moves them where that helps to reach the ball.
      const m = p.meet, goal = m ? m.z - (m.back ? -1 : 1) * (m.over ? 0.3 : m.back ? K.across : K.beside) * p.face - p.z : 0;
      const set = !m || m.t - this.t < FEET;
      v *= set ? SET : EARLY;
      // Small steps to the right distance come by themselves, so that not everything is left to the last one.
      if (m && set) { if (dz * goal < 0) dz *= 0.3; dx *= 0.5; if (abs(goal) > 0.04 && abs(goal) < STEP + K.stretch) shuffle = clamp(goal * 4, -1.5, 1.5); }
    }
    if (serves) v = 0;
    if (this.landing(p, dt)) { this.keep(p); return; }
    // Between points he goes to his place by himself, and so he does when a rally is to begin from somewhere else.
    if ((this.eager && this.phase === 'ready') || (idle && this.mode === 'points' && !this.done && (this.phase === 'ready' || (this.phase === 'over' && this.t - this.since > 0.9)))) {
      // At a walk, as far as the time allows: the other one waits until he is there, but not for ever.
      const [x, z] = this.phase === 'over' ? this.spot(p) : this.place(p), d = hypot(x - p.x, z - p.z), time = this.phase === 'over' ? 2.1 - (this.t - this.since) + 1.2 : max(0.5, 1.2 - (this.t - this.since));
      this.step1(p, x, z, (this.rush > 1 || this.eager ? 3.4 : clamp(d / time, 1.4, 3.4)) * this.rush, dt); this.keep(p); return;
    }
    dz *= v; if (shuffle) dz = dz * shuffle > 0 ? sign(shuffle) * max(abs(dz), abs(shuffle)) : dz + shuffle;
    this.push(p, dx * v, dz, 1 - exp(-this.grip * dt), dt);
    p.x += p.vx * dt; p.z += p.vz * dt;
    if (s && !serves && (s.sx || s.sz) && s.at > s.from) { // the last step to the ball
      const w = clamp((this.t - s.from) / (s.at - s.from), 0, 1), d = w - s.done;
      p.x += s.sx * d; p.z += s.sz * d; s.done = w;
    }
    this.keep(p);
  }
  private keep(p: Player) {
    // In pickleball the feet stop at the kitchen line, unless the ball has bounced.
    const K = this.K, near = K.id === 'pickle' && !(this.path && this.t > this.path.bounce(1) && this.turn === 1) ? K.S + 0.1 : K.close;
    p.x = clamp(p.x, -K.L - this.back, -near); p.z = clamp(p.z, -this.wide, this.wide);
  }
  /** Where the next point begins, while this one is still being talked about. */
  private spot(p: Player): [number, number] { return this.won && !this.done ? this.place(p) : [p.x, p.z]; }

  /** Whoever waits for a serve, or has thrown the ball up. */
  private serving() {
    const p = this.near;
    if (this.eager && this.phase === 'ready' && this.set) { this.eager = false; if (this.mode === 'points') this.lift(); else this.feedOff(); }
    if (this.mode !== 'points' || this.done) return;
    if (this.phase === 'ready' && this.server === -1 && !this.wait) { const long = this.t - this.since; if ((long > this.pause && this.set && this.still > 0.45) || long > 7) this.lift(this.far); }
    if (this.phase === 'toss' && this.server === -1) { const s = this.far.stroke!; if (this.t >= s.at) { s.gone = true; this.serve(this.far, s); } }
    // Nobody hit it: it is caught and thrown again.
    if (this.phase === 'toss' && this.server === 1 && p.stroke?.kind === 'serve' && !p.stroke.done && this.t > this.since + LIFT + TOSS + 0.42) { p.stroke = null; this.tell('catch', 1, p.x, 1, p.z); this.go('ready'); }
    if (this.phase === 'over' && this.t - this.since > 2.1) this.next();
  }

  /** Where the ball is, or null while somebody holds it. A served ball goes up and comes down again; in pickleball it is dropped and bounces. */
  ball(out: Point): Point | null {
    if (this.phase === 'toss' && this.mode === 'points') {
      const s = (this.server === 1 ? this.near : this.far).stroke, d = this.t - this.since - LIFT, T = TOSS + SWING, K = this.K;
      if (!s || d <= 0) return null;
      out.x = s.x; out.z = s.z;
      if (K.id === 'pickle') { const h = 1.05, down = sqrt((2 * (h - K.r)) / G); out.y = d < down ? h - (G * d * d) / 2 : K.r + ((s.y - K.r + (G * (T - down) ** 2) / 2) / (T - down)) * (d - down) - (G * (d - down) ** 2) / 2; } else out.y = 1.8 + ((s.y - 1.8 + (G * T * T) / 2) / T) * d - (G * d * d) / 2;
      return out;
    }
    if (!this.path || this.phase === 'toss' || (this.phase === 'ready' && !this.second)) return null;
    return this.path.at(this.t, out);
  }

  /** Bounces, net and fence, told as they pass. */
  private hear() {
    const P = this.path;
    if (!P) return;
    while (this.seen + 1 < P.legs.length && P.legs[this.seen + 1].t <= this.t) { const l = P.legs[++this.seen], was = P.legs[this.seen - 1]; this.tell(l.why as Event['k'], -this.turn as 1 | -1, l.x, l.y, l.z, l.why === 'floor' ? abs(l.vy) / this.K.up : hypot(was.vx, was.vz)); }
  }

  /** Has the ball got away, or was it out? */
  private judge() {
    const P = this.path, K = this.K;
    if (!P) return;
    const mine = this.turn === 1, t1 = P.lands(1);
    if (P.net !== null && this.t >= P.net) { this.end(mine ? (this.mode === 'points' ? 'net' : 'mate') : 'net', this.turn); return; }
    if (this.fate === 'out' && this.t >= t1) {
      const q = P.at(t1), serve = this.n === 1, wide = abs(q.z) - K.W, long = abs(q.x) - (serve && K.id === 'tennis' ? K.S : K.L);
      this.tell('call', this.turn, q.x, 0, q.z, max(wide, long) * 100);
      this.end('out', this.turn); return;
    }
    if (this.t < P.lands(2) || (mine && this.near.stroke?.hit)) return;
    if (!mine) { this.end('wide', 1); return; }
    this.end(this.tried ?? 'missed', -1);
  }

  /** The ball is dead. `won` is who gets the point. */
  private end(why: Lost, won: 1 | -1) {
    this.near.load = null; this.plan = null;
    // An arm that is on its way goes on, but it does not hit any more.
    for (const p of [this.near, this.far]) if (p.stroke) p.stroke.hit = false;
    const serve = this.n === 1 && (why === 'net' || why === 'out');
    if (this.mode === 'points' && serve && !this.second) { // a fault
      this.second = true; this.lost = why; this.tell('fault', this.server, 0, 0, 0);
      this.n = 0; this.turn = this.server === 1 ? -1 : 1; this.eager = false; this.pause = 1.2; this.go('ready');
      return;
    }
    this.lost = serve && this.mode === 'points' ? 'double' : why;
    this.go('over');
    if (this.mode !== 'points') return;
    this.won = won; this.second = false;
    this.pts[won === 1 ? 0 : 1]++;
    const [a, b] = this.pts, total = a + b;
    this.tell('point', won, 0, 0, 0, this.n);
    // First to seven, two ahead; at 8 : 8 the next one decides.
    if ((max(a, b) >= 7 && abs(a - b) >= 2) || max(a, b) >= 9) { this.done = true; this.won = a > b ? 1 : -1; this.tell('game', this.won, 0, 0, 0); return; }
    // The serve changes after the first point, then after every two.
    this.server = (((total + 1) >> 1) & 1 ? -this.first : this.first) as 1 | -1;
  }
  /** On to the next point. */
  private next() { if (this.done || this.phase !== 'over') return; this.reset(); }
}
const LOOK: Point = { x: 0, y: 0, z: 0 };
/** For somebody who is shown where to stand: at a jog, with time to see it. */
const HINT: Skill = { v: 4, react: 0.3, pace: 0, aim: 0, err: 0, steady: 1, lob: 0, drop: 0, net: 0 };
