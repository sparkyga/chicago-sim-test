import { M } from '../../game/art';
import { win } from '../exteriors/facade';

import type { Kit } from '../exteriors/kit';
import { bar, pitched, type XZ } from '../exteriors/roofs';
import { bay, house, sash, shop, stoop, words } from '../exteriors/townhouses';
import { ironFence } from './parts';
import { arc, lot, mass, sheet } from './northcenter-parts';
import { inside } from './northcenter-shops';

/** Belmont Avenue at the trains, house by house after photos: in the frame of a front z runs to the reader's left, which is west on the north side of the street and east on the south side. */
const B = M.BRICK, CUT = M.CONCRETE, SOUTH: XZ = [0, 1], NORTH: XZ = [0, -1], BLACK = 0x24262a, WHITE = 0xe9e7df;
export const BELMONT: XZ[][] = [
  [[22.95, -2248.3], [23.5, -2231.8], [30.4, -2232.2], [30, -2248.5]],
  [[-4.86, -2258.73], [-4.19, -2228.85], [22.8, -2229.39], [22.12, -2258.81]],
  [[-130.4, -2204], [-129.8, -2168.29], [-116.12, -2168.5], [-116.7, -2204]],
  [[-143.4, -2205.52], [-142, -2160.6], [-131.07, -2160.67], [-132.1, -2205.5]],
  [[-154.62, -2205.2], [-153, -2183], [-144.15, -2183.19], [-143.45, -2205.5]],
  [[-230.71, -2203.68], [-229.23, -2158.55], [-215.06, -2158.9], [-216.53, -2204.03]],
  [[-245.79, -2203.18], [-244.78, -2158.68], [-230.8, -2159.02], [-231.31, -2203.68]],
];
export const BELMONT_AT: XZ[] = [[28.4, -2235.9], [9, -2243.9], [-123.3, -2196.4], [-137.1, -2185.5], [-148.2, -2195.8], [-222.9, -2181.3], [-238.1, -2181.7]];

/** 806, 1895: orange brick, a steep gable on carved brackets, stone hoods, a porch and a bay of maroon metal, beside it a small glass room with a roof of the same metal. */
export function b806(k: Kit) {
  const W = 0xa8593a, MA = 0x7d3a42, ST = 0xd8cba9, r = BELMONT[0], y = 1.15, { p } = mass(k, r, 6.98, 7.1, W, (S, l, i) => {
    if (i === 3) return; if (i !== 1) { for (const q of [1.5, 4.7]) for (let j = 0; j < 3; j++) sash(S, q, -l / 2 + 3 + j * 4.6, 0.85, 1.6, j + q, { trim: ST }); return; }
    S.box(0.05, 0.6, 0, 0.12, 0.24, l, ST, CUT, 'k'); for (const [z, w, n] of [[1.75, 1, 1], [-1.35, 1.9, 2]] as [number, number, number][]) { win(S, 0.02, 4.55, z, w, 1.75, { cols: n, rows: 2, frame: 0x5a3d2a, trim: ST, lit: n > 1 }); arc(S, 0.07, 6.05, z, w / 2 + 0.02, 0.3, ST, CUT, 8); }
    win(S, 0.03, y, 1.75, 1.15, 2.3, { cols: 1, rows: 2, frame: 0x3b2a22, sill: false, lit: true }); for (const s of [1, -1]) S.box(1.05, y + 1.25, 1.75 + s * 0.85, 0.16, 2.5, 0.16, MA, 0); S.box(0.6, y + 2.65, 1.75, 1.3, 0.3, 2.1, MA, 0); S.quad([1.3, y + 2.8, 2.85], [1.3, y + 2.8, 0.65], [0.05, y + 3.4, 0.75], [0.05, y + 3.4, 2.75], MA, M.SHINGLE, true); for (let j = 0; j < 7; j++) S.box(0.1, y + 3.5, 0.95 + j * 0.27, 0.05, 0.25, 0.05, BLACK);
  }, { low: 0 });
  stoop(p, p.frame(...front(p, r, 1)).draw, 1.75, 1.6, y, 0x9a8f82, 0.05); p.frame();
  bay(p, r[1], r[2], 0.46, 0.93, 1, -0.4, 4.1, W, (S, l) => { sheet(S, 0.03, 0.9, 1.35, -l / 2, l / 2, 0xb5bcae); win(S, 0.02, 1.4, 0, l > 1.4 ? 1.1 : 0.6, 2, { cols: 1, rows: 2, frame: 0xc9cdbf, trim: 0xc9cdbf, lit: true, arch: true }); for (const s of [1, -1]) S.box(0.06, 2.4, s * (l / 2 - 0.12), 0.14, 2.2, 0.14, MA, 0); S.box(0.06, 3.65, 0, 0.18, 0.4, l + 0.1, 0xc9cdbf, 0, 'k'); S.quad([0.18, 4.05, l / 2 + 0.1], [0.18, 4.05, -l / 2 - 0.1], [-0.55, 4.75, -l / 2 + 0.25], [-0.55, 4.75, l / 2 - 0.25], MA, M.SHINGLE, true); }, { cap: MA });
  const m = (a: XZ, b: XZ): XZ => { const [u, , v] = p.local((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); return [u, v]; }, A = m(r[1], r[2]), Z = m(r[0], r[3]); pitched(p.draw, A, Z, 3.46, 7.1, 11.9, 0x4d4642, M.SHINGLE, { wall: W, wallCode: B, over: 0.55 }); p.slopes(A, Z, 3.46, 7.1, 11.9);
  const S = p.frame(...front(p, r, 1)).draw; for (const e of [0.42, -0.42]) { win(S, 0.03, 8, e, 0.6, 1.5, { cols: 1, rows: 2, frame: 0x5a3d2a, trim: ST, arch: true, surround: 0.14 }); } for (const s of [1, -1]) { bar(S, [0.5, 6.75, s * 3.85], [0.5, 12, 0], 0.26, 0x6d5a3c); bar(S, [0.12, 7, s * 3.3], [0.12, 11.5, 0], 0.3, 0x6d5a3c); for (const f of [0.12, 0.5, 0.86]) S.box(0.28, 7 + 4.8 * f - 0.25, s * 3.35 * (1 - f), 0.6, 0.6, 0.2, 0x8a7a45, 0); } p.frame();
  const g: XZ[] = [[30, -2248.5], [30.45, -2233.4], [34.7, -2233.6], [33.2, -2248.6]]; mass(k, g, 6.9, 4.7, 0xaebbb4, (Q, l, i) => { if (i === 1) { Q.box(0.45, 1.9, 0, 0.9, 4.2, 2.6, 0xb9c4bc, 0, 'k'); Q.quad([1.05, 3.4, 1.5], [1.05, 3.4, -1.5], [0.1, 4.6, -1.1], [0.1, 4.6, 1.1], MA, M.SHINGLE, true); for (const z of [0.6, -0.6]) win(Q, 0.91, 1, z, 0.8, 2, { cols: 1, rows: 1, frame: WHITE, sill: false, lit: true, arch: true }); for (const z of [1.2, 0, -1.2]) Q.box(0.95, 2, z, 0.12, 2.6, 0.12, MA, 0); Q.box(0.06, 5, 0, 0.06, 0.6, l, 0xa8c0bd, M.GLASS); } }, { code: 0, low: 0.2 });
  ironFence(k, [[31, -2230.4], [34.6, -2230.6]], { h: 1.1, gates: false });
}
/** Middle and direction of a wall of an outline, for `frame`. */
function front(p: Parameters<typeof bay>[0], r: XZ[], i: number): [number, number, number, number] { const a = p.local(r[i][0], 0, r[i][1]), b = p.local(r[(i + 1) % r.length][0], 0, r[(i + 1) % r.length][1]); return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]))]; }

/** 812 to 820, 1928: two storeys of cream terra cotta between fluted piers, green panels under the edge, a shop floor of dark green marble. */
export function b812(k: Kit) {
  const CR = 0xcdc4ac, GR = 0x33423e; house(k, { ring: BELMONT[1], y: 7.05, h: 7.9, wall: CR, side: 0x9a8a76, to: SOUTH, coping: CR }, (S, l, _i, p) => {
    const h = l / 2, n = 5, w = (l - 1.6) / n; sheet(S, 0, -1.2, 7.9, -h, h, CR, M.TILE); for (const e of [1, -1]) { S.box(0.2, 3.2, e * (h - 0.45), 0.4, 8.6, 0.9, CR, M.TILE, 'kb'); S.box(0.2, 7.9, e * (h - 0.45), 0.6, 0.9, 1.1, CR, CUT); S.disc(0.42, 7, e * (h - 0.45), 0.3, 10, 0xb0a68c, CUT); }
    sheet(S, 0.03, -1.2, 4, -h + 0.9, h - 0.9, GR, M.STONE); for (let j = 0; j < n; j++) { const z = h - 0.8 - w * (j + 0.5); if (j) S.box(0.12, 6, z + w / 2, 0.24, 3.4, 0.5, CR, M.TILE, 'k'); win(S, 0.02, 4.75, z, w - 1.1, 1.5, { cols: 4, rows: 2, frame: 0xe6e3d6, trim: 0xb0a68c, lit: lot(j) < 0.5 }); sheet(S, 0.04, 6.65, 7.05, z - w / 2 + 0.6, z + w / 2 - 0.6, 0x7f9a93, M.TILE); if (j === 2) { sheet(S, 0.05, 0, 3.2, z - 1.6, z + 1.6, 0x17181a); win(S, 0.06, 0.05, z, 1.9, 2.5, { cols: 2, rows: 1, frame: BLACK, sill: false, lit: true }); } else shop(p, S, { goods: j % 2 ? 'shelves' : 'clothes', z: [z - w / 2 + 0.3, z + w / 2 - 0.3], frame: 0x28332f, top: 3.7, seed: j + 101 }); }
    S.box(0.16, 7.35, 0, 0.34, 0.24, l, CR, CUT, 'k'); S.box(0.1, 4.2, 0, 0.24, 0.26, l, CR, CUT, 'k');
  });
}
/** 855, 2007: a front that waves like a curtain of brushed steel, glass boxes pushed out of it on three floors, tall glass below. */
export function b855(k: Kit) {
  const r = BELMONT[2], ST = 0x7c8893, H = 15.4; const { p } = mass(k, r, 8.1, 14.9, 0xc4b99a, () => {}, { low: 0.4 }), [x, y, z, a] = front(p, r, 3), S = p.frame(x, y, z, a).draw, h = 6.85, wave = (t: number) => 0.85 + Math.sin(t * Math.PI * 2 + 0.35) * 0.8, n = 16;
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, z0 = h - 2 * h * t0, z1 = h - 2 * h * t1, x0 = wave(t0), x1 = wave(t1); S.quad([x0, -1, z0], [x1, -1, z1], [x1, H, z1], [x0, H, z0], ST - (i % 3) * 0x040404, M.METAL); for (let q = 1.2; q < H; q += 1.42) S.quad([x0 + 0.02, q, z0], [x1 + 0.02, q, z1], [x1 + 0.02, q + 0.05, z1], [x0 + 0.02, q + 0.05, z0], 0x5d666e, 0); S.quad([0, H, z0], [0, H, z1], [x1, H, z1], [x0, H, z0], 0x747f88, 0, true); }
  for (const s of [0, 1]) S.quad([0, -1, s ? -h : h], [wave(s), -1, s ? -h : h], [wave(s), H, s ? -h : h], [0, H, s ? -h : h], ST, M.METAL, true); p.bump(0, 1.2, -h, h, -1, H);
  for (const [t, w] of [[0.2, 3], [0.8, 3]]) for (let f = 0; f < 3; f++) { const u = h - 2 * h * t, q = 4.6 + f * 3.45, d = wave(t) + 0.45; S.box(d / 2 + 0.2, q + 1.1, u, d + 0.1, 2.4, w + 0.2, 0xc3cace, 0, 'k'); win(S, d + 0.27, q + 0.05, u, w, 2.1, { cols: 3, rows: 1, frame: 0xc3cace, sill: false, lit: lot(t * 9 + f) < 0.6 }); }
  for (const [t, w] of [[0.19, 3.4], [0.5, 2.2], [0.82, 3.4]]) { const u = h - 2 * h * t, d = wave(t) + 0.12; S.box(d - 0.1, 1.7, u, 0.3, 3.5, w + 0.3, 0x4f575d, 0, 'k'); win(S, d + 0.06, 0.05, u, w, 3.2, { cols: 3, rows: 3, frame: BLACK, sill: false, lit: true }); } p.frame();
}
/** 901: three floors of white glazed terra cotta, flowers and vines on its piers, wide dark windows between them. */
export function b901(k: Kit) {
  const W = 0xe4e2da, SH = 0xc2c0b6; house(k, { ring: BELMONT[3], y: 7.98, h: 11.1, wall: W, side: 0xa88f74, to: NORTH, coping: W }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 11.1, -h, h, W, M.TILE); for (const z of [h - 0.4, h - 4.4, -h + 4.4, -h + 0.4]) { S.box(0.14, 5, z, 0.28, 12, 0.7, W, M.TILE, 'k'); for (let q = 4.3; q < 10; q += 0.62) S.box(0.3, q, z, 0.06, 0.34, 0.34, SH, CUT, 'k'); }
    for (const y of [4.6, 7.7]) { for (const z of [h - 2.4, -h + 2.4]) win(S, 0.02, y, z, 2.9, 1.95, { cols: 3, rows: 2, frame: BLACK, trim: SH, lit: lot(y + z) < 0.5 }); win(S, 0.02, y, 0, l - 10.2, 1.95, { cols: 2, rows: 2, frame: BLACK, trim: SH, lit: y > 7 }); for (let j = 0; j < 14; j++) S.box(0.08, y + 2.5, -h + 1 + ((l - 2) * j) / 13, 0.12, 0.3, 0.24, SH, CUT, 'k'); }
    S.box(0.35, 10.7, 0, 0.7, 0.34, l + 0.2, W, CUT, 'k'); for (let j = 0; j < 16; j++) S.box(0.3, 10.4, -h + 0.4 + ((l - 0.8) * j) / 15, 0.5, 0.26, 0.22, W, 0, 'kt'); shop(p, S, { goods: true, z: [0.3, h - 0.8], name: 'SANDWICHES', bg: '#2f6b46', frame: 0x33363a, cloth: 0x2f6b46, top: 3.9, seed: 111 }); shop(p, S, { goods: true, z: [-h + 0.8, -0.3], bg: '#24282a', name: 'TATTOO', frame: 0x33363a, top: 3.9, seed: 112 });
  });
}
/** 905: brown brick between broad piers with stone caps, a brown cornice, two old shops. */
export function b905(k: Kit) {
  const W = 0x7d5440, ST = 0xb8a68a; house(k, { ring: BELMONT[4], y: 8.04, h: 11, wall: W, side: 0x94755f, to: NORTH, coping: 0x4a352b }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 11, -h, h, W, B); for (const z of [h - 0.45, h - 4.1, -h + 4.1, -h + 0.45]) { S.box(0.14, 5, z, 0.28, 11.6, 0.8, W, B, 'k'); S.box(0.17, 10.1, z, 0.36, 0.3, 0.95, ST, CUT, 'k'); } for (const y of [4.6, 7.7]) { for (const z of [h - 2.3, -h + 2.3]) win(S, 0.02, y, z, 2.5, 1.9, { cols: 3, rows: 2, frame: BLACK, trim: ST, lit: lot(y - z) < 0.5 }); for (const z of [0.65, -0.65]) win(S, 0.02, y, z, 0.95, 1.9, { cols: 1, rows: 2, frame: BLACK, trim: ST }); }
    S.box(0.4, 10.65, 0, 0.8, 0.36, l + 0.2, 0x4a352b, 0, 'k'); S.box(0.08, 4, 0, 0.2, 0.3, l, ST, CUT, 'k'); shop(p, S, { goods: true, z: [0.4, h - 0.6], name: 'HALAL', bg: '#2a2320', frame: 0x3b2a22, top: 3.8, seed: 121 }); shop(p, S, { goods: true, z: [-h + 0.6, -0.4], name: 'SMOKES', bg: '#7c2b2b', frame: 0x3b2a22, top: 3.8, seed: 122 });
  });
}
/** 929, 1911: grey limestone, sashes in fours under a low gable, below them a front of polished black stone with pointed hoods. Once a theatre for improvised comedy, a record shop since 2019. */
export function b929(k: Kit) {
  const W = 0xa79c89, ST = 0xb9ae9a, BL = 0x1d1e20; house(k, { ring: BELMONT[5], y: 7.75, h: 8.9, wall: W, side: 0x94836f, to: NORTH, coping: ST }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 8.9, -h, h, W, CUT); sheet(S, 0.05, -1, 4.2, -h, h, BL, M.TILE); S.box(0.12, 4.3, 0, 0.26, 0.3, l, ST, CUT, 'k'); for (const [z, n] of [[h - 2.5, 3], [0, 2], [-h + 2.5, 3]] as [number, number][]) for (let j = 0; j < n; j++) { const u = z + (j - (n - 1) / 2) * 1.2; win(S, 0.02, 4.8, u, 0.95, 1.9, { cols: 1, rows: 2, frame: 0xa9bccb, trim: ST, lit: lot(u) < 0.4 }); S.box(0.1, 5.7, u + 0.6, 0.2, 2.1, 0.2, ST, CUT, 'k'); }
    S.box(0.35, 7.5, 0, 0.7, 0.3, l + 0.1, ST, CUT, 'k'); S.quad([0.3, 7.65, 2.6], [0.3, 7.65, -2.6], [0.3, 8.8, 0], [0.3, 8.8, 0], ST, CUT, true); for (const s of [1, -1]) S.beam([0.4, 7.65, s * 2.7], [0.4, 8.85, 0], 0.18, ST, CUT);
    for (const [z, w] of [[h - 2.6, 2.6], [0.2, 2], [-h + 2.7, 3]]) { win(S, 0.07, z > 4 || z < -4 ? 0.8 : 0.05, z, w, z > 4 || z < -4 ? 2 : 2.7, { cols: 2, rows: 1, frame: 0x3a3c40, sill: false, lit: true }); S.quad([0.12, 3.1, z + w / 2 + 0.3], [0.12, 3.1, z - w / 2 - 0.3], [0.12, 3.8, z], [0.12, 3.8, z], 0x2f3135, 0, true); if (Math.abs(z) > 4) inside(p, 'shelves', 0.102, 0.82, 2.78, z - w / 2, z + w / 2, z > 0 ? 1 : 0); } words(p, 'RECORDS', 0.14, 3.95, 0.2, 2.8, 0.42, '#f2c230', '#1d1e20'); for (const z of [h - 4.6, -h + 4.8]) { S.box(0.2, 2.7, z, 0.2, 0.5, 0.2, 0xffe2a6, M.LAMP); S.box(0.2, 3, z, 0.26, 0.08, 0.26, BLACK); }
  });
}
/** 933, 1931, a small hotel: cream brick with corners of white stone, a stone balustrade on the roof, black sashes, an upright sign, black awnings over its shops. */
export function b933(k: Kit) {
  const W = 0xd6ccb4, ST = 0xe2dcca; house(k, { ring: BELMONT[6], y: 7.55, h: 13, wall: W, side: 0xc9bda2, to: NORTH, coping: ST, parapet: 0.4 }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 13, -h, h, W, B); for (const e of [1, -1]) for (let j = 0; j < 14; j++) S.box(0.05, 4.4 + j * 0.62, e * (h - (j % 2 ? 0.25 : 0.38)), 0.12, 0.56, j % 2 ? 0.5 : 0.76, ST, CUT, 'k'); for (const y of [4.7, 7.6, 10.4]) for (let j = 0; j < 6; j++) win(S, 0.02, y, h - 1.7 - j * ((l - 3.4) / 5), 0.95, 1.6, { cols: 1, rows: 2, frame: BLACK, trim: ST, head: 0.18, lit: lot(j + y) < 0.45 });
    S.box(0.14, 12.7, 0, 0.36, 0.26, l + 0.1, ST, CUT, 'k'); S.box(0, 13.85, 0, 0.3, 0.16, l, ST, CUT); for (let j = 0; j <= 28; j++) S.box(0, 13.4, -h + 0.2 + ((l - 0.4) * j) / 28, 0.18, 0.8, j % 7 ? 0.14 : 0.5, ST, CUT, 'tb'); S.box(0.08, 4.1, 0, 0.2, 0.26, l, ST, CUT, 'k');
    shop(p, S, { goods: true, z: [0.6, h - 0.4], name: 'USED CLOTHES', bg: '#1c1d20', frame: BLACK, cloth: 0x1c1d20, top: 3.9, seed: 131 }); shop(p, S, { goods: true, z: [-h + 3, -0.2], bg: '#1c1d20', name: 'CAFE', frame: BLACK, cloth: 0x1c1d20, top: 3.9, seed: 132 }); win(S, 0.02, 0.05, -h + 1.5, 1.6, 2.7, { cols: 2, rows: 1, frame: 0x8a6a3a, sill: false, lit: true }); S.box(0.9, 3.1, -h + 1.5, 1.8, 0.4, 2.2, 0x1c1d20, 0);
    S.box(0.75, 8.2, -1.2, 1, 5, 0.22, 0x17181a); p.frame(); });
  const q = k.wall(BELMONT[6][3][0], BELMONT[6][3][1], BELMONT[6][0][0], BELMONT[6][0][1], 7.55); for (const e of [1, -1]) q.board(0.9, 4.6, (c, w, H) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, w, H); c.fillStyle = '#f0ead8'; c.font = `700 ${Math.round(w * 0.62)}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; 'HOTEL'.split('').forEach((t, i) => c.fillText(t, w / 2, (H * (i + 0.5)) / 5)); }, 0.75, 8.2, -1.2 + e * 0.13, { a: -e * Math.PI / 2, px: 60, key: 'hotel' });
}
export const belmont: ((k: Kit) => void)[] = [b806, b812, b855, b901, b905, b929, b933];

