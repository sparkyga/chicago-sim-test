import { M } from '../../game/art';
import { corbels, lancet, lantern, quoins, ring, fill, Q } from './arches';
import { blade, box, front, glow, label, lamplight, marquee, SERIF, write, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { flat, stage, walls, type XZ } from './roofs';
import { sash } from './windows';

const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, RED = 0xb0563f, CREAM = 0xefe9da;
/** Skin of another material over a mapped wall, from z0 to z1. Its face is `d` off the wall. */
export const skin = (p: Place, z0: number, z1: number, y0: number, y1: number, c: number, code: number = B, d = 0.14) => p.draw.box(d / 2, (y0 + y1) / 2, (z0 + z1) / 2, d, y1 - y0, Math.abs(z1 - z0), c, code, 'kb');
/** Painted ground floor in front of such a skin. */
const shops = (p: Place, z: number, w: number, h: number, bays: string, o: Parameters<typeof front>[1] & { solid: number }, d = 0.16) => { p.draw.box(d + 0.03, h / 2 - 0.2, z, 0.06, h + 0.4, w, o.solid, 0, 'kb'); p.board(w, h, front(bays, o), d + 0.075, h / 2, z, { px: Math.min(72, 1000 / w) }); };
/** Rows of bulbs that shine at night, on the underside of a canopy. */
const bulbs = (p: Place, x0: number, x1: number, z0: number, z1: number, y: number, s: number) => { const n = Math.round((x1 - x0) / s), m = Math.round((z1 - z0) / s), D = p.draw, r = 0.055; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = x0 + ((x1 - x0) * (i + 0.5)) / n, b = z0 + ((z1 - z0) * (j + 0.5)) / m; D.quad([a - r, y, b - r], [a + r, y, b - r], [a + r, y, b + r], [a - r, y, b + r], 0xffe3ad, M.LAMP); } };

/** One face of the Biograph's canopy: a black board with a curling top edge, all of it set with bulbs. The frame is turned so that it looks along +x. */
function crest(p: Place, w: number, y: number, h: number, rise: (t: number) => number) {
  const D = p.draw, n = 24, T = 0.22, white = 0xf1eee6, at = (i: number) => { const t = i / n; return [w / 2 - w * t, y + h + rise(t)] as const; };
  for (let i = 0; i < n; i++) {
    const [z0, a] = at(i), [z1, b] = at(i + 1);
    D.quad([0, y + h, z0], [0, y + h, z1], [0, b, z1], [0, a, z0], 0x17161a); D.quad([-T, y + h, z1], [-T, y + h, z0], [-T, a, z0], [-T, b, z1], 0x17161a);
    // White roll along the edge.
    D.quad([0.05, a - 0.2, z0], [0.05, b - 0.2, z1], [0.05, b, z1], [0.05, a, z0], white); D.quad([0.05, a, z0], [0.05, b, z1], [-T, b, z1], [-T, a, z0], white);
    for (const f of [0.25, 0.75]) D.box(0.08, a + (b - a) * f - 0.1, z0 + (z1 - z0) * f, 0.07, 0.09, 0.09, 0xffe3ad, M.LAMP, 'k');
  }
  // Two scrolls, and rows of bulbs down the sides and along the foot.
  for (const s of [1, -1]) { for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.36, r = w * 0.055 * (1 - i * 0.05); D.box(0.05, y + h * 0.98 + Math.sin(a) * r * 0.8 + i * 0.012, s * (w * 0.075 + (1 - Math.cos(a)) * r), 0.08, 0.1, 0.1, i % 2 ? 0xffe3ad : white, i % 2 ? M.LAMP : 0, 'k'); } D.box(0.03, y + h / 2, s * (w / 2 - 0.1), 0.09, h, 0.2, white, 0, 'k'); for (let i = 0; i < 9; i++) D.box(0.1, y + (h * (i + 0.5)) / 9, s * (w / 2 - 0.1), 0.06, 0.09, 0.09, 0xffe3ad, M.LAMP, 'k'); }
  D.box(0.03, y + 0.1, 0, 0.09, 0.22, w, white, 0, 'k'); for (let i = 0, m = Math.round(w / 0.26); i < m; i++) D.box(0.1, y + 0.1, -w / 2 + (w * (i + 0.5)) / m, 0.06, 0.09, 0.09, 0xffe3ad, M.LAMP, 'k');
}

/** The Biograph: the last third of a long two-storey block of red brick. White terra cotta round the windows, and the black canopy everybody knows from the newspapers of 1934. */
export function biograph(k: Kit) {
  const p = k.wall(-12.6, -729.1, 20.9, -697), D = p.draw, T = -14.3, H = 8.9, L = 23.2;
  skin(p, -L, L, -0.4, H, RED, B, 0.16);
  // Cornice, two white courses, and the low arch of the parapet over the theatre.
  D.box(0.32, H - 0.1, 0, 0.7, 0.5, L * 2 + 0.3, CREAM, CUT); D.box(0.42, H + 0.24, 0, 0.95, 0.2, L * 2 + 0.5, CREAM); D.box(0.2, 4.55, 0, 0.42, 0.3, L * 2 + 0.1, CREAM, CUT, 'k'); D.box(0.2, 4.0, (L - 6) / 2, 0.36, 0.55, L + 6, CREAM, CUT, 'k');
  for (const [y, w] of [[3.4, 3.4], [2.9, 3.4]]) D.box(0.19, y, -L + 1.7, 0.08, 0.14, w, CREAM, 0, 'k');
  const N = 20, rise = (t: number) => (t < 0.1 || t > 0.9 ? 0.55 : 0.55 + 0.95 * Math.sin(((t - 0.1) / 0.8) * Math.PI)), W = 10.6;
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N, y0 = H + 0.3, ya = y0 + rise(a), yb = y0 + rise(b), za = T + W / 2 - W * a, zb = T + W / 2 - W * b;
    D.quad([0.38, y0, za], [0.38, y0, zb], [0.38, yb, zb], [0.38, ya, za], CREAM, B); D.quad([-0.06, y0, zb], [-0.06, y0, za], [-0.06, ya, za], [-0.06, yb, zb], CREAM, B);
    D.beam([0.16, ya + 0.05, za], [0.16, yb + 0.05, zb], 0.16, 0xf7f3e8); D.quad([0.5, ya + 0.12, za], [0.5, yb + 0.12, zb], [-0.12, yb + 0.12, zb], [-0.12, ya + 0.12, za], 0xf7f3e8); D.quad([0.5, ya - 0.02, za], [0.5, yb - 0.02, zb], [0.5, yb + 0.12, zb], [0.5, ya + 0.12, za], 0xf7f3e8);
  } for (const s of [1, -1]) { D.box(0.16, H + 0.3 + 0.275, T + s * (W / 2 - 0.02), 0.44, 0.55, 0.04, CREAM); }
  // Seven arched windows over the shops, in one white arcade.
  for (let i = 0; i < 7; i++) { const z = 20.9 - i * 3.72; lancet(D, 0.16, 4.75, z, 2.35, 3.25, { trim: CREAM, band: 0.26, d: 0.14, glass: 0x2b343b, n: 10, bars: 2, sill: false }); D.box(0.26, 5.8, z - 1.86, 0.18, 2.1, 0.5, CREAM, CUT, 'k'); D.box(0.27, 6.95, z - 1.86, 0.26, 0.22, 0.72, CREAM, 0, 'k'); D.disc(0.18, 8, z - 1.86, 0.17, 10, 0x3d2a26); }
  D.box(0.26, 5.8, 22.6, 0.18, 2.1, 0.4, CREAM, CUT, 'k');
  // The theatre's own window: an arch over three lights, between white columns, and a niche on each side.
  D.box(0.24, 6.1, T, 0.18, 2.9, 6.2, CREAM, CUT, 'k'); lancet(D, 0.3, 6.95, T, 2.7, 1.42, { trim: CREAM, band: 0.42, d: 0.14, glass: 0x2b343b, bars: 0, n: 14, sill: false }); for (const a of [0.7, 1.57, 2.44]) D.beam([0.36, 6.98, T], [0.36, 6.98 + Math.sin(a) * 1.35, T + Math.cos(a) * 1.35], 0.05, 0x23292a);
  D.box(0.38, 6.85, T, 0.36, 0.3, 6.5, CREAM, 0, 'k'); for (const [z, w] of [[0, 2.3], [2.05, 1.1], [-2.05, 1.1]]) { D.box(0.345, 5.7, T + z, 0.03, 1.9, w, 0x2b343b, M.WINDOW, 'k'); D.box(0.37, 5.7, T + z, 0.03, 1.9, 0.06, 0x23292a, 0, 'ktb'); } for (const z of [2.85, 1.33, -1.33, -2.85]) D.cyl(0.46, T + z, 4.75, 6.7, 0.13, 0.12, 8, CREAM, CUT);
  for (const z of [T + 5.7, T - 5.9]) { D.box(0.24, 6.0, z, 0.2, 2.7, 1.5, CREAM, CUT, 'k'); lancet(D, 0.32, 5.1, z, 0.75, 2, { trim: CREAM, band: 0.14, glass: 0x2b343b }); D.box(0.36, 7.4, z, 0.36, 0.2, 1.75, CREAM, 0, 'k'); D.quad([0.36, 7.5, z + 0.8], [0.36, 7.5, z - 0.8], [0.36, 7.95, z], [0.36, 7.95, z], CREAM); }
  // Shops with red awnings.
  shops(p, 8.4, 29.2, 3.75, 'wwdwwbwwdww', { wall: '#a8513b', frame: '#1d1b1b', base: '#33302f', solid: 0xa8513b });
  for (const z of [20.4, 16.1, 11.8, 5.0, 0.7]) { const A = p.thin; A.quad([0.2, 3.85, z + 1.95], [1.35, 2.95, z + 1.95], [1.35, 2.95, z - 1.95], [0.2, 3.85, z - 1.95], 0xc0392b, M.FABRIC); A.quad([1.35, 2.72, z + 1.95], [1.35, 2.72, z - 1.95], [1.35, 2.95, z - 1.95], [1.35, 2.95, z + 1.95], 0xc0392b, M.FABRIC); for (const s of [1, -1]) A.quad([0.2, 3.85, z + s * 1.95], [0.2, 2.95, z + s * 1.95], [1.35, 2.95, z + s * 1.95], [1.35, 2.95, z + s * 1.95], 0xc0392b, M.FABRIC); }
  // The way in: black glass, poster cases, and a ticket booth that stands free.
  D.box(0.12, 1.8, T, 0.24, 4.2, 10.4, 0x17161a, G, 'kb'); p.board(10.2, 3.5, front('pddbddp', { wall: '#1b1a1e', frame: '#0c0c0d', base: '#2a2a2c', posters: ['#8c2f3c', '#1f4f78'] }), 0.255, 1.75, T, { px: 80 });
  p.box(1.5, 1.35, T, 1.15, 2.7, 1.5, 0x17161a, G, 'b'); D.box(1.5, 2.78, T, 1.4, 0.16, 1.75, 0xf1eee6); for (let i = 0; i < 7; i++) D.box(2.22, 2.78, T - 0.75 + i * 0.25, 0.06, 0.09, 0.09, 0xffe3ad, M.LAMP); p.board(1.3, 1.3, (c, w, h) => { lamplight(c, 0, 0, w, h, '#4b5154'); box(c, 0, 0, w, h * 0.16, '#17161a'); write(c, 'TICKETS', w / 2, h * 0.08, w * 0.8, h * 0.11, '#ffe9c4', { lit: true }); c.fillStyle = '#17161a'; c.beginPath(); c.arc(w / 2, h * 0.94, w * 0.17, Math.PI, 0); c.fill(); }, 2.09, 1.78, T, { px: 110 });
  D.box(0.2, 1.3, -21.8, 0.1, 2.7, 1.7, 0x1d1b1b, 0, 'k'); D.box(0.26, 1.3, -21.8, 0.06, 2.5, 0.05, 0x3a3836, 0, 'k');
  // The canopy.
  const w = 10, d = 3.7, y = 3.45, h = 1.55, zc = T; p.box(d / 2, y + h / 2, zc, d, h, w, 0x17161a);
  const curl = (a: number) => (t: number) => { const u = Math.abs(t - 0.5) * 2; return u < 0.62 ? a * (0.72 + 0.28 * Math.sin(Math.min(1, u / 0.34) * Math.PI)) - Math.max(0, u - 0.34) * a * 1.4 : a * Math.max(0.12, 0.33 - (u - 0.62) * 0.55); };
  p.frame(d + 0.04, 0, zc, 0); crest(p, w, y, h, curl(1.25));
  for (const s of [1, -1]) { p.frame(d / 2 + 0.05, 0, zc + s * (w / 2 + 0.04), -s * Q); crest(p, d + 0.1, y, h, (t) => 0.2 + 0.5 * Math.sin(t * Math.PI)); } p.frame();
  p.board(w - 0.6, 1.5, (c, a, b) => { box(c, 0, 0, a, b, '#17161a'); write(c, 'BIOGRAPH', a / 2, b * 0.58, a * 0.7, b * 0.72, '#ffe2d2', { lit: true, stretch: 1.12 }); }, d + 0.07, y + h / 2 + 0.24, zc, { px: 72 });
  for (const s of [1, -1]) p.board(d - 0.5, 1.22, (c, a, b) => { glow(c, 0, 0, a, b, '#f3efe2'); for (let i = 1; i < 4; i++) box(c, 0, (b * i) / 4, a, 2, '#c9c4b4'); ['NOW SHOWING', 'MANHATTAN', 'MELODRAMA', 'AIR COOLED'].forEach((t, i) => write(c, t, a / 2, (b * (i + 0.5)) / 4, a * 0.88, b * 0.17, '#17161a', { weight: 700 })); }, d / 2 + 0.05, y + h / 2 + 0.1, zc + s * (w / 2 + 0.07), { a: -s * Q, key: 'bio-side', px: 100 });
  D.quad([0.1, y - 0.015, zc - w / 2], [d, y - 0.015, zc - w / 2], [d, y - 0.015, zc + w / 2], [0.1, y - 0.015, zc + w / 2], 0xe6e0cf); bulbs(p, 0.2, d - 0.1, zc - w / 2 + 0.1, zc + w / 2 - 0.1, y - 0.04, 0.42);
  for (const s of [1, -1]) { D.beam([0.2, 8.6, zc + s * 2.9], [d * 0.8, y + h + 0.8, zc + s * 2.9], 0.05, 0x24282a); D.beam([0.5, 9.7, zc + s * 2.2], [1.5, 9.9, zc + s * 2.2], 0.07, 0x24282a); D.cyl(1.5, zc + s * 2.2, 9.4, 9.9, 0.2, 0.08, 8, 0x24282a); }
  p.board(0.85, 0.6, (c, a, b) => { box(c, 0, 0, a, b, '#4a3a22'); box(c, 4, 4, a - 8, b - 8, '#5e4a2c'); ['JULY 22, 1934', 'John Dillinger saw', 'the film to the end.', 'The alley is to the right.'].forEach((t, i) => write(c, t, a / 2, b * (0.2 + i * 0.21), a * 0.86, b * (i ? 0.13 : 0.16), '#ecd9a4', { font: SERIF, weight: 700 })); }, 0.18, 1.6, -20.5, { px: 230 });
  // Round the corner, along the alley.
  const q = k.wall(20.9, -697, 31.3, -707.7, p.y); skin(q, -7.4, 7.6, -0.4, H, 0x9a5443, B, 0.1); q.draw.box(0.1, H + 0.1, 0.1, 0.4, 0.2, 15, CREAM);
}

/** Lincoln Hall: a plain brick front from the days of the nickel cinema, with loft windows and a black canopy. */
export function lincolnHall(k: Kit) {
  const p = k.wall(29.3, -661.1, 18.9, -671.1), D = p.draw, brick = 0x7b5a48, L = 7.2, H = 7.5;
  skin(p, -L, L, -0.4, H, brick); for (const s of [1, -1]) D.box(0.22, H / 2, s * (L - 0.45), 0.3, H, 0.9, 0x6d4f40, B, 'kb'); D.box(0.25, H, 0, 0.6, 0.34, L * 2 + 0.2, 0x2b2c2e); corbels(D, 0.14, H - 0.6, -L + 1, L - 1, 0x6d4f40, B, { step: 0.6, h: 0.35, d: 0.12 });
  for (const z of [-4.5, 0, 4.5]) { D.box(0.17, 5.75, z, 0.08, 1.75, 3.5, 0x1d1e20, 0, 'k'); D.box(0.2, 5.75, z, 0.05, 1.6, 3.35, 0x35414a, z ? M.GLASS : M.WINDOW, 'k'); for (let i = 1; i < 5; i++) D.box(0.24, 5.75, z - 1.68 + i * 0.67, 0.04, 1.6, 0.05, 0x1d1e20, 0, 'ktb'); for (const y of [5.25, 5.8]) D.box(0.24, y, z, 0.04, 0.05, 3.35, 0x1d1e20, 0, 'klr'); D.box(0.22, 4.78, z, 0.26, 0.16, 3.8, 0xb9b1a0, CUT, 'k'); }
  shops(p, 0, 12.4, 3.9, 'wwpddddpw', { wall: '#2c2c2f', frame: '#111113', base: '#1b1b1d', solid: 0x2c2c2f, posters: ['#d6a63a', '#8c2f3c', '#3f7d7a'] });
  marquee(p, { z: -1.4, w: 7.4, d: 2, y: 3.15, h: 1.25, name: '', lines: ['TONIGHT  8 PM', 'ALL AGES. BRING EARPLUGS'], body: 0x121212, css: '#121212', gold: 0x8b8f91 });
  // The name stands on the canopy in letters of its own.
  D.box(1.9, 4.5, -1.4, 0.08, 0.1, 7, 0x24282a); p.board(7, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#121212'); write(c, 'LINCOLN HALL', w / 2, h / 2, w * 0.94, h * 0.8, '#fdfaf0', { lit: true }); }, 2.0, 4.95, -1.4, { px: 90 }); D.box(1.92, 4.95, -1.4, 0.12, 0.86, 7.1, 0x121212);
  for (const s of [1, -1]) D.beam([0.15, 6.4, -1.4 + s * 3], [1.8, 5.3, -1.4 + s * 3], 0.05, 0x24282a);
}

/** Kingston Mines: two houses painted orange, and orange awnings across both that shine at night. */
export function kingston(k: Kit) {
  const p = k.wall(83.1, -956.7, 82.8, -971.2), D = p.draw, or = 0xc96a35, T = p.thin, L = 7.25, H = 8.3;
  skin(p, -L, L, -0.4, H, or, B); D.box(0.2, 2.0, 0, 0.13, 4.4, 14.3, 0x5a3f2c, M.BOARDS, 'kb');
  for (const [z, s] of [[3.62, 1], [-3.62, -1]]) {
    D.box(0.25, H + 0.05, z, 0.62, 0.46, 7.1, 0x5a3f2c, 0); corbels(D, 0.14, H - 0.55, z - 3.4, z + 3.4, 0xb65c2c, B, { step: 0.55, h: 0.32, d: 0.14 });
    for (const e of [-1.9, 0, 1.9]) sash(D, 0.14, 5.55, z + e, 1.1, 1.8, 0xf0e2c0, e === 0); D.box(0.2, 6, s * 0.1, 0.16, 5, 0.18, 0x5a3f2c, 0, 'k');
  }
  p.board(13.6, 2.6, front('wdwpwdw', { wall: '#5a3f2c', frame: '#2a1c13', base: '#3b2a1d', posters: ['#1d3f6e', '#a63c2e'] }), 0.28, 1.35, 0, { px: 70 });
  // The awnings: cloth over a frame, with the light inside.
  const css = '#e5812f', D2 = 1.35; for (const z of [3.55, -3.55]) {
    T.quad([0.15, 4.55, z + 3.4], [D2, 3.55, z + 3.4], [D2, 3.55, z - 3.4], [0.15, 4.55, z - 3.4], 0xe5812f, M.FABRIC); for (const s of [1, -1]) T.quad([0.15, 4.55, z + s * 3.4], [0.15, 2.8, z + s * 3.4], [D2, 2.8, z + s * 3.4], [D2, 3.55, z + s * 3.4], 0xe5812f, M.FABRIC);
    p.board(6.8, 0.76, (c, w, h) => { glow(c, 0, 0, w, h, css); write(c, z > 0 ? 'KINGSTON' : 'MINES', w / 2, h * 0.52, w * 0.8, h * 0.76, '#1b1a2c'); }, D2 + 0.03, 3.17, z, { px: 100 });
    p.board(6.6, 1.35, (c, w, h) => { glow(c, 0, 0, w, h, css); write(c, z > 0 ? 'TWO BANDS' : 'TWO STAGES', w / 2, h * 0.5, w * 0.6, h * 0.42, '#1b1a2c', { weight: 700 }); }, 0.79, 4.08, z, { lean: Math.atan2(1.2, 1), px: 60 });
    D.box(0.7, 2.83, z, 0.9, 0.05, 6.2, 0xffd9a0, M.LAMP);
  }
  blade(p, 'BLUES', { z: -6.9, y: 4.9, h: 3.4, d: 0.95, body: 0x1b2347, css: '#1b2347', color: '#8fd0ff', edge: 0xe5812f, gap: 0.3 });
  p.board(1.5, 0.6, label('OPEN UNTIL 4', '#ffe9b8', '#1b2347', { lit: true }), 0.29, 2.95, 0, { px: 110 });
  // The stool of whoever checks the tickets.
  D.cyl(0.95, -0.35, 0.68, 0.76, 0.18, 0.18, 10, 0x8c2f2a); D.cyl(0.95, -0.35, 0, 0.68, 0.04, 0.04, 6, 0x3a3a3a); D.cyl(0.95, -0.35, 0, 0.05, 0.2, 0.2, 10, 0x3a3a3a); p.post(0.95, -0.35, 0.2, 0, 0.8);
}

const STEP: XZ[] = [[90.7, 804.7], [91.8, 843], [96.8, 842.9], [96.9, 846.3], [101.8, 846.2], [101.6, 837.7], [128.1, 837], [127.4, 803.6]];
/** Steppenwolf: grey brick on a stone foot with deep square openings, a concrete frame full of windows, and the name in red on a black truss. */
export function steppenwolf(k: Kit) {
  const p = k.wall(128.1, 837, 127.4, 803.6), D = p.draw, grey = 0x77737a, stone = 0xcdbf9f, con = 0xb9b2a2, dark = 0x1d1f22, L = 16.7, H = 17.6, F = 4.7, R = STEP.map(([x, z]): XZ => { const [a, , b] = p.local(x, 0, z); return [a, b]; });
  const back = R.map(([x, z]): XZ => [Math.min(x, -11), z]);
  // Lobby in front, stage house behind it.
  walls(D, back, H - 0.5, 27.4, 0xc6b999, B); flat(D, back, 27.4, 0x77766f); p.block(back, -0.5, 27.4);
  R.forEach((a, i) => { const b = R[(i + 1) % 8]; if (Math.max(a[0], b[0]) > -1 && Math.min(a[0], b[0]) > -1) return; D.quad([a[0], -0.6, a[1]], [b[0], -0.6, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], 0xc6b999, B); });
  D.box(-6, H - 0.2, 0, 11.9, 0.3, 33.2, 0x77766f, 0, 'b'); p.block([[-11.2, -L], [-1.8, -L], [-1.8, L], [-11.2, L]], -0.5, H); p.block([[-2, -L], [0, -L], [0, L], [-2, L]], F, H);
  D.box(-0.15, (F + H) / 2, 0, 0.3, H - F, L * 2, grey, B, 'b'); D.box(0.0, H + 0.15, 0, 0.5, 0.3, L * 2 + 0.1, 0x5c5960, 0);
  // Stone foot: openings a metre and a half deep.
  const bays: [number, number][] = [[1.4, 3.8], [5.2, 7.6], [9, 11.2], [12.6, 15.4], [16.2, 19], [19.8, 22.6], [23.4, 26.2]];
  p.wall(-0.15, L, -0.15, -L, 0, F, 0.5, stone, CUT, bays.map(([a, b]) => [a, b, 0, 3.55])); for (const y of [0.95, 1.9, 2.85, 3.75]) D.box(0.105, y, -13.1, 0.03, 0.05, 7, 0xa89c80, 0, 'k');
  D.box(0.12, F - 0.1, 0, 0.16, 0.24, L * 2 + 0.06, 0xdccfb0, 0, 'k');
  D.box(-1.8, 1.8, 0, 0.1, 3.7, L * 2 - 0.4, 0x33353a, 0, 'k'); D.quad([-1.8, 3.6, -L], [0, 3.6, -L], [0, 3.6, L], [-1.8, 3.6, L], 0x8f8877); p.floor(-1.8, -L + 0.2, 0.1, L - 0.2, 0.04, 0xa8a294, CUT, 0.4);
  bays.forEach(([a, b], i) => { const z = L - (a + b) / 2, w = b - a; if (i < 3) { D.box(-1.72, 1.5, z, 0.08, 2.6, w * 0.8, 0x24262a); return; } p.board(w + 0.6, 3.1, (c, W, h) => { lamplight(c, 0, 0, W, h, '#55606a'); for (let j = 0; j <= 3; j++) box(c, (W * j) / 3 - 3, 0, 6, h, '#17181b'); box(c, 0, h * 0.24, W, 5, '#17181b'); box(c, 0, h * 0.95, W, h * 0.05, '#17181b'); for (const e of [0.3, 0.63]) box(c, W * e, h * 0.5, W * 0.012, h * 0.18, '#d8d4c8'); }, -1.72, 1.6, z, { key: 'stepdoor', px: 60 }); D.box(-0.9, 3.55, z, 0.4, 0.06, 0.4, 0xfff1cf, M.LAMP); });
  // Windows in the brick, then the big frame.
  const pane = (y: number, z: number, h: number, w: number, nx: number, ny: number, on = false) => { D.box(0.04, y + h / 2, z, 0.12, h + 0.24, w + 0.24, con, CUT, 'k'); D.box(0.09, y + h / 2, z, 0.06, h, w, on ? 0x5c6f7c : 0x4a6276, on ? M.WINDOW : M.GLASS, 'k'); for (let i = 1; i < nx; i++) D.box(0.14, y + h / 2, z - w / 2 + (w * i) / nx, 0.05, h, 0.07, dark, 0, 'ktb'); for (let i = 1; i < ny; i++) D.box(0.14, y + (h * i) / ny, z, 0.05, 0.07, w, dark, 0, 'klr'); };
  for (const z of [14.9, 7.2]) for (const y of [6, 12]) pane(y, z, 2.4, 1, 1, 2, z > 10 && y > 6); for (const [y, h, n] of [[5.6, 5, 3], [11.8, 3.5, 2]]) pane(y, 11.1, h, 3, 2, n, y > 6);
  D.box(0.12, 11.1, -2.2, 0.3, 12.8, 14, con, CUT, 'kb'); for (let i = 0; i < 4; i++) { const z = 3 - i * 3.45; for (const [y, h, n] of [[5.5, 4.9, 3], [11.2, 3.2, 2]]) { D.box(0.29, y + h / 2, z, 0.06, h, 3, i % 2 === (y > 6 ? 1 : 0) ? 0x5c6f7c : 0x4a6276, i % 2 === (y > 6 ? 1 : 0) ? M.WINDOW : M.GLASS, 'k'); D.box(0.33, y + h / 2, z, 0.05, h, 0.07, dark, 0, 'ktb'); for (let j = 1; j < n; j++) D.box(0.33, y + (h * j) / n, z, 0.05, 0.07, 3, dark, 0, 'klr'); } } D.box(0.3, 16.1, -2.2, 0.08, 2.3, 13.6, 0x6a6a70, M.LOUVER, 'k');
  // Canopy, two small poster signs, and the great sign.
  p.box(1.35, 4.35, -2.2, 2.7, 0.24, 13.6, dark); D.quad([0.1, 4.95, 4.6], [2.7, 4.47, 4.6], [2.7, 4.47, -9], [0.1, 4.95, -9], dark); for (let i = 0; i < 6; i++) D.box(1.6, 4.2, 3.6 - i * 2.3, 0.3, 0.05, 0.3, 0xfff1cf, M.LAMP);
  for (const [z, t] of [[4.9, 'TONIGHT'], [-8.2, 'ON STAGE']] as [number, string][]) { D.box(1.5, 6.3, z, 1.5, 2.3, 0.16, dark); D.beam([0.1, 7.1, z], [0.8, 7.1, z], 0.08, dark); for (const s of [1, -1]) p.board(1.4, 2.2, (c, w, h) => { box(c, 0, 0, w, h, '#1d1f22'); glow(c, w * 0.06, h * 0.05, w * 0.88, h * 0.16, '#f4f1e8'); write(c, t, w / 2, h * 0.13, w * 0.76, h * 0.1, '#1d1f22'); box(c, w * 0.06, h * 0.25, w * 0.88, h * 0.7, z > 0 ? '#8c2f3c' : '#2c4a5e'); c.fillStyle = '#e9dcc0'; c.beginPath(); c.arc(w * 0.42, h * 0.5, w * 0.13, 0, 7); c.fill(); c.beginPath(); c.ellipse(w * 0.42, h * 0.8, w * 0.24, h * 0.15, 0, Math.PI, 0); c.fill(); }, 1.5, 6.3, z + s * 0.1, { a: -s * Q, key: `sw:${t}` }); }
  const z = -9.9, y0 = 5.2, y1 = 19, X0 = 0.7, X1 = 2.1; for (const x of [X0, X1]) for (const e of [0.16, -0.16]) D.beam([x, y0, z + e], [x, y1, z + e], 0.08, dark); const n = 11, st = (y1 - y0) / n;
  for (let i = 0; i <= n; i++) { for (const e of [0.16, -0.16]) D.beam([X0, y0 + st * i, z + e], [X1, y0 + st * i, z + e], 0.06, dark); if (i < n) D.beam([i % 2 ? X0 : X1, y0 + st * i, z], [i % 2 ? X1 : X0, y0 + st * (i + 1), z], 0.05, dark); } for (const y of [6, 9.5, 13, 16.5]) D.beam([0.1, y, z], [X0, y, z], 0.1, dark);
  // Letters in open cases, one a panel.
  for (const s of [1, -1]) [...'STEPPENWOLF'].forEach((t, i) => p.board(1.16, 1.08, (c, w, h) => { box(c, 0, 0, w, h, '#1d1f22'); write(c, t, w / 2, h / 2, w * 0.86, h * 0.86, '#ff4a3a', { lit: true, font: SERIF, weight: 900 }); }, (X0 + X1) / 2, y1 - st * (i + 0.5), z + s * 0.23, { a: -s * Q, key: `sw${t}`, px: 80 })); D.box((X0 + X1) / 2, (y0 + y1) / 2, z, 1.1, y1 - y0 - 0.2, 0.34, dark);
  p.block([[X0, z - 0.2], [X1, z - 0.2], [X1, z + 0.2], [X0, z + 0.2]], y0, y1);
}

/** The Aldine of 1896, home of the Old Town School: red brick, round arches, and a turret over the door. */
export function oldTownSchool(k: Kit) {
  const p = k.wall(-111.1, 216.7, -126, 217.1), D = p.draw, brick = 0x8f4b3b, st = 0xc3a98a, H = 10, cz = -0.05, R = 2.35, green = 0x2a4d42;
  skin(p, -7.45, 7.45, -0.4, H, brick); D.box(0.12, 0.35, 0, 0.24, 1.1, 14.9, st, M.ROCK, 'kb'); D.box(0.2, 4.55, 0, 0.36, 0.34, 14.95, st, CUT, 'k'); D.box(0.3, H + 0.1, 0, 0.7, 0.45, 15.1, 0x6f3a2e, 0); corbels(D, 0.14, H - 0.75, -7.3, 7.3, brick, B, { step: 0.62, h: 0.45, course: st });
  for (const s of [1, -1]) { quoins(D, 0.14, 0.9, s * 7.45, 3.5, -s as 1 | -1, st); D.box(0.2, 5, s * 7.05, 0.24, 10, 0.7, brick, B, 'kb'); }
  // Upstairs: two round-headed windows on each side of the turret.
  for (const z of [5.75, 3.45, -3.55, -5.85]) { lancet(D, 0.14, 5.4, z, 1.25, 2.8, { trim: st, band: 0.26, glass: 0x2b343b, code: Math.abs(z) > 5 ? M.WINDOW : M.GLASS, bars: 1, n: 10 }); }
  // The round bay, up to a pointed roof.
  const x0 = -0.75; D.cyl(x0, cz, 4.4, H + 1.4, R, R, 20, brick, B, false); D.cyl(x0, cz, 4.2, 4.7, R + 0.18, R + 0.22, 20, st, CUT); D.cyl(x0, cz, 4.05, 4.22, R - 0.5, R + 0.18, 20, st); D.cyl(x0, cz, 8.45, 8.7, R + 0.1, R + 0.1, 20, st); D.cyl(x0, cz, H + 1.3, H + 1.65, R + 0.28, R + 0.36, 20, st); stage(D, x0, cz, H + 1.62, H + 5.2, R + 0.4, 0.05, 12, 0x5f8576, M.SHINGLE); D.ball(x0, H + 5.3, cz, 0.16, 0.26, 0.16, 8, 0xc9a24a, G);
  for (const a of [-0.78, 0, 0.78]) { p.frame(x0 + Math.cos(a) * R, 0, cz - Math.sin(a) * R, a); sash(D, 0, 5.3, 0, 0.95, 2.5, st, a === 0); D.box(0.04, 9.95, 0, 0.1, 0.9, 0.95, 0x2b343b, M.GLASS, 'k'); p.frame(); } p.block(Array.from({ length: 10 }, (_, i): XZ => [x0 + Math.cos(i * 0.628) * R, cz + Math.sin(i * 0.628) * R]), 4.1, H + 2);
  // Street level: shop windows, and an arched door in the middle.
  for (const z of [4.85, -4.9]) { D.box(0.18, 2.35, z, 0.1, 3.5, 4.3, 0x2b1a14, 0, 'k'); p.board(4.1, 3.3, (c, W, h) => { lamplight(c, 0, 0, W, h, '#3a4146'); box(c, 0, h * 0.24, W, h * 0.03, '#2b1a14'); box(c, W * 0.49, 0, W * 0.02, h, '#2b1a14'); box(c, 0, h * 0.86, W, h * 0.14, '#5a2f24'); if (z < 0) for (const [u, s, col] of [[0.18, 1, '#c98a45'], [0.34, 0.8, '#7a3a22'], [0.68, 0.72, '#d8b06a'], [0.84, 1, '#5b2c1a']] as [number, number, string][]) { c.fillStyle = col; const Y = h * 0.72, r = h * 0.075 * s; c.beginPath(); c.arc(W * u, Y, r * 1.25, 0, 7); c.arc(W * u, Y - r * 1.7, r * 0.95, 0, 7); c.fill(); c.fillStyle = '#24170f'; c.beginPath(); c.arc(W * u, Y - r * 0.8, r * 0.42, 0, 7); c.fill(); c.fillRect(W * u - r * 0.14, Y - r * 5.6, r * 0.28, r * 4); c.fillRect(W * u - r * 0.28, Y - r * 6.2, r * 0.56, r * 0.9); } else ['GUITAR', 'BANJO', 'FIDDLE', 'NO', 'EXPERIENCE', 'NEEDED'].forEach((t, i) => write(c, t, W * (i < 3 ? 0.25 : 0.75), h * (0.4 + (i % 3) * 0.15), W * 0.38, h * 0.09, '#f7ecca', { font: SERIF, weight: 700 })); }, 0.24, 2.35, z, { px: 90 }); D.box(0.32, 4.12, z, 0.5, 0.14, 4.6, st); }
  D.box(0.95, 2.0, cz, 0.55, 4.6, 4.5, st, M.ROCK, 'kb'); D.box(0.6, 4.35, cz, 1.4, 0.2, 4.7, st, CUT); ring(D, 1.225, 0.1, cz, 1.05, 0.34, 2.2, 0.12, 0xd8c3a3, CUT); fill(D, 1.24, 0.1, cz, 1.05, 2.2, 0x2b343b, M.WINDOW); for (const s of [1, -1]) { D.box(1.27, 1.15, cz + s * 0.5, 0.06, 2.1, 0.94, green, 0, 'k'); D.box(1.31, 1.5, cz + s * 0.5, 0.03, 1.1, 0.6, 0x39464c, M.GLASS, 'k'); D.box(1.32, 1.1, cz + s * 0.09, 0.05, 0.3, 0.05, 0xc9a24a, G); } D.box(1.28, 2.25, cz, 0.08, 0.12, 2.1, green); p.block([[0, cz - 2.25], [1.23, cz - 2.25], [1.23, cz + 2.25], [0, cz + 2.25]], -0.4, 4.4);
  p.board(3.4, 0.5, label('THE ALDINE  1896', '#4a3324', '#c3a98a', { font: SERIF, weight: 700 }), 1.24, 3.95, cz, { px: 120 });
  for (const s of [1, -1]) lantern(D, 1.24, 2.6, cz + s * 1.65, 0.9);
  for (const [t, z] of [['OLD TOWN SCHOOL', 4.85], ['OF FOLK MUSIC', -4.9]] as [string, number][]) { D.box(0.24, 4.58, z, 0.3, 0.66, 4.6, green); p.board(4.5, 0.56, label(t, '#fbf0cf', '#2a4d42', { lit: true }), 0.405, 4.58, z, { px: 110 }); }
  // A banjo hangs out over the pavement as the shop sign.
  const bz = -7, bx = 1.05; D.beam([0.1, 8.6, bz], [1.5, 8.6, bz], 0.07, 0x24282a); D.tube([[bx, 6.1, bz - 0.1], [bx, 6.1, bz + 0.1]], [0.52, 0.52], 20, 0x6a4326, G); D.tube([[bx, 6.1, bz - 0.13], [bx, 6.1, bz + 0.13]], [0.44, 0.44], 20, 0xefe9da); D.box(bx, 7.4, bz, 0.13, 1.7, 0.16, 0x3b271a); D.box(bx, 8.3, bz, 0.22, 0.36, 0.12, 0x6a4326); D.box(bx, 5.95, bz, 0.3, 0.05, 0.3, 0x3b271a); for (let i = 0; i < 3; i++) for (const s of [1, -1]) D.box(bx - 0.035 + i * 0.035, 7.1, bz + s * 0.15, 0.008, 2.3, 0.008, 0xf4efe2, G); D.beam([bx, 8.45, bz], [bx, 8.6, bz], 0.04, 0x24282a);
}

/** Pequod's: a plain brick house with a bar downstairs, a blue awning, and more people waiting than the front lets on. */
export function pequods(k: Kit) {
  const p = k.wall(-1206.2, -204.9, -1200.9, -200), D = p.draw, brick = 0x8a5140, L = 3.6, H = 8.6, st = 0xd2c6ae, T = p.thin, blue = 0x24468a;
  skin(p, -L, L, -0.4, H, brick); D.box(0.25, H + 0.05, 0, 0.6, 0.42, 7.4, st, CUT); corbels(D, 0.14, H - 0.5, -L, L, 0x7b4637, B, { step: 0.5, h: 0.3, d: 0.14 }); D.box(0.2, 4.3, 0, 0.3, 0.26, 7.24, st, CUT, 'k');
  for (const z of [2.2, 0, -2.2]) sash(D, 0.14, 5.3, z, 1.15, 1.95, st, z === 0);
  p.board(6.9, 3.2, front('wdw', { wall: '#6d4034', frame: '#17181b', base: '#3a2c27' }), 0.15, 1.6, 0, { px: 90 });
  T.quad([0.15, 4.05, 3.4], [1.45, 3.15, 3.4], [1.45, 3.15, -3.4], [0.15, 4.05, -3.4], blue, M.FABRIC); for (const s of [1, -1]) T.quad([0.15, 4.05, s * 3.4], [0.15, 2.62, s * 3.4], [1.45, 2.62, s * 3.4], [1.45, 3.15, s * 3.4], blue, M.FABRIC);
  p.board(6.8, 0.54, label('PEQUOD’S PIZZA', '#ffffff', '#24468a', { lit: true }), 1.48, 2.885, 0, { px: 120 });
  // A small whale over the door, white, with nobody after it.
  p.board(2.3, 1.15, (c, W, h) => { c.clearRect(0, 0, W, h); c.fillStyle = '#f4f1e8'; c.beginPath(); c.moveTo(W * 0.04, h * 0.6); c.bezierCurveTo(W * 0.04, h * 0.14, W * 0.5, h * 0.14, W * 0.74, h * 0.5); c.quadraticCurveTo(W * 0.84, h * 0.42, W * 0.82, h * 0.16); c.quadraticCurveTo(W * 0.9, h * 0.16, W * 0.91, h * 0.3); c.quadraticCurveTo(W * 0.95, h * 0.2, W * 0.99, h * 0.24); c.quadraticCurveTo(W * 0.96, h * 0.66, W * 0.76, h * 0.8); c.quadraticCurveTo(W * 0.4, h * 0.98, W * 0.12, h * 0.84); c.quadraticCurveTo(W * 0.04, h * 0.76, W * 0.04, h * 0.6); c.fill(); c.fillStyle = '#24468a'; c.beginPath(); c.arc(W * 0.19, h * 0.54, h * 0.035, 0, 7); c.fill(); c.strokeStyle = '#24468a'; c.lineWidth = h * 0.025; c.beginPath(); c.moveTo(W * 0.05, h * 0.68); c.quadraticCurveTo(W * 0.15, h * 0.72, W * 0.25, h * 0.66); c.stroke(); }, 0.2, 4.78, 0, { cut: true, px: 110 }); D.box(0.16, 4.78, 0, 0.05, 1.0, 2.5, brick, B, 'k');
  blade(p, 'PIZZA', { z: 3.1, y: 5.1, h: 2.9, d: 0.8, body: blue, css: '#24468a', color: '#fff6e2', edge: 0xd2c6ae });
  // The bench where one waits for a table.
  p.box(0.6, 0.44, -2.5, 0.42, 0.08, 1.5, 0x6b4a30, M.BOARDS); for (const s of [1, -1]) D.box(0.6, 0.2, -2.5 + s * 0.6, 0.36, 0.42, 0.08, 0x24282a); p.board(0.62, 0.42, (c, W, h) => { box(c, 0, 0, W, h, '#1f2b26'); ['WAIT FOR A TABLE', 'about one pizza long'].forEach((t, i) => write(c, t, W / 2, h * (0.36 + i * 0.3), W * 0.86, h * 0.17, '#f2efe4', { weight: 700 })); }, 0.17, 1.55, -1.2, { px: 220 });
  // The bar's other door, on the street behind.
  const q = k.wall(-1175.7, -226.5, -1180.7, -231.4); skin(q, -3.5, 3.5, -0.4, H, brick); q.draw.box(0.2, H, 0, 0.5, 0.3, 7.2, st, CUT); for (const z of [1.7, -1.7]) sash(q.draw, 0.14, 5.3, z, 1.15, 1.95, st); q.board(6, 3, front('wd', { wall: '#6d4034', frame: '#17181b', base: '#3a2c27' }), 0.15, 1.5, 0, { px: 70 });
  fascia(q, 'PEQUOD’S', 0, 3.7, 4.6, 0.8, '#ffffff', '#24468a', { lit: true, out: 0.3 });
}
