import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { panelled } from './masonry';
import { stage } from './roofs';

/** St. Mary of the Angels, measured in four photographs: their cameras were fitted to the mapped outline, and the heights read off
 *  the walls. Heights count from the street in front. The north side, the back and the roofs are not in any of them and follow the south side. */
export const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, G = M.GLOSS, Q = Math.PI / 2;
export const BRICK = 0x967667, DARK = 0x7a6054, WHITE = 0xeee7d8, BASE = 0xd6cdbd, TILE = 0xe6e0d2, ROOF = 0x77746c, GILT = 0x9a8350, SHADE = 0x1b1b1e;
/** Origin (middle of the porch front), ground height and turn. +x points out of the front, which looks east. */
export const AT: [number, number, number, number] = [-1798, 5.75, 472.3, 0.027];
/** Towers: middle, and half their width below and above the cornice. */
export const TX = -5.85, TZ = 13.05, LOW = 4.24, UP = 4;
/** Wall with the doors and the rose, half width of the nave, transept (middle and half width), dome. */
export const FRONT = -6, NAVE = 8.2, TR = -47.7, HALF = 7.48, DOME = -47.7;
/** Outer wall of the low aisle, wall with the round windows, face of the chapels, end of the transept: south, then north. */
export const SIDE = [{ s: 1, low: 17, up: 15.3, face: 17.35, end: 20.1 }, { s: -1, low: 15.2, up: 13.8, face: 15.7, end: 19.5 }] as const;
export const BAYS = [-13.3, -20.9, -28.45, -36], PIERS = [-17.1, -24.65, -32.25], CHAPELS = [-18.6, -29.95];

/** Belfries and dome from far away: only their outlines. */
export function angelsFar(S: Shape) {
  const [X, Y, Z, A] = AT, N = 12, t = Math.PI / N, rim = (r0: number, r1: number, y0: number, y1: number, col: number, code = 0) => stage(S, DOME, 0, y0, y1, r0, r1, N, col, code, { turn: t }); S.at(X, Y, Z, A);
  for (const e of [1, -1]) {
    const z = e * TZ; S.box(TX, 24, z, 8.4, 0.7, 8.4, WHITE, 0, 'b'); S.box(TX, 28.8, z, 8, 9, 8, BRICK, B, 'tb'); S.box(TX, 33.1, z, 8.6, 0.6, 8.6, WHITE); S.box(TX, 33.9, z, 8, 1, 8, BRICK, B, 'b');
    for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q), f = (q: number, h: number, w: number, y: number, col: number) => S.box(TX + c * q, y, z + s * q, c ? 0.1 : w, h, c ? w : 0.1, col); f(4.2, 5.6, 4, 29.2, WHITE); f(4.5, 5, 2.8, 28.9, SHADE); f(4.1, 1.3, 2.7, 34.2, WHITE); }
  }
  rim(7.9, 7.9, 23, 31.4, BRICK, B); rim(8.6, 8.7, 31.3, 32, WHITE); rim(8.1, 8.1, 32, 33, BRICK, B); for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, P = (r: number, y: number, u: number) => [DOME + Math.cos(a) * r - Math.sin(a) * u, y, Math.sin(a) * r + Math.cos(a) * u]; S.quad(P(8, 27, 0.75), P(8, 27, -0.75), P(8, 29.8, -0.75), P(8, 29.8, 0.75), 0x39434a); }
  panelled(S, DOME, 0, N, 8.1, 1.9, 33, 42.6, TILE, WHITE, { turn: t, rows: 5, w: 0 }); S.cyl(DOME, 0, 42.5, 45.6, 1.5, 1.4, 8, 0x8f8c84); S.ball(DOME, 45.6, 0, 1.6, 2.4, 1.6, 8, GILT, 0, 0, 1); S.box(DOME, 49.6, 0, 0.2, 2.6, 0.2, 0x3a332c); S.box(DOME, 50.1, 0, 0.2, 0.2, 1.5, 0x3a332c);
}
