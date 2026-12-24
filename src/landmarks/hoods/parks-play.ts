import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { parkSign } from '../exteriors/northside';
import { group, type Kit, type Place } from '../exteriors/kit';
import { repave } from '../ground';

type XZ = [number, number];
const { cos, hypot, max, min, PI, sin, round } = Math;
const STEEL = 0x9aa2a4, IRON = 0x2c3134, WOOD = 0xa58359, SEAT = 0x24282b, ROPE = 0x2f5f9a;

/** The playgrounds of the park. What stands in them comes from the map (swings, slides, gates, fences) and from the lists of the Park District; the exact shape of the towers is ours. */

/** Low iron fence along world points, with openings of 2.4 m where the gates are. Solid. */
export function pickets(k: Kit, ring: XZ[], gates: XZ[], o: { h?: number; color?: number; wide?: number; closed?: boolean } = {}) {
  const h = o.h ?? 1.15, col = o.color ?? IRON, half = (o.wide ?? 2.4) / 2, p = k.at(ring[0][0], ring[0][1]), D = p.draw, n = o.closed === false ? ring.length - 1 : ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
    // Openings on this side, as distances along it.
    const cuts = gates.map((g) => ({ s: (g[0] - a[0]) * ux + (g[1] - a[1]) * uz, d: Math.abs(-(g[0] - a[0]) * uz + (g[1] - a[1]) * ux) })).filter((q) => q.d < 3 && q.s > -0.5 && q.s < l + 0.5).map((q) => max(half + 0.1, min(l - half - 0.1, q.s))).sort((x, y) => x - y); let s0 = 0;
    for (const c of [...cuts, null]) {
      const s1 = c === null ? l : c - half; if (s1 - s0 > 0.3) run(s0, s1); if (c !== null) s0 = c + half;
    }
    function run(s0: number, s1: number) {
      const m = max(1, round((s1 - s0) / 2.4)), at = (s: number) => { const x = a[0] + ux * s - p.x, z = a[1] + uz * s - p.z; return [x, p.under(x, z), z]; }, A = Math.atan2(-uz, ux);
      for (let j = 0; j < m; j++) { const q = at(s0 + ((s1 - s0) * j) / m), r = at(s0 + ((s1 - s0) * (j + 1)) / m); for (const v of j ? [r] : [q, r]) { D.at(p.x - k.x + v[0], p.y - k.y + v[1], p.z - k.z + v[2], A); D.box(0, h / 2, 0, 0.07, h + 0.12, 0.07, col); }
        D.at(p.x - k.x, p.y - k.y, p.z - k.z, 0); for (const e of [0.15, h - 0.08]) D.beam([q[0], q[1] + e, q[2]], [r[0], r[1] + e, r[2]], 0.04, col); const w = hypot(r[0] - q[0], r[2] - q[2]), c = round(w / 0.16); for (let i = 1; i < c; i++) { const t = i / c, x = q[0] + (r[0] - q[0]) * t, y = q[1] + (r[1] - q[1]) * t, z = q[2] + (r[2] - q[2]) * t; p.thin.quad([x - ux * 0.011, y + 0.15, z - uz * 0.011], [x + ux * 0.011, y + 0.15, z + uz * 0.011], [x + ux * 0.011, y + h - 0.02, z + uz * 0.011], [x - ux * 0.011, y + h - 0.02, z - uz * 0.011], col); }
        p.fence(q[0], q[2], r[0], r[2], min(q[1], r[1]) - 0.3, max(q[1], r[1]) + h); }
    }
  }
}

/** Swings: a beam on slanted legs along z, `n` seats, the first `cups` of them for small children. */
export function swings(p: Place, x: number, z: number, a: number, n: number, color: number, cups = 0) {
  const y = p.under(x, z), D = p.draw, H = 2.5, w = 1.5, bays = Math.ceil(n / 2), L = bays * 2 * w; p.frame(x, y, z, a);
  for (let i = 0; i <= bays; i++) { const u = -L / 2 + i * 2 * w; for (const s of [1, -1]) D.tube([[0, H, u], [s * 1.15, -0.05, u]], [0.055, 0.055], 8, color, M.GLOSS); for (const s of [1, -1]) p.bump(s * 1.05 - 0.12, s * 1.05 + 0.12, u - 0.1, u + 0.1, 0, 2); }
  D.tube([[0, H, -L / 2 - 0.1], [0, H, L / 2 + 0.1]], [0.06, 0.06], 8, color, M.GLOSS);
  for (let i = 0; i < n; i++) { const u = -L / 2 + w / 2 + i * w, t = ((i * 7) % 5 - 2) * 0.05, X = sin(t) * 2, Y = H - cos(t) * 2; for (const s of [1, -1]) D.beam([0, H, u + s * 0.24], [X, Y, u + s * 0.22], 0.018, STEEL); if (i < cups) { D.cyl(X, u, Y - 0.12, Y + 0.16, 0.13, 0.19, 9, [0xd8a51f, 0x2f6fb0][i % 2]); } else D.box(X, Y, u, 0.18, 0.03, 0.46, SEAT); }
  p.frame();
}
/** Straight slide from a deck at height h, down along +x. One can walk up and slide down. */
function slide(p: Place, x: number, z: number, a: number, h: number, color: number, wide = 0.5) {
  const y = p.under(x, z), l = h * 1.55, D = p.draw; p.frame(x, y, z, a); const P: [number, number][] = [[0, h], [0.35, h - 0.06], [l * 0.55, h * 0.42], [l * 0.88, 0.34], [l + 0.35, 0.28]], c = cos(a), s = sin(a), W = (u: number, v: number, e: number): [number, number, number] => p.world(x + u * c + e * s, y + v, z - u * s + e * c);
  for (let i = 0; i + 1 < P.length; i++) { const [u0, v0] = P[i], [u1, v1] = P[i + 1]; D.quad([u0, v0, wide / 2], [u1, v1, wide / 2], [u1, v1, -wide / 2], [u0, v0, -wide / 2], color, M.GLOSS, true); for (const e of [1, -1]) { D.quad([u0, v0 - 0.04, (e * wide) / 2], [u1, v1 - 0.04, (e * wide) / 2], [u1, v1 + 0.17, e * (wide / 2 + 0.04)], [u0, v0 + 0.17, e * (wide / 2 + 0.04)], color, M.GLOSS, true); D.beam([u0, v0 + 0.18, e * (wide / 2 + 0.05)], [u1, v1 + 0.18, e * (wide / 2 + 0.05)], 0.05, color); } p.floors.quad(W(u0, v0, wide / 2 + 0.1), W(u1, v1, wide / 2 + 0.1), W(u1, v1, -wide / 2 - 0.1), W(u0, v0, -wide / 2 - 0.1), 0.1); }
  D.beam([l * 0.85, 0, 0], [l * 0.85, 0.3, 0], 0.07, STEEL); p.frame();
}
/** Tube that winds down from a deck. */
function chute(p: Place, x: number, z: number, a: number, h: number, color: number) {
  const y = p.under(x, z), D = p.draw, pts: number[][] = []; p.frame(x, y, z, a); for (let i = 0; i <= 12; i++) { const t = i / 12, g = t * PI * 1.5; pts.push([0.35 + sin(g) * 1.0 * min(1, t * 4), h + 0.4 - (h - 0.05) * t, 1.0 - cos(g) * 1.0]); } pts.push([pts[12][0] - 0.1, 0.42, pts[12][2] - 0.6]); D.tube(pts, pts.map(() => 0.38), 11, color, M.GLOSS, false); D.beam([0.35, 0, 1], [0.35, h * 0.7, 1], 0.08, STEEL); p.frame(); const q = p.under(x, z); { const c = cos(a), s = sin(a), bx = x + 0.4 * c + 1.0 * s, bz = z - 0.4 * s + 1.0 * c; p.block([[bx - 1.1, bz - 1.1], [bx + 1.1, bz - 1.1], [bx + 1.1, bz + 1.1], [bx - 1.1, bz + 1.1]], q, q + h * 0.75); }
}
/** Deck on four posts with rails, open on the sides named (n is -z, e is +x), and perhaps a roof. */
function deck(p: Place, x: number, z: number, h: number, s: number, o: { post: number; roof?: number; open?: string; panel?: number; peak?: number }) {
  const y = p.under(x, z), D = p.draw, r = s / 2, top = o.roof === undefined ? h + 1.0 : h + 2.3; for (const u of [1, -1]) for (const v of [1, -1]) p.column(x + u * r, z + v * r, y - 0.2, y + top, 0.065, o.post, M.GLOSS, 8);
  p.floor(x - r, z - r, x + r, z + r, y + h, 0x5b6468, M.MESH, 0.1);
  const side = (e: string, ax: number, az: number, bx: number, bz: number) => { if ((o.open ?? '').includes(e)) return; D.beam([ax, y + h + 0.92, az], [bx, y + h + 0.92, bz], 0.05, o.post); if (o.panel !== undefined) { const mx = (ax + bx) / 2, mz = (az + bz) / 2; D.box(mx, y + h + 0.45, mz, max(0.05, Math.abs(bx - ax) - 0.1), 0.72, max(0.05, Math.abs(bz - az) - 0.1), o.panel); } else for (let i = 1; i < 8; i++) D.beam([ax + ((bx - ax) * i) / 8, y + h + 0.05, az + ((bz - az) * i) / 8], [ax + ((bx - ax) * i) / 8, y + h + 0.9, az + ((bz - az) * i) / 8], 0.025, o.post); p.fence(ax, az, bx, bz, y + h, y + h + 0.95); };
  side('n', x - r, z - r, x + r, z - r); side('s', x - r, z + r, x + r, z + r); side('w', x - r, z - r, x - r, z + r); side('e', x + r, z - r, x + r, z + r);
  if (o.roof !== undefined) { const e = r + 0.22, t = y + top, q = t + (o.peak ?? 0.9); for (const [u, v, U, V] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) D.quad([x + u * e, t, z + v * e], [x + U * e, t, z + V * e], [x, q, z], [x, q, z], o.roof, 0, true); }
}
/** Steps of planks from the ground to a deck edge. `(x, z)` is the edge, they come from along the turn `a`. */
function steps(p: Place, x: number, z: number, a: number, h: number, color: number) { const l = h * 1.25 + 0.3, bx = x + cos(a) * l, bz = z - sin(a) * l, y0 = p.under(bx, bz), y1 = p.under(x, z) + h; p.stairs(bx, y0, bz, x, y1, z, 0.95, 0x6f777a, M.GLOSS); for (const s of [1, -1]) { const ox = sin(a) * 0.5 * s, oz = cos(a) * 0.5 * s; p.draw.beam([bx + ox, y0 + 0.8, bz + oz], [x + ox, y1 + 0.85, z + oz], 0.05, color); p.draw.beam([bx + ox, y0, bz + oz], [bx + ox, y0 + 0.8, bz + oz], 0.05, color); } }
/** Pyramid of ropes around a mast. */
export function web(p: Place, x: number, z: number, r: number, h: number, mast: number, rope = ROPE) {
  const y = p.under(x, z), D = p.draw; D.cyl(x, z, y - 0.1, y + h + 0.15, 0.09, 0.07, 9, mast, M.GLOSS); D.ball(x, y + h + 0.2, z, 0.14, 0.14, 0.14, 8, mast, M.GLOSS); p.post(x, z, 0.12, y, y + h); const at = (i: number, t: number): number[] => { const a = (i / 6) * PI * 2; return [x + cos(a) * r * (1 - t), y + 0.3 + (h - 0.3) * t, z + sin(a) * r * (1 - t)]; };
  for (let i = 0; i < 6; i++) { const f = at(i, 0); D.beam([f[0], y - 0.05, f[2]], f, 0.09, STEEL); D.beam(f, [x, y + h, z], 0.035, rope); D.beam(at(i, 0), [x, y + 0.5, z], 0.026, rope); for (const t of [0, 0.18, 0.36, 0.54, 0.72, 0.88]) { D.beam(at(i, t), at(i + 1, t), 0.03, rope); if (t < 0.8) { const a = at(i, t), b = at(i + 1, t), mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a2 = at(i, t + 0.18), b2 = at(i + 1, t + 0.18), m2 = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2, (a2[2] + b2[2]) / 2]; D.beam(mm, m2, 0.024, rope); } } }
  const g: XZ[] = Array.from({ length: 6 }, (_, i) => [x + cos((i / 6) * PI * 2) * r * 0.5, z + sin((i / 6) * PI * 2) * r * 0.5]); p.block(g, y, y + h * 0.5);
}
/** Animal on a coil spring. */
export function spring(p: Place, x: number, z: number, a: number, color: number) { const y = p.under(x, z), D = p.draw; p.frame(x, y, z, a); for (let i = 0; i < 4; i++) D.cyl(0, 0, 0.05 + i * 0.09, 0.1 + i * 0.09, 0.13, 0.13, 9, IRON); D.box(0, 0.56, 0, 0.75, 0.28, 0.14, color, M.GLOSS); D.box(0.36, 0.78, 0, 0.26, 0.34, 0.13, color, M.GLOSS); D.box(-0.05, 0.73, 0, 0.32, 0.05, 0.28, SEAT); D.beam([0.24, 0.86, -0.22], [0.24, 0.86, 0.22], 0.04, IRON); p.bump(-0.35, 0.45, -0.15, 0.15, 0, 0.8); p.frame(); }
/** Round table that turns, with bars to hold on to. */
function spinner(p: Place, x: number, z: number, color: number) { const y = p.under(x, z), D = p.draw; D.cyl(x, z, y + 0.02, y + 0.16, 1.15, 1.15, 22, 0x6c7577, M.CHECKER); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2, q = (r: number, h: number) => [x + cos(a) * r, y + h, z + sin(a) * r]; D.beam(q(1.05, 0.15), q(1.05, 0.8), 0.045, color, M.GLOSS); D.beam(q(1.05, 0.8), q(0.1, 0.8), 0.045, color, M.GLOSS); } p.post(x, z, 0.9, y, y + 0.8); }
/** Row of bars to swing along, from (ax, az) to (bx, bz). */
export function monkey(p: Place, ax: number, az: number, bx: number, bz: number, color: number) { const D = p.draw, y = p.under(ax, az), l = hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, H = 2.15; for (const s of [0.45, -0.45]) { for (const t of [0, 1]) p.column(ax + ux * l * t - uz * s, az + uz * l * t + ux * s, y - 0.1, y + H, 0.045, color, M.GLOSS, 7); D.beam([ax - uz * s, y + H, az + ux * s], [bx - uz * s, y + H, bz + ux * s], 0.06, color, M.GLOSS); } const n = round(l / 0.34); for (let i = 1; i < n; i++) { const t = (i / n) * l; D.beam([ax + ux * t - uz * 0.45, y + H, az + uz * t + ux * 0.45], [ax + ux * t + uz * 0.45, y + H, az + uz * t - ux * 0.45], 0.035, STEEL); } }
/** Sandbox with a rim of timber to sit on. */
function sandbox(p: Place, x: number, z: number, w: number, d: number) { const y = p.under(x, z); p.draw.box(x, y + 0.08, z, w, 0.12, d, 0xe6d3a3, M.CONCRETE); for (const s of [1, -1]) { p.box(x, y + 0.14, z + (s * d) / 2, w + 0.3, 0.34, 0.28, WOOD, M.BOARDS); p.box(x + (s * w) / 2, y + 0.14, z, 0.28, 0.34, d, WOOD, M.BOARDS); } }

/** Big combination: three decks with a bridge between them, steps, slides, a net to climb. Its long side runs along x. */
function castle(k: Kit, x: number, z: number, a: number, c: { post: number; roofs: [number, number]; slide: number; tube: number; panel?: number }) {
  const p = k.at(x, z, a), D = p.draw, A = 1.5, B = 2.0; deck(p, -4, 0, B, 1.8, { post: c.post, roof: c.roofs[0], open: 'esn', panel: c.panel }); deck(p, 0.4, 0, A, 1.8, { post: c.post, open: 'wen', panel: c.panel }); deck(p, 3.6, 0, A, 1.8, { post: c.post, roof: c.roofs[1], open: 'wse', panel: c.panel, peak: 1.2 });
  // A bridge of planks that sags, and a gangway.
  const y0 = p.under(-4, 0) + B, y1 = p.under(0.4, 0) + A, n = 9; let was: number[] | null = null; for (let i = 0; i <= n; i++) { const t = i / n, u = -3.1 + 2.6 * t, v = y0 + (y1 - y0) * t - 0.16 * 4 * t * (1 - t); if (i < n) { const tm = (i + 0.5) / n, w = y0 + (y1 - y0) * tm - 0.16 * 4 * tm * (1 - tm); D.box(-3.1 + 2.6 * tm, w - 0.03, 0, 0.24, 0.05, 0.9, WOOD, M.BOARDS); } if (was) { for (const s of [0.5, -0.5]) { D.beam([was[0], was[1] + 0.85, s], [u, v + 0.85, s], 0.035, c.post); D.beam([u, v, s], [u, v + 0.85, s], 0.02, STEEL); } p.floors.quad(p.world(was[0], was[1], 0.45), p.world(u, v, 0.45), p.world(u, v, -0.45), p.world(was[0], was[1], -0.45), 0.1); } was = [u, v]; } for (const s of [0.5, -0.5]) p.fence(-3.1, s, -0.5, s, y1 - 0.3, y0 + 0.9);
  p.floor(1.3, -0.5, 2.7, 0.5, p.under(2, 0) + A, 0x5b6468, M.MESH, 0.1); for (const s of [0.52, -0.52]) p.rail(1.3, p.under(2, 0) + A, s, 2.7, p.under(2, 0) + A, s, 0.92, c.post);
  steps(p, 0.4, -0.9, PI / 2, A, c.post); steps(p, 3.6, 0.9, -PI / 2, A, c.post); slide(p, 4.5, 0, 0, A, c.slide); slide(p, -4.0, 0.9, -PI / 2, B, c.slide); chute(p, -4, -0.9, PI / 2, B, c.tube);
  // Net on the open side of the middle.
  const y = p.under(0.4, 1.6), q = (u: number, t: number) => [0.4 + (u - 0.5) * 1.7, y + 0.1 + (A - 0.1) * t, 2.1 - 1.2 * t]; for (let i = 0; i <= 5; i++) { D.beam(q(i / 5, 0), q(i / 5, 1), 0.03, ROPE); D.beam(q(0, i / 5), q(1, i / 5), 0.03, ROPE); }
}
/** Small one for children under five. */
function little(k: Kit, x: number, z: number, a: number, c: { post: number; roof: number; slide: number }) { const p = k.at(x, z, a); deck(p, 0, 0, 0.9, 1.5, { post: c.post, roof: c.roof, open: 'ew', panel: c.slide, peak: 0.7 }); steps(p, -0.75, 0, PI, 0.9, c.post); slide(p, 0.75, 0, 0, 0.9, c.slide, 0.55); }

const bench = (k: Kit, x: number, z: number, a: number) => { const p = k.at(x, z, a), D = p.draw; for (const s of [0.75, -0.75]) { D.box(0, 0.22, s, 0.44, 0.44, 0.07, IRON); D.beam([-0.2, 0.4, s], [-0.3, 0.92, s], 0.06, IRON); } for (const u of [-0.14, 0, 0.14]) D.box(u, 0.45, 0, 0.12, 0.05, 1.8, WOOD, M.BOARDS); for (const v of [0.62, 0.8]) D.box(-0.25 - (v - 0.62) * 0.2, v, 0, 0.05, 0.13, 1.8, WOOD, M.BOARDS); p.bump(-0.3, 0.24, -0.9, 0.9, 0, 0.5); p.frame(0, 0, 0); p.seat(1.8, 0.47); };

const FENCE: Record<string, { ring: XZ[]; gates: XZ[] }> = {
  mages: { ring: [[514, -3778], [516, -3779], [559, -3688], [554, -3678], [492, -3661], [486, -3666], [484, -3673], [491, -3706.7], [505.5, -3745.6]], gates: [[530, -3672], [495, -3662]] },
  roscoe: { ring: [[918, -2564], [911, -2572], [900, -2562], [906, -2554], [905, -2549], [914.6, -2548.4], [926, -2545], [930, -2546], [928, -2551]], gates: [[909, -2548.6]] },
  telscer: { ring: [[1064.2, -2001.8], [1106.2, -2022], [1052.5, -2074.3], [1038.5, -2066.1]], gates: [[1067, -2003], [1042, -2068], [1050, -2036]] },
  sunshine: { ring: [[1024, -1232], [1048, -1192], [1026, -1170], [1021, -1172], [1008, -1196], [1004, -1199], [997, -1218]], gates: [[1013, -1187], [1035, -1213]] },
  cummings: { ring: [[1138.4, -122.8], [1138.9, -84.1], [1151.5, -65.1], [1183.3, -65.9], [1180.2, -133.1], [1144, -132.4]], gates: [[1170, -65.6], [1142, -129], [1145, -74.5], [1164, -133], [1181.6, -100], [1138.6, -98]] },
};
const RED = 0xc23b2e, BLUE = 0x2f6fb0, GREEN = 0x3e8a57, YELLOW = 0xe0ab2b, TEAL = 0x2c8c8c, TAN = 0xc9a874;

export function playgrounds(g: Game) {
  const add = (id: string, x: number, z: number, f: (k: Kit) => void) => { const F = FENCE[id]; if (F) g.world.clearing(F.ring, { trees: false, cars: false, plants: true }); group(g, `play${id}`, x, z, 200, (k) => { if (F) pickets(k, F.ring, F.gates, { h: 1.1 }); f(k); }); };
  for (const id of ['mages', 'sunshine', 'cummings']) repave(g, FENCE[id].ring, { [C.PLAYGROUND]: C.DIRT }, true); // wood chips
  add('mages', 520, -3700, (k) => {
    castle(k, 521, -3708, 1.15, { post: GREEN, roofs: [RED, YELLOW], slide: YELLOW, tube: RED }); little(k, 497, -3698, 0.2, { post: GREEN, roof: BLUE, slide: YELLOW }); const p = k.at(525, -3690, 0.3); swings(p, 0, 0, 0, 6, GREEN); const q = k.at(494, -3682, 0.3); swings(q, 0, 0, 0, 4, GREEN, 4); web(k.at(533, -3714), 0, 0, 2.6, 3.8, RED); const s = k.at(503, -3692); spring(s, 0, 0, 0.6, YELLOW); spring(s, 2.2, 1.5, 2.2, BLUE); spinner(k.at(541, -3693), 0, 0, YELLOW); monkey(k.at(513, -3728, 1.1), -2, 0, 2.4, 0, BLUE);
    for (const [x, z, a] of [[533, -3676.5, 1.3], [513, -3671, 1.3], [544, -3703, 2.7]] as const) bench(k, x, z, a); parkSign(k.at(536, -3668, -1.8), 'MORRIE MAGES', 'PLAYGROUND · LINCOLN PARK');
  });
  add('roscoe', 915, -2557, (k) => { little(k, 912, -2559, 0.75, { post: BLUE, roof: RED, slide: YELLOW }); swings(k.at(921.5, -2553.5, 0.3), 0, 0, 0, 2, BLUE, 1); const s = k.at(908, -2564.5); spring(s, 0, 0, 0.4, GREEN); spring(s, 2.0, 1.6, 1.8, RED); bench(k, 915, -2550.5, -1.3); });
  add('telscer', 1069, -2036, (k) => { castle(k, 1070, -2037, -0.75, { post: BLUE, roofs: [YELLOW, GREEN], slide: RED, tube: YELLOW }); swings(k.at(1059, -2052, 0.9), 0, 0, 0, 4, RED); swings(k.at(1084, -2021, 0.45), 0, 0, 0, 4, RED, 2); web(k.at(1055, -2063), 0, 0, 2.3, 3.4, YELLOW); little(k, 1069, -2016, 0.3, { post: BLUE, roof: GREEN, slide: RED }); sandbox(k.at(1093, -2023, 0.5), 0, 0, 4, 3); const s = k.at(1078, -2011.5); spring(s, 0, 0, 0.6, GREEN); spring(s, 2.6, 0.4, 2.6, YELLOW); for (const [x, z, a] of [[1059.5, -2016, 0.2], [1076, -2046, 2.3]] as const) bench(k, x, z, a); parkSign(k.at(1061, -1998.5, -1.1), 'ARTHUR TELCSER', 'PLAYGROUND · LINCOLN PARK'); });
  add('diversey', 1319, -1563, (k) => { little(k, 1321, -1557, 1.2, { post: GREEN, roof: RED, slide: YELLOW }); const s = k.at(1314, -1574); spring(s, 0, 0, 0.7, BLUE); spring(s, 1.8, -3.4, 1.2, RED); spinner(k.at(1318.5, -1579), 0, 0, GREEN); });
  add('sunshine', 1023, -1201, (k) => {
    // Along the hill in the middle: timber and sandstone colours.
    castle(k, 1034, -1199, 0.95, { post: TAN, roofs: [GREEN, GREEN], slide: STEEL, tube: GREEN }); little(k, 1021, -1181, 0.9, { post: TAN, roof: GREEN, slide: YELLOW }); swings(k.at(1029, -1210, 2.55), 0, 0, 0, 4, TAN); swings(k.at(1006, -1206, 0.35), 0, 0, 0, 4, TAN, 4); const s = k.at(1016, -1216); spring(s, 0, 0, 0.6, YELLOW); spring(s, 2, 1, 2.4, GREEN); sandbox(k.at(1019, -1203.5, 0.4), 0, 0, 3, 2.4); parkSign(k.at(1005, -1187, -2.8), 'SUNSHINE', 'PLAYGROUND · LINCOLN PARK');
  });
  add('cummings', 1161, -100, (k) => {
    // Timber and ropes since 2017; playhouses where the map has them.
    castle(k, 1167, -92, 1.57, { post: WOOD, roofs: [TEAL, TEAL], slide: STEEL, tube: TEAL }); swings(k.at(1161, -77, 1.45), 0, 0, 0, 6, WOOD); swings(k.at(1170, -126, 1.6), 0, 0, 0, 4, WOOD, 4); little(k, 1161, -105, 0, { post: WOOD, roof: TEAL, slide: YELLOW }); little(k, 1149, -121, 0.4, { post: WOOD, roof: GREEN, slide: TEAL }); web(k.at(1174, -114.5), 0, 0, 2.8, 4.2, WOOD); monkey(k.at(1146, -103, 1.5), -2.2, 0, 2.2, 0, WOOD); for (const [x, z, a] of [[1180, -88, PI], [1141, -108, 0], [1153, -68.5, -1.5]] as const) bench(k, x, z, a); parkSign(k.at(1135.5, -76, PI), 'CUMMINGS', 'PLAYGROUND · LINCOLN PARK');
  });
  // Bars and benches to train on beside the trail.
  for (const [i, x, z, a] of [[0, 1138.8, -2009, 0.83], [1, 1122.6, -1830, 1.6], [2, 1152.8, -1557, 1.83]] as const) group(g, `gym${i}`, x, z, 140, (k) => {
    const p = k.at(x, z, a), D = p.draw, c = 0x4d6b57; for (const [u, h] of [[-5, 2.3], [-3.4, 2.0], [-1.8, 1.6]]) for (const s of [0.8, -0.8]) { p.column(u, s, p.under(u, s) - 0.1, p.under(u, s) + h, 0.05, c, M.GLOSS, 7); D.beam([u, p.under(u, 0) + h - 0.06, -0.8], [u, p.under(u, 0) + h - 0.06, 0.8], 0.04, STEEL, M.GLOSS); }
    for (const s of [0.3, -0.3]) { D.beam([0.4, p.under(0.4, s) + 1.2, s], [2.8, p.under(0.4, s) + 1.2, s], 0.05, STEEL, M.GLOSS); for (const u of [0.5, 2.7]) p.column(u, s, p.under(u, s) - 0.1, p.under(u, s) + 1.2, 0.045, c, M.GLOSS, 7); } const y = p.under(4.6, 0); D.quad([3.8, y + 0.35, 0.35], [5.4, y + 0.75, 0.35], [5.4, y + 0.75, -0.35], [3.8, y + 0.35, -0.35], WOOD, M.BOARDS, true); for (const [u, h] of [[3.95, 0.36], [5.25, 0.7]]) D.beam([u, y, 0], [u, y + h, 0], 0.09, c); p.block([[3.8, -0.36], [5.4, -0.36], [5.4, 0.36], [3.8, 0.36]], y, y + 0.55);
  });
}
