import * as THREE from 'three';
import type { Billy } from '../landmarks/hunt/billy';
import { C } from '../world/classes';
import type { World } from '../world/world';
import { ANKLE, type Pose } from './avatar';
import { Hull } from './boats';
import { Flight, V } from './flight';
import { animate, EYE, pilot } from './seaplane';
import { plane } from './ride/cockpit';
import * as M from './models';
import type { Model } from './models';
import { Feel } from './ride/feel';
import { arrival, touches } from './ride/flair';
import { RIDERS, type Going } from './riders';
import { free } from './sites';

export type Kind = 'ground' | 'water' | 'hover' | 'air' | 'pack' | 'plane';

export interface Def {
  id: string;
  name: string;
  kind: Kind;
  /** XP needed. 0 is available from the start. */
  xp: number;
  /** Only from the treasure hunt. */
  hunt?: boolean;
  blurb: string;
  make: () => Model;
  /** Top speed in m/s, with Shift held, and in reverse. */
  top: number; fast: number; back: number;
  accel: number; brake: number;
  /** Distance between axles, tightest steering angle, sideways grip in m/s². */
  base: number; lock: number; grip: number;
  /** Collision circles along the body, their radius and the height. */
  off: number[]; r: number; h: number;
  step: number;
  jump?: number;
  /** Where the rider sits. Null when the body hides them. */
  seat: Pose | null;
  /** They sit under a roof: whoever wants to look at them has to ask them out. */
  closed?: boolean;
  /** Where one gets out, if not beside the seat: metres ahead, and 1 for the right side. */
  door?: [number, 1 | -1];
  eye: [number, number, number];
  /** Third-person camera distance and focus height. */
  cam: [number, number];
  horn: string;
  sound: 'none' | 'engine' | 'motor' | 'jet' | 'rotor' | 'hover' | 'hum' | 'water' | 'prop';
  /** Headlight position in the vehicle frame. */
  lamp?: [number, number];
  /** How much soft ground slows it (1 = not at all). */
  soft: number;
}

/** Highest the jetpack and aircraft may climb, in metres above the lake.
 *  Buildings inside the map reach 189 m and the backdrop 250 m. */
export const CEILING = 320;
const G = 20;

const sit = (hip: number[], lean: number, hands: number[], feet: number[], z = 0, spread = 0.1): Pose => ({
  hip: [hip[0], hip[1], z], lean, hands: [[hands[0], hands[1], z + hands[2]], [hands[0], hands[1], z - hands[2]]], feet: [[feet[0], feet[1] + ANKLE, z + spread], [feet[0], feet[1] + ANKLE, z - spread]], toe: [0, 0],
});

export const VEHICLES: Def[] = [
  { id: 'bike', name: 'Bike', kind: 'ground', xp: 0, blurb: 'Space hops. Shift pedals harder.', make: M.bike, top: 8, fast: 12.5, back: 2, accel: 4.5, brake: 9, base: 1.05, lock: 0.75, grip: 7.5, off: [0.45, -0.45], r: 0.32, h: 1.8, step: 0.45, jump: 5.2, seat: sit([-0.25, 1.05], 0.42, [0.29, 1.11, 0.3], [0, 0.3], 0, 0.14), eye: [0.02, 1.68, 0], cam: [4.2, 1.35], horn: 'bell', sound: 'none', lamp: [0.6, 0.8], soft: 0.72 },
  { id: 'jetpack', name: 'Jetpack', kind: 'pack', xp: 0, blurb: 'Space up, C down. Climbs to about 1,000 ft.', make: M.jetpack, top: 17, fast: 34, back: 17, accel: 1.5, brake: 0, base: 1, lock: 0, grip: 0, off: [0], r: 0.4, h: 1.85, step: 0.55, seat: null, eye: [0.1, 1.66, 0], cam: [4.6, 1.4], horn: 'beep', sound: 'jet', soft: 1 },
  { id: 'boat', name: 'Motorboat', kind: 'water', xp: 0, blurb: 'Launches from the nearest open water.', make: M.boat, top: 13, fast: 21, back: 4, accel: 5, brake: 5, base: 3.4, lock: 0.7, grip: 1.5, off: [1.7, 0, -1.8], r: 1.05, h: 1.9, step: 0.2, seat: sit([0.08, 0.68], 0.05, [0.66, 0.98, 0.14], [0.62, 0.14], 0.42), eye: [0.14, 1.36, 0.42], cam: [9, 1.8], horn: 'boat-horn', sound: 'engine', lamp: [2.9, 1.1], soft: 1 },
  { id: 'scooter', name: 'E-scooter', kind: 'ground', xp: 150, blurb: 'Quick off the line. Hates grass.', make: M.scooter, top: 9.5, fast: 12, back: 1.5, accel: 6, brake: 10, base: 0.9, lock: 0.7, grip: 8, off: [0.35, -0.35], r: 0.3, h: 1.9, step: 0.3, jump: 3.6, seat: { hip: [-0.1, 1.1, 0], lean: 0.1, hands: [[0.32, 1.07, 0.22], [0.32, 1.07, -0.22]], feet: [[0.1, 0.2 + ANKLE, 0.03], [-0.24, 0.2 + ANKLE, -0.03]], toe: [0, 0] }, eye: [0, 1.84, 0], cam: [4.2, 1.45], horn: 'beep', sound: 'motor', lamp: [0.45, 0.94], soft: 0.45 },
  { id: 'swan', name: 'Swan boat', kind: 'water', xp: 350, blurb: 'Slow and pedal-powered. Fits in the park lagoons.', make: M.swan, top: 3.6, fast: 5.2, back: 1.6, accel: 1.6, brake: 2, base: 2.2, lock: 0.8, grip: 1.8, off: [0.8, -0.7], r: 0.95, h: 1.7, step: 0.2, seat: sit([-0.36, 0.78], -0.05, [-0.05, 0.82, 0.14], [0.42, 0.5], -0.27), eye: [-0.3, 1.46, -0.27], cam: [6.5, 1.5], horn: 'honk', sound: 'water', soft: 1 },
  { id: 'moped', name: 'Moped', kind: 'ground', xp: 600, blurb: 'Steady city speed for longer rides.', make: M.moped, top: 14, fast: 17, back: 2, accel: 5.5, brake: 11, base: 1.2, lock: 0.7, grip: 9, off: [0.5, -0.5], r: 0.36, h: 1.8, step: 0.35, seat: sit([-0.3, 0.97], 0.16, [0.24, 1.12, 0.3], [0.12, 0.31], 0, 0.12), eye: [-0.16, 1.62, 0], cam: [4.8, 1.35], horn: 'beep', sound: 'motor', lamp: [0.55, 1.1], soft: 0.65 },
  { id: 'cab', name: 'Checker cab', kind: 'ground', xp: 1000, blurb: 'A 1960s cab. Off duty.', make: M.cab, top: 20, fast: 27, back: 6, accel: 6, brake: 13, base: 3.1, lock: 0.6, grip: 8.5, off: [1.55, 0, -1.55], r: 0.98, h: 1.6, step: 0.4, seat: sit([-0.135, 0.685], -0.12, [0.36, 0.95, 0.17], [0.6, 0.33], -0.38), closed: true, eye: [0.02, 1.36, -0.38], cam: [8, 1.7], horn: 'horn', sound: 'engine', lamp: [2.6, 0.7], soft: 0.7 },
  { id: 'jetski', name: 'Jet ski', kind: 'water', xp: 1500, blurb: 'Fast, and it jumps the waves.', make: M.jetski, top: 20, fast: 28, back: 3, accel: 9, brake: 7, base: 2.2, lock: 0.85, grip: 2.4, off: [0.7, -0.7], r: 0.6, h: 1.6, step: 0.2, jump: 4, seat: sit([-0.38, 0.86], 0.36, [0.38, 1.06, 0.33], [-0.02, 0.32], 0, 0.3), eye: [-0.12, 1.54, 0], cam: [6.4, 1.4], horn: 'beep', sound: 'engine', lamp: [1.4, 0.6], soft: 1 },
  { id: 'hotdog', name: 'Hot dog car', kind: 'ground', xp: 2200, blurb: 'Dragged through the garden. No ketchup.', make: M.hotdog, top: 21, fast: 29, back: 6, accel: 6.5, brake: 12, base: 3, lock: 0.6, grip: 8, off: [2.2, 0.8, -0.8, -2.2], r: 0.95, h: 2.1, step: 0.4, seat: sit([-0.22, 1.435], 0, [0.23, 1.7, 0.12], [0.3, 1.09]), eye: [-0.07, 2.1, 0], cam: [9, 2], horn: 'jingle', sound: 'engine', lamp: [2.4, 1], soft: 0.75 },
  { id: 'bus', name: 'City bus', kind: 'ground', xp: 3000, blurb: 'The 151, on whatever route you like.', make: M.bus, top: 17, fast: 22, back: 4, accel: 3.4, brake: 8, base: 6.4, lock: 0.75, grip: 6, off: [4.8, 2.4, 0, -2.4, -4.8], r: 1.27, h: 3.1, step: 0.4, seat: sit([4.99, 1.32], 0, [5.44, 1.66, 0.2], [5.4, 0.81], -0.62), closed: true, door: [4.67, 1], eye: [5.15, 1.99, -0.62], cam: [15, 2.6], horn: 'bus-horn', sound: 'engine', lamp: [6.2, 0.8], soft: 0.6 },
  { id: 'hover', name: 'Hovercraft', kind: 'hover', xp: 4000, blurb: 'Street, beach and lake without stopping. Slides in turns.', make: M.hover, top: 22, fast: 31, back: 5, accel: 6, brake: 5, base: 2.6, lock: 0.8, grip: 1.2, off: [1.3, 0, -1.3], r: 1.2, h: 2.4, step: 0.75, seat: sit([0.06, 1.12], 0, [0.4, 1.2, 0.16], [0.62, 0.7], -0.42), eye: [0.14, 1.8, -0.42], cam: [8.5, 1.9], horn: 'horn', sound: 'hover', lamp: [2.1, 0.85], soft: 1 },
  { id: 'plane', name: 'Seaplane', kind: 'plane', xp: 4800, blurb: 'Takes off from open water, and lands on it. Loops if you ask nicely.', make: plane, top: V.cruise, fast: V.boost, back: 2.6, accel: 8.6, brake: 6, base: 4.4, lock: 0, grip: 0, off: [2, 0, -2.2], r: 1.5, h: 3.2, step: 0.6, seat: sit([-1.55, 1.93], 0, [-1.2, 2.1, 0.1], [-0.8, 1.65], 0, 0.14), eye: EYE, cam: [12, 2.6], horn: '', sound: 'prop', lamp: [2.4, 1.6], soft: 1 },
  { id: 'heli', name: 'Helicopter', kind: 'air', xp: 5500, blurb: 'Space up, C down. Same ceiling as the jetpack.', make: M.heli, top: 32, fast: 50, back: 14, accel: 0.8, brake: 0, base: 1, lock: 0, grip: 0, off: [0.6, -1.6], r: 1.25, h: 3.2, step: 0.6, seat: sit([0.48, 1.27], 0, [0.86, 1.33, 0.05], [1.05, 0.81]), closed: true, eye: [0.62, 1.95, 0], cam: [13, 2.4], horn: 'horn', sound: 'rotor', lamp: [1.4, 0.8], soft: 1 },
  { id: 'lcar', name: 'Flying L car', kind: 'air', xp: 8000, blurb: 'Anywhere express. No tracks, no transfers.', make: M.lcar, top: 40, fast: 62, back: 18, accel: 0.7, brake: 0, base: 1, lock: 0, grip: 0, off: [5.6, 2.8, 0, -2.8, -5.6], r: 1.45, h: 3.6, step: 0.6, seat: sit([6.33, 1.625], 0, [6.77, 1.89, 0.25], [6.72, 1.08], 0.72), closed: true, door: [6.3, 1], eye: [6.47, 2.3, 0.72], cam: [22, 3], horn: 'train-horn', sound: 'hum', lamp: [7.4, 1.3], soft: 1 },
  { id: 'goat', name: 'Goat', kind: 'ground', xp: 0, hunt: true, blurb: 'Climbs what it likes. Goes where it was not let in.', make: M.goat, top: 11, fast: 17, back: 2, accel: 9, brake: 14, base: 0.9, lock: 0.9, grip: 12, off: [0.4, -0.35], r: 0.36, h: 2, step: 1.7, jump: 11.5, seat: { hip: [-0.02, 1.2, 0], lean: 0.16, hands: [[0.44, 1.34, 0.1], [0.44, 1.34, -0.1]], feet: [[0.12, 0.5, 0.31], [0.12, 0.5, -0.31]], toe: [0.1, 0.1] }, eye: [0.15, 1.9, 0], cam: [4.8, 1.6], horn: 'bleat', sound: 'none', soft: 1 },
];
export const byId = (id: string) => VEHICLES.find((v) => v.id === id)!;

const SOFT = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.SAND, C.ROCK, C.BALLAST, C.DIRT, C.PITCH, C.INFIELD]);

/** Boats run on a fixed step, so that the time for a course does not depend on the frame rate. */
export const STEP = 1 / 120;

export interface Drive { fwd: number; side: number; up: number; boost: boolean; jump: boolean; brake: boolean; /** Camera heading, which aircraft follow. */ yaw: number; /** For the seaplane: how far the mouse has just turned the view (left, up), if it steers, and the key for tricks. */ look?: [number, number] | null; trick?: boolean }
const COMES = { size: 1, lift: 0 };
export const IDLE: Drive = { fwd: 0, side: 0, up: 0, boost: false, jump: false, brake: false, yaw: 0 };

const UP = new THREE.Vector3(0, 1, 0), AHEAD = new THREE.Vector3(1, 0, 0), TURN = new THREE.Quaternion(), LEAN = new THREE.Quaternion();

/** One vehicle in the world. Position is the ground point under its middle. */
export class Vehicle {
  readonly model: Model;
  /** What somebody who rides it notices. See ride/. */
  readonly feel = new Feel();
  x = 0; y = 0; z = 0;
  /** Heading: 0 faces north, like the player. */
  yaw = 0; pitch = 0; roll = 0;
  vx = 0; vy = 0; vz = 0;
  /** Speed along the heading. */
  speed = 0;
  steer = 0;
  grounded = false;
  /** What is under the middle. */
  cls = 0;
  /** Set when a land vehicle has gone into the water. */
  sunk = false;
  /** Hardest hit since last asked, 0..1. */
  bump = 0;
  /** At the height limit. */
  capped = false;
  throttle = 0;
  /** Seconds since it was spawned. Until it stands it grows and comes down, or up out of the water; `aloft` it has been called up in the air. `landed` is true once, when it stands. */
  age = 0; aloft = false; landed = false;
  leaving = false;
  private t = Math.random() * 10;
  private roll0 = 0;
  private dry: [number, number, number] | null = null;
  private crank = 0;
  private legs = 0;
  private slope = 0;
  /** How the seaplane flies. */
  readonly flight: Flight | null;

  /** How a boat drives and floats. */
  readonly hull: Hull | null;
  /** Held in its place, with the engine running: the grid of a race. */
  hold = false;
  /** Somebody else drives: a race after the finish, a bot, a film. */
  auto: Drive | null = null;
  /** Full throttle is flat out, without holding Shift: a race. */
  flat = false;
  /** Time that has not made a whole step yet, and how far the hull is shown ahead of its last step for it. */
  private rest = 0;
  private ahead: [number, number, number] = [0, 0, 0];

  constructor(readonly def: Def, private world: World) {
    this.flight = def.kind === 'plane' ? new Flight(this, world, CEILING) : null;
    this.model = def.make();
    this.model.root.rotation.order = 'YZX';
    if (this.model.craft) this.model.craft.ground = (x, z, most) => world.footing(x, z, most);
    this.hull = def.kind === 'water' ? new Hull(this, world) : null;
  }

  /** It floats now. */
  get wet() { return this.def.kind === 'water' || !!this.flight?.wet; }
  get kmh() { return Math.hypot(this.vx, this.vz) * 3.6; }
  forward(d: number, side = 0): [number, number] { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return [this.x - s * d + c * side, this.z - c * d - s * side]; }
  /** Last dry spot, for getting a rider back to shore. */
  get shore() { return this.dry; }

  place(x: number, y: number, z: number, yaw: number) {
    this.x = x; this.y = y; this.z = z; this.yaw = yaw;
    this.vx = this.vy = this.vz = this.speed = this.steer = this.pitch = this.roll = 0;
    this.sunk = false;
    this.dry = null;
    this.grounded = !!this.flight;
    this.flight?.reset();
    this.rest = 0; this.ahead = [0, 0, 0];
    this.hull?.still();
    this.pose();
    this.feel.reset(); this.model.craft?.reset(this.feel);
  }
  /** Start the count of steps here, so that the green light of a race falls on one. */
  sync() { this.rest = 0; this.flight?.sync(); }
  /** A shove forward, in m/s. */
  push(dv: number) { if (this.flight) { this.flight.push(dv); return; } this.vx -= Math.sin(this.yaw) * dv; this.vz -= Math.cos(this.yaw) * dv; this.speed += dv; }
  /** A burst from the engine: 1 for a clean start. */
  kick(k: number) { if (this.hull) this.hull.kick(k); else if (this.flight) this.push(5 * k); else this.push(4 * k); }
  /** Lose speed by running into something soft. */
  slow(k: number) { if (this.flight) { this.flight.v *= k; return; } this.vx *= k; this.vz *= k; this.speed *= k; }

  /** Could this vehicle stand here without touching anything? */
  fits(x: number, z: number, yaw: number, y0?: number): number | null {
    const W = this.world, d = this.def, s = Math.sin(yaw), c = Math.cos(yaw);
    if (!W.within(x, z, 70)) return null;
    const water = d.kind === 'water' || d.kind === 'plane', here = W.surface(x, z), y = y0 ?? (water ? here.y : W.floor(x, z, here.y + 0.7).y);
    for (const o of d.off.includes(0) ? d.off : [0, ...d.off]) {
      const px = x - s * o, pz = z - c * o;
      if (water) { if (!this.afloat(px, pz)) return null; } else {
        const f = W.floor(px, pz, y + d.step);
        if (f.kind === 'water' && d.kind !== 'hover' || Math.abs(f.y - y) > Math.max(0.5, d.step * 0.8) && !(f.kind === 'water')) return null;
        if (W.ceiling(px, pz, y + 0.5) < y + d.h + 0.1) return null;
      }
      const p = W.collision.resolve(px, pz, y - (water ? 0.5 : 0), y + d.h, d.r, water ? 0 : 0.35);
      if (p.hx || p.hz) return null;
    }
    return y;
  }

  /** Deep, open water with headroom all round the circle. */
  private afloat(x: number, z: number) {
    const W = this.world, r = this.def.r * 0.8;
    for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
      const s = W.surface(x + a, z + b);
      if (!s.water || W.depth(x + a, z + b, s.cls) < 0.45 || W.slab(x + a, z + b, s.y - 1.5, s.y + this.def.h)) return false;
    }
    return true;
  }

  update(dt: number, q: Drive) {
    if (!(dt > 0)) return; // two frames can share one timestamp
    if (this.auto) q = this.auto;
    this.t += dt;
    if (this.age < 0.6 && !this.aloft && touches(this.def, this.wet, this.age, this.age + dt)) this.landed = true;
    this.age += dt;
    this.capped = false;
    if (this.flight) { this.flight.update(dt, this.hold ? IDLE : q, this.hold); this.throttle = Math.max(0, Math.min(1, (this.flight.lever - 20) / 48)); this.pose(dt); this.felt(dt, q); return; }
    const { x, z, yaw } = this;
    if (this.def.kind === 'water') this.sail(dt, q); else {
      // By its own speed: a push out of a wall also shows in vx and vz, and would multiply the steps without end.
      const pace = this.def.kind === 'ground' ? Math.abs(this.speed) : Math.hypot(this.vx, this.vz), n = Math.min(24, Math.max(1, Math.ceil(dt / (1 / 60)), Math.ceil((pace * dt) / 0.35)));
      for (let i = 0; i < n; i++) this.step(dt / n, this.hold ? { ...IDLE, brake: true, yaw: this.yaw } : q);
    }
    if (this.hold) { this.x = x; this.z = z; this.yaw = yaw; this.vx = this.vz = this.speed = 0; this.ahead = [0, 0, 0]; }
    this.throttle += (Math.min(1, Math.abs(q.fwd) + Math.abs(q.up) + (this.def.kind === 'air' ? Math.abs(q.side) : 0)) * (q.boost ? 1 : 0.7) - this.throttle) * (1 - Math.exp(-6 * dt));
    this.pose(dt); this.felt(dt, q);
  }
  /** What whoever rides it feels, and what moves on it. */
  private felt(dt: number, q: Drive) {
    const F = this.feel; F.update(dt, this, q);
    if (this.landed && F.down > 0) { F.down = 0; F.hit = 2.6; } // out of nothing onto its springs
    this.model.craft?.move(F, dt, this, q);
  }

  /** Boats: whole steps only. What is left of the frame is made up for by showing the hull a little ahead. */
  private sail(dt: number, q: Drive) {
    const A = this.ahead;
    this.x -= A[0]; this.z -= A[1]; this.yaw -= A[2];
    let turn = 0;
    for (this.rest += dt; this.rest > STEP - 1e-7; this.rest -= STEP) { const a = this.yaw; this.hull!.drive(STEP, this.hold ? IDLE : q); this.glide(STEP); this.hull!.float(STEP); turn = (this.yaw - a) / STEP; }
    A[0] = this.vx * this.rest; A[1] = this.vz * this.rest; A[2] = turn * this.rest;
    this.x += A[0]; this.z += A[1]; this.yaw += A[2];
  }

  /** Move a boat past the shore, docks and walls. */
  private glide(h: number) {
    const W = this.world, d = this.def, s = Math.sin(this.yaw), c = Math.cos(this.yaw), ox = this.x, oz = this.z;
    const ok = (x: number, z: number) => d.off.every((o) => this.afloat(x - s * o, z - c * o)), nx = ox + this.vx * h, nz = oz + this.vz * h;
    if (ok(nx, nz)) { this.x = nx; this.z = nz; } else {
      this.hit(Math.hypot(this.vx, this.vz), 0.6);
      if (ok(nx, oz)) { this.x = nx; this.vz *= -0.2; } else if (ok(ox, nz)) { this.z = nz; this.vx *= -0.2; } else {
        this.vx *= -0.3; this.vz *= -0.3;
        // Wedged against the shore: ease out toward deeper water.
        let best = -1, bx = 0, bz = 0;
        for (let i = 0; i < 12; i++) { const a = i * 0.5236, x = ox + Math.cos(a) * 1.2, z = oz + Math.sin(a) * 1.2; let g = 0; for (const o of d.off) if (this.afloat(x - s * o, z - c * o)) g++; if (g > best) { best = g; bx = Math.cos(a); bz = Math.sin(a); } }
        if (best > 0) { this.x += bx * 0.9 * h; this.z += bz * 0.9 * h; }
      }
    }
    this.walls(h, this.y - 0.4, 0.1);
    this.cls = W.surface(this.x, this.z).cls;
    this.speed = -this.vx * Math.sin(this.yaw) - this.vz * Math.cos(this.yaw);
  }

  private step(h: number, q: Drive) {
    const k = this.def.kind;
    if (k === 'ground') this.stepGround(h, q); else if (k === 'air' || k === 'pack') this.stepAir(h, q); else this.stepSlide(h, q);
  }

  /** Forward speed after throttle, brakes and slope. */
  private drive(h: number, q: Drive, scale: number) {
    const d = this.def, max = (q.boost ? d.fast : d.top) * scale;
    let v = this.speed;
    if (q.brake) v -= Math.sign(v) * Math.min(Math.abs(v), d.brake * h);
    else if (q.fwd > 0) v += v < max ? d.accel * (v < 0 ? 2 : Math.max(0.12, Math.min(1, ((max - v) / max) * 2.2))) * h : -Math.min(v - max, 3 * h);
    else if (q.fwd < 0) v = v > 0.4 ? Math.max(0, v - d.brake * h) : Math.max(-d.back * scale, v - d.accel * 0.6 * h);
    else v -= Math.sign(v) * Math.min(Math.abs(v), (0.7 + Math.abs(v) * 0.12) * h);
    return v;
  }

  private stepGround(h: number, q: Drive) {
    const W = this.world, d = this.def, half = d.base / 2;
    const scale = SOFT.has(this.cls) ? d.soft : 1;
    if (this.grounded) this.speed = this.drive(h, q, scale) - Math.sin(this.slope) * 4.5 * h * (d.sound === 'none' ? 1 : 0.4);
    const lock = Math.min(d.lock, Math.atan((d.grip * d.base) / Math.max(1, this.speed * this.speed)));
    this.steer += (q.side * lock - this.steer) * (1 - Math.exp(-9 * h));
    if (this.grounded) this.yaw += (this.speed / d.base) * Math.tan(this.steer) * h;
    const ox = this.x, oz = this.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw), dir = Math.sign(this.speed) || 1;
    let nx = ox - s * this.speed * h, nz = oz - c * this.speed * h;
    // Ground that rises more than a wheel can climb, or a bridge deck at body height.
    const lx = nx - s * (half + 0.15) * dir, lz = nz - c * (half + 0.15) * dir, a = W.surface(lx, lz);
    if ((!a.water && a.y > this.y + d.step) || W.slab(lx, lz, this.y + d.step, this.y + d.h)) { this.hit(this.speed, 1); this.speed *= -0.15; nx = ox; nz = oz; }
    this.x = nx; this.z = nz;
    this.walls(h, this.y, d.step * 0.9);
    this.vx = (this.x - ox) / h; this.vz = (this.z - oz) / h;

    const up = this.y + d.step + 0.03, [fx, fz] = this.forward(half), [bx, bz] = this.forward(-half);
    const f = W.floor(fx, fz, up), b = W.floor(bx, bz, up), m = W.floor(this.x, this.z, up);
    this.cls = m.cls;
    let y = (f.y + b.y) / 2, pitch = Math.atan2(f.y - b.y, d.base);
    if (Math.abs(pitch) > 0.75) { y = Math.max(m.y, Math.min(f.y, b.y)); pitch = Math.max(-0.75, Math.min(0.75, pitch)); }
    y = Math.max(y, m.y - 0.12);
    this.vy -= G * h;
    if (this.grounded && q.jump && d.jump) { this.vy = d.jump; this.grounded = false; this.y += 0.02; }
    this.y += this.vy * h;
    if (this.vy > 0) { const e = W.ceiling(this.x, this.z, this.y + d.h * 0.5); if (this.y + d.h > e) { this.y = e - d.h; this.vy = 0; } }
    if (this.y <= y || (this.grounded && this.y - y < 0.4 && this.vy <= 0)) {
      if (!this.grounded && this.vy < -6) this.bump = Math.max(this.bump, Math.min(1, -this.vy / 24));
      const was = this.y;
      this.y = this.y <= y ? Math.min(y, this.grounded ? this.y + Math.max(2.2, Math.abs(this.speed) * 0.9) * h + Math.max(0, y - this.y - 0.25) : y) : y;
      this.vy = Math.max(0, Math.min(6, (this.y - was) / h)) * 0;
      this.grounded = true;
      this.slope += (pitch - this.slope) * (1 - Math.exp(-16 * h));
    } else { if (this.grounded) this.vy = Math.max(this.vy, Math.sin(this.slope) * this.speed); this.grounded = false; this.slope += (Math.max(-0.5, this.slope) * 0.6 - this.slope) * (1 - Math.exp(-2 * h)); }
    const w = W.surface(this.x, this.z);
    if (m.kind === 'water' && this.y < w.y - Math.min(0.35, W.depth(this.x, this.z, w.cls) - 0.05)) this.sunk = true;
    else if (this.grounded && !w.water && f.kind !== 'water' && b.kind !== 'water') this.dry = [this.x, this.z, this.yaw];
  }

  /** The hovercraft: momentum carries on through turns. */
  private stepSlide(h: number, q: Drive) {
    const W = this.world, d = this.def;
    const v = this.drive(h, q, 1), turn = Math.max(0.25 * Math.abs(q.fwd), Math.min(1, Math.abs(this.speed) / 5)) * (this.speed < -0.3 ? -1 : 1);
    const lock = Math.min(d.lock, Math.atan((d.grip * 4.5 * d.base) / Math.max(1, this.speed * this.speed)));
    this.steer += (q.side * lock - this.steer) * (1 - Math.exp(-4 * h));
    this.yaw += (Math.max(4, Math.abs(this.speed)) / d.base) * Math.tan(this.steer) * turn * 0.42 * h;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    let lat = this.vx * c - this.vz * s;
    lat *= Math.exp(-d.grip * h);
    this.vx = -s * v + c * lat; this.vz = -c * v - s * lat;
    const ox = this.x, oz = this.z, [lx, lz] = [ox + this.vx * h + Math.sign(this.vx) * 0.9, oz + this.vz * h + Math.sign(this.vz) * 0.9], g = W.surface(lx, lz);
    if ((!g.water && g.y > this.y + d.step) || W.slab(lx, lz, this.y + d.step, this.y + d.h)) { this.hit(Math.hypot(this.vx, this.vz), 0.8); this.vx *= -0.2; this.vz *= -0.2; } else { this.x += this.vx * h; this.z += this.vz * h; }
    this.walls(h, this.y, d.step);
    const surf = W.surface(this.x, this.z);
    this.cls = surf.cls;
    this.speed = -this.vx * s - this.vz * c;
    const [fx, fz] = this.forward(1.3), [bx, bz] = this.forward(-1.3), at = (x: number, z: number) => { const f = W.floor(x, z, this.y + d.step + 0.05), w = W.surface(x, z); return f.kind === 'water' ? Math.max(f.y, w.y) : f.y; };
    const a = at(fx, fz), b = at(bx, bz), m = at(this.x, this.z), y = Math.max(m, (a + b) / 2) + 0.12 + (surf.water ? Math.sin(this.t * 1.4) * 0.05 : 0);
    this.vy -= 14 * h;
    this.y += this.vy * h;
    if (this.y <= y || (this.grounded && this.y - y < 0.5)) { this.y += (y - this.y) * (1 - Math.exp(-9 * h)); this.vy = 0; this.grounded = true; } else this.grounded = false;
    this.pitch += (Math.max(-0.5, Math.min(0.5, Math.atan2(a - b, 2.6))) - this.pitch) * (1 - Math.exp(-7 * h));
    this.roll0 += (this.steer * -0.16 - this.roll0) * (1 - Math.exp(-4 * h));
    this.roll = this.roll0;
  }

  /** Wind speed in m/s, set by the garage. */
  wind = 3;

  private stepAir(h: number, q: Drive) {
    const W = this.world, d = this.def, pack = d.kind === 'pack', v = q.boost ? d.fast : d.top;
    let turn = (q.yaw - this.yaw) % (Math.PI * 2);
    if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
    if (!this.grounded || pack) this.yaw += turn * (1 - Math.exp(-(pack ? 12 : d.r > 1.4 ? 1.6 : 2.4) * h));
    const s = Math.sin(q.yaw), c = Math.cos(q.yaw), l = Math.max(1, Math.hypot(q.fwd, q.side)), f = q.fwd / l, r = -q.side / l, low = this.grounded ? 0 : 1;
    const k = 1 - Math.exp(-d.accel * h * (f || r ? 1 : 1.3));
    const ax = (-s * f + c * r) * v * low, az = (-c * f - s * r) * v * low;
    this.vx += (ax - this.vx) * k; this.vz += (az - this.vz) * k;
    if (this.grounded) { this.vx *= Math.exp(-6 * h); this.vz *= Math.exp(-6 * h); }
    // Thrust fades out near the ceiling, so it feels like thin air, not a wall.
    const room = Math.max(0, Math.min(1, (CEILING - this.y) / 30)), climb = (pack ? 11 : 10) * (q.boost ? 1.6 : 1);
    const want = q.up > 0 ? climb * room : q.up < 0 ? -climb * 1.15 : this.y > CEILING ? -2 : 0;
    this.capped = q.up > 0 && room < 0.25;
    this.vy += (want - this.vy) * (1 - Math.exp(-2.6 * h));
    const ox = this.x, oz = this.z, nx = ox + this.vx * h, nz = oz + this.vz * h, y0 = this.y + 0.35, y1 = this.y + d.h;
    let block = false;
    for (const o of d.off) { const px = nx - Math.sin(this.yaw) * o + Math.sign(this.vx) * d.r * 0.7, pz = nz - Math.cos(this.yaw) * o + Math.sign(this.vz) * d.r * 0.7, g = W.surface(px, pz); if ((!g.water && g.y > y0 + 0.5) || W.slab(px, pz, y0 + 0.2, y1)) block = true; }
    if (block) { this.hit(Math.hypot(this.vx, this.vz), 0.6); this.vx *= -0.2; this.vz *= -0.2; } else { this.x = nx; this.z = nz; }
    const bx = this.x, bz = this.z;
    this.walls(h, this.y, 0.4);
    if (Math.hypot(this.x - bx, this.z - bz) > 1e-4) { const wx = this.x - bx, wz = this.z - bz, w = Math.hypot(wx, wz), dot = (this.vx * wx + this.vz * wz) / w; if (dot < 0) { this.vx -= (dot * wx) / w; this.vz -= (dot * wz) / w; } }
    this.y += this.vy * h;
    let floor = -1e9, top = 1e9;
    for (const o of d.off) { const px = this.x - Math.sin(this.yaw) * o, pz = this.z - Math.cos(this.yaw) * o, g = W.floor(px, pz, this.y + 0.9), w = W.surface(px, pz); floor = Math.max(floor, g.kind === 'water' ? w.y + (pack ? 0 : 0.2) : g.y); if (this.vy > 0) top = Math.min(top, W.ceiling(px, pz, this.y + d.h * 0.6)); if (!o || d.off.length < 3) this.cls = g.cls; }
    if (this.y + d.h > top) { this.y = top - d.h; this.vy = Math.min(0, this.vy); }
    if (this.y <= floor + 0.01) { if (this.vy < -5) this.bump = Math.max(this.bump, Math.min(1, -this.vy / 20)); this.y = floor; this.vy = Math.max(0, this.vy); this.grounded = q.up <= 0; } else if (this.y > floor + 0.12) this.grounded = false;
    this.speed = -this.vx * Math.sin(this.yaw) - this.vz * Math.cos(this.yaw);
    const lat = this.vx * Math.cos(this.yaw) - this.vz * Math.sin(this.yaw), tilt = pack ? 0 : 0.28;
    this.pitch += (-tilt * Math.max(-1, Math.min(1, (this.speed + (f * v - this.speed) * 0.5) / d.fast)) * low - this.pitch) * (1 - Math.exp(-3 * h));
    this.roll += (tilt * 1.2 * Math.max(-1, Math.min(1, lat / d.top - turn * 0.5)) * low - this.roll) * (1 - Math.exp(-3 * h));
  }

  /** Push the body circles out of walls, turning the body when one end is hit. */
  private walls(h: number, y: number, step: number) {
    const W = this.world, d = this.def;
    let sx = 0, sz = 0, tq = 0;
    for (const o of d.off) {
      const [px, pz] = this.forward(o), p = W.collision.resolve(px, pz, y, y + d.h, d.r, step), dx = p.x - px, dz = p.z - pz;
      if (!p.hx && !p.hz) continue;
      // Far inside something all at once: rising ground has lifted the roof of the bus into a low canopy. Back to where it last fitted.
      if (Math.hypot(dx, dz) > d.r + 0.5 && Math.hypot(this.x - this.spot[0], this.z - this.spot[1]) < 3) { [this.x, this.z, this.yaw] = this.spot; this.hit(this.speed, 1); this.speed = this.vx = this.vz = 0; return; }
      this.x += dx; this.z += dz; sx += dx; sz += dz;
      if (o) tq += (-dx * Math.cos(this.yaw) + dz * Math.sin(this.yaw)) / o;
    }
    if (sx || sz) {
      const l = Math.hypot(sx, sz), n = (-Math.sin(this.yaw) * sx - Math.cos(this.yaw) * sz) / l, v = this.speed;
      if (d.kind === 'ground') { if (v * n < 0) { this.hit(v, Math.abs(n)); this.speed *= Math.abs(n) > 0.75 ? -0.12 : 1 - Math.abs(n) * 0.5; } } else { const dot = (this.vx * sx + this.vz * sz) / l; if (dot < 0) { this.hit(dot, 1); this.vx -= (1.15 * dot * sx) / l; this.vz -= (1.15 * dot * sz) / l; } }
      this.yaw += Math.max(-1.6 * h, Math.min(1.6 * h, tq * 0.6));
    }
    [this.x, this.z] = W.fence(this.x, this.z);
    this.spot = [this.x, this.z, this.yaw];
  }
  /** Where it stood when nothing was in the way: x, z and yaw. */
  private spot: [number, number, number] = [NaN, NaN, 0];
  /** Set to 1 by a craft that turns back at the edge of the map by itself, and counts down: then `game/edge.ts` does not turn it as well. */
  edge = 0;

  private hit(v: number, n: number) { this.bump = Math.max(this.bump, Math.min(1, (Math.abs(v) * n) / 14)); }

  /** Move the model to match. */
  pose(dt = 0) {
    const m = this.model, R = m.root, d = this.def;
    this.edge = Math.max(0, this.edge - dt);
    for (const f of m.flames) { const p = 0.18 + this.throttle * 0.95; f.visible = this.live && !this.grounded; f.scale.set(1, p * (0.85 + Math.random() * 0.3), 1); }
    for (const a of m.grips) a.rotation.z += ((this.live && !this.grounded ? 0 : -1.5) - a.rotation.z) * (dt ? 1 - Math.exp(-11 * dt) : 1);
    if (d.kind === 'pack') return; // worn: the avatar carries the model
    R.position.set(this.x, this.y, this.z);
    const lean = d.kind === 'ground' && d.r < 0.4 ? Math.atan((this.speed * this.speed * Math.tan(this.steer)) / (d.base * 9.8)) * 0.8 : d.kind === 'ground' ? -this.steer * Math.min(1, this.speed / 14) * 0.09 : 0;
    this.roll0 = d.kind === 'ground' ? this.roll0 + (-lean - this.roll0) * (1 - Math.exp(-10 * dt)) : this.roll0;
    if (d.kind === 'ground') { this.pitch = this.slope; this.roll = this.roll0; }
    R.rotation.set(this.roll, this.yaw + Math.PI / 2, this.pitch);
    // Out of nothing, and away again.
    if (this.leaving) R.scale.setScalar(Math.max(0.001, 1 - this.age / 0.25)); else if (this.age < 0.6) { arrival(d, this.wet, this.aloft, this.age, COMES); R.scale.setScalar(COMES.size); R.position.y += COMES.lift; } else R.scale.setScalar(1);
    if (this.flight) { animate(m, this.flight, this, dt); return; }
    if (!dt) return;
    for (const w of m.wheels) w.o.rotation.z -= (this.speed * dt) / w.r;
    for (const g of m.steer) g.rotation.y = this.steer * (d.kind === 'water' ? -0.6 : 1);
    const power = d.kind === 'air' ? (this.live ? 1 : 0) : d.kind === 'hover' ? 0.15 + this.throttle : 1;
    this.spin += (power - this.spin) * (1 - Math.exp(-1.6 * dt));
    for (const r of m.spin) r.o.rotation[r.axis] += r.rate * this.spin * dt;
    if (m.helm) m.helm.rotation.x = -this.steer * 1.8;
    if (m.crank) { if (Math.abs(this.throttle) > 0.05 || d.kind === 'water') this.crank += (this.speed / (d.kind === 'water' ? 0.8 : 0.95)) * dt; m.crank.rotation.z = -this.crank; }
    if (m.beast) this.trot(dt, m.beast.billy, m.beast.mount);
  }
  /** The goat walks on its own legs: its feet find the steps, stones and slopes under them. The saddle, and with it the rider, goes where its back goes. */
  private trot(dt: number, b: Billy, mount: THREE.Group) {
    const W = this.world, y0 = this.y, a = this.yaw + Math.PI / 2, q = b.quad, still = Math.abs(this.speed) < 0.3, under = (x: number, z: number) => { const f = W.floor(x, z, y0 + 0.75).y; return Math.abs(f - y0) < 0.8 ? f : y0; };
    q.aloft = !this.grounded; q.climb = this.vy; this.idle = still && this.grounded ? this.idle + dt : 0;
    // It chews when nothing happens, and grows long with its neck when it runs.
    b.update(dt, this.x, this.y, this.z, a, under, still ? { jaw: this.idle > 2 ? 0.03 + 0.07 * Math.max(0, Math.sin(this.t * 7)) * (Math.sin(this.t * 0.6) > -0.2 ? 1 : 0) : 0, neck: 0.03 * Math.sin(this.t * 0.5) } : { neck: 0.05, ears: -0.1 }, this.live);
    // Its bones know the way it looks and the slope it stands on. Only the lean into a bend comes from here.
    mount.quaternion.copy(this.model.root.quaternion).invert().multiply(TURN.setFromAxisAngle(UP, a)).multiply(LEAN.setFromAxisAngle(AHEAD, this.roll)).multiply(TURN.setFromAxisAngle(UP, -a));
    const s = b.seat(), c = Math.cos(this.pitch), n = Math.sin(this.pitch), back = (x: number, y: number): [number, number] => [x * c + y * n, y * c - x * n], h = 1.12;
    const [bx, by] = back(0.03 + s.x, h + s.y), [nx, ny] = back(0.45 + s.nx, 1.25 + s.ny); this.saddle = { x: bx - 0.03, y: by - h, tilt: s.tilt - this.pitch, nx: nx - 0.45, ny: ny - 1.25 }; this.legs = q.S.phase * Math.PI;
  }
  private idle = 0; private saddle: Going['saddle'];
  /** Someone is driving. */
  live = false;
  private spin = 0;

  /** The rider now: see riders.ts. A vehicle without an entry there has somebody who sits still. */
  riderPose(): Pose | null {
    if (this.flight) return pilot(this.flight, this.throttle, this.roll);
    const p = this.def.seat, f = RIDERS[this.def.id], H = this.hull && this.def.id !== 'swan' ? this.hull : null;
    if (!p || !f) return p;
    const P = f({ steer: this.steer, speed: this.speed, roll: this.roll, pitch: this.pitch, grounded: this.grounded || !!H, vy: this.vy, throttle: this.throttle, crank: this.crank, legs: this.legs, t: this.t, saddle: this.saddle });
    // On the water one sits with the hull: into the turn, and off the seat where it jumps. In a boat with a wheel and chairs, less so.
    if (H) { const k = this.def.id === 'jetski' ? 1 : 0.4; P.hip = [P.hip[0], P.hip[1] + H.rise * k, P.hip[2] + H.shift * k]; P.lean += H.rise * k * 0.7; }
    return P;
  }

  takeBump() { const b = this.bump; this.bump = 0; return b; }

  dispose() {
    this.model.beast?.billy.dispose();
    this.model.root.removeFromParent();
    free(this.model.root);
  }
}
