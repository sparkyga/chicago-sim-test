import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { prism, shaped } from './masonry';
import { stage } from './roofs';

/** Holy Trinity Polish church, measured in a sharp photograph of the front: camera fitted to the mapped outline, then every line read
 *  in metres. The sides and the back are plain and guessed, only their outline and height are known. */
export const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
export const BRICK = 0xccb097, BUFF = 0xd9b48d, LINE = 0xb5987c, STONE = 0xeadac5, PALE = 0xd9c5ae, BASE = 0xdfcfb8, BRONZE = 0x73625d, DARK = 0x4a3e3a, ROOF = 0x64625f, NET = 0xaea296, NIGHT = 0x1d1a19, IRON = 0x1d1f20;
/** Origin, ground height and turn. +x points out of the front, which looks east, so +z is south. */
export const AT: [number, number, number, number] = [-1055, 5, 1962.8, -0.01];
/** Towers: middle and half width; wall between them; hall: middle, half width, back, eaves and ridge. */
export const TX = -3.85, TZ = 13.85, HT = 3.2, WALL = -3.9, HZ = 1.15, HALF = 13.75, BACK = -57, EAVE = 14.7, RIDGE = 25;
/** Plan of the belfries: a square with its corners cut off. The cornice breaks forward over the piers on the cut corners. */
export const turn4 = (l: [number, number][]) => [0, 1, 2, 3].flatMap((i) => l.map(([x, z]): [number, number] => [[x, z], [-z, x], [-x, -z], [z, -x]][i] as [number, number])), CANT = turn4([[2.5, -1.5], [2.5, 1.5]]), brk = (o: number) => turn4([[2.5 + o * 0.62, -1.42], [2.5 + o * 0.62, 1.42], [2.5 + o, 1.5 + o * 0.52], [1.5 + o * 0.52, 2.5 + o]]);

/** The tower tops from far away: only their outlines. */
export function trinityFar(S: Shape) {
  const [X, Y, Z, A] = AT, t = Math.PI / 8; S.at(X, Y, Z, A);
  S.box(WALL - 0.3, 19.9, 0, 1.4, 1.8, (TZ - HT) * 2, STONE, CUT); S.box(WALL - 0.2, 23.6, 0, 1.3, 5.2, 6.2, BRICK, B, 'b'); S.quad([WALL + 0.5, 26.2, 3.6], [WALL + 0.5, 26.2, -3.6], [WALL + 0.5, 28.1, 0], [WALL + 0.5, 28.1, 0], STONE); S.box(WALL, 29.3, 0, 0.27, 1.8, 0.27, 0xf2f3f0); S.box(WALL, 29.7, 0, 0.27, 0.27, 1.3, 0xf2f3f0);
  for (const e of [1, -1]) {
    const z = e * TZ, ring = (r0: number, r1: number, y0: number, y1: number, col: number, code = 0) => stage(S, TX, z, y0, y1, r0, r1, 8, col, code, { turn: t }); S.box(TX, 20.3, z, 5.9, 1.6, 5.9, BUFF, B, 'b'); prism(S, TX, z, CANT, 21, 26.5, BRICK, B); prism(S, TX, z, CANT, 26.4, 27.1, STONE, 0, 0.9); ring(2.25, 2.25, 27.1, 31.2, BUFF, B); ring(2.5, 2.6, 31.2, 31.8, STONE); shaped(S, TX, z, 8, [[2.2, 31.7], [2.2, 33.2], [1.8, 34.38], [0.9, 35.3], [0.2, 35.6]], BRONZE, 0, { turn: t, w: 0 }); S.box(TX, 37, z, 0.2, 2.8, 0.2, 0x5b4038); S.box(TX, 37.8, z, 0.2, 0.2, 1.4, 0x5b4038);
    for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q), d = Math.SQRT1_2; S.box(TX + c * 2.85, 23.4, z + s * 2.85, c ? 0.1 : 2.1, 4.3, c ? 2.1 : 0.1, NET); S.box(TX + c * 2.4, 29.1, z + s * 2.4, c ? 0.1 : 0.9, 2.7, c ? 0.9 : 0.1, NET); S.cyl(TX + (c - s) * d * 2.72, z + (s + c) * d * 2.72, 27.1, 29.4, 0.7, 0.2, 4, STONE); }
  }
}
