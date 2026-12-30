import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { canopy, curtain, each, mine, win } from '../exteriors/facade';
import { box, clear, glow, Place, quarter, SERIF, write, type Kit } from '../exteriors/kit';
import { inside, type Inside } from './northcenter-shops';
import { flat, type XZ } from '../exteriors/roofs';
import { paintedWall } from './parts';
import { bay, DARK, house, iron, rnd, words } from '../exteriors/townhouses';

/** Clark Street from Happy Camper to Eddy Street, both sides, front by front: after pictures of a street camera from October 2022, the county's photos of 2008 for
 *  brick and windows, photos from the air of 2025, and what the neighborhood's papers wrote until the fall of 2026. In the frame of a front +z is the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, W: XZ = [0.86, -0.51], E: XZ = [-0.86, 0.51], BLACK = 0x1e2022, WOOD = 0x9a7040;
/** The whole wall from side to side, or a piece of it. */
export const face = (S: Shape, l: number, lo: number, hi: number, c: number, m: number = B, x = 0, a = -l / 2, b = l / 2) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
/** An opening on the street: a dark frame, what one sees inside, open folding windows or glass. Given the place instead of its shape, there is a room behind the glass. */
export const open = (to: Shape | Place, a: number, b: number, y0: number, y1: number, frame: number, seed: number, cols = Math.max(1, Math.round((b - a) / 1.3)), what: Inside = 'cafe') => { const S = to instanceof Place ? to.draw : to; face(S, 0, y0 - 0.12, y1 + 0.12, frame, 0, 0.03, a - 0.12, b + 0.12); curtain(S, 0.06, y0, y1, a, b, cols, 1, { glass: 0x20262a, bar: frame, lit: 0.95, seed }); if (to instanceof Place) inside(to, what, 0.07, y0, y1, a, b, Math.abs(Math.round(seed)) % 4); };
export const doorway = (S: Shape, z: number, w = 1.1, h = 2.5, frame = BLACK, y = 0.05) => { face(S, 0, -0.3, h + 0.2, frame, 0, 0.03, z - w / 2 - 0.12, z + w / 2 + 0.12); win(S, 0.04, y, z, w, h, { cols: w > 1.4 ? 2 : 1, rows: 1, frame, sill: false, lit: true }); };
/** Letters without a board behind them. */
export const letters = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, fg: string, o: { font?: string; weight?: number; italic?: boolean; glow?: boolean } = {}) => p.board(w, h, (c, q, r) => { c.clearRect(0, 0, q, r); write(c, t, q / 2, r / 2, q * 0.97, r * 0.95, fg, { weight: 800, ...o }); }, x, y, z, { on: true, cut: true, px: Math.min(120, 700 / w), key: `l ${t}` });
/** A light in an outline of tubes. */
export const tubes = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, color: string) => p.board(w, h, (c, q, r) => { glow(c, 0, 0, q, r, '#17191b'); write(c, t, q / 2, r / 2, q * 0.9, r * 0.7, color, { lit: true }); }, x, y, z, { on: true, px: 100 });
/** Lamps on bent arms over a sign. */
export function arms(S: Shape, y: number, a: number, b: number, n: number) { for (let i = 0; i < n; i++) { const z = a + ((b - a) * (i + 0.5)) / n; S.beam([0, y, z], [0.62, y + 0.22, z], 0.04, BLACK); S.beam([0.6, y + 0.24, z], [0.74, y - 0.02, z], 0.13, BLACK); S.quad([0.66, y - 0.05, z + 0.08], [0.66, y - 0.05, z - 0.08], [0.82, y - 0.03, z - 0.08], [0.82, y - 0.03, z + 0.08], 0xffe7bd, M.LAMP, true); } }
/** Pieces standing on the edge of the roof: from, to, how high over it. */
const steps = (S: Shape, h: number, list: [number, number, number][], c: number, cap: number, m: number = B) => { for (const [a, b, u] of list) { S.box(-0.12, h + u / 2, (a + b) / 2, 0.26, u, b - a, c, m, 'b'); S.box(-0.12, h + u + 0.05, (a + b) / 2, 0.38, 0.11, b - a + 0.1, cap, CUT); } };
/** Tables under umbrellas on a roof. */
function tables(p: Place, at: [number, number][], y: number, cloth: number) { const S = p.frame().draw; for (const [x, z] of at) { S.cyl(x, z, y, y + 0.72, 0.05, 0.05, 6, BLACK); S.cyl(x, z, y + 0.7, y + 0.76, 0.55, 0.55, 10, 0x7a5a3c); S.beam([x, y + 0.7, z], [x, y + 2.5, z], 0.05, 0xd9d2c0); S.cyl(x, z, y + 2.05, y + 2.65, 1.35, 0.05, 8, cloth, M.FABRIC, false); } }
/** Middle and direction of the wall from a to b, seen from its place. */
export const on = (p: Place, a: XZ, b: XZ, d = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: XZ = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], [x, , z] = p.local((a[0] + b[0]) / 2 + n[0] * d, 0, (a[1] + b[1]) / 2 + n[1] * d), [u, , v] = p.local((a[0] + b[0]) / 2 + n[0] * (d + 1), 0, (a[1] + b[1]) / 2 + n[1] * (d + 1)); p.frame(x, 0, z, Math.atan2(-(v - z), u - x)); return l; };

// ------------------------------------------------------------ west side ----
/** Pizza under a glass roof, from the ruins of a brick hall: rusted steel around a picture, boards, glass, trusses one sees from the street. */
function camper(k: Kit) {
  const a: XZ = [-401.84, -2771.56], b: XZ = [-409.63, -2783.62], h = 6, H = house(k, { ring: [[-441.78, -2765.44], [-434.36, -2752.12], a, b], y: 8.5, h, wall: 0x7c5a48, side: 0x94735e, to: W, parapet: 0.25, coping: 0x4a3a30 }, (S, l, _, p) => {
    face(S, l, -1, h, 0x2b2725, 0); const m = -0.6; open(p, -l / 2 + 0.5, m, 0.9, 3.3, WOOD, 4, 5); S.box(0.1, 0.45, (m - l / 2) / 2, 0.24, 1, m + l / 2, 0xa87848, M.BOARDS, 'k'); S.box(0.16, 3.6, (m - l / 2) / 2, 0.3, 0.34, m + l / 2, 0x8a5f38, M.BOARDS, 'k'); open(p, -l / 2 + 0.5, m, 3.95, 5.7, 0x3a332e, 8, 5);
    const c = (m + l / 2) / 2, w = l / 2 - m; for (const [y, z, u, v] of [[5.75, c, 0.5, w], [2.9, m + 0.25, 6, 0.5], [2.9, l / 2 - 0.25, 6, 0.5]]) S.box(0.3, y, z, 0.6, u, v, 0x5c3826, 0, 'k'); S.box(0.2, 0.9, c, 0.3, 1.9, w - 1, 0xb98a52, M.BOARDS, 'k');
    p.board(w - 1.5, 3.1, (q, X, Y) => { box(q, 0, 0, X, Y, '#cfd6d4'); for (let i = 0; i < 34; i++) for (let j = 0; j < 18; j++) { const d = Math.hypot((i - 17) / 1.7, j - 9), t = d < 6.4 ? (d > 5.4 ? '#b9713a' : (i * 7 + j * 11) % 13 < 2 ? '#b3301f' : '#e3b34f') : ['#c9d1cf', '#d9dedb', '#b9c4c3'][(i * 5 + j * 3) % 3]; box(q, (X * i) / 34 + 1, (Y * j) / 18 + 1, X / 34 - 1.5, Y / 18 - 1.5, t); } }, 0.36, 3.65, c, { on: true, px: 64 });
    tubes(p, 'PIZZA', 0.2, 3.62, m - 3.4, 2, 0.3, '#ff5a4a');
  });
  // The glass roof on its frame, ridge from the street to the back.
  const p = H.p, l = on(p, a, b), S = p.draw, T = p.thin, D = 26, r = 9.1, e = 6.1; for (const s of [1, -1]) { for (let i = 0; i < 8; i++) { const x0 = -(D * i) / 8, x1 = -(D * (i + 1)) / 8; T.quad([x0, e, (s * l) / 2], [x1, e, (s * l) / 2], [x1, r, 0], [x0, r, 0], 0xa9bcc2, M.GLASS); S.beam([x0, e, (s * l) / 2], [x0, r + 0.04, 0], 0.12, 0x33302d); } S.beam([0, e, (s * l) / 2], [-D, e, (s * l) / 2], 0.18, 0x33302d); }
  S.beam([0, r, 0], [-D, r, 0], 0.16, 0x33302d); T.quad([0, e, l / 2], [0, e, -l / 2], [0, r, 0], [0, r, 0], 0xb4c4c8, M.GLASS); for (let i = 1; i < 10; i++) { const z = -l / 2 + (l * i) / 10; S.beam([0.04, e, z], [0.04, r - (Math.abs(z) / (l / 2)) * (r - e), z], 0.08, 0x33302d); } S.beam([0.03, e, l / 2], [0.03, e, -l / 2], 0.2, 0x33302d); p.slopes([0, 0].map(() => 0) as XZ, [-D, 0], l / 2, e, r);
}
/** 3462, the Country Club: two storeys of olive brick, a gilded cornice, a bay upstairs, dark wood below. */
function club(k: Kit) {
  const a: XZ = [-409.63, -2783.62], b: XZ = [-413.18, -2790.21], wall = 0x9b8c58, gold = 0xb8963a, h = 7.6;
  const H = house(k, { ring: [[-444.59, -2769.73], [-441.78, -2765.44], a, b], y: 8.5, h, wall, to: W, coping: gold }, (S, l, _, p) => {
    face(S, l, -1, h, wall); S.box(0.16, h - 0.2, 0, 0.5, 0.26, l + 0.1, gold, 0, 'k'); S.box(0.08, h - 0.62, 0, 0.26, 0.3, l + 0.06, gold, 0, 'k'); for (let i = 0; i < 14; i++) S.box(0.2, h - 0.46, -l / 2 + (l * (i + 0.5)) / 14, 0.3, 0.3, 0.16, 0x8a7030, 0, 'k');
    win(S, 0, 4.5, -2.3, 1.05, 1.7, { cols: 1, rows: 2, trim: gold, frame: DARK, head: 0.34 }); face(S, l, -1, 3.75, BLACK, M.BOARDS, 0.02); open(p, 0.7, l / 2 - 0.5, 0.85, 2.9, 0x3a2a1c, 5, 2); open(p, -l / 2 + 0.5, -1.1, 0.85, 2.9, 0x3a2a1c, 6, 2); doorway(S, -0.2, 1.1, 2.6, 0x3a2a1c);
    S.box(0.14, 3.45, 0, 0.3, 0.86, l - 0.1, BLACK, 0, 'k'); letters(p, 'Country Club', 0.31, 3.46, 0, 5, 0.78, '#e6bd55', { font: SERIF, italic: true, weight: 700 }); S.box(0.24, 3.94, 0, 0.5, 0.12, l, gold, 0, 'k');
  });
  bay(H.p, a, b, 0.05, 0.52, 0.85, 4.05, 7, wall, (S, l, i) => { win(S, 0, 4.7, 0, i === 1 ? 1.5 : 0.62, 1.6, { cols: i === 1 ? 2 : 1, rows: 2, trim: gold, frame: DARK, lit: i === 1 }); S.box(0.06, 4.35, 0, 0.12, 0.12, l, gold, 0, 'k'); }, { cap: gold });
}
/** 3464: four storeys painted black, a bay of black metal over three of them, the narrow part dark red with grey stone. */
function black(k: Kit) {
  const a: XZ = [-414.06, -2790.4], b: XZ = [-417.12, -2796.15], h = 14.6, H = house(k, { ring: [[-439.39, -2783.13], [-435.87, -2777.16], a, b], y: 8.5, h, wall: 0x37332f, side: 0x77685a, to: W, coping: 0x2a2725 }, (S, l, _, p) => {
    face(S, l, -1, h, 0x3b3733); face(S, l, 4, h, 0x6a3b32, B, 0.02, -l / 2, -0.75); S.box(0.14, h - 0.3, 0, 0.46, 0.5, l + 0.1, 0x26231f, 0, 'k'); for (const y of [4.9, 8, 11.1]) { win(S, 0.02, y, -2, 0.95, 1.75, { cols: 1, rows: 2, trim: 0x8b8a84, frame: BLACK, head: 0.3 }); S.box(0.05, y - 0.42, -2, 0.12, 0.18, 2.4, 0x77756f, CUT, 'k'); }
    face(S, l, -1, 3.8, BLACK, 0, 0.03); S.box(0.16, 3.7, 0, 0.36, 0.4, l + 0.06, 0x2c2a28, 0, 'k'); open(p, 0.3, l / 2 - 0.5, 0.8, 3, 0x5e2f2a, 7, 2); open(p, -1.6, -0.2, 0.8, 3, 0x5e2f2a, 9, 1); doorway(S, -l / 2 + 0.95, 1, 2.6, 0x5e2f2a);
  });
  bay(H.p, a, b, 0.05, 0.58, 0.95, 4.2, 13.4, 0x26282a, (S, l, i) => { for (const y of [4.95, 8.05, 11.15]) { win(S, 0, y, 0, i === 1 ? 1.3 : 0.6, 1.6, { cols: i === 1 ? 2 : 1, rows: 2, trim: 0x34373a, frame: BLACK, lit: rnd(y + i) > 0.5 }); S.box(0.05, y - 0.7, 0, 0.12, 0.5, l * 0.9, 0x31353a, 0, 'k'); } }, { code: 0, cap: 0x222426 });
}
/** 3466: one long storey, grey paint, a parapet in steps with a black edge, lamps on arms over the name. */
function hacienda(k: Kit) {
  const grey = 0x76848b; house(k, { ring: [[-447.34, -2796.71], [-439.45, -2783.53], [-417.18, -2796.77], [-425.06, -2809.94]], y: 8.5, h: 4.9, wall: grey, side: 0x8a8278, to: W, parapet: 0.5, coping: BLACK }, (S, l, _, p) => {
    face(S, l, -1, 4.9, grey, CUT); steps(S, 4.9, [[-l / 2, l / 2, 0.35], [-l / 2 + 2, l / 2 - 2, 0.75], [-l / 2 + 4.6, l / 2 - 4.6, 1.2]], grey, BLACK, CUT); face(S, l, -1, 0.7, 0x3a3e41, CUT, 0.02);
    for (const [a, b] of [[4, 7], [0.8, 3.2], [-3, -0.4], [-7, -4.6]]) open(p, a, b, 0.7, 3, BLACK, a + 9); doorway(S, -3.75, 1, 2.8); arms(S, 5, -4.6, 4.6, 8); S.box(0.1, 4.1, 0.4, 0.2, 1.1, 7.6, 0x2b221d, 0, 'k'); letters(p, 'Hacienda', 0.22, 4.1, 0.6, 5.6, 0.95, '#f0dfc0', { font: SERIF, italic: true });
    for (const s of [1, -1]) { S.tube([[0.2, 4.1, 0.4 + s * 3.3], [0.24, 4.1, 0.4 + s * 3.3]], [0.36, 0.36], 10, 0xc9793e); } tubes(p, 'TACOS', 0.1, 2.5, 5.5, 1.2, 0.34, '#ff8a4a');
  });
}
/** 3472: three storeys of red brick between white glazed corners, battlements on top. */
function battlements(k: Kit) {
  const red = 0x99402e, white = 0xe4dfd2, h = 10.9; house(k, { ring: [[-450.87, -2803], [-447.87, -2797.95], [-425.97, -2810.88], [-429.13, -2816.24]], y: 8.5, h, wall: red, side: 0x9c8570, to: W, coping: white }, (S, l, _, p) => {
    face(S, l, -1, h, red); for (const s of [1, -1]) for (let i = 0; i < 17; i++) S.box(0.04, 3.9 + i * 0.41, s * (l / 2 - (i % 2 ? 0.2 : 0.3)), 0.1, 0.36, i % 2 ? 0.4 : 0.6, white, CUT, 'k');
    for (const y of [4.3, 7.5]) { win(S, 0, y + 0.2, 1.05, 2, 1.8, { cols: 2, rows: 2, trim: white, frame: DARK, head: 0.26, lit: y < 5 }); win(S, 0, y + 0.2, -1.65, 0.95, 1.8, { cols: 1, rows: 2, trim: white, frame: DARK, head: 0.26 }); S.box(0.05, y + 2.62, 1.05, 0.12, 0.26, 1.6, white, CUT, 'k'); S.box(0.05, y + 2.62, -1.65, 0.12, 0.26, 0.8, white, CUT, 'k'); }
    S.box(0.06, h - 0.5, 0, 0.16, 0.2, l, white, CUT, 'k'); steps(S, h, [[-l / 2, -l / 2 + 0.9, 0.9], [-l / 2 + 1.5, -l / 2 + 2, 0.4], [-0.7, 0.7, 1], [l / 2 - 2, l / 2 - 1.5, 0.4], [l / 2 - 0.9, l / 2, 0.9]], white, white, CUT);
    face(S, l, -1, 3.7, white, CUT, 0.03); open(p, -0.6, l / 2 - 0.55, 0.75, 2.6, BLACK, 3, 2); doorway(S, -1.5, 1.1, 2.6); S.box(0.1, 0.35, 1, 0.2, 0.6, 3.4, 0x26352c, 0, 'k'); S.box(0.1, 3.2, 0.2, 0.2, 0.8, l - 1, BLACK, 0, 'k');
    p.board(4.2, 0.72, (c, q, r) => { c.clearRect(0, 0, q, r); write(c, 'SANDWICHES', q / 2, r / 2, q * 0.98, r * 0.9, '#f2c23a'); }, 0.22, 3.2, 0.2, { on: true, cut: true, px: 110 }); tubes(p, 'COLD BEER', 0.1, 2.3, 1.7, 1.3, 0.34, '#4fb0ff');
  });
}
/** 3474: brown brick with a cream band and battlements, open counters under a row of lamps, a slanting sign. */
function counters(k: Kit) {
  const wall = 0x96794e, cream = 0xd9cdae, h = 10.4; house(k, { ring: [[-452.96, -2809.42], [-448.42, -2805.43], [-429.12, -2817.01], [-433.03, -2823.29]], y: 8.5, h, wall, side: 0xa08a72, to: W, coping: cream }, (S, l, _, p) => {
    face(S, l, -1, h, wall); for (const y of [4.4, 7.4]) { win(S, 0, y + 0.1, 1.9, 1.9, 1.75, { cols: 2, rows: 2, trim: cream, frame: BLACK, sill: true, lit: y > 5 }); win(S, 0, y + 0.1, -1.55, 2.5, 1.75, { cols: 3, rows: 2, trim: cream, frame: BLACK }); }
    for (const z of [1.9, -1.55]) S.quad([0.03, 6.72, z], [0.03, 7, z - 0.24], [0.03, 7.28, z], [0.03, 7, z + 0.24], cream, CUT); S.box(0.06, h - 0.55, 0, 0.14, 0.16, l, cream, CUT, 'k'); steps(S, h, [[-l / 2, -l / 2 + 0.6, 0.8], [-1.9, -1.2, 0.5], [-0.35, 0.35, 0.8], [1.2, 1.9, 0.5], [l / 2 - 0.6, l / 2, 0.8]], wall, cream);
    S.box(0.1, 3.6, 0, 0.24, 0.62, l, cream, CUT, 'k'); arms(S, 3.75, -l / 2 + 0.6, l / 2 - 0.6, 6); for (const s of [1, -1]) S.box(0.08, 1.6, s * (l / 2 - 0.2), 0.2, 3.4, 0.4, cream, CUT, 'k'); face(S, l, -1, 3.3, BLACK, 0, 0.02, -l / 2 + 0.4, l / 2 - 0.4); doorway(S, 2.55, 1.1, 2.5); open(p, -l / 2 + 0.6, 1.5, 1.1, 2.7, BLACK, 5, 3); S.box(0.3, 1.02, -1, 0.5, 0.08, 4.8, WOOD, M.BOARDS);
    S.beam([0, 6.4, -l / 2 + 0.6], [1.3, 6.4, -l / 2 + 0.6], 0.06, BLACK); for (const s of [1, -1]) p.board(1.1, 2.1, (c, q, r) => { box(c, 0, 0, q, r, '#c9cf3c'); c.save(); c.translate(q / 2, r / 2); c.rotate(-Math.PI / 2); write(c, 'GRILLED CHEESE', 0, 0, r * 0.9, q * 0.36, '#22241c', { lit: true }); c.restore(); }, 0.75, 5.3, -l / 2 + 0.6 + s * 0.05, { on: true, a: (-s * Math.PI) / 2, key: 'cheese', px: 90 });
  });
  paintedWall(k.wall(-433.03, -2823.29, -452.96, -2809.42, 8.5), { seed: 5, text: ['LAKE EFFECT', 'ALE', 'COLD SINCE NOVEMBER'], w: 9, h: 4.2, y: 7.6, z: 3 });
}
/** 3478, on the corner of Cornelia: a white roadhouse one storey high with a small tower, a painted shield, tables behind a rail. */
function roadhouse(k: Kit) {
  const white = 0xe6e2d6, a: XZ = [-438.55, -2819.68], b: XZ = [-442.76, -2826.41], c: XZ = [-469.41, -2810.16], h = 4.2, H = house(k, { ring: [c, [-465.5, -2803.58], [-444.2, -2816.3], [-448.41, -2823]], y: 8.35, h, wall: white, side: 0xcfc8b8, to: [W, [-0.52, -0.85]], parapet: 0.4, coping: 0x5c6a70 }, (S, l, i, p) => {
    face(S, l, -1, h, white, CUT); const n = Math.round(l / 3.4); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (l > 15 && j === n - 2) doorway(S, z, 1.7, 2.5); else open(p, z - 0.95, z + 0.95, 0.9, 2.7, BLACK, j + i); } if (l < 15) return;
    p.board(3.2, 1.9, (q, X, Y) => { q.clearRect(0, 0, X, Y); q.fillStyle = '#2b6f86'; q.beginPath(); q.moveTo(0, Y * 0.36); q.lineTo(X * 0.74, Y * 0.36); q.lineTo(X * 0.74, Y * 0.12); q.lineTo(X, Y * 0.5); q.lineTo(X * 0.74, Y * 0.88); q.lineTo(X * 0.74, Y * 0.64); q.lineTo(0, Y * 0.64); q.fill(); q.fillStyle = '#e7802f'; q.beginPath(); q.arc(X * 0.4, Y * 0.5, Y * 0.36, 0, 7); q.fill(); write(q, '66', X * 0.4, Y * 0.5, Y * 0.6, Y * 0.5, '#fdf6e6'); }, 0.03, 2, l / 2 - 3.5 - l / n, { on: true, cut: true, px: 60 }); arms(S, 3.6, -l / 2 + 1, l / 2 - 1, 7); });
  // The porch toward Clark Street under a white beam, the tower with its hipped roof, a rail around the tables.
  const p = H.p, L = on(p, a, b), S = p.draw; for (const [x, z] of [[-0.3, L / 2 - 0.2], [-0.3, 0], [-0.3, -L / 2 + 0.2]]) { S.box(x, 1.7, z, 0.26, 3.4, 0.26, white); p.bump(x - 0.13, x + 0.13, z - 0.13, z + 0.13, -0.5, 3.4); } S.box(-3.3, 3.5, 0, 6.4, 0.34, L + 0.2, white, CUT); p.bump(-6.5, -0.1, -L / 2, L / 2, 3.3, 3.7); letters(p, 'ROADHOUSE', -0.05, 3.5, 0, 4, 0.3, '#2b6f86');
  for (const h2 of [0.45, 0.95]) S.beam([-0.3, h2, L / 2], [-0.3, h2, -L / 2 + 1.7], 0.05, BLACK); { const [x0, , z0] = p.local(...at3(a, b, 0.02)), [x1, , z1] = p.local(...at3(a, b, 0.76)); p.fence(x0, z0, x1, z1, -0.3, 1); }
  for (const [x, z] of [[-1.9, 2], [-1.9, -0.6], [-4.4, 2], [-4.4, -1]]) { S.cyl(x, z, 0, 0.72, 0.05, 0.05, 6, BLACK); S.cyl(x, z, 0.7, 0.77, 0.5, 0.5, 10, WOOD); }
  { const q = 1.35, x = -7.6, z = L / 2 - 1.8, y = 6.1; S.box(x, 5, z, q * 2, 2.4, q * 2, white, CUT, 'b'); for (const [i, t] of [[0, 0], [1, 0], [2, 0], [3, 0]]) { const u = (n: number): number[] => { const e = (n * Math.PI) / 2 + Math.PI / 4, r = (q + 0.3) * Math.SQRT2; return [x + Math.cos(e) * r, y, z - Math.sin(e) * r]; }; S.quad(u(i - 1), u(i), [x, y + 1.3 + t, z], [x, y + 1.3 + t, z], 0x7f929b, M.SHINGLE); } win(S, x + q, 4.6, z, 1, 0.9, { cols: 2, rows: 1, frame: BLACK, trim: 0xb9b2a2 }); }
}
const at3 = (a: XZ, b: XZ, t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t];
/** 3500: the chicken place of 2023 with its own parking: tan brick, dark metal roofs over the doors, red umbrellas along Cornelia. */
function chicken(k: Kit) {
  const tan = 0xb59a78, H = house(k, { ring: [[-472.59, -2851.07], [-464.55, -2837.22], [-447.3, -2847.44], [-455.84, -2861.07]], y: 8.4, h: 5.5, wall: tan, side: tan, to: [W, [0.51, 0.86], [-0.86, 0.51]], parapet: 0.8, coping: 0x3a3632 }, (S, l, i, p) => {
    face(S, l, -1, 5.5, tan); face(S, l, -1, 0.7, 0x5b4a3e, B, 0.02); S.box(0.06, 4.5, 0, 0.16, 0.9, l, 0x6e5a4a, B, 'k'); const n = Math.round(l / 3.6), w = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); if (j === n >> 1) doorway(S, z, 1.8, 2.7, 0x33302d); else open(p, z - w / 2 + 0.5, z + w / 2 - 0.5, 0.75, 3.1, 0x33302d, j + i, 2); }
    S.box(0.65, 3.45, 0, 1.3, 0.2, l - 1.6, 0x33302d, 0, 'k'); if (i < 3 && l > 14) letters(p, 'CHICKEN SANDWICHES', 0.16, 4.5, 0, 6.6, 0.72, '#c8202f', { italic: true });
  });
  const p = H.p, S = p.frame().draw; for (let i = 0; i < 5; i++) { const [x, , z] = p.local(-461.5 + i * 3, 0, -2836.6 - i * 1.78), g = p.under(x, z); S.cyl(x, z, g, g + 0.72, 0.05, 0.05, 6, BLACK); S.cyl(x, z, g + 0.7, g + 0.76, 0.5, 0.5, 10, 0x8d8a84); S.beam([x, g + 0.7, z], [x, g + 2.5, z], 0.05, 0xd9d2c0); S.cyl(x, z, g + 2.05, g + 2.6, 1.25, 0.05, 8, 0xc8372c, M.FABRIC, false); p.post(x, z, 0.4, g - 0.2, g + 0.8); }
}
/** 3506, the smokehouse: brick piers and windows with crossed timbers, one third red metal, a deck with a sign like a water tank on the roof. */
function smokehouse(k: Kit) {
  const tan = 0x8d7c64, red = 0x8a3426, h = 8.6, a: XZ = [-455.72, -2861.94], b: XZ = [-471.65, -2887.88], H = house(k, { ring: [[-503.06, -2868.73], [-487.11, -2842.78], a, b], y: 8.4, h, wall: tan, side: 0x8f7d69, to: W, parapet: 0.5, coping: 0x5a5148, roof: 0x8a6b4c }, (S, l, _, p) => {
    const m = -l / 2 + 9.4; face(S, l, -1, h, tan, B, 0, m, l / 2); face(S, l, -1, h, red, M.CORRUGATED, 0.04, -l / 2, m); const crossed = (z0: number, z1: number, n: number) => { open(p, z0, z1, 4.9, 7.3, 0x3f352c, z0 + 20, n); const w = (z1 - z0) / n; for (let j = 0; j < n; j++) for (const s of [1, -1]) S.beam([0.14, 4.9, z0 + w * (j + (s > 0 ? 0 : 1))], [0.14, 7.3, z0 + w * (j + (s > 0 ? 1 : 0))], 0.16, 0x5f4e3e, M.BOARDS); };
    const P = [l / 2 - 0.45, l / 2 - 5.2, l / 2 - 14.6, l / 2 - 17.6, m + 0.45]; for (const z of P) S.box(0.14, h / 2, z, 0.34, h, 0.9, 0x9a8970, B, 'kb'); for (const y of [4.3, 7.75]) S.box(0.1, y, (m + l / 2) / 2, 0.26, 0.5, l / 2 - m, 0x9c8f7c, CUT, 'k');
    for (let i = 0; i < 4; i++) { const z1 = P[i] - 0.6, z0 = P[i + 1] + 0.6; if (i !== 3) crossed(z0, z1, Math.max(1, Math.round((z1 - z0) / 2.7))); if (i === 0) { face(S, 0, -0.5, 4, red, M.BOARDS, 0.03, z0, z1); doorway(S, (z0 + z1) / 2, 1.8, 2.6, 0x5e241b); } else if (i === 3) { doorway(S, (z0 + z1) / 2, 1.5, 2.6); } else { open(p, z0, z1, 1, 3.7, 0x2f2a26, i + 3); S.box(0.12, 0.45, (z0 + z1) / 2, 0.26, 1.1, z1 - z0, 0x5f4e3e, M.BOARDS, 'k'); } }
    { const z = (P[3] + P[4]) / 2, w = P[3] - P[4] - 1; p.board(w, 1.7, (c, X, Y) => { box(c, 0, 0, X, Y, '#17181a'); write(c, 'OLD CROW', X / 2, Y * 0.5, X * 0.86, Y * 0.36, '#f1ede2', { lit: true }); }, 0.12, 5.9, z, { on: true, px: 80 }); }
    crossed(-l / 2 + 1.6, m - 1.4, 3); open(p, -l / 2 + 0.7, m - 0.7, 0.95, 3.5, 0x4a1c14, 13, 5); S.box(0.16, 4.2, (m - l / 2) / 2, 0.36, 0.3, 9, 0x3a322b, M.BOARDS, 'k'); p.board(5.4, 0.8, (c, X, Y) => { box(c, 0, 0, X, Y, '#4a3a30'); write(c, 'SMOKEHOUSE', X / 2, Y / 2, X * 0.94, Y * 0.76, '#c9a27a', { lit: true }); }, 0.1, 8, (m - l / 2) / 2, { on: true, px: 80 });
  });
  const p = H.p, T = H.T; on(p, a, b); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), S = p.draw; iron(S, -0.4, -l / 2 + 0.4, l / 2 - 0.4, T, 1.1); S.box(-2, T + 1.7, -2.6, 2.6, 2.4, 3.4, 0xe9e4d6, 0, 'b'); for (const [x, z] of [[-3.1, -4.1], [-0.9, -4.1], [-3.1, -1.1], [-0.9, -1.1]]) S.box(x, T + 0.25, z, 0.14, 0.6, 0.14, BLACK);
  p.board(3.2, 2.1, (c, X, Y) => { box(c, 0, 0, X, Y, '#e9e4d6'); for (const [t, y] of [['EAT', 0.28], ['BBQ', 0.7]] as const) write(c, t, X / 2, Y * y, X * 0.7, Y * 0.36, '#6b6154', { lit: true }); }, -0.68, T + 1.7, -2.6, { on: true, px: 70 }); S.cyl(-2, -2.6, T + 2.9, T + 3.5, 0.3, 0.3, 10, 0x8d9294); S.ball(-2, T + 3.8, -2.6, 0.55, 0.45, 0.55, 10, 0xa9aeb0, M.GLOSS);
  for (let i = 0; i < 7; i++) S.beam([-0.8, T + 2.5, l / 2 - 1 - i * 0.7], [-3.8, T + 3.5, l / 2 - 1 - i * 0.7], 0.09, 0xcfc8b2); for (const z of [l / 2 - 0.9, l / 2 - 5.3]) { S.beam([-0.8, T, z], [-0.8, T + 2.5, z], 0.12, 0xcfc8b2); S.beam([-3.8, T, z], [-3.8, T + 3.5, z], 0.12, 0xcfc8b2); S.beam([-0.8, T + 2.5, z], [-3.8, T + 3.5, z], 0.12, 0xcfc8b2); }
}
/** 3516, Merkle's: a narrow house of orange brown brick, cream blocks along the windows, a black front with gilded letters. */
function merkles(k: Kit) {
  const wall = 0x9a5a3a, cream = 0xd9cfb0, h = 10.8; house(k, { ring: [[-507.88, -2874.38], [-504.15, -2868.2], [-471.65, -2887.88], [-475.81, -2894.59]], y: 8.45, h, wall, side: 0xa58c74, to: W, parapet: 0.6, coping: 0x4a3b30 }, (S, l, _, p) => {
    face(S, l, -1, h, wall); for (const y of [4.5, 7.7]) { win(S, 0, y + 0.1, 1.5, 2.3, 1.9, { cols: 3, rows: 2, trim: cream, frame: 0xe9e4d4, lit: y > 6 }); for (const z of [-1.2, -2.6]) win(S, 0, y + 0.1, z, 0.95, 1.9, { cols: 1, rows: 2, trim: cream, frame: 0xe9e4d4 }); for (const [z, i0] of [[2.95, 0], [0.05, 1], [-0.5, 0], [-3.3, 1]]) for (let i = 0; i < 5; i++) S.box(0.04, y + 0.25 + i * 0.4, z + (i % 2 === i0 ? 0.05 : -0.05), 0.1, 0.34, i % 2 ? 0.34 : 0.22, cream, CUT, 'k'); }
    S.box(0.1, h - 0.2, 0, 0.3, 0.3, l + 0.1, 0x5a4232, 0, 'k'); face(S, l, -1, 3.9, 0x2a211b, M.BOARDS, 0.03); open(p, 0.4, l / 2 - 0.6, 0.8, 2.9, 0x3b2c20, 8, 2); open(p, -1.9, -0.9, 0.8, 2.9, 0x3b2c20, 9, 1); doorway(S, -0.2, 1, 2.7, 0x3b2c20); doorway(S, -l / 2 + 0.9, 0.95, 2.7, 0x7a2b22);
    S.box(0.14, 3.65, 0, 0.32, 0.72, l - 0.2, BLACK, 0, 'k'); letters(p, 'MERKLE’S', 0.32, 3.65, 0.2, 4.6, 0.6, '#e2b64a', { font: SERIF, weight: 700 }); S.box(0.26, 4.06, 0, 0.56, 0.1, l, 0x6a4f33, 0, 'k'); S.beam([0, 5.2, -l / 2 + 0.3], [1.2, 5.6, -l / 2 + 0.3], 0.05, BLACK); p.thin.quad([0.35, 4.3, -l / 2 + 0.3], [1.1, 4.3, -l / 2 + 0.3], [1.15, 5.55, -l / 2 + 0.3], [0.35, 5.3, -l / 2 + 0.3], 0xd9a92e, M.FABRIC);
  });
}
/** 3518, the cantina: a white front with three wide doors that roll up, an arch over the middle one, a green wall and a deck above. */
function cantina(k: Kit) {
  const white = 0xe9e6de, a: XZ = [-475.81, -2894.59], b: XZ = [-483.24, -2906.96], h = 5.2, H = house(k, { ring: [[-515.7, -2887.37], [-507.88, -2874.38], a, b], y: 8.45, h, wall: white, side: 0xa8957e, to: W, parapet: 0.3, coping: white, roof: 0x8a6b4c }, (S, l, _, p) => {
    face(S, l, -1, h, white, CUT); const w = 3.2; for (const z of [4.6, 0, -4.6]) { open(p, z - w / 2, z + w / 2, 0.15, 3, BLACK, z + 7, 3); for (const y of [0.9, 1.7, 2.4]) S.box(0.09, y, z, 0.06, 0.06, w, BLACK, 0, 'k'); } for (const z of [6.9, 2.3, -2.3, -6.9]) S.box(0.1, h / 2, z, 0.26, h, 0.55, white, CUT, 'kb');
    { const N = 10, r = 2.4; for (let i = 0; i < N; i++) { const q = (t: number) => [Math.cos((Math.PI * t) / N) * r, h - 0.4 + Math.sin((Math.PI * t) / N) * 1.25]; const [z0, y0] = q(i), [z1, y1] = q(i + 1); S.quad([0.12, h - 0.5, z0], [0.12, h - 0.5, z1], [0.12, y1, z1], [0.12, y0, z0], white, CUT); S.beam([0.06, y0 + 0.05, z0], [0.06, y1 + 0.05, z1], 0.24, 0xd8d3c6, CUT); } }
    p.board(4.2, 0.8, (c, X, Y) => { c.clearRect(0, 0, X, Y); write(c, 'Cantina', X / 2, Y / 2, X * 0.9, Y * 0.95, '#d22a2f', { font: SERIF, italic: true }); }, 0.27, 4.3, 0, { on: true, cut: true, px: 110 }); for (const s of [1, -1]) p.board(2.8, 1, (c, X, Y) => { const g = c.createLinearGradient(0, 0, X, 0); g.addColorStop(0, '#b0327a'); g.addColorStop(1, '#3b5fb0'); c.fillStyle = g; c.fillRect(0, 0, X, Y); glow(c, X * 0.03, Y * 0.06, X * 0.94, Y * 0.88, '#5a3f8a'); write(c, 'TACOS AND MORE', X / 2, Y / 2, X * 0.8, Y * 0.36, '#ffffff', { lit: true }); }, 0.1, 3.95, s * 4.6, { on: true, key: 'cant', px: 70 });
    for (const z of [2.3, -2.3, 6.9, -6.9]) { S.ball(0.42, 3.15, z, 0.3, 0.3, 0.3, 7, 0x4f8442, M.FOLIAGE); S.beam([0.1, 3.9, z], [0.42, 3.4, z], 0.03, BLACK); for (let i = 0; i < 4; i++) S.ball(0.42 + Math.cos(i * 1.6) * 0.24, 3.05 + (i % 2) * 0.16, z + Math.sin(i * 1.6) * 0.24, 0.07, 0.07, 0.07, 4, [0xd8443c, 0xe9c23f][i % 2]); }
  });
  const p = H.p, T = H.T; const l = on(p, a, b), S = p.draw; S.box(-0.5, T + 1.45, 0, 0.3, 2.9, l - 0.2, 0x3f6b35, M.IVY, 'b'); iron(S, -0.4, -l / 2 + 0.2, l / 2 - 0.2, T + 2.9, 0.7, 0xd8dcdc); p.bump(-0.65, -0.35, -l / 2, l / 2, T, T + 3.5); for (let i = 0; i < 6; i++) S.ball(-0.3, T + 2.6, -l / 2 + (l * (i + 0.5)) / 6, 0.1, 0.1, 0.1, 6, 0x7fa0ff, M.LAMP); tables(p, [], T, 0);
}
/** 3524 to 3528, 1935: two tall storeys of cream stone, fluted piers that end in steps, a band of orange paint between them over the shop (street photo of 2024). The map has one outline for it and for the lower tavern of tan brick on the corner of Eddy, which stands beside it in the street pictures of 2022. */
function fluted(k: Kit) {
  const cream = 0xd8ceb4, pale = 0xe6dec8, h = 9.6; house(k, { ring: [[-523.1, -2899.6], [-515.7, -2887.37], [-483.24, -2906.96], [-490.7, -2919.4]], y: 8.3, h, wall: cream, side: 0xa8957e, code: M.STONE, to: [W], coping: pale }, (S, l, i, p) => {
    if (l < 3) { face(S, l, -1, h, cream, M.STONE); return; } face(S, l, -1, h, cream, M.STONE); const n = Math.round(l / 5), w = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); open(p, z - w / 2 + 0.75, z + w / 2 - 0.75, 0.6, 3.6, 0x6a6458, j + i * 7, 3, !i && z > 0 ? 'blinds' : 'cafe'); win(S, 0, 5.3, z, w - 1.7, 2.7, { cols: 2, rows: 3, trim: pale, frame: 0x5b564b, lit: (j + i) % 3 === 0, glass: 0x33424c }); S.box(0.04, 4.45, z, 0.1, 1.35, w - 1.5, 0xc98544, 0, 'k'); S.box(0.06, 8.6, z, 0.16, 0.4, w - 1.6, pale, CUT, 'k'); if (j === 1 && l < 26) doorway(S, z, 1.7, 2.8, 0x6a6458); }
    for (let j = 0; j <= n; j++) { const z = Math.max(-l / 2 + 0.4, Math.min(l / 2 - 0.4, -l / 2 + w * j)); S.box(0.14, h / 2 + 0.2, z, 0.36, h + 0.8, 0.9, cream, CUT, 'b'); S.box(0.2, h / 2 + 0.4, z, 0.36, h + 1.3, 0.42, pale, CUT, 'b'); for (const e of [0.12, -0.12]) S.quad([0.39, 0.8, z + e + 0.035], [0.39, 0.8, z + e - 0.035], [0.39, h + 0.6, z + e - 0.035], [0.39, h + 0.6, z + e + 0.035], 0xb5aa8e); }
  });
  const tan = 0xb9a284, dark = 0x34302d, H = 8;
  house(k, { ring: [[-529.12, -2909.55], [-523.1, -2899.6], [-490.7, -2919.4], [-496.05, -2928.33], [-498.04, -2928.35]], y: 8.3, h: H, wall: tan, side: 0x9d8a70, code: M.BRICK, to: [W, [-0.52, -0.85]], coping: dark }, (S, l, i, p) => {
    face(S, l, -1, H, tan, M.BRICK); S.box(0.2, H - 0.25, 0, 0.45, 0.5, l + 0.2, dark, 0, 'k'); S.box(0.08, 3.95, 0, 0.2, 0.45, l, dark, 0, 'k'); if (l < 3) return; const n = Math.max(3, Math.round(l / 3.6)), w = l / n;
    for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); win(S, 0, 4.85, z, 1.2, 1.9, { cols: 1, rows: 2, trim: 0x6a5a4a, frame: 0x2b2826, lit: (j + i) % 2 === 0 }); if (l < 13 || z > l / 2 - 9) open(p, z - w / 2 + 0.3, z + w / 2 - 0.3, 0.7, 3.4, dark, j + 40, 2, 'cafe'); }
  });
}
/** 3548: the beer garden under vines closed in 2026 and was torn down. A site fence, heaps, and a board with what comes. */
function site(k: Kit) {
  const a: XZ = [-521.2, -2968.6], b: XZ = [-534.2, -2991.2], p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.532), S = p.draw, T = p.thin, l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = 2.3, N = 8, at = (z: number, e: number) => [0, p.under(0, z) + e, z]; k.cast = 60;
  for (let i = 0; i <= N; i++) { const z = -l / 2 + (l * i) / N, m = z + l / N; S.beam(at(z, -0.2), at(z, h + 0.1), 0.07, 0x8b9296); if (i === N || i === 3) continue; S.beam(at(z, h), at(m, h), 0.045, 0x8b9296); T.quad(at(z, 0.08), at(m, 0.08), at(m, h - 0.05), at(z, h - 0.05), 0x2f5b45, M.FABRIC); p.fence(0, z, 0, m, -0.5, h); }
  { const z = 4.2, y = p.under(0, z) + 1.4; S.box(0.06, y, z, 0.06, 1.5, 3, 0xe9e6dd); p.board(2.9, 1.4, (c, X, Y) => { box(c, 0, 0, X, Y, '#f1ede2'); box(c, 0, 0, X, Y * 0.24, '#8a3426'); write(c, '3548 NORTH CLARK', X / 2, Y * 0.12, X * 0.9, Y * 0.13, '#f1ede2'); ['A BEER GARDEN GREW HERE.', 'THE SMOKEHOUSE MOVES IN,', 'TWO STORIES, FROM 2027.'].forEach((t, i) => write(c, t, X / 2, Y * (0.42 + i * 0.2), X * 0.88, Y * 0.13, '#2b2824')); }, 0.1, y, z, { px: 130 }); }
  for (const [x, z, r] of [[-5, 5, 1.5], [-7.5, -2, 1.9], [-4, -6, 1.1]]) { const g = p.under(x, z); S.ball(x, g - 0.1, z, r, r * 0.5, r * 0.9, 8, 0x8a6f5c, M.ROCK, 0); for (let i = 0; i < 8; i++) { const t = i * 2.4, e = r * (0.5 + 0.55 * ((i * 0.37) % 1)); S.box(x + Math.cos(t) * e, g + 0.08 + (r - e) * 0.32, z + Math.sin(t) * e, 0.34, 0.16, 0.2, i % 3 ? 0xa0553f : 0xc9bb9d, 0, 'b'); } p.post(x, z, r * 0.75, g - 0.5, g + r * 0.4); }
}

// ------------------------------------------------------------ east side ----
/** 3461 to 3465: three low shops, grey block with a red awning, and a blue one full of jerseys; a billboard stands on a frame behind them. */
function shops(k: Kit) {
  const grey = 0x99958a, A: XZ = [-399.78, -2807.32], C: XZ = [-395.88, -2800.9], D: XZ = [-391.86, -2794.28], F: XZ = [-388.05, -2788.03];
  house(k, { ring: [A, C, [-380.93, -2809.65], [-384.93, -2816.5]], y: 8.4, h: 5, wall: 0x2a5a9e, side: grey, to: E, parapet: 0.4, coping: 0x8a8f94 }, (S, l, _, p) => { face(S, l, -1, 5, 0x9aa0a4, CUT); S.box(0.16, 4, 0, 0.36, 1.7, l - 0.1, 0x2a5ea8, 0, 'k'); words(p, 'CAPS AND JERSEYS', 0.36, 4.2, 0, l - 1, 0.7, '#ffffff', '#2a5ea8'); words(p, 'TICKETS   PENNANTS   FLAGS', 0.36, 3.5, 0, l - 1.6, 0.3, '#ffffff', '#2a5ea8', { weight: 700 }); open(p, 0.5, l / 2 - 0.3, 0.4, 2.8, 0x6f757a, 3, 2, 'clothes'); open(p, -l / 2 + 0.3, -0.9, 0.4, 2.8, 0x6f757a, 4, 2, 'clothes'); doorway(S, -0.2, 1, 2.6, 0x6f757a); for (const s of [1, 0, -1]) { S.beam([0.3, 4.9, s * 2.6], [1.1, 6.1, s * 2.6], 0.04, 0xd8d8d4); p.thin.quad([0.85, 5.72, s * 2.6], [0.85, 5.1, s * 2.6 + 0.5], [1.08, 5.35, s * 2.6 + 0.5], [1.08, 6.05, s * 2.6], s ? 0xf1ede2 : 0x24478f, M.FABRIC); } });
  house(k, { ring: [C, D, [-378.98, -2801.92], [-380.93, -2809.65]], y: 8.4, h: 4.4, wall: grey, side: grey, code: CUT, to: E, parapet: 0.4, coping: 0x6e6b63 }, (S, l, _, p) => { face(S, l, -1, 4.4, grey, CUT); open(p, -l / 2 + 0.5, l / 2 - 2, 0.7, 2.7, BLACK, 2, 4); doorway(S, l / 2 - 1.1, 1, 2.6, 0x7a2622); canopy(p, 0.03, 0, l - 0.3, 2.85, 1.15, 0.8, 0xc4262c, 0.2, 0xa81f26); p.board(2, 0.62, (c, X, Y) => { box(c, 0, 0, X, Y, '#c4262c'); write(c, 'PIZZA', X / 2, Y / 2, X * 0.94, Y * 0.86, '#ffffff'); }, 0.66, 3.4, -l / 2 + 2, { on: true, lean: 0.96, px: 100 }); tubes(p, 'SLICE', 0.1, 2.2, 0.8, 1, 0.34, '#ff5a4a'); S.beam([-0.6, 4.4, 1.4], [-0.6, 6.9, 1.4], 0.08, BLACK); S.beam([-1.8, 4, 1.4], [-0.6, 6.6, 1.4], 0.06, BLACK); S.box(0.1, 5.9, 1.4, 1.3, 2.4, 0.34, 0x4a4450); });
  house(k, { ring: [D, F, [-377.18, -2794.79], [-378.98, -2801.92]], y: 8.4, h: 4.4, wall: grey, side: grey, code: CUT, to: [E, [0.51, 0.86]], parapet: 0.4, coping: 0x6e6b63 }, (S, l, i, p) => { face(S, l, -1, 4.4, grey, CUT); if (i) { p.board(l - 2, 2.8, (c, X, Y) => { box(c, 0, 0, X, Y, '#e9e1cc'); ['#2f6d8a', '#d8843a', '#c23a32', '#e9b93f'].forEach((q, j) => { c.fillStyle = q; c.beginPath(); c.arc(X * (0.16 + j * 0.23), Y * (0.55 + (j % 2) * 0.16), Y * 0.36, 0, 7); c.fill(); }); write(c, 'CLARK STREET', X / 2, Y * 0.2, X * 0.8, Y * 0.22, '#26323a'); }, 0.04, 2, 0, { on: true, px: 40 }); return; } open(p, -l / 2 + 0.4, 0.7, 0.8, 2.8, BLACK, 5, 3); open(p, 2, l / 2 - 0.4, 0.8, 2.8, BLACK, 6, 1); doorway(S, 1.3, 0.95, 2.6, 0x6f757a); S.box(0.12, 3.55, -0.4, 0.24, 0.8, l - 1.4, 0xe9e4d8, 0, 'k'); words(p, 'SHAWARMA', 0.25, 3.6, -0.4, l - 2, 0.6, '#b3262e', '#e9e4d8'); });
  { const p = k.at(-384.2, -2796.6, -2.2, 12.4), S = p.draw; S.box(0, 3.6, 0, 0.4, 4.6, 10, 0x4b4a47); for (const z of [-4, 0, 4]) { S.beam([-0.2, -0.4, z], [-0.2, 5.8, z], 0.2, 0x3a3937); S.beam([-2.6, -0.4, z], [-0.2, 4.6, z], 0.12, 0x3a3937); } p.board(9.6, 4.3, (c, X, Y) => { const g = c.createLinearGradient(0, 0, 0, Y); g.addColorStop(0, '#e58b4a'); g.addColorStop(1, '#6b3b6e'); c.fillStyle = g; c.fillRect(0, 0, X, Y); write(c, 'THE LAKE IS A MILE EAST', X / 2, Y * 0.42, X * 0.88, Y * 0.24, '#fff3d8', { lit: true }); write(c, 'IT DOES NOT CLOSE', X / 2, Y * 0.7, X * 0.6, Y * 0.14, '#fff3d8', { lit: true }); }, 0.22, 3.6, 0, { px: 40 }); }
}
/** 3469: the old house on the map is gone, the photos from the air of 2022 and 2025 show an open lot. It is a beer patio behind a white board fence, with a wooden roof at the back. */
const PATIO: XZ[] = [[-407.63, -2820.52], [-400.09, -2807.78], [-386.15, -2815.75], [-390.47, -2828.44]];
function patio(k: Kit) {
  const y = 8.42, p = k.at(-396.5, -2818.2, 0, y), r = mine(p, PATIO), S = p.draw; flat(S, r, 0.02, 0x9b8a70, CUT); p.floors.poly(PATIO, y + 0.02, 0.4); // gravel and planks level with the sidewalk
  for (let i = 0; i < 4; i++) if (i) { const [a, b] = [r[i], r[(i + 1) % 4]]; if (i !== 2) continue; S.quad([a[0], -2.8, a[1]], [b[0], -2.8, b[1]], [b[0], 0.02, b[1]], [a[0], 0.02, a[1]], 0x8a8278, CUT, true); for (let j = 0; j < 7; j++) S.beam([a[0], 0.2 + j * 0.3, a[1]], [b[0], 0.2 + j * 0.3, b[1]], 0.1, 0xb9966a, M.BOARDS); p.fence(a[0], a[1], b[0], b[1], -1, 2.2); }
  const l = on(p, PATIO[0], PATIO[1]), white = 0xece9e0, T = p.thin; for (const [a, b] of [[-l / 2, -1], [1.2, l / 2]]) { const n = Math.round((b - a) / 1.5); for (let i = 0; i <= n; i++) S.box(-0.1, 0.85, a + ((b - a) * i) / n, 0.1, 1.7, 0.1, white); for (let j = 0; j < 6; j++) S.box(-0.1, 0.22 + j * 0.28, (a + b) / 2, 0.05, 0.18, b - a, white, M.BOARDS); const [x0, , z0] = [-0.1, 0, a], [x1, , z1] = [-0.1, 0, b]; p.bump(Math.min(x0, x1) - 0.05, Math.max(x0, x1) + 0.05, z0, z1, -0.5, 1.7); }
  words(p, 'BEER PATIO', -0.02, 1.2, 3.6, 2.4, 0.6, '#f1ede2', '#26352c'); for (const [x, z] of [[-3.5, 4.5], [-3.5, 0], [-3.5, -4.5], [-7.5, 2.4], [-7.5, -2.4]]) { S.box(x, 0.74, z, 0.8, 0.06, 1.8, 0xa87848, M.BOARDS); for (const e of [-0.68, 0.68]) S.box(x + e, 0.44, z, 0.28, 0.05, 1.8, 0xa87848, M.BOARDS); for (const e of [-0.7, 0.7]) S.box(x, 0.36, z + e, 1.5, 0.7, 0.07, 0x7a5636, M.BOARDS); p.bump(x - 0.8, x + 0.8, z - 0.9, z + 0.9, -0.2, 0.72); if (x > -4) { S.beam([x, 0.7, z], [x, 2.5, z], 0.05, 0xd9d2c0); S.cyl(x, z, 2.1, 2.65, 1.5, 0.05, 8, 0xf1ede2, M.FABRIC, false); } }
  // The roof over the bar at the back.
  for (const z of [-5, 0, 5]) for (const x of [-11, -14.6]) S.box(x, 1.4, z, 0.18, 2.8, 0.18, 0x8a6038, M.BOARDS); T.quad([-10.4, 2.7, 5.6], [-10.4, 2.7, -5.6], [-15, 3.4, -5.6], [-15, 3.4, 5.6], 0x7d6a54, M.CORRUGATED); S.box(-12.6, 0.55, 0, 0.7, 1.1, 8, 0x6d4c30, M.BOARDS); S.box(-12.6, 1.14, 0, 0.9, 0.08, 8.2, 0xb48a58, M.BOARDS); p.bump(-13, -12.2, -4.1, 4.1, -0.2, 1.1); for (let i = 0; i < 10; i++) S.box(-14.7, 1.5, -4.5 + i, 0.1, 0.3, 0.12, [0x3f6b4a, 0x9a5a2a, 0x7a2b22][i % 3], M.GLASS);
}
/** 3473 and 3475: a hotel behind two fronts of pale limestone in rough and smooth bands, four storeys, tall steel windows, round ones at the top, a bay, a black ground floor and a marquee full of bulbs. */
function hotel(k: Kit) {
  const stone = 0xd8caa9, a: XZ = [-415.45, -2833.72], b: XZ = [-407.63, -2820.52], h = 17, rows: [number, number, boolean][] = [[5.5, 3.3, false], [9.9, 2.6, false], [13.4, 2.3, true]], H = house(k, { ring: [a, b, [-391.97, -2831.65], [-399.19, -2843.43]], y: 8.42, h, wall: stone, side: 0xb39b80, code: M.STONE, to: E, coping: 0xc6b897 }, (S, l, _, p) => {
    face(S, l, -1, h, stone, M.STONE); for (const y of [4.9, 9.4, 12.9, h - 0.7]) S.box(0.07, y, 0, 0.18, 0.24, l, 0xe0d4b8, CUT, 'k'); S.box(0.16, h - 0.1, 0, 0.44, 0.28, l + 0.1, 0xe0d4b8, CUT, 'k');
    for (const z of [6.4, -1.9, -5.4]) for (const [y, w, arch] of rows) win(S, 0, y, z, z > 0 ? 1.7 : 2.1, w, { cols: 4, rows: arch ? 3 : 4, trim: 0xe0d4b8, frame: BLACK, arch, head: arch ? undefined : 0.3, lit: (y + z) % 3 > 1.4 });
    face(S, l, -1, 4.6, 0x232527, 0, 0.03); S.box(0.12, 4.15, 0, 0.26, 0.9, l + 0.04, 0x2a2d2f, 0, 'k'); open(p, 4.9, 7.2, 0.4, 3.3, BLACK, 4, 2); doorway(S, 2.9, 1.9, 2.9); open(p, -1.9, 1.2, 0.5, 3.3, BLACK, 6, 3); open(p, -7.2, -2.6, 0.5, 3.3, BLACK, 7, 4);
    // The marquee under the bay, bulbs below and in front.
    S.box(1.15, 3.95, 3.3, 2.1, 0.62, 4.6, 0x232527, 0, ''); p.board(4.4, 0.5, (c, X, Y) => { box(c, 0, 0, X, Y, '#232527'); write(c, 'HOTEL', X / 2, Y / 2, X * 0.5, Y * 0.76, '#f4f1e6', { lit: true }); }, 2.22, 3.98, 3.3, { on: true, px: 80 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) S.box(0.45 + i * 0.48, 3.6, 1.3 + j * 0.5, 0.1, 0.1, 0.1, 0xffdf9e, M.LAMP, 't');
  });
  bay(H.p, a, b, 0.13, 0.43, 1, 4.9, 16, stone, (S, l, i) => { for (const [y, w] of rows) win(S, 0, y, 0, i === 1 ? 2 : 0.8, w, { cols: i === 1 ? 4 : 2, rows: 4, trim: 0xe0d4b8, frame: BLACK, lit: y > 12 && i === 1 }); for (const y of [9.4, 12.9]) S.box(0.06, y, 0, 0.16, 0.24, l, 0xe0d4b8, CUT, 'k'); }, { code: M.STONE, cap: 0xe0d4b8 });
}
/** 3477: orange brick, broad white windows, a white sign that hangs askew over an open front. Another tavern since 2025 (licence), so the sign only says what it is. */
function sandlot(k: Kit) {
  const wall = 0xc08a4c, h = 11.6; house(k, { ring: [[-419.37, -2840.16], [-415.45, -2833.72], [-405.74, -2839.74], [-399.03, -2844.65], [-395.04, -2848.43], [-397.44, -2852.91]], y: 8.4, h, wall, side: 0xa08a72, to: E, parapet: 0.6, coping: 0xd9cfb8 }, (S, l, _, p) => {
    face(S, l, -1, h, wall); for (const y of [4.9, 8.1]) { win(S, 0, y, 1.6, 2.5, 1.85, { cols: 3, rows: 2, trim: 0xe0d8c4, frame: 0xf0ede4, lit: y > 6 }); win(S, 0, y, -2, 1.05, 1.85, { cols: 1, rows: 2, trim: 0xe0d8c4, frame: 0xf0ede4, arch: y > 6 }); } S.box(0.06, h - 0.7, 0, 0.14, 0.3, l, 0xa8743c, B, 'k');
    face(S, l, -1, 4.2, 0x3a3d40, 0, 0.03); open(p, -l / 2 + 1.7, l / 2 - 1.7, 0.95, 3, 0x26282a, 4, 3); for (let i = 0; i < 10; i++) S.box(0.16, 0.6, -1.9 + i * 0.42, 0.05, 1, 0.07, WOOD, M.BOARDS); S.box(0.16, 1.12, 0, 0.14, 0.08, 4.4, WOOD, M.BOARDS); doorway(S, l / 2 - 0.9, 1, 2.6); doorway(S, -l / 2 + 0.9, 1, 2.6, 0xcfc49c);
    p.board(l - 0.5, 1.5, (c, X, Y) => { c.clearRect(0, 0, X, Y); c.fillStyle = '#f4f2ea'; c.beginPath(); c.moveTo(0, Y * 0.3); c.lineTo(X, 0); c.lineTo(X, Y * 0.72); c.lineTo(0, Y); c.fill(); c.save(); c.translate(X / 2, Y / 2); c.rotate(-0.05); write(c, 'SPORTS BAR', 0, 0, X * 0.76, Y * 0.5, '#24478f', { weight: 800 }); c.restore(); }, 0.34, 3.85, 0, { on: true, cut: true, px: 90 });
  });
}
/** 3481: one storey of plum brown brick with five round arches. */
function arches(k: Kit) {
  const wall = 0x80625c; house(k, { ring: [[-427.22, -2853.02], [-419.46, -2840.16], [-403.71, -2849.96], [-407.33, -2855.63], [-399.46, -2860.41], [-403.68, -2867.33]], y: 8.45, h: 4.8, wall, to: E, parapet: 0.5, coping: 0x5c4844 }, (S, l) => {
    face(S, l, -1, 4.8, wall); S.box(0.05, 3.5, 0, 0.1, 0.5, l - 2.4, 0x4a4442, M.LOUVER, 'k'); for (let i = 0; i < 5; i++) { const z = (i - 2) * 2.8; if (i === 2) { doorway(S, z, 1.7, 2.9); continue; } win(S, 0, 0.7, z, 1.8, 1.9, { cols: 2, rows: 1, frame: BLACK, trim: 0x5c4844, arch: true, lit: i % 2 === 0, sill: false }); } for (const s of [1, -1]) { S.box(0.2, 3.1, s * 6.9, 0.24, 0.7, 0.2, BLACK); S.box(0.33, 3.1, s * 6.9, 0.02, 0.4, 0.12, 0xffe2ae, M.LAMP); }
  });
}
/** 3485, Stretch: greyish stone with a bay over two floors, a front of yellow boards with letters cut from black metal. */
function stretch(k: Kit) {
  const wall = 0xbfb299, h = 11, a: XZ = [-431.58, -2860.25], b: XZ = [-427.22, -2853.02], H = house(k, { ring: [a, b, [-401.68, -2868.55], [-404.29, -2872.59], [-414.7, -2869.92]], y: 8.45, h, wall, side: 0xa3917c, code: M.STONE, to: E, coping: 0xa89c85 }, (S, l, _, p) => {
    face(S, l, -1, h, wall, M.STONE); for (const y of [4.7, 7.9]) for (const z of [3.1, -3.3]) win(S, 0, y, z, 1, 1.8, { cols: 1, rows: 2, trim: 0xd2c7ae, frame: 0x4a4640, head: 0.24, lit: z > 0 }); S.box(0.14, h - 0.25, 0, 0.42, 0.4, l + 0.1, 0xa89c85, CUT, 'k');
    face(S, l, -1, 4, 0xc09346, M.BOARDS, 0.03); open(p, -l / 2 + 0.5, 0.9, 1.05, 2.7, 0x8a6430, 6, 2); doorway(S, 2.1, 1.1, 2.6); p.board(4.6, 1.1, (c, X, Y) => { c.clearRect(0, 0, X, Y); write(c, 'STRETCH', X / 2, Y * 0.42, X * 0.98, Y * 0.74, '#2a2520'); write(c, 'BAR & GRILL', X / 2, Y * 0.9, X * 0.4, Y * 0.18, '#2a2520'); }, 0.06, 3.4, -1.6, { on: true, cut: true, px: 110 }); canopy(p, 0.04, 2.2, 1.9, 2.75, 0.9, 1, BLACK, 0.3);
  });
  bay(H.p, a, b, 0.3, 0.68, 0.95, 4.3, 10.3, 0xc6baa2, (S, _, i) => { for (const y of [4.95, 8.05]) win(S, 0, y, 0, i === 1 ? 1.25 : 0.7, 1.7, { cols: 1, rows: 2, trim: 0xd2c7ae, frame: 0x4a4640, lit: rnd(i + y) > 0.5 }); }, { code: M.STONE, cap: 0xa89c85 });
}
/** 3505, the Stolen Saddle since 2025: three open floors of concrete with glass rails, strings of lights, grass and tables on the roof. */
function saddle(k: Kit) {
  const con = 0xb9b2a2, y = 8.45, F = [4.2, 8, 11.6], ring: XZ[] = [[-439.21, -2874.39], [-430.82, -2860.68], [-407.4, -2874.72], [-414.07, -2886.36], [-421.19, -2885.58]], p = k.at(-423, -2875, 0, y), r = mine(p, ring), T = F[2], S = p.draw;
  each(p, r, (D, l, i) => {
    if (i === 1 || i === 2 || i === 3) { face(D, l, -1, T, i === 1 ? 0xa3917c : 0x9d968a, i === 1 ? B : CUT); for (let j = 0; j < Math.floor(l / 6); j++) for (const f of [1.2, 5, 8.8]) win(D, 0, f, -l / 2 + (l * (j + 0.5)) / Math.floor(l / 6), 1.1, 1.6, { cols: 1, rows: 1, frame: BLACK, trim: 0x8b8478, lit: (j + f) % 2 > 1 }); return; }
    // Behind the terraces a wall of glass, two metres back.
    face(D, l, 0, T - 0.3, 0x2b2623, 0, -2.2); for (const f of [F[0], F[1]]) curtain(D, -2.15, f + 0.1, f + 2.9, -l / 2 + 0.3, l / 2 - 0.3, Math.round(l / 2), 1, { glass: 0x33302c, bar: 0x4a4038, lit: 0.95, seed: f + i }); const n = Math.round(l / 5.2), w = l / n;
    for (const [e, f] of F.entries()) { D.box(-1.1, f - 0.25, 0, 2.5, 0.55, l + 0.1, con, CUT); if (e < 2) { D.quad([0.02, f + 0.1, l / 2], [0.02, f + 0.1, -l / 2], [0.02, f + 1.15, -l / 2], [0.02, f + 1.15, l / 2], 0x9fb8bb, M.GLASS, true); D.beam([0.02, f + 1.17, l / 2], [0.02, f + 1.17, -l / 2], 0.06, 0xb9bfc0); for (let j = 0; j < Math.round(l * 1.4); j++) { const z = -l / 2 + (j + 0.5) / 1.4, u = f + 3 - ((j * 7) % 5) * 0.28; D.quad([-0.35, u, z + 0.012], [-0.35, u, z - 0.012], [-0.35, f + 3.25, z - 0.012], [-0.35, f + 3.25, z + 0.012], 0xffe7bd, M.LAMP, true); } } }
    for (let j = 0; j <= n; j++) { const z = Math.max(-l / 2 + 0.3, Math.min(l / 2 - 0.3, -l / 2 + w * j)); D.box(-0.3, T / 2, z, 0.55, T, 0.5, con, CUT, 'b'); } if (i) { for (let j = 0; j < n; j++) open(D, -l / 2 + w * j + 0.4, -l / 2 + w * (j + 1) - 0.4, 0.3, 3.2, BLACK, j + 30, 3); return; }
    for (let j = 0; j < n; j++) open(D, -l / 2 + w * j + 0.4, -l / 2 + w * (j + 1) - 0.4, j === 1 ? 0.05 : 0.95, 3.2, BLACK, j + 20, 3); S_(D, p, l);
  });
  flat(p.frame().draw, r, T + 0.03, 0x7fa857, M.MOWN); p.block(r, -1, T); for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; for (const h of [0.55, 1.1]) S.beam([a[0], T + h, a[1]], [b[0], T + h, b[1]], 0.05, 0x9a7b4a); const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.8)); for (let j = 0; j < n; j++) { const x = a[0] + ((b[0] - a[0]) * j) / n, z = a[1] + ((b[1] - a[1]) * j) / n; S.beam([x, T, z], [x, T + 1.1, z], 0.05, 0x9a7b4a); } p.fence(a[0], a[1], b[0], b[1], T, T + 1.1); }
  tables(p, [[-10, -2], [-7, 3], [-4, -5], [-1, 1]], T, 0xd8843a);
}
function S_(D: Shape, p: Place, l: number) { D.box(0.1, 3.95, 0, 0.3, 0.9, l * 0.62, 0x5a2f1e, M.BOARDS, 'k'); letters(p, 'STOLEN SADDLE', 0.27, 3.95, 0, l * 0.56, 0.72, '#f0d9a4', { font: SERIF, weight: 700 }); }
/** 3511: two storeys of brick painted black, a parapet with a curve, and beside it the garden with its white tent. */
function garden(k: Kit) {
  const wall = 0x2c2f33, h = 7.6, a: XZ = [-452.11, -2892.63], b: XZ = [-447.78, -2885.28]; house(k, { ring: [a, b, [-416.24, -2904.23], [-420.45, -2910.66]], y: 8.45, h, wall, side: 0x3a3c3f, to: E, coping: 0x17191b }, (S, l, _, p) => {
    face(S, l, -1, h, wall); for (const z of [2.1, -2.1]) win(S, 0, 4.6, z, 2, 1.5, { cols: 2, rows: 1, trim: 0x4a4e52, frame: BLACK, lit: z > 0 }); { const N = 8, q = (t: number): XZ => { const s = -1 + (2 * t) / N; return [s * (l / 2 - 1.3), h + 1.05 * Math.sqrt(Math.max(0, 1 - s * s * 0.85))]; }; for (let i = 0; i < N; i++) { const [z0, y0] = q(i), [z1, y1] = q(i + 1); S.quad([0.02, h - 0.1, z1], [0.02, h - 0.1, z0], [0.02, y0, z0], [0.02, y1, z1], wall, B); S.quad([-0.24, h - 0.1, z0], [-0.24, h - 0.1, z1], [-0.24, y1, z1], [-0.24, y0, z0], wall, B); S.beam([-0.1, y0 + 0.04, z0], [-0.1, y1 + 0.04, z1], 0.3, 0x17191b, CUT); } }
    face(S, l, -1, 3.7, BLACK, M.BOARDS, 0.03); open(p, -1.9, 1.9, 0.9, 2.8, 0x3a2a1c, 5, 3); for (const s of [1, -1]) doorway(S, s * (l / 2 - 1), 1, 2.6, 0x3a2a1c); S.box(0.14, 3.4, 0, 0.3, 0.7, l - 0.2, 0x17191b, 0, 'k'); letters(p, 'OPEN LATE', 0.3, 3.4, 0, 3.6, 0.55, '#e6bd55', { weight: 700 });
  });
  // The garden to its south: a counter along the sidewalk, tables, a tent.
  const c: XZ = [-447.2, -2884.4], d: XZ = [-440, -2875.9], p = k.at((c[0] + d[0]) / 2, (c[1] + d[1]) / 2, 0), l = on(p, c, d), S = p.draw, T = p.thin; S.box(-0.4, 0.5, 0.9, 0.4, 1.1, l - 3, 0x3c3a38, CUT); S.box(-0.4, 1.08, 0.9, 0.62, 0.08, l - 2.9, 0xd9d6cc); p.bump(-0.6, -0.2, 0.9 - (l - 3) / 2, 0.9 + (l - 3) / 2, -0.5, 1.1);
  { const x0 = -4.5, x1 = -15, w = l / 2 - 1, e = 3, r = 4.7, white = 0xf1f0ea; for (const s of [1, -1]) { T.quad([x0, e, s * w], [x1, e, s * w], [x1, r, 0], [x0, r, 0], white, M.FABRIC); for (const x of [x0, x1]) { S.beam([x, -0.2, s * w], [x, e, s * w], 0.1, 0xd8dcdc); const [a0, , a1] = [x, 0, s * w]; p.bump(a0 - 0.08, a0 + 0.08, a1 - 0.08, a1 + 0.08, -0.2, e); } } for (const x of [x0, x1]) T.quad([x, e, w], [x, e, -w], [x, r, 0], [x, r, 0], white, M.FABRIC); }
  for (const [x, z] of [[-2.6, 2.6], [-2.6, -0.6]]) { S.cyl(x, z, 0, 0.72, 0.05, 0.05, 6, BLACK); S.cyl(x, z, 0.7, 0.77, 0.5, 0.5, 10, WOOD); S.beam([x, 0.7, z], [x, 2.5, z], 0.05, 0xd9d2c0); S.cyl(x, z, 2.05, 2.6, 1.3, 0.05, 8, 0x2f6fc0, M.FABRIC, false); } tables(p, [], 0, 0);
}

export function clark(g: Game) {
  /** Houses drawn here in place of the mapped ones: a point in each, and no trees on the sidewalks, which the street camera did not see either. */
  const own: XZ[] = [[-426.1, -2764.1], [-418.7, -2781.7], [-426.6, -2786.7], [-432.3, -2796.7], [-438.4, -2808.4], [-443.7, -2812.2], [-454.1, -2815.0], [-460.1, -2849.2], [-479.4, -2865.3], [-489.9, -2881.3], [-495.7, -2890.8], [-510.7, -2909.1], [-384.0, -2794.8], [-386.9, -2801.7], [-390.4, -2808.6], [-394, -2819.3], [-401.5, -2827.4], [-408.4, -2832.4], [-404.7, -2843.3], [-410.1, -2854.4], [-417.2, -2865.0], [-422.1, -2877.6], [-435.5, -2895.3], [-432.0, -2892.5]];
  for (const [x, z] of own) clear(g, x, z, 2.6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-398, -2768], [-404, -2768], [-411, -2783], [-443, -2826], [-478, -2832], [-474, -2828], [-444, -2846], [-456, -2862], [-497, -2929], [-535, -2990], [-522, -2996], [-453, -2894], [-420, -2840], [-387, -2787]], { trees: true, furniture: false, cars: false });
  for (const [x, z] of [[-441, -2879], [-452.5, -2829], [-444, -2832]]) clear(g, x, z, 4.5, { furniture: false });
  g.world.clearing(PATIO, { trees: true, furniture: true, cars: true });
  quarter(g, 'w:clark34', -425, -2810, [['w:clark34w', -422, -2795, 'chunk', camper, club, black, hacienda, battlements, counters, roadhouse], ['w:clark34e', -404, -2822, 'chunk', shops, patio, hotel, sandlot, arches]]);
  quarter(g, 'w:clark35', -470, -2895, [['w:clark35w', -468, -2882, 'chunk', chicken, smokehouse, merkles, cantina, fluted], ['w:clark35e', -432, -2875, 'chunk', stretch, saddle, garden], ['w:clark35s', -527, -2978, 160, site]]);
}
