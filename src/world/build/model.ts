import earcut from 'earcut';
import type { Pack } from '../format';

/** One tile of the distant city cut from small blocks, for the model on the table of the lantern (landmarks/table). Houses in a row become one block, as model makers
 *  do it, big and tall buildings keep their outline. Two corners for every corner of an outline, bottom and top; the shader finds out which way a face looks. */
export interface ModelGeo {
  /** World metres from the middle of the tile, x and z, and centimetres of height over the ground in `h`. */
  xz: Int16Array; h: Uint16Array;
  /** 0 at the foot and 255 at the roof; a number for the kind of wood; tenths of the height, at most 255. */
  k: Uint8Array;
  idx: Uint32Array;
}

interface Box { x: number; z: number; a: number; u: number; v: number; h: number; s: number }
type P = [number, number];

/** Leave out corners that lie closer than `e` metres to the line between their neighbours. */
function simple(r: P[], e: number): P[] {
  const out = [...r];
  for (;;) {
    if (out.length <= 4) return out;
    let best = e, at = -1;
    for (let i = 0; i < out.length; i++) { const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length], dx = c[0] - a[0], dz = c[1] - a[1], d = Math.abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) / (Math.hypot(dx, dz) || 1); if (d < best) { best = d; at = i; } }
    if (at < 0) return out;
    out.splice(at, 1);
  }
}

/** The box around an outline that lies along its longest wall: middle, turn, half sizes. */
function around(r: P[]): [number, number, number, number, number] {
  let l = 0, c = 1, s = 0;
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > l) { l = d; c = (q[0] - p[0]) / d; s = (q[1] - p[1]) / d; } });
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const [x, z] of r) { const u = x * c + z * s, v = z * c - x * s; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const u = (u0 + u1) / 2, v = (v0 + v1) / 2;
  return [u * c - v * s, u * s + v * c, Math.atan2(s, c), (u1 - u0) / 2, (v1 - v0) / 2];
}

/** `coarse` is for phones: longer rows, fewer corners, no sheds. */
export function buildModel(p: Pack, coarse: boolean): ModelGeo {
  const a = p.a, { bp0, pr0, rv0, vxy, pz0, pz1, bseed } = a, n = bp0.length - 1, rows: Box[] = [], xz: number[] = [], h: number[] = [], k: number[] = [], idx: number[] = [];
  const BIG = coarse ? 5200 : 3000, HIGH = coarse ? 45 : 34, ROW = coarse ? 60 : 30, LEAST = coarse ? 130 : 85;
  const prism = (r: P[], top: number, seed: number, foot = 0) => {
    const o = h.length, m = r.length, t = Math.min(255, Math.round(top * 2));
    for (const y of [0, 1]) for (const [x, z] of r) { xz.push(Math.round(x * 20), Math.round(z * 20)); h.push(Math.round((y ? top : foot) * 100)); k.push(y * 255, seed & 255, t, 0); }
    let A = 0; r.forEach(([x, z], i) => { const q = r[(i + 1) % m]; A += x * q[1] - q[0] * z; });
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, [f, g] = A > 0 ? [j, i] : [i, j]; idx.push(o + f, o + g, o + m + g, o + f, o + m + g, o + m + f); }
    const cap = earcut(r.flat());
    for (let i = 0; i < cap.length; i += 3) { const [d, e, f] = [r[cap[i]], r[cap[i + 1]], r[cap[i + 2]]], up = (e[0] - d[0]) * (f[1] - d[1]) - (f[0] - d[0]) * (e[1] - d[1]) < 0; idx.push(o + m + cap[i], o + m + cap[i + (up ? 1 : 2)], o + m + cap[i + (up ? 2 : 1)]); }
  };
  for (let b = 0; b < n; b++) {
    const foot = pz0[bp0[b]] * 0.01, ring = (q: number): P[] => { const r = pr0[q], out: P[] = []; for (let i = rv0[r]; i < rv0[r + 1]; i++) out.push([vxy[i * 2] * 0.02, vxy[i * 2 + 1] * 0.02]); return out; };
    let top = 0, area = 0; const r = ring(bp0[b]);
    for (let q = bp0[b]; q < bp0[b + 1]; q++) top = Math.max(top, pz1[q] * 0.01 - foot);
    r.forEach(([x, z], i) => { const q = r[(i + 1) % r.length]; area += (x * q[1] - q[0] * z) / 2; }); area = Math.abs(area);
    if (top < 2.6 || area < LEAST || (top < 5.5 && area < 110) /* garages */) continue;
    if (area > BIG || top > HIGH) {
      // A tower in steps keeps the biggest of them.
      const parts = Array.from({ length: bp0[b + 1] - bp0[b] }, (_, i) => bp0[b] + i).sort((x, y) => pz1[x] - pz1[y]).slice(coarse ? -1 : -2);
      for (const q of parts) { const s = simple(ring(q), coarse ? 9 : 6); if (s.length >= 3) prism(s, pz1[q] * 0.01 - foot, bseed[b], Math.max(0, pz0[q] * 0.01 - foot)); }
      continue;
    }
    const [x, z, t, u, v] = around(r);
    // Along the street or across it: rows are looked for on the narrow side, so that is `u`.
    rows.push(u <= v ? { x, z, a: t, u, v, h: top, s: bseed[b] } : { x, z, a: t + Math.PI / 2, u: v, v: u, h: top, s: bseed[b] });
  }
  // Neighbours side by side, much alike in height and depth, are joined.
  const cell = 24, grid = new Map<number, number[]>(), key = (x: number, z: number) => Math.floor(x / cell) * 4096 + Math.floor(z / cell), used = new Uint8Array(rows.length);
  rows.forEach((o, i) => { const q = key(o.x, o.z), l = grid.get(q); if (l) l.push(i); else grid.set(q, [i]); });
  const beside = (o: Box, cx: number, cz: number): number => {
    const d = Math.cos(o.a) * cx + Math.sin(o.a) * cz < 0 ? -1 : 1 /* a wall has no front end */, c = Math.cos(o.a) * d, s = Math.sin(o.a) * d; let best = -1, bd = 1e9;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of grid.get(key(o.x + i * cell, o.z + j * cell)) ?? []) {
      const e = rows[q]; if (used[q] || e === o) continue;
      const dx = e.x - o.x, dz = e.z - o.z, u = dx * c + dz * s, v = dz * c - dx * s, gap = u - o.u - e.u, over = Math.min(o.v, v + e.v) - Math.max(-o.v, v - e.v);
      if (u > 0 && gap < (coarse ? 24 : 16) && gap > -5 && over > (coarse ? 0.7 : 0.8) * Math.min(o.v, e.v) && Math.abs(e.h - o.h) < (coarse ? 12 : 7) && Math.abs(Math.sin(e.a - o.a)) < 0.2 && u < bd) { bd = u; best = q; }
    }
    return best;
  };
  rows.forEach((o, i) => {
    if (used[i]) return;
    used[i] = 1;
    const row = [o];
    for (const d of [1, -1] as const) for (let e = o; row.length < ROW;) { const q = beside(e, Math.cos(o.a) * d, Math.sin(o.a) * d); if (q < 0) break; used[q] = 1; e = rows[q]; row.push(e); }
    const c = Math.cos(o.a), s = Math.sin(o.a); let u0 = 1e9, u1 = -1e9, v0 = 0, v1 = 0, top = 0, w = 0;
    for (const e of row) { const dx = e.x - o.x, dz = e.z - o.z, u = dx * c + dz * s, v = dz * c - dx * s; u0 = Math.min(u0, u - e.u); u1 = Math.max(u1, u + e.u); v0 += (v - e.v) * e.u; v1 += (v + e.v) * e.u; top += e.h * e.u; w += e.u; }
    v0 /= w; v1 /= w;
    if (row.length < 3 && top / w < 20 && (u1 - u0) * (v1 - v0) < (coarse ? 1000 : 260)) return; // sheds and lone cottages
    prism(([[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as P[]).map(([u, v]) => [o.x + u * c - v * s, o.z + u * s + v * c]), top / w, o.s);
  });
  return { xz: new Int16Array(xz), h: new Uint16Array(h), k: new Uint8Array(k), idx: new Uint32Array(idx) };
}
