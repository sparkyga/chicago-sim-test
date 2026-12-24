import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { dry } from '../bottle/glass';
import { Shape } from '../../world/build/shape';

/** An envelope the size of a stamp, leaning on nothing much, shut with a drop of candle wax. */
export function envelope(): THREE.Object3D {
  const S = new Shape(), w = 0.044, h = 0.030, k = 0.003, c = 0xf6ecd4, q = 0xe3d5b4; S.box(0, h / 2, 0, w, h, k, c);
  for (const s of [1, -1]) { const z = s * (k / 2 + 0.0004), f = (x: number, y: number) => [x, y, z]; const tri = (a: number[], b: number[], d: number[], col: number) => (s > 0 ? S.tri(a, b, d, col) : S.tri(b, a, d, col)); tri(f(-w / 2, h), f(0, h * 0.42), f(w / 2, h), q); S.ball(0, h * 0.44, z + s * 0.0006, 0.0045, 0.0045, 0.0012, 9, 0xb3262e, M.GLOSS); }
  const g = new THREE.Group(), m = solid(S); m.rotation.z = 0.05; g.add(m); m.castShadow = false; g.name = 'wedding-mail'; return dry(g);
}
