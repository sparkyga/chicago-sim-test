import { M } from '../../../game/art';
import type { Shape } from '../../../world/build/shape';

/** Dark red with a black peak, and a brass badge with nothing on it. */
export function cap(S: Shape) {
  const X = -0.008, R = 0x7a1f2b;
  S.tube([[X, 0.15, 0], [X, 0.205, 0]], [[0.142, 0.133], [0.146, 0.137]], 18, 0x5a141f, M.FABRIC, false);
  S.tube([[X, 0.203, 0], [X + 0.01, 0.248, 0], [X + 0.012, 0.262, 0]], [[0.146, 0.137], [0.176, 0.166], [0.165, 0.155]], 18, R, M.FABRIC); S.tube([[X, 0.158, 0], [X, 0.166, 0]], [[0.1455, 0.1365], [0.146, 0.137]], 18, 0xc9a24a, M.METAL, false);
  for (let i = 0; i < 8; i++) { const p = (k: number, r: number, y: number) => { const a = -1.05 + (k / 8) * 2.1; return [X + Math.cos(a) * r * 1.04, y - 0.03 * (r > 0.17 ? Math.cos(a) : 0), Math.sin(a) * r * 0.94]; }; S.quad(p(i, 0.139, 0.157), p(i, 0.205, 0.15), p(i + 1, 0.205, 0.15), p(i + 1, 0.139, 0.157), 0x17181a, M.GLOSS, true); }
  S.ball(0.142, 0.212, 0, 0.012, 0.024, 0.02, 10, 0xe0b650, M.METAL);
}
