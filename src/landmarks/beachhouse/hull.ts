import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { lambert } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { Face, facing, type P3, type Prints, words } from '../shows/kit';
import { AFT, BACK, CEIL, CHANGE, type Edge, FORE, FUNNELS, GATES, gate, half, HALL, HEAD, inner, LANES, loop, low, MAIN, R0, R1, rim, SHOP, STAIR, stations, STEM, STERN, TOP, under, wall } from './plan';

export const BLUE = 0x3a7fc0, WHITE = 0xfbf9f1, RED = 0xc42e2b, DEEP = 0x234f85, TEAK = 0xb08a5c, PALE = 0xd1cbbd;
const WALK = 0xc4beb1, BLACK = 0x26282b, TAU = 6.283185, LAMPS = 2.7;

/** Paint under the overhanging deck. At night lamps in its ceiling, one every few metres, light up the white walls below. */
export const litWall = () => lambert({
  name: 'beachwall',
  vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;', vBegin: 'vCol = pcol;\nvOP = position;', fHead: 'varying vec4 vCol;\nvarying vec3 vOP;',
  color: `diffuseColor.rgb = weathered(pow(vCol.rgb, vec3(2.2)), n, w, 0.2);
    float d = (fract(vOP.x / ${LAMPS.toFixed(1)}) - 0.5) * ${LAMPS.toFixed(1)}, y = 2.75 - vOP.y, k = abs(n.y) > 0.5 ? 0.42 : 0.24 + 0.55 / pow(d * d + y * y + 0.42, 1.1);
    glow = diffuseColor.rgb * (vec3(1.0, 0.95, 0.84) * min(k, 1.5) * uNight + vec3(0.15, 0.13, 0.1) * (1.0 - uNight));`,
  glow: '',
});

/** Edge of an outline at a given x and side. */
export const edgeAt = (L: Edge[], x: number, side: number): Edge => { const S = L.filter((e) => e.side === side).sort((a, b) => a.x - b.x), i = Math.max(1, S.findIndex((e) => e.x >= x)), a = S[i - 1], b = S[i], f = (x - a.x) / (b.x - a.x || 1); return { x, z: a.z + (b.z - a.z) * f, nx: a.nx + (b.nx - a.nx) * f, nz: a.nz + (b.nz - a.nz) * f, side }; };

/** What is on the walls, stern to bow: portholes, doors, windows, boards with notices. */
type Item = [number, 'o' | 'd' | 'D' | 'r' | 'w' | 's' | 'n', string?];
const LAKE: Item[] = [[-46.2, 'w'], [-44.2, 'd', 'OFFICE'], [-41.4, 'n'], [-38.8, 'o'], [-35.2, 'D', 'BEACH PATROL'], [-31.6, 'o'], [-28.6, 'd', 'WOMEN'], [-25.7, 'o'], [-22.8, 'd', 'MEN'], [-20, 'o'], [-9, 'o'], [-6, 'o'], [-3, 'o'], [0.6, 'd'], [20.2, 'o'], [23, 'r', 'FIRST AID'], [25.8, 'o'], [28.8, 's'], [31.8, 'o'], [34.6, 'd'], [37.4, 'w'], [39.8, 'o']];
const CITY: Item[] = [[-46.2, 'w'], [-44, 'd'], [-41, 'o'], [-36.8, 'D', 'STORES'], [-32.6, 'o'], [-29.7, 'n'], [-26.6, 'o'], [-23.2, 'o'], [-19.6, 'd', 'SHOWERS'], [-16.2, 'o'], [-12.8, 'o'], [-9.4, 'd', 'TOILETS'], [-6, 'o'], [-2.6, 'o'], [0.8, 'o'], [20.4, 'o'], [23.4, 'd'], [26.6, 'o'], [29.8, 'o'], [33, 'D'], [36.6, 'o'], [39.8, 'o']];
/** Where the rail along the walk is open. */
const OPEN = { 1: [[-42, -38.4], [-28.6, -25], [-17.8, -11], [3.4, 13.8], [18.6, 26], [34.4, 38]], [-1]: [[-45.5, -42.5], [-38.8, -34.8], [-24, -21], [-10.8, -8], [3.4, 13.8], [18.6, 25], [31, 35]] } as Record<number, number[][]>;

/** Ground floor from outside: white walls with blue doors and round blue windows, set back under the deck, with a walk of concrete around them, thin posts at
 *  its edge and lamps overhead. `lit` takes whatever those lamps light up. `ground` tells how high the sand lies: from the edge of the walk
 *  concrete slopes down to it, so one can go up anywhere. */
export function front(B: Builder, lit: Shape, art: Prints, ground: (x: number, z: number) => number) {
  const D = B.draw, L = loop(wall, STERN, STEM), n = L.length, TH = 0.22, p = (e: Edge, y: number, d = 0): P3 => [e.x + e.nx * d, y, e.z + e.nz * d], P = (e: Edge, d = 0): [number, number] => [e.x + e.nx * d, e.z + e.nz * d];
  /** A face on the wall at x, u to the right as seen from outside. */
  const on = (S: Shape, x: number, s: number) => { const e = edgeAt(L, x, s), l = Math.hypot(e.nx, e.nz); return new Face(S, e.x, 0, e.z, e.nz / l, -e.nx / l); };
  for (let i = 0; i < n; i++) {
    const a = L[i], b = L[(i + 1) % n], open = gate(a, b), foot = open ? HEAD : -0.04, rooms = Math.min(a.x, b.x) >= SHOP[0] - 1e-6 && Math.max(a.x, b.x) <= CHANGE[1] + 1e-6 && a.side === b.side;
    lit.quad(p(a, foot), p(b, foot), p(b, under(b.x)), p(a, under(a.x)), WHITE);
    if (!rooms) continue;
    D.quad(p(b, open ? HEAD : 0, -TH), p(a, open ? HEAD : 0, -TH), p(a, CEIL, -TH), p(b, CEIL, -TH), WHITE); if (open) D.quad(p(b, HEAD, -TH), p(b, HEAD), p(a, HEAD), p(a, HEAD, -TH), WHITE);
    B.block([P(a), P(b), P(b, -TH), P(a, -TH)], open ? HEAD : -0.6, 2.7);
  }
  // Both ends are closed and solid, apart from the stairs in the back funnel.
  const cut = FUNNELS[1] - R1, part = (side: number, lo: number, hi: number) => [edgeAt(L, lo, side), ...L.filter((e) => e.side === side && e.x > lo + 0.01 && e.x < hi - 0.01).sort((a, b) => a.x - b.x), edgeAt(L, hi, side)].map((e) => P(e));
  B.block(L.filter((e) => e.x >= CHANGE[1] - 1e-6).map((e) => P(e)), -0.6, 2.7); B.block([...part(1, STERN + 0.05, cut), ...part(-1, STERN + 0.05, cut).reverse()], -0.6, 2.7); for (const s of [1, -1]) B.block([[cut, s * 1.98], ...part(s, cut, SHOP[0]), [SHOP[0], s * 1.98]], -0.6, 2.7);
  // Frames around the three ways in.
  for (const [x0, x1, s] of GATES) {
    const a = edgeAt(L, x0, s), b = edgeAt(L, x1, s);
    for (const [e, d] of [[a, 1], [b, -1]] as const) { facing(D, p(e, 0, 0), p(e, 0, -TH), p(e, HEAD, -TH), p(e, HEAD, 0), [d, 0, 0], WHITE); const q = p(e, 0, -TH / 2); D.box(q[0], HEAD / 2, q[2], 0.16, HEAD, TH + 0.12, BLUE, 0, 'b'); B.block([[q[0] - 0.08, q[2] - 0.17], [q[0] + 0.08, q[2] - 0.17], [q[0] + 0.08, q[2] + 0.17], [q[0] - 0.08, q[2] + 0.17]], 0, HEAD); }
    D.beam(p(a, HEAD + 0.04, 0.03), p(b, HEAD + 0.04, 0.03), 0.13, BLUE);
  }
  for (const [s, list] of [[1, LAKE], [-1, CITY]] as const) for (const [x, kind, text] of list) {
    const F = on(lit, x, s), v = under(x);
    if (kind === 'o') { F.ring(0, 1.52, 0.42, 0.53, 0, 0.055, BLUE, 0, 0, 1, 18); F.disc(0, 1.52, 0.43, 0.014, 18, 0x3e6aa3); F.disc(0.1, 1.62, 0.2, 0.02, 12, 0x5d87ba); }
    else if (kind === 'w' || kind === 's') { const w = kind === 'w' ? 0.38 : 0.72, y0 = 0.98, y1 = 2.12; F.rect(-w, y0, w, y1, 0.012, 0x2c4a74); F.rect(-w + 0.06, y0 + 0.5, w - 0.06, y1 - 0.06, 0.018, 0x4f79ab); for (const [a, b, c, d] of [[-w - 0.09, y0 - 0.09, w + 0.09, y0], [-w - 0.09, y1, w + 0.09, y1 + 0.09], [-w - 0.09, y0, -w, y1], [w, y0, w + 0.09, y1]]) F.bar(a, b, c, d, 0, 0.055, BLUE); }
    else if (kind === 'n') for (const u of [-0.55, 0.55]) { F.bar(-0.42 + u, 0.95, 0.42 + u, 2.05, 0, 0.05, 0xdcd6c6); F.rect(-0.35 + u, 1.02, 0.35 + u, 1.98, 0.054, 0xfbfaf4); for (let i = 0; i < 5; i++) F.rect(-0.27 + u, 1.82 - i * 0.16, (i === 4 ? 0.02 : 0.27) + u, 1.87 - i * 0.16, 0.058, i ? 0x8a8f94 : BLUE); }
    else { const w = kind === 'D' ? 1.02 : 0.48, c = kind === 'r' ? 0xb3262d : BLUE; F.bar(-w, 0.0, w, 2.12, 0, 0.05, c); if (kind === 'D') F.rect(-0.012, 0.04, 0.012, 2.08, 0.054, DEEP); F.bar(w - 0.17, 0.98, w - 0.11, 1.16, 0.05, 0.1, 0xd9d6cc); }
    if (text) art.on(F, art.paint(150, 34, (c, w, h) => { c.fillStyle = '#f7f5ee'; c.fillRect(-4, -4, w + 8, h + 8); words(c, text, w / 2, h / 2, w * 0.92, h * 0.74, kind === 'r' ? '#b3262d' : '#1f4379'); }), -0.5, v - 0.42, 0.5, v - 0.19, 0.03);
  }
  // Seams between the panels of the wall.
  for (const s of [1, -1]) for (let x = -44.6; x < 42; x += 5.1) if (!GATES.some(([a, b, g]) => g === s && x > a - 0.4 && x < b + 0.4)) on(lit, x, s).bar(-0.014, 0, 0.014, under(x), 0, 0.007, 0xc3c2b8);

  // The walk, and the ceiling over it with an opening for the stairs.
  const X = stations(-51.25, 51.3, [STERN, STEM, STAIR.x0 + 0.9, STAIR.x1]), f = B.floors, W = (q: P3) => B.world(q[0], q[1], q[2]);
  for (let i = 0; i + 1 < X.length; i++) for (const s of [1, -1]) {
    const x0 = X[i], x1 = X[i + 1], m = (x0 + x1) / 2, w = (x: number) => (m < STERN || m > STEM ? 0 : wall(x)), hole = m > STAIR.x0 + 0.9 && m < STAIR.x1, top = (a: (x: number) => number, b: (x: number) => number) => facing(lit, [x0, under(x0), s * a(x0)], [x1, under(x1), s * a(x1)], [x1, under(x1), s * b(x1)], [x0, under(x0), s * b(x0)], [0, -1, 0], 0xe6e4da);
    if (hole) { top(w, () => STAIR.z - STAIR.w / 2 - 0.06); top(() => STAIR.z + STAIR.w / 2 + 0.06, half); } else top(w, half);
    const out = (x: number) => half(x) + 0.12, q: P3[] = [[x0, 0, s * Math.max(0, w(x0) - 0.05)], [x1, 0, s * Math.max(0, w(x1) - 0.05)], [x1, 0, s * out(x1)], [x0, 0, s * out(x0)]]; facing(lit, q[0], q[1], q[2], q[3], [0, 1, 0], WALK);
    const foot = (x: number): P3 => { const z = out(x), h = ground(x, s * (z + 1.6)), w = Math.min(3.2, Math.max(1.3, -h * 4.2)); return [x, ground(x, s * (z + w)) - 0.05, s * (z + w)]; }, a = foot(x0), b = foot(x1); facing(D, a, b, q[2], q[3], [0, 1, 0], PALE, M.CONCRETE); f.quad(W(a), W(b), W(q[2]), W(q[3]), 0.3, C.PAVED);
    f.quad(W(q[0]), W(q[1]), W(q[2]), W(q[3]), 0.3, C.PAVED); B.block(q.map((v): [number, number] => [v[0], v[2]]), -1.4, -0.05);
  }
  for (const s of [1, -1]) {
    for (let x = -49.2; x < 50; x += 4.96) if (!GATES.some(([a, b, g]) => g === s && x > a + 0.6 && x < b - 0.6)) { const z = s * Math.max(0.1, half(x) - 0.3); B.column(x, z, -0.02, under(x) + 0.02, 0.055, DEEP, 0, 8); D.box(x, under(x) - 0.05, z, 0.2, 0.08, 0.2, DEEP, 0, 't'); }
    for (let k = Math.ceil(STERN / LAMPS + 1); (k + 0.5) * LAMPS < STEM - 2; k++) { const x = (k + 0.5) * LAMPS; D.box(x, under(x) - 0.035, s * (wall(x) + 0.55), 0.34, 0.07, 0.22, 0xfff3da, M.LAMP, 't'); }
    // Two pipes along the edge, open where people come and go.
    for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1], m = (a + b) / 2; if (Math.abs(m) > 48.5 || OPEN[s].some(([u, v]) => m > u && m < v)) continue; const z = (x: number) => s * (half(x) - 0.12); for (const y of [0.45, 0.88]) D.beam([a, y, z(a)], [b, y, z(b)], 0.042, BLUE); for (const x of [a, m]) D.beam([x, 0, z(x)], [x, 0.9, z(x)], 0.042, BLUE); B.fence(a, z(a), b, z(b), -0.4, 0.92); }
  }
  // The blue stairs up to the deck.
  for (const s of [1, -1]) {
    const { x0, x1, z, w } = STAIR, y1 = low(x1); B.stairs(x0, 0, s * z, x1, y1, s * z, w, 0x6f8fbd, 0, C.STEPS); facing(D, [x0 + 0.35, 0.02, s * z - w / 2], [x1, y1 - 0.24, s * z - w / 2], [x1, y1 - 0.24, s * z + w / 2], [x0 + 0.35, 0.02, s * z + w / 2], [0, -1, 0], DEEP);
    for (const e of [1, -1]) { const v = s * z + e * (w / 2 + 0.05); D.beam([x0, 0.06, v], [x1, y1 + 0.02, v], 0.2, BLUE); pipes(B, [[x0, 0, v], [x1, y1, v]]); }
  }
}

/** Heights of the pipes and of the wires between them, as parts of the whole railing. */
const RAILS = [1, 0.6, 0.2], WIRES = [0.8, 0.4];
/** Blue pipe railing through points on the floor. */
export function pipes(B: Builder, pts: P3[], h = 1.08) {
  const D = B.draw;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 1.9)), at = (k: number, y: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + y, a[2] + (b[2] - a[2]) * k];
    for (let j = 0; j < n + (i + 2 === pts.length ? 1 : 0); j++) D.beam(at(j / n, -0.02), at(j / n, h), 0.055, BLUE); for (const k of RAILS) D.beam(at(0, h * k), at(1, h * k), 0.055, BLUE); for (const k of WIRES) D.beam(at(0, h * k), at(1, h * k), 0.014, 0x8f989e);
    B.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h);
  }
}

/** The roof that reaches out over the walk, and on it the raised deck behind a white parapet with blue edges and a railing. */
export function decks(B: Builder) {
  const D = B.draw, cut = [STAIR.x0 + 0.9, STAIR.x1], gap = [STAIR.deck - STAIR.gap, STAIR.deck + STAIR.gap], port = [LANES.x - STAIR.gap, LANES.x + STAIR.gap], X = stations(-51.25, 51.3, [AFT, FORE, ...FUNNELS.flatMap((f) => [f - R0, f + R0]), SHOP[0] - 5, CHANGE[1], HALL[0], ...cut, ...gap, ...port]), f = B.floors, W = (p: P3) => B.world(p[0], p[1], p[2]);
  const up: P3 = [0, 1, 0], down: P3 = [0, -1, 0];
  /** Level or sloped strip, drawn from above and below, to walk on. */
  const plank = (x0: number, y0: number, a0: number, b0: number, x1: number, y1: number, a1: number, b1: number, th: number, color: number, code: number, ceil: [number, number, number, number] | null, cls: number = C.PAVED) => {
    facing(D, [x0, y0, a0], [x1, y1, a1], [x1, y1, b1], [x0, y0, b0], up, color, code); if (ceil) facing(D, [x0, CEIL, ceil[0]], [x1, CEIL, ceil[2]], [x1, CEIL, ceil[3]], [x0, CEIL, ceil[1]], down, 0xffffff);
    f.quad(W([x0, y0, a0]), W([x1, y1, a1]), W([x1, y1, b1]), W([x0, y0, b0]), th, cls);
  };
  for (let i = 0; i + 1 < X.length; i++) {
    const x0 = X[i], x1 = X[i + 1], mid = (x0 + x1) / 2, main = mid > AFT && mid < FORE, rooms = mid > SHOP[0] - 5 && mid < CHANGE[1], hole = FUNNELS.some((q) => Math.abs(mid - q) < R0), i0 = main ? inner(Math.max(AFT, x0)) : 0, i1 = main ? inner(Math.min(FORE, x1)) : 0, open = mid > cut[0] && mid < cut[1], z0 = STAIR.z - STAIR.w / 2 - 0.06, z1 = STAIR.z + STAIR.w / 2 + 0.06;
    for (const s of [1, -1]) {
      const c = rooms ? [s * i0, s * (wall(x0) - 0.1), s * i1, s * (wall(x1) - 0.1)] as [number, number, number, number] : null, r = (a0: number, b0: number, a1: number, b1: number, k: typeof c) => plank(x0, low(x0), s * a0, s * b0, x1, low(x1), s * a1, s * b1, 0.24, PALE, M.CONCRETE, k);
      if (open) { r(i0, z0, i1, z0, c); r(z1, half(x0), z1, half(x1), null); } else r(i0, half(x0), i1, half(x1), c);
    }
    if (!main) continue;
    const th = rooms ? MAIN - CEIL : 0.3, y0 = MAIN; const floor = (a0: number, b0: number, a1: number, b1: number) => plank(x0, y0, a0, b0, x1, y0, a1, b1, th, 0xdad5c9, M.CONCRETE, rooms ? [a0, b0, a1, b1] : null);
    if (hole) for (const s of [1, -1]) floor(s * R0, s * i0, s * R0, s * i1); else floor(-i0, i0, -i1, i1);
    // The parapet: a white band, blue at its foot and along its top, and on it a pipe railing as far as guests get.
    for (const s of [1, -1]) {
      const way = (mid > gap[0] && mid < gap[1]) || (s < 0 && mid > port[0] && mid < port[1]), p = (x: number, y: number, d: number): P3 => [x, y, s * ((x === x0 ? i0 : i1) + d)], strip = (lo: (x: number) => number, hi: (x: number) => number, d: number, n: number, h: number) => facing(D, p(x0, lo(x0), d), p(x1, lo(x1), d), p(x1, hi(x1), d), p(x0, hi(x0), d), [0, 0, s * n], h);
      if (way) { strip((x) => low(x) - 0.02, () => MAIN, 0, 1, WHITE); continue; }
      strip((x) => low(x) - 0.02, rim, 0, 1, WHITE); strip((x) => low(x), (x) => low(x) + 0.13, 0.05, 1, BLUE); strip(() => MAIN, rim, -0.17, -1, WHITE);
      strip((x) => rim(x) - 0.2, (x) => rim(x) + 0.05, 0.06, 1, BLUE); strip((x) => Math.max(MAIN, rim(x) - 0.1), (x) => rim(x) + 0.05, -0.22, -1, BLUE); facing(D, p(x0, rim(x0) + 0.05, -0.22), p(x1, rim(x1) + 0.05, -0.22), p(x1, rim(x1) + 0.05, 0.06), p(x0, rim(x0) + 0.05, 0.06), up, BLUE);
      B.fence(x0, s * (i0 - 0.05), x1, s * (i1 - 0.05), MAIN - 0.6, Math.max(MAIN + 1.12, rim(mid)));
      if (mid > BACK) { const free = (h: number) => MAIN + h > rim(mid) + 0.1, h = 1.1; for (const k of RAILS) if (free(h * k)) D.beam(p(x0, MAIN + h * k, -0.08), p(x1, MAIN + h * k, -0.08), 0.055, BLUE); for (const k of WIRES) if (free(h * k)) D.beam(p(x0, MAIN + h * k, -0.08), p(x1, MAIN + h * k, -0.08), 0.014, 0x8f989e); if (free(h)) D.beam(p(x0, rim(x0), -0.08), p(x0, MAIN + h, -0.08), 0.06, BLUE); }
    }
  }
  for (const [s, m] of [[1, STAIR.deck], [-1, STAIR.deck], [-1, LANES.x]]) for (const x of [m - STAIR.gap, m + STAIR.gap]) { const i = inner(x), e = (y: number, d: number): P3 => [x, y, s * (i + d)]; facing(D, e(MAIN - 0.7, -0.17), e(MAIN - 0.7, 0), e(rim(x), 0), e(rim(x), -0.17), [m - x, 0, 0], WHITE); }
  for (const [x, d] of [[AFT, -1], [FORE, 1]]) {
    const v = inner(x), r = rim(x), q = (y: number, z: number, e = 0): P3 => [x + d * e, y, z], strip = (y0: number, y1: number, e: number, n: number, h: number) => facing(D, q(y0, -v, e), q(y0, v, e), q(y1, v, e), q(y1, -v, e), [d * n, 0, 0], h);
    strip(low(x) - 0.02, r, 0, 1, WHITE); strip(low(x), low(x) + 0.13, 0.05, 1, BLUE); strip(MAIN, r, -0.17, -1, WHITE); strip(r - 0.2, r + 0.05, 0.06, 1, BLUE); strip(r - 0.1, r + 0.05, -0.22, -1, BLUE); facing(D, q(r + 0.05, -v, -0.22), q(r + 0.05, v, -0.22), q(r + 0.05, v, 0.06), q(r + 0.05, -v, 0.06), up, BLUE); B.fence(x - d * 0.05, -v, x - d * 0.05, v, MAIN - 0.6, MAIN + 1.12);
  }
  // Blue edge of the roof, all the way round.
  const R = loop(); R.forEach((a, i) => { const b = R[(i + 1) % R.length], p = (e: Edge, y: number, d: number): P3 => [e.x + e.nx * d, low(e.x) + y, e.z + e.nz * d]; D.quad(p(a, -0.25, 0.04), p(b, -0.25, 0.04), p(b, 0.05, 0.04), p(a, 0.05, 0.04), BLUE); D.quad(p(a, 0.05, 0.04), p(b, 0.05, 0.04), p(b, 0.05, -0.22), p(a, 0.05, -0.22), WHITE); D.quad(p(b, 0.0, -0.22), p(a, 0.0, -0.22), p(a, 0.05, -0.22), p(b, 0.05, -0.22), WHITE); facing(D, p(a, -0.25, 0.04), p(b, -0.25, 0.04), p(b, -0.25, -0.05), p(a, -0.25, -0.05), down, BLUE); });
  // Ground floor, a little above the highest ground under it.
  const G = stations(SHOP[0] - 5, CHANGE[1] + 0.3, FUNNELS), wide = (x: number) => wall(x) + 0.02;
  for (let i = 0; i + 1 < G.length; i++) { const [x0, x1] = [G[i], G[i + 1]]; facing(D, [x0, 0, -wide(x0)], [x1, 0, -wide(x1)], [x1, 0, wide(x1)], [x0, 0, wide(x0)], up, 0xb9b6ad, M.TILE); f.quad(W([x0, 0, -wide(x0)]), W([x1, 0, -wide(x1)]), W([x1, 0, wide(x1)]), W([x0, 0, wide(x0)]), 0.3, C.PAVED); }

  // A few steps lead up through the parapet: from the top of the outer stairs on both sides, and from the lanes on the park side.
  const g = STAIR.gap, steps = (xs: number, s: number, rails: number[]) => { const y = low(xs), e = inner(xs); B.stairs(xs, y, s * (e + 1.1), xs, MAIN - 0.006, s * e, g * 2, PALE, M.CONCRETE, C.PAVED); for (const t of rails) pipes(B, [[xs + t * (g + 0.02), y, s * (e + 1.1)], [xs + t * (g + 0.02), MAIN, s * (e + 0.05)]]); };
  const xs = STAIR.deck, y = low(xs), e = inner(xs), o = STAIR.z + STAIR.w / 2 + 0.05, u = STAIR.z - STAIR.w / 2 - 0.05, l = xs + g + 0.02, r = STAIR.x1 + 0.06, h = STAIR.x0 + 0.95, top = (x: number, z: number): P3 => [x, low(x), z];
  for (const s of [1, -1]) {
    steps(xs, s, s > 0 ? [] : [-1]);
    pipes(B, [top(h, s * o), top(r, s * o), [l, y, s * o], [l, y, s * (e + 1.1)], [l, MAIN, s * (e + 0.05)]]);
    pipes(B, [top(h, s * o), top(h, s * u), top(r, s * u), ...(s > 0 ? [[xs - g - 0.02, y, s * (e + 1.1)], [xs - g - 0.02, MAIN, s * (e + 0.05)]] as P3[] : [])]);
  }
  steps(LANES.x, -1, [1, -1]);
  const rail = (x: number) => -(half(x) - 0.26); pipes(B, [top(LANES.x0, -inner(LANES.x0) - 0.06), top(LANES.x0, rail(LANES.x0)), ...X.filter((x) => x > LANES.x0 + 0.5 && x < h - 0.5).map((x) => top(x, rail(x))), top(h, rail(h)), top(h, -o)]);
  // Behind this railing the stern is only roof.
  const zb = inner(BACK) - 0.2; pipes(B, [[BACK, MAIN, -zb], [BACK, MAIN, zb]]);
}

/** The two red funnels with a black band. Both are hollow, open at the top, and hold a spiral stair between the floors. */
export function funnels(B: Builder) {
  const D = B.draw, n = 24, DOOR = (i: number) => i === 0 || i === n - 1, L = 2.15, U = MAIN + 2.15, band = [TOP - 1.85, TOP - 1.3];
  for (const cx of FUNNELS) {
    const p = (i: number, r: number, y: number): P3 => [cx + Math.cos((i / n) * TAU) * r, y, Math.sin((i / n) * TAU) * r], out = (i: number): P3 => { const a = ((i + 0.5) / n) * TAU; return [Math.cos(a), 0, Math.sin(a)]; };
    const ring = (i: number, y0: number, y1: number) => {
      const a = out(i), b: P3 = [-a[0], 0, -a[2]], cut = [y0, ...band.filter((y) => y > y0 && y < y1), y1];
      for (let k = 0; k + 1 < cut.length; k++) facing(D, p(i, R1, cut[k]), p(i + 1, R1, cut[k]), p(i + 1, R1, cut[k + 1]), p(i, R1, cut[k + 1]), a, cut[k] >= band[0] - 0.01 && cut[k] < band[1] - 0.01 ? BLACK : RED, M.GLOSS);
      facing(D, p(i, R0, y0), p(i + 1, R0, y0), p(i + 1, R0, y1), p(i, R0, y1), b, 0xe7e2d6);
      const q = (j: number, r: number): [number, number] => { const v = p(j, r, 0); return [v[0], v[2]]; };
      B.block([q(i, R1), q(i + 1, R1), q(i + 1, R0), q(i, R0)], y0, y1);
    };
    for (let i = 0; i < n; i++) {
      if (DOOR(i)) { ring(i, L, MAIN - 0.2); ring(i, U, TOP); for (const [y, d] of [[L, -1], [U, -1]]) facing(D, p(i, R0, y), p(i + 1, R0, y), p(i + 1, R1, y), p(i, R1, y), [0, d, 0], RED); } else ring(i, -0.05, TOP);
      facing(D, p(i, R0, TOP), p(i + 1, R0, TOP), p(i + 1, R1, TOP), p(i, R1, TOP), [0, 1, 0], BLACK); facing(D, p(i, R1 + 0.03, TOP - 0.09), p(i + 1, R1 + 0.03, TOP - 0.09), p(i + 1, R1 + 0.03, TOP), p(i, R1 + 0.03, TOP), out(i), BLACK);
    }
    // Door jambs and frames.
    for (const [y0, y1] of [[0, L], [MAIN, U]]) for (const s of [1, -1]) { const i = s; facing(D, p(i, R0, y0), p(i, R1, y0), p(i, R1, y1), p(i, R0, y1), [0, 0, -s], 0xe7e2d6); D.beam([p(i, R1, 0)[0] + 0.02, y0, p(i, R1, 0)[2]], [p(i, R1, 0)[0] + 0.02, y1 + 0.08, p(i, R1, 0)[2]], 0.12, WHITE); }
    for (const y of [L, U]) D.beam([p(1, R1, 0)[0] + 0.05, y + 0.05, p(1, R1, 0)[2]], [p(-1, R1, 0)[0] + 0.05, y + 0.05, p(-1, R1, 0)[2]], 0.12, WHITE);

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
