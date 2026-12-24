import * as THREE from 'three';
import type { Pose } from '../../../anim/solve';
import { audio } from '../../../core/audio';
import { M } from '../../../game/art';
import type { Game } from '../../../game/game';
import { People, WEAR } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { FLOOR } from '../line';
import { SIT } from '../ride';
import { rides } from './deck';
import { abs, clamp, cos, dice, ease, hypot, inside, lane, lead, max, min, mix, once, PI, sin, span, speaker, stretch } from './kit';
import { place, type Month, type Scene } from './month';
import { Worn } from './worn';

const HOLE = [0, 0, 0.4] as const, NORB = { x: -1.02, z: 0.06 }, BUCKET = { x: 1.02, z: 0 }, ICE = 0.035, WOODS = [0x8a8378, 0x7d766b, 0x968e80, 0x857a6a];
/** What comes up. The last one is for Armitage. */
type Thing = 'hat' | 'ticket' | 'bagel' | 'trout';
const SAYS: Record<Thing, string> = { hat: 'Size seven and a half. Hang it by the stove.', ticket: 'Throw it back. Throw it back now.', bagel: 'Everything. You do not see many of those this far east.', trout: 'Fresh. Somebody was carrying that home.' };

/** The ice around the hole, with snow swept to its edge. */
function ice(S: Shape) {
  const [hx, hz, r] = HOLE, n = 40, y = FLOOR + ICE, rim = (i: number): number[] => { const a = (i / n) * 2 * PI, c = cos(a), d = sin(a), k = min(2.62 / max(1e-3, abs(c)), 1.16 / max(1e-3, abs(d))), q = k * (0.93 + 0.05 * sin(i * 2.3)); return [hx + c * q, y, hz + d * q]; }, ring = (i: number, q: number, h = y): number[] => { const a = (i / n) * 2 * PI; return [hx + cos(a) * q, h, hz + sin(a) * q]; };
  for (let i = 0; i < n; i++) {
    const j = i + 1, mid = (k: number) => { const a = rim(k), b = ring(k, r + 0.02); return [mix(a[0], b[0], 0.5), y, mix(a[2], b[2], 0.5)]; }, low = (p: number[]) => [p[0], FLOOR + 0.002, p[2]];
    S.quad(ring(j, r + 0.02), mid(j), mid(i), ring(i, r + 0.02), 0x9fc3d3, M.GLOSS); S.quad(mid(j), rim(j), rim(i), mid(i), 0xb5d2dd, M.GLOSS); S.quad(rim(j), low(rim(j)), low(rim(i)), rim(i), 0xe4eef2);
    S.quad(ring(i, r + 0.02), ring(j, r + 0.02), ring(j, r + 0.005, FLOOR), ring(i, r + 0.005, FLOOR), 0x9fc0d0, M.GLOSS);
    if (i % 2 === 0) { const p = rim(i); if (!lane(p[0]) || abs(p[2]) < 0.6) S.ball(p[0] * 0.97, FLOOR + 0.01, p[2] * 0.95, 0.17, 0.07 + 0.04 * abs(sin(i)), 0.13, 7, 0xf3f7fa, 0, 0, 1); }
  }
  for (const [a, b] of [[0.7, 1.9], [2.6, 2.2], [4.1, 2.0], [5.4, 1.7]]) { const p = (k: number, w: number) => { const q = r + 0.05 + k * b * 0.55, c = a + 0.12 * sin(k * 9); return [hx + cos(c) * q - sin(c) * w, y + 0.002, hz + max(-0.95, min(0.95, sin(c) * q + cos(c) * w))]; }; for (let i = 0; i < 6; i++) S.quad(p(i / 6, 0.008), p((i + 1) / 6, 0.007), p((i + 1) / 6, -0.007), p(i / 6, -0.008), 0xe9f4f8); } // cracks
}
const bucket = (S: Shape, x: number, z: number, up: boolean, c: number, y = FLOOR + ICE) => { const [a, b] = up ? [0.13, 0.16] : [0.165, 0.135]; S.cyl(x, z, y, y + 0.37, a, b, 14, c, 0, !up); S.cyl(x, z, y + (up ? 0.33 : 0.02), y + (up ? 0.37 : 0.06), up ? 0.166 : 0.17, up ? 0.168 : 0.168, 14, c); if (up) { S.cyl(x, z, y, y + 0.35, a - 0.01, b - 0.01, 14, 0x3a4a50); } };

/** His hut, the stove in it, and everything one takes along for a day on the ice. */
function camp() {
  const S = new Shape(), y = FLOOR, X0 = -6.86, X1 = -4.72, Z = 1.0, H = 2.02, board = (a: number[], b: number[], c: number[], d: number[], i: number) => S.quad(a, b, c, d, WOODS[i % 4], M.BOARDS, true);
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const h0 = y + 0.02 + (i / 9) * 1.74, h1 = h0 + 0.185; S.box((X0 + X1) / 2, (h0 + h1) / 2, s * Z, X1 - X0, 0.182, 0.03, WOODS[(i * 5 + (s > 0 ? 1 : 2)) % 4], M.BOARDS); }
  for (let i = 0; i < 10; i++) S.box(X0, y + 0.115 + i * 0.19, 0, 0.03, 0.184, 2 * Z, WOODS[(i * 3) % 4], M.PLANKS);
  // The front has a doorway and a window with a light in it.
  for (const z of [Z - 0.03, -Z + 0.03]) S.box(X1, y + 0.9, z, 0.06, 1.8, 0.06, 0x6a5f50, 0, 'b'); S.box(X1, y + 1.78, 0, 0.05, 0.1, 2 * Z, 0x6a5f50); for (let i = 0; i < 3; i++) S.box(X1, y + 0.9, -Z + 0.12 + i * 0.17, 0.03, 1.74, 0.165, WOODS[i], 0, 'b');
  for (const s of [1, -1]) board([X0 - 0.12, y + 1.8, s * (Z + 0.1)], [X1 + 0.22, y + 1.8, s * (Z + 0.1)], [X1 + 0.22, y + H + 0.14, 0], [X0 - 0.12, y + H + 0.14, 0], 1), S.quad([X0 - 0.14, y + 1.825, s * (Z + 0.12)], [X1 + 0.24, y + 1.825, s * (Z + 0.12)], [X1 + 0.24, y + H + 0.17, 0], [X0 - 0.14, y + H + 0.17, 0], 0xeef4f8, 0, true); for (const x of [X0, X1]) S.tri([x + 0.01, y + 1.8, Z], [x + 0.01, y + 1.8, -Z], [x + 0.01, y + H + 0.12, 0], WOODS[2], M.PLANKS), S.tri([x - 0.01, y + 1.8, -Z], [x - 0.01, y + 1.8, Z], [x - 0.01, y + H + 0.12, 0], WOODS[2], M.PLANKS);
  for (let i = 0; i < 9; i++) S.tube([[X1 + 0.22, y + 1.82 + (i % 5) * 0.075, 1.08 - (i % 5) * 0.24 - (i > 4 ? 1.08 : 0)], [X1 + 0.22, y + 1.7 - 0.09 * abs(sin(i * 2)) + (i % 5) * 0.075, 1.08 - (i % 5) * 0.24 - (i > 4 ? 1.08 : 0)]], [0.018, 0.003], 5, 0xcfe6f2, M.GLOSS); // icicles
  // Stove, pipe, bench, a line with things that dry.
  S.box(-6.35, y + 0.42, -0.62, 0.42, 0.46, 0.4, 0x25282a, M.STEEL); for (const [a, b] of [[-6.52, -0.78], [-6.18, -0.78], [-6.52, -0.46], [-6.18, -0.46]]) S.cyl(a, b, y, y + 0.2, 0.018, 0.018, 5, 0x25282a); S.box(-6.135, y + 0.4, -0.62, 0.012, 0.2, 0.24, 0xff7a22, M.LIT); for (const z of [-0.7, -0.62, -0.54]) S.box(-6.128, y + 0.4, z, 0.012, 0.2, 0.014, 0x1c1e20); S.cyl(-6.4, -0.66, y + 0.65, y + 2.5, 0.055, 0.055, 9, 0x3a3f42); S.cyl(-6.4, -0.66, y + 2.5, y + 2.56, 0.1, 0.02, 9, 0x3a3f42); S.cyl(-6.24, -0.56, y + 0.65, y + 0.78, 0.075, 0.06, 9, 0x2f6fa8, M.GLOSS); S.tube([[-6.17, y + 0.72, -0.53], [-6.1, y + 0.78, -0.5]], [0.016, 0.01], 5, 0x2f6fa8, M.GLOSS);
  S.box(-6.62, y + 0.42, 0.32, 0.36, 0.05, 1.2, 0x9a7650, M.PLANKS); for (const z of [-0.18, 0.82]) S.box(-6.62, y + 0.2, z, 0.3, 0.4, 0.05, 0x7f6040); S.box(-6.62, y + 0.46, 0.32, 0.35, 0.03, 0.9, 0xa23a34, M.FABRIC);
  S.tube([[-5.05, y + 1.6, -0.94], [-5.05, y + 1.54, 0], [-5.05, y + 1.6, 0.94]], [0.005, 0.005, 0.005], 4, 0xd8d2c0); for (const [z, c] of [[-0.52, 0x3f6f8f], [-0.3, 0x3f6f8f], [0.62, 0xb5553c]] as const) { S.box(-5.05, y + 1.42, z, 0.03, 0.24, 0.1, c, M.FABRIC); S.box(-5.02, y + 1.3, z, 0.1, 0.07, 0.09, c, M.FABRIC); } // socks
  S.box(-5.75, y + 0.012, 0.1, 2.0, 0.024, 1.5, 0x7d4a3a, M.FABRIC, 'b'); for (let i = 0; i < 6; i++) S.box(-6.6 + i * 0.34, y + 0.026, 0.1, 0.05, 0.004, 1.5, 0xd8c69a, M.FABRIC, 'b');
  return S;
}
/** What stands outside. */
function gear() {
  const S = new Shape(), y = FLOOR; ice(S);
  // Lantern on a pole beside the hole, the saw that made it, a sled, last month's trees.
  S.cyl(-0.42, -0.86, y, y + 1.75, 0.022, 0.018, 7, 0x6b5138); S.beam([-0.42, y + 1.7, -0.86], [-0.2, y + 1.72, -0.6], 0.025, 0x6b5138); S.cyl(-0.2, -0.6, y + 1.36, y + 1.54, 0.055, 0.055, 9, 0xe08a2c, M.LIT); S.cyl(-0.2, -0.6, y + 1.31, y + 1.36, 0.075, 0.07, 9, 0x2d5a3f, M.GLOSS); S.cyl(-0.2, -0.6, y + 1.54, y + 1.62, 0.075, 0.02, 9, 0x2d5a3f, M.GLOSS); S.tube([[-0.2, y + 1.62, -0.6], [-0.2, y + 1.71, -0.6]], [0.004, 0.004], 4, 0x2a2a2a);
  { const q = (u: number, v: number) => [0.75 + u * 0.93, y + ICE + 0.02 + u * 0.1 + 0.02, 0.88 - v * 0.12]; S.quad(q(0, 0), q(1, 0.4), q(1, 1), q(0, 1.4), 0xc3cbcf, M.GLOSS, true); S.box(1.78, y + 0.17, 0.82, 0.15, 0.05, 0.15, 0xb06a35); }
  bucket(S, NORB.x, NORB.z, false, 0xd9dcd8); bucket(S, BUCKET.x, BUCKET.z, false, 0xd98a32); bucket(S, -0.82, 0.66, true, 0x4f7f9a);
  for (const s of [1, -1]) { S.tube([[4.7, y + 0.03, s * 0.24 - 0.4], [6.3, y + 0.03, s * 0.24 - 0.4], [6.55, y + 0.12, s * 0.24 - 0.4], [6.62, y + 0.27, s * 0.24 - 0.4]], [0.018, 0.018, 0.018, 0.012], 5, 0x8a5a34); for (const x of [4.9, 5.6, 6.2]) S.box(x, y + 0.09, s * 0.24 - 0.4, 0.04, 0.12, 0.03, 0x8a5a34); } for (let i = 0; i < 4; i++) S.box(5.55, y + 0.16, -0.64 + i * 0.16, 1.6, 0.025, 0.13, 0xa8773f, M.BOARDS); S.box(5.3, y + 0.34, -0.4, 0.62, 0.34, 0.42, 0x3f7f9f, M.GLOSS); S.box(5.3, y + 0.53, -0.4, 0.64, 0.05, 0.44, 0xf0f2f0, M.GLOSS); S.cyl(5.95, -0.42, y + 0.17, y + 0.47, 0.06, 0.06, 10, 0x9aa2a6, M.METAL); S.cyl(5.95, -0.42, y + 0.47, y + 0.55, 0.055, 0.05, 10, 0xb5352c, M.GLOSS);
  const r = dice(31); for (const [x, z, a, l] of [[5.6, 0.85, 0.05, 1.7], [5.9, 0.72, -0.1, 1.4], [5.2, 0.98, 0.02, 1.2]]) for (let i = 0; i < 46; i++) { const u = r(), w = (1 - u) * 0.26, b = r() * 2 * PI, c = cos(a), n = sin(a), px = x + (u - 0.5) * l * c, pz = z - (u - 0.5) * l * n, py = y + 0.14, e = [px - 0.12 * c + sin(b) * w * 0.5 * n, max(y + 0.01, py + cos(b) * w), pz + sin(b) * w * 0.8]; S.tri([px, py, pz - 0.012], [px, py, pz + 0.012], e, [0x8a6a3a, 0x7a6a38, 0x6b6a3c][i % 3], M.FOLIAGE); S.tri([px, py, pz + 0.012], [px, py, pz - 0.012], e, 0x6f5b30, M.FOLIAGE); }
  return S;
}

function thing(k: Thing) {
  const S = new Shape();
  if (k === 'hat') { S.ball(0, 0, 0, 0.12, 0.14, 0.115, 14, 0xc23a30, M.FABRIC, 0, 1); S.tube([[0, -0.02, 0], [0, 0.05, 0]], [0.126, 0.126], 14, 0xf0ead8, M.FABRIC, false); S.ball(0, 0.16, 0, 0.04, 0.04, 0.04, 8, 0xf0ead8, M.FABRIC); S.tube([[0, 0.05, 0], [0, 0.08, 0]], [0.119, 0.111], 14, 0x2f5f8f, M.FABRIC, false); }
  if (k === 'ticket') { S.box(0, 0.1, 0, 0.012, 0.2, 0.11, 0xf07a1c); S.box(0.008, 0.13, 0, 0.004, 0.05, 0.08, 0xfdf6e4); for (let i = 0; i < 3; i++) S.box(0.008, 0.08 - i * 0.022, 0, 0.004, 0.007, 0.08, 0x3a1c08); }
  if (k === 'bagel') { const p: number[][] = [], n = 16; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI; p.push([0, 0.07 + cos(a) * 0.062, sin(a) * 0.062]); } S.tube(p, p.map(() => 0.036), 9, 0xb87333, M.FABRIC, false); const r = dice(9); for (let i = 0; i < 40; i++) { const a = r() * 2 * PI, b = (r() - 0.5) * 2, q = 0.062 + 0.03 * b; S.ball((r() < 0.5 ? 1 : -1) * 0.034 * Math.sqrt(1 - b * b * 0.7), 0.07 + cos(a) * q, sin(a) * q, 0.0045, 0.0045, 0.0045, 4, i % 3 ? 0xf4ead0 : 0x22201c); } }
  if (k === 'trout') { // hangs by the mouth: the head is above
    const L = 0.46, body: number[][] = [], rr: [number, number][] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; body.push([0.02 * sin(u * 3), -u * L, 0]); const b = (0.16 + 0.84 * sin(min(1, u * 1.9) * PI / 2)) * (1 - 0.86 * max(0, (u - 0.35) / 0.65) ** 1.3); rr.push([0.026 * b, 0.062 * b]); }
    S.tube(body, rr, 12, 0xb4b48e, M.GLOSS); for (const s of [1, -1]) { const r = dice(5 + s); S.tube(body.slice(2, 11).map((p, i) => [p[0] + 0.004, p[1], p[2] + s * rr[i + 2][0] * 0.95]), Array(9).fill(0.006), 5, 0xd98a86, M.GLOSS); for (let i = 0; i < 16; i++) { const u = 0.18 + r() * 0.7, k2 = rr[Math.floor(u * 12)], a = 0.2 + r() * 0.9; S.ball(0.02 * sin(u * 3) + k2[1] * sin(a) * 0.95, -u * L, s * k2[0] * cos(a), 0.0055, 0.0055, 0.003, 4, 0x2c3326); } S.ball(0.012, -0.045, s * 0.021, 0.008, 0.008, 0.004, 6, 0x14140f, M.GLOSS); }
    const f = (p: number[][]) => S.quad(p[0], p[1], p[2], p[3], 0x7d8468, 0, true); f([[0.0, -L + 0.01, 0.004], [0.085, -L - 0.09, 0], [0.02, -L - 0.065, 0], [-0.045, -L - 0.09, 0]]); f([[0.058, -0.17, 0], [0.105, -0.2, 0], [0.09, -0.26, 0], [0.05, -0.255, 0]]); f([[-0.05, -0.23, 0], [-0.09, -0.27, 0], [-0.07, -0.29, 0], [-0.045, -0.28, 0]]); f([[-0.03, -0.36, 0], [-0.07, -0.39, 0], [-0.05, -0.41, 0], [-0.025, -0.4, 0]]);
  }
  const m = rides(S, true, true); if (k === 'trout') m.geometry.scale(1.3, 1.3, 1.3); return m;
}
/** A short rod in the frame of a hand: the grip along the fist, the tip ahead. Its last part bends. */
function rod() {
  const S = new Shape(); S.tube([[-0.1, -0.075, 0], [0.09, -0.075, 0]], [0.014, 0.014], 8, 0xb48a5a); S.tube([[0.09, -0.075, 0], [0.34, -0.07, 0]], [0.007, 0.005], 6, 0x2a2f33, M.GLOSS); S.cyl(0.1, -0.0, -0.125, -0.09, 0.03, 0.03, 10, 0x9aa2a6, M.METAL); S.beam([0.1, -0.1, 0.0], [0.13, -0.13, 0.05], 0.01, 0x2a2a2a);
  const T = new Shape(); T.tube([[0, 0, 0], [0.16, 0.004, 0], [0.36, 0.0, 0]], [0.005, 0.004, 0.0025], 5, 0xe0572a, M.GLOSS); const g = new THREE.Group(), tip = rides(T, false, true); tip.position.set(0.34, -0.07, 0); g.add(rides(S, false, true), tip); return { g, tip };
}
/** A landing net on a very long pole. The hoop is hinged at its top. */
function net() {
  const S = new Shape(), Q = new Shape(), p: number[][] = [], n = 20; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI; p.push([sin(a) * 0.19, 0.32 - cos(a) * 0.2, 0]); }
  Q.tube([[0, -7, 0], [0, 0, 0]], [0.016, 0.014], 7, 0xc9ccd0, M.METAL); S.tube([[0, 0, 0], [0, 0.12, 0]], [0.012, 0.011], 6, 0xc9ccd0, M.METAL); S.ball(0, 0, 0, 0.024, 0.024, 0.024, 7, 0x3a3f42); S.tube(p, p.map(() => 0.009), 6, 0xd9a63c, M.METAL, false);
  for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const q = (j: number, d: number) => { const w = 1 - d * 0.17, a = (j / n) * 2 * PI; return [sin(a) * 0.19 * w, 0.32 - cos(a) * 0.2 * w, -d * 0.075]; }; S.beam(q(i, k), q(i, k + 1), 0.004, 0x5f8f5a); S.beam(q(i, k + 1), q(i + 1, k + 1), 0.004, 0x5f8f5a); }
  const g = new THREE.Group(), hoop = rides(S, true, true); g.add(rides(Q, false, true), hoop); return { g, hoop };
}
function ears(S: Shape) { // a cap with flaps, one of them up
  S.ball(-0.01, 0.12, 0, 0.142, 0.165, 0.135, 14, 0x5a4632, M.FABRIC, 0.1, 1); S.tube([[-0.01, 0.135, 0], [-0.01, 0.2, 0]], [[0.15, 0.143], [0.148, 0.141]], 14, 0x9a7a55, M.FABRIC); S.ball(-0.01, 0.055, 0.115, 0.05, 0.095, 0.022, 9, 0x9a7a55, M.FABRIC); S.ball(-0.02, 0.2, -0.15, 0.05, 0.03, 0.07, 9, 0x9a7a55, M.FABRIC);
  for (const s of [1, -1]) S.tube([[0.118, 0.062, 0.004 * s], [0.112, 0.05, 0.04 * s], [0.098, 0.035, 0.06 * s]], [0.013, 0.014, 0.006], 6, 0xb9b3a6, M.FABRIC); // moustache
}
const scarf = (S: Shape) => { S.tube([[0.02, 0.235, 0], [0.008, 0.29, 0]], [[0.115, 0.1], [0.088, 0.082]], 12, 0x8f2f2a, M.FABRIC); S.box(0.15, 0.13, 0.05, 0.02, 0.24, 0.085, 0x8f2f2a, M.FABRIC); S.box(0.15, 0.03, 0.05, 0.021, 0.03, 0.087, 0xe6ddc8, M.FABRIC); };

/** Norb fishes through a hole that he has sawn himself. */
export function january(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), people = new People(1, 160, 160), R = rod(), { g: scoop, hoop } = net(), things = {} as Record<Thing, THREE.Mesh>, line = rides((() => { const S = new Shape(); S.tube([[0, 0, 0], [0, 1, 0]], [1, 1], 4, 0xe9f2f6, M.LIT); return S; })(), false, true);
  for (const k of ['hat', 'ticket', 'bagel', 'trout'] as const) { things[k] = thing(k); things[k].visible = false; root.add(things[k]); }
  root.add(rides(camp(), false, true), rides(gear()), scoop, line); scoop.visible = false; world.add(people.root);
  const norb = people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: 0.7, keen: true, scale: 0.99, folk: { skin: 0xdba383, hair: 0xb9b3a6, top: 0x4a5a3c, low: 0x3a4350, accent: 0x8f2f2a, wear: WEAR.coat } }), worn = new Worn([{ p: norb, bone: 'head', draw: ears }, { p: norb, bone: 'chest', draw: scarf }]); world.add(worn.mesh);
  const say = speaker(g, 'Norb', { hz: 118, rough: 0.5, quick: 0.8 }), rnd = dice(1 + Math.floor(Math.random() * 1e6)), tip = new THREE.Vector3(), low = new THREE.Vector3(), V = new THREE.Vector3();
  /** The player has the rod. What bites and since when, what comes up and how far it is, what lies on the ice. */
  let mine = false, next = 6, bite: { k: Thing; t: number } | null = null, haul: { k: Thing | null; t: number; who: 'me' | 'norb' } | null = null, pull = 0, slide = 0, vs = 0, caught: Thing[] = [], puff = 0, key = -1, look = 0, dip = 0, spark = 0, taken = false;
  const ORDER: Thing[] = ['hat', 'ticket', 'bagel'];
  const start = (s: Scene, k: Thing | null, who: 'me' | 'norb') => { haul = { k, t: 0, who }; bite = null; for (let i = 0; i < 12; i++) audio.hiss(2500, 4, 0.035, 0.02, i * 0.13); void s; };
  const strike = (s: Scene) => {
    if (haul) return;
    if (bite) { start(s, bite.k, 'me'); return; }
    start(s, null, 'me');
  };
  const near = (s: Scene) => hypot(s.me.x - BUCKET.x, s.me.z - BUCKET.z);
  /** Where the things are put down. */
  const LIE: Record<Thing, [number, number, number]> = { hat: [-5.05, 1.5, 0.22], ticket: [0.62, ICE, -0.6], bagel: [-0.35, ICE, -0.62], trout: [0.16, ICE + 0.04, 0.6] };

  /** The rod goes from his hand into the player's. */
  const mineNow = () => { if (R.g.parent === g.avatar.hand(0)) return; R.g.position.set(0, 0, 0); R.g.quaternion.identity(); R.g.scale.setScalar(1); g.avatar.hold(R.g); };
  norb.pose = (t: number): Pose => {
    const P: Pose = { hip: [-0.02, 0.46, 0], lean: 0.26 + 0.02 * sin(t * 0.7), hands: [[0.38, 0.7, 0.13], [0.3, 0.64, -0.16]], seat: true, feet: [[0.4, 0.08, 0.2], [0.36, 0.08, -0.22]], toe: [0, 0], out: [0.35, 0.35], knee: [0.3, 0.3], grip: [0.9, 0.4], hold: [1, 1], look: 0.32 + 0.05 * sin(t * 0.5), face: look, palm: [null, [0, -1, 0.1]], tips: [null, [1, -0.2, 0.2]] };
    if (mine) { P.hands[0] = [0.3, 0.63, 0.17]; P.palm![0] = [0, -1, -0.1]; P.tips![0] = [1, -0.2, -0.25]; P.grip = [0.3, 0.3]; P.lean = 0.12; } else { P.bar = [[0.1, 0.35, 0.05], null]; P.bar![0] = [1, 0.25 + 0.35 * pull, 0]; P.hands[0] = [0.36 - 0.1 * pull, 0.72 + 0.3 * pull + 0.02 * sin(t * 1.9), 0.12]; }
    const w = span(t % 17, 9, 12.5, 0.6); if (!haul) lead(P, 1, [0.26, 0.98, -0.1], w * 0.98, { palm: [0, 0.2, 1], tips: [0.3, 0.7, 0.6], grip: 0.8 }); // blows on his fingers
    return P;
  };

  return {
    id: 1, root, world, tones: [0xffe6b8, 0xcfe4ff, 0xffe6b8, 0x9cc8ff, 0xffe6b8], light: 0xffe2b4, wave: 0.12, hole: HOLE,
    free: (x, z) => {
      if (hypot(x - HOLE[0], z - HOLE[1]) < 0.62 || hypot(x - NORB.x, z - NORB.z) < 0.52 || hypot(x - BUCKET.x, z - BUCKET.z) < 0.34 || hypot(x + 0.42, z + 0.86) < 0.2 || hypot(x + 0.82, z - 0.66) < 0.3) return false;
      if (x < -4.5) return x > -6.3 && abs(z) < 0.78 && !(x > -4.95 && z < -0.38) && !(x < -5.95 && z < -0.28) && !(abs(x + 4.72) < 0.2 && z > 0.72);
      if (x > 4.45) return z < -0.86 ? true : z > -0.02 && z < 0.42;
      return true;
    },
    seats: [[BUCKET.x, BUCKET.z, PI, -0.03], [-6.55, 0.1, 0, 0.0], [-6.55, 0.6, 0, 0.0]],
    does: (s) => {
      if (s.halt && s.stood > 0.5) return null;
      if (mine) return { label: 'Pull', act: () => strike(s) };
      return s.out === 0 && s.trip!.seat < 0 && near(s) < 2.3 && !haul ? { label: 'Take the rod', act: () => s.sit(0) } : null;
    },
    seated: (n, s) => { const now = n === 0 && s.out === 0; if (now && !mine) { next = min(next, 3.5); say(s, 'rod', 'Here, hold this. When it pulls, you pull.'); if (!s.trip?.outside) g.player.pitch = -0.46; } if (!now && mine) { bite = null; if (haul?.who === 'me') { if (haul.k) caught.push(haul.k); haul = null; } } mine = now; },
    step: (_dt, s) => {
      if (s.halt) return; const on = s.trip!, first = on.from === s.last, H = s.tr.line.halts, i = H.findIndex((h) => h.id === s.last);
      if (first && s.since > 8.6) say(s, 'since', i > 0 ? `Nothing since ${H[i - 1].name}.` : 'Nothing yet. We just put it in.');
      if (first && s.since > 15 && s.trip!.seat < 0) say(s, 'saw', 'Sawed it myself. Drilling is for lakes.');
      if (s.last === 'armitage' && s.since > 40) say(s, 'street', 'People ask what is down there. Mostly Sheffield Avenue.');
    },
    pose: (dt, s) => {
      if (!mine) return false;
      const A = g.avatar; mineNow();
      A.update(dt, 'ride', 0, { pose: { ...SIT, lean: 0.2, hands: [[0.38 + 0.06 * pull, 0.78 + 0.17 * pull, 0.12 + 0.06 * pull], [0.27, 0.6, -0.14]], palm: [null, [0, -1, 0]], tips: [null, [1, -0.12, 0.12]], bar: [[1, 0.2 + 0.5 * pull - 0.3 * dip, 0], null], grip: [0.95, 0.3] } }); void s;
      return true;
    },
    update: (dt, s) => {
      if (s.tr.key !== key) { key = s.tr.key; caught = []; taken = false; bite = haul = null; next = 5; }
      const far = s.tr.near > 170; norb.hidden = far; root.visible = s.tr.near < 200; place(norb, s, NORB.x - 0.02, NORB.z, 0, ICE - 0.05);
      const H = s.tr.line.halts, arm = H.findIndex((h) => h.id === 'armitage'), A = H[arm], T = s.tr.t;
      // At Armitage there is a trout, whoever holds the rod. If nobody was looking, it lies there.
      const due = T > A.from - 12.5 && T < A.from - 9; if (T > A.from - 5 && !caught.includes('trout') && !(haul?.k === 'trout')) caught.push('trout');
      if (dt > 0) {
        if (due && !bite && !haul && !caught.includes('trout')) { if (mine) { bite = { k: 'trout', t: 0 }; } else start(s, 'trout', 'norb'); }
        if (mine && !bite && !haul && !s.halt && (next -= dt) <= 0 && s.until > 14 && s.out === 0) { const k = ORDER.find((q) => !caught.includes(q)); if (k) bite = { k, t: 0 }; next = 7 + rnd() * 5; }
        if (bite) { if (bite.t === 0) { audio.tone(520, 0.05, 0.12); audio.tone(660, 0.05, 0.12, 'sine', 0.1); } bite.t += dt; if (bite.t > (bite.k === 'trout' ? 3 : 1.7)) { if (bite.k === 'trout') start(s, 'trout', 'me'); else { bite = null; next = 3 + rnd() * 3; if (!once(s, 'late')) g.hud.line('Norb', 'That was a bus transfer. They are quick.', 3.4); } } }
        if (haul) { haul.t += dt; if (haul.t > (haul.k ? 2.5 : 0.9)) { const k = haul.k; if (k) { caught.push(k); audio.play('pop', 0.4); if (s.trip) say(s, k, SAYS[k]); } else if (!once(s, 'empty')) say(s, 'patience', 'Patience. The street comes to you.'); haul = null; next = max(next, 5); } }
      }
      const wantPull = haul ? 0.35 + 0.65 * span(haul.t, 0, haul.k ? 2.4 : 0.85, 0.25) : 0; pull += (wantPull - pull) * (1 - Math.exp(-9 * dt)); const tug = bite ? 0.6 + 0.4 * sin(bite.t * 23) : 0; dip += (tug - dip) * (1 - Math.exp(-20 * dt));
      // Loose things follow the curve, and come back.
      if (dt > 0) { const h = min(dt, 0.05); vs += (s.curve * 1.1 - slide * 7 - vs * 2.6) * h; slide = clamp(slide + vs * h, -0.42, 0.42); }
      look += ((s.trip && near(s) < 6 ? clamp(-Math.atan2(s.me.z - NORB.z, max(0.05, s.me.x - NORB.x)), -1, 1) * (0.5 + 0.5 * sin(s.since * 0.4)) : 0) - look) * (1 - Math.exp(-3 * dt));
      norb.holds = mine ? [null, null] : [R.g, null]; if (mine) mineNow();
      people.update(g.stage.camera.position); worn.update(people);
      R.tip.rotation.z = -0.05 - 0.55 * dip - 0.7 * pull * (haul?.k ? 1 : 0.3);
      // The line runs from the tip through the middle of the hole and trails behind in the wind.
      R.g.updateWorldMatrix(true, true); inside(s, R.tip.localToWorld(tip.set(0.36, 0, 0))); const up = haul ? ease(haul.t / (haul.k ? 2.2 : 0.8)) : 0, deep = mix(-4.6, 0.62, up);
      const lag = s.tr.v * 0.03 * (1 - up); low.set(HOLE[0] - lag, FLOOR + deep - 0.6, HOLE[1]); if (haul?.k && haul.t > 1.9) low.lerp(V.set(HOLE[0] + 0.25, FLOOR + 0.55, 0.25), ease((haul.t - 1.9) / 0.6));
      line.visible = !far && !!R.g.parent && tip.y > 0 && hypot(tip.x, tip.z) < 2.4 && s.out < 0.9; if (line.visible) stretch(line, tip, low, 0.0016);
      for (const k of Object.keys(things) as Thing[]) {
        const m = things[k], h = haul?.k === k, l = caught.includes(k) && !(k === 'trout' && taken); m.visible = !far && (h || l || (bite?.k === k && false));
        if (h) { m.position.copy(low); m.rotation.set(0, haul!.t * 3, 0.2 * sin(haul!.t * 9)); if (k !== 'trout') m.position.y -= 0.12; } else if (l) { const [x, y, z] = LIE[k]; if (k === 'hat') { m.position.set(x, FLOOR + y - 0.12, z); m.rotation.set(0, 0, 0.06 * sin(s.tr.t * 2.1) + 0.1 * s.push); } else { m.position.set(x + slide * 0.12, FLOOR + y + (k === 'trout' ? 0.0 : 0.004), clamp(z + slide, -0.98, 0.98)); if (k === 'trout') m.rotation.set(0, 0.5 + slide * 0.6, -PI / 2, 'YXZ'); else if (k === 'ticket') m.rotation.set(0, 0.6 + slide, PI / 2, 'YXZ'); else m.rotation.set(0, slide * 2, PI / 2, 'YXZ'); } if (k === 'bagel') m.position.y += 0.03; }
      }
      // At the last stop somebody wants the trout back.
      const e = H[H.length - 1], n = T - e.from - 6.2; scoop.visible = !far && n > 0 && n < 6.4;
      if (scoop.visible) {
        const rise = ease(n / 1.4), over = ease((n - 1.5) / 0.9), down = ease((n - 2.5) / 0.5), up = ease((n - 3.4) / 0.7), away = ease((n - 4.3) / 1.7), z = clamp(LIE.trout[2] + slide, -0.98, 0.98), side = z > 0 ? 1 : -1;
        scoop.position.set(HOLE[0] + LIE.trout[0] * over * (1 - away), FLOOR + mix(-1.3, 0.5, rise) - 0.36 * down * (1 - up) - away * 2.4, side * 0.3 * over * (1 - ease((n - 3.9) / 0.5))); hoop.rotation.x = side * (1.62 * over * (1 - up) + 0.12 * sin(n * 5) * (1 - over));
        if (n > 3.3 && !taken) { taken = true; audio.play('pop', 0.35); } if (taken) { const m = things.trout; m.visible = n < 5.9; V.set(0, 0.32, -0.12).applyEuler(hoop.rotation).add(scoop.position); m.position.copy(V).y += mix(0, 0.12, up); m.rotation.set(0, 0.5, mix(-PI / 2, -0.7, up), 'YXZ'); }
        if (n > 4.6 && s.trip) say(s, 'net', 'That is only fair.'); if (n > 0.6 && n < 0.8) audio.tone(140, 0.03, 0.15);
      } else if (n > 6.4) taken = true;
      // Smoke, and the stove.
      if (dt > 0 && !far && (puff -= dt) < 0 && s.out < 1) { puff = 0.14 + rnd() * 0.12; V.set(-6.4, FLOOR + 2.6, -0.66).applyMatrix4(s.m); g.fx.add(V.x, V.y, V.z, cos(s.q.a) * s.tr.v * 0.5, 0.6 + rnd() * 0.4, -sin(s.q.a) * s.tr.v * 0.5, 1.9, 0.14, 0xcfd3d6, 0.24, 0.5, -0.05); }
      if (dt > 0 && s.trip && s.me.x < -3.6 && (spark -= dt) < 0) { spark = 0.1 + rnd() * 0.7; audio.hiss(1800 + rnd() * 2500, 2, 0.02 + 0.02 * rnd(), 0.03); }
    },
    left: () => { mine = false; bite = null; g.avatar.hold(null); },
    peek: () => ({ mine, bite: bite?.k ?? null, haul: haul?.k ?? null, caught: [...caught], taken }),
    dispose: () => { if (R.g.parent === g.avatar.hand(0)) g.avatar.hold(null); people.dispose(); worn.dispose(); for (const m of [R.tip, ...R.g.children]) (m as THREE.Mesh).geometry?.dispose(); },
  };
}
