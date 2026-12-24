import earcut from 'earcut';
import type { Pack } from '../format';
import { STYLE, buildingColor, roofColor, sideColor } from '../palette';
import { capIndices } from './buildings';
import { METALS, SHOP_H, TOP, MARK, TRIMS, dice, floorH, frontOf, lookOf, signOf, storeys } from './look';
import { f32, i8, packIndex, u32, u8 } from './mesh';
import { eaveOf, roofParams, roofPlanes, roofY, wallCuts } from './roofs';

export interface FacadeGeo {
  pos: Float32Array; nrm: Int8Array; col: Uint8Array;
  /** u along the wall, v above the ground, wall length, wall height, in centimetres. */
  uv: Int16Array;
  /** style and height of the ground floor (16 times its number of 0.15 m), wall flags, storeys (on trim: what it is made of, see STUFF), seed. */
  inf: Uint8Array;
  /** window and head, colours of trim, frame and cornice, marks (look.ts), and where the door is (0 to 255 along the wall) or which sign a shop has. */
  lk: Uint8Array;
  idx: Uint16Array | Uint32Array;
  /** How much of the index is walls and roofs. Cornices, crests and awnings come after that, and are left out far away. */
  shell: number;
}

/** Height that flat roofs' outer walls rise above the roof surface. */
export const PARAPET: Record<number, number> = {
  [STYLE.BRICK]: 0.5, [STYLE.GREYSTONE]: 0.55, [STYLE.COURTYARD]: 0.55, [STYLE.STORE]: 0.7, [STYLE.MODERN]: 0.45, [STYLE.INDUSTRIAL]: 0.5,
  [STYLE.BIGBOX]: 0.6, [STYLE.CIVIC]: 0.6, [STYLE.TOWER_OLD]: 1, [STYLE.TOWER_CONCRETE]: 1, [STYLE.TOWER_GLASS]: 1, [STYLE.DECK]: 1, [STYLE.CHURCH]: 0.3,
};
/** Bits in the second info byte: wall kind (0 party, 1 side, 2 front, 3 rear), entrance, shop, ground floor, bay, trim, roof. */
const SHOP = 8, GROUND = 16, BAY = 32, TRIM = 64, ROOF = 128;
/** What a piece of trim is made of: paint or stone, striped cloth, slate, the brick of the wall, a signboard, a window, plain cloth. */
const STUFF = { PLAIN: 0, STRIPES: 1, SLATE: 2, BRICK: 3, SIGN: 4, WINDOW: 5, CLOTH: 6 } as const;
/** Bit in the wall flags of the map data, set by the worker: something hand-made hangs on this wall, so nothing may stick out of it. */
export const PLAIN = 8;
const CLOTH = [[122, 36, 32], [34, 72, 52], [30, 46, 78], [52, 50, 48], [140, 108, 50], [92, 40, 52], [58, 84, 92]], SLATE = [[74, 76, 82], [66, 62, 66], [84, 78, 72], [92, 60, 50]];
const rgb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

/** Does an upper part of the house go on in the plane of this wall? Then the edge of the roof is up there and not here. */
export function goesOn(a: Pack['a'], b: number, q: number, ax: number, az: number, bx: number, bz: number) {
  const { bp0, pr0, rv0, vxy, pz0, pz1 } = a;
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
  let sum = 0;
  for (let p = bp0[b]; p < bp0[b + 1]; p++) {
    if (p === q || pz1[p] < pz1[q] + 100 || pz0[p] > pz1[q] + 60) continue;
    for (let s = rv0[pr0[p]], e = rv0[pr0[p] + 1], i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, cx = vxy[i * 2] * 0.01 - ax, cz = vxy[i * 2 + 1] * 0.01 - az, ex = vxy[j * 2] * 0.01 - ax, ez = vxy[j * 2 + 1] * 0.01 - az;
      if (Math.abs(cx * dz - cz * dx) > 0.35 * L || Math.abs(ex * dz - ez * dx) > 0.35 * L) continue;
      sum += Math.max(0, Math.min(1, (ex * dx + ez * dz) / (L * L)) - Math.max(0, (cx * dx + cz * dz) / (L * L)));
    }
  }
  return sum > 0.3;
}

export function buildFacades(p: Pack): FacadeGeo {
  const a = p.a;
  const { bp0, pr0, rv0, vxy, vf, pz0, pz1, bstyle, bseed, bflag, bfl, bgmed, bbase } = a, cls = a.cls as Uint8Array | undefined;
  const nb = bstyle.length;
  const pos = f32(nb * 700), nrm = i8(nb * 900), col = u8(nb * 900), uv = f32(nb * 900), inf = u8(nb * 900), lk = u8(nb * 900), idx = u32(nb * 300), fine = u32(nb * 200);
  let v = 0;
  /** What the building at hand says about itself: style byte and look bytes of every vertex. */
  let sb = 0, l0 = 0, l1 = 0, l2 = 0;
  const vert = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number[], u: number, h: number, L: number, H: number, fl: number, lv: number, sd: number, w = 0) => {
    pos.push(x, y, z);
    nrm.push(nx * 127, ny * 127, nz * 127, 0);
    col.push(c[0], c[1], c[2], 255);
    uv.push(u, h, L, H);
    inf.push(sb, fl, lv, sd);
    lk.push(l0, l1, l2, w);
    return v++;
  };
  /** Kind of ground at a point in metres from the middle of the chunk. */
  const under = (x: number, z: number) => cls?.[Math.min(511, Math.max(0, Math.floor((z + 128) * 2))) * 512 + Math.min(511, Math.max(0, Math.floor((x + 128) * 2)))] ?? 0;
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
    const st = bstyle[b], sd = bseed[b], s8 = sd & 255, shop = !!(bflag[b] & 1), g = bgmed[b] * 0.01, base = Math.min(bbase[b] * 0.01, g) - 0.5, K = lookOf(a, b);
    const front = buildingColor(st, a.btone?.[b] ?? sd, K.row, sd), side = sideColor(st, sd, front), back = side.map((v) => v * 0.8);
    const trim = rgb(TRIMS[K.trim]), metal = rgb(METALS[K.metal]);
    sb = st + 16 * Math.round(K.b0 / 0.15); l0 = K.win + K.head * 8; l1 = K.trim + K.frame * 8 + K.metal * 64; l2 = K.mark;
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const ground = q === bp0[b] || pz0[q] <= bgmed[b] + 40, roof = roofParams(a, q), top = roofColor(st, sd, !!roof);
      const lo = ground ? base : pz0[q] * 0.01, hi = pz1[q] * 0.01, canopy = st === STYLE.CANOPY, y0 = canopy ? hi - 0.5 : lo, o = ground ? g : lo;
      // Under a pitched roof the windows end at the lowest eave, or the roof would cut through them.
      const eave = roof ? eaveOf(a, q, roof) : hi;
      const para = roof ? 0 : PARAPET[st] ?? 0, tall = eave - o + para, levels = Math.min(255, storeys(K, shop && ground, bfl[b], tall)), fh = floorH(K, shop && ground, levels, tall);
      const flat: number[] = [], holes: number[] = [];
      let to = idx;
      /** One wall quad with its own coordinates. */
      const wall = (ax: number, az: number, bx: number, bz: number, u0: number, u1: number, L: number, yb: number, ha: number, hb: number, H: number, f: number, c: number[], w8 = 0, lv = levels) => {
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        const w = vert(ax, yb, az, nx, 0, nz, c, u0, yb - o, L, H, f, lv, s8, w8);
        vert(bx, yb, bz, nx, 0, nz, c, u1, yb - o, L, H, f, lv, s8, w8);
        vert(bx, hb, bz, nx, 0, nz, c, u1, hb - o, L, H, f, lv, s8, w8);
        vert(ax, ha, az, nx, 0, nz, c, u0, ha - o, L, H, f, lv, s8, w8);
        to.push(w, w + 1, w + 2, w, w + 2, w + 3);
      };
      /** A piece of trim: four corners counter-clockwise from outside, with coordinates from 0 to its own width and height. */
      const piece = (A: number[], B: number[], C: number[], D: number[], c: number[], stuff = 0, w8 = 0, W = 1, H = 1) => {
        const ux = C[0] - A[0], uy = C[1] - A[1], uz = C[2] - A[2], wx = D[0] - B[0], wy = D[1] - B[1], wz = D[2] - B[2];
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        const w = vert(A[0], A[1], A[2], nx, ny, nz, c, 0, 0, W, H, TRIM, stuff, s8, w8);
        vert(B[0], B[1], B[2], nx, ny, nz, c, W, 0, W, H, TRIM, stuff, s8, w8); vert(C[0], C[1], C[2], nx, ny, nz, c, W, H, W, H, TRIM, stuff, s8, w8); vert(D[0], D[1], D[2], nx, ny, nz, c, 0, H, W, H, TRIM, stuff, s8, w8);
        to.push(w, w + 1, w + 2, w, w + 2, w + 3);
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
          const f = (vf[i] & 7) | (shop && ground ? SHOP : 0) | (ground ? GROUND : 0), kind = f & 3, c = kind === 2 ? front : side, plain = !!(vf[i] & PLAIN);
          const hid = ground || canopy ? [] : covered(b, q, ax, az, bx, bz), up = PARAPET[st] ?? 0;
          const foot = (t: number) => { for (let k = 0; k < hid.length; k += 2) if (t > hid[k] && t < hid[k + 1]) return y0 + up; return y0; };
          const ux = dx / L, uz = dz / L, nx = -uz, nz = ux, up1 = kind === 2 && !canopy && r === pr0[q], on = !canopy && bp0[b + 1] - bp0[b] > 1 && goesOn(a, b, q, ax, az, bx, bz), home = up1 && (ground || hid.length > 0);
          /** A point along this wall, so far out of it and so high. */
          const P = (t: number, d: number, y: number) => [ax + ux * t + nx * d, y, az + uz * t + nz * d];
          const F = frontOf(on || plain || roof ? { ...K, bay: 0 } : K, L, levels, shop, home && !!(vf[i] & 4) && !shop), door = Math.round((F.door / L) * 255), sign = signOf(K.trade, sd);
          const bay = home && ground && !plain && !roof && !on ? F.bay : null;
          // No edge where the wall goes on above or ends under a pitched roof. On other sides than the front, 1 says so.
          l2 = on || roof ? (K.mark & ~3) | (kind === 2 ? 0 : 1) : kind === 2 ? K.mark : K.mark & ~3;
          if (roof) {
            const ts = [...wallCuts(roof, ax, az, bx, bz), ...hid].sort((m, n) => m - n), H = eave - o;
            for (let k = 0; k + 1 < ts.length; k++) {
              if (ts[k + 1] - ts[k] < 1e-4) continue;
              const x0 = ax + dx * ts[k], z0 = az + dz * ts[k], x1 = ax + dx * ts[k + 1], z1 = az + dz * ts[k + 1];
              const yb = foot((ts[k] + ts[k + 1]) / 2), h0 = roofY(roof, x0, z0), h1 = roofY(roof, x1, z1);
              wall(x0, z0, x1, z1, L * ts[k], L * ts[k + 1], L, yb, Math.max(yb, h0), Math.max(yb, h1), H, f, c, kind === 2 && shop ? sign : door);
              // The roof reaches a little way over the front, with a board along its edge.
              if (kind === 2 && !plain && st !== STYLE.GARAGE && L > 3) {
                to = fine;
                const m = L * ts[k], n = L * ts[k + 1], d = 0.3, t = 0.05, w = 0.24, tc = st === STYLE.FRAME ? trim : metal;
                piece(P(m, d, h0 - w), P(n, d, h1 - w), P(n, d, h1 + t), P(m, d, h0 + t), tc);
                piece(P(m, d, h0 + t), P(n, d, h1 + t), P(n, 0, h1 + t), P(m, 0, h0 + t), top, STUFF.SLATE, 0, n - m, d);
                piece(P(n, d, h1 - w), P(m, d, h0 - w), P(m, 0, h0 - w), P(n, 0, h1 - w), tc);
                to = idx;
              }
            }
            // A window or two of its own in the gable, where there is room for it.
            const peak = ts.reduce((m, t) => (roofY(roof, ax + dx * t, az + dz * t) > roofY(roof, ax + dx * m, az + dz * m) ? t : m), 0), y1 = roofY(roof, ax + dx * peak, az + dz * peak);
            if (kind >= 2 && st !== STYLE.GARAGE && st !== STYLE.CHURCH && peak * L > 1.6 && (1 - peak) * L > 1.6) {
              const w = 0.46, h = 1.35, under = (t: number) => roofY(roof, ax + dx * t, az + dz * t), low = Math.max(eave - 0.35, y1 - 3.4), two = under(peak - 1.35 / L) - 0.45 > low + h && under(peak + 1.35 / L) - 0.45 > low + h;
              if (Math.min(under(peak - (w + 0.15) / L), under(peak + (w + 0.15) / L)) - 0.3 > low + h) for (const m of two ? [-0.68, 0.68] : [0]) {
                const mid = peak * L + m;
                piece(P(mid - w - 0.1, 0.05, low - 0.12), P(mid + w + 0.1, 0.05, low - 0.12), P(mid + w + 0.1, 0.05, low + h + 0.14), P(mid - w - 0.1, 0.05, low + h + 0.14), trim, STUFF.WINDOW, 0, 2 * w + 0.2, h + 0.26);
              }
            }
            continue;
          }
          const hw = hi + para, H = hw - o;
          if (bay) {
            // The bay takes the place of the wall behind it, so that no window is cut in half.
            const { u, w, d: D } = bay, u0 = u - w / 2, u1 = u + w / 2, square = bay.kind === 2, in1 = square ? 0.02 : Math.min(0.85, w * 0.28), out = under(ax + ux * u + nx * (D + 0.25), az + uz * u + nz * (D + 0.25));
            const over = shop ? SHOP_H + 0.05 : out >= 1 && out <= 7 ? K.b0 + fh - 0.12 : 0, y2 = over ? o + over : y0, high = K.top === TOP.METAL || K.top === TOP.STONE, t1 = high ? hw : hw - 0.55;
            const end = (m: number, n: number, dr: boolean) => { if (n - m > 0.02) wall(...(P(m, 0, 0).filter((_, k) => k !== 1) as [number, number]), ...(P(n, 0, 0).filter((_, k) => k !== 1) as [number, number]), 0, n - m, n - m, y2, hw, hw, H, dr ? f : f & ~4, c, dr ? Math.round(((F.door - m) / (n - m)) * 255) : 0); };
            if (over) wall(ax, az, bx, bz, 0, L, L, y0, y2, y2, H, f, c, shop ? sign : door);
            const has = (m: number, n: number) => !!(f & 4) && !over && F.door > m && F.door < n;
            end(0, u0, has(0, u0)); end(u1, L, has(u1, L));
            const R = [P(u0, 0, 0), P(u0 + in1, D, 0), P(u1 - in1, D, 0), P(u1, 0, 0)], tin = shop && dice(K.row, 60) < 0.45 ? metal : front;
            for (let k = 0; k < 3; k++) { const m = R[k], n = R[k + 1], l = Math.hypot(n[0] - m[0], n[2] - m[2]); wall(m[0], m[2], n[0], n[2], 0, l, l, y2, t1, t1, H, 2 | (over ? 0 : GROUND) | (shop ? SHOP : 0) | BAY, tin); }
            const lid = (y: number, ny: number, cc: number[]) => { const Q = R.map((m) => [m[0], y, m[2]]); if (ny > 0) piece(Q[1], Q[2], Q[3], Q[0], cc); else piece(Q[2], Q[1], Q[0], Q[3], cc); };
            if (over) lid(y2, -1, trim);
            if (bay.kind === 3) { // a pointed roof over the bay, a little wider than it
              to = fine;
              const y = t1 + 0.05, W = [P(u0 - 0.15, -0.3, y), P(u0 + in1 - 0.1, D + 0.2, y), P(u1 - in1 + 0.1, D + 0.2, y), P(u1 + 0.15, -0.3, y)], A = P(u, 0.1, y + 1.7), sl = SLATE[K.row % 4];
              for (let k = 0; k < 4; k++) piece(W[k], W[(k + 1) % 4], A, A, sl, STUFF.SLATE, 0, 2, 2);
              piece(W[2], W[1], W[0], W[3], metal);
              to = idx;
              lid(t1, 1, trim);
            } else if (!high) lid(t1, 1, trim);
            if (!high) { const m = P(u0, 0, 0), n = P(u1, 0, 0); wall(m[0], m[2], n[0], n[2], u0, u1, L, t1, hw, hw, H, TRIM, front, 0, STUFF.BRICK); }
            else lid(hw, 1, top);
          } else {
            const ts = [0, ...hid.filter((t) => t > 0.001 && t < 0.999), 1];
            for (let k = 0; k + 1 < ts.length; k++) wall(ax + dx * ts[k], az + dz * ts[k], ax + dx * ts[k + 1], az + dz * ts[k + 1], L * ts[k], L * ts[k + 1], L, foot((ts[k] + ts[k + 1]) / 2), hw, hw, H, f, c, kind === 2 && shop ? sign : door);
          }
          // The parapet as one sees it from the roof and from the air. It stands a hand inside the edge: a neighbor's wall may stand on the edge itself.
          if (para && hi - lo > 0.3) { const mx = (dz / L) * 0.21, mz = (-dx / L) * 0.21; wall(bx + mx, bz + mz, ax + mx, az + mz, 0, L, L, hi, hw, hw, 1, TRIM, back, 0, STUFF.PLAIN); if (kind && L > 3) piece([ax, hw, az], [bx, hw, bz], [bx + mx, hw, bz + mz], [ax + mx, hw, az + mz], K.mark & MARK.OLD && kind !== 2 ? [138, 84, 64] : trim); }
          if (!home || st === STYLE.GARAGE || st === STYLE.DECK) continue;
          to = fine;
          if (!on) {
          // Where the front goes round a corner, its cornice does too.
          const more = (m: number, n: number, x: number, z: number) => { const ex = vxy[n * 2] * 0.01 - vxy[m * 2] * 0.01, ez = vxy[n * 2 + 1] * 0.01 - vxy[m * 2 + 1] * 0.01, l = Math.hypot(ex, ez) || 1; return (vf[m] & 3) === 2 && Math.abs((ex * x + ez * z) / l) < 0.4 ? 1 : 0; };
          const prev = i > s ? i - 1 : e - 1, next = j + 1 < e ? j + 1 : s, c0 = more(prev, i, ux, uz), c1 = more(j, next, ux, uz);
          if (L > 2.2 && (K.top === TOP.METAL || K.top === TOP.STONE)) {
            const big = st === STYLE.TOWER_OLD || st === STYLE.CIVIC, d = big ? 0.75 : K.top === TOP.METAL ? 0.46 : 0.3, t = hw + (K.top === TOP.METAL ? 0.12 : 0.06), m = t - (big ? 0.5 : 0.26), n = m - (K.top === TOP.METAL ? 0.3 : 0.14), cc = K.top === TOP.METAL ? metal : trim;
            const line: [number, number][] = [[-c0 * d, 0]];
            if (bay) { const { u, w, d: D } = bay, in1 = bay.kind === 2 ? 0.02 : Math.min(0.85, w * 0.28); line.push([u - w / 2, 0], [u - w / 2 + in1, D], [u + w / 2 - in1, D], [u + w / 2, 0]); }
            line.push([L + c1 * d, 0]);
            for (let k = 0; k + 1 < line.length; k++) {
              const [m0, d0] = line[k], [m1, d1] = line[k + 1], s0 = bay ? [0, -0.3, -0.3, 0.3, 0.3, 0][k] * d : 0, s1 = bay ? [0, -0.3, -0.3, 0.3, 0.3, 0][k + 1] * d : 0;
              const A = P(m0 + s0, d0 + d, m), B = P(m1 + s1, d1 + d, m), up = (V: number[], y: number) => [V[0], y, V[2]];
              piece(A, B, up(B, t), up(A, t), cc);
              piece(up(A, t), up(B, t), P(m1, d1 - 0.22, t), P(m0, d0 - 0.22, t), cc);
              piece(B, A, P(m0, d0 + 0.02, n), P(m1, d1 + 0.02, n), cc.map((v) => v * 0.8));
              if (!k) piece(P(m0, -0.2, m), A, up(A, t), P(m0, -0.2, t), cc);
              if (k + 2 === line.length) piece(B, P(m1, -0.2, m), P(m1, -0.2, t), up(B, t), cc);
            }
          }
          if (L > 4.4 && !plain && !c0 && !c1 && L < 30 && ground) {
            // Crests over the middle of the front: steps, a low arch or a small gable, capped with stone.
            const m = L / 2, w = Math.min(L * 0.36, 3.2), lift = K.top === TOP.STEP ? 0.55 : 0.75;
            const line: [number, number][] | null = K.top === TOP.STEP ? [[m - w, 0], [m - w, lift * 0.5], [m - w * 0.55, lift * 0.5], [m - w * 0.55, lift], [m + w * 0.55, lift], [m + w * 0.55, lift * 0.5], [m + w, lift * 0.5], [m + w, 0]]
              : K.top === TOP.CURVE ? [-1, -0.6, -0.2, 0.2, 0.6, 1].map((q) => [m + w * 0.8 * q, lift * Math.sqrt(1 - q * q * 0.98)] as [number, number]) : K.top === TOP.GABLE ? [[m - w * 0.9, 0], [m, lift * 1.25], [m + w * 0.9, 0]] : null;
            if (line) for (let k = 0; k + 1 < line.length; k++) {
              const [m0, h0] = line[k], [m1, h1] = line[k + 1], lip = 0.05;
              if (m1 - m0 > 0.01) {
                const A = P(m0, 0, 0), B = P(m1, 0, 0), C = P(m1, -0.21, 0), D = P(m0, -0.21, 0);
                wall(A[0], A[2], B[0], B[2], m0, m1, L, hw, hw + h0, hw + h1, H, TRIM, front, 0, STUFF.BRICK); wall(C[0], C[2], D[0], D[2], m0, m1, L, hw, hw + h1, hw + h0, 1, TRIM, back, 0, STUFF.PLAIN);
                piece(P(m0, lip, hw + h0 - 0.1), P(m1, lip, hw + h1 - 0.1), P(m1, lip, hw + h1 + 0.04), P(m0, lip, hw + h0 + 0.04), trim); piece(P(m0, lip, hw + h0 + 0.04), P(m1, lip, hw + h1 + 0.04), P(m1, -0.24, hw + h1 + 0.04), P(m0, -0.24, hw + h0 + 0.04), trim);
              } else { const A = P(m0, h1 > h0 ? -0.21 : 0, hw + Math.min(h0, h1)), B = P(m0, h1 > h0 ? 0 : -0.21, hw + Math.min(h0, h1)), y = hw + Math.max(h0, h1); piece(A, B, [B[0], y, B[2]], [A[0], y, A[2]], trim); }
            }
          }
          if (K.top === TOP.MANSARD && L > 4 && !plain) {
            const sl = SLATE[K.row % 4], y = hw + 0.05, y2 = y + 1.9, d = 0.7, A = P(0, 0.12, y), B = P(L, 0.12, y), C = P(L, -d, y2), D = P(0, -d, y2), E = P(L, -d - 1.6, y2), G = P(0, -d - 1.6, y2);
            piece(A, B, C, D, sl, STUFF.SLATE, 0, L, 2); piece(D, C, E, G, top); piece(E, C, P(L, 0.12, y), P(L, -d - 1.6, y), side); piece(D, G, P(0, -d - 1.6, y), P(0, 0.12, y), side); piece(P(L, -d - 1.6, y), P(0, -d - 1.6, y), G, E, side);
            piece(P(0, 0.2, y - 0.25), P(L, 0.2, y - 0.25), P(L, 0.2, y + 0.1), P(0, 0.2, y + 0.1), metal); piece(P(0, 0.2, y + 0.1), P(L, 0.2, y + 0.1), P(L, 0, y + 0.1), P(0, 0, y + 0.1), metal); piece(P(L, 0.2, y - 0.25), P(0, 0.2, y - 0.25), P(0, 0, y - 0.25), P(L, 0, y - 0.25), metal);
            for (const m of L > 7 ? [L * 0.28, L * 0.72] : [L / 2]) {
              const w = 0.6, y3 = y + 1.45, q = y + 0.15, F0 = P(m - w, 0.06, q), F1 = P(m + w, 0.06, q), F2 = P(m + w, 0.06, y3), F3 = P(m - w, 0.06, y3), T = P(m, 0.12, y3 + 0.45), Z = P(m, -1, y3 + 0.45);
              piece(F0, F1, F2, F3, trim, STUFF.WINDOW, 0, 1.2, 1.3); piece(F3, F2, T, T, trim); piece(F1, P(m + w, -1, q), P(m + w, -1, y3), F2, sl); piece(P(m - w, -1, q), F0, F3, P(m - w, -1, y3), sl);
              piece(P(m + w + 0.1, 0.12, y3 - 0.05), P(m + w + 0.1, -1, y3 - 0.05), Z, T, sl, STUFF.SLATE, 0, 1, 1); piece(P(m - w - 0.1, -1, y3 - 0.05), P(m - w - 0.1, 0.12, y3 - 0.05), T, Z, sl, STUFF.SLATE, 0, 1, 1);
            }
          }
          }
          if (shop && ground && L > 2.6 && !plain) {
            // Awnings and signs that hang out over the sidewalk, never over the roadway. The stretches are those of the shader.
            const m = Math.max(1, Math.floor(L / 6.5)), sw = L / m;
            for (let k = 0; k < m; k++) {
              const mid = (k + 0.5) * sw, z = P(mid, 1.5, 0), w = under(z[0], z[2]), roll = dice(sd, 40 + k);
              if (w >= 1 && w <= 4) continue;
              if (roll < 0.42) {
                const t = CLOTH[Math.floor(dice(sd, 50 + k) * CLOTH.length)], u0 = k * sw + 0.32, u1 = (k + 1) * sw - 0.32, d = 1.15, y = o + 3.12, z = y - 0.62, stuff = dice(sd, 60 + k) < 0.35 ? STUFF.STRIPES : STUFF.CLOTH, W = u1 - u0;
                piece(P(u0, d, z), P(u1, d, z), P(u1, 0.02, y), P(u0, 0.02, y), t, stuff, 0, W, 1); piece(P(u0, d, z - 0.24), P(u1, d, z - 0.24), P(u1, d, z), P(u0, d, z), t, stuff, 0, W, 0.24);
                piece(P(u1, d, z), P(u0, d, z), P(u0, 0.02, y - 0.05), P(u1, 0.02, y - 0.05), t.map((q) => 40 + q * 0.75), STUFF.CLOTH); const A = P(u0, 0.02, y), B = P(u1, 0.02, y);
                piece(P(u0, 0.02, z), P(u0, d, z), A, A, t, STUFF.CLOTH); piece(P(u1, d, z), P(u1, 0.02, z), B, B, t, STUFF.CLOTH);
              } else if (roll > 0.74) {
                const u = k * sw + 0.34, y = o + 3.3, h = 0.62, w = 0.95, t = 0.05, cc = CLOTH[Math.floor(dice(sd, 50 + k) * CLOTH.length)], q = signOf(k ? 0 : K.trade, sd + k * 37);
                piece(P(u - t, 0.12, y), P(u - t, 0.12 + w, y), P(u - t, 0.12 + w, y + h), P(u - t, 0.12, y + h), cc, STUFF.SIGN, q, w, h); piece(P(u + t, 0.12 + w, y), P(u + t, 0.12, y), P(u + t, 0.12, y + h), P(u + t, 0.12 + w, y + h), cc, STUFF.SIGN, q, w, h);
                piece(P(u - t, 0.12 + w, y), P(u + t, 0.12 + w, y), P(u + t, 0.12 + w, y + h), P(u - t, 0.12 + w, y + h), metal); piece(P(u + t, 0.02, y), P(u - t, 0.02, y), P(u - t, 0.12 + w, y), P(u + t, 0.12 + w, y), metal);
              }
            }
          }
          to = idx;
        }
      }
      const cap = (ring: number[], y: number, ny: number, c: number[], f: number, hs: number[] = [], lv = levels) => {
        const t = earcut(ring, hs), k = v;
        for (let i = 0; i < ring.length; i += 2) vert(ring[i], y, ring[i + 1], 0, ny, 0, c, ring[i], ring[i + 1], 0, 0, f, lv, s8);
        if (ny > 0) capIndices(ring, t, k, idx);
        else for (let i = 0; i < t.length; i += 3) {
          const [m, n, o2] = [t[i], t[i + 1], t[i + 2]], cr = (ring[n * 2] - ring[m * 2]) * (ring[o2 * 2 + 1] - ring[m * 2 + 1]) - (ring[o2 * 2] - ring[m * 2]) * (ring[n * 2 + 1] - ring[m * 2 + 1]);
          if (cr < 0) idx.push(k + m, k + o2, k + n); else idx.push(k + m, k + n, k + o2);
        }
      };
      if (!roof) {
        cap(flat, hi, 1, top, ROOF, holes);
        if (canopy) cap(flat, y0, -1, top.map((q) => q * 0.6), TRIM, holes, 0);
        continue;
      }
      for (const { ring, n, tn, dn } of roofPlanes(holes.length ? flat.slice(0, holes[0] * 2) : flat, roof)) {
        const t = earcut(ring), k = v;
        for (let i = 0; i < ring.length; i += 2) { const x = ring[i], z = ring[i + 1]; vert(x, roofY(roof, x, z) + 0.02, z, n[0], n[1], n[2], top, tn[0] * x + tn[1] * z, dn[0] * x + dn[1] * z, 0, 1, ROOF, levels, s8); }
        capIndices(ring, t, k, idx);
      }
    }
  }
  const F = uv.done(), I = new Int16Array(F.length), shell = idx.n;
  for (let i = 0; i < I.length; i++) I[i] = Math.max(-32767, Math.min(32767, Math.round(F[i] * 100)));
  const all = new Uint32Array(shell + fine.n);
  all.set(idx.done() as Uint32Array); all.set(fine.done() as Uint32Array, shell);
  return { pos: pos.done() as Float32Array, nrm: nrm.done() as Int8Array, col: col.done() as Uint8Array, uv: I, inf: inf.done() as Uint8Array, lk: lk.done() as Uint8Array, idx: packIndex(all, v), shell };
}
