import { clipsReady } from '../../anim/clips';
import { DOING, drift, Sketch, type Doing as Sketched } from '../../anim/modes';
import { Mover } from '../../anim/mover';
import { B, Body } from '../../anim/rig';
import { ANKLE, pose, read } from '../../anim/solve';
import { SPAN, type V } from './keys';
import { fwd, hypot, type Doing, type P3 } from './match';
import { ease, mix, play, reads, sole } from './moves';

/** A body on the sand between and during its touches. The match says where it stands, how fast it goes and what it does; here it gets legs that stay where they
 *  are put, arms that are ready, and eyes on the ball. Everything is written into a Sketch, which the player's figure and people alike can show.
 *
 *  While the ball is in play the steps are made here: low, out of bent knees, with quick starts and stops, as sand wants them. Between the points, and for everybody
 *  who only walks and stands about, it is the walking engine (anim/mover.ts), and one goes over into the other. */

const { sin, cos, min, max, exp, abs, atan2, PI } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), wrap = (a: number) => atan2(sin(a), cos(a));

/** What the body has to do in this moment. Places are in the frame of the court, headings as in match.ts. */
export interface Stage {
  x: number; z: number; vx: number; vz: number; face: number;
  doing: Doing | null; t: number;
  /** What the eyes are on, and how tense the body is: 0 stands about, 1 waits for the ball. */
  look: P3 | null; ready: number;
  /** Has the ball in both hands, or gets it in a moment. */
  holds?: boolean;
  /** Nothing is at stake: walks and stands like anybody, in one of the styles of the walking engine. */
  calm?: boolean; style?: string;
}
/** Something to do with the hands while nothing is played: a gesture of modes.ts. */
export interface Act { f: Sketched; t: number; long: number; /** Also what the legs do. */ whole?: boolean }

/** One foot on the ground or on its way. World means the court. */
interface Foot { x: number; z: number; turn: number; /** Part of the step behind it, 1 stands. */ k: number; x0: number; z0: number; turn0: number; x1: number; z1: number; turn1: number; long: number; high: number; since: number }
const foot = (): Foot => ({ x: 0, z: 0, turn: 0, k: 1, x0: 0, z0: 0, turn0: 0, x1: 0, z1: 0, turn1: 0, long: 0.2, high: 0.05, since: 1 });

export class Athlete {
  /** The pose to show, in the frame of the body: x ahead, z to its right. */
  readonly S = new Sketch();
  private L = new Sketch(); private M = new Sketch(); private W = new Sketch();
  /** The walking engine, its share, and whether a move has had the body since. */
  private what: Doing | null = null; private since = 0; private legs = 0;
  private mover: Mover | null = null; private calm = 0; private moved = false; private fast = false;
  private feet: [Foot, Foot] = [foot(), foot()];
  private fresh = true; private side = 0; private phase = Math.random(); private clock = Math.random() * 40;
  /** Leaning and turning with a delay. */
  private lean = 0; private roll = 0; private ax = 0; private az = 0; private pvx = 0; private pvz = 0;
  /** The feet in the frame of the body: ahead, right. */
  private readonly seen: [[number, number], [number, number]] = [[0, 0], [0, 0]];
  private tw = 0; private fl = 0; private fd = 0; private crouch = 0.4; private bob = 0; private hug = 0;
  /** What keeps standing feet where they are: the difference between where a foot is and where the pose would have it, and time left of a small step that takes it away. */
  private keep = [0, 1].map(() => ({ x: 0, z: 0, X: 0, Z: 0, down: false, step: 0, high: 0 }));
  act: Act | null = null;
  /** Called at every footfall, for sand and sound: place, how hard, and which foot, 0 for the right one. */
  onstep: ((x: number, z: number, hard: number, foot: 0 | 1) => void) | null = null;
  left = false;
  constructor(readonly ph = Math.random()) {}

  /** Appear somewhere else. */
  reset() { this.fresh = true; }

  update(dt: number, q: Stage): Sketch {
    const S = this.S;
    if (this.fresh) this.begin(q);
    dt = min(dt, 0.1);
    this.clock += dt;
    // The move, and how much of the body belongs to it.
    if (q.doing !== this.what) { this.what = q.doing; this.since = 0; } this.since += dt;
    const d = q.doing, m = d ? this.timing(d, q.t) : null, w = m ? m.w * ease(0, 0.12, this.since) : 0; // one that begins late comes in quickly, not at once
    if (this.calm < 1) this.walk(dt, q, w);
    this.settle(dt, q);
    this.stroll(dt, q, w);
    this.carry(dt, q);
    if (this.act) this.gesture(dt);
    if (!d || !m || w <= 0) { this.copy(S, this.L); if (this.calm > 0.98) this.adopt(q); this.hold(dt, q, 0); this.watch(dt, q, S, 0); return S; }
    const b = d.ball, h = d.face, z = b.z - q.z, x = b.x - q.x, ahead = cos(h) * x - sin(h) * z, right = sin(h) * x + cos(h) * z, v = hypot(q.vx, q.vz);
    play(this.M, { move: d.move, t: m.t, ball: [ahead, b.y, right] as V, lift: d.lift, left: this.left });
    this.turnBy(this.M, wrap(h - q.face));
    // Somebody who still runs when he takes the ball does it with the trunk and the arms, and the legs run on.
    // The legs come into it with real steps, which need a quarter of a second, while the hands are up at once; also when somebody brakes in the middle of it.
    const runs = d.move === 'bump' || d.move === 'push' || d.move === 'set' || d.move === 'highfive', want = runs ? 1 - ease(0.5, 1.6, v) : 1;
    if (this.since <= dt) this.legs = 0;
    this.legs = runs || d.move === 'float' || d.move === 'throw' ? this.legs + clamp(want - this.legs, -dt / 0.15, dt / 0.25) : 1;
    const on = runs || this.legs < 1 ? ease(0, 1, this.legs) : 1;
    this.copy(S, this.L); mixIn(S, this.M, w, 0.05, on);
    if (w * on > 0.98 || this.calm > 0.98) this.adopt(q);
    this.hold(dt, q, w);
    this.watch(dt, q, S, w);
    return S;
  }

  /** The time inside the move, and its share. While the button is held the body waits before the end of its swing. */
  private timing(d: Doing, now: number): { t: number; w: number } {
    const A = SPAN[d.move], t = now - d.at, fade = 0.13;
    let u = t;
    if (d.held && t > A.wait) u = A.wait; else if (d.loose !== null && t < 0) { const from = min(A.wait, d.loose - d.at); u = from + ((t - (d.loose - d.at)) * -from) / max(0.02, -(d.loose - d.at)); }
    return { t: u, w: ease(A.from, A.from + fade, t) * (1 - ease(A.to - 0.2, A.to, t)) };
  }

  private begin(q: Stage) {
    this.fresh = false; this.pvx = this.pvz = 0; this.hug = q.holds ? 1 : 0;
    // Whoever appears strolling does so at once.
    this.mover = null; this.moved = false; this.calm = 0;
    if (q.calm && clipsReady()) { this.calm = 1; this.mover = this.walker(); this.S.rest(); }
    for (const i of [0, 1] as const) { const [x, z] = this.rest(q, i, 0); Object.assign(this.feet[i], { x, z, turn: q.face, k: 1, since: 1 }); }
  }
  /** Where a foot stands when nobody moves: a little apart, the left one ahead. */
  private rest(q: Stage, i: 0 | 1, wide: number): [number, number] { const s = i ? -1 : 1, [x, z] = fwd(q.face, i ? 0.1 : 0.0, s * (0.155 + 0.125 * this.crouch + wide)); return [q.x + x, q.z + z]; }

  /** Feet: they stand in the court until the body has gone on far enough, then one after the other steps to where the body will be. */
  private walk(dt: number, q: Stage, busy: number) {
    const v = hypot(q.vx, q.vz), [a, b] = this.feet;
    this.ax += ((q.vx - this.pvx) / max(dt, 1e-3) - this.ax) * (1 - exp(-12 * dt)); this.az += ((q.vz - this.pvz) / max(dt, 1e-3) - this.az) * (1 - exp(-12 * dt)); this.pvx = q.vx; this.pvz = q.vz;
    // One step takes about a third of a second, less when it goes fast; running, both feet are in the air for a moment.
    const run = clamp((v - 1.7) / 1.3), beat = mix(0.35, 0.235, clamp(v / 4));
    this.phase += dt / beat;
    for (const f of this.feet) if (f.k < 1) { // on its way
      f.k = min(1, f.k + dt / f.long);
      const e = f.k * f.k * (3 - 2 * f.k), [x1, z1] = this.land(q, f, (1 - f.k) * f.long, beat);
      f.x1 += (x1 - f.x1) * min(1, (1 - f.k) * 8 * dt + 0.02); f.z1 += (z1 - f.z1) * min(1, (1 - f.k) * 8 * dt + 0.02);
      f.x = mix(f.x0, f.x1, e); f.z = mix(f.z0, f.z1, e); f.turn = f.turn0 + wrap(f.turn1 - f.turn0) * e;
      if (f.k >= 1) { f.since = 0; if (busy < 0.5) this.onstep?.(f.x, f.z, clamp(0.25 + v / 5), f === a ? 0 : 1); }
    } else f.since += dt;
    if (busy > 0.5) return;
    // Whoever starts or turns at once leaves a foot far behind: it comes along right away.
    for (const i of [0, 1] as const) {
      const f = this.feet[i]; if (f.k < 1 || f.since < 0.04) continue;
      const [x, z] = this.rest(q, i, 0), d = hypot(f.x - x, f.z - z), o = this.feet[1 - i];
      if (d > 0.5 + 0.045 * v && !(o.k < 1 && o.k < 0.25)) { this.side = i; this.phase = 0; this.lift(q, f, i, v, beat, 2 * beat * (1 - this.duty(v))); break; }
    }
    const lost = (f: Foot, i: 0 | 1) => { const [x, z] = this.rest(q, i, 0); return hypot(f.x - x, f.z - z) + abs(wrap(f.turn - q.face)) * 0.25; }, next = a.k < 1 || b.k < 1 ? null : lost(a, 0) > lost(b, 1) ? a : b;
    if (v > 0.35 ? this.phase >= 1 && (run > 0.5 || (a.k >= 1 && b.k >= 1)) : next !== null && lost(next, next === a ? 0 : 1) > 0.15) {
      this.phase = 0;
      // Which one: sideways the leading foot goes first and the other follows, without crossing; else they take turns.
      const i: 0 | 1 = v > 0.35 ? (this.side === 0 ? 1 : 0) : next === a ? 0 : 1, f = this.feet[i];
      this.side = i;
      if (f.k < 1) return;
      this.lift(q, f, i, v, beat, v > 0.35 ? 2 * beat * (1 - this.duty(v)) : 0.24);
    }
  }
  /** A foot leaves the ground for `long` seconds. */
  private lift(q: Stage, f: Foot, i: 0 | 1, v: number, beat: number, long: number) {
    f.x0 = f.x; f.z0 = f.z; f.turn0 = f.turn; f.k = 0.001; f.turn1 = q.face + (i ? 0.12 : -0.12); f.long = long; f.high = v > 0.35 ? 0.055 + 0.055 * v : 0.05;
    const [x1, z1] = this.land(q, f, long, beat); f.x1 = x1; f.z1 = z1;
  }
  /** Share of a stride for which a foot carries. */
  private duty(v: number) { return mix(0.6, 0.34, clamp((v - 1.7) / 1.3)) - 0.02 * clamp(v - 3, 0, 1.4); }
  /** Where a foot in the air comes down: a little ahead of the body as it will be then. Who runs lands almost under himself and pushes off behind. */
  private land(q: Stage, f: Foot, left: number, beat: number): [number, number] {
    const i = f === this.feet[0] ? 0 : 1, v = hypot(q.vx, q.vz), t = left + 2 * beat * this.duty(v) * mix(0.5, 0.34, clamp((v - 1.7) / 1.3)), [fx, fz] = fwd(q.face, 1), along = v > 0.1 ? abs(fx * q.vx + fz * q.vz) / v : 0, narrow = -0.1 * clamp(v / 3) * along;
    const [x, z] = this.rest(q, i, narrow);
    return [x + q.vx * t, z + q.vz * t];
  }

  /** The body over its feet: hips low, trunk ahead, arms open; with speed it runs. */
  private settle(dt: number, q: Stage) {
    const S = this.L, p = S.rest().p, v = hypot(q.vx, q.vz), k = 1 - exp(-8 * dt), [fx, fz] = fwd(q.face, 1), [rx, rz] = fwd(q.face, 0, 1), ahead = fx * q.vx + fz * q.vz, aside = rx * q.vx + rz * q.vz, run = ease(1.6, 3.2, v);
    this.crouch += (clamp(q.ready * (1 - 0.75 * run)) - this.crouch) * (1 - exp(-6 * dt));
    this.lean += (clamp((fx * this.ax + fz * this.az) * 0.016 + ahead * 0.024, -0.22, 0.34) - this.lean) * k;
    this.roll += (clamp((rx * this.ax + rz * this.az) * 0.014 + aside * 0.02, -0.2, 0.2) - this.roll) * k;
    const c = this.crouch, still = 1 - clamp(v / 0.8), t = this.clock, sway = drift(t * 0.9, this.ph), breath = sin(t * 1.9 + this.ph * 6);
    // Which part of the step it is, for hips, shoulders and arms: 1 when the right foot is foremost.
    const C = cos(q.face), N = sin(q.face), r = this.seen[0], l = this.seen[1];
    for (const i of [0, 1] as const) { const f = this.feet[i], x = f.x - q.x, z = f.z - q.z; this.seen[i][0] = C * x - N * z; this.seen[i][1] = N * x + C * z; }
    const stride = clamp((r[0] - l[0]) / 0.75, -1, 1), fly = min(this.feet[0].k < 1 ? sin(this.feet[0].k * PI) : 0, this.feet[1].k < 1 ? sin(this.feet[1].k * PI) : 0);
    // Weight from foot to foot while waiting.
    const between = (r[1] + l[1]) / 2, mid = (r[0] + l[0]) / 2;
    this.bob += ((0.045 * fly - 0.012 * run) - this.bob) * (1 - exp(-20 * dt));
    S.hip(mix(-0.02, -0.08, c) + mid * 0.35 * still - 0.02 * run, mix(0.885, 0.775, c) + this.bob + 0.006 * breath * still, between * 0.4 * still + 0.025 * sway * c * still);
    p.lean = mix(0.04, 0.42, c) + 0.1 * run + this.lean; p.hips[1] = mix(0, 0.15, c) - 0.05 * run; p.hips[2] = this.roll * 0.4 + 0.03 * sway * still; p.chest[2] = this.roll * 0.9; p.twist = -0.2 * stride * run; p.hips[0] = 0.24 * stride * run;
    for (const i of [0, 1] as const) this.leg(S, q, i, i ? l : r, v);
    // Arms: ready in front, or swinging against the legs.
    for (const i of [0, 1] as const) {
      const s = i ? -1 : 1, sw = (i ? stride : -stride), sway2 = 0.012 * sin(t * 2.3 + i * 2 + this.ph * 9) * still;
      S.hand(i, mix(mix(0.06, 0.36, c) + sway2, 0.13 + 0.25 * sw, run), mix(mix(0.87, 0.83, c) + 0.01 * breath, 1.03 + 0.1 * sw, run), mix(s * mix(0.265, 0.215, c), s * (0.265 - 0.05 * max(0, sw)), run)); S.bend(i, mix(mix(-0.5, -0.8, c), -0.9, run), mix(mix(-0.8, -0.35, c), -0.35, run), s * mix(mix(0.45, 0.6, c), 0.35, run)); p.grip[i] = mix(0.22, 0.55, run);
    }
  }
  /** The ball before the belly, a hand on either side. */
  private carry(dt: number, q: Stage) {
    const S = this.L, p = S.p;
    this.hug += ((q.holds ? 1 : 0) - this.hug) * (1 - exp(-13 * dt));
    if (this.hug > 0.01) for (const i of [0, 1] as const) {
      const s = i ? -1 : 1, h = p.hands[i], k = this.hug; S.hand(i, mix(h[0], 0.32, k), mix(h[1], 1.0, k), mix(h[2], s * 0.15, k)); p.grip[i] = mix(p.grip[i], 0.16, k);
      S.bend(i, -0.6, -0.6, s * 0.5); if (k > 0.5) S.tips(i, 0.95, 0.25, -s * 0.05).palm(i, 0, 0.1, -s);
    }
  }
  /** Between the points legs, trunk and arms are those of the walking engine. It starts from the pose that is shown, so that no foot jumps. */
  private stroll(dt: number, q: Stage, busy: number) {
    // In a rally it only takes over in a run straight ahead; how to get going and how to stop in sand is done here.
    const v = hypot(q.vx, q.vz), [fx, fz] = fwd(q.face, 1), ahead = fx * q.vx + fz * q.vz;
    this.fast = ahead > (this.fast ? 2.5 : 3.1) && ahead > 0.85 * v;
    const on = (!!q.calm || this.fast) && clipsReady();
    if (!on && this.calm <= 0) return;
    const M = (this.mover ??= this.walker()), g = M.go;
    g.x = q.x; g.y = 0; g.z = q.z; g.yaw = q.face - PI / 2; g.vx = q.vx; g.vy = 0; g.vz = q.vz; g.ground = true; g.style = q.style ?? 'plain';
    if (busy > 0.98) this.moved = true;
    else if (this.moved || this.calm <= 0) { this.moved = false; pose(NOW, this.S.p); M.adopt(NOW); }
    M.update(dt);
    this.calm = clamp(this.calm + (on ? dt / (q.calm ? 0.35 : 0.22) : -dt / 0.2));
    written(this.W, M.body);
    mixIn(this.L, this.W, ease(0, 1, this.calm), 0, 1);
  }
  private walker() {
    const M = new Mover(Math.floor(this.ph * 1e6) + 1);
    M.onstep = (f, k, x, z) => { if (this.calm > 0.5) this.onstep?.(x, z, k, f); };
    return M;
  }

  /** One foot as the solver wants it: on the ground it rolls over its ball before it leaves, in the air the heel comes up behind. */
  private leg(S: Sketch, q: Stage, i: 0 | 1, at: [number, number], v: number) {
    const f = this.feet[i], turn = wrap(f.turn - q.face), run = clamp((v - 1.5) / 2.2);
    let heel = 0, up = 0;
    if (f.k < 1) { const k = f.k, a = sin(k * PI); up = f.high * a + 0.02 * run * a; heel = mix(0.5 + 0.55 * run, -0.18 - 0.1 * run, ease(0.35, 0.95, k)) * (v > 0.35 ? 1 : 0.4) + 0.5 * run * sin(min(1, k * 1.6) * PI) * (k < 0.63 ? 1 : 0); } else {
      const [x] = at; heel = clamp((-x - 0.06) * 2.2, 0, 0.62) * clamp(v / 1.2) + 0.12 * this.crouch * (i ? 0.6 : 1);
    }
    sole(S, i, at[0] + 0.0575 * cos(turn), at[1] - 0.0575 * sin(turn), turn, heel, up); // the place is that of the middle of the foot
  }

  /** Eyes on the ball: the head goes along, and part of the shoulders. */
  private watch(dt: number, q: Stage, S: Sketch, w: number) {
    const p = S.p, k = 1 - exp(-11 * dt);
    let left = 0, down = 0.05;
    if (q.look) { const [fx, fz] = [q.look.x - q.x, q.look.z - q.z], h = p.hip[1] + 0.72; left = wrap(atan2(-fz, fx) - q.face); down = atan2(h - q.look.y, max(0.35, hypot(fx, fz))); if (abs(left) > 2.4) left = Math.sign(left) * 2.4; }
    this.tw += (clamp(left * 0.4, -0.55, 0.55) * (1 - w) - this.tw) * (1 - exp(-7 * dt));
    p.twist += this.tw;
    this.fl += (clamp(left, -1.25, 1.25) - this.fl) * k; this.fd += (clamp(down, -1.05, 0.75) - this.fd) * k;
    p.face = clamp(this.fl, p.twist - 1.2, p.twist + 1.2); // A neck goes back only so far against the chest. The rest of the way up the back opens, and then only the eyes go on.
    const most = 0.92 - p.lean, over = max(0, -this.fd - most); p.chest[1] -= min(0.2, 0.45 * over);
    p.look = (max(this.fd, -most) - 0.35 * p.lean) / 0.6;
  }

  private gesture(dt: number) {
    const a = this.act!, S = this.L, p = S.p;
    a.t += dt;
    const w = ease(0, 0.25, a.t) * (1 - ease(a.long - 0.3, a.long, a.t));
    if (a.t >= a.long) { this.act = null; return; }
    const M = this.M; M.rest(); a.f(M, a.t, this.ph, a.t);
    if (!a.whole) { const q = M.p; for (const i of [0, 1] as const) { const f = p.feet[i], g = q.feet[i]; g[0] = f[0]; g[1] = f[1]; g[2] = f[2]; q.toe[i] = p.toe[i]; q.out[i] = p.out[i]; } q.hip[0] = p.hip[0]; q.hip[2] = p.hip[2]; }
    mixIn(S, M, w, 0, 1);
  }

  /** While a move or the walking engine has the whole body, the feet are where it puts them; afterwards they go on from there: one in the air is on its way to its next place. */
  private adopt(q: Stage) {
    const p = this.S.p, v = hypot(q.vx, q.vz), beat = mix(0.35, 0.235, clamp(v / 4)), air = 2 * beat * (1 - this.duty(v)), high = [0, 1].map((i) => { const e = -p.toe[i]; return p.feet[i][1] - 0.115 * sin(e) - 0.045 * cos(e); });
    for (const i of [0, 1] as const) {
      const f = p.feet[i], g = this.feet[i], [x, z] = fwd(q.face, f[0] + 0.057, f[2]);
      g.x = q.x + x; g.z = q.z + z; g.turn = q.face + (i ? 1 : -1) * (p.out[i] + 0.1); g.k = 1; g.since = 1;
      if (v > 0.6 && high[i] > 0.05) { this.lift(q, g, i, v, beat, air * (high[i] > high[1 - i] ? 0.62 : 0.9)); if (high[i] > high[1 - i]) this.side = i; }
    }
    this.phase = 0.6;
  }

  /** A foot that carries does not slide: its ball stays where it came down until the pose lifts it, or until it is too far away; then it takes a small step. */
  private hold(dt: number, q: Stage, busy: number) {
    const p = this.S.p;
    for (const i of [0, 1] as const) {
      const f = p.feet[i], K = this.keep[i], e = -p.toe[i], ball = f[1] - 0.115 * sin(e) - 0.045 * cos(e), l = 0.115 * cos(e) - 0.045 * sin(e), turn = (i ? 1 : -1) * (p.out[i] + 0.1), [wx, wz] = fwd(q.face, f[0] + l * cos(turn), f[2] - l * sin(turn)), X = q.x + wx, Z = q.z + wz, lies = p.hip[1] < 0.5;
      if (K.step > 0) { K.step = max(0, K.step - dt); const u = 1 - K.step / 0.17, k = 1 - ease(0, 1, u); K.x = (K.X - X) * k; K.z = (K.Z - Z) * k; f[1] += 0.055 * sin(u * PI); K.down = false; }
      else if (ball < 0.036 && !lies) {
        if (!K.down) { K.down = true; K.X = X + K.x; K.Z = Z + K.z; if (busy > 0.5 && K.high > 0.1) this.onstep?.(K.X, K.Z, clamp(0.4 + 1.6 * K.high, 0, 1.3), i); K.high = 0; } // down from a jump
        K.x = K.X - X; K.z = K.Z - Z;
        if (hypot(K.x, K.z) > 0.17) K.step = 0.17;
      } else { K.down = false; K.high = lies ? 0 : max(K.high, ball); const k = exp(-dt * 12); K.x *= k; K.z *= k; }
      const c = cos(q.face), n = sin(q.face); f[0] += c * K.x - n * K.z; f[2] += n * K.x + c * K.z;
    }
  }

  /** A whole pose turned to the left on the spot. */
  private turnBy(S: Sketch, a: number) {
    if (abs(a) < 1e-3) return;
    const c = cos(a), s = sin(a), p = S.p, r = (v: number[] | null) => { if (!v) return; const x = v[0], z = v[2]; v[0] = c * x + s * z; v[2] = -s * x + c * z; };
    r(p.hip); for (const L of [p.hands, p.feet, p.bend, p.palm, p.tips] as (number[] | null)[][]) for (const v of L) r(v);
    p.twist += a; p.hips[0] += a * 0.58; p.face += a; p.out[0] -= a; p.out[1] += a;
  }
  private copy(a: Sketch, b: Sketch) { a.rest(); mixIn(a, b, 1, 0, 1); }
  /** Where the hands of the body are, for what it holds: ahead, up, right. */
  hand(i: 0 | 1) { return this.S.p.hands[i]; }
}

const NOW = new Body(), AX = [0, 0, 0], RT = [0, 0, 0];
/** An axis of a solved bone. */
const axis = (b: Body, i: number, x: number, y: number, z: number, o: number[]) => { const k = i * 4, [X, Y, Z, W] = [b.w[k], b.w[k + 1], b.w[k + 2], b.w[k + 3]], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x); o[0] = x + W * tx + Y * tz - Z * ty; o[1] = y + W * ty + Z * tx - X * tz; o[2] = z + W * tz + X * ty - Y * tx; return o; };
/** A solved body as a sketch, so that it can be mixed with everything else: turns of hips, back and chest, feet, elbows and hands. */
function written(S: Sketch, b: Body) {
  const p = S.rest().p; read(b, p);
  const bow = (i: number): [number, number, number] => { axis(b, i, 0, 1, 0, AX); axis(b, i, 0, 0, 1, RT); return [atan2(RT[0], RT[2]), Math.asin(clamp(AX[0], -1, 1)), atan2(AX[2], AX[1])]; }, H = bow(B.hips), P = bow(B.spine), C = bow(B.chest), tw = p.twist, a = p.lean, h = a < 0 ? 0.3 : 0.5, k = a < 0 ? 0.62 : 0.74;
  // The same shares of the trunk as `trunk` in anim/solve.ts gives them, the other way round.
  p.hips[0] = H[0] - tw * 0.42; p.hips[1] = H[1] - a * h; p.hips[2] = H[2];
  p.spine[0] = P[0] - tw * 0.68 - p.hips[0]; p.spine[1] = P[1] - a * k - p.hips[1] * 0.5; p.spine[2] = P[2] - p.hips[2] * 0.15;
  p.chest[0] = -p.spine[0]; p.chest[1] = -p.spine[1]; p.chest[2] = C[2] - p.spine[2];
  for (const i of [0, 1] as const) {
    // The turn of a foot from its side axis: the heel of a runner comes up so far that the toes point backwards.
    const o = i ? B.footL : B.footR; axis(b, o, 1, 0, 0, AX); axis(b, o, 0, 0, 1, RT); const turn = atan2(RT[0], RT[2]); p.out[i] = (i ? turn : -turn) - 0.1; p.toe[i] = atan2(AX[1], AX[0] * cos(turn) - AX[2] * sin(turn));
    const u = (i ? B.upperL : B.upperR) * 3, e = (i ? B.foreL : B.foreR) * 3, w = (i ? B.handL : B.handR) * 3, n = p.hands[i], [tips, palm] = reads(b, i);
    S.bend(i, b.p[e] - (b.p[u] + b.p[w]) / 2, b.p[e + 1] - (b.p[u + 1] + b.p[w + 1]) / 2, b.p[e + 2] - (b.p[u + 2] + b.p[w + 2]) / 2);
    for (let c = 0; c < 3; c++) n[c] += tips[c] * 0.029 + palm[c] * 0.017;
    S.tips(i, tips[0], tips[1], tips[2]).palm(i, palm[0], palm[1], palm[2]);
  }
}

/** Part of the way from one sketch to another, written into the first. Feet that move are lifted a little. `legs` is the share of the legs in it. */
function mixIn(a: Sketch, b: Sketch, k: number, lift: number, legs: number) {
  if (k <= 0) return;
  const p = a.p, q = b.p, l = k * legs, v = (x: number[], y: number[], w = k) => { for (let i = 0; i < x.length; i++) x[i] += (y[i] - x[i]) * w; };
  for (const i of [0, 1] as const) {
    // One foot after the other: up, across and down belong together, or it would slide before and after. The farther, the higher.
    const d = hypot(q.feet[i][0] - p.feet[i][0], q.feet[i][2] - p.feet[i][2]), u = clamp(i ? l * 1.4 - 0.4 : l * 1.4), w = lift ? u : l;
    v(p.hands[i], q.hands[i]); v(p.feet[i], q.feet[i], w); v(p.shrug[i], q.shrug[i]);
    for (const n of ['toe', 'out', 'edge', 'knee'] as const) p[n][i] += (q[n][i] - p[n][i]) * w;
    // Its ball is at least so high on the way, wherever it was before: no switch that could flip in the middle of it.
    if (lift) { const e = -p.toe[i], ball = p.feet[i][1] - 0.115 * sin(e) - 0.045 * cos(e), over = 0.03 + (lift * min(1, d * 5) + 0.14 * max(0, d - 0.12)) * sin(PI * u) * (1 - ease(ANKLE + 0.03, ANKLE + 0.15, q.feet[i][1])); if (d > 0.01 && ball < over) p.feet[i][1] += over - ball; }
  }
  v(p.hip, q.hip); v(p.hips, q.hips); v(p.spine, q.spine); v(p.chest, q.chest); v(p.elbow, q.elbow); v(p.grip, q.grip); v(p.point, q.point);
  p.lean = mix(p.lean, q.lean, k); p.twist = mix(p.twist, q.twist, k); p.face = mix(p.face, q.face, k); p.look = mix(p.look, q.look, k); p.tilt = mix(p.tilt, q.tilt, k); p.seat = k < 0.5 ? p.seat : q.seat;
  for (const n of ['bend', 'palm', 'tips'] as const) for (const i of [0, 1] as const) {
    const x = p[n][i], y = q[n][i];
    if (x && y) v(x, y); else if (y && (n === 'bend' || k > 0.5)) a[n](i, y[0], y[1], y[2]); else if (x && !y && k > 0.5) p[n][i] = null;
  }
}
/** Gestures between the points. */
export const GESTURES: Record<string, (long?: number) => Act> = { clap: (long = 1.6) => ({ f: DOING.clap, t: 0, long }), cheer: (long = 1.5) => ({ f: DOING.cheer, t: 0, long, whole: true }) };
