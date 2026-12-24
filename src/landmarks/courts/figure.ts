import type { Motion } from '../../anim/clips';
import { Mover } from '../../anim/mover';
import { before, spin, toward } from '../../anim/quat';
import { B, Body, LEG } from '../../anim/rig';
import type { Player, Rally, Stroke } from './rally';
import { Manners, type Mood } from './manners';
import { AX, bend, CT, FI, foot, HIP, HT, LF, LH, LK, LONG, MOVES, ON, racket, RF, row, SIZE, UP, type Racket, type Row, type Stroked } from './strokes';

/** Somebody who plays: feet that stand where they stand, a racket that is where the ball is, and in between a body that has seen the ball coming.
 *
 *  The game (rally.ts) says where a player is and when racket and ball meet. From that the figure gets a row of numbers (strokes.ts): the stroke at this moment, moved to the height
 *  and the side of this ball. The feet are apart from it. Slowly they step, one after the other, to where the row wants them, and stay nailed to the court in between;
 *  fast it is the walking engine (anim/mover.ts) that runs, with the shoulders still turned to the ball. */

const { sin, cos, min, max, abs, exp, hypot, atan2, PI } = Math;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ease = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = (a: number) => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };

/** The ground a match is played on, in the frame of the court. */
export interface Ground {
  /** Court to world and back, height of the ground, and the yaw of somebody who looks along x. */
  world(x: number, z: number): [number, number]; local(x: number, z: number): [number, number]; y(x: number, z: number): number; yaw(face: number): number;
}
/** Somebody who only stands about or walks somewhere, in the world. */
export interface Walker { x: number; y: number; z: number; yaw: number; vx: number; vz: number }

/** One foot in the frame of the court: the ball of it, how it is turned (0 looks along x, positive to the left), heel up, height. */
class Sole {
  x = 0; z = 0; yaw = 0; heel = 0; lift = 0;
  /** A step: time gone and time it takes, and where it began. 0: it stands. */
  t = 0; T = 0; x0 = 0; z0 = 0; yaw0 = 0; heel0 = 0; lift0 = 0;
  /** Both feet are off the ground, because the move wants it. */
  air = false;
  /** Sliding on clay, metres a second. */
  sx = 0; sz = 0;
  since = 1;
}

export class Athlete {
  readonly body = new Body();
  /** The racket in the frame of the figure. */
  readonly hold: Racket = racket();
  /** Where the figure is, in the world. */
  x = 0; y = 0; z = 0; yaw = 0;
  /** Running with the engine, not stepping on the own feet. */
  run = false;
  /** Is the left hand closed around the racket, or open, or holding a ball? */
  left = 0.3;
  /** What he does while no ball is in play. */
  readonly manners = new Manners();
  onstep: ((x: number, z: number, force: number, slide: number) => void) | null = null;
  /** From the fist to the middle of the racket, or of a paddle; with that everything is shorter. */
  long = LONG;
  /** Clay: feet slide into the stroke. */
  clay = false;
  /** How long this one lets the arms hang and how he stands: people differ. */
  private readonly own: number;

  private readonly mover: Mover;
  private feet: [Sole, Sole] = [new Sole(), new Sole()];
  /** The row the body shows, the one it is to show, and what is left of the last change. */
  private shown = row(); private want = row(); private off = row(); private tmp = row();
  private move: Stroked | 'stand' = 'ready'; private at = 0;
  /** Turned away from the net, to the left. */
  private head = 0;
  private fresh = true; private clock = 0;
  /** The stroke bent to this ball: fist (3), racket (3), how much lower, leaning and to the side, and the hips by themselves (3). */
  private bent = new Float64Array(12); private hit: Stroke | null = null; private late = 0;
  private hop = 9; private fast = 0; private gone = 0; private px = 0; private pz = 0;
  private from = 0; private struck = 0; private anchor = 0; private sink = 0; private tall = 0.9;

  constructor(readonly seed = 1) { this.mover = new Mover(seed); this.own = (seed * 0.618) % 1; this.mover.onstep = (_f, force, x, z) => this.onstep?.(x, z, force, 0); }

  /** How far the hands are closed. */
  readonly grip: [number, number] = [0.92, 0.3];
  /** For whoever draws it, as the player or as somebody else: the body as it is now. */
  readonly motion: Motion = { length: 1, loop: true, grips: this.grip, sample: (_t, b) => { b.hips.set(this.body.hips); b.q.set(this.body.q); } };
  readonly bones = { body: this.body, grip: this.grip };

  /** Start again where the player is, after a jump. */
  reset() { this.fresh = true; }
  feel(m: Mood) { this.manners.feel(m); }
  /** The ball in the frame of the figure, while he bounces it or keeps it up. */
  get ball() { return this.manners.ball; }

  private kind(s: { back: boolean; volley: boolean; over: boolean; soft: boolean }): Stroked { return s.over ? 'smash' : s.soft ? (s.back ? 'backsoft' : 'soft') : s.volley ? (s.back ? 'backvolley' : 'volley') : this.long < 0.4 ? (s.back ? 'backchop' : 'chop') : s.back ? 'backhand' : 'forehand'; }

  /** Something else than before: the body goes on from what it shows, and the difference dies away. */
  private turn(to: Athlete['move']) { if (to === this.move) return; this.move = to; this.jump = true; }
  private jump = false;

  /** Which move, and which moment of it. */
  private choose(dt: number, r: Rally, p: Player, w: Row) {
    const s = p.stroke, m = p.meet, t = r.t, live = r.phase === 'live';
    if (s && !(s.kind === 'serve' && r.phase === 'over' && t > s.at + 0.7)) {
      if (s !== this.hit) { this.hit = s; this.from = this.at; if (s.kind === 'serve' || s.kind === 'feed') this.bent.fill(0); }
      if (s.kind === 'serve' && s.done !== this.struck) { this.struck = s.done; if (s.done) this.from = this.at; }
      if (s.kind === 'serve') { // up with the ball, then wait for the button with the racket behind the back
        const S = this.long < 0.4 ? 'under' : 'serve';
        this.turn(S);
        if (t >= s.at && r.phase !== 'toss') this.at = t - s.at; else if (p !== r.near || r.mode !== 'points' || s.done) { const u = clamp((t - s.from) / max(0.03, s.at - s.from), 0, 1); this.at = s.done ? this.from * (1 - u) : -max(0, s.at - t); } else this.at = min(-0.17, -(r.since + 1.12 - t));
        MOVES[S].at(this.at, w);
        // The jump into the court is in the move, and the player goes along with it: what he has done of it already is taken off.
        if (this.at <= 0 || S === 'under') this.anchor = p.x; else { const d = p.face * (p.x - this.anchor); w[HIP] -= d; w[FI] -= d; w[LH] -= d; w[RF] -= d; w[LF] -= d; }
        return;
      }
      if (s.kind === 'feed') { this.turn('drop'); this.at = max(-0.7, t - s.at); MOVES.drop.at(this.at, w); return; }
      const k = this.kind({ back: s.kind === 'back', volley: s.volley, over: s.kind === 'over', soft: s.soft }), M = MOVES[k], l = max(0.04, s.at - s.from), was = this.move;
      this.turn(k);
      if (was !== k) this.from = max(this.from, -0.3);
      if (t < s.at) { const u = clamp((t - s.from) / l, 0, 1), a = clamp(this.from, -0.5, -l * 0.8); this.at = a * (1 - u * (0.55 + 0.45 * u)); } else this.at = t - s.at;
      M.at(this.at, w);
      return;
    }
    // The small hop as the other one hits is finished first, if there is time for it.
    if (live && m && r.turn === p.face && !(this.hop < 0.3 && m.t - t > 0.5 && !p.load)) {
      // The ball is coming: shoulders first, then the racket goes back, and all the way when the button is held.
      const left = m.t - t, soft = p.load?.soft ?? false, k = this.kind({ ...m, soft }), M = MOVES[k];
      this.turn(k);
      const v = k === 'volley' || k === 'backvolley', soon = clamp(1 - left / 0.17, 0, 1), back = p.load ? (v ? -0.2 + 0.06 * soon : k === 'smash' ? -0.42 + 0.17 * soon : k === 'forehand' || k === 'backhand' ? -0.31 + 0.1 * soon : -0.27 + 0.07 * soon) /* no waiting like a statue until the last moment */ : v ? -0.24 : k === 'smash' ? -0.5 : -0.52, want = left > 1.05 ? M.from : max(M.from, p.load ? back : min(back, max(-left, back - 0.2)));
      const goal = p.meet && 'can' in p.meet ? clamp(-left, M.from, v ? -0.1 : -0.13) : want; // a computer player swings in time and needs no button
      this.at = this.jump ? clamp(goal, M.from, -0.1) : this.at + clamp(goal - this.at, -3 * dt, 2.6 * dt);
      M.at(this.at, w);
      return;
    }
    // Waiting: a small hop as the other one hits.
    const o = p === r.near ? r.far : r.near, os = o.stroke;
    if (live && os && os.kind !== 'serve' && t > os.at - 0.17 && t < os.at + 0.1 && this.hop > 0.6) this.hop = 0;
    if (r.phase === 'toss' && r.mode === 'points' && os?.kind === 'serve' && t > os.at - 0.17 && t < os.at && this.hop > 0.6) this.hop = 0;
    if (live || r.phase === 'toss' || (r.mode !== 'points' && r.phase === 'ready' && p === r.far)) { this.turn('ready'); this.at = this.hop < 0.55 ? this.hop : 0; MOVES.ready.at(this.at, w); if (this.hop >= 0.55) this.sway(w); return; }
    this.turn('stand');
    // Whoever is about to serve bounces the ball first.
    const serves = r.phase === 'ready' && (r.mode === 'points' ? r.server === p.face && !r.done : r.mode === 'hit' && p === r.near) && hypot(p.vx, p.vz) < 0.3, M = this.manners;
    if (serves && t - r.since > 0.35 && !M.mood) M.feel('bounce'); else if (!serves && M.mood === 'bounce') M.feel('');
    M.pose(dt, this.clock, this.own, w);
  }

  /** On the toes, a little from side to side. */
  private sway(w: Row) { const c = this.clock * 6.6 + this.own * 6, a = sin(c / 2), b = sin(c); w[HIP + 2] += 0.045 * a; w[HIP + 1] += 0.016 * b; w[HT + 2] -= 0.05 * a; w[CT + 2] += 0.02 * a; w[FI + 2] += 0.03 * a; w[FI + 1] += 0.012 * b; for (const [i, s] of [[RF, 1], [LF, -1]] as const) w[i + 3] += 0.12 * b - 0.16 * s * a; }

  /** Bend the stroke to this ball: the whole swing goes to its height and side, and at the moment itself the strings are where the ball is. */
  private aim(dt: number, r: Rally, p: Player, w: Row) {
    const s = p.stroke, m = p.meet, t = this.at, k = this.move;
    if (k === 'ready' || k === 'stand') return;
    const src = s && this.hit === s && (s.hit || s.gone) ? s : k !== 'serve' && k !== 'under' && k !== 'drop' ? m : null, M = MOVES[k], LONG = this.long;
    if (src && (!s || r.t <= s.at + 1e-6 || this.late < 1)) {
      // Where the ball will be, seen from where the body will be.
      const left = max(0, (s && src === s ? s.at : (m?.t ?? r.t)) - r.t), run = min(left, 0.25), f = p.face, rest = s && src === s ? 1 - min(1, s.done) : 1, sx = s && src === s && s.kind !== 'serve' ? s.sx * rest : 0, sz = s && src === s && s.kind !== 'serve' ? s.sz * rest : 0;
      let cx = f * (src.x - p.x - p.vx * run - sx), cz = f * (src.z - p.z - p.vz * run - sz);
      const cy = src.y;
      M.at(0, this.tmp);
      const q = this.tmp, over = k === 'smash' || k === 'serve' || k === 'under';
      if (src !== s) { cz = clamp(cz, q[FI + 2] + q[AX + 2] * LONG - 0.35, q[FI + 2] + q[AX + 2] * LONG + 0.35); cx = clamp(cx, 0, 1); }
      let rx = q[AX], ry = q[AX + 1], rz = q[AX + 2];
      if (!over) { const tilt = clamp((cy - (k === 'volley' || k === 'backvolley' ? 0.9 : 1.0)) * 1.05, -0.8, 0.85); ry = (k === 'volley' || k === 'backvolley' ? 0.25 : k === 'soft' || k === 'backsoft' ? 0.18 : 0) + tilt; const l = hypot(rx, ry, rz); rx /= l; ry /= l; rz /= l; }
      // The pose at that moment, with knees and back for a ball of this height; then what the arm is still short of.
      const G = GOAL, g = PR; g.set(q);
      G[6] = k === 'under' ? clamp((cy - 0.75) * 0.5, -0.15, 0.05) : over ? clamp((cy - 2.56) * 0.9, -0.3, 0.2) : clamp((cy - ry * LONG - 0.95) * 0.55, -0.27, 0.05); G[7] = over ? 0 : clamp((0.98 - cy) * 0.5, -0.1, 0.42); G[8] = clamp((cz - rz * LONG - q[FI + 2]) * 0.45, -0.18, 0.18);
      G[6] = max(G[6], min(0, this.tall - 2.2 * left - q[HIP + 1])); // no lower than knees bend until then
      this.crouch(g, G[6], G[7], G[8], 1);
      g[FI] = cx - rx * LONG; g[FI + 1] = cy - ry * LONG; g[FI + 2] = cz - rz * LONG; g[AX] = rx; g[AX + 1] = ry; g[AX + 2] = rz;
      const hx = g[HIP], hy = g[HIP + 1], hz = g[HIP + 2];
      stretch(g, cx, cy, cz, LONG);
      for (let e = 0; e < 3; e++) { G[e] = g[FI + e] - q[FI + e]; G[3 + e] = g[AX + e] - q[AX + e]; }
      G[9] = g[HIP] - hx; G[10] = g[HIP + 1] - hy; G[11] = g[HIP + 2] - hz;
      const sm = this.jump || left <= 0.02 ? 1 : 1 - exp(-26 * dt), D = this.bent;
      for (let i = 0; i < 12; i++) D[i] += (G[i] - D[i]) * sm;
      this.late = s && r.t >= s.at ? 1 : 0;
    }
    const near = t < 0 ? ease(t, -0.46, -0.06) : 1 - ease(t, 0.04, 0.34), wide = t < 0 ? ease(t, -0.5, -0.12) : 1 - ease(t, 0.1, 0.5);
    const D = this.bent;
    for (let e = 0; e < 3; e++) { w[FI + e] += D[e] * near; w[AX + e] += D[3 + e] * near; w[HIP + e] += D[9 + e] * wide; }
    // Both hands on a backhand are one: the left one is worked out from the racket. A free left hand goes along a little.
    if (w[ON] < 0.5) { w[LH + 1] += D[1] * 0.35 * wide; w[LH + 2] += D[2] * 0.3 * wide; }
    this.crouch(w, D[6], D[7], D[8], wide);
    w[LK + 1] += clamp((min(2.4, (w[FI + 1] + w[AX + 1] * this.long)) - 1.05) * 0.25, -0.2, 0.2) * near;
  }

  /** Lower, leaning farther and to the side. */
  private crouch(w: Row, dip: number, lean: number, side: number, k: number) { w[HIP + 1] += dip * k; w[CT + 1] += lean * k; w[HT + 1] += lean * 0.45 * k; w[HIP + 2] += side * k; w[CT + 2] += side * 0.9 * k; w[HIP] -= lean * 0.12 * k; }

  // ----------------------------------------------------------------------- feet --
  /** Which way the figure looks in the frame of the court. */
  private look(p: Player) { return (p.face > 0 ? 0 : PI) + this.head; }

  /** Steps, one foot after the other, to where the row wants them. */
  private steps(dt: number, p: Player, w: Row, g: Ground) {
    const th = this.look(p), c = cos(th), n = sin(th), v = hypot(p.vx, p.vz), F = this.feet, calm = this.move === 'stand';
    for (let i = 0; i < 2; i++) {
      const f = F[i], o = i ? LF : RF, fx = w[o], fz = w[o + 1];
      // Where this foot belongs now, and where it will belong when it comes down.
      const X = p.x + fx * c + fz * n, Z = p.z - fx * n + fz * c, Y = wrap(th + w[o + 2]), lift = w[o + 4], other = F[1 - i];
      f.since += dt;
      if (lift > 0.02) { // in the air with the whole body
        const k = f.air ? 1 - exp(-26 * dt) : 0.5;
        f.air = true; f.T = 0; f.x += (X - f.x) * k; f.z += (Z - f.z) * k; f.yaw += wrap(Y - f.yaw) * k; f.heel += (w[o + 3] - f.heel) * k; f.lift += (lift - f.lift) * (1 - exp(-40 * dt)); continue;
      }
      if (f.air) { f.air = false; f.lift = 0; f.since = 0; this.down(f, p, g, 0.5); }
      if (f.sx || f.sz) { f.x += f.sx * dt; f.z += f.sz * dt; const k = exp(-6 * dt); f.sx *= k; f.sz *= k; if (hypot(f.sx, f.sz) < 0.12) f.sx = f.sz = 0; }
      if (!f.T) {
        const e = hypot(X - f.x, Z - f.z), a = abs(wrap(Y - f.yaw)), strike = this.hit && (this.hit.hit || this.hit.gone) && this.at > -0.13 && this.at < 0.16, tol = strike ? 0.3 : calm ? 0.13 : 0.075, busy = other.T > 0 && other.t < other.T * (v > 1.8 ? 0.62 : 0.85);
        f.lift = 0;
        // The heel comes up and the foot turns on its ball, without leaving its place.
        f.heel += clamp(w[o + 3] - f.heel, -9 * dt, 9 * dt); if (a > 0.02) f.yaw += clamp(wrap(Y - f.yaw), -(f.heel > 0.15 ? 7 : 1.2) * dt, (f.heel > 0.15 ? 7 : 1.2) * dt);
        const lead = (p.vx * (X - other.x) + p.vz * (Z - other.z)) * 0.02; // the one ahead goes first
        if ((e + lead > tol || a > (calm ? 0.7 : 0.85)) && (!busy || e > 0.5) && f.since > 0.03) { f.T = clamp(0.25 - 0.03 * v + 0.12 * min(0.4, e), 0.13, calm ? 0.34 : 0.24); f.t = 0; f.x0 = f.x; f.z0 = f.z; f.yaw0 = f.yaw; f.heel0 = f.heel; f.lift0 = f.lift; f.sx = f.sz = 0; } else continue;
      }
      f.t += dt;
      const u = min(1, f.t / f.T), k = u * u * (3 - 2 * u), ahead = max(0, f.T - f.t) + 0.35 * f.T, tx = X + p.vx * ahead, tz = Z + p.vz * ahead, far = hypot(tx - f.x0, tz - f.z0);
      f.x = f.x0 + (tx - f.x0) * k; f.z = f.z0 + (tz - f.z0) * k; f.yaw = f.yaw0 + wrap(Y - f.yaw0) * k;
      f.lift = f.lift0 * (1 - k) + (0.02 + 0.1 * min(0.8, far)) * sin(PI * u);
      f.heel = f.heel0 * (1 - k) + w[o + 3] * k + 0.55 * sin(PI * min(1, u * 1.5)) * (u < 0.667 ? 1 : 0) * min(1, 0.3 + far * 2);
      if (u >= 1) { f.T = 0; f.lift = 0; f.since = 0; this.down(f, p, g, 0.22 + min(0.6, far * 0.6 + v * 0.05)); }
    }
  }
  /** A foot has come down. On clay it goes on for a bit when there was speed in it. */
  private down(f: Sole, p: Player, g: Ground, force: number) {
    const v = hypot(p.vx, p.vz);
    if (this.clay && v > 1.4) { f.sx = p.vx * 0.75; f.sz = p.vz * 0.75; }
    const [x, z] = g.world(f.x, f.z); this.onstep?.(x, z, force, this.clay && v > 1.4 ? v * 0.13 : 0);
  }

  /** The feet are where the engine has put them, and the hips go on from there. */
  private taken(p: Player, w: Row) {
    const b = this.mover.body, th = this.look(p), c = cos(th), n = sin(th), o = this.off, sh = this.shown;
    this.sink = 0;
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i], a = i ? B.footL : B.footR;
      // The foot of a runner can point straight down and beyond, so its turn is read from its axis.
      spin(V, 0, b.w, a * 4, 0, 0, 1);
      const yaw = atan2(V[0], V[2]); spin(V, 0, b.w, a * 4, 1, 0, 0);
      const heel = -atan2(V[1], V[0] * cos(yaw) - V[2] * sin(yaw));
      spin(V, 0, b.w, a * 4, 0.115, -0.045, 0);
      const x = b.p[a * 3] + V[0], y = b.p[a * 3 + 1] + V[1] - 0.03, z = b.p[a * 3 + 2] + V[2];
      f.x = p.x + x * c + z * n; f.z = p.z - x * n + z * c; f.yaw = wrap(th + yaw); f.heel = heel; f.lift = max(0, y); f.air = false; f.sx = f.sz = 0; f.since = 1; f.T = 0;
      if (f.lift > 0.015) { f.T = 0.17; f.t = 0; f.x0 = f.x; f.z0 = f.z; f.yaw0 = f.yaw; f.heel0 = heel; f.lift0 = f.lift; } else if (this.clay && hypot(p.vx, p.vz) > 1.4) { f.sx = p.vx * 0.75; f.sz = p.vz * 0.75; }
    }
    // Hips: place, and turned to the left, forward, to the right.
    spin(V, 0, b.w, 0, 1, 0, 0);
    const y = atan2(-V[2], V[0]), l = -Math.asin(clamp(V[1], -1, 1)); spin(V, 0, b.w, 0, 0, 0, 1);
    const s = atan2(-(V[0] * sin(l) * cos(y) + V[1] * cos(l) - V[2] * sin(l) * sin(y)), V[0] * sin(y) + V[2] * cos(y)), now = [b.hips[0], b.hips[1], b.hips[2], y, l, s];
    for (let i = 0; i < 6; i++) { o[HIP + i] = now[i] - w[HIP + i]; sh[HIP + i] = now[i]; }
  }

  /** The figure plays on another court now, or none: its feet stay where they are in the world. */
  private rebase(p: Player, g: Ground) {
    const o = this.on;
    this.on = g;
    if (!o || this.fresh) return;
    const y0 = o.yaw(1), y1 = g.yaw(1), at = (x: number, z: number) => g.local(...o.world(x, z));
    for (const f of this.feet) { [f.x, f.z] = at(f.x, f.z); [f.x0, f.z0] = at(f.x0, f.z0); f.yaw = wrap(f.yaw + y0 - y1); f.yaw0 = wrap(f.yaw0 + y0 - y1); f.sx = f.sz = 0; }
    [this.px, this.pz] = at(this.px, this.pz);
    this.head = wrap(this.yaw - y1 - (p.face > 0 ? 0 : PI));
  }
  private on: Ground | null = null;
  private self: Player = { face: 1, x: 0, z: 0, vx: 0, vz: 0, stroke: null, load: null, meet: null };
  private field: Ground = { world: (x, z) => [x, z], local: (x, z) => [x, z], y: () => this.level, yaw: (f) => (f > 0 ? -PI / 2 : PI / 2) };
  private level = 0;

  /** One frame of somebody who stands about with a racket, or walks. */
  stroll(dt: number, w: Walker) { const p = this.self; p.x = w.x; p.z = w.z; p.vx = w.vx; p.vz = w.vz; this.level = w.y; this.frame(dt, null, p, this.field, wrap(w.yaw + PI / 2)); }

  /** One frame. `r` is the game and `p` the player in it. */
  update(dt: number, r: Rally, p: Player, g: Ground) { this.frame(dt, r, p, g); }

  private frame(dt: number, r: Rally | null, p: Player, g: Ground, look?: number) {
    const b = this.body, w = this.want, sh = this.shown;
    if (g !== this.on) this.rebase(p, g);
    if (dt <= 0) { this.place(p, g); return; }
    dt = min(dt, 0.1); this.clock += dt; this.hop += dt;
    if (hypot(p.x - this.px, p.z - this.pz) > 1.2) this.fresh = true;
    const v = hypot(p.vx, p.vz), playing = !!r && (r.phase === 'live' || r.phase === 'toss' || !!p.stroke), now = r?.t ?? 0;
    // Whoever walks somewhere between two points looks where he goes.
    const own = p.face > 0 ? 0 : PI, away = look !== undefined ? wrap(look) : !playing && v > 0.7 ? clamp(wrap(atan2(-p.vz, p.vx) - own), -2.9, 2.9) : 0;
    if (look !== undefined) this.head = away; else this.head += wrap(away - this.head) * (1 - exp(-(playing ? 9 : 6) * dt));
    if (abs(this.head) < 0.004 && !away) this.head = 0;

    if (r) this.choose(dt, r, p, w); else { this.turn('stand'); this.manners.pose(dt, this.clock, this.own, w); }
    if (this.fresh) this.jump = false;
    if (r) this.aim(dt, r, p, w);
    // What the body showed goes on into what it is to show now.
    if (this.fresh) { sh.set(w); this.off.fill(0); } else {
      if (this.jump) { for (let i = 0; i < SIZE; i++) this.off[i] = sh[i] - w[i]; this.jump = false; }
      const k = exp(-(p.stroke && now < p.stroke.at ? 30 : 13) * dt);
      for (let i = 0; i < SIZE; i++) { this.off[i] *= k; sh[i] = w[i] + this.off[i]; }
      if (p.stroke?.hit) { const e = 1 - ease(this.at, -0.07, -0.005); for (let i = FI; i < FI + 3; i++) sh[i] = w[i] + this.off[i] * e; for (let i = AX; i < AX + 3; i++) sh[i] = w[i] + this.off[i] * e; }
      // Hips sink and rise as fast as knees let them, however low the ball is.
      sh[HIP + 1] = clamp(sh[HIP + 1], this.tall - 2.3 * dt, this.tall + 2.3 * dt);
    }
    this.tall = sh[HIP + 1];
    const ox = this.x, oz = this.z, oy = this.yaw;
    this.place(p, g);

    // ---- legs ----
    const striking = (!!p.stroke && now < p.stroke.at + 0.12) || this.hop < 0.3, quick = v > (this.run ? 1.5 : 2.5) && !striking, stroll = !playing && v > 0.35, go = (quick || stroll) && !this.fresh, M = this.mover, E = M.body;
    if (this.fresh) this.appear(p, w);
    if (go) {
      this.engine(p, g);
      if (!this.run) { this.shift(ox, oz, oy); M.adopt(b); this.run = true; }
      M.update(dt); this.tall = E.hips[1];
      b.hips.set(E.hips); for (let i = 0; i < 4; i++) b.q[i] = E.q[i]; for (let i = B.thighR * 4; i < B.toeL * 4 + 4; i++) b.q[i] = E.q[i];
      b.solve();
    } else {
      if (this.run) { this.run = false; this.taken(p, w); }
      this.steps(dt, p, sh, g);
      this.stand(dt, p, sh);
    }
    this.gone += ((go ? 1 : 0) - this.gone) * (1 - exp(-12 * dt));

    // ---- above the hips ----
    const u = this.tmp, strike = !!p.stroke && p.stroke.kind !== 'serve' && !go ? ease(this.at, -0.26, -0.08) * (1 - ease(this.at, 0.02, 0.24)) : 0; u.set(sh);
    const dx = b.hips[0] - sh[HIP], dy = b.hips[1] - sh[HIP + 1], dz = b.hips[2] - sh[HIP + 2];
    for (const i of [FI, LH]) { const k = i === FI ? 1 - strike : 1; u[i] += dx * k; u[i + 1] += dy * k; u[i + 2] += dz * k; }
    if (this.gone > 0.01) { // lean with the run
      spin(V, 0, E.w, B.chest * 4, 0, 1, 0);
      const k = this.gone * 0.85; u[CT + 1] = u[CT + 1] * (1 - 0.55 * k) + V[0] * 0.8 * k; u[CT + 2] += V[2] * 0.6 * k;
    }
    const swing = p.meet ? ease(p.meet.t - now, 0.65, 0.95) : 1, arms = go && v > (stroll ? 0.5 : 3) && !p.load && !striking && (r?.turn !== p.face || !playing || swing > 0.5) ? 1 : 0;
    this.fast += ((arms ? 1 : 0) - this.fast) * (1 - exp(-(arms ? 7 : 12) * dt));
    bend(b, u, this.hold, false);
    if (this.fast > 0.01) this.arms(this.fast);
    const calm = this.move === 'stand' && !this.run;
    this.grip[1] = this.left += ((sh[ON] > 0.5 && this.fast < 0.5 ? 0.85 : calm && this.manners.fist > 0.4 ? 0.95 : sh[UP] > 0.4 ? 0.5 : 0.3) - this.left) * (1 - exp(-14 * dt));
    if (calm) this.manners.after(this.palm(), this.hold, this.long); else this.manners.ball = null;
    this.px = p.x; this.pz = p.z; this.fresh = false;
  }

  /** The body of the last frame, seen from where the figure is now: the engine goes on from it, and feet that stand must not move by what the figure has moved since. */
  private shift(x: number, z: number, yaw: number) {
    const b = this.body, a = yaw - this.yaw, dx = x - this.x, dz = z - this.z, c = cos(this.yaw), s = sin(this.yaw), f = -s * dx - c * dz, r = c * dx - s * dz, C = cos(a), S = sin(a), h = b.hips, X = h[0], Z = h[2];
    h[0] = f + X * C + Z * S; h[2] = r - X * S + Z * C;
    before(b.q, 0, 1, a); b.solve();
  }

  /** A ball that lies in the left hand, in the frame of the figure. */
  palm(o: [number, number, number] = [0, 0, 0]) { const b = this.body, h = B.handL; spin(V, 0, b.w, h * 4, 0, -0.09, 0.03); for (let e = 0; e < 3; e++) o[e] = b.p[h * 3 + e] + V[e]; return o; }

  /** Hips and legs from the own feet. */
  private stand(dt: number, p: Player, w: Row) {
    const b = this.body, th = this.look(p), c = cos(th), n = sin(th);
    for (let e = 0; e < 3; e++) b.hips[e] = w[HIP + e];
    hips(b, w);
    // A leg that cannot reach lifts its heel, and if that is not enough the hips come down.
    let low = 0;
    const R = LEG.thigh + LEG.shin - 0.004;
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i], dx = f.x - p.x, dz = f.z - p.z, x = dx * c - dz * n, z = dx * n + dz * c, s = SOLES[i], yaw = wrap(f.yaw - th);
      spin(V, 0, b.w, 0, 0, 0, i ? -LEG.half : LEG.half);
      const jx = b.hips[0] + V[0], jy = b.hips[1] + V[1], jz = b.hips[2] + V[2];
      let heel = f.heel, y = 0;
      for (let k = 0; k < 9; k++) {
        const C = 0.115 * cos(heel) - 0.045 * sin(heel), ax = x - cos(yaw) * C - jx, az = z + sin(yaw) * C - jz, flat = ax * ax + az * az;
        y = jy - (0.03 + 0.115 * sin(heel) + 0.045 * cos(heel) + f.lift) - Math.sqrt(max(0.05, R * R - flat));
        if (y <= 0 || heel > 1.05 || f.air) break;
        heel += 0.12;
      }
      if (!f.air) low = max(low, y);
      s[0] = x; s[1] = z; s[2] = yaw; s[3] = heel; s[4] = f.lift;
    }
    this.sink += (min(low, 0.3) - this.sink) * (1 - exp(-(low > this.sink ? 30 : 9) * dt));
    if (this.sink > 0.001) { b.hips[1] -= this.sink; hips(b, w); }
    foot(b, 0, SOLES[0], 0); foot(b, 1, SOLES[1], 0);
  }

  /** Arms of a runner, with the racket in the right hand: they come from the engine. */
  private arms(k: number) {
    const b = this.body, E = this.mover.body;
    for (let i = B.collarR; i <= B.handL; i++) toward(b.q, i * 4, E.q, i * 4, k);
    // The racket is carried a little ahead, not down at the leg.
    before(b.q, B.foreR * 4, 2, 0.35 * k); before(b.q, B.upperR * 4, 0, -0.12 * k);
    b.solve();
    const h = B.handR; spin(V, 0, b.w, h * 4, 0.003, -0.066, -0.031);
    const H = this.hold;
    for (let e = 0; e < 3; e++) H.g[e] = b.p[h * 3 + e] + V[e];
    spin(H.r, 0, b.w, h * 4, 0.814, -0.581, 0); spin(H.n, 0, b.w, h * 4, 0, 0, -1);
  }

  private engine(p: Player, g: Ground) {
    const G = this.mover.go, [x, z] = g.world(p.x, p.z), y0 = g.yaw(1), c = Math.cos(y0), n = Math.sin(y0);
    // Speeds of the court in the world: x runs along the way somebody with this yaw looks.
    G.x = x; G.z = z; G.y = g.y(p.x, p.z); G.yaw = wrap(y0 + this.look(p)); G.vx = -n * p.vx + c * p.vz; G.vz = -c * p.vx - n * p.vz; G.vy = 0; G.ground = true;
  }
  /** Both feet where the row wants them. */
  private appear(p: Player, w: Row) {
    const th = this.look(p), c = cos(th), n = sin(th);
    this.run = false; this.mover.reset();
    for (let i = 0; i < 2; i++) { const f = this.feet[i], o = i ? LF : RF; Object.assign(f, new Sole()); f.x = p.x + w[o] * c + w[o + 1] * n; f.z = p.z - w[o] * n + w[o + 1] * c; f.yaw = wrap(th + w[o + 2]); f.heel = w[o + 3]; }
  }
  private place(p: Player, g: Ground) { [this.x, this.z] = g.world(p.x, p.z); this.y = g.y(p.x, p.z); this.yaw = wrap(g.yaw(1) + this.look(p)); }
}
const V = [0, 0, 0], SOLES = [new Float64Array(5), new Float64Array(5)];
const GOAL = new Float64Array(12), PR = row(), PB = new Body(), PH = racket();
/** The pose at the moment of the hit, with the ball at x, y, z. Is it farther away than the arm is long? Then the racket turns toward it, as it does in every hand that has to stretch,
 *  and what is still missing the hips do. */
function stretch(q: Row, x: number, y: number, z: number, LONG: number) {
  const b = PB, H = PH, s = B.upperR * 3, T = [x, y, z], G = [q[FI], q[FI + 1], q[FI + 2]], far = (e: number) => T[e] - H.g[e] - H.r[e] * LONG, solve = () => { for (let e = 0; e < 3; e++) b.hips[e] = q[HIP + e]; hips(b, q); bend(b, q, H, false); };
  solve();
  let gone = 0;
  for (let n = 0; n < 4; n++) {
    if (hypot(far(0), far(1), far(2)) < 0.004) return;
    const S = [b.p[s], b.p[s + 1], b.p[s + 2]], R = hypot(H.g[0] - S[0], H.g[1] - S[1], H.g[2] - S[2]) - 0.002, D = hypot(T[0] - S[0], T[1] - S[1], T[2] - S[2]) || 1, d = [0, 1, 2].map((e) => (T[e] - S[e]) / D);
    // The fist is on two spheres, around the shoulder and around the ball: there it goes nearest to where it was meant to be.
    const a = min(R, (D * D + R * R - LONG * LONG) / (2 * D)), h = Math.sqrt(max(0, R * R - a * a)), m = [0, 1, 2].map((e) => G[e] - S[e]), t = m[0] * d[0] + m[1] * d[1] + m[2] * d[2], o = m.map((v, e) => v - t * d[e]), l = hypot(o[0], o[1], o[2]) || 1;
    for (let e = 0; e < 3; e++) { q[FI + e] = S[e] + d[e] * a + (o[e] / l) * h; q[AX + e] = T[e] - q[FI + e]; }
    const k = hypot(q[AX], q[AX + 1], q[AX + 2]) || 1; for (let e = 0; e < 3; e++) q[AX + e] /= k;
    solve();
    const u = [far(0), far(1), far(2)], w = hypot(u[0], u[1], u[2]);
    if (w < 0.004) return;
    if (w > 0.012) { const c = min(1, max(0, 0.3 - gone) / w); gone += w * c; q[HIP] += u[0] * c; q[HIP + 1] += max(-0.1, u[1] * c); q[HIP + 2] += u[2] * c; solve(); }
  }
}
/** Hips as the row wants them. */
function hips(b: Body, w: Row) {
  const y = w[HT], l = w[HT + 1], s = w[HT + 2], cy = cos(y / 2), sy = sin(y / 2), cz = cos(l / 2), sz = -sin(l / 2), cx = cos(s / 2), sx = sin(s / 2), a = sy * sz, e = sy * cz, f = cy * sz, d = cy * cz, q = b.q;
  q[0] = d * sx + a * cx; q[1] = e * cx + f * sx; q[2] = f * cx - e * sx; q[3] = d * cx - a * sx;
  for (let i = 0; i < 4; i++) b.w[i] = q[i];
  for (let i = 0; i < 3; i++) b.p[i] = b.hips[i];
}
