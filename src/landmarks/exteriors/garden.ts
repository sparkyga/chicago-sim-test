import earcut from 'earcut';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { box, SANS, warm, write, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

// AIDS Garden Chicago, after photos from the ground and from the air, and the park furniture that goes with it: benches, globe lamps, limestone, young ginkgos.
const G = M.GLOSS, CUT = M.CONCRETE, IRON = 0x24272a, LIMESTONE = 0xd6cebc;

/** Round every corner of an outline by up to `r`. */
const soft = (P: XZ[], r: number): XZ[] => P.flatMap((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], q = (o: XZ): XZ => { const l = Math.hypot(o[0] - p[0], o[1] - p[1]), t = Math.min(r / l, 0.4); return [p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t]; }, [m, n] = [q(a), q(b)]; return [m, [(m[0] + n[0] + p[0] * 2) / 4, (m[1] + n[1] + p[1] * 2) / 4] as XZ, n]; });
/** A shape cut from thick plate. `at` puts a point of the outline and a depth from -1 to 1 into the drawing frame. */
function plate(D: Shape, ring: XZ[], at: (u: number, v: number, d: number) => number[], face: number, edge: number, code = 0) {
  const t = earcut(ring.flat()), n = ring.length, up = (a: XZ, b: XZ, c: XZ) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < t.length; i += 3) { let [a, b, c] = [ring[t[i]], ring[t[i + 1]], ring[t[i + 2]]]; if (up(a, b, c) > 0) [b, c] = [c, b]; D.quad(at(a[0], a[1], 1), at(b[0], b[1], 1), at(c[0], c[1], 1), at(c[0], c[1], 1), face, code); D.quad(at(a[0], a[1], -1), at(c[0], c[1], -1), at(b[0], b[1], -1), at(b[0], b[1], -1), face, code); }
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; D.quad(at(a[0], a[1], -1), at(b[0], b[1], -1), at(b[0], b[1], 1), at(a[0], a[1], 1), edge, code, true); }
}

/** Rough block of limestone, `w` along the drawing frame's z. Solid. */
export function rock(p: Place, x: number, z: number, w: number, d: number, h: number, seed = 1, color = LIMESTONE) {
  let e = Math.round(seed * 7919) % 2147483647 || 1; const r = () => ((e = (e * 16807) % 2147483647) / 2147483647 - 0.5) * 0.3, y = p.under(x, z), a = r() * 8, ca = Math.cos(a), sa = Math.sin(a), D = p.draw;
  const V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [0, 1].map((t) => { const u = (d / 2) * (i + r() - t * 0.12 * i), v = (w / 2) * (j + r() - t * 0.1 * j); return [x + ca * u + sa * v, y + (t ? h * (1 + r() * 0.7) : -0.25), z - sa * u + ca * v]; }));
  for (let i = 0; i < 4; i++) { const [q, s] = [V[i], V[(i + 1) % 4]]; D.quad(s[0], q[0], q[1], s[1], i % 2 ? color : 0xc7beaa, M.ROCK); } D.quad(V[3][1], V[2][1], V[1][1], V[0][1], 0xded7c7, M.ROCK);
  p.block(V.map((q): [number, number] => [q[0][0], q[0][2]]), y - 0.3, y + h * 0.95);
}
/** Park bench of black steel; one sits facing +x of the turn. */
export function bench(k: Kit, x: number, z: number, a: number, w = 1.9) {
  const p = k.at(x, z, a), D = p.draw; for (let i = 0; i < 5; i++) { D.box(-0.2 + i * 0.1, 0.45, 0, 0.055, 0.03, w, IRON); D.box(-0.27 - i * 0.018, 0.55 + i * 0.09, 0, 0.03, 0.055, w, IRON); }
  for (const s of [1, -1]) { const e = s * (w / 2 - 0.06); D.beam([-0.22, 0, e], [-0.24, 0.5, e], 0.05, IRON); D.beam([-0.24, 0.45, e], [-0.36, 0.98, e], 0.05, IRON); D.beam([0.22, 0, e], [0.22, 0.66, e], 0.05, IRON); D.beam([-0.27, 0.66, e], [0.24, 0.66, e], 0.05, IRON); }
  p.block([[-0.32, -w / 2], [0.25, -w / 2], [0.25, w / 2], [-0.32, w / 2]], 0, 0.5); p.block([[-0.4, -w / 2], [-0.24, -w / 2], [-0.24, w / 2], [-0.4, w / 2]], 0.4, 1);
}
/** The lamp of the lakefront parks: a slim post of pale concrete, a collar of green bronze and a globe. */
export function globe(k: Kit, x: number, z: number) {
  const p = k.at(x, z), D = p.draw; D.cyl(0, 0, -0.2, 0.5, 0.2, 0.17, 8, 0xd9d3c4, CUT); D.cyl(0, 0, 0.5, 3.5, 0.12, 0.085, 8, 0xe2ddd0, CUT, false); D.cyl(0, 0, 3.3, 3.75, 0.11, 0.12, 8, 0x6fae9e, G); D.cyl(0, 0, 3.75, 3.85, 0.16, 0.16, 8, 0x6fae9e, G); D.ball(0, 4.08, 0, 0.23, 0.25, 0.23, 10, 0xfdf6e6, M.LAMP); p.post(0, 0, 0.18, 0, 4.2);
}
/** A young ginkgo, narrow and upright, in a ring of bark. */
export function ginkgo(k: Kit, x: number, z: number, h: number, ring = true) {
  const p = k.at(x, z, x * 3), D = p.draw; if (ring) D.cyl(0, 0, -0.1, 0.07, 0.75, 0.65, 9, 0x6b5444, 0); D.cyl(0, 0, 0, h * 0.86, 0.065, 0.02, 6, 0x7a6a58, M.BOARDS, false);
  if (warm()) for (const [y, r, t] of [[0.36, 0.5, 0.1], [0.48, 0.66, -0.12], [0.6, 0.62, 0.16], [0.72, 0.5, -0.06], [0.85, 0.32, 0.05]]) D.ball(t, h * y, t * 0.7, r * h * 0.17, h * 0.11, r * h * 0.17, 7, y > 0.55 ? 0x9cbb55 : 0x86a848, M.IVY); else for (let i = 0; i < 7; i++) { const a = i * 2.4, y = h * (0.36 + i * 0.075), l = h * (0.2 - i * 0.018); D.beam([0, y, 0], [Math.cos(a) * l, y + l * 1.1, Math.sin(a) * l], 0.03, 0x7a6a58); }
  p.post(0, 0, 0.08, 0, h * 0.8);
}
/** Ground of another kind inside a small outline of world points: bark, gravel, dry grass. */
export function bed(k: Kit, ring: XZ[], color: number, code = 0, lift = 0.1) {
  const q = k.at(ring[0][0], ring[0][1], 0, k.y), P: XZ[] = ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); return Array.from({ length: n }, (_, j): XZ => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); }), t = earcut(P.flat()), v = (i: number) => [P[i][0] - ring[0][0], k.ground(P[i][0], P[i][1]) - k.y + lift, P[i][1] - ring[0][1]];
  for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [v(t[i]), v(t[i + 1]), v(t[i + 2])], up = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]) < 0; if (up) q.draw.quad(a, b, c, c, color, code); else q.draw.quad(a, c, b, b, color, code); }
}
const within = (ring: XZ[]) => (x: number, z: number) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < ((ring[j][0] - ring[i][0]) * (z - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c; return c; };
/** Low plants in rows on a bed, a few of them in flower. */
export function plants(k: Kit, ring: XZ[], step: number, h: number, colors: number[], seed = 3) {
  const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), inside = within(ring);
  let e = seed; const r = () => (e = (e * 16807) % 2147483647) / 2147483647;
  for (let x = Math.min(...X) + step / 2; x < Math.max(...X); x += step) for (let z = Math.min(...Z) + step / 2; z < Math.max(...Z); z += step) { const u = x + (r() - 0.5) * step * 0.7, v = z + (r() - 0.5) * step * 0.7, s = 0.7 + r() * 0.6, c = colors[Math.floor(r() * colors.length)]; if (!inside(u, v)) continue; const p = k.at(u, v); p.draw.ball(0, h * s * 0.45 + 0.05, 0, h * s * 0.75, h * s * 0.6, h * s * 0.75, 5, c, M.IVY); }
}
/** A bed of summer flowers: low tufts close together on dark soil, each with a few small blossoms on top. Without `bloom` only leaves, narrow and silvery. */
export function flowers(k: Kit, ring: XZ[], leaf: number, bloom: number[], o: { step?: number; h?: number; seed?: number } = {}) {
  const { step = 0.44, h = 0.24 } = o, inside = within(ring), X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), min = Math.min, max = Math.max; let e = o.seed ?? 5; const r = () => (e = (e * 16807) % 2147483647) / 2147483647; bed(k, ring, 0x5d4839, 0, 0.06);
  for (let x = min(...X) + step / 2; x < max(...X); x += step) for (let z = min(...Z) + step / 2; z < max(...Z); z += step) {
    const u = x + (r() - 0.5) * step * 0.5, v = z + (r() - 0.5) * step * 0.5; if (!inside(u, v)) continue; const p = k.at(u, v, r() * 3), D = p.draw, t = h * (0.85 + r() * 0.35); if (bloom.length) D.ball(0, 0.05 + t * 0.4, 0, step * 0.56, t * 0.6, step * 0.56, 6, leaf, M.IVY); else for (let i = 0; i < 11; i++) { const a = i * 2.4, q = step * (0.2 + (i % 4) * 0.13), c = Math.cos(a), w = Math.sin(a); D.quad([-w * 0.05, 0.04, c * 0.05], [w * 0.05, 0.04, -c * 0.05], [c * q + w * 0.025, t * (1.35 - (i % 4) * 0.22), w * q - c * 0.025], [c * q - w * 0.025, t * (1.35 - (i % 4) * 0.22), w * q + c * 0.025], i % 3 ? leaf : 0xc9d8c6, 0, true); }
    if (bloom.length) for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, q = step * (i ? 0.3 : 0.05); D.box(Math.cos(a) * q, 0.05 + t * (i ? 0.86 : 1.02), Math.sin(a) * q, 0.075, 0.05, 0.075, bloom[Math.floor(r() * bloom.length)], 0, 'b'); }
  }
}

/** The self-portrait by Keith Haring, thirty feet of deep green plate: head, body, hooked arm and bent leg are cut from one sheet, the raised arm and the other leg from a
 *  second one that stands at a right angle to it. It looks west over the lawn, on a white disc in a round bed. */
export function garden(k: Kit) {
  const x0 = 1314.4, z0 = -2115.5, p = k.at(x0, z0, Math.PI), D = p.draw, H = 9.1, t = 0.11, col = 0x23a850, rim = 0x34c06a, foot = 0.34;
  // Outlines in shares of the height, traced from a photo taken straight in front: to the reader's right, and up.
  const body: XZ[] = [[-0.16, 0.782], [-0.16, 0.743], [-0.233, 0.741], [-0.264, 0.729], [-0.276, 0.701], [-0.28, 0.33], [-0.271, 0.306], [-0.002, 0.25], [-0.066, 0.144], [-0.066, 0.117], [0.01, 0], [0.193, 0], [0.193, 0.026], [0.099, 0.11], [0.181, 0.283], [0.176, 0.301], [0.019, 0.395], [0.019, 0.603], [0.123, 0.602], [0.15, 0.591], [0.157, 0.565], [0.157, 0.494], [0.12, 0.499], [0.082, 0.485], [0.059, 0.45], [0.061, 0.416], [0.085, 0.384], [0.132, 0.372], [0.19, 0.381], [0.237, 0.417], [0.266, 0.487], [0.277, 0.583], [0.259, 0.645], [0.219, 0.694], [0.162, 0.718], [0.097, 0.725], [-0.019, 0.725], [-0.019, 0.77]];
  const head: XZ[] = Array.from({ length: 22 }, (_, i): XZ => { const a = (i / 22) * Math.PI * 2; return [-0.089 + Math.cos(a) * 0.146, 0.878 + Math.sin(a) * 0.122 + Math.cos(a) * 0.012]; });
  const arm: XZ[] = [[0, 0.673], [0.083, 0.679], [0.151, 0.713], [0.198, 0.753], [0.201, 0.793], [0.179, 0.843], [0.185, 0.882], [0.215, 0.906], [0.259, 0.914], [0.309, 0.9], [0.339, 0.863], [0.342, 0.793], [0.325, 0.723], [0.27, 0.643], [0.179, 0.578], [0.083, 0.538], [0, 0.536]];
  const boot: XZ[] = [[0, 0.472], [0.102, 0.458], [0.138, 0.442], [0.157, 0.418], [0.16, 0.271], [0.179, 0.247], [0.262, 0.231], [0.303, 0.205], [0.32, 0.173], [0.309, 0.137], [0.262, 0.112], [0.193, 0.104], [0.116, 0.12], [0.061, 0.157], [0.036, 0.211], [0.033, 0.285], [0.017, 0.311], [0, 0.315]];
  const flat = (u: number, v: number, d: number) => [d * t, foot + v * H, -u * H], side = (u: number, v: number, d: number) => [u * H, foot + v * H, 0.268 * H + d * t];
  plate(D, soft(body, 0.022), flat, col, rim); plate(D, head, flat, col, rim); plate(D, soft(arm, 0.012), side, col, rim); plate(D, soft(boot, 0.012), side, col, rim);
  const solid = (a: number, b: number, y0: number, y1: number) => p.block([[-0.14, a], [0.14, a], [0.14, b], [-0.14, b]], y0, y1); solid(-1.8, 0.4, 0.3, 3); solid(-0.2, 2.5, 2.6, 7.1); solid(-2.5, -0.2, 3.6, 7); solid(-0.5, 2.1, 7, 9.4); p.block([[0, 2.3], [3, 2.3], [3, 2.6], [0, 2.6]], 1.3, 4.6); p.block([[0, 2.3], [3, 2.3], [3, 2.6], [0, 2.6]], 5.2, 8.6);
  // Disc, bed and its ring of dark stone. The disc stands off the middle.
  D.cyl(0, 0, -0.2, foot, 2.55, 2.5, 30, 0xe9e6dd, CUT); p.post(0, 0, 2.5, -0.2, foot); p.floors.poly(Array.from({ length: 16 }, (_, i): [number, number] => { const a = (i / 16) * Math.PI * 2; return [x0 + Math.cos(a) * 2.45, z0 + Math.sin(a) * 2.45]; }), p.y + foot);
  const cx = 1.9, cz = 0.6, R = 5.1, N = 32; for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2, l = (Math.PI * 2 * R) / N + 0.03, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R; p.frame(x, p.under(x, z), z, -a); D.box(0, 0.06, 0, 0.3, 0.5, l, 0x6f7276, CUT, 'b'); p.bump(-0.15, 0.15, -l / 2, l / 2, -0.2, 0.31); } p.frame();
  const around = (r: number): XZ[] => Array.from({ length: 20 }, (_, i): XZ => { const a = (i / 20) * Math.PI * 2, [X, , Z] = p.world(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r); return [X, Z]; }); bed(k, around(R - 0.1), 0x705a4a, 0, 0.14);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 2.0 + (i % 7) * 0.42, x = cx + 0.6 + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (Math.hypot(x, z) < 2.9 || Math.hypot(x - cx, z - cz) > R - 0.95) continue; D.ball(x, p.under(x, z) + 0.28, z, 0.3, 0.2, 0.3, 6, i % 3 ? 0x6f9048 : 0x567a3f, M.FOLIAGE); }

  // Dark bands across the walk on the east side of the oval, drawn towards the figure like rays.
  const W = k.g.world, hard = (x: number, z: number) => { k.look(x, z); const c = W.classAt(x, z); return c === C.PLAZA || c === C.PATH || c === C.SIDEWALK || c === C.PAVED; }, g = k.at(1300, -2116, 0, k.y), E = g.draw, v = (x: number, z: number) => [x - 1300, k.ground(x, z) - k.y + 0.035, z + 2116];
  for (let i = 0; i < 22; i++) { const a = -1.95 + (3.9 * i) / 21, c = Math.cos(a), s = Math.sin(a), n = 0.19; const X = (r: number, m: number): [number, number] => [1310 + c * r - s * n * m, -2116 + s * r + c * n * m]; for (let q = 9; q < 27; q += 0.5) if ([1, -1].every((m) => hard(...X(q, m)) && hard(...X(q + 0.5, m)))) E.quad(v(...X(q, 1)), v(...X(q + 0.5, 1)), v(...X(q + 0.5, -1)), v(...X(q, -1)), 0x8a867d, CUT); }

  // West end: gravel with stones and young ginkgos between two beds, and three benches along the oval.
  const grove: XZ[] = [[1263.6, -2111], [1265.4, -2116], [1269.2, -2119.4], [1272.4, -2114.6], [1272.8, -2109], [1270.4, -2104.6], [1264.6, -2104.6]], tip: XZ[] = [[1262.4, -2103.8], [1263.2, -2109], [1266.6, -2103.4], [1264.6, -2102]], edge: XZ[] = [[1270.2, -2120], [1274.6, -2122.2], [1277, -2114], [1277.6, -2107], [1273, -2103.8], [1271.6, -2104.6], [1273.6, -2109], [1273.2, -2115]];
  bed(k, grove, 0xa39d93, M.ROCK, 0.08); bed(k, tip, 0x705a4a); plants(k, tip, 1.1, 0.5, [0x5c7d3c, 0x86984a, 0x4f6f3a]); bed(k, edge, 0x705a4a); plants(k, edge, 1.05, 0.62, [0x5c7d3c, 0x7d9a48, 0xc9b04a, 0x4f6f3a], 9);
  for (const [x, z, h] of [[1266.2, -2107.4, 4.6], [1269.4, -2107, 5.2], [1267, -2112, 5], [1270.8, -2111.2, 4.4], [1268.6, -2116, 5.4]]) ginkgo(k, x, z, h);
  const s = k.at(1268, -2110, 0); [[-3.0, 1.0, 1.3, 0.8, 0.5], [0.2, 3.6, 1.6, 0.8, 0.55], [2.8, -1.4, 1.1, 0.9, 0.45], [-1.2, -4.2, 1.5, 0.7, 0.5], [2.0, -5.6, 1.2, 0.8, 0.5]].forEach(([x, z, w, d, h], i) => rock(s, x, z, w, d, h, i + 2));
  for (const [x, z, a] of [[1279.0, -2119.6, -0.35], [1279.8, -2113.4, -0.1], [1279.6, -2107.2, 0.2]]) bench(k, x, z, a);
  // More ginkgos on the grass south of it, stones among them.
  for (const [i, [x, z]] of ([[1268.4, -2096.6], [1273.6, -2098], [1279.2, -2097.4], [1284.6, -2096.4], [1270.4, -2091.4], [1276, -2092.8], [1281.8, -2091.8], [1287.6, -2091.6], [1274.8, -2086.8], [1281, -2086.4]] as XZ[]).entries()) ginkgo(k, x, z, 4 + ((i * 7) % 5) * 0.35);
  const m = k.at(1277, -2092, 0); [[-3.6, 1.6, 1.4, 0.9, 0.55], [1.8, 2.6, 1.7, 0.9, 0.6], [2.6, -3.0, 1.2, 0.8, 0.5], [-1.4, -3.2, 1.0, 0.7, 0.45]].forEach(([x, z, w, d, h], i) => rock(m, x, z, w, d, h, i + 11));
  // East: the crescent between the two walks, with benches that look at the figure.
  const cres: XZ[] = [[1323.4, -2138.6], [1326.4, -2137.4], [1328, -2130], [1326.8, -2123.6], [1324.6, -2125], [1323, -2131]]; bed(k, cres, 0x705a4a); plants(k, cres, 1.0, 0.7, [0x5c7d3c, 0x4f6f3a, 0xb7a94a], 5);
  for (const [x, z, h] of [[1331.6, -2113, 0.6], [1332.4, -2108.8, 0.5], [1303, -2095.6, 0.5]]) { const q = k.at(x, z); rock(q, 0, 0, 1.6, 0.9, h, x); }
  for (const [x, z] of [[1259.4, -2099.2], [1267.4, -2123.4], [1286.4, -2099], [1303.6, -2136.6], [1329.4, -2106.4]] as XZ[]) globe(k, x, z);

  // The wall at the way in: gold letters, ginkgo leaves of bronze and a stone from the old shore leaning on it.
  const e = k.at(1248.2, -2101.4, -2.33), F = e.draw, L = 6.2; e.box(0, 0.62, 0, 0.42, 1.65, L, 0xa9a69d, CUT, 'b');
  e.board(L - 0.1, 1.42, (c, w, h) => {
    box(c, 0, 0, w, h, '#a9a69d'); let r = 5; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 240; i++) box(c, rnd() * w, rnd() * h, w * 0.003, h * 0.01, i % 2 ? '#9d9a91' : '#b5b2a9');
    write(c, 'AIDS Garden Chicago', w * 0.575, h * 0.255, w * 0.7, h * 0.25, '#6d6a63', { font: SANS, weight: 700 }); write(c, 'AIDS Garden Chicago', w * 0.57, h * 0.24, w * 0.7, h * 0.25, '#f0cd82', { font: SANS, weight: 700 });
    for (let i = 0; i < 24; i++) { const x = w * (i < 15 ? 0.02 + rnd() * 0.24 : 0.52 + rnd() * 0.46), y = h * (0.2 + rnd() * 0.68), q = h * (0.055 + rnd() * 0.055); if (y < h * 0.44 && x > w * 0.2) continue; c.save(); c.translate(x, y); c.rotate((rnd() - 0.5) * 1.6); c.fillStyle = ['#8a5c38', '#9a6a42', '#775033'][i % 3]; c.beginPath(); c.moveTo(0, q * 0.9); c.quadraticCurveTo(-q * 1.5, q * 0.2, -q * 1.3, -q * 0.6); c.quadraticCurveTo(-q * 0.6, -q * 1.1, 0, -q * 0.55); c.quadraticCurveTo(q * 0.6, -q * 1.1, q * 1.3, -q * 0.6); c.quadraticCurveTo(q * 1.5, q * 0.2, 0, q * 0.9); c.fill(); c.fillRect(-q * 0.06, q * 0.7, q * 0.12, q * 0.6); c.restore(); }
  }, 0.22, 0.73, 0, { px: 150 });
  const Q: XZ[] = [[1.05, -0.2], [-0.95, -0.2], [-0.9, 0.35], [-0.35, 0.62], [-0.05, 0.95], [0.6, 1.0], [1.0, 0.72]]; plate(F, Q, (u, y2, d) => [0.4 + d * 0.16 - y2 * 0.12, y2, u + 0.35], 0xded6c4, LIMESTONE, M.ROCK); e.block([[0.2, -0.6], [0.6, -0.6], [0.6, 1.4], [0.2, 1.4]], -0.2, 0.9);
}
