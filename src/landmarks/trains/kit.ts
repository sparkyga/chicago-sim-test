import * as THREE from 'three';
import { DISPLAY, M, PANE, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import { decalMaterial } from '../../render/materials';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';

/** x0, x1, z0, z1 in the station's frame. */
export type Box = [number, number, number, number];
export const IRON = 0x4d5956, BEAM = 0x6d7a76, CONCRETE = 0xb8b3a7, PLANK = 0x9b866b, BLUE = 0x2f64ae;
/** Colours of a station: steel frames, rails, roof from above and below, the plates between the posts of a railing (0 for bars), planks, the strip along the edge, bins. */
export interface Steel { beam: number; iron: number; top: number; under: number; panel: number; plank: number; strip: number; bin: number; /** Daylight comes through the roof. */ milk?: boolean }
export const STEEL: Steel = { beam: BEAM, iron: IRON, top: 0xc9cec9, under: 0xdfe1da, panel: 0, plank: PLANK, strip: BLUE, bin: 0x3f6b57 };

/** Artwork for one station on one canvas, so all its signs are one draw call. */
export class Sheet {
  readonly canvas = document.createElement('canvas');
  readonly c: CanvasRenderingContext2D;
  private x = 0; private y = 0; private row = 0;
  private pos: number[] = []; private nrm: number[] = []; private uv: number[] = []; private idx: number[] = [];
  constructor(readonly w: number, readonly h: number) { this.canvas.width = w; this.canvas.height = h; this.c = this.canvas.getContext('2d')!; this.c.fillStyle = '#20262a'; this.c.fillRect(0, 0, w, h); }

  /** Reserve a cell and draw into it. Gives its place on the sheet. */
  cell(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): Box {
    if (this.x + w > this.w) { this.x = 0; this.y += this.row + 4; this.row = 0; }
    const x = this.x, y = this.y, c = this.c;
    if (y + h > this.h) throw new Error('sign sheet is full');
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore();
    this.x += w + 4; this.row = Math.max(this.row, h);
    const b: Box = [(x + 0.5) / this.w, (x + w - 0.5) / this.w, 1 - (y + h - 0.5) / this.h, 1 - (y + 0.5) / this.h];
    this.where.set(b, [x, y, w, h]);
    return b;
  }
  private where = new Map<Box, [number, number, number, number]>();

  /** Draw into a cell once more. The caller tells the texture. */
  again(cell: Box, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) { const [x, y, w, h] = this.where.get(cell)!, c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore(); }

  /** Hang a cell: middle, the way it faces in the frame, width and height in metres. `back` shows it from behind too. */
  hang(cell: Box, x: number, y: number, z: number, dx: number, dz: number, w: number, h: number, back = false) {
    const l = Math.hypot(dx, dz), nx = dx / l, nz = dz / l, rx = nz, rz = -nx, k = this.pos.length / 3, W = w / 2, H = h / 2; // right as read
    for (const [a, b] of [[-W, -H], [W, -H], [W, H], [-W, H]]) { this.pos.push(x + rx * a, y + b, z + rz * a); this.nrm.push(nx, 0, nz); }
    this.uv.push(cell[0], cell[2], cell[1], cell[2], cell[1], cell[3], cell[0], cell[3]);
    this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    if (back) this.hang(cell, x - nx * 0.05, y, z - nz * 0.05, -dx, -dz, w, h);
  }

  get used() { return this.idx.length > 0; }
  mesh(lit: number) {
    const g = new THREE.BufferGeometry(), t = new THREE.CanvasTexture(this.canvas);
    t.anisotropy = 4;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    const mat = decalMaterial(t, lit);
    mat.userData.own = true;
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    return m;
  }
}

/** Text that fits its width. */
export function fit(c: CanvasRenderingContext2D, t: string, x: number, y: number, max: number, px: number, color: string, weight = 750, align: CanvasTextAlign = 'center') {
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.font = `${weight} ${px}px ${DISPLAY}`;
  const w = c.measureText(t).width;
  if (w > max) c.font = `${weight} ${(px * max) / w}px ${DISPLAY}`;
  c.fillText(t, x, y);
}

/** Drop the points of a line that lie within `tol` of the straight way past them. */
function thin(p: number[][], tol: number): number[][] {
  if (p.length < 3) return p;
  const a = p[0], b = p[p.length - 1], d = b.map((v, i) => v - a[i]), l2 = d.reduce((s, v) => s + v * v, 0) || 1;
  let far = 0, at = 0;
  for (let i = 1; i + 1 < p.length; i++) { const f = p[i].reduce((s, v, j) => s + (v - a[j]) * d[j], 0) / l2, e = Math.hypot(...p[i].map((v, j) => v - a[j] - d[j] * f)); if (e > far) { far = e; at = i; } }
  return far <= tol ? [a, b] : [...thin(p.slice(0, at + 1), tol), ...thin(p.slice(at), tol).slice(1)];
}

/** Builder with the parts stations share. Heights are world heights. */
export class Kit extends Builder {
  readonly glass = new Shape();
  /** Colours of the steel and of the railings, and whether those are filled with perforated panels. A dressed station has its own. */
  steel = BEAM; bars = IRON; panels = false;
  /** Places where a stair meets a floor: no railing there. */
  readonly mouths: Box[] = [];
  /** Places to sit on benches: x, y, z in the world and the way one faces. */
  readonly seats: [number, number, number, number][] = [];
  private edges: [number[], number[]][] = [];
  /** Another make of railing for level pieces. Gives false for those that stay as usual. */
  plates: ((a: number[], b: number[], h: number) => boolean) | null = null;

  /** The rest of what a station wears: roofs, plates in the railings, planks, strip, bins. */
  look: Steel = STEEL;
  constructor(x: number, z: number, a: number) { super(x, 0, z, a); }

  /** See-through pane that nobody walks through. */
  pane(ax: number, az: number, bx: number, bz: number, y0: number, y1: number, hard = true) {
    this.glass.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], 0xffffff);
    if (hard) this.fence(ax, az, bx, bz, y0 - 0.2, y1);
  }

  /** Draw something that needs no shadow of its own: thin things, and tops, since only faces turned away from the light throw one. */
  fine(f: () => void) { if (this.inFine) { f(); return; } const a = this.draw.idx.n; this.inFine = true; f(); this.inFine = false; this.soft.push([a, this.draw.idx.n]); }
  protected inFine = false;
  protected soft: [number, number][] = [];

  /** Shadow passes draw only the first part of the triangles, so the fine ones go last. */
  override group(...extra: THREE.Object3D[]) {
    const g = super.group(...extra), m = g.children[0] as THREE.Mesh;
    if (!this.draw.v || !this.soft.length) return g;
    const from = m.geometry.index!.array, to = from.slice();
    let n = 0, at = 0;
    for (const [a, b] of this.soft) { to.set(from.subarray(at, a), n); n += a - at; at = b; }
    to.set(from.subarray(at), n); n += from.length - at;
    for (const [a, b] of this.soft) { to.set(from.subarray(a, b), at = n); n = at + b - a; }
    const solid = from.length - this.soft.reduce((k, [a, b]) => k + b - a, 0);
    m.geometry.index!.array.set(to);
    m.onBeforeShadow = () => { m.geometry.setDrawRange(0, solid); };
    m.onAfterShadow = () => { m.geometry.setDrawRange(0, Infinity); };
    return g;
  }

  /** After `group`: something that leaves out small parts when seen from `d` metres away, or null. */
  lod(): ((d: number) => void) | null { return null; }

  /** Remember the open side of a floor. It gets a railing in `guard()` unless a stair arrives there. */
  edge(ax: number, ay: number, az: number, bx: number, by: number, bz: number) { if (Math.hypot(bx - ax, bz - az) > 0.12) this.edges.push([[ax, ay, az], [bx, by, bz]]); }

  /** Railings along every remembered edge, with gaps at the mouths. Pieces that run straight on become one. */
  guard() {
    const far = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), runs: number[][][] = [];
    for (const [a, b] of this.edges) { const r = runs.find((q) => far(q[q.length - 1], a) < 0.02); if (r) r.push(b); else runs.push([a, b]); }
    for (const r of runs) {
      const p = thin(r, 0.02);
      for (let k = 0; k + 1 < p.length; k++) {
        const a = p[k], b = p[k + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1), l = far(a, b), at = (f: number) => a.map((v, i) => v + (b[i] - v) * f);
        const free = (f: number) => { const [x, , z] = at(f); return !this.mouths.some((m) => x > m[0] && x < m[1] && z > m[2] && z < m[3]); };
        let on = -1;
        for (let i = 0; i <= n; i++) {
          const ok = i < n && free((i + 0.5) / n);
          if (ok && on < 0) on = i; else if (!ok && on >= 0) { if ((i - on) * (l / n) > 0.2) { const q = at(on / n), s = at(i / n); if (!this.plates?.(q, s, 1.07)) this.railing(q[0], q[1], q[2], s[0], s[1], s[2], 1.07, 1.9, i < n || k + 2 >= p.length); } on = -1; }
        }
      }
    }
    this.edges.length = 0;
  }

  /** Posts and four rails, or two rails with plates between them. Level or sloped; the barrier follows the slope. `last` is false when another piece follows on. */
  railing(ax: number, ay: number, az: number, bx: number, by: number, bz: number, h = 1.07, step = 1.9, last = true) {
    const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / step)), D = this.draw, { panel } = this.look, p = (f: number, y: number) => [ax + (bx - ax) * f, ay + (by - ay) * f + y, az + (bz - az) * f];
    for (let i = 0; i < n + (last ? 1 : 0); i++) { const [x, y, z] = p(i / n, h / 2); D.box(x, y, z, 0.05, h, 0.05, this.bars, 0, 'tb'); }
    D.beam(p(0, h), p(1, h), 0.06, this.bars);
    if (this.panels && h > 1 && Math.abs(by - ay) < 0.05 && l > 0.6) this.sieve(p, l, h);
    else this.fine(() => {
      for (const y of panel ? [0.14] : [0.16, 0.46, 0.76]) { const t = panel ? 0.022 : 0.014; D.quad(p(0, y - t), p(1, y - t), p(1, y + t), p(0, y + t), this.bars, 0, true); } // flat strips: a beam would cost three times as much and look the same
      if (panel) for (let i = 0; i < n * 2; i++) { const a = (i + (i % 2 ? 0.05 : 0.1)) / (n * 2), b = (i + (i % 2 ? 0.9 : 0.95)) / (n * 2); D.quad(p(a, 0.2), p(b, 0.2), p(b, 0.95), p(a, 0.95), panel, M.TILE, true); } // two pierced plates between posts
    });
    const k = Math.abs(by - ay) < 0.05 ? 1 : Math.max(1, Math.ceil(Math.abs(by - ay) / 0.5));
    for (let i = 0; i < k; i++) { const q = p(i / k, 0), r = p((i + 1) / k, 0); this.fence(q[0], q[2], r[0], r[2], Math.min(q[1], r[1]) - 0.12, Math.max(q[1], r[1]) + h); }
  }

  /** Punched sheets between two rails of a level railing, three to a post. */
  private sieve(p: (f: number, y: number) => number[], l: number, h: number) {
    const n = Math.max(1, Math.round(l / 0.62)), D = this.draw;
    this.fine(() => { for (const y of [0.12, 0.98]) D.beam(p(0, y), p(1, y), 0.035, this.bars); for (let i = 0; i < n; i++) { const a = (i + 0.08) / n, b = (i + 0.92) / n; D.quad(p(a, 0.18), p(b, 0.18), p(b, h - 0.14), p(a, h - 0.14), this.bars, M.PUNCHED, true); } });
  }

  /** One flight with treads, risers, closed sides and a soffit. Heights are floor heights at both ends. */
  flight(ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, o: { rails?: boolean; color?: number; cover?: boolean; moving?: boolean } = {}): this {
    if (by < ay) return this.flight(bx, by, bz, ax, ay, az, w, o);
    const { rails = true, color = 0xa9a79f, cover = false, moving = false } = o;
    const run = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round((by - ay) / 0.175)), ux = (bx - ax) / run, uz = (bz - az) / run, d = run / n, r = (by - ay) / n, hw = w / 2, D = this.draw;
    const p = (f: number, k: number, y: number) => [ax + ux * f - uz * hw * k, y, az + uz * f + ux * hw * k];
    this.fine(() => { for (let i = 0; i < n; i++) {
      const y = ay + r * (i + 1) - (i === n - 1 ? 0.004 : 0), f0 = d * i, f1 = f0 + d; // the last one just under the floor it meets
      const g = f0 + 0.05; // nosing
      D.quad(p(f0, 1, y), p(g, 1, y), p(g, -1, y), p(f0, -1, y), moving ? 0xe0b52e : 0x6b6963);
      D.quad(p(g, 1, y), p(f1, 1, y), p(f1, -1, y), p(g, -1, y), moving ? 0x84898b : color, moving ? M.LOUVER : M.CONCRETE);
      D.quad(p(f0, -1, y - r), p(f0, 1, y - r), p(f0, 1, y), p(f0, -1, y), moving ? 0x55595b : 0x8d8b84);
    } });
    // Stringers and soffit.
    const t = moving ? 0.55 : 0.34, up = moving ? 0.95 : 0.1, col = moving ? 0x8d9396 : this.steel, wall = moving ? 0.16 : 0.09;
    for (const s of [1, -1]) {
      const k = 1 + (wall / hw), a = (f: number, kk: number, y: number) => p(f, s * kk, y), lo0 = ay - t, lo1 = by - t, hi0 = ay + r + up, hi1 = by + r + up - (moving ? 0 : r);
      const q = (m: number[][]) => (s > 0 ? D.quad(m[0], m[1], m[2], m[3], col) : D.quad(m[1], m[0], m[3], m[2], col));
      q([a(0, k, lo0), a(run, k, lo1), a(run, k, hi1), a(0, k, hi0)]);
      q([a(run, 1, lo1), a(0, 1, lo0), a(0, 1, hi0), a(run, 1, hi1)]);
      q([a(0, k, hi0), a(run, k, hi1), a(run, 1, hi1), a(0, 1, hi0)]);
      q([a(0, 1, lo0), a(0, k, lo0), a(0, k, hi0), a(0, 1, hi0)]); q([a(run, k, lo1), a(run, 1, lo1), a(run, 1, hi1), a(run, k, hi1)]);
    }
    const e = 1 + wall / hw;
    D.quad(p(0, -e, ay - t), p(run, -e, by - t), p(run, e, by - t), p(0, e, ay - t), 0x767f7b);
    D.quad(p(run, -e, by - t), p(run, -e, by), p(run, e, by), p(run, e, by - t), col);
    const [X0, , Z0] = this.world(ax, 0, az), [X1, , Z1] = this.world(bx, 0, bz);
    this.floors.ramp(X0, ay, Z0, X1, by, Z1, w + 0.1, 0.3, C.PAVED, n);
    if (rails) for (const s of [1, -1]) { const m = p(0, s * (1 + (wall / 2) / hw), ay + (moving ? 0 : 0.1)), q = p(run, s * (1 + (wall / 2) / hw), by + (moving ? 0 : 0.1)); if (moving) this.slope(m, q, 1.0); else this.railing(m[0], m[1], m[2], q[0], q[1], q[2], 0.98, 1.6); }
    if (cover) this.cover(ax, ay, az, bx, by, bz, w);
    this.mouth(ax, az, ux, uz, w); this.mouth(bx, bz, ux, uz, w);
    return this;
  }

  /** Sloped barrier without a drawing of its own. */
  private slope(a: number[], b: number[], h: number) { const k = Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / 0.5)); for (let i = 0; i < k; i++) { const q = a.map((v, j) => v + ((b[j] - v) * i) / k), r = a.map((v, j) => v + ((b[j] - v) * (i + 1)) / k); this.fence(q[0], q[2], r[0], r[2], Math.min(q[1], r[1]) - 0.12, Math.max(q[1], r[1]) + h); } }

  /** Leave the railing out where a stair of this width arrives. */
  mouth(x: number, z: number, ux: number, uz: number, w: number) { const a = Math.abs(ux) * 0.5 + Math.abs(uz) * (w / 2 + 0.06), b = Math.abs(uz) * 0.5 + Math.abs(ux) * (w / 2 + 0.06); this.mouths.push([x - a, x + a, z - b, z + b]); }

  /** Pitched roof over a flight, on posts outside the rails. */
  cover(ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, h = 2.55) {
    const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, hw = w / 2 + 0.32, D = this.draw, p = (f: number, k: number, y: number) => [ax + ux * l * f - uz * k, ay + (by - ay) * f + y, az + uz * l * f + ux * k];
    const n = Math.max(1, Math.round(l / 3.6));
    for (let i = 0; i <= n; i++) for (const s of [1, -1]) D.beam(p(i / n, s * (w / 2 + 0.05), 0.1), p(i / n, s * (w / 2 + 0.05), h), 0.08, this.steel);
    for (let i = 0; i <= n; i++) D.beam(p(i / n, -hw, h - 0.04), p(i / n, hw, h - 0.04), 0.09, this.steel);
    this.sheet(p(0, -hw, h), p(1, -hw, h), p(1, hw, h), p(0, hw, h));
    const q = [p(0, -hw, h), p(1, -hw, h), p(1, hw, h), p(0, hw, h)].map((v) => this.world(v[0], v[1] + 0.06, v[2]));
    this.floors.quad(q[0], q[1], q[2], q[3], 0.12);
  }

  /** Thin roof panel between four corners in order around it (seen from above, clockwise or not). `rim` says which of its sides,
   *  counted from a to b, are open; the others meet another panel. */
  sheet(a: number[], b: number[], c: number[], d: number[], rim = [true, true, true, true], top = this.look.top, under = this.look.under) {
    const { milk } = this.look, beam = this.steel;
    const up = (v: number[]) => [v[0], v[1] + 0.06, v[2]], dn = (v: number[]) => [v[0], v[1] - 0.05, v[2]], D = this.draw, same = (c[2] - a[2]) * (d[0] - b[0]) - (c[0] - a[0]) * (d[2] - b[2]) > 0;
    const [A, B, E, F] = same ? [a, b, c, d] : [d, c, b, a], open = same ? rim : [rim[2], rim[1], rim[0], rim[3]];
    D.quad(dn(F), dn(E), dn(B), dn(A), under, milk ? M.MILKY : 0);
    this.fine(() => { D.quad(up(A), up(B), up(E), up(F), top, M.CORRUGATED); [[A, B], [B, E], [E, F], [F, A]].forEach(([m, n], i) => { if (open[i]) D.quad(dn(m), dn(n), up(n), up(m), beam); }); });
  }

  /** Level or gently sloped floor between two sections. `h` gives the height at a point. */
  slab(xa: number, xb: number, za0: number, za1: number, zb0: number, zb1: number, h: (x: number, z: number) => number, th: number, color: number, code: number, walk = true) {
    const a = [xa, h(xa, za0), za0], b = [xb, h(xb, zb0), zb0], c = [xb, h(xb, zb1), zb1], d = [xa, h(xa, za1), za1], D = this.draw;
    this.fine(() => D.quad(d, c, b, a, color, code));
    if (!walk) return;
    const dn = (p: number[]) => [p[0], p[1] - th, p[2]];
    D.quad(dn(a), dn(b), dn(c), dn(d), 0x8a877e, M.CONCRETE);
    this.floors.quad(this.world(a[0], a[1], a[2]), this.world(b[0], b[1], b[2]), this.world(c[0], c[1], c[2]), this.world(d[0], d[1], d[2]), th, C.PLATFORM);
  }

  /** Vertical face from (ax, az) to (bx, bz), hanging `th` below two floor heights, seen from the right-hand side of that direction. */
  skirt(ax: number, ay: number, az: number, bx: number, by: number, bz: number, th: number, color = 0x9b978c, code: number = M.CONCRETE) { this.fine(() => this.draw.quad([ax, ay - th, az], [bx, by - th, bz], [bx, by, bz], [ax, ay, az], color, code)); }

  /** Panes and signs, for `built`. */
  meshes(sheet?: Sheet, lit = 0.55) {
    const out: THREE.Object3D[] = [];
    if (this.glass.v) { const m = solid(this.glass); m.material = PANE; m.castShadow = false; m.renderOrder = 2; out.push(m); }
    if (sheet?.used) out.push(sheet.mesh(lit));
    return out;
  }
}
