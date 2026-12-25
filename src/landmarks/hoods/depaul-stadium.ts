import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { person } from '../exteriors/figures';
import { box, clear, SERIF, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { B, CUT, face, light } from './depaul-parts';
import * as P from './parts';
import { inside } from './northcenter-shops';

/** Cacciatore Stadium and Wish Field, after a picture of its corner on Belden and a photo from the train platform: a brick wall with piers and posters, a fence of black mesh on it, the
 *  corner two storeys high; behind it rows of seats go down to the ball field, which the soccer teams share. Steps, dugouts and seats stand where the map has them. */
const br = 0x82523f, con = 0xb9b6ac, blk = 0x1f2326, FRONT = 3.3;

/** Mesh between black posts on top of a wall, from z0 to z1. */
function mesh(p: Place, z0: number, z1: number, y: number, h: number) { const D = p.draw, n = Math.max(1, Math.round((z1 - z0) / 1.5)); p.thin.quad([-0.15, y, z1], [-0.15, y, z0], [-0.15, y + h, z0], [-0.15, y + h, z1], blk, M.MESH); for (let i = 0; i <= n; i++) D.box(-0.15, y + h / 2, z0 + ((z1 - z0) * i) / n, 0.07, h, 0.07, blk, 0, 'b'); D.box(-0.15, y + h, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, blk); }
const poster = (n: number): Draw => (c, w, h) => { box(c, 0, 0, w, h, ['#1f3f86', '#28508f', '#17346f'][n % 3]); c.fillStyle = 'rgba(120,170,230,.5)'; c.beginPath(); c.arc(w * (0.3 + (n % 3) * 0.2), h * 0.42, w * 0.3, 0, 7); c.fill(); c.strokeStyle = '#e9eef6'; c.lineWidth = w * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.4, h * 0.3); c.lineTo(w * 0.52, h * 0.52); c.lineTo(w * 0.4, h * 0.74); c.moveTo(w * 0.52, h * 0.52); c.lineTo(w * 0.72, h * 0.7); c.moveTo(w * 0.43, h * 0.38); c.lineTo(w * 0.7, h * 0.32); c.stroke(); c.fillStyle = '#e9eef6'; c.beginPath(); c.arc(w * 0.4, h * 0.2, w * 0.08, 0, 7); c.fill(); };
/** The wall toward the street between two mapped corners. */
function street(k: Kit, ax: number, az: number, bx: number, bz: number, y: number) {
  const p = k.wall(ax, az, bx, bz, y), D = p.draw, l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 4.3)), u = l / n; face(D, 0, -l / 2, l / 2, -1, FRONT, br, B); face(D, -0.3, -l / 2, l / 2, -1, FRONT, br, B); D.box(0.04, 0.05, 0, 0.12, 0.9, l, con, CUT, 'kb'); D.box(-0.1, FRONT, 0, 0.5, 0.2, l, con, CUT);
  p.block([[-0.3, -l / 2], [0.02, -l / 2], [0.02, l / 2], [-0.3, l / 2]], -1, FRONT + 1.7);
  for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5); for (const e of [-u * 0.21, u * 0.21]) { D.box(0.05, 1.75, z + e, 0.08, 1.5, u * 0.36, blk, 0, 'k'); p.board(u * 0.32, 1.36, poster(i), 0.1, 1.75, z + e, { key: `cps${i % 3}`, px: 56 }); } D.box(0.07, 0.94, z, 0.16, 0.14, u * 0.84, con, CUT, 'klr'); mesh(p, z - u / 2 + 0.35, z + u / 2 - 0.35, FRONT + 0.1, 1.5); }
  for (let i = 0; i <= n; i++) { const z = -l / 2 + u * i; D.box(0, FRONT / 2 + 0.35, z, 0.62, FRONT + 1.9, 0.62, br, B, 'b'); D.box(0, FRONT + 1.42, z, 0.8, 0.36, 0.8, con, CUT); D.box(0, 0.05, z, 0.74, 0.9, 0.74, con, CUT, 'b'); if (i % 3 === 1) { D.box(-0.1, FRONT + 2.4, z, 0.06, 1.7, 0.06, 0x8a8f92); D.box(0, FRONT + 3.3, z, 0.42, 0.2, 0.3, 0xe7e4d6, M.LAMP); } }
}
export function stadium(k: Kit) {
  const y = k.ground(-195, -430), Y = k.ground(-222, -430); // the turf, and the street
  street(k, -217.7, -458.3, -217.0, -417.6, Y); street(k, -216.6, -489.4, -215.5, -458.4, Y); street(k, -206.6, -408.1, -181.2, -409, k.ground(-195, -405.5));
  // Seats: broad steps of concrete with benches of aluminum, down to the field. Every step can be climbed.
  const p = k.at(-212, -437, 0, y), D = p.draw, stand = (x0: number, x1: number, z0: number, z1: number, n: number, west: boolean, gap: number[]) => {
    for (let i = 0; i < n; i++) { const h = 0.35 + (i * (FRONT - 0.5)) / (n - 1), a = west ? x1 - ((x1 - x0) * (i + 1)) / n : x0, b = west ? x1 - ((x1 - x0) * i) / n : x1, c = west ? z0 : z0 + ((z1 - z0) * i) / n, d = west ? z1 : z0 + ((z1 - z0) * (i + 1)) / n; p.box((a + b) / 2, h / 2 - 0.4, (c + d) / 2, b - a, h + 0.8, d - c, 0xc3c0b7, CUT, 'b');
      if (i === n - 1) continue; const L = west ? [z0, z1] : [x0, x1], cut = [L[0], ...gap.filter((g) => g > L[0] + 1 && g < L[1] - 1).flatMap((g) => [g - 0.7, g + 0.7]), L[1]]; for (let j = 0; j < cut.length; j += 2) { const m = (cut[j] + cut[j + 1]) / 2, w = cut[j + 1] - cut[j] - 0.1; if (west) D.box(a + 0.25, h + 0.4, m, 0.3, 0.06, w, 0xd5d8d8); else D.box(m, h + 0.4, d - 0.25, w, 0.06, 0.3, 0xd5d8d8); for (const e of [-w / 2 + 0.4, 0, w / 2 - 0.4]) if (west) D.box(a + 0.25, h + 0.19, m + e, 0.2, 0.38, 0.08, 0x8d9294, 0, 'tb'); else D.box(m + e, h + 0.19, d - 0.25, 0.08, 0.38, 0.2, 0x8d9294, 0, 'tb'); } } };
  stand(-5.2, 0.9, -21, 9.5, 6, true, [-12.6, -4.2, 4.7]); stand(-3.8, 0.4, -51.5, -21.2, 4, true, [-48, -39.7, -31.6]); stand(5.6, 30.6, 22.2, 28.0, 6, false, [13.4, 21.4]);
  // The ground the mapped stand stood on is open below: a walk of concrete.
  { const R: XZ[] = [[-217.7, -458.3], [-216.9, -412.6], [-211.7, -407.9], [-181.2, -409], [-181.3, -411.9], [-179.5, -411.9], [-179.6, -416], [-204.6, -416], [-209.2, -420], [-209.6, -441], [-211, -491.4], [-214.9, -491.3], [-214.9, -489.5], [-216.6, -489.4], [-215.5, -458.4]]; const q = k.at(-212, -437, 0, y); flat(q.draw, R.map(([x, z]): XZ => [x + 212, z + 437]), 0.03, 0xb7b2a8, CUT); q.floor(-6, -51.6, 2.4, 29, 0.03, 0xb7b2a8, 0, 0); q.floor(2.4, 21, 32.6, 28.4, 0.03, 0xb7b2a8, 0, 0); p.frame(); }
  // Dugouts: a roof over a bench, open to the diamond.
  for (const [x, z, a] of [[-209.2, -433.2, 0], [-190.8, -416.3, Math.PI / 2]] as const) { const q = k.at(x, z, a, y), S = q.draw; q.box(-0.2, 1.15, 0, 0.24, 2.3, 14.6, br, B, 'b'); q.box(0.75, 2.4, 0, 2.3, 0.2, 15, 0x2c3f73); for (const e of [-7.3, 7.3]) q.box(0.7, 1.15, e, 1.9, 2.3, 0.2, br, B, 'b'); for (const e of [-3.6, 0, 3.6]) S.box(1.75, 1.15, e, 0.1, 2.3, 0.1, 0x8d9294, 0, 'tb'); S.box(0.25, 0.46, 0, 0.36, 0.08, 13.6, 0x9b8a6a, M.BOARDS); for (const e of [-6, -2, 2, 6]) S.box(0.25, 0.22, e, 0.3, 0.44, 0.08, 0x8d9294, 0, 'tb'); q.board(11, 0.17, (c, w, h) => { box(c, 0, 0, w, h, '#2c3f73'); write(c, 'DEPAUL', w / 2, h / 2, w * 0.4, h * 0.9, '#e9eef6'); }, 1.92, 2.4, 0, { px: 60, key: 'dug' }); }
  P.backstop(k.at(-208, -417, Math.PI / 4, y), { w: 9, h: 5 });
  // Goals for soccer, a booth for the press at the middle line, blue cloth on the fence toward the tracks.
  for (const [x, z, a] of [[-173.6, -521.5, -Math.PI / 2], [-172.4, -424.5, Math.PI / 2]] as const) { const q = k.at(x, z, a, y), S = q.draw, w = 3.66, wh = 0xf2f1ec; for (const s of [1, -1]) { S.beam([0, 0, s * w], [0, 2.44, s * w], 0.12, wh); S.beam([0, 2.44, s * w], [-1, 2.44, s * w], 0.07, wh); S.beam([-1, 2.44, s * w], [-2, 0, s * w], 0.07, wh); q.post(0, s * w, 0.08, 0, 2.4); q.thin.quad([0, 0, s * w], [-2, 0, s * w], [-1, 2.44, s * w], [0, 2.44, s * w], 0xe5e7e6, M.MESH); } S.beam([0, 2.44, -w], [0, 2.44, w], 0.12, wh); S.beam([-2, 0.05, -w], [-2, 0.05, w], 0.07, wh); q.thin.quad([-2, 0, w], [-2, 0, -w], [-1, 2.44, -w], [-1, 2.44, w], 0xe5e7e6, M.MESH); q.thin.quad([-1, 2.44, w], [-1, 2.44, -w], [0, 2.44, -w], [0, 2.44, w], 0xe5e7e6, M.MESH); q.fence(-2, -w, -2, w, 0, 2); }
  { const q = k.at(-137.6, -473, Math.PI, y), S = q.draw; q.box(0, 1.3, 0, 2.8, 2.6, 5, br, B, 'b'); q.box(0, 3.5, 0, 3, 1.9, 5.4, 0xdcdedd); S.box(0.1, 4.55, 0, 3.6, 0.2, 6, 0x2c3f73); q.frame(1.5, 0, 0, 0); light(S, 3.0, 0, 4.6, 1.1, { cols: 5, rows: 1, frame: 0x3a4148, glass: 0x33424c, sill: false, lit: 1 }); q.frame(); S.box(0.1, 5.4, 0, 0.3, 1.5, 5, 0x1c2f63); q.board(4.7, 1.3, (c, w, h) => { box(c, 0, 0, w, h, '#1c2f63'); write(c, 'WISH FIELD', w / 2, h * 0.24, w * 0.9, h * 0.3, '#f1f3f6'); write(c, 'HOME 2   12:45   VISITOR 1', w / 2, h * 0.68, w * 0.92, h * 0.26, '#ffc24a', { lit: true }); }, 0.27, 5.4, 0, { px: 70 }); }
  { const q = k.at(-216.2, -508, 0, y); q.board(17, 1.7, (c, w, h) => { box(c, 0, 0, w, h, '#2f8fc4'); write(c, 'DEPAUL', w / 2, h / 2, w * 0.4, h * 0.6, '#f2f5f7'); }, 0, 1.05, 0, { both: true, px: 32 }); for (let i = 0; i <= 5; i++) q.draw.box(-0.02, 1, -8.5 + i * 3.4, 0.07, 2.1, 0.07, 0x6f7579, 0, 'b'); }
  corner(k, Y);
}
/** The corner on Belden beside the tracks: tickets under a flat steel canopy, a wide window above, the name between. */
function corner(k: Kit, Y: number) {
  const R: XZ[] = [[-217.0, -417.6], [-216.9, -412.6], [-211.7, -407.9], [-206.6, -408.1], [-206.8, -413.6], [-211.6, -417.7]], H = 6.8, p = k.at(-212, -412.8, 0, Y), D = p.draw, r = R.map(([x, z]): XZ => [x + 212, z + 412.8]); p.block(r, -1, H + 0.2); flat(D, r, H - 0.1, 0xa39f96, CUT);
  r.forEach((a, i) => {
    const b = r[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); face(D, 0, -l / 2, l / 2, -1, H, br, B); D.box(0.05, H - 0.1, 0, 0.3, 0.24, l, con, CUT); D.box(0.04, 0.05, 0, 0.1, 0.9, l, con, CUT, 'kb');
    p.thin.quad([-0.1, H, l / 2], [-0.1, H, -l / 2], [-0.1, H + 1.3, -l / 2], [-0.1, H + 1.3, l / 2], blk, M.MESH); D.box(-0.1, H + 1.3, 0, 0.08, 0.08, l, blk); if (i > 2) return;
    const w = i === 1 ? 4.6 : 2; light(D, 4.4, 0, w, 1.7, { cols: 1, rows: 1, frame: blk, glass: 0x8fa3ad, trim: con }); if (i === 1) { D.box(0.06, 1.75, 0, 0.12, 1.7, 4.4, 0x9ba0a1, M.CORRUGATED, 'k'); D.box(0.1, 0.8, 0, 0.24, 0.16, 4.8, con, CUT, 'k'); } else { light(D, 0.95, 0, 1.7, 1.6, { cols: 2, rows: 1, frame: blk, glass: 0x2c4a86, trim: con, lit: 1 }); }
    D.box(0.6, 3.05, 0, 1.3, 0.26, l + 0.7, 0x3a3f43); if (i === 1) p.board(5.4, 0.5, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'CACCIATORE STADIUM', W / 2, h / 2, W * 0.98, h * 0.84, '#2b2f33', { font: SERIF, weight: 700 }); }, 1.24, 3.48, 0, { on: true, cut: true, px: 90 });
  }); p.frame();
  for (const [x, z] of r.slice(0, 4)) { D.box(x, H / 2 + 0.4, z, 0.8, H + 2.6, 0.8, br, B, 'b'); D.box(x, H + 1.65, z, 1.02, 0.4, 1.02, con, CUT); D.box(x, 4.0, z, 0.96, 0.4, 0.96, con, CUT); D.box(x, 0.1, z, 0.96, 1.0, 0.96, con, CUT, 'b'); }
}

/** St. Vincent de Paul in talk with two students, bronze on a round of stone in the circle named after him. The figures are ours, after a description. */
export function vincent(k: Kit) {
  const p = k.at(-453.4, -517.9, 0), S = p.draw, br0 = 0x6a5238, y = 0.18; S.cyl(0, 0, -0.1, y, 2.5, 2.5, 24, 0xbfb6a3, CUT); p.block(Array.from({ length: 10 }, (_, i): XZ => [Math.cos((i * Math.PI) / 5) * 2.45, Math.sin((i * Math.PI) / 5) * 2.45]).reverse(), -0.2, y);
  p.frame(-0.35, y, 0, 0); person(S, { k: 1.12, rh: [0.42, 1.2, 0.3], lh: [0.3, 1.05, -0.25], re: [-0.4, -1, 0.5], le: [-0.5, -1, -0.5], look: [0.1, -0.1], rf: [0.1, 0, 0.13], lf: [-0.06, 0, -0.13] }, { skin: br0, cloth: br0, code: M.GLOSS, hem: 0.72, flare: 1.05, bulk: 1.15 });
  p.frame(0.95, y, 0.85, Math.PI * 0.75); person(S, { k: 1.06, rh: [0.3, 1.0, 0.1], lh: [0.3, 1.0, -0.1], re: [-0.4, -1, 0.5], le: [-0.4, -1, -0.5], look: [0, 0.05], rf: [0.08, 0, 0.13], lf: [-0.06, 0, -0.13] }, { skin: br0, cloth: br0, code: M.GLOSS }); S.box(0.34, 1.06, 0, 0.24, 0.05, 0.36, 0x5a4530, M.GLOSS); p.frame(0.85, y, -0.95, -Math.PI * 0.75); person(S, { k: 1.02, rh: [0.12, 0.85, 0.3], lh: [0.32, 1.15, -0.12], re: [-0.4, -1, 0.5], le: [-0.4, -1, -0.5], look: [0, 0.05], rf: [0.08, 0, 0.13], lf: [-0.06, 0, -0.13] }, { skin: br0, cloth: br0, code: M.GLOSS }); p.frame(); for (const [x, z] of [[-0.35, 0], [0.95, 0.85], [0.85, -0.95]]) p.post(x, z, 0.35, y, y + 1.8);
}
export function stadiumGround(g: Game) {
  for (const [x, z] of [[-202.8, -435], [-190.8, -414.1], [-210.7, -433.2]]) clear(g, x, z, 3.2, { trees: false, furniture: false, buildings: true, doors: true });
  const home: XZ = [-203.6, -421]; repave(g, [home, ...Array.from({ length: 13 }, (_, i): XZ => { const a = (i / 12) * (Math.PI / 2); return [home[0] + Math.cos(a) * 27, home[1] - Math.sin(a) * 27]; })], { [C.PITCH]: C.INFIELD, [C.LAWN]: C.INFIELD, [C.GRASS]: C.INFIELD }, true);
  g.world.clearing([[-219, -491], [-219, -406], [-178, -406], [-178, -418], [-206, -418], [-206, -491]], { furniture: false, cars: false });
}

/** Apollo Theater on Lincoln Avenue, after a photo taken in the evening: tan stucco with grooves that rise to a flat peak, a low lobby in front of the hall, letter boards to the street and over the doors. */
export function apollo(k: Kit) {
  const y = k.ground(-236, -912), tan = 0xb3a184, deep = 0x8c7a5c, p = k.at(-226, -893, 0, y), D = p.draw, lobby: XZ[] = [[-238.58, -905.68], [-238.42, -896.5], [-225.97, -905.59], [-232.51, -911.76]], main: XZ[] = [[-238.42, -896.5], [-238.39, -894.74], [-237.69, -894.49], [-237.84, -870.98], [-233.73, -867.07], [-210.8, -891.22], [-225.97, -905.59]];
  for (const [ring, H, low] of [[main, 11.2, false], [lobby, 6, true]] as const) {
    const r = ring.map(([x, z]): XZ => [x + 226, z + 893]); flat(D, r, H - 0.1, 0x9b958a, CUT); p.block(r, -1, H);
    r.forEach((a, i) => {
      const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), peak = l > 7 ? 1.3 : 0; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); face(D, 0, -l / 2, l / 2, -1, H, tan, CUT); D.box(0.04, 0.1, 0, 0.1, 0.8, l, deep, CUT, 'kb'); const w = Math.min(l * 0.3, 4.5);
      if (peak) { D.quad([0, H, l / 2 - 0.6], [0, H, -l / 2 + 0.6], [0, H + peak, -w * 0.4], [0, H + peak, w * 0.4], tan, CUT); D.quad([-0.3, H, -l / 2 + 0.6], [-0.3, H, l / 2 - 0.6], [-0.3, H + peak, w * 0.4], [-0.3, H + peak, -w * 0.4], tan, CUT); for (const s of [1, -1]) { D.beam([-0.12, H, s * (l / 2 - 0.6)], [-0.12, H + peak, s * w * 0.4], 0.3, 0xcbb890); D.beam([0.03, H - 1.2, s * w], [0.03, H - 0.4, s * w * 0.35], 0.16, deep); D.box(0.03, H - 1.2, s * (w + l / 2) / 2, 0.08, 0.16, l / 2 - w - 0.3, deep, 0, 'k'); } D.box(0.03, H - 0.4, 0, 0.08, 0.16, w * 0.7, deep, 0, 'k'); } else D.box(-0.12, H, 0, 0.3, 0.24, l, 0xcbb890, CUT);
      if (low && i === 3) { light(D, 0.1, -0.6, 5.6, 2.9, { cols: 4, rows: 1, frame: blk, glass: 0x8f8a78, lit: 1, sill: false }); letters2(p, ['THE HIT PLAY', 'NOW IN ITS SECOND YEAR'], 5.8, 1.4, 0.16, 3.75, -0.6); D.box(0.07, 3.75, -0.6, 0.14, 1.56, 6, blk, 0, 'k'); }
      if (low && i === 2) { light(D, 0.9, 1, 3.2, 2.3, { cols: 3, rows: 1, frame: blk, glass: 0x8f8a78, lit: 1, trim: tan }); D.box(1.0, 4.4, -1.6, 2.0, 1.7, 0.4, blk); for (const s of [1, -1]) p.board(1.9, 1.5, board(['NEW SEASON', 'THIS FALL']), 1.0, 4.4, -1.6 + s * 0.22, { on: true, a: (-s * Math.PI) / 2, px: 90, key: 'apb' }); for (const s of [1, -1]) p.board(2.3, 0.6, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'APOLLO', W / 2, h / 2, W * 0.98, h * 0.92, '#7a4fd0', { lit: true }); }, 1.0, 5.6, -1.6 + s * 0.05, { on: true, a: (-s * Math.PI) / 2, cut: true, px: 80, key: 'apo' }); D.box(1, 5.6, -1.6, 2.2, 0.08, 0.06, blk); }
      if (!low && i === 5) for (const [j, e] of [-6.5, -2.2, 2.2, 6.5].entries()) { D.box(0.05, 1.8, e, 0.1, 3.6, 3.2, 0x2f2c28, 0, 'kb'); inside(p, 'art', 0.115, 0.6, 3.2, e - 1.4, e + 1.4, j); /* cases with posters */ light(D, 6.2, e, 2.2, 1.8, { cols: 2, rows: 1, frame: blk, trim: tan }); }
    }); p.frame();
  }
}
const board = (l: string[]): Draw => (c, w, h) => { box(c, 0, 0, w, h, '#f1ecd9'); l.forEach((t, i) => write(c, t, w / 2, (h * (i + 0.5)) / l.length, w * 0.9, (h / l.length) * 0.56, '#1d1b18', { weight: 700, lit: false })); };
const letters2 = (p: Place, l: string[], w: number, h: number, x: number, y: number, z: number) => p.board(w, h, board(l), x, y, z, { on: true, px: 80 });
