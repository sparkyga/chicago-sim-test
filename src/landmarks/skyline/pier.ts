import * as THREE from 'three';
import { PROP } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { geometry } from '../../render/models';
import { circle, rect, wind, type Massing, type Ring } from './massing';
import { W } from './material';
import type { Lamp } from './towers';

const BRICK = 0xb4735a, PALE = 0xd9cdb6, ROOF = 0x8f6f5f;

/** Block with a pitched roof, ridge along its length. */
function hall(m: Massing, x0: number, x1: number, z: number, hz: number, y0: number, eave: number, ridge: number, color: number, roof: number, turn = -0.02) {
  const cx = (x0 + x1) / 2, hx = (x1 - x0) / 2, c = Math.cos(turn), s = Math.sin(turn), P = (u: number, y: number, w: number) => [cx + u * c + w * s, y, z - u * s + w * c];
  m.loft(rect(cx, z, hx, hz, turn), y0, rect(cx, z, hx, hz, turn), eave, W.PUNCHED, color, 14, 40);
  m.face([P(-hx, eave, hz), P(hx, eave, hz), P(hx, ridge, 0), P(-hx, ridge, 0)], roof).face([P(hx, eave, -hz), P(-hx, eave, -hz), P(-hx, ridge, 0), P(hx, ridge, 0)], roof);
  m.face([P(hx, eave, hz), P(hx, eave, -hz), P(hx, ridge, 0)], color).face([P(-hx, eave, -hz), P(-hx, eave, hz), P(-hx, ridge, 0)], color);
}

/** Two square towers with pointed caps, as at both ends of the pier. */
function twins(m: Massing, x: number, z: number, gap: number, h: number) {
  for (const k of [-1, 1]) { const r = rect(x, z + k * gap, 4.6, 4.6, -0.02); m.prism(r, 0, h, W.PUNCHED, BRICK, 9, { top: 60 }).peak(rect(x, z + k * gap, 5.4, 5.4, -0.02), h, x, h + 9, z + k * gap, ROOF); }
}

/** Navy Pier with its halls, the domed ballroom at the end, and the harbor walls and lights around it. */
export function pier(m: Massing, L: Lamp[]) {
  const y = 3.4;
  // The deck itself comes with the land outline. Here is what stands on it.
  hall(m, 3345, 3412, 3144, 34, y, y + 15, y + 23, BRICK, ROOF);
  twins(m, 3346, 3145, 27, y + 30);
  m.prism(rect(3441, 3141, 26, 30, -0.02), y, y + 13, W.GLASS, 0xb6d0d2, 33).peak(rect(3441, 3141, 26, 30, -0.02), y + 13, 3441, y + 25, 3141, 0xb6d0d2, W.GLASS);
  hall(m, 3556, 3628, 3140, 20, y, y + 8, y + 15, 0xe8e6e0, 0xeceae4);
  m.prism(rect(3674, 3138, 32, 34, -0.02), y, y + 17, W.DECK, PALE, 3).prism(rect(3672, 3184, 40, 9, -0.02), y, y + 21, W.GLASS, 0x9fb7bd, 5);
  hall(m, 3712, 4062, 3126, 36, y, y + 14, y + 26, BRICK, ROOF);
  m.prism(rect(3912, 3178, 118, 10, -0.02), y, y + 21, W.GLASS, 0xa9bcc2, 41);
  hall(m, 4066, 4086, 3127, 38, y, y + 13, y + 20, BRICK, ROOF);
  // Ballroom: a drum, a dome of eight ribs, and its two towers.
  const x = 4203, z = 3126, dome = (r: number) => circle(x, z, r, 20);
  m.prism(rect(4172, 3126, 18, 20, -0.02), y, y + 13, W.PUNCHED, BRICK, 2, { top: 40 });
  m.loft(dome(28), y, dome(28), y + 12, W.PUNCHED, BRICK, 7, 40);
  ([[28, 12, 24, 20], [24, 20, 15, 26], [15, 26, 5, 29]] as const).forEach(([a, b, c, d]) => m.loft(dome(a), y + b, dome(c), y + d, W.PLAIN, 0xc7b299));
  m.cap(dome(5), y + 29, 0xc7b299).pole(x, z, y + 29, y + 34, 2, 0.4, 8, PALE);
  twins(m, 4175, 3126, 25, y + 27);
  // Filtration plant and lighthouses.
  m.prism(wind([[3560, 2720], [3560, 2905], [3930, 2905], [3930, 2720]]), 0, 9, W.PLAIN, 0xb7a78f, 1, { roof: 0xa9a294 });
  m.prism(rect(3570, 2812, 28, 32), 0, 20, W.PUNCHED, 0xb99a7d, 1).prism(rect(3745, 2812, 12, 90), 9, 16, W.PUNCHED, 0xb99a7d, 1);
  light(m, L, 4934, 3401, 25, 0xf2f1ec); light(m, L, 3935, 3516, 12, 0xb9392f); light(m, L, 3496.5, 1878, 9, 0xf2f1ec); light(m, L, 2714, 2064.5, 7, 0xf2f1ec);
  cribs(m, L);
}

/** Small lighthouse on its own footing. */
function light(m: Massing, L: Lamp[], x: number, z: number, h: number, color: number) {
  m.pole(x, z, -1, 3.2, h * 0.32, h * 0.3, 10, 0xb9b4aa).pole(x, z, 3.2, h, h * 0.13, h * 0.09, 8, color).pole(x, z, h, h + 2.4, 1.5, 1.1, 8, 0x6b2e28);
  L.push([x, h + 3, z, x * 0.7, 0.9]);
}

/** The water intake cribs, kilometres out: round stone forts with a house on top. */
function cribs(m: Massing, L: Lamp[]) {
  const crib = (x: number, z: number, r: number, wall: number, h: number) => { m.pole(x, z, -2, 6.5, r, r, 14, 0xa89f90, W.PLAIN).pole(x, z, 6.5, 6.5 + h, r * 0.82, r * 0.8, 12, wall, W.PUNCHED).peak(circle(x, z, r * 0.9, 12), 6.5 + h, x, 6.5 + h * 1.55, z, 0x7a4a3c).pole(x, z, 6.5 + h * 1.5, 6.5 + h * 2.3, 1, 0.6, 6, 0xe6e2d6); L.push([x, 8 + h * 2.3, z, x, 1.1]); };
  crib(6411, 410, 16, 0xa9583f, 11); crib(6461, 388, 10, 0xd8d0c0, 9); crib(4874, -5113, 10, 0xb9694c, 8);
  m.prism(rect(6436, 399, 14, 1.2, 0.41), 7.5, 8.6, W.PLAIN, 0x6f6a62);
}

/** The Centennial Wheel. Its frame stays put, the rim turns once in about ten minutes of a slow day, here a little faster. */
export function wheel(): { still: THREE.Mesh; turning: THREE.Object3D } {
  const R = 27, hub = 31.5, S = new Shape(), T = new Shape(), white = 0xeef0f0, blue = 0x2f5f9a;
  for (const x of [-4.6, 4.6]) for (const z of [-13, 13]) S.beam([x * 1.35, 0, z], [x * 0.55, hub, 0], 1.3, white);
  S.box(0, 1.2, 0, 14, 2.4, 34, 0x9aa1a5, 0, 'b');
  for (const x of [-2.1, 2.1]) for (let i = 0; i < 42; i++) {
    const p = (k: number, r: number) => [x, Math.cos((k / 42) * Math.PI * 2) * r, Math.sin((k / 42) * Math.PI * 2) * r];
    T.beam(p(i, R), p(i + 1, R), 0.8, white, 8);
    if (i % 3 === 0) T.beam([x * 0.6, 0, 0], p(i, R), 0.35, white, 8);
  }
  for (let i = 0; i < 42; i++) { const a = (i / 42) * Math.PI * 2; T.box(0, Math.cos(a) * (R + 0.6), Math.sin(a) * (R + 0.6), 2.9, 2.6, 2.3, blue, 10); }
  T.cylZ(0, 0, 0, 1.4, 1, 8, white);
  const mk = (q: Shape) => new THREE.Mesh(geometry(q.done()), PROP), still = mk(S), turning = mk(T), at = new THREE.Vector3(3529.2, 3.4, 3142.3);
  still.position.copy(at); still.rotation.y = -0.02;
  turning.position.copy(at).setY(3.4 + hub); turning.rotation.order = 'YXZ'; turning.rotation.y = -0.02;
  return { still, turning };
}

export type { Ring };
