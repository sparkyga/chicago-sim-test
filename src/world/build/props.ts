import type { Pack } from '../format';
import { STYLE } from '../palette';
import { STOOP, inRing } from '../collision';
import type { HeightGrid } from './ground';
import { roofParams, roofY } from './roofs';
import { Shape, type ShapeGeo } from './shape';

export const P = { LAMP: 0, SIGNAL: 1, STOP: 2, BENCH: 3, BUS: 4, HYDRANT: 5, DIVVY: 6, BIKERACK: 7, BIN: 8, COLUMN: 9, SHELTER: 10, FLAG: 11, BUOY: 12, PIER: 13, MAILBOX: 14 } as const;
const STEEL = 0x77716a, DARK = 0x3f4645, WOOD = 0x9a7754, TIE = 0x6a5a4c, RAIL = 0x9c9791, GIRDER = 0x857a69;

/** Things near the ground that stop a walker: x, z, radius, bottom, top. */
export type Posts = number[];

/** `steps` gets x, z, angle, ground, height of the landing and number of risers of every flight up to a front door; `doors` gets x, z, angle and
 *  the metres one walks straight out of every door, of houses and of shops. */
export function buildProps(p: Pack, size: number, H: HeightGrid, posts: Posts, steps: number[], doors: number[]): ShapeGeo {
  const a = p.a, S = new Shape();
  if (a.px) furniture(a, size, H, S, posts);
  if (a.txy) tracks(a, size, S);
  if (a.dek) railings(a, size, S);
  if (a.bstyle) houseTrim(a, size, S, H, posts, steps, doors);
  return S.done();
}

/** The four letters on a stop sign as bars: middle to the right and up, half width and half height. */
const STOP_BARS: number[][] = [[0, [[0, 0.1, 0.055, 0.018], [0, 0, 0.055, 0.018], [0, -0.1, 0.055, 0.018], [-0.055, 0.05, 0.018, 0.05], [0.055, -0.05, 0.018, 0.05]]], [1, [[0, 0.1, 0.065, 0.018], [0, -0.01, 0.018, 0.108]]], [2, [[0, 0.1, 0.055, 0.018], [0, -0.1, 0.055, 0.018], [-0.055, 0, 0.018, 0.1], [0.055, 0, 0.018, 0.1]]], [3, [[-0.055, 0, 0.018, 0.118], [0, 0.1, 0.055, 0.018], [0, -0.005, 0.055, 0.018], [0.055, 0.048, 0.018, 0.05]]]]
  .flatMap(([i, bars]) => (bars as number[][]).map(([u, v, w, h]) => [((i as number) - 1.5) * 0.163 + u, v, w, h]));
/** Variants of lamps: a short and a tall one, an arm on top of a signal mast, and the tall one with two arms in the middle of an expressway. */
const LAMPS: [number, number, number][] = [[0, 7.4, 1.6], [0, 9.2, 2.4], [6.2, 8.9, 2.2], [0.8, 12.5, 3]];

function furniture(a: Pack['a'], size: number, H: HeightGrid, S: Shape, posts: Posts) {
  const q = size / 65535, cls = a.cls as Uint8Array | undefined, low = (x: number, z: number) => { const c = cls?.[Math.min(511, Math.floor(z * 2)) * 512 + Math.min(511, Math.floor(x * 2))] ?? 0; return c === 1 || c === 2; };
  for (let i = 0; i < a.px.length; i++) {
    const x = a.px[i] * q, z = a.py[i] * q, ang = (a.pa[i] / 256) * Math.PI * 2, v = a.pv[i], t = a.pt[i], h0 = a.ph ? a.ph[i] : -32768, y = h0 > -32768 ? h0 * 0.01 : H.at(x, z) + (low(x, z) ? 0 : 0.12), cs = Math.cos(ang), sn = Math.sin(ang);
    /** Something solid at a spot of the thing's own frame. */
    const solid = (u: number, w: number, r: number, h: number) => posts.push(x + u * cs + w * sn, z - u * sn + w * cs, r, y, y + h);
    S.at(x, y, z, ang);
    switch (t) {
      case P.LAMP: {
        const [y0, h, r] = LAMPS[v] ?? LAMPS[0];
        S.cyl(0, 0, y0, h, v === 3 ? 0.15 : v === 2 ? 0.08 : 0.11, v === 3 ? 0.08 : 0.06, 6, DARK, 0, false);
        if (v < 2) S.cyl(0, 0, 0, 0.5, 0.19, 0.15, 6, DARK, 0, false);
        for (const d of v === 3 ? [1, -1] : [1]) {
          S.beam([0, h - 0.5, 0], [d * r, h, 0], 0.07, DARK);
          S.box(d * (r + 0.25), h, 0, 0.75, 0.13, 0.28, 0x8b8f8d, 0, 'b');
          const [e, f] = d > 0 ? [r - 0.1, r + 0.6] : [-r - 0.6, 0.1 - r];
          S.quad([e, h - 0.07, -0.13], [f, h - 0.07, -0.13], [f, h - 0.07, 0.13], [e, h - 0.07, 0.13], 0xfff2d8, 1);
        }
        if (v < 2) posts.push(x, z, 0.14, y, y + h);
        break;
      }
      case P.SIGNAL: {
        S.cyl(0, 0, 0, 6.3, 0.12, 0.09, 6, DARK, 0, false);
        S.cyl(0, 0, 0, 0.35, 0.2, 0.18, 6, DARK);
        S.beam([0, 5.9, 0], [3.7, 6.2, 3.7], 0.09, DARK);
        // Heads at the end of the arm and on the pole, and the walking man below. The red number is the program of the light, the green one the lamp.
        const f = ang + Math.PI / 4, lamp = (k: number) => (v << 16) | (k << 8);
        for (const [lx, ly] of [[3.6, 5.75], [0.12, 3.6]] as const) {
          S.at(x + lx * cs + lx * sn, y + ly, z - lx * sn + lx * cs, f);
          S.box(0, 0, 0, 0.24, 1.02, 0.34, 0x20211f);
          for (let k = 0; k < 3; k++) { S.disc(0.125, 0.32 - k * 0.32, 0, 0.12, 8, lamp(k), 14); S.box(0.19, 0.45 - k * 0.32, 0, 0.14, 0.02, 0.28, 0x20211f); }
        }
        S.at(x + 0.1 * cs + 0.1 * sn, y + 2.45, z - 0.1 * sn + 0.1 * cs, f);
        S.box(0, 0, 0, 0.2, 0.42, 0.42, 0x20211f);
        S.quad([0.106, -0.15, 0.15], [0.106, -0.15, -0.15], [0.106, 0.15, -0.15], [0.106, 0.15, 0.15], 0x0d0e0d);
        for (const [k, bars] of [[3, [[0, 0.105, 0.03, 0.03], [0, 0.035, 0.04, 0.045], [-0.035, -0.075, 0.018, 0.065], [0.035, -0.075, 0.018, 0.065], [0.06, 0.03, 0.03, 0.014]]], [4, [[0, -0.06, 0.065, 0.055], [-0.05, 0.045, 0.012, 0.055], [-0.017, 0.055, 0.012, 0.06], [0.017, 0.055, 0.012, 0.06], [0.05, 0.04, 0.012, 0.05], [0.085, -0.03, 0.016, 0.035]]]] as const)
          for (const [w, u, hw, hh] of bars) S.quad([0.112, u - hh, w + hw], [0.112, u - hh, w - hw], [0.112, u + hh, w - hw], [0.112, u + hh, w + hw], lamp(k), 14);
        posts.push(x, z, 0.15, y, y + 6);
        break;
      }
      case P.STOP:
        S.cyl(0, 0, 0, 3.16, 0.035, 0.035, 4, 0x9aa09f, 0, false); // up to the names of the streets
        S.disc(0.05, 2.25, 0, 0.42, 8, 0xf3f1ea, 0, 1, Math.PI / 8);
        S.disc(0.06, 2.25, 0, 0.385, 8, 0xc01722, 0, 1, Math.PI / 8);
        STOP_BARS.forEach(([u, v, hu, hv]) => S.quad([0.064, 2.25 + v - hv, -u + hu], [0.064, 2.25 + v - hv, -u - hu], [0.064, 2.25 + v + hv, -u - hu], [0.064, 2.25 + v + hv, -u + hu], 0xf6f4ee));
        S.disc(0.03, 2.25, 0, 0.42, 8, 0x9ba09f, 0, -1, Math.PI / 8);
        break;
      case P.BENCH: drawBench(S); for (const k of [-0.55, 0, 0.55]) solid(0, k, 0.24, 0.48); break;
      case P.BUS:
        S.cyl(0, 0, 0, 2.9, 0.035, 0.035, 4, 0x9aa09f, 0, false);
        S.box(0, 2.5, 0, 0.04, 0.7, 0.42, 0x1f5fa8);
        S.box(0, 2.22, 0, 0.05, 0.1, 0.42, 0xf4f1ea);
        if (v) {
          const g = v === 2 ? -1 : 1, X = x + sn * 2.6 * g, Z = z + cs * 2.6 * g; // the shelter stands to one side of the pole, the poster at its far end
          S.at(X, y, Z, ang);
          S.box(0, 2.45, 0, 1.5, 0.12, 4, 0x2e3436);
          for (const k of [-1.9, 1.9]) for (const u of [-0.65, 0.65]) S.box(u, 1.2, k, 0.1, 2.4, 0.1, 0x2e3436, 0, 'tb');
          S.quad([-0.7, 0.3, 1.85], [-0.7, 0.3, -1.85], [-0.7, 2.2, -1.85], [-0.7, 2.2, 1.85], 0x9fb9c0, 9, true);
          S.quad([-0.6, 0.3, -1.93 * g], [0.6, 0.3, -1.93 * g], [0.6, 2.2, -1.93 * g], [-0.6, 2.2, -1.93 * g], 0x9fb9c0, 9, true);
          S.box(-0.35, 0.5, -0.3 * g, 0.4, 0.06, 2.4, 0x5b5f5f);
          for (const k of [-1.2, 0.6]) S.box(-0.35, 0.24, k * g, 0.08, 0.48, 0.08, 0x2e3436, 0, 'tb');
          // A plain poster in the light box, both sides.
          S.box(0.0, 1.3, 1.95 * g, 1.2, 1.7, 0.08, 0x2e3436);
          S.box(0.0, 1.55, 1.95 * g, 1.08, 1.06, 0.1, 0x4f7d5a, 8);
          S.box(0.0, 0.76, 1.95 * g, 1.08, 0.44, 0.1, 0xa89868, 8);
          S.box(0.0, 1.72, 1.95 * g, 0.5, 0.34, 0.12, 0xa89868, 8);
          for (let k = -1.9; k < 2; k += 0.38) solid(-0.68, (2.6 + k) * g, 0.1, 2.4);
          for (const u of [-0.45, -0.15, 0.15, 0.45]) solid(u, (2.6 + 1.95) * g, 0.12, 2.2);
        }
        break;
      case P.HYDRANT:
        S.cyl(0, 0, 0, 0.55, 0.13, 0.12, 7, 0xb3372b);
        S.cyl(0, 0, 0.55, 0.72, 0.13, 0.03, 7, 0xb3372b);
        S.cyl(0, 0, 0, 0.07, 0.19, 0.19, 7, 0x8f2c23);
        S.box(0, 0.42, 0, 0.16, 0.14, 0.42, 0xd9d4c8);
        solid(0, 0, 0.16, 0.72);
        break;
      case P.DIVVY: {
        // Above 63 it stands in the parking lane, with posts at its ends.
        const lane = v > 63, n = Math.max(6, Math.min(16, v & 63));
        S.box(0, 0.04, 0, 0.9, 0.08, n * 0.9, 0x5d6264, 0, 'b');
        for (let k = 0; k < n; k++) {
          const w = (k - (n - 1) / 2) * 0.9;
          S.box(-0.3, 0.45, w, 0.16, 0.8, 0.14, 0x4b5154, 0, 'b');
          if ((k * 7 + i) % 4) { bike(S, 0.55, w); solid(0.55, w, 0.3, 1); }
        }
        S.box(-0.2, 1.2, (n / 2) * 0.9 + 0.5, 0.4, 2.4, 0.6, 0x41b6e6, 0, 'b');
        solid(-0.2, (n / 2) * 0.9 + 0.5, 0.32, 2.4);
        if (lane) for (const w of [-(n / 2) * 0.9 - 0.7, (n / 2) * 0.9 + 1.1]) for (const u of [0.1, 1.3]) { S.cyl(u, w, 0, 0.95, 0.05, 0.05, 6, 0xeeeae0); S.cyl(u, w, 0.6, 0.78, 0.056, 0.056, 6, 0xd9542b, 0, false); }
        break;
      }
      case P.BIKERACK:
        S.beam([0, 0, -0.35], [0, 0.85, -0.3], 0.05, 0x55595a); S.beam([0, 0.85, -0.3], [0, 0.85, 0.3], 0.05, 0x55595a); S.beam([0, 0.85, 0.3], [0, 0, 0.35], 0.05, 0x55595a);
        if (i % 5 < 2) { S.at(x + sn * 0.05 + 0.12 * cs, y - 0.02, z + cs * 0.05 - 0.12 * sn, ang + Math.PI / 2); bike(S, 0, 0, [0x7d3b34, 0x3f5d4a, 0x2d3a55, 0x9a8a55, 0x55595a][(i * 7) % 5]); }
        solid(0, 0, 0.3, 0.9);
        break;
      case P.BIN: S.cyl(0, 0, 0, 0.95, 0.28, 0.32, 8, 0x37423d); S.cyl(0, 0, 0.9, 1.0, 0.33, 0.33, 8, 0x2a332f); solid(0, 0, 0.32, 1); break;
      case P.MAILBOX: {
        const c = 0x24508f, d = 0x1b3f73;
        for (const u of [-0.2, 0.2]) for (const w of [-0.2, 0.2]) S.box(u, 0.08, w, 0.06, 0.16, 0.06, d, 0, 'tb');
        S.box(0, 0.6, 0, 0.52, 0.9, 0.5, c, 0, 't');
        for (let k = 0; k < 5; k++) { // the round top
          const e = (j: number, w: number) => [Math.cos((j / 5) * Math.PI) * 0.26, 1.05 + Math.sin((j / 5) * Math.PI) * 0.24, w], m = [0, 1.05, 0.25], o = [0, 1.05, -0.25];
          S.quad(e(k, 0.25), e(k, -0.25), e(k + 1, -0.25), e(k + 1, 0.25), c); S.quad(m, e(k, 0.25), e(k + 1, 0.25), m, c); S.quad(o, e(k + 1, -0.25), e(k, -0.25), o, c);
        }
        S.box(0.262, 1.0, 0, 0.02, 0.2, 0.4, d, 0, 'k'); S.box(0.28, 1.08, 0, 0.03, 0.03, 0.24, 0xb9bdc0);
        S.box(0.262, 0.62, 0, 0.012, 0.14, 0.3, 0xe9e6de, 0, 'k');
        solid(0, 0, 0.3, 1.25);
        break;
      }
      case P.COLUMN:
        S.box(0, v / 20, 0, 0.42, v / 10, 0.14, STEEL, 0, 'tb'); S.box(0, v / 20, 0, 0.14, v / 10, 0.36, STEEL, 0, 'tb');
        S.box(0, 0.15, 0, 0.7, 0.3, 0.7, 0xb0aaa0, 0, 'b');
        posts.push(x, z, 0.3, y, y + v / 10);
        break;
      case P.PIER:
        S.cyl(0, 0, -0.3, v / 10 + 0.4, 0.5, 0.5, 9, 0xb9b4a9, 0, false);
        posts.push(x, z, 0.52, y, y + v / 10);
        break;
    }
  }
}

/** A bench with its seat 0.48 m high, looking along local x. */
export function drawBench(S: Shape) {
  S.box(0.05, 0.45, 0, 0.45, 0.06, 1.7, WOOD);
  S.box(-0.2, 0.72, 0, 0.06, 0.36, 1.7, WOOD);
  for (const k of [-0.7, 0.7]) S.box(0, 0.22, k, 0.42, 0.44, 0.06, DARK, 0, 'b');
}

/** A parked bicycle, 1.6 m long, along local x. */
function bike(S: Shape, x: number, z: number, f = 0x5fc3ea) {
  for (const k of [-0.5, 0.5]) for (const d of [1, -1]) {
    // Two discs, tyre and spokes, seen from the side.
    for (const [r, h, e] of [[0.33, 0x26282a, 0.012], [0.27, 0x9ba1a3, 0.016]] as const) { const p = (i: number) => [x + k + Math.cos((i / 8) * 6.2832) * r, 0.34 + Math.sin((i / 8) * 6.2832) * r, z + d * e]; for (let i = 1; i < 7; i += 2) { const q = [p(0), p(i), p(i + 1), p(i + 2)]; if (d < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], h); } }
  }
  S.beam([x - 0.5, 0.36, z], [x + 0.05, 0.38, z], 0.045, f); S.beam([x + 0.05, 0.38, z], [x + 0.4, 0.85, z], 0.06, f); S.beam([x - 0.1, 0.36, z], [x - 0.2, 0.95, z], 0.045, f); S.beam([x - 0.17, 0.8, z], [x + 0.38, 0.86, z], 0.04, f); S.beam([x + 0.5, 0.34, z], [x + 0.38, 1.02, z], 0.045, f);
  S.box(x - 0.22, 0.97, z, 0.24, 0.07, 0.14, 0x26282a); S.box(x + 0.36, 1.04, z, 0.05, 0.04, 0.5, 0x26282a);
}

/** Rail lines: rails and ties, plus girders where the line is raised. */
function tracks(a: Pack['a'], size: number, S: Shape) {
  const { t0, txy, tz, tf } = a, legs: number[] = [];
  S.at(size / 2, 0, size / 2);
  for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.COLUMN) legs.push((a.px[i] / 65535 - 0.5) * size, (a.py[i] / 65535 - 0.5) * size);
  for (let l = 0; l + 1 < t0.length; l++) {
    let run = 0.4, beam = 3, rib = 0.5;
    const laid: number[] = []; // middles of the cross-beams
    for (let i = t0[l]; i + 1 < t0[l + 1]; i++) {
      const ax = txy[i * 2] * 0.01, az = txy[i * 2 + 1] * 0.01, ay = tz[i] * 0.01, bx = txy[i * 2 + 2] * 0.01, bz = txy[i * 2 + 3] * 0.01, by = tz[i + 1] * 0.01;
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 0.05) continue;
      const ux = dx / L, uz = dz / L, nx = -uz, nz = ux, up = tf[i] & 1, metra = tf[i] & 2;
      const at = (t: number, o: number, y: number) => [ax + ux * t + nx * o, ay + ((by - ay) * t) / L + y, az + uz * t + nz * o];
      for (const o of metra ? [-0.72, 0.72] : [-0.72, 0.72, 1.35]) {
        const w = 0.045, y = o > 1 ? 0.12 : 0;
        S.quad(at(0, o + w, y), at(L, o + w, y), at(L, o - w, y), at(0, o - w, y), RAIL);
        S.quad(at(0, o + w, y - 0.16), at(L, o + w, y - 0.16), at(L, o + w, y), at(0, o + w, y), 0x7a5d49);
        S.quad(at(L, o - w, y - 0.16), at(0, o - w, y - 0.16), at(0, o - w, y), at(L, o - w, y), 0x7a5d49);
      }
      const gap = up ? 0.86 : 0.8, hw = 0.2, hl = 1.32;
      for (; run < L; run += gap) {
        const y = -0.15;
        S.quad(at(run - hw, hl, y), at(run + hw, hl, y), at(run + hw, -hl, y), at(run - hw, -hl, y), TIE);
        if (!up) continue;
        S.quad(at(run + hw, hl, y - 0.2), at(run + hw, -hl, y - 0.2), at(run + hw, -hl, y), at(run + hw, hl, y), TIE);
        S.quad(at(run - hw, -hl, y - 0.2), at(run - hw, hl, y - 0.2), at(run - hw, hl, y), at(run - hw, -hl, y), TIE);
        S.quad(at(run - hw, -hl, y - 0.2), at(run + hw, -hl, y - 0.2), at(run + hw, hl, y - 0.2), at(run - hw, hl, y - 0.2), 0x55483d);
      }
      run -= L;
      // Over streets the railroad lies between two plate girders as high as a table, on a thin floor: there is little room above the trucks.
      if (up && metra) {
        const y0 = -0.7, y1 = 0.85, w = 0.09;
        S.quad(at(0, -2, y0), at(L, -2, y0), at(L, 2, y0), at(0, 2, y0), GIRDER); S.quad(at(0, 2, -0.36), at(L, 2, -0.36), at(L, -2, -0.36), at(0, -2, -0.36), GIRDER);
        for (const o of [-2.08, 2.08]) {
          S.quad(at(0, o + w, y0), at(L, o + w, y0), at(L, o + w, y1), at(0, o + w, y1), GIRDER); S.quad(at(L, o - w, y0), at(0, o - w, y0), at(0, o - w, y1), at(L, o - w, y1), GIRDER);
          for (const [e, d] of [[y1, 1], [y0 + 0.05, -1]]) { const b = 0.2, q = [at(0, o + b, e), at(L, o + b, e), at(L, o - b, e), at(0, o - b, e)]; if (d < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], GIRDER); }
          for (let e = rib; e < L; e += 1.9) for (const k of [-0.17, 0.17]) S.quad(at(e, o + k, y0), at(e, o, y0), at(e, o, y1), at(e, o + k, y1), GIRDER, 0, true);
        }
        rib += Math.ceil((L - rib) / 1.9) * 1.9 - L;
      } else if (up) {
        for (const o of [-0.95, 0.95]) {
          const y0 = -1.5, y1 = -0.35;
          S.quad(at(0, o, y0), at(L, o, y0), at(L, o, y1), at(0, o, y1), GIRDER, 0, true);
          S.quad(at(0, o - 0.17, y0), at(L, o - 0.17, y0), at(L, o + 0.17, y0), at(0, o + 0.17, y0), GIRDER);
        }
        // Cross-beams lie on the columns. Where there are none, over streets, one every 12 m.
        const cross = (t: number) => {
          const x = ax + ux * t, z = az + uz * t;
          if (laid.some((q, k) => k % 2 === 0 && Math.hypot(q - x, laid[k + 1] - z) < 1.5)) return;
          laid.push(x, z);
          S.beam(at(t, -2.15, -1.35), at(t, 2.15, -1.35), 0.5, GIRDER);
        };
        for (let k = 0; k < legs.length; k += 2) { const u = legs[k] - ax, v = legs[k + 1] - az, t = u * ux + v * uz; if (t > -0.3 && t < L + 0.3 && Math.abs(u * nx + v * nz) < 2.6) cross(t); }
        for (; beam < L; beam += 12) { const x = ax + ux * beam, z = az + uz * beam; if (!legs.some((q, k) => k % 2 === 0 && Math.hypot(q - x, legs[k + 1] - z) < 7)) cross(beam); }
        beam -= L;
      }
    }
  }
}

export const RAIL_H = 1.07;
function railings(a: Pack['a'], size: number, S: Shape) {
  const q = size / 65535;
  S.at(0, 0, 0);
  for (let i = 0; i < a.dek.length; i++) {
    if (a.dek[i] !== 1) continue;
    const ax = a.dex[i * 4] * q, az = a.dex[i * 4 + 1] * q, bx = a.dex[i * 4 + 2] * q, bz = a.dex[i * 4 + 3] * q, ay = a.dez[i * 2] * 0.01, by = a.dez[i * 2 + 1] * 0.01;
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.05) continue;
    const c = 0x5d6b66;
    for (const [y0, y1] of [[1.0, RAIL_H], [0.55, 0.6], [0.12, 0.17]] as const)
      S.quad([ax, ay + y0, az], [bx, by + y0, bz], [bx, by + y1, bz], [ax, ay + y1, az], c, 0, true);
    const n = Math.max(1, Math.round(L / 1.6)), w = 0.03 / L;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t, ex = (bx - ax) * w, ez = (bz - az) * w;
      S.quad([x - ex, y, z - ez], [x + ex, y, z + ez], [x + ex, y + 1.03, z + ez], [x - ex, y + 1.03, z - ez], c, 0, true);
    }
  }
}

/** Raised ground floor by style; must match b0 in the facade shader. */
export const BASE: Record<number, number> = { [STYLE.FRAME]: 0.8, [STYLE.BRICK]: 1.1, [STYLE.GREYSTONE]: 1.3, [STYLE.COURTYARD]: 1.1, [STYLE.MODERN]: 0.2, [STYLE.CIVIC]: 1, [STYLE.CHURCH]: 1.6 };
/** Storeys to draw: the recorded count unless it makes floors implausibly tall or low. */
export function storeys(st: number, rec: number, H: number): number {
  const top = st === STYLE.FRAME ? 0.4 : 0.8, h = Math.max(2, H - (BASE[st] ?? 0) - top), tall = st === STYLE.INDUSTRIAL || st === STYLE.CIVIC || st === STYLE.BIGBOX ? 5.4 : 4.3;
  if (st === STYLE.CHURCH) return 1;
  const n = Math.max(1, rec);
  return h / n > tall ? Math.max(1, Math.round(h / (tall - 0.9))) : h / n < 2.45 ? Math.max(1, Math.floor(h / 2.7)) : n;
}
export const doorU = (seed: number, L: number) => Math.min(Math.max(L * (0.2 + 0.15 * ((seed & 255) % 5)), 1.1), L - 1.1);

/** Stoops, wooden back porches, posts under canopies and rooftop boxes. All placed by rule. */
function houseTrim(a: Pack['a'], size: number, S: Shape, H: HeightGrid, posts: Posts, steps: number[], doors: number[]) {
  const { bp0, pr0, rv0, vxy, vf, pz0, pz1, bstyle, bseed, bflag, bfl, bgmed, proof } = a;
  const c = size / 2;
  const rings: { r: Float32Array; x0: number; x1: number; z0: number; z1: number }[] = [];
  for (let b = 0; b < bstyle.length; b++) {
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], r = new Float32Array((e - s) * 2);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      const x = (r[i] = vxy[s * 2 + i] * 0.01), z = (r[i + 1] = vxy[s * 2 + i + 1] * 0.01);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    }
    rings.push({ r, x0, x1, z0, z1 });
  }
  const taken = (x: number, z: number) => rings.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inRing(q.r, x, z));
  const bare = (a as unknown as { bare?: Float32Array[] }).bare;
  /** Posts along the edge of a canopy, except where it leans on a building. */
  const canopy = (b: number) => {
    const { r } = rings[b], top = pz1[bp0[b]] * 0.01 - 0.5, n = r.length / 2, mine: number[] = [], wood = top - bgmed[b] * 0.01 < 3.2, col = wood ? 0x7b6750 : 0xcdc8bd, w = wood ? 0.16 : 0.26;
    const wall = (x: number, z: number) => rings.some((q, k) => bstyle[k] !== STYLE.CANOPY && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inRing(q.r, x, z));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = r[i * 2], az = r[i * 2 + 1], dx = r[j * 2] - ax, dz = r[j * 2 + 1] - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
      if (L < 1.4) continue;
      for (let k = 0, m = Math.max(1, Math.ceil((L - 1) / 7.5)); k <= m; k++) {
        const t = 0.5 + ((L - 1) * k) / m, x = ax + ux * t + uz * 0.5, z = az + uz * t - ux * 0.5, X = c + x, Z = c + z;
        if (X < 0 || Z < 0 || X > size || Z > size || !inRing(r, x, z) || wall(x, z) || wall(x - uz * 1.1, z + ux * 1.1)) continue;
        const cl = (a.cls as Uint8Array | undefined)?.[Math.min(511, Math.floor(Z * 2)) * 512 + Math.min(511, Math.floor(X * 2))] ?? 0, y = H.at(X, Z), h = top - y;
        if (bare?.some((q) => inRing(q, X, Z))) continue; // a hand-built place has something else there
        if (cl === 1 || cl === 2 || cl === 23 || h < 1.6 || h > 8.6) continue; // not in a street or on the tracks; the roofs of the L stand on their stations
        if (mine.some((q, o) => o % 2 === 0 && Math.hypot(q - x, mine[o + 1] - z) < 2)) continue;
        mine.push(x, z);
        S.at(X, y, Z, Math.atan2(-uz, ux)).box(0, h / 2 - 0.15, 0, w, h + 0.3, w, col, 0, 'bk');
        if (!wood) S.box(0, 0.2, 0, w + 0.22, 0.7, w + 0.22, 0xa9a59b, 0, 'b');
        posts.push(X, Z, w * 0.62, y, top);
      }
    }
  };
  for (let b = 0; b < bstyle.length; b++) {
    if (bflag[b] & 4) continue;
    if (bstyle[b] === STYLE.CANOPY) { canopy(b); continue; }
    if (pz0[bp0[b]] > bgmed[b] + 200) continue; // a walkway over a street
    const st = bstyle[b], sd = bseed[b], g = bgmed[b] * 0.01, q = bp0[b], b0 = BASE[st] ?? 0, top = pz1[q] * 0.01, lv = storeys(st, bfl[b], top - g + 0.5), r = pr0[q], s = rv0[r], e = rv0[r + 1];
    const fh = Math.max(2.2, (top - g + (proof[q] < 0 ? 0.5 : 0) - b0 - (st === STYLE.FRAME ? 0.4 : 0.8)) / lv);
    let porch = 0;
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, L = Math.hypot(dx, dz);
      const kind = vf[i] & 3;
      if (L < 2.6 || kind < 2) continue;
      const ux = dx / L, uz = dz / L, nx = -uz, nz = ux; // outward
      const ang = Math.atan2(-nz, nx);
      if (kind === 2 && vf[i] & 4 && !(bflag[b] & 1) && b0 > 0.4) {
        // Down to the ground where the steps end: on a slope that is not where the house stands.
        const u = doorU(sd, L), col = st === STYLE.FRAME ? 0x9a8468 : 0xb9b3a6, X = c + ax + ux * u, Z = c + az + uz * u, top = g + b0;
        let n = Math.max(3, Math.round(b0 / 0.19)), y = g;
        const street = (d: number) => { const e = (a.cls as Uint8Array | undefined)?.[Math.min(511, Math.max(0, Math.floor((Z + nz * d) * 2))) * 512 + Math.min(511, Math.max(0, Math.floor((X + nx * d) * 2)))] ?? 0; return e >= 1 && e <= 4; };
        if (street(0.8) || street(STOOP.landing + (n - 1) * STOOP.tread)) continue; // the house stands right at the roadway
        for (let k = 0; k < 2; k++) { const d = STOOP.landing + n * STOOP.tread, fx = X + nx * d, fz = Z + nz * d; if (fx < 0 || fz < 0 || fx > size || fz > size) break; y = Math.min(top - 0.3, H.at(fx, fz) + 0.12); n = Math.max(2, Math.round((top - y) / 0.19)); }
        const h0 = top - y;
        S.at(X, y, Z, ang);
        S.box(STOOP.landing / 2, h0 / 2 - 0.2, 0, STOOP.landing, h0 + 0.36, STOOP.width, col, 0, 'bk');
        for (let k = 1; k < n; k++) { const h = h0 * (1 - k / n); S.box(STOOP.landing + (k - 0.5) * STOOP.tread, h / 2 - 0.2, 0, STOOP.tread, h + 0.4, STOOP.width - 0.2, col, 0, 'bk'); }
        steps.push(X, Z, ang, y, h0, n); doors.push(X, Z, ang, STOOP.landing + n * STOOP.tread + 0.5);
      }
      if (kind === 2 && bflag[b] & 1 && L > 3.4) { // the doors of shops, where the shader for walls draws them (render/glsl.ts, shopfront)
        const m = Math.max(1, Math.floor(L / 6.5)), w = L / m;
        for (let k = 1; k <= m && w > 3.4; k++) {
          const X = c + ax + ux * (k * w - 1.1), Z = c + az + uz * (k * w - 1.1), o = (a.cls as Uint8Array | undefined)?.[Math.min(511, Math.max(0, Math.floor((Z + nz * 0.9) * 2))) * 512 + Math.min(511, Math.max(0, Math.floor((X + nx * 0.9) * 2)))] ?? 0;
          if (o === 6 || o === 7 || o === 25) doors.push(X, Z, ang, 0.9);
        }
      }
      if (kind === 3 && !porch && !(bflag[b] & 8) && lv >= 2 && L > 4.4 && proof[q] < 0 && (st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.COURTYARD) && (sd * 37) % 10 < 7) {
        const w = Math.min(L - 0.8, 4.6), D = 1.9, mx = ax + dx / 2, mz = az + dz / 2;
        if (taken(mx + nx * 2.3 + ux * w / 2, mz + nz * 2.3 + uz * w / 2) || taken(mx + nx * 2.3 - ux * w / 2, mz + nz * 2.3 - uz * w / 2)) continue;
        porch = 1;
        const col = [0x8f8a80, 0x7d6a56, 0xa39a8c, 0x6f6f6b][sd % 4], n = Math.min(lv, 5);
        S.at(c + mx, g, c + mz, ang);
        for (let k = 0; k < n; k++) {
          const y = b0 + k * fh;
          S.box(D / 2, y, 0, D, 0.16, w, col, 0, 'k');
          S.box(D, y + 0.95, 0, 0.07, 0.09, w, col, 0, 'k'); S.box(D, y + 0.5, 0, 0.05, 0.07, w, col, 0, 'tbk');
          for (const o of [-1, 1]) S.box(D / 2, y + 0.95, (o * w) / 2, D, 0.09, 0.07, col, 0, 'k');
          if (k) S.beam([D - 0.45, y - fh, -w / 2 + 0.4], [D - 0.45, y, w / 2 - 0.9], 0.34, col);
          else S.beam([D + 0.1, -0.1, -w / 2 - 1.1], [D - 0.4, y, -w / 2 + 0.4], 0.34, col);
        }
        const h = b0 + (n - 1) * fh + 2.5;
        for (const o of [-1, 1]) S.box(D - 0.07, h / 2 - 0.2, o * (w / 2 - 0.07), 0.14, h + 0.4, 0.14, col, 0, 'b');
        S.box(D / 2, h + 0.05, 0, D + 0.3, 0.12, w + 0.3, 0x86827b, 0, 'k');
      }
    }
    // Rooftop boxes and chimneys.
    const R = rings[b], area = (R.x1 - R.x0) * (R.z1 - R.z0);
    if (st === STYLE.GARAGE || st === STYLE.DECK) continue;
    if (proof[q] >= 0) {
      const k = proof[q] * 8, f = a.roof;
      const roof = roofParams(a, q);
      if (sd % 3 && roof) { const x = f[k] + Math.cos(f[k + 2]) * 1.8, z = -(f[k + 1] + Math.sin(f[k + 2]) * 1.8), y = roofY(roof, x, z) - 0.35, h = Math.max(1.5, f[k + 5] + 0.45 - y); if (inRing(R.r, x, z) && h < 3.2) S.at(c + x, y, c + z, f[k + 2]).box(0, h / 2, 0, 0.6, h, 0.6, 0x9a5f4a, 0, 'b'); }
      continue;
    }
    const want = area > 1500 ? 6 : area > 500 ? 3 : area > 90 ? 1 : 0;
    const laid: number[] = [];
    for (let k = 0, t = 0; k < want && t < want * 4; t++) {
      const f = (m: number) => { let n = sd * 977 + t * 131 + m; n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }, x = R.x0 + (R.x1 - R.x0) * (0.15 + 0.7 * f(31)), z = R.z0 + (R.z1 - R.z0) * (0.15 + 0.7 * f(57));
      const bw = 1.3 + 2.4 * f(17), bd = 1.3 + 2 * f(71), h = 0.9 + 1.5 * f(41);
      if (![[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([m, o]) => inRing(R.r, x + (m * bw) / 1.6, z + (o * bd) / 1.6)) || laid.some((v, i) => i % 3 === 0 && Math.hypot(v - x, laid[i + 1] - z) < laid[i + 2] + (bw + bd) / 4 + 0.8)) continue;
      k++; laid.push(x, z, (bw + bd) / 4);
      S.at(c + x, top, c + z, 0).box(0, h / 2, 0, bw, h, bd, [0xb7b6b1, 0x9c9a94, 0xc9c4b8, 0x8f7f72][(sd + t) % 4], 0, 'b');
    }
  }
}
