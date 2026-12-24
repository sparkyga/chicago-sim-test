/** The one who walks: the walking engine of everybody else, pressed flat, with a head that sits loose and arrives half a beat late. Knows nothing of walls: `S` is how far along he is. */
import type { Motion } from '../../anim/clips';
import { Mover, type Play } from '../../anim/mover';
import { B, Body } from '../../anim/rig';
import { between } from '../../anim/solve';
import { arms, figure, type Ink, type Look } from './ink';
import { fingers } from './moves';

/** He is this much smaller than the player: 1.6 m with his head. */
export const SIZE = 0.86;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), { min, max, abs, exp } = Math;

export class Man {
  readonly M: Mover; readonly look: Look = {}; private readonly shown = new Body(); private readonly was = new Body(); private readonly mixed = new Body();
  S = 0; /** Height of what he stands on, over the baseline. */ y = 0;
  /** How fast he walks, and how fast he wants to, along the wall: below 0 back. */
  v = 0; want = 0;
  /** Which way he is turned: 0 along the wall, a quarter turn to us, half a turn back. */
  turn = 0; to: number | null = null;
  style = 'plain';
  /** 1 the way he walks when all is well, less when he is not sure of himself, more when he is pleased with himself. */
  proud = 1; private k = 0;
  private readonly head = new Float64Array(4); /** Where the head would like to be, besides where it belongs: along the wall, up. */ readonly peek: [number, number] = [0, 0];
  private hx = 0; private hy = 0; private vy = 0; private vx = 0; private old = true;
  /** What he sits on, or null: hips there, a seat has its move at 0. */
  seat: number | null = null; private sitting: Motion | null = null; private sat = 0;
  /** A hand somebody else holds: along the wall from him and up, for the right (0) or left (1) arm. */
  held: { arm: 0 | 1; x: number; y: number } | null = null;
  floor: ((S: number) => number) | null = null; side = 1;
  onstep: (() => void) | null = null;

  constructor(seed = 5, readonly size = SIZE) { this.M = new Mover(seed); this.M.onstep = () => this.onstep?.(); }

  /** Be somewhere else at once. */
  put(S: number, turn = 0) { this.S = S; this.v = this.want = 0; this.turn = turn; this.to = turn; this.old = true; this.seat = null; this.M.stop(0); this.M.reset(); this.k = 0; this.peek[0] = this.peek[1] = 0; this.held = null; return this; }
  /** Walk at this speed. */
  go(speed: number, style = 'plain') { this.want = speed; this.style = style; if (speed) this.to = speed > 0 ? 0 : Math.PI; }
  stop() { this.want = 0; }
  face(turn: number) { this.to = turn; }
  play(m: Motion, o: Play = {}) { this.M.play(m, o); return m.length; }
  get playing() { return this.M.playing; }
  /** Sit on something at this height with this move, in a loop. `fall` is how much lower the ground is from which that is counted now. */
  sit(h: number, m: Motion, turn = this.turn, fall = 0) { if (this.sitting !== m || this.seat === null) { this.sat = 0; this.was.copy(this.shown); this.was.hips[1] += ((this.seat ?? 0) + fall - h) / this.size; this.was.solve(); this.y -= fall; } this.M.stop(0); this.seat = h; this.sitting = m; this.to = turn; this.v = this.want = 0; }
  /** Seconds he has sat like this. */
  get since() { return this.sat; }
  /** A move that carries him somewhere, from the ground or from what he sits on: `land` when it is over. */
  leap(m: Motion) { this.sit(0, m); return m.length; }
  /** It has carried him `ahead` and `up`: from now on he stands there. */
  land(ahead: number, up = 0) { const b = this.shown; b.hips[0] -= ahead / this.size; b.hips[1] -= up / this.size; b.solve(); this.seat = null; this.M.adopt(b); this.S += ahead; this.y += up; this.hx = NaN; }

  update(dt: number) {
    if (dt <= 0) return;
    const { M, size: z } = this, g = M.go;
    if (this.to !== null) { const d = wrap(this.to - this.turn), far = abs(abs(d) - Math.PI) < 0.01 ? Math.PI * (this.turn > 1.5 ? -1 : 1) : d; this.turn += Math.sign(far) * min(abs(far), dt * (3 + 7 * min(1, abs(far)))); }
    const with_ = Math.cos(this.turn), w = abs(this.want) > 0 && with_ * Math.sign(this.want) > 0.5 ? this.want : 0;
    this.v += max(-dt * 6, min(dt * 5, w - this.v)); if (!w && abs(this.v) < 0.03) this.v = 0;
    this.S += this.v * dt;
    const F = this.floor; if (F && this.seat === null) this.y = F(this.S);
    if (this.seat === null) {
      g.x = 0; g.z = -this.S / z; g.y = this.y / z; g.yaw = this.turn; g.vx = 0; g.vz = -this.v / z; g.ground = true; g.style = this.style;
      g.floor = F ? (_x, q) => F(-q * z) / z : null;
      M.update(dt); this.shown.copy(M.body);
      const free = this.M.playing ? 0 : min(1, abs(this.v) / 0.9) * min(1, this.proud); this.k += (free - this.k) * (1 - exp(-7 * dt)); arms(this.shown, this.k, 1.9 + 0.9 * max(0, this.proud - 1), 1.35 + 0.35 * max(0, this.proud - 1));
    } else { const m = this.sitting!; this.sat += dt; const b = this.shown; b.rest(); m.sample(m.loop ? this.sat % m.length : min(this.sat, m.length), b); b.solve(); if (this.sat < 0.36) { const k = this.sat / 0.36; between(this.was, b, this.mixed, k * k * (3 - 2 * k)); b.copy(this.mixed).solve(); } }
    this.nod(dt); this.point();
  }
  /** The head hangs on a spring: it follows what is under it. */
  private nod(dt: number) {
    const p = this.shown.p, z = this.size, i = B.head * 3, x = this.S + (p[i] * Math.cos(this.turn) + p[i + 2] * Math.sin(this.turn)) * z, y = this.y + (this.seat ?? 0) + p[i + 1] * z, h = this.head;
    if (this.old || !(abs(x - this.hx) < 1)) { this.old = false; h.fill(0); this.hx = x; this.hy = y; this.vx = this.vy = 0; }
    const vx = (x - this.hx) / dt, vy = (y - this.hy) / dt; this.hx = x; this.hy = y;
    // What the neck does, the head does the other way round for a moment.
    h[2] -= (vx - this.vx) * 0.32; h[3] -= (vy - this.vy) * 0.62; this.vx = vx; this.vy = vy;
    for (let n = 0; n < 2; n++) { const d = dt / 2; h[2] += (-190 * (h[0] - this.peek[0]) - 13 * h[2]) * d; h[3] += (-190 * (h[1] - this.peek[1]) - 13 * h[3]) * d; h[0] += h[2] * d; h[1] += h[3] * d; }
    h[0] = max(-0.12, min(0.12, h[0])); h[1] = max(-0.075, min(0.16, h[1]));
    this.look.head = h;
  }
  private point() { const m = this.seat === null ? this.M.playing : this.sitting, f = m ? fingers().get(m) : undefined, t = this.seat === null ? this.M.played : this.sat; this.look.finger = f && t > f[1] && t < f[2] ? f[0] : 0; }

  /** His strokes, from the place where he is on the baseline. */
  draw(ink: Ink) {
    const b = this.shown, H = this.held;
    if (H) this.lead(b, H.arm, H.x / this.size, (H.y - this.y) / this.size);
    return figure(ink, b, this.turn, 0, this.y + (this.seat ?? 0), this.size, this.look, this.side);
  }
  /** Put a wrist at a place of the picture; the elbow hangs. */
  private lead(b: Body, a: 0 | 1, X: number, Y: number) {
    const c = Math.cos(this.turn), s = Math.sin(this.turn), [u, f, h] = a ? [B.upperL, B.foreL, B.handL] : [B.upperR, B.foreR, B.handR], p = b.p, x0 = p[u * 3] * c + p[u * 3 + 2] * s, y0 = p[u * 3 + 1], dx = X - x0, dy = Y - y0, d = min(0.51, Math.hypot(dx, dy)) || 0.01, l = Math.hypot(dx, dy) || 1, bow = Math.sqrt(max(0, 0.26 * 0.26 - (d / 2) ** 2));
    const nx = dx / l, ny = dy / l, sx = ny > 0 ? 1 : -1, mx = x0 + nx * d * 0.5 + ny * bow * sx * (nx > 0 ? -1 : 1) * (ny < 0 ? 1 : 1), my = y0 + ny * d * 0.5 - Math.abs(nx) * bow, hx = x0 + nx * d, hy = y0 + ny * d;
    p[f * 3] = mx * c; p[f * 3 + 2] = mx * s; p[f * 3 + 1] = my; p[h * 3] = hx * c; p[h * 3 + 2] = hx * s; p[h * 3 + 1] = hy;
    const A = Math.atan2(nx, -ny) / 2, w = b.w; w[h * 4] = -Math.sin(A) * s; w[h * 4 + 1] = 0; w[h * 4 + 2] = Math.sin(A) * c; w[h * 4 + 3] = Math.cos(A);
  }
}
