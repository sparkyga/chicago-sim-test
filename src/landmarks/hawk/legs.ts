import type { World } from '../../world/world';
import { CLEAR, on, type Block, type Car } from './block';
import { kept } from './places';

/** Somebody who runs after a ball: where they are, how fast, and what the body is busy with. The player and the made-up players of the tests move with the same code.
 *  Running is free; everything else is a short move that has begun and will be finished: it knows where it goes, and at `t` = 0 comes the moment that counts. */
export type Doing = 'run' | 'vault' | 'catch' | 'stretch' | 'leap' | 'dive' | 'scoop' | 'fish' | 'up';
const { hypot, min, max, exp, abs, sign, atan2, sin, cos } = Math;

/** Metres a second, and how quickly one gets there, brakes, and turns round. */
export const PACE = { top: 6.2, start: 6.5, stop: 11, turn: 12 };
const RADIUS = 0.34, HEIGHT = 1.75, STEP = 0.55;
/** Where the glove is at the moment that counts: metres ahead of the feet and to the right, and how high; and how long the move goes on afterwards. */
export const HAND: Record<'catch' | 'stretch' | 'leap' | 'dive' | 'scoop', { ahead: number; side: number; up: number; after: number }> = {
  catch: { ahead: 0.24, side: -0.05, up: 1.84, after: 0.3 }, stretch: { ahead: 0.95, side: -0.12, up: 1.42, after: 0.42 }, leap: { ahead: 0.06, side: -0.08, up: 2.42, after: 0.5 },
  dive: { ahead: 1.0, side: -0.1, up: 0.44, after: 0.34 }, scoop: { ahead: 0.46, side: -0.02, up: 0.14, after: 0.34 },
};
/** Seconds: over a car, on the belly for a ball under one, back on the feet after a dive. */
export const VAULT = 0.64, FISH = 1, GETUP = 1;
export const wrap = (a: number) => atan2(sin(a), cos(a));

export class Legs {
  vx = 0; vz = 0; y = 0;
  doing: Doing = 'run';
  /** Seconds from the moment that counts in what they do; for running since it began. */
  t = 0;
  /** The car they jump over or lie beside, and the height that has to be cleared. */
  car: Car | null = null;
  /** How far they have run, for whoever counts. */
  far = 0;
  // A move goes from here to there: places and speeds at both ends, and when it began and ends.
  private a = [0, 0, 0, 0]; private b = [0, 0, 0, 0]; private from = 0; private till = 0; private to = 0;

  constructor(private world: World, private block: Block, public x: number, public z: number, public yaw: number) { this.y = this.ground(x, z, 1e3); }
  private ground(x: number, z: number, y = this.y + STEP) { const s = this.world.surface(x, z).y; return max(s, min(s + 1.6, this.world.floor(x, z, min(y, s + 1.6)).y)); }
  get speed() { return hypot(this.vx, this.vz); }
  /** May they start something new? */
  get free() { return this.doing === 'run'; }
  /** Where they will be in `s` seconds if nothing changes. */
  soon(s: number): [number, number] { return this.doing === 'run' ? [this.x + this.vx * s, this.z + this.vz * s] : [this.x, this.z]; }

  /** One step. `wx`, `wz` is where they want to go, at most 1 long; `look` what they turn to when they stand. */
  step(dt: number, wx: number, wz: number, look?: { x: number; z: number } | null) {
    this.t += dt;
    if (this.doing === 'run') this.run(dt, wx, wz, look ?? null); else this.go(dt);
  }

  private run(dt: number, wx: number, wz: number, look: { x: number; z: number } | null) {
    const l = hypot(wx, wz), k = l > 1 ? 1 / l : 1, tx = wx * k * PACE.top, tz = wz * k * PACE.top, v = this.speed, along = v > 0.5 ? (this.vx * tx + this.vz * tz) / (v * (hypot(tx, tz) || 1)) : 1;
    const rate = l < 0.1 ? PACE.stop : along < 0.3 ? PACE.turn : PACE.start, q = 1 - exp(-rate * dt);
    this.vx += (tx - this.vx) * q; this.vz += (tz - this.vz) * q;
    if (l < 0.1 && this.speed < 0.15) this.vx = this.vz = 0;
    // Short pieces, so that nobody runs through a lamp post in a slow browser.
    const n = max(1, Math.ceil((this.speed * dt) / 0.15));
    for (let i = 0; i < n; i++) {
      if (l > 0.35 && (this.speed > 2 || this.push > 0.18) && this.over(this.push > 0.18 ? wx / l : this.vx / this.speed, this.push > 0.18 ? wz / l : this.vz / this.speed)) return;
      const x0 = this.x, z0 = this.z, [kx, kz] = kept(this.block.place, x0 + (this.vx * dt) / n, z0 + (this.vz * dt) / n), p = this.world.collision.resolve(kx, kz, this.y, this.y + HEIGHT, RADIUS, STEP);
      if (p.hx || p.hz) { const h = hypot(p.hx, p.hz), nx = p.hx / h, nz = p.hz / h, d = this.vx * nx + this.vz * nz; if (d < 0) { this.vx -= d * nx; this.vz -= d * nz; } if (l > 0.35) { this.round(wx / l, wz / l, dt / n); if (this.still > 0.3 || this.beside > 0) this.steps(nx, nz); } }
      if (hypot(p.x - x0, p.z - z0) > 0.5) break; // pushed out on the far side of something: stay
      [this.x, this.z] = kept(this.block.place, p.x, p.z);
      this.far += hypot(this.x - x0, this.z - z0);
      const y = this.ground(this.x, this.z); this.y += (y - this.y) * (1 - exp((-22 * dt) / n));
    }
    // Pressed against something without getting anywhere: a car is climbed over then, whatever the speed.
    this.push = l > 0.5 && this.speed < 1.2 ? this.push + dt : 0; this.beside = max(0, this.beside - dt);
    if (l > 0.5 && hypot(this.x - this.mark[0], this.z - this.mark[1]) < 0.4) this.still += dt; else { this.still = 0; this.mark = [this.x, this.z]; }
    if (this.flip > 0) { this.flip = hypot(this.x - this.back[0], this.z - this.back[1]) > 1.6 ? 0 : max(0, this.flip - dt); if (!this.flip) this.still = 0; } else if (this.still > 0.5) { this.flip = 1.2; this.back = [this.x, this.z]; }
    const s = this.speed, to = s > 0.7 ? atan2(-this.vx, -this.vz) : look ? atan2(this.x - look.x, this.z - look.z) : this.yaw;
    this.yaw = wrap(this.yaw + wrap(to - this.yaw) * (1 - exp((s > 0.7 ? -12 : -7) * dt)));
  }

  private push = 0;
  /** Seconds since they got anywhere though they want to, from where, and on which side they tried it. */
  private still = 0; private mark = [0, 0]; private side = 1;
  /** Seconds they keep trying the other side, and where that began. */
  private flip = 0; private back = [0, 0];
  /** Nobody comes to a stop at a tree, a lamp post, the end of a fence or a bumper: they slip round the nearer side of it, and where that leads nowhere, round the other. */
  private round(dx: number, dz: number, dt: number) {
    const other = this.flip > 0, side = (near: number) => (other ? -this.side : (this.side = near));
    for (const p of this.block.near(this.x, this.z)) {
      const nx = this.x - p.x, nz = this.z - p.z, d = hypot(nx, nz) || 1;
      if (d > p.r + RADIUS + 0.06 || nx * dx + nz * dz > -0.2 * d) continue;
      const s = side(sign((-nz * dx + nx * dz) / d + 1e-3)), k = 26 * dt;
      if (other) { this.vx = (-nz / d) * s * 3; this.vz = (nx / d) * s * 3; return; } // a few steps along it
      this.vx += (-nz / d) * s * k; this.vz += (nx / d) * s * k;
    }
    // The front or the back of a car: along it to the side where they are, or where they want to go.
    for (const c of this.block.cars) {
      const ex = this.x - c.x, ez = this.z - c.z, u = ex * c.hx + ez * c.hz, v = ez * c.hx - ex * c.hz, du = dx * c.hx + dz * c.hz, dv = dz * c.hx - dx * c.hz;
      if (abs(u) < c.l - 0.1 || abs(u) > c.l + RADIUS + 0.12 || abs(v) > c.w + RADIUS || du * u > 0 || abs(dv) > 0.8) continue;
      const s = side(abs(dv) > 0.2 ? sign(dv) : sign(v) || 1) * 30 * dt;
      this.vx -= c.hz * s; this.vz += c.hx * s;
    }
  }

  /** Seconds they go on along something, once they have begun to. */
  private beside = 0;
  /** Front steps, or anything else that is lower than they are and no car: along it, to the side of the street. `nx`, `nz` points away from it. */
  private steps(nx: number, nz: number) {
    const K = this.world.collision, x = this.x - nx * 0.5, z = this.z - nz * 0.5, a = this.block.place.start?.[2] ?? this.yaw;
    if (![0, 0.2, -0.2].some((k) => K.blocked(x - nz * k, z + nx * k, this.y + 0.6, this.y + 0.8)) || K.blocked(x, z, this.y + 1.75, this.y + 1.95) || this.block.cars.some((c) => on(c, x, z, 0.4))) return;
    const s = (sign(sin(a) * nz - cos(a) * nx) || 1) * 3; // the street is where one looks at the beginning
    this.vx = -nz * s; this.vz = nx * s; this.beside = 0.5;
  }

  /** A car in the way of somebody who runs is jumped over, where it is low. */
  private over(dx: number, dz: number): boolean {
    const v = this.speed;
    for (const c of this.block.cars) {
      if (!on(c, this.x + dx * 0.55, this.z + dz * 0.55, RADIUS * 0.6)) continue;
      const ex = this.x - c.x, ez = this.z - c.z, u0 = ex * c.hx + ez * c.hz, v0 = ez * c.hx - ex * c.hz, du = dx * c.hx + dz * c.hz, dv = dz * c.hx - dx * c.hz;
      if (abs(v0) < c.w * 0.9 || dv * v0 > 0 || abs(dv) < 0.45) continue; // from the front or the back one runs round it
      const out = c.w + RADIUS + 0.1, u1 = u0 + (du / abs(dv)) * out, low = [c.l - 0.62, ...(c.tail ? [0.4 - c.l] : [])].sort((p, q) => abs(p - u1) - abs(q - u1));
      for (const u of low) {
        if (abs(u - u0) > 2.6) continue;
        const e = u + max(-0.5, min(0.5, du)), w = -sign(v0) * out, X = c.x + e * c.hx - w * c.hz, Z = c.z + e * c.hz + w * c.hx;
        if (!this.open(X, Z)) continue;
        const s = max(3.6, min(PACE.top, v)), l = hypot(X - this.x, Z - this.z);
        this.car = c; this.push = 0;
        this.begin('vault', 0, VAULT * max(0.9, min(1.25, l / 2.9)), 0, X, Z, ((X - this.x) / l) * s, ((Z - this.z) / l) * s);
        return true;
      }
    }
    return false;
  }
  /** Can one stand there? */
  open(x: number, z: number) {
    const [kx, kz] = kept(this.block.place, x, z);
    if (hypot(kx - x, kz - z) > 0.05) return false;
    const y = this.world.surface(x, z).y, p = this.world.collision.resolve(x, z, y, y + HEIGHT, RADIUS, STEP);
    return !p.hx && !p.hz;
  }

  private begin(what: Doing, t: number, till: number, to: number, x: number, z: number, vx: number, vz: number) {
    this.doing = what; this.t = this.from = t; this.till = till; this.to = to;
    this.a = [this.x, this.z, this.vx, this.vz]; this.b = [x, z, vx, vz];
  }
  /** Go for a ball that is at x, z in `left` seconds. `ok` is false when it stays out of reach: then they go as far as they can. */
  reach(what: 'catch' | 'stretch' | 'leap' | 'dive' | 'scoop', x: number, z: number, left: number, face: number | null, most = 9) {
    const H = HAND[what], dx = x - this.x, dz = z - this.z, d = hypot(dx, dz), yaw = face ?? (d > 0.25 ? atan2(-dx, -dz) : this.yaw), fx = -sin(yaw), fz = -cos(yaw);
    let X = x - fx * H.ahead + fz * H.side, Z = z - fz * H.ahead - fx * H.side;
    const go = hypot(X - this.x, Z - this.z);
    if (go > most) { X = this.x + ((X - this.x) * most) / go; Z = this.z + ((Z - this.z) * most) / go; }
    [X, Z] = this.block.upTo(this.x, this.z, ...kept(this.block.place, X, Z)); // the arms go over a hedge, the feet stay on this side
    const y = this.y, p = this.world.collision.resolve(X, Z, y, y + HEIGHT, RADIUS * 0.8, STEP);
    // Whoever runs keeps some of the way; whoever lies on the ground does not.
    const keep = what === 'catch' ? 0.8 : what === 'scoop' ? 0.35 : what === 'dive' ? 0.4 : what === 'leap' ? 0.3 : 0.1, vx = (p.x - this.x) / max(0.12, left), vz = (p.z - this.z) / max(0.12, left), cap = min(1, PACE.top / (hypot(vx, vz) || 1));
    this.turn = yaw; this.car = null;
    this.begin(what, -left, H.after, 0, p.x, p.z, vx * cap * keep, vz * cap * keep);
  }
  private turn = 0;
  /** Down on the belly beside a car, an arm under it. */
  fish(c: Car, x: number, z: number) {
    const ex = this.x - c.x, ez = this.z - c.z, s = sign(ez * c.hx - ex * c.hz) || 1, u = max(-c.l + 0.3, min(c.l - 0.3, (x - c.x) * c.hx + (z - c.z) * c.hz)), w = s * (c.w + 0.5), X = c.x + u * c.hx - w * c.hz, Z = c.z + u * c.hz + w * c.hx;
    this.car = c; this.turn = atan2(-(s * c.hz), s * c.hx); // square to the car
    this.begin('fish', 0, FISH + 0.4, 0.22, X, Z, 0, 0);
  }

  private go(dt: number) {
    const { a, b, from, to } = this, end = this.doing === 'vault' ? this.till : to, T = max(0.05, end - from), u = min(1, (this.t - from) / T);
    const x0 = this.x, z0 = this.z;
    if (u < 1) {
      const h = u * u * (3 - 2 * u), p = u * (1 - u) * (1 - u) * T, q = -u * u * (1 - u) * T;
      this.x = a[0] + (b[0] - a[0]) * h + a[2] * p + b[2] * q; this.z = a[1] + (b[1] - a[1]) * h + a[3] * p + b[3] * q;
    } else {
      // The moment is over: slide, or run out.
      const s = exp((this.doing === 'dive' ? -7 : this.doing === 'catch' || this.doing === 'vault' ? -2.5 : -9) * max(0, this.t - end)) * dt, X = (this.t - dt < end ? b[0] : this.x) + b[2] * s, Z = (this.t - dt < end ? b[1] : this.z) + b[3] * s;
      const p = this.world.collision.resolve(X, Z, this.y, this.y + HEIGHT, RADIUS * 0.8, STEP); [this.x, this.z] = kept(this.block.place, p.x, p.z);
    }
    if (dt > 0) { this.vx = (this.x - x0) / dt; this.vz = (this.z - z0) / dt; const s = this.speed; if (s > PACE.top * 1.5) { this.vx *= (PACE.top * 1.5) / s; this.vz *= (PACE.top * 1.5) / s; } }
    this.far += hypot(this.x - x0, this.z - z0);
    const yaw = this.doing === 'vault' ? atan2(-(b[0] - a[0]), -(b[1] - a[1])) : this.doing === 'up' ? this.yaw : this.turn;
    this.yaw = wrap(this.yaw + wrap(yaw - this.yaw) * (1 - exp(-16 * dt)));
    if (this.doing !== 'vault') { const y = this.ground(this.x, this.z); this.y += (y - this.y) * (1 - exp(-22 * dt)); } else this.y += (this.world.surface(b[0], b[1]).y - this.y) * (1 - exp(-6 * dt));
    if (this.t < this.till) return;
    if (this.doing === 'dive') { this.begin('up', 0, GETUP, 0, this.x, this.z, 0, 0); this.vx = this.vz = 0; return; }
    if (this.doing === 'vault') { this.vx = b[2]; this.vz = b[3]; }
    this.doing = 'run'; this.t = 0; this.car = null;
  }
  /** A step straight ahead that is over already, as far as there is room. */
  along(d: number) { const p = this.world.collision.resolve(...this.block.upTo(this.x, this.z, ...kept(this.block.place, this.x - sin(this.yaw) * d, this.z - cos(this.yaw) * d)), this.y, this.y + HEIGHT, RADIUS, STEP); this.x = p.x; this.z = p.z; }
  /** Stop whatever it is, at once: for a new ball or the end of a round. */
  stand() { this.doing = 'run'; this.t = 0; this.vx = this.vz = 0; this.car = null; }
}
/** The bottom of a car, where a ball fits under it. */
export const GAP = CLEAR;
