import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { glaze, win } from '../exteriors/facade';
import { vacate } from '../exteriors/house';
import { clear, group, label, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { doors, house, iron, pierced, words, type Hole } from '../exteriors/townhouses';
import { arc, lot, sheet } from './northcenter-parts';
import { inside } from './northcenter-shops';

/** Large buildings on Broadway, Halsted, Clark and at Racine and Belmont that have a face of their own, drawn whole after pictures of a street camera of October 2022; the Belray after what its owners and architects say of it. */
const EAST: XZ = [1, 0], WEST: XZ = [-1, 0], SOUTH: XZ = [0, 1], NORTH: XZ = [0, -1], B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS, BLK = 0x26282b;
/** Loggias dug into a front, a door of glass at the back of each. */
const dug = (S: Shape, z: number, w: number, ys: number[], h: number, d: number, inner: number, n: number): Hole[] => ys.map((y, i) => ({ z: [z - w / 2, z + w / 2], y: [y, y + h], d, inner, back: doors(S, z, w - 0.5, y, h - 0.35, n, BLK, lot(z + i * 2.3) < 0.6) }));
const panes = (S: Shape, z: number, w: number, ys: number[], h: number, n: number, trim: number, frame = BLK, rows = 1, x = 0.02) => { for (const y of ys) win(S, x, y, z, w, h, { cols: n, rows, frame, trim, head: 0.16, lit: lot(z * 1.7 + y) < 0.42 }); };

/** What stands on a flat roof `T` metres up, placed by the county's picture of 2025: [x, z, along x, high, along z] in world metres, coolers without a sort, `s` stairs, `g` a bed of green, `p` a field of solar panels. */
type Top = [x: number, z: number, w: number, h: number, d: number, sort?: 's' | 'g' | 'p'];
function tops(p: Place, T: number, list: Top[]) {
  const D = p.draw; p.frame(); for (const [x, z, w, h, d, sort] of list) { const [u, , v] = p.local(x, 0, z), y = T + 0.02;
    if (sort === 'g') D.box(u, y + 0.08, v, w, 0.16, d, 0x74854f, 0, 'b'); else if (sort === 's') { D.box(u, y + h / 2, v, w, h, d, 0xa79e90, 0, 'b'); D.box(u, y + h, v, w + 0.2, 0.14, d + 0.2, 0x8b867d); }
    else if (sort === 'p') for (let i = 0; i < d / 2.2; i++) { const c = v - d / 2 + 1.1 + i * 2.2; D.quad([u - w / 2, y + 0.25, c + 0.8], [u + w / 2, y + 0.25, c + 0.8], [u + w / 2, y + 0.75, c - 0.7], [u - w / 2, y + 0.75, c - 0.7], 0x25344c, G, true); }
    else { D.box(u, y + h / 2 + 0.2, v, w, h, d, 0xa9adae, M.LOUVER, 'b'); D.box(u, y + h + 0.24, v, w * 0.7, 0.1, d * 0.7, 0x6f7476); } }
}

/** 3833 N Broadway, 2018: six floors of red brown and purple grey brick with loggias over two floors of pale stone. At the north end the stone is white and glazed, with a cornice, and stands four metres before the brick. */
const PODIUM: XZ[] = [[43.3, -3587.8], [43.3, -3530.5], [54.3, -3531], [54.3, -3527.5], [71.6, -3527.9], [69.3, -3618.2], [54.2, -3618.2], [54.2, -3587.8]], GLAZED: XZ[] = [[39.1, -3625.7], [40, -3587.8], [54.2, -3587.8], [54.2, -3626.6]], EAGLE: XZ[] = [[44.2, -3617.4], [43.35, -3531.5], [65.6, -3531.9], [64.6, -3618]];
function eagle(k: Kit) {
  const y = k.ground(38, -3575), STONE = 0xcdbfa0, WHITE = 0xe2e0d8, RED = 0x7b4f42, DK = 0x5f5558, GREY = 0x8d8a8c, RAIL = 0x7a5a50, ys = [0, 1, 2, 3, 4, 5].map((i) => 8.9 + i * 2.95);
  const topeagle = house(k, { ring: EAGLE, y, h: 26.7, wall: RED, side: 0x8a6a5c, to: [WEST, NORTH], coping: STONE }, (S, l, i) => {
    const h = l / 2; if (i !== 0) { sheet(S, 0, 5, 26.7, -h, h, DK, B); for (let z = h - 3; z > -h + 2; z -= 4.2) panes(S, z, 2, ys, 1.7, 2, STONE); return; }
    // From the north end: every stretch of brick in its colour, with what is cut into it.
    let at = h; const holes: Hole[] = [], rails: number[] = [];
    const T: [number, number, 'w' | 'l' | 's'][] = [[7.6, DK, 'w'], [5.4, RED, 'l'], [7.4, RED, 'w'], [3, GREY, 's'], [5.4, RED, 'l'], [7.4, DK, 'w'], [3, GREY, 's'], [7.4, RED, 'w'], [5.4, RED, 'l'], [7.4, RED, 'w'], [5.4, DK, 'l'], [7.2, GREY, 'w'], [6.6, GREY, 's'], [7.6, RED, 'w']];
    for (const [w, c, t] of T) { const z = at - w / 2; at -= w;
      if (t === 'l') { holes.push(...dug(S, z, w - 0.6, ys, 2.5, 1.5, 0x5c4a45, 3)); rails.push(z); if (c !== RED) for (const e of [1, -1]) sheet(S, 0.02, 8, 26.7, z + e * (w / 2) - 0.15, z + e * (w / 2) + 0.15, c, B); }
      else { const out = t === 'w' ? 0.55 : 0; if (out) S.box(out / 2, 17.4, z, out, 18.6, w, c, B, 'b'); else sheet(S, 0.02, 8, 26.7, z - w / 2, z + w / 2, c, B); if (t === 'w') { for (const e of [w / 4, -w / 4]) panes(S, z + e, 2.4, ys.map((v) => v + 0.45), 1.75, 3, STONE, BLK, 2, out); S.box(out + 0.04, 26.4, z, 0.2, 0.55, w + 0.1, STONE, CUT, 'k'); } else for (const v of ys) win(S, 0.03, v + 0.5, z, Math.min(3.4, w - 1.2), 1.7, { cols: w > 4 ? 3 : 1, rows: 1, frame: BLK, trim: STONE, lit: lot(v + z) < 0.4 }); }
    }
    pierced(S, l, 8.3, 26.7, RED, B, holes); for (const z of rails) for (const v of ys) { sheet(S, 0.06, v - 0.25, v + 1, z - 2.4, z + 2.4, RAIL); S.box(0.06, v + 1.02, z, 0.1, 0.06, 4.8, BLK, 0, 'k'); }
  }); tops(topeagle.p, topeagle.T, [[54, -3574, 11, 4.4, 60, 's'], [48.3, -3574, 1.6, 0.2, 80, 'g'], [62.4, -3574, 2.4, 0.2, 80, 'g'], [57, -3536, 6, 1.4, 4]]);
  house(k, { ring: PODIUM, y, h: 8.4, wall: STONE, side: 0xb9ad96, code: CUT, to: [WEST], coping: STONE, roof: 0x8d9a72 }, (S, l, i, p) => {
    const h = l / 2; if (i !== 0) { sheet(S, 0, -1, 8.4, -h, h, STONE, CUT); return; } const n = 8, w = l / n, holes: Hole[] = []; for (let j = 0; j < n; j++) holes.push({ z: [h - w * (j + 1) + 0.5, h - w * j - 0.5], y: [5.2, 7.5], d: 1.6, inner: 0xa99c80, back: doors(S, h - w * (j + 0.5), w - 1.8, 5.2, 2.1, 4, BLK, lot(j) < 0.6) });
    pierced(S, l, -1, 8.4, STONE, CUT, holes); S.box(0.1, 4.75, 0, 0.24, 0.34, l, 0xdccfb2, CUT, 'k'); S.box(0.12, 8.2, 0, 0.3, 0.4, l, 0xdccfb2, CUT, 'k');
    for (let j = 0; j < n; j++) { const z = h - w * (j + 0.5), lobby = j === 3; glaze(S, 0.04, lobby ? 0.05 : 0.5, 4.2, z - w / 2 + 0.5, z + w / 2 - 0.5, lobby ? 3 : 4, 3, { glass: 0x2c363c, bar: BLK, lit: 0.5, seed: j }); if (lobby) S.box(0.9, 3.2, z, 1.8, 0.22, w - 1.4, BLK); else if (j % 2) inside(p, j === 1 ? 'shelves' : j === 5 ? 'art' : 'blinds', 0.075, 0.55, 2.9, z - w / 2 + 0.6, z + w / 2 - 0.6, j); iron(S, 0.06, z - w / 2 + 0.5, z + w / 2 - 0.5, 5.2, 1, BLK, 0.6); }
  });
  house(k, { ring: GLAZED, y, h: 8.6, wall: WHITE, side: WHITE, code: M.TILE, to: [WEST, NORTH], coping: WHITE }, (S, l, i, p) => {
    const h = l / 2; if (i === 1) { sheet(S, 0, -1, 8.6, -h, h, WHITE, CUT); return; } sheet(S, 0, -1, 8.6, -h, h, WHITE, CUT); S.box(0.3, 8.05, 0, 0.75, 0.3, l + 0.6, WHITE, CUT); S.box(0.14, 7.65, 0, 0.32, 0.5, l + 0.2, 0xd2cfc4, CUT); for (let z = h - 0.4; z > -h; z -= 1.15) S.box(0.4, 7.8, z, 0.4, 0.22, 0.28, WHITE, CUT);
    const n = Math.max(2, Math.round(l / 6.3)), w = l / n; for (let j = 0; j < n; j++) { const z = h - w * (j + 0.5); win(S, 0.03, 4.7, z, w - 1, 2.35, { cols: 5, rows: 1, frame: BLK, trim: WHITE, lit: lot(j + i) < 0.6 }); glaze(S, 0.04, 0.5, 3.7, z - w / 2 + 0.35, z + w / 2 - 0.35, 4, 2, { glass: 0x27333a, bar: BLK, lit: 0.7, seed: j + 9 }); inside(p, j % 3 ? 'cafe' : 'shelves', 0.08, 0.55, 2.6, z - w / 2 + 0.5, z + w / 2 - 0.5, j); }
    S.box(0.6, 4.05, 0, 1.2, 0.2, l - 1, BLK); words(p, 'COFFEE', 0.09, 4.36, h - 5, 3, 0.42, '#f2efe6', '#26282b');
  });
}

/** Viridian on Sheridan, 2018: ten floors behind a net of white frames, brick at the north end and in the east, a band of grey stone over shops with pale green glass. */
const LOWSIDE: XZ[] = [[56.8, -3661], [68.2, -3661.3], [66.9, -3713.5], [55.8, -3713.2]], VIRIDIAN: XZ[] = [[37.2, -3712.6], [38.6, -3650.5], [56.8, -3651.4], [55.8, -3713]];
function viridian(k: Kit) {
  const y = k.ground(33, -3680), WH = 0xe6e9e8, RED = 0x8c6357, ST = 0x9d9b97, GL = 0x7d9cab, ys = Array.from({ length: 9 }, (_, i) => 6.2 + i * 2.72), H = 31;
  const base = (S: Shape, l: number, from: number, to: number, seed: number) => { sheet(S, 0.03, -1, 0.35, from, to, ST, CUT); glaze(S, 0.05, 0.35, 4.2, from + 0.3, to - 0.3, Math.max(2, Math.round((to - from) / 1.9)), 2, { glass: 0x9fc4bd, bar: 0x5a6466, lit: 0.55, seed }); S.box(0.1, 5.1, (from + to) / 2, 0.24, 1.7, to - from, ST, CUT, 'k'); for (let z = from + 3; z < to; z += 7.2) S.box(0.35, 2.1, z, 0.6, 4.3, 0.6, 0xb5bab9, CUT, 'kb'); void l; };
  house(k, { ring: LOWSIDE, y, h: 6, wall: RED, side: RED, to: [EAST], coping: ST, roof: 0x7d9160 }, (S, l) => sheet(S, 0, -1, 6, -l / 2, l / 2, RED, B));
  const topviridian = house(k, { ring: VIRIDIAN, y, h: H, wall: WH, side: 0xa8a49c, code: CUT, to: [WEST, SOUTH, NORTH], coping: WH, roof: 0xb9b7b0 }, (S, l, i) => {
    const h = l / 2, brick = (z0: number, z1: number) => { sheet(S, 0.02, -1, H, z0, z1, RED, B); };
    if (i === 3) { brick(-h, h); for (const v of ys) { win(S, 0.03, v + 0.3, -h + 3, 2.4, 1.9, { cols: 2, rows: 1, frame: WH, trim: WH, lit: lot(v) < 0.4 }); win(S, 0.03, v + 0.3, h - 3.6, 2.4, 1.9, { cols: 2, rows: 1, frame: WH, trim: WH, lit: lot(v + 2) < 0.4 }); win(S, 0.03, v + 0.8, 0, 0.9, 1, { cols: 1, rows: 1, frame: WH, trim: WH }); } return; }
    if (i === 0) { // Broadway: brick for the first twelve metres, then the net.
      const e = h - 12; brick(e, h); for (const v of ys) { for (const z of [h - 2.4, h - 6]) win(S, 0.03, v + 0.3, z, 2.3, 1.9, { cols: 2, rows: 1, frame: WH, trim: WH, lit: lot(v * 3 + z) < 0.4 }); for (const z of [h - 9, h - 10.8]) win(S, 0.03, v + 0.8, z, 0.85, 1, { cols: 1, rows: 1, frame: WH, trim: WH }); }
      base(S, l, -h, e, 3); glaze(S, 0.1, 6.1, H - 0.4, -h + 0.2, e, 25, 9, { glass: GL, bar: WH, lit: 0.32, seed: 8, wide: 0.24 }); glaze(S, 0.03, 0.5, 3.6, e + 1, h - 1, 5, 1, { glass: 0x35434a, bar: BLK, lit: 0.6, seed: 2 }); S.box(0.12, 4.6, h - 6, 0.24, 0.4, 12, ST, CUT, 'k'); return;
    }
    const e = -h + 5.2; brick(-h, e); for (const v of ys) win(S, 0.03, v + 0.3, -h + 2.6, 2.6, 1.9, { cols: 3, rows: 1, frame: WH, trim: WH, lit: lot(v + 4) < 0.4 }); // Sheridan Road: glass and grey panels in turn between white floors
    base(S, l, e, h, 5); sheet(S, 0.04, 6, H, e, h, WH, CUT); const c = (h - e) / 6; ys.forEach((v, f) => { for (let j = 0; j < 6; j++) { const a = e + c * j + 0.16; (f * 2 + j) % 3 ? sheet(S, 0.07, v + 0.25, v + 2.45, a, a + c - 0.32, GL, lot(f * 7 + j) < 0.35 ? M.WINDOW : G) : sheet(S, 0.07, v + 0.25, v + 2.45, a, a + c - 0.32, 0x868c90); } });
  }); tops(topviridian.p, topviridian.T, [[41, -3694, 3.4, 0.2, 34, 'g'], [52.6, -3694, 3.2, 0.2, 34, 'g'], [46.8, -3668, 6, 3.4, 8, 's'], [46.6, -3684, 3, 1.6, 5], [46.6, -3692, 3, 1.6, 5], [46.6, -3702, 4, 1.8, 4]]);
}

/** 2831 to 2841 N Halsted, 2018. North: white brick, two loggias side by side with red wood under their rails. South: dark brick with loggias, then four piers of brown brick as high as the house with glass between them. */
const HAL_N: XZ[] = [[89, -1530.4], [89.3, -1514.2], [123.4, -1514.6], [122.9, -1534.4], [113.6, -1534.3], [113.6, -1530.6]], HAL_S: XZ[] = [[89.4, -1511.4], [89.8, -1495.4], [124.4, -1495.5], [123.8, -1512.2]];
function halsted2831(k: Kit) {
  const y = k.ground(84, -1512), WH = 0xcfcac0, WOOD = 0x8f5241, DK = 0x4e4b4b, BR = 0x6d5447, ys = [4.5, 7.7], T = 11.2;
  const tophalsted2831 = house(k, { ring: HAL_N, y, h: 11.6, wall: WH, side: 0x8f8a83, to: [WEST], coping: 0x3a3b3d }, (S, l) => {
    const h = l / 2, w = l / 2, at = [h - w / 2, -h + w / 2]; pierced(S, l, -1, 11.6, WH, B, at.flatMap((z) => dug(S, z, w - 1.7, ys, 2.75, 1.5, 0x4c4643, 4)));
    for (const z of at) { for (const v of ys) { S.box(0.05, v + 0.42, z, 0.14, 1.0, w - 1.7, WOOD, M.BOARDS, 'k'); S.box(0.06, v - 0.16, z, 0.18, 0.2, w - 1.5, 0xe6e4dd, CUT, 'k'); } glaze(S, 0.05, 0.3, 2.7, z - w / 2 + 0.9, z + w / 2 - 0.9, 4, 1, { glass: 0x86aaa6, bar: 0x4a5456, lit: 0.4, seed: z }); glaze(S, 0.05, 3.05, 3.85, z - w / 2 + 0.9, z + w / 2 - 0.9, 4, 1, { glass: 0x9fb4b4, bar: 0x4a5456, lit: 0.5, seed: z + 1 }); }
  }); tops(tophalsted2831.p, tophalsted2831.T, [[97, -1524, 6, 2.4, 4.6, 's'], [110, -1522, 8, 2.4, 3.4, 's'], [104, -1518, 2, 1.1, 1.6]]);
  house(k, { ring: HAL_S, y, h: 11.6, wall: DK, side: 0x77706a, to: [WEST, SOUTH], coping: 0x3a3b3d }, (S, l, i, p) => {
    const h = l / 2; if (i === 1) { sheet(S, 0, -1, 11.6, -h, h, BR, B); for (let z = h - 3; z > -h + 3; z -= 4.6) panes(S, z, 1.6, [1.2, 4.7, 7.9], 1.9, 2, 0x8b857c); return; }
    const e = -h + 7.4, z = (e + h) / 2, w = h - e; pierced(S, l, -1, 11.6, DK, B, dug(S, z + 0.6, w - 2.4, ys, 2.75, 1.5, 0x5d4a3c, 4)); for (const v of ys) { iron(S, 0.05, z + 0.6 - (w - 2.4) / 2, z + 0.6 + (w - 2.4) / 2, v, 1, BLK, 0.24); S.box(0.06, v - 0.16, z + 0.6, 0.18, 0.2, w - 2.2, 0xe6e4dd, CUT, 'k'); }
    glaze(S, 0.05, 0.4, 3.6, z - 1.4, h - 0.9, 4, 1, { glass: 0x86aaa6, bar: BLK, lit: 0.5, seed: 4 }); inside(p, 'rent', 0.09, 0.45, 2.6, z - 1.3, h - 1, 2); win(S, 0.05, 0.05, e + 1, 1.1, 2.4, { cols: 1, rows: 1, frame: BLK, sill: false, lit: true });
    sheet(S, 0.03, 0.2, T - 0.5, -h, e, 0x2f3133); const c = 7.4 / 4; for (let j = 0; j <= 4; j++) S.box(0.3, T / 2 + 0.2, -h + 0.22 + (7.4 - 0.44) * j / 4, 0.6, T + 0.6, 0.44, BR, B, 'kb'); S.box(0.3, T + 0.2, (-h + e) / 2, 0.62, 0.8, 7.4, BR, B, 'k'); for (let j = 0; j < 4; j++) { const q = -h + c * (j + 0.5); for (const [v, t] of [[0.4, 2.9], [3.7, 3.1], [7.2, 2.9]]) glaze(S, 0.07, v, v + t, q - c / 2 + 0.26, q + c / 2 - 0.26, 1, 3, { glass: 0x7f959d, bar: BLK, lit: 0.45, seed: j * 3 + v }); }
  });
}

/** 867 W Buckingham behind the corner of Clark: grey brick with pale stripes, windows in frames of cream stone with a carved panel under each, small black balconies. */
const BUCK867: XZ[] = [[-196.2, -2503.9], [-179.9, -2477.1], [-174.7, -2480.4], [-155.8, -2493.6], [-155.9, -2506.5], [-157.6, -2508.1], [-190, -2507.4]];
function buckingham867(k: Kit) {
  const GR = 0x877f7c, ST = 0xd3c8b0, FR = 0x46544f, NW: XZ = [-0.5, -0.87];
  const bay = (S: Shape, z: number, ys: number[], bal: boolean, seed: number) => { for (const v of ys) {
    sheet(S, 0.03, v - 0.55, v + 2.35, z - 1.2, z + 1.2, ST, CUT); win(S, 0.04, bal ? v - 0.45 : v, z, 1.9, bal ? 2.6 : 2.15, { cols: 2, rows: 2, frame: FR, sill: false, lit: lot(v + seed) < 0.45 });
    if (!bal) S.box(0.07, v - 0.3, z, 0.08, 0.22, 1.5, 0xb9ad93, CUT, 'k'); else { S.box(0.55, v - 0.5, z, 1.1, 0.12, 2.6, BLK); iron(S, 1.05, z - 1.3, z + 1.3, v - 0.45, 1, BLK, 0.3); for (const e of [1.3, -1.3]) S.beam([0.05, v + 0.55, z + e], [1.05, v + 0.55, z + e], 0.05, BLK); }
  } };
  const topbuckingham867 = house(k, { ring: BUCK867, y: k.ground(-175, -2512), h: 14.7, wall: GR, side: 0x9b8d80, to: [NORTH, NW], coping: ST }, (S, l, i) => {
    const h = l / 2; sheet(S, 0, -1, 14.7, -h, h, GR, B); for (const v of [4.2, 7.55, 10.7, 14]) S.box(0.05, v, 0, 0.12, 0.26, l, ST, CUT, 'k'); if (l < 6) return;
    const n = Math.round(l / 4.1), w = l / n; for (let j = 0; j < n; j++) { const z = h - w * (j + 0.5); bay(S, z, [5.1, 8.25, 11.35], j % 3 === 1, j); if (j === 3) { win(S, 0.05, 0.05, z, 2, 2.7, { cols: 2, rows: 1, frame: FR, sill: false, lit: true }); S.box(0.7, 3.1, z, 1.4, 0.3, 3, 0x2b3f63); } else win(S, 0.04, 1, z, 2.2, 2.3, { cols: 2, rows: 2, frame: FR, trim: ST, lit: lot(j + i) < 0.5 }); }
  }); tops(topbuckingham867.p, topbuckingham867.T, [[-168, -2499, 3, 1.4, 2.4], [-174, -2499, 3, 1.4, 2.4], [-184, -2500, 4.4, 2.6, 4, 's']]);
}

/** 3046 N Halsted: a long hall of smooth pale grey behind its parking lot, higher in two places, a red line at the foot, dark glass and doors under a flat canopy. */
const HALL_BACK: XZ[] = [[-27.5, -1998], [-26, -1937.6], [12, -1938.5], [12.6, -1999]], HALL: XZ[] = [[12.6, -1999], [12, -1938.5], [25.1, -1938.9], [25.8, -1984.3], [24, -1984.3], [23.9, -1999.3]];
function hall3046(k: Kit) {
  const y = k.ground(34, -1968), PALE = 0xc9c6c2, DARK = 0x9a9896, RED = 0xa5382f, H = 6.4;
  const tophall3046 = house(k, { ring: HALL_BACK, y, h: 10.6, wall: PALE, side: 0xa89f92, to: [EAST], coping: 0x8f8d8a, roof: 0x55585a }, (S, l) => sheet(S, 0, -1, 10.6, -l / 2, l / 2, DARK, CUT));
  house(k, { ring: HALL, y, h: H, wall: PALE, side: 0xb8b3ab, code: CUT, to: [EAST, NORTH, SOUTH], coping: 0x8f8d8a }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, -1, H, -h, h, PALE, CUT); sheet(S, 0.03, -1, 0.55, -h, h, RED); if (l < 4) return; for (let z = h - 6; z > -h + 2; z -= 6) sheet(S, 0.02, 0.55, H, z - 0.03, z + 0.03, 0xa9a6a2);
    if (i !== 2) { if (l > 10) for (let z = h - 3; z > -h + 2; z -= 5) win(S, 0.03, 1.1, z, 2.6, 1.7, { cols: 2, rows: 1, frame: BLK, trim: DARK, lit: lot(z) < 0.5 }); return; }
    // The front to the lot, from the south (reader's left) to the north: pets, then the pharmacy.
    for (const [z, w, t] of [[h - 9, 14, 1.3], [-h + 17, 17, 1.6]]) { S.box(0.35, H / 2 + 0.55 + t / 2, z, 0.7, H - 1.1 + t, w, PALE, CUT, 'b'); S.box(0.35, H + t + 0.05, z, 0.8, 0.14, w + 0.1, 0x8f8d8a, CUT); S.box(0.37, 0.27, z, 0.72, 0.55, w, RED, 0, 'b'); }
    for (const [z, w, x] of [[h - 6, 5, 0.72], [h - 12.2, 5, 0.72], [h - 20.5, 6, 0.03], [-h + 21.5, 6, 0.72], [-h + 13.4, 7, 0.72], [-h + 4.4, 5.6, 0.03]]) { glaze(S, x, 0.15, 2.9, z - w / 2, z + w / 2, Math.round(w / 1.3), 1, { glass: 0x2e383e, bar: BLK, lit: 0.6, seed: z }); inside(p, 'shelves', x + 0.03, 0.2, 2.5, z - w / 2 + 0.2, z + w / 2 - 0.2, Math.round(z)); }
    S.box(0.9, 3.2, h - 9, 1.8, 0.22, 13, RED); S.box(0.9, 3.2, -h + 17, 1.8, 0.22, 15.6, RED);
    words(p, 'PET SUPPLIES', 0.73, 5.6, h - 9, 7.6, 1.1, '#b3302a', '#c9c6c2'); words(p, 'Pharmacy', 0.73, 6.1, -h + 17, 8.2, 1.5, '#b3302a', '#c9c6c2', { font: "'Brush Script MT', cursive" }); words(p, 'PHOTO  ·  LIQUOR', 0.73, 4.2, -h + 17, 7, 0.5, '#b3302a', '#c9c6c2');
  }); tops(tophall3046.p, tophall3046.T, [[-14, -1986, 5, 1.6, 3], [-8, -1978, 4, 1.4, 3], [-16, -1958, 4, 1.4, 3], [4, -1950, 5, 1.6, 3], [2, -1974, 3, 1.2, 3]]);
}

/** Belray Apartments, 1920s: cream glazed brick, a wide arch at both ends of the long front and in the middle of the short one, and over them small roofs of green tiles on brackets. */
const BELRAY: XZ[] = [[-769.6, -2192.6], [-769.4, -2155.2], [-755, -2155.6], [-756, -2193.1]];
function belray(k: Kit) {
  const y = k.ground(-752, -2175), CR = 0xd2c5a2, LT = 0xe6dcc0, GN = 0x4c7f66, FR = 0x35493f, H = 13.6, ys = [4.6, 7.55, 10.3];
  const topbelray = house(k, { ring: BELRAY, y, h: H, wall: CR, side: 0xa58f74, to: [EAST, NORTH], coping: LT }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, -1, H, -h, h, CR, B); S.box(0.08, 0.3, 0, 0.18, 1.1, l, LT, CUT, 'k'); S.box(0.1, 4.0, 0, 0.24, 0.36, l, LT, CUT, 'k'); S.box(0.06, 13.0, 0, 0.14, 0.2, l, LT, CUT, 'k');
    const gate = i === 3 ? [0] : [h - 4.2, -h + 4.2], n = Math.round(l / 2.9), w = l / n;
    for (const z of gate) { // an end bay stands forward and carries its little roof
      S.box(0.18, H / 2 + 2.3, z, 0.36, H - 4.4, 6, CR, B, 'kb'); sheet(S, 0.05, 0, 2.3, z - 1.5, z + 1.5, 0x27302c); arc(S, 0.08, 2.3, z, 1.55, 0.45, LT, CUT, 9); for (let j = 0; j < 8; j++) { const a = (Math.PI * j) / 8, b = (Math.PI * (j + 1)) / 8; S.quad([0.05, 2.3, z], [0.05, 2.3 + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5], [0.05, 2.3 + Math.sin(b) * 1.5, z + Math.cos(b) * 1.5], [0.05, 2.3, z], 0x3a4a50, M.WINDOW); } win(S, 0.07, 0.05, z, 1.9, 2.2, { cols: 2, rows: 1, frame: FR, sill: false, lit: true });
      for (const e of [1.65, -1.65]) S.box(0.16, 1.4, z + e, 0.34, 2.8, 0.3, LT, CUT, 'b'); arc(S, 0.38, ys[2] + 1.4, z, 1.9, 0.28, LT, CUT, 9);
      S.quad([1.15, H - 0.55, z + 3.5], [1.15, H - 0.55, z - 3.5], [0.05, H + 0.85, z - 3.1], [0.05, H + 0.85, z + 3.1], GN, M.TILE); for (const e of [1, -1]) S.quad([1.15, H - 0.55, z + e * 3.5], [0.05, H - 0.55, z + e * 3.5], [0.05, H + 0.85, z + e * 3.1], [0.05, H + 0.85, z + e * 3.1], GN, M.TILE); S.box(0.6, H - 0.62, z, 1.1, 0.14, 7, LT, CUT); for (const e of [2.6, 0.9, -0.9, -2.6]) S.box(0.55, H - 0.9, z + e, 0.75, 0.42, 0.2, LT, CUT);
      for (const v of ys) for (const e of [1.05, -1.05]) win(S, 0.38, v, z + e, 1.3, 1.75, { cols: 1, rows: 2, frame: FR, trim: LT, lit: lot(v + z + e) < 0.45 });
    }
    for (let j = 0; j < n; j++) { const z = h - w * (j + 0.5); if (gate.some((q) => Math.abs(q - z) < 4.1)) continue; for (const v of ys) win(S, 0.02, v, z, 1.4, 1.75, { cols: 1, rows: 2, frame: FR, trim: LT, head: 0.2, lit: lot(v * 2 + j) < 0.45 }); win(S, 0.02, 1.2, z, 1.6, 2, { cols: 2, rows: 1, frame: FR, trim: LT, lit: lot(j) < 0.5 }); for (const v of [7.05, 9.9]) S.box(0.04, v, z, 0.08, 0.24, 1.1, GN, M.TILE, 'k'); }
    if (i === 2) { const z = -h + 4.2; words(p, 'BELRAY', 0.14, 4.0, z, 3, 0.34, '#4a5a4e', '#e6dcc0'); S.box(0.9, 0.06, z, 1.7, 0.14, 3, 0xb5afa2, CUT); }
  }); tops(topbelray.p, topbelray.T, [[-762, -2182, 1.6, 1, 1.6], [-762, -2166, 3, 2.5, 4, 's'], [-761, -2174, 1.6, 1, 1.6]]);
}

/** The Point at Clark, 1995, where Halsted, Clark and Barry meet: a round tower of green glass under a crown of red steel at the tip. Behind it cream walls with tall strips of green glass and a white band with the names of the shops;
 *  farther up both streets nothing but panels, a dark pipe, and a row of square holes for the cars on the top floor. */
const POINT: XZ[] = [[-14, -2164.2], [45.2, -2068.8], [52.6, -2068.8], [51.4, -2166.2]];
function pointAtClark(k: Kit) {
  const y = k.ground(56, -2090), CR = 0xd9cfb6, OC = 0xc9b184, TAUPE = 0xb5a691, TAN = 0xc0ae8c, GREEN = 0x4c867e, BAR = 0x3f6c63, PIPE = 0x4a3f39, H = 19.6;
  const { p } = house(k, { ring: POINT, y, h: H, wall: CR, side: CR, code: CUT, to: [WEST, SOUTH, EAST, NORTH, [-0.85, 0.52]], coping: CR, roof: 0xa9a49a }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, -1, H, -h, h, CR, CUT); if (i === 1) return; const street = i !== 3, at = (s: number) => (i === 0 ? -h + s : h - s), from = street ? 45 : 1; // s: metres from the tip
    S.box(0.08, 15.9, 0, 0.18, 0.34, l, TAUPE, CUT, 'k'); for (let s = 3.4; s < l - 1.5; s += 2.7) { const z = at(s); sheet(S, 0.02, 16.55, 18.25, z - 0.85, z + 0.85, 0xe6dec9, CUT); sheet(S, 0.04, 16.75, 18.05, z - 0.65, z + 0.65, 0x1f1d1c); }
    for (let s = from + 3; s < l - 2.5; s += 6.2) { const z = at(s); sheet(S, 0.03, 1.2, 5.3, z - 2.1, z + 2.1, TAN, CUT); S.box(0.05, 3.4, z - 3.1, 0.06, 6.6, 0.06, TAUPE, 0, 'ktb'); } for (let s = from + 2; s < l - 1.5; s += 3.1) sheet(S, 0.03, 7.9, 15.1, at(s) - 1.15, at(s) + 1.15, TAUPE, CUT);
    { const z = at((from + l) / 2); S.box(0.16, 6.95, z, 0.32, 0.32, l - from, PIPE, 0, 'k'); for (let s = from + 6; s < l; s += 9.3) S.box(0.24, 6.9, at(s), 0.44, 0.8, 0.6, PIPE, 0, 'k'); } if (!street) return;
    // The shops: glass between broad piers, the band with a hump for each name, the strips above it with a lozenge in each.
    sheet(S, 0.03, 8.1, 15.7, Math.min(at(2), at(44)), Math.max(at(2), at(44)), OC, CUT);
    for (let j = 0; j < 11; j++) { const z = at(4.4 + j * 3.7); sheet(S, 0.05, 8.5, 15.4, z - 1.25, z + 1.25, 0xe3d8bd, CUT); glaze(S, 0.07, 8.7, 15.2, z - 1.05, z + 1.05, 3, 5, { glass: GREEN, bar: BAR, lit: 0.25, seed: j + i, wide: 0.07 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.quad([0.14, 12 + a * 1.35, z + b * 0.04], [0.14, 12 + a * 1.25, z - b * 0.02], [0.14, 11.95, z + b * 0.72], [0.14, 12.05, z + b * 0.78], BAR); }
    for (let j = 0; j < 7; j++) { const z = at(6.2 + j * 5.7); glaze(S, 0.06, 0.45, 4.4, z - 2.2, z + 2.2, 4, 3, { glass: 0x2e3b40, bar: 0x5b4a40, lit: 0.6, seed: j }); if (j !== 3) inside(p, j < 3 ? 'clothes' : 'shelves', 0.1, 0.5, 3, z - 2.1, z + 2.1, j + i); else { S.box(0.3, 2.9, z, 0.6, 0.2, 4.6, PIPE); } S.box(0.12, 2.2, at(3.35 + j * 5.7), 0.24, 4.9, 1.1, TAUPE, CUT, 'kb'); } S.box(0.14, 0.05, at(23), 0.28, 0.9, 41, TAUPE, CUT, 'k');
    S.box(0.45, 5.0, at(23), 0.9, 0.3, 42, PIPE); for (const [c, w, t] of [[13.4, 20.6, 'MICHAELS'], [34, 20.6, 'DSW SHOE WAREHOUSE']] as [number, number, string][]) { const z = at(c), n = 10; for (let j = 0; j < n; j++) { const e = (q: number) => 7.5 + Math.sin((Math.PI * q) / n) * 1.1, a = z - w / 2 + (w * j) / n, b = a + w / n; S.quad([0.8, 5.1, b], [0.8, 5.1, a], [0.8, e(j), a], [0.8, e(j + 1), b], 0xf0ebdc, CUT); S.quad([0, e(j), a], [0, e(j + 1), b], [0.86, e(j + 1), b], [0.86, e(j), a], PIPE); S.quad([0.82, e(j) - 0.16, a], [0.82, e(j + 1) - 0.16, b], [0.82, e(j + 1), b], [0.82, e(j), a], PIPE); } words(p, t, 0.84, 6.6, z, t.length > 9 ? 13 : 8.4, 1.15, t === 'MICHAELS' ? '#b5312c' : '#3a3330', '#f0ebdc', { weight: 700 }); }
  });
  tops(p, H - 0.9, [[36, -2100, 8, 3, 6, 's'], [30, -2150, 12, 3.4, 8, 's'], [10, -2156, 5, 1.8, 4], [40, -2126, 5, 1.8, 4], [44, -2140, 5, 1.8, 4]]);
  // The tower: glass in rings, thin bars, a foot of stone; the crown stands on twelve struts.
  const D = p.draw, [cx, , cz] = p.local(49.3, 0, -2068.1), r = 4.2, n = 20, P = (j: number, q: number, v: number) => { const a = (j / n) * Math.PI * 2; return [cx + Math.cos(a) * q, v, cz + Math.sin(a) * q]; }; p.frame();
  D.cyl(cx, cz, -1, 1, r + 0.25, r + 0.25, n, TAN, CUT); for (let f = 0; f < 9; f++) for (let j = 0; j < n; j++) { const a = 1 + f * 2.1; D.quad(P(j + 1, r, a), P(j, r, a), P(j, r, a + 2.1), P(j + 1, r, a + 2.1), j % 3 ? GREEN : 0x6ba39a, lot(f * 23 + j) < 0.22 ? M.WINDOW : G); }
  for (let j = 0; j < n; j++) { const [x, , z] = P(j, r + 0.03, 0); D.box(x, 10.4, z, 0.1, 18.9, 0.1, 0xa9cfc6, 0, 'tb'); } for (let f = 1; f <= 9; f++) for (let j = 0; j < n; j++) { const v = 1 + f * 2.1 - (f === 9 ? 0.2 : 0.06), t = f === 9 ? 0.4 : 0.12; D.quad(P(j + 1, r + 0.08, v), P(j, r + 0.08, v), P(j, r + 0.08, v + t), P(j + 1, r + 0.08, v + t), f === 9 ? CR : 0xa9cfc6); }
  const RED = 0xc05a3e; for (let j = 0; j < n; j++) { D.quad(P(j + 1, r, 20.05), P(j, r, 20.05), [cx, 20.3, cz], [cx, 20.3, cz], 0xa9a49a, CUT); for (const [q0, v0, q1, v1] of [[r + 1.1, 20.7, r + 1.1, 21.15], [r + 1.1, 21.15, r - 0.5, 21.15], [r - 0.5, 20.7, r + 1.1, 20.7]]) D.quad(P(j + 1, q0, v0), P(j, q0, v0), P(j, q1, v1), P(j + 1, q1, v1), RED); if (j % 2) D.beam(P(j, r - 0.1, 19.4), P(j, r + 0.9, 20.75), 0.14, RED); }
  p.post(cx, cz, r + 0.3, -1, 20);
}

/** The billboard over the low house at 3047 N Clark: two pictures back to back on three posts. */
function billboard(k: Kit) {
  const p = k.at(88.5, -1941, 0, k.ground(88.5, -1946)), D = p.draw, ST = 0x4b4f52; for (const x of [-4.6, 0, 4.6]) { D.box(x, 8.4, 0, 0.34, 7.8, 0.34, ST, 0, 'b'); for (const s of [1, -1]) D.beam([x, 9.4, 0], [x, 9.9, s * 1.1], 0.12, ST); } D.box(0, 9.7, 0, 13, 0.16, 2.4, ST);
  for (const s of [1, -1]) { D.box(0, 12.1, s * 0.62, 13, 4.5, 0.24, 0x2f3234); const [t, fg, bg] = s > 0 ? ['SOUP WEATHER', '#f4ead2', '#a8382c'] : ['TAKE THE TRAIN', '#1f3d5c', '#e9d9a8']; p.board(12.6, 4.1, label(t, fg, bg, { weight: 800, pad: 0.12 }), 0, 12.1, s * 0.76, { a: (-s * Math.PI) / 2, px: 28 }); for (const x of [-4, 0, 4]) D.beam([x, 14.3, s * 0.7], [x, 14.6, s * 1.9], 0.06, ST); }
}

/** 2940 to 2944 N Halsted: orange tan brick between four towers of dark grey stone with a loggia on every floor, the top one in brick; round arches of stone at the foot of the towers. */
const TOWERS: XZ[] = [[34.7, -1778.1], [35.5, -1742.5], [61.9, -1743], [61.4, -1778.4]];
function halsted2940(k: Kit) {
  const OR = 0xb67850, DK = 0x57524e, ST = 0xcfc5b0, H = 15.1, ys = [1, 4.6, 7.9, 11.2];
  const tophalsted2940 = house(k, { ring: TOWERS, y: k.ground(66, -1760), h: H, wall: OR, side: 0xa38a74, to: [EAST, SOUTH], coping: ST }, (S, l, i) => {
    const h = l / 2; if (i !== 2) { sheet(S, 0, -1, H, -h, h, OR, B); for (let z = h - 3.4; z > -h + 2; z -= 5) panes(S, z, 1.7, ys.map((v) => v + 0.5), 1.8, 2, ST); return; }
    const at = [0, 1, 2, 3].map((j) => h - 1.9 - j * ((l - 3.8) / 3)); pierced(S, l, -1, H, OR, B, at.flatMap((z) => dug(S, z, 2.6, ys.slice(1), 2.5, 1.7, 0x6b4a38, 2)));
    for (const z of at) { // a tower: two piers and a beam at every floor before the loggias, an arch at the foot
      for (const e of [1, -1]) S.box(0.35, 5.6, z + e * 1.6, 0.7, 11.2, 0.6, DK, M.STONE, 'b'); for (const v of [3.9, 7.35, 10.7]) S.box(0.35, v, z, 0.7, 0.7, 2.7, DK, M.STONE); for (const v of [4.35, 7.75, 11.1]) S.box(0.38, v, z, 0.76, 0.18, 3.9, ST, CUT); for (const v of ys.slice(1)) iron(S, 0.6, z - 1.3, z + 1.3, v, 1, BLK, 0.28);
      sheet(S, 0.05, 0, 3.6, z - 1.3, z + 1.3, 0x2a2724); arc(S, 0.72, 2.1, z, 1.3, 0.35, ST, CUT, 8); win(S, 0.07, 0.1, z, 1.7, 2.6, { cols: 2, rows: 2, frame: BLK, sill: false, lit: true }); }
    for (let j = 0; j < 3; j++) { const c = (at[j] + at[j + 1]) / 2, w = at[j] - at[j + 1] - 3.8; for (const e of [-w / 3.2, 0, w / 3.2]) panes(S, c + e, e ? 1.8 : 1.2, ys.slice(1).map((v) => v + 0.3), 1.75, e ? 2 : 1, ST); S.box(0.1, 1.2, c, 0.2, 2.6, w, DK, M.STONE, 'k'); for (const e of [-w / 4, w / 4]) win(S, 0.21, 0.9, c + e, 2, 1.5, { cols: 2, rows: 1, frame: BLK, trim: ST, lit: lot(j + e) < 0.5 }); for (const v of [2.7, 7.4, 10.8]) S.box(0.06, v, c, 0.13, 0.22, w, ST, CUT, 'k'); }
  }); tops(tophalsted2940.p, tophalsted2940.T, [[48, -1752, 4, 2.6, 5, 's'], [48, -1769, 4, 2.6, 5, 's'], [55, -1760, 2, 1.1, 5], [41, -1760, 2, 1.1, 5]]);
}

/** 2859 N Halsted, 2006: orange brown brick piers from the shops to the roof, three stacks of loggias between them, a foot of pale stone, blue cloths over the windows. */
const PIERS59: XZ[] = [[88.8, -1617.1], [89.4, -1597.3], [124.2, -1598.3], [123.7, -1618.1]];
function halsted2859(k: Kit) {
  const OR = 0xa56a48, ST = 0xcdc3ae, H = 15.7, ys = [4.9, 8.25, 11.6];
  const tophalsted2859 = house(k, { ring: PIERS59, y: k.ground(84, -1607), h: H, wall: OR, side: 0x9c8570, to: [WEST], coping: ST }, (S, l, _i, p) => {
    const h = l / 2, at = [4, 0, -4]; pierced(S, l, -1, H, OR, B, at.flatMap((z) => dug(S, z, 3, ys, 2.7, 1.7, 0x5d4536, 3))); for (const z of [6, 2, -2, -6]) S.box(0.2, 9.9, z, 0.4, 10.6, 0.75, OR, B, 'kb');
    for (const z of at) for (const v of ys) { iron(S, 0.06, z - 1.5, z + 1.5, v, 1, BLK, 0.28); S.box(0.08, v - 0.16, z, 0.18, 0.24, 3, ST, CUT, 'k'); } for (const z of [h - 1.75, -h + 1.75]) panes(S, z, 1.9, ys.map((v) => v + 0.6), 1.8, 2, ST);
    S.box(0.1, 1.9, 0, 0.2, 5.8, l, ST, CUT, 'k'); S.box(0.13, 4.65, 0, 0.27, 0.22, l, 0xb9ad96, CUT, 'k'); for (let j = 0; j < 6; j++) { const z = h - (l * (j + 0.5)) / 6; if (j === 3) { win(S, 0.21, 0.05, z, 1.8, 2.9, { cols: 2, rows: 1, frame: BLK, sill: false, lit: true }); continue; } win(S, 0.21, 0.55, z, 2.4, 2.7, { cols: 2, rows: 1, frame: BLK, trim: ST, lit: lot(j) < 0.7 }); inside(p, 'blinds', 0.25, 0.6, 3.1, z - 1.1, z + 1.1, j); S.quad([1.15, 2.95, z + 1.4], [1.15, 2.95, z - 1.4], [0.22, 3.95, z - 1.4], [0.22, 3.95, z + 1.4], 0x2b4f94, M.FABRIC, true); S.quad([1.15, 2.7, z + 1.4], [1.15, 2.7, z - 1.4], [1.15, 2.95, z - 1.4], [1.15, 2.95, z + 1.4], 0x2b4f94, M.FABRIC, true); }
  }); tops(tophalsted2859.p, tophalsted2859.T, [[104, -1607, 8, 2.6, 4, 's'], [114, -1607, 4, 1.2, 6]]);
}

/** 3245 N Halsted: a low clinic of brown brick, its door in a box of black metal and glass with a big rainbow of paper in the window. */
function clinic3245(k: Kit) {
  const p = k.wall(67.1, -2369.8, 67.3, -2360.8, k.ground(63, -2365)), S = p.draw, l = 9, r = l / 2; S.box(0.28, 2.05, 0, 0.56, 4.1, l, BLK, 0, 'b'); S.box(0.3, 4.1, 0, 0.76, 0.3, l + 0.2, 0x1b1c1e); p.block([[0, r], [0, -r], [0.56, -r], [0.56, r]], -0.5, 4.2); // no deeper: the pylon of Halsted stands before it, and people have to get past
  glaze(S, 0.58, 0.25, 3.5, -r + 0.3, r - 0.3, 6, 2, { glass: 0x2e3a40, bar: BLK, lit: 0.5, seed: 5 }); win(S, 0.63, 0.05, r - 2.2, 1.9, 2.5, { cols: 2, rows: 1, frame: 0x111214, sill: false, lit: true });
  [0xc9342e, 0xe08a2c, 0xe9cf3d, 0x3f9a55, 0x2f66b0, 0x6d4a9c].forEach((c, j) => arc(S, 0.66, 0.45, -1.6, 2.35 - j * 0.24, 0.24, c, 0, 12));
}

export function large(g: Game) {
  for (const [r, at] of [[PODIUM, [50.8, -3568.3]], [VIRIDIAN, [52.5, -3677.6]], [HAL_S, [107.4, -1514.1]], [BUCK867, [-173.2, -2494.8]], [BELRAY, [-766.1, -2174.5]], [TOWERS, [48.4, -1760.5]], [PIERS59, [106.5, -1607.7]], [POINT, [44.9, -2082]]] as [XZ[], XZ][]) vacate(g, r, at, 3); // the mean of the corners of each, which is what `clearing` asks for
  vacate(g, HALL_BACK, [4, -1967.5], 13); clear(g, 48, -2060, 8, { furniture: false, cars: false }); // no trees stand before the tower
  group(g, 'lve-eagle', 55, -3576, 'chunk', eagle); group(g, 'lve-viridian', 50, -3682, 'chunk', viridian); group(g, 'lve-halsted2831', 105, -1513, 'chunk', halsted2831);
  group(g, 'lve-buck867', -182, -2490, 'chunk', buckingham867); group(g, 'lve-hall3046', 0, -1967, 'chunk', hall3046); group(g, 'lve-point', 34, -2110, 'chunk', pointAtClark); group(g, 'lve-billboard', 88.5, -1941, 'chunk', billboard); group(g, 'lve-halsted2940', 48, -1760, 'chunk', halsted2940); group(g, 'lve-halsted2859', 106, -1608, 'chunk', halsted2859); group(g, 'lve-clinic3245', 68, -2365, 'chunk', clinic3245);
  group(g, 'lve-belray', -762, -2175, 'chunk', belray);
}
