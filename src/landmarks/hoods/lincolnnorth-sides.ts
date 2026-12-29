import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, group, type Kit } from '../exteriors/kit';
import { put, type Front } from './lincolnnorth-flats';
import { mass, sashes } from './northcenter-parts';

/** The larger houses along the side streets north of Fullerton: doors, balconies and bays, as in lincolnnorth-flats.ts, and rows of town houses with a gable each. Nobody has photographed them for us. How many
 *  houses a row has, and which way its gables look, comes from the county's picture from the air of 2025; where doors and balconies are is a guess. The walls are in world/book/lincolnnorth-sides.ts. */
const B = M.BRICK, CUT = M.CONCRETE, DOORS = [0x2f3c36, 0x5a2a26, 0x27313f, 0x3b2c22];
type Wall = Front['q'];
/** A row of small houses under gables that look at the street: eave, height of a gable, depth of the row, brick, roof. */
interface Gables { q: Wall; n: number; H: number; up: number; deep: number; wall: number[]; roof: number; /** Clapboard instead of brick. */ wood?: boolean; /** Doors are on this side. */ doors?: boolean; }
function gables(k: Kit, o: Gables) {
  const [bx, bz, ax, az] = o.q, p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az), u = l / o.n, H = o.H, T = H + o.up, d = o.deep, code = o.wood ? M.BOARDS : B, st = 0xcfc7b6;
  for (let i = 0; i < o.n; i++) {
    const z = -l / 2 + u * (i + 0.5), a = z + u / 2, b = z - u / 2, c = o.wall[i % o.wall.length];
    D.tri([0.06, H, a], [0.06, H, b], [0.06, T, z], c, code); D.tri([-d - 0.02, H, b], [-d - 0.02, H, a], [-d - 0.02, T, z], c, code);
    for (const [e, s] of [[a, 1], [b, -1]]) { D.quad([0.35, H - 0.06, e], [-d - 0.3, H - 0.06, e], [-d - 0.3, T + 0.1, z], [0.35, T + 0.1, z], o.roof, M.SHINGLE, true); D.beam([0.3, H - 0.1, e - s * 0.05], [0.3, T, z], 0.22, st, 0); }
    D.box(0.09, H + o.up * 0.34, z, 0.1, 1.25, 1.1, 0x2b3338, M.WINDOW, 'k'); D.box(0.12, H + o.up * 0.34 - 0.7, z, 0.18, 0.12, 1.4, st, CUT, 'k');
    if (!o.doors) continue;
    const m = i % 2 ? 1 : -1, e = z + m * u * 0.27; p.box(0.5, 0, e, 0.9, 0.42, 1.5, 0xb4aea1, CUT, 'kb'); D.box(0.1, 1.45, e, 0.1, 2.15, 1, DOORS[(i * 3) % 4], 0, 'k'); D.box(0.5, 2.75, e, 0.95, 0.14, 1.7, 0x3b3f41, 0, 'k'); D.box(0.14, 2.2, e - m * 0.72, 0.14, 0.32, 0.14, 0xffe2a6, M.LAMP, 'k');
  }
}
function rows(g: Game, id: string, x: number, z: number, G: Gables[]) {
  for (const { q: [bx, bz, ax, az], doors } of G) if (doors) clearWall(g, ax, az, bx, bz, 1.7, { trees: false, furniture: false, cars: false, plants: true, doors: true });
  group(g, id, x, z, 260, (k) => { for (const o of G) gables(k, o); });
}

export function sides(g: Game) {
  put(g, 'ln:sides-arlington', 500, -755, [
    { q: [662.7, -764.7, 649.8, -759], y: 3.9, u: 2.95, n: 8, balc: [3.4], w: 5.2, d: 1.6, rail: 'glass', slab: 0xcfcbc0, door: -3.4, tint: 0x33383a }, // 518 W Arlington
    { q: [369.5, -759.3, 339.5, -758.9], y: 0.55, u: 3.05, n: 5, balc: [-10.6, -4.6, 4.6, 10.6], w: 3, d: 1.3, rail: 'bars', slab: 0xb9b2a5, from: 1, door: 0, over: 'cloth', tint: 0x3a4a3f }, // 640 to 648 W Arlington
    { q: [504.5, -788.1, 504.4, -802.3], y: 0.45, u: 3.6, n: 3, houses: 3, frame: 0x55595a, cols: [0x55504c, 0x5f5a55, 0x4c4845], trim: 0xa9a59b }, // 2455 to 2461 N Geneva
  ]);
  put(g, 'ln:sides-orchard', 300, -640, [{ q: [321.3, -629.8, 320.5, -655.4], y: 1.2, u: 3.4, n: 3, bays: [-9.6, -3.8, 3.8, 9.6], bw: 3, frame: 0xd9d5cb, bay: 0x8c4d3d, trim: 0xcbc1ad, door: 0, over: 'stone', tint: 0xcbc1ad }]); // 2403 to 2407 N Orchard
  put(g, 'ln:sides-orchard2', 290, -985, [{ q: [285.5, -1003.6, 286.4, -967.1], y: 1.1, u: 3.3, n: 3, bays: [-13.4, -5, 5, 13.4], bw: 3.4, frame: 0xd9d5cb, bay: 0x7f544b, trim: 0xcbc1ad, door: -9.2, over: 'stone', tint: 0xcbc1ad }]); // 2530 to 2534 N Orchard
  put(g, 'ln:sides-orchard3', 272, -1242, [{ q: [271.3, -1247.9, 271.9, -1235.5], y: 1.1, u: 3.6, n: 3, balc: [-3.4], w: 4, d: 1.4, rail: 'bars', slab: 0xb9b2a5, bays: [3.4], bw: 3.6, frame: 0x55595a, bay: 0xc9c0ac, code: CUT, trim: 0xd8d1c0, door: 0, over: 'steel' }]); // 2672 N Orchard
  put(g, 'ln:sides-wrightwood', 485, -1021, [{ q: [479, -1019.2, 491.3, -1023], y: 0.7, u: 3.4, n: 4, balc: [-3.9, 3.9], w: 3, d: 1.4, rail: 'bars', slab: 0xa8a293, from: 1, door: 0, tint: 0x4a3f33 }]); // 635 W Wrightwood
  put(g, 'ln:sides-lehmann', 532, -1300, [{ q: [537.8, -1312, 543.1, -1300.1], y: 0.8, u: 3.2, n: 4, balc: [-3.9, 3.9], w: 3, d: 1.4, rail: 'bars', slab: 0xb9b2a5, from: 1, door: 0, over: 'stone', tint: 0xcbc1ad }, { q: [543.1, -1300.1, 522.9, -1291.1], y: 0.8, u: 3.2, n: 4, bays: [-6.6, 0, 6.6], bw: 3.6, frame: 0xd9d5cb, bay: 0x74423a, trim: 0xcbc1ad }]); // Lehmann and Drummond
  put(g, 'ln:sides-dayton', -36, -1198, [{ q: [-49.4, -1198.5, -22.7, -1199.1], y: 0.5, u: 3, n: 3, balc: [-8.6, 0, 8.6], w: 3.4, d: 1.3, rail: 'glass', slab: 0x8f8a80, from: 1, door: 4.4, tint: 0x33383a }]); // 2658 N Dayton
  put(g, 'ln:sides-cambridge', 632, -509, [
    { q: [648.2, -507.7, 633, -507.4], y: 0.5, u: 3.6, n: 4, houses: 4, frame: 0x55595a, cols: [0x614a42, 0x6b544b], trim: 0xa9a59b }, { q: [627.6, -509.3, 616.9, -508.3], y: 0.5, u: 3, n: 4, houses: 3, frame: 0x55595a, cols: [0x6a6764, 0x5f5c59], trim: 0xa9a59b }, // 2329 and 2333 N Cambridge
  ]);
  // The survey still has a low building there; the new one has four floors by its permit of 2025
  group(g, 'ln:sides-cambridge2', 624, -520, 260, (k) => { mass(k, [[616.9, -533.2], [616.9, -508.3], [627.6, -509.3], [627.7, -507.3], [632.3, -507.3], [632.3, -511.6], [628.3, -511.7], [627.8, -522.1], [622.8, -523.2], [622.3, -533.1]], k.at(622, -506).y, 12.6, 0x65625f, (S, l, i) => { if (l < 3 || i === 1) return; const n = Math.max(1, Math.round(l / 3.4)); for (let f = 0; f < 4; f++) for (let j = 0; j < n; j++) sashes(S, 1.3 + f * 3, -l / 2 + (l * (j + 0.5)) / n, 1.5, 1.5, 2, 0x33383a, i + f); }); });
  put(g, 'ln:sides-draper', -820, -930, [
    { q: [-731.4, -922.1, -754.8, -921.6], y: 1.1, u: 3.1, n: 3, bays: [-9.2, -1.6, 7.4], bw: 3.2, frame: 0xd9d5cb, bay: 0xc6bda9, code: CUT, trim: 0xd8d1c0, door: 3, over: 'stone', tint: 0xcbc1ad }, // 1200 to 1210 W Draper
    { q: [-888.1, -903.8, -870.8, -904.1], y: 0.5, u: 4, n: 2, balc: [-4.6, 4.6], w: 3, d: 1.3, rail: 'bars', slab: 0xb9b2a5, from: 1, door: 0, over: 'stone', tint: 0xcbc1ad }, // 1255 W Draper
    { q: [-902.1, -973.3, -886.4, -974], y: 0.5, u: 4.2, n: 2, bays: [-5, 5], bw: 3.6, frame: 0xd9d5cb, bay: 0x9d654b, trim: 0xcbc1ad, door: 0, over: 'steel' }, // 1257 W Wrightwood
  ]);
  put(g, 'ln:sides-racine', -700, -870, [
    { q: [-666.1, -901.8, -699.1, -901], y: 0.6, u: 3.6, n: 3, balc: [-11.6, -5.2, 5.2, 11.6], w: 3.2, d: 1.3, rail: 'sheet', slab: 0xb9b2a5, from: 1, door: 0, over: 'steel', tint: 0xb9b2a5 }, // 1148 to 1156 W Lill
    { q: [-748.5, -854.8, -718.5, -855.4], y: 1, u: 3.3, n: 3, bays: [-12, -4, 4, 12], bw: 3.6, frame: 0xd9d5cb, bay: 0x74423a, trim: 0xcbc1ad, door: 8, over: 'stone', tint: 0xcbc1ad }, { q: [-718.5, -855.4, -718.1, -840.3], y: 1, u: 3.3, n: 3, bays: [-4.4, 4.4], bw: 3.6, frame: 0xd9d5cb, bay: 0x74423a, trim: 0xcbc1ad, door: 0, over: 'stone', tint: 0xcbc1ad }, // 1201 to 1207 W Lill
    { q: [-693.8, -799.8, -694.7, -837.6], y: 1, u: 3.4, n: 2, bays: [-14.6, -4.6, 5.4, 15.2], bw: 3, frame: 0xd9d5cb, bay: 0x4c5a4c, code: M.CORRUGATED, trim: 0x55665a, door: 0.4, over: 'stone', tint: 0xcbc1ad }, // 2501 to 2513 N Racine
  ]);
  put(g, 'ln:sides-drummond', -700, -1060, [{ q: [-703.2, -1045.3, -704, -1074.3], y: 0.6, u: 3.6, n: 3, bays: [-9, 8], bw: 4, frame: 0x55595a, bay: 0xc9c0ac, code: CUT, trim: 0xd8d1c0, top: 0xcbc1ad }, { q: [-704, -1074.3, -695.8, -1074.5], y: 0.6, u: 3.6, n: 3, door: 0, over: 'stone', tint: 0xcbc1ad }]); // 1157 W Drummond
  put(g, 'ln:sides-schubert', -1045, -1200, [{ q: [-1034.4, -1198.1, -1058.3, -1197.7], y: 0.6, u: 3.3, n: 4, balc: [-8.4, 8.4], w: 3.4, d: 1.4, rail: 'bars', slab: 0xb9b2a5, from: 1, bays: [-3.4, 3.4], bw: 2.8, frame: 0xd9d5cb, bay: 0x8a5a48, trim: 0xcbc1ad, door: 0, over: 'steel' }]); // 1334 to 1340 W Schubert
  put(g, 'ln:sides-southport', -1134, -1230, [
    { q: [-1135.1, -1183.4, -1134.1, -1154.7], y: 0.5, u: 3.2, n: 3, houses: 5, frame: 0xd9d5cb, cols: [0x935842, 0x9c6450, 0x875040] }, // 2660 to 2668 N Southport
    { q: [-1136, -1303.6, -1135.8, -1291.6], y: 0.5, u: 3.3, n: 3, houses: 2, frame: 0x55595a, cols: [0xb7a88c, 0xaa9b80] }, // 2734 N Southport
  ]);
  put(g, 'ln:sides-greenview', -1335, -786, [{ q: [-1320.7, -787.4, -1357, -786.6], y: 0.5, u: 3.6, n: 2, houses: 6, frame: 0xd9d5cb, cols: [0x9d654b, 0xa87058, 0x925c45] }]); // Altgeld at Greenview
  put(g, 'ln:sides-altgeld', -1326, -755, [{ q: [-1331.5, -764.1, -1322, -764.2], y: 0.9, u: 3.5, n: 3, bays: [-2.6], bw: 3.4, frame: 0xd9d5cb, bay: 0xc9c0ac, code: CUT, trim: 0xd8d1c0, door: 2.6, over: 'stone', tint: 0xcbc1ad }]); // 1507 W Altgeld
  put(g, 'ln:sides-lill', -1238, -893, [{ q: [-1232, -893.5, -1244.7, -893.1], y: 0.6, u: 3.8, n: 2, houses: 2, frame: 0x55595a, cols: [0x5a463d, 0x65504a] }]); // 1436 W Lill
  put(g, 'ln:sides-marshfield', -1585, -782, [{ q: [-1569.8, -782.7, -1600.6, -782], y: 0.5, u: 3.5, n: 2, houses: 4, frame: 0xd9d5cb, cols: [0xa77262, 0x9b6758] }]); // Altgeld at Marshfield
  put(g, 'ln:sides-paulina', -1694, -956, [{ q: [-1700.2, -956.3, -1688.5, -956.5], y: 1, u: 3.3, n: 4, bays: [-3.6, 3.6], bw: 3.2, frame: 0xd9d5cb, bay: 0xc9c0ac, code: CUT, trim: 0xd8d1c0, door: 0, over: 'stone', tint: 0xcbc1ad }]); // 1655 W Wrightwood
  put(g, 'ln:sides-ashland', -1530, -866, [
    { q: [-1529.1, -866.4, -1528.8, -851.9], y: 0.8, u: 3.4, n: 4, balc: [-4.8, 4.8], w: 3.2, d: 1.4, rail: 'bars', slab: 0xb9b2a5, from: 1, bays: [0], bw: 3, frame: 0xd9d5cb, bay: 0x935842, trim: 0xcbc1ad, door: 0, over: 'stone', tint: 0xcbc1ad }, // 2522 N Ashland
    { q: [-1529.8, -881.3, -1529.4, -868], y: 0.8, u: 3.4, n: 4, balc: [-4.3, 4.3], w: 3, d: 1.4, rail: 'bars', slab: 0xb9b2a5, from: 1, bays: [0], bw: 3, frame: 0xd9d5cb, bay: 0xa9916e, trim: 0xcbc1ad, door: 0, over: 'stone', tint: 0xcbc1ad }, // 2530
  ]);
  put(g, 'ln:sides-ashland2', -1539, -1260, [
    { q: [-1538.6, -1227.1, -1538.3, -1212], y: 0.8, u: 3.2, n: 4, bays: [-4.8, 4.8], bw: 3.6, frame: 0xd9d5cb, bay: 0x74423a, trim: 0xcbc1ad, door: 0, over: 'stone', tint: 0xcbc1ad }, // 2708
    { q: [-1538.5, -1267.4, -1538.2, -1259.3], y: 3.8, u: 3.8, n: 3, balc: [0], w: 3.4, d: 1.3, rail: 'bars', slab: 0x6b625b, door: 2.2 }, // 2726
    { q: [-1540.1, -1306.2, -1539.9, -1293.1], y: 0.7, u: 3.4, n: 4, balc: [-3.9, 3.9], w: 3.6, d: 1.5, rail: 'glass', slab: 0x4a4d4f, from: 1, door: 0, tint: 0x33383a }, // 2742
  ]);
  put(g, 'ln:sides-diversey', -2056, -1380, [{ q: [-2014.3, -1381.2, -2097.1, -1379.3], y: 0.5, u: 3.7, n: 2, houses: 13, frame: 0xd9d5cb, cols: [0xa9916e, 0xb49c79, 0x9d8664] }]); // 1840 W Diversey
  rows(g, 'ln:gables-janssen', -1215, -1300, [
    { q: [-1209.6, -1285, -1210.9, -1328.9], n: 8, H: 7.2, up: 3, deep: 11.7, wall: [0x725849, 0x7d6354], roof: 0x6a5548, doors: true }, { q: [-1190.4, -1301.9, -1191.3, -1328], n: 5, H: 7.2, up: 3, deep: 10.8, wall: [0xa9916e, 0x9f8763], roof: 0x6a5548, doors: true },
    { q: [-1238.3, -1283.6, -1238, -1264.2], n: 4, H: 7.2, up: 3.4, deep: 11.7, wall: [0x725849, 0x7d6354], roof: 0x6f5a4c, doors: true },
  ]);
  rows(g, 'ln:gables-altgeld', -1239, -767, [{ q: [-1253.7, -767.1, -1223.9, -767.7], n: 5, H: 7.4, up: 2.8, deep: 11.2, wall: [0x725849, 0x6a5144], roof: 0x5f5650, doors: true }]);
  rows(g, 'ln:gables-diversey', -1653, -1362, [{ q: [-1668.2, -1361.6, -1638.3, -1362.4], n: 4, H: 8.6, up: 2.6, deep: 10, wall: [0xc9bfa6], roof: 0x73777a, wood: true, doors: true }]);
}
