import * as THREE from 'three';
import { M } from '../game/art';
import { propMaterial } from './materials';
import { Shape } from '../world/build/shape';

/** Small things in the hands of people who are only there. All of them in a crowd are one draw call, and there is none while nobody close by has one.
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
  /** A paper cup with a lid. */
  cup: { hand: 0, max: 10, draw(S: Shape) { const y = -0.066, z = -0.036; S.tube([[-0.058, y, z], [0.05, y, z]], [0.027, 0.037], 9, 0xf1ece0); S.tube([[-0.03, y, z], [0.018, y, z]], [0.0325, 0.0365], 9, 0x8a6a4a, 0, false); S.tube([[0.05, y, z], [0.057, y, z], [0.064, y, z]], [0.0395, 0.0395, 0.034], 9, 0x33302c); } },
  /** Umbrellas, a dark one and a red one. These are seen from as far away as people are. */
  brolly: { hand: 0, max: 20, draw: (S: Shape) => brolly(S, 0x2b3038, 0x343a44) }, redbrolly: { hand: 0, max: 10, draw: (S: Shape) => brolly(S, 0x8f3430, 0x9f3f38) },
  /** In paper, upright in the fist. */
  flowers: { hand: 0, max: 3, draw(S: Shape) { const y = -0.066, z = -0.036; S.tube([[-0.13, y, z], [0.02, y, z], [0.17, y, z]], [0.018, 0.03, 0.1], 7, 0xe9e2d0, 0, false); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = i ? 0.035 + 0.006 * i : 0; S.ball(0.19 + 0.014 * (i % 3), y + r * Math.cos(a), z + r * Math.sin(a), 0.034, 0.034, 0.034, 5, [0xd9536a, 0xf0c94a, 0xf3efe4, 0xb565a7][i % 4]); } for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; S.ball(0.165, y + 0.09 * Math.cos(a), z + 0.09 * Math.sin(a), 0.05, 0.02, 0.02, 4, 0x4f7d48); } } },
  /** Flat on the palms: the right one lies under its right half. */
  pizza: { hand: 0, max: 2, draw(S: Shape) { S.box(0.1, -0.075, -0.05, 0.38, 0.38, 0.045, 0xd8c9a8); S.box(0.1, -0.075, -0.0735, 0.2, 0.2, 0.002, 0xb5342c); } },
  cone: { hand: 0, max: 3, draw(S: Shape) { const y = -0.066, z = -0.036; S.tube([[-0.07, y, z], [0.055, y, z]], [0.004, 0.028], 7, 0xc98f4e); S.ball(0.075, y, z, 0.034, 0.036, 0.036, 6, 0xf3dfe0); S.ball(0.115, y, z, 0.028, 0.03, 0.03, 6, 0x7a4a34); } },
  /** On two wheels behind its owner, at the end of its handle. */
  case: { hand: 0, max: 2, draw(S: Shape) { const y = -0.066, z = -0.036; for (const k of [1, -1]) S.tube([[-0.02, y + 0.07 * k, z], [-0.46, y + 0.07 * k, z]], [0.007, 0.007], 4, 0x9aa0a4); S.box(-0.01, y, z, 0.025, 0.17, 0.022, 0x26282b); S.box(-0.7, y, z, 0.5, 0.34, 0.21, 0x2f5a63); S.box(-0.7, y, z + 0.107, 0.42, 0.26, 0.01, 0x274c54); for (const k of [1, -1]) S.box(-0.965, y + 0.13 * k, z - 0.06, 0.06, 0.03, 0.06, 0x1d1e20); } },
} satisfies Record<string, { hand: 0 | 1; max: number; draw: (S: Shape) => void }>;
/** The stick runs along +x, up when the fist is upright. */
function brolly(S: Shape, a: number, b: number) {
  const y = -0.066, z = -0.036, n = 8, at = (x: number, r: number, i: number) => { const w = ((i + 0.5) / n) * Math.PI * 2; return [x, y + r * Math.cos(w), z + r * Math.sin(w)]; };
  S.tube([[-0.1, y, z], [0.94, y, z]], [0.011, 0.009], 5, 0x77716a); S.tube([[-0.13, y, z], [-0.05, y, z]], [0.013, 0.012], 6, 0x2a2522);
  for (let i = 0; i < n; i++) { const c = i % 2 ? a : b; S.quad(at(0.9, 0.004, i), at(0.9, 0.004, i + 1), at(0.835, 0.3, i + 1), at(0.835, 0.3, i), c, 0, true); S.quad(at(0.835, 0.3, i), at(0.835, 0.3, i + 1), at(0.705, 0.54, i + 1), at(0.705, 0.54, i), c, 0, true); }
}
/** Props that stay in the picture when their owner is too far away for a hand of their own. */
export const FAR_PROPS = new Set<string>(['brolly', 'redbrolly']);
export type Prop = keyof typeof THINGS;
export const PROPS = Object.keys(THINGS) as Prop[], handOf = (p: Prop) => THINGS[p].hand as 0 | 1;

const HANDS = 40;
/** All kinds are in one geometry, and of each thing the corners of the others are folded away: `part` is the kind of a corner, `which` that of the thing. */
const HELD = propMaterial(false, { name: 'held', head: 'attribute float part;\nattribute float which;\nvec3 pv, nv;', call: 'pv = abs(part - which) < 0.5 ? position : vec3(0.0); nv = normal;', uniforms: {} });
const shapes = new Map<Prop, ReturnType<Shape['done']>>();
/** What the hands of one crowd hold: all of it, whatever it is, in one draw call. */
export class Held {
  /** Only the kinds that this crowd has had so far. */
  private kinds: Prop[] = []; private many: number[] = []; private which = new THREE.InstancedBufferAttribute(new Float32Array(HANDS), 1).setUsage(THREE.DynamicDrawUsage);
  mesh: THREE.InstancedMesh | null = null;
  constructor(private root: THREE.Group) {}
  /** One geometry for these kinds and all before them. */
  add(...more: Prop[]) {
    for (const p of more) if (!this.kinds.includes(p)) { this.kinds.push(p); this.many.push(0); if (!shapes.has(p)) { const S = new Shape(); THINGS[p].draw(S); shapes.set(p, S.done()); } }
    const all = this.kinds.map((p) => shapes.get(p)!), v = all.reduce((a, q) => a + q.pos.length / 3, 0), n = all.reduce((a, q) => a + q.idx.length, 0), g = new THREE.BufferGeometry();
    const pos = new Float32Array(v * 3), nrm = new Int8Array(v * 4), col = new Uint8Array(v * 4), part = new Float32Array(v), idx = new Uint16Array(n); let a = 0, b = 0;
    all.forEach((q, k) => { const c = q.pos.length / 3; pos.set(q.pos, a * 3); nrm.set(q.nrm, a * 4); col.set(q.col, a * 4); part.fill(k, a, a + c); for (let i = 0; i < q.idx.length; i++) idx[b + i] = q.idx[i] + a; a += c; b += q.idx.length; });
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('part', new THREE.BufferAttribute(part, 1)); g.setAttribute('which', this.which); g.setIndex(new THREE.BufferAttribute(idx, 1));
    if (this.mesh) { this.mesh.geometry.dispose(); this.mesh.geometry = g; return this.mesh; }
    const m = (this.mesh = new THREE.InstancedMesh(g, HELD, HANDS)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = m.castShadow = m.visible = false; m.receiveShadow = true; m.count = 0; m.name = 'held'; this.root.add(m); return m;
  }
  begin() { if (this.mesh) this.mesh.count = 0; this.many.fill(0); }
  put(p: Prop, o: THREE.Matrix4) {
    let k = this.kinds.indexOf(p); if (k < 0) { this.add(p); k = this.kinds.length - 1; }
    const m = this.mesh!; if (m.count >= HANDS || this.many[k] >= THINGS[p].max) return;
    this.many[k]++; this.which.array[m.count] = k; m.setMatrixAt(m.count++, o);
  }
  end() {
    const m = this.mesh; if (!m) return; m.visible = m.count > 0; if (!m.count) return;
    for (const [q, n] of [[m.instanceMatrix, 16], [this.which, 1]] as const) { q.clearUpdateRanges(); q.addUpdateRange(0, m.count * n); q.needsUpdate = true; }
  }
  dispose() { const m = this.mesh; if (m) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } this.mesh = null; this.kinds.length = this.many.length = 0; }
}
