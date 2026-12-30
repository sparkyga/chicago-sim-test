import type { Row } from './depaul-fronts';

const DARK = 0x26282b;

/** Fronts written down by hand from the same street photos, where a house has more than one wall at the street. */
export const MORE: [x: number, z: number, row: Row][] = [
  // 2024 N Halsted: the tapas restaurant, brown cloth like half a barrel over every window, its name in tubes of light over the panes, the way in through a low house beside it
  [110, 113, { p: [[111.4, 116.5], [111, 109.6]], y: 11.8, w: 0x93493a, s: 0xb59a86, n: [[0.4, 0.56], [0.68, 0.85]], v: [[0.2, 0.14], [0.48, 0.14], [0.8, 0.14]], o: 'awning', oc: 0x5b3632, belt: [0.36, 0.63, 0.88], top: ['corbel', 0x8a4538, 0.05],
    shop: [{ u: [0, 1], t: 0.33, c: 0x3a2a28, m: 'brick', g: [[0.1, 0.74]], f: 0.1, d: [0.87], b: 0x2a1c1c, i: '#ffc874', say: 'CAFE BA-BA-REEBA!', in: 'cafe' }] }],
  // 1804-1814 N Halsted: light brown brick, tall windows under flat arches, black cloth over black shop panes from end to end
  [110.8, 649.5, { p: [[120.7, 666.5], [120.4, 632.3]], y: 8.5, w: 0xa9835f, s: 0x8d6c4e, n: [[0.44, 0.82]], v: [0.07, 0.19, 0.31, 0.435, 0.56, 0.685, 0.81, 0.93].map((u): [number, number, number] => [u, 0.062, 1]), o: 'brick', top: ['coping', 0x4a3c34, 0.03],
    cloth: [0.07, 0.19, 0.31, 0.435, 0.56, 0.685, 0.81, 0.93].map((u): [number, number, number, number, number] => [u - 0.038, u + 0.038, 0.33, 0.45, 0x232527]), shop: [{ u: [0, 1], t: 0.34, c: 0x232527, g: [[0.02, 0.46], [0.54, 0.98]], f: 0.03, d: [0.44, 0.56], in: 'blinds' }] }],
  // 2601-2611 N Halsted: a low white store, a preschool now, its middle higher, between two pillars; the wine shop at the corner in brick
  [109.9, -1035.6, { p: [[100.77, -1054.16], [101.72, -1019.56]], y: 5.3, w: 0xe6e3da, m: 'stone', s: 0xd6d2c6, n: [], v: [], top: ['coping', 0xd6d2c6, 0.05], step: [0.2, 0.52, 1.2],
    shop: [{ u: [0, 0.76], t: 0.62, c: 0xe6e3da, m: 'stone', g: [[0.01, 0.19], [0.22, 0.5], [0.53, 0.75]], f: 0.1, d: [0.25], b: 0xe4eed6, i: '#4e7a3a', say: 'TINY TOTS', in: 'blinds' }, { u: [0.76, 1], t: 0.62, c: 0x8a4a3a, m: 'brick', g: [[0.79, 0.97]], f: 0.14, d: [0.94], b: 0xe6e3da, i: '#26282b', say: 'FOOD WINE SPIRITS', in: 'shelves' }] }],
  // 2700-2718 N Halsted, 2004: brick blocks over yellow stone with balconies cut in between them
  [61.7, -1284.8, { p: [[75.66, -1259.14], [73.96, -1309.63]], y: 16.4, w: 0xa05a4a, s: 0xccb08c, n: [[0.35, 0.49], [0.55, 0.69], [0.75, 0.89]], v: [[0.055, 0.06, 2], [0.255, 0.062, 3], [0.345, 0.055, 3], [0.625, 0.055, 3], [0.71, 0.062, 3], [0.935, 0.06, 3]],
    bal: [[0.115, 0.205, [0.32, 0.52, 0.72], 'recess'], [0.405, 0.485, [0.32, 0.52, 0.72], 'recess'], [0.495, 0.575, [0.32, 0.52, 0.72], 'recess'], [0.77, 0.86, [0.32, 0.52, 0.72], 'recess']], belt: [0.52, 0.72, 0.93], top: ['coping', 0xb8705c, 0.03], step: [0.215, 0.395, 0.9],
    shop: [{ u: [0, 1], t: 0.27, c: 0xc8ae86, m: 'stone', g: [[0.02, 0.1], [0.225, 0.285], [0.32, 0.375], [0.595, 0.65], [0.68, 0.74], [0.89, 0.98]], f: 0.03, d: [0.16, 0.44, 0.535, 0.815], in: 'shelves' }] }],
  // 2200-2212 N Lincoln: wide flat arches of tan brick at the walk, dark glass over them, two parts with a passage between
  ...([[[487.5, -222.5], [476.9, -232]], [[473.9, -234.4], [462.5, -244.7]]] as [number, number][][]).map((p, i): [number, number, Row] => [458.6 + i, -229.6, { p, y: 6.3, w: 0x9c8064, s: 0x8a6f55, n: [[0.63, 0.96]], v: [[0.18, 0.28, 1], [0.5, 0.28, 1], [0.82, 0.28, 1]], o: 'none', belt: [0.56], top: ['coping', DARK, 0.04], porch: [[0.18, 0.28], [0.5, 0.28], [0.82, 0.28]], hang: [[i ? 0.03 : 0.97, 0.58, 0.95, i ? 'PIZZA' : 'CAFE', 0x8c2a26, '#f3ead8']] }]),
  // 2014-2016 N Lincoln: a stately house of red brick on a stone foot, tall green windows in pairs, three-part lintels, a stone porch with columns in the middle
  [871.2, 164.1, { p: [[883.1, 157.7], [866.9, 151.3]], y: 12.4, w: 0x925040, s: 0xc6bca8, f: 0x2b4a40, foot: [0.2, 0xc6bca8, 'stone'], n: [[0.24, 0.5], [0.62, 0.77]], v: [[0.09, 0.065], [0.185, 0.065], [0.3, 0.065], [0.39, 0.065], [0.52, 0.06], [0.62, 0.06], [0.75, 0.06], [0.83, 0.06], [0.93, 0.06]], o: 'hood', belt: [0.55, 0.88], top: ['cornice', 0xc6bca8, 0.05], door: [[0.57, 1.5, 0.5, 0x3a2a22, 'posts']] }],
  // 333-337 W Armitage: dark red brick, black metal bays, iron balconies between them, a thin turret at the alley with a cap like an onion
  [1019.6, 201.6, { p: [[1022.45, 193.9], [1011.3, 193.95]], y: 10, w: 0x8a4438, s: 0x7a5a4c, f: 0xb9b4a8, n: [[0.43, 0.61], [0.76, 0.9]], v: [[0.13, 0.085], [0.36, 0.085], [0.49, 0.085], [0.77, 0.095]], o: 'stone', bay: [[0.02, 0.24, 0.36, 0.66, 'slant', 0x25272a], [0.64, 0.88, 0.36, 0.66, 'slant', 0x25272a]], bal: [[0.27, 0.58, [0.35, 0.72], 'iron']], top: ['brackets', 0x26282a, 0.08],
    tur: [1, 1.15, 0.33, 1.03, 0x8a4438, 'cone'], shop: [{ u: [0, 1], t: 0.32, c: 0x26282b, g: [[0.03, 0.2], [0.24, 0.52], [0.58, 0.95]], f: 0.06, d: [0.3, 0.46], b: 0x26282b, say: 'CLEANERS', in: 'clothes' }] }],
  // 651-653 W Armitage: two great bays of dark green metal with pointed roofs, red brick with sunk panels between them
  [354, 221.3, { p: [[361.6, 207.15], [346.2, 207.35]], y: 9.7, w: 0x99523f, s: 0x2c3d40, f: 0xa9a59a, n: [[0.42, 0.57], [0.68, 0.83]], v: [[0.34, 0.075], [0.53, 0.075]], o: 'stone', bay: [[0.01, 0.23, 0.34, 1.02, 'slant', 0x2c3d40, true], [0.66, 0.95, 0.34, 1.06, 'slant', 0x2c3d40, true]], belt: [0.62], top: ['brackets', 0x2c3d40, 0.07],
    shop: [{ u: [0, 1], t: 0.31, c: 0x8a4a3a, m: 'brick', g: [[0.09, 0.33], [0.5, 0.75], [0.78, 0.93]], f: 0.07, d: [0.41, 0.85], in: 'cafe', a: [0.36, 0.48, 0.23, 0.33, 0x26282b] }] }],
];
