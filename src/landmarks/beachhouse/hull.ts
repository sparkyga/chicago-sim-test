import { M, star } from '../../game/art';
import type { Builder } from '../../game/builder';
import { C } from '../../world/classes';
import type { Shape } from '../../world/build/shape';
import { Face, facing, type P3, type Prints, words } from '../shows/kit';
import { AFT, CEIL, CHANGE, type Edge, FORE, FUNNELS, GATES, gate, half, HALL, HEAD, inner, loop, low, MAIN, R0, R1, SHOP, stations, TOP } from './plan';

export const BLUE = 0x1e5a9b, WHITE = 0xf1f1ea, RED = 0xc02c22, DEEP = 0x16365f, TEAK = 0xb08a5c, BOOT = 0x8f2c24;
const FOOT = -1.2, TAU = 6.283185;

/** The hull leans in toward the ground: where the outline is at the foot. */
function base(e: Edge): [number, number] {
  const t = Math.max(0, (e.x - 18) / 33.3), k = Math.max(0, (-e.x - 36) / 15.25), s = Math.sign(e.z), z = Math.abs(e.z);
  return [e.x - 1.6 * t * t + 0.6 * k * k, s * Math.max(0, z - (0.32 + 0.75 * t ** 1.5 + 0.3 * k) * Math.min(1, z / 3))];
}
/** A point on the plating at height v, pushed out by `d`. */
export function skin(e: Edge, v: number, d = 0): P3 {
  const top = low(e.x), k = Math.max(0, Math.min(1, (top - v) / (top - FOOT))) ** 1.3, [bx, bz] = base(e);
  return [e.x + (bx - e.x) * k + e.nx * d, v, e.z + (bz - e.z) * k + e.nz * d];
}
/** Edge of the outline at a given x and side. */
export const edgeAt = (L: Edge[], x: number, side: number): Edge => { const S = L.filter((e) => e.side === side).sort((a, b) => a.x - b.x), i = Math.max(1, S.findIndex((e) => e.x >= x)), a = S[i - 1], b = S[i], f = (x - a.x) / (b.x - a.x || 1); return { x, z: a.z + (b.z - a.z) * f, nx: a.nx + (b.nx - a.nx) * f, nz: a.nz + (b.nz - a.nz) * f, side }; };

/** Plating, openings, name, portholes, and the walls the player bumps into. */
export function plating(B: Builder, glass: Shape, art: Prints) {
  const D = B.draw, L = loop(), n = L.length, TH = 0.3;
  const band = (a: Edge, b: Edge, v0: number | null, v1: number | null, h: number, m = 0, d = 0) => { const lo = (e: Edge) => skin(e, v0 ?? low(e.x), d), hi = (e: Edge) => skin(e, v1 ?? low(e.x), d); D.quad(lo(a), lo(b), hi(b), hi(a), h, m); };
  for (let i = 0; i < n; i++) {
    const a = L[i], b = L[(i + 1) % n], open = gate(a, b);
    if (!open) { band(a, b, FOOT, -0.05, BOOT); band(a, b, -0.05, 1.98, BLUE); band(a, b, 1.98, 2.1, WHITE); band(a, b, 2.1, HEAD, DEEP); }
    band(a, b, HEAD, null, WHITE);
    // Rubbing strake under the deck edge.
    const y = (e: Edge, v: number, d: number) => { const p = skin(e, low(e.x) + v, d); return p; };
    D.quad(y(a, -0.14, 0.07), y(b, -0.14, 0.07), y(b, 0.02, 0.07), y(a, 0.02, 0.07), DEEP); D.quad(y(a, 0.02, 0.07), y(b, 0.02, 0.07), y(b, 0.02, -0.1), y(a, 0.02, -0.1), DEEP); D.quad(y(a, -0.14, 0), y(b, -0.14, 0), y(b, -0.14, 0.07), y(a, -0.14, 0.07), DEEP);
    // Inside of the plating, where there are rooms behind it.
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x);
    if (x0 >= SHOP[0] - 1e-6 && x1 <= CHANGE[1] + 1e-6 && a.side === b.side) {
      const q = (e: Edge, v: number): P3 => { const p = skin(e, 0, -TH); return [p[0], v, p[2]]; }, top = low((x0 + x1) / 2);
      D.quad(q(b, open ? HEAD : 0), q(a, open ? HEAD : 0), q(a, top), q(b, top), WHITE);
      if (open) D.quad(q(a, HEAD), q(b, HEAD), skin(b, HEAD), skin(a, HEAD), WHITE);
    }
    // Solid shell: thin along the rooms, filled at both ends.
    if (x0 >= SHOP[0] - 1e-6 && x1 <= CHANGE[1] + 1e-6 && a.side === b.side) { const p = skin(a, 0.4), q = skin(b, 0.4), r = skin(b, 0.4, -TH - 0.1), s = skin(a, 0.4, -TH - 0.1); B.block([[p[0], p[2]], [q[0], q[2]], [r[0], r[2]], [s[0], s[2]]], open ? HEAD : FOOT, 2.6); }
  }
  // The closed ends are solid, apart from the stairs in the back funnel.
  const cut = FUNNELS[1] - R1;
  for (const [y0, y1, v] of [[FOOT, 2.6, 0.4], [1.0, 2.6, 1.75]]) { // the plating leans out: what stops the feet would let the head in
    const at = (e: Edge) => { const p = skin(e, v); return [p[0], p[2]] as [number, number]; }, part = (side: number, lo: number, hi: number) => [edgeAt(L, lo, side), ...L.filter((e) => e.side === side && e.x > lo + 0.01 && e.x < hi - 0.01).sort((a, b) => a.x - b.x), edgeAt(L, hi, side)].map(at);
    B.block(L.filter((e) => e.x >= CHANGE[1] - 1e-6).map(at), y0, y1);
    B.block([...part(1, -51, cut), ...part(-1, -51, cut).reverse()], y0, y1);
    for (const side of [1, -1]) B.block([[cut, side * 1.98], ...part(side, cut, SHOP[0]), [SHOP[0], side * 1.98]], y0, y1);
  }
  // Jambs of the openings.
  for (const [x0, x1, s] of GATES) for (const x of [x0, x1]) {
    const e = edgeAt(L, x, s), i = skin(e, 0, -TH - 0.02), d = x === x0 ? 1 : -1;
    const q = (v: number, d2: number): P3 => { const p = skin(e, v); return d2 ? [i[0], v, i[2]] : p; };
    for (let k = 0; k < 4; k++) { const v0 = FOOT + ((HEAD - FOOT) * k) / 4, v1 = FOOT + ((HEAD - FOOT) * (k + 1)) / 4; facing(D, q(v0, 0), q(v0, 1), q(v1, 1), q(v1, 0), [d, 0, 0], DEEP); }
    // Pillar on the outside.
    const f = new Face(D, 0, 0, 0, s, 0), u = s * x, z = Math.abs(skin(e, 1)[2]);
    f.bar(u - 0.16, FOOT, u + 0.16, HEAD + 0.12, z - 0.2, z + 0.12, WHITE); f.back(u - 0.16, FOOT, u + 0.16, HEAD + 0.12, z - 0.2, WHITE); B.block([[x - 0.16, s * (z - 0.2)], [x + 0.16, s * (z - 0.2)], [x + 0.16, s * (z + 0.12)], [x - 0.16, s * (z + 0.12)]], FOOT, HEAD);
  }
  // Sills between the floor inside and the steps.
  for (const [x0, x1, s] of GATES) for (let k = 0; k < 4; k++) {
    const a = x0 + ((x1 - x0) * k) / 4, b = x0 + ((x1 - x0) * (k + 1)) / 4, q = (x: number, i: number): [number, number, number] => [x, 0.007, s * (half(x) - i)];
    facing(D, q(a, 0.5), q(b, 0.5), q(b, 0.08), q(a, 0.08), [0, 1, 0], 0xcfc9bc, M.CONCRETE); facing(D, [a, -0.4, s * (half(a) - 0.08)], [b, -0.4, s * (half(b) - 0.08)], q(b, 0.08), q(a, 0.08), [0, 0, s], 0xcfc9bc, M.CONCRETE);
    B.floors.quad(B.world(...q(a, 0.6)), B.world(...q(b, 0.6)), B.world(...q(b, 0.05)), B.world(...q(a, 0.05)), 0.3, C.PAVED);
  }
  // Portholes.
  const hole = (x: number, s: number, lit: number) => {
    const e = edgeAt(L, x, s), p = skin(e, 1.32), r: [number, number] = [e.nz, -e.nx], l = Math.hypot(...r), F = new Face(D, p[0], 0, p[2], r[0] / l, r[1] / l), G = new Face(glass, p[0], 0, p[2], r[0] / l, r[1] / l);
    F.ring(0, 1.32, 0.27, 0.37, -0.12, 0.05, WHITE, 0, 0, 1, 14); G.disc(0, 1.32, 0.28, 0.012, 14, lit);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; F.bar(Math.cos(a) * 0.32 - 0.013, 1.32 + Math.sin(a) * 0.32 - 0.013, Math.cos(a) * 0.32 + 0.013, 1.32 + Math.sin(a) * 0.32 + 0.013, 0.05, 0.062, 0xb9bdb8); }
  };
  let k = 0;
  for (const s of [1, -1]) for (let x = -46.5; x <= 45; x += 2.45) if (!GATES.some(([a, b, g]) => g === s && x > a - 0.8 && x < b + 0.8) && !(x > 24.6 && x < 44) && !(s < 0 && x > 21.9 && x < 24.6)) hole(x, s, k++ % 3 ? 0xf0b968 : 0x2a2118);
  // Door of the lifeguard base on the port bow.
  { const e = edgeAt(L, 23.2, -1), p = skin(e, 1), F = new Face(D, p[0], 0, p[2], -1, 0); F.bar(-0.62, -0.42, 0.62, 2.0, -0.25, 0.05, WHITE); F.bar(-0.48, -0.36, 0.48, 1.88, -0.2, 0.075, RED); F.ring(0, 1.3, 0.14, 0.19, 0.05, 0.1, WHITE, 0, 0, 1, 12); new Face(glass, p[0], 0, p[2], -1, 0).disc(0, 1.3, 0.15, 0.085, 12, 0xf0b968); D.box(p[0], -0.44, p[2] - 0.55, 1.5, 0.12, 1.1, 0xb7b2a8, M.CONCRETE); art.on(F, art.paint(300, 62, (c, w, h) => { c.fillStyle = '#c02c22'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'LIFEGUARD BASE', w / 2, h / 2, w * 0.92, h * 0.74, '#fff'); }), -0.75, 2.02, 0.75, 2.33, 0.085); }

  // Name on both bows and on the stern, following the curve.
  const name = art.paint(1250, 84, (c, w, h) => { c.fillStyle = '#1e5a9b'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'NORTH AVENUE BEACH', w / 2, h / 2, w * 0.985, h * 0.98, '#f7f5ee', 800); });
  for (const s of [1, -1]) { const X = Array.from({ length: 19 }, (_, i) => 26 + i).map((x) => (s > 0 ? x : 70 - x)), E = X.map((x) => edgeAt(L, x, s)); art.strip(name, E.map((e) => skin(e, 0.72, 0.04)), E.map((e) => skin(e, 1.93, 0.04))); }
  const port = art.paint(520, 150, (c, w, h) => { c.fillStyle = '#1e5a9b'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'NORTH AVENUE BEACH', w / 2, h * 0.27, w * 0.95, h * 0.44, '#f7f5ee', 800); words(c, 'CHICAGO', w / 2, h * 0.74, w * 0.6, h * 0.4, '#f7f5ee', 700); });
  art.quad(port, [-50.86, 0.35, -3.1], [-50.86, 0.35, 3.1], [-51.08, 1.92, 3.1], [-51.08, 1.92, -3.1]);
  // Anchors.
  for (const s of [1, -1]) {
    const e = edgeAt(L, 46.4, s), p = skin(e, 1.2), l = Math.hypot(e.nx, e.nz), F = new Face(D, p[0], 0, p[2], e.nz / l, -e.nx / l), k0 = 0x2b3338;
    F.ring(0, 2.02, 0.08, 0.16, -0.1, 0.16, 0xd9dcd6, 0, 0, 1, 12); F.bar(-0.035, 1.02, 0.035, 1.95, 0.05, 0.13, k0); F.bar(-0.26, 1.72, 0.26, 1.79, 0.06, 0.12, k0); F.ring(0, 1.42, 0.38, 0.47, 0.04, 0.14, k0, 0, 0.56, 0.94, 9);
    for (const q of [1, -1]) { const o = [[q * 0.3, 1.24], [q * 0.52, 1.36], [q * 0.4, 1.5]]; F.slab(q > 0 ? o : o.reverse(), 0.05, 0.13, k0); }
  }
}

/** Both decks with their edges, steps and railings. */
export function decks(B: Builder) {
  const D = B.draw, X = stations(-51.25, 51.3, [AFT, FORE, ...FUNNELS.flatMap((f) => [f - R0, f + R0]), SHOP[0] - 5, CHANGE[1], HALL[0]]), f = B.floors, W = (p: P3) => B.world(p[0], p[1], p[2]);
  const up: P3 = [0, 1, 0], down: P3 = [0, -1, 0];
  /** Level or sloped strip, drawn from above and below, to walk on. */
  const plank = (x0: number, y0: number, a0: number, b0: number, x1: number, y1: number, a1: number, b1: number, th: number, color: number, code: number, ceil: boolean, cls: number = C.BOARDWALK) => {
    facing(D, [x0, y0, a0], [x1, y1, a1], [x1, y1, b1], [x0, y0, b0], up, color, code);
    if (ceil) facing(D, [x0, CEIL, a0], [x1, CEIL, a1], [x1, CEIL, b1], [x0, CEIL, b0], down, 0xffffff);
    f.quad(W([x0, y0, a0]), W([x1, y1, a1]), W([x1, y1, b1]), W([x0, y0, b0]), th, cls);
  };
  for (let i = 0; i + 1 < X.length; i++) {
    const x0 = X[i], x1 = X[i + 1], mid = (x0 + x1) / 2, main = mid > AFT && mid < FORE, rooms = mid > SHOP[0] - 5 && mid < CHANGE[1], hole = FUNNELS.some((q) => Math.abs(mid - q) < R0), i0 = main ? inner(Math.max(AFT, x0)) : 0, i1 = main ? inner(Math.min(FORE, x1)) : 0;
    for (const s of [1, -1]) plank(x0, low(x0), s * i0, s * half(x0), x1, low(x1), s * i1, s * half(x1), low(mid) - CEIL, 0xa9b7bd, M.BOARDS, rooms);
    if (!main) continue;
    const th = rooms ? MAIN - CEIL : 0.3;
    if (hole) for (const s of [1, -1]) plank(x0, MAIN, s * R0, s * i0, x1, MAIN, s * R0, s * i1, th, TEAK, M.BOARDS, rooms); else plank(x0, MAIN, -i0, i0, x1, MAIN, -i1, i1, th, TEAK, M.BOARDS, rooms);
    for (const s of [1, -1]) { facing(D, [x0, low(x0) - 0.02, s * i0], [x1, low(x1) - 0.02, s * i1], [x1, MAIN, s * i1], [x0, MAIN, s * i0], [0, 0, s], WHITE); }
  }
  for (const [x, d] of [[AFT, -1], [FORE, 1]]) facing(D, [x, low(x) - 0.02, -inner(x)], [x, low(x) - 0.02, inner(x)], [x, MAIN, inner(x)], [x, MAIN, -inner(x)], [d, 0, 0], WHITE);
  // Ground floor, a little above the highest ground under it.
  const G = stations(SHOP[0] - 5, CHANGE[1] + 0.3, FUNNELS), wide = (x: number) => half(x) - 0.45;
  for (let i = 0; i + 1 < G.length; i++) { const [x0, x1] = [G[i], G[i + 1]]; facing(D, [x0, 0, -wide(x0)], [x1, 0, -wide(x1)], [x1, 0, wide(x1)], [x0, 0, wide(x0)], up, 0xb9b6ad, M.TILE); f.quad(W([x0, 0, -wide(x0)]), W([x1, 0, -wide(x1)]), W([x1, 0, wide(x1)]), W([x0, 0, wide(x0)]), 0.3, C.PAVED); }

  // Steps between the decks, two on each side.
  const STEPS = [13.8, -30.5], GAP = 1.55;
  for (const x of STEPS) for (const s of [1, -1]) B.stairs(x, low(x), s * (inner(x) + 1.15), x, MAIN - 0.006, s * inner(x), GAP * 2, 0xd8d6cc, 0, C.BOARDWALK);
  // Railings: white pipes, blue handrail.
  const rail = (a: P3, b: P3, h = 1.05, last = false) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 1.9)), at = (k: number, y: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + y, a[2] + (b[2] - a[2]) * k];
    for (let i = 0; i < n + (last ? 1 : 0); i++) D.beam(at(i / n, 0), at(i / n, h + 0.01), 0.045, WHITE);
    D.beam(at(0, h), at(1, h), 0.065, BLUE); for (const k of [0.3, 0.62]) D.beam(at(0, h * k), at(1, h * k), 0.028, WHITE);
    B.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h);
  };
  const R = stations(-51.25, 51.3), rim = (x: number, s: number): P3 => [x - (x > 50 ? 0.35 : x < -50.5 ? -0.12 : 0), low(x), s * Math.max(0, half(x) - 0.14)];
  for (const s of [1, -1]) for (let i = 0; i + 1 < R.length; i++) if (R[i] < 41.5) rail(rim(R[i], s), rim(R[i + 1], s));
  rail(rim(-51.25, 1), rim(-51.25, -1));
  // The bow is closed by a bulwark instead.
  const bow = loop().filter((e) => e.x > 41.2), H = (e: Edge) => 0.82 + 0.3 * Math.max(0, (e.x - 42) / 9.3);
  for (const e of [bow[0], bow[bow.length - 1]]) { const o = (v: number, d: number): P3 => [e.x + e.nx * d, low(e.x) + v, e.z + e.nz * d]; facing(D, o(0, 0), o(0, -0.1), o(H(e), 0), o(H(e), 0.1), [-1, 0, 0], WHITE); facing(D, o(H(e) - 0.07, -0.05), o(H(e) - 0.07, 0.13), o(H(e), 0.13), o(H(e), -0.05), [-1, 0, 0], BLUE); }
  for (let i = 0; i + 1 < bow.length; i++) {
    const [a, b] = [bow[i], bow[i + 1]], o = (e: Edge, v: number, d: number): P3 => [e.x + e.nx * d, low(e.x) + v, e.z + e.nz * d];
    D.quad(o(a, 0, 0.0), o(b, 0, 0.0), o(b, H(b), 0.1), o(a, H(a), 0.1), WHITE); D.quad(o(b, 0, -0.1), o(a, 0, -0.1), o(a, H(a), 0), o(b, H(b), 0), WHITE); D.quad(o(a, H(a), 0.13), o(b, H(b), 0.13), o(b, H(b), -0.05), o(a, H(a), -0.05), BLUE); D.quad(o(a, H(a) - 0.07, 0.13), o(b, H(b) - 0.07, 0.13), o(b, H(b), 0.13), o(a, H(a), 0.13), BLUE);
    B.fence(a.x - a.nx * 0.06, a.z - a.nz * 0.06, b.x - b.nx * 0.06, b.z - b.nz * 0.06, 3.0, 4.75);
  }
  // Around the raised deck, open at the steps and where the difference is only a step.
  const M0 = stations(-42, 36, STEPS.flatMap((x) => [x - GAP, x + GAP]));
  for (const s of [1, -1]) for (let i = 0; i + 1 < M0.length; i++) { const [a, b] = [M0[i], M0[i + 1]], m = (a + b) / 2; if (STEPS.some((x) => Math.abs(m - x) < GAP)) continue; rail([a, MAIN, s * (inner(a) - 0.08)], [b, MAIN, s * (inner(b) - 0.08)], 0.95, i + 2 === M0.length || STEPS.some((x) => Math.abs((b + M0[i + 2]) / 2 - x) < GAP)); }
}

/** Walls of a round tower, seen from inside. */
export function bore(S: Shape, cx: number, cz: number, r: number, y0: number, y1: number, h: number, m = 0, n = 24, skip: (i: number) => boolean = () => false) {
  for (let i = 0; i < n; i++) { if (skip(i)) continue; const p = (k: number, y: number): P3 => [cx + Math.cos((k / n) * TAU) * r, y, cz + Math.sin((k / n) * TAU) * r]; const a = ((i + 0.5) / n) * TAU; facing(S, p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), [-Math.cos(a), 0, -Math.sin(a)], h, m); }
}

/** The two red funnels. Both are hollow, open at the top, and hold a spiral stair between the floors. */
export function funnels(B: Builder, art: Prints) {
  const D = B.draw, n = 24, DOOR = (i: number) => i === 0 || i === n - 1, L = 2.15, U = MAIN + 2.15;
  // The city flag goes around twice.
  const flag = art.paint(1250, 128, (c, w, h) => { for (let k = 0; k < 2; k++) { c.save(); c.translate((k * w) / 2, 0); c.beginPath(); c.rect(-3, -3, w / 2 + 6, h + 6); c.clip(); c.fillStyle = '#f7f5ee'; c.fillRect(-4, -4, w, h + 8); c.fillStyle = '#8fcbe8'; c.fillRect(-4, h * 0.02, w, h * 0.19); c.fillRect(-4, h * 0.79, w, h * 0.19); for (let i = 0; i < 4; i++) star(c, (w / 2) * (0.2 + 0.2 * i), h / 2, h * 0.22); c.restore(); } });
  for (const cx of FUNNELS) {
    const p = (i: number, r: number, y: number): P3 => [cx + Math.cos((i / n) * TAU) * r, y, Math.sin((i / n) * TAU) * r], out = (i: number): P3 => { const a = ((i + 0.5) / n) * TAU; return [Math.cos(a), 0, Math.sin(a)]; };
    const ring = (i: number, y0: number, y1: number) => {
      const a = out(i), b: P3 = [-a[0], 0, -a[2]];
      const cut = [y0, ...[7.2, 10.55].filter((y) => y > y0 && y < y1), y1];
      for (let k = 0; k + 1 < cut.length; k++) facing(D, p(i, R1, cut[k]), p(i + 1, R1, cut[k]), p(i + 1, R1, cut[k + 1]), p(i, R1, cut[k + 1]), a, cut[k] >= 10.5 ? DEEP : RED);
      facing(D, p(i, R0, y0), p(i + 1, R0, y0), p(i + 1, R0, y1), p(i, R0, y1), b, 0xe7e2d6);
      const q = (j: number, r: number): [number, number] => { const v = p(j, r, 0); return [v[0], v[2]]; };
      B.block([q(i, R1), q(i + 1, R1), q(i + 1, R0), q(i, R0)], y0, y1);
    };
    for (let i = 0; i < n; i++) {
      if (DOOR(i)) { ring(i, L, MAIN - 0.2); ring(i, U, TOP); for (const [y, d] of [[L, -1], [U, -1]]) facing(D, p(i, R0, y), p(i + 1, R0, y), p(i + 1, R1, y), p(i, R1, y), [0, d, 0], RED); } else ring(i, -0.05, TOP);
      facing(D, p(i, R0, TOP), p(i + 1, R0, TOP), p(i + 1, R1, TOP), p(i, R1, TOP), [0, 1, 0], DEEP);
      facing(D, p(i, R1 + 0.09, TOP - 0.16), p(i + 1, R1 + 0.09, TOP - 0.16), p(i + 1, R1 + 0.09, TOP), p(i, R1 + 0.09, TOP), out(i), DEEP); facing(D, p(i, R1, TOP), p(i + 1, R1, TOP), p(i + 1, R1 + 0.09, TOP), p(i, R1 + 0.09, TOP), [0, 1, 0], DEEP); facing(D, p(i, R1, TOP - 0.16), p(i + 1, R1, TOP - 0.16), p(i + 1, R1 + 0.09, TOP - 0.16), p(i, R1 + 0.09, TOP - 0.16), [0, -1, 0], DEEP);
    }
    // Door jambs and frames.
    for (const [y0, y1] of [[0, L], [MAIN, U]]) for (const s of [1, -1]) { const i = s; facing(D, p(i, R0, y0), p(i, R1, y0), p(i, R1, y1), p(i, R0, y1), [0, 0, -s], 0xe7e2d6); D.beam([p(i, R1, 0)[0] + 0.02, y0, p(i, R1, 0)[2]], [p(i, R1, 0)[0] + 0.02, y1 + 0.08, p(i, R1, 0)[2]], 0.12, WHITE); }
    for (const y of [L, U]) D.beam([p(1, R1, 0)[0] + 0.05, y + 0.05, p(1, R1, 0)[2]], [p(-1, R1, 0)[0] + 0.05, y + 0.05, p(-1, R1, 0)[2]], 0.12, WHITE);
    const pts = (y: number) => Array.from({ length: 49 }, (_, i) => { const a = -((i / 48) * TAU) + 0.5; return [cx + Math.cos(a) * (R1 + 0.02), y, Math.sin(a) * (R1 + 0.02)]; });
    art.strip(flag, pts(8.0), pts(9.75));

    // Spiral stair: one turn from the floor to the deck, both doors on the same side.
    const N = 21, a0 = 20 / 360, a1 = 340 / 360, r0 = 0.2, at = (t: number, r: number, y: number): P3 => [cx + Math.cos(t * TAU) * r, y, Math.sin(t * TAU) * r];
    const f = B.floors, W = (q: P3) => B.world(q[0], q[1], q[2]);
    for (let i = 0; i < N; i++) {
      const t0 = a0 + ((a1 - a0) * i) / N, t1 = a0 + ((a1 - a0) * (i + 1)) / N, y = (MAIN * (i + 1)) / N, y0 = (MAIN * i) / N;
      facing(D, at(t0, r0, y), at(t0, R0, y), at(t1, R0, y), at(t1, r0, y), [0, 1, 0], 0xc9c4b8, M.CONCRETE); facing(D, at(t0, r0, y0 - 0.05), at(t0, R0, y0 - 0.05), at(t0, R0, y), at(t0, r0, y), [Math.sin(t0 * TAU), 0, -Math.cos(t0 * TAU)], 0xb4afa3); facing(D, at(t0, r0, y - 0.2), at(t0, R0, y - 0.2), at(t1, R0, y - 0.2), at(t1, r0, y - 0.2), [0, -1, 0], 0xd8d4c9); facing(D, at(t1, r0, y - 0.2), at(t1, R0, y - 0.2), at(t1, R0, y), at(t1, r0, y), [-Math.sin(t1 * TAU), 0, Math.cos(t1 * TAU)], 0xb4afa3);
      facing(D, at(t0 + 0.004, R0 - 0.02, y), at(t0 + 0.004, R0 - 0.05, y), at(t0 + 0.004, R0 - 0.05, y + 0.012), at(t0 + 0.004, R0 - 0.02, y + 0.012), [0, 1, 0], RED);
      f.quad(W(at(t0, 0, y0)), W(at(t0, R0 + 0.1, y0)), W(at(t1, R0 + 0.1, y)), W(at(t1, 0, y)), 0.2, C.STEPS);
    }
    // Landing at the top, newel post, handrails, and a guard over the stairwell.
    for (let i = 0; i < 4; i++) { const t0 = a1 + ((1 + a0 - a1) * i) / 4, t1 = a1 + ((1 + a0 - a1) * (i + 1)) / 4; facing(D, at(t0, r0, MAIN - 0.005), at(t0, R0 + 0.05, MAIN - 0.005), at(t1, R0 + 0.05, MAIN - 0.005), at(t1, r0, MAIN - 0.005), [0, 1, 0], 0xc9c4b8, M.CONCRETE); facing(D, at(t0, r0, MAIN - 0.2), at(t0, R0 + 0.05, MAIN - 0.2), at(t1, R0 + 0.05, MAIN - 0.2), at(t1, r0, MAIN - 0.2), [0, -1, 0], 0xd8d4c9); f.quad(W(at(t0, 0, MAIN)), W(at(t0, R0 + 0.1, MAIN)), W(at(t1, R0 + 0.1, MAIN)), W(at(t1, 0, MAIN)), 0.2, C.STEPS); }
    facing(D, at(a0, r0, MAIN - 0.2), at(a0, R0, MAIN - 0.2), at(a0, R0, MAIN), at(a0, r0, MAIN), [-Math.sin(a0 * TAU), 0, Math.cos(a0 * TAU)], 0xb4afa3);
    B.column(cx, 0, -0.05, MAIN + 1.12, r0, 0xf1f1ea, 0, 12); D.ball(cx, MAIN + 1.16, 0, 0.23, 0.12, 0.23, 12, BLUE);
    const g0 = at(a0, r0, MAIN), g1 = at(a0, R0, MAIN); B.rail(g0[0], g0[1], g0[2], g1[0], g1[1], g1[2], 1.05, WHITE);
    D.tube(Array.from({ length: 43 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / 42; return at(t, R0 - 0.07, (MAIN * i) / 42 + 0.95); }), Array(43).fill(0.022), 6, BLUE);
    // Lamps on the wall.
    for (const [t, y] of [[0.3, 2.9], [0.62, 4.6], [0.92, 6.4]]) { const q = at(t, R0 - 0.06, y); D.ball(q[0], q[1], q[2], 0.09, 0.09, 0.09, 8, 0xffedc9, M.LAMP); }
  }
}
