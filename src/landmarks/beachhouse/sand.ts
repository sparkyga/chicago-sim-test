import * as THREE from 'three';
import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { turned, umbrella } from '../shows/furniture';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { facing, NET, type P3, rod } from '../shows/kit';
import { Ball } from './ball';

/** Volleyball courts as mapped: middle x and z, and the turn of the long side. */
export const COURTS: [number, number, number][] = [
  [2182.7, 710.4, 2.612], [2187.7, 701.4, 2.612], [2192.7, 692.5, 2.612], [2197.9, 684.1, 2.612], [2203.2, 675.2, 2.612],
  [2200.4, 722.5, 2.612], [2205.3, 713.5, 2.612], [2210.4, 704.6, 2.612], [2215.5, 696.2, 2.612], [2220.9, 687.3, 2.612],
  [2218.8, 734.0, 2.612], [2223.7, 725.1, 2.612], [2228.8, 716.2, 2.612], [2234.0, 707.8, 2.612],
];
export const PARK_COURT: [number, number, number] = [1655.3, 412.9, 1.866];
/** Towels: x, z, turn (the feet point along local +x, toward the water), colour, and whether an umbrella stands beside it. */
export const TOWELS: [number, number, number, number, boolean][] = [[2134, 651, 0.95, 0xe05a3a, true], [2136.6, 653.2, 0.85, 0x3f8fd0, false], [2147, 657.5, 1.0, 0xf2b84b, true], [2121.5, 641, 0.9, 0x3f8f5b, true], [2124.2, 643.4, 1.05, 0xe08bab, false], [2163, 661, 0.95, 0x6d4a86, true], [2165.6, 663.4, 0.9, 0x8fcbe8, false]];
/** Lifeguard chairs: x, z, turn toward the lake. */
export const CHAIRS: [number, number, number][] = [[2158, 641, 0.92], [2207, 664.5, 0.92]];
export const LADDER = 1.45;

/** One net with its posts, tapes and lines on the sand. */
function court(g: Game, B: Builder, nets: Shape, [cx, cz, a]: [number, number, number], L = 16, W = 8) {
  const c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number, h = 0): P3 => { const x = cx + u * c + v * s, z = cz - u * s + v * c; return [x - B.x, g.world.surface(x, z).y + h - B.y, z - B.z]; }, D = B.draw;
  const e = W / 2 + 0.6, p = at(0, -e), q = at(0, e), y = (p[1] + q[1]) / 2, n0: P3 = [p[0], y + 1.43, p[2]], n1: P3 = [q[0], y + 1.43, q[2]], up = (r: P3, h: number): P3 => [r[0], r[1] + h, r[2]];
  for (const r of [p, q]) { D.cyl(r[0], r[2], r[1] - 0.3, y + 2.55, 0.055, 0.05, 8, 0x3f6f9e); B.post(r[0], r[2], 0.08, r[1] - 0.3, y + 2.5); }
  const k = 0.12, i0: P3 = [p[0] + (q[0] - p[0]) * (k / (2 * e)), n0[1], p[2] + (q[2] - p[2]) * (k / (2 * e))], i1: P3 = [q[0] - (q[0] - p[0]) * (k / (2 * e)), n0[1], q[2] - (q[2] - p[2]) * (k / (2 * e))];
  nets.quad(i0, i1, up(i1, 1), up(i0, 1), 0xffffff);
  D.beam(up(n0, 0.98), up(n1, 0.98), 0.055, 0xf7f5ee); D.beam(up(n0, 0.02), up(n1, 0.02), 0.035, 0xf7f5ee);
  B.fence(p[0], p[2], q[0], q[2], y + 1.38, y + 2.48);
  // Lines are straps that lie on the sand, so they follow it.
  const strap = (u0: number, v0: number, u1: number, v1: number) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.round(l / 2), w = 0.035, nu = (-(v1 - v0) / l) * w, nv = ((u1 - u0) / l) * w; for (let i = 0; i < n; i++) { const f = i / n, t = (i + 1) / n, o = (k: number, m: number) => at(u0 + (u1 - u0) * k + nu * m, v0 + (v1 - v0) * k + nv * m, 0.03); facing(D, o(f, 1), o(t, 1), o(t, -1), o(f, -1), [0, 1, 0], 0x2f6fb5); } };
  strap(-L / 2, -W / 2, L / 2, -W / 2); strap(-L / 2, W / 2, L / 2, W / 2); strap(-L / 2, -W / 2, -L / 2, W / 2); strap(L / 2, -W / 2, L / 2, W / 2);
}

/** Tall white chair with a ladder at the back. */
export function chair(B: Builder, x: number, y: number, z: number, a: number) {
  const S = B.draw, W = 0xf7f5ee, H = LADDER;
  turned(S, x, y, z, a, () => {
    for (const s of [1, -1]) { S.beam([0.75, -0.2, s * 0.72], [0.42, H + 0.02, s * 0.46], 0.09, W); S.beam([-0.85, -0.2, s * 0.72], [-0.42, H + 1.35, s * 0.44], 0.09, W); S.beam([0.68, 0.45, s * 0.66], [-0.74, 0.45, s * 0.66], 0.06, W); S.beam([0.45, H + 0.72, s * 0.47], [-0.5, H + 0.72, s * 0.47], 0.075, W); S.beam([0.42, H, s * 0.46], [0.42, H + 0.72, s * 0.47], 0.06, W); }
    for (let i = 0; i < 5; i++) S.box(0.42 - i * 0.19 + 0.02, H, 0, 0.17, 0.045, 1.0, W, M.BOARDS);
    for (let i = 0; i < 4; i++) S.box(0.16 - i * 0.14, H + 0.45, 0, 0.125, 0.04, 0.9, W, M.BOARDS); S.box(0.24, H + 0.24, 0, 0.04, 0.42, 0.86, W);
    for (let i = 0; i < 3; i++) S.box(-0.4 + i * 0.012, H + 0.75 + i * 0.2, 0, 0.04, 0.17, 0.94, i === 1 ? 0xc02c22 : W);
    for (let i = 0; i < 4; i++) { const h = 0.2 + i * 0.33, f = h / (H + 1.55); S.beam([-0.81 + 0.4 * f, h, -0.68 + 0.26 * f], [-0.81 + 0.4 * f, h, 0.68 - 0.26 * f], 0.055, W); }
    S.tube([[0.5, H + 0.18, 0.62], [0.5, H + 0.05, 0.62], [0.5, H - 0.42, 0.62], [0.5, H - 0.55, 0.62]], [0.04, 0.1, 0.1, 0.04], 9, 0xe8452a); // rescue float
  });
  const T = B.thin, c = Math.cos(a), s = Math.sin(a), px = x - 0.5 * c, pz = z + 0.5 * s;
  rod(S, [[px, y + H + 0.6, pz], [px, y + H + 2.35, pz]], 0.022, 0xe9e6dd);
  for (let i = 0; i < 8; i++) { const p = (k: number, r: number, h: number): P3 => [px + Math.cos((k / 8) * 6.28319) * r, y + H + h, pz + Math.sin((k / 8) * 6.28319) * r]; facing(T, p(i, 1.15, 2.0), p(i + 1, 1.15, 2.0), p(i + 1, 0.04, 2.36), p(i, 0.04, 2.36), [0, 1, 0], i % 2 ? 0xf7f5ee : 0xc02c22, M.FABRIC); }
  B.block([[-0.75, -0.7], [0.72, -0.7], [0.72, 0.7], [-0.75, 0.7]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c] as [number, number]), y - 0.3, y + H + 0.5);
}

/** Everything on the sand by the beach house in the warm months. */
export function sand(g: Game): Built {
  const O = { x: 2185, z: 695 }, B = new Builder(O.x, 2.2, O.z, 0), S = B.draw, y = (x: number, z: number) => g.world.surface(x, z).y - B.y;
  const nets = new Shape();
  for (const c of COURTS) court(g, B, nets, c);
  for (const [x, z, a] of CHAIRS) chair(B, x - O.x, y(x, z), z - O.z, a);
  for (const [x, z, a, color, shade] of TOWELS) {
    const c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number): P3 => { const X = x + u * c + v * s, Z = z - u * s + v * c; return [X - O.x, y(X, Z) + 0.035, Z - O.z]; };
    for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) facing(S, p(-0.95 + i * 0.38, -0.47 + k * 0.313), p(-0.95 + (i + 1) * 0.38, -0.47 + k * 0.313), p(-0.95 + (i + 1) * 0.38, -0.47 + (k + 1) * 0.313), p(-0.95 + i * 0.38, -0.47 + (k + 1) * 0.313), [0, 1, 0], i % 2 ? 0xf7f5ee : color, M.FABRIC);
    if (shade) { const q = p(-0.7, 0.95); umbrella(B, q[0], q[1] - 0.3, q[2], 1.2, 2.35, color, 0xf7f5ee); }
    if (shade) { const q = p(-0.55, -0.9); S.box(q[0], q[1] + 0.13, q[2], 0.42, 0.3, 0.3, 0x3f8fd0); S.box(q[0], q[1] + 0.3, q[2], 0.44, 0.06, 0.32, 0xf7f5ee); }
  }
  // Kayaks in a row above the water line.
  for (let i = 0; i < 6; i++) {
    const x = 2101 + i * 1.75, z = 628.5 + i * 1.15, a = 0.95, h = y(x, z), c = [0xe8742a, 0xf2c83a, 0xc02c22, 0x3f8f5b, 0x3f8fd0, 0xe8742a][i];
    turned(S, x - O.x, h, z - O.z, a, () => { S.tube([[-2.0, 0.24, 0], [-1.5, 0.17, 0], [-0.6, 0.15, 0], [0.6, 0.15, 0], [1.5, 0.17, 0], [2.0, 0.26, 0]], [[0.03, 0.03], [0.24, 0.13], [0.36, 0.16], [0.36, 0.16], [0.24, 0.13], [0.03, 0.03]], 10, c, M.GLOSS); S.tube([[-0.15, 0.3, 0], [-0.15, 0.335, 0]], [[0.21, 0.44], [0.2, 0.42]], 14, 0x26282a); });
    B.block([[-1.9, -0.32], [1.9, -0.32], [1.9, 0.32], [-1.9, 0.32]].map(([u, v]) => [x - O.x + u * Math.cos(a) + v * Math.sin(a), z - O.z - u * Math.sin(a) + v * Math.cos(a)] as [number, number]), h - 0.2, h + 0.6);
  }
  const ball = new Ball(g, [2185.6, 707.2]);
  g.stage.scene.add(ball.mesh);
  return B.built({ extra: [new THREE.Mesh(geometry(nets.done()), NET)], update: (dt) => ball.update(dt), dispose: () => { ball.mesh.removeFromParent(); ball.mesh.geometry.dispose(); } });
}

/** The single net in the park south of the lagoon. */
export function park(g: Game): Built {
  const B = new Builder(PARK_COURT[0], g.world.surface(PARK_COURT[0], PARK_COURT[1]).y, PARK_COURT[1], 0), ball = new Ball(g, [PARK_COURT[0] + 1.6, PARK_COURT[1] + 2.6]);
  const nets = new Shape();
  court(g, B, nets, PARK_COURT, 14, 8);
  g.stage.scene.add(ball.mesh);
  return B.built({ extra: [new THREE.Mesh(geometry(nets.done()), NET)], update: (dt) => ball.update(dt), dispose: () => { ball.mesh.removeFromParent(); ball.mesh.geometry.dispose(); } });
}
