/** Something soft on bones: rings with a smooth skin over them, all of it in one mesh. Lengths are centimetres here, because the actors are. */
export type V3 = [number, number, number];
/** Two bones and the share of the second. */
export type Hang = [number, number, number];
/** A ring: its middle, half its width across (z) and half its depth ahead (x or y), and what it hangs on. */
export interface Ring { at: V3; w: number; d: number; on: Hang; /** Half axes of its own, instead of w and d. */ u?: V3; v?: V3 }
export type Paint = number | ((p: V3, n: V3, i: number, a: number) => number);

/** What a surface is made of, for the shader in skin.ts. */
export const FUR = 0, CLOTH = 1, EYE = 2, SKIN = 3, METAL = 4, WAX = 5, PAPER = 6, HAIR = 7, PLAIN = 8, WICK = 9;

const { cos, sin, hypot, PI } = Math;
export class Flesh {
  pos: number[] = []; nrm: number[] = []; col: number[] = []; hang: number[] = []; idx: number[] = [];
  /** Added to every bone: whose they are. */
  base = 0;
  get v() { return this.pos.length / 3; }
  get triangles() { return this.idx.length / 3; }

  corner(p: V3, n: V3, h: number, code: number, on: Hang) {
    this.pos.push(...p); this.nrm.push(...n); this.col.push((h >> 16) & 255, (h >> 8) & 255, h & 255, code); this.hang.push(on[0] + this.base, on[1] + this.base, on[2]); return this.v - 1;
  }

  /** Rings along x (`along` 'x') or y, closed at an end whose ring is a point. `arc` leaves part of the way round open: from, to, in turns; 0 is ahead (or up, along x) and it goes to the right. */
  loft(rings: Ring[], sides: number, h: Paint, code: number, o: { along?: 'x' | 'y' | 'free'; arc?: [number, number]; both?: boolean } = {}) {
    const [a0, a1] = o.arc ?? [0, 1], open = !!o.arc, n = open ? sides + 1 : sides, from = this.v, P: V3[] = [], N: V3[] = [];
    for (const r of rings) for (let j = 0; j < n; j++) {
      const a = (a0 + ((a1 - a0) * j) / sides) * 2 * PI, c = cos(a), s = sin(a), u = r.u ?? (o.along === 'x' ? [0, r.d, 0] : [r.d, 0, 0]), v = r.v ?? [0, 0, r.w];
      P.push([r.at[0] + u[0] * c + v[0] * s, r.at[1] + u[1] * c + v[1] * s, r.at[2] + u[2] * c + v[2] * s]); N.push([0, 0, 0]);
    }
    const T: [number, number, number][] = [], tri = (a: number, b: number, c: number) => {
      const [p, q, r] = [P[a], P[b], P[c]], x = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], y = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      if (hypot(m[0], m[1], m[2]) < 1e-9) return;
      T.push([a, b, c]); for (const k of [a, b, c]) for (let e = 0; e < 3; e++) N[k][e] += m[e];
    };
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < sides; j++) { const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n; tri(a, c, b); tri(b, c, d); }
    // Which way is out: the sum over the normals, seen from the middle of each ring.
    let out = 0; P.forEach((p, k) => { const r = rings[Math.floor(k / n)].at; out += N[k][0] * (p[0] - r[0]) + N[k][1] * (p[1] - r[1]) + N[k][2] * (p[2] - r[2]); });
    const flip = out < 0 ? -1 : 1;
    // All corners of a ring that is a point share their normal.
    rings.forEach((r, i) => { if (r.w > 1e-6 || r.d > 1e-6 || r.u) return; const s = [0, 0, 0]; for (let j = 0; j < n; j++) for (let e = 0; e < 3; e++) s[e] += N[i * n + j][e]; for (let j = 0; j < n; j++) N[i * n + j] = [...s] as V3; });
    P.forEach((p, k) => { const m = N[k], l = (hypot(m[0], m[1], m[2]) || 1) * flip, q: V3 = [m[0] / l, m[1] / l, m[2] / l], i = Math.floor(k / n); this.corner(p, q, typeof h === 'number' ? h : h(p, q, i, (k % n) / sides), code, rings[i].on); });
    for (const [a, b, c] of T) if (flip > 0) this.idx.push(from + a, from + b, from + c); else this.idx.push(from + a, from + c, from + b);
    if (o.both) { const m = this.v - from; for (let k = 0; k < m; k++) this.corner(P[k], [-this.nrm[(from + k) * 3], -this.nrm[(from + k) * 3 + 1], -this.nrm[(from + k) * 3 + 2]], ((this.col[(from + k) * 4] * 0.82) << 16) | ((this.col[(from + k) * 4 + 1] * 0.8) << 8) | (this.col[(from + k) * 4 + 2] * 0.8), code, [rings[Math.floor(k / n)].on[0], rings[Math.floor(k / n)].on[1], rings[Math.floor(k / n)].on[2]]); for (const [a, b, c] of T) if (flip > 0) this.idx.push(from + m + a, from + m + c, from + m + b); else this.idx.push(from + m + a, from + m + b, from + m + c); }
  }

  ball(at: V3, r: V3, sides: number, rows: number, h: Paint, code: number, on: Hang) {
    const R: Ring[] = []; for (let i = 0; i <= rows; i++) { const a = (i / rows) * PI; R.push({ at: [at[0], at[1] - cos(a) * r[1], at[2]], w: i % rows ? sin(a) * r[2] : 0, d: i % rows ? sin(a) * r[0] : 0, on }); }
    this.loft(R, sides, h, code);
  }

  /** A flat piece of four corners, seen from both sides. */
  flat(p: [V3, V3, V3, V3], h: number, code: number, on: Hang | [Hang, Hang, Hang, Hang], one = false) {
    const a = p[0], b = p[1], c = p[2], d = p[3], x = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], y = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = hypot(m[0], m[1], m[2]) || 1;
    for (const s of one ? [1] : [1, -1]) {
      const k = this.v; p.forEach((q, i) => this.corner(q, [(s * m[0]) / l, (s * m[1]) / l, (s * m[2]) / l], h, code, (Array.isArray(on[0]) ? on[i] : on) as Hang));
      if (s > 0) this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); else this.idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
  }

  box(at: V3, s: V3, h: number, code: number, on: Hang, turn = 0) {
    const [x, y, z] = [s[0] / 2, s[1] / 2, s[2] / 2], c = cos(turn), q = sin(turn), P = (a: number, b: number, d: number): V3 => [at[0] + a * x * c + d * z * q, at[1] + b * y, at[2] - a * x * q + d * z * c];
    for (const f of [[[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]]) this.flat(f.map((e) => P(e[0], e[1], e[2])) as [V3, V3, V3, V3], h, code, on, true);
  }

  /** A round tablet: its middle, radius and height; with a scalloped rim it is a bottle cap. */
  tablet(at: V3, r: number, tall: number, sides: number, h: Paint, code: number, on: Hang, flare = 1) {
    this.loft([{ at: [at[0], at[1], at[2]], w: 0, d: 0, on }, { at: [at[0], at[1], at[2]], w: r * flare, d: r * flare, on }], sides, h, code);
    this.loft([{ at: [at[0], at[1], at[2]], w: r * flare, d: r * flare, on }, { at: [at[0], at[1] + tall, at[2]], w: r, d: r, on }], sides, h, code);
    this.loft([{ at: [at[0], at[1] + tall, at[2]], w: r, d: r, on }, { at: [at[0], at[1] + tall, at[2]], w: 0, d: 0, on }], sides, h, code);
  }
}
export const mix = (a: number, b: number, k: number) => { const q = k < 0 ? 0 : k > 1 ? 1 : k; let o = 0; for (const s of [16, 8, 0]) { const x = (a >> s) & 255, y = (b >> s) & 255; o |= Math.round(x + (y - x) * q) << s; } return o; };
