import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { fill } from '../exteriors/arches';
import { glaze, win } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { doors, house, iron, pierced, type Hole } from '../exteriors/townhouses';
import { arc, lot, mass, sheet } from './northcenter-parts';
import { inside } from './northcenter-shops';

/** Buildings of the last years between Southport and Broadway, drawn whole after photos. */
const G = M.GLASS;
/** Panes side by side in a pale frame, with a panel under them that reaches down to the window below: strips of glass from floor to floor. */
function strips(S: Shape, z: number, w: number, n: number, ys: number[], h: number, foot: number, frame: number, panel: number, seed: number, x = 0.05) {
  sheet(S, x, foot, ys[ys.length - 1] + h, z - w / 2, z + w / 2, panel);
  ys.forEach((y, f) => { sheet(S, x + 0.02, y, y + h, z - w / 2, z + w / 2, frame); for (let i = 0; i < n; i++) { const a = z - w / 2 + (w * i) / n + 0.07, b = z - w / 2 + (w * (i + 1)) / n - 0.07; sheet(S, x + 0.04, y + 0.08, y + h - 0.08, a, b, 0x46545d, lot(seed + f * 3.1 + i) < 0.4 ? M.WINDOW : G); } });
}

/** Lakeview Landing, 835 West Addison, 2025, homes for people who use wheelchairs: charcoal brick, two floors of grey metal over it, a stair of glass and a low green block on Reta Avenue, a pale green box at the west end. */
export const LANDING: XZ[] = [[-104.49, -3019.37], [-103.76, -2990.79], [-71.38, -2991.61], [-72.11, -3020.19]];
export function landing(k: Kit) {
  const Y = 4.83, H = 20.2, CH = 0x686b70, DK = 0x595d63, PALE = 0xb9bcbd, SAGE = 0x9fb0a2, GREEN = 0x5c7a68, WH = 0xdfe2e2, ys = [4.9, 7.95, 11.0], up = [14.2, 17.2];
  const { p } = mass(k, LANDING, Y, H, CH, (S, l, i) => {
    const h = l / 2; sheet(S, 0.02, 13.4, H, -h, h, DK, M.METAL); S.box(0.06, 13.3, 0, 0.12, 0.2, l, PALE, 0, 'k'); S.box(0.05, 4.2, 0, 0.14, 0.18, l, PALE, 0, 'k');
    const at = i === 3 ? [[h - 1.7, 0.8, 1], [h - 7, 2.9, 3], [h - 10.9, 0.95, 1], [h - 12.6, 0.95, 1], [h - 16.4, 2.9, 3], [h - 20.4, 2.9, 3], [h - 23.6, 0.95, 1], [h - 25.3, 0.95, 1], [h - 29.2, 2.9, 3]] : i === 2 ? [[h - 2.4, 2.4, 2], [h - 7, 1, 1], [-h + 1.6, 1, 1]] : [[h - 3, 2.6, 3], [h - 7.5, 1, 1], [h - 9.2, 1, 1], [h - 13, 2.6, 3], [h - 18, 2.6, 3], [h - 22.4, 1, 1], [h - 25.4, 2.4, 2]].filter(([z]) => z > -h + 1.5);
    at.forEach(([z, w, n], j) => { const west = i === 3 && j > 6; strips(S, z, w, n, ys, 1.9, 4.5, WH, 0x8b8f93, i * 20 + j); if (!west) strips(S, z, w, n, up, 1.9, 13.6, WH, i === 2 || j < 1 ? PALE : 0x6c7075, i * 20 + j + 9); });
    if (i === 3) { // Addison Street: dark panes and doors between brick piers, a green roof over the entrance at the corner of Reta.
      for (const [z, w] of [[h - 8, 4.4], [h - 15.4, 3], [h - 20.4, 4], [h - 25.6, 4], [h - 29.6, 3.4]]) { sheet(S, 0.04, 0.34, 3.56, z - w / 2 - 0.16, z + w / 2 + 0.16, 0x25282b); S.box(0.1, 0.36, z, 0.2, 0.16, w + 0.5, PALE, CUT, 'k'); glaze(S, 0.05, 0.5, 3.4, z - w / 2, z + w / 2, Math.round(w / 1.3), 2, { glass: 0x33424c, bar: 0x2a2d30, lit: 0.5, seed: z }); } for (const z of [h - 3.4, h - 12]) { sheet(S, 0.06, 0, 2.5, z - 0.65, z + 0.65, 0x2a2d30); sheet(S, 0.08, 0.2, 2.35, z - 0.5, z + 0.5, 0x4a5b66, M.WINDOW); }
      S.box(0.9, 4.15, h - 6.6, 2.2, 0.55, 15.6, GREEN, 0); S.box(0.45, 17.1, -h + 4.5, 0.9, 6.9, 9, SAGE, 0, 'k'); for (const [z, w] of [[-h + 7.4, 0.9], [-h + 3.2, 3.1]]) for (const y of [14.5, 17.6]) { sheet(S, 0.92, y, y + 2, z - w / 2, z + w / 2, 0x4d5b52); sheet(S, 0.94, y + 0.12, y + 1.88, z - w / 2 + 0.14, z + w / 2 - 0.14, 0x3b4a54, lot(y + z) < 0.5 ? M.WINDOW : G); }
      S.box(0.35, H + 0.05, 4.2, 1.3, 0.22, l - 8, 0x3c4a45);
    }
    if (i === 2) S.box(0.3, H + 0.05, 0, 1.1, 0.22, l, 0x3c4a45);
  }, { roof: 0xb9b6ae });
  // Reta Avenue: the glass stair, and south of it one storey of green glazed brick.
  const [u, , v] = p.local(-71.6, 0, -3009.4); p.box(u + 0.9, 11.6, v, 2.6, 17.6, 4.6, 0x7f8f95, 0, 'b'); p.frame(u + 2.2, 0, v, 0); glaze(p.draw, 0.03, 3.2, 20.2, -2.2, 2.2, 3, 10, { glass: 0x7e9aa6, bar: 0xb9c0c2, lit: 0.5, seed: 4, wide: 0.12 }); p.frame();
  for (const s of [1, -1]) { p.frame(u + 0.9, 0, v + s * 2.3, s > 0 ? -Math.PI / 2 : Math.PI / 2); glaze(p.draw, 0.03, 3.2, 20.2, -1.25, 1.25, 1, 10, { glass: 0x7e9aa6, bar: 0xb9c0c2, lit: 0.5, seed: s, wide: 0.12 }); } p.frame();
  const [a, , b] = p.local(-70.6, 0, -2997.6); p.box(a, 2.3, b, 2.4, 5.4, 9.6, GREEN, M.BRICK, 'b'); for (const z of [-2.6, 0.4, 3]) { p.frame(a + 1.2, 0, b + z, 0); sheet(p.draw, 0.03, 0.9, 3.9, -0.4, 0.4, 0x2c3a40, G); } p.frame(); p.draw.box(a, 5.1, b, 2.6, 0.2, 9.8, 0x4a6355, 0);
}

const EAST: XZ = [1, 0], WEST: XZ = [-1, 0], SOUTH: XZ = [0, 1], NORTH: XZ = [0, -1], B = M.BRICK, CUT = M.CONCRETE, BLK = 0x222427;
/** Loggias with a rail of glass or bars, dug into a front. */
const dug = (S: Shape, z: number, w: number, ys: number[], h: number, d: number, inner: number, n: number): Hole[] => ys.map((y, i) => ({ z: [z - w / 2, z + w / 2], y: [y, y + h], d, inner, back: doors(S, z, w - 0.5, y, h - 0.35, n, BLK, lot(z + i * 2.3) < 0.6) }));
const rail = (S: Shape, z: number, w: number, y: number, color: number, code: number = G) => { sheet(S, 0.05, y - 0.02, y + 1.02, z - w / 2, z + w / 2, color, code); S.box(0.05, y + 1.04, z, 0.06, 0.05, w, BLK, 0, 'k'); };
const panes = (S: Shape, z: number, w: number, ys: number[], h: number, n: number, seed: number, trim = 0x8d8a84, x = 0.01) => { for (const y of ys) win(S, x, y, z, w, h, { cols: n, rows: 1, frame: BLK, trim, lit: lot(seed + y + z) < 0.45 }); };

/** 3217 North Clark, 2023, on a parking lot: black brick round a field of pale brick, a slot of glass for the stairs, black shops with a red line. */
export const CLARK3217: XZ[] = [[-78.96, -2273.49], [-67.24, -2253.74], [-37.02, -2271.94], [-34.61, -2268.5], [-23.1, -2275.59], [-37.16, -2298.71]];
export function clark3217(k: Kit) {
  const DK = 0x4a4b4f, PALE = 0xb4b1aa, SIDE = 0x8c9292, ys = [5.1, 8.15, 11.2, 14.25]; house(k, { ring: CLARK3217, y: 8.3, h: 17.7, wall: DK, side: SIDE, to: [[-0.857, 0.516], [0.857, -0.516]], coping: 0x2c2d30 }, (S, l, i, p) => {
    if (l < 9) { sheet(S, 0, -1, 17.7, -l / 2, l / 2, SIDE, B); return; }
    if (i === 4) { // the back, on Dayton: garage doors under four floors of windows with small balconies; guessed
      const h = l / 2, n = 6, w = l / n; sheet(S, 0, -1, 17.7, -h, h, SIDE, B); S.box(0.06, 4.35, 0, 0.12, 0.2, l, DK, 0, 'k'); for (let j = 0; j < n; j++) { const z = h - w * (j + 0.5), deck = j % 3 === 1; for (const y of ys) { win(S, 0.02, deck ? y - 0.45 : y, z, deck ? 2.6 : 1.9, deck ? 2.4 : 1.7, { cols: deck ? 3 : 2, rows: 1, frame: BLK, trim: 0x8d8a84, lit: lot(j * 3 + y) < 0.4 }); if (deck) { S.box(0.55, y - 0.55, z, 1.1, 0.16, 3.2, 0x3a3c3f); iron(S, 1.08, z - 1.6, z + 1.6, y - 0.47, 1.02, BLK, 0.3); } }
        if (j % 2) sheet(S, 0.02, 0, 2.6, z - 1.5, z + 1.5, 0x6f7276, M.CORRUGATED); else win(S, 0.02, j === 2 ? 0.05 : 1.1, z, j === 2 ? 1.2 : 2.2, j === 2 ? 2.5 : 1.3, { cols: j === 2 ? 1 : 2, rows: 1, frame: BLK, sill: false, lit: j === 2 }); } return; }
    const h = l / 2; sheet(S, 0, -1, 17.7, -h, h, DK, B); sheet(S, 0.03, 4.5, 13.7, -h + 0.7, -h + 13.2, PALE, B); glaze(S, 0.05, 3.2, 17.3, h - 2.1, h - 0.3, 2, 9, { glass: 0x4d6470, bar: 0x2a2d30, lit: 0.5, seed: 6 });
    const c = [h - 4.3, h - 8.1, -h + 11.2, -h + 7, -h + 2.8]; c.forEach((z, j) => { panes(S, z, 3, ys, 1.95, 3, j * 5, 0x8d8a84, 0.05); if (j < 2) sheet(S, 0.02, 4.5, 16.4, z + 1.55, z + 2.1, 0x7d8a80, M.CORRUGATED); });
    sheet(S, 0.05, -1, 4.2, -h, h - 2.4, 0x2b2c2f); S.box(0.14, 4.3, -1.2, 0.3, 0.12, l - 2.4, 0xb8252b, 0, 'k'); S.box(0.14, 1.6, h - 2.4, 0.3, 5.4, 0.12, 0xb8252b, 0, 'k'); for (const [z, w] of [[h - 6, 5], [-0.6, 5], [-h + 4.4, 6]]) win(S, 0.07, 0.35, z, w, 2.9, { cols: Math.round(w / 1.3), rows: 1, frame: BLK, sill: false, lit: true }); ([[h - 6, 5, 'art'], [-0.6, 5, 'shelves'], [-h + 4.4, 6, 'cafe']] as const).forEach(([z, w, what], j) => inside(p, what, 0.1, 0.36, 3.24, z - w / 2, z + w / 2, j)); win(S, 0.05, 0.05, h - 1.3, 1.3, 2.6, { cols: 1, rows: 1, frame: BLK, sill: false, lit: true }); S.box(0.5, 3, h - 1.3, 1, 0.5, 1.9, 0xb8252b, 0); p.frame();
  });
}
/** 3226 North Clark: the cinema of 1913, a wall of white terra cotta with one great arch, and close behind it eight floors of dark flats, 2020. */
export const CLARK3226: XZ[] = [[-154.42, -2271.64], [-148.25, -2261.24], [-108.33, -2283.14], [-115.97, -2296.04]];
export function clark3226(k: Kit) {
  const WH = 0xdfd8c6, SH = 0xbdb39c, low: XZ[] = [[-122.2, -2292.3], [-114.6, -2279.5], [-108.33, -2283.14], [-115.97, -2296.04]], back: XZ[] = [[-154.42, -2271.64], [-148.25, -2261.24], [-117.2, -2278.6], [-124.7, -2290.8]], ys = [4.9, 7.9, 10.9, 13.9, 16.9, 19.9];
  house(k, { ring: low, y: 8.35, h: 7.6, wall: WH, side: 0x9a8a76, to: [0.86, -0.51], coping: WH }, (S, l) => {
    const h = l / 2; sheet(S, 0, -1, 7.6, -h, h, WH, M.TILE); arc(S, 0.12, 2.9, 0, 3.35, 0.55, 0xeee8d8, CUT, 12); fill(S, 0.06, 0.4, 0, 3.35, 2.5, 0x2a2f34, M.WINDOW, 12); for (const y of [0.35, 2.9]) S.box(0.1, y, 0, 0.1, 0.14, 6.7, BLK); for (let i = -2; i <= 2; i++) S.box(0.1, 2.3, i * 1.34, 0.08, 4.2, 0.08, BLK, 0, 'k'); for (const s of [1, -1]) S.box(0.1, 1.3, s * 3.62, 0.24, 3.4, 0.55, 0xeee8d8, CUT, 'k');
    for (const z of [h - 1.9, -h + 1.9]) { win(S, 0.03, 0.05, z, 2.2, 2.9, { cols: 2, rows: 2, frame: BLK, sill: false, lit: true, trim: SH, head: 0.3 }); S.box(0.1, 4.3, z, 0.2, 0.7, 1.6, SH, CUT, 'k'); } S.box(0.25, 6.6, 0, 0.5, 0.42, l + 0.2, 0xeee8d8, CUT, 'k'); S.box(0.12, 6.2, 0, 0.24, 0.3, l, SH, CUT, 'k'); for (let i = 0; i < 24; i++) S.box(0.16, 6.05, -h + 0.4 + ((l - 0.8) * i) / 23, 0.26, 0.24, 0.24, WH, 0, 'kt'); S.ball(0.25, 6.6, 0, 0.35, 0.75, 0.7, 7, 0xeee8d8, CUT);
  });
  house(k, { ring: back, y: 8.35, h: 24, wall: 0x4b4e54, side: 0x5a5d62, to: [[0.86, -0.51], [0.52, 0.86], [-0.52, -0.86]], coping: 0x2f3236 }, (S, l, i) => {
    const h = l / 2, front = i === 2, W = 0x4b4e54; sheet(S, 0, -1, front ? 4.8 : 24, -h, h, W, M.METAL); if (front) { const z = [h - 2.1, -h + 2.1]; pierced(S, l, 4.8, 24, W, M.METAL, z.flatMap((q) => dug(S, q, 3, ys, 2.5, 1.5, 0x3d4045, 2))); for (const q of z) for (const y of ys) rail(S, q, 3, y, 0x6d8793); for (const q of [1.5, -1.5]) panes(S, q, 2.2, ys.map((y) => y + 0.4), 1.9, 2, 3, W); } else { const n = Math.round(l / 5); for (let j = 0; j < n; j++) panes(S, -h + (l * (j + 0.5)) / n, 2.4, ys.map((y) => y + 0.4), 1.8, 2, j * 3, W); }
  });
}
/** 2941 North Clark, 2019: a frame of black brick, balconies as deep as rooms in it, four saw teeth of metal on the roof. */
export const CLARK2941: XZ[] = [[214.2, -1788.34], [229.93, -1762.58], [261.38, -1763.33], [245.46, -1789.06]];
export function clark2941(k: Kit) {
  const W = 0x45413f, ys = [4.4, 7.6]; const { p } = house(k, { ring: CLARK2941, y: 7.1, h: 11.2, wall: W, side: 0x7d6e62, to: [-0.853, 0.521], coping: 0x2c2b2b }, (S, l, _i, p) => {
    const h = l / 2, w = (l - 1.6) / 4 - 0.9, zs = [0, 1, 2, 3].map((j) => h - 0.8 - (l - 1.6) * ((j + 0.5) / 4)); pierced(S, l, 3.9, 11.2, W, B, zs.flatMap((z) => dug(S, z, w, ys, 2.75, 1.8, 0x3a3735, 4))); sheet(S, 0, -1, 3.9, -h, h, W, B); for (const z of zs) { for (const y of ys) rail(S, z, w, y, 0x5b4a45); win(S, 0.02, 0.1, z, w, 3, { cols: 4, rows: 1, frame: BLK, sill: false, lit: true }); inside(p, (['shelves', 'art', 'clothes', 'shelves'] as const)[zs.indexOf(z)], 0.052, 0.12, 3.08, z - w / 2, z + w / 2, Math.round(Math.abs(z)) % 2); } rail(S, 0, l - 0.4, 11.15, 0x7f9aa6);
  });
  const l = 30.18, D = p.draw; const q = k.wall(214.2, -1788.34, 229.93, -1762.58, 7.1); for (let j = 0; j < 4; j++) { const z = l / 2 - (l * (j + 0.5)) / 4, a = l / 8 - 0.15, x0 = -2.6, x1 = -13, M2 = 0x5d6369; for (const [x, s] of [[x0, 1], [x1, -1]]) D.quad([x, 10.4, z + s * a], [x, 10.4, z - s * a], [x, s > 0 ? 13.1 : 15.4, z - s * a], [x, s > 0 ? 15.4 : 13.1, z + s * a], M2, M.CORRUGATED); D.quad([x0, 15.4, z + a], [x0, 13.1, z - a], [x1, 13.1, z - a], [x1, 15.4, z + a], 0x6a7075, M.CORRUGATED); D.quad([x1, 10.4, z + a], [x0, 10.4, z + a], [x0, 15.4, z + a], [x1, 15.4, z + a], M2, M.CORRUGATED); D.quad([x0, 10.4, z - a], [x1, 10.4, z - a], [x1, 13.1, z - a], [x0, 13.1, z - a], M2, M.CORRUGATED); win(D, x0 + 0.02, 10.6, z - 0.2, a * 2 - 1.2, 2.3, { cols: 3, rows: 1, frame: BLK, sill: false, lit: j % 2 > 0 }); q.block([[x1, z - a], [x0, z - a], [x0, z + a], [x1, z + a]], 10.4, 14.6); }
}
/** 1039 West Belmont, 2023: grey brick piers, balconies with glass rails across the whole house, an upright of red panels in the middle that stands up over the roof (red on the street photo of 2023). */
export const BELMONT1039: XZ[] = [[-483.08, -2199.18], [-482.49, -2166.74], [-466.57, -2166.98], [-467.13, -2199.51]];
export function belmont1039(k: Kit) {
  const W = 0x6a6769, WOOD = 0xa3352f, ys = [4, 6.95, 9.9]; house(k, { ring: BELMONT1039, y: 7.05, h: 13.2, wall: W, side: 0x9a958c, to: NORTH, coping: 0x4a484a }, (S, l) => {
    const w = 6.1, zs = [4.5, -4.5]; pierced(S, l, 3.6, 13.2, W, B, zs.flatMap((z) => dug(S, z, w, ys, 2.65, 1.7, 0x55504e, 5))); sheet(S, 0, -1, 3.6, -l / 2, l / 2, W, B); for (const z of zs) { for (const y of ys) rail(S, z, w, y, 0x9fb7bf); win(S, 0.02, 0.15, z, w - 0.4, 3, { cols: 4, rows: 1, frame: BLK, sill: false, lit: true }); S.box(0.1, 3.35, z, 0.22, 0.6, w, 0x7e2a2c, 0, 'k'); }
    S.box(0.12, 7.2, 0, 0.5, 14.6, 1.9, WOOD, M.BOARDS, 'b'); for (const y of [4.6, 7.5, 10.5]) sheet(S, 0.38, y, y + 0.5, -0.7, 0.7, 0x202224, G); win(S, 0.38, 0.05, 0, 1.1, 2.5, { cols: 1, rows: 1, frame: BLK, sill: false, lit: true });
  });
}
/** 1138 West Belmont, begun 2023: five floors, towers of yellow brick with corbelled tops between bays of red brick with balconies, a dark glass corner. */
export const BELMONT1138: XZ[] = [[-691.05, -2241.39], [-690.68, -2215.76], [-655.38, -2216.27], [-655.75, -2241.88]];
export function belmont1138(k: Kit) {
  const Y = 0xab9670, R = 0x86594d, ST = 0xc9c3b4, ys = [5.2, 8.2, 11.2, 14.2]; house(k, { ring: BELMONT1138, y: 6.8, h: 17.2, wall: R, side: 0xa3907a, to: [EAST, SOUTH], coping: ST }, (S, l, i, p) => {
    const h = l / 2, T: [number, number][] = i === 1 ? [[h - 2.2, 4.4], [h - 13, 4.6], [h - 23.4, 4.6], [-h + 3.6, 7.2]] : [[h - 3.6, 7.2], [-h + 2.4, 4.8]], at: number[] = i === 1 ? [h - 6.3, h - 17.2, h - 27.2] : [h - 9.3], sm: number[] = i === 1 ? [h - 9.2, h - 20] : [h - 13.2, h - 16.4];
    pierced(S, l, 4.6, 17.2, R, B, at.flatMap((z) => dug(S, z, 2.7, ys, 2.5, 1.3, 0x74493f, 2))); sheet(S, 0, -1, 4.6, -h, h, R, B); for (const z of at) for (const y of ys) rail(S, z, 2.7, y, 0x6f7f8e); for (const z of sm) panes(S, z, 1.3, ys.map((y) => y + 0.5), 1.8, 1, z, ST);
    for (const [z, w] of T) { S.box(0.25, 8.6, z, 0.5, 19.2, w, Y, B, 'kb'); S.box(0.35, 17.9, z, 0.9, 0.3, w + 0.4, ST, CUT, 'k'); for (let j = 0; j < w / 0.7; j++) S.box(0.55, 17.45, z - w / 2 + 0.35 + j * 0.7, 0.14, 0.45, 0.3, ST, 0, 'k'); const two = w > 6; for (const e of two ? [1.6, -1.6] : [0]) for (const y of ys) win(S, 0.51, y + 0.5, z + e, 1.35, 1.9, { cols: 2, rows: 1, frame: BLK, trim: ST, lit: lot(y + z + e) < 0.45 }); }
    S.box(0.3, 4.5, 0, 0.62, 0.7, l, ST, CUT, 'k'); const n = Math.round(l / 4.4); for (let j = 0; j < n; j++) { const z = h - (l * (j + 0.5)) / n, corner = i === 1 ? j === n - 1 : j === 0; if (i === 2 && j > 3) continue; S.box(0.3, 2, z, 0.5, 4.2, l / n - 0.9, corner ? 0x3a3f45 : Y, corner ? 0 : B, 'k'); win(S, 0.56, 0.3, z, l / n - 1.3, 3.4, { cols: 3, rows: 1, frame: BLK, sill: false, lit: lot(j) < 0.8 }); if (j !== 1) inside(p, (['cafe', 'art', 'shelves', 'clothes'] as const)[(j + i) % 4], 0.592, 0.32, 3.68, z - l / n / 2 + 0.65, z + l / n / 2 - 0.65, i); }
  });
}
/** 3202 North Racine at Belmont, 2025: five floors of black brick, tall windows with pale panels under them, balconies in the corners between the blocks. */
export const RACINE3202: XZ[] = [[-792.12, -2250.49], [-791.35, -2213.64], [-755.1, -2214.4], [-755.87, -2251.25]];
export function racine3202(k: Kit) {
  const W = 0x414247, PALE = 0xb8b9b6, ys = [5.2, 8.35, 11.5, 14.65]; house(k, { ring: RACINE3202, y: 6.65, h: 18.35, wall: W, side: 0x54555a, to: [EAST, SOUTH], coping: 0x2a2b2e }, (S, l, i, p) => {
    const h = l / 2, L = i === 1 ? [8.6, 27.2] : [12.6, 26.4], at = L.map((q) => h - q); pierced(S, l, 4.7, 18.35, W, B, at.flatMap((z) => dug(S, z, 3.2, ys, 2.6, 1.6, 0x37383c, 3))); sheet(S, 0, -1, 4.7, -h, h, W, B); S.box(0.06, 4.6, 0, 0.16, 0.3, l, PALE, CUT, 'k');
    for (const z of at) for (const y of ys) { S.box(0.5, y - 0.06, z, 1, 0.16, 3.4, 0x2a2b2e); iron(S, 0.98, z - 1.65, z + 1.65, y, 1, BLK, 0.3); }
    for (let z = h - 2; z > -h + 1.5; z -= 2.9) { if (at.some((q) => Math.abs(q - z) < 2.7)) continue; strips(S, z, 1.5, 2, ys.map((y) => y + 0.35), 2.05, 5.0, BLK, PALE, z * 3 + i, 0.02); }
    for (let j = 0; j < 7; j++) { const z = h - (l * (j + 0.5)) / 7; if (i === 2 && j > 4) continue; win(S, 0.02, j % 3 === 1 ? 0.05 : 0.6, z, j % 3 === 1 ? 1.8 : 3.4, j % 3 === 1 ? 3.3 : 2.75, { cols: j % 3 === 1 ? 2 : 4, rows: 1, frame: BLK, sill: false, lit: lot(j * 2 + i) < 0.7 }); if (j % 3 !== 1) inside(p, (['shelves', 'art', 'blinds', 'cafe'] as const)[(j + i) % 4], 0.052, 0.62, 3.33, z - 1.7, z + 1.7, i); } if (i === 2) sheet(S, 0.03, 0, 2.8, -h + 2, -h + 6.5, 0x6f7276, M.CORRUGATED);
  });
}
/** 3035 North Sheffield, 2024, after the architects' picture: a white frame round four floors of loggias in warm wood, black at the edges and round the corner. */
export const SHEFFIELD3035: XZ[] = [[-321.5, -1926.9], [-321.4, -1919.9], [-301.2, -1920.3], [-301.4, -1927.3]];
export function sheffield3035(k: Kit) {
  const WH = 0xdad9d4, WOOD = 0xa67c56, ys = [1.3, 4.6, 7.8, 11]; house(k, { ring: SHEFFIELD3035, y: 7.35, h: 14.4, wall: WH, side: WH, code: CUT, to: [WEST, SOUTH], coping: 0x3a3b3d }, (S, l, i) => {
    const h = l / 2; if (i === 1) { sheet(S, 0, -1, 14.4, -h, h, WH, CUT); sheet(S, 0.03, 3.9, 4.6, -h, h, BLK); for (let j = 0; j < 6; j++) { const z = h - 1.6 - j * 3.3; for (const y of ys) if ((j + Math.round(y)) % 3) win(S, 0.02, y + 0.4, z, j % 2 ? 0.7 : 1.1, 1.9, { cols: 1, rows: 1, frame: BLK, trim: WH, lit: lot(j + y) < 0.4 }); } return; }
    pierced(S, l, -1, 14.4, WH, CUT, dug(S, -0.7, 4.6, ys, 2.6, 1.6, WOOD, 4)); for (const y of ys) { iron(S, 0.04, -3, 1.6, y, 1.02, BLK, 0.28); S.box(0.05, y - 0.2, -0.7, 0.14, 0.4, 5, BLK, 0, 'k'); } for (const z of [1.75, -3.15]) S.box(0.06, 8.9, z, 0.16, 9.6, 0.28, BLK, 0, 'k'); win(S, 0.02, 0.3, 2.65, 0.95, 2.3, { cols: 1, rows: 1, frame: 0x6b4a31, sill: false, lit: true }); for (const y of ys.slice(1)) win(S, 0.02, y, 2.65, 0.6, 2.2, { cols: 1, rows: 1, frame: BLK, sill: false });
  });
}
/** 3233 to 3247 North Sheffield: the glass works were torn down in summer 2026, five floors of flats are being built. A slab, walls of studs, a digger, a stack of boards, a fence with its gate open. */
export const GLASSWORKS: XZ[] = [[-334.5, -2390.1], [-332.9, -2322.5], [-295.6, -2323.3], [-296.9, -2390.1]];
export function glassworks(k: Kit) {
  const y = k.ground(-315, -2355), p = k.at(-315, -2355, 0, y), D = p.draw, STUD = 0xcfa873, PLY = 0xc3a06d; p.box(0, 0.12, 4, 27, 0.56, 52, 0xb9b6ad, CUT, 'b');
  const wall = (x0: number, z0: number, x1: number, z1: number, ply: boolean) => { const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(x1 - x0), -(z1 - z0)); p.frame((x0 + x1) / 2, 0.4, (z0 + z1) / 2, a); for (const t of [0.05, 2.9, 3.02]) D.box(0, t, 0, 0.12, 0.09, l, STUD, 0); const n = Math.round(l / 0.8); for (let i = 0; i <= n; i++) D.box(0, 1.5, -l / 2 + (l * i) / n, 0.12, 2.9, 0.07, STUD, 0, 'tb'); if (ply) sheet(D, 0.08, 0, 3.05, -l / 2, l / 2, PLY, M.BOARDS); if (ply) sheet(D, -0.07, 0, 3.05, -l / 2, l / 2, PLY, M.BOARDS); p.bump(-0.1, 0.1, -l / 2, l / 2, 0, 3); p.frame(); };
  for (const x of [-13, -4.2, 4.2, 13]) wall(x, 29.5, x, -4, x === -13); for (let z = 29.5; z > -5; z -= 6.7) { wall(-13, z, -4.2, z, z > 29); wall(4.2, z, 13, z, false); } D.box(-4.4, 3.52, 17, 17.6, 0.16, 25, PLY, M.BOARDS); p.block([[-13.2, 4.5], [4.4, 4.5], [4.4, 29.5], [-13.2, 29.5]], 3.4, 3.6);
  for (let i = 0; i < 4; i++) p.box(9, 0.75 + i * 0.36, -13 - (i % 2) * 0.1, 1.3, 0.3, 4.6, STUD, M.BOARDS, 'b'); for (const [x, z] of [[-11, -14], [-10.2, -14.6]]) p.box(x, 1.1, z, 0.9, 2.2, 0.9, 0x2f6fae, 0, 'b');
  // Digger: tracks, a yellow house that has turned a little, an arm of two pieces and a bucket on the ground.
  p.frame(-3, 0, -26, 0.5); const YEL = 0xe0a92a; for (const s of [1, -1]) D.box(0, 0.45, s * 1.15, 3.7, 0.85, 0.6, 0x2c2d2f); D.box(-0.3, 1.55, 0, 3, 1.1, 2.5, YEL, 0, 'b'); D.box(-1.4, 1.6, 0, 1, 1.3, 2.5, 0x37393c, 0, 'b'); D.box(0.5, 2.35, 0.75, 1.5, 1.7, 1, 0x3d4b55, G, 'b'); D.box(0.5, 3.25, 0.75, 1.6, 0.12, 1.1, YEL); D.beam([1, 1.9, -0.3], [3.6, 4.6, -0.3], 0.42, YEL); D.beam([3.5, 4.6, -0.3], [5.4, 2, -0.3], 0.34, YEL); D.box(5.5, 1.2, -0.3, 0.9, 1.3, 1, 0x37393c); p.bump(-2, 1.9, -1.5, 1.5, 0, 3.2); p.bump(4.8, 6, -0.9, 0.3, 0, 2); p.frame();
  // The fence stands at the sidewalk and along the alley; one leaf of its gate is open.
  const net = (x0: number, z0: number, x1: number, z1: number) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 3)), T = p.thin; for (let i = 0; i < n; i++) { const a = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n], b = [x0 + ((x1 - x0) * (i + 1)) / n, z0 + ((z1 - z0) * (i + 1)) / n], ya = p.under(a[0], a[1]), yb = p.under(b[0], b[1]); T.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + 1.9, b[1]], [a[0], ya + 1.9, a[1]], 0x2f5a44, M.FABRIC, true); D.box(a[0], ya + 1, a[1], 0.07, 2.1, 0.07, 0x9aa0a2, 0, 'b'); } p.fence(x0, z0, x1, z1, -0.5, 2); };
  net(-18.6, 32.2, -19, 5); net(-19.1, 0.4, -19.4, -34.8); net(-19.4, -34.8, 18, -34.8); net(18, -34.8, 19.2, 0); net(19.2, 5, 19.3, 31.6); net(19.3, 31.6, -18.6, 32.2); net(-19.1, 0.4, -16, -2.6);
}
/** 913 West School at Wilton, 2021, after the architects' picture: dark brick over a pale stone floor, windows of three widths that jump from floor to floor, glass round the corner. */
export const SCHOOL913: XZ[] = [[-235.34, -2407.42], [-234.33, -2369.7], [-218.27, -2369.77], [-218.87, -2407.67]];
export function school913(k: Kit) {
  const W = 0x4d4340, PALE = 0xbfb8a9, ys = [4.3, 7.4, 10.5, 13.6]; house(k, { ring: SCHOOL913, y: 7.65, h: 17, wall: W, side: 0x8b8178, to: [WEST, NORTH], coping: 0x2f2a28 }, (S, l, i) => {
    const h = l / 2, c = i ? -h : h, d = i ? 1 : -1; sheet(S, 0, 3.8, 17, -h, h, W, B); sheet(S, 0, -1, 3.8, -h, h, PALE, CUT); S.box(0.05, 3.85, 0, 0.14, 0.16, l, 0x2f2a28, 0, 'k');
    ys.forEach((y, f) => { win(S, 0.02, y, c + d * 2, 3.6, 2.5, { cols: 3, rows: 1, frame: BLK, sill: false, lit: f % 2 > 0 }); for (let u = 6 + (f % 2) * 1.4, j = 0; u < l - 1.4; j++) { const w = [2.3, 0.75, 1.5][(j + f) % 3]; win(S, 0.02, y, c + d * (u + w / 2), w, 2.5, { cols: w > 2 ? 2 : 1, rows: 1, frame: BLK, sill: false, lit: lot(u + f) < 0.4 }); u += w + 1.6; } });
    if (i) { glaze(S, 0.04, 0.2, 3.3, -h + 0.5, -h + 9, 6, 1, { glass: 0x6f7f86, bar: BLK, lit: 0.8, seed: 3 }); win(S, 0.02, 0.05, h - 2.4, 1.4, 2.8, { cols: 1, rows: 1, frame: BLK, sill: false, lit: true }); } else { glaze(S, 0.04, 0.8, 3.2, h - 12, h - 1, 8, 1, { glass: 0x6f7f86, bar: BLK, lit: 0.8, seed: 4 }); S.box(0.5, 0.3, h - 6.5, 1, 1, 10, 0x5b4a40, 0, 'k'); S.box(0.5, 0.95, h - 6.5, 0.9, 0.5, 9.8, 0x5f8a45, M.FOLIAGE); sheet(S, 0.03, 0, 2.8, -h + 2, -h + 7.4, 0x7b7d7e, M.CORRUGATED); win(S, 0.03, 0.05, h - 13.6, 1.3, 2.7, { cols: 1, rows: 1, frame: BLK, sill: false, lit: true }); S.box(0.5, 2.95, h - 13.6, 1, 0.16, 2.2, BLK); for (let z = h - 16.6; z > -h + 9; z -= 3.4) { win(S, 0.03, 1.7, z, 2.4, 1.1, { cols: 3, rows: 1, frame: BLK, sill: false, lit: lot(z) < 0.4 }); S.box(0.1, 1.75, z + 1.7, 0.2, 3.9, 0.3, 0xa9a294, CUT, 'kb'); } }
  });
}
