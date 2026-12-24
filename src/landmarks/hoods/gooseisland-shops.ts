import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, glaze, volume, win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { ring4 } from './gooseisland-theatre';

/** Offices and shops between Fullerton and the canal that people know by one thing: white fins that wave along the river, a marquee, a painted wall, a bar with glass blocks. */
const CUT = M.CONCRETE, B = M.BRICK, G = M.GLOSS, IRON = 0x2a2c2e;

/** 1515 W Webster, SOM 2018, after photographs: two bars of glass, four storeys, with a glass hall between them, and round every floor a white fin whose edge swings out and in. */
export function webster1515(k: Kit) {
  const p = k.wall(-1419.5, -142.14, -1361.15, -56.43, 3.75), FLOORS = [4.3, 7.75, 11.2, 14.65], WHITE = 0xe8eaeb, UNDER = 0xa3a9ae, bars: [XZ[], number][] = [[ring4(-18.4, -1.5, -50.3, 50.3), 0], [ring4(-47.4, -30.4, -59.9, 40.8), 2.1]];
  const fin = (D: Shape, l: number, y: number, ph: number, long: boolean) => {
    const n = Math.max(6, Math.round(l / 2.6)), at = (i: number): [number, number] => { const t = i / n; return [1.5 - (long ? 1.15 : 0.6) * Math.sin(Math.PI * t) ** 2 * (0.55 + 0.45 * Math.sin(t * (long ? 11 : 5) + ph)), -l / 2 + l * t + (i ? (i === n ? 1.5 : 0) : -1.5)]; };
    for (let i = 0; i < n; i++) { const [d0, z0] = at(i), [d1, z1] = at(i + 1), e0 = i ? z0 : -l / 2, e1 = i + 1 < n ? z1 : l / 2; D.quad([d1, y - 0.12, z1], [d0, y - 0.12, z0], [d0, y + 0.22, z0], [d1, y + 0.22, z1], WHITE, G); D.quad([d1, y + 0.22, z1], [d0, y + 0.22, z0], [0, y + 0.5, e0], [0, y + 0.5, e1], WHITE, G); D.quad([0, y - 0.62, e1], [0, y - 0.62, e0], [d0, y - 0.12, z0], [d1, y - 0.12, z1], UNDER, G); }
  };
  bars.forEach(([ring, ph], b) => {
    volume(p, ring, -1.5, 14.9, 0x38444c, M.GLASS, { parapet: 0.1, roof: WHITE }); const s = ring.map(([x, z]): XZ => [x + (x > (b ? -39 : -10) ? -2 : 2), z + (z > 0 ? -2 : 2)]); flat(p.draw, s, 14.95, 0x87904f, M.MOWN);
    each(p, ring, (D, l, i) => { D.box(0.05, -0.2, 0, 0.12, 1.4, l, 0x83888b, CUT, 'k'); FLOORS.forEach((y, f) => { fin(D, l, y, ph + f * 1.9 + i, l > 40); glaze(D, 0.05, f ? FLOORS[f - 1] + 0.5 : 0.5, y - 0.6, -l / 2, l / 2, Math.round(l / 1.55), 1, { glass: 0x5b7079, bar: 0x8b959a, lit: 0.3, seed: b * 9 + f * 3 + i }); }); });
  });
  p.floor(-30.4, -60, -18.4, -47, 0.12, 0xb9b4a8, CUT, 1.8); p.floor(-30.4, 38.5, -18.4, 50, 0.12, 0xb9b4a8, CUT, 1.8);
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
