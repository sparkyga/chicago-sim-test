import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { chair as guard, LADDER } from '../beachhouse/sand';
import { onCourt } from '../volley/court';
import { repave } from '../ground';
import { sit } from '../shows/kit';
import { vacate } from './house';
import { box, clear, group, SERIF, warm, write, type Kit, type Place } from './kit';
import { basket, bicycle, crate, hoops, palm, party, plankBench, pot } from './outdoors';
import { pitched, type XZ } from './roofs';

/** Oak Street Beach: the café on the concrete at its south end, white and teal as on photos, with a terrace, palms that come for the summer and
 *  racks full of bikes; lifeguard chairs, umbrellas and rowing boats on the sand. The plan is the mapped one. */
type P3 = [number, number, number];

const BUILDING: XZ[] = [[2315.67, 2010.52], [2316.88, 2013.01], [2319.12, 2013.65], [2316.82, 2020.24], [2340.25, 2028.28], [2341.79, 2023.76], [2338.53, 2015.78], [2332.64, 2013.96], [2329.8, 2015.28], [2321.33, 2012.48], [2322.12, 2010.07], [2321.18, 2007.94], [2318.82, 2007.15], [2316.63, 2008.23]];
const QUAY: XZ[] = [[2303.4, 2019.6], [2326.5, 2029.4], [2338.4, 2033.6], [2372.8, 2041.5], [2400, 2044.1], [2414.2, 2044.1], [2452.9, 2049.2], [2501.5, 2061.5], [2539.4, 2089.4], [2543.3, 2086], [2528, 2072], [2497.6, 2048.7], [2440, 2026.2], [2386.9, 2013.3], [2365.7, 2007.2], [2350.7, 2001.8], [2321.5, 1987.8]];
/** Corner of the café toward the trail and the beach. Local +x runs along the trail, -z points at the lake. */
const HERE: XZ = [2316.82, 2020.24], TURN = -0.3306, FLOOR = 2.66;
/** A point of the café's plan in the world. */
export const oakAt = (x: number, z: number): XZ => { const c = Math.cos(TURN), s = Math.sin(TURN); return [HERE[0] + x * c + z * s, HERE[1] - x * s + z * c]; };
const at = (k: Kit) => k.at(HERE[0], HERE[1], TURN, FLOOR);

const TEAL = 0x64bdb1, DEEP = 0x479f95, WHITE = 0xf6f5ef, CLOTH = 0xfaf9f4, DARK = 0x33302b, WOOD = 0xb39a72, LAWN = 0x9d8b6c;
const PINK = [0xe0559a, 0xf08fbc, 0xc23b86], MIXED = [0xd8432f, 0xf2c83a, 0xe0559a, 0xf4f1e8, 0x8a4fb0];
/** The octagonal deck: middle, half its width from corner to corner, height of the floor. */
const DECK = { x: -1.2, z: -10.2, r: 3.6, y: 0.62 };
/** The fence round the terrace, and its two openings. */
const FENCE: XZ[] = [[-0.6, -13.9], [-0.7, -20.6], [26.4, -19.2], [67.4, -17.6], [67.4, -7.6], [56.7, -8], [56.4, -0.3], [49.6, 0.6], [25.2, 0.1]], GATE: XZ = [11, -20], BACK: XZ = [33, 0.3];

/** Upright boards with battens from a to b, seen from the right-hand side of that way. */
function battens(p: Place, a: XZ, b: XZ, y0: number, y1: number) {
  const D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.3)); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
  D.quad([0, y0, l / 2], [0, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2], TEAL); for (let i = 0; i <= n; i++) D.box(0.015, (y0 + y1) / 2, -l / 2 + (l * i) / n, 0.03, y1 - y0, 0.055, DEEP, 0, 'ktb'); p.frame();
}
/** White panels above them, with a teal rail between. */
function panels(p: Place, a: XZ, b: XZ, y0: number, y1: number) {
  const D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.25)); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
  D.quad([0, y0, l / 2], [0, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2], WHITE); for (let i = 0; i <= n; i++) D.box(0.01, (y0 + y1) / 2, -l / 2 + (l * i) / n, 0.02, y1 - y0, 0.06, 0xdedbd0, 0, 'ktb'); D.box(0.03, y0, 0, 0.08, 0.1, l + 0.04, TEAL, 0, 'k'); p.frame();
}

/** White strips crossed over a dark skirt. `q` gives a point of the side by radius, height and place along it from 0 to 1. */
const strips = (p: Place, r: number, l: number) => (q: (r: number, y: number, t: number) => P3, y0: number, y1: number) => {
  const h = y1 - y0, gap = 0.17, w = 0.045 / l; for (const e of [1, -1]) for (let s = -h; s < l; s += gap) { const a = Math.max(0, s), b = Math.min(l, s + h), ya = a - s, yb = b - s; if (b - a < 0.05) continue; const u = (y: number) => (e > 0 ? y0 + y : y1 - y), A = q(r, u(ya), a / l), B = q(r, u(yb), b / l), A2 = q(r, u(ya), Math.min(1, a / l + w)), B2 = q(r, u(yb), Math.min(1, b / l + w)); p.draw.quad(A, A2, B2, B, 0xf4f2ea, 0, true); }
};

/** Post and rail in teal, waist high. Solid. */
function rails(p: Place, line: XZ[], open: XZ[], h = 0.98) {
  const D = p.draw, gap = (x: number, z: number, w: number) => open.some((o) => Math.hypot(x - o[0], z - o[1]) < w);
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.95)), v = (t: number): P3 => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, p.under(x, z), z]; };
    for (let j = 0; j < n + (i + 2 === line.length ? 1 : 0); j++) {
      const a = v(j / n); if (!gap(a[0], a[2], 0.9)) { D.box(a[0], a[1] + h / 2, a[2], 0.13, h + 0.24, 0.13, TEAL, 0, 'b'); D.box(a[0], a[1] + h + 0.14, a[2], 0.18, 0.05, 0.18, DEEP); }
      if (j === n) break; const b = v((j + 1) / n); if (gap((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 1.25)) continue;
      for (const y of [0.42, 0.84]) D.beam([a[0], a[1] + y, a[2]], [b[0], b[1] + y, b[2]], 0.08, TEAL); p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h);
    }
  }
}

/** White roof on teal posts: a gable along x, or a hipped one. */
function canopy(p: Place, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, nx: number, hip = 0) {
  const D = p.draw, zm = (z0 + z1) / 2, half = Math.abs(z1 - z0) / 2 + 0.4, y = (x: number, z: number) => p.under(x, z);
  pitched(D, [x0, zm], [x1, zm], half - 0.1, y0, y1, CLOTH, 0, { hipA: hip, hipB: hip, wall: CLOTH, over: 0.35 });
  for (let i = 0; i <= nx; i++) for (const z of [z0, z1]) { const x = x0 + ((x1 - x0) * i) / nx, g = y(x, z); D.box(x, (g + y0) / 2, z, 0.16, y0 - g + 0.1, 0.16, TEAL, 0, 'b'); p.post(x, z, 0.12, g - 0.2, y0); if (i < nx) D.box(x + (x1 - x0) / nx / 2, y0 - 0.02, z, (x1 - x0) / nx, 0.2, 0.12, TEAL); }
  for (const x of [x0, x1]) { D.box(x, y0 - 0.02, zm, 0.12, 0.2, Math.abs(z1 - z0), TEAL); if (!hip) for (const s of [1, -1]) D.beam([x + (x === x0 ? -0.3 : 0.3), y0 - 0.1, zm + s * (half + 0.24)], [x + (x === x0 ? -0.3 : 0.3), y1 + 0.03, zm], 0.16, TEAL); }
  p.block([[x0 - 0.2, zm - half], [x1 + 0.2, zm - half], [x1 + 0.2, zm + half], [x0 - 0.2, zm + half]], y0 - 0.05, y0 + (y1 - y0) * 0.55);
}

/** What the panels toward the trail show, painted by whoever had time. */
function mural(c: CanvasRenderingContext2D, w: number, h: number) {
  const n = 14, u = w / n, K = ['#e7b93b', '#5d86a8', '#c9d3cf', '#c0523a', '#77a78f', '#e9dcb8', '#3f7f8c'], pale = '#f4f1e6'; box(c, 0, 0, w, h, pale);
  for (let i = 0; i < n; i++) {
    const x = i * u + 5, y = 5, W = u - 10, H = h - 10, k = i % 7, cx = x + W / 2, cy = y + H / 2; c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); box(c, x, y, W, H, K[(i * 3) % 7]); c.fillStyle = K[(i * 3 + 2) % 7]; c.strokeStyle = pale; c.lineWidth = h * 0.05;
    const disc = (a: number, b: number, r: number, f = 0, t = 7) => { c.beginPath(); c.arc(a, b, r, f, t); c.fill(); }, shape = (...v: number[]) => { c.beginPath(); for (let q = 0; q < v.length; q += 2) c.lineTo(v[q], v[q + 1]); c.fill(); };
    if (k === 0) { disc(cx, cy, H * 0.24); for (let q = 0; q < 10; q++) { const a = q * 0.628; c.beginPath(); c.moveTo(cx + Math.cos(a) * H * 0.3, cy + Math.sin(a) * H * 0.3); c.lineTo(cx + Math.cos(a) * H * 0.41, cy + Math.sin(a) * H * 0.41); c.stroke(); } }
    else if (k === 1) for (let q = 0; q < 4; q++) { c.beginPath(); for (let v = 0; v <= 24; v++) c.lineTo(x + (W * v) / 24, y + H * (0.25 + q * 0.18) + Math.sin(v * 0.9 + q) * H * 0.05); c.stroke(); }
    else if (k === 2) { shape(cx - H * 0.05, y + H * 0.12, cx - H * 0.05, y + H * 0.68, cx - H * 0.38, y + H * 0.68); shape(cx + H * 0.03, y + H * 0.22, cx + H * 0.3, y + H * 0.68, cx + H * 0.03, y + H * 0.68); box(c, cx - H * 0.4, y + H * 0.73, H * 0.75, H * 0.09, pale); }
    else if (k === 3) { c.beginPath(); c.ellipse(cx, cy, H * 0.34, H * 0.17, 0, 0, 7); c.fill(); shape(cx + H * 0.28, cy, cx + H * 0.5, cy - H * 0.18, cx + H * 0.5, cy + H * 0.18); c.fillStyle = pale; disc(cx - H * 0.2, cy - H * 0.04, H * 0.04); }
    else if (k === 4) for (let q = 0; q < 6; q++) box(c, x + (W * q) / 6, y, W / 12, H, q % 2 ? pale : K[(i * 3 + 2) % 7]);
    else if (k === 5) { disc(cx, cy + H * 0.05, H * 0.34, Math.PI, 0); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, y + H * 0.86); c.stroke(); }
    else shape(...Array.from({ length: 10 }, (_, q) => { const a = q * 0.628 - 1.57, r = H * (q % 2 ? 0.15 : 0.36); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }).flat());
    c.restore();
  }
}

/** The café itself: the long bar, the octagon and the roofs on the terrace, all year. In winter it is boarded up. */
export function cafe(k: Kit) {
  const p = at(k), D = p.draw, T = p.thin, open = warm(), L = 25, W = 7, E = 2.72, R = 4.25;
  p.floor(-0.25, -W - 4.1, L + 0.25, 0.15, 0, LAWN, M.BOARDS, 0.8);
  // The long bar. Toward the trail boards and painted panels, at the end toward the beach a window for people in swimsuits.
  battens(p, [0, 0], [L, 0], -0.7, 1.16); panels(p, [0, 0], [L, 0], 1.2, E); p.board(L - 0.4, 1.22, mural, L / 2, 1.96, 0.035, { a: -Math.PI / 2, px: 46 });
  battens(p, [L, 0], [L, -W], -0.7, 1.16); panels(p, [L, 0], [L, -W], 1.2, E); battens(p, [0, -W], [0, 0], -0.7, 1.0); panels(p, [0, -W], [0, -5.4], 1.04, E); panels(p, [0, -1.7], [0, 0], 1.04, E); panels(p, [0, -5.4], [0, -1.7], 2.28, E);
  D.box(L + 0.03, 1.0, -3.4, 0.06, 2.06, 0.95, DEEP); D.box(L + 0.07, 1.05, -3.05, 0.05, 0.12, 0.05, 0xd8d4c8);
  for (const [x, z] of [[0, 0], [0, -W], [L, 0], [L, -W], [0, -5.4], [0, -1.7]]) D.box(x, E / 2 - 0.3, z, 0.16, E + 0.6, 0.16, TEAL, 0, 'tb');
  // The gable, its round sign, the roof with ribs.
  for (const x of [0, L]) { const s = x ? 1 : -1; D.quad([x, E, 0], [x, E, -W], [x, R - 0.1, -W / 2], [x, R - 0.1, -W / 2], WHITE, 0, true); for (const e of [1, -1]) D.beam([x + s * 0.32, E - 0.18, -W / 2 + e * (W / 2 + 0.42)], [x + s * 0.32, R + 0.02, -W / 2], 0.19, TEAL); D.box(x + s * 0.03, E, -W / 2, 0.08, 0.14, W, TEAL); }
  p.board(1.15, 1.15, (c, w) => { c.fillStyle = '#e9c23f'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.49, 0, 7); c.fill(); c.fillStyle = '#2f7f78'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.45, 0, 7); c.fill(); write(c, 'WHISPERS', w / 2, w * 0.38, w * 0.7, w * 0.17, '#f7f4e8', { lit: true }); write(c, 'OAK STREET BEACH', w / 2, w * 0.56, w * 0.74, w * 0.1, '#f7f4e8', { lit: true }); c.strokeStyle = '#8fd0e0'; c.lineWidth = w * 0.03; for (const q of [0.7, 0.77]) { c.beginPath(); for (let v = 0; v <= 20; v++) c.lineTo(w * (0.28 + v * 0.022), w * q + Math.sin(v) * w * 0.016); c.stroke(); } }, -0.07, 3.36, -W / 2, { a: Math.PI, px: 200, cut: true });
  pitched(D, [-0.1, -W / 2], [L + 0.1, -W / 2], W / 2 + 0.05, E, R, CLOTH, 0, { wall: WHITE, over: 0.42 });
  for (let i = 0; i <= 8; i++) { const x = (L * i) / 8; for (const s of [1, -1]) D.beam([x, E - 0.12, -W / 2 + s * (W / 2 + 0.46)], [x, R + 0.05, -W / 2], 0.1, TEAL); } D.box(L / 2, R + 0.05, -W / 2, L + 0.9, 0.1, 0.24, TEAL); for (const s of [1, -1]) D.box(L / 2, E - 0.17, -W / 2 + s * (W / 2 + 0.47), L + 0.8, 0.16, 0.07, TEAL);
  p.block([[0, -W], [L, -W], [L, 0], [0, 0]], -0.8, E); p.slopes([0, -W / 2], [L, -W / 2], W / 2, E, R);
  D.box(16.5, 4.35, -2.4, 1.5, 0.7, 1.2, 0xb9bcb8, M.LOUVER);
  // Window at the end: a counter, an awning on two props, a menu.
  if (open) {
    D.quad([0.9, 1.0, -1.7], [0.9, 1.0, -5.4], [0.9, 2.3, -5.4], [0.9, 2.3, -1.7], 0x6b5a44, M.BOARDS, true); D.quad([0, 2.27, -5.4], [0.9, 2.27, -5.4], [0.9, 2.27, -1.7], [0, 2.27, -1.7], DARK, 0, true); D.quad([0, 1.0, -5.4], [0.9, 1.0, -5.4], [0.9, 1.0, -1.7], [0, 1.0, -1.7], DARK, 0, true); for (const z of [-5.4, -1.7]) D.quad([0, 1, z], [0.9, 1, z], [0.9, 2.3, z], [0, 2.3, z], DARK, 0, true);
    for (let i = 0; i < 9; i++) D.box(0.78, 1.55, -5 + i * 0.36, 0.1, 0.24, 0.1, [0xd8432f, 0xf2c83a, 0x3f8f5b, 0xe08bab][i % 4], M.GLOSS); D.ball(0.5, 2.12, -3.5, 0.09, 0.09, 0.09, 6, 0xffe6b4, M.LAMP);
    for (let i = 0; i < 3; i++) { const z = -5.45 + i * 1.27; T.quad([-0.02, 2.42, z + 1.22], [-1.35, 2.02, z + 1.22], [-1.35, 2.02, z], [-0.02, 2.42, z], TEAL, M.CORRUGATED); } for (const z of [-5.4, -1.7]) D.beam([-0.02, 1.55, z], [-1.28, 2.02, z], 0.06, DEEP);
    p.board(1.0, 1.1, (c, w, h) => { box(c, 0, 0, w, h, '#2d3331'); write(c, 'TO THE SAND', w / 2, h * 0.13, w * 0.86, h * 0.11, '#f2c83a'); ['Lemonade', 'Hot dog', 'Sweet corn', 'Ice pop'].forEach((t, i) => { write(c, t, w * 0.34, h * (0.33 + i * 0.13), w * 0.54, h * 0.08, '#f1ede0', { weight: 600 }); write(c, ['4', '6', '5', '3'][i], w * 0.86, h * (0.33 + i * 0.13), w * 0.16, h * 0.08, '#f1ede0', { weight: 600 }); }); write(c, 'Shake off the sand first', w / 2, h * 0.9, w * 0.86, h * 0.07, '#8fd0c8', { weight: 600 }); }, -0.06, 1.74, -0.85, { a: Math.PI, px: 170 });
  } else D.quad([-0.02, 1.0, -5.4], [-0.02, 1.0, -1.7], [-0.02, 2.3, -1.7], [-0.02, 2.3, -5.4], 0xd8d2c0, M.BOARDS, true);
  D.box(-0.2, 1.02, -3.55, 0.6, 0.07, 3.95, WOOD, M.BOARDS);
  // The side toward the lake: posts, a counter, shelves behind it, and a pergola with cloth.
  const x0 = 4.6, x1 = 20.4, n = 6, u = (x1 - x0) / n; panels(p, [L, -W], [x1, -W], 1.2, E); battens(p, [L, -W], [x1, -W], -0.6, 1.16); panels(p, [x0, -W], [0, -W], 1.2, E); battens(p, [x0, -W], [0, -W], -0.6, 1.16); battens(p, [x1, -W], [x0, -W], -0.6, 1.02);
  D.box((x0 + x1) / 2, 1.07, -W - 0.12, x1 - x0, 0.08, 0.78, WOOD, M.BOARDS); D.box((x0 + x1) / 2, E - 0.1, -W, x1 - x0, 0.22, 0.14, TEAL);
  if (open) {
    D.quad([x0, 1.0, -4.6], [x1, 1.0, -4.6], [x1, E, -4.6], [x0, E, -4.6], 0x7a6a52, M.BOARDS, true); for (const x of [x0, x1]) D.quad([x, 1, -W], [x, 1, -4.6], [x, E, -4.6], [x, E, -W], WHITE, 0, true); D.quad([x0, 1.0, -W], [x1, 1.0, -W], [x1, 1.0, -4.6], [x0, 1.0, -4.6], DARK, 0, true);
    for (const y of [1.5, 1.95]) { D.box((x0 + x1) / 2, y, -4.75, x1 - x0 - 0.6, 0.05, 0.26, WOOD, M.BOARDS); for (let i = 0; i < 44; i++) { if ((i * 7 + y * 20) % 9 < 1) continue; const x = x0 + 0.6 + i * 0.335; D.box(x, y + 0.15, -4.75, 0.075, 0.24, 0.075, [0x3f8f5b, 0xd8a13a, 0x8fcbe8, 0xf4f1e8, 0xa23c1f, 0x6d4a86][(i * 5) % 6], M.GLOSS); } }
    p.board(3, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#2f7f78'); write(c, 'WHISPERS AT OAK STREET BEACH', w / 2, h / 2, w * 0.92, h * 0.6, '#f7f4e8', { lit: true }); }, (x0 + x1) / 2, 2.44, -4.66, { a: Math.PI / 2, px: 90 });
    for (let i = 0; i < 5; i++) D.ball(x0 + 1.6 + i * 3.2, 2.3, -6.2, 0.11, 0.1, 0.11, 7, 0xffe6b4, M.LAMP);
  } else for (let i = 0; i < n; i++) D.box(x0 + u * (i + 0.5), 1.85, -W + 0.02, u - 0.1, 1.55, 0.06, 0xd8d2c0, M.LOUVER);
  for (let i = 0; i <= n; i++) {
    const x = x0 + u * i, g = p.under(x, -W - 4); D.box(x, E / 2, -W, 0.15, E, 0.15, TEAL, 0, 'tb'); D.box(x, (g + 2.5) / 2, -W - 3.9, 0.15, 2.5 - g + 0.1, 0.15, TEAL, 0, 'b'); p.post(x, -W - 3.9, 0.12, g - 0.2, 2.5); D.beam([x, 2.72, -W + 0.1], [x, 2.46, -W - 4.35], 0.13, TEAL);
    if (i < n && open) T.quad([x + 0.08, 2.76, -W], [x + u - 0.08, 2.76, -W], [x + u - 0.08, 2.5, -W - 4.2], [x + 0.08, 2.5, -W - 4.2], CLOTH); if (i < n && open && i % 2 === 0) basket(p, x + u / 2, 1.72, -W - 3.9, i % 4 ? MIXED : PINK, i + 3);
  }
  for (const z of [-W - 3.9, -W - 2]) D.box((x0 + x1) / 2, z < -W - 3 ? 2.42 : 2.55, z, x1 - x0 + 0.5, 0.16, 0.1, TEAL);

  // The octagon: a deck with a skirt of lattice, white balusters between teal posts, and a tent of eight sheets.
  const o = DECK, ang = (i: number) => ((i + 0.5) / 8) * Math.PI * 2, v = (i: number, r: number, y: number): P3 => [o.x + Math.cos(ang(i)) * r, y, o.z - Math.sin(ang(i)) * r], ring = (r: number) => Array.from({ length: 8 }, (_, i): XZ => { const q = v(i, r, 0); return [q[0], q[2]]; }), low = Math.min(...ring(o.r).map(([x, z]) => p.under(x, z))) - 0.05, eave = o.y + 2.5, lattice = strips(p, o.r + 0.01, 2 * o.r * Math.sin(Math.PI / 8));
  for (let i = 0; i < 8; i++) {
    const j = i + 1, a = v(i, o.r, 0), b = v(j, o.r, 0), way = i === 7, m: P3 = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], q = (r: number, y: number, t: number): P3 => { const s = v(i, r, y), e = v(j, r, y); return [s[0] + (e[0] - s[0]) * t, y, s[2] + (e[2] - s[2]) * t]; };
    D.quad([o.x, o.y, o.z], [o.x, o.y, o.z], v(i, o.r, o.y), v(j, o.r, o.y), 0xb3a58c, M.BOARDS, true);
    D.quad(v(i, o.r - 0.08, low), v(j, o.r - 0.08, low), v(j, o.r - 0.08, o.y), v(i, o.r - 0.08, o.y), 0x4a5a55, 0, true); lattice(q, low, o.y - 0.1); D.beam(v(i, o.r, o.y - 0.06), v(j, o.r, o.y - 0.06), 0.17, TEAL);
    D.box(a[0], (low + eave) / 2, a[2], 0.18, eave - low, 0.18, TEAL, 0, 'tb'); p.post(a[0], a[2], 0.13, low, eave);
    if (!way) { for (const y of [0.1, 0.98]) D.beam(v(i, o.r, o.y + y), v(j, o.r, o.y + y), y > 0.5 ? 0.11 : 0.07, TEAL); for (let e = 1; e < 17; e++) { const c = q(o.r, o.y + 0.1, e / 17), d = q(o.r, o.y + 0.96, e / 17); D.beam(c, d, 0.04, 0xf4f2ea); } p.fence(a[0], a[2], b[0], b[2], low, o.y + 1.02); }
    T.quad(v(i, o.r + 0.75, eave - 0.05), v(j, o.r + 0.75, eave - 0.05), v(j, 0.28, eave + 1.62), v(i, 0.28, eave + 1.62), CLOTH); D.beam(v(i, o.r + 0.8, eave - 0.03), v(i, 0.25, eave + 1.68), 0.13, TEAL); D.beam(v(i, o.r + 0.75, eave - 0.1), v(j, o.r + 0.75, eave - 0.1), 0.2, TEAL); D.beam(v(i, o.r, eave - 0.1), v(j, o.r, eave - 0.1), 0.13, TEAL);
    if (open) basket(p, m[0], o.y + 1.62, m[2], i % 2 ? PINK : MIXED, i + 20);
  }
  D.cyl(o.x, o.z, eave + 1.55, eave + 1.85, 0.36, 0.12, 8, TEAL); D.ball(o.x, eave + 1.95, o.z, 0.12, 0.12, 0.12, 7, TEAL); if (open) D.ball(o.x, eave + 0.5, o.z, 0.16, 0.16, 0.16, 7, 0xffe6b4, M.LAMP);
  p.floors.poly(ring(o.r).map(([x, z]): XZ => { const [X, , Z] = p.world(x, 0, z); return [X, Z]; }), p.y + o.y, 0.3, C.BOARDWALK); p.block(ring(o.r - 0.1), low - 0.4, o.y - 0.05); p.block(ring(o.r + 0.6), eave - 0.12, eave + 0.3); p.block(ring(2), eave, eave + 1.2);
  { const x = o.x + o.r * Math.cos(Math.PI / 8), g = p.under(x + 1.3, o.z); p.stairs(x - 0.02, o.y, o.z, x + 1.15, Math.max(g, 0), o.z, 1.9, 0xb3a58c, M.BOARDS, C.BOARDWALK); }

  // Two more roofs on the terrace, one square, one long with a bar under it.
  canopy(p, 23.6, 30.4, -18.4, -12.4, 2.55, 4.15, 2, 3); canopy(p, 37.6, 49.6, -15.6, -7.4, 2.75, 3.75, 3);
  const bar = p.under(43.6, -9); p.box(43.6, bar + 0.5, -9, 9.6, 1.1, 0.6, TEAL, 0, 'b'); D.box(43.6, bar + 1.08, -9.05, 9.9, 0.07, 0.86, WOOD, M.BOARDS); battens(p, [48.4, -9.31], [38.8, -9.31], bar, bar + 1.02); p.box(43.6, bar + 0.75, -7.6, 9.6, 1.6, 0.35, WHITE, 0, 'b'); if (open) for (let i = 0; i < 26; i++) D.box(39.2 + i * 0.35, bar + 1.68, -7.6, 0.08, 0.25, 0.08, [0x3f8f5b, 0xd8a13a, 0x8fcbe8, 0xa23c1f, 0xf4f1e8][(i * 3) % 5], M.GLOSS);

  // The fence, and a wooden gate toward the sand.
  rails(p, FENCE, [GATE, BACK]);
  const [gx, gz] = GATE, gg = p.under(gx, gz); for (const s of [1, -1]) { p.box(gx + s * 1.35, gg + 1.5, gz, 0.22, 3.2, 0.22, 0x8a6f4c, M.BOARDS, 'b'); D.beam([gx + s * 1.3, gg + 2.35, gz], [gx + s * 0.7, gg + 2.9, gz], 0.12, 0x8a6f4c, M.BOARDS); } D.box(gx, gg + 3.05, gz, 3.6, 0.24, 0.28, 0x8a6f4c, M.BOARDS); D.box(gx, gg + 2.62, gz, 2.5, 0.52, 0.06, 0x2f7f78);
  p.board(2.4, 0.44, (c, w, h) => { box(c, 0, 0, w, h, '#2f7f78'); write(c, open ? 'WHISPERS AT OAK STREET BEACH' : 'BACK WHEN IT IS WARM', w / 2, h / 2, w * 0.92, h * 0.6, '#f7f4e8', { font: SERIF, weight: 700, lit: true }); }, gx, gg + 2.62, gz - 0.04, { a: Math.PI / 2, px: 110 });
}

/** What stands on and around the terrace from spring to autumn. */
export function terrace(k: Kit) {
  const p = at(k), D = p.draw, open = warm(), y = (x: number, z: number) => p.under(x, z), rackA = p.local(2303.6, 0, 2018.0), rackB = p.local(2312.9, 0, 2002.3);
  const loops = hoops(p, rackA[0], rackA[2], rackB[0], rackB[2], 1.15); D.beam([rackA[0], y(rackA[0], rackA[2]) + 0.03, rackA[2]], [rackB[0], y(rackB[0], rackB[2]) + 0.03, rackB[2]], 0.09, 0x22262a);
  loops.forEach(([x, h, z], i) => { if (open ? (i * 5) % 11 > 6 : i !== 3) return; bicycle(p, x + 0.12, h, z + 0.1, Math.atan2(-(rackB[2] - rackA[2]), rackB[0] - rackA[0]) + 0.9 + (i % 3) * 0.05, [0x3f8fd0, 0xc0392b, 0x2b3338, 0xf2b84b, 0x3f8f5b, 0x8f9498][i % 6], 0.08); });
  // Bins toward the trail, blue like everywhere along it.
  for (const [x, a] of [[60.2, 0.05], [62.6, -0.08]]) { const g = y(x, 1.6); p.frame(x, g, 1.6, a); D.quad([-1, 0.15, 0.6], [1, 0.15, 0.6], [1, 1.25, 0.85], [-1, 1.25, 0.85], 0x274f9a); D.quad([1, 0.15, -0.6], [-1, 0.15, -0.6], [-1, 1.35, -0.75], [1, 1.35, -0.75], 0x274f9a); for (const s of [1, -1]) D.quad([s, 0.15, 0.6], [s, 0.15, -0.6], [s, 1.35, -0.75], [s, 1.25, 0.85], 0x21458a, 0, true); D.quad([-1.02, 1.28, 0.9], [1.02, 1.28, 0.9], [1.02, 1.4, -0.8], [-1.02, 1.4, -0.8], 0x24282b, 0, true); p.bump(-1, 1, -0.8, 0.88, -0.2, 1.35); p.frame(); }
  // Benches along the outside of the fence.
  for (const x of [1.6, 4.6, 7.6, 14.6, 17.6, 20.6]) plankBench(p, x, -21.05 + (x + 0.7) * 0.052, -0.05, 2.5);
  const boxes: [number, number, number, number][] = [[-6.6, -2.6, 4.3, 1], [-7.6, -13.2, 4.9, 2], [-4.6, -23.4, 4.1, 3], [8.6, -22.4, 3.7, 4], [13.4, -22.2, 3.9, 5], [25, -21.6, 4.6, 6], [32.1, -10.9, 3.6, 7], [35.2, -4.6, 4.4, 8], [33.8, -18, 3.8, 9], [53.4, -4.2, 4.2, 10]];
  for (const [x, z, h, s] of boxes) { const g = y(x, z), w = s % 3 ? 1.5 : 1.15, t = crate(p, x, g, z, w, 0.78); if (open) { palm(p, x, t, z, h - 0.6, s); for (const [a, b] of [[0.45, 0.4], [-0.42, -0.45]]) D.ball(x + a, t + 0.1, z + b, 0.25, 0.24, 0.25, 6, 0x5f9a42, M.FOLIAGE); } }
  if (!open) return;
  for (const [x, z, s] of [[-2.4, -15.4, 1], [9.2, -20.9, 2], [12.9, -20.8, 3], [-1.9, -5.9, 4], [31.4, 1.2, 5], [34.7, 1.3, 6]]) pot(p, x, y(x, z), z, 0.34, 0x2f63b0, s % 2 ? MIXED : PINK, s);
  // Tables: white cloths, white chairs, yellow umbrellas.
  const T: [number, number][] = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) T.push([4.4 + i * 3.3 + (j ? 0.5 : 0), -17.6 + j * 3.2]); for (const z of [-17, -13.6, -10.4, -6.8, -3.4]) T.push([33.8 + (z > -8 ? 5.6 : 0), z]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) T.push([53 + i * 3.6, -15.4 + j * 2.9]); for (const x of [25.4, 28.6]) for (const z of [-16.9, -13.9]) T.push([x, z]);
  T.forEach(([x, z], i) => { if (Math.hypot(x - GATE[0], z - GATE[1]) < 2.9 || (x > 34 && z > -8 && x < 38)) return; const roof = x > 23 && x < 31; party(p, x, y(x, z), z, { chairs: i % 5 === 2 ? 3 : 4, turn: i * 0.9, shade: roof || i % 3 === 1 ? undefined : i % 4 === 0 ? TEAL : 0xf0c23c, open: i % 7 !== 3 }); });
  for (const [x, z] of [[-2.4, -11.6], [-1.6, -8.7]]) party(p, x, DECK.y, z, { chairs: 3, turn: x });
  // Stools at both bars.
  const stool = (x: number, h: number, z: number) => { D.cyl(x, z, h + 0.7, h + 0.75, 0.17, 0.17, 9, TEAL); D.box(x, h + 0.36, z, 0.05, 0.7, 0.05, 0x8b9195, 0, 'tb'); D.cyl(x, z, h, h + 0.03, 0.2, 0.18, 9, 0x8b9195); p.post(x, z, 0.17, h - 0.2, h + 0.75); };
  for (let i = 0; i < 16; i++) if (i % 5 !== 4) stool(5.4 + i * 0.98, 0, -7.85); for (let i = 0; i < 9; i++) stool(39.6 + i * 1.0, y(39.6 + i, -9.8), -9.85);
  // Lines of small lamps from roof to roof.
  const line = (a: P3, b: P3, sag: number) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(l / 0.85), q = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < n; i++) { D.beam(q(i / n), q((i + 1) / n), 0.014, 0x2b2f31); const c = q((i + 0.5) / n); D.box(c[0], c[1] - 0.06, c[2], 0.07, 0.1, 0.07, 0xffe2a4, M.LAMP); } };
  line([2.6, 3.0, -10.2], [23.6, 2.6, -15.4], 0.5); line([30.4, 2.6, -15.4], [37.6, 2.8, -11.5], 0.3); line([20.4, 2.6, -10.9], [37.6, 2.8, -8], 0.5); line([49.6, 2.8, -11.5], [67.3, 2.2, -17], 0.6); line([49.6, 2.8, -8], [67.3, 2.2, -8], 0.6);
}

/** Lifeguard chairs on the sand: x, z, turn toward the lake. */
const GUARDS: [number, number, number][] = [[2254, 1853, 0.75], [2301, 1905, 0.55]];

/** Umbrellas, towels, chairs and boats on the sand, in season. */
export function sand(k: Kit) {
  if (!warm()) return;
  const W = k.g.world, isle = W.classAt(2250, 1891), on = (x: number, z: number, r = 4) => { k.look(x, z); return [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => W.classAt(x + a, z + b) === isle); };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Umbrellas lean a little, towels lie with their feet to the water and follow the sand.
  const K = [0xd8443a, 0x2f86c5, 0xf2c93a, 0x3f9d6b, 0xe07fae, 0x6d4a86], q = k.at(k.x, k.z, 0, k.y), D = q.draw, T = q.thin, spots: XZ[] = [];
  for (let i = 0; i < 600 && spots.length < 24; i++) {
    const x = 2188 + rnd() * 140, z = 1800 + rnd() * 175; if (!on(x, z) || onCourt(x, z) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 9) || GUARDS.some(([a, b]) => Math.hypot(a - x, b - z) < 12) || Math.hypot(x - 2250, z - 1891) < 6) continue;
    spots.push([x, z]); const n = spots.length, c = K[n % 6], a = 0.75 + (rnd() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a), X = x - k.x, Z = z - k.z, y = (u: number, v: number) => W.surface(u, v).y - k.y, g = y(x, z), tilt = 0.3, w = (u: number, v: number, h: number): P3 => [X + u * ca + v * sa, g + h, Z - u * sa + v * ca];
    if (n % 4) { D.beam(w(0, 0, -0.2), w(tilt, 0, 2.3), 0.045, 0xe9e4d6); q.post(X, Z, 0.07, g - 0.2, g + 2.2); for (let e = 0; e < 8; e++) { const v = (t: number, r: number, h: number): P3 => w(tilt * 0.9 + Math.cos(t) * r, Math.sin(t) * r, h - Math.cos(t) * r * 0.13), s = (e / 8) * 6.2832, f = ((e + 1) / 8) * 6.2832, m = e % 2 ? 0xf6f3ea : c; T.quad(v(f, 1.2, 1.98), v(s, 1.2, 1.98), v(s, 0.02, 2.4), v(f, 0.02, 2.4), m, M.FABRIC); T.quad(v(f, 1.2, 1.84), v(s, 1.2, 1.84), v(s, 1.2, 1.98), v(f, 1.2, 1.98), m, M.FABRIC); } }
    for (const s of n % 3 ? [0.95, -0.8] : [0.95]) { const t = K[(n * 3 + (s > 0 ? 1 : 4)) % 6]; for (let i = 0; i < 5; i++) { const v = (u: number, e: number): P3 => { const px = X + u * ca + e * sa, pz = Z - u * sa + e * ca; return [px, y(px + k.x, pz + k.z) + 0.035, pz]; }, u0 = -0.6 + i * 0.38; D.quad(v(u0, s + 0.42), v(u0 + 0.38, s + 0.42), v(u0 + 0.38, s - 0.42), v(u0, s - 0.42), i % 2 ? 0xf6f3ea : t, M.FABRIC); } }
    if (n % 3 === 0) { const b = w(-0.5, 0.2, 0.16); D.box(b[0], b[1], b[2], 0.46, 0.32, 0.32, 0x3f8fd0); D.box(b[0], b[1] + 0.18, b[2], 0.48, 0.06, 0.34, 0xf7f5ee); }
  }
  for (const [x, z, a] of GUARDS) if (on(x, z, 2)) guard(q, x - k.x, W.surface(x, z).y - k.y, z - k.z, a);
  // White rowing boats laid out like a flower beside the first chair, and crates with the gear.
  const [bx, bz] = [2246, 1861];
  if (on(bx, bz, 5)) for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, x = bx + Math.cos(a) * 2.9 - k.x, z = bz - Math.sin(a) * 2.9 - k.z, p = k.at(x + k.x, z + k.z, a); p.draw.tube([[-1.75, 0.32, 0], [-1.4, 0.3, 0], [-0.4, 0.26, 0], [0.7, 0.27, 0], [1.4, 0.36, 0], [1.9, 0.5, 0]], [[0.42, 0.24], [0.56, 0.28], [0.64, 0.3], [0.56, 0.29], [0.3, 0.24], [0.04, 0.1]], 10, 0xf4f3ee, M.GLOSS); p.draw.tube([[-1.5, 0.545, 0], [-0.4, 0.545, 0], [0.7, 0.55, 0], [1.4, 0.59, 0]], [[0.44, 0.03], [0.53, 0.03], [0.45, 0.03], [0.2, 0.03]], 8, 0x8a9296); for (const u of [-0.9, 0.2]) p.draw.box(u, 0.58, 0, 0.24, 0.05, 1.12 - Math.abs(u) * 0.2, 0xc9a06a, M.BOARDS); p.block([[-1.7, -0.55], [1.5, -0.55], [1.5, 0.55], [-1.7, 0.55]], -0.2, 0.62); }
  for (const [x, z, a] of [[2231, 1884, 0.5], [2235.5, 1887.6, 0.5], [2292, 1930, 0.4]]) if (on(x, z, 2) && !onCourt(x, z)) { const p = k.at(x, z, a); p.box(0, 0.8, 0, 1.9, 1.7, 1.5, 0xe3d7b8, 0, 'b'); p.draw.box(0, 1.66, 0, 2.0, 0.07, 1.6, 0xcfc3a3); p.draw.box(0.96, 0.8, 0, 0.03, 1.3, 1.1, 0xd6caa9); }
}

export function oakStreet(g: Game) {
  vacate(g, BUILDING, undefined, 10); repave(g, QUAY, { [C.PIER]: C.PAVED });
  const w = oakAt; g.world.lamps([w(20, -4), w(27, -10), w(35, -10), w(43, -12)], 0.55);
  g.world.clearing([w(-15, 2.6), w(-15, -26), w(70, -23), w(70, 2.6)], { cars: false });
  group(g, 'oakcafe', ...w(20, -9), 'chunk', cafe); group(g, 'oakterrace', ...w(26, -10), 210, terrace); group(g, 'oakbeach', 2250, 1885, 270, sand); void clear;
  // Up on a chair, as at North Avenue.
  g.each.push(() => { const P = g.player; if (g.act || !g.garage.walking || Math.abs(P.x - 2275) > 90 || Math.abs(P.z - 1880) > 90 || !g.sites.live.has('ext:oakbeach') || !warm()) return; for (const [x, z, a] of GUARDS) { const d = Math.hypot(x - P.x, z - P.z); if (d < 2) g.prompts.offer({ label: 'Climb the lifeguard chair', dist: d, act: () => sit(g, { room: 'tight', x: x + 0.1 * Math.cos(a), y: g.world.surface(x, z).y + LADDER + 0.02, z: z - 0.1 * Math.sin(a), yaw: a - Math.PI / 2, h: 0.46, title: 'Lifeguard chair', leave: 'Climb down' }) }); } });
}
