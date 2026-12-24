import * as THREE from 'three';
import { chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { distantCar, farCar, nearCar, paneMaterial, panes, shadeCar, sheet, signMaterial, signs, trainMaterial } from './car';
import { doorsAt, FLOOR, HEADWAY, Line, PITCH, type Pose } from './line';

/** Trains are drawn within the longest of these distances, plainly beyond the middle one, with seats and see-through windows
 *  within the shortest. Their shadows reach as far as SHADE. */
const FAR = 1150, MID = 105, NEAR = 46, SHADE = 190;
const MAX_NEAR = 26, MAX_MID = 60, MAX_FAR = 190, MAX_SHADE = 110;

/** A train that is out on the line and close enough to matter. */
export interface Train {
  key: number; line: Line; run: number;
  cars: number;
  /** Seconds since it left the end of the line, metres along, and speed. */
  t: number; s: number; v: number;
  /** Stop it stands at, or -1, and how far the doors are open. */
  halt: number; open: number;
  /** Side of the open doors: 1 right, -1 left. */
  side: 1 | -1;
  /** Seconds it is behind, and how fast its own time runs: below 1 while it brakes for something on the track. */
  late: number; rate: number;
  /** Metres from the camera to the closest car, seen from above. */
  near: number;
  /** The car without walls, which flatcar.ts draws, or -1. */
  flat: number;
}

/** What one instanced mesh needs besides its matrices. */
class Rake {
  readonly mesh: THREE.InstancedMesh;
  readonly line: THREE.InstancedBufferAttribute;
  readonly door: THREE.InstancedBufferAttribute;
  n = 0;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, readonly max: number, from?: Rake) {
    this.line = from?.line ?? new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.door = from?.door ?? new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    for (const a of [this.line, this.door]) a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iLine', this.line); geo.setAttribute('iDoor', this.door);
    this.mesh = new THREE.InstancedMesh(geo, mat, 1);
    this.mesh.instanceMatrix = from?.mesh.instanceMatrix ?? new THREE.InstancedBufferAttribute(new Float32Array(max * 16), 16).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
  }
  end(also: Rake[] = []) {
    for (const r of [this as Rake, ...also]) { r.mesh.count = this.n; r.mesh.visible = this.n > 0; }
    if (!this.n) return;
    for (const [a, k] of [[this.mesh.instanceMatrix, 16], [this.line, 4], [this.door, 4]] as const) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; }
  }
}

/** Shadows of the cars. Only the shadow passes draw it; for the picture itself its draw range is empty. */
class Shade {
  readonly mesh: THREE.InstancedMesh;
  n = 0;
  constructor(readonly max: number) {
    const m = (this.mesh = new THREE.InstancedMesh(shadeCar(), new THREE.MeshBasicMaterial(), max)), off = () => { m.geometry.setDrawRange(0, -1); };
    off();
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.castShadow = true; m.frustumCulled = false; m.visible = false;
    m.onBeforeShadow = () => { m.geometry.setDrawRange(0, Infinity); };
    m.onAfterShadow = off;
  }
  end() { const a = this.mesh.instanceMatrix; this.mesh.count = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 16); a.needsUpdate = true; }
}

/** Cars nobody sits in and whose doors stay shut: the two beside a flatcar. */
export const shut = (tr: Train, i: number) => tr.flat >= 0 && Math.abs(i - tr.flat) === 1;

/** Small steady roll of a car at speed. */
export const sway = (tr: Train, i: number, clock: number) => (0.0065 * Math.sin(clock * 2.3 + i * 1.9 + tr.run) + 0.003 * Math.sin(clock * 5.1 + i * 3.1)) * Math.min(1, tr.v / 11);

/** All trains. Where they are follows from the clock alone, so nothing is simulated out of sight. */
export class Fleet {
  readonly root = new THREE.Group();
  /** Seconds. Everything on rails follows from this. */
  clock = (Date.now() / 1000) % 86400;
  readonly list: Train[] = [];
  private known = new Map<number, Train>();
  private late = new Map<number, { late: number; rate: number }>();
  private near: Rake; private mid: Rake; private far: Rake; private glass: Rake; private sign: Rake; private shade = new Shade(MAX_SHADE);
  private view = new THREE.Frustum(); private toView = new THREE.Matrix4(); private ball = new THREE.Sphere(new THREE.Vector3(), 12);
  private colors: THREE.Color[];
  private hour = 12;
  private hourT = 0;
  /** Which side the platform is on: set by the stations. */
  sideAt: (line: Line, halt: number) => 1 | -1 = () => 1;
  /** Runs for every car drawn in detail. */
  onCar: ((tr: Train, i: number, p: Pose, d: number) => void)[] = [];

  constructor(private g: Game, readonly lines: Line[]) {
    const mat = trainMaterial();
    this.near = new Rake(nearCar(), mat, MAX_NEAR);
    this.mid = new Rake(farCar(), mat, MAX_MID);
    this.far = new Rake(distantCar(), mat, MAX_FAR);
    this.glass = new Rake(panes(), paneMaterial(), MAX_NEAR, this.near);
    this.sign = new Rake(signs(), signMaterial(sheet(lines.map((l) => l.route))), MAX_NEAR, this.near);
    this.glass.mesh.renderOrder = 3;
    this.root.add(this.near.mesh, this.mid.mesh, this.far.mesh, this.glass.mesh, this.sign.mesh, this.shade.mesh);
    this.colors = lines.map((l) => new THREE.Color(l.route.color));
  }

  /** Cars in a new train: short ones on the Brown Line in the evening. */
  private consist(l: Line) { return /Brown/.test(l.route.line) ? (this.hour >= 20 || this.hour < 5.5 ? 4 : 6) : 8; }

  /** Place of a car's middle, metres along the track. Car 0 leads. */
  static carAt(tr: Train, i: number) { return tr.s + ((tr.cars - 1) / 2 - i) * PITCH; }

  /** Everyone within `r` metres of a point, seen from above. */
  *around(x: number, z: number, r: number) { for (const tr of this.list) { const h = tr.line.at(tr.s, P); if (Math.hypot(h.x - x, h.z - z) < r + tr.cars * PITCH * 0.5) yield tr; } }

  /** Slow a train down or let it go again. Its own time runs at `rate`. */
  hold(tr: Train, rate: number) { tr.rate = rate; this.late.set(tr.key, { late: tr.late, rate }); }

  update(dt: number) {
    const { clock: T, list, known, near, mid, far, shade } = this, eye = this.g.stage.camera, cam = eye.position;
    eye.updateMatrixWorld();
    this.view.setFromProjectionMatrix(this.toView.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
    if ((this.hourT -= dt) <= 0) { this.hourT = 2; this.hour = chicagoHour(this.g.stage.conditions.time); }
    for (const [k, o] of this.late) { o.late += (1 - o.rate) * dt; if (o.late > 600) this.late.delete(k); }
    list.length = 0;
    near.n = mid.n = far.n = shade.n = 0;
    for (const l of this.lines) {
      const T0 = T - l.phase, a = Math.ceil((T0 - l.total - 600) / HEADWAY), b = Math.floor(T0 / HEADWAY);
      for (let run = a; run <= b; run++) {
        const key = l.index * 1e7 + (((run % 1e7) + 1e7) % 1e7), o = this.late.get(key), t = T0 - run * HEADWAY - (o?.late ?? 0);
        if (t > l.total) { if (o) this.late.delete(key); continue; }
        const s = l.pos(t);
        l.at(s, P);
        if (Math.hypot(P.x - cam.x, P.z - cam.z) > FAR) { known.delete(key); continue; }
        let tr = known.get(key);
        if (!tr) { tr = { key, line: l, run, cars: this.consist(l), t, s, v: 0, halt: -1, open: 0, side: 1, late: 0, rate: 1, near: 1e9, flat: -1 }; known.set(key, tr); }
        tr.t = t; tr.s = s; tr.v = Math.max(0, l.speed(t)) * (o?.rate ?? 1); tr.late = o?.late ?? 0; tr.rate = o?.rate ?? 1;
        tr.flat = l.flat(run, t);
        tr.halt = l.stopAt(t); tr.open = tr.halt < 0 ? 0 : doorsAt(l.halts[tr.halt], t);
        if (tr.halt >= 0) tr.side = this.sideAt(l, tr.halt);
        list.push(tr);
        this.draw(tr, cam);
      }
    }
    if (known.size > 60) for (const [k, tr] of known) if (!list.includes(tr)) known.delete(k);
    near.end([this.glass, this.sign]); mid.end(); far.end(); shade.end();
  }

  private draw(tr: Train, cam: THREE.Vector3) {
    const c = this.colors[tr.line.index];
    tr.near = 1e9;
    for (let i = 0; i < tr.cars; i++) {
      const s = Fleet.carAt(tr, i);
      if (s < tr.line.from || s > tr.line.till) continue;
      tr.line.car(s, Q);
      const d2 = Math.hypot(Q.x - cam.x, Q.z - cam.z), d = Math.hypot(d2, Q.y + 2 - cam.y), roll = sway(tr, i, this.clock);
      if (d2 < tr.near) tr.near = d2;
      if (i === tr.flat) continue;
      if (d2 < SHADE && this.shade.n < MAX_SHADE) matrix(this.shade.mesh.instanceMatrix.array as Float32Array, this.shade.n++ * 16, Q, roll);
      this.ball.center.set(Q.x, Q.y + 2, Q.z);
      if (!this.view.intersectsSphere(this.ball)) continue;
      const close = d < NEAR && this.near.n < MAX_NEAR, r = close ? this.near : d < MID && this.mid.n < MAX_MID ? this.mid : this.far;
      if (r.n >= r.max) continue;
      const k = r.n++;
      matrix(r.mesh.instanceMatrix.array as Float32Array, k * 16, Q, roll);
      r.line.setXYZW(k, c.r, c.g, c.b, tr.flat < 0 ? tr.line.index : 7);
      r.door.setXYZW(k, tr.side > 0 && !shut(tr, i) ? tr.open : 0, tr.side < 0 && !shut(tr, i) ? tr.open : 0, (i ? 0 : 1) + (i === tr.cars - 1 ? 2 : 0), shut(tr, i) ? -1 - i : (tr.run * 8 + i) % 97);
      if (close) for (const f of this.onCar) f(tr, i, Q, d);
    }
  }
}

const P = { x: 0, y: 0, z: 0 }, Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 };

/** Column-major matrix of a car: turned, pitched, rolled about its own axis at floor height. */
export function matrix(m: Float32Array | number[], o: number, q: Pose, roll: number) {
  const c = Math.cos(q.a), s = Math.sin(q.a), cp = Math.cos(q.p), sp = Math.sin(q.p), cr = Math.cos(roll), sr = Math.sin(roll);
  const fx = c * cp, fy = sp, fz = -s * cp, ux = -c * sp, uy = cp, uz = s * sp, rx = s, rz = c; // forward, up, right
  const Ux = ux * cr - rx * sr, Uy = uy * cr, Uz = uz * cr - rz * sr, Rx = rx * cr + ux * sr, Ry = uy * sr, Rz = rz * cr + uz * sr, h = FLOOR;
  m[o] = fx; m[o + 1] = fy; m[o + 2] = fz; m[o + 3] = 0;
  m[o + 4] = Ux; m[o + 5] = Uy; m[o + 6] = Uz; m[o + 7] = 0;
  m[o + 8] = Rx; m[o + 9] = Ry; m[o + 10] = Rz; m[o + 11] = 0;
  m[o + 12] = q.x + (ux - Ux) * h; m[o + 13] = q.y + (uy - Uy) * h; m[o + 14] = q.z + (uz - Uz) * h; m[o + 15] = 1;
}
