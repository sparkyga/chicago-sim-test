import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { bay, doors, house, iron, pierced, sash, shop, stoop } from '../exteriors/townhouses';
import { ironFence } from './parts';
import { arc, lot, sheet } from './northcenter-parts';
import { inside } from './northcenter-shops';
import { twin } from './lakevieweast-halsted';

/** The west side of Clark Street from the old cinema to School Street after street photos of 2022: in the frame of a front z runs to the reader's left, which is south. */
const B = M.BRICK, CUT = M.CONCRETE, TO: XZ = [0.857, -0.515], BLACK = 0x24262a, WHITE = 0xe9e7df;
export const CLARK: XZ[][] = [
  [[-153.67, -2307.45], [-139.68, -2284.34], [-132.19, -2288.85], [-116.42, -2296.35], [-131.91, -2322.37], [-145.4, -2313.9]],
  [[-164.31, -2311.65], [-160.85, -2305.99], [-132.37, -2322.98], [-135.92, -2328.92]],
  [[-164.43, -2320.19], [-161.69, -2315.6], [-135.92, -2328.92], [-139.77, -2335.36]],
  [[-168.61, -2327.24], [-164.43, -2320.19], [-139.77, -2335.36], [-143.77, -2342.06]],
  [[-164.26, -2337.27], [-160.95, -2331.75], [-143.77, -2342.06], [-147.1, -2347.64]],
  [[-169.39, -2344.31], [-166.08, -2338.95], [-150.6, -2348.3], [-153.9, -2353.7]],
  [[-205.94, -2357.84], [-190.94, -2332.26], [-159.57, -2351.95], [-162.28, -2356.17], [-156.88, -2359.95], [-168.79, -2380.61]],
  [[-194.3, -2374.5], [-190.5, -2367.9], [-168.2, -2381.3], [-172, -2387.9]],
];
export const CLARK_AT: XZ[] = [[-136.3, -2302.1], [-148.4, -2317.4], [-152.7, -2322.3], [-154.1, -2331.2], [-153.6, -2342], [-157.6, -2347.3], [-174.1, -2356.5], [-183.3, -2377.3]];
const lozenge = (S: Shape, z: number, y: number, r: number, c: number) => S.quad([0.04, y, z + r * 2], [0.04, y - r, z], [0.04, y, z - r * 2], [0.04, y + r, z], c, 0, true);

/** 3230 to 3238, 1897, new front of the twenties: thirty metres of buff brick, bands of lozenges under the edge, two stone doorways with gables, shops under red cloth. */
export function c3230(k: Kit) {
  const W = 0xb8956a, ST = 0xc4b8a0, r = CLARK[0]; house(k, { ring: r, y: 8, h: 11.1, wall: W, side: 0xa88f74, to: TO, coping: ST }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, -1, 11.1, -h, h, W, B); if (i !== 3) return; for (let j = 0; j < 9; j++) lozenge(S, h - 1.8 - j * ((l - 3.6) / 8), 10.35, 0.3, 0xd3c39f); for (const y of [9.75, 7.05]) S.box(0.03, y, 0, 0.08, 0.14, l, ST, CUT, 'k');
    const c: [number, number][] = [[1.9, 2], [4.9, 1], [8.3, 1], [11.6, 2], [15, 2], [18, 1], [21.4, 1], [24.4, 2], [28.2, 2]]; for (const [u, n] of c) for (const y of [4.5, 7.55]) win(S, 0.01, y, h - u, n > 1 ? (y < 5 ? 1.95 : 2) : 0.95, 1.6, { cols: n, rows: 2, frame: 0x35302c, trim: ST, lit: lot(u + y) < 0.45 });
    for (const u of [9.2, 19.4]) { const z = h - u; S.box(0.14, 1.6, z, 0.28, 4.2, 2.2, ST, CUT, 'k'); win(S, 0.29, 0.1, z, 1.15, 2.6, { cols: 1, rows: 2, frame: BLACK, sill: false, lit: true, arch: true }); S.quad([0.32, 3.7, z + 1.45], [0.32, 3.7, z - 1.45], [0.32, 4.35, z], [0.32, 4.35, z], ST, CUT, true); for (const s of [1, -1]) S.beam([0.3, 3.7, z + s * 1.5], [0.3, 4.4, z], 0.22, ST, CUT); }
    shop(p, S, { goods: true, z: [h - 7.9, h - 1.7], name: 'GAMES', bg: '#ece6d8', fg: '#3a2c26', frame: 0x6b4a35, top: 3.7, seed: 71 }); for (const [a, b, n] of [[10.4, 18.2, 'PAINT'], [20.6, 29.6, 'COLORS']] as [number, number, string][]) { shop(p, S, { goods: true, z: [h - b, h - a], name: n, bg: '#a3242e', frame: 0x8d2a2c, cloth: 0xa3242e, top: 3.8, seed: a }); }
  });
}
/** 3240: a wooden house of 1894 in white shingles over dark grey brick, dark window frames. */
export function c3240(k: Kit) {
  const W = 0xd9d7cf, r = CLARK[1]; house(k, { ring: r, y: 8.1, h: 11.9, wall: W, side: 0xcfccc2, code: M.BOARDS, to: TO, coping: WHITE }, (S, l) => {
    const h = l / 2; sheet(S, 0, 3.9, 11.9, -h, h, W, M.SHINGLE); sheet(S, 0, -1, 3.9, -h, h, 0x54555a, B); S.box(0.05, 3.95, 0, 0.12, 0.2, l, WHITE, 0, 'k'); for (const y of [5.2, 8.5]) { win(S, 0.01, y, 1, 2.7, 1.5, { cols: 3, rows: 2, frame: 0x4a4038, trim: 0x4a4038, lit: y > 8 }); win(S, 0.01, y, -2.1, 0.95, 1.5, { cols: 1, rows: 2, frame: 0x4a4038, trim: 0x4a4038 }); }
    win(S, 0.02, 0.8, 1.2, 2.6, 2, { cols: 2, rows: 1, frame: BLACK, lit: true, trim: 0x44454a }); win(S, 0.02, 0.05, -1.5, 1.9, 2.5, { cols: 2, rows: 1, frame: BLACK, sill: false });
  });
}
/** 3244: a front made of river stones, 1899 under it, small pairs of windows, a dark sign, a white door. */
export function c3244(k: Kit) {
  const W = 0xa89c8a, r = CLARK[2]; house(k, { ring: r, y: 8.07, h: 12.2, wall: W, side: 0x9c8b78, to: TO, coping: 0xb9ae9c }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 12.2, -h, h, W, M.STONE); for (let j = 0; j < 46; j++) { const z = -h + 0.35 + lot(j) * (l - 0.7), y = 0.2 + lot(j + 50) * 11.6, a = 0.14 + lot(j + 99) * 0.2; if ((y > 3 && y < 4) || y < 2.8) continue; S.ball(0, y, z, 0.13, a * 0.7, a, 6, [0x6f6259, 0x8a7a6c, 0xc0b4a2, 0x7c5f55][j % 4], CUT); }
    for (const y of [4.9, 8.2]) { for (const z of [1.9, 0.8]) win(S, 0.05, y, z, 0.85, 1.25, { cols: 1, rows: 2, frame: 0x3a3530, trim: 0x8b7f6f, lit: lot(z + y) < 0.5 }); win(S, 0.05, y, -2.2, 0.95, 1.15, { cols: 1, rows: 2, frame: 0x3a3530, trim: 0x8b7f6f }); }
    shop(p, S, { goods: true, z: [-h + 2, h - 0.3], name: 'LOUNGE', bg: '#17181a', fg: '#f1efe8', frame: 0x2b2624, top: 3.9, seed: 81 }); win(S, 0.05, 0.05, -h + 1.1, 0.95, 2.3, { cols: 1, rows: 1, frame: WHITE, glass: 0xdedbd2, sill: false }); S.box(0.7, 4.7, 0.2, 1.2, 1.5, 0.14, 0x1b1c1e);
  });
}
/** 3246, 1894: brown brick with bands of pale stone, an oriel of dark green metal with a pointed gable, a green cornice, a striped awning. */
export function c3246(k: Kit) {
  const W = 0x5d4037, ST = 0xc6b48f, GR = 0x3b4a40, r = CLARK[3]; const { p } = house(k, { ring: r, y: 7.96, h: 12.2, wall: W, side: 0x9a7c66, to: TO, coping: GR }, (S, l, _i, q) => {
    const h = l / 2; sheet(S, 0, -1, 12.2, -h, h, W, B); for (const y of [4.3, 5, 6.9, 8.1, 8.8, 10.4]) S.box(0.04, y, 0, 0.1, 0.24, l, ST, CUT, 'k'); S.box(0.28, 11.75, 0, 0.56, 0.4, l + 0.1, GR, 0, 'k'); S.box(0.12, 11.3, 0, 0.24, 0.4, l, GR, 0, 'k'); for (let j = 0; j < 12; j++) S.box(0.26, 11.45, -h + 0.4 + j * ((l - 0.8) / 11), 0.36, 0.26, 0.18, GR, 0, 'kt');
    for (const y of [5.1, 8.5]) sash(S, y, -2.1, 0.95, 1.75, y, { trim: ST, head: 0.3, frame: 0x2f3a34 }); shop(q, S, { goods: true, z: [-h + 1.6, h - 0.1], frame: GR, bg: '#2b332e', cloth: [0x9c2f2c, 0x26262a], top: 4, seed: 91 }); win(S, 0.02, 0.05, -h + 0.8, 1, 2.9, { cols: 1, rows: 2, frame: 0x4a3226, sill: false, lit: true });
  });
  bay(p, r[2], r[3], 0.08, 0.56, 0.9, 4.4, 12.4, GR, (S, l) => { for (const y of [5.1, 8.5]) win(S, 0, y, 0, l > 1.3 ? l - 0.35 : l - 0.25, 1.9, { cols: l > 1.3 ? 2 : 1, rows: 2, frame: 0x55665b, sill: false, lit: y > 8 }); sheet(S, 0.03, 7.2, 8.1, -l / 2 + 0.1, l / 2 - 0.1, 0x4a5b4f); }, { code: 0, cap: GR });
  const [u, , v] = p.local(-141.05, 0, -2337.52), D = p.frame(u, 0, v, Math.atan2(0.515, 0.857) - p.a).draw; D.quad([0.95, 12.45, 1.9], [0.95, 12.45, -1.9], [0.75, 14, 0], [0.75, 14, 0], GR, 0, true); for (const s of [1, -1]) D.quad([0.95, 12.45, s * 1.9], [-1.4, 12.45, s * 1.9], [-1.4, 14, 0], [0.75, 14, 0], 0x33403a, M.SHINGLE, true); D.ball(0.75, 14.15, 0, 0.1, 0.25, 0.1, 6, GR); p.frame();
}
/** 3248: a narrow house in smooth grey boards over a dark shop. */
export function c3248(k: Kit) {
  const W = 0x9d978f, r = CLARK[4]; house(k, { ring: r, y: 7.87, h: 11.3, wall: W, side: 0x8f8a83, code: M.BOARDS, to: TO, coping: WHITE }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 11.3, -h, h, W, M.BOARDS); S.box(0.06, 11, 0, 0.14, 0.4, l, WHITE, 0, 'k'); for (const y of [4.6, 7.9]) { win(S, 0.01, y, 1.5, 0.95, 1.75, { cols: 1, rows: 2, frame: WHITE, trim: WHITE, lit: y > 7 }); win(S, 0.01, y, -1.2, 2.3, 1.75, { cols: 2, rows: 2, frame: WHITE, trim: WHITE }); }
    shop(p, S, { goods: true, z: [-h + 0.2, h - 0.2], name: 'CORNER SHOP', bg: '#c4622a', frame: 0x2b2c2f, top: 3.7, seed: 95 });
  });
}
/** 3250, 1890s: dark red brick behind an iron fence, a slanted bay as high as the house, a stoop to a door under a round arch. */
export function c3250(k: Kit) {
  const W = 0x7f3b2e, ST = 0x9a5a48, r = CLARK[5], y = 1.1; const { p } = house(k, { ring: r, y: 7.95, h: 12.3, wall: W, side: 0x94705c, to: TO, coping: 0x6b3327 }, (S, l, _i, q) => {
    const h = l / 2; sheet(S, 0, -1, 12.3, -h, h, W, B); for (let j = 0; j < 4; j++) S.box(0.04 + j * 0.04, 11.5 + j * 0.13, 0, 0.1 + j * 0.06, 0.12, l, W, B, 'k'); for (const f of [5.1, 8.4]) win(S, 0.01, f, -2, 0.95, 1.9, { cols: 1, rows: 2, frame: WHITE, trim: ST, lit: f > 8, head: 0.3 });
    arc(S, 0.08, y + 1.9, -2, 0.62, 0.36, ST, CUT, 10); for (const s of [1, -1]) S.box(0.08, y + 0.95, -2 + s * 0.8, 0.2, 1.9, 0.36, ST, CUT, 'k'); win(S, 0.04, y, -2, 1.24, 2.52, { cols: 1, rows: 2, frame: 0x2b2220, sill: false, lit: true, arch: true }); stoop(q, S, -2, 1.5, y, 0xa39a8b);
  });
  bay(p, r[2], r[3], 0.05, 0.6, 0.9, -0.6, 11.9, W, (S, l) => { for (const f of [1.8, 5.1, 8.4]) { win(S, 0, f, 0, l > 1.3 ? 1.15 : 0.7, 1.9, { cols: 1, rows: 2, frame: WHITE, trim: ST, head: 0.3, lit: lot(f + l) < 0.5 }); S.box(0.03, f - 0.35, 0, 0.08, 0.16, l, ST, CUT, 'k'); } }, { cap: 0x6b3327 });
  ironFence(k, [[-147.4, -2348.2], [-150.4, -2353.4], [-153.7, -2351.6]], { h: 1.2, gates: [[-149.7, -2352]], gap: 1.3 });
}
/** 3252 to 3260: five floors of red brick, 2003, three stacks of black balconies between piers of windows, a floor of pale stone below with the mouth of a garage. */
export function c3256(k: Kit) {
  const W = 0x84493a, ST = 0xb5a68f, r = CLARK[6], ys = [5, 8.05, 11.1, 14.15]; house(k, { ring: r, y: 7.87, h: 17.85, wall: W, side: 0x9c7a66, to: TO, coping: ST }, (S, l, i, p) => {
    const h = l / 2; if (i !== 4) { sheet(S, 0, -1, 17.85, -h, h, W, B); return; } const at = [h - 1.8, 0, -h + 1.8], w = [2.9, 4.4, 2.9];
    pierced(S, l, 4.4, 17.85, W, B, at.flatMap((z, j) => ys.map((y, f) => ({ z: [z - w[j] / 2, z + w[j] / 2] as [number, number], y: [y, y + 2.6] as [number, number], d: 1.2, inner: 0x6f3d31, back: doors(S, z, w[j] - 0.5, y, 2.25, j === 1 ? 4 : 2, BLACK, lot(j * 3 + f) < 0.6) })))); at.forEach((z, j) => { for (const y of ys) { S.box(0.5, y - 0.1, z, 1, 0.24, w[j] + 0.2, BLACK); iron(S, 0.98, z - w[j] / 2, z + w[j] / 2, y, 1.02, BLACK, 0.3); } });
    for (const c of [1, -1]) { const z = c * 6.2; S.box(0.12, 11.2, z, 0.24, 13.6, 6.6, W, B, 'k'); for (const y of ys) { for (const e of [1.6, -1.6]) win(S, 0.25, y + 0.25, z + e, 2.4, 1.75, { cols: 2, rows: 2, frame: 0x8d8a80, trim: ST, head: 0.18, lit: lot(y + z + e) < 0.55 }); S.box(0.26, y - 0.35, z, 0.08, 0.16, 6.6, ST, CUT, 'k'); } S.box(0.14, 18.2, z, 0.4, 0.8, 6.7, W, B); S.box(0.14, 18.65, z, 0.5, 0.14, 6.9, ST, CUT); }
    sheet(S, 0, -1, 4.4, -h, h, ST, CUT); sheet(S, 0.02, 3, 4.1, -h, h, W, B); sheet(S, 0.04, -0.4, 2.8, h - 6, h - 0.9, 0x1d1e20); for (let j = 0; j < 5; j++) { win(S, 0.03, 0.4, h - 8.4 - j * 3.5, 2.3, 2.4, { cols: 2, rows: 2, frame: 0x55584f, trim: ST, sill: false, lit: j % 2 > 0 }); inside(p, j % 3 ? 'blinds' : 'plants', 0.062, 0.42, 2.78, h - 9.55 - j * 3.5, h - 7.25 - j * 3.5, j % 2); }
  });
}
/** 3262, 2025: four narrow floors over a shop, where a house with a bay of green copper stood. No photo was found: brick, windows and balconies are guessed after its neighbors of the same years. */
export const c3262 = (k: Kit) => twin(k, CLARK[7], 7.92, 15.4, 0x6d625c, 17, TO);
export const clark: ((k: Kit) => void)[] = [c3230, c3240, c3244, c3246, c3248, c3250, c3256, c3262];
