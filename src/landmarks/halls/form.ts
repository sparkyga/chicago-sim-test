import type { Shape } from '../../world/build/shape';

/** Curved shapes for the two halls: turned walls and domes, arches, and sculpted figures.
 *  Everything goes straight into a Shape in its own frame (+x forward, +y up, +z right). Angles t run from +x towards +z. */
export type V3 = [number, number, number];
export const TAU = Math.PI * 2;
const { sin, cos, hypot, max, min, round } = Math;

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Two colours mixed, 0xrrggbb. */
export const blend = (p: number, q: number, k: number) => [16, 8, 0].reduce((o, s) => o | (round(mix((p >> s) & 255, (q >> s) & 255, k)) << s), 0);
/** Repeatable random numbers from 0 to 1. */
export const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** One vertex with a normal of its own. */
export function vert(S: Shape, p: number[], nx: number, ny: number, nz: number, h: number, m = 0) {
  // Written straight into the buffers: this runs tens of thousands of times.
  const P = S.pos, N = S.nrm, K = S.col;
  P.need(3); N.need(4); K.need(4);
  P.a[P.n++] = p[0]; P.a[P.n++] = p[1]; P.a[P.n++] = p[2];
  N.a[N.n++] = nx * 127; N.a[N.n++] = ny * 127; N.a[N.n++] = nz * 127; N.a[N.n++] = 0;
  K.a[K.n++] = (h >> 16) & 255; K.a[K.n++] = (h >> 8) & 255; K.a[K.n++] = h & 255; K.a[K.n++] = m;
  return S.v++;
}

/** One flat triangle, counter-clockwise from outside. */
export function face3(S: Shape, a: number[], b: number[], c: number[], h: number, m = 0) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1, k = S.v;
  for (const p of [a, b, c]) vert(S, p, nx / l, ny / l, nz / l, h, m);
  S.idx.push(k, k + 1, k + 2);
}

/** Smooth surface through rows of points. Rows go up, points in a row go round with growing t, and the surface is seen
 *  from outside; `flip` shows it from inside. `loop` closes each row. */
export function sheet(S: Shape, rows: number[][][], h: number, m = 0, o: { flip?: boolean; loop?: boolean } = {}) {
  const R = rows.length, N = rows[0].length, g = o.flip ? -1 : 1, base = S.v, cols = o.loop ? N + 1 : N;
  for (let i = 0; i < R; i++) for (let j = 0; j < cols; j++) {
    const k = j % N, l = o.loop ? (k + N - 1) % N : max(0, k - 1), r = o.loop ? (k + 1) % N : min(N - 1, k + 1), lo = max(0, i - 1), hi = min(R - 1, i + 1);
    let a = rows[i][l], b = rows[i][r];
    // At a pole the whole row is one point: take the direction from the next row.
    if (hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-5) { const q = i ? lo : hi; a = rows[q][l]; b = rows[q][r]; }
    const c = rows[lo][k], d = rows[hi][k], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
    const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux, l2 = (hypot(nx, ny, nz) || 1) * g;
    vert(S, rows[i][k], nx / l2, ny / l2, nz / l2, h, m);
    if (i && j) { const q = base + i * cols + j, p = q - cols; if (g > 0) S.idx.push(p - 1, q - 1, q, p - 1, q, p); else S.idx.push(p - 1, q, q - 1, p - 1, p, q); }
  }
}

export interface Turn { n?: number; t0?: number; t1?: number; /** Seen from the axis. */ flip?: boolean; /** Round along the profile too. */ smooth?: boolean; cx?: number; cz?: number }
/** A profile of [radius, height] points turned round an upright axis. Points run upwards along the outline as seen from outside. */
export function lathe(S: Shape, prof: [number, number][], h: number, m = 0, o: Turn = {}) {
  const { n = 48, t0 = 0, t1 = TAU, cx = 0, cz = 0 } = o, g = o.flip ? -1 : 1, D: [number, number][] = [];
  for (let j = 0; j <= n; j++) { const t = t0 + ((t1 - t0) * j) / n; D.push([cos(t), sin(t)]); }
  const at = ([r, y]: [number, number], d: [number, number]) => [cx + d[0] * r, y, cz + d[1] * r];
  if (o.smooth) { sheet(S, prof.map((p) => D.map((d) => at(p, d))), h, m, { flip: o.flip }); return; }
  for (let i = 0; i + 1 < prof.length; i++) {
    const a = prof[i], b = prof[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-4) continue;
    const nr = ((b[1] - a[1]) / l) * g, ny = (-(b[0] - a[0]) / l) * g, k = S.v;
    D.forEach((d, j) => {
      vert(S, at(a, d), d[0] * nr, ny, d[1] * nr, h, m); vert(S, at(b, d), d[0] * nr, ny, d[1] * nr, h, m);
      if (!j) return;
      const q = k + j * 2;
      if (g > 0) S.idx.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); else S.idx.push(q - 2, q + 1, q - 1, q - 2, q, q + 1);
    });
  }
}

/** Places a point given as metres along a wall, height, and distance out from its face. */
export type Face = (s: number, y: number, out: number) => number[];
/** Flat wall seen from the side `out` points to: starts at (x, z), runs along the angle `t`. */
export const flatFace = (x: number, z: number, t: number): Face => { const c = cos(t), q = sin(t); return (s, y, o) => [x + c * s - q * o, y, z + q * s + c * o]; };
/** Round wall about the origin seen from the axis: s runs along the arc from angle t, `out` towards the axis. */
export const innerFace = (r: number, t: number): Face => (s, y, o) => { const a = t + s / r; return [cos(a) * (r - o), y, sin(a) * (r - o)]; };
/** Round wall about the origin seen from outside: s runs against the angle, so left stays left. */
export const outerFace = (r: number, t: number): Face => (s, y, o) => { const a = t - s / r; return [cos(a) * (r + o), y, sin(a) * (r + o)]; };

/** Rectangle on a face, split along its length to follow a curve. */
export function plate(S: Shape, f: Face, s0: number, s1: number, y0: number, y1: number, out: number, h: number, m = 0, n = 1) {
  if (s1 - s0 < 1e-4 || y1 - y0 < 1e-4) return;
  for (let i = 0; i < n; i++) { const a = mix(s0, s1, i / n), b = mix(s0, s1, (i + 1) / n); S.quad(f(a, y0, out), f(b, y0, out), f(b, y1, out), f(a, y1, out), h, m); }
}
/** Bar standing out from a face: front and all four sides. */
export function bar(S: Shape, f: Face, s0: number, s1: number, y0: number, y1: number, o0: number, o1: number, h: number, m = 0, n = 1) {
  plate(S, f, s0, s1, y0, y1, o1, h, m, n);
  for (let i = 0; i < n; i++) {
    const a = mix(s0, s1, i / n), b = mix(s0, s1, (i + 1) / n);
    S.quad(f(a, y1, o1), f(b, y1, o1), f(b, y1, o0), f(a, y1, o0), h, m); S.quad(f(a, y0, o0), f(b, y0, o0), f(b, y0, o1), f(a, y0, o1), h, m);
  }
  S.quad(f(s0, y0, o0), f(s0, y0, o1), f(s0, y1, o1), f(s0, y1, o0), h, m); S.quad(f(s1, y0, o1), f(s1, y0, o0), f(s1, y1, o0), f(s1, y1, o1), h, m);
}

export interface Arch { /** Half width of the opening, its foot, and where the round part starts. */ a: number; y0: number; spring: number; /** Middle of the opening along the wall. */ s?: number; /** How deep the opening goes, and the colour of its sides. */ deep?: number; side?: number; sideCode?: number; /** Moulding round the edge: width, thickness, colour, code. */ trim?: [number, number, number, number]; n?: number }
/** Wall with one round-headed opening. */
export function archWall(S: Shape, f: Face, s0: number, s1: number, y0: number, y1: number, q: Arch, h: number, m = 0, split = 3) {
  const { a, spring, s: c = 0, deep = 0, n = 14 } = q, P: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const e = Math.PI * (1 - i / n); return [c + cos(e) * a, spring + sin(e) * a]; });
  plate(S, f, s0, c - a, y0, y1, 0, h, m, split); plate(S, f, c + a, s1, y0, y1, 0, h, m, split);
  plate(S, f, c - a, c + a, y0, q.y0, 0, h, m, split);
  for (let i = 0; i < n; i++) { const p = P[i], r = P[i + 1]; S.quad(f(p[0], p[1], 0), f(r[0], r[1], 0), f(r[0], y1, 0), f(p[0], y1, 0), h, m); }
  const edge: [number, number][] = [[c - a, q.y0], ...P, [c + a, q.y0]];
  if (deep) for (let i = 0; i + 1 < edge.length; i++) { const p = edge[i], r = edge[i + 1]; S.quad(f(p[0], p[1], -deep), f(r[0], r[1], -deep), f(r[0], r[1], 0), f(p[0], p[1], 0), q.side ?? h, q.sideCode ?? m); }
  if (q.trim) {
    const [w, th, hh, mm] = q.trim, O: [number, number][] = edge.map(([s, y], i) => i === 0 ? [s - w, y] : i === edge.length - 1 ? [s + w, y] : [c + (s - c) * (1 + w / a), spring + (y - spring) * (1 + w / a)]);
    for (let i = 0; i + 1 < edge.length; i++) {
      const p = edge[i], r = edge[i + 1], P0 = O[i], R0 = O[i + 1];
      S.quad(f(p[0], p[1], th), f(r[0], r[1], th), f(R0[0], R0[1], th), f(P0[0], P0[1], th), hh, mm);
      S.quad(f(P0[0], P0[1], th), f(R0[0], R0[1], th), f(R0[0], R0[1], 0), f(P0[0], P0[1], 0), hh, mm);
      S.quad(f(p[0], p[1], 0), f(r[0], r[1], 0), f(r[0], r[1], th), f(p[0], p[1], th), hh, mm);
    }
  }
}

/** Half-round niche behind an opening made with archWall: curved back and a quarter-round top. */
export function niche(S: Shape, f: Face, a: number, y0: number, spring: number, deep: number, h: number, m: number, top: number, topCode: number, n = 12) {
  const back = (e: number, y: number, k = 1) => f(-cos(e) * a * k, y, -deep - sin(e) * a * k * 0.86);
  for (let i = 0; i < n; i++) { const p = (i / n) * Math.PI, r = ((i + 1) / n) * Math.PI; S.quad(back(p, y0), back(r, y0), back(r, spring), back(p, spring), h, m); }
  const rows: number[][][] = [];
  for (let k = 0; k <= 6; k++) { const v = (k / 6) * (Math.PI / 2); rows.push(Array.from({ length: n + 1 }, (_, i) => back((i / n) * Math.PI, spring + sin(v) * a, cos(v)))); }
  for (let k = 0; k < 6; k++) for (let i = 0; i < n; i++) S.quad(rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i], top, topCode);
}

/** Classical column: base, tapered shaft, capital. Heights from y0 to y1, r at the foot. */
export interface Order { shaft: number; shaftCode: number; stone: number; stoneCode: number; cap: number; capCode: number; n?: number; /** Leafy bell instead of a plain cushion. */ leaf?: boolean; /** Fewer rings, for columns seen from the street. */ plain?: boolean }
export function column(S: Shape, x: number, z: number, y0: number, y1: number, r: number, o: Order, turn = 0) {
  const { n = 16 } = o, b = r * 0.95, c = o.leaf ? r * 2.1 : r * 1.15, lo = y0 + b, hi = y1 - c, T: Turn = { n, cx: x, cz: z };
  // Square plinth, then two rings.
  S.at(x, 0, z, -turn);
  S.box(0, y0 + b * 0.2, 0, r * 2.75, b * 0.4, r * 2.75, o.stone, o.stoneCode, 'b');
  S.at(0, 0, 0);
  lathe(S, o.plain ? [[r * 1.3, y0 + b * 0.4], [r * 1.36, y0 + b * 0.62], [r * 1.02, lo]] : [[r * 1.34, y0 + b * 0.4], [r * 1.38, y0 + b * 0.55], [r * 1.26, y0 + b * 0.7], [r * 1.12, y0 + b * 0.78], [r * 1.2, y0 + b * 0.92], [r * 1.02, lo]], o.stone, o.stoneCode, { ...T, smooth: true });
  // The shaft narrows upwards with a slight swell.
  const pts: [number, number][] = (o.plain ? [0, 0.5, 1] : [0, 0.33, 0.66, 1]).map((k) => [r * (1 - 0.15 * k ** 1.7), mix(lo, hi, k)]);
  lathe(S, pts, o.shaft, o.shaftCode, { ...T, smooth: true });
  const q = r * 0.85;
  if (o.leaf) {
    lathe(S, [[q * 1.1, hi - c * 0.05], [q * 1.12, hi + c * 0.03], [q * 0.98, hi + c * 0.06], [q * 1.0, hi + c * 0.3], [q * 1.16, hi + c * 0.62], [q * 1.42, hi + c * 0.86]], o.cap, o.capCode, { ...T, smooth: true });
    // Two rows of leaves curling outwards, and a scroll under each corner.
    for (const [row, k0, h0, w] of [[0, 0, 0.06, 0.34], [1, 0.5, 0.3, 0.3]] as const) for (let i = 0; i < 8; i++) {
      const t = ((i + k0) / 8) * TAU, dx = cos(t), dz = sin(t), p = (rr: number, y: number, s: number) => [x + dx * rr - dz * s, y, z + dz * rr + dx * s], g = q * (1.02 + row * 0.04), u = hi + c * h0;
      S.quad(p(g, u, w * q), p(g, u, -w * q), p(g * 1.14, u + c * 0.24, -w * q * 0.9), p(g * 1.14, u + c * 0.24, w * q * 0.9), o.cap, o.capCode);
      S.quad(p(g * 1.14, u + c * 0.24, w * q * 0.9), p(g * 1.14, u + c * 0.24, -w * q * 0.9), p(g * 1.42, u + c * 0.27, -w * q * 0.3), p(g * 1.42, u + c * 0.27, w * q * 0.3), o.cap, o.capCode, true);
    }
    for (let i = 0; i < 4; i++) { const t = turn + Math.PI / 4 + i * (Math.PI / 2), R = q * 1.72; S.ball(x + cos(t) * R, y1 - c * 0.24, z + sin(t) * R, q * 0.22, q * 0.22, q * 0.22, 7, o.cap, o.capCode); }
  } else lathe(S, o.plain ? [[q, hi], [q * 1.05, hi + c * 0.25], [q * 1.42, hi + c * 0.62]] : [[q, hi - c * 0.25], [q * 1.1, hi - c * 0.2], [q * 1.1, hi - c * 0.1], [q, hi], [q * 1.05, hi + c * 0.25], [q * 1.42, hi + c * 0.62]], o.cap, o.capCode, T);
  S.at(x, 0, z, -turn);
  const w = o.leaf ? q * 3.0 : q * 3.05;
  S.box(0, y1 - c * (o.leaf ? 0.07 : 0.19), 0, w, c * (o.leaf ? 0.14 : 0.38), w, o.cap, o.capCode);
  S.at(0, 0, 0);
}

/** Lumpy tube through points for sculpture: at each point a radius across and up, and folds round the edge. */
export interface Ring { p: V3; a: number; b?: number; /** Height of the folds as a share of the radius, how many, and where they start. */ fold?: number; k?: number; ph?: number }
export function loft(S: Shape, R: Ring[], n: number, h: number, m = 0, o: { up?: V3; ends?: boolean } = {}) {
  const N = R.length, rows: number[][][] = [];
  let side: V3 | null = null;
  R.forEach((q, i) => {
    const a = R[max(0, i - 1)].p, b = R[min(N - 1, i + 1)].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]) || 1, u = d.map((e) => e / l);
    // Carry the side vector along so the tube does not twist.
    const s0: V3 = side ?? o.up ?? (Math.abs(u[1]) > 0.9 ? [0, 0, 1] : [-u[2], 0, u[0]]), k = s0[0] * u[0] + s0[1] * u[1] + s0[2] * u[2], s = s0.map((e, j) => e - k * u[j]), sl = hypot(s[0], s[1], s[2]) || 1;
    side = s.map((e) => e / sl) as V3;
    const t = [side[1] * u[2] - side[2] * u[1], side[2] * u[0] - side[0] * u[2], side[0] * u[1] - side[1] * u[0]];
    rows.push(Array.from({ length: n }, (_, j) => {
      const e = (j / n) * TAU, f = 1 + (q.fold ?? 0) * cos((q.k ?? 7) * e + (q.ph ?? 0)), ca = cos(e) * q.a * f, sb = sin(e) * (q.b ?? q.a) * f;
      return [0, 1, 2].map((w) => q.p[w] + side![w] * ca + t[w] * sb);
    }));
  });
  sheet(S, rows, h, m, { loop: true });
  if (o.ends === false) return;
  for (const i of [0, N - 1]) {
    const c = R[i].p, r = rows[i];
    for (let j = 0; j < n; j++) { const a = r[j], b = r[(j + 1) % n]; if (i) S.quad(a, c, c, b, h, m); else S.quad(b, c, c, a, h, m); }
  }
}
