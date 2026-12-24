import type { Pack } from '../format';
import { C } from '../classes';
import { inRing } from '../collision';
import type { Clearing } from '../worker';
import { COVER, EDGE, WALL, WIDE } from './cover';
import type { Clear } from './drift';
import type { Laid } from './ground';
import { dice } from './plot';
import { bloomy, type Greens } from './yards';

/** Small plants close to the player: tufts, weeds, prairie, reeds, water lilies, beach grass, undergrowth, and the flowers of gardens. One record
 *  of sixteen bytes each, sorted by squares of 16 m. */
export interface SprigGeo {
  /** World metres. */
  pos: Float32Array;
  /** Kind, size in 1/100 m, a number of its own, and how far away it is seen, in half metres. */
  dat: Uint8Array;
  /** Where the records of each square begin, row by row, and one more for the end. */
  cell: Uint32Array;
}
export const S = { TUFT: 0, GRASS: 1, BLOOM: 2, REED: 3, PAD: 4, MARRAM: 5, WEED: 6, BRUSH: 7, BED: 8, CLUMP: 9, LEAF: 10, CLOVER: 11, HOSTA: 12, MOPS: 13, ROSES: 14, POTTED: 15, CROP: 16, DAISY: 17, PLUME: 18, PILE: 19 } as const;
export const SQUARE = 16, SQUARES = 16;

const LAWN = new Set<number>([C.LAWN, C.GRASS]);

/** `cls`: the ground with the houses drawn in, see plan.ts. */
export function buildSprigs(p: Pack, cls: Uint8Array | null, size: number, L: Laid, cover: Uint8Array | null, walks: Clear[], clear: Clearing[], greens: Greens | null, sown: number[], x0: number, z0: number): SprigGeo | null {
  const pl = p.a.pl as Int16Array | undefined;
  if (!cls || !cover) return null;
  const rnd = dice(Math.round(x0 * 7 + z0 * 13)), page = COVER * COVER * 4, out: number[][] = Array.from({ length: SQUARES * SQUARES }, () => []), M = COVER;
  const at = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? -1 : cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]);
  const put = (x: number, z: number, kind: number, tall: number, far: number, y = L.y(x, z) - 0.01) => { if (x > 0 && z > 0 && x < size && z < size) out[Math.floor(z / SQUARE) * SQUARES + Math.floor(x / SQUARE)].push(x0 + x, y, z0 + z, kind, Math.min(255, tall * 100), Math.floor(rnd() * 256), Math.min(255, far * 2)); };
  /** Blurred noise, the same for every chunk. */
  const hash = (i: number, j: number) => { let n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const soft = (x: number, z: number, m: number, s: number) => { const u = (x0 + x) / m + s, v = (z0 + z) / m - s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, F = f * f * (3 - 2 * f), H = g * g * (3 - 2 * g); return (hash(i, j) * (1 - F) + hash(i + 1, j) * F) * (1 - H) + (hash(i, j + 1) * (1 - F) + hash(i + 1, j + 1) * F) * H; };
  const boxes = walks.map((r) => ({ r: new Float32Array(r.flat()), x: Math.min(...r.map((q) => q[0])), X: Math.max(...r.map((q) => q[0])), z: Math.min(...r.map((q) => q[1])), Z: Math.max(...r.map((q) => q[1])) })), paths = new Map<number, typeof boxes>();
  for (const b of boxes) for (let i = Math.floor(b.x / 8); i <= Math.floor(b.X / 8); i++) for (let j = Math.floor(b.z / 8); j <= Math.floor(b.Z / 8); j++) { const k = j * 64 + i, c = paths.get(k); if (c) c.push(b); else paths.set(k, [b]); }
  const shut = (x: number, z: number) => paths.get(Math.floor(z / 8) * 64 + Math.floor(x / 8))?.some((b) => x > b.x && x < b.X && z > b.z && z < b.Z && inRing(b.r, x, z)) || clear.some((c) => inRing(c.ring, x, z));
  const pond = (x: number, z: number) => (pl ? pl[Math.min(31, Math.floor(z / 8)) * 32 + Math.min(31, Math.floor(x / 8))] * 0.01 : 0);

  // Gardens of the map: flowers in drifts, three to the square metre.
  const garden = new Uint8Array(M * M);
  for (const { kind, ring, box: [u0, u1, v0, v1] } of greens?.gardens ?? []) {
    if (kind === 4) continue;
    for (let j = Math.max(0, Math.floor(v0)); j < Math.min(M, v1); j++) for (let i = Math.max(0, Math.floor(u0)); i < Math.min(M, u1); i++) {
      if (!inRing(ring, i + 0.5, j + 0.5)) continue;
      garden[j * M + i] = 1;
      if (kind === 2) continue;
      for (let c = 0; c < 3; c++) { const x = i + rnd(), z = j + rnd(), q = at(x, z); if ((q === C.LAWN || q === C.GRASS || q === C.MEADOW) && bloomy(x0 + x, z0 + z, kind) && inRing(ring, x, z) && !shut(x, z)) put(x, z, S.BED, 0.30 + 0.35 * rnd(), 20 + 48 * rnd() ** 1.5); }
    }
  }

  // What was sown in the yards: place, height of the ground, kind, size, number, reach.
  for (let q = 0; q < sown.length; q += 7) { const x = sown[q], z = sown[q + 2]; if (x > 0 && z > 0 && x < size && z < size) out[Math.floor(z / SQUARE) * SQUARES + Math.floor(x / SQUARE)].push(x0 + x, sown[q + 1], z0 + z, sown[q + 3], Math.min(255, sown[q + 4] * 100), Math.floor(sown[q + 5] * 255.9), Math.min(255, sown[q + 6] * 2)); }

  const ponds = cls.includes(C.POND);
  let ci = 0, cj = 0, ck = 0;
  /** Sets n plants, on average, on the square metre at hand, where the surface is still the same. */
  const sow = (n: number, kind: number, lo: number, hi: number, near: number, far: number, bias = 1) => { for (let c = Math.floor(n + rnd()); c > 0; c--) { const x = ci + rnd(), z = cj + rnd(); if (at(x, z) === ck && !shut(x, z)) put(x, z, kind, lo + (hi - lo) * rnd(), near + (far - near) * rnd() ** bias); } };
  for (let j = 0, o = 0; j < M; j++) for (let i = 0; i < M; i++, o += 4) {
    if (garden[o >> 2]) continue;
    const k = cls[(j * 2 + 1) * 512 + i * 2 + 1];
    if (!k || k === C.BUILDING || k === C.STREET || k === C.LAKE || k === C.RIVER) continue;
    const E = (cover[o] / 255) * EDGE, crown = cover[o + 1] / 255, trunk = (1 - cover[o + 2] / 255) * 3, wall = (cover[o + 3] / 255) * WALL, wide = (cover[page + o] / 255) * WIDE;
    ci = i; cj = j; ck = k;
    if (LAWN.has(k)) {
      const patch = soft(i, j, 11, 3), park = k === C.GRASS || wide > 5;
      sow(E < 0.7 ? 0.42 : trunk < 1.3 ? 0.9 : park ? 0.05 + 0.16 * Math.max(0, patch - 0.55) : 0.06, S.TUFT, 0.07, E < 0.7 || trunk < 1.3 ? 0.20 : 0.13, 13, 30);
      if (patch > 0.52) sow((patch - 0.52) * 1.6, S.CLOVER, 0.05, 0.09, 9, 20);
      if (patch < 0.40) sow((0.40 - patch) * 1.0, S.WEED, 0.10, 0.20, 10, 24);
      if (crown > 0.25) sow(0.55 * crown, S.LEAF, 0.05, 0.09, 6, 16);
      if (E < 0.8 && wall > 1.6) sow(0.30, S.CLUMP, 0.07, 0.17, 12, 32);
      if (k === C.LAWN && crown > 0.05 && E > 1.1 && trunk > 1.2 && wall > 1.3 && hash(Math.floor((x0 + i) / 9) + 71, Math.floor((z0 + j) / 9) - 33) < 0.36) sow(0.020, S.PILE, 0.65, 1.20, 45, 85); // raked together, on some lawns
    } else if (k === C.MEADOW) {
      const thick = 0.55 + 0.9 * soft(i, j, 6, 1);
      sow(2.5 * thick * Math.min(1, E / 0.8 + 0.3), S.GRASS, 0.50, 1.25, 13, 84, 2.6); sow(0.75 * thick, S.BLOOM, 0.45, 1.05, 14, 62, 1.6); sow(0.35, S.TUFT, 0.2, 0.42, 12, 30);
    } else if (k === C.WOODS) {
      const thick = soft(i, j, 9, 5);
      sow(0.24 * Math.max(0, thick - 0.25) * (E < 0.8 ? 0.2 : 1), S.BRUSH, 0.6, 1.9, 40, 100); sow(0.20, S.TUFT, 0.12, 0.34, 12, 32); sow(0.14 * thick, S.WEED, 0.2, 0.5, 12, 32); if (crown > 0.2) sow(0.7 * crown, S.LEAF, 0.05, 0.10, 6, 17);
    } else if (k === C.FLOWERS) sow(2.6, S.BED, 0.28, 0.55, 22, 64);
    else if (k === C.SAND) {
      const dune = soft(i, j, 13, 9);
      if (wall > 11 && dune > 0.47 && E < 7) sow((dune - 0.47) * 7 * (1 - E / 9), S.MARRAM, 0.45, 0.95, 20, 78, 1.6);
    } else if (k === C.ALLEY || k === C.SIDEWALK || k === C.PAVED || k === C.PLAZA || k === C.PARKING) { if (E < 0.45 || wall < 0.6) sow(k === C.ALLEY || k === C.PARKING ? 0.16 : 0.035, S.WEED, 0.10, 0.34, 10, 26); if (crown > 0.35 && E < 0.8) sow(0.18 * crown, S.LEAF, 0.05, 0.09, 6, 14); }
    else if (k === C.DIRT || k === C.BALLAST) sow(0.07, S.WEED, 0.2, 0.7, 14, 42);
    else if (k === C.POND) {
      const y = pond(i, j), belt = soft(i, j, 17, 2), lily = soft(i, j, 15, 7);
      for (let c = 0; c < 3; c++) { const x = i + rnd(), z = j + rnd(); if (at(x, z) !== C.POND || clear.some((q) => inRing(q.ring, x, z))) continue; if (E < 1.7 && belt > 0.42 && rnd() < 0.9) put(x, z, S.REED, 1.3 + 0.9 * rnd(), 36 + 60 * rnd(), y - 0.10); else if (c === 0 && E > 1.2 && E < 7.2 && lily > 0.56 && rnd() < 0.7) put(x, z, S.PAD, 0.7 + 0.5 * rnd(), 28 + 55 * rnd(), y + 0.015); }
      continue;
    }
    // The bank of a pond is green too.
    if (ponds && wall < 1.4 && (LAWN.has(k) || k === C.MEADOW)) { let wet = false; for (const [u, v] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (at(i + 0.5 + u, j + 0.5 + v) === C.POND) wet = true; if (wet) { sow(0.8, S.GRASS, 0.5, 1.0, 20, 70); if (soft(i, j, 17, 2) > 0.42) sow(0.6, S.REED, 1.1, 1.9, 34, 90); } }
  }
  let n = 0; for (const c of out) n += c.length / 7;
  if (!n) return null;
  const pos = new Float32Array(n * 3), dat = new Uint8Array(n * 4), cell = new Uint32Array(out.length + 1);
  let q = 0;
  out.forEach((c, i) => { cell[i] = q; for (let r = 0; r < c.length; r += 7, q++) { pos[q * 3] = c[r]; pos[q * 3 + 1] = c[r + 1]; pos[q * 3 + 2] = c[r + 2]; dat[q * 4] = c[r + 3]; dat[q * 4 + 1] = c[r + 4]; dat[q * 4 + 2] = c[r + 5]; dat[q * 4 + 3] = c[r + 6]; } });
  cell[out.length] = q;
  return { pos, dat, cell };
}
