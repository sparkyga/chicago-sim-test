import type { Pack } from '../format';
import { K, type Plot } from './plot';
import { inRing } from '../collision';

type P2 = [number, number];
/** A fence of the map or by rule, in chunk metres, with what it is made of. See pipeline/build_fences.py, which numbers the kinds like this. */
export interface Fence { kind: number; h: number; tone: number; line: P2[] }
export const FENCE = { IRON: 0, PLAIN: 1, LINK: 2, SLATS: 3, BOARDS: 4, PLANKS: 5, BRICKIRON: 6, PICKET: 7, GUARD: 8, BRICK: 9, STONE: 10, PLY: 11, PIPE: 12 } as const;
const BLACK = 0x26282a, WOOD = [0x9a7a58, 0x8a6e52, 0xa98c6a, 0x7d6a58, 0xb0a08a, 0x6f4f3a], BRICK = [0x9c5a48, 0x8f5444, 0xb0957a, 0x7d4a3e], CAP = 0xc4beb0;
const pick = (l: number[], t: number) => l[Math.floor(t * 7.31 * l.length) % l.length];
/** Surface and colour of each kind that is one flat sheet. */
const SHEET: Record<number, (t: number) => [number, number]> = {
  [FENCE.IRON]: () => [K.IRON, BLACK], [FENCE.PLAIN]: () => [K.RAILS, BLACK], [FENCE.PIPE]: (t) => [K.PIPE, t < 0.6 ? BLACK : 0x8b9090],
  [FENCE.LINK]: (t) => [K.LINK, t < 0.3 ? 0x2c3230 : 0x8b9090], [FENCE.SLATS]: (t) => [K.SLATS, pick([0x3d5a48, 0x4a4c4e, 0x7a6a58, 0xb9b9b2], t)],
  [FENCE.BOARDS]: (t) => [K.BOARDS, pick(WOOD, t)], [FENCE.PLANKS]: (t) => [K.PLANKS, pick(WOOD, t)], [FENCE.PICKET]: () => [K.PICKET, 0xeeebe2],
  [FENCE.GUARD]: () => [K.GUARD, 0x9aa0a0], [FENCE.PLY]: (t) => [K.PLY, pick([0x3f6b57, 0x3b5876, 0xb39a72, 0x3f6b57], t)],
};

/** The lines that touch a chunk, each only as far as it runs there. The rest belongs to the neighbors. */
export function fencesOf(p: Pack | null, size: number, x0: number, z0: number, gone: Float32Array[] = []): Fence[] {
  const out: Fence[] = []; if (!p) return out;
  const { fk, fh, ft, fo, fxy } = p.a;
  for (let i = 0; i < fk.length; i++) {
    let run: P2[] = []; const end = () => { if (run.length > 1) out.push({ kind: fk[i], h: fh[i] / 10, tone: ft[i] / 255, line: run }); run = []; };
    for (let c = fo[i]; c + 1 < fo[i + 1]; c++) {
      const ax = fxy[c * 2] / 8 - x0, az = fxy[c * 2 + 1] / 8 - z0, bx = fxy[c * 2 + 2] / 8 - x0, bz = fxy[c * 2 + 3] / 8 - z0; if (ax < 0 && bx < 0 || az < 0 && bz < 0 || ax > size && bx > size || az > size && bz > size) { if (run.length) end(); continue; }
      let lo = 0, hi = 1;
      for (const [a, b] of [[ax, bx], [az, bz]]) { const d = b - a; if (Math.abs(d) < 1e-6) { if (a < 0 || a >= size) hi = -1; continue; } const s = -a / d, t = (size - a) / d; lo = Math.max(lo, Math.min(s, t)); hi = Math.min(hi, Math.max(s, t)); }
      if (hi - lo < 1e-4) { end(); continue; }
      if (lo > 0 || !run.length) { end(); run.push([ax + (bx - ax) * lo, az + (bz - az) * lo]); }
      run.push([ax + (bx - ax) * hi, az + (bz - az) * hi]); if (hi < 1) end();
    }
    end();
  }
  return gone.length ? out.flatMap((f) => outside(f, gone)) : out;
}

/** What is left of a fence outside of rings, to a quarter of a metre. */
function outside(f: Fence, rings: Float32Array[]): Fence[] {
  const out: Fence[] = [], end = () => { if (run.length > 1) out.push({ ...f, line: run }); run = []; }; let run: P2[] = [];
  for (let i = 0; i + 1 < f.line.length; i++) {
    const [a, b] = [f.line[i], f.line[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4)), at = (k: number): P2 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
    for (let k = 0; k < n; k++) { const m = at(k + 0.5); if (rings.some((r) => inRing(r, m[0], m[1]))) end(); else { if (!run.length) run.push(at(k)); if (k === n - 1) run.push(b); else { const q = at(k + 1.5); if (rings.some((r) => inRing(r, q[0], q[1]))) run.push(at(k + 1)); } } }
  }
  end(); return out;
}

/** Says of a place in a chunk whether somebody has built a fence or a railing there by hand, within two metres or so. */
export function madeIn(p: Pack | null, size: number, x0: number, z0: number): (x: number, z: number) => boolean {
  const hc = p?.a.hc, near = new Set<number>(); if (!p || !hc) return () => false;
  const w = p.m.w, u0 = (x0 - p.m.x0) / 2, v0 = (z0 - p.m.z0) / 2, n = size / 2;
  for (let i = 0, c = 0; i < hc.length; i++) { c += hc[i]; const v = Math.floor(c / w) - v0; if (v > n + 1) break; if (v < -1) continue; const u = (c % w) - u0; if (u >= -1 && u <= n + 1) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) near.add((v + a + 2) * 1024 + u + b + 2); }
  return (x, z) => near.has((Math.floor(z / 2) + 2) * 1024 + Math.floor(x / 2) + 2);
}

/** Draws one along points of the chunk: a sheet, or a wall with a cap and perhaps iron on top. `brick`: the colour of the house it belongs to. */
export function draw(S: Plot, kind: number, line: P2[], h: number, tone: number, brick?: number) {
  S.fine = false;
  const s = SHEET[kind]?.(tone); if (s) { S.fence(line, h, s[0], s[1], tone); return; }
  const low = kind === FENCE.BRICKIRON ? 0.5 : h, stone = kind === FENCE.STONE;
  masonry(S, line, low, stone ? K.STONE : K.WALL, stone ? 0xb3aea4 : brick ?? pick(BRICK, tone), tone);
  if (kind === FENCE.BRICKIRON) S.fence(line, h - low, K.RAILS, BLACK, tone, 3, low);
}

/** A wall a foot thick with its cap, in stretches that follow the ground. */
export function masonry(S: Plot, line: P2[], h: number, k: number, color: number, tone: number) {
  for (let e = 0; e + 1 < line.length; e++) {
    const [ax, az] = line[e], [bx, bz] = line[e + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.05) continue;
    const n = Math.max(1, Math.round(l / 4)), u = (bx - ax) / l, w = (bz - az) / l, cap = h > 0.55 ? 0.07 : 0, end = (i: number) => (i === 0 || i === n ? 0.12 : 0), G = Array.from({ length: n + 1 }, (_, i) => S.ground(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n));
    S.at(0, 0, 0, 0);
    for (let i = 0; i < n; i++) {
      const a = (l * i) / n - end(i), b = (l * (i + 1)) / n + end(i + 1), P = (t: number, o: number, y: number): [number, number, number] => [ax + u * t - w * o, y, az + w * t + u * o], A = G[i], B = G[i + 1], r = 0.13, R = r + (cap ? 0.05 : 0);
      S.home(ax + u * a, az + w * a);
      for (const o of [-1, 1]) { const Q = [P(a, r * o, A - 0.15), P(b, r * o, B - 0.15), P(b, r * o, B + h - cap), P(a, r * o, A + h - cap)] as const; if (o > 0) S.sheet(Q[0], Q[1], Q[2], Q[3], color, k, tone, h); else S.sheet(Q[1], Q[0], Q[3], Q[2], color, k, tone, h); }
      S.sheet(P(a, R, A + h), P(b, R, B + h), P(b, -R, B + h), P(a, -R, A + h), cap ? CAP : color, K.PAINT, tone, h);
      if (cap) for (const o of [-1, 1]) { const Q = [P(a, R * o, A + h - cap), P(b, R * o, B + h - cap), P(b, R * o, B + h), P(a, R * o, A + h)] as const; if (o > 0) S.sheet(Q[0], Q[1], Q[2], Q[3], CAP, K.PAINT, tone, h); else S.sheet(Q[1], Q[0], Q[3], Q[2], CAP, K.PAINT, tone, h); }
      if (i === 0) S.sheet(P(a, -r, A - 0.15), P(a, r, A - 0.15), P(a, r, A + h), P(a, -r, A + h), color, k, tone, h);
      if (i === n - 1) S.sheet(P(b, r, B - 0.15), P(b, -r, B - 0.15), P(b, -r, B + h), P(b, r, B + h), color, k, tone, h);
    }
  }
}
