import { BALL, BAT, BOWS, CUP, FIELD, LONG, type Mat, MID, MOUTH, RAILS, REST, TRACK, WIDE, WIRES } from './table';

/** A steel ball on a sloping table. No graphics here, so it can be played by tests.
 *
 *  Metres and seconds, x to the right, y up the table, z off the wood. Fixed steps of 1/960 s, whatever the picture does. In every step the ball is swept
 *  along its way and stops exactly where it touches something, so it cannot pass through a wall at any speed.
 *
 *  Three things make it feel like steel and not like a puck. It rolls: a rolling ball picks up only 5/7 of the slope. It has spin about all three axes, and
 *  whatever it touches changes that: a ball that comes off a wall is still rolling into it, and the wood takes the speed away. And the flippers are not
 *  infinitely strong: a coil turns them, and the weight of the ball holds them back. */

export const STEP = 1 / 960;
const R = BALL / 1000, SLOPE = (6.5 * Math.PI) / 180, G = 9.81;
/** Down the slope, and onto the wood. */
export const DOWN = G * Math.sin(SLOPE);
const ONTO = G * Math.cos(SLOPE);

/** How things throw a ball back: share of the speed at 1 mm/s, how fast that falls with the speed of the blow (1 / (1 + fall * v)), and friction. */
interface Stuff { e: number; fall: number; mu: number }
export const STUFF: Record<Mat | 'bat', Stuff> = {
  cloth: { e: 0.14, fall: 0, mu: 0.22 },
  rubber: { e: 0.82, fall: 0.1, mu: 0.45 }, wood: { e: 0.47, fall: 0.05, mu: 0.2 }, steel: { e: 0.62, fall: 0.05, mu: 0.12 },
  tank: { e: 0.4, fall: 0, mu: 0.2 }, star: { e: 0.34, fall: 0, mu: 0.25 }, gate: { e: 0.38, fall: 0.05, mu: 0.2 },
  bat: { e: 0.8, fall: 0.42, mu: 0.6 },
};
/** Everything one may turn to change the feel. */
export const FEEL = {
  /** Friction of steel on varnished wood while it slides, and the loss while it rolls. */
  slide: 0.12, roll: 0.006,
  /** How fast a ball loses spin about the upright axis, 1/s². */
  spin: 9,
  /** What the coil does to an empty flipper, and what the spring does on the way back, both in 1/s². */
  coil: 2900, spring: 1250,
  /** Moment of inertia of a flipper for each kilogram of ball, m². */
  bat: 2.4e-3,
  /** The rubber of a flipper that stands still, and the cloth on the rails that lead there, hold back a ball that rolls along them: share of its speed for each second, and more of
   *  it the faster it is, for each metre. Without that a ball is fastest at the tip, where the aim changes quickest. */
  cling: [2.5, 8], cloth: [1, 8.5],
  /** A shove: metres a second it gives to a ball, for how long, and how far the table goes. */
  shove: 0.34, shoving: 0.05,
};

export type What = Mat | 'bat' | 'ball' | 'wire' | 'cup' | 'out' | 'on' | 'off' | 'lost' | 'plunge' | 'still' | 'flap' | 'drop';
/** Told of everything that happens: what, which one, how hard in metres a second. */
export type Heard = (what: What, id: string, force: number, b: Ball) => void;

export interface Ball {
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  /** Spin about x, y and the upright axis, 1/s. */ wx: number; wy: number; wz: number;
  /** On the plunger, in play, on the track (then `s` metres along it, `u` its speed), in the cup, or gone. */
  at: 'rest' | 'play' | 'track' | 'cup' | 'gone'; s: number; u: number;
  /** Seconds it has not moved, unless it lies on a flipper: there one may hold it as long as one likes. */
  still: number;
  /** Fell under the apron on this side: left, river, right. */
  side: number;
  /** When it last lay against a flipper, in seconds of the table. */
  lay: number;
}
export const ball = (): Ball => ({ x: REST[0] / 1000, y: REST[1] / 1000, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, at: 'rest', s: 0, u: 0, still: 0, side: 0, lay: -1e9 });

const D = Math.PI / 180, mm = 1 / 1000;

// ------------------------------------------------------------------ walls --
/** One piece of a rail, ready for the sweep: a line with round ends, or a bow. */
interface Bit {
  id: string; m: Mat; e: number; fall: number; mu: number; kick: number;
  /** 0 a line, 1 a single post, 2 a bow with the ball inside. */
  kind: number;
  ax: number; ay: number; bx: number; by: number;
  /** Along it, length, and the direction to its left. */
  ux: number; uy: number; len: number; nx: number; ny: number;
  /** Distance of the middle of the ball at which it touches. */
  gap: number;
  flap: boolean; on: boolean;
  /** For a bow: direction of its middle, and the cosine of half its angle. */
  mx: number; my: number; half: number;
  /** When a kicker fired last, in steps. */
  fired: number;
}
const bits = (): Bit[] => {
  const l: Bit[] = [], put = (id: string, m: Mat, r: number, a: readonly [number, number], b: readonly [number, number] | null, flap = false, kick = 0) => {
    const [ax, ay] = [a[0] * mm, a[1] * mm], [bx, by] = b ? [b[0] * mm, b[1] * mm] : [ax, ay], len = Math.hypot(bx - ax, by - ay), ux = len ? (bx - ax) / len : 1, uy = len ? (by - ay) / len : 0;
    l.push({ id, m, ...STUFF[m], kick, kind: b ? 0 : 1, ax, ay, bx, by, ux, uy, len, nx: -uy, ny: ux, gap: R + r * mm, flap, on: true, mx: 0, my: 0, half: 0, fired: -1e9 });
  };
  for (const w of RAILS) {
    const n = w.at.length;
    if (n === 1) put(w.id, w.m, w.r, w.at[0], null, false, w.kick);
    for (let i = 0; i + 1 < n + (w.ring ? 1 : 0); i++) put(w.id, w.m, w.r, w.at[i], w.at[(i + 1) % n], w.flap, w.kick);
  }
  for (const b of BOWS) {
    put(b.id, b.m, 0, b.c, null);
    const q = l[l.length - 1], a = ((b.from + b.to) / 2) * D;
    q.kind = 2; q.len = b.r * mm; q.gap = b.r * mm - R; q.mx = Math.cos(a); q.my = Math.sin(a); q.half = Math.cos(((b.to - b.from) / 2) * D);
  }
  return l;
};

// ------------------------------------------------------------------ track --
/** The track as a line with its length so far, and what a ball weighs up at each point: slope and height together, for one kilogram. */
export const RAIL = (() => {
  const p = TRACK.map((q) => q.map((v) => v * mm)), s = [0], up = p.map((q) => DOWN * q[1] + ONTO * q[2]);
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]));
  return { p, s, up, len: s[s.length - 1] };
})();
/** Where `s` metres along the track is. Writes x, y, z and the slope there into `out`. */
export function along(s: number, out: { x: number; y: number; z: number; pull: number; dx: number; dy: number }) {
  const T = RAIL, n = T.p.length;
  let i = 1;
  while (i < n - 1 && T.s[i] < s) i++;
  const a = T.p[i - 1], b = T.p[i], l = T.s[i] - T.s[i - 1], k = Math.max(0, Math.min(1, (s - T.s[i - 1]) / l));
  out.x = a[0] + (b[0] - a[0]) * k; out.y = a[1] + (b[1] - a[1]) * k; out.z = a[2] + (b[2] - a[2]) * k;
  out.pull = (T.up[i] - T.up[i - 1]) / l; out.dx = (b[0] - a[0]) / l; out.dy = (b[1] - a[1]) / l;
  return out;
}
/** Share of the pull that a ball on two wires turns into speed: it rolls on a smaller circle than on the wood. */
const WIRED = 0.6;
const IN = { x: MOUTH.x * mm, y: MOUTH.y * mm, dx: Math.sin(MOUTH.turn * D), dy: Math.cos(MOUTH.turn * D), half: (MOUTH.half - 4) * mm };

// --------------------------------------------------------------- flippers --
export interface Bat {
  /** -1 the left one, 1 the right one. */ side: number;
  x: number; y: number;
  /** Angle above the level line toward the middle of the table, and how fast it changes. */ a: number; w: number;
  /** The button is down. */ on: boolean;
  /** Seconds of the step at which `a` is right. */ at: number;
}
const LEN = BAT.len * mm, R0 = BAT.r0 * mm, R1 = BAT.r1 * mm, LOW = BAT.rest * D, HIGH = BAT.up * D, TAPER = (R0 - R1) / LEN, FLAT = Math.sqrt(1 - TAPER * TAPER);
export const bat = (side: number): Bat => ({ side, x: (MID + side * BAT.x) * mm, y: BAT.y * mm, a: LOW, w: 0, on: false, at: 0 });

/** What a sweep has found: when, and the direction from the thing to the ball. */
const hit = { t: 0, nx: 0, ny: 0 };
/** Distance from a flipper at angle `a` to a point, less its thickness. Leaves the direction in `hit`. */
function reach(f: Bat, a: number, x: number, y: number) {
  const s = -f.side, c = Math.cos(a), q = Math.sin(a), dx = (x - f.x) * s, dy = y - f.y, u = dx * c + dy * q, v = -dx * q + dy * c, w = v < 0 ? -1 : 1, h = v * w, k = u * FLAT - h * TAPER;
  let d: number, nu: number, nv: number;
  if (k < 0) { d = Math.hypot(u, h); nu = d > 0 ? u / d : 0; nv = d > 0 ? h / d : 1; d -= R0; } else if (k > LEN * FLAT) { const e = u - LEN; d = Math.hypot(e, h); nu = d > 0 ? e / d : 0; nv = d > 0 ? h / d : 1; d -= R1; } else { d = u * TAPER + h * FLAT - R0; nu = TAPER; nv = FLAT; }
  nv *= w;
  hit.nx = (nu * c - nv * q) * s; hit.ny = nu * q + nv * c;
  return d;
}

// ------------------------------------------------------------------- grid --
/** Which walls a ball can touch from each square of 30 mm within one step. */
const CELL = 0.03, COLS = Math.ceil(WIDE * mm / CELL) + 1, ROWS = Math.ceil(LONG * mm / CELL) + 1, FASTEST = 7.5;
const near = (() => {
  const list = bits(), far = CELL * 0.7072 + FASTEST * STEP + 0.0005, out: number[][] = [];
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL, l: number[] = [];
    list.forEach((b, k) => {
      if (b.kind === 2) { const d = Math.hypot(x - b.ax, y - b.ay); if (Math.abs(d - b.gap) < far && ((x - b.ax) * b.mx + (y - b.ay) * b.my) / d > b.half - 0.25) l.push(k); return; }
      const t = Math.max(0, Math.min(b.len, (x - b.ax) * b.ux + (y - b.ay) * b.uy));
      if (Math.hypot(x - b.ax - b.ux * t, y - b.ay - b.uy * t) < b.gap + far) l.push(k);
    });
    out.push(l);
  }
  return out;
})();

const S = { x: 0, y: 0, z: 0, pull: 0, dx: 0, dy: 0 };
const wires = WIRES.map((w) => { const [ax, ay, bx, by] = [...w.a, ...w.b].map((v) => v * mm), l = Math.hypot(bx - ax, by - ay); return { id: w.id, ax, ay, ux: (bx - ax) / l, uy: (by - ay) / l, l }; });
const cup = { x: CUP.c[0] * mm, y: CUP.c[1] * mm, r: CUP.r * mm, bowl: CUP.bowl * mm };
/** The cup is so deep, and a ball that has sunk this far no longer gets out over the rim. */
const DEEP = 0.007, CAUGHT = 0.0022;
/** The bowl is covered with red cloth: what it pulls toward the hole, m/s², and what the cloth takes away, share of the speed for each second. */
const BOWL = 6, CLOTH = 8;

export class Field {
  readonly balls: Ball[] = [];
  readonly bats: readonly [Bat, Bat] = [bat(-1), bat(1)];
  /** Steps since the beginning, and seconds. */
  n = 0; t = 0;
  heard: Heard = () => {};
  /** Length of the part of a step that is being worked out. */
  private dt = STEP;
  /** The table is being pushed: how long still, and which way the ball goes. */
  private push = 0; private px = 0; private py = 0;
  readonly bits = bits();
  /** Little differences between one kick and the next. */
  private seed: number;
  constructor(seed = 1) { this.seed = (seed * 48271) % 2147483647 || 1; }
  private rnd() { return (this.seed = (this.seed * 16807) % 2147483647) / 2147483647; }

  /** All of it once more, to try something out. */
  copy() { return new Field(1).take(this); }
  /** Become like another one. */
  take(o: Field) {
    while (this.balls.length > o.balls.length) this.balls.pop();
    o.balls.forEach((b, i) => { if (this.balls[i]) Object.assign(this.balls[i], b); else this.balls.push({ ...b }); });
    for (let i = 0; i < 2; i++) { const f = this.bats[i], g = o.bats[i]; f.a = g.a; f.w = g.w; f.on = g.on; f.at = g.at; }
    for (let i = 0; i < this.bits.length; i++) { this.bits[i].on = o.bits[i].on; this.bits[i].fired = o.bits[i].fired; }
    this.n = o.n; this.t = o.t; this.push = o.push; this.px = o.px; this.py = o.py; this.seed = o.seed;
    return this;
  }

  /** Stand a star up or lay it down, open the gate. */
  set(id: string, on: boolean) { for (const b of this.bits) if (b.id === id) b.on = on; }
  is(id: string) { return this.bits.some((b) => b.id === id && b.on); }
  /** Is a ball in the way of something that wants to come up? */
  clear(id: string) { return !this.bits.some((q) => q.id === id && this.balls.some((b) => { if (b.at !== 'play') return false; const t = Math.max(0, Math.min(q.len, (b.x - q.ax) * q.ux + (b.y - q.ay) * q.uy)); return Math.hypot(b.x - q.ax - q.ux * t, b.y - q.ay - q.uy * t) < q.gap + 0.002; })); }

  /** Let go of the plunger: metres a second. */
  plunge(v: number) { for (const b of this.balls) if (b.at === 'rest') { b.at = 'play'; b.vy = v; b.vx = 0; b.wx = -v / R * 0.3; b.still = 0; this.heard('plunge', '', v, b); } }
  /** Out of the cup again. */
  eject() { for (const b of this.balls) if (b.at === 'cup') { b.at = 'play'; b.z = 0; b.vz = 0; b.vx = CUP.out[0] + (this.rnd() - 0.5) * 0.02; b.vy = CUP.out[1] * (0.97 + 0.06 * this.rnd()); b.wx = -b.vy / R; b.wy = b.vx / R; b.wz = 0; b.still = 0; b.s = 0.2; } }
  /** Push the table. The ball goes this way: x to the right, y up, 1 for the full strength. */
  shove(x: number, y: number) { this.push = FEEL.shoving; this.px = (x * FEEL.shove) / FEEL.shoving; this.py = (y * FEEL.shove) / FEEL.shoving; }

  /** One step of STEP seconds. While a flipper swings at a ball it is cut finer: the coil adds so much in one step that the aim would hang on which step was the last. */
  step() {
    const fine = this.bats.some((f) => f.w !== 0 || (f.on ? f.a < HIGH - 1e-9 : f.a > LOW + 1e-9)) && this.balls.some((b) => b.at === 'play' && b.y < 0.3), k = fine ? 8 : 1;
    this.n++;
    for (let i = 0; i < k; i++) this.part(STEP / k);
  }

  private part(dt: number) {
    this.t += dt; this.dt = dt;
    for (const f of this.bats) this.drive(f, dt);
    for (const b of this.balls) {
      if (b.at === 'play') this.roll(b, dt); else if (b.at === 'track') this.ride(b, dt); else if (b.at === 'rest') { b.x = REST[0] * mm; b.y = REST[1] * mm; }
    }
    if (this.balls.length > 1) this.meet();
    for (const f of this.bats) { f.a += f.w * (dt - f.at); f.at = 0; if (f.a > HIGH) f.a = HIGH; else if (f.a < LOW) f.a = LOW; }
    for (const b of this.balls) if (b.at === 'play') this.free(b);
    if (this.push > 0) this.push -= dt;
  }

  /** Coil and spring. At a stop a flipper comes to rest with a small knock. */
  private drive(f: Bat, dt: number) {
    const add = (f.on ? FEEL.coil : -FEEL.spring) * dt;
    if (f.a >= HIGH - 1e-9 && f.w > 0) f.w = f.w > 6 && f.on ? f.w * -0.1 : 0; else if (f.a <= LOW + 1e-9 && f.w < 0) f.w = f.w < -6 ? f.w * -0.16 : 0;
    f.w += add;
    if ((f.a >= HIGH - 1e-9 && f.w > 0 && f.w <= add) || (f.a <= LOW + 1e-9 && f.w < 0 && f.w >= add)) f.w = 0; // it lies against the stop
  }

  private roll(b: Ball, dt: number) {
    // Slope, shoves, and the wood below: friction pulls until the ball rolls without sliding.
    b.vy -= DOWN * dt;
    if (this.push > 0) { b.vx += this.px * dt; b.vy += this.py * dt; }
    if (b.z <= 0) {
      const sx = b.vx - R * b.wy, sy = b.vy + R * b.wx, s = Math.hypot(sx, sy), most = 3.5 * FEEL.slide * ONTO * dt, k = s > most ? most / s / 3.5 : 1 / 3.5;
      b.vx -= sx * k; b.vy -= sy * k; b.wx -= (2.5 / R) * sy * k; b.wy += (2.5 / R) * sx * k;
      const w = Math.hypot(b.wx, b.wy), loss = ((2.5 * FEEL.roll * ONTO) / R) * dt;
      if (w > loss) { b.wx *= 1 - loss / w; b.wy *= 1 - loss / w; } else b.wx = b.wy = 0;
      const z = FEEL.spin * dt;
      b.wz = Math.abs(b.wz) > z ? b.wz - Math.sign(b.wz) * z : 0;
    } else { b.vz -= G * dt; b.z += b.vz * dt; if (b.z <= 0) { b.z = 0; this.heard('drop', '', -b.vz, b); b.vz = b.vz < -0.35 ? -b.vz * 0.3 : 0; } }
    const v = Math.hypot(b.vx, b.vy);
    if (v > FASTEST) { b.vx *= FASTEST / v; b.vy *= FASTEST / v; }
    if (this.dish(b, dt)) return;

    const x0 = b.x, y0 = b.y;
    let left = dt, t0 = 0;
    for (let turn = 0; turn < 10 && left > 1e-9; turn++) {
      const cell = near[Math.min(ROWS - 1, Math.max(0, Math.floor(b.y / CELL))) * COLS + Math.min(COLS - 1, Math.max(0, Math.floor(b.x / CELL)))];
      let t = left, nx = 0, ny = 0, q: Bit | null = null, f: Bat | null = null;
      for (let i = 0; i < cell.length; i++) { const w = this.bits[cell[i]]; if (w.on && sweep(w, b, t)) { t = hit.t; nx = hit.nx; ny = hit.ny; q = w; } }
      if (b.y < 0.32) for (const w of this.bats) if (swing(w, b, t0, t)) { t = hit.t; nx = hit.nx; ny = hit.ny; q = null; f = w; }
      b.x += b.vx * t; b.y += b.vy * t; left -= t; t0 += t;
      if (q) this.bounce(b, q, nx, ny); else if (f) this.strike(b, f, t0, nx, ny); else break;
    }
    if (!(b.x > -0.001 && b.x < WIDE * mm + 0.001 && b.y < LONG * mm + 0.001) || !Number.isFinite(b.y)) { this.heard('lost', '', 0, b); Object.assign(b, ball()); return; }

    for (const w of wires) {
      const a = (x0 - w.ax) * -w.uy + (y0 - w.ay) * w.ux, c = (b.x - w.ax) * -w.uy + (b.y - w.ay) * w.ux;
      if (a < 0 === c < 0) continue;
      const u = (b.x - w.ax) * w.ux + (b.y - w.ay) * w.uy;
      if (u >= 0 && u <= w.l) this.heard('wire', w.id, c - a > 0 ? v : -v, b);
    }
    // Into the mouth of the ramp.
    const ex = b.x - IN.x, ey = b.y - IN.y, go = b.vx * IN.dx + b.vy * IN.dy;
    if (go > 0 && ex * IN.dx + ey * IN.dy >= 0 && ex * IN.dx + ey * IN.dy < 0.03 && Math.abs(ex * IN.dy - ey * IN.dx) < IN.half) { b.at = 'track'; b.s = ex * IN.dx + ey * IN.dy; b.u = go * 0.97; b.still = 0; this.heard('on', '', go, b); return; }
    if (b.y < 0.084 && b.x < FIELD * mm) { b.at = 'gone'; b.side = b.x < 0.1 ? -1 : b.x > 0.37 ? 1 : 0; this.heard('out', '', v, b); return; }
    if (b.x > (FIELD + 6) * mm && b.y <= REST[1] * mm && b.vy <= 0) { this.heard('still', 'plunger', -b.vy, b); Object.assign(b, ball()); return; }
    if (v < 0.012 && this.t - b.lay > 0.1) { b.still += dt; if (b.still > 6) { b.still = 0; this.heard('still', '', 0, b); } } else b.still = 0;
  }

  /** Over the cup the ball drops, and if it has dropped far enough the rim keeps it. True while it lies in there. */
  private dish(b: Ball, dt: number) {
    if (b.s > 0) { b.s -= dt; return false; } // on its way out
    const dx = b.x - cup.x, dy = b.y - cup.y, d = Math.hypot(dx, dy);
    if (d > cup.bowl || this.balls.some((o) => o.at === 'cup')) { if (b.z < 0) b.z = b.vz = 0; return false; }
    if (d > cup.r) { const k = 1 - CLOTH * dt; b.z = b.vz = 0; b.vx = b.vx * k - (dx / d) * BOWL * dt; b.vy = b.vy * k - (dy / d) * BOWL * dt; return false; }
    b.vz -= G * dt; b.z = Math.max(-DEEP, b.z + b.vz * dt); if (b.z === -DEEP) b.vz = 0;
    if (b.z < -CAUGHT) {
      const k = Math.exp(-14 * dt), out = (b.vx * dx + b.vy * dy) / (d || 1);
      b.vx *= k; b.vy *= k;
      if (d > cup.r * 0.55 && out > 0) { b.vx -= (1.35 * out * dx) / d; b.vy -= (1.35 * out * dy) / d; if (out > 0.15) this.heard('cup', 'rim', out, b); }
      b.vx -= dx * 90 * dt; b.vy -= dy * 90 * dt;
      if (b.z === -DEEP && Math.hypot(b.vx, b.vy) < 0.12) { b.at = 'cup'; b.x = cup.x; b.y = cup.y; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; this.heard('cup', 'in', 0, b); return true; }
    }
    return false;
  }

  /** On the wires: one way up and one way down. */
  private ride(b: Ball, dt: number) {
    along(b.s, S);
    b.u -= (WIRED * S.pull + Math.sign(b.u) * 0.09 + b.u * 0.12) * dt;
    b.s += b.u * dt;
    if (b.s < 0) { // it was not enough: out again at the bottom
      b.at = 'play'; b.s = 0; b.x = IN.x - IN.dx * 0.001; b.y = IN.y - IN.dy * 0.001; b.z = b.vz = 0; b.vx = IN.dx * b.u; b.vy = IN.dy * b.u; b.wx = -b.vy / R; b.wy = b.vx / R; b.wz = 0;
      this.heard('off', 'back', -b.u, b); return;
    }
    along(b.s, S);
    b.x = S.x; b.y = S.y; b.z = S.z; b.vx = S.dx * b.u; b.vy = S.dy * b.u; b.wx = -b.vy / R; b.wy = b.vx / R; b.wz = 0;
    if (b.s >= RAIL.len) { b.at = 'play'; b.s = 0; b.vz = 0; this.heard('off', 'home', b.u, b); }
  }

  /** Off a wall. */
  private bounce(b: Ball, w: Bit, nx: number, ny: number) {
    const vn = b.vx * nx + b.vy * ny, hard = -vn;
    this.rub(b, nx, ny, 0, 0, -(1 + give(w.e, w.fall, hard)) * vn, w.mu);
    if (w.m === 'cloth' && hard < 0.1) this.hold(b, FEEL.cloth);
    if (w.kick && this.n - w.fired > 40) {
      // Tanks fire at a touch, or a ball could come to rest between one and a wall. The kickers want a blow, and give most in the middle.
      const tank = w.m === 'tank', u = tank ? 1 : 1 - Math.abs(((b.x - w.ax) * w.ux + (b.y - w.ay) * w.uy) / w.len - 0.5) * 1.1, want = w.kick * u * (0.94 + 0.12 * this.rnd()), has = b.vx * nx + b.vy * ny;
      if (tank || hard > 0.28) { if (want > has) { b.vx += nx * (want - has); b.vy += ny * (want - has); } w.fired = this.n; this.heard(w.m === 'tank' ? 'tank' : 'rubber', w.id, 9, b); return; }
    }
    if (hard > 0.03) this.heard(w.m, w.id, hard, b);
  }

  /** Something soft that the ball rolls along takes speed away. */
  private hold(b: Ball, [a, c]: number[]) { const q = 1 - (a + c * Math.hypot(b.vx, b.vy)) * this.dt; b.vx *= q; b.vy *= q; b.wx *= q; b.wy *= q; b.wz *= q; }

  /** The blow `jn` along the normal for each kilogram, and the friction that comes with it: across, which spins the ball about the upright axis, and up and down, which takes away its roll. */
  private rub(b: Ball, nx: number, ny: number, sx: number, sy: number, jn: number, mu: number) {
    if (!(jn > 0)) return;
    const vt = -(b.vx - sx) * ny + (b.vy - sy) * nx - R * b.wz, vz = -R * (b.wx * ny - b.wy * nx);
    let jt = -vt / 3.5, jz = -vz / 2.5;
    const j = Math.hypot(jt, jz), most = mu * jn;
    if (j > most) { jt *= most / j; jz *= most / j; }
    b.vx += nx * jn - ny * jt; b.vy += ny * jn + nx * jt;
    b.wz -= (2.5 / R) * jt; b.wx -= (2.5 / R) * jz * ny; b.wy += (2.5 / R) * jz * nx;
  }

  /** Off a flipper at the time `t` of this step: both give way, as far as the flipper can. */
  private strike(b: Ball, f: Bat, t: number, nx: number, ny: number) {
    f.a += f.w * (t - f.at); f.at = t;
    if (f.a >= HIGH) { f.a = HIGH; if (f.w > 0) f.w = 0; } else if (f.a <= LOW) { f.a = LOW; if (f.w < 0) f.w = 0; } // it has arrived in this very step
    const s = -f.side, ax = b.x - nx * R - f.x, ay = b.y - ny * R - f.y, w = f.w * s, sx = -w * ay, sy = w * ax, arm = (ax * ny - ay * nx) * s, vn = (b.vx - sx) * nx + (b.vy - sy) * ny, hard = -vn;
    // Only a ball that arrives bounces. One that lies there is pushed: the rubber never lets go of it, or it would rattle and nobody could aim.
    const e = give(STUFF.bat.e, STUFF.bat.fall, hard) * Math.min(1, Math.max(0, (this.t - b.lay - 0.004) / 0.012));
    b.lay = this.t;
    let k = (arm * arm) / FEEL.bat;
    // Against its stop a flipper is as good as a wall, from below always, from above as long as the coil is stronger than the ball.
    const down = arm > 0; // the ball pushes it down
    if ((down && !f.on && f.a <= LOW + 1e-6) || (!down && f.on && f.a >= HIGH - 1e-6)) k = 0;
    else if (down && f.on && f.a >= HIGH - 1e-6 && ((1 + e) * hard * arm) / FEEL.bat / (1 + k) < FEEL.coil * this.dt) k = 0;
    const jn = ((1 + e) * hard) / (1 + k);
    if (k) f.w -= (jn * arm) / FEEL.bat;
    this.rub(b, nx, ny, sx, sy, jn, STUFF.bat.mu);
    if (!f.w && hard < 0.1) this.hold(b, FEEL.cling);
    if (hard > 0.05) this.heard('bat', f.side < 0 ? 'L' : 'R', hard, b);
  }

  /** Two balls. */
  private meet() {
    const l = this.balls;
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j];
      if (!(a.at === 'play' && (b.at === 'play' || b.at === 'cup')) && !(a.at === 'cup' && b.at === 'play') || Math.abs(a.z - b.z) > R) continue;
      let nx = b.x - a.x, ny = b.y - a.y;
      const d = Math.hypot(nx, ny);
      if (d >= 2 * R || d < 1e-9) continue;
      nx /= d; ny /= d;
      // The one in the cup stays where it is.
      const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, p = a.at === 'cup' ? 0 : b.at === 'cup' ? 1 : 0.5, m = 2 * R - d;
      a.x -= nx * m * p; a.y -= ny * m * p; b.x += nx * m * (1 - p); b.y += ny * m * (1 - p);
      if (v <= 0) continue;
      const k = v * 1.92;
      a.vx -= nx * k * p; a.vy -= ny * k * p; b.vx += nx * k * (1 - p); b.vy += ny * k * (1 - p);
      if (v > 0.05) this.heard('ball', '', v, a);
    }
  }

  /** After all have moved nothing may lie inside anything else. A flipper that would press the ball into a wall stops instead. */
  private free(b: Ball) {
    for (let turn = 0; turn < 4; turn++) {
      let moved = false;
      if (b.y < 0.32) for (const f of this.bats) { const d = reach(f, f.a, b.x, b.y) - R; if (d < -1e-7) { b.x -= hit.nx * d; b.y -= hit.ny * d; moved = true; } }
      const cell = near[Math.min(ROWS - 1, Math.max(0, Math.floor(b.y / CELL))) * COLS + Math.min(COLS - 1, Math.max(0, Math.floor(b.x / CELL)))];
      for (let i = 0; i < cell.length; i++) { const w = this.bits[cell[i]]; if (!w.on) continue; const d = inside(w, b.x, b.y); if (d > 1e-7) { b.x += hit.nx * d; b.y += hit.ny * d; moved = true; } }
      if (!moved) return;
    }
    if (b.y < 0.32) for (const f of this.bats) { let k = 0; while (k++ < 60 && reach(f, f.a, b.x, b.y) - R < -1e-4) { f.a += (f.w > 0 ? -1 : 1) * 0.004; f.w = 0; } }
  }
}

/** Share of the speed that comes back. Nothing below 3 cm/s, or a ball would never lie still. */
const give = (e: number, fall: number, v: number) => (e / (1 + fall * v)) * Math.min(1, Math.max(0, (v - 0.03) / 0.12));

/** Does the ball touch this piece within `most` seconds? When, and from where, is left in `hit`. */
function sweep(w: Bit, b: Ball, most: number): boolean {
  const dx = b.x - w.ax, dy = b.y - w.ay, vx = b.vx, vy = b.vy;
  if (w.kind === 2) {
    const a = vx * vx + vy * vy, p = dx * vx + dy * vy, c = dx * dx + dy * dy - w.gap * w.gap;
    if (a < 1e-18 || (c >= 0 && p <= 0) || c > 0.003) return false;
    const t = c >= 0 ? 0 : (-p + Math.sqrt(p * p - a * c)) / a;
    if (t >= most) return false;
    const x = dx + vx * t, y = dy + vy * t, l = Math.hypot(x, y);
    if ((x * w.mx + y * w.my) / l < w.half) return false;
    hit.t = t; hit.nx = -x / l; hit.ny = -y / l;
    return true;
  }
  let end = 1; // which round end to look at: 1 the first, 2 the second
  if (w.kind === 0) {
    const d = dx * w.nx + dy * w.ny, side = d < 0 ? -1 : 1, u = dx * w.ux + dy * w.uy;
    if (w.flap && side < 0) return false;
    const go = -(vx * w.nx + vy * w.ny) * side;
    let at = u;
    if (go > 0) {
      let t = (d * side - w.gap) / go;
      if (t >= most) return false;
      if (t < 0) t = 0;
      at = u + (vx * w.ux + vy * w.uy) * t;
      if (at >= 0 && at <= w.len) { hit.t = t; hit.nx = w.nx * side; hit.ny = w.ny * side; return true; }
    } else if (at >= 0 && at <= w.len) return false;
    if (w.flap) return false;
    if (at > 0) end = 2;
  }
  const ex = end === 1 ? dx : b.x - w.bx, ey = end === 1 ? dy : b.y - w.by, p = ex * vx + ey * vy;
  if (p >= 0) return false;
  const a = vx * vx + vy * vy, c = ex * ex + ey * ey - w.gap * w.gap;
  let t = 0;
  if (c > 0) { const q = p * p - a * c; if (q < 0) return false; t = (-p - Math.sqrt(q)) / a; if (t >= most) return false; }
  const x = ex + vx * t, y = ey + vy * t, l = Math.hypot(x, y) || 1;
  hit.t = t; hit.nx = x / l; hit.ny = y / l;
  return true;
}

/** How deep a point lies inside of what the ball may not enter, and the way out in `hit`. */
function inside(w: Bit, x: number, y: number) {
  const dx = x - w.ax, dy = y - w.ay;
  if (w.kind === 2) { const l = Math.hypot(dx, dy); if ((dx * w.mx + dy * w.my) / (l || 1) < w.half || l > w.gap + 0.02) return 0; hit.nx = -dx / l; hit.ny = -dy / l; return l - w.gap; }
  if (w.flap) { const d = dx * w.nx + dy * w.ny, u = dx * w.ux + dy * w.uy; if (d < w.gap * 0.5 || u < 0 || u > w.len) return 0; hit.nx = w.nx; hit.ny = w.ny; return w.gap - d; } // on its way through nobody pushes it back
  const t = Math.max(0, Math.min(w.len, dx * w.ux + dy * w.uy)), ex = dx - w.ux * t, ey = dy - w.uy * t, l = Math.hypot(ex, ey);
  if (l >= w.gap || l < 1e-9) return 0;
  hit.nx = ex / l; hit.ny = ey / l;
  return w.gap - l;
}

/** Does a turning flipper meet the ball between `t0` and `t0 + most` of this step? It goes forward by as much as is surely free, until they touch. */
function swing(f: Bat, b: Ball, t0: number, most: number): boolean {
  const s = -f.side, v = Math.hypot(b.vx, b.vy), quick = Math.abs(f.w) * (LEN + R1);
  let t = 0;
  for (let i = 0; i < 24; i++) {
    let a = f.a + f.w * (t0 + t - f.at);
    if (a > HIGH) a = HIGH; else if (a < LOW) a = LOW;
    const x = b.x + b.vx * t, y = b.y + b.vy * t, d = reach(f, a, x, y) - R;
    if (d < 1e-6) {
      const w = a >= HIGH && f.w > 0 || a <= LOW && f.w < 0 ? 0 : f.w * s, ax = x - hit.nx * R - f.x, ay = y - hit.ny * R - f.y;
      if ((b.vx + w * ay) * hit.nx + (b.vy - w * ax) * hit.ny >= -1e-9) return false; // they part
      hit.t = t;
      return true;
    }
    const all = v + quick;
    if (all < 1e-12 || d / all >= most - t) return false;
    t += Math.max(d / all, 1e-8);
  }
  return false;
}
