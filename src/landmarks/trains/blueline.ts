import { M } from '../../game/art';
import { BEAM, fit, IRON, PLANK, type Kit, type Sheet } from './kit';
import type { Plat } from './plans';
import type { Station } from './station';

/** What makes two stations of the Blue Line look like themselves, drawn over the common station after photographs. Damen keeps most of 1895:
 *  hipped canopies on lattice posts, cast railings with a diamond in every plate, a brick house with a round porch, and north of it a signal
 *  tower that was never used. Western was rebuilt in 2001: a white steel roof over both tracks, stairs under a roof of their own on the far side
 *  of the avenue, and at the street the terra cotta front of the 1930s. */
/** Paint of railings, then of posts and roof frames. */
const PAINT = { damen: [0xe2d6ba, 0xddcfae], western: [0xe2e3dd, 0xe2e3dd] };
/** Give the parts all stations share the paint of these two, and let the boards run across the platform. It changes what is already drawn, so
 *  that the shared code needs to know nothing about it. */
export function repaint(B: Kit, id: keyof typeof PAINT) {
  const { a, n } = B.draw.col, [iron, beam] = PAINT[id];
  for (let i = 0; i < n; i += 4) { const c = (a[i] << 16) | (a[i + 1] << 8) | a[i + 2], to = c === IRON ? iron : c === BEAM ? beam : 0; if (to) { a[i] = to >> 16; a[i + 1] = (to >> 8) & 255; a[i + 2] = to & 255; } else if (c === PLANK && a[i + 3] === M.BOARDS) a[i + 3] = M.PLANKS; }
}
const L = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2;

/** Section through a side platform at x: which way the back is, the edge by the track, the back edge, the floor. */
function cut(st: Station, p: Plat, x: number) { const [a, b] = st.span(p, x), lo = p.lo !== undefined, s = lo ? 1 : -1; return { s, e: lo ? a : b, k: lo ? b : a, y: st.height(p, x, (a + b) / 2) }; }
const spread = (a: number, b: number, step: number) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
/** Where the columns of a canopy stand, moved along when stairs arrive there. The furniture counts on these places. */
function columns(B: Kit, st: Station, p: Plat, x0: number, x1: number) {
  const free = (x: number, z: number) => !B.mouths.some((m) => x > m[0] - 0.3 && x < m[1] + 0.3 && z > m[2] - 0.2 && z < m[3] + 0.2);
  return spread(x0, x1, 6).flatMap((v) => { const x = Math.min(x1 - 0.3, Math.max(x0 + 0.3, v)), z = st.columns(p, x)[0], d = [0, 1.2, -1.2, 2, -2].find((q) => free(x + q, z)); return d === undefined ? [] : [{ x: x + d, z }]; });
}

export function canopy(B: Kit, st: Station, p: Plat) { if (st.plan.blue === 'damen') hipped(B, st, p); else boxy(B, st, p); }

/** Hipped roof of corrugated steel, on lattice posts with arches between them. */
function hipped(B: Kit, st: Station, p: Plat) {
  const D = B.draw, roof = 0xc9cdc9, under = 0xe2d6b8, E = 2.76, R = 3.62, H = 2.3;
  for (const [x0, x1] of p.roofs) {
    const eave = (x: number, back: number) => { const q = cut(st, p, x); return [x, q.y + E, back ? q.k + q.s * 0.14 : q.e - q.s * 0.3]; }, top = (x: number) => { const q = cut(st, p, x); return [x, q.y + R, (q.e + q.k) / 2 - q.s * 0.08]; };
    const X = [x0, ...spread(x0 + H, x1 - H, 5), x1], n = X.length - 1, a = top(x0 + H), b = top(x1 - H), rt = (i: number) => (i ? (i === n ? b : top(X[i])) : a);
    const lay = (c: number[][], rim: boolean[]) => { B.sheet(c[0], c[1], c[2], c[3], rim, roof, under); const q = c.map((v) => B.world(v[0], v[1] + 0.06, v[2])); B.floors.quad(q[0], q[1], q[2], q[3], 0.12); };
    for (let i = 0; i < n; i++) for (const k of [0, 1]) lay([eave(X[i], k), eave(X[i + 1], k), rt(i + 1), rt(i)], [true, false, false, false]);
    lay([eave(x0, 0), eave(x0, 1), a, a], [true, false, false, false]); lay([eave(x1, 0), eave(x1, 1), b, b], [true, false, false, false]);
    B.fine(() => {
      const up = (v: number[]) => [v[0], v[1] + 0.08, v[2]]; for (const [u, v] of [[a, b], [eave(x0, 0), a], [eave(x0, 1), a], [eave(x1, 0), b], [eave(x1, 1), b]]) D.beam(up(u), up(v), 0.09, 0xb4b9b6); for (const k of [0, 1]) for (let i = 0; i < n; i++) D.beam(eave(X[i], k), eave(X[i + 1], k), 0.13, BEAM); for (const x of [x0, x1]) D.beam(eave(x, 0), eave(x, 1), 0.13, BEAM);
      // Bare bulbs on a pipe along the edge.
      for (const x of spread(x0 + 1, x1 - 1, 1.6)) { const v = eave(x, 0), s = cut(st, p, x).s; D.ball(x, v[1] - 0.02, v[2] + s * 0.55, 0.055, 0.07, 0.055, 6, 0xffd9a0, M.LAMP); D.box(x, v[1] + 0.09, v[2] + s * 0.55, 0.05, 0.12, 0.05, 0x5d5a50, 0, 'b'); }
    });
    const C = columns(B, st, p, x0, x1);
    C.forEach(({ x, z }, i) => {
      const { s, y } = cut(st, p, x), w = 0.12, h = 2.8;
      for (const e of [-w, w]) for (const f of [-w, w]) D.box(x + e, y + h / 2, z + f, 0.055, h, 0.055, BEAM, 0, 'tb'); B.post(x, z, 0.17, y, y + h);
      const inside = (u: number) => u > x0 + H && u < x1 - H;
      B.fine(() => {
        for (let j = 0; j < 8; j++) { const u = y + 0.28 + j * 0.3, v = u + 0.3, e = j % 2 ? w : -w; for (const f of [-w, w]) { D.beam([x - e, u, z + f], [x + e, v, z + f], 0.028, BEAM); D.beam([x + f, u, z - e], [x + f, v, z + e], 0.028, BEAM); } }
        D.box(x, y + 0.13, z, 0.4, 0.26, 0.4, BEAM, 0, 'b'); D.box(x, y + h, z, 0.46, 0.1, 0.46, BEAM);
        // Arches to both sides along the platform and one towards the track, then the rafters.
        for (const d of [i ? -1 : 0, i + 1 < C.length ? 1 : 0]) if (d) D.tube([[x + d * 0.14, y + 1.9, z], [x + d * 0.24, y + 2.3, z], [x + d * 0.6, y + 2.62, z], [x + d * 1.3, y + 2.76, z]], [0.035, 0.035, 0.035, 0.03], 5, BEAM);
        D.tube([[x, y + 1.9, z - s * 0.14], [x, y + 2.36, z - s * 0.26], [x, y + 2.78, z - s * 0.72], [x, y + 2.96, z - s * 1.4]], [0.035, 0.035, 0.035, 0.03], 5, BEAM);
        const f = eave(x, 0), k = eave(x, 1); D.beam([x, y + E, f[2]], [x, y + E, k[2]], 0.07, BEAM); if (inside(x)) { const t = top(x), dn = (v: number[]) => [v[0], v[1] - 0.1, v[2]]; D.beam(dn(f), dn(t), 0.08, BEAM); D.beam(dn(k), dn(t), 0.08, BEAM); }
      });
    });
    B.fine(() => { for (let i = 0; i + 1 < C.length; i++) D.beam([C[i].x, cut(st, p, C[i].x).y + 2.8, C[i].z], [C[i + 1].x, cut(st, p, C[i + 1].x).y + 2.8, C[i + 1].z], 0.09, BEAM); });
  }
}

/** Flat white roof from behind the platform to the middle of the tracks, on beams with a row of holes in them. */
function boxy(B: Kit, st: Station, p: Plat) {
  const D = B.draw, white = BEAM, Y = 3.72, reach = 2.35;
  for (const [x0, x1] of p.roofs) {
    const back = (x: number, y: number) => { const q = cut(st, p, x); return [x, q.y + y, q.k + q.s * 0.12]; }, front = (x: number, y: number) => { const q = cut(st, p, x); return [x, q.y + y, q.e - q.s * reach]; }, X = spread(x0, x1, 6), n = X.length - 1;
    for (let i = 0; i < n; i++) {
      const c = [front(X[i], Y + 0.12), front(X[i + 1], Y + 0.12), back(X[i + 1], Y), back(X[i], Y)]; B.sheet(c[0], c[1], c[2], c[3], [true, i === n - 1, false, i === 0], 0xbcc2be, 0xb9bdb6); const q = c.map((v) => B.world(v[0], v[1] + 0.06, v[2])); B.floors.quad(q[0], q[1], q[2], q[3], 0.12);
      // Ribbed sheet along the back, as tall as a person's arm is long.
      B.fine(() => { const u = back(X[i], Y - 0.86), v = back(X[i + 1], Y - 0.86), t = (w: number[]) => [w[0], w[1] + 1.06, w[2]]; D.quad(u, v, t(v), t(u), 0xe6e7e1, M.LOUVER, true); for (const y of [Y - 0.86, Y + 0.2]) D.beam(back(X[i], y), back(X[i + 1], y), 0.08, white); D.beam(u, t(u), 0.1, white); });
      // Two channels for the wires, with the lamps under them.
      B.fine(() => { const m = (X[i] + X[i + 1]) / 2, q = cut(st, p, m), z = st.columns(p, m)[0]; for (const [w, y] of [[z - q.s * 0.14, 3.05], [q.e + q.s * 0.7, 3.2]]) { D.beam([X[i], q.y + y, w], [X[i + 1], q.y + y, w], 0.12, white); for (const d of [-1.5, 1.5]) D.box(m + d, q.y + y - 0.08, w, 1.5, 0.05, 0.14, 0xf6efdd, M.LAMP, 't'); } });
    }
    for (const { x, z } of columns(B, st, p, x0, x1)) {
      const { y } = cut(st, p, x), f = front(x, 0)[2], b = back(x, 0)[2]; D.box(x, y + Y / 2, z, 0.2, Y, 0.06, white, 0, 'tb'); D.box(x, y + Y / 2, z + 0.1, 0.24, Y, 0.03, white, 0, 'tb'); D.box(x, y + Y / 2, z - 0.1, 0.24, Y, 0.03, white, 0, 'tb'); B.post(x, z, 0.13, y, y + Y);
      B.fine(() => { for (const h of [Y - 0.42, Y - 0.03]) D.beam([x, y + h, b], [x, y + h, f], 0.09, white); const m = Math.round(Math.abs(f - b) / 0.46); for (let i = 0; i <= m; i++) D.box(x, y + Y - 0.22, b + ((f - b) * i) / m, 0.03, 0.34, 0.2, white, 0, 'tb'); for (const h of [3.05, 3.2]) D.beam([x, y + h, z], [x, y + Y, z], 0.04, white); });
    }
  }
}

/** Platform lamp: a white pole that bends over like a shepherd's crook, with a bell for a shade. */
export function crook(B: Kit, x: number, y: number, z: number, sides: number[]) {
  const D = B.draw, c = 0xe6e4da; D.cyl(x, z, y, y + 0.5, 0.075, 0.065, 7, c, 0, false); D.cyl(x, z, y + 0.5, y + 3, 0.05, 0.042, 7, c, 0, false); B.post(x, z, 0.08, y, y + 3.2);
  for (const e of sides) B.fine(() => { D.tube([0, 0.18, 0.36, 0.54, 0.72, 0.9, 1.12].map((t) => { const a = t * Math.PI; return [x, y + 3 + Math.sin(a) * 0.4, z + e * (0.4 - Math.cos(a) * 0.4)]; }), [0.036, 0.035, 0.034, 0.033, 0.032, 0.03, 0.028], 6, c); const w = z + e * 0.77; D.cyl(x, w, y + 2.66, y + 2.84, 0.23, 0.07, 9, c, 0); D.box(x, y + 2.655, w, 0.24, 0.03, 0.24, 0xfff0d4, M.LAMP, 't'); });
}

/** Cast railing: plates with a diamond on them, a row of little arches above, a broad rail on top. True when it has drawn the piece. */
export function plates(B: Kit, a: number[], b: number[], h: number): boolean {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 1.15)), D = B.draw, c = IRON, at = (f: number, y: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f], ux = ((b[0] - a[0]) / l) * 0.2, uz = ((b[2] - a[2]) / l) * 0.2, nx = -uz * 0.12, nz = ux * 0.12;
  D.quad(at(0, 0.1), at(1, 0.1), at(1, 0.76), at(0, 0.76), c, 0, true); D.beam(at(0, h), at(1, h), 0.1, c);
  B.fine(() => {
    for (const y of [0.1, 0.77]) D.beam(at(0, y), at(1, y), 0.06, c);
    for (let i = 0; i <= n; i++) { const q = at(i / n, 0); D.box(q[0], q[1] + 0.56, q[2], 0.1, 1.12, 0.1, c, 0, 'b'); D.box(q[0], q[1] + 1.16, q[2], 0.14, 0.08, 0.14, c); }
    for (let i = 0; i < n; i++) {
      const q = at((i + 0.5) / n, 0.43); for (const e of [1, -1]) for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) D.beam([q[0] + ux * s * 0.8 + nx * e, q[1], q[2] + uz * s * 0.8 + nz * e], [q[0] + nx * e, q[1] + t * 0.22, q[2] + nz * e], 0.022, 0xf3ead2);
      for (let j = 1; j < 6; j++) D.beam(at((i + j / 6) / n, 0.78), at((i + j / 6) / n, h - 0.04), 0.024, c);
    }
  });
  const k = Math.max(1, Math.ceil(l / 8)); for (let i = 0; i < k; i++) { const q = at(i / k, 0), r = at((i + 1) / k, 0); B.fence(q[0], q[2], r[0], r[2], Math.min(q[1], r[1]) - 0.12, Math.max(q[1], r[1]) + h); }
  return true;
}

/** Before the railings are set: ways that leave the platforms. */
export function ways(B: Kit, st: Station) {
  if (st.plan.blue === 'damen') { B.plates = (a, b, h) => { const x = (a[0] + b[0]) / 2; return x > -14 && x < 36 && Math.abs(a[1] - b[1]) < 0.04 * Math.hypot(b[0] - a[0], b[2] - a[2]) && Math.abs(a[1] - st.height(st.plan.plats[0], 0, 0)) < 1 && plates(B, a, b, h); }; return; }
  // Western: on from the end of the platform for trains to O'Hare, and down to the sidewalk on the other side of the avenue.
  const p = st.plan.plats[0], X0 = p.to, X1 = 76.6, z0 = 3, z1 = 5.9, y = st.height(p, X0, 4), G = st.plan.floor, D = B.draw, h = () => y;
  // Its corner is cut off square to the stairs, which follow the sidewalk.
  const Xc = 75.19, zc = 4.57; B.slab(X0, Xc, z0, z1, z0, z1, h, 0.4, 0x9b866b, M.PLANKS); B.slab(Xc, X1, z0, z1, z0, zc, h, 0.4, 0x9b866b, M.PLANKS); B.mouths.push([X0 - 0.4, X0 + 0.4, z0, z1]);
  for (const [a, b, c, d] of [[X0, z1, Xc, z1], [X1, z0, X0, z0], [X1, zc, X1, z0]]) { B.skirt(a, y, b, c, y, d, 0.4, 0xd9dad3); B.edge(a, y, b, c, y, d); }
  B.flight(86.7, G, 17.5, 75.9, y, 5.2, 1.7, { cover: true, color: 0xb9b9b1 });
  // A lower roof over the way, tall bars on the street side, and columns on yellow feet under it all.
  const Z = [z0 - 0.15, z1 + 0.15], c = [[X0, y + 3, Z[0]], [X1, y + 3, Z[0]], [X1, y + 2.75, Z[1]], [X0, y + 2.75, Z[1]]]; B.sheet(c[0], c[1], c[2], c[3]); const q = c.map((v) => B.world(v[0], v[1] + 0.06, v[2])); B.floors.quad(q[0], q[1], q[2], q[3], 0.12);
  for (const v of spread(X0 + 0.4, X1 - 0.1, 4.2)) for (const z of [z0 + 0.06, z1 - 0.06]) { const x = z > 5 ? Math.min(v, 74.9) : v; // the stairs begin in the corner
    D.box(x, y + 1.42, z, 0.12, 2.84, 0.12, BEAM, 0, 'tb'); B.post(x, z, 0.08, y, y + 2.8); }
  B.fine(() => { for (let x = X0 + 0.6; x < X1 - 0.2; x += 0.22) D.beam([x, y + 1.07, z0 + 0.04], [x, y + 2.3, z0 + 0.04], 0.025, BEAM); D.beam([X0, y + 2.3, z0 + 0.04], [X1, y + 2.3, z0 + 0.04], 0.06, BEAM); });
  for (const [x, z] of [[74.2, 3.5], [74.2, 5.5], [80.4, 10.3]]) foot(B, x, z, G, z > 9 ? y - ((y - G) * (Math.hypot(x - 75.9, z - 5.2) - 0.8)) / Math.hypot(86.7 - 75.9, 17.5 - 5.2) - 0.3 : y - 0.4);
}
/** White column on a yellow foot. */
function foot(B: Kit, x: number, z: number, y0: number, y1: number) { const D = B.draw; D.box(x, (y0 + y1) / 2, z, 0.32, y1 - y0, 0.32, 0xdfe0da, 0, 'tb'); D.box(x, y0 + 0.4, z, 0.78, 0.94, 0.78, 0xd3a553, M.CONCRETE, 'b'); B.block([[x - 0.39, z - 0.39], [x + 0.39, z - 0.39], [x + 0.39, z + 0.39], [x - 0.39, z + 0.39]], y0 - 0.2, y0 + 0.87); B.post(x, z, 0.2, y0, y1); }

/** After the house is built: what covers its front, and what stands around. */
export function around(B: Kit, S: Sheet, st: Station, G: number) { if (st.plan.blue === 'damen') damen(B, S, st, G); else western(B, S, st, G); }

function damen(B: Kit, S: Sheet, st: Station, G: number) {
  const D = B.draw, [x0, , z0, z1] = st.plan.house.box, zc = (z0 + z1) / 2, R = 2.6, brick = 0xb06a4e, stone = 0xcbbd9f, copper = 0x7d9d8a, N = 12, P = (i: number, r: number, y: number) => { const a = -Q + (i / N) * Math.PI; return [x0 - Math.cos(a) * r, G + y, zc + Math.sin(a) * r]; };
  /** One band of the round front, between two radii and heights. */
  const band = (r0: number, y0: number, r1: number, y1: number, c: number, code = 0) => { for (let i = 0; i < N; i++) D.quad(P(i, r0, y0), P(i + 1, r0, y0), P(i + 1, r1, y1), P(i, r1, y1), c, code); };
  band(R - 0.3, 2.62, R, 2.62, stone); band(R + 0.06, 2.62, R + 0.06, 2.86, stone, CUT); band(R + 0.06, 2.86, R, 2.88, stone); band(R, 2.88, R, 3.3, brick, M.BRICK); band(R - 0.05, 3.3, R - 0.05, 3.86, 0x8a4a37, M.BRICK); band(R, 3.3, R - 0.05, 3.3, brick); band(R, 3.86, R + 0.02, 4.06, brick, M.BRICK); band(R + 0.02, 4.06, R + 0.16, 4.1, stone); band(R + 0.16, 4.1, R + 0.16, 4.24, copper, L); band(R + 0.16, 4.24, 0.3, 4.7, copper, M.CORRUGATED); band(R - 0.3, 3.0, R - 0.3, 2.62, 0x6f4a35);
  for (let i = 0; i < N; i++) { const u = P(i, R, 3.32), v = P(i + 1, R, 3.32), w = P(i, R, 3.86), t = P(i + 1, R, 3.86); B.fine(() => { D.beam(u, t, 0.06, brick); D.beam(v, w, 0.06, brick); }); } // bricks laid as a lattice
  D.quad([x0, G + 2.96, zc - R], [x0, G + 2.96, zc + R], [x0 - R * 0.8, G + 2.96, zc + R * 0.6], [x0 - R * 0.8, G + 2.96, zc - R * 0.6], 0x7a5438, M.BOARDS, true); D.box(x0 - 1, G + 2.92, zc, 0.5, 0.06, 1.3, 0xfff0d0, M.LAMP);
  for (const s of [1, -1]) { const a = 0.92, x = x0 - Math.cos(a) * (R - 0.12), z = zc + s * Math.sin(a) * (R - 0.12); D.cyl(x, z, G - 0.3, G + 0.5, 0.17, 0.15, 10, stone, CUT); D.cyl(x, z, G + 0.5, G + 2.5, 0.1, 0.085, 10, 0x6b2f25, L); D.cyl(x, z, G + 2.46, G + 2.64, 0.1, 0.19, 10, stone, CUT); B.post(x, z, 0.16, G - 0.3, G + 2.6); D.box(x0 - 0.16, G + 1.3, zc + s * (R + 0.02), 0.44, 2.7, 0.34, brick, M.BRICK, 'b'); D.box(x0 - 0.16, G + 0.2, zc + s * (R + 0.02), 0.5, 0.6, 0.4, stone, CUT, 'b'); B.block([[x0 - 0.4, zc + s * R - 0.2], [x0, zc + s * R - 0.2], [x0, zc + s * R + 0.2], [x0 - 0.4, zc + s * R + 0.2]], G - 0.3, G + 2.8); }
  S.hang(st.cells(S).front, x0 - R - 0.1, G + 3.1, zc, -1, 0, 2.5, 0.368); D.box(x0 - R + 0.03, G + 3.1, zc, 0.22, 0.44, 2.58, 0x5d6b68);
  const f = [[x0, zc - R], [x0 - R * 0.8, zc - R * 0.6], [x0 - R, zc], [x0 - R * 0.8, zc + R * 0.6], [x0, zc + R]] as [number, number][]; B.block(f, G + 2.7, G + 4.2);
  D.box(x0 - 0.2, G + 2.94, zc, 0.3, 0.9, 5.5, brick, M.BRICK, 'f'); // over the plain name board
  // Coloured lights along the edge of the platform over the avenue: a work of art that answers to noise.
  const p = st.plan.plats[0], hue = (t: number) => { const f = (o: number) => Math.round(128 + 62 * Math.sin(t * 6.3 + o)); return (f(0) << 16) | (f(2.1) << 8) | f(4.2); };
  for (let i = 0; i < 34; i++) { const x = -19.5 + i * 0.52, q = cut(st, p, x); D.box(x, q.y - 0.86, q.k + 0.1, 0.4, 0.78, 0.07, hue(i / 34), M.LAMP, 'k'); } B.fine(() => { for (const y of [-0.42, -1.3]) D.beam([-19.8, cut(st, p, -19.8).y + y, cut(st, p, -19.8).k + 0.06], [-2, cut(st, p, -2).y + y, cut(st, p, -2).k + 0.06], 0.06, 0x3b4246); });
  // White boxes of sand for icy days.
  for (const [i, x] of [[0, 27.2], [1, 27.2]] as const) { const q = cut(st, st.plan.plats[i], x), z = q.k - q.s * 0.5, w = 0.72, y = q.y, c = 0xe3e0d4; D.box(x, y + 0.42, z, 1.5, 0.84, w, c, 0, 'b'); const u = z + q.s * (w / 2 + 0.03), v = z - q.s * (w / 2 + 0.05); D.quad([x - 0.78, y + 1.06, u], [x + 0.78, y + 1.06, u], [x + 0.78, y + 0.86, v], [x - 0.78, y + 0.86, v], 0xefece1, 0, true); for (const e of [-0.75, 0.75]) D.quad([x + e, y + 0.84, u], [x + e, y + 0.84, v], [x + e, y + 0.86, v], [x + e, y + 1.06, u], c, 0, true); D.quad([x - 0.75, y + 0.84, u], [x + 0.75, y + 0.84, u], [x + 0.75, y + 1.06, u], [x - 0.75, y + 1.06, u], c, 0, true); B.block([[x - 0.76, z - w / 2], [x + 0.76, z - w / 2], [x + 0.76, z + w / 2], [x - 0.76, z + w / 2]], y, y + 0.96); }
  tower(B, st.plan.floor, st.height(st.plan.plats[1], 34, -8));
}

/** The tower beyond the platform: two floors of brown brick beside the tracks, with a room of windows that hangs out over the trains. */
function tower(B: Kit, G: number, y: number) {
  const D = B.draw, brick = 0x87705f, frame = 0xd2c7aa, T = y + 6.2, pane = (x: number, h: number, z: number, a: 'x' | 'z', s: number, w: number, t: number) => { const f = (o: number, u: number, v: number, c: number, m: number) => (a === 'x' ? D.box(x + s * o, h, z, 0.06, v, u, c, m, s > 0 ? 'k' : 'f') : D.box(x, h, z + s * o, u, v, 0.06, c, m, s > 0 ? 'l' : 'r')); f(0.02, w + 0.16, t + 0.16, frame, 0); f(0.05, w, t, 0x2b343b, M.WINDOW); };
  D.box(39.7, (G + T) / 2 - 0.2, -9.95, 7.8, T - G + 0.4, 5.1, brick, M.BRICK, 'tb'); D.box(39.7, T + 0.08, -9.95, 8.3, 0.2, 5.6, 0x8f8a7e, CUT); B.block([[35.8, -12.5], [43.6, -12.5], [43.6, -7.4], [35.8, -7.4]], G - 0.3, T + 0.18);
  // Trains pass under it, so its foot starts above their roofs and slants out: windows on three sides, and a flat roof that stands out further.
  const [a, b, c, d] = [34.6, 44.6, -8.9, -6.1], lo = y + 3.25, hi = y + 5.45, u = y + 2.72; D.quad([a, lo, d], [b, lo, d], [b, hi, d], [a, hi, d], frame, 0); D.quad([a, lo, c], [a, lo, d], [a, hi, d], [a, hi, c], frame, 0); D.quad([b, lo, d], [b, lo, c], [b, hi, c], [b, hi, d], frame, 0);
  D.quad([35.8, u, -7.3], [43.6, u, -7.3], [b, lo, d], [a, lo, d], 0xc3b797, M.BOARDS); D.quad([35.8, u, c], [35.8, u, -7.3], [a, lo, d], [a, lo, c], 0xc3b797, M.BOARDS); D.quad([43.6, u, -7.3], [43.6, u, c], [b, lo, c], [b, lo, d], 0xc3b797, M.BOARDS); D.quad([a, lo, c], [b, lo, c], [43.6, u, c], [35.8, u, c], 0xc3b797, 0, true);
  for (let i = 0; i < 8; i++) pane(a + 0.66 + i * 1.24, lo + 1.3, d, 'z', 1, 1.06, 1.4); for (const [x, s] of [[a, -1], [b, 1]] as const) for (const z of [-6.8, -8.1]) pane(x, lo + 1.3, z, 'x', s, 1.05, 1.4);
  D.box((a + b) / 2, hi + 0.1, (c + d) / 2 + 0.2, b - a + 1.6, 0.22, d - c + 1.6, 0xa9a395, CUT); B.block([[a, c], [b, c], [b, d], [a, d]], u, hi + 0.2);
  pane(35.8, y + 1.55, -11.5, 'x', -1, 1.3, 1.1); pane(35.8, y + 4.3, -10.9, 'x', -1, 1.3, 1.1); D.box(35.76, y + 1.05, -9.7, 0.08, 2.3, 1.2, frame, 0, 'fb'); D.box(35.73, y + 1.02, -9.7, 0.08, 2.1, 1, 0x9db4bb, 0, 'fb'); D.box(35.6, y + 2.42, -9.7, 0.2, 0.1, 0.22, 0xffe2a6, M.LAMP); for (const x of [37.6, 41.8]) pane(x, y - 3.4, -12.5, 'z', -1, 1.2, 1.5);
}

function western(B: Kit, S: Sheet, st: Station, G: number) {
  const D = B.draw, [, fx, z0, z1] = st.plan.house.box, W = z1 - z0, zc = (z0 + z1) / 2, x = fx + 0.12, tan = 0xd8c39a, olive = 0x6e7d49, T = M.STONE;
  // Terra cotta over the plain wall: piers between the openings, a band with raised letters, a stepped top.
  const dw = 1.7, room = W / 2 - 0.18 - dw - 0.45, w = (room - 0.7) / 2, open: [number, number][] = [[0.35, 0.35 + w], [0.7 + w, 0.7 + 2 * w], [W / 2 - 0.18 - dw, W / 2 - 0.18]], all = [...open, ...open.map(([a, b]): [number, number] => [W - b, W - a])].sort((a, b) => a[0] - b[0]); let at = -0.1;
  for (const [a, b] of [...all, [W + 0.1, W + 0.1]]) { const m = z0 + (at + a) / 2, t = a - at; if (t > 0.05) { D.box(x + 0.06, G + 1.2, m, 0.14, 3.4, t + 0.02, tan, T, 'kb'); if (t > 0.3) for (const e of t > 0.7 ? [-0.18, -0.06, 0.06, 0.18] : [-0.05, 0.05]) D.box(x + 0.14, G + 1.32, m + e, 0.04, 2.9, 0.05, olive, 0, 'kb'); } at = b; }
  for (const [a, b] of all) if (b - a < 1.5) D.box(x + 0.08, G + 0.16, z0 + (a + b) / 2, 0.2, 0.42, b - a, tan, T, 'k');
  // The band with the letters stands in front of the edge of the roof.
  const X1 = fx + 0.97, hb = 1.06, yb = G + 3.84; D.box(fx + 0.12 + 0.07, G + 3.02, zc, 0.18, 0.6, W + 0.2, tan, T, 'k'); D.box(fx + 0.2, G + 2.94, zc, 0.3, 0.98, 6.4, tan, T, 'k'); /* over the plain name board */ D.box((fx + X1) / 2, yb, zc, X1 - fx, hb, W + 0.36, tan, T); for (const y of [-0.46, -0.37, 0.37, 0.46]) D.box(X1 + 0.02, yb + y, zc, 0.05, 0.05, W + 0.4, olive, 0, 'k'); D.box((fx + X1) / 2, yb + hb / 2 + 0.05, zc, X1 - fx + 0.12, 0.1, W + 0.5, 0xcdb68b, T);
  const word = S.cell(700, 72, (c, a, b) => { c.fillStyle = '#d8c39a'; c.fillRect(0, 0, a, b); fit(c, 'L', a * 0.06, b * 0.54, a * 0.1, 62, '#4f6233', 900); fit(c, 'RAPID TRANSIT', a * 0.5, b * 0.54, a * 0.66, 62, '#4f6233', 900); fit(c, 'L', a * 0.94, b * 0.54, a * 0.1, 62, '#4f6233', 900); c.fillStyle = '#4f6233'; for (const t of [0.115, 0.885]) c.fillRect(a * t - 6, b / 2 - 6, 12, 12); }); S.hang(word, X1 + 0.012, yb, zc, 1, 0, W * 0.6, W * 0.6 * (72 / 700));
  // The piece of wall south of the front has no windows, only its bands and one more letter.
  D.box(x - 0.1, G + 1.98, z0 - 0.62, 0.36, 4.6, 1.1, tan, T, 'b'); for (const y of [0.9, 2.86, 2.95, 3.98, 4.07]) D.box(x + 0.09, G + y, z0 - 0.62, 0.05, 0.05, 1.1, olive, 0, 'k'); B.block([[x - 0.3, z0 - 1.17], [x + 0.1, z0 - 1.17], [x + 0.1, z0 - 0.07], [x - 0.3, z0 - 0.07]], G - 0.3, G + 4.2);
  // Steel roof over the sidewalk, which catches what drips from the tracks, and the sign under it.
  const y = G + 4.72, X = fx + 3.9; B.sheet([fx + 0.1, y, z0 - 1.2], [X, y - 0.24, z0 - 1.2], [X, y - 0.24, z1 + 0.1], [fx + 0.1, y, z1 + 0.1], [true, true, true, true], 0xb9beba, 0xa9ada6); { const q = [[fx + 0.1, y, z0 - 1.2], [X, y - 0.24, z0 - 1.2], [X, y - 0.24, z1 + 0.1], [fx + 0.1, y, z1 + 0.1]].map((v) => B.world(v[0], v[1] + 0.06, v[2])); B.floors.quad(q[0], q[1], q[2], q[3], 0.12); }
  B.fine(() => { for (const z of spread(z0 - 1, z1 - 0.1, 2.6)) { D.beam([fx + 0.1, y - 0.12, z], [X - 0.05, y - 0.34, z], 0.12, BEAM); D.box(fx + 1.9, y - 0.33, z + 1.2 > z1 ? z - 1.2 : z + 1.2, 0.14, 0.05, 1.2, 0xfff0d4, M.LAMP); } for (const e of [-0.9, 0.9]) D.beam([fx + 2.2, y - 0.2, zc + 3 + e], [fx + 2.2, y - 0.9, zc + 3 + e], 0.03, BEAM); });
  S.hang(st.cells(S).name, fx + 2.24, y - 1.1, zc + 3, 1, 0, 2.1, 0.44, true); D.box(fx + 2.2, y - 1.1, zc + 3, 0.04, 0.48, 2.14, 0x14181a);
  // White girders under the platforms, from the house across the avenue.
  for (const p of st.plan.plats) for (const [a, b] of spread(28.5, p.to, 5).map((v, i, l) => [v, l[i + 1]]).filter((v) => v[1] !== undefined)) { const u = cut(st, p, a), v = cut(st, p, b), o = u.s * 0.12, q = (t: typeof u, X: number, h: number) => [X, t.y + h, t.k + o]; D.quad(q(u, a, -1.86), q(v, b, -1.86), q(v, b, -0.5), q(u, a, -0.5), 0xd9dbd4, 0, true); B.fine(() => { for (const h of [-1.86, -0.5]) D.beam(q(u, a, h), q(v, b, h), 0.16, 0xd9dbd4); D.beam(q(u, a, -1.86), q(u, a, -0.5), 0.1, 0xc9cbc4); }); }
  // The avenue runs aslant under them, so the columns at its curbs do not stand side by side.
  for (const [i, x] of [[0, 40.6], [1, 31.3], [1, 61.8]]) { const q = cut(st, st.plan.plats[i], x); foot(B, x, q.k - q.s * 0.3, G, q.y - 0.5); }
}
