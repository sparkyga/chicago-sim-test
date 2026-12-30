import type { Pack } from '../format';
import { C, CURB_H, RAISE, isWater } from '../classes';
import type { GroundGeo, HeightGrid } from './ground';
import { f32, i8, packIndex, u32, u8 } from './mesh';

/** Snow with a thickness: a blanket over everything soft, cut open where somebody shovels, and the banks a plow leaves along the curbs. It is
 *  a mesh of its own that is only drawn when snow lies. `sn`: how much of the depth a point rises, how high a bank is there (255 = BANK metres),
 *  and what it is: 0 the top of a lawn, 1 a side, 2 a bank. */
export interface DriftGeo { pos: Float32Array; nrm: Int8Array; sn: Uint8Array; idx: Uint16Array | Uint32Array }
/** Height of the highest bank in metres. */
export const BANK = 0.5;
/** Four corners [x, z] of something that is kept clear, such as a front walk, in chunk metres. The two long sides come first and third. */
export type Clear = [number, number][];

const SOFT = new Uint8Array(256), OPEN = new Uint8Array(256), ROAD = new Uint8Array(256);
for (const c of [C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.DIRT, C.PITCH]) SOFT[c] = 1;
for (const c of [C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT, C.STEPS]) OPEN[c] = 1;
for (const c of [C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]) ROAD[c] = 1;
export const isSoft = (c: number) => SOFT[c] === 1;

type P3 = [number, number, number];
const dice = (x: number, z: number) => { const v = Math.sin(Math.round(x * 4) * 12.9898 + Math.round(z * 4) * 78.233) * 43758.5453; return v - Math.floor(v); };

/** `clear` are the walks of front gardens, `swept` convex outlines of any number of corners where somebody keeps the ground free of snow. */
export function buildDrift(p: Pack, size: number, H: HeightGrid, G: GroundGeo, walks: Clear[], swept: Clear[] = []): DriftGeo | null {
  const clear = [...walks, ...swept];
  const base = G.pos, a = p.a, gxy = a.gxy as Uint16Array, gk = a.gk as Uint8Array, gi = a.gi, sk = a.sk as Uint16Array, cls = a.cls as Uint8Array | undefined, q = size / 65535;
  if (!cls) return null;
  const pos = f32(24576), nrm = i8(32768), sn = u8(32768), idx = u32(32768);
  const kind = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? -1 : cls[((z * 2) | 0) * 512 + ((x * 2) | 0)]);
  const put = (x: number, y: number, z: number, n: P3, up: number, bank: number, what: number) => { const v = pos.n / 3; pos.push3(x, y, z); nrm.push4(n[0] * 127, n[1] * 127, n[2] * 127, 0); sn.push4(up * 255, (bank / BANK) * 255, what, 0); return v; };
  const tip = (x: number, z: number): P3 => { const u = (H.at(x + 1.5, z) - H.at(x - 1.5, z)) / 3, v = (H.at(x, z + 1.5) - H.at(x, z - 1.5)) / 3, l = Math.hypot(u, 1, v); return [-u / l, 1 / l, -v / l]; };

  // The top: the same triangles as the lawns. What is kept clear is cut out of them.
  const boxes = clear.map((r) => [Math.min(...r.map((c) => c[0])), Math.max(...r.map((c) => c[0])), Math.min(...r.map((c) => c[1])), Math.max(...r.map((c) => c[1]))]);
  const cells = new Map<number, number[]>();
  boxes.forEach((b, i) => { for (let u = Math.floor(b[0] / 8); u <= Math.floor(b[1] / 8); u++) for (let v = Math.floor(b[2] / 8); v <= Math.floor(b[3] / 8); v++) { const k = v * 1000 + u, c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]); } });
  /** Which of them touch the box around some points. */
  const near = (x0: number, x1: number, z0: number, z1: number) => {
    if (!cells.size) return null;
    let cut: Set<number> | null = null;
    for (let u = Math.floor(x0 / 8); u <= Math.floor(x1 / 8); u++) for (let w = Math.floor(z0 / 8); w <= Math.floor(z1 / 8); w++) for (const i of cells.get(w * 1000 + u) ?? []) { const b = boxes[i]; if (b[0] <= x1 && b[1] >= x0 && b[2] <= z1 && b[3] >= z0) (cut ??= new Set()).add(i); }
    return cut;
  };
  const top = new Int32Array(gk.length).fill(-1), spot = new Int32Array(gk.length), seen = new Map<number, number>(), sides = new Map<number, [number, number, number]>();
  const at = (i: number) => (top[i] >= 0 ? top[i] : (top[i] = put(base[i * 3], base[i * 3 + 1], base[i * 3 + 2], [G.nrm[i * 4] / 127, G.nrm[i * 4 + 1] / 127, G.nrm[i * 4 + 2] / 127], 1, 0, 0)));
  for (let i = 0; i < gk.length; i++) if (SOFT[gk[i]]) { const k = gxy[i * 2] * 65536 + gxy[i * 2 + 1]; let s = seen.get(k); if (s === undefined) seen.set(k, (s = seen.size)); spot[i] = s; }
  /** An edge that two triangles share is no side. `r`: the third corner. */
  const side = (m: number, n: number, r: number) => { const a = spot[m], b = spot[n], k = a < b ? a * 262144 + b : b * 262144 + a; if (!sides.delete(k)) sides.set(k, [m, n, r]); };
  for (let t = 0; t < gi.length; t += 3) {
    const A = gi[t], B = gi[t + 1], C_ = gi[t + 2];
    if (!SOFT[gk[A]]) continue;
    side(A, B, C_); side(B, C_, A); side(C_, A, B);
    const cut = near(Math.min(base[A * 3], base[B * 3], base[C_ * 3]), Math.max(base[A * 3], base[B * 3], base[C_ * 3]), Math.min(base[A * 3 + 2], base[B * 3 + 2], base[C_ * 3 + 2]), Math.max(base[A * 3 + 2], base[B * 3 + 2], base[C_ * 3 + 2]));
    if (!cut) { const a = at(A), b = at(B); idx.push3(a, b, at(C_)); continue; }
    let left: P3[][] = [[A, B, C_].map((i) => [base[i * 3], base[i * 3 + 1], base[i * 3 + 2]] as P3)];
    for (const i of cut) left = left.flatMap((s) => without(s, clear[i]));
    for (const s of left) { const o = s.map((c) => put(c[0], c[1], c[2], tip(c[0], c[2]), 1, 0, 0)); for (let i = 1; i + 1 < o.length; i++) idx.push3(o[0], o[i], o[i + 1]); }
  }

  // The sides: wherever the lawn ends at something that is walked, driven or water, but not along walls.
  const wall = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, nx: number, nz: number) => {
    const n: P3 = [nx * 0.62, 0.78, nz * 0.62], o = put(ax, ay - 0.03, az, n, 0, 0, 1); put(bx, by - 0.03, bz, n, 0, 0, 1); put(bx, by, bz, n, 1, 0, 1); put(ax, ay, az, n, 1, 0, 1);
    if ((bx - ax) * nz - (bz - az) * nx > 0) { idx.push3(o, o + 1, o + 2); idx.push3(o, o + 2, o + 3); } else { idx.push3(o, o + 2, o + 1); idx.push3(o, o + 3, o + 2); }
  };
  for (const [m, n, r] of sides.values()) {
    const ax = base[m * 3], az = base[m * 3 + 2], bx = base[n * 3], bz = base[n * 3 + 2], l = Math.hypot(bx - ax, bz - az);
    if (l < 0.02 || (gxy[m * 2] === gxy[n * 2] && (gxy[m * 2] === 0 || gxy[m * 2] === 65535)) || (gxy[m * 2 + 1] === gxy[n * 2 + 1] && (gxy[m * 2 + 1] === 0 || gxy[m * 2 + 1] === 65535))) continue;
    let nx = (bz - az) / l, nz = -(bx - ax) / l;
    if ((base[r * 3] - ax) * nx + (base[r * 3 + 2] - az) * nz > 0) { nx = -nx; nz = -nz; }
    const c = kind((ax + bx) / 2 + nx * 0.35, (az + bz) / 2 + nz * 0.35);
    if (c === C.BUILDING || c < 0 || SOFT[c]) continue;
    // Where a walk comes out there is no side.
    let runs: [number, number][] = [[0, 1]];
    for (const i of near(Math.min(ax, bx), Math.max(ax, bx), Math.min(az, bz), Math.max(az, bz)) ?? []) { const [s, t] = within(clear[i], ax, az, bx, bz); if (t > s) runs = runs.flatMap(([u, v]) => ([[u, Math.min(v, s)], [Math.max(u, t), v]] as [number, number][]).filter(([e, f]) => f - e > 1e-3)); }
    const ya = base[m * 3 + 1], yb = base[n * 3 + 1];
    for (const [s, t] of runs) wall(ax + (bx - ax) * s, ya + (yb - ya) * s, az + (bz - az) * s, ax + (bx - ax) * t, ya + (yb - ya) * t, az + (bz - az) * t, nx, nz);
  }
  const ground = (x: number, z: number) => H.at(x, z) + CURB_H;
  for (const r of walks) for (const s of [0, 2]) {
    const [ax, az] = r[s], [bx, bz] = r[s + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 1.5)), mx = (r[0][0] + r[2][0]) / 2, mz = (r[0][1] + r[2][1]) / 2;
    let nx = (bz - az) / l, nz = -(bx - ax) / l;
    if ((mx - ax) * nx + (mz - az) * nz < 0) { nx = -nx; nz = -nz; } // toward the walk
    for (let i = 0; i < n; i++) { const e = (t: number): [number, number] => [ax + ((bx - ax) * t) / n, az + ((bz - az) * t) / n], [ux, uz] = e(i), [vx, vz] = e(i + 1); if (SOFT[kind((ux + vx) / 2 - nx * 0.4, (uz + vz) / 2 - nz * 0.4)]) wall(ux, ground(ux, uz) - 0.02, uz, vx, ground(vx, vz) - 0.02, vz, nx, nz); }
  }
  // Round what is swept there is a side everywhere, but not where the next swept piece begins.
  const has = (r: Clear, x: number, z: number) => r.reduce((on, [ax, az], i) => { const [bx, bz] = r[(i + 1) % r.length]; return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !on : on; }, false);
  for (const r of swept) { const cx = r.reduce((v, c) => v + c[0], 0) / r.length, cz = r.reduce((v, c) => v + c[1], 0) / r.length; r.forEach(([ax, az], s) => {
    const [bx, bz] = r[(s + 1) % r.length], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 1.5)); if (l < 0.02) return;
    let nx = (bz - az) / l, nz = -(bx - ax) / l; if ((cx - ax) * nx + (cz - az) * nz < 0) { nx = -nx; nz = -nz; }
    for (let i = 0; i < n; i++) { const ux = ax + ((bx - ax) * i) / n, uz = az + ((bz - az) * i) / n, vx = ax + ((bx - ax) * (i + 1)) / n, vz = az + ((bz - az) * (i + 1)) / n, x = (ux + vx) / 2 - nx * 0.12, z = (uz + vz) / 2 - nz * 0.12; if (SOFT[kind(x, z)] && !swept.some((o) => o !== r && has(o, x, z))) wall(ux, ground(ux, uz) - 0.02, uz, vx, ground(vx, vz) - 0.02, vz, nx, nz); }
  }); }

  // The banks: what the plow pushed against the curb, not in front of alleys and crosswalks.
  const ends = new Map<number, [number, number]>(), key = (x: number, z: number) => x * 65536 + z, runs: number[] = [];
  for (let s = 0; s < sk.length; s += 6) {
    if (isWater(sk[s + 5]) || !ROAD[sk[s + 5]] || OPEN[sk[s + 4]]) continue;
    const ax = sk[s] * q, az = sk[s + 1] * q, bx = sk[s + 2] * q, bz = sk[s + 3] * q, l = Math.hypot(bx - ax, bz - az);
    if (l < 0.05) continue;
    const nx = -(bz - az) / l, nz = (bx - ax) / l;
    runs.push(s);
    for (const k of [key(sk[s], sk[s + 1]), key(sk[s + 2], sk[s + 3])]) { const e = ends.get(k); if (e) { e[0] += nx * l; e[1] += nz * l; } else ends.set(k, [nx * l, nz * l]); }
  }
  /** Height of a bank at a spot: lumpy, and gone where people cross. */
  const high = (x: number, z: number, nx: number, nz: number) => {
    for (const d of [0.6, 1.4, 2.4]) for (const e of [-1.2, 0, 1.2]) { const c = kind(x + nx * d - nz * e, z + nz * d + nx * e); if (c === C.PAINT_WHITE && d < 2) return 0; }
    // At a corner, too, where most crossings have no paint: there the curb turns away, and the street lies on two sides.
    for (const e of [-3.4, 3.4]) if (ROAD[Math.max(0, kind(x - nx * 1.1 - nz * e, z - nz * 1.1 + nx * e))]) return 0.02;
    for (const e of [-1.6, 1.6]) if (OPEN[Math.max(0, kind(x - nx * 0.4 - nz * e, z - nz * 0.4 + nx * e))]) return 0.03;
    return 0.10 + 0.20 * dice(Math.round(x / 3.1), Math.round(z / 2.9)) + 0.09 * dice(x, z);
  };
  for (const s of runs) {
    const A: [number, number] = [sk[s] * q, sk[s + 1] * q], B: [number, number] = [sk[s + 2] * q, sk[s + 3] * q], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / 2.2)), na = ends.get(key(sk[s], sk[s + 1]))!, nb = ends.get(key(sk[s + 2], sk[s + 3]))!, u = (v: [number, number]) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }, m0 = u(na), m1 = u(nb), soft = SOFT[sk[s + 4]];
    let was: number[] | null = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, [nx, nz] = u([m0[0] * (1 - t) + m1[0] * t, m0[1] * (1 - t) + m1[1] * t]), h = high(x, z, nx, nz), r1 = 0.30 + 0.12 * dice(z, x), r2 = 0.95 + 0.35 * dice(x + 9, z), y = H.at(x, z);
      const lift = soft ? 1 : 0, now = [
        put(x - nx * 0.10, y + CURB_H - (soft ? 0 : 0.02), z - nz * 0.10, [-nx * 0.3, 0.95, -nz * 0.3], lift, soft ? 0 : 0, 2),
        put(x + nx * r1, y + 0.02, z + nz * r1, [nx * 0.2, 0.98, nz * 0.2], lift * 0.6, h + (soft ? 0.06 : 0.02), 2),
        put(x + nx * r2, y - 0.02, z + nz * r2, [nx * 0.35, 0.93, nz * 0.35], 0, 0, 2),
      ];
      if (was) for (const k of [0, 1]) { const [e, f, g, d] = [was[k], now[k], now[k + 1], was[k + 1]]; idx.push3(e, g, f); idx.push3(e, d, g); }
      was = now;
    }
  }
  if (!idx.n) return null;
  return { pos: pos.done(), nrm: nrm.done(), sn: sn.done(), idx: packIndex(idx.done(), pos.n / 3) };
}

/** The part of a line, 0 to 1, that lies inside a convex outline. */
function within(ring: Clear, ax: number, az: number, bx: number, bz: number): [number, number] {
  let s = 0, t = 1;
  const cx = ring.reduce((v, c) => v + c[0], 0) / ring.length, cz = ring.reduce((v, c) => v + c[1], 0) / ring.length;
  for (let i = 0; i < ring.length; i++) {
    const [px, pz] = ring[i], [qx, qz] = ring[(i + 1) % ring.length], f = (x: number, z: number) => (qx - px) * (z - pz) - (qz - pz) * (x - px), g = Math.sign(f(cx, cz)) || 1, d = f(ax, az) * g, e = f(bx, bz) * g;
    if (d < 0 && e < 0) return [0, 0];
    if (d < 0) s = Math.max(s, d / (d - e)); else if (e < 0) t = Math.min(t, d / (d - e));
  }
  return [s, t];
}

/** What is left of a flat piece when the inside of a convex outline is taken away. */
function without(s: P3[], ring: Clear): P3[][] {
  const out: P3[][] = [], cx = ring.reduce((v, c) => v + c[0], 0) / ring.length, cz = ring.reduce((v, c) => v + c[1], 0) / ring.length;
  for (let i = 0; i < ring.length && s.length > 2; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], f = (x: number, z: number) => (bx - ax) * (z - az) - (bz - az) * (x - ax), g = Math.sign(f(cx, cz)) || 1, d = s.map((c) => f(c[0], c[2]) * g), I: P3[] = [], O: P3[] = [];
    s.forEach((c, j) => { const n = s[(j + 1) % s.length], e = d[j], h = d[(j + 1) % s.length]; if (e >= 0) I.push(c); if (e <= 0) O.push(c); if (e * h < 0) { const t = e / (e - h), m: P3 = [c[0] + (n[0] - c[0]) * t, c[1] + (n[1] - c[1]) * t, c[2] + (n[2] - c[2]) * t]; I.push(m); O.push(m); } });
    if (O.length > 2) out.push(O);
    s = I;
  }
  return out;
}

/** Bare ground that rises when snow lies. */
export const lifts = (c: number) => SOFT[c] === 1 && RAISE[c] > 0;
