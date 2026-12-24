import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { ahead, type Diamond } from './plate';

/** The screen a coach stands behind, `f` metres ahead of the plate: pipes and a net, with a corner left out for the arm that throws, and a basket full of balls. */
export function screen(d: Diamond, f: number) {
  const S = new Shape(), T = new Shape(), pipe = 0x3f6b52, w = 1.07, h = 2.15, low = 1.28, gap = 0.12; // +x is to the right of somebody at the plate who looks at the pitcher
  const ring = [[-w, 0.04, 0], [w, 0.04, 0], [w, h, 0], [-gap, h, 0], [-gap, low, 0], [-w, low, 0]], q = (x0: number, x1: number, y0: number, y1: number) => T.quad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], 0xd9dcd6, M.CHAINLINK);
  ring.forEach((a, i) => S.beam(a, ring[(i + 1) % ring.length], 0.05, pipe));
  for (const x of [-w, w]) { S.beam([x, 0.04, -0.75], [x, 0.04, 0.75], 0.05, pipe); S.beam([x, 0.04, 0.7], [x, 0.95, 0], 0.035, pipe); }
  q(-w, w, 0.06, low); q(-gap, w, low, h - 0.03);
  const bx = -1.25, bz = -1.35; S.cyl(bx, bz, 0.02, 0.62, 0.17, 0.23, 12, 0x7b8086, M.GLOSS, false);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i); S.ball(bx + Math.cos(a) * r, 0.61 + 0.03 * (i % 2), bz + Math.sin(a) * r, 0.04, 0.04, 0.04, 6, 0xf3f1ea); }
  const m = solid(S), [x, z] = ahead(d, f, 0.02);
  m.add(solid(T, true)); m.position.set(x, d.y(x, z), z); m.rotation.y = -d.aim; m.name = 'screen'; m.visible = false;
  return m;
}
