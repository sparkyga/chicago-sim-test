import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import * as P from './parts';

const CUT = M.CONCRETE;
/** Carling Hotel, 1512 North LaSalle, after a photo: yellow terra cotta around the arches of the ground floor, fluted pilasters, a raised middle with a striped frieze. */
export function carling(k: Kit) {
  k.cast = 60; const Y = 0xd8c07c, BAND = 0xc9ae68, FR = 0x262421, p = k.wall(1385.6, 1158, 1385.1, 1134.6), S = p.draw, L = 23.4, H = 3.7;
  S.quad([0.05, -0.4, L / 2], [0.05, -0.4, -L / 2], [0.05, H, -L / 2], [0.05, H, L / 2], 0xb39d7a, M.BRICK); for (const v of [0.5, 1.1, 1.7, 2.3, 2.9]) S.box(0.06, v, 0, 0.06, 0.05, L, 0x8d7a5e, 0, 'k');
  for (const z of [10.4, 8.4, 5.7, 3.7, -3.3, -5.1, -7.3, -9, -10.7]) win(S, 0.07, 0.45, z, 1.35, 2.75, { arch: true, cols: 2, rows: 2, frame: FR, trim: Y, surround: 0.24, lit: z > 0 });
  S.box(0.16, 1.65, 0.2, 0.32, 3.5, 2.6, Y, CUT, 'kb'); win(S, 0.33, 0.05, 0.2, 1.5, 2.9, { arch: true, cols: 2, rows: 3, frame: 0x5a3a28, trim: BAND, sill: false, surround: 0.12, lit: true });
  S.box(0.16, H + 0.12, 0, 0.36, 0.3, L + 0.1, Y, CUT, 'k'); for (let i = 0; i < 40; i++) S.box(0.24, H - 0.14, -L / 2 + (L * (i + 0.5)) / 40, 0.14, 0.18, 0.3, BAND, CUT, 'k');
  for (const z of [5.4, 1.8, -1.8, -5.4]) { S.box(0.12, 8, z, 0.24, 8.2, 0.62, Y, CUT, 'k'); for (const u of [-0.16, 0, 0.16]) S.box(0.25, 8, z + u, 0.03, 7.6, 0.06, BAND, 0, 'k'); S.box(0.17, 12.2, z, 0.34, 0.4, 0.85, Y, CUT, 'k'); }
  S.box(0, 13, 0, 0.7, 1.3, 11.6, 0xc3aa7e, M.BRICK, 'b'); S.box(0.05, 12.5, 0, 0.8, 0.22, 11.9, Y, CUT); S.box(0.05, 13.7, 0, 0.85, 0.24, 12, Y, CUT); for (let i = 0; i < 26; i++) S.box(0.37, 13.05, -5.4 + i * 0.432, 0.05, 0.75, 0.2, BAND, 0, 'k'); S.box(0.05, 14, 0, 0.6, 0.35, 8.5, Y, CUT, 'b');
  p.board(3.2, 0.42, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CARLING HOTEL', w / 2, h / 2, w * 0.96, h * 0.86, '#2a2622'); }, 0.36, 3.5, 0.2, { cut: true, key: 'carling' });
}
/** Marshall Hotel, 1232 North LaSalle, after a photo and the National Register: two tall arched panels of limestone, green tile between them and a stepped gable with an urn. */
export function marshall(k: Kit) {
  k.cast = 60; const ST = 0xc9bfa8, BR = 0x7f6d61, TILE = 0x2f4a40, p = k.wall(1397.7, 1695.6, 1397, 1669.8), S = p.draw, L = 25.8, y = 12.6;
  for (const v of [3.7, 9.4]) S.box(0.14, v, 0, 0.3, 0.26, L + 0.06, ST, CUT, 'k');
  for (const z of [6.6, 0, -6.6]) { const w = 1.9; for (const s of [1, -1]) S.box(0.1, 6.2, z + (s * w) / 2, 0.2, 4.4, 0.16, ST, CUT, 'k'); for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, b = (Math.PI * (i + 1)) / 8, q = (t: number, r: number) => [0.18, 8.4 + Math.sin(t) * r * 0.75, z + Math.cos(t) * r]; S.quad(q(a, w / 2 - 0.08), q(a, w / 2 + 0.1), q(b, w / 2 + 0.1), q(b, w / 2 - 0.08), ST, CUT); } S.box(0.1, 3.98, z, 0.24, 0.2, w + 0.4, ST, CUT, 'k'); }
  for (const s of [1, -1]) { const a = s * 4.6, b = s * (L / 2 + 0.1), m = (a + b) / 2, l = Math.abs(b - a); S.quad([0.75, y - 0.7, m + l / 2], [0.75, y - 0.7, m - l / 2], [-0.4, y + 0.75, m - l / 2], [-0.4, y + 0.75, m + l / 2], TILE, M.SHINGLE, true); S.box(0.35, y - 0.78, m, 0.8, 0.12, l, 0x4a3f36); for (let i = 0; i < 7; i++) S.box(0.35, y - 0.95, m - l / 2 + (l * (i + 0.5)) / 7, 0.65, 0.24, 0.16, 0x4a3f36, 0, 'k'); }
  P.parapet(p, { y: y - 0.1, z: 0, w: 9.2, h: 2.1, shape: 'gable', wall: BR, trim: ST, x: 0.08 }); S.cyl(0.1, 0, y + 2, y + 2.3, 0.22, 0.16, 8, ST, CUT); S.cyl(0.1, 0, y + 2.3, y + 2.95, 0.16, 0.42, 10, ST, CUT); S.ball(0.1, y + 3, 0, 0.36, 0.2, 0.36, 8, ST, CUT);
  S.box(0.18, 1.7, 0, 0.36, 3.5, 2.8, ST, CUT, 'kb'); win(S, 0.37, 0.05, 0, 1.7, 2.8, { arch: true, cols: 2, rows: 3, frame: 0x2a2826, trim: ST, sill: false, lit: true });
}

type C = CanvasRenderingContext2D;
/** LaSalle Towers, painted walls after Richard Haas, drawn anew and much simpler: what looks like windows, bays and stone is flat paint. */
const paint = (side: 'east' | 'south' | 'north') => (c: C, w: number, h: number) => {
  const T = '#c9a183', D = '#a67f63', L = '#e3c8ab', G = '#5d6f78', K = '#3d4a52'; box(c, 0, 0, w, h, T);
  const rows = 15, r = h / 19, x = (n: number) => (w * n) / 12, pane = (a: number, y: number, b: number, hh: number, tone = G) => { box(c, a - 1, y - 1, b + 2, hh + 2, L); box(c, a, y, b, hh, tone); box(c, a, y + hh / 2, b, 1, L); };
  for (let i = 0; i < 24; i++) box(c, 0, h - r * 2.4 + i * 3 * (r / 10), w, 1, D); // cut stone below
  if (side === 'east') { // rows of round bays between flat windows, a heavy cornice with a round window over it
    for (const u of [2, 5, 8]) { const g = c.createLinearGradient(x(u), 0, x(u + 2), 0); g.addColorStop(0, D); g.addColorStop(0.45, L); g.addColorStop(1, '#8d694f'); c.fillStyle = g; c.fillRect(x(u), r * 2.6, x(2), r * 14); }
    for (let i = 0; i < rows - 1; i++) { const y = r * (2.8 + i); for (const u of [2, 5, 8]) for (const [a, b] of [[0.12, 0.42], [0.62, 0.78], [1.48, 0.4]]) pane(x(u + a), y + r * 0.16, x(b), r * 0.62, i % 4 === 1 ? K : G); for (const u of [0.55, 4.25, 7.25, 10.75]) pane(x(u), y + r * 0.16, x(0.5), r * 0.62); }
  } else if (side === 'south') { // the golden arch at the foot, a round window high up, tall panes with a reflection between them
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const y = r * (5 + i * 0.92); pane(x(3 + j), y, x(0.84), r * 0.78, (i + j) % 5 === 0 ? '#7d8f97' : G); } c.fillStyle = '#d8c39a'; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(w * 0.42, r * 13); c.lineTo(w * 0.42, r * 8); c.lineTo(w * 0.46, r * 7); c.lineTo(w * 0.5, r * 5.4); c.lineTo(w * 0.54, r * 7); c.lineTo(w * 0.58, r * 8); c.lineTo(w * 0.58, r * 13); c.fill(); c.globalAlpha = 1;
    for (let i = 7; i > 0; i--) { c.fillStyle = i % 2 ? '#d3a441' : '#b5542f'; c.beginPath(); c.arc(w / 2, h - r * 1.9, x(0.42 * i + 0.9), Math.PI, 0); c.lineTo(w / 2 + x(0.42 * i + 0.9), h); c.lineTo(w / 2 - x(0.42 * i + 0.9), h); c.fill(); } c.fillStyle = '#2b2a2c'; c.beginPath(); c.arc(w / 2, h - r * 1.9, x(1.1), Math.PI, 0); c.lineTo(w / 2 + x(1.1), h); c.lineTo(w / 2 - x(1.1), h); c.fill();
    c.strokeStyle = L; c.lineWidth = r * 0.3; c.beginPath(); c.arc(w / 2, r * 2.7, r * 1.35, 0, 7); c.stroke(); c.fillStyle = K; c.fill(); c.strokeStyle = '#d3a441'; c.lineWidth = r * 0.1; for (const q of [0, 0.79, 1.57, 2.36]) { c.beginPath(); c.moveTo(w / 2 - Math.cos(q) * r * 1.2, r * 2.7 - Math.sin(q) * r * 1.2); c.lineTo(w / 2 + Math.cos(q) * r * 1.2, r * 2.7 + Math.sin(q) * r * 1.2); c.stroke(); }
  } else for (let i = 0; i < rows - 1; i++) for (let j = 0; j < 10; j++) pane(x(1 + j), r * (2.8 + i), x(0.86), r * 0.84, Math.abs(j - 5) < 3 && i > 4 + Math.abs(j - 5) ? '#a9977f' : (i * 3 + j) % 7 ? G : '#7d8f97'); // glass that mirrors a tower
  box(c, 0, 0, w, r * 0.9, D); box(c, 0, r * 0.9, w, r * 0.25, L); for (let i = 0; i < 26; i++) box(c, (w * i) / 26, r * 1.15, w / 60, r * 0.4, D); if (side === 'east') { c.strokeStyle = L; c.lineWidth = r * 0.22; c.fillStyle = K; c.beginPath(); c.arc(w / 2, r * 1.5, r * 0.85, 0, 7); c.fill(); c.stroke(); }
};
export function haas(k: Kit) {
  k.cast = 0; const H = 54, at = [[1446.5, 1746.1, 1445.7, 1718.2, 'east'], [1432.6, 1746.5, 1446.5, 1746.1, 'south'], [1445.7, 1718.2, 1431.8, 1718.6, 'north']] as const;
  for (const [ax, az, bx, bz, side] of at) { const p = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az); p.draw.quad([0.06, 3.4, l / 2], [0.06, 3.4, -l / 2], [0.06, H, -l / 2], [0.06, H, l / 2], 0xc9a183); p.board(l, H - 3.6, paint(side), 0.1, (H + 3.6) / 2, 0, { px: side === 'east' ? 14 : 18, cut: true, key: side }); }
}

/** The store at North Avenue and Clybourn: two long walls of brushed steel, at each end a front all of glass set back under the roof. */
export function steelbox(k: Kit) {
  k.cast = 90; const STEEL = 0x91979b, SEAM = 0x6f7578, H = 8.15;
  for (const [ax, az, bx, bz] of [[116.1, 1019.2, 116.8, 1066.8], [132.4, 1066.4, 131.8, 1018.8]]) { const p = k.wall(ax, az, bx, bz), S = p.draw, l = Math.hypot(bx - ax, bz - az); S.box(0.1, H / 2 - 0.2, 0, 0.2, H + 0.4, l + 2.4, STEEL, M.GLOSS, 'b'); for (let i = 1; i < 22; i++) S.box(0.21, H / 2, -l / 2 - 1.2 + ((l + 2.4) * i) / 22, 0.03, H, 0.05, SEAM, 0, 'k'); for (const v of [2.7, 5.4]) S.box(0.21, v, 0, 0.03, 0.05, l + 2.4, SEAM, 0, 'k'); }
  for (const [ax, az, bx, bz] of [[131.8, 1018.8, 116.1, 1019.2], [116.8, 1066.8, 132.4, 1066.4]]) { const p = k.wall(ax, az, bx, bz), S = p.draw, l = Math.hypot(bx - ax, bz - az); S.box(0.6, H - 0.35, 0, 1.2, 1, l + 0.2, STEEL, M.GLOSS); // after two photos of 2017: one sheet of glass in narrow steel, behind it a bright room with rows of tables, white lamps in long lines under the ceiling, doors in the middle
    S.quad([0.06, 0, l / 2 - 0.2], [0.06, 0, -l / 2 + 0.2], [0.06, H - 0.85, -l / 2 + 0.2], [0.06, H - 0.85, l / 2 - 0.2], 0x4c5a62, M.GLASS); S.quad([0.07, 0.1, l / 2 - 0.2], [0.07, 0.1, -l / 2 + 0.2], [0.07, 2.5, -l / 2 + 0.2], [0.07, 2.5, l / 2 - 0.2], 0x7d6a55, M.WINDOW);
    for (let i = 0; i < 5; i++) { const z = -5.6 + i * 2.8; S.box(0.07, 6.1, z, 0.04, 1.3, 0.34, 0xe9e6da, M.LIT, 'k'); S.box(0.08, 0.95, z, 0.05, 0.12, 1.9, 0xb98f62, 0, 'k'); }
    for (let i = 0; i <= 6; i++) S.box(0.12, (H - 0.9) / 2, -l / 2 + 0.25 + ((l - 0.5) * i) / 6, 0.14, H - 0.9, 0.06, 0xa9afb2); S.box(0.13, 2.75, 0, 0.12, 0.08, l - 0.4, 0xa9afb2); for (const z of [-1.3, 0, 1.3]) S.box(0.13, 1.35, z, 0.1, 2.7, 0.07, 0x8d9295); for (const z of [-0.15, 0.15]) S.box(0.22, 1.2, z, 0.05, 1.1, 0.05, 0xc9cdce); }
}

/** Small open places: benches and a fountain at Armitage and Larrabee, the sliver of green where Eugenie, Clark and LaSalle meet, and the parish sign on North Park. */
export function plaza(k: Kit) { k.cast = 0; for (const [x, z, a] of [[494, 262, 0], [506, 268, Math.PI], [500, 257, -Math.PI / 2]]) P.bench(k.at(x, z, a)); P.bikeRack(k.at(503, 259)); }
export function sliver(k: Kit) { k.cast = 0; P.parkSign(k.at(1400.4, 757, -Math.PI / 2), { name: 'EUGENIE TRIANGLE' }); P.bench(k.at(1405.6, 755.6, Math.PI * 0.9)); }
export function parish(k: Kit) { k.cast = 0; P.parishSign(k.at(1146.4, 1288.5, Math.PI), { name: 'IMMACULATE CONCEPTION', lines: ['AND ST. JOSEPH PARISH', 'ALL ARE WELCOME'] }); }
