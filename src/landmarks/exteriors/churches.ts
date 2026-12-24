import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { person } from './figures';
import { box, SERIF, write, type Kit, type Place } from './kit';
import { clocks, dial } from './clock';
import { bar, cross, flat, pitched, roofed, square, stage, walls, type XZ } from './roofs';
import { light, rose, sash } from './windows';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, SLATE = 0x59636b, COPPER = 0x6f9482, WOOD = 0x5a3420;
const Q = Math.PI / 2;

/** Origin (front door), ground height and turn of each church. +x points out of the front. */
const AT = {
  michael: [762.7, 5.85, 806, Q + 0.0198], alphonsus: [-1155.45, 6.5, -1762.95, 0.0245],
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
export function sides(p: Place, half: number, xs: number[], f: (D: Shape, i: number, s: 1 | -1) => void) {
  for (const s of [1, -1] as const) xs.forEach((x, i) => { p.frame(x, 0, s * half, -s * Q); f(p.draw, i, s); });
  p.frame();
}
/** Closed block inside a building. Nobody sees it; it keeps the sun from shining through open ends of roofs. */
export const core = (D: Shape, x0: number, x1: number, half: number, h: number, z = 0) => D.box((x0 + x1) / 2, h / 2, z, x1 - x0, h, half * 2, 0x4a4640);
/** The stone foot of a building stands a hand's breadth out from its walls. */
export const foot = (p: Place, x0: number, x1: number, z0: number, z1: number, o = 0.2) => p.block(rect(x0 - o, x1 + o, z0 - o, z1 + o), -0.5, 2);
export const span = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
export const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Four sides of a square tower round (x, z): `f` draws on a wall that faces +x at the origin. */
export function around(p: Place, x: number, z: number, half: number, f: (D: Shape, i: number) => void) {
  for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(x + Math.cos(a) * half, 0, z - Math.sin(a) * half, a); f(p.draw, i); }
  p.frame();
}

// ------------------------------------------------- seen from everywhere ----
/** Spires, domes and tower tops, which show from far beyond the detailed blocks. In world coordinates; one draw call, always there.
 *  The one of the Robey is in sixcorners.ts; churches with files of their own have stand-ins there, see standins.ts. */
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
    const st = 0xb5b0a2, x = -5;
    S.box(x, 23, 0, 9.8, 30, 9.8, st, ST, 'tb'); S.box(x, 38.2, 0, 10.8, 0.8, 10.8, 0xcac4b4, CUT);
    for (const i of [1, -1]) for (const j of [1, -1]) { S.box(x + i * 4.3, 39.6, j * 4.3, 1.6, 4, 1.6, st, ST, 'b'); square(S, x + i * 4.3, j * 4.3, 41.6, 48.5, 0.95, 0.04, 0xcac4b4, CUT); }
    for (const t of [0, 1, 2, 3]) { const c = Math.cos(t * Q), s = Math.sin(t * Q); pitched(S, [x + c * 4.8, s * 4.8], [x + c * 1.5, s * 1.5], 2.9, 38.6, 45.6, st, ST); }
    stage(S, x, 0, 38.6, 65, 4.8, 0.14, 8, SLATE, ROOF, { turn: Math.PI / 8 }); cross(S, x, 0, 65, 3.4, 0xc9a24a, G, Q);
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
  const p = site(k, 'alphonsus'), D = p.draw, st = 0xb5b0a2, trim = 0xcfc9b8, H = 13.85;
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
  // The front: a tower in the middle, a stair turret and a door on each side of it.
  p.box(-5, 4.6, 0, 9.8, 9.8, 9.8, st, ST, 'tb'); p.block(rect(-9.9, -0.1, -4.9, 4.9), 9, 46); p.block(rect(-7.2, -2.8, -2.2, 2.2), 46, 56); p.post(-5, 0, 0.8, 56, 68);
  portal(p, -0.1, 0, 3, 6.4, trim, { pointed: true, gable: 3.6 });
  for (const s of [1, -1]) {
    stage(D, -2.6, s * 6.3, -0.6, 27, 1.75, 1.75, 8, st, ST, { turn: Math.PI / 8 }); stage(D, -2.6, s * 6.3, 27, 27.5, 2.05, 2.05, 8, trim, CUT, { turn: Math.PI / 8, cap: true }); stage(D, -2.6, s * 6.3, 27.5, 33.5, 1.8, 0.04, 8, SLATE, ROOF, { turn: Math.PI / 8 }); p.post(-2.6, s * 6.3, 1.75, -0.5, 30);
    portal(p, -5.6, s * 10.4, 2.2, 5, trim, { pointed: true, gable: 2.4 }); light(D, -5.6, 9, s * 10.4, 1.8, 6, { pointed: true, trim, tone: 1 });
  }
  around(p, -5, 0, 4.9, (E, i) => { if (i !== 2) { light(E, 0, i ? 17 : 11.6, 0, i ? 2.2 : 3.6, i ? 7 : 11, { pointed: true, trim }); for (const z of [-1.9, 1.9]) light(E, 0, 27.6, z, 1.7, 9, { pointed: true, trim, plain: 0x20262b }); } else light(E, 0, 29.4, 0, 2, 7, { pointed: true, trim, plain: 0x20262b }); for (const s of [1, -1]) E.box(0.2, 19, s * 4.3, 0.6, 38, 1.4, st, ST, 'kb'); E.box(0.12, 25.6, 0, 0.36, 0.5, 9.9, trim, CUT, 'k'); });
  rose(D, -0.1, 24.2, 0, 1.0, trim);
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
