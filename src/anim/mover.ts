/** Makes a figure walk, run, stop, turn, jump, land and stand around, out of the recordings in `clips.ts`.
 *
 *    const m = new Mover(seed);            // the seed makes people differ a little
 *    m.onstep = (foot, force, x, z) => …;  // every footfall: 0 right, 1 left; force about 0.4 for a stroll, 1 for a sprint, more for a landing
 *    each frame: fill m.go (world coordinates: where the figure is drawn, how fast it moves, whether it stands on something), then
 *    m.update(dt);                         // m.body is the pose, solved, in the frame of the figure as given; m.weight says which feet carry
 *    m.play(clip('wave'), { upper: true }) // something on top of it, or instead of it
 *
 *  How it works: hips, trunk and arms come from the recordings, mixed by speed at the same part of the stride. The feet are kept apart. A foot that lands is nailed to
 *  the ground of the world and stays there, rolling over heel and ball, until the stride lifts it; the leg is solved to reach it. So nothing slides, whatever the
 *  figure is doing above. Changes never wait: the new movement starts at once, and what the body did before dies away as an offset on top of it.
 *  A stride goes on with the way that is covered, so it cannot end by itself when there is no more way. That is why the engine looks where a speed leads: whoever comes to a stop
 *  stands at once, with single steps that take their own time to where the figure will come to rest (`foresee`, `change`, `standing`).
 *
 *  Nothing here keeps state in `m.body`: whoever wants may bend it further after `update`. */
import { clip, type Motion } from './clips';
import { HEEL, leg, roll, TIP, toes } from './foot';
import { FOOT, footAt, feetFor, feetOfBody, levelOf, Mix, moveOf, PASSING, STYLES, TOP, type Passing, type Style } from './gait';
import { trunk } from './sway';
import { after, before, clamp, ease, frac, fromVec, hypot, mul, mulBy, mulInv, soft, spin, sway3, toVec, toward, wrap } from './quat';
import { B, Body, LEG } from './rig';
import { pose, stand } from './solve';
import { born, feel, sum, WAY, WAYS, type Feel } from './ways';

export interface Go {
  /** Where the figure is drawn: its feet are at height `y`. */
  x: number; y: number; z: number;
  /** 0 faces north (-z), positive turns left, like the player. */
  yaw: number;
  vx: number; vy: number; vz: number;
  /** Standing on something. */
  ground: boolean;
  /** Height of the ground at a point of the world, or null where there is none. Without it the ground is flat at `y`. */
  floor: ((x: number, z: number) => number | null) | null;
  /** A name from `STYLES`. */
  style: string;
  /** Right and left hand: 1 is busy and does not swing. */
  hands: [number, number];
  /** Where to look, relative to where the figure faces: left and up are positive. */
  look: { yaw: number; pitch: number } | null;
  /** Music to walk to: feet land on the beat, as far as the speed lets them. Null walks as it likes. */
  beat: Beat | null;
  /** What ground, weather and the day do to somebody: see ways.ts. Changes come in slowly by themselves. */
  readonly feel: Feel;
}
/** Where the music is. `at` counts strides, two beats each: the right foot lands at whole numbers, the left one half way between. `rate` is strides a second.
 *  `mark` is for whoever stands: how high the feet are lifted on the spot, in metres; 0 stands still. */
export interface Beat { at: number; rate: number; mark: number }
export interface Play {
  /** Piece of the move, in seconds. */
  from?: number; to?: number;
  speed?: number;
  /** Seconds to get into it and out of it. */
  fade?: number; out?: number;
  /** Only trunk, head and arms; hips and legs go on walking. */
  upper?: boolean;
  /** Left and right swapped. */
  mirror?: boolean;
  /** Stay in the last pose until `stop`. */
  hold?: boolean;
  /** Called when it is over. */
  done?: () => void;
}

const { sin, cos, abs, min, max, sqrt, exp, atan2, PI, floor: down } = Math;
const HIP = LEG.half, LONG = LEG.thigh + LEG.shin, UP = LEG.ankle;
/** A leg gets softer near its full length: the last centimetre costs more and more, so that no knee snaps straight. `d` is a part of the length;
 *  someone who stands still (`firm` 1) stretches the leg that carries more than someone who walks (0). */
/** Hip to ankle when a leg is folded as far as it goes. */
const TIGHT = 0.33;
const reach = (d: number, firm: number) => { const a = 0.985 + 0.0065 * firm, b = 0.0138 - 0.0062 * firm; return d <= a ? d : a + b * (1 - exp(-(d - a) / b)); };

/** One foot and what it is doing. Places are where the ankle of a level foot would be, heights those of the sole. */
class Foot {
  /** Nailed to the ground of the world. */
  down = true;
  X = 0; Y = 0; Z = 0; yaw = 0;
  /** Slope of the ground under it, toes up. */
  tilt = 0;
  /** And sideways, its right edge up. */
  cant = 0; C0 = 0; C1 = 0;
  /** It has just come down between two pictures: so much of the way is still to be seen. */
  hover = 0;
  /** This moment in the frame of the figure: along, up, side; roll over heel (+) or ball (-); turn; toes; knee. */
  readonly now = new Float64Array(FOOT);
  /** What was left of the difference between where it was and where the movement wanted it when it changed: along, up, side, turn, roll, toes, knee. It dies away on the way. */
  readonly e = new Float64Array(9);
  /** Part of the way through the air at which that was, and where it is now. */
  from = 0; way = 1;
  /** It had to let go before its time, at this part of the stride since it landed: its swing began then. -1: it did not. */
  early = -1;
  /** It has come down a little before the stride says so, and stays. */
  soon = false;
  /** A single step: time gone and time it takes. 0: it follows the stride. */
  t = 0; T = 0;
  yaw0 = 0;
  /** Where it left the ground and where it will stand, in the world: place, height, slope. `known`: 0 not asked yet, 1 smooth ground, 2 there are edges. */
  X0 = 0; Z0 = 0; Y0 = 0; T0 = 0; X1 = 0; Z1 = 0; Y1 = 0; T1 = 0; known: 0 | 1 | 2 = 0;
  /** The place the stride alone would have led to when that was asked, and how high it goes over what is between. */
  nx = 0; nz = 0; high = 0;
  /** How far from its place a single step has left it, in the measure of `standing`: at an edge it cannot always get where it would like to be, and must not try for ever. -1: it has just come down. */
  content = 0;
  /** Onto a step: 1 up, -1 down, 0 level ground. Up it lands flat, down on the ball. */
  step = 0;
  /** What is left of the last change of plan: east, up, south; and the way it is shifted now. */
  cx = 0; cy = 0; cz = 0; dx = 0; dy = 0; dz = 0;
  /** The leg could not reach it any more. */
  torn = false;
  /** How far it was rolled in the last picture, and how much of that was the leg asking for a higher heel. */
  roll = 0; lift = 0;
  since = 1;
  /** Seconds since the movement it goes along with has changed; -1 while it goes along with none. */
  calm = -1;
  /** Where it was in the last picture and how fast that went: east, up, south, roll. A single step starts with that speed. */
  px = 0; py = 0; pz = 0; pr = 0; vx = 0; vy = 0; vz = 0; vr = 0; sx = 0; sy = 0; sz = 0; sr = 0;
  /** This step stops the figure, so hard (0 to 1). And it stands so far from its usual spot then: east and south. */
  brake = 0; ax = 0; az = 0;
  /** How far it is turned into the bend. */
  bend = 0;
  /** This step only comes down where the stride led it; from there it closes up later. */
  touch = false;
  /** This step began in the air. How far the heel comes up in it. */
  flew = false; kick = 0.62;
  /** How high it is lifted on the spot, to music. */
  mark = 0;
  /** And over an edge the figure has stepped off. */
  over = 0;
  /** The first step out of standing. */
  first = false;
  /** Toes up, as they were when the step began: it lands on its heel if it was going to. */
  heel = 0;
}

let count = 0;
export class Mover {
  readonly go: Go = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, ground: true, floor: null, style: 'plain', hands: [0, 0], look: null, beat: null, feel: feel() };
  readonly body = new Body();
  /** Right and left foot: 0 in the air, 1 carries everything. */
  readonly weight: [number, number] = [0.5, 0.5];
  onstep: ((foot: 0 | 1, force: number, x: number, z: number) => void) | null = null;
  /** What it is doing, for whoever needs to know. */
  mode: 'stand' | 'move' | 'air' = 'stand';
  running = false;
  /** Somebody else moves the figure and gives it its full speed at once, as most people are moved. The player gets there within a tenth of a second, and the first moment of that tells where it leads. */
  led = false;
  /** Now and then it does something small on the way, too: for the player. Everybody else is told by somebody who sees the street. */
  idles = false;
  /** Part of the stride. */
  phase = 0;
  /** How far a travelling move has carried the figure in this frame: east, south, turn to the left. Whoever plays one adds it to the figure's place. */
  readonly carried: [number, number, number] = [0, 0, 0];

  // ---- who it is ----
  private readonly pace: number; private readonly wide: number; /** How wide it stands, against actors, who plant themselves. */ private readonly near: number; /** One foot a little ahead, and the other one turned out: nobody stands like two bricks side by side. */ private readonly stagger: number; private readonly turned: number; private readonly lead: 0 | 1;
  /** Numbers of ways.ts: who somebody is, what all of it comes to today, and how much of that has come in so far. `own` may be changed by whoever makes the figure. */
  readonly own: Float32Array; private readonly goal = new Float32Array(WAYS); private readonly way = new Float32Array(WAYS);
  private seed: number;

  // ---- what it was doing ----
  private fresh = true;
  private X = 0; private Y = 0; private Z = 0; private yaw = 0;
  /** Where the body faces; follows the figure's yaw as fast as a body can. */
  private face = 0; private spin = 0; /** Its sine and cosine, wanted for every place of a foot. */ private fs = 0; private fc = 1;
  /** How long its strides are, against those of the recordings: the person, and the hill. */
  private gain = 1;
  private f = 0; private s = 0; private af = 0; private as = 0; private om = 0;
  private dir = 0; private dirV = 0; private back = false;
  /** Height of the ground it jumped from, and how near the next one is (0 to 1). */
  private left = NaN; private hope = 0; private flap = 0;
  private airT = 0; private vyWas = 0; private vy0 = 0; private one = false; private flip = false;
  /** Speed that the stride is made for; follows the real one. */
  private quick = 0;
  /** It is coming to a stop, for so many seconds, and this is where it will stand: east and south. */
  private halt = false; private haltT = 9; private endX = 0; private endZ = 0; private ux = 0; private uz = 0; private uu = 0;
  /** Speed that was gone from one picture to the next: the body swings on with it for a moment. */
  private lostX = 0; private lostZ = 0;
  private still = 0; private idleT = 0; private next = 9; private clock = 0;
  private readonly feet = [new Foot(), new Foot()] as const;
  private readonly mix = new Mix();

  /** Speed that was gained, lost and turned aside a moment ago, m/s, from the speed `gx`, `gz` that follows the real one; and what of that the body shows, 0 to 1. The game changes speeds within
   *  a tenth of a second. A body works at it for longer: it leans into a start, tips its hips back and curls over them to stop, and goes down to turn. */
  private gx = 0; private gz = 0; private gained = 0; private lost = 0; private aside = 0; private drive = 0; private brake = 0; private brakeV = 0; private dig = 0;
  /** Standing on one leg more than on the other: where the hips are (1 right, -1 left), how fast, where they are going, and seconds until they go somewhere else. */
  /** After a stop it goes on over the toes and comes back, once and a little more: how far, how fast, and which way that was. */
  private rock = 0; private rockV = 0; private rockD = 0;
  private uneven = 0;
  /** How steep the way is: 0.5 is half a metre up for every metre. */
  get slope() { return this.grade; }
  /** The foot that carries, in the world: where it stands and how it is turned. Null while both are in the air. */
  get foothold(): { X: number; Y: number; Z: number; yaw: number } | null { const [R, L] = this.feet, a = R.down ? this.weight[0] : -1, b = L.down ? this.weight[1] : -1; return a < 0 && b < 0 ? null : a >= b ? R : L; }
  private hip0 = 0; private hipV = 0; private hipTo = 0; private hipT = 3;
  /** How it stands now, and for how long; what it did last when it had nothing to do. */
  private stance = ''; private stanceT = 20; private readonly lately = ['', '', '', '', ''];

  // ---- things that follow with a delay: value and speed ----
  private lean = 0; private leanV = 0; private bank = 0; private bankV = 0; private squat = 0; private squatV = 0; private hurt = 0; private push = 0; private pushV = 0; private hang = 0; private hangV = 0; private sit = 0; private sitV = 0;
  private lookY = 0; private lookYV = 0; private lookP = 0; private lookPV = 0; private glance = 0; private glanceT = 2; private grade = 0; private jolt = 0; private breath = 0; private work = 0; private shift = 0;

  // ---- the pose, in the frame of `face` ----
  private readonly hips = new Float32Array(3); private readonly q = new Float32Array(TOP * 4);
  /** What the upper body showed last, and what is left of the last change: turns as vectors, their speeds, and the hips. */
  private readonly last = new Float32Array(TOP * 4); private readonly before2 = new Float32Array(TOP * 4); private readonly lastHips = new Float32Array(3);
  private readonly o = new Float64Array(TOP * 3 + 3); private readonly ov = new Float64Array(TOP * 3 + 3); private settle = 18; private lively = false;
  private readonly tmp = new Body(); private readonly tmpTop = this.tmp.q.subarray(0, TOP * 4); private readonly t2 = new Body();

  private act: { m: Motion; o: Play; t: number; w: number; out: boolean; from: number; to: number; own: boolean } | null = null;

  constructor(seed = ++count) {
    this.seed = (seed * 7919 + 13) >>> 0 || 1;
    const r = () => this.rnd();
    for (let i = 0; i < 3; i++) r();
    this.pace = 0.95 + 0.1 * r(); this.wide = 0.92 + 0.22 * r(); this.near = 0.36 + 0.36 * this.wide; { const a = this.wide * 37.7, b = this.wide * 91.3; this.stagger = 0.055 * (a - down(a)); this.turned = 0.3 * (b - down(b)); } this.lead = r() < 0.5 ? 0 : 1; this.own = born(r);
    this.idleT = r() * 9; this.clock = r() * 20; this.next = 5 + r() * 14; this.phase = r(); this.glanceT = 1 + 4 * r();
  }
  private rnd() { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }

  /** Start again where `go` is: after a teleport, or when somebody appears. */
  reset() { this.fresh = true; }

  /** Start again from a body that something else has put into its pose: on a chair, on a bicycle, at bat. `b` is solved, in the frame of the figure as `go` will place it
   *  at the next `update`. Feet that are on the ground stay there, everything else flows from that pose into what it does now. */
  adopt(b: Body) { (this.given ??= new Body()).copy(b); this.taken = true; this.fresh = true; }
  private given: Body | null = null; private taken = false;

  /** Do something on top of standing and walking, or instead of it. */
  play(m: Motion, o: Play = {}) { this.start(m, o, false); }
  private start(m: Motion, o: Play, own: boolean) {
    const from = o.from ?? 0, to = o.to ?? m.length;
    if (own && m.loop) o = { ...o, to }; // once round, or nothing else would ever come after it
    if (this.act && !this.act.out) this.keep(1, 16);
    this.act = { m, o, t: from, w: 0, out: false, from, to, own };
  }
  /** End what was played, within `fade` seconds. */
  stop(fade?: number) { const a = this.act; if (a && !a.out) { a.out = true; if (fade !== undefined) a.o = { ...a.o, out: fade }; } }
  /** Catch a toe (above 0) or slip (below 0), by up to 1: a lurch, arms out, two or three short steps, and on. Where the figure goes stays the business of whoever leads it. */
  trip(force = 1) { this.lurch = clamp(this.lurch + force, -1, 1); this.leanV += (force > 0 ? 3.4 : 2.6) * force; this.squatV -= 1.1 * abs(force); }
  /** Arms out after a landing; which foot comes first in this jump, how far before the other it comes down, and which of the ways to jump it is. */
  private landed = -9; private arms0 = 0; /** One hand goes toward the ground after a deep fall. */ private prop0 = 0; private lead2: 0 | 1 = 0; private apart = 0; private leapKind = 0;
  private lurch = 0; private reel = 0;
  /** Seconds since a hand left the place behind the back: it goes round the hip, not through it. */
  private readonly round: [number, number] = [9, 9];
  /** How much it is busy with not falling, 0 to 1. */
  get unsteady() { return min(1, abs(this.reel)); }
  /** Is a move being played? */
  get playing(): Motion | null { return this.act && !this.act.own ? this.act.m : null; }
  /** And how many seconds of it have gone by. */
  get played() { return this.act && !this.act.own ? this.act.t : 0; }

  // ---- frames ----
  // The body is worked out in a frame at the figure's place that faces `face`: x ahead, z to the right.
  private wx(a: number, b: number) { return this.go.x - this.fs * a + this.fc * b; }
  private wz(a: number, b: number) { return this.go.z - this.fc * a - this.fs * b; }
  /** Height of the ground at a place. What no stairs or hill could lead to, a wall or a hole, counts as level. */
  private ground(x: number, z: number) { const g = this.go, h = g.floor ? g.floor(x, z) : null; if (h === null) return g.y; const d = 0.5 + 0.9 * hypot(x - g.x, z - g.z); return abs(h - g.y) > d ? g.y : h; }

  /** One frame. Much in here hangs on springs that need short steps, or they swing up without end: a slow frame is walked through in several. */
  update(dt: number): Body {
    const g = this.go, n = min(3, Math.ceil(dt / 0.034));
    if (dt <= 0) return this.body;
    dt = min(dt, 0.1);
    this.foresee(dt);
    const { x, y, z, yaw } = g, { X, Y, Z } = this, turn = wrap(yaw - this.yaw);
    if (n < 2 || this.fresh || hypot(x - X, z - Z) > 1.2 + 3 * hypot(g.vx, g.vz) * dt || abs(y - Y) > 2.5 + abs(g.vy) * dt * 3) return this.advance(min(dt, 0.034));
    let a = 0, b = 0, c = 0;
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      if (i < n) { g.x = X + (x - X) * k; g.y = Y + (y - Y) * k; g.z = Z + (z - Z) * k; g.yaw = yaw - turn * (1 - k); } else { g.x = x; g.y = y; g.z = z; g.yaw = yaw; }
      this.advance(dt / n);
      a += this.carried[0]; b += this.carried[1]; c += this.carried[2];
    }
    this.carried[0] = a; this.carried[1] = b; this.carried[2] = c;
    return this.body;
  }
  /** Is it coming to a stop? The game lets speeds run out toward what the keys say, `EASE` a second, so two pictures tell where they lead; somebody who is led along a way just stops.
   *  A stride goes on with the way that is covered. When there is no more way, a foot in the air would hang there: it has to know before. */
  private foresee(dt: number) {
    const g = this.go, e = exp(-EASE * dt), { ux, uz } = this, was = hypot(ux, uz), v = hypot(g.vx, g.vz), end = hypot(g.vx - ux * e, g.vz - uz * e) / (1 - e);
    this.ux = g.vx; this.uz = g.vz;
    if (!g.ground || this.mode === 'air' || this.fresh) { this.halt = false; return; }
    const dead = v < 0.05 && was > 0.3 && was > this.uu * 0.85, k = dead ? min(1, 1.6 / was) : 0; this.lostX = ux * k; this.lostZ = uz * k; this.uu = was;
    if (this.halt) this.halt = v > 0.05 && v < was + 0.02 && end < max(0.6, 0.15 * was);
    else if (this.mode === 'move') this.halt = v < 0.05 ? was < 0.05 || dead : was > 0.34 && v < was && end < max(0.25, 0.07 * was);
    const left = this.halt ? dt / (1 / e - 1) : 0;
    this.endX = g.x + g.vx * left; this.endZ = g.z + g.vz * left;
  }
  private advance(dt: number): Body {
    const g = this.go; if (dt !== DIE.dt) dies(dt);
    const jump = hypot(g.x - this.X, g.z - this.Z), far = jump > 1.2 + 3 * hypot(g.vx, g.vz) * dt || abs(g.y - this.Y) > 2.5 + abs(g.vy) * dt * 3;
    if (this.fresh || far) this.begin();
    this.clock += dt;
    const style = STYLES[g.style] ?? STYLES.plain;

    // Turning: the body follows the figure, but not faster than a body turns.
    const om = wrap(g.yaw - this.yaw) / dt, behind = wrap(g.yaw - this.face), v0 = hypot(g.vx, g.vz);
    this.om += (clamp(om, -9, 9) - this.om) * (1 - DIE.a);
    if (this.mode === 'stand' && v0 < 0.3) this.spin = this.turnStanding(behind, dt);
    else { const w = 17, want = clamp(behind * w, -13, 13); this.spin += (want - this.spin) * (1 - DIE.b); if (this.spin * behind < 0) this.spin *= 0.5; }
    const d = clamp(this.spin * dt, -abs(behind), abs(behind)) || 0;
    this.face = wrap(this.face + d); this.fs = sin(this.face); this.fc = cos(this.face);

    // Speed ahead and to the right, and how it changes.
    const S = this.fs, C = this.fc, f = -g.vx * S - g.vz * C, s = g.vx * C - g.vz * S, v = hypot(f, s), k = 1 - DIE.c;
    if (g.ground) { this.af += (clamp((f - this.f) / dt, -45, 45) - this.af) * k; this.as += (clamp((s - this.s) / dt, -45, 45) - this.as) * k; } else { this.af *= 1 - k; this.as *= 1 - k; }
    this.f = f; this.s = s;
    this.carried[0] = this.carried[1] = this.carried[2] = 0;

    this.labour(dt);

    // The hill it walks on, from how its own height changes. What comes suddenly, like a curb, the hips take up slowly.
    if (g.ground && this.mode !== 'air') {
      const dy = g.y - this.Y, run = v * dt;
      this.grade += ((run > 0.003 ? clamp(dy / run, -0.9, 0.9) : 0) - this.grade) * (1 - (run > 0.003 ? DIE.r7 : DIE.r4));
      this.jolt = clamp(this.jolt - dy + this.grade * run, -0.35, 0.35) * DIE.r11;
    } else { this.grade *= DIE.r6; this.jolt *= DIE.r11; }

    // What to do.
    const was = this.mode;
    if (g.ground) this.airT = 0; else this.airT += dt;
    if ((this.wayT -= dt) < 0) { // ten times a second is enough
      const G = this.goal, w = this.way; sum(G, this.own, style.way, g.feel, this.running, 0.8 * ease(this.work, 0.55, 0.95), was === 'stand');
      if (this.new) { w.set(G); this.new = false; this.wayT = 0.1 * this.rnd(); } else { const e = 1 - exp((this.wayT - 0.1) * 2.5); this.much = 1 + 0.6 * clamp(w[WAY.sway], -0.5, 0.8) + 0.16 * sin(this.clock * 0.71) + 0.12 * sin(this.clock * 1.63); /* no stride is quite like the last one */ for (let i = 0; i < WAYS; i++) w[i] += (G[i] - w[i]) * e; this.wayT = 0.1; }
    }
    const flying = !g.ground && (g.vy > 1.2 || this.airT > 0.09 || was === 'air'), full = this.act && !this.act.o.upper && !this.act.out ? this.act : null;
    this.still = v < (was === 'move' ? 0.22 : 0.34) ? this.still + dt : 0;
    const mode = flying ? 'air' : this.halt || this.still > (was === 'move' ? 0.05 : 0) || (full && v < 0.3) ? 'stand' : 'move';
    this.haltT += dt;
    if (this.act?.own && (this.act.o.upper ? mode === 'air' || v > 6 || g.beat : mode !== 'stand') || this.act?.own && g.hands[0] + g.hands[1] > 0) this.stop(0.18);
    if (this.idles && mode === 'move') this.passing(dt, v);
    if (full && !full.own && !full.o.hold && mode === 'move' && v > 0.6 && !full.m.root) this.stop(0.2);
    const later = this.later; this.later = 0;
    if (mode !== was) this.change(was, mode, v, style);
    else if (later) this.keep(0, later);
    else if (mode === 'air' && g.vy > 1.2 && g.vy > this.vyWas + 3) { // off again in the picture in which it came down, as with the key held: it has landed all the same, only nobody told
      const hit = max(0, -this.vyWas); this.airT = 0; this.landed = this.clock; this.change('move', 'air', v, style); this.keep(0.3, 13); this.squatV = -min(2.2, 0.4 + hit * 0.27); this.arms0 = 0.04 * hit;
      this.onstep?.(this.lead2, min(1.3, 0.4 + hit / 9), g.x, g.z);
    }
    if (mode === 'move') this.moving(dt, v, f, s, style); else if (mode === 'air') this.flying(dt, v); else this.standing(dt, style);
    this.vyWas = g.vy;
    this.firm += ((mode === 'stand' ? 1 : 0) - this.firm) * (1 - (mode === 'stand' ? DIE.r3 : DIE.r12));
    this.layers(dt, v, mode);
    this.finish(dt);
    this.deep = 0;
    this.X = g.x; this.Y = g.y; this.Z = g.z; this.yaw = g.yaw;
    return this.body;
  }

  private new = true; private wayT = 0; /** How much of the turning and dipping of the trunk there is just now. */ private much = 1;

  /** What the body does about its speed. */
  private labour(dt: number) {
    const g = this.go, e = dt / (dt + 0.05), x0 = this.gx, z0 = this.gz;
    this.gx += (g.vx - x0) * e; this.gz += (g.vz - z0) * e;
    if (g.ground && this.mode !== 'air') {
      const d = hypot(this.gx, this.gz) - hypot(x0, z0), all = hypot(this.gx - x0, this.gz - z0), dead = 1.6 * dt; // what a stride makes of a steady speed is no work
      if (d > dead) this.gained += d - dead; else if (d < -dead) this.lost -= d + dead;
      const t = all - abs(d) - 9 * dt; if (t > 0) this.aside += t; // a bend at a steady pace is no work either
    }
    const { gained, lost, aside } = this; // most of the time there is nothing
    if (gained + lost + aside + this.drive + abs(this.brake) + abs(this.brakeV) * 0.1 + this.dig < 0.01) return;
    this.gained = gained / (1 + dt / 0.42); this.lost = lost / (1 + dt / 0.2); this.aside = aside / (1 + dt / 0.24);
    const k = dt / (dt + 0.065);
    this.drive += (1 - exp(-gained / 6) - this.drive) * k; this.brakeV += ((1 - exp(-lost / 4.5) - this.brake) * 190 - this.brakeV * 16) * dt; this.brake += this.brakeV * dt; /* a spring: whoever has stopped comes up out of it, a little too far, and settles; nobody melts upward */ this.dig += (1 - exp(-aside / 6) - this.dig) * k;
  }

  /** Appear: both feet down, nothing left of before. */
  private begin() {
    const g = this.go;
    this.fresh = false; this.new = true; this.later = 0; this.wayT = 0; this.tread = this.ahead0 = this.upon = 0; this.gx = g.vx; this.gz = g.vz; this.prop0 = this.lurch = this.reel = this.arms0 = this.gained = this.lost = this.aside = this.drive = this.brake = this.brakeV = this.dig = this.hip0 = this.hipV = this.hipTo = 0; this.face = this.yaw = g.yaw; this.fs = sin(g.yaw); this.fc = cos(g.yaw); this.spin = this.om = 0;
    const S = sin(g.yaw), C = cos(g.yaw);
    this.f = -g.vx * S - g.vz * C; this.s = g.vx * C - g.vz * S; this.quick = hypot(g.vx, g.vz); this.drop = 0;
    this.af = this.as = this.lean = this.leanV = this.bank = this.bankV = this.squat = this.squatV = this.hurt = this.push = this.pushV = this.blow = this.hang = this.hangV = this.sit = this.grade = this.jolt = this.dir = this.dirV = this.ox = this.oz = 0;
    this.o.fill(0); this.ov.fill(0); this.lively = false; this.back = false; this.still = 0; this.airT = 0;
    this.X = g.x; this.Y = g.y; this.Z = g.z;
    this.mode = !g.ground && abs(g.vy) > 1 ? 'air' : hypot(g.vx, g.vz) > 0.34 ? 'move' : 'stand';
    const style = STYLES[g.style] ?? STYLES.plain; this.running = this.quick > style.up; this.vy0 = 6;
    this.mix.set(this.running ? style.run : style.walk, max(0.3, this.quick)); // there is always a gait: whatever comes first may ask for it
    for (let i = 0; i < 2; i++) { const F = this.feet[i], z = (i ? -0.1 : 0.1) * this.wide; F.now.fill(0); F.now[7] = 1; F.since = 1; F.content = 0; F.T = 0; F.known = 0; F.torn = false; F.e.fill(0); { const back = i === this.lead ? 0 : this.turned; this.nail(F, back ? -this.stagger : this.stagger, z, i ? 0.13 + back : -0.13 - back); } if (this.mode !== 'stand') { this.off(F); F.X1 = F.X0; F.Z1 = F.Z0; F.cx = F.cy = F.cz = F.dx = F.dz = F.from = 0; F.way = 1; F.early = -1; F.down = false; } } // one that is in the air left the ground here, not at the level of the lake
    if (this.taken && this.given) this.inherit(this.given);
  }

  /** The body as it was given is what was shown last. */
  private inherit(b: Body) {
    this.taken = false;
    const g = this.go;
    this.deep = max(0, 0.88 - b.hips[1]);
    if (this.mode === 'move') this.mode = 'stand'; // and off it goes, with the free foot first
    this.last.set(b.q.subarray(0, TOP * 4)); this.before2.set(this.last); this.lastHips.set(b.hips);
    this.keep(0, 13);
    const f = feetOfBody(b, this.two);
    for (let i = 0; i < 2; i++) {
      const F = this.feet[i], n = F.now;
      for (let e = 0; e < FOOT; e++) n[e] = f[i * FOOT + e];
      const low = n[1] + g.y - this.ground(this.wx(n[0], n[2]), this.wz(n[0], n[2]));
      F.down = false; F.torn = false; F.known = 0; F.calm = -1; F.since = 1; F.T = 0; F.from = 0; F.tilt = F.cant = 0;
      if (this.mode === 'stand' && low < 0.045 && abs(n[3]) < 0.5) { const r = n[3], t = n[8]; this.nail(F, n[0], n[2], this.turnOf(F)); n[3] = r; n[8] = t; } else if (this.mode === 'stand' && hypot(g.vx, g.vz) > 0.34) this.stepTo(F, 0.22); // taken over in the middle of a stride: the foot in the air goes on from where it is
      const J = i * 3, o = (i ? B.thighL : B.thighR) * 3; for (let e = 0; e < 3; e++) this.joint[J + e] = b.p[o + e];
    }
  }
  private readonly two = new Float64Array(FOOT * 2);

  /** Put a foot on the ground at a place of the figure's frame. */
  private nail(F: Foot, a: number, b: number, turn: number) {
    F.X = this.wx(a, b); F.Z = this.wz(a, b); F.yaw = wrap(this.face + turn); F.down = true; F.soon = false; F.hover = 0; F.bend = 0; F.T = 0; F.since = 0; F.torn = false; F.calm = 0;
    if (F.known) { F.Y = F.Y1; F.tilt = F.T1; F.cant = F.C1; } else { this.look4(F.X, F.Z, F.yaw); F.Y = SPOT[2]; F.tilt = SPOT[3]; F.cant = SPOT[4]; }
    F.known = 0;
  }
  /** How a foot stands best near a place: SPOT gets how far to move it (east, south), the height and the slope, along the foot and across. True if there are edges.
   *  `left`: seconds until it stands there; the body will be farther by then, and a leg only reaches so far. Without it the foot stays where it is. */
  private look4(X: number, Z: number, yaw: number, left = -1) {
    const g = this.go;
    SPOT[0] = SPOT[1] = SPOT[3] = SPOT[4] = 0; SPOT[2] = g.y;
    if (!g.floor) return false;
    const fx = -sin(yaw), fz = -cos(yaw), n = STEPS.length;
    let edge = false;
    for (let i = HEEL0; i <= HEEL0 + 6; i++) { STEPS[i] = this.ground(X + fx * (AT0 + i * GAP), Z + fz * (AT0 + i * GAP)); if (i > HEEL0 && abs(STEPS[i] - STEPS[i - 1]) > 0.05) edge = true; }
    if (!edge) { const d = STEPS[HEEL0 + 6] - STEPS[HEEL0]; SPOT[3] = atan2(d, 6 * GAP); let hump = 0; for (let i = 1; i < 6; i++) hump = max(hump, STEPS[HEEL0 + i] - STEPS[HEEL0] - (d * i) / 6); SPOT[2] = STEPS[HEEL0] + d * 0.25 + hump; /* a sole is straight: it lies on what is highest */ { const x = X + fx * 0.06, z = Z + fz * 0.06, c = this.ground(x - fz * 0.05, z + fx * 0.05) - this.ground(x + fz * 0.05, z - fx * 0.05); SPOT[4] = abs(c) < 0.05 ? c * 10 : 0; } if (left < 0 || abs(SPOT[2] - g.y) < 0.12) return false; }
    if (left < 0) { let hi = -1e9; for (let i = 0; i <= 6; i++) hi = max(hi, STEPS[HEEL0 + i]); SPOT[2] = hi; return true; }
    // Steps: the nearest place where all of the sole is on one of them, or else most of it on the higher one, and that a leg can reach.
    for (let i = 0; i < n; i++) if (i < HEEL0 || i > HEEL0 + 6) STEPS[i] = this.ground(X + fx * (AT0 + i * GAP), Z + fz * (AT0 + i * GAP));
    const bx = g.x + g.vx * left, bz = g.z + g.vz * left, base = (this.ground(bx + fx * 0.15, bz + fz * 0.15) + this.ground(bx - fx * 0.15, bz - fz * 0.15)) / 2;
    let best = 99, at = 0, jumps = false;
    for (let i = 1; i < n; i++) if (abs(STEPS[i] - STEPS[i - 1]) > 0.05) jumps = true;
    if (!jumps) return false;
    for (let o = -HEEL0; o + HEEL0 + 6 < n; o++) {
      let hi = -1e9, lo = 0;
      for (let i = 0; i <= 6; i++) hi = max(hi, STEPS[HEEL0 + o + i]);
      for (let i = 0; i <= 6; i++) if (STEPS[HEEL0 + o + i] < hi - 0.04) lo += i > 3 ? 3 : 1;
      const d = hypot(X + fx * o * GAP - bx, Z + fz * o * GAP - bz), need = hypot(d, 0.76 - hi + base), cost = abs(o) * 0.3 + lo + max(0, need - 0.86) * 70 + max(0, hi - base - 0.36) * 40;
      if (cost < best) { best = cost; at = o; SPOT[2] = hi; }
    }
    SPOT[0] = fx * at * GAP; SPOT[1] = fz * at * GAP; SPOT[3] = SPOT[4] = 0;
    return true;
  }

  /** Leave the ground: from here to somewhere. */
  private off(F: Foot) {
    const n = F.now;
    if (F.down || (F.torn && !F.known)) { F.X0 = F.X; F.Z0 = F.Z; F.Y0 = F.Y; } else { const Y = F.known === 2 ? rise(F.Y0, F.Y1, this.along(F)) : NaN; F.X0 = this.wx(n[0], n[2]); F.Z0 = this.wz(n[0], n[2]); F.Y0 = Y === Y ? Y : this.ground(F.X0, F.Z0); }
    F.T0 = F.tilt; F.C0 = F.cant; F.Y1 = F.Y0; F.T1 = F.C1 = 0; F.known = 0; F.high = F.cx = F.cy = F.cz = F.dx = F.dz = 0; F.dy = F.Y0;
  }
  /** Part of the way over the ground that a foot has behind it. */
  private along(F: Foot) {
    const n = F.now, x = this.wx(n[0], n[2]) - F.X0, z = this.wz(n[0], n[2]) - F.Z0, dx = F.X1 - F.X0, dz = F.Z1 - F.Z0, d = dx * dx + dz * dz;
    return d > 1e-4 ? clamp((x * dx + z * dz) / d, 0, 1) : 1;
  }
  /** Take a foot at `now`, which goes to a place of the world by itself, over the real ground: choose where it stands, go round edges, land at the right height.
   *  `p` is the part of its time, `left` the seconds that remain, `yaw` how it will be turned. */
  private over(F: Foot, X: number, Z: number, yaw: number, p: number, left: number, dt: number) {
    const g = this.go, n = F.now;
    if (!g.floor) { F.Y1 = g.y; F.dy = F.Y0 + (g.y - F.Y0) * ease(p, 0.1, 0.95); n[1] += F.dy - g.y; F.tilt = F.T0 * (1 - ease(p, 0, 0.5)); F.cant = 0; return; }
    const far = F.known ? hypot(X - F.nx, Z - F.nz) : 9;
    let plan = false;
    if (!F.known || (F.known === 1 ? far > 0.03 : far > 0.13 && p < 0.72)) {
      let edge = this.look4(X, Z, yaw, left);
      F.nx = X; F.nz = Z; F.X1 = X + SPOT[0]; F.Z1 = Z + SPOT[1]; if (this.tread) { const v = hypot(g.vx, g.vz) || 1; this.ahead0 = (SPOT[0] * g.vx + SPOT[1] * g.vz) / v; } F.Y1 = SPOT[2]; F.T1 = SPOT[3]; F.C1 = SPOT[4];
      // How high over what lies between: a curve that clears it all, with the toes ahead and the heel behind.
      const dx = F.X1 - F.X0, dz = F.Z1 - F.Z0, fx = -sin(yaw), fz = -cos(yaw), climb = F.Y1 - F.Y0;
      let top = 0, swell = 0;
      for (let j = 1; j < 10; j++) {
        const u = j / 10, x = F.X0 + dx * u, z = F.Z0 + dz * u, a = u < 0.5 ? 0.1 + 0.16 * u : 0.2, at = this.ground(x, z), h = max(at, this.ground(x + fx * a, z + fz * a), this.ground(x - fx * 0.06, z - fz * 0.06));
        if (abs(at - F.Y0 - climb * u) > 0.045) edge = true; else swell = max(swell, (at - F.Y0 - climb * u) / sin(PI * u));
        if (j > 1) top = max(top, (h + 0.02 - rise(F.Y0, F.Y1, u)) / sin(PI * u));
      }
      F.high = edge ? min(top, climb < -0.05 ? (this.running ? 0.08 : 0.15) : 0.1 + climb * 0.35) : swell; // also over what is only a hump
      if (edge) this.flight(); else if (this.tread && p < 0.5) this.tread = 0;
      plan = F.known !== 1 || edge; F.known = edge ? 2 : 1; F.step = edge ? clamp(climb / 0.15, -1, 1) : 0;
    }
    // From the place where the stride leads to the one that was chosen, along the curve. When the plan changes, what is different dies away.
    const k = F.known === 2 ? ease(p, 0.05, 0.9) : 0, S = this.fs, C = this.fc, x0 = n[0], z0 = n[2], n1 = n[1];
    let sx = (F.X1 - X) * k, sz = (F.Z1 - Z) * k;
    n[0] = x0 - sx * S - sz * C; n[2] = z0 + sx * C - sz * S;
    const u = this.along(F);
    let h = F.known === 2 ? rise(F.Y0, F.Y1, u) + F.high * sin(PI * u) - n1 * (F.step < 0 ? this.running ? 0.9 : 0.75 : this.running ? 0.6 : 0.45) : F.Y0 + (F.Y1 - F.Y0) * u + F.high * sin(PI * u);
    if (plan) { F.cx = F.dx - sx; F.cy = F.dy - h; F.cz = F.dz - sz; }
    const die = exp(-dt * max(13, 3.5 / max(0.02, left)));
    F.cx *= die; F.cy *= die; F.cz *= die;
    sx += F.cx; sz += F.cz; h += F.cy;
    n[0] = x0 - sx * S - sz * C; n[2] = z0 + sx * C - sz * S; n[1] = n1 + h - g.y;
    if (F.step > 0) { // never higher than a leg folds: under the body less than in front of it
      const a = n[0] * cos(this.dir) - n[2] * sin(this.dir), cap = 0.24 + (a > 0 ? 0.65 : 0.35) * a, over = n[1] - cap;
      if (over > 0) n[1] -= (over - 0.07 * (1 - exp(-over / 0.07))) * ease(F.since, 0, 0.16); // one that comes from higher up, as after a leap, gets there in its time
    }
    F.dx = sx; F.dy = h; F.dz = sz;
    if (F.step) { // toes stay back until they are above the step, heels ahead until they are past the edge
      const y = this.face + turnAt(n, 0), up = F.step > 0, w = up ? 1 : -1, fx = -sin(y) * w, fz = -cos(y) * w, r = up ? TIP + 0.005 : -HEEL + 0.012, tx = this.wx(n[0], n[2]) + fx * r, tz = this.wz(n[0], n[2]) + fz * r, low = g.y + n[1] + (up ? 0.012 : 0.03);
      if (!up) { const o = 0.036 * -F.step * sin(PI * ease(p, 0.55, 1)); n[0] += (fx * S + fz * C) * o; n[2] += (fz * S - fx * C) * o; } // the heel swings out round the edge and comes back to its place (fx, fz look back here)
      let b = 0;
      while (b < 0.14 && this.ground(tx - fx * b, tz - fz * b) > low) b += 0.01;
      if (b > 0 && b < 0.14) { b = min(b, 2 * dt); F.cx -= fx * b; F.cz -= fz * b; F.dx -= fx * b; F.dz -= fz * b; n[0] += (fx * S + fz * C) * b; n[2] += (fz * S - fx * C) * b; }
    }
    F.tilt = F.known === 2 ? F.T0 * (1 - ease(p, 0, 0.5)) + F.T1 * ease(p, 0.55, 1) : F.T0 + (F.T1 - F.T0) * ease(p, 0.2, 0.85); F.cant = F.C0 + (F.C1 - F.C0) * ease(p, 0.2, 0.9);
  }

  /** Remember what the body shows, so that the next movement starts from there. `carry` is how much of its speed goes on, `rate` how fast the rest dies. */
  private keep(carry: number, rate: number) { this.lively = true; this.settle = rate / (1 + 2.6 * this.deep); this.pending = carry; }
  /** How deep it sat when it was given a body; getting up takes longer than anything else. */
  private deep = 0;
  private pending = -1;
  /** Another way to stand has been chosen, and is seen from the next picture on: what differs then dies this fast. Kept at once it would be used up on a picture that still shows the old one, and the hands would jump. 0: none. */
  private later = 0;

  private change(was: 'stand' | 'move' | 'air', mode: 'stand' | 'move' | 'air', v: number, style: Style) {
    const g = this.go, [R, L] = this.feet;
    this.mode = mode;
    if (mode !== 'move') this.tune = 0; // the next march begins with strides of its own
    if (was === 'air') { // landing
      const hit = max(0, -this.vyWas); this.landed = this.clock;
      this.squatV = -min(8, 0.6 + hit * (mode === 'stand' ? 0.7 : 0.5)); this.hurt = ease(hit, 9, 20); this.leanV -= min(3, hit * 0.16) * (mode === 'stand' ? -ease(hit, 8, 12) * 1.6 + 1 : 1); // from higher up the trunk goes down over the knees
      this.lost += hit * (mode === 'stand' ? 0.42 : 0.03); this.arms0 = 0.05 * hit; if (mode === 'stand') this.prop0 = ease(hit, 9, 15); if (hit > 10 && mode === 'move') this.lurch = min(0.8, 0.3 + 0.05 * (hit - 10)); // whoever comes from higher up needs a few steps
      this.work = min(1, this.work + 0.08);
      this.keep(0.6, 17);
      if (mode === 'move') {
        for (const F of this.feet) { F.dy = g.y; F.dx = F.dz = 0; F.known = 0; } // the ground it left may have been higher or lower than this
        this.quick = v; this.gaits(v, style);
        // The foot that is lower or farther ahead takes the weight, and the stride goes on from its landing.
        const lead = R.now[1] - R.now[0] * 0.3 < L.now[1] - L.now[0] * 0.3 ? 0 : 1, o = this.mix.on;
        this.phase = (o[lead * 2] + 0.02) % 1;
        const F = this.feet[lead], z = clamp(F.now[2], lead ? -0.2 : 0.03, lead ? -0.03 : 0.2);
        this.nail(F, clamp(F.now[0], -0.1, 0.42), z, this.turnOf(F));
        // The other one stands too if the stride has it on the ground, and it is near.
        const G = this.feet[1 - lead], j = 1 - lead as 0 | 1, u = frac(this.phase - o[j * 2]);
        if (u < frac(o[j * 2 + 1] - o[j * 2]) && G.now[1] < 0.12 && !this.running) this.nail(G, clamp(G.now[0], -0.35, 0.1), clamp(G.now[2], j ? -0.2 : 0.03, j ? -0.03 : 0.2), this.turnOf(G)); else this.release(G, j);
        this.onstep?.(lead as 0 | 1, min(1.6, 0.5 + hit / 9), F.X, F.Z);
      } else {
        const up = R.now[1] - L.now[1];
        for (let i = 0; i < 2; i++) {
          const F = this.feet[i], z = F.now[2], high = i ? -up : up;
          if (high > 0.13) { F.dy = g.y; F.dx = F.dz = 0; F.known = 0; this.stepTo(F, clamp(0.1 + 0.3 * high, 0.15, 0.28)); continue; } // the leg that is still behind in the air after a leap comes down beside the other one, and not in one picture
          this.nail(F, clamp(F.now[0], -0.25, 0.3), i ? min(z, -0.08) : max(z, 0.08), clamp(this.turnOf(F), -0.5, 0.5)); this.onstep?.(i as 0 | 1, min(1.6, 0.4 + hit / 9), F.X, F.Z);
        }
      }
      return;
    }
    if (mode === 'air') {
      const rising = g.vy > 1.2, again = rising && this.clock - this.landed < 0.09; // hardly down and off again, with the key held: there was no time to push off with a flat foot
      this.vy0 = max(3, g.vy); this.one = this.running && v > 2.4; this.left = rising ? (again ? g.y : this.Y) : NaN; this.hope = 0;
      // The foot on the ground pushes and stays behind, the free knee leads. With both in the air whichever is in front stays there. In the recording the left one leads.
      const front = R.down === L.down ? (R.now[0] >= L.now[0] ? 0 : 1) : R.down ? 1 : 0;
      this.flip = front !== LEAD;
      const other = 1 + down(this.rnd() * 2); this.leapKind = (this.leapKind + other) % 3; this.apart = rising ? 0.01 + 0.1 * this.rnd() : 0; this.lead2 = this.rnd() < 0.65 ? this.lead : (1 - this.lead) as 0 | 1; // never the same jump twice in a row
      this.keep(0.5, rising ? 26 : 14);
      if (this.act?.own) this.act = null;
      for (let i = 0; i < 2; i++) { const F = this.feet[i]; F.T = 0; F.since = 0; F.from = 0; F.known = 0; if (!rising || again) F.down = false; } if (again) this.squatV = max(this.squatV, -2.2);
      return;
    }
    if (mode === 'move') { // from standing: the free foot swings at once, the other one pushes
      this.running = v > style.up || (!this.led && abs(this.af) + abs(this.as) > 9 && style.up < 2.8) || (this.running && this.haltT < 0.25); // let go of the key for a moment: it still runs
      this.quick = max(v, 0.5); this.gaits(this.quick, style);
      const o = this.mix.on, back = R.now[0] * cos(this.dir) - L.now[0] * cos(this.dir), free = !R.down ? 0 : !L.down ? 1 : g.beat ? (g.beat.at - down(g.beat.at) < 0.5 ? 1 : 0) : abs(back) > 0.07 ? (back < 0 ? 0 : 1) : abs(this.s) > 0.3 ? (this.s > 0 ? 0 : 1) : this.lead, stand = 1 - free;
      // Where in the stride the standing foot is under the hips. Right after a stop: where the stride is when that foot is where it is, for it lands in front of the hips and leaves behind them.
      const u0 = o[stand * 2], L0 = frac(o[stand * 2 + 1] - u0), S = this.feet[stand], r = this.row;
      this.mix.foot(stand as 0 | 1, frac(u0 + L0 * 0.04), r); this.place(r, stand); const a = r[0] * cos(this.dir) - r[2] * sin(this.dir); this.mix.foot(stand as 0 | 1, frac(u0 + L0 * 0.94), r); this.place(r, stand); const b = r[0] * cos(this.dir) - r[2] * sin(this.dir), x = S.now[0] * cos(this.dir) - S.now[2] * sin(this.dir);
      if (!R.down && !L.down) { // both in the air: the stride goes by the one that lands next
        const at = (F: Foot) => (F.T ? F.t / F.T : F.way), k = at(R) > at(L) ? 0 : 1, F = this.feet[k], left = F.T ? F.T - F.t : 0.05;
        this.phase = (o[k * 2] - min(0.2, (left * max(v, 1)) / (this.mix.stride * this.gain)) + 1) % 1;
      } else this.phase = (u0 + L0 * (S.down && abs(x) > 0.06 && this.haltT < 0.4 ? clamp((a - x) / max(0.05, a - b), 0.03, 0.8) : this.running ? 0.42 : 0.5)) % 1;
      for (let i = 0; i < 2; i++) { const p = this.body.p, o = (i ? B.handL : B.handR) * 3, h = B.hips * 3; if (p[o] - p[h] < -0.07 && abs(p[o + 2] - p[h + 2]) < 0.19 && p[o + 1] > p[h + 1] - 0.1) this.round[i] = 0; }
      this.feet[free].first = R.down && L.down; this.feet[stand].first = false;
      this.squatV -= 0.05 * min(12, abs(this.af) + abs(this.as)); // whoever sets off gives in the knees first, and the leg that pushes is not a stick
      this.keep(0.4, 15);
      return;
    }
    this.settled = false; this.sitV = 0; this.idle0[0] = this.idle0[1] = this.hip0 = this.hipV = this.hipTo = 0; this.hipT = this.rnd() < 0.75 ? 0.4 * this.rnd() : 1.7 + 2.5 * this.rnd();
    // Coming to a stand where its speed runs out. If a foot stands there or a little beyond, on that one, and the other one comes up beside it. If not, the foot in the air is put down ahead of the
    // body, heel first, and stops it. The figure may stand a hand's breadth or two beside its point for that.
    const gx = this.endX - g.x, gz = this.endZ - g.z, way = this.halt ? hypot(gx, gz) : 0, fast = max(v, this.quick), cd = cos(this.dir) * (this.back ? -1 : 1), sd = sin(this.dir) * (this.back ? -1 : 1);
    const at = (F: Foot) => F.now[0] * cd - F.now[2] * sd - way, front = max(R.down ? at(R) : -9, L.down ? at(L) : -9), done = (F: Foot) => (F.T ? F.t / F.T : F.way), order = done(R) > done(L) ? [R, L] : [L, R];
    const free = order.filter((F) => !F.down), brakes = free.length > 0 && front < 0.05 && fast > 0.9, flat = clamp(1.15 - 1.9 * abs(this.grade), 0, 1), more = min(0.1, 0.03 + 0.02 * fast) * flat, quick = 0.26 - 0.13 * ease(fast, 1, 3.4);
    // Seconds until the foot in the air would come down by itself. What is far enough ahead lands there. What is about to land too far behind does so, too, and the other foot stops the figure.
    const due = (F: Foot) => { const k = F === R ? 0 : 1, o = this.mix.on; return ((1 - done(F)) * (1 - (frac(o[k * 2 + 1] - o[k * 2]))) * this.mix.stride * this.gain) / max(0.5, fast); };
    const best = clamp(0.03 + 0.03 * fast, 0.05, 0.2) * flat + more, touch = brakes && best - at(free[0]) > 0.2 && due(free[0]) < 0.05, goal = brakes ? max(best, touch ? 0 : min(0.42, at(free[0]) + 0.01)) : 0, ahead = clamp(brakes ? goal - more : front, 0, 0.24);
    if (ahead > 0.05) { const a = ahead * cd, b = -ahead * sd; this.ox = this.wx(a, b) - g.x; this.oz = this.wz(a, b) - g.z; } else this.ox = this.oz = 0;
    this.rock = 0; this.rockV = min(0.85, 0.2 * fast) * (this.back ? -0.6 : 1); this.rockD = this.dir;
    this.keep(0.8, 11); this.haltT = 0; this.stance = this.work > 0.6 && this.rnd() < 0.45 && !g.look && g.hands[0] + g.hands[1] === 0 && style.stands?.length ? 'idle_hips' : ''; this.stanceT = 9 + 18 * this.rnd();
    this.idleT = this.idleT % 60; this.next = 6 + this.rnd() * 14;
    for (const F of this.feet) { F.ax = F.az = F.brake = F.content = 0; F.touch = false; if (F.down && way > 0.1 && free.length && (touch || at(F) - ahead < -0.52)) free.push(F); } // the figure will stand too far ahead of it
    const beside = (F: Foot, b: number) => { F.ax = this.wx(b * cd, -b * sd) - g.x; F.az = this.wz(b * cd, -b * sd) - g.z; }, stopper = brakes ? free[touch ? 1 : 0] : null;
    if (fast > 1 && was === 'move') this.hipTo = ((stopper ?? (at(R) > at(L) ? R : L)) === R ? 0.6 : -0.6) * ease(fast, 1, 3); // the foot that stops the figure carries it, the other knee is softer: two that bend and stretch alike are a machine
    free.forEach((F, i) => {
      if (F === stopper) { // not before a leg can reach that place
        this.stepTo(F, max(touch ? 0.18 : clamp(due(F), 0.08, quick), way > 0.05 ? Math.log(way / max(0.04, 0.4 - goal)) / EASE : 0)); F.brake = ease(fast, 0.5, 8); beside(F, goal - ahead); }
      else if (touch && !i) { const f = min(0.09, 0.018 * fast), X = F.X1, Z = F.Z1, known = F.known === 2; this.stepTo(F, clamp(0.045 + 0.4 * (F.now[1] + g.y - (known ? F.Y1 : g.y)), 0.05, 0.11)); F.touch = true; beside(F, at(F) + f - ahead); if (known) { F.ax += X - this.wx((at(F) + f + way) * cd, -(at(F) + f + way) * sd); F.az += Z - this.wz((at(F) + f + way) * cd, -(at(F) + f + way) * sd); } }
      else this.stepTo(F, (quick + (i ? 0.14 : 0.06)) * clamp(0.6 + 1.6 * abs(at(F) - ahead), 0.72, 1)); // one that is nearly there does not take its time
      if (!F.flew) F.kick = 0.62 + 0.3 * ease(fast, 2, 6);
    });
  }

  private yawOf(F: Foot) { return F.down ? wrap(F.yaw - this.face) : this.turnOf(F); }
  private turnOf(F: Foot) { spin(V3, 0, F.now, 4, 0, 0, 1); return atan2(V3[0], V3[2]); }

  /** Keep in mind how far the foot is from where `r` has it now. */
  private capture(F: Foot, r: Float64Array) {
    const n = F.now, e = F.e;
    for (let k = 0; k < 3; k++) e[k] = n[k] - r[k];
    mulBy(Q4, 0, n, 4, r, 4); toVec(e, 3, Q4, 0);
    e[6] = n[3] - r[3]; e[7] = n[8] - r[8]; e[8] = wrap(n[9] - r[9]);
    F.down = false; F.torn = false; F.since = 0;
  }
  /** Go where `r` says, with `w` of what was left. */
  private follow(F: Foot, r: Float64Array, w: number, w1 = w) {
    const n = F.now, e = F.e;
    n[0] = r[0] + e[0] * w; n[1] = r[1] + e[1] * w1; n[2] = r[2] + e[2] * w; if (n[1] < 0 && e[1] < 0 && this.mode !== 'air') n[1] = 0; // what was left of a lower place must not press it into the ground
    fromVec(Q4, 0, e[3] * w1, e[4] * w, e[5] * w1); mul(n, 4, Q4, 0, r, 4);
    n[3] = r[3] + e[6] * w1; n[8] = r[8] + e[7] * w1; n[9] = r[9] + e[8] * w;
  }

  // ---- on the move ----
  /** `v` is the speed the stride is made for, `now` the real one. */
  private gaits(v: number, style: Style, now = v, dt = 0) {
    const run = this.running, hard = abs(this.af) + abs(this.as);
    // The change is easiest while the free foot passes the one that stands. In a hurry it does not wait.
    if (run ? v < style.down && (now > 0.7 || hard < 5) && hard < 8 && this.haltT > 0.3 : v > style.up) {
      const o = this.mix.on, s = frac(this.phase - o[0]) < frac(this.phase - o[2]) ? 0 : 2, u = (frac(this.phase - o[s])) / (frac(o[s + 1] - o[s]));
      if ((u > 0.3 && u < 0.62) || (this.due += dt) > (run && this.af < -1 ? 0.2 : 0.4) /* a thumb that lets the stick come back slowly: nobody jogs on the spot */ || hard > 9 || !dt) this.swap(!run, v, style);
    } else this.due = 0;
    this.mix.set(this.running ? style.run : style.walk, v);
  }
  private due = 0;
  /** From walking to running and back, at the same moment of the step. */
  private swap(run: boolean, v: number, style: Style) {
    const o = [...this.mix.on], ph = this.phase, s = frac(ph - o[0]) < frac(ph - o[2]) ? 0 : 1, L = frac(o[s * 2 + 1] - o[s * 2]), u = frac(ph - o[s * 2]);
    this.running = run; this.due = 0;
    this.mix.set(run ? style.run : style.walk, v);
    const n = this.mix.on, l = frac(n[s * 2 + 1] - n[s * 2]);
    this.phase = (n[s * 2] + (u < L ? (u / L) * l : l + ((u - L) / (1 - L)) * (1 - l))) % 1;
    this.keep(0, 13);
    for (let i = 0 as 0 | 1; i < 2; i++) { const F = this.feet[i]; if (F.down) F.calm = 0; else if (!F.T) this.release(F, i, false); }
  }

  /** Let go of the ground: from here the foot follows the stride again, starting where it is. */
  private release(F: Foot, i: 0 | 1, fresh = true, early = -1, ago = 0) {
    F.early = early;
    const r = this.row, off = this.mix.on[i * 2 + 1], late = frac(this.phase - off), exact = F.down && early < 0 && !this.back && !this.running && F.calm > 0.1 && late < 0.09; // the moment lies between two pictures: nothing stands still for one
    this.mix.foot(i, early < 0 && !exact ? frac(this.phase - ago) : off, r); this.place(r, i);
    if (F.down) { const along = F.calm > 0.1; this.hold(F, along ? r : null, 0.016, F.calm > 0.3 ? 30 : 10); this.rolled(F, along ? F.now[3] + F.lift : F.roll); if (exact) { const d = late * this.mix.stride * this.gain; F.now[0] += d * cos(this.dir); F.now[2] -= d * sin(this.dir); } } // the roll of this very moment, if it went along with it
    this.leave(F, r, fresh);
    F.T = 0; F.from = F.way = exact ? 0 : this.progress(i); F.calm = -1;
    if (exact) { this.mix.foot(i, this.phase, r); this.place(r, i); } // whoever called goes on with the row of now
  }
  /** From the ground, or from where it is in the air, along with `r`. Not `fresh`: it stays on its way over the ground. */
  private leave(F: Foot, r: Float64Array, fresh = true) {
    const n = F.now;
    if (fresh) { this.off(F); this.capture(F, r); F.e[1] -= F.dy - this.go.y; return; }
    const S = this.fs, C = this.fc;
    n[0] += F.dx * S + F.dz * C; n[2] -= F.dx * C - F.dz * S; n[1] -= F.dy - this.go.y;
    this.capture(F, r);
  }
  /** How much of its way through the air a foot has behind it, 0 to 1. */
  private progress(i: 0 | 1) {
    const o = this.mix.on, L = frac(o[i * 2 + 1] - o[i * 2]), u = frac(this.phase - o[i * 2]), p = u < L ? 0 : (u - L) / (1 - L);
    return this.back && u >= L ? 1 - p : p;
  }
  private readonly row = new Float64Array(FOOT); private readonly row2 = new Float64Array(FOOT);
  /** Fit a row of the gait to the length and direction of the stride now. */
  private place(r: Float64Array, i: number) {
    const w = this.way, m = i ? -1 : 1, x = this.mix.stretch * this.gain, d = this.dir, c = d ? cos(d) : 1, s = d ? sin(d) : 0, a = r[0] * x + this.grade * (this.back ? -1 : 1) * (this.grade < 0 !== this.back ? (this.running ? (this.tread ? -0.12 : 0.12) : 0.33) : 0.05), b = r[2] + m * w[WAY.wide]; // downhill it steps under the body; whoever runs down stairs has the feet ahead, or the heels fly up behind
    r[0] = a * c + b * s; r[2] = -a * s + b * c; r[1] = max(0, r[1]) * min(1.15, 0.55 + 0.45 * x) * (1 + w[WAY.lift]);
    if (this.upon > 0.01) { // on stairs nobody pushes off over the toes: the foot is taken off the tread nearly level, and going down it is hardly lifted at all
      const k = this.upon, dw = ease(-this.grade, 0.03, 0.3), over = -0.45 + 0.23 * dw - r[3];
      if (over > 0) { const n = over * (0.5 + 0.25 * dw) * k; r[3] += n; after(r, 4, 2, n); r[8] += (min(r[8], toes(r[3])) - r[8]) * k; }
      r[1] *= 1 - 0.45 * k * dw;
    }
    if (w[WAY.out]) { before(r, 4, 1, -m * w[WAY.out]); r[9] -= m * w[WAY.out] * 0.7; }
    if (d) { before(r, 4, 1, d); r[9] += d; }
  }
  /** How a foot meets a step: `near` is how close it is to landing, or how fresh the landing. */
  private onto(F: Foot, r: Float64Array, near: number) {
    if (!F.step) return;
    const want = F.step > 0 ? r[3] - max(0, r[3]) * F.step : r[3] + (min(r[3], -0.32) - r[3]) * near * -F.step, d = want - r[3];
    if (d) { r[3] = want; after(r, 4, 2, d); r[8] += (max(toes(want), 0) - r[8]) * abs(F.step) * (F.step > 0 ? 1 : near); }
  }

  private moving(dt: number, v: number, f: number, s: number, style: Style) {
    const g = this.go;
    // Which way it goes, seen from where it faces. Backwards is forwards in reverse.
    if (v > 0.15) {
      const a = atan2(-s, f), turning = this.om * a > 0 && abs(this.om) > 1.2, back = this.back ? abs(a) > 1.45 && !turning : abs(a) > 1.95 && !turning, want = clamp(back ? wrap(a - PI) : a, -1.25, 1.25);
      if (back !== this.back) { this.back = back; if (this.mix.a) for (let i = 0; i < 2; i++) { const F = this.feet[i]; if (!F.down) this.release(F, i as 0 | 1); } this.keep(0, 14); } // without a gait yet: just appeared, there is nothing to let go of
      this.dirV += ((want - this.dir) * 260 - this.dirV * 30) * dt; this.dir += this.dirV * dt;
      if (abs(this.dir) < 0.004 && abs(want) < 0.004) this.dir = this.dirV = 0;
    }
    const q0 = this.quick;
    this.quick += (v - this.quick) * (1 - exp(-dt / (v > this.quick ? 0.07 + 0.012 * v : 0.11))); // short quick steps at first
    this.gaits(this.quick, style, v, dt);
    this.gain = this.pace * (1 + this.way[WAY.stride]) * (1 - 0.3 * abs(this.reel)) * (1 - abs(this.grade) * 0.8 * clamp(1.5 - 0.75 * v, 0.6, 1));
    // When it brakes hard the gait changes fast. A foot in the air goes on from where it is, it does not follow from one gait to the next.
    if (q0 - this.quick > 5 * dt) for (let i = 0 as 0 | 1; i < 2; i++) { const F = this.feet[i]; if (!F.down && !F.T && F.early < 0 && F.way < 0.6) this.release(F, i, false); }
    if (g.beat && !this.back) this.inStep(g.beat, v); else if (this.tread && !this.running) this.climbs(v);
    else if (this.tune) { this.tune += (this.gain - this.tune) * (1 - DIE.r7); if (abs(this.gain - this.tune) < 0.01) this.tune = 0; else this.gain = this.tune; } // after stairs or music back to strides of its own, not in one go
    { const want = this.tread && !this.running && v < 4.1 * this.tread ? 1 : 0; if (want !== this.upon) { this.upon += (want - this.upon) * min(1, dt * 6); if (abs(want - this.upon) < 0.01) this.upon = want; } }
    const m = this.mix, stride = m.stride * this.gain, part = max(0.05, v / stride);
    const w = this.way, limp = w[WAY.limp], gone = ((this.back ? -1 : 1) * v * dt * (limp ? 1 + 0.24 * limp * sin(2 * PI * this.phase) : 1)) / stride; this.phase += gone; // quickly over the leg that hurts
    this.phase -= down(this.phase);
    m.top(this.phase, this.hips, this.q);
    const q = this.q, H = this.hips, x = min(1, m.stretch);
    const c = cos(2 * PI * this.phase), s1 = sin(2 * PI * this.phase);
    { // What is their own about it. The right foot is foremost at 0 and carries at a quarter.
      const s = s1;
      const sway = w[WAY.sway], h = (w[WAY.twist] + 0.04 * sway) * c;
      H[1] += (1 - x) * 0.01 + (this.running || style.walk.length < 2 ? 0 : 0.009 * (1 - ease(v, 1.4, 1.75))) - w[WAY.low] - w[WAY.bounce] * (2 * c * c - 1) - 0.028 * abs(limp) * max(0, limp * s); H[2] = H[2] * (0.6 + 0.4 * x) * (1 + 0.5 * sway) + 0.014 * sway * s;
      const list = -0.055 * sway * s + 0.05 * limp * max(0, limp * s);
      if (abs(h) + abs(list) > 0.012) { before(q, 0, 1, h); before(q, 0, 0, list); before(q, B.spine * 4, 1, -h * 0.9); before(q, B.spine * 4, 0, -list * 0.75); before(q, B.chest * 4, 1, -h * 0.8); before(q, B.neck * 4, 1, h * 0.7); }
    }
    // The arms swing less when the steps are short, and as much as this person likes.
    { const k = this.running ? 1 + 0.35 * w[WAY.swing] : (1 + w[WAY.swing]) * (0.45 + 0.55 * x); if (abs(k - 1) > (this.running ? 0.08 : 0.03)) this.arms(k); }
    { // more of it at a jog, less at a sprint, whose head keeps still; a walk with a recording of its own has most of it already
      const jog = this.running ? 1 - ease(v, 5, 8.6) : 0;
      trunk(q, H, c, s1, jog, this.running ? 1 - jog : 0, this.running ? 0 : x * (this.back ? 0.5 : 1) * (style.walk.length > 1 ? 1 : 0.4), this.much);
    }
    if (this.dir) { // hips to where it goes, chest most of the way back to where it faces
      const d = this.dir, c = cos(d), n = sin(d), a = H[0], b = H[2];
      H[0] = a * c + b * n; H[2] = -a * n + b * c;
      before(q, 0, 1, d); before(q, B.spine * 4, 1, -d * 0.38); before(q, B.chest * 4, 1, -d * 0.34); before(q, B.neck * 4, 1, -d * 0.14); before(q, B.head * 4, 1, -d * 0.14);
    }
    let high = 0, low = 9;
    const r = this.row, o = m.on;
    for (let i = 0 as 0 | 1; i < 2; i++) {
      const F = this.feet[i], n = F.now, L = frac(o[i * 2 + 1] - o[i * 2]), u = frac(this.phase - o[i * 2]), on = u < L, stood = this.back ? L - u : u;
      F.since += dt;
      const late = on && stood > L * 0.5;
      if (F.T && F.T !== AGAIN) this.release(F, i, true, -1, F.down ? 0 : gone); // it was stepping about; it was seen last when the stride was there, so nothing stands still for a picture
      if (F.torn && !F.down) { this.release(F, i, true, late && !this.back ? u : -1); if (on) F.way = F.from = 0; } // the leg was at its end
      if (F.early >= 0 && (F.down || F.T > 0 || !(u >= F.early - 0.02))) F.early = -1;
      if (!F.down && !F.T && on && F.early < 0 && F.way < 0.8 && !(late && F.way < 0.03)) { m.foot(i, this.phase, r); this.place(r, i); this.leave(F, r); F.T = AGAIN; F.t = 0; } // the stride has changed under it: down, but not in one go
      m.foot(i, this.phase, r); this.place(r, i);
      if (F.down) {
        const far = hypot((F.X - g.x) * -this.fs - (F.Z - g.z) * this.fc - r[0], (F.X - g.x) * this.fc - (F.Z - g.z) * this.fs - r[2]);
        F.calm = F.calm < 0 ? 0 : F.calm + dt;
        if (on) F.soon = false;
        if (!on && !F.soon) this.release(F, i);
        else if (F.torn || (far > 0.34 && stood > 0.04 && !late) || abs(wrap(F.yaw - this.face - this.dir)) > 1.25) { // left behind: step again
          this.hold(F, null, 0); this.leave(F, r); F.T = AGAIN; F.t = 0;
        } else { this.onto(F, r, 1 - ease(stood / L, 0.02, 0.3)); this.hold(F, r, dt, 6 + 24 * ease(F.calm, 0.04, 0.22)); }
      }
      if (!F.down) {
        const bend = clamp(this.om * min(L / part, 0.6) * 0.4, -0.45, 0.45), early = F.early >= 0, wait = late && !F.T && F.way < 0.03 && !early;
        if (early) { m.foot(i, o[i * 2] + L + ((u - F.early) / (1 - F.early)) * (1 - L), r); this.place(r, i); }
        let p: number, w: number, left: number;
        if (F.T) { F.t += dt; p = min(1, F.t / AGAIN); w = 1 - ease(p, 0, 0.95); left = AGAIN - F.t; r[1] += 0.07 * sin(PI * p); if (p >= 1 && !on) { F.T = 0; F.from = F.way = this.progress(i); F.e.fill(0); w = 0; } }
        else { p = wait ? 0 : early ? (u - F.early) / (1 - F.early) : on ? 1 : this.progress(i); F.way = p; w = 1 - ease(p, F.from, max(F.from + 0.22, 0.86)); left = wait ? 1 / part : early ? (1 - u) / part : on ? 0 : (this.back ? u - L : 1 - u) / part; }
        F.bend += (bend * ease(p, 0.15, 1) - F.bend) * (1 - DIE.r16); if (F.bend) before(r, 4, 1, F.bend);
        if (this.running && this.tread && this.grade < -0.2 && !F.T) { const a = 0.17 * sin(PI * min(1, p * 1.15)); r[0] += a * cos(this.dir); r[2] -= a * sin(this.dir); } // down stairs at a run the leg is brought forward at once: behind the body the treads are high, and the knee would fold up to the seat
        this.onto(F, r, ease(p, 0.55, 0.95));
        this.follow(F, r, w, F.T ? w : min(w, 1 - ease(F.since, 0, 0.17)));
        if (F.first) { // it begins in the middle of its swing, where the stride has it lowest: heel first and off the ground, or it is dragged along
          const q = clamp((p - F.from) / (1 - F.from || 1), 0, 1), a = this.running ? 0 : -0.3 * ease(q, 0, 0.4) * (1 - ease(q, 0.4, 0.95)); n[1] += this.running ? max(0, 0.034 - n[1]) * ease(q, 0, 0.14) * (1 - ease(q, 0.4, 0.7)) : 0.035 * sin(PI * q); if (a) { n[3] += a; after(n, 4, 2, a); }
          if (q >= 1 || F.T) F.first = false;
        }
        left = max(0, left);
        if (g.floor) { // where will it stand?
          const l = this.row2;
          if (F.T || (on && !wait && !early)) l.set(r); else { m.foot(i, this.back ? o[i * 2 + 1] - 0.01 : o[i * 2] + 0.01, l); this.place(l, i); }
          const ago = F.T || (on && !wait && !early) ? 0 : left + 0.01 / part, a = l[0] + f * ago, b = l[2] + s * ago; // the row is that of a moment after the landing, when the figure has gone on by as much
          this.over(F, this.wx(a, b), this.wz(a, b), this.face + turnAt(l, 0) + clamp(this.om * left, -0.5, 0.5), p, left, dt);
        } else this.over(F, 0, 0, 0, p, left, dt);
        // It lands where it is; if the leg does not reach down yet, a little later. When everything changes it does not hover above the ground until its time has come.
        const now = on && !early ? !wait && (!F.T || p >= 1) : !F.T && p > 0.85 && r[1] < 0.009 && w < 0.05 && abs(this.af) + abs(this.as) > 9;
        if (now) this.within(F, i);
        if (now && !(F.known === 2 && n[1] > F.Y1 - g.y + 0.025 && !late)) {
          const high = n[1];
          this.nail(F, n[0], n[2], this.turnOf(F)); F.calm = 0.3; F.soon = !on; F.hover = clamp(high - F.Y + g.y, 0, 0.01);
          this.hold(F, r, dt);
          this.onstep?.(i, clamp(0.25 + v * 0.13, 0.2, 1.25), F.X, F.Z);
          // Now and then a toe catches the edge of a step, or a heel slips on ice.
          if ((F.step > 0 || g.feel.slick > 0.25) && v > 0.8 && !this.lurch && g.hands[0] + g.hands[1] === 0) { const u = this.rnd(); if (F.step > 0 && u < 0.007) this.trip(0.4 + 60 * u); else if (u > 1 - 0.014 * g.feel.slick) this.trip(-0.35 - 0.4 * this.rnd()); }
        }
      }
      const lv = (F.down ? F.Y : F.Y0 + (F.Y1 - F.Y0) * ease(F.T ? p1(F, 0) : F.way, 0.1, 1)) - g.y;
      high += lv; low = min(low, lv);
      // Weight: comes and goes over a tenth of the stride.
      this.weight[i] = F.down ? min(1, min(u, L - u) / 0.05 + 0.15) : 0;
    }
    const sum = this.weight[0] + this.weight[1]; if (sum > 1) { this.weight[0] /= sum; this.weight[1] /= sum; }
    // The hips stay between the feet, and lower on a hill, where one leg has to reach down.
    const w0 = 0.2 + 0.2 * this.upon; // one tread after the other a leg has little to reach for, and is nearly straight in the middle of its step
    const R = this.feet[0], l = this.feet[1], dn = 0.7 * max(ease(-this.grade, 0.05, 0.4), R.down !== l.down ? (R.down ? ease(R.Y - l.Y1, 0.03, 0.14) * ease(l.way, w0, w0 + 0.5) : ease(l.Y - R.Y1, 0.03, 0.14) * ease(R.way, w0, w0 + 0.5)) : 0);
    this.sit += ((clamp(high / 2, -0.4, 0.3) * (1 - dn) + clamp(low, -0.4, 0.3) * dn) * 0.8 - abs(this.grade) * (0.13 - 0.11 * this.upon - (this.running && this.tread && this.grade < 0 ? 0.06 : 0)) - this.sit) * (1 - DIE.r11);
    this.work += ((this.running ? min(1, v / 7) : 0.12) - this.work) * dt * 0.09;
  }

  /** Strides as long as the music asks for: at the speed there is, a foot lands with every beat. Whoever is behind or ahead gets there within a few steps, with strides
   *  that somebody could still take. */
  private inStep(b: Beat, v: number) {
    const o = this.mix.on, half = frac(o[2] - o[0]), u = b.at - down(b.at), first = u < 0.5, slope = 2 * (first ? half : 1 - half), to = o[0] + (first ? u * slope : half + (u - 0.5) * slope);
    let e = to - this.phase; e -= Math.round(e);
    const own = max(0.2, v) / (this.mix.stride * this.gain), rate = clamp(b.rate * slope + e * 6, own * 0.66, own * (1.5 + 0.9 * (1 - ease(v, 0.8, 1.9)))), want = clamp(max(0.2, v) / (rate * this.mix.stride), 0.4, 1.4);
    this.tune = this.tune ? this.tune + (want - this.tune) * (1 - DIE.r14) : this.gain; this.gain = this.tune;
  }
  private tune = 0;
  /** On stairs: how deep a tread is along the way, 0 for none; how far ahead of the place where the stride led the last foot came down; and when it was looked at. */
  private tread = 0; private ahead0 = 0; private looked = 0; /** Taking them one at a time, 0 to 1. */ private upon = 0;
  /** Is this a flight of stairs? Heights along the way from here to a good step ahead: two edges or more of one kind, evenly apart. */
  private flight() {
    const g = this.go, v = hypot(g.vx, g.vz); if (v < 0.2 || this.clock - this.looked < 0.25) return;
    this.looked = this.clock;
    let was = this.ground(g.x - (g.vx / v) * 0.15, g.z - (g.vz / v) * 0.15), first = 0, last = 0, n = 0, way = 0, even = true;
    for (let i = 1; i < 31; i++) {
      const d = i * 0.045 - 0.15, h = this.ground(g.x + (g.vx / v) * d, g.z + (g.vz / v) * d), up = h - was; was = h;
      if (abs(up) < 0.07) continue;
      if (!n) { first = last = d; way = up; n = 1; } else if (up * way > 0) { if (n > 1 && abs(d - last - (last - first) / (n - 1)) > 0.1) even = false; last = d; n++; }
    }
    const T = n > 1 && even ? (last - first) / (n - 1) : 0; this.tread = T > 0.18 && T < 0.62 ? (abs(T - this.tread) < 0.06 ? this.tread + (T - this.tread) * 0.35 : T) : 0;
  }
  /** Stairs: whoever walks puts a foot on every tread, or on every second one if that would be more than four steps a second. The strides get just as long as that, and a little longer or shorter until the feet come down
   *  in the middle of the treads by themselves. Whoever runs keeps the strides of a run, and each foot finds the nearest tread: two to four at a time. */
  private climbs(v: number) {
    const T = this.tread, want = clamp(((v > 3.9 * T ? 4 : 2) * T + 0.5 * this.ahead0) / this.mix.stride, 0.2, 1.6);
    this.tune = this.tune ? this.tune + (want - this.tune) * (1 - DIE.r9) : this.gain; this.gain = this.tune;
  }
  /** On the spot to music: each foot goes up in time to come down on its beat. */
  private marking(b: Beat) {
    const u = b.at - down(b.at), T = min(2.2, 0.37 / b.rate);
    for (let i = 0; i < 2; i++) {
      const F = this.feet[i], left = frac((i ? 0.5 : 0) - u) / b.rate;
      if (F.down && !F.T && this.feet[1 - i].down && left <= T && left > T - 0.09) { this.stepTo(F, left); F.mark = b.mark; F.kick = 0.3; }
    }
  }

  /** A nailed foot, seen from the figure. How it rolls over heel and ball comes from the row, or stays as it is. */
  private hold(F: Foot, r: Float64Array | null, dt: number, quick = 30) {
    const g = this.go, dx = F.X - g.x, dz = F.Z - g.z, S = this.fs, C = this.fc, n = F.now, yaw = wrap(F.yaw - this.face), k = r ? (dt === DIE.dt ? 1 - DIE.r16 : 1 - exp(-dt * 16)) : 0;
    n[0] = -dx * S - dz * C; n[2] = dx * C - dz * S; n[1] = F.Y - g.y + F.hover; if (F.hover) F.hover *= exp(-dt / 0.016);
    if (r) { n[3] += clamp(r[3] - n[3], -quick * dt, quick * dt); n[8] += clamp((r[3] < 0 && n[3] < 0 ? toes(n[3]) : r[8]) - n[8], -quick * dt, quick * dt); n[9] += wrap(r[9] + wrap(yaw - turnAt(r, 0)) * 0.5 - n[9]) * k; }
    n[4] = 0; n[5] = sin(yaw / 2); n[6] = 0; n[7] = cos(yaw / 2);
    if (n[3]) after(n, 4, 2, n[3]);
  }

  /** Roll a foot that stands. */
  private rolled(F: Foot, v: number) {
    const n = F.now, y = this.yawOf(F);
    n[3] = v; n[4] = 0; n[5] = sin(y / 2); n[6] = 0; n[7] = cos(y / 2); after(n, 4, 2, v);
    if (v < 0) n[8] = max(n[8], toes(v));
  }
  /** A leg is only so long: a foot in the air comes no farther. */
  private within(F: Foot, i: 0 | 1) {
    const n = F.now, yaw = this.turnOf(F), J = i * 3;
    ankle(n, yaw, F.tilt);
    const x = O3[0] - this.joint[J], y = O3[1] - this.joint[J + 1], z = O3[2] - this.joint[J + 2], d = sqrt(x * x + y * y + z * z) || 1e-6, want = d > TIGHT + 0.08 ? LONG * reach(d / LONG, this.firm) : TIGHT + 0.08 * exp((d - TIGHT - 0.08) / 0.08), k = 1 - want / d;
    if (abs(k) > 1e-6) { n[0] -= x * k; n[1] -= y * k; n[2] -= z * k; }
  }
  /** Where the hip joints were a moment ago. */
  private readonly joint = new Float64Array([0, 0.9, HIP, 0, 0.9, -HIP]);

  /** Scale the swing of the arms about how they hang (1 as recorded), and quiet busy ones. */
  private arms(w: number) {
    const q = this.q, h = this.rest();
    for (let b = B.upperR; b < TOP; b++) { if (b === B.collarL) continue; const o = b * 4; toward(q, o, h.q, o, 1 - w); }
  }
  private readonly pocket: [number, number] = [0, 0];
  /** Hands it has put into its pockets itself, for as long as it stands like that. */
  private readonly idle0: [number, number] = [0, 0];
  private hung: Body | null = null;
  private rest(): Body { if (this.hung) return this.hung; const b = new Body(), c = clip('idle'); c.at(0, b); if (c.n > 1) this.hung = b; return b; }

  /** On a long way it is not the same stride for ever. */
  private passing(dt: number, v: number) {
    const g = this.go;
    if (this.act || v > 5.5 || g.hands[0] + g.hands[1] + g.feel.pockets[0] + g.feel.pockets[1] > 0 || g.beat || !PASSING.length || (this.nextPass -= dt) > 0) return;
    this.nextPass = 3; if (this.brake + this.dig + this.drive > 0.25 || abs(this.grade) > 0.15) return; // not now
    const p = PASSING[down(this.rnd() * PASSING.length)]; if (this.lately.includes(p.name) || (p.worn && this.work < 0.3)) return;
    this.done(p.name); this.nextPass = 14 + 24 * this.rnd(); this.nods = p; this.start(p.motion, { upper: true, fade: 0.3, out: 0.4, mirror: !p.handed && this.rnd() < 0.5 }, true);
  }
  private nextPass = 16; private nods: Passing | null = null;

  // ---- standing ----
  /** Turning on the spot: hips and chest go ahead of the feet, and the feet step after them. */
  private turnStanding(behind: number, dt: number) {
    const R = this.feet[0], L = this.feet[1], feet = (this.yawOf(R) + this.yawOf(L)) / 2;
    // Not farther than the legs can twist against the feet that still stand.
    const room = 0.75, w = clamp(behind * 6.5, -5.2, 5.2), next = -feet + (w * dt);
    const lim = abs(next) > room && w * next > 0 ? 0.25 : 1;
    this.spin += (w * lim - this.spin) * (1 - DIE.r9); // the head is there first
    return this.spin;
  }

  /** Start a single step to the place where the foot belongs. */
  private stepTo(F: Foot, T: number) {
    if (F.down) { this.hold(F, null, 0); this.rolled(F, F.roll); }
    F.yaw0 = F.down ? F.yaw : this.face + this.turnOf(F);
    const k = F.down || F.torn ? 0 : 1; F.flew = !!k; F.kick = 0.62; F.heel = k * clamp(F.now[3], 0, 0.5); F.sx = F.vx * k; F.sy = clamp(F.vy * k, -3, F.known === 2 ? 4 : 2); F.sz = F.vz * k; F.sr = clamp(F.vr, -13, 13);
    this.off(F);
    if (k) { F.X0 = F.px; F.Z0 = F.pz; } // where it was seen last; the figure has moved on since
    F.t = 0; F.T = T; F.down = false; F.torn = false; F.since = 0; F.from = -1; F.mark = 0;
  }

  /** Where it stands, from the point of the figure: east and south. */
  private ox = 0; private oz = 0;
  /** How far the feet are from where they belong; the hips go with them. */
  private px = 0; private pz = 0; private settled = false;
  private readonly spots = [new Float64Array(FOOT), new Float64Array(FOOT)];
  private standing(dt: number, style: Style) {
    const g = this.go, a = this.act && !this.act.o.upper && this.act.w > 0 ? this.act : null, idle = clip(this.stance || style.idle), q = this.q, H = this.hips;
    this.idleT += dt;
    this.work += (0.06 - this.work) * dt * 0.12;
    const b = this.tmp;
    idle.at(this.idleT / idle.length, b, TOP * 4); // the legs are worked out from the feet
    H.set(b.hips); q.set(this.tmpTop);
    const lv = levelOf(idle); after(q, B.neck * 4, 2, lv * 0.4); after(q, B.head * 4, 2, lv * 0.6);
    // They are a little more upright, too, and their hands do not hang before them: see `layers`.
    H[1] += 0.027; // the recordings stand with softer knees than one would believe; `legs` keeps them from snapping straight
    this.slack = !this.stance && style.idle === 'idle' ? 1 : 0;
    const F0 = feetFor(idle), u = this.idleT / idle.length, spots = this.spots;
    footAt(F0, 0, u, spots[0]); footAt(F0, 1, u, spots[1]);
    const mx = (spots[0][0] + spots[1][0]) / 2, mz = (spots[0][2] + spots[1][2]) / 2;
    const S0 = this.fs, C0 = this.fc, wayX = this.halt ? this.endX - g.x : 0, wayZ = this.halt ? this.endZ - g.z : 0;
    { const k = exp(-dt * (0.1 + abs(this.spin) * 1.5 + (this.halt ? 0 : hypot(g.vx, g.vz) * 3) + (a ? 2 : 0))); this.ox *= k; this.oz *= k; for (let i = 0; i < 2; i++) { const F = this.feet[i]; F.ax *= k; F.az *= k; } }
    const bx = -this.ox * S0 - this.oz * C0, bz = this.ox * C0 - this.oz * S0, ox = bx - wayX * S0 - wayZ * C0, oz = bz + wayX * C0 - wayZ * S0;
    // The actor stood with the feet a third of a metre apart and swung the hips by a hand's breadth over each of them. Here the feet are closer together, and the hips keep to them, or the body leans over like a post that is about to fall.
    H[0] += bx - mx; H[2] = bz + (H[2] - mz) * this.near * 0.7;
    let free = 0;
    if (a) { // a whole-body move, as far as it is on
      this.sampleAct(a, this.t2); this.t2.solve(); feetOfBody(this.t2, this.two);
      free = ease(a.w, 0, 1);
      for (let e = 0; e < 3; e++) H[e] += (this.t2.hips[e] - H[e]) * free;
      for (let o = 0; o < TOP * 4; o += 4) toward(q, o, this.t2.q, o, free);
      this.actFeet(free);
    }
    const R = this.feet[0], L = this.feet[1];
    this.shifting(dt, free, a !== null || g.beat !== null); // whoever waits for the band to go on stands ready
    { const lim = 0.3 * this.near * (spots[0][2] - spots[1][2]), d = H[2] - bz; if (lim > 0.01) H[2] += (lim * Math.tanh(d / lim) - d) * (1 - free); } // over the foot that carries, never past it
    // Which foot is farthest from where it belongs? One at a time.
    const busy = R.T > 0 || L.T > 0;
    let worst = 0, who = -1;
    for (let i = 0; i < 2; i++) {
      const F = this.feet[i], s = spots[i], own = a !== null && free > 0.1 && !this.up[i], e = i * FOOT, two = this.two;
      let ty = clamp(turnAt(s, 0) - (i ? -1 : 1) * (this.way[WAY.out] + (i === this.lead ? 0 : this.turned)), -0.5, 0.5), tx = (s[0] - mx) * 0.9 + (i === this.lead ? 1 : -1) * this.stagger + ox - F.ax * S0 - F.az * C0, tz = (s[2] - mz) * this.near + (i ? -1 : 1) * this.way[WAY.wide] + oz + F.ax * C0 - F.az * S0;
      if (own) { tx = two[e]; tz = two[e + 2]; ty = turnAt(two, e); } // the move says where it stands
      else if (g.floor && (F.T || abs(F.Y - g.y) > 0.25)) for (const k of [1, 0.55, 0.2, 0]) { // not on a ledge: closer under the body
        const x = ox + (tx - ox) * k, z = oz + (tz - oz) * k, h = g.floor(this.wx(x, z), this.wz(x, z)), u = z - 0.17 * sin(ty) + (i ? -0.04 : 0.04), t = g.floor(this.wx(x + 0.17, u), this.wz(x + 0.17, u)); // with its toes
        if (k === 0 || (h !== null && abs(h - g.y) < 0.25 && t !== null && t - h < 0.1)) { tx = x; tz = z; break; }
      }
      s[0] = tx; s[2] = tz; s[9] = ty;
      if (F.down) {
        const back = own ? clamp(-two[i * FOOT + 3] * free, -0.4, 0.9) : clamp((H[0] - F.now[0] - 0.16) * 1.7, 0, 0.8), r = this.row2; // it rolls as the move says, and a foot that is behind has its heel up; it gets there softly and not beyond
        const x = F.now[3] + back, vr = x > 0 ? max(F.vr, -25 * x) : min(F.vr, -25 * x); r.set(ZERO); r[3] = (x + (vr + 25 * x) * dt) * DIE.r25 - back; r[8] = r[3] < 0 ? toes(r[3]) : 0; this.hold(F, r, dt); F.calm = -1;
        if (this.raw[i] > 0.3 || (a && this.up[i])) continue; // in the hands of the move
        const n = F.now, e = hypot(n[0] - tx, n[2] - tz) / (own ? 0.07 : 0.13), y = abs(wrap(F.yaw - this.face - ty)) / (own ? 0.3 : 0.42), bad = max(e, y, (e + y) * 0.75) + (F.torn ? 5 : 0) + (g.floor && abs(F.Y - g.y) > 0.25 && hypot(n[0] - tx, n[2] - tz) > 0.04 ? 2 : 0);
        if (F.content < 0) F.content = bad > 1 ? bad : 0.01;
        if (bad > worst && (F.content < 1 || bad > F.content + 0.7)) { worst = bad; who = i; }
      }
    }
    if (g.beat && g.beat.mark > 0 && !this.halt) this.marking(g.beat);
    else if (!busy && who >= 0 && worst > 1 && (this.feet[who].torn || !(R.since < 0.05 || L.since < 0.05))) { const way = hypot(this.feet[who].now[0] - spots[who][0], this.feet[who].now[2] - spots[who][2]); this.stepTo(this.feet[who], abs(this.spin) > 2 || g.floor && abs(this.feet[who].Y - g.y) > 0.25 /* off a ledge it is not lingered over */ ? 0.21 : a ? 0.26 : this.haltT < 0.5 ? clamp(0.15 + 0.6 * way, 0.17, 0.27) : clamp(0.32 + 0.15 * way, 0.32, 0.42)); }
    let cx = 0, cz = 0, n = 0, low = 0, side = 0, give = 0;
    for (let i = 0; i < 2; i++) {
      const F = this.feet[i], m = F.now, s = spots[i], r = this.row;
      F.since += dt;
      if (F.T) {
        F.t += dt;
        const p = min(1, F.t / F.T), e = ease(p, 0, 1), left = max(0, F.T - F.t), go = this.halt ? 0 : left, x1 = this.wx(s[0], s[2]) + g.vx * go, z1 = this.wz(s[0], s[2]) + g.vz * go, goal = this.face + s[9] + clamp(this.spin * left * 0.7, -0.5, 0.5);
        const dist = hypot(x1 - F.X0, z1 - F.Z0), q = p * (1 - p) * (1 - p) * F.T, on = q * min(1, (2.6 * dist) / (hypot(F.sx, F.sz) * F.T + 1e-6)), dx = F.X0 + (x1 - F.X0) * e + F.sx * on - g.x, dz = F.Z0 + (z1 - F.Z0) * e + F.sz * on - g.z, S = this.fs, C = this.fc, yaw = wrap(F.yaw0 + wrap(goal - F.yaw0) * e - this.face);
        r[0] = -dx * S - dz * C; r[2] = dx * C - dz * S; r[1] = sin(PI * ease(p, 0, 1)) * (0.035 + 0.11 * min(0.5, dist)) * (F.flew ? min(1, dist * dist * 4) : 1) + F.mark * sin(PI * ease(p, 0, 0.9));
        const lift = F.sy * q;
        const toe = F.heel * (1 - min(1, dist * 2.5)), pitch = toe + (F.flew ? 0 : -F.kick) * ease(p, 0, 0.42) * (1 - ease(p, 0.35, 0.85)) * min(1, 0.35 + dist * 2.5) + 0.16 * (F.brake ? ease(p, 0.4, 0.9) : sin(PI * ease(p, 0.5, 1))) * min(1, dist * 3) + 0.2 * F.brake * ease(p, 0.4, 0.95) + F.sr * q;
        r[3] = pitch; r[8] = toes(pitch) * 0.8 * (1 - ease(p, 0.3, 0.75)); r[9] = yaw * 0.7; r[4] = 0; r[5] = sin(yaw / 2); r[6] = 0; r[7] = cos(yaw / 2);
        after(r, 4, 2, pitch);
        if (F.from < 0) { this.capture(F, r); F.e[0] = F.e[2] = 0; F.e[1] -= F.dy - g.y; F.e[3] += F.sr * q * sin(yaw); F.e[5] += F.sr * q * cos(yaw); F.e[6] += F.sr * q; F.from = 0; } // what it had of speed goes on, and is no difference
        this.follow(F, r, 1 - ease(p, 0, 0.8)); if (!F.flew && m[3] < 0 && p < 0.3) m[8] = max(m[8], toes(m[3]) * (1 - ease(p, 0.1, 0.3))); // the toes are the last to leave the ground
        this.over(F, x1, z1, goal, p, left, dt); m[1] += lift;
        if (p >= 1) { // a foot that stops the figure takes the blow: the knees give
          this.nail(F, m[0], m[2], yaw); F.content = -1; this.hold(F, null, dt); this.onstep?.(i as 0 | 1, 0.22 + min(0.4, dist * 0.7) + 0.6 * F.brake, F.X, F.Z);
          if (F.brake) { this.blow += 0.4 + 2.4 * F.brake; F.brake = 0; }
          if (F.touch) { F.touch = false; F.ax = F.az = 0; }
        }
        side += (i ? 1 : -1) * sin(PI * p) * 0.035;
        // The hips come down in time for the place where it will stand, or the leg snaps straight on its last centimetres.
        const flat = hypot(s[0] - H[0] - this.px, s[2] - H[2] - this.pz + (i ? HIP : -HIP)) - 0.085 * sin(toe);
        give = max(give, (H[1] - UP - 0.04 * sin(toe) - sqrt(max(0.3, (LONG * 0.982) ** 2 - flat * flat))) * ease(p, 0, 0.5));
      } else if (!F.down) this.stepTo(F, 0.22);
      if (this.raw[i] < 0.5) { cx += m[0] - s[0]; cz += m[2] - s[2]; n++; }
      const h = (F.down ? F.Y : F.Y0 + (F.Y1 - F.Y0) * ease(F.T ? F.t / F.T : 0, 0.1, 0.9)) - g.y;
      low = i ? min(low, h) : h;
    }
    // The hips go with the feet that stand, wherever they are.
    const k = 1 - DIE.r12;
    this.shift += (side - this.shift) * k;
    if (n) { const j = this.settled ? k * 1.6 : 1; this.px += (clamp(cx / n, -0.3, 0.3) * 0.9 - this.px) * j; this.pz += (clamp(cz / n, -0.25, 0.25) * 0.9 - this.pz) * j; this.settled = true; }
    H[0] += this.px; H[2] += this.pz + this.shift * (1 - free);
    { const w = give > 0 ? 26 : 17, to = max(-0.45, low * (low > -0.12 ? 0.75 : 1)) - min(0.09, give) * (1 - free), x = this.sit - to, c = this.sitV + w * x, k = exp(-w * dt); this.sit = to + (x + c * dt) * k; this.sitV = (this.sitV - w * c * dt) * k; } // softly, also at its beginning
    // Hips a little behind the turn, with the feet.
    const twist = clamp((this.yawOf(R) + this.yawOf(L)) / 2, -0.6, 0.6) * 0.55 * (1 - free);
    if (abs(twist) > 0.003) { before(q, 0, 1, twist); before(q, B.spine * 4, 1, -twist * 0.5); before(q, B.chest * 4, 1, -twist * 0.5); }
    this.weight[0] = R.down ? (L.down ? 0.5 : 1) : 0; this.weight[1] = L.down ? (R.down ? 0.5 : 1) : 0;
    // Now and then something small, and now and then another way to stand.
    const hands = g.hands[0] + g.hands[1] > 0;
    if (this.idle0[0] + this.idle0[1] > 0 && (hands || this.act || g.look)) this.idle0[0] = this.idle0[1] = 0;
    if (this.stance && (hands || this.act)) { this.stance = ''; this.stanceT = 12 + 20 * this.rnd(); this.later = 6; }
    if (this.act || hands || g.look || g.beat) return;
    if (style.fidget.length && (this.next -= dt) < 0) { this.next = 8 + this.rnd() * 17; const m = this.another(style.fidget); if (m) this.start(moveOf(m), { fade: 0.5, out: 0.6, mirror: this.rnd() < 0.5 && MIRROR.has(m) }, true); }
    else if (style.stands?.length && (this.stanceT -= dt) < 0) {
      const u = this.rnd(), P = this.idle0, plain = !this.stance && P[0] + P[1] === 0; // crossed arms or hands on hips; hands in the pockets; and back to nothing special
      const next = plain && u < 0.6 ? style.stands[down(this.rnd() * style.stands.length)] : '', deep = plain && u >= 0.6 && !this.lately.includes('pockets'); this.stance = next && !this.lately.includes(SAME[next] ?? next) ? next : ''; if (this.stance) this.done(SAME[next] ?? next); if (deep) this.done('pockets'); P[0] = deep && u < 0.9 ? 1 : 0; P[1] = deep && u > 0.7 ? 1 : 0;
      this.stanceT = 11 + 22 * this.rnd(); this.idleT = this.rnd() * 9; this.later = 3.4;
    }
  }
  private done(kind: string) { this.lately.shift(); this.lately.push(kind); }
  /** One of these, but nothing like the last five: arms crossed for a moment are arms crossed. */
  private another(from: string[]): string {
    for (let k = 0; k < 8; k++) { const m = from[down(this.rnd() * from.length)], kind = SAME[m] ?? m; if (this.lately.includes(kind) && from.length > 3) continue; this.done(kind); return m; }
    return '';
  }
  /** Nobody stands on both legs alike for long. The hips go over one foot, that side of them comes up, the other knee gives, the shoulders lean the other way; after a while it is the other leg's turn, and now and then the
   *  one that is free looks for a new place. */
  private shifting(dt: number, taken: number, busy: boolean) {
    const q = this.q, H = this.hips, R = this.feet[0], L = this.feet[1];
    if (this.rockV !== 0 || this.rock !== 0) {
      this.rockV += (-this.rock * 46 - this.rockV * 5.2) * dt; this.rock += this.rockV * dt; if (abs(this.rock) + abs(this.rockV) < 1e-3) this.rock = this.rockV = 0;
      const k = this.rock * (1 - taken); H[0] += k * cos(this.rockD); H[2] -= k * sin(this.rockD); if (!this.rockD) { before(q, 0, 2, -0.5 * k); before(q, B.spine * 4, 2, -0.7 * k); before(q, B.neck * 4, 2, 0.9 * k); }
    }
    { const up = clamp((R.Y - L.Y) * 0.7, -0.12, 0.12) * (R.down && L.down ? 1 : 0) - this.uneven; if (abs(up) > 1e-3) this.uneven += up * min(1, dt * 5); const k = this.uneven * (1 - taken); if (abs(k) > 0.008) { before(q, 0, 0, -k); before(q, B.spine * 4, 0, 0.8 * k); } } // one foot higher than the other: the hips go along
    const calm = !busy && !this.halt && this.haltT > 0.45 && abs(this.spin) < 0.5;
    this.hipT -= dt;
    if (!calm) { if (this.haltT > 0.5 || busy) this.hipTo = 0; this.hipT = max(this.hipT, this.haltT < 0.5 ? 0.05 : 0.5); } // after a stop the weight goes to one leg soon
    else if (this.hipT < 0 && !R.T && !L.T) {
      const u = this.rnd(), k = 0.45 + 0.55 * this.rnd(), to = this.hipTo;
      this.hipTo = abs(to) > 0.2 ? (u < 0.22 ? 0 : to > 0 ? -k : k) : u < 0.5 ? k : -k; this.hipT = 3.5 + 9 * this.rnd();
      if (this.rnd() < 0.4 && this.haltT > 1.6) { const i = this.hipTo > 0 ? 1 : 0, F = this.feet[i], a = -0.06 + 0.17 * this.rnd(), b = (i ? -1 : 1) * 0.07 * this.rnd(), x = this.wx(a + F.now[0], b + F.now[2]), z = this.wz(a + F.now[0], b + F.now[2]); if (abs(this.ground(x, z) - F.Y) > 0.03 || abs(this.ground(x + b, z) - F.Y) > 0.03) return; F.ax = this.wx(a, b) - this.go.x; F.az = this.wz(a, b) - this.go.z; this.stepTo(F, 0.38); F.kick = 0.4; }
    }
    { const k = this.haltT < 0.7 ? 5 : 1; this.hipV += ((this.hipTo - this.hip0) * 8.5 * k - this.hipV * 5.4 * (k > 1 ? 2.2 : 1)) * dt; } this.hip0 += this.hipV * dt;
    const p = this.hip0 * (1 - taken);
    if (abs(p) < 0.004) return;
    H[2] += 0.055 * p; H[1] -= 0.006 * abs(p);
    before(q, 0, 0, -0.12 * p); before(q, 0, 1, -0.07 * p); before(q, B.spine * 4, 0, 0.09 * p); before(q, B.spine * 4, 1, 0.05 * p); before(q, B.chest * 4, 0, 0.075 * p); before(q, B.neck * 4, 0, -0.04 * p);
  }

  // ---- in the air ----
  private flying(dt: number, v: number) {
    const g = this.go, one = this.one, c = clip(one ? 'leap' : 'jump'), on = c.on as [number, number][][], b = this.tmp, H = this.hips;
    // The part of the recording in which both feet are off the ground.
    let t0 = one ? 0.36 : 0.82, t1 = one ? 0.78 : 1.42;
    if (!one && on[0].length > 1) { t0 = max(on[0][0][1], on[1][0][1]); t1 = min(on[0][1][0], on[1][1][0]); }
    let u = g.vy > 0 ? 0.5 * (1 - g.vy / this.vy0) : 0.5 + 0.5 * min(1, -g.vy / 6.6);
    // Ground that comes sooner or later than where it left: legs reach for it in time.
    if (g.floor && g.vy < 2) { const h = g.floor(g.x + g.vx * 0.2, g.z + g.vz * 0.2); if (h !== null) { const fall = max(0, g.y - h), due = (g.vy + sqrt(g.vy * g.vy + 40 * fall)) / 20; this.hope = max(this.hope, 1 - ease(due, 0.03, 0.26)); u = min(u, 0.86); const k = ease(this.hope, 0, 0.3); u += max(0, 0.5 + 0.5 * this.hope - u) * k; /* and only then: this began at half way as soon as it was slow enough, a jerk and a halt at the top of every jump */ } }
    const t = t0 + (t1 - t0) * clamp(u, 0, 1), F = feetFor(c), mirror = one && this.flip;
    c.sample(t, b);
    if (mirror) b.mirror();
    const base = one ? 0.9 : 0.93, y = b.hips[1];
    H[0] = b.hips[0] * 0.5; const leapt = this.left === this.left, near = leapt ? u : 0.5 + 0.5 * this.hope; H[1] = base - 0.036 * ease(near, 0.6, 0.97) * (one ? 1 - ease(v, 4, 8) : 1) /* nobody lands on straight legs */; H[2] = b.hips[2] * 0.5; this.q.set(this.tmpTop);
    // The game lifts off in one frame. A body needs a moment to stretch its legs: it is a little behind at first and has caught up after 80 ms.
    if (leapt && this.airT < 0.16) H[1] -= (g.y - this.left) * exp(-this.airT / 0.02);
    // The recording gives the trunk and the timing. A jump in the game is higher than people jump, so it shows more of it: arms fling up with the push,
    // knees come up at the top, legs reach for the ground. The leap is a dancer's; everybody else keeps the arms closer and the split smaller.
    const rise = ease(u, 0.02, 0.36) * (1 - ease(u, 0.42, 0.76)), top = sin(PI * clamp((u - 0.06) / 0.86, 0, 1)), fall = ease(u, 0.55, 0.85), n0 = this.lead2 ? 1 : -1, kind = this.leapKind, through = one ? ease(u, 0.22, 0.92) : 0; // nobody hangs in the air like a statue: the leg behind is on its way to the next step, and the arms change with it
    if (one) {
      const r = this.run0 ??= this.runArms();
      before(this.q, B.spine * 4, 2, -0.16 * through * top); before(this.q, B.chest * 4, 1, (mirror ? -1 : 1) * 0.22 * (through - 0.4) * top);
      for (let k = 0, s = 1; k < 2; k++, s = -1) { // the arm across from the knee that leads goes ahead; the other one back, out to the side, or up
        const up = k ? B.upperL : B.upperR, ahead = (k === 1) === !mirror ? 1 : -1, b0 = up * 4, back = ahead < 0 ? 1 : 0;
        for (let e = 0; e < 3; e++) toward(this.q, b0 + e * 4, r, ((k ? 3 : 0) + e) * 4, 0.86);
        before(this.q, b0, 2, (ahead * (kind === 1 ? 0.75 : 0.55) * (1 - 1.5 * through) + (kind === 2 ? 0.35 : 0)) * top); before(this.q, b0, 0, -s * (0.1 + 0.22 * fall + back * (kind === 2 ? 0.75 : kind === 1 ? 0.2 : 0.4) * top)); after(this.q, b0 + 4, 2, -(back ? 0.55 : 0.2) * top);
      }
    } else for (let k = 0, s = 1; k < 2; k++, s = -1) {
      // Three ways to jump on the spot: arms flung up; one arm and one knee; arms out to the sides and heels back.
      const first = (k === 1) === (n0 < 0), a = kind === 0 ? (first ? 1.5 : 1.25) : kind === 1 ? (first ? 1.75 : 0.35) : first ? 0.95 : 0.7, o = kind === 2 ? 0.4 : kind === 1 && !first ? 0.35 : 0.3 /* past the face and not before it */;
      limb(this.q, k ? B.upperL : B.upperR, 0.15 + a * rise + (kind === 1 && !first ? -0.25 : 0.35) * top + 0.05 * s * n0, s * (0.16 + o * rise + (first ? 0.26 : 0.36) * fall), 0.35 + (kind === 2 ? 0.7 : 0.75) * rise + 0.4 * top + 0.15 * fall, s, ease(this.airT, 0, 0.16));
    }
    if (!one) { const bow = kind === 2 ? -0.35 : kind === 1 ? 0.7 : 1; before(this.q, B.spine * 4, 2, -0.16 * top * bow - 0.05 * fall); if (kind === 1) { before(this.q, B.spine * 4, 1, 0.16 * n0 * top); before(this.q, B.chest * 4, 1, 0.14 * n0 * top); } before(this.q, B.head * 4, 2, 0.1 * top - 0.18 * fall); before(this.q, 0, 2, 0.08 * rise - 0.1 * top); }
    // Falling: arms go up and out, knees bend, and it treads the air; after a second and more in earnest. Near the ground the legs reach down.
    const t0f = this.left === this.left ? 0.6 : 0.1, sink = ease(this.airT, t0f, t0f + 0.35) * ease(-g.vy, this.left === this.left ? 6 : 1.5, 8), long = ease(this.airT, 0.75, 1.35) * ease(-g.vy, 6, 12), legs = sink * (1 - this.hope);
    if (sink) {
      this.flap += dt * (5 + 5.5 * long);
      for (let k = 0, s = 1; k < 2; k++, s = -1) { const a = this.flap + (s > 0 ? 0 : 2.1); limb(this.q, k ? B.upperL : B.upperR, 0.55 + (0.24 + 0.7 * long) * cos(a) + 0.3 * this.hope, s * (1.2 + (0.16 + 0.42 * long) * sin(a) - 0.35 * this.hope), 0.55 + 0.25 * sin(a + 1), s, sink); }
      before(this.q, B.spine * 4, 2, -0.12 * sink); before(this.q, B.chest * 4, 2, -0.08 * sink + 0.08 * long * sin(this.flap)); before(this.q, B.chest * 4, 0, 0.12 * long * sin(this.flap * 0.7)); before(this.q, B.head * 4, 2, -0.22 * sink);
    }
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i], r = this.row, s = (mirror ? 1 - i : i) as 0 | 1;
      f.since += dt;
      footAt(F, s, t / c.length, r);
      if (mirror) { r[2] = -r[2]; r[4] = -r[4]; r[5] = -r[5]; r[9] = -r[9]; }
      r[0] = (r[0] - b.hips[0]) * (one ? 0.74 : 1) + H[0]; r[2] = (r[2] - b.hips[2]) + H[2]; r[1] -= y - base;
      if (one) { const last = s !== LEAD ? 1 : 0; /* `s` is the actor's foot already */ r[1] = max(0.02, r[1]) + 0.05 * top + (last ? 0.1 : 0.03) * through * top; r[0] += (last ? 0.22 : -0.07) * through * (1 - ease(v, 4, 8)) * (1 - ease(u, 0.7, 1)); } else { const first = i === this.lead2, t = top * (first ? (kind === 2 ? 0.75 : 1) : kind === 1 ? 0.3 : kind === 2 ? 0.62 : 0.78); r[0] += (kind === 2 ? -0.24 : kind === 1 && first ? 0.1 : -0.02) * t + 0.05 * fall; r[0] += (first ? 1 : -0.6) * this.apart * fall; r[2] += (i ? -0.6 : 0.6) * this.apart * fall; r[1] += 0.27 * t; r[3] = -0.42 * (1 - fall) - (kind === 2 ? 0.55 : 0.12) * t; r[8] = 0; const y = r[2] > 0 ? -0.12 : 0.12; r[4] = 0; r[5] = sin(y / 2); r[6] = 0; r[7] = cos(y / 2); after(r, 4, 2, r[3]); r[9] = y; }
      if (!one || s === LEAD) r[1] *= 1 - ease(near, 0.68, 0.98); // the foot that lands is down in time
      if (legs) { const a = this.flap + i * PI, p = (-0.45 - r[3]) * legs; r[0] += legs * ((i === this.lead2 ? 0.17 : -0.13) + (0.05 + 0.17 * long) * sin(a)); r[1] += legs * ((i === this.lead2 ? 0.3 : 0.2) + (0.04 + 0.12 * long) * cos(a)); r[2] += legs * (i ? -0.05 : 0.05); r[3] += p; after(r, 4, 2, p); }
      if (f.down) { // still pushing off: the foot stays until the leg is stretched, `legs` lets it go
        this.hold(f, null, 0);
        if (f.since < 0.1) continue;
        this.capture(f, r); f.from = 1;
      } else if (f.torn || f.from === 0) { this.capture(f, r); f.from = 1; }
      this.follow(f, r, 1 - ease(f.since, 0.03, 0.23)); f.tilt *= DIE.r12;
      if (!leapt && g.floor && this.airT < 0.6) { // stepped off an edge: the foot that is behind comes over it and not through it
        const n = f.now, h = g.floor(this.wx(n[0], n[2]), this.wz(n[0], n[2])), up = h === null ? 0 : h - g.y - n[1]; f.over = up > 0 && up < 0.6 ? max(f.over, min(up, 0.34)) : f.over * DIE.r16; n[1] += f.over;
      } else f.over = 0;
    }
    this.weight[0] = this.feet[0].down ? 0.5 : 0; this.weight[1] = this.feet[1].down ? 0.5 : 0;
    this.sit *= DIE.r10;
    this.phase = (this.phase + v * dt * 0.1) % 1;
  }

  private run0: Float32Array | null = null;
  /** Arms of a runner, both at the middle of their swing. */
  private runArms() { const b = new Body(), o = new Float32Array(24), c = clip('run'); for (let i = 0; i < 2; i++) { c.at(i ? 0.77 : 0.27, b); const u = i ? B.upperL : B.upperR; o.set(b.q.subarray(u * 4, u * 4 + 12), i * 12); } return o; }

  // ---- moves on top ----
  private sampleAct(a: NonNullable<Mover['act']>, b: Body) {
    a.m.sample(a.t, b);
    if (a.o.mirror) { b.hips[2] = -b.hips[2]; b.mirror(); }
  }
  /** Feet and legs of a whole-body move, `w` how far it is on. Where it stands the feet stay nailed; where it steps, jumps or lies they follow it. */
  private actFeet(w: number) {
    const b = this.t2, f = this.two;
    for (let i = 0; i < 2; i++) {
      const s = this.feet[i], e = i * FOOT, up = f[e + 1] > 0.035 || abs(f[e + 3]) > 0.5 || b.hips[1] < 0.3;
      this.raw[i] += ((up ? 1 : 0) - this.raw[i]) * (1 - DIE.r16);
      // Over with the step: stand where the foot has come down.
      if (up) this.lifted[i] = true;
      else if (this.lifted[i] && this.raw[i] < 0.75) { this.lifted[i] = false; if (!s.T) { this.nail(s, f[e], f[e + 2], turnAt(f, e)); s.calm = -1; this.onstep?.(i as 0 | 1, 0.35, s.X, s.Z); } }
      this.up[i] = up;
    }
    this.rawLegs = w;
  }
  private readonly up = [false, false];
  private rawLegs = 0; private readonly raw = [0, 0]; private readonly lifted = [false, false];

  /** Everything that lies on top of the movement: leaning, looking, breathing, softness, and what is being played. */
  private layers(dt: number, v: number, mode: 'stand' | 'move' | 'air') {
    const g = this.go, q = this.q, H = this.hips, a = this.act;
    // Lean into speeding up, back against slowing down; into the bend; up the slope.
    // While it is still turning round to where it goes there is nothing to push against: half of the lean, or it is thrown over instead of setting off.
    const round = mode === 'move' ? 1 - 0.55 * ease(abs(this.dir) + 0.6 * abs(wrap(g.yaw - this.face)), 0.35, 1.2) : 1, hard = min(1, 0.5 + v / 14) * round, lean = clamp(this.af * (this.af > 0 ? 0.0125 : 0.0085), -0.2, 0.36 * hard) + (this.grade > 0 ? min(0.2, this.grade * 0.42) : this.grade * 0.22) + (this.back ? -0.05 : 0), bank = clamp((this.as * 0.006 - this.om * min(v, 7) * 0.03) * hard, -0.24, 0.24);
    this.leanV += ((lean - this.lean) * 420 - this.leanV * 34) * dt; this.lean += this.leanV * dt;
    this.bankV += ((bank - this.bank) * 240 - this.bankV * 26) * dt; this.bank += this.bankV * dt;
    // The hips swing on when the feet stop, and give in after a landing. The arms are pendulums.
    this.pushV += (-this.push * 230 - this.pushV * 22 - clamp(this.af, -30, 30) * 0.42) * dt; this.push = clamp(this.push + this.pushV * dt, -0.1, 0.1);
    this.hurt *= DIE.slow;
    { const k = this.blow * (1 - DIE.d); this.blow -= k; this.squatV -= k; }
    this.squatV += (-this.squat * (190 - 120 * this.hurt) - this.squatV * (21 - 8 * this.hurt)) * dt; this.squat = clamp(this.squat + this.squatV * dt, -0.44, 0.05);
    this.hangV += (-this.hang * 75 - this.hangV * 7.5 - clamp(this.af, -30, 30) * (mode === 'move' ? 0.25 : 0.7) + this.squat * (mode === 'stand' ? 30 : 10)) * dt; this.hang = clamp(this.hang + this.hangV * dt, -0.6, 0.6);
    H[0] += this.push - this.lean * 0.05; H[1] += this.squat + this.sit + this.jolt; H[2] += this.bank * 0.35;
    if (this.prop0) { this.prop0 /= 1 + dt / 0.28; if (this.prop0 < 0.01) this.prop0 = 0; }
    if (this.lurch || this.reel || this.arms0) { this.lurch /= 1 + dt / 0.3; if (abs(this.lurch) < 0.01) this.lurch = 0; this.arms0 /= 1 + dt / 0.22; if (this.arms0 < 1e-3) this.arms0 = 0; this.reel += (this.lurch - this.reel) * (dt / (dt + 0.06)); if (!this.lurch && abs(this.reel) < 1e-3) this.reel = 0; }
    const way = this.way, on = mode === 'air' ? max(0, 1 - this.airT / 0.16) : 1, D = this.drive * on, K = this.brake * on, G = this.dig * on, bend = this.lean - this.squat * 1.15 + way[WAY.stoop] * on + 0.4 * hard * D + 0.12 * G + (this.reel > 0 ? 0.42 : 0.3) * this.reel;
    H[0] -= 0.02 * K; H[1] -= 0.015 * abs(this.reel) + (this.running ? 0.004 : 0.03) * D + 0.055 * K + (v > 5 ? 0.035 : 0.06) * G + (mode === 'stand' ? way[WAY.low] : 0);
    // More of a start is in the back than in the hips, or the legs would have to catch up with them.
    before(q, 0, 2, -bend * 0.4 + this.squat * 0.3 + 0.24 * K + 0.11 * hard * D); before(q, 0, 0, this.bank * 0.7);
    const tall = mode === 'stand' ? 1 : 0, lax = mode === 'stand' ? this.slack * (a && !a.o.upper ? 1 - ease(a.w, 0, 1) : 1) : 0;
    const low = -bend * 0.35 - 0.2 * K - 0.11 * hard * D + 0.05 * tall, high = -bend * 0.25 - 0.17 * K + 0.035 * tall, d = mode === 'move' ? this.dir : 0;
    // In a turn the hips are ahead of the chest by up to 70 degrees. The back bends forward all the same: about what is sideways for the figure, not for the hips, or a bow becomes a fold to the side.
    if (abs(d) > 0.06) { const e = 0.62 * d; sway3(q, B.spine * 4, -low * sin(d), 0, low * cos(d)); sway3(q, B.chest * 4, -high * sin(e) + this.bank * 0.2, 0, high * cos(e)); }
    else { before(q, B.spine * 4, 2, low); before(q, B.chest * 4, 2, high); before(q, B.chest * 4, 0, this.bank * 0.2); }
    before(q, B.neck * 4, 2, bend * 0.35 + 0.08 * K - 0.045 * tall); before(q, B.head * 4, 2, bend * 0.35 + 0.05 * K - way[WAY.head] * on - 0.04 * tall); before(q, B.head * 4, 0, -this.bank * 0.6);
    { // shoulders and arms as they carry them
      const own = a ? 1 - ease(a.w, 0, 1) : 1, up = (way[WAY.shrug] + 0.05 * D) * own, wide = (way[WAY.spread] + 0.16 * G + 0.12 * K + this.arms0 + (this.reel < 0 ? 1.1 : 0.62) * abs(this.reel)) * own, elbow = way[WAY.elbow] * (this.running ? 0.4 : 1) * own - 0.13 * lax, pk = g.feel.pockets, free = own * (this.running ? 0 : on);
      if (abs(up) + abs(wide) + abs(elbow) > 0.008 || this.reel || this.prop0 || pk[0] + pk[1] + this.idle0[0] + this.idle0[1] + this.pocket[0] + this.pocket[1] > 0.004) for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1, u = (i ? B.upperL : B.upperR) * 4, k = (this.pocket[i] += (max(pk[i], mode === 'stand' ? this.idle0[i] : 0) * free * (1 - g.hands[i]) - this.pocket[i]) * min(1, dt * 5));
        if (abs(up) > 0.008) before(q, (i ? B.collarL : B.collarR) * 4, 0, s * up);
        if (abs(wide) > 0.008) before(q, u, 0, s * wide * (i === this.lead ? 1.12 : 0.88));
        if (abs(elbow) > 0.01) after(q, u + 4, 2, elbow);
        if (this.reel) { before(q, u, 2, (this.reel > 0 ? 0.75 : -0.25) * abs(this.reel) * own * (i === this.lead ? 1.2 : 0.7)); after(q, u + 4, 2, 0.5 * abs(this.reel) * own); }
        if (this.prop0 > 0.01 && i === this.lead2) limb(q, u / 4, 0.62, i ? -0.12 : 0.12, 0.12, i ? -1 : 1, this.prop0 * own);
        if (k > 0.004) limb(q, u / 4, -0.36, i ? -0.16 : 0.16, 1.02, i ? -1 : 1, k);
      }
    }
    for (let i = 0; i < 2; i++) if (this.round[i] < ROUND) { this.round[i] += dt; before(q, (i ? B.upperL : B.upperR) * 4, 0, (i ? 0.72 : -0.72) * sin(PI * sqrt(min(1, this.round[i] / ROUND)))); }
    if (abs(this.hang) + lax > 0.002) for (let k = 0; k < 2; k++) { before(q, (k ? B.upperL : B.upperR) * 4, 2, this.hang - 0.1 * lax); if (this.hang > 0.002) after(q, (k ? B.foreL : B.foreR) * 4, 2, this.hang * 0.4); }
    // Breathing, deeper after running.
    this.breath += dt * (1.5 + this.work * 2.6);
    const br = sin(this.breath) * (0.009 + this.work * 0.022) * (this.running ? 0.4 : 1);
    before(q, B.chest * 4, 2, br); before(q, B.neck * 4, 2, -br * 0.8); before(q, B.collarR * 4, 0, -br * 1.6); before(q, B.collarL * 4, 0, br * 1.6);
    // A hand that is busy does not swing.
    if (g.hands[0] || g.hands[1]) { const h = this.rest(); for (let i = 0; i < 2; i++) if (g.hands[i]) for (let b = i ? B.upperL : B.upperR, e = b + 3; b < e; b++) toward(q, b * 4, h.q, b * 4, g.hands[i] * 0.92); }
    // Looking around: the eyes lead, so the head goes first and the chest helps.
    if (!g.look && (this.glanceT -= dt) < 0) { this.glanceT = 1.5 + this.rnd() * 5; this.glance = this.rnd() < 0.45 ? 0 : (this.rnd() - 0.5) * (mode === 'stand' ? 0.9 : 0.7); }
    let oy = 0, op = 0;
    if (g.look) { // where the head points by itself, so that it ends up at what it looks at
      for (let e = 0; e < 4; e++) Q8[e] = q[e];
      for (let b = B.spine; b <= B.head; b++) mul(Q8, 0, Q8, 0, q, b * 4);
      spin(V3, 0, Q8, 0, 1, 0, 0); oy = atan2(-V3[2], V3[0]); op = Math.asin(clamp(V3[1], -1, 1));
    }
    const behind = wrap(g.yaw - this.face), turning = mode === 'stand' ? clamp(this.om * 0.08 + behind * 1.25, -1.05, 1.05) : clamp(this.om * 0.13, -0.7, 0.7), ly = g.look ? clamp(soft(wrap(g.look.yaw + (mode === 'stand' ? behind : 0)), 1.5) - oy, -1.4, 1.4) : this.glance * (this.running ? 0.35 : 1) * (a ? 0 : 1) + turning, lp = g.look ? clamp(clamp(g.look.pitch, -0.9, 0.8) - op, -1, 1) : 0;
    this.lookYV += ((ly - this.lookY) * 190 - this.lookYV * 26) * dt; this.lookY += this.lookYV * dt;
    this.lookPV += ((lp - this.lookP) * 130 - this.lookPV * 21) * dt; this.lookP += this.lookPV * dt;
    const y = this.lookY, p = this.lookP;
    if (abs(y) > 0.002 || mode === 'stand') { before(q, B.chest * 4, 1, y * 0.14); before(q, B.spine * 4, 1, y * 0.08); this.turnHead(y * 0.22, y * 0.56, a ? 0.7 * (1 - ease(a.w, 0, 1)) : 0.7); }
    if (abs(p) > 0.002) { after(q, B.head * 4, 2, p * 0.62); after(q, B.neck * 4, 2, p * 0.28); before(q, B.chest * 4, 2, p * 0.1); }
    // What is being played.
    if (!a) return;
    const speed = a.o.speed ?? 1, fade = a.o.fade ?? 0.18, out = a.o.out ?? a.o.fade ?? 0.22, before0 = a.t;
    a.t += dt * speed;
    if (a.m.root && !a.out) { a.m.root(before0, V3); const x0 = V3[0], z0 = V3[1], y0 = V3[2]; a.m.root(a.t, V3); const sg = a.o.mirror ? -1 : 1, dx = V3[0] - x0, dz = (V3[1] - z0) * sg, c = cos(y0 * sg), s = sin(y0 * sg), fx = dx * c - dz * s, fz = dx * s + dz * c; this.carried[0] = -sin(g.yaw) * fx + cos(g.yaw) * fz; this.carried[1] = -cos(g.yaw) * fx - sin(g.yaw) * fz; this.carried[2] = (V3[2] - y0) * sg; }
    if (!a.out && !a.m.loop && a.t >= a.to - (a.o.hold ? 0 : out * speed)) { if (a.o.hold) a.t = a.to; else a.out = true; } else if (a.m.loop && a.o.to !== undefined && a.t >= a.to) a.out = !a.o.hold;
    a.t = a.m.loop ? a.t : min(a.t, a.to);
    a.w = clamp(a.w + (a.out ? -dt / max(0.01, out) : dt / max(0.01, fade)), 0, 1);
    if (a.o.upper || mode !== 'stand') {
      const w = ease(a.w, 0, 1), b = this.t2;
      this.sampleAct(a, b);
      const m = a.m.arms, go = !m && mode === 'move'; if (go) for (let i = 0; i < 2; i++) USED[i] = used(b.q, i ? B.upperL : B.upperR);
      for (let e = B.spine; e < TOP; e++) toward(q, e * 4, b.q, e * 4, w * (m ? (e < B.collarR ? 0 : m[(e < B.collarL) !== !!a.o.mirror ? 0 : 1]) : go ? (e === B.spine ? 0.3 : e === B.chest ? 0.55 : e < B.collarR ? 1 : USED[e < B.collarL ? 0 : 1]) : e === B.spine ? 0.6 : 1)); // on the way legs, back and an arm that has nothing to do with it go on walking: nobody runs with one arm hanging because the other one waves
    }
    if (this.nods && (!a.own || !a.o.upper)) this.nods = null;
    if (this.nods?.head) { const o = NOD3, w = ease(a.w, 0, 1), m = a.o.mirror ? -1 : 1; o[0] = o[1] = o[2] = 0; this.nods.head(a.t, o); if (o[0]) { const more = clamp(m * o[0] + this.lookY, -1.15, 1.15) - this.lookY; o[0] = m * o[0] * more > 0 ? m * more : 0; } /* they may be looking that way already: a neck has one end for all of it */ if (o[0]) this.turnHead(0.4 * w * m * o[0], 0.6 * w * m * o[0]); for (let e = B.neck, k = 0.4 * w; e <= B.head; e++, k = 0.6 * w) { after(q, e * 4, 2, -k * o[1]); before(q, e * 4, 0, m * k * o[2]); } }
    if (a.out && a.w <= 0) { this.act = null; this.rawLegs = 0; this.raw[0] = this.raw[1] = 0; this.lifted[0] = this.lifted[1] = this.up[0] = this.up[1] = false; a.o.done?.(); }
  }

  /** Turn neck and head to the left about the upright. The neck leans forward, and a head that turned about it would tip over toward a shoulder: people keep their eyes level. `level`: so much of a tilt that is in the recording, whose actor looked somewhere else, is taken out as well. */
  private turnHead(neck: number, head: number, level = 0) {
    const q = this.q; for (let e = 0; e < 4; e++) Q8[e] = q[e];
    mul(Q8, 0, Q8, 0, q, B.spine * 4); mul(Q8, 0, Q8, 0, q, B.chest * 4); upright(q, B.neck * 4, neck); mul(Q8, 0, Q8, 0, q, B.neck * 4); upright(q, B.head * 4, head);
    if (level) { const h = B.head * 4, x = q[h], y = q[h + 1], z = q[h + 2], w = q[h + 3]; after(q, h, 0, level * (UP3[0] * 2 * (x * z + w * y) + UP3[1] * 2 * (y * z - w * x) + UP3[2] * (1 - 2 * (x * x + y * y)))); } // how far its right side is up
  }

  /** Offsets of the last change, legs, and the finished body. */
  private finish(dt: number) {
    const { q, hips: H, o, ov, last } = this;
    if (this.pending >= 0) { // the movement has changed in this frame: whatever differs from what was shown stays as an offset
      for (let b = 0; b < TOP; b++) {
        mulBy(Q4, 0, last, b * 4, q, b * 4); toVec(o, b * 3, Q4, 0);
        mulBy(Q4, 0, last, b * 4, this.before2, b * 4); toVec(V3, 0, Q4, 0);
        for (let e = 0; e < 3; e++) ov[b * 3 + e] = clamp((V3[e] / dt) * this.pending, -7, 7);
      }
      for (let e = 0; e < 3; e++) { o[TOP * 3 + e] = this.lastHips[e] - H[e]; ov[TOP * 3 + e] = 0; }
      if (this.halt) { const S = this.fs, C = this.fc; ov[TOP * 3] = -this.lostX * S - this.lostZ * C; ov[TOP * 3 + 2] = this.lostX * C - this.lostZ * S; }
      this.pending = -1;
    }
    if (this.lively) {
      let most = 0;
      for (let g = 0; g < 5; g++) { RATE[g] = this.settle * LATE[g]; KEEP[g] = exp(-RATE[g] * dt); }
      for (let i = 0; i < TOP * 3 + 3; i++) { const g = GROUP[i], w = RATE[g], k = KEEP[g], c = ov[i] + w * o[i], x = (o[i] + c * dt) * k; ov[i] = (ov[i] - w * c * dt) * k; o[i] = x; if (abs(x) > most) most = abs(x); }
      for (let b = 0; b < TOP; b++) { const i = b * 3; fromVec(Q4, 0, o[i], o[i + 1], o[i + 2]); mul(q, b * 4, Q4, 0, q, b * 4); }
      for (let e = 0; e < 3; e++) H[e] += o[TOP * 3 + e];
      if (most < 0.002) this.lively = false;
    }
    for (let i = B.foreR * 4; ; i = B.foreL * 4) { // two bends on top of each other can fold an arm flat: no farther than the muscles let it
      if (abs(q[i + 3]) < 0.2) { const k = 0.98 / (hypot(q[i], q[i + 1], q[i + 2]) || 1), m = q[i + 3] < 0 ? -1 : 1; q[i] *= k; q[i + 1] *= k; q[i + 2] *= k; q[i + 3] = 0.199 * m; }
      if (q[i + 2] * q[i + 3] < 0) { const g = q[i + 3] < 0 ? -1 : 1; after(q, i, 2, -2 * atan2(q[i + 2] * g, hypot(q[i + 3], q[i + 1]))); } // nor past straight
      if (i === B.foreL * 4) break;
    }
    this.before2.set(last); last.set(q);
    this.lastHips.set(H);
    this.legs(H, q, dt);
    // Into the frame of the figure as it was given.
    const b = this.body, lag = wrap(this.face - this.go.yaw), c = cos(lag), s = sin(lag);
    b.q.set(q);
    b.hips[0] = H[0] * c + H[2] * s; b.hips[1] = H[1]; b.hips[2] = -H[0] * s + H[2] * c;
    if (lag) before(b.q, 0, 1, lag);
    b.q.set(LEGS, TOP * 4);
    b.solve();
  }

  private drop = 0; private firm = 0; private blow = 0;
  /** Arms hang at the sides: somebody who stands in no special way. */
  private slack = 0;
  private legs(H: Float32Array, q: Float32Array, dt: number) {
    // The hips are not higher than the legs that carry allow. A foot that is left behind lifts its heel first.
    let drop = 0;
    // It may be more where the hips are still high from a curb.
    const J = this.joint, cd = cos(this.dir), sd = sin(this.dir), give = 0.05 + max(0, this.jolt + this.sit);
    for (let i = 0; i < 2; i++) {
      const F = this.feet[i], n = F.now, j = i * 3;
      spin(J, j, q, 0, 0, 0, i ? -HIP : HIP);
      for (let e = 0; e < 3; e++) J[j + e] += H[e];
      // A foot that is about to land counts already.
      const near = F.down ? 1 : this.mode !== 'air' && !F.torn ? ease(F.T ? F.t / F.T : F.way, 0.7, 1) : 0;
      F.lift = 0;
      if (!near || this.raw[i] * this.rawLegs > 0.5) continue;
      const yaw = this.yawOf(F), tilt = F.tilt;
      ankle(n, yaw, tilt);
      let x = O3[0] - J[j], y = O3[1] - J[j + 1], z = O3[2] - J[j + 2], d = sqrt(x * x + y * y + z * z), R = LONG * reach(d / LONG, this.firm);
      if (d - R < 1e-5) continue;
      const late = (this.back ? 1 : -1) * (x * cd - z * sd), heel = F.down || this.mode === 'stand' ? (F.down ? 1 : near) * (this.mode === 'air' ? 1 : ease(late, -0.04, 0.1) * (1 - this.firm) + ease(late, 0.05, 0.2) * this.firm) : 0;
      if (heel > 0) { // the heel comes up until the leg is short enough
        const want = d - (d - R) * heel, r0 = n[3];
        let a = min(n[3], 0), da = d - want, b = max(-1.3, a - (this.mode === 'air' ? 17 : 34) * dt);
        n[3] = b; ankle(n, yaw, tilt);
        let db = hypot(O3[0] - J[j], O3[1] - J[j + 1], O3[2] - J[j + 2]) - want;
        if (db > 0) { if (F.down) { F.down = false; F.torn = true; } } // not even on tiptoe: it has to go
        else for (let t = 0; t < 7; t++) { const c = t & 1 ? (a + b) / 2 : a + ((b - a) * da) / (da - db); n[3] = c; ankle(n, yaw, tilt); const dc = hypot(O3[0] - J[j], O3[1] - J[j + 1], O3[2] - J[j + 2]) - want; if (dc > 0) { a = c; da = dc; } else { b = c; db = dc; } if (abs(dc) < 2e-4) break; }
        this.rolled(F, r0 + (n[3] - r0) * min(1, heel * 4)); F.lift = n[3] - r0;
        if (F.torn) continue;
        ankle(n, yaw, tilt); x = O3[0] - J[j]; y = O3[1] - J[j + 1]; z = O3[2] - J[j + 2]; d = sqrt(x * x + y * y + z * z);
        R = min(R, d);
      }
      if (d > R + 1e-5) { const h = x * x + z * z, room = R * R - h, low = room > 0 ? -y - sqrt(room) : 0.3; drop = max(drop, min(low, give) * near); if (low > give && F.down) { F.torn = true; if (low > give + 0.03) F.down = false; } }
    }
    this.drop = drop > this.drop ? drop : drop + (this.drop - drop) * DIE.r13;
    if (this.drop > 1e-4) { H[1] -= this.drop; J[1] -= this.drop; J[4] -= this.drop; }
    for (let i = 0; i < 2; i++) {
      const F = this.feet[i], n = F.now, j = i * 3, e = i * 16;
      if (!F.down) this.within(F, i as 0 | 1);
      F.roll = n[3];
      ankle(n, this.yawOf(F), F.tilt);
      leg(LQ, 0, 4, J[j], J[j + 1], J[j + 2], O3[0], O3[1], O3[2], n[9]);
      mulInv(LEGS, e, q, 0, LQ, 0); mulInv(LEGS, e + 4, LQ, 0, LQ, 4); mulInv(LEGS, e + 8, LQ, 4, n, 4); if (F.tilt) after(LEGS, e + 8, 2, F.tilt); if (F.cant) after(LEGS, e + 8, 0, -F.cant);
      LEGS[e + 12] = 0; LEGS[e + 13] = 0; LEGS[e + 14] = sin(n[8] / 2); LEGS[e + 15] = cos(n[8] / 2);
      const raw = this.raw[i] * this.rawLegs;
      if (raw > 0.004) for (let b = 0; b < 4; b++) toward(LEGS, e + b * 4, this.t2.q, (TOP + i * 4 + b) * 4, raw);
      const x = this.wx(n[0], n[2]), y = this.go.y + n[1], z = this.wz(n[0], n[2]);
      F.vx = (x - F.px) / dt; F.vy = (y - F.py) / dt; F.vz = (z - F.pz) / dt; F.vr = (n[3] - F.pr) / dt; F.pr = n[3]; F.px = x; F.py = y; F.pz = z;
    }
  }
}

/** Not everything arrives at once: the head is there first, then hips and back, the shoulders after them, and arms and hands come last. How fast each goes, against `settle`, and which of the five groups a number belongs to:
 *  three for every bone above the legs, three for the place of the hips. */
const LATE = [1, 0.92, 1.2, 0.82, 0.77], RATE = [0, 0, 0, 0, 0], KEEP = [0, 0, 0, 0, 0], GROUP = new Uint8Array(TOP * 3 + 3).map((_, i) => [0, 0, 1, 2, 2, 1, 3, 4, 4, 1, 3, 4, 4, 0][down(i / 3)]);
/** Turn a bone about what is up for the figure, seen from the frame it lives in, which Q8 holds. */
function upright(q: Float32Array, at: number, a: number) { const X = Q8[0], Y = Q8[1], Z = Q8[2], W = Q8[3]; UP3[0] = 2 * (X * Y + W * Z); UP3[1] = 1 - 2 * (X * X + Z * Z); UP3[2] = 2 * (Y * Z - W * X); sway3(q, at, UP3[0] * a, UP3[1] * a, UP3[2] * a); }
const UP3 = [0, 1, 0];
/** How much a gesture does with an arm: 0 while it only hangs there. */
function used(q: ArrayLike<number>, upper: number) { const r = (LAX ??= pose(new Body(), stand())).q; let far = 2; for (let o = upper * 4, k = 0; k < 2; k++, o += 4) far -= abs(q[o] * r[o] + q[o + 1] * r[o + 1] + q[o + 2] * r[o + 2] + q[o + 3] * r[o + 3]); return ease(far, 0.03, 0.14); }
let LAX: Body | null = null; const USED = [1, 1];
/** What looks no worse with left and right swapped. */
const MIRROR = new Set(['scratch', 'yawn', 'idle_look', 'stretch', 'idle:elbow', 'idle:chin', 'idle:neck', 'idle:hair', 'idle:behind']);
/** Moves and ways to stand that look alike. */
const SAME: Record<string, string> = { idle_crossed: 'folded', 'idle:folded': 'folded', idle_hips: 'hips', 'idle:hips': 'hips', 'idle:pockets': 'pockets', 'idle:deep': 'pockets' };

/** What is left after one picture of things that die away, by how fast they do: the same for everybody in it, so it is worked out once. `r7` is seven times a second. */
const DIE = { dt: -1, a: 0, b: 0, c: 0, r7: 0, r4: 0, r3: 0, r11: 0, r6: 0, r12: 0, r10: 0, r13: 0, slow: 0, d: 0, r25: 0, r9: 0, r14: 0, r16: 0 };
function dies(dt: number) { DIE.dt = dt; DIE.a = exp(-(dt / 0.07)); DIE.b = exp(-(dt * 26)); DIE.c = exp(-(dt / 0.045)); DIE.r7 = exp(-(dt * 7)); DIE.r4 = exp(-(dt * 4)); DIE.r3 = exp(-(dt * 3)); DIE.r11 = exp(-(dt * 11)); DIE.r6 = exp(-(dt * 6)); DIE.r12 = exp(-(dt * 12)); DIE.r10 = exp(-(dt * 10)); DIE.r13 = exp(-(dt * 13)); DIE.slow = exp(-(dt * 1.6)); DIE.d = exp(-(dt / 0.035)); DIE.r25 = exp(-(dt * 25)); DIE.r9 = exp(-(dt * 9)); DIE.r14 = exp(-(dt * 14)); DIE.r16 = exp(-(dt * 16)); }
/** Where the ankle is above a foot at `n` that is turned by `yaw`, rolled, and stands on a slope. */
function ankle(n: Float64Array, yaw: number, tilt: number) {
  roll(n[3], O2);
  const x = O2[0], y = O2[1] + UP, c = tilt ? cos(tilt) : 1, s = tilt ? sin(tilt) : 0, a = c * x - s * y;
  O3[0] = n[0] + cos(yaw) * a; O3[1] = n[1] + s * x + c * y; O3[2] = n[2] - sin(yaw) * a;
}
/** From one height to another round an edge: up soon, but several steps at once only as it comes forward; down with the body, or the heel would fly up behind it. */
const rise = (a: number, b: number, u: number) => { const c = b - a; if (c < 0) return a + c * (u * 0.6 + ease(u, 0.1, 1) * 0.4); const k = ease(c, 0.25, 0.55); return a + c * (ease(u, 0, 0.62) * (1 - k) + (u * 0.6 + ease(u, 0.1, 0.95) * 0.4) * k); };
/** Part of the way through the air, also for a foot that had to step again. */
const p1 = (F: Foot, p: number) => (F.T ? min(1, F.t / AGAIN) : p);
/** How far a foot in a row is turned to the left. */
const turnAt = (r: Float64Array, at: number) => { spin(V3, 0, r, at + 4, 0, 0, 1); return atan2(V3[0], V3[2]); };
/** The foot in front in the middle of the recorded leap. */
const LEAD = 1;
/** How fast the game brings speeds to what the keys say, a second (`src/player/player.ts`). */
const EASE = 14;
/** Seconds that an arm takes to come round the hip. */
const ROUND = 0.3;
/** Seconds of a step that has to be taken again. */
const AGAIN = 0.19;
/** Samples of the ground along a foot: from `AT0` behind the ankle every `GAP`; the heel is number `HEEL0`, the sole seven of them long. */
const GAP = 0.042, HEEL0 = 8, AT0 = -0.062 - HEEL0 * GAP, STEPS = new Float64Array(20), SPOT = [0, 0, 0, 0, 0], O3 = [0, 0, 0];
/** Set an arm by angles: forward, out to the side, bend of the elbow; `w` how much of it. */
function limb(q: Float32Array, upper: number, forward: number, side: number, elbow: number, s: number, w: number) {
  A4[0] = A4[1] = A4[2] = 0; A4[3] = 1; after(A4, 0, 2, forward); after(A4, 0, 0, -side); after(A4, 0, 1, s * 0.25); toward(q, upper * 4, A4, 0, w);
  A4[0] = A4[1] = 0; A4[2] = sin(elbow / 2); A4[3] = cos(elbow / 2); toward(q, (upper + 1) * 4, A4, 0, w);
}
const NOD3: [number, number, number] = [0, 0, 0], A4 = [0, 0, 0, 1], Q8 = [0, 0, 0, 1], Q4 = [0, 0, 0, 1], V3 = [0, 0, 0], O2 = [0, 0], LQ = new Float64Array(8), LEGS = new Float32Array(32), ZERO = (() => { const r = new Float64Array(FOOT); r[7] = 1; return r; })();
export { STYLES } from './gait';
