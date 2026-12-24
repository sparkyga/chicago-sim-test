import type { Pack } from '../format';
import type { HeightGrid } from './ground';
import { houseTrim } from './houseTrim';
import { Shape, type ShapeGeo } from './shape';

export const P = { LAMP: 0, SIGNAL: 1, STOP: 2, BENCH: 3, BUS: 4, HYDRANT: 5, DIVVY: 6, BIKERACK: 7, BIN: 8, COLUMN: 9, SHELTER: 10, FLAG: 11, BUOY: 12, PIER: 13 } as const;
const STEEL = 0x77716a, DARK = 0x3f4645, WOOD = 0x9a7754, TIE = 0x6a5a4c, RAIL = 0x9c9791, GIRDER = 0x857a69;

/** Things near the ground that stop a walker: x, z, radius, bottom, top. */
export type Posts = number[];

/** `steps` gets x, z, angle, ground, height of the landing and number of risers of every flight up to a front door; `doors` gets x, z, angle and
 *  the metres one walks straight out of every door, of houses and of shops; `pads` the floors of porches: x, z, angle, from and to along it, from
 *  and to beside it, bottom and top. */
export function buildProps(p: Pack, size: number, H: HeightGrid, posts: Posts, steps: number[], doors: number[] = [], pads: number[] = []): ShapeGeo {
  const a = p.a, S = new Shape();
  S.twoSided = true;
  if (a.px) furniture(a, size, H, S, posts);
  if (a.txy) tracks(a, size, S);
  if (a.dek) railings(a, size, S);
  if (a.bstyle) houseTrim(a, size, S, H, posts, steps, doors, pads);
  return S.done();
}

function furniture(a: Pack['a'], size: number, H: HeightGrid, S: Shape, posts: Posts) {
  const q = size / 65535;
  for (let i = 0; i < a.px.length; i++) {
    const x = a.px[i] * q, z = a.py[i] * q, ang = (a.pa[i] / 256) * Math.PI * 2, v = a.pv[i], t = a.pt[i], y = H.at(x, z) + 0.12;
    S.at(x, y, z, ang);
    switch (t) {
      case P.LAMP: {
        const h = v ? 9.2 : 7.4, r = v ? 2.4 : 1.6;
        S.cyl(0, 0, 0, h, 0.11, 0.06, 6, DARK, 0, false);
        S.cyl(0, 0, 0, 0.5, 0.19, 0.15, 6, DARK, 0, false);
        S.beam([0, h - 0.5, 0], [r, h, 0], 0.07, DARK);
        S.box(r + 0.25, h, 0, 0.75, 0.13, 0.28, 0x8b8f8d, 0, 'b');
        S.quad([r - 0.1, h - 0.07, -0.13], [r + 0.6, h - 0.07, -0.13], [r + 0.6, h - 0.07, 0.13], [r - 0.1, h - 0.07, 0.13], 0xfff2d8, 1);
        posts.push(x, z, 0.14, y, y + h);
        break;
      }
      case P.SIGNAL: {
        S.cyl(0, 0, 0, 6.3, 0.12, 0.09, 6, DARK, 0, false);
        S.beam([0, 5.9, 0], [3.7, 6.2, 3.7], 0.09, DARK);
        const f = ang + Math.PI / 4, ns = Math.abs(Math.sin(f)) > 0.707 ? 2 : 5, c = Math.cos(ang), s = Math.sin(ang);
        for (const [lx, ly] of [[3.6, 5.75], [0.12, 3.1]] as const) {
          S.at(x + lx * c + lx * s, y + ly, z - lx * s + lx * c, f);
          S.box(0, 0, 0, 0.24, 1.02, 0.34, 0x20211f);
          for (let k = 0; k < 3; k++) S.disc(0.13, 0.32 - k * 0.32, 0, 0.12, 8, [0xff3b2f, 0xffc531, 0x37e07a][k], ns + k);
        }
        posts.push(x, z, 0.15, y, y + 6);
        break;
      }
      case P.STOP:
        S.cyl(0, 0, 0, 2.5, 0.035, 0.035, 4, 0x9aa09f, 0, false);
        S.disc(0.05, 2.25, 0, 0.42, 8, 0xf3f1ea, 0, 1, Math.PI / 8);
        S.disc(0.06, 2.25, 0, 0.385, 8, 0xc01722, 0, 1, Math.PI / 8);
        S.box(0.065, 2.25, 0, 0.004, 0.11, 0.5, 0xf6f4ee, 0, 'tbklr');
        S.disc(0.03, 2.25, 0, 0.42, 8, 0x9ba09f, 0, -1, Math.PI / 8);
        break;
      case P.BENCH: drawBench(S); break;
      case P.BUS:
        S.cyl(0, 0, 0, 2.9, 0.035, 0.035, 4, 0x9aa09f, 0, false);
        S.box(0, 2.5, 0, 0.04, 0.7, 0.42, 0x1f5fa8);
        S.box(0, 2.22, 0, 0.05, 0.1, 0.42, 0xf4f1ea);
        if (v) {
          S.at(x + Math.sin(ang) * 2.6, y, z + Math.cos(ang) * 2.6, ang);
          S.box(0, 2.45, 0, 1.6, 0.12, 4, 0x2e3436);
          for (const k of [-1.9, 1.9]) S.box(-0.65, 1.2, k, 0.1, 2.4, 0.1, 0x2e3436, 0, 'tb');
          for (const k of [-1.9, 1.9]) S.box(0.65, 1.2, k, 0.1, 2.4, 0.1, 0x2e3436, 0, 'tb');
          S.quad([-0.7, 0.3, 1.85], [-0.7, 0.3, -1.85], [-0.7, 2.2, -1.85], [-0.7, 2.2, 1.85], 0x9fb9c0, 0, true);
          S.box(-0.35, 0.5, 0, 0.4, 0.06, 2.4, 0x5b5f5f);
          // A plain poster in the light box, both sides.
          S.box(0.0, 1.3, 1.95, 1.2, 1.7, 0.08, 0x2e3436);
          S.box(0.0, 1.55, 1.95, 1.08, 1.06, 0.1, 0x4f7d5a, 8);
          S.box(0.0, 0.76, 1.95, 1.08, 0.44, 0.1, 0xa89868, 8);
          S.box(0.0, 1.72, 1.95, 0.5, 0.34, 0.12, 0xa89868, 8);
        }
        break;
      case P.HYDRANT:
        S.cyl(0, 0, 0, 0.55, 0.13, 0.12, 7, 0xb3372b);
        S.cyl(0, 0, 0.55, 0.72, 0.13, 0.03, 7, 0xb3372b);
        S.box(0, 0.42, 0, 0.16, 0.14, 0.42, 0xd9d4c8);
        break;
      case P.DIVVY: {
        const n = Math.max(6, Math.min(16, v));
        S.box(0, 0.04, 0, 0.9, 0.08, n * 0.9, 0x5d6264, 0, 'b');
        for (let k = 0; k < n; k++) {
          const w = (k - (n - 1) / 2) * 0.9;
          S.box(-0.3, 0.45, w, 0.16, 0.8, 0.14, 0x4b5154, 0, 'b');
          if ((k * 7 + i) % 4) bike(S, 0.55, w);
        }
        S.box(-0.2, 1.2, (n / 2) * 0.9 + 0.5, 0.4, 2.4, 0.6, 0x41b6e6, 0, 'b');
        break;
      }
      case P.BIKERACK:
        S.beam([0, 0, -0.35], [0, 0.85, -0.3], 0.05, 0x55595a); S.beam([0, 0.85, -0.3], [0, 0.85, 0.3], 0.05, 0x55595a); S.beam([0, 0.85, 0.3], [0, 0, 0.35], 0.05, 0x55595a);
        break;
      case P.BIN: S.cyl(0, 0, 0, 0.95, 0.28, 0.32, 8, 0x37423d); break;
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

function bike(S: Shape, x: number, z: number) {
  const f = 0x5fc3ea;
  for (const k of [-0.5, 0.5]) S.quad([x + k - 0.3, 0.05, z], [x + k + 0.3, 0.05, z], [x + k + 0.3, 0.65, z], [x + k - 0.3, 0.65, z], 0x2b2e30, 0, true);
  S.beam([x - 0.5, 0.4, z], [x + 0.05, 0.42, z], 0.06, f); S.beam([x + 0.05, 0.42, z], [x + 0.42, 0.85, z], 0.08, f); S.beam([x - 0.12, 0.4, z], [x - 0.18, 0.95, z], 0.05, f);
  S.box(x - 0.2, 0.97, z, 0.24, 0.07, 0.14, 0x26282a); S.box(x + 0.4, 1.02, z, 0.06, 0.05, 0.5, 0x26282a);
}

/** Rail lines: rails and ties, plus girders where the line is raised. */
function tracks(a: Pack['a'], size: number, S: Shape) {
  const { t0, txy, tz, tf } = a, legs: number[] = [];
  S.at(size / 2, 0, size / 2);
  for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.COLUMN) legs.push((a.px[i] / 65535 - 0.5) * size, (a.py[i] / 65535 - 0.5) * size);
  for (let l = 0; l + 1 < t0.length; l++) {
    let run = 0.4, beam = 3;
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
      if (up) {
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
