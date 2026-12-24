import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { bar } from '../exteriors/roofs';
import { rnd, words } from '../exteriors/townhouses';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, Q = Math.PI / 2;
const sheet = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
/** A bare flagpole. */
const pole = (p: Place, x: number, z: number, h: number) => { const D = p.draw; D.cyl(x, z, p.under(x, z), h, 0.09, 0.05, 8, 0xb9bcbc, G); D.ball(x, h + 0.08, z, 0.14, 0.14, 0.14, 8, 0xc9a24a, G); p.post(x, z, 0.12, 0, h); };

/** Roberto Clemente, 1974, after a photo of 2006: seven floors of windows over brick in a grey steel grid, five bays by eight, on columns over an open ground floor. */
export function clemente(k: Kit) {
  const p = k.wall(-2961.56, 1906.47, -3035.49, 1908.27), D = p.draw, W = 73.95, L = 46.4, Y = 5, F = 4.5, H = Y + F * 7, STEEL = 0x646b6f, BR = 0xbd7f67;
  p.box(-L / 2, (Y + H) / 2, 0, L - 0.1, H - Y, W - 0.1, 0x8a8f90, 0, 't'); D.box(-L / 2, H, 0, L + 0.2, 0.5, W + 0.2, STEEL); D.box(-L / 2, H + 0.27, 0, L - 0.6, 0.06, W - 0.6, 0x9b978d, CUT); p.box(-L / 2, H + 1.6, 6, 14, 3, 22, 0x8f9496, M.LOUVER, 'b');
  p.box(-L / 2, Y / 2 - 0.2, 0, L - 11, Y + 0.4, W - 13, 0x3a3f42, 0, 'tb');
  for (const [x, z, a, l, n] of [[0, 0, 0, W, 8], [-L, 0, Math.PI, W, 8], [-L / 2, W / 2, -Q, L, 5], [-L / 2, -W / 2, Q, L, 5]]) {
    p.frame(x, 0, z, a); const s = l / n;
    for (let f = 0; f < 7; f++) {
      const y = Y + F * f; D.box(0.06, y + 0.3, 0, 0.2, 0.75, l + 0.2, STEEL, 0, 'k'); sheet(D, 0.03, -l / 2, l / 2, y + 0.6, y + 1.5, BR, B); D.box(0.06, y + 1.55, 0, 0.12, 0.12, l, 0x3d4244, 0, 'k');
      for (let i = 0; i < n; i++) { const a0 = -l / 2 + s * i, r = rnd(i * 7 + f * 3 + l + a); sheet(D, 0.02, a0, a0 + s, y + 1.5, y + F, 0x39424a, r > 0.55 ? M.WINDOW : M.GLASS); if (r < 0.7) sheet(D, 0.035, a0 + 0.3, a0 + s * (r < 0.3 ? 0.55 : 1) - 0.1, y + 2.5 + r, y + F, 0xb5a582, M.FABRIC); for (let j = 1; j < 7; j++) sheet(D, 0.06, a0 + (s * j) / 7 - 0.05, a0 + (s * j) / 7 + 0.05, y + 1.5, y + F, 0x3d4244); sheet(D, 0.06, a0, a0 + s, y + 2.25, y + 2.33, 0x3d4244); }
    }
    for (let i = 0; i <= n; i++) D.box(0.1, (Y + H) / 2, -l / 2 + s * i, 0.34, H - Y, 0.55, STEEL, 0, 'k');
    // Glass of the hall, far in, and the columns.
    const m = l - 12; D.box(-5.45, 2.2, 0, 0.1, 4.5, m, 0x2b3238, M.GLASS, 'k'); for (let i = 0; i <= m / 2.2; i++) sheet(D, -5.38, -m / 2 + i * 2.2 - 0.05, -m / 2 + i * 2.2 + 0.05, 0, 4.6, STEEL); p.frame();
  }
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 5; j++) { if (i % 8 && j % 5) continue; const z = -W / 2 + (W * i) / 8, x = -(L * j) / 5, u = x + (j === 0 ? -0.35 : j === 5 ? 0.35 : 0), v = z + (i === 0 ? 0.35 : i === 8 ? -0.35 : 0); D.box(u, Y / 2 - 0.2, v, 0.7, Y + 0.5, 0.7, STEEL, 0, 'tb'); D.box(u, 0.9, v, 0.76, 2, 0.76, 0x9f9686, CUT, 'b'); p.block([[u - 0.35, v - 0.35], [u + 0.35, v - 0.35], [u + 0.35, v + 0.35], [u - 0.35, v + 0.35]], -0.3, Y); }
  pole(p, 7, -W / 2 + 12, 16);
  { const q = k.at(-3042.5, 1903, Math.PI + 0.5), E = q.draw; E.cyl(0, 0, -0.3, 3.2, 0.16, 0.16, 8, 0x2c3f9a); q.post(0, 0, 0.2, 0, 3); E.box(0, 4.3, 0, 0.5, 2.3, 4, 0x2743a3); q.board(3.6, 2.1, (c, w, h) => { box(c, 0, 0, w, h, '#2743a3'); box(c, w * 0.02, h * 0.04, w * 0.96, h * 0.5, '#f4f4f0'); write(c, 'ROBERTO CLEMENTE', w / 2, h * 0.17, w * 0.84, h * 0.16, '#26356f'); write(c, 'HIGH SCHOOL', w / 2, h * 0.4, w * 0.84, h * 0.2, '#26356f'); box(c, w * 0.02, h * 0.6, w * 0.96, h * 0.35, '#15161c'); write(c, 'GO WILDCATS', w / 2, h * 0.78, w * 0.86, h * 0.2, '#ffb03a', { lit: true }); }, 0.27, 4.3, 0, { both: false, px: 60, key: 'clem' }); q.board(3.6, 2.1, (c, w, h) => { box(c, 0, 0, w, h, '#2743a3'); write(c, 'CLEMENTE', w / 2, h / 2, w * 0.86, h * 0.34, '#f4f4f0'); }, -0.27, 4.3, 0, { a: Math.PI, px: 50, key: 'clemb' }); }
}

/** Josephinum Academy, 1959, after photos of 2023: buff brick, bands of glass and pale panels along Le Moyne, and on Oakley a box of glass and stone that stands on blue-grey round columns. */
export function josephinum(k: Kit) {
  const BUFF = 0xc79f70, PANEL = 0xaebcbd, FR = 0xd8d8d2;
  { // The glass box on Oakley.
    const p = k.wall(-2866.77, 1231.82, -2866.42, 1245.69), D = p.draw, l = 13.9, Y = 3.7, H = 14.5; D.box(1, (Y + H) / 2, 0, 2.2, H - Y, l + 0.3, 0xb7b3a8, CUT, 'k'); p.block([[0, -l / 2], [2.1, -l / 2], [2.1, l / 2], [0, l / 2]], Y, H); D.box(1.1, Y - 0.1, 0, 2.5, 0.35, l + 0.4, 0xcac6ba, CUT);
    sheet(D, 0.06, -l / 2, l / 2, -0.4, Y, 0xb3aea1, CUT); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const z = -l / 2 + 0.75 + i * 1.45; if (Math.abs(z - 0.4) < 2.4) continue; D.box(0.1, 0.35 + j * 0.65, z, 0.06, 0.55, 1.3, 0xc4bfb1, CUT, 'k'); } sheet(D, 0.1, -l / 2 + 0.3, l / 2 - 0.3, 2.9, 3.5, 0x2f383c, M.GLASS);
    win(D, 0.12, 0, 0.4, 4.4, 2.75, { cols: 4, rows: 1, frame: 0xcfd2d2, sill: false, lit: true, bar: 0.1 });
    p.frame(2.13, 0, 0); const n = 9, s = l / n; for (let f = 0; f < 3; f++) { const y = Y + 0.5 + f * 3.4; for (let i = 0; i < n; i++) { const a = -l / 2 + s * i + 0.06; sheet(D, 0.02, a, a + s - 0.12, y, y + 1.2, 0xa9adab, CUT); sheet(D, 0.02, a, a + s - 0.12, y + 1.25, y + 3.05, (i + f) % 4 ? 0x7f949c : 0xc9cfcb, rnd(i + f * 9) > 0.6 ? M.WINDOW : M.GLASS); if ((i + f * 2) % 5 === 1) D.box(0.15, y + 1.5, a + s / 2, 0.4, 0.42, 0.7, 0xdedcd2); } D.box(0.04, y + 1.22, 0, 0.1, 0.07, l, FR, 0, 'k'); D.box(0.05, y + 3.2, 0, 0.12, 0.3, l, 0xb7b3a8, CUT, 'k'); } for (let i = 0; i <= n; i++) D.box(0.09, (Y + H) / 2 + 0.1, -l / 2 + s * i, 0.2, H - Y - 0.4, 0.09, FR, 0, 'k'); D.box(0.05, H - 0.2, 0, 0.3, 0.5, l + 0.4, 0xc6c2b6, CUT);
    p.board(7, 0.72, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'JOSEPHINUM ACADEMY', w / 2, h / 2, w * 0.98, h * 0.8, '#f6f5ef', { outline: '#8f8c82', weight: 700 }); }, 0.24, Y + 0.12, -2.4, { on: true, cut: true, px: 64, key: 'joseph' }); p.frame();
    for (const z of [-6.2, -3.7, -1.9, 2.7, 4.5, 6.2]) p.column(1.7, z, -0.2, Y - 0.2, 0.24, 0x8ea1b0, G, 12);
    for (const [x, z] of [[3.6, -5], [4, -3.3], [3.6, 3.7]]) { D.cyl(x, z, p.under(x, z), 0.5, 0.35, 0.62, 12, 0x34383a, G); p.post(x, z, 0.6, 0, 0.55); D.ball(x, 0.5, z, 0.45, 0.25, 0.45, 7, 0x5a6b42, M.FOLIAGE); }
  }
  { const p = k.wall(-2864.44, 1245.71, -2864.1, 1259.73), D = p.draw, l = 14; D.box(0.08, 7.1, 0, 0.3, 15, l + 0.1, BUFF, B, 'b'); D.box(0.06, 14.55, 0, 0.5, 0.35, l + 0.2, 0xb7b3a8, CUT); p.board(1.7, 1.3, (c, w, h) => { box(c, 0, 0, w, h, '#4a2f7f'); box(c, w * 0.06, h * 0.32, w * 0.88, h * 0.6, '#efeee8'); write(c, 'JOSEPHINUM', w / 2, h * 0.18, w * 0.8, h * 0.13, '#fff'); write(c, 'OPEN HOUSE', w / 2, h * 0.52, w * 0.7, h * 0.12, '#333'); write(c, 'SATURDAY 10 AM', w / 2, h * 0.74, w * 0.7, h * 0.12, '#333'); }, 0.26, 3.6, 4.4, { px: 64 }); }
  { // Le Moyne: three bands of glass, and yellow brick below on one half.
    const p = k.wall(-2864.1, 1259.73, -2797.94, 1258.28), D = p.draw, l = 66.2, n = 22, s = l / n; D.box(0.05, 7.1, 0, 0.24, 15, l, 0xc2bdb0, CUT, 'kb');
    p.frame(0.18, 0, 0); for (let f = 0; f < 3; f++) { const y = 4 + f * 3.5; for (let i = 0; i < n; i++) { const a = -l / 2 + s * i, r = rnd(i * 5 + f * 17); if (f === 0 && i > 11 && i < 21) { continue; } sheet(D, 0.02, a, a + s, y, y + 1.05, [PANEL, 0xc3cfcd, 0xcf9d72, 0x9fb4bb][Math.floor(r * 4)], G); sheet(D, 0.02, a, a + s, y + 1.05, y + 2.95, r > 0.8 ? 0xd3d4c8 : 0x8fa5ab, r > 0.6 ? M.WINDOW : M.GLASS); sheet(D, 0.05, a + s / 2 - 0.04, a + s / 2 + 0.04, y, y + 2.95, FR); sheet(D, 0.06, a - 0.07, a + 0.07, y, y + 2.95, FR); } sheet(D, 0.04, -l / 2, l / 2, y + 1.0, y + 1.1, FR); }
    { const a = -l / 2 + s * 12, b = -l / 2 + s * 21; D.box(0.1, 5.5, (a + b) / 2, 0.3, 3.2, b - a, 0xc99a45, B, 'k'); }
    sheet(D, 0.02, -l / 2, l / 2, 0.3, 3.2, 0x3c4549, M.GLASS); for (let i = 0; i <= n / 2; i++) D.box(0.1, 1.6, -l / 2 + s * 2 * i, 0.3, 4, 0.4, 0xb7b3a8, CUT, 'k'); sheet(D, 0.05, -l / 2, l / 2 - s * 11, -0.4, 2.1, BUFF, B); D.box(0.1, 14.5, 0, 0.5, 0.4, l + 0.2, 0xb7b3a8, CUT); p.frame(); }
  { // The granite block with the cross.
    const p = k.at(-2870.8, 1258.6, Math.PI + 0.5), D = p.draw; p.box(0, 0.6, 0, 1, 1.8, 3.2, 0xa9a39a, ST, 'b'); p.board(1.7, 0.75, (c, w, h) => { box(c, 0, 0, w, h, '#4a2f7f'); write(c, 'JOSEPHINUM', w / 2, h * 0.36, w * 0.86, h * 0.3, '#f4f1fa'); write(c, 'ACADEMY', w / 2, h * 0.7, w * 0.6, h * 0.2, '#f4f1fa'); }, 0.52, 0.95, 0.5, { px: 64 }); const c = 0xc4c8ca; D.box(0.45, 2.3, -0.8, 0.12, 4.8, 0.2, c, G); D.box(0.45, 3.9, -0.8, 0.12, 0.2, 1.4, c, G); const N = 16; for (let i = 0; i < N; i++) { const t = (i / N) * 2 * Math.PI, u = ((i + 1) / N) * 2 * Math.PI; bar(D, [0.45, 3.9 + Math.sin(t) * 0.42, -0.8 + Math.cos(t) * 0.42], [0.45, 3.9 + Math.sin(u) * 0.42, -0.8 + Math.cos(u) * 0.42], 0.09, c, G); } }
}

/** Pritzker School, 1961, after a photo: long bands of glass with dark panels under a white edge, between end walls of pale brick; paintings along the foot of the yard side. */
export function pritzker(k: Kit) {
  const l = 58, run = (p: Place, mural: boolean) => {
    const D = p.draw, H = 10.3, n = 20, s = (l - 9) / n, z0 = -l / 2; D.box(0.08, H / 2 - 0.3, 0, 0.3, H + 0.6, l, 0xb5a596, B, 'kb'); p.frame(0.24, 0, 0); D.box(0.1, H - 0.1, 0, 0.7, 0.6, l + 0.4, 0xeeece4, CUT);
    for (let f = 0; f < 3; f++) { const y = 0.35 + f * 3.2; for (let i = 0; i < n; i++) { const a = z0 + s * i, r = rnd(i * 3 + f * 13 + (mural ? 50 : 0)); sheet(D, 0.02, a, a + s, y, y + 1.05, 0x4a5259, 0); sheet(D, 0.02, a, a + s, y + 1.05, y + 2.9, r > 0.75 ? 0xb9c3c4 : 0x7e929b, r > 0.55 ? M.WINDOW : M.GLASS); sheet(D, 0.05, a + s / 2 - 0.03, a + s / 2 + 0.03, y + 1.05, y + 2.9, 0xd9dad5); } sheet(D, 0.05, z0, z0 + s * n, y + 2.85, y + 3.2, 0xd9dad5); sheet(D, 0.045, z0, z0 + s * n, y + 1.02, y + 1.1, 0xd9dad5); }
    for (let i = 0; i <= n; i++) D.box(0.07, H / 2, z0 + s * i, 0.16, H, i % 5 ? 0.09 : 0.22, 0xd9dad5, 0, 'k');
    const e = l / 2; for (let i = 0; i < 3; i++) for (let f = 0; f < 4; f++) sheet(D, 0.03, e - 3.4 + i * 1.1, e - 2.4 + i * 1.1, 0.4 + f * 2.45, 2.7 + f * 2.45, 0x3d484f, M.GLASS); if (mural) for (let i = 0; i < 4; i++) p.board(8.5, 1, (c, w, h) => { box(c, 0, 0, w, h, ['#3b8f8a', '#d9643f', '#e8b23f', '#4a68a8'][i]); for (let j = 0; j < 26; j++) { const r = (q: number) => rnd(q + i * 41); c.fillStyle = ['#f0c04a', '#d8483c', '#3f9f7a', '#f3ede0', '#5a3f8a', '#2f7fbd'][j % 6]; c.beginPath(); if (j % 3) c.ellipse(w * r(j), h * r(j + 60), w * 0.03 + w * 0.05 * r(j + 9), h * 0.32, r(j + 5) * 3, 0, 7); else c.arc(w * r(j), h * r(j + 60), h * 0.24, 0, 7); c.fill(); } }, 0.06, 0.7, -e + 5 + i * 9.6, { on: true, px: 44, key: `pritz${i}` }); p.frame();
  };
  run(k.wall(-2316, 1444.24, -2374, 1445.6), false); run(k.wall(-2374, 1465.05, -2316, 1463.8), true);
  { const p = k.wall(-2316, 1444.24, -2374, 1445.6); p.frame(0.5, 0, 25.2); p.draw.box(0.6, 3, 0, 2, 0.25, 4.6, 0xeeece4, CUT); for (const z of [-2, 2]) p.draw.cyl(1.3, z, -0.2, 3, 0.07, 0.07, 6, 0xd9dad5); win(p.draw, 0.02, 0, 0, 3.6, 2.7, { cols: 4, rows: 1, frame: 0x3a4044, sill: false, lit: true }); words(p, 'A. N. PRITZKER SCHOOL', 1.62, 3, 0, 4.2, 0.22, '#33383b', '#eeece4', { weight: 700 }); p.frame(); }
}

/** The carved portal of the Burr School on Wabansia, after a photo of the school's own. */
export function burr(k: Kit) {
  const p = k.wall(-1523.4, 849.45, -1538.12, 849.82), D = p.draw, s = 0xc8c0ae; p.frame(0.05, 0, 0);
  D.box(0.4, 2.1, 0, 0.9, 4.9, 6, s, ST, 'kb'); for (const z of [-2.45, 2.45]) { D.box(1, 1.1, z, 0.5, 2.9, 0.95, s, CUT, 'kb'); D.box(1, 2.6, z, 0.6, 0.22, 1.1, 0xd8d1c0, CUT); D.box(0.98, 3.2, z, 0.34, 1, 0.8, 0xbab19d, CUT, 'k'); D.box(1, 3.8, z, 0.6, 0.28, 1.1, 0xd8d1c0, CUT); }
  D.box(0.85, 4.6, 0, 1.1, 1.15, 5.9, s, CUT); D.box(0.95, 5.3, 0, 1.4, 0.26, 6.5, 0xd8d1c0, CUT); D.box(0.9, 5.5, 0, 1.2, 0.2, 6, 0xd8d1c0, CUT); for (const z of [-0.5, 0.5]) D.ball(1.5, 5.15, z, 0.1, 0.22, 0.34, 6, s, CUT); D.ball(1.45, 3.95, 0, 0.16, 0.34, 0.4, 7, s, CUT);
  D.box(0.88, 1.2, 0, 0.06, 2.9, 3.3, 0x2b2e30, 0, 'kb'); for (const z of [-1.05, 0, 1.05]) { D.box(0.95, 1.1, z, 0.08, 2.35, 0.98, 0xe9e2c9, 0, 'kb'); sheet(D, 1, z - 0.17, z + 0.17, 1.45, 1.85, 0x2b343b, M.GLASS); }
  { const n = 8, P = (i: number, e: number, x: number) => { const t = (Math.PI * i) / n; return [x, 2.65 + Math.sin(t) * e * 0.62, Math.cos(t) * e]; }; for (let i = 0; i < n; i++) { D.quad([0.9, 2.65, 0], [0.9, 2.65, 0], P(i + 1, 1.65, 0.9), P(i, 1.65, 0.9), 0x5c4a22, M.WINDOW); D.quad(P(i, 1.65, 1), P(i, 2, 1), P(i + 1, 2, 1), P(i + 1, 1.65, 1), 0xd8d1c0, CUT); } } words(p, '1621', 0.94, 3.02, 0, 0.9, 0.34, '#e4c66a', '#4a3c1c', { weight: 700 });
  p.board(4, 0.72, (c, w, h) => { box(c, 0, 0, w, h, '#b5ac98'); c.strokeStyle = '#8d846f'; c.lineWidth = h * 0.07; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); write(c, 'JONATHAN BURR', w / 2 + 2, h / 2 + 2, w * 0.86, h * 0.5, '#7d745f'); write(c, 'JONATHAN BURR', w / 2, h / 2, w * 0.86, h * 0.5, '#ece6d6'); }, 1.42, 4.6, 0, { on: true, px: 72 });
  for (const z of [-4.7, 4.7]) { p.bump(0.4, 1.7, z - 1.2, z + 1.2, -0.3, 0.95); D.box(1.05, 0.35, z, 1.3, 1.2, 2.4, 0xd5cfc0, CUT, 'b'); for (let i = 0; i < 4; i++) D.ball(1.05, 1, z - 0.85 + i * 0.57, 0.36, 0.34, 0.34, 6, [0x4f7040, 0xc8702c, 0x5f8046, 0xb8542c][i], M.FOLIAGE); } p.bump(-0.1, 1.2, -3, 3, -0.3, 5.5); p.frame();
}

/** Sabin School, 1915, Arthur Hussander, after a photo of the time and one of today: a temple front of limestone toward Hirsch, six Ionic columns two storeys high between piers with a
 *  carved key pattern, a cresting of palmettes, wings of cream brick. */
export function sabin(k: Kit) {
  const p = k.wall(-2752.69, 1432.22, -2700.56, 1430.81), D = p.draw, L = 0xd9cfba, CR = 0xcdb084, W = 34.6, H = 15.9; p.frame(0.05, 0, 0);
  for (const s of [1, -1]) { const z = s * (W / 2 + 4.4), w = 8.8; D.box(0.08, 9, z, 0.3, 9.9, w, CR, B, 'kb'); D.box(0.14, 2, z, 0.42, 4.6, w, L, ST, 'kb'); D.box(0.2, 4.35, z, 0.6, 0.24, w + 0.1, L, CUT); D.box(0.2, 13.8, z, 0.7, 0.5, w + 0.3, L, CUT); D.box(0.14, 12.6, z, 0.44, 0.24, w, L, CUT, 'k'); for (const u of [-0.75, 0.75]) win(D, 0.35, 1.3, z + s * 0.6 + u, 1.1, 1.7, { cols: 2, rows: 2, trim: L, frame: 0x5a5344 }); }
  // The middle block: piers, a back wall in the shade with doors and windows, columns before it.
  const w = 25.6, X = 2.1; for (const s of [1, -1]) { const z = s * (w / 2 + (W - w) / 4), b = (W - w) / 2; p.bump(-0.1, X, z - b / 2, z + b / 2, -0.4, H); D.box(X / 2, H / 2 - 0.4, z, X, H, b, L, CUT, 'kb'); D.box(X + 0.01, 6, z + s * 0.75, 0.06, 9.4, 1.5, 0x9c927c, CUT, 'k'); win(D, X + 0.05, 2.2, z + s * 0.75, 1.1, 3.2, { cols: 1, rows: 3, trim: L, frame: 0x5a5344 }); win(D, X + 0.05, 6.4, z + s * 0.75, 1.1, 3.8, { cols: 1, rows: 3, trim: L, frame: 0x5a5344, lit: s > 0 });
    for (let i = 0; i < 9; i++) { const y = 1.4 + i * 1.12, v = z - s * 1.3; D.box(X + 0.05, y, v, 0.12, 0.13, 0.95, 0xc3b89f, CUT, 'k'); D.box(X + 0.05, y + 0.5, v + (i % 2 ? 0.41 : -0.41), 0.12, 1, 0.13, 0xc3b89f, CUT, 'k'); } }
  D.box(X / 2, 12.6, 0, X, 3, W, L, CUT, 'k'); D.box(X / 2 + 0.05, 11.2, 0, X + 0.25, 0.34, W + 0.2, L, CUT); p.bump(-0.1, X, -w / 2, w / 2, 11, H); D.box(X / 2 + 0.2, 13.9, 0, X + 0.7, 0.5, W + 0.6, 0xe2d9c5, CUT); D.box(X / 2, 14.7, 0, X, 1.2, W - 0.4, CR, B, 'b'); D.box(X / 2, 15.4, 0, X + 0.2, 0.26, W - 0.2, L, CUT);
  for (let i = 0; i < 30; i++) { const z = -W / 2 + 0.8 + (i * (W - 1.6)) / 29; D.quad([X + 0.1, 15.5, z + 0.3], [X + 0.1, 15.5, z - 0.3], [X + 0.1, 16.1, z - 0.1], [X + 0.1, 16.1, z + 0.1], 0xe2d9c5, CUT, true); } for (let i = 0; i < 34; i++) D.box(X + 0.24, 13.55, -W / 2 + 0.5 + i, 0.3, 0.2, 0.4, L, 0, 'kt');
  words(p, 'ALBERT · R · SABIN · SCHOOL', X + 0.03, 12.35, 0, 17, 0.95, '#7d735c', '#d9cfba', { weight: 700 });
  sheet(D, 0.1, -w / 2, w / 2, -0.4, 11.2, 0xb9ae96, CUT); const n = 7, s = w / n; for (let i = 0; i < n; i++) { const z = -w / 2 + s * (i + 0.5); if (i > 0 && i < n - 1) { D.box(0.18, 1.25, z, 0.1, 2.9, 1.9, 0x2f6a5c, M.BOARDS, 'kb'); D.box(0.2, 2.8, z, 0.2, 0.24, 2.3, L, CUT, 'k'); } else win(D, 0.12, 1, z, 1.7, 1.9, { cols: 2, rows: 2, trim: L, frame: 0x5a5344 }); win(D, 0.12, 3.6, z, 2, 3.2, { cols: 3, rows: 3, trim: L, frame: 0x5a5344, lit: i % 2 > 0, bar: 0.08 }); D.box(0.16, 7.2, z, 0.14, 0.6, 2.2, 0x9c927c, CUT, 'k'); win(D, 0.12, 7.8, z, 2, 2.8, { cols: 3, rows: 2, trim: L, frame: 0x5a5344, lit: i % 3 > 0, bar: 0.08 }); }
  for (let i = 1; i < n; i++) { const z = -w / 2 + s * i, x = X - 0.75; D.box(x, 0.1, z, 1.45, 0.7, 1.45, L, CUT, 'b'); D.cyl(x, z, 0.45, 0.7, 0.7, 0.62, 14, L, CUT); D.cyl(x, z, 0.7, 10.3, 0.58, 0.49, 14, 0xe0d7c3, CUT, false); for (const u of [-0.52, 0.52]) { D.cyl(x, z + u, 9.95, 10.5, 0.02, 0.02, 3, L); D.box(x, 10.35, z + u, 1.15, 0.5, 0.42, L, CUT); D.disc(x + 0.59, 10.32, z + u, 0.27, 10, 0xbdb29a, CUT); } D.box(x, 10.82, z, 1.3, 0.44, 1.35, L, CUT); p.bump(x - 0.6, x + 0.6, z - 0.6, z + 0.6, -0.3, 11); }
  D.box(X / 2 + 0.6, -0.1, 0, X + 1.4, 0.34, W + 0.4, 0xb9b09c, CUT, 'b'); p.frame(); pole(p, 14, 9, 12);
}
