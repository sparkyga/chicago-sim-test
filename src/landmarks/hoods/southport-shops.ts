import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { canopy, each, mine } from '../exteriors/facade';
import { box, quarter, write, type Draw, type Kit } from '../exteriors/kit';
import { flat, stage, type XZ } from '../exteriors/roofs';
import { rectangle, to } from './southport-play';
import { light, oriel, sides, type Look } from './southport-tied';

/** Shop fronts along Southport Avenue from School Street to Addison, house by house after a photo walk of October 2026. Walls and floors above come from the pages of the book;
 *  the signs say what is sold there, in plain letters of our own. Frame of a front: +x out of it, z to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 8, INK = 0x1d2023, TAN = 0xc9b08a, WHITE = 0xe9e6dd;
const sheet = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
/** Glass in slim bars, `m` panes wide, with a light behind it and a few goods in the window. */
function glass(S: Shape, x: number, z: number, w: number, y0: number, y1: number, m: number, rows: number, bar: number, seed: number) {
  sheet(S, x, z - w / 2, z + w / 2, y0, y1, 0x2a343a, seed % 5 ? M.WINDOW : M.GLASS); for (let j = 0; j <= m; j++) { const v = z - w / 2 + (w * j) / m, t = j % m ? 0.03 : 0.055; sheet(S, x + 0.03, v - t, v + t, y0, y1, bar); } for (let j = 0; j <= rows; j++) { const v = y0 + ((y1 - y0) * (rows > 1 && j === rows - 1 ? rows - 0.7 : j)) / rows; sheet(S, x + 0.035, z - w / 2, z + w / 2, v - 0.04, v + 0.04, bar); }
  const n = Math.round(w / 0.9); for (let i = 0; i < n; i++) { const e = z - w / 2 + (w * (i + 0.5)) / n, r = Math.abs(Math.sin(seed * 7.1 + i * 3.7)), h = 0.35 + r * 0.7; sheet(S, x + 0.012, e - 0.16, e + 0.16, y0 + 0.06, y0 + h, [0xc7a27a, 0x7a8f94, 0xb9604a, 0xd9d0bc, 0x5f7a5a][Math.floor(r * 97) % 5]); }
}
interface Front { a: XZ; b: XZ; top?: number; body: number; code?: number; bar?: number; base?: number; sill?: number; /** Windows from left to right, `d` for a door. */ bays?: string; pier?: number; band?: [number, number]; /** Cloth: colour, depth, and how much of the front it covers. */ cloth?: number; deep?: number; sign?: string; ink?: string; bg?: string; at?: number; hang?: [string, string, string]; lamps?: number; thin?: boolean }
/** One shop: a wall of its own colour from the sidewalk to `top`, windows and doors in it, a sign, a cloth, a board that hangs out. */
function shop(k: Kit, o: Front) {
  const p = k.wall(...o.a, ...o.b), S = p.draw, l = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), { top = 4, body, code = B, bar = INK, base = 0.55, sill = base > 0.3 ? 0xb9b0a0 : 0, bays = 'wdw', pier = 0.35, band, cloth, sign, ink = '#f1ece0', bg, at = 0, lamps = 0, thin = false } = o, X = thin ? 0.02 : 0.12, sum = [...bays].reduce((s, c) => s + (c === 'd' ? 0.55 : 1), 0), u = (l - pier) / sum, gt = top - (sign && !cloth ? 0.95 : cloth !== undefined ? 0.75 : 0.45);
  sheet(S, X, -l / 2, l / 2, -0.6, top, body, code); for (const s of [1, -1]) S.quad([X, -0.6, (s * l) / 2], [0, -0.6, (s * l) / 2], [0, top, (s * l) / 2], [X, top, (s * l) / 2], body, code, true); S.box(X - 0.02, top, 0, 0.3, 0.14, l + 0.06, band?.[1] ?? 0x8d867a, CUT, 'k');
  let z = l / 2 - pier / 2; [...bays].forEach((c, i) => { const w = u * (c === 'd' ? 0.55 : 1), m = z - w / 2; z -= w; if (c === 'd') { glass(S, X + 0.02, m, Math.min(w - 0.15, 1.8), 0.05, gt, w > 1.6 ? 2 : 1, 2, bar, 5); if (!thin) S.box(X + 0.08, 1.1, m - 0.25, 0.05, 0.5, 0.05, 0xb9b4a6); } else { glass(S, X + 0.02, m, w - pier, base, gt, Math.max(1, Math.round((w - pier) / 1.5)), 2, bar, i + Math.round(l * 10)); if (sill && !thin) S.box(X + 0.08, base - 0.07, m, 0.2, 0.12, w - pier + 0.1, sill, CUT, 'k'); } });
  if (band) sheet(S, X + 0.05, -l / 2, l / 2, top - 0.9, top - 0.08, band[0]);
  if (cloth !== undefined) canopy(p, X, 0, l - 0.3, top - 1.35, 1, o.deep ?? 1.15, cloth, 0.24);
  if (sign) { const w = Math.min(l - 0.8, sign.length * 0.42 + 0.6), draw: Draw = (c, W, H) => { if (bg) box(c, 0, 0, W, H, bg); else c.clearRect(0, 0, W, H); write(c, sign, W / 2, H / 2, W * 0.92, H * 0.74, ink, { lit: !!bg, font: 'Overpass, Arial, sans-serif' }); }; if (cloth !== undefined) p.board(w, 0.6, draw, X + (o.deep ?? 1.15) * 0.52, top - 0.82, at, { cut: true, px: 56, lean: Math.atan2(o.deep ?? 1.15, 1) }); else p.board(w, 0.62, draw, X + 0.085, top - 0.48, at, { cut: !bg, px: 56 }); }
  for (let i = 0; i < lamps; i++) { const v = -l / 2 + (l * (i + 0.5)) / lamps; S.beam([X, top + 0.4, v], [X + 0.5, top + 0.5, v], 0.03, INK); S.cyl(X + 0.5, v, top + 0.24, top + 0.46, 0.17, 0.05, 7, INK); }
  if (o.hang) { const [t, fg, back] = o.hang, v = -l / 2 + 0.5, y = top + 0.55; S.beam([0, y + 0.5, v], [1.35, y + 0.5, v], 0.045, INK); S.box(0.75, y, v, 1.05, 0.8, 0.07, parseInt(back.slice(1), 16)); for (const s of [1, -1]) p.board(1.03, 0.78, (c, W, H) => { box(c, 0, 0, W, H, back); write(c, t, W / 2, H / 2, W * 0.82, H * 0.5, fg, { lit: true, font: 'Overpass, Arial, sans-serif' }); }, 0.75, y, v + s * 0.045, { a: (-s * Math.PI) / 2, px: 64, key: `h${t}` }); }
  return p;
}
/** Windows of a floor above the shops, two flat panes in a frame. */
const upper = (S: Shape, z: number, y: number, w: number, h: number, bar: number, seed: number, trim?: number) => { if (trim) { sheet(S, 0.03, z - w / 2 - 0.12, z + w / 2 + 0.12, y + h, y + h + 0.24, trim, CUT); S.box(0.07, y - 0.08, z, 0.16, 0.14, w + 0.24, trim, CUT, 'k'); } sheet(S, 0.035, z - w / 2, z + w / 2, y, y + h, bar); const n = w > 1.5 ? 2 : 1; for (let i = 0; i < n; i++) { const c = z - w / 2 + (w * (i + 0.5)) / n; sheet(S, 0.05, c - w / n / 2 + 0.06, c + w / n / 2 - 0.06, y + 0.06, y + h - 0.06, 0x2f3b42, Math.sin(seed * 9.1 + i * 5) > 0.2 ? M.WINDOW : M.GLASS); } };

// ------------------------------------------------ School to the station ----
function coffee(k: Kit) {
  // 3258: a grey gabled house on a ground floor painted bright blue, around the corner of School Street.
  const BLUE = 0x2b86ad, NAVY = 0x233a63; shop(k, { a: [-1159.41, -2381.3], b: [-1159.65, -2388.3], body: BLUE, code: 0, bar: NAVY, sill: NAVY, bays: 'wdw', sign: 'COFFEE', ink: '#58d6c8', band: [BLUE, NAVY], lamps: 3 }); shop(k, { a: [-1159.75, -2388.3], b: [-1177.2, -2387.85], body: BLUE, code: 0, bar: NAVY, sill: NAVY, bays: 'wwdww', pier: 1.1, sign: 'COFFEE & BREAD', ink: '#58d6c8', band: [BLUE, NAVY], lamps: 5 });
  // 3300: white clapboard, black awnings round the corner, steps with pumpkins or flowers.
  shop(k, { a: [-1159.8, -2408.1], b: [-1160.04, -2416.1], body: 0x2b2d30, code: 0, bays: 'dww', cloth: 0x222426, sign: 'HOMES' });
  // 3335: white stucco with a stepped moulding, a red awning over doors of dark wood.
  { const q = shop(k, { a: [-1140.31, -2520.4], b: [-1138.95, -2509.7], top: 4.5, body: WHITE, code: 0, bar: 0x4a2f22, base: 0.12, bays: 'wwdww', cloth: 0xb82236, deep: 1.3, sign: 'TRATTORIA' }), S = q.draw; for (const [y, d, w] of [[4.65, 0.3, 10.8], [4.95, 0.42, 9.4], [5.2, 0.5, 7.6]] as const) S.box(0, y, 0, d, 0.24, w, 0xf0eee8); S.box(-0.1, 4.9, 0, 0.3, 0.7, 7.8, WHITE); }
}
/** 3356 to 3358, at Roscoe: tan brick, a round tower and square bays in black pressed metal, a corner door in turquoise, a painted wall toward Roscoe. */
const JET: Look = { body: 0x24272c, line: 0x33383f, sash: 0xe9e6dd, panel: 0x2e3238 };
function corner(k: Kit) {
  const A: XZ = [-1165.93, -2575.7], C: XZ = [-1166.5, -2591.8]; shop(k, { a: A, b: [C[0], C[1] + 2], top: 4.5, body: 0x6a5a50, bays: 'wwdww', cloth: 0x2f7fa3, sign: 'TACOS' }); shop(k, { a: [C[0] - 2, C[1]], b: [-1187, -2591.35], top: 4.5, body: 0x6a5a50, bays: 'www', pier: 3.4 });
  const p = k.wall(...A, ...C), S = p.draw, l = 16.1, at: [number, number, number] = [0, 0, 0]; oriel(p, at, l / 2 - 2.6, 3.2, 1, 4.4, 7.2, 11.4, JET); p.frame();
  { const q = k.wall(C[0], C[1], -1184, -2591.4); oriel(q, [0, 0, 0], -3, 3.2, 1, 4.4, 7.2, 11.4, JET); q.frame(); q.board(5.4, 2.5, (c, w, h) => { const P = ['#1f8a5c', '#e2483d', '#f3ead6', '#ef8fa0', '#1c5f4a', '#f0b23c']; box(c, 0, 0, w, h, P[0]); for (let i = 0; i < 26; i++) { c.fillStyle = P[(i * 5 + 1) % 6]; c.beginPath(); const x = w * ((i * 0.377) % 1), y = h * ((i * 0.613) % 1), r = h * (0.12 + (i % 4) * 0.05); if (i % 3 === 0) { c.arc(x, y, r, 0, 7); } else if (i % 3 === 1) { c.moveTo(x, y - r); c.lineTo(x + r, y + r); c.lineTo(x - r, y + r); } else c.ellipse(x, y, r * 1.5, r * 0.5, i, 0, 7); c.fill(); } }, 0.16, 1.9, 4.6, { px: 48 }); }
  p.frame(); const [u, v] = to(p, C), r = 1.75, t = { turn: Q }; stage(S, u, v, -0.4, 4, r - 0.1, r - 0.1, 8, 0x1fa39a, M.BOARDS, t); sides(p, u, v, r - 0.1, (D, _w, i) => { if (i === 6) glass(D, 0.04, 0, 1, 0.05, 2.9, 1, 2, JET.body, 3); });  stage(S, u, v, 3.55, 4.2, 1.9, r + 0.25, 8, JET.body, 0, t); stage(S, u, v, 4.2, 11.6, r, r, 8, JET.body, 0, t);
  sides(p, u, v, r, (D, w, i) => { for (const y of [4.4, 7.95]) { light(D, w, y, y + 3.1, JET, i + y); D.box(0.07, y + 3.35, 0, 0.2, 0.14, w + 0.1, JET.line, 0, 'k'); } }); for (const [y, e] of [[11.4, 0.3], [11.75, 0.5]] as const) stage(S, u, v, y, y + 0.35, r + e, r + e, 8, JET.body, 0, { turn: Q, cap: true }); stage(S, u, v, 12.1, 13.4, r + 0.2, 0.2, 8, 0x3a3f45, M.SHINGLE, { turn: Q, cap: true });
  p.block(Array.from({ length: 8 }, (_, i): XZ => [u + Math.cos(Q + i * 2 * Q) * r, v + Math.sin(Q + i * 2 * Q) * r]), -0.5, 12.4); p.board(2.4, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#24272c'); write(c, 'TACOS', w / 2, h / 2, w * 0.92, h * 0.7, '#f1ece0', { lit: true }); }, u + 1.38, 3.95, v - 1.38, { a: Math.PI / 4, px: 64 });
}
/** 3359, across Southport: orange brick with a tower of green metal at the corner, a black awning all round, a running shoe as tall as a person in the window. */
const FERN: Look = { body: 0x5f8070, line: 0x4a6659, sash: 0x3a4a44, panel: 0x6d8f7f };
function shoes(k: Kit) {
  const C: XZ = [-1141.57, -2592.7]; shop(k, { a: [C[0], C[1]], b: [-1141.64, -2584.3], body: 0x3c4340, code: 0, bays: 'wwd', cloth: 0x2a2c2f, deep: 1.5, sign: 'RUNNING SHOES' }); shop(k, { a: [-1127.5, -2592.6], b: [C[0], C[1]], body: 0x3c4340, code: 0, bays: 'dwww', cloth: 0x2a2c2f, deep: 1.5 });
  const p = k.at(C[0] + 0.7, C[1] + 0.7), S = p.draw, r = 1.8, t = { turn: Q }; stage(S, 0, 0, 3.9, 4.6, 0.8, r + 0.15, 8, FERN.body, 0, t); stage(S, 0, 0, 4.6, 14.6, r, r, 8, FERN.body, 0, t); sides(p, 0, 0, r, (D, w, i) => { for (const y of [4.7, 7.95, 11.2]) { light(D, w, y, y + 2.9, FERN, i + y); D.box(0.06, y + 3.05, 0, 0.18, 0.12, w + 0.1, FERN.line, 0, 'k'); } }); for (const [y, e] of [[14.3, 0.28], [14.7, 0.5]] as const) stage(S, 0, 0, y, y + 0.36, r + e, r + e, 8, FERN.body, 0, { turn: Q, cap: true });
  p.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos(Q + i * 2 * Q) * r, Math.sin(Q + i * 2 * Q) * r]), 4.1, 15);
  { const q = k.wall(C[0], C[1], -1141.64, -2584.3); q.board(1.7, 1.9, (c, w, h) => { c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(1); c.fillStyle = '#6fc3e0'; c.beginPath(); c.moveTo(-w * 0.5, h * 0.1); c.quadraticCurveTo(-w * 0.5, -h * 0.22, -w * 0.26, -h * 0.2); c.quadraticCurveTo(0, -h * 0.02, w * 0.34, 0); c.quadraticCurveTo(w * 0.54, h * 0.05, w * 0.5, h * 0.14); c.closePath(); c.fill(); c.fillStyle = '#f2f0ea'; c.fillRect(-w * 0.5, h * 0.12, w, h * 0.09); c.strokeStyle = '#f2f0ea'; c.lineWidth = h * 0.02; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-w * 0.18 + i * w * 0.07, -h * 0.13 + i * h * 0.025); c.lineTo(-w * 0.1 + i * w * 0.07, h * 0.01 + i * h * 0.012); c.stroke(); } c.restore(); }, 0.2, 1.75, 2.6, { px: 72, cut: true }); }
}
/** The corner of Roscoe and the tracks: 3401 to 3409, four floors of charcoal brick, newer than the map. Its outline stands, the rest is drawn here. */
const COAL = 0x4b4e53;
function charcoal(k: Kit) {
  const ring: XZ[] = [[-1143.28, -2640.16], [-1142.42, -2612.56], [-1107.86, -2613.2], [-1108.4, -2634.69], [-1120.89, -2634.69], [-1124.9, -2640.5]], y = k.ground(-1145, -2625), p = k.at(-1126, -2626, 0, y), r = mine(p, ring), H = 15.2;
  each(p, r, (S, l, i) => { sheet(S, 0, -l / 2, l / 2, -1, H, COAL, B); S.quad([-0.25, H - 0.7, -l / 2], [-0.25, H - 0.7, l / 2], [-0.25, H, l / 2], [-0.25, H, -l / 2], COAL, B); S.box(-0.1, H + 0.05, 0, 0.44, 0.14, l, 0x34373b); if (l < 3) return; S.box(0.06, 4.35, 0, 0.2, 0.22, l, 0x8d8a84, CUT, 'k'); S.box(0.05, H - 0.9, 0, 0.16, 0.16, l, 0x8d8a84, CUT, 'k');
    const n = Math.max(1, Math.round(l / 3.4)), u = l / n; for (let f = 0; f < 3; f++) for (let j = 0; j < n; j++) { const z = -l / 2 + u * (j + 0.5), v = 5.25 + f * 3.25; if (i < 2 && j % 4 === 2) { S.box(0.02, v + 0.75, z, 0.1, 2.5, 2.3, 0x1c1e21, 0, 'k'); for (let e = 0; e < 10; e++) sheet(S, 0.1, z - 1.1 + e * 0.24, z - 1.07 + e * 0.24, v - 0.45, v + 0.5, 0x8a8d90); S.box(0.1, v + 0.5, z, 0.05, 0.05, 2.3, 0x8a8d90); } else upper(S, z, v, 2.1, 1.75, 0x1f2225, j + f * 3 + i, 0x8d8a84); }
    if (i === 0) { const m = 8, w = l / m; for (let j = 0; j < m; j++) { const z = -l / 2 + w * (j + 0.5); glass(S, 0.06, z, w - 0.8, j % 3 === 1 ? 0.05 : 0.4, 3.3, 2, 2, INK, j + 3); if (j % 2) S.box(0.14, 2.1, z + w / 2, 0.14, 0.7, 0.2, 0xffe3a8, M.LAMP); } for (const [t, z] of [['WINE & SPIRITS', 8.6], ['PERFUME', -5.2]] as const) p.board(t.length * 0.42, 0.6, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, t, W / 2, h / 2, W * 0.95, h * 0.8, '#f1ece0', { font: 'Overpass, Arial, sans-serif' }); }, 0.08, 3.85, z, { on: true, cut: true, px: 56 }); }
    else if (i === 1) for (let j = 0; j < 6; j++) glass(S, 0.06, l / 2 - 2 - j * 3.4, 2.6, 0.4, 3.3, 2, 2, INK, j + 11); });
  flat(p.draw, r, H - 0.7, 0x8f8a80, CUT); p.block(r, -1, H - 0.7); r.forEach((a, i) => p.fence(...a, ...r[(i + 1) % r.length], H - 0.9, H));
}
/** 3400: yellow brick with the corner cut open in black frames, green umbrellas; 3404: long blocks of grey stone beside the tracks. */
function cones(k: Kit) {
  const p = shop(k, { a: [-1167.11, -2612.5], b: [-1167.63, -2626.2], top: 4.1, body: TAN, bays: 'dwwww', base: 0.45, pier: 0.25, sign: 'COFFEE', bg: '#1d2023' }), S = p.draw; for (const z of [3.4, -0.6]) { const g = p.under(2, z); S.cyl(2, z, g, g + 2.4, 0.03, 0.03, 6, 0xd9d6cc); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, b = a + Math.PI / 4, q = (t: number) => [2 + Math.cos(t) * 1.25, g + 2.1, z + Math.sin(t) * 1.25]; p.thin.quad(q(b), q(a), [2, g + 2.6, z], [2, g + 2.6, z], i % 2 ? 0x1f6e4c : 0x24794f, M.FABRIC); } S.cyl(2, z, g + 0.68, g + 0.72, 0.4, 0.4, 10, 0x2d3032); p.post(2, z, 0.35, g, g + 0.8); }
  shop(k, { a: [-1166.93, -2626.4], b: [-1167.3, -2634.2], top: 4.6, body: 0xa9a296, code: M.STONE, bays: 'dww', base: 0.3, sign: 'ICE CREAM', ink: '#f0543c', bg: '#25272a' });
}

// --------------------------------------------------- station to Cornelia ----
const mid = (k: Kit) => {
  // 3416: two floors of red brick, glass from the sidewalk nearly to the second floor, a ribbon of windows above.
  { const p = shop(k, { a: [-1168.12, -2657.1], b: [-1168.36, -2671.6], top: 6, body: 0x9c4a40, bays: 'wwdww', base: 0.3, pier: 0.3, bar: 0x2a2d31 }), S = p.draw; sheet(S, 0.13, -7, 7, 7.1, 8.9, 0x3b5564, M.GLASS); for (let i = 0; i <= 8; i++) sheet(S, 0.15, -7 + i * 1.75 - 0.04, -7 + i * 1.75 + 0.04, 7.1, 8.9, 0x8a979e); p.board(1.5, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#1f3158'); write(c, 'JEANS', w / 2, h / 2, w * 0.76, h * 0.34, '#f4f1e8', { lit: true }); }, 0.24, 6.3, 0, { px: 64 }); S.box(0.17, 6.3, 0, 0.12, 1.54, 1.54, 0x1f3158); }
  shop(k, { a: [-1168.24, -2688.3], b: [-1168.43, -2701.9], top: 4.3, body: 0x918e88, code: CUT, bays: 'dwwdww', bar: 0x9c7d45, sign: 'EARRINGS', ink: '#dcb96a', pier: 0.5 });
  shop(k, { a: [-1168.7, -2703.8], b: [-1168.81, -2710.3], body: 0xb06f4c, bays: 'dww', cloth: 0x1f2123, sign: 'SOAP', lamps: 5 });
  shop(k, { a: [-1168.81, -2710.5], b: [-1168.96, -2717.9], body: 0xd3cab7, code: M.STONE, bays: 'wdw', bar: 0x3b5c74, sign: 'EYEGLASSES', ink: '#2a3a4a' });
  shop(k, { a: [-1168.96, -2718.1], b: [-1169.15, -2726], top: 4.4, body: 0x54443f, bays: 'dw', pier: 0.9, sign: 'TROUSERS', bg: '#7d8286' });
  { const p = shop(k, { a: [-1169.15, -2726.2], b: [-1169.2, -2733.1], body: 0x202326, code: 0, bays: 'wdw', pier: 0.3, hang: ['SHIRTS', '#f1ece0', '#26292c'] }), S = p.draw; S.box(0.35, 7.05, 0, 0.8, 0.14, 7.2, 0x4a3a30); for (let i = 0; i < 9; i++) S.box(0.3, 6.86, -3.2 + i * 0.8, 0.6, 0.22, 0.16, 0x4a3a30); }
  shop(k, { a: [-1169.2, -2733.4], b: [-1169.41, -2740.8], top: 4.4, body: 0xc6b390, bays: 'wdw', cloth: 0x1f2a44, sign: 'DRESSES', hang: ['DRESSES', '#f1ece0', '#1f2a44'] });
  { const p = shop(k, { a: [-1169.41, -2741], b: [-1169.55, -2748.4], top: 5.6, body: WHITE, bays: 'wd', pier: 1.5, sign: 'DENIM', ink: '#23282d' }); p.draw.box(0.55, 3.75, 0, 0.9, 0.16, 5, INK); }
  { const p = shop(k, { a: [-1169.55, -2748.4], b: [-1169.66, -2755.4], top: 5.4, body: 0xb7946a, bays: 'wdw' }), S = p.draw; S.beam([0, 5.1, -2.9], [1.4, 5.1, -2.9], 0.05, INK); S.tube([[0.85, 4.35, -2.96], [0.85, 4.35, -2.84]], [0.62, 0.62], 16, INK); for (const s of [1, -1]) p.board(1.16, 1.16, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#26292c'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.49, 0, 7); c.fill(); c.strokeStyle = '#d9a441'; c.lineWidth = w * 0.03; c.beginPath(); c.arc(w / 2, h / 2, w * 0.42, 0, 7); c.stroke(); write(c, 'BREWERY', w / 2, h / 2, w * 0.72, h * 0.2, '#e8c36a', { lit: true }); }, 0.85, 4.35, -2.9 + s * 0.085, { a: (-s * Math.PI) / 2, px: 64, cut: true, key: 'brew' }); }
  { const p = shop(k, { a: [-1169.89, -2763.8], b: [-1170.02, -2771.7], top: 4.3, body: 0x9a5046, bays: 'dww', cloth: 0x1f2123, sign: 'LIPSTICK', pier: 0.7 }), S = p.draw; for (const s of [1, -1]) for (let i = 0; i < 5; i++) S.box(0.14, 0.5 + i * 0.85, s * 3.75, 0.06, 0.22, 0.42, 0xd8c9a4, CUT, 'k'); }
  shop(k, { a: [-1170.84, -2772.9], b: [-1171.16, -2778.8], top: 4.6, body: 0xb09c78, bays: 'dww', base: 0.12, sign: 'LINEN', bg: '#23262a' });
  { const p = shop(k, { a: [-1170.63, -2780], b: [-1171.03, -2794.3], top: 4.4, body: 0xb58a62, bays: 'wdwwwd', hang: ['BOUTIQUE', '#23282d', '#a9a69e'] }), S = p.draw; canopy(p, 0.12, -3.6, 6.6, 3.1, 0.95, 1.1, 0x55595e, 0.22); p.board(3.4, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#4fb79a'); c.fillStyle = '#f0c8d0'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * (0.05 + i * 0.115), h * (i % 2 ? 0.16 : 0.86), h * 0.13, 0, 7); c.fill(); } write(c, 'GARDEN SHOP', w / 2, h / 2, w * 0.86, h * 0.5, '#23463c', { lit: true }); }, 0.2, 3.95, 4, { px: 64 }); for (let i = 0; i < 6; i++) { const z = 6.5 - i * 0.95, g = p.under(0.6, z); if (i === 3) continue; S.cyl(0.6, z, g, g + 0.36, 0.17, 0.22, 7, [0xb5694a, 0x6f7476][i % 2]); S.ball(0.6, g + 0.58, z, 0.28, 0.32, 0.28, 5, i % 3 ? 0x4f8a42 : 0x9ab84a, M.FOLIAGE); } p.block([[0.35, 1.3], [0.85, 1.3], [0.85, 6.9], [0.35, 6.9]], 0, 0.4); }
};
const east = (k: Kit) => {
  // Beside the station: two floors of red brick, white panels below, a second shop under a dark red cloth.
  shop(k, { a: [-1144.38, -2678.1], b: [-1143.85, -2664.6], top: 4.4, body: 0x7d3a38, code: 0, bays: 'wwdww', cloth: 0xa32c40, sign: 'NOODLES' }); shop(k, { a: [-1143.85, -2664.4], b: [-1143.42, -2653], top: 4.5, body: WHITE, code: 0, bays: 'dww', pier: 0.7, sign: 'YOGA CLOTHES', ink: '#34383c', lamps: 4 });
  // 3423: tan brick, a band of black metal round the corner of Newport, a slatted roof edge.
  { const p = shop(k, { a: [-1144.73, -2693.3], b: [-1144.38, -2678.4], top: 4.7, body: INK, code: 0, bays: 'wdwww', pier: 0.25, base: 0.35, sign: 'SWEATERS', bg: '#24272b' }), S = p.draw; for (let i = 0; i < 16; i++) S.box(0.7, 10.5, -7 + i * 0.93, 1.5, 0.1, 0.12, 0x34302c); S.box(1.4, 10.5, 0, 0.1, 0.2, 14.6, 0x34302c); shop(k, { a: [-1132, -2693.6], b: [-1144.7, -2693.4], top: 4.7, body: INK, code: 0, bays: 'www', pier: 0.25, base: 0.35 }); }
  // 3435: glazed white brick, blue frames.
  shop(k, { a: [-1144.6, -2728], b: [-1144.4, -2714.5], top: 5.6, body: 0xe4e4e2, code: M.TILE, bar: 0x2f4f8a, bays: 'wdww', pier: 1, base: 0.3, sign: 'CAFE & BANK', ink: '#24406e' }); shop(k, { a: [-1144.5, -2736.6], b: [-1144.46, -2729.8], top: 4.2, body: 0x4a4c50, bays: 'wdw', sign: 'PARKAS' });
  shop(k, { a: [-1145.3, -2754.8], b: [-1145.07, -2746], top: 5.4, body: 0x9e5a48, bays: 'dw', base: 0.5, pier: 0.8, sign: 'RUNNING CLOTHES', ink: '#23282d' }); shop(k, { a: [-1145.07, -2746], b: [-1144.84, -2737.3], top: 5.4, body: 0x9e5a48, bays: 'ww', base: 0.5, pier: 0.8 });
  // 3447 and 3451: white painted brick; a front of cream stone with a red door under a small arch.
  shop(k, { a: [-1143.99, -2766.7], b: [-1143.77, -2755.6], body: WHITE, bays: 'dwdw', pier: 0.9, bar: 0x2a2c2e, sign: 'SUMMER DRESSES', ink: '#4a443c' });
  { const p = shop(k, { a: [-1144.35, -2778.7], b: [-1143.85, -2767.7], body: 0xcfbf9f, code: M.STONE, bays: 'wdw', pier: 1.5, bar: 0xf1efe8, sill: 0xf1efe8, sign: 'JEWELRY', bg: '#f1efe8', ink: '#4a443c', at: -3 }), S = p.draw; sheet(S, 0.2, -0.65, 0.65, 0.05, 2.5, 0xb3262c); S.box(0.24, 2.95, 0, 0.3, 0.16, 2, 0xdccfae, CUT); sheet(S, 0.2, -0.65, 0.65, 2.52, 2.86, 0xb3262c); for (let i = 0; i < 6; i++) sheet(S, 0.215, -0.4 + (i % 2) * 0.42, -0.05 + (i % 2) * 0.42, 0.3 + Math.floor(i / 2) * 0.72, 0.9 + Math.floor(i / 2) * 0.72, 0xe9d9c8); }
  // 3455: a low corner house in brown tan brick under a dark moulding.
  shop(k, { a: [-1146.07, -2792], b: [-1145.72, -2779.5], top: 4.1, body: 0xa08160, bays: 'dwww', pier: 0.9, sign: 'KITCHEN', bg: '#33302c' }); shop(k, { a: [-1143.92, -2794.51], b: [-1146.07, -2792.09], top: 4.1, body: 0xa08160, bays: 'd', pier: 0.9 }); shop(k, { a: [-1128, -2794.95], b: [-1143.92, -2794.51], top: 4.1, body: 0xa08160, bays: 'wwww', pier: 1.4 });
};

// --------------------------------------------------- Cornelia to Addison ----
const north = (k: Kit) => {
  shop(k, { a: [-1171.14, -2850.5], b: [-1171.31, -2856.7], top: 4.5, body: 0x8a4540, bays: 'w', pier: 1.3, bar: 0xded5c0, sill: 0xded5c0, sign: 'SOFAS', ink: '#cfe8e6' }); shop(k, { a: [-1171.31, -2856.9], b: [-1171.4, -2864.1], top: 4.5, body: 0xd8d0c0, code: M.STONE, bays: 'wd', pier: 0.9, sign: 'WESTERN WEAR', ink: '#34383c', bg: '#eeeae0' });
  shop(k, { a: [-1172.5, -2895.7], b: [-1172.65, -2902.3], body: 0xb0503f, bays: 'dw', pier: 0.8, bar: 0xe6dcc4, sign: 'NECKLACES', ink: '#d8405a', bg: '#f6f2ea' }); shop(k, { a: [-1172.65, -2902.3], b: [-1172.84, -2909.2], body: 0xb0503f, bays: 'wwd', bar: 0xe6dcc4, cloth: 0x27365e, sign: 'RUGS' });
  // 3532: a tall blank face of white panels, black glass set back below, boards at the ends.
  { const p = k.wall(-1172.95, -2912, -1173.35, -2935), S = p.draw, l = 23; sheet(S, 0.2, -l / 2, l / 2, 3.3, 6.6, 0xe2e0da, CUT); S.quad([0.2, 3.3, -l / 2], [0.2, 3.3, l / 2], [0, 3.3, l / 2], [0, 3.3, -l / 2], 0xd0cec6); S.box(0.05, 6.65, 0, 0.44, 0.12, l, 0xf0eee8); S.quad([-0.2, 5, -l / 2], [-0.2, 5, l / 2], [-0.2, 6.6, l / 2], [-0.2, 6.6, -l / 2], 0xd0cec6); for (let i = 1; i < 15; i++) sheet(S, 0.21, -l / 2 + (l * i) / 15 - 0.02, -l / 2 + (l * i) / 15 + 0.02, 3.3, 6.6, 0xb9b7b0); for (const y of [4.4, 5.5]) sheet(S, 0.212, -l / 2, l / 2, y - 0.02, y + 0.02, 0xb9b7b0); sheet(S, 0.1, -l / 2, l / 2, -0.6, 3.3, 0x5a3029, M.BOARDS); for (let i = 0; i < 5; i++) glass(S, 0.13, -6.5 + i * 3.3, i === 2 ? 1.9 : 3.1, i === 2 ? 0.05 : 0.35, 3.1, 2, 1, INK, i + 21); p.board(11, 0.95, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'HATS & HOUSEWARES', w / 2, h / 2, w * 0.96, h * 0.84, '#5b5d5f', { font: 'Georgia, serif', weight: 700 }); }, 0.23, 4.95, 0, { cut: true, px: 48 }); }
  { const p = shop(k, { a: [-1175.82, -2942.2], b: [-1175.91, -2948], top: 4.6, body: 0xdad7ce, code: M.STONE, bays: 'dw', base: 0.2, sign: 'GIFTS', ink: '#34383c' }), S = p.draw; S.box(0.5, 4.75, 0, 0.9, 0.12, 5.4, 0x4a4e52); for (let i = 0; i < 24; i++) sheet(S, 0.95, -2.7 + i * 0.235, -2.68 + i * 0.235, 4.8, 5.8, 0x4a4e52); S.box(0.95, 5.8, 0, 0.05, 0.05, 5.4, 0x4a4e52); }
  // 3521 to 3527: yellow brick with small teeth along the roof, five shops under cloths of different colours.
  ([['BABY CLOTHES', 0x3f9e86], ['CIGARS', 0x9e2f35], ['BARBER', 0x2f6b50], ['SHOE REPAIR', 0xa33a3c]] as const).forEach(([t, c], i) => { const s = 5.15, z = (e: number): XZ => [-1147.27 - (e * 0.43) / 20.7, -2873.7 - e]; shop(k, { a: z(s * (4 - i)), b: z(s * (3 - i) + 0.06), body: 0xb9ae98, code: CUT, bays: i % 2 ? 'wd' : 'dw', cloth: c, sign: t }); });
  { const p = k.wall(-1147.7, -2894.4, -1147.27, -2873.7), S = p.draw; S.box(0.1, 11.7, 0, 0.36, 0.24, 20.7, 0xd9cdb0, CUT, 'k'); for (let i = 0; i < 14; i++) S.box(-0.08, 12.45, -9.7 + i * 1.49, 0.34, 0.5, 0.8, 0xd9cdb0, CUT, 'b'); }
};

// -------------------------------------------------- Addison to the 3700s ----
/** On the east side here a man of light walks along the walls at night (landmarks/walk), a hand's breadth before them. So these fronts are `thin`: nothing below his head stands out more than that,
 *  and the long wall of 3637 with the door of the bar stays as it is. */
const addison = (k: Kit) => {
  // 3601: orange brick beside dark red, a green band.
  shop(k, { a: [-1150.2, -3041], b: [-1150, -3031.5], top: 4.6, thin: true, body: 0xb9623c, bays: 'wwd', pier: 0.8 }); shop(k, { a: [-1150, -3031.5], b: [-1149.82, -3019.7], top: 4.6, thin: true, body: 0xb9623c, bays: 'dwww', pier: 1.1, sign: 'SALADS', bg: '#1f5a4c' });
  // 3612: the smallest shop of the street, a stand under a tripod of pink ropes, its side painted in the stripes of a blanket.
  { const p = k.wall(...TOLA[0], ...TOLA[1]), S = p.draw, w = 3.67, pink = 0xe0418f; sheet(S, 0.05, -w / 2, w / 2, -0.4, 3.5, 0xf0eee8, B); glass(S, 0.08, -0.65, 1.9, 0.9, 2.5, 2, 1, pink, 4); glass(S, 0.08, 1.1, 0.95, 0.05, 2.3, 1, 1, pink, 6); S.box(0.25, 2.72, 0, 0.5, 0.12, w, pink); S.box(0, 3.55, 0, 0.3, 0.14, w + 0.1, pink); p.board(1.9, 0.5, (c, W, H) => { box(c, 0, 0, W, H, '#f0eee8'); write(c, 'EMPANADAS', W / 2, H / 2, W * 0.92, H * 0.7, '#c42f7a', { lit: true }); }, 0.09, 3.1, 0, { px: 80 });
    for (const [x, z] of [[-0.2, 1.7], [-0.2, -1.7], [-5, 0]]) S.beam([x, 3.5, z], [-2.2, 7.6, 0], 0.05, pink); S.box(0.5, 4.5, 1.5, 0.12, 1, 0.9, 0x26221f); for (const s of [1, -1]) p.board(0.86, 0.96, (c, W, H) => { box(c, 0, 0, W, H, '#e0418f'); box(c, W * 0.08, H * 0.08, W * 0.84, H * 0.84, '#f4f0e4'); write(c, 'CAFE', W / 2, H * 0.32, W * 0.7, H * 0.26, '#26221f', { lit: true }); write(c, 'TOLA', W / 2, H * 0.68, W * 0.7, H * 0.26, '#26221f', { lit: true }); }, 0.5 + s * 0.065, 4.5, 1.5, { a: s > 0 ? 0 : Math.PI, px: 72, key: 'tola' }); S.beam([0, 5.05, 1.5], [0.6, 5.05, 1.5], 0.04, pink);
    const q = k.wall(...TOLA[2], ...TOLA[0]); q.board(5.2, 2.7, (c, W, H) => { box(c, 0, 0, W, H, '#1f1d1f'); const P = ['#d8343a', '#f2c12e', '#2f9a6a', '#e0418f', '#f4efe2', '#2f8fb8', '#e8772e']; for (let i = 0; i < 17; i++) for (let j = 0; j < 12; j++) box(c, (W * j) / 12, H * (0.08 + i * 0.05), W / 12 + 1, H * (0.018 + ((i * 3) % 4) * 0.007), P[(i * 3 + (j % 2 ? 0 : i % 2)) % 7]); }, 0.05, 1.75, 0, { px: 48 }); }
  // 3647 to 3657: a low place under black cloth, a toy shop behind pale stone, a corner in yellow brick.
  shop(k, { a: [-1153.3, -3166], b: [-1153.2, -3159.5], top: 3.9, thin: true, body: 0x8f8f8a, code: 0, bays: 'dww', cloth: 0x1f2123, deep: 1.3, sign: 'SUSHI' });
  shop(k, { a: [-1153.6, -3181.3], b: [-1153.5, -3174.9], top: 4.4, thin: true, body: 0xd8cfbc, code: M.STONE, bays: 'wd', pier: 0.8, bar: 0xb3322c, sign: 'TOYS', ink: '#b3322c' });
  shop(k, { a: [-1153.7, -3196.9], b: [-1153.55, -3190.4], top: 4.2, thin: true, body: 0xc8944f, bays: 'wd', pier: 0.9, sign: 'DOGS', ink: '#1f2123' }); shop(k, { a: [-1153.55, -3190.4], b: [-1153.4, -3183.5], top: 4.2, thin: true, body: 0xc8944f, bays: 'dw', pier: 0.9, cloth: 0xb3322c, sign: 'NAILS' });
  // 3700: a corner painted white, a red awning.
  shop(k, { a: [-1179.1, -3219.3], b: [-1179.1, -3232.1], top: 4.2, body: 0xdcdcd8, bays: 'wwdww', pier: 0.6, cloth: 0xb82236, sign: 'SUSHI & SAKE' });
  // North of the gables: tan and orange brick over black shop fronts.
  shop(k, { a: [-1182.5, -3387.9], b: [-1182.8, -3400.7], top: 4.3, body: INK, code: 0, bays: 'wwdww', pier: 0.3, sign: 'PIZZA', bg: '#26292c' }); shop(k, { a: [-1186.6, -3371.8], b: [-1186.7, -3378.5], top: 4.2, body: 0xa9643f, bays: 'dw', pier: 0.7, bar: INK });
};
const TOLA: [XZ, XZ, XZ] = [[-1175.5, -3057.65], [-1175.62, -3061.32], [-1182.51, -3057.41]];

export function shops(g: Game) {
  g.world.clearing(rectangle(-1143.5, -2640.7, -1107.5, -2612.4), { trees: false, furniture: false, cars: false, buildings: true, doors: true }); g.world.clearing(rectangle(-1144.9, -2595.5, -1139.5, -2589.5), { cars: false }); g.world.clearing(rectangle(-1168, -2594.6, -1162.8, -2589), { cars: false });
  g.world.clearing(rectangle(-1175, -2935.2, -1172.6, -2911.8), { trees: false, furniture: false, cars: false, bare: true });
  quarter(g, 'southportsouth', -1155, -2580, [['spcoffee', -1158, -2450, 'chunk', coffee], ['spcorner', -1160, -2590, 'chunk', corner, shoes], ['spcharcoal', -1140, -2626, 'chunk', charcoal, cones]]);
  quarter(g, 'southportmid', -1157, -2725, [['spmid', -1168, -2725, 'chunk', mid], ['speast', -1145, -2725, 'chunk', east]]);
  quarter(g, 'southportaddison', -1160, -3120, [['spaddison', -1160, -3090, 'chunk', addison]]);
  quarter(g, 'southportnorth', -1160, -2920, [['spnorth', -1160, -2920, 'chunk', north]]);
}
