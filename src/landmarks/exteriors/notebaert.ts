import earcut from 'earcut';
import { M, star } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { bed, rock } from './garden';
import { walk } from './houses';
import { box, SANS, SERIF, warm, write, type Draw, type Kit } from './kit';
import { bar, flat, type XZ } from './roofs';

// Peggy Notebaert Nature Museum, after photos from every side and from the air, the drawings of its architects, the mapped outline and the levels of the laser scan.
// Everything is drawn in the frame of the long east wall: +x points out of it towards Cannon Drive, +z runs along it to the south. Heights are metres above the lake.
const G = M.GLOSS, CUT = M.CONCRETE, WALL = 0xf5e9d6, WHITE = 0xf5f2ea, PALE = 0x5f7f92, DEEP = 0x3f5663, SOFFIT = 0xcbbda4, STONE = [0xdccba8, 0xcfc1a4, 0xe6d8b8, 0xbfb39d, 0xd3b88c, 0xc7bba6, 0xb3a68f], GREY = [0xbab4a8, 0xc8c2b5, 0xa9a398, 0xd2cbbd], LAWN = 0x8b9a55;
/** Floors: lobby, terrace, upper deck. */
const L = 4.15, T = 8.56, U = 12.7;
/** Tops: the roof over the hall falls to the south, the green wedge by the pond rises to the south, the bar along the drive rises to the north. */
const R = (z: number) => 18.9 - (z - 0.5) * 0.0628, F = (z: number) => 17.2 + (z + 0.7) * 0.0642, B = (z: number) => 12.3 + (8 - z) * 0.0596;

/** The frame: the south end of the long east wall, turned so that the wall runs along z. */
const frame = (k: Kit) => k.at(1247.26, -742.76, 0.6007, 0);
/** Edges of the way in from the drive, `a` from the doors to the drive, `s` 1 on its north side and -1 on its south side. */
const edge = (a: number, s: number): XZ => { const c = [[4.2, 15.6, 3.4], [9, 16.6, 3.6], [15, 20.4, 4.0], [20.5, 24.6, 4.2], [27.5, 27.4, 4.6]], n = c.length - 1, i = Math.min(n - 1, Math.floor(a * n)), t = a * n - i, m = (j: number) => c[i][j] + (c[i + 1][j] - c[i][j]) * t, dx = c[i + 1][0] - c[i][0], dz = c[i + 1][1] - c[i][1], l = Math.hypot(dx, dz); return [m(0) + (dz / l) * s * m(2), m(1) - (dx / l) * s * m(2)]; };

const dice = (seed: number) => { let e = seed; return () => (e = (e * 16807) % 2147483647) / 2147483647; };

/** A surface over an outline whose height changes from place to place, seen from above or from below. */
function sheet(D: Shape, ring: XZ[], h: (z: number) => number, color: number, code = 0, below = false) {
  const t = earcut(ring.flat()), v = (q: XZ) => [q[0], h(q[1]), q[1]];
  for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [ring[t[i]], ring[t[i + 1]], ring[t[i + 2]]], up = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0; if (up !== below) D.quad(v(a), v(b), v(c), v(c), color, code); else D.quad(v(a), v(c), v(b), v(b), color, code); }
}

/** Courses of split limestone against a wall that looks along +x of the drawing frame, from z0 to z1. */
function courses(D: Shape, z0: number, z1: number, y0: number, y1: number, h: number, out: (y: number) => number, cols: number[], step: number, seed: number) {
  const r = dice(seed);
  for (let y = y0; y < y1 - 0.05;) { const t = Math.min(y1 - y, h * (0.7 + r() * 0.6)); for (let z = z0; z < z1 - 0.02;) { let w = step * (0.55 + r() * 0.9); if (z + w > z1 - step * 0.4) w = z1 - z; const d = out(y) * (0.3 + r() * 0.7); D.box(d / 2 - 0.05, y + t / 2, z + w / 2, d + 0.1, t - 0.02, w - 0.015, cols[Math.floor(r() * cols.length)], M.ROCK, 'k'); z += w; } y += t; }
}

/** The same as rough rubble: panels side by side whose courses do not line up. */
function rubble(D: Shape, l: number, y0: number, y1: number, out: (y: number) => number, seed: number) { const n = Math.max(1, Math.round(l / 2.1)); for (let i = 0; i < n; i++) courses(D, -l / 2 + (l * i) / n, -l / 2 + (l * (i + 1)) / n, y0 - ((i * 0.37) % 0.3), y1, 0.27 + (i % 3) * 0.035, out, STONE, 0.95, seed + i * 17); }

/** Glass between white bars on a wall that looks along +x: `n` panes wide, the cross bars at the given heights. */
function panes(D: Shape, z0: number, z1: number, y0: number, y1: number, n: number, bars: number[], glass: number, code: number, x = 0.04, w = 0.09) {
  D.box(x, (y0 + y1) / 2, (z0 + z1) / 2, 0.05, y1 - y0, z1 - z0, glass, code, 'k');
  for (let i = 0; i <= n; i++) D.box(x + 0.05, (y0 + y1) / 2, z0 + ((z1 - z0) * i) / n, 0.1, y1 - y0, w, WHITE, 0, 'ktb');
  for (const y of [y0 + w / 2, ...bars, y1 - w / 2]) D.box(x + 0.055, y, (z0 + z1) / 2, 0.1, w, z1 - z0, WHITE, 0, 'klr');
}

export function notebaert(k: Kit) {
  const p = frame(k), D = p.draw, w = (x: number, z: number): XZ => { const [X, , Z] = p.world(x, 0, z); return [X, Z]; };
  /** Upright wall from a to b with the outside on the right of the way, its top at ya and yb. */
  const wall = (a: XZ, b: XZ, y0: number, ya: number, yb = ya, color = WALL, code = 0) => D.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], color, code);
  /** Turn the drawing frame to such a wall: +x out of it, a at half its length on z, b at minus half. */
  const face = (a: XZ, b: XZ, f: (l: number) => void) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dx / l, -dz / l)); f(l); p.frame(); };
  /** Artwork on such a wall, placed like what is drawn in its frame. */
  const put = (a: XZ, b: XZ, wide: number, high: number, draw: Draw, x: number, y: number, z: number, o: { px?: number; cut?: boolean; both?: boolean } = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = Math.atan2(-dx / l, -dz / l), c = Math.cos(t), n = Math.sin(t); p.board(wide, high, draw, (a[0] + b[0]) / 2 + c * x + n * z, y, (a[1] + b[1]) / 2 - n * x + c * z, { a: t, ...o }); };
  /** Solid volume under a roof that falls along z. */
  const under = (ring: XZ[], y0: number, h: (z: number) => number) => {
    const Z = ring.map((q) => q[1]), lo = Math.min(...Z), hi = Math.max(...Z), y1 = Math.max(h(lo), h(hi)); p.block(ring, y0, y1);
    const [cx, , cz] = p.world(0, 0, h(lo) > h(hi) ? lo : hi), [ex, , ez] = p.world(1, 0, h(lo) > h(hi) ? lo : hi); p.solids.prisms[p.solids.prisms.length - 1].roof = { cx, cz, ca: ex - cx, sa: -(ez - cz), off: 0, slope: Math.abs(h(hi) - h(lo)) / (hi - lo), top: y1, t0: 0, hipk: -1, min: y0 };
  };
  /** White rail of round tubes on flat posts along points [x, y, z]. */
  const rail = (pts: number[][], h = 1.08, n = 6, gap = 1.9) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.max(1, Math.round(l / gap)), at = (t: number, e: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + e, a[2] + (b[2] - a[2]) * t];
      for (let j = i ? 1 : 0; j <= m; j++) D.beam(at(j / m, -0.1), at(j / m, h), 0.06, WHITE);
      D.beam(at(0, h), at(1, h), 0.085, WHITE); for (let j = 1; j <= n; j++) D.beam(at(0, (h * j) / (n + 1)), at(1, (h * j) / (n + 1)), 0.03, WHITE);
      p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.1, Math.max(a[1], b[1]) + h);
    }
  };
  const cap = (a: XZ, b: XZ, ya: number, yb = ya, t = 0.34) => bar(D, [a[0], ya, a[1]], [b[0], yb, b[1]], t, WHITE);

  // ------------------------------------------------------------ the bar along Cannon Drive ----
  const N = -85.9, E1: XZ = [-11.3, -88.2], lean = 2.5;
  D.quad([0, 3.4, 8], [0, 3.4, N + lean], [0, B(N), N], [0, B(8), 8], WALL); D.quad([0, 3.4, N + lean], [E1[0], 3.4, E1[1] + lean], [E1[0], B(N), E1[1]], [0, B(N), N], WALL);
  wall([E1[0], E1[1]], [E1[0], -3], 10, B(N), B(-3)); sheet(D, [[0, 8], [0, N], E1, [-11.3, 8]], (z) => B(z) - 0.3, 0xbdbab1);
  cap([0, 8], [0, N], B(8), B(N)); cap(E1, [0, N], B(N)); cap([-11.3, 7], E1, B(7), B(N)); under([[0, 8], [0, N + 1], [E1[0], E1[1] + 1], [-11.3, 8]], 3, B);
  for (let i = 1; i < 14; i++) { const z = 8 - i * 6.6; D.box(0.005, (3.5 + B(z)) / 2, z, 0.03, B(z) - 3.8, 0.045, 0xcabfaa, 0, 'ktb'); }
  // Solar panels on its roof, and the well for the machines at the north end.
  for (const [a, b] of [[-24, -45], [-48.5, -61.5]]) { const l = a - b, n = Math.round(l / 1.7), h = (z: number) => B(z) + 0.12; sheet(D, [[-1.8, a], [-1.8, b], [-9.4, b], [-9.4, a]], h, 0x2a3a63, G); for (let i = 0; i <= n; i++) { const z = a - (l * i) / n; D.box(-5.6, h(z) + 0.01, z, 7.6, 0.05, 0.05, 0xc9d0d8); } for (let i = 0; i <= 4; i++) D.beam([-1.8 - i * 1.9, h(a) + 0.01, a], [-1.8 - i * 1.9, h(b) + 0.01, b], 0.05, 0xc9d0d8); }
  sheet(D, [[-1.4, -66], [-1.4, -80], [-9.8, -80], [-9.8, -66]], (z) => B(z) - 0.22, 0x4b5052); for (const [x, z] of [[-3.6, -69], [-7.4, -69.4], [-3.8, -73.6], [-7.6, -74.2], [-5.4, -77.8]]) { D.cyl(x, z, B(z) - 0.2, B(z) - 0.05, 1.05, 1.05, 12, 0x8e9596, G); D.cyl(x, z, B(z) - 0.06, B(z) - 0.03, 0.8, 0.8, 12, 0x2c3032); }
  // The sunken yard behind: a door for school buses' passengers, a band of windows, a service door.
  face([0, -47], [0, -62], () => { panes(D, -5.6, 5.6, L + 0.02, L + 3.1, 7, [L + 2.35], DEEP, M.WINDOW); D.box(1.0, L + 3.35, 0, 2.2, 0.3, 12.4, WHITE); D.box(0.04, L + 4.9, -5.2, 0.05, 1, 3.4, DEEP, M.WINDOW, 'k'); }); p.block([[0, -48.3], [2.1, -48.3], [2.1, -60.7], [0, -60.7]], L + 3.2, L + 3.5);
  D.box(0.05, L + 1.25, -67.5, 0.08, 2.5, 3.2, 0x8b8f8d, M.CORRUGATED, 'kb'); D.box(0.05, L + 1.1, -71.4, 0.08, 2.2, 1.1, 0x6f7674, 0, 'kb');
  // Vines climb it from the berm.
  { const r = dice(77); for (let i = 0; i < 52; i++) { const z = 5.8 - i * 0.8 - r() * 0.5, g = p.under(0.6, z) - 0.3, h = 1.2 + r() * 3.1, b = 0.32 + r() * 0.3, x = 0.05 + (i % 3) * 0.02, m = g + h * 0.55, c = [0x7da356, 0x6a9049, 0x8db163][i % 3]; D.quad([x, g, z + b], [x, g, z - b], [x, m, z - b * 0.7], [x, m, z + b * 0.6], c, M.IVY); D.quad([x, m, z + b * 0.6], [x, m, z - b * 0.7], [x, g + h, z - 0.05], [x, g + h, z + 0.08], c, M.IVY); } }

  // ------------------------------------------------------------ the green wedge by the pond ----
  const A1: XZ = [-18, -89.6], WL = (s: number): XZ => [-38.7 + 0.227 * s, -0.7 - 0.9739 * s], NW = WL(12.2), GB = 9.2;
  D.quad([A1[0], 3.4, A1[1]], [WL(3.6)[0], 3.4, WL(3.6)[1]], [WL(2.1)[0], GB, WL(2.1)[1]], [A1[0], GB, A1[1]], WALL); D.quad([A1[0], GB, A1[1]], [WL(13.8)[0], GB, WL(13.8)[1]], [NW[0], F(NW[1]), NW[1]], [A1[0], F(A1[1]), A1[1]], WALL);
  const G1: XZ = [-18.9, -85.6], G2: XZ = [-11.3, -84]; // the lawn stops short of the entrance at the north end
  sheet(D, [G1, G2, [-11.3, -72], [-17.3, -12.4], NW], (z) => F(z) - 0.1, LAWN, M.IVY); cap(A1, NW, F(A1[1]), F(NW[1])); cap(G2, G1, F(-85)); cap([-17.3, -12.4], [-11.3, -72], F(-12.4), F(-72), 0.3); wall([-17.3, -12.4], [-11.3, -72], 10, F(-12.4), F(-72));
  under([A1, [-11.3, -88.2], [-11.3, -72], [-17.3, -12.4], NW], 3, F);
  { const h = (z: number) => 11.2 - z * 0.004; sheet(D, [[-11.3, -3], [-11.3, -72], [-17.3, -12.4], [-17.3, -3]], h, 0x9d9c96); p.block([[-11.3, -3], [-11.3, -72], [-17.3, -12.4], [-17.3, -3]], 3, 11.2); }
  // Entrance at the north end: glass under a flat white roof.
  sheet(D, [A1, [-11.3, -88.2], G2, G1], () => 11.15, 0xb4b1a8); face([-11.3, -88.2], A1, (l) => { D.box(-0.05, 7.3, 0, 0.1, 7.8, l, WALL, 0, 'ktb'); panes(D, -l / 2 + 0.2, l / 2 - 0.2, p.under(-15, -90) - 0.1, 10.9, 5, [10.3], DEEP, M.WINDOW); D.box(0.7, 11.25, 0, 1.9, 0.32, l + 0.9, WHITE); });
  // A long low band of windows with paper butterflies stuck to it.
  face(A1, WL(13.8), (l) => {
    const z1 = l / 2 - 1.3, z0 = z1 - 20.8; panes(D, z0, z1, 8.0, 9.25, 13, [], DEEP, M.WINDOW, 0.03, 0.1); D.box(0.12, 7.95, (z0 + z1) / 2, 0.22, 0.1, 21, WHITE);
    put(A1, WL(13.8), 20.8, 1.2, (c, W, H) => { c.clearRect(0, 0, W, H); const r = dice(9), C = ['#f0a23a', '#7fb6e6', '#f2d65a', '#e9e4d6', '#d96a4e']; for (let i = 0; i < 62; i++) { const x = (W * (i + 0.5)) / 62 + r() * 6, y = H * (0.2 + r() * 0.62), s = H * (0.07 + r() * 0.05); c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 1.4); c.fillStyle = C[Math.floor(r() * C.length)]; for (const m of [1, -1]) { c.beginPath(); c.ellipse(m * s * 0.62, -s * 0.4, s * 0.62, s * 0.5, m * -0.5, 0, 7); c.ellipse(m * s * 0.46, s * 0.42, s * 0.42, s * 0.4, 0, 0, 7); c.fill(); } c.restore(); } }, 0.09, 8.62, (z0 + z1) / 2, { px: 46, cut: true });
    for (const z of [l / 2 - 26, l / 2 - 40, l / 2 - 54]) D.box(0.01, 9.5, z, 0.03, 6.4, 0.045, 0xcabfaa, 0, 'ktb');
  });

  // ------------------------------------------------------------ the butterfly house ----
  /** A point of its south side, u from the pond to the lobby: the whole face leans out over the ravine. */
  const S = (u: number, y: number): number[] => { const o = (17.2 - y) * 0.26, a = WL(o / 0.9739); return [a[0] + (-18.6 - a[0]) * u, y, a[1] + (-0.3 - o - a[1]) * u]; }, TOP = 17.2;
  D.quad(S(0, 3.4), S(1, 3.4), S(1, GB), S(0, GB), 0xf8ebda); D.quad(S(0, GB), S(1, GB), S(1, TOP), S(0, TOP), 0x6a8fa2, M.GLASS);
  for (let i = 0; i <= 12; i++) { const u = i / 12, q = (y: number) => { const a = S(u, y); return [a[0], y, a[2] + 0.04]; }; bar(D, q(GB), q(TOP), i % 12 ? 0.11 : 0.3, WHITE); } for (const y of [GB, 11.85, 14.5, TOP]) { const a = S(0, y), b = S(1, y); bar(D, [a[0], y, a[2] + 0.05], [b[0], y, b[2] + 0.05], y === GB || y === TOP ? 0.2 : 0.1, WHITE); }
  // Panes that catch the light, and leaves behind some of them.
  { const r = dice(31); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { const c = r(); if (c > 0.62) continue; const y0 = [GB, 11.85, 14.5][j] + 0.08, y1 = [11.85, 14.5, TOP][j] - 0.08, q = (u: number, y: number) => { const a = S(u, y); return [a[0], y, a[2] + 0.015]; }; D.quad(q((i + 0.05) / 12, y0), q((i + 0.95) / 12, y0), q((i + 0.95) / 12, y1), q((i + 0.05) / 12, y1), j === 0 && c < 0.3 ? 0x5b7f5c : c < 0.45 ? 0x86abc0 : 0x567889, M.GLASS); } }
  { // West side: upright bars between two leaning edges.
    const a = WL(13.8), b = WL(2.1), c = WL(0), f = (z: number) => F(z), out = [-0.9739, -0.227], at = (s: number, y: number, o = 0.05) => { const q = WL(s); return [q[0] + out[0] * o, y, q[1] + out[1] * o]; };
    D.quad([a[0], GB, a[1]], [b[0], GB, b[1]], [c[0], TOP, c[1]], [NW[0], f(NW[1]), NW[1]], 0x6d93a6, M.GLASS);
    { const r = dice(63); for (let j = 2; j < 9; j++) for (const [y0, y1] of [[GB, 11.85], [11.85, 14.5]]) { const q = r(), s = j * 1.38; if (q < 0.55) D.quad(at(s + 1.3, y0 + 0.1, 0.02), at(s + 0.08, y0 + 0.1, 0.02), at(s + 0.08, y1 - 0.06, 0.02), at(s + 1.3, y1 - 0.06, 0.02), y0 === GB && q < 0.22 ? 0x5f8560 : q < 0.38 ? 0x8fb4c8 : 0x55788a, M.GLASS); } }
    for (let j = 1; j < 10; j++) { const s = j * 1.38, y0 = s < 2.1 ? GB + ((2.1 - s) / 2.1) * (TOP - GB) : GB, y1 = s > 12.2 ? GB + ((13.8 - s) / 1.6) * (f(NW[1]) - GB) : f(WL(s)[1]); bar(D, at(s, y0), at(s, y1), 0.1, WHITE); }
    const e0 = (y: number) => ((TOP - y) / (TOP - GB)) * 2.1, e1 = (y: number) => 12.2 + ((TOP - y) / (TOP - GB)) * 1.6; for (const y of [GB, 11.85, 14.5]) bar(D, at(e0(y), y), at(e1(y), y), y === GB ? 0.2 : 0.1, WHITE); bar(D, at(0, TOP), at(12.2, f(NW[1])), 0.22, WHITE); bar(D, at(13.8, GB), at(12.2, f(NW[1])), 0.24, WHITE);
  }
  { // Its roof of glass, and the side over the lobby.
    const c: XZ[] = [WL(0), [-18.6, -0.3], [-17.3, -12.4], NW]; sheet(D, c, (z) => F(z) + 0.02, 0x9cc3d8, M.GLASS); for (let i = 0; i <= 12; i++) { const u = i / 12, a = [c[0][0] + (c[1][0] - c[0][0]) * u, 0, c[0][1] + (c[1][1] - c[0][1]) * u], b = [c[3][0] + (c[2][0] - c[3][0]) * u, 0, c[3][1] + (c[2][1] - c[3][1]) * u]; D.beam([a[0], F(a[2]) + 0.05, a[2]], [b[0], F(b[2]) + 0.05, b[2]], 0.1, WHITE); } for (const t of [0.33, 0.66, 1]) { const z = -0.5 - 11.9 * t; D.beam([WL(12.2 * t)[0], F(z) + 0.05, z], [-18.6 + 1.3 * t, F(z) + 0.05, z], t === 1 ? 0.24 : 0.08, WHITE); }
    D.quad([-18.6, 11, -0.3 - 1.6], [-17.3, 11, -12.4], [-17.3, F(-12.4), -12.4], [-18.6, TOP, -0.3], 0x5f8494, M.GLASS); for (let i = 1; i < 6; i++) { const t = i / 6; D.beam([-18.55 + 1.3 * t, 11.5, -0.3 - 12.1 * t], [-18.55 + 1.3 * t, F(-0.3 - 12.1 * t), -0.3 - 12.1 * t], 0.1, WHITE); }
    under([WL(0.6), [-18.6, -1], [-17.3, -12.4], NW], GB, F); p.block([WL(3), [-18.6, -3.2], [-17.3, -12.4], WL(14)], 3, GB);
  }
  // Under it a room of glass by the ravine, with a thin white roof.
  D.box(-25.6, 7.0, -1.6, 15.6, 0.3, 4.4, WHITE); face([-31, -0.2], [-18.4, -0.2], (l) => panes(D, -l / 2, l / 2, L - 0.1, 6.85, 7, [6.1], DEEP, M.WINDOW)); face([-31, -4], [-31, -0.2], (l) => panes(D, -l / 2, l / 2, L - 0.1, 6.85, 2, [6.1], DEEP, M.WINDOW)); p.block([[-31, -4.4], [-18.4, -4.4], [-18.4, -0.2], [-31, -0.2]], 3, 6.9); p.block([[-33.4, -3.8], [-17.8, -3.8], [-17.8, 0.6], [-33.4, 0.6]], 6.85, 7.15);

  // ------------------------------------------------------------ lobby and middle floor ----
  // Towards the ravine: two floors of glass with a gallery behind them, grasses along the edge of the roof.
  face([-17.4, -4], [-17.4, 12.6], () => {
    panes(D, -8.3, 8.3, L - 0.05, U - 0.45, 9, [6.95, 11.2], DEEP, M.WINDOW, 0.04, 0.1); D.box(0.02, U - 0.18, 0, 0.5, 0.6, 16.6, WHITE); D.box(0.075, T - 0.25, 0, 0.06, 0.55, 16.4, 0xe4dfd0, 0, 'k'); for (let i = 0; i < 4; i++) D.box(0.075, T + 0.28 + i * 0.2, 0, 0.03, 0.035, 16.4, 0xd5d8d6, 0, 'k'); for (const z of [4.6, -1.2]) D.box(0.08, (L + U) / 2, z, 0.05, U - L - 0.6, 0.3, 0xe8e4d8, 0, 'k');
    D.box(0.14, L + 1.2, -4.6, 0.1, 2.5, 2.1, WHITE, 0, 'kb'); for (const s of [1, -1]) D.box(0.2, L + 1.2, -4.6 + s * 0.48, 0.03, 2.1, 0.78, 0x2c3a42, M.WINDOW, 'k'); D.box(0.24, L + 1.1, -4.6, 0.04, 0.5, 0.04, 0xaab0b2, G);
  });
  p.block([[-17.4, -4], [0, -4], [0, 41], [-14.3, 41.3], [-18, 39.4], [-18, 12.6], [-17.4, 12.6]], 3, U); flat(D, [[-17.6, -2.8], [-17.6, 12.6], [-18, 12.6], [-18, 39.4], [-14.3, 41.3], [-0.2, 41.3], [-0.2, -2.8]], U, 0xc7c0b1, CUT); flat(D, [[-17.4, -2.5], [-17.4, 10.4], [-13.2, 10.4], [-13.2, -2.5]], U + 0.06, 0x9a8f58, M.IVY);
  { const r = dice(5); for (let i = 0; i < 46; i++) { const x = -17.1 + r() * 3.4, z = -2.2 + r() * 12.2, h = 0.45 + r() * 0.5; D.cyl(x, z, U, U + h, 0.05, 0.24, 5, i % 3 ? 0xb07f4e : 0xa9a058, M.IVY, false); } }
  // The blank corner south of it, then dark glass along the terrace.
  wall([-17.7, 12.6], [-18, 20.5], T - 0.5, U + 0.5); wall([-18, 20.5], [-18, 39.4], T - 0.5, U + 0.02, U + 0.02, WHITE); wall([-17.4, 12.55], [-17.8, 12.55], T, U + 0.5); D.box(-17.6, U + 0.3, 16.5, 0.3, 0.45, 7.9, WALL);
  face([-18, 20.5], [-18, 39.4], (l) => panes(D, -l / 2, l / 2, T + 0.15, U - 0.55, 10, [], 0x33424b, M.WINDOW)); face([-18, 39.4], [-14.4, 41.25], (l) => { D.box(0, T - 1.5, 0, 0.1, 3.4, l, WALL, 0, 'k'); D.box(0, U - 0.24, 0, 0.16, 0.6, l, WHITE, 0, 'k'); panes(D, -l / 2, l / 2, T + 0.15, U - 0.55, 2, [], 0x33424b, M.WINDOW); });

  // ------------------------------------------------------------ hall and upper floor ----
  const H0 = 10.9, H1 = 18.4, hall: XZ[] = [[-12.9, H0 - 1.8], [0, H0 - 1.8], [0, 41], [-8.6, 41], [-8.6, 23], [-12.9, 23]]; p.block(hall, U, 15.4);
  // West side over the lobby: glass, a pale wall with a low band of windows, then the deck under the roof.
  face([-12.9, H0], [-12.9, H1 - 1.2], (l) => { const y1 = R(H1) - 0.45; panes(D, -l / 2, l / 2, U + 0.1, y1, 4, [14.4], PALE, M.WINDOW); D.box(0.02, y1 + 0.2, 0, 0.1, 0.7, l, WALL, 0, 'k'); });
  D.quad([-12.9, U, H1 - 1.2], [-12.9, U, 23], [-12.9, R(23) - 0.3, 23], [-12.9, R(H1 - 1.2) - 0.3, H1 - 1.2], WALL); D.quad([-12.9, U, 23], [-8.6, U, 23], [-8.6, R(23) - 0.3, 23], [-12.9, R(23) - 0.3, 23], WALL); wall([-8.6, 23], [-8.6, 41], U, R(23) - 0.3, R(41) - 0.3, 0xe9dcc4); face([-12.9, H1 - 0.4], [-12.9, 22.6], (l) => panes(D, -l / 2, l / 2, U + 0.55, U + 1.35, 3, [], DEEP, M.WINDOW));
  face([-8.6, 24], [-8.6, 40.6], (l) => { panes(D, 1.5, l / 2 - 0.6, U + 1.2, U + 2.1, 4, [], DEEP, M.WINDOW); panes(D, -4.4, -0.4, U + 0.1, U + 2.4, 3, [], DEEP, M.WINDOW); D.box(0.06, U + 1.08, -6.7, 0.08, 2.16, 1.05, 0xf1ede2, 0, 'kb'); D.box(0.11, U + 1.45, -6.7, 0.03, 1.1, 0.6, DEEP, M.WINDOW, 'k'); D.ball(0.16, U + 2.5, -5.6, 0.13, 0.13, 0.13, 8, 0xfff1cf, M.LAMP); });
  for (const z of [30.5, 37.4]) { D.box(-13.1, (U + R(z)) / 2, z, 0.26, R(z) - U - 0.3, 0.26, WHITE, 0, 'tb'); p.post(-13.1, z, 0.18, U, 16); }
  // The limestone pier at the door runs through the building and carries the roof on one white post.
  const P0 = H0 - 2, PT = 14.1; D.box(-4.4, (3.4 + PT) / 2, (P0 + H0) / 2, 15.4, PT - 3.4, H0 - P0 - 0.16, GREY[0], M.ROCK, 'b'); D.box(-4.4, PT + 0.03, (P0 + H0) / 2, 15.6, 0.1, H0 - P0 + 0.1, 0xc4beb1, CUT); p.block([[-12.9, P0], [3.4, P0], [3.4, H0], [-12.9, H0]], 3, PT);
  face([3.3, H0], [3.3, P0], (l) => courses(D, -l / 2, l / 2, 3.9, PT, 0.27, () => 0.1, GREY, 0.75, 11)); face([0, H0 - 0.08], [3.3, H0 - 0.08], (l) => courses(D, -l / 2, l / 2, 3.9, PT, 0.27, () => 0.09, GREY, 0.8, 23)); face([3.3, P0 + 0.08], [0, P0 + 0.08], (l) => courses(D, -l / 2, l / 2, 5, PT, 0.27, () => 0.09, GREY, 0.8, 37)); face([-12.8, P0 + 0.1], [-12.8, H0 - 0.1], (l) => courses(D, -l / 2, l / 2, U, PT, 0.27, () => 0.12, STONE, 0.6, 41));
  for (const x of [1.7, -12.2]) D.box(x, (PT + R(P0 + 1)) / 2, P0 + 1, 0.3, R(P0 + 1) - PT - 0.2, 0.3, WHITE, 0, 'tb'); face([0, P0 + 0.6], [-12.9, P0 + 0.6], (l) => { const y1 = R(P0 + 0.6) - 0.45; panes(D, -l / 2, l / 2, PT, y1, 7, [], PALE, M.WINDOW); });
  // Cannon Drive: four panes wide and as high as the house, a white slab over the doors with the name standing on it.
  face([0, H1], [0, H0], (l) => {
    const y1 = R(H1) - 0.45; panes(D, -l / 2, l / 2, 7.55, y1, 4, [8.6, 11.0, 13.4, 15.8], PALE, M.WINDOW, 0.04, 0.1); D.box(0.02, y1 + 0.25, 0, 0.1, 0.8, l, WALL, 0, 'k');
    D.box(0.95, 7.4, 0, 2.5, 0.34, l, WHITE); D.box(-0.9, 5.9, 0, 0.1, 3, l, 0x23282b, 0, 'k'); for (const s of [1, -1]) D.box(-0.42, 5.9, s * (l / 2 - 0.05), 0.95, 3, 0.1, 0x3a4144); D.box(-0.4, 7.2, 0, 1, 0.06, l, 0x2b3033); for (const z of [-2.4, 0, 2.4]) D.box(0.9, 7.21, z, 0.4, 0.05, 0.4, 0xfff1cf, M.LAMP);
    for (let i = 0; i < 4; i++) { const z = 1.5 - i * 1.28; D.box(-0.82, 5.97, z, 0.08, 2.14, 1.18, 0xb9bcb8, 0, 'kb'); for (const s of [1, -1]) { D.box(-0.77, 5.97, z + s * 0.28, 0.03, 1.94, 0.46, 0x3c4d57, M.WINDOW, 'k'); D.box(-0.74, 5.9, z + s * 0.07, 0.03, 0.4, 0.03, 0xe2e4e2, G); } }
    put([0, H1], [0, H0], 5.2, 0.34, (c, W, H) => { box(c, 0, 0, W, H, '#23282b'); write(c, 'BUTTERFLIES THIS WAY', W / 2, H / 2, W * 0.7, H * 0.7, '#e9e2cf', { font: SANS, weight: 600, lit: true }); }, -0.84, 7.1, -0.4, { px: 90 });
    for (const [t, h, y] of [['THE PEGGY NOTEBAERT', 0.66, 8.84], ['NATURE MUSEUM', 0.92, 8.05]] as [string, number, number][]) put([0, H1], [0, H0], 6.6, h, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, t, W / 2, H / 2, W * 0.95, H * 0.8, '#1f55c4', { font: SERIF, weight: 900, outline: '#fbfaf5' }); }, 2.1, y, -0.3, { px: 110, cut: true, both: true });
    for (let i = 0; i < 6; i++) D.box(2.06, 8.1, 2.4 - i * 1.08, 0.04, 1.3, 0.04, 0x9aa0a2); D.box(2.06, 7.66, -0.3, 0.05, 0.05, 5.8, 0x9aa0a2); D.box(2.06, 8.42, -0.3, 0.05, 0.05, 5.8, 0x9aa0a2);
  });
  p.block([[0, H0], [2.2, H0], [2.2, H1], [0, H1]], 7.2, 7.58);
  D.quad([0, 3.4, 48.3], [0, 3.4, H1], [0, R(H1) - 0.3, H1], [0, R(48.3) - 0.3, 48.3], WALL); face([0, 19.7], [0, 19.2], () => { panes(D, -0.26, 0.26, 5.3, R(20) - 0.6, 1, [8.3, 11.3, 14.3], 0x4377a8, M.GLASS, 0.03, 0.05); });
  // Two rows of windows further south, and a wedge of a balcony between them that ends in a point.
  face([0, 45.8], [0, 27.6], (l) => { panes(D, -l / 2, l / 2, 8.3, 12.1, 11, [9.4], DEEP, M.WINDOW); panes(D, -l / 2, l / 2, 12.95, R(46) - 0.55, 11, [14.6], DEEP, M.WINDOW); D.box(0.25, 8.15, 0, 0.5, 0.2, l + 0.4, WHITE); });
  { const V: XZ[] = [[0, 45.6], [3.1, 45.2], [0.15, 23.2], [0, 23.2]]; flat(D, V, U + 0.02, 0xd8d3c6, M.CHECKER); sheet(D, V, () => U - 0.33, SOFFIT, 0, true); wall([3.1, 45.2], [0.15, 23.2], U - 0.33, U + 0.02, U + 0.02, WHITE); wall([0, 45.6], [3.1, 45.2], U - 0.33, U + 0.02, U + 0.02, WHITE); p.block(V, U - 0.33, U + 0.02); rail([[0.05, U, 45.5], [3.0, U, 45.1], [0.2, U, 24]], 1.05, 5); }

  // ------------------------------------------------------------ the end of limestone in the south ----
  const A: XZ[] = [[-14, 43.4], [-13.9, 45.05], [-5.5, 49.9], [-4.6, 46.1], [-0.3, 48.3]], big = (y: number) => (y < 9.4 ? 0.95 - (y - 6) * 0.15 : 0.42);
  p.block([[-14, 43.4], A[1], A[2], A[3], A[4], [0, 41], [-10.8, 41], [-10.8, 43.4]], 3, 15.4); face(A[0], A[1], (l) => rubble(D, l, 5.6, R(44) - 0.4, big, 7)); face(A[1], A[2], (l) => { D.box(-0.3, 10, 0, 0.6, 12, l, 0x8f826d, 0, 'k'); rubble(D, l, 5.6, R(47) - 0.35, big, 19); }); face(A[2], A[3], (l) => rubble(D, l, 5.6, R(48) - 0.4, () => 0.3, 29)); wall(A[3], A[4], 3.4, R(47) - 0.3);
  // Open stairs behind it: a landing on each floor, a door and a lamp.
  wall([-14.35, 41.2], [-10.8, 41.2], 3.4, R(41) - 0.3, R(41) - 0.3, 0xf8efe0); wall([-10.8, 41], [-10.8, 43.5], 3.4, R(42) - 0.3, R(42) - 0.3, 0xe9dcc4); D.box(-14.4, (3.4 + R(41)) / 2, 41.1, 0.7, R(41) - 3.7, 0.5, 0xf9f1e3, 0, 'tb'); wall([-10.8, 43.42], [-14, 43.42], 3.4, R(43) - 0.3, R(43) - 0.3, 0xa39680);
  for (const y of [T, U]) { D.box(-12.5, y - 0.14, 42.3, 3.3, 0.28, 2.3, WHITE); p.block([[-14.1, 41.2], [-10.8, 41.2], [-10.8, 43.4], [-14.1, 43.4]], y - 0.28, y); face([-10.8, 41.4], [-10.8, 43.3], () => { D.box(0.05, y + 1.05, 0.1, 0.08, 2.1, 1, 0xf4f1e8, 0, 'kb'); D.ball(0.14, y + 2.45, 0.1, 0.13, 0.13, 0.13, 8, 0xfff1cf, M.LAMP); }); rail([[-14.05, y, 41.4], [-14.05, y, 43.3]], 1.05, 5); } D.beam([-13.9, T + 0.1, 41.5], [-13.9, U - 0.2, 43.2], 0.2, WHITE);
  for (const [x, z, a, b, h] of [[-15.6, 45, 1.6, 1.4, 0.7], [-14, 47.4, 2.2, 1.5, 0.9], [-11.2, 49.2, 2.6, 1.5, 0.8], [-8.2, 51.1, 2.2, 1.6, 1.0], [-5.2, 52.2, 1.9, 1.4, 0.6], [-12.8, 50, 1.4, 1.1, 0.45], [-16.4, 47.2, 1.3, 1.2, 0.4]]) rock(p, x, z, a, b, h, x * z, 0xcbb995);

  // ------------------------------------------------------------ the roof over all of it ----
  const Q: XZ[] = [[-13.4, 0.5], [-13.4, 42.9], [-14.6, 45.4], [-5.6, 50.5], [-0.1, 48.9], [0.55, 23.5], [2.2, 13.8], [4.7, 0.5]], cut: XZ[] = [[-13.4, 2.9], ...Q.slice(1, 7), [4.25, 2.9]];
  sheet(D, cut.map(([x, z]): XZ => [x + (x < -6 ? 0.4 : -0.4), Math.min(z, 49.4)]), (z) => R(z) + 0.03, LAWN, M.IVY); sheet(D, cut, (z) => R(z) - 0.02, WHITE); sheet(D, cut, (z) => R(z) - 0.42, SOFFIT, M.CORRUGATED, true);
  for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; wall(a, b, 0, 0); D.quad([a[0], R(a[1]) - 0.44, a[1]], [b[0], R(b[1]) - 0.44, b[1]], [b[0], R(b[1]) + 0.06, b[1]], [a[0], R(a[1]) + 0.06, a[1]], WHITE); }
  // North of the pier only its beams go on, with the sky between them.
  for (let i = 0; i <= 11; i++) { const x = -13.25 + (17.4 * i) / 11; D.beam([x, R(0.6) - 0.24, 0.6], [x, R(9) - 0.5, 9], i % 11 ? 0.2 : 0.42, i % 11 ? SOFFIT : WHITE); } D.box(-4.3, R(0.6) - 0.2, 0.66, 18, 0.46, 0.3, WHITE);
  under(Q, 15.3, R);

  // ------------------------------------------------------------ terrace and birdwalk ----
  const c0: XZ[] = [[-17.4, 12.6], [-24, 12.0], [-30.5, 12.3], [-37, 13.2], [-43.2, 14.7]], E2 = c0[4], S1: XZ = [-45.7, 25.6];
  const ring: XZ[] = [...c0, S1, [-14.3, 41.3], [-18, 39.4], [-18, 12.6]]; flat(D, ring, T, 0xd5cfc2, CUT); p.block(ring, 3, T);
  for (let i = 0; i < 4; i++) { wall(c0[i], c0[i + 1], 3.4, T + 0.12, T + 0.12, i ? WALL : 0xf1e5d2); D.beam([c0[i][0], T + 0.1, c0[i][1]], [c0[i + 1][0], T + 0.1, c0[i + 1][1]], 0.2, WHITE); } rail(c0.map(([x, z]) => [x, T + 0.1, z + 0.12]));
  wall(S1, [-14.3, 41.3], 3.4, T + 1.0); { const a = S1, b: XZ = [-18.6, 39.15]; bar(D, [a[0], T + 1.05, a[1]], [b[0], T + 1.05, b[1]], 0.3, WHITE); wall([b[0], b[1] - 0.3], [a[0] + 0.1, a[1] - 0.3], T, T + 1); p.fence(a[0], a[1], b[0], b[1], T - 0.2, T + 1.1); }
  // The birdwalk: from the deck along the edge of the terrace and out over the path to a point above the pond.
  const u = [-0.8928, -0.4505], BW = (t: number, o: number): XZ => [-14.3 + u[0] * t - u[1] * o, 41.3 + u[1] * t + u[0] * o], TIP = BW(47.9, 0), IN = BW(41.5, 7.1), WIDE = 2.6;
  const deck: XZ[] = [BW(0.6, 0), TIP, IN, BW(38.6, WIDE), BW(2.2, WIDE)];
  flat(D, deck, U + 0.02, 0x9c8f7f, M.BOARDS); sheet(D, deck, () => U - 0.3, 0x8a7d6e, 0, true); for (const [a, b] of [[BW(0.6, 0), TIP], [TIP, IN], [IN, BW(38.6, WIDE)], [BW(38.6, WIDE), BW(3.4, WIDE)]] as [XZ, XZ][]) bar(D, [a[0], U - 0.16, a[1]], [b[0], U - 0.16, b[1]], 0.34, WHITE);
  p.floors.poly([BW(0.2, 0), BW(38.6, 0), BW(38.6, WIDE), BW(0.2, WIDE)].map((q) => w(q[0], q[1])), U, 0.35); p.floors.poly([BW(38.6, 0), TIP, IN, BW(38.6, WIDE)].map((q) => w(q[0], q[1])), U, 0.35);
  const y3 = (q: XZ, y = U) => [q[0], y, q[1]]; rail([y3(BW(0.6, 0.1)), y3(BW(47.7, 0.1)), y3(BW(41.5, 7.0)), y3(BW(40.4, 5))]); rail([y3(BW(36.4, WIDE - 0.1)), y3(BW(5.3, WIDE - 0.1)), y3([-17.9, 37.4]), y3([-17.9, 21])]); rail([y3([-17.9, 21]), y3([-13.2, 21])]);
  for (const t of [6.5, 12.6, 18.7, 24.8, 30.9, 37, 45.2]) { const [x, z] = BW(t, t > 40 ? 0.7 : 1.1), g = Math.min(p.under(x, z), t < 36 ? T : 99); D.box(x, (g + U) / 2 - 0.3, z, 0.42, U - g, 0.42, WHITE, 0, 'tb'); D.box(x, U - 0.45, z, 0.6, 0.24, 0.6, 0x4a4d4d); p.block([[x - 0.24, z - 0.24], [x + 0.24, z - 0.24], [x + 0.24, z + 0.24], [x - 0.24, z + 0.24]], g - 0.3, U - 0.4); }
  // Flower boxes on its rail, a few tables on the deck.
  if (warm()) { const r = dice(3); for (let i = 0; i < 11; i++) { const t = 7 + i * 3.1, [x, z] = BW(t, -0.18); p.frame(x, U + 0.42, z, Math.atan2(-u[0], -u[1])); D.box(0.02, 0, 0, 0.26, 0.22, 1.15, 0x7a5f47, M.BOARDS); for (let j = 0; j < 4; j++) D.ball(0.05, 0.18, -0.42 + j * 0.28, 0.17, 0.14, 0.17, 5, [0xd8483c, 0x6f9a4b, 0xe9b53a, 0x7aa352][Math.floor(r() * 4)], M.FOLIAGE); } p.frame(); }
  for (const [i, [x, z]] of ([[-15.7, 26], [-11.4, 28.4], [-15.6, 33.4], [-11.2, 35]] as XZ[]).entries()) { D.cyl(x, z, U, U + 0.72, 0.05, 0.05, 6, 0x7f8587, 0, false); D.cyl(x, z, U + 0.7, U + 0.75, 0.5, 0.5, 12, 0xe8e6df); p.post(x, z, 0.5, U, U + 0.8); for (let c = 0; c < 3; c++) { const a = c * 2.09 + i, X = x + Math.cos(a) * 0.88, Z = z + Math.sin(a) * 0.88, col = [0x86b34a, 0xe08a3a, 0x4d93b8][(i + c) % 3]; D.box(X, U + 0.45, Z, 0.4, 0.05, 0.4, col); D.box(X + Math.cos(a) * 0.2, U + 0.7, Z + Math.sin(a) * 0.2, Math.abs(Math.sin(a)) * 0.34 + 0.05, 0.46, Math.abs(Math.cos(a)) * 0.34 + 0.05, col); D.cyl(X, Z, U, U + 0.43, 0.14, 0.03, 5, 0x9aa0a2, 0, false); } }

  // The white wall at its end, and the stairs: from the path to the terrace, and from there up to the birdwalk.
  const v = [-0.2235, 0.9747], X = (t: number, o: number): XZ => [E2[0] + v[0] * t + v[1] * o, E2[1] + v[1] * t - v[0] * o]; // t along the end wall to the south, o into the terrace
  const g0 = p.under(...X(6.4, -2.2)), W0 = U + 1.15;
  { const pc = (t0: number, t1: number, y0: number, y1: number) => { const [a, b, c, d] = [X(t0, 0), X(t1, 0), X(t1, 0.3), X(t0, 0.3)]; wall(a, b, y0, y1, y1, 0xf8eedd); wall(c, d, y0, y1, y1, 0xf3e8d6); flat(D, [a, d, c, b], y1, WHITE); wall(d, a, y0, y1, y1, 0xf8eedd); wall(b, c, y0, y1, y1, 0xf8eedd); p.block([a, b, c, d], y0, y1); }; pc(-0.2, 0.15, 3.4, W0); pc(1.35, 7.9, 3.4, W0); pc(0.15, 1.35, T + 2.25, W0); pc(7.9, 11.2, 3.4, T + 1.0); }
  { const s = (t0: number, y0: number, t1: number, y1: number, o: number, wd: number) => { const a = X(t0, o), b = X(t1, o); p.stairs(a[0], y0, a[1], b[0], y1, b[1], wd, 0xd9d2c4, CUT); }; s(1.4, T, 8.05, U, -0.78, 1.35); s(6.4, g0, 1.4, T, -2.2, 1.35);
    const la: XZ[] = [X(-0.2, 0), X(-0.2, -2.9), X(1.42, -2.9), X(1.42, 0)]; flat(D, [la[0], la[1], la[2], la[3]], T, 0xd9d2c4, CUT); p.block(la, 3, T); wall(la[0], la[1], 3.4, T); wall(la[1], la[2], 3.4, T); wall(la[2], la[3], 3.4, T);
    const q = (t: number, y: number, o: number) => { const a = X(t, o); return [a[0], y, a[1]]; }; rail([q(0, T, -0.05), q(-0.1, T, -2.85), q(1.4, T, -2.85), q(6.4, g0, -2.85)], 1.0, 4); rail([q(1.4, T, -1.48), q(8.0, U, -1.48)], 1.0, 4); rail([q(8.05, U, -1.5), y3(BW(40.4, 5))], 1.05, 5); D.quad(q(1.4, T - 0.5, -1.46), q(8, U - 0.5, -1.46), q(8, U - 0.1, -1.46), q(1.4, T - 0.05, -1.46), WHITE, 0, true); }

  // ------------------------------------------------------------ the bridge ----
  { const a: XZ = [-47.7, 12.6], b: XZ = [-44.5, -6.2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), Y = 6.8, n = 8, hw = 1.25, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (t: number, s: number, y: number) => [a[0] + d[0] * t - d[1] * s, y, a[1] + d[1] * t + d[0] * s];
    const f = (t0: number, y0: number, t1: number, y1: number) => { const c = [q(t0, -hw, y0), q(t1, -hw, y1), q(t1, hw, y1), q(t0, hw, y0)]; D.quad(c[0], c[1], c[2], c[3], 0x9a8974, M.BOARDS, true); const e = c.map((m) => p.world(m[0], m[1], m[2])); p.floors.quad(e[0], e[1], e[2], e[3], 0.35); };
    const ya = p.under(...([q(-3.4, 0, 0)[0], q(-3.4, 0, 0)[2]] as XZ)) + 0.04, yb = p.under(...([q(l + 2.6, 0, 0)[0], q(l + 2.6, 0, 0)[2]] as XZ)) + 0.04; f(0, Y, l, Y); f(-3.4, ya, 0, Y); f(l, Y, l + 2.6, yb);
    for (const s of [hw, -hw]) { for (const y of [Y - 0.14, Y + 1.3]) bar(D, q(0, s, y), q(l, s, y), y < Y ? 0.3 : 0.13, y < Y ? 0x6d5f52 : WHITE); for (let i = 0; i <= n; i++) { const t = (l * i) / n; D.beam(q(t, s, Y - 0.35), q(t, s, Y + 1.3), 0.11, WHITE); if (i < n) { const e = l / n, o = i % 2 === (s > 0 ? 0 : 1); D.beam(q(t + (o ? 0 : e), s, Y + 0.05), q(t + (o ? e : 0), s, Y + 1.25), 0.08, WHITE); } } for (let j = 1; j <= 5; j++) D.beam(q(0, s * 0.97, Y + j * 0.2), q(l, s * 0.97, Y + j * 0.2), 0.03, WHITE); const [m, o] = [q(0, s, 0), q(l, s, 0)]; p.fence(m[0], m[2], o[0], o[2], Y - 0.3, Y + 1.35); }
    for (let i = 0; i <= n; i++) { const t = (l * i) / n; D.beam(q(t, -hw - 0.35, Y - 0.32), q(t, hw + 0.35, Y - 0.32), 0.14, 0x6d5f52); } }

  // The path by the pond under the birdwalk, which the map leaves out.
  walk(k, [w(-50.6, 28.5), w(-49.4, 23.9), w(-48.3, 16)], 2.6, 0xe0cfa6); p.frame();

  // ------------------------------------------------------------ the ravine ----
  const at = (x: number, z: number) => w(x, z), axis = 3.7;
  crazy(k, (a, b) => { const x = -17.5 - 13.5 * a, z0 = a < 0.72 ? 0.2 : 0.2 + (a - 0.72) * 5, z1 = 11.9 - (a > 0.6 ? (a - 0.6) * 9 : 0); return at(x, z0 + (z1 - z0) * b); }, 9, 8, 0xded8ca, 51, () => 0.05); p.frame();
  // Gravel from wall to wall. The survey rounds the bottom of the ravine off, so the way lies a little higher than its lowest line.
  const RV: [number, number, number][] = [[-30.6, 4.2, 3.2], [-34, 4.38, 2.25], [-47.5, 4.42, 2.15], [-51.5, 4.2, 2.35], [-55.3, 3.86, 3.0]], fl = (x: number) => { const i = Math.max(0, Math.min(RV.length - 2, RV.findIndex((q, n) => n && x >= q[0]) - 1)), a = RV[i], b = RV[i + 1], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  for (let i = 0; i + 1 < RV.length; i++) { const [x0, y0, w0] = RV[i], [x1, y1, w1] = RV[i + 1], e = 0.5, q = [[x0, y0, axis - w0 - e], [x1, y1, axis - w1 - e], [x1, y1, axis + w1 + e], [x0, y0, axis + w0 + e]]; D.quad(q[0], q[1], q[2], q[3], 0xc9b896, 0); const g = q.map((m) => p.world(m[0], m[1], m[2])); p.floors.quad(g[0], g[1], g[2], g[3], 0.5); }
  { // Limestone stacked on both sides, each course a little behind the one below, and planted ground behind the top one.
    const r = dice(71), back = 0.2, h = 0.32, top = (x: number, s: number) => Math.max(1, Math.min(7, Math.round((p.under(x, axis + s * (fl(x)[1] + 3.4)) + 0.2 - fl(x)[0]) / h)));
    for (const s of [1, -1]) {
      for (let j = 0; j < 7; j++) for (let x = -31 - (s > 0 ? 0.4 : 0); x > -55;) { const l = Math.min(0.9 + r() * 1.5, x + 55.8), m = x - l / 2, [y, half] = fl(m), z = axis + s * (half + j * back + r() * 0.2); if (j < top(m, s)) D.box(m, y + (j + 0.5) * h + (r() - 0.5) * 0.04 - (j ? 0 : 0.1), z + s * 0.45, l - 0.03, h - 0.02 + (j ? 0 : 0.2), 1.0, STONE[Math.floor(r() * 7)], M.ROCK, 'b'); x -= l; }
      for (let x = -31; x > -55; x -= 1.6) {
        const e = x - 1.6, up = (X: number) => fl(X)[0] + top((x + e) / 2, s) * h, q = (X: number, o: number, y?: number) => { const z = axis + s * (fl(X)[1] + o); return [X, y ?? p.under(X, z) + 0.05, z]; }, a = [q(x, 0.7, up(x) - 0.06), q(e, 0.7, up(e) - 0.06), q(e, 4.8), q(x, 4.8)]; if (s > 0) D.quad(a[3], a[2], a[1], a[0], 0x86a457, M.IVY); else D.quad(a[0], a[1], a[2], a[3], 0x86a457, M.IVY);
        const f = (o: number): [number, number][] => [[e, axis + s * (fl(e)[1] + o)], [x, axis + s * (fl(x)[1] + o)]], [b, c] = f(0.1), [d, g] = f(4.6); p.block(s > 0 ? [b, c, g, d] : [c, b, d, g], 3, Math.min(up(x), up(e)));
      }
    }
  }
  for (let i = 0; i < 9; i++) rock(p, -55.4 - (i % 2) * 0.35, 0.2 + i * 0.9, 0.55 + (i % 3) * 0.16, 0.6, 0.3 + (i % 4) * 0.07, i + 2, 0xcfc6b2);

  // ------------------------------------------------------------ the way in from Cannon Drive ----
  // A landing in front of the doors, then broken slabs of limestone between low walls down to the drive.
  { const y = 4.86; D.box(1.1, y - 0.6, (H0 + 1.4 + H1) / 2, 4.4, 1.2, H1 - H0 - 1.4, 0xd9d3c5, CUT, 'bk'); p.floor(-0.8, H0 + 1.4, 3.3, H1, y, 0xd9d3c5, CUT, 0.4); const c = [[3.3, y, H0 + 1.4], [8.4, p.under(8.4, 14.5) + 0.06, 13.6], [8.4, p.under(8.4, 19.4) + 0.06, 19.4], [3.3, y, H1]]; D.quad(c[3], c[2], c[1], c[0], 0xd3cdbf, CUT, true); const e = c.map((m) => p.world(m[0], m[1], m[2])); p.floors.quad(e[0], e[1], e[2], e[3], 0.4); }
  crazy(k, (a, b) => { const q = edge(a, 1 - 2 * b); return at(q[0], q[1]); }, 17, 5, 0xdfdacf, 13, (a) => (a < 0.22 ? 0.09 : 0.05)); p.frame();
  { const r = dice(19); for (const s of [1, -1]) for (let j = 0; j < 2; j++) for (let a = s > 0 ? -0.02 : 0.03; a < 0.66;) { const n = 0.03 + r() * 0.025, q = edge(Math.max(0.001, a), s * 1.04), e = edge(Math.max(0.002, a + n), s * 1.04), g = p.under((q[0] + e[0]) / 2, (q[1] + e[1]) / 2), l = Math.hypot(e[0] - q[0], e[1] - q[1]); p.frame((q[0] + e[0]) / 2, 0, (q[1] + e[1]) / 2, Math.atan2(-(e[0] - q[0]) / l, -(e[1] - q[1]) / l)); D.box(0, g + 0.1 + j * 0.24, 0, 0.5 - j * 0.06, 0.24, l + 0.02, STONE[Math.floor(r() * 6)], M.ROCK, j ? 'b' : 'b'); if (!j) p.bump(-0.25, 0.25, -l / 2, l / 2, g - 0.4, g + 0.46); p.frame(); a += n; } }
  // Three curved benches with pale slats.
  for (let i = 0; i < 3; i++) { const q = edge(0.34 + i * 0.075, -0.86), n = edge(0.4 + i * 0.075, -0.86), a = Math.atan2(-(n[0] - q[0]), -(n[1] - q[1])) + Math.PI; p.frame(q[0], p.under(q[0], q[1]) + 0.04, q[1], a); for (let j = 0; j < 5; j++) D.box(-0.18 + j * 0.105, 0.45, 0, 0.09, 0.035, 1.95, 0xd9b886, M.BOARDS); for (let j = 0; j < 5; j++) D.box(-0.27 - j * 0.03, 0.55 + j * 0.095, 0, 0.035, 0.085, 1.95, 0xd9b886, M.BOARDS); for (const s of [0.9, -0.9]) { D.beam([-0.22, 0, s], [-0.22, 0.46, s], 0.05, 0x26292b); D.beam([0.26, 0, s], [0.26, 0.46, s], 0.05, 0x26292b); D.beam([-0.24, 0.43, s], [-0.42, 1.0, s], 0.05, 0x26292b); } p.bump(-0.42, 0.3, -1, 1, 0, 0.5); p.frame(); }
  // A board with the history of the house in one breath.
  { const [x, z] = edge(0.5, 0.78); p.frame(x, p.under(x, z), z, -0.35); for (const s of [0.42, -0.42]) D.box(0, 0.5, s, 0.05, 1.1, 0.05, 0x3a4144); D.box(0, 1.12, 0, 0.06, 0.72, 1.15, 0x3f6b4f); p.frame(); const a = -0.35, c = Math.cos(a), t = Math.sin(a); p.board(1.05, 0.62, (q, W, H) => { box(q, 0, 0, W, H, '#f3eddd'); box(q, 0, 0, W, H * 0.27, '#3f6b4f'); write(q, 'CHICAGO ACADEMY OF SCIENCES', W / 2, H * 0.135, W * 0.92, H * 0.15, '#f3eddd', { font: SANS, weight: 700 }); ['Founded in 1857.', 'Burned down in 1871.', 'Here since 1999. So far, so good.'].forEach((s, i) => write(q, s, W / 2, H * (0.41 + i * 0.2), W * 0.9, H * 0.13, '#2c3a33', { font: SANS, weight: 600 })); }, x + c * 0.04, p.under(x, z) + 1.12, z - t * 0.04, { a, px: 260 }); p.post(x, z, 0.4, p.under(x, z), p.under(x, z) + 1.5); }
  // Three flags by the drive.
  for (let i = 0; i < 3; i++) {
    const [x, z] = [27 + i * 0.6, 13.6 - i * 2.6], g = p.under(x, z); D.cyl(x, z, g - 0.2, g + 9.2, 0.075, 0.04, 8, 0xd4d7d6, G); D.ball(x, g + 9.28, z, 0.1, 0.1, 0.1, 8, 0xd9b45a, G); p.post(x, z, 0.12, g, g + 9);
    p.board(2.1, 1.25, (c, W, H) => { if (i === 0) { for (let j = 0; j < 13; j++) box(c, 0, (H * j) / 13, W, H / 13 + 1, j % 2 ? '#f6f4ef' : '#b3263b'); box(c, 0, 0, W * 0.42, (H * 7) / 13, '#2b3a6b'); c.fillStyle = '#f6f4ef'; for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { c.beginPath(); c.arc(W * (0.05 + a * 0.065), H * (0.075 + b * 0.13), H * 0.022, 0, 7); c.fill(); } } else if (i === 1) { box(c, 0, 0, W, H, '#ffffff'); box(c, 0, H / 6, W, H / 6, '#8fcbe8'); box(c, 0, (H * 4) / 6, W, H / 6, '#8fcbe8'); for (let j = 0; j < 4; j++) star(c, W * (0.2 + j * 0.2), H / 2, H * 0.13); } else { box(c, 0, 0, W, H, '#e8862c'); c.fillStyle = '#fff6e2'; for (const m of [1, -1]) { c.beginPath(); c.ellipse(W / 2 + m * H * 0.17, H * 0.42, H * 0.18, H * 0.14, m * -0.5, 0, 7); c.ellipse(W / 2 + m * H * 0.12, H * 0.64, H * 0.12, H * 0.11, 0, 0, 7); c.fill(); } } }, x, g + 8.4, z + 1.12, { both: true, px: 80 });
  }

  // ------------------------------------------------------------ what grows by the walls ----
  const bush = (x: number, z: number, r: number, c: number) => { const g = p.under(x, z); D.ball(x, g + r * 0.6, z, r, r * 0.85, r, 7, c, M.IVY); };
  // Shrubs under the glass house, over the ledges and against the walls.
  for (const [x, z, s, c] of [[-40.6, -5, 0.9, 0], [-39.8, -8.2, 0.8, 1], [-42.4, -8.6, 0.7, 2], [-41, -2.4, 0.75, 3], [-36.6, -2.2, 0.8, 1], [-33.8, -2.4, 0.7, 0], [-34.6, 9.4, 0.7, 2], [-38.4, 9.8, 0.85, 0], [-41.8, 10.6, 0.7, 1], [-31.8, 9.8, 0.7, 3], [-36.2, -1.2, 0.7, 2], [-41, -1.6, 0.6, 1], [-49.6, -1.6, 0.7, 1], [-52.4, -2.6, 0.8, 0], [-51.6, 9.6, 0.7, 2], [-50, 11, 0.7, 1], [-20, 26.6, 0, 0], [-28, 36.4, 1.1, 0], [-31, 34.9, 1.3, 1], [-34.4, 33.2, 0.9, 0], [-23.4, 38.6, 0.8, 1], [-35.4, -20, 0.9, 0], [-34, -27, 0.8, 1], [-32.2, -36, 1, 0], [-30, -46, 0.9, 1]]) if (s) bush(x, z, s, [0x5f8545, 0x76994f, 0x6c8a3f, 0x8aa251][c]);
  for (const [x, z, s] of [[1.7, 21.4, 1.1], [3.2, 22.6, 1.3], [1.5, 24.4, 1.2], [5.4, 23.4, 1.0], [3.8, 25.6, 1.2], [1.6, 12.0, 0.55], [2.9, 11.9, 0.5]]) bush(x, z, s, s > 1.15 ? 0x5c7f43 : 0x6f9048);

  // ------------------------------------------------------------ the garden at the back ----
  // A walk along the band of windows, a bench, and an oval basin full of bronze water lilies and frogs.
  bed(k, [w(-19.2, -88.6), w(-23.4, -89.6), w(-28.6, -66.5), w(-24.6, -65.6)], 0xd2ccbe, CUT, 0.06); p.frame();
  { const [x, z] = [-26.4, -72.5]; p.frame(x, p.under(x, z) + 0.05, z, Math.PI - 0.23); for (let j = 0; j < 4; j++) D.box(-0.15 + j * 0.11, 0.44, 0, 0.09, 0.04, 1.8, 0xd9b886, M.BOARDS); for (const s of [0.8, -0.8]) D.box(0, 0.22, s, 0.36, 0.44, 0.06, 0x2d3032); p.bump(-0.25, 0.25, -0.95, 0.95, 0, 0.5); p.frame(); }
  const f = k.at(1180.5, -783.6, 0.37), Z = f.draw, on = warm(), N1 = 26, oval = (q: number, s: number): XZ[] => Array.from({ length: q }, (_, i): XZ => { const a = (i / q) * Math.PI * 2; return [Math.cos(a) * 2.05 * s, Math.sin(a) * 3.3 * s]; });
  { const a = oval(N1, 1), b = oval(N1, 0.88); for (let i = 0; i < N1; i++) { const j = (i + 1) % N1; Z.quad([a[j][0], -0.4, a[j][1]], [a[i][0], -0.4, a[i][1]], [a[i][0], 0.3, a[i][1]], [a[j][0], 0.3, a[j][1]], 0xece6da, CUT); Z.quad([b[i][0], 0, b[i][1]], [b[j][0], 0, b[j][1]], [b[j][0], 0.3, b[j][1]], [b[i][0], 0.3, b[i][1]], 0xddd6c8, CUT); Z.quad([a[i][0], 0.3, a[i][1]], [b[i][0], 0.3, b[i][1]], [b[j][0], 0.3, b[j][1]], [a[j][0], 0.3, a[j][1]], 0xf2eee4, CUT); } flat(Z, b, on ? 0.2 : 0.06, on ? 0x3f6f72 : 0x6d675b, on ? M.POOL : CUT); f.block(oval(16, 1), -0.4, 0.3); }
  { const q = dice(8), V = 0x4d8f80, K = 0x3c6f64; for (let i = 0; i < 13; i++) { const a = i * 2.4, m = 0.35 + (i % 4) * 0.24, x = Math.cos(a) * m * 1.3, z = Math.sin(a) * m * 2.2, h = 0.75 + q() * 0.95, X = x + (q() - 0.5) * 0.5, Y = z + (q() - 0.5) * 0.6; Z.tube([[x, 0.1, z], [x * 0.9 + 0.08, h * 0.5, z * 0.92], [X, h, Y]], [0.05, 0.04, 0.03], 5, K, G); if (i % 3) { Z.cyl(X, Y, h, h + 0.05, 0.12, 0.34, 8, V, G); Z.cyl(X, Y, h + 0.045, h + 0.07, 0.33, 0.33, 8, 0x5fa391, G); } else for (let e = 0; e < 6; e++) { const t = e * 1.047; Z.beam([X, h, Y], [X + Math.cos(t) * 0.24, h + 0.18, Y + Math.sin(t) * 0.24], 0.09, 0x5fa391, G); } }
    for (const [x, z, a] of [[1.35, 1.6, 0.5], [-1.5, 0.9, 2.6], [0.3, -2.62, -1.4]]) { const y = 0.3; Z.ball(x, y + 0.11, z, 0.17, 0.12, 0.13, 7, V, G); Z.ball(x + Math.cos(a) * 0.13, y + 0.2, z - Math.sin(a) * 0.13, 0.1, 0.08, 0.1, 6, 0x5fa391, G); } f.post(0, 0, 0.9, 0, 1.7); }
}

/** Broken slabs of pale stone, no two alike, over the ground. `at` turns shares of the length and the width into world points. */
function crazy(k: Kit, at: (a: number, b: number) => XZ, n: number, m: number, color: number, seed: number, lift: (a: number) => number) {
  const r = dice(seed), [ox, oz] = at(0.5, 0.5), q = k.at(ox, oz, 0, k.y), V = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => [Math.min(1, Math.max(0, (i + (i && i < n ? (r() - 0.5) * 0.62 : 0)) / n)), Math.min(1, Math.max(0, (j + (j && j < m ? (r() - 0.5) * 0.62 : 0)) / m))]));
  const v = (a: number, b: number, e: number) => { const [x, z] = at(a, b); return [x - ox, k.ground(x, z) - k.y + lift(a) + e, z - oz]; }, tint = (c: number, f: number) => ((Math.min(255, ((c >> 16) & 255) * f) & 255) << 16) | ((Math.min(255, ((c >> 8) & 255) * f) & 255) << 8) | (Math.min(255, (c & 255) * f) & 255);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const c = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]], mx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, my = (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4, g = c.map(([a, b]) => v(a, b, 0)), s = c.map(([a, b]) => v(a + (mx - a) * 0.045, b + (my - b) * 0.045, 0.022));
    const up = (s[1][0] - s[0][0]) * (s[2][2] - s[0][2]) - (s[2][0] - s[0][0]) * (s[1][2] - s[0][2]) < 0, put = (e: number[][], h: number) => (up ? q.draw.quad(e[0], e[1], e[2], e[3], h, CUT) : q.draw.quad(e[3], e[2], e[1], e[0], h, CUT)); put(g, tint(color, 0.72)); put(s, tint(color, 0.93 + r() * 0.12));
  }
}

/** High grass and yellow flowers on both sides of the way in, and the prairie south of the museum. */
export function prairie(k: Kit) {
  const p = frame(k), D = p.draw, w = (x: number, z: number): XZ => { const [X, , Z] = p.world(x, 0, z); return [X, Z]; };
  const clump = (x: number, z: number, h: number, c: number, flower = 0) => {
    const g = p.under(x, z) - 0.05, t0 = x * 7.3 + z * 3.1; // a tuft of thin blades that bend outwards, some with a flower on top
    for (let i = 0; i < 9; i++) { const a = t0 + i * 2.4, q = 0.08 + (i % 3) * 0.16, e = h * (1.08 - (i % 4) * 0.14), ca = Math.cos(a), sa = Math.sin(a), b = 0.026 + h * 0.012, X = x + ca * 0.09 * (i % 4), Y = z + sa * 0.09 * (i % 4), o = [X + ca * q * h * 1.3, g + e, Y + sa * q * h * 1.3]; D.quad([X + sa * b, g, Y - ca * b], [X - sa * b, g, Y + ca * b], [o[0] - sa * b * 0.3, o[1], o[2] + ca * b * 0.3], [o[0] + sa * b * 0.3, o[1], o[2] - ca * b * 0.3], c, M.IVY); if (flower && i % 3 === 0) D.box(o[0], o[1] + 0.02, o[2], 0.13, 0.06, 0.13, flower, M.IVY, 'b'); }
  };
  const r = dice(1234), GREEN = [0xb3c46c, 0xc3cd7c, 0xa2bb62, 0xd0ca84], BLOOM = [0xe6c02f, 0xefcf4a, 0xd9b12a];
  // The slopes on both sides of the way in: high grass, golden in places.
  for (let i = 0; i < 420; i++) { const a = r() * 0.72, s = r() < 0.55 ? 1 : -1, q = edge(Math.max(0.01, a), s * (1.2 + r() * (s > 0 ? 1.7 : 1.3))); if (q[0] < 1.2 || (q[0] < 4 && q[1] < 11.5 && q[1] > 8.3)) continue; clump(q[0], q[1], 0.6 + r() * 0.6, GREEN[Math.floor(r() * 4)], r() < 0.3 ? BLOOM[Math.floor(r() * 3)] : 0); }
  // The prairie south of the building, on both sides of the path of wood chips.
  { const PR: XZ[][] = [[[-46.8, 26.4], [-15.4, 42.2], [-17.6, 44.6], [-18.4, 50], [-18.8, 53.6], [-21, 57], [-24.8, 55], [-30.4, 49.6], [-34.6, 45], [-38, 42.8], [-53, 41.4], [-52.6, 32], [-50, 27.4]], [[-54, 45.6], [-38.8, 47], [-35.8, 49], [-31.6, 53.8], [-25.8, 59.2], [-23.4, 61], [-24, 65], [-28.8, 69], [-29.6, 74], [-44, 69], [-55, 57]]], W = k.g.world;
    const inside = (x: number, z: number) => PR.some((R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > z !== R[j][1] > z && x < ((R[j][0] - R[i][0]) * (z - R[i][1])) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; }), green = (x: number, z: number) => { const [X, Y] = w(x, z), c = W.classAt(X, Y); k.look(X, Y); return c === C.LAWN || c === C.GRASS || c === C.MEADOW || c === C.WOODS; };
    for (let x = -56; x < -12; x += 1.25) for (let z = 25; z < 75; z += 1.25) { const c = [[x, z + 1.25], [x + 1.25, z + 1.25], [x + 1.25, z], [x, z]].filter(([a, b]) => inside(a, b) && green(a, b)).map(([a, b]) => [a, p.under(a, b) + 0.05, b]); if (c.length > 2) D.quad(c[0], c[1], c[2], c[3] ?? c[2], 0xa3ae62, M.IVY); }
    for (let i = 0; i < 2600; i++) { const x = -56 + r() * 44, z = 25 + r() * 50; if (inside(x, z) && green(x, z)) clump(x, z, 0.5 + r() * 0.65, GREEN[Math.floor(r() * 4)], r() < 0.34 ? BLOOM[Math.floor(r() * 3)] : r() < 0.07 ? 0xb9a5cf : 0); } }
}
