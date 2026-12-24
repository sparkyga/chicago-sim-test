import { M } from '../../game/art';
import { box, SANS, SERIF, write, type Kit, type Place } from './kit';
import { bar, inset, skirt, square, type XZ } from './roofs';
import { sash } from './windows';

/** Smaller things on the west side: the fieldhouses of two parks and the stairs down to the Blue Line. */
const G = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2;

/** Broad tiled roof with wide eaves on a mapped outline, over walls that end at `y`. */
function hat(p: Place, ring: XZ[], y: number, h: number, deep: number, over: number, color: number, soffit: number) {
  const D = p.draw, R = inset(ring, -over), n = R.length;
  R.forEach((a, i) => { const b = R[(i + 1) % n], c = ring[(i + 1) % n], d = ring[i]; D.quad([a[0], y, a[1]], [d[0], y + 0.05, d[1]], [c[0], y + 0.05, c[1]], [b[0], y, b[1]], soffit, M.BOARDS, true); D.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 0.24, b[1]], [a[0], y + 0.24, a[1]], soffit, 0); });
  skirt(D, R, y + 0.24, y + h, deep, color, M.TILE, color); p.block(R, y, y + h * 0.55);
}
const lamp = (p: Place, x: number, y: number, z: number) => { const D = p.draw; D.box(x + 0.12, y + 0.3, z, 0.26, 0.05, 0.05, 0x24282a, G); D.box(x + 0.22, y, z, 0.22, 0.42, 0.22, 0xffe2a6, M.LAMP); D.box(x + 0.22, y + 0.24, z, 0.32, 0.07, 0.32, 0x24282a, G); };
/** Round-headed door of a public building, in a stone frame with the name over it. */
function entry(p: Place, w: number, h: number, name: string, stone: number, css: string, z = 0) {
  const D = p.draw, W = w + 1.5; p.bump(0, 0.45, z - W / 2, z + W / 2, -0.3, h + 1.5);
  D.box(0.22, (h + 1.4) / 2 - 0.2, z, 0.44, h + 1.8, W, stone, CUT, 'kb'); D.box(0.3, h + 1.5, z, 0.76, 0.26, W + 0.4, stone, CUT);
  p.board(W - 0.4, 0.62, (c, a, b) => { box(c, 0, 0, a, b, css); write(c, name, a / 2, b / 2, a * 0.92, b * 0.72, '#4a4036', { font: SERIF, weight: 700 }); }, 0.455, h + 0.95, z, { px: 110 });
  D.box(0.46, h / 2, z, 0.05, h, w, 0x2b343b, M.WINDOW, 'kb'); for (const s of [1, -1]) { D.box(0.5, 1.2, z + (s * w) / 4, 0.06, 2.4, w / 2 - 0.08, 0x5a3420, M.BOARDS, 'kb'); D.box(0.54, 1.55, z + (s * w) / 4, 0.04, 1.2, w / 2 - 0.5, 0x2b343b, M.WINDOW, 'kb'); D.box(0.56, 1.1, z + s * 0.12, 0.05, 0.3, 0.05, 0xc9a24a, G); lamp(p, 0.4, 2.3, z + s * (W / 2 - 0.3)); }
  D.box(0.5, 2.5, z, 0.1, 0.12, w, stone, 0, 'k'); D.box(0.75, 0.02, z, 1, 0.2, W, 0xb9b3a4, CUT, 'b');
}

const local = (p: Place, ring: XZ[]) => ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });

/** Holstein Park: a two-storey brick fieldhouse of 1912 with a porch in the middle of each long side. */
const HOLSTEIN: XZ[] = [[-2940.4, -200.14], [-2940.03, -185.84], [-2922.04, -186.3], [-2921.86, -179.23], [-2916.98, -179.35], [-2916.9, -176.39], [-2905.08, -176.7], [-2905.15, -179.23], [-2900.59, -179.35], [-2900.78, -186.61], [-2882.19, -187.08], [-2882.55, -201.12], [-2900.84, -200.65], [-2900.9, -202.89], [-2922.15, -202.34], [-2922.1, -200.61]];
export function holsteinHouse(k: Kit) {
  const y = k.g.world.surface(-2911, -172).y, p = k.at(-2911, -190, 0, y), st = 0xd8ccb2, tile = 0x5f7a63, H = 12.5 + 5.91 - y;
  // The mapped roof is flat. The tiled one is a guess after other fieldhouses by the same architect.
  hat(p, local(p, HOLSTEIN), H, 2.2, 3, 0.9, tile, 0x6b4a34);
  HOLSTEIN.forEach((a, i) => { const b = HOLSTEIN[(i + 1) % HOLSTEIN.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 4) return; const q = k.wall(a[0], a[1], b[0], b[1], y), E = q.draw; E.box(0.1, 0.45, 0, 0.2, 1.5, l + 0.2, st, CUT, 'kb'); E.box(0.09, 6.35, 0, 0.2, 0.4, l + 0.1, st, CUT, 'k'); E.box(0.12, H - 0.45, 0, 0.26, 0.5, l + 0.1, st, CUT, 'k'); for (const s of [1, -1]) if (l > 9) for (let j = 0; j < 9; j++) E.box(0.05, 1.6 + j * 1.25, s * (l / 2 - (j % 2 ? 0.3 : 0.42)), 0.12, 0.8, j % 2 ? 0.6 : 0.84, st, CUT, 'k'); });
  const s = k.wall(-2916.9, -176.39, -2905.08, -176.7, y), S = s.draw; entry(s, 2.6, 3.4, 'HOLSTEIN PARK', st, '#d8ccb2');
  // A flag over the door, and a board with what goes on inside.
  S.cyl(1.3, 4.6, -0.2, 9.5, 0.06, 0.04, 8, 0xc3c8ca, G); S.ball(1.3, 9.55, 4.6, 0.1, 0.1, 0.1, 8, 0xc9a24a, G); s.post(1.3, 4.6, 0.12, 0, 9); s.board(1.8, 1.1, (c, W, h) => { box(c, 0, 0, W, h, '#ffffff'); box(c, 0, h / 6, W, h / 6, '#8fcbe8'); box(c, 0, (h * 4) / 6, W, h / 6, '#8fcbe8'); c.fillStyle = '#e4002b'; for (let j = 0; j < 4; j++) { c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = h * (i % 2 ? 0.06 : 0.135); c.lineTo(W * (0.2 + 0.2 * j) + Math.sin(a) * r, h / 2 - Math.cos(a) * r); } c.fill(); } }, 1.3, 8.85, 5.55, { both: true, px: 70 });
  s.board(1.5, 1, (c, W, h) => { box(c, 0, 0, W, h, '#2f4a35'); write(c, 'TODAY', W / 2, h * 0.2, W * 0.5, h * 0.15, '#f2ead2'); ['DANCE  9', 'SWIMMING  1', 'BASKETBALL  4', 'CHESS  6'].forEach((t, i) => write(c, t, W / 2, h * (0.42 + i * 0.15), W * 0.8, h * 0.1, '#d9cfae', { font: SANS, weight: 600 })); }, 0.13, 1.9, -3.9, { px: 120 }); S.box(0.06, 1.9, -3.9, 0.12, 1.1, 1.6, 0x24382a, 0, 'k');
}

/** Wicker Park: a low brick house with cut corners under a tiled roof, and a lantern in the middle. */
const WICKER: XZ[] = [[-2233.93, 1320.38], [-2233.76, 1337.15], [-2230.73, 1340.06], [-2227.54, 1339.94], [-2227.55, 1341.16], [-2230.93, 1344.48], [-2230.96, 1348.75], [-2227.78, 1351.52], [-2223.2, 1351.41], [-2223.22, 1353.54], [-2213.02, 1353.32], [-2213.0, 1351.64], [-2208.58, 1351.52], [-2205.36, 1348.35], [-2205.47, 1343.92], [-2208.8, 1340.85], [-2208.79, 1339.48], [-2206.5, 1339.49], [-2203.28, 1336.47], [-2203.45, 1319.87], [-2206.47, 1316.95], [-2231.02, 1317.5]];
export function wickerHouse(k: Kit) {
  const y = k.g.world.surface(-2218, 1357).y, p = k.at(-2218.5, 1330, 0, y), D = p.draw, st = 0xd8ccb2, tile = 0x7d4a38, H = 5.8 + 6.38 - y;
  hat(p, local(p, WICKER), H, 1.7, 3.2, 0.8, tile, 0x5a4030);
  // The lantern: eight-foot square, glazed all round.
  D.box(0, H + 2, 2, 5, 1.2, 5, st, CUT, 'b'); for (let i = 0; i < 4; i++) { p.frame(Math.cos(i * Q) * 2.3, 0, 2 - Math.sin(i * Q) * 2.3, i * Q); D.box(0.04, H + 3.3, 0, 0.08, 1.4, 4.4, 0x3a4a52, M.WINDOW, 'k'); for (let j = 0; j <= 4; j++) D.box(0.1, H + 3.3, -2.2 + j * 1.1, 0.16, 1.5, 0.16, st, 0, 'k'); } p.frame(); D.box(0, H + 3.3, 2, 4.5, 1.4, 4.5, 0x2b343b, 0, 'tb'); square(D, 0, 2, H + 4, H + 5.7, 2.95, 0.12, tile, M.TILE); D.cyl(0, 2, H + 5.6, H + 6.7, 0.07, 0.03, 6, 0x24282a, G);
  WICKER.forEach((a, i) => { const b = WICKER[(i + 1) % WICKER.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const E = k.wall(a[0], a[1], b[0], b[1], y).draw; E.box(0.08, 0.35, 0, 0.16, 1.3, l + 0.12, st, CUT, 'kb'); E.box(0.07, H - 0.35, 0, 0.16, 0.4, l + 0.08, st, CUT, 'k'); });
  const s = k.wall(-2223.22, 1353.54, -2213.02, 1353.32, y); s.frame(); entry(s, 2.4, 2.7, 'WICKER PARK', st, '#d8ccb2'); for (const z of [-3.6, 3.6]) sash(s.draw, 0, 1.4, z, 1.5, 2.1, st, true);
}

/** Stairs down to the Blue Line: a stone curb with a railing round a dark flight of steps, and the sign over the way in. They
 *  come down from the end with the sign, which is the north end for `n` = 1. The trains below are not on this map. */
export const subway = (x: number, z: number, n: 1 | -1) => (k: Kit) => {
  const p = k.at(x, z, n > 0 ? Q : -Q), D = p.draw, W = 2.2, L = 6.2, st = 0xb4aea1, steel = 0xc8ccca, h = 0.95; // +x looks out of the way in
  for (const s of [1, -1]) D.box(0, h / 2 - 0.1, s * (W / 2 - 0.12), L, h + 0.2, 0.24, st, CUT, 'b'); D.box(-L / 2 + 0.12, h / 2 - 0.1, 0, 0.24, h + 0.2, W, st, CUT, 'b');
  // The ground cannot be opened here, so the flight is drawn as treads that get darker, on a slope of shade.
  for (let i = 0; i < 12; i++) { const t = 1 - i / 11, c = Math.round(26 + 120 * t * t); D.box(L / 2 - 0.25 - i * 0.48, 0.035 + 0.02 * (i % 2), 0, 0.46, 0.03, W - 0.5, (c << 16) | (c << 8) | Math.round(c * 0.94)); D.box(L / 2 - 0.04 - i * 0.48, 0.075, 0, 0.05, 0.02, W - 0.5, i < 6 ? 0xd9b23c : 0x4a3f20); }
  D.quad([-L / 2 + 0.26, 0.05, W / 2 - 0.25], [-L / 2 + 0.26, 0.05, -W / 2 + 0.25], [-L / 2 + 0.26, h, -W / 2 + 0.25], [-L / 2 + 0.26, h, W / 2 - 0.25], 0x15181a);
  p.block([[-L / 2, -W / 2], [L / 2 - 0.3, -W / 2], [L / 2 - 0.3, W / 2], [-L / 2, W / 2]], -0.3, h);
  // Railing on the curb, with a handrail down each side.
  const post = (a: number, b: number) => D.beam([a, h, b], [a, h + 0.62, b], 0.06, steel, G); for (const s of [1, -1]) { for (let i = 0; i <= 4; i++) post(-L / 2 + 0.12 + (i * (L - 0.24)) / 4, s * (W / 2 - 0.12)); for (const y of [h + 0.3, h + 0.62]) D.beam([-L / 2 + 0.12, y, s * (W / 2 - 0.12)], [L / 2 - 0.12, y, s * (W / 2 - 0.12)], 0.05, steel, G); bar(D, [L / 2 - 0.1, 0.9, s * (W / 2 - 0.32)], [-0.6, 0.35, s * (W / 2 - 0.32)], 0.05, steel, G); }
  for (const y of [h + 0.3, h + 0.62]) D.beam([-L / 2 + 0.12, y, -W / 2 + 0.12], [-L / 2 + 0.12, y, W / 2 - 0.12], 0.05, steel, G);
  // Sign on two posts over the first step.
  for (const s of [1, -1]) { D.box(L / 2 - 0.12, 1.45, s * (W / 2 - 0.12), 0.12, 3.1, 0.12, steel, G); p.post(L / 2 - 0.12, s * (W / 2 - 0.12), 0.1, 0, 3); }
  D.box(L / 2 - 0.12, 2.72, 0, 0.16, 0.6, W + 0.3, 0x26292b); for (const f of [0, Math.PI]) p.board(W + 0.2, 0.54, (c, a, b) => { box(c, 0, 0, a, b, '#26292b'); box(c, 0, b * 0.76, a, b * 0.24, '#00a1de'); write(c, 'Division', a * 0.36, b * 0.4, a * 0.56, b * 0.5, '#ffffff', { font: SANS, weight: 700, lit: true }); write(c, 'Blue Line', a * 0.82, b * 0.4, a * 0.28, b * 0.26, '#7fd3f2', { font: SANS, weight: 600, lit: true }); }, L / 2 - 0.12 + (f ? -0.09 : 0.09), 2.72, 0, { a: f, px: 130, key: 'division' });
  D.ball(L / 2 - 0.12, 3.22, W / 2 - 0.12, 0.17, 0.17, 0.17, 10, 0xffe9c0, M.LAMP); D.ball(L / 2 - 0.12, 3.22, -W / 2 + 0.12, 0.17, 0.17, 0.17, 10, 0xffe9c0, M.LAMP);
};
