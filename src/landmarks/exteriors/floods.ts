import * as THREE from 'three';
import { paint } from '../../game/art';
import { U } from '../../render/materials';
import type { Kit, Place } from './kit';

/** A pool of light on a wall: its middle, its size, which way the wall faces, and the colour that is added there. Lamps above it shine down unless `up` is set; `round` is a spot. */
export interface Pool { x: number; y: number; z: number; w: number; h: number; a?: number; c?: number; up?: boolean; round?: boolean }

let map: THREE.Texture | null = null;
/** Two soft shapes side by side: a cone that starts bright at the top and widens as it falls, and a round spot. */
const texture = () => (map ??= Object.assign(paint(128, 64, (c) => {
  const im = c.createImageData(128, 64), ease = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
  for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) {
    const v = (j + 0.5) / 64, u = Math.abs(((i % 64) + 0.5) / 32 - 1), s = i < 64 ? ease((0.3 + 0.7 * v ** 0.6 - u) / 0.45) * ease(v / 0.06) * (1 - v) ** 1.5 : ease(1 - Math.hypot(u, v * 2 - 1)) ** 1.3, o = (j * 128 + i) * 4;
    im.data[o] = im.data[o + 1] = im.data[o + 2] = 255 * s; im.data[o + 3] = 255;
  }
  c.putImageData(im, 0, 0);
}), { colorSpace: THREE.SRGBColorSpace }));

const all = new WeakMap<Kit, { pos: number[]; uv: number[]; col: number[]; idx: number[]; g: THREE.BufferGeometry }>();
/** What lamps throw on the walls after dark. All pools of a group share one draw call, and that only at night. */
export function floods(k: Kit, p: Place, pools: Pool[]) {
  let b = all.get(k); const tint = new THREE.Color();
  if (!b) {
    all.set(k, (b = { pos: [], uv: [], col: [], idx: [], g: new THREE.BufferGeometry() }));
    const m = new THREE.Mesh(b.g, new THREE.MeshBasicMaterial({ map: texture(), vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    m.visible = false; m.renderOrder = 2; m.name = 'floods'; k.extra.push(m); k.each.push(() => { const e = U.uNight.value; m.visible = e > 0.05; m.material.opacity = e; });
  }
  for (const { x, y, z, w, h, a = 0, c = 0x8a6a42, up = false, round = false } of pools) {
    const s = Math.sin(a), q = Math.cos(a), o = b.pos.length / 3; tint.set(c);
    for (const [r, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [X, Y, Z] = p.world(x - (s * r * w) / 2, y + (v * h) / 2, z - (q * r * w) / 2); b.pos.push(X - k.x, Y - k.y, Z - k.z); b.uv.push((round ? 0.5 : 0) + 0.01 + ((r + 1) / 2) * 0.48, up ? (1 - v) / 2 : (v + 1) / 2); b.col.push(tint.r, tint.g, tint.b); }
    b.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  b.g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); b.g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); b.g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3)); b.g.setIndex(b.idx); b.g.computeBoundingSphere();
}
