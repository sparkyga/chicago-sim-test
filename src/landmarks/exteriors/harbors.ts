import * as THREE from 'three';
import { M, PROP } from '../../game/art';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { C, isWater } from '../../world/classes';
import { warm, type Kit } from './kit';
import { bar } from './roofs';

const G = M.GLOSS;
type Dock = [number, number, number, number];
/** Middle lines of the main docks, from OpenStreetMap. */
export const BELMONT: Dock[] = [[942.9, -2902.7, 871.4, -2881.4], [993.8, -2882.7, 880, -2843.2], [1040.8, -2862.4, 884.9, -2804.9], [1060, -2828.8, 894.1, -2766.3], [1081.2, -2791.8, 912.8, -2729], [1080.7, -2742.1, 925.4, -2683.7], [1096.4, -2697.4, 942.9, -2641.9], [1114, -2647.4, 976.2, -2595.8], [1134.8, -2586.3, 1000.9, -2539]];
export const DIVERSEY: Dock[] = [[1259, -1392.9, 1405.9, -1398], [1244.5, -1358.3, 1401.3, -1364.6], [1240.5, -1323.1, 1396.5, -1328.8], [1236.7, -1286.5, 1383.7, -1291.7], [1237.5, -1243.3, 1388.5, -1248.8], [1253.1, -1153.2, 1397, -1158.4], [1278.4, -1085.7, 1357.2, -1117.6], [1294.8, -1038.6, 1397.2, -1080.4], [1310.4, -988.7, 1403.5, -1024.7], [1321.6, -946.5, 1414, -982.4], [1331.2, -906.2, 1423.9, -940.3], [1339.1, -866.9, 1422.5, -898.3], [1351.5, -829.6, 1420.7, -857.5]];

/** Hull along +x: sections from stern to bow as [x, half width, height of the deck]. */
function hull(S: Shape, sec: [number, number, number][], side: number, deck: number, stripe: number) {
  for (let i = 0; i + 1 < sec.length; i++) {
    const [a, w, h] = sec[i], [b, v, g] = sec[i + 1];
    for (const s of [1, -1]) {
      const P = (x: number, y: number, z: number) => [x, y, z * s], q = [P(a, -0.35, w * 0.55), P(b, -0.35, v * 0.55), P(b, g - 0.16, v), P(a, h - 0.16, w)], r = [P(a, h - 0.16, w), P(b, g - 0.16, v), P(b, g, v), P(a, h, w)];
      if (s > 0) { S.quad(q[0], q[1], q[2], q[3], side, G); S.quad(r[0], r[1], r[2], r[3], stripe, G); } else { S.quad(q[1], q[0], q[3], q[2], side, G); S.quad(r[1], r[0], r[3], r[2], stripe, G); }
    }
    S.quad([a, h, w], [b, g, v], [b, g, -v], [a, h, -w], deck);
  }
  const [a, w, h] = sec[0];
  S.quad([a, -0.35, -w * 0.55], [a, -0.35, w * 0.55], [a, h, w], [a, h, -w], side, G);
}
function sail(side: number, stripe: number, cover: number) {
  const S = new Shape();
  hull(S, [[-3.9, 0.95, 0.75], [-2, 1.35, 0.72], [0.6, 1.38, 0.78], [2.8, 0.8, 0.92], [4.2, 0, 1.06]], side, 0xe9e4d6, stripe);
  S.box(0.1, 0.98, 0, 3, 0.42, 1.5, 0xf3efe5, 0, 'b'); S.box(0.1, 0.98, 0, 2.3, 0.16, 1.53, 0x2c363c, M.GLASS, 'tb'); S.box(-2.6, 0.7, 0, 1.8, 0.1, 1.5, 0x9a7a52, M.BOARDS, 'b');
  S.cyl(0.9, 0, 0.9, 11.6, 0.075, 0.05, 6, 0xd5dadb, G, false); bar(S, [0.9, 2.05, 0], [-2.7, 2, 0], 0.09, 0xd5dadb, G); S.tube([[0.75, 2.22, 0], [-1, 2.2, 0], [-2.6, 2.12, 0]], [0.13, 0.15, 0.09], 6, cover, M.FABRIC);
  S.beam([0.9, 7.6, -0.55], [0.9, 7.6, 0.55], 0.05, 0xd5dadb, G); for (const [x, z] of [[4.15, 0], [-3.8, 0]]) S.beam([x, 1, z], [0.9, 11.4, 0], 0.022, 0x8d9598);
  return S;
}
function motor() {
  const S = new Shape();
  hull(S, [[-3.6, 1.3, 0.95], [-1, 1.45, 1.0], [1.5, 1.25, 1.12], [3.2, 0.65, 1.28], [4.1, 0, 1.4]], 0xf4f1ea, 0xe9e4d6, 0x24406e);
  S.box(0.3, 1.45, 0, 2.6, 0.8, 1.9, 0xf4f1ea, G, 'b'); S.quad([1.6, 1.85, 0.9], [1.6, 1.85, -0.9], [0.9, 2.5, -0.8], [0.9, 2.5, 0.8], 0x2c363c, M.GLASS, true); S.box(-0.2, 2.6, 0, 2.6, 0.08, 1.9, 0xf4f1ea); for (const s of [1, -1]) S.beam([-1.4, 1.1, s * 0.85], [-1.4, 2.6, s * 0.85], 0.06, 0xd5dadb, G);
  S.box(-2.6, 1.05, 0, 1.4, 0.35, 1.7, 0x5b7fa6, M.FABRIC, 'b'); S.box(-3.75, 0.9, 0, 0.4, 0.9, 0.5, 0x24282a, G);
  return S;
}
/** A larger cruiser with a flying bridge under a blue top. */
function cruiser() {
  const S = new Shape();
  hull(S, [[-4.4, 1.5, 1.05], [-1.5, 1.7, 1.12], [1.6, 1.5, 1.3], [3.8, 0.8, 1.5], [4.9, 0, 1.66]], 0xf6f3ec, 0xe9e4d6, 0x7a2f33);
  S.box(0.1, 1.85, 0, 4.4, 1.2, 2.3, 0xf6f3ec, G, 'b'); S.box(0.1, 1.95, 0, 4.0, 0.55, 2.34, 0x2c363c, M.GLASS, 'tb'); S.quad([3.3, 1.5, 0.9], [3.3, 1.5, -0.9], [2.3, 2.45, -1.0], [2.3, 2.45, 1.0], 0x2c363c, M.GLASS, true);
  S.box(-0.5, 2.62, 0, 3.4, 0.4, 2.1, 0xf6f3ec, G, 'b'); S.box(-0.9, 4.1, 0, 2.6, 0.08, 2.0, 0x2f5f86, M.FABRIC); for (const x of [-2.0, 0.2]) for (const s of [1, -1]) S.beam([x, 2.8, s * 0.9], [x, 4.1, s * 0.9], 0.05, 0xd5dadb, G);
  for (const s of [1, -1]) { S.beam([2.2, 2.0, s * 1.2], [4.7, 2.25, s * 0.12], 0.035, 0xd5dadb, G); for (const [x, z] of [[2.9, 0.98], [3.8, 0.62]]) S.beam([x, 1.35, s * z], [x, 2.12, s * z], 0.03, 0xd5dadb, G); } S.box(-3.4, 1.2, 0, 1.6, 0.4, 2.2, 0xe4dcc8, 0, 'b'); S.beam([-4.35, 1.1, 0], [-4.75, 2.3, 0], 0.04, 0xc9a24a, G); S.quad([-4.6, 1.85, 0], [-4.75, 2.3, 0], [-5.3, 2.15, 0], [-5.15, 1.72, 0], 0xb33a35, M.FABRIC, true);
  return S;
}

/** Boats in the slips of a harbor from May to October. Which ones are out changes from slip to slip, not from day to day. */
export const boats = (docks: Dock[], share: number) => (k: Kit) => {
  if (!warm()) return;
  const W = k.g.world, wet = (x: number, z: number) => { k.look(x, z); return !!W.chunkAt(x, z) && isWater(W.classAt(x, z)); }, put: THREE.Matrix4[][] = [[], [], [], []], m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [ax, az, bx, bz] of docks) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (const s of [1, -1]) {
      const nx = -uz * s, nz = ux * s, P = (t: number, d: number): [number, number] => [ax + ux * t + nx * d, az + uz * t + nz * d];
      for (let t = 0, from = -1; t <= L + 0.5; t += 0.5) {
        const open = t <= L && wet(...P(t, 3.5)) && wet(...P(t, 6)) && wet(...P(t, 9.5));
        if (open) { if (from < 0) from = t; continue; }
        const w = t - from, n = Math.floor(w / 3.6);
        if (from >= 0 && w > 3.4) for (let i = 0; i < n; i++) {
          if (rnd() > share) continue;
          const c = from + (w * (i + 0.5)) / n, d = 5.6 + rnd() * 0.5, [x, z] = P(c, d), a = Math.atan2(-nz, nx) + (rnd() < 0.7 ? Math.PI : 0), v = rnd(), kind = v < 0.38 ? 0 : v < 0.64 ? 1 : v < 0.85 ? 2 : 3;
          put[kind].push(m.compose(at.set(x - k.x, -k.y - 0.02, z - k.z), q.setFromAxisAngle(up, a), one).clone());
          // Solid as it looks: a hull that comes to a point, and a cabin or a mast on it.
          const X = Math.cos(a), Z = -Math.sin(a), body = (P: number[], z0: number, z1: number) => { const r = new Float32Array(P.length); for (let e = 0; e < P.length; e += 2) { r[e] = x + X * P[e] - Z * P[e + 1]; r[e + 1] = z + Z * P[e] + X * P[e + 1]; } k.solids.prisms.push({ minX: x - 5, maxX: x + 5, minZ: z - 5, maxZ: z + 5, z0, z1, rings: [r], style: -1 }); };
          if (kind < 2) { body([-3.9, -0.95, -1.5, -1.36, 1, -1.32, 2.8, -0.8, 4.1, 0, 2.8, 0.8, 1, 1.32, -1.5, 1.36, -3.9, 0.95], -2, 0.78); body([-1.4, -0.75, 1.6, -0.75, 1.6, 0.75, -1.4, 0.75], 0, 1.2); k.solids.posts.push({ x: x + X * 0.9, z: z + Z * 0.9, r: 0.12, y0: 0, y1: 11 }); }
          else if (kind === 3) { body([-4.4, -1.5, -1.5, -1.7, 1.6, -1.5, 3.8, -0.8, 4.9, 0, 3.8, 0.8, 1.6, 1.5, -1.5, 1.7, -4.4, 1.5], -2, 1.15); body([-2.1, -1.15, 2.3, -1.15, 2.3, 1.15, -2.1, 1.15], 0, 2.8); }
          else { body([-3.6, -1.3, -1, -1.45, 1.5, -1.25, 3.2, -0.65, 4, 0, 3.2, 0.65, 1.5, 1.25, -1, 1.45, -3.6, 1.3], -2, 1); body([-1.5, -0.95, 1.6, -0.95, 1.6, 0.95, -1.5, 0.95], 0, 2.65); }
        }
        from = -1;
      }
    }
  }
  [sail(0xf4f1ea, 0x24406e, 0x2f5f86), sail(0x274d73, 0xe9e4d6, 0xb33a35), motor(), cruiser()].forEach((S, i) => {
    if (!put[i].length) return;
    const o = new THREE.InstancedMesh(geometry(S.done()), PROP, put[i].length);
    o.name = 'boats';
    put[i].forEach((e, j) => o.setMatrixAt(j, e));
    o.castShadow = o.receiveShadow = true; o.computeBoundingSphere();
    k.extra.push(o);
  });
};

/** Height of the docks over the water. They float: a step or a pull from the water, and level with the side of a small boat. */
export const DOCK = 0.55;
/** The three round moorings in the west of Belmont Harbor, which no bridge leads to. */
const STARS: Dock[] = [[851, -2739, 851, -2738], [869, -2693, 869, -2692], [889, -2657, 889, -2656]];

/** The path before each dock, at the harbor wall: where it begins and ends, in metres from the shore end of the dock's middle line, and the height of the wall there. */
const ENDS: [number, number, number][] = [[7.5, 8.5, 2.45], [7.75, 8.75, 2.45], [6.25, 7.25, 2.45], [7, 8.75, 2.5], [5, 7, 2.45], [7.5, 9.25, 2.55], [6.5, 9, 2.55], [7.5, 9.5, 2.5], [8.25, 10.25, 2.6],
  [2.75, 4.5, 2.37], [1.75, 4.5, 2.42], [0.75, 5, 2.49], [0.75, 4.75, 2.47], [1.75, 5, 2.49], [2.25, 6.25, 2.32], [6.5, 9.25, 2.22], [3.75, 6.5, 2.22], [3.25, 4.5, 2.24], [3.5, 4.75, 2.3], [4, 6, 2.41], [4, 5, 2.31], [3.25, 5.75, 2.3]];

/** Docks lie on the water, and the mapped bridges to them, which ended in the air, make room for ones that reach down. Call it while the module registers. */
export function afloat(g: Game) {
  for (const [i, d] of [...BELMONT, ...DIVERSEY].entries()) {
    g.world.float(d, 16, DOCK);
    const [ax, az, bx, bz] = d, L = Math.hypot(ax - bx, az - bz), ux = (ax - bx) / L, uz = (az - bz) / L, p = (t: number, w: number): [number, number] => [ax + ux * t - uz * w, az + uz * t + ux * w];
    g.world.clearing([p(-3, -4), p(17, -4), p(17, 4), p(-3, 4)], { trees: false, furniture: true, cars: false, decks: true });
    const [t0, t1, y] = ENDS[i];
    g.world.abut([...p(t0 - 1, 0), ...p(t1 + 0.5, 0)], 2.2, y);
    // The light of its lamps on the planks and the water: they stand where `docks` puts them, from the foot of the bridge on.
    for (let t = Math.max(4, (y + 0.03 - DOCK) / 0.2 - t0) + 5.6; t < L; t += 14.4) g.world.lamp(...p(-t, 0), 9, 150);
  }
  for (const d of STARS) g.world.float(d, 17, DOCK);
}

/** What makes a dock a dock: the hinged bridge from the wall, cleats, posts with a light and a tap. */
export const docks = (list: Dock[]) => (kit: Kit) => {
  const k = kit, W = k.g.world, S = k.S, cls = (x: number, z: number) => { k.look(x, z); return W.classAt(x, z); }, steel = 0x9aa3a6, cleats: THREE.Matrix4[] = [], ladders: THREE.Matrix4[] = [], m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3();
  S.at(-k.x, -k.y, -k.z, 0);
  for (const [ax, az, bx, bz] of list) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, p = (t: number, w = 0): [number, number] => [ax + ux * t - uz * w, az + uz * t + ux * w];
    if (!W.chunkAt(ax, az)) { k.look(ax, az); continue; }
    // From the first level ground behind the wall down onto the dock.
    let t0 = 0;
    while (t0 > -16) { const [x, z] = p(t0), c = cls(x, z), y = W.surface(x, z).y; if (!isWater(c) && c !== C.PIER && y > 1.9 && W.surface(...p(t0 - 2)).y - y < 0.16) break; t0 -= 0.25; }
    if (t0 <= -16) continue;
    const y0 = W.surface(...p(t0)).y + 0.03, t1 = Math.max(4, t0 + (y0 - DOCK) / 0.2), h = 0.75, P = (t: number, w: number, y: number) => { const [x, z] = p(t, w); return [x, y, z]; }, Y = (t: number) => y0 + (DOCK + 0.05 - y0) * ((t - t0) / (t1 - t0));
    S.quad(P(t0, -h, y0), P(t0, h, y0), P(t1, h, Y(t1)), P(t1, -h, Y(t1)), 0xb7b2a8, M.CORRUGATED, true);
    k.floors.ramp(...(P(t0 - 0.4, 0, y0) as [number, number, number]), ...(P(t1 + 0.3, 0, DOCK + 0.02) as [number, number, number]), h * 2, 0.15, C.DECK);
    for (const s of [1, -1]) {
      const n = Math.round((t1 - t0) / 1.5), e = h + 0.04;
      S.beam(P(t0, s * e, y0 - 0.06), P(t1, s * e, Y(t1) - 0.02), 0.12, steel);
      S.beam(P(t0, s * e, y0 + 1), P(t1, s * e, Y(t1) + 1), 0.05, steel);
      for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; S.beam(P(t, s * e, Y(t)), P(t, s * e, Y(t) + 1), 0.045, steel); if (i < n) { const v = t0 + ((t1 - t0) * (i + 1)) / n; S.beam(P(t, s * e, Y(t)), P(v, s * e, Y(v) + 1), 0.03, steel); } }
      const [x0, z0] = p(t0 + 0.3, s * e), [x1, z1] = p(t1, s * e), N = 4;
      for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, X = x0 + (x1 - x0) * a, Z = z0 + (z1 - z0) * a, U = x0 + (x1 - x0) * b, V = z0 + (z1 - z0) * b, ya = Y(t0 + (t1 - t0) * a), yb = Y(t0 + (t1 - t0) * b); k.solids.segs.push({ ax: X, az: Z, bx: U, bz: V, y0: yb - 0.2, y1: ya + 1, minX: Math.min(X, U), maxX: Math.max(X, U), minZ: Math.min(Z, V), maxZ: Math.max(Z, V) }); }
    }
    /** Half the width of the dock on one side, or 0 where a finger starts. */
    const wide = (t: number, s: number) => { let w = 0.4; for (const e of [0.25, 0.05]) while (w < 2.3 && cls(...p(t, s * (w + e))) === C.PIER) w += e; return w > 2.2 || w < 0.7 ? 0 : w; };
    /** The same from the outline that is drawn. */
    const edge = (t: number, s: number) => W.brink(...p(t), -uz * s, ux * s, -0.3, 9) ?? 9;
    // Swimmers get up anywhere. A ladder now and then says so.
    for (let t = Math.max(t1, 0) + 7, s = 1; t < L - 2; t += 36, s = -s) for (let d = 0; d < 12; d += 0.6) {
      const k = d < 6 ? s : -s, at0 = t + (d % 6), a = [-0.5, 0, 0.5].map((e) => edge(at0 + e, k));
      if (Math.max(...a) > 2.2 || Math.max(...a) - Math.min(...a) > 0.05 || ![-0.6, 0, 0.6].every((e) => wide(at0 + e, k))) continue;
      const [x, z] = p(at0, k * a[1]);
      ladders.push(m.compose(at.set(x - kit.x, DOCK - kit.y, z - kit.z), q.setFromAxisAngle(up, Math.atan2(-ux * k, -uz * k)), one).clone());
      break;
    }
    for (let t = t1 + 1.2, i = 0; t < L; t += 3.6, i++) for (const s of [1, -1]) {
      const w = wide(t, s);
      if (!w) continue;
      const [x, z] = p(t, s * (w - 0.16));
      cleats.push(m.compose(at.set(x - k.x, DOCK - k.y, z - k.z), q.setFromAxisAngle(up, Math.atan2(-uz, ux)), one).clone());
      if (i % 4 === 1 && s === (i % 8 === 1 ? 1 : -1)) {
        const [u, v] = p(t + 0.8, s * (w - 0.22));
        S.box(u, DOCK + 0.45, v, 0.2, 0.9, 0.2, 0xe9e4d6, 0, 'b'); S.box(u, DOCK + 0.96, v, 0.17, 0.12, 0.17, 0xffe2b0, M.LAMP, 'b'); S.box(u, DOCK + 1.04, v, 0.24, 0.05, 0.24, 0x24406e);
        k.solids.posts.push({ x: u, z: v, r: 0.13, y0: DOCK - 0.2, y1: DOCK + 1.06 });
      }
    }
  }
  if (!cleats.length) return;
  const T = new Shape();
  for (const x of [-0.06, 0.06]) T.box(x, 0.035, 0, 0.04, 0.07, 0.05, steel, G, 'b');
  T.box(0, 0.085, 0, 0.32, 0.035, 0.045, steel, G);
  // Two bent pipes over the edge, +x outward, and rungs down into the water.
  const R = new Shape(), chrome = 0xc3cbcd;
  for (const z of [-0.21, 0.21]) { const a: [number, number, number][] = [[-0.34, 0, z], [-0.34, 0.5, z], [-0.24, 0.62, z], [-0.02, 0.62, z], [0.09, 0.5, z], [0.09, -1.45, z]]; for (let i = 0; i + 1 < a.length; i++) R.beam(a[i], a[i + 1], 0.04, chrome, M.GLOSS); }
  for (let y = -0.2; y > -1.45; y -= 0.29) R.box(0.09, y, 0, 0.075, 0.03, 0.42, chrome, M.GLOSS);
  for (const [name, S, l] of [['cleats', T, cleats], ['ladders', R, ladders]] as [string, Shape, THREE.Matrix4[]][]) {
    if (!l.length) continue;
    const o = new THREE.InstancedMesh(geometry(S.done()), PROP, l.length);
    o.name = name;
    l.forEach((e, i) => o.setMatrixAt(i, e)); o.receiveShadow = true; o.computeBoundingSphere();
    k.extra.push(o);
  }
};
