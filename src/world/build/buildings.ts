import earcut from 'earcut';
import type { Pack } from '../format';
import { buildingColor } from '../palette';
import { f32, i8, packIndex, u32, u8 } from './mesh';

export interface BoxGeo {
  pos: Float32Array; nrm: Int8Array; col: Uint8Array; ch?: Uint16Array; idx: Uint16Array | Uint32Array;
}

/** Stage 1 buildings: footprints extruded to a flat top. */
export function buildBoxes(p: Pack, scale: number, far: boolean): BoxGeo {
  const a = p.a;
  const bp0 = a.bp0, pr0 = a.pr0, rv0 = a.rv0, vxy = a.vxy, pz0 = a.pz0, pz1 = a.pz1;
  const nb = a.bstyle.length;
  const pos = f32(nb * 200), nrm = i8(nb * 260), col = u8(nb * 260), idx = u32(nb * 120);
  const ch: number[] = [];
  let v = 0;
  const vert = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number[], shade: number, b: number) => {
    pos.push(x, y, z);
    nrm.push(nx * 127, ny * 127, nz * 127, 0);
    col.push(c[0] * shade, c[1] * shade, c[2] * shade, 255);
    if (far) ch.push(a.bch[b]);
    return v++;
  };
  for (let b = 0; b < nb; b++) {
    const wall = buildingColor(a.bstyle[b], a.bseed[b]);
    const roof = [188, 180, 170];
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const y0 = pz0[q] * 0.01 - 0.4, y1 = pz1[q] * 0.01;
      const flat: number[] = [], holes: number[] = [];
      for (let r = pr0[q]; r < pr0[q + 1]; r++) {
        if (r > pr0[q]) holes.push(flat.length / 2);
        const s = rv0[r], e = rv0[r + 1];
        for (let i = s; i < e; i++) {
          const j = i + 1 < e ? i + 1 : s;
          const ax = vxy[i * 2] * scale, az = vxy[i * 2 + 1] * scale, bx = vxy[j * 2] * scale, bz = vxy[j * 2 + 1] * scale;
          flat.push(ax, az);
          const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
          if (l < 0.02) continue;
          const nx = -dz / l, nz = dx / l;
          const k = vert(ax, y0, az, nx, 0, nz, wall, 0.72, b);
          vert(bx, y0, bz, nx, 0, nz, wall, 0.72, b);
          vert(bx, y1, bz, nx, 0, nz, wall, 1, b);
          vert(ax, y1, az, nx, 0, nz, wall, 1, b);
          idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
        }
      }
      const t = earcut(flat, holes);
      const k = v;
      for (let i = 0; i < flat.length; i += 2) vert(flat[i], y1, flat[i + 1], 0, 1, 0, roof, 1, b);
      capIndices(flat, t, k, idx);
    }
  }
  return { pos: pos.done(), nrm: nrm.done(), col: col.done(), ch: far ? new Uint16Array(ch) : undefined, idx: packIndex(idx.done(), v) };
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
