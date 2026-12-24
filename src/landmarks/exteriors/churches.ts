import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { person } from './figures';
import { box, label, SERIF, write, type Kit, type Place } from './kit';
import { clocks, dial } from './clock';
import { band, bar, cross, flat, pitched, roofed, square, stage, walls, type XZ } from './roofs';
import { light, rose, sash } from './windows';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, SLATE = 0x59636b, COPPER = 0x6f9482, WOOD = 0x5a3420;
const Q = Math.PI / 2;

/** Origin (front door), ground height and turn of each church. +x points out of the front. */
const AT = {
  michael: [762.7, 5.85, 806, Q + 0.0198], alphonsus: [-1155.45, 6.5, -1762.95, 0.0245], kostka: [-1038.1, 3.65, 1559.85, Math.PI + 0.0203],
  trinity: [-1055, 5, 1962.8, -0.01], orthodox: [-2653.9, 6.2, 1996.6, Math.PI + 0.0325], angels: [-1798, 5.75, 472.3, 0.027],
} as const;
type Name = keyof typeof AT;
const site = (k: Kit, n: Name) => { const [x, y, z, a] = AT[n]; return k.at(x, z, a, y); };

// ------------------------------------------------------------ pieces ----
/** Doorway: a stone block with an arch of glass over two wooden doors, and a gable if wanted. */
export function portal(p: Place, x: number, z: number, w: number, h: number, trim: number, o: { pointed?: boolean; gable?: number; d?: number } = {}) {
  const { pointed, gable = 0, d = 0.7 } = o, W = w * 1.62, H = h + 0.75, D = p.draw;
  p.bump(x, x + d + 0.12, z - W / 2, z + W / 2, -0.4, H);
  D.box(x + d / 2, H / 2 - 0.25, z, d, H + 0.5, W, trim, CUT, 'kb'); D.box(x + d / 2 + 0.05, H, z, d + 0.2, 0.24, W + 0.3, trim);
  if (gable) { pitched(D, [x + d, z], [x, z], W / 2 + 0.15, H + 0.12, H + gable, trim, CUT); D.disc(x + d + 0.03, H + gable * 0.38, z, gable * 0.17, 12, 0x604b24, M.TAIL); }
  light(D, x + d, 2.55, z, w, h - 2.55, { pointed, trim, tone: 1 });
  for (const s of [1, -1]) { D.box(x + d + 0.03, 1.235, z + (s * w) / 4, 0.08, 2.6, w / 2 - 0.05, WOOD, M.BOARDS, 'kb'); D.box(x + d + 0.09, 1.1, z + s * 0.12, 0.05, 0.3, 0.05, 0xc9a24a, G); D.box(x + d + 0.05, 1.3, z + s * (w / 2 + 0.12), 0.14, 2.8, 0.22, trim, 0, 'kb'); }
}
/** Stepped pier against a wall that faces +x. */
export function pier(p: Place, x: number, z: number, w: number, d: number, h: number, c: number, code: number, cap: number) {
  const D = p.draw;
  p.bump(x, x + d, z - w / 2, z + w / 2, -0.4, h * 0.68).bump(x, x + d * 0.55, z - w / 2, z + w / 2, h * 0.6, h);
  D.box(x + d / 2, h * 0.32 - 0.3, z, d, h * 0.64 + 0.6, w, c, code, 'kbt'); D.quad([x + d, h * 0.64, z + w / 2], [x + d, h * 0.64, z - w / 2], [x + d * 0.55, h * 0.72, z - w / 2], [x + d * 0.55, h * 0.72, z + w / 2], cap);
  D.box(x + d * 0.275, h * 0.82, z, d * 0.55, h * 0.36, w, c, code, 'kbt'); D.quad([x + d * 0.55, h, z + w / 2], [x + d * 0.55, h, z - w / 2], [x, h * 1.06, z - w / 2], [x, h * 1.06, z + w / 2], cap);
  for (const s of [1, -1]) for (const [a, b, y0, y1] of [[d, d * 0.55, h * 0.64, h * 0.72], [d * 0.55, 0, h, h * 1.06]]) { const f = [x + a, y0, z + (s * w) / 2], u = [x + b, y1, z + (s * w) / 2], l = [x + b, y0, z + (s * w) / 2]; D.quad(f, f, s > 0 ? u : l, s > 0 ? l : u, c, code); }
}
/** Run a drawing for both long sides of a building whose axis is local x. `f` gets the shape with +x facing out of the wall, the
 *  place along the wall and the side: 1 is local +z. */
function sides(p: Place, half: number, xs: number[], f: (D: Shape, i: number, s: 1 | -1) => void) {
  for (const s of [1, -1] as const) xs.forEach((x, i) => { p.frame(x, 0, s * half, -s * Q); f(p.draw, i, s); });
  p.frame();
}
/** Closed block inside a building. Nobody sees it; it keeps the sun from shining through open ends of roofs. */
const core = (D: Shape, x0: number, x1: number, half: number, h: number, z = 0) => D.box((x0 + x1) / 2, h / 2, z, x1 - x0, h, half * 2, 0x4a4640);
/** The stone foot of a building stands a hand's breadth out from its walls. */
const foot = (p: Place, x0: number, x1: number, z0: number, z1: number, o = 0.2) => p.block(rect(x0 - o, x1 + o, z0 - o, z1 + o), -0.5, 2);
const span = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Four sides of a square tower round (x, z): `f` draws on a wall that faces +x at the origin. */
function around(p: Place, x: number, z: number, half: number, f: (D: Shape, i: number) => void) {
  for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(x + Math.cos(a) * half, 0, z - Math.sin(a) * half, a); f(p.draw, i); }
  p.frame();
}

// ------------------------------------------------- seen from everywhere ----
/** Spires, domes and tower tops, which show from far beyond the detailed blocks. In world coordinates; one draw call, always there. */
export function steeples() {
  const S = new Shape(), at = (n: Name) => { const [x, y, z, a] = AT[n]; S.at(x, y, z, a); };

  at('michael');
  { // 88 m to the top of the cross.
    const b = 0xa0614c, st = 0xd8cdb6, x = -5.5, z = 18.2;
    S.box(x, 20.5, z, 9.2, 25, 9.2, b, B, 'tb'); S.box(x, 33.4, z, 10.2, 1, 10.2, st, CUT); S.box(x, 40.2, z, 8.5, 13, 8.5, b, B, 'tb'); S.box(x, 47, z, 9.9, 0.9, 9.9, st, CUT);
    for (const i of [1, -1]) for (const j of [1, -1]) { S.box(x + i * 4.1, 48.9, z + j * 4.1, 1.5, 3, 1.5, st, CUT, 'b'); square(S, x + i * 4.1, z + j * 4.1, 50.4, 55, 0.85, 0.04, st, CUT); }
    for (const t of [0, 1, 2, 3]) { const c = Math.cos(t * Q), s = Math.sin(t * Q), f = 4.4; pitched(S, [x + c * f, z + s * f], [x + c * 1.4, z + s * 1.4], 2.6, 47.4, 53.4, st, CUT); }
    stage(S, x, z, 47.4, 82, 4.7, 0.16, 8, COPPER, G, { turn: Math.PI / 8 }); S.ball(x, 82.1, z, 0.5, 0.5, 0.5, 10, 0xc9a24a, G); cross(S, x, z, 82.4, 5.6, 0xc9a24a, G, Q);
  }
  at('alphonsus');
  { // A spire over the middle of the front.
    const st = 0xccc2aa, x = -5;
    S.box(x, 23, 0, 9.8, 30, 9.8, st, ST, 'tb'); S.box(x, 38.2, 0, 10.8, 0.8, 10.8, 0xe0d7c0, CUT);
    for (const i of [1, -1]) for (const j of [1, -1]) { S.box(x + i * 4.4, 39.4, j * 4.4, 1.2, 3.6, 1.2, st, ST, 'b'); square(S, x + i * 4.4, j * 4.4, 41.2, 47, 0.7, 0.04, 0x7fa893, G); }
    for (const t of [0, 1, 2, 3]) { const c = Math.cos(t * Q), s = Math.sin(t * Q); pitched(S, [x + c * 4.8, s * 4.8], [x + c * 1.5, s * 1.5], 2.9, 38.6, 45.6, st, ST); }
    // The spire is of copper gone green: a wide skirt, a ring of small gables a third of the way up, and knobs below the cross.
    const gr = 0x7fa893; stage(S, x, 0, 38.6, 49.5, 4.8, 2.35, 8, gr, G, { turn: Math.PI / 8 }); stage(S, x, 0, 49.3, 50.0, 2.75, 2.6, 8, 0x6b9480, G, { turn: Math.PI / 8 }); stage(S, x, 0, 50, 64.6, 2.2, 0.32, 8, gr, G, { turn: Math.PI / 8 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = 2.5; S.quad([x + c * f + s * 0.8, 49.9, s * f - c * 0.8], [x + c * f - s * 0.8, 49.9, s * f + c * 0.8], [x + c * 2.1, 52.4, s * 2.1], [x + c * 2.1, 52.4, s * 2.1], 0x6b9480, G, true); S.beam([x + c * 2.15, 52.2, s * 2.15], [x + c * 2.15, 53.2, s * 2.15], 0.12, 0x6b9480, G); }
    for (const [h, q] of [[60.2, 0.95], [61.7, 0.8], [63.2, 0.65], [64.6, 0.55]]) for (let i = 0; i < 4; i++) { const a = i * Q; S.ball(x + Math.cos(a) * q, h, Math.sin(a) * q, 0.24, 0.3, 0.24, 6, 0x6b9480, G); } cross(S, x, 0, 64.6, 3.8, 0xc9a24a, G, Q);
  }
  at('kostka');
  { // Two towers. The south one lost its cupola to lightning.
    const b = 0xa88c6c, st = 0xe0d3b8;
    for (const s of [1, -1]) { const z = s * 8.85; S.box(-3.8, 18.2, z, 7.6, 24.4, 7.4, b, B, 'tb'); S.box(-3.8, 30.7, z, 8.7, 0.9, 8.5, st, CUT); S.box(-3.8, 31.7, z, 7.8, 1.1, 7.6, st, CUT, 'b'); }
    const z = 8.85; stage(S, -3.8, z, 32.2, 37.4, 3.1, 2.9, 8, st, CUT, { turn: Math.PI / 8 }); stage(S, -3.8, z, 37.4, 38, 3.6, 3.6, 8, st, CUT, { turn: Math.PI / 8, cap: true });
    S.ball(-3.8, 37.9, z, 3.1, 3.4, 3.1, 14, COPPER, G, 0, 1); S.cyl(-3.8, z, 41, 43, 0.85, 0.75, 8, st, CUT); S.ball(-3.8, 43.6, z, 1.05, 1.2, 1.05, 10, COPPER, G); cross(S, -3.8, z, 44.7, 2.6, 0xc9a24a, G, Q);
    square(S, -3.8, -z, 32.2, 33.4, 3.4, 0.4, SLATE, ROOF);
  }
  at('trinity');
  { const st = 0xcfc3aa;
    for (const s of [1, -1]) {
      const z = s > 0 ? 13.9 : -13.8, u = s > 0 ? 1.8 : 0;
      S.box(-3.9, 17.5, z, 7.6, 19, 7.8, st, ST, 'tb'); S.box(-3.9, 27.3, z, 8.8, 0.9, 9, 0xe2d8c2, CUT);
      stage(S, -3.9, z, 27.7, 32 + u, 3.7, 3.5, 8, st, ST, { turn: Math.PI / 8 }); stage(S, -3.9, z, 32 + u, 32.6 + u, 4.2, 4.2, 8, 0xe2d8c2, CUT, { turn: Math.PI / 8, cap: true });
      S.ball(-3.9, 32.5 + u, z, 3.3, 2.9, 3.3, 14, COPPER, G, 0, 1); S.cyl(-3.9, z, 35.2 + u, 36.8 + u, 0.8, 0.7, 8, 0xe2d8c2, CUT); band(S, -3.9, z, 36.8 + u, 38.4 + u, 0.95, 0.06, 8, COPPER, G); cross(S, -3.9, z, 38.2 + u, 2.2, 0xc9a24a, G, Q);
    } }
  at('orthodox');
  { // An octagon under a tent roof, a bell tower, and an onion with a cross on each.
    const w = 0xece6d6, trim = 0x8a4a38, roof = 0x6a5148, gold = 0xc79a3c;
    const onion = (x: number, y: number, r: number) => { S.tube([[x, y, 0], [x, y + r * 0.5, 0], [x, y + r * 1.1, 0], [x, y + r * 1.8, 0], [x, y + r * 2.5, 0], [x, y + r * 3.1, 0]], [r * 0.55, r * 0.98, r * 1.02, r * 0.66, r * 0.2, 0.04], 12, gold, G); const h = r * 1.9, t = y + r * 3; S.beam([x, t, 0], [x, t + h, 0], 0.13, gold, G); S.beam([x, t + h * 0.62, -h * 0.3], [x, t + h * 0.62, h * 0.3], 0.12, gold, G); S.beam([x, t + h * 0.84, -h * 0.16], [x, t + h * 0.84, h * 0.16], 0.1, gold, G); S.beam([x, t + h * 0.34, -h * 0.2], [x, t + h * 0.22, h * 0.2], 0.1, gold, G); };
    const X = -19, t = Math.PI / 8;
    stage(S, X, 0, 9.5, 13.6, 7.3, 7.3, 8, w, CUT, { turn: t }); stage(S, X, 0, 13.3, 13.9, 7.9, 7.9, 8, trim, 0, { turn: t }); stage(S, X, 0, 13.9, 17.8, 8.1, 1.7, 8, roof, ROOF, { turn: t }); stage(S, X, 0, 17.6, 19.8, 1.5, 1.5, 8, w, CUT, { turn: t }); stage(S, X, 0, 19.7, 20.3, 1.85, 1.2, 8, roof, ROOF, { turn: t }); onion(X, 20.2, 1.25);
    stage(S, -3.4, 0, 8, 19.2, 3.35, 3.35, 8, w, CUT, { turn: t }); stage(S, -3.4, 0, 18.9, 19.6, 3.95, 3.95, 8, trim, 0, { turn: t }); stage(S, -3.4, 0, 19.6, 25.2, 4.05, 0.7, 8, roof, ROOF, { turn: t }); onion(-3.4, 25, 0.95);
  }
  at('angels');
  { // The dome after St. Peter's, and two bell towers.
    const b = 0xa4634e, st = 0xe2d6bd, lead = 0x86978f, X = -48, N = 16;
    S.cyl(X, 0, 23, 27.5, 9.1, 9.1, 24, st, CUT, false); band(S, X, 0, 27.4, 28, 9.5, 9.3, 24, st, CUT); S.cyl(X, 0, 28, 36, 7.9, 7.9, 24, b, B, false); band(S, X, 0, 35.8, 37, 9, 9.1, 24, st, CUT); S.cyl(X, 0, 37, 38.4, 8.2, 8.2, 24, st, CUT);
    for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2; S.cyl(X + Math.cos(a) * 8.35, Math.sin(a) * 8.35, 28, 35.8, 0.5, 0.45, 8, st, CUT, false); }
    S.ball(X, 38.2, 0, 8.2, 8.6, 8.2, 24, lead, G, 0, 0.985);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, P = Array.from({ length: 6 }, (_, j) => { const e = (j / 5) * 1.36; return [X + Math.cos(a) * Math.cos(e) * 8.25, 38.2 + Math.sin(e) * 8.65, Math.sin(a) * Math.cos(e) * 8.25]; }); S.tube(P, [0.34, 0.32, 0.3, 0.27, 0.22, 0.15], 4, st, 0, false); }
    band(S, X, 0, 46.4, 47, 2.4, 2.2, 14, st, CUT); S.cyl(X, 0, 47, 50, 1.35, 1.3, 12, st, CUT); band(S, X, 0, 50, 50.4, 1.8, 1.8, 14, st, CUT); S.ball(X, 50.3, 0, 1.35, 1.5, 1.35, 12, lead, G, 0, 1); S.ball(X, 52, 0, 0.35, 0.35, 0.35, 8, 0xc9a24a, G); cross(S, X, 0, 52.2, 2.4, 0xc9a24a, G, Q);
    for (const s of [1, -1]) {
      const z = s * 12.7;
      S.box(-4.9, 16.8, z, 9.4, 18, 9.4, b, B, 'tb'); S.box(-4.9, 26.2, z, 10.6, 0.9, 10.6, st, CUT);
      for (const i of [1, -1]) for (const j of [1, -1]) S.box(-4.9 + i * 3.45, 29.6, z + j * 3.45, 2, 6.2, 2, b, B, 'tb');
      S.box(-4.9, 32.1, z, 8.9, 1.4, 8.9, b, B); S.box(-4.9, 33.1, z, 10, 0.7, 10, st, CUT);
      for (const i of [1, -1]) for (const j of [1, -1]) { S.box(-4.9 + i * 4, 34.2, z + j * 4, 1.3, 1.6, 1.3, st, CUT, 'b'); S.ball(-4.9 + i * 4, 35.4, z + j * 4, 0.55, 0.75, 0.55, 8, st, CUT); }
      square(S, -4.9, z, 33.4, 35.2, 3.6, 0.3, lead, G);
    } }

  // The Robey: piers above the parapet, and a lantern on the roof. Its outline is a wedge, so it is drawn in map directions.
  S.at(-2338.5, 6.1, 1040, 0);
  { const st = 0xd6cab0, ring: XZ[] = [[-12.5, 1.4], [-12.4, 6.6], [15, 5.8], [15.6, 3.6], [-1.6, -11.1]];
    ring.forEach(([x0, z0], i) => { const [x1, z1] = ring[(i + 1) % 5], l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 3.1)); for (let j = 0; j < n; j++) { const f = (j + 0.5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; S.box(x, 42.6, z, 1.1, 4.6, 1.1, st, CUT, 'b'); square(S, x, z, 44.9, 45.9, 0.55, 0.12, st, CUT); } });
    const x = -4.5, z = -0.6;
    stage(S, x, z, 41, 49, 4.4, 4.2, 8, st, CUT, { turn: Math.PI / 8 }); stage(S, x, z, 49, 49.7, 4.8, 4.7, 8, st, CUT, { turn: Math.PI / 8, cap: true }); stage(S, x, z, 49.7, 53, 3.1, 3, 8, 0xffe2a6, M.LAMP, { turn: Math.PI / 8 });
    for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i / 8) * Math.PI * 2; bar(S, [x + Math.cos(a) * 3.25, 49.5, z + Math.sin(a) * 3.25], [x + Math.cos(a) * 3.1, 53.2, z + Math.sin(a) * 3.1], 0.5, st, CUT); }
    stage(S, x, z, 53, 53.6, 3.7, 3.6, 8, st, CUT, { turn: Math.PI / 8, cap: true }); stage(S, x, z, 53.6, 57.5, 3.1, 0.5, 8, COPPER, G, { turn: Math.PI / 8 }); S.cyl(x, z, 57, 64, 0.12, 0.05, 6, 0xb9bcbd, G);
  }
  return S;
}

// ------------------------------------------------------------ up close ----
export function stMichael(k: Kit) {
  const p = site(k, 'michael'), D = p.draw, b = 0xa0614c, st = 0xd8cdb6;
  p.box(-31.5, 9, 0, 63, 19.4, 26.6, b, B, 'tb');
  roofed(p, [0, 0], [-63, 0], 13.3, 18.7, 30, SLATE, ROOF, { wall: b, wallCode: B }); core(D, -62.4, -0.6, 12.7, 18.3); core(D, -62.4, -0.6, 6, 24);
  for (const s of [1, -1]) { D.box(-31.6, 18.55, s * 13.45, 63, 0.6, 0.6, st, CUT); bar(D, [0.15, 18.7, s * 13.6], [0.15, 30.35, 0], 0.8, st, CUT); }
  cross(D, 0.1, 0, 30.4, 2.6, st, CUT, Q);
  for (const [z, h] of [[-12.6, 21], [-6.6, 27], [6.6, 27]]) { D.box(0.25, h / 2, z, 1.5, h + 0.8, 1.5, b, B, 'b'); D.box(0.25, h + 0.2, z, 1.8, 0.4, 1.8, st, CUT); square(D, 0.25, z, h + 0.4, h + 3.8, 0.8, 0.03, st, CUT); }
  // The entrance hall across the front, with three doors, and the archangel over the middle one.
  p.box(1.55, 3.6, 0, 3.1, 8, 25.6, b, B, 'kb'); D.box(1.55, 7.75, 0, 3.4, 0.5, 26, st, CUT); D.box(1.75, 0.35, 0, 3, 1.3, 25.9, st, CUT, 'kb');
  for (const z of [-8, 0, 8]) portal(p, 3.1, z, z ? 2.2 : 2.8, z ? 4.9 : 5.6, st, { gable: z ? 1.6 : 2.3 });
  for (const z of [-4.2, 4.2]) light(D, 3.1, 2.3, z, 0.9, 2.8, { trim: st });
  light(D, 0, 9.6, 0, 4.2, 9.6, { trim: st }); for (const z of [-9.6, -3.9, 3.9, 9.6]) light(D, 0, 9.6, z, 1.5, 7, { trim: st, tone: 2 }); rose(D, 0, 23.4, 0, 1.9, st);
  D.box(2.4, 8.4, 0, 1.3, 1, 1.3, st, CUT, 'b');
  p.frame(2.4, 8.9, 0); person(D, { k: 1.5, rh: [0.34, 2.02, 0.26], lh: [0.34, 0.96, -0.2], look: [0.05, 0.42], rf: [0.12, 0, 0.12], lf: [-0.06, 0, -0.1] }, { skin: 0xe6dfcf, cloth: 0xe6dfcf, code: CUT, hem: 0.5, flare: 1.1, bare: true, sleeve: 0 });
  D.beam([0.5, 2.9, 0.38], [0.5, 4.7, 0.5], 0.07, 0xc9a24a, G); for (const s of [1, -1]) { D.quad([-0.2, 2.5, s * 0.12], [-0.3, 3.7, s * 0.9], [-0.35, 2.2, s * 1.45], [-0.25, 1.3, s * 0.4], 0xe6dfcf, CUT, true); }
  p.frame();
  foot(p, -63, 3.1, -13.3, 13.3); foot(p, -10.1, -0.9, 13.6, 22.8, 0.25);
  // Seven bays down each side. The tower takes the first one on the east.
  const xs = span(-1.5, -62, 8);
  sides(p, 13.3, xs, (E, i, s) => { if (s > 0 && (i < 2 || i > 6)) return; light(E, 0, 5.6, 0, 2.5, 10, { trim: st, tone: i }); });
  sides(p, 13.3, xs.slice(1).map((x) => x + 3.78), (_, i, s) => { if (s > 0 && (i < 1 || i > 5)) return; pier(p, 0, 0, 1.3, 1.7, 16.6, b, B, 0xa8806a); });
  // The tower's foot, and its openings and clocks, which are too fine for the view from afar.
  p.box(-5.5, 4, 18.2, 9.2, 8.6, 9.2, b, B, 'tb'); D.box(-5.5, 0.4, 18.2, 9.7, 1.4, 9.7, st, CUT, 'b'); p.block(rect(-10.1, -0.9, 13.6, 22.8), 8, 55); p.block(rect(-7.6, -3.4, 16.1, 20.3), 55, 68); p.post(-5.5, 18.2, 0.9, 68, 88);
  const face: Parameters<typeof clocks>[1] = [];
  around(p, -5.5, 18.2, 4.6, (E, i) => { light(E, 0, 5.4, 0, 1.6, 5.2, { trim: st, plain: 0x2b343b }); for (const z of [-1.7, 1.7]) light(E, 0, 16, z, 1.5, 7, { trim: st, plain: 0x2b343b }); for (const z of [-1.8, 0, 1.8]) light(E, 0, 25.6, z, 1.2, 6, { trim: st, plain: 0x2b343b }); for (const s of [1, -1]) E.box(0.15, 21, s * 3.95, 0.4, 24, 1.3, b, B, 'k'); E.box(0.1, 15, 0, 0.3, 0.4, 9.4, st, CUT, 'k'); void i; });
  for (let i = 0; i < 4; i++) { const a = i * Q, x = -5.5 + Math.cos(a) * 4.33, z = 18.2 - Math.sin(a) * 4.33; p.board(3.5, 3.5, dial(), x, 41.8, z, { a, key: 'dial', px: 110 }); const [X, Y, Z] = p.world(x, 41.8, z); face.push({ x: X, y: Y, z: Z, a: p.a + a, r: 1.75 }); }
  around(p, -5.5, 18.2, 4.25, (E) => { for (const z of [-2.9, 2.9]) light(E, 0, 36, z, 0.8, 8.6, { trim: st, plain: 0x2b343b }); light(E, 0.2, 47.6, 0, 1.6, 4.2, { trim: st, plain: 0x20262b }); });
  clocks(k, face);
  // The priests' house behind.
  const R: XZ[] = [[750.4, 868.6], [750.8, 888.8], [766.3, 888.5], [766, 872.9], [783.3, 872.6], [783.2, 865.6], [787, 865.5], [786.8, 855.7], [787.8, 855.7], [787.5, 841.5], [780, 841.6], [780.3, 859], [776.9, 859.1], [777, 868.6]];
  const L = R.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  walls(D, L, -0.6, 12.4, b, B); flat(D, L, 12.4, 0x77766f); p.block(L, -0.5, 12.4);
  L.forEach((q, i) => { const r = L[(i + 1) % L.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 6 || i > 11) return; const t = Math.atan2(-(r[0] - q[0]), -(r[1] - q[1])); p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, t); const n = Math.max(2, Math.round(l / 2.6)); D.box(0.1, 12.2, 0, 0.5, 0.5, l + 0.3, st, CUT); D.box(0.06, 0.4, 0, 0.12, 1.6, l, st, CUT, 'kb'); for (let j = 0; j < n; j++) for (const y of [1.9, 5.3, 8.7]) sash(D, 0, y, -l / 2 + (l * (j + 0.5)) / n, 1.1, 2, st, (i * 5 + j * 3 + Math.round(y)) % 4 === 0); });
  p.frame();
}

export function alphonsus(k: Kit) {
  const p = site(k, 'alphonsus'), D = p.draw, st = 0xccc2aa, trim = 0xe0d7c0, H = 13.85, gr = 0x7fa893, UP = 1.5;
  p.box(-32.6, 7.1, 0, 54, 15.8, H * 2, st, ST, 'tb');
  roofed(p, [-5.6, 0], [-59.6, 0], H, 15, 28, SLATE, ROOF, { wall: st, wallCode: ST }); core(D, -59, -6.2, H - 0.6, 14.6); core(D, -59, -6.2, 6.5, 21);
  stage(D, -59.6, 0, -0.6, 21, 7, 7, 10, st, ST); stage(D, -59.6, 0, 21, 28, 7.3, 0.05, 10, SLATE, ROOF); p.block(Array.from({ length: 10 }, (_, i): [number, number] => [-59.6 + Math.cos((i / 10) * Math.PI * 2) * 7, Math.sin((i / 10) * Math.PI * 2) * 7]), 0, 24);
  p.box(-65.4, 4.8, 0, 11.6, 10.4, H * 2, st, ST, 'b'); D.box(-65.4, 9.9, 0, 11.9, 0.4, H * 2 + 0.3, trim, CUT, 'b');
  for (const e of [-3, -1, 1, 3]) { const a = Math.PI + (e * Math.PI) / 10, q = 7 * Math.cos(Math.PI / 10); p.frame(-59.6 + Math.cos(a) * q, 0, -Math.sin(a) * q, a); light(D, 0, 11.6, 0, 1.9, 7.6, { pointed: true, trim, tone: e + 3 }); }
  p.frame(-71.2, 0, 0, Math.PI); for (const z of [-11, -6.6, -2.2, 2.2, 6.6, 11]) light(D, 0, 2.6, z, 1.5, 4.6, { pointed: true, trim, plain: 0x2b343b }); p.frame();
  sides(p, H, [-62.6, -67.8], (E) => light(E, 0, 2.6, 0, 1.5, 4.6, { pointed: true, trim, plain: 0x2b343b }));
  // Four steep gables on each side, a tall window in every one.
  const X = [-15.2, -27.4, -39.6, -51.7];
  for (const s of [1, -1]) for (const x of X) { pitched(D, [x, s * (H + 0.02)], [x, s * 5], 4.7, 15, 23.2, SLATE, ROOF, { wall: st, wallCode: ST }); for (const e of [1, -1]) bar(D, [x + e * 4.85, 14.9, s * (H + 0.1)], [x, 23.5, s * (H + 0.1)], 0.42, trim, CUT); cross(D, x, s * (H + 0.1), 23.5, 1.3, trim, CUT); }
  sides(p, H, X, (E, i) => { light(E, 0.04, 4.4, 0, 4, 13.6, { pointed: true, trim, tone: i }); for (const z of [-1.0, 1.0]) E.box(0.1, 8.6, z, 0.05, 8.6, 0.1, trim, 0, 'ktb'); });
  sides(p, H, [-9.1, -21.3, -33.5, -45.6, -57.6], (E) => { pier(p, 0, 0, 1.4, 2, 15, st, ST, 0xa39e90); square(E, 0.55, 0, 15.4, 19.4, 0.55, 0.03, trim, CUT); });
  // The front, after photos: a tower in the middle with a clock in it, copings that fall from it to a slim turret on each corner, three doors on a terrace.
  p.box(-5, 4.6, 0, 9.8, 9.8, 9.8, st, ST, 'tb'); p.block(rect(-9.9, -0.1, -4.9, 4.9), 9, 46); p.block(rect(-7.2, -2.8, -2.2, 2.2), 46, 56); p.post(-5, 0, 0.8, 56, 68);
  /** Copper spirelet with knobs up its edges. */
  const spirelet = (x: number, z: number, y0: number, y1: number, r: number) => { stage(D, x, z, y0, y0 + 0.5, r * 1.35, r * 1.35, 8, trim, CUT, { turn: Math.PI / 8, cap: true }); stage(D, x, z, y0 + 0.5, y1, r, 0.05, 8, gr, G, { turn: Math.PI / 8 }); for (let i = 1; i < 6; i++) for (let j = 0; j < 4; j++) { const e = i / 6.4, q = r * (1 - e) + 0.09, t = j * Q; D.ball(x + Math.cos(t) * q, y0 + 0.5 + (y1 - y0 - 0.5) * e, z + Math.sin(t) * q, 0.13, 0.16, 0.13, 5, 0x6b9480, G); } cross(D, x, z, y1 - 0.1, 0.9, gr, G, Q); };
  p.frame(0, UP, 0); portal(p, -0.1, 0, 3, 5.6, trim, { pointed: true, gable: 4.2 }); for (const s of [1, -1]) portal(p, -5.6, s * 9.6, 2.2, 4.4, trim, { pointed: true, gable: 3 }); p.frame();
  for (const s of [1, -1]) {
    D.box(-5.4, 7.6, s * 9.4, 0.5, 15.2, 9, st, ST, 'kb'); bar(D, [-5.35, 23.75, s * 4.7], [-5.35, 15.3, s * 13.6], 0.55, trim, CUT); for (let i = 0; i < 9; i++) { const e = (i + 0.7) / 9.4, y = 23.75 - 8.45 * e; D.box(-5.08, y - 0.95, s * (4.7 + 8.9 * e), 0.24, 0.5, 0.42, trim, 0, 'kt'); } // little corbels under the coping
    p.frame(-5.15, 0, 0); for (const e of [-1.5, 0, 1.5]) light(D, 0, 9.6, s * 9.6 + e, 0.8, 2.5, { pointed: true, trim, plain: 0x2b343b }); light(D, 0, 13.4, s * 8.6, 2.1, 3.6, { pointed: true, trim, tone: 1 }); D.box(0.1, 8.9, s * 9.4, 0.24, 0.3, 8.6, trim, CUT, 'k'); p.frame();
    stage(D, -5.2, s * 13.9, -0.6, 17.4, 1.15, 1.05, 8, st, ST, { turn: Math.PI / 8 }); for (const h of [8.9, 14.4]) stage(D, -5.2, s * 13.9, h, h + 0.3, 1.3, 1.3, 8, trim, CUT, { turn: Math.PI / 8 }); spirelet(-5.2, s * 13.9, 17.4, 26.2, 0.92); p.post(-5.2, s * 13.9, 1.1, -0.5, 22);
  }
  around(p, -5, 0, 4.9, (E, i) => {
    if (!i) { light(E, 0, 11.8, 0, 3.4, 8.6, { pointed: true, trim }); for (const s of [1, -1]) { bar(E, [0.3, 18.2, s * 2.7], [0.3, 23.4, 0], 0.32, trim, CUT); for (let j = 1; j < 6; j++) E.ball(0.36, 18.2 + 5.2 * (j / 6), s * 2.7 * (1 - j / 6) + s * 0.2, 0.18, 0.2, 0.18, 5, trim); } E.ball(0.3, 23.7, 0, 0.26, 0.4, 0.26, 6, trim); E.disc(0.05, 21.6, 0, 0.42, 12, 0x2b343b, M.GLASS); }
    for (const z of [-0.95, 0.95]) light(E, 0, i ? 20.4 : 24.1, z, 1.1, i ? 5.4 : 2.7, { pointed: true, trim, plain: 0x20262b });
    // Clock in a square of stone, a row of small arches over it, louvres of the belfry under a gable.
    E.box(0.1, 29.0, 0, 0.24, 3.3, 3.5, trim, CUT, 'k'); E.box(0.18, 29.0, 0, 0.2, 2.9, 3.1, st, CUT, 'k'); for (const h of [27.0, 31.0]) E.box(0.16, h, 0, 0.44, 0.36, 9.9, trim, CUT, 'k'); for (let j = 0; j < 9; j++) { const z = -3.4 + j * 0.85; E.box(0.22, 31.6, z, 0.3, 0.84, 0.3, trim, 0, 'kb'); } E.box(0.24, 32.1, 0, 0.36, 0.2, 7.6, trim, CUT, 'k');
    light(E, 0, 32.4, 0, 2.9, 5.6, { pointed: true, trim, plain: 0x2a2d2c }); for (let j = 0; j < 8; j++) E.box(0.1, 32.8 + j * 0.5, 0, 0.16, 0.12, 2.7, 0x55605a, 0, 'k'); E.box(0.12, 35, 0, 0.12, 5, 0.16, trim, 0, 'k');
    for (const s of [1, -1]) { E.box(0.2, 19, s * 4.3, 0.6, 38, 1.2, st, ST, 'kb'); for (const h of [10.5, 19.5, 26.6]) E.quad([0.75, h, s * 4.3 + 0.7], [0.75, h, s * 4.3 - 0.7], [0.45, h + 0.9, s * 4.3 - 0.7], [0.45, h + 0.9, s * 4.3 + 0.7], trim, CUT); }
  });
  const face = [0, 1, 2, 3].map((i) => { const a = i * Q; return [-5 + Math.cos(a) * 5.2, -Math.sin(a) * 5.2, a]; }); for (const [x, z, a] of face) p.board(2.5, 2.5, dial(true, '#efe6cf'), x, 29, z, { a, px: 90, key: 'alphdial', cut: true });
  clocks(k, face.map(([x, z, a]) => { const [X, Y, Z] = p.world(x, 29, z); return { x: X, y: Y, z: Z, a: p.a + a, r: 1.2 }; }));
  // The terrace: a wall of rough stone with a balustrade on it, and steps down at both ends.
  const T = 5.2, W0 = 14.6, wall = 0xbbb19a; p.floor(-5.2, -W0, T, W0, UP, 0xcfc7b4, CUT, 0.24); p.box(T - 0.2, UP / 2 - 0.3, 0, 0.5, UP + 0.5, W0 * 2, wall, ST, 'tb'); D.box(T - 0.16, UP + 0.02, 0, 0.7, 0.16, W0 * 2 + 0.2, trim, CUT);
  for (const s of [1, -1]) {
    p.box(-1.2, UP / 2 - 0.3, s * (W0 - 0.1), 7.6, UP + 0.5, 0.4, wall, ST, 'tb'); p.stairs(T - 1.6, -0.06, s * (W0 + 3.0), T - 1.6, UP, s * W0, 2.6, 0xcfc7b4, CUT);
    for (const x of [T - 0.15, T - 3.05]) { D.quad([x, -0.4, s * (W0 + 3.1)], [x, -0.4, s * W0], [x, UP + 0.1, s * W0], [x, 0.1, s * (W0 + 3.1)], wall, ST, true); bar(D, [x, 1.05, s * (W0 + 3.1)], [x, UP + 1.05, s * W0], 0.3, trim, CUT); for (let i = 0; i < 6; i++) { const e = (i + 0.6) / 6.4; D.cyl(x, s * (W0 + 3.1 * (1 - e)), UP * e + 0.05, UP * e + 0.95, 0.1, 0.07, 7, trim, 0, false); } p.fence(x, s * (W0 + 3.1), x, s * W0, -0.4, UP + 1.1); p.box(x, 0.6, s * (W0 + 3.25), 0.62, 1.7, 0.62, wall, ST, 'b'); D.box(x, 1.5, s * (W0 + 3.25), 0.8, 0.16, 0.8, trim, CUT); }
    for (const x of [T - 0.15]) { D.cyl(x, s * (W0 + 3.25), 1.56, 3.5, 0.06, 0.05, 7, 0x2a302e, G, false); D.ball(x, 3.72, s * (W0 + 3.25), 0.22, 0.26, 0.22, 9, 0xfff1cf, M.LAMP); }
    p.fence(-5, s * W0, T - 3.05, s * W0, UP - 0.3, UP + 1.1); D.box((T - 8.05) / 2, UP + 1.0, s * W0, T + 1.95, 0.18, 0.34, trim, CUT); for (let i = 0; i < 9; i++) D.cyl(-4.6 + i * 0.75, s * W0, UP + 0.08, UP + 0.94, 0.12, 0.08, 7, trim, 0, false);
  }
  const rows = 44; for (let i = 0; i < rows; i++) { const z = -W0 + (2 * W0 * (i + 0.5)) / rows; if (i % 11 === 5) { p.box(T - 0.16, UP + 0.55, z, 0.52, 1.1, 0.7, trim, CUT, 'b'); D.box(T - 0.16, UP + 1.16, z, 0.66, 0.14, 0.84, trim); } else D.cyl(T - 0.16, z, UP + 0.08, UP + 0.94, 0.12, 0.08, 7, trim, 0, false); } D.box(T - 0.16, UP + 1.0, 0, 0.36, 0.18, W0 * 2, trim, CUT); p.fence(T - 0.16, -W0, T - 0.16, W0, UP - 0.3, UP + 1.15);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const q = k.at(-1148.9, -1762.95 + s * (4 + i * 2.7), i); q.draw.ball(0, 0.42, 0, 0.75, 0.6, 0.7, 8, i % 2 ? 0x4f7040 : 0x5f8046, M.FOLIAGE); }
}

export function kostka(k: Kit) {
  const p = site(k, 'kostka'), D = p.draw, b = 0xa88c6c, st = 0xe0d3b8, H = 12.6, C = 8.1;
  p.box(-28.5, 6.4, 0, 43, 14.2, H * 2, b, B, 'tb'); p.box(-3.8, 4, 0, 6.6, 9.4, 11, b, B, 'tb');
  foot(p, -50, -7, -H, H, 0.1); for (const s of [1, -1]) foot(p, -7.6, 0, s * 8.85 - 3.7, s * 8.85 + 3.7);
  // Side aisles under lean-to roofs, the nave higher between them.
  for (const s of [1, -1]) {
    const e = [[-7, 13.5, s * H], [-50, 13.5, s * H], [-50, 17.4, s * C], [-7, 17.4, s * C]];
    if (s > 0) D.quad(e[1], e[0], e[3], e[2], SLATE, ROOF, true); else D.quad(e[0], e[1], e[2], e[3], SLATE, ROOF, true);
    for (const x of [-50, -7]) D.quad([x, 13.5, s * H], [x, 13.5, s * C], [x, 17.4, s * C], [x, 17.4, s * C], b, B, true);
    D.box(-28.5, 13.4, s * (H + 0.12), 43.2, 0.5, 0.5, st, CUT); D.box(-25.3, 21.1, s * (C + 0.12), 50, 0.4, 0.5, st, CUT);
  }
  D.box(-25.2, 18.8, 0, 49.8, 5, C * 2, b, B, 'tb'); p.block(rect(-50, -0.3, -C, C), 13, 22);
  roofed(p, [-0.3, 0], [-50, 0], C, 21.3, 28.2, SLATE, ROOF, { wall: b, wallCode: B }); core(D, -49.4, -7.6, H - 0.6, 13); core(D, -49.4, -1, C - 0.6, 21);
  stage(D, -50, 0, -0.6, 21.3, C, C, 14, b, B); stage(D, -50, 0, 21.3, 28.2, C + 0.25, 0.05, 14, SLATE, ROOF); p.block(Array.from({ length: 10 }, (_, i): [number, number] => [-50 + Math.cos((i / 10) * Math.PI * 2) * C, Math.sin((i / 10) * Math.PI * 2) * C]), 0, 24);
  p.box(-54.5, 4.6, 0, 9, 10.4, 19.6, b, B, 'b'); D.box(-54.5, 9.7, 0, 9.3, 0.4, 19.9, st, CUT, 'b');
  for (let e = -2.5; e <= 2.5; e++) { const a = Math.PI + (e * Math.PI) / 7, q = C * Math.cos(Math.PI / 14); p.frame(-50 + Math.cos(a) * q, 0, -Math.sin(a) * q, a); light(D, 0, 11.4, 0, 1.8, 7.2, { trim: st, tone: e + 2.5 }); }
  p.frame(-59, 0, 0, Math.PI); for (const z of [-7.4, -3.7, 0, 3.7, 7.4]) light(D, 0, 2.6, z, 1.4, 4.4, { trim: st, plain: 0x2b343b }); p.frame(); sides(p, 9.8, [-56.4], (E) => light(E, 0, 2.6, 0, 1.4, 4.4, { trim: st, plain: 0x2b343b }));
  const xs = span(-8.5, -49, 7);
  sides(p, H, xs, (E, i) => { light(E, 0, 4.2, 0, 2.3, 7.2, { trim: st, tone: i }); }); sides(p, H, xs.slice(1).map((x) => x + 2.9), () => pier(p, 0, 0, 1, 1.1, 12.4, b, B, 0xb79f80));
  sides(p, C, xs, (E, i) => light(E, 0, 18, 0, 1.6, 2.6, { trim: st, tone: i + 2 }));
  // The front between the towers: three doors, columns, one great window, a gable with a clock-round window.
  p.box(0.35, 3.9, 0, 0.7, 8.8, 10.3, st, CUT, 'kb'); D.box(0.5, 8.4, 0, 1.3, 0.5, 10.6, 0xeee3cb);
  for (const z of [-3.4, 0, 3.4]) portal(p, 0.7, z, z ? 1.6 : 2, z ? 4.4 : 5.2, st, { d: 0.3 }); for (const z of [-5, -1.75, 1.75, 5]) p.column(1.15, z, -0.2, 8.2, 0.28, 0xeee3cb, CUT);
  D.box(-0.2, 15, 0, 1, 13, 10.2, b, B, 'kb'); light(D, 0.3, 10.2, 0, 3.8, 8.6, { trim: st }); D.box(0.15, 21.4, 0, 1.4, 0.6, 10.6, st, CUT); pitched(D, [0.5, 0], [-0.3, 0], 5.3, 21.7, 26.8, st, CUT, { wall: b, wallCode: B }); rose(D, 0.5, 23.3, 0, 0.9, st); for (const s of [1, -1]) bar(D, [0.45, 21.6, s * 5.4], [0.45, 27, 0], 0.4, st, CUT);
  for (const s of [1, -1]) {
    const z = s * 8.85;
    p.box(-3.8, 3.9, z, 7.6, 8.8, 7.4, b, B, 'tb'); D.box(-3.8, 0.3, z, 8, 1.4, 7.8, st, CUT, 'b'); p.block(rect(-7.6, 0, z - 3.7, z + 3.7), 8, 32.3);
    around(p, -3.8, z, 3.8, (E, i) => { const d = i % 2 ? -0.1 : 0; if (i === (s > 0 ? 1 : 3) || i === 0) { light(E, d, 3.6, 0, 1.7, 5, { trim: st }); light(E, d, 12, 0, 1.9, 5.6, { trim: st, tone: 2 }); } for (const u of [-1.2, 1.2]) light(E, d, 22.6, u, 1.4, 6.2, { trim: st, plain: 0x20262b }); for (const y of [10.4, 20.6]) E.box(0.12, y, 0, 0.42, 0.5, 7.8, st, CUT, 'k'); for (const e of [1, -1]) E.box(0.06 + d, 15.6, e * 3.3, 0.24, 30, 0.7, st, CUT, 'kb'); });
  }
  p.block(rect(-6.8, -0.8, 5.85, 11.85), 32, 41); p.post(-3.8, 8.85, 1.1, 41, 47);
}

export function trinity(k: Kit) {
  const p = site(k, 'trinity'), D = p.draw, st = 0xcfc3aa, trim = 0xe2d8c2, roof = 0x606b66;
  // Aisles, nave, crossing and choir.
  p.box(-28, 7, 0.9, 40.8, 15.4, 27.2, st, ST, 'tb'); p.box(-26, 9.5, 0.2, 46, 20.4, 15.8, st, ST, 'tb'); D.box(-26, 20.2, 0.2, 46.2, 0.5, 16.4, trim, CUT, 't');
  roofed(p, [-3, 0.2], [-49, 0.2], 8.1, 20.4, 25, roof, ROOF, { wall: st, wallCode: ST }); core(D, -47.8, -8.2, 12.8, 14.2, 0.9); core(D, -48.4, -3.6, 7.3, 20, 0.2); core(D, -40, -29.2, 17, 17, 0.9);
  for (const s of [1, -1]) { const z = 0.9 + s * 13.6, c = 0.2 + s * 7.9, e = [[-7.6, 14.7, z], [-48.4, 14.7, z], [-48.4, 18, c], [-7.6, 18, c]]; if (s > 0) D.quad(e[1], e[0], e[3], e[2], roof, ROOF, true); else D.quad(e[0], e[1], e[2], e[3], roof, ROOF, true); for (const x of [-48.4, -7.6]) D.quad([x, 14.7, z], [x, 14.7, c], [x, 18, c], [x, 18, c], st, ST, true); D.box(-28, 14.6, z + s * 0.12, 41, 0.5, 0.5, trim, CUT); }
  p.box(-34.6, 8.4, 0.9, 12, 18.2, 35.4, st, ST, 'tb'); roofed(p, [-34.6, 18.6], [-34.6, -16.8], 6.1, 17.5, 21.6, roof, ROOF, { wall: st, wallCode: ST });
  for (const [z, s] of [[18.6, 1], [-16.8, -1]]) { D.box(-34.6, 17.4, z + s * 0.1, 12.6, 0.6, 0.7, trim, CUT); for (const e of [1, -1]) bar(D, [-34.6 + e * 6.3, 17.6, z + s * 0.1], [-34.6, 21.9, z + s * 0.1], 0.5, trim, CUT); p.frame(-34.6, 0, z, -s * Q); light(D, 0, 4.4, 0, 3.4, 10, { trim }); for (const u of [-3.9, 3.9]) light(D, 0, 4.4, u, 1.5, 8, { trim, tone: 3 }); p.frame(); }
  p.box(-53, 5.5, 1.8, 9.4, 12.4, 26.4, st, ST, 'b'); D.box(-53, 11.6, 1.8, 9.7, 0.4, 26.7, trim, CUT, 'b');
  for (const s of [1, -1]) { p.frame(0, 0, 0.9 + s * 13.6, -s * Q); for (const x of [-11.5, -17.5, -23.5, -45]) light(D, 0, 4, s > 0 ? -x : x, 2, 7.6, { trim, tone: -Math.round(x) }); p.frame(0, 0, 0.2 + s * 7.9, -s * Q); for (const x of [-9, -14.5, -20, -25.5, -44.5]) sash(D, 0, 18.3, s > 0 ? -x : x, 1.6, 1.3, trim); p.frame(); }
  p.frame(-57.7, 0, 1.8, Math.PI); for (const z of [-10.4, -6.2, -2.1, 2.1, 6.2, 10.4]) light(D, 0, 2.8, z, 1.7, 6.2, { trim, plain: 0x2b343b }); p.frame(); for (const s of [1, -1]) { p.frame(-53, 0, 1.8 + s * 13.2, -s * Q); for (const z of [-2.4, 2.4]) light(D, 0, 2.8, z, 1.7, 6.2, { trim, plain: 0x2b343b }); p.frame(); } p.frame(-49, 0, 0.2, Math.PI); rose(D, 0, 17, 0, 1.7, trim); p.frame();
  for (const [a, c, d, e] of [[-48.4, -7.6, -12.7, 14.5], [-40.6, -28.6, -16.8, 18.6], [-57.7, -48.3, -11.4, 15]]) foot(p, a, c, d, e, 0.1); for (const z of [13.9, -13.8]) foot(p, -7.7, -0.1, z - 3.9, z + 3.9, 0.22);
  // Portico of six columns, a pediment, and the tall gable behind it.
  p.box(-2.4, 9.4, 0, 1.2, 20.4, 19.4, st, ST, 'kb'); D.box(-2.2, 19.8, 0, 1.9, 0.8, 19.8, trim, CUT); D.box(-2.4, 22.6, 0, 1, 5.2, 14, st, ST, 'b'); pitched(D, [-1.8, 0], [-3, 0], 7.4, 25.2, 29.4, trim, CUT, { wall: st, wallCode: ST }); for (const s of [1, -1]) { bar(D, [-1.8, 25.1, s * 7.7], [-1.8, 29.6, 0], 0.5, trim, CUT); D.tube([[-2.4, 20.4, s * 9.4], [-2.4, 21.6, s * 8.9], [-2.4, 23.4, s * 7.8], [-2.4, 24.8, s * 7]], [0.5, 0.45, 0.36, 0.3], 8, trim, CUT); }
  rose(D, -1.8, 22.6, 0, 1.6, trim); cross(D, -2.4, 0, 29.4, 2, 0xc9a24a, G, Q);
  D.box(-0.4, 0.05, 0, 2.8, 0.7, 16.6, trim, CUT, 'kb'); p.floors.quad(p.world(-1.8, 0.4, -8.3), p.world(1, 0.4, -8.3), p.world(1, 0.4, 8.3), p.world(-1.8, 0.4, 8.3), 0.5); D.box(1.2, -0.05, 0, 0.4, 0.55, 17, trim, CUT, 'b'); p.floors.quad(p.world(1, 0.2, -8.5), p.world(1.4, 0.2, -8.5), p.world(1.4, 0.2, 8.5), p.world(1, 0.2, 8.5), 0.4);
  for (const z of [-7, -4.2, -1.6, 1.6, 4.2, 7]) { p.column(0.2, z, 0.4, 11, 0.44, trim, CUT, 14); D.box(0.2, 0.55, z, 1.1, 0.36, 1.1, trim); D.box(0.2, 11, z, 1.1, 0.5, 1.1, trim); }
  p.box(-0.6, 11.8, 0, 2.8, 1.2, 16.4, trim, CUT); pitched(D, [0.85, 0], [-2, 0], 8.4, 12.4, 15.6, trim, CUT, { wall: st, wallCode: CUT });
  p.board(12, 0.7, (c, W, H) => { box(c, 0, 0, W, H, '#e2d8c2'); write(c, 'HOLY TRINITY', W / 2, H / 2, W * 0.8, H * 0.84, '#6a5d46', { font: SERIF, weight: 700 }); }, 0.815, 11.8, 0, { px: 64 });
  p.frame(0, 0.4, 0); for (const z of [-5.6, 0, 5.6]) portal(p, -1.8, z, z ? 1.8 : 2.4, z ? 4.8 : 6, trim, { d: 0.35 }); for (const z of [-2.9, 2.9]) light(D, -1.8, 3, z, 1, 4, { trim }); p.frame();
  for (const z of [-5.6, 0, 5.6]) light(D, -1.8, 16, z, 1.5, 3, { trim });
  for (const s of [1, -1]) {
    const z = s > 0 ? 13.9 : -13.8;
    p.box(-3.9, 3.9, z, 7.6, 8.8, 7.8, st, ST, 'tb'); D.box(-3.9, 0.3, z, 8, 1.4, 8.2, trim, CUT, 'b'); p.block(rect(-7.7, -0.1, z - 3.9, z + 3.9), 8, 32); p.block(rect(-6.3, -1.5, z - 2.4, z + 2.4), 32, 37); p.post(-3.9, z, 0.7, 37, 42);
    around(p, -3.9, z, 3.8, (E, i) => { const d = i % 2 ? 0.1 : 0; if (i !== 2) { light(E, d, 3.4, 0, 1.8, 5, { trim }); light(E, d, 13, 0, 1.8, 5, { trim, tone: 1 }); } for (const u of [-1.5, 1.5]) light(E, d, 20.4, u, 1.3, 5, { trim, plain: 0x20262b }); for (const y of [11, 19]) E.box(0.12 + d, y, 0, 0.4, 0.5, 8, trim, CUT, 'k'); for (const e of [1, -1]) E.box(0.08 + d, 13.4, e * 3.42, 0.26, 27, 0.82, trim, CUT, 'kb'); });
  }
}

export function orthodox(k: Kit) {
  const p = site(k, 'orthodox'), D = p.draw, w = 0xece6d6, trim = 0x8a4a38, roof = 0x6a5148, blue = 0x3f6f8a, gold = 0xc79a3c, t = Math.PI / 8;
  const oct = (x: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, i) => [x + Math.cos(t + (i / 8) * Math.PI * 2) * r, Math.sin(t + (i / 8) * Math.PI * 2) * r]);
  // Bell tower, short nave, the square under the octagon, and the apse.
  stage(D, -3.4, 0, -0.5, 8.1, 3.35, 3.35, 8, w, CUT, { turn: t }); p.block(oct(-3.4, 3.35), -0.5, 20); p.block(oct(-3.4, 1.8), 20, 24); p.post(-3.4, 0, 0.7, 24, 30);
  p.box(-8.4, 4.2, -0.3, 7.6, 9.4, 14, w, CUT, 'tb'); roofed(p, [-3, -0.3], [-12, -0.3], 7.3, 8.8, 11.6, roof, ROOF, { wall: w, wallCode: CUT, over: 0.4 });
  p.box(-19, 4.9, 0, 15.4, 10.8, 15.4, w, CUT, 'tb'); D.box(-19, 10.2, 0, 16.2, 0.5, 16.2, trim); square(D, -19, 0, 10.45, 12.4, 8.1, 5.4, roof, ROOF); p.block(oct(-19, 7.3), 10, 15); p.block(oct(-19, 3), 15, 19); p.post(-19, 0, 1.2, 19, 25.5);
  stage(D, -27, 0, -0.5, 8.2, 4.7, 4.7, 8, w, CUT, { turn: t }); stage(D, -27, 0, 8.1, 8.5, 5.1, 5.1, 8, trim, 0, { turn: t }); stage(D, -27, 0, 8.5, 10.6, 5.1, 0.4, 8, roof, ROOF, { turn: t }); p.block(oct(-27, 4.7), -0.5, 10);
  D.box(-8.4, 8.55, -0.3, 7.7, 0.36, 14.5, trim, 0, 't'); D.box(-8.4, 0.35, -0.3, 7.7, 1.5, 14.2, 0xb9ae99, ST, 'tb'); D.box(-19, 0.35, 0, 15.6, 1.5, 15.6, 0xb9ae99, ST, 'tb'); stage(D, -3.4, 0, -0.5, 1.1, 3.5, 3.5, 8, 0xb9ae99, ST, { turn: t }); stage(D, -27, 0, -0.5, 1.1, 4.85, 4.85, 8, 0xb9ae99, ST, { turn: t });
  const pane = (E: Shape, y: number, z: number, W: number, h: number, tone: number, x = 0) => { light(E, x, y, z, W, h, { trim, tone }); E.box(x + 0.14, y + h + 0.42, z, 0.36, 0.14, W + 1, blue); E.quad([x + 0.3, y + h + 0.49, z + W / 2 + 0.5], [x + 0.3, y + h + 0.49, z - W / 2 - 0.5], [x + 0.06, y + h + 1.05, z], [x + 0.06, y + h + 1.05, z], blue); };
  for (const s of [1, -1]) { p.frame(-19, 0, s * 7.7, -s * Q); for (const z of [-4.6, 0, 4.6]) pane(D, 3.2, z, z ? 1.3 : 1.7, z ? 4.2 : 5.2, z ? 2 : 0); for (const z of [-2.3, 2.3]) D.box(0.06, 5, z, 0.14, 9.8, 0.34, trim, 0, 'ktb'); p.frame(-8.6, 0, -0.3 + s * 7, -s * Q); for (const z of [-1.8, 1.8]) pane(D, 3, z, 1.2, 3.6, 1); p.frame(); }
  foot(p, -12.2, -4.6, -7.3, 6.7, 0.1); foot(p, -26.7, -11.3, -7.7, 7.7, 0.14);
  // Openings of the belfry and round windows in the drum.
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 4, r = 3.35 * Math.cos(t), q = 7.3 * Math.cos(t); p.frame(-3.4 + Math.cos(a) * r, 0, -Math.sin(a) * r, a); light(D, 0, 13.6, 0, 1.4, 4, { trim, plain: 0x20262b }); D.box(0.08, 12.7, 0, 0.3, 0.3, 2.9, trim, 0, 'k'); if (i % 2 === 0 && i !== 2) light(D, 0, 8.6, 0, 1, 2.6, { trim, tone: i }); p.frame(-19 + Math.cos(a) * q, 0, -Math.sin(a) * q, a); light(D, 0, 10.9, 0, 1.3, 2, { trim, tone: i }); }
  p.frame(-27, 0, 0, Math.PI); for (const e of [-1, 0, 1]) { p.frame(-27 + Math.cos(Math.PI + e * Math.PI / 4) * 4.34, 0, -Math.sin(Math.PI + e * Math.PI / 4) * 4.34, Math.PI + e * Math.PI / 4); pane(D, 3, 0, 1.2, 3.4, 2); }
  p.frame();
  // The canopy over the door, cut and painted like lace.
  const f = -3.4 + 3.35 * Math.cos(t);
  D.box(f + 0.1, 1.5, 0, 0.16, 3.4, 2.1, 0x3a2016, M.BOARDS); for (const s of [1, -1]) { D.box(f + 0.18, 1.35, s * 0.5, 0.08, 2.6, 0.92, 0x7a3a26, M.BOARDS); D.box(f + 0.23, 1.2, s * 0.1, 0.05, 0.3, 0.05, gold, G); p.column(f + 1.7, s * 1.45, 0, 3.2, 0.11, blue, G, 10); D.ball(f + 1.7, 1.6, s * 1.45, 0.2, 0.24, 0.2, 8, gold, G); D.beam([f + 0.1, 3.25, s * 1.45], [f + 1.8, 3.25, s * 1.45], 0.16, trim); }
  pitched(D, [f + 2, 0], [f - 0.06, 0], 1.75, 3.3, 5, roof, ROOF, { wall: blue, over: 0.25 }); D.disc(f + 2.04, 3.85, 0, 0.34, 14, gold, G); D.beam([f + 2.05, 3.32, 1.6], [f + 2.05, 3.32, -1.6], 0.14, gold, G);
  for (let i = 0; i < 9; i++) D.box(f + 2.02, 3.16, -1.6 + i * 0.4, 0.05, 0.24, 0.16, i % 2 ? gold : trim);
  p.board(1.7, 0.42, label('HOLY TRINITY', '#f2dfae', '#3f6f8a', { font: SERIF, weight: 700 }), f + 2.06, 4.42, 0, { px: 120, cut: false });
}

/** Someone with wings, for the edge of a roof. */
function winged(D: Shape, x: number, y: number, z: number, h: number, a: number, c: number) {
  const s = Math.sin(a), e = Math.cos(a), P = (f: number, u: number, r: number) => [x + e * f + s * r, y + u * h, z - s * f + e * r];
  D.cyl(x, z, y, y + h * 0.62, h * 0.17, h * 0.09, 8, c, CUT, false); D.ball(x, y + h * 0.68, z, h * 0.1, h * 0.14, h * 0.1, 8, c, CUT); D.ball(x, y + h * 0.9, z, h * 0.065, h * 0.08, h * 0.065, 7, c, CUT);
  for (const r of [1, -1]) { D.quad(P(-h * 0.05, 0.72, r * h * 0.04), P(-h * 0.12, 1.08, r * h * 0.3), P(-h * 0.12, 0.6, r * h * 0.34), P(-h * 0.06, 0.34, r * h * 0.1), c, CUT, true); D.beam(P(0, 0.74, r * h * 0.09), P(h * 0.16, 0.6, r * h * 0.05), h * 0.05, c, CUT); }
}
export function angels(k: Kit) {
  const p = site(k, 'angels'), D = p.draw, b = 0xa4634e, st = 0xe2d6bd, lead = 0x86978f, H = 8.2, A = 16.2;
  // Aisles with small domes, nave, transept, choir.
  p.box(-39, 5.9, 0, 59.4, 13.2, A * 2, b, B, 'tb'); D.box(-39.1, 12.4, 0, 60.2, 0.6, A * 2 + 0.7, st, CUT, 't');
  for (const s of [1, -1]) {
    const e = [[-9.6, 12.7, s * (A + 0.3)], [-68.7, 12.7, s * (A + 0.3)], [-68.7, 15, s * H], [-9.6, 15, s * H]];
    if (s > 0) D.quad(e[1], e[0], e[3], e[2], lead, G, true); else D.quad(e[0], e[1], e[2], e[3], lead, G, true); D.quad([-68.7, 12.7, s * A], [-68.7, 12.7, s * H], [-68.7, 15, s * H], [-68.7, 15, s * H], b, B, true);
    for (const x of [-19.4, -31]) { stage(D, x, s * 12.4, 12.6, 15.4, 3, 3, 8, st, CUT, { turn: Math.PI / 8 }); stage(D, x, s * 12.4, 15.2, 15.6, 3.4, 3.4, 8, st, CUT, { turn: Math.PI / 8, cap: true }); D.ball(x, 15.5, s * 12.4, 2.9, 2.7, 2.9, 14, lead, G, 0, 1); D.ball(x, 18.4, s * 12.4, 0.3, 0.45, 0.3, 8, st, CUT); p.post(x, s * 12.4, 3, 12, 18.4); }
  }
  p.box(-36.5, 12, 0, 65, 24.8, H * 2, b, B, 'tb'); D.box(-36.5, 24.2, 0, 65.6, 0.8, H * 2 + 0.8, st, CUT, 't'); roofed(p, [-4, 0], [-69, 0], H + 0.1, 24.5, 26.6, lead, G, { wall: b, wallCode: B });
  core(D, -68, -10, A - 0.6, 12.2); core(D, -68.4, -4.6, H - 0.6, 24); core(D, -55.2, -39.2, 19.6, 24);
  p.box(-47.2, 12, 0, 17.2, 24.8, 40.4, b, B, 'tb'); D.box(-47.2, 24.2, 0, 17.8, 0.8, 41, st, CUT, 't'); roofed(p, [-47.2, 20.2], [-47.2, -20.2], 8.7, 24.5, 27.6, lead, G, { wall: st, wallCode: CUT });
  p.block(Array.from({ length: 12 }, (_, i): [number, number] => [-48 + Math.cos((i / 12) * Math.PI * 2) * 8.6, Math.sin((i / 12) * Math.PI * 2) * 8.6]), 24, 41); p.block(rect(-53, -43, -5, 5), 41, 46); p.post(-48, 0, 1.7, 46, 54);
  for (const s of [1, -1]) {
    p.frame(-47.2, 0, s * 20.2, -s * Q); for (const z of [-7.6, -4.4, 4.4, 7.6]) { D.box(0.16, 12.6, z, 0.4, 22.6, 1, st, CUT, 'kb'); D.box(0.2, 23.4, z, 0.56, 0.7, 1.3, st, CUT, 'k'); } light(D, 0, 6, 0, 4.4, 13, { trim: st }); for (const z of [-6, 6]) light(D, 0, 7, z, 1.3, 7, { trim: st, tone: 2 }); D.box(0.14, 0.6, 0, 0.36, 1.8, 17.28, st, CUT, 'kb');
    for (const e of [1, -1]) bar(D, [0.1, 24.6, e * 9], [0.1, 28, 0], 0.6, st, CUT); p.frame();
  }
  sides(p, A, span(-10, -38, 6), (E, i) => { light(E, 0, 3.2, 0, 2, 6.6, { trim: st, tone: i }); E.box(0.14, 6.2, 2.33, 0.36, 12.4, 0.7, st, CUT, 'kb'); }); sides(p, H, span(-10, -38, 6), (E, i) => light(E, 0, 16, 0, 2, 6, { trim: st, tone: i + 1 })); sides(p, A, [-60, -65], (E, i) => light(E, 0, 3.2, 0, 2, 6.6, { trim: st, tone: i })); D.box(-39, 0.5, 0, 60.5, 1.6, A * 2 + 0.4, st, CUT, 'tb');
  p.frame(-69, 0, 0, Math.PI); rose(D, 0, 18.4, 0, 2.6, st); for (const z of [-5.4, 0, 5.4]) light(D, 0, 4, z, 2.2, 8.4, { trim: st, tone: 4 }); for (const z of [-12.4, 12.4]) light(D, 0, 3.2, z, 2, 6.6, { trim: st, plain: 0x2b343b }); p.frame();
  // Porch between the towers: six columns, a balustrade, three doors.
  p.box(-3.8, 6.02, 0, 1.6, 13, 16.4, b, B, 'kb'); D.box(-1.8, 0, 0, 3.8, 0.7, 16.1, st, CUT, 'b'); p.floors.quad(p.world(-3.4, 0.35, -8), p.world(0.1, 0.35, -8), p.world(0.1, 0.35, 8), p.world(-3.4, 0.35, 8), 0.5); D.box(0.35, -0.1, 0, 0.5, 0.56, 16.4, st, CUT, 'b'); p.floors.quad(p.world(0.1, 0.18, -8.2), p.world(0.6, 0.18, -8.2), p.world(0.6, 0.18, 8.2), p.world(0.1, 0.18, 8.2), 0.4);
  for (const z of [-7.2, -4.4, -1.7, 1.7, 4.4, 7.2]) { p.column(-0.5, z, 0.35, 10.6, 0.42, st, CUT, 14); D.box(-0.5, 10.7, z, 1.05, 0.5, 1.05, st); D.box(-0.5, 0.5, z, 1.05, 0.34, 1.05, st); }
  p.box(-1.6, 11.6, 0, 3.4, 1.3, 16.4, st, CUT); for (let i = 0; i < 19; i++) D.cyl(-0.3, -7.2 + i * 0.8, 12.2, 13.1, 0.12, 0.09, 6, st); D.box(-0.3, 13.2, 0, 0.4, 0.22, 16, st);
  p.board(13, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#e2d6bd'); write(c, 'ST. MARY OF THE ANGELS', W / 2, h / 2, W * 0.9, h * 0.8, '#6a4a3c', { font: SERIF, weight: 700 }); }, 0.115, 11.6, 0, { px: 64 });
  p.frame(0, 0.35, 0); for (const z of [-5.6, 0, 5.6]) portal(p, -3, z, z ? 1.9 : 2.5, z ? 4.9 : 6, st, { d: 0.3 }); p.frame(); light(D, -3, 14.6, 0, 3.8, 8, { trim: st }); for (const z of [-5.4, 5.4]) light(D, -3, 14.6, z, 1.7, 6.4, { trim: st, tone: 3 });
  for (const s of [1, -1]) {
    const z = s * 12.7; p.box(-4.9, 3.9, z, 9.4, 8.8, 9.4, b, B, 'tb'); D.box(-4.9, 0.6, z, 9.9, 1.8, 9.9, st, CUT, 'b'); p.block(rect(-9.6, -0.2, z - 4.7, z + 4.7), 8, 36);
    around(p, -4.9, z, 4.7, (E, i) => { if (i === 0 || i === (s > 0 ? 3 : 1)) { light(E, 0, 3.4, 0, 1.9, 5.6, { trim: st }); light(E, 0, 14.4, 0, 1.9, 7, { trim: st, tone: 2 }); } else light(E, 0, 17, 0, 1.8, 5, { trim: st, tone: 2 }); E.box(0.12, 12.2, 0, 0.4, 0.6, 9.8, st, CUT, 'k'); for (const e of [1, -1]) E.box(0.1, 13.4, e * 4.1, 0.3, 25, 1, st, CUT, 'kb'); });
  }
  foot(p, -68.7, -9.3, -A, A); foot(p, -55.8, -38.6, -20.2, 20.2, 0.36); for (const s of [1, -1]) foot(p, -9.6, -0.2, s * 12.7 - 4.7, s * 12.7 + 4.7, 0.25);
  // The angels along the roof.
  for (const s of [1, -1]) { for (const x of [-12, -17.8, -23.6, -29.4, -35.2]) winged(D, x, 24.6, s * 8.3, 2.7, -s * Q, st); for (const x of [-39.4, -55]) winged(D, x, 24.6, s * 20.1, 2.7, -s * Q, st); winged(D, -47.2, 28, s * 20.1, 2.7, -s * Q, st); } for (const z of [-7.2, 0, 7.2]) winged(D, -0.4, 13.3, z, 2.2, 0, st);
}

/** Moody Church: a brick hall that seats thousands, square at LaSalle Street and round at Clark, under a tile roof. */
export function moody(k: Kit) {
  const p = k.at(1457, 919.2, 0.022, 6.5), D = p.draw, b = 0x9b5e4b, st = 0xe0d2b4, tile = 0x8d5340, R = 19.6, W = 21.3;
  // The hall and its round end, with a low passage wrapped round it.
  p.box(-15, 9.2, 0, 30, 19.8, R * 2, b, B, 'tb'); stage(D, 0, 0, -0.7, 19.1, R, R, 24, b, B); roofed(p, [-30, 0], [0, 0], R + 0.6, 19, 25.3, tile, M.TILE, { wall: b, wallCode: B }); stage(D, 0, 0, 19, 25.3, R + 0.6, 0.05, 24, tile, M.TILE);
  p.block(Array.from({ length: 24 }, (_, i): [number, number] => [Math.cos((i / 24) * Math.PI * 2) * W, Math.sin((i / 24) * Math.PI * 2) * W]), -0.6, 6.4); p.block(Array.from({ length: 24 }, (_, i): [number, number] => [Math.cos((i / 24) * Math.PI * 2) * R, Math.sin((i / 24) * Math.PI * 2) * R]), 6, 21);
  stage(D, 0, 0, -0.7, 6.2, W, W, 24, b, B); stage(D, 0, 0, 6.2, 7.4, W + 0.3, R, 24, tile, M.TILE); stage(D, 0, 0, 5.9, 6.3, W + 0.35, W + 0.35, 24, st, CUT); stage(D, 0, 0, -0.5, 0.9, W + 0.12, W + 0.12, 24, st, CUT); stage(D, 0, 0, 18.5, 19.1, R + 0.7, R + 0.7, 24, st, CUT); D.box(-15, 18.8, 0, 30.4, 0.6, R * 2 + 1.4, st, CUT, 't');
  for (let i = -5; i <= 5; i++) { const a = (i / 12) * Math.PI, q = Math.cos(Math.PI / 24); p.frame(Math.cos(a) * R * q, 0, -Math.sin(a) * R * q, a); light(D, 0, 8.4, 0, 3, 8.6, { trim: st, tone: i + 6 }); for (const z of [-2.3, 2.3]) D.box(0.1, 13, z, 0.3, 11, 0.45, st, CUT, 'kbt'); p.frame(Math.cos(a) * W * q, 0, -Math.sin(a) * W * q, a); if (Math.abs(i) === 1 || i === 0) portal(p, 0, 0, 2.2, 4.3, st, { d: 0.35 }); else light(D, 0, 1.7, 0, 1.9, 3.3, { trim: st, tone: i + 6 }); }
  p.frame(-15, 0, R, -Q); for (const z of [-11, -5.5, 0, 5.5, 11]) { light(D, 0, 8.4, z, 3, 8.6, { trim: st, tone: 3 }); light(D, 0, 2, z, 1.9, 3.3, { trim: st }); D.box(0.1, 9, z + 2.75, 0.3, 18, 0.5, st, CUT, 'kb'); } p.frame();
  core(D, -43.4, 0, R - 0.6, 13.8); core(D, -29.6, 0, R - 0.6, 18.8);
  // The LaSalle Street front, and the school wing to the north.
  p.box(-37, 6.9, 0, 14, 15.2, 43, b, B, 'tb'); flat(D, rect(-43.7, -30, -21.2, 21.2).reverse(), 14.67, 0x77766f); D.box(-37, 14.3, 0, 14.6, 0.7, 43.6, st, CUT, 'b'); D.box(-37, 0.3, 0, 14.3, 1.4, 43.3, st, CUT, 'tb');
  p.frame(-44, 0, 0, Math.PI); D.box(0.35, 5.2, 0, 0.7, 11.4, 15, st, CUT, 'kb'); D.box(0.4, 11, 0, 1.2, 0.5, 15.6, 0xeee3cb); for (const z of [-4.8, 0, 4.8]) portal(p, 0.7, z, 2.6, 5.6, st, { d: 0.3 }); for (const z of [-18, -13.5, 13.5, 18]) { light(D, 0, 2, z, 1.8, 3.4, { trim: st }); light(D, 0, 7.4, z, 1.8, 5, { trim: st, tone: 2 }); }
  p.frame(); p.board(13.4, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#e0d2b4'); write(c, 'THE MOODY CHURCH', w / 2, h / 2, w * 0.92, h * 0.8, '#5c3a2c', { font: SERIF, weight: 700 }); }, -44.715, 8.8, 0, { a: Math.PI, px: 80 });
  foot(p, -44, -30, -21.5, 21.5, 0.15); p.bump(-44.7, -44, -7.5, 7.5, -0.4, 10.9); foot(p, -30, 0, -R, R, 0.25);
  const wing = ([[1412.9, 845.5], [1413.9, 898.5], [1461.6, 899.5], [1461.4, 886.4], [1464.2, 884.7], [1441.3, 836.2], [1425.5, 843.1], [1425.6, 845.5]] as XZ[]).map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  walls(D, wing, -0.7, 14.6, b, B); flat(D, wing, 14.6, 0x77766f); p.block(wing, -0.6, 14.6);
  wing.forEach((q, i) => { const r = wing[(i + 1) % wing.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 9 || i === 1) return; p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1]))); const n = Math.round(l / 3.4), out = i === 0 ? 31 : l; D.box(0.1, 14.4, 0, 0.5, 0.6, l + 0.3, st, CUT); D.box(0.07, 0.3, 0, 0.14, 1.4, l, st, CUT, 'kb'); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (i === 0 && l / 2 - z > out) continue; for (const y of [2, 5.6]) sash(D, 0, y, z, 1.5, 2.2, st, (j * 3 + y) % 4 < 1); light(D, 0, 9.2, z, 1.5, 3.4, { trim: st, tone: j }); } });
  p.frame(-20.8, 0, -53, 0.42); D.box(0, 17.4, 0, 14, 6.6, 20, b, B, 'b'); D.box(0, 20.6, 0, 14.6, 0.6, 20.6, st, CUT); for (const z of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) light(D, 7, 15.6, z, 1.4, 3.6, { trim: st, tone: 1 }); p.frame();
}
