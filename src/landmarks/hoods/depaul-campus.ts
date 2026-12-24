import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { fill, ring } from '../exteriors/arches';
import { glaze } from '../exteriors/facade';
import { SERIF, warm, write, type Kit } from '../exteriors/kit';
import { teeth } from '../exteriors/masonry';
import { cross, flat, inset, roofed, square, stage, walls, type XZ } from '../exteriors/roofs';
import { B, body, course, CUT, face, light, near, Q, spots, ST } from './depaul-parts';

/** The big houses of the campus that a page of the book cannot describe, after the pictures on the map pages of the university: Schmitt Academic Center, Richardson Library, Levan Center and
 *  O'Connell Hall, and the chapel that is an opera hall now. */
const G = M.GLOSS, LIMB = 0xd2c9b4, dark = 0x23282b;

// ------------------------------------------------------- Schmitt Academic Center ----
/** Concrete on a foot of brick: slanted skylights, wide panels between pairs of piers, and a heavy top storey with slots that hangs out over it all. */
export function sac(k: Kit) {
  const X = -454, Z = -455, p = k.at(X, Z, 0, k.ground(-478, -455)), D = p.draw, con = 0xb9ac90, light0 = 0xc8bca2, shade = 0x9d917a, brick = 0x7f5143, gl = 0x34454e;
  const main: XZ[] = near([[-474.97, -502.3], [-474.18, -414.36], [-467.11, -407.7], [-436.34, -407.95], [-429.41, -415.52], [-430.03, -435.93], [-427.92, -435.59], [-430.93, -503.03]], X, Z);
  const wall = (R: XZ[], f: (S: Shape, l: number, i: number) => void) => { R.forEach((a, i) => { const b = R[(i + 1) % R.length]; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); f(D, Math.hypot(b[0] - a[0], b[1] - a[1]), i); }); p.frame(); };
  const FOOT = 5.6, BODY = 15.8, TOP = 21, core = inset(main, 3.2), slab = inset(main, 1.0);
  walls(D, main, -1, FOOT, brick, B); flat(D, main, FOOT, 0x8f887b, CUT); p.block(main, -1, FOOT); walls(D, core, FOOT, BODY, con, CUT); p.block(core, FOOT, BODY); walls(D, slab, BODY, TOP, light0, CUT); flat(D, slab, TOP - 0.5, 0x9a958a, CUT); walls(D, [...slab].reverse(), TOP - 0.5, TOP, light0, CUT); p.block(slab, BODY, TOP - 0.4);
  D.quad([slab[0][0], BODY, slab[0][1]], [slab[7][0], BODY, slab[7][1]], [slab[4][0], BODY, slab[4][1]], [slab[1][0], BODY, slab[1][1]], shade, CUT, true); D.quad([slab[1][0], BODY, slab[1][1]], [slab[4][0], BODY, slab[4][1]], [slab[3][0], BODY, slab[3][1]], [slab[2][0], BODY, slab[2][1]], shade, CUT, true);
  wall(main, (S, l, i) => {
    course(S, FOOT - 0.15, l, 0.5, con, 0.14); course(S, 0.2, l, 1.2, shade, 0.1); if (i === 5 || i === 6) return;
    if (l > 30) { const n = Math.round(l / 5.5); for (let j = 0; j < n; j++) { const a = -l / 2 + 1 + ((l - 2) * j) / n, b = a + (l - 2) / n - 0.5; S.quad([0, FOOT + 0.1, b], [0, FOOT + 0.1, a], [-2.4, FOOT + 2.2, a], [-2.4, FOOT + 2.2, b], gl, M.GLASS); for (const e of [0.33, 0.66]) S.beam([0.03, FOOT + 0.12, a + (b - a) * e], [-2.37, FOOT + 2.24, a + (b - a) * e], 0.08, dark); S.quad([0, FOOT, b + 0.5], [0, FOOT, b], [-2.4, FOOT + 2.4, b], [-2.4, FOOT + 2.4, b + 0.5], con, CUT); S.quad([-2.4, FOOT, b], [0, FOOT, b], [0, FOOT, b], [-2.4, FOOT + 2.4, b], con, CUT, true); } }
    else if (l > 8) { const n = Math.max(1, Math.round(l / 5)); for (const e of spots(l, n)) light(S, 1.2, e, l / n - 1.6, 2.6, { cols: 3, rows: 1, frame: dark, glass: gl, sill: false }); }
  });
  wall(core, (S, l, i) => {
    if (i === 5 || i === 6) { course(S, 11, l, 1, gl, 0.03); return; }
    const n = l > 60 ? 4 : l > 25 ? 2 : 1, u = l / n, gap = l > 60 ? 4.2 : 2.4;
    for (let j = 0; j < n; j++) { const c = -l / 2 + u * (j + 0.5), w = u - gap; for (const v of [8.4, 11.6]) face(S, 0.04, c - w / 2, c + w / 2, v, v + 0.95, gl, M.GLASS); S.box(0.45, 14.1, c, 0.9, 3.0, w, con, CUT, 'k'); S.box(0.3, 10.5, c, 0.6, 1.9, w, con, CUT, 'k'); S.box(0.2, 6.9, c, 0.4, 2.8, w, con, CUT, 'k'); for (let m = 1; m < w / 3; m++) face(S, 0.91, c - w / 2 + m * 3 - 0.03, c - w / 2 + m * 3 + 0.03, 12.6, 15.6, shade); }
    for (let j = 0; j <= n; j++) for (const e of [-1, 1]) { const z = -l / 2 + u * j + (e * (gap - 1.1)) / 2; if (Math.abs(z) > l / 2 + 0.1) continue; S.box(0.75, (FOOT + BODY) / 2, z, 1.6, BODY - FOOT, 1.15, light0, CUT, 'kbt'); if (j && j < n && e > 0) face(S, 0.05, z - gap + 1.6, z - 0.5, 7, 15, gl, M.GLASS); }
  });
  wall(slab, (S, l, i) => { // slots in groups, no two walls quite alike
    course(S, BODY + 0.2, l, 0.4, shade, 0.02); if (l < 3) return; const set = [4, 2, 8, 4, 6, 3, 9, 3], s = 0.78; let z = l / 2 - 1.4, g = i; while (z > -l / 2 + 1.2) { for (let j = set[g % 8]; j > 0 && z > -l / 2 + 1; j--, z -= s) { S.quad([0.02, BODY + 1.5, z + 0.26], [0.02, BODY + 1.5, z - 0.16], [0.02, BODY + 4.1, z - 0.16], [0.02, BODY + 4.1, z + 0.26], 0x3a3a36); face(S, 0.05, z + 0.12, z + 0.26, BODY + 1.5, BODY + 4.1, shade, CUT); } z -= 1.5; g++; }
  });
  const pent = inset(main, 11); walls(D, pent, TOP - 0.5, TOP + 3.6, 0xcfd0cb, M.CORRUGATED); flat(D, pent, TOP + 3.6, 0xa9a9a4, CUT); p.block(pent, TOP - 0.5, TOP + 3.6);
  // The way in from the quad: glass under the brick, a wedge beside it with a slanted window, the name above.
  { const q = k.at(-474.55, -447.6, Math.PI, p.y), S = q.draw; // +z is south here
    face(S, 0.12, -9, 1.6, 0, 3.4, 0x181c1e); for (let i = 0; i < 6; i++) { S.box(0.3, 1.7, -8.6 + i * 2, 0.5, 3.4, 0.34, light0, CUT, 'kb'); if (i < 5) light(S, 0.05, -7.6 + i * 2, 1.6, 2.9, { cols: 2, rows: 1, frame: 0x3a3e40, glass: 0x5b4a34, lit: 1, sill: false, x: 0.12 }); } S.box(0.5, 3.7, -3.7, 1.1, 0.7, 11, con, CUT, 'k');
    const W = 5.6, za = 2, zb = 4.4, zc = 11, hi = 9.4, lo = 2.6; for (const [x, flip] of [[W, false], [-2.8, true]] as const) { const Pq = [[x, -0.6, zc], [x, -0.6, za], [x, hi, za], [x, hi, zb], [x, lo, zc]]; if (!flip) { S.quad(Pq[0], Pq[1], [x, lo, za], [x, lo, zc], brick, B); S.quad([x, lo, zc], [x, lo, za], [x, hi, za], [x, hi, zb], brick, B); } }
    S.quad([W, -0.6, za], [-2.8, -0.6, za], [-2.8, hi, za], [W, hi, za], brick, B); S.quad([-2.8, -0.6, zc], [W, -0.6, zc], [W, lo, zc], [-2.8, lo, zc], brick, B); S.quad([W, hi, za], [-2.8, hi, za], [-2.8, hi, zb], [W, hi, zb], brick, B, true); S.quad([W, hi, zb], [-2.8, hi, zb], [-2.8, lo, zc], [W, lo, zc], brick, B, true);
    const at = (x: number, t: number) => [x, hi + (lo - hi) * t + 0.12, zb + (zc - zb) * t + 0.12]; S.quad(at(W - 0.5, 0.03), at(-2.3, 0.03), at(-2.3, 0.94), at(W - 0.5, 0.94), 0x3f5f74, M.GLASS, true); for (let i = 0; i <= 5; i++) { const x = -2.3 + ((W + 1.8) * i) / 5; S.beam(at(x, 0.03), at(x, 0.94), 0.09, 0x2a3034); } for (let i = 0; i <= 4; i++) S.beam(at(-2.3, 0.03 + 0.2275 * i), at(W - 0.5, 0.03 + 0.2275 * i), 0.07, 0x2a3034);
    q.block([[0, za], [W, za], [W, zc - 3.5], [0, zc - 3.5]], -1, 6); q.block([[0, zc - 3.5], [W, zc - 3.5], [W, zc], [0, zc]], -1, 3.6);
    q.board(9.6, 2.1, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'Arthur J. Schmitt', w * 0.62, h * 0.24, w * 0.56, h * 0.26, '#3a3a38', { font: SERIF, italic: true, weight: 700 }); write(c, 'ACADEMIC CENTER', w / 2, h * 0.7, w * 0.98, h * 0.4, '#3a3a38', { font: SERIF, weight: 700 }); }, -2.24, 14.1, 0.4, { px: 64, cut: true });
    // Two banks of grass behind low walls of concrete.
    for (const [a, b] of [[-28.5, -11.5], [12.4, 30]]) { q.box(5.2, 0.3, (a + b) / 2, 0.3, 1.0, b - a, light0, CUT, 'b'); for (const e of [a, b]) { S.quad([5.3, -0.3, e], [0, -0.3, e], [0, 2.3, e], [5.3, 0.75, e], light0, CUT, true); q.fence(0.1, e, 5.2, e, -0.4, 0.75); } S.quad([5.1, 0.72, b], [5.1, 0.72, a], [0.05, 2.2, a], [0.05, 2.2, b], warm() ? 0x6f8f45 : 0x74743f, M.MOWN); const w = (x: number, y: number, z: number) => q.world(x, y, z); q.floors.quad(w(5.1, 0.72, b), w(5.1, 0.72, a), w(0.05, 2.2, a), w(0.05, 2.2, b)); }
  }
  // Open pavilion at the north end: brick posts under a pale hipped roof.
  { const q = k.at(-482.1, -497.5, 0, k.ground(-482, -497.5)), S = q.draw; q.floor(-7.4, -4.8, 7.4, 4.8, 0.05, 0xb5aea0, CUT, 0.3); for (let i = 0; i < 5; i++) for (const s of [1, -1]) q.box(-6.4 + i * 3.2, 1.55, s * 4, 0.7, 3.2, 0.7, brick, B, 'b'); for (const s of [1, -1]) S.box(0, 3.45, s * 4, 14.4, 0.7, 0.8, 0xc6bda8, CUT); for (const s of [1, -1]) S.box(s * 6.9, 3.45, 0, 0.8, 0.7, 8.6, 0xc6bda8, CUT); roofed(q, [-7.6, 0], [7.6, 0], 5, 3.8, 6.2, 0xaeb0ab, M.CORRUGATED, { hipA: 4.6, hipB: 4.6 }); S.quad([-7, 3.75, -4.4], [7, 3.75, -4.4], [7, 3.75, 4.4], [-7, 3.75, 4.4], 0x8a8478); }
}

// ------------------------------------------------------------ Richardson Library ----
const LIB: XZ[] = [[-490.3, -580.24], [-489.68, -532.14], [-431.66, -533.66], [-430.68, -492.78], [-411.21, -493.08], [-413.14, -581.4]];
/** Red brick in four storeys: round windows below, blue ones two storeys high, small ones two and two under the roof, and a tower with an open porch at the corner of the quad. */
export function library(k: Kit) {
  const y = k.ground(-493, -545), H = 16.6, br = 0x775046, blue = 0x3f7f9e, fr = 0x2b3a44;
  const { p } = body(k, { ring: LIB, y, h: H, wall: br, code: B, parapet: 0.9, coping: LIMB, roof: 0x9a958b }, (S, l, i) => {
    face(S, 0, -l / 2, l / 2, -1, H, br, B); course(S, 0.35, l, 1.5, LIMB, 0.14); course(S, 4.5, l, 0.36, LIMB, 0.18); course(S, 12.4, l, 0.4, LIMB, 0.2); course(S, H - 0.25, l, 0.5, LIMB, 0.3); course(S, H - 1.0, l, 0.16, LIMB, 0.1);
    const n = Math.round(l / 4.6); spots(l, n).forEach((z, j) => {
      const glassy = i === 1; if (i === 1 && j < 1) return;
      if ((j + i) % 7 === 3) { S.box(0.05, 1.7, z, 0.1, 3.0, 1.9, 0x5a2a24, 0, 'kb'); light(S, 0.6, z, 1.5, 2.5, { cols: 2, rows: 1, frame: 0x7a3028, glass: 0x2b3438, sill: false, x: 0.09, lit: 1 }); } else light(S, 1.2, z, 1.7, 2.85, { arch: true, cols: 2, rows: 3, frame: fr, glass: 0x4a8a9a, trim: LIMB, ring: 0.22, seed: i });
      light(S, 5.4, z, glassy ? 1.9 : 1.4, 2.9, { rows: 3, cols: glassy ? 2 : 1, frame: fr, glass: blue, trim: LIMB, seed: i }); light(S, 9.0, z, glassy ? 1.9 : 1.4, 3.0, { rows: 3, cols: glassy ? 2 : 1, frame: fr, glass: blue, trim: LIMB, seed: i }); face(S, 0.05, z - (glassy ? 1 : 0.75), z + (glassy ? 1 : 0.75), 8.38, 8.92, LIMB, CUT);
      for (const e of [-0.6, 0.6]) light(S, 13.2, z + e, 0.85, 1.6, { rows: 1, frame: fr, glass: blue, trim: LIMB, sill: false, seed: i }); S.box(0.07, 13.05, z, 0.14, 0.18, 2.5, LIMB, CUT, 'klrt');
      if (j) { const u = z - l / n / 2; S.box(0.13, 8.4, u, 0.26, 7.6, 0.85, br, B, 'ktb'); S.box(0.14, 4.4, u, 0.34, 0.8, 0.9, LIMB, CUT, 'kb'); }
    });
  }), D = p.frame().draw, o = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  // Rooms on the roof behind the tower and over the south wing.
  for (const [x, z, a, b, h] of [[-470, -541, 22, 15, 20.4], [-421.5, -512, 17, 26, 21.4]]) { const [u, v] = o(x, z); p.box(u, (H + h) / 2 - 0.5, v, a, h - H + 1, b, br, B, 'b'); D.box(u, h + 0.12, v, a + 0.5, 0.3, b + 0.5, LIMB, CUT); }
  // The tower.
  const T = 27.4, [tx, tz] = o(-485.9, -535.9), h = 4.5, R: XZ[] = [[tx - h, tz - h], [tx - h, tz + h], [tx + h, tz + h], [tx + h, tz - h]];
  p.block(R, -1, T);
  walls(D, R, 5.9, T - 1.6, br, B);
  for (let i = 0; i < 4; i++) {
    p.frame(tx + Math.cos(i * Q) * h, 0, tz - Math.sin(i * Q) * h, i * Q); const open = i === 2 || i === 3;
    if (open) { const r = 1.75, sp = 3.4, N = 8; for (const s of [1, -1]) face(D, 0, s > 0 ? r : -h, s > 0 ? h : -r, -1, 5.9, br, B); for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = (Math.PI * (j + 1)) / N, P = (t: number) => [0, sp + Math.sin(t) * r * 0.75, Math.cos(t) * r]; const A = P(a), C = P(b); D.quad(A, C, [0, 5.9, C[2]], [0, 5.9, A[2]], br, B); D.quad(A, [-1, A[1], A[2]], [-1, C[1], C[2]], C, br, B); D.quad([0.1, A[1], A[2]], [0.1, A[1] + 0.4, A[2] * 1.2], [0.1, C[1] + 0.4, C[2] * 1.2], [0.1, C[1], C[2]], LIMB, CUT); } for (const s of [1, -1]) { D.box(-0.35, sp / 2, s * (r + 0.17), 0.95, sp, 0.36, LIMB, CUT, 'b'); D.box(0.06, 0.3, s * (h + r + 0.3) / 2, 0.16, 1.4, h - r - 0.2, LIMB, CUT, 'kb'); } face(D, -0.42, -r, r, 0, 5.2, 0x3a2f2b, B); light(D, 0.1, 0, 2.6, 2.7, { cols: 4, rows: 1, frame: 0x5a2a24, glass: 0x5f5646, lit: 1, sill: false, x: -0.42 }); face(D, -0.38, -1.3, 1.3, 2.95, 3.9, 0x4a5a62, M.WINDOW); } else face(D, 0, -h, h, -1, 5.9, br, B);
    course(D, 6.0, h * 2, 0.4, LIMB, 0.2);
    for (const [a, q] of [[7.3, 3.9], [12, 4.3], [17.4, 2.0]]) { light(D, a, 0, 3.5, q, { cols: 3, rows: Math.round(q / 1.3), frame: fr, glass: 0x4f8f96, trim: LIMB, sill: true, seed: i, lit: 0.8 }); D.box(0.05, a + q + 0.25, 0, 0.1, 0.45, 3.7, LIMB, CUT, 'k'); }
    for (const e of [-0.6, 0.6]) D.box(0.12, 13.4, e, 0.24, 13.6, 0.24, LIMB, CUT, 'kb'); for (const s of [1, -1]) D.box(0.22, 15, s * (h - 0.7), 0.44, 18, 1.4, br, B, 'kb'); D.box(0.2, 22.9, 0, 0.36, 6.2, 1.5, LIMB, CUT, 'kb'); D.box(0.36, 25.4, 0, 0.5, 2.0, 1.0, LIMB, CUT); course(D, T - 3.0, h * 2, 0.3, LIMB, 0.5); course(D, T - 1.6, h * 2, 0.34, LIMB, 0.3);
  }
  p.frame(); const C = inset(R, 0.7); walls(D, C, T - 1.6, T, br, B); D.box(tx, T + 0.05, tz, h * 2 - 1, 0.35, h * 2 - 1, LIMB, CUT); flat(D, R, T - 1.5, LIMB, CUT);
}

// ----------------------------------------------- Levan Center and O'Connell Hall ----
const BED = 0xb7b4aa, PALE = 0xcbc8be, SOOT = 0x8f8c84;
/** Two limestone houses of the old seminary on Kenmore, joined by a shaft of dark glass. */
export function levan(k: Kit) {
  const H = 20.6, fr = 0x30363a, gl = 0x34404a, ringL: XZ[] = [[-430.15, -485.27], [-428.05, -439], [-407.6, -439.6], [-409.08, -486.13]], ringO: XZ[] = [[-427.8, -431.6], [-426.86, -402.08], [-406.43, -402.71], [-407.33, -432.2]];
  const cap = (S: Shape, l: number) => { course(S, H - 0.2, l, 0.5, PALE, 0.6); teeth(S, 0, [[-l / 2, H - 0.45], [l / 2, H - 0.45]], 0, 0.42, 0.42, 0.34, 0.95, PALE); course(S, H - 1.15, l, 0.2, PALE, 0.16); course(S, 0.9, l, 3.6, SOOT, 0.1); course(S, 2.55, l, 0.24, PALE, 0.24); };
  const deep = (S: Shape, z: number) => light(S, 0.55, z, 1.35, 1.4, { rows: 2, cols: 3, frame: 0x9aa09f, glass: 0x5d676c, sill: false, x: 0.1 });
  body(k, { ring: ringL, y: k.ground(-404.8, -461), h: H, wall: BED, code: ST, parapet: 0.6, coping: PALE }, (S, l, i) => {
    face(S, 0, -l / 2, l / 2, -1, H, BED, ST); cap(S, l); course(S, 14.7, l, 0.3, PALE, 0.2); if (!i) return;
    const unit = (z: number) => { deep(S, z); for (const v of [3.3, 7.2, 11.1]) light(S, v, z, 1.35, 2.5, { frame: fr, glass: gl, trim: PALE, seed: i }); light(S, 15.5, z, 1.35, 2.9, { arch: true, frame: fr, glass: gl, trim: PALE, ring: 0.2, seed: i }); };
    if (i !== 2) { for (const e of spots(l, Math.round(l / 2.5))) unit(e); return; }
    for (let j = 0; j < 5; j++) for (const s of [1, -1]) unit(s * (10.6 + j * 2.75)); // the front on Kenmore: a middle part with three great arches above three open ones
    S.box(0.35, H / 2, 0, 0.7, H + 1, 16.4, BED, ST, 'kb'); course(S, H - 0.1, 16.6, 0.6, PALE, 1.1, 0); for (const s of [1, -1]) for (const v of [3.6, 15.2]) light(S, v, s * 6.9, 1.0, 2.4, { frame: fr, glass: gl, trim: PALE, x: 0.7 });
    for (const e of [-4, 0, 4]) { fill(S, 0.73, 7.1, e, 1.4, 9.8, gl, M.GLASS, 10); ring(S, 0.7, 7.1, e, 1.4, 0.36, 9.8, 0.16, PALE, CUT, { n: 10 }); for (const v of [9.7, 13.6]) S.box(0.78, v, e, 0.12, 0.7, 2.8, BED, CUT, 'k'); for (const m of [-0.47, 0.47]) face(S, 0.8, e + m - 0.05, e + m + 0.05, 7.1, 17.8, fr); fill(S, 0.74, 0.6, e, 1.5, 3.0, 0x15181a, 0, 10); ring(S, 0.7, 0.6, e, 1.5, 0.5, 3.0, 0.3, PALE, CUT, { n: 10 }); S.box(0.78, 1.9, e, 0.06, 2.6, 1.9, e ? 0x3a4a50 : 0x4d2f22, e ? M.WINDOW : M.BOARDS, 'kb'); }
    course(S, 6.3, 16.4, 0.3, PALE, 0.95); for (let j = 0; j < 3; j++) S.box(1.0 + j * 0.45, 0.3 - j * 0.1, 0, 0.9, 0.62 - j * 0.12, 12, PALE, CUT, 'kb');
  });
  body(k, { ring: ringO, y: k.ground(-404.3, -419), h: H, wall: BED, code: ST, parapet: 0.6, coping: PALE }, (S, l, i) => {
    face(S, 0, -l / 2, l / 2, -1, H, BED, ST); cap(S, l); const n = Math.round(l / 2.55);
    spots(l, n, 0.8).forEach((z, j) => { if (i !== 1 || Math.abs(z + 3.2) > 1.8) deep(S, z); face(S, 0.04, z - 0.72, z + 0.72, 3.4, 16.6, 0x3a3d3e); for (const v of [3.4, 7.2, 11.0]) { light(S, v, z, 1.3, 2.5, { frame: fr, glass: gl, trim: PALE, x: 0.03, sill: false, seed: i + j }); } light(S, 14.8, z, 1.3, 3.2, { arch: true, frame: fr, glass: gl, trim: PALE, x: 0.03, ring: 0.16, sill: false, seed: j }); });
    if (i === 1) { for (const [s, w] of [[-1.7, 0.9], [1.7, 0.9]]) S.box(0.55, 4.0, -3.2 + s, 1.1, 9.4, w, PALE, CUT, 'kb'); S.box(0.55, 8.0, -3.2, 1.15, 1.6, 4.3, PALE, CUT); face(S, 0.2, -4.6, -1.8, 0, 7.4, 0x1c1f20); light(S, 0.1, -3.2, 2.0, 2.9, { cols: 2, rows: 1, frame: 0x4a3a2c, glass: 0x50463a, lit: 1, sill: false, x: 0.22 }); S.box(0.7, 0.05, -3.2, 1.6, 0.3, 4.6, PALE, CUT, 'kb'); }
  });
  // The shaft between them, dark glass under a flat hood.
  const p = k.at(-417.4, -435.6, 0, k.ground(-404.5, -436)), D = p.draw, T = 22.4; p.box(0.4, T / 2 - 0.5, 0, 18.6, T + 1, 7.4, 0x2a3034, 0, 'b'); for (const [x, a] of [[9.72, 0], [-8.92, Math.PI]] as const) { p.frame(x, 0, 0, a); glaze(D, 0.02, 3.4, T - 0.4, -3.6, 3.6, 5, 12, { glass: 0x465a68, bar: 0x20262a, lit: 0.25, seed: 4 }); light(D, 0.05, 0, 3.6, 2.8, { cols: 4, rows: 1, frame: 0x20262a, glass: 0x5a5140, lit: 1, sill: false }); D.box(0.6, 3.2, 0, 1.6, 0.24, 7.2, 0x24292c); p.frame(); } D.box(0.4, T + 0.1, 0, 20.2, 0.3, 9, 0x9a9d9e, CUT);
}

// ------------------------------------------------------------- Jarvis Opera Hall ----
/** A brick chapel of the fifties with four white columns and a white steeple, which shows from far down Halsted Street. */
export function opera(k: Kit) {
  const p = k.at(73.7, -439.4, 0.028, k.ground(95, -439.5)), D = p.draw, br = 0x8a5444, wh = 0xe9e6dc, gry = 0x5b6166, E = 7.6, R = 12.6, lead = 0xc9ccc6;
  const nave: XZ[] = [[-13.2, -10.3], [-13.2, 10.3], [14.4, 10.3], [14.4, -10.3]], choir: XZ[] = [[-21.4, -7.5], [-21.4, 7.5], [-13, 7.5], [-13, -7.5]];
  for (const [r, h] of [[nave, E], [choir, 6.4]] as const) { walls(D, r, -1, h, br, B); p.block(r, -1, h); r.forEach((a, i) => { const b = r[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); course(D, 0.2, l, 1.2, 0xbdb6a5, 0.1); course(D, h - 0.35, l, 0.7, wh, 0.35); if (i % 2 && l > 20) for (const e of spots(l, 6)) light(D, 1.9, e, 1.25, 4.6, { arch: true, cols: 2, rows: 5, frame: 0xe4e1d8, glass: 0x49565c, trim: 0xcfc6b2, seed: i }); }); p.frame(); }
  roofed(p, [-13.2, 0], [14.4, 0], 10.6, E, R, gry, M.SHINGLE, { wall: br, wallCode: B, over: 0.3 }); roofed(p, [-21.6, 0], [-13, 0], 7.8, 6.4, 9.8, gry, M.SHINGLE, { wall: br, wallCode: B, over: 0.2 });
  // Portico toward Halsted.
  const x0 = 14.4, x1 = 18.2, h = 7.6; p.floor(x0 - 0.2, -h, x1, h, 0.62, 0xc9c4b6, CUT, 0.9); { const q = p; q.stairs(x1 + 1.1, 0, 0, x1, 0.62, 0, 12, 0xc9c4b6, CUT); } for (const e of [-6.6, -2.4, 2.4, 6.6]) { D.cyl(x1 - 0.7, e, 0.85, 6.5, 0.42, 0.34, 14, wh, CUT, false); D.box(x1 - 0.7, 0.75, e, 1.0, 0.26, 1.0, wh, CUT, 'b'); D.box(x1 - 0.7, 6.6, e, 0.95, 0.24, 0.95, wh, CUT); p.post(x1 - 0.7, e, 0.42, 0.6, 6.7); }
  D.box((x0 + x1) / 2, 7.1, 0, x1 - x0, 0.85, h * 2, wh, CUT, 'f'); D.box((x0 + x1) / 2 + 0.1, 7.62, 0, x1 - x0 + 0.4, 0.22, h * 2 + 0.5, wh, CUT, 'f'); roofed(p, [x0 - 4, 0], [x1, 0], h, 7.7, 11.2, gry, M.SHINGLE, { wall: br, wallCode: B, over: 0.25 }); for (const s of [1, -1]) D.beam([x1 + 0.12, 7.75, s * (h + 0.2)], [x1 + 0.12, 11.3, 0], 0.34, wh);
  p.frame(x0, 0, 0, 0); D.box(0.1, 2.6, 0, 0.2, 4.2, 2.7, wh, CUT, 'kb'); for (const s of [1, -1]) D.box(0.24, 2.2, s * 0.5, 0.1, 3.1, 0.94, 0xf3f1ea, 0, 'kb'); D.quad([0.3, 4.7, 1.7], [0.3, 4.7, -1.7], [0.3, 5.7, 0], [0.3, 5.7, 0], wh, CUT); D.box(0.2, 4.62, 0, 0.5, 0.2, 3.4, wh, CUT, 'k'); for (const s of [1, -1]) light(D, 1.9, s * 4.5, 1.2, 3.6, { arch: true, cols: 2, rows: 4, frame: 0xe4e1d8, trim: 0xcfc6b2 }); p.board(5.4, 0.42, (c, w, v) => { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, w, v); write(c, 'JARVIS OPERA HALL', w / 2, v / 2, w * 0.94, v * 0.72, '#4a4a46', { font: SERIF, weight: 700 }); }, x1 - x0 + 0.02, 7.1, 0, { on: true, px: 72 }); p.frame();
  // The steeple: brick, a white box with arched louvres, a lantern, a slender spire.
  const s = 11.2; p.block([[s - 2.4, -2.4], [s + 2.4, -2.4], [s + 2.4, 2.4], [s - 2.4, 2.4]], 8, 19); square(D, s, 0, 9, 14.8, 2.4, 2.4, br, B); D.box(s, 14.95, 0, 5.2, 0.4, 5.2, wh, CUT); square(D, s, 0, 15.1, 19.3, 1.95, 1.95, wh); D.box(s, 19.4, 0, 4.5, 0.36, 4.5, wh); for (const a of [1, -1]) for (const b of [1, -1]) D.box(s + a * 1.75, 17.2, b * 1.75, 0.6, 4.2, 0.6, wh, 0, 'bt');
  for (let i = 0; i < 4; i++) { p.frame(s + Math.cos(i * Q) * 1.96, 0, -Math.sin(i * Q) * 1.96, i * Q); fill(D, 0.03, 15.7, 0, 0.72, 2.0, 0x4d5558, M.LOUVER, 8); ring(D, 0, 15.7, 0, 0.72, 0.16, 2.0, 0.12, wh, 0, { n: 8 }); } p.frame();
  stage(D, s, 0, 19.55, 22.8, 1.4, 1.3, 8, wh, 0, { turn: Math.PI / 8 }); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.frame(s + Math.cos(a) * 1.27, 0, -Math.sin(a) * 1.27, a); if (i % 2 === 0) fill(D, 0.03, 20.1, 0, 0.32, 1.6, 0x4d5558, M.LOUVER, 6); } p.frame(); D.cyl(s, 0, 22.75, 23.1, 1.55, 1.55, 8, wh); stage(D, s, 0, 23.1, 32, 1.25, 0.08, 8, lead, 0, { turn: Math.PI / 8 }); D.ball(s, 32.1, 0, 0.2, 0.2, 0.2, 7, 0xc9a24a, G); cross(D, s, 0, 32.2, 1.5, 0xc9a24a, G, Q);
}
