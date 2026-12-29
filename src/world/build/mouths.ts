import { C, RAISE } from '../classes';
import type { Pack } from '../format';

/** Where an alley, a drive, a path or the ribbed plate of a crossing meets the roadway the curb is let down: the paving slopes to the street over a metre or so, with a flare on both sides.
 *  Drawn and walked on by the same rule. Nine numbers each, in chunk metres: the two ends at the curb, the way in, how wide the flare is at each end, and how far the slope reaches in. */
export const MOUTH = 9;
/** What is left of the step, and how much it goes down. */
const LIP = 0.015, DOWN = RAISE[C.SIDEWALK] - LIP;
/** Kinds of ground that come down to the street: the longest opening that counts as one, the flare, the slope. */
const KINDS: Record<number, [number, number, number, number]> = { [C.ALLEY]: [1, 14, 1.25, 1.3], [C.SERVICE]: [1, 14, 0.9, 1.3], [C.PARKING]: [1, 14, 0.9, 1.3], [C.PATH]: [2, 4.5, 0.6, 1.1], [C.TACTILE]: [3, 3, 0.55, 1.1] };
const ROAD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);

export function mouths(a: Pack['a'], size: number, shut: (x: number, z: number) => boolean): Float32Array {
  const sk = a.sk as ArrayLike<number> | undefined, out: number[] = [], q = size / 65535; if (!sk) return new Float32Array(0);
  // The pieces of the curb, strung together where they go straight on. The roadway lies to the left of the way from one end to the other.
  type Run = [number, number, number, number, number]; const from = new Map<string, Run>(), runs: Run[] = [];
  for (let o = 0; o < sk.length; o += 6) { const K = KINDS[sk[o + 4]]; if (!K || !ROAD.has(sk[o + 5])) continue; const r: Run = [sk[o], sk[o + 1], sk[o + 2], sk[o + 3], sk[o + 4]]; runs.push(r); from.set(`${K[0]}:${r[0]}:${r[1]}`, r); }
  const ends = new Set(runs.map((r) => `${KINDS[r[4]][0]}:${r[2]}:${r[3]}`)), used = new Set<Run>(), straight = (r: number[], s: number[]) => { const ax = r[2] - r[0], az = r[3] - r[1], bx = s[2] - s[0], bz = s[3] - s[1]; return ax * bx + az * bz > 0.985 * Math.hypot(ax, az) * Math.hypot(bx, bz); };
  const follow = (r: Run) => { const L = [r]; used.add(r); for (let s: Run | undefined = r; (s = from.get(`${KINDS[r[4]][0]}:${s[2]}:${s[3]}`)) && !used.has(s) && straight(L[L.length - 1], s);) { L.push(s); used.add(s); } return L; };
  const lines = [...runs.filter((r) => !ends.has(`${KINDS[r[4]][0]}:${r[0]}:${r[1]}`)), ...runs].filter((r) => !used.has(r));
  const rim = (v: number) => v < 40 || v > 65495;
  for (const r of lines) {
    if (used.has(r)) continue; const L = follow(r), e = L[L.length - 1], [, most, flare, deep] = KINDS[r[4]], ax = r[0] * q, az = r[1] * q, bx = e[2] * q, bz = e[3] * q, l = Math.hypot(bx - ax, bz - az);
    if (l < 0.3 || l > most || shut((ax + bx) / 2, (az + bz) / 2)) continue;
    // At the edge of the block the opening goes on in the next one.
    out.push(ax, az, bx, bz, (bz - az) / l, -(bx - ax) / l, rim(r[0]) || rim(r[1]) ? 0 : flare, rim(e[2]) || rim(e[3]) ? 0 : flare, deep);
  }
  return new Float32Array(out);
}

/** How far the ground is let down at a place. Asked for every step of everybody, so the mouths are filed by squares of 8 m. */
export function dips(M: Float32Array): (x: number, z: number) => number {
  if (!M.length) return () => 0;
  const near = new Map<number, number[]>();
  for (let o = 0; o < M.length; o += MOUTH) { const r = Math.max(M[o + 6], M[o + 7], M[o + 8]) + 0.1; for (let j = Math.floor((Math.min(M[o + 1], M[o + 3]) - r) / 8); j <= Math.floor((Math.max(M[o + 1], M[o + 3]) + r) / 8); j++) for (let i = Math.floor((Math.min(M[o], M[o + 2]) - r) / 8); i <= Math.floor((Math.max(M[o], M[o + 2]) + r) / 8); i++) { const k = j * 64 + i, l = near.get(k); if (l) l.push(o); else near.set(k, [o]); } }
  return (x, z) => {
    const list = near.get(Math.floor(z / 8) * 64 + Math.floor(x / 8)); if (!list) return 0; let most = 0;
    for (const o of list) {
      const dx = x - M[o], dz = z - M[o + 1], nx = M[o + 4], nz = M[o + 5], d = dx * nx + dz * nz, t = -dx * nz + dz * nx, l = Math.hypot(M[o + 2] - M[o], M[o + 3] - M[o + 1]); if (d < -0.3 || d >= M[o + 8]) continue;
      const side = t < 0 ? (t > -0.02 ? 1 : 1 + t / (M[o + 6] || 1e-3)) : t > l ? (t < l + 0.02 ? 1 : 1 - (t - l) / (M[o + 7] || 1e-3)) : 1; if (side <= 0) continue;
      most = Math.max(most, side * (1 - Math.max(0, d) / M[o + 8]));
    }
    return most * DOWN;
  };
}

/** Gives the ground and the curb corners where the slopes begin and end. Only what lies higher than the roadway is cut. */
export function carve(a: Pack['a'], M: Float32Array, size: number) {
  if (!M.length || !a.gi) return;
  const q = size / 65535, first = a.gk.length, room = first + Math.round(M.length / MOUTH) * 2500 + 4000, XY = new Float64Array(room * 2), K = new Uint8Array(room), gi = a.gi as Uint16Array | Uint32Array, rest = new Uint32Array(gi.length); XY.set(a.gxy as Uint16Array); K.set(a.gk as Uint8Array); let n = first, r3 = 0, T: number[][] = [];
  // Only triangles that a mouth touches.
  const B: number[][] = []; for (let o = 0; o < M.length; o += MOUTH) { const r = Math.max(M[o + 6], M[o + 7], M[o + 8]) + 0.1; B.push([(Math.min(M[o], M[o + 2]) - r) / q, (Math.min(M[o + 1], M[o + 3]) - r) / q, (Math.max(M[o], M[o + 2]) + r) / q, (Math.max(M[o + 1], M[o + 3]) + r) / q]); }
  for (let i = 0; i < gi.length; i += 3) {
    const u = gi[i], v = gi[i + 1], w = gi[i + 2]; let hit = false;
    if (RAISE[K[u]] > 0) { const x0 = Math.min(XY[u * 2], XY[v * 2], XY[w * 2]), x1 = Math.max(XY[u * 2], XY[v * 2], XY[w * 2]), z0 = Math.min(XY[u * 2 + 1], XY[v * 2 + 1], XY[w * 2 + 1]), z1 = Math.max(XY[u * 2 + 1], XY[v * 2 + 1], XY[w * 2 + 1]); for (const b of B) if (x0 <= b[2] && x1 >= b[0] && z0 <= b[3] && z1 >= b[1]) { hit = true; break; } }
    if (hit) T.push([u, v, w]); else { rest[r3++] = u; rest[r3++] = v; rest[r3++] = w; }
  }
  const add = (x: number, z: number, c: number) => { if (n >= room) throw new Error('too many corners at the curbs'); XY[n * 2] = Math.max(0, Math.min(65535, Math.round(x))); XY[n * 2 + 1] = Math.max(0, Math.min(65535, Math.round(z))); K[n] = c; return n++; }, sk = a.sk as Uint16Array, far: number[] = []; let S: number[][] = []; for (let o = 0; o < sk.length; o += 6) { const s = Array.from(sk.subarray(o, o + 6)); if (B.some((b) => Math.min(s[0], s[2]) <= b[2] && Math.max(s[0], s[2]) >= b[0] && Math.min(s[1], s[3]) <= b[3] && Math.max(s[1], s[3]) >= b[1])) S.push(s); else far.push(...s); }
  for (let o = 0, m = 0; o < M.length; o += MOUTH, m++) {
    const ax = M[o] / q, az = M[o + 1] / q, nx = M[o + 4], nz = M[o + 5], ux = -nz, uz = nx, l = Math.hypot(M[o + 2] - M[o], M[o + 3] - M[o + 1]) / q, f0 = M[o + 6] / q, f1 = M[o + 7] / q, D = M[o + 8] / q, b = B[m], at = (x: number, z: number) => (x - ax) * ux + (z - az) * uz, cuts = [...(f0 ? [-f0] : []), 0, l, ...(f1 ? [l + f1] : [])];
    /** Cuts a triangle, or a piece of one, along lines: what lies within all of them, and what is left over. */
    const slice = (t: number[], lines: ((x: number, z: number) => number)[]) => {
      let poly = t; const k = K[t[0]], off: number[][] = [];
      for (const f of lines) {
        const v = poly.map((i) => { const e = f(XY[i * 2], XY[i * 2 + 1]); return Math.abs(e) < 1.5 ? 0 : e; }), I: number[] = [], O: number[] = [];
        poly.forEach((i, n) => { const w = (n + 1) % poly.length, j = poly[w]; if (v[n] >= 0) I.push(i); if (v[n] <= 0) O.push(i); if (v[n] * v[w] < 0) { const g = v[n] / (v[n] - v[w]), p = add(XY[i * 2] + (XY[j * 2] - XY[i * 2]) * g, XY[i * 2 + 1] + (XY[j * 2 + 1] - XY[i * 2 + 1]) * g, k); I.push(p); O.push(p); } });
        if (O.length > 2 && v.some((e) => e < 0)) off.push(O); poly = I; if (poly.length < 3) break;
      }
      return { poly, off };
    };
    const rim = [(x: number, z: number) => at(x, z) - cuts[0], (x: number, z: number) => cuts[cuts.length - 1] - at(x, z), (x: number, z: number) => D - (x - ax) * nx - (z - az) * nz, (x: number, z: number) => (x - ax) * nx + (z - az) * nz + 0.3 / q], next: number[][] = [], fan = (P: number[]) => { for (let n = 1; n + 1 < P.length; n++) next.push([P[0], P[n], P[n + 1]]); };
    for (const t of T) {
      const x0 = XY[t[0] * 2], z0 = XY[t[0] * 2 + 1], x1 = XY[t[1] * 2], z1 = XY[t[1] * 2 + 1], x2 = XY[t[2] * 2], z2 = XY[t[2] * 2 + 1];
      if (x0 > b[2] && x1 > b[2] && x2 > b[2] || x0 < b[0] && x1 < b[0] && x2 < b[0] || z0 > b[3] && z1 > b[3] && z2 > b[3] || z0 < b[1] && z1 < b[1] && z2 < b[1] || rim.some((f) => f(x0, z0) <= 1 && f(x1, z1) <= 1 && f(x2, z2) <= 1)) { next.push(t); continue; }
      const { poly, off } = slice(t, rim); if (poly.length < 3) { next.push(t); continue; } off.forEach(fan); let left = [poly];
      for (const w of cuts.slice(1, -1)) left = left.flatMap((P) => { const c = slice(P, [(x: number, z: number) => at(x, z) - w]); return [...(c.poly.length > 2 ? [c.poly] : []), ...c.off]; });
      left.forEach(fan);
    }
    T = next;
    // The curb itself, cut at the same places.
    for (const w of cuts) S = S.flatMap((s) => {
      if (Math.min(s[0], s[2]) > b[2] || Math.max(s[0], s[2]) < b[0] || Math.min(s[1], s[3]) > b[3] || Math.max(s[1], s[3]) < b[1]) return [s];
      const e = at(s[0], s[1]) - w, f = at(s[2], s[3]) - w, d = (x: number, z: number) => Math.abs((x - ax) * nx + (z - az) * nz) * q; if (e * f >= 0 || Math.min(Math.abs(e), Math.abs(f)) < 3) return [s];
      const g = e / (e - f), x = Math.round(s[0] + (s[2] - s[0]) * g), z = Math.round(s[1] + (s[3] - s[1]) * g); return d(x, z) > 0.6 ? [s] : [[s[0], s[1], x, z, s[4], s[5]], [x, z, s[2], s[3], s[4], s[5]]];
    });
  }
  for (const s of S) far.push(...s); a.sk = Uint16Array.from(far); if (n === first) return;
  const all = n > 65535 || gi instanceof Uint32Array ? new Uint32Array(r3 + T.length * 3) : new Uint16Array(r3 + T.length * 3); all.set(rest.subarray(0, r3)); for (const t of T) { all[r3++] = t[0]; all[r3++] = t[1]; all[r3++] = t[2]; }
  a.gxy = Uint16Array.from(XY.subarray(0, n * 2)); a.gk = K.slice(0, n); a.gi = all;
}

/** Sews the ground up again after cutting: a corner that lies on the edge of a neighbour becomes a corner of the neighbour too, or the sky would shine through the slit between them. `first`: the
 *  corners from there on are new. */
export function knit(a: Pack['a'], first: number) {
  const n = a.gk?.length ?? 0; if (n <= first) return;
  const XY = a.gxy as Uint16Array, K = a.gk as Uint8Array, seen = new Set<number>(), P: number[] = [];
  for (let i = first; i < n; i++) { const k = XY[i * 2] * 65536 + XY[i * 2 + 1]; if (!seen.has(k)) { seen.add(k); P.push(k); } }
  P.sort((p, q) => p - q); // by x, then by z
  const more: number[] = [], kinds: number[] = [], out: number[] = [], made = new Map<string, number>(); let split = false;
  const corner = (k: number, c: number) => { const id = `${k}:${c}`; let i = made.get(id); if (i === undefined) { i = n + kinds.length; made.set(id, i); more.push(Math.floor(k / 65536), k % 65536); kinds.push(c); } return i; };
  const at = (i: number) => (i < n ? [XY[i * 2], XY[i * 2 + 1]] : [more[(i - n) * 2], more[(i - n) * 2 + 1]]);
  /** Cuts a triangle at the first of some places that lies on one of its edges, and then both halves. */
  const sew = (t: number[], pts: number[]) => {
    for (const p of pts) { const x = Math.floor(p / 65536), z = p % 65536;
      for (let e = 0; e < 3; e++) {
        const i = t[e], j = t[(e + 1) % 3], k = t[(e + 2) % 3], [ax, az] = at(i), [bx, bz] = at(j), dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), s = ((x - ax) * dx + (z - az) * dz) / (l * l || 1);
        if (x === ax && z === az || x === bx && z === bz || s <= 0 || s >= 1 || Math.abs((x - ax) * dz - (z - az) * dx) > 1.2 * l) continue;
        const [cx, cz] = at(k); if (x === cx && z === cz) continue;
        const m = corner(p, K[t[0]] ?? kinds[t[0] - n]), rest = pts.filter((q) => q !== p); split = true; sew([i, m, k], rest); sew([m, j, k], rest); return;
      }
    }
    out.push(t[0], t[1], t[2]);
  };
  /** Does a place lie on the edge from i to j, and at neither end? */
  const on = (i: number, j: number, x: number, z: number) => { const ax = XY[i * 2], az = XY[i * 2 + 1], dx = XY[j * 2] - ax, dz = XY[j * 2 + 1] - az, ex = x - ax, ez = z - az, s = ex * dx + ez * dz, l = dx * dx + dz * dz, c = ex * dz - ez * dx; return s > 0 && s < l && c * c <= 1.44 * l; };
  const gi = a.gi as ArrayLike<number>;
  for (let o = 0; o < gi.length; o += 3) {
    const u = gi[o], v = gi[o + 1], w = gi[o + 2]; if (!(RAISE[K[u]] > 0)) { out.push(u, v, w); continue; }
    const x0 = Math.min(XY[u * 2], XY[v * 2], XY[w * 2]) - 1, x1 = Math.max(XY[u * 2], XY[v * 2], XY[w * 2]) + 1, z0 = Math.min(XY[u * 2 + 1], XY[v * 2 + 1], XY[w * 2 + 1]) - 1, z1 = Math.max(XY[u * 2 + 1], XY[v * 2 + 1], XY[w * 2 + 1]) + 1, from = x0 * 65536, to = (x1 + 1) * 65536;
    let lo = 0, hi = P.length; while (lo < hi) { const m = (lo + hi) >> 1; if (P[m] < from) lo = m + 1; else hi = m; }
    let pts: number[] | null = null;
    for (; lo < P.length && P[lo] < to; lo++) { const z = P[lo] % 65536; if (z < z0 || z > z1) continue; const x = Math.floor(P[lo] / 65536); if (on(u, v, x, z) || on(v, w, x, z) || on(w, u, x, z)) (pts ??= []).push(P[lo]); }
    if (pts) sew([u, v, w], pts); else out.push(u, v, w);
  }
  if (!split) return;
  const N = n + kinds.length, xy = new Uint16Array(N * 2), gk = new Uint8Array(N); xy.set(XY); xy.set(more, n * 2); gk.set(K); gk.set(kinds, n);
  a.gxy = xy; a.gk = gk; a.gi = N > 65535 || a.gi instanceof Uint32Array ? Uint32Array.from(out) : Uint16Array.from(out);
}
