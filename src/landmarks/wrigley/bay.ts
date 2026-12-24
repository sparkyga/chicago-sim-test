import { type Kit } from './kit';
import { at } from './plan';

/** One bay of a wall, seen from outside: u runs to the right along it from 0 to `w`, y is up, d is outward. */
export class Bay {
  readonly w: number;
  private ux: number; private uz: number;
  /** From a to b as local [x, z]. The outside is on the right-hand side of someone who walks from a to b. */
  constructor(readonly K: Kit, private a: [number, number], b: [number, number]) { this.w = Math.hypot(b[0] - a[0], b[1] - a[1]); this.ux = (b[0] - a[0]) / this.w; this.uz = (b[1] - a[1]) / this.w; }
  private frame: [number, number, number] | null = null;
  /** Bay of the stands between frames k0 and k1 at offset s, seen from the street. Anything that stands out from the wall is mitred at the frames. */
  static of(K: Kit, k0: number, k1: number, s: number) { const p = at(k0, s), q = at(k1, s), b = new Bay(K, [p[0] - K.x, p[1] - K.z], [q[0] - K.x, q[1] - K.z]); b.frame = [k0, k1, s]; return b; }
  private cut: [number, number] | null = null;
  /** Piece `i` of a chain of local corners, straight, with whatever stands out from it mitred against its neighbours. */
  static chain(K: Kit, line: [number, number][], i: number) {
    const b = new Bay(K, line[i], line[i + 1]), turn = (p: [number, number], q: [number, number], r: [number, number]) => { const ax = q[0] - p[0], az = q[1] - p[1], bx = r[0] - q[0], bz = r[1] - q[1]; return -Math.tan(Math.atan2(ax * bz - az * bx, ax * bx + az * bz) / 2); };
    b.cut = [i ? turn(line[i - 1], line[i], line[i + 1]) : 0, i + 2 < line.length ? turn(line[i], line[i + 1], line[i + 2]) : 0];
    return b;
  }
  /** Between two world points, outside on the right when walking from a to b. */
  static world(K: Kit, a: [number, number], b: [number, number]) { return new Bay(K, [a[0] - K.x, a[1] - K.z], [b[0] - K.x, b[1] - K.z]); }

  p(u: number, y: number, d = 0) { if (this.cut) { const f = u / this.w; u += d * (this.cut[1] * f - this.cut[0] * (1 - f)); } if (this.frame) { const [k0, k1, s] = this.frame; return this.K.p(k0 + ((k1 - k0) * u) / this.w, s + d, y); } return [this.a[0] + this.ux * u - this.uz * d, y, this.a[1] + this.uz * u + this.ux * d]; }
  get right() { return [this.ux, 0, this.uz]; }
  get outward() { return [-this.uz, 0, this.ux]; }
  /** Flat piece facing out. */
  rect(u0: number, u1: number, y0: number, y1: number, d: number, color: number, code = 0) { this.K.draw.quad(this.p(u0, y0, d), this.p(u1, y0, d), this.p(u1, y1, d), this.p(u0, y1, d), color, code); return this; }
  /** The same facing in. */
  back(u0: number, u1: number, y0: number, y1: number, d: number, color: number, code = 0) { this.K.draw.quad(this.p(u1, y0, d), this.p(u0, y0, d), this.p(u0, y1, d), this.p(u1, y1, d), color, code); return this; }
  /** Level piece, seen from above or from below. */
  level(u0: number, u1: number, d0: number, d1: number, y: number, color: number, code = 0, below = false) { const q = [this.p(u0, y, d1), this.p(u1, y, d1), this.p(u1, y, d0), this.p(u0, y, d0)]; if (below) q.reverse(); this.K.draw.quad(q[0], q[1], q[2], q[3], color, code); return this; }
  /** Side face at u, seen from the left, or from the right. */
  side(u: number, y0: number, y1: number, d0: number, d1: number, color: number, code = 0, fromRight = false) { const [a, b] = fromRight ? [d1, d0] : [d0, d1]; this.K.draw.quad(this.p(u, y0, a), this.p(u, y0, b), this.p(u, y1, b), this.p(u, y1, a), color, code); return this; }
  /** Box between two depths. Leave out faces nobody sees: t top, b bottom, k back, f front, l left, r right. */
  box(u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, color: number, code = 0, skip = 'k') {
    if (!skip.includes('f')) this.rect(u0, u1, y0, y1, d1, color, code);
    if (!skip.includes('k')) this.back(u0, u1, y0, y1, d0, color, code);
    if (!skip.includes('l')) this.side(u0, y0, y1, d0, d1, color, code);
    if (!skip.includes('r')) this.side(u1, y0, y1, d0, d1, color, code, true);
    if (!skip.includes('t')) this.level(u0, u1, d0, d1, y1, color, code);
    if (!skip.includes('b')) this.level(u0, u1, d0, d1, y0, color, code, true);
    return this;
  }
  /** Wall with openings, both faces and the reveals, between depths d0 (inside) and d1 (outside). `holes` are [u0, u1, y0, y1]. */
  wall(u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, color: number, code: number, holes: [number, number, number, number][] = [], inner = color, innerCode = code) {
    const us = [...new Set([u0, u1, ...holes.flatMap((h) => [h[0], h[1]])])].filter((v) => v >= u0 && v <= u1).sort((a, b) => a - b);
    for (let i = 0; i + 1 < us.length; i++) {
      const [a, b] = [us[i], us[i + 1]], m = (a + b) / 2;
      let y = y0;
      for (const h of [...holes.filter((q) => m > q[0] && m < q[1]).sort((p, q) => p[2] - q[2]), [0, 0, y1, y1]]) { if (h[2] > y + 1e-3) { this.rect(a, b, y, h[2], d1, color, code); this.back(a, b, y, h[2], d0, inner, innerCode); } y = Math.max(y, h[3]); }
    }
    for (const [a, b, lo, hi] of holes) { this.side(a, lo, hi, d0, d1, color, code, true); this.side(b, lo, hi, d0, d1, color, code); if (hi < y1 - 1e-3) this.level(a, b, d0, d1, hi, color, code, true); if (lo > y0 + 1e-3) this.level(a, b, d0, d1, lo, color, code); }
    this.level(u0, u1, d0, d1, y1, color, code);
    return this;
  }
  /** Outer face only, with openings whose reveals go `deep` metres in: for walls whose back nobody sees. */
  skin(u0: number, u1: number, y0: number, y1: number, d: number, deep: number, color: number, code: number, holes: [number, number, number, number][] = []) {
    const us = [...new Set([u0, u1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], m = (a + b) / 2; let y = y0; for (const h of [...holes.filter((q) => m > q[0] && m < q[1]).sort((p, q) => p[2] - q[2]), [0, 0, y1, y1]]) { if (h[2] > y + 1e-3) this.rect(a, b, y, h[2], d, color, code); y = Math.max(y, h[3]); } }
    for (const [a, b, lo, hi] of holes) { this.side(a, lo, hi, d - deep, d, color, code, true).side(b, lo, hi, d - deep, d, color, code); if (hi < y1 - 1e-3) this.level(a, b, d - deep, d, hi, color, code, true); if (lo > y0 + 1e-3) this.level(a, b, d - deep, d, lo, color, code); }
    return this;
  }
  /** Solid volume, not drawn. */
  solid(u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) { this.K.block([[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]): [number, number] => { const q = this.p(u, 0, d); return [q[0], q[2]]; }), y0, y1); return this; }
  /** Flat bar on the face, `w` wide. */
  strip(u0: number, y0: number, u1: number, y1: number, d: number, w: number, color: number, code = 0) { this.K.strip(this.p(u0, y0, d), this.p(u1, y1, d), w, this.outward, color, code); return this; }

  /** Ornamental grille: a frame with rays that fan out from the middle of its foot, and two rings. */
  sunburst(u0: number, u1: number, y0: number, y1: number, d: number, color: number, rays = 9, w = 0.07) {
    const m = (u0 + u1) / 2, hw = (u1 - u0) / 2, h = y1 - y0;
    for (const [a, b, c, e] of [[u0, y0, u0, y1], [u1, y0, u1, y1], [u0, y0, u1, y0], [u0, y1, u1, y1]]) this.strip(a, b, c, e, d, w * 1.5, color);
    for (let i = 1; i < rays; i++) { const a = (i / rays) * Math.PI, c = Math.cos(a), s = Math.sin(a), l = Math.min(hw / Math.max(1e-6, Math.abs(c)), h / Math.max(1e-6, s)); this.strip(m + c * 0.14 * h, y0 + s * 0.14 * h, m + c * l, y0 + s * l, d, w, color); }
    for (const r of [0.34, 0.68]) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI, b = ((i + 1) / 8) * Math.PI, R = r * h; this.strip(m + Math.cos(a) * R, y0 + Math.sin(a) * R, m + Math.cos(b) * R, y0 + Math.sin(b) * R, d, w, color); }
    return this;
  }
}
