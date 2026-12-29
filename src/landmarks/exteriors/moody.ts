import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { portal } from './churches';
import { box, lamplight, SERIF, write, type Draw, type Kit, type Place } from './kit';
import { flat, pitched, roofed, stage, walls, type XZ } from './roofs';
import { light, sash } from './windows';

/** Moody Church, 1925: a round hall of brown brick. Buttresses with gables take turns with groups of four windows under one arch, a low
 *  passage with golden diamonds runs round its foot, and a gabled gate joins it to the wing on Clark Street. */

const B = M.BRICK, Q = Math.PI / 2, BR = 0x9c6654, TRIM = 0xac7864, PALE = 0xb98c74, DEEP = 0x5f3d34, TILE = 0xa8644e, GOLD = 0xc7a146, MAROON = 0x5a2c30;
/** The hall and its passage: radius, and height of the terrace in front of the doors. */
const R = 19.6, W = 21.3, SILL = 0.97, SEG = Math.PI / 12;
type P3 = [number, number, number];

// ------------------------------------------------------------- artwork ----
const arch = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); };
/** Leaded glass, four panes wide: blue and grey by day, coloured when the lights are on inside. */
const stained: Draw = (c, w, h) => { c.save(); arch(c, 0, 0, w, h); c.clip(); const C = ['#3a5063', '#46584f', '#5b5140', '#36485c', '#4c4a58', '#3f5a60', '#644a3c'], n = 4, m = 9; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.globalAlpha = 0.68; c.fillStyle = i === 0 || i === n - 1 ? C[(i + j) % 2 ? 0 : 3] : C[(i * 3 + j * 5) % 7]; c.fillRect((w * i) / n, (h * j) / m, w / n, h / m); } c.globalAlpha = 1; c.strokeStyle = '#1f2326'; c.lineWidth = w * 0.014; c.beginPath(); for (let i = 1; i < n * 2; i++) { c.moveTo((w * i) / n / 2, 0); c.lineTo((w * i) / n / 2, h); } for (let j = 1; j < m * 2; j++) { c.moveTo(0, (h * j) / m / 2); c.lineTo(w, (h * j) / m / 2); } c.stroke(); box(c, 0, h * 0.62, w, h * 0.03, '#5a2f33'); box(c, 0, h * 0.3, w, h * 0.022, '#5a2f33'); c.lineWidth = w * 0.09; c.strokeStyle = '#5a2f33'; arch(c, 0, 0, w, h); c.stroke(); c.restore(); };
/** Field of small bricks set on edge, with a golden diamond in it. */
const diaper = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: number) => { box(c, x, y, w, h, '#8a5b4b'); for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) if ((i + j) % 2) box(c, x + i * s, y + j * s, s * 0.8, s * 0.8, '#6f4539'); };
const diamond = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); box(c, -r, -r, r * 2, r * 2, '#8d6a24'); box(c, -r * 0.88, -r * 0.88, r * 1.76, r * 1.76, '#d0aa4c'); c.strokeStyle = '#8d6a24'; c.lineWidth = r * 0.12; for (const q of [0.62, 0.34]) c.strokeRect(-r * q, -r * q, r * q * 2, r * q * 2); c.restore(); };
/** Head of a bay on the ground floor: the arch over a pair of openings. `w` is its span; the lower edge lies where the arch springs. */
const tympanum: Draw = (c, w, h) => { c.beginPath(); c.moveTo(0, h); c.arc(w / 2, h, w / 2, Math.PI, 0); c.closePath(); c.clip(); diaper(c, 0, 0, w, h, w * 0.028); diamond(c, w / 2, h * 0.5, w * 0.115); };
/** Double doors of dark wood under a fan of clear glass. */
const leaves: Draw = (c, w, h) => { c.save(); arch(c, 0, 0, w, h); c.clip(); box(c, 0, 0, w, h, '#43291f'); const f = h * 0.34; lamplight(c, w * 0.05, 0, w * 0.9, f, '#5d6b70'); c.strokeStyle = '#4c2b2a'; c.lineWidth = w * 0.035; c.beginPath(); for (const u of [0.23, 0.41, 0.59, 0.77]) { c.moveTo(w * u, 0); c.lineTo(w * u, f); } for (const v of [0.35, 0.68]) { c.moveTo(0, f * v); c.lineTo(w, f * v); } c.stroke(); box(c, 0, f, w, h * 0.035, '#5a2f33'); for (const s of [0, 1]) { for (let i = 1; i < 5; i++) box(c, w * (0.5 * s + 0.1 * i), h * 0.58, w * 0.006, h * 0.4, '#2c1a13'); box(c, w * (0.5 * s + 0.08), h * 0.41, w * 0.34, h * 0.14, '#221612'); for (let i = 0; i < 5; i++) box(c, w * (0.5 * s + 0.11 + i * 0.062), h * 0.41, w * 0.02, h * 0.14, '#5d3a2a'); } box(c, w * 0.492, h * 0.38, w * 0.016, h * 0.62, '#241510'); for (const u of [0.44, 0.54]) box(c, w * u, h * 0.62, w * 0.02, h * 0.1, '#a9a79c'); c.lineWidth = w * 0.09; c.strokeStyle = '#5a2f33'; arch(c, 0, 0, w, h); c.stroke(); c.restore(); };
/** The gate: three doors under small arches, round lights and golden leaves between them, a green medal in a field of brick. */
const gate: Draw = (c, w, h) => {
  const r = w / 2; c.beginPath(); c.moveTo(0, h); c.lineTo(0, r); c.arc(r, r, r, Math.PI, 0); c.lineTo(w, h); c.closePath(); c.clip(); diaper(c, 0, 0, w, h, w * 0.016);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) box(c, w * (0.12 + i * 0.095 + (j % 2) * 0.047), h * (0.08 + j * 0.05), w * 0.014, w * 0.014, '#c7a146');
  const ring = (x: number, y: number, q: number, t: number, a: string) => { c.beginPath(); c.arc(x, y, q, 0, 7); c.lineWidth = t; c.strokeStyle = a; c.stroke(); };
  c.beginPath(); c.arc(r, h * 0.185, w * 0.085, 0, 7); c.fillStyle = '#8fa88f'; c.fill(); ring(r, h * 0.185, w * 0.093, w * 0.016, '#a98a4a'); ring(r, h * 0.185, w * 0.112, w * 0.02, '#6f4539'); for (let i = 0; i < 4; i++) box(c, r - w * (0.05 - (i % 2) * 0.012), h * (0.145 + i * 0.022), w * (0.1 - (i % 2) * 0.024), h * 0.007, '#5f7a66');
  const doors = (x: number, d: number, top: number) => { arch(c, x - d / 2 - w * 0.018, top - w * 0.018, d + w * 0.036, h); c.fillStyle = '#9c6654'; c.fill(); c.save(); c.translate(x - d / 2, top); leaves(c, d, h - top); c.restore(); };
  for (const [x, q] of [[0.155, 0.34], [0.845, 0.34], [0.5, 0.29]] as const) { const s = x === 0.5 ? 0.19 : 0.125; c.beginPath(); c.arc(w * x, h * (q + 0.1), w * s, Math.PI, 0); c.closePath(); c.fillStyle = '#b8954a'; c.fill(); ring(w * x, h * (q + 0.1), w * s, w * 0.022, '#8a5647'); }
  doors(w * 0.5, w * 0.27, h * 0.47); doors(w * 0.165, w * 0.17, h * 0.53); doors(w * 0.835, w * 0.17, h * 0.53);
  for (const [x, y, q] of [[0.5, 0.375, 0.04], [0.165, 0.47, 0.028], [0.835, 0.47, 0.028]]) { c.save(); c.beginPath(); c.arc(w * x, h * y, w * q, 0, 7); c.clip(); lamplight(c, w * (x - q), h * y - w * q, w * q * 2, w * q * 2, '#5d6b70'); c.restore(); ring(w * x, h * y, w * q, w * 0.014, '#6f4539'); }
  for (const x of [0.335, 0.665, 0.055, 0.945]) box(c, w * (x - 0.018), h * 0.66, w * 0.036, h * 0.035, '#cda64a');
};

// --------------------------------------------------------------- brick ----
/** Row of small round arches that carries a cornice. In a frame with +x out of the wall. */
function corbels(D: Shape, y: number, l: number, n: number, x: number, gold = false) {
  const u = l / n; for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5), r = u * 0.36; D.box(x / 2, y - 0.28, z - u / 2, x, 1.0, u * 0.28, BR, B, 'k'); for (let j = 0; j < 4; j++) { const q = (t: number): [number, number] => [y + Math.sin(t) * r, z + Math.cos(t) * r], [ya, za] = q((Math.PI * j) / 4), [yb, zb] = q((Math.PI * (j + 1)) / 4); D.quad([x, yb, zb], [x, ya, za], [x, y + 0.56, za], [x, y + 0.56, zb], BR, B); D.quad([0, yb, zb], [0, ya, za], [x, ya, za], [x, yb, zb], DEEP); } if (gold) D.disc(0.04, y - 0.02, z, r * 0.86, 6, GOLD); }
  D.quad([x, y + 0.56, l / 2], [x, y + 0.56, -l / 2], [0, y + 0.56, -l / 2], [0, y + 0.56, l / 2], BR);
}
/** Bricks round an arch, `long` deep, from x0 out to x1. */
function hood(D: Shape, y: number, z: number, r: number, long: number, x0: number, x1: number, c: number, a0 = 0, a1 = Math.PI, n = 8) { for (let i = 0; i < n; i++) { const q = (t: number, e: number, x: number) => [x, y + Math.sin(t) * e, z + Math.cos(t) * e], a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n; D.quad(q(b, r, x1), q(b, r + long, x1), q(a, r + long, x1), q(a, r, x1), c); D.quad(q(b, r + long, x1), q(b, r + long, x0), q(a, r + long, x0), q(a, r + long, x1), c, 0); D.quad(q(a, r, x1), q(a, r, x0), q(b, r, x0), q(b, r, x1), DEEP, 0); } }
/** Blind niche: round above, running out to a point below. */
function niche(D: Shape, x: number, y0: number, y1: number, z: number, w: number) { const r = w / 2, h = y1 - r, P = (t: number) => [x, h + Math.sin(t) * r, z + Math.cos(t) * r]; D.quad([x, y0, z], [x, y0, z], [x, h, z - r], [x, h, z + r], DEEP, B); for (let i = 0; i < 4; i += 2) D.quad([x, h, z], P((Math.PI * i) / 4), P((Math.PI * (i + 1)) / 4), P((Math.PI * (i + 2)) / 4), DEEP, B); }

/** Bay of the drum with two of the four windows of a group. `s` says on which side the other two are. */
function windowBay(p: Place, x: number, z: number, a: number, l: number, s: number) {
  const D = p.draw; p.frame(x, 0, z, a); const c = Math.cos(a), e = Math.sin(a), y = 8.45, w = 1.72, h = 3.75;
  for (const m of [s * (l / 2 - 1.13), s * (l / 2 - 3.82)]) { p.board(w, h, stained, x + c * 0.03 + e * m, y + h / 2, z - e * 0.03 + c * m, { a, px: 46, key: 'stained' }); hood(D, y + h - w / 2, m, w / 2, 0.26, 0, 0.13, TRIM); for (const t of [1, -1]) D.box(0.06, y + (h - w / 2) / 2, m + t * (w / 2 + 0.13), 0.12, h - w / 2, 0.26, TRIM, 0, 'kb'); D.box(0.12, y - 0.08, m, 0.26, 0.16, w + 0.6, PALE, 0, 'k'); }
  for (const m of [s * (l / 2 - 2.5), -s * (l / 2 - 0.14)]) D.box(0.09, 12.6, m, 0.18, 8.6, 0.3, TRIM, B, 'kbt'); D.box(0.1, 14.1, -s * 1.2, 0.2, 0.14, l - 2.7, PALE, 0, 'k'); corbels(D, 17.35, l, 6, 0.26); corbels(D, 16.2, l, 6, 0.12); p.frame();
}
/** What spans both halves of a group: the wide arch, bricks on edge under it, and the round window. */
function groupHead(p: Place, x: number, z: number, a: number, out: number) {
  const D = p.draw, y = 11.35; p.frame(x, 0, z, a); hood(D, y, 0, 2.28, 0.36, -0.42, out, TRIM, 0, Math.PI, 10); D.tube([[-0.3, y + 1.22, 0], [out - 0.02, y + 1.22, 0]], [0.62, 0.62], 16, TRIM); D.disc(out, y + 1.22, 0, 0.48, 16, 0x2c3b4a, M.TAIL); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; D.disc(out + 0.02, y + 1.22 + Math.sin(t) * 0.3, Math.cos(t) * 0.3, 0.11, 8, i % 2 ? 0x5b4a33 : 0x3a5063, M.TAIL); } D.disc(out + 0.02, y + 1.22, 0, 0.13, 8, 0x644a3c, M.TAIL);
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) D.box(out - 0.08, y + 0.72 + i * 0.17, s * (0.86 + i * 0.05 - (i > 3 ? (i - 3) * 0.16 : 0)), 0.1, 0.09, 0.5, DEEP, 0, 'k'); p.frame();
}
/** Bay with a buttress: niches under a gable of tile, and three more up to the cornice. */
function buttress(p: Place, x: number, z: number, a: number, l: number) {
  const D = p.draw; p.frame(x, 0, z, a); D.box(0.42, 10.1, 0, 0.84, 6.6, 2.6, BR, B, 'k'); pitched(D, [-0.05, 0], [0.92, 0], 1.36, 13.35, 14.2, TILE, M.TILE, { wall: BR, wallCode: B, over: 0.18 }); for (const m of [-0.74, 0, 0.74]) { niche(D, 0.85, 11.2, 13.0 + (m ? 0 : 0.3), m, 0.44); niche(D, 0.03, 15.0, 17.6, m, 0.42); }
  for (const s of [1, -1]) { D.box(0.09, 14, s * (l / 2 - 0.14), 0.18, 7.4, 0.3, TRIM, B, 'kbt'); D.box(0.09, 16, s * 1.3, 0.18, 3.6, 0.26, TRIM, B, 'kbt'); } corbels(D, 17.35, l, 6, 0.26); p.frame();
}
/** Bay of the passage at the foot: two windows or doors under an arch with a golden diamond. */
function lowBay(p: Place, x: number, z: number, a: number, l: number, door: boolean) {
  const D = p.draw; p.frame(x, 0, z, a); const c = Math.cos(a), e = Math.sin(a), at = (o: number, m: number): [number, number] => [x + c * o + e * m, z - e * o + c * m], y = door ? SILL : 1.75, w = door ? 1.5 : 1.35, top = 4.05, sp = 3.35, r = 1.92;
  for (const s of [1, -1]) { const m = s * 0.94, [X, Z] = at(0.04, m); p.board(w, top - y, door ? leaves : stained, X, (y + top) / 2, Z, { a, px: door ? 64 : 46, key: door ? 'leaves' : 'stained' }); hood(D, top - w / 2, m, w / 2, 0.2, 0, 0.14, TRIM, 0, Math.PI, 6); if (!door) D.box(0.12, y - 0.08, m, 0.26, 0.16, w + 0.5, PALE, 0, 'k'); }
  const [X, Z] = at(0.02, 0); p.board(r * 2, r, tympanum, X, sp + r / 2, Z, { a, px: 56, key: 'tympanum' }); hood(D, sp, 0, r, 0.28, 0, 0.2, TRIM, 0, Math.PI, 10); hood(D, sp, 0, r + 0.28, 0.2, 0, 0.1, PALE, 0, Math.PI, 10);
  for (const [m, d] of [[0, 0.3], [r + 0.1, 0.26], [-r - 0.1, 0.26]]) { D.box(0.1, (y + sp) / 2, m, 0.2, sp - y, d, TRIM, B, 'kb'); D.box(0.13, sp + 0.04, m, 0.28, 0.3, d + 0.12, GOLD, 0, 'k'); }
  for (const s of [1, -1]) D.box(0.12, 2.8, s * (l / 2 - 0.12), 0.24, 5.4, 0.36, BR, B, 'kbt'); corbels(D, 5.42, l, 7, 0.16, true); p.frame();
}
/** Pier with a gable between two bays of the passage: three niches, a lantern of green copper. */
function porch(p: Place, a: number, lamp: boolean) {
  const D = p.draw, x = Math.cos(a) * W, z = -Math.sin(a) * W; p.frame(x, 0, z, a); D.box(0.3, 3.7, 0, 1.5, 9.4, 1.7, BR, B, 'kt'); pitched(D, [-0.5, 0], [1.1, 0], 0.88, 8.35, 9.05, TILE, M.TILE, { wall: BR, wallCode: B, over: 0.16 }); for (const m of [-0.46, 0, 0.46]) niche(D, 1.06, 6.5, 7.9 + (m ? 0 : 0.2), m, 0.3); p.bump(-0.4, 1.05, -0.85, 0.85, -1, 8.4);
  if (lamp) { const y = 4.7; D.box(1.22, y + 0.72, 0, 0.36, 0.06, 0.06, 0x5b8272); D.cyl(1.38, 0, y - 0.55, y + 0.4, 0.17, 0.2, 6, 0xf3d9a0, M.LAMP, false); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; D.beam([1.38 + Math.cos(t) * 0.2, y - 0.6, Math.sin(t) * 0.2], [1.38 + Math.cos(t) * 0.23, y + 0.45, Math.sin(t) * 0.23], 0.045, 0x5b8272); } D.cyl(1.38, 0, y + 0.42, y + 0.75, 0.29, 0.05, 6, 0x5b8272); D.cyl(1.38, 0, y - 0.82, y - 0.56, 0.05, 0.24, 6, 0x5b8272); D.box(1.07, 2.75, 0, 0.05, 1.3, 0.8, 0x34423f, M.GLOSS, 'k'); } p.frame();
}

export function moody(k: Kit) {
  const p = k.at(1457, 919.2, 0.022, 6.5), D = p.draw, ring = (r: number): XZ[] => Array.from({ length: 24 }, (_, i) => [Math.cos(i * SEG) * r, Math.sin(i * SEG) * r]), rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], dark = (x0: number, x1: number, half: number, h: number) => D.box((x0 + x1) / 2, h / 2, 0, x1 - x0, h, half * 2, 0x4a4640);
  // The hall and its round end under a low cone of tile.
  p.box(-15, 9.2, 0, 30, 19.8, R * 2, BR, B, 'tbf'); stage(D, 0, 0, -0.7, 19.1, R, R, 24, BR, B); roofed(p, [-30, 0], [0, 0], R + 0.6, 19, 25.3, TILE, M.TILE, { wall: BR, wallCode: B }); stage(D, 0, 0, 19, 25.3, R + 0.6, 0.05, 24, TILE, M.TILE); p.block(ring(R), 6, 21); p.block(ring(W), -0.6, 6.4);
  stage(D, 0, 0, 18.05, 18.35, R + 0.34, R + 0.34, 24, TRIM); stage(D, 0, 0, 18.35, 18.75, R + 0.5, R + 0.5, 24, BR, B); stage(D, 0, 0, 18.75, 19.1, R + 0.72, R + 0.72, 24, TILE, M.TILE); D.box(-15, 18.2, 0, 30.2, 0.3, R * 2 + 0.68, TRIM, 0, 't'); D.box(-15, 18.85, 0, 30.4, 0.5, R * 2 + 1.3, TILE, M.TILE, 't');
  // The passage round its foot, a strip of tile, a blind arcade over it, and another strip.
  stage(D, 0, 0, -0.7, 6.05, W, W, 24, BR, B); stage(D, 0, 0, 5.98, 6.14, W + 0.34, W + 0.34, 24, TRIM); stage(D, 0, 0, 6.14, 6.6, W + 0.4, 20.55, 24, TILE, M.TILE); stage(D, 0, 0, 6.4, 7.95, 20.5, 20.5, 24, BR, B); stage(D, 0, 0, 7.95, 8.32, 20.8, R, 24, TILE, M.TILE); stage(D, 0, 0, -0.6, 0.72, W + 0.13, W + 0.13, 24, PALE); p.block(ring(20.5), 6, 8.1);
  const chord = (r: number) => 2 * r * Math.sin(SEG / 2), mid = Math.cos(SEG / 2);
  for (let i = -6; i < 6; i++) {
    const a = (i + 0.5) * SEG, c = Math.cos(a), s = Math.sin(a), t = ((i % 3) + 3) % 3, l = chord(R); // buttress at 2, windows at 0 and 1
    if (t === 2) buttress(p, c * R * mid, -s * R * mid, a, l); else windowBay(p, c * R * mid, -s * R * mid, a, l, t === 0 ? -1 : 1); if (t === 0) { const f = (i + 1) * SEG; groupHead(p, Math.cos(f) * R, -Math.sin(f) * R, f, 0.12); }
    p.frame(c * 20.5 * mid, 0, -s * 20.5 * mid, a); { const g = chord(20.5); for (let j = 0; j < 9; j++) niche(D, 0.02, 6.7, 7.7, -g / 2 + (g * (j + 0.5)) / 9, 0.36); D.box(0.05, 7.82, 0, 0.1, 0.14, g, TRIM, 0, 'k'); } p.frame();
    if (i < 4) lowBay(p, c * W * mid, -s * W * mid, a, chord(W), i === -3 || i === -2);
  }
  // The long side to the south goes on with the same rhythm. It has no passage, only a plain wall.
  for (const [x, t] of [[-4, 2], [-9.5, 0], [-15, 1], [-20.5, 2], [-26, 0]]) { if (t === 2) buttress(p, x, R, -Q, 5.5); else windowBay(p, x, R, -Q, 5.5, t === 0 ? 1 : -1); } groupHead(p, -12.25, R, -Q, 0.14); p.frame(-15, 0, R, -Q); D.box(0.1, 8.2, 0, 0.2, 0.2, 30, PALE, 0, 'k'); D.box(0.07, 0.1, 0, 0.14, 1.4, 30, PALE, 0, 'k'); p.frame();
  dark(-43.4, 0, R - 0.6, 13.8); dark(-29.6, -0.4, R - 0.6, 18.8);

  // The doors open on a terrace toward the corner, between two piers with lanterns. The name hangs over them.
  const F = -2 * SEG; porch(p, F - SEG, true); porch(p, F + SEG, true); porch(p, 0, false); porch(p, SEG * 3, false); porch(p, -SEG * 5, false);
  { const c = Math.cos(F), s = Math.sin(F), at = (o: number, m = 0): [number, number] => [c * o + s * m, -s * o + c * m], [x, z] = at(21.45); p.frame(x, 0, z, F); D.box(0.1, 7.2, 0, 0.22, 1.35, 8.9, 0x33272a); D.box(0.1, 7.92, 0, 0.3, 0.1, 9.1, MAROON); D.box(0.1, 6.48, 0, 0.3, 0.1, 9.1, MAROON); p.frame(); const [X, Z] = at(21.68); p.board(8.7, 1.1, (q, w, h) => { box(q, 0, 0, w, h, '#33272a'); write(q, 'THE MOODY CHURCH', w / 2, h / 2, w * 0.95, h * 0.78, '#fff3d8', { lit: true, weight: 700 }); }, X, 7.2, Z, { a: F, px: 70 });
    // Broad steps up from the corner, with rails of iron.
    const g = -SEG * 4.1, C = Math.cos(g), S = Math.sin(g), q = (o: number, m: number): [number, number] => [C * o + S * m, -S * o + C * m], lo = p.under(...q(28, 0)), [ax, az] = q(27.9, 0), [bx, bz] = q(24.7, 0); p.stairs(ax, lo, az, bx, SILL + 0.02, bz, 7.4, 0xc4bdb0, M.CONCRETE);
    for (const m of [-3.5, 0, 3.5]) { const u = (o: number, h: number): P3 => { const [vx, vz] = q(o, m); return [vx, (o > 27 ? lo : SILL) + h, vz]; }; D.tube([u(28.1, 0.62), u(27.9, 0.9), u(24.8, 0.92), u(24.2, 0.92)], [0.04, 0.045, 0.045, 0.04], 6, MAROON); for (const o of [27.8, 24.7]) D.beam(u(o, -0.1), u(o, 0.9), 0.06, MAROON); const [x0, , z0] = u(27.9, 0), [x1, , z1] = u(24.3, 0); p.fence(x0, z0, x1, z1, lo, SILL + 0.95); } }

  // The LaSalle Street front, and the school wing to the north.
  p.box(-37, 6.9, 0, 14, 15.2, 43, BR, B, 'tb'); flat(D, rect(-43.7, -30, -21.2, 21.2).reverse(), 14.67, 0x77766f); D.box(-37, 14.3, 0, 14.6, 0.7, 43.6, TRIM, 0, 'b'); D.box(-37, 0.3, 0, 14.3, 1.4, 43.3, PALE, 0, 'tb');
  p.frame(-44, 0, 0, Math.PI); D.box(0.35, 5.2, 0, 0.7, 11.4, 15, TRIM, B, 'kb'); D.box(0.4, 11, 0, 1.2, 0.5, 15.6, PALE); for (const z of [-4.8, 0, 4.8]) { portal(p, 0.7, z, 2.6, 5.6, TRIM, { d: 0.3 }); hood(D, 4.4, z, 1.55, 0.3, 0.7, 1.16, PALE); } for (const z of [-18, -13.5, 13.5, 18]) { light(D, 0, 2, z, 1.8, 3.4, { trim: TRIM }); light(D, 0, 7.4, z, 1.8, 5, { trim: TRIM, tone: 2 }); } corbels(D, 13.2, 43, 40, 0.16);
  p.frame(); p.board(13.4, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#ac7864'); write(c, 'THE MOODY CHURCH', w / 2, h / 2, w * 0.92, h * 0.8, '#f0dcc0', { font: SERIF, weight: 700 }); }, -44.715, 8.8, 0, { a: Math.PI, px: 80 });
  const foot = (x0: number, x1: number, z0: number, z1: number, o: number) => p.block(rect(x0 - o, x1 + o, z0 - o, z1 + o), -0.5, 2); foot(-44, -30, -21.5, 21.5, 0.15); p.bump(-44.7, -44, -7.5, 7.5, -0.4, 10.9); foot(-30, 0, -R, R, 0.25);
  const wing = ([[1412.9, 845.5], [1413.9, 898.5], [1461.6, 899.5], [1461.4, 886.4], [1464.2, 884.7], [1441.3, 836.2], [1425.5, 843.1], [1425.6, 845.5]] as XZ[]).map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  walls(D, wing, -0.7, 14.6, BR, B); flat(D, wing, 14.6, 0x77766f); p.block(wing, -0.6, 14.6);
  wing.forEach((q, i) => {
    const r = wing[(i + 1) % wing.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 9 || i === 1 || i === 2) return; const px = (q[0] + r[0]) / 2, pz = (q[1] + r[1]) / 2, t = Math.atan2(-(r[0] - q[0]), -(r[1] - q[1])), n = Math.round(l / 3.4), out = i === 0 ? 31 : l; p.frame(px, 0, pz, t);
    corbels(D, 13.5, l, Math.round(l / 0.95), 0.2); D.box(0.16, 14.38, 0, 0.66, 0.5, l + 0.3, TILE, M.TILE); D.box(0.07, 0.3, 0, 0.14, 1.4, l, PALE, 0, 'kb'); D.box(0.08, 8.45, 0, 0.16, 0.2, l, TRIM, 0, 'k');
    for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (i === 0 && l / 2 - z > out) continue; for (const y of [2, 5.6]) sash(D, 0, y, z, 1.5, 2.2, TRIM, (j * 3 + y) % 4 < 1); const [X, , Z] = [px + Math.cos(t) * 0.04 + Math.sin(t) * z, 0, pz - Math.sin(t) * 0.04 + Math.cos(t) * z]; p.board(1.5, 3, stained, X, 10.7, Z, { a: t, px: 46, key: 'stained' }); hood(D, 11.45, z, 0.75, 0.24, 0, 0.12, TRIM, 0, Math.PI, 6); D.box(0.1, 9.12, z, 0.22, 0.16, 2, PALE, 0, 'k'); D.box(0.07, 7.3, z + l / n / 2, 0.14, 12, 0.3, BR, B, 'kbt'); }
  }); p.frame();
  p.frame(-20.8, 0, -53, 0.42); D.box(0, 17.4, 0, 14, 6.6, 20, BR, B, 'b'); D.box(0, 20.6, 0, 14.6, 0.6, 20.6, TILE, M.TILE); for (const z of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) light(D, 7, 15.6, z, 1.4, 3.6, { trim: TRIM, tone: 1 }); p.frame();

  // The gate between hall and wing: a gable over one great arch, cut back in five steps.
  { const X = 6.7, z = -26.7, y0 = 0.86, r = 4.1, sp = y0 + 2.2, half = 5.6; p.block([[4, z - half], [X, z - half], [X, z + half], [4, z + half]], -0.6, 9); D.box(X / 2 + 2, 3.9, z - half + 0.02, X - 4, 9.4, 0.04, BR, B, 'kb'); D.box(X / 2 + 2, 3.9, z + half - 0.02, X - 4, 9.4, 0.04, BR, B, 'kb');
    p.frame(X, 0, z); const top = (u: number) => 8.6 + 2.6 * (1 - Math.abs(u) / half), open = r + 0.95, h = (u: number) => (Math.abs(u) < open ? sp + Math.sqrt(open * open - u * u) : -0.7), N = 22; for (let i = 0; i < N; i++) { const u = -half + (2 * half * i) / N, v = u + (2 * half) / N; D.quad([0, h(v), v], [0, h(u), u], [0, top(u), u], [0, top(v), v], BR, B); }
    for (const s of [1, -1]) D.quad([0, -0.7, s > 0 ? half : -open], [0, -0.7, s > 0 ? open : -half], [0, sp, s > 0 ? open : -half], [0, sp, s > 0 ? half : -open], BR, B);
    for (let j = 0; j < 5; j++) { const q = open - j * 0.19, x = -j * 0.16; hood(D, sp, 0, q - 0.19, 0.19, x - 0.2, x, j % 2 ? TRIM : BR, 0, Math.PI, 14); for (const s of [1, -1]) D.box(x - 0.1, (sp + y0) / 2 - 0.5, s * (q - 0.095), 0.2, sp - y0 + 1, 0.19, j % 2 ? TRIM : BR, 0, 'kb'); }
    hood(D, sp, 0, open, 0.3, 0, 0.12, PALE, 0, Math.PI, 14); p.frame(); p.board(r * 2, r + sp - y0, gate, X - 0.86, (y0 + sp + r) / 2, z, { px: 62 });
    p.frame(X - 2.4, 0, z); pitched(D, [-0.2, 0], [2.55, 0], half + 0.1, 8.55, 11.25, TILE, M.TILE, { over: 0.25, wall: BR, wallCode: B }); p.frame(X, 0, z); for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const u = s * (0.5 + i * 0.6); niche(D, 0.02, top(u) - 1.25, top(u) - 0.35, u, 0.3); }
    for (const s of [1, -1]) { D.box(0.12, 3.4, s * (half - 0.35), 0.24, 7.4, 0.7, BR, B, 'kb'); const y = 4.3; D.cyl(0.55, s * (half - 0.35), y - 0.35, y + 0.35, 0.13, 0.16, 6, 0xf3d9a0, M.LAMP, false); D.cyl(0.55, s * (half - 0.35), y + 0.35, y + 0.62, 0.22, 0.04, 6, 0x5b8272); D.box(0.3, y + 0.45, s * (half - 0.35), 0.5, 0.05, 0.05, 0x5b8272); }
    D.box(0.5, y0 - 0.35, 0, 1.9, 0.66, r * 2 + 1.9, 0xc4bdb0, M.CONCRETE, 'kb'); p.bump(-0.4, 1.45, -r - 0.95, r + 0.95, -0.4, y0 - 0.02); p.frame(); }
}
