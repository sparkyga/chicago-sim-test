import { M } from '../../../game/art';
import { box, SANS, write, type Draw, type Kit, type Place } from '../kit';
import { PALE, WALL, ZINC } from './strip';

/** Things that stand along the trail. Each is given a place whose +x points at the path. */
const G = M.GLOSS, CUT = M.CONCRETE, WOOD = 0xb08a5c, TEAL = '#1c7a94', DEEP = '#17566a';
/** Turn that points +x from one spot to another. */
export const toward = (x: number, z: number, tx: number, tz: number) => Math.atan2(-(tz - z), tx - x);

/** The lamps of the trail: a steel tube that leans back a little and then bows far over the path. */
export function bow(p: Place) {
  const D = p.draw; D.cyl(0, 0, -0.1, 0.06, 0.17, 0.16, 10, 0x7f8684, G);
  D.tube([[0, 0, 0], [-0.17, 1.3, 0], [-0.2, 2.5, 0], [-0.02, 3.6, 0], [0.42, 4.5, 0], [1.1, 5.08, 0], [1.9, 5.28, 0], [2.55, 5.24, 0]], [0.088, 0.085, 0.08, 0.074, 0.068, 0.06, 0.052, 0.046], 7, ZINC, G);
  D.box(2.7, 5.2, 0, 0.72, 0.06, 0.24, 0x6d7577, G); D.box(2.72, 5.155, 0, 0.56, 0.03, 0.18, 0xffe9c0, M.LAMP); p.post(-0.05, 0, 0.12, -0.2, 3.2);
}
/** Park lamp: a post of washed concrete, a black collar, a glass acorn. */
export function acorn(p: Place, h = 3.5) {
  const D = p.draw; D.cyl(0, 0, -0.2, 0.45, 0.2, 0.17, 8, 0x9d978b, CUT); D.cyl(0, 0, 0.45, h, 0.11, 0.075, 8, 0xa8a195, CUT, false); D.tube([[0, h, 0], [0, h + 0.12, 0], [0, h + 0.3, 0]], [0.09, 0.12, 0.19], 10, 0x1f2325, G);
  D.tube([[0, h + 0.3, 0], [0, h + 0.5, 0], [0, h + 0.72, 0], [0, h + 0.88, 0]], [0.16, 0.21, 0.17, 0.07], 10, 0xfff0d0, M.LAMP); D.tube([[0, h + 0.86, 0], [0, h + 0.94, 0], [0, h + 1.06, 0]], [0.09, 0.05, 0.015], 8, 0x1f2325, G); p.post(0, 0, 0.17, -0.2, h);
}
/** Concrete bench with wooden slats, `w` wide, to sit on facing +x. */
export function bench(p: Place, w = 2.4, back = true) {
  const D = p.draw; D.box(0, 0.17, 0, 0.42, 0.42, w, WALL, CUT, 'b'); for (let i = 0; i < 4; i++) D.box(-0.19 + i * 0.135, 0.43, 0, 0.12, 0.05, w - 0.06, WOOD, M.BOARDS);
  if (back) { for (const s of [0.36, -0.36]) D.beam([-0.22, 0.36, s * w], [-0.36, 0.92, s * w], 0.06, ZINC, G); for (let i = 0; i < 3; i++) D.box(-0.27 - i * 0.035, 0.58 + i * 0.14, 0, 0.04, 0.115, w - 0.06, WOOD, M.BOARDS); }
  p.bump(-0.36, 0.26, -w / 2, w / 2, 0, 0.455).seat(w, 0.455);
}
/** Steel hoops to lock a bike to, `n` in a row along z. */
export function hoops(p: Place, n = 5) { const D = p.draw; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * 0.85; D.tube([[-0.38, 0, z], [-0.38, 0.6, z], [-0.27, 0.82, z], [0.27, 0.82, z], [0.38, 0.6, z], [0.38, 0, z]], [0.03, 0.03, 0.03, 0.03, 0.03, 0.03], 6, ZINC, G); p.fence(-0.38, z, 0.38, z, -0.2, 0.82); } }
export function bin(p: Place) { const D = p.draw; for (const [z, c] of [[-0.36, 0x2f6d9c], [0.36, 0x3d4347]] as const) { D.cyl(0, z, 0, 0.92, 0.27, 0.29, 10, c); D.cyl(0, z, 0.92, 1.02, 0.31, 0.24, 10, 0x2a2e30, G); p.post(0, z, 0.3, 0, 1); } }
/** Block of Lemont limestone, rough on all sides. */
export function rock(p: Place, l: number, h: number, w: number, seed = 1) {
  const D = p.draw, r = (i: number) => (((seed * 37 + i * 53) % 17) / 17 - 0.5) * 0.24, X = l / 2, Z = w / 2, B = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(([x, z], i) => [x + r(i), -0.3, z + r(i + 4)]), T = B.map((b, i) => [b[0] * 0.93 + r(i + 8) * 0.5, h + r(i + 12) * 0.6, b[2] * 0.9 + r(i + 16) * 0.5]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; D.quad(B[j], B[i], T[i], T[j], 0xc9c0ae, M.ROCK); } D.quad(T[3], T[2], T[1], T[0], 0xd4ccbc, M.ROCK); p.bump(-X, X, -Z, Z, -0.3, h);
}

const STOPS: [string, number][] = [['RIDGEWAY', 0], ['KIMBALL', 0.45], ['HUMBOLDT', 0.95], ['CALIFORNIA', 1.2], ['WESTERN', 1.7], ['MILWAUKEE', 1.94], ['DAMEN', 2.18], ['WOOD', 2.46], ['WALSH PARK', 2.7]];
/** Miles from the west end at x; the loop in Walsh Park is another 80 m. The board and the distances on the posts come from this. */
export const mile = (x: number) => 2.7 - ((-1523 - x) * 1.012 + 80) / 1609.34;
/** Welcome board: the line of the trail with its ways up, and a dot where one stands. +x is the side one reads. */
export function board(p: Place, x: number) {
  const D = p.draw; for (const s of [0.95, -0.95]) { D.cyl(0, s, -0.2, 1.95, 0.045, 0.045, 8, ZINC, G); p.post(0, s, 0.08, 0, 1.9); }
  D.box(0.03, 1.4, 0, 0.05, 0.95, 2.6, 0xe9ebe6); p.block([[-0.04, -1.3], [0.08, -1.3], [0.08, 1.3], [-0.04, 1.3]], 0.9, 1.9);
  const art: Draw = (c, W, H) => {
    const X = (m: number) => W * (0.07 + (0.86 * m) / 2.7), me = mile(x);
    box(c, 0, 0, W, H, '#f3f4ef'); box(c, 0, 0, W, H * 0.2, DEEP); write(c, 'THE 606', W * 0.12, H * 0.1, W * 0.18, H * 0.13, '#ffffff', { weight: 900 }); write(c, 'WELCOME', W * 0.34, H * 0.105, W * 0.16, H * 0.09, '#ffffff', { weight: 700 });
    c.strokeStyle = '#d8dcd6'; c.lineWidth = 2; for (let i = 1; i < 22; i++) { c.beginPath(); c.moveTo((W * i) / 22, H * 0.24); c.lineTo((W * i) / 22, H * 0.97); c.stroke(); } for (const y of [0.36, 0.84]) { c.beginPath(); c.moveTo(0, H * y); c.lineTo(W, H * y); c.stroke(); }
    c.strokeStyle = '#c3c9c4'; c.beginPath(); c.moveTo(X(1.2), H * 0.24); c.lineTo(X(2.45), H * 0.97); c.stroke(); box(c, X(0), H * 0.575, X(2.7) - X(0), H * 0.05, DEEP);
    STOPS.forEach(([t, m], i) => { c.fillStyle = TEAL; c.beginPath(); c.arc(X(m), H * 0.6, H * 0.034, 0, 7); c.fill(); write(c, t, Math.min(W * 0.94, Math.max(W * 0.06, X(m))), H * (i % 2 ? 0.74 : 0.48), W * 0.105, H * 0.05, '#2a3a3c', { font: SANS, weight: 700 }); });
    c.fillStyle = '#d9672f'; c.beginPath(); c.arc(X(me), H * 0.6, H * 0.055, 0, 7); c.fill(); write(c, 'YOU ARE HERE', Math.min(W * 0.9, Math.max(W * 0.1, X(me))), H * 0.3, W * 0.14, H * 0.045, '#d9672f', { font: SANS, weight: 800 });
    write(c, 'A FREIGHT LINE UNTIL 2001. A PARK SINCE 2015. 2.7 MILES, NO TRAFFIC LIGHTS.', W * 0.5, H * 0.92, W * 0.84, H * 0.05, '#2a3a3c', { font: SANS, weight: 600 });
  };
  p.board(2.5, 0.9, art, 0.062, 1.4, 0, { px: 200, key: `606:${Math.round(x)}` }); p.board(2.5, 0.9, (c, W, H) => { box(c, 0, 0, W, H, DEEP); write(c, 'THE 606', W / 2, H / 2, W * 0.6, H * 0.5, '#ffffff', { weight: 900 }); }, -0.002, 1.4, 0, { a: Math.PI, px: 80, key: '606:back' });
}
/** Post with blades that point along the path, each with a coloured dot for the arrow. +x is one of the two sides one reads, and its right is east. */
export function fingers(p: Place, west: [string, number][], east: [string, number][]) {
  const D = p.draw, dots = ['#e4572e', '#8fb339', '#e9b44c']; D.box(0, 1.35, 0, 0.09, 3, 0.09, 0x1c7a94, G); p.post(0, 0, 0.1, 0, 2.8);
  const put = (t: string, d: number, y: number, s: 1 | -1, i: number) => { D.box(0, y, s * 0.6, 0.05, 0.2, 1.1, 0x1c7a94); for (const f of [0, 1]) p.board(1.08, 0.18, (c, W, H) => { const end = (s > 0) === !f; box(c, 0, 0, W, H, TEAL); write(c, t, W * (end ? 0.47 : 0.53), H * 0.52, W * 0.52, H * 0.56, '#ffffff', { font: SANS, weight: 700 }); write(c, d.toFixed(1), W * (end ? 0.86 : 0.14), H * 0.54, W * 0.12, H * 0.42, '#d7edf2', { font: SANS, weight: 600 }); const x = W * (end ? 0.09 : 0.91); c.fillStyle = dots[i % 3]; c.beginPath(); c.arc(x, H / 2, H * 0.4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = H * 0.1; const e = end ? -1 : 1; c.beginPath(); c.moveTo(x - e * H * 0.2, H / 2); c.lineTo(x + e * H * 0.18, H / 2); c.moveTo(x, H * 0.32); c.lineTo(x + e * H * 0.18, H / 2); c.lineTo(x, H * 0.68); c.stroke(); }, f ? -0.03 : 0.03, y, s * 0.6, { a: f * Math.PI, px: 190, key: `606:${t}${d.toFixed(1)}${f}` }); };
  west.forEach(([t, d], i) => put(t, d, 2.68 - i * 0.24, 1, i)); east.forEach(([t, d], i) => put(t, d, 2.68 - i * 0.24, -1, i));
}
/** Drinking fountain with a bowl for dogs. */
export function drink(p: Place) { const D = p.draw; D.cyl(0, 0, 0, 0.92, 0.15, 0.13, 10, 0x2f4a3c, G); D.cyl(0, 0, 0.92, 1, 0.24, 0.27, 12, ZINC, G); D.cyl(0.28, 0, 0, 0.12, 0.2, 0.22, 12, ZINC, G); D.tube([[-0.05, 1, 0], [-0.02, 1.1, 0], [0.06, 1.1, 0]], [0.02, 0.02, 0.015], 6, ZINC, G); p.post(0, 0, 0.26, 0, 1); }
/** Steps to sit on, `w` wide and three deep. Here and there a seat and a back of wooden slats is let into the concrete, never two in line. +x is the way one looks. */
export function bleachers(p: Place, w: number, rows = 3) {
  const D = p.draw, n = Math.round(w / 1.5);
  for (let r = 0; r < rows; r++) {
    const x = -r * 0.82, h = 0.44 * (r + 1); D.box(x - 0.41, h / 2 - 0.05, 0, 0.84, h + 0.1, w, PALE, CUT, 'b'); p.bump(x - 0.83, x, -w / 2, w / 2, 0, h);
    for (let i = 0; i < n; i++) if ((i * 5 + r * 3) % 4 !== 1) { const z = -w / 2 + (w * (i + 0.5)) / n, l = w / n - 0.16; for (let j = 0; j < 5; j++) D.box(x - 0.12 - j * 0.14, h + 0.02, z, 0.12, 0.05, l, WOOD, M.BOARDS, 'b'); if (r + 1 < rows) for (let j = 0; j < 3; j++) D.box(x - 0.795, h + 0.13 + j * 0.13, z, 0.05, 0.11, l, WOOD, M.BOARDS, 'k'); if (!r) p.frame(-0.28, 0, z).seat(l, h + 0.045, [0.36, -0.36]).frame(); }
  }
}
export const spot = (k: Kit, x: number, z: number, y: number, tx: number, tz: number) => k.at(x, z, toward(x, z, tx, tz), y);
