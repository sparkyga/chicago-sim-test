import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { Builder } from '../../game/builder';
import { decalMaterial } from '../../render/materials';
import { C } from '../../world/classes';
import { BREAKS, OX, OZ, at, out } from './plan';

/** Colours of the ballpark. */
export const PAINT = {
  steel: 0x2f5b45, grille: 0x5d8c75, seat: 0x265a3c, cream: 0xe8dfc7, creamDark: 0xcfc4a8, white: 0xefece2, brick: 0xa15a45, tile: 0x9d4b36, wood: 0x8a6a48,
  concrete: 0xbab5a9, floor: 0xa39e93, dark: 0x3b403d, roof: 0xdddcd6, red: 0xc2272d, blue: 0x24478f, black: 0x20231f, brass: 0xb89a55, bronze: 0x6f5a3c, stone: 0xd2cabb,
};
/** Darker (below 1) or lighter version of a colour, for shade that never moves, such as under a deck. */
export const shade = (h: number, f: number) => [16, 8, 0].reduce((o, s) => o | (Math.min(255, Math.round(((h >> s) & 255) * f)) << s), 0);

/** Metres by which the top of a stair runs on under the floor it leads to. Where the stands bend the two are not parallel, and one side would gape. */
export const TUCK = 0.06;

/** A height at frame k and offset s, or one height for all. */
export type Y = number | ((k: number, s: number) => number);
const yOf = (y: Y, k: number, s: number) => (typeof y === 'number' ? y : y(k, s));
/** Frames between two positions at which something changes, or every frame with `all`; both ends included. */
export const frames = (a: number, b: number, all = false) => { const r = [a]; for (let k = Math.floor(a) + 1; k < b - 1e-6; k++) if (k > a + 1e-6 && (all || BREAKS.has(k))) r.push(k); r.push(b); return r; };

/** Builder that also thinks in frames (k) and metres outward (s) of the grandstand. Its own frame is the world's, moved to OX, OZ. */
export class Kit extends Builder {
  /** With `fine`, long pieces are cut at every frame, for light that changes along them. */
  constructor(readonly fine = false) { super(OX, 0, OZ, 0); }
  /** A few sheets that are seen from both sides go into the first mesh, once for each side. That saves a draw call. */
  group(...extra: THREE.Object3D[]) {
    const T = this.thin, D = this.draw;
    if (T.v && T.idx.n < 2700) {
      for (const side of [1, -1]) {
        const o = D.v, p = T.pos.a, n = T.nrm.a, c = T.col.a, t = T.idx.a;
        for (let i = 0; i < T.v; i++) { D.pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); D.nrm.push(n[i * 4] * side, n[i * 4 + 1] * side, n[i * 4 + 2] * side, 0); D.col.push(c[i * 4], c[i * 4 + 1], c[i * 4 + 2], c[i * 4 + 3]); }
        for (let i = 0; i < T.idx.n; i += 3) D.idx.push(o + t[i], o + t[i + (side > 0 ? 1 : 2)], o + t[i + (side > 0 ? 2 : 1)]);
        D.v += T.v;
      }
      T.v = 0;
    }
    return super.group(...extra);
  }
  /** Local corner from a world position. */
  w(x: number, y: number, z: number) { return [x - OX, y, z - OZ]; }
  /** Local corner from a stand position. */
  p(k: number, s: number, y: number) { const [x, z] = at(k, s); return [x - OX, y, z - OZ]; }

  /** Level or sloping sheet between two offsets, seen from above, or from below. */
  sheet(k0: number, k1: number, s0: number, s1: number, y: Y, color: number, code = 0, below = false) {
    const f = frames(k0, k1, this.fine);
    for (let i = 0; i + 1 < f.length; i++) {
      const [a, b] = [f[i], f[i + 1]], q = [this.p(a, s0, yOf(y, a, s0)), this.p(a, s1, yOf(y, a, s1)), this.p(b, s1, yOf(y, b, s1)), this.p(b, s0, yOf(y, b, s0))];
      if (below) q.reverse();
      this.draw.quad(q[0], q[1], q[2], q[3], color, code);
    }
    return this;
  }
  /** Upright face at offset s, seen from the field side, or from the street side with `street`. */
  face(k0: number, k1: number, s: number, y0: Y, y1: Y, color: number, code = 0, street = false) {
    const f = frames(k0, k1, this.fine);
    for (let i = 0; i + 1 < f.length; i++) {
      const [a, b] = street ? [f[i], f[i + 1]] : [f[i + 1], f[i]];
      this.draw.quad(this.p(a, s, yOf(y0, a, s)), this.p(b, s, yOf(y0, b, s)), this.p(b, s, yOf(y1, b, s)), this.p(a, s, yOf(y1, a, s)), color, code);
    }
    return this;
  }
  /** Upright face across the stand at frame k, seen from the left field side, or from the right with `right`. */
  end(k: number, s0: number, s1: number, y0: Y, y1: Y, color: number, code = 0, right = false) {
    const [a, b] = right ? [s1, s0] : [s0, s1];
    this.draw.quad(this.p(k, a, yOf(y0, k, a)), this.p(k, b, yOf(y0, k, b)), this.p(k, b, yOf(y1, k, b)), this.p(k, a, yOf(y1, k, a)), color, code);
    return this;
  }
  /** Floor to walk on. */
  walk(k0: number, k1: number, s0: number, s1: number, y: Y, th = 0.25, cls: number = C.PAVED) {
    const f = frames(k0, k1, this.fine), g = (k: number, s: number): number[] => { const [x, z] = at(k, s); return [x, yOf(y, k, s), z]; };
    for (let i = 0; i + 1 < f.length; i++) this.floors.quad(g(f[i], s0), g(f[i], s1), g(f[i + 1], s1), g(f[i + 1], s0), th, cls);
    return this;
  }
  /** Solid volume between two offsets, not drawn. */
  mass(k0: number, k1: number, s0: number, s1: number, y0: number, y1: Y) {
    const f = frames(k0, k1, this.fine);
    for (let i = 0; i + 1 < f.length; i++) { const c = [[f[i], s0], [f[i], s1], [f[i + 1], s1], [f[i + 1], s0]]; this.block(c.map(([k, s]): [number, number] => { const q = this.p(k, s, 0); return [q[0], q[2]]; }), y0, Math.max(...c.map(([k, s]) => yOf(y1, k, s)))); }
    return this;
  }
  /** Wall along the stand: both faces, top and ends, and solid. */
  wallK(k0: number, k1: number, s0: number, s1: number, y0: Y, y1: Y, color: number, code = 0) {
    this.face(k0, k1, s0, y0, y1, color, code).face(k0, k1, s1, y0, y1, color, code, true).sheet(k0, k1, s0, s1, y1, color, code);
    this.end(k0, s0, s1, y0, y1, color, code).end(k1, s0, s1, y0, y1, color, code, true);
    return this.mass(k0, k1, s0, s1, Math.min(yOf(y0, k0, s0), yOf(y0, k1, s1)), y1);
  }
  /** Box standing on the line of frame k: `ds` metres along the frame, `dk` across it. */
  boxK(k: number, s: number, y0: number, y1: number, ds: number, dk: number, color: number, code = 0, solid = true, skip = 'b') {
    const [x, z] = at(k, s), [nx, nz] = out(k), D = this.draw;
    D.at(x - OX, 0, z - OZ, Math.atan2(-nz, nx)).box(0, (y0 + y1) / 2, 0, ds, y1 - y0, dk, color, code, skip);
    D.at(0, 0, 0, 0);
    if (solid) this.block([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): [number, number] => [x - OX + (nx * ds * a - nz * dk * b) / 2, z - OZ + (nz * ds * a + nx * dk * b) / 2]), y0, y1);
    return this;
  }
  /** Square bar between two local corners, a hollow tube unless `ends` closes it: 1 the first end, 2 the last one, 3 both. `skip` leaves out the side against a roof: 0 the lower one, 2 the upper one. */
  bar(a: number[], b: number[], w: number, color: number, code = 0, ends = 0, skip = -1) {
    this.draw.beam(a, b, w, color, code, skip);
    if (!ends) return this;
    // The same corners as in Shape.beam.
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, u = d.map((q) => q / l), h = Math.hypot(u[2], u[0]), s = h < 0.05 ? [1, 0, 0] : [-u[2] / h, 0, u[0] / h], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    const c = (p: number[], i: number, j: number) => p.map((q, e) => q + ((s[e] * i + t[e] * j) * w) / 2);
    if (ends & 1) this.draw.quad(c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1), color, code);
    if (ends & 2) this.draw.quad(c(b, -1, 1), c(b, 1, 1), c(b, 1, -1), c(b, -1, -1), color, code);
    return this;
  }
  /** Thin member of a truss: two crossed strips, half the cost of a bar and the same from a few metres away. */
  rod(a: number[], b: number[], w: number, color: number) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, u = d.map((q) => q / l), n = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], s = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], m = Math.hypot(s[0], s[1], s[2]), t = s.map((q) => q / m), r = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]];
    this.strip(a, b, w, t, color); return this.strip(a, b, w, r, color);
  }
  /** Flat strip between two corners, drawn from both sides: grilles and thin bars. `n` is the direction it faces. */
  strip(a: number[], b: number[], w: number, n: number[], color: number, code = 0) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], c = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], l = (Math.hypot(c[0], c[1], c[2]) || 1) * 2 / w, u = c.map((q) => q / l);
    this.thin.quad([a[0] - u[0], a[1] - u[1], a[2] - u[2]], [b[0] - u[0], b[1] - u[1], b[2] - u[2]], [b[0] + u[0], b[1] + u[1], b[2] + u[2]], [a[0] + u[0], a[1] + u[1], a[2] + u[2]], color, code);
    return this;
  }
  /** Railing through local corners at floor height: posts, a top rail and two thinner ones. Stops people. */
  handrail(pts: number[][], h = 1.07, color = PAINT.steel, gap = 1.9) {
    const long = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[2] - pts[i][2]) >= 0.05), first = long.indexOf(true), last = long.lastIndexOf(true);
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / gap)), up = (p: number[], y: number) => [p[0], p[1] + y, p[2]];
      if (!long[i]) continue;
      for (let j = i ? 1 : 0; j <= n; j++) { const f = j / n, q = a.map((v, e) => v + (b[e] - v) * f); this.draw.beam(q, up(q, h), 0.05, color); }
      { const past = (p: number[], q: number[], on: boolean) => up(on ? p.map((v, e) => v + ((v - q[e]) / l) * 0.026) : p, h); this.bar(past(a, b, i === first), past(b, a, i === last), 0.06, color, 0, 3); } // over the tops of the end posts, and closed where the rail turns a corner
      const m = [b[2] - a[2], 0, a[0] - b[0]];
      for (const y of [h * 0.36, h * 0.68]) this.strip(up(a, y), up(b, y), 0.035, m, color);
      this.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h);
    }
    return this;
  }
  /** Railing along the stand at offset s. */
  railK(k0: number, k1: number, s: number, y: Y, h = 1.07, color = PAINT.steel) { return this.handrail(frames(k0, k1, this.fine).map((k) => this.p(k, s, yOf(y, k, s))), h, color); }
  /** Sheet over a grid of local corners, `p[i][j]` with i to the reader's right and j up, shaded as one soft surface. */
  soft(p: number[][][], color: (i: number, j: number) => number, code: number, keep: (i: number, j: number) => boolean) {
    const D = this.draw, o = D.v, n = p[0].length, last = p.length - 1;
    p.forEach((col, i) => col.forEach((v, j) => {
      const a = p[Math.max(0, i - 1)][j], b = p[Math.min(last, i + 1)][j], c = col[Math.max(0, j - 1)], d = col[Math.min(n - 1, j + 1)], u = b.map((q, e) => q - a[e]), w = d.map((q, e) => q - c[e]);
      const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = (Math.hypot(m[0], m[1], m[2]) || 1) / 127, h = color(i, j);
      D.pos.push(v[0], v[1], v[2]); D.nrm.push(m[0] / l, m[1] / l, m[2] / l, 0); D.col.push((h >> 16) & 255, (h >> 8) & 255, h & 255, code); D.v++;
    }));
    for (let i = 0; i < last; i++) for (let j = 0; j + 1 < n; j++) if (keep(i, j)) { const q = o + i * n + j, r = q + n; if ((i + j) % 2) D.idx.push(q, r, r + 1, q, r + 1, q + 1); else D.idx.push(q, r, q + 1, r, r + 1, q + 1); }
    return this;
  }
  /** Stairs between two local corners of their middle line: drawn as steps with closed sides, walked as a slope. */
  flight(a: number[], b: number[], width: number, color: number, code = 0) { return this.stairs(a[0], a[1], a[2], b[0], b[1], b[2], width, color, code); }
  /** The same standing free, with a string on both sides and closed below. From the lower end to the upper one. */
  freeFlight(a: number[], b: number[], width: number, color: number, code: number, string: number, below: number) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l, p = (e: number[], o: number, y: number) => [e[0] + nx * o, e[1] + y, e[2] + nz * o], D = this.draw, w = width / 2, W = w + 0.05, lo = -0.32, hi = 0.2;
    D.quad(p(b, -W, lo), p(b, W, lo), p(a, W, lo), p(a, -W, lo), below, code); D.quad(p(b, W, lo), p(b, -W, lo), p(b, -W, 0), p(b, W, 0), below, code);
    for (const s of [1, -1]) { const q = (o: number, y0: number, y1: number, flip: boolean) => { const c = [p(a, o, y0), p(b, o, y0), p(b, o, y1), p(a, o, y1)]; if (flip) c.reverse(); D.quad(c[0], c[1], c[2], c[3], string); }; q(s * W, lo, hi, s < 0); q(s * w, -0.1, hi, s > 0); const t = [p(a, s * w, hi), p(a, s * W, hi), p(b, s * W, hi), p(b, s * w, hi)]; if (s < 0) t.reverse(); D.quad(t[0], t[1], t[2], t[3], string); for (const [e, f] of [[a, 1], [b, -1]] as const) { const c = [p(e, s * w, lo), p(e, s * W, lo), p(e, s * W, hi), p(e, s * w, hi)]; if (s * f < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], string); } }
    return this.flight(a, b, width, color, code);
  }
}

/** A piece of the sheet of lettering, in pixels from its top left corner. */
export interface Region { x: number; y: number; w: number; h: number }
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** All lettering and artwork of a part of the park on one sheet, so that it takes two draw calls: one lit at night, one not.
 *  Pieces are drawn at the end, when it is known how large the sheet has to be. */
export class Signs {
  private x = 2; private y = 2; private row = 0;
  private known = new Map<string, Region & { draw: Draw }>();
  private geo = [0, 1].map(() => ({ pos: [] as number[], nrm: [] as number[], uv: [] as number[], idx: [] as number[] }));

  constructor(private W = 1024) {}

  /** Reserve a piece `w` by `h` pixels and draw on it. The same key gives the same piece again. */
  art(key: string, w: number, h: number, draw: Draw): Region {
    const old = this.known.get(key);
    if (old) return old;
    if (this.x + w + 2 > this.W) { this.x = 2; this.y += this.row + 3; this.row = 0; }
    const r = { x: this.x, y: this.y, w, h, draw };
    this.x += w + 3; this.row = Math.max(this.row, h);
    this.known.set(key, r);
    return r;
  }
  /** One or more lines of lettering on a coloured board, `h` pixels high for a board of that shape. */
  text(lines: string | string[], aspect: number, fg: string, bg: string | null, px = 64, o: { weight?: number; edge?: string; size?: number; font?: string } = {}): Region {
    const L = typeof lines === 'string' ? [lines] : lines;
    return this.art([...L, aspect.toFixed(2), fg, bg, px, o.weight, o.edge, o.size].join('|'), Math.round(px * aspect), px, (c, w, h) => {
      if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
      if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = h * 0.07; c.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
      c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
      const m = o.edge ? h * 0.12 : h * 0.03, H = h - 2 * m;
      L.forEach((t, i) => {
        let s = (H / L.length) * (o.size ?? 0.8);
        const font = () => `${o.weight ?? 700} ${s}px ${o.font ?? DISPLAY}`;
        c.font = font(); s *= Math.min(1, (w - 2 * m - h * 0.08) / c.measureText(t).width); c.font = font();
        c.fillText(t, w / 2, m + (H * (i + 0.54)) / L.length);
      });
    });
  }
  /** Hang a piece up: middle of the board, the reader's right and up as unit directions, and its size in metres. */
  put(r: Region, mid: number[], right: number[], up: number[], w: number, h: number, lit = false) {
    const g = this.geo[lit ? 1 : 0], o = g.pos.length / 3, n = [right[1] * up[2] - right[2] * up[1], right[2] * up[0] - right[0] * up[2], right[0] * up[1] - right[1] * up[0]];
    for (const [a, b, u, v] of [[-1, -1, r.x + 0.5, r.y + r.h - 0.5], [1, -1, r.x + r.w - 0.5, r.y + r.h - 0.5], [1, 1, r.x + r.w - 0.5, r.y + 0.5], [-1, 1, r.x + 0.5, r.y + 0.5]]) { g.pos.push(...[0, 1, 2].map((i) => mid[i] + (right[i] * a * w + up[i] * b * h) / 2)); g.nrm.push(...n); g.uv.push(u, v); }
    g.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    return this;
  }
  /** Meshes for everything hung so far. */
  meshes(level = 1): THREE.Mesh[] {
    const e = document.createElement('canvas'), H = Math.ceil((this.y + this.row + 2) / 4) * 4;
    e.width = this.W; e.height = H;
    const c = e.getContext('2d')!;
    for (const r of this.known.values()) { c.save(); c.translate(r.x, r.y); c.beginPath(); c.rect(0, 0, r.w, r.h); c.clip(); r.draw(c, r.w, r.h); c.restore(); }
    const t = new THREE.CanvasTexture(e);
    t.anisotropy = 4;
    return this.geo.flatMap((g, i) => {
      if (!g.idx.length) return [];
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.nrm, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv.map((v, k) => (k % 2 ? 1 - v / H : v / this.W)), 2)); b.setIndex(g.idx);
      const mat = decalMaterial(t, i ? level : 0);
      mat.userData.own = true;
      const m = new THREE.Mesh(b, mat);
      m.receiveShadow = !i;
      return [m];
    });
  }
}
/** The reader's right for a board at frame k that faces the field, or the street. */
export const readK = (k: number, street = false): number[] => { const [x, z] = out(k); return street ? [z, 0, -x] : [-z, 0, x]; };
export const UP = [0, 1, 0];
