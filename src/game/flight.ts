import type { World } from '../world/world';
import type { Drive, Vehicle } from './vehicles';

/** Speeds of the seaplane in m/s. Below `stall` it sags. The engine holds `slow` with the throttle back, `cruise` when nobody touches it,
 *  `full` with it forward and `boost` with Shift. From `lift` on the water lets go of it. */
export const V = { stall: 25, slow: 29, cruise: 46, full: 56, boost: 68, lift: 24 };
/** Hardest turn in rad/s, and the sideways pull in m/s² that limits it at speed. Together they make about 43 m/s the speed for the tightest turn. */
const TURN = 1.35, PULL = 58;
/** Drag, so that dropping back from `boost` takes about ten seconds. */
const DRAG = 0.0021;
/** The airframe above the bottom of the floats: middle of the body, half span of the wings. */
export const MID = 1.9, SPAN = 4.25;
/** How it answers: how fast a held key builds up and lets go (1/s), the share of the turn that a small push gives, how fast a turn begins and ends (1/s),
 *  steepest climb and dive for keys and thumbs in rad, and how far ahead it looks when it levels out (s). To be tuned with simulated pilots. */
export const FEEL = { press: 3.4, release: 9, soft: 0.42, into: 5.2, out: 9, climb: 0.62, dive: 0.75, lead: 0.3 };
const STEP = 1 / 120;
/** How quickly a pull begins to cost speed, 1/s. */
const STRAIN = 2;
const G = 9.81, PI = Math.PI, TAU = PI * 2;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const wrap = (a: number) => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
const ease = (rate: number, h: number) => 1 - Math.exp(-rate * h);

export type Trick = 'roll' | 'edge' | 'loop' | 'over';
/** Something that has just happened to the plane, for sounds, spray, remarks and scores. `n` is how hard or how many. */
export interface News { what: 'lift' | 'skip' | 'splash' | 'thump' | 'down' | 'wall' | 'stall' | 'roll' | 'loop' | 'half'; n: number }

/** Flying the seaplane. It is steered by where it should go, not by its rudders: turn, climb, or a direction to fly to. Bank, lift and the
 *  angle of the nose follow by themselves, height is kept when nobody asks for more, and turning, climbing and diving trade height and speed.
 *  Position, heading, pitch and roll live in the Vehicle. Pitch is the angle of the path here; the nose sits a little higher. */
export class Flight {
  /** Speed along the path. */
  v = 0;
  /** Speed the engine would hold in level flight right now. */
  lever = 0;
  /** Turning in rad/s, to the left. The path's own turn up or down in rad/s. */
  turn = 0; climb = 0;
  /** Rising or sinking on top of the path: a hop off the water, a sag. */
  heave = 0;
  /** 0 flies well, 1 hangs in the air like a wet towel. */
  sag = 0;
  /** Where the mouse sent it: heading and climb angle, or null for whichever the keys or the thumb steer. */
  aimYaw: number | null = null; aimPitch: number | null = null;
  /** Height it keeps by itself. */
  hold = 0;
  /** Metres over the water or the ground, and whether that is water. */
  over = 0; wet = true;
  trick: { kind: Trick; t: number; side: number; /** The key is still down. */ held: boolean; /** It has come to rest on edge or on its back. */ there: boolean } | null = null;
  /** Load on the wings, 1 at the hardest turn. */
  load = 0;
  /** Nose above the path, nose into the turn: only for the eye. */
  nose = 0; slip = 0;
  /** Stick to the right, stick back, pedals: -1 to 1, for rudders and hands. */
  readonly stick = { roll: 0, pull: 0, yaw: 0 };
  smoke = false;
  /** Only for the picture (seaplane.ts): 1 when it turns about its middle, how deep it floats, how fast the propeller turns. */
  turnOver = 0; draft = 0; rev = 0;
  /** Set when it was put somewhere: the view starts afresh. */
  fresh = true;
  /** Metres a second up or down. */
  get rise() { return this.m.vy; }
  readonly news: News[] = [];
  /** The load as the airspeed feels it: averaged over about half a second. */
  private strain = 0;
  private hand = 0; private lever2 = 0;
  private dazed = 0;
  /** Too slow: the nose is down until it flies again. */
  private nod = false;
  private side = 1;
  private was = false;
  private t = 0;
  private away = 0;
  /** Last place where nothing touched it. */
  private free: [number, number, number] = [NaN, 0, 0];

  constructor(private m: Vehicle, private world: World, private top: number) {}

  /** Start over, on the water. */
  reset() {
    this.v = this.lever = this.turn = this.climb = this.heave = this.sag = this.load = this.strain = this.nose = this.slip = this.hand = this.lever2 = this.dazed = this.away = this.over = 0;
    this.aimYaw = this.aimPitch = null; this.trick = null; this.hold = this.m.y; this.was = false; this.fresh = true; this.stuck = 0; this.t = 0; this.rest = 0; this.ahead = [0, 0, 0]; this.nod = false; this.hop = null; this.free = [this.m.x, this.m.y, this.m.z]; this.news.length = 0;
    Object.assign(this.stick, { roll: 0, pull: 0, yaw: 0 });
  }

  /** Put it into the air, already flying. */
  launch(v: number, pitch = 0) { this.reset(); this.v = v; this.lever = V.cruise; this.m.pitch = pitch; this.m.grounded = false; this.turnOver = 1; this.rev = 0.8; }

  /** Tightest turn at a speed, in rad/s. */
  static turnAt(v: number) { return Math.min(TURN, PULL / Math.max(1, v)) * clamp((v - 17) / 11, 0.2, 1); }

  /** Time that has not made a whole step yet, and how far the plane is shown ahead of its last step for it. */
  private rest = 0; private ahead: [number, number, number] = [0, 0, 0];
  sync() { this.rest = 0; }
  /** A push forward in m/s. */
  push(dv: number) { this.v += dv; if (!this.m.grounded) this.hold = this.m.y; }

  /** `hold` keeps it in its place with the engine running. */
  update(dt: number, q: Drive, hold = false) {
    const m = this.m;
    // The mouse says where to; a key or a thumb takes over from it.
    if (q.look && (q.look[0] || q.look[1]) && !this.trick) {
      if (q.look[0]) this.aimYaw = m.yaw + clamp(wrap((this.aimYaw ?? m.yaw + this.turn * 0.15) + q.look[0] - m.yaw), -2.5, 2.5);
      if (q.look[1]) this.aimPitch = clamp((this.aimPitch ?? (Math.abs(m.pitch) < 0.05 ? 0 : m.pitch)) + q.look[1], -1.25, 1.25);
    }
    if (Math.abs(q.side) > 0.05) this.aimYaw = null;
    if (Math.abs(q.up) > 0.05) this.aimPitch = null;
    if (q.trick && !this.was && !m.grounded) this.start(q);
    if (this.trick && !q.trick) this.trick.held = false;
    this.was = !!q.trick;
    // A fixed step, so that a course takes as long at 30 pictures a second as at 144. What is left of the time is only shown.
    m.x -= this.ahead[0]; m.y -= this.ahead[1]; m.z -= this.ahead[2];
    const x = m.x, y = m.y, z = m.z, yaw = m.yaw;
    this.rest = Math.min(0.25, this.rest + dt);
    for (; this.rest >= STEP - 1e-9; this.rest -= STEP) if (m.grounded) this.taxi(STEP, q); else this.fly(STEP, q);
    if (hold) { m.x = x; m.y = m.grounded ? m.y : y; m.z = z; m.yaw = yaw; this.v = this.turn = this.climb = this.heave = this.sag = 0; if (!m.grounded) { m.pitch = m.roll = 0; this.nod = false; this.lever = V.cruise; this.hold = y; this.trick = null; this.news.length = 0; } }
    const s = Math.sin(m.yaw), c = Math.cos(m.yaw), cp = Math.cos(m.pitch), k = m.grounded ? 1 : cp;
    m.vx = -s * this.v * k; m.vz = -c * this.v * k; m.vy = m.grounded ? 0 : this.v * Math.sin(m.pitch) + this.heave;
    const r = Math.max(0, this.rest);
    this.ahead = [m.vx * r, m.vy * r, m.vz * r]; m.x += this.ahead[0]; m.y += this.ahead[1]; m.z += this.ahead[2];
    m.speed = this.v; m.steer = this.stick.yaw * 0.5;
  }

  /** Begin a trick: up loops, down goes over on its back, otherwise it rolls. Holding the key stops the roll on edge. */
  private start(q: Drive) {
    const T = this.trick, m = this.m;
    // A second press at the top of a loop rolls out of it, the other way round.
    if (T?.kind === 'loop' && m.pitch > 2.2 && m.pitch < 4.1) { this.flip(); this.trick = null; this.tell('half'); this.hold = m.y; return; }
    if (T || this.nod) return;
    if (Math.abs(q.side) > 0.2) this.side = -Math.sign(q.side); else if (Math.abs(this.turn) > 0.25) this.side = -Math.sign(this.turn);
    const kind: Trick = q.up > 0.4 ? 'loop' : q.up < -0.4 ? 'over' : 'edge';
    this.trick = { kind, t: 0, side: this.side, held: true, there: false };
    this.aimYaw = this.aimPitch = null;
    this.hold = m.y;
  }

  private tell(what: News['what'], n = 1) { if (this.news.length < 12) this.news.push({ what, n }); }

  /** The same attitude, written with the heading turned round. */
  private flip() { const m = this.m; m.yaw = wrap(m.yaw + PI); m.pitch = PI - m.pitch; m.roll = wrap(m.roll + PI); this.climb = -this.climb; }

  private fly(h: number, q: Drive) {
    const m = this.m, T = this.trick, S = this.stick;
    this.t += h; this.dazed = Math.max(0, this.dazed - h); this.knocks = Math.max(0, this.knocks - 2.5 * h); this.away = Math.max(0, this.away - h);
    if (T) T.t += h;
    this.look(h);
    // Keys come all at once, a hand on a stick does not. Holding on tightens the turn further.
    const slew = (a: number, b: number) => { const k = h * (Math.abs(b) < Math.abs(a) || a * b < 0 ? FEEL.release : FEEL.press); return a + clamp(b - a, -k, k); };
    this.hand = slew(this.hand, clamp(q.side, -1, 1)); this.lever2 = slew(this.lever2, clamp(q.up, -1, 1));
    const down = this.landing(q);

    // The engine. With the nose up it helps by itself, over the water it throttles back for whoever wants to land.
    const want = q.fwd < -0.2 ? V.slow : q.boost ? V.boost : q.fwd > 0.2 ? V.full : down && this.over < 40 ? V.slow + this.over * 0.3 : m.pitch > 0.12 || q.up > 0.3 || this.sag > 0 ? V.full : V.cruise;
    this.lever += clamp(want - this.lever, -34 * h, 26 * h);

    // Turning.
    const most = Flight.turnAt(this.v) * (1 - 0.45 * this.sag), hard = this.shape(this.hand);
    let ask = this.dazed ? 0 : this.aimYaw !== null ? clamp(3.4 * (wrap(this.aimYaw - m.yaw) - 0.1 * this.turn), -most, most) : hard * most;
    if (T) ask = T.kind === 'loop' ? 0 : clamp(ask, -most * 0.45, most * 0.45);
    // Close to the water the wing has no room to dip, so it turns flatter and wider.
    const room = clamp((this.over + 1.1) / 4.6, 0.42, 1), edge = this.border(most);
    if (edge) ask = edge; else ask = clamp(ask, -most * room, most * room);
    this.turn += (ask - this.turn) * ease(Math.abs(ask) < Math.abs(this.turn) || ask * this.turn < 0 ? FEEL.out : FEEL.into, h);
    m.yaw += this.turn * h;

    // Climbing. Thin air under the ceiling, a cushion of air over the water, and never steeper than the engine can pull.
    const thin = clamp((this.top - m.y) / 35, 0, 1), keep = clamp((this.v - V.stall - 3) / 14, 0, 1);
    if (T?.kind === 'loop') this.loop(h); else {
      const free = this.aimPitch;
      let path: number;
      if (free !== null && Math.abs(free) > 0.02) { path = free * (free > 0 ? 0.35 + 0.65 * keep : 1); this.hold = m.y + m.vy * 0.5; }
      else if (Math.abs(this.lever2) > 0.04) { path = this.lever2 > 0 ? FEEL.climb * this.lever2 * (0.25 + 0.75 * keep) : FEEL.dive * this.lever2; this.hold = m.y + Math.sin(m.pitch) * this.v * FEEL.lead; }
      else path = clamp(Math.asin(clamp(((this.hold - m.y) * 0.8) / Math.max(this.v, 20), -0.9, 0.9)), -0.35, 0.3 * (0.3 + 0.7 * keep));
      if (path > 0) path *= thin; else if (m.y > this.top) path = -0.05;
      m.capped = path > 0 && thin < 0.25 || q.up > 0 && thin < 0.25;
      if (!T || T.kind === 'over') path = Math.max(path, this.flare(down, free));
      if (this.nod) path = Math.max(-0.42, this.flare(true, null)); else path -= this.sag * 0.3;
      const rate = Math.min(1.5, (PULL * 0.95) / Math.max(20, this.v)), to = clamp(3.6 * (path - m.pitch), -rate, rate);
      this.climb += (to - this.climb) * ease(8, h);
      m.pitch += this.climb * h;
    }

    // Bank: as steep as the turn needs, a touch ahead of it.
    this.bank(h, T, ask);

    // Speed: engine against drag, weight along the path, and what pulling costs. It is the long pull that costs: a tap on a key is nearly free,
    // or keys and thumbs, which can only correct in jerks, would be a third slower than a mouse on the same way.
    const pull = (this.v * Math.hypot(this.turn * Math.cos(m.pitch), this.climb)) / PULL, near = this.over < 6 && this.wet ? 0.13 * (1 - this.over / 6) : 0;
    this.load += (Math.min(1.2, pull) - this.load) * ease(9, h); this.strain += (pull - this.strain) * ease(STRAIN, h);
    const push = this.lever * this.lever - this.v * this.v * (1 - near);
    this.v += (DRAG * push * (push < 0 && (q.fwd < -0.2 || down) ? 2.2 : 1) - G * Math.sin(m.pitch) - 8.5 * this.strain * this.strain - (T && T.kind !== 'loop' ? 1.4 : 0)) * h;
    this.v = Math.max(9, this.v);

    // Too slow: it sinks and drops its nose until it has its speed back.
    const low = T?.kind === 'loop' ? 0 : this.nod ? 0.6 : clamp((V.stall - this.v) / 7, 0, 1);
    if (!this.nod && low > 0.11 && !T) { this.nod = true; this.aimPitch = null; this.tell('stall'); } else if (this.nod && (this.v > 31 || T)) { this.nod = false; this.hold = m.y - 4; }
    this.sag += (low - this.sag) * ease(low > this.sag ? 3.2 : 1.8, h);
    const sink = -8 * this.sag - (T?.kind === 'edge' && T.t > 0.9 ? clamp((58 - this.v) / 14, 0, 1) * 3.4 : 0);
    this.heave += this.heave > sink ? Math.max(sink - this.heave, -8 * h) : Math.min(sink - this.heave, 9 * h);

    this.move(h, down);
    if (S) this.sticks(h, q);
    if (Math.abs(m.yaw) > 40) m.yaw = wrap(m.yaw);
  }

  /** A thumb halfway over turns gently, all the way over it pulls. */
  private shape(a: number) { return a * (FEEL.soft + (1 - FEEL.soft) * Math.abs(a)); }

  /** Does the pilot want to get down onto the water? */
  private landing(q: Drive) {
    if (q.boost || q.fwd > 0.2 || this.trick) return false;
    return q.up < -0.3 || (q.fwd < -0.2 && this.over < 25 && q.up < 0.3 && !(this.aimPitch !== null && this.aimPitch > 0.02)) || (this.aimPitch !== null && this.aimPitch < -0.05 && this.over < 30 && this.v < 50);
  }

  /** The steepest path down that still ends softly. Whoever aims straight at the water gets what they ask for. */
  private flare(down: boolean, aim: number | null) {
    const d = this.over, v = Math.max(20, this.v);
    if (aim !== null && aim < -0.5) return -9;
    if (down) return -Math.asin(clamp((0.7 + d * 0.42) / v, 0, 1));
    // Not landing: it levels out by itself a metre or so over the water and stays there.
    return d < 1.3 ? clamp((1.35 - d) * 0.09, 0, 0.12) : -Math.asin(clamp(((d - 1.3) * 0.95) / v, 0, 1));
  }

  private bank(h: number, T: Flight['trick'], ask: number) {
    const m = this.m, lead = ask * 0.55 + this.turn * 0.45, lean = -Math.atan((this.v * lead) / 14) + Math.sin(this.t * 1.7) * 0.012 + Math.sin(this.t * 7.1) * 0.05 * this.sag;
    if (T && T.kind !== 'loop') {
      // Rolling starts at once. If the key is still down after a quarter of the way round, it stays there.
      const stop = T.kind === 'over' ? PI : PI / 2, at = m.roll * T.side, rate = 7.2 * clamp(this.v / 40, 0.6, 1.15);
      if (at > stop - 0.12) { if (T.held) { T.there = true; m.roll += (T.side * stop - m.roll) * ease(9, h); return; } if (T.there && T.kind === 'edge') { this.trick = null; this.hold = m.y; return; } }
      const left = (T.held ? stop : TAU) - at;
      m.roll += T.side * Math.min(rate, Math.max(0.4, left * 8)) * h;
      if (!T.held && at >= TAU - 0.06) { m.roll -= TAU * T.side; this.trick = null; this.hold = m.y; this.tell('roll'); }
      return;
    }
    if (T) { m.roll += (0 - m.roll) * ease(7, h); return; }
    // The long way round after a trick was broken off is still a roll home, only quicker.
    const d = lean - m.roll, w = clamp(d * 8.5, -5.6, 5.6);
    m.roll += w * h;
  }

  private loop(h: number) {
    const m = this.m;
    // Tighter over the top, where it is slow. If it is too slow it falls out of the loop, nose first.
    let rate = clamp(62 / Math.max(this.v, 24), 1.1, 1.75);
    const low = m.pitch > PI && this.over < 30 ? clamp((30 - this.over) / 22, 0, 1) : 0;
    rate += low * 0.9;
    this.climb += (rate - this.climb) * ease(5, h);
    m.pitch += this.climb * h;
    if (this.v < 17.5 && m.pitch > 1 && m.pitch < 4) { if (m.pitch > PI / 2) this.flip(); this.trick = null; this.climb = 0; this.sag = Math.max(this.sag, 0.7); this.hold = m.y - 12; this.tell('stall'); return; }
    if (m.pitch >= TAU - 0.04) { m.pitch -= TAU; this.trick = null; this.hold = m.y; this.tell('loop'); }
  }

  /** Turning back at the edge of the map: how hard, and which way. 0 while there is room. */
  private border(most: number) {
    const m = this.m, p = this.world.play, s = Math.sin(m.yaw), c = Math.cos(m.yaw), r = this.v / most, need = Math.min(230, r * 1.25 + 45);
    let turn = 0, worst = 0;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const ex = p[i] - p[j], ez = p[i + 1] - p[j + 1], l = Math.hypot(ex, ez) || 1, nx = this.wind * -ez / l, nz = this.wind * ex / l; // pointing in
      const d = (m.x - p[j]) * nx + (m.z - p[j + 1]) * nz, out = s * nx + c * nz; // how much it flies outward
      if (d > need || out < -0.12) continue;
      const k = clamp((need - d) / (need * 0.45), 0, 1) * clamp(0.3 + out * 1.4, 0, 1);
      if (k <= worst) continue;
      worst = k;
      // The way round that is shorter: compare the heading with the direction along the edge.
      const side = -s * nz + c * nx;
      turn = (Math.abs(side) < 0.06 ? Math.sign(this.turn) || 1 : side > 0 ? -1 : 1) * most * k;
    }
    if (worst > 0.35 && !this.trick) { this.m.edge = 1; this.aimYaw = null; }
    return worst > 0.02 ? turn : 0;
  }
  /** Which way round the outline of the map runs. */
  private wind = 0;

  /** What is below, and what the ground does a moment ahead. */
  private look(_h: number) {
    if (!this.wind) { const p = this.world.play; let a = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; this.wind = a > 0 ? 1 : -1; }
    const m = this.m, f = this.below(m.x, m.z, m.y + 0.8);
    this.over = m.y - f.y; this.wet = f.wet;
  }

  private below(x: number, z: number, top: number) {
    const W = this.world, s = W.surface(x, z);
    if (top > 262) return { y: s.y, wet: s.water };
    const f = W.floor(x, z, top);
    return f.kind === 'water' ? { y: s.y, wet: true } : { y: f.y, wet: false };
  }

  /** Is the airframe touching a wall here? Gives the way out of it, or null when it is free. */
  private touching(x: number, y: number, z: number): [number, number] | null {
    if (y > 262) return null;
    const m = this.m, W = this.world, s = Math.sin(m.yaw), c = Math.cos(m.yaw), cr = Math.cos(m.roll), sr = Math.sin(m.roll), cp = Math.cos(m.pitch), sp = Math.sin(m.pitch);
    let nx = 0, nz = 0, hit = false;
    const at = (f: number, side: number, up: number, r: number, h: number) => {
      const px = x - s * f * cp + c * side, pz = z - c * f * cp - s * side, py = y + up + f * sp, q = W.collision.resolve(px, pz, py - h, py + h, r, 0);
      if (q.hx || q.hz) { nx += q.hx; nz += q.hz; hit = true; }
      const g = W.surface(px, pz);
      if ((!g.water && g.y > py + 0.2) || W.slab(px, pz, py - h, py + h)) { nx += s; nz += c; hit = true; }
    };
    at(0, 0, MID, 1.2, 0.9); at(2.4, 0, MID, 0.9, 0.6); at(-2.8, 0, MID, 0.7, 0.6);
    if (this.over < 235) for (const k of [1, -1]) at(0.3, k * SPAN * cr, MID - k * SPAN * sr, 0.35, 0.25);
    if (!hit) return null;
    const l = Math.hypot(nx, nz);
    return l < 1e-3 ? [s, c] : [nx / l, nz / l];
  }

  private move(h: number, down: boolean) {
    const m = this.m, s = Math.sin(m.yaw), c = Math.cos(m.yaw), cp = Math.cos(m.pitch), sp = Math.sin(m.pitch), W = this.world;
    // A roll to the side slides over by about a wing span, which is a way round things.
    const T = this.trick, duck = T && T.kind === 'edge' && !T.held && T.t < 1.1 ? -T.side * 7.5 * Math.sin(Math.min(1, T.t / 1.1) * PI) : 0;
    const nx = m.x + (-s * cp * this.v - c * duck * 1) * h, nz = m.z + (-c * cp * this.v + s * duck * 1) * h;
    let ny = m.y + (sp * this.v + this.heave) * h;
    // Under a bridge: the deck keeps it down, it does not throw it back.
    if (this.over < 70 && (sp * this.v + this.heave > 0 || this.lid < 1e9)) {
      this.lid = Math.min(W.ceiling(nx, nz, m.y + 1.2), W.ceiling(nx - s * 2.6, nz - c * 2.6, m.y + 1.2), W.ceiling(nx + s * 3, nz + c * 3, m.y + 1.2));
      const most = this.lid - MID - 0.96;
      if (ny > most && m.y <= most + 0.35 && most > this.below(nx, nz, m.y + 0.8).y) { ny = Math.min(ny, Math.max(most, m.y - 0.1)); if (m.pitch > 0) { m.pitch = 0; this.climb = 0; } this.heave = Math.min(0, this.heave); this.hold = most - 0.5; if (this.aimPitch !== null && this.aimPitch > 0) this.aimPitch = 0; }
    } else this.lid = Infinity;
    if (this.hop) { this.vault(h); return; }
    const wall = this.touching(nx, ny, nz);
    if (wall) { if (!this.low(nx, nz)) this.bounce(wall, nx, nz); return; }
    const [cx, cz] = W.clampToPlay(nx, nz);
    if (cx !== nx || cz !== nz) m.edge = 1;
    m.x = cx; m.z = cz;
    const f = this.below(cx, cz, Math.max(m.y, ny) + 0.8);
    if (ny > f.y) { m.y = ny; this.free = [cx, ny, cz]; return; }

    // Down on something.
    const sink = -(sp * this.v + this.heave), flat = Math.abs(wrap(m.roll)) < 0.95 && cp > 0.5;
    ny = f.y;
    m.y = ny + 0.01; this.free = [cx, m.y, cz];
    m.cls = W.surface(cx, cz).cls;
    if (sink > 9 || !flat) {
      if (cp < 0) this.flip();
      this.v = Math.max(27, this.v * (f.wet ? 0.74 : 0.62));
      m.pitch = 0.14 + Math.min(0.2, sink * 0.006); this.climb = 0; this.turn *= 0.3;
      this.heave = Math.min(7.5, 3 + sink * 0.13); this.trick = null; this.aimPitch = null; this.hold = m.y + 9; this.dazed = 0.35;
      if (Math.abs(wrap(m.roll)) > PI / 2) m.roll = wrap(m.roll);
      m.bump = Math.max(m.bump, Math.min(1, 0.35 + sink / 40));
      this.tell(f.wet ? 'splash' : 'thump', Math.min(1, 0.3 + sink / 35));
    } else if (down && this.v < 52 && (f.wet || W.classAt(cx, cz) > 0)) {
      if (sink > 2.6 || this.v > 37) { this.heave = 0.9 + Math.min(2.4, sink * 0.42); m.pitch = Math.max(m.pitch, 0.015); this.v *= 0.965; this.tell('skip', Math.min(1, sink / 7 + 0.2)); m.bump = Math.max(m.bump, f.wet ? 0 : 0.2); } else {
        m.grounded = true; this.v *= Math.max(0.8, cp); m.pitch = this.climb = this.heave = 0; this.aimPitch = null; this.sag = 0; this.trick = null; this.hold = m.y; this.wet = f.wet; this.over = 0;
        this.tell('down', sink);
      }
    } else {
      // Only a kiss: it skips on.
      this.heave = 1.5 + Math.min(3, sink * 0.45); m.pitch = Math.max(m.pitch, 0.03); this.climb = Math.max(0, this.climb); this.v -= 1; this.hold = Math.max(this.hold, m.y + 1.6);
      this.tell('skip', Math.min(1, sink / 7 + 0.15));
      if (!f.wet) m.bump = Math.max(m.bump, 0.25);
    }
  }

  /** On its way over something low: the height it goes to, and the speed it had. */
  private hop: { to: number; v: number } | null = null;
  /** Something not much higher than the plane, such as a bridge or a row of houses, is hopped over: being thrown back by it would only confuse. */
  private low(x: number, z: number) {
    const m = this.m, s = Math.sin(m.yaw), c = Math.cos(m.yaw);
    if (this.trick?.kind === 'loop' || Math.cos(m.pitch) < 0.5) return false;
    for (let y = m.y + 1; y < m.y + 13; y += 1) {
      if (this.touching(m.x, y, m.z)) return false; // no way up from here
      if (this.touching(x - s * 1.5, y, z - c * 1.5) || this.below(x, z, y + 0.8).y > y) continue;
      this.hop = { to: y + 0.8, v: this.v };
      m.bump = Math.max(m.bump, 0.5); this.tell('thump', 0.5);
      this.trick = null; this.aimPitch = null; this.turn *= 0.3; this.climb = 0; this.heave = 0; m.roll = wrap(m.roll) * 0.5;
      return true;
    }
    return false;
  }
  private vault(h: number) {
    const m = this.m, to = this.hop!, y = m.y + Math.max(7, (to.to - m.y) * 5 + 4) * h;
    this.v = 9; this.climb = 0; m.pitch += (0.42 - m.pitch) * ease(9, h);
    if (!this.touching(m.x, y, m.z)) m.y = y; else { this.hop = null; this.v = Math.max(26, to.v * 0.5); return; }
    if (y < to.to) return;
    this.hop = null; this.v = Math.max(30, to.v * 0.72); m.pitch = 0.1; this.hold = m.y + 1; this.free = [m.x, m.y, m.z];
  }

  /** Bottom of the bridge above it, if there is one. */
  private lid = Infinity;
  /** Bounces in a row, forgotten with time. Wedged between things it goes up and over. */
  private knocks = 0;

  /** Off a wall: away from it, slower, nose up, and for a moment nobody is in charge. */
  private bounce(n: [number, number], x: number, z: number) {
    const m = this.m, W = this.world, dx = -Math.sin(m.yaw), dz = -Math.cos(m.yaw);
    if (++this.knocks > 5) for (let y = m.y + 1; y < m.y + 90; y += 1) if (!this.touching(m.x, y, m.z) && this.below(m.x, m.z, y + 0.8).y <= y) { this.knocks = 0; m.y = y + 1; m.pitch = 0.1; m.roll = 0; this.v = 32; this.heave = 4; this.turn = this.climb = 0; this.trick = null; this.aimYaw = this.aimPitch = null; this.dazed = 0.6; this.hold = m.y + 8; this.free = [m.x, m.y, m.z]; return; }
    if (Math.cos(m.pitch) < 0) this.flip();
    const into = dx * n[0] + dz * n[1], hard = clamp(-into, 0, 1);
    if (into < 0.35) {
      // Mirror the way it flies, and at least leave at a shallow angle.
      let ox = dx - 1.55 * into * n[0], oz = dz - 1.55 * into * n[1];
      const l = Math.hypot(ox, oz) || 1, away = (ox * n[0] + oz * n[1]) / l;
      ox /= l; oz /= l;
      if (away < 0.35) { ox += n[0] * (0.35 - away); oz += n[1] * (0.35 - away); }
      m.yaw = Math.atan2(-ox, -oz);
    }
    m.bump = Math.max(m.bump, 0.25 + 0.75 * hard);
    if (!this.dazed || hard > 0.5) this.tell('wall', hard);
    this.v = Math.max(26, this.v * (1 - 0.42 * hard));
    this.turn = this.climb = 0; this.trick = null; this.aimYaw = this.aimPitch = null; this.dazed = 0.45;
    m.pitch = clamp(m.pitch, 0.06, 0.3); m.roll = wrap(m.roll) * 0.4; this.heave = Math.max(this.heave, 2.2); this.hold = m.y + 6;
    // Step out of the wall. If there is no free place beside it, go back to the last one, and up if that is taken too.
    for (const r of [0.6, 1.2, 2, 3.2, 5]) { const px = x + n[0] * r, pz = z + n[1] * r; if (!this.touching(px, m.y, pz) && this.below(px, pz, m.y + 0.8).y <= m.y) { [m.x, m.z] = W.clampToPlay(px, pz); this.free = [m.x, m.y, m.z]; return; } }
    if (!this.touching(...this.free) && !(this.stuck > 6)) { [m.x, m.y, m.z] = this.free; this.stuck++; return; }
    this.stuck = 0; m.y += 1.5;
  }
  private stuck = 0;

  /** On the water, or sliding over the ground on the floats' little wheels. */
  private taxi(h: number, q: Drive) {
    const m = this.m, W = this.world;
    this.t += h; this.over = 0; this.trick = null; this.sag = 0;
    const slew = (a: number, b: number) => a + clamp(b - a, -5 * h, 5 * h);
    this.hand = slew(this.hand, clamp(q.side, -1, 1)); this.lever2 = slew(this.lever2, clamp(q.up, -1, 1));
    const go = q.boost ? 1.22 : q.fwd > 0.05 ? q.fwd : 0, want = go ? (q.boost ? V.boost : 20 + (V.full - 20) * go) : 0;
    this.lever += clamp(want - this.lever, -42 * h, 34 * h);
    const f = this.below(m.x, m.z, m.y + 0.9), a = Math.abs(this.v), wet = (this.wet = f.wet);
    // Water holds the floats back until they climb onto their own bow wave; grass always does.
    const hump = Math.exp(-(((a - 8) / 4) ** 2)) * 1.7, drag = wet ? (go ? 0.6 + Math.min(a, 6) * 0.1 : a < 12 ? 0.9 + a * 0.28 : 4.4) + hump : go ? 2.1 : 5, push = go ? 10 * go * (1 - a / 80) : 0;
    let v = this.v + push * h;
    if (q.fwd < -0.05) v = v > 0.3 ? Math.max(0, v - (wet ? 6 : 8) * h) : Math.max(-2.6, v - 2.2 * h); else if (q.up < -0.3 && v > 0.3) v = Math.max(0, v - 4 * h);
    v -= Math.sign(v) * Math.min(Math.abs(v), (Math.abs(v) < 0.4 && !go ? 1.5 : drag) * h);
    this.v = v;
    // Water rudders at a walk, the air rudder at speed. With the engine running it also comes round on the spot.
    if (q.look && this.aimYaw !== null && !this.hand) { const e = wrap(this.aimYaw - m.yaw); this.aimYaw = Math.abs(e) > 2.6 ? m.yaw + Math.sign(e) * 2.6 : this.aimYaw; }
    const most = a < 6 ? 0.42 + 0.06 * a : Math.max(0.34, 0.78 - (a - 6) * 0.03), hard = this.aimYaw !== null && (go || a > 2) ? clamp(2.4 * wrap(this.aimYaw - m.yaw), -1, 1) : this.hand;
    this.turn += (hard * most * (v < -0.3 ? -1 : 1) - this.turn) * ease(3.5, h);
    m.yaw += this.turn * h;
    this.climb = 0;

    const s = Math.sin(m.yaw), c = Math.cos(m.yaw), nx = m.x - s * v * h, nz = m.z - c * v * h, dir = Math.sign(v) || 1, fx = nx - s * 3.4 * dir, fz = nz - c * 3.4 * dir;
    const g = W.surface(fx, fz), shut = (!g.water && g.y > m.y + 0.75) || W.slab(fx, fz, m.y + 0.9, m.y + 2.6), push2 = this.shove(nx, nz);
    if (shut || !W.inPlay(nx, nz) || (push2 && Math.hypot(push2[0], push2[1]) > 2)) { m.bump = Math.max(m.bump, clamp(a / 16, 0, 1)); if (a > 5) this.tell('wall', clamp(a / 25, 0, 1)); this.v *= -0.22; if (!W.inPlay(nx, nz)) m.edge = 1; } else {
      m.x = nx + (push2?.[0] ?? 0); m.z = nz + (push2?.[1] ?? 0);
      if (push2 && a > 2) { this.v *= 1 - 1.4 * h; m.bump = Math.max(m.bump, clamp(a / 40, 0, 0.5)); }
    }
    const u = this.below(m.x, m.z, m.y + 0.9), A = u.wet ? 0.03 + 0.05 * Math.min(1, m.wind / 9) * W.open(m.x, m.z) : 0, y = u.y + A * (Math.sin(this.t * 1.5 + m.x * 0.12) + 0.5 * Math.sin(this.t * 2.3 + m.z * 0.2));
    if (m.y - y > 0.9) { m.grounded = false; this.heave = 0; this.hold = m.y; this.v = Math.max(this.v, 10); return; } // over the edge of something
    m.y += (y - m.y) * ease(u.wet ? 9 : 16, h);
    m.cls = W.surface(m.x, m.z).cls;
    this.free = [m.x, m.y, m.z];
    const plane = clamp(a / 22, 0, 1), rise = hump * 0.055 + plane * 0.02 - (q.fwd < -0.05 && a > 6 ? 0.04 : 0);
    m.pitch += (rise + (u.wet ? A * 0.35 * Math.sin(this.t * 1.7 + 0.9) : 0) - m.pitch) * ease(4, h);
    m.roll += (-this.turn * Math.min(1, a / 10) * 0.17 + (u.wet ? A * 0.5 * Math.sin(this.t * 1.25 + m.z * 0.1) : 0) - m.roll) * ease(4, h);
    this.nose += (0 - this.nose) * ease(5, h); this.slip += (0 - this.slip) * ease(5, h); this.load += (0 - this.load) * ease(5, h);
    this.sticks(h, q);
    // Off it goes: by itself with the throttle forward, a little earlier when the stick is back.
    const up = q.up > 0.3 || (this.aimPitch !== null && this.aimPitch > 0.06);
    if (go && (this.v > V.lift + 1.5 || (up && this.v > V.lift - 1.5))) {
      m.grounded = false; m.y += 0.05; m.pitch = 0.03; this.climb = 0.1; this.heave = 0.8; this.hold = m.y + 15; this.away = 2; this.over = 0.1; if (!up) this.aimPitch = null; this.lever2 = 0;
      this.tell('lift');
    }
  }

  /** How far walls push the floats at a place, or null. */
  private shove(x: number, z: number): [number, number] | null {
    const m = this.m, s = Math.sin(m.yaw), c = Math.cos(m.yaw);
    let ax = 0, az = 0;
    for (const f of [1.9, 0, -2.2]) { const px = x - s * f + ax, pz = z - c * f + az, q = this.world.collision.resolve(px, pz, m.y + 0.1, m.y + 2.6, 1.35, 0.25); if (q.hx || q.hz) { ax += q.x - px; az += q.z - pz; } }
    return ax || az ? [ax, az] : null;
  }

  /** Rudders, and the hands and feet that move them. The nose sits above the path when slow or pulling. */
  private sticks(h: number, q: Drive) {
    const m = this.m, S = this.stick, k = ease(11, h), T = this.trick, air = !m.grounded, most = Flight.turnAt(this.v);
    const ask = this.aimYaw !== null ? clamp(wrap(this.aimYaw - m.yaw) * 2.2, -1, 1) : q.side;
    S.roll += ((T && T.kind !== 'loop' ? T.side * (T.held && T.t > 0.35 ? 0.15 : 1) : clamp(-ask, -1, 1) * 0.8) - S.roll) * k;
    S.pull += (clamp(air ? (T?.kind === 'loop' ? 0.9 : this.climb * 0.9 + (Math.abs(this.turn) / most) * 0.45) : q.up * 0.7, -1, 1) - S.pull) * k;
    S.yaw += ((T?.kind === 'edge' && T.held ? -T.side * 0.8 : clamp(ask, -1, 1) * 0.7) - S.yaw) * k;
    if (!air) return;
    const slow = clamp((44 - this.v) / 20, 0, 1);
    this.nose += (0.015 + slow * 0.15 + this.load * 0.085 + this.sag * 0.12 + (this.flareNow ? 0.03 : 0) - this.nose) * ease(5, h);
    this.slip += (this.turn * 0.035 - this.slip) * ease(4, h);
  }
  private get flareNow() { return this.over < 5 && this.lever < V.cruise - 4; }
}
