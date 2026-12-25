import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { stage } from './roofs';

/** St. Stanislaus Kostka, measured in a photograph of today and in two of 1913, their cameras fitted to the mapped outline. The
 *  ornament follows the old ones, the state follows today: a porch of stone in front, and only one of the two cupolas left. */
export const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
export const BRICK = 0xd3c3a8, LINE = 0xb7a485, STONE = 0xe9e3d4, SHADY = 0xd3cab6, BRONZE = 0x474039, COPPER = 0x69a18f, ROOF = 0x625f5a, FRAME = 0x5d463b, NIGHT = 0x1e1b19;
/** Origin (middle of the front), ground height and turn. +x points out of the front, which looks west, so +z is north. */
export const AT: [number, number, number, number] = [-1038.1, 5.1, 1559.85, Math.PI + 0.0203];
/** Towers: middle and half width. Front wall between them, long walls, their end, eaves and ridge. */
export const TX = -3.03, TZ = 9.78, HT = 2.78, WALL = -0.7, HALF = 12.6, BACK = -48.4, EAVE = 13.2, RIDGE = 27;
/** Porch: front, half width, floor. */
export const PX = 3, PW = 6.7, F = 1.1;

/** Belfries and cupola from far away: only their outlines. */
export function kostkaFar(S: Shape) {
  const [X, Y, Z, A] = AT, t = Math.PI / 8; S.at(X, Y, Z, A);
  for (const e of [1, -1]) { const z = e * TZ, W = HT * 2; S.box(TX, 25.7, z, W, 6.5, W, BRICK, B, 'tb'); S.box(TX, 28.3, z, W + 0.4, 1.8, W + 0.4, STONE, CUT, 'b'); S.box(TX, 29.4, z, W + 0.9, 0.5, W + 0.9, STONE); for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q); S.box(TX + c * 3.1, 25.1, z + s * 3.1, c ? 0.1 : 2.4, 4.3, c ? 2.4 : 0.1, NIGHT); S.box(TX + c * HT, 28, z + s * HT, c ? 0.44 : 2.4, 1.3, c ? 2.4 : 0.44, BRICK, B); if (e > 0) S.box(TX + c * 3.1, 31.1, z + s * 3.1, c ? 0.1 : 2.3, 2.3, c ? 2.3 : 0.1, 0xe9e4d6); } }
  for (const [w, y0, y1] of [[7, 18, 19.2], [5.4, 19.2, 20.9], [3.7, 20.9, 22.7], [1.9, 22.7, 26.9]]) { S.box(-1.1, (y0 + y1) / 2, 0, 1, y1 - y0, w * 2, w < 2 ? STONE : BRICK, w < 2 ? CUT : B, 'b'); S.box(-1, y1, 0, 1.4, 0.4, w * 2 + 0.3, STONE); } S.box(-1, 28.2, 0, 0.35, 2.4, 0.35, COPPER); S.box(-1, 28.6, 0, 0.35, 0.35, 1.5, COPPER); for (const e of [1, -1]) S.box(-0.6, 21.5, e * 6.7, 0.9, 5, 0.9, STONE, CUT, 'b');
  const ring = (r0: number, r1: number, y0: number, y1: number, col = BRONZE) => stage(S, TX, TZ, y0, y1, r0, r1, 8, col, 0, { turn: t }); S.box(TX, 31, TZ, 5.5, 2.8, 5.5, BRONZE, 0, 'b'); ring(3.4, 2.4, 32.2, 34.2); ring(1.6, 1.6, 34.2, 38, NIGHT); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * TAU; S.box(TX + Math.cos(a) * 2, 36, TZ + Math.sin(a) * 2, 0.5, 4, 0.5, BRONZE, 0, 'tb'); } ring(2.2, 2.3, 37.6, 40.3); ring(2.2, 2, 40.3, 41.7); ring(2, 0.8, 41.7, 43.2); ring(0.7, 0.7, 43.2, 45); ring(0.7, 0.1, 45, 45.7); S.box(TX, 46.2, TZ, 0.12, 1.1, 0.12, BRONZE); S.box(TX, 46.35, TZ, 0.12, 0.12, 0.6, BRONZE);
}
