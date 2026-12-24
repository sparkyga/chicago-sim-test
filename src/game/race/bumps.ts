import * as THREE from 'three';
import { PACE, rollerMaterial, U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { M, solid } from '../art';

/** What lies on the water of a course and lifts a boat: floating ramps, driven up along `yaw`, and a field of steep waves that roll toward `yaw`. */
export interface Ramp { x: number; z: number; yaw: number; /** Length, width, height of the high end. */ l: number; w: number; h: number }
export interface Swell { x: number; z: number; yaw: number; /** Half the size along and across. */ l: number; w: number; /** Height from trough to crest, and from crest to crest. */ h: number; every: number }
/** A fat striped tube across the way, `yaw` being the way over it. Hop, or it takes the speed away. */
export interface Boom { x: number; z: number; yaw: number; w: number }
/** One field of waves at most: the water is drawn by the graphics card, and it knows only one. */
export interface Bumps { ramps?: Ramp[]; swell?: Swell; booms?: Boom[] }
/** How high a hull has to be over the water to clear a boom, and half its thickness. */
export const CLEAR = 0.28, THICK = 0.36;

/** Height of the ramp under a point, 0 beside it, and how steep it is. */
export function ramp(b: Bumps, x: number, z: number): [number, Ramp | null] {
  for (const r of b.ramps ?? []) { const s = Math.sin(r.yaw), c = Math.cos(r.yaw), dx = x - r.x, dz = z - r.z, u = (-s * dx - c * dz) / r.l + 0.5, v = Math.abs(c * dx - s * dz); if (u > 0 && u < 1 && v < r.w / 2 + 0.3) return [r.h * u ** 1.3, r]; }
  return [0, null];
}
/** The boom that a point crosses on its way from (x0, z0) to (x1, z1), or null. */
export function boom(b: Bumps, x0: number, z0: number, x1: number, z1: number): Boom | null {
  for (const r of b.booms ?? []) { const s = Math.sin(r.yaw), c = Math.cos(r.yaw), u = (x: number, z: number) => -s * (x - r.x) - c * (z - r.z), a = u(x0, z0), e = u(x1, z1); if (a * e < 0 || (a === 0 && e !== 0)) { const k = a / (a - e), v = c * (x0 + (x1 - x0) * k - r.x) - s * (z0 + (z1 - z0) * k - r.z); if (Math.abs(v) < r.w / 2 + 0.4) return r; } }
  return null;
}
const fade = (k: number) => { const t = Math.max(0, Math.min(1, (1 - k) / 0.35)); return t * t * (3 - 2 * t); };
/** Height of the waves at a point and time. Never below the lake. The graphics card has the same formula: ROLLERS in render/materials.ts. */
export function swell(b: Bumps | null, x: number, z: number, t: number): number {
  const w = b?.swell; if (!w) return 0;
  const s = Math.sin(w.yaw), c = Math.cos(w.yaw), dx = x - w.x, dz = z - w.z, u = -s * dx - c * dz, v = c * dx - s * dz, f = fade(Math.abs(u) / w.l) * fade(Math.abs(v) / w.w);
  return f > 0 ? w.h * f * (0.5 + 0.5 * Math.sin(((u - t * PACE) * Math.PI * 2) / w.every + 0.5 * Math.sin(v * 0.13))) ** 1.4 : 0;
}

let water: THREE.Material | null = null;
/** The ramps and waves to look at. `clock` gives the time the waves are at. */
export function build(b: Bumps, y: number, clock: () => number): { root: THREE.Object3D; update: () => void; dispose: () => void } {
  const root = new THREE.Group(), S = new Shape(), w = b.swell;
  for (const r of b.ramps ?? []) {
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), p = (u: number, v: number, h: number) => [r.x - s * (u - 0.5) * r.l + c * v, y + h, r.z - c * (u - 0.5) * r.l - s * v], n = 12, half = r.w / 2, H = (u: number) => r.h * u ** 1.3 - 0.02;
    for (let i = 0; i < n; i++) {
      const a = i / n, e = (i + 1) / n, hot = i % 3 === 1;
      S.quad(p(a, half, H(a)), p(e, half, H(e)), p(e, -half, H(e)), p(a, -half, H(a)), hot ? 0xf2c230 : 0xe9e6dc, 0, true);
      for (const k of [half, -half]) S.quad(p(a, k, -0.4), p(e, k, -0.4), p(e, k, H(e)), p(a, k, H(a)), i % 2 ? 0xd9342b : 0xf6f3ea, 0, true);
    }
    S.quad(p(1, half, -0.4), p(1, -half, -0.4), p(1, -half, H(1)), p(1, half, H(1)), 0x24506e, M.BOARDS, true);
    for (const k of [half, -half]) S.tube([p(0, k, 0.05), p(0.5, k, 0.05), p(1, k, 0.05)], [0.34, 0.34, 0.34], 10, 0x2f6f9c, M.GLOSS);
  }
  for (const r of b.booms ?? []) {
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), at = (v: number) => [r.x + c * v, y + 0.12, r.z - s * v], n = Math.max(4, Math.round(r.w / 1.5) * 2);
    for (let i = 0; i < n; i++) S.tube([at(-r.w / 2 + (i * r.w) / n), at(-r.w / 2 + ((i + 1) * r.w) / n)], [THICK, THICK], 12, i % 2 ? 0xf6f3ea : 0xe0281c, M.GLOSS, i === 0 || i === n - 1);
    for (const v of [-r.w / 2, r.w / 2]) { const [x, h, z] = at(v); S.ball(x, h + 0.1, z, 0.62, 0.55, 0.62, 14, 0xf2c230, M.GLOSS); }
  }
  if (b.ramps?.length || b.booms?.length) { const m = solid(S); m.castShadow = m.receiveShadow = true; root.add(m); }
  if (w) {
    const g = new THREE.PlaneGeometry(w.w * 2, w.l * 2, Math.min(40, Math.ceil(w.w / 3.5)), Math.min(260, Math.ceil((w.l * 2) / (w.every / 11)))); g.rotateX(-Math.PI / 2);
    water ??= rollerMaterial(); water.userData.own = true; // it is kept for the next time
    const m = new THREE.Mesh(g, water); m.position.set(w.x, y, w.z); m.rotation.y = w.yaw; m.receiveShadow = true; m.frustumCulled = false; root.add(m);
    U.uSwA.value.set(w.x, w.z, Math.sin(w.yaw), Math.cos(w.yaw)); U.uSwB.value.set(w.l, w.w, w.h, (Math.PI * 2) / w.every);
  }
  return { root, update() { U.uSwT.value = clock(); }, dispose() { U.uSwB.value.z = 0; root.removeFromParent(); root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); } };
}
