import * as THREE from 'three';
import { lambert, U } from '../../render/materials';
import { PLOW } from './rigs';
import type { Car } from './traffic';

/** Points of a lane, one every so many metres, for so many plows at a time. Seconds until snow and tires have closed it again. */
const N = 150, STEP = 2.4, PLOWS = 2, LAST = 170;

/** The lane a plow has cleared: wet asphalt behind the blade with what it leaves lying, snowed in again after a few minutes. */
export class Plowed {
  readonly mesh: THREE.Mesh;
  private pos = new Float32Array(N * PLOWS * 2 * 3); private at = new Float32Array(N * PLOWS * 2 * 3);
  private lanes = Array.from({ length: PLOWS }, () => ({ id: -1, next: 0, x: 0, z: 0, s: 0, t: -1e9 }));
  constructor() {
    const g = new THREE.BufferGeometry(), idx: number[] = [], nrm = new Float32Array(this.pos.length);
    for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
    for (let l = 0; l < PLOWS; l++) for (let i = 0; i < N; i++) { const a = (l * N + i) * 2, b = (l * N + ((i + 1) % N)) * 2; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('lane', new THREE.BufferAttribute(this.at, 3)); g.setIndex(idx);
    this.at.fill(-1e6);
    const m = lambert({
      name: 'street-plowed', vHead: 'attribute vec3 lane; varying vec3 vLane;', vBegin: 'vLane = lane;', fHead: 'varying vec3 vLane;', // across from -1 to 1, metres along, and when
      color: `float age = uTime - vLane.z, wob = vnoise(vec2(vLane.y * 0.9, vLane.x * 2.0)) - 0.5, e = abs(vLane.x) + 0.16 * wob, rows = vnoise(vec2(vLane.x * 11.0, vLane.y * 0.16)) * 0.65 + vnoise(w * 2.6) * 0.35, old = smoothstep(25.0, ${LAST}.0, age);
        float white = 0.85 * smoothstep(0.66 - 0.5 * old, 0.86 - 0.3 * old, rows);
        diffuseColor.rgb = mix(vec3(0.060, 0.063, 0.068), vec3(0.62, 0.65, 0.69), white); glow = skyAt(reflect(-V, n)) * 0.05 * (1.0 - white);
        diffuseColor.a = (1.0 - smoothstep(0.78, 1.0, e)) * smoothstep(0.0, 0.5, age) * (1.0 - smoothstep(${LAST}.0 * 0.5, ${LAST}.0, age)) * smoothstep(0.1, 0.4, uSnow) * 0.94; if (diffuseColor.a < 0.01) discard;`,
    }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    this.mesh = new THREE.Mesh(g, m); this.mesh.name = 'plowed'; this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.visible = false; this.mesh.renderOrder = 1;
  }
  private put(l: number, i: number, x: number, y: number, z: number, hx: number, hz: number, s: number, t: number) {
    // From the curb side of the blade to the middle of the street.
    for (const [k, o] of [[0, -1.65], [1, 1.95]]) { const v = ((l * N + i) * 2 + k) * 3; this.pos[v] = x - hz * o; this.pos[v + 1] = y + 0.015; this.pos[v + 2] = z + hx * o; this.at[v] = k * 2 - 1; this.at[v + 1] = s; this.at[v + 2] = t; }
  }
  /** Once a frame, with everybody who drives. */
  update(cars: readonly Car[]) {
    const now = U.uTime.value; let new_ = false, any = false;
    for (const c of cars) {
      if (c.job !== PLOW || U.uSnow.value < 0.1) continue;
      let l = this.lanes.findIndex((q) => q.id === c.id);
      const x = c.x + c.hx * 3.1, z = c.z + c.hz * 3.1, y = c.y + Math.tan(c.pitch) * 3.1;
      if (l < 0) { l = this.lanes.reduce((b, q, i) => (q.t < this.lanes[b].t ? i : b), 0); const L = this.lanes[l]; L.id = c.id; L.x = x; L.z = z; L.t = now; this.put(l, L.next, x, y, z, c.hx, c.hz, L.s, -1e6); L.next = (L.next + 1) % N; continue; } // a new one begins with an end nobody sees
      const L = this.lanes[l], d = Math.hypot(x - L.x, z - L.z); if (d < STEP) continue;
      if (d > 12) { L.id = -1; continue; }
      L.s += d; L.x = x; L.z = z; L.t = now; this.put(l, L.next, x, y, z, c.hx, c.hz, L.s, now); L.next = (L.next + 1) % N;
      this.put(l, L.next, x, y, z, c.hx, c.hz, L.s, -1e6); // nothing from here to where the ring of points began
      new_ = true;
    }
    for (const L of this.lanes) if (now - L.t < LAST) any = true;
    this.mesh.visible = any && U.uSnow.value > 0.1;
    if (new_) for (const k of ['position', 'lane']) this.mesh.geometry.getAttribute(k).needsUpdate = true;
  }
  /** The player is somewhere else now. */
  clear() { this.at.fill(-1e6); for (const L of this.lanes) { L.id = -1; L.t = -1e9; } this.mesh.visible = false; this.mesh.geometry.getAttribute('lane').needsUpdate = true; }
}
