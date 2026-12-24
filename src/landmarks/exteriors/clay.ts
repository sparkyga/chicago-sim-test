import type { Shape } from '../../world/build/shape';

/** Statues modelled like clay: rounded pieces that flow into each other, and one smooth skin over all of them, darker in its hollows.
 *  Every piece writes its distance into a grid of cells, the skin is laid where the distance is nought. */

export type V = [number, number, number];
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

interface Piece { d: (x: number, y: number, z: number) => number; b: number[]; k: number; cut: boolean }

export class Clay {
  private pieces: Piece[] = [];
  /** `cell` is the size of the grid in metres, `soft` how far neighbours flow into each other. */
  constructor(private cell: number, private soft = cell * 1.6) {}

  private put(d: Piece['d'], lo: V, hi: V, k = this.soft, cut = false) { const m = this.cell * 3 + k; this.pieces.push({ d, b: [lo[0] - m, lo[1] - m, lo[2] - m, hi[0] + m, hi[1] + m, hi[2] + m], k: Math.max(0.0001, k), cut }); return this; }

  /** Round bar from a to b with a radius at each end. */
  bar(a: V, b: V, ra: number, rb = ra, k?: number) {
    ra = Math.max(ra, this.cell * 0.8); rb = Math.max(rb, this.cell * 0.62); const u: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = dot(u, u) || 1e-9, r = Math.max(ra, rb);
    return this.put((x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * u[0] + py * u[1] + pz * u[2]) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.sqrt((px - u[0] * t) ** 2 + (py - u[1] * t) ** 2 + (pz - u[2] * t) ** 2) - ra - (rb - ra) * t; }, [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r], [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r], k);
  }
  /** Bars end to end. */
  limb(p: V[], r: number[], k?: number) { for (let i = 0; i + 1 < p.length; i++) this.bar(p[i], p[i + 1], r[i], r[i + 1], k); return this; }

  /** Egg with its radii along its own axes: forward `f`, up `u` and to the side. */
  egg(c: V, r: V, o: { f?: V; u?: V; k?: number; cut?: boolean } = {}) {
    const up = unit(o.u ?? [0, 1, 0]), f0 = o.f ?? [1, 0, 0], side = unit(cross(f0, up)), f = cross(up, side), m = Math.max(r[0], r[1], r[2]), [a, b, e] = [1 / r[0], 1 / r[1], 1 / r[2]];
    return this.put((x, y, z) => { const px = x - c[0], py = y - c[1], pz = z - c[2], p = (px * f[0] + py * f[1] + pz * f[2]) * a, q = (px * up[0] + py * up[1] + pz * up[2]) * b, s = (px * side[0] + py * side[1] + pz * side[2]) * e, k0 = Math.sqrt(p * p + q * q + s * s), k1 = Math.sqrt((p * a) ** 2 + (q * b) ** 2 + (s * e) ** 2); return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1; }, [c[0] - m, c[1] - m, c[2] - m], [c[0] + m, c[1] + m, c[2] + m], o.k, o.cut);
  }

  /** Boulder: flat faces set round an egg, no two alike. */
  stone(c: V, r: V, seed: number, n = 11, k?: number) {
    let e = seed; const o = () => (e = (e * 16807) % 2147483647) / 2147483647, F = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + o() * 0.9, q = Math.sqrt(1 - y * y), v = unit([Math.cos(a) * q, y + (o() - 0.5) * 0.3, Math.sin(a) * q]); return [...v, Math.hypot(v[0] * r[0], v[1] * r[1], v[2] * r[2]) * (0.72 + o() * 0.2)]; }), m = Math.min(r[0], r[1], r[2]);
    return this.put((x, y, z) => { const px = x - c[0], py = y - c[1], pz = z - c[2]; const l = Math.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2); let d = (l - 1) * m; for (const [a, b, g, h] of F) { const q = px * a + py * b + pz * g - h; if (q > d) d = q; } return d; }, [c[0] - r[0], c[1] - r[1], c[2] - r[2]], [c[0] + r[0], c[1] + r[1], c[2] + r[2]], k);
  }

  /** Piece of cloth between three points, `t` thick, but never so thin that the grid would tear holes into it. */
  tri(a: V, b: V, c: V, t0: number, k?: number) {
    const t = Math.max(t0, this.cell * 1.9), ab = sub(b, a), bc = sub(c, b), ca = sub(a, c), n = unit(cross(ab, sub(c, a))), e = [[a, ab, cross(ab, n), 1 / (dot(ab, ab) || 1)], [b, bc, cross(bc, n), 1 / (dot(bc, bc) || 1)], [c, ca, cross(ca, n), 1 / (dot(ca, ca) || 1)]] as [V, V, V, number][];
    return this.put((x, y, z) => {
      let out = false, best = 1e9;
      for (const [p, u, o, l] of e) { const px = x - p[0], py = y - p[1], pz = z - p[2]; if (px * o[0] + py * o[1] + pz * o[2] > 0) out = true; let q = (px * u[0] + py * u[1] + pz * u[2]) * l; q = q < 0 ? 0 : q > 1 ? 1 : q; const d = (px - u[0] * q) ** 2 + (py - u[1] * q) ** 2 + (pz - u[2] * q) ** 2; if (d < best) best = d; }
      return (out ? Math.sqrt(best) : Math.abs((x - a[0]) * n[0] + (y - a[1]) * n[1] + (z - a[2]) * n[2])) - t / 2;
    }, [Math.min(a[0], b[0], c[0]) - t, Math.min(a[1], b[1], c[1]) - t, Math.min(a[2], b[2], c[2]) - t], [Math.max(a[0], b[0], c[0]) + t, Math.max(a[1], b[1], c[1]) + t, Math.max(a[2], b[2], c[2]) + t], k);
  }
  /** Cloth over a net of points, row by row. */
  cloth(rows: V[][], t: number, k?: number) { for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < Math.min(rows[i].length, rows[i + 1].length); j++) { const [a, b, c, d] = [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]]; this.tri(a, b, c, t, k); this.tri(a, c, d, t, k); } return this; }

  /** Lay the skin into a shape. The colour gets lighter on top and `deep` darker in the hollows. Gives way often: see `Kit.slow`. */
  *skin(S: Shape, color: number, code = 0, o: { deep?: number; tint?: (x: number, y: number, z: number, open: number) => number } = {}) {
    const h = this.cell, P = this.pieces, lo = [0, 1, 2].map((e) => Math.min(...P.filter((p) => !p.cut).map((p) => p.b[e]))), hi = [3, 4, 5].map((e) => Math.max(...P.filter((p) => !p.cut).map((p) => p.b[e])));
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, sy = nx, sz = nx * ny, g = new Float32Array(sz * nz).fill(9);
    for (const { d, b, k, cut } of P) {
      yield;
      const r = [0, 1, 2].map((e) => [Math.max(0, Math.floor((b[e] - lo[e]) / h)), Math.min([nx, ny, nz][e] - 1, Math.ceil((b[e + 3] - lo[e]) / h))]);
      for (let z = r[2][0]; z <= r[2][1]; z++) { if ((z - r[2][0]) % 2 === 1) yield; for (let y = r[1][0]; y <= r[1][1]; y++) { let i = z * sz + y * sy + r[0][0]; const Y = lo[1] + y * h, Z = lo[2] + z * h; for (let x = r[0][0]; x <= r[0][1]; x++, i++) { const v = d(lo[0] + x * h, Y, Z), w = g[i]; if (cut) { const a = -v, q = Math.max(0, 1 - Math.abs(a - w) / k); g[i] = Math.max(a, w) + (q * q * k) / 4; } else { const q = Math.max(0, 1 - Math.abs(v - w) / k); g[i] = Math.min(v, w) - (q * q * k) / 4; } } } }
    }
    // One point in every cell the surface runs through, at the middle of where it crosses the edges.
    const id = new Int32Array(sz * nz).fill(-1), pos: number[] = [], nrm: number[] = [], col: number[] = [], idx: number[] = [], C = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let z = 0; z + 1 < nz; z++) { if (z % 6 === 0) yield; for (let y = 0; y + 1 < ny; y++) for (let x = 0, i = z * sz + y * sy; x + 1 < nx; x++, i++) {
      let m = 0; for (let c = 0; c < 8; c++) if (g[i + C[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
      let n = 0, a = 0, b = 0, e = 0; for (const [p, q] of E) { if (((m >> p) & 1) === ((m >> q) & 1)) continue; const u = g[i + C[p]], t = u / (u - g[i + C[q]]); n++; a += (p & 1) + ((q & 1) - (p & 1)) * t; b += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t; e += (p >> 2) + ((q >> 2) - (p >> 2)) * t; }
      id[i] = pos.length / 3; pos.push(lo[0] + (x + a / n) * h, lo[1] + (y + b / n) * h, lo[2] + (z + e / n) * h);
    } }
    const at = (x: number, y: number, z: number) => { const X = Math.min(nx - 1.001, Math.max(0, (x - lo[0]) / h)), Y = Math.min(ny - 1.001, Math.max(0, (y - lo[1]) / h)), Z = Math.min(nz - 1.001, Math.max(0, (z - lo[2]) / h)), i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), a = X - i, b = Y - j, c = Z - k, o = k * sz + j * sy + i, l = (p: number) => g[p] + (g[p + 1] - g[p]) * a, m = (p: number) => { const q = l(p); return q + (l(p + sy) - q) * b; }, q = m(o); return q + (m(o + sz) - q) * c; };
    const deep = o.deep ?? 0.5, e = h * 0.75;
    for (let i = 0; i < pos.length; i += 3) {
      if (i % 900 === 0) yield;
      const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]], n = unit([at(x + e, y, z) - at(x - e, y, z), at(x, y + e, z) - at(x, y - e, z), at(x, y, z + e) - at(x, y, z - e)]); nrm.push(n[0], n[1], n[2]);
      const f = (r: number) => Math.min(1, Math.max(0, at(x + n[0] * r, y + n[1] * r, z + n[2] * r) / r)), open = f(h * 1.2) * 0.5 + f(h * 2.6) * 0.5, w = (1 - deep * (1 - open)) * (0.94 + 0.1 * n[1]), c = o.tint ? o.tint(x, y, z, open) : color; for (const s of [16, 8, 0]) col.push(Math.min(255, Math.round(((c >> s) & 255) * w)));
    }
    // Two faces for every edge of the grid that the surface crosses.
    for (let z = 1; z + 1 < nz; z++) { if (z % 8 === 0) yield; for (let y = 1; y + 1 < ny; y++) for (let x = 1, i = z * sz + y * sy + 1; x + 1 < nx; x++, i++) {
      const s = g[i] < 0; for (const [a, b, c] of [[1, sy, sz], [sy, sz, 1], [sz, 1, sy]]) { if (s === g[i + a] < 0) continue; const [p, q, r, t] = [id[i], id[i - b], id[i - b - c], id[i - c]]; if (p < 0 || q < 0 || r < 0 || t < 0) continue; if (s) idx.push(p, q, r, p, r, t); else idx.push(p, r, q, p, t, r); }
    } }
    const base = S.v, n = pos.length / 3, m = idx.length / 3; for (let i = 0; i < n; i += 900) { yield; S.points(pos, nrm, col, code, i, Math.min(n, i + 900)); } for (let i = 0; i < m; i += 3000) { yield; S.faces(idx, base, i, Math.min(m, i + 3000)); }
  }
}
function sub(a: V, b: V): V { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }

/** Where the elbow or knee goes when two bones of these lengths reach from a to b. `hint` says which way it bends. */
function joint(a: V, b: V, l0: number, l1: number, hint: V): V {
  const d = sub(b, a), L = Math.min(l0 + l1 - 0.002, Math.max(0.05, Math.hypot(d[0], d[1], d[2]))), u = unit(d), t = (l0 * l0 - l1 * l1 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l0 * l0 - t * t)), k = dot(hint, u), p = unit([hint[0] - k * u[0], hint[1] - k * u[1], hint[2] - k * u[2]]);
  return [a[0] + u[0] * t + p[0] * h, a[1] + u[1] * t + p[1] * h, a[2] + u[2] * t + p[2] * h];
}

/** How a body stands. Metres for someone 1.8 m tall: +x forward, +y up, +z to their right. Hands and feet are targets, the rest follows. */
export interface Stand {
  hips?: V; /** Middle of the shoulders. */ chest?: V; /** Turn of the shoulders, positive brings the right one forward, and how much higher the right one is. */ twist?: number; tilt?: number;
  /** Turn of the head to the left, nod down, and lean towards the right shoulder. */ look?: [number, number, number?];
  rh?: V; lh?: V; re?: V; le?: V; rf?: V; lf?: V; /** Which way knees bend. */ rk?: V; lk?: V; /** Toes point that much outwards. */ out?: number;
  /** Breadth of the shoulders and strength of the limbs, 1 is an ordinary man. */ bulk?: number; /** A woman's body. */ woman?: boolean;
}
export interface Joints { hips: V; chest: V; neck: V; head: V; f: V; u: V; rs: V; ls: V; re: V; le: V; rh: V; lh: V; rk: V; lk: V; ra: V; la: V }

/** A bare body, muscles and all, `k` times life size, added to the clay. Clothes go on top of it. */
export function body(c: Clay, k: number, s: Stand = {}): Joints {
  const w = s.bulk ?? 1, hips = s.hips ?? [0, 0.96, 0], chest = s.chest ?? add(hips, [0.01, 0.5, 0]), tw = s.twist ?? 0, ti = s.tilt ?? 0, W = s.woman ? 0.86 : 1, q = (v: V): V => [v[0] * k, v[1] * k, v[2] * k];
  const S0: V = [Math.sin(tw), ti, Math.cos(tw)], F0: V = [Math.cos(tw), 0, -Math.sin(tw)], C = (x: number, y: number, z: number): V => [chest[0] + F0[0] * x + S0[0] * z, chest[1] + y + S0[1] * z, chest[2] + F0[2] * x + S0[2] * z], up = unit(sub(chest, hips));
  const egg = (p: V, r: V, f: V = F0, u: V = up, b?: number) => c.egg(q(p), [r[0] * k, r[1] * k, r[2] * k], { f, u, k: (b ?? 0.05) * k }), bar = (a: V, b: V, ra: number, rb = ra, m = 0.035) => c.bar(q(a), q(b), ra * k, rb * k, m * k);
  // Trunk.
  egg(add(hips, [0, -0.01, 0]), [0.105 * w, 0.1, (s.woman ? 0.17 : 0.15) * w], [1, 0, 0]); egg(mix(hips, chest, 0.32), [0.095 * w, 0.14, 0.13 * w * W], F0); egg(add(mix(hips, chest, 0.68), [-0.005, 0, 0]), [0.122 * w, 0.19, 0.162 * w * W], F0);
  for (const z of [1, -1]) { egg(C(s.woman ? 0.085 : 0.07, -0.115, z * 0.076 * w), [0.055 * w, 0.06, 0.08 * w * W], F0, up, 0.03); egg(C(-0.055, -0.14, z * 0.088 * w), [0.068 * w, 0.16, 0.075 * w], F0, up); bar(C(-0.012, 0.055, z * 0.03), C(-0.01, 0.018, z * 0.14 * w), 0.045, 0.045 * w); egg(add(hips, [-0.07, -0.055, z * 0.075]), [0.09, 0.095, 0.085 * w], [1, 0, 0]); }
  // Head and neck; the face is modelled apart, finer.
  const neck = C(0.012, 0.055, 0), [yaw, nod, roll = 0] = s.look ?? [0, 0], f: V = [Math.cos(yaw) * Math.cos(nod), -Math.sin(nod), -Math.sin(yaw) * Math.cos(nod)], hs: V = [Math.sin(yaw), 0, Math.cos(yaw)], h0: V = [Math.sin(nod) * Math.cos(yaw), Math.cos(nod), -Math.sin(nod) * Math.sin(yaw)], hu = unit([h0[0] * Math.cos(roll) + hs[0] * Math.sin(roll), h0[1] * Math.cos(roll), h0[2] * Math.cos(roll) + hs[2] * Math.sin(roll)]), head: V = [neck[0] + hu[0] * 0.2 + f[0] * 0.012, neck[1] + hu[1] * 0.2, neck[2] + hu[2] * 0.2 + f[2] * 0.012];
  bar(add(neck, [-0.01, -0.02, 0]), mix(neck, head, 0.72), 0.062 * (s.woman ? 0.82 : w), 0.054 * (s.woman ? 0.82 : 1));
  // Arms.
  const J = {} as Joints, arm = (z: number, hand: V, hint: V) => {
    const sh = C(-0.005, -0.012, z * 0.187 * w * W), el = joint(sh, hand, 0.3, 0.27, hint), wr = mix(el, hand, 0.86), m = W * w, d = unit(sub(el, sh));
    egg(sh, [0.066 * m, 0.082 * m, 0.06 * m], F0, d[1] < -0.3 ? [-d[0], -d[1], -d[2]] : [0, 1, 0], 0.05); bar(sh, el, 0.052 * m, 0.042 * m); egg(add(mix(sh, el, 0.46), [F0[0] * 0.012, 0, F0[2] * 0.012]), [0.05 * m, 0.095, 0.047 * m], F0, d, 0.03); bar(el, wr, 0.042 * m, 0.027); egg(mix(el, wr, 0.28), [0.046 * m, 0.085, 0.044 * m], F0, unit(sub(wr, el)), 0.03);
    const o = unit(sub(hand, wr)); bar(wr, hand, 0.027, 0.034, 0.02); bar(hand, add(hand, [o[0] * 0.075, o[1] * 0.075, o[2] * 0.075]), 0.031, 0.018, 0.02); return [sh, el] as [V, V];
  };
  const rh = s.rh ?? [0.06, 0.84, 0.27], lh = s.lh ?? [0.06, 0.84, -0.27]; [J.rs, J.re] = arm(1, rh, s.re ?? [-1, -0.2, 0.5]); [J.ls, J.le] = arm(-1, lh, s.le ?? [-1, -0.2, -0.5]);
  // Legs.
  const leg = (z: number, foot: V, hint: V) => {
    const h: V = add(hips, [0, -0.05, z * 0.088]), an = add(foot, [-0.03, 0.095, 0]), kn = joint(h, an, 0.44, 0.415, hint), t = unit(sub(kn, h)), n = unit(sub(an, kn)), fw = unit([hint[0], 0, hint[2]]), a = (s.out ?? 0.28) * z, ff: V = unit([Math.cos(a), 0, Math.sin(a)]);
    bar(h, kn, 0.088 * w * (s.woman ? 0.95 : 1), 0.056 * w); egg(add(mix(h, kn, 0.42), [fw[0] * 0.02, 0, fw[2] * 0.02]), [0.075 * w, 0.17, 0.078 * w], fw, t, 0.04); egg(add(kn, [fw[0] * 0.012, 0, fw[2] * 0.012]), [0.052 * w, 0.06, 0.05 * w], fw, t, 0.03);
    bar(kn, an, 0.05 * w, 0.034); egg(add(mix(kn, an, 0.28), [-fw[0] * 0.026, 0, -fw[2] * 0.026]), [0.05 * w, 0.115, 0.05 * w], fw, n, 0.04);
    bar(add(foot, [-ff[0] * 0.075, 0.035, -ff[2] * 0.075]), add(foot, [ff[0] * 0.15, 0.026, ff[2] * 0.15]), 0.036, 0.028, 0.03); bar(an, add(foot, [ff[0] * 0.08, 0.036, ff[2] * 0.08]), 0.036, 0.032, 0.03); return [kn, an] as [V, V];
  };
  [J.rk, J.ra] = leg(1, s.rf ?? [0.02, 0, 0.1], s.rk ?? [1, 0, 0.1]); [J.lk, J.la] = leg(-1, s.lf ?? [0.02, 0, -0.1], s.lk ?? [1, 0, -0.1]);
  return Object.assign(J, { hips, chest, neck, head, f, u: hu, rh, lh });
}

/** A face on its own finer grid. `hair` adds locks, a wig or a beard in the frame of the head: forward, up, to the right. */
export function* face(S: Shape, k: number, j: Joints, color: number, code: number, hair?: (c: Clay, at: (x: number, y: number, z: number) => V, k: number, o: { f: V; u: V }) => void, o: { woman?: boolean; deep?: number; cell?: number } = {}) {
  const c = new Clay((o.cell ?? 0.0086) * k, 0.02 * k), f = j.f, side = unit(cross(f, j.u)), u = cross(side, f), at = (x: number, y: number, z: number): V => [(j.head[0] + f[0] * x + u[0] * y + side[0] * z) * k, (j.head[1] + f[1] * x + u[1] * y + side[1] * z) * k, (j.head[2] + f[2] * x + u[2] * y + side[2] * z) * k], m = o.woman ? 0.93 : 1;
  const egg = (p: V, r: V, b = 0.03, cut = false) => c.egg(at(...p), [r[0] * k, r[1] * k, r[2] * k], { f, u, k: b * k, cut }), bar = (a: V, b: V, ra: number, rb = ra, e = 0.014) => c.bar(at(...a), at(...b), ra * k, rb * k, e * k);
  c.bar([(j.neck[0] + 0.01) * k, (j.neck[1] + 0.02) * k, j.neck[2] * k], at(-0.02, -0.06, 0), 0.056 * k * m, 0.055 * k * m, 0.03 * k);
  egg([-0.012, 0.03, 0], [0.1 * m, 0.1, 0.079 * m]); egg([0.022, -0.03, 0], [0.066, 0.09, 0.061 * m]); egg([0.056, -0.098, 0], [0.032, 0.023, 0.029]); bar([-0.005, -0.07, 0.046 * m], [0.055, -0.1, 0.014], 0.019, 0.019, 0.03); bar([-0.005, -0.07, -0.046 * m], [0.055, -0.1, -0.014], 0.019, 0.019, 0.03);
  for (const z of [1, -1]) { bar([0.0775, 0.028, z * 0.012], [0.061, 0.029, z * 0.054], 0.0125, 0.0105); egg([0.058, -0.028, z * 0.04], [0.026, 0.022, 0.02], 0.02); egg([0.091, 0.003, z * 0.0315], [0.018, 0.0125, 0.0195], 0.01, true); egg([0.067, 0.0005, z * 0.0315], [0.0145, 0.0135, 0.0165], 0.003); bar([0.0795, 0.0125, z * 0.018], [0.069, 0.0125, z * 0.047], 0.0055, 0.005, 0.003); egg([-0.008, -0.006, z * 0.081 * m], [0.02, 0.031, 0.01], 0.008); bar([0.084, -0.03, z * 0.012], [0.08, -0.034, z * 0.017], 0.0075, 0.006, 0.006); }
  bar([0.084, 0.024, 0], [0.108, -0.024, 0], 0.0085, 0.0125, 0.012); bar([0.0855, -0.0545, 0.004], [0.077, -0.058, 0.022], 0.0082, 0.005, 0.004); bar([0.0855, -0.0545, -0.004], [0.077, -0.058, -0.022], 0.0082, 0.005, 0.004); bar([0.084, -0.07, 0.011], [0.084, -0.07, -0.011], 0.0095, 0.0095, 0.004);
  hair?.(c, at, k, { f, u }); yield* c.skin(S, color, code, { deep: o.deep ?? 0.55 });
}
/** Curls all over the back and top of a head. */
export const curls = (n: number, r = 0.022, beard = false) => (c: Clay, at: (x: number, y: number, z: number) => V, k: number) => {
  for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.55, a = i * 2.39996, q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * q, z = Math.sin(a) * q; if (x > 0.35 && y < 0.62) continue; if (y < -0.35 && x > -0.2) continue; c.bar(at(-0.012 + x * 0.1, 0.035 + y * 0.1, z * 0.083), at(-0.012 + x * 0.104 + 0.006, 0.03 + y * 0.104, z * 0.086 + 0.006), r * k, r * 0.8 * k, 0.006 * k); }
  if (beard) for (let i = 0; i < 9; i++) { const t = (i - 4) / 4; c.bar(at(0.058 - Math.abs(t) * 0.05, -0.085, t * 0.058), at(0.07 - Math.abs(t) * 0.045, -0.15 + Math.abs(t) * 0.03, t * 0.04), 0.02 * k, 0.014 * k, 0.008 * k); }
};
