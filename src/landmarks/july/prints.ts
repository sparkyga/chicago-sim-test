import * as THREE from 'three';
import { M } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { SWEPT } from '../lawn/kit';

const MANY = 36, LAST = 11, { cos, sin, PI, min, max } = Math;
/** A step of July in the snow: grass in the shape of a shoe, and a daisy. Or, in summer, one of January on the asphalt. It closes again behind whoever walks. */
function print(winter: boolean) {
  const S = new Shape(), rows = [[-0.15, 0.03], [-0.12, 0.05], [-0.05, 0.045], [0.03, 0.052], [0.1, 0.062], [0.15, 0.045], [0.17, 0.02]], g = winter ? [0xe9eff6, 0xdfe8f2] : [0x5d9a3c, 0x4c8733];
  for (let i = 1; i < rows.length; i++) { const [a, u] = rows[i - 1], [b, v] = rows[i]; S.quad([a, 0.012, u], [b, 0.012, v], [b, 0.012, -v], [a, 0.012, -u], g[i % 2], 0, true); }
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (!winter) for (let i = 0; i < 34; i++) { const x = -0.14 + r() * 0.29, z = (r() - 0.5) * 0.09, h = 0.035 + r() * 0.045, a = r() * PI, d = 0.006, l = (r() - 0.5) * 0.03; S.quad([x - cos(a) * d, 0.01, z - sin(a) * d], [x + cos(a) * d, 0.01, z + sin(a) * d], [x + l, h, z + l], [x + l, h, z + l], [0x6fb044, 0x5d9a3c, 0x82bf52][i % 3], M.FABRIC, true); }
  // The flower stands beside the ball of the foot: six petals, or six arms of ice.
  const X = 0.06, Z = 0.02, H = winter ? 0.02 : 0.1; if (!winter) S.tube([[X, 0.01, Z], [X + 0.004, H * 0.6, Z], [X, H, Z]], [0.0035, 0.003, 0.003], 4, 0x5d9a3c);
  const n = winter ? 6 : 9; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, w = winter ? 0.1 : 0.27, R = winter ? 0.05 : 0.036, p = (r0: number, da: number, y: number) => [X + cos(a + da) * r0, y, Z + sin(a + da) * r0]; S.quad(p(0.006, 0, H), p(R * 0.8, w, H + 0.003), p(R, 0, H + 0.001), p(R * 0.8, -w, H + 0.003), winter ? 0xbfe0f2 : 0xfbf8ee, 0, true); }
  if (!winter) S.ball(X, H + 0.003, Z, 0.012, 0.007, 0.012, 7, 0xf0b92c);
  return geometry(S.done());
}

export class Footsteps {
  private mesh: THREE.InstancedMesh | null = null; private left = new Float32Array(MANY); private at: { x: number; y: number; z: number; a: number; s: number }[] = []; private next = 0; private time = 0; private m = new THREE.Matrix4(); private q = new THREE.Quaternion();
  constructor(private scene: THREE.Object3D) {}
  get on() { return this.time > 0; }
  /** From now on, for so many seconds. */
  start(seconds: number, winter: boolean) { this.clear(); this.time = seconds; this.mesh = new THREE.InstancedMesh(print(winter), SWEPT, MANY); this.mesh.name = 'july-steps'; this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.count = MANY; this.m.makeScale(0, 0, 0); for (let i = 0; i < MANY; i++) this.mesh.setMatrixAt(i, this.m); this.scene.add(this.mesh); }
  step(foot: 0 | 1, x: number, y: number, z: number, a: number) { if (this.time <= 0 || !this.mesh) return; const i = this.next; this.next = (i + 1) % MANY; this.left[i] = LAST; this.at[i] = { x, y, z, a, s: foot ? -1 : 1 }; }
  update(dt: number) {
    if (!this.mesh || dt <= 0) return; this.time -= dt; let any = this.time > 0;
    for (let i = 0; i < MANY; i++) { if (this.left[i] <= 0) continue; any = true; const l = (this.left[i] -= dt), age = LAST - l, k = min(1, max(0, (age - 0.12) / 0.5)), e = k * k * (3 - 2 * k) * min(1, max(0, l / 2.5)), p = this.at[i]; this.m.compose(V.set(p.x, p.y, p.z), this.q.setFromAxisAngle(UP, p.a), SC.set(e, max(0.001, e * min(1, l / 3.5)), e * p.s)); this.mesh.setMatrixAt(i, this.m); }
    this.mesh.instanceMatrix.needsUpdate = true; if (!any) this.clear();
  }
  clear() { this.time = 0; this.left.fill(0); if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.dispose(); this.mesh = null; } }
}
const V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), SC = new THREE.Vector3();
