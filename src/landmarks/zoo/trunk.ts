/** Body and neck are easiest to draw as two rows of rings. Here they become one skin: a line runs along the back and rises into the neck, and every ring on it reaches
 *  from the lower to the upper outline of both together. So nothing opens or sticks out where the neck bends. */
import type { Ring } from './rig';

type V2 = [number, number];
/** x, y, half width, half height above the middle and, if it differs, below it. */
export type Row = readonly [number, number, number, number, number?];

/** A row of rings as it is seen from the side. */
class Outline {
  private readonly t: V2[]; private readonly ring: V2[];
  constructor(private readonly r: readonly Row[]) {
    this.t = r.map((_, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(r.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    this.ring = [...r.map((q, i): V2 => [q[0] + this.t[i][0] * q[3], q[1] + this.t[i][1] * q[3]]), ...r.map((q, i): V2 => [q[0] - this.t[i][0] * (q[4] ?? q[3]), q[1] - this.t[i][1] * (q[4] ?? q[3])]).reverse()];
  }
  has(x: number, y: number) { let on = false; const R = this.ring; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > y !== R[j][1] > y && x < ((R[j][0] - R[i][0]) * (y - R[i][1])) / (R[j][1] - R[i][1]) + R[i][0]) on = !on; return on; }
  /** Half the width at a point in the middle plane. */
  wide(x: number, y: number) {
    let best = 0;
    for (let i = 1; i < this.r.length; i++) {
      const a = this.r[i - 1], b = this.r[i], ex = b[0] - a[0], ey = b[1] - a[1], u = Math.min(1, Math.max(0, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1))), m = (p: number, q: number) => p + (q - p) * u, dx = x - m(a[0], b[0]), dy = y - m(a[1], b[1]), tx = m(this.t[i - 1][0], this.t[i][0]), ty = m(this.t[i - 1][1], this.t[i][1]), off = dx * tx + dy * ty;
      if (Math.abs(dx * ty - dy * tx) > 0.02 * Math.hypot(ex, ey) + 1e-6 && (u <= 0 || u >= 1)) continue;
      const h = off > 0 ? m(a[3], b[3]) : m(a[4] ?? a[3], b[4] ?? b[3]); best = Math.max(best, m(a[2], b[2]) * Math.sqrt(Math.max(0, 1 - (off / (h || 1)) ** 2)));
    }
    return best;
  }
}

/** A curve through points, and places on it by the way along. */
export function curve(P: V2[], fine = 12) {
  const pts: V2[] = [P[0]], n = P.length;
  for (let i = 0; i + 1 < n; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let k = 1; k <= fine; k++) { const u = k / fine; pts.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u)) as V2); } }
  const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const long = s[s.length - 1];
  return { long, at: (d: number): V2 => { let i = 1; while (i < pts.length - 1 && s[i] < d) i++; const k = Math.min(1, Math.max(0, (d - s[i - 1]) / (s[i] - s[i - 1] || 1))); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } };
}

export interface Weld {
  /** Number of the last ring of the body that stays as it is. */ keep: number;
  /** Number of the first ring of the neck that the line runs through, and points on the way there. */ from: number; via?: V2[];
  /** Rings between the body and the skull; each gets a joint. */ n: number;
  /** Where the skull turns: the last ring sits there. */ head: V2;
  /** How far the first of them is from the body's last ring, in shares of an even step. */ first?: number;
  /** Makes the rings above the breast wider or narrower. */ stout?: number;
}
/** Rings of both together, the body's first, and the joints of the neck in its middle: the first `n` of those carry a ring each, the last is the skull's. */
export function weld(body: readonly Row[], neck: readonly Row[], o: Weld): { rings: Ring[]; joints: V2[]; first: number } {
  const A = new Outline(body), B = new Outline(neck), inside = (x: number, y: number) => A.has(x, y) || B.has(x, y), k = body[o.keep], line = curve([[k[0], k[1]], ...(o.via ?? []), ...neck.slice(o.from).map((q): V2 => [q[0], q[1]]).filter((q) => Math.hypot(q[0] - o.head[0], q[1] - o.head[1]) > 1e-6), o.head]);
  const f = o.first ?? 0.8, gap = (line.long / (o.n + f)) * f, step = (line.long - gap) / o.n, joints = Array.from({ length: o.n + 1 }, (_, i) => line.at(gap + step * i)), size = Math.max(...body.map((q) => q[3] + (q[4] ?? q[3])), ...neck.map((q) => q[3] * 2));
  const mids: V2[] = [...body.slice(0, o.keep + 1).map((q): V2 => [q[0], q[1]]), ...joints], out: Ring[] = body.slice(0, o.keep + 1).map((q) => [q[0], q[1], 0, q[2], q[3], q[4] ?? q[3]]);
  const reach = (x: number, y: number, dx: number, dy: number) => { let on = 0; for (let d = 0, miss = 0; d < size && miss < 5; d += size / 160) if (inside(x + dx * d, y + dy * d)) { on = d; miss = 0; } else miss++; return on; };
  const raw = joints.map((q, i) => { const e = o.keep + 1 + i, a = mids[e - 1], b = mids[Math.min(mids.length - 1, e + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = -(b[1] - a[1]) / l, ty = (b[0] - a[0]) / l; return [Math.max(A.wide(...q), B.wide(...q)), reach(q[0], q[1], tx, ty), reach(q[0], q[1], -tx, -ty)]; });
  // The last one sits in the skull, past the end of what was drawn.
  const E = neck[neck.length - 1]; raw[raw.length - 1] = [E[2], E[3], E[4] ?? E[3]];
  // Soften the step from one outline to the other.
  const all = [[k[2], k[3], k[4] ?? k[3]], ...raw], soft = raw.map((q, i) => q.map((v, c) => (i === raw.length - 1 ? v : v * 0.6 + (all[i][c] + all[i + 2][c]) * 0.2)));
  joints.forEach((q, i) => { const [w, u, d] = soft[i], s = 1 + ((o.stout ?? 1) - 1) * Math.max(0, 1 - i / 2); out.push([q[0], q[1], 0, w * s, u, d]); });
  return { rings: out, joints, first: o.keep + 1 };
}
