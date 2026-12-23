import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import type { Shape } from '../../world/build/shape';
import { turned } from '../shows/furniture';
import { dice, Face, facing, type P3, type Prints, rod, tone, words } from '../shows/kit';
import { shell } from '../shows/shell';
import { BLUE, DEEP, RED, WHITE } from './hull';
import { CEIL, CHANGE, half, HALL, SHOP } from './plan';

const TOP = CEIL + 0.03, EDGE = 8.1;
type C2 = CanvasRenderingContext2D;
const board = (bg: string, lines: [string, number, number, string, number?][]) => (c: C2, w: number, h: number) => { c.fillStyle = bg; c.fillRect(-4, -4, w + 8, h + 8); for (const [t, y, s, k, wd] of lines) words(c, t, w / 2, h * y, w * (wd ?? 0.9), h * s, k, 800); };

/** Bicycle on its wheels, pointing along local x. */
function bike(S: Shape, x: number, y: number, z: number, a: number, c: number) {
  turned(S, x, y, z, a, () => {
    for (const q of [-0.52, 0.54]) S.hoop(q, 0.34, 0, 0.34, 0.018, 16, 0x26282a, 0xb9bec0);
    const P: Record<string, P3> = { r: [-0.52, 0.34, 0], bb: [-0.08, 0.3, 0], s: [-0.24, 0.82, 0], h: [0.36, 0.86, 0], f: [0.54, 0.34, 0] };
    for (const [p, q, w] of [['r', 'bb', 0.026], ['r', 's', 0.022], ['bb', 's', 0.034], ['bb', 'h', 0.04], ['s', 'h', 0.034], ['h', 'f', 0.028]] as const) S.beam(P[p], P[q], w, c);
    S.beam([-0.24, 0.82, 0], [-0.27, 0.93, 0], 0.026, 0x8b9195); S.box(-0.28, 0.95, 0, 0.25, 0.05, 0.13, 0x26282a); S.beam([0.36, 0.86, 0], [0.33, 1.0, 0], 0.028, 0x8b9195); S.beam([0.33, 1.0, -0.27], [0.33, 1.0, 0.27], 0.026, 0x26282a); S.box(0.45, 0.78, 0, 0.26, 0.2, 0.3, 0x9a7754, M.LOUVER); S.cylZ(-0.08, 0.3, 0, 0.09, 0.03, 10, 0x8b9195);
  });
}

/** Ground floor between the openings: hall with a snack window, changing rooms, and the rental shop. */
export function rooms(B: Builder, art: Prints, warm: boolean) {
  const D = B.draw, r = dice(31), wall = { h: WHITE }, side = (x: number) => half(x) - 0.42;
  /** Cross wall at x from one z to another, and lengthwise wall at z, seen from both sides. */
  const cross = (x: number, a: number, b: number, holes: { u0: number; u1: number; v0: number; v1: number }[] = [], th = 0.16) => shell(B, [x - th / 2, a], [x - th / 2, b], 0, TOP, th, wall, wall, holes.map((h) => ({ ...h, u0: h.u0 - a, u1: h.u1 - a })));
  const long = (z: number, x0: number, x1: number, th = 0.16) => shell(B, [x0, z + th / 2], [x1, z + th / 2], 0, TOP, th, wall, wall);
  const plate = (f: Face, u: number, v: number, w: number, h: number, bg: string, fg: string, t: string, d = 0.02) => { const px = Math.round(w * 130), py = Math.round(h * 130); art.on(f, art.paint(px, py, board(bg, [[t, 0.5, 0.74, fg]])), u - w / 2, v - h / 2, u + w / 2, v + h / 2, d); };

  // Hall: aft wall with the snack window on the lake side and doors on the other, forward wall with the way to the changing rooms.
  const aft = HALL[0], fore = HALL[1], win = { u0: 4.3, u1: 7.9, v0: 1.0, v1: 2.2 };
  cross(aft, 1.72, side(aft), [win]); cross(aft, -side(aft), -1.72);
  cross(fore, -side(fore), side(fore), [{ u0: -1.1, u1: 1.1, v0: 0, v1: 2.2 }]);
  const A = new Face(D, aft + 0.08, 0, 0, 0, -1), F = new Face(D, fore - 0.08, 0, 0, 0, 1); // u runs against z on the aft wall, with z on the forward one
  const stripe = (f: Face, u0: number, u1: number) => { f.bar(u0, 0, u1, 0.95, 0, 0.012, BLUE); f.bar(u0, 0.95, u1, 1.0, 0, 0.03, DEEP); };
  stripe(A, -side(aft), -1.8); stripe(A, 1.8, side(aft)); stripe(F, -side(fore), -1.2); stripe(F, 1.2, side(fore));
  // Snack window.
  D.box(aft + 0.25, 1.03, 6.1, 0.62, 0.06, 3.9, 0xc69a63, M.BOARDS); B.block([[aft, 4.2], [aft + 0.56, 4.2], [aft + 0.56, 8.0], [aft, 8.0]], 0.9, 1.06);
  for (const z of [4.24, 7.96]) D.box(aft + 0.1, 1.61, z, 0.06, 1.3, 0.1, BLUE); D.box(aft + 0.1, 2.24, 6.1, 0.06, 0.1, 3.86, BLUE);
  if (warm) {
    for (let i = 0; i < 10; i++) facing(B.thin, [aft + 0.1, 2.52, 4.2 + i * 0.38], [aft + 0.85, 2.3, 4.2 + i * 0.38], [aft + 0.85, 2.3, 4.2 + (i + 1) * 0.38], [aft + 0.1, 2.52, 4.2 + (i + 1) * 0.38], [0, 1, 0], i % 2 ? 0xf7f5ee : RED, M.FABRIC);
    D.box(-3.4, 1.0, 11.6, 5.6, 2.0, 1.0, 0xd6dadb); for (let i = 0; i < 4; i++) D.box(-5.5 + i * 1.4, 1.15, 11.085, 1.2, 1.5, 0.02, 0xcfe6ef, M.SIGN); // fridges at the back
    D.box(-5.4, 0.5, 6.2, 0.7, 1.0, 5.0, 0xb4babd); for (let i = 0; i < 6; i++) { D.cyl(-5.4, 4.3 + i * 0.75, 1.0, 1.28, 0.13, 0.16, 10, [0xf6d63c, 0xd8432f, 0x3f8f5b, 0xf7f5ee, 0xe08bab, 0x8fcbe8][i], M.GLOSS); D.cyl(-5.4, 4.3 + i * 0.75, 1.28, 1.36, 0.17, 0.05, 10, 0x8b9195); }
    D.box(-1.0, 1.0, 9.4, 1.5, 0.95, 0.8, 0xf7f5ee, M.GLOSS); for (let i = 0; i < 3; i++) D.box(-1.4 + i * 0.42, 1.485, 9.4, 0.36, 0.03, 0.6, 0xbfd8e2, M.GLASS);
    cross(-5.85, 2.7, side(-5.85)); long(2.7, -5.9, aft - 0.08);
    art.quad(art.paint(330, 210, board('#16365f', [['ICE CREAM', 0.16, 0.2, '#f7c81e'], ['COLD DRINKS', 0.37, 0.17, '#f7f5ee'], ['CHIPS', 0.56, 0.17, '#f7f5ee'], ['SAND: NO CHARGE', 0.8, 0.14, '#8fcbe8']])), [-5.76, 1.45, 7.3], [-5.76, 1.45, 5.1], [-5.76, 2.55, 5.1], [-5.76, 2.55, 7.3]);
    D.box(aft + 0.3, 1.16, 7.35, 0.02, 0.2, 0.42, 0xf7f5ee); art.quad(art.paint(150, 72, board('#f7f5ee', [['BACK IN 5 MINUTES', 0.32, 0.32, '#16365f'], ['(SINCE MAY)', 0.72, 0.26, '#c02c22']])), [aft + 0.312, 1.065, 7.55], [aft + 0.312, 1.065, 7.15], [aft + 0.312, 1.255, 7.15], [aft + 0.312, 1.255, 7.55]);
  } else {
    D.box(aft + 0.03, 1.6, 6.1, 0.05, 1.22, 3.62, 0x9ba7ad, M.LOUVER);
    art.quad(art.paint(330, 120, board('#f7f5ee', [['CLOSED UNTIL JUNE', 0.32, 0.36, '#16365f'], ['The lake stays open', 0.74, 0.28, '#c02c22']])), [aft + 0.075, 1.4, 7.1], [aft + 0.075, 1.4, 5.1], [aft + 0.075, 2.1, 5.1], [aft + 0.075, 2.1, 7.1]);
  }
  // Doors on the city side, and signs.
  for (const [z, t] of [[-4.6, 'SHOWERS'], [-7.0, 'TOILETS']] as const) { A.bar(-z - 0.52, 0, -z + 0.52, 2.14, 0, 0.05, DEEP); A.bar(-z - 0.44, 0.04, -z + 0.44, 2.06, 0.05, 0.075, BLUE); A.bar(-z + 0.3, 1.0, -z + 0.36, 1.16, 0.075, 0.13, 0xd8b24a); plate(A, -z, 2.36, 1.15, 0.28, '#f7f5ee', '#16365f', t); }
  plate(F, 0, 2.47, 2.3, 0.3, '#1e5a9b', '#f7f5ee', 'CHANGING ROOMS'); plate(A, 0, 2.44, 1.3, 0.3, '#f7f5ee', '#c02c22', 'UPPER DECK', 0.67);
  art.on(F, art.paint(360, 300, board('#f7f5ee', [['BEACH RULES', 0.12, 0.17, '#c02c22'], ['No glass. No grills.', 0.33, 0.1, '#16365f'], ['No dogs until September.', 0.47, 0.1, '#16365f'], ['No feeding the gulls.', 0.61, 0.1, '#16365f'], ['They have a system.', 0.75, 0.1, '#16365f'], ['11 A.M. TO 7 P.M.', 0.91, 0.1, '#1e5a9b']])), 3.0, 1.08, 4.9, 2.55, 0.03);
  // Two rows of columns, and a compass in the floor that points the way the ship does.
  for (const s of [1, -1]) for (const x of [3.6, 9.4]) { B.column(x, s * EDGE, 0, TOP, 0.15, WHITE, 0, 14); D.cyl(x, s * EDGE, 0, 0.3, 0.2, 0.2, 14, BLUE); D.cyl(x, s * EDGE, TOP - 0.14, TOP, 0.21, 0.21, 14, BLUE); }
  const cx = 6.5, up: P3 = [0, 1, 0], north = Math.atan2(0.8132, 0.582); // local turn of true north
  for (let i = 0; i < 40; i++) { const p = (k: number, q: number): P3 => [cx + Math.cos((k / 40) * 6.28319) * q, 0.012, Math.sin((k / 40) * 6.28319) * q]; facing(D, p(i, 1.86), p(i + 1, 1.86), p(i + 1, 2.0), p(i, 2.0), up, BLUE); facing(D, p(i, 1.5), p(i + 1, 1.5), p(i + 1, 1.55), p(i, 1.55), up, BLUE); }
  for (let i = 0; i < 16; i++) { const long_ = i % 4 === 0, mid = i % 2 === 0, l = long_ ? 1.8 : mid ? 1.35 : 0.95, w = long_ ? 0.24 : mid ? 0.19 : 0.12, a = north + (i / 16) * 6.28319, h = 0.02 + (long_ ? 0.008 : mid ? 0.004 : 0), t: P3 = [cx + Math.cos(a) * l, h, Math.sin(a) * l], o: P3 = [cx, h, 0]; for (const q of [1, -1]) { const m: P3 = [cx + Math.cos(a + (q * 3.14159) / 16 * 2) * w * 1.6, h, Math.sin(a + (q * 3.14159) / 16 * 2) * w * 1.6]; facing(D, o, m, t, t, up, i === 0 ? (q > 0 ? RED : 0x8f2018) : q > 0 ? BLUE : 0x8fcbe8); } }
  // Benches along the forward wall.
  for (const z of [-4.6, -7.4, 7.4]) { D.box(fore - 0.42, 0.44, z, 0.4, 0.05, 2.2, 0xb08a5c, M.BOARDS); for (const k of [0.85, -0.85]) D.box(fore - 0.42, 0.21, z + k, 0.34, 0.42, 0.06, DEEP); B.block([[fore - 0.62, z - 1.1], [fore - 0.22, z - 1.1], [fore - 0.22, z + 1.1], [fore - 0.62, z + 1.1]], 0, 0.6); }

  // Changing rooms: a screen behind the entrance, cabins on both sides, lockers, benches.
  const x1 = CHANGE[1], zc = side(x1) - 0.25;
  cross(x1, -side(x1), side(x1));
  D.box(14.1, 1.1, 0, 0.1, 2.2, 3.9, BLUE); D.box(14.1, 2.22, 0, 0.16, 0.06, 4.0, WHITE); B.block([[14.04, -1.95], [14.16, -1.95], [14.16, 1.95], [14.04, 1.95]], 0, 2.3);
  for (const s of [1, -1]) {
    const z0 = s * (zc - 1.35), n = 6, w = 1.2, a = x1 - 0.3 - n * w;
    for (let i = 0; i <= n; i++) { const x = a + i * w, zz = s * (half(x) - 0.45); D.box(x, 1.12, (z0 + zz) / 2, 0.045, 1.9, Math.abs(zz - z0), 0xdfe6ea); B.block([[x - 0.03, Math.min(z0, zz)], [x + 0.03, Math.min(z0, zz)], [x + 0.03, Math.max(z0, zz)], [x - 0.03, Math.max(z0, zz)]], 0, 2.1); }
    for (let i = 0; i < n; i++) { const x = a + i * w, open = (i * 5 + (s > 0 ? 1 : 3)) % 4 === 0; if (open) { D.box(x + 0.09, 1.12, z0 + s * 0.52, 0.035, 1.9, 1.0, BLUE); D.box(x + w / 2, 0.45, s * (half(x) - 0.75), 1.0, 0.05, 0.38, 0xb08a5c, M.BOARDS); } else { D.box(x + w / 2, 1.12, z0, w - 0.1, 1.9, 0.035, BLUE); D.box(x + w - 0.2, 1.15, z0 - s * 0.03, 0.03, 0.14, 0.03, 0xd8b24a); B.block([[x, z0 - 0.04], [x + w, z0 - 0.04], [x + w, z0 + 0.04], [x, z0 + 0.04]], 0, 2.1); } }
    // Lockers against the wall toward the hall.
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { const z = s * (2.6 + i * 0.52); D.box(fore + 0.36, 0.5 + k * 0.92, z, 0.46, 0.9, 0.5, tone([RED, 0xf4efe2, BLUE, 0x8fcbe8][(i + k * 2) % 4], 1)); D.box(fore + 0.6, 0.62 + k * 0.92, z + 0.16, 0.02, 0.09, 0.03, 0x8b9195); for (let q = 0; q < 3; q++) D.box(fore + 0.595, 0.76 + k * 0.92 + q * 0.05, z, 0.01, 0.014, 0.26, 0x33414a); }
    B.block([[fore + 0.08, s > 0 ? 2.3 : -7.1], [fore + 0.6, s > 0 ? 2.3 : -7.1], [fore + 0.6, s > 0 ? 7.1 : -2.3], [fore + 0.08, s > 0 ? 7.1 : -2.3]], 0, 1.9);
    D.box(18.0, 0.44, s * 3.0, 3.4, 0.05, 0.42, 0xb08a5c, M.BOARDS); for (const k of [-1.3, 0, 1.3]) D.box(18.0 + k, 0.21, s * 3.0, 0.06, 0.42, 0.34, DEEP); B.block([[16.3, s * 3.0 - 0.21], [19.7, s * 3.0 - 0.21], [19.7, s * 3.0 + 0.21], [16.3, s * 3.0 + 0.21]], 0, 0.6);
    D.box(17.2, CEIL - 0.03, s * 8.6, 3.4, 0.05, 0.16, 0xfff6e2, M.LIT); D.box(17.6, CEIL - 0.03, s * 3.4, 3.8, 0.05, 0.16, 0xfff6e2, M.LIT);
  }
  // Somebody forgot a towel and a pair of flip-flops.
  D.box(17.2, 0.475, 3.0, 0.5, 0.03, 0.44, 0xf2b84b, M.FABRIC); D.box(17.2, 0.36, 3.225, 0.5, 0.22, 0.02, 0xf2b84b, M.FABRIC); for (const k of [0, 0.13]) D.box(18.9 + k, 0.02, 2.5, 0.09, 0.03, 0.26, 0xe05a9b);
  { const f = new Face(D, x1 - 0.08, 0, 0, 0, 1); plate(f, 0, 2.15, 3.6, 0.38, '#f7f5ee', '#16365f', 'TAKE YOUR SAND WITH YOU'); }

  // Rental shop: racks, counter, price board.
  const z0 = -3.4, sa = SHOP[0], sf = SHOP[1];
  long(z0, sa, sf); cross(sf, z0, side(sf)); cross(sa, z0, -1.72); cross(sa, 1.72, side(sa));
  const P = new Face(D, 0, 0, z0 + 0.08, 1, 0), Q = new Face(D, sa + 0.08, 0, 0, 0, -1);
  stripe(P, sa + 0.1, sf - 0.1); stripe(Q, -side(sa), -1.8); plate(Q, 0, 2.44, 1.3, 0.3, '#f7f5ee', '#c02c22', 'UPPER DECK', 0.67);
  D.box(-13.6, 0.52, -1.95, 7.2, 1.04, 0.5, BLUE); D.box(-13.6, 1.07, -1.95, 7.4, 0.06, 0.72, 0xc69a63, M.BOARDS); B.block([[-17.2, -2.2], [-10.0, -2.2], [-10.0, -1.7], [-17.2, -1.7]], 0, 1.1);
  art.on(P, art.paint(520, 230, board('#16365f', [['RENTALS', 0.15, 0.22, '#f7c81e'], ['BIKES. VOLLEYBALLS. CHAIRS.', 0.42, 0.15, '#f7f5ee', 0.92], [warm ? 'First hour free. So is the second.' : 'See you in June.', 0.66, 0.14, '#8fcbe8', 0.92], ['Helmets are a good look.', 0.86, 0.12, '#f7f5ee', 0.8]])), -15.2, 1.2, -12.0, 2.55, 0.03);
  for (let i = 0; i < 6; i++) { D.box(-9.2, 0.3, 2.4 + i * 1.05, 1.3, 0.04, 0.05, DEEP); D.box(-9.8, 0.15, 2.4 + i * 1.05, 0.04, 0.3, 0.05, DEEP); if (warm && i !== 3) bike(D, -9.75, 0, 2.62 + i * 1.05, Math.PI, [RED, 0x3f8f5b, 0xf2b84b, BLUE, 0x8fcbe8, 0xe08bab][i]); }
  B.block([[-10.55, 2.2], [-8.5, 2.2], [-8.5, 8.4], [-10.55, 8.4]], 0, 1.05);
  // Wire bin of balls.
  const bx = -18.9, bz = 4.2;
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) D.box(bx + a * 0.55, 0.5, bz + b * 0.8, 0.045, 1.0, 0.045, 0x8b9195); for (const y of [0.12, 0.55, 0.98]) { for (const b of [0.8, -0.8]) D.box(bx, y, bz + b, 1.1, 0.03, 0.03, 0x8b9195); for (const a of [0.55, -0.55]) D.box(bx + a, y, bz, 0.03, 0.03, 1.6, 0x8b9195); }
  B.block([[bx - 0.58, bz - 0.83], [bx + 0.58, bz - 0.83], [bx + 0.58, bz + 0.83], [bx - 0.58, bz + 0.83]], 0, 1.0); D.box(bx, 0.1, bz, 1.06, 0.03, 1.56, 0x8b9195);
  if (warm) { for (let i = 0; i < 24; i++) D.ball(bx + (r() - 0.5) * 0.8, 0.24 + Math.floor(i / 9) * 0.19 + r() * 0.05, bz + (r() - 0.5) * 1.3, 0.105, 0.105, 0.105, 8, [0xf7f5ee, 0xf2c83a, 0x8fcbe8][i % 3]); }
  // Vests and paddles on the wall.
  for (let i = 0; i < 5; i++) { const z = 7.0 + i * 0.75; if (warm) { D.box(sa + 0.17, 1.45, z, 0.12, 0.6, 0.44, i % 2 ? 0xe8742a : 0xf2c83a, M.FABRIC); D.box(sa + 0.235, 1.5, z, 0.012, 0.05, 0.42, 0x2b3338); D.box(sa + 0.235, 1.32, z, 0.012, 0.05, 0.42, 0x2b3338); } D.box(sa + 0.12, 1.85, z, 0.1, 0.03, 0.03, 0x8b9195); }
  for (let i = 0; i < 3; i++) { const x = -19.4 + i * 0.5; rod(D, [[x, 0.6, z0 + 0.16], [x, 2.2, z0 + 0.16]], 0.018, 0xc69a63); for (const y of [0.45, 2.3]) D.box(x, y, z0 + 0.16, 0.18, 0.42, 0.03, i % 2 ? RED : 0xf2c83a); }
  for (const x of [-17.0, -12.0]) for (const z of [1.0, 7.5]) D.box(x, CEIL - 0.03, z, 2.6, 0.05, 0.16, 0xfff6e2, M.LIT); for (const z of [-10, -4.5, 4.5, 10]) D.box(6.4, CEIL - 0.03, z, 3.0, 0.05, 0.16, 0xfff6e2, M.LIT);

  // Way in from both sides.
  const S1 = 7.4, g = 0xcfc9bc;
  B.stairs(S1, -0.86, half(S1) + 1.35, S1, 0, half(S1) - 0.12, 7.3, g, M.CONCRETE);
  B.stairs(-14.4, -0.52, half(-14.4) + 0.72, -14.4, 0, half(-14.4) - 0.12, 6.1, g, M.CONCRETE);
  const zr = -half(S1); D.quad([S1 - 3.65, -0.42, zr - 3.0], [S1 - 3.65, 0, zr + 0.14], [S1 + 3.65, 0, zr + 0.14], [S1 + 3.65, -0.42, zr - 3.0], g, M.CONCRETE);
  for (const s of [1, -1]) facing(D, [S1 + s * 3.65, -0.9, zr - 3.0], [S1 + s * 3.65, -0.9, zr + 0.14], [S1 + s * 3.65, 0, zr + 0.14], [S1 + s * 3.65, -0.42, zr - 3.0], [s, 0, 0], g, M.CONCRETE);
  facing(D, [S1 - 3.65, -0.9, zr - 3.0], [S1 + 3.65, -0.9, zr - 3.0], [S1 + 3.65, -0.42, zr - 3.0], [S1 - 3.65, -0.42, zr - 3.0], [0, 0, -1], g, M.CONCRETE);
  const w = (x: number, y: number, z: number) => B.world(x, y, z); B.floors.quad(w(S1 - 3.65, -0.42, zr - 3.0), w(S1 - 3.65, 0, zr + 0.3), w(S1 + 3.65, 0, zr + 0.3), w(S1 + 3.65, -0.42, zr - 3.0), 0.3);
  // Names over the openings.
  for (const [x, s, t, len] of [[7.4, 1, 'CHANGING ROOMS   SNACKS   UPPER DECK', 6.4], [7.4, -1, 'CHANGING ROOMS   SNACKS   UPPER DECK', 6.4], [-14.4, 1, 'BIKES + VOLLEYBALLS', 4.2]] as const) { const f = new Face(D, 0, 0, s * (half(x) + 0.03), s, 0); plate(f, s * x, 2.53, len, 0.4, '#f7f5ee', '#c02c22', t); }
}
