import { M } from '../../../game/art';
import type { Shape } from '../../../world/build/shape';
import { warm, type Kit } from '../kit';
import { bridgeAt, dirAt, EAST, lowAt, midZ, NORTH, northZ, pathY, sideAt, SOUTH, southZ, SPLITS, WEST } from './line';
import { mural } from './murals';
import { COPE, EDGE, flatPlace, slope } from './strip';
import { lampAt } from './places';

/** The planting of the trail as the photographs show it: low flowers and grasses along the lanes, shrubs behind them, the tall ones
 *  at the railing. All of it is low-poly and follows the season; only the junipers stay green. */
const Q = Math.PI / 2, LEAF = [0x6a7f3b, 0x57702f, 0x7f8d45, 0x4f6a34, 0x8a9150, 0x73803a], REED = [0xa39c5c, 0x8f9853, 0xb3a266, 0x7f8f4a], STRAW = [0xb59a68, 0xa38a5c, 0xc2a877], BLADE = [0x7d9148, 0x6b843c, 0x8e9c50, 0x5f7a38], BLOOM = [0xc977a2, 0xe6b43a, 0x8878bd, 0xb5425a, 0xe9e4d3, 0xe08a3c];
export type Rnd = () => number;
export const dice = (seed: number): Rnd => { let r = (Math.abs(Math.round(seed)) * 7919 + 13) % 2147483647 || 7; return () => (r = (r * 16807) % 2147483647) / 2147483647; };

/** One faceted lump, uneven like the crowns of the trees: a point on top and two rings below it. */
export function lump(D: Shape, x: number, y: number, z: number, w: number, h: number, r: Rnd, c: number, code: number) {
  const n = 6, a0 = r() * 6.3, ring = (t: number, q: number, y1: number) => Array.from({ length: n }, (_, i) => { const a = a0 + ((i + t) / n) * 6.2832, e = q * w * (0.86 + r() * 0.3); return [x + Math.cos(a) * e, y + y1 * h * (0.93 + r() * 0.14), z + Math.sin(a) * e]; }), A = ring(0, 0.72, 0.8), B = ring(0.5, 1, 0.34), C = ring(0, 0.7, 0), T = [x + (r() - 0.5) * w * 0.4, y + h, z + (r() - 0.5) * w * 0.4];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; D.tri(A[j], A[i], T, c, code); D.tri(B[i], A[i], A[j], c, code); D.tri(B[j], B[i], A[j], c, code); D.tri(C[j], C[i], B[i], c, code); D.tri(C[j], B[i], B[j], c, code); }
}
/** A bush of one to three lumps, about `h` high. */
export function bush(D: Shape, x: number, y: number, z: number, h: number, r: Rnd, code: number = M.IVY, tint?: number) {
  const n = h > 1.1 ? 3 : h > 0.7 ? 2 : 1, a = r() * 6.3, c = tint ?? LEAF[Math.floor(r() * LEAF.length)];
  for (let i = 0; i < n; i++) { const b = a + (i / n) * 6.3, q = n > 1 ? h * (0.2 + r() * 0.12) : 0, s = h * (n > 2 ? 0.3 : 0.38) * (0.9 + r() * 0.3); lump(D, x + Math.cos(b) * q, y - 0.05, z + Math.sin(b) * q, s, h * (i ? 0.6 + r() * 0.3 : 1), r, c + (i % 2 ? 0 : 0x080a04), code); }
}
/** A strand of ivy that hangs down from a point on a wall: a dark band of shade and stems that sways and gets thinner, and over it pointed leaves, by turns to the left and to the right. `P` places it: sideways, down, and out from the wall. */
export function strand(D: Shape, P: (u: number, y: number, o: number) => number[], h: number, r: Rnd) {
  const n = Math.max(2, Math.round(h / 0.45)), U = [0], W = (y: number) => 0.13 * (1 - 0.8 * (y / h)), at = (y: number) => { const t = Math.min(n - 1e-6, (y / h) * n), i = Math.floor(t); return U[i] + (U[i + 1] - U[i]) * (t - i); };
  for (let i = 1; i <= n; i++) U.push(U[i - 1] + (r() - 0.5) * 0.16);
  for (let i = 0; i < n; i++) { const a = (h * i) / n, b = (h * (i + 1)) / n; D.quad(P(U[i] - W(a), -a, 0.015), P(U[i] + W(a), -a, 0.015), P(U[i + 1] + W(b), -b, 0.015), P(U[i + 1] - W(b), -b, 0.015), 0x3b4a26, M.IVY); }
  for (let y = 0, i = 0; y < h; y += 0.075 + r() * 0.04, i++) {
    const k = i % 2 ? 1 : -1, l = (0.17 + r() * 0.07) * (1 - (0.35 * y) / h), w = l * 0.36, a = k * (0.35 + r() * 0.6), c = Math.cos(a), s = Math.sin(a), u = at(y) + k * W(y) * 0.45, o = 0.03 + r() * 0.05, q = (d: number, e: number, out: number) => P(u + s * d + c * e, -y - c * d + s * e, out);
    D.quad(q(0, 0, 0.02), q(l * 0.38, w, o), q(l, 0, o * 0.7), q(l * 0.38, -w, o), [0x66753a, 0x55682f, 0x748443, 0x4f652f][Math.floor(r() * 4)], M.IVY);
  }
}
/** The same bush without its leaves: twigs that fan out from the ground. */
export function twigs(D: Shape, x: number, y: number, z: number, h: number, r: Rnd) {
  const n = 7 + Math.round(h * 5), a0 = r() * 6.3, c = [0x6d5140, 0x7c5f49, 0x5d4a3e][Math.floor(r() * 3)];
  for (let i = 0; i < n; i++) { const a = a0 + i * 2.4, l = h * (0.1 + ((i * 7) % 6) * 0.075), t = h * (0.7 + ((i * 5) % 4) * 0.1), s = Math.sin(a) * 0.016, q = Math.cos(a) * 0.016, m = [x + Math.cos(a) * l * 0.35, y + t * 0.5, z + Math.sin(a) * l * 0.35]; D.quad([x + s, y - 0.05, z - q], [x - s, y - 0.05, z + q], [m[0] - s, m[1], m[2] + q], [m[0] + s, m[1], m[2] - q], c, M.FABRIC, true); for (const e of [0, 0.9, -0.8]) { const b = a + e; D.tri([m[0] + s, m[1], m[2] - q], [m[0] - s, m[1], m[2] + q], [x + Math.cos(b) * l * (e ? 1.15 : 1), y + t * (e ? 0.86 : 1), z + Math.sin(b) * l * (e ? 1.15 : 1)], c, M.FABRIC); D.tri([x + Math.cos(b) * l * (e ? 1.15 : 1), y + t * (e ? 0.86 : 1), z + Math.sin(b) * l * (e ? 1.15 : 1)], [m[0] - s, m[1], m[2] + q], [m[0] + s, m[1], m[2] - q], c, M.FABRIC); } }
}
/** A clump of grass, blades leaning out from the middle. */
export function tuft(D: Shape, x: number, y: number, z: number, h: number, r: Rnd, c = REED[Math.floor(r() * REED.length)], n = 9) {
  const a0 = r() * 6.3; for (let i = 0; i < n; i++) { const a = a0 + i * 2.4, l = h * (0.12 + ((i * 7) % 5) * 0.09), t = h * (0.72 + ((i * 3) % 5) * 0.08), s = Math.sin(a) * 0.035, q = Math.cos(a) * 0.035; D.tri([x + s, y - 0.05, z - q], [x - s, y - 0.05, z + q], [x + Math.cos(a) * l, y + t, z + Math.sin(a) * l], c, M.FABRIC); D.tri([x + Math.cos(a) * l, y + t, z + Math.sin(a) * l], [x - s, y - 0.05, z + q], [x + s, y - 0.05, z - q], c, M.FABRIC); }
}
/** Flowers of one kind, a few heads on thin stems over leaves near the ground. */
export function flowers(D: Shape, x: number, y: number, z: number, h: number, r: Rnd, on: boolean) {
  if (!on) { twigs(D, x, y, z, h * 0.8, r); return; }
  const c = BLOOM[Math.floor(r() * BLOOM.length)], n = 5 + Math.floor(r() * 4); lump(D, x, y - 0.03, z, 0.32, 0.3, r, 0x5f7a38, M.IVY);
  for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = 0.1 + r() * 0.24, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, t = y + h * (0.65 + r() * 0.35), s = 0.04 + r() * 0.022; D.quad([u - 0.01, y, v], [u + 0.01, y, v], [u + 0.01, t, v], [u - 0.01, t, v], 0x5f7a38, 0, true); D.quad([u - s, t, v], [u, t + 0.02, v + s], [u + s, t, v], [u, t + 0.02, v - s], c, 0, true); const e = i % 2 ? s : 0, f = s - e; D.quad([u - e, t, v - f], [u, t - s * 0.8, v], [u + e, t, v + f], [u, t + s, v], c, 0, true); }
}

/** Lamps, all on one side of a stretch, so that they stand in a row like in the pictures. */
const SOUTHERN = (x: number) => !(x > -2684 && x < -2636) && !(x > -2482 && x < -2296) && !(x > -1730 && x < -1588);
/** Nothing is planted where people stand, sit or read: x from, x to, side. */
const BARE: [number, number, 1 | -1][] = [[-3028, -3010, -1], [-3029, -3009, 1], [-2844, -2826, 1], [-2839, -2828, -1], [-2731, -2700, 1], [-2724, -2703, -1], [-2360, -2347, -1], [-2352, -2349, 1], [-2251, -2236, -1], [-2244, -2239, 1], [-1821, -1803, -1], [-1814, -1810, 1]];

const WAYS: typeof BARE = [[-2723.6, -2718.4, -1], [-2711, -2706.4, -1], [-2708.4, -2703.4, 1], [-2360, -2351, -1], [-2242.5, -2235, -1]];

export const garden = (x0: number, x1: number) => (k: Kit) => {
  const p = flatPlace(k), D = p.draw, on = warm(), r = dice(x0), split = (x: number) => SPLITS.some((s) => x > s[1][0] - 1 && x < s[s.length - 2][0] + 1);
  // Without leaves a shrub is a bunch of twigs and the grasses are straw; only the junipers stay as they are.
  const shrub = (q: readonly number[], h: number, green = false) => { const [x, y, z] = q; if (green) bush(D, x, y, z, h, r, M.FOLIAGE, 0x3f5a38); else if (on) bush(D, x, y, z, h, r); else twigs(D, x, y, z, h, r); };
  const grass = (q: readonly number[], h: number, n?: number) => { const [x, y, z] = q; tuft(D, x, y, z, h, r, on ? undefined : STRAW[Math.floor(r() * 3)], n); };
  /** Is there soil at x, on this side of the path? */
  const soil = (side: 1 | -1, x: number) => { const { kind } = sideAt(side, x); return !(kind === 'deck' || kind === 'gate' || bridgeAt(x) || split(x) || BARE.some(([a, b, s]) => s === side && x > a && x < b)); };
  for (const side of [-1, 1] as const) for (let x = Math.max(WEST + 2, x0) + r(); x < Math.min(EAST - 1, x1); x += 0.7 + r() * 0.52) {
    if (!soil(side, x)) continue;
    const m = midZ(x), wide = Math.abs((side < 0 ? northZ(x) : southZ(x)) - m) - 0.62, room = wide - EDGE; if (room < 0.4) continue;
    const t = r(), o = EDGE + 0.3 + t * (room - 0.2), [u, w] = dirAt(x), X = x - w * side * o, Z = m + u * side * o, y = pathY(x) + 0.03 + 0.1 * t, L = [X - k.x, y - k.y, Z - k.z] as const, q = r();
    // Drifts: the same kind comes in groups of some metres.
    const drift = dice(Math.floor(x / 7) * 3 + (side > 0 ? 1 : 0) + (t < 0.45 ? 0 : 50))();
    // Low blades all along the lanes, so that the bed looks grown over.
    { const e = EDGE + 0.16 + r() * Math.min(1.1, room), a = x + (r() - 0.5) * 0.8, [u2, w2] = dirAt(a), m2 = midZ(a); if (soil(side, a - 0.2) && soil(side, a + 0.2)) tuft(D, a - w2 * side * e - k.x, pathY(a) + 0.03 - k.y, m2 + u2 * side * e - k.z, 0.24 + r() * 0.26, r, on ? BLADE[Math.floor(r() * 4)] : STRAW[Math.floor(r() * 3)], 5); }
    if (t < 0.45) { if (drift < 0.36) grass(L, 0.45 + q * 0.35); else if (drift < 0.8) flowers(D, ...L, 0.5 + q * 0.4, r, on); else shrub(L, 0.4 + q * 0.25); }
    else if (drift < 0.16) shrub(L, 0.7 + q * 0.5, true); else if (drift < 0.72) shrub(L, (0.65 + q * 0.6) * (t > 0.7 ? 1.25 : 0.85)); else grass(L, 0.9 + q * 0.5, 11);
  }
  // Shrubs on the open slopes, not where a path or stairs come up.
  for (const run of [...NORTH, ...SOUTH]) if (run.kind === 'open') for (let x = Math.max(x0, run.p[0][0] + 0.8); x < Math.min(x1, run.p[run.p.length - 1][0] - 0.8); x += 0.9 + r() * 0.8) {
    const e = slope(k, run, x), t = 0.12 + r() * 0.72; if (e.d < 2 || WAYS.some(([a, b, s]) => s === run.side && x > a && x < b)) continue;
    const q = e.top.map((v, i) => v + (e.foot[i] - v) * t - [k.x, k.y, k.z][i]), c = dice(Math.floor(x / 6) * 5 + run.side)(); if (c < 0.3) grass(q, 0.8 + r() * 0.5, 11); else shrub(q, 0.7 + r() * 0.8, c > 0.85);
  }
  for (let x = Math.ceil(x0 / 26) * 26; x < x1; x += 26) if (x > WEST + 4 && x < EAST - 6 && !bridgeAt(x) && !split(x)) { const s = SOUTHERN(x) ? 1 : -1; if (sideAt(s, x).kind !== 'gate') lampAt(k, x, s); }
};

/** What the walls show to the street: upright joints, ivy that has climbed over the cap, and paintings. */
export const walls = (x0: number, x1: number) => (k: Kit) => {
  const p = flatPlace(k), D = p.draw;
  for (const side of [-1, 1] as const) {
    const z = side < 0 ? northZ : southZ, turn = (x: number) => { const x2 = Math.min(EAST, x + 0.6), d = (z(x2) - z(x - 0.6)) / 1.2; return Math.atan2(-d, 1) + (side < 0 ? Q : -Q); };
    for (let x = Math.ceil(x0 / 8) * 8; x < x1; x += 8) {
      if (x < WEST + 1 || x > EAST - 1 || sideAt(side, x).kind !== 'wall' || sideAt(side, x - 0.7).kind !== 'wall' || sideAt(side, x + 0.7).kind !== 'wall') continue;
      const lo = (lowAt(side, x) || pathY(x) - 3) - 0.4, hi = pathY(x) - 0.3, a = turn(x), r = dice(x * 3 + side); if (hi - lo < 1.5) continue;
      p.frame(x - k.x, 0, z(x) - k.z, a);
      if (Math.round(x / 8) % 2 === 0) { D.box(0.05, (lo + hi) / 2 - k.y, 0, 0.1, hi - lo, 0.42, COPE, M.CONCRETE, 'k'); D.quad([0.03, lo - k.y, 0.75], [0.03, lo - k.y, 0.5], [0.03, hi - k.y, 0.42], [0.03, hi - k.y, 0.95], 0x8b8174, M.CONCRETE); }
      if (r() < 0.42) { // it has grown over the cap in one place, longest in the middle
        const n = 9 + Math.floor(r() * 5), wide = 0.17 * n, long = 0.9 + r() * 1.1;
        for (let j = 0; j < n; j++) { const v = (j + 0.5) / n - 0.5, u = v * 2 * wide * (0.8 + r() * 0.3); strand(D, (a, y, o) => [0.08 + o, hi + 0.66 - k.y + y, u + a], Math.max(0.3, long * (1 - 2.6 * v * v) * (0.55 + r() * 0.6)), r); }
      }
      p.frame();
    }
    // Paintings on the side of Bloomingdale Avenue, near the corners, each in a bay of its own between two of the upright joints that stand every 16 m. The six change their order, or every corner would show the same one.
    if (side < 0) for (let x = Math.ceil((x0 - 8) / 16) * 16 + 8, i = Math.floor(x / 16); x < x1; x += 16, i++) {
      if (x < -2180 || x > -1690 || [-6.9, 0, 6.9].some((d) => sideAt(-1, x + d).kind !== 'wall') || (x > -1876 && x < -1808)) continue;
      const near = Math.min(...[-2184, -2083, -1982, -1881, -1780, -1679].map((q) => Math.abs(q - x))); if (near > 36) continue;
      const lo = (lowAt(-1, x) || 5) + 0.45, h = Math.min(3, pathY(x) - 0.9 - lo), a = turn(x), m = ((i + 2 * Math.floor(i / 6)) % 6 + 6) % 6; p.board(12.8, h, mural(m), x + Math.cos(a) * 0.035 - k.x, lo + h / 2 - k.y, z(x) - Math.sin(a) * 0.035 - k.z, { a, px: 26, key: `wall${m}` });
    }
  }
};
