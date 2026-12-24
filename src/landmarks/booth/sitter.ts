import type * as THREE from 'three';
import { dress } from '../../anim/body';
import { Body } from '../../anim/rig';
import { Bend, bent, JOINTS, PARTS } from '../../anim/skin';
import { cloth, fingers, pose as solve, type Pose } from '../../anim/solve';
import type { Look } from '../../core/save';
import { type Gray, grayMap, graysOf, type Solid } from './lens';

const bit = (p: (typeof PARTS)[number]) => 1 << PARTS.indexOf(p);
const LIDS = bit('lids'), EYES = bit('eyes');

/** A body in its clothes that keeps still for a picture: the same skin the player wears in the world, bent once by hand instead of by the graphics card. */
export class Sitter {
  readonly body = new Body();
  private bend = new Bend(JOINTS);
  private flaps = new Float32Array(6);
  constructor(readonly parts: { geometry: THREE.BufferGeometry; map?: Gray }[], private hide = LIDS) {}

  /** Into this pose, and off to the lens. `shut`: caught with their eyes closed. */
  hold(p: Pose, o: { shut?: boolean; floor?: number | null } = {}): Solid[] {
    solve(this.body, p, o.floor ?? null);
    for (const i of [0, 1] as const) fingers(this.bend, i, p.grip?.[i] ?? (p.bar?.[i] ? 0.92 : p.palm?.[i] ? 0.08 : 0.27), p.point?.[i] ?? 0, p.thumb?.[i] ?? 0);
    cloth(this.bend, this.body, this.flaps, 0); this.bend.set(this.body);
    const hide = this.hide & ~(LIDS | EYES) | (o.shut ? EYES : LIDS);
    return this.parts.map(({ geometry: g, map }) => {
      const b = bent(g, this.bend.data, 0, hide), I = g.getIndex()!.array, uv = g.getAttribute('uv');
      return { P: b.P, N: b.N, G: graysOf(g), I, uv: uv?.array, map: map && { ...map }, flat: !!map };
    });
  }
  /** Column by column, for things that hang on a bone. */
  bone(i: number): number[] {
    const { p, w } = this.body, x = w[i * 4], y = w[i * 4 + 1], z = w[i * 4 + 2], q = w[i * 4 + 3], o = i * 3;
    return [1 - 2 * (y * y + z * z), 2 * (x * y + z * q), 2 * (x * z - y * q), 0, 2 * (x * y - z * q), 1 - 2 * (x * x + z * z), 2 * (y * z + x * q), 0, 2 * (x * z + y * q), 2 * (y * z - x * q), 1 - 2 * (x * x + y * y), 0, p[o], p[o + 1], p[o + 2], 1];
  }
  dispose() { for (const p of this.parts) p.geometry.dispose(); }
}

/** Upside down, as pictures on shirts are kept. */
const turned = (m: Gray | undefined): Gray | undefined => { if (!m) return m; const g = new Float32Array(m.g.length), a = new Float32Array(m.g.length); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { g[y * m.w + x] = m.g[(m.h - 1 - y) * m.w + x]; a[y * m.w + x] = m.a![(m.h - 1 - y) * m.w + x]; } return { ...m, g, a }; };
/** Somebody dressed from the Look tab. */
export function dressed(look: Look, hide = 0) {
  const { geometry, print } = dress(look), parts: { geometry: THREE.BufferGeometry; map?: Gray }[] = [{ geometry }];
  if (print) { const map = turned(grayMap(print.map.image as HTMLCanvasElement)); if (map) parts.push({ geometry: print.geometry, map }); else print.geometry.dispose(); }
  return new Sitter(parts, hide);
}
