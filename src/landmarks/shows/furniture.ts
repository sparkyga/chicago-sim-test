import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import type { Shape } from '../../world/build/shape';
import { rod, tone } from './kit';

/** Runs drawing code in a turned frame inside the builder's own, then puts the frame back. */
export function turned(S: Shape, x: number, y: number, z: number, a: number, f: () => void) { S.at(x, y, z, a); f(); S.at(0, 0, 0, 0); }

/** Corners of a turned box, for collision. */
export const turnedRing = (x: number, z: number, a: number, hx: number, hz: number): [number, number][] => { const c = Math.cos(a), s = Math.sin(a); return ([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as const).map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); };

/** Picnic table, 1.8 m along local x with a bench on either side. Seats for four: see `picnicSeats`. */
export function picnic(B: Builder, x: number, y: number, z: number, a: number, color: number) {
  const S = B.draw, dark = tone(color, 0.8);
  turned(S, x, y, z, a, () => {
    for (let i = 0; i < 5; i++) S.box(0, 0.745, -0.3 + i * 0.15, 1.8, 0.04, 0.138, i % 2 ? color : tone(color, 0.94), M.BOARDS);
    for (const s of [1, -1]) {
      for (const k of [0.62, 0.75]) S.box(0, 0.44, s * k, 1.8, 0.04, 0.125, dark, M.BOARDS);
      for (const e of [0.62, -0.62]) { S.beam([e, 0.72, s * 0.24], [e, 0.0, s * 0.62], 0.075, dark); S.box(e, 0.4, s * 0.5, 0.07, 0.07, 0.62, dark); }
    }
    for (const e of [0.62, -0.62]) S.box(e, 0.7, 0, 0.07, 0.07, 0.66, dark);
  });
  // The whole table is one obstacle: too high to step on, low enough to jump onto.
  B.block(turnedRing(x, z, a, 0.9, 0.82), y - 0.4, y + 0.77);
}
/** Where people sit at a picnic table: [x, z, local turn of the view]. */
export const picnicSeats = (x: number, z: number, a: number) => [[-0.42, 0.68], [0.42, 0.68], [-0.42, -0.68], [0.42, -0.68]].map(([u, v]) => { const c = Math.cos(a), s = Math.sin(a), f = v > 0 ? -1 : 1; return { x: x + u * c + v * s, z: z - u * s + v * c, dx: f * s, dz: f * c }; });

/** Sun umbrella on a pole, open or folded. */
export function umbrella(B: Builder, x: number, y: number, z: number, r: number, h: number, c1: number, c2: number, open = true, n = 8) {
  const S = B.draw, T = B.thin;
  rod(S, [[x, y, z], [x, y + h + 0.12, z]], 0.024, 0xe9e6dd, 0, 7);
  if (open) {
    for (let i = 0; i < n; i++) {
      const p = (k: number, q: number, v: number) => [x + Math.cos((k / n) * 6.28319) * q, y + v, z + Math.sin((k / n) * 6.28319) * q], c = i % 2 ? c1 : c2;
      T.quad(p(i + 1, r, h - 0.42), p(i, r, h - 0.42), p(i, 0.04, h + 0.04), p(i + 1, 0.04, h + 0.04), c, M.FABRIC);
      T.quad(p(i + 1, r, h - 0.56), p(i, r, h - 0.56), p(i, r, h - 0.42), p(i + 1, r, h - 0.42), c, M.FABRIC);
      S.beam([x, y + h - 0.55, z], p(i, r * 0.55, h - 0.24), 0.014, 0xd9d6cc);
    }
  } else S.cyl(x, z, y + h - 1.35, y + h + 0.05, 0.11, 0.03, 7, c1, M.FABRIC);
  B.post(x, z, 0.06, y - 0.2, y + h);
}

/** Round café table. */
export function cafe(B: Builder, x: number, y: number, z: number, r: number, color: number, h = 0.74) {
  B.draw.cyl(x, z, y + h - 0.035, y + h, r, r, 16, color); B.draw.cyl(x, z, y + 0.02, y + h - 0.03, 0.035, 0.035, 8, 0x8b9195); B.draw.cyl(x, z, y, y + 0.03, r * 0.55, r * 0.5, 12, 0x8b9195);
  B.post(x, z, r * 0.9, y - 0.2, y + h);
}

/** Plain chair with its back toward local -x, seat 0.45 m high. */
export function chair(S: Shape, x: number, y: number, z: number, a: number, color: number, frame = 0xe9e6dd) {
  turned(S, x, y, z, a, () => {
    S.box(0, 0.44, 0, 0.42, 0.035, 0.42, color);
    for (const s of [0.19, -0.19]) { S.beam([0.19, 0, s], [0.19, 0.43, s], 0.028, frame); S.beam([-0.22, 0, s], [-0.2, 0.86, s], 0.028, frame); }
    S.quad([-0.19, 0.58, -0.19], [-0.19, 0.58, 0.19], [-0.215, 0.86, 0.19], [-0.215, 0.86, -0.19], color, 0, true);
  });
}
