import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, lamplight, write, type Draw, type Kit, type Place } from './kit';
import { knob, lantern, shaped, strip, tier } from './masonry';
import { bar, flat, inset, walls, type XZ } from './roofs';

/** The tower at the six corners, twelve storeys from 1929, measured in two photographs and the laser survey: window columns in green metal
 *  strips, two, then three by three between broad piers; a level parapet; and over the narrow end a front section with a cap, a lantern and a mast. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, STONE = 0xb4aca0, PALE = 0xc9c1b2, METAL = 0x6f7b75, PANE = 0x1d2327, DIM = 0x353d41, BLACK = 0x1b1d1f, IRON = 0x5a5958, GREEN = 0x6c8580, css = '#b4aca0';
const RY = 6.1, HX = -2338, HZ = 1040;
/** The narrow end, Milwaukee Avenue, two walls over the roofs next door, North Avenue. The end is 3.1 m wide in the photographs; the map has the corner a metre
 *  further out. That is the face of the piers; `R` is the wall behind them, where the windows are. */
const FACE: XZ[] = [[-2324.24, 1046.22], [-2323.21, 1043.26], [-2340.34, 1028.42], [-2351.5, 1041.33], [-2351.28, 1047.07]], DEEP = 0.22, R = inset(FACE, DEEP).map(([x, z]): XZ => [x - HX, z - HZ]);
const go = (a: XZ, b: XZ, d: number, o = 0): XZ => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * d - z * o, a[1] + z * d + x * o]; };
/** The front section, up to its shoulders and above them. */
const front = (d: number): XZ[] => [R[0], R[1], go(R[1], R[2], d), go(R[0], R[4], d)];
/** Heights over the sidewalk. */
const BASE = 9.43, SILL = 9.6, STOREY = 3.36, SASH = 1.79, SPRING = 42.6, CROWN = 43.2, DECK = 44, WALL = 44.45, NARROW = 44.8, BROAD = 45.42, SHOULDER = 49.2, TOP = 50.2;
/** Width and middles of the window columns from the narrow end, and where the broad piers of the base stand. */
const COL = 1.1, NORTH = [1, 2.8, 5.7, 7.4, 9.1, 11.9, 13.6, 15.3, 18.1, 19.8, 21.5, 24.3, 26.05], MILWAUKEE = [0.9, 2.6, 5.2, 6.9, 8.6, 11.3, 13, 14.7, 17.35, 19.05, 20.75], NP = [4.3, 10.5, 16.7, 22.9], MP = [3.9, 10, 16.1];
const AX: XZ = [12.17, 4.01], TURN = Math.atan2(R[1][0] - R[0][0], R[0][1] - R[1][1]) + Math.PI / 8;

/** Bronze cap, glazed lantern, cone and mast. Close by the lantern is a room of its own, see landmarks/table. */
function cap(S: Shape, near: boolean) {
  const [x, z] = AX, o = { turn: TURN };
  if (near) { shaped(S, x, z, 8, [[2.02, 50.1], [1.27, 54.35], [0.82, 55.65]], IRON, 0x8f8f88, { ...o, code: 0, w: 0.09 }); return; }
  tier(S, x, z, 50.1, 54.35, 2.02, 1.27, 8, IRON, 0, o); tier(S, x, z, 54.35, 55.65, 1.27, 0.82, 8, IRON, 0, o); tier(S, x, z, 56.6, 58.1, 0.58, 0.58, 8, 0xffe2a6, M.LAMP, o); crown(S, false);
}
/** What holds the glass of the lantern and what is on top of it, in the frame of the tower: `at(HX, RY, HZ)`. */
export function crown(S: Shape, near: boolean) {
  const [x, z] = AX, o = { turn: TURN }, at = (i: number, r: number, y: number) => [x + Math.cos(TURN + (i * Math.PI) / 4) * r, y, z + Math.sin(TURN + (i * Math.PI) / 4) * r];
  tier(S, x, z, 55.6, 56.6, 0.7, 0.68, 8, GREEN, G, { ...o, cap: true }); tier(S, x, z, 58.1, 58.24, 0.76, 0.78, 8, GREEN, G, { ...o, foot: true });
  tier(S, x, z, 58.24, 58.75, 0.78, 0.5, 8, 0x5f6259, 0, o); tier(S, x, z, 58.75, 59.75, 0.5, 0.07, 8, 0x5f6259, 0, o); S.cyl(x, z, 59.6, 66.9, 0.075, 0.035, 5, 0x6d6a62, G, false); knob(S, x, 67, z, 0.19, 0.19, 0x6d6a62, 6);
  if (near) { for (let i = 1; i < 8; i += 2) { const [a, y, b] = at(i, 0.93, 55.5); S.box(a, y, b, 0.2, 0.75, 0.2, GREEN, G); } knob(S, x, 66.45, z, 0.13, 0.13, 0x6d6a62); }
}
export const FOOT: [number, number, number] = [HX, RY, HZ];
/** The tower from far away, instead of the mapped box. What is painted on it stands well off the walls, or it flickers. */
export function robeyFar(S: Shape) {
  S.at(HX, RY, HZ, 0); walls(S, R, 0, WALL, STONE); flat(S, R, WALL, 0x8f8a7e); walls(S, front(4.72), WALL, TOP - 0.4, STONE); flat(S, front(4.72), TOP - 0.4, 0x8f8a7e); cap(S, false);
  const col = (a: XZ, b: XZ, s: number, o: number) => { const u = go(a, b, s - 0.55, o), v = go(a, b, s + 0.55, o), [p, q] = o > 0 ? [u, v] : [v, u]; S.quad([p[0], BASE, p[1]], [q[0], BASE, q[1]], [q[0], CROWN, q[1]], [p[0], CROWN, p[1]], 0x59605f, M.WINDOW); };
  for (const s of NORTH) col(R[0], R[4], s, -0.7); for (const s of MILWAUKEE) col(R[1], R[2], s, 0.7); col(R[0], R[1], 1.43, 0.7);
  for (const [i, n] of [[2, 4], [3, 1]]) { const a = R[i], b = R[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (d: number, y: number) => { const q = go(a, b, d, 0.7); return [q[0], y, q[1]]; }; for (let j = 0; j < n; j++) for (let h = 1; h < 10; h++) { const d = (l * (j + 0.5)) / n, y = SILL + STOREY * h; S.quad(at(d - 0.6, y), at(d + 0.6, y), at(d + 0.6, y + 1.8), at(d - 0.6, y + 1.8), 0x3a4146, (j * 3 + h * 5) % 7 < 2 ? M.WINDOW : 0); } }
}

const CARVE = '#776e62', LIT = '#d3cbbc';
/** Carved panels of the front section: a plant under a pointed arch, flutes above it, on the narrow end with a zigzag. */
const plant = (end: boolean): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, css); for (const x of [0.2, 0.5, 0.8]) { box(c, W * (x - 0.11), H * 0.06, W * 0.22, H * 0.37, CARVE); box(c, W * (x - 0.03), H * 0.06, W * 0.14, H * 0.37, '#a29a8b'); if (end) for (const [d, q] of [[0, css], [0.02, CARVE]] as const) { c.fillStyle = q; c.beginPath(); c.moveTo(W * (x - 0.16), H * (0.05 + d)); c.lineTo(W * (x + 0.16), H * (0.05 + d)); c.lineTo(W * x, H * (0.1 + d * 0.4)); c.fill(); } }
  box(c, 0, H * 0.445, W, H * 0.012, LIT); box(c, 0, H * 0.457, W, H * 0.008, CARVE); c.lineCap = 'round';
  for (const [w, q] of [[0.13, CARVE], [0.06, LIT]] as const) { c.strokeStyle = q; c.lineWidth = W * w; c.beginPath(); c.moveTo(W * 0.09, H * 0.98); c.lineTo(W * 0.09, H * 0.62); c.quadraticCurveTo(W * 0.14, H * 0.53, W * 0.5, H * 0.485); c.quadraticCurveTo(W * 0.86, H * 0.53, W * 0.91, H * 0.62); c.lineTo(W * 0.91, H * 0.98); c.stroke(); }
  for (const [w, q] of [[0.13, CARVE], [0.065, LIT]] as const) { c.strokeStyle = q; c.lineWidth = W * w; for (const u of [-1, -0.62, -0.28, 0, 0.28, 0.62, 1]) { c.beginPath(); c.moveTo(W * (0.5 + u * 0.05), H * 0.95); c.quadraticCurveTo(W * (0.5 + u * 0.32), H * 0.86, W * (0.5 + u * 0.27), H * (0.56 + Math.abs(u) * 0.13)); c.stroke(); } }
};
/** Metal between shop window and second floor: three panels with ribs and a row of dentils. */
const panel: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#8b978f'); for (let i = 0; i < 3; i++) { const x = (W * i) / 3; box(c, x + W * 0.012, H * 0.2, W * 0.309, H * 0.68, '#6f7a73'); box(c, x + W * 0.018, H * 0.25, W * 0.297, H * 0.58, '#98a39b'); for (let j = 1; j < 4; j++) box(c, x + W * (0.018 + j * 0.074), H * 0.25, W * 0.006, H * 0.58, '#6f7a73'); } for (let x = 0; x < W; x += H * 0.16) box(c, x, H * 0.06, H * 0.08, H * 0.08, '#667069'); };
/** Ground floor in black steel: louvres on top, tall panes, behind them the lounge (0), the cafe (1) or the way in (2). */
const hall = (kind: number): Draw => (c, W, H) => {
  const f = '#17191b', n = 3, u = W / n; box(c, 0, 0, W, H, f); for (let i = 0; i < n; i++) { box(c, u * i + W * 0.015, H * 0.02, u - W * 0.03, H * 0.13, '#3d4446'); for (let j = 0; j < 5; j++) box(c, u * i + W * 0.015, H * (0.03 + j * 0.025), u - W * 0.03, H * 0.009, '#22272a'); lamplight(c, u * i + W * 0.015, H * 0.18, u - W * 0.03, H * 0.78, '#4a4f4c'); }
  c.save(); c.globalCompositeOperation = 'source-atop'; box(c, 0, H * 0.84, W, H * 0.13, 'rgba(74,52,36,.75)'); box(c, 0, H * 0.18, W, H * 0.07, 'rgba(40,44,46,.6)');
  const pot = (x: number, s: number) => { c.fillStyle = '#c9b79a'; c.fillRect(W * x - H * 0.04 * s, H * (0.9 - 0.08 * s), H * 0.08 * s, H * 0.08 * s); c.fillStyle = '#4f7048'; for (const a of [-1.2, -0.75, -0.35, 0.05, 0.4, 0.8, 1.25]) { c.save(); c.translate(W * x, H * (0.9 - 0.08 * s)); c.rotate(a); c.beginPath(); c.ellipse(0, -H * 0.085 * s, H * 0.017 * s, H * 0.085 * s, 0, 0, 7); c.fill(); c.restore(); } };
  for (const x of [0.17, 0.5, 0.83]) { box(c, W * x - 1, H * 0.18, 2, H * 0.12, '#2a2d2e'); c.fillStyle = '#fff0c8'; c.beginPath(); c.arc(W * x, H * 0.33, H * 0.035, 0, 7); c.fill(); }
  if (kind === 0) { for (const [x, q] of [[0.06, '#8a5136'], [0.41, '#3f5b66'], [0.72, '#8a5136']] as const) { box(c, W * x, H * 0.66, W * 0.2, H * 0.12, q); box(c, W * (x - 0.01), H * 0.76, W * 0.22, H * 0.09, q); } pot(0.33, 1.4); pot(0.67, 1.1); box(c, W * 0.42, H * 0.42, W * 0.16, H * 0.14, '#d9cfba'); box(c, W * 0.435, H * 0.435, W * 0.13, H * 0.11, '#7c6a8c'); }
  else if (kind === 1) { box(c, 0, H * 0.7, W, H * 0.17, '#6a452d'); box(c, 0, H * 0.69, W, H * 0.02, '#e4d7bd'); for (let j = 0; j < 2; j++) { box(c, W * 0.03, H * (0.47 + j * 0.1), W * 0.94, H * 0.012, '#3c2c20'); for (let i = 0; i < 17; i++) { const h = H * (0.035 + ((i * 7 + j * 3) % 4) * 0.01); box(c, W * (0.05 + i * 0.054), H * (0.47 + j * 0.1) - h, W * 0.025, h, ['#d8cfba', '#7fa08a', '#b5523c', '#d9a93c', '#6a8ea6'][(i * 3 + j) % 5]); } } for (const x of [0.12, 0.3, 0.48, 0.66, 0.84]) { box(c, W * x, H * 0.77, W * 0.05, H * 0.02, '#1e1f20'); box(c, W * (x + 0.021), H * 0.79, W * 0.008, H * 0.13, '#1e1f20'); } }
  else { box(c, u, H * 0.4, u, H * 0.02, f); box(c, W * 0.495, H * 0.4, W * 0.01, H * 0.56, f); for (const x of [0.475, 0.518]) box(c, W * x, H * 0.62, W * 0.007, H * 0.13, '#c9b27a'); pot(0.1, 1.5); pot(0.9, 1.5); box(c, W * 0.36, H * 0.52, W * 0.09, H * 0.18, '#d9cfba'); }
  c.restore(); for (let i = 0; i <= n; i++) box(c, u * i - W * 0.012, 0, W * 0.024, H, f); if (kind === 1) write(c, 'CAFE', W * 0.5, H * 0.4, W * 0.2, H * 0.06, '#f4e8c9', { lit: true, weight: 600 });
};

/** A column of ten windows in its strip of green metal, `w` wide, up to the arch and the wall over it. Most panes are plain dark: seen
 *  from the street all of them would mirror the sky, and piers and windows would run together. */
function column(p: Place, z: number, w: number, k: number, art = '') {
  const D = p.draw, r = w / 2, n = 6, d = 0.09, at = (i: number, x: number) => { const a = (i / n) * Math.PI; return [x, SPRING + Math.sin(a) * (CROWN - SPRING), z + Math.cos(a) * r]; };
  strip(D, 0.02, z - r, z + r, BASE - 0.1, CROWN, METAL);
  for (let j = 0; j < 10; j++) { const y = SILL + STOREY * j; { const on = (k * 3 + j * 5) % 7 < 3; strip(D, 0.035, z - r + 0.06, z + r - 0.06, y, y + SASH, on ? PANE : DIM, on ? M.WINDOW : 0); } strip(D, 0.05, z - r, z + r, y + SASH * 0.47, y + SASH * 0.52, 0xa3aaa5); D.box(0.07, y - 0.07, z, 0.14, 0.12, w, PALE, 0, 'kblr'); }
  for (let i = 0; i < n; i++) { const a = at(i, d), b = at(i + 1, d); D.quad(a, b, [d, 43.5, b[2]], [d, 43.5, a[2]], STONE, CUT); D.quad(a, at(i, 0.02), at(i + 1, 0.02), b, PALE); }
  strip(D, d, z - r, z + r, 43.5, art ? TOP - 0.3 : WALL, STONE, CUT); if (art) p.board(w - 0.04, 5.9, plant(art === 'end'), d + 0.02, 46.5, z, { px: 64, key: `robey:${art}` }); else D.box(0.08, 43.95, z, 0.16, 1.2, 0.16, STONE, 0, 'kb');
}
/** A long side. `Z` turns metres from the narrow end into a place along the wall. */
function side(p: Place, l: number, Z: (s: number) => number, cols: number[], broad: number[], kinds: number[]) {
  const D = p.draw, n = cols.length;
  cols.forEach((s, i) => column(p, Z(s), COL, i * 2 + n, s < 4 ? 'side' : ''));
  for (let i = 0; i < n; i++) {
    const a = cols[i] + COL / 2, b = i + 1 < n ? cols[i + 1] - COL / 2 : l, z = Z((a + b) / 2), g = b - a, up = a < 4, y = BASE - 0.1, post = (x: number, y1: number, w: number, m = z, y0 = y, c = STONE) => D.box(x / 2, (y0 + y1) / 2, m, x, y1 - y0, w, c, CUT, 'b');
    if (g < 0.9) { post(up ? 0.2 : 0.14, up ? TOP - 0.3 : NARROW, g); post(0.1, up ? TOP - 0.1 : NARROW + 0.14, g * 0.55, z, NARROW, PALE); continue; }
    // A broad pier stands out in the middle and ends in a block over the parapet. The one at the end of the front section carries its shoulder.
    post(0.14, NARROW, g); post(DEEP, up ? SHOULDER - 0.5 : BROAD - 0.25, Math.min(1.15, g - 0.3)); post(0.18, up ? SHOULDER + 0.2 : BROAD, Math.min(0.72, g - 0.5), z, up ? SHOULDER - 0.5 : BROAD - 0.25, PALE); if (up) post(0.14, SHOULDER - 0.1, 4.72 - a, Z((a + 4.72) / 2), NARROW);
  }
  // Two floors of shops and a cornice.
  const E = [cols[0] - COL / 2 - 0.47, ...broad, l - 0.1], m = l / 2;
  for (const s of [...broad, l - 0.3]) D.box(DEEP / 2, 4.2, Z(s), DEEP, 8.6, s > l - 1 ? 0.6 : 0.95, STONE, CUT, 'kb');
  for (let i = 0; i + 1 < E.length; i++) {
    const a = E[i] + 0.47, b = E[i + 1] - 0.47, g = b - a, z = Z((a + b) / 2), w = Math.round(g); strip(D, 0.02, z - g / 2, z + g / 2, -0.3, 8.5, BLACK); D.box(0.05, 0.1, z, 0.1, 0.6, g, 0x57534e, CUT, 'kblr');
    p.board(g, 4.28, hall(kinds[i]), 0.05, 2.52, z, { px: 58, key: `robey:hall${kinds[i]}${w}` }); p.board(g, 1.16, panel, 0.07, 5.26, z, { px: 58, key: `robey:panel${w}` }); D.box(0.08, 4.7, z, 0.16, 0.12, g, METAL, 0, 'klr'); D.box(0.08, 5.88, z, 0.16, 0.1, g, 0x9ba69f, 0, 'klr');
    strip(D, 0.05, z - g / 2, z + g / 2, 5.93, 8.36, PANE, i % 2 ? M.GLASS : M.WINDOW); strip(D, 0.08, z - g / 2, z + g / 2, 7.1, 7.19, 0x4a504e); for (let j = 0; j < 4; j++) D.box(0.07, 7.15, z - g / 2 + 0.05 + ((g - 0.1) * j) / 3, 0.12, 2.43, 0.12, 0x5b635f, 0, 'ktb'); D.box(0.08, 8.33, z, 0.12, 0.12, g, 0x5b635f, 0, 'klrt');
  }
  D.box(DEEP / 2, 8.78, Z(m - 0.07), DEEP, 0.76, l + 0.14, STONE, CUT, 'k'); D.box(0.17, 9.18, Z(m - 0.12), 0.34, 0.14, l + 0.24, PALE, 0, 'k'); D.box(0.23, 9.36, Z(m - 0.16), 0.46, 0.18, l + 0.32, PALE, 0, 'k'); D.box(-0.1, WALL + 0.02, Z((l + 4.72) / 2), 0.5, 0.12, l - 4.72, PALE); D.box(0.13, TOP - 0.05, Z(2.3), 0.26, 0.3, 3.8, PALE, 0, 'k');
}

export function robey(k: Kit) {
  const p = k.at(HX, HZ, 0, RY), D = p.draw, len = (i: number) => { const a = R[i], b = R[(i + 1) % 5]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }, wall = (i: number) => { const [a, b] = [R[i], R[(i + 1) % 5]].map(([x, z]) => [x + HX, z + HZ]); return k.wall(a[0], a[1], b[0], b[1], RY); }, g = 0.95, e0 = (len(0) - g) / 2;
  const T = front(4.72), U = front(4.2); walls(D, R, -0.8, WALL, STONE, CUT); flat(D, R, DECK, 0x8f8a7e); p.block(FACE.map(([x, z]): XZ => [x - HX, z - HZ]), -0.8, DECK); walls(D, T, DECK, SHOULDER, STONE, CUT); flat(D, T, SHOULDER, 0x9a9184); walls(D, U, SHOULDER, TOP, STONE, CUT); flat(D, U, TOP, 0x8f8a7e); p.block(T, DECK, TOP); p.post(AX[0], AX[1], 1.6, TOP, 54); p.post(AX[0], AX[1], 0.9, 54, 55.6); p.post(AX[0], AX[1], 0.62, 55.6, 59.5);
  R.forEach((a, i) => { const b = R[(i + 1) % 5], u = go(a, b, 0, -0.35), v = go(a, b, len(i), -0.35); D.quad([v[0], DECK, v[1]], [u[0], DECK, u[1]], [u[0], WALL, u[1]], [v[0], WALL, v[1]], 0xa3998d, B); p.block([a, b, v, u], DECK, WALL); });
  cap(D, true);
  // The narrow end: two piers folded round the corners from the sidewalk to the top, a column of windows between them.
  for (const [c, a, b, u, v] of [[R[0], R[4], R[1], NORTH[0] - COL / 2, e0], [R[1], R[0], R[2], e0, MILWAUKEE[0] - COL / 2]] as const) for (const [d, y0, y1] of [[DEEP, -0.8, TOP - 0.2], [0.32, TOP - 0.55, TOP - 0.2], [0.2, TOP - 0.2, TOP + 0.05]]) {
    const n = go(c, a, 0, -d), m = go(c, b, 0, d), x = n[0] + m[0] - 2 * c[0], z = n[1] + m[1] - 2 * c[1], f = (2 * d * d) / (x * x + z * z), ring: XZ[] = [go(c, a, u), go(c, a, u, -d), [c[0] + x * f, c[1] + z * f], go(c, b, v, d), go(c, b, v)]; walls(D, ring, y0, y1, STONE, CUT); flat(D, ring, y1, PALE);
  }
  { const e = wall(0), E = e.draw, l = len(0); column(e, 0, g, 4, 'end'); E.box(0.16, TOP - 0.38, 0, 0.32, 0.35, g + 0.1, STONE, CUT); E.box(0.1, TOP - 0.075, 0, 0.2, 0.25, g + 0.1, PALE, CUT);
    for (const s of [1, -1]) { E.box(0.26, 45.35, s * 0.95, 0.12, 0.42, 0.42, STONE, 0, 'k'); E.box(0.25, 45.02, s * 0.95, 0.08, 0.26, 0.22, STONE, 0, 'k'); E.box(0.24, 46, s * 0.95, 0.06, 0.8, 0.16, STONE, 0, 'k'); }
    strip(E, 0.02, -g / 2, g / 2, -0.3, 8.5, BLACK); e.board(g, 4.4, (c, W, H) => { box(c, 0, 0, W, H, '#17191b'); lamplight(c, W * 0.08, H * 0.04, W * 0.84, H * 0.13, '#4a4f4c'); lamplight(c, W * 0.08, H * 0.2, W * 0.84, H * 0.76, '#4a4f4c'); box(c, W * 0.08, H * 0.38, W * 0.84, H * 0.014, '#17191b'); write(c, 'CAFE', W / 2, H * 0.29, W * 0.6, H * 0.07, '#f4e8c9', { lit: true, weight: 600 }); box(c, W * 0.74, H * 0.6, W * 0.05, H * 0.13, '#c9b27a'); }, 0.05, 2.46, 0, { px: 90 });
    e.board(g, 1.16, panel, 0.07, 5.26, 0, { px: 58, key: 'robey:panel1' }); E.box(0.08, 4.7, 0, 0.16, 0.12, g, METAL, 0, 'klr'); E.box(0.08, 5.88, 0, 0.16, 0.1, g, 0x9ba69f, 0, 'klr'); strip(E, 0.05, -g / 2, g / 2, 5.93, 8.36, PANE, M.WINDOW); strip(E, 0.08, -g / 2, g / 2, 7.1, 7.19, 0x4a504e);
    E.box(DEEP / 2, 8.78, 0, DEEP, 0.76, g + 0.1, STONE, CUT, 'k'); E.box(0.17, 9.18, 0, 0.34, 0.14, l + 0.46, PALE, 0, 'k'); E.box(0.23, 9.36, 0, 0.46, 0.18, l + 0.63, PALE, 0, 'k'); }
  const s = wall(4), ls = len(4), sz = (d: number) => d - ls / 2, m = wall(1), lm = len(1), mz = (d: number) => lm / 2 - d;
  side(s.frame(), ls, sz, NORTH, NP, [1, 0, 2, 0, 0]); side(m.frame(), lm, mz, MILWAUKEE, MP, [1, 0, 0, 0]);
  // A black canopy over the way in, on rods, with lamps under it.
  { const z = sz(13.6), S = s.frame().draw; s.box(1.15, 3.98, z, 2.3, 0.26, 4.7, BLACK); for (const u of [-1.9, 1.9]) bar(S, [0.35, 6, z + u], [2.1, 4.12, z + u], 0.05, BLACK, G); for (const u of [-1.5, 0, 1.5]) S.box(1.2, 3.83, z + u, 0.36, 0.05, 0.36, 0xfff1cf, M.LAMP, 't');
    s.board(4.5, 0.74, (c, W, H) => { box(c, 0, 0, W, H, '#1b1d1f'); write(c, 'THE ROBEY', W / 2, H / 2, W * 0.92, H * 0.78, '#fff4d8', { lit: true }); }, 2.26, 4.5, z, { px: 90 }); S.box(2.2, 4.5, z, 0.08, 0.8, 4.6, BLACK); for (const u of [-1, 1]) lantern(s, 0.42, sz(13.6 + u * 3.1), 3); }
  // Over the roofs next door: common brick with the stone turning the corner, and plain windows.
  for (const [i, n] of [[2, 4], [3, 1]]) { const q = wall(i).frame(), E = q.draw, l = len(i); E.box(0.04, 21.8, 0, 0.08, 45, l, i === 2 ? 0xb1a08a : 0x96826d, B, 'kb'); E.box(-0.1, WALL + 0.02, 0, 0.5, 0.12, l, PALE); for (const z of [1, -1]) E.box(0.07, 21.8, z * (l / 2 - 0.4), 0.14, 45, 0.9, STONE, CUT, 'kb');
    for (let j = 0; j < n; j++) for (let h = 1; h < 10; h++) { const z = l * ((j + 0.5) / n - 0.5) * 0.86, y = SILL + STOREY * h; strip(E, 0.1, z - 0.5, z + 0.5, y, y + 1.7, PANE, (j * 3 + h * 5) % 7 < 2 ? M.WINDOW : M.GLASS); strip(E, 0.12, z - 0.5, z + 0.5, y + 0.8, y + 0.88, 0xa3aaa5); E.box(0.14, y - 0.07, z, 0.16, 0.14, 1.2, PALE, 0, 'kblr'); strip(E, 0.1, z - 0.62, z + 0.62, y + 1.7, y + 1.95, 0x9a8874, B); } }
  // On the roof: the house over stairs and lift, and a terrace with tables behind the parapet.
  { p.frame(); p.box(-7.4, DECK + 1.3, 1.2, 4.6, 2.6, 4.4, 0xa3917b, B, 'b'); D.box(-7.4, DECK + 2.66, 1.2, 4.9, 0.12, 4.7, PALE); D.box(-5.06, DECK + 1.05, 1.6, 0.08, 2.1, 1, 0x3d4446, 0, 'k'); D.box(-5.06, DECK + 1.3, -0.1, 0.08, 1.2, 0.9, PANE, M.WINDOW, 'k'); p.box(-7.5, DECK + 0.55, -3, 1.4, 1.1, 1.4, 0x8f9394, M.LOUVER, 'b');
    flat(D, [[6.8, 5.6], [8.4, 2.6], [0.6, -4.6], [-3.8, -4.6], [-3.8, 5.6]], DECK + 0.05, 0x9a7a58, M.BOARDS); const sun = [[-1.4, 3.4, 0xe6dcc4], [3, 2.8, 0x6c8580], [-0.6, -1.6, 0xe6dcc4]] as const;
    for (const [x, z, c] of sun) { D.cyl(x, z, DECK, DECK + 2.6, 0.04, 0.04, 5, 0x4a4b4c, G, false); tier(D, x, z, DECK + 2.1, DECK + 2.65, 1.35, 0.05, 8, c, M.FABRIC); D.cyl(x, z, DECK + 0.72, DECK + 0.77, 0.45, 0.45, 8, 0xc9c2b2); p.post(x, z, 0.4, DECK, DECK + 0.77); for (const a of [0.6, 2.7, 4.8]) D.box(x + Math.cos(a) * 0.85, DECK + 0.24, z + Math.sin(a) * 0.85, 0.42, 0.48, 0.42, 0x3d4446, 0, 'b'); }
    for (const [x, z] of [[5.6, 5], [0.6, 5.2], [-3.2, 5.2], [-2.6, -4.2]]) { D.box(x, DECK + 0.3, z, 1.5, 0.6, 0.5, 0x5b635f, 0, 'b'); D.ball(x, DECK + 0.75, z, 0.75, 0.36, 0.34, 6, 0x5d7a4c, M.FOLIAGE); } for (const [x, z] of [[7.2, 3.6], [-3.6, 0.6], [1.9, -3.4]]) { D.cyl(x, z, DECK, DECK + 2.4, 0.035, 0.035, 5, 0x4a4b4c, G, false); knob(D, x, DECK + 2.5, z, 0.14, 0.14, 0xffe2a6); } }
  // The back of the front section, with a door to the terrace.
  { const a = T[2], b = T[3], q = k.wall(a[0] + HX, a[1] + HZ, b[0] + HX, b[1] + HZ, RY).frame(), E = q.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]); /* The ladder to the lantern goes up between them, see landmarks/table. */ for (const z of [-l * 0.32, l * 0.32]) { strip(E, 0.04, z - 0.45, z + 0.45, z > 0 ? DECK + 0.9 : DECK, DECK + 2.5, z > 0 ? PANE : 0x3d4446, z > 0 ? M.WINDOW : 0); E.box(0.08, DECK + 2.58, z, 0.16, 0.16, 1.2, PALE, 0, 'k'); } for (const z of [-l * 0.16, l * 0.16, l * 0.48, -l * 0.48]) E.box(0.1, (DECK + SHOULDER) / 2, z, 0.2, SHOULDER - DECK, 0.4, STONE, CUT, 'kb'); }
}
