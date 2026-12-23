import type { Shape } from '../../world/build/shape';

/** Round-arched opening: its middle, half its width, and the heights of its foot and of the start of the arch.
 *  With `flat` it ends straight at that height. */
export interface Hole { c: number; r: number; sill: number; spring: number; flat?: boolean }
/** Places a point of a wall: along it, up, and through it. `flip` when the wall looks the other way. */
export interface Plane { at: (u: number, y: number, d: number) => number[]; flip: boolean; /** Along x: 1. Along z: -1, because the two are mirror images. */ hand: 1 | -1 }

/** Which way along `d` leads out of the wall. */
export const outward = (P: Plane) => (P.flip ? -1 : 1) * P.hand;

/** Wall running along x: looks to +z, or with flip to -z. */
export const alongX = (flip = false): Plane => ({ at: (u, y, d) => [u, y, d], flip, hand: 1 });
/** Wall running along z: looks to -x, or with flip to +x. */
export const alongZ = (flip = false): Plane => ({ at: (u, y, d) => [d, y, u], flip, hand: -1 });

const STEPS = 10;
export const crown = (h: Hole, u: number) => (h.flat ? h.spring : h.spring + Math.sqrt(Math.max(0, h.r * h.r - (u - h.c) ** 2)));
const arc = (h: Hole) => (h.flat ? [h.c - h.r, h.c + h.r] : Array.from({ length: STEPS + 1 }, (_, i) => h.c - Math.cos((i / STEPS) * Math.PI) * h.r));

export class Masonry {
  constructor(readonly S: Shape) {}

  quad(P: Plane, d: number, ua: number, ub: number, a0: number, b0: number, a1: number, b1: number, color: number, code: number) {
    const q = [P.at(ua, a0, d), P.at(ub, b0, d), P.at(ub, b1, d), P.at(ua, a1, d)];
    if (P.flip) this.S.quad(q[1], q[0], q[3], q[2], color, code); else this.S.quad(q[0], q[1], q[2], q[3], color, code);
  }

  /** One face of a wall with arched holes. Its top may slope or curve; `cuts` are extra places to bend it. */
  face(P: Plane, d: number, u0: number, u1: number, y0: number, top: number | ((u: number) => number), holes: Hole[], color: number, code: number, cuts: number[] = []) {
    const T = typeof top === 'number' ? () => top : top, U = [...new Set([u0, u1, ...cuts, ...holes.flatMap(arc)].filter((u) => u >= u0 - 1e-6 && u <= u1 + 1e-6).map((u) => Math.round(u * 1e4) / 1e4))].sort((a, b) => a - b);
    for (let i = 1; i < U.length; i++) {
      const a = U[i - 1], b = U[i], m = (a + b) / 2, h = holes.find((q) => Math.abs(m - q.c) < q.r);
      if (b - a < 1e-3) continue;
      if (!h) { this.quad(P, d, a, b, y0, y0, T(a), T(b), color, code); continue; }
      if (h.sill > y0 + 0.01) this.quad(P, d, a, b, y0, y0, h.sill, h.sill, color, code);
      if (crown(h, m) < T(m)) this.quad(P, d, a, b, crown(h, a), crown(h, b), T(a), T(b), color, code); // else the hole is taller than this strip
    }
  }

  /** The thickness of the wall inside a hole, seen from within it. */
  reveal(P: Plane, d0: number, d1: number, h: Hole, color: number, code: number, floor = true) {
    const S = this.S, U = arc(h), q = (a: number[], b: number[], c: number[], e: number[]) => { if (d1 > d0 === (P.hand > 0)) S.quad(b, a, e, c, color, code); else S.quad(a, b, c, e, color, code); };
    const strip = (ua: number, ya: number, ub: number, yb: number) => q(P.at(ua, ya, d0), P.at(ua, ya, d1), P.at(ub, yb, d1), P.at(ub, yb, d0));
    strip(U[0], h.sill, U[0], h.spring);
    for (let i = 1; i < U.length; i++) strip(U[i - 1], crown(h, U[i - 1]), U[i], crown(h, U[i]));
    const e = U[U.length - 1];
    strip(e, h.spring, e, h.sill);
    if (floor) strip(e, h.sill, U[0], h.sill);
  }

  /** Raised band around an arch, with the edges that join it to the wall. */
  band(P: Plane, d: number, out: number, h: Hole, w: number, color: number, code: number) {
    const s = d + out, R = h.r + w, pt = (i: number, r: number): [number, number] => [h.c - Math.cos((i / STEPS) * Math.PI) * r, h.spring + Math.sin((i / STEPS) * Math.PI) * r], put = (q: number[][]) => { if (P.flip) this.S.quad(q[1], q[0], q[3], q[2], color, code); else this.S.quad(q[0], q[1], q[2], q[3], color, code); };
    /** Edge along two points of the band; it faces to the left of the way from a to b, as one looks at the wall. */
    const edge = (a: [number, number], b: [number, number]) => put([P.at(a[0], a[1], s), P.at(b[0], b[1], s), P.at(b[0], b[1], d), P.at(a[0], a[1], d)]);
    for (let i = 0; i < STEPS; i++) {
      put([pt(i + 1, R), pt(i, R), pt(i, h.r), pt(i + 1, h.r)].map(([u, y]) => P.at(u, y, s)));
      edge(pt(i, R), pt(i + 1, R)); edge(pt(i + 1, h.r), pt(i, h.r));
    }
    for (const k of [-1, 1]) {
      const [a, b] = k < 0 ? [h.c - R, h.c - h.r] : [h.c + h.r, h.c + R];
      this.quad(P, s, a, b, h.sill, h.sill, h.spring, h.spring, color, code);
      edge([a, h.sill], [a, h.spring]); edge([b, h.spring], [b, h.sill]);
    }
  }

  /** Fill a hole with a sheet, such as glass or tiles. */
  fill(P: Plane, d: number, h: Hole, color: number, code = 0, S = this.S) {
    const U = arc(h);
    for (let i = 1; i < U.length; i++) { const q = [P.at(U[i - 1], h.sill, d), P.at(U[i], h.sill, d), P.at(U[i], crown(h, U[i]), d), P.at(U[i - 1], crown(h, U[i - 1]), d)]; if (P.flip) S.quad(q[1], q[0], q[3], q[2], color, code); else S.quad(q[0], q[1], q[2], q[3], color, code); }
  }

  /** Bars in front of a glazed hole: uprights at these places, and rails at these heights. */
  bars(P: Plane, d: number, h: Hole, ups: number[], rails: number[], w: number, color: number) {
    for (const u of ups) this.S.beam(P.at(h.c + u, h.sill, d), P.at(h.c + u, crown(h, h.c + u), d), w, color);
    for (const y of rails) { const r = y > h.spring ? Math.sqrt(Math.max(0, h.r * h.r - (y - h.spring) ** 2)) : h.r; this.S.beam(P.at(h.c - r, y, d), P.at(h.c + r, y, d), w, color); }
  }
}
