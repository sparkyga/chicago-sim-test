import * as THREE from 'three';
import { move } from '../../anim/moves';
import type { Motion } from '../../anim/clips';
import { talk, type Voice } from '../../core/murmur';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { People, WEAR, type Person } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { leaf } from './door';
import { at, DOOR } from './plan';
import { oil } from './sound';

const { atan2, hypot, min, max, exp, sin, cos } = Math;
/** The square of the shaft stands out from the wall by this much. */
const OUT = 0.055;
export const NAME = 'Ansel';
const VOICE: Voice = { hz: 118, quick: 0.86, rough: 0.25 };

const FEET = { rf: [0.1, 0.115, -9], lf: [0.095, -0.115, 9] }, HANG = { R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] } as const;
/** He sees somebody move who should not: half a step back, both hands up, then down again. */
export const SURPRISED = move([
  { t: 0, hip: [0, 0.92, 0], ...FEET, ...HANG, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
  { t: 0.16, hip: [-0.03, 0.90, 0], hl: -3, cl: -8, look: [0, 6], R: [0.24, 1.10, 0.27], L: [0.2, 1.05, -0.28], fR: [0.3, 1, 0.1], fL: [0.3, 0.8, -0.1], gR: 0.05, gL: 0.8 },
  { t: 0.42, hip: [-0.05, 0.895, 0], hl: -4, cl: -9, look: [0, 4], R: [0.27, 1.23, 0.25], L: [0.22, 1.10, -0.28], fR: [0.15, 1, 0.1], pR: [1, 0.1, -0.2], gR: 0.05, gL: 0.8 },
  { t: 1.05, hip: [-0.045, 0.90, 0], hl: -2, cl: -5, look: [0, 3], R: [0.28, 1.20, 0.25], L: [0.21, 1.07, -0.28], fR: [0.2, 1, 0.1], pR: [1, 0.1, -0.2], gR: 0.1, gL: 0.8 },
  { t: 2.0, hip: [0, 0.92, 0], ...HANG, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
]);
/** Up there. The whole arm, and his eyes along it. `UP` holds it until it is taken away. */
export const UP = move([
  { t: 0, hip: [0, 0.92, 0], ...FEET, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
  { t: 0.30, hip: [0, 0.92, 0], cl: -3, look: [0, 8], R: [0.26, 1.12, 0.24], L: [0.06, 0.885, -0.26], gR: 0.6 },
  { t: 0.62, hip: [-0.01, 0.92, 0.01], cl: -9, cy: 6, look: [2, 30], R: [0.49, 1.80, 0.17], L: [0.05, 0.90, -0.265], fR: [0.62, 1, -0.05], pR: [0.2, -0.3, -1], gR: 0.55 },
  { t: 0.80, hip: [-0.01, 0.92, 0.01], cl: -8, cy: 6, look: [2, 28], R: [0.475, 1.785, 0.17], L: [0.05, 0.90, -0.265], fR: [0.62, 1, -0.05], pR: [0.2, -0.3, -1], gR: 0.55 },
  { t: 3.1, hip: [-0.005, 0.92, 0.01], cl: -8, cy: 5, look: [0, 26], R: [0.475, 1.775, 0.17], L: [0.05, 0.90, -0.265], fR: [0.62, 1, -0.05], pR: [0.2, -0.3, -1], gR: 0.55 },
  { t: 3.9, hip: [0, 0.92, 0], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
]);
/** The shaft is 0.44 m before him and 1.1 m high. Half a turn of the wrist and the elbow behind it, let go, take hold again. */
const REACH = 0.36, AXIS = 1.12;
export const WIND = move([
  { t: 0, hip: [0.02, 0.905, 0], hl: 3, cl: 9, cy: 4, look: [-3, -14], ...FEET, R: [REACH, AXIS + 0.045, 0.13], L: [0.30, 0.98, -0.20], fR: [1, 0.05, -0.12], pR: [0, -0.9, -0.5], gR: 0.8, gL: 0.8, eR: [-0.3, -0.5, 1] },
  { t: 0.22, hip: [0.03, 0.90, 0.01], hl: 3, cl: 11, cy: 7, cs: 3, look: [-3, -14], R: [REACH, AXIS + 0.005, 0.145], L: [0.30, 0.98, -0.20], fR: [1, 0, -0.12], pR: [0, -0.2, -1], gR: 0.8, gL: 0.8, eR: [-0.3, -0.8, 0.8] },
  { t: 0.44, hip: [0.03, 0.895, 0.015], hl: 4, cl: 13, cy: 10, cs: 6, look: [-3, -15], R: [REACH, AXIS - 0.045, 0.125], L: [0.30, 0.98, -0.20], fR: [1, -0.05, -0.1], pR: [0, 0.8, -0.7], gR: 0.8, gL: 0.8, eR: [-0.3, -1, 0.4] },
  { t: 0.62, hip: [0.025, 0.90, 0.005], hl: 3, cl: 10, cy: 7, cs: 2, look: [-3, -14], R: [REACH - 0.05, AXIS - 0.005, 0.155], L: [0.30, 0.98, -0.20], fR: [1, 0, -0.1], pR: [0, -0.2, -1], gR: 0.3, gL: 0.8, eR: [-0.3, -0.8, 0.8] },
  { t: 0.80, hip: [0.02, 0.905, 0], hl: 3, cl: 9, cy: 4, look: [-3, -14], R: [REACH, AXIS + 0.045, 0.13], L: [0.30, 0.98, -0.20], fR: [1, 0.05, -0.12], pR: [0, -0.9, -0.5], gR: 0.8, gL: 0.8, eR: [-0.3, -0.5, 1] },
], { loop: true });
/** Two fingers to the cap, and it goes up a little. */
export const TIP = move([
  { t: 0, hip: [0, 0.92, 0], ...FEET, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
  { t: 0.34, hip: [0, 0.92, 0], cl: 1, look: [0, 0], R: [0.25, 1.36, 0.27], L: [0.05, 0.885, -0.265], fR: [-0.2, 1, -0.35], gR: 0.3 },
  { t: 0.58, hip: [0, 0.918, 0], cl: 5, look: [0, -10], R: [0.215, 1.555, 0.185], L: [0.05, 0.885, -0.265], fR: [-0.35, 0.75, -0.75], pR: [-0.5, -0.4, -0.7], gR: 0.35 },
  { t: 1.0, hip: [0, 0.916, 0], cl: 8, look: [0, -15], R: [0.235, 1.545, 0.19], L: [0.05, 0.885, -0.265], fR: [-0.35, 0.75, -0.75], pR: [-0.5, -0.4, -0.7], gR: 0.35 },
  { t: 1.26, hip: [0, 0.92, 0], cl: 1, look: [0, 2], R: [0.36, 1.44, 0.24], L: [0.05, 0.885, -0.265], fR: [0.3, 1, -0.1], gR: 0.2 },
  { t: 1.8, hip: [0, 0.92, 0], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
]);
/** The key goes into his hand. */
export const TAKE = move([
  { t: 0, hip: [0, 0.92, 0], ...FEET, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
  { t: 0.45, hip: [0.02, 0.915, 0], cl: 7, look: [0, -12], R: [0.42, 1.08, 0.10], L: [0.05, 0.885, -0.265], fR: [1, 0.1, 0], pR: [0, 1, 0], gR: 0.1 },
  { t: 0.75, hip: [0.02, 0.915, 0], cl: 7, look: [0, -14], R: [0.42, 1.08, 0.10], L: [0.05, 0.885, -0.265], fR: [1, 0.1, 0], pR: [0, 1, 0], gR: 0.75 },
  { t: 1.3, hip: [0, 0.92, 0], cl: 2, look: [0, -18], R: [0.27, 1.12, 0.12], L: [0.05, 0.885, -0.265], fR: [0.7, 0.6, 0], pR: [-0.3, 0.6, -0.4], gR: 0.8 },
  { t: 2.2, hip: [0, 0.92, 0], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265], gR: 0.8 },
]);

/** An oil can with a long spout, hanging from the hand. */
function can() {
  const S = new Shape(), t = 0x6d7a72; S.tube([[0, -0.155, 0], [0, -0.095, 0], [0, -0.07, 0]], [0.042, 0.040, 0.012], 12, t, M.METAL); S.tube([[0, -0.075, 0], [0.03, -0.045, 0], [0.13, 0.01, 0]], [0.009, 0.006, 0.003], 7, t, M.METAL); S.tube([[-0.036, -0.13, 0], [-0.06, -0.09, 0], [-0.03, -0.062, 0], [0, -0.066, 0]], [0.005, 0.005, 0.005, 0.005], 6, 0x2b2620);
  const o = solid(S); o.castShadow = false; return o;
}

/** He comes out of the tower, and goes back into it. */
export class Ansel {
  readonly people = new People(1, 120, 40);
  readonly he: Person;
  private way: [number, number][] = []; private then: (() => void) | null = null;
  private v = 0; private clock = 0; private faces: { x: number; z: number } | null = null; private oils = 4;
  private can = can(); private key: THREE.Object3D;

  constructor(private g: Game, key: THREE.Object3D) {
    const [x, z] = at(-0.1, -0.5); this.key = key; this.people.clocked = () => this.clock;
    this.he = this.people.add({ x, y: this.floor(x, z), z, yaw: atan2(-(at(1, 0)[0] - at(0, 0)[0]), -(at(1, 0)[1] - at(0, 0)[1])), scale: 0.955, phase: 0.31, lives: true, style: 'old', holds: [null, this.can], folk: { skin: 0xd9a884, hair: 0xd8d5cd, top: 0xe6dfcc, low: 0x4a443c, accent: 0x4b3a2c, wear: WEAR.cap | WEAR.vest } });
  }
  private floor(x: number, z: number) { return this.g.world.floor(x, z, this.g.world.surface(x, z).y + 0.6).y; }
  get busy() { return this.way.length > 0; }
  get x() { return this.he.x; } get z() { return this.he.z; }

  walk(way: [number, number][], then?: () => void) { this.way = [...way]; this.then = then ?? null; this.he.over = null; }
  look(at: { x: number; z: number } | null) { this.faces = at; }
  do(m: Motion | null) { this.he.over = m; }
  /** The key in his right hand. */
  carry(on: boolean) { this.he.holds = [on ? this.key : null, this.can]; this.key.visible = on; }
  /** The key sits on the shaft, and his hand goes round it; or it is back in his hand. */
  shaft(on: boolean, home: THREE.Object3D) {
    this.carry(!on); if (!on) { this.key.rotation.set(0, 0, 0); return; }
    const [x, z] = at(OUT + 0.10, 1.33); this.key.visible = true; home.add(this.key); this.key.position.set(x, leaf.y + 1.12, z); this.lay(0);
  }
  /** Seconds of winding. */
  turn(t: number) { const u = (t % WIND.length) / WIND.length, k = Math.floor(t / WIND.length); this.lay(Math.PI * (k + min(1, u / 0.55))); }
  private lay(a: number) { this.key.rotation.set(0, 0, 0); this.key.rotateY(atan2(-DOOR.out[1], DOOR.out[0])); this.key.rotateX(-a); }
  say(line: string) { return talk(this.g, NAME, line, VOICE, [this.he.x, this.he.z]); }
  /** Oil, now and then, when nobody asks him for anything. */
  drip(dt: number) { if ((this.oils -= dt) < 0) { this.oils = 7 + 5 * Math.random(); oil(this.he.x, this.he.z); } }

  update(dt: number, walking = 1.15) {
    const p = this.he, P = this.g.player; this.clock += dt;
    let want = p.yaw, goes = 0;
    if (this.way.length) {
      const [x, z] = this.way[0], dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), rest = this.way.length > 1 ? 9 : d; want = atan2(-dx, -dz);
      const off = Math.abs(atan2(sin(want - p.yaw), cos(want - p.yaw))); goes = off > 1.1 ? 0 : min(walking, 0.25 + rest * 1.5);
      if (d < 0.07 || (this.way.length > 1 && d < 0.3)) { this.way.shift(); if (!this.way.length) { const f = this.then; this.then = null; f?.(); } }
    } else if (this.faces) want = atan2(-(this.faces.x - p.x), -(this.faces.z - p.z));
    this.v += (goes - this.v) * (1 - exp(-6 * dt)); if (this.v < 0.02) this.v = 0;
    const d = atan2(sin(want - p.yaw), cos(want - p.yaw)); if (this.way.length || Math.abs(d) > (this.turning ? 0.03 : 0.5)) { this.turning = true; p.yaw += max(-3.2 * dt, min(3.2 * dt, d * (1 - exp(-7 * dt)))); } else this.turning = false;
    if (this.v && this.way.length) { const [x, z] = this.way[0], dx = x - p.x, dz = z - p.z, l = hypot(dx, dz) || 1, s = min(l, this.v * dt); p.x += (dx / l) * s; p.z += (dz / l) * s; }
    p.y += (this.floor(p.x, p.z) - p.y) * (1 - exp(-14 * dt)); p.mode = this.v > 0.12 ? 'walk' : 'stand'; p.speed = this.v;
    const near = hypot(P.x - p.x, P.z - p.z) < 14; p.look = near && !this.way.length && !this.he.over ? { x: P.x, y: P.y + 1.55, z: P.z } : null;
    this.people.update(this.g.stage.camera.position);
  }
  private turning = false;
  dispose() { this.people.root.removeFromParent(); this.people.remove(this.he); }
}
