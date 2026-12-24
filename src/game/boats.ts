import type { World } from '../world/world';
import { ramp, swell, type Bumps } from './race/bumps';
import type { Drive, Vehicle } from './vehicles';

/** How a boat answers. Turning in rad/s: `turn` flat out, `spot` standing still with the throttle open. `k` how quickly a turn begins and ends.
 *  `grip` how fast sideways speed is lost (1/s). `lean` and `rise` in rad: into a turn, and of the bow before it planes. `hump` the speed in m/s
 *  where it climbs onto its own wave. `whip` what a full load gives on the way out of a turn, in m/s. `chop` how much small waves throw it about. */
interface Feel { turn: number; spot: number; k: number; grip: number; lean: number; rise: number; hump: number; whip: number; chop: number }
const FEEL: Record<string, Feel> = {
  boat: { turn: 0.52, spot: 0.62, k: 3.4, grip: 2.7, lean: 0.27, rise: 0.17, hump: 7, whip: 7, chop: 2.1 },
  jetski: { turn: 0.92, spot: 1.25, k: 5.2, grip: 3.4, lean: 0.52, rise: 0.13, hump: 7, whip: 7, chop: 1.35 },
  swan: { turn: 0.62, spot: 0.4, k: 1.7, grip: 1.9, lean: 0.05, rise: 0, hump: 99, whip: 0, chop: 0.35 },
};
/** Angle in rad that has to be turned at speed before the hull holds anything, and for a full load. */
const LOAD = [0.4, 1.35];
const G = 11, ease = (rate: number, h: number) => 1 - Math.exp(-rate * h), clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** How boats drive and float. Shores, docks and walls are elsewhere: this turns keys into speed, heading, height and tilt, and keeps count of
 *  the one trick there is. Hold a turn at speed and the hull loads up; straighten and it shoots out of it. Sawing at the wheel gives nothing. */
export class Hull {
  /** Seconds the water has been moving, for the waves. */
  t = Math.random() * 10;
  /** What the hull holds, 0 to 1, and what is left of the last whip, 1 to 0. */
  load = 0; whip = 0;
  /** Turning now, in rad/s to the left. Sliding sideways, in m/s to the right. */
  w = 0; slide = 0;
  /** Speed of the engine for the ear, about 0 to 1.3: it races when the propeller is in the air. */
  rev = 0;
  /** Out of the water for so many seconds, and how hard it last came down, until somebody asks. */
  air = 0; slap = 0;
  /** Ramps and waves of the course it is on. */
  over: Bumps | null = null;
  readonly feel: Feel;
  private tilt = 0; private angle = 0; private pull = 0; private gain = 0; private inside = false;

  constructor(private v: Vehicle, private W: World) { this.feel = FEEL[v.def.id] ?? FEEL.boat; }

  /** Back to rest, after being put somewhere. */
  still() { this.tilt = this.w = this.slide = this.load = this.whip = this.angle = this.pull = this.air = this.slap = this.gain = 0; }
  kick(k: number) { this.v.push(4 * k); }

  /** Throttle, rudder and grip: sets vx, vz and yaw. */
  drive(h: number, q: Drive) {
    const V = this.v, d = V.def, F = this.feel, v = V.speed, a = Math.abs(v), wet = V.grounded, slew = q.brake && a > 6;
    V.steer += (q.side * 0.55 - V.steer) * ease(8, h);
    const most = F.turn * (1.3 - 0.3 * Math.min(1, a / d.fast)) * (slew ? 1.4 : 1), hold = Math.max(Math.min(1, a / 5), (F.spot / most) * Math.abs(q.fwd) * (a < 5 ? 1 : 0));
    const want = (V.steer / 0.55) * most * hold * (v < -0.3 ? -1 : 1);
    this.w += (want - this.w) * ease(wet ? F.k : 0.5, h);
    V.yaw += this.w * h;
    const s = Math.sin(V.yaw), c = Math.cos(V.yaw);
    let f = -V.vx * s - V.vz * c, lat = V.vx * c - V.vz * s;
    if (wet) { f = this.engine(h, q, f, slew); lat *= Math.exp(-F.grip * (slew ? 0.42 : q.fwd > 0 ? 1 : 1.6) * h); }
    f += this.spring(h, q, a, slew);
    this.slide = lat;
    V.vx = -s * f + c * lat; V.vz = -c * f - s * lat;
    if (wet && q.jump && d.jump) { V.vy = d.jump * (0.8 + 0.4 * Math.min(1, a / d.fast)); V.grounded = false; }
  }

  private engine(h: number, q: Drive, v: number, slew: boolean) {
    const d = this.v.def, F = this.feel, max = q.boost ? d.fast : d.top, v0 = v;
    if (q.brake) v -= Math.sign(v) * Math.min(Math.abs(v), d.brake * (slew ? 0.8 : 1) * h);
    // Heavy until it is over its own wave, then it runs free.
    else if (q.fwd > 0) v += v < max * q.fwd ? d.accel * Math.min(1, 0.35 + q.fwd) * (v < 0 ? 2 : clamp(((max - v) / max) * 2.2, 0.12, 1) * (1 - 0.3 * Math.exp(-(((v - F.hump * 0.75) / 2.2) ** 2)))) * h : -Math.min(v - max * q.fwd, 2.6 * h);
    else if (q.fwd < 0) v = v > 0.4 ? Math.max(0, v - d.brake * h) : Math.max(-d.back, v - d.accel * 0.6 * h);
    else v -= Math.sign(v) * Math.min(Math.abs(v), (0.6 + Math.abs(v) * 0.16) * h);
    this.gain += ((v - v0) / h - this.gain) * ease(6, h);
    return v;
  }

  /** The load of a turn, and what comes back from it. Gives the speed gained in this step. */
  private spring(h: number, q: Drive, a: number, slew: boolean) {
    const F = this.feel, d = this.v.def;
    if (!F.whip) return 0;
    const side = Math.sign(this.w), hard = Math.abs(q.side) > 0.55 && Math.sign(q.side) === side && a > d.top * 0.55 && !slew && q.fwd > 0;
    if (hard) this.angle += Math.abs(this.w) * h;
    else if (q.side * side < 0.3 && this.angle > 0) {
      const l = clamp((this.angle - LOAD[0]) / (LOAD[1] - LOAD[0]), 0, 1);
      if (l > 0.12 && q.fwd > 0 && !slew) { this.pull = this.whip = l; }
      this.angle = 0;
    } else this.angle = Math.max(0, this.angle - 0.9 * h);
    this.load = clamp((this.angle - LOAD[0]) / (LOAD[1] - LOAD[0]), 0, 1);
    this.whip = Math.max(0, this.whip - h / 1.6);
    if (this.pull <= 0) return 0;
    const p = Math.min(this.pull, h / 0.3);
    this.pull -= p;
    return p * F.whip;
  }

  /** Height, pitch and roll on the water. */
  float(h: number) {
    const V = this.v, d = V.def, F = this.feel, a = Math.abs(V.speed), level = this.W.surface(V.x, V.z).y, [bob, p, r] = this.waves(level), plane = clamp((a - F.hump) / 5, 0, 1), y0 = V.y;
    this.t += h;
    let at = bob + plane * 0.05 + Math.max(0, V.pitch) * 1.1, up0 = 0;
    const O = this.over, [rise, on] = O ? ramp(O, V.x, V.z) : [0, null];
    if (O?.swell) { const w = swell(O, V.x, V.z, this.t); at += w; if (w > 0) up0 = clamp((swell(O, V.x - Math.sin(V.yaw) * 1.4, V.z - Math.cos(V.yaw) * 1.4, this.t) - w) / 1.4, -0.4, 0.4); }
    // Up a ramp from its low end. From any other side it is a wall that gives way.
    if (!on) this.inside = false; else if (!this.inside && level + rise - V.y > 0.75) { this.inside = true; V.slow(0.35); this.slap = 1; }
    const deck = !!on && !this.inside && level + rise > at - 0.2;
    if (deck) { at = Math.max(at, level + rise + 0.12); up0 = 1.3 * (on!.h / on!.l) * Math.cos(V.yaw - on!.yaw); }
    V.vy -= G * h;
    if (V.grounded && deck) { V.y += (at - V.y) * ease(60, h); V.vy = clamp((V.y - y0) / h, -3, 9); }
    else if (V.grounded) {
      // It follows the water until the water drops away faster than it can fall.
      const y = V.y + (at - V.y) * ease(18, h), up = (y - y0) / h;
      if (a > 9 && up < V.vy - 0.01) { V.grounded = false; V.y += V.vy * h; } else { V.y = y; V.vy = clamp(up, -3, 5); }
    } else {
      V.y += V.vy * h;
      if (V.y <= at) { this.slap = Math.max(this.slap, clamp(-V.vy / 5, 0, 1)); V.y = Math.max(V.y, at - 0.12); V.vy = 0; V.grounded = true; this.air = 0; } else this.air += h;
    }
    const thrust = V.throttle, bow = F.rise * Math.exp(-(((a - F.hump * 0.85) / 3.2) ** 2)) * (0.35 + 0.65 * thrust) + plane * 0.05 + clamp(this.gain * 0.012, -0.08, 0.05) + this.whip * 0.05;
    V.pitch += (p + bow + up0 + (V.grounded ? 0 : clamp(V.vy * 0.045, -0.12, 0.16)) - V.pitch) * ease(V.grounded ? 6 : 3, h);
    this.tilt += (r - (this.w / F.turn) * Math.min(1, a / 9) * F.lean * (1 + 0.25 * this.load) - this.tilt) * ease(5.5, h);
    V.roll = this.tilt;
    this.rev += (0.25 * thrust + 0.75 * Math.min(1.1, a / d.fast) + (V.grounded ? 0 : 0.3 * thrust) - this.load * 0.12 + this.whip * 0.12 - this.rev) * ease(V.grounded ? 7 : 14, h);
  }

  /** Height, pitch and roll of the water at the hull: a long swell, and small waves that only a fast hull feels. */
  private waves(level: number): [number, number, number] {
    const V = this.v, sea = this.W.open(V.x, V.z) * Math.min(1, V.wind / 9), A = 0.02 + 0.16 * sea, t = this.t, s = 9 / V.def.base, c = (0.02 + 0.11 * sea) * this.feel.chop;
    const chop = Math.sin(V.x * 0.61 + V.z * 0.23 + t * 1.9) + 0.7 * Math.sin(V.z * 0.74 - V.x * 0.31 + t * 2.3);
    return [level + A * (Math.sin(t * 1.5 + V.x * 0.12) + 0.5 * Math.sin(t * 2.3 + V.z * 0.2)) + c * chop, A * 0.32 * Math.sin(t * 1.7 + 0.9) * Math.min(1.3, s / 3), A * 0.4 * Math.sin(t * 1.25 + V.z * 0.1) * Math.min(1.3, s / 3) + c * 0.35 * Math.sin(V.x * 0.8 - t * 2.1)];
  }
}
