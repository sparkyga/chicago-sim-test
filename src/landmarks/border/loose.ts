import * as THREE from 'three';
import { audio } from '../../core/audio';
import { PROP } from '../../game/art';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';

/** A cone (0) or a drum (1) that stands around. */
export interface Bit { kind: 0 | 1; x: number; y: number; z: number; a: number; fallen?: boolean }
interface Body extends Bit { vx: number; vy: number; vz: number; /** Lean, the direction it leans to, and how fast it goes over. */ tip: number; dir: number; spin: number; awake: boolean; home: string }

const R = [0.17, 0.29], H = [0.71, 1], MAX = [90, 130];
function shapes(): Shape[] {
  const c = new Shape(), d = new Shape(), O = 0xf0661c, W = 0xf3f1ea;
  c.box(0, 0.02, 0, 0.36, 0.04, 0.36, 0x1f2022, 0, 'b');
  for (const [a, b, k] of [[0.04, 0.3, O], [0.3, 0.42, W], [0.42, 0.5, O], [0.5, 0.58, W], [0.58, 0.7, O]] as const) c.cyl(0, 0, a, b, 0.14 - a * 0.155, 0.14 - b * 0.155, 8, k, 0, b > 0.69);
  d.cyl(0, 0, 0, 0.08, 0.34, 0.32, 10, 0x1f2022);
  for (const [a, b, k] of [[0.08, 0.32, O], [0.32, 0.47, W], [0.47, 0.6, O], [0.6, 0.75, W], [0.75, 0.93, O]] as const) d.cyl(0, 0, a, b, 0.295 - a * 0.05, 0.295 - b * 0.05, 10, k, 0, b > 0.9);
  d.box(0, 0.97, 0, 0.06, 0.09, 0.24, O);
  return [c, d];
}

/** All cones and drums near the player, in two draw calls. They fall over when somebody runs into them, and roll out of the way. */
export class Loose {
  private all: Body[] = [];
  private mesh: THREE.InstancedMesh[];
  private dirty = true;
  private quiet = 0;
  constructor(private g: Game) {
    this.mesh = shapes().map((S, k) => { const m = new THREE.InstancedMesh(geometry(S.done()), PROP, MAX[k]); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.stage.scene.add(m); return m; });
  }
  add(home: string, bits: Bit[]) { for (const b of bits) this.all.push({ ...b, home, vx: 0, vy: 0, vz: 0, tip: b.fallen ? 1.42 : 0, dir: b.a, spin: 0, awake: false }); this.dirty = true; }
  remove(home: string) { this.all = this.all.filter((b) => b.home !== home); this.dirty = true; }

  update(dt: number) {
    const { g } = this, P = g.player, v = g.garage.riding ? g.garage.current : null, fly = g.garage.flying;
    if (!this.all.length && !this.dirty) return;
    this.quiet -= dt;
    let moved = this.dirty;
    if (dt > 0) for (const b of this.all) {
      if (Math.abs(b.x - P.x) > 60 || Math.abs(b.z - P.z) > 60) continue;
      const near = Math.abs(b.x - P.x) < 9 && Math.abs(b.z - P.z) < 9 && Math.abs(b.y - P.y) < 1.6;
      if (near) {
        const pack = !v || v.def.kind === 'pack';
        for (const o of pack ? [0] : v!.def.off) {
          const [px, pz] = pack ? [P.x, P.z] : v!.forward(o), dx = b.x - px, dz = b.z - pz, l = Math.hypot(dx, dz) || 0.01, r = R[b.kind] * (b.tip > 0.6 ? 1.5 : 1) + (pack ? 0.3 : v!.def.r);
          if (l > r) continue;
          const vx = P.vx, vz = P.vz, sp = Math.hypot(vx, vz), nx = dx / l, nz = dz / l, hit = Math.max(0, (vx - b.vx) * nx + (vz - b.vz) * nz);
          b.x += nx * (r - l); b.z += nz * (r - l); b.awake = true; moved = true;
          if (hit < 0.3) continue;
          const k = pack ? 0.75 : 1.05;
          b.vx += nx * hit * k; b.vz += nz * hit * k;
          if (sp > 2.6) { if (b.tip < 0.2) b.dir = Math.atan2(nx, nz); b.vy = Math.min(5, hit * 0.24); b.spin = Math.max(b.spin, 1.5 + hit * 0.5); if (this.quiet < 0 && !fly) { this.quiet = 0.09; audio.play('bump', Math.min(0.5, 0.12 + hit * 0.03)); } }
        }
      }
      if (!b.awake) continue;
      moved = true;
      const lying = b.tip > 0.5, u = b.x + b.vx * dt, w = b.z + b.vz * dt, q = g.world.collision.resolve(u, w, b.y + 0.05, b.y + 0.6, R[b.kind], 0.2);
      if (q.hx || q.hz) { const l = Math.hypot(q.hx, q.hz) || 1, d = (b.vx * q.hx + b.vz * q.hz) / l; if (d < 0) { b.vx -= (1.4 * d * q.hx) / l; b.vz -= (1.4 * d * q.hz) / l; } }
      b.x = q.x; b.z = q.z;
      const f = g.world.surface(b.x, b.z), y = f.water ? f.y - 0.25 : f.y;
      b.vy -= 14 * dt; b.y += b.vy * dt;
      if (b.y <= y) { b.y = y; b.vy = b.vy < -1.6 ? -b.vy * 0.3 : 0; const k = Math.exp(-(lying ? 1.9 : 4.5) * dt); b.vx *= k; b.vz *= k; }
      if (b.spin > 0 || (b.tip > 0.45 && b.tip < 1.42)) { b.spin += (b.tip > 0.45 ? 7 : -7) * dt; b.tip += b.spin * dt; if (b.tip >= 1.42) { b.tip = 1.42; b.spin = 0; } else if (b.tip < 0) { b.tip = 0; b.spin = 0; } }
      if (lying) b.a += (Math.hypot(b.vx, b.vz) * dt) / H[b.kind];
      if (Math.hypot(b.vx, b.vz) < 0.06 && b.y === y && !b.spin && !near) { b.awake = false; b.vx = b.vz = 0; }
    }
    if (!moved) return;
    this.dirty = false;
    const n = [0, 0];
    this.all.sort((a, b) => (a.x - P.x) ** 2 + (a.z - P.z) ** 2 - (b.x - P.x) ** 2 - (b.z - P.z) ** 2);
    for (const b of this.all) {
      if (n[b.kind] >= MAX[b.kind]) continue;
      // It goes over the edge of its foot, toward `dir`.
      const s = Math.sin(b.dir), c = Math.cos(b.dir), r = R[b.kind] * Math.sin(b.tip);
      Q.setFromAxisAngle(A.set(c, 0, -s), b.tip); T.setFromAxisAngle(UP, b.a); Q.multiply(T);
      X.compose(A.set(b.x, b.y + r, b.z), Q, ONE);
      this.mesh[b.kind].setMatrixAt(n[b.kind]++, X);
    }
    this.mesh.forEach((m, k) => { m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; });
  }
}
const Q = new THREE.Quaternion(), T = new THREE.Quaternion(), A = new THREE.Vector3(), X = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);
