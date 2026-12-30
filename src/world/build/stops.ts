type P2 = [number, number];
interface Shape { /** Rings, even-odd. */ rings?: Float32Array[]; x: number; z: number; r: number; /** How far a fence keeps off. */ off: number; box: [number, number, number, number]; /** Seen last by which question. */ mark: number }

/** What a fence ends at, to the centimetre: walls, steps, porches, trunks, poles, and the way out of a door. The raster of the map knows houses only to half a metre. */
export class Stops {
  private cells = new Map<number, Shape[]>(); private asked = 0;
  private put(s: Shape) { const [a, b, c, d] = s.box; for (let j = Math.floor((c - s.off) / 4); j <= Math.floor((d + s.off) / 4); j++) for (let i = Math.floor((a - s.off) / 4); i <= Math.floor((b + s.off) / 4); i++) { const k = j * 4096 + i, l = this.cells.get(k); if (l) l.push(s); else this.cells.set(k, [s]); } }
  ring(rings: Float32Array[], off = 0) {
    const b: [number, number, number, number] = [1e9, -1e9, 1e9, -1e9];
    for (const r of rings) for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.max(b[1], r[i]); b[2] = Math.min(b[2], r[i + 1]); b[3] = Math.max(b[3], r[i + 1]); }
    if (b[0] < b[1]) this.put({ rings, x: 0, z: 0, r: 0, off, box: b, mark: 0 });
  }
  /** A turned box: u out along the heading `a`, w to the right of it. */
  box(x: number, z: number, a: number, u0: number, u1: number, w0: number, w1: number, off = 0.04) { const c = Math.cos(a), s = Math.sin(a), r = new Float32Array(8); [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].forEach(([u, w], i) => { r[i * 2] = x + u * c + w * s; r[i * 2 + 1] = z - u * s + w * c; }); this.ring([r], off); }
  post(x: number, z: number, r: number, off = 0.1) { this.put({ x, z, r: r + off, off: 0, box: [x - r - off, x + r + off, z - r - off, z + r + off], mark: 0 }); }

  /** The parts of the way from A to B on which nothing stands, in metres from A. `half`: half of the width of what goes there, more than a fence has. */
  free(A: P2, B: P2, half = 0): P2[] {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 1e-3) return [];
    const ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, cut: P2[] = [], me = ++this.asked, X: number[] = [];
    for (let t = 0; t <= L + 0.9; t += 1) {
      const q = Math.min(t, L), list = this.cells.get(Math.floor((A[1] + uz * q) / 4) * 4096 + Math.floor((A[0] + ux * q) / 4)); if (!list) continue;
      for (const s of list) {
        if (s.mark === me) continue; s.mark = me;
        if (!s.rings) { if (this.built) continue; const d = (s.x - A[0]) * ux + (s.z - A[1]) * uz, o = Math.abs((s.z - A[1]) * ux - (s.x - A[0]) * uz); if (o < s.r + half) { const r = s.r + half, h = Math.sqrt(r * r - o * o); cut.push([d - h, d + h]); } continue; }
        X.length = 0;
        for (const r of s.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const p = (r[j + 1] - A[1]) * ux - (r[j] - A[0]) * uz, q = (r[i + 1] - A[1]) * ux - (r[i] - A[0]) * uz; if (p > 0 === q > 0) continue; const f = p / (p - q); X.push((r[j] + (r[i] - r[j]) * f - A[0]) * ux + (r[j + 1] + (r[i + 1] - r[j + 1]) * f - A[1]) * uz); }
        X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) if (X[i + 1] - X[i] > 0.02) cut.push([X[i] - s.off, X[i + 1] + s.off]);
      }
    }
    cut.sort((a, b) => a[0] - b[0]);
    const out: P2[] = []; let from = 0; for (const [a, b] of cut) { if (a > from && from < L) out.push([from, Math.min(a, L)]); from = Math.max(from, b); } if (from < L) out.push([from, L]);
    return out;
  }
  /** Is there a wall, steps or a porch within r metres? Trunks and poles hold no fence. */
  held(x: number, z: number, r: number) { for (let q = 0; q < 8; q++) { const X = x + r * Math.cos(q * 0.7854), Z = z + r * Math.sin(q * 0.7854); this.built = true; const f = this.free([x, z], [X, Z]); this.built = false; if (f.length !== 1 || f[0][0] > 0 || f[0][1] < r - 1e-6) return true; } return false; }
  private built = false;
  clear(A: P2, B: P2) { const f = this.free(A, B); return f.length === 1 && f[0][0] === 0 && f[0][1] > Math.hypot(B[0] - A[0], B[1] - A[1]) - 1e-6; }
  /** The free stretch along (ux, uz) around a point, at most `max` to either side: how far to the left and to the right, or null if the point itself is taken. */
  around(M: P2, ux: number, uz: number, max: number): P2 | null { for (const [a, b] of this.free([M[0] - ux * max, M[1] - uz * max], [M[0] + ux * max, M[1] + uz * max])) if (a <= max && b >= max) return [max - a, b - max]; return null; }
}
