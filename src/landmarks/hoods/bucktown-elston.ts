import { M } from '../../game/art';
import { box, DISP, SANS, write, type Kit } from '../exteriors/kit';
import { awning, warm } from '../exteriors/kit';
import { curtain, glaze, mine, volume } from '../exteriors/facade';
import { flat, roofed, type XZ } from '../exteriors/roofs';
import * as P from './parts';

/** Houses that people in Bucktown give directions by: the athletic club with its row of gabled halls, the yellow loft with red letters on its roof,
 *  the corner of the candy shop, the firehouse. After photographs of 2009 to 2023. */
const B = M.BRICK, CUT = M.CONCRETE, IRON = 0x2a2d2f;

/** Midtown Athletic Club: five halls side by side under white gables, brick ends toward Fullerton Avenue, a black block at the entrance and the glass hotel over it. */
export function midtown(k: Kit) {
  const p = k.at(-2410, -594, 0.018, 4.8), BR = 0x7d4c40, WHITE = 0xe3e3de, n = 6, w = 146.3 / n;
  for (let i = 0; i < n; i++) { const x = 73.1 - w * (i + 0.5), back = i < 1 ? -7.4 : i < 2 ? -22.5 : -22.5; roofed(p, [x, 25], [x, back], w / 2, 6.95, 11.4, WHITE, CUT, { wall: BR, wallCode: B, over: 0 }); for (const s of [1, -1]) p.draw.beam([x + s * w / 2, 6.95, 25.1], [x, 11.55, 25.1], 0.32, 0x4a3a34); }
  // Black block with a long window, and three floors of glass over it, moved a little to the side.
  const dark: XZ[] = [[-2481.5, -657.5], [-2481.5, -618], [-2436, -618], [-2436, -632], [-2407, -632], [-2407, -651.5], [-2436, -651.5], [-2436, -658.7]], glass: XZ[] = [[-2480, -653], [-2480, -629.5], [-2402.5, -629.5], [-2402.5, -653]];
  volume(p, mine(p, dark), 0, 13.4, 0x33363a, M.CORRUGATED, { roof: 0x8d8b85 }); const R = mine(p, glass); volume(p, R, 13.6, 23.6, 0x9fb4bd, 0, { roof: 0xb8b5ac });
  R.forEach((a, i) => { const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); glaze(p.draw, 0.06, 13.7, 23.3, -l / 2, l / 2, Math.round(l / 2.2), 3, { glass: 0x6f8d9c, bar: 0xe6e9e8, lit: 0.35, seed: i + 2, wide: 0.34 }); if (i === 2 || i === 3) p.board(5.6, 1.5, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'HOTEL', W / 2, H / 2, W, H * 0.9, '#ffffff', { font: SANS, weight: 800 }); }, 0.3, 21.6, l / 2 - 4.2, { on: true, cut: true, px: 40 }); }); p.frame();
  // Doors on Elston Avenue in the slanted wall.
  const q = k.wall(-2373.75, -634.68, -2400.44, -660.3, 4.8), D = q.draw; D.box(0.08, 3.4, 0, 0.16, 6.6, 20, 0x33363a, M.CORRUGATED, 'kb'); curtain(D, 0.2, 0.15, 5.2, -7.5, 7.5, 10, 2, { glass: 0x435a64, bar: 0x1b1e21, lit: 0.3, seed: 5 }); for (const z of [-1.5, 1.5]) for (const s of [1, -1]) { D.box(0.3, 1.25, z + s * 0.62, 0.06, 2.4, 1.1, 0x1b1e21, 0, 'kb'); D.quad([0.34, 0.25, z + s * 0.62 + 0.42], [0.34, 0.25, z + s * 0.62 - 0.42], [0.34, 2.3, z + s * 0.62 - 0.42], [0.34, 2.3, z + s * 0.62 + 0.42], 0x6f8a96, M.WINDOW); } q.box(1.7, 5.45, 0, 3.4, 0.28, 16, 0x22262a);
  q.board(9, 0.95, (c, W, H) => { box(c, 0, 0, W, H, '#33363a'); write(c, 'MIDTOWN', W / 2, H * 0.36, W * 0.86, H * 0.5, '#f2f2ee', { font: SANS, weight: 700, lit: true }); write(c, 'ATHLETIC CLUB', W / 2, H * 0.8, W * 0.5, H * 0.2, '#f2f2ee', { font: SANS, weight: 600 }); }, 0.2, 6.2, 0, { px: 48 });
}

/** The loft of six floors at Elston and Armitage: letters on an iron frame over the roof, read from the expressway. */
export function storage(k: Kit) {
  const p = k.wall(-1444.89, 223.57, -1374.76, 201.27, 4.54), S = p.draw, y = 20.3, art = (c: CanvasRenderingContext2D, W: number, H: number) => { c.clearRect(0, 0, W, H); write(c, 'SELF STORAGE', W / 2, H / 2, W * 0.98, H * 0.86, '#d3352e', { font: DISP, weight: 900 }); };
  const sign = (x: number, z: number, a: number) => { p.frame(x, 0, z, a); for (let i = 0; i < 7; i++) { const u = -7.2 + i * 2.4; S.beam([-0.15, y - 0.4, u], [-0.15, y + 5, u], 0.24, IRON); S.beam([-2, y - 0.4, u], [-0.15, y + 3.8, u], 0.18, IRON); } for (const v of [1.9, 3.4, 4.9]) S.beam([-0.12, y + v, -7.4], [-0.12, y + v, 7.4], 0.22, IRON); p.board(15, 2.8, art, 0, y + 3.4, 0, { on: true, cut: true, px: 30, key: 'self' }); p.frame(); };
  sign(-7, 28, -0.75); sign(-23, 27, -2.2); P.waterTank(p, { x: -15, z: -22, y: 20.2, legs: 5, h: 4.4, r: 2.2 });
}

/** The candy shop at Western and Milwaukee: a yellow band with red script round the corner, striped awnings, white chairs. */
export function candies(k: Kit) {
  const S: [XZ, XZ, number][] = [[[-3118.13, 319.67], [-3118.72, 278.82], 1], [[-3171.18, 282.2], [-3121.71, 321.46], -1]];
  for (const [a, b, s] of S) {
    const p = k.wall(a[0], a[1], b[0], b[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 11.5, z = s * (l / 2 - w / 2 - 0.3), D = p.draw;
    p.box(0.42, 4.75, z, 0.5, 1.35, w, 0xf0cc2a, 0); D.box(0.42, 5.46, z, 0.6, 0.1, w + 0.1, 0xc93a34); D.box(0.42, 4.05, z, 0.6, 0.1, w + 0.1, 0xc93a34);
    p.board(w - 0.3, 1.2, (c, W, H) => { box(c, 0, 0, W, H, '#f0cc2a'); write(c, "Margie's Candies", W / 2, H / 2, W * 0.9, H * 0.8, '#c4302c', { font: "'Brush Script MT', 'Segoe Script', Georgia, cursive", weight: 700, italic: true, lit: true }); }, 0.69, 4.75, z, { px: 56, key: 'candy' });
    for (const u of [-1, 1]) awning(p, z + u * 2.9, 4.6, 2.95, 1.25, 0xc4302c, 0xf4efe4);
    for (let i = 0; i < 3; i++) { const u = z + (i - 1) * 2.6; for (const e of [0.42, -0.42]) { D.box(1.7, 0.42, u + e, 0.42, 0.05, 0.42, 0xf4f2ea); D.box(1.7, 0.66, u + e * 1.45, 0.4, 0.44, 0.05, 0xf4f2ea); for (const g of [0.16, -0.16]) D.box(1.7 + g, 0.2, u + e, 0.04, 0.42, 0.36, 0xf4f2ea, 0, 'b'); } }
  }
  { const p = k.at(-3118.6, 320.7, -0.95); p.box(0.1, 4.75, 0, 1.4, 1.35, 3.1, 0xf0cc2a); p.board(2.6, 1.1, (c, W, H) => { box(c, 0, 0, W, H, '#f0cc2a'); write(c, 'Candies', W / 2, H / 2, W * 0.85, H * 0.8, '#c4302c', { font: "'Brush Script MT', 'Segoe Script', Georgia, cursive", weight: 700, italic: true, lit: true }); }, 0.83, 4.75, 0, { px: 56 }); }
}

/** Engine 35: brown brick of 1972, three red doors toward Damen Avenue, a pole, the number of the company. */
export function engine35(k: Kit) {
  const p = k.wall(-2273.27, 404.74, -2272.58, 432.33, 5.4), D = p.draw; D.box(0.12, 5.35, 0, 0.3, 0.95, 27.8, 0xb9b2a3, CUT, 'k');
  p.board(9.5, 0.55, (c, W, H) => { box(c, 0, 0, W, H, '#b9b2a3'); write(c, 'CHICAGO FIRE DEPARTMENT', W / 2, H / 2, W * 0.95, H * 0.72, '#2c2a28', { font: SANS, weight: 800 }); }, 0.29, 5.35, 2, { px: 56 }); p.board(3.4, 0.55, (c, W, H) => { box(c, 0, 0, W, H, '#a5322b'); write(c, 'ENGINE 35', W / 2, H / 2, W * 0.86, H * 0.7, '#ffffff', { font: SANS, weight: 800 }); }, 0.29, 5.35, -9.5, { px: 56 });
  for (const z of [6.6, 1, -4.6]) { D.box(0.06, 2.2, z, 0.12, 4.3, 4.5, 0x4a4643, 0, 'kb'); D.box(0.1, 2.1, z, 0.12, 4, 4, 0xa5322b, 0, 'kb'); for (const y of [0.9, 1.7, 3.3]) D.box(0.17, y, z, 0.02, 0.05, 4, 0x7c231f, 0, 'k'); for (let i = 0; i < 4; i++) D.box(0.18, 2.5, z - 1.44 + i * 0.96, 0.03, 0.62, 0.74, 0x2d373d, M.WINDOW, 'k'); D.quad([4.5, 0.03, z + 2.1], [4.5, 0.03, z - 2.1], [0.1, 0.03, z - 2.1], [0.1, 0.03, z + 2.1], 0xb9b2a3, CUT); }
  D.box(0.08, 1.2, -9.5, 0.16, 2.5, 1.3, 0x3a3f42, 0, 'kb'); D.box(0.17, 1.5, -9.5, 0.03, 1.1, 0.8, 0x2d373d, M.WINDOW, 'k'); for (const z of [9.7, -12]) { D.box(0.06, 2.5, z, 0.12, 1.5, 1.8, 0x2a2d2f, 0, 'k'); D.box(0.13, 2.5, z, 0.02, 1.3, 1.6, 0x2d373d, M.WINDOW, 'k'); }
  P.flagpole(k.at(-2276.6, 434.5), { h: 9, flag: 'both' });
}

/** Saint Mary of the Angels School: a portal with the name on Hermitage Avenue, a cross over it. */
export function angelsSchool(k: Kit) {
  const p = k.wall(-1791.31, 607.91, -1791.85, 580.18, 5.6), WHITE = 0xd9cfba; P.portal(p, { doors: 2, name: 'SAINT MARY OF THE ANGELS SCHOOL', arch: 'round', trim: WHITE, door: 0x5a3420, steps: 0.6 });
  P.copperCross(p, { x: 0.4, y: 5.9, h: 1.7, turn: Math.PI / 2 });
}


/** The tavern at Webster and Seeley: its green sign with a web in the corner hangs from an iron bar at the round corner; black boards below. */
export function webPub(k: Kit) {
  const p = k.at(-2394.6, -163.6, -2.35), D = p.draw, y = 4.9; D.beam([0, y + 1.25, 0], [1.7, y + 1.25, 0], 0.07, IRON); D.beam([0, y + 1.9, 0], [1.5, y + 1.25, 0], 0.05, IRON); p.box(0.98, y, 0, 1.2, 2.1, 0.2, 0xb5302c); for (const s of [1, -1]) p.board(1.08, 1.96, (c, W, H) => { box(c, 0, 0, W, H, '#1f6b3f'); c.strokeStyle = 'rgba(240,235,210,.5)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W, H, W * (0.2 + i * 0.16), Math.PI, Math.PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(W, H); c.lineTo(W - Math.cos(i * 0.39) * W, H - Math.sin(i * 0.39) * W); c.stroke(); } ['WEB', 'PUB'].forEach((t, i) => write(c, t, W / 2, H * (0.28 + i * 0.38), W * 0.84, H * 0.3, '#f3eedb', { font: "Georgia, serif", weight: 900, lit: true })); }, 0.98, y, s * 0.115, { a: -s * Math.PI / 2, key: 'web', px: 80 });
}

/** Covenant Church: a pointed door between the pier and the turret of the front, a cross over it, a cap on the turret, the board on the lawn. No free photograph shows the front;
 *  the outline of the map has the turret and the recess. */
export function covenant(k: Kit) {
  const p = k.wall(-2357.58, 7.05, -2361.39, 7.17, 5.3); P.portal(p, { doors: 1, w: 1.9, h: 3.1, arch: 'pointed', trim: 0xcfc4ab, door: 0x5a3420, steps: 0.7, gable: 1.6, x: 0.02 }); P.copperCross(p, { x: 0.1, y: 19, h: 2.2, turn: Math.PI / 2 });
  { const q = k.at(-2355.9, 8.6, 0, 5.3), D = q.draw, n = 8; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, V = (t: number, r: number, y: number) => [Math.cos(t) * r, y, Math.sin(t) * r]; D.quad(V(b, 2.9, 18.6), V(a, 2.9, 18.6), V(a, 2.9, 19.5), V(b, 2.9, 19.5), 0xcfc4ab, CUT); D.quad(V(b, 2.75, 19.5), V(a, 2.75, 19.5), V(a, 0.06, 24.2), V(b, 0.06, 24.2), 0x6f9c88, M.GLOSS); } P.copperCross(q, { y: 24, h: 1.3, turn: 0 }); }
  P.parishSign(k.at(-2350.4, 2.6, Math.PI / 2), { name: 'COVENANT', lines: ['PRESBYTERIAN CHURCH', 'SUNDAY 10 AM'] });
}

/** The pool behind the club, open to the sky: a deck of grey slabs, loungers in rows, and round it a wall of brown planks with a light roof on posts. In cold months it lies covered. */
export function pool(k: Kit) {
  const on = warm(), p = k.at(-2456.1, -680, 0.812), D = p.draw, X = 15.2, Z = 5.4, Q = Math.PI / 2, WOOD = 0x6b4c36;
  const R: XZ[] = [[-2487, -667.5], [-2404, -663.2], [-2452.5, -707.5]], q = mine(p, R), y = Math.max(...q.map(([x, z]) => p.under(x, z)), p.under(0, 0)); flat(D, q, y + 0.06, 0x8d8f8e, CUT);
  D.quad([-X, y + 0.14, Z], [X, y + 0.14, Z], [X, y + 0.14, -Z], [-X, y + 0.14, -Z], on ? 0x5fc4d8 : 0x47565c, on ? M.POOL : M.FABRIC); for (const s of [1, -1]) { D.box(0, y + 0.08, s * (Z + 0.2), X * 2 + 0.8, 0.22, 0.42, 0xd9d6cc, CUT, 'b'); D.box(s * (X + 0.2), y + 0.08, 0, 0.42, 0.22, Z * 2, 0xd9d6cc, CUT, 'b'); } if (on) for (let i = -2; i <= 2; i++) D.box(0, y + 0.15, i * 1.9, X * 2 - 2, 0.012, 0.16, 0x24506b);
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) { p.frame(-11 + i * 2.6, y + 0.06, s * (Z + 2.4), s * -Q); D.box(0, 0.3, 0, 1.3, 0.08, 0.62, 0x2f3234); D.quad([-0.65, 0.34, 0.31], [-0.65, 0.34, -0.31], [-1.15, 0.85, -0.31], [-1.15, 0.85, 0.31], 0x2f3234, 0, true); D.box(0, 0.13, 0, 1.1, 0.26, 0.5, 0x3d4144, 0, 'b'); p.bump(-0.7, 0.65, -0.3, 0.3, 0, 0.34); } p.frame();
  // The planks: two sides of the triangle, a gate in the middle of each.
  for (const [a, b] of [[R[1], R[2]], [R[2], R[0]]]) { const w = k.wall(a[0], a[1], b[0], b[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), S = w.draw, h = 2.3; for (const s of [1, -1]) { const u = 1.5, v = l / 2, m = (s * (u + v)) / 2, L = v - u; w.box(0, h / 2, m, 0.16, h + 0.3, L, WOOD, M.BOARDS, 'b'); S.box(0, h + 0.2, m, 0.3, 0.1, L, 0x2f2a26); const n = Math.round(L / 4); for (let i = 0; i <= n; i++) { const z = s * (u + (L * i) / n); S.box(-0.2, 1.7, z, 0.14, 3.5, 0.14, 0x2b2e30, 0, 'b'); } S.box(-1.3, 3.5, m, 2.6, 0.16, L, 0x3a3d3f); } }
}
