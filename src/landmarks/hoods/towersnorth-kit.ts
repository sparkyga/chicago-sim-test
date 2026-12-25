import earcut from 'earcut';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit } from '../exteriors/kit';

export type P2 = [number, number];
/** A wall from a to b as the map gives it: `u` along it, `n` out of it, `l` metres long. */
export interface Edge { a: P2; b: P2; u: P2; n: P2; l: number }

/** Things on a tower, in world metres: every height is over the lake, as the survey gives it. Rings run as those of `look.py ring`, their walls look outward. */
export class High {
  readonly S: Shape; private ox = 0; private oz = 0; private k: Kit | null = null;
  /** In a group, or in a plain shape in world metres: that is the stand-in for the view over the lake, without anything small. */
  constructor(to: Kit | Shape) { if ('ground' in to) { this.k = to; this.S = to.at(to.x, to.z, 0, 0).draw; this.ox = to.x; this.oz = to.z; } else this.S = to; }
  get far() { return !this.k; }
  /** Something to land on and to fly around. */
  solid(r: P2[], y0: number, y1: number) { const { k } = this; k?.at(k.x, k.z, 0, 0).block(r.map(([x, z]) => [x - k.x, z - k.z] as P2), y0, y1); return this; }
  p(x: number, y: number, z: number) { return [x - this.ox, y, z - this.oz]; }

  edge(a: P2, b: P2): Edge { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, u, n: [-u[1], u[0]], l }; }
  edges(r: P2[]) { return r.map((a, i) => this.edge(a, r[(i + 1) % r.length])); }
  /** `s` metres along an edge and `d` out of it. */
  on(e: Edge, s: number, d: number, y: number) { return this.p(e.a[0] + e.u[0] * s + e.n[0] * d, y, e.a[1] + e.u[1] * s + e.n[1] * d); }

  /** A flat piece in front of a wall. */
  panel(e: Edge, s0: number, s1: number, y0: number, y1: number, d: number, h: number, m = 0) { if (this.far && Math.min(s1 - s0, y1 - y0) < 2) return; this.S.quad(this.on(e, s0, d, y0), this.on(e, s1, d, y0), this.on(e, s1, d, y1), this.on(e, s0, d, y1), h, m); }
  /** A block that stands out of a wall from `d0` to `d1`. Its back is left out, so are the faces in `skip`: t b l r. */
  bar(e: Edge, s0: number, s1: number, y0: number, y1: number, d1: number, h: number, m = 0, d0 = 0, skip = '') {
    if (this.far && Math.min(s1 - s0, y1 - y0) < 0.75) return;
    const { S } = this, o = (s: number, d: number, y: number) => this.on(e, s, d, y);
    S.quad(o(s0, d1, y0), o(s1, d1, y0), o(s1, d1, y1), o(s0, d1, y1), h, m);
    if (!skip.includes('l')) S.quad(o(s0, d0, y0), o(s0, d1, y0), o(s0, d1, y1), o(s0, d0, y1), h, m);
    if (!skip.includes('r')) S.quad(o(s1, d1, y0), o(s1, d0, y0), o(s1, d0, y1), o(s1, d1, y1), h, m);
    if (!skip.includes('t')) S.quad(o(s0, d1, y1), o(s1, d1, y1), o(s1, d0, y1), o(s0, d0, y1), h, m);
    if (!skip.includes('b')) S.quad(o(s0, d0, y0), o(s1, d0, y0), o(s1, d1, y0), o(s0, d1, y0), h, m);
  }

  /** The same ring `d` metres further in, corner by corner. */
  inset(r: P2[], d: number): P2[] {
    const E = this.edges(r), n = r.length;
    return r.map((p, i) => { const e = E[(i + n - 1) % n], f = E[i], c = 1 + e.n[0] * f.n[0] + e.n[1] * f.n[1], k = d / Math.max(c, 0.35); return [p[0] - (e.n[0] + f.n[0]) * k, p[1] - (e.n[1] + f.n[1]) * k]; });
  }
  cap(r: P2[], y: number, h: number, m = 0) {
    const t = earcut(r.flat()), q = (i: number) => this.p(r[i][0], y, r[i][1]);
    for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i], t[i + 1], t[i + 2]], up = (r[b][0] - r[a][0]) * (r[c][1] - r[a][1]) - (r[c][0] - r[a][0]) * (r[b][1] - r[a][1]) < 0; this.S.tri(q(a), up ? q(b) : q(c), up ? q(c) : q(b), h, m); }
  }
  /** Walls around a ring that lean in by `d` from y0 to y1, with a lid. A mansard, or an attic if `d` is 0. */
  hat(r: P2[], y0: number, y1: number, d: number, h: number, m: number = M.SHINGLE, lid = h, lidM = 0) {
    const t = this.inset(r, d), n = r.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.S.quad(this.p(r[i][0], y0, r[i][1]), this.p(r[j][0], y0, r[j][1]), this.p(t[j][0], y1, t[j][1]), this.p(t[i][0], y1, t[i][1]), h, m); }
    this.cap(t, y1, lid, lidM);
    return t;
  }
  /** A moulding around a ring, `d` metres out. */
  band(r: P2[], y0: number, y1: number, d: number, h: number, m: number = M.STONE) {
    if (this.far && y1 - y0 < 1.5) return;
    const t = this.inset(r, -d), n = r.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = this.p(t[i][0], y0, t[i][1]), b = this.p(t[j][0], y0, t[j][1]), up = (q: number[]) => [q[0], y1, q[2]], A = this.p(r[i][0], y0, r[i][1]), B = this.p(r[j][0], y0, r[j][1]);
      this.S.quad(a, b, up(b), up(a), h, m); this.S.quad(up(a), up(b), up(B), up(A), h, m); this.S.quad(A, B, b, a, h, m);
    }
  }
  /** A dormer on a slope that begins at a wall: its front stands `d` out of the wall (less than 0: further in), its back runs `deep` metres into the roof. `round`: under a half circle. */
  dormer(e: Edge, s: number, w: number, y0: number, y1: number, d: number, deep: number, o: { stone: number; roof: number; round?: boolean; glass?: number }) {
    if (this.far) return;
    const { S } = this, { stone, roof, round, glass = 0x39444c } = o, a = s - w / 2, b = s + w / 2, q = (t: number, y: number, i = 0) => this.on(e, t, d - i, y), f = w * 0.17;
    if (round) {
      const N = 6, r = w / 2, P = Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI * (1 - i / N); return [s + Math.cos(t) * r, y1 - r + Math.sin(t) * r]; }), I = P.map(([x, y]) => [s + (x - s) * 0.68, y1 - r + (y - y1 + r) * 0.68]);
      S.quad(q(a, y0), q(b, y0), q(b, y1 - r), q(a, y1 - r), stone, M.STONE);
      for (let i = 0; i < N; i++) { S.tri(q(s, y1 - r), q(P[i + 1][0], P[i + 1][1]), q(P[i][0], P[i][1]), stone, M.STONE); S.quad(q(P[i][0], P[i][1]), q(P[i + 1][0], P[i + 1][1]), q(P[i + 1][0], P[i + 1][1], deep), q(P[i][0], P[i][1], deep), roof, M.STEEL); S.tri(this.on(e, s, d + 0.05, y1 - r), this.on(e, I[i + 1][0], d + 0.05, I[i + 1][1]), this.on(e, I[i][0], d + 0.05, I[i][1]), glass, M.GLASS); }
      this.panel(e, a + f, b - f, y0 + 0.35, y1 - r, d + 0.05, glass, M.GLASS);
      S.quad(q(a, y0, deep), q(a, y0), q(a, y1 - r), q(a, y1 - r, deep), roof, M.STEEL); S.quad(q(b, y0), q(b, y0, deep), q(b, y1 - r, deep), q(b, y1 - r), roof, M.STEEL);
      return;
    }
    const g = w * 0.32;
    S.quad(q(a, y0), q(b, y0), q(b, y1), q(a, y1), stone, M.STONE); S.tri(q(a, y1), q(b, y1), q(s, y1 + g), stone, M.STONE);
    this.panel(e, a + f, b - f, y0 + 0.35, y1 - 0.2, d + 0.05, glass, M.GLASS);
    S.quad(q(a, y0, deep), q(a, y0), q(a, y1), q(a, y1, deep), stone, M.STONE); S.quad(q(b, y0), q(b, y0, deep), q(b, y1, deep), q(b, y1), stone, M.STONE);
    S.quad(q(b, y1), q(b, y1, deep), q(s, y1 + g, deep), q(s, y1 + g), roof, M.SHINGLE); S.quad(q(a, y1, deep), q(a, y1), q(s, y1 + g), q(s, y1 + g, deep), roof, M.SHINGLE);
  }
  /** A balcony: a slab and a rail that one sees as a band. */
  balcony(e: Edge, s0: number, s1: number, y: number, d: number, slab: number, rail: number, high = 1.05) {
    if (this.far) return;
    this.bar(e, s0, s1, y - 0.1, y + 0.1, d, slab, M.CONCRETE);
    const { S } = this, o = (s: number, q: number, h: number) => this.on(e, s, q, h), t = y + high;
    S.quad(o(s0, d, y + 0.1), o(s1, d, y + 0.1), o(s1, d, t), o(s0, d, t), rail, 0, true); S.quad(o(s0, 0, y + 0.1), o(s0, d, y + 0.1), o(s0, d, t), o(s0, 0, t), rail, 0, true); S.quad(o(s1, d, y + 0.1), o(s1, 0, y + 0.1), o(s1, 0, t), o(s1, d, t), rail, 0, true);
  }
  /** Straight box on a roof, turned like an edge: from s0 to s1 along it, from d0 to d1 inward. */
  house(e: Edge, s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, h: number, m: number = M.CONCRETE) {
    const c = (s: number, d: number): P2 => [e.a[0] + e.u[0] * s - e.n[0] * d, e.a[1] + e.u[1] * s - e.n[1] * d];
    this.hat([c(s0, d0), c(s1, d0), c(s1, d1), c(s0, d1)], y0, y1, 0, h, m);
  }
  /** Always the same lot from 0 to 1 for a window. */
  static lot(a: number, b: number, c: number) { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); }
  /** Rooms with somebody home behind a skin of glass: by day panes like the others, lit at night. A bay every `w` metres, `n` floors from y0 on, each `h` high. */
  home(e: Edge, w: number, y0: number, n: number, h: number, d: number, share = 0.34, hue = 0x46545c) {
    if (this.far) d += 0.5; const c = Math.max(1, Math.round(e.l / w)), q = e.l / c, seed = e.a[0] + e.b[1];
    for (let i = 0; i < c; i++) for (let f = 0; f < n; f++) if (High.lot(i, f, seed) < share) { const a = i * q + 0.25, b = (i + 1) * q - 0.25, y = y0 + f * h; this.S.quad(this.on(e, a, d, y + 0.55), this.on(e, b, d, y + 0.55), this.on(e, b, d, y + h - 0.45), this.on(e, a, d, y + h - 0.45), hue, M.WINDOW); }
  }
  /** Walls of a tower that the survey has wrong, from y0 to y1: windows in every cell of `step` metres on `n` floors, plain wall around them. `open`: every so many cells a loggia,
   *  dark and with a rail in front. */
  tower(r: P2[], y0: number, y1: number, n: number, o: { wall: number; m?: number; step: number; w: number; sill: number; head: number; open?: number; rail?: number; lid?: number }) {
    const h = (y1 - y0) / n; this.hat(r, y0, y1, 0, o.wall, o.m ?? M.CONCRETE, o.lid ?? o.wall);
    for (const e of this.edges(r)) {
      const c = Math.floor((e.l - 0.35) / o.step), w = e.l / c;
      if (this.far) { for (let i = 0; i < c; i += 2) this.panel(e, (i + 0.15) * w, (i + 0.85) * w, y0 + 1, y1 - 1, 0.3, 0x6a6e6c); this.home(e, o.step * 1.5, y0, n, h, 0.4, 0.3); continue; }
      for (let i = 0; i < c; i++) for (let f = 0; f < n; f++) {
        const s = (i + 0.5) * w, y = y0 + f * h, open = o.open && c > 3 && i % o.open === 1;
        if (open) { this.panel(e, s - w * 0.44, s + w * 0.44, y + 0.1, y + h - 0.35, 0.06, 0x2b2b2c); this.balcony(e, s - w * 0.46, s + w * 0.46, y + 0.05, 0.7, o.wall, o.rail ?? 0x3a3634); } else this.panel(e, s - o.w / 2, s + o.w / 2, y + o.sill, y + h - o.head, 0.06, 0x46545c, High.lot(i, f, e.a[0]) < 0.45 ? M.WINDOW : M.GLASS);
      }
    }
  }
  /** Lines between the windows of a tower: how wide each of them is on a wall `l` metres long, the way the walls are drawn. */
  static cells(l: number, step: number) { const n = Math.max(1, Math.floor((l - 0.35) / step)); return { n, w: l / n }; }
}
