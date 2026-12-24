import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { arcade, fill, opening, Q, ring } from './arches';
import { floods } from './floods';
import type { Kit, Place } from './kit';
import { bar, flat, pitched, skirt, stage, walls, type XZ } from './roofs';

const G = M.GLOSS, B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, ROOF = M.SHINGLE;
const brick = 0xb85a42, clay = 0xb04c30, st = 0xd9c9a4, lime = 0xd8d0bc, slate = 0x6a7478, verd = 0x6fae97, frame = 0x2c2622, deep = 0x7c392b;
/** Eaves, 11.6 m over the lawn as measured against the chimneys, which the laser survey puts at 17 m. */
const E = 11.55;

/** All nineteen. The first eleven rise out of the outer walls and look the way the wall does; the others stand on the roof. */
export const CHIMNEYS: [number, number, number?][] = [
  [1811.67, 1012.0, 0], [1811.52, 1007.3, 0], [1806.8, 1003.02, Q], [1798.4, 1003.14, Q], [1777.92, 1004.7, Math.PI], [1778.05, 1013.35, Math.PI], [1778.18, 1022.1, Math.PI], [1783.4, 1023.1, -Q], [1796.4, 1022.86, -Q], [1806.7, 1022.63, -Q], [1810.5, 1016.4, 0],
  [1802.7, 1007.0], [1793.2, 1007.2], [1787.2, 1007.0], [1783.8, 1012.8], [1789.8, 1013.4], [1796.4, 1014.0], [1801.6, 1016.6], [1805.6, 1011.4],
];
/** A chimney 17 m high: fluted brick between two bands of stone, a head that widens with little hollows in it, a cap of lead. On a wall it comes up from the ground and stands out from it a little. */
function chimney(p: Place, x: number, z: number, a: number | undefined, i: number) {
  const D = p.draw, out = a !== undefined, y0 = out ? -0.6 : E - 0.4, top = 16.85 + (i % 3) * 0.3, w = out ? 1.45 : 1.25, d = out ? 1.15 : 1.0, X = out ? 0.3 - d / 2 : 0; p.frame(x, 0, z, a ?? 0);
  D.box(X, (y0 + top - 1.1) / 2, 0, d, top - 1.1 - y0, w, brick, B, 'tb');
  for (const y of [13.25, 15.05]) D.box(X, y, 0, d + 0.06, 0.5, w + 0.06, st, CUT, '');
  if (out) { for (const [y, h] of [[5.88, 0.74], [7.36, 0.28], [10.15, 0.72]]) D.box(X, y, 0, d + 0.1, h, w + 0.1, st, CUT, ''); D.box(X, 0.5, 0, d + 0.4, 2.3, w + 0.34, lime, ST, 'b'); D.box(X, 1.84, 0, d + 0.5, 0.42, w + 0.46, 0xcfc5ac, CUT); }
  for (const s of out ? [1] : [1, -1]) for (const [lo, hi] of out ? [[10.6, 12.95], [13.55, 14.75]] : [[E + 0.6, 12.95], [13.55, 14.75]]) for (const e of [0.19, -0.19]) D.box(X + s * (d / 2 + 0.005), (lo + hi) / 2, e, 0.03, hi - lo, 0.13, deep, 0, s > 0 ? 'k' : 'f');
  // The head: four steps outwards, then a row of dark hollows.
  for (let j = 0; j < 4; j++) D.box(X, top - 1.05 + j * 0.13, 0, d + 0.06 + j * 0.09, 0.14, w + 0.06 + j * 0.09, j % 2 ? clay : brick, B, 'b'); D.box(X, top - 0.36, 0, d + 0.36, 0.5, w + 0.36, brick, B, ''); D.box(X, top - 0.05, 0, d + 0.5, 0.12, w + 0.5, 0x8fa3a3, G); for (const s of [1, -1]) for (let j = 0; j < 4; j++) D.box(X + s * (d / 2 + 0.18), top - 0.34, (j - 1.5) * 0.36, 0.03, 0.18, 0.16, deep, 0, s > 0 ? 'k' : 'f');
  for (const e of [0.3, -0.3]) D.cyl(X, e, top, top + 0.32, 0.15, 0.13, 8, 0x9a5a40);
  p.bump(X - d / 2, X + d / 2, -w / 2, w / 2, y0, top + 0.1); p.frame();
}
/** Sash window in a wall that faces +x: deep and dark, a white blind drawn half way in some, a stone sill. */
const pane = (D: Shape, y: number, z: number, w: number, h: number, i: number, x = 0) => { opening(D, x, y, z, w, h, { sill: st, frame, on: i % 5 === 2, glass: 0x33424a }); if (i % 3 === 0) D.box(x + 0.063, y + h * 0.76, z, 0.02, h * 0.42, w - 0.2, 0xdcded6, 0, 'k'); };
/** The bands that run round the whole house, on a wall `l` long that faces +x. Cornice and gutter stop where a chimney or a gable goes through: `gaps` are the stretches they leave out. */
function courses(S: Shape, l: number, gaps: XZ[]) {
  S.box(0.12, 0.5, 0, 0.24, 2.3, l + 0.2, lime, ST, 'kb'); S.box(0.17, 1.84, 0, 0.34, 0.42, l + 0.28, 0xcfc5ac, CUT, 'k'); S.box(0.05, 5.88, 0, 0.1, 0.74, l + 0.08, st, CUT, 'k'); S.box(0.045, 7.36, 0, 0.09, 0.28, l + 0.08, st, CUT, 'k'); S.box(0.05, 10.15, 0, 0.1, 0.7, l + 0.08, st, CUT, 'k');
  let z = -l / 2; for (const [a, b] of [...gaps.sort((q, r) => q[0] - r[0]), [l / 2, l / 2]]) { if (a - z > 0.15) { const e = z === -l / 2 ? 0.28 : 0, f = a === l / 2 ? 0.28 : 0, m = (z - e + a + f) / 2, w = a - z + e + f; S.box(0.14, E - 0.42, m, 0.28, 0.22, w, 0xcfc5ac, CUT, 'k'); S.box(0.22, E - 0.2, m, 0.44, 0.24, w, 0x77807d, 0, 'k'); S.box(0.3, E + 0.12, m, 0.6, 0.42, w, verd, G, 'k'); } z = Math.max(z, b); }
}

/** Middles of the windows along each wall of the outline that has more than one, from the middle of the wall. */
const WINDOWS: Record<number, number[]> = { 0: [6.6, 4.4, 2.2, -2.1, -4.3, -6.5], 1: [3.9, 1.9, -1.8, -3.9], 6: [2.9, 0.9, -1.3, -3.4], 7: [1.2, -1.2], 9: [-1.2], 11: [0.95, -0.5], 12: [0.4], 13: [4.75, -0.35, -1.75, -5.2], 19: [1.1, -1.2] };

/** The Archbishop's House: orange brick with bands of pale stone on a stone cellar, copper gutters, a porch of arches for carriages, and exactly nineteen chimneys. Measured from a photo of the north-east corner; the other sides follow its rules. */
export function archbishop(k: Kit) {
  const p = k.at(1795, 1012, 0, 6.45), D = p.draw, at = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  const R = ([[1777.9, 1003.6], [1778.2, 1023.2], [1788.9, 1023], [1789.9, 1024.4], [1791.8, 1025.2], [1793.9, 1024.4], [1794.7, 1022.9], [1807.9, 1022.6], [1807.8, 1017.7], [1810.5, 1017.7], [1810.5, 1013.7], [1811.7, 1012.8], [1811.5, 1006.6], [1807.4, 1003], [1794.6, 1003.2], [1788.9, 1003.2], [1788.9, 1000], [1785.4, 1000.1], [1783.7, 1001.8], [1783.7, 1003.4]] as XZ[]).map(([x, z]) => at(x, z));
  // Gables: middle, the way they look, width, height, how far the ridge runs back.
  const GABLES: [number, number, number, number, number, number][] = [[1811.62, 1009.65, 0, 3.3, 3.3, 7], [1778.05, 1009.0, Math.PI, 4.6, 4.1, 8], [1778.05, 1017.7, Math.PI, 4.6, 4.1, 8], [1801.5, 1022.75, -Q, 4.6, 4.1, 8], [1787.0, 1023.05, -Q, 3.4, 3.4, 7]];
  /** Where chimneys and gables stand on the wall from q to r, along it from its middle. */
  const holes = (q: XZ, r: XZ) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]), ux = (r[0] - q[0]) / l, uz = (r[1] - q[1]) / l, t = Math.atan2(-(r[0] - q[0]), -(r[1] - q[1])), out: XZ[] = []; for (const [X, Z, a, w] of [...CHIMNEYS.map(([x, z, b]) => [x, z, b ?? 9, 1.45]), ...GABLES, [1791.8, 1003.2, Q, 2.3]]) { const [x, z] = at(X, Z), dx = x - (q[0] + r[0]) / 2, dz = z - (q[1] + r[1]) / 2, along = -(dx * ux + dz * uz); if (Math.cos(a - t) > 0.97 && Math.abs(dx * uz - dz * ux) < 0.8 && Math.abs(along) < l / 2 + 0.5) out.push([along - w / 2, along + w / 2]); } return out; };
  walls(D, R, -0.6, E, brick, B); p.block(R, -0.6, E + 0.3); p.block([[-15.5, -7], [15, -7], [15, 9], [-15.5, 9]], E, E + 4.5);
  R.forEach((q, i) => {
    const r = R[(i + 1) % R.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]), S = p.draw; p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1]))); courses(S, l, holes(q, r));
    if (l < 1.6 || i === 14) return;
    // Windows stand between the chimneys. Walls without any have one in the middle.
    const Z = WINDOWS[i] ?? [0];
    Z.forEach((z, j) => { const n = i * 2 + j, small = i === 13 && j === 1, w = small ? 0.62 : i === 11 ? 0.8 : Math.min(1.05, l * 0.42); pane(S, small ? 3.4 : 2.75, z, w, small ? 1.9 : 2.6, n); pane(S, small ? 8.2 : 7.5, z, w, small ? 1.45 : 2.25, n + 1); opening(S, 0.24, 0.3, z, Math.min(0.95, w + 0.1), 0.95, { ny: 1, nx: 1, frame }); for (let e = -2; e < 3; e++) S.box(0.32, 0.78, z + e * 0.17, 0.02, 0.9, 0.03, frame, 0, 'ktb'); });
  });
  // The bay on the north wall, three windows on each floor.
  { const [x, z] = at(1803.9, 1003.06), d = 0.95, a = 1.05, b = 1.95; p.frame(x, 0, z, Q);
    const O: XZ[] = [[0, b], [d, a], [d, -a], [0, -b]], face = (y0: number, y1: number, e: number, c: number, code: number, top = false) => { const P = O.map(([u, v], i): XZ => [u + (i % 3 ? e : 0), v + Math.sign(v) * e * (i % 3 ? 0.45 : 1.2)]); for (let i = 0; i < 3; i++) D.quad([P[i][0], y0, P[i][1]], [P[i + 1][0], y0, P[i + 1][1]], [P[i + 1][0], y1, P[i + 1][1]], [P[i][0], y1, P[i][1]], c, code); if (top) for (const y of [y0, y1]) D.quad([P[0][0], y, P[0][1]], [P[1][0], y, P[1][1]], [P[2][0], y, P[2][1]], [P[3][0], y, P[3][1]], c, code); };
    face(-0.6, E, 0, brick, B); face(-0.6, 1.65, 0.22, lime, ST); for (const [y0, y1, e, c, g] of [[1.65, 2.05, 0.3, 0xcfc5ac, CUT], [5.5, 6.25, 0.09, st, CUT], [7.22, 7.5, 0.08, st, CUT], [9.8, 10.5, 0.1, st, CUT], [E - 0.53, E - 0.31, 0.26, 0xcfc5ac, CUT], [E - 0.31, E - 0.08, 0.42, 0x77807d, 0], [E - 0.08, E + 0.32, 0.56, verd, G]]) face(y0, y1, e, c, g, true);
    const t = Math.atan2(d, b - a), to = (u: number, v: number, turn: number) => p.frame(x + v, 0, z - u, Q - turn); for (const e of [0, 1, -1]) { if (e) to(d / 2, (e * (a + b)) / 2, e * t); else to(d, 0, 0); const w = e ? 0.62 : 1.15; pane(D, 2.75, 0, w, 2.6, e ? 1 : 3); pane(D, 7.5, 0, w, 2.25, e ? 4 : 0); opening(D, 0.22, 0.3, 0, w * 0.8, 0.9, { ny: 1, frame }); }
    p.frame(); p.block(O.map(([u, v]): XZ => [x + v, z - u]).reverse(), -0.6, E + 0.3); D.quad([x - 1.95, E + 1.2, z], [x + 1.95, E + 1.2, z], [x + 1.4, E + 0.3, z - 1.3], [x - 1.4, E + 0.3, z - 1.3], slate, ROOF, true); }

  // Slate all round, brick gables flush with the wall, dormers with copper edges.
  skirt(D, ([[1777.9, 1003.5], [1778.1, 1023.1], [1807.9, 1022.7], [1811.6, 1013.4], [1811.5, 1006.6], [1807.4, 1003.1]] as XZ[]).map(([x, z]) => at(x, z)), E + 0.25, E + 4.4, 4.2, slate, ROOF, 0x646b6d);
  const gab = (X: number, Z: number, a: number, w: number, h: number, back: number) => { const c = Math.cos(a), s = Math.sin(a), [x, z] = at(X, Z); pitched(D, [x, z], [x - c * back, z + s * back], w / 2, E + 1.5, E + h, slate, ROOF, { wall: brick, wallCode: B, over: 0 }); p.frame(x, 0, z, a); D.box(-0.15, E + 0.7, 0, 0.36, 1.8, w, brick, B, 'kb'); for (const e of [0.62, -0.62]) pane(D, E - 0.75, e, 0.72, 2.0, e > 0 ? 3 : 2, 0.02); D.box(0.06, E + 1.52, 0, 0.12, 0.26, w, st, CUT, 'k'); for (const e of [1, -1]) bar(D, [0.0, E + 1.46, e * (w / 2 + 0.05)], [0.0, E + h + 0.1, 0], 0.24, st, CUT); p.frame(); };
  for (const g of GABLES) gab(...g);
  const dorm = (X: number, Z: number, a: number, w = 1.5) => { const [x, z] = at(X, Z); p.frame(x, 0, z, a); D.box(-1.1, E + 1.25, 0, 2.4, 2.0, w, brick, B, 'b'); for (const s of [1, -1]) D.box(-1.1, E + 1.25, s * (w / 2 + 0.02), 2.2, 1.9, 0.06, 0x39433f, 0); pane(D, E + 0.5, 0, w * 0.6, 1.5, 2, 0.1); D.box(-1.0, E + 2.3, 0, 2.7, 0.2, w + 0.3, st, CUT); pitched(D, [0.42, 0], [-3.4, 0], w / 2 + 0.2, E + 2.4, E + 3.6, slate, ROOF, { wall: 0x747d7f, wallCode: ROOF }); for (const s of [1, -1]) bar(D, [0.44, E + 2.42, s * (w / 2 + 0.22)], [0.44, E + 3.68, 0], 0.11, verd, G); p.frame(); };
  dorm(1800.4, 1003.6, Q); dorm(1804.6, 1004.2, Q, 1.2); dorm(1810.1, 1014.9, 0, 1.3); dorm(1792, 1023.6, -Q, 1.4);
  // The pavilions beside the porch and to the south, each under its own steep cap.
  for (const [X, Z, r, h] of [[1791.8, 1022.6, 3.1, 5.4], [1786.2, 1002.6, 3.0, 5.0]]) { const [x, z] = at(X, Z); stage(D, x, z, E - 0.1, E + 0.34, r + 0.25, r + 0.4, 8, verd, G, { turn: Math.PI / 8 }); stage(D, x, z, E + 0.34, E + 1.2, r + 0.45, r - 0.1, 8, slate, ROOF, { turn: Math.PI / 8 }); stage(D, x, z, E + 1.2, E + h, r - 0.1, 0.5, 8, slate, ROOF, { turn: Math.PI / 8, cap: true }); D.box(x, E + h + 0.05, z, 1.0, 0.12, 1.0, verd, G); }
  // Pipes with copper heads.
  for (const [X, Z, a] of [[1810.7, 1005.85, 0.72], [1805.9, 1003.0, Q], [1795.2, 1003.2, Q], [1777.95, 1006.0, Math.PI], [1778.1, 1020.6, Math.PI]] as [number, number, number][]) { const [x, z] = at(X, Z); p.frame(x, 0, z, a); D.box(0.2, 6, 0, 0.12, 10.6, 0.12, 0x3a2f2a, G); D.box(0.24, E - 0.75, 0, 0.3, 0.75, 0.36, verd, G); p.frame(); }

  // The porch: one arch to the north, two to each side, orange clay with leaves in the corners, a stone cornice, an iron rail, and the front door behind.
  const [X0, Z0] = at(1788.9, 995.9), [X1, Z1] = at(1794.7, 1003.2), cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, W = X1 - X0, L = Z1 - Z0, T = 0.8, top = 4.3;
  const side = (l: number, m: number[], r: number, sp: number) => {
    arcade(D, 0, T, -l / 2, l / 2, -0.6, top, m, r, sp, clay, B, 16);
    for (const z of m) { ring(D, -0.01, 0, z, r, 0.16, sp, 0.12, 0xa8442c, CUT, { n: 16, jambs: false }); ring(D, -0.01, 0, z, r + 0.16, 0.13, sp, 0.07, 0xc4613f, CUT, { n: 16, jambs: false }); ring(D, -0.01, 0, z, r + 0.29, 0.1, sp, 0.12, 0xa8442c, CUT, { n: 16, jambs: false }); }
    const e = m.flatMap((z) => [z - r, z + r]).sort((a, b) => a - b), P: XZ[] = [[-l / 2, e[0]]]; for (let i = 1; i < e.length; i += 2) P.push([e[i], e[i + 1] ?? l / 2]); for (const [a, b] of P) { D.box(0.03, sp - 0.1, (a + b) / 2, 0.16, 0.28, b - a + 0.06, 0xcdbf9d, CUT, 'k'); D.box(0.06, 0.1, (a + b) / 2, 0.22, 1.5, b - a + 0.08, lime, ST, 'kb'); }
    for (const z of m) for (const s of [1, -1]) { const v = z + s * (r + 0.12); if (Math.abs(v) < l / 2 - 0.25) for (let i = 0; i < 6; i++) D.ball(0.03, top - 0.35 - (i % 3) * 0.2, v + ((i % 2) - 0.5) * 0.26, 0.04, 0.1, 0.13, 6, i % 2 ? 0x9c3d26 : 0xd06a45, CUT); }
    D.box(0.1, top + 0.13, 0, 0.36, 0.3, l + 0.3, st, CUT, 'k'); D.box(0.24, top + 0.4, 0, 0.6, 0.18, l + 0.6, st, CUT, 'k'); for (let i = 0, n = Math.round(l / 0.32); i < n; i++) D.box(0.3, top + 0.2, -l / 2 + (l * (i + 0.5)) / n, 0.14, 0.2, 0.16, 0xe6dabb, 0, 'k');
    D.box(0.32, top + 0.54, 0, 0.7, 0.1, l + 0.7, 0x2b2a28, G, 'k'); for (let i = 0, n = Math.round(l / 0.34); i <= n; i++) D.box(0.1, top + 0.98, -l / 2 + (l * i) / n, 0.035, 0.8, 0.035, 0x24282a, 0, 'tb'); for (const y of [0.72, 1.36]) D.box(0.1, top + y, 0, 0.05, 0.05, l, 0x24282a); for (let i = 0, n = Math.round(l / 0.68); i < n; i++) for (const s of [1, -1]) D.tube([[0.1, top + 0.76, -l / 2 + (l * (i + 0.5)) / n + s * 0.02], [0.1, top + 1.0, -l / 2 + (l * (i + 0.5)) / n + s * 0.22], [0.1, top + 1.24, -l / 2 + (l * (i + 0.5)) / n + s * 0.1]], [0.015, 0.02, 0.015], 4, 0x24282a, 0, false);
  };
  p.frame(cx, 0, Z0, Q); side(W, [0], 1.75, 1.95); for (const s of [1, -1]) { p.frame(s > 0 ? X1 : X0, 0, cz, s > 0 ? 0 : Math.PI); side(L, [1.72, -1.72], 1.42, 2.05); } p.frame();
  D.quad([X0, top, Z0], [X1, top, Z0], [X1, top, Z1], [X0, top, Z1], 0x9a7a58, M.BOARDS); flat(D, [[X0 - 0.3, Z1], [X1 + 0.3, Z1], [X1 + 0.3, Z0 - 0.3], [X0 - 0.3, Z0 - 0.3]], top + 0.6, 0x77807d); p.block([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], top, top + 0.6);
  for (const [x, z, w, l] of [[X0 + 0.45, Z0 + 0.45, 0.95, 0.95], [X1 - 0.45, Z0 + 0.45, 0.95, 0.95], [X0 + 0.4, cz, 0.8, 0.6], [X1 - 0.4, cz, 0.8, 0.6]]) p.block([[x - w / 2, z - l / 2], [x + w / 2, z - l / 2], [x + w / 2, z + l / 2], [x - w / 2, z + l / 2]], -0.6, 2.6);
  D.beam([cx, top, cz], [cx, top - 0.5, cz], 0.04, 0x24282a); D.box(cx, top - 0.75, cz, 0.3, 0.5, 0.3, 0xffd999, M.LAMP);
  p.frame(cx, 0, Z1, Q); D.box(0.1, 2.2, 0, 0.2, 4.0, 2.9, st, CUT, 'k'); ring(D, 0.18, 0.55, 0, 1.0, 0.26, 2.1, 0.1, lime, CUT); fill(D, 0.2, 0.55, 0, 1.0, 2.1, 0x5a4430, M.WINDOW); for (const s of [1, -1]) { D.box(0.24, 1.6, s * 0.49, 0.06, 2.1, 0.94, 0x5a3420, M.BOARDS, 'k'); D.box(0.29, 1.5, s * 0.1, 0.05, 0.24, 0.05, 0xc9a24a, G); } for (const [e, h] of [[1.35, 0.18], [0.95, 0.36], [0.6, 0.54]]) p.floor(0, -1.6, e, 1.6, h, lime, CUT, 0.3);
  // Over the porch a window of white stone in three lights, and above that one more that breaks through the gutter under its own roof.
  D.box(0.12, 7.2, 0, 0.24, 4.4, 2.9, 0xe6dcc0, CUT, 'k'); for (const e of [0.93, 0, -0.93]) { opening(D, 0.24, 5.2, e, e ? 0.66 : 0.86, e ? 3.35 : 3.5, { ny: 2, frame, on: !e }); } for (const e of [0.46, -0.46]) D.cyl(0.3, e, 5.15, 8.6, 0.07, 0.07, 7, 0xf0e8d2, CUT); for (let i = 0; i < 8; i++) { const a = i / 8, b = (i + 1) / 8, Y = (t: number) => 9.3 + Math.sin(t * Math.PI) ** 0.8 * 0.45, V = (t: number) => 1.6 - 3.2 * t; bar(D, [0.3, Y(a), V(a)], [0.3, Y(b), V(b)], 0.2, 0xf0e8d2, CUT); D.quad([0.24, 9.2, V(a)], [0.24, 9.2, V(b)], [0.24, Y(b), V(b)], [0.24, Y(a), V(a)], 0xe6dcc0, CUT); }
  D.box(0.06, E + 0.45, 0, 0.12, 3.5, 2.2, brick, B, 'k'); D.box(-1.0, E + 1.1, 0, 2.2, 2.2, 2.2, brick, B, 'b'); D.box(0.12, E + 0.35, 0, 0.12, 3.3, 1.5, st, CUT, 'k'); for (const e of [0.36, -0.36]) { opening(D, 0.18, E - 1.2, e, 0.58, 1.9, { frame, ny: 2 }); opening(D, 0.18, E + 0.9, e, 0.58, 0.85, { frame, ny: 1, on: true }); } D.box(-0.9, E + 2.25, 0, 2.6, 0.22, 2.6, st, CUT); pitched(D, [0.5, 0], [-3.4, 0], 1.45, E + 2.35, E + 4.3, slate, ROOF, { hipA: 1.3 }); p.frame();
  CHIMNEYS.forEach(([x, z, a], i) => chimney(p, ...at(x, z), a, i));

  // A clipped hedge along the drive, and two lamps on the lawn.
  for (let i = 0; i < 11; i++) { const [x, z] = at(1806.4 - i, 999.9 - i * 0.05), y = p.under(x, z); D.box(x, y + 0.35, z, 1.02, 1.0, 0.95, i % 2 ? 0x3f5f33 : 0x48693a, M.FOLIAGE, 'b'); p.block([[x - 0.5, z - 0.48], [x + 0.5, z - 0.48], [x + 0.5, z + 0.48], [x - 0.5, z + 0.48]], y - 0.3, y + 0.8); }
  for (const [X, Z] of [[1808.6, 998.2], [1797.6, 992.4], [1783.4, 996.2]]) { const [x, z] = at(X, Z), y = p.under(x, z), g = 0x8d8a82; D.cyl(x, z, y - 0.1, y + 0.35, 0.2, 0.14, 10, g); D.cyl(x, z, y + 0.35, y + 2.7, 0.07, 0.055, 8, g); stage(D, x, z, y + 2.7, y + 3.2, 0.12, 0.2, 6, 0xffedc8, M.LAMP); stage(D, x, z, y + 3.2, y + 3.45, 0.28, 0.12, 6, g, G); D.cyl(x, z, y + 3.45, y + 3.6, 0.05, 0.02, 6, g); p.post(x, z, 0.16, y, y + 3.4); }
  floods(k, p, [{ x: X1 + 0.35, y: 2.6, z: cz, w: 7, h: 4.6, round: true, c: 0x5c3a22 }, { x: cx, y: 2.6, z: Z0 - 0.35, w: 5.4, h: 4.6, a: Q, round: true, c: 0x5c3a22 }, { x: X0 - 0.35, y: 2.6, z: cz, w: 7, h: 4.6, a: Math.PI, round: true, c: 0x5c3a22 }]);
}
