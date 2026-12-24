import * as THREE from 'three';
import { chicagoHour } from '../../core/clock';
import { M, PROP2 } from '../../game/art';
import * as A from './art';
import { GAP, type Front } from './fronts';
import { CONC, DARK, DIRT, FLASH, STEEL, TAR, Tilt, WHITE, WOOD, YELLOW, type Zone } from './parts';

/** The big streets that are closed for a reason of their own. `h` is half the width, `m` which way round it is built. The row in front of it comes from `fronts.ts`. */
export type Gate = (Z: Zone, h: number, m: number) => void;
interface Own { front: Front; build: Gate; /** Where the sign hangs along the row, so that it does not hide the thing itself. */ sign?: number }

const GOLD = 0xc9a24a, folk = (Z: Zone, top: number, low = 0x2b2d31, wear = 0) => ({ skin: Z.pick([0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0xf3cfb3]), hair: Z.pick([0x1f1a19, 0x4e3020, 0x7a5232, 0xa9a7a3]), top, low, accent: 0x8c98a4, wear });

/** A hole that nobody dug: the street has broken in, with its slabs hanging over the rim. */
function sinkhole(Z: Zone, x: number, z: number, rx: number, rz: number) {
  const n = 15, q = (i: number, k: number): [number, number] => { const j = i % n, a = (i / n) * Math.PI * 2, e = k * (0.88 + 0.14 * Math.sin(Math.floor(j) * 2.7 + 1)); return [Math.cos(a) * rx * e, Math.sin(a) * rz * e]; }, S = Z.put(x, z).S;
  Z.blob(rx, rz, n, [[1.06, 0.035, 0x55504a], [1, 0.045, 0x4a3a2c], [0.84, 0.055, 0x2a201a], [0.62, 0.065, 0x120d0a]]);
  // Cracks that run out from it, and the slabs.
  for (let i = 0; i < n; i += 2) { const [a, b] = q(i, 1.02), [u, w] = q(i + 0.12, 1.3 + 0.35 * Z.rnd()), [e, f] = q(i + 0.24, 1.02); S.quad([e, 0.03, f], [u, 0.03, w], [u, 0.03, w], [a, 0.03, b], 0x2a2725, 0, true); }
  for (let i = 1; i < n; i += 2) { const [a, b] = q(i, 1.02), l = Z.rnd(0.8, 1.5); new Tilt(Z.put(x + a, z + b, -Math.atan2(b, a)).S, [0, 0.02, 0], Z.rnd(0.12, 0.42) * (i % 4 === 1 ? 1 : -0.5), Z.rnd(-0.16, 0.16)).box(-0.1, 0.02, 0, l, 0.13, Z.rnd(0.7, 1.3), TAR).box(-0.1, -0.09, 0, l * 0.96, 0.09, 0.7, CONC); }
}
const looks = (Z: Zone, x: number, z: number, X: number, W: number, mode: Parameters<Zone['man']>[3], o: Parameters<Zone['man']>[4] = {}) => Z.man(x, z, Math.atan2(-(W - z), X - x), mode, o);

/** Irving Park: the ground has given way under the 80. */
const bus: Gate = (Z, h, m) => {
  const x = -13, z = m * 0.6; Z.drape(-30, -3, -h, h, TAR, 0, 0.02); sinkhole(Z, x - 1.5, z, 5.2, 3.6);
  const T = new Tilt(Z.put(x, z, 0.12 * m).S, [1, -1.05, 0], 0.5, -0.07 * m), B = 0xe9ecee, L = 11;
  T.box(0, 1.8, 0, L, 2.5, 2.5, B).box(0, 1.02, 0, L + 0.02, 0.26, 2.53, 0x2f64a6).box(0, 0.78, 0, L + 0.02, 0.1, 2.53, 0x8cc4de).box(-0.1, 2.24, 0, L - 1, 0.86, 2.53, 0x26323a, M.GLASS); for (let i = 0; i < 7; i++) T.box(-4.4 + i * 1.45, 2.24, 0, 0.09, 0.86, 2.55, B);
  T.box(L / 2, 2.2, 0, 0.05, 0.62, 1.9, 0x26323a, M.GLASS).box(L / 2, 1.2, 0, 0.05, 0.62, 1.5, 0x4a4e52, M.LOUVER).box(L / 2 + 0.03, 0.62, 0, 0.12, 0.2, 2.5, 0x3a3d41).box(1.4, 3.13, 0, 2.8, 0.2, 1.7, 0xd5d8da).box(-1.4, 3.1, 0, 0.8, 0.14, 0.8, 0xc4c8ca);
  for (const s of [1, -1]) { T.box(L / 2 + 0.02, 1.28, s * 1.04, 0.05, 0.24, 0.17, 0xb3202a, M.TAIL).box(L / 2 + 0.02, 0.98, s * 1.04, 0.05, 0.17, 0.17, 0xffa51f, FLASH).box(L / 2 + 0.02, 2.88, s * 1, 0.05, 0.12, 0.16, 0xffa51f, FLASH); Z.shine(...T.at(L / 2 + 0.1, 2.88, s), 0.9); T.tube([[3, 0.5, s * 0.98], [3, 0.5, s * 1.27]], [0.5, 0.5], 12, DARK).tube([[3, 0.5, s * 1.2], [3, 0.5, s * 1.29]], [0.24, 0.24], 8, 0xb9bcbf); }
  Z.face(1.5, 0.3, A.message(['80 IRVING PARK']), ...T.at(L / 2 + 0.05, 2.74, 0), 0, { lean: 0.5, px: 80 }); Z.face(0.8, 0.26, A.plate(["HOW IS MY DRIVING"], '#f3f1ea'), ...T.at(L / 2 + 0.05, 1.74, 0), 0, { lean: 0.5, px: 110 });
  Z.bump(-3.6, 5.6, -1.3, 1.3, 0, 2.6);
  looks(Z, -6.4, z - m * 3.1, x, z, 'point'); looks(Z, -5.4, z - m * 1.3, x, z, 'lean'); Z.shovel(-5.2, z - m * 1.7); looks(Z, -7.4, z + m * 3.6, x, z, 'lean'); Z.shovel(-7.1, z + m * 4); Z.man(-4.6, z + m * 1.6, 0.4 * m, 'phone', { folk: folk(Z, 0x33475b, 0x26282b) }); // the driver, who has called it in
  // The stop is still served, more or less.
  const u = m * (h - 1), S = Z.put(-5.2, -u).S; S.cyl(0, 0, 0, 2.7, 0.035, 0.035, 6, STEEL); Z.face(0.46, 0.62, A.plate(['BUS STOP', '80', 'it is here'], '#2f64a6', '#f3f1ea'), 0.045, 2.3, 0, 0, { px: 130 }); S.box(0, 2.3, 0, 0.03, 0.66, 0.5, 0x2f64a6);
  Z.man(-5.6, -u + m * 0.7, 0.5 * m, 'stand', { folk: folk(Z, 0x7a5a6b, 0x3d5a80, 128) }); Z.man(-6.7, -u + m * 0.5, 0.2 * m, 'phone', { folk: folk(Z, 0x5c7a5a, 0x55606a, 4) });
  Z.board(-3.2, u - m * 1.6, -0.1 * m, A.message(A.lights('Irving Park Rd', 0))); Z.tower(-21, u - m * 0.6, 0.1, 7); Z.pipes(-20, -u + m * 1.4, { r: 0.6, l: 3, n: 2, color: CONC });
};

/** Clark: an older Clark was found underneath, with a streetcar still on it. */
const streetcar: Gate = (Z, h, m) => {
  const x = -12.6, a = 0.34 * m; Z.drape(-27, -3.6, -h + 0.4, h - 0.4, DIRT, 0, 0.035);
  const T = new Tilt(Z.put(x, m * -0.6, a).S, [0, -0.72, 0], 0.05, 0.09 * m), RED = 0x9c2f28, CREAM = 0xe6d9b6, L = 12;
  T.box(0, 0.95, 0, L, 1.5, 2.5, RED).box(0, 1.74, 0, L + 0.06, 0.1, 2.56, CREAM).box(0, 2.16, 0, L, 0.8, 2.46, CREAM).box(0, 2.62, 0, L + 0.3, 0.16, 2.66, 0x5a3b2e).box(0, 2.83, 0, L - 0.4, 0.28, 2.2, 0x6d5a4a).box(0, 3.06, 0, L - 2.6, 0.24, 1.2, 0x5d4c3f);
  for (let i = 0; i < 9; i++) T.box(-5 + i * 1.25, 2.15, 0, 0.86, 0.62, 2.5, 0x2a3136, M.GLASS); for (const s of [1, -1]) for (const z of [-0.78, 0, 0.78]) T.box(s * L / 2, 2.12, z, 0.04, 0.7, 0.62, 0x2a3136, M.GLASS);
  T.tube([[-1.2, 3.2, 0], [-6.8, 4.5, 0.25]], [0.045, 0.03], 5, DARK).box(-1.2, 3.22, 0, 0.5, 0.12, 0.4, DARK).tube([[L / 2, 1.35, 0], [L / 2 + 0.12, 1.35, 0]], [0.19, 0.17], 9, 0xe9dcb0); Z.face(1.5, 0.28, A.plate(['22 CLARK'], '#26231f', '#efe3bd'), ...T.at(L / 2 + 0.17, 2.68, 0), 0, { lean: 0.055, px: 110 });
  Z.put(x, m * -0.6, a).bump(-L / 2, L / 2, -1.3, 1.3, 0, 2.2);
  for (const [u, w, r] of [[-1.5, 3.4, 1.3], [-4.8, 4.4, 1.6], [1, -4, 1.2], [-5.4, -0.2, 1.4]]) Z.heap(x + u, w * m, r, DIRT, r * 0.5);
  // The squares of the archaeologists.
  const g = Z.p.frame(), S = Z.k.S, line = (p: [number, number], q: [number, number]) => { const f = ([u, w]: [number, number]) => [u, g.under(u, Z.z(u, w)) + 0.28, Z.z(u, w)]; S.beam(f(p), f(q), 0.014, WHITE); }, z0 = -h + 1, z1 = -h + 3.6;
  for (let i = 0; i < 4; i++) { line([-4.4 - i * 1.3, m * z0], [-4.4 - i * 1.3, m * z1]); line([-4.4, m * (z0 + ((z1 - z0) * i) / 3)], [-8.3, m * (z0 + ((z1 - z0) * i) / 3)]); for (let j = 0; j < 4; j++) { const s = Z.put(-4.4 - i * 1.3, m * (z0 + ((z1 - z0) * j) / 3)).S; s.box(0, 0.17, 0, 0.035, 0.34, 0.035, WOOD, 0, 'b'); } }
  looks(Z, -5.9, m * (z0 + 1), -7, m * (z0 + 1), 'crouch', { solid: false }); looks(Z, -7.6, m * (z1 - 1.1), -8.4, m * (z1 - 0.4), 'crouch', { solid: false }); looks(Z, -5.2, m * 2.2, x, 0, 'lean'); Z.shovel(-4.9, m * 2.7); looks(Z, -6.6, m * 3.4, x, 0, 'point', { folk: folk(Z, 0xb99a62, 0x6b5d47, 1) });
  // What has turned up so far.
  Z.table(-5, m * (h - 1.9), Math.PI / 2); const t = Z.put(-5, m * (h - 1.9)).S; t.cyl(0.5, 0, 0.77, 1.32, 0.13, 0.03, 8, 0xb0542c); t.box(0.5, 0.78, 0, 0.3, 0.03, 0.3, 0x3a342e); t.ball(-0.1, 0.83, 0.1, 0.1, 0.07, 0.08, 6, 0x8c6a4a); t.box(-0.55, 0.81, 0, 0.24, 0.08, 0.1, 0x55504a);
  Z.easel(-3.9, m * (h - 3.1), A.card(['FINDS SO FAR', '1 streetcar', '1 cone, early'], '#efe6cf'), { a: 0.15 * m, w: 0.9, h: 1.1 }); Z.tower(-23, -m * (h - 1), 0.1, 6);
};

/** Western: everything must go, except the barricades. */
const tubeman: Gate = (Z, h, m) => {
  const F = (z: number, s: number) => Z.flags(-3.4 - s * 0.4, Math.min(z, z + s * 9.4), Math.max(z, z + s * 9.4), 4.4); F(-h + 0.4, 1); F(h - 0.4, -1);
  Z.sign(-4.6, m * (h - 3.4), A.banner('GRAND RE-CLOSING', '#c9352f', '#ffe9a8'), { w: 4.6, h: 0.9, y: 2.5 });
  man(Z, -7.6, -m * (h - 4.6)); man(Z, -9.4, m * (h - 7.4), 0x2f7fb0);
  Z.excavator(-16, m * 1.5, 0.05, { turn: -0.45 * m, dig: 0.2 }); Z.roller(-12, -m * (h - 2.4), 0.05); Z.truck(-20, -m * (h - 2.2), Math.PI, { color: 0xc8452f, box: 0x5d5f63 }); Z.pit(-10.5, m * (h - 2.4), 5, 2.6);
  // Prices on the windows, as on every lot along Western.
  Z.easel(-6.4, m * 1.4, A.plate(['EXCAVATOR', '1 previous hole'], '#f0c02c'), { a: 0.1, w: 0.95, h: 1.15 }); Z.easel(-7.4, -m * 2, A.plate(['NO MONEY DOWN', 'none up either'], '#f3f1ea', '#a8231f'), { a: -0.15, w: 0.95, h: 1.15 });
  Z.man(-5.4, -m * 0.5, 0, 'wave', { folk: folk(Z, 0x8c8a6a, 0x4a4338) }); looks(Z, -12.5, m * 4.4, -16, m * 1.5, 'lean'); looks(Z, -11.8, m * 3.1, -16, m * 1.5, 'phone'); Z.board(-2.6, -m * (h - 1.8), 0.1 * m, A.message(['WESTERN AVE', 'CLOSED, BUT', 'FRIENDLY'])); Z.tower(-24, m * (h - 1), 0.1, 7);
};
/** The figure of cloth over a fan. By day it dances, at night it lies down. */
function man(Z: Zone, x: number, z: number, color = 0xf07c22) {
  const S = Z.put(x, z).S; S.box(0, 0.36, 0, 0.72, 0.72, 0.72, 0x33373b, M.LOUVER, 'b'); S.cyl(0, 0, 0.72, 0.86, 0.27, 0.27, 10, 0x1f2022, 0, false); Z.bump(-0.4, 0.4, -0.4, 0.4, 0, 0.9);
  // Rings of vertices that move with him: the body first, then the arms, then three patches for the face.
  const [X, Y, W] = Z.where(0, 0.8, 0), N = 13, R = 9, A5 = 6;
  const pos: number[] = [], col: number[] = [], idx: number[] = [], strip = (n: number, len: number, hue: (i: number) => number) => { const k = pos.length / 3; for (let i = 0; i < len; i++) for (let e = 0; e <= n; e++) { const h = hue(i); pos.push(0, 0, 0); col.push((h >> 16) & 255, (h >> 8) & 255, h & 255, 0); if (i && e) { const o = k + i * (n + 1) + e, b = o - n - 1; idx.push(b - 1, o - 1, o, b - 1, o, b); } } return k; };
  const b0 = strip(R, N, (i) => (i === 4 || i === 6 ? 0xf2d21f : i > 10 ? 0xf6b27a : color)), arms = [1, -1].map(() => strip(6, A5, () => color)), eyes = pos.length / 3;
  for (let i = 0; i < 3; i++) { for (let e = 0; e < 4; e++) { pos.push(0, 0, 0); col.push(28, 26, 24, 0); } const o = eyes + i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(pos), 3).setUsage(THREE.DynamicDrawUsage), Nn = new THREE.BufferAttribute(new Float32Array(pos.length), 3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', P); g.setAttribute('normal', Nn); g.setAttribute('pcol', new THREE.BufferAttribute(new Uint8Array(col), 4, true)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 5);
  const mesh = new THREE.Mesh(g, PROP2); mesh.castShadow = mesh.receiveShadow = true; mesh.position.set(X - Z.k.x, Y - Z.k.y, W - Z.k.z); Z.k.extra.push(mesh);
  const seed = Z.rnd(0, 50), C: number[][] = [], D: number[][] = [], face = Z.p.a; let t = 0, up = -1;
  /** One ring of a sleeve around a point, square to the direction it runs in. */
  const hoop = (k: number, n: number, c: number[], d: number[], r: number) => {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, u = [d[0] / l, d[1] / l, d[2] / l], s0 = Math.abs(u[1]) > 0.95 ? [1, 0, 0] : [-u[2], 0, u[0]], sl = Math.hypot(s0[0], s0[1], s0[2]), s = [s0[0] / sl, s0[1] / sl, s0[2] / sl], v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    for (let e = 0; e <= n; e++) { const a = (e / n) * Math.PI * 2, p = Math.cos(a), q = Math.sin(a), nx = s[0] * p + v[0] * q, ny = s[1] * p + v[1] * q, nz = s[2] * p + v[2] * q; P.setXYZ(k + e, c[0] + nx * r, c[1] + ny * r, c[2] + nz * r); Nn.setXYZ(k + e, nx, ny, nz); }
    return [s, v];
  };
  const step = (dt: number) => {
    t += dt; const H = chicagoHour(Z.k.g.stage.conditions.time), on = H > 6.5 && H < 20; up = up < 0 ? (on ? 1 : 0.06) : up + ((on ? 1 : 0.06) - up) * (1 - Math.exp(-0.9 * dt));
    const w = t * 1.7 + seed, limp = Math.max(0, Math.sin(w * 0.31) * Math.sin(w * 0.17 + 1) - 0.42) * 1.9; // now and then the air goes out of him
    let c = [0, 0, 0], lean = 0, side = 0;
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), bend = (0.1 + 0.3 * f) * (Math.sin(w * 2.1 - i * 0.62) + 0.5 * Math.sin(w * 3.4 - i * 0.9 + 2)) + limp * Math.max(0, 1 - Math.abs(i - 5) * 0.4) * 1.15;
      lean += bend * 0.32; side += (0.08 + 0.2 * f) * Math.sin(w * 1.45 - i * 0.55 + 1.3) * 0.3;
      const seg = 0.4 * (0.25 + 0.75 * up), a = lean * up + (1 - up) * (i % 2 ? 1.45 : -1.45), dir = [Math.sin(a) * Math.cos(side), Math.max(up < 0.3 ? 0.05 : -0.6, Math.cos(a) * Math.cos(side * 0.6)), Math.sin(side)];
      C[i] = [c[0], Math.max(0.02, c[1]), c[2]]; D[i] = dir; c = [c[0] + dir[0] * seg, c[1] + dir[1] * seg, c[2] + dir[2] * seg];
    }
    let S9: number[][] = [];
    for (let i = 0; i < N; i++) { const s = hoop(b0 + i * (R + 1), R, C[i], D[i], (i === N - 1 ? 0.1 : i > 10 ? 0.27 : i > 9 ? 0.2 : 0.3 - i * 0.004) * (0.45 + 0.55 * up)); if (i === 8) S9 = s; }
    arms.forEach((k, j) => { const s = j ? -1 : 1, z = S9[0]; let p = C[8].slice(), a = 0.5; for (let i = 0; i < A5; i++) { a += 0.42 * Math.sin(w * 3.1 + j * 2.1 - i * 0.9) + limp * 0.4; const d = [z[0] * s * Math.cos(a) + D[8][0] * Math.sin(a) * 0.9, z[1] * s * Math.cos(a) + D[8][1] * Math.sin(a), z[2] * s * Math.cos(a) + D[8][2] * Math.sin(a) * 0.9]; hoop(k + i * 7, 6, p, d, i === A5 - 1 ? 0.05 : 0.12 - i * 0.008); p = [p[0] + d[0] * 0.25 * (0.4 + 0.6 * up), Math.max(0.04, p[1] + d[1] * 0.25), p[2] + d[2] * 0.25 * (0.4 + 0.6 * up)]; } });
    // Two eyes and a mouth on the side that looks into the city.
    const c1 = C[11], d1 = D[11], e0 = [Math.cos(face), 0, -Math.sin(face)], sx = [Math.sin(face), 0, Math.cos(face)];
    [[0.07, 0.1, 0.05, 0.07], [0.07, -0.1, 0.05, 0.07], [-0.09, 0, 0.12, 0.028]].forEach(([y, q, rw, rh], i) => { const at = (u: number, v: number) => [0, 1, 2].map((n) => c1[n] + e0[n] * 0.285 * (0.45 + 0.55 * up) + sx[n] * (q + u) + d1[n] * (y + v)); [[rw, -rh], [-rw, -rh], [-rw, rh], [rw, rh]].forEach(([u, v], e) => { const [px, py, pz] = at(u, v); P.setXYZ(eyes + i * 4 + e, px, py, pz); Nn.setXYZ(eyes + i * 4 + e, e0[0], 0, e0[2]); }); });
    P.needsUpdate = Nn.needsUpdate = true;
  };
  step(0);
  Z.k.each.push((dt, d) => { if (dt > 0 && d < 190) step(Math.min(dt, 0.05)); });
}

/** Clarendon: a parade came through here once, most of it. */
const duck: Gate = (Z, h, m) => {
  const x = -12, Y = 0xf4c81e, S = Z.put(x, 0, 0.12 * m).S, B = 0xe8862a;
  S.ball(-0.2, 1.75, 0, 3, 1.8, 2.35, 18, Y, M.GLOSS); S.ball(-2.7, 2.75, 0, 0.95, 0.85, 1, 12, Y, M.GLOSS); S.ball(1.5, 2.6, 0, 1.4, 1.2, 1.5, 14, Y, M.GLOSS); S.ball(1.75, 4.25, 0, 1.45, 1.4, 1.4, 16, Y, M.GLOSS); S.ball(3.2, 4.02, 0, 0.72, 0.17, 0.62, 12, B, M.GLOSS); S.ball(3.1, 3.82, 0, 0.55, 0.14, 0.5, 10, 0xd97420, M.GLOSS);
  for (const s of [1, -1]) { S.ball(-0.6, 2.15, s * 2.15, 1.55, 1, 0.42, 12, 0xeabb12, M.GLOSS); S.ball(2.75, 4.72, s * 0.72, 0.17, 0.27, 0.17, 9, 0x1c1a18, M.GLOSS); S.ball(2.87, 4.82, s * 0.76, 0.055, 0.08, 0.05, 6, WHITE, M.LIT); }
  Z.bump(-2.6, 2.4, -2, 2, 0, 3.3);
  // Lines to blocks of concrete, and to whoever happened to stand there.
  const rope = (p: number[], u: number, w: number, y: number) => { const g = Z.under(u, w) - Z.under(x, 0), c = Math.cos(0.12 * m), s = Math.sin(0.12 * m), a = u - x, b = Z.z(u, w) - Z.z(x, 0), q = [a * c - b * s, g + y, a * s + b * c]; S.beam(p, q, 0.03, 0xe9d9a8); };
  const L: [number[], number, number, number][] = [[[1.6, 3.2, 1.35], -6.6, h - 1.5, 0.34], [[1.6, 3.2, -1.35], -6.4, -h + 1.5, 1.12], [[-2, 2.6, 1.6], -18.4, h - 1.3, 1.12], [[-2, 2.6, -1.6], -18.2, -h + 1.4, 0.34]];
  for (const [p, u, w, y] of L) rope(p, u, w, y); for (const [, u, w, y] of L) if (y < 1) { Z.put(u, w).S.box(0, 0.2, 0, 0.7, 0.42, 0.7, CONC, M.CONCRETE, 'b'); Z.bump(-0.35, 0.35, -0.35, 0.35, 0, 0.42); } else looks(Z, u, w, x, 0, 'lean');
  looks(Z, -5.6, m * 0.8, x, 0, 'stand'); looks(Z, -5.9, m * 1.9, x, 0, 'phone'); looks(Z, -6.2, -m * 0.9, x, 0, 'point', { folk: folk(Z, 0x3f5f86, 0x55606a) });
  Z.easel(-4.2, -m * (h - 2.6), A.card(['PARADE', 'delayed by width'], '#efe6cf'), { a: 0.2 * m, w: 0.95, h: 1.15 }); for (let i = 0; i < 26; i++) { const q = Z.put(Z.rnd(-20, -3), Z.rnd(-h + 0.6, h - 0.6), Z.rnd(0, 6)).S; q.quad([-0.05, 0.03, 0.03], [0.05, 0.03, 0.03], [0.05, 0.03, -0.03], [-0.05, 0.03, -0.03], [0xc9352f, 0x2f7fb0, 0x3f9a62, 0xf0b32c][i % 4]); }
  Z.flags(-22, -h + 0.4, h - 0.4, 4); Z.tower(-24, m * (h - 1), 0, 6);
};

/** Marine Drive: the water main broke, and somebody saw an opportunity. */
const marina: Gate = (Z, h, m) => {
  const x = -12.5, l = 12, w = Math.min(7, h * 2 - 6), S = Z.put(x, 0).S;
  S.quad([-l / 2, 0.3, w / 2], [l / 2, 0.3, w / 2], [l / 2, 0.3, -w / 2], [-l / 2, 0.3, -w / 2], 0x3f8398, M.POOL);
  for (const s of [1, -1]) { S.box(0, 0.24, s * w / 2, l + 0.3, 0.5, 0.3, WOOD, M.BOARDS, 'b'); S.box(s * l / 2, 0.24, 0, 0.3, 0.5, w, WOOD, M.BOARDS, 'b'); Z.bump(-l / 2 - 0.15, l / 2 + 0.15, s * w / 2 - 0.15, s * w / 2 + 0.15, 0, 0.5).bump(s * l / 2 - 0.15, s * l / 2 + 0.15, -w / 2, w / 2, 0, 0.5); }
  // A jetty across the near end, bollards, and the boat.
  S.box(l / 2 - 1.3, 0.55, 0, 1.4, 0.08, w + 0.8, WOOD, M.BOARDS); Z.bump(l / 2 - 2, l / 2 - 0.6, -w / 2 - 0.4, w / 2 + 0.4, 0, 0.59); for (const s of [1, -1]) { S.cyl(l / 2 - 0.8, s * (w / 2 - 0.6), 0.55, 0.95, 0.1, 0.13, 8, DARK); S.box(l / 2 - 1.9, 0.3, s * (w / 2 - 0.4), 0.14, 0.7, 0.14, 0x8a6a48); }
  const T = new Tilt(Z.put(x - 0.9, m * 0.1, 0.72 * m).S, [0, 0.2, 0], 0.015, 0.035), X = [-3.1, -1.6, 0, 1.6, 2.7, 3.5], H = [0.92, 1.12, 1.16, 0.92, 0.5, 0.03], D = [0.78, 0.74, 0.74, 0.8, 0.9, 1];
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const p = (k: number, y: number, f: number) => [X[k], y, s * H[k] * f], a = p(i, -0.35, 0.55), b = p(i + 1, -0.35, 0.5), c = p(i + 1, D[i + 1], 1), d = p(i, D[i], 1); if (s > 0) T.quad(a, b, c, d, 0xf3f1ea, M.GLOSS); else T.quad(b, a, d, c, 0xf3f1ea, M.GLOSS); const e = (k: number, y: number) => [X[k], y, s * (H[k] + 0.012)]; if (s > 0) T.quad(e(i, D[i] - 0.2), e(i + 1, D[i + 1] - 0.2), e(i + 1, D[i + 1] - 0.08), e(i, D[i] - 0.08), 0x2f5f8c); else T.quad(e(i + 1, D[i + 1] - 0.2), e(i, D[i] - 0.2), e(i, D[i] - 0.08), e(i + 1, D[i + 1] - 0.08), 0x2f5f8c); T.quad([X[i], D[i], 0], [X[i], D[i], s * H[i]], [X[i + 1], D[i + 1], s * H[i + 1]], [X[i + 1], D[i + 1], 0], 0xc79a63, M.BOARDS, true); }
  T.quad([-3.1, -0.35, 0.5], [-3.1, -0.35, -0.5], [-3.1, 0.78, -0.92], [-3.1, 0.78, 0.92], 0xf3f1ea, M.GLOSS, true).box(0.7, 1, 0, 1.8, 0.42, 1.3, 0xf3f1ea, M.GLOSS).box(0.7, 1.03, 0, 1.3, 0.18, 1.32, 0x26323a, M.GLASS).tube([[0.9, 0.8, 0], [0.9, 8.4, 0]], [0.06, 0.045], 7, 0xc4c8ca).tube([[0.85, 1.55, 0], [-2.5, 1.6, 0]], [0.05, 0.045], 6, 0xc4c8ca).tube([[0.8, 1.72, 0], [-0.8, 1.78, 0.02], [-2.4, 1.74, 0]], [0.17, 0.15, 0.09], 8, 0x2f5f8c, M.FABRIC);
  for (const p of [[3.4, 1, 0], [-3, 0.8, 0], [0.9, 0.9, 1.05], [0.9, 0.9, -1.05]]) T.tube([[0.9, 8.3, 0], p], [0.012, 0.012], 4, 0x8e969b); T.quad([0.9, 8.4, 0], [0.4, 8.3, 0], [0.4, 8.1, 0], [0.9, 8.05, 0], 0xc9352f, 0, true); Z.bump(-3, 3.2, -1, 1, 0, 1.3);
  // Somebody has already bought a rod.
  Z.man(x + l / 2 + 1.1, -m * (w / 2 - 1.2), Math.PI, 'stand', { folk: folk(Z, 0x6b7f5a, 0x4a4338, 1) }); const R = Z.put(x + l / 2 + 0.7, -m * (w / 2 - 1.2)).S; R.beam([0.1, 1.05, 0.1 * m], [-2.6, 2.4, 0.3 * m], 0.025, 0x3a2f28); R.beam([-2.6, 2.4, 0.3 * m], [-3, 0.32, 0.34 * m], 0.008, WHITE);
  const P = Z.put(-4.6, m * (w / 2 + 0.5)).S; P.box(0, 0.8, 0, 0.09, 1.6, 0.09, WHITE, 0, 'b'); P.tube(Array.from({ length: 13 }, (_, i) => [0.07, 1.25 + 0.27 * Math.cos((i / 12) * Math.PI * 2), 0.27 * Math.sin((i / 12) * Math.PI * 2)]), Array(13).fill(0.06), 6, 0xe0572a, 0, false);
  Z.easel(-4, -m * (h - 2.4), A.plate(['SLIPS FOR RENT', 'one', 'taken'], '#2f5f8c', '#f3f1ea'), { a: 0.2 * m, w: 0.95, h: 1.15 }); looks(Z, -5.2, m * 1.2, x, 0, 'lean'); looks(Z, -5, m * 2.4, x, 0, 'point'); Z.compressor(-21, m * (h - 1.6), 1.4); Z.pipes(-21, -m * (h - 1.6), { n: 2, l: 5, r: 0.3, color: 0x2f6fa8 }); Z.tower(-24, m * 0.5, 0, 6);
};

/** Belmont: the drill for the deep tunnel. It should be a hundred metres farther down. */
const drill: Gate = (Z, h, m) => {
  const x = -13, r = 2.75; Z.drape(-27, -5, -h + 1, h - 1, DIRT, 0, 0.03); sinkhole(Z, x + 0.6, 0, 4.2, 4.3);
  const T = new Tilt(Z.put(x + 1, 0, 0.12 * m).S, [0, 0.25, 0], 0.46, 0), B = 0x3c6f9c, W = 0xdfe3e4, ring = (x0: number, x1: number, a: number, b: number, k: number, code = 0) => T.tube([[x0, 0, 0], [x1, 0, 0]], [a, b], 22, k, code, false);
  ring(-5, 1.9, r - 0.08, r - 0.08, W); ring(1.5, 2.4, r, r, B); ring(0.2, 0.5, r - 0.02, r - 0.02, 0xf0b32c); ring(-1.6, -1.3, r - 0.02, r - 0.02, 0x9aa0a3); ring(2.4, 2.75, r, r - 0.35, 0x8b8f92); T.tube([[2.7, 0, 0], [2.76, 0, 0]], [r - 0.35, r - 0.35], 22, 0x5a5047);
  // Its face: arms with cutters, openings for the muck, a hub.
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, c = Math.cos(a), s = Math.sin(a); T.tube([[2.86, c * 0.4, s * 0.4], [2.86, c * (r - 0.4), s * (r - 0.4)]], [0.2, 0.24], 6, i % 2 ? B : 0x8b8f92); for (const k of [0.95, 1.6, 2.15]) T.tube([[2.94, c * k, s * k], [3.12, c * k, s * k]], [0.2, 0.16], 9, 0x33373b); }
  T.tube([[2.76, 0, 0], [3.15, 0, 0]], [0.55, 0.4], 12, 0xf0b32c); Z.put(x + 1, 0, 0.12 * m).bump(-3.4, 3.4, -r, r, 0, 3.4);
  for (const [u, w, q] of [[4.7, 3.9, 0.9], [5, -3.8, 1.1], [2, 4.9, 1.5], [1.1, -5, 1.4]]) Z.heap(x + u, w * m, q, DIRT, q * 0.6);
  // They have a map with them.
  Z.table(-5.4, m * 3, Math.PI / 2 + 0.1); const t = Z.put(-5.4, m * 3, Math.PI / 2 + 0.1); t.face(1.5, 0.66, (c, a, b) => { c.fillStyle = '#e9e2cf'; c.fillRect(0, 0, a, b); c.strokeStyle = '#8ea0a8'; c.lineWidth = 1; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo((a * i) / 12, 0); c.lineTo((a * i) / 12, b); c.moveTo(0, (b * i) / 12); c.lineTo(a, (b * i) / 12); c.stroke(); } c.strokeStyle = '#c9352f'; c.lineWidth = b * 0.05; c.beginPath(); c.moveTo(a * 0.1, b * 0.9); c.quadraticCurveTo(a * 0.5, b * 0.8, a * 0.55, b * 0.4); c.quadraticCurveTo(a * 0.6, b * 0.1, a * 0.92, b * 0.2); c.stroke(); }, 0, 0.775, 0, 0, { lean: Math.PI / 2, px: 90 });
  looks(Z, -4.4, m * 3.1, -5.4, m * 3, 'work'); looks(Z, -5.6, m * 4.3, -5.4, m * 3, 'point'); looks(Z, -5.5, m * 1.6, x, 0, 'phone'); looks(Z, -5, -m * 1.4, x, 0, 'lean'); Z.shovel(-4.7, -m * 1.8);
  Z.board(-3, -m * (h - 1.8), 0.1 * m, A.message(['DEEP TUNNEL', 'LESS DEEP', 'HERE'])); Z.sign(-2.4, m * (h - 2), A.project('Belmont Ave', 'Deep tunnel, phase 2 of 9', A.DATES[4]), { w: 3, h: 2, y: 2.3 }); Z.tower(-23, m * (h - 1.2), 0.1, 7); Z.trailer(-23, -m * (h - 3.6), 0, { text: A.plate(['SITE OFFICE', 'please come up']) });
};

/** Ashland: while digging they came upon the last crew's excavator. */
const second: Gate = (Z, h, m) => {
  Z.drape(-28, -4, -h + 0.6, h - 0.6, DIRT, 0, 0.035); Z.excavator(-9.4, -m * 3.4, 0, { turn: 0.12 * m, dig: 0.1 });
  const x = -14.5, z = m * 3.4, T = new Tilt(Z.put(x, z, 0.35 * m).S, [0, -0.75, 0], 0.16, 0.34 * m), K = 0xa86a2b, R = 0x7a4a30;
  T.box(-0.55, 1.45, 0, 2.7, 0.95, 2.3, K).box(-1.75, 1.42, 0, 0.5, 0.85, 2.3, R).box(0.35, 2.05, -0.7, 1.35, 1.6, 0.95, R).box(0.37, 2.25, -0.7, 1.38, 0.9, 0.98, 0x2a2f31, M.GLASS).box(0.35, 2.88, -0.7, 1.45, 0.08, 1.02, K).tube([[0.9, 1.6, 0.25], [2.3, 3.3, 0.25], [3.4, 3.7, 0.25]], [0.24, 0.22, 0.18], 4, K).tube([[3.4, 3.7, 0.25], [5, 2, 0.25]], [0.17, 0.13], 4, R).box(5, 1.75, 0.25, 0.7, 0.6, 0.9, 0x54504a); for (const s of [1, -1]) T.box(0, 0.62, s * 1.05, 3.2, 0.7, 0.55, 0x3d3530);
  Z.bump(-2.1, 1.4, -1.3, 1.3, 0, 2.2); for (const [u, w, r] of [[2.6, 1.6, 1.3], [-0.5, 2.4, 1.7], [-2.6, -1.4, 1.6], [1.4, -2.2, 1.1]]) Z.heap(x + u, z + w * m, r, DIRT, r * 0.62);
  Z.easel(-4.4, m * 1.2, A.card(['FOUND', 'one excavator', 'answers to Dale'], '#efe6cf'), { a: 0.1 * m, w: 0.95, h: 1.15 }); looks(Z, -9.6, m * 1.7, x, z, 'point'); looks(Z, -9, m * 3.4, x, z, 'lean'); Z.shovel(-8.6, m * 3.8); looks(Z, -10, m * 5.4, x, z, 'lean'); looks(Z, -5, -m * 0.6, -9, -m * 3, 'phone');
  Z.sign(-2.4, -m * (h - 2.1), A.project('Ashland Ave', 'Excavator recovery', A.DATES[1]), { w: 3, h: 2, y: 2.3 }); Z.board(-3, m * (h - 2), -0.1 * m, A.message(['DAYS WITHOUT', 'A SURPRISE', '0'])); Z.tower(-22, -m * (h - 1.4), 0.1, 7); Z.pipes(-20, -m * 2, { n: 3, l: 5, r: 0.4 }); Z.toilet(-6, -m * (h - 0.9), 0);
};

/** Wells: they dug, and there it was. */
const well: Gate = (Z, h, m) => {
  const x = -7.4, S = (Z.drape(-24, -3, -h + 0.4, h - 0.4, DIRT, 0, 0.035), Z.put(x, 0, 0.3)).S;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const a = ((i + (r % 2) * 0.5) / 13) * Math.PI * 2, b = a + 0.44, y = r * 0.3, k = [0x9a948a, 0xa8a196, 0x8b857b][(i * 5 + r) % 3], p = (t: number, q: number, u: number) => [Math.cos(t) * q, u, Math.sin(t) * q]; S.quad(p(b, 1.12, y), p(a, 1.12, y), p(a, 1.1, y + 0.29), p(b, 1.1, y + 0.29), k, M.ROCK); S.quad(p(a, 0.82, y), p(b, 0.82, y), p(b, 0.82, y + 0.29), p(a, 0.82, y + 0.29), 0x4a4640); if (r === 2) S.quad(p(b, 1.14, 0.9), p(a, 1.14, 0.9), p(a, 0.8, 0.9), p(b, 0.8, 0.9), 0xb5aea1, M.ROCK); }
  S.cyl(0, 0, 0.42, 0.44, 0.83, 0.83, 13, 0x1d2b30, M.POOL); for (const s of [1, -1]) { S.box(0, 1.5, s * 1, 0.13, 2.1, 0.13, 0x6f4a33, 0, 'b'); S.quad([-0.85, 2.35, s * -1.35], [-0.85, 2.35, 1.35 * s], [0, 2.95, 1.35 * s], [0, 2.95, -1.35 * s], 0x7a5238, M.SHINGLE, true); S.quad([0.85, 2.35, s * 1.35], [0.85, 2.35, -1.35 * s], [0, 2.95, -1.35 * s], [0, 2.95, 1.35 * s], 0x7a5238, M.SHINGLE, true); }
  S.beam([0, 1.95, -1.15], [0, 1.95, 1.35], 0.1, 0x8a6a48); S.beam([0, 1.95, 1.35], [0, 1.65, 1.35], 0.045, STEEL); S.beam([0, 1.95, 0.2], [0, 1.35, 0.2], 0.02, 0xe9d9a8); S.cyl(0, 0.2, 1.05, 1.36, 0.13, 0.17, 9, 0x8a6a48, 0, false); Z.p.post(x, Z.z(x, 0), 1.12, Z.under(x, 0), Z.under(x, 0) + 0.92);
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 1.4 + (i % 4) * 0.25; S.cyl(Math.cos(a) * r, Math.sin(a) * r, 0.04, 0.05, 0.045, 0.045, 6, i % 3 ? 0xb9773f : 0xc4c8ca); }
  looks(Z, x + 1.5, m * 2.1, x, 0, 'toss', { folk: folk(Z, 0x7a5a6b, 0x3d5a80) }); looks(Z, x + 0.9, -m * 2.2, x, 0, 'lean'); Z.shovel(x + 1.2, -m * 2.6); looks(Z, x - 1.2, m * 2.4, x, 0, 'lean'); Z.shovel(x - 1, m * 2.8); looks(Z, x - 1.5, -m * 1.9, x, 0, 'point');
  Z.easel(-3.6, m * (h - 2.6), A.card(['WISHES', '2 per person', 'none granted yet'], '#efe6cf'), { a: 0.2 * m, w: 0.95, h: 1.15 }); Z.heap(-15, m * (h - 2.4), 1.9); Z.heap(-14, -m * (h - 2), 1.5); Z.excavator(-20, -m * 0.8, 0.1, { turn: 0.3 * m, dig: 0 }); Z.tower(-23, m * (h - 1), 0.1, 6); Z.sign(-1.8, -m * (h - 0.9), A.diamond(['WELL', 'AHEAD', 'WELL, WELL'])); Z.compressor(-11.5, -m * (h - 1.5), 1.4);
};

/** LaSalle, where the banks are. */
const money: Gate = (Z, h, m) => {
  Z.drape(-27, -4, -h + 0.6, h - 0.6, DIRT, 0, 0.035); const x = -9.5; Z.pit(x, 0, 6.4, 3.6);
  const bill = (u: number, w: number, y: number, a: number) => { const S = Z.put(u, w, a).S; S.quad([-0.09, y, 0.04], [0.09, y + 0.01, 0.04], [0.09, y, -0.04], [-0.09, y + 0.01, -0.04], 0x7f9a72, 0, true); };
  for (let i = 0; i < 46; i++) bill(x + Z.rnd(-2.9, 2.9), Z.rnd(-1.5, 1.5), 0.075 + (i % 5) * 0.006, Z.rnd(0, 6)); for (let i = 0; i < 16; i++) bill(x + Z.rnd(1, 5.4), Z.rnd(-3.4, 3.4), 0.05, Z.rnd(0, 6)); for (let i = 0; i < 6; i++) bill(x + Z.rnd(1, 3.6), Z.rnd(-1.4, 1.4), Z.rnd(0.9, 2.1), Z.rnd(0, 6));
  const sack = (u: number, w: number, k: number) => { const S = Z.put(u, w, k).S; S.ball(0, 0.3, 0, 0.34, 0.34, 0.3, 9, 0xc9b27e); S.cyl(0, 0, 0.58, 0.74, 0.09, 0.15, 8, 0xb99f68); Z.face(0.28, 0.28, (c, a, b) => { c.clearRect(0, 0, a, b); c.fillStyle = '#2f5b43'; c.font = `800 ${b}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', a / 2, b * 0.54); }, 0.345, 0.3, 0, 0, { key: '$', cut: true, px: 120 }); };
  for (const [u, w, k] of [[-5.2, 2.6, 0.2], [-5.5, 3.3, -0.3], [-6.2, 2.9, 0.5], [-5.1, 4, 0.1], [-6, 3.7, 0]]) sack(u, w * m, k * m);
  looks(Z, -5.4, m * 1.2, x, 0, 'toss', { folk: folk(Z, 0xe6e2d8, 0x33373b) }); looks(Z, -5.7, -m * 0.6, x, 0, 'toss', { folk: folk(Z, 0x8fa6bb, 0x2b2d31) }); Z.table(-6.4, -m * (h - 3.6), 0.05); Z.man(-7.1, -m * (h - 3.6), 0.05, 'sit', { folk: folk(Z, 0xe6e2d8, 0x33373b), solid: false }); { const S = Z.put(-6.4, -m * (h - 3.6)).S; S.box(0, 0.86, 0.3, 0.24, 0.2, 0.3, 0xf3f1ea); S.box(0, 0.8, -0.35, 0.3, 0.06, 0.22, 0x3a3d41); }
  looks(Z, x + 0.5, m * 3.2, x, 0, 'lean'); Z.shovel(x + 0.8, m * 3.6); looks(Z, x - 0.9, m * 3.3, x, 0, 'lean'); looks(Z, x - 2, -m * 3.2, x, 0, 'work'); Z.shovel(x - 1.7, -m * 2.9);
  Z.easel(-4, -m * 2, A.plate(['DEPOSITS', 'no withdrawals'], '#1d6b47', '#f3f1ea'), { a: -0.1 * m, w: 0.95, h: 1.15 }); Z.sign(-2.4, m * (h - 2.1), A.project('LaSalle Dr', 'Budget, phase 2 of 9', A.DATES[3]), { w: 3, h: 2, y: 2.3 }); Z.board(-3, -m * (h - 1.8), 0.1 * m, A.message(['TOTAL COST', 'STILL', 'COUNTING'])); Z.excavator(-20, m * 1.5, 0, { turn: 0.3 * m }); Z.truck(-18, -m * (h - 2.2), Math.PI, { box: 0x3f5f4c, color: 0x3f5f4c, text: A.banner('ARMORED, FOR NOW', '#3f5f4c', '#e9dfc4') }); Z.tower(-24, m * (h - 1.2), 0.1, 7);
};

/** Milwaukee Avenue runs at an angle to everything. They are looking into it. */
const straight: Gate = (Z, h, m) => {
  const p = Z.p.frame(), S = Z.k.S, skew = Z.skew;
  // The line the street should follow, in pink chalk, and the one it does follow.
  const chalk = (z0: number, along: number, k: number) => { for (let i = 0; i < 24; i++) { const f = (x: number) => { const w = z0 + along * -x; return [x, p.under(x, w) + 0.05, w]; }, a = f(-3 - i), b = f(-3.7 - i); S.quad([a[0], a[1], a[2] + 0.06], [a[0], a[1], a[2] - 0.06], [b[0], b[1], b[2] - 0.06], [b[0], b[1], b[2] + 0.06], k, 0, true); } }; chalk(-m * 2, 0, 0xe25a8c); chalk(m * 1.2, skew, 0xf3f1ea);
  // A ruler as long as the job.
  { const T = Z.put(-9.5, -m * (h - 3.2)).S; T.box(0, 0.62, 0, 9, 0.5, 0.05, 0xe0c07a); for (const s of [-3, 0, 3]) { T.beam([s, 0, 0.35], [s, 0.6, 0], 0.07, WOOD); T.beam([s, 0, -0.35], [s, 0.6, 0], 0.07, WOOD); } for (const s of [1, -1]) for (let i = 0; i <= 36; i++) T.box(-4.5 + i * 0.25, 0.86 - (i % 4 ? 0.05 : 0.09), s * 0.028, 0.018, i % 4 ? 0.1 : 0.18, 0.006, 0x3a2a20); Z.bump(-4.5, 4.5, -0.2, 0.2, 0, 0.88); }
  const legs = (x: number, z: number, a: number) => { const T = Z.put(x, z, a).S; for (let i = 0; i < 3; i++) T.beam([Math.cos(i * 2.1) * 0.42, 0, Math.sin(i * 2.1) * 0.42], [0, 1.25, 0], 0.035, 0xe5a51d); T.box(0, 1.4, 0, 0.2, 0.26, 0.2, YELLOW); T.cylZ(0, 1.42, 0, 0.05, 0.3, 7, DARK); Z.p.post(x, Z.z(x, z), 0.25, Z.under(x, z), Z.under(x, z) + 1.5); };
  legs(-4.8, m * 0.4, 0); Z.man(-4.1, m * 0.4, Math.PI, 'work'); legs(-6.4, m * (h - 3.4), 0.3); Z.man(-5.7, m * (h - 3.3), Math.PI, 'phone');
  { const T = Z.put(-20, m * 0.4).S; for (let i = 0; i < 8; i++) T.box(0, 0.16 + i * 0.32, 0, 0.05, 0.32, 0.12, i % 2 ? 0xc9352f : WHITE); Z.man(-20.1, m * 0.8, 0, 'stand'); }
  Z.easel(-2.6, m * 2.6, (c, a, b) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, a, b); c.lineWidth = b * 0.05; c.lineCap = 'round'; c.strokeStyle = '#33414f'; c.beginPath(); c.moveTo(a * 0.14, b * 0.8); c.lineTo(a * 0.42, b * 0.3); c.stroke(); c.strokeStyle = '#e25a8c'; c.beginPath(); c.moveTo(a * 0.74, b * 0.8); c.lineTo(a * 0.74, b * 0.3); c.stroke(); A.lines(c, ['NOW'], a * 0.27, b * 0.06, a * 0.36, b * 0.14, '#33414f'); A.lines(c, ['SOON'], a * 0.74, b * 0.06, a * 0.36, b * 0.14, '#33414f'); }, { a: 0.1, w: 1, h: 1.2 });
  Z.roller(-14, m * (h - 2.6), 0.04); Z.man(-11.5, m * (h - 4.6), 0.3, 'lean'); Z.truck(-22, m * (h - 2.2), Math.PI, { color: 0xc8452f, box: 0x5d5f63 }); Z.sign(-2.2, m * (h - 2), A.project('Milwaukee Ave', 'Straightening, phase 1', A.DATES[5]), { w: 3, h: 2, y: 2.3 }); Z.tower(-24, -m * (h - 1.4), 0, 7);
};

/** Fullerton is full. */
const full: Gate = (Z, h, m) => {
  const L = Math.max(1, Math.floor((h * 2 - 1.4) / 3.6)), d = (h * 2 - 1) / L; Z.drape(-32, -3, -h, h, DIRT, 0, 0.025);
  for (let r = 0; r < 3; r++) for (let i = 0; i < L; i++) { const x = -9.4 - r * 6.8, z = m * (-h + 0.5 + d * (i + 0.5)), k = (r * 2 + i * 3) % 5; if (k === 0) Z.roller(x, z, Z.rnd(-0.06, 0.06)); else if (k === 1) Z.truck(x, z, Math.PI / 2 + Z.rnd(-0.04, 0.04), { color: 0xc8452f, box: 0x5d5f63 }); else if (k === 2) { Z.compressor(x + 1.3, z, 0.05); Z.compressor(x - 1.6, z, 0.02); } else Z.excavator(x - 0.6, z, Z.rnd(-0.05, 0.05), { color: k === 3 ? YELLOW : 0xd9572b, dig: 0, turn: Z.rnd(-0.12, 0.12) }); }
  Z.sign(-2, -m * (h - 2), A.plate(['LOT FULL', 'other hole available'], '#c9352f', '#f3f1ea'), { w: 1.8, h: 0.86, y: 2.9 }); Z.man(-3.4, m * 1.5, 0.2 * m, 'lean'); Z.man(-3.6, m * 2.6, -0.1 * m, 'phone'); Z.board(-2.4, m * (h - 1.8), -0.1 * m, A.message(['FULL', 'TRY 7 AM', 'YESTERDAY'])); Z.tower(-2.6, -m * (h - 4.2), 0, 6);
};

/** Goose Island and around it: where all the cones come from. */
const cones: Gate = (Z, h, m) => {
  const nx = 6, nz = Math.min(15, Math.max(5, Math.floor((h * 2 - 7) / 0.62))), stack = (x: number, z: number, n: number) => { const S = Z.put(x, z).S; S.box(0, 0.02, 0, 0.36, 0.04, 0.36, 0x1f2022, 0, 'b'); for (let i = 0; i < n; i++) { const y = 0.04 + i * 0.125, e = i === n - 1; S.cyl(0, 0, y, y + (e ? 0.3 : 0.125), 0.15, e ? 0.09 : 0.118, 6, e || i % 2 ? 0xf0661c : WHITE, 0, false); if (e) { S.cyl(0, 0, y + 0.3, y + 0.46, 0.09, 0.065, 6, WHITE, 0, false); S.cyl(0, 0, y + 0.46, y + 0.7, 0.065, 0.03, 6, 0xf0661c); } } };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if ((i * 7 + j * 5) % 11 === 0) continue; const edge = Math.min(i, nx - 1 - i, j, nz - 1 - j); stack(-7 - i * 0.66 + Z.rnd(-0.05, 0.05), m * (-(nz * 0.62) / 2 + j * 0.62 + Z.rnd(-0.05, 0.05)), 5 + edge * 4 + Math.floor(Z.rnd(0, 5))); }
  const w = (nz * 0.62) / 2 + 0.1; Z.put(-7 - (nx - 1) * 0.33, 0).bump(-nx * 0.33 - 0.1, nx * 0.33 + 0.1, -w, w, 0, 2);
  for (let i = 0; i < 7; i++) Z.cone(-4.6 - Z.rnd(0, 1.2), Z.rnd(-w, w), i % 2 === 0); Z.truck(-15, m * (h - 3), Math.PI, { box: 0xe8e4d8, color: 0xd8702a, text: A.banner('CONES, FRESH DAILY', '#e8e4d8', '#c4530f') }); Z.trailer(-17, -m * (h - 4.4), 0, { text: A.plate(['CONE OFFICE', 'take a number', '*4,117'], '#f3f1ea') });
  Z.sign(-3.4, m * (h - 4.4), A.plate(['STATE CONE RESERVE', 'please do not feed'], '#6b4a2c', '#f3e7cf'), { w: 2.4, h: 1, y: 2.1 }); Z.board(-3, -m * (h - 2), 0.1 * m, A.message(['CONE COUNT', '4,116'])); Z.man(-4.9, m * 1.5, 0, 'phone'); Z.man(-5.2, -m * 1.8, Math.PI * 0.9, 'point'); Z.tower(-12.5, -m * (h - 1.5), 0.1, 7); Z.spool(-13, m * 0.5, 0.8);
};

/** Rush Street and Oak: here even the hole is by appointment. */
export const velvet: Gate = (Z, h, m) => {
  const n = Math.max(4, Math.round((h * 2 - 1) / 1.7)), z0 = m > 0 ? -h + 0.2 : -h + GAP, w = h * 2 - GAP - 0.2, at = (i: number) => z0 + (w * i) / n;
  for (let i = 0; i <= n; i++) { const S = Z.put(0.5, at(i)).S; S.cyl(0, 0, 0, 0.05, 0.19, 0.17, 12, GOLD, M.GLOSS); S.cyl(0, 0, 0.05, 0.98, 0.028, 0.028, 7, GOLD, M.GLOSS); S.ball(0, 1.01, 0, 0.05, 0.05, 0.05, 7, GOLD, M.GLOSS); Z.p.post(0.5, Z.z(0.5, at(i)), 0.12, Z.under(0.5, at(i)), Z.under(0.5, at(i)) + 1); }
  { const p = Z.p.frame(), S = Z.k.S; for (let i = 0; i < n; i++) { if (i === n >> 1) continue; const a = at(i), b = at(i + 1), q = Array.from({ length: 7 }, (_, k) => { const f = k / 6, z = a + (b - a) * f; return [0.5, p.under(0.5, Z.z(0.5, z)) + 0.94 - Math.sin(f * Math.PI) * 0.26, Z.z(0.5, z)]; }); S.tube(q, Array(7).fill(0.028), 6, 0x9b1f35, M.FABRIC, false); } }
  // A red carpet to the exhibit: one cone, by an unknown artist.
  const c = (at(n >> 1) + at((n >> 1) + 1)) / 2; Z.drape(-8.4, 0.6, c - 0.85, c + 0.85, 0x9b1f35, M.FABRIC, 0.045);
  { const S = Z.put(-7.4, c).S; S.box(0, 0.5, 0, 0.62, 1, 0.62, WHITE, 0, 'b'); S.box(0, 1.02, 0, 0.36, 0.04, 0.36, 0x1f2022); for (const [a, b, k] of [[0.04, 0.3, 0xf0661c], [0.3, 0.42, WHITE], [0.42, 0.5, 0xf0661c], [0.5, 0.58, WHITE], [0.58, 0.7, 0xf0661c]] as const) S.cyl(0, 0, 1 + a, 1 + b, 0.14 - a * 0.155, 0.14 - b * 0.155, 10, k, 0, b > 0.69); Z.face(0.5, 0.26, A.plate(['CONE', 'artist unknown'], '#f3f1ea'), 0.32, 0.62, 0, 0, { px: 150 }); Z.bump(-0.31, 0.31, -0.31, 0.31, 0, 1.7); }
  Z.man(0.2, c - m * 1.25, 0.12 * m, 'stand', { folk: folk(Z, 0x1f2022, 0x1f2022), night: true }); looks(Z, -5.6, c + m * 0.4, -7.4, c, 'stand', { folk: folk(Z, 0x7a5a6b, 0x26282b, 128) }); looks(Z, -5.8, c - m * 0.7, -7.4, c, 'point', { folk: folk(Z, 0x33475b, 0x2b2d31) });
  Z.barricade(-1.6, m * -(h - 1.4), 2.2, { lamps: 1 }); Z.barricade(-1.6, m * (h - 2), 2.2, { lamps: 1 }); Z.pit(-14, m * 0.4, 6, 3); Z.excavator(-22, 0, 0.1, { turn: 0.3 * m }); looks(Z, -10.4, m * (h - 1.4), -14, 0, 'lean'); Z.shovel(-10, m * (h - 1)); looks(Z, -10.8, m * (h - 2.6), -14, 0, 'phone'); Z.tower(-18, -m * (h - 1.2), 0, 6);
  for (let i = 0; i < 5; i++) Z.cone(-4 - i * 2.6, -m * (h - 0.9));
};

/** By the name of the street. A street that is closed at both ends has its own thing at one of them, `n` or `s` or `w`. */
/** Addison: the ballpark is at the other end of the street. The crew makes do, and has borrowed the tarp. */
const tarp: Gate = (Z, h, m) => {
  const p = Z.p.frame(), G = Z.k.S, at = (u: number, w: number) => [u, p.under(u, Z.z(u, w)) + 0.035, Z.z(u, w)], X = -3.7, F = -8.8;
  const line = (u: number, w: number, a: number, b: number, k = 0.05) => { const l = Math.hypot(a - u, b - w) || 1, i = (-(b - w) / l) * k, j = ((a - u) / l) * k; G.quad(at(u + i, w + j), at(a + i, b + j), at(a - i, b - j), at(u - i, w - j), 0xf2efe6, 0, true); };
  // Foul lines and the boxes for the batter in chalk, the plate, two bases and a mound.
  const t = Math.min(7.4, h - 0.7); for (const s of [1, -1]) { line(X, 0, X - t, s * t); const a = s * 0.36, b = s * 1.4; line(X + 1, a, X - 0.9, a); line(X + 1, b, X - 0.9, b); line(X + 1, a, X + 1, b); line(X - 0.9, a, X - 0.9, b); const u = t * 0.8; Z.put(X - u, s * u, 0.78).S.box(0, 0.05, 0, 0.42, 0.1, 0.42, WHITE); }
  G.quad(at(X + 0.12, 0.22), at(X + 0.12, -0.22), at(X - 0.12, -0.22), at(X - 0.12, 0.22), WHITE); G.quad(at(X + 0.12, -0.22), at(X + 0.12, 0.22), at(X + 0.34, 0), at(X + 0.34, 0), WHITE, 0, true);
  Z.put(F, 0).S.cyl(0, 0, -0.05, 0.2, 1.5, 0.7, 14, DIRT); Z.put(F, 0).S.box(0, 0.21, 0, 0.13, 0.05, 0.5, WHITE);
  // Whoever happens to be on shift plays.
  looks(Z, F, 0, X, 0, 'pitch', { lift: 0.2 }); Z.man(X - 0.1, m * 0.92, Math.PI + 1.35 * m, 'bat'); Z.man(X + 1.7, 0, Math.PI, 'crouch', { folk: folk(Z, 0x26282b, 0x5d6166, 1) }); looks(Z, X - t * 0.8 + 0.5, m * (t * 0.8 - 0.7), X, 0, 'lean'); looks(Z, X - t * 0.8 + 0.4, -m * (t * 0.8 - 0.6), X, 0, 'phone');
  // The tarp on its pipe, with the end that has come loose, and two who lean on it.
  const R = 0.82, l = h * 2 - 3, x = -14.2, S = Z.put(x, -m * 0.7, 0.03 * m).S; S.cylZ(0, R, 0, R, l, 20, 0xeef0ea, M.FABRIC); S.cylZ(0, R, 0, 0.4, l + 0.5, 14, 0x2b2d30); S.cylZ(0, R, 0, 0.3, l + 0.52, 12, 0x0f0f10);
  S.quad([0.1, 0.05, l / 2 - 0.1], [1.7, 0.04, l / 2 - 0.3], [1.5, 0.04, -l / 2 + 0.4], [0.1, 0.05, -l / 2 + 0.1], 0xe4e7e0, M.FABRIC, true); Z.face(Math.min(6, l * 0.55), 0.5, A.banner('INFIELD TARP, DO NOT UNROLL', '#eef0ea', '#2f5f8c'), R + 0.015, R + 0.12, 0); Z.bump(-R, R, -l / 2, l / 2, 0, R * 1.9);
  looks(Z, x + 1.4, m * 1.8, F, 0, 'cheer'); looks(Z, x + 1.35, -m * 2.6, F, 0, 'clap');
  Z.easel(-2.6, -m * (h - 1.9), A.card(['CREW 0', 'INSPECTORS 0', 'inning 214'], '#efe6cf'), { a: 0.2 * m, w: 0.95, h: 1.15 }); Z.board(-6.4, m * (h - 1.5), 0.12 * m, A.message(A.lights('Addison St', 0)), -m); Z.tower(-18, -m * (h - 1), 0.1, 7); Z.tower(-18, m * (h - 1), -0.1, 7); Z.cooler(-5.6, -m * (h - 1.1), 0.3);
};

/** Logan: the square at the end of it is a circle with a column. Here comes another one, for now with a model of the column. */
const circle: Gate = (Z, h, m) => {
  const x = -13, R = Math.min(6.6, h - 1.1), n = 28, S = Z.put(x, 0).S, P = 0xe4dcca, E = 0x8a7a5c, q = (i: number, r: number) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r];
  for (let i = 0; i < n; i++) { const [a, b] = q(i, R), [u, w] = q(i + 1, R); S.quad([0, 0.035, 0], [u, 0.035, w], [a, 0.035, b], [0, 0.035, 0], TAR); if (i % 2) { const [e, f] = q(i, 4.55), [g, j] = q(i + 0.9, 4.55), [k, l] = q(i + 0.9, 4.42), [o, t] = q(i, 4.42); S.quad([o, 0.045, t], [k, 0.045, l], [g, 0.045, j], [e, 0.045, f], WHITE, 0, true); } }
  S.cyl(0, 0, 0, 0.17, 2.75, 2.7, n, CONC); S.cyl(0, 0, 0.17, 0.21, 2.5, 2.45, n, 0x6f9a4a);
  // Steps, shaft, capital, and an eagle that looks into the city.
  S.box(0, 0.42, 0, 2.1, 0.44, 2.1, P, M.STONE); S.box(0, 0.98, 0, 1.4, 0.7, 1.4, P, M.STONE); S.cyl(0, 0, 1.33, 1.5, 0.56, 0.5, 16, P); S.cyl(0, 0, 1.5, 6.4, 0.43, 0.35, 16, P); S.cyl(0, 0, 6.4, 6.62, 0.36, 0.56, 16, P); S.box(0, 6.7, 0, 1.2, 0.16, 1.2, P); S.cyl(0, 0, 6.78, 6.98, 0.3, 0.26, 12, P);
  S.ball(0, 7.36, 0, 0.23, 0.42, 0.21, 10, E); S.ball(0.07, 7.8, 0, 0.14, 0.15, 0.12, 9, 0xe9e4d6); S.ball(0.22, 7.77, 0, 0.1, 0.045, 0.045, 6, 0xd9a02c); for (const s of [1, -1]) { S.quad([0.02, 7.6, s * 0.16], [-0.06, 8.25, s * 0.72], [-0.12, 7.55, s * 1], [0, 7.02, s * 0.17], E, 0, true); S.quad([-0.06, 8.25, s * 0.72], [-0.1, 8.05, s * 1.12], [-0.13, 7.5, s * 1.12], [-0.12, 7.55, s * 1], 0x6f6048, 0, true); }
  Z.bump(-1.05, 1.05, -1.05, 1.05, 0, 1.33).bump(-0.4, 0.4, -0.4, 0.4, 0, 6.9);
  for (const [a, k] of [[0.55, YELLOW], [0.55 + Math.PI, 0xe8702a]]) Z.roller(x + Math.cos(a) * 4.6, Math.sin(a) * 4.6, Math.atan2(-Math.cos(a) * m, -Math.sin(a) * m), k);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, z = Math.sin(a) * (R + 0.55); if (Math.abs(z) < h - 0.4) Z.drum(x + Math.cos(a) * (R + 0.55), z); }
  for (const [a, w] of [[0, 1.5], [Math.PI / 2, 1.2], [-Math.PI / 2, 1.2]]) Z.sign(x + Math.cos(a) * 2.2, Math.sin(a) * 2.2, A.detour(m > 0 ? 1 : -1, 'KEEP TURNING'), { a: -a, w, h: 0.62, y: 0.95 });
  looks(Z, -5.4, m * 1.5, x, 0, 'point'); looks(Z, -5.7, m * 2.7, x, 0, 'phone', { folk: folk(Z, 0x3f5f86, 0x55606a) }); looks(Z, x - 1.2, -m * (R - 0.6), x, 0, 'lean'); Z.shovel(x - 1, -m * (R - 0.1));
  Z.easel(-4.4, -m * 2.6, A.plate(['COLUMN', 'model, scale 1 : 3', 'as is the budget'], '#f3f1ea'), { a: 0.1 * m, w: 1, h: 1.15 }); Z.board(-3, m * (h - 1.9), 0.1 * m, A.message(A.lights('Logan Blvd', 0)), -m); Z.tower(-22, -m * (h - 1), 0.1, 7); Z.heap(-21, m * (h - 2), 1.4, 0x8c8f92);
};

export const GATES: Record<string, Own> = {
  'Addison St w': { front: 'horses', build: tarp, sign: 0.2 }, 'Logan Blvd w': { front: 'bow', build: circle, sign: 0.3 },
  'Irving Park Rd w': { front: 'bow', build: bus, sign: 0.3 }, 'Clark St n': { front: 'frames', build: streetcar, sign: 0.2 }, 'Western Ave n': { front: 'plastic', build: tubeman, sign: 0.45 }, 'Clarendon Ave n': { front: 'boards', build: duck, sign: 0.3 }, 'Marine Dr n': { front: 'stakes', build: marina, sign: 0.2 }, 'Belmont Ave w': { front: 'jersey', build: drill, sign: 0.2 },
  'Ashland Ave n': { front: 'mixed', build: second }, 'Wells St s': { front: 'boards', build: well, sign: 0.8 }, 'LaSalle Dr s': { front: 'plastic', build: money, sign: 0.24 }, 'Milwaukee Ave w': { front: 'stakes', build: straight, sign: 0.25 }, 'Fullerton Ave w': { front: 'cage', build: full }, 'North Branch St s': { front: 'bow', build: cones },
};
