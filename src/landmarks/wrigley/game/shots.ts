import type { World } from '../../../world/world';
import type { Shot } from '../../baseball/eye';
import type { Side } from '../../baseball/swing';
import { HOME, fieldY, fromHome, toHome } from '../plan';
import type { Fly } from './batting';

/** Where the camera is at every moment of a round at Wrigley Field. Only places and lenses; the springs are in baseball/eye.ts. */
const { min, max, abs, atan, atan2, cos, hypot, PI, sin, tan } = Math, D = PI / 180, clamp = (v: number) => min(1, max(0, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
type V = { x: number; y: number; z: number };
const between = (a: V, b: V, k: number): V => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) });
/** A place on the field: metres toward centre, to the right, and up. */
const spot = (f: number, r: number, up: number): V => { const [x, z] = fromHome(f, r); return { x, y: fieldY(HOME.x, HOME.z) + up, z }; };

export interface Scene {
  phase: string; t: number; side: Side; first: boolean; eyes: V; /** Where bat and ball meet, while they do. */ gaze: (V & { k: number }) | null; fly: Fly | null; cut: Shot | null;
  /** Thumbs and messages need the lower part of the screen. */
  small: boolean;
}
/** The batter from behind, the pitcher large in front of both boards. */
export function atBat(s: Side, aspect: number, small: boolean): Shot {
  // The board is on the left whichever side one bats from.
  return aspect < 0.9 ? { eye: spot(-10, 0.3 * s, 2.2), at: spot(18, -0.5 * s, small ? -1.25 : -0.4), fov: 28, rate: 5, turn: 8 } : { eye: spot(-9.5, s > 0 ? 0.5 : 0.3, 1.75), at: spot(18, s > 0 ? -0.7 : -0.6, small ? 1 : 1.45), fov: 25 * wide(aspect), rate: 5, turn: 8 };
}
/** The ball and the place where it comes down in one picture, as far as a lens of `most` degrees allows; the ball before all. So one sees the park below it, and whether it will do. */
function both(eye: V, b: V, to: V, aspect: number, least: number, most: number): { at: V; fov: number } {
  const way = (p: V) => [atan2(p.x - eye.x, eye.z - p.z), atan2(p.y - eye.y, hypot(p.x - eye.x, p.z - eye.z))], [ba, be] = way(b), [ta, te] = way(to), turn = atan2(sin(ba - ta), cos(ba - ta));
  // The lowest quarter of the picture belongs to the panels; on an upright phone they leave only the middle.
  const [q, p] = aspect < 0.9 ? [0.31, 0.64] : [0.26, 0.90], lo = min(be, te), hi = max(be, te), v = min(most * D, max(least * D, (hi - lo) / (p - q), 2 * atan(tan(min(1.2, abs(turn) / 2 + 7 * D)) / aspect))), h = 2 * atan(tan(v / 2) * aspect);
  const el = max(be - (p - 0.5) * v, min(lo + (0.5 - q) * v, (lo + hi) / 2 + (0.5 - (p + q) / 2) * v)), off = h / 2 - 6 * D, az = ta + min(turn + off, max(turn - off, turn / 2));
  return { at: { x: eye.x + 50 * sin(az) * cos(el), y: eye.y + 50 * sin(el), z: eye.z - 50 * cos(az) * cos(el) }, fov: v / D };
}
/** A window that is not as wide as usual gets more height. */
const wide = (a: number) => min(1.35, max(1, 1.6 / a));

export function shot({ phase, t, side: s, first, eyes, gaze: g, fly: f, cut, small }: Scene, aspect: number): Shot {
  const tall = aspect < 0.9, w = wide(aspect), b = f?.ball;
  if (phase === 'title') { const k = soft(2.4, 4, t); return { eye: spot(mix(-6.5, tall ? -10 : -9.5, k), mix(9, 0.4, k) * s, mix(5.2, tall ? 2.2 : 1.75, k)), at: spot(mix(60, 18, k), mix(-14, -0.7, k) * s, mix(tall ? 9 : 12, tall ? -0.4 : 1.45, k)), fov: tall ? mix(60, 28, k) : mix(46, 25, k) * w, rate: 6, turn: 9 }; } // the boards low enough for the title above them
  if (phase === 'hero') return tall ? { eye: spot(6.4, -2.6 * s, 1.15), at: spot(0.5, -0.9 * s, 1.05), fov: 44, rate: 3 } : { eye: spot(5.5, -2.6 * s, 1.1), at: spot(0.4, -0.75 * s, 1.35), fov: 34 * w, rate: 3 };
  // The card is on the right, or at the bottom of an upright screen.
  if (phase === 'over') return tall ? { eye: spot(5.4, 0.4 * s, 1.3), at: spot(0, -1.1 * s, 0.1), fov: 46, rate: 2 } : { eye: spot(5.2, -0.1, 1.25), at: spot(0.2, -1.05 * s - (small ? 2.6 : 1.5), 1.05), fov: 36 * w, rate: 2 };
  if (first) {
    const rest = spot(18, 0.6 * s, -0.4), lens = tall ? 66 : 56, near = b ? hypot(b.x - eyes.x, b.y - eyes.y, b.z - eyes.z) : 0, k = b ? soft(2, 13, near) : 0;
    // The eyes stay on the pitcher, go some of the way down to the bat when it meets the ball, and then after the ball.
    const e = { x: eyes.x, y: eyes.y, z: eyes.z }, down = g && hypot(g.x - e.x, g.y - e.y, g.z - e.z), at = g && down ? between(rest, { x: e.x + ((g.x - e.x) / down) * 18, y: e.y + ((g.y - e.y) / down) * 18, z: e.z + ((g.z - e.z) / down) * 18 }, 0.42 * g.k) : rest;
    if (!f || !b || k < 0.01) return { eye: e, at, fov: lens, rate: 16, turn: g ? 22 : 12 };
    const q = f.long ? both(e, b, { x: f.x, y: fieldY(f.x, f.z) + (f.homer ? 4 : 1), z: f.z }, aspect, tall ? 34 : 24, tall ? 72 : 58) : { at: { x: b.x, y: max(b.y, fieldY(b.x, b.z) + 0.4), z: b.z }, fov: max(tall ? 34 : 24, lens * min(1, 40 / max(1, near))) };
    return { eye: e, at: between(at, q.at, k), fov: mix(lens, q.fov, k), rate: 16, turn: 12, lens: 6 };
  }
  const bat = atBat(s, aspect, small);
  if (!f || !b) return bat;
  const y0 = fieldY(b.x, b.z);
  if (phase === 'run') { // the camera only leans, and is back for the next pitch
    const k = soft(0.05, 0.6, f.t) * (1 - soft(1.7, 2.35, f.t)), l = hypot(b.x - bat.eye.x, b.z - bat.eye.z);
    return { eye: { ...bat.eye, y: bat.eye.y + 0.7 * k }, at: between(bat.at, { x: b.x, y: min(b.y, y0 + 0.30 * l), z: b.z }, 0.62 * k), fov: mix(bat.fov, tall ? 50 : 42, k), rate: 5, turn: 7, lens: 4 };
  }
  if (cut) return { ...cut, at: between(cut.at, b, 0.45) };
  if (f.long) {
    // Up and to the side opposite the ball, where its whole arc stands against the sky.
    const [, R] = toHome(f.x, f.z), eye = between(bat.eye, spot(-7, R > 0 ? -16.5 : 16.5, 10.3), soft(0, 1.2, f.t)), q = both(eye, b, { x: f.x, y: fieldY(f.x, f.z) + (f.homer ? 4 : 1), z: f.z }, aspect, tall ? 26 : 17 * w, tall ? 68 : 50);
    return { eye, at: q.at, fov: mix(bat.fov, q.fov, soft(0, 0.35, f.t)), rate: 6, turn: mix(6, 11, soft(0, 0.6, f.t)), lens: 8 };
  }
  // On the ground: stay, and turn after it.
  const d = hypot(b.x - HOME.x, b.z - HOME.z);
  return { eye: { ...bat.eye, y: bat.eye.y + 1.1 * soft(0.1, 1, f.t) }, at: between(bat.at, { x: b.x, y: max(y0 + 0.6, b.y), z: b.z }, soft(0.05, 0.4, f.t)), fov: max(tall ? 18 : 13, (tall ? 34 : 30) * min(1, 26 / max(1, d + 6))), rate: 4, turn: mix(6, 10, soft(0, 0.5, f.t)), lens: 5 };
}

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
  for (const [x, z, tx, ty, tz, fov] of CORNERS) {
    const dx = X - x, dz = Z - z, d = hypot(dx, dz), y = W.surface(x, z).y + 2.6;
    if (d < 7 || d > 55) continue;
    let clear = true;
    for (let k = 0.15; k < 0.95 && clear; k += 0.1) clear = !W.collision.blocked(x + dx * k, z + dz * k, y - 0.6, y + 0.4);
    const c = abs(d - 20) + (clear ? 0 : 60);
    if (c < cost) { cost = c; best = { eye: { x, y, z }, at: between({ x: tx, y: ty, z: tz }, { x: X, y: ground + 5, z: Z }, 0.5), fov, rate: 1, turn: 5, lens: 3 }; }
  }
  return best;
}
