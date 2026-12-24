import { M, solid } from '../../../game/art';
import { C } from '../../../world/classes';
import { Shape } from '../../../world/build/shape';
import type { Kit } from '../kit';
import { bar } from '../roofs';
import { acorn, bench, bin, bleachers, board, bow, drink, fingers, hoops, mile, rock, spot, toward } from './props';
import { DASH, EDGE, flatPlace, HALF, LANE, PALE, WALL, wire, ZINC } from './strip';
import { dirAt, EAST, LOOP, midZ, pathY, type P2 } from './line';
import { ARRIVALS, lie, sideways, type Lie, type Way } from './ways';

/** The ways up to The 606 and the small parks at them, from the map and from photographs. */
const G = M.GLOSS, CUT = M.CONCRETE, RAIL = 0xa87642;

/** A concrete path that lies on the ground, see lie(). With `lanes` it is the trail itself. */
export function ribbon(k: Kit, pts: P2[], w: number, o: Lie & { lanes?: boolean } = {}) {
  const p = flatPlace(k), D = p.draw, { L, R, flat } = lie(k, pts, w, o), n = L.length;
  const P = (i: number, t: number, up = 0) => [L[i][0] + R[i][0] * t - k.x, flat[i] + up - k.y, L[i][1] + R[i][1] * t - k.z], lay = (i: number, a: number, b: number, c: number, code: number, up = 0) => D.quad(P(i, b, up), P(i + 1, b, up), P(i + 1, a, up), P(i, a, up), c, code);
  for (let i = 0; i + 1 < n; i++) {
    if (o.lanes) { lay(i, -EDGE, -HALF, LANE, M.FABRIC); lay(i, -HALF, HALF, PALE, M.FABRIC); lay(i, HALF, EDGE, LANE, M.FABRIC); if (i % 3 === 0) lay(i, -0.055, 0.055, DASH, 0, 0.008); } else lay(i, -w / 2, w / 2, PALE, M.FABRIC);
    if (i % 2 === 0) { const q = o.lanes ? HALF : w / 2, a = P(i, -q, 0.005), b = P(i, q, 0.005), d = [L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]].map((v) => (v / 1.5) * 0.035); D.quad(b, [b[0] + d[0], b[1], b[2] + d[1]], [a[0] + d[0], a[1], a[2] + d[1]], a, 0xa49e94); }
    for (const s of [1, -1]) { const a = P(i, (s * w) / 2), b = P(i + 1, (s * w) / 2), dn = (q: number[]) => [q[0], q[1] - 0.5, q[2]]; if (s > 0) D.quad(dn(a), dn(b), b, a, WALL); else D.quad(dn(b), dn(a), a, b, WALL); }
    const W = (i: number, t: number): number[] => [L[i][0] + R[i][0] * t, flat[i], L[i][1] + R[i][1] * t]; p.floors.quad(W(i, -w / 2), W(i + 1, -w / 2), W(i + 1, w / 2), W(i, w / 2), 0.2, o.lanes ? C.TRAIL : C.PATH);
  }
  return { L, flat, R };
}

/** A ramp beside the embankment, from the street at its first point up to the landing at its last. The wall and the railing are
 *  on the side `s` of the way up (1 is right); on the other it reaches into the trail's own wall, so that no gap is left. The landing then reaches `deep` metres on. */
function ramp(k: Kit, pts: P2[], w: number, y0: number, y1: number, s: 1 | -1, land: { to: P2[]; low: number }) {
  const p = flatPlace(k), D = p.draw, T = new Shape(), R = sideways(pts), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const Y = len.map((l) => y0 + ((y1 - y0) * l) / len[len.length - 1]), q = (i: number, t: number, y = 0) => [pts[i][0] + R[i][0] * t - k.x, Y[i] + y - k.y, pts[i][1] + R[i][1] * t - k.z], W = (i: number, t: number) => [pts[i][0] + R[i][0] * t, Y[i], pts[i][1] + R[i][1] * t], h = w / 2, low = land.low - 0.8 - k.y;
  for (let i = 0; i + 1 < pts.length; i++) {
    D.quad(q(i, h), q(i + 1, h), q(i + 1, -h), q(i, -h), PALE, CUT); p.floors.quad(W(i, -h), W(i + 1, -h), W(i + 1, h), W(i, h), 0.3, C.PATH);
    const a = q(i, s * h), b = q(i + 1, s * h), a1 = q(i, s * (h + 0.22)), b1 = q(i + 1, s * (h + 0.22)), dn = (v: number[]) => [v[0], low, v[2]], up = (v: number[]) => [v[0], v[1] + 0.16, v[2]];
    if (s > 0) { D.quad(dn(a1), dn(b1), up(b1), up(a1), WALL, CUT); D.quad(up(a1), up(b1), up(b), up(a), WALL, CUT); D.quad(b, a, up(a), up(b), WALL, CUT); } else { D.quad(dn(b1), dn(a1), up(a1), up(b1), WALL, CUT); D.quad(up(a), up(b), up(b1), up(a1), WALL, CUT); D.quad(a, b, up(b), up(a), WALL, CUT); }
    const m = (v: number[], u: number[]) => v.map((e, j) => (e + u[j]) / 2); wire(D, T, [up(m(a, a1)), up(m(b, b1))]); const A = m(a, a1), B = m(b, b1); const n = Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / 0.5)); for (let j = 0; j < n; j++) { const f = (t: number) => A.map((e, x) => e + (B[x] - e) * t), u = f(j / n), v = f((j + 1) / n); p.fence(u[0], u[2], v[0], v[2], low, Math.max(u[1], v[1]) + 1.28); }
    // A handrail of wood on brackets, on both sides.
    for (const e of [1, -1]) { const c = q(i, e * (h - 0.09), 0.86), d = q(i + 1, e * (h - 0.09), 0.86); bar(D, c, d, 0.055, RAIL, G); const K = Math.round(Math.hypot(d[0] - c[0], d[2] - c[2]) / 2.4); for (let j = 0; j <= K; j++) { const t = j / K, u = c.map((v, x) => v + (d[x] - v) * t); D.box(u[0], u[1] - 0.05, u[2], 0.05, 0.08, 0.05, ZINC, G); } }
  }
  // The landing, a plate that closes the gap to the trail, with its own wall and railing where it is open.
  const E = land.to, base = y1 - k.y, v = (r: P2, y: number) => [r[0] - k.x, y, r[1] - k.z]; for (let i = 1; i + 1 < E.length; i++) D.quad(v(E[0], base), v(E[i], base), v(E[i + 1], base), v(E[i + 1], base), PALE, CUT, true); p.floors.poly(E, y1, 0.3, C.PATH);
  return { p, D, T, base, v, low };
}
/** Wall and railing along an edge of a landing, with its face to the right of the way from a to b. */
function edge(k: Kit, r: ReturnType<typeof ramp>, a: P2, b: P2) { const { D, T, v, base, low, p } = r; D.quad(v(a, low), v(b, low), v(b, base + 0.16), v(a, base + 0.16), WALL, CUT); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / l) * 0.2, nz = (-(b[0] - a[0]) / l) * 0.2, i = (q: P2): P2 => [q[0] + nx, q[1] + nz]; D.quad(v(b, base), v(a, base), v(a, base + 0.16), v(b, base + 0.16), WALL); D.quad(v(a, base + 0.16), v(b, base + 0.16), v(i(b), base + 0.16), v(i(a), base + 0.16), WALL, CUT); const c = i(a), d = i(b); wire(D, T, [v([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], base + 0.16), v([(b[0] + d[0]) / 2, (b[1] + d[1]) / 2], base + 0.16)]); p.fence(a[0] - k.x, a[1] - k.z, b[0] - k.x, b[1] - k.z, low, base + 1.28); }
const mesh = (k: Kit, T: Shape) => { if (T.v) k.extra.push(solid(T, true)); };

/** Stairs of concrete that follow the slope from a to b, with a rail in the middle. */
function stairs(k: Kit, a: P2, b: P2, w: number, y0 = k.ground(a[0], a[1]), y1 = k.ground(b[0], b[1])) {
  const p = flatPlace(k), D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round((y1 - y0) / 0.16)), t = l / n, h = (y1 - y0) / n, g = toward(a[0], a[1], b[0], b[1]), m = (i: number) => (i + 0.5) / n;
  for (let i = 0; i < n; i++) { p.frame(a[0] + (b[0] - a[0]) * m(i) - k.x, y0 + h * (i + 1) - k.y, a[1] + (b[1] - a[1]) * m(i) - k.z, g); D.box(0, -0.35, 0, t + 0.02, 0.7, w, i % 2 ? PALE : 0xcfc9c0, CUT, 'b'); } p.frame();
  const nx = (-(b[1] - a[1]) / l) * (w / 2), nz = ((b[0] - a[0]) / l) * (w / 2); p.floors.ramp(a[0], y0, a[1], b[0], y1, b[1], w, 0.4, C.STEPS, n);
  for (const e of w > 3 ? [1, 0, -1] : [1, -1]) { const q = (u: P2, y: number) => [u[0] + nx * e * 0.94 - k.x, y - k.y, u[1] + nz * e * 0.94 - k.z], A = q(a, y0 + 0.1), B = q(b, y1), K = Math.max(1, Math.round(l / 2.2)); D.beam([A[0], A[1] + 0.9, A[2]], [B[0], B[1] + 0.9, B[2]], 0.05, ZINC, G); for (let j = 0; j <= K; j++) { const u = A.map((v, x) => v + (B[x] - v) * (j / K)); D.beam([u[0], u[1] - 0.2, u[2]], [u[0], u[1] + 0.9, u[2]], 0.05, ZINC, G); } }
}
const facing = (k: Kit, x: number, z: number, up = 0) => spot(k, x, z, pathY(x) + 0.06 + up, x, midZ(x));

/** Western Avenue: the ramp on the east side, which rises along Bloomingdale Avenue. */
export function western(k: Kit) {
  const y0 = 5.64, y1 = pathY(-3020), r = ramp(k, [[-3080.6, 669.22], [-3060, 669.18], [-3023.4, 668.8]], 2.7, y0, y1, -1, { to: [[-3023.5, 670.4], [-3018.1, 670.4], [-3018.1, 667.4], [-3023.5, 667.4]], low: 5.6 });
  edge(k, r, [-3018.1, 667.4], [-3023.6, 667.4]); edge(k, r, [-3018.1, 669.4], [-3018.1, 667.4]); mesh(k, r.T); r.p.frame();
  board(spot(k, -3022.6, 676.9, pathY(-3022) + 0.08, -3022.6, 674), -3022.6); fingers(k.at(-3013.3, 670.6, -Math.PI / 2, pathY(-3013) + 0.08), [['HUMBOLDT BLVD', mile(-3013) - 0.95], ['WEST END', mile(-3013)]], [['MILWAUKEE AVE', 1.94 - mile(-3013)], ['WALSH PARK', 2.7 - mile(-3013)]]);
  bench(facing(k, -3017.2, 677.3)); bench(facing(k, -3013.6, 677.3)); bin(facing(k, -3026.2, 677.2));
}
/** Milwaukee Avenue, west side: a ramp between the wall and the street, as in the pictures of the L crossing over it. */
export function milwaukeeWest(k: Kit) {
  const y1 = pathY(-2834), r = ramp(k, [[-2762.4, 661.3], [-2788, 661.95], [-2815, 663.9], [-2831.7, 665.05]], 2.76, 5.72, y1, 1, { to: [[-2836.5, 666.8], [-2831.6, 666.8], [-2831.6, 663.6], [-2836.5, 663.6]], low: 5.6 });
  edge(k, r, [-2831.6, 663.6], [-2836.6, 663.6]); mesh(k, r.T); r.p.frame();
  for (const [x, z] of [[-2757.6, 659.4], [-2757.2, 660.8], [-2756.9, 662.2]]) { const q = k.at(x, z, 0), D = q.draw; D.cyl(0, 0, -0.1, 0.95, 0.09, 0.09, 9, ZINC, G); q.post(0, 0, 0.1, 0, 0.95); }
  board(facing(k, -2834.1, 672.6), -2834.1); bench(facing(k, -2838.4, 672.7)); bin(facing(k, -2841.6, 672.5)); fingers(k.at(-2829.8, 672.4, -Math.PI / 2, pathY(-2830) + 0.08), [['WESTERN AVE', mile(-2830) - 1.7], ['WEST END', mile(-2830)]], [['DAMEN AVE', 2.18 - mile(-2830)], ['WALSH PARK', 2.7 - mile(-2830)]]);
}
/** One of the ways that come up through the edge of the trail, for which bed and slope make room. */
function arrive(k: Kit, v: Way) { const o = v.o(); if (!v.stairs) return ribbon(k, v.pts, v.w, o); stairs(k, v.pts[0], v.pts[1], v.w, undefined, o.to); return null; }
/** The park between Milwaukee and Leavitt: a path in loops up the hill, stairs straight through them, blocks of limestone. */
export function park567(k: Kit) {
  const way = arrive(k, ARRIVALS.loops);
  const S: P2[] = [[-2733.7, 632.1], [-2728.2, 634.6], [-2722.6, 639.2], [-2718.1, 644.2], [-2713.3, 649.3]]; 
  // The flights end where they meet the path. Between the second and the third it is almost level, and the path runs round the same way: no steps there, and no railing across it.
  const y = S.map(([x, z], i) => { let j = 0; if (!way) return k.ground(x, z); way.L.forEach(([u, v], n) => { if (Math.hypot(u - x, v - z) < Math.hypot(way.L[j][0] - x, way.L[j][1] - z)) j = n; }); return i ? way.flat[j] : k.ground(x, z); });
  for (let i = 0; i + 1 < S.length; i++) if (i === 2) ribbon(k, [S[2], S[3]], 3.4, { from: y[2] - 0.015, to: y[3] - 0.015 }); else stairs(k, S[i], S[i + 1], 3.4, y[i], y[i + 1]);
  for (const v of [ARRIVALS.shortcut, ARRIVALS.leavitt, ARRIVALS.leavittTop]) arrive(k, v);
  // Blocks along the foot of the hill, as seats and to hold the soil.
  for (const [i, [x, z, l, a]] of ([[-2738.6, 640.4, 2.2, 0.6], [-2737.2, 643, 1.7, 0.9], [-2736.9, 637.6, 1.9, 0.2], [-2734.2, 639.6, 1.6, 0.7], [-2741.3, 636.2, 2.3, 0.5], [-2731.7, 654.6, 2, 0.8], [-2730.6, 657.2, 1.6, 0.95], [-2716.8, 676.4, 2, 2.5], [-2713.4, 678.2, 2.3, 2.6], [-2709.9, 676.6, 1.7, 2.8], [-2701.9, 676.6, 2.1, 0.3], [-2702.6, 673, 1.8, 1.2], [-2725, 629.6, 2.1, 0.4], [-2722.8, 632.4, 1.7, 0.9]] as number[][]).entries()) rock(k.at(x, z, a), l, 0.42 + ((i * 7) % 5) * 0.07, 0.9 + ((i * 3) % 4) * 0.12, i + 1);
  for (const [x, z] of [[-2729.8, 641.6], [-2726.4, 647.6], [-2720.4, 652.2], [-2709.2, 646.8], [-2725.4, 631.2]]) acorn(k.at(x, z)); board(k.at(-2713.2, 657.2, -Math.PI / 2 + 0.2, k.ground(-2713.2, 657.2)), -2713); fingers(k.at(-2710.6, 662.6, -Math.PI / 2, pathY(-2710) + 0.05), [['WESTERN AVE', mile(-2710) - 1.7], ['WEST END', mile(-2710)]], [['DAMEN AVE', 2.18 - mile(-2710)], ['WALSH PARK', 2.7 - mile(-2710)]]); hoops(k.at(-2742.4, 643.7, 0.8));
}
/** Damen Avenue: a ramp on the west side, a path through Churchill Field on the east, and a plaza on the bridge with steps to sit on. */
export function damen(k: Kit) {
  ribbon(k, [[-2295, 627], [-2352.8, 628.8]], 2.6, { to: pathY(-2354) - 0.02 }); arrive(k, ARRIVALS.damenRamp);
  arrive(k, ARRIVALS.churchill);
  for (const [x, z] of [[-2305, 629.6], [-2322, 630.2], [-2339, 630.7], [-2265.6, 604], [-2265.3, 621], [-2265.4, 635.9], [-2250, 646.4]]) acorn(k.at(x, z));
  const y = pathY(-2286); bleachers(k.at(-2291.1, 655.25, 0, y), 15.5); bench(k.at(-2276.9, 652.9, Math.PI, y), 2.2); bench(k.at(-2276.9, 656.6, Math.PI, y), 2.2); bin(k.at(-2278.6, 643.4, -Math.PI / 2, y));
  curl(k, -2283.4, 657.6, y);
  board(k.at(-2350.4, 630.5, -Math.PI / 2 - 0.2, pathY(-2350) + 0.05), -2350); bench(facing(k, -2358.8, 630.4), 2); fingers(k.at(-2350.6, 637.4, -Math.PI / 2, pathY(-2350) + 0.08), [['MILWAUKEE AVE', mile(-2350) - 1.94], ['WEST END', mile(-2350)]], [['WOOD ST', 2.46 - mile(-2350)], ['WALSH PARK', 2.7 - mile(-2350)]]);
  board(k.at(-2248.1, 652.9, -Math.PI / 2, pathY(-2248) + 0.08), -2248); fingers(k.at(-2241.4, 657.9, -Math.PI / 2, pathY(-2241) + 0.08), [['DAMEN AVE', mile(-2241) - 2.18], ['WEST END', mile(-2241)]], [['WOOD ST', 2.46 - mile(-2241)], ['WALSH PARK', 2.7 - mile(-2241)]]);
  drink(k.at(-2216.1, 638.5)); hoops(k.at(-2278.4, 674.6, Math.PI / 2), 4);
}
/** The plaza always has a sculpture on loan. This one is made up: a ribbon of steel that ties itself in a loop. */
function curl(k: Kit, x: number, z: number, y: number) {
  const p = k.at(x, z, 0.5, y), D = p.draw, N = 34; D.box(0, 0.12, 0, 1.9, 0.24, 1.5, WALL, CUT, 'b'); p.bump(-0.95, 0.95, -0.75, 0.75, 0, 0.24); p.post(0, 0, 0.8, 0, 3.2);
  const at = (t: number) => { const a = t * Math.PI * 2; return [Math.sin(a) * 0.95, 1.72 - Math.cos(a) * 1.48, Math.sin(a * 2) * 0.42]; }, w = (t: number) => { const a = t * Math.PI; return [Math.cos(a) * 0.05, Math.sin(a) * 0.12, Math.cos(a) * 0.34]; };
  for (let i = 0; i < N; i++) { const [a, b, u, v] = [at(i / N), at((i + 1) / N), w((i / N) * 2), w(((i + 1) / N) * 2)], q = (e: number[], d: number[], s: number) => e.map((c, j) => c + d[j] * s); D.quad(q(a, u, 1), q(b, v, 1), q(b, v, -1), q(a, u, -1), i % 2 ? 0xc4502e : 0xcb5a34, 0, true); }
}
/** Hoyne and Winchester: benches and hoops where the bridge is widest. */
export function benches(k: Kit) {
  for (const [x, z] of [[-2184.4, 649.5], [-2180.6, 649.5]]) if (Math.abs(x - k.x) < 128) bench(facing(k, x, z, -0.05), 2.2); if (Math.abs(-2192 - k.x) < 128) hoops(k.at(-2190.4, 657.2, 0, pathY(-2190)), 4);
  for (const [x, z] of [[-2493.2, 633.9], [-2489.4, 633.6]]) if (Math.abs(x - k.x) < 128) bench(facing(k, x, z, -0.05), 2.2); if (Math.abs(-2484 - k.x) < 128) hoops(k.at(-2484, 641, 0, pathY(-2484)), 4);
}
/** Wood Street: the ramp that begins at the sidewalk and climbs along the wall. */
export function wood(k: Kit) {
  const y1 = pathY(-1816), r = ramp(k, [[-1871.4, 639.48], [-1848, 639.2], [-1818.6, 638.28]], 2.7, 4.56, y1, -1, { to: [[-1818.7, 639.9], [-1813.1, 639.9], [-1813.1, 636.8], [-1818.7, 636.8]], low: 4.3 });
  edge(k, r, [-1813.1, 636.8], [-1818.7, 636.8]); edge(k, r, [-1813.1, 639.7], [-1813.1, 636.8]); mesh(k, r.T); r.p.frame();
  board(k.at(-1809.6, 641.2, -Math.PI / 2, pathY(-1810) + 0.08), -1810); bin(facing(k, -1806.8, 641)); fingers(k.at(-1812, 648.2, -Math.PI / 2, pathY(-1812) + 0.08), [['DAMEN AVE', mile(-1812) - 2.18], ['WEST END', mile(-1812)]], [['WALSH PARK', 2.7 - mile(-1812)], ['EAST END', 2.7 - mile(-1812)]]);
}
/** Walsh Park: the trail comes down in a loop round a lawn. */
export function walsh(k: Kit) {
  const [u0, w0] = dirAt(EAST); ribbon(k, [[EAST, midZ(EAST)], ...LOOP.slice(1)], EDGE * 2, { lanes: true, from: pathY(EAST), start: [-w0, u0] });
  for (const [x, z, a] of [[-1499.3, 617.4, Math.PI], [-1500.9, 607, Math.PI - 0.3], [-1507.7, 599, 2.3]]) bench(k.at(x, z, a, k.ground(x, z) + 0.02), 2.6); for (const [x, z, u, w] of [[-1517.4, 635.2, -1518.4, 632.4], [-1500.4, 622.6, -1504, 620.5], [-1504.6, 599.6, -1508, 602]]) bow(spot(k, x, z, k.ground(x, z), u, w)); hoops(k.at(-1499.4, 628.6, 1.2), 4); bin(k.at(-1534.6, 596.4, 1.3));
}
export const lampAt = (k: Kit, x: number, side: 1 | -1) => { const m = midZ(x), [u, w] = dirAt(x), o = side * (EDGE + 0.62), X = x - w * o, Z = m + u * o; bow(spot(k, X, Z, pathY(x) + 0.04, x, m)); };
export { bow };
