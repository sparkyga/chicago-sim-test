import * as THREE from 'three';
import { M, solid } from '../game/art';
import { Shape } from '../world/build/shape';

/** Small things in the hands of people who are only there. All of one kind in a crowd are one draw call, and there is none while nobody close by has one.
 *  In the frame of a hand: it hangs along -y with the thumb toward +x; the right palm looks along -z, the left one along +z. */
const THINGS = {
  phone: { hand: 0, max: 14, draw(S: Shape) { const y = -0.088, z = -0.034; S.box(0.004, y, z, 0.074, 0.15, 0.0085, 0x1b1d20, M.GLOSS); S.quad([-0.029, y - 0.068, z - 0.0048], [-0.029, y + 0.068, z - 0.0048], [0.037, y + 0.068, z - 0.0048], [0.037, y - 0.068, z - 0.0048], 0xbfe3f2, M.LIT); } },
  /** Open on the palm of the left hand. */
  book: { hand: 1, max: 8, draw(S: Shape) {
    for (const k of [1, -1]) { const x0 = 0.012, x1 = x0 + 0.108 * k, y0 = -0.17, y1 = -0.01; for (const [lift, c, i] of [[0, 0x54708a, 0], [0.012, 0xf3ecdc, 0.006]] as const) { const P = [[x0, y0 + i, 0.03 + lift], [x1 - i * k, y0 + i, 0.05 + lift], [x1 - i * k, y1 - i, 0.05 + lift], [x0, y1 - i, 0.03 + lift]]; S.quad(P[0], P[1], P[2], P[3], c, 0, true); } }
    for (let i = 0; i < 7; i++) for (const k of [1, -1]) S.box(0.012 + 0.055 * k, -0.034 - i * 0.018, 0.054, 0.07, 0.003, 0.0015, 0x9a958a);
  } },
  /** A newspaper, spread over the head by the right hand that lies under it. */
  paper: { hand: 0, max: 6, draw(S: Shape) {
    for (const k of [1, -1]) { const P = [[0, -0.27, -0.036], [0.19 * k, -0.27, -0.012], [0.19 * k, 0.17, -0.012], [0, 0.17, -0.036]]; S.quad(P[0], P[1], P[2], P[3], 0xe6e2d6, 0, true); }
    for (let i = 0; i < 6; i++) for (const k of [1, -1]) S.box(0.095 * k, 0.13 - i * 0.062, -0.027, 0.13, i ? 0.03 : 0.018, 0.002, i ? 0xb9b5a9 : 0x55534e);
  } },
  /** Popcorn, in the left fist. */
  corn: { hand: 1, max: 8, draw(S: Shape) {
    const x = 0.0, y = -0.075, z = 0.045; S.tube([[x - 0.07, y, z], [x + 0.075, y, z]], [0.04, 0.056], 10, 0xe9e4d8); S.tube([[x - 0.045, y, z], [x + 0.03, y, z]], [0.0455, 0.053], 10, 0xb5342c, 0, false);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.012 + 0.0035 * i : 0; S.ball(x + 0.08 + 0.008 * (i % 2), y + r * Math.cos(a), z + r * Math.sin(a), 0.014, 0.013, 0.014, 5, i % 3 ? 0xf6ecc8 : 0xeed78e); }
  } },
} satisfies Record<string, { hand: 0 | 1; max: number; draw: (S: Shape) => void }>;
export type Prop = keyof typeof THINGS;
export const PROPS = Object.keys(THINGS) as Prop[], handOf = (p: Prop) => THINGS[p].hand as 0 | 1;

const drawn = new Map<Prop, THREE.Mesh>();
/** What the hands of one crowd hold. */
export class Held {
  private sets = new Map<Prop, THREE.InstancedMesh>();
  constructor(private root: THREE.Group) {}
  begin() { for (const s of this.sets.values()) s.count = 0; }
  put(p: Prop, m: THREE.Matrix4) {
    let s = this.sets.get(p);
    if (!s) {
      let one = drawn.get(p); if (!one) { const S = new Shape(); THINGS[p].draw(S); drawn.set(p, (one = solid(S))); }
      s = new THREE.InstancedMesh(one.geometry, one.material, THINGS[p].max); s.instanceMatrix.setUsage(THREE.DynamicDrawUsage); s.frustumCulled = false; s.castShadow = false; s.receiveShadow = true; s.count = 0; s.name = p;
      this.sets.set(p, s); this.root.add(s);
    }
    if (s.count < THINGS[p].max) s.setMatrixAt(s.count++, m);
  }
  end() { for (const s of this.sets.values()) { s.visible = s.count > 0; if (s.count) { s.instanceMatrix.clearUpdateRanges(); s.instanceMatrix.addUpdateRange(0, s.count * 16); s.instanceMatrix.needsUpdate = true; } } }
  dispose() { for (const s of this.sets.values()) { s.removeFromParent(); s.dispose(); } this.sets.clear(); }
}
