import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import { group, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';
import { shop, type Shop } from './goldcoast-shops';
import { B, block, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

/** The large stores around North Avenue, Sheffield, Clybourn and Marcey. Outlines, heights and roofs are the survey's, the tenants are those of the city's licences and sign permits of December 2026 and of the map,
 *  use and year the county's. How the walls between the windows look is drawn from memory of the place and from the air, no photo stood beside it. */
const INK = 0x24282b, LIME = 0xcbc3b2, dark = '#26231f', pale = '#f2ede0', GONE = { trees: false, furniture: false, buildings: true, doors: true, roofs: true };
/** Outlines on the map, by building: from corner to corner with the wall on the right hand. A mapped house whose middle lies in one goes. */
const RINGS: Record<string, XZ[]> = {
  north939: [[-247.29, 1027.23], [-246.28, 1072.13], [-116.17, 1068.52], [-117.12, 1023.98]],
  north1000: [[-432.57, 847.12], [-405.69, 891.01], [-400.65, 888.91], [-383.58, 916.56], [-387.79, 920.46], [-364.12, 958.58], [-358.46, 962.04], [-350.72, 965.13], [-344.98, 966.65], [-346.43, 971.75], [-335.45, 973.12], [-335.61, 975.69], [-329.62, 976.15], [-329.05, 970.38], [-322.06, 970.14], [-321.99, 974.47], [-307.94, 974.18], [-308.27, 953.42], [-310.05, 951.47], [-326.21, 951.73], [-345.37, 920.86], [-344.3, 920.06], [-352.05, 908.8], [-381.5, 863.31], [-371.92, 855.51], [-369.58, 855.14], [-347.62, 835.89], [-381.13, 794.92], [-425.92, 831.2], [-421.03, 837.57]],
  container: [[-206.24, 983.97], [-205.72, 1005.83], [-160.56, 1004.79], [-160.62, 1002.35], [-144.73, 1001.92], [-144.99, 992.28], [-142.14, 992.2], [-142.84, 966.51], [-199.09, 968.05], [-198.74, 983.79]],
  market: [[-250.74, 926.11], [-250.37, 963.72], [-196.78, 963.21], [-197.14, 925.6]],
  wedge: [[-98.23, 921.99], [-65.63, 953.77], [-36.94, 953.66], [-69.53, 921.89]],
  drugstore: [[-308.31, 827.33], [-277.04, 865.78], [-272.79, 865.59], [-274.21, 814.05], [-294.53, 814.4], [-294.53, 816.24]],
  liquor: [[-483, 750.02], [-451.7, 799.8], [-443.73, 794.98], [-438, 802.19], [-435.24, 799.92], [-429.81, 806.83], [-406.65, 788.42], [-428.69, 761.73], [-455.54, 727.98]],
};
/** Coolers and hoods on a flat roof, in world metres: x, z, how long. */
export const units = (p: Place, y: number, list: [number, number, number][]) => { p.frame(); for (const [x, z, w] of list) { const [u, , v] = p.local(x, 0, z); p.draw.box(u, y + 0.55, v, w, 1.1, 1.9, 0xb4b7b5, M.CORRUGATED, 'b'); p.draw.box(u + w * 0.2, y + 1.15, v, w * 0.4, 0.12, 1.2, 0x5b6062, 0, 'b'); } };
/** Shops side by side along a wall `l` long, the reader's left first. */
const shops = (p: Place, l: number, top: number, list: Shop[], seed = 1) => { const sum = list.reduce((s, q) => s + (q.w ?? 1), 0); let a = l / 2; list.forEach((q, i) => { const b = a - (l * (q.w ?? 1)) / sum; shop(p, a, b, top, q, seed + i * 3); a = b; }); };
/** A brick wall in bays: piers, a stone foot, a band of stone, a sunk field between the piers with a high window in every other one. */
function bays(S: Shape, l: number, h: number, c: number, o: { step?: number; win?: boolean; foot?: number } = {}) {
  const { step = 7.5, win = true, foot = 0.9 } = o, L = l / 2, n = Math.max(1, Math.round(l / step)), w = l / n; sheet(S, -L, L, -1, h, c, B); S.box(0.05, foot / 2 - 0.5, 0, 0.1, foot + 1, l, 0xa79f90, CUT, 'kb'); S.box(0.06, h - 0.3, 0, 0.12, 0.35, l + 0.1, LIME, CUT, 'k');
  for (let j = 0; j <= n; j++) S.box(0.1, h / 2 - 0.4, L - w * j, 0.2, h - 0.4, 0.7, c, B, 'kb'); if (win && w > 3) parts(-L, L, n).forEach((z, j) => { if (j % 2) strip(S, z, h * 0.52, w - 2.4, h * 0.24, 3, { frame: INK, lit: 0.5, seed: j }); else S.box(0.03, h * 0.62, z, 0.06, 0.2, w - 1.4, LIME, CUT, 'k'); });
}
/** A steel door for deliveries. */
export const dock = (S: Shape, z: number, w = 3) => { sheet(S, z - w / 2, z + w / 2, 0, 3.2, 0x8d9290, M.CORRUGATED, 0.03); S.box(0.06, 3.3, z, 0.12, 0.18, w + 0.4, 0x55595b, 0, 'k'); };

// ------------------------------------------------------------------ 939 West North ----
/** 939 West North Avenue: shops along the sidewalk, over them five decks of cars, and at Sheffield four floors of offices on top. */
export function north939(k: Kit) {
  const ring = RINGS.north939, BR = 0x85604f, PALE = 0xcdc7b9, T = 5.5, D = 21.8, H = 36, st = 0x3a3d40;
  const { p } = whole(k, { ring, y: 4.95, h: T + 0.4, wall: BR, coping: PALE, roof: 0xd6d4cc, parapet: 0.4 }, (S, l, i, q) => {
    sheet(S, -l / 2, l / 2, -1, T + 0.4, BR, B);
    if (i === 3) shops(q, l, T - 0.4, [{ n: 'T.J. MAXX', w: 26, c: 0x7a2e2c, fg: pale, k: 'clothes', sz: 0.62 }, { w: 9, c: st, k: 'blinds', d: 'n' }, { n: 'PARKING', w: 9, c: 0x2e4560, k: 'blinds', d: 'n', sz: 0.56 }, { n: 'SPACETIME FLOAT CENTER', w: 11, c: 0x4a4560, k: 'plants' }, { n: 'URBAN OASIS MASSAGE', w: 11, c: 0x4a5a48, k: 'plants' }, { w: 10, c: st, k: 'rent' }, { n: 'EDWARD JONES', w: 9, c: 0x35504a, k: 'blinds' }, { n: 'RUSH PHYSICAL THERAPY', w: 13, c: 0x2f5a48, k: 'art' }, { n: '939 W NORTH', w: 10, c: 0x55585a, k: 'plants', sz: 0.4 }, { n: 'FFC LINCOLN PARK', w: 17, c: INK, k: 'art', sz: 0.56 }], 5);
    else if (i === 0) shops(q, l, T - 0.4, [{ w: 12, c: INK, k: 'art', d: 'n' }, { w: 11, c: st, k: 'blinds', d: 'n' }, { w: 11, c: st, k: 'plants', d: 'n' }, { w: 11, c: st, k: 'blinds' }], 9);
    else { S.box(0.05, T, 0, 0.14, 0.4, l, PALE, CUT, 'k'); parts(-l / 2, l / 2, Math.round(l / 11)).forEach((z, j) => (j % 3 === 1 ? strip(S, z, 1, 5, 2.4, 3, { frame: INK }) : dock(S, z, 3.6))); }
  });
  // The decks: bands of brick before dark openings, piers through all of them. Behind the offices windows take their place.
  block(p, [[-247.3, 1027.2], [-246.3, 1072.1], [-138.6, 1069.1], [-138.4, 1024.5]], T, D, 0xcfcdc5, (S, l, i) => {
    const L = l / 2, y = (D - T) / 5; sheet(S, -L, L, T, D, 0x2a2d2f); for (let j = 0; j <= 5; j++) S.box(0.06, T + y * j + (j < 5 ? 0.62 : -0.1), 0, 0.12, j < 5 ? 1.35 : 0.7, l, j ? BR : PALE, j ? B : CUT, 'kb');
    const n = Math.round(l / 9), w = l / n; for (let j = 0; j <= n; j++) S.box(0.12, (T + D) / 2, L - w * j, 0.24, D - T, 0.9, j % 4 ? BR : PALE, j % 4 ? B : CUT, 'ktb');
    // The part under the offices is closed: long windows between the same bands.
    const a = i === 3 ? -L : i === 1 ? L - 40 : 0, b = i === 3 ? -L + 40 : L; if (i === 0) { for (let j = 0; j < 5; j++) glaze(S, 0.02, T + y * j + 1.3, T + y * (j + 1) - 0.05, -L, L, 14, 1, { glass: 0x3f515a, bar: INK, lit: 0.35, seed: j }); } else if (i !== 2) for (let j = 0; j < 5; j++) glaze(S, 0.02, T + y * j + 1.3, T + y * (j + 1) - 0.05, a, b, 13, 1, { glass: 0x3f515a, bar: INK, lit: 0.35, seed: j + i });
  });
  // Cars on the top deck, as one sees them from the air.
  for (const [i, u] of [8, 11, 17, 24, 27, 36, 44, 52, 55].entries()) { const [x, , z] = p.local(-198 + u, 0, i % 2 ? 1031 : 1062), S = p.draw, c = [0xb9bdbf, 0x2e3438, 0x7a2f2c, 0x4a5a6c][i % 4]; S.box(x, D + 0.55, z, 1.8, 0.7, 4.3, c, M.GLOSS, 'b'); S.box(x, D + 1.15, z, 1.55, 0.55, 2.2, 0x2b343b, M.GLASS, 'b'); }
  block(p, [[-247.3, 1027.2], [-246.4, 1064.9], [-207, 1062.5], [-207.8, 1027.1]], D, H, 0xb9b6ac, (S, l, i) => {
    const L = l / 2, y = (H - D) / 4; sheet(S, -L, L, D, H, BR, B); for (let j = 0; j < 4; j++) { glaze(S, 0.03, D + y * j + 1.15, D + y * (j + 1) - 0.35, -L + 0.8, L - 0.8, Math.round(l / 2.9), 1, { glass: 0x43565f, bar: INK, lit: 0.4, seed: j * 3 + i }); S.box(0.05, D + y * j + 0.2, 0, 0.12, 0.35, l, PALE, CUT, 'k'); } S.box(0.1, H - 0.2, 0, 0.3, 0.5, l + 0.2, PALE, CUT, 'k');
  });
  for (const [a, b, c, h] of [[-236, 1040, 7, 3], [-222, 1050, 9, 2.4]]) { const [x, , z] = p.local(a, 0, b); p.draw.box(x, H + h / 2, z, c, h, 5, 0x9da19f, M.CORRUGATED, 'b'); }
}

// ----------------------------------------------------------------- 1000 West North ----
/** North and Sheffield Commons, 1993: a long building of red brown brick with stone bands, its stores open on the parking lot. */
const LOT: [number, number, Shop[]][] = [ // the middle of a wall, and who is behind it
  [-335.8, 936.3, [{ n: 'WEST ELM', w: 17, c: 0x3c4346, k: 'art', sz: 0.6 }, { n: 'POTTERY BARN', w: 20, c: LIME, fg: dark, k: 'art', sz: 0.6 }]], [-347.9, 914.3, [{ n: 'EPIC BURGER', w: 13, c: 0x7b3a2e, k: 'cafe' }]],
  [-367.1, 886.2, [{ n: 'BURRITO BEACH', w: 14, c: 0x2f5a6a, k: 'cafe' }, { n: 'PEET’S COFFEE', w: 9, c: 0x4a352a, k: 'cafe' }, { n: 'ULTA BEAUTY', w: 31, c: 0xd9d2c5, fg: '#a5552f', k: 'shelves', sz: 0.7 }]],
  [-358.6, 845.5, [{ w: 6, c: 0x2c3f6a, k: 'blinds', d: 'n' }, { n: 'BEST BUY', w: 18, c: 0x2c3f6a, fg: '#f0dc62', k: 'shelves', sz: 0.8 }, { w: 6, c: 0x2c3f6a, k: 'blinds', d: 'n' }]],
];
export function north1000(k: Kit) {
  const ring = RINGS.north1000, BR = 0x8b5746, H = 8.6;
  const { p: at } = whole(k, { ring, y: 4.69, h: H, wall: BR, coping: LIME, roof: 0x9a9788, parapet: 0.8 }, (S, l, i, p) => {
    const a = ring[i], b = ring[(i + 1) % ring.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, at = LOT.find((q) => Math.hypot(q[0] - mx, q[1] - mz) < 3);
    if (at) { bays(S, l, H, BR, { win: false }); shops(p, l - 1.4, 4.9, at[2], i); S.box(0.1, 5.4, 0, 0.3, 0.3, l, LIME, CUT, 'k'); return; }
    if (l < 7.5 || mz > 950) { sheet(S, -l / 2, l / 2, -1, H, BR, B); S.box(0.06, H - 0.3, 0, 0.12, 0.35, l, LIME, CUT, 'k'); if (l > 4.5) { glaze(S, 0.05, 0.4, 4.4, -l / 2 + 0.5, l / 2 - 0.5, Math.max(2, Math.round(l / 1.9)), 2, { glass: 0x3a4a52, bar: INK, lit: 0.8, seed: i }); strip(S, 0, 5.6, l - 1.6, 1.5, Math.max(2, Math.round(l / 2)), { frame: INK, seed: i }); } if (l > 13) words(p, 'WEST ELM', 0.12, 5.0, 0, 7, 0.8, pale, '#3c4346'); return; }
    bays(S, l, H, BR, { win: !(l > 50 && mz < 830) }); if (mx < -395 && l > 30) for (const z of [-l * 0.3, l * 0.1]) dock(S, z, 3.6); if (l > 50 && mz < 830) words(p, 'BEST BUY', 0.24, 6.4, 0, 8, 1.7, '#f0dc62', '#2c3f6a');
  });
  units(at, 7.8, [[-405, 835, 4], [-385, 825, 3], [-395, 850, 3], [-375, 838, 3], [-400, 868, 3], [-392, 882, 4], [-378, 900, 3], [-370, 915, 4], [-362, 930, 3], [-352, 945, 4]]);
}

// ------------------------------------------------------------------- Container Store ----
/** 908 West North Avenue, 1997: one low storey of pale plaster on a dark foot, wide windows, its door at the parking lot. */
export function container(k: Kit) {
  const ring = RINGS.container, W = 0xd8d2c4, BL = 0x2f4a68, H = 6.6;
  const { p: at } = whole(k, { ring, y: 4.74, h: H, wall: W, coping: 0xb3aea2, roof: 0x3c3e3f, parapet: 0.7 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, H, W, CUT); S.box(0.04, 0.1, 0, 0.1, 1.2, l, 0x6d6a64, CUT, 'kb'); S.box(0.05, H - 0.5, 0, 0.14, 0.24, l, BL, 0, 'k'); if (i === 1 || i === 3) { const n = Math.round(l / 5.6); parts(-L, L, n).forEach((z, j) => { glaze(S, 0.05, 0.75, 4, z - 2.2, z + 2.2, 3, 2, { glass: 0x36464e, bar: INK, lit: 0.85, seed: j + i }); S.box(0.5, 4.3, z, 1, 0.14, 4.9, BL, M.FABRIC); }); }
    if (i === 1) words(p, 'THE CONTAINER STORE', 0.08, 5.3, 0, 13, 0.95, '#2f4a68', '#d8d2c4'); if (i === 6) { shops(p, 16, 5.2, [{ w: 4, c: W, k: 'shelves', d: 'n' }, { n: 'THE CONTAINER STORE', w: 9, c: BL, k: 'shelves', sz: 0.6 }, { w: 4, c: W, k: 'shelves', d: 'n' }], 4); } if (i === 7) for (const z of [-18, -12, 14]) dock(S, z);
  });
  units(at, 5.9, [[-190, 975, 3], [-178, 974, 4], [-166, 974, 3], [-152, 973, 3], [-190, 999, 3], [-178, 1000, 3], [-160, 999, 4]]);
}

// ----------------------------------------------------------- the block at Sheffield ----
/** 1623 North Sheffield, 1994: one low storey of red brown brick with its doors at the parking lot between it and Clybourn. */
export function market(k: Kit) {
  const ring = RINGS.market, BR = 0x7c5044, H = 6.6;
  const { p: at } = whole(k, { ring, y: 4.78, h: H, wall: BR, coping: LIME, roof: 0xd9d7cf, parapet: 0.7 }, (S, l, i, p) => {
    bays(S, l, H, BR, { win: i === 1 }); if (i === 0) { parts(-l / 2, l / 2, 5).forEach((z, j) => glaze(S, 0.05, 0.9, 3.9, z - 2.7, z + 2.7, 4, 2, { glass: 0x36464e, bar: INK, lit: 0.8, seed: j })); words(p, 'WORLD MARKET', 0.22, 5.1, 0, 9, 1.0, pale, '#3a3029'); }
    if (i === 2) shops(p, l - 1.4, 4.7, [{ n: 'WORLD MARKET', w: 24, c: 0x4a3a30, k: 'shelves', sz: 0.7 }, { n: 'ROTI', w: 12, c: 0x7a5a34, k: 'cafe', sz: 0.6 }], 3); if (i === 3) for (const z of [-20, 16]) dock(S, z);
  });
  units(at, 5.9, [[-240, 935, 3], [-225, 952, 4], [-210, 940, 3], [-203, 955, 3]]);
}
/** 900 West North Avenue, 1997: a wedge of glass under a flat roof that stands out, shops on three sides. */
export function wedge(k: Kit) {
  const ring = RINGS.wedge, BR = 0xb09c78, H = 5.9, g = 0x2f4038;
  const { p: at } = whole(k, { ring, y: 5.14, h: H, wall: BR, coping: 0x4a4f4c, roof: 0xdad8d0, parapet: 0.5 }, (S, l, i, p) => {
    sheet(S, -l / 2, l / 2, -1, H, BR, B); S.box(0.35, 4.95, 0, 0.8, 0.22, l + 0.6, 0x4a4f4c, M.GLOSS, 'k'); S.box(0.08, H - 0.3, 0, 0.2, 0.5, l, 0x4a4f4c, 0, 'k');
    if (i === 0) shops(p, l - 1, 4.7, [{ n: 'POTBELLY SANDWICHES', w: 14, c: g, k: 'cafe' }, { n: 'SWEETGREEN', w: 14, c: 0xd8d6c6, fg: '#2f4a38', k: 'cafe' }, { n: 'LENSCRAFTERS', w: 16, c: 0x35506a, k: 'art' }], 2); else if (i === 1) shops(p, l - 1, 4.7, [{ n: 'LENSCRAFTERS', w: 14, c: 0x35506a, k: 'art', d: 'n' }, { w: 13, c: g, k: 'blinds', d: 'n' }], 7);
    else if (i === 2) shops(p, l - 1, 4.7, [{ n: 'LENSCRAFTERS', w: 16, c: 0x35506a, k: 'art', d: 'n' }, { n: 'SWEETGREEN', w: 14, c: 0xd8d6c6, fg: '#2f4a38', k: 'cafe', d: 'n' }, { n: 'POTBELLY SANDWICHES', w: 14, c: g, k: 'cafe' }], 4); else { S.box(0.05, 0.1, 0, 0.1, 1.2, l, 0x8a8478, CUT, 'kb'); for (const z of [-9, 4]) dock(S, z, 2.6); strip(S, 11, 1.2, 3.4, 2.2, 2, { frame: INK }); }
  });
  units(at, 5.4, [[-78, 930, 2.6], [-66, 938, 3], [-55, 947, 2.6]]);
}
/** 1714 North Sheffield, a store of 1931 on a pointed lot: pale brick, wide windows under one band, a drugstore all of it. */
export function drugstore(k: Kit) {
  const ring = RINGS.drugstore, BR = 0xb9a784, H = 6.4, RD = 0x8f2f2c;
  const { p: at } = whole(k, { ring, y: 4.85, h: H, wall: BR, coping: LIME, roof: 0xb5b0a4, parapet: 0.8 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, H, BR, B); S.box(0.05, 0.05, 0, 0.1, 1.1, l, 0x8a8478, CUT, 'kb'); S.box(0.06, H - 0.35, 0, 0.14, 0.3, l, LIME, CUT, 'k'); if (l > 12 && i !== 5) { const n = Math.round(l / 6.4), w = l / n; parts(-L, L, n).forEach((z, j) => { glaze(S, 0.05, 0.6, 3.7, z - w / 2 + 0.55, z + w / 2 - 0.55, 3, 2, { glass: 0x36464e, bar: INK, lit: 0.85, seed: j + i * 7 }); }); S.box(0.1, 4.15, 0, 0.2, 0.5, l - 0.6, RD, 0, 'k'); }
    if (i === 0 || i === 2) for (const z of [-L + 9, L - 9]) words(p, 'CVS PHARMACY', 0.12, 5.25, z, 8.5, 0.9, '#a5332e', '#d9cfb6'); if (i === 1) { sheet(S, -L + 0.5, L - 0.5, 0, 3.4, 0x33424a, M.WINDOW, 0.06); S.box(0.7, 3.7, 0, 1.4, 0.2, l, RD, 0); } if (i === 3) { words(p, 'CVS PHARMACY', 0.12, 5.25, 0, 8.5, 0.9, '#a5332e', '#d9cfb6'); }
  });
  units(at, 5.6, [[-287, 822, 4], [-280, 838, 3], [-282, 850, 2.6]]);
}
/** 1720 North Marcey, 1996, one large store made of three buildings: tan brick, letters over the doors at the parking lot. */
export function liquor(k: Kit) {
  const ring = RINGS.liquor, BR = 0xa08a6c, H = 7.8;
  const { p: at } = whole(k, { ring, y: 4.88, h: H, wall: BR, coping: LIME, roof: 0x9a9788, parapet: 0.9 }, (S, l, i, p) => {
    if (i === 6 || i === 7) { bays(S, l, H, BR, { win: false }); const name = 'BINNY’S BEVERAGE DEPOT'; if (i === 7) { shops(p, l - 1.2, 5, [{ w: 11, c: 0x5a2f2c, k: 'shelves', d: 'n' }, { n: 'BINNY’S', w: 14, c: 0x5a2f2c, k: 'shelves', sz: 0.8 }, { w: 9, c: 0x5a2f2c, k: 'art', d: 'n' }, { w: 8, c: 0x5a2f2c, k: 'shelves', d: 'n' }], 6); words(p, name, 0.24, 6.3, 4, 15, 1.05, pale, '#5a2f2c'); } else shops(p, l - 1.2, 5, [{ w: 11, c: 0x5a2f2c, k: 'shelves', d: 'n' }, { n: 'WHISKEY & WINE', w: 12, c: 0x5a2f2c, k: 'shelves' }, { w: 11, c: 0x5a2f2c, k: 'shelves', d: 'n' }], 2); return; }
    bays(S, l, H, BR, { win: l > 20 }); if (i === 0) for (const z of [-18, -8, 15]) dock(S, z, 3.4); if (i === 5) words(p, 'BINNY’S BEVERAGE DEPOT', 0.24, 6.3, 0, 15, 1.05, pale, '#5a2f2c');
  });
  units(at, 6.9, [[-465, 750, 3], [-455, 765, 3], [-440, 765, 4], [-450, 785, 3], [-432, 785, 3], [-425, 795, 3]]);
}
/** 1930 North Clybourn, a factory of 1918 that stores what people have no room for: its name on both streets, and upright at the corner. */
function lockup(k: Kit) {
  const p = k.wall(-541.08, 465.17, -608.99, 400.01, 4.85), S = p.draw, g = 0x2f4a3c; words(p, 'THE LOCK UP', 0.34, 6.3, 20, 9, 1.3, pale, '#2f4a3c'); words(p, 'SELF STORAGE', 0.34, 6.3, -22, 9, 1.0, pale, '#2f4a3c');
  { const z = 44.6; S.box(0.95, 9.2, z, 1.4, 8.6, 0.4, g, M.GLOSS); for (const y of [6, 9, 12]) S.box(0.2, y, z, 0.4, 0.12, 0.12, INK); for (const s of [1, -1]) p.board(1.2, 8.2, (c, W, H) => { c.fillStyle = '#2f4a3c'; c.fillRect(0, 0, W, H); c.fillStyle = pale; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H / 11}px Overpass, Arial, sans-serif`; [...'LOCK UP'].forEach((t, i) => c.fillText(t, W / 2, (H * (i + 0.7)) / 7.4)); }, 0.95, 9.2, z + s * 0.21, { a: s > 0 ? -Math.PI / 2 : Math.PI / 2, px: 40, key: 'lu' }); }
}
export function stores(g: Game) {
  for (const [id, x, z, f] of [['north939', -176.9, 1059.3, north939], ['north1000', -358, 920.3, north1000], ['container', -170.6, 990.2, container], ['market', -223.8, 944.7, market], ['wedge', -67.6, 937.8, wedge], ['drugstore', -287.9, 828.4, drugstore], ['liquor', -436, 778.3, liquor]] as [string, number, number, (k: Kit) => void][]) { g.world.clearing(RINGS[id], { cars: false, ...GONE }); group(g, `lw:${id}`, x, z, 'chunk', f); }
  group(g, 'lw:lockup', -575, 432, 320, lockup);
}
