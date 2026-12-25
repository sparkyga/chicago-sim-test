import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { SERIF, blade, quarter, write, type Kit } from '../exteriors/kit';
import { words } from '../exteriors/townhouses';
import { repave } from '../ground';
import { part, type Row } from './goldcoast-shops';

/** Shops of Old Town on fronts that the rules draw, and names over the ones drawn in oldtown-wells.ts: Wells Street from Division to Eugenie Street, North Avenue. After the city's
 *  list of business licences of December 2026. No name where the list has nobody. */
const INK = 0x1c1d1f, COAL = 0x2c2e30, STONE = 0xc9c2b2, TAN = 0xb3a283, BRICK = 0x5e3a30, MOSS = 0x2c423a, dark = '#26231f', cafe = 'cafe' as const, goods = 'shelves' as const, shut = 'blinds' as const, rent = 'rent' as const, art = 'art' as const, green = 'plants' as const;

const NORTH: Row[] = [ // from North Avenue to Eugenie Street
  { at: [1276.39, 807.59, 1276.69, 821.06], shops: [{ n: 'VIVA MEDSPA', w: 7, c: STONE, fg: dark, k: green }, { w: 6, c: MOSS, k: shut }] },
  { at: [1276.69, 821.06, 1277, 834.6], shops: [{ w: 7, c: BRICK, k: art }, { w: 6, c: INK, k: shut }] },
  { at: [1277.68, 856.31, 1278.9, 919.46], shops: [{ w: 8, c: STONE, k: art }, { w: 7, c: STONE, k: shut }, { n: 'WELLS STREET KITCHEN', w: 10, c: MOSS, k: cafe }, { w: 9, c: STONE, k: rent }, { w: 13, c: STONE, k: rent, d: 'n' }, { w: 9, c: STONE, k: rent, d: 'n' }, { w: 7, c: COAL, k: shut }] },
  { at: [1278.9, 919.46, 1278.67, 927.61], shops: [{ n: 'MOON STAR KITCHEN', c: INK, fg: '#e8d08a', k: cafe }] },
  { at: [1278.6, 938.32, 1279.1, 964.22], shops: [{ w: 6, c: TAN, k: goods, d: 'n' }, { w: 6, c: TAN, k: goods, d: 'n' }, { n: 'WALGREENS', w: 14, c: TAN, fg: '#9c2a22', k: goods, d: 'r', f: SERIF, sz: 0.62 }] },
  { at: [1279.1, 964.22, 1348.88, 962.92], shops: [{ n: 'WALGREENS', w: 14, c: TAN, fg: '#9c2a22', k: goods, d: 'l', f: SERIF, sz: 0.62 }, ...[0, 1, 2, 3].map(() => ({ w: 9, c: TAN, k: goods, d: 'n' as const })), { w: 10, c: TAN, k: shut, d: 'n' as const }, { w: 10, c: TAN, k: shut }] },
  { at: [1252.34, 827.94, 1251.77, 800.71], shops: [{ n: 'PAUSE', w: 8, c: 0x3c4a44, k: green }, { n: 'THE FITZ', w: 9, c: INK }, { n: 'TRUEFITT & HILL', w: 10, c: 0x2c3444, k: shut, f: SERIF }] },
  { at: [1253.37, 892.64, 1252.91, 884.83], top: 4.15, shops: [{ n: 'CORNER STORE', c: 0x2e4a58, k: goods }] },
  { at: [1179.36, 967.04, 1224.99, 966.5], shops: [{ w: 11, c: COAL, k: shut }, { n: 'BIG CITY OPTICAL', w: 11, c: 0x3a4650, k: goods }, { w: 11, c: COAL, k: art }, { n: 'CHIPOTLE', w: 12, c: 0x4a2f24, k: cafe }] },
  { at: [1453.04, 971.34, 1495.72, 970.45], shops: [{ w: 12, c: 0x8a7660, k: shut }, { w: 12, c: 0x8a7660, k: shut, d: 'n' }, { n: 'WINTRUST BANK', w: 18, c: 0x8a7660, k: shut, d: 'r', sz: 0.5 }] },
];
const AVENUE: Row[] = [ // the south side of North Avenue
  { at: [1444.5, 991.53, 1416.25, 991.62], top: 4.15, shops: [{ w: 9, c: 0x5b5247, k: shut }, { n: 'PEKING CHINESE FOOD', w: 10, c: 0x6a2f2a, fg: '#f0d9a0', k: cafe }, { w: 9, c: 0x5b5247, k: rent }] },
  { at: [1341.5, 993.75, 1318.67, 994.31], shops: [{ w: 8, c: COAL, k: shut }, { n: 'ALOHA POKE', w: 9, c: 0x35626a, k: cafe }, { w: 6, c: COAL, k: shut }] },
  { at: [1315.49, 994.69, 1280.44, 995.38], shops: [{ w: 9, c: BRICK, k: shut }, { w: 9, c: BRICK, k: cafe, d: 'n' }, { n: "McDONALD'S", w: 17, c: 0x3a3230, fg: '#e8b83a', k: cafe }] },
];
const EAST: Row[] = [ // the 1500 and 1400 block, east side
  { at: [1280.44, 995.38, 1280.57, 1001.68], shops: [{ n: "McDONALD'S", c: 0x3a3230, fg: '#e8b83a', k: cafe }] },
  { at: [1282.88, 1018.6, 1283.2, 1036.43], shops: [{ n: 'PHILZ COFFEE', w: 9, c: 0x4a3a2c, k: cafe }, { n: 'ELA TAVERNA', w: 9, c: 0xd9d5ca, fg: '#2c4a68', k: cafe }] },
  { at: [1282.64, 1037.84, 1282.84, 1050.19], shops: [{ n: 'KANELA', w: 7, c: 0x3c4a50, k: cafe }, { n: 'LA FOURNETTE', w: 6, c: 0x6a4a34, k: goods, f: SERIF }] },
  { at: [1284.8, 1055.74, 1284.97, 1069.1], shops: [{ n: 'BARBERS', w: 5, c: INK, k: shut }, { n: 'OLD TOWN OIL', w: 4.4, c: MOSS, k: goods, d: 'l' }, { n: 'BOOKS', w: 4.4, c: 0x3a4a5a, k: goods, d: 'r' }] },
  { at: [1286.2, 1215, 1286.24, 1221.48], shops: [{ n: 'BURTON PLACE', c: INK, k: cafe, fg: '#e8d08a' }] },
  { at: [1286.24, 1221.48, 1286.28, 1228.85], shops: [{ n: 'ART OF HAIR', c: STONE, fg: dark, k: shut }] },
  { at: [1286.17, 1229.42, 1286.82, 1258.25], shops: [{ n: "GARFIELD'S BEVERAGE", w: 12, c: MOSS, k: goods }, { n: 'TACO PROS', w: 8, c: 0x7a4030, fg: '#f0d9a0', k: cafe }, { n: 'OLD TOWN NAILS', w: 8, c: 0x5e4a58, k: shut }] },
  { at: [1287.16, 1266.13, 1287.34, 1281.68], shops: [{ w: 5, c: COAL, k: shut }, { n: 'JEWELRY', w: 6, c: COAL, k: art }, { w: 5, c: COAL, k: shut }] },
  { at: [1289.49, 1375.73, 1289.59, 1381.83], shops: [{ n: 'THIRD COAST STITCHES', c: 0x3c4a5c, k: goods }] },
  { at: [1289.59, 1381.83, 1289.84, 1389.3], shops: [{ c: COAL, k: art }] },
  { at: [1287.36, 1288.64, 1287.56, 1299.62], shops: [{ n: "JENI'S ICE CREAM", c: 0x8a5a44, fg: '#fdf3e2', k: cafe }] },
];
const SOUTH: Row[] = [ // from Evergreen Avenue to Division Street
  { at: [1294.8, 1610.43, 1296.06, 1689.21], shops: [{ w: 12, c: 0x4a4038, k: shut }, { w: 13, c: MOSS, k: green, d: 'n' }, { n: 'THE FRESH MARKET', w: 18, c: MOSS, k: goods, f: SERIF, sz: 0.6 }, { w: 13, c: MOSS, k: goods, d: 'n' }, { w: 13, c: MOSS, k: goods, d: 'n' }, { w: 10, c: 0x4a4038, k: shut }] },
  { at: [1297.96, 1689.18, 1298.32, 1711.63], shops: [{ w: 8, c: 0x4a4038, k: shut }, { w: 7, c: 0x4a4038, k: art }, { w: 7, c: 0x4a4038, k: shut }] },
  { at: [1271.46, 1616.41, 1271.32, 1607.74], shops: [{ c: COAL, k: art }] },
  { at: [1298.99, 1732.28, 1299.96, 1782.42], shops: [{ w: 10, c: COAL, k: shut }, { n: 'HAPPY CAMPER', w: 12, c: 0x35565a, k: cafe, fg: '#f0d9a0' }, { n: 'ANIMAL HOSPITAL', w: 9, c: STONE, fg: dark, k: shut }, { n: "BENTLEY'S PET STUFF", w: 11, c: 0x4a5a3a, k: goods }, { n: 'EXOTIC CORNER', w: 8, c: 0x4a3a5a, k: goods }] },
  { at: [1271.59, 1634.64, 1271.6, 1631.93], shops: [{ c: COAL, d: 'n', k: shut }] },
  { at: [1271.76, 1640.9, 1271.59, 1634.64], shops: [{ n: 'CHINA DOLL', c: 0x5a2a2c, fg: '#f0d9a0', k: cafe }] },
  { at: [1271.78, 1721.91, 1271.11, 1680.66], shops: [{ w: 9, c: STONE, k: shut }, { w: 10, c: COAL, k: rent }, { w: 10, c: STONE, k: art }, { n: 'STARBUCKS', w: 12, c: 0x2c3a34, k: cafe }] },
  { at: [1274.21, 1751, 1273.34, 1721.95], shops: [{ n: 'VAPOR SHOP', w: 9, c: COAL, k: goods }, { n: 'SPA DABIN NAILS', w: 10, c: 0x5e4a58, k: shut }, { w: 10, c: STONE, k: shut, d: 'n' }] },
  { at: [1275.4, 1782.91, 1275.32, 1776.09], shops: [{ n: "CAL'S CORNER", c: 0x7a3a30, fg: '#f0d9a0', k: goods }] },
];
const WEST: Row[] = [ // the west side from Schiller Street to Burton Place
  { at: [1264.1, 1349.16, 1263.56, 1321.57], shops: [{ w: 9, c: MOSS, k: shut }, { w: 9, c: 0x4a4038, k: art }, { w: 9, c: 0x4a4038, k: shut }] },
  { at: [1264.04, 1318.69, 1263.8, 1309.23], shops: [{ c: MOSS, k: rent }] },
  { at: [1263.68, 1306.49, 1262.98, 1277.98], shops: [{ w: 9, c: 0x4a4038, k: green }, { w: 10, c: 0x4a4038, k: shut }, { w: 9, c: MOSS, k: shut }] },
  { at: [1264.9, 1362.74, 1264.79, 1357.25], top: 4.15, shops: [{ n: "WINNIE'S", c: 0xe2dfd6, fg: '#3a4a5c', k: cafe, f: SERIF }] },
  { at: [1258.46, 1137.74, 1258.37, 1131.03], shops: [{ c: MOSS, k: shut }] }, // may be torn down since May 2026, so nobody is in it
  { at: [1256.33, 1018.9, 1256.18, 1010.25], top: 4.15, shops: [{ n: 'POTBELLY', c: MOSS, k: cafe }] },
];
/** Names on walls that are drawn elsewhere: the wall, the name, height and place of its middle, size, letters and board. */
const NAMES: [w: [number, number, number, number], t: string, y: number, z: number, wide: number, high: number, fg: string, bg: string, x: number, serif?: boolean][] = [
  [[1285.07, 1084.43, 1285.16, 1090.73], "WOODIE'S FLAT", 4.05, 0.2, 4.4, 0.55, '#f2ead4', '#2c463c', 0.2, true],
  [[1284.02, 1115.44, 1283.93, 1139.06], 'THE VIG', 4.3, 9.4, 3.2, 0.6, '#f2ead4', '#2c3a34', 0.32],
  [[1287.55, 1302.19, 1287.92, 1321.81], 'THE SCOUT', 5.72, 0, 5.2, 0.8, '#f2ead4', '#2a2c2e', 0.2],
  [[1260.59, 1215.17, 1260.34, 1207.86], 'THE FIRE PLACE INN', 5.15, 0, 5.6, 0.5, '#f0d9a0', '#2a2c2e', 0.36, true],
  [[1272.32, 1661.73, 1272.13, 1654.45], "DECLAN'S IRISH PUB", 3.75, 0, 5.4, 0.55, '#e8d9b0', '#2a3a31', 0.3, true],
];
function names(k: Kit) {
  for (const [w, t, y, z, a, h, fg, bg, x, serif] of NAMES) { const p = k.wall(...w); p.frame(0.06); p.draw.box(x / 2, y, z, x, h + 0.12, a + 0.12, parseInt(bg.slice(1), 16), 0, 'k'); words(p, t, x + 0.012, y, z, a, h, fg, bg, serif ? { font: SERIF } : {}); p.frame(); }
  const f = k.wall(1255.58, 1010.13, 1255.23, 996.55); blade(f, 'FOXTROT', { z: 5.6, y: 3.0, h: 3.0, d: 0.7, body: 0x23484a, css: '#23484a', color: '#f2ead4' }); f.draw.box(0.05, 3.0, 5.6, 0.1, 0.2, 0.5, INK, M.STEEL);
}
/** 1522 to 1530 N Wells: where a tavern stood until 2017 is a lot of gravel, cars behind a low rail and grasses, one way in from the south. After aerial photos of 2025. */
function lot(k: Kit) {
  const p = k.at(1256.4, 1111, 0), S = p.draw, z0 = -10.2, z1 = 7.2; for (const y of [0.42, 0.78]) S.beam([0, y, z0], [0, y, z1], 0.08, 0x4a4d50, M.STEEL); for (let i = 0; i <= 7; i++) S.box(0, 0.35, z0 + ((z1 - z0) * i) / 7, 0.1, 1, 0.1, 0x4a4d50, M.STEEL, 'b'); p.fence(0, z0, 0, z1, 0, 0.85);
  for (let i = 0; i < 9; i++) S.ball(-0.75, 0.2, z0 + 1 + i * 1.95, 0.34, 0.42 + (i % 3) * 0.12, 0.62, 6, i % 2 ? 0x8a9455 : 0x6f8248, M.FOLIAGE); for (const [x, z] of [[-6, -7.4], [-9, -7.4], [-12, -7.4], [-15, -7.4], [-18, -7.4], [-6, 6.4], [-9, 6.4], [-12, 6.4], [-15, 6.4], [-18, 6.4]]) S.box(x, 0.08, z, 1.8, 0.16, 0.18, 0xb9b3a4, M.CONCRETE, 'b');
  S.box(-0.2, 1.1, 8.1, 0.08, 2.4, 0.08, 0x4a4d50, M.STEEL, 'b'); p.frame(-0.14, 0, 8.1); S.box(0, 2.3, 0, 0.06, 0.9, 1.3, 0x35506a, 0); for (const s of [1, -1]) p.board(1.2, 0.8, (c, w, h) => { c.fillStyle = '#35506a'; c.fillRect(0, 0, w, h); write(c, 'PARKING', w / 2, h / 2, w * 0.86, h * 0.4, '#f2ede0'); }, s * 0.04, 2.3, 0, { on: true, a: s > 0 ? 0 : Math.PI, key: 'ot-park' }); p.frame();
}
export function oldtownShops(g: Game) {
  g.world.clearing([[828, 597], [843.5, 597], [843.5, 608.2], [828, 608.2]], { trees: false, cars: false }); // the wide way to the temple on Menomonee Street: no hedge across it
  { const R: [number, number][] = [[1227.6, 1100.6], [1256.9, 1100.6], [1256.9, 1122.6], [1227.6, 1122.6]]; g.world.clearing(R, { cars: false }); repave(g, R, { [C.LAWN]: C.DIRT, [C.GRASS]: C.DIRT, [C.SIDEWALK]: C.DIRT, [C.PLAZA]: C.DIRT, [C.PAVED]: C.DIRT, [C.PATH]: C.DIRT }); }
  quarter(g, 'ot-shops1', 1275, 960, [part('ot-shopn', NORTH), part('ot-shopave', AVENUE), part('ot-shope', EAST.slice(0, 4))]);
  quarter(g, 'ot-shops2', 1275, 1270, [part('ot-shopeast', EAST.slice(4)), part('ot-shopw', WEST), ['ot-names', 1273, 1200, 330, names], ['ot-lot1528', 1247, 1111, 200, lot]]);
  quarter(g, 'ot-shops3', 1285, 1700, [part('ot-shops', SOUTH)]);
}
