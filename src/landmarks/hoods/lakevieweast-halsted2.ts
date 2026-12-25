import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { warm, type Kit } from '../exteriors/kit';
import { stage, type XZ } from '../exteriors/roofs';
import { bay, doors, house, iron, pierced, sash, shop } from '../exteriors/townhouses';
import { lot, sheet } from './northcenter-parts';

/** The east side of Halsted Street from Aldine to Roscoe after street photos of 2022: in the frame of a front z runs to the reader's left, which is north. */
const B = M.BRICK, CUT = M.CONCRETE, WEST: XZ = [-1, 0], SOUTH: XZ = [0, 1], NORTH: XZ = [0, -1], BLACK = 0x24262a, LIME = 0xd2c7ae, WHITE = 0xe9e7df;
export const EASTSIDE: XZ[][] = [
  [[64.54, -2496.45], [65.3, -2457.28], [96.85, -2457.93], [96.09, -2497.26]],
  [[62.99, -2512.9], [63.9, -2497.8], [81.02, -2499.12], [80.83, -2512.84]],
  [[62.93, -2557.84], [63.09, -2535.8], [63.7, -2533.9], [65.44, -2532.64], [87.44, -2533.21], [86.9, -2557.99]],
  [[63.3, -2566.36], [63.34, -2558.14], [96.33, -2557.59], [95.97, -2566.5]],
  [[61.83, -2605.19], [62.32, -2566.65], [94.36, -2566.9], [95.14, -2605.84]],
  [[60.6, -2614], [61.52, -2605.94], [95.2, -2606.86], [95.7, -2614.6]],
];
const cloth = (S: Shape, z: number, w: number, y: number, d: number, drop: number, c: number) => { S.quad([0.08, y, z + w / 2], [0.08, y, z - w / 2], [d, y - drop, z - w / 2], [d, y - drop, z + w / 2], c, M.FABRIC, true); sheet(S, d + 0.01, y - drop - 0.25, y - drop, z - w / 2, z + w / 2, c, M.FABRIC); };

/** 3311 to 3331: one long storey of tan brick, piers with small caps, broad panes over a foot of brick. */
export function e3311(k: Kit) {
  const W = 0xb99a74, r = EASTSIDE[0]; house(k, { ring: r, y: 5.03, h: 5.4, wall: W, side: 0xa58a6c, to: [WEST, SOUTH], coping: 0xc9b896 }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, -1, 5.4, -h, h, W, B); if (i) { for (let j = 0; j < 4; j++) S.box(0.08, 2.4, -h + 2 + j * ((l - 4) / 3), 0.16, 6, 0.8, W, B, 'k'); return; } const n = 7, c = l / n; for (let j = 0; j <= n; j++) S.box(0.16, 2.4, h - c * j, 0.32, 6.4, 0.75, 0xa98a66, B, 'k'); for (let j = 0; j <= n; j++) S.box(0.18, 5.68, h - c * j, 0.5, 0.18, 0.9, LIME, CUT);
    const N = ['BOOKS', '', 'PHARMACY', '', '', 'COFFEE', '']; for (let j = 0; j < n; j++) { const z = h - c * (j + 0.5); shop(p, S, { goods: true, z: [z - c / 2 + 0.4, z + c / 2 - 0.4], name: N[j] || undefined, bg: ['#7d2f4a', '#24282a', '#3c4a44'][j % 3], frame: 0x5d5048, top: 3.7, seed: j + 20, door: j % 2 ? z + 1.4 : z - 1.4 }); }
  });
}
/** 3337 to 3341, 1901: brick painted cream, slanted bays with panels of mauve and white, a mauve cornice, green iron before the windows, green shop fronts. */
export function e3337(k: Kit) {
  const CR = 0xd9d3c3, PINK = 0x9a6f86, GREEN = 0x2f6a4d, r = EASTSIDE[1]; const { p } = house(k, { ring: r, y: 4.93, h: 11.7, wall: CR, side: 0xa99a80, to: WEST, coping: PINK }, (S, l, _i, q) => {
    const h = l / 2; sheet(S, 0, -1, 11.7, -h, h, CR, B); S.box(0.3, 11.2, 0, 0.6, 0.4, l + 0.2, PINK, 0, 'k'); S.box(0.14, 10.8, 0, 0.28, 0.3, l, WHITE, 0, 'k'); for (let j = 0; j < 20; j++) S.box(0.3, 10.95, -h + 0.4 + ((l - 0.8) * j) / 19, 0.4, 0.2, 0.18, PINK, 0, 'kt');
    for (const z of [1.6, -1.6]) for (const y of [4.9, 8]) sash(S, y, z, 1, 1.95, y + z, { trim: WHITE, frame: 0x2f5a48, head: 0.3 }); for (const y of [4.75, 7.85]) { S.box(0.55, y - 0.05, 0, 1, 0.08, 4.6, GREEN); iron(S, 1.02, -2.3, 2.3, y, 0.95, GREEN, 0.3); }
    shop(q, S, { goods: true, z: [1.1, h - 0.2], bg: '#2f6a4d', name: 'GIFTS', frame: GREEN, top: 3.8, seed: 31 }); shop(q, S, { goods: true, z: [-h + 0.2, -1.1], bg: '#2f6a4d', name: 'CANDLES', frame: GREEN, top: 3.8, seed: 32 }); win(S, 0.02, 0.1, 0, 1.4, 2.7, { cols: 2, rows: 2, frame: 0xa86a32, trim: WHITE, head: 0.4, sill: false, lit: true });
  });
  for (const [a, b] of [[0.04, 0.3], [0.7, 0.96]]) bay(p, r[0], r[1], a, b, 0.95, 4.1, 11.9, WHITE, (S, l) => { for (const y of [4.95, 8.05]) win(S, 0, y, 0, Math.min(1.5, l - 0.3), 1.8, { cols: l > 1.4 ? 2 : 1, rows: 2, frame: 0xf2f0ea, sill: false, lit: lot(y + l + a) < 0.5 }); for (const y of [4.2, 7.15, 10.2]) sheet(S, 0.03, y, y + 0.5, -l / 2 + 0.12, l / 2 - 0.12, PINK); sheet(S, 0.05, 11, 11.8, -l / 2, l / 2, PINK); }, { code: 0, cap: PINK });
}
/** 3343 to 3349 at Buckingham, 1911: orange tan brick with a round corner, a dark cornice on brackets, pairs of doors with small iron balconies, a dark bar below. */
export function e3345(k: Kit) {
  const W = 0xb58557, DK = 0x3a3230, r = EASTSIDE[2]; house(k, { ring: r, y: 4.97, h: 11.1, wall: W, side: 0xa58d72, to: [WEST, SOUTH, [-0.7, 0.7]], coping: DK }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, 3.9, 11.1, -h, h, W, B); sheet(S, 0, -1, 3.9, -h, h, 0x33363a, 0); S.box(0.06, 3.95, 0, 0.16, 0.24, l, LIME, CUT, 'k'); S.box(0.35, 10.75, 0, 0.7, 0.3, l + 0.3, DK, 0, 'k'); for (let j = 0; j < l / 0.75 - 1; j++) S.box(0.3, 10.45, -h + 0.5 + j * 0.75, 0.5, 0.32, 0.2, DK, 0, 'kt');
    if (l < 4) { for (const y of [4.9, 8]) sash(S, y, 0, Math.min(1, l - 0.5), 1.75, y + l, { trim: LIME, frame: WHITE }); win(S, 0.02, 0.05, 0, Math.min(1.5, l - 0.3), 2.8, { cols: 2, rows: 1, frame: BLACK, sill: false, lit: true }); return; }
    const step = 4.4, n = Math.floor(l / step); for (let j = 0; j < n; j++) { const z = h - 2.4 - j * ((l - 4.8) / Math.max(1, n - 1)); for (const y of [4.5, 7.6]) { win(S, 0.01, y, z, 1.8, 2.2, { cols: 2, rows: 2, frame: WHITE, trim: LIME, head: 0.26, sill: false, lit: lot(j + y + i) < 0.5 }); S.box(0.28, y - 0.06, z, 0.56, 0.1, 2.3, BLACK); iron(S, 0.54, z - 1.15, z + 1.15, y, 0.92, BLACK, 0.2); if (j) sash(S, y + 0.4, z + step / 2, 0.8, 1.6, y + j, { trim: LIME, frame: WHITE }); } }
    if (i === 0) { shop(p, S, { goods: true, z: [2, h - 0.6], name: 'CLUB', bg: '#3f4745', frame: 0x33363a, top: 3.7, seed: 41 }); shop(p, S, { goods: true, z: [-h + 0.4, 1], bg: '#33363a', frame: 0x33363a, top: 3.7, seed: 42 }); S.box(0.15, 1.7, 1.5, 0.3, 4.4, 0.9, W, B, 'k'); } else for (let j = 0; j < 4; j++) win(S, 0.02, 0.9, h - 3 - j * 4.6, 2.6, 2.1, { cols: 3, rows: 1, frame: BLACK, sill: false, lit: j < 2 });
  });
}
/** 3351, 2021: black glazed brick, one great balcony cut into it over a black shop, glass rails and a floor set back on top. */
export function e3351(k: Kit) {
  const W = 0x3c3d42, r = EASTSIDE[3]; const { p } = house(k, { ring: r, y: 4.98, h: 11.4, wall: W, side: 0x8a8680, to: WEST, coping: 0x2a2b2e }, (S, l, _i, q) => {
    const h = l / 2; pierced(S, l, 3.9, 11.4, W, M.TILE, [4.6, 7.9].map((y, i) => ({ z: [-h + 1, h - 1], y: [y, y + 2.8], d: 2.2, inner: 0x2f3034, back: doors(S, 0, l - 2.6, y, 2.4, 5, BLACK, i > 0) }))); for (const y of [4.6, 7.9]) { iron(S, 0.06, -h + 1, h - 1, y, 1.05, BLACK, 0.22); S.box(0.06, y - 0.16, 0, 0.16, 0.22, l - 1.7, 0xb9b6ae, CUT, 'k'); }
    sheet(S, 0, -1, 3.9, -h, h, W, M.TILE); shop(q, S, { goods: true, z: [-h + 0.5, h - 2.2], name: 'BARBER & CLOTHES', bg: '#1b1c1f', fg: '#e9e4da', frame: BLACK, top: 3.8, seed: 51 }); win(S, 0.02, 0.05, h - 1.3, 1, 2.4, { cols: 1, rows: 1, frame: 0x4a4b50, glass: 0x4a4b50, sill: false }); S.box(0.04, 11.95, 0, 0.05, 1, l - 0.3, 0x8fa8b2, M.GLASS); S.box(0.04, 12.48, 0, 0.08, 0.06, l - 0.3, BLACK);
  });
  const [u, , v] = p.local(82, 0, -2562.1); p.box(u, 12.9, v, 24, 3.4, 7.6, 0x55575c, M.METAL, 'b'); const S = p.frame(u - 12, 0, v, Math.PI).draw; win(S, 0.03, 11.4, 0, 6.4, 2.6, { cols: 5, rows: 1, frame: BLACK, sill: false, lit: true }); p.frame();
}
/** 3353 to 3359, the long old bar in four parts: low red brick under a stepped edge, an open court with ivy before a hall with a curved gable, ribbed metal, red brick again. */
export function e3355(k: Kit) {
  const RED = 0x8d4538, IVY = 0x4f7a3c, y0 = 4.94, part = (a: number, b: number, x0: number, x1: number): XZ[] => [[x0 - 0.2, -b], [x0, -a], [x1, -a], [x1, -b]];
  const low = (a: number, b: number, tint: number, seed: number) => house(k, { ring: part(a, b, 62.2, 71.5), y: y0, h: 4.8, wall: RED, side: 0x8a5a4a, to: WEST }, (S, l) => { const h = l / 2; sheet(S, 0, -1, 4.8, -h, h, RED, B); S.box(0.02, 5.1, 0, 0.36, 0.7, l * 0.42, RED, B); S.box(0.02, 5.5, 0, 0.44, 0.12, l * 0.42 + 0.1, LIME, CUT); S.box(0.05, 4.2, 0, 0.12, 0.2, l, LIME, CUT, 'k'); const n = Math.max(2, Math.round(l / 3.2)); for (let j = 0; j < n; j++) { const z = h - (l * (j + 0.5)) / n; win(S, 0.02, j === 1 ? 0.05 : 0.9, z, l / n - 0.9, j === 1 ? 2.6 : 1.8, { cols: 2, rows: 1, frame: BLACK, sill: j !== 1, lit: lot(j + seed) < 0.8, trim: LIME }); cloth(S, z, l / n - 0.5, 3.6, 1.05, 0.75, j % 2 && seed > 1 ? 0x77756f : tint); } });
  low(2566.8, 2575.4, 0xb5304a, 1); low(2592.5, 2605.2, 0xb5304a, 2);
  house(k, { ring: part(2583.2, 2592.4, 62, 71.5), y: y0, h: 4.4, wall: 0x9a9da0, side: 0x7c7f82, to: WEST, coping: 0x5d6063 }, (S, l) => { const h = l / 2; sheet(S, 0, -1, 4.4, -h, h, 0x9a9da0, M.CORRUGATED); for (let j = 0; j <= 4; j++) S.box(0.05, 1.8, -h + (l * j) / 4, 0.1, 5.2, 0.08, 0x6d7073, 0, 'k'); win(S, 0.04, 0.05, -h + 1.4, 1.1, 2.4, { cols: 1, rows: 1, frame: 0x7a4a30, sill: false, lit: true }); });
  // The hall behind the court, with ivy up to the curve of its gable, and a great square of cloth over the tables.
  house(k, { ring: part(2566.8, 2605.2, 71.6, 94.6), y: y0, h: 8.2, wall: RED, side: 0x9a8370, to: WEST }, (S, l) => { const h = l / 2; sheet(S, 0, -1, 8.2, -h, h, RED, B); const w = 5.2, z0 = h - 12.5; for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, b = (Math.PI * (i + 1)) / 8, q = (t: number, e = 0) => [0.03, 8.1 + Math.sin(t) * (1.7 + e), z0 + Math.cos(t) * (w + e)]; S.quad(q(a), q(b), [0.03, 8.1, z0 + Math.cos(b) * w], [0.03, 8.1, z0 + Math.cos(a) * w], RED, B, true); S.quad(q(a), q(a, 0.2), q(b, 0.2), q(b), LIME, CUT, true); } if (warm()) for (const [z, e, y1] of [[z0 + 2.6, 2.6, 8.4], [z0 - 2.6, 2, 7.2], [z0, 1.6, 5.2]]) sheet(S, 0.06, 0, y1, z - e / 2, z + e / 2, IVY, M.IVY); for (const z of [z0 + 1, z0 - 1.6]) win(S, 0.05, 0.1, z, 1.6, 2.5, { cols: 2, rows: 1, frame: BLACK, sill: false, lit: true }); });
  const p = k.at(62.3, -2579.3, Math.PI, y0), D = p.draw, T = p.thin; T.quad([0, 3.1, 3.7], [0, 3.1, -3.7], [-5, 6, -3.7], [-5, 6, 3.7], 0xc9c2b0, M.FABRIC, true); for (const s of [1, -1]) { D.beam([0, 0, s * 3.7], [0, 3.1, s * 3.7], 0.1, 0x5d6063); p.post(0, s * 3.7, 0.1, 0, 3); D.box(-0.05, 0.6, s * 2.55, 0.1, 1.2, 2.2, 0x33363a); p.fence(0, s * 1.45, 0, s * 3.7, -0.5, 1.2); D.box(-3, 0.4, s * 2, 0.8, 0.08, 0.8, 0x7a4a30); D.box(-3, 0.2, s * 2, 0.1, 0.4, 0.1, BLACK); p.post(-3, s * 2, 0.45, 0, 0.5); }
}
/** 3361 at Roscoe: orange brick with stone heads, dark metal oriels on the corner and in the middle of the front, a bar behind dark panes. */
export function e3361(k: Kit) {
  const W = 0xb27a55, DK = 0x3b3b3d, r = EASTSIDE[5]; const { p } = house(k, { ring: r, y: 4.81, h: 11.85, wall: W, side: 0xa58d72, to: [WEST, NORTH], coping: DK }, (S, l, i, q) => {
    const h = l / 2; sheet(S, 0, -1, 11.85, -h, h, W, B); S.box(0.25, 11.5, 0, 0.5, 0.4, l + 0.2, DK, 0, 'k'); S.box(0.1, 11.1, 0, 0.2, 0.2, l, DK, 0, 'k'); S.box(0.06, 3.95, 0, 0.2, 0.3, l, DK, 0, 'k'); const n = i ? 9 : 2; for (let j = 0; j < n; j++) { const z = i ? -h + 4.4 + j * 3.4 : -h + 1.4 + j * 2.3; for (const y of [4.8, 8]) sash(S, y, z, 1, 1.9, y + j, { trim: LIME, head: 0.32, frame: WHITE }); if (i && j > 3) sash(S, 1.2, z, 0.95, 1.6, j, { trim: LIME, frame: WHITE }); }
    if (!i) shop(q, S, { goods: true, z: [-h + 0.2, h - 0.2], name: 'BAR', bg: '#26282a', frame: DK, top: 3.8, seed: 61 }); else shop(q, S, { goods: true, z: [-h + 0.4, -h + 14], bg: '#26282a', frame: DK, top: 3.8, seed: 62, door: -h + 11 });
  });
  const Q = k.at(61.1, -2613.3, Math.PI * 0.75, 4.81), D = Q.draw, T8 = Math.PI / 8; stage(D, 0, 0, 3.5, 4.4, 0.5, 1.8, 8, DK, 0, { turn: T8 }); stage(D, 0, 0, 4.4, 12.2, 1.8, 1.8, 8, DK, 0, { turn: T8 }); stage(D, 0, 0, 11.8, 12.6, 2, 2.1, 8, 0x2b2c2e, 0, { turn: T8, cap: true }); Q.block([[-1.2, -1.2], [1.6, -1.2], [1.6, 1.2], [-1.2, 1.2]], 4, 12);
  for (const i of [-2, -1, 0, 1, 2]) { Q.frame(0, 0, 0, (i * Math.PI) / 4); for (const y of [4.95, 8.15]) win(D, 1.67, y, 0, 0.9, 1.75, { cols: 1, rows: 2, frame: WHITE, sill: false, lit: lot(i + y) < 0.5 }); } Q.frame(); p.frame();
}
export const eastside: ((k: Kit) => void)[] = [e3311, e3337, e3345, e3351, e3355, e3361];
