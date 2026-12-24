import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { volume, win } from '../exteriors/facade';
import { box, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { bar, cross, pitched, roofed, square, stage, type XZ } from '../exteriors/roofs';
import { light } from '../exteriors/windows';

/** Churches of Wrigleyville and Northalsted that stand on their own outlines instead of the mapped boxes, after photographs. +x points out of the front. */
const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, TILE = M.SHINGLE, Q = Math.PI / 2, WOOD = 0x5a3420, IRON = 0x1f2326;
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Glazed notice board of a parish on two posts, `a` turns it. */
export function notice(p: Place, x: number, z: number, a: number, lines: string[], ink = '#26241f', paper = '#efe9d6', wood = 0x3b2a20) {
  const y = p.under(x, z), D = p.draw; p.frame(x, y, z, a);
  for (const s of [1, -1]) D.box(0, 1.05, s * 0.72, 0.12, 2.3, 0.12, wood, 0, 'b');
  D.box(0, 1.5, 0, 0.14, 1.25, 1.4, wood, 0); D.quad([0.16, 2.12, 0.86], [0.16, 2.12, -0.86], [0, 2.5, 0], [0, 2.5, 0], wood); D.quad([-0.16, 2.12, -0.86], [-0.16, 2.12, 0.86], [0, 2.5, 0], [0, 2.5, 0], wood);
  p.board(1.26, 1.1, (c, w, h) => { box(c, 0, 0, w, h, paper); lines.forEach((t, i) => write(c, t, w / 2, h * ((i + 0.7) / (lines.length + 0.4)), w * 0.9, (h / (lines.length + 0.4)) * 0.72, ink, { font: SERIF, weight: 700 })); }, 0.09, 1.5, 0, { on: true, px: 60 });
  p.bump(-0.1, 0.1, -0.8, 0.8, 0, 2.2); p.frame();
}
/** Iron fence along a line, waist high, with a low stone foot if wanted. */
export function railing(p: Place, x0: number, z0: number, x1: number, z1: number, h = 1.1, foot = 0, stone = 0xb8a98c) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 2.4)), at = (e: number) => { const x = x0 + (x1 - x0) * e, z = z0 + (z1 - z0) * e; return [x, p.under(x, z), z]; }, a = Math.atan2(-(z1 - z0), x1 - x0);
  for (let i = 0; i < n; i++) {
    const a0 = at(i / n), b0 = at((i + 1) / n), y = Math.min(a0[1], b0[1]), m = Math.round(l / n / 0.17), D = p.draw;
    if (foot) { p.frame((a0[0] + b0[0]) / 2, y, (a0[2] + b0[2]) / 2, a); D.box(0, foot / 2 - 0.15, 0, l / n + 0.02, foot + 0.3, 0.36, stone, ST, 'b'); p.frame(); }
    D.box(a0[0], a0[1] + (h + foot) / 2, a0[2], 0.07, h + foot + 0.1, 0.07, IRON, 0, 'b'); if (i === n - 1) D.box(b0[0], b0[1] + (h + foot) / 2, b0[2], 0.07, h + foot + 0.1, 0.07, IRON, 0, 'b');
    for (const v of [0.14, h - 0.12]) D.beam([a0[0], a0[1] + foot + v, a0[2]], [b0[0], b0[1] + foot + v, b0[2]], 0.035, IRON);
    const dx = ((x1 - x0) / l) * 0.012, dz = ((z1 - z0) / l) * 0.012;
    for (let j = 1; j < m; j++) { const q = at((i + j / m) / n); D.quad([q[0] - dx, q[1] + foot + 0.05, q[2] - dz], [q[0] + dx, q[1] + foot + 0.05, q[2] + dz], [q[0] + dx, q[1] + foot + h, q[2] + dz], [q[0] - dx, q[1] + foot + h, q[2] - dz], IRON, 0, true); }
    p.fence(a0[0], a0[2], b0[0], b0[2], y - 0.2, y + h + foot);
  }
}
/** Wide steps in front of a door: from x (the wall) outwards, `y` high. */
export function steps(p: Place, x: number, z: number, w: number, y: number, deep: number, c = 0xcfc7b6) {
  const n = Math.max(1, Math.round(y / 0.17)); p.draw.box(x + deep / 2, y / 2 - 0.3, z, deep, y + 0.6, w, c, CUT, 'kb'); p.block(rect(x, x + deep, z - w / 2, z + w / 2), -0.5, y);
  for (let i = 1; i < n; i++) { const h = y - (y * i) / n, a = x + deep + (i - 1) * 0.32; p.draw.box(a + 0.16, h / 2 - 0.3, z, 0.32, h + 0.6, w, c, CUT, 'kb'); p.block(rect(a, a + 0.32, z - w / 2, z + w / 2), -0.5, h); }
}

// ------------------------------------------------ Our Lady of Mount Carmel ----
/** 690 W Belmont, 1913: English Gothic in grey limestone. Two tall towers, three deep doors between them, three tall windows over the doors. */
export function carmel(k: Kit) {
  const p = k.at(245.7, -2237.9, -Q, 4.8), D = p.draw, st = 0xcdc3b0, trim = 0xdbd2c0, dark = 0xb3a994, slate = 0x5d6468;
  volume(p, rect(-45.7, -3.4, -10.5, 10.4), -0.6, 12.2, st, ST, { parapet: 0.3 }); volume(p, rect(-45.5, -28.9, 10.4, 16.3), -0.6, 8.6, st, ST);
  roofed(p, [-1.2, -0.05], [-45.5, -0.05], 10.3, 12.1, 19.6, slate, TILE, { wall: st, wallCode: ST });
  D.box(-24.5, 12.1, 0, 42.6, 0.5, 21.6, trim, CUT, 'b');
  p.box(-32.2, 5.4, -10.85, 5.3, 12, 0.8, st, ST); // closes the crack to the rectory, which is narrower than a person
  // Buttressed bays along both sides.
  for (const s of [1, -1]) for (let i = 0; i < 7; i++) {
    const x = -8.4 - i * 5.5, low = s > 0 && i > 2; p.frame(x, 0, s > 0 ? 10.4 : -10.5, -s * Q);
    if (low) light(D, 0, 9.2, 0, 1.7, 2.3, { pointed: true, trim, tone: i }); else light(D, 0, 3.4, 0, 2, 7, { pointed: true, trim, tone: i });
    if (!low || i === 3) { p.bump(0, 0.9, 2.35, 3.15, -0.5, 9); D.box(0.45, 4.2, 2.75, 0.9, 9.4, 0.8, st, ST, 'b'); D.quad([0.95, 8.8, 3.2], [0.95, 8.8, 2.3], [0, 10.6, 2.3], [0, 10.6, 3.2], trim, CUT, true); }
  }
  p.frame(); for (const z of [-34, -39]) { p.frame(z, 0, 16.3, -Q); win(D, 0, 2.4, 0, 1.6, 2.6, { trim, surround: 0.2 }); win(D, 0, 5.8, 0, 1.6, 1.7, { trim, surround: 0.2 }); } p.frame();
  // Front between the towers: doors, a band, windows, the gable with its blind arches.
  D.box(-1.7, 7.9, 0, 3.4, 17, 11, st, ST, 'kb'); p.block(rect(-3.5, 0, -5.4, 5.4), -0.5, 16.2);
  D.quad([0, 16.3, 5.4], [0, 16.3, -5.4], [0, 22.2, -0.5], [0, 22.2, 0.5], st, ST); D.quad([-1.2, 16.3, -5.4], [-1.2, 16.3, 5.4], [-1.2, 22.2, 0.5], [-1.2, 22.2, -0.5], st, ST);
  for (const s of [1, -1]) { bar(D, [-0.6, 16.3, s * 5.4], [-0.6, 22.35, s * 0.4], 0.5, trim, CUT); D.quad([0, 16.3, s * 5.5], [-1.2, 16.3, s * 5.5], [-1.2, 22.2, s * 0.4], [0, 22.2, s * 0.4], trim, CUT, true); }
  D.box(-0.6, 22.3, 0, 1.4, 0.5, 1.4, trim, CUT); cross(D, -0.6, 0, 22.5, 2.4, trim, CUT, Q);
  for (const [z, w, h] of [[0, 1.0, 3.4], [1.35, 0.9, 2.5], [-1.35, 0.9, 2.5], [2.6, 0.8, 1.6], [-2.6, 0.8, 1.6]]) light(D, 0, 16.9, z, w, h, { pointed: true, trim, plain: 0x9c927f });
  for (const y of [8.6, 16.4]) { D.box(0.14, y, 0, 0.4, 0.36, 10.9, trim, CUT, 'k'); D.box(0.08, y - 0.3, 0, 0.2, 0.24, 10.9, dark, 0, 'k'); }
  light(D, 0, 9.4, 0, 2.5, 6.5, { pointed: true, trim, tone: 1 }); for (const s of [1, -1]) { light(D, 0, 9.4, s * 3.5, 1.7, 5.4, { pointed: true, trim, tone: s + 3 }); D.box(0.08, 12, 0.42 * s, 0.05, 5, 0.09, trim, 0, 'ktb'); }
  const Y = 1.05; steps(p, 0, 0, 12.4, Y, 2.6, 0xcfc8ba);
  for (const [z, w, h] of [[0, 2.6, 5.7], [3.55, 2.3, 5.1], [-3.55, 2.3, 5.1]]) door(p, z, Y, w, h, trim, dark);
  for (const s of [1, -1]) for (const e of [0.9, 3.4]) D.beam([e, Y + 0.95 - (e > 1 ? 0.8 : 0), s * 6.1], [e, Y - (e > 1 ? 1 : 0), s * 6.1], 0.06, IRON);
  for (const s of [1, -1]) D.beam([0.4, Y + 0.95, s * 6.1], [3.6, Y + 0.05, s * 6.1], 0.06, IRON);
  // Two towers alike. In photographs the nearer one always looks taller.
  for (const z of [8.05, -7.95]) tower(p, z, 2.6, 28.2, st, trim, dark);
  for (const s of [1, -1]) D.box(1.4, 0.35, s * 8.05, 0.1, 0.02, 0.1, st);
  notice(p, 5.2, 8.6, 0, ['OUR LADY OF', 'MOUNT CARMEL', 'ROMAN CATHOLIC', 'CHURCH'], '#234a32', '#efe9d0');
}
/** Pointed doorway in stepped stone. */
function door(p: Place, z: number, y: number, w: number, h: number, trim: number, dark: number) {
  const D = p.draw; for (const [d, e, c] of [[0.34, 0.5, trim], [0.22, 0.25, dark]] as const) arch(D, z, y, w + e * 2, h + e, d, e, c);
  arch(D, z, y, w, h, 0.1, 0, 0x2b2320); const s = h - w * 0.866; D.box(0.14, y + s / 2, z, 0.06, s, w * 0.94, WOOD, M.BOARDS, 'k'); D.box(0.19, y + s / 2, z, 0.05, s, 0.08, 0x3a2216, 0, 'k'); D.box(0.2, y + s, z, 0.14, 0.22, w, trim, CUT, 'k');
  // Carved stone over the doors: a row of small arches under a ring.
  for (const e of [-1, 0, 1]) { arch(D, z + e * w * 0.27, y + s + 0.1, w * 0.25, h * (e ? 0.17 : 0.25), 0.18, 0, trim); }
  for (const e of [1, -1]) { D.box(0.2, y + 1.05, z + e * 0.16, 0.06, 0.3, 0.05, 0xc9a24a, M.GLOSS); D.quad([0.2, y + s * 0.5, z + e * w * 0.27 + 0.22], [0.2, y + s * 0.5, z + e * w * 0.27 - 0.22], [0.2, y + s * 0.86, z + e * w * 0.27 - 0.22], [0.2, y + s * 0.86, z + e * w * 0.27 + 0.22], 0x2b343b, M.GLASS); }
}
/** Pointed shape on a wall, filled (`e` 0) or as a band `e` wide, standing `d` out. */
function arch(D: Shape, z: number, y: number, w: number, h: number, d: number, e: number, c: number) {
  const r = w / 2, f = h - w * 0.866, N = 6, P = (i: number, q: number): [number, number] => { const W = w - q * 2, R = W / 2, a = (Math.PI / 3) * (i / N); return [W * Math.cos(a) - R, f + W * Math.sin(a) * ((h - q - f) / (W * 0.866))]; };
  const L = (q: number): [number, number][] => [[r - q, 0], ...Array.from({ length: N + 1 }, (_, i) => P(i, q))], O = L(0), I = L(e);
  for (let i = 0; i < O.length - 1; i++) for (const s of [1, -1]) {
    const [a, b] = O[i], [u, v] = O[i + 1], [g, j] = e ? I[i] : [0, b], [m, n] = e ? I[i + 1] : [0, v], F = (x: number, t: number, o: number) => [x, y + o, z + s * t];
    const T = [F(d, a, b), F(d, g, j), F(d, m, n), F(d, u, v)]; if (s > 0) D.quad(T[0], T[1], T[2], T[3], c, CUT); else D.quad(T[1], T[0], T[3], T[2], c, CUT);
    D.quad(F(0, a, b), F(d, a, b), F(d, u, v), F(0, u, v), c, 0, true); if (e) D.quad(F(0, g, j), F(d, g, j), F(d, m, n), F(0, m, n), c, 0, true);
  }
}
function tower(p: Place, z: number, r: number, H: number, st: number, trim: number, dark: number) {
  const D = p.draw, x = 0.55 - r, bell = H - 9.2; p.block(rect(x - r, x + r, z - r, z + r), -0.6, H);
  D.box(x, bell / 2 - 0.3, z, r * 2, bell + 0.6, r * 2, st, ST, 'b'); D.box(x, bell + (H - bell) / 2, z, r * 1.9, H - bell, r * 1.9, st, ST, 'b');
  // Corner buttresses, in steps.
  for (const i of [1, -1]) for (const j of [1, -1]) { const X = x + i * (r - 0.1), Z = z + j * (r - 0.1); for (const [y0, y1, w] of [[-0.6, 8.6, 1.15], [8.6, bell, 0.95], [bell, H - 0.4, 0.72]]) { D.box(X, (y0 + y1) / 2, Z, w, y1 - y0, w, st, ST, 'b'); square(D, X, Z, y1, y1 + 0.35, w / 2 + 0.06, w / 2 - 0.2, trim, CUT); }
    square(D, X, Z, H - 0.1, H + 0.9, 0.42, 0.42, st, CUT, 0, true); square(D, X, Z, H + 0.9, H + 3.2, 0.5, 0.03, trim, CUT); D.box(X, H + 3.2, Z, 0.24, 0.24, 0.24, trim); }
  for (const y of [8.6, bell]) D.box(x, y, z, r * 2 + 0.55, 0.36, r * 2 + 0.55, trim, CUT); D.box(x, H - 1.3, z, r * 1.9 + 0.5, 0.3, r * 1.9 + 0.5, trim, CUT);
  for (let i = 0; i < 4; i++) {
    const a = i * Q, R = r + 0.01; p.frame(x + Math.cos(a) * R, 0, z - Math.sin(a) * R, a);
    if (i !== 2 && i !== (z > 0 ? 1 : 3)) { light(D, 0, 2.6, 0, 1.35, 5, { pointed: true, trim, tone: i }); light(D, 0, 10, 0, 1.05, Math.min(5, bell - 11.2), { pointed: true, trim, tone: i + 2 }); }
    const y = bell + 0.8, h = H - bell - 3; D.box(-r * 0.05 + 0.02, y + h / 2, 0, 0.04, h + 0.3, r * 1.32, dark, CUT, 'k');
    { const x = -r * 0.05 + 0.05, w = r * 1.16; light(D, x, y, 0, w, h, { pointed: true, trim, plain: 0x23262a }); for (const e of [1, -1]) D.box(x + 0.1, y + h * 0.42, e * w * 0.17, 0.16, h * 0.84, 0.16, trim, 0, 'ktb');
      if (i !== 2) for (let j = 1; j < 7; j++) { const v = y + (j * h) / 9, u = x + 0.08; D.quad([u, v, w * 0.48], [u, v, -w * 0.48], [u, v + 0.13, -w * 0.48], [u, v + 0.13, w * 0.48], 0x6e685c); } }
    for (const e of [-1, 0, 1]) D.box(-r * 0.05 - 0.15, H + 0.35, e * r * 0.52, 0.34, 0.8, r * 0.3, trim, CUT, 'b');
  }
  p.frame();
}

// ---------------------------------------------------- Lake View Presbyterian ----
/** Addison and Broadway, 1888, by Burnham and Root: red shingles down to the ground, a round tower under a cone, a dark gable with one great arched window. */
export function lakeView(k: Kit) {
  const p = k.at(199.88, -3056.48, 0.413, 4.8), D = p.draw, red = 0x9f5548, deep = 0x99584a, gable = 0x525b59, roof = 0x9c8468, trim = 0xb39a68, stone = 0xbfae8c, green = 0x39443f, E = 5.1;
  // Nave toward Broadway, hall behind it.
  p.block(rect(-23.6, 0, -15, 0), -0.6, E); p.block(rect(-23.6, -6.5, -29, -7.4), -0.6, E);
  for (const [a, b, c, d] of [[-23.6, 0, -15, 0], [-23.6, -6.5, -29, -7.4]]) { D.box((a + b) / 2, E / 2 + 0.3, (c + d) / 2, b - a, E - 0.6, d - c, red, TILE, 'tb'); D.box((a + b) / 2, 0.2, (c + d) / 2, b - a + 0.16, 1.3, d - c + 0.16, stone, ST, 'b'); }
  roofed(p, [0, -7.5], [-23.6, -7.5], 7.5, E, 14.3, roof, TILE, { wall: gable, wallCode: TILE, over: 0.45 }); roofed(p, [-15.05, -29], [-15.05, -7.5], 8.55, E, 12.9, roof, TILE, { wall: gable, wallCode: TILE, over: 0.45 });
  for (const s of [1, -1]) { bar(D, [0.35, E - 0.55, -7.5 + s * 7.95], [0.35, 14.35, -7.5], 0.26, trim); bar(D, [-15.05 + s * 9, E - 0.45, -29.35], [-15.05, 12.95, -29.35], 0.24, trim); }
  D.box(0.12, E + 0.02, -7.5, 0.3, 0.3, 15.2, trim, 0, 'k');
  // The great window: an arch of red shingles around it, leaded panes over a row of low ones.
  { const z = -8.1, w = 5, y = 1.7, h = 6.3, r = w / 2, sp = y + h - r; for (let i = 0; i < 14; i++) { const a = (Math.PI * i) / 14, b = (Math.PI * (i + 1)) / 14, P = (t: number, e: number) => [0.1, sp + Math.sin(t) * e, z + Math.cos(t) * e]; D.quad(P(a, r), P(a, r + 0.75), P(b, r + 0.75), P(b, r), red, TILE); D.quad(P(a, r + 0.75), P(a, r + 0.92), P(b, r + 0.92), P(b, r + 0.75), trim); }
    for (const s of [1, -1]) D.box(0.06, (sp + E) / 2, z + s * (r + 0.4), 0.12, Math.max(0.1, sp - E + 0.2), 0.75, red, TILE, 'k');
    win(D, 0.02, y, z, w, h, { arch: true, cols: 4, rows: 4, frame: 0x7c868c, bar: 0.1, sill: true, trim, lit: true, glass: 0x33424a }); D.box(0.09, sp - 0.1, z, 0.1, 0.5, w, 0x4e443a, 0, 'k'); for (let i = 0; i < 8; i++) D.box(0.11, y + 1.0, z - r + (w * (i + 0.5)) / 8, 0.05, 1.9, 0.07, 0x7c868c, 0, 'ktb'); }
  win(D, 0.02, 1.7, -13.1, 2, 1.9, { cols: 3, rows: 2, frame: green, trim, surround: 0.12, lit: true }); for (let i = 0; i < 4; i++) D.box(0.06, 11.6, -7.95 + i * 0.3, 0.06, 1.1, 0.16, 0xd9d2c0, 0, 'k');
  // Hall windows to the north-east, its pointed dormer and its porch.
  p.frame(-6.5, 0, 0); for (const z of [-17.4, -20.8]) win(D, 0.02, 1.9, z, 2.2, 2.6, { cols: 2, rows: 3, frame: green, trim, surround: 0.14, lit: z < -18 }); D.box(0.04, 1.35, -22, 0.1, 0.16, 13.6, trim, 0, 'k'); p.frame();
  pitched(D, [-6.4, -15.9], [-9.5, -15.9], 0.75, E - 0.2, 8.6, red, TILE); D.box(-7, E / 2, -15.9, 1.5, E + 0.4, 1.5, red, TILE, 'b');
  porch(p, [-6.5, -25.65], 2.9, 1.5, 2.7, 4.3); // north door
  // North end and the low part behind it, back and south side.
  D.box(-14, 1.6, -30.1, 9.2, 4.4, 2.3, red, TILE, 'b'); D.quad([-18.7, 3.7, -31.5], [-9.3, 3.7, -31.5], [-9.3, 5.2, -29], [-18.7, 5.2, -29], roof, TILE, true); p.block(rect(-18.6, -9.4, -31.3, -29), -0.6, 4);
  p.frame(-15.05, 0, -29, Q); for (const z of [-2.2, 0, 2.2]) win(D, 0.02, 6.4, z, 1.3, 2.2, { cols: 2, rows: 3, frame: green, trim, surround: 0.12 }); p.frame();
  p.frame(-23.6, 0, 0, Math.PI); for (const z of [10.5, 15, 19.5, 24]) win(D, 0.02, 1.9, z, 1.8, 2.4, { cols: 2, rows: 3, frame: green, trim, surround: 0.12, lit: z > 16 }); p.frame();
  p.frame(0, 0, 0, -Q); for (const x of [11.6, 14.8, 18, 21.2]) win(D, 0.02, 1.9, x, 2, 2.5, { cols: 2, rows: 3, frame: green, trim, surround: 0.14, lit: x < 15 }); D.box(0.04, 1.35, 14, 0.1, 0.16, 19, trim, 0, 'k'); p.frame();
  p.frame(-6.3, 0, 0, -Q); D.box(1.85, 1.6, 0, 3.7, 4.2, 5.6, red, TILE, 'b'); pitched(D, [3.75, 0], [0, 0], 2.8, 3.6, 6, roof, TILE, { wall: red, wallCode: TILE, over: 0.3 }); win(D, 3.72, 1.5, 0, 2.4, 1.9, { cols: 3, rows: 2, frame: green, trim, surround: 0.12 }); p.bump(0, 3.7, -2.8, 2.8, -0.5, 4); p.frame();
  // Tower: a shaft with eight sides that widens at its foot, corbels, a round belfry with louvres, the cone.
  const tx = -1.4, tz = -1.73, t8 = Math.PI / 8, slats = 0x3b4648;
  stage(D, tx, tz, -0.6, 4.2, 3.45, 3.05, 8, red, TILE, { turn: t8 }); stage(D, tx, tz, 4.2, 12.4, 3.05, 2.75, 8, red, TILE, { turn: t8 }); stage(D, tx, tz, -0.6, 0.85, 3.55, 3.5, 8, stone, ST, { turn: t8 });
  p.block(Array.from({ length: 8 }, (_, i): XZ => [tx + Math.cos(t8 + i * Q / 2) * 3.05, tz + Math.sin(t8 + i * Q / 2) * 3.05]), -0.6, 15); p.post(tx, tz, 1.4, 15, 20);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.frame(tx, 0, tz, a); D.box(2.85, 12.35, 0, 0.55, 0.55, 0.24, trim, 0); } p.frame();
  D.cyl(tx, tz, 12.6, 12.95, 3.2, 3.25, 16, trim, 0); D.cyl(tx, tz, 12.95, 14.9, 2.95, 2.95, 16, gable, TILE); D.cyl(tx, tz, 14.85, 15.15, 3.2, 3.35, 16, trim, 0);
  for (let i = 0; i < 8; i++) { p.frame(tx, 0, tz, i * Q / 2); const x = 2.98, P = (t: number) => [x, 13.75 + Math.sin(t) * 0.85, Math.cos(t) * 0.86]; D.quad([x, 13.05, 0.86], [x, 13.05, -0.86], [x, 13.75, -0.86], [x, 13.75, 0.86], 0x1e2426); for (let j = 0; j < 6; j++) D.quad([x, 13.75, 0], [x, 13.75, 0], P((Math.PI * (j + 1)) / 6), P((Math.PI * j) / 6), 0x1e2426); for (let j = 0; j < 5; j++) D.box(x + 0.05, 13.15 + j * 0.27, 0, 0.12, 0.07, 1.6 - (j > 2 ? (j - 2) * 0.24 : 0), slats, 0, 'k'); D.box(x - 0.02, 13.95, 1.13, 0.16, 1.9, 0.24, trim, 0, 'k'); }
  p.frame(); D.cyl(tx, tz, 15.1, 15.9, 3.5, 2.85, 16, deep, TILE); D.cyl(tx, tz, 15.9, 18.4, 2.85, 2.05, 16, deep, TILE); D.cyl(tx, tz, 18.4, 25.6, 2.05, 0.08, 16, deep, TILE); D.cyl(tx, tz, 25.4, 26.9, 0.09, 0.02, 6, 0x4b6a5a, M.GLOSS); D.ball(tx, 25.9, tz, 0.2, 0.2, 0.2, 6, 0x4b6a5a, M.GLOSS);
  for (const [a, y] of [[0, 9.2], [-Q, 9.2], [Q, 9.2], [0.785, 6.6], [-0.785, 6.6]]) { p.frame(tx, 0, tz, a); D.box(2.72, y, 0, 0.2, 2.1, 0.34, 0x23292c, M.GLASS); D.box(2.7, y, 0, 0.2, 2.35, 0.56, trim); } p.frame();
  // Porch: gable to Broadway, a wide arch in front and one on each side.
  porch(p, [0, -1.55], 4.1, 3.05, 3.5, 7.1, true);
  p.board(1.5, 1, (c, w, h) => { box(c, 0, 0, w, h, '#1f6d96'); write(c, 'LAKE VIEW', w / 2, h * 0.3, w * 0.86, h * 0.24, '#ffffff'); write(c, 'PRESBYTERIAN CHURCH', w / 2, h * 0.62, w * 0.86, h * 0.2, '#ffffff'); }, 7.6, p.under(7.6, -5.8) + 1.35, -5.8, { both: true, px: 60 }); for (const s of [0.7, -0.7]) D.box(7.6, p.under(7.6, -5.8) + 0.9, -5.8 + s, 0.05, 1.8, 0.07, IRON, 0, 'b');
}
/** Gabled porch of shingles that stands `d` out from (x, z), `r` half its width, walls up to `e`, ridge at `t`. An open one has arches on three sides and the doors behind. */
function porch(p: Place, [x, z]: XZ, d: number, r: number, e: number, t: number, open = false) {
  const D = p.draw, red = 0x9f5548, brown = 0x96604e, trim = 0xb39a68; roofed(p, [x + d, z], [x, z], r, e, t, open ? brown : 0x9c8468, TILE, { wall: red, wallCode: TILE, over: 0.32 });
  for (const s of [1, -1]) bar(D, [x + d + 0.22, e - 0.32, z + s * (r + 0.3)], [x + d + 0.22, t, z], 0.2, trim);
  if (!open) { D.box(x + d / 2, e / 2 - 0.3, z, d, e + 0.6, r * 2, red, TILE, 'b'); p.block(rect(x, x + d, z - r, z + r), -0.5, e); D.box(x + d + 0.02, 1.25, z, 0.06, 2.4, 1.3, WOOD, M.BOARDS, 'k'); return; }
  // Piers and arches: the front one 3.6 m wide.
  const wall = (l: number, R: number, y1: number) => { const sp = e - R - 0.15, N = 8; for (const s of [1, -1]) { D.box(-0.2, sp / 2 - 0.3, s * (l / 2 + R) / 2, 0.4, sp + 0.6, l / 2 - R, red, TILE, 'b'); for (let i = 0; i < N; i++) { const a = (Q * i) / N, b = (Q * (i + 1)) / N, P = (q: number, X: number) => [X, sp + Math.sin(q) * R, s * Math.cos(q) * R], T = (q: number, X: number) => [X, y1, s * (i === 0 && q === a ? l / 2 : (l / 2) * Math.cos(q))]; const F = (X: number, f: boolean) => { const u = [P(a, X), T(a, X), T(b, X), P(b, X)]; if (f !== s > 0) u.reverse(); D.quad(u[0], u[1], u[2], u[3], red, TILE, true); }; F(0, true); F(-0.4, false); D.quad(P(a, 0), P(b, 0), P(b, -0.4), P(a, -0.4), 0x7d332b, 0, true); } D.quad([0, sp, s * R], [0, sp, (s * l) / 2], [0, y1, (s * l) / 2], [0, y1, (s * l) / 2], red, TILE, true); } };
  p.frame(x + d, 0, z); wall(r * 2, 1.85, e + 0.02); for (const s of [1, -1]) p.bump(-0.4, 0, Math.min(s * r, s * 1.95), Math.max(s * r, s * 1.95), -0.5, e);
  for (const s of [1, -1]) { p.frame(x + d / 2, 0, z + s * r, -s * Q); wall(d, 1.1, e + 0.02); for (const q of [1, -1]) p.bump(-0.4, 0, Math.min(q * d / 2, q * 1.2), Math.max(q * d / 2, q * 1.2), -0.5, e); }
  p.frame(x, 0, z); D.box(0.1, e / 2, 0, 0.12, e, r * 2 - 0.5, 0x35211d, 0, 'k'); D.box(0.2, 1.55, 0, 0.1, 2.6, 2.3, 0xb9793a, M.BOARDS, 'k'); D.quad([0.1, e - 0.05, -r + 0.3], [d - 0.4, e - 0.05, -r + 0.3], [d - 0.4, e - 0.05, r - 0.3], [0.1, e - 0.05, r - 0.3], 0x35211d, 0, true); D.box(0.27, 1.55, 0, 0.04, 2.6, 0.06, WOOD, 0, 'k'); for (const s of [1, -1]) D.box(0.27, 2, s * 0.5, 0.04, 1, 0.5, 0x2b343b, M.GLASS, 'k'); p.frame();
  D.box(x + d / 2, 0.06, z, d + 0.3, 0.3, r * 2, 0xcfc7b6, CUT, 'b'); p.block(rect(x, x + d + 0.15, z - r, z + r), -0.5, 0.21); D.box(x + d + 0.6, 0.0, z, 1, 0.12, 4, 0xcfc7b6, CUT, 'b');
}

// ------------------------------------------------------ Holy Trinity Lutheran ----
/** Addison and Magnolia, 1923, by William C. Jones: red brick that rises in steps to a cross, one great window, two pointed doors in a porch of light stone. */
export function trinity(k: Kit) {
  const p = k.at(-841.05, -3027.2, -Q - 0.015, 7.42), D = p.draw, br = 0x96584a, st = 0xd3c3a4, cap = 0x4f3f3a, slate = 0x59605f, Y = 0.75;
  volume(p, rect(-25.8, -1.8, -6.75, 6.75), -0.6, 6.3, br, B, { parapet: 0.2 }); volume(p, rect(-36.4, -18.1, -14.2, 9.7), -0.6, 6.6, br, B);
  roofed(p, [-1, 0], [-36, 0], 5.6, 6.2, 10.6, slate, TILE, { wall: br, wallCode: B });
  // The front goes up in steps, each with a dark coping.
  for (const [w, h, x] of [[6.75, 6.9, -0.2], [5.3, 7.7, -0.12], [4.2, 9, -0.04], [3, 10.5, 0.04]]) { D.box((x - 1.9) / 2, h / 2 - 0.3, 0, x + 1.9, h + 0.6, w * 2, br, B, 'b'); D.box((x - 1.9) / 2, h + 0.06, 0, x + 2.1, 0.14, w * 2 + 0.16, cap); p.block(rect(-1.9, x, -w, w), -0.6, h); }
  D.quad([0.05, 10.55, 2.9], [0.05, 10.55, -2.9], [0.05, 11.15, -0.3], [0.05, 11.15, 0.3], br, B, true); for (const s of [1, -1]) D.quad([0.14, 10.58, s * 3], [-1.9, 10.58, s * 3], [-1.9, 11.2, s * 0.25], [0.14, 11.2, s * 0.25], cap, 0, true); D.box(-0.3, 11.25, 0, 0.7, 0.2, 0.7, st, CUT); cross(D, -0.2, 0, 11.2, 1.15, st, CUT, Q);
  { const R = 2.25, sp = 7.0, F = 5.3, N = 12, P = (t: number, e: number, x: number) => [x, sp + Math.sin(t) * e * 1.02, Math.cos(t) * e]; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N; D.quad(P(a, R, 0.16), P(a, R + 0.4, 0.16), P(b, R + 0.4, 0.16), P(b, R, 0.16), st, CUT); D.quad(P(a, R + 0.4, 0.05), P(b, R + 0.4, 0.05), P(b, R + 0.4, 0.16), P(a, R + 0.4, 0.16), st, CUT, true); }
    win(D, 0.05, F, 0, R * 2, sp + R - F, { arch: true, cols: 4, rows: 2, frame: 0x2b2a2c, sill: false, lit: true, glass: 0x3f6f8c }); for (const s of [1, -1]) D.box(0.1, (F + sp) / 2, s * (R + 0.2), 0.14, sp - F, 0.4, st, CUT, 'k');
    const tint = [0xb8764a, 0x7a5a3a, 0x9c5640, 0xa88848]; for (let i = 0; i < 4; i++) { const z = (i - 1.5) * R / 2; D.quad([0.09, F + 0.15, z + 0.42], [0.09, F + 0.15, z - 0.42], [0.09, sp - 0.35, z - 0.42], [0.09, sp - 0.35, z + 0.42], tint[i], M.TAIL); arch(D, z, sp - 0.35, 0.96, 0.95, 0.16, 0.1, 0x2b2a2c); } D.disc(0.13, sp + 1.55, 0, 0.42, 10, 0x4a86a8, M.TAIL); }
  // The porch: two arches with cream doors, three stubby piers under little gables, steps.
  D.box(0.35, 2.55, 0, 0.7, 4.9, 5.4, st, CUT, 'b'); D.box(0.4, 5.05, 0, 0.9, 0.2, 5.6, st, CUT); p.bump(0, 0.7, -2.7, 2.7, -0.5, 5); for (const z of [-2.65, 0, 2.65]) { D.box(0.55, 2.4, z, 1, 5, 0.62, st, CUT, 'b'); pitched(D, [1.08, z], [0, z], 0.42, 4.9, 5.5, st, CUT); p.bump(0, 1.05, z - 0.31, z + 0.31, -0.5, 5); }
  steps(p, 0.7, 0, 5.4, Y, 1.1); p.frame(0.7); for (const s of [1, -1]) { const z = s * 1.32, w = 1.62, h = 3.75; arch(D, z, Y, w + 0.3, h + 0.15, 0.12, 0.15, 0xe2d5ba); arch(D, z, Y, w, h, 0.05, 0, 0x2b2a2c); D.box(0.08, Y + 1.15, z, 0.07, 2.3, w, 0xe0cf9e, 0, 'k'); D.box(0.13, Y + 1.15, z, 0.03, 2.3, 0.04, 0x6d5f42, 0, 'k'); for (const e of [-0.55, -0.27, 0.27, 0.55]) D.box(0.13, Y + 1.7, z + e, 0.03, 0.8, 0.15, 0x2b2a2c, M.GLASS, 'k'); for (const e of [-0.4, 0, 0.4]) arch(D, z + e, Y + 2.35, 0.36, 0.7 + (e ? 0 : 0.35), 0.1, 0.06, 0xe0cf9e); } p.frame();
  for (const s of [1, -1]) { light(D, -0.2, 2.1, s * 5.55, 0.95, 4.1, { pointed: true, trim: st, tone: s + 2 }); D.box(-0.1, 1.55, s * 5, 0.24, 0.26, 3.6, st, CUT, 'k'); D.box(0.25, 3.0, s * 3.35, 0.2, 0.45, 0.24, 0x23262a); D.box(-0.05, 0.1, s * 4.9, 0.36, 0.8, 3.9, 0xb9ad96, CUT, 'kb'); }
  // Bays down each side, with a buttress between two.
  for (const s of [1, -1]) { for (let i = 0; i < 5; i++) { p.frame(-4.6 - i * 3.35, 0, s * 6.75, -s * Q); if (i < 4) for (const e of [-0.5, 0.5]) light(D, 0, 2, e, 0.8, 3.2, { pointed: true, trim: st, tone: i }); D.box(0.25, 2.5, 1.68, 0.5, 6.2, 0.55, br, B, 'b'); D.box(0.27, 5.65, 1.68, 0.58, 0.2, 0.66, st, CUT); } p.frame(-10, 6.35, s * 6.75, -s * Q); D.box(0.06, 0, 0, 0.3, 0.24, 16, cap, 0, 'k'); }
  p.frame(); for (const s of [1, -1]) { p.frame(-27, 0, s > 0 ? 9.7 : -14.2, -s * Q); for (const e of [-6, -3, 0, 3, 6]) { win(D, 0, 1.2, e, 1.3, 1.9, { trim: st, head: 0.22, cols: 1, lit: e > 0 }); win(D, 0, 4.2, e, 1.3, 1.6, { trim: st, head: 0.22, cols: 1 }); } D.box(0.06, 6.6, 0, 0.3, 0.2, 18.4, cap, 0, 'k'); }
  p.frame(-18.1, 0, -10.5); for (const e of [-1.8, 1.8]) { win(D, 0, 1.2, e, 1.3, 1.9, { trim: st, head: 0.22, cols: 1 }); win(D, 0, 4.2, e, 1.3, 1.6, { trim: st, head: 0.22, cols: 1 }); } p.frame();
  notice(p, 4.6, -5.4, 0, ['HOLY TRINITY', 'LUTHERAN CHURCH'], '#f3efe2', '#3a2f55');
}

// --------------------------------------------- First Swedish Baptist, now another church ----
/** 1242 W Addison: brown brick, a wide flat arch of glass between two square wings, stone panels along the edge of the roof, a door with a hood in each wing. */
export function swedish(k: Kit) {
  const p = k.at(-899.6, -3025.35, -Q - 0.015, 7.3), D = p.draw, br = 0x865c4c, st = 0xcfc4b0, H = 12.3;
  volume(p, rect(-33.4, 0, -9.6, 9.6), -0.6, H, br, B, { parapet: 0.8 }); volume(p, rect(-20.4, -4.2, -11.6, 11.2), -0.6, H - 1.4, br, B);
  D.box(-0.8, H + 0.7, 0, 1.6, 1.5, 11.4, br, B, 'b');
  // The wings stand out a little.
  for (const s of [1, -1]) {
    D.box(0.3, H / 2 - 0.1, s * 7.7, 0.6, H + 0.8, 4.1, br, B, 'b'); p.bump(0, 0.6, s * 7.7 - 2.05, s * 7.7 + 2.05, -0.5, H); D.box(0.3, H + 0.35, s * 7.7, 0.9, 0.24, 4.3, st, CUT); D.box(0.62, H - 1.5, s * 7.7, 0.16, 0.2, 4.1, st, CUT, 'k');
    for (let i = 0; i < 4; i++) D.box(0.63, H - 0.6, s * 7.7 - 1.5 + i, 0.12, 1.3, 0.62, st, CUT, 'k');
    win(D, 0.6, 9, s * 7.7 , 2.3, 1.3, { cols: 3, rows: 1, trim: st, head: 0.2, frame: 0x3b352f }); win(D, 0.6, 5.7, s * 7.7, 1.35, 1.9, { cols: 1, trim: st, head: 0.22, frame: 0x3b352f, lit: s > 0 });
    // Door under a rounded black hood with the number on it.
    D.box(0.63, 1.7, s * 7.7, 0.1, 3, 2.4, 0x241f1c, 0, 'k'); D.box(0.7, 1.45, s * 7.7, 0.08, 2.3, 1.7, WOOD, M.BOARDS, 'k'); D.box(0.76, 1.45, s * 7.7, 0.04, 2.3, 0.05, 0x2b1a10, 0, 'k'); const N = 8, P = (i: number, x: number) => { const t = (i / N) * 2 - 1; return [x, 3.2 + (1 - t * t) * 0.62, s * 7.7 + t * 1.6]; };
    for (let i = 0; i < N; i++) { D.quad(P(i, 0.6), P(i, 1.9), P(i + 1, 1.9), P(i + 1, 0.6), 0x1f2021, 0, true); D.quad([1.9, 2.95, P(i + 1, 0)[2]], [1.9, 2.95, P(i, 0)[2]], P(i, 1.9), P(i + 1, 1.9), 0x1f2021, 0, true); }
    if (s < 0) p.board(0.9, 0.42, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, '1242', w / 2, h / 2, w * 0.95, h * 0.9, '#efe9da'); }, 1.93, 3.25, s * 7.7, { cut: true, px: 60 });
  }
  // The wide window: a flat stone arch, panes above, panels between, panes below.
  const w = 8.6, y0 = 2.6, yS = 8.6, N = 12, P = (i: number, e: number) => { const t = (i / N) * 2 - 1; return [0.1, yS + (1 - t * t) * 1.25 + e, t * (w / 2 + e * 0.6)]; };
  for (let i = 0; i < N; i++) { D.quad(P(i + 1, 0), P(i, 0), P(i, 0.5), P(i + 1, 0.5), st, CUT, true); const a = P(i, 0), b = P(i + 1, 0); D.quad([0.05, yS, b[2]], [0.05, yS, a[2]], [0.05, a[1], a[2]], [0.05, b[1], b[2]], 0x2f3a40, M.WINDOW, true); }
  for (const s of [1, -1]) D.box(0.1, (yS + y0) / 2, s * (w / 2 + 0.15), 0.3, yS - y0, 0.34, st, CUT, 'k'); win(D, 0.02, 7, 0, w, 1.6, { cols: 8, rows: 1, frame: st, sill: false, lit: true }); D.box(0.08, 6, 0, 0.16, 2, w, 0xd9d3c4, CUT, 'k'); for (let i = 0; i <= 8; i++) D.box(0.17, 6, -w / 2 + (w * i) / 8, 0.08, 2, 0.12, st, 0, 'k'); win(D, 0.02, y0, 0, w, 2.3, { cols: 8, rows: 2, frame: 0x4a4038, trim: st, lit: true }); for (const s of [1, -1]) D.box(0.16, 6.6, s * 1.45, 0.14, 7.6, 0.24, st, 0, 'k');
  // Stone panels under the edge, a low gable with a cross in the middle.
  D.box(0.1, H - 0.7, 0, 0.3, 0.24, 11.4, st, CUT, 'k'); for (let i = 0; i < 9; i++) if (i !== 4) D.box(0.06, H + 0.35, -4.9 + i * 1.22, 0.12, 1.5, 0.8, st, CUT, 'k'); D.box(-0.75, H + 1.5, 0, 1.9, 0.24, 11.6, st, CUT);
  D.quad([0.12, H + 1.5, 1.7], [0.12, H + 1.5, -1.7], [0.12, H + 2.35, -0.4], [0.12, H + 2.35, 0.4], st, CUT, true); D.box(0.1, H + 0.6, 0, 0.3, 2.2, 1.6, st, CUT, 'k'); cross(D, 0.3, 0, H - 0.2, 1.7, 0x8e8470, 0, Q);
  D.box(0.05, 0.7, 0, 0.2, 0.24, 11.4, st, CUT, 'k'); for (const z of [-3.6, -1.2, 1.2, 3.6]) win(D, 0.02, 0.95, z, 1.5, 0.95, { cols: 2, rows: 1, trim: st, sill: false });
  // Sides and back.
  for (const s of [1, -1]) { p.frame(-12.3, 0, s > 0 ? 11.2 : -11.6, -s * Q); for (const e of [-6, -3, 0, 3, 6]) { win(D, 0, 1.6, e, 1.4, 1.9, { trim: st, cols: 2 }); win(D, 0, 6, e, 1.4, 3, { trim: st, cols: 2, rows: 3, lit: e > 1 }); } } p.frame();
  // Flowers and leaves painted on the side of the west wing, where the lot is.
  p.frame(-1.6, 0, 9.62, -Q); p.board(3.2, 8.8, flowers, 0.03, 5.4, 0, { on: true, px: 40 }); p.frame();
}
/** A tangle of large flowers in loud colours. */
function flowers(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = (n: number) => { const v = Math.sin(n * 78.233 + 1.7) * 43758.5; return v - Math.floor(v); }, hue = ['#e2572b', '#1fa3b5', '#a43a9c', '#e8a02f', '#2f8f5b', '#d8396a']; box(c, 0, 0, w, h, '#d9532c');
  for (let i = 0; i < 26; i++) { c.fillStyle = hue[(i * 5 + 1) % 6]; c.beginPath(); c.ellipse(r(i) * w, r(i + 40) * h, w * (0.12 + r(i + 80) * 0.2), w * (0.07 + r(i + 90) * 0.1), r(i + 60) * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 9; i++) { const x = w * (0.15 + 0.7 * r(i + 7)), y = (h * (i + 0.5)) / 9, q = w * (0.11 + 0.08 * r(i + 3)); c.fillStyle = i % 2 ? '#20242c' : '#7a2f86'; for (let j = 0; j < 6; j++) { const a = (j / 6) * 6.283 + i; c.beginPath(); c.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, q * 0.75, q * 0.42, a, 0, 7); c.fill(); } c.fillStyle = '#f2c03c'; c.beginPath(); c.arc(x, y, q * 0.36, 0, 7); c.fill(); }
}

// ------------------------------------------------------ Broadway United Methodist ----
/** Broadway and Buckingham, 1980s: long courses of pale stone, a slim tower with a slanted top and a bell in it, a round window beside it. */
export function methodist(k: Kit) {
  const st = 0xd6cbb2, lime = 0xe4dcc8, H = 7.4, ring: XZ[] = [[404.54, -2551.58], [404.75, -2539.38], [441.18, -2539.85], [442.25, -2541.22], [435.8, -2554.22], [433.82, -2554.23], [411, -2554.1]];
  const p = k.at(422, -2546, 0, 5.17), m = (r: XZ[]) => r.map(([x, z]): XZ => [x - 422, z + 2546]), D = p.draw;
  volume(p, m(ring), -0.6, H, st, ST, { roof: 0x8f8a80 }); volume(p, m([[411, -2558.5], [411, -2554.1], [433.9, -2554.2], [434, -2558.6]]), -0.6, 3.6, st, ST);
  const R = m(ring); R.forEach((q, i) => { const r = R[(i + 1) % R.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1])));
    for (const y of [1.2, 2.3, 3.4, 4.5, 5.6, 6.7]) D.box(0.02, y, 0, 0.05, 0.06, l, 0xaea48b, 0, 'k'); D.box(-0.1, H + 0.06, 0, 0.5, 0.16, l + 0.1, lime, CUT);
    if (i === 3) { // toward Broadway: left of it the tower
      rosette(D, 4.0, 4.7, 1.55); D.box(0.04, 2.0, -1.5, 0.14, 1.5, 7, lime, CUT, 'k'); for (let j = 0; j < 9; j++) win(D, 0.1, 1.35, -4.6 + j * 0.76, 0.56, 1.25, { cols: 1, rows: 1, sill: false, lit: j % 3 === 0 });
      p.board(7.4, 0.55, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'BROADWAY UNITED METHODIST CHURCH', w / 2, h / 2, w, h * 0.95, '#3f372d'); }, 0.05, 3.75, -2.2, { on: true, cut: true, px: 60 });
    } else if (i === 1) { for (let j = 0; j < 7; j++) { win(D, 0, 1, -12 + j * 3.6, 1.1, 4.6, { cols: 1, rows: 3, trim: lime, surround: 0.14, lit: j % 2 === 0, frame: 0x4a4038 }); } D.box(0.06, 1.5, 15.2, 0.1, 2.9, 2.2, 0x4a3527, M.BOARDS, 'kb'); D.box(0.6, 3.15, 15.2, 1.3, 0.18, 3, lime, CUT); }
    else if (i === 0) for (const z of [-3, 0, 3]) win(D, 0, 1.2, z, 1.3, 1.8, { cols: 2, trim: lime });
  }); p.frame();
  p.frame(12.45, 0, -12.6, Q); for (const z of [-5, -2, 1]) win(D, 0, 1.1, z, 1.5, 1.5, { cols: 2, trim: lime }); p.frame();
  // The tower at the corner, its slanted top open for the bell.
  p.frame(18.7, 0, 5.1, 0.46); { const T = 13.6, r = 1.05; p.bump(-r, r, -r, r, -0.6, T); D.box(0, 4.9, 0, r * 2, 11, r * 2, st, ST, 'b'); for (const s of [1, -1]) { const z = s * (r - 0.16); D.quad([r, 10.3, z + 0.16], [r, 10.3, z - 0.16], [r, T - 0.5, z - 0.16], [r, T - 0.5, z + 0.16], st, ST, true); D.quad([-r, 10.3, s * r], [r, 10.3, s * r], [r, T - 1.9, s * r], [-r, T + 0.8, s * r], st, ST, true); D.quad([-r, 10.3, s * (r - 0.32)], [r, 10.3, s * (r - 0.32)], [r, T - 1.9, s * (r - 0.32)], [-r, T + 0.8, s * (r - 0.32)], st, ST, true); }
    D.quad([-r, 10.3, -r], [-r, 10.3, r], [-r, T + 0.8, r], [-r, T + 0.8, -r], st, ST, true); D.quad([r + 0.06, T - 1.95, r], [r + 0.06, T - 1.95, -r], [-r, T + 0.85, -r], [-r, T + 0.85, r], lime, CUT, true); D.box(r - 0.05, T - 2.2, 0, 0.1, 0.5, r * 2, st, ST);
    D.cyl(0, 0, 10.9, 11.35, 0.46, 0.4, 12, 0x6b5a34, M.METAL); D.cyl(0, 0, 11.35, 11.8, 0.4, 0.16, 12, 0x6b5a34, M.METAL); D.beam([0, 11.9, -r + 0.3], [0, 11.9, r - 0.3], 0.12, IRON); } p.frame();
}
/** Round window with spokes in a ring of stone. */
function rosette(D: Shape, z: number, y: number, r: number) {
  D.tube([[0, y, z], [0.2, y, z]], [r + 0.2, r + 0.2], 24, 0xe4dcc8, CUT); D.disc(0.21, y, z, r, 24, 0x2f4454, M.TAIL); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI, c = Math.cos(a) * r, s = Math.sin(a) * r; D.beam([0.24, y - s, z - c], [0.24, y + s, z + c], 0.09, 0x4a4038); }
  D.disc(0.27, y, z, r * 0.36, 14, 0xa8562e, M.TAIL);
}
