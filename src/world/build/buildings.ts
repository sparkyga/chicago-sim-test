import earcut from 'earcut';
import type { Pack } from '../format';
import { STYLE, buildingColor, roofColor, sideColor } from '../palette';
import { f32, i8, packIndex, u32, u8 } from './mesh';
import { roofParams, roofPlanes, roofY, wallCuts } from './roofs';

export interface BoxGeo {
  pos: Float32Array; nrm: Int8Array; col: Uint8Array; ch: Uint16Array; fst: Uint8Array; idx: Uint16Array | Uint32Array;
  /** How much of the index covers the taller buildings. They come first, so the rest can be left out far away. */
  tall: number;
  /** The same for buildings of at least the heights in STEPS. */
  steps: number[];
}
/** Metres from which a building counts as tall in the distance: more than a house with an attic. And two steps for places farther away still. */
const TALL = 12.5, STEPS = [32, 20];

/** Distant buildings: extruded outlines with their roof shape, no wall detail. */
export function buildFar(p: Pack): BoxGeo {
  const a = p.a, { bp0, pr0, rv0, vxy, pz0, pz1, bstyle, bseed, bch } = a, nb = bstyle.length, scale = 0.02;
  const pos = f32(nb * 200), nrm = i8(nb * 260), col = u8(nb * 260), idx = u32(nb * 120);
  const ch: number[] = [], fst: number[] = [];
  const high = Float32Array.from({ length: nb }, (_, b) => { let h = 0; for (let q = bp0[b]; q < bp0[b + 1]; q++) h = Math.max(h, pz1[q] - pz0[bp0[b]]); return h * 0.01; }), order = Uint32Array.from({ length: nb }, (_, b) => b).sort((p, q) => high[q] - high[p]);
  const steps: number[] = [];
  let v = 0, tall = 0;
  for (const b of order) {
    while (steps.length < STEPS.length && high[b] < STEPS[steps.length]) steps.push(idx.n);
    if (high[b] >= TALL) tall = -1; else if (tall < 0) tall = idx.n;
    const st = bstyle[b], sd = bseed[b], f = buildingColor(st, a.btone?.[b] ?? sd, a.brow?.[b] ?? 0, sd), s = sideColor(st, sd, f), wall = f.map((q, i) => (q + s[i]) / 2);
    const vert = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number[]) => {
      pos.push(x, y, z);
      nrm.push(nx * 127, ny * 127, nz * 127, 0);
      col.push(c[0], c[1], c[2], 255);
      ch.push(bch[b]);
      fst.push(st, sd & 255);
      return v++;
    };
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const roof = roofParams(a, q), top = roofColor(st, sd, !!roof), hi = pz1[q] * 0.01, y0 = st === STYLE.CANOPY ? hi - 0.5 : pz0[q] * 0.01 - 1.2;
      const flat: number[] = [], holes: number[] = [];
      for (let r = pr0[q]; r < pr0[q + 1]; r++) {
        if (r > pr0[q]) holes.push(flat.length / 2);
        const s0 = rv0[r], e = rv0[r + 1];
        for (let i = s0; i < e; i++) {
          const j = i + 1 < e ? i + 1 : s0;
          const ax = vxy[i * 2] * scale, az = vxy[i * 2 + 1] * scale, bx = vxy[j * 2] * scale, bz = vxy[j * 2 + 1] * scale;
          flat.push(ax, az);
          const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
          if (l < 0.02) continue;
          const nx = -dz / l, nz = dx / l, ts = roof ? wallCuts(roof, ax, az, bx, bz) : [0, 1];
          for (let k = 0; k + 1 < ts.length; k++) {
            const x0 = ax + dx * ts[k], z0 = az + dz * ts[k], x1 = ax + dx * ts[k + 1], z1 = az + dz * ts[k + 1];
            const h0 = roof ? roofY(roof, x0, z0) : hi, h1 = roof ? roofY(roof, x1, z1) : hi;
            const w = vert(x0, y0, z0, nx, 0, nz, wall);
            vert(x1, y0, z1, nx, 0, nz, wall);
            vert(x1, h1, z1, nx, 0, nz, wall);
            vert(x0, h0, z0, nx, 0, nz, wall);
            idx.push(w, w + 1, w + 2, w, w + 2, w + 3);
          }
        }
      }
      if (roof) for (const { ring, n } of roofPlanes(holes.length ? flat.slice(0, holes[0] * 2) : flat, roof)) {
        const k = v;
        for (let i = 0; i < ring.length; i += 2) vert(ring[i], roofY(roof, ring[i], ring[i + 1]), ring[i + 1], n[0], n[1], n[2], top);
        capIndices(ring, earcut(ring), k, idx);
      } else {
        const k = v;
        for (let i = 0; i < flat.length; i += 2) vert(flat[i], hi, flat[i + 1], 0, 1, 0, top);
        capIndices(flat, earcut(flat, holes), k, idx);
      }
    }
  }
  return { pos: pos.done() as Float32Array, nrm: nrm.done() as Int8Array, col: col.done() as Uint8Array, ch: new Uint16Array(ch), fst: new Uint8Array(fst), idx: packIndex(idx.done() as Uint32Array, v), tall: tall < 0 ? idx.n : tall, steps: STEPS.map((_, i) => steps[i] ?? idx.n) };
}

/** Append cap triangles so they face up (world x, z seen from above). */
export function capIndices(flat: ArrayLike<number>, t: number[], base: number, idx: { push(...v: number[]): void }) {
  for (let i = 0; i < t.length; i += 3) {
    const [p, q, r] = [t[i], t[i + 1], t[i + 2]];
    const cr = (flat[q * 2] - flat[p * 2]) * (flat[r * 2 + 1] - flat[p * 2 + 1]) - (flat[r * 2] - flat[p * 2]) * (flat[q * 2 + 1] - flat[p * 2 + 1]);
    if (cr < 0) idx.push(base + p, base + q, base + r);
    else idx.push(base + p, base + r, base + q);
  }
}
