import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, glaze, mine, volume, win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { apron } from './gooseisland-river';
import { ring4 } from './gooseisland-theatre';
import { ironFence, parkSign } from './parts';

/** Offices and shops between Fullerton and the canal that people know by one thing: white fins that wave along the river, a marquee, a painted wall, a bar with glass blocks. */
const CUT = M.CONCRETE, B = M.BRICK, G = M.GLOSS, IRON = 0x2a2c2e;

/** 1515 W Webster, SOM 2018, after photographs: two bars of glass, four storeys, with a glass hall between them, and round every floor a white fin whose edge swings out and in. */
const OFFICE: XZ[] = [[-1419.5, -142.1], [-1361.2, -56.4], [-1337.3, -73.2], [-1331.9, -65.4], [-1315.3, -76.5], [-1373.4, -161.8], [-1398.5, -144.9], [-1403.8, -152.8]];
export function webster1515(k: Kit) {
  apron(k, OFFICE, 11); // first, because every new place moves the drawing frame
  const p = k.wall(-1419.5, -142.14, -1361.15, -56.43, 3.75), FLOORS = [4.3, 7.75, 11.2, 14.65], WHITE = 0xe8eaeb, UNDER = 0xa3a9ae, bars: [XZ[], number][] = [[ring4(-18.4, -1.5, -50.3, 50.3), 0], [ring4(-47.4, -30.4, -59.9, 40.8), 2.1]];
  const fin = (D: Shape, l: number, y: number, ph: number, long: boolean) => {
    const n = Math.max(6, Math.round(l / 2.6)), at = (i: number): [number, number] => { const t = i / n; return [0.5 + (long ? 0.75 : 0.35) * Math.sin(Math.PI * t) ** 2 * (0.55 + 0.45 * Math.sin(t * (long ? 11 : 5) + ph)), -l / 2 + l * t + (i ? (i === n ? 0.5 : 0) : -0.5)]; };
    for (let i = 0; i < n; i++) { const [d0, z0] = at(i), [d1, z1] = at(i + 1), e0 = i ? z0 : -l / 2, e1 = i + 1 < n ? z1 : l / 2; D.quad([d1, y - 0.5, z1], [d0, y - 0.5, z0], [d0, y + 0.42, z0], [d1, y + 0.42, z1], WHITE, G); D.quad([d1, y + 0.42, z1], [d0, y + 0.42, z0], [0, y + 0.5, e0], [0, y + 0.5, e1], WHITE, G); D.quad([0, y - 0.62, e1], [0, y - 0.62, e0], [d0, y - 0.5, z0], [d1, y - 0.5, z1], UNDER, G); }
  };
  bars.forEach(([ring, ph], b) => {
    volume(p, ring, -1.5, 14.9, 0x38444c, M.GLASS, { parapet: 0.1, roof: WHITE }); const s = ring.map(([x, z]): XZ => [x + (x > (b ? -39 : -10) ? -2 : 2), z + (z > 0 ? -2 : 2)]); flat(p.draw, s, 14.95, 0x87904f, M.MOWN);
    each(p, ring, (D, l, i) => { D.box(0.05, -0.2, 0, 0.12, 1.4, l, 0x83888b, CUT, 'k'); FLOORS.forEach((y, f) => { fin(D, l, y, ph + f * 1.9 + i, l > 40); glaze(D, 0.05, f ? FLOORS[f - 1] + 0.5 : 0.5, y - 0.6, -l / 2, l / 2, Math.round(l / 1.55), 1, { glass: f ? 0x5b7f96 : 0x3a474e, bar: 0x2f3b42, lit: 0.3, seed: b * 9 + f * 3 + i }); }); });
  });
  // The hall: higher than the bars, braced with crossed bars behind its glass.
  const hall = ring4(-30.4, -18.4, -47, 38.5); volume(p, hall, -1.5, 17.2, 0x46565e, M.GLASS, { parapet: 0.3, roof: 0xb9bcbc });
  each(p, hall, (D, l, i) => { if (l > 20) return; glaze(D, 0.05, 0.2, 17, -l / 2, l / 2, 7, 9, { glass: 0x5b7079, bar: 0x707a80, lit: 0.45, seed: 40 + i }); for (let f = 0; f < 4; f++) for (const s of [1, -1]) D.beam([0.12, 0.4 + f * 4.1, s * l * 0.46], [0.12, 4.5 + f * 4.1, -s * l * 0.46], 0.16, 0xd4d8d9, G); });
  for (const [x, z, a, h] of [[-24.4, 12, 9, 2.2], [-24.4, -18, 7, 1.8]]) p.draw.box(x, 17 + h / 2, z, 6, h, a, 0xb4b8b8, M.CORRUGATED, 'b');
}

/** A cinema for films that run nowhere else: grey plaster, a marquee with bulbs that juts out over the door, large panes on both sides. */
export function facets(k: Kit) {
  const p = k.wall(-1363.3, -564.8, -1378.1, -564.4), D = p.draw, L = 14.8, GREY = 0xb1b0ad, YEL = 0xd8c437;
  D.quad([0.05, -0.5, L / 2], [0.05, -0.5, -L / 2], [0.05, 8.8, -L / 2], [0.05, 8.8, L / 2], GREY, CUT); D.box(0.1, 8.9, 0, 0.4, 0.3, L + 0.1, 0x8b8a88, CUT, 'k'); D.box(0.08, 4.55, 0, 0.1, 0.14, L, 0x92918e, 0, 'k');
  for (const [z, w, n] of [[4.7, 4.2, 3], [-4.7, 4.2, 3]]) { D.quad([0.08, 0.7, z + w / 2], [0.08, 0.7, z - w / 2], [0.08, 4.1, z - w / 2], [0.08, 4.1, z + w / 2], 0x6d8896, M.WINDOW); for (let i = 0; i <= n; i++) D.box(0.12, 2.4, z - w / 2 + (w * i) / n, 0.1, 3.4, 0.09, IRON, 0, 'k'); for (const y of [0.7, 4.1]) D.box(0.12, y, z, 0.1, 0.1, w, IRON, 0, 'k'); p.board(1.1, 1.65, (c, W, H) => { const s = Math.round(z) > 0 ? 1 : 0; box(c, 0, 0, W, H, s ? '#2e3d58' : '#7c2f34'); c.fillStyle = s ? '#e0b04a' : '#e9dcc0'; c.beginPath(); c.arc(W * 0.5, H * 0.38, W * 0.27, 0, 7); c.fill(); c.fillStyle = s ? '#7c2f34' : '#2e3d58'; c.fillRect(0, H * 0.62, W, H * 0.2); c.fillStyle = '#efe8d6'; c.fillRect(W * 0.15, H * 0.88, W * 0.7, H * 0.05); }, 0.1, 2.3, z, { px: 60 }); }
  for (const z of [4.7, 1.2, -1.6, -4.7]) win(D, 0.05, 5.5, z, 1.7, 1.9, { cols: 2, rows: 1, frame: IRON, trim: GREY, lit: z > 2 });
  D.box(0.08, 1.5, 0, 0.1, 3.4, 2.7, 0x1f2122, 0, 'kb'); for (const s of [1, -1]) { D.box(0.15, 1.35, s * 0.56, 0.06, 2.5, 1, 0x6b2e2c, 0, 'k'); D.quad([0.19, 0.9, s * 0.56 + 0.32], [0.19, 0.9, s * 0.56 - 0.32], [0.19, 2.3, s * 0.56 - 0.32], [0.19, 2.3, s * 0.56 + 0.32], 0x54616a, M.WINDOW); }
  // The marquee: a wedge with a board on either side, so that one reads it from both ways of the street.
  const tip = 2.7, h0 = 4.5, h1 = 6.7, half = 2.6, t = Math.atan2(tip, half), w = Math.hypot(half, tip); D.quad([0.05, h0, -half], [tip, h0, 0], [tip, h0, 0], [0.05, h0, half], 0x3b3c3d, 0, true); D.quad([0.05, h1, half], [tip, h1, 0], [tip, h1, 0], [0.05, h1, -half], 0x3b3c3d, 0, true);
  p.block([[0, -half], [tip, 0], [0, half]], h0, h1);
  for (const s of [1, -1]) { const A = [0.05, 0, s * half], T = [tip, 0, 0]; for (const y of [h0, h1]) D.beam([A[0], y, A[2]], [T[0], y, T[2]], 0.16, YEL, G); D.quad([s > 0 ? A[0] : T[0], h0, s > 0 ? A[2] : T[2]], [s > 0 ? T[0] : A[0], h0, s > 0 ? T[2] : A[2]], [s > 0 ? T[0] : A[0], h1, s > 0 ? T[2] : A[2]], [s > 0 ? A[0] : T[0], h1, s > 0 ? A[2] : T[2]], 0xe9e6da);
    p.board(w - 0.25, h1 - h0 - 0.24, (c, W, H) => { c.fillStyle = 'rgba(242,239,226,0.72)'; c.fillRect(0, 0, W, H); for (let i = 1; i < 5; i++) { c.fillStyle = 'rgba(150,148,138,0.9)'; c.fillRect(0, H * (0.3 + i * 0.14), W, 1.5); } write(c, 'FACETS', W / 2, H * 0.18, W * 0.62, H * 0.24, '#202124', { font: 'Georgia, serif', weight: 700 }); ['TWO FILMS TONIGHT', 'ONE OF THEM SILENT', 'POPCORN IS POPCORN'].forEach((t, i) => write(c, t, W / 2, H * (0.45 + i * 0.19), W * 0.86, H * 0.13, '#202124', { font: 'Arial Narrow, Arial, sans-serif', weight: 700 })); }, tip / 2 + 0.1 * Math.cos(t), (h0 + h1) / 2, s * (half / 2 + 0.1 * Math.sin(t)), { a: -s * t, px: 60 });
    for (let i = 0; i <= 12; i++) { const e = i / 12, x = A[0] + (T[0] - A[0]) * e, z = A[2] * (1 - e); for (const y of [h0 - 0.02, h1 + 0.02]) D.box(x, y, z + s * 0.1, 0.09, 0.09, 0.09, 0xffe2a0, M.LAMP); } }
}

/** A corner of Fullerton that looks closed and is not: yellow brick with a panel of glass blocks, a steel door, a small board. */
export function liars(k: Kit) {
  const p = k.wall(-1709.8, -557, -1716.6, -556.8), D = p.draw, L = 6.8; D.box(0.08, 1.75, 0, 0.2, 4.5, L, 0xb59a5c, B, 'k'); D.box(0.14, 4.05, 0, 0.34, 0.16, L + 0.1, 0x3a3532, 0, 'k');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) D.box(0.2, 2.35 + j * 0.31, 1.0 + i * 0.31, 0.05, 0.28, 0.28, 0x9db2b8, M.MILKY, 'k'); D.box(0.2, 1.25, -1.3, 0.06, 2.4, 1.1, 0x4c4a47, M.STEEL, 'kb'); D.box(0.55, 2.75, -1.3, 0.8, 0.3, 1.7, 0x3b3f44, M.STEEL, 'k'); D.box(0.2, 2.6, 2.75, 0.05, 0.5, 0.5, 0x2a3038, M.WINDOW, 'k');
  p.board(0.75, 0.32, (c, w, h) => { box(c, 0, 0, w, h, '#26282a'); write(c, '1665', w / 2, h * 0.54, w * 0.84, h * 0.74, '#d9d4c4', { font: 'Arial, sans-serif', weight: 700 }); }, 0.21, 2.1, 0.1, { px: 64 }); p.board(1.3, 0.75, (c, w, h) => { box(c, 0, 0, w, h, '#5b3a2a'); box(c, w * 0.04, h * 0.07, w * 0.92, h * 0.86, '#23211f'); write(c, 'LIARS', w / 2, h * 0.34, w * 0.8, h * 0.38, '#e5dfd0'); write(c, 'CLUB', w / 2, h * 0.72, w * 0.7, h * 0.34, '#e5dfd0'); }, 0.21, 3.35, 0.2, { px: 64 });
}

/** The storehouse at the canal: on the white wall beside the street a picture ten metres high. Ours is a rower on the river at sunrise. */
export function halstedStore(k: Kit) {
  const p = k.wall(180.48, 2169.57, 199.18, 2169.05), D = p.draw, L = 18.7, H = 20.6; D.quad([0.05, -0.5, L / 2], [0.05, -0.5, -L / 2], [0.05, H, -L / 2], [0.05, H, L / 2], 0xe6e3dc, CUT); D.box(-0.1, H + 0.1, 0, 0.6, 0.24, L + 0.2, 0xcfcabd, CUT);
  p.board(16.6, 15.4, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6b63c'); g.addColorStop(0.62, '#f3d489'); box(c, 0, 0, w, h, '#f3d489'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f9e3a4'; for (let i = 0; i < 12; i++) { const a = Math.PI + (i / 12) * Math.PI; c.beginPath(); c.moveTo(w * 0.62, h * 0.58); c.lineTo(w * 0.62 + Math.cos(a) * w, h * 0.58 + Math.sin(a) * w); c.lineTo(w * 0.62 + Math.cos(a + 0.13) * w, h * 0.58 + Math.sin(a + 0.13) * w); c.fill(); }
    c.fillStyle = '#ee6b3b'; c.beginPath(); c.arc(w * 0.62, h * 0.58, w * 0.2, Math.PI, 0); c.fill();
    c.fillStyle = '#23839b'; for (const [x, ww, hh] of [[0.02, 0.07, 0.2], [0.1, 0.05, 0.3], [0.16, 0.08, 0.17], [0.25, 0.04, 0.42], [0.28, 0.05, 0.36], [0.35, 0.09, 0.14], [0.8, 0.06, 0.24], [0.87, 0.05, 0.33], [0.93, 0.07, 0.18]]) c.fillRect(w * x, h * (0.6 - hh), w * ww, h * hh);
    box(c, 0, h * 0.58, w, h * 0.42, '#125f7c'); c.fillStyle = '#ee9a4a'; for (let i = 0; i < 9; i++) c.fillRect(w * (0.62 - 0.17 + i * 0.012 + (i % 2) * 0.03), h * (0.61 + i * 0.035), w * (0.33 - i * 0.03), h * 0.011); c.fillStyle = '#3aa0ae'; for (let i = 0; i < 14; i++) c.fillRect(w * ((i * 0.37) % 1), h * (0.63 + ((i * 0.13) % 0.34)), w * 0.13, h * 0.008);
    // The boat, the oars and who pulls them, large.
    c.strokeStyle = '#f4efe2'; c.lineCap = 'round'; c.lineWidth = w * 0.014; c.beginPath(); c.moveTo(w * 0.42, h * 0.62); c.lineTo(w * 0.04, h * 0.78); c.stroke(); c.beginPath(); c.moveTo(w * 0.46, h * 0.63); c.lineTo(w * 0.9, h * 0.83); c.stroke(); c.fillStyle = '#d63f35'; for (const [x, y, a] of [[0.06, 0.77, -0.35], [0.88, 0.82, 0.4]]) { c.save(); c.translate(w * x, h * y); c.rotate(a); c.fillRect(-w * 0.06, -h * 0.018, w * 0.12, h * 0.036); c.restore(); }
    c.fillStyle = '#b1322d'; c.beginPath(); c.moveTo(w * 0.1, h * 0.7); c.quadraticCurveTo(w * 0.45, h * 0.83, w * 0.86, h * 0.7); c.quadraticCurveTo(w * 0.45, h * 0.74, w * 0.1, h * 0.7); c.fill();
    c.fillStyle = '#7b4a33'; c.beginPath(); c.arc(w * 0.44, h * 0.33, w * 0.052, 0, 7); c.fill(); c.fillStyle = '#231a18'; c.beginPath(); c.arc(w * 0.452, h * 0.315, w * 0.054, 2.9, 6.6); c.fill(); c.beginPath(); c.arc(w * 0.51, h * 0.3, w * 0.03, 0, 7); c.fill(); c.fillStyle = '#e26a2c'; c.beginPath(); c.moveTo(w * 0.4, h * 0.41); c.quadraticCurveTo(w * 0.47, h * 0.37, w * 0.53, h * 0.44); c.lineTo(w * 0.51, h * 0.68); c.lineTo(w * 0.4, h * 0.68); c.fill(); c.strokeStyle = '#7b4a33'; c.lineWidth = w * 0.03; c.beginPath(); c.moveTo(w * 0.42, h * 0.45); c.lineTo(w * 0.32, h * 0.57); c.lineTo(w * 0.29, h * 0.655); c.stroke(); c.beginPath(); c.moveTo(w * 0.51, h * 0.46); c.lineTo(w * 0.58, h * 0.58); c.lineTo(w * 0.55, h * 0.665); c.stroke();
    for (let i = 0; i < 17; i++) { const x = w * (0.03 + i * 0.06), y = h * (0.93 - (i % 3) * 0.035), r = w * (0.026 + (i % 2) * 0.008); c.strokeStyle = '#2f7a4f'; c.lineWidth = w * 0.006; c.beginPath(); c.moveTo(x, y); c.lineTo(x, h); c.stroke(); c.fillStyle = ['#e4508b', '#f5f0e2', '#f2c53d', '#8f55b5'][i % 4]; for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, 0, 7); c.fill(); } c.fillStyle = '#e08a2a'; c.beginPath(); c.arc(x, y, r * 0.35, 0, 7); c.fill(); }
  }, 0.1, 8.3, 0, { px: 26 });
  p.board(9, 2.4, (c, w, h) => { box(c, 0, 0, w, h, '#2a2d33'); box(c, 0, h * 0.84, w, h * 0.16, '#e3b02f'); write(c, 'Self storage', w / 2, h * 0.45, w * 0.84, h * 0.6, '#f3f1ea', { font: 'Arial, sans-serif', weight: 700 }); }, 0.12, 18.2, 0, { px: 40 });
}

/** Webster Place on Clybourn, after street photos of 2023: a low floor with a glass corner, over it a tall storey, tan with windows in dark frames toward Clybourn, brown panels toward the
 *  parking lot, bands of brown and tan round the cinema, whose block stands on posts over a parking level; iron pyramids on the corners of the roof. Since 2025 most of the house is a clinic (permits of 2023 to 2025): its name stands on
 *  Clybourn Avenue and over the parking lot, with the main entrance and the immediate care below it. The cinema plays on. */
const PLACE: XZ[] = [[-1298.9, -158.8], [-1266.3, -111.6], [-1276.2, -104.6], [-1270.3, -95.9], [-1263.9, -95.9], [-1263.9, -91], [-1163.5, -91.7], [-1119.5, -92.9], [-1162.6, -134.9], [-1265.2, -134], [-1265.1, -135.5], [-1263.4, -137.3], [-1263.6, -157.8], [-1252, -158], [-1252, -164.3], [-1248.2, -164.2], [-1248.1, -169.2], [-1297.8, -169.1], [-1297.5, -159.8]];
export function websterPlace(k: Kit) {
  const p = k.at(-1131, -96, 0, 4.5), D0 = p.draw, CREAM = 0xa3937a, PILE = 0x8f7f69, MAUVE = 0x6b5047, BROWN = 0x7b6961, TAN = 0x978a7a, SEAM = 0x5d4f49, low = mine(p, PLACE), up = mine(p, [...PLACE.slice(0, 7), [-1136.5, -92.4], [-1131.7, -104.8], ...PLACE.slice(8)] as XZ[]), y0 = 5.4, y1 = 13.2;
  volume(p, up, y0, y1, BROWN, CUT, { parapet: 0.7, roof: 0xb5b1a8 });
  each(p, up, (D, l, i) => {
    const strip = (a: number, b: number, c: number, x: number, z0 = -l / 2, z1 = l / 2) => D.quad([x, a, z1], [x, a, z0], [x, b, z0], [x, b, z1], c, CUT);
    if (i > 9 || i < 5) { for (let j = 0; j < 3; j++) strip(5.6 + j * 2.6, 6.9 + j * 2.6, TAN, 0.03); for (let j = 0; j < 7; j++) strip(5.58 + j * 1.3, 5.62 + j * 1.3, SEAM, 0.035); } // the cinema and the back of the deck
    if (i === 5 || i === 9) { for (let j = 0; j < 6; j++) strip(6.4 + j * 1.2, 6.44 + j * 1.2, SEAM, 0.03); D.box(0.06, y1 - 0.12, 0, 0.26, 0.24, l + 0.1, SEAM, CUT, 'k'); }
    if (i === 5) for (let j = 0; j < 7; j++) D.box(0.06, (y0 + y1) / 2, -l / 2 + 8 + j * 14, 0.12, y1 - y0, 0.5, TAN, CUT, 'ktb');
    if (i === 9) { // toward the parking lot: steel lattice over a band of windows, a tower of glass, the bare wall, windows at the corner with the cinema
      const at = (u: number) => l / 2 - u; strip(6.2, y1, 0x9aa3a6, 0.04, at(19), at(0)); glaze(D, 0.07, 6.6, 8.5, at(18.6), at(0.4), 12, 1, { glass: 0x55676d, bar: IRON, lit: 0.5, seed: 3 }); for (let j = 0; j <= 18; j++) D.box(0.12, 11, at(0.4 + j), 0.08, 3.9, 0.1, 0x6f787b, M.STEEL, 'k'); for (let j = 0; j < 4; j++) D.box(0.12, 9.3 + j * 1.15, at(9.5), 0.07, 0.09, 18.6, 0x6f787b, M.STEEL, 'k');
      D.box(0.3, 9.4, at(21.5), 0.6, 7.8, 4.6, IRON, 0, 'k'); glaze(D, 0.62, 5.9, 13, at(23.6), at(19.4), 4, 6, { glass: 0x4f646c, bar: IRON, lit: 0.5, seed: 8 }); glaze(D, 0.06, 8.5, 11, at(l - 1), at(l - 13.5), 9, 2, { glass: 0x5b7078, bar: 0xd7dadb, lit: 0.6, seed: 5 }); return;
    }
    if (i === 12) { p.board(12, 2.1, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CINEMA 11', w / 2, h / 2, w * 0.96, h * 0.9, '#f0513f', { lit: true, weight: 800 }); }, 0.09, 10.4, 0, { on: true, cut: true }); p.board(9.5, 0.8, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'WEBSTER PLACE', w / 2, h / 2, w * 0.96, h * 0.86, '#8fb4ee', { lit: true, weight: 800 }); }, 0.09, 8.8, 0, { on: true, cut: true }); }
    if (i > 9 || i < 6) return; strip(y0, y1, CREAM, 0.03);
    if (l < 3) return; D.box(0.08, y1 - 0.2, 0, 0.3, 0.4, l + 0.1, PILE, CUT, 'k'); D.box(0.05, 11.1, 0, 0.1, 0.18, l, PILE, 0, 'k'); const n = Math.max(1, Math.round(l / 6.2)), w = l / n; for (let j = 0; j <= n; j++) D.box(0.07, (y0 + y1) / 2, -l / 2 + j * w, 0.14, y1 - y0, 0.55, PILE, CUT, 'ktb');
    if (i === 7) { // the cut corner, with the name
      for (const s of [1, -1]) { win(D, 0.06, 6.6, s * 4.6, 2.2, 3.8, { cols: 3, rows: 4, frame: IRON, trim: PILE, lit: true }); D.box(0.1, 12, s * 4.6, 0.12, 1.5, 1.5, 0x6f6b5e, 0, 'k'); for (const e of [1, -1]) D.beam([0.18, 11.4, s * 4.6 - e * 0.6], [0.18, 12.6, s * 4.6 + e * 0.6], 0.07, IRON); } win(D, 0.06, 6.6, 0, 4.6, 2.6, { cols: 5, rows: 2, frame: IRON, trim: PILE, lit: true }); D.quad([0.75, 9.1, 2.5], [0.75, 9.1, -2.5], [0.06, 9.9, -2.5], [0.06, 9.9, 2.5], 0x2f7a55, M.FABRIC, true);
      p.board(6.2, 0.95, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'WEBSTER PLACE', w / 2, h / 2, w * 0.96, h * 0.8, '#2f5a48', { font: 'Georgia, serif', weight: 700 }); }, 0.14, 12.05, 0, { on: true, cut: true });
    } else if (i === 8 || (i === 6 && l > 20)) for (let j = 0; j < (i === 8 ? n : 1); j++) { const z = i === 8 ? l / 2 - (j + 0.5) * w : -l / 2 + w / 2; win(D, 0.06, 6.5, z, w - 1.9, 3.7, { cols: 4, rows: 3, frame: IRON, trim: PILE, lit: j % 2 === 0 }); }
    if (i === 8) p.board(15, 1.7, (c, w, h) => { box(c, 0, 0, w, h, '#efece2'); write(c, 'ADVOCATE HEALTH CARE', w / 2, h / 2, w * 0.94, h * 0.66, '#4b2a6b', { lit: true, weight: 800 }); }, 0.17, 11.95, l / 2 - 26, { on: true, px: 40, key: 'advocate' });
  });
  each(p, up, (_, l, i) => { if (i === 9) p.board(15, 1.7, (c, w, h) => { box(c, 0, 0, w, h, '#efece2'); write(c, 'ADVOCATE HEALTH CARE', w / 2, h / 2, w * 0.94, h * 0.66, '#4b2a6b', { lit: true, weight: 800 }); }, 0.12, 9.6, l / 2 - 42, { on: true, px: 40, key: 'advocate' }); });
  // The clinic's doors toward the parking lot: glass under a flat canopy, and what is behind which.
  each(p, low, (D, l, i) => { if (i !== 8) return; for (const [z, w, t] of [[l / 2 - 30, 9, 'MAIN ENTRANCE'], [l / 2 - 55, 7, 'IMMEDIATE CARE']] as [number, number, string][]) { D.box(0.05, 1.7, z, 0.12, 4, w, IRON, 0, 'kb'); glaze(D, 0.13, 0.15, 3.3, z - w / 2 + 0.2, z + w / 2 - 0.2, Math.round(w / 1.4), 1, { glass: 0x5d6d72, bar: 0x8b8f90, lit: 1, seed: w }); D.box(1.0, 3.75, z, 2.0, 0.3, w + 0.6, 0xe6e4de, G, 'k');
    p.board(w - 1, 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#4b2a6b'); write(c, t, W / 2, H / 2, W * 0.9, H * 0.6, '#f4f1f8', { lit: true, font: 'Overpass, Arial, sans-serif', weight: 700 }); }, 0.2, 4.42, z, { on: true, px: 60, key: t }); } });
  // The corner: posts, glass, a band of panels round it.
  each(p, low, (D, l, i) => { if (i === 6 || i === 7) { const s = i === 6 ? 1 : -1, z = (d: number) => s * (-l / 2 + d); D.box(0.1, 4.55, 0, 0.2, 2.3, l, MAUVE, CUT, 'k'); D.box(0.16, 3.4, 0, 0.32, 0.14, l, 0x6e5e5a, 0, 'k'); D.box(0.16, 5.62, 0, 0.4, 0.16, l + 0.2, 0x5a433b, CUT, 'k'); for (let y = 4.1; y < 5.5; y += 0.7) D.quad([0.215, y, l / 2], [0.215, y, -l / 2], [0.215, y + 0.03, -l / 2], [0.215, y + 0.03, l / 2], 0x7d6963);
    for (let j = 0; j < (i === 7 ? 9 : 3); j++) { const a = z(0.6 + j * 6), b = z(5.6 + j * 6); if (i === 7 || j < 2) glaze(D, 0.08, 0.35, 3.3, Math.min(a, b), Math.max(a, b), 4, 2, { glass: 0x5d6d72, bar: IRON, lit: 0.7, seed: j + i }); D.box(0.12, 1.6, z(0.2 + j * 6), 0.24, 3.5, 0.45, IRON, 0, 'k'); } } });
  for (const [x, z] of [[-1137.8, -93.6], [-1133.2, -105.2]]) { const [u, , v] = p.local(x, 0, z), t = [u, y1 + 2, v]; for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) { D0.beam([u + a, y1, v + b], t, 0.09, 0xd9d6cc, G); D0.beam([u + a, y1 + 0.05, v + b], [u - b, y1 + 0.05, v + a], 0.08, 0xd9d6cc, G); D0.beam([u + a / 2, y1 + 1, v + b / 2], [u - b / 2, y1 + 1, v + a / 2], 0.06, 0xd9d6cc, G); } D0.ball(u, y1 + 2.1, v, 0.14, 0.2, 0.14, 5, 0xd9d6cc); }
}
/** The cinema on Webster Avenue: brown and tan bands over an open parking level on grey posts, a tower of pale panels with the stairs, white doors in a white frame; at the crossing the high board on two posts. */
export function websterCinema(k: Kit) {
  const p = k.wall(-1252.3, -169.6, -1297.8, -169.1), D = p.draw, l = 45.5, at = (u: number) => l / 2 + 4.2 - u, plain = (a: number, b: number, y0: number, y1: number, c: number, x: number, m = 0) => D.quad([x, y0, at(a)], [x, y0, at(b)], [x, y1, at(b)], [x, y1, at(a)], c, m);
  plain(4.2, 49.7, -0.4, 5.6, 0x7b6961, 0.04, CUT); D.box(0.07, 3.95, 0, 0.14, 0.12, l, 0x5d4f49, 0, 'k'); D.box(-0.3, 5.6, 0, 0.9, 0.1, l, 0x5d4f49, 0, 'k');
  for (const [a, b] of [[5, 16.6], [28, 32.5], [35, 49.2]]) { plain(a, b, -0.3, 3.8, 0x1d2022, 0.06); plain(a, b, 3.3, 3.75, 0x3a3e40, 0.065); for (let u = a + 2; u < b; u += 4) plain(u, u + 0.9, 3.4, 3.5, 0xfff1cc, 0.07, M.LAMP); for (let u = a + 0.4; u <= b; u += (b - a - 0.8) / Math.max(1, Math.round((b - a) / 5.6))) { D.box(0.22, 2.4, at(u), 0.4, 3.1, 0.55, 0xa9b0b4, CUT, 'k'); D.box(0.26, 0.45, at(u), 0.5, 1.3, 0.75, 0x8d8877, CUT, 'k'); } }
  plain(18.6, 23.6, 0, 3.3, 0xd9dcdd, 0.07); for (const u of [18.7, 20.2, 22, 23.5]) D.box(0.1, 1.65, at(u), 0.06, 3.3, 0.09, 0xaeb4b7, G, 'k'); for (const y of [1.7, 2.5]) D.box(0.1, y, at(21.1), 0.06, 0.08, 4.9, 0xaeb4b7, G, 'k'); D.box(0.12, 1.2, at(21.1), 0.05, 2.4, 1.75, 0xf0f1f0, 0, 'k'); D.box(0.16, 1.1, at(21.1), 0.03, 2.3, 0.03, 0x8b9194);
  D.box(-0.1, 6.8, at(2.3), 1.3, 13.8, 4.6, 0xb7bcbf, CUT, 'k'); for (let y = 1.7; y < 13; y += 1.7) plain(0, 4.6, y, y + 0.04, 0x8f9699, 0.56); plain(2.3, 2.34, 0, 13.6, 0x8f9699, 0.56); plain(3.1, 4.2, 0, 2.3, 0x9aa1a5, 0.57);
  for (let u = 6; u < 49; u += 1.5) if (u < 18 || (u > 24 && u < 35)) { const h = 0.35 + rnd(u) * 0.35; D.ball(0.75, h * 0.5, at(u), 0.5, h, 0.5, 5, 0x5a6b41); }
  const s = k.at(-1201.2, -169.6, 0), E = s.draw, WHITE = 0xe9eaeb; for (const z of [1.15, -1.15]) E.box(0, 3.2, z, 0.34, 6.4, 0.34, WHITE, G, 'b'); E.box(0, 8, 0, 0.6, 3, 3.6, WHITE, G); E.box(0, 5.5, 0, 0.5, 1.3, 3.4, 0x26282b, G); E.box(0, 4, 0, 0.2, 0.9, 1.9, 0x24508c, G); s.block([[-0.3, -1.4], [0.3, -1.4], [0.3, 1.4], [-0.3, 1.4]], 0, 9);
  for (const a of [0, Math.PI]) { const o = (x: number) => (a ? -x : x); s.board(3.3, 2.7, (c, w, h) => { box(c, 0, 0, w, h, '#eceded'); write(c, 'CINEMA', w / 2, h * 0.36, w * 0.88, h * 0.3, '#c8392e', { lit: true, weight: 800 }); write(c, 'WEBSTER PLACE', w / 2, h * 0.76, w * 0.88, h * 0.18, '#2b5aa0', { lit: true, weight: 800 }); }, o(0.31), 8, 0, { a, on: true, key: 'wpc' });
    s.board(3.1, 1.1, (c, w, h) => { box(c, 0, 0, w, h, '#1b1d1f'); write(c, 'ELEVEN SCREENS', w / 2, h * 0.3, w * 0.9, h * 0.3, '#e8a13a', { lit: true, weight: 700 }); write(c, 'MATINEE AT NOON', w / 2, h * 0.7, w * 0.9, h * 0.3, '#e8a13a', { lit: true, weight: 700 }); }, o(0.26), 5.5, 0, { a, on: true, key: 'wpm' }); s.board(1.8, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#24508c'); write(c, 'THEATRE PARKING', w / 2, h * 0.34, w * 0.9, h * 0.3, '#f2f4f6', { weight: 700 }); write(c, 'IN GARAGE', w / 2, h * 0.7, w * 0.8, h * 0.28, '#f2f4f6', { weight: 700 }); }, o(0.11), 4, 0, { a, key: 'wpg' }); }
}

/** Clover Park: a play frame in green, blue and yellow with flat fir trees on its poles, on wood chips; a pit for gaga ball; two baskets on a slab; an iron fence to the street. */
export function cloverPark(k: Kit) {
  const BLUE = 0x2c69b8; parkSign(k.at(-1108.6, -240.2, 0), { name: 'CLOVER PARK' }); ironFence(k, [[-1106.9, -219.6], [-1107.4, -254.9]], { gates: [[-1107.1, -236.6]], h: 1.2 });
  { const p = k.at(-1139.7, -234.0), D = p.draw, r = 3.1, y = (x: number, z: number) => p.under(x, z); for (let i = 0; i < 8; i++) { if (i === 6) continue; const a = (i / 8) * Math.PI * 2 + Math.PI / 8, b = a + Math.PI / 4, A = [Math.cos(a) * r, Math.sin(a) * r], B = [Math.cos(b) * r, Math.sin(b) * r], g = Math.min(y(A[0], A[1]), y(B[0], B[1])); for (let j = 0; j < 3; j++) D.beam([A[0], g + 0.14 + j * 0.24, A[1]], [B[0], g + 0.14 + j * 0.24, B[1]], 0.2, j % 2 ? BLUE : 0xa98a62, 0); D.box(A[0], g + 0.35, A[1], 0.16, 0.9, 0.16, 0x7a6248, 0, 'b'); p.fence(A[0], A[1], B[0], B[1], g - 0.2, g + 0.8); } }
}

interface Loft { brick: number; stone: number; h: number; /** Sill and height of every row of windows. */ rows: [number, number][]; bay: number; pier: number; /** Panes side by side, and one over the other. */ cols: number; up: number; caps?: boolean; weave?: number; base: number; /** Walls without trimmings, and bays with doors by wall. */ back?: number[]; doors?: Record<number, number[]> }
/** Brick works with wide windows between piers, all walls of an outline. The page of the building is `made`, and `bare` keeps the rules off these walls. */
function loft(k: Kit, ring: XZ[], o: Loft) {
  const FR = 0x26282a, { brick: RED, stone: STONE, h: H, rows } = o;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / o.bay)), w = l / n, back = !!o.back?.includes(i), door = o.doors?.[i] ?? [], pane = w - o.pier - 0.2, band = rows[1][0] - 0.25;
    D.quad([0.06, -1, l / 2], [0.06, -1, -l / 2], [0.06, H, -l / 2], [0.06, H, l / 2], RED, B); D.box(0.12, band, 0, 0.32, 0.26, l, STONE, CUT, 'k'); D.box(0.1, 0.2, 0, 0.2, 1.2, l, o.base, B, 'kb'); D.box(-0.08, H + 0.02, 0, 0.5, 0.18, l, STONE, CUT, 'k');
    for (let j = 0; j <= n; j++) { const z = -l / 2 + j * w; D.box(0.2, H / 2 - 0.2, z, 0.32, H + (o.caps ? 0.6 : 0.3), o.pier, RED, B, 'kbt'); if (o.caps) { D.box(0.12, H + 0.45, z, 0.7, 0.5, o.pier + 0.15, STONE, CUT, 'b'); if (!back) D.box(0.4, band, z, 0.12, 0.42, 0.42, STONE, 0, 'k'); } else if (!back) { const y = rows[rows.length - 1][0] + 0.2; D.tri([0.39, y - 0.9, z], [0.39, y, z - 0.4], [0.39, y, z + 0.4], STONE, CUT); } }
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + (j + 0.5) * w; if (!back && o.weave) { const y = rows[1][0] + rows[1][1], t = rows[2][0]; D.quad([0.09, y + 0.25, z + pane / 2], [0.09, y + 0.25, z - pane / 2], [0.09, t - 0.25, z - pane / 2], [0.09, t - 0.25, z + pane / 2], o.weave, B); }
      rows.forEach(([y, h], r) => {
        if (!r && door.includes(j)) { D.box(0.1, 1.75, z, 0.1, 3.5, pane, FR, 0, 'kb'); glaze(D, 0.16, 0.05, 3.3, z - pane / 2 + 0.2, z + pane / 2 - 0.2, o.cols, 2, { glass: 0x59676c, bar: FR, lit: 1, seed: j }); D.box(1, 3.75, z, 2, 0.24, pane, FR, M.STEEL, 'k'); p.block([[0, z - pane / 2], [2, z - pane / 2], [2, z + pane / 2], [0, z + pane / 2]], 3.6, 3.9); return; }
        const lit = rnd(j * 7 + y + i) > 0.6; D.quad([0.1, y, z + pane / 2], [0.1, y, z - pane / 2], [0.1, y + h, z - pane / 2], [0.1, y + h, z + pane / 2], lit ? 0x545c5a : 0x2d373d, lit ? M.WINDOW : M.GLASS); for (let q = 0; q <= o.cols; q++) { const u = z - pane / 2 + (pane * q) / o.cols; D.quad([0.14, y, u + 0.07], [0.14, y, u - 0.07], [0.14, y + h, u - 0.07], [0.14, y + h, u + 0.07], FR); }
        for (let q = 0; q <= o.up; q++) { const v = y + (h * q) / o.up; D.quad([0.145, v - 0.05, z + pane / 2], [0.145, v - 0.05, z - pane / 2], [0.145, v + 0.05, z - pane / 2], [0.145, v + 0.05, z + pane / 2], FR); } if (r !== 1) D.box(0.16, y - 0.12, z, 0.2, 0.2, pane + 0.1, STONE, CUT, 'k');
      });
    }
  });
}
/** Upright board at a wall, readable from both ways of the street: letters one under the other. */
function upright(p: Place, z: number, y: number, text: string, css: string, ink: string) { const h = text.length * 0.86; p.draw.box(0.95, y, z, 1.1, h, 0.12, parseInt(css.slice(1), 16)); for (const s of [1, -1]) p.board(1.05, h - 0.1, (c, W, H) => { box(c, 0, 0, W, H, css); text.split('').forEach((t, q) => write(c, t, W / 2, (H * (q + 0.55)) / (text.length + 0.1), W * 0.6, (H / text.length) * 0.76, ink, { font: 'Georgia, serif', weight: 700 })); }, 0.95, y, z + s * 0.07, { a: (-s * Math.PI) / 2, key: text }); }

/** The Ludlow, 2032 N Clybourn: works of 1913 where machines for setting type were made, flats and shops since 2024. Red brick, wide windows in fours between piers with
 *  caps of stone, woven brick under the upper row. All walls are drawn after the photographs of the one towards the southeast. On the roof of the middle, between the two courts, stand the floor of flats
 *  and the smaller one of the restaurant that the permit of October 2023 names; where they stand is from the aerial photo of 2025, their dark metal and glass are a guess. */
const LUDLOW: XZ[] = [[-916.2, 140.9], [-912.5, 163.6], [-845.3, 229.2], [-816.3, 199.8], [-896.9, 121.3]];
export function ludlow(k: Kit) {
  loft(k, LUDLOW, { brick: 0x8e4a3e, stone: 0xcdc2a8, h: 13.4, rows: [[1, 2.6], [5.3, 2.45], [9.45, 2.45]], bay: 5.1, pier: 1.25, cols: 4, up: 2, caps: true, weave: 0x74392f, base: 0x7b4036, back: [1], doors: { 3: [5, 14], 2: [6] } });
  const p = k.wall(-816.3, 199.8, -896.9, 121.3); upright(p, 55.8, 8.6, 'LUDLOW', '#23312b', '#e6d9b0');
  const METAL = 0x3f4346, at = (r: XZ[]) => mine(p, r), roof: [XZ[], number, number][] = [[[[-885.6, 176.8], [-863.0, 154.8], [-875.8, 142.3], [-898.6, 165.2]], 13.3, 16.9], [[[-873.4, 162.4], [-866.4, 155.8], [-876.4, 146], [-883.4, 152.6]], 16.9, 20.9]];
  roof.forEach(([r, y0, y1], f) => { const q = at(r); volume(p, q, y0, y1, METAL, M.CORRUGATED, { parapet: 0.2, roof: 0xd2d0c8 }); each(p, q, (D, l, i) => { const n = Math.max(2, Math.round(l / 3.1)), w = l / n; for (let j = 0; j < n; j++) glaze(D, 0.05, y0 + 0.5, y1 - 0.7, -l / 2 + j * w + 0.35, -l / 2 + (j + 1) * w - 0.35, f ? 3 : 2, 1, { glass: 0x5a6b72, bar: 0x26282a, lit: f ? 0.9 : 0.45, seed: f * 9 + i + j }); D.box(0.15, y1 - 0.15, 0, 0.5, 0.3, l + 0.3, 0x26282a, G, 'k'); }); });
}
/** Southport Lofts, 2061 to 2071 N Southport: four storeys of purple brown brick from 1914, timber inside, large steel windows, the door in the blunt corner to the south. */
const SOUTHPORT: XZ[] = [[-1080.5, -1.7], [-1078.9, 67.1], [-1064.6, 81.2], [-1054.6, 71.4], [-1054.8, 53.7], [-1040.4, 54], [-1040.8, 36.7], [-1064.5, 37], [-1064.8, 28.6], [-1046.3, 28.3], [-1060.3, -2.1]];
export function southportLofts(k: Kit) {
  loft(k, SOUTHPORT, { brick: 0x7b5450, stone: 0xa59a92, h: 15.2, rows: [[1.3, 2.4], [4.95, 2.4], [8.6, 2.4], [12.2, 2.2]], bay: 5.2, pier: 1.05, cols: 4, up: 3, base: 0x3a3b3e, back: [4, 5, 6, 7, 8, 9, 10], doors: { 1: [1] } });
  const p = k.wall(-1078.9, 67.1, -1064.6, 81.2), D = p.draw; for (const [z, x, w, h] of [[-12, -9, 5, 3.2], [2, -14, 6, 4.5]]) D.box(x, 15 + h / 2, z, w, h, w * 1.2, 0x6f7073, M.CORRUGATED, 'b');
}
/** The last tannery of the city: dark clinker brick, window frames painted oxblood (both from the page), and a black board with the name. */
export function horween(k: Kit) { const p = k.wall(-1475.8, 168.3, -1464.7, 188.4); p.draw.box(0.12, 4.35, 0, 0.16, 0.95, 10.4, 0x17191b, M.BOARDS, 'k'); p.board(10.2, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#17191b'); write(c, 'HORWEEN LEATHER CO', w / 2, h * 0.54, w * 0.94, h * 0.74, '#efece2', { font: 'Overpass, Arial, sans-serif', weight: 700 }); }, 0.22, 4.35, 0); }

/** 1237 W Fullerton, Pappageorge Haymes 2007, after photographs: six storeys of glass between black slabs, and before them a frame of black steel that stands free on the sidewalk,
 *  carries a beam along the roof and a shade of wooden slats over the shops. */
const FULLERTON: XZ[] = [[-891.65, -574.12], [-890.82, -537.4], [-752.11, -540.5], [-752.93, -577.22]];
export function fullerton1237(k: Kit) {
  apron(k, FULLERTON, 5, 0xc3beb3); const p = k.wall(-752.93, -577.22, -891.65, -574.12), L = 138.75, BLACK = 0x232426, WOOD = 0x8a5230, X = -2.9, SLABS = [4.7, 8.4, 12.1, 15.8, 19.5, 23.3], ring = ring4(-36.4, X, -L / 2 + 0.2, L / 2 - 0.2);
  volume(p, ring, -1, 23.9, 0x3c474e, M.GLASS, { parapet: 0.5, roof: 0xa9a7a1 });
  each(p, ring, (D, l, i) => SLABS.forEach((y, f) => {
    const y0 = f ? SLABS[f - 1] + 0.4 : 0.1, wall = !f && i !== 2; D.box(0.14, y, 0, 0.4, 0.8, l + 0.4, BLACK, 0, 'k'); if (wall) { D.box(0.06, 2.1, 0, 0.2, 4.6, l, 0x6f5c55, CUT, 'kb'); return; }
    glaze(D, 0.05, y0, y - 0.4, -l / 2, l / 2, Math.round(l / (i === 2 ? 1.75 : 2.6)), 1, { glass: 0x506169, bar: 0xb9bfc2, lit: f ? 0.35 : 0.75, seed: f * 5 + i }); if (f) D.quad([0.12, y0 + 0.85, l / 2], [0.12, y0 + 0.85, -l / 2], [0.12, y0 + 0.93, -l / 2], [0.12, y0 + 0.93, l / 2], 0xb9bfc2);
  }));
  const D = p.draw, n = 17, step = (L - 0.8) / n; D.box(-0.35, 23.5, 0, 0.45, 0.7, L - 0.4, BLACK, G);
  for (let i = 0; i <= n; i++) { const z = -L / 2 + 0.4 + i * step; D.box(-0.35, 11.5, z, 0.42, 24, 0.42, BLACK, G, 'b'); p.post(-0.35, z, 0.26, -0.5, 24); D.box((X - 0.35) / 2, 23.5, z, 2.4, 0.4, 0.3, BLACK, G, 'fk'); if (i % 3 === 1) D.box((X - 0.35) / 2, 12.1, z, 2.4, 0.24, 0.2, BLACK, G, 'fk'); }
  p.frame(X, 0, 0); for (let i = 0; i < 26; i++) { const z = -L / 2 + 2.7 + i * 5.34; D.box(0.14, 14.3, z, 0.12, 18.4, 0.2, 0xb9bfc2, 0, 'ktb'); D.box(0.14, 2.3, z, 0.12, 4.4, 0.24, BLACK, 0, 'ktb'); if (i % 3 === 1) { D.box(0.12, 1.35, z + 2.6, 0.12, 2.7, 1.9, BLACK, 0, 'kb'); for (const s of [1, -1]) D.quad([0.2, 0.3, z + 2.6 + s * 0.45 + 0.34], [0.2, 0.3, z + 2.6 + s * 0.45 - 0.34], [0.2, 2.45, z + 2.6 + s * 0.45 - 0.34], [0.2, 2.45, z + 2.6 + s * 0.45 + 0.34], 0x5a6a70, M.WINDOW); } } p.frame(); // wide posts, which one still sees from across the street, and doors
  for (let i = 0; i < n * 3; i++) D.box((X - 0.35) / 2, 4.85, -L / 2 + 0.4 + (i + 0.5) * (step / 3), 2.3, 0.34, 0.12, WOOD, M.BOARDS, 'fk'); D.box(-0.35, 4.85, 0, 0.24, 0.4, L - 0.8, BLACK, G);
}
