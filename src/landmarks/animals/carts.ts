import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import type { Solids } from '../../world/collision';
import type { Land } from './land';

/** A wheeled cart. `yaw` is the angle its front points to, as in Shape: 0 east, a quarter turn north. */
export interface Cart { x: number; y: number; z: number; a: number; blue: boolean }
interface Row { carts: Cart[]; solids: Solids | null }

/** Side of the squares: one row of carts at most in each. */
export const YARD = 46;
const MAX = 90, GAP = 0.76;

/** The 96 gallon cart of the city, 1.1 m high: a tapered box, a lid that hangs over, a bar and two wheels at the back, two feet in front. */
function shape() {
  const S = new Shape(), ink = 0xffffff, dark = 0x191b1d, x0 = -0.24, x1 = 0.23, X0 = -0.33, X1 = 0.33, y0 = 0.09, w = 0.225, W = 0.295, back = 1.05, front = 0.975;
  const side = (s: number) => { const a = [x1, y0, w * s], b = [x0, y0, w * s], c = [X0, back, W * s], d = [X1, front, W * s]; if (s > 0) S.quad(b, a, d, c, ink, 255); else S.quad(a, b, c, d, ink, 255); };
  side(1); side(-1);
  S.quad([x1, y0, w], [x1, y0, -w], [X1, front, -W], [X1, front, W], ink, 255);
  S.quad([x0, y0, -w], [x0, y0, w], [X0, back, W], [X0, back, -W], ink, 255);
  // The lid falls towards the front.
  const lid = (x: number, y: number, z: number) => [x, y, z], h = 0.055, L = W + 0.025;
  S.quad(lid(-0.36, 1.08, L), lid(0.375, 1.0, L), lid(0.375, 1.0, -L), lid(-0.36, 1.08, -L), ink, 255);
  S.quad(lid(0.375, 1.0 - h, L), lid(0.375, 1.0 - h, -L), lid(0.375, 1.0, -L), lid(0.375, 1.0, L), ink, 255);
  S.quad(lid(-0.36, 1.08 - h, L), lid(0.375, 1.0 - h, L), lid(0.375, 1.0, L), lid(-0.36, 1.08, L), ink, 255);
  S.quad(lid(0.375, 1.0 - h, -L), lid(-0.36, 1.08 - h, -L), lid(-0.36, 1.08, -L), lid(0.375, 1.0, -L), ink, 255);
  S.quad(lid(-0.36, 1.08 - h, -L), lid(-0.36, 1.08 - h, L), lid(-0.36, 1.08, L), lid(-0.36, 1.08, -L), ink, 255);
  S.box(-0.41, 0.985, 0, 0.035, 0.035, 0.5, dark, 0, 'lr');
  for (const s of [1, -1]) S.box(0.185, 0.04, 0.165 * s, 0.07, 0.1, 0.09, dark, 0, 'tb'); // it stands on two feet in front, with room for a rat between them
  for (const s of [1, -1]) {
    const n = 8, r = 0.125, z = 0.235 * s, t = z + 0.055 * s, at = (i: number, q: number) => [-0.27 + Math.cos((i / n) * Math.PI * 2) * r, r + Math.sin((i / n) * Math.PI * 2) * r, q];
    for (let i = 0; i < n; i++) if (s > 0) S.quad(at(i, z), at(i, t), at(i + 1, t), at(i + 1, z), dark); else S.quad(at(i + 1, z), at(i + 1, t), at(i, t), at(i, z), dark);
    for (let i = 1; i + 2 < n; i += 2) if (s > 0) S.quad(at(0, t), at(i, t), at(i + 1, t), at(i + 2, t), dark); else S.quad(at(i + 2, t), at(i + 1, t), at(i, t), at(0, t), dark);
  }
  return geometry(S.done());
}

/** Black and blue carts along the walls of the alleys. Always in the same places, by day and by night, and solid. This is where the rats live. */
export class Carts {
  readonly mesh: THREE.InstancedMesh;
  private rows = new Map<string, Row>();
  private stale = false; private age = 0;
  private made = 0;
  n = 0;

  constructor(private land: Land, private dice: (seed: number) => () => number) {
    this.mesh = new THREE.InstancedMesh(shape(), lambert({
      name: 'cart', vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;', vBegin: 'vCol = pcol;', fHead: 'varying vec4 vCol;',
      color: `vec3 c = pow(vCol.rgb, vec3(2.2)) * mix(vec3(1.0), diffuseColor.rgb, step(0.5, vCol.a));
        glow = skyAt(reflect(-V, n)) * (0.02 + 0.16 * pow(1.0 - max(dot(n, V), 0.0), 4.0));
        diffuseColor.rgb = weathered(c, n, w, 0.95);`,
    }), MAX);
    this.mesh.count = 0; this.mesh.visible = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** The carts of square (i, j). Asking for them puts them there. */
  at(i: number, j: number): Cart[] {
    const k = `${i}:${j}`;
    let r = this.rows.get(k);
    if (!r) {
      const { land } = this, carts = this.line(i, j), K = land.g.world.collision;
      this.rows.set(k, (r = { carts, solids: null }));
      if (carts.length) { K.add((r.solids = { prisms: [], segs: [], posts: carts.map((c) => ({ x: c.x, z: c.z, r: 0.35, y0: c.y - 0.3, y1: c.y + 1.08 })) })); this.stale = true; }
    }
    return r.carts;
  }

  /** Before the door of a garage, where a car wants to get out, or of a house? */
  private gate(x: number, z: number) {
    const c = this.land.g.world.chunkAt(x, z), G = c?.raw.gates; if (!c || !G) return false;
    for (let i = 0; i < c.doors.length; i += 4) { const dx = x - c.x0 - c.doors[i], dz = z - c.z0 - c.doors[i + 1]; if (dx * dx + dz * dz < 5.3) return true; }
    for (let i = 0; i < G.length; i += 5) { const dx = x - c.x0 - G[i], dz = z - c.z0 - G[i + 1], out = dx * G[i + 2] + dz * G[i + 3]; if (out > -0.5 && out < 5 && Math.abs(dz * G[i + 2] - dx * G[i + 3]) < G[i + 4] + 0.3) return true; }
    return false;
  }

  /** Two to five in a row with a wall right behind every one of them. */
  private line(i: number, j: number): Cart[] {
    const { land } = this, { g } = land, W = g.world, d = this.dice(Math.imul(i * 9157 + j, 2246822519) ^ 77), x = i * YARD, z = j * YARD;
    if (d() > 0.8) return [];
    for (let t = 0; t < 90; t++) {
      const px = x + 3 + d() * (YARD - 6), pz = z + 3 + d() * (YARD - 6), n = 2 + Math.floor(d() * d() * 4);
      if (land.cls(px, pz) !== C.ALLEY || !land.free(px, pz, 0.3)) continue;
      // Which way is the nearest wall?
      const y = land.ground(px, pz), p = W.collision.resolve(px, pz, y, y + 0.9, 3.2, 0.05), l = Math.hypot(p.hx, p.hz);
      if (l < 0.5) continue;
      const nx = p.hx / l, nz = p.hz / l;
      let k = 0;
      while (k < 34 && !W.collision.blocked(px - nx * k * 0.1, pz - nz * k * 0.1, y + 0.4, y + 0.6)) k++;
      if (k >= 34) continue;
      const wx = px - nx * k * 0.1, wz = pz - nz * k * 0.1, out: Cart[] = [], s0 = d() < 0.5 ? 0 : 1;
      if (W.collision.near(wx, wz, 5, []).some((q) => q.style < 0 && !W.collision.moving.includes(q))) continue; // somebody built this one by hand
      for (let e = 0; e < n; e++) {
        const o = (e - (n - 1) / 2) * GAP + (d() - 0.5) * 0.08, cx = wx + nx * 0.53 - nz * o, cz = wz + nz * 0.53 + nx * o, cy = land.ground(cx, cz);
        if (Math.abs(cy - y) > 0.25 || this.gate(cx, cz) || !land.free(cx, cz, 0.36) || !W.collision.blocked(cx - nx * 0.72, cz - nz * 0.72, y + 0.4, y + 0.6)) { if (out.length) break; else continue; }
        out.push({ x: cx, y: cy, z: cz, a: Math.atan2(-nz, nx) + (d() - 0.5) * 0.22, blue: (e + s0) % 3 === 1 });
      }
      if (out.length > 1) return out;
    }
    return [];
  }

  /** Keep the squares within reach furnished. */
  update(x: number, z: number, reach: number, ms: number) {
    const { rows, land } = this, W = land.g.world, t0 = performance.now(), R = reach + YARD;
    if (this.made++ % 30 === 0) for (const [k, r] of rows) { const [i, j] = k.split(':').map(Number); if (Math.hypot((i + 0.5) * YARD - x, (j + 0.5) * YARD - z) > R + YARD) { if (r.solids) { W.collision.remove(r.solids); this.stale = true; } rows.delete(k); } }
    for (let i = Math.floor((x - reach) / YARD); i <= Math.floor((x + reach) / YARD); i++) for (let j = Math.floor((z - reach) / YARD); j <= Math.floor((z + reach) / YARD); j++) {
      const cx = (i + 0.5) * YARD, cz = (j + 0.5) * YARD;
      if (rows.has(`${i}:${j}`) || Math.hypot(cx - x, cz - z) > reach || !W.isReady(cx, cz, YARD * 0.75)) continue;
      if (performance.now() - t0 > ms) break;
      this.at(i, j);
    }
    if (this.age !== land.age) { this.age = land.age; this.stale = true; } // more is known about the ground they stand on
    if (this.stale) this.fill();
  }
  clear() { for (const r of this.rows.values()) if (r.solids) this.land.g.world.collision.remove(r.solids); this.rows.clear(); this.stale = true; }

  private fill() {
    const m = new THREE.Matrix4(), black = new THREE.Color(0x2b2e31), blue = new THREE.Color(0x2a5c9e), { mesh } = this;
    this.stale = false; this.n = 0;
    for (const r of this.rows.values()) for (const c of r.carts) if (this.n < MAX) { c.y = this.land.ground(c.x, c.z); mesh.setMatrixAt(this.n, m.makeRotationY(c.a).setPosition(c.x, c.y, c.z)); mesh.setColorAt(this.n++, c.blue ? blue : black); }
    mesh.count = this.n; mesh.visible = this.n > 0;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}
