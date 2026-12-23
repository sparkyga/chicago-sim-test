import type { Builder } from '../../game/builder';
import type { Shape } from '../../world/build/shape';
import { Face, type Hole } from './kit';

/** Colour and surface code of one side of a wall. */
export interface Skin { h: number; m?: number }
export interface Wall { out: Face; inn: Face; length: number }

/** A wall from a to b in the builder's frame: as seen from outside, a is on the left. It is solid and has its own
 *  colour on each side. Leave a side out with null, or draw the inside into another shape. */
export function shell(B: Builder, a: [number, number], b: [number, number], v0: number, v1: number, th: number, out: Skin | null, inn: Skin | null, holes: Hole[] = [], o: { edge?: Skin; into?: Shape; cell?: number; top?: number; solid?: boolean; low?: number } = {}): Wall {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), rx = dx / L, rz = dz / L, edge = o.edge ?? out ?? inn!;
  const F = new Face(B.draw, a[0], 0, a[1], rx, rz), I = new Face(o.into ?? B.draw, b[0] - F.nx * th, 0, b[1] - F.nz * th, -rx, -rz), back = holes.map((h) => ({ ...h, u0: L - h.u1, u1: L - h.u0 }));
  if (out) F.wall(0, v0, L, v1, 0, holes, out.h, out.m ?? 0, th, edge.h, edge.m ?? 0); else if (holes.length) F.wall(0, v0, 0, v1, 0, holes, edge.h, edge.m ?? 0, th);
  if (inn) I.wall(0, o.low ?? v0, L, o.top ?? v1, 0, back, inn.h, inn.m ?? 0, 0, inn.h, 0, o.cell);
  if (o.solid !== false) {
    const block = (u0: number, u1: number, lo: number, hi: number) => { if (u1 - u0 < 0.02 || hi - lo < 0.02) return; const p = (u: number, d: number): [number, number] => { const q = F.p(u, 0, d); return [q[0], q[2]]; }; B.block([p(u0, 0), p(u1, 0), p(u1, -th), p(u0, -th)], lo, hi); };
    const cuts = [...new Set([0, L, ...holes.flatMap((h) => [Math.max(0, h.u0), Math.min(L, h.u1)])])].sort((p, q) => p - q);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const u0 = cuts[i], u1 = cuts[i + 1], mid = (u0 + u1) / 2;
      let at = v0;
      for (const h of holes.filter((e) => e.u0 < mid && e.u1 > mid).sort((e, f) => e.v0 - f.v0)) { block(u0, u1, at, h.v0); at = h.v1 + (h.arch ? (h.u1 - h.u0) / 2 : 0); }
      block(u0, u1, at, v1);
    }
  }
  return { out: F, inn: I, length: L };
}
