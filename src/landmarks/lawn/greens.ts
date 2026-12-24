import * as THREE from 'three';
import { M, solid, star } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import { folk, WEAR, type Person } from '../../render/people';
import type { Room } from '../../render/rooms';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { BRIDGE, CITY, DRAW, HOLES, leaf, MILL, PAN, PARK, ROCK, toWorld, type Hole, type Kerb } from './course';
import { audio, Boards, cos, hypot, type Kit, letters, max, min, PI, seeded, sin, SHY, SWEPT, type V3 } from './kit';
import type { P2 } from './putt';

/** Middle of the course: the drawing is kept around it. */
export const MID = { x: 1278, z: -1546 };
const FELT = 0x2f9257, BRICK = 0xa2503a, STONE = 0xb9b2a2, B = 0.13, TOP = 0.12, IRON = 0x33393d, MAROON = 0x7d2f2a, WHITE = 0xf3efe4;

/** Ponds and streams as mapped, [x, z]. */
const PONDS: P2[][] = [
  [[1257.93, -1523.75], [1258.04, -1522.15], [1260.14, -1520.12], [1262.4, -1519.35], [1263.72, -1520.18], [1264.83, -1521.94], [1264.5, -1523.1], [1262.13, -1524.12], [1260.2, -1524.96], [1258.48, -1524.74]],
  [[1269.91, -1540.08], [1271.4, -1538.44], [1272.83, -1538.44], [1273.71, -1540.19], [1273.17, -1541.92], [1272.05, -1542.56], [1269.91, -1541.68]],
  [[1282.88, -1545.59], [1283.27, -1544.49], [1284.81, -1543.88], [1286.35, -1544.38], [1286.96, -1545.8], [1286.3, -1547.29], [1284.37, -1547.57], [1283.42, -1546.9]],
  [[1291.48, -1566.71], [1292.2, -1565.05], [1293.25, -1564.51], [1295.85, -1564.57], [1297.22, -1566.26], [1297.34, -1568.13], [1295.51, -1568.91], [1293.08, -1568.69], [1291.71, -1567.75]],
];
const STREAMS: P2[][] = [
  [[1270.1, -1540.75], [1267.15, -1539.98], [1265.21, -1538.88], [1263.51, -1535.9], [1263.07, -1532.83], [1263.01, -1529.19], [1262.84, -1526.72], [1262.2, -1524.0]],
  [[1286.4, -1546.7], [1289.67, -1548.73], [1292.26, -1550.7], [1294.19, -1553.84], [1294.96, -1556.7], [1294.64, -1559.83], [1294.08, -1562.58], [1294.02, -1564.9]],
];
/** Low fence along the mapped one, open beside the clubhouse and at the east corner. */
const FENCE: P2[][] = [
  [[1247.6, -1527.7], [1254.42, -1521.17], [1261.34, -1516.53], [1309.2, -1545.68]],
  [[1313.57, -1550.02], [1315.81, -1555.19], [1307.54, -1568.94], [1302.92, -1576.91], [1284.78, -1565.07], [1268.1, -1556.65], [1243.59, -1550.15]],
];

/** Lamps just inside the fence, and the box of evening light around it. */
const LAMPS: P2[] = [[1250.1, -1526], [1267.1, -1520.6], [1284.2, -1531], [1301.2, -1541.4], [1311.8, -1561], [1294, -1570.5], [1278.7, -1561.5], [1261.4, -1554.4]];
const EVENING = { x: 1277.6, z: -1548.4, a: 31 * (PI / 180), hx: 43, hz: 25.5 };

/** What the game needs to know about the built course. */
export interface Course {
  /** Height of the base of each hole, by its number. */
  base: number[];
  /** Seconds on the clock of each hole. The mill runs with the wind. */
  clock: number[];
  /** Puts the star on the sign of a hole, while the place is built. */
  star: Map<number, () => void>;
  /** Takes the flag out of a cup, 0 to 1, or puts it back. */
  flag: Map<number, (out: number) => void>;
}
/** For every hole of the city by its number: 1 to 9 on Diversey, 11 to 19 in the Flat Iron, 21 to 23 at the beach house. */
export const course: Course = { base: [], clock: Array(24).fill(0), star: new Map(), flag: new Map() };

export const outline = (h: Hole): P2[] => h.patches.flatMap((p) => Array.from({ length: 13 }, (_, i) => [0, 0.5, 1].map((v) => p.at(i / 12, v))).flat());

/** A lane in convex pieces, a hand's breadth wider than its felt: that far somebody sweeps the snow. */
function pieces(h: Hole): P2[][] {
  return h.patches.flatMap(({ nu, at }) => {
    const gap = (a: P2, b: P2) => hypot(a[0] - b[0], a[1] - b[1]), wide = 0.1 / (gap(at(0, 0), at(0, 1)) || 1), mid = at(0.5, 0), a = at(0, 0), b = at(1, 0), bent = hypot(mid[0] - (a[0] + b[0]) / 2, mid[1] - (a[1] + b[1]) / 2) > 0.02;
    if (gap(at(0, 1), at(1, 1)) < 0.01) return [Array.from({ length: 20 }, (_, i) => at(i / 20, 1 + wide))]; // all the way round
    const n = bent ? max(3, Math.ceil(nu / 3)) : 1, long = 0.1 / (gap(at(0, 0.5), at(1, 0.5)) || 1), low = gap(at(0, -wide), at(0, 1)) > gap(at(0, 0), at(0, 1)) ? -wide : 0;
    return Array.from({ length: n }, (_, i) => { const u = i ? i / n : -long, v = i === n - 1 ? 1 + long : (i + 1) / n; return [at(u, low), at(v, low), at(v, 1 + wide), at(u, 1 + wide)]; });
  });
}

/** Trees whose trunks stand on or right beside a lane go; the others stay. Registered before the map loads. */
export function clearCourse(g: Game) {
  for (const h of HOLES) {
    const q = outline(h), x = q.map((p) => p[0]), z = q.map((p) => p[1]), e = 1.15, X0 = min(...x) - e, X1 = max(...x) + e, Z0 = min(...z) - e, Z1 = max(...z) + e;
    g.world.clearing(([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]] as P2[]).map(([a, b]) => toWorld(h, a, b)), { furniture: false, cars: false });
    for (const r of pieces(h)) g.world.clearing(r.map(([a, b]) => toWorld(h, a, b)), { trees: false, furniture: false, cars: false, swept: true });
  }
  g.world.clearing([[1246.6, -1538.95], [1250.1, -1538.95], [1250.1, -1535.65], [1246.6, -1535.65]], { trees: false, furniture: false, cars: false, swept: true }); // no snow on the floor of the hut
  // Around the hut, and two small ones that hang into the first tee and the last lane.
  g.world.clearing([[1245.4, -1539.9], [1251.6, -1539.9], [1251.6, -1530.2], [1244.6, -1530.2]], { furniture: false, cars: false });
  g.world.clearing([[1244.8, -1549.2], [1252.8, -1549.2], [1252.8, -1546], [1244.8, -1546]], { furniture: false, cars: false });
}

/** A grid of felt with soft shading, and the same grid to walk on. `mid` is what the drawing is counted from. `paint` gives the colour of a part, or less than 0 for one that is only walked on. */
export function felt(S: Shape, B0: Builder, h: Hole, base: number, mid: { x: number; z: number } = MID, paint?: (part: number) => number) {
  const c = cos(h.a), s = sin(h.a), at = (x: number, z: number): P2 => { const [X, Z] = toWorld(h, x, z); return [X - mid.x, Z - mid.z]; }, H = (x: number, z: number, y: number) => h.h(x, z, 0) ?? y;
  for (const [part, p] of h.patches.entries()) {
    // Green everywhere but in the pan, which has sauce.
    const k = S.v, P: V3[] = [], color = paint ? paint(part) : h.id === 9 && part === 1 ? 0xb4412c : FELT, seen = color >= 0;
    for (let i = 0; i <= p.nu; i++) for (let j = 0; j <= p.nv; j++) {
      const [x, z] = p.at(i / p.nu, j / p.nv), y = H(x, z, 0), e = 0.03, gx = (H(x + e, z, y) - H(x - e, z, y)) / (2 * e), gz = (H(x, z + e, y) - H(x, z - e, y)) / (2 * e), l = hypot(gx, 1, gz), [X, Z] = at(x, z);
      const nx = -gx / l, nz = -gz / l;
      if (seen) { S.pos.push(X, base + y, Z); S.nrm.push((nx * c + nz * s) * 127, 127 / l, (-nx * s + nz * c) * 127, 0); S.col.push((color >> 16) & 255, (color >> 8) & 255, color & 255, M.FABRIC); S.v++; }
      P.push([X + mid.x, base + y, Z + mid.z]);
    }
    const w = p.nv + 1, a = P[0], b = P[w], d = P[1], up = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 0;
    for (let i = 0; i < p.nu; i++) for (let j = 0; j < p.nv; j++) {
      const q = i * w + j, r = q + w;
      if (seen) { if (up) S.idx.push(k + q, k + r, k + r + 1, k + q, k + r + 1, k + q + 1); else S.idx.push(k + q, k + r + 1, k + r, k + q, k + q + 1, k + r + 1); }
      B0.floors.quad(P[q], P[r], P[r + 1], P[q + 1], 0.25, C.LAWN);
    }
  }
}

/** The cup: a white rim, and dark inside, darker toward the middle. `S` stands in the frame of the hole. */
export function cup(S: Shape, h: Hole, rim = 0xf4f1e6) {
  const [cx, cz] = h.cup, y = (h.h(cx, cz, 0) ?? 0) + 0.006, n = 22, ring = (r0: number, r1: number, c: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, p = (q: number, r: number): V3 => [cx + cos(q) * r, y, cz + sin(q) * r]; if (r0) S.quad(p(a, r0), p(b, r0), p(b, r1), p(a, r1), c); else S.quad(p(a, 0), p(a, 0), p(b, r1), p(a, r1), c); } };
  ring(0.066, 0.08, rim); ring(0.055, 0.066, 0x39423c); ring(0.04, 0.055, 0x1c2320); ring(0, 0.04, 0x090c0b);
}
/** Flags for all cups of a place, one draw call. They hang square to the last stretch, or one would only see their edge, and come out when a ball is close. `mid` is what the drawing is counted from. */
export function flags(holes: Hole[], mid: { x: number; z: number }, cloth: number | ((h: Hole) => number) = 0xe4002b, pole = 0xf7f3e6, look: { material: THREE.Material; code: number } = { material: SWEPT, code: 0 }): THREE.InstancedMesh {
  const S = new Shape(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
  S.cyl(0, 0, -0.02, 0.72, 0.0055, 0.0045, 6, pole, look.code); S.quad([0, 0.52, 0], [0.25, 0.62, 0], [0.25, 0.62, 0], [0, 0.72, 0], typeof cloth === 'number' ? cloth : 0xe4002b, look.code, true);
  const m = new THREE.InstancedMesh(geometry(S.done()), look.material, holes.length);
  m.castShadow = true; m.frustumCulled = false;
  holes.forEach((h, i) => {
    const [cx, cz] = h.cup, [u, w] = [h.path[h.path.length - 2], h.path[h.path.length - 1]], turn = h.a + Math.atan2(-(w[0] - u[0]), -(w[1] - u[1])), [X, Z] = toWorld(h, cx, cz);
    let was = -1;
    const put = (out: number) => { if (out === was) return; was = out; const e = out * out * (3 - 2 * out), y = course.base[h.id] + (h.h(cx, cz, course.clock[h.id]) ?? 0) + 0.006; m.setMatrixAt(i, M4.compose(V.set(X - mid.x, y + e * 1.3, Z - mid.z), Q.setFromAxisAngle(UP, turn), ONE.setScalar(1 - e * e))); m.instanceMatrix.needsUpdate = true; };
    put(0); course.flag.set(h.id, put);
  });
  return m;
}

/** Pale arrows down every slope that turns a ball: longer where it is steeper. `S` stands in the frame of the hole. */
export function arrows(S: Shape, h: Hole, color: (x: number, z: number) => number, least = 0.02, code: number = M.FABRIC) {
  const q = outline(h), X0 = min(...q.map((p) => p[0])), X1 = max(...q.map((p) => p[0])), Z0 = min(...q.map((p) => p[1])), Z1 = max(...q.map((p) => p[1])), H = (x: number, z: number) => h.h(x, z, 0), E = 0.05, GAP = 0.36;
  for (let i = 0; X0 + 0.2 + i * GAP < X1; i++) for (let j = 0; Z0 + 0.15 + j * GAP < Z1; j++) {
    const x = X0 + 0.2 + i * GAP, z = Z0 + 0.15 + (j + (i % 2) / 2) * GAP, y = H(x, z), a = [H(x + E, z), H(x - E, z), H(x, z + E), H(x, z - E)];
    if (y === null || a.some((v) => v === null) || hypot(x - h.cup[0], z - h.cup[1]) < 0.24 || hypot(x, z) < 0.4 || h.walls.some((w) => { const ex = w.bx - w.ax, ez = w.bz - w.az, k = max(0, min(1, ((x - w.ax) * ex + (z - w.az) * ez) / (ex * ex + ez * ez || 1))); return hypot(x - w.ax - ex * k, z - w.az - ez * k) < 0.13; })) continue;
    const gx = (a[0]! - a[1]!) / (2 * E), gz = (a[2]! - a[3]!) / (2 * E), g = hypot(gx, gz);
    if (g < least) continue;
    const ux = -gx / g, uz = -gz / g, l = 0.045 + min(0.075, g * 0.5), w = 0.055, t = 0.026, p = (u: number, v: number): V3 | null => { const X = x + ux * u - uz * v, Z = z + uz * u + ux * v, Y = H(X, Z); return Y === null ? null : [X, Y + 0.006, Z]; };
    // Two strokes that meet at the tip.
    for (const s of [-1, 1]) { const c = [p(l, 0), p(l - t * 1.5, 0), p(-l * 0.35 - t * 1.5, s * w), p(-l * 0.35, s * w)]; if (c.some((v) => !v)) continue; const [A, B1, C1, D1] = c as V3[]; if (s > 0) S.quad(A, B1, C1, D1, color(x, z), code); else S.quad(D1, C1, B1, A, color(x, z), code); }
  }
}

/** Brick border on the left of the line, down to the ground outside. */
function border(S: Shape, h: Hole, K: Kerb, base: number, ground: (x: number, z: number) => number, rnd: () => number) {
  const loop = !!K.loop, top = K.top ?? TOP, H = ([x, z]: P2) => h.h(x, z, 0) ?? 0, line: P2[] = [];
  // Where the felt bends up or down, the border follows in short pieces.
  K.p.forEach((a, i) => {
    line.push(a);
    if (!loop && i === K.p.length - 1) return;
    const b = K.p[(i + 1) % K.p.length], l = hypot(b[0] - a[0], b[1] - a[1]), at = (f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], n = Math.ceil(l / 0.24);
    let off = 0;
    for (let q = 1; q < n; q++) off = max(off, Math.abs(H(at(q / n)) - H(a) - ((H(b) - H(a)) * q) / n));
    if (off > 0.004) for (let q = 1; q < n; q++) line.push(at(q / n));
  });
  const k = { ...K, p: line }, n = line.length, dir = (i: number): P2 => { const a = k.p[(i + n) % n], b = k.p[(i + 1 + n) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const T = k.kind === 'crust' ? 0.2 : B, out = k.p.map((p, i): P2 => {
    const u = loop || i > 0 ? dir(i - 1) : dir(i), v = loop || i < n - 1 ? dir(i) : dir(i - 1), nx = u[1] + v[1], nz = -u[0] - v[0], q = 1 + u[0] * v[0] + u[1] * v[1];
    return [p[0] + (nx / max(0.4, q)) * T, p[1] + (nz / max(0.4, q)) * T];
  }), y = k.p.map(H);
  const low = (p: P2) => { const [X, Z] = toWorld(h, ...p); return min(-0.05, ground(X, Z) - base - 0.15); };
  const face = k.kind === 'ivy' ? 0x4d7a3c : k.kind === 'crust' ? 0xc98a3f : BRICK, code = k.kind === 'ivy' ? M.IVY : k.kind === 'crust' ? 0 : M.BRICK;
  for (let i = 0; i + (loop ? 0 : 1) < n; i++) {
    const j = (i + 1) % n, a = k.p[i], b = k.p[j], c = out[i], d = out[j], l = hypot(b[0] - a[0], b[1] - a[1]), parts = max(1, Math.ceil(hypot(d[0] - c[0], d[1] - c[1]) / 0.9)), bricks = max(1, Math.round(l / 0.21));
    const at = (p: P2, q: P2, f: number): P2 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], ya = y[i] + top, yb = y[j] + top, Y = (f: number) => ya + (yb - ya) * f;
    S.quad([a[0], y[i] - 0.03, a[1]], [b[0], y[j] - 0.03, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], face, code);
    for (let q = 0; q < parts; q++) {
      const f = q / parts, e = (q + 1) / parts, u = at(c, d, f), v = at(c, d, e);
      S.quad([v[0], low(v), v[1]], [u[0], low(u), u[1]], [u[0], Y(f), u[1]], [v[0], Y(e), v[1]], k.kind === 'crust' ? 0x2b2d30 : BRICK, k.kind === 'crust' ? M.GLOSS : M.BRICK);
    }
    // The top is laid brick by brick, each a little different.
    for (let q = 0; q < bricks; q++) {
      const f = q / bricks, e = (q + 1) / bricks, u = at(a, b, f), v = at(a, b, e), w = at(c, d, e), z = at(c, d, f), t = 0.84 + rnd() * 0.3, bump = k.kind === 'crust' ? 0.055 + rnd() * 0.045 : 0;
      const tint = k.kind === 'crust' ? shade(0xd9a253, t) : k.kind === 'ivy' ? shade(0x9a4a36, t) : shade(0xb5644a, t);
      if (bump) { const m = at(u, z, 0.5), o = at(v, w, 0.5); S.quad([u[0], Y(f), u[1]], [v[0], Y(e), v[1]], [o[0], Y(e) + bump, o[1]], [m[0], Y(f) + bump, m[1]], tint); S.quad([m[0], Y(f) + bump, m[1]], [o[0], Y(e) + bump, o[1]], [w[0], Y(e), w[1]], [z[0], Y(f), z[1]], tint); } else S.quad([u[0], Y(f), u[1]], [v[0], Y(e), v[1]], [w[0], Y(e), w[1]], [z[0], Y(f), z[1]], tint);
    }
    if (!loop && i === 0) S.quad([c[0], low(c), c[1]], [a[0], low(a), a[1]], [a[0], ya, a[1]], [c[0], ya, c[1]], BRICK, M.BRICK);
    if (!loop && i === n - 2) S.quad([b[0], low(b), b[1]], [d[0], low(d), d[1]], [d[0], yb, d[1]], [b[0], yb, b[1]], BRICK, M.BRICK);
  }
}
const shade = (h: number, k: number) => [16, 8, 0].reduce((o, s) => o | (min(255, Math.round(((h >> s) & 255) * k)) << s), 0);

/** Lumpy boulder. */
function boulder(S: Shape, x: number, y: number, z: number, r: number, ry: number, color: number, n: number, rnd: () => number) {
  S.ball(x, y, z, r, ry, r * (0.85 + rnd() * 0.2), n, color, M.ROCK);
  if (n > 6) for (let i = 0; i < 4; i++) { const a = i * 1.57 + rnd(); S.ball(x + cos(a) * r * 0.42, y - ry * 0.12, z + sin(a) * r * 0.42, r * 0.6, ry * (0.6 + rnd() * 0.3), r * 0.6, n - 2, shade(color, 0.9 + rnd() * 0.2), M.ROCK); }
}

/** A small skyline over the tunnels. Everybody has a favourite. */
function skyline(S: Shape, x0: number, x1: number, top: number, rnd: () => number) {
  const W = 0xe9b765, win = (x: number, z: number, w: number, d: number, y0: number, y1: number, k = 0.4) => { // lit windows on the two long sides
    for (let y = y0; y < y1; y += 0.085) for (const s of [-1, 1]) for (let q = -d / 2 + 0.05; q < d / 2 - 0.02; q += 0.075) if (rnd() < k) { const X = x + s * (w / 2 + 0.004); if (s < 0) S.quad([X, y, z + q], [X, y, z + q + 0.034], [X, y + 0.045, z + q + 0.034], [X, y + 0.045, z + q], W, M.LAMP); else S.quad([X, y, z + q + 0.034], [X, y, z + q], [X, y + 0.045, z + q], [X, y + 0.045, z + q + 0.034], W, M.LAMP); }
  };
  const xm = (x0 + x1) / 2, f = x0 + 0.42, b = x1 - 0.42;
  // Willis: nine tubes that stop at different heights, two masts.
  for (const [i, j, h] of [[0, 0, 1.32], [2, 2, 1.32], [0, 2, 1.62], [2, 0, 1.62], [0, 1, 1.95], [2, 1, 1.95], [1, 0, 2.2], [1, 1, 2.2], [1, 2, 1.95]]) S.box(xm + (i - 1) * 0.17, top + h / 2, -0.02 + (j - 1) * 0.17, 0.168, h, 0.168, 0x24272b, M.GLASS);
  for (const s of [-1, 1]) S.cyl(xm + s * 0.07, 0, top + 2.2, top + 2.62, 0.012, 0.006, 5, WHITE);
  win(xm, -0.02, 0.51, 0.5, top + 0.2, top + 1.25, 0.3);
  // Hancock: tapers, with crosses on its sides.
  { const h = 1.75, w0 = 0.24, w1 = 0.15, d0 = 0.17, d1 = 0.11, z = -0.72, x = b - 0.02, q = (y: number): [number, number] => [w0 + (w1 - w0) * (y / h), d0 + (d1 - d0) * (y / h)];
    const P = (y: number, i: number): V3 => { const [w, d] = q(y); return [x + (i === 0 || i === 3 ? -d : d), top + y, z + (i < 2 ? -w : w)]; };
    for (const [i, j] of [[1, 0], [0, 3], [3, 2], [2, 1]]) S.quad(P(0, i), P(0, j), P(h, j), P(h, i), 0x1f2124, M.GLASS);
    S.quad(P(h, 3), P(h, 2), P(h, 1), P(h, 0), 0x1f2124);
    for (let k = 0; k < 4; k++) for (const [i, j] of [[1, 2], [0, 3], [0, 1], [3, 2]]) { const y0 = (k * h) / 4, y1 = ((k + 1) * h) / 4; S.beam(P(y0, i), P(y1, j), 0.016, 0x4a4d50); S.beam(P(y0, j), P(y1, i), 0.016, 0x4a4d50); }
    for (const s of [-1, 1]) S.cyl(x, z + s * 0.07, top + h, top + h + 0.42, 0.011, 0.006, 5, WHITE); }
  // Marina City: two corncobs.
  for (const s of [0, 1]) { const x = f - 0.02 + s * 0.12, z = 0.36 + s * 0.36; S.cyl(x, z, top, top + 1.02, 0.09, 0.09, 10, 0x8b8a84); for (let y = 0.3; y < 1.0; y += 0.075) S.cyl(x, z, top + y, top + y + 0.045, 0.142, 0.142, 12, 0xcfc9ba); for (let y = 0.04; y < 0.28; y += 0.06) S.cyl(x, z, top + y, top + y + 0.02, 0.135, 0.135, 12, 0x9d978a); S.cyl(x, z, top + 1.02, top + 1.12, 0.05, 0.05, 8, 0xb5afa0); }
  // Aon, a plain white slab; a slanted diamond top; a clock tower; and one that ripples.
  S.box(b - 0.02, top + 0.86, 0.3, 0.3, 1.72, 0.3, 0xe6e2d8); for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) S.box(b - 0.02 + s * 0.152, top + 0.86, 0.3 + i * 0.042, 0.006, 1.68, 0.012, 0xb8b4aa);
  { const x = b + 0.02, z = 0.76, h = 1.12, w = 0.15; S.box(x, top + h / 2, z, w * 2, h, w * 2, 0xdfe3e4); S.quad([x - w, top + h, z + w], [x + w, top + h, z + w], [x + w, top + h + 0.42, z - w], [x - w, top + h + 0.42, z - w], 0xf4f6f6); S.quad([x + w, top + h, z - w], [x - w, top + h, z - w], [x - w, top + h + 0.42, z - w], [x + w, top + h + 0.42, z - w], 0xdfe3e4); for (const s of [-1, 1]) { const a: V3 = [x + s * w, top + h, z + w], q: V3 = [x + s * w, top + h, z - w], r: V3 = [x + s * w, top + h + 0.42, z - w]; if (s > 0) S.quad(a, q, r, r, 0xd2d7d9); else S.quad(q, a, r, r, 0xd2d7d9); } win(x, z, w * 2, w * 2, top + 0.15, top + h - 0.1, 0.35); }
  { const x = f, z = -0.78; S.box(x, top + 0.3, z, 0.36, 0.6, 0.34, WHITE); S.box(x, top + 0.82, z, 0.19, 0.44, 0.19, WHITE); S.box(x, top + 1.1, z, 0.13, 0.14, 0.13, WHITE); S.cyl(x, z, top + 1.17, top + 1.38, 0.06, 0.004, 8, WHITE); S.disc(x - 0.097, top + 0.9, z, 0.062, 14, 0xf9f4dc, M.LAMP, -1); S.box(x - 0.099, top + 0.917, z, 0.006, 0.046, 0.007, 0x1d2022); S.box(x - 0.099, top + 0.9, z + 0.014, 0.006, 0.007, 0.034, 0x1d2022); win(x, z, 0.36, 0.34, top + 0.08, top + 0.55, 0.5); }
  { const x = f + 0.03, z = -0.36; for (let i = 0; i < 17; i++) { const k = 0.02 * sin(i * 0.9), w = 0.115 + 0.016 * sin(i * 0.55 + 1); S.box(x, top + 0.04 + i * 0.075, z + k, w * 2, 0.062, w * 2 + 0.02, 0xdfe5e8); S.box(x, top + 0.075 + i * 0.075, z, 0.17, 0.02, 0.17, 0x6f93a3); } }
}

/** Everything of the course that stands still, plus what moves, and the people in the hut. */
export function buildCourse(g: Game, kit: Kit): Built {
  const W = g.world, BB = new Builder(MID.x, 0, MID.z, 0), S = BB.draw, F = new Shape(), rnd = seeded(41), ground = (x: number, z: number) => W.surface(x, z).y, signs = new Boards(1280, 230);
  let mill: THREE.Mesh, leaves: THREE.InstancedMesh;
  const at = (h: Hole, x = 0, z = 0): [number, number] => { const [X, Z] = toWorld(h, x, z); return [X - MID.x, Z - MID.z]; };
  const blockIn = (h: Hole, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => BB.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => at(h, x, z)), y0, y1);

  for (const h of HOLES) {
    const spots = h.kerbs.flatMap((k) => k.p).concat(outline(h)), base = max(...spots.map(([x, z]) => { const [X, Z] = toWorld(h, x, z); return ground(X, Z) - (h.id === 9 && hypot(x - PAN.x, z) < PAN.r * 0.7 ? -0.03 : 0); })) + (h.id === 4 ? -0.3 : h.id === 9 ? 0.12 : 0.09) + (h.id === 6 ? 0.12 : 0);
    course.base[h.id] = base;
    felt(F, BB, h, base);
    for (const q of [S, F]) q.at(h.x - MID.x, base, h.z - MID.z, h.a);
    for (const k of h.kerbs) if (k.kind !== 'none') border(S, h, k, base, ground, rnd);
    arrows(F, h, (x, z) => (h.id === 9 && hypot(x - PAN.x, z) < PAN.r ? 0xd98a68 : 0x8cc79d));
    // Mat to tee off from, and the cup.
    F.box(-0.02, h.h(0, 0, 0)! + 0.004, 0, 0.42, 0.012, 0.5, 0x24462f, M.FABRIC, 'b');
    cup(F, h);
  }

  const [H1, H2, H3, , H5, H6, H7, H8, H9] = HOLES, on = (h: Hole) => { for (const q of [S, F]) q.at(h.x - MID.x, course.base[h.id], h.z - MID.z, h.a); }, lowAt = (h: Hole, x: number, z: number) => { const [X, Z] = toWorld(h, x, z); return ground(X, Z) - course.base[h.id] - 0.15; };

  // 1: two warning stripes on the hump.
  on(H1);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 4.5 + s * 0.42, z = -0.86 + i * 0.32, y = (a: number) => H1.h(a, 0, 0)! + 0.008; F.quad([x - 0.05, y(x - 0.05), z + 0.17], [x + 0.05, y(x + 0.05), z + 0.17], [x + 0.05, y(x + 0.05), z], [x - 0.05, y(x - 0.05), z], 0xf0c33c, M.FABRIC); }

  // 2: a little arched bridge over the real stream, banks of stone.
  on(H2);
  for (const [x, s, hw] of [[BRIDGE.x0, 1, 0.95], [BRIDGE.x1, -1, 1.05]]) { const w = hw + B, y0 = min(lowAt(H2, x, -w), lowAt(H2, x, w)); if (s > 0) S.quad([x, y0, w], [x, y0, -w], [x, -0.001, -w], [x, -0.001, w], STONE, M.STONE); else S.quad([x, y0, -w], [x, y0, w], [x, -0.001, w], [x, -0.001, -w], STONE, M.STONE); }
  for (let i = 0; i < 12; i++) { const L = BRIDGE.x1 - BRIDGE.x0, x = BRIDGE.x0 + (i / 12) * L, e = x + L / 12, y = (a: number) => (H2.h(min(BRIDGE.x1 - 1e-6, max(BRIDGE.x0 + 1e-6, a)), 0, 0) ?? 0), hw = BRIDGE.hw; for (const s of [-1, 1]) { const p = (a: number, k: number, o: number): V3 => [a, y(a) + k, s * (hw + o)]; const q = [p(x, -0.15, 0.06), p(e, -0.15, 0.06), p(e, 0.012, 0.06), p(x, 0.012, 0.06)], t = [p(x, 0.012, 0.06), p(e, 0.012, 0.06), p(e, 0.012, 0), p(x, 0.012, 0)]; if (s > 0) { S.quad(q[0], q[1], q[2], q[3], MAROON); S.quad(t[0], t[1], t[2], t[3], 0x96403a); } else { S.quad(q[1], q[0], q[3], q[2], MAROON); S.quad(t[1], t[0], t[3], t[2], 0x96403a); } } S.quad([x, y(x) - 0.15, -hw - 0.06], [e, y(e) - 0.15, -hw - 0.06], [e, y(e) - 0.15, hw + 0.06], [x, y(x) - 0.15, hw + 0.06], 0x5d2623); }
  for (const x of [BRIDGE.x0 - 0.12, BRIDGE.x1 + 0.12]) for (const s of [-1, 1]) { S.box(x, 0.2, s * (BRIDGE.hw + 0.13), 0.12, 0.42, 0.12, STONE, M.STONE); S.ball(x, 0.47, s * (BRIDGE.hw + 0.13), 0.075, 0.075, 0.075, 8, WHITE, M.LAMP); }

  // 3: the mill. Low walls close the lane on both sides of it.
  on(H3);
  const T = (MILL.x0 + MILL.x1) / 2;
  for (const s of [-1, 1]) { S.box(T, 0.17, s * (MILL.gap + 1) / 2, 1, 0.4, 1 - MILL.gap, STONE, M.STONE, 'b'); }
  S.box(T, 0.33, 0, 1, 0.1, MILL.gap * 2, STONE, M.STONE);
  // Turned by half a side, so that a flat side with a window looks at the tee.
  { const [X, Z] = at(H3, T, 0); S.at(X, course.base[3], Z, H3.a + PI / 8); }
  S.cyl(0, 0, 0.37, 1.78, 0.64, 0.42, 8, WHITE, M.BOARDS, false); S.cyl(0, 0, 0.36, 0.42, 0.68, 0.68, 8, 0x3f7f9c); S.cyl(0, 0, 1.74, 1.84, 0.5, 0.5, 8, 0x3f7f9c); S.cyl(0, 0, 1.84, 2.36, 0.5, 0.03, 8, 0xc9382f, M.SHINGLE, false); S.ball(0, 2.38, 0, 0.045, 0.045, 0.045, 6, 0xf0c33c);
  on(H3);
  for (const [a, y] of [[PI, 1.42], [0, 0.95], [0, 1.4], [PI / 2, 0.8], [-PI / 2, 1.2]]) { const p = (k: number, v: number, o: number): V3 => { const r = (0.64 - ((v - 0.37) / 1.41) * 0.22) * cos(PI / 8) + o; return [T + cos(a) * r - sin(a) * k, v, sin(a) * r + cos(a) * k]; }, pane = (w: number, h: number, o: number, c: number, code = 0) => S.quad(p(w, y - h, o), p(-w, y - h, o), p(-w, y + h, o), p(w, y + h, o), c, code); pane(0.095, 0.12, 0.004, 0x3f7f9c); pane(0.072, 0.097, 0.009, 0xf2cf83, M.LAMP); }
  S.tube([[MILL.x0 + 0.12, MILL.hub, 0], [MILL.face - 0.03, MILL.hub, 0]], [0.05, 0.05], 8, IRON);
  blockIn(H3, MILL.x0, MILL.x1, -1, 1, course.base[3], course.base[3] + 2.3);
  { const R = new Shape(); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2, c = cos(a), s = sin(a), p = (r: number, w: number, x: number): V3 => [x, -r * c + w * s, r * s + w * c], L = MILL.blade, w = MILL.wide; R.quad(p(0.22, -0.02, -0.012), p(0.22, w * 1.9, -0.012), p(L, w * 1.9, -0.012), p(L, -0.02, -0.012), WHITE, 0, true); for (const [r0, r1, col] of [[0.42, 0.56, 0x8fcbe8], [0.84, 0.98, 0x8fcbe8]]) R.quad(p(r0, -0.018, -0.018), p(r0, w * 1.88, -0.018), p(r1, w * 1.88, -0.018), p(r1, -0.018, -0.018), col, 0, true); R.beam(p(0, 0, 0), p(L, 0, 0), 0.028, 0x5b3f2c); }
    R.ball(-0.03, 0, 0, 0.06, 0.07, 0.07, 8, 0xe4002b);
    const m = solid(R), [X, Z] = at(H3, MILL.face, 0); m.position.set(X, course.base[3] + MILL.hub, Z); m.rotation.order = 'YXZ'; m.rotation.y = H3.a; mill = m; }

  // 5: the marquee and the ballpark behind it.
  on(H5);
  const G0 = PARK.gate, G1 = PARK.gate + PARK.deep, GM = (G0 + G1) / 2;
  for (const s of [-1, 1]) S.box(GM, 0.2, s * (PARK.gap + 0.93) / 2, PARK.deep, 0.46, 0.93 - PARK.gap, BRICK, M.BRICK, 'b');
  S.box(GM, 0.38, 0, PARK.deep, 0.1, PARK.gap * 2, 0xd6cfbd, M.STONE);
  S.box(GM, 0.46, 0, PARK.deep + 0.06, 0.07, 1.98, 0xd6cfbd, M.STONE);
  S.box(GM, 0.93, 0, 0.16, 0.88, 1.9, 0xc4202c); S.box(GM, 1.42, 0, 0.15, 0.12, 1.36, 0xc4202c); S.box(GM, 1.53, 0, 0.14, 0.1, 0.8, 0xc4202c); for (const s of [-1, 1]) S.box(GM, 0.52, s * 0.8, 0.07, 0.1, 0.07, IRON);
  blockIn(H5, G0, G1, -0.95, 0.95, course.base[5], course.base[5] + 1.5);
  { // scoreboard over centre field
    const x = PARK.hx + PARK.r + 0.34; S.box(x, 0.62, 0, 0.16, 0.62, 1.5, 0x1f4d38); S.box(x, 1.0, 0, 0.14, 0.2, 0.36, 0x1f4d38); for (const s of [-1, 1]) S.box(x, 0.1, s * 0.5, 0.1, 0.9, 0.1, 0x2c5a44); S.cyl(x, 0, 1.1, 1.62, 0.012, 0.008, 5, WHITE); S.quad([x, 1.44, 0.01], [x, 1.44, 0.26], [x, 1.6, 0.26], [x, 1.6, 0.01], WHITE, 0, true);
    blockIn(H5, x - 0.1, x + 0.1, -0.75, 0.75, course.base[5] - 0.4, course.base[5] + 1.05);
  }

  // 6: channel walls and two bridge houses. The leaves move.
  on(H6);
  for (const [x, s] of [[DRAW.x0, 1], [DRAW.x1, -1]]) { const w = 0.9 + B, y0 = min(lowAt(H6, x, -w), lowAt(H6, x, w)); if (s > 0) S.quad([x, y0, w], [x, y0, -w], [x, 0.0, -w], [x, 0.0, w], 0x8d897f, M.CONCRETE); else S.quad([x, y0, -w], [x, y0, w], [x, 0.0, w], [x, 0.0, -w], 0x8d897f, M.CONCRETE);
    for (const q of [-1, 1]) S.box(x - s * 0.07, 0.05, q * (0.9 + DRAW.hw) / 2, 0.14, 0.14, 0.9 - DRAW.hw, 0xb5afa0, M.CONCRETE); }
  for (const [x, z] of [[DRAW.x0 - 0.24, -1.14], [DRAW.x1 + 0.24, 1.14]]) { const y0 = lowAt(H6, x, z); S.box(x, (y0 + 0.62) / 2, z, 0.4, 0.62 - y0, 0.34, 0xd8cfb8, M.STONE); S.box(x, 0.64, z, 0.46, 0.05, 0.4, 0xc7bda4); S.box(x, 0.74, z, 0.33, 0.16, 0.27, 0xf2cf83, M.LAMP); S.cyl(x, z, 0.82, 1.06, 0.29, 0.03, 4, 0x5f9a86); S.ball(x, 1.08, z, 0.025, 0.035, 0.025, 5, 0x5f9a86); }
  { const R = new Shape(), L = (DRAW.x1 - DRAW.x0) / 2, w = DRAW.hw; // a leaf from its hinge at the origin toward +x
    R.box(L / 2, -0.012, 0, L, 0.02, w * 2, FELT, M.FABRIC); R.box(L / 2, -0.07, 0, L, 0.08, w * 2 - 0.06, 0x4d2320);
    for (const s of [-1, 1]) { const z = s * (w + 0.035), q = (x: number): V3 => [x, 0.05 + 0.25 * (1 - (x / L) ** 2 * 0.55), z]; for (let i = 0; i < 4; i++) { const a = (i / 4) * L, b = ((i + 1) / 4) * L; R.beam(q(a), q(b), 0.035, MAROON); R.beam([a, 0.0, z], [b, 0.0, z], 0.045, MAROON); R.beam([b, 0.0, z], q(b), 0.024, MAROON); R.beam(i % 2 ? [b, 0, z] : [a, 0, z], i % 2 ? q(a) : q(b), 0.02, MAROON); } R.beam([0, 0, z], q(0), 0.045, MAROON); }
    leaves = new THREE.InstancedMesh(geometry(R.done()), SWEPT, 2);
    leaves.castShadow = leaves.receiveShadow = true; leaves.frustumCulled = false; }
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), V1 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  const raise = (a: number) => { [[DRAW.x0, 0], [DRAW.x1, PI]].forEach(([x, turn], i) => { const [X, Z] = at(H6, x, 0); leaves.setMatrixAt(i, M4.compose(V1.set(X, course.base[6], Z), QT.setFromEuler(EU.set(0, H6.a + turn, a, 'YXZ')), ONE)); }); leaves.instanceMatrix.needsUpdate = true; };
  let raised = 0;
  raise(raised);

  // 7: the rock, and stones on the strip between the two lanes.
  on(H7);
  boulder(S, ROCK.x, 0.32, ROCK.z, ROCK.r * 0.98, 0.72, 0x9b968a, 11, rnd);
  S.cyl(ROCK.x, ROCK.z, lowAt(H7, ROCK.x, ROCK.z), 0.01, ROCK.r + 0.016, ROCK.r + 0.016, 20, 0x8f8a7e, M.ROCK, false);
  S.cyl(ROCK.x, ROCK.z, 0.01, 0.08, ROCK.r + 0.016, ROCK.r - 0.06, 20, 0x8f8a7e, M.ROCK);
  for (let i = 0; i < 7; i++) boulder(S, 3 - i * 0.52, lowAt(H7, 3 - i * 0.52, -1.6) + 0.2, -1.6 + (rnd() - 0.5) * 0.7, 0.16 + rnd() * 0.16, 0.14 + rnd() * 0.12, 0xa29d90, 6, rnd);
  { const [X, Z] = at(H7, ROCK.x, ROCK.z); BB.post(X, Z, ROCK.r * 0.9, course.base[7] - 0.6, course.base[7] + 0.95); }

  // 8: the lower level, and the city on top of it.
  on(H8);
  const CX0 = CITY.x0, CX1 = CITY.x1, CT = 0.46, lane = 1.05;
  for (const [a, b] of [[-lane, -0.83], [-0.53, -0.15], [0.15, 0.53], [0.83, lane]]) S.box((CX0 + CX1) / 2, CT / 2 - 0.02, (a + b) / 2, CX1 - CX0, CT, b - a, 0xa9a498, M.CONCRETE, 'b');
  S.box((CX0 + CX1) / 2, CT - 0.06, 0, CX1 - CX0 + 0.06, 0.13, lane * 2 + 0.06, 0xbdb7a8, M.CONCRETE);
  for (const z of CITY.z) S.box((CX0 + CX1) / 2, 0.13, z, 0.02, 0.3, 0.3, 0x141617); // dark inside
  for (const x of [CX0 - 0.04, CX1 + 0.04]) { for (let i = 0; i <= 10; i++) S.box(x, CT + 0.045, -lane + (i / 10) * lane * 2, 0.018, 0.09, 0.018, 0xcfc8b6); S.box(x, CT + 0.092, 0, 0.026, 0.014, lane * 2, 0xcfc8b6); }
  skyline(S, CX0, CX1, CT + 0.005, rnd);
  blockIn(H8, CX0, CX1, -lane, lane, course.base[8] - 0.3, course.base[8] + 2.2);

  // 9: sauce and cheese are painted on; the crust is the border.
  on(H9);
  { const [X, Z] = toWorld(H9, PAN.x, 0); BB.floors.flat(X - 0.06, Z - 0.06, X + 0.06, Z + 0.06, course.base[9] + H9.h(PAN.x, 0, 0)!, 0.25, C.LAWN); } // the very middle
  for (let i = 0; i < 44; i++) { const a = i * 2.4 + rnd() * 0.7, r = 0.28 + Math.sqrt((i + rnd()) / 44) * 1.32, x = PAN.x + cos(a) * r, z = sin(a) * r, q = 0.09 + rnd() * 0.12, n = 9, basil = i % 6 === 0, y = (u: number, v: number) => H9.h(u, v, 0)! + 0.007, c = basil ? 0x2f7a3a : i % 4 ? 0xefcf7c : 0xd85a35; if (r + q > PAN.r - 0.02) continue; for (let k = 0; k < n; k++) { const b = (k / n) * PI * 2, d = ((k + 1) / n) * PI * 2, p = (e: number): V3 => { const w = q * (0.75 + 0.3 * sin(e * 2 + i)) * (basil ? 0.6 : 1), u = x + cos(e) * w, v = z + sin(e) * w * (basil ? 1.7 : 1); return [u, y(u, v), v]; }; F.quad([x, y(x, z), z], [x, y(x, z), z], p(b), p(d), c, M.FABRIC); F.quad([x, y(x, z), z], [x, y(x, z), z], p(d), p(b), c, M.FABRIC); } }

  water(S, ground, rnd);
  S.at(0, 0, 0);
  fence(BB, ground);
  for (const [x, z] of LAMPS) { const y = ground(x, z), X = x - MID.x, Z = z - MID.z; S.at(X, y, Z, Math.atan2(-(MID.z - z), MID.x - x)); S.cyl(0, 0, -0.3, 0.35, 0.11, 0.09, 8, 0x2f4a3d); S.cyl(0, 0, 0.35, 4.1, 0.05, 0.038, 7, 0x2f4a3d); S.beam([0, 4.05, 0], [0.5, 4.2, 0], 0.045, 0x2f4a3d); S.cyl(0.5, 0, 3.98, 4.2, 0.2, 0.05, 10, 0x2f4a3d); S.ball(0.5, 3.96, 0, 0.13, 0.1, 0.13, 6, 0xfff1d2, M.LAMP); BB.post(X, Z, 0.09, y - 0.5, y + 4); }
  S.at(0, 0, 0);
  hut(BB, g, signs, rnd);
  boards(signs, HOLES, S, ground);
  const pins = tees(signs, F, HOLES, MID, (x, z) => ground(x, z), (h) => !!g.store.data.counts[`ace:${h.id}`]);

  // The keeper, and what they are doing.
  const f = folk(seeded(77)); f.wear = WEAR.apron | WEAR.cap; f.accent = 0x3d6b57;
  const [kx, ky, kz] = [HUT.x + 0.85, ground(HUT.x - 1.6, HUT.z) + 0.16, HUT.z + 0.35];
  const keeper: Person = kit.people.add({ x: kx, y: ky, z: kz, yaw: PI / 2, mode: 'lean', folk: f });

  // Fades out toward its sides where the shader knows how to (`soft`).
  const evening = { ...EVENING, y0: -5, y1: 32, level: 0, keep: 1, soft: 13, color: 0xffedcf } as Room;
  const art = signs.mesh(0.3, true), green = solid(F);
  pins(art);
  green.material = SWEPT;
  let bell = false, creak = 0;
  const built = BB.built({
    extra: [art, green, mill, leaves, flags(HOLES, MID)],
    rooms: [{ x: HUT.x, z: HUT.z, a: PI, hx: 1.05, hz: 1.45, y0: ky - 0.1, y1: ky + 2.6, level: 0.55, keep: 0.55, color: 0xffe2b0 }, evening],
    update: (dt, dist) => {
      const wind = hypot(...g.stage.conditions.wind), rate = 0.72 + min(1, wind / 14) * 0.65;
      for (const h of HOLES) course.clock[h.id] += dt * (h.id === 3 ? rate : 1);
      evening.level = 0.24 * U.uNight.value;
      if (dist > 150) return;
      mill.rotation.x = -course.clock[3] * MILL.turn.v;
      const a = leaf(course.clock[6]);
      if (a !== raised) raise(raised = a);
      const near = audio.near(H6.x, H6.z, 45);
      if (a > 0 && !bell) { bell = true; for (let i = 0; i < 5; i++) { audio.tone(1480, 0.05 * near, 0.22, 'triangle', i * 0.34); audio.tone(2220, 0.02 * near, 0.18, 'sine', i * 0.34); } } else if (a === 0 && bell) { bell = false; audio.play('bump', 0.25 * near); }
      if (a > 0 && a < DRAW.max && (creak -= dt) < 0) { creak = 0.5; audio.tone(120, 0.03 * near, 0.4, 'sawtooth', 0, 0.05, 150); }
      const P = g.player, d = hypot(P.x - kx, P.z - kz);
      keeper.mode = d < 5 && !g.act ? 'stand' : 'lean';
      keeper.yaw += (((d < 5 ? Math.atan2(kx - P.x, kz - P.z) : PI / 2) - keeper.yaw + PI * 3) % (PI * 2) - PI) * (1 - Math.exp(-5 * dt));
    },
    dispose: () => { kit.people.remove(keeper); for (const h of HOLES) { course.star.delete(h.id); course.flag.delete(h.id); } },
  });
  built.root!.userData.course = course; // for tests
  return built;
}

/** Sheets of water over the mapped ponds and streams, with stones along the edge. */
function water(S: Shape, ground: (x: number, z: number) => number, rnd: () => number) {
  S.at(-MID.x, 0, -MID.z);
  const C1 = 0x4f9fae, stone = (x: number, z: number, r: number, y = ground(x, z)) => { S.at(x - MID.x, y + r * 0.12, z - MID.z, rnd() * 6); S.ball(0, 0, 0, r, r * 0.62, r * (0.8 + rnd() * 0.25), r < 0.21 ? 4 : 5, shade(0xa7a294, 0.85 + rnd() * 0.3), M.ROCK); S.at(-MID.x, 0, -MID.z); };
  PONDS.forEach((p) => {
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length, inside = [[cx, cz], ...p.map(([x, z]) => [cx + (x - cx) * 0.7, cz + (z - cz) * 0.7])].map(([x, z]) => ground(x, z)), rim = p.map(([x, z]) => ground(x, z)), y = max(max(...inside) + 0.03, min(...rim) - 0.05), out = p.map(([x, z]) => [cx + (x - cx) * 1.06, cz + (z - cz) * 1.06]);
    const turn = p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) > 0; // seen from above, x right and z down
    out.forEach((q, i) => { const r = out[(i + 1) % out.length], a: V3 = [q[0], y, q[1]], b: V3 = [r[0], y, r[1]]; if (turn) S.quad([cx, y, cz], [cx, y, cz], b, a, C1, M.POOL); else S.quad([cx, y, cz], [cx, y, cz], a, b, C1, M.POOL); });
    // A shore of pebbles between the water and the grass.
    const ring = (k: number) => p.map(([x, z]): V3 => { const X = cx + (x - cx) * k, Z = cz + (z - cz) * k; return [X, ground(X, Z) + 0.03, Z]; }), rings = [ring(0.55), ring(0.82), ring(1.12)];
    for (let j = 0; j < 2; j++) p.forEach((_, i) => { const m = (i + 1) % p.length, a = rings[j][i], b = rings[j][m], c = rings[j + 1][m], d = rings[j + 1][i]; if (turn) S.quad(a, b, c, d, 0xa39c8a, M.ROCK); else S.quad(b, a, d, c, 0xa39c8a, M.ROCK); });
    p.forEach((q, i) => { const r = p[(i + 1) % p.length], l = hypot(r[0] - q[0], r[1] - q[1]), n = max(1, Math.round(l / 0.85)); for (let k = 0; k < n; k++) { const f = (k + rnd() * 0.5) / n; stone(cx + (q[0] + (r[0] - q[0]) * f - cx) * 1.1, cz + (q[1] + (r[1] - q[1]) * f - cz) * 1.1, 0.19 + rnd() * 0.2); } });
  });
  for (const s of STREAMS) {
    const P: P2[] = [];
    for (let i = 0; i + 1 < s.length; i++) { const a = s[i], b = s[i + 1], n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 0.55)); for (let k = 0; k < n; k++) P.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); }
    P.push(s[s.length - 1]);
    const side = P.map((_, i): P2 => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), hw = (i: number) => 0.42 + 0.1 * sin(i * 0.7);
    for (let i = 0; i + 1 < P.length; i++) {
      const p = (j: number, k: number): V3 => { const w = hw(j) * k, x = P[j][0] + side[j][0] * w, z = P[j][1] + side[j][1] * w; return [x, max(ground(P[j][0], P[j][1]), ground(x, z)) + 0.035, z]; };
      S.quad(p(i, 1), p(i + 1, 1), p(i + 1, -1), p(i, -1), C1, M.POOL, false);
      for (const k of [-1, 1]) if (rnd() < 0.42) stone(P[i][0] + side[i][0] * (hw(i) + 0.08) * k, P[i][1] + side[i][1] * (hw(i) + 0.08) * k, 0.12 + rnd() * 0.14);
    }
  }
}

function fence(BB: Builder, ground: (x: number, z: number) => number) {
  const S = BB.draw, W = 0x8a6a48;
  for (const line of FENCE) for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], l = hypot(bx - ax, bz - az), n = max(1, Math.round(l / 2.3));
    for (let k = 0; k < n; k++) {
      const p = (f: number): V3 => { const x = ax + (bx - ax) * f, z = az + (bz - az) * f; return [x - MID.x, ground(x, z), z - MID.z]; }, a = p(k / n), b = p((k + 1) / n), up = (v: V3, y: number): V3 => [v[0], v[1] + y, v[2]];
      S.beam(up(a, -0.2), up(a, 0.86), 0.085, W); S.box(a[0], a[1] + 0.875, a[2], 0.11, 0.03, 0.11, WHITE, 0, 'b');
      for (const y of [0.36, 0.7]) S.beam(up(a, y), up(b, y), 0.055, W);
      if (k === n - 1 && i === line.length - 2) { S.beam(up(b, -0.2), up(b, 0.86), 0.085, W); S.box(b[0], b[1] + 0.875, b[2], 0.11, 0.03, 0.11, WHITE, 0, 'b'); }
      BB.fence(a[0], a[2], b[0], b[2], min(a[1], b[1]) - 0.3, max(a[1], b[1]) + 0.86);
    }
  }
}

/** The hut by the entrance, open to the west. */
export const HUT = { x: 1248.9, z: -1537.3 };
function hut(BB: Builder, g: Game, signs: Boards, rnd: () => number) {
  const y = g.world.surface(HUT.x - 1.5, HUT.z).y, H = new Builder(HUT.x, y, HUT.z, PI), S = BB.draw, CREAM = 0xf0e6cd, GREEN = 0x2f6b4d;
  // Its own frame: +x is the front, to the west; +z is north.
  const box = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, color: number, code = 0, solidToo = false) => { S.at(HUT.x - MID.x, y, HUT.z - MID.z, PI); S.box(cx, cy, cz, sx, sy, sz, color, code); if (solidToo) H.block([[cx - sx / 2, cz - sz / 2], [cx + sx / 2, cz - sz / 2], [cx + sx / 2, cz + sz / 2], [cx - sx / 2, cz + sz / 2]], cy - sy / 2, cy + sy / 2); };
  box(0, 0.02, 0, 2.3, 0.28, 3.1, STONE, M.CONCRETE);
  box(-1.08, 1.32, 0, 0.09, 2.34, 3.0, CREAM, M.BOARDS, true);
  for (const s of [-1, 1]) box(0, 1.32, s * 1.46, 2.16, 2.34, 0.09, CREAM, M.BOARDS, true);
  box(1.05, 0.6, 0, 0.09, 0.9, 2.84, GREEN, M.BOARDS, true); // counter front
  box(1.12, 1.07, 0, 0.46, 0.05, 2.9, 0xb98a55, M.BOARDS);
  for (const s of [-1, 1]) box(1.05, 1.65, s * 1.3, 0.09, 1.2, 0.24, CREAM, M.BOARDS, true);
  box(1.05, 2.34, 0, 0.09, 0.3, 2.84, CREAM, M.BOARDS);
  H.block([[0.98, -1.4], [1.1, -1.4], [1.1, 1.4], [0.98, 1.4]], 1, 2.5);
  H.block([[-1.35, -1.78], [1.45, -1.78], [1.45, 1.78], [-1.35, 1.78]], 2.44, 2.8); // the roof: whoever comes down on it with the jetpack must not fall in behind the counter
  S.at(HUT.x - MID.x, y, HUT.z - MID.z, PI);
  // Gable roof with its ridge front to back.
  { const e = 1.78, r = 0.72, x0 = -1.35, x1 = 1.45, y0 = 2.42; for (const s of [1, -1]) { const p = (x: number, k: number, o = 0): V3 => [x, y0 + r * (1 - k) + o, s * e * k]; const t = [p(x0, 1, 0.06), p(x1, 1, 0.06), p(x1, 0, 0.06), p(x0, 0, 0.06)], u = [p(x0, 1), p(x1, 1), p(x1, 0), p(x0, 0)]; if (s > 0) { S.quad(t[0], t[1], t[2], t[3], 0x4b5a52, M.SHINGLE); S.quad(u[1], u[0], u[3], u[2], CREAM); S.quad(u[0], u[1], t[1], t[0], GREEN); } else { S.quad(t[1], t[0], t[3], t[2], 0x4b5a52, M.SHINGLE); S.quad(u[0], u[1], u[2], u[3], CREAM); S.quad(u[1], u[0], t[0], t[1], GREEN); }
      for (const [x, d] of [[x1, 1], [x0, -1]]) { const a = p(x, 1), b = p(x, 0), c = p(x, 0, 0.06), q = p(x, 1, 0.06); if (d * s > 0) S.quad(a, b, c, q, GREEN); else S.quad(b, a, q, c, GREEN); } }
    for (const [x, d] of [[1.095, 1], [-1.125, -1]]) { const h = r * (1 - 1.5 / e); if (d > 0) S.quad([x, y0 + h, 1.5], [x, y0 + h, -1.5], [x, y0 + r, 0], [x, y0 + r, 0], CREAM, M.BOARDS); else S.quad([x, y0 + h, -1.5], [x, y0 + h, 1.5], [x, y0 + r, 0], [x, y0 + r, 0], CREAM, M.BOARDS); S.quad([x, y0 - 0.02, d * 1.5], [x, y0 - 0.02, -d * 1.5], [x, y0 + h, -d * 1.5], [x, y0 + h, d * 1.5], CREAM, M.BOARDS); } }
  // Striped awning.
  for (let i = 0; i < 12; i++) { const z0 = 1.45 - i * (2.9 / 12), z1 = z0 - 2.9 / 12, c = i % 2 ? WHITE : 0xc9382f; S.quad([1.72, 2.02, z0], [1.72, 2.02, z1], [1.1, 2.4, z1], [1.1, 2.4, z0], c, 0, true); S.quad([1.72, 1.9, z0], [1.72, 1.9, z1], [1.72, 2.02, z1], [1.72, 2.02, z0], c, 0, true); }
  // Shelves, balls, putters in a rack on the front corner, a small bucket.
  for (const h of [1.15, 1.6, 2.05]) S.box(-0.9, h, 0, 0.26, 0.03, 2.7, 0xb98a55);
  const cols = [0xe4002b, 0xf0c33c, 0x3a8fd0, 0xf3efe4, 0x3f8f5b, 0xe88a3a, 0x8f5bb0];
  for (let i = 0; i < 26; i++) S.ball(-0.9 + (rnd() - 0.5) * 0.12, [1.2, 1.65][i % 2], -1.25 + i * 0.1, 0.034, 0.034, 0.034, 4, cols[i % 7]);
  for (let i = 0; i < 7; i++) { const z = 1.15 - i * 0.075; S.tube([[1.16, 0.18, z], [1.13, 0.98, z]], [0.007, 0.008], 5, 0xb9bec2); S.tube([[1.133, 0.86, z], [1.128, 1.03, z]], [0.014, 0.014], 6, cols[i % 7]); S.box(1.19, 0.17, z + 0.01, 0.11, 0.03, 0.03, 0x8a9094); }
  S.box(1.15, 0.9, 0.92, 0.05, 0.03, 0.6, 0x6b4d30);
  S.cyl(1.2, -0.9, 1.095, 1.28, 0.09, 0.11, 10, 0x3a8fd0); for (let i = 0; i < 6; i++) S.ball(1.2 + cos(i) * 0.05, 1.29, -0.9 + sin(i) * 0.05, 0.034, 0.034, 0.034, 4, cols[(i + 2) % 7]);
  S.cyl(0.1, 0, 2.28, 2.36, 0.1, 0.02, 8, 0xffe6b0, M.LAMP);
  BB.solids.prisms.push(...H.solids.prisms);
  const X = (lx: number, lz: number): P2 => [HUT.x - lx - MID.x, HUT.z - lz - MID.z];
  const name = signs.draw(2.5, 0.5, (c, w, h) => { c.fillStyle = '#2f6b4d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0e6cd'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16); letters(c, 'DIVERSEY MINIATURE GOLF', w / 2, h / 2, w * 0.9, h * 0.6, '#f7f0dc', 800); });
  const [sx, sz] = X(1.545, 0); signs.put(name, sx, y + 2.75, sz, PI);
  S.at(HUT.x - MID.x, y, HUT.z - MID.z, PI); S.box(1.5, 2.75, 0, 0.07, 0.54, 2.54, GREEN); for (const s of [-1, 1]) S.beam([1.48, 2.5, s * 0.8], [1.12, 2.5, s * 0.8], 0.05, GREEN);
  const card = signs.draw(0.62, 0.62, (c, w, h) => { c.fillStyle = '#22302a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b98a55'; c.lineWidth = 9; c.strokeRect(4, 4, w - 8, h - 8); ['NINE HOLES', 'PAR 24', 'PUTTER AND', 'BALL INCLUDED'].forEach((t, i) => letters(c, t, w / 2, h * (0.2 + i * 0.2), w * 0.82, h * (i === 1 ? 0.22 : 0.15), i === 1 ? '#ffd166' : '#f7f0dc')); });
  const [cx, cz] = X(1.105, -1.18); signs.put(card, cx, y + 0.62, cz, PI);
}

/** A sign beside each tee, letters 9 cm high, and room for a star. Gives a function that takes the finished artwork: from then on `course.star` can put the stars up. */
export function tees(signs: Boards, S: Shape, holes: Hole[], mid: { x: number; z: number }, ground: (x: number, z: number) => number, has: (h: Hole) => boolean, look: { paper: string; ink: string; band: string; post: number } = { paper: '#f7f0dc', ink: '#17252f', band: '#c4202c', post: 0x8a6a48 }, where: (h: Hole) => P2 = (h) => [1.55, h.hw + 0.62]) {
  const W = 1.02, H = 0.66, star6 = signs.draw(0.2, 0.2, (c, w, h) => { star(c, w / 2, h / 2, w * 0.49, '#f7f0dc'); star(c, w / 2, h / 2, w * 0.42); }, 320), spots: [Hole, number, V3[]][] = [];
  holes.forEach((h, i) => {
    // Long names go into two lines, broken where they are about even.
    const words = h.name.split(' '); let cut = 0, best = 99;
    if (h.name.length > 11) for (let k = 1; k < words.length; k++) { const d = Math.abs(words.slice(0, k).join(' ').length - words.slice(k).join(' ').length); if (d < best) { best = d; cut = k; } }
    const lines = cut ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [h.name];
    const s = signs.draw(W, H, (c, w, hh) => {
      c.fillStyle = look.paper; c.fillRect(0, 0, w, hh); c.fillStyle = look.band; c.fillRect(0, 0, w * 0.3, hh);
      const m = w / W; // pixels a metre
      letters(c, String(i + 1), w * 0.15, hh * 0.5, w * 0.26, 0.42 * m, '#fff', 850);
      lines.forEach((t, k) => letters(c, t, w * 0.655, hh * (lines.length > 1 ? 0.2 + k * 0.235 : 0.29), w * 0.62, 0.137 * m, look.ink, 800));
      letters(c, `PAR ${h.par}`, w * 0.655, hh * 0.78, w * 0.4, 0.137 * m, '#2f6b4d', 800);
    }, 250);
    // On the right and a little ahead, where the golfer does not stand in front of it.
    const [px, pz] = where(h), [X0, Z0] = toWorld(h, px, pz), X = X0 - mid.x, Z = Z0 - mid.z, y0 = ground(X0, Z0), y = course.base[h.id] + h.h(0, 0, 0)!;
    // Faces whoever stands at the tee.
    const a = h.a + PI - 0.12, c = cos(a), n = sin(a), up = y + 0.9;
    S.at(0, 0, 0); for (const k of [-0.36, 0.36]) S.beam([X - n * k, y0 - 0.2, Z - c * k], [X - n * k, up, Z - c * k], 0.05, look.post, SHY);
    S.at(X, up, Z, a); S.box(0.02, 0, 0, 0.045, H + 0.05, W + 0.05, look.post, SHY);
    signs.put(s, X + c * 0.052, up, Z - n * 0.052, a);
    // The star sits on the upper right corner, a little crooked.
    const q = (u: number, v: number): V3 => { const e = 0.16, k = W / 2 - 0.05 + (u * cos(e) - v * sin(e)) * 0.125, w = H / 2 - 0.05 + (u * sin(e) + v * cos(e)) * 0.125; return [X + c * 0.058 - n * k, up + w, Z - n * 0.058 - c * k]; }, full = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)];
    spots.push([h, signs.next, full]);
    if (has(h)) signs.quad(star6, full[0], full[1], full[2], full[3]); else { const o = full[0]; signs.quad(star6, o, o, o, o, [c, 0, -n]); }
  });
  return (art: THREE.Mesh) => { for (const [h, k, p] of spots) course.star.set(h.id, () => { const v = art.geometry.getAttribute('position'); p.forEach((q, i) => v.setXYZ(k + i, q[0], q[1], q[2])); v.needsUpdate = true; }); };
}

/** A folding board on the ground, the same on both sides, its faces toward the turn and away from it. */
export function folding(S: Shape, art: Boards, x: number, y: number, z: number, turn: number, s: ReturnType<Boards['draw']>) {
  S.at(x, y, z, turn); for (const q of [-1, 1]) { const u = q * 0.235, m = q * 0.03; S.quad([u, 0.03, -0.33 * q], [u, 0.03, 0.33 * q], [m, 0.95, 0.33 * q], [m, 0.95, -0.33 * q], 0x7b5a3a, M.BOARDS, true); }
  const c = cos(turn), n = sin(turn), v = (u: number, e: number, r: number): V3 => [x + u * c + r * n, y + e, z - u * n + r * c];
  for (const q of [-1, 1]) { const at = (e: number) => q * (0.235 - 0.205 * ((e - 0.03) / 0.92) + 0.008); art.quad(s, v(at(0.07), 0.07, 0.31 * q), v(at(0.07), 0.07, -0.31 * q), v(at(0.92), 0.92, -0.31 * q), v(at(0.92), 0.92, 0.31 * q)); }
  S.at(0, 0, 0);
}

/** The marquee, the scoreboard, the city's street sign and what the pan has to say. */
function boards(signs: Boards, holes: Hole[], S: Shape, ground: (x: number, z: number) => number) {
  const local = (h: Hole, x: number, z: number): P2 => { const [X, Z] = toWorld(h, x, z); return [X - MID.x, Z - MID.z]; };
  const p = holes[4], base = course.base[5];
  const m = signs.draw(1.86, 0.84, (c, w, h) => { c.fillStyle = '#c4202c'; c.fillRect(0, 0, w, h); letters(c, 'WRIGLEY GREEN', w / 2, h * 0.2, w * 0.9, h * 0.27, '#fff', 800); letters(c, 'HOME OF THE', w / 2, h * 0.43, w * 0.5, h * 0.15, '#fff', 700); letters(c, 'THREE-PUTT', w / 2, h * 0.63, w * 0.84, h * 0.25, '#fff', 800); c.fillStyle = '#15181b'; c.fillRect(w * 0.06, h * 0.79, w * 0.88, h * 0.16); letters(c, 'TODAY   PAR 3   NO KETCHUP', w / 2, h * 0.87, w * 0.8, h * 0.12, '#ffd98a', 600); });
  for (const s of [-1, 1]) { const [X, Z] = local(p, PARK.gate + PARK.deep / 2 + s * 0.088, 0); signs.put(m, X, base + 0.93, Z, s < 0 ? p.a + PI : p.a); }
  const b = signs.draw(1.4, 0.54, (c, w, h) => { c.fillStyle = '#1f4d38'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8ead9'; c.lineWidth = 2; for (let i = 0; i < 3; i++) c.strokeRect(w * 0.03, h * (0.08 + i * 0.3), w * 0.94, h * 0.26); ['VISITORS', 'CHICAGO'].forEach((t, i) => letters(c, t, w * 0.17, h * (0.52 + i * 0.3), w * 0.24, h * 0.17, '#e8ead9')); for (let k = 0; k < 9; k++) { letters(c, String(k + 1), w * (0.36 + k * 0.057), h * 0.21, w * 0.05, h * 0.17, '#e8ead9'); letters(c, k === 6 ? '1' : '0', w * (0.36 + k * 0.057), h * 0.52, w * 0.05, h * 0.17, '#e8ead9'); letters(c, k === 2 ? '3' : k === 7 ? '2' : k === 8 ? '' : '0', w * (0.36 + k * 0.057), h * 0.82, w * 0.05, h * 0.17, '#ffd98a'); } letters(c, 'R', w * 0.92, h * 0.21, w * 0.05, h * 0.17, '#e8ead9'); letters(c, '1', w * 0.92, h * 0.52, w * 0.05, h * 0.17, '#e8ead9'); letters(c, '5', w * 0.92, h * 0.82, w * 0.05, h * 0.17, '#ffd98a'); });
  { const [X, Z] = local(p, PARK.hx + PARK.r + 0.34 - 0.088, 0); signs.put(b, X, base + 0.62, Z, p.a + PI); }
  // Infield of felt in another colour, laid over the mound.
  const f = signs.draw(3, 3, (c, w) => { c.translate(w / 2, w * 0.985); const q = w * 0.66; c.rotate(-PI / 4); c.fillStyle = '#b07a4a'; c.beginPath(); c.moveTo(-q * 0.02, q * 0.02); c.arc(0, 0, q * 1.02, 0, -PI / 2, true); c.fill(); c.fillStyle = '#35985d'; c.fillRect(q * 0.1, -q * 0.62, q * 0.52, q * 0.52); c.fillStyle = '#b07a4a'; c.beginPath(); c.arc(q * 0.34, -q * 0.34, q * 0.105, 0, 7); c.fill(); c.beginPath(); c.arc(0, 0, q * 0.14, 0, -PI / 2, true); c.lineTo(0, 0); c.fill(); c.fillStyle = '#fbf8ee'; for (const [x, y] of [[0.66, -0.03], [0.65, -0.65], [0.03, -0.66]]) c.fillRect(q * x - 6, q * y - 6, 12, 12); }, 110);
  // On the grid of the felt itself, so that the two never cut through each other.
  { const q = p.patches[2], at = (i: number, j: number): [V3, number[]] => { const [x, z] = q.at(i / q.nu, j / q.nv), [X, Z] = local(p, x, z); return [[X, base + p.h(x, z, 0)! + 0.007, Z], [min(1, max(0, z / 3 + 0.5)), min(1, max(0, (x - PARK.hx - 0.03) / 3))]]; };
    for (let i = 0; i < q.nu; i++) for (let j = 0; j * (PARK.r - 0.32) < 1.75 * q.nv; j++) { const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; signs.skew(f, c.map((k) => k[0]), c.map((k) => k[1])); } }
  const t = holes[7], g8 = signs.draw(0.9, 0.17, (c, w, h) => { c.fillStyle = '#00693e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8); letters(c, 'LOWER WACKER DR', w / 2, h / 2, w * 0.88, h * 0.64, '#fff', 700); });
  { const [X, Z] = local(t, CITY.x0 - 0.052, 0); signs.put(g8, X, course.base[8] + 0.385, Z, t.a + PI); }
  const last = holes[8], v = signs.draw(0.7, 0.3, (c, w, h) => { c.fillStyle = '#f7f0dc'; c.fillRect(0, 0, w, h); letters(c, 'NO VOLCANO', w / 2, h * 0.34, w * 0.9, h * 0.42, '#c4202c', 850); letters(c, 'Budget', w / 2, h * 0.74, w * 0.6, h * 0.3, '#17252f', 600); });
  { const [X, Z] = local(last, PAN.x + PAN.r + 0.5, 0), y0 = ground(X + MID.x, Z + MID.z), y = course.base[9]; S.at(0, 0, 0); S.beam([X, y0 - 0.2, Z], [X, y + 0.75, Z], 0.05, 0x8a6a48); const c = cos(last.a + PI), n = sin(last.a + PI); signs.put(v, X + c * 0.04, y + 0.6, Z - n * 0.04, last.a + PI); S.at(X, y + 0.6, Z, last.a + PI); S.box(0.01, 0, 0, 0.03, 0.33, 0.73, 0x8a6a48); }
}
