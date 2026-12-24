import * as THREE from 'three';
import { M } from '../../game/art';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { person, type Dress } from '../exteriors/figures';
import { warm, type Kit } from '../exteriors/kit';
import { dice, type V3 } from '../halls/form';
import { FOUNTAIN } from './parterre';

/** The Bates Fountain, "Storks at Play", after photos: a wide basin of pale granite with a low rounded step around it, and in the dark water a sheaf of bronze
 *  reeds taller than two people, boys with fish at its foot and herons with open wings further out. */
const { cos, sin, PI } = Math;
const BRONZE = 0x54402f, REED = 0x6f4b33, GRANITE = 0xbab6ac, COPE = 0x958b80, JOINT = 0xe6e1d6, BRICK = 0x88645a;
const N = 40, metal: Dress = { skin: BRONZE, cloth: BRONZE, code: M.GLOSS };
/** Outer edge of the step, where people sit on it, the two faces of the basin, its height, and how far out the benches stand. */
export const RIM = { step: 5.88, seat: 5.55, wall: 5.08, cope: 4.72, high: 1.06, bench: 12.2 };
/** Directions of the four benches. */
export const SEATS = [0.62, PI - 0.62, PI + 0.62, -0.62];

/** Falling water: a white thread with holes that run down it. */
const SPRAY = lambert({
  name: 'spray', vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;', vBegin: 'vCol = pcol;\nvOP = position;', fHead: 'varying vec4 vCol;\nvarying vec3 vOP;',
  color: `vec3 q = vOP * vec3(17.0, 5.0, 17.0) + vec3(0.0, uTime * 9.0, 0.0); if (vnoise3(q) < 0.44) discard;
    diffuseColor.rgb = pow(vCol.rgb, vec3(2.2)); glow = skyAt(vec3(0.0, 0.6, 0.4)) * 0.16 * (1.0 - uNight) + vec3(0.62, 0.52, 0.36) * uNight * exp(-max(0.0, vOP.y - 0.6) * 0.55); // lit from the basin after dark`,
}, { side: THREE.DoubleSide });

/** A heron about `k` metres tall with raised wings: feathers fan out from a bent arm. */
function heron(D: Shape, T: Shape, k: number, lift: number, turn: number) {
  const q = (x: number, y: number, z: number): V3 => [x * k, y * k, z * k], t = (pts: [number, number, number][], r: number[], n = 8) => D.tube(pts.map((v) => q(...v)), r.map((e) => e * k), n, BRONZE, M.GLOSS), hz = turn * 0.16;
  t([[-0.34, 0.40, 0], [-0.2, 0.45, 0], [0.0, 0.52, 0], [0.16, 0.61, 0], [0.22, 0.68, 0]], [0.03, 0.105, 0.135, 0.095, 0.06], 10);
  t([[0.18, 0.62, 0], [0.31, 0.71, hz * 0.3], [0.33, 0.82, hz * 0.6], [0.24, 0.91, hz * 0.9], [0.25, 0.985, hz]], [0.07, 0.05, 0.042, 0.038, 0.034]); D.ball(0.28 * k, 0.995 * k, hz * k, 0.055 * k, 0.045 * k, 0.042 * k, 8, BRONZE, M.GLOSS); t([[0.31, 0.99, hz], [0.44, 0.955, hz * 1.5], [0.53, 0.915, hz * 1.8]], [0.022, 0.014, 0.004], 5);
  T.quad(q(0.24, 1.03, hz), q(0.1, 1.05, hz - 0.03), q(0.02, 1.0, hz), q(0.22, 0.99, hz), BRONZE, M.GLOSS);
  for (const s of [1, -1]) {
    t([[0.02, 0.44, s * 0.05], [-0.03, 0.24, s * 0.06], [0.01, 0, s * 0.055]], [0.026, 0.014, 0.016], 6); for (const e of [-0.35, 0, 0.35]) D.beam(q(0.01, 0.012, s * 0.055), q(0.11 * cos(e), 0.01, s * 0.055 + 0.11 * sin(e)), 0.02 * k, BRONZE, M.GLOSS);
    // Arm: shoulder, elbow, wrist, finger; the feathers hang back from it, the outer ones longer.
    const A = [[0.12, 0.60, 0.10], [0.08, 0.60 + 0.17 * lift, 0.13 + 0.15 * lift], [0.17, 0.60 + 0.36 * lift, 0.15 + 0.30 * lift], [0.10, 0.60 + 0.50 * lift, 0.15 + 0.43 * lift]], arm = (u: number) => { const i = Math.min(2, Math.floor(u * 3)), f = u * 3 - i; return [0, 1, 2].map((e) => A[i][e] + (A[i + 1][e] - A[i][e]) * f); }, n = 8;
    t(A.map((v): [number, number, number] => [v[0], v[1], s * v[2]]), [0.05, 0.04, 0.032, 0.014], 6);
    for (let i = 0; i < n; i++) {
      const a = arm(i / n), b = arm((i + 1) / n), l = 0.30 + 0.16 * sin((i / n) * PI) + 0.05 * i / n, dir = [-0.94, -0.34 + 0.62 * (i / n) * lift, 0.12], L = Math.hypot(...dir), e = (p: number[], f: number, w: number) => q(p[0] + (dir[0] / L) * l * f, p[1] + (dir[1] / L) * l * f + w, s * (p[2] + (dir[2] / L) * l * f + 0.05 * sin(f * 3)));
      T.quad(q(a[0], a[1], s * a[2]), q(b[0], b[1], s * b[2]), e(b, 0.72, 0), e(a, 0.72, 0), i % 2 ? BRONZE : 0x5f4937, M.GLOSS); const m = [0, 1, 2].map((c) => (a[c] + b[c]) / 2); T.quad(e(a, 0.72, 0), e(b, 0.72, 0), e(m, 1, 0), e(m, 1, 0), i % 2 ? BRONZE : 0x5f4937, M.GLOSS);
    }
  }
  for (const e of [-1, 0, 1]) T.quad(q(-0.3, 0.42, e * 0.05), q(-0.5, 0.35 - Math.abs(e) * 0.02, e * 0.13 - 0.03), q(-0.52, 0.34, e * 0.13 + 0.03), q(-0.3, 0.39, e * 0.05 + 0.03), BRONZE, M.GLOSS);
}

export function bates(k: Kit) {
  const p = k.at(FOUNTAIN.x, FOUNTAIN.z), D = p.draw, on = warm(), at = (r: number, i: number, y: number): V3 => { const a = (i / N) * 2 * PI; return [cos(a) * r, y, sin(a) * r]; };
  // Paving of red-brown brick around it, edged with a row set crosswise.
  const G = (r: number, i: number): V3 => { const q = at(r, i, 0); return [q[0], p.under(q[0], q[2]) + 0.05, q[2]]; }, R = [5.7, 7, 8.3, 9.6, 10.55, 10.95];
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < N; i++) D.quad(G(R[j], i), G(R[j], i + 1), G(R[j + 1], i + 1), G(R[j + 1], i), j === 4 ? 0x73534b : BRICK, j === 4 ? M.BOARDS : M.BRICK);
  for (let i = 0; i < N; i++) { const a = G(10.95, i), b = G(10.95, i + 1); D.quad([b[0], b[1] - 0.2, b[2]], [a[0], a[1] - 0.2, a[2]], a, b, 0x73534b); }
  // Step, wall and coping, drawn as one profile turned round the middle.
  const { step, wall, cope, high } = RIM, prof: [number, number, number][] = [[step, -0.3, GRANITE], [step, 0.24, GRANITE], [step - 0.05, 0.35, GRANITE], [step - 0.17, 0.42, GRANITE], [wall + 0.02, 0.44, GRANITE], [wall, 0.9, GRANITE], [wall + 0.11, 0.92, COPE], [wall + 0.11, 1.0, COPE], [wall + 0.04, high, COPE], [cope + 0.03, high, COPE], [cope, 1.0, COPE], [cope, 0.2, 0x8d877c]];
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < N; i++) { const [r0, y0] = prof[j], [r1, y1, c] = prof[j + 1]; D.quad(at(r0, i + 1, y0), at(r0, i, y0), at(r1, i, y1), at(r1, i + 1, y1), c, M.FABRIC); }
  // Pale joints between the slabs of the wall, and others between those of the step.
  for (let i = 0; i < 14; i++) {
    const thin = (a: number, r: number, y0: number, y1: number) => { const w = 0.022 / r, q = (b: number, y: number): V3 => [cos(b) * (r + 0.006), y, sin(b) * (r + 0.006)]; D.quad(q(a + w, y0), q(a - w, y0), q(a - w, y1), q(a + w, y1), JOINT); }, a = (i / 14) * 2 * PI, b = a + 0.17;
    thin(a, wall + 0.012, 0.44, 0.91); thin(b, step, 0, 0.24); { const u = 0.02 / step, q = (r: number, y: number, s: number): V3 => [cos(b + s * u) * r, y, sin(b + s * u) * r]; D.quad(q(step + 0.004, 0.24, 1), q(step + 0.004, 0.24, -1), q(step - 0.165, 0.427, -1), q(step - 0.165, 0.427, 1), JOINT); D.quad(q(step - 0.165, 0.427, 1), q(step - 0.165, 0.427, -1), q(wall + 0.03, 0.445, -1), q(wall + 0.03, 0.445, 1), JOINT); }
  }
  for (let i = 0; i < N; i += 2) { const q = (r: number, j: number): [number, number] => { const v = at(r, j, 0); return [v[0], v[2]]; }; p.block([q(step, i), q(step, i + 2), q(wall - 0.05, i + 2), q(wall - 0.05, i)], -0.4, 0.43); p.block([q(wall + 0.05, i), q(wall + 0.05, i + 2), q(cope, i + 2), q(cope, i)], -0.4, high); }
  // Dark water from spring to autumn, a bare floor of concrete in winter.
  const level = on ? 0.86 : 0.24; D.cyl(0, 0, level - 0.01, level, cope + 0.01, cope + 0.01, N, on ? 0x263a3f : 0x9a948a, on ? M.POOL : M.CONCRETE);
  // The sheaf of reeds: straight stalks close together, a few cattails and long leaves.
  const r = dice(1887), foot = 0.5; D.cyl(0, 0, 0.1, foot + 0.42, 0.95, 0.72, 14, BRONZE, M.GLOSS);
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4, d = 0.2 + 0.056 * Math.sqrt(i) + r() * 0.07, x = cos(a) * d, z = sin(a) * d, h = 3.35 + r() * 0.95 - d * 0.35, o = 1 + r() * 0.12, w = 0.024 + r() * 0.014, c = [REED, 0x7d5438, 0x5d3f2c][i % 3];
    D.tube([[x, foot, z], [x * o, foot + h * 0.55, z * o], [x * o * 1.04, foot + h, z * o * 1.04]], [w * 1.15, w, w * 0.55], 4, c, M.GLOSS);
    if (i % 3 === 0) D.tube([[x * o * 1.04, foot + h - 0.05, z * o * 1.04], [x * o * 1.045, foot + h + 0.24, z * o * 1.045]], [0.046, 0.04], 5, 0x4b3324, M.GLOSS);
    if (i % 3 === 1) { const e: V3 = [x * 1.9 + cos(a) * 0.14, foot + h * (0.78 + r() * 0.12), z * 1.9 + sin(a) * 0.14], t = [-sin(a) * 0.035, cos(a) * 0.035]; p.thin.quad([x - t[0], foot + h * 0.45, z - t[1]], [x + t[0], foot + h * 0.45, z + t[1]], [e[0], e[1], e[2]], [e[0], e[1], e[2]], c, M.GLOSS); p.thin.quad([e[0] - t[0] * 0.6, e[1], e[2] - t[1] * 0.6], [e[0] + t[0] * 0.6, e[1], e[2] + t[1] * 0.6], [e[0] * 1.35, e[1] - 0.22, e[2] * 1.35], [e[0] * 1.35, e[1] - 0.22, e[2] * 1.35], c, M.GLOSS); }
  }
  p.post(0, 0, 0.9, -0.2, 4.6);
  const W = new Shape(); W.at(p.x - k.x, p.y - k.y, p.z - k.z, 0);
  const arc = (a: V3, b: V3, up: number, w: number) => { const q = Array.from({ length: 9 }, (_, j): V3 => { const t = j / 8; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + up * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }); W.tube(q, q.map((_, j) => w * (0.7 + j * 0.09)), 5, 0xeef6f7, 0, false); W.cyl(b[0], b[2], level + 0.005, level + 0.02, w * 9, w * 6, 9, 0xe3eff1, 0, false); };
  // Boys at the foot of the sheaf, fins for feet, each with a fish nearly as long as himself in his arms.
  for (const [a, twist] of [[0.25, 0.3], [2.75, -0.3], [4.75, 0.1]]) {
    const R1 = 1.42, y0 = level + 0.02; p.frame(cos(a) * R1, y0, sin(a) * R1, -a + twist); D.cyl(0, 0, -0.9, 0.05, 0.55, 0.42, 10, BRONZE, M.GLOSS);
    person(D, { k: 0.92, hips: [-0.1, 0.46, 0], chest: [0.02, 0.92, 0.02], rh: [0.36, 0.98, 0.10], lh: [0.34, 0.55, -0.12], look: [0.45, -0.1], rf: [0.30, 0.03, 0.26], lf: [-0.36, 0.05, -0.16], rk: [1, 0.9, 0.5], lk: [1, -0.5, -0.4] }, { ...metal, bulk: 1.1 });
    for (let i = 0; i < 12; i++) { const e = i * 2.4, d = 0.05 + 0.02 * (i % 4); D.ball(0.0 + cos(e) * d, 1.115 - (i % 4) * 0.035, 0.02 + sin(e) * d * 1.15, 0.045, 0.042, 0.045, 5, 0x483626, M.GLOSS); } // curls
    const F = 0x66503d; D.tube([[0.30, 0.06, -0.26], [0.36, 0.24, -0.2], [0.37, 0.46, -0.08], [0.34, 0.72, 0.03], [0.36, 0.94, 0.08], [0.43, 1.06, 0.1]], [[0.03, 0.05], [0.06, 0.09], [0.085, 0.13], [0.09, 0.12], [0.07, 0.08], [0.05, 0.05]], 9, F, M.GLOSS);
    for (const e of [1, -1]) p.thin.quad([0.30, 0.1, -0.27], [0.30, 0.02, -0.23], [0.30 + e * 0.16, -0.02, -0.42], [0.31 + e * 0.2, 0.14, -0.44], F, M.GLOSS); p.thin.quad([0.45, 0.42, -0.1], [0.54, 0.56, -0.02], [0.52, 0.78, 0.06], [0.42, 0.78, 0.05], F, M.GLOSS);
    for (const [x, z, e] of [[0.28, 0.24, 0.5], [-0.36, -0.15, 2.6]]) for (const u of [-0.45, 0, 0.45]) p.thin.quad([x, 0.07, z], [x + cos(e + u) * 0.2, 0.02, z + sin(e + u) * 0.2], [x + cos(e + u + 0.2) * 0.3, 0.1, z + sin(e + u + 0.2) * 0.3], [x + cos(e + u + 0.35) * 0.18, 0.06, z + sin(e + u + 0.35) * 0.18], BRONZE, M.GLOSS);
    p.bump(-0.45, 0.6, -0.45, 0.45, -0.8, 1.15); p.frame();
    if (on) { const c = -a + twist, m = (x: number, y: number, z: number): V3 => [cos(a) * R1 + x * cos(c) + z * sin(c), y0 + y, sin(a) * R1 - x * sin(c) + z * cos(c)]; arc(m(0.47, 1.09, 0.11), m(2.1, -0.02, 0.4), 0.55, 0.013); }
  }
  // Herons on round stones, wings up, their bills towards the reeds.
  for (const [i, a, lift] of [[0, 1.2, 1], [1, 3.25, 0.62], [2, 5.0, 0.9], [3, 6.05, 0.55]]) {
    const R2 = 3.15 + (i % 2) * 0.25; p.frame(cos(a) * R2, level + 0.17, sin(a) * R2, PI - a + (i % 2 ? 0.35 : -0.3)); D.cyl(0, 0, -0.9, 0, 0.36, 0.33, 12, BRONZE, M.GLOSS); D.cyl(0, 0, -0.03, 0.02, 0.36, 0.3, 12, BRONZE, M.GLOSS);
    heron(D, p.thin, 1.36, lift, i % 2 ? 1 : -1); p.bump(-0.45, 0.45, -0.45, 0.45, -0.8, 1.2); p.frame();
    if (on) arc([cos(a) * (R2 - 0.68), level + 1.4, sin(a) * (R2 - 0.68)], [cos(a) * 1.15, level, sin(a) * 1.15], 0.38, 0.012);
  }
  if (on) {
    // A plume inside the sheaf, and what falls down around it.
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2, d = 0.55 + (i % 3) * 0.13; arc([cos(a) * 0.1, foot + 3.1 - (i % 3) * 0.35, sin(a) * 0.1], [cos(a) * d, level, sin(a) * d], 0.5, 0.016); }
    W.tube([[0, 0.6, 0], [0, 2.4, 0], [0, foot + 3.6, 0]], [0.05, 0.09, 0.13], 7, 0xf4fafa, 0, false);
    const m = new THREE.Mesh(geometry(W.done()), SPRAY); k.extra.push(m);
  }
  // Benches of grey teak look at it from the lawn.
  for (const a of SEATS) {
    const x = cos(a) * RIM.bench, z = sin(a) * RIM.bench, C = 0xb3a68f; p.frame(x, p.under(x, z) + 0.04, z, PI - a); D.box(-0.05, 0.0, 0, 0.9, 0.06, 1.95, 0xa89f8e, M.CONCRETE, 'b');
    for (let i = 0; i < 4; i++) D.box(-0.16 + i * 0.12, 0.44, 0, 0.1, 0.035, 1.7, C, M.BOARDS); for (let i = 0; i < 11; i++) D.box(-0.29, 0.66, -0.75 + i * 0.15, 0.025, 0.38, 0.05, C); D.box(-0.3, 0.87, 0, 0.05, 0.08, 1.7, C, M.BOARDS); D.box(-0.27, 0.48, 0, 0.05, 0.06, 1.7, C, M.BOARDS);
    for (const s of [-0.8, 0.8]) { D.box(-0.28, 0.46, s, 0.07, 0.92, 0.07, C); D.box(0.23, 0.32, s, 0.07, 0.64, 0.07, C); D.box(-0.02, 0.65, s, 0.56, 0.045, 0.08, C, M.BOARDS); } p.bump(-0.34, 0.26, -0.85, 0.85, -0.3, 0.92); p.frame();
  }
  // Four lamps under water light the reeds at night.
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.8; D.cyl(cos(a) * 1.55, sin(a) * 1.55, 0.4, level + 0.012, 0.13, 0.13, 9, 0xb9b39a, M.LAMP); }
}
