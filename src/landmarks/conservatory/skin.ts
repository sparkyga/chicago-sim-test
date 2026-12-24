import * as THREE from 'three';
import { Shape } from '../../world/build/shape';
import type { V3 } from '../halls/form';
import { G } from './glass';

const { hypot } = Math;
/** Paint of the steel: a grey green, as pale as old copper. */
export const RIB = 0x8db3a4;

/** Glass walls and roofs, with the steel that carries them. */
export class Skin {
  private pos: number[] = []; private nrm: number[] = []; private pane: number[] = []; private edge: number[] = []; private idx: number[] = [];
  /** Partitions between rooms: drawn after all other panes, or they would hide the roofs behind them. */
  private late: number[] = [];
  readonly steel: Shape;
  /** The same ribs, thinner in triangles, for the shadow map. */
  readonly cast = new Shape();
  constructor(/** Any point inside, to tell out from in. */ public core: V3, /** Add to the steel and glass of another. */ to?: Skin) { this.steel = to?.steel ?? new Shape(); if (to) { this.pos = to.pos; this.nrm = to.nrm; this.pane = to.pane; this.edge = to.edge; this.idx = to.idx; this.late = to.late; } }

  rib(a: V3, b: V3, w = 0.1, shadow = true, tone = RIB) {
    this.steel.beam(a, b, w, tone, G.PAINT);
    if (!shadow) return;
    // Two crossed blades.
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]) || 1, u = d.map((q) => q / l), s0 = hypot(u[0], u[2]) < 0.05 ? [1, 0, 0] : [-u[2], 0, u[0]], sl = hypot(s0[0], s0[2]), s = s0.map((q) => q / sl), t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], k = w * 0.75;
    for (const e of [s, t]) { const p = (q: V3, g: number) => q.map((c, i) => c + e[i] * k * g); this.cast.quad(p(a, -1), p(a, 1), p(b, 1), p(b, -1), 0); }
  }

  /** One pane field: rows of points going up. The glass draws a thin frame round every cell; real steel follows every
   *  other column (`ribs`) and the rows named by `rails`. `dir` is the way the glazing bars are counted. */
  field(rows: V3[][], o: { dir?: V3; /** How cloudy the panes are, for all rows or for each. */ milk?: number | ((i: number) => number); w?: number; tone?: number; ribs?: (j: number) => boolean; rails?: (i: number) => number; glass?: (i: number, j: number) => boolean; shadow?: boolean } = {}) {
    const R = rows.length, N = rows[0].length, { milk = 0, w = 0.1, tone } = o, cloud = typeof milk === 'number' ? () => milk : milk, mid = Math.floor(N / 2), along = (p: V3, q: V3) => hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    let v0 = 0;
    for (let i = 0; i < R; i++) {
      const v1 = i ? v0 + along(rows[i - 1][mid], rows[i][mid]) : 0;
      let u0 = 0;
      for (let j = 0; j + 1 < N && i; j++) {
        const a = rows[i - 1][j], b = rows[i - 1][j + 1], c = rows[i][j + 1], d = rows[i][j], u = o.dir ? (p: V3) => p[0] * o.dir![0] + p[1] * o.dir![1] + p[2] * o.dir![2] : null, du = along(a, b);
        if (!o.glass || o.glass(i - 1, j)) this.quad(a, b, c, d, u ? [u(a), v0, u(b), v0, u(c), v1, u(d), v1] : [u0, v0, u0 + du, v0, u0 + du, v1, u0, v1], cloud(i - 1), [du, along(d, c), v1 - v0]);
        u0 += du;
      }
      for (let j = 0; j < N && i; j++) if ((o.ribs ? o.ribs(j) : j % 2 === 0 || j === N - 1) && along(rows[i - 1][j], rows[i][j]) > 0.02) this.rib(rows[i - 1][j], rows[i][j], w, o.shadow, tone);
      const e = o.rails ? o.rails(i) : 0;
      if (e >= 0.1) for (let j = 0; j + 1 < N; j++) if (along(rows[i][j], rows[i][j + 1]) > 0.02) this.rib(rows[i][j], rows[i][j + 1], e, false, tone);
      v0 = v1;
    }
  }

  quad(a: V3, b: V3, c: V3, d: V3, uv: number[], milk: number, [w0, w1, h]: number[]) {
    const x = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], y = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
    let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const l = hypot(n[0], n[1], n[2]);
    if (l < 1e-5) return;
    const P = [a, b, c, d], m = P.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4, s[2] + p[2] / 4], [0, 0, 0]), g = n[0] * (m[0] - this.core[0]) + n[1] * (m[1] - this.core[1]) + n[2] * (m[2] - this.core[2]) < 0;
    n = n.map((q) => q / (g ? -l : l));
    const k = this.pos.length / 3;
    P.forEach((p, i) => { this.pos.push(p[0], p[1], p[2]); this.nrm.push(n[0], n[1], n[2]); this.pane.push(uv[i * 2], uv[i * 2 + 1], milk); });
    this.edge.push(0, w0, 0, h, w0, 0, 0, h, w1, 0, h, 0, 0, w1, h, 0);
    (milk < 0 ? this.late : this.idx).push(...(g ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3]));
  }

  /** The panes as one geometry that stays for the visit. */
  panes() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('pane', new THREE.Float32BufferAttribute(this.pane, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(this.edge, 4)); g.setIndex([...this.idx, ...this.late]);
    g.userData.shared = true; g.computeBoundingSphere();
    return g;
  }
}

/** Points on a straight line, `n` cells. */
export const run = (a: V3, b: V3, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => [0, 1, 2].map((k) => a[k] + ((b[k] - a[k]) * i) / n) as V3);
