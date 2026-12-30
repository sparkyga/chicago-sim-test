import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { lambert } from '../../render/materials';
import { inRing } from '../../world/collision';
import { C } from '../../world/classes';
import { box, group, scenery, SERIF, write, type Kit, type Place } from './kit';
import { Way } from './lakefront';
import { flood, repave } from '../ground';
import { drift, Meadow } from './meadow';
import { pipes } from './passerelle';
import type { XZ } from './roofs';

/** The South Pond of Lincoln Park with the Nature Boardwalk: a deck of weathered boards that goes all the way around, on piles where it crosses
 *  the water, the bridge with its flat arch, reeds along the shore and prairie behind them. Plan and heights follow the map and the survey. */
type P3 = [number, number, number];

/** Shore of the pond and of the island in it. */
export const POND: XZ[] = [[1353, 115.8], [1355.4, 131.3], [1377.9, 136.8], [1382.9, 141.3], [1389.7, 157.9], [1390.9, 166.6], [1390.2, 172.7], [1402, 208.2], [1408.6, 246.8], [1408.7, 259.6], [1411.2, 276.5], [1408.4, 283.8], [1402, 287.8], [1400.3, 291.2], [1411.2, 325.5], [1413, 337.6], [1409.7, 350.7], [1409.6, 359.4], [1414.7, 380.7], [1419.3, 392.3], [1423.4, 397.8], [1428.6, 399.7], [1454.2, 399.1], [1461.9, 397.6], [1471.7, 386.1], [1483.7, 389], [1504.6, 384.7], [1522.4, 378.9], [1540.3, 371.4], [1547.3, 367.2], [1551.2, 360.5], [1552.8, 352.1], [1552.4, 337.7], [1554.9, 322.6], [1555.5, 306.6], [1552.2, 288.7], [1549.2, 281.9], [1542.8, 278.1], [1536.2, 278.5], [1528.2, 273.7], [1516.1, 268.5], [1506.4, 266.8], [1498.9, 266.1], [1486.4, 268.5], [1469.8, 277.6], [1458.9, 276.8], [1444.4, 267.5], [1439.6, 255.3], [1436.2, 252.2], [1430.4, 234.4], [1422.6, 217.6], [1417, 210.9], [1408.7, 197.4], [1404.9, 187.8], [1402.5, 176.6], [1402.4, 155.4], [1404.7, 145.3], [1410.4, 132.9], [1415.2, 126.5], [1416.6, 120.3], [1413.2, 115.8], [1394.4, 107], [1385.6, 97.9], [1378.9, 75.5], [1374.2, 72.3], [1359.8, 90], [1354.7, 102.7]];
const ISLE: XZ[] = [[1477.7, 355.5], [1477.7, 349.9], [1479.5, 347.3], [1495.8, 343.7], [1502.2, 341.1], [1506.5, 336.6], [1509.1, 331.7], [1505.7, 319.8], [1505.7, 313.6], [1507.7, 309.8], [1511.8, 306.2], [1516.4, 305.8], [1521.6, 308.9], [1525.3, 316], [1529.1, 330.2], [1528.9, 339], [1517.4, 348.1], [1512.4, 355.5], [1509.3, 356.6], [1507.3, 359.4], [1495.3, 368.5], [1491.7, 367.9], [1489.5, 360.4], [1486, 358.5], [1479.9, 357.9]];
/** Height of the water. */
const WATER = 3.15;

/** Middle of the boardwalk, once around the pond with the water on the right, and its height every three metres: over the water
 *  high enough to swim under, on land a little over the ground, and never steep. */
const PATH: XZ[] = [[1370.4, 74.6], [1376.5, 75.6], [1383.6, 79.8], [1387.4, 92.3], [1397.6, 106.5], [1414.6, 121.8], [1402.2, 144.4], [1408.3, 166.8], [1406.9, 186], [1414.4, 200.9], [1431.9, 212.9], [1450.7, 263.8], [1461.7, 268.7], [1478.6, 263.3], [1506.2, 260.5], [1537.7, 267.5], [1549.3, 263.6], [1552.8, 264.6], [1561.5, 285.6], [1562.6, 312.5], [1557.5, 319.8], [1566.8, 370.5], [1506.4, 393.2], [1500.8, 391.7], [1470.5, 383.8], [1467.2, 384.8], [1466.4, 388.6], [1447.9, 411.9], [1431.5, 411.8], [1433.2, 404], [1438.1, 380.9], [1432.6, 376.9], [1416.9, 372.3], [1413.2, 346.7], [1425.4, 333], [1408.5, 293.3], [1393.3, 277.7], [1397.2, 247.5], [1399.3, 219.8], [1397.1, 209.7], [1389.6, 193], [1383.3, 178.8], [1380.2, 158.2], [1374, 145.3], [1354.6, 138.4]];
const DECK = [4.11, 4.3, 4.44, 4.48, 4.43, 4.36, 4.31, 4.3, 4.31, 4.31, 4.32, 4.32, 4.3, 4.3, 4.36, 4.49, 4.31, 4.24, 4.31, 4.49, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.49, 4.38, 4.38, 4.49, 4.49, 4.3, 4.19, 4.21, 4.35, 4.54, 4.74, 4.92, 5, 4.96, 4.89, 4.8, 4.68, 4.54, 4.41, 4.33, 4.29, 4.3, 4.32, 4.38, 4.48, 4.64, 4.82, 4.93, 4.99, 4.95, 4.92, 4.87, 4.82, 4.78, 4.75, 4.75, 4.76, 4.77, 4.77, 4.76, 4.75, 4.73, 4.71, 4.7, 4.69, 4.68, 4.65, 4.6, 4.55, 4.53, 4.55, 4.58, 4.58, 4.59, 4.6, 4.62, 4.61, 4.58, 4.54, 4.53, 4.55, 4.59, 4.64, 4.67, 4.66, 4.62, 4.55, 4.42, 4.33, 4.3, 4.32, 4.35, 4.37, 4.37, 4.39, 4.42, 4.45, 4.47, 4.42, 4.37, 4.35, 4.33, 4.31, 4.31, 4.33, 4.28, 4.25, 4.22, 4.19, 4.16, 4.12, 4.12, 4.13, 4.15, 4.17, 4.18, 4.2, 4.21, 4.23, 4.25, 4.26, 4.26, 4.23, 4.2, 4.18, 4.18, 4.19, 4.2, 4.21, 4.23, 4.24, 4.24, 4.24, 4.25, 4.26, 4.28, 4.3, 4.33, 4.36, 4.38, 4.39, 4.38, 4.36, 4.34, 4.33, 4.32, 4.3, 4.28, 4.26, 4.25, 4.25, 4.26, 4.27, 4.27, 4.28, 4.29, 4.3, 4.32, 4.34, 4.37, 4.4, 4.43, 4.44, 4.42, 4.37, 4.29, 4.18, 4.18, 4.3, 4.49, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.49, 4.29, 4.1, 3.99, 4.02, 4.13, 4.25, 4.3, 4.31, 4.32, 4.33, 4.33, 4.24, 4.16, 4.17, 4.3, 4.49, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.49, 4.44, 4.49, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.49, 4.38, 4.39, 4.52, 4.71, 4.76, 4.8, 4.82, 4.83, 4.85, 4.87, 4.89, 4.93, 4.96, 4.98, 4.98, 4.96, 4.88, 4.8, 4.7, 4.62, 4.56, 4.51, 4.49, 4.5, 4.56, 4.66, 4.69, 4.69, 4.67, 4.64, 4.61, 4.57, 4.53, 4.53, 4.58, 4.65, 4.73, 4.74, 4.74, 4.74, 4.76, 4.79, 4.81, 4.81, 4.77, 4.7, 4.64, 4.57, 4.48, 4.39, 4.3, 4.24, 4.18, 4.13, 4.1, 4.09, 4.1, 4.12];
const LOOP = new Way(PATH), WIDE = 1.6;
const height = (s: number) => { const t = Math.max(0, Math.min(DECK.length - 1.001, (s / LOOP.length) * (DECK.length - 1))), i = Math.floor(t); return DECK[i] + (DECK[i + 1] - DECK[i]) * (t - i); };
/** The boardwalk by the metre, for tests: a point, `o` metres to the land side, and the height of the boards there. */
export const walkAt = (s: number, o = 0): XZ => LOOP.off(s, o), walkHeight = height, WALK_LENGTH = LOOP.length;
/** Metres along the loop at the point nearest to a place. */
const near = ([x, z]: XZ) => { let b = 0, d = 1e9; for (let s = 0; s <= LOOP.length; s += 0.5) { const [a, c] = LOOP.off(s, 0), q = Math.hypot(a - x, c - z); if (q < d) { d = q; b = s; } } return b; };

const EDGE = 0x8d7f6f, PILE = 0x9b8b76, IRON = 0x2b2f30;
/** Railings: from, to, and on which side: 1 the land, -1 the water. */
const RAILS: [XZ, XZ, number][] = [[[1387.4, 92.3], [1417, 203.5], -1], [[1398, 107], [1411, 128], 1], [[1500, 391.5], [1468, 384.6], -1], [[1466.4, 388.6], [1449, 410.5], -1], [[1500, 391.5], [1449, 410.5], 1], [[1433, 404.5], [1437.8, 384.5], -1], [[1433, 404.5], [1438.1, 381.5], 1], [[1429.5, 376], [1400, 284.5], 1], [[1432, 376.7], [1400, 284.5], -1], [[1393.6, 276], [1376, 149.5], -1]];
/** Decks beside the loop: outline, height, and which edges have a railing. */
const DECKS: { ring: XZ[]; y: number; rail: number[] }[] = [
  { ring: [[1431.2, 379], [1429.8, 374.4], [1435.7, 362.8], [1438.4, 362.4], [1450.6, 371.7], [1450.6, 374.8], [1439, 384.5]], y: 4.5, rail: [1, 2, 3, 4, 5] },
  { ring: [[1477.6, 270.5], [1480.6, 281.9], [1487.4, 277.2], [1481.8, 268.8]], y: 4.5, rail: [0, 1, 2] },
  { ring: [[1550.4, 312.9], [1548.8, 316], [1556.6, 319.2], [1558.4, 315.6]], y: 4.5, rail: [0, 1, 3] },
];
/** Ways that lead onto the decks: from, to, the two heights and the width. */
const LINKS: [XZ, XZ, number, number, number][] = [[[1479, 265.1], [1480.6, 270.4], 4.6, 4.5, 2.8], [[1408.2, 369.8], [1416.6, 372], 4.12, 4.5, 2.6]];

/** Boards across the way. `way` says how far along it a corner lies. */
const PLANKS = lambert({
  name: 'planks', vHead: 'attribute vec2 way;\nvarying vec2 vWay;', vBegin: 'vWay = way;', fHead: 'varying vec2 vWay;',
  color: `float u = vWay.x / 0.145, r = floor(u), f = fwidth(u), a = 1.0 - smoothstep(0.22, 0.75, f);
    vec3 c = vec3(0.395, 0.328, 0.262) * (0.93 + 0.10 * vnoise(w * 0.45) + mix(0.0, 0.26, 1.0 - smoothstep(0.5, 2.5, f)) * (h21(vec2(r, 3.0)) - 0.5));
    c *= 1.0 - 0.5 * a * (1.0 - band(fract(u), 0.05, 0.95, max(f, 0.02))); c *= 1.0 - 0.10 * a * step(0.6, h21(vec2(r, floor(vWay.y * 7.0))));
    diffuseColor.rgb = weathered(c, n, w, 0.85);`,
});
export class Boards {
  pos: number[] = []; way: number[] = []; nrm: number[] = []; idx: number[] = [];
  quad(q: P3[], w: [number, number][]) { const k = this.pos.length / 3; for (let i = 0; i < 4; i++) { this.pos.push(...q[i]); this.way.push(...w[i]); this.nrm.push(0, 1, 0); } this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(this.way, 2)); g.setIndex(this.idx); const m = new THREE.Mesh(g, PLANKS); m.receiveShadow = m.castShadow = true; return m; }
}

/** A railing of black steel: posts, two rails and thin bars. */
function rail(p: Place, pts: P3[]) {
  const D = p.draw;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 1.9)), at = (t: number, h: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t];
    for (const [h, w] of [[1.07, 0.055], [0.94, 0.03], [0.12, 0.035]]) D.beam(at(0, h), at(1, h), w, IRON);
    for (let j = 0; j < n + (i + 2 === pts.length ? 1 : 0); j++) D.beam(at(j / n, -0.2), at(j / n, 1.07), 0.05, IRON);
    const m = Math.round(l / 0.36), ux = ((b[0] - a[0]) / l) * 0.008, uz = ((b[2] - a[2]) / l) * 0.008;
    for (let j = 1; j < m; j++) { const q = at(j / m, 0.12), r = at(j / m, 0.94); D.quad([q[0] - ux, q[1], q[2] - uz], [q[0] + ux, q[1], q[2] + uz], [r[0] + ux, r[1], r[2] + uz], [r[0] - ux, r[1], r[2] - uz], IRON, 0, true); }
    p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + 1.07);
  }
}

/** One stretch of the boardwalk. */
function boardwalk(k: Kit, s0: number, s1: number) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, B = new Boards(), n = Math.max(1, Math.round((s1 - s0) / 2)), S = Array.from({ length: n + 1 }, (_, i) => s0 + ((s1 - s0) * i) / n);
  const at = (s: number, o: number, d = 0): P3 => { const [x, z] = LOOP.off(s, o); return [x - k.x, height(s) + d, z - k.z]; }, foot = (s: number, o: number) => { const [x, z] = LOOP.off(s, o), c = k.g.world.surface(x, z); k.look(x, z); return c.water || c.cls === C.PIER ? WATER - 1 : c.y; };
  for (let i = 0; i < n; i++) {
    const a = S[i], b = S[i + 1], q = [at(a, -WIDE), at(b, -WIDE), at(b, WIDE), at(a, WIDE)];
    B.quad(q.map((v): P3 => [v[0], v[1] - k.y, v[2]]), [[a, -WIDE], [b, -WIDE], [b, WIDE], [a, WIDE]]); p.floors.quad(...(q.map((v) => p.world(...v)) as [P3, P3, P3, P3]), 0.3, C.BOARDWALK);
    for (const e of [1, -1]) { const u = [at(a, e * WIDE, -0.3), at(b, e * WIDE, -0.3), at(b, e * WIDE, 0.015), at(a, e * WIDE, 0.015)]; if (e < 0) D.quad(u[0], u[1], u[2], u[3], EDGE); else D.quad(u[1], u[0], u[3], u[2], EDGE); }
  }
  // Piles where it stands clear of the ground, crossed beams between them over the water.
  const G = 2.7, high = (s: number, o: number) => height(s) - foot(s, o);
  for (let s = Math.ceil(s0 / G) * G; s < s1; s += G) {
    const deep = [1, -1].map((e) => high(s, e * 1.35)); if (Math.max(...deep) < 0.42) continue;
    const [x, , z] = at(s, 0), [u, , v] = at(s + 1, 0), t = Math.atan2(-(v - z), u - x);
    p.frame(x, height(s), z, t); D.box(0, -0.4, 0, 0.2, 0.24, 3.0, PILE, M.BOARDS); [1, -1].forEach((e, j) => { D.box(0, -0.42 - deep[j] / 2, -e * 1.3, 0.22, deep[j], 0.22, PILE, M.BOARDS, 'tb'); }); p.frame();
    if (s + G < s1 + 1.5) for (const e of [1, -1]) if (high(s, e * 1.35) > 1.6 && high(s + G, e * 1.35) > 1.6) for (const [h, g] of [[-0.45, WATER + 0.05], [0, 0]] as const) { const a = at(s, e * 1.44), b = at(s + G, e * 1.44); if (h) D.beam([a[0], a[1] + h, a[2]], [b[0], g, b[2]], 0.13, PILE, M.BOARDS); else D.beam([a[0], WATER + 0.05, a[2]], [b[0], b[1] - 0.45, b[2]], 0.13, PILE, M.BOARDS); }
  }
  for (const [from, to, side] of RUNS) { const a = Math.max(s0, from), b = Math.min(s1, to); if (b - a < 0.6) continue; const m = Math.max(1, Math.round((b - a) / 3.8)); rail(p, Array.from({ length: m + 1 }, (_, i) => at(a + ((b - a) * i) / m, side * (WIDE - 0.08)))); }
  { const m = B.mesh(); m.userData.still = true; k.extra.push(m); k.each.push((_, d) => { m.castShadow = d < 95; }); }
  // Benches on the land side, facing the water, and not across the end of a path.
  for (let s = Math.ceil(s0 / 62) * 62 + 20; s < s1 - 3; s += 62) { const clear = (t: number) => t < s1 - 3 && [-1.2, 0, 1.2].every((d) => k.g.world.classAt(...LOOP.off(t + d, WIDE + 0.75)) !== C.PATH), at = [s, s + 3, s - 3, s + 6].find(clear) ?? s, [x, z] = LOOP.off(at, WIDE + 0.75), [u, v] = LOOP.off(at, 0); if (k.g.world.surface(x, z).water || height(s) - k.ground(x, z) > 0.7) continue; bench(p, [x - k.x, k.ground(x, z), z - k.z], Math.atan2(-(v - z), u - x)); }
  for (const [q, l, a] of SLABS) { const s = near(q); if (s >= s0 && s < s1) slab(p, [q[0] - k.x, height(s), q[1] - k.z], a, l, Math.hypot(q[0] - LOOP.off(s, 0)[0], q[1] - LOOP.off(s, 0)[1]) - WIDE); }
}
/** Long slabs of pale wood to sit on, without a back, after the county's photo of 2025: the middle, the length, and which way one looks. Two stand where the
 *  boards widen beside the prairie, the third in the bend over the water. */
const SLABS: [XZ, number, number][] = [[[1438.1, 224.4], 2.7, -2.843], [[1523.4, 262.5], 2.4, -1.918], [[1469.63, 385.2], 2.3, 1.729]];
/** One of them, facing +x; `out` is how far its middle stands beyond the edge of the boards, which go on below it. */
function slab(p: Place, [x, y, z]: P3, a: number, l: number, out: number) {
  const D = p.draw; p.frame(x, y, z, a);
  if (out > -0.3) { const f = out + 0.12, e = l / 2 + 0.35; D.box((f - 0.42) / 2, -0.17, 0, f + 0.42, 0.3, e * 2, 0xa39382, M.BOARDS); p.bump(-0.42, f, -e, e, -0.32, -0.02); }
  D.box(0, 0.36, 0, 0.56, 0.18, l, 0xcdbfa6, M.BOARDS); for (const e of [0.8, 0, -0.8]) D.box(0, 0.12, (e * l) / 2, 0.4, 0.34, 0.12, EDGE, M.BOARDS); p.bump(-0.28, 0.28, -l / 2, l / 2, -0.1, 0.45); p.seat(l, 0.45); p.frame();
}
/** Bench of planks on steel legs, with a back, facing +x. */
function bench(p: Place, [x, y, z]: P3, a: number) {
  const D = p.draw; p.frame(x, y, z, a);
  for (const q of [-0.18, 0, 0.18]) D.box(q, 0.45, 0, 0.15, 0.05, 1.9, 0xa08c74, M.BOARDS); for (const h of [0.66, 0.84]) D.box(-0.3 - (h - 0.66) * 0.35, h, 0, 0.045, 0.14, 1.9, 0xa08c74, M.BOARDS);
  for (const e of [0.72, -0.72]) { D.box(-0.02, 0.41, e, 0.46, 0.05, 0.06, IRON); D.beam([0.18, 0, e], [0.16, 0.42, e], 0.05, IRON); D.beam([-0.2, 0, e], [-0.38, 0.92, e], 0.05, IRON); } p.bump(-0.36, 0.28, -0.95, 0.95, -0.2, 0.47); p.bump(-0.42, -0.24, -0.95, 0.95, 0.4, 0.9); p.seat(1.9, 0.475); p.frame();
}
const RUNS = RAILS.map(([a, b, side]): [number, number, number] => { const s = near(a), t = near(b); return [Math.min(s, t), Math.max(s, t), side]; });

/** Decks over the water beside the loop, with benches and a board. */
function decks(k: Kit) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, B = new Boards(), L = ([x, z]: XZ, y: number): P3 => [x - k.x, y, z - k.z];
  for (const { ring, y, rail: R } of DECKS) {
    const n = ring.length, [mx, mz] = [ring.reduce((s, q) => s + q[0], 0) / n, ring.reduce((s, q) => s + q[1], 0) / n], turn = ring.reduce((s, a, i) => { const b = ring[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0;
    for (const t of THREE.ShapeUtils.triangulateShape(ring.map((q) => new THREE.Vector2(...q)), [])) { let [a, b, c] = t.map((i) => ring[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; const v = [a, b, c, c]; B.quad(v.map((q): P3 => L(q, y - k.y)), v.map((q) => [q[0] * 0.8 + q[1] * 0.6, q[1] * 0.8])); p.floors.quad(...(v.map((q) => [q[0], y, q[1]]) as [P3, P3, P3, P3]), 0.3, C.BOARDWALK); }
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % n], q = [L(a, y - 0.3), L(b, y - 0.3), L(b, y + 0.015), L(a, y + 0.015)]; if (turn) D.quad(q[1], q[0], q[3], q[2], EDGE); else D.quad(q[0], q[1], q[2], q[3], EDGE);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 2.7)), P = (t: number): XZ => [a[0] + (b[0] - a[0]) * t + (mx - a[0]) * 0.03, a[1] + (b[1] - a[1]) * t + (mz - a[1]) * 0.03];
      if (!R.includes(i)) return;
      for (let j = 0; j < m; j++) { const [x, z] = L(P(j / m), 0).filter((_, e) => e !== 1); D.box(x, (WATER - 1 + y - 0.3) / 2, z, 0.22, y - 0.3 - WATER + 1, 0.22, PILE, M.BOARDS, 'tb'); const u = L(P(j / m), y - 0.45), v = L(P((j + 1) / m), y - 0.45); D.beam(u, [v[0], WATER + 0.05, v[2]], 0.13, PILE, M.BOARDS); D.beam([u[0], WATER + 0.05, u[2]], v, 0.13, PILE, M.BOARDS); }
    });
    // One line of railing for edges that follow each other.
    for (let i = 0; i < n; i++) if (R.includes(i) && !R.includes((i + n - 1) % n)) { const pts: P3[] = [L(ring[i], y)]; let j = i; while (R.includes(j % n) && j < i + n) { pts.push(L(ring[(j + 1) % n], y)); j++; } rail(p, pts.map((q): P3 => { const c = L([mx, mz], y), l = Math.hypot(c[0] - q[0], c[2] - q[2]); return [q[0] + ((c[0] - q[0]) / l) * 0.1, q[1], q[2] + ((c[2] - q[2]) / l) * 0.1]; })); }
  }
  for (const [a, b, ya, yb, w] of LINKS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * (w / 2), nz = ((b[0] - a[0]) / l) * (w / 2), q: P3[] = [[a[0] + nx, ya, a[1] + nz], [b[0] + nx, yb, b[1] + nz], [b[0] - nx, yb, b[1] - nz], [a[0] - nx, ya, a[1] - nz]];
    B.quad(q.map((v): P3 => [v[0] - k.x, v[1] - k.y - 0.004, v[2] - k.z]), [[0, 0], [l, 0], [l, w], [0, w]]); p.floors.quad(q[0], q[1], q[2], q[3], 0.3, C.BOARDWALK);
    for (const [i, j] of [[0, 1], [2, 3]]) D.quad([q[i][0] - k.x, q[i][1] - 0.3, q[i][2] - k.z], [q[j][0] - k.x, q[j][1] - 0.3, q[j][2] - k.z], [q[j][0] - k.x, q[j][1], q[j][2] - k.z], [q[i][0] - k.x, q[i][1], q[i][2] - k.z], EDGE, 0, true);
  }
  { const m = B.mesh(); m.userData.still = true; k.extra.push(m); k.each.push((_, d) => { m.castShadow = d < 95; }); }
  for (const [q, a] of [[[1437.6, 371.2], 1.05], [[1441.4, 376.4], 0.2], [[1482.4, 275.6], -0.9]] as [XZ, number][]) bench(p, L(q, 4.5), a);
}

/** What the boards along the way say. All of it is true. */
const SAYS: [XZ, number, string, string[]][] = [
  [[1396.4, 228], 0, 'REEDS', ['They clean the water.', 'Nobody had to ask them.']],
  [[1404.6, 153], 1, 'NIGHT HERONS', ['Endangered in Illinois.', 'They nest at the zoo by choice.']],
  [[1448.4, 246], 1, 'THE SHORE', ['Until 2008 it was concrete.', 'It is not missed.']],
  [[1540, 268.6], 1, 'PAINTED TURTLES', ['Sitting on a log all morning', 'is how they get warm. It is work.']],
  [[1424, 325], 0, 'THE WATER', ['Deep enough that the fish', 'can stay all winter.']],
  [[1512, 393], 0, 'GOLDENROD', ['Blamed for hay fever.', 'It was the ragweed next to it.']],
];
function says(k: Kit, i: number) {
  const [q, , title, lines] = SAYS[i], s = near(q), side = -1, [x, z] = LOOP.off(s, side * (WIDE + 0.12)), [u, v] = LOOP.off(s, 0), a = Math.atan2(-(v - z), u - x), p = k.at(x, z, a, height(s)), D = p.draw;
  for (const e of [0.42, -0.42]) D.box(-0.05, 0.4, e, 0.06, 1.3, 0.06, IRON); p.frame(0, 1.06, 0); D.box(0, 0, 0, 0.5, 0.05, 1.16, 0x35513f); p.frame(); p.bump(-0.25, 0.2, -0.58, 0.58, -0.3, 1.1);
  p.board(1.12, 0.7, (c, w, h) => { box(c, 0, 0, w, h, '#f2efe2'); box(c, 0, 0, w, h * 0.27, '#35513f'); write(c, title, w / 2, h * 0.145, w * 0.86, h * 0.14, '#f2efe2', { weight: 800 }); lines.forEach((t, j) => write(c, t, w / 2, h * (0.46 + j * 0.2), w * 0.88, h * 0.105, '#2c352d', { weight: 600, font: SERIF })); c.strokeStyle = '#6f8f4f'; c.lineWidth = h * 0.012; for (let j = 0; j < 22; j++) { const X = w * (0.05 + j * 0.043); c.beginPath(); c.moveTo(X, h * 0.985); c.quadraticCurveTo(X + (j % 3) * 3, h * 0.92, X + ((j * 7) % 9) - 4, h * (0.84 + ((j * 5) % 4) * 0.02)); c.stroke(); } }, 0.09, 1.13, 0, { lean: 0.95, px: 190 });
}

/** The bridge: +x runs along it from the farm to the zoo side, the origin is the middle of its span at the height of the lake. */
export const BRIDGE = { x: 1401.21, z: 197.36, a: 0.4392 };
export const crown = (x: number) => 8.6 - 0.0012 * x * x;
function bridge(k: Kit) {
  const p = k.at(BRIDGE.x, BRIDGE.z, BRIDGE.a, 0), D = p.draw, END = 25.35, W = 7.05, A = -13, E = 14.5, xc = (A + E) / 2, half = (E - A) / 2, PALE = 0xd2cbbd, SIDE = 0xc6bfb0, DARK = 0x9b9385;
  const under = (x: number) => crown(x) - 0.95 - 1.15 * ((x - xc) / half) ** 2, X = [...new Set([-END, -21, -17, A, ...Array.from({ length: 13 }, (_, i) => A + ((E - A) * (i + 1)) / 14), E, 18, 22, END])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < X.length; i++) {
    const a = X[i], b = X[i + 1], open = a >= A - 1e-6 && b <= E + 1e-6, ya = crown(a), yb = crown(b);
    D.quad([a, ya, W], [b, yb, W], [b, yb, -W], [a, ya, -W], 0xc9c1b2, M.CONCRETE); p.floors.quad(p.world(a, ya, -W), p.world(b, yb, -W), p.world(b, yb, W), p.world(a, ya, W), 0.5, C.PAVED);
    for (const s of [1, -1]) {
      const f = (y0a: number, y0b: number, y1a: number, y1b: number, z: number, h: number, m = 0) => { const q = [[a, y0a, s * z], [b, y0b, s * z], [b, y1b, s * z], [a, y1a, s * z]]; if (s > 0) D.quad(q[0], q[1], q[2], q[3], h, m); else D.quad(q[1], q[0], q[3], q[2], h, m); };
      f(ya - 0.32, yb - 0.32, ya + 0.12, yb + 0.12, W + 0.14, PALE); D.quad([a, ya + 0.12, s * (W + 0.14)], [b, yb + 0.12, s * (W + 0.14)], [b, yb + 0.12, s * (W - 0.18)], [a, ya + 0.12, s * (W - 0.18)], PALE, 0, true); D.quad([a, ya - 0.32, s * (W + 0.14)], [b, yb - 0.32, s * (W + 0.14)], [b, yb - 0.32, s * (W - 0.1)], [a, ya - 0.32, s * (W - 0.1)], DARK, 0, true); f(ya, yb, ya + 0.12, yb + 0.12, W - 0.18, PALE);
      if (open) f(under(a), under(b), ya - 0.32, yb - 0.32, W - 0.1, SIDE); else f(2.5, 2.5, ya - 0.32, yb - 0.32, W - 0.1, SIDE, M.CONCRETE);
      if (open) D.quad([a, under(a), s * (W - 0.1)], [b, under(b), s * (W - 0.1)], [b, under(b), s * (W - 0.75)], [a, under(a), s * (W - 0.75)], DARK, 0, true);
    }
    if (open) { D.quad([a, ya - 0.55, -W], [b, yb - 0.55, -W], [b, yb - 0.55, W], [a, ya - 0.55, W], DARK); for (const s of [1, -1]) { const q = [[a, under(a), s * (W - 0.75)], [b, under(b), s * (W - 0.75)], [b, yb - 0.55, s * (W - 0.75)], [a, ya - 0.55, s * (W - 0.75)]]; D.quad(q[0], q[1], q[2], q[3], DARK, 0, true); } }
  }
  // A slab at either end leads down to the path.
  for (const s of [1, -1]) { const y = crown(END), l = s > 0 ? 7.72 : 7.75, q: P3[] = [[s * END, y, W], [s * (END + 2.6), l, W], [s * (END + 2.6), l, -W], [s * END, y, -W]]; if (s > 0) D.quad(q[0], q[1], q[2], q[3], 0xbfb7a8, M.CONCRETE); else D.quad(q[3], q[2], q[1], q[0], 0xbfb7a8, M.CONCRETE); p.floors.quad(...(q.map((v) => p.world(...v)) as [P3, P3, P3, P3]), 0.4, C.PAVED); for (const e of [1, -1]) D.quad([s * END, 6.9, e * W], [s * (END + 2.6), 6.9, e * W], [s * (END + 2.6), l, e * W], [s * END, y, e * W], SIDE, 0, true); }
  // Beams across under the slab, and the two walls that carry it.
  for (let i = 1; i < 11; i++) { const x = A + ((E - A) * i) / 11; D.box(x, crown(x) - 0.85, 0, 0.42, 0.6, 2 * W - 1.6, 0x877f72, 0, 't'); }
  for (const [x, d, e] of [[A, 1, -END], [E, -1, END]] as const) { const y = crown(x) - 0.5, q = [[x, 2.5, -W + 0.1], [x, 2.5, W - 0.1], [x, y, W - 0.1], [x, y, -W + 0.1]]; if (d < 0) D.quad(q[0], q[1], q[2], q[3], 0xaaa294, M.CONCRETE); else D.quad(q[1], q[0], q[3], q[2], 0xaaa294, M.CONCRETE); p.block([[x, -W], [e, -W], [e, W], [x, W]], 1.5, 7.3); for (const s of [1, -1]) D.box(x - d * 0.02, (y + 2.5) / 2, s * (W - 0.08), 0.05, y - 2.5, 0.03, 0x8a8274); }
  // Railing, benches of concrete, and the name in bronze letters.
  for (const s of [1, -1]) pipes(p, Array.from({ length: 14 }, (_, i): P3 => { const x = -END + (2 * END * i) / 13; return [x, crown(x) + 0.12, s * W]; }), [1.05, 0.8, 0.55, 0.3], IRON, 1.5, 1.05);
  for (const s of [1, -1]) for (const x of [-19, -11.5, -4, 4, 11.5, 19]) { const y = crown(x); D.box(x, y + 0.24, s * (W - 1.05), 1.9, 0.48, 0.55, 0xdad4c6, M.CONCRETE, 'b'); D.box(x, y + 0.04, s * (W - 1.05), 1.7, 0.1, 0.58, 0x8f8778, 0, 'b'); p.block([[x - 0.95, s * (W - 1.05) - 0.28], [x + 0.95, s * (W - 1.05) - 0.28], [x + 0.95, s * (W - 1.05) + 0.28], [x - 0.95, s * (W - 1.05) + 0.28]], y - 0.2, y + 0.48); }
  p.board(4.6, 1.5, (c, w, h) => { write(c, 'Nature Boardwalk', w / 2, h * 0.26, w * 0.96, h * 0.3, '#4b3524', { font: SERIF, weight: 700 }); write(c, 'Lincoln Park, South Pond', w / 2, h * 0.7, w * 0.9, h * 0.22, '#4b3524', { font: SERIF, weight: 700 }); }, -16.2, 6.55, -(W - 0.1) - 0.02, { a: Math.PI / 2, px: 110, cut: true });
}

// --------------------------------------------------------------- plants ----
const FLAT = new Float32Array(POND.flat()), DRY = new Float32Array(ISLE.flat());
/** Distance to the nearest shore, negative in the water. */
export function shore(x: number, z: number) {
  let d = 1e9;
  for (const R of [POND, ISLE]) for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); }
  return inRing(FLAT, x, z) && !inRing(DRY, x, z) ? -d : d;
}
/** How far a point is from the stone edge in front of Café Brauer, where nothing grows. */
const quay = (x: number, z: number) => { const ex = 13.5, ez = -57.2, t = Math.max(0, Math.min(1, ((x - 1356.6) * ex + (z - 133.8) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - 1356.6 - ex * t, z - 133.8 - ez * t); };
const TILE = 32, NATURE = new Set<number>([C.MEADOW, C.GRASS, C.WOODS, C.LAWN]);
/** Points along the loop, two metres apart, to keep plants off it. */
const TRACK = Array.from({ length: Math.floor(LOOP.length / 2) }, (_, i) => LOOP.off(i * 2, 0));

/** How far away a patch turns into its coarse version. */
const FINE = (g: Game) => (g.world.lite ? 25 : 37);
function plants(k: Kit, x0: number, z0: number, fine: boolean) {
  const W = k.g.world, step = W.lite ? 1.25 : 0.95, P = new Meadow(k.x, k.y, k.z, x0 * 7 + z0, !fine), track = TRACK.filter(([x, z]) => x > x0 - 6 && x < x0 + TILE + 6 && z > z0 - 6 && z < z0 + TILE + 6);
  const rnd = (i: number, j: number, e: number) => { const q = Math.sin(i * 12.9898 + j * 78.233 + e * 37.719) * 43758.5453; return q - Math.floor(q); };
  k.look(x0 + TILE / 2, z0 + TILE / 2);
  const free = (x: number, z: number, r: number) => track.every(([a, b]) => Math.hypot(a - x, b - z) > r) && LINKS.every(([a, b]) => Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) > 4.4) && DECKS.every(({ ring }) => !inRing(new Float32Array(ring.flat()), x, z)) && quay(x, z) > 5;
  const open = (x: number, z: number, r: number) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => { const c = W.classAt(x + a, z + b); return NATURE.has(c) || c === C.POND; });
  for (let j = Math.floor(z0 / step); j * step < z0 + TILE; j++) for (let i = Math.floor(x0 / step); i * step < x0 + TILE; i++) {
    const x = (i + rnd(i, j, 1) * 0.9) * step, z = (j + rnd(i, j, 2) * 0.9) * step; if (x < x0 || x >= x0 + TILE || z < z0 || z >= z0 + TILE) continue;
    const d = shore(x, z); if (d < -9 || d > 26) continue;
    const a = drift(x, z, 13, 1), b = drift(x, z, 9, 2), c = rnd(i, j, 3), g = W.surface(x, z), y = d < 0 ? WATER : g.y;
    if (d < -1.7) { if (d < -2 && drift(x, z, 16, 4) > 0.62 && c < 0.42 && free(x, z, 2.2)) P.pad(x, WATER + 0.03 + c * 0.02, z, 0.2 + rnd(i, j, 4) * 0.16, rnd(i, j, 5) < 0.14); continue; }
    if (d < 1.15) { if (!free(x, z, 2.5) || !open(x, z, 0.5)) continue; if (a > 0.355) P.reeds(x, y, z, 0.78 + b * 0.34); else if (fine && d > 0 && c < 0.8) P.sedge(x, y, z, 1 + c * 0.5); continue; }
    if (!open(x, z, 0.6) || !free(x, z, 2.35)) continue;
    // Prairie: thick near the water, thinner uphill, flowers in drifts.
    const thick = d < 6 ? 0.8 : d < 12 ? 0.46 : 0.16; if (c > thick || (!fine && c > thick * 0.55)) continue;
    if (b > 0.63 && rnd(i, j, 6) < 0.5) P.bloom(x, y, z, a < 0.4 ? 0 : a < 0.55 ? 1 : a < 0.68 ? 0 : a < 0.8 ? 2 : 3, 0.85 + rnd(i, j, 7) * 0.3); else P.grass(x, y, z, (fine ? 0.8 : 1.05) + rnd(i, j, 8) * 0.45);
  }
  if (!P.size) return;
  k.patch(P.mesh(), fine ? 0 : FINE(k.g), fine ? FINE(k.g) : Infinity);
}

/** Everything at the South Pond, in pieces that come and go with the player. */
export function southPond(g: Game) {
  // The map has a slab for the bridge, stray rails, and strips of deck that hang over the paths.
  g.world.clearing([[1345, 60], [1432, 60], [1432, 172], [1580, 255], [1580, 398], [1452, 421], [1398, 415], [1372, 300], [1365, 200], [1345, 150]], { trees: false, furniture: false, cars: false, decks: true });
  g.world.clearing([[1374, 200], [1381, 216], [1428, 194], [1421, 178.5]], { cars: false });
  g.world.clearing([[1469, 385.8], [1471.8, 385.8], [1471.8, 388.6], [1469, 388.6]], { trees: false, cars: false }); // a bench that the map has in the water
  // What the map has under the boards: prairie on land, water where the piles stand. Routes still know it as a boardwalk.
  const strip = (s0: number, s1: number, w: number): XZ[] => { const m = Math.ceil((s1 - s0) / 4), S = Array.from({ length: m + 1 }, (_, i) => s0 + ((s1 - s0) * i) / m); return [...S.map((s) => LOOP.off(s, w)), ...S.reverse().map((s) => LOOP.off(s, -w))]; };
  for (let s = 0; s < LOOP.length; s += 60) { const r = strip(s, Math.min(LOOP.length, s + 60), 4.5); repave(g, r, { [C.BOARDWALK]: C.MEADOW, [C.STEPS]: C.MEADOW, [C.GRASS]: C.MEADOW, [C.LAWN]: C.MEADOW }, true); flood(g, r, [C.PIER], C.POND, WATER); }
  for (const { ring } of DECKS) { const mx = ring.reduce((s, q) => s + q[0], 0) / ring.length, mz = ring.reduce((s, q) => s + q[1], 0) / ring.length; flood(g, ring.map(([x, z]): XZ => [mx + (x - mx) * 1.4, mz + (z - mz) * 1.4]), [C.PIER], C.POND, WATER); }
  { const m = POND.length, band = POND.map((q, i): XZ => { const a = POND[(i + m - 1) % m], b = POND[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 7 + Math.sin(i * 1.7) * 2.5, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, out = inRing(FLAT, q[0] + nx, q[1] + nz) ? -1 : 1; return [q[0] + nx * out * w, q[1] + nz * out * w]; }); repave(g, band, { [C.MEADOW]: C.GRASS }, true); }
  for (let s = 0; s < LOOP.length; s += 40) g.world.clearing(strip(s, Math.min(LOOP.length, s + 40), 2.6), { trees: false, cars: false }); for (const { ring } of DECKS) g.world.clearing(ring, { trees: false, cars: false });
  const n = Math.round(LOOP.length / 180); for (let i = 0; i < n; i++) { const a = (LOOP.length * i) / n, b = (LOOP.length * (i + 1)) / n, [x, z] = LOOP.off((a + b) / 2, 0); group(g, `boards${i}`, x, z, 290, (k) => { k.cast = 95; boardwalk(k, a, b); }); }
  group(g, 'ponddecks', 1470, 330, 300, (k) => { k.cast = 110; decks(k); }); group(g, 'pondbridge', BRIDGE.x, BRIDGE.z, 380, (k) => { k.cast = 130; bridge(k); });
  group(g, 'pondsays', 1460, 270, 230, ...SAYS.map((_, i) => (k: Kit) => { k.cast = 0; says(k, i); }));
  for (let x = 1336; x < 1600; x += TILE) for (let z = 46; z < 440; z += TILE) { const cx = x + TILE / 2, cz = z + TILE / 2; if (Math.abs(shore(cx, cz)) < 26 + TILE * 0.71) for (const fine of [false, true]) scenery(group(g, `reeds${fine ? 1 : 0}:${x},${z}`, cx, cz, fine ? 55 : 165, (k) => plants(k, x, z, fine))); }
}
