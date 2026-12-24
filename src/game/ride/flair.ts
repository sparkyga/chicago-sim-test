import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Fx } from '../../render/fx';
import { snowAt, U, wetAt } from '../../render/materials';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import type { Def, Vehicle } from '../vehicles';
import { clamp, lag, soft } from './feel';

/** What flies around a vehicle and what stays behind it: the moment it comes out of nothing, tracks in snow and sand, rubber on the street, the breath of an exhaust in the cold. */

const { sin, cos, max, min, abs, atan2, hypot, random, PI } = Math;
const LOOSE = new Set<number>([C.SAND, C.INFIELD, C.DIRT]), HARD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT, C.PAVED, C.PLAZA, C.SIDEWALK, C.TRAIL]);

/** How long the arrival takes until it stands: wheels drop, boats come up, aircraft settle. */
const TIME = (d: Def, wet: boolean) => (wet ? 0.42 : d.kind === 'air' ? 0.46 : d.r > 0.5 ? 0.27 : 0.2);
/** Size and height in the first moments. `aloft`: called up in the air. */
export function arrival(d: Def, wet: boolean, aloft: boolean, age: number, o: { size: number; lift: number }) {
  const T = TIME(d, wet), u = min(1, age / T), v = 1 - u, big = d.r > 0.5, k = min(1, age / 0.17);
  o.size = (big ? 0.55 : 0.3) + (big ? 0.45 : 0.7) * k * (2 - k) + 0.05 * sin(PI * clamp((age - 0.1) / 0.16, 0, 1)); o.lift = 0;
  if (aloft || d.kind === 'pack') return;
  if (wet) o.lift = -0.62 * v * v + 0.08 * sin(PI * u) * u; else if (d.kind === 'air') o.lift = 0.95 * v * v; else o.lift = (d.id === 'goat' ? 0.75 : big ? 0.55 : 0.3) * (1 - u * u);
}
/** Has it just come down onto its wheels? */
export const touches = (d: Def, wet: boolean, before: number, now: number) => { const T = TIME(d, wet); return !wet && before < T && now >= T; };

const MANY = 300, LAST = 34;
/** Marks of wheels: short flat pieces that darken whatever they lie on. */
class Tracks {
  readonly mesh: THREE.InstancedMesh;
  private left = new Float32Array(MANY); private deep = new Float32Array(MANY); private next = 0; private slow = 0;
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    const m = new THREE.MeshBasicMaterial({ blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz *= 1.0 - 0.09 / max(0.4, length(mvPosition.xyz)); gl_Position = projectionMatrix * mvPosition;'); }; // nearer to the eye, in the same place on the screen: the ground is drawn a little above or below
    this.mesh = new THREE.InstancedMesh(g, m, MANY); this.mesh.setColorAt(0, TINT.setRGB(1, 1, 1)); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 2;
    MAT.makeScale(0, 0, 0); for (let i = 0; i < MANY; i++) this.mesh.setMatrixAt(i, MAT);
  }
  add(a: readonly number[], b: readonly number[], wide: number, deep: number) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = hypot(dx, dz), i = this.next; this.next = (i + 1) % MANY;
    TURN.set(0, atan2(-dz, dx), atan2(dy, l)); MAT.compose(AT.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.008, (a[2] + b[2]) / 2), QUAT.setFromEuler(TURN), SIZE.set(hypot(l, dy) + 0.003, 1, wide));
    this.mesh.setMatrixAt(i, MAT); this.mesh.instanceMatrix.needsUpdate = true; this.left[i] = LAST; this.deep[i] = deep; this.tone(i); this.mesh.instanceColor!.needsUpdate = true; this.mesh.visible = true;
  }
  private tone(i: number) { const k = 1 - this.deep[i] * min(1, max(0, this.left[i]) / 9); this.mesh.setColorAt(i, TINT.setRGB(k, k, k)); }
  update(dt: number) {
    if (!this.mesh.visible || (this.slow += dt) < 0.15) return;
    let any = false;
    for (let i = 0; i < MANY; i++) if (this.left[i] > 0) { this.left[i] -= this.slow; this.tone(i); any = true; }
    this.mesh.instanceColor!.needsUpdate = true; this.mesh.visible = any; this.slow = 0;
  }
}
const MAT = new THREE.Matrix4(), QUAT = new THREE.Quaternion(), TURN = new THREE.Euler(0, 0, 0, 'YZX'), AT = new THREE.Vector3(), SIZE = new THREE.Vector3(), TINT = new THREE.Color();

export class Flair {
  private tracks = new Tracks();
  /** Where each wheel made its last mark. */
  private last: ([number, number, number] | null)[] = [null, null, null]; private puff = 0; private squeal = 0; private was: Vehicle | null = null;
  constructor(scene: THREE.Object3D, private world: World, private fx: Fx) { scene.add(this.tracks.mesh); }

  /** Somebody or something goes into the water, or comes out of it. */
  splash(x: number, z: number, k: number) {
    const y = this.world.surface(x, z).y;
    this.fx.burst(x, y + 0.05, z, Math.round(10 + 12 * k), 1.1 + 0.8 * k, { color: 0xe8f4f8, life: 0.6, size: 0.075, up: 2 + 1.6 * k, alpha: 0.75 }); this.fx.foam.add(x, y + 0.03, z, 0.5 + 0.3 * k, 1.3, 0.9, 0.7); audio.play('splash', 0.25 + 0.3 * k);
  }

  /** It comes out of nothing. */
  arrive(v: Vehicle, aloft: boolean) {
    const d = v.def, F = this.fx, wet = d.kind === 'water' || (!!v.flight && v.flight.wet), long = max(...d.off) + d.r, n = Math.round(10 + long * 5);
    this.last.fill(null);
    if (d.kind === 'pack') { audio.play('pop', 0.6); audio.hiss(900, 0.6, 0.12, 0.35, 0, 0.02, 'bandpass', 300); F.burst(v.x, v.y + 0.9, v.z, 8, 1.4, { color: 0xffffff, alpha: 0.4, life: 0.45, size: 0.22, grow: 0.7, fall: 0, up: 0.6 }); return; }
    if (aloft) { audio.play('pop', 0.7); F.burst(v.x, v.y + 1, v.z, 16, 2.2 + d.r, { color: 0xffffff, alpha: 0.4, life: 0.5, size: 0.5, grow: 1.4, fall: 0, up: 1 }); return; }
    if (wet) { // it surfaces: drops and foam all round the hull
      audio.play('splash', 0.3 + 0.12 * min(2, d.r)); audio.hiss(300, 0.7, 0.2, 0.4, 0, 0.05, 'lowpass', 900);
      const y = this.world.surface(v.x, v.z).y;
      for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, [x, z] = v.forward(cos(a) * long * 0.9, sin(a) * d.r * 1.05), [ox, oz] = v.forward(cos(a) * long * 1.4, sin(a) * d.r * 2.2); F.add(x, y + 0.05, z, (ox - x) * (0.8 + random()), 1.6 + 1.4 * random(), (oz - z) * (0.8 + random()), 0.5 + 0.25 * random(), 0.06 + 0.06 * random(), 0xf2f9fb, 0.8, 0, 9.5); if (i % 3 === 0) F.foam.add(x, y + 0.04, z, 0.45 + 0.25 * d.r, 1.5, 0.8, 0.7); }
      return;
    }
    audio.play('pop', d.r > 0.5 ? 0.5 : 0.8);
    if (d.r > 0.5) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, k = 0.4 + 0.6 * random(), [x, z] = v.forward(cos(a) * long * k, sin(a) * d.r * k); F.add(x, v.y + 0.3 + d.h * 0.5 * random(), z, (x - v.x) * 0.9, 0.7 * random(), (z - v.z) * 0.9, 0.3 + 0.2 * random(), 0.35 + 0.15 * d.r, 0xffffff, 0.42, 1.1, 0); }
  }
  /** It stands on the ground now: dust flies out from under it, by the ground it is on. */
  private thump(v: Vehicle) {
    const d = v.def, F = this.fx, long = max(...d.off) + d.r, snow = snowAt(v.x, v.z) > 0.3, wet = wetAt(v.x, v.z) > 0.45, air = d.kind === 'air' || d.kind === 'hover', n = Math.round((air ? 14 : 8) + long * 4), color = snow ? 0xf4f8fb : wet ? 0xdfe8ec : LOOSE.has(v.cls) ? 0xdcc797 : 0xe4e0d6;
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.2 * random(), [x, z] = v.forward(cos(a) * long * 0.8, sin(a) * d.r * 0.9), [ox, oz] = v.forward(cos(a) * long * 1.3, sin(a) * d.r * 2), k = air ? 3 : 1.4; F.add(x, v.y + 0.08, z, (ox - x) * k, 0.35 + 0.3 * random(), (oz - z) * k, 0.45 + 0.3 * random(), 0.12 + 0.05 * d.r, color, snow ? 0.5 : 0.3, 0.7, 0.4); }
    if (d.id === 'goat') { audio.play('bleat', 0.6); audio.play('land', 0.6); } else if (d.kind === 'air') audio.hiss(220, 0.7, 0.2, 0.3, 0, 0.03, 'lowpass', 120); else if (d.kind === 'hover') audio.hiss(320, 0.6, 0.25, 0.5, 0, 0.05, 'lowpass', 900); else if (d.r > 0.5) { audio.play('bump', 0.28); audio.tone(520, 0.02, 0.12, 'triangle', 0.05, 0.01, 430); } else { audio.play('land', 0.55); audio.tone(1900, 0.02, 0.09, 'triangle', 0.02, 0.003, 1500); audio.tone(1240, 0.018, 0.12, 'triangle', 0.07, 0.003); }
  }

  /** Once a frame, with the vehicle that is ridden or stands around. `before` is how old it was a frame ago. */
  update(dt: number, v: Vehicle | null, riding: boolean) {
    this.tracks.update(dt);
    if (v !== this.was) { this.was = v; this.last.fill(null); this.squeal = 0; }
    const c = v?.model.craft, slip = v && riding && c && v.grounded && v.def.kind === 'ground' ? c.slip : 0;
    this.squeal += (slip * (v && HARD.has(v.cls) && snowAt(v.x, v.z) < 0.3 ? (wetAt(v.x, v.z) > 0.45 ? 0.35 : 1) : 0) - this.squeal) * lag(dt, 0.05);
    audio.loop('skid', this.squeal > 0.02 ? 0.12 * this.squeal * (v && v.def.r > 0.5 ? 1.3 : 0.7) : 0, v && v.def.r > 0.5 ? 0.85 + 0.2 * this.squeal : 1.35);
    if (!v || !(dt > 0)) return;
    if (v.age >= 0 && v.landed) { v.landed = false; this.thump(v); }
    const d = v.def;
    if (d.kind === 'ground' && d.id !== 'goat') this.marks(v, slip);
    if (riding && c?.pipe) this.smoke(dt, v, c.pipe);
  }

  /** Tracks in snow and sand, and what a tyre leaves that does not turn. */
  private marks(v: Vehicle, slip: number) {
    const d = v.def, W = this.world, car = d.r > 0.5, s = abs(v.speed), snow = snowAt(v.x, v.z) > 0.3, soil = snow || LOOSE.has(v.cls), deep = !v.grounded || s < 0.3 ? 0 : soil ? (snow ? 0.17 : 0.2) + 0.12 * slip : HARD.has(v.cls) && slip > 0.35 && s > 1 ? 0.34 * slip * (wetAt(v.x, v.z) > 0.45 ? 0.4 : 1) : 0, w = car ? d.r * 0.8 : 0;
    for (const i of car ? [0, 1] : [2]) {
      const [x, z] = v.forward(-d.base / 2, i === 2 ? 0 : i ? -w : w), q = this.last[i];
      if (!deep) { this.last[i] = null; continue; }
      const l = q ? hypot(x - q[0], z - q[2]) : 9;
      if (l < (car ? 0.55 : 0.32)) continue;
      const y = W.footing(x, z, v.y + 0.5), p: [number, number, number] = [x, y, z]; this.last[i] = p;
      if (q && l < 3 && abs(y - q[1]) < 0.4 * l + 0.05) this.tracks.add(q, p, car ? (soil ? 0.2 : 0.15) : soil ? 0.055 : 0.035, deep);
    }
  }
  /** White breath of a warm engine in the cold; otherwise only a little when it has to work. */
  private smoke(dt: number, v: Vehicle, at: readonly [number, number, number]) {
    const cold = U.uLeaf.value < 0.12 || snowAt(v.x, v.z) > 0.1, s = abs(v.speed), work = max(0, v.feel.gas) * soft(6, 0, s);
    if (!cold && work < 0.35) return;
    if ((this.puff -= dt * (cold ? 7 + 9 * v.throttle : 9 * work)) > 0) return;
    this.puff = 1;
    const [x, z] = v.forward(at[0], at[2]), n = sin(v.yaw), c = cos(v.yaw), out = 0.7 + 0.8 * v.throttle, k = v.def.r > 0.5 ? 1 : 0.6;
    this.fx.add(x, v.y + at[1] + v.pitch * at[0], z, n * out + v.vx * 0.45 + (random() - 0.5) * 0.3, 0.22 + 0.25 * random(), c * out + v.vz * 0.45 + (random() - 0.5) * 0.3, cold ? 0.9 + 0.5 * random() : 0.45, 0.09 * k, cold ? 0xf2f4f6 : 0x9a9a98, cold ? 0.3 : 0.16, 0.5 * k, -0.35);
  }
}
