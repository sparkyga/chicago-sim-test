import { M } from '../../game/art';
import { path } from '../exteriors/arches';
import { SANS, write, type Kit } from '../exteriors/kit';
import { BR, CUT, House, door, sheet } from './northcenter-homes';
import { pole, sashes } from './northcenter-parts';
import { inside } from './northcenter-shops';

/** Two places on the west side of Halsted Street, after a street camera of October 2022: the bank on the corner of Wrightwood Avenue and the firehouse north of the last flats. */
const WHITE = 0xe9e7df, GLASS = 0x7f9a9c, STEEL = 0xaeb3b1, BLUE = 0x34506f;
/** 2600: a low brick wall to the north, a glass corner under a blue canopy to the south, and over it a box of glass with a white roof that reaches out on every side. */
export function bank2600(k: Kit) {
  const h = new House(k, 80.2, -1029.3, 9.9, 17, 3.5, 0.015), S = h.S, r = h.w / 2, brick = 0x8a5546; h.body(4.3, brick, BR).flat(4.35, { cope: 0xb7b2a6, low: 0.3 });
  // The glass corner: the front from the south end to 1.4 m left of the middle, and 7 m of the wall along Wrightwood.
  const panes = (D: typeof S, a: number, b: number, n: number, seed: number) => { sheet(D, 0.03, 0.15, 3.35, a, b, STEEL); const w = (b - a) / n; for (let i = 0; i < n; i++) { sheet(D, 0.05, 0.3, 2.5, a + w * i + 0.06, a + w * (i + 1) - 0.06, 0x51666b, M.WINDOW); sheet(D, 0.05, 2.6, 3.25, a + w * i + 0.06, a + w * (i + 1) - 0.06, GLASS, M.GLASS); if ((i + seed) % 3) inside(h.p, 'blinds', 0.06, 0.32, 2.48, a + w * i + 0.08, a + w * (i + 1) - 0.08, 0); } };
  panes(S, -1.2, r - 0.1, 4, 0); door(S, 0.1, 0.45, 1.0, STEEL, { c: 0, g: 'full', over: 0.4 }, 0.08); S.box(0.55, 3.5, (r - 1.2) / 2 + 0.2, 1.2, 0.26, r + 1.9, BLUE, M.METAL);
  h.on('l', (D, z) => { panes(D, z(0.2), z(7), 5, 1); D.box(0.5, 3.5, z(3.4), 1.0, 0.26, 8, BLUE, M.METAL); });
  const x0 = -8.2, x1 = -0.9, z0 = -1.9, z1 = r - 0.5, y0 = 4.1, y1 = 6.5, wall = (a: [number, number], b: [number, number]) => { S.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], GLASS, M.GLASS); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5); for (let i = 0; i <= n; i++) S.box(a[0] + ((b[0] - a[0]) * i) / n, (y0 + y1) / 2, a[1] + ((b[1] - a[1]) * i) / n, 0.1, y1 - y0, 0.1, STEEL, 0, 'tb'); };
  wall([x1, z1], [x1, z0]); wall([x0, z1], [x1, z1]); wall([x1, z0], [x0, z0]); wall([x0, z0], [x0, z1]); S.box((x0 + x1) / 2 + 0.2, y1 + 0.16, (z0 + z1) / 2, x1 - x0 + 2.8, 0.32, z1 - z0 + 2.4, WHITE, CUT); h.p.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1 + 0.32);
  h.p.board(3, 0.62, (c, X, Y) => { c.clearRect(0, 0, X, Y); write(c, 'BANK', X / 2, Y / 2, X * 0.8, Y * 0.9, '#e4e6e4', { font: SANS, weight: 800 }); }, 0.05, 3.1, -3.1, { px: 90, cut: true, key: 'ln-bank' });
}
const LETTERS = 'CHICAGO FIRE DEPARTMENT', RED = 0xb8301f;
/** 2714, 1965: dark red brick, a band of pale concrete with red letters over three gates, a row of narrow white windows above, the entrance in a recess at the left. */
export function engine55(k: Kit) {
  const p = k.wall(67.28, -1328.5, 67.14, -1349.4), S = p.draw, pale = 0xb8a38f, l = 20.9; path(p, 0.1, 9.4, -8.2, 6.2, 0xb9b4a8);
  S.box(0.45, 4.5, 0, 0.9, 0.85, l, pale, CUT, 'k'); p.board(11.6, 0.62, (c, X, Y) => { c.clearRect(0, 0, X, Y); write(c, LETTERS, X / 2, Y / 2, X * 0.98, Y * 0.86, '#b8281f', { font: SANS, weight: 800 }); }, 0.92, 4.5, -0.8, { px: 60, cut: true, key: 'ln-fire' });
  for (let i = 0; i < 3; i++) { const z = 3.9 - i * 4.7, H = 3.85; S.box(0.04, H / 2, z, 0.08, H, 4, RED, 0, 'k'); for (let j = 1; j < 5; j++) S.box(0.09, (H * j) / 5, z, 0.02, 0.05, 4, 0x8d1d17, 0, 'k'); for (let j = 0; j < 4; j++) sheet(S, 0.09, 1.75, 2.2, z - 1.7 + j * 0.9, z - 1.05 + j * 0.9, 0x2f3a40, M.GLASS); for (const s of [1, -1]) S.box(0.2, 0.5, z + s * 2.18, 0.16, 1, 0.16, 0xd9b23a, 0, 'b'); }
  sheet(S, 0.03, 0, 4.05, 6.7, 9.6, 0x2a2624); door(S, 0.05, 8.9, 0.95, 0x8d1d17, { c: 0, g: 'half', over: 0.6 }, 0.04); sheet(S, 0.05, 0.9, 2.6, 6.95, 8.2, 0x46535a, M.WINDOW);
  sashes(S, 5.75, -0.9, 15.6, 1.25, 18, 0xe6e3d8, 1); S.box(0.06, 5.62, -0.9, 0.16, 0.14, 15.9, pale, CUT, 'k'); pole(p, 5.4, 8.6, 9.5, 'us'); pole(p, 5.4, 6.8, 8.5, 'city');
}
/** Gaps between houses that are hardly wider than a person and lead nowhere: a wall closes them as high as the lower roof beside them. One behind 642 W Drummond Place, one between
 *  2653 and 2657 N Mildred Avenue. */
export function drummondGap(k: Kit) { k.at(356.55, -1185.65).box(0, 1.45, 0, 0.75, 4.1, 0.7, 0x8f7a66, BR); }
export function mildredGap(k: Kit) { k.at(-83.55, -1182.3).box(0, 5.8, 0, 1.3, 12.6, 0.8, 0x9b8268, BR); }
