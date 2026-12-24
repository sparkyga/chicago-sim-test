import * as THREE from 'three';
import { lambert } from '../../render/materials';

/** A napkin: a sheet of points that fall, hold together and stay outside of a few round things, such as a head. */
const N = 15, SIZE = 0.54, GAP = SIZE / (N - 1), STEP = 1 / 120;
export interface Lump { at: THREE.Vector3; /** Half axes. */ r: THREE.Vector3; /** Turn of the thing. */ q: THREE.Quaternion }

const v = new THREE.Vector3(), iq = new THREE.Quaternion();
export class Napkin {
  readonly mesh: THREE.Mesh;
  private p = new Float32Array(N * N * 3); private was = new Float32Array(N * N * 3); private left = 0;
  private links: [number, number, number][] = [];
  /** Points that are held: where in the sheet (0 to 1 each way), and by what. */
  readonly pins: { i: number; at: THREE.Vector3; /** Goes with the first of the round things. */ on?: THREE.Vector3 }[] = [];
  lumps: Lump[] = [];
  /** Nothing lies lower than this. */
  floor = 0;

  constructor() {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, N - 1, N - 1), id = (i: number, j: number) => j * N + i;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const [a, b, l] of [[1, 0, 1], [0, 1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [2, 0, 2], [0, 2, 2]]) if (i + a < N && j + b >= 0 && j + b < N) this.links.push([id(i, j), id(i + a, j + b), l * GAP]);
    const m = lambert({ name: 'napkin', vHead: 'varying vec2 vN;', vBegin: 'vN = uv;', fHead: 'varying vec2 vN;',
      color: `vec2 e = min(vN, 1.0 - vN), s = step(vec2(0.07), e) * step(e, vec2(0.105)) + step(vec2(0.135), e) * step(e, vec2(0.15)); vec2 th = sin(vN * 620.0);
        vec3 c = mix(vec3(0.86, 0.83, 0.76), vec3(0.42, 0.05, 0.06), 0.82 * max(s.x, s.y)); diffuseColor.rgb = c * (0.97 + 0.03 * th.x * th.y) * (0.74 + 0.34 * n.y * step(0.0, n.y) + 0.12 * n.x);` }, { side: THREE.DoubleSide });
    m.userData.own = true; (g.getAttribute('position') as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.name = 'napkin';
  }
  /** The number of the point at this place of the sheet. */
  static point(u: number, w: number) { return Math.round(w * (N - 1)) * N + Math.round(u * (N - 1)); }

  /** Hang it from two hands. */
  spread(a: THREE.Vector3, b: THREE.Vector3) {
    this.pins.length = 0; this.pins.push({ i: Napkin.point(0.12, 0), at: a }, { i: Napkin.point(0.88, 0), at: b });
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { v.copy(a).lerp(b, i / (N - 1)); const o = (j * N + i) * 3; this.p[o] = this.was[o] = v.x + 0.004 * Math.sin(i * 2.1 + j); this.p[o + 1] = this.was[o + 1] = v.y - j * GAP * 0.4; this.p[o + 2] = this.was[o + 2] = v.z; }
    this.left = 0; this.mesh.visible = true;
  }
  /** What lies on the first of the round things stays there from now on, held by five threads around its top. Gives the point that is highest. */
  stick() {
    const L = this.lumps[0], n = this.p.length / 3; let top = 0, far = 1e9; this.pins.length = 0; iq.copy(L.q).invert();
    for (let i = 0; i < n; i++) { this.get(i, v); const d = Math.hypot(v.x - L.at.x, v.z - L.at.z); if (d < far) { far = d; top = i; } }
    const c = Math.min(N - 3, Math.max(2, top % N)), r = Math.min(N - 3, Math.max(2, Math.floor(top / N)));
    for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const i = (r + b) * N + c + a, on = this.get(i, new THREE.Vector3()).sub(L.at).applyQuaternion(iq); on.y = Math.max(on.y, L.r.y * 0.6); on.multiplyScalar(1 / Math.hypot(on.x / L.r.x, on.y / L.r.y, on.z / L.r.z)); this.pins.push({ i, at: new THREE.Vector3(), on }); }
    return r * N + c;
  }
  hide() { this.mesh.visible = false; this.pins.length = 0; }
  /** Where a point is now. */
  get(i: number, o: THREE.Vector3) { return o.fromArray(this.p, i * 3); }

  update(dt: number) {
    if (!this.mesh.visible) return;
    for (const q of this.pins) if (q.on) q.at.copy(q.on).applyQuaternion(this.lumps[0].q).add(this.lumps[0].at);
    this.left = Math.min(0.1, this.left + dt);
    for (; this.left >= STEP; this.left -= STEP) this.step();
    const a = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute; (a.array as Float32Array).set(this.p); a.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
  private step() {
    const { p, was, links, pins } = this, fall = 9.8 * STEP * STEP;
    for (let i = 0; i < p.length; i++) { const x = p[i], d = (x - was[i]) * 0.985; was[i] = x; p[i] = x + Math.max(-0.05, Math.min(0.05, d)) - (i % 3 === 1 ? fall : 0); }
    for (let k = 0; k < 5; k++) {
      for (const [a, b, l] of links) { const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = ((d - l) / d) * (l > 1.9 * GAP ? 0.09 : 0.48); p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f; p[j] -= x * f; p[j + 1] -= y * f; p[j + 2] -= z * f; }
      for (const q of pins) { const o = q.i * 3; p[o] = q.at.x; p[o + 1] = q.at.y; p[o + 2] = q.at.z; }
      if (k % 2 === 0) this.out();
    }
  }
  /** Out of what is round, and it does not slide there. */
  private out() {
    const { p, was } = this;
    for (const L of this.lumps) {
      iq.copy(L.q).invert(); const big = Math.max(L.r.x, L.r.y, L.r.z) + 0.02;
      for (let i = 0; i < p.length; i += 3) {
        v.set(p[i] - L.at.x, p[i + 1] - L.at.y, p[i + 2] - L.at.z); if (v.lengthSq() > big * big) continue;
        v.applyQuaternion(iq); const k = Math.sqrt((v.x / L.r.x) ** 2 + (v.y / L.r.y) ** 2 + (v.z / L.r.z) ** 2); if (k >= 1 || k < 1e-4) continue;
        v.multiplyScalar(1 / k).applyQuaternion(L.q); p[i] = L.at.x + v.x; p[i + 1] = L.at.y + v.y; p[i + 2] = L.at.z + v.z;
        for (let e = 0; e < 3; e++) was[i + e] += (p[i + e] - was[i + e]) * 0.55;
      }
    }
    for (let i = 1; i < p.length; i += 3) if (p[i] < this.floor) p[i] = this.floor;
  }
}
