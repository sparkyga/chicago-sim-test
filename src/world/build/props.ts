import type { Pack } from '../format';
import { STYLE, buildingColor } from '../palette';
import { STOOP, inRing } from '../collision';
import type { HeightGrid } from './ground';
import { eaveOf, roofParams, roofY } from './roofs';
import { SHOP_H, TRIMS, dice, floorH, frontOf, lookOf, storeys, type Look } from './look';
import { PARAPET, PLAIN, goesOn } from './facades';
import { Shape, type ShapeGeo } from './shape';

export const P = { LAMP: 0, SIGNAL: 1, STOP: 2, BENCH: 3, BUS: 4, HYDRANT: 5, DIVVY: 6, BIKERACK: 7, BIN: 8, COLUMN: 9, SHELTER: 10, FLAG: 11, BUOY: 12, PIER: 13 } as const;
const STEEL = 0x77716a, DARK = 0x3f4645, WOOD = 0x9a7754, TIE = 0x6a5a4c, RAIL = 0x9c9791, GIRDER = 0x857a69;

/** Surface code of railings made of thin bars. */
const BARS = 40;

/** Things near the ground that stop a walker: x, z, radius, bottom, top. */
export type Posts = number[];

/** `steps` gets x, z, angle, ground, height of the landing and number of risers of every flight up to a front door. */
export function buildProps(p: Pack, size: number, H: HeightGrid, posts: Posts, steps: number[]): ShapeGeo {
  const a = p.a, S = new Shape();
  if (a.px) furniture(a, size, H, S, posts);
  if (a.txy) tracks(a, size, S);
  if (a.dek) railings(a, size, S);
  if (a.bstyle) houseTrim(a, size, S, H, posts, steps);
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
      case P.BENCH:
        S.box(0.05, 0.45, 0, 0.45, 0.06, 1.7, WOOD);
        S.box(-0.2, 0.72, 0, 0.06, 0.36, 1.7, WOOD);
        for (const k of [-0.7, 0.7]) S.box(0, 0.22, k, 0.42, 0.44, 0.06, DARK, 0, 'b');
        break;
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

/** Stoops, wooden back porches, posts under canopies and rooftop boxes. All placed by rule. */
function houseTrim(a: Pack['a'], size: number, S: Shape, H: HeightGrid, posts: Posts, steps: number[]) {
  const { bp0, pr0, rv0, vxy, vf, pz1, bstyle, bseed, bflag, bfl, bgmed, proof } = a;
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
        if (cl === 1 || cl === 2 || cl === 23 || h < 1.6 || h > 8.6) continue; // not in a street or on the tracks; the roofs of the L stand on their stations
        if (mine.some((q, o) => o % 2 === 0 && Math.hypot(q - x, mine[o + 1] - z) < 2)) continue;
        mine.push(x, z);
        S.at(X, y, Z, Math.atan2(-uz, ux)).box(0, h / 2 - 0.15, 0, w, h + 0.3, w, col, 0, 'bk');
        if (!wood) S.box(0, 0.2, 0, w + 0.22, 0.7, w + 0.22, 0xa9a59b, 0, 'b');
        posts.push(X, Z, w * 0.62, y, top);
      }
    }
  };
  /** A railing of thin bars with a rail on top, seen from both sides: from one local point to another, both at the foot. */
  const rail = (p: number[], q: number[], h: number, c: number) => {
    S.quad(p, q, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], c, BARS, true);
    S.quad([p[0], p[1] + h - 0.03, p[2]], [q[0], q[1] + h - 0.03, q[2]], [q[0], q[1] + h + 0.04, q[2]], [p[0], p[1] + h + 0.04, p[2]], c, 0, true);
  };
  const kind = (X: number, Z: number) => (a.cls as Uint8Array | undefined)?.[Math.min(511, Math.max(0, Math.floor(Z * 2))) * 512 + Math.min(511, Math.max(0, Math.floor(X * 2)))] ?? 0;
  for (let b = 0; b < bstyle.length; b++) {
    if (bflag[b] & 4) continue;
    if (bstyle[b] === STYLE.CANOPY) { canopy(b); continue; }
    const st = bstyle[b], sd = bseed[b], g = bgmed[b] * 0.01, q = bp0[b], K = lookOf(a, b), b0 = K.b0, top = pz1[q] * 0.01, shop = !!(bflag[b] & 1), pitched = proof[q] >= 0, r = pr0[q], s = rv0[r], e = rv0[r + 1], roof = pitched ? roofParams(a, q) : undefined;
    // The same heights as in facades.ts, or porches and steps would miss the floors.
    const H0 = (roof ? eaveOf(a, q, roof) : top + (PARAPET[st] ?? 0)) - g, lv = storeys(K, shop, bfl[b], H0), fh = floorH(K, shop, lv, H0), z0 = (k: number) => (shop ? (k ? SHOP_H + (k - 1) * fh : 0.1) : b0 + k * fh);
    const iron = [0x1d1f20, 0x1d1f20, 0x24332b, 0x2b2422][K.row % 4];
    let porch = 0;
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, L = Math.hypot(dx, dz);
      const k3 = vf[i] & 3;
      if (L < 2.2 || k3 < 2) continue;
      const ux = dx / L, uz = dz / L, nx = -uz, nz = ux; // outward
      const ang = Math.atan2(-nz, nx), KF = k3 === 2 && (vf[i] & PLAIN || pitched || goesOn(a, b, q, ax, az, ax + dx, az + dz)) ? { ...K, bay: 0 } : K;
      if (k3 === 2 && vf[i] & 4 && !shop && b0 > 0.4) {
        // Down to the ground where the steps end: on a slope that is not where the house stands.
        const u = Math.round((frontOf(KF, L, lv, shop, true).door / L) * 255) / 255 * L, col = st === STYLE.FRAME ? [0x8b7a66, 0x9a9284, 0x6d6f6c][K.row % 3] : K.row % 3 ? 0xa39c8d : 0x8f8a80, X = c + ax + ux * u, Z = c + az + uz * u, top = g + b0;
        let n = Math.max(3, Math.round(b0 / 0.19)), y = g;
        const street = (d: number) => { const e = kind(X + nx * d, Z + nz * d); return e >= 1 && e <= 4; };
        if (street(0.8) || street(STOOP.landing + (n - 1) * STOOP.tread)) continue; // the house stands right at the roadway
        for (let k = 0; k < 2; k++) { const d = STOOP.landing + n * STOOP.tread, fx = X + nx * d, fz = Z + nz * d; if (fx < 0 || fz < 0 || fx > size || fz > size) break; y = Math.min(top - 0.3, H.at(fx, fz) + 0.12); n = Math.max(2, Math.round((top - y) / 0.19)); }
        const h0 = top - y, D = STOOP.landing, T = STOOP.tread, w = STOOP.width / 2, end = D + (n - 1) * T, wood = st === STYLE.FRAME && K.row % 5 < 3;
        S.at(X, y, Z, ang);
        S.quad([0, h0, w], [D, h0, w], [D, h0, -w], [0, h0, -w], col, wood ? 0 : 23);
        for (let k = 1; k <= n; k++) { const x = D + (k - 1) * T, h = h0 * (1 - k / n), hp = h0 * (1 - (k - 1) / n); S.quad([x, h - 0.02, w], [x, h - 0.02, -w], [x, hp, -w], [x, hp, w], col); if (k < n) S.quad([x, h, w], [x + T, h, w], [x + T, h, -w], [x, h, -w], col); }
        for (const o of [1, -1]) { // cheeks beside the steps
          const z = o * w, P = [[0, -0.3, z], [D, -0.3, z], [D, h0, z], [0, h0, z]], Q = [[D, -0.3, z], [end, -0.3, z], [end, h0 / n, z], [D, h0, z]];
          if (o < 0) { P.reverse(); Q.reverse(); }
          S.quad(P[0], P[1], P[2], P[3], col, wood ? 0 : 23); S.quad(Q[0], Q[1], Q[2], Q[3], col, wood ? 0 : 23);
        }
        if (h0 > 0.5) for (const o of [1, -1]) { rail([D, h0, o * (w - 0.05)], [end, h0 / n, o * (w - 0.05)], 0.9, wood ? col : iron); if (o * (K.row % 2 ? 1 : -1) > 0 || h0 > 1.1) rail([0.05, h0, o * (w - 0.05)], [D, h0, o * (w - 0.05)], 0.9, wood ? col : iron); }
        steps.push(X, Z, ang, y, h0, n);
        // A little roof over the door: on posts before wooden houses, on brackets before some others.
        const plain = !!(vf[i] & PLAIN), hood = K.row % 7;
        if (!plain && (st === STYLE.FRAME ? hood < 5 : hood < 1) && fh > 2.6) {
          const tc = TRIMS[K.trim], d = D + 0.15, y1 = h0 + 2.72, wr = w + 0.12;
          if (st === STYLE.FRAME) for (const o of [1, -1]) S.box(D - 0.08, h0 + 1.36, o * (w - 0.08), 0.13, 2.72, 0.13, tc, 0, 'tb');
          S.box(d / 2, y1 + 0.09, 0, d, 0.2, wr * 2, tc, 0, 'tk');
          if (hood % 2 && y1 + 0.95 < b0 + fh + 0.72) { const A = [0, y1 + 0.85, 0], B = [d + 0.12, y1 + 0.85, 0], sh = 0x55504c; S.quad([0, y1 + 0.17, wr + 0.1], [d + 0.12, y1 + 0.17, wr + 0.1], B, A, sh, 35); S.quad([d + 0.12, y1 + 0.17, -wr - 0.1], [0, y1 + 0.17, -wr - 0.1], A, B, sh, 35); S.quad([d, y1 + 0.17, wr], [d, y1 + 0.17, -wr], [d, y1 + 0.82, 0], [d, y1 + 0.82, 0], tc); }
          else S.quad([0, y1 + 0.32, wr], [d, y1 + 0.19, wr], [d, y1 + 0.19, -wr], [0, y1 + 0.32, -wr], 0x55504c, 0);
        }
      }
      // Balconies on new fronts, one over the other beside the bay.
      if (k3 === 2 && st === STYLE.MODERN && !(vf[i] & PLAIN) && !pitched && lv >= 3 && L > 5.4 && L < 60 && K.row % 5 < 2 && top - g < 26) {
        const F = frontOf(KF, L, lv, shop, false), m = L > 14 ? Math.floor(L / 7.5) : 1;
        for (let t = 0; t < m; t++) {
          const u = F.bay ? (F.bay.u < L / 2 ? L - 1.5 : 1.5) : ((t + 0.5) * L) / m, D = 1.1, w = 1.25;
          if (kind(c + ax + ux * u + nx * 1.2, c + az + uz * u + nz * 1.2) - 1 >>> 0 < 4) continue;
          S.at(c + ax + ux * u, g, c + az + uz * u, ang);
          for (let k = 1; k < lv; k++) { const y = z0(k) + 0.02; S.box(D / 2, y - 0.07, 0, D, 0.16, w * 2, 0x6d6b68, 0, 'k'); rail([D - 0.03, y, w], [D - 0.03, y, -w], 1.05, iron); for (const o of [1, -1]) rail([0.02, y, o * w], [D, y, o * w], 1.05, iron); }
        }
      }
      // The wooden stairs behind every flat in Chicago.
      if (k3 === 3 && !porch && !(bflag[b] & 8) && lv >= 2 && L > 4 && L < 40 && !pitched && (st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.COURTYARD || st === STYLE.STORE || st === STYLE.FRAME) && dice(sd, 21) < 0.86) {
        const w = Math.min(L - 0.7, 5), D = 2, mx = ax + dx / 2, mz = az + dz / 2;
        if (taken(mx + nx * 2.4 + ux * w / 2, mz + nz * 2.4 + uz * w / 2) || taken(mx + nx * 2.4 - ux * w / 2, mz + nz * 2.4 - uz * w / 2) || taken(mx + nx * 1.2, mz + nz * 1.2)) continue;
        const road = kind(c + mx + nx * 2, c + mz + nz * 2);
        if (road >= 1 && road <= 4) continue; // it would stand in the alley
        porch = 1;
        const col = [0x6f5c49, 0x8b8579, 0x7a5a44, 0x85684c, 0x6b6964][Math.floor(dice(sd, 22) * 5)], n = Math.min(lv, 5), dir = sd & 1 ? 1 : -1;
        S.at(c + mx, g, c + mz, ang);
        for (let k = 0; k < n; k++) {
          const y = z0(k);
          if (y > 0.3) { S.quad([0, y + 0.03, w / 2], [D, y + 0.03, w / 2], [D, y + 0.03, -w / 2], [0, y + 0.03, -w / 2], col, 22); S.quad([0, y - 0.2, -w / 2], [D, y - 0.2, -w / 2], [D, y - 0.2, w / 2], [0, y - 0.2, w / 2], col); S.quad([D, y - 0.2, w / 2], [D, y - 0.2, -w / 2], [D, y + 0.03, -w / 2], [D, y + 0.03, w / 2], col); for (const o of [1, -1]) S.quad([o > 0 ? 0 : D, y - 0.2, (o * w) / 2], [o > 0 ? D : 0, y - 0.2, (o * w) / 2], [o > 0 ? D : 0, y + 0.03, (o * w) / 2], [o > 0 ? 0 : D, y + 0.03, (o * w) / 2], col); }
          if (y > 0.3) { rail([D - 0.03, y, w / 2], [D - 0.03, y, -w / 2], 1.02, col); for (const o of [-1, 1]) S.quad([0, y + 0.98, (o * w) / 2], [D, y + 0.98, (o * w) / 2], [D, y + 1.05, (o * w) / 2], [0, y + 1.05, (o * w) / 2], col, 0, true); }
          const flight = (x0: number, x1: number, ya: number, za: number, yb: number, zb: number) => { S.quad([x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], col, 0, true); S.quad([x1, ya - 0.12, za], [x1, yb - 0.12, zb], [x1, yb + 0.14, zb], [x1, ya + 0.14, za], col, 0, true); };
          if (k) flight(D - 0.95, D - 0.15, z0(k - 1), dir * (-w / 2 + 0.3), y, dir * (w / 2 - 0.9)); else if (y > 0.3) flight(D - 0.95, D - 0.15, -0.1, dir * (-w / 2 - 1.2), y, dir * (-w / 2 + 0.1));
        }
        const h = z0(n - 1) + 2.45;
        for (const o of [-1, 1]) S.box(D - 0.07, h / 2 - 0.2, o * (w / 2 - 0.07), 0.15, h + 0.4, 0.15, col, 0, 'tb');
        if (w > 4) S.box(D - 0.07, h / 2 - 0.2, 0, 0.13, h + 0.4, 0.13, col, 0, 'tb');
        S.box(D / 2 + 0.1, h + 0.06, 0, D + 0.3, 0.13, w + 0.3, 0x67625c, 0, 'k');
      }
    }
    onRoof(b, K, roof);
  }
  /** What stands on the roof of this kind of house: chimneys at the party walls, vents, a hatch, coolers in rows, a tank on the old factories. */
  function onRoof(b: number, K: Look, roof: ReturnType<typeof roofParams>) {
    const R = rings[b], st = K.style, sd = K.seed, q = bp0[b], top = pz1[q] * 0.01, W = R.x1 - R.x0, D = R.z1 - R.z0, area = W * D, para = PARAPET[st] ?? 0, d = (k: number) => dice(sd, k), n = R.r.length / 2;
    if (st === STYLE.GARAGE || st === STYLE.DECK) return;
    if (roof) {
      const k = proof[q] * 8, f = a.roof;
      if (d(1) < 0.66) { const o = d(2) < 0.5 ? 1.8 : -1.6, s = 0.9, x = f[k] + Math.cos(f[k + 2]) * o - Math.sin(f[k + 2]) * s, z = -(f[k + 1] + Math.sin(f[k + 2]) * o + Math.cos(f[k + 2]) * s), y = roofY(roof, x, z) - 0.3, h = Math.max(1.3, f[k + 5] + 0.6 - y); if (inRing(R.r, x, z) && h < 3.4) { S.at(c + x, y, c + z, f[k + 2]).box(0, h / 2, 0, 0.62, h, 0.62, 0x7d4a3b, 20, 'tb'); S.box(0, h + 0.05, 0, 0.74, 0.12, 0.74, 0x8f897c, 0, 'b'); } }
      return;
    }
    // Along the longest wall and square to it, so that nothing stands askew.
    let bi = 0, bl = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = Math.hypot(R.r[j * 2] - R.r[i * 2], R.r[j * 2 + 1] - R.r[i * 2 + 1]); if (l > bl) { bl = l; bi = i; } }
    const j = (bi + 1) % n, ax = R.r[bi * 2], az = R.r[bi * 2 + 1], ux = (R.r[j * 2] - ax) / bl, uz = (R.r[j * 2 + 1] - az) / bl, nx = uz, nz = -ux, ang = Math.atan2(-uz, ux); // nx, nz: inwards
    const laid: number[] = [];
    const deep = (() => { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, (R.r[i * 2] - ax) * nx + (R.r[i * 2 + 1] - az) * nz); return m; })();
    /** Room for something w along and e across at t along the wall and s into the roof? Then turn there. */
    const at = (t: number, s: number, w: number, e: number) => {
      const x = ax + ux * t + nx * s, z = az + uz * t + nz * s, w2 = w / 2 + 0.25, e2 = e / 2 + 0.25, m = Math.max(w, e) / 2;
      for (const [o, u] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) if (!inRing(R.r, x + ux * o * w2 + nx * u * e2, z + uz * o * w2 + nz * u * e2)) return false;
      for (let k = q + 1; k < bp0[b + 1]; k++) { const i0 = rv0[pr0[k]], i1 = rv0[pr0[k] + 1]; let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9; for (let i = i0; i < i1; i++) { const X = vxy[i * 2] * 0.01, Z = vxy[i * 2 + 1] * 0.01; xa = Math.min(xa, X); xb = Math.max(xb, X); za = Math.min(za, Z); zb = Math.max(zb, Z); } if (pz1[k] > pz1[q] + 20 && x > xa - m && x < xb + m && z > za - m && z < zb + m) return false; }
      for (let i = 0; i < laid.length; i += 3) if (Math.hypot(laid[i] - x, laid[i + 1] - z) < laid[i + 2] + m + 0.4) return false;
      laid.push(x, z, m); S.at(c + x, top, c + z, ang); return true;
    };
    const old = st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.STORE || st === STYLE.COURTYARD || st === STYLE.FRAME;
    const cooler = (t: number, s: number) => { if (at(t, s, 0.9, 0.9)) { S.box(0, 0.5, 0, 0.85, 0.8, 0.85, 0x9b9a92, 30, 'tb'); S.quad([-0.42, 0.9, 0.42], [0.42, 0.9, 0.42], [0.42, 0.9, -0.42], [-0.42, 0.9, -0.42], 0x3c3e3e); } };
    const stack = (t: number, s: number, h: number) => { if (at(t, s, 0.25, 0.25)) S.cyl(0, 0, 0, h, 0.09, 0.09, 5, 0x77746d); };
    if (old && area > 40) {
      const m = area > 500 ? 4 : area > 160 ? 2 : 1;
      for (let k = 0; k < m; k++) if (at(bl * (0.12 + 0.76 * ((k + d(3)) / m)), 0.5, 0.95, 0.6)) { const h = para + 0.7 + 0.7 * d(5 + k); S.box(0, h / 2, 0, 0.95, h, 0.6, K.trim && k % 2 ? 0x8b5a49 : 0x74493b, 20, 'tb'); S.box(0, h + 0.05, 0, 1.06, 0.1, 0.72, 0x9a9384, 0, 'b'); }
      for (let k = 0; k < Math.min(3, m + 1); k++) stack(bl * (0.1 + 0.8 * d(10 + k)), deep * (0.25 + 0.5 * d(14 + k)), 0.55);
      if (d(20) < 0.5 && at(bl * (0.4 + 0.3 * d(18)), deep * 0.5, 0.9, 0.9)) { S.box(0, 0.22, 0, 0.9, 0.44, 0.9, 0x6d6a65, 0, 'tb'); S.quad([-0.45, 0.44, 0.45], [0.45, 0.44, 0.45], [0.45, 0.44, -0.45], [-0.45, 0.44, -0.45], d(21) < 0.5 ? 0x8e8b84 : 0x2d3a42, d(21) < 0.5 ? 0 : 13); }
      for (let k = 0; k < (d(23) < 0.6 ? Math.min(4, m + 1) : 0); k++) cooler(bl * 0.62 + k * 1.35, deep * 0.72);
    } else if (st === STYLE.MODERN) {
      if (area > 90 && d(3) < 0.75 && at(bl * (0.35 + 0.3 * d(4)), deep * 0.5, 3, 2.4)) { S.box(0, 1.2, 0, 3, 2.4, 2.4, d(5) < 0.5 ? 0x8b8780 : 0x5e5c5a, 0, 'b'); S.quad([0.4, 0.05, 1.22], [1.3, 0.05, 1.22], [1.3, 2.05, 1.22], [0.4, 2.05, 1.22], 0x3b3d3f); }
      if (area > 90 && d(6) < 0.4 && at(bl * 0.2, deep * 0.5, 4, 3)) { S.quad([-2, 0.18, 1.5], [2, 0.18, 1.5], [2, 0.18, -1.5], [-2, 0.18, -1.5], 0x8d6c4d, 22); for (const o of [1, -1]) { rail([-2, 0.18, o * 1.5], [2, 0.18, o * 1.5], 1, 0x24272a); rail([o * 2, 0.18, 1.5], [o * 2, 0.18, -1.5], 1, 0x24272a); } }
      for (let k = 0, m = Math.min(8, Math.max(2, Math.round(area / 110))); k < m; k++) cooler(bl * 0.72 + (k % 4) * 1.3 - 1, deep * (0.3 + (k >> 2) * 0.12));
    }
    if (st === STYLE.INDUSTRIAL || st === STYLE.BIGBOX || st === STYLE.CIVIC || st === STYLE.CHURCH && area > 500 || st === STYLE.STORE && area > 500) {
      for (let k = 0, m = Math.min(7, 1 + Math.round(area / 420)); k < m; k++) if (at(bl * (0.12 + 0.76 * ((k + 0.5) / m)), deep * (0.4 + 0.25 * (k % 2)), 2.6, 1.7)) { S.box(0, 0.75, 0, 2.6, 1.3, 1.7, 0xa3a199, 0, 'b'); S.quad([-1.1, 0.35, 0.86], [0.4, 0.35, 0.86], [0.4, 1.2, 0.86], [-1.1, 1.2, 0.86], 0x5e605f, 30); }
      if (st === STYLE.INDUSTRIAL && top - bgmed[b] * 0.01 > 11 && at(bl * 0.2, deep * 0.35, 3.4, 3.4)) { // a wooden tank on steel legs
        for (const [o, u] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.beam([o * 1.3, 0, u * 1.3], [o * 1, 3.2, u * 1], 0.16, 0x4a4641);
        S.cyl(0, 0, 3.2, 6.4, 1.65, 1.6, 10, 0x6d5642, 22, false); S.cyl(0, 0, 6.4, 7.5, 1.75, 0.05, 10, 0x57534e, 0, false); S.quad([-1.6, 3.2, -1.6], [1.6, 3.2, -1.6], [1.6, 3.2, 1.6], [-1.6, 3.2, 1.6], 0x4a4641);
      }
    }
    if (st === STYLE.TOWER_OLD || st === STYLE.TOWER_CONCRETE || st === STYLE.TOWER_GLASS) { // machinery of the elevators, in the colours of the house
      const w = Math.min(bl * 0.42, 14), e = Math.min(deep * 0.42, 9), f = buildingColor(st, a.btone?.[b] ?? sd, K.row, sd), h = 3.4 + 2.2 * d(3), col = ((f[0] * 0.86) << 16) | ((f[1] * 0.86) << 8) | (f[2] * 0.86);
      if (at(bl * 0.5, deep * 0.5, w, e)) { S.box(0, h / 2, 0, w, h, e, col, st === STYLE.TOWER_OLD ? 20 : 23, 'b'); S.quad([-w * 0.3, h * 0.35, e / 2 + 0.03], [w * 0.3, h * 0.35, e / 2 + 0.03], [w * 0.3, h * 0.75, e / 2 + 0.03], [-w * 0.3, h * 0.75, e / 2 + 0.03], 0x5c5d5b, 30); }
      if (st === STYLE.TOWER_OLD && at(bl * 0.2, deep * 0.5, 3, 3)) { S.cyl(0, 0, 0.8, 4, 1.5, 1.5, 10, 0x6d5642, 22, false); S.cyl(0, 0, 4, 4.9, 1.6, 0.05, 10, 0x57534e, 0, false); }
      for (let k = 0; k < 3; k++) if (at(bl * (0.72 + 0.09 * k), deep * 0.3, 2, 2)) S.box(0, 0.9, 0, 1.9, 1.8, 1.9, 0xa3a199, 30, 'b');
    }
  }
}
