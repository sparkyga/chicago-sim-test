import * as THREE from 'three';
import { DISPLAY, M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { Shape } from '../../world/build/shape';
import { dice, Face, type Hole, type Prints, rod, tone, words } from '../shows/kit';
import { DOOR, ROOM, ROW, SHOPS, VENT, Z0, Z1 } from './plan';

const TERRA = 0xe8dfca, GREEN = 0x3e6b5a, BRICK = 0xa8694d, STONE = 0xcfc4ac, ALU = 0xb9c0c4, DARK = 0x2b2f33, FOOT = -0.5, HEAD = 2.78, BAND = 3.62;
type C = CanvasRenderingContext2D;
const fill = (c: C, w: number, h: number, color: string) => { c.fillStyle = color; c.fillRect(-4, -4, w + 8, h + 8); };
/** A sign painter's board: letters, a line around it. */
const board = (s: string, bg: string, fg: string, line = fg) => (c: C, w: number, h: number) => { fill(c, w, h, bg); c.strokeStyle = line; c.lineWidth = 2; c.strokeRect(6, 6, w - 12, h - 12); words(c, s, w / 2, h / 2, w * 0.86, h * 0.66, fg, 800); };
/** What is left when the letters have been taken off. */
const ghost = (s: string) => (c: C, w: number, h: number) => { fill(c, w, h, '#b8b09a'); c.save(); c.globalAlpha = 0.5; words(c, s, w / 2, h / 2, w * 0.8, h * 0.62, '#d8d1bd', 800); c.restore(); const r = dice(5); c.fillStyle = 'rgba(70,60,45,0.55)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(w * (0.12 + 0.76 * r()), h * (0.28 + 0.44 * r()), 1.3, 0, 7); c.fill(); } };
export const HAND = "'Comic Sans MS', 'Marker Felt', 'Segoe Print', cursive, sans-serif";
/** Somebody's own hand, on paper. */
export const note = (lines: string[], bg = '#f7f2e2', fg = '#23304f', font = HAND) => (c: C, w: number, h: number) => { fill(c, w, h, bg); const s = Math.min((h * 0.84) / lines.length, (w * 1.55) / Math.max(...lines.map((l) => l.length))); c.save(); c.translate(w / 2, h / 2); c.rotate(-0.018); lines.forEach((l, i) => words(c, l, 0, (i - (lines.length - 1) / 2) * s * 1.02, w * 0.9, s * 0.92, fg, 700, font)); c.restore(); };

/** Brown paper and old newspapers behind the glass. */
const papered = (seed: number) => (c: C, w: number, h: number) => {
  const r = dice(seed); fill(c, w, h, '#a98a5f');
  for (let i = 0; i < 9; i++) { const pw = 70 + r() * 50, ph = h * (0.5 + r() * 0.4), x = r() * w - 20, y = r() * h * 0.6 - 12, news = i % 3 === 0; c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.09); c.fillStyle = news ? '#d9d2bf' : ['#b2946a', '#9d7f54', '#bda077'][i % 3]; c.fillRect(0, 0, pw, ph); c.strokeStyle = 'rgba(60,40,20,0.25)'; c.strokeRect(0, 0, pw, ph); if (news) { c.fillStyle = 'rgba(40,36,30,0.75)'; c.fillRect(8, 8, pw - 16, 9); c.fillStyle = 'rgba(40,36,30,0.35)'; for (let y2 = 26; y2 < ph - 8; y2 += 5) for (let k = 0; k < 3; k++) c.fillRect(8 + (k * (pw - 12)) / 3, y2, (pw - 24) / 3 - 2, 2); } c.fillStyle = 'rgba(240,236,220,0.55)'; c.fillRect(pw / 2 - 12, -4, 24, 9); c.restore(); }
};
/** A shelf of shoes that are ready, and one that waits for the other. */
const shoes = (c: C, w: number, h: number) => {
  fill(c, w, h, '#4a3c30'); const r = dice(12), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,220,160,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const shoe = (x: number, y: number, s: number, kind: number, col: string, flip: number) => { c.save(); c.translate(x, y); c.scale(s * flip, s); c.fillStyle = col; c.strokeStyle = '#1b1512'; c.lineWidth = 1.6; c.beginPath(); if (kind === 0) { c.moveTo(-15, 0); c.lineTo(-15, -26); c.lineTo(-3, -26); c.lineTo(0, -12); c.quadraticCurveTo(15, -10, 17, 0); } else if (kind === 1) { c.moveTo(-15, 0); c.lineTo(-15, -13); c.quadraticCurveTo(-4, -17, 3, -9); c.quadraticCurveTo(15, -8, 18, 0); } else { c.moveTo(-14, 0); c.lineTo(-16, -15); c.quadraticCurveTo(-4, -10, 4, -5); c.lineTo(18, -1); c.lineTo(17, 1); c.lineTo(4, 0); c.lineTo(-8, -5); c.lineTo(-10, 1); } c.closePath(); c.fill(); c.stroke(); if (kind < 2) { c.fillStyle = '#17120f'; c.fillRect(-16, 0, 34, 3.5); } c.restore(); };
  const cols = ['#7a4a2a', '#26211f', '#8f2f2a', '#c9a06a', '#3a4a6a', '#5a3a2a'];
  for (const [j, y] of [h * 0.36, h * 0.68].entries()) { c.fillStyle = '#8a6a48'; c.fillRect(0, y + 4, w, 6); for (let i = 0; i < 9; i++) { const x = 34 + (i * (w - 60)) / 8.6, k = Math.floor(r() * 3), col = cols[Math.floor(r() * 6)]; if (j === 1 && i > 5) continue; shoe(x - 8, y, 0.92, k, col, 1); shoe(x + 12, y, 0.92, k, col, 1); } }
  // The sneaker, alone.
  const x = w * 0.83, y = h * 0.68; c.save(); c.translate(x, y); c.scale(1.25, 1.25); c.fillStyle = '#e8eef4'; c.strokeStyle = '#1b1512'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-17, -3); c.lineTo(-17, -21); c.lineTo(-6, -23); c.quadraticCurveTo(-1, -11, 9, -10); c.quadraticCurveTo(19, -9, 20, -3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8402f'; c.beginPath(); c.moveTo(-12, -6); c.lineTo(0, -14); c.lineTo(4, -11); c.lineTo(-6, -4); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-18, -3, 39, 5); c.strokeRect(-18, -3, 39, 5); c.restore();
  c.save(); c.translate(x + 4, y - 62); c.rotate(0.05); c.fillStyle = '#fbf6e4'; c.fillRect(-52, -17, 104, 34); words(c, 'WHERE IS', 0, -8, 96, 14, '#7a1f1a', 700, HAND); words(c, 'THE OTHER ONE?', 0, 8, 96, 14, '#7a1f1a', 700, HAND); c.restore();
  c.fillStyle = '#6a4e34'; c.fillRect(0, h - 26, w, 30); for (let i = 0; i < 15; i++) { const q = 20 + i * ((w - 40) / 14); c.fillStyle = ['#b33', '#222', '#6b4a2a', '#ddd2b8'][i % 4]; c.fillRect(q - 7, h - 40, 14, 15); c.fillStyle = '#c9b48a'; c.fillRect(q - 7, h - 43, 14, 4); }
};
/** Keys, each on its hook. */
const keys = (c: C, w: number, h: number) => { fill(c, w, h, '#37474a'); const r = dice(31); for (let y = 16; y < h - 34; y += 21) for (let x = 12; x < w - 6; x += 12.5) { if (r() < 0.06) continue; c.save(); c.translate(x + (r() - 0.5) * 2, y); c.rotate((r() - 0.5) * 0.12); c.strokeStyle = c.fillStyle = ['#d9b24a', '#c9ced2', '#b98a3a', '#e0c878'][Math.floor(r() * 4)]; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 3.1, 0, 7); c.stroke(); c.fillRect(-0.9, 3, 1.8, 11); c.fillRect(0, 9, 2.8, 1.5); c.fillRect(0, 12, 2.2, 1.5); c.restore(); } c.fillStyle = '#2a3436'; c.fillRect(0, h - 30, w, 34); c.fillStyle = '#8a9396'; c.fillRect(w * 0.12, h - 58, 62, 30); c.fillStyle = '#c33a2a'; c.fillRect(w * 0.12 + 40, h - 72, 14, 16); };

/** The street front, the other three sides and the roof. `glass` takes window panes, `art` what is painted. */
export function row(B: Builder, glass: Shape, art: Prints) {
  const S = B.draw, L = ROW.long, X = ROW.deep, F = new Face(S, 0, 0, 0, 0, 1), G = new Face(glass, 0, 0, 0, 0, 1), holes: Hole[] = SHOPS.map(([u0, u1]) => ({ u0, u1, v0: FOOT, v1: HEAD }));
  // Street front: glazed terra cotta between the shops and over them, green at the foot.
  F.wall(0, FOOT, L, ROW.top, 0, holes, TERRA, M.STONE, 0.42, tone(TERRA, 0.86), M.STONE);
  { const edges = [0, ...SHOPS.flat(), L]; for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1]; F.bar(a, FOOT, b, 0.42, 0, 0.05, GREEN, M.GLOSS); F.bar(a - 0.03, 0.42, b + 0.03, 0.5, 0, 0.07, STONE); if (i && i < edges.length - 2) { const m = (a + b) / 2; F.bar(m - 0.2, 0.5, m + 0.2, HEAD + 0.05, 0, 0.05, tone(TERRA, 1.04)); F.bar(m - 0.27, HEAD + 0.05, m + 0.27, HEAD + 0.2, 0, 0.1, STONE); } B.block([[0, a], [0.42, a], [0.42, b], [0, b]], FOOT, HEAD); } }
  B.block([[0, 0], [0.42, 0], [0.42, L], [0, L]], HEAD, ROW.top + 0.12);
  // Mouldings: over the signs, under the coping, and small lozenges in green.
  F.bar(0, HEAD - 0.02, L, HEAD + 0.05, 0, 0.09, STONE); F.bar(0, BAND + 0.04, L, BAND + 0.14, 0, 0.12, STONE); F.bar(0, ROW.top - 0.2, L, ROW.top - 0.1, 0, 0.09, STONE); F.bar(-0.06, ROW.top, L + 0.06, ROW.top + 0.12, -0.5, 0.12, STONE); F.back(0, ROW.top - 0.75, L, ROW.top + 0.12, -0.42, BRICK, M.BRICK);
  for (let i = 0; i < 40; i++) { const u = ((i + 0.5) * L) / 40, v = (BAND + 0.14 + ROW.top - 0.2) / 2, k = i % 2 ? 0.17 : 0.11; F.slab([[u, v - k], [u + k, v], [u, v + k], [u - k, v]], 0, 0.035, i % 2 ? GREEN : 0xb8863a, M.GLOSS); }
  const sign = (i: number, p: (c: C, w: number, h: number) => void, lit = false) => { const [a, b] = SHOPS[i], w = Math.min(b - a - 0.5, 7.4), m = (a + b) / 2; if (!lit) { F.bar(m - w / 2 - 0.07, HEAD + 0.12, m + w / 2 + 0.07, BAND - 0.03, 0, 0.09, DARK); art.on(F, art.paint(Math.round(w * 62), 46, p), m - w / 2, HEAD + 0.19, m + w / 2, BAND - 0.1, 0.1); } };
  sign(0, ghost('TYPEWRITERS')); sign(1, board('SHOE REPAIR', '#7a2f22', '#f4e6c4')); sign(2, board('KEYS', '#e2b43a', '#2a2320')); sign(4, board('BUTTONS & ZIPPERS', '#2f4f7a', '#f4ecd8')); sign(5, board('HATS', '#33433a', '#e9d9a8'));

  // Three fronts with glass, set back a little: panel, window, door.
  const shop = (i: number, panel: number, at: number, show: (c: C, w: number, h: number) => void, door: (c: C, w: number, h: number) => void) => {
    const [a, b] = SHOPS[i], d0 = at - 0.5, d1 = at + 0.5, D = -0.34;
    F.rect(a, FOOT, b, HEAD, D - 0.72, 0x241f1c); // nothing is seen behind
    F.bar(a, FOOT, b, 0, D - 0.7, 0, 0xb9b2a4, M.CONCRETE, 'lrb');
    for (const [p, q] of [[a, d0 - 0.09], [d1 + 0.09, b]]) {
      if (q - p < 0.4) { F.rect(p, 0, q, 2.3, D, panel); continue; }
      F.bar(p, 0, q, 0.48, D - 0.1, D, panel, M.BOARDS, 'lrb'); F.bar(p, 0.48, q, 0.54, D - 0.1, D + 0.04, STONE); const n = Math.max(1, Math.round((q - p) / 2.3)); for (let k = 0; k <= n; k++) { const u = p + ((q - p) * k) / n; F.bar(Math.max(p, u - 0.03), 0.54, Math.min(q, u + 0.03), 2.3, D - 0.05, D + 0.03, DARK); }
      G.rect(p, 0.54, q, 2.3, D - 0.02, 0x000000); // lies in front of what is painted, see below
    }
    F.bar(a, 2.3, b, 2.42, D - 0.06, D + 0.05, DARK); G.rect(a, 2.42, b, HEAD, D - 0.02, 0x000000);
    F.bar(d0 - 0.09, 0, d0, 2.3, D - 0.08, D + 0.05, DARK); F.bar(d1, 0, d1 + 0.09, 2.3, D - 0.08, D + 0.05, DARK); F.rect(d0, 0.02, d1, 2.3, D - 0.04, panel); F.bar(d1 - 0.14, 0.95, d1 - 0.1, 1.2, D - 0.04, D + 0.02, 0xc9a24a);
    const big = a + (d0 - a > b - d1 ? 0 : d1 - a + 0.09), end = d0 - a > b - d1 ? d0 - 0.09 : b, w = end - big; art.on(F, art.paint(Math.round(w * 94), 165, show), big + 0.03, 0.56, end - 0.03, 2.28, D - 0.008);
    art.on(F, art.paint(80, 150, door), d0 + 0.1, 0.7, d1 - 0.16, 2.1, D - 0.03);
    B.block([[0.34, a], [0.42, a], [0.42, b], [0.34, b]], FOOT, HEAD); B.floors.quad(B.world(-0.02, -0.02, a), B.world(0.42, 0, a), B.world(0.42, 0, b), B.world(-0.02, -0.02, b), 0.3);
  };
  shop(0, 0x6a6458, 9.9, (c, w, h) => { papered(8)(c, w, h); c.save(); c.translate(w * 0.5, h * 0.5); c.rotate(-0.03); c.translate(-125, -62); note(['FOR RENT', 'ASK NEXT DOOR'], '#f6efd9', '#b3231c')(c, 250, 124); c.restore(); }, papered(3));
  shop(1, 0x5a2a20, 13.0, shoes, (c, w, h) => { fill(c, w, h, '#3a2c24'); c.save(); c.translate(8, 40); note(['CLOSED', 'SO ARE', 'MY EYES'], '#f6efd9', '#23304f')(c, w - 16, 58); c.restore(); });
  shop(2, 0x8a6a1f, 29.9, keys, (c, w, h) => { fill(c, w, h, '#2c3436'); c.save(); c.translate(5, 34); note(['LOCKED', 'MYSELF OUT.', 'BACK WHEN', 'IT OPENS.'], '#fbf6e4', '#b3231c')(c, w - 10, 74); c.restore(); });
  // Two shutters, down since who knows when.
  for (const i of [4, 5]) { const [a, b] = SHOPS[i]; F.rect(a, FOOT, b, HEAD, -0.2, i === 4 ? 0x7f8b92 : 0x8b8478, M.CORRUGATED); F.bar(a, HEAD - 0.3, b, HEAD, -0.2, 0.02, tone(ALU, 0.8)); F.bar(a, 0, b, 0.1, -0.2, -0.12, DARK); for (const u of [a + 1.2, b - 1.2]) F.bar(u - 0.12, 0.12, u + 0.12, 0.17, -0.12, -0.07, DARK); B.block([[0.18, a], [0.42, a], [0.42, b], [0.18, b]], FOOT, HEAD); }

  // The laundry: aluminium and glass from pier to pier, and its name in blue light.
  { const D = -0.16, d0 = DOOR.z - DOOR.w / 2, d1 = DOOR.z + DOOR.w / 2, both = (u0: number, v0: number, u1: number, v1: number) => { F.bar(u0, v0, u1, v1, D - 0.04, D + 0.04, ALU); F.back(u0, v0, u1, v1, D - 0.04, ALU); };
    F.bar(Z0, HEAD + 0.1, Z1, BAND - 0.02, 0, 0.16, 0x1d4f8f); F.bar(Z0, HEAD + 0.1, Z1, HEAD + 0.15, 0.16, 0.19, 0xe8f2ff, M.SIGN); F.bar(Z0, BAND - 0.07, Z1, BAND - 0.02, 0.16, 0.19, 0xe8f2ff, M.SIGN);
    for (const [p, q] of [[Z0, d0], [d1, Z1]]) { both(p, FOOT, q, 0.38); F.bar(p, FOOT, q, 0.36, D, D + 0.07, 0x9fc4cc, M.TILE); F.back(p, FOOT, q, 0.36, D - 0.05, 0xdfe7e4, M.TILE); both(p, 0.38, q, 0.45); both(p, 2.44, q, 2.52); for (const u of [p + 0.03, (p + q) / 2, q - 0.03]) both(u - 0.03, 0.4, u + 0.03, HEAD); B.block([[0.1, p], [0.26, p], [0.26, q], [0.1, q]], FOOT, HEAD); }
    both(d0 - 0.05, FOOT, d0 + 0.02, 2.52); both(d1 - 0.02, FOOT, d1 + 0.05, 2.52); both(d0, 2.2, d1, 2.28); both(Z0, HEAD - 0.06, Z1, HEAD); B.block([[0.1, d0], [0.26, d0], [0.26, d1], [0.1, d1]], 2.24, HEAD);
    B.floor(-0.55, d0 - 0.25, 0.2, d1 + 0.25, -0.05, 0xbdb6a8, M.CONCRETE, 0.2); S.box(-0.62, 0.002 - 0.05, DOOR.z, 0.02, 0.06, DOOR.w + 0.5, 0xd8b23a);
    // Vent of the dryers, at the height of an ankle.
    F.bar(VENT.z - 0.3, VENT.y - 0.14, VENT.z + 0.3, VENT.y + 0.16, D + 0.06, D + 0.13, 0x8d969b, M.LOUVER); }

  // North, south and alley side: brick, with what a back side has.
  const wall = (ax: number, az: number, bx: number, bz: number, h: number) => { const l = Math.hypot(bx - ax, bz - az), W = new Face(S, ax, 0, az, (bx - ax) / l, (bz - az) / l); W.rect(0, FOOT, l, ROW.top - 0.1, 0, h, M.BRICK); W.bar(-0.03, ROW.top - 0.1, l + 0.03, ROW.top + 0.02, -0.3, 0.05, STONE); W.back(0, ROW.top - 0.75, l, ROW.top - 0.05, -0.3, BRICK, M.BRICK); return { W, l }; };
  const N = wall(X, 0, 0.42, 0, BRICK).W, Q = wall(0.42, L, X, L, BRICK).W, A = wall(X, L, X, 0, tone(BRICK, 0.92)).W;
  for (const [W, l] of [[N, X - 0.42], [Q, X - 0.42]] as const) for (const u of [l * 0.3, l * 0.62]) { W.bar(u - 0.85, 2.5, u + 0.85, 2.6, 0, 0.1, STONE); W.rect(u - 0.8, 2.6, u + 0.8, 3.4, -0.0, 0x1b2226, M.GLASS); W.bar(u - 0.03, 2.6, u + 0.03, 3.4, 0, 0.05, DARK); W.bar(u - 0.85, 3.4, u + 0.85, 3.56, 0, 0.06, STONE); }
  art.on(N, art.paint(330, 120, (c, w, h) => { fill(c, w, h, '#a8694d'); c.save(); c.globalAlpha = 0.55; words(c, 'WASH. DRY.', w / 2, h * 0.32, w * 0.9, h * 0.42, '#e9e0c8', 800, DISPLAY); words(c, 'REPEAT.', w / 2, h * 0.72, w * 0.9, h * 0.42, '#e9e0c8', 800, DISPLAY); c.restore(); c.strokeStyle = 'rgba(80,40,25,0.35)'; c.lineWidth = 1; for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 8) % 2 ? 0 : 12; x < w; x += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 8); c.stroke(); } } }), 6.6, 0.3, 12.6, 2.3, 0.012);
  for (const [i, [a, b]] of SHOPS.entries()) { const u = L - (a + b) / 2; A.bar(u - 0.5, 0.05, u + 0.5, 2.15, 0, 0.04, [0x5a5248, 0x6a2a22, 0x4a5a5e, 0x7d8a8f, 0x3e4a5a, 0x4a4a42][i]); A.bar(u - 0.58, 2.15, u + 0.58, 2.28, 0, 0.09, STONE); A.bar(u - 0.1, 2.45, u + 0.1, 2.6, 0, 0.22, DARK); A.bar(u - 0.08, 2.43, u + 0.08, 2.45, 0.04, 0.2, 0xffe2b0, M.LAMP); if (i % 2) A.bar(u + 1.4, 0.6, u + 1.75, 1.25, 0, 0.18, 0x8d969b, M.LOUVER); A.bar(u - 2.2, 2.3, u - 1.2, 2.9, 0, 0.02, 0x1b2226, M.GLASS); for (let k = 0; k < 5; k++) A.bar(u - 2.15 + k * 0.22, 2.3, u - 2.12 + k * 0.22, 2.9, 0.02, 0.05, DARK); }
  for (const u of [10.9, 31.7, 50.8]) rod(S, [A.p(u, ROW.top - 0.2, 0.08), A.p(u, -0.3, 0.08)], 0.045, 0x7a8286, 0, 7);
  // The laundry breathes out on this side too: ten pipes in a row.
  for (let i = 0; i < 5; i++) { const p = A.p(L - (34.8 + i * 0.86), 2.72, 0); S.tube([p, [p[0] + 0.24, p[1], p[2]], [p[0] + 0.3, p[1] - 0.12, p[2]]], [0.09, 0.09, 0.1], 8, 0xaab2b6); }
  B.block([[X - 0.3, 0], [X, 0], [X, L], [X - 0.3, L]], FOOT, ROW.top); B.block([[0, 0], [X, 0], [X, 0.3], [0, 0.3]], FOOT, ROW.top); B.block([[0, L - 0.3], [X, L - 0.3], [X, L], [0, L]], FOOT, ROW.top);
  // Roof to stand on, a knee-high edge, and the things that stand on such roofs.
  const top = ROW.top - 0.75, solid = (x0: number, z0: number, x1: number, z1: number, lo: number) => B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], lo, top);
  S.quad([0.4, top, L - 0.3], [X - 0.3, top, L - 0.3], [X - 0.3, top, 0.3], [0.4, top, 0.3], 0xbdb6a6, M.CONCRETE); solid(0, 0, X, Z0 - 0.02, FOOT); solid(0, Z1 + 0.02, X, L, FOOT); solid(0, Z0 - 0.02, X, Z1 + 0.02, ROOM.top + 0.06); solid(ROOM.x1 + 0.9, Z0, X, Z1, FOOT);
  for (const [x, z, a, b, h] of [[8.4, 6.2, 1.7, 1.3, 0.95], [6.2, 17.0, 1.4, 1.2, 0.8], [9.6, 26.5, 1.7, 1.3, 0.95], [7.4, 46.0, 1.4, 1.2, 0.8], [8.8, 56.0, 1.7, 1.3, 0.95]]) { B.box(x, top + 0.18 + h / 2, z, a, h, b, 0xa7adaf, M.LOUVER); S.cyl(x, z, top + 0.18 + h, top + 0.24 + h, 0.42, 0.42, 14, 0x4a5053); S.box(x, top + 0.09, z, a * 0.9, 0.18, b * 0.9, 0x6a6e70, 0, 'b'); }
  S.box(5.0, top + 0.2, 36.5, 2.2, 0.4, 1.3, 0x8b9195, 0, 'b'); S.box(5.0, top + 0.43, 36.5, 2.0, 0.06, 1.1, 0x9fb0b4, M.GLASS); // skylight
  for (const z of [33.6, 39.4]) { S.cyl(12.6, z, top, top + 0.9, 0.16, 0.16, 10, 0xaab2b6); S.cyl(12.6, z, top + 0.98, top + 1.12, 0.26, 0.05, 10, 0x8d969b); }
  for (const [x, z] of [[4, 3], [11, 11.4], [3.6, 30.6], [10.8, 43.5], [4.4, 53]]) S.cyl(x, z, top, top + 0.5, 0.06, 0.06, 7, 0x6a6e70);
  return { roof: top };
}
export { THREE };
