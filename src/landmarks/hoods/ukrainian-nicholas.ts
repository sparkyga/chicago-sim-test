import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { pitched, square, stage } from '../exteriors/roofs';

/** Saint Nicholas Ukrainian Catholic Cathedral on Rice Street, 1915, modelled on Saint Sophia in Kyiv. It stands 270 m past the edge of what can be walked, so this is only what shows over the
 *  roofs: walls of orange brick, dark roofs in a cross, and copper domes gone green. After a photograph of 2006 and the mapped outline. In world coordinates. */
const B = M.BRICK, SH = M.SHINGLE, G = M.GLOSS, BRICK = 0xc18a58, PALE = 0xd8c39c, COPPER = 0x5da287, DARK = 0x46534a, GOLD = 0xcaa24a, Y = 6.3;

/** Dome on a drum: drum, eaves, the swelling dome, a small lantern with a dome of its own and a cross. `r` is the radius of the drum. */
function dome(S: Shape, x: number, z: number, y: number, r: number, drum: number, n = 8) {
  stage(S, x, z, y, y + drum, r, r, n, BRICK, B, { turn: Math.PI / n }); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = r * Math.cos(Math.PI / n) + 0.04, w = r * 0.16; S.quad([x + c * q - s * w, y + drum * 0.25, z + s * q + c * w], [x + c * q + s * w, y + drum * 0.25, z + s * q - c * w], [x + c * q + s * w, y + drum * 0.8, z + s * q - c * w], [x + c * q - s * w, y + drum * 0.8, z + s * q + c * w], 0x37423f, 0, true); }
  const t = y + drum, P: [number, number][] = [[0, 1.12], [0.12, 1.14], [0.45, 1.24], [0.85, 1.14], [1.25, 0.82], [1.55, 0.42], [1.8, 0.2]]; S.tube(P.map(([h]) => [x, t + h * r, z]), P.map(([, q]) => q * r), n * 2, COPPER, G, false);
  const l = t + 1.8 * r, q = r * 0.2; S.tube([0, 0.5, 0.55, 0.85, 1.2, 1.5].map((h) => [x, l + h * r, z]), [q, q, q * 1.9, q * 2, q * 0.9, q * 0.15], n, COPPER, G, false); S.beam([x, l + 1.45 * r, z], [x, l + 2.15 * r, z], Math.max(0.12, r * 0.05), GOLD, G); S.beam([x - r * 0.2, l + 1.95 * r, z], [x + r * 0.2, l + 1.95 * r, z], Math.max(0.12, r * 0.05), GOLD, G);
}

export function nicholasFar(S: Shape) {
  S.at(-2813, Y, 2556.6, -0.0245); // its front, with the two towers, looks west to Oakley; the photograph is taken from the south
  S.box(-1, 7.5, 0, 48, 16, 17.5, BRICK, B, 'tb'); S.box(0, 8, 0, 13.4, 17, 25.6, BRICK, B, 'tb'); pitched(S, [-24, 0], [24, 0], 8.8, 15.5, 21.5, DARK, SH, { wall: BRICK, wallCode: B, hipB: 5 }); pitched(S, [0, -12.8], [0, 12.8], 6.7, 16.5, 21.5, DARK, SH, { wall: BRICK, wallCode: B });
  for (const s of [1, -1]) { S.box(-21.5, 13, s * 8.9, 6, 27, 6, BRICK, B, 'tb'); S.box(-21.5, 26.6, s * 8.9, 6.6, 0.5, 6.6, PALE); square(S, -21.5, s * 8.9, 26.8, 27.6, 3.3, 2.6, COPPER, G); dome(S, -21.5, s * 8.9, 27, 2.5, 5); }
  S.box(0, 21, 0, 12.6, 5, 12.6, BRICK, B, 'tb'); S.box(0, 23.6, 0, 13.2, 0.4, 13.2, PALE); dome(S, 0, 0, 23.6, 5.2, 6, 12);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { S.box(a * 7.6, 11, b * 7.6, 3.6, 24, 3.6, BRICK, B, 'tb'); dome(S, a * 7.6, b * 7.6, 23, 1.6, 2.2); } for (const [a, b] of [[5.2, 13], [-5.2, 13], [5.2, -13], [-5.2, -13], [24, 4], [24, -4]]) dome(S, a, b, 15.5, 1.15, 1.4, 6);
}
