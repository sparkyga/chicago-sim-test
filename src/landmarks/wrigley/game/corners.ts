import type { World } from '../../../world/world';
import type { Shot } from '../../baseball/eye';

const { abs, hypot } = Math, mix = (a: number, b: number, k: number) => a + (b - a) * k;
type V = { x: number; y: number; z: number };
const between = (a: V, b: V, k: number): V => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) });
/** Corners outside the park to look at it from: x, z, a point on the wall (x, y, z), and the lens. The first two were tried in pictures. */
const CORNERS: readonly (readonly [number, number, number, number, number, number])[] = [
  [-463, -3246, -463, 17, -3221, 58], [-355, -3096, -364, 13, -3140, 52],
  [-506, -3231, -486, 16, -3218, 56], [-428, -3232.5, -446, 16, -3218, 56], [-468, -3270, -466, 17, -3221, 44],
  [-352.5, -3180, -366, 14, -3160, 56], [-352.5, -3128, -366, 14, -3148, 56], [-392, -3233.5, -402, 17, -3218, 58],
];
/** The street where a ball is going to come down: the corner from which one sees both the wall and the place, or null if there is none. */
export function corner(W: World, X: number, Z: number): Shot | null {
  let best: Shot | null = null, cost = 55;
  const ground = W.surface(X, Z).y;
  for (const [i, [x, z, tx, ty, tz, fov]] of CORNERS.entries()) {
    const dx = X - x, dz = Z - z, d = hypot(dx, dz), y = W.surface(x, z).y + 2.6;
    if (d < 6 || d > 55) continue;
    let clear = true;
    for (let k = 0.15; k < 0.95 && clear; k += 0.1) clear = !W.collision.blocked(x + dx * k, z + dz * k, y - 0.6, y + 0.4);
    const c = abs(d - 17) + (clear ? 0 : 60) + (i < 2 ? 0 : 7); // the others have trees in the way more often
    if (c < cost) { cost = c; best = { eye: { x, y, z }, at: between({ x: tx, y: ty, z: tz }, { x: X, y: ground + 5, z: Z }, 0.5), fov, rate: 1, turn: 5, lens: 3 }; }
  }
  return best;
}
