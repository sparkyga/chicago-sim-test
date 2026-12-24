import earcut from 'earcut';
import type { Pack } from '../format';
import { STYLE, buildingColor, roofColor, sideColor } from '../palette';
import { capIndices } from './buildings';
import { f32, i8, packIndex, u32, u8 } from './mesh';
import { BASE, doorU, storeys } from './props';
import { eaveOf, roofParams, roofPlanes, roofY, wallCuts } from './roofs';

export interface FacadeGeo {
  pos: Float32Array; nrm: Int8Array; col: Uint8Array;
  /** u along the wall, v above the ground, wall length, wall height, in centimetres. */
  uv: Int16Array;
  /** style, wall flags, storeys, seed. */
  inf: Uint8Array;
  idx: Uint16Array | Uint32Array;
}

/** Height that flat roofs' outer walls rise above the roof surface. */
const PARAPET: Record<number, number> = {
  [STYLE.BRICK]: 0.5, [STYLE.GREYSTONE]: 0.55, [STYLE.COURTYARD]: 0.55, [STYLE.STORE]: 0.7, [STYLE.MODERN]: 0.45, [STYLE.INDUSTRIAL]: 0.5,
  [STYLE.BIGBOX]: 0.6, [STYLE.CIVIC]: 0.6, [STYLE.TOWER_OLD]: 1, [STYLE.TOWER_CONCRETE]: 1, [STYLE.TOWER_GLASS]: 1, [STYLE.DECK]: 1, [STYLE.CHURCH]: 0.3,
};
const CORNICE = new Set<number>([STYLE.BRICK, STYLE.GREYSTONE, STYLE.COURTYARD, STYLE.STORE, STYLE.TOWER_OLD]);
/** Bits in the second info byte: wall kind (0 party, 1 side, 2 front, 3 rear), entrance, shop, ground floor, bay, trim, roof. */
const SHOP = 8, GROUND = 16, BAY = 32, TRIM = 64, ROOF = 128;

export function buildFacades(p: Pack): FacadeGeo {
  const a = p.a;
  const { bp0, pr0, rv0, vxy, vf, pz0, pz1, bstyle, bseed, bflag, bfl, bgmed, bbase } = a;
  const nb = bstyle.length;
  const pos = f32(nb * 400), nrm = i8(nb * 500), col = u8(nb * 500), uv = f32(nb * 500), inf = u8(nb * 500), idx = u32(nb * 200);
  let v = 0;
  const vert = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number[], u: number, h: number, L: number, H: number, st: number, fl: number, lv: number, sd: number) => {
    pos.push(x, y, z);
    nrm.push(nx * 127, ny * 127, nz * 127, 0);
    col.push(c[0], c[1], c[2], 255);
    uv.push(u, h, L, H);
    inf.push(st, fl, lv, sd);
    return v++;
  };
  /** The stretches of an upper part's wall, from 0 to 1, that stand in the same plane as the wall of the part under it. The parapet of
   *  that one already covers its foot there, and two walls in one plane would flicker. */
  const covered = (b: number, q: number, ax: number, az: number, bx: number, bz: number): number[] => {
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), out: [number, number][] = [];
    for (let p = bp0[b]; p < bp0[b + 1]; p++) {
      if (p === q || Math.abs(pz1[p] - pz0[q]) > 5 || roofParams(a, p)) continue;
      for (let r = pr0[p]; r < pr0[p + 1]; r++) for (let s = rv0[r], e = rv0[r + 1], i = s; i < e; i++) {
        const j = i + 1 < e ? i + 1 : s, cx = vxy[i * 2] * 0.01 - ax, cz = vxy[i * 2 + 1] * 0.01 - az, ex = vxy[j * 2] * 0.01 - ax, ez = vxy[j * 2 + 1] * 0.01 - az;
        if (Math.abs(cx * dz - cz * dx) > 0.03 * L || Math.abs(ex * dz - ez * dx) > 0.03 * L) continue;
        const t0 = Math.max(0, (cx * dx + cz * dz) / (L * L)), t1 = Math.min(1, (ex * dx + ez * dz) / (L * L)); // the same way round, or they look away from each other
        if (t1 - t0 > 0.05 / L) out.push([t0, t1]);
      }
    }
    out.sort((m, n) => m[0] - n[0]);
    const R: number[] = [];
    for (const [t0, t1] of out) if (R.length && t0 < R[R.length - 1] + 0.05 / L) R[R.length - 1] = Math.max(R[R.length - 1], t1); else R.push(t0, t1);
    return R;
  };
  for (let b = 0; b < nb; b++) {
    if (bflag[b] & 4) continue; // drawn by a landmark module
    const st = bstyle[b], sd = bseed[b], s8 = sd & 255, shop = bflag[b] & 1, g = bgmed[b] * 0.01, base = Math.min(bbase[b] * 0.01, g) - 0.5;
    const front = buildingColor(st, sd), side = sideColor(st, sd, front), back = side.map((v) => v * 0.88);
    const trim = st === STYLE.GREYSTONE ? [186, 181, 169] : [204, 194, 172];
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const ground = pz0[q] <= bgmed[b] + (q === bp0[b] ? 200 : 40), roof = roofParams(a, q), top = roofColor(st, sd, !!roof);
      const lo = ground ? base : pz0[q] * 0.01, hi = pz1[q] * 0.01, canopy = st === STYLE.CANOPY, y0 = canopy ? hi - 0.5 : lo, o = ground ? g : lo;
      // Under a pitched roof the windows end at the lowest eave, or the roof would cut through them.
      const eave = roof ? eaveOf(a, q, roof) : hi;
      const para = roof ? 0 : PARAPET[st] ?? 0, levels = Math.min(255, storeys(st, bfl[b], eave - o + para));
      const flat: number[] = [], holes: number[] = [];
      /** One wall quad with its own coordinates. */
      const wall = (ax: number, az: number, bx: number, bz: number, u0: number, u1: number, L: number, yb: number, ha: number, hb: number, H: number, f: number, c: number[]) => {
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        const w = vert(ax, yb, az, nx, 0, nz, c, u0, yb - o, L, H, st, f, levels, s8);
        vert(bx, yb, bz, nx, 0, nz, c, u1, yb - o, L, H, st, f, levels, s8);
        vert(bx, hb, bz, nx, 0, nz, c, u1, hb - o, L, H, st, f, levels, s8);
        vert(ax, ha, az, nx, 0, nz, c, u0, ha - o, L, H, st, f, levels, s8);
        idx.push(w, w + 1, w + 2, w, w + 2, w + 3);
      };
      const flatQuad = (P: number[][], y: number, ny: number, c: number[], f: number) => {
        const w = v;
        for (const [x, z] of P) vert(x, y, z, 0, ny, 0, c, x, z, 0, 0, st, f, levels, s8);
        if (ny > 0) idx.push(w, w + 1, w + 2, w, w + 2, w + 3); else idx.push(w, w + 2, w + 1, w, w + 3, w + 2);
      };
      for (let r = pr0[q]; r < pr0[q + 1]; r++) {
        if (r > pr0[q]) holes.push(flat.length / 2);
        const s = rv0[r], e = rv0[r + 1];
        for (let i = s; i < e; i++) {
          const j = i + 1 < e ? i + 1 : s;
          const ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, bx = vxy[j * 2] * 0.01, bz = vxy[j * 2 + 1] * 0.01;
          flat.push(ax, az);
          const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
          if (L < 0.02) continue;
          const f = vf[i] | (shop ? SHOP : 0) | (ground ? GROUND : 0), kind = f & 3, c = kind === 2 ? front : side;
          const hid = ground || canopy ? [] : covered(b, q, ax, az, bx, bz), up = PARAPET[st] ?? 0;
          const foot = (t: number) => { for (let k = 0; k < hid.length; k += 2) if (t > hid[k] && t < hid[k + 1]) return y0 + up; return y0; };
          if (roof) {
            const ts = [...wallCuts(roof, ax, az, bx, bz), ...hid].sort((m, n) => m - n), H = eave - o;
            for (let k = 0; k + 1 < ts.length; k++) {
              if (ts[k + 1] - ts[k] < 1e-4) continue;
              const x0 = ax + dx * ts[k], z0 = az + dz * ts[k], x1 = ax + dx * ts[k + 1], z1 = az + dz * ts[k + 1];
              const yb = foot((ts[k] + ts[k + 1]) / 2);
              wall(x0, z0, x1, z1, L * ts[k], L * ts[k + 1], L, yb, Math.max(yb, roofY(roof, x0, z0)), Math.max(yb, roofY(roof, x1, z1)), H, f, c);
            }
            // A window or two of its own in the gable, where there is room for it.
            const peak = ts.reduce((m, t) => (roofY(roof, ax + dx * t, az + dz * t) > roofY(roof, ax + dx * m, az + dz * m) ? t : m), 0), y1 = roofY(roof, ax + dx * peak, az + dz * peak);
            if (kind >= 2 && st !== STYLE.GARAGE && st !== STYLE.CHURCH && peak * L > 1.6 && (1 - peak) * L > 1.6) {
              const w = 0.46, h = 1.35, under = (t: number) => roofY(roof, ax + dx * t, az + dz * t), low = Math.max(eave - 0.5, y1 - 3.4), two = under(peak - 1.35 / L) - 0.45 > low + h && under(peak + 1.35 / L) - 0.45 > low + h;
              if (Math.min(under(peak - (w + 0.15) / L), under(peak + (w + 0.15) / L)) - 0.3 > low + h) for (const m of two ? [-0.68, 0.68] : [0]) {
                const mid = peak * L + m, nx = -dz / L, nz = dx / L;
                for (const [g, k, col] of [[0.09, 0.05, trim], [0, 0.08, [38, 48, 57]]] as [number, number, number[]][]) { const p = (mid - w - g) / L, r = (mid + w + g) / L; wall(ax + dx * p + nx * k, az + dz * p + nz * k, ax + dx * r + nx * k, az + dz * r + nz * k, 0, 1, 1, low - g, low + h + g, low + h + g, 1, TRIM, col); }
              }
            }
            continue;
          }
          const ts = [0, ...hid.filter((t) => t > 0.001 && t < 0.999), 1];
          for (let k = 0; k + 1 < ts.length; k++) wall(ax + dx * ts[k], az + dz * ts[k], ax + dx * ts[k + 1], az + dz * ts[k + 1], L * ts[k], L * ts[k + 1], L, foot((ts[k] + ts[k + 1]) / 2), hi + para, hi + para, hi - o + para, f, c);
          // The parapet as one sees it from the roof and from the air. It stands a hand inside the edge: a neighbor's wall may stand on the edge itself.
          if (para && hi - lo > 0.3) { const t = hi + para + (kind === 2 && ground && L > 3 && CORNICE.has(st) ? 0.06 : 0), mx = (dz / L) * 0.21, mz = (-dx / L) * 0.21; wall(bx + mx, bz + mz, ax + mx, az + mz, 0, L, L, hi, t, t, 1, TRIM, back); }
          if (kind !== 2 || !ground || canopy) continue;
          const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
          if (CORNICE.has(st) && L > 3) { // projecting cornice
            const d = st === STYLE.TOWER_OLD ? 0.7 : 0.34, t = hi + para + 0.06, m = t - (st === STYLE.TOWER_OLD ? 1.1 : 0.55);
            const cx = ax + nx * d, cz = az + nz * d, ex = bx + nx * d, ez = bz + nz * d;
            wall(cx, cz, ex, ez, 0, L, L, m, t, t, 1, TRIM, trim);
            wall(ax, az, cx, cz, 0, d, d, m, t, t, 1, TRIM, trim); wall(ex, ez, bx, bz, 0, d, d, m, t, t, 1, TRIM, trim);
            flatQuad([[cx, cz], [ex, ez], [bx - nx * 0.22, bz - nz * 0.22], [ax - nx * 0.22, az - nz * 0.22]], t, 1, trim, ROOF | TRIM);
            flatQuad([[cx, cz], [ex, ez], [bx, bz], [ax, az]], m, -1, trim, TRIM);
          }
          // Projecting bay on the side away from the door.
          const lv = Math.max(1, levels), dq = s8 % 5;
          if ((st === STYLE.BRICK || st === STYLE.GREYSTONE) && !shop && L > 5.6 && L < 13 && lv >= 2 && lv <= 4 && dq !== 2 && (sd * 29) % 10 < 7) {
            const b0 = BASE[st], fh = Math.max(2.2, (hi + para - o - b0 - 0.8) / lv), u = dq < 2 ? L * 0.7 : L * 0.3, w = Math.min(3, L * 0.46) / 2, D = 0.85, in1 = w * 0.42;
            const P = (t: number, d: number) => [ax + ux * t + nx * d, az + uz * t + nz * d], top1 = o + b0 + (dq === 4 ? lv - 1 : lv) * fh + 0.25;
            if (Math.abs(doorU(sd, L) - u) > w + 0.7) {
              const A = P(u - w, 0), B = P(u - w + in1, D), Q = P(u + w - in1, D), R = P(u + w, 0), H = b0 + lv * fh + 0.8;
              for (const [m, n] of [[A, B], [B, Q], [Q, R]]) { const l = Math.hypot(n[0] - m[0], n[1] - m[1]); wall(m[0], m[1], n[0], n[1], 0, l, l, y0, top1, top1, H, 2 | GROUND | BAY, front); }
              flatQuad([B, Q, R, A], top1, 1, trim, ROOF | TRIM);
            }
          }
        }
      }
      const cap = (ring: number[], y: number, ny: number, c: number[], f: number, hs: number[] = []) => {
        const t = earcut(ring, hs), k = v;
        for (let i = 0; i < ring.length; i += 2) vert(ring[i], y, ring[i + 1], 0, ny, 0, c, ring[i], ring[i + 1], 0, 0, st, f, levels, s8);
        if (ny > 0) capIndices(ring, t, k, idx);
        else for (let i = 0; i < t.length; i += 3) {
          const [m, n, o2] = [t[i], t[i + 1], t[i + 2]], cr = (ring[n * 2] - ring[m * 2]) * (ring[o2 * 2 + 1] - ring[m * 2 + 1]) - (ring[o2 * 2] - ring[m * 2]) * (ring[n * 2 + 1] - ring[m * 2 + 1]);
          if (cr < 0) idx.push(k + m, k + o2, k + n); else idx.push(k + m, k + n, k + o2);
        }
      };
      if (!roof) {
        cap(flat, hi, 1, top, ROOF, holes);
        if (canopy || !ground && q === bp0[b]) cap(flat, y0, -1, top.map((q) => q * 0.6), TRIM, holes);
        continue;
      }
      for (const { ring, n, tn, dn } of roofPlanes(holes.length ? flat.slice(0, holes[0] * 2) : flat, roof)) {
        const t = earcut(ring), k = v;
        for (let i = 0; i < ring.length; i += 2) { const x = ring[i], z = ring[i + 1]; vert(x, roofY(roof, x, z) + 0.02, z, n[0], n[1], n[2], top, tn[0] * x + tn[1] * z, dn[0] * x + dn[1] * z, 0, 1, st, ROOF, levels, s8); }
        capIndices(ring, t, k, idx);
      }
    }
  }
  const F = uv.done(), I = new Int16Array(F.length);
  for (let i = 0; i < I.length; i++) I[i] = Math.max(-32767, Math.min(32767, Math.round(F[i] * 100)));
  return { pos: pos.done() as Float32Array, nrm: nrm.done() as Int8Array, col: col.done() as Uint8Array, uv: I, inf: inf.done() as Uint8Array, idx: packIndex(idx.done() as Uint32Array, v) };
}
