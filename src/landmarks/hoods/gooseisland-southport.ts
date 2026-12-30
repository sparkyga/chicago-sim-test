import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze, win } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import { hole, hoop } from './gooseisland-josaphat';

/** Southport from Webster to Belden: what the pages of these houses cannot say, after pictures of a street camera of October 2022. */
const CUT = M.CONCRETE, G = M.GLOSS, B = M.BRICK, DARK = 0x25272a, WHITE = 0xe9e7df, STONE = 0xcbbf9f;
const door = (D: Shape, z: number, w: number, y: number, h: number, c: number, x = 0.05) => { D.box(x, y + h / 2, z, 0.1, h, w, c, M.BOARDS, 'kb'); D.box(x + 0.06, y + h * 0.7, z, 0.03, h * 0.36, w * 0.56, 0x4d5a60, M.WINDOW, 'k'); };
/** The brick of a front, where the page gives the other walls another colour. */
const front = (D: Shape, l: number, h: number, c: number) => D.quad([0.03, -0.6, l / 2], [0.03, -0.6, -l / 2], [0.03, h, -l / 2], [0.03, h, l / 2], c, B);
/** An opening under a round arch of stone: glass or a door, the arch and a sill round it. */
function arched(p: Place, z: number, w: number, y: number, h: number, o: { stone?: number; c?: number; bars?: number; band?: number } = {}) { const D = p.draw, { stone = STONE, c = 0x39444a, bars = 0, band = 0.3 } = o, r = w / 2, s = y + h - r; hole(D, 0.07, y, z, w, h, c, c === 0x39444a ? M.WINDOW : M.BOARDS); hoop(D, 0.04, s, z, r + band / 2, band, 0.12, stone, 12); for (let i = 1; i < bars; i++) D.box(0.1, y + (h - r * 0.4) / 2, z - r + (w * i) / bars, 0.05, h - r * 0.4, 0.07, DARK, 0, 'kb'); if (bars) { D.box(0.1, s, z, 0.05, 0.08, w, DARK, 0, 'k'); D.box(0.1, y - 0.08, z, 0.24, 0.16, w + 0.4, stone, CUT, 'k'); } }

/** The gable house at 2239: grey-blue shutters at every window. */
export function shutters(k: Kit) {
  const p = k.wall(-1088.42, -311.87, -1088.62, -305.32), D = p.draw, BLUE = 0x76839a, sh = (z: number, y: number, w: number, h: number) => { win(D, 0.05, y, z, w, h, { cols: 1, rows: 2, frame: 0xdcdcd8, trim: BLUE }); for (const s of [1, -1]) D.box(0.09, y + h / 2, z + s * (w / 2 + 0.26), 0.08, h + 0.1, 0.36, BLUE, M.LOUVER, 'k'); D.box(0.1, y + h + 0.16, z, 0.14, 0.24, w + 0.9, BLUE, 0, 'k'); };
  for (const z of [0.2, -1.95]) sh(z, 1.1, 0.8, 1.9); for (const z of [2.1, 0, -2.05]) sh(z, 4.3, 0.75, 1.75); sh(0, 7.6, 0.7, 1.3); door(D, 2.35, 1, 0.25, 2.3, 0x5d9094); D.box(0.1, 2.75, 2.35, 0.14, 0.35, 1.3, BLUE, 0, 'k');
}
/** The wing of the school: two bands of dark windows round golden brick, a slab of grey stone between them at the stair. */
export function wing(k: Kit) {
  const p = k.wall(-1088.67, -343.2, -1088.81, -320.5), D = p.draw, l = 22.8; for (const [y, h] of [[1.3, 1.9], [5, 1.7]]) { D.box(0.03, y + h / 2, -0.6, 0.1, h + 0.24, l - 3.4, DARK, 0, 'k'); glaze(D, 0.1, y, y + h, -l / 2 + 1.2, l / 2 - 2.4, 14, 1, { glass: 0x44525a, bar: 0x2e3133, lit: 0.45, seed: y }); D.box(0.12, y - 0.12, -0.6, 0.24, 0.12, l - 3.2, 0x8a7a62, 0, 'k'); }
  D.box(0.05, 4.6, -l / 2 + 0.55, 0.1, 9.2, 0.9, 0x33404a, M.GLASS, 'k'); D.box(0.04, 9.5, 0, 0.3, 0.16, l, 0x7d6a50, 0, 'k');
}
/** The corner of Belden: a shop front of black wood with many panes, and over the corner a black bay two storeys high. */
export function beldenCorner(k: Kit) {
  const BLACK = 0x2b2a2b, p = k.wall(-1109.51, -362.34, -1109.6, -370.27), D = p.draw, l = 7.9; front(D, l, 12, 0xb4683f); D.box(0.1, 1.9, 0.4, 0.2, 4.2, l - 0.8, BLACK, 0, 'kb'); D.box(0.2, 3.9, 0.2, 0.44, 0.4, l + 0.1, 0x343335, 0, 'k'); glaze(D, 0.22, 0.7, 3.3, -1.7, 2, 3, 2, { glass: 0x59676c, bar: BLACK, lit: 1, seed: 3, wide: 0.13 }); door(D, 3.1, 1, 0.1, 2.5, 0x3a3532, 0.2); D.quad([0.23, 2.7, 3.6], [0.23, 2.7, 2.6], [0.23, 3.3, 2.6], [0.23, 3.3, 3.6], 0x59676c, M.WINDOW); D.box(0.16, 0.35, 0.2, 0.2, 0.7, 3.9, 0x8d4a35, B, 'kb');
  for (const y of [5.1, 8.7]) for (const z of [2.4, 0]) win(D, 0.05, y, z, 1, 2.2, { cols: 1, rows: 2, frame: 0x3a3532, trim: 0x57504a }); for (const y of [4.6, 8.1]) D.box(0.08, y, 0.6, 0.18, 0.22, l - 1.2, STONE, CUT, 'k');
  const q = k.at(-1110, -369.8, Math.PI / 4), E = q.draw, n = 8, r = 1.7, P = (i: number, R: number, y: number) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.cos(a) * R, y, -Math.sin(a) * R]; }, f = (i: number, y0: number, y1: number, a: number, b: number, c: number) => E.quad(P(i, a, y0), P(i + 1, a, y0), P(i + 1, b, y1), P(i, b, y1), c, 0, true);
  for (let i = 0; i < n; i++) { f(i, 3.9, 4.7, 0.7, r, BLACK); f(i, 4.7, 11.6, r, r, 0x343335); f(i, 11.6, 12, r, r + 0.4, BLACK); E.tri(P(i, r + 0.4, 12), P(i + 1, r + 0.4, 12), [0, 12.7, 0], 0x3d3c3e); for (const y of [5.4, 8.9]) { const a = P(i, r + 0.03, y), b = P(i + 1, r + 0.03, y), m = (t: number, v: number) => [a[0] + (b[0] - a[0]) * t, y + v, a[2] + (b[2] - a[2]) * t]; E.quad(m(0.18, 0), m(0.82, 0), m(0.82, 1.9), m(0.18, 1.9), 0x46535a, i % 3 ? M.WINDOW : G, true); } }
  q.block(Array.from({ length: n }, (_, i): [number, number] => { const v = P(i, r, 0); return [v[0], v[2]]; }), 4.3, 12.2);
}
/** Six fronts on the west side: a white window as tall as the house, arches at three of them, the stable doors under ivy. */
export function westSide(k: Kit) {
  { const p = k.wall(-1112.67, -347.58, -1112.77, -354.44), D = p.draw; D.box(0.2, 3.4, 0.7, 0.5, 5.6, 2.7, WHITE, 0, 'k'); glaze(D, 0.47, 0.9, 2.9, -0.5, 1.9, 4, 3, { glass: 0x6c7f88, bar: WHITE, lit: 0.8, seed: 2, wide: 0.1 }); glaze(D, 0.47, 3.7, 5.9, -0.5, 1.9, 4, 3, { glass: 0x6c7f88, bar: WHITE, lit: 0.5, seed: 4, wide: 0.1 }); D.quad([0.46, 6.2, 2.1], [0.46, 6.2, -0.7], [0.02, 6.7, -0.7], [0.02, 6.7, 2.1], 0xaab7bd, G); win(D, 0.05, 4.3, -2.1, 0.8, 1.6, { cols: 1, rows: 2, frame: WHITE, trim: WHITE }); door(D, -2.1, 1, 0.8, 2.3, 0xb8c0bf); hoop(D, 0.05, 3.1, -2.1, 0.62, 0.2, 0.3, WHITE, 8); D.disc(0.08, 7.5, 0, 0.36, 10, WHITE, 0, 1); }
  { const p = k.wall(-1112.42, -340.27, -1112.52, -346.96); front(p.draw, 6.7, 8.6, 0x94503b); arched(p, 2, 1.5, 0.9, 2.9, { c: 0x7a5230, band: 0.42 }); arched(p, -1.1, 2.9, 1.3, 2.5, { bars: 4 }); arched(p, -1.1, 2.9, 5, 2.2, { bars: 4 }); p.draw.disc(0.1, 6.2, 2, 0.62, 14, STONE, CUT, 1); p.draw.disc(0.13, 6.2, 2, 0.46, 14, 0x5a6970, M.WINDOW, 1); p.draw.box(0.07, 4.5, 2, 0.1, 0.4, 0.9, STONE, CUT, 'k'); p.draw.box(0.07, 4.62, 0, 0.12, 0.16, 6.6, STONE, CUT, 'k'); }
  { const p = k.wall(-1108.19, -317.67, -1108.28, -324.53), D = p.draw; D.box(0.06, 1.7, 0, 0.12, 3.4, 5.6, 0x3a332e, M.BOARDS, 'kb'); D.box(0.14, 3.5, 0, 0.2, 0.26, 5.9, 0x2e2925, 0, 'k'); for (const z of [-2.2, 2.2]) glaze(D, 0.13, 1.1, 3, z - 0.45, z + 0.45, 2, 3, { glass: 0x59676c, bar: 0x2e2925, lit: 0.8, seed: z + 4 }); for (const z of [-1.95, 0, 1.95]) win(D, 0.05, 4.4, z, z ? 0.7 : 1.4, 1.5, { cols: z ? 1 : 2, rows: 2, frame: DARK, trim: 0x6a4436 }); for (const [z, y, w, h] of [[-2.7, 4.6, 1.1, 2.9], [2.75, 3.9, 0.9, 1.9], [0, 6.6, 3.4, 0.9], [-2.95, 1.7, 0.6, 3.2]]) D.quad([0.12, y - h / 2, z + w / 2], [0.12, y - h / 2, z - w / 2], [0.12, y + h / 2, z - w / 2], [0.12, y + h / 2, z + w / 2], 0x5d6f3c, M.IVY); }
  { const p = k.wall(-1112.36, -309.63, -1112.77, -316.34), D = p.draw; front(D, 6.7, 8, 0x84503f); for (const z of [2.5, 1.25, 0]) { arched(p, z, 0.95, 1.7, 2.2, { band: 0.22, bars: 2 }); win(D, 0.05, 5.1, z, 0.9, 1.8, { cols: 1, rows: 2, frame: DARK, trim: STONE, head: 0.28 }); } arched(p, -2.2, 1.15, 1.3, 2.9, { c: 0x23282a, band: 0.34 }); win(D, 0.05, 5.1, -2.2, 0.9, 1.8, { cols: 1, rows: 2, frame: DARK, trim: STONE, head: 0.28 }); for (const s of [1, -1]) D.box(0.14, 3, -2.2 + s * 1, 0.16, 0.36, 0.2, 0xffe2a6, M.LAMP); D.box(0.06, 4.6, 0, 0.12, 0.18, 6.7, STONE, CUT, 'k'); }
}

/** Its walls to Southport, to Fullerton and to the lot in the back. */
const BANK: [number, number, number, number, number][] = [[-1116.56, -590.3, -1116.92, -618.28, 1], [-1130.4, -590.14, -1116.56, -590.3, 2], [-1130.93, -607.66, -1130.4, -590.14, 3]];
/** The bank at Fullerton: brick, tall glass at the corner, a band of green panels and a flat shade of steel along both streets. */
export function bankCorner(k: Kit) {
  for (const [ax, az, bx, bz, s] of BANK) { const p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(l / 6)), w = l / n; for (let i = 0; i < n; i++) { const z = l / 2 - (i + 0.5) * w; glaze(D, 0.06, 0.4, 3, z - w / 2 + 0.7, z + w / 2 - 0.7, 3, 1, { glass: 0x59676c, bar: DARK, lit: 0.9, seed: i + s, wide: 0.12 }); D.box(0.09, 3.45, z, 0.12, 0.8, w - 1.4, 0x7fb63c, G, 'k'); for (let j = 1; j < 4; j++) D.box(0.16, 3.45, z - (w - 1.4) / 2 + (j * (w - 1.4)) / 4, 0.03, 0.8, 0.05, 0x4f7a2a, 0, 'k'); glaze(D, 0.06, 5.4, 7.9, z - 1.1, z + 1.1, 2, 3, { glass: 0x46535a, bar: DARK, lit: 0.4, seed: i * 3 + s }); D.box(0.1, 5.3, z, 0.2, 0.16, 2.5, 0xb9b0a0, CUT, 'k'); } D.box(0.75, 4.05, 0, 1.5, 0.12, l - 0.8, DARK, G); for (let i = 0; i <= n; i++) D.beam([0.05, 4.9, -l / 2 + 0.5 + (i * (l - 1)) / n], [1.4, 4.1, -l / 2 + 0.5 + (i * (l - 1)) / n], 0.05, DARK); D.box(0.02, 8.6, 0, 0.2, 0.24, l, 0x7a4a34, B, 'k'); p.board(3.4, 0.6, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'BANK', W / 2, H / 2, W * 0.9, H * 0.84, '#f0eee6', { weight: 800 }); }, 0.12, 4.75, 0, { cut: true, px: 70, key: 'bank' }); }
}
