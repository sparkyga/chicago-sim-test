import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { box, clearWall, group, write, type Kit, type Place } from '../exteriors/kit';
import { canopy } from '../exteriors/facade';
import { flat, type XZ } from '../exteriors/roofs';
import { edgeOf } from '../exteriors/townhouses';
import { flats, settle, type Block } from './lakeviewwest-flats';
import { BR, CUT, door, win } from './northcenter-homes';
import { course, sheet } from './northcenter-parts';

/** Halsted, Grace, Irving Park Road and Sheridan Road after street photos of 2022 and 2017 (KartaView, looked at, not copied): what a page of the book cannot say. The pages are in world/book. */
type Photo = Block & { more?: (k: Kit, p: Place, b: Block) => void };
const TAN = 0xa08d72, BLUE = 0x2f5a9c;
const BLOCKS: Photo[] = [
  // 932 to 936 W Addison at Wilton, beside the station: two floors of brick with flat-topped bays on the upper one, a broad pale band under a plain parapet, small blue skirts, a shop in blue and white at the cut corner. Street photo of 2022
  { r: [[-288.5, -3054.7], [-288.2, -3038.6], [-270.6, -3038.7], [-269.0, -3040.3], [-269.1, -3048.4], [-269.3, -3054.8]], e: 'pfffpp', o: [-279, -3047, 7], h: 7.6, n: 2, g: 3.9, wall: 0x7c5646, stone: 0xcbc3b1, frame: 0x2e2a28, up: 'S.S.S', low: 'ssss', up2: '.S', low2: '.1', top: 'cope', side: 0x8f6f5b, goods: ['shelves', 'shelves', 'cafe', 'cafe'],
    more: (_, p, b) => { for (const i of [1, 2, 3]) { const l = edgeOf(p, b.r, i), S = p.draw; course(S, 7.05, l, 0.5, 0.05, 0xcbc3b1); if (i === 2) { sheet(S, 0.05, 0, 3.3, -l / 2, l / 2, 0xe6e6e0); door(S, 0.05, 0, 1.1, BLUE, { c: 0xe6e6e0, g: 'full' }, 0.07); S.cyl(0.35, -l / 2 + 0.2, 0, 3.6, 0.17, 0.17, 8, 0xeceae2); for (const y of [1.1, 2.2, 3.3]) S.cyl(0.35, -l / 2 + 0.2, y, y + 0.16, 0.19, 0.19, 8, BLUE); } if (i === 1) for (const z of [l * 0.36, 0, -l * 0.36]) S.quad([1.05, 3.45, z + 1.7], [1.05, 3.45, z - 1.7], [0.05, 3.95, z - 1.5], [0.05, 3.95, z + 1.5], BLUE, M.FABRIC, true); } } },
  // 3712 to 3718 N Halsted: one floor behind a yellow front between orange edges, a half round gable over the door, black shop windows: bicycles. Street photo of 2022, licence
  { r: [[-4.9, -3307.6], [-4.3, -3282.0], [25.0, -3282.6], [24.4, -3308.1]], e: 'pnfp', o: [10, -3295, 11], h: 5.7, n: 1, g: 4.1, wall: 0xb8973f, stone: 0xb8683a, code: CUT, frame: 0x222426, up: '1', low: 'ssDsss', top: 'cope', side: 0x8f6f5b, goods: ['shelves'],
    more: (_, p, b) => { const l = edgeOf(p, b.r, 2), S = p.draw, z = l / 2 - 10.4, R = 2.3, N = 12; for (const y of [3.25, 5.62]) S.box(0.1, y, 0, 0.24, 0.24, l + 0.1, 0xb8622f, 0, 'k'); const q = (i: number, r: number, x = 0.06): number[] => [x, 5.6 + Math.sin((Math.PI * i) / N) * r, z + Math.cos((Math.PI * i) / N) * r]; for (let i = 0; i < N; i++) { S.tri([0.06, 5.6, z], q(i, R), q(i + 1, R), 0xb8973f); S.tri([-0.35, 5.6, z], q(i + 1, R, -0.35), q(i, R, -0.35), 0xb8973f); S.quad(q(i, R - 0.2, 0.1), q(i, R + 0.12, 0.1), q(i + 1, R + 0.12, 0.1), q(i + 1, R - 0.2, 0.1), 0xb8622f); S.quad(q(i, R + 0.12, 0.1), q(i, R + 0.12, -0.38), q(i + 1, R + 0.12, -0.38), q(i + 1, R + 0.12, 0.1), 0xb8622f, 0, true); S.tri([0.09, 5.6, z], q(i, 0.85, 0.09), q(i + 1, 0.85, 0.09), 0xe8dfc4); }
      p.board(8, 1.15, (c, w, h) => { box(c, 0, 0, w, h, '#b8973f'); write(c, 'KOZY’S', w / 2, h * 0.36, w * 0.7, h * 0.56, '#b0491f', { weight: 800 }); write(c, 'CYCLERY', w / 2, h * 0.8, w * 0.5, h * 0.3, '#3a2a1c', { weight: 800 }); }, 0.09, 4.45, z, { on: true, px: 60 }); } },
  // 3700 to 3710 N Halsted at Waveland: two floors of dark brown brick, windows in threes, shops below. Street photo of 2022
  { r: [[-4.3, -3282.0], [-4.0, -3245.6], [25.7, -3246.2], [25.0, -3282.6]], e: 'pffn', o: [10, -3264, 13], h: 7.4, n: 2, g: 4, wall: 0x6a4a3d, stone: 0xb9ae9a, frame: 0xdedbd0, up: '*3', low: 'sssDsss', top: 'cope', belt: [1], side: 0x8f6f5b, goods: ['shelves', 'rent', 'cafe', 'clothes'], cloth: 0x55603c },
  // 2900 N Sheridan and 400 W Surf: the blank ends of two rows, tan brick on a terrace of rough stone. Street photo of 2017
  { r: [[862.0, -1638.3], [862.4, -1629.4], [869.5, -1629.6], [869.3, -1638.5]], e: 'npfp', o: [866, -1634, 3.4], h: 7.1, n: 2, wall: TAN, stone: 0xb4a994, up: '.', low: '.', top: 'cope', base: 1.6, side: TAN },
  { r: [[863.0, -1617.9], [863.2, -1608.9], [870.1, -1609.1], [869.9, -1618.1]], e: 'npfp', o: [866.5, -1613.5, 3.4], h: 6.9, n: 2, wall: TAN, stone: 0xb4a994, up: '.', low: '.', top: 'cope', base: 1.6, side: TAN },
];
/** Town Hall Apartments, 3600 N Halsted, 2014: over a long dark floor with one shop window five floors in a chessboard of white and grey panels and clear panes that shift from floor to floor, with strips of lime green and light blue. Street photo of 2022 */
const HALL: XZ[] = [[-1.7, -3117.1], [-0.5, -3068.8], [-3.3, -3068.7], [-3.2, -3063.2], [20.2, -3063.5], [20.1, -3069.5], [26.1, -3069.6], [24.9, -3117.4]];
function townHallFlats(k: Kit) {
  const B: Block = { r: HALL, e: 'pppnafp'.padEnd(8, 'p'), o: [12, -3095, 11], h: 19.2, n: 6, g: 5.5, wall: 0xb4b6b5, stone: 0x8b8e90, frame: 0x55595c, up: '.', low: '.', top: 'cope', side: 0xb4b6b5, code: CUT, roof: 'green' }, p = flats(k, { ...B, e: 'pppnapfp' }), l = edgeOf(p, HALL, 6), S = p.draw, h = (19.2 - 0.75 - 5.5) / 5;
  sheet(S, 0.03, -0.6, 5.4, -l / 2, l / 2, 0x4c4d50, BR); S.box(0.35, 5.45, 0, 0.8, 0.16, l + 0.2, 0x8b8e90, 0); sheet(S, 0.06, 0.7, 4.2, -l / 2 + 8, l / 2 - 3, 0x1f2225); for (let i = 0, n = 14; i < n; i++) { const w = (l - 11) / n, a = -l / 2 + 8 + i * w; sheet(S, 0.08, 0.85, 4.05, a + 0.07, a + w - 0.07, 0x46555c, i % 3 ? M.GLASS : M.WINDOW); } door(S, 0.05, -l / 2 + 5, 1.8, 0x2b2e31, { c: 0x4c4d50, g: 'full' }, 0.05);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let f = 0; f < 5; f++) { const y = 5.6 + f * h; let z = -l / 2; while (z < l / 2 - 0.5) { const w = Math.min(l / 2 - z, 0.95 + r() * 0.5), t = r(); if (t < 0.4) { sheet(S, 0.05, y + 0.12, y + h - 0.08, z + 0.03, z + w - 0.03, 0x3d4c55, r() < 0.35 ? M.WINDOW : M.GLASS); S.box(0.06, y + 0.95, z + w / 2, 0.03, 0.06, w - 0.1, 0x8b8e90, 0, 'k'); if (r() < 0.4) sheet(S, 0.06, y + 0.12, y + h - 0.08, z - 0.28, z + 0.02, r() < 0.6 ? 0x86a544 : 0x5593ad); } else sheet(S, 0.04, y + 0.03, y + h - 0.03, z + 0.03, z + w - 0.03, t < 0.72 ? 0xd9dad6 : 0x84888b); z += w; } }
}
/** The glass corner of the bank at 3601 N Halsted: a grid of silver steel over both floors. Street photo of 2022 */
function bank(k: Kit) {
  for (const [ax, az, bx, bz] of [[52.45, -3049.8, 52.6, -3043.5], [52.6, -3043.5, 61.6, -3043.7]] as const) { const p = k.wall(ax, az, bx, bz, k.ground(55, -3042)), l = Math.hypot(bx - ax, bz - az), S = p.draw, n = Math.round(l / 1.5); S.box(0.16, 3.95, 0, 0.32, 8.0, l + 0.3, 0x9aa2a6, 0, 'b'); for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const w = l / n, z = -l / 2 + w * i; sheet(S, 0.34, 0.12 + j * 1.28, 1.34 + j * 1.28, z + 0.06, z + w - 0.06, 0x566a6c, (i * 5 + j * 3) % 7 === 0 ? M.WINDOW : M.GLASS); } S.box(0.3, 8.0, 0, 1.0, 0.16, l + 1, 0xb4babd, 0); }
}
/** Roofs of grey brown tiles over the bays at the ends of the wings of Irving Courts, 718 to 750 W Irving Park. Street photo of 2017 */
const BAYS: [number, number][] = [[39, -3851], [61.55, -3851.6], [74.55, -3851.7], [97.4, -3852.4]];
function courts(k: Kit) {
  for (const [x, z] of BAYS) { const y = k.ground(x, z + 3), p = k.at(x, z, -Math.PI / 2, y), S = p.draw, w = 3.1, d = 1.9, c: XZ[] = [[-w, d], [w, d], [w, -d], [-w, -d]], P = (a: number, b: number, h: number) => { const [u, , v] = [b, 0, -a]; return [u, h, v]; }, T = 0x5a514a; S.quad(P(-w, d, 10.35), P(w, d, 10.35), P(w - 1.5, -0.6, 11.55), P(-w + 1.5, -0.6, 11.55), T, M.SHINGLE, true); for (const s of [1, -1]) S.tri(P(s * w, d, 10.35), P(s * w, -d + 0.6, 10.35), P(s * (w - 1.5), -0.6, 11.55), T, M.SHINGLE); for (const s of [1, -1]) S.tri(P(s * w, -d + 0.6, 10.35), P(s * w, d, 10.35), P(s * (w - 1.5), -0.6, 11.55), T, M.SHINGLE); S.quad(P(w, d, 10.33), P(-w, d, 10.33), P(-w, -d, 10.33), P(w, -d, 10.33), 0x6b5a48, 0, true); S.beam(P(-w, d, 10.35), P(w, d, 10.35), 0.16, 0x3f3833); void c; }
}
/** The foot of 826 to 842 W Grace: smooth pale stone three floors high with shop windows and an arched way in, and white balconies in curves up the tower. Street photo of 2022 */
function graceTower(k: Kit) {
  const p = k.wall(-112.7, -3474.8, -63.5, -3475.2), l = 49.2, S = p.draw, st = 0xc6bfae; sheet(S, 0.1, -0.6, 9.8, -l / 2, l / 2, st, M.STONE); S.box(0.35, 9.8, 0, 0.8, 0.45, l + 0.6, st, CUT, 'k'); course(S, 4.9, l, 0.3, 0.2, st, 0.1); const n = 9; for (let i = 0; i < n; i++) { const z = l / 2 - (l * (i + 0.5)) / n; if (i === 3) { sheet(S, 0.14, 0, 3.6, z - 2.3, z + 2.3, 0x2c2622); for (let j = 0; j < 8; j++) { const q = (t: number): number[] => [0.14, 3.6 + Math.sin(t) * 0.95, z + Math.cos(t) * 2.3]; S.tri([0.14, 3.6, z], q((Math.PI * j) / 8), q((Math.PI * (j + 1)) / 8), 0x46555c, M.WINDOW); } door(S, 0.02, z, 2.4, 0x3a332c, { c: st, g: 'full' }, 0.18); continue; } sheet(S, 0.13, 0.5, 4.3, z - 2.05, z + 2.05, 0x26292c); for (const s of [-1, 0, 1]) sheet(S, 0.15, 0.62, 4.18, z + s * 1.35 - 0.62, z + s * 1.35 + 0.62, 0x46555c, (i + s) % 2 ? M.WINDOW : M.GLASS); win(S, 6.0, z, 2.4, 2.2, { c: 0, f: 0x2a2d31, n: 3 }, 0.12); }
  for (let y = 13; y < 50; y += 2.95) { const N = 10, c = l / 2 - 14, q = (i: number, e = 0): XZ => { const t = i / N; return [Math.sin(Math.PI * t) * (1.5 + e) + 0.05, c + 6.4 - 12.8 * t]; }; for (let i = 0; i < N; i++) { const a = q(i), b = q(i + 1); S.quad([a[0], y - 0.15, a[1]], [b[0], y - 0.15, b[1]], [b[0], y + 0.95, b[1]], [a[0], y + 0.95, a[1]], 0xe2e1da, 0, true); S.quad([a[0], y, a[1]], [b[0], y, b[1]], [0, y, b[1]], [0, y, a[1]], 0xbdbbb2, 0, true); } }
}
/** Dark green awnings over the ground floor of Gill Park Cooperative on Grace. Street photo of 2022 */
function gillPark(k: Kit) { for (const [ax, az, bx, bz, n] of [[-61.4, -3476.6, -41.8, -3476.7, 4], [-30.6, -3477.2, 20.5, -3477.8, 9]] as const) { const p = k.wall(ax, az, bx, bz), l = bx - ax; for (let i = 0; i < n; i++) canopy(p, 0.4, l / 2 - (l * (i + 0.5)) / n, (l / n) * 0.8, 2.7, 1.2, 1.2, 0x22352a, 0.3); } }
export function halstedPhotos(g: Game) {
  settle(g, BLOCKS, 'lw-blockhalsted', (k, b) => { const p = flats(k, b); (b as Photo).more?.(k, p, b); p.frame(); });
  g.world.clearing(HALL, { buildings: true, cars: false, trees: false, furniture: false, doors: true }); clearWall(g, HALL[6][0], HALL[6][1], HALL[7][0], HALL[7][1], 2, { furniture: false, cars: false }); clearWall(g, 24.9, -3117.4, 26.1, -3069.6, 2, { furniture: false, cars: false });
  group(g, 'hp:hall', 12, -3094, 'chunk', townHallFlats); group(g, 'hp:bank', 57, -3046, 150, bank); group(g, 'hp:courts', 68, -3852, 160, courts); group(g, 'hp:grace', -88, -3478, 200, graceTower); group(g, 'hp:gill', -20, -3478, 150, gillPark); void flat;
}
