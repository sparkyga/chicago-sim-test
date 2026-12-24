import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';

const CUT = M.CONCRETE;
/** A gable whose edge is `e(u)` high over `y` at `u` metres from its middle: wall in front and behind, a coping of stone on the edge. In the frame of a wall. */
export function scroll(S: Shape, x: number, y: number, z: number, half: number, e: (u: number) => number, wall: number, code: number, stone: number, d = 0.5, n = 24, t = 0.34) {
  // Large faces behind the strips: from afar the kit leaves out what is narrow.
  let last = 0; for (const f of [0.97, 0.78, 0.6, 0.36, 0.18]) { const w = half * f, h = Math.min(e(w), e(w * 0.98), e(w * 0.7)); if (h <= last + 0.05) continue; for (const [v, s] of [[-0.04, 1], [-d + 0.04, -1]]) S.quad([x + v, y + last, z + w * s], [x + v, y + last, z - w * s], [x + v, y + h, z - w * s], [x + v, y + h, z + w * s], wall, code); last = h; }
  const at = (i: number) => -half + (half * 2 * i) / n; for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), ya = y + Math.max(0, e(a + 1e-3)), yb = y + Math.max(0, e(b - 1e-3)), P = (dx: number, h: number, u: number) => [x + dx, h, z + u];
    S.quad(P(0, y, b), P(0, y, a), P(0, ya, a), P(0, yb, b), wall, code); S.quad(P(-d, y, a), P(-d, y, b), P(-d, yb, b), P(-d, ya, a), wall, code);
    S.quad(P(0.14, ya + 0.1, a), P(-d - 0.1, ya + 0.1, a), P(-d - 0.1, yb + 0.1, b), P(0.14, yb + 0.1, b), stone, CUT, true); S.quad(P(0.14, Math.max(y, yb - t), b), P(0.14, Math.max(y, ya - t), a), P(0.14, ya + 0.1, a), P(0.14, yb + 0.1, b), stone, CUT);
    const g = (v: number, h0: number, h1: number) => { if (Math.abs(h1 - h0) > 0.25) S.quad(P(0.14, h0, v), P(-d - 0.1, h0, v), P(-d - 0.1, h1, v), P(0.14, h1, v), stone, CUT, true); }; g(b, yb, y + Math.max(0, e(b + 1e-3))); }
}
/** Flemish: a swelling shoulder, a step, a round head. `h` is its height. */
export const flemish = (half: number, h: number) => (u: number) => { const v = Math.abs(u) / half; if (v > 1) return 0; if (v > 0.5) { const s = (1 - v) / 0.5; return h * (0.06 + 0.5 * Math.sqrt(Math.max(0, 1 - (1 - s) ** 2))); } const r = v / 0.44; return h * (0.66 + (v < 0.44 ? 0.34 * Math.sqrt(1 - r * r) : 0)); };
/** Spanish: level at the ends, then a bow that swings up to a round head. */
export const spanish = (half: number, h: number) => (u: number) => { const v = Math.min(1, Math.abs(u) / half); return h * (v < 0.42 ? 0.55 + 0.45 * Math.sqrt(1 - (v / 0.42) ** 2 * 0.86) : 0.0 + 0.72 * ((1 - v) / 0.58) ** 1.7); };
/** Stone ball on a small foot. */
export function ball(S: Shape, x: number, y: number, z: number, r: number, c: number) { S.box(x, y + r * 0.5, z, r * 1.5, r, r * 1.5, c, CUT, 'b'); S.cyl(x, z, y + r, y + r * 1.4, r * 0.7, r * 0.4, 7, c, CUT); S.ball(x, y + r * 2.2, z, r, r, r, 8, c, CUT); }
