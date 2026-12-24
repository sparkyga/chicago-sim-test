import * as THREE from 'three';
import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { bake, bakedMaterial, baking, dice, Face, facing, type Lamp, type P3, rod, tone } from '../shows/kit';
import { BACK, CONSOLE, floorAt, FRONT_Y, IN, MID, PASS, PITCH, ROW0, ROWS, seatAt, SLOPE, STAGE } from './plan';
import { vault } from './sky';

const PLASTER = 0xc9a47a, LIGHT = 0xe2c79b, ROSE = 0xb98363, TILE = 0xa5472d, GOLD = 0xd6a441, DEEP = 0x24405a, WINE = 0x7a1a20, AMBER = 0xffb75c;
const TAU = 6.283185;

/** Seat that folds up by itself: back, pan, arms. Faces local +z, the middle of the pan at the origin, floor at 0. */
export function seatShape(open: boolean) {
  const S = new Shape(), red = 0xa3262c, dark = 0x6e1a1e, iron = 0x7a5238, w = 0.235, z0 = -0.3, z1 = -0.2, y = open ? [0.34, 0.8, 0.9, 0.95] : [0.34, 0.83, 0.95], x = open ? [w, w, w * 0.82, w * 0.4] : [w, w, w * 0.55], n = y.length - 1, lean = (v: number) => -(v - 0.34) * 0.1;
  for (let i = 0; i < n; i++) {
    const a = y[i], b = y[i + 1], ta = lean(a), tb = lean(b);
    S.quad([-x[i], a, z1 + ta], [x[i], a, z1 + ta], [x[i + 1], b, z1 + tb], [-x[i + 1], b, z1 + tb], red, M.FABRIC); S.quad([x[i], a, z0 + ta], [-x[i], a, z0 + ta], [-x[i + 1], b, z0 + tb], [x[i + 1], b, z0 + tb], iron);
    S.quad([x[i], a, z1 + ta], [x[i], a, z0 + ta], [x[i + 1], b, z0 + tb], [x[i + 1], b, z1 + tb], dark); S.quad([-x[i], a, z0 + ta], [-x[i], a, z1 + ta], [-x[i + 1], b, z1 + tb], [-x[i + 1], b, z0 + tb], dark);
  }
  S.quad([-x[n], y[n], z1 + lean(y[n])], [x[n], y[n], z1 + lean(y[n])], [x[n], y[n], z0 + lean(y[n])], [-x[n], y[n], z0 + lean(y[n])], dark);
  // The pan: down, or folded up against the back. Hidden sides are left out; there are hundreds of these.
  if (open) { S.box(0, 0.43, 0.03, 0.45, 0.08, 0.46, red, M.FABRIC, 'b'); S.box(0, 0.385, 0.03, 0.44, 0.02, 0.44, iron, 0, 't'); } else S.box(0, 0.58, -0.16, 0.44, 0.42, 0.18, dark, M.FABRIC, 'bl');
  // One arm and standard; the neighbour brings the other.
  S.box(-0.255, 0.64, -0.03, 0.045, 0.035, 0.36, 0x6b4326, 0, 'bl'); S.box(-0.255, 0.32, -0.12, 0.03, 0.62, 0.11, iron, 0, 'tb');
  return S;
}

/** Column with a rope around it. */
function twisted(S: Shape, x: number, z: number, y0: number, y1: number, r: number, h: number) {
  const n = Math.max(8, Math.round((y1 - y0) * 7)), turn = (y1 - y0) * 5.2;
  S.cyl(x, z, y0, y1, r * 0.8, r * 0.8, 8, tone(h, 0.72), 0, false);
  for (const o of [0, Math.PI]) S.tube(Array.from({ length: n + 1 }, (_, i) => { const a = o + (i / n) * turn; return [x + Math.cos(a) * r * 0.55, y0 + ((y1 - y0) * i) / n, z + Math.sin(a) * r * 0.55]; }), Array(n + 1).fill(r * 0.58), 5, h, 0, false);
  S.cyl(x, z, y0 - 0.02, y0 + r * 0.7, r * 1.5, r * 1.25, 10, h); S.cyl(x, z, y1 - r * 0.9, y1, r * 1.0, r * 1.7, 10, h); S.box(x, y1 + 0.03, z, r * 3.5, 0.06, r * 3.5, h);
}

/** Vines: small leaves scattered along a line, with a blossom here and there. */
function vine(T: Shape, pts: P3[], width: number, n: number, r: () => number) {
  const L = [0x2f6b34, 0x3f7f3a, 0x55923f, 0x275a30, 0x6f9f45];
  for (let i = 0; i < n; i++) {
    const f = r() * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), t = f - k, p = [0, 1, 2].map((j) => pts[k][j] + (pts[k + 1][j] - pts[k][j]) * t), w = (0.4 + 0.6 * r()) * width, a = r() * TAU, y = -Math.abs(r() + r() - 1) * w * 2.2 + w * 0.35, x = p[0] + Math.cos(a) * w * 0.5, z = p[2] + Math.sin(a) * w * 0.5;
    const s = 0.05 + r() * 0.055, b = r() * TAU, c = Math.cos(b) * s, d = Math.sin(b) * s, e = (r() - 0.5) * s, blossom = r() < 0.07, h = blossom ? (r() < 0.5 ? 0xd2445e : 0xe88aa0) : L[Math.floor(r() * L.length)];
    T.quad([x - c, p[1] + y - s * 0.7, z - d], [x + d * 0.8, p[1] + y - s * 0.1 + e, z - c * 0.8], [x + c, p[1] + y + s * 0.8, z + d], [x - d * 0.8, p[1] + y - s * 0.1 - e, z + c * 0.8], h);
  }
}

/** The auditorium: a courtyard at night with rows of seats in it. Gives its meshes at the end; `dim` is the house
 *  light, `organ` the lamps among the pipes. It is a lot of plaster, so it stops for breath between the parts: see `Slow` in the kit. */
export function* auditorium(B: Builder, dim: { value: number }, organ: { value: number }) {
  const S = B.draw, T = B.thin, lamps: Lamp[] = [], r = dice(41);
  const lamp = (x: number, y: number, z: number, reach: number, k: number, color = AMBER) => lamps.push({ at: [x, y, z], r: reach, k, color });

  // Floor: concrete under the seats, carpet in the aisles, following the slope.
  const X = [IN.x0, 18.36, 21.92, 22.8, 29.57, 30.45, 34.0, IN.x1], Z = [IN.z0, 2.2, SLOPE[0], ...Array.from({ length: 29 }, (_, i) => SLOPE[0] + ((SLOPE[1] - SLOPE[0]) * (i + 1)) / 29), 31.0, STAGE.z];
  for (let i = 0; i + 1 < Z.length; i++) for (let k = 0; k + 1 < X.length; k++) { const [a, b, x0, x1] = [Z[i], Z[i + 1], X[k], X[k + 1]], seats = (k === 1 || k === 3 || k === 5) && a >= SLOPE[0] - 0.01 && b < 30.3; facing(S, [x0, floorAt(a), a], [x1, floorAt(a), a], [x1, floorAt(b), b], [x0, floorAt(b), b], [0, 1, 0], seats ? 0x4a342c : WINE, seats ? M.CONCRETE : M.FABRIC); }
  for (const x of [21.99, 22.73, 29.64, 30.38]) for (let i = 2; i < Z.length - 3; i++) facing(S, [x - 0.03, floorAt(Z[i]) + 0.006, Z[i]], [x + 0.03, floorAt(Z[i]) + 0.006, Z[i]], [x + 0.03, floorAt(Z[i + 1]) + 0.006, Z[i + 1]], [x - 0.03, floorAt(Z[i + 1]) + 0.006, Z[i + 1]], [0, 1, 0], GOLD, M.FABRIC);
  const w = (x: number, y: number, z: number) => B.world(x, y, z), walk = (z0: number, z1: number) => B.floors.quad(w(IN.x0 - 0.4, floorAt(z0), z0), w(IN.x1, floorAt(z0), z0), w(IN.x1, floorAt(z1), z1), w(IN.x0 - 0.4, floorAt(z1), z1), 0.4, C.PAVED);
  walk(0.1, SLOPE[0]); walk(SLOPE[0], SLOPE[1]); walk(SLOPE[1], STAGE.z + 0.2);
  yield;

  // Side walls. Both are the same composition, mirrored; z counts from the back of the house.
  for (const west of [true, false]) {
    const F = west ? new Face(S, IN.w0, 0, 36.6, 0, -1) : new Face(S, IN.w1, 0, 0, 0, 1), U = (z: number) => (west ? 36.6 - z : z), sx = west ? 1 : -1, wall = west ? IN.w0 : IN.w1;
    const at = (z: number, v: number, d: number): P3 => F.p(U(z), v, d), span = (z0: number, z1: number): [number, number] => (west ? [U(z1), U(z0)] : [U(z0), U(z1)]);
    const zone = (z0: number, z1: number, v0: number, v1: number, d: number, h: number, m = 0, cell = 0.75) => { const [a, b] = span(z0, z1); F.grid(a, v0, b, v1, d, cell, h, m); };
    const bar = (z0: number, z1: number, v0: number, v1: number, d0: number, d1: number, h: number, m = 0) => { const [a, b] = span(z0, z1), n = Math.max(1, Math.round((b - a) / 1.2)); for (let i = 0; i < n; i++) F.bar(a + ((b - a) * i) / n, v0, a + ((b - a) * (i + 1)) / n, v1, d0, d1, h, m, i ? (i < n - 1 ? 'lr' : 'l') : n > 1 ? 'r' : ''); };
    const coping = (z0: number, z1: number, v: number) => { bar(z0, z1, v, v + 0.16, -0.4, 0.12, LIGHT); bar(z0, z1, v - 0.1, v, -0.05, 0.06, LIGHT); };

    // Back corner: on the lobby side the way in, on the other side a door that is not one.
    const [p0, p1] = PASS, rise = 1.75, top = 5.4;
    { const [a, b] = span(IN.z0, 4.4), [h0, h1] = span(p0, p1); F.wall(a, 0, b, top, 0, [{ u0: h0, u1: h1, v0: 0, v1: rise + 0.1, arch: true }], PLASTER, 0, west ? 0.95 : 0.16, ROSE, 0, 0.8); if (!west) { const [q0, q1] = span(p0, p1); F.rect(q0, 0, q1, 3.1, -0.16, 0x5a3a24, M.BOARDS); F.bar((q0 + q1) / 2 - 0.04, 0.6, (q0 + q1) / 2 + 0.04, 2.9, -0.16, -0.12, tone(0x5a3a24, 0.6)); } F.ring((h0 + h1) / 2, rise + 0.1, 1.1, 1.3, 0, 0.09, LIGHT, 0, 0, 0.5, 14); F.bar(h0 - 0.2, BACK - 0.05, h0, rise + 0.1, 0, 0.09, LIGHT); F.bar(h1, BACK - 0.05, h1 + 0.2, rise + 0.1, 0, 0.09, LIGHT); F.bar(h0 - 0.16, 3.22, h1 + 0.16, 3.46, 0, 0.12, 0x2a0d0f); F.bar((h0 + h1) / 2 - 0.34, 3.25, (h0 + h1) / 2 + 0.34, 3.43, 0.12, 0.13, west ? 0xff5a3c : 0x5a2a22, M.SIGN); }
    coping(IN.z0, 4.3, top);
    yield;

    // Round towers with small lit windows and tiled roofs.
    const tower = (z: number, R: number, high: number) => {
      const n = 10, P = (i: number, v: number, q = R): P3 => { const a = -Math.PI / 2 + (Math.PI * i) / n; return at(z + Math.sin(a) * q, v, Math.cos(a) * q); }, y0 = floorAt(z) - 0.1, rows = 9;
      for (let i = 0; i < n; i++) {
        const dir = (() => { const a = -Math.PI / 2 + (Math.PI * (i + 0.5)) / n; return [sx * Math.cos(a), 0, Math.sin(a)]; })();
        for (let k = 0; k < rows; k++) { const v0 = y0 + ((high - y0) * k) / rows, v1 = y0 + ((high - y0) * (k + 1)) / rows; facing(S, P(i, v0), P(i + 1, v0), P(i + 1, v1), P(i, v1), dir, k === 0 ? ROSE : PLASTER, 0); }
        const band = (v0: number, v1: number, q: number, h: number) => { facing(S, P(i, v0, q), P(i + 1, v0, q), P(i + 1, v1, q), P(i, v1, q), dir, h); facing(S, P(i, v0, R), P(i + 1, v0, R), P(i + 1, v0, q), P(i, v0, q), [0, -1, 0], h); facing(S, P(i, v1, R), P(i + 1, v1, R), P(i + 1, v1, q), P(i, v1, q), [0, 1, 0], h); };
        band(3.2, 3.42, R + 0.08, LIGHT); band(high - 0.34, high, R + 0.15, LIGHT); band(high - 0.62, high - 0.5, R + 0.07, LIGHT);
        for (let k = 0; k < 3; k++) { const q0 = (R + 0.38) * (1 - k / 3) + 0.02, q1 = (R + 0.38) * (1 - (k + 1) / 3) + 0.02, v0 = high + (k * 1.5) / 3, v1 = high + ((k + 1) * 1.5) / 3; facing(S, P(i, v0, q0), P(i + 1, v0, q0), P(i + 1, v1, q1), P(i, v1, q1), [dir[0], 0.8, dir[2]], (i + k) % 2 ? TILE : tone(TILE, 0.86), M.SHINGLE); }
        facing(S, P(i, high, R + 0.4), P(i + 1, high, R + 0.4), P(i + 1, high, R * 0.6), P(i, high, R * 0.6), [0, -1, 0], tone(TILE, 0.6));
      }
      const tip = at(z, high + 1.5, 0); S.ball(tip[0], tip[1] + 0.1, tip[2], 0.09, 0.13, 0.09, 7, GOLD);
      for (const [a, v] of [[-0.62, 4.55], [0.62, 4.55], [0, 5.35], [0, 2.0]] as const) { const q = at(z + Math.sin(a) * (R - 0.005), v, Math.cos(a) * (R - 0.005)), g = faceAt(S, q, sx * Math.cos(a), Math.sin(a)); g.ring(0, v + 0.45, 0, 0.17, 0, 0.03, AMBER, M.LIT, 0, 0.5, 6); g.bar(-0.17, v - 0.05, 0.17, v + 0.45, 0, 0.03, AMBER, M.LIT); g.ring(0, v + 0.45, 0.17, 0.25, 0, 0.08, LIGHT, 0, 0, 0.5, 8); for (const e of [-0.25, 0.17]) g.bar(e, v - 0.05, e + 0.08, v + 0.45, 0, 0.08, LIGHT); g.bar(-0.3, v - 0.14, 0.3, v - 0.05, 0, 0.13, LIGHT); g.bar(-0.012, v - 0.05, 0.012, v + 0.6, 0.03, 0.045, 0x3a2418); const o = at(z + Math.sin(a) * (R + 0.55), v + 0.2, Math.cos(a) * (R + 0.55)); if (v > 3) lamp(o[0], o[1], o[2], 3.2, 0.55); }
      B.post(wall, z, R + 0.02, -0.2, 6);
    };
    for (const z of [5.35, 14.75, 24.15]) tower(z, 1.08, 7.0);
    yield;

    // Two loggias between the towers: arches on twisted columns, a garden wall behind, a tiled roof.
    for (const z0 of [6.35, 15.75]) {
      const z1 = z0 + 7.45, n = 3, bay = (z1 - z0) / n, rA = bay / 2 - 0.2;
      zone(z0, z1, floorAt((z0 + z1) / 2) - 0.45, 0.95, 0.0, ROSE, M.STONE, 0.9);
      { const [a, b] = span(z0, z1), holes = Array.from({ length: n }, (_, i) => { const c = U(z0 + bay * (i + 0.5)); return { u0: c - 0.72, u1: c + 0.72, v0: 1.15, v1: 2.0, arch: true }; }); F.wall(a, 0.95, b, 3.2, 0, holes, PLASTER, 0, 0.2, ROSE, 0, 0.62); for (const o of holes) { F.rect(o.u0, o.v0, o.u1, 2.75, -0.2, tone(PLASTER, 0.72)); F.ring((o.u0 + o.u1) / 2, 2.0, 0.72, 0.82, 0, 0.05, LIGHT, 0, 0, 0.5, 12); F.bar(o.u0 - 0.1, 1.05, o.u1 + 0.1, 1.15, 0, 0.12, LIGHT); const q = F.p((o.u0 + o.u1) / 2, 1.15, -0.08); S.tube([[q[0], 1.15, q[2]], [q[0], 1.22, q[2]], [q[0], 1.42, q[2]], [q[0], 1.6, q[2]], [q[0], 1.68, q[2]]], [0.07, 0.05, 0.14, 0.09, 0.12], 9, TILE); vine(T, [[q[0], 1.95, q[2]], [q[0], 1.7, q[2]]], 0.2, 26, r); } }
      bar(z0, z1, 0.9, 1.0, 0, 0.07, LIGHT); bar(z0, z1, 3.08, 3.26, -0.1, 0.22, LIGHT);
      // Upper floor.
      { const [a, b] = span(z0, z1), holes = Array.from({ length: n }, (_, i) => { const c = U(z0 + bay * (i + 0.5)); return { u0: c - rA, u1: c + rA, v0: 3.26, v1: 4.72, arch: true }; }); F.wall(a, 3.26, b, 6.25, 0, holes, PLASTER, 0, 0.24, LIGHT, 0, 0.8); for (const o of holes) F.ring((o.u0 + o.u1) / 2, 4.72, rA, rA + 0.12, 0, 0.06, LIGHT, 0, 0, 0.5, 14);
        F.grid(a, 3.26, b, 6.2, -0.82, 0.85, DEEP); F.rect(a, 3.26, b, 3.9, -0.8, 0x4d6b46); // a painted garden wall with a hedge
        for (let i = 0; i < 9; i++) { const u = a + ((b - a) * (i + 0.5)) / 9; F.poly([[u - 0.09, 3.85], [u + 0.09, 3.85], [u + 0.13, 4.5], [u, 5.2 + (i % 3) * 0.2], [u - 0.13, 4.5]], -0.79, i % 2 ? 0x2c5636 : 0x35653c); }
        for (const [e, q] of [[a, 1], [b, -1]]) facing(S, F.p(e, 3.26, 0), F.p(e, 3.26, -0.82), F.p(e, 6.2, -0.82), F.p(e, 6.2, 0), [0, 0, q * (west ? -1 : 1)], ROSE);
        facing(S, F.p(a, 3.275, 0), F.p(b, 3.275, 0), F.p(b, 3.275, -0.82), F.p(a, 3.275, -0.82), [0, 1, 0], TILE); facing(S, F.p(a, 6.2, 0), F.p(b, 6.2, 0), F.p(b, 6.2, -0.82), F.p(a, 6.2, -0.82), [0, -1, 0], ROSE, M.BOARDS);
        for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n, q = F.p(Math.min(b - 0.13, Math.max(a + 0.13, u)), 0, 0.03); twisted(S, q[0], q[2], 3.3, 4.62, 0.11, LIGHT); }
        for (let i = 0; i < n * 7; i++) { const u = a + ((b - a) * (i + 0.5)) / (n * 7), q = F.p(u, 0, 0.02); S.tube([[q[0], 3.28, q[2]], [q[0], 3.5, q[2]], [q[0], 3.72, q[2]], [q[0], 3.95, q[2]]], [0.035, 0.062, 0.03, 0.045], 6, LIGHT, 0, false); } F.bar(a, 3.95, b, 4.05, -0.07, 0.11, LIGHT);
        for (let i = 0; i < n; i++) { const q = F.p(a + ((b - a) * (i + 0.5)) / n, 0, -0.42); S.cyl(q[0], q[2], 5.12, 5.34, 0.05, 0.085, 6, AMBER, M.LIT); S.cyl(q[0], q[2], 5.34, 5.42, 0.11, 0.02, 6, 0x3a2418); rod(S, [[q[0], 5.4, q[2]], [q[0], 6.2, q[2]]], 0.008, 0x3a2418, 0, 4); lamp(q[0], 5.0, q[2], 2.4, 0.62, 0xffa24a); lamp(q[0] + sx * 1.1, 4.6, q[2], 3.4, 0.34); }
        // Tiled roof that leans toward the house.
        const m = 6; for (let i = 0; i < m; i++) { const p = a + ((b - a) * i) / m, q = a + ((b - a) * (i + 1)) / m; facing(S, F.p(p, 6.22, 0.6), F.p(q, 6.22, 0.6), F.p(q, 6.95, -0.62), F.p(p, 6.95, -0.62), [sx * 0.6, 1, 0], TILE, M.SHINGLE); facing(S, F.p(p, 6.14, 0.6), F.p(q, 6.14, 0.6), F.p(q, 6.22, 0.6), F.p(p, 6.22, 0.6), [sx, 0, 0], tone(TILE, 0.75)); facing(S, F.p(p, 6.14, 0.6), F.p(q, 6.14, 0.6), F.p(q, 6.14, 0), F.p(p, 6.14, 0), [0, -1, 0], tone(PLASTER, 0.7)); }
        for (let i = 0; i < 26; i++) { const u = a + ((b - a) * (i + 0.5)) / 26; const e = F.p(u, 6.25, 0.6), g = F.p(u, 6.96, -0.6); S.beam(e, g, 0.07, i % 2 ? TILE : tone(TILE, 1.12)); facing(S, F.p(u - 0.035, 6.2, 0.605), F.p(u + 0.035, 6.2, 0.605), F.p(u + 0.035, 6.29, 0.605), F.p(u - 0.035, 6.29, 0.605), [sx, 0, 0], tone(TILE, 0.55)); }
        vine(T, [F.p(a + 0.3, 4.06, 0.12), F.p(a + 2.2, 4.06, 0.12)], 0.3, 130, r); vine(T, [F.p(b - 0.12, 6.2, 0.2), F.p(b - 0.14, 5.0, 0.16), F.p(b - 0.1, 3.4, 0.18), F.p(b - 0.2, 2.4, 0.1)], 0.3, 190, r);
      }
      // Torches on the piers below.
      for (let i = 0; i <= n; i++) { const z = z0 + bay * i, q = at(Math.min(z1 - 0.28, Math.max(z0 + 0.28, z)), 2.45, 0.2); S.tube([[q[0] - sx * 0.2, 2.28, q[2]], [q[0], 2.24, q[2]], [q[0], 2.4, q[2]]], [0.016, 0.016, 0.045], 6, 0x3a2418); S.ball(q[0], 2.52, q[2], 0.055, 0.11, 0.055, 7, 0xffc46e, M.LIT); lamp(q[0] + sx * 0.25, 2.62, q[2], 3.3, 0.5); }
      yield;
    }

    // Organ chamber: a tall ogee arch full of gilded pipes.
    const zc = 28.35, W = 2.05, O: [number, number][] = [[1, 3.3], [0.985, 3.85], [0.92, 4.4], [0.78, 4.92], [0.58, 5.35], [0.38, 5.68], [0.23, 6.0], [0.12, 6.35], [0.045, 6.68], [0, 6.95]], hi = 7.55, uc = U(zc);
    zone(25.2, zc - W, -0.05, hi, 0, PLASTER, 0, 0.85); zone(zc + W, STAGE.wall, -0.05, hi, 0, PLASTER, 0, 0.85); zone(zc - W, zc + W, -0.05, 1.5, 0, PLASTER, 0, 0.8); bar(25.2, STAGE.wall, 1.38, 1.56, 0, 0.14, LIGHT); bar(25.2, STAGE.wall, 0.0, 0.5, 0, 0.05, ROSE);
    for (const s of [1, -1]) for (let i = 0; i + 1 < O.length; i++) {
      const [a, ya] = O[i], [b, yb] = O[i + 1], ua = uc + s * a * W, ub = uc + s * b * W, q = (u: number, v: number, d: number) => F.p(u, v, d);
      facing(S, q(ua, ya, 0), q(ub, yb, 0), q(ub, hi, 0), q(ua, hi, 0), [sx, 0, 0], PLASTER); facing(S, q(ua, ya, 0), q(ub, yb, 0), q(ub, yb, -0.75), q(ua, ya, -0.75), [0, -1, -s * (west ? -1 : 1)], ROSE);
      const o = (k: number, v: number): [number, number] => { const l = Math.hypot(b - a, (yb - ya) / W) || 1; return [uc + s * (k + ((yb - ya) / W / l) * 0.09) * W, v + ((a - b) / l) * 0.18]; }, [oa, va] = o(a, ya), [ob, vb] = o(b, yb);
      facing(S, q(ua, ya, 0.13), q(ub, yb, 0.13), q(ob, vb, 0.13), q(oa, va, 0.13), [sx, 0, 0], GOLD, M.GLOSS); facing(S, q(oa, va, 0.13), q(ob, vb, 0.13), q(ob, vb, 0), q(oa, va, 0), [0, 1, s * (west ? -1 : 1)], tone(GOLD, 0.8)); facing(S, q(ua, ya, 0.13), q(ub, yb, 0.13), q(ub, yb, 0), q(ua, ya, 0), [0, -1, 0], tone(GOLD, 0.7));
    }
    for (const s of [1, -1]) { const u = uc + s * W; facing(S, F.p(u, 1.5, 0), F.p(u, 3.3, 0), F.p(u, 3.3, -0.75), F.p(u, 1.5, -0.75), [0, 0, -s * (west ? -1 : 1)], ROSE); F.bar(Math.min(u, u + s * 0.18), 1.56, Math.max(u, u + s * 0.18), 3.3, 0, 0.13, GOLD, M.GLOSS); const q = F.p(uc + s * (W + 0.42), 0, 0.2); twisted(S, q[0], q[2], 1.6, 5.4, 0.15, LIGHT); S.tube([[q[0], 5.5, q[2]], [q[0], 5.6, q[2]], [q[0], 5.85, q[2]], [q[0], 6.05, q[2]]], [0.1, 0.07, 0.17, 0.03], 9, GOLD, M.GLOSS); }
    facing(S, F.p(uc - W, 1.5, 0), F.p(uc + W, 1.5, 0), F.p(uc + W, 1.5, -0.75), F.p(uc - W, 1.5, -0.75), [0, 1, 0], ROSE); F.grid(uc - W, 1.5, uc + W, 7.0, -0.74, 0.7, 0x4a1a22);
    for (let i = 0; i < 17; i++) { const k = (i - 8) / 8, u = uc + k * (W - 0.18), l = 1.9 + 2.9 * (1 - Math.abs(k)) + (i % 2) * 0.28, q = F.p(u, 0, i % 2 ? -0.34 : -0.52), R = 0.075 + 0.05 * (1 - Math.abs(k)); S.tube([[q[0], 1.55, q[2]], [q[0], 1.85, q[2]], [q[0], 1.62 + l, q[2]]], [R * 0.35, R, R], 9, i % 3 ? GOLD : tone(GOLD, 1.12), M.GLOSS); S.box(q[0] + sx * R * 0.96, 1.98, q[2], 0.01, 0.12, R * 1.1, 0x2a1810); S.cyl(q[0], q[2], 1.62 + l - 0.01, 1.62 + l + 0.002, R * 0.86, R * 0.86, 9, 0x2a1810); }
    { const q = F.p(uc, 0, -0.05); lamp(q[0], 2.2, q[2] - 0.9, 3.6, 1.0, 0xff7a4a); lamp(q[0], 2.2, q[2] + 0.9, 3.6, 1.0, 0xff7a4a); lamp(q[0] + sx * 1.6, 1.2, q[2], 5.2, 0.9, 0xffa860); lamp(q[0] - sx * 0.1, 5.2, q[2], 2.6, 0.7, 0xc05a9a); }
    coping(25.2, STAGE.wall, hi); for (let i = 0; i < 5; i++) { const q = at(25.7 + i * 1.62, hi + 0.16, -0.12); S.box(q[0], hi + 0.3, q[2], 0.3, 0.3, 0.3, LIGHT); S.ball(q[0], hi + 0.58, q[2], 0.13, 0.16, 0.13, 8, LIGHT); }
    vine(T, [at(25.35, hi + 0.2, 0.12), at(25.4, 6.4, 0.12), at(25.3, 5.2, 0.1)], 0.34, 150, r); vine(T, [at(0.7, top + 0.15, 0.1), at(4.2, top + 0.15, 0.1)], 0.32, 200, r);
    // What the player bumps into.
    const c0 = west ? IN.x0 - 0.4 : IN.w1 - 0.02, c1 = west ? IN.w0 + 0.02 : IN.x1 + 0.3, solid = (z0: number, z1: number, y0 = -0.2, y1 = 7) => B.block([[c0, z0], [c1, z0], [c1, z1], [c0, z1]], y0, y1);
    if (west) { solid(0.1, p0); solid(p1, STAGE.wall); solid(p0, p1, rise + 1.0); } else solid(0.1, STAGE.wall);
    yield;
  }

  // Back wall with the projection booth in a little gatehouse.
  {
    const F = new Face(S, IN.x0, 0, IN.z0, 1, 0), L = IN.x1 - IN.x0, c = MID - IN.x0, top = 5.4, w0 = 2.7;
    F.grid(0, BACK - 0.1, c - w0, top, 0, 0.85, PLASTER); F.grid(c + w0, BACK - 0.1, L, top, 0, 0.85, PLASTER); F.grid(c - w0, BACK - 0.1, c + w0, 7.3, 0.3, 0.75, PLASTER); for (const s of [1, -1]) F.bar(s > 0 ? c + w0 - 0.02 : c - w0, BACK - 0.1, s > 0 ? c + w0 : c - w0 + 0.02, 7.3, 0, 0.3, PLASTER, 0, 'ftb');
    for (const [a, b] of [[0, c - w0], [c + w0, L]]) { const n = 5; for (let i = 0; i < n; i++) F.bar(a + ((b - a) * i) / n, top, a + ((b - a) * (i + 1)) / n, top + 0.16, -0.2, 0.12, LIGHT, 0, 'lr'); for (let i = 0; i < 3; i++) { const u = a + ((b - a) * (i + 0.5)) / 3; F.ring(u, 2.65, 0.75, 0.87, 0, 0.06, LIGHT, 0, 0, 0.5, 12); F.bar(u - 0.87, BACK, u - 0.75, 2.65, 0, 0.06, LIGHT); F.bar(u + 0.75, BACK, u + 0.87, 2.65, 0, 0.06, LIGHT); F.poly([[u - 0.75, BACK], [u + 0.75, BACK], [u + 0.75, 2.65], ...Array.from({ length: 9 }, (_, k) => [u + Math.cos(((k + 1) / 10) * Math.PI) * 0.75, 2.65 + Math.sin(((k + 1) / 10) * Math.PI) * 0.75]), [u - 0.75, 2.65]], 0.008, tone(PLASTER, 0.72)); const q = F.p(u, 2.55, 0.24); S.tube([[q[0], 2.4, q[2] - 0.22], [q[0], 2.36, q[2]], [q[0], 2.5, q[2]]], [0.016, 0.016, 0.045], 6, 0x3a2418); S.ball(q[0], 2.62, q[2], 0.055, 0.11, 0.055, 7, 0xffc46e, M.LIT); lamp(q[0], 2.75, q[2] + 0.35, 3.8, 0.5); } vine(T, [F.p(a + 0.3, top + 0.1, 0.12), F.p(b - 0.3, top + 0.1, 0.12)], 0.3, 220, r); }
    for (let i = 0; i < 4; i++) F.bar(c - w0 + (i * w0) / 2, 7.3, c - w0 + ((i + 1) * w0) / 2, 7.46, -0.2, 0.42, LIGHT); F.slab([[c - w0 + 0.3, 7.46], [c + w0 - 0.3, 7.46], [c + 0.9, 8.25], [c, 8.6], [c - 0.9, 8.25]], -0.1, 0.34, PLASTER); F.ring(c, 7.95, 0.2, 0.3, 0.34, 0.42, LIGHT, 0, 0, 1, 14); F.disc(c, 7.95, 0.2, 0.37, 14, 0x3a2418);
    // Balcony with three windows; the middle one belongs to the projector.
    F.bar(c - 1.9, 4.75, c + 1.9, 4.92, 0.3, 0.95, LIGHT); for (let i = 0; i < 17; i++) { const q = F.p(c - 1.8 + i * 0.225, 0, 0.88); S.tube([[q[0], 4.92, q[2]], [q[0], 5.12, q[2]], [q[0], 5.4, q[2]]], [0.03, 0.055, 0.032], 6, LIGHT, 0, false); } F.bar(c - 1.9, 5.4, c + 1.9, 5.5, 0.8, 0.96, LIGHT); for (const s of [1, -1]) F.bar(c + s * 1.4 - 0.12, 4.35, c + s * 1.4 + 0.12, 4.75, 0.3, 0.75, LIGHT);
    for (const k of [-1.25, 0, 1.25]) { F.ring(c + k, 6.0, 0, 0.36, 0.3, 0.32, k ? AMBER : 0xf2f6ff, k ? M.LIT : M.SIGN, 0, 0.5, 9); F.bar(c + k - 0.36, 4.92, c + k + 0.36, 6.0, 0.3, 0.32, k ? tone(AMBER, 0.75) : 0x39404a, k ? M.LIT : 0); F.ring(c + k, 6.0, 0.36, 0.47, 0.3, 0.38, LIGHT, 0, 0, 0.5, 12); for (const e of [-0.47, 0.36]) F.bar(c + k + e, 4.92, c + k + e + 0.11, 6.0, 0.3, 0.38, LIGHT); if (k) { const q = F.p(c + k, 5.6, 1.1); lamp(q[0], q[1], q[2], 3.6, 0.5); } }
    B.block([[IN.x0, 0.0], [IN.x1, 0.0], [IN.x1, IN.z0 + 0.03], [IN.x0, IN.z0 + 0.03]], -0.2, 8); B.block([[MID - w0, IN.z0], [MID + w0, IN.z0], [MID + w0, IN.z0 + 0.32], [MID - w0, IN.z0 + 0.32]], -0.2, 8);
    // Low wall behind the last row to lean on.
    for (const [a, b] of [[18.6, 21.75], [23.0, 29.4], [30.6, 33.8]]) { S.box((a + b) / 2, BACK + 0.55, 4.72, b - a, 1.1, 0.14, ROSE); S.box((a + b) / 2, BACK + 1.13, 4.72, b - a + 0.08, 0.07, 0.24, 0x6b4326); B.block([[a, 4.64], [b, 4.64], [b, 4.8], [a, 4.8]], 0, BACK + 1.16); }
  }

  yield;

  // Proscenium: plaster front with a gilded frame, stepped gable against the sky.
  {
    const F = new Face(S, IN.x1, 0, STAGE.wall, -1, 0), c = IN.x1 - MID, L = IN.x1 - IN.x0, o = STAGE.open + 0.2, v0 = STAGE.y - 0.03, v1 = 7.85;
    F.wall(0, 0, L, 8.5, 0, [{ u0: c - o, u1: c + o, v0, v1 }], PLASTER, 0, 0.5, ROSE, 0, 0.8);
    F.slab([[c - 6.2, 8.5], [c + 6.2, 8.5], [c + 5.4, 9.0], [c + 3.2, 9.15], [c + 2.3, 9.85], [c, 10.25], [c - 2.3, 9.85], [c - 3.2, 9.15], [c - 5.4, 9.0]], -0.3, 0, PLASTER);
    for (const [d, k, h, g] of [[0.1, 0, GOLD, M.GLOSS], [0.2, 0.22, LIGHT, 0], [0.12, 0.4, GOLD, M.GLOSS]] as const) { const e = o + k, t = 0.2; for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const a = v0 + ((v1 + k - v0) * i) / 5, b = v0 + ((v1 + k - v0) * (i + 1)) / 5; F.bar(s > 0 ? c + e : c - e - t, a, s > 0 ? c + e + t : c - e, b, 0, d, h, g, 'tb'); } for (let i = 0; i < 9; i++) F.bar(c - e - t + ((2 * e + 2 * t) * i) / 9, v1 + k, c - e - t + ((2 * e + 2 * t) * (i + 1)) / 9, v1 + k + t, 0, d, h, g, 'lr'); }
    // Rosettes along the frame, a shield with a small harp on top.
    for (let i = 0; i < 13; i++) F.ring(c - 5.4 + i * 0.9, v1 + 0.32, 0, 0.09, 0.2, 0.25, GOLD, M.GLOSS, 0, 1, 8); for (const s of [1, -1]) for (let i = 0; i < 8; i++) F.ring(c + s * (o + 0.32), 1.6 + i * 0.85, 0, 0.09, 0.2, 0.25, GOLD, M.GLOSS, 0, 1, 8);
    F.slab([[c - 0.95, 9.35], [c - 0.75, 8.55], [c, 8.05], [c + 0.75, 8.55], [c + 0.95, 9.35], [c + 0.55, 9.55], [c, 9.4], [c - 0.55, 9.55]], 0.0, 0.28, LIGHT); F.ring(c - 0.02, 8.85, 0.26, 0.34, 0.28, 0.36, GOLD, M.GLOSS, 0.12, 0.88, 16); F.bar(c + 0.1, 9.05, c + 0.36, 9.12, 0.28, 0.36, GOLD, M.GLOSS); for (let i = 0; i < 4; i++) F.bar(c - 0.14 + i * 0.09, 8.65, c - 0.12 + i * 0.09, 9.08, 0.29, 0.31, GOLD);
    for (const s of [1, -1]) { const u = c + s * 6.75; F.ring(u, 4.4, 0.62, 0.76, 0, 0.09, LIGHT, 0, 0, 0.5, 12); F.poly([[u - 0.62, 2.2], [u + 0.62, 2.2], [u + 0.62, 4.4], ...Array.from({ length: 9 }, (_, k) => [u + Math.cos(((k + 1) / 10) * Math.PI) * 0.62, 4.4 + Math.sin(((k + 1) / 10) * Math.PI) * 0.62]), [u - 0.62, 4.4]], 0.01, tone(PLASTER, 0.68)); for (const e of [-0.76, 0.62]) F.bar(u + e, 2.2, u + e + 0.14, 4.4, 0, 0.09, LIGHT); F.bar(u - 0.9, 2.05, u + 0.9, 2.2, 0, 0.3, LIGHT); const q = F.p(u, 0, 0.14); S.tube([[q[0], 2.2, q[2]], [q[0], 2.35, q[2]], [q[0], 2.75, q[2]], [q[0], 3.2, q[2]], [q[0], 3.35, q[2]]], [0.16, 0.08, 0.26, 0.13, 0.2], 11, GOLD, M.GLOSS); vine(T, [[q[0], 3.6, q[2]], [q[0], 3.35, q[2]]], 0.3, 46, r); lamp(q[0], 3.4, q[2] - 0.7, 3.2, 0.5); }
    B.block([[IN.x0, STAGE.wall - 0.03], [MID - o, STAGE.wall - 0.03], [MID - o, STAGE.wall + 0.5], [IN.x0, STAGE.wall + 0.5]], -0.2, 9); B.block([[MID + o, STAGE.wall - 0.03], [IN.x1, STAGE.wall - 0.03], [IN.x1, STAGE.wall + 0.5], [MID + o, STAGE.wall + 0.5]], -0.2, 9); B.block([[MID - o, STAGE.wall], [MID + o, STAGE.wall], [MID + o, STAGE.wall + 0.5], [MID - o, STAGE.wall + 0.5]], v1, 9);
    yield;
    // Stage: panelled front, boards, black drapes at the sides and behind.
    const P = new Face(S, IN.x1, 0, STAGE.z, -1, 0); P.grid(0, FRONT_Y - 0.1, L, STAGE.y, 0, 1.03, 0x4c2c1a, M.BOARDS); for (let i = 0; i < 16; i++) P.bar((L * i) / 16 + 0.1, 0.2, (L * (i + 1)) / 16 - 0.1, 0.9, 0, 0.025, 0x613a22); P.bar(0, STAGE.y - 0.06, L, STAGE.y + 0.02, -0.02, 0.08, GOLD);
    for (let i = 0; i < 12; i++) facing(S, [IN.x0 + (L * i) / 12, STAGE.y, STAGE.z], [IN.x0 + (L * (i + 1)) / 12, STAGE.y, STAGE.z], [IN.x0 + (L * (i + 1)) / 12, STAGE.y, STAGE.screen + 0.2], [IN.x0 + (L * i) / 12, STAGE.y, STAGE.screen + 0.2], [0, 1, 0], 0x7d5232, M.BOARDS);
    for (const s of [1, -1]) facing(S, [MID + s * 5.6, STAGE.y, STAGE.wall], [MID + s * 5.6, STAGE.y, STAGE.screen + 0.2], [MID + s * 5.6, 9, STAGE.screen + 0.2], [MID + s * 5.6, 9, STAGE.wall], [-s, 0, 0], 0x140c0e); facing(S, [MID - 5.6, STAGE.y, STAGE.screen + 0.15], [MID + 5.6, STAGE.y, STAGE.screen + 0.15], [MID + 5.6, 9, STAGE.screen + 0.15], [MID - 5.6, 9, STAGE.screen + 0.15], [0, 0, -1], 0x0c0809); facing(S, [MID - 5.6, 8.9, STAGE.wall], [MID + 5.6, 8.9, STAGE.wall], [MID + 5.6, 8.9, STAGE.screen + 0.2], [MID - 5.6, 8.9, STAGE.screen + 0.2], [0, -1, 0], 0x0c0809);
    B.block([[IN.x0, STAGE.z], [IN.x1, STAGE.z], [IN.x1, 36.6], [IN.x0, 36.6]], -0.2, STAGE.y); B.block([[IN.x0, STAGE.wall + 0.14], [IN.x1, STAGE.wall + 0.14], [IN.x1, 36.6], [IN.x0, 36.6]], 0, 9.5); // nobody and nothing goes behind the curtain
    // Steps at one side of the stage, footlights along its edge.
    for (let i = 0; i < 6; i++) { const y = STAGE.y - i * 0.17; S.box(19.4, y / 2, STAGE.z - 0.14 - i * 0.28, 1.2, y, 0.28, i % 2 ? WINE : tone(WINE, 0.85), M.FABRIC, 'b'); } { const a = B.world(19.4, STAGE.y, STAGE.z), b = B.world(19.4, FRONT_Y, STAGE.z - 1.68); B.floors.ramp(b[0], b[1], b[2], a[0], a[1], a[2], 1.2, 0.3, undefined, 6); }
    for (let i = 0; i < 15; i++) { const x = MID - 4.9 + i * 0.7; S.box(x, STAGE.y + 0.06, STAGE.z + 0.22, 0.3, 0.12, 0.12, 0x2a1810); S.box(x, STAGE.y + 0.075, STAGE.z + 0.285, 0.24, 0.08, 0.012, 0xffd694, M.LIT); if (i % 2 === 0) lamp(x, STAGE.y + 0.25, STAGE.z + 0.6, 4.4, 0.42, 0xffc078); }
  }

  valance(S);
  yield;

  // Organ console, white and gold, with a lit music desk.
  {
    const { x, z } = CONSOLE, y = FRONT_Y, D = (a: number, b: number, c: number, sx: number, sy: number, sz: number, h: number, m = 0) => S.box(x + a, y + b, z + c, sx, sy, sz, h, m), W = 0xf0e6d0;
    D(0, 0.62, 1.25, 1.9, 1.24, 0.42, W); for (const s of [1, -1]) { D(s * 0.98, 0.56, 0.95, 0.14, 1.12, 0.95, W); D(s * 0.98, 1.14, 0.95, 0.2, 0.05, 1.0, GOLD, M.GLOSS); for (let i = 0; i < 3; i++) D(s * 1.055, 0.55, 0.65 + i * 0.3, 0.02, 0.7, 0.2, GOLD, M.GLOSS); }
    D(0, 1.26, 1.22, 2.06, 0.06, 0.52, GOLD, M.GLOSS); for (let i = 0; i < 3; i++) { D(0, 0.74 + i * 0.1, 0.86 + i * 0.13, 1.42, 0.05, 0.22, 0xfaf6ea); for (let k = 0; k < 24; k++) if (k % 7 !== 2 && k % 7 !== 6) D(-0.68 + k * 0.059, 0.775 + i * 0.1, 0.9 + i * 0.13, 0.03, 0.025, 0.13, 0x1b1716); }
    for (let i = 0; i < 26; i++) { const a = -0.62 + (i / 25) * 1.24; D(Math.sin(a) * 1.02, 1.06 + Math.cos(a) * 0.05, 1.0 + (1 - Math.cos(a)) * -0.45 + 0.05, 0.05, 0.075, 0.03, [0xd3352b, 0xf4efe2, 0xe8b33a, 0x3f7fb0][i % 4], M.GLOSS); }
    D(0, 1.47, 1.1, 0.62, 0.36, 0.02, 0xfff3d4, M.LIT); D(0, 1.66, 1.02, 0.7, 0.03, 0.1, GOLD, M.GLOSS); for (let i = 0; i < 4; i++) { D(-0.15, 1.37 + i * 0.07, 1.088, 0.24, 0.008, 0.004, 0x2a2018); D(0.15, 1.37 + i * 0.07, 1.088, 0.24, 0.008, 0.004, 0x2a2018); }
    D(0, 0.42, 0, 1.15, 0.06, 0.36, 0x6b3a22); for (const s of [1, -1]) D(s * 0.5, 0.2, 0, 0.07, 0.4, 0.3, W); for (let i = 0; i < 13; i++) D(-0.6 + i * 0.1, 0.06, 0.5, 0.06, 0.03, 0.55, i % 2 ? 0x4c2c1a : 0xa87848);
    B.block([[x - 1.08, z + 0.45], [x + 1.08, z + 0.45], [x + 1.08, STAGE.z + 0.1], [x - 1.08, STAGE.z + 0.1]], y, y + 1.3); B.block([[x - 0.6, z - 0.22], [x + 0.6, z - 0.22], [x + 0.6, z + 0.5], [x - 0.6, z + 0.5]], y, y + 1.3); // no gaps to fall into
    lamp(x, y + 1.7, z + 0.55, 2.6, 0.7, 0xffe0a8);
  }

  // Rows: a fence along every seat back, so one can walk in from the aisle and sit down anywhere.
  for (let i = 0; i < ROWS; i++) { const z = ROW0 + i * PITCH, y = floorAt(z); let k = 0; for (const n of [6, 12, 6]) { const a = seatAt(i, k).x - 0.27, b = seatAt(i, k + n - 1).x + 0.27; B.fence(a, z - 0.25, b, z - 0.25, y - 0.1, y + 0.92); for (const [x, e] of [[a - 0.01, -1], [b + 0.01, 1]] as const) { S.box(x, y + 0.42, z - 0.1, 0.05, 0.84, 0.36, 0x5a3a28, 0, 'b'); S.box(x + e * 0.03, y + 0.44, z - 0.1, 0.012, 0.5, 0.2, GOLD, M.GLOSS, e > 0 ? 'k' : 'f'); if (i % 3 === 0) S.box(x + e * 0.03, y + 0.1, z - 0.1, 0.02, 0.05, 0.09, 0xffc878, M.SIGN); } k += n; } } // end panels with a small light for the aisle
  // The vault is solid for whoever comes with a jetpack.
  for (let i = 0; i < 10; i++) { const xa = IN.x0 + ((IN.x1 - IN.x0) * i) / 10, xb = IN.x0 + ((IN.x1 - IN.x0) * (i + 1)) / 10; B.floors.quad(w(xa, vault(xa) + 0.25, 0.1), w(xb, vault(xb) + 0.25, 0.1), w(xb, vault(xb) + 0.25, 36.6), w(xa, vault(xa) + 0.25, 36.6), 0.25); }

  yield;
  const pipes = { level: organ, inside: 'step(25.2, vOP.z) * step(vOP.z, 31.65) * step(0.5, vOP.y)' }, mat = bakedMaterial(dim, false, pipes), leaves = bakedMaterial(dim, true, pipes), walls = new THREE.Mesh(yield* baking(S, lamps), mat), green = new THREE.Mesh(yield* baking(T, lamps), leaves);
  walls.receiveShadow = green.receiveShadow = false;
  S.v = T.v = 0; // already drawn, so the builder must not add them again
  return { walls, green, mat, lamps };
}

/** A wall face at a point, looking along a horizontal direction. */
function faceAt(S: Shape, q: P3, nx: number, nz: number) { const l = Math.hypot(nx, nz); return new Face(S, q[0], 0, q[2], nz / l, -nx / l); }

/** One half of the curtain, hanging from its outer edge at x = 0. `dir` is 1 for the half that closes toward +x. */
export function drape(mat: THREE.Material, lamps: Lamp[], dir: number) {
  const S = new Shape(), W = STAGE.open + 0.45, n = 46, y0 = STAGE.y + 0.02, y1 = 8.4, rows = 6, z = STAGE.curtain, p = (i: number, v: number): P3 => { const f = i / n; return [dir * f * W, v, z + Math.sin(f * 46) * 0.1 + Math.sin(f * 21 + 1) * 0.05]; };
  for (let i = 0; i < n; i++) {
    const a = p(i, 0), b = p(i + 1, 0), k = Math.max(0, Math.min(1, 0.5 - ((b[2] - a[2]) / (W / n)) * 0.42 * dir * dir)), c = tone(0xb02229, 0.55 + 0.6 * k);
    for (let j = 0; j < rows; j++) { const v0 = y0 + ((y1 - y0) * j) / rows, v1 = y0 + ((y1 - y0) * (j + 1)) / rows; facing(S, p(i, v0), p(i + 1, v0), p(i + 1, v1), p(i, v1), [0, 0, -1], c, M.FABRIC); }
    for (const [v0, v1] of [[y0 + 0.02, y0 + 0.2]]) facing(S, [a[0], v0, a[2] - 0.012], [b[0], v0, b[2] - 0.012], [b[0], v1, b[2] - 0.012], [a[0], v1, a[2] - 0.012], [0, 0, -1], i % 2 ? GOLD : tone(GOLD, 0.8), M.FABRIC);
  }
  // Light is stored where the closed curtain hangs.
  const at = lamps.map((l) => ({ ...l, at: [l.at[0] - (MID - dir * W), l.at[1], l.at[2]] })), m = new THREE.Mesh(bake(S, at), mat);
  m.position.x = MID - dir * W;
  return m;
}
/** Swags across the top of the opening. They stay where they are. */
function valance(S: Shape) {
  const W = STAGE.open + 0.3, n = 5, z = STAGE.curtain - 0.32;
  for (let i = 0; i < n; i++) { const a = MID - W + ((2 * W) * i) / n, w = (2 * W) / n, m = 10; for (let k = 0; k < m; k++) { const f = k / m, g = (k + 1) / m, y = (t: number) => 7.35 - Math.sin(t * Math.PI) * 0.62 + 0.18, zz = (t: number) => z - Math.sin(t * Math.PI) * 0.14; for (let j = 0; j < 4; j++) { const v = (t: number, q: number) => 8.4 + (y(t) - 8.4) * q; facing(S, [a + w * f, v(f, j / 4), zz(f) + (j % 2 ? 0 : 0.04)], [a + w * g, v(g, j / 4), zz(g) + (j % 2 ? 0 : 0.04)], [a + w * g, v(g, (j + 1) / 4), zz(g) + (j % 2 ? 0.04 : 0)], [a + w * f, v(f, (j + 1) / 4), zz(f) + (j % 2 ? 0.04 : 0)], [0, j % 2 ? 0.3 : -0.3, -1], tone(0x9e1c23, j % 2 ? 1.05 : 0.78), M.FABRIC); } facing(S, [a + w * f, y(f), zz(f) - 0.01], [a + w * g, y(g), zz(g) - 0.01], [a + w * g, y(g) - 0.16, zz(g) - 0.01], [a + w * f, y(f) - 0.16, zz(f) - 0.01], [0, 0, -1], k % 2 ? GOLD : tone(GOLD, 0.75), M.FABRIC); } }
}
