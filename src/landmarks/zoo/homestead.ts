import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { Plant } from '../conservatory/flora';
import { L, LEAF_OUT } from '../conservatory/leaf';
import { along, own, pane, vacate } from '../exteriors/house';
import { box, group, warm, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { pitched, roofed, type XZ } from '../exteriors/roofs';
import { dice, type V3 } from '../halls/form';

/** Farm-in-the-Zoo around its barns, from the map: the yellow farm house, the kitchen garden in the middle, a small field with bees behind a rail fence, tables under
 *  the trees, and the painted sign in its white timber shelter beside the entrance, after a photo. */
const { cos, sin, PI, round, floor } = Math;
const WHITE = 0xf1eee4, YELLOW = 0xe6cc8f, RAIL = 0x85735e, OAK = 0xa3855f, SOIL = 0x5f4632, GRAVEL = 0xc9b893, METAL = 0xaab5ba;
const HOUSE: XZ[] = [[1316.38, 283.46], [1316.96, 299.44], [1328.4, 299.03], [1328.51, 301.89], [1334.76, 301.67], [1333.96, 279.75], [1327.74, 279.98], [1327.85, 283.04]];
const PLOT = { x: 1344.51, z: 286.22, a: 0.0568, w: 20.4, d: 19.5 }, FIELD: XZ[] = [[1326.71, 278.03], [1326.77, 272.24], [1322.43, 269.06], [1318.21, 275.29], [1318.34, 278.41]], FENCE: XZ[] = [[1317.67, 279.07], [1317.54, 274.8], [1321.95, 268.05], [1333.26, 275.75], [1333.32, 278.37]];

export function homestead(g: Game) {
  vacate(g, HOUSE, undefined, 12); g.world.clearing([[1333.5, 279], [1338, 279], [1338.8, 303], [1334, 303]], { cars: false });
  const c = cos(PLOT.a), s = sin(PLOT.a), q = (x: number, z: number): XZ => [PLOT.x + x * c + z * s, PLOT.z - x * s + z * c];
  g.world.clearing([q(-0.5, -0.5), q(PLOT.w + 0.5, -0.5), q(PLOT.w + 0.5, PLOT.d + 0.5), q(-0.5, PLOT.d + 0.5)], { cars: false });
  g.world.clearing([[1313.5, 266.6], [1317, 270.5], [1320.5, 266], [1316.8, 262.8]], { cars: false }); g.world.clearing([[1319, 258.6], [1322.8, 261.6], [1326, 256.8], [1322, 254]], { cars: false });
  group(g, 'farmhouse', 1325.6, 291, 'chunk', farmHouse);
  // Two groups, so that no single frame has to build all of it.
  group(g, 'farmyard', 1334, 288, 170, shelters, field, yard);
  group(g, 'farmgarden', 1355, 296, 160, kitchenGarden);
}

/** Pale yellow clapboard under two metal roofs, white boards at the corners, and a chimney of dark brick. */
function farmHouse(k: Kit) {
  const p = k.at(1316.38, 283.46, 0.0363), D = p.draw, H = 3.1, R = own(p, HOUSE);
  for (const [x0, z0, x1, z1] of [[0, 0.02, 11.7, 16], [11.48, -3.07, 17.71, 18.87]]) p.box((x0 + x1) / 2, (H - 1.2) / 2, (z0 + z1) / 2, x1 - x0, H + 1.2, z1 - z0, YELLOW, M.BOARDS, 'tb');
  const roof = (x: number, z0: number, z1: number, half: number, top: number) => {
    roofed(p, [x, z0], [x, z1], half, H, top, METAL, M.GLOSS, { wall: YELLOW, wallCode: M.BOARDS, over: 0.45 });
    // Seams of the metal, white boards along the gables and the eaves.
    const o = 0.45, drop = (o * (top - H)) / half, e = z0 - 0.36, f = z1 + 0.36; for (let z = z0; z < z1 + 0.1; z += 0.98) for (const s of [1, -1]) D.beam([x, top + 0.03, z], [x + s * (half + o), H - drop + 0.03, z], 0.035, 0xbfc8cb);
    for (const z of [e, f]) for (const s of [1, -1]) D.beam([x, top - 0.09, z], [x + s * (half + o), H - drop - 0.09, z], 0.17, WHITE); for (const s of [1, -1]) D.beam([x + s * (half + o), H - drop - 0.05, e], [x + s * (half + o), H - drop - 0.05, f], 0.15, WHITE);
    D.beam([x, top + 0.04, e], [x, top + 0.04, f], 0.13, 0xc7cfd1);
  };
  roof(5.8, 0.02, 16, 5.8, 6.15); roof(14.6, -3.07, 18.87, 3.12, 5.25);
  along(p, R, (l) => {
    for (const s of [1, -1]) D.box(0.02, H / 2 - 0.1, s * (l / 2 - 0.09), 0.07, H + 0.4, 0.19, WHITE, 0, 'k'); D.box(0.03, 0.05, 0, 0.09, 0.5, l, 0x9d988c, M.STONE, 'k');
    const n = floor(l / 3.1); for (let i = 0; i < n; i++) { const z = -l / 2 + (l * (i + 0.5)) / n; if (l > 21 && Math.abs(z + 0.4) < 2.1) continue; pane(D, 0, 0.98, z, { w: 1.0, h: 1.35, trim: WHITE, on: i % 3 === 1 }); if (l > 21) { D.box(0.2, 0.72, z, 0.26, 0.2, 1.1, WHITE); for (let j = 0; j < 5; j++) D.ball(0.21, 0.88, z - 0.42 + j * 0.21, 0.12, 0.11, 0.12, 5, warm() ? [0xd8483a, 0xf0b63a, 0xe58ab0][(i + j) % 3] : 0x4f6b45, M.FOLIAGE); } }
  });
  // Door towards the path, where the map has one, under a small roof on posts, with a lamp on a bent arm over it.
  p.frame(17.71, 0, 7.8, 0);
  D.box(0.05, 1.06, 0, 0.08, 2.24, 1.3, WHITE, 0, 'k'); D.box(0.09, 1.0, 0, 0.06, 2.06, 1.0, 0x6f95ad, M.BOARDS, 'k'); D.quad([0.13, 1.15, 0.33], [0.13, 1.15, -0.33], [0.13, 1.85, -0.33], [0.13, 1.85, 0.33], 0x39464c, M.WINDOW); D.ball(0.15, 1.0, -0.4, 0.035, 0.035, 0.035, 6, 0xc9b27a, M.GLOSS);
  D.quad([-0.05, 2.95, 1.25], [1.5, 2.42, 1.25], [1.5, 2.42, -1.25], [-0.05, 2.95, -1.25], METAL, M.GLOSS, true); D.beam([1.48, 2.38, -1.25], [1.48, 2.38, 1.25], 0.12, WHITE); for (const s of [1, -1]) { D.box(1.4, 1.2, s * 1.12, 0.11, 2.4, 0.11, WHITE); D.beam([0, 2.9, s * 1.22], [1.5, 2.38, s * 1.22], 0.09, WHITE); } D.box(0.75, -0.02, 0, 1.6, 0.2, 2.5, 0xb0a898, M.CONCRETE, 'b');
  bent(D, 0.05, 2.62, 1.75); p.frame(); for (const s of [1, -1]) p.post(19.11, 7.8 + s * 1.12, 0.08, -0.2, 2.4);
  p.board(1.9, 0.36, (c, w, h) => { box(c, 0, 0, w, h, '#f1eee4'); box(c, 3, 3, w - 6, h - 6, '#4a6f7c'); write(c, 'FARM HOUSE', w / 2, h / 2, w * 0.86, h * 0.56, '#f4f0e2'); }, 19.29, 2.62, 7.8, { px: 130 });
  // The chimney stands outside the wall.
  p.box(17.95, 2.9, -0.7, 0.56, 7.6, 1.5, 0x6d3f35, M.BRICK, 'b'); D.box(17.95, 6.74, -0.7, 0.74, 0.16, 1.7, 0xa39a8b);
  // White pickets along the path, open at the door.
  for (const [a, b] of [[-2.6, 6.3], [9.3, 18.4]]) pickets(p, 20.0, a, 20.0, b);
  for (let i = 0; i < 9; i++) { const z = -2 + i * 2.4 + (i > 3 ? 1.6 : 0); if (z < 18.2) D.ball(18.4 + (i % 2) * 0.25, p.under(18.4, z) + 0.25, z, 0.5, 0.42 + (i % 3) * 0.08, 0.6, 7, [0x5b7f45, 0x6d8d4f, 0x4f7340][i % 3], M.IVY, -0.6, 1); }
}
/** Lamp on a bent arm over a door, facing +x of the drawing frame. */
function bent(D: Place['draw'], x: number, y: number, z: number) { D.tube([[x, y + 0.1, z], [x + 0.18, y + 0.32, z], [x + 0.42, y + 0.34, z], [x + 0.55, y + 0.16, z]], [0.018, 0.018, 0.018, 0.018], 5, 0x4a5a55, M.GLOSS); D.cyl(x + 0.56, z, y + 0.02, y + 0.14, 0.2, 0.06, 9, 0x4f6a63, M.GLOSS, false); D.cyl(x + 0.56, z, y + 0.13, y + 0.2, 0.06, 0.04, 7, 0x4f6a63, M.GLOSS); D.ball(x + 0.56, y + 0.03, z, 0.075, 0.075, 0.075, 7, 0xffe9bd, M.LAMP); }

/** Fence of white pickets. */
function pickets(p: Place, ax: number, az: number, bx: number, bz: number, h = 0.82) {
  const l = Math.hypot(bx - ax, bz - az), n = round(l / 0.155), ux = (bx - ax) / l, uz = (bz - az) / l, D = p.draw, T = p.thin, y = (t: number) => p.under(ax + ux * t, az + uz * t);
  for (let i = 0; i <= n; i++) { const t = (l * i) / n, x = ax + ux * t, z = az + uz * t, b = y(t), w = 0.038, q = (o: number, v: number): V3 => [x + ux * o, b + v, z + uz * o]; T.quad(q(-w, 0.06), q(w, 0.06), q(w, h - 0.06), q(-w, h - 0.06), WHITE); T.quad(q(-w, h - 0.06), q(w, h - 0.06), q(0, h), q(0, h), WHITE); }
  const m = Math.max(1, round(l / 2.3)); for (let i = 0; i <= m; i++) { const t = (l * i) / m, x = ax + ux * t, z = az + uz * t; D.box(x, y(t) + h / 2 - 0.05, z, 0.1, h + 0.2, 0.1, WHITE); if (i < m) { const s = (l * (i + 1)) / m; for (const v of [0.22, 0.58]) D.beam([x - uz * 0.03, y(t) + v, z + ux * 0.03], [ax + ux * s - uz * 0.03, y(s) + v, az + uz * s + ux * 0.03], 0.05, WHITE); } }
  p.fence(ax, az, bx, bz, y(0) - 0.6, y(0) + h);
}
/** Old post and rail fence, three rails high. */
function rails(p: Place, pts: XZ[], h = 1.15) {
  const D = p.draw;
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, round(l / 2.3)), at = (t: number, v: number): V3 => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, p.under(x, z) + v, z]; }; for (let j = 0; j <= m; j++) { const q = at(j / m, 0); D.box(q[0], q[1] + h / 2 - 0.05, q[2], 0.15, h + 0.3, 0.15, RAIL, M.BOARDS); if (j < m) for (const v of [0.28, 0.64, 1.0]) D.beam(at(j / m, v), at((j + 1) / m, v), 0.1, 0x927f68, M.BOARDS); } p.fence(ax, az, bx, bz, at(0.5, 0)[1] - 0.8, at(0.5, 0)[1] + h); }
}

// ------------------------------------------------------------------ the sign ----
/** The painting on the sign, our own: a farm in a city. */
const farmPicture: Draw = (c, W, H) => {
  const k = W / 960, X = (v: number) => v * k, dot = (x: number, y: number, r: number, f: string, s = 1) => { c.fillStyle = f; c.beginPath(); c.ellipse(X(x), X(y), X(r), X(r * s), 0, 0, 7); c.fill(); }, poly = (f: string, ...q: [number, number][]) => { c.fillStyle = f; c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(X(x), X(y)) : c.moveTo(X(x), X(y)))); c.closePath(); c.fill(); };
  // Whitewashed planks.
  for (let i = 0; i < 10; i++) { const y = (H * i) / 10; box(c, 0, y, W, H / 10 + 1, ['#eef0ee', '#e6e9e8', '#f2f3f1', '#e9ebe9'][i % 4]); box(c, 0, y, W, X(2.5), '#9fa6a8'); }
  dot(95, 80, 62, '#9fc7e2'); dot(150, 116, 52, '#9fc7e2'); dot(52, 128, 50, '#b7d6ea'); dot(110, 140, 60, '#b7d6ea');
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; poly('#f4b92c', [845 + cos(a - 0.12) * 58, 104 + sin(a - 0.12) * 58], [845 + cos(a) * 88, 104 + sin(a) * 88], [845 + cos(a + 0.12) * 58, 104 + sin(a + 0.12) * 58]); } dot(845, 104, 56, '#f7c945'); dot(845, 104, 46, '#fbd767');
  // Skyline in a cloud of trees, then hills.
  for (const [x, r] of [[420, 44], [470, 60], [530, 62], [585, 46]]) dot(x, 560, r, '#a9cfe6'); for (const [x, w, h] of [[438, 16, 44], [460, 20, 92], [484, 16, 56], [504, 22, 74], [530, 18, 50], [552, 14, 62], [570, 16, 40]]) { box(c, X(x), X(588 - h), X(w), X(h + 20), '#4a62a0'); } box(c, X(466), X(478), X(2.5), X(22), '#4a62a0'); box(c, X(472), X(478), X(2.5), X(22), '#4a62a0');
  const hill = (f: string, y0: number, a: number, b: number, p0: number) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= 960; x += 20) c.lineTo(X(x), X(y0 + a * Math.sin(x / b + p0))); c.lineTo(W, H); c.fill(); };
  for (const [x, y, r] of [[250, 566, 50], [300, 580, 46], [690, 566, 46], [650, 580, 44], [930, 440, 90]]) dot(x, y, r, '#3f8f5c'); hill('#7bb241', 590, 20, 150, 0.6); hill('#5a9e3a', 640, 24, 190, 2.4);
  poly('#d9b98c', [620, H / k], [700, 690], [790, 640], [820, 640], [780, 700], [830, H / k]);
  // Apple tree.
  poly('#8a5a3b', [58, 720], [66, 560], [48, 500], [70, 510], [80, 470], [92, 515], [118, 500], [98, 560], [104, 720]); for (const [x, y, r] of [[60, 420, 76], [120, 380, 80], [150, 450, 70], [40, 350, 64], [90, 470, 66]]) dot(x, y, r, '#2f8a4b'); for (const [x, y] of [[40, 380], [92, 350], [140, 390], [70, 440], [150, 455], [110, 420], [30, 450]]) dot(x, y, 15, '#d8322c');
  // Red barn with its loft, a tractor in the door.
  poly('#c8352b', [742, 660], [742, 520], [770, 450], [820, 404], [872, 450], [900, 520], [900, 660]); poly('#e9eff1', [732, 522], [764, 444], [820, 392], [960, 392], [960, 452], [878, 452], [820, 408], [774, 456], [748, 524]); poly('#a82a24', [900, 520], [874, 452], [960, 452], [960, 660], [900, 660]); box(c, X(798), X(462), X(44), X(44), '#f3efe4'); box(c, X(804), X(468), X(32), X(32), '#33507e'); box(c, X(776), X(556), X(92), X(104), '#33507e'); c.strokeStyle = '#f3efe4'; c.lineWidth = X(6); c.strokeRect(X(776), X(556), X(92), X(104)); box(c, X(806), X(606), X(50), X(24), '#3f8a3d'); box(c, X(806), X(584), X(24), X(24), '#3f8a3d'); dot(816, 640, 20, '#2b2b2d'); dot(816, 640, 9, '#e3b83a'); dot(850, 646, 13, '#2b2b2d'); dot(850, 646, 6, '#e3b83a');
  // Cow, sheep, hen and chicks.
  c.fillStyle = '#7a2f24'; c.beginPath(); c.roundRect(X(170), X(598), X(180), X(92), X(38)); c.fill(); for (const x of [186, 216, 300, 326]) box(c, X(x), X(670), X(18), X(76), '#6a271e'); for (const [x, y, r] of [[216, 630, 22], [262, 660, 18], [300, 622, 15]]) dot(x, y, r, '#f0e6d8', 0.7); dot(366, 604, 38, '#7a2f24', 1.15); dot(372, 640, 24, '#e3b7a4', 0.75); dot(353, 596, 6, '#221a18'); dot(381, 596, 6, '#221a18'); dot(318, 590, 16, '#6a271e', 0.6); dot(412, 590, 16, '#6a271e', 0.6);
  for (const [x, y, r] of [[452, 670, 36], [490, 664, 40], [524, 676, 32]]) dot(x, y, r, '#efe9dc'); for (const x of [456, 512]) box(c, X(x), X(696), X(12), X(54), '#5a5148'); dot(440, 634, 22, '#ddd2c0', 1.2); dot(434, 630, 4, '#221a18'); dot(462, 622, 13, '#ddd2c0', 0.55);
  dot(634, 716, 44, '#a8391f', 0.8); poly('#8d2c18', [664, 700], [706, 650], [712, 690], [690, 730]); dot(604, 684, 19, '#b5451f', 1.3); poly('#e8a32c', [588, 676], [570, 684], [588, 690]); poly('#d8322c', [594, 664], [598, 648], [606, 660], [612, 646], [618, 664]); dot(599, 678, 3.5, '#221a18'); box(c, X(626), X(746), X(5), X(24), '#e8a32c'); box(c, X(642), X(746), X(5), X(24), '#e8a32c'); for (const [x, y] of [[548, 762], [700, 764]]) { dot(x, y, 14, '#f7d65a'); dot(x - 11, y - 11, 8, '#f7d65a'); }
  // White fence in front, two bees above.
  c.strokeStyle = '#e8f1f5'; c.lineWidth = X(8); for (let i = 0; i < 6; i++) { const x = 20 + i * 88, y = 706 - i * 5; c.beginPath(); c.moveTo(X(x), X(y)); c.lineTo(X(x), X(y + 74)); c.moveTo(X(x), X(y + 14)); c.lineTo(X(x + 88), X(y + 9)); c.moveTo(X(x), X(y + 58)); c.lineTo(X(x + 88), X(y + 53)); c.moveTo(X(x), X(y + 14)); c.lineTo(X(x + 88), X(y + 53)); c.stroke(); }
  for (const [x, y] of [[160, 262], [812, 258]]) { dot(x, y - 10, 12, '#d6e8f0', 1.3); dot(x + 12, y - 8, 10, '#d6e8f0', 1.2); dot(x, y, 14, '#e8a32c', 0.7); box(c, X(x - 4), X(y - 9), X(4), X(18), '#3b2c22'); box(c, X(x + 4), X(y - 8), X(4), X(16), '#3b2c22'); }
  write(c, 'LINCOLN PARK ZOO', X(486), X(232), X(520), X(50), '#2c5f6e', { weight: 800 }); write(c, 'FARM', X(318), X(348), X(250), X(92), '#d9532c', { weight: 900 }); write(c, 'IN THE', X(492), X(348), X(74), X(30), '#7bb241', { weight: 800 }); write(c, 'ZOO', X(642), X(348), X(190), X(92), '#6aa53a', { weight: 900 });
};
/** What there is to do, on the other board. */
const program: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, '#f1eee4'); box(c, W * 0.025, H * 0.03, W * 0.95, H * 0.94, '#a33a2b'); write(c, 'COME IN, THE GATES ARE OPEN', W / 2, H * 0.125, W * 0.84, H * 0.075, '#f8f1dd');
  [['DAIRY BARN', 'Somebody has to milk the cow.'], ['MAIN BARN', 'Straw to climb on, a tractor to look at.'], ['EDIBLE GARDENS', 'All of it can be eaten. That is why there is a fence.'], ['PONIES, PIGS, GOATS, HENS', 'Outside, in any weather they like.']].forEach(([a, b], i) => { const y = H * (0.27 + i * 0.165); box(c, W * 0.07, y - H * 0.055, W * 0.86, H * 0.002 + 1, '#d9a08f'); write(c, a, W / 2, y - H * 0.008, W * 0.8, H * 0.058, '#ffe2a6'); write(c, b, W / 2, y + H * 0.062, W * 0.82, H * 0.042, '#f8f1dd', { font: "'Overpass', Arial, sans-serif", weight: 600 }); });
  write(c, 'Free, every day of the year.', W / 2, H * 0.915, W * 0.7, H * 0.046, '#f8f1dd', { font: "'Overpass', Arial, sans-serif", weight: 700 });
};

/** Both shelters: four white posts with crossed braces, a small roof, a lamp, and a board hung on four pipes that faces whoever arrives. */
function shelters(k: Kit) {
  for (const [x, z, draw] of [[1316.81, 266.5, farmPicture], [1322.49, 257.84, program]] as [number, number, Draw][]) {
    const p = k.at(x, z, 2.545), D = p.draw, a = 1.52, b = 1.66, H = 2.8;
    for (const u of [a, -a]) for (const v of [b, -b]) { const y = p.under(u, v); D.box(u, (H + y - 0.3) / 2, v, 0.17, H - y + 0.3, 0.17, WHITE); p.post(u, v, 0.13, y - 0.3, H); }
    for (const v of [b, -b]) { D.beam([-a, 0.25, v], [a, 2.35, v], 0.14, WHITE); D.beam([a, 0.25, v * 1.012], [-a, 2.35, v * 1.012], 0.14, WHITE); D.beam([-a - 0.35, H, v], [a + 0.35, H, v], 0.18, WHITE); } for (const u of [a, -a]) D.beam([u, H, -b - 0.3], [u, H, b + 0.3], 0.18, WHITE);
    for (const u of [a, -a]) for (const s of [1, -1]) D.beam([u, 2.2, s * b], [u, H - 0.08, s * (b - 0.62)], 0.11, WHITE);
    pitched(D, [0, -b - 0.25], [0, b + 0.25], a + 0.12, H + 0.1, H + 0.86, 0x6a655f, M.SHINGLE, { wall: WHITE, wallCode: M.BOARDS, over: 0.28 }); D.quad([-a, H + 0.08, -b], [a, H + 0.08, -b], [a, H + 0.08, b], [-a, H + 0.08, b], WHITE, M.BOARDS); for (let i = 0; i < 6; i++) D.box(0, H + 0.04, -b + ((i + 0.5) * 2 * b) / 6, 2 * a, 0.1, 0.06, WHITE);
    D.cyl(a - 0.5, 0, H - 0.18, H + 0.06, 0.15, 0.05, 9, 0x5d6a68, M.GLOSS, false); D.ball(a - 0.5, H - 0.16, 0, 0.09, 0.09, 0.09, 7, 0xffe9bd, M.LAMP);
    // The board in its frame, with a back of planks.
    const w = 2.46, h = 1.96, y = 1.52, X = a - 0.02; D.box(X - 0.03, y, 0, 0.07, h, w, 0xdfe1dc, M.BOARDS); for (const s of [1, -1]) { D.box(X, y + s * (h / 2 + 0.06), 0, 0.14, 0.14, w + 0.26, WHITE); D.box(X, y, s * (w / 2 + 0.06), 0.14, h, 0.14, WHITE); for (const v of [0.62, -0.5]) { D.tube([[X, y + v, s * (w / 2 + 0.1)], [X, y + v, s * b]], [0.028, 0.028], 6, 0x6f777a, M.GLOSS); D.tube([[X, y + v, s * (b - 0.12)], [X, y + v, s * (b - 0.08)]], [0.06, 0.06], 7, 0x6f777a, M.GLOSS); } }
    p.board(w, h, draw, X + 0.012, y, 0, { px: 250 }); p.block([[X - 0.08, -b], [X + 0.08, -b], [X + 0.08, b], [X - 0.08, b]], 0.4, 2.6);
  }
}

// ---------------------------------------------------------------- what grows ----
const corn = (p: Plant, x: number, y: number, z: number, h: number, r: () => number) => { p.strip([x, y, z], [x + 0.04, y + h, z], 0.014, 0x7f9a45); for (let i = 0; i < 6; i++) p.frond([x, y + h * (0.12 + i * 0.13), z], i * 2.7 + r(), 0.95, 0.62 + r() * 0.12, 0.8, 0.045, 2, [0x6f9a3c, 0x7fab46, 0x5f8a36][i % 3], L.BLADE, { cuts: 0, fold: -0.2, base: 0.7, tip: 0.05 }); for (let i = 0; i < 4; i++) p.strip([x + 0.04, y + h - 0.04, z], [x + 0.04 + cos(i * 1.6) * 0.12, y + h + 0.17, z + sin(i * 1.6) * 0.12], 0.007, 0xd9bf7c); p.solid((S) => S.ball(x + 0.07, y + h * 0.46, z + 0.04, 0.035, 0.12, 0.035, 5, 0xa8b75a, L.PLAIN)); };
const sunflower = (p: Plant, x: number, y: number, z: number, h: number, r: () => number, a: number) => { const t: V3 = [x + cos(a) * 0.1, y + h, z + sin(a) * 0.1], n = [cos(a), 0.12, sin(a)]; p.strip([x, y, z], t, 0.018, 0x6f8f3f); p.blade([x, y, z], t, 0.016, 0x6f8f3f); for (let i = 0; i < 6; i++) { const b = i * 2.4 + r(), q = 0.25 + i * 0.1; p.card([x + cos(b) * 0.17, y + h * q, z + sin(b) * 0.17], [cos(b) * 0.4, 0.8, sin(b) * 0.4], [cos(b), -0.35, sin(b)], 0.15 - i * 0.008, 0x5f8f3c, L.HEART, 1.1); } p.card(t, n, [0, 1, 0], 0.21, 0xf2b620, L.HEAD); p.card([t[0] + n[0] * 0.025, t[1], t[2] + n[2] * 0.025], n, [0, 1, 0], 0.095, 0x5a3820, L.HEAD); p.card([t[0] - n[0] * 0.02, t[1], t[2] - n[2] * 0.02], [-n[0], 0.1, -n[2]], [0, 1, 0], 0.15, 0x6f8f3f, L.HEAD); };
const tomato = (p: Plant, x: number, y: number, z: number, r: () => number) => { for (let i = 0; i < 4; i++) p.strip([x + cos(i * 1.57) * 0.2, y, z + sin(i * 1.57) * 0.2], [x + cos(i * 1.57) * 0.24, y + 1.25, z + sin(i * 1.57) * 0.24], 0.006, 0x8d9698); for (let i = 0; i < 26; i++) { const a = i * 2.4, h = 0.1 + (i / 26) * 1.05, d = 0.1 + r() * 0.15; p.card([x + cos(a) * d, y + h, z + sin(a) * d], [cos(a) * 0.6, 0.7, sin(a) * 0.6], [cos(a), -0.4, sin(a)], 0.12, [0x4f8a3a, 0x5f9a42, 0x3f7534][i % 3], L.HEART, 1.1); } for (let i = 0; i < 7; i++) { const a = i * 2.1 + 0.6; p.card([x + cos(a) * 0.25, y + 0.3 + i * 0.1, z + sin(a) * 0.25], [cos(a), 0.2, sin(a)], [0, 1, 0], 0.052, i % 4 ? 0xd8362a : 0xe8a02c, L.HEAD); } };
const beans = (p: Plant, x: number, y: number, z: number, r: () => number) => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, f: V3 = [x + cos(a) * 0.42, y, z + sin(a) * 0.42]; p.strip(f, [x - cos(a) * 0.06, y + 2.25, z - sin(a) * 0.06], 0.014, 0x9c7d55); for (let j = 0; j < 12; j++) { const t = 0.05 + j * 0.075, b = j * 2.4; p.card([f[0] + (x - f[0]) * t + cos(b) * 0.07, y + 2.25 * t, f[2] + (z - f[2]) * t + sin(b) * 0.07], [cos(b), 0.5, sin(b)], [cos(b) * 0.4, -1, sin(b) * 0.4], 0.085 + r() * 0.03, [0x5f9a3f, 0x6fae48, 0x4f8a38][j % 3], L.HEART, 1.1); if (j % 4 === 2) p.card([f[0] + (x - f[0]) * t + cos(b) * 0.12, y + 2.25 * t + 0.05, f[2] + (z - f[2]) * t + sin(b) * 0.12], [cos(b), 0.2, sin(b)], [0, 1, 0], 0.035, 0xe0452c, L.HEAD); } } };
const leafy = (p: Plant, x: number, y: number, z: number, s: number, hues: number[], up = 0.4) => { for (let i = 0; i < 8; i++) p.frond([x, y + 0.01, z], i * 2.4 + x, up + (i / 8) * 0.85, 0.17 * s, 0.25, 0.085 * s, 1, hues[i % hues.length], L.PLAIN, { cuts: 0, fold: -0.3, base: 0.6, tip: 0.7 }); };
const tops = (p: Plant, x: number, y: number, z: number, s: number, r: () => number) => { for (let i = 0; i < 5; i++) p.frond([x, y, z], i * 2.4 + r(), 1.1, 0.26 * s, 0.5, 0.05 * s, 1, [0x6fae48, 0x5f9a3f][i % 2], L.FEATHER, { cuts: 9, fold: 0.1, base: 0.5 }); };
const chard = (p: Plant, x: number, y: number, z: number, r: () => number) => { for (let i = 0; i < 6; i++) { const a = i * 2.4 + r(), e: V3 = [x + cos(a) * 0.1, y + 0.2, z + sin(a) * 0.1]; p.strip([x, y, z], e, 0.012, [0xc9304a, 0xe0a82e, 0xe58ab0][i % 3], 0.02); p.frond(e, a, 1.0, 0.3, 0.5, 0.075, 2, 0x3f7a38, L.BLADE, { cuts: 7, fold: -0.2, base: 0.4, tip: 0.2 }); } };
const pumpkin = (p: Plant, x: number, y: number, z: number, r: () => number, ripe: boolean) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.18 + r() * 0.55; p.card([x + cos(a) * d * 1.5, y + 0.12 + r() * 0.1, z + sin(a) * d * 0.6], [r() - 0.5, 1.4, r() - 0.5], [cos(a), 0, sin(a)], 0.17 + r() * 0.05, [0x5f8f3f, 0x4f7f38, 0x6f9f48][i % 3], L.HEART, 1); } p.solid((S) => { for (let i = 0; i < 2; i++) { const s = 0.15 + r() * 0.08, u = x + (i ? 0.38 : -0.3), v = z + (r() - 0.5) * 0.4; S.ball(u, y + s * 0.68, v, s * 1.08, s * 0.8, s, 8, ripe ? 0xe07a22 : 0x7fa046, L.PLAIN); S.cyl(u, v, y + s * 1.36, y + s * 1.75, 0.02, 0.014, 5, 0x6f7a3a, L.PLAIN); } }); };

/** Everything planted here is one mesh, shown to whoever is near enough to tell a bean from a beet. */
function planted(k: Kit, p: Plant) { const m = new THREE.Mesh(p.done(), LEAF_OUT); m.geometry.userData.shared = false; m.position.set(-k.x, -k.y, -k.z); m.receiveShadow = m.castShadow = true; m.userData.reach = 110; m.userData.mid = new THREE.Vector3(); /* lettuce is three pixels high from there */ k.extra.push(m); k.each.push(() => { const c = k.g.stage.camera.position; m.visible = Math.hypot(c.x - 1342, c.z - 288) < 85; }); }

/** The field by the entrance: sunflowers and pumpkins behind an old rail fence, and three beehives. */
function field(k: Kit) {
  const p = k.at(1322, 274, 0, 0), D = p.draw, on = warm(), q = ([x, z]: XZ): XZ => [x - 1322, z - 274], R = FIELD.map(q), c: XZ = [0.2, 0.4], P = new Plant(), r = dice(19);
  for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], N = 3, at = (s: number, t: number): V3 => { const x = c[0] + (a[0] + (b[0] - a[0]) * t - c[0]) * s, z = c[1] + (a[1] + (b[1] - a[1]) * t - c[1]) * s; return [x, p.under(x, z) + 0.05, z]; }; for (let j = 0; j < N; j++) for (let e = 0; e < 2; e++) { const f = (t: number) => at((j + 1) / N, t), h = (t: number) => at(j / N, t), [u, v] = [e / 2, (e + 1) / 2], A = h(u), B = h(v), C = f(v), E = f(u), up = (C[2] - A[2]) * (E[0] - B[0]) - (C[0] - A[0]) * (E[2] - B[2]) > 0; if (up) D.quad(A, B, C, E, SOIL, M.ROCK); else D.quad(E, C, B, A, SOIL, M.ROCK); } }
  if (on) for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const x = 1318.6 + j * 0.92 + (i % 2) * 0.4, z = 277.6 - i * 1.35, [u, v] = [x - 1322, z - 274]; if (z < 269.6 + Math.abs(x - 1322.6) * (x < 1322.6 ? 1.4 : 0.75) || x > 1326.3) continue; const y = p.under(u, v) + 0.04; if (i < 3) sunflower(P, x, y, z, 1.75 + r() * 0.6, r, -PI / 2 - 0.7 + r() * 0.5); else if (j % 2 === 0) pumpkin(P, x, y, z, r, true); }
  else for (let i = 0; i < 16; i++) { const x = 1319 + r() * 7, z = 273.8 + r() * 3.6; P.strip([x, p.under(x - 1322, z - 274), z], [x + 0.1, p.under(x - 1322, z - 274) + 0.5 + r() * 0.8, z + 0.1], 0.012, 0x9c7f55, 0.05); }
  if (on) planted(k, P); else P.done().dispose();
  rails(p, [...FENCE.map(q), q([1329.6, 278.55])]);
  // Hives: boxes on boxes, painted white.
  for (const [i, x] of [1328.6, 1329.9, 1331.2].entries()) { const [u, v] = q([x, 276.9]), y = p.under(u, v), n = 2 + (i % 2); for (const s of [-0.17, 0.17]) D.box(u, y + 0.13, v + s, 0.46, 0.34, 0.08, RAIL, M.BOARDS); for (let j = 0; j < n; j++) D.box(u, y + 0.42 + j * 0.26, v, 0.46, 0.245, 0.52, [WHITE, 0xe3dcc0, 0xd5e0dc][(i + j) % 3], M.BOARDS); D.box(u, y + 0.34 + n * 0.26, v, 0.54, 0.07, 0.6, METAL, M.GLOSS); D.box(u, y + 0.315, v - 0.27, 0.3, 0.03, 0.03, 0x2b2622); p.block([[u - 0.27, v - 0.3], [u + 0.27, v - 0.3], [u + 0.27, v + 0.3], [u - 0.27, v + 0.3]], y - 0.2, y + 0.35 + n * 0.26); }
  const [sx, sz] = q([1330, 274.35]), sy = p.under(sx, sz); D.box(sx, sy + 0.4, sz, 0.06, 1.0, 0.06, RAIL, M.BOARDS); p.frame(sx, sy + 0.95, sz, PI / 2 - 0.55); D.box(0.02, 0, 0, 0.03, 0.42, 0.82, 0x3f5a48); p.frame();
  p.board(0.76, 0.36, (c2, w, h) => { box(c2, 0, 0, w, h, '#3f5a48'); write(c2, 'BEES', w / 2, h * 0.3, w * 0.5, h * 0.3, '#f6d67a'); write(c2, 'They come and go as they please.', w / 2, h * 0.7, w * 0.9, h * 0.17, '#f4f0e2', { font: "'Overpass', Arial, sans-serif", weight: 600 }); }, sx + sin(0.55) * 0.045, sy + 0.95, sz - cos(0.55) * 0.045, { a: PI / 2 - 0.55, px: 260 });
}

/** The kitchen garden: twelve raised beds in two columns, gravel between them, pickets around it with a gap on three sides. */
function kitchenGarden(k: Kit) {
  const p = k.at(PLOT.x, PLOT.z, PLOT.a, 0), D = p.draw, on = warm(), { w, d } = PLOT, N = 5, y = (x: number, z: number) => p.under(x, z), P = new Plant(), r = dice(77), W = (x: number, h: number, z: number): V3 => { const q = p.world(x, h, z); return [q[0], q[1], q[2]]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = (a: number, b: number): V3 => { const x = (w * a) / N, z = (d * b) / N; return [x, y(x, z) + 0.045, z]; }; D.quad(q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j), GRAVEL, M.FABRIC); }
  const gate = 1.5, m = 10.2; pickets(p, 0, 0, 0, 9.2 - gate / 2); pickets(p, 0, 9.2 + gate / 2, 0, d); pickets(p, 0, d, m - gate / 2, d); pickets(p, m + gate / 2, d, w, d); pickets(p, w, d, w, 9.2 + gate / 2); pickets(p, w, 9.2 - gate / 2, w, 0); pickets(p, w, 0, 0, 0);
  const G = [0x6fae48, 0x86c25a, 0x5f9a3f], C = [0x7fa88c, 0x93b89c, 0x6f9880];
  [1.7, 4.3, 6.9, 11.5, 14.1, 16.9].forEach((z, i) => [1.3, 11.7].forEach((x0, j) => {
    const l = 7.5, b = 1.25, X = x0 + l / 2, base = Math.max(y(x0, z), y(x0 + l, z)), top = base + 0.3;
    for (const s of [1, -1]) { D.box(X, base + 0.05, z + (s * b) / 2, l, 0.54, 0.07, OAK, M.BOARDS, 'b'); D.box(X + (s * l) / 2, base + 0.05, z, 0.07, 0.54, b, OAK, M.BOARDS, 'b'); } D.quad([x0, top - 0.05, z + b / 2], [x0 + l, top - 0.05, z + b / 2], [x0 + l, top - 0.05, z - b / 2], [x0, top - 0.05, z - b / 2], SOIL, M.ROCK); p.block([[x0, z - b / 2], [x0 + l, z - b / 2], [x0 + l, z + b / 2], [x0, z + b / 2]], base - 0.4, top);
    const at = (u: number, v: number) => W(x0 + 0.35 + u * (l - 0.7), top - 0.05, z + v), kind = i * 2 + j, row = (n: number, lanes: number[], f: (q: V3, e: number) => void) => { for (const v of lanes) for (let e = 0; e < n; e++) f(at(e / (n - 1), v + (r() - 0.5) * 0.06), e); };
    if (!on) { if (kind % 3 === 0) row(5, [0], (q) => leafy(P, q[0], q[1], q[2], 1.3, C)); else D.box(X, top - 0.02, z, l - 0.3, 0.1, b - 0.25, 0xc9a95e, M.FABRIC, 'b'); return; } // straw over the beds in winter
    if (kind === 0) row(9, [-0.1], (q) => sunflower(P, q[0], q[1], q[2], 1.9 + r() * 0.5, r, PI / 2 + 0.2 + (r() - 0.5) * 0.6)); else if (kind === 1) row(13, [-0.3, 0.3], (q) => corn(P, q[0], q[1], q[2], 1.75 + r() * 0.35, r));
    else if (kind === 2) row(6, [0], (q) => beans(P, q[0], q[1], q[2], r)); else if (kind === 3) row(8, [0], (q) => tomato(P, q[0], q[1], q[2], r));
    else if (kind === 4 || kind === 11) row(12, [-0.32, 0.32], (q, e) => leafy(P, q[0], q[1], q[2], 1.6, (e + kind) % 2 ? G : [0x8a3f4a, 0xa04f58, 0x6f8f3f], 0.25)); else if (kind === 5) row(9, [-0.32, 0.32], (q) => leafy(P, q[0], q[1], q[2], 2.1, C, 0.2));
    else if (kind === 6) row(16, [-0.36, 0, 0.36], (q) => tops(P, q[0], q[1], q[2], 1.1, r)); else if (kind === 7) row(12, [-0.3, 0.3], (q) => chard(P, q[0], q[1], q[2], r));
    else if (kind === 8) row(5, [0], (q) => pumpkin(P, q[0], q[1], q[2], r, true)); else if (kind === 9) row(13, [-0.3, 0.3], (q, e) => { leafy(P, q[0], q[1], q[2], 1.1, G, 0.5); for (let c = 0; c < 2; c++) P.card([q[0] + cos(e + c * 3) * 0.13, q[1] + 0.06, q[2] + sin(e + c * 3) * 0.13], [cos(e + c * 3), 0.6, sin(e + c * 3)], [0, 1, 0], 0.035, 0xd8362a, L.HEAD); });
    else row(11, [-0.28, 0.28], (q, e) => { for (let c = 0; c < 8; c++) { const a = c * 2.4; P.strip([q[0], q[1], q[2]], [q[0] + cos(a) * 0.12, q[1] + 0.3 + r() * 0.14, q[2] + sin(a) * 0.12], 0.012, e % 3 ? (c % 2 ? 0x8f7fd0 : 0x6f8f6a) : 0x7fae58, 0.03); } });
  }));
  planted(k, P);
  // A scarecrow that has never scared anyone, a barrow, a compost box and two cans.
  { const x = 10.2, z = 5.6, b = y(x, z); D.box(x, b + 0.9, z, 0.07, 1.9, 0.07, RAIL, M.BOARDS); D.box(x, b + 1.42, z, 1.35, 0.06, 0.06, RAIL, M.BOARDS); D.tube([[x, b + 0.72, z], [x, b + 1.0, z], [x, b + 1.46, z]], [0.21, 0.19, 0.2], 8, 0x3f6a9a, M.FABRIC); for (const s of [1, -1]) { D.tube([[x + s * 0.16, b + 1.42, z], [x + s * 0.62, b + 1.40, z]], [0.1, 0.085], 7, 0x3f6a9a, M.FABRIC); D.ball(x + s * 0.68, b + 1.4, z, 0.07, 0.05, 0.05, 5, 0xd0b45c, M.FABRIC); D.tube([[x + s * 0.09, b + 0.76, z], [x + s * 0.11, b + 0.24, z]], [0.1, 0.09], 7, 0x6a5a48, M.FABRIC); } D.ball(x, b + 1.68, z, 0.155, 0.17, 0.155, 8, 0xd9c08a, M.FABRIC); D.cyl(x, z, b + 1.76, b + 1.79, 0.36, 0.34, 12, 0xc9a24a, M.FABRIC); D.cyl(x, z, b + 1.78, b + 1.96, 0.17, 0.13, 10, 0xc9a24a, M.FABRIC); for (const s of [1, -1]) D.ball(x + s * 0.055, b + 1.71, z + 0.145, 0.018, 0.018, 0.018, 5, 0x2b2622); p.post(x, z, 0.18, b, b + 1.9); }
  { const x = 10.0, z = 13.0, b = y(x, z); p.frame(x, b, z, 0.8); D.quad([-0.4, 0.62, 0.3], [0.45, 0.62, 0.34], [0.3, 0.3, 0.2], [-0.25, 0.3, 0.2], 0x3f7a4a, 0, true); D.quad([-0.4, 0.62, -0.3], [0.45, 0.62, -0.34], [0.3, 0.3, -0.2], [-0.25, 0.3, -0.2], 0x3f7a4a, 0, true); D.quad([0.45, 0.62, 0.34], [0.45, 0.62, -0.34], [0.3, 0.3, -0.2], [0.3, 0.3, 0.2], 0x3f7a4a, 0, true); D.quad([-0.4, 0.62, 0.3], [-0.4, 0.62, -0.3], [-0.25, 0.3, -0.2], [-0.25, 0.3, 0.2], 0x3f7a4a, 0, true); D.quad([-0.25, 0.31, 0.2], [0.3, 0.31, 0.2], [0.3, 0.31, -0.2], [-0.25, 0.31, -0.2], 0x3f7a4a); D.ball(0, 0.54, 0, 0.36, 0.14, 0.24, 8, 0x5f4632, M.ROCK, 0, 1); for (const s of [1, -1]) { D.beam([-1.0, 0.56, s * 0.27], [0.55, 0.22, s * 0.06], 0.045, OAK, M.BOARDS); D.beam([-0.35, 0.4, s * 0.24], [-0.42, 0, s * 0.27], 0.035, 0x4a5355); } D.wheel(0.62, 0.2, 0, 0.2, 0.09, 12, 0x26282a, 0x9aa1a5); p.bump(-0.5, 0.8, -0.35, 0.35, -0.1, 0.65); p.frame(); }
  { const x = 19.6, z = 1.1, b = y(x, z); for (let i = 0; i < 5; i++) for (const s of [1, -1]) { D.box(x, b + 0.1 + i * 0.19, z + s * 0.5, 1.1, 0.12, 0.05, RAIL, M.BOARDS); D.box(x + s * 0.55, b + 0.1 + i * 0.19, z, 0.05, 0.12, 1.0, RAIL, M.BOARDS); } D.ball(x, b + 0.7, z, 0.5, 0.35, 0.46, 8, 0x5a4a30, M.ROCK, -0.2, 1); p.block([[x - 0.57, z - 0.55], [x + 0.57, z - 0.55], [x + 0.57, z + 0.55], [x - 0.57, z + 0.55]], b - 0.2, b + 0.95); }
  for (const [x, z] of [[9.4, 8.5], [11.2, 10.6]]) { const b = y(x, z) + 0.05; D.cyl(x, z, b, b + 0.28, 0.12, 0.11, 10, 0x7f9a9a, M.GLOSS); D.beam([x + 0.1, b + 0.08, z], [x + 0.36, b + 0.34, z], 0.035, 0x7f9a9a, M.GLOSS); D.tube([[x - 0.1, b + 0.06, z], [x - 0.24, b + 0.2, z], [x, b + 0.4, z]], [0.012, 0.012, 0.012], 4, 0x7f9a9a, M.GLOSS); }
  // Its board stands beside the gap on the south side.
  { const x = m - 1.9, z = d + 0.35, b = y(x, z); for (const s of [0.62, -0.62]) D.box(x + s, b + 0.62, z - 0.06, 0.08, 1.5, 0.08, OAK, M.BOARDS); D.box(x, b + 1.12, z, 1.5, 0.7, 0.05, OAK, M.BOARDS); p.board(1.4, 0.6, (c, W2, H2) => { box(c, 0, 0, W2, H2, '#3f5a48'); write(c, 'EDIBLE GARDENS', W2 / 2, H2 * 0.32, W2 * 0.86, H2 * 0.3, '#f6d67a'); write(c, 'Everything in these beds can be eaten.', W2 / 2, H2 * 0.62, W2 * 0.88, H2 * 0.12, '#f4f0e2', { font: "'Overpass', Arial, sans-serif", weight: 600 }); write(c, 'Not by visitors.', W2 / 2, H2 * 0.8, W2 * 0.5, H2 * 0.12, '#f4f0e2', { font: "'Overpass', Arial, sans-serif", weight: 600 }); }, x, b + 1.12, z + 0.03, { a: -PI / 2, px: 200 }); p.block([[x - 0.75, z - 0.06], [x + 0.75, z - 0.06], [x + 0.75, z + 0.06], [x - 0.75, z + 0.06]], b, b + 1.5); }
}

/** Tables under the trees, a hay wagon before the main barn, a hand pump with its trough. */
function yard(k: Kit) {
  const p = k.at(1340, 300, 0, 0), D = p.draw;
  for (const [x, z, a] of [[1324.6, 314.2, 0.3], [1330.4, 313.4, -0.2], [1328.0, 319.8, 0.5], [1333.6, 320.6, 0.1], [1331.6, 328.6, 1.2]]) {
    const u = x - 1340, v = z - 300; p.frame(u, p.under(u, v), v, a); for (let i = 0; i < 5; i++) D.box(0, 0.74, -0.32 + i * 0.16, 1.8, 0.045, 0.145, OAK, M.BOARDS); for (const s of [1, -1]) { for (const o of [0.62, 0.78]) D.box(0, 0.44, s * o, 1.8, 0.045, 0.145, OAK, M.BOARDS); for (const e of [0.66, -0.66]) { D.beam([e, 0, s * 0.72], [e, 0.72, s * 0.24], 0.08, 0x8a6c4a, M.BOARDS); } } for (const e of [0.66, -0.66]) D.box(e, 0.38, 0, 0.07, 0.09, 1.62, 0x8a6c4a, M.BOARDS); p.bump(-0.9, 0.9, -0.42, 0.42, -0.1, 0.77); p.bump(-0.9, 0.9, 0.52, 0.88, -0.1, 0.46); p.bump(-0.9, 0.9, -0.88, -0.52, -0.1, 0.46); p.frame();
  }
  { const u = 13.6, v = 8.3; p.frame(u, p.under(u, v), v, 0.12); D.box(0, 0.82, 0, 4.0, 0.12, 1.8, OAK, M.BOARDS); for (const s of [1, -1]) { for (const h of [1.05, 1.32]) D.box(0, h, s * 0.88, 4.0, 0.13, 0.05, 0x8f3a2b, M.BOARDS); for (const e of [-1.9, -0.65, 0.65, 1.9]) D.box(e, 1.1, s * 0.92, 0.07, 0.6, 0.05, OAK, M.BOARDS); for (const e of [-1.35, 1.35]) spoked(D, e, 0.52, s * 1.02, e < 0 ? 0.52 : 0.46); } for (const e of [-1.35, 1.35]) D.box(e, e < 0 ? 0.52 : 0.46, 0, 0.09, 0.09, 2.0, 0x5a4632); D.beam([2.0, 0.6, 0], [3.7, 0.12, 0], 0.09, OAK, M.BOARDS);
    let i = 0; for (const [x, h, z] of [[-1.4, 0, 0.42], [-1.4, 0, -0.42], [-0.3, 0, 0.42], [-0.3, 0, -0.42], [0.8, 0, 0.42], [0.8, 0, -0.42], [-0.9, 1, 0.3], [-0.9, 1, -0.38], [0.2, 1, 0.0], [-0.5, 2, 0.0]]) { D.box(x, 1.1 + h * 0.44, z, 1.04, 0.43, 0.76, i++ % 2 ? 0xd0b45c : 0xc7a950, M.FABRIC); for (const t of [-0.25, 0.25]) D.box(x + t, 1.1 + h * 0.44, z, 0.025, 0.45, 0.78, 0x8c6b3a, 0, 'b'); } p.bump(-2.05, 2.05, -1.1, 1.1, -0.1, 1.35); p.bump(-1.95, 1.35, -0.8, 0.85, 1.3, 1.75); p.frame(); }
  { const u = 17.2, v = -18.4; p.frame(u, p.under(u, v), v, -0.4); D.box(0, 0.04, 0, 2.0, 0.16, 1.5, 0xa9a294, M.STONE, 'b'); D.cyl(-0.45, 0, 0.1, 1.05, 0.075, 0.065, 9, 0x3f6a4a, M.GLOSS); D.cyl(-0.45, 0, 1.05, 1.16, 0.1, 0.06, 9, 0x3f6a4a, M.GLOSS); D.tube([[-0.45, 0.86, 0], [-0.2, 0.88, 0], [-0.08, 0.76, 0]], [0.035, 0.035, 0.04], 7, 0x3f6a4a, M.GLOSS); D.tube([[-0.45, 1.18, 0], [-0.72, 1.28, 0], [-1.0, 0.92, 0]], [0.02, 0.02, 0.026], 6, 0x3f6a4a, M.GLOSS); D.box(0.35, 0.34, 0, 0.95, 0.46, 0.62, 0x9d968a, M.STONE, 'b'); D.quad([-0.05, 0.575, 0.24], [0.75, 0.575, 0.24], [0.75, 0.575, -0.24], [-0.05, 0.575, -0.24], 0x4f7f86, M.POOL); p.bump(-0.55, 0.85, -0.34, 0.34, -0.1, 1.1); p.frame(); }

}
/** Wagon wheel with spokes, its axle along z. */
function spoked(D: Place['draw'], x: number, y: number, z: number, r: number) { const n = 14, at = (i: number, q: number, o = 0): V3 => [x + cos((i / n) * 2 * PI) * q, y + sin((i / n) * 2 * PI) * q, z + o]; for (let i = 0; i < n; i++) D.beam(at(i, r - 0.035), at(i + 1, r - 0.035), 0.07, 0x5a4632); for (let i = 0; i < 7; i++) D.beam(at(i * 2, 0.04), at(i * 2, r - 0.04), 0.045, 0x7a5f42); D.tube([[x, y, z - 0.07], [x, y, z + 0.07]], [0.08, 0.08], 8, 0x4a3a2c); }
