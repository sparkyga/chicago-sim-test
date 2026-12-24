// Height fields of a stretch of the map: the lowest and the highest place to stand in every half-metre cell.
import { inRing, inPrism, topAt, roofY } from '@/src/world/collision';
import { C, isWater } from '@/src/world/classes';
export const CELL = 0.5, R = 0.34, BODY = 1.75;
export const X0 = -3210, Z0 = -3890, X1 = 3054, Z1 = 2308, NX = Math.round((X1 - X0) / CELL), NZ = Math.round((Z1 - Z0) / CELL);
export class Field {
  low = new Int16Array(NX * NZ).fill(-32000);
  top = new Int16Array(NX * NZ).fill(-32000);
  /** 1 water with nothing on it, 2 street, 4 in play, 8 on something of a hand-built floor */
  bits = new Uint8Array(NX * NZ);
  constructor(W) { this.W = W; }
  /** Fill the cells of a square [x0, x0 + s) x [z0, z0 + s). Everything around it must be loaded. */
  tile(x0, z0, s) {
    const W = this.W, i0 = Math.max(0, Math.round((x0 - X0) / CELL)), j0 = Math.max(0, Math.round((z0 - Z0) / CELL)), i1 = Math.min(NX, Math.round((x0 + s - X0) / CELL)), j1 = Math.min(NZ, Math.round((z0 + s - Z0) / CELL)), n = i1 - i0, m = j1 - j0;
    if (n <= 0 || m <= 0) return;
    const g = new Float32Array(n * m), low = new Float32Array(n * m), top = new Float32Array(n * m), bits = new Uint8Array(n * m), X = (i) => X0 + (i0 + i + 0.5) * CELL, Z = (j) => Z0 + (j0 + j + 0.5) * CELL;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const x = X(i), z = Z(j), s = W.surface(x, z), o = j * n + i;
      let y = s.y, b = 0;
      if (s.water) { b |= 1; y = s.y - Math.min(1.3, W.depth(x, z, s.cls)); }
      if (s.cls === C.STREET || s.cls === C.PAINT_WHITE || s.cls === C.PAINT_YELLOW || s.cls === C.PAINT_GREEN || s.cls === C.SIDEWALK) b |= 2;
      if (W.inPlay(x, z)) b |= 4;
      g[o] = low[o] = top[o] = y; bits[o] = b;
    }
    const box = (a, b, c, d, f) => { // cells whose middle is in [a, c] x [b, d]
      const ia = Math.max(0, Math.ceil((a - X0) / CELL - 0.5) - i0), ib = Math.min(n - 1, Math.floor((c - X0) / CELL - 0.5) - i0), ja = Math.max(0, Math.ceil((b - Z0) / CELL - 0.5) - j0), jb = Math.min(m - 1, Math.floor((d - Z0) / CELL - 0.5) - j0);
      for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) f(j * n + i, X(i), Z(j));
    };
    const put = (o, t, z0) => { if (t > top[o]) top[o] = t; if (z0 < g[o] + BODY && t > low[o]) low[o] = t; };
    const ax = X(0) - 1, az = Z(0) - 1, bx = X(n - 1) + 1, bz = Z(m - 1) + 1, mid = [(ax + bx) / 2, (az + bz) / 2], rad = Math.max(bx - ax, bz - az) / 2;
    for (const p of W.collision.near(mid[0], mid[1], rad, [])) box(p.minX - R, p.minZ - R, p.maxX + R, p.maxZ + R, (o, x, z) => {
      let bd = R * R, px = 0, pz = 0, close = false;
      if (inPrism(p, x, z)) { put(o, topAt(p, x, z), p.z0); return; }
      for (const r of p.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const ex = r[i] - r[j], ez = r[i + 1] - r[j + 1], t = Math.max(0, Math.min(1, ((x - r[j]) * ex + (z - r[j + 1]) * ez) / (ex * ex + ez * ez || 1))), qx = r[j] + ex * t, qz = r[j + 1] + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2; if (d < bd) { bd = d; px = qx; pz = qz; close = true; } }
      if (close) put(o, p.roof ? roofY(p.roof, px, pz) : p.z1, p.z0);
    });
    for (const q of W.collision.segs.near(mid[0], mid[1], rad, [])) box(q.minX - R, q.minZ - R, q.maxX + R, q.maxZ + R, (o, x, z) => { const ex = q.bx - q.ax, ez = q.bz - q.az, t = Math.max(0, Math.min(1, ((x - q.ax) * ex + (z - q.az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(x - q.ax - ex * t, z - q.az - ez * t) < R && q.y1 > low[o] - 5) put(o, q.y1, q.y0); });
    for (const q of W.collision.posts.near(mid[0], mid[1], rad, [])) if (q.y1 > -900) box(q.x - q.r - R, q.z - q.r - R, q.x + q.r + R, q.z + q.r + R, (o, x, z) => { if (Math.hypot(x - q.x, z - q.z) < R + q.r) put(o, Math.min(q.y1, 300), q.y0); });
    const tri = (T, o, dx, dz, order) => { // decks: x z y, walks: x y z
      const v = [0, 3, 6].map((k) => order ? [T[o + k] + dx, T[o + k + 1], T[o + k + 2] + dz] : [T[o + k] + dx, T[o + k + 2], T[o + k + 1] + dz]), th = T[o + 9], [a, b, c] = v, d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      if (Math.abs(d) < 1e-9) return;
      box(Math.min(a[0], b[0], c[0]), Math.min(a[2], b[2], c[2]), Math.max(a[0], b[0], c[0]), Math.max(a[2], b[2], c[2]), (q, x, z) => { const p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, w = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, r = 1 - p - w; if (p < -1e-3 || w < -1e-3 || r < -1e-3) return; const y = p * a[1] + w * b[1] + r * c[1]; put(q, y, y - th); if (order) bits[q] |= 8; });
    };
    for (const c of W.chunks.values()) if (c.decks && c.x0 < bx + 8 && c.x0 + 264 > ax && c.z0 < bz + 8 && c.z0 + 264 > az) { const T = c.decks.d.tri; for (let o = 0; o < T.length; o += 11) tri(T, o, c.x0, c.z0, false); }
    const seen = new Set();
    for (const list of W.walks.cells.values()) for (const e of list) { if (seen.has(e.f)) continue; seen.add(e.f); const T = e.f.tri; for (let o = 0; o < T.length; o += 11) { if (Math.max(T[o], T[o + 3], T[o + 6]) < ax || Math.min(T[o], T[o + 3], T[o + 6]) > bx || Math.max(T[o + 2], T[o + 5], T[o + 8]) < az || Math.min(T[o + 2], T[o + 5], T[o + 8]) > bz) continue; tri(T, o, 0, 0, true); } }
    for (let o = 0; o < n * m; o++) if (bits[o] & 1 && low[o] > g[o] + 0.3) bits[o] &= ~1; // a dock, a boat or a deck stands on the water here
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const o = j * n + i, q = (j + j0) * NX + i + i0; this.low[q] = Math.round(Math.max(-300, Math.min(300, low[o])) * 100); this.top[q] = Math.round(Math.max(-300, Math.min(300, top[o])) * 100); this.bits[q] = bits[o]; }
  }
}
