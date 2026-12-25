import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { along, berth, dice, pick, span, stone } from './banks';
import { paving, strut, weeds } from './crossings';
import { box, clear, group, write, type Draw, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

/** What the steel works east of the Cortland bridge left behind, and the industry that still runs beside it. The mill closed in 2014 and was
 *  cleared; ground was broken for housing in 2026. Until that comes: slabs, weeds, rails in the street, a long blue fence. Tracks, fences,
 *  the silo and its belts lie where the map has them. */
const G = M.STEEL, CUT = M.CONCRETE, Q = Math.PI / 2;

// ------------------------------------------------------------- ground ----
/** Smooth noise between 0 and 1. */
const hash = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export function noise(x: number, z: number) { const i = Math.floor(x), j = Math.floor(z), f = x - i, e = z - j, u = f * f * (3 - 2 * f), v = e * e * (3 - 2 * e); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; }
const inside = (L: number[], x: number, z: number) => { let c = false; for (let i = 0, j = L.length - 2; i < L.length; j = i, i += 2) if (L[i + 1] > z !== L[j + 1] > z && x < ((L[j] - L[i]) * (z - L[i + 1])) / (L[j + 1] - L[i + 1]) + L[i]) c = !c; return c; };
type Lay = (a: number[], b: number[], c: number[], d: number[], kind: number) => void;
/** The ground of a lot, looked at once every STEP metres: its height, and 1 where another ground may lie, with a step of room to the outline, the water and the streets. */
const STEP = 5;
interface Field { x: number; z: number; w: number; h: number; y: Float32Array; free: Uint8Array }
function field(k: Kit, L: number[], [x0, z0, x1, z1]: number[]): Field {
  const w = Math.ceil((x1 - x0) / STEP) + 1, h = Math.ceil((z1 - z0) / STEP) + 1, y = new Float32Array(w * h), on = new Uint8Array(w * h), free = new Uint8Array(w * h), W = k.g.world;
  for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o++) { const x = x0 + i * STEP, z = z0 + j * STEP, s = W.surface(x, z); k.look(x, z); y[o] = s.y; on[o] = s.water || s.cls === C.STREET || !inside(L, x, z) ? 0 : 1; }
  // Where the clip ends the lot goes on in the next group, so an outer row asks the outline itself.
  const at = (i: number, j: number) => (i >= 0 && j >= 0 && i < w && j < h ? on[j * w + i] : +inside(L, x0 + i * STEP, z0 + j * STEP));
  for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o++) free[o] = on[o] & at(i - 1, j) & at(i + 1, j) & at(i, j - 1) & at(i, j + 1);
  return { x: x0, z: z0, w, h, y, free };
}
/** Patches of another ground where V > 0, with smooth outlines, `up` metres above the soil. */
function patch(F: Field, lay: Lay, V: Float32Array, kind: number, up: number, less = 0) {
  const { w, h, y } = F, ring = [0, w, w + 1, 1], dx = [0, 0, STEP, STEP], dz = [0, STEP, STEP, 0];
  for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) {
    const o = j * w + i; if (V[o] <= less && V[o + 1] <= less && V[o + w] <= less && V[o + w + 1] <= less) continue; const x = F.x + i * STEP, z = F.z + j * STEP, P: number[][] = [];
    for (let n = 0; n < 4; n++) { const m = (n + 1) % 4, a = o + ring[n], b = o + ring[m], u = V[a] - less, v = V[b] - less; if (u > 0) P.push([x + dx[n], y[a] + up, z + dz[n]]); if (u > 0 !== v > 0) { const t = u / (u - v); P.push([x + dx[n] + (dx[m] - dx[n]) * t, y[a] + (y[b] - y[a]) * t + up, z + dz[n] + (dz[m] - dz[n]) * t]); } }
    for (let n = 1; n + 1 < P.length; n += 2) lay(P[0], P[n], P[n + 1], P[Math.min(n + 2, P.length - 1)], kind);
  }
}
/** Where the meadow is, above 0, of a lot: `m` is how much of it. */
const grass = (seed: number, m: number) => (x: number, z: number) => noise(x / 27 + seed, z / 27) * 0.7 + noise(x / 8, z / 8 + seed) * 0.3 - (1 - m);
/** The ground that one group lays, all of it in one mesh. `site` closes it when everything stands. */
const laid = new WeakMap<Kit, ReturnType<typeof paving>>();
const pavement = (k: Kit) => { let P = laid.get(k); if (!P) laid.set(k, (P = paving(k))); return P; };
const site = (f: (k: Kit) => void) => (k: Kit) => { f(k); laid.get(k)?.done(); };
/** Land where something stood: gravel, slabs of old floors, meadow taking over. `L` is its outline. */
function waste(k: Kit, L: number[], seed: number, o: { slabs?: number[][]; clip?: number[]; meadow?: number } = {}) {
  const X = L.filter((_, i) => !(i % 2)), Z = L.filter((_, i) => i % 2), cl = o.clip ?? [-1e9, -1e9, 1e9, 1e9], B = [Math.max(cl[0], Math.min(...X)), Math.max(cl[1], Math.min(...Z)), Math.min(cl[2], Math.max(...X)), Math.min(cl[3], Math.max(...Z))], P = pavement(k), p = k.at(k.x, k.z, 0, 0), D = p.draw, rnd = dice(seed), W = k.g.world, y = (x: number, z: number) => W.surface(x, z).y, m = o.meadow ?? 0.5;
  const l = (q: number[]) => [q[0] - k.x, q[1], q[2] - k.z], tuft: Lay = (a, b, c, d, kind) => D.quad(l(a), l(b), l(c), l(d), kind, M.ROCK); // dry grass, greener in the middle; the classes of the ground only know lawns
  const F = field(k, L, B), stones = (x: number, z: number) => noise(x / 34 - seed, z / 34 + 7) * 0.75 + noise(x / 9 + 3, z / 9) * 0.25 - 0.6;
  const over = (f: (x: number, z: number) => number) => F.free.reduce((V, on, o) => { V[o] = on ? f(F.x + (o % F.w) * STEP, F.z + Math.floor(o / F.w) * STEP) : -0.5; return V; }, new Float32Array(F.free.length)), V = over(grass(seed, m));
  patch(F, P.quad, over(stones), C.TRAIL, 0.035); patch(F, tuft, V, 0x938c5e, 0.06); patch(F, tuft, V, 0x747b4b, 0.085, 0.16);
  // Floors of the halls: level concrete, broken at the edges, bolts of the columns still in it.
  for (const [cx, cz, l, w, a] of o.slabs ?? []) {
    const c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number): XZ => [cx + c * u + s * v, cz - s * u + c * v], n = Math.round(l / 6), r = Math.round(w / 6);
    for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { if (rnd() < 0.1) continue; const u = -l / 2 + (l * i) / n, v = -w / 2 + (w * j) / r, e = l / n - 0.05 - (rnd() < 0.2 ? 1.2 : 0), d = w / r - 0.05 - (rnd() < 0.2 ? 1.4 : 0), at = (a: number, b: number) => { const [x, z] = q(a, b); return [x, y(x, z) + 0.1, z]; }; P.quad(at(u, v), at(u, v + d), at(u + e, v + d), at(u + e, v), C.PAVED); for (const [f, g, h, t] of [[u, v, u + e, v], [u + e, v + d, u, v + d], [u, v + d, u, v], [u + e, v, u + e, v + d]]) { const [a0, b0] = [at(f, g), at(h, t)]; P.quad([a0[0], a0[1] - 0.16, a0[2]], [b0[0], b0[1] - 0.16, b0[2]], b0, a0, C.WALL, true); } }
    for (let i = 0; i <= n; i += 2) for (const v of [-w / 2 + 0.6, w / 2 - 0.6]) { const [x, z] = q(-l / 2 + (l * i) / n, v), h = y(x, z) + 0.1; D.box(x - k.x, h + 0.1, z - k.z, 0.7, 0.24, 0.7, 0x9a9282, CUT, 'b'); for (const e of [-0.2, 0.2]) D.beam([x + e - k.x, h + 0.2, z - k.z], [x + e - k.x, h + 0.42, z - k.z], 0.04, 0x6d4633, G); }
  }
}
/** Undergrowth in one cell of a lot: weeds thickest along the edge of the meadow, which they hide, and some rubble in between. */
function scrub(k: Kit, L: number[], seed: number, m: number, [x0, z0, x1, z1]: number[]) {
  const D = k.at(k.x, k.z, 0, 0).draw, W = k.g.world, rnd = dice(seed * 31 + Math.round(x0 * 3 + z0)), meadow = grass(seed, m), area = (x1 - x0) * (z1 - z0), at = () => [x0 + rnd() * (x1 - x0), z0 + rnd() * (z1 - z0)], free = (x: number, z: number) => { if (!inside(L, x, z)) return null; k.look(x, z); const t = W.surface(x, z); return t.water || t.cls === C.STREET ? null : t; };
  for (let i = Math.round(area / 22); i > 0; i--) { const [x, z] = at(), v = meadow(x, z); if (Math.abs(v) > 0.045 && rnd() < (v < 0 ? 0.88 : 0.4)) continue; const t = free(x, z); if (t) weeds(D, x - k.x - 0.7, x - k.x + 0.7, z - k.z - 0.7, z - k.z + 0.7, t.y, v > 0 ? 4 : 2, i * 7 + seed, v > 0.12 ? 0.95 : 0.6); }
  for (let i = Math.round(area / 1100); i > 0; i--) { const [x, z] = at(), t = free(x, z); if (t) for (let j = 0; j < 3; j++) stone(D, x + rnd() * 1.6 - k.x, t.y - 0.12, z + rnd() * 1.6 - k.z, 0.16 + rnd() * 0.34, 0.24 + rnd() * 0.24, rnd() * 6, pick([0xb3ab9a, 0x9d968a, 0x8d6a55, 0xa39b8a], rnd())); }
}
/** Old track: ties and rails, or only rails in pale concrete where it crosses a street. */
function track(k: Kit, L: number[], street = false) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, W = k.g.world, S = along(L, street ? 0.6 : 0.66), y = (x: number, z: number) => { k.look(x, z); return W.surface(x, z).y; }, P = street ? pavement(k) : null;
  let last: number[][] | null = null, bed: number[][] | null = null;
  S.forEach((q, i) => {
    const h = y(q.x, q.z), t = P ? 0.045 : 0.2, r = [-0.72, 0.72].map((o) => [q.x - q.uz * o - k.x, (P ? y(q.x - q.uz * o, q.z + q.ux * o) : h) + t, q.z + q.ux * o - k.z]);
    if (!P) { p.frame(q.x - k.x, h + 0.02, q.z - k.z, Math.atan2(-q.uz, q.ux)); D.box(0, 0.05, 0, 0.23, 0.14, 2.5, [0x5d5148, 0x6b5e52, 0x554a41][i % 3], M.BOARDS, 'blr'); p.frame(); }
    else { const e = [-2.3, -0.8, 0.8, 2.3].map((o) => [q.x - q.uz * o, y(q.x - q.uz * o, q.z + q.ux * o) + 0.028, q.z + q.ux * o]); if (bed) for (let j = 0; j < 3; j++) P.quad(bed[j], bed[j + 1], e[j + 1], e[j], C.PAVED); bed = e; }
    if (i % 3 && i < S.length - 1) return; // rails in pieces of two metres
    if (last) for (const j of [0, 1]) {
      const a = last[j], b = r[j], c = P ? 0x8d7a6c : 0x85573c, w = 0.0375 / (Math.hypot(b[0] - a[0], b[2] - a[2]) || 1), nx = -(b[2] - a[2]) * w, nz = (b[0] - a[0]) * w, h = P ? 0.025 : 0.07, V = (v: number[], s: number, y: number) => [v[0] + nx * s, v[1] + y, v[2] + nz * s];
      D.quad(V(a, 1, h), V(b, 1, h), V(b, -1, h), V(a, -1, h), c, M.GLOSS); if (!P) { D.quad(V(a, 1, -h), V(b, 1, -h), V(b, 1, h), V(a, 1, h), c, M.GLOSS); D.quad(V(b, -1, -h), V(a, -1, -h), V(a, -1, h), V(b, -1, h), c, M.GLOSS); }
    }
    last = r;
  });
}
/** Fence of wire on posts, with a screen on it if wanted, open at the given stretches. */
export function fence(k: Kit, L: number[], o: { h?: number; screen?: number; gates?: XZ[]; from?: number; to?: number } = {}) {
  const { h = 2.3, screen, gates = [], from = 0, to = span(L) } = o, p = k.at(k.x, k.z, 0, 0), D = p.draw, T = p.thin, W = k.g.world, S = along(L, 3, from, to), y = (x: number, z: number) => { k.look(x, z); const f = W.surface(x, z); return f.water ? 0 : f.y; };
  for (let i = 0; i < S.length; i++) {
    const a = S[i], b = S[i + 1], A = [a.x - k.x, y(a.x, a.z), a.z - k.z], shut = (s: number) => gates.some(([u, v]) => s > u && s < v), here = !shut(a.s); if (here) D.cyl(A[0], A[2], A[1] - 0.1, A[1] + h + 0.06, 0.04, 0.04, 4, 0x7d8588, 0, false); if (!b || shut((a.s + b.s) / 2) || Math.hypot(b.x - a.x, b.z - a.z) > 4) continue;
    const B = [b.x - k.x, y(b.x, b.z), b.z - k.z], u = (q: number[], e: number) => [q[0], q[1] + e, q[2]]; for (const e of screen === undefined ? [h, 0.12] : [h]) strut(D, u(A, e), u(B, e), 0.045, 0.045, 0x7d8588); if (screen === undefined) T.quad(u(A, 0.06), u(B, 0.06), u(B, h), u(A, h), 0x9aa2a4, M.CHAINLINK); else { const nx = (-(b.z - a.z) / 3) * 0.05, nz = ((b.x - a.x) / 3) * 0.05, v = (q: number[], e: number) => [q[0] + nx, q[1] + e, q[2] + nz]; T.quad(v(A, 0.12), v(B, 0.12), v(B, h - 0.03), v(A, h - 0.03), screen, M.FABRIC); }
    p.fence(A[0], A[2], B[0], B[2], Math.min(A[1], B[1]) - 0.3, Math.max(A[1], B[1]) + h);
  }
}
/** Hoarding of painted boards, for the length of a street. */
function hoarding(k: Kit, L: number[], c: number, gates: XZ[]) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, W = k.g.world, S = along(L, 2.44), y = (x: number, z: number) => { k.look(x, z); return W.surface(x, z).y; }, h = 2.3;
  for (let i = 0; i + 1 < S.length; i++) { const a = S[i], b = S[i + 1]; if (gates.some(([u, v]) => (a.s + b.s) / 2 > u && (a.s + b.s) / 2 < v)) continue; const l = Math.hypot(b.x - a.x, b.z - a.z), u = Math.max(y(a.x, a.z), y(b.x, b.z)), d = Math.min(y(a.x, a.z), y(b.x, b.z)); p.frame((a.x + b.x) / 2 - k.x, 0, (a.z + b.z) / 2 - k.z, Math.atan2(a.z - b.z, b.x - a.x)); D.box(0, (u + h + d - 0.1) / 2, 0, l - 0.015, u + h - d + 0.1, 0.05, i % 7 === 3 ? 0x3a4d80 : c, M.FABRIC, 'b'); D.box(0, u + h, 0, l, 0.09, 0.12, 0x16203a); D.beam([-l / 2, d, 0.1], [-l / 2, u + h - 0.2, 0.1], 0.09, 0x8a7d6b); p.fence(a.x - k.x, a.z - k.z, b.x - k.x, b.z - k.z, d - 0.3, u + h); }
  p.frame();
}

// -------------------------------------------------------- things there ----
/** A heap one can walk over. */
export function heap(k: Kit, x: number, z: number, rx: number, rz: number, h: number, color: number, a = 0, seed = 1, base?: number) {
  const p = k.at(x, z, a, base ?? k.ground(x, z)), D = p.draw, n = 13, R = [1.04, 0.8, 0.52, 0.24], V = R.map((r, i) => Array.from({ length: n }, (_, j) => { const b = (j / n) * Math.PI * 2, q = r * (1 + 0.13 * Math.sin(j * 2.3 + seed * 1.7 + i) + 0.06 * Math.sin(j * 5.1 + seed)), X = Math.cos(b) * rx * q, Z = Math.sin(b) * rz * q; return [X, i ? h * (1 - r) ** 0.86 * (1 + 0.08 * Math.sin(j * 3.7 + i * 2 + seed)) : (base === undefined ? p.under(X, Z) : 0) - 0.08, Z]; })), T = [0, h * 0.97, 0], on = (q: number[]) => p.world(q[0], q[1], q[2]);
  for (let i = 0; i < R.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, [A, B] = [V[i][j], V[i][e]]; if (i + 1 < R.length) { const [c, d] = [V[i + 1][e], V[i + 1][j]]; D.quad(B, A, d, c, color, M.ROCK); p.floors.quad(on(A), on(B), on(c), on(d), 0.4, C.DIRT); } else { D.tri(B, A, T, color, M.ROCK); p.floors.tri3(on(A), on(B), on(T), 0.4, C.DIRT); } }
}
/** Digger on tracks, asleep. `lift` raises the boom, `yaw` turns the house. */
export function digger(k: Kit, x: number, z: number, a: number, c = 0xe0a52c, swing = 0.5) {
  const p = k.at(x, z, a), D = p.draw, dark = 0x2b2e2f; for (const o of [-1.15, 1.15]) { D.box(0, 0.45, o, 4.2, 0.62, 0.56, dark, 0, 'b'); for (const e of [-1.9, 1.9]) D.cylZ(e, 0.45, o, 0.44, 0.56, 12, dark); for (let i = 0; i < 6; i++) D.cylZ(-1.5 + i * 0.6, 0.3, o, 0.2, 0.6, 8, 0x4a4d4e, G); } D.box(0, 0.7, 0, 2.4, 0.4, 1.8, dark); p.block([[-2.3, -1.45], [2.3, -1.45], [2.3, 1.45], [-2.3, 1.45]], -0.2, 2.6);
  const [X, , Z] = p.world(0, 0, 0), q = k.at(X, Z, a + swing, p.y), E = q.draw; E.cyl(0, 0, 0.86, 1.06, 0.8, 0.8, 16, 0x4a4d4e, G); E.box(-0.7, 1.5, 0, 3.3, 0.9, 2.5, c, M.GLOSS); E.box(-1.9, 1.75, 0, 1.1, 1.1, 2.5, c, M.GLOSS); E.box(0.55, 2.3, -0.78, 1.5, 1.7, 0.95, c, M.GLOSS); E.box(0.62, 2.5, -0.78, 1.42, 1.05, 1, 0x2b343b, M.GLASS); E.box(0.55, 3.18, -0.78, 1.55, 0.08, 1, c, M.GLOSS);
  const J = [[0.9, 1.7, 0.2], [3.4, 4.5, 0.2], [5.7, 4.2, 0.2], [6.6, 1.6, 0.2]]; strut(E, J[0], J[1], 0.42, 0.5, c, M.GLOSS, true); strut(E, J[1], J[2], 0.4, 0.46, c, M.GLOSS, true); strut(E, J[2], J[3], 0.36, 0.42, c, M.GLOSS, true); for (const [u, v] of [[[1.4, 1.3, 0.2], [3, 3.6, 0.2]], [[3.2, 5, 0.2], [5.4, 4.9, 0.2]], [[5.9, 3.9, 0.2], [6.9, 2.2, 0.2]]]) E.beam(u, v, 0.13, 0xb9bfc1, M.GLOSS);
  for (const o of [-0.35, 0.75]) E.quad([6.3, 1.7, o], [7.3, 1.2, o], [6.9, 0.4, o], [6.1, 0.8, o], 0x5a4a3c, G, true); E.quad([6.3, 1.7, -0.35], [6.3, 1.7, 0.75], [6.1, 0.8, 0.75], [6.1, 0.8, -0.35], 0x5a4a3c, G, true); E.quad([6.1, 0.8, -0.35], [6.1, 0.8, 0.75], [6.9, 0.4, 0.75], [6.9, 0.4, -0.35], 0x5a4a3c, G, true); for (let i = 0; i < 5; i++) E.beam([6.9, 0.42, -0.3 + i * 0.25], [7.15, 0.3, -0.3 + i * 0.25], 0.07, 0x9a9282, G);
}
/** Site office on wheels, with steps and a lamp over the door. */
export function trailer(k: Kit, x: number, z: number, a: number) {
  const p = k.at(x, z, a), D = p.draw, c = 0xd9d6cb; p.box(0, 2.1, 0, 12, 2.7, 3, c, M.CORRUGATED, 'b'); D.box(0, 3.5, 0, 12.3, 0.14, 3.3, 0x8a9094); D.box(0, 0.7, 0, 11.6, 0.2, 2.6, 0x3a3f41); for (const e of [-4.6, -1.5, 1.5, 4.6]) for (const o of [-1.1, 1.1]) D.box(e, 0.3, o, 0.4, 0.7, 0.4, 0x8d8779, CUT);
  for (const e of [-4, -1.4, 4.2]) for (const s of [1, -1]) { D.box(e, 2.3, s * 1.52, 1.3, 0.95, 0.06, 0xf1efe6); D.box(e, 2.3, s * 1.56, 1.1, 0.75, 0.03, 0x2b343b, M.WINDOW); } D.box(1.6, 1.9, 1.53, 0.95, 2.05, 0.06, 0x5a6b78, 0); D.box(1.6, 3.15, 1.6, 0.3, 0.12, 0.16, 0xffe9c0, M.LAMP); for (let i = 0; i < 4; i++) D.box(1.6, 0.68 - i * 0.2, 1.85 + i * 0.28, 1.3, 0.08, 0.3, 0x9aa09f, M.LOUVER); for (const e of [0.95, 2.25]) { D.beam([e, 0, 2.7], [e, 1, 2.7], 0.05, 0xd8a62c); D.beam([e, 1, 2.7], [e, 1.75, 1.6], 0.05, 0xd8a62c); } { const [m, n] = [p.world(1.6, -0.08, 2.83), p.world(1.6, 0.72, 1.71)]; p.floors.ramp(m[0], m[1], m[2], n[0], n[1], n[2], 1.3, 0.25, C.STEPS, 4); } p.box(-6.5, 1.2, 0, 0.7, 0.9, 1.3, 0x9aa09f, M.LOUVER);
}
/** Truck with a tipping body, half full. */
export function tipper(k: Kit, x: number, z: number, a: number, c = 0x33507a) {
  const p = k.at(x, z, a), D = p.draw, dark = 0x23272b; D.box(-0.4, 0.95, 0, 7.6, 0.26, 1, dark); for (const e of [3, -1.7, -3]) for (const o of [-0.98, 0.98]) D.wheel(e, 0.52, o, 0.52, 0.42, 10, 0x1c1e1f, 0xb9bfc1); D.box(3.2, 1.8, 0, 1.7, 1.7, 2.3, c, M.GLOSS); D.box(4.2, 1.35, 0, 0.7, 0.9, 1.9, c, M.GLOSS); D.box(4.02, 2.2, 0, 0.08, 0.7, 2, 0x2b343b, M.GLASS); for (const o of [-1.16, 1.16]) D.box(3.3, 2.2, o, 0.9, 0.6, 0.03, 0x2b343b, M.GLASS);
  for (const s of [1, -1]) D.quad([-4, 1.15, s * 1.1], [2.1, 1.15, s * 1.1], [2.2, 2.5, s * 1.22], [-4.3, 2.4, s * 1.22], 0x8f9698, G, true); D.quad([2.1, 1.15, -1.1], [2.1, 1.15, 1.1], [2.2, 2.7, 1.22], [2.2, 2.7, -1.22], 0x8f9698, G, true); D.quad([-4, 1.15, -1.1], [-4, 1.15, 1.1], [-4.3, 2.4, 1.22], [-4.3, 2.4, -1.22], 0x7d8486, G, true); D.box(-1, 1.95, 0, 5.8, 0.5, 2.2, 0x8f7354, M.ROCK, 'b'); p.block([[-4.4, -1.25], [4.6, -1.25], [4.6, 1.25], [-4.4, 1.25]], -0.2, 2.5);
}
/** Rig that drills shafts for the posts under a house: a crawler with a tall mast, a square bar down its front and a bucket on it. */
export function rig(k: Kit, x: number, z: number, a: number, c = 0xd9d2c0) {
  const p = k.at(x, z, a), D = p.draw, dark = 0x2b2e2f; for (const o of [-1.5, 1.5]) { D.box(0, 0.5, o, 5, 0.8, 0.7, dark, 0, 'b'); for (const e of [-2.4, 2.4]) D.cylZ(e, 0.5, o, 0.48, 0.7, 12, dark); } D.box(-0.6, 1.9, 0, 5, 1.7, 2.8, c, M.GLOSS); D.box(1.5, 2.3, -1.1, 1.3, 1.6, 1, 0xb23327, M.GLOSS); D.box(2.17, 2.5, -1.1, 0.03, 1, 0.8, 0x2b343b, M.GLASS); D.box(3.1, 9, 0, 0.7, 17, 0.8, 0xb23327, M.GLOSS); D.beam([0.4, 2.7, 0.7], [2.8, 9.5, 0.3], 0.24, 0xb9bfc1, G); D.beam([0.4, 2.7, -0.7], [2.8, 9.5, -0.3], 0.24, 0xb9bfc1, G); D.box(3.9, 8.6, 0, 0.32, 17.6, 0.32, 0x8f9698, G); D.box(3.6, 17.6, 0, 1.8, 0.5, 0.6, 0xb23327, M.GLOSS); D.box(3.7, 5.2, 0, 1.2, 1.1, 1.1, c, M.GLOSS); D.cyl(3.9, 0, -0.3, 1.2, 0.75, 0.75, 14, 0x5a4a3c, G); p.block([[-3.1, -1.9], [4.7, -1.9], [4.7, 1.9], [-3.1, 1.9]], -0.3, 3);
}
/** Four lamps on a mast, on a cart. */
export function lights(k: Kit, x: number, z: number, a: number) { const p = k.at(x, z, a), D = p.draw; D.box(0, 0.75, 0, 1.7, 0.8, 1, 0xe0a52c, M.GLOSS); for (const o of [-0.55, 0.55]) D.wheel(0, 0.32, o, 0.32, 0.18, 12, 0x1c1e1f, 0x9aa09f); D.beam([0.6, 1, 0], [0.6, 7.4, 0], 0.1, 0xb9bfc1); D.beam([0.6, 7.3, -0.8], [0.6, 7.3, 0.8], 0.07, 0xb9bfc1); for (const o of [-0.75, -0.25, 0.25, 0.75]) { D.box(0.7, 7.45, o, 0.22, 0.34, 0.42, 0x2b2e2f); D.box(0.82, 7.43, o, 0.03, 0.26, 0.34, 0xffe9c0, M.LAMP); } p.post(0, 0, 0.8, 0, 1.2); }
/** Stack of concrete pipes, wide enough to crawl into. */
export function pipes(k: Kit, x: number, z: number, a: number) { const p = k.at(x, z, a), r = 0.78, D = p.draw; for (const [o, y] of [[-1.62, r], [0, r], [1.62, r], [-0.81, r + 1.4], [0.81, r + 1.4]]) for (const s of [-1.3, 1.3]) { for (const [R, f] of [[r, 1], [r - 0.13, -1]]) for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2, u = ((i + 1) / 10) * Math.PI * 2, P = (q: number, e: number) => [s + e, y + Math.sin(q) * R, o + Math.cos(q) * R]; if (f > 0) D.quad(P(t, -1.2), P(t, 1.2), P(u, 1.2), P(u, -1.2), 0xb3ab9a, CUT); else D.quad(P(u, -1.2), P(u, 1.2), P(t, 1.2), P(t, -1.2), 0x6b6557, CUT); } for (const e of [-1.2, 1.2]) for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2, u = ((i + 1) / 10) * Math.PI * 2, P = (q: number, R: number) => [s + e, y + Math.sin(q) * R, o + Math.cos(q) * R]; D.quad(P(t, r), P(u, r), P(u, r - 0.13), P(t, r - 0.13), 0xc2baa8, CUT, true); } } for (const o of [-1.62, 0, 1.62]) { p.fence(-2.5, o - r + 0.05, 2.5, o - r + 0.05, 0, 1.5); p.fence(-2.5, o + r - 0.05, 2.5, o + r - 0.05, 0, 1.5); } p.block([[-2.5, -1.6], [2.5, -1.6], [2.5, 1.6], [-2.5, 1.6]], 1.5, 2.9); }
/** Truck with a drum, in cream and grey. */
export function mixer(k: Kit, x: number, z: number, a: number) {
  const p = k.at(x, z, a), D = p.draw, c = 0xe6e0cf, dark = 0x23272b; D.box(-0.6, 0.95, 0, 7.4, 0.26, 1, dark); for (const e of [3, -1.6, -2.9]) for (const o of [-0.98, 0.98]) D.wheel(e, 0.52, o, 0.52, 0.42, 10, 0x1c1e1f, 0xb9bfc1); D.box(3.35, 1.75, 0, 1.9, 1.7, 2.35, c, M.GLOSS); D.box(2.9, 2.75, 0, 1.3, 0.7, 2.2, c, M.GLOSS); D.box(4.32, 2.05, 0, 0.05, 0.75, 2, 0x2b343b, M.GLASS); for (const o of [-1.19, 1.19]) D.box(3.4, 2.1, o, 1, 0.65, 0.03, 0x2b343b, M.GLASS); D.box(4.34, 1.15, 0, 0.1, 0.5, 2.3, 0xb9bfc1, M.GLOSS); for (const o of [-0.85, 0.85]) D.box(4.4, 1.2, o, 0.04, 0.2, 0.28, 0xfff4d8, M.LAMP);
  const B = [[1.9, 1.95], [1.2, 2.1], [-0.4, 2.45], [-2, 2.8], [-3.3, 3.1], [-3.9, 3.24]], R = [0.5, 1.02, 1.26, 1.12, 0.72, 0.6]; D.tube(B.map(([u, v]) => [u, v, 0]), R, 16, 0xcfc9b8, M.GLOSS); for (let i = 0; i < 22; i++) { const t = i / 21, u = 1.1 - t * 4.2, r = 0.05 + (u > -0.4 ? 1.02 + (1.2 - u) * 0.15 : 1.26 - (-0.4 - u) * 0.17), v = 2.1 + (1.2 - u) * 0.222, b = t * 11; D.box(u, v + Math.sin(b) * r, Math.cos(b) * r, 0.4, 0.14, 0.34, 0x77807f, M.GLOSS); } D.beam([-3.2, 1, -0.7], [-3.6, 3, -0.6], 0.12, dark); D.beam([-3.2, 1, 0.7], [-3.6, 3, 0.6], 0.12, dark); D.quad([-3.7, 3.7, -0.5], [-3.7, 3.7, 0.5], [-4.5, 2.9, 0.3], [-4.5, 2.9, -0.3], 0xb9bfc1, G, true); D.beam([-4.3, 2.7, 0], [-4.9, 1.2, 0.2], 0.3, 0xb9bfc1, G);
  p.block([[-4.2, -1.2], [4.4, -1.2], [4.4, 1.2], [-4.2, 1.2]], 0, 3);
}
/** Flat-bottomed river barge with sloping ends, tied up. `load` is the colour of its cargo. */
export function barge(k: Kit, x: number, z: number, a: number, l: number, c: number, load?: number) {
  const p = k.at(x, z, a, 0), D = p.draw, w = 4.4, d = 1.15, e = l / 2; for (const s of [1, -1]) { const f = (u: number, y: number) => [u, y, s * w]; const v = [f(-e + 2.4, -0.7), f(e - 2.4, -0.7), f(e, d), f(-e, d)]; if (s > 0) D.quad(v[0], v[1], v[2], v[3], c, G); else D.quad(v[1], v[0], v[3], v[2], c, G); D.box(0, d - 0.1, s * (w + 0.05), l - 0.4, 0.22, 0.12, 0x3a322b, G); for (let i = 0; i < 6; i++) D.cylZ(-e + (l * (i + 0.5)) / 6, 0.45, s * (w + 0.14), 0.34, 0.2, 12, 0x1c1e1f); }
  for (const s of [1, -1]) { const v = [[s * (e - 2.4), -0.7, -w], [s * (e - 2.4), -0.7, w], [s * e, d, w], [s * e, d, -w]]; if (s > 0) D.quad(v[1], v[0], v[3], v[2], c, G); else D.quad(v[0], v[1], v[2], v[3], c, G); }
  p.block([[-e, -w], [e, -w], [e, w], [-e, w]], -0.7, d); D.quad([-e, d, w], [e, d, w], [e, d, -w], [-e, d, -w], 0x6d5a4a, G);
  if (load !== undefined) { const h = 1.05, i = e - 3.2, j = w - 0.9; for (const s of [1, -1]) { D.box(0, d + h / 2, s * j, i * 2, h, 0.12, c, G, 'b'); D.box(s * i, d + h / 2, 0, 0.12, h, j * 2, c, G, 'b'); } p.block([[-i, -j], [i, -j], [i, j], [-i, j]], d, d + h); for (const u of [-0.5, 0, 0.5]) heap(k, ...at(p, u * i * 1.16, 0), i * 0.38, j * 0.82, 1.5, load, a, Math.round(u * 4) + 3, d + h - 0.25); p.frame(); }
  else { D.box(-e + 5, d + 1.1, 0, 2.6, 2.2, 2.4, 0xc7c1ae, M.CORRUGATED, 'b'); p.block([[-e + 3.7, -1.2], [-e + 6.3, -1.2], [-e + 6.3, 1.2], [-e + 3.7, 1.2]], d, d + 2.2); }
  for (const u of [-e + 1.2, e - 1.2]) for (const s of [1, -1]) { D.cyl(u, s * (w - 0.5), d, d + 0.45, 0.1, 0.1, 8, 0x2b2e2f, G); D.cyl(u, s * (w - 0.5), d + 0.4, d + 0.5, 0.17, 0.17, 8, 0x2b2e2f, G); }
}
const at = (p: Place, u: number, v: number): XZ => { const [x, , z] = p.world(u, 0, v); return [x, z]; };
/** Mouth of a storm sewer in a wall of concrete, with a flap. The wall faces the river at `a`. */
export function outfall(k: Kit, x: number, z: number, a: number, no: string) {
  const p = k.at(x, z, a, 0), D = p.draw; p.box(-0.5, 0.65, 0, 1.2, 4, 4.4, 0xaea691, CUT, 'b'); D.box(-0.5, 2.72, 0, 1.4, 0.18, 4.6, 0xc2baa8, CUT); D.tube([[0.08, 0.75, 0], [0.34, 0.75, 0]], [1.02, 1.02], 20, 0x8d8779, CUT); D.disc(0.36, 0.75, 0, 0.84, 20, 0x14181a); for (let i = 0; i < 6; i++) D.beam([0.4, 0.05 + Math.abs(i - 2.5) * 0.12, -0.7 + i * 0.28], [0.4, 1.5 - Math.abs(i - 2.5) * 0.1, -0.7 + i * 0.28], 0.05, 0x6d4633, G); D.quad([0.12, 0.3, 0.3], [0.12, 0.3, -0.3], [0.12, -0.3, -0.5], [0.12, -0.3, 0.5], 0x4a5a3c, 0, true);
  for (const o of [-1.9, 1.9]) D.beam([-0.9, 2.8, o], [-0.9, 3.8, o], 0.06, 0xd8a62c); for (const y of [3.3, 3.78]) D.beam([-0.9, y, -1.9], [-0.9, y, 1.9], 0.05, 0xd8a62c); p.board(1.1, 0.7, (c, W, H) => { box(c, 0, 0, W, H, '#f1efe6'); write(c, 'OUTFALL', W / 2, H * 0.34, W * 0.8, H * 0.3, '#23262a', { weight: 800 }); write(c, no, W / 2, H * 0.72, W * 0.6, H * 0.34, '#23262a', { weight: 800 }); }, 0.115, 2.15, 1.35, { px: 90, key: `out${no}` });
}

const RAILS = [[-1076.7, 148.8, -1061.1, 149.3, -1044.3, 151.6, -1026.4, 155.4, -1014.9, 159.2, -1007, 162.9], [-1132.7, 143.3, -1118.4, 147.7, -1100.8, 149.5, -1077.2, 151.1, -1064.8, 154.5, -1048, 161.7, -1026.8, 172.1], [-1070.6, 152.9, -1058.8, 158.5, -1049.5, 167.1, -1044.2, 174.7], [-1075.8, 304.1, -1081.3, 307, -1083.7, 309.8, -1085.6, 316.6]], CROSS = [[-1085.6, 316.6, -1086.3, 319.9, -1087.4, 325.8, -1088.7, 337.2], [-1015.5, 314.9, -1015, 337.2]];
const LINE = [[-829.8, 373.7, -860.9, 370.2, -877.5, 370.1, -900.9, 372.6, -913.8, 374.9, -932.1, 379.8, -948.2, 386, -982.2, 403.4, -1032, 432.5], [-1062.9, 450.5, -1039.9, 433.2, -952, 383, -937.9, 376.9, -911.5, 369.9, -895.5, 367.5]];
const NORTH = [-1153.3, 317.9, -1155.2, 312.3, -1159.9, 312.9, -1164, 282.6, -1171.9, 267.3, -1181.3, 231.1, -1197.3, 202.5, -1143.2, 200.9, -1146.8, 157.4, -1086.8, 157.2, -1088.2, 113.2, -1073.8, 100.3, -1062.4, 110.8, -1059.6, 108.4, -1007.8, 159.3, -1009.5, 165.1, -991.2, 175.7, -859.7, 307.8, -861.9, 311.8, -1084.5, 314.4], SOUTH = [-1148.1, 338.3, -964.4, 333.8, -963.9, 385.8, -1045.3, 433.4, -1089.5, 456.5, -1101.4, 458.6, -1138.4, 441.6, -1151.7, 388.1, -1153.2, 349.6], WEST = [-1187.5, 417, -1201.9, 352.2, -1311.7, 388, -1304.2, 402.9, -1335.5, 420.2, -1262.3, 551.9, -1161.4, 494.1, -1165.6, 489.2], FAR = [-899.1, 400.4, -897.9, 394.7, -915.1, 378.5, -891.4, 373.9, -853.9, 373.3, -797.1, 385.3, -748.7, 336.6, -658.9, 421.8, -698.4, 460.3, -586.9, 639.8, -632.7, 666.1, -643.2, 645.5, -640.8, 643.6, -667.6, 598.9, -671.6, 600.9, -679.8, 593.6, -750.5, 520], UPPER = [-1301.4, 68.1, -1251.7, 162.7, -1225.5, 191.6, -1210.1, 202.9, -1143.2, 200.9, -1146.8, 157.4, -1086.8, 157.2, -1088.2, 113.2, -1073.8, 100.3, -1094.7, 79.2, -1099.2, 79.2, -1100.6, 25.7, -1225.5, 25.6, -1229.7, 37.9, -1216.3, 65.6, -1233.4, 75, -1248.2, 45];

/** Board at the gate that says what comes next. */
const next: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#1d2a4a'); box(c, W * 0.03, H * 0.05, W * 0.94, H * 0.9, '#f1ede0'); write(c, 'STEEL WAS MADE HERE', W / 2, H * 0.2, W * 0.84, H * 0.14, '#1d2a4a', { weight: 800 }); write(c, 'UNTIL 2014', W / 2, H * 0.36, W * 0.5, H * 0.11, '#1d2a4a', { weight: 700 }); write(c, 'Homes come next. Ground was', W / 2, H * 0.56, W * 0.84, H * 0.1, '#3a4150'); write(c, 'broken in October 2026.', W / 2, H * 0.68, W * 0.7, H * 0.1, '#3a4150'); write(c, 'Please do not hold your breath.', W / 2, H * 0.85, W * 0.6, H * 0.075, '#8a5a3e'); };
/** The corner where the first four houses come, stripped since October 2026: bare ground, two rigs that drill
 *  along Kingsbury, trucks in line from the gate on Cortland to a digger, soil sorted in three heaps, a row of offices. The order of these things is made up. */
function northEast(k: Kit) { waste(k, NORTH, 5, { clip: [-1040, 160, -850, 330], meadow: 0.12 }); rig(k, -985, 205, -0.795); rig(k, -953.5, 237, -0.795); for (const z of [291, 280, 269]) tipper(k, -923, z, Q); digger(k, -931, 260.5, -0.75, 0xe0a52c, 0.1);
  heap(k, -1050, 204, 7.5, 7, 3.2, 0x8f7354, 0.3, 12); heap(k, -1050, 226, 7.5, 7, 3.6, 0xa79d8c, 1.4, 11); heap(k, -1050, 248, 7.5, 7, 2.8, 0x6d5546, 2.2, 7); digger(k, -1036, 237, Math.PI, 0xc7452f, 0.35); trailer(k, -1046.4, 303.4, 0.02); trailer(k, -1032.8, 303.7, 0.02);
  track(k, CROSS[1], true); fence(k, [-1072.7, 316.1, -861.9, 311.8, -859.7, 307.8, -898.7, 270.6, -919.5, 249.5, -991.2, 175.7, -1009.5, 165.1], { screen: 0x3b444a, gates: [[54, 62], [146, 153], [254, 260], [330, 336]] }); digger(k, -992, 292, 0.8, 0xe0a52c, 1.1); heap(k, -1000, 283, 9, 6.5, 3.2, 0x8f7354, 0.3, 4); heap(k, -905, 288, 7, 5, 2.4, 0x9d968a, 1, 9); pipes(k, -1012, 302, 0.05); pipes(k, -1004.6, 303, 0); lights(k, -1020, 296, -1.2); }
function northWest(k: Kit) { waste(k, NORTH, 5, { clip: [-1200, 98, -1040, 320], slabs: [[-1112, 262, 60, 30, 0.03], [-1098, 214, 42, 18, 0.03]] }); RAILS.forEach((r) => track(k, r)); track(k, CROSS[0], true); fence(k, [-1153.3, 317.9, -1093.3, 316.5, -1088, 314.5, -1072.8, 314.4], { screen: 0x3b444a, gates: [[24, 31], [59, 80]] }); fence(k, [-1163.8, 321.1, -1153.3, 317.9]); trailer(k, -1060, 303, 0.02); digger(k, -1140, 226, 2.4, 0xd8902a, -0.6); heap(k, -1150, 240, 8, 6, 2.8, 0x8f7354, 0.8, 2); heap(k, -1136, 246, 6, 5, 2, 0x7a6a58, 0.1, 6);
  const p = k.at(-1080.5, 313.6, -Q - 0.02), D = p.draw; for (const o of [-1.9, 1.9]) D.box(0, 1.6, o, 0.14, 3.2, 0.14, 0x8a7d6b, M.BOARDS); D.box(0, 2.35, 0, 0.08, 2.2, 4.3, 0x2f4070); p.board(4.2, 2.1, next, 0.05, 2.35, 0, { px: 110, key: 'next' }); p.fence(0, -2.1, 0, 2.1, 0, 3.4); }
function south(k: Kit) { waste(k, SOUTH, 9, { slabs: [[-1050, 372, 96, 30, 0.02], [-1010, 352, 72, 14, 0.02], [-1105, 404, 40, 18, 0.35]] }); hoarding(k, [-1148.1, 338.3, -964.4, 333.8], 0x2f4070, [[55, 64], [131, 138]]); LINE.forEach((r) => track(k, r)); heap(k, -1120, 372, 9, 7, 3, 0x8f7354, 0.4, 7); digger(k, -1108, 366, -2.2, 0xe0a52c, 0.3); heap(k, -1000, 392, 8, 6, 2.2, 0x9d968a, 2, 3); for (let i = 0; i < 3; i++) { const p = k.at(-1142.6 + i * 2.2, 392 + i * 7.6, 1.3 + i * 0.02), D = p.draw; for (let j = 0; j < 7; j++) D.box(0, 0.16 + Math.floor(j / 3) * 0.3, -0.9 + (j % 3) * 0.75 + Math.floor(j / 3) * 0.2, 9, 0.12, 0.62, pick([0x86573c, 0x7a4c35, 0x91623f], (j * 0.37) % 1), G); p.block([[-4.5, -1.3], [4.5, -1.3], [4.5, 1.3], [-4.5, 1.3]], 0, 0.9); } }
function west(k: Kit) { waste(k, WEST, 13, { meadow: 0.56 }); track(k, [-1252.9, 561.1, -1226, 549.4, -1162.4, 515.2]); heap(k, -1226, 392, 9, 7, 3.4, 0x6d5546, 0.3, 8); heap(k, -1212, 416, 7, 6, 2.6, 0x70777a, 1, 5); { const [x, z, a] = berth(k.g, 15, 66, 4.4); barge(k, x, z, a, 26, 0x6d3f33, 0x70777a); } }
function far1(k: Kit) { waste(k, FAR, 21, { clip: [-920, 330, -760, 530], meadow: 0.54, slabs: [[-848, 420, 54, 26, -0.7]] }); heap(k, -812, 432, 8, 6, 2.4, 0x9d968a, 0.4, 3); }
function far2(k: Kit) { waste(k, FAR, 21, { clip: [-760, 330, -580, 670], meadow: 0.54, slabs: [[-718, 498, 60, 30, -0.72]] }); heap(k, -700, 540, 9, 7, 2.6, 0x8f7354, 0.4, 6); }
function upper(k: Kit) { waste(k, UPPER, 17, { meadow: 0.58, slabs: [[-1168, 118, 48, 30, 0.02]] }); fence(k, [-1233.4, 75, -1216.3, 65.6, -1229.7, 37.9, -1225.5, 25.6, -1100.6, 25.7, -1099.2, 79.2, -1094.7, 79.2, -1079, 94.8], { gates: [[60, 66], [120, 127], [200, 206]] }); heap(k, -1190, 150, 8, 6, 2.2, 0x8f7354, 1, 2); }

/** South of the bend the city kept its garbage trucks until the garage came down. Its floor is still there. */
const LOT = [-1067.9, 548.3, -1042.5, 594.9, -1029.8, 588.3, -988.1, 664.7, -954.9, 647.7, -872.3, 798.1, -740.4, 728, -750.9, 708, -743.3, 703.9, -732.9, 722.8, -700.7, 706.4, -702, 696.1, -718, 667.8, -713.9, 658.4, -707.5, 655.7, -789.8, 556.8, -873.8, 495.4, -928.7, 463.5, -944.2, 460.6, -984.4, 489.1, -1037.1, 516, -1067.2, 521.4];
function lot1(k: Kit) { waste(k, LOT, 27, { clip: [-1070, 456, -890, 802], meadow: 0.52, slabs: [[-958, 596, 92, 40, 0.5], [-1004, 540, 40, 20, 0.5]] }); fence(k, [-872.3, 798.1, -954.9, 647.7, -988.1, 664.7, -1029.8, 588.3, -1042.5, 594.9, -1055.6, 573.2, -1068, 548.3, -1067.2, 521.4], { gates: [[92, 99], [183, 191]] }); heap(k, -925, 530, 10, 7, 2.8, 0x8f7354, 0.5, 4); heap(k, -912, 536, 7, 6, 2.2, 0x9d968a, 0.2, 9); heap(k, -1020, 566, 8, 6, 2.4, 0x6d5546, 1, 6); digger(k, -938, 542, 0.6, 0xe0a52c, 0.7); }
function lot2(k: Kit) { waste(k, LOT, 27, { clip: [-890, 456, -698, 802], meadow: 0.5, slabs: [[-842, 676, 74, 34, 0.5]] }); heap(k, -786, 640, 9, 7, 2.6, 0x8f7354, 0.9, 7); heap(k, -806, 604, 7, 6, 2.2, 0xb3ab9a, 0.2, 2); }

/** The concrete yard on the west bank: a silo 35 m high, two belts that rise to it, heaps of sand and stone, washing basins, a barge at the wall. */
function yard(k: Kit) {
  const p = k.at(-1312.4, 234.6, 0.52, 4.6), D = p.draw, r = 5.75, c = 0xc9c2b2, h = 35.2 - 4.6; D.cyl(0, 0, -0.6, h - 3.4, r, r, 26, c, CUT, false); D.cyl(0, 0, h - 3.4, h - 3.1, r + 0.3, r + 0.3, 26, 0xb1a996, CUT); for (let y = 3.2; y < h - 4; y += 3.6) D.cyl(0, 0, y, y + 0.1, r + 0.03, r + 0.03, 26, 0xaaa391, CUT, false); D.box(0, h - 1.7, 0, 6.4, 2.8, 5.2, 0xa9b0b1, M.CORRUGATED, 'b'); D.box(0, h - 0.2, 0, 6.9, 0.18, 5.7, 0x7d8588); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, b = ((i + 1) / 26) * Math.PI * 2, P = (t: number, y: number) => [Math.cos(t) * (r + 0.1), y, Math.sin(t) * (r + 0.1)]; D.beam(P(a, h - 3.1), P(a, h - 2), 0.045, 0x9aa2a4); for (const y of [h - 2, h - 2.55]) D.beam(P(a, y), P(b, y), 0.045, 0x9aa2a4); }
  p.block(Array.from({ length: 12 }, (_, i): [number, number] => [Math.cos(i * 0.5236) * r, Math.sin(i * 0.5236) * r]), -1, h - 3.1); p.frame(0, 0, 0, -0.9); for (const o of [-0.25, 0.25]) D.beam([r + 0.18, 0.2, o], [r + 0.18, h - 2.2, o], 0.05, 0xc9a53a); for (let y = 0.5; y < h - 2.2; y += 0.6) D.beam([r + 0.18, y, -0.25], [r + 0.18, y, 0.25], 0.04, 0xc9a53a); for (let y = 3; y < h - 2.4; y += 1.6) D.tube(Array.from({ length: 7 }, (_, i) => { const t = -1.7 + (i / 6) * 3.4; return [r + 0.2 + Math.cos(t) * 0.55, y, Math.sin(t) * 0.42]; }), Array(7).fill(0.025), 4, 0xc9a53a, 0, false); p.frame();
  // The belts, on trestles, roofed with bent sheet.
  for (const [a, b, y0, y1] of [[[-1299.2, 228.5], [-1309, 213.7], 1.2, 14.8], [[-1302, 234.9], [-1313.2, 216.1], 1.2, 16.4]] as [XZ, XZ, number, number][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = k.at(a[0], a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), 4.65), E = q.draw; strut(E, [0, y0, -0.55], [l, y1, -0.55], 0.12, 0.7, 0x8a9396, G); strut(E, [0, y0, 0.55], [l, y1, 0.55], 0.12, 0.7, 0x8a9396, G); E.quad([0, y0 + 0.4, 0.5], [l, y1 + 0.4, 0.5], [l, y1 + 0.4, -0.5], [0, y0 + 0.4, -0.5], 0x2b2e2f); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI, u = ((i + 1) / 6) * Math.PI, P = (v: number, s: number) => [l * s, y0 + (y1 - y0) * s + 0.5 + Math.sin(v) * 0.6, Math.cos(v) * 0.62]; E.quad(P(t, 0.08), P(t, 1), P(u, 1), P(u, 0.08), 0xb4bbbc, M.CORRUGATED, true); } for (const s of [0.36, 0.7]) { const y = y0 + (y1 - y0) * s - 0.3; for (const o of [-1, 1]) E.beam([l * s, 0, o * 1.2], [l * s, y, o * 0.5], 0.2, 0x6d777a, G); for (let j = 1; j < 3; j++) E.beam([l * s, (y * j) / 3, -1], [l * s, (y * (j + 1)) / 3, 0.9], 0.09, 0x6d777a, G); q.post(l * s, 0, 0.9, 0, y); } E.box(0, 0.9, 0, 3, 1.8, 3, 0x8a9396, G); q.block([[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]], 0, 1.8); }
  // Bays of concrete blocks with sand, slag and stone; four basins where the drums are washed out.
  for (const [i, col] of [0xc8ad7d, 0x9a9a95, 0xb8b0a0, 0x7f8486].entries()) { const x = -1285 + i * 11.6, z = 206 + i * 17.2; heap(k, x, z, 6.4, 5.2, 3.6, col, 0.98, i * 3 + 2); const q = k.at(x, z, 0.98), E = q.draw; for (const [u, v, l, w] of [[-7.4, 0, 0.8, 13], [0, -6.3, 14, 0.8]]) for (let y = 0; y < 3; y++) for (let j = 0; j < Math.max(l, w) / 1.6; j++) { const s = -Math.max(l, w) / 2 + 0.8 + j * 1.6; E.box(u + (l > w ? s : 0), 0.4 + y * 0.8, v + (l > w ? 0 : s), l > w ? 1.56 : 0.8, 0.78, l > w ? 0.8 : 1.56, (j + y) % 3 ? 0xb3ab9a : 0xa39b8a, CUT); } q.block([[-7.8, -6.7], [-7, -6.7], [-7, 6.5], [-7.8, 6.5]], 0, 2.4); q.block([[-7, -6.7], [7, -6.7], [7, -5.9], [-7, -5.9]], 0, 2.4); }
  for (const [x, z, l, w, a] of [[-1334.6, 190.2, 17, 3.7, -0.5], [-1332.5, 193.8, 17, 3.7, -0.5], [-1332.8, 198, 8.2, 3.2, -0.49], [-1331.3, 201, 8.2, 3.2, -0.49]]) { const q = k.at(x, z, -a), E = q.draw; for (const s of [1, -1]) { q.box(0, 0.5, s * w / 2, l, 1.2, 0.3, 0xb3ab9a, CUT); q.box(s * l / 2, 0.5, 0, 0.3, 1.2, w, 0xb3ab9a, CUT); } E.quad([-l / 2, 0.72, w / 2], [l / 2, 0.72, w / 2], [l / 2, 0.72, -w / 2], [-l / 2, 0.72, -w / 2], 0x8d9488, M.POOL); }
  for (const [x, z, a] of [[-1323.6, 247.6, 1.1], [-1327.6, 242.6, 1.1], [-1331.4, 237.5, 1.1], [-1290, 246, -0.7]]) mixer(k, x, z, a);
  for (const [s, l, c, load] of [[62, 34, 0x3f4a55, 0xb8b0a0], [104, 30, 0x6d3f33, 0xc8ad7d]]) { const [x, z, a] = berth(k.g, 12, s, 4.4); barge(k, x, z, a, l, c, load); } outfall(k, -1219.3, 283.5, 0.15, '37');
}

/** Register the works and yards. */
export function works(g: Game) {
  for (const [x, z, r] of [[-1312.4, 234.6, 12], [-1298.6, 230, 4], [-1301.2, 236.3, 4]]) clear(g, x, z, r); // the survey took the silo for a tree as well
  for (const [x, z] of [[-1312.4, 234.6], [-1298.6, 230], [-1301.2, 236.3]]) clear(g, x, z, 3, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1078, 160], [-1010, 166], [-990, 178], [-863, 308], [-866, 310], [-1080, 312.5]], { furniture: false, cars: false }); // stripped in October 2026
  // What grows and lies about on the lots comes in cells that show only from close by.
  const CELL = 90; let n = 0;
  for (const [L, seed, m] of [[NORTH, 5, 0.5], [SOUTH, 9, 0.5], [WEST, 13, 0.56], [FAR, 21, 0.54], [UPPER, 17, 0.58], [LOT, 27, 0.52]] as [number[], number, number][]) {
    const X = L.filter((_, i) => !(i % 2)), Z = L.filter((_, i) => i % 2);
    for (let x = Math.min(...X); x < Math.max(...X); x += CELL) for (let z = Math.min(...Z); z < Math.max(...Z); z += CELL) if (Array.from({ length: 36 }, (_, i) => inside(L, x + ((i % 6) + 0.5) * 15, z + (Math.floor(i / 6) + 0.5) * 15)).filter(Boolean).length > 1) { const bare = L === NORTH && x + CELL / 2 > -1060; group(g, `scrub${n++}`, x + CELL / 2, z + CELL / 2, 120, (k) => scrub(k, L, seed, bare ? 0.12 : m, [x, z, x + CELL, z + CELL])); }
  }
  group(g, 'works1', -955, 265, 230, site(northEast)); group(g, 'works2', -1110, 240, 230, site(northWest)); group(g, 'works3', -1055, 390, 230, site(south)); group(g, 'works4', -1240, 450, 230, site(west)); group(g, 'works5', -840, 435, 230, site(far1)); group(g, 'works6', -690, 520, 230, site(far2)); group(g, 'works7', -1170, 115, 230, site(upper)); group(g, 'works8', -975, 610, 230, site(lot1)); group(g, 'works9', -800, 640, 230, site(lot2)); group(g, 'concreteyard', -1300, 218, 'chunk', yard);
}
