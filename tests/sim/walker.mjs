// Someone who is led along a path the way the game leads its player: for looking at and measuring src/anim/mover.ts without the game.
import { clip, ready } from '../../src/anim/clips';
import { Mover } from '../../src/anim/mover';
import { B, Body } from '../../src/anim/rig';

export { ready };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** `drive(t)` gives { f, r } the stick (forward, right: metres a second, in the frame of `look`), look (yaw of the view), jump, face (yaw to keep instead of turning to where it goes). */
export class Walker {
  constructor(drive, o = {}) {
    this.drive = drive; this.o = o; this.t = 0; this.m = new Mover(o.seed ?? 3); this.steps = [];
    this.x = this.z = 0; this.y = o.floor?.(0, 0) ?? 0; this.vx = this.vy = this.vz = 0; this.yaw = o.yaw ?? 0; this.ground = true; this.far = 0;
    if (o.instant) this.m.led = true;
    if (o.style) this.m.go.style = o.style;
    if (o.floor) this.m.go.floor = o.floor;
    this.m.onstep = (foot, force, x, z) => this.steps.push({ t: this.t, foot, force, x, z });
  }
  step(dt) {
    const d = this.drive(this.t, this) ?? {}, look = d.look ?? 0, f = d.f ?? 0, r = d.r ?? 0, S = Math.sin(look), C = Math.cos(look), wx = -S * f + C * r, wz = -C * f - S * r;
    // As in src/player/player.ts: quick to the speed that is wanted, slower in the air, gravity 20.
    const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n, surface = this.o.ramp ?? this.o.floor ?? (() => 0);
    for (let i = 0; i < n; i++) {
      const k = this.o.instant ? 1 : 1 - Math.exp(-(this.ground ? this.o.grip ?? 14 : 2.5) * h);
      this.vx += (wx - this.vx) * k; this.vz += (wz - this.vz) * k; this.vy -= 20 * h;
      if (this.ground && d.jump) { this.vy = d.jump === true ? 6.6 : d.jump; this.ground = false; }
      const x0 = this.x, z0 = this.z;
      this.x += this.vx * h; this.z += this.vz * h; this.y += this.vy * h; this.far += Math.hypot(this.x - x0, this.z - z0);
      const y = surface(this.x, this.z);
      if (this.y <= y) { this.y = y; this.vy = Math.max(0, this.vy); this.ground = true; } else if (this.ground && this.vy <= 0 && this.y - y < 0.4) this.y = y; else this.ground = false;
    }
    const sp = Math.hypot(this.vx, this.vz), aim = d.face ?? (sp > 0.4 ? Math.atan2(-this.vx, -this.vz) : this.yaw);
    this.yaw += wrap(aim - this.yaw) * (1 - Math.exp(-12 * dt));
    const g = this.m.go;
    Object.assign(g, { x: this.x, y: this.y, z: this.z, yaw: this.yaw, vx: this.vx, vy: this.vy, vz: this.vz, ground: this.ground, look: d.gaze ?? null, hands: d.hands ?? [0, 0] });
    if (d.adopt && !this.took?.has(d.adopt)) { (this.took ??= new Set()).add(d.adopt); this.m.adopt(typeof d.adopt === 'function' ? d.adopt() : d.adopt); }
    if (d.trip && !this.tripped) { this.tripped = true; this.m.trip(d.trip); }
    if (d.play && !this.played?.has(d.play)) { (this.played ??= new Set()).add(d.play); this.m.play(...d.play); }
    const t0 = performance.now(); this.m.update(dt); this.cost = (this.cost ?? 0) + performance.now() - t0;
    this.t += dt;
    return this.m;
  }
  /** Any place in the frame of the body, in the world. */
  world(x, y, z) { const S = Math.sin(this.yaw), C = Math.cos(this.yaw); return [this.x - S * x + C * z, this.y + y, this.z - C * x - S * z]; }
  joint(name) { const i = B[name] * 3, p = this.m.body.p; return this.world(p[i], p[i + 1], p[i + 2]); }
}

const pose = (name, t) => () => { const b = new Body(); clip(name).sample(t, b); return b.solve(); }, deep = pose('squats', 0.75), kick = pose('kick', 0.7);
const G = (a, b, v) => (t) => (t >= a && t < b ? v : 0);
/** Things to look at. Each is a way to drive, and what else the walker needs. */
export const PATHS = {
  jog: [(t) => ({ f: G(0.6, 2.6, 3.6)(t) }), {}],
  walk: [(t) => ({ f: G(0.6, 3.6, 1.35)(t) }), {}],
  sprint: [(t) => ({ f: G(0.5, 2.5, 9)(t) }), {}],
  slow: [(t) => ({ f: G(0.5, 4.5, 0.55)(t) }), {}],
  about: [(t) => ({ f: t < 1.5 ? 3.6 : -3.6 }), {}],
  corner: [(t) => ({ f: t < 1.5 ? 3.6 : 0, r: t < 1.5 ? 0 : 3.6 }), {}],
  // Round in a circle: 1.4 m, 2.6 m and 8 m from its middle.
  ring: [(t) => ({ f: G(0.4, 4, 1.3)(t), look: t * 0.95 }), {}],
  circle: [(t) => ({ f: G(0.4, 4, 3.6)(t), look: -t * 1.4 }), {}],
  sweep: [(t) => ({ f: G(0.4, 4, 9)(t), look: t * 1.1 }), {}],
  jump: [(t) => ({ jump: t > 0.6 && t < 0.7 }), {}],
  leap: [(t) => ({ f: 3.6, jump: t > 1.2 && t < 1.3 }), {}],
  // Three of a kind, no two alike.
  jumps: [(t) => ({ jump: (t > 0.6 && t < 0.7) || (t > 2 && t < 2.1) || (t > 3.4 && t < 3.5) }), { length: 4.8 }],
  leaps: [(t) => ({ f: 3.6, jump: (t > 1 && t < 1.1) || (t > 2.2 && t < 2.3) || (t > 3.4 && t < 3.5) }), { length: 4.6 }],
  // With the key held: off again in the picture in which one lands, on the spot and on the way.
  hops: [(t) => ({ jump: t > 0.6 }), { length: 3 }],
  skips: [(t) => ({ f: 3.6, jump: t > 0.6 }), { length: 3 }],
  trip: [(t) => ({ f: 1.4, trip: t > 1.5 ? 0.9 : 0 }), {}], slip: [(t) => ({ f: 1.1, trip: t > 1.5 ? -0.7 : 0 }), {}],
  sprintleap: [(t) => ({ f: 9, jump: t > 1.2 && t < 1.3 }), {}],
  turn: [(t) => ({ face: t < 0.5 ? 0 : Math.min(3.14, (t - 0.5) * 2.4) }), {}],
  snap: [(t) => ({ face: t < 0.5 ? 0 : 1.57 }), {}],
  strafe: [(t) => ({ r: G(0.5, 2.5, 3.6)(t), face: 0 }), {}],
  back: [(t) => ({ f: G(0.5, 2.5, -3.6)(t), face: 0 }), {}],
  faster: [(t) => ({ f: Math.min(9.5, t * 1.6) }), { instant: true }],
  stairs: [(t) => ({ f: G(0.4, 4, 1.4)(t) }), { floor: (x, z) => Math.max(0, Math.min(12, Math.floor((-z - 0.9) / 0.3) + 1)) * 0.17, ramp: (x, z) => Math.max(0, Math.min(12, (-z - 0.75) / 0.3)) * 0.17 }],
  downstairs: [(t) => ({ f: G(0.4, 4, 1.4)(t) }), { floor: (x, z) => -Math.max(0, Math.min(12, Math.floor((-z - 0.9) / 0.3) + 1)) * 0.17, ramp: (x, z) => -Math.max(0, Math.min(12, (-z - 0.75) / 0.3)) * 0.17 }],
  // As in the game: the slope runs from floor to floor, so a step lies up to one riser above it.
  gamestairs: [(t) => ({ f: G(0.4, 4, 1.4)(t) }), { floor: (x, z) => Math.max(0, Math.min(12, Math.floor((-z - 0.9) / 0.3) + 1)) * 0.17, ramp: (x, z) => Math.max(0, Math.min(12, (-z - 0.9) / 0.3)) * 0.17 }],
  gamedown: [(t) => ({ f: G(0.4, 4, 1.4)(t) }), { floor: (x, z) => -Math.max(0, Math.min(12, Math.floor((-z - 0.9) / 0.3))) * 0.17, ramp: (x, z) => -Math.max(0, Math.min(12, (-z - 0.9) / 0.3)) * 0.17 }],
  // At the pace at which people take stairs, and somebody who is late.
  climb: [(t) => ({ f: G(0.4, 5, 0.75)(t) }), { length: 5, floor: (x, z) => Math.max(0, Math.min(12, Math.floor((-z - 0.9) / 0.3) + 1)) * 0.17, ramp: (x, z) => Math.max(0, Math.min(12, (-z - 0.75) / 0.3)) * 0.17 }],
  descend: [(t) => ({ f: G(0.4, 5, 0.75)(t) }), { length: 5, floor: (x, z) => -Math.max(0, Math.min(12, Math.floor((-z - 0.9) / 0.3) + 1)) * 0.17, ramp: (x, z) => -Math.max(0, Math.min(12, (-z - 0.75) / 0.3)) * 0.17 }],
  curb: [(t) => ({ f: G(0.4, 4, 1.4)(t) }), { floor: (x, z) => (-z > 1.5 && -z < 3.2 ? 0.15 : 0) }],
  jogstairs: [(t) => ({ f: G(0.4, 2, 3.6)(t) }), { floor: (x, z) => Math.max(0, Math.min(20, Math.floor((-z - 0.9) / 0.3) + 1)) * 0.17, ramp: (x, z) => Math.max(0, Math.min(20, (-z - 0.9) / 0.3)) * 0.17 }],
  // Across a slope, as on a lawn beside a path, and over ground that is nowhere level.
  across: [(t) => ({ f: G(0.4, 3.2, 1.4)(t) }), { floor: (x, z) => x * 0.2 }],
  bumpy: [(t) => ({ f: G(0.4, 3.2, 1.4)(t) }), { floor: (x, z) => 0.05 * Math.sin(3.1 * x + 1) + 0.045 * Math.sin(2.3 * z) + 0.03 * Math.sin(4.1 * (x + z)) }],
  downhill: [(t) => ({ f: G(0.4, 4, 1.6)(t) }), { floor: (x, z) => z * 0.22 }],
  uphill: [(t) => ({ f: G(0.4, 4, 2.0)(t) }), { floor: (x, z) => -z * 0.25 }],
  // Out of a pose the Mover does not know, into walking and into standing.
  taken: [(t) => ({ f: t < 0.3 ? 0 : 1.35, adopt: t >= 0.3 ? deep : null }), {}],
  takenstand: [(t) => ({ adopt: t >= 0.3 ? kick : null }), {}],
  busy: [(t) => ({ f: t < 0.4 ? 0 : t < 1.6 ? 1.35 : 3.6, hands: [1, 0] }), {}],
  gazing: [(t) => ({ f: t < 1.2 ? 0 : 1.35, gaze: t < 0.3 ? null : t < 1.7 ? { yaw: 1.3, pitch: 0.35 } : { yaw: -0.9, pitch: -0.4 } }), {}],
  drop: [(t) => ({ f: 1 }), { floor: (x, z) => (-z > 1 ? -7 : 0) }],
  // Straight down from 7 m, and there one stands.
  plunge: [(t) => ({ f: t < 1.05 ? 1 : 0 }), { floor: (x, z) => (-z > 1 ? -7 : 0), length: 4 }],
  // One foot over the edge of something higher.
  ledge: [(t) => ({}), { floor: (x, z) => (x > 0.06 ? 0.5 : 0), ramp: () => 0 }],
  fall: [(t) => ({ f: 1 }), { floor: (x, z) => (-z > 1 ? -22 : 0) }],
};
