import { M, solid } from '../../../game/art';
import { U } from '../../../render/materials';
import { folk, WEAR, type Folk } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import type { CrewOptions, Post } from '../../baseball/crew';
import { AIM, diamondY, fence, fromHome, toHome, type P2 } from '../plan';

/** Who throws and who fetches at Wrigley Field, in plain practice clothes. */
const { atan2, cos, hypot, max, min, sin } = Math, D = Math.PI / 180;

/** Clothes for number i of the team, warmer when it is cold. */
function wear(i: number): Folk {
  const cold = U.uSnow.value > 0.05 || U.uLeaf.value < 0.25, blue = i % 2 === 0;
  return { skin: [0x9a6038, 0xe3ad88, 0x704327, 0xc78a5f, 0x4b2c1c, 0xf3cfb3, 0x9a6038, 0xe3ad88][i], hair: [0x1f1a19, 0x4e3020, 0x1f1a19, 0x2c1f18, 0x1f1a19, 0xa5482a, 0x2c1f18, 0xd8b36a][i], top: blue ? 0x4a6086 : 0x8d9296, low: blue ? 0xb9b8b2 : 0xb3b2ac, accent: 0x33486b, wear: WEAR.cap | (cold ? WEAR.coat : 0) | (i === 3 || i === 5 ? WEAR.longHair : 0) };
}
/** Four infielders, first base first, and three who wait in the grass. */
const near = (f: number, r: number, i: number): Post => ({ f, r, speed: 5, notice: 0.3, near: true, folk: () => wear(i), scale: 0.97 + (i % 3) * 0.03 }), deep = (f: number, r: number, i: number): Post => ({ f, r, speed: 5.8, notice: 0.45, folk: () => wear(i), scale: 0.98 + (i % 3) * 0.03 });
export const TEAM: CrewOptions = { mound: { f: 18.44, r: 0.02 }, pitcher: () => wear(0), posts: [near(27, 22, 1), near(40, 14, 2), near(41, -14, 3), near(27, -22, 4), deep(80, -42, 5), deep(96, 0, 6), deep(80, 42, 7)] };

/** The nearest place where a fielder can stand for a ball at x, z: not in the ivy. */
export function short(x: number, z: number): P2 {
  const [f, r] = toHome(x, z), d = hypot(f, r), a = max(-44 * D, min(44 * D, atan2(r, max(0.1, f)))), most = fence(a).d - 0.95;
  return d <= most && Math.abs(atan2(r, f)) < 47 * D ? [x, z] : fromHome(cos(a) * min(d, most), sin(a) * min(d, most));
}
/** Clothes for somebody in the stands. */
export const visitor = (rnd: () => number, cold: boolean): Folk => folk(rnd, { fan: true, cold });

/** The screen a coach stands behind: pipes and a net, with a corner left out for the arm that throws. */
export function screen() {
  const S = new Shape(), T = new Shape(), pipe = 0x3f6b52, w = 1.07, h = 2.15, low = 1.28, gap = 0.12; // +x is to the right of somebody at the plate who looks at the pitcher
  const ring = [[-w, 0.04, 0], [w, 0.04, 0], [w, h, 0], [-gap, h, 0], [-gap, low, 0], [-w, low, 0]], q = (x0: number, x1: number, y0: number, y1: number) => T.quad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], 0xd9dcd6, M.CHAINLINK);
  ring.forEach((a, i) => S.beam(a, ring[(i + 1) % ring.length], 0.05, pipe));
  for (const x of [-w, w]) { S.beam([x, 0.04, -0.75], [x, 0.04, 0.75], 0.05, pipe); S.beam([x, 0.04, 0.7], [x, 0.95, 0], 0.035, pipe); }
  q(-w, w, 0.06, low); q(-gap, w, low, h - 0.03);
  const m = solid(S), net = solid(T, true), [x, z] = fromHome(16.35, 0.02);
  m.add(net); m.position.set(x, diamondY(x, z), z); m.rotation.y = -AIM; m.name = 'screen'; m.visible = false;
  // A basket full of balls beside whoever throws.
  const B = new Shape(), [bx, bz] = [-1.25, 1.35]; B.cyl(bx, -bz, 0.02, 0.62, 0.17, 0.23, 12, 0x7b8086, M.GLOSS, false);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i); B.ball(bx + cos(a) * r, 0.61 + 0.03 * (i % 2), -bz + sin(a) * r, 0.04, 0.04, 0.04, 6, 0xf3f1ea); }
  m.add(solid(B));
  return m;
}
