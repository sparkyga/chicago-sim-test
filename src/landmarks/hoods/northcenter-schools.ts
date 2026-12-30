import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { fill, path, planks, ring } from '../exteriors/arches';
import { group, SERIF, box, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { flat, skirt, type XZ } from '../exteriors/roofs';
import { arc, course, CUT, ledge, mass, pole, Q, sashes, sheet } from './northcenter-parts';

const B = M.BRICK;
/** Letters cut into stone. */
const carved = (t: string, bg: string, ink: string): Draw => (c, w, h) => { box(c, 0, 0, w, h, bg); write(c, t, w / 2, h / 2, w * 0.92, h * 0.56, ink, { font: SERIF, weight: 700 }); };

// ------------------------------------------------------------- Bell ----
/** Alexander Graham Bell School, 3730 N Oakley, 1918, after photos: three floors of red brick with sashes in blue-green frames, and on top a parapet in stripes of cream and red brick
 *  between stone piers, with coats of arms at the corners. Two towers with a stone room on top stand beside the assembly hall, whose porch looks at Oakley Avenue. */
const RED = 0x81504a, CREAM = 0xe6d9b4, STONE = 0xc9beab, TEAL = 0x3f6f70, FLOOR = [1.9, 6.1, 10.2], CAP = 13.5;
const crest: Draw = (c, w, h) => {
  box(c, 0, 0, w, h, '#c4b9a5'); c.strokeStyle = '#8f8573'; c.lineWidth = w * 0.03; c.strokeRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9); const s = (k: number, f: string) => { c.fillStyle = f; c.beginPath(); c.moveTo(w * (0.5 - k), h * 0.3); c.lineTo(w * (0.5 + k), h * 0.3); c.quadraticCurveTo(w * (0.5 + k), h * 0.72, w * 0.5, h * 0.84); c.quadraticCurveTo(w * (0.5 - k), h * 0.72, w * (0.5 - k), h * 0.3); c.fill(); };
  s(0.25, '#8f8573'); s(0.21, '#d8cfbd'); c.fillStyle = '#8f8573'; c.fillRect(w * 0.48, h * 0.34, w * 0.04, h * 0.36); c.fillRect(w * 0.36, h * 0.42, w * 0.28, h * 0.05); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w * (0.5 + e * 0.35), h * (0.2 + i * 0.12), w * (i % 2 ? 0.045 : 0.06), 0, 7); c.stroke(); } c.beginPath(); c.arc(w / 2, h * 0.19, w * 0.08, 0, 7); c.fill();
};
/** Stripes, piers and steps on the edge of the roof from `y` up. */
function battlement(S: Shape, p: Place, l: number, y: number, arms = true) {
  course(S, y, l, 0.32, 0.26, STONE); const H = 1.75, n = Math.max(1, Math.round(l / 3.7)), c = l / n, big = arms && l > 6;
  sheet(S, 0.05, y, y + H, -l / 2, l / 2, RED, B); for (const e of [0.42, 0.84, 1.26]) sheet(S, 0.07, y + e, y + e + 0.21, -l / 2, l / 2, CREAM, B); S.box(-0.12, y + H + 0.08, 0, 0.52, 0.17, l + 0.1, STONE, CUT, 'k');
  for (let i = 0; i <= n; i++) { const z = -l / 2 + c * i, end = i === 0 || i === n; S.box(0.06, y + 1.2, z, 0.42, 2.7, end ? 0.62 : 0.5, STONE, CUT, 'b'); }
  for (let i = 0; i < n; i++) { const z = -l / 2 + c * (i + 0.5); if (big && (i === 0 || i === n - 1)) { S.box(-0.02, y + 1.45, z, 0.36, 2.6, 1.9, STONE, CUT, 'b'); S.box(-0.02, y + 2.85, z, 0.36, 0.3, 1.2, STONE, CUT, 'b'); p.board(1.6, 1.9, crest, 0.18, y + 1.6, z, { on: true, key: 'crest', px: 50 }); } else { S.box(-0.12, y + H + 0.36, z, 0.4, 0.42, c * 0.5, STONE, CUT, 'kb'); } }
}
/** Three floors of sashes in threes under stone lintels, between flat piers. */
function rooms(S: Shape, l: number, i: number, o: { n?: number; w?: number; top?: number } = {}) {
  const n = o.n ?? Math.max(1, Math.round(l / 5.7)), c = l / n, w = o.w ?? Math.min(3.5, c - 1.3);
  S.box(0.06, 0.1, 0, 0.14, 2.0, l + 0.12, STONE, CUT, 'kb'); course(S, 5.35, l, 0.26, 0.14, STONE);
  for (let j = 0; j < n; j++) { const z = -l / 2 + c * (j + 0.5); if (w > 0.8) FLOOR.forEach((y, f) => { if (y > (o.top ?? 99)) return; sashes(S, y, z, w, 2.55, w > 2.4 ? 3 : w > 1.4 ? 2 : 1, TEAL, i * 7 + j * 3 + f); for (const e of [-0.13, 2.7]) ledge(S, y + e, z, w + 0.3, e > 0 ? 0.32 : 0.2, 0.12, STONE); }); if (j) S.box(0.09, 7.2, z - c / 2, 0.18, 12.4, 0.75, RED, B, 'ktb'); }
  if (l > 3) for (const s of [1, -1]) S.box(0.09, 7.2, s * (l / 2 - 0.5), 0.18, 12.4, 1, RED, B, 'ktb');
}
const BELL: XZ[] = [[-3063.09, -3292.46], [-3062.56, -3259.63], [-3051.01, -3259.82], [-3050.33, -3217.92], [-3029.12, -3219.05], [-3029.2, -3260.61], [-3023.08, -3260.7], [-3023.16, -3266.93], [-3007.21, -3267.15], [-3007.4, -3286.2], [-3023.79, -3285.96], [-3023.89, -3292.37], [-3030.44, -3292.28], [-3031.02, -3329.35], [-3052.95, -3329.01], [-3052.36, -3292.63]];
/** The wing of 2014 at its south end, after pictures of the building commission and street photos of April 2024: glass along the yard, two floors behind grey ribbed metal, a strip of windows under the roof, mauve brown brick toward Claremont and Waveland Avenue. */
const WING: XZ[] = [[-3057.07, -3217.81], [-3056.62, -3189.8], [-3028.53, -3190.26], [-3028.6, -3194.9], [-3021.62, -3195.01], [-3022.01, -3219.15]];
const PORCH: XZ[] = [[-3007.23, -3269.02], [-3002.62, -3269.09], [-3002.85, -3284.96], [-3007.4, -3284.88]];
function bell(k: Kit) {
  const y0 = 5.2, { p } = mass(k, BELL, y0, CAP, RED, (S, l, i, q) => { if (i === 8) { course(S, 11, l, 0.3, 0.14, STONE); battlement(S, q, l, CAP); return; } if (i === 5 || i === 6 || i === 10 || i === 11) return; const end = i === 3 || i === 13; rooms(S, l, i, end ? { n: 1, w: 3.6 } : {}); if (end) for (const e of [-1, 1]) for (const y of [9.6, 12.6]) S.box(0.06, y, e * l * 0.31, 0.12, 0.3, l * 0.24, STONE, CUT, 'k'); battlement(S, q, l, CAP); }, { low: 0.1, roof: 0xa9a399 });
  wing(k, y0); p.frame();
  // The two towers: a door in an arch, tall windows over it, and a room of stone with pinnacled corners.
  for (const [x, z] of [[-3026.2, -3263.8], [-3026.95, -3289.15]] as const) {
    const [u, , v] = p.local(x, 0, z), D = p.draw, h = 3.2, T = 20.2; p.box(u, (CAP + 15.4) / 2, v, h * 2, 15.4 - CAP, h * 2, RED, B, 'b'); p.box(u, 17.4, v, h * 2 - 0.2, 4.2, h * 2 - 0.2, STONE, CUT, 'b'); p.block([[u - h, v - h], [u + h, v - h], [u + h, v + h], [u - h, v + h]], CAP, 19.4);
    for (const t of [0, 1, 2, 3]) {
      const S = p.frame(u, 0, v, t * Q).draw; for (const e of [0.3, 0.72, 1.14, 1.56]) sheet(S, h + 0.03, CAP + e, CAP + e + 0.21, -h, h, CREAM, B); S.box(h + 0.06, 15.5, 0, 0.3, 0.3, h * 2 + 0.3, STONE, CUT, 'k');
      sashes(S, 15.95, 0, 3, 1.95, 3, TEAL, x + t, h - 0.05); S.box(h, 18.25, 0, 0.3, 0.3, h * 2, STONE, CUT, 'k'); S.box(h - 0.15, 19.8, 0, 0.36, 1.9, 2.6, STONE, CUT, 'b'); S.box(h - 0.15, 20.85, 0, 0.36, 0.4, 1.7, STONE, CUT, 'b'); p.board(2, 1.7, crest, h + 0.05, 19.75, 0, { on: true, key: 'crest2', px: 50 }); for (const s of [1, -1]) S.box(h - 0.15, 19.55, s * 2.2, 0.34, 0.9, 0.9, STONE, CUT, 'b');
      if (t === 0) { S.box(h + 0.05, 0.1, 0, 0.14, 2, h * 2, STONE, CUT, 'kb'); fill(S, h + 0.05, 0.3, 0, 1.55, 2.1, 0x2c2a27, 0, 10); planks(S, h + 0.06, 0.3, 0, 1.4, 2.3, 0x37605f); ring(S, h, 0.3, 0, 1.55, 0.45, 2.1, 0.3, STONE, CUT); for (const [y, H] of [[5.9, 2.6], [10, 2.9]]) { S.box(h + 0.05, y + H / 2, 0, 0.12, H + 0.6, 2.9, STONE, CUT, 'k'); sashes(S, y, 0, 2.2, H, 2, TEAL, y, h + 0.13); } S.box(h + 0.4, 0.05, 0, 1.4, 0.5, 4, STONE, CUT, 'b'); }
    }
    p.frame(); for (const s of [1, -1]) for (const e of [1, -1]) { D.box(u + s * (h - 0.1), 16.6, v + e * (h - 0.1), 0.72, 6.4, 0.72, RED, B, 'b'); for (let i = 0; i < 9; i++) D.box(u + s * (h - 0.1), 13.9 + i * 0.68, v + e * (h - 0.1), 0.76, 0.32, 0.76, CREAM, B, 'tb'); D.box(u + s * (h - 0.1), (19.8 + T) / 2, v + e * (h - 0.1), 0.95, 0.8, 0.95, STONE, CUT); }
  }
  // The porch: a wide stone arch, a bay of tall windows over it, buttresses, and the name.
  mass(k, PORCH, y0, 10.4, RED, (S, l, i, q) => {
    S.box(0.06, 0.1, 0, 0.14, 2.2, l + 0.12, STONE, CUT, 'kb'); if (i === 2 || i === 0) { if (i === 0) { sashes(S, 5.9, 0, 0.9, 2.4, 1, TEAL, 3); } battlement(S, q, l, 10.2, false); return; } if (i !== 1) return;
    for (const s of [1, -1]) { battlementHalf(S, q, s); for (const z of [3.5, l / 2 - 0.3]) { S.box(0.35, 5, s * z, 0.7, 10.6, 0.9, RED, B, 'kb'); S.box(0.4, 5.9, s * z, 0.95, 0.4, 1.06, STONE, CUT, 'k'); S.box(0.3, 10.9, s * z, 0.8, 1.4, 1, STONE, CUT); } S.box(0.05, 7.7, s * 5.5, 0.12, 3.1, 1.7, STONE, CUT, 'k'); fill(S, 0.13, 6.4, s * 5.5, 0.5, 1.8, 0x3b4b50, M.GLASS, 8); S.box(0.04, 2.9, s * 5.5, 0.08, 1.7, 0.7, 0x2f3b40, M.GLASS, 'k'); }
    fill(S, 0.06, 0.35, 0, 2.6, 2.6, STONE, CUT, 14); ring(S, 0, 0.35, 0, 2.5, 0.65, 2.6, 0.5, STONE, CUT, { n: 16 }); for (const z of [-1.45, 0, 1.45]) { S.box(0.13, 1.65, z, 0.08, 2.5, 1.3, 0x37605f, M.BOARDS, 'k'); S.box(0.18, 2.1, z, 0.04, 1, 0.8, 0x33424a, M.GLASS, 'k'); } fill(S, 0.12, 3.6, 0, 2.05, 0, 0x33424a, M.GLASS, 10); for (const z of [-1, 0, 1]) S.box(0.15, 4.4, z, 0.08, 1.6, 0.1, TEAL, 0, 'k');
    q.board(5, 0.5, carved('ALEXANDER GRAHAM BELL PUBLIC SCHOOL', '#c9beab', '#4a4338'), 0.24, 3.25, 0, { on: true, px: 64 });
    // The bay on the arch.
    S.box(0.55, 8.25, 0, 1.1, 4.1, 2.9, STONE, CUT, 'kb'); S.quad([0, 5.4, 1.45], [0, 5.4, -1.45], [1.1, 6.2, -1.45], [1.1, 6.2, 1.45], STONE, CUT); for (const z of [-0.9, 0, 0.9]) fill(S, 1.13, 6.9, z, 0.34, 1.9, 0x3b4b50, M.GLASS, 6); for (const s of [1, -1]) { S.box(0.06, 8.2, s * 2.25, 0.14, 4, 1.4, STONE, CUT, 'k'); fill(S, 0.15, 6.9, s * 2.2, 0.42, 1.9, 0x3b4b50, M.GLASS, 6); } for (const z of [-1.2, -0.4, 0.4, 1.2]) S.box(0.95, 10.55, z, 0.4, 0.6, 0.42, STONE, CUT, 'b');
    sheet(S, 0.02, 10.2, 13.4, -3.2, 3.2, RED, B); for (let e = 10.6; e < 13.2; e += 0.42) sheet(S, 0.04, e, e + 0.21, -3.2, 3.2, CREAM, B); S.box(-0.2, 11.8, 0, 0.36, 3.2, 6.4, RED, B, 'b'); S.box(-0.05, 13.5, 0, 0.6, 0.3, 6.6, STONE, CUT); S.box(0, 13.1, 0, 0.36, 2.6, 2.3, STONE, CUT); q.board(1.9, 2.1, crest, 0.2, 13.1, 0, { on: true, key: 'crest', px: 50 }); for (const s of [1, -1]) S.box(0, 12.3, s * 3.3, 0.7, 3.4, 0.8, STONE, CUT);
  }, { low: 0.3, roof: 0xa9a399 });
  // Walls of the wing beside the towers, the chimney, steps.
  const q = k.at(-3042, -3290, 0, y0); q.draw.cyl(0, 0, 13, 24, 1.15, 0.95, 10, RED, B); for (const y of [22.6, 24]) q.draw.cyl(0, 0, y, y + 0.35, 1.15, 1.15, 10, STONE, CUT);
  const s = k.wall(-3002.62, -3269.09, -3002.85, -3284.96, y0); for (let i = 0; i < 2; i++) s.floor(0, -3.6 - 0.4 * (1 - i), 2.4 - i * 0.8, 3.6 + 0.4 * (1 - i), 0.17 * (i + 1), 0xbfb6a5, CUT, 0.5); path(s, 2.3, 16, -1.9, 1.9, 0xc9c1b1); const f = k.at(-2990.5, -3262, 0); pole(f, 0, 0, 10.5);
}
function wing(k: Kit, y0: number) {
  const H = 11.2, metal = 0xb4b9bb, brick = 0x85695f, bar = 0x4b5256;
  const corner = (S: Shape, side: number) => { const l = 28.03, z = (side * l) / 2 - side * 1.5; sheet(S, 0.02, 6.2, 9.4, z - 1.5, z + 1.5, 0xd9dcd6); for (let c = 0; c < 2; c++) for (const [y, h] of [[6.28, 0.95], [7.31, 2.0]]) sheet(S, 0.04, y, y + h, z - 1.42 + c * 1.45, z - 0.05 + c * 1.45, 0x7fa39a, M.WINDOW); };
  mass(k, WING, y0, H, brick, (S, l, i) => {
    S.box(-0.1, H, 0, 0.5, 0.18, l, 0x8d9396, 0, 'k');
    if (i === 0) { // toward Claremont Avenue: nine tall windows high up, pale green glass round the corner
      for (let j = 0; j < 9; j++) { const z = l / 2 - 1.6 - j * 2.45 - (j > 4 ? 0.7 : 0); sheet(S, 0.02, 6.6, 9.2, z - 0.62, z + 0.62, 0xd9dcd6); sheet(S, 0.04, 6.68, 9.12, z - 0.54, z + 0.54, j % 3 ? 0x5a7a78 : 0x3d4c55, M.WINDOW); S.box(0.06, 7.3, z, 0.06, 0.08, 1.2, 0xd9dcd6, 0, 'k'); S.box(0.1, 6.5, z, 0.2, 0.14, 1.4, 0xa79f94, CUT, 'k'); }
      for (const z of [l * 0.3, 0, -l * 0.28]) for (let q = 0; q < 4; q++) S.box(0.05, 2.4 + q * 0.16, z, 0.1, 0.09, 1.3, 0x6f6a66, 0, 'k'); corner(S, -1); return;
    }
    if (i === 1) { // toward Waveland Avenue: a plain wall, a strip of glass from the ground to the roof with the door in it
      corner(S, 1); sheet(S, 0.02, 1.7, 2.7, l / 2 - 9.6, l / 2 - 8.6, 0x3a4a52, M.GLASS); for (let q = 0; q < 5; q++) S.box(0.05, 1.8 + q * 0.18, l / 2 - 6.6, 0.1, 0.1, 1.3, 0x6f6a66, 0, 'k');
      const z = -l * 0.12, w = 3.2; sheet(S, 0.02, 0, H - 1.3, z - w / 2, z + w / 2, bar); for (let y = 0; y < 7; y++) for (let c = 0; c < 3; c++) if (y || c !== 1) sheet(S, 0.04, y * 1.4 + 0.06, y * 1.4 + 1.34, z - w / 2 + (w * c) / 3 + 0.05, z - w / 2 + (w * (c + 1)) / 3 - 0.05, (y + c) % 3 ? 0x5f8088 : 0x46606a, M.WINDOW); S.box(0.07, 1.1, z, 0.06, 2.2, 1.0, 0x6a7478, 0, 'k'); sheet(S, 0.11, 0.3, 2.0, z - 0.36, z + 0.36, 0x46606a, M.WINDOW); S.box(0.5, 2.5, z, 1.0, 0.14, w + 0.6, 0x8d9396, 0); S.box(0.12, 6.8, z + w / 2 + 0.35, 0.24, 1.8, 0.5, 0xd8a52e, 0, 'k'); return;
    }
    sheet(S, 0.05, 4.0, 9.7, -l / 2, l / 2, metal, M.CORRUGATED); S.box(0.06, 9.7, 0, 0.12, 0.1, l, 0x8d9396, 0, 'k'); S.box(0.12, 3.95, 0, 0.3, 0.24, l + 0.1, 0x7d8386, 0, 'k');
    for (const [y, h, c, pane] of [[0.15, 3.7, 1.5, 0x3a4a52], [9.75, 1.3, 1.5, 0x4a5a62]] as const) { const n = Math.max(1, Math.round(l / c)); for (let j = 0; j < n; j++) sheet(S, 0.06, y, y + h, -l / 2 + (l * j) / n, -l / 2 + (l * (j + 1)) / n, pane + (j % 3) * 0x040404, (j * 7) % 5 < 2 ? M.WINDOW : M.GLASS); for (let j = 0; j <= n; j++) S.box(0.1, y + h / 2, -l / 2 + (l * j) / n, 0.1, h, 0.07, bar, 0, 'ktb'); if (h > 3) S.box(0.1, 2.5, 0, 0.1, 0.08, l, bar, 0, 'k'); }
  }, { low: 0.3, roof: 0xc4c3bd });
}
function battlementHalf(S: Shape, _p: Place, s: number) { const a = 3.9, b = 7.7, m = (s * (a + b)) / 2, w = b - a; S.box(0.12, 10.2, m, 0.3, 0.3, w, STONE, CUT, 'k'); for (const e of [10.4, 10.8, 11.2]) sheet(S, 0.05, e, e + 0.21, Math.min(s * a, s * b), Math.max(s * a, s * b), CREAM, B); S.box(-0.1, 10.95, m, 0.3, 1.3, w, RED, B, 'b'); S.box(-0.1, 11.68, m, 0.5, 0.2, w, STONE, CUT); }

// ------------------------------------------------------------- Jahn ----
/** Friedrich Ludwig Jahn School, 3149 N Wolcott, by Dwight Perkins, 1908, after a photo: brown-yellow brick, two floors of classrooms under tall round arches, a row of small windows on top
 *  of them, and a hipped roof of red-brown tiles with wide eaves, a little higher over both ends. */
const JAHN: XZ[] = [[-2111.25, -2160.0], [-2110.9, -2146.12], [-2108.77, -2146.26], [-2107.99, -2109.52], [-2110.28, -2109.39], [-2109.94, -2095.36], [-2079.91, -2096.04], [-2080.11, -2108.38], [-2072.04, -2108.62], [-2072.26, -2119.6], [-2070.73, -2119.59], [-2071.2, -2137.73], [-2072.72, -2137.58], [-2073.4, -2166.25], [-2083.16, -2166.02], [-2083.05, -2160.69]];
function jahn(k: Kit) {
  const wall = 0xa58562, trim = 0xcfc0a0, frame = 0xd8cdb2, tile = 0x8c4c39, H = 14.2, y0 = 5.75;
  const { p, r } = mass(k, JAHN, y0, H, wall, (S, l, i, q) => {
    S.box(0.06, 0.4, 0, 0.14, 2.2, l + 0.12, trim, CUT, 'kb'); course(S, 2.75, l, 0.24, 0.14, trim); course(S, 10.25, l, 0.26, 0.18, trim); if (l < 4) return;
    const n = Math.max(1, Math.round(l / 4.65)), c = l / n, w = Math.min(3.0, c - 1.3), door = i === 2 ? 3 : -1;
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + c * (j + 0.5), a = w / 2, foot = 5.0; if (j) S.box(0.12, 6.4, z - c / 2, 0.24, 7.6, 0.7, wall, B, 'ktb');
      sashes(S, 0.75, z, w * 0.8, 1.25, 3, frame, i + j, 0.15);
      fill(S, 0.02, 3, z, a, foot, trim, CUT, 8); arc(S, 0.05, 3 + foot, z, a, 0.34, 0xb5946f, B, 8); sashes(S, 3.15, z, w - 0.2, 2.2, 3, frame, i * 5 + j); sheet(S, 0.06, 5.28, 5.83, z - w / 2 + 0.05, z + w / 2 - 0.05, trim, CUT); sashes(S, 5.95, z, w - 0.2, 2.0, 3, frame, i * 9 + j); fill(S, 0.06, 8.05, z, a - 0.18, 0, 0x3d4c55, M.GLASS, 8); for (const e of [-w / 6, w / 6]) sheet(S, 0.08, 8, 9, z + e - 0.045, z + e + 0.045, frame);
      ledge(S, 9.75, z, 0.4, 0.55, 0.24, trim);
      sashes(S, 10.75, z, c - 1.1, 2.1, 4, frame, i * 3 + j); S.box(0.1, 11.7, z - c / 2, 0.2, 2.8, 0.55, wall, B, 'ktb'); ledge(S, 12.9, z - c / 2, 0.4, 0.4, 0.14, trim, 0.12);
      if (j === door) { S.box(0.9, 1.6, z, 1.8, 4.4, 4.4, wall, B, 'kb'); S.box(0.95, 3.95, z, 2.1, 0.35, 4.8, trim, CUT); S.box(0.95, 4.35, z, 1.5, 0.5, 3, trim, CUT, 'b'); q.bump(0, 1.8, z - 2.2, z + 2.2, -0.6, 4); S.box(1.83, 1.55, z, 0.08, 2.7, 2.9, 0x4a3426, 0, 'k'); for (const e of [-0.68, 0.68]) { S.box(1.88, 1.5, z + e, 0.06, 2.4, 1.2, 0x6d4a31, M.BOARDS, 'k'); S.box(1.92, 1.9, z + e, 0.04, 1, 0.8, 0x33424a, M.GLASS, 'k'); } q.board(4, 0.48, carved('FRIEDRICH LUDWIG JAHN SCHOOL', '#cfc0a0', '#4b4030'), 1.86, 3.35, z, { on: true, px: 64 }); S.box(2.5, 0.05, z, 1.4, 0.4, 4, trim, CUT, 'b'); }
    }
    S.box(0.1, H - 0.2, 0, 0.3, 0.4, l + 0.2, trim, CUT, 'k');
  }, { low: 0, roof: 0x8d8478 });
  // Roofs: eaves with dark boards under them, three slopes that meet.
  const D = p.draw, L = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }, box4 = (x0: number, x1: number, z0: number, z1: number) => [L(x0, z0), L(x0, z1), L(x1, z1), L(x1, z0)];
  for (const [R, y1, d, y] of [[box4(-2109.8, -2069.6, -2150, -2105), 18.2, 8.5, H - 0.1], [box4(-2111.8, -2078.6, -2111, -2094), 18.9, 7.4, H + 0.05], [box4(-2112.8, -2081.6, -2161.6, -2144.6), 18.9, 7.4, H + 0.05], [box4(-2084.4, -2071.4, -2167.6, -2106.8), 17.4, 5.6, H - 0.15]] as [XZ[], number, number, number][]) { skirt(D, R, y, y1, d, tile, M.TILE, tile); flat(D, [...R], y - 0.02, 0x4f4136); R.forEach((a, i) => { const b = R[(i + 1) % 4]; D.beam([a[0], y - 0.08, a[1]], [b[0], y - 0.08, b[1]], 0.3, 0x51603f); }); D.quad([R[0][0], y - 0.15, R[0][1]], [R[3][0], y - 0.15, R[3][1]], [R[2][0], y - 0.15, R[2][1]], [R[1][0], y - 0.15, R[1][1]], 0x6b5844, 0, true); }
  p.block(r, H, 17.4); pole(k.at(-2127, -2112.5), 0, 0, 9.5);
}

// ----------------------------------------------------------- Alcott ----
/** Alcott College Prep in the old George Schneider School, 2957 N Hoyne, 1890s, after photos: red brick on a ground floor of rough white stone with round arches, three floors of tall windows over stone
 *  bands, a broad cream cornice under a red coping, and on Wellington Avenue a bay with slanted corners over the arched door. */
const ALCOTT: XZ[] = [[-2532.02, -1750.02], [-2530.87, -1702.3], [-2523.71, -1702.4], [-2523.59, -1698.9], [-2512.92, -1699.12], [-2512.89, -1702.62], [-2504.96, -1702.86], [-2505.2, -1710.64], [-2503.38, -1710.78], [-2503.41, -1706.52], [-2496.7, -1706.61], [-2497.59, -1747.77], [-2504.45, -1747.67], [-2504.34, -1742.79], [-2505.56, -1742.65], [-2505.8, -1750.88], [-2514.7, -1750.6], [-2514.7, -1752.2], [-2516.4, -1753.84], [-2522.4, -1753.68], [-2524.1, -1752.0], [-2524.1, -1750.26]];
function alcott(k: Kit) {
  const red = 0x9a5848, stone = 0xd3cdbd, white = 0xe7e2d4, H = 18.4, y0 = 4.45, y = [5.3, 9.55, 13.7];
  const { p } = mass(k, ALCOTT, y0, H, red, (S, l, i) => {
    S.box(0.1, 0.9, 0, 0.2, 3.6, l + 0.2, stone, M.STONE, 'kb'); course(S, 4.5, l, 0.3, 0.2, stone); course(S, 5.2, l, 0.16, 0.12, stone);
    // Cornice and coping.
    S.box(0.2, 16.75, 0, 0.4, 0.3, l + 0.7, white, 0, 'k'); S.box(0.45, 17.15, 0, 0.9, 0.42, l + 1.5, white, 0, 'k'); S.box(0.55, 17.45, 0, 1.1, 0.2, l + 1.9, white, 0, 'k'); S.box(0.02, 18.45, 0, 0.4, 0.16, l + 0.1, 0x86483a, CUT, 'k');
    if (l < 1.5) return; const n = Math.max(1, Math.round(l / 3)), c = l / n, main = i === 18, w = main ? 1.15 : Math.min(1.35, c - 0.7);
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + c * (j + 0.5); y.forEach((v, f) => { sashes(S, v, z, w, 2.5, 1, white, i * 7 + j + f * 3); ledge(S, v + 2.68, z, w + 0.36, 0.34, 0.14, stone); });
      if (main) continue; fill(S, 0.22, 1.35, z, 0.55, 1.25, 0x35434b, M.GLASS, 6); arc(S, 0.06, 2.6, z, 0.55, 0.5, 0xa5604f, B); arc(S, 0.08, 2.6, z, 1.05, 0.12, 0x7c4336, B); sheet(S, 0.24, 1.35, 3.1, z - 0.035, z + 0.035, white);
    }
    for (const v of [y[1] - 0.2, y[2] - 0.2]) course(S, v, l, 0.2, 0.12, stone);
  }, { low: 0.9, roof: 0x9a9488 });
  { const [x, , z] = p.local(-2519.4, 0, -1753.76), S = p.frame(x, 0, z, Q).draw; S.box(0.1, 2.1, 0, 0.5, 4.8, 5.4, stone, M.STONE, 'kb'); fill(S, 0.38, 0.2, 0, 1.6, 2, 0x2b2927, 0, 12); planks(S, 0.4, 0.2, 0, 1.3, 2.5, 0x3a3f42); fill(S, 0.42, 2.75, 0, 1.25, 0, 0x3d4c55, M.GLASS, 8); ring(S, 0.3, 0.2, 0, 1.6, 0.75, 2, 0.3, white, CUT, { n: 14 }); S.box(1, 0.02, 0, 1.5, 0.36, 4, stone, CUT, 'b'); }
  // The name of the old school over two arches on Hoyne Avenue.
  { const [x, , z] = p.local(-2531.45, 0, -1726.2), S = p.frame(x, 0, z, Math.PI).draw; S.box(0.16, 4.15, 0, 0.32, 0.86, 6, 0xa86552, CUT, 'k'); p.board(5.7, 0.66, (c, w, h) => { box(c, 0, 0, w, h, '#a86552'); write(c, 'GEORGE SCHNEIDER', w / 2, h / 2 + 2, w * 0.94, h * 0.62, '#6b3a2c', { font: SERIF, weight: 700 }); write(c, 'GEORGE SCHNEIDER', w / 2, h / 2, w * 0.94, h * 0.62, '#eee4cc', { font: SERIF, weight: 700 }); }, 0.34, 4.15, 0, { on: true, px: 64 }); }
  p.frame(); const s = k.at(-2533.4, -1754.2, Math.PI * 0.75), D = s.draw; for (const e of [1, -1]) D.box(0, 1.5, e * 0.85, 0.14, 3.2, 0.14, 0x24282c, 0, 'b'); s.box(0, 2.35, 0, 0.24, 1.5, 1.9, 0x24282c); s.fence(0, -0.95, 0, 0.95, 0, 1.6); for (const f of [0, Math.PI]) s.board(1.8, 1.4, (c, w, h) => { box(c, 0, 0, w, h, '#20405f'); box(c, w * 0.05, h * 0.56, w * 0.9, h * 0.38, '#e9e6da'); write(c, 'Alcott', w / 2, h * 0.22, w * 0.8, h * 0.26, '#ffffff', { italic: true, font: SERIF }); write(c, 'COLLEGE PREP', w / 2, h * 0.45, w * 0.8, h * 0.12, '#d9e4ee'); write(c, 'WELCOME', w / 2, h * 0.68, w * 0.7, h * 0.12, '#25282b'); write(c, 'BACK', w / 2, h * 0.84, w * 0.7, h * 0.12, '#25282b'); }, f ? -0.13 : 0.13, 2.35, 0, { a: f, px: 70, key: 'alcott' });
}

export function schools(g: Game) {
  const drop = (_x: number, _z: number, ring: XZ[]) => g.world.clearing(ring, { cars: false, doors: true, buildings: true });
  // Trees that would grow out of the walls.
  for (const [x0, x1, z0, z1] of [[-2115, -2107, -2162, -2094], [-3030, -3017, -3262, -3218], [-3024, -3016, -3220, -3193], [-3032, -3018, -3331, -3290]]) g.world.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { furniture: false, cars: false });
  drop(-3040, -3241, [...BELL.slice(0, 4), ...WING, ...BELL.slice(4)]); drop(-2090, -2129, [...JAHN]); drop(-2514, -1727, [...ALCOTT]);
  g.world.clearing([[-3024, -3295], [-2996, -3295], [-2996, -3258], [-3024, -3258]], { cars: false }); g.world.clearing([[-2536, -1760], [-2503, -1760], [-2503, -1749], [-2536, -1749]], { cars: false });
  group(g, 'nc-bell', -3030, -3262, 'chunk', bell); group(g, 'nc-jahn', -2092, -2130, 'chunk', jahn); group(g, 'nc-alcott', -2515, -1727, 'chunk', alcott);
}
