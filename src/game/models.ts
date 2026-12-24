import * as THREE from 'three';
import { Shape } from '../world/build/shape';
import type { Craft } from './ride/craft';
import type { Air } from './seaplane';
import { drawFlag, paint, panel, solid } from './art';

/** Alpha codes understood by the prop material. */
const GLOSS = 10, GLOW = 12;
const STEEL = 0xb9bec2, DARK = 0x2c3135, BLACK = 0x17191b, RED = 0xd31f36;

export interface Model {
  root: THREE.Group;
  /** How it is ridden, and what moves on it. See ride/craft.ts. */
  craft?: Craft;
  wheels: { o: THREE.Object3D; r: number }[];
  /** Turns with the steering. */
  steer: THREE.Object3D[];
  /** A steering wheel: turns about its own x. */
  helm?: THREE.Object3D;
  spin: { o: THREE.Object3D; axis: 'x' | 'y' | 'z'; rate: number }[];
  crank?: THREE.Object3D;
  flames: THREE.Object3D[];
  legs: THREE.Object3D[];
  /** Moving parts of the seaplane. */
  air?: Air;
  /** Arms of the jetpack, which fold down on the ground. */
  grips: THREE.Object3D[];
}
export const blank = (): Model => ({ root: new THREE.Group(), wheels: [], steer: [], spin: [], flames: [], legs: [], grips: [] });

/** Put a finished shape into a pivot at (x, y, z). Shape points are relative to the pivot. */
export function part(parent: THREE.Object3D, S: Shape, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.add(solid(S));
  parent.add(g);
  return g;
}
const put = (parent: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };


export { bike } from './ride/bike';
export { scooter } from './ride/scooter';
export { moped } from './ride/moped';
export { cab } from './ride/cab';
export { hotdog } from './ride/hotdog';
export { bus } from './ride/bus';

/** Hull from cross-sections: x, keel y, chine (z, y), rail (z, y). */
export function hull(S: Shape, sec: number[][], top: number, bottom: number, inner: number, floor: number) {
  for (let i = 0; i + 1 < sec.length; i++) {
    const a = sec[i], b = sec[i + 1];
    for (const s of [1, -1]) {
      const f = (p: number[][], h: number, c = GLOSS) => { if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, c); };
      f([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[3], s * b[2]], [a[0], a[3], s * a[2]]], bottom);
      f([[a[0], a[3], s * a[2]], [b[0], b[3], s * b[2]], [b[0], b[5], s * b[4]], [a[0], a[5], s * a[4]]], top);
      const w = 0.1, ia = Math.max(0, a[4] - w), ib = Math.max(0, b[4] - w);
      f([[a[0], a[5], s * a[4]], [b[0], b[5], s * b[4]], [b[0], b[5], s * ib], [a[0], a[5], s * ia]], top);
      f([[a[0], a[5], s * ia], [b[0], b[5], s * ib], [b[0], floor, s * ib * 0.9], [a[0], floor, s * ia * 0.9]], inner, 0);
      f([[a[0], floor, s * ia * 0.9], [b[0], floor, s * ib * 0.9], [b[0], floor, 0], [a[0], floor, 0]], inner, 0);
    }
  }
  const e = sec[0];
  S.quad([e[0], e[1], 0], [e[0], e[3], e[2]], [e[0], e[5], e[4]], [e[0], e[5], 0], top, GLOSS); S.quad([e[0], e[5], 0], [e[0], e[5], -e[4]], [e[0], e[3], -e[2]], [e[0], e[1], 0], top, GLOSS);
}

export const flagPole = (root: THREE.Object3D, x: number, y: number, z: number, w = 0.75) => {
  const S = new Shape(); S.tube([[0, 0, 0], [-0.12, 1.0, 0]], [0.014, 0.01], 5, STEEL); part(root, S, x, y, z);
  const f = panel(paint(384, 256, drawFlag), w, w * 0.66, 0, true); put(root, f, x - 0.12 - w / 2, y + 0.76, z, Math.PI / 2);
  return f;
};

export { boat } from './ride/boat';
export { jetski } from './ride/jetski';
export { swan } from './ride/swan';
export { hover } from './ride/hover';
export { heli } from './ride/heli';
export { lcar } from './ride/lcar';

export function goat(): Model {
  const m = blank(), S = new Shape(), F = 0xf0ebe0, D = 0x8d8273;
  S.ball(0, 0.82, 0, 0.58, 0.31, 0.25, 16, F); S.ball(-0.38, 0.86, 0, 0.28, 0.27, 0.23, 12, F); S.tube([[0.42, 0.9, 0], [0.62, 1.12, 0], [0.7, 1.28, 0]], [[0.17, 0.2], [0.12, 0.14], [0.11, 0.12]], 10, F);
  S.ball(0.78, 1.36, 0, 0.17, 0.12, 0.1, 12, F); S.ball(0.93, 1.29, 0, 0.12, 0.08, 0.07, 10, 0xe3d9c8); S.box(1.045, 1.31, 0, 0.01, 0.02, 0.05, 0x5a4038);
  S.tube([[0.9, 1.22, 0], [0.88, 1.08, 0], [0.84, 0.98, 0]], [0.045, 0.035, 0.008], 6, 0xffffff);
  for (const s of [1, -1]) {
    S.tube([[0.72, 1.45, s * 0.045], [0.66, 1.62, s * 0.07], [0.52, 1.7, s * 0.11], [0.42, 1.66, s * 0.14]], [0.03, 0.026, 0.018, 0.005], 7, D); S.tube([[0.71, 1.41, s * 0.05], [0.66, 1.41, s * 0.13], [0.59, 1.385, s * 0.25]], [[0.045, 0.02], [0.052, 0.02], [0.018, 0.01]], 7, 0xe3d9c8);
    S.ball(0.84, 1.39, s * 0.085, 0.022, 0.022, 0.014, 6, 0xd9a520); S.box(0.862, 1.39, s * 0.088, 0.006, 0.01, 0.026, BLACK);
  }
  S.tube([[-0.62, 1.0, 0], [-0.74, 1.12, 0]], [0.05, 0.015], 6, F);
  S.ball(-0.02, 1.03, 0, 0.3, 0.13, 0.27, 14, 0xd31f36); S.box(-0.02, 0.86, 0, 0.12, 0.6, 0.53, 0x7a1220); S.tube([[0.22, 1.12, -0.1], [0.26, 1.2, 0], [0.22, 1.12, 0.1]], [0.02, 0.02, 0.02], 6, 0x7a1220);
  S.ball(0.6, 1.0, 0, 0.055, 0.06, 0.055, 8, 0xe0b23c, GLOSS);
  m.root.add(solid(S));
  for (const [x, z] of [[0.36, 0.14], [0.36, -0.14], [-0.38, 0.14], [-0.38, -0.14]]) { const G = new Shape(); G.tube([[0, 0.05, 0], [0.0, -0.35, 0], [0.02, -0.62, 0]], [0.09, 0.045, 0.036], 7, F); G.box(0.03, -0.66, 0, 0.1, 0.08, 0.075, 0x3c342d); m.legs.push(part(m.root, G, x, 0.7, z)); }
  return m;
}

/** Worn on the back: origin at the shoulder blades, +x forward. */
export function jetpack(): Model {
  const m = blank(), S = new Shape();
  for (const s of [0.125, -0.125]) {
    S.tube([[-0.17, -0.24, s], [-0.17, 0.2, s]], [0.1, 0.1], 12, 0xe8e6de, GLOSS); S.ball(-0.17, 0.2, s, 0.1, 0.13, 0.1, 12, RED, GLOSS); S.tube([[-0.17, -0.24, s], [-0.17, -0.29, s], [-0.17, -0.4, s]], [0.06, 0.05, 0.085], 10, DARK, 0, false); S.tube([[-0.17, -0.05, s], [-0.17, 0.0, s]], [0.104, 0.104], 12, 0x8fcbe8, GLOSS, false);
    const F = new Shape(); F.tube([[0, 0, 0], [0, -0.16, 0], [0, -0.62, 0]], [0.055, 0.075, 0.004], 9, 0xffa62b, GLOW, false); F.tube([[0, 0.01, 0], [0, -0.12, 0], [0, -0.36, 0]], [0.03, 0.045, 0.003], 8, 0xfff3c4, GLOW, false);
    const f = part(m.root, F, -0.17, -0.38, s); m.flames.push(f);
    S.tube([[-0.06, 0.2, s * 1.05], [0.1, 0.23, s * 1.1], [0.17, 0.05, s * 1.05], [0.1, -0.2, s * 1.1]], [0.018, 0.02, 0.02, 0.018], 5, 0x3a3f42);
  }
  S.box(-0.1, 0.02, 0, 0.1, 0.36, 0.2, DARK); S.box(-0.22, 0.14, 0, 0.05, 0.05, 0.05, 0x66e0ff, GLOW);
  m.root.add(solid(S));
  // An arm on each side with a grip to steer by. On the ground they fold down.
  for (const s of [1, -1]) {
    const H = new Shape(), z = 0.092 * s; H.tube([[0, 0, 0], [0.09, -0.012, z * 0.8], [0.3, -0.03, z]], [0.02, 0.018, 0.016], 6, 0x3a3f42); H.beam([0.318, -0.045, z], [0.352, 0.09, z], 0.036, BLACK); H.ball(0.354, 0.1, z, 0.022, 0.018, 0.022, 7, RED);
    m.grips.push(part(m.root, H, -0.08, -0.27, 0.17 * s));
  }
  return m;
}
