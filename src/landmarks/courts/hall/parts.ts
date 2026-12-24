import { M } from '../../../game/art';
import type { Builder } from '../../../game/builder';
import type { Shape } from '../../../world/build/shape';
import { type Face, tone } from '../../shows/kit';
import { turned, turnedRing } from '../../shows/furniture';
import type { Shades } from './light';
import { ball, CREAM, GREEN } from './outside';

export const CREAMY = 0xe9e2d1, DADO = 0x3c6a56, CLOTH = 0x2a5243, TIMBER = 0xb08a5e, WOOD = 0xc09a6d, BOARD = 0xdccbaa, FLOOR = 0x8d877c, STEEL = 0x59625f, DARKGREEN = 0x23463a;

/** Inner face of a wall that reaches up to the roof, cut into cells so that lamp light can be painted on it. `ridge` is where its top bends. */
export function lining(F: Face, L: number, top: (u: number) => number, holes: { u0: number; u1: number; v0: number; v1: number }[], bands: [to: number, color: number, code: number][], cell = 1.9, ridge = -1) {
  const cuts = [0, L, ...holes.flatMap((h) => [h.u0, h.u1]), ...(ridge > 0 ? [ridge] : [])], rows = new Set([0]);
  for (let i = 1, n = Math.round(L / cell); i < n; i++) { const u = (L * i) / n; if (cuts.every((c) => Math.abs(c - u) > cell * 0.3)) cuts.push(u); }
  const U = cuts.sort((a, b) => a - b);
  for (const h of holes) { rows.add(h.v0); rows.add(h.v1); }
  for (const [v] of bands) rows.add(v);
  for (let v = bands[0][0] + 1.5; v < 10; v += 1.5) rows.add(v);
  const V = [...rows].sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 0.02);
  for (let i = 0; i + 1 < U.length; i++) {
    const a = U[i], b = U[i + 1], ta = top(a), tb = top(b), mid = (a + b) / 2;
    for (let j = 0; j < V.length; j++) {
      const lo = V[j], hi = V[j + 1] ?? 99, [, color, code] = bands.find(([v]) => lo < v - 0.01) ?? bands[bands.length - 1];
      if (lo >= Math.max(ta, tb) || holes.some((h) => mid > h.u0 && mid < h.u1 && lo > h.v0 - 0.01 && lo < h.v1 - 0.01)) continue;
      F.S.quad(F.p(a, Math.min(lo, ta)), F.p(b, Math.min(lo, tb)), F.p(b, Math.min(hi, tb)), F.p(a, Math.min(hi, ta)), color, code);
    }
  }
}
/** Hanging cloth from (x0, z0) to (x1, z1): folds as deep as `d`, `n` corners to a fold. */
export function cloth(S: Shape, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, d: number, fold: number, color: number, n = 4) {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, k = Math.max(1, Math.round(L / fold)) * n;
  const at = (i: number): [number, number, number] => { const t = (i / n) * Math.PI * 2, s = Math.sin(t) + 0.35 * Math.sin(t * 0.37 + 1.1), u = (L * i) / k; return [x0 + ux * u - uz * s * d, z0 + uz * u + ux * s * d, s]; };
  for (let i = 0, a = at(0); i < k; i++) { const b = at(i + 1); S.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], tone(color, 0.94 + 0.13 * (a[2] + b[2]) / 2), M.FABRIC); a = b; }
}

export interface Bench { x: number; z: number; dx: number; dz: number }
/** Slatted bench on two steel feet, 1.8 m long. It looks along local z of the turned frame. */
export function bench(B: Builder, S: Shape, b: Bench, dark: Shades, back = false, color = WOOD) {
  const a = Math.atan2(b.dx, b.dz);
  turned(S, b.x, 0, b.z, a, () => {
    for (const k of [-0.14, 0, 0.14]) S.box(0, 0.44, k, 1.8, 0.035, 0.115, color, M.BOARDS);
    if (back) for (const y of [0.62, 0.78]) S.box(0, y, -0.2 - (y - 0.4) * 0.17, 1.8, 0.115, 0.03, color, M.BOARDS);
    for (const s of [-0.66, 0.66]) { S.box(s, 0.4, 0, 0.05, 0.045, 0.36, STEEL); for (const k of [-0.15, 0.15]) S.box(s, 0.2, k, 0.05, 0.4, 0.045, STEEL, 0, 'tb'); if (back) S.beam([s, 0.4, -0.2], [s, 0.86, -0.28], 0.045, STEEL); }
  });
  B.block(turnedRing(b.x, b.z, a, 0.9, 0.2), -0.2, 0.46);
  const [hx, hz] = Math.abs(b.dz) > 0.5 ? [0.85, 0.16] : [0.16, 0.85];
  dark.foot(b.x - hx, b.z - hz, b.x + hx, b.z + hz, 0.3, 0.42);
}

/** Face of the court clock. */
export function dial(c: CanvasRenderingContext2D, w: number) {
  const r = w / 2; c.fillStyle = CREAM; c.beginPath(); c.arc(r, r, r, 0, 7); c.fill();
  c.fillStyle = GREEN;
  for (let i = 0; i < 60; i++) { c.save(); c.translate(r, r); c.rotate((i / 60) * Math.PI * 2); if (i % 5) c.fillRect(-r * 0.01, -r * 0.94, r * 0.02, r * 0.07); else c.fillRect(-r * 0.03, -r * 0.94, r * 0.06, r * 0.2); c.restore(); }
  ball(c, r, r * 1.42, r * 0.13);
}
