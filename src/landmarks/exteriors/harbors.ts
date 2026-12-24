import * as THREE from 'three';
import { M, PROP } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { isWater } from '../../world/classes';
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
    put[i].forEach((e, j) => o.setMatrixAt(j, e));
    o.castShadow = o.receiveShadow = true; o.computeBoundingSphere();
    k.extra.push(o);
  });
};
