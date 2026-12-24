import earcut from 'earcut';
import * as THREE from 'three';
import { M, PANE } from '../../game/art';
import { lambert } from '../../render/materials';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { inRing } from '../../world/collision';
import { ART, ART_LIT, Prints, shapeOf, zooMesh } from './art';
import { NearShadow } from './cast';
import type { P2 } from './life';

/** Water seen from the side: a plain veil, evenly lit, without the reflections of glass. */
export const veil = (tint: number, opacity: number) => lambert({ name: 'zoo-veil', color: '', glow: '' }, { color: tint, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
export function veils(s: Shape, m: THREE.Material) {
  const g = geometry(s.done()), n = g.getAttribute('normal'), o = new THREE.Mesh(g, m);
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  o.renderOrder = 3;
  return o;
}
const DEEP = veil(0x1d7f96, 0.4);
export const STEEL = 0x39423f, TIMBER = 0x7d5c3f, STONE = 0xa9a294, ROCK = 0x968c7e, WALK = 0xd2c6ae, LOG = 0x8f806b, TEAL = 0x1d8f82, CRAG = 0x7e7365;
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

interface FenceOpts { /** 'split' is the one the visitors lean on: weathered round logs between posts, and behind it teal wire, on the side of the ring `inside`. Toward the rings `beside` there is only the wire. */ style: 'mesh' | 'wood' | 'glass' | 'rail' | 'low' | 'split'; inside?: P2[]; beside?: P2[][]; h?: number; color?: number; span?: number; /** Gaps to walk through, as [x, z, half width]. */ gates?: [number, number, number][] }

/** Builds things that stand on uneven ground, in world coordinates, into one mesh and one sheet of glass. */
export class Kit {
  readonly B: Builder;
  readonly prints = new Prints();
  readonly glass = new Shape();
  /** Panes of deep water. */
  readonly deep = new Shape();

  constructor(readonly g: Game, readonly x0: number, readonly z0: number) { this.B = new Builder(x0, 0, z0, 0); }

  get S() { return this.B.draw; }
  /** Height of the bare ground. */
  y(x: number, z: number) { return this.g.world.surface(x, z).y; }
  /** World to the mesh's own frame. */
  p(x: number, y: number, z: number): [number, number, number] { return [x - this.x0, y, z - this.z0]; }
  private solid(ax: number, az: number, bx: number, bz: number, y0: number, y1: number) { this.B.fence(ax - this.x0, az - this.z0, bx - this.x0, bz - this.z0, y0, y1); }

  /** Unseen edge between two heights, where a roof or a bank people can reach borders an enclosure. */
  hold(line: P2[], y0: number, y1: number) { for (let i = 1; i < line.length; i++) this.solid(...line[i - 1], ...line[i], y0, y1); return this; }

  /** Fence along a line of points, following the ground. */
  fence(line: P2[], o: FenceOpts) {
    const S = this.S, tall = o.h ?? { mesh: 2.4, wood: 1.35, glass: 2.1, rail: 1.07, low: 1.1, split: 1.18 }[o.style], step = o.span ?? { mesh: 2.7, wood: 2.9, glass: 2.4, rail: 2.2, low: 2.9, split: 3 }[o.style], c = o.color ?? { mesh: STEEL, wood: TIMBER, glass: STEEL, rail: STEEL, low: STEEL, split: LOG }[o.style];
    const cut = (x: number, z: number) => (o.gates ?? []).some(([gx, gz, w]) => Math.hypot(x - gx, z - gz) < w);
    // Points along the way, with extra ones at the edges of gates.
    const pts: [number, number, boolean][] = [];
    line.forEach(([x, z], i) => {
      if (!i) { pts.push([x, z, false]); return; }
      const [ax, az] = line[i - 1], l = Math.hypot(x - ax, z - az), marks = [0, l];
      for (const [gx, gz, w] of o.gates ?? []) { const t = ((gx - ax) * (x - ax) + (gz - az) * (z - az)) / (l * l || 1), d = Math.hypot(ax + (x - ax) * t - gx, az + (z - az) * t - gz); if (d < w && t * l > -w && t * l < l + w) { const q = Math.sqrt(w * w - d * d); for (const m of [t * l - q, t * l + q]) if (m > 0.05 && m < l - 0.05) marks.push(m); } }
      marks.sort((a, b) => a - b);
      for (let k = 1; k < marks.length; k++) { const a = marks[k - 1], b = marks[k], n = Math.max(1, Math.round((b - a) / step)); for (let j = 1; j <= n; j++) { const d = a + ((b - a) * j) / n, m = (a + ((b - a) * (j - 0.5)) / n) / l; pts.push([ax + ((x - ax) * d) / l, az + ((z - az) * d) / l, cut(ax + (x - ax) * m, az + (z - az) * m)]); } }
    });
    const Y = pts.map(([x, z]) => this.y(x, z));
    // Where the ground beside the fence is higher than the ground under it, the fence is measured from there.
    const H = pts.map(([x, z], i) => { const [px, pz] = pts[Math.max(0, i - 1)], [qx, qz] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(qx - px, qz - pz) || 1; let h = Y[i]; for (const d of [-1.6, -0.8, 0.8, 1.6]) for (const u of [-1, 0, 1]) h = Math.max(h, this.y(x - ((qz - pz) / l) * d + ((qx - px) / l) * u, z + ((qx - px) / l) * d + ((qz - pz) / l) * u)); return h; });
    const T = pts.map((_, i) => Math.max(tall, H[i] + Math.min(tall, 1.07) - Y[i]));
    // How high a running leap can be when it crosses here, from a bank up to nine metres away on either side: 9 m/s forward, 1.09 m up after a third of a second.
    const leap = pts.map(([x, z], i) => {
      const [px, pz] = pts[Math.max(0, i - 1)], [qx, qz] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(qx - px, qz - pz) || 1, u = (qx - px) / l, v = (qz - pz) / l;
      let h = -Infinity;
      for (let d = 2; d <= 9; d += 1) { const t = d / 9, up = t < 0.33 ? 1.09 : 6.6 * t - 10 * t * t; for (const s of [-1, 1]) for (const k of [-0.6, 0, 0.6]) h = Math.max(h, this.y(x + (u * k - v * s * 0.8) * d, z + (v * k + u * s * 0.8) * d) + up); }
      return h + 0.9; // feet pass over an edge a quarter of a metre higher while in the air, and the bank is only sampled here and there
    });
    // Down a bank the top comes down more gently than the ground.
    if (o.style !== 'wood' && o.style !== 'split') for (const w of [1, -1]) for (let i = w > 0 ? 1 : pts.length - 2; i >= 0 && i < pts.length; i += w) { const j = i - w, l = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); T[i] = Math.max(T[i], Y[j] + T[j] - 0.4 * l - Y[i]); }
    const post = (i: number, h: number, w: number, code = 0) => { const [x, z] = pts[i]; S.box(x - this.x0, Y[i] + h / 2 - 0.15, z - this.z0, w, h + 0.3, w, c, code, 'b'); };
    const closed = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.1;
    for (let i = 0; i < pts.length; i++) {
      const lone = (i === 0 ? pts[1]?.[2] : i === pts.length - 1 ? pts[i][2] : pts[i][2] && pts[i + 1][2]);
      if (!(closed && i === pts.length - 1) && !lone) { if (o.style === 'split') post(i, T[i] + 0.06 + 0.08 * hash(i * 3.1 + pts[0][0]), 0.17, M.BOARDS); else post(i, o.style === 'wood' ? T[i] + 0.08 : T[i] + 0.03, o.style === 'wood' ? 0.13 : 0.07, o.style === 'wood' ? M.BOARDS : 0); }
      if (!i || pts[i][2]) continue;
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], ya = Y[i - 1], yb = Y[i], ta = T[i - 1], tb = T[i], a = (h: number) => this.p(ax, ya + h, az), b = (h: number) => this.p(bx, yb + h, bz);
      switch (o.style) {
        case 'mesh': case 'low': S.quad(a(-0.12), b(-0.12), b(tb), a(ta), c, M.CHAINLINK, true); S.beam(a(ta), b(tb), 0.045, c); break;
        case 'wood': for (const k of [0.36, 0.7, 1]) S.beam(a(ta * k - 0.07), b(tb * k - 0.07), 0.095, c); break;
        case 'split': { // Ends of the logs lie side by side in the posts, now on this side, now on that. Each one has its own bend.
          const l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l, R = o.inside ? this.ringOf(o.inside) : null;
          const lone = R && (o.beside ?? []).some((q) => { const mx = (ax + bx) / 2, mz = (az + bz) / 2, d = inRing(R, mx - uz * 0.6, mz + ux * 0.6) ? -0.8 : 0.8; return inRing(this.ringOf(q), mx - uz * d, mz + ux * d); });
          if (!lone) for (const [j, k] of [0.34, 0.66, 0.96].entries()) {
            const e = (hash(i * 7.3 + j * 1.9 + ax) - 0.5) * 0.07, s = (i + j) % 2 ? 0.035 : -0.035, r = 0.066 + 0.016 * hash(i * 2.7 + j * 5.1 + az), q = (d: number, y: number, w: number) => this.p(ax + ux * d - uz * w, y, az + uz * d + ux * w), y0 = ya + ta * k - 0.04, y1 = yb + tb * k - 0.04;
            S.tube(j < 2 ? [q(-0.13, y0, s), q(l + 0.13, y1, s)] : [q(-0.13, y0, s), q(l * 0.5, (y0 + y1) / 2 + e, s + e * 0.5), q(l + 0.13, y1, s)], j < 2 ? [r, r * 0.86] : [r * 0.8, r, r * 0.76], j < 2 ? 4 : 5, shadeOf(c, 0.86 + 0.26 * hash(i * 4.9 + j + bz)), M.BOARDS);
          }
          if (!R) break;
          // The wire stands half a metre further in, where nobody can lean on it.
          const off = (n: number): P2 => { let u = 0, v = 0; for (const [m0, m1] of [[n - 1, n], [n, n + 1]]) { const A = pts[m0], B = pts[m1]; if (!A || !B) continue; const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L, w = inRing(R, (A[0] + B[0]) / 2 + nx * 0.5, (A[1] + B[1]) / 2 + nz * 0.5) ? 1 : -1; u += nx * w; v += nz * w; } const L = Math.hypot(u, v) || 1; return [pts[n][0] + (u / L) * 0.55, pts[n][1] + (v / L) * 0.55]; };
          const A = off(i - 1), B = off(i), g0 = this.y(...A), g1 = this.y(...B), w = (P: P2, y: number) => this.p(P[0], y, P[1]);
          S.quad(w(A, g0 - 0.08), w(B, g1 - 0.08), w(B, g1 + 1.32), w(A, g0 + 1.32), TEAL, M.CHAINLINK, true); S.quad(w(A, g0 + 1.29), w(B, g1 + 1.29), w(B, g1 + 1.35), w(A, g0 + 1.35), TEAL, 0, true); { const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = ((B[0] - A[0]) / L) * 0.034, v = ((B[1] - A[1]) / L) * 0.034, up = (P: P2, g: number) => S.quad(w([P[0] - u, P[1] - v], g - 0.2), w([P[0] + u, P[1] + v], g - 0.2), w([P[0] + u, P[1] + v], g + 1.37), w([P[0] - u, P[1] - v], g + 1.37), TEAL, 0, true); up(B, g1); if (i === 1 || pts[i - 1][2]) up(A, g0); }
          break;
        }
        case 'rail': for (const k of [0.5, 1]) S.beam(a(ta * k), b(tb * k), 0.045, c); break;
        case 'glass': this.kerb(ax, az, bx, bz, ya, yb, 0.42, 0.26); this.glass.quad(a(0.42), b(0.42), b(tb), a(ta), 0xffffff); S.beam(a(ta), b(tb), 0.055, c); break;
      }
      // Nobody gets over it with a jump. The camera passes through.
      this.solid(ax, az, bx, bz, Math.min(ya, yb) - 0.6, Math.max(ya + ta, yb + tb, H[i - 1] + 3.1, H[i] + 3.1, leap[i - 1], leap[i]));
    }
    return this;
  }

  /** Low stone wall between two points. */
  private kerb(ax: number, az: number, bx: number, bz: number, ya: number, yb: number, h: number, w: number, color = STONE, code: number = M.STONE) {
    const l = Math.hypot(bx - ax, bz - az) || 1, nx = (-(bz - az) / l) * (w / 2), nz = ((bx - ax) / l) * (w / 2), S = this.S, q = (x: number, y: number, z: number, k: number) => this.p(x + nx * k, y, z + nz * k);
    S.quad(q(ax, ya - 0.4, az, 1), q(bx, yb - 0.4, bz, 1), q(bx, yb + h, bz, 1), q(ax, ya + h, az, 1), color, code); S.quad(q(bx, yb - 0.4, bz, -1), q(ax, ya - 0.4, az, -1), q(ax, ya + h, az, -1), q(bx, yb + h, bz, -1), color, code);
    S.quad(q(ax, ya + h, az, 1), q(bx, yb + h, bz, 1), q(bx, yb + h, bz, -1), q(ax, ya + h, az, -1), color, code);
    S.quad(q(bx, yb - 0.4, bz, 1), q(bx, yb - 0.4, bz, -1), q(bx, yb + h, bz, -1), q(bx, yb + h, bz, 1), color, code); S.quad(q(ax, ya - 0.4, az, -1), q(ax, ya - 0.4, az, 1), q(ax, ya + h, az, 1), q(ax, ya + h, az, -1), color, code);
  }

  /** Level polygon, seen from above (or from below with up = false). Its edge can be of any shape. */
  flat(ring: P2[], y: number, color: number, code = 0, up = true) { return this.sheet(ring, () => y, color, code, up); }

  /** Polygon with a height at each corner. */
  sheet(ring: P2[], y: (x: number, z: number) => number, color: number, code = 0, up = true) {
    const S = this.S, k = S.v, T = earcut(ring.flat()), [a, b, c] = T, w = T.length ? (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) - (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]) : 0, flip = w > 0 === up;
    for (const [x, z] of ring) { S.pos.push(x - this.x0, y(x, z), z - this.z0); S.nrm.push(0, up ? 127 : -127, 0, 0); S.col.push((color >> 16) & 255, (color >> 8) & 255, color & 255, code); S.v++; }
    for (let i = 0; i < T.length; i += 3) S.idx.push(k + T[i], k + T[i + (flip ? 2 : 1)], k + T[i + (flip ? 1 : 2)]);
    return this;
  }

  /** Something painted on the ground: the outline is cut along the drawn triangles, so it lies on them exactly. */
  decal(ring: P2[], color: number, code = 0, lift = 0.025) { onSoil(this.g, ring, (P, y) => this.sheet(P, (x, z) => y(x, z) + lift, color, code)); return this; }

  /** Low deck that follows the ground a hand's breadth above it, to walk on. */
  drape(ring: P2[], color = WALK, code: number = M.CONCRETE, lift = 0.17) {
    const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), n = 2;
    for (let x = Math.floor(Math.min(...X) / n) * n; x < Math.max(...X); x += n) for (let z = Math.floor(Math.min(...Z) / n) * n; z < Math.max(...Z); z += n) {
      let P = clip(ring, (a) => a - x);
      P = clip(clip(clip(P, (a) => x + n - a), (_a, b) => b - z), (_a, b) => z + n - b);
      if (P.length < 3) continue;
      const y = (a: number, b: number) => this.y(a, b) + lift;
      this.sheet(P, y, color, code);
      for (let i = 1; i + 1 < P.length; i++) this.B.floors.tri3([P[0][0], y(...P[0]), P[0][1]], [P[i][0], y(...P[i]), P[i][1]], [P[i + 1][0], y(...P[i + 1]), P[i + 1][1]], 0.1);
    }
    // Its edge, a hair outside, clear of a fence on the same line.
    const ccw = ring.reduce((s, [x, z], i) => { const [a, b] = ring[(i + ring.length - 1) % ring.length]; return s + (a * z - x * b); }, 0) > 0;
    ring.forEach(([bx, bz], i) => {
      const [ax, az] = ring[(i + ring.length - 1) % ring.length], l = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2));
      for (let k = 0; k < l; k++) { const px = ax + ((bx - ax) * k) / l, pz = az + ((bz - az) * k) / l, qx = ax + ((bx - ax) * (k + 1)) / l, qz = az + ((bz - az) * (k + 1)) / l, y0 = this.y(px, pz), y1 = this.y(qx, qz); const n = norm(qz - pz, -(qx - px)), e = (ccw ? 1 : -1) * 0.02, v = (x: number, y: number, z: number) => this.p(x + n[0] * e, y, z + n[1] * e); this.S.quad(v(px, y0 - 0.25, pz), v(qx, y1 - 0.25, qz), v(qx, y1 + lift, qz), v(px, y0 + lift, pz), shadeOf(color), code, true); }
    });
    return this;
  }

  /** Boulder: three uneven rings under a flat top, broken into facets that catch the light differently, with a few stones at its foot. Returns its top. */
  rock(x: number, z: number, rx: number, rz: number, h: number, o: { turn?: number; seed?: number; color?: number; base?: number; y?: number; /** Rounded like something the water has worn. */ worn?: boolean } = {}) {
    const big = Math.max(rx, rz), n = o.worn ? 11 : big > 1.6 ? 9 : 8, seed = o.seed ?? x * 1.7 + z * 2.3, t = o.turn ?? hash(seed) * 6, c = o.color ?? ROCK, S = this.S, g0 = o.y ?? this.y(x, z), y1 = g0 + h, w = o.base ?? 0.6;
    const at = (i: number, k: number, y: number, j: number): [number, number, number] => { const q = i % n, a = ((q + (o.worn ? 0 : (hash(seed + q * 5.3 + j) - 0.5) * 0.5)) / n) * Math.PI * 2, r = k * (o.worn ? 0.93 + 0.14 * hash(seed + q * 3.1) : 0.84 + 0.3 * hash(seed + q * 3.1 + (j > 1 ? 17 : 0)) + 0.06 * hash(seed + q * 7.7 + j * 31)), u = Math.cos(a) * rx * r, v = Math.sin(a) * rz * r; return this.p(x + u * Math.cos(t) - v * Math.sin(t), y, z + u * Math.sin(t) + v * Math.cos(t)); };
    // How far out and how high the rings lie; the highest one is level.
    const R = o.worn ? [[1.08, -w], [1.03, 0.3], [0.93, 0.62], [0.78, 0.86], [0.55, 1]] : [[1.1, -w], [1.04, 0.36], [0.93, 0.74], [0.7, 1]], lift = (i: number, j: number) => (j === 0 ? g0 - w : j === R.length - 1 ? y1 : g0 + h * (R[j][1] + (hash(seed + (i % n) * 2.9 + j * 40) - 0.5) * (o.worn ? 0.05 : 0.2)));
    const foot: P2[] = [], top: P2[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j + 1 < R.length; j++) {
        const A = at(i, R[j][0], lift(i, j), j), B = at(i + 1, R[j][0], lift(i + 1, j), j), C = at(i + 1, R[j + 1][0], lift(i + 1, j + 1), j + 1), D = at(i, R[j + 1][0], lift(i, j + 1), j + 1), k = (0.9 + 0.07 * j + 0.13 * hash(seed + i * 1.9 + j * 7)) * (j === R.length - 2 ? 1.06 : 1), c1 = shadeOf(c, Math.min(1.16, k)), c2 = shadeOf(c, Math.min(1.16, k * (o.worn ? 1.01 : 0.93 + 0.12 * hash(seed + i * 4.1 + j))));
        if (o.worn) S.quad(B, A, D, C, c1, M.ROCK); else if ((i + j) % 2) { S.tri(B, A, D, c1, M.ROCK); S.tri(B, D, C, c2, M.ROCK); } else { S.tri(B, A, C, c1, M.ROCK); S.tri(A, D, C, c2, M.ROCK); }
        if (j === 1) foot.push([A[0] + this.x0, A[2] + this.z0]); if (j === R.length - 2) top.push([D[0] + this.x0, D[2] + this.z0]);
      }
    }
    this.flat(top, y1, shadeOf(c, 1.1), M.ROCK);
    if (!o.worn && o.y === undefined && big > 1) for (let i = 0; i < 2; i++) { const a = hash(seed + i * 9.7) * 6.28, d = big * (1.12 + hash(seed + i) * 0.25), q = 0.12 + hash(seed + i * 3.3) * 0.16 * big, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; const P = this.p(X, this.y(X, Z) + q * 0.3, Z); S.ball(P[0], P[1], P[2], q * 1.3, q * 0.8, q, 5, shadeOf(c, 0.94), M.ROCK); }
    this.B.block(foot.map(([a, b]) => [a - this.x0, b - this.z0]), g0 - 0.5, y1);
    return { ring: top, y: y1, x, z, r: big };
  }

  /** Fallen trunk. */
  log(ax: number, az: number, bx: number, bz: number, r: number, color = 0x7b634b) {
    const ya = this.y(ax, az) + r * 0.85, yb = this.y(bx, bz) + r * 0.85, mx = (ax + bx) / 2, mz = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az) || 1, nx = (-(bz - az) / l) * r, nz = ((bx - ax) / l) * r;
    this.S.tube([this.p(ax, ya, az), this.p(mx, Math.max((ya + yb) / 2, this.y(mx, mz) + r * 0.85), mz), this.p(bx, yb, bz)], [r, r * 0.92, r * 0.8], 7, color, M.BOARDS);
    this.B.block([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]].map(([x, z]) => [x - this.x0, z - this.z0]), Math.min(ya, yb) - r, Math.max(ya, yb) + r);
    return { ax, az, bx, bz, r };
  }

  private rings = new Map<P2[], Float32Array>();
  private ringOf(r: P2[]) { let f = this.rings.get(r); if (!f) this.rings.set(r, (f = new Float32Array(r.flat()))); return f; }

  /** Facing of dark, folded rock in front of a house wall, the way yards are lined here, with ivy hanging over its edge. The rock stands out toward the ring `inside`. */
  crag(line: P2[], h: number, inside: P2[], o: { ivy?: number; color?: number } = {}) {
    const S = this.S, R = this.ringOf(inside), c = o.color ?? CRAG, seed = line[0][0] * 1.7 + line[0][1];
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.25)), ux = (bx - ax) / l, uz = (bz - az) / l; let nx = -uz, nz = ux;
      if (!inRing(R, (ax + bx) / 2 + nx * 0.5, (az + bz) / 2 + nz * 0.5)) { nx = -nx; nz = -nz; }
      const side = nx * -uz + nz * ux > 0, ROWS = [[0.62, -0.4], [0.55, 0.24], [0.34, 0.45], [0.42, 0.72], [0.12, 1]], id = (k: number) => Math.round((ax + ux * ((l * k) / n)) * 3.1 + (az + uz * ((l * k) / n)) * 7.7);
      const at = (k: number, r: number) => { const q = hash(id(k) * 0.37 + r * 13.1 + seed), d = Math.max(0.04, ROWS[r][0] + (q - 0.5) * (r === 4 ? 0.1 : 0.5)), t = (l * k) / n + (k && k < n ? (hash(id(k) + r * 3.3) - 0.5) * 0.4 : 0), x = ax + ux * t, z = az + uz * t; return this.p(x + nx * d, this.y(ax + ux * ((l * k) / n) + nx * 0.7, az + uz * ((l * k) / n) + nz * 0.7) + h * (ROWS[r][1] + (r && r < 4 ? (hash(id(k) * 1.3 + r * 5.7) - 0.5) * 0.16 : r === 4 ? (hash(id(k) * 2.1) - 0.5) * 0.12 : 0)), z + nz * d); };
      const back = (k: number) => { const p = at(k, 4), t = (l * k) / n; return [ax + ux * t - this.x0 - nx * 0.1, p[1] + 0.02, az + uz * t - this.z0 - nz * 0.1]; };
      for (let k = 0; k < n; k++) {
        for (let r = 0; r < 4; r++) { const A = at(k, r), B = at(k + 1, r), C = at(k + 1, r + 1), D = at(k, r + 1), f = (e: number) => shadeOf(c, (r === 1 ? 0.8 : 0.92) + 0.24 * hash(id(k) * 0.9 + r * 7.1 + e)); if (side) { S.tri(A, B, C, f(0), M.ROCK); S.tri(A, C, D, f(1), M.ROCK); } else { S.tri(B, A, D, f(0), M.ROCK); S.tri(B, D, C, f(1), M.ROCK); } }
        const C = at(k + 1, 4), D = at(k, 4); if (side) S.quad(D, C, back(k + 1), back(k), shadeOf(c, 1.12), M.ROCK); else S.quad(C, D, back(k), back(k + 1), shadeOf(c, 1.12), M.ROCK);
      }
      // Ivy: cushions along the top, and tongues that hang down.
      if (o.ivy !== 0) for (let t = 0.35; t < l - 0.2; t += 0.78) { const q = hash(t * 3.7 + ax + bz), e = hash(t * 1.9 + az), y = this.y(ax + ux * t + nx * 0.7, az + uz * t + nz * 0.7) + h * 0.99, x = ax + ux * t + nx * 0.22, z = az + uz * t + nz * 0.22, col = [0x9fb653, 0x8aa84a, 0xb0c262][Math.floor(q * 3)]; if (hash(Math.floor((t + ax) / 3.1) * 7.7 + az) < 0.24) continue; S.ball(x - this.x0, y - 0.05, z - this.z0, 0.5 + q * 0.16, 0.26 + e * 0.12, 0.38, 5, col, M.IVY); if (e > 0.5) S.ball(x + nx * 0.1 - this.x0, y - 0.25 - e * 0.55, z + nz * 0.1 - this.z0, 0.3, 0.3 + e * 0.4, 0.2, 5, col, M.IVY); }
      this.B.block([[ax, az], [bx, bz], [bx + nx * 0.6, bz + nz * 0.6], [ax + nx * 0.6, az + nz * 0.6]].map(([x, z]) => [x - this.x0, z - this.z0]), Math.min(this.y(ax, az), this.y(bx, bz)) - 0.4, Math.max(this.y(ax, az), this.y(bx, bz)) + h);
    }
    return this;
  }

  /** Close row of thin grey trunks, taller and shorter, along a line. */
  palisade(line: P2[], h: number) {
    const S = this.S;
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i], l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 0.17);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, q = hash(x * 9.1 + z * 3.3), y = this.y(x, z); S.box(x - this.x0, y + (h * (0.84 + 0.26 * q)) / 2 - 0.1, z - this.z0, 0.13, h * (0.84 + 0.26 * q) + 0.2, 0.13, shadeOf(0x8b8478, 0.82 + 0.34 * hash(x * 5 + z)), M.BOARDS, 'b'); }
      for (const v of [0.3, 0.74]) S.beam(this.p(ax, this.y(ax, az) + h * v, az), this.p(bx, this.y(bx, bz) + h * v, bz), 0.19, 0x6d665c, M.BOARDS);
      this.solid(ax, az, bx, bz, Math.min(this.y(ax, az), this.y(bx, bz)) - 0.6, Math.max(this.y(ax, az), this.y(bx, bz)) + h + 2.6);
    }
    return this;
  }

  /** Mound of termites, red-brown, with folds and a few towers. For `avoid`. */
  mound(x: number, z: number, h: number, seed = x + z) {
    // A column with bulges, which narrows only near its rounded top.
    const S = this.S, y = this.y(x, z), r = h * 0.33, F = [1.32, 1.08, 1.0, 0.94, 0.8, 0.6, 0.28], N = 10, tower = (X: number, Z: number, H: number, w: number, s: number) => {
      const at = (i: number, k: number) => { const j = i % N, a = ((j + 0.35 * Math.sin(k * 1.9 + s)) / N) * 6.283, q = w * F[k] * (0.78 + 0.3 * hash(s + j * 3.7) + 0.16 * hash(s + j * 1.3 + k * 5.1)); return this.p(X + Math.cos(a) * q, y + (k ? H * (k / 6) * (0.94 + 0.06 * hash(s + j + k)) : -0.3), Z + Math.sin(a) * q); }, c = this.p(X, y + H * 1.03, Z);
      for (let i = 0; i < N; i++) { for (let k = 0; k < 6; k++) { const f = shadeOf(0x9c6a4c, 0.84 + 0.2 * hash(s + (i % N) * 1.7 + k * 0.5) + k * 0.02); S.quad(at(i + 1, k), at(i, k), at(i, k + 1), at(i + 1, k + 1), f, M.ROCK); } S.tri(at(i + 1, 6), at(i, 6), c, 0xaa7855, M.ROCK); }
    };
    tower(x, z, h, r, seed); const a = hash(seed) * 6.3; tower(x + Math.cos(a) * r * 1.05, z + Math.sin(a) * r * 1.05, h * 0.62, r * 0.7, seed + 5); tower(x + Math.cos(a + 2.2) * r, z + Math.sin(a + 2.2) * r, h * 0.42, r * 0.62, seed + 9);
    this.B.post(x - this.x0, z - this.z0, r * 1.2, y - 0.4, y + h * 0.8);
    return { x, z, r: r * 2 };
  }

  /** Three or four sawn trunks standing close together, and a forked branch across them. For `avoid`. */
  stumps(x: number, z: number, seed = x * 3 + z) {
    const S = this.S; for (let i = 0; i < 4; i++) { const a = hash(seed + i) * 1.2 + i * 1.6, d = 0.34 + 0.14 * hash(seed + i * 3), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, r = 0.21 + 0.08 * hash(seed + i * 7), y = this.y(X, Z), h = 0.34 + 0.34 * hash(seed + i * 5); S.cyl(X - this.x0, Z - this.z0, y - 0.15, y + h, r * 1.06, r, 8, 0x6f5a45, M.BOARDS, false); S.cyl(X - this.x0, Z - this.z0, y + h - 0.02, y + h, r, r, 8, 0xbd9d72); }
    const y = this.y(x, z), a = hash(seed + 2) * 6.3, c = Math.cos(a), s = Math.sin(a); S.tube([this.p(x - c * 1.3, y + 0.08, z - s * 1.3), this.p(x, y + 0.72, z), this.p(x + c * 1.1, y + 1.25, z + s * 1.1)], [0.1, 0.08, 0.03], 6, 0x8a745a, M.BOARDS); S.tube([this.p(x, y + 0.72, z), this.p(x + c * 0.4 - s * 0.6, y + 1.3, z + s * 0.4 + c * 0.6)], [0.06, 0.02], 5, 0x8a745a, M.BOARDS);
    this.B.post(x - this.x0, z - this.z0, 0.6, y - 0.3, y + 0.55);
    return { x, z, r: 1.15 };
  }

  /** Heap of round field stones along a line, with a shrub or two behind them. */
  cobbles(line: P2[], seed = line[0][0]) {
    for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], l = Math.hypot(bx - ax, bz - az); for (let t = 0.1, i = 0; t < l; t += 0.36, i++) for (let j = 0; j < 1 + (i & 1); j++) { const q = hash(seed + t * 9.1 + j * 3.3 + bz), w = (j ? -1 : 1) * 0.13 + (q - 0.5) * 0.2, x = ax + ((bx - ax) * t) / l - ((bz - az) / l) * w, z = az + ((bz - az) * t) / l + ((bx - ax) / l) * w, r = 0.12 + 0.09 * hash(q * 91), P = this.p(x, this.y(x, z) + r * 0.45 + (q > 0.72 ? 0.17 : 0), z); this.S.ball(P[0], P[1], P[2], r * 1.35, r * 0.9, r * 1.1, 4, [0xa8a092, 0x8d8578, 0xb9ae9b, 0x9a8f86][Math.floor(q * 4)], M.ROCK); } }
    return this;
  }

  /** Low stone with lettering on the side that faces (nx, nz). */
  plinth(x: number, z: number, nx: number, nz: number, w: number, name: string, color = STONE) {
    const l = Math.hypot(nx, nz) || 1, n: P2 = [nx / l, nz / l], r: P2 = [n[1], -n[0]], y = this.y(x, z), S = this.S, h = w / shapeOf(name) + 0.34, d = 0.2, hw = w / 2 + 0.18, c = (u: number, v: number, t: number) => this.p(x + r[0] * u + n[0] * v, y + t, z + r[1] * u + n[1] * v);
    S.quad(c(-hw, d, -0.4), c(hw, d, -0.4), c(hw, d, h), c(-hw, d, h), color, M.STONE); S.quad(c(hw, -d, -0.4), c(-hw, -d, -0.4), c(-hw, -d, h), c(hw, -d, h), color, M.STONE);
    S.quad(c(hw, d, -0.4), c(hw, -d, -0.4), c(hw, -d, h), c(hw, d, h), color, M.STONE); S.quad(c(-hw, -d, -0.4), c(-hw, d, -0.4), c(-hw, d, h), c(-hw, -d, h), color, M.STONE); S.quad(c(-hw, d, h), c(hw, d, h), c(hw, -d, h), c(-hw, -d, h), color, M.STONE);
    this.letters(x + n[0] * (d + 0.015), y + h / 2, z + n[1] * (d + 0.015), nx, nz, w, name);
    this.B.block([[-hw, -d], [hw, -d], [hw, d], [-hw, d]].map(([u, v]) => { const q = c(u, v, 0); return [q[0], q[2]]; }), y - 0.3, y + h);
    return this;
  }

  /** Water with a rim of stones. Edges listed in `clear` are glass instead, to look into the water from the side; those in
   *  `bare` have no stones, because a railing runs there. */
  pool(ring: P2[], y: number, stones = 0, color = 0x4d9aa3, clear: number[] = [], bare: number[] = []) {
    this.flat(ring, y, color, M.POOL);
    const S = this.S;
    // Skirt, so the water never hangs over lower ground.
    ring.forEach(([bx, bz], i) => { const [ax, az] = ring[(i + ring.length - 1) % ring.length], q = [this.p(ax, y - 1.4, az), this.p(bx, y - 1.4, bz), this.p(bx, y, bz), this.p(ax, y, az)]; if (clear.includes(i)) { this.deep.quad(q[0], q[1], q[2], q[3], 0xffffff); S.beam(q[3], q[2], 0.09, 0x6f6a60, M.STONE); } else S.quad(q[0], q[1], q[2], q[3], 0x7d766b, M.ROCK, true); });
    if (clear.length) { // seen from the side: a floor over the grass, and the inside of the far walls
      const deep = shadeOf(color, 0.62), ccw = ring.reduce((s, [x, z], i) => { const [a, b] = ring[(i + ring.length - 1) % ring.length]; return s + (a * z - x * b); }, 0) > 0;
      this.decal(ring, deep, M.ROCK, 0.05);
      ring.forEach(([bx, bz], i) => { if (clear.includes(i)) return; const [ax, az] = ring[(i + ring.length - 1) % ring.length], cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length, t = (u: number, v: number): P2 => { const l = Math.hypot(cx - u, cz - v) || 1; return [u + ((cx - u) / l) * 0.06, v + ((cz - v) / l) * 0.06]; }, [a, b] = [t(ax, az), t(bx, bz)], q = [this.p(a[0], y - 1.4, a[1]), this.p(b[0], y - 1.4, b[1]), this.p(b[0], y - 0.02, b[1]), this.p(a[0], y - 0.02, a[1])]; if (ccw) S.quad(q[0], q[1], q[2], q[3], deep, M.ROCK); else S.quad(q[1], q[0], q[3], q[2], deep, M.ROCK); });
    }
    if (stones) ring.forEach(([bx, bz], i) => { if (clear.includes(i) || bare.includes(i)) return; const [ax, az] = ring[(i + ring.length - 1) % ring.length], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / stones)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, s = hash(ax * 3 + k + bz); this.stone(ax + (bx - ax) * t, az + (bz - az) * t, stones * (0.42 + 0.26 * s), 0.2 + 0.18 * s, y); } });
    return this;
  }

  /** Highest ground inside a ring, for a water level that covers it. */
  crest(ring: P2[]) { const R = new Float32Array(ring.flat()), X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]); let y = Math.max(...ring.map(([x, z]) => this.y(x, z) - 0.05)); for (let x = Math.min(...X); x < Math.max(...X); x += 0.8) for (let z = Math.min(...Z); z < Math.max(...Z); z += 0.8) if (inRing(R, x, z)) y = Math.max(y, this.y(x, z)); return y; }

  /** Rock face along a line, `thick` metres through. The top is at `top` above the lake, give or take a little. */
  cliff(line: P2[], top: number, thick = 1.1, o: { foot?: number; color?: number } = {}) {
    const S = this.S, c = o.color ?? ROCK, pts: P2[] = [line[0]], seed = line[0][0] * 1.3 + line[0][1];
    for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.35)); for (let k = 1; k <= n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); }
    // Ledges from the foot to the crown: how wide, and how high up.
    const N = pts.length, ROWS: P2[] = [[1.3, 0], [1.12, 0.34], [1.02, 0.42], [0.86, 0.74], [0.7, 0.82], [0.42, 1]], up = (i: number) => top + 0.8 * (hash(i * 3.7 + seed) - 0.35), low = (i: number) => (o.foot ?? this.y(...pts[i])) - 0.7;
    const at = (i: number, s: number, r: number) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [w, h] = ROWS[r], q = hash(i * 7.3 + r * 31 + s + seed), d = (thick / 2) * s * (w + 0.5 * (q - 0.5)), y = low(i) + (up(i) - low(i)) * Math.min(1, h + (r && r < 5 ? 0.12 * (hash(i * 5.1 + r * 13 + s * 3) - 0.5) : 0));
      return this.p(pts[i][0] - ((b[1] - a[1]) / l) * d, y, pts[i][1] + ((b[0] - a[0]) / l) * d);
    };
    for (let i = 1; i < N; i++) {
      const j = i - 1;
      for (const s of [1, -1]) for (let r = 1; r < ROWS.length; r++) { const [u, v] = s > 0 ? [j, i] : [i, j], k = 0.93 + 0.13 * hash(i * 11 + r * 5 + s); S.quad(at(u, s, r - 1), at(v, s, r - 1), at(v, s, r), at(u, s, r), shadeOf(c, k), M.ROCK); }
      const m = ROWS.length - 1;
      S.quad(at(j, 1, m), at(i, 1, m), at(i, -1, m), at(j, -1, m), c, M.ROCK);
      const f = (n: number, s: number): P2 => { const p = at(n, s, 1); return [p[0], p[2]]; };
      this.B.block([f(j, 1), f(i, 1), f(i, -1), f(j, -1)], Math.min(low(j), low(i)), Math.max(up(i), up(j)));
      // Nobody gets over it, from its own top or from a bank beside it.
      const [ax, az] = pts[j], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az) || 1, bank = Math.max(...[-2.4, -1.6, 1.6, 2.4].map((d) => this.y((ax + bx) / 2 - ((bz - az) / l) * d, (az + bz) / 2 + ((bx - ax) / l) * d)));
      this.solid(ax, az, bx, bz, Math.min(low(j), low(i)), Math.max(up(i), up(j), bank) + 2.4);
    }
    for (const [i, s] of [[0, 1], [N - 1, -1]]) for (let r = 1; r < ROWS.length; r++) S.quad(at(i, -s, r - 1), at(i, s, r - 1), at(i, s, r), at(i, -s, r), shadeOf(c, 0.95), M.ROCK);
    return this;
  }

  /** Worn ground, laid thinly over the lawn. */
  patch(x: number, z: number, rx: number, rz: number, color = 0xa88a63, turn = 0) {
    const R: P2[] = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2, k = 0.8 + 0.35 * hash(x + i * 2.3), u = Math.cos(a) * rx * k, v = Math.sin(a) * rz * k; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
    return this.decal(R, color, M.ROCK);
  }

  /** Shrub that follows the seasons. */
  bush(x: number, z: number, r: number, h: number, color = 0x7fa35c) {
    // On a slope it reaches down to the lowest ground under it.
    const y = this.y(x, z), foot = Math.min(y, ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => this.y(x + Math.cos(k * 0.785) * r * 0.8, z + Math.sin(k * 0.785) * r * 0.8))) - h * 0.2, top = y + h;
    this.S.ball(x - this.x0, (foot + top) / 2, z - this.z0, r, (top - foot) / 2, r * (0.85 + 0.3 * hash(x + z)), 7, color, M.IVY);
    return this;
  }

  /** Dead tree to climb and scratch on. */
  snag(x: number, z: number, h: number, seed = x + z) {
    const S = this.S, y = this.y(x, z), c = 0x86705a, r = h * 0.045, lean = (hash(seed) - 0.5) * 0.5;
    S.tube([this.p(x, y - 0.2, z), this.p(x + lean * 0.4, y + h * 0.45, z), this.p(x + lean, y + h, z + lean * 0.4)], [r * 1.5, r, r * 0.35], 6, c, M.BOARDS);
    for (let i = 0; i < 5; i++) { const a = hash(seed + i) * 6.3, k = 0.38 + i * 0.12, l = h * (0.34 - i * 0.035), bx = x + lean * k, by = y + h * k; S.tube([this.p(bx, by, z), this.p(bx + Math.cos(a) * l * 0.6, by + l * 0.4, z + Math.sin(a) * l * 0.6), this.p(bx + Math.cos(a) * l, by + l * 0.85, z + Math.sin(a) * l)], [r * 0.62, r * 0.42, r * 0.12], 4, c, M.BOARDS, false); }
    this.B.post(x - this.x0, z - this.z0, r * 1.6, y - 0.3, y + h * 0.8);
    return { x, z, r: r * 1.6 + 0.15 };
  }

  /** Hay in a basket on a pole, at a height that suits whoever eats from it. */
  rack(x: number, z: number, h: number) {
    const S = this.S, y = this.y(x, z), [X, , Z] = this.p(x, 0, z);
    S.box(X, y + (h + 0.5) / 2 - 0.1, Z, 0.16, h + 0.7, 0.16, 0x6a5138, M.BOARDS, 'b');
    S.cyl(X, Z, y + h - 0.3, y + h + 0.25, 0.22, 0.5, 8, 0x4a4f4d, 0, false); S.ball(X, y + h + 0.22, Z, 0.5, 0.32, 0.5, 8, 0xc9b264, M.FABRIC);
    this.B.post(X, Z, 0.3, y - 0.2, y + h);
    return { x, z, r: 0.45 };
  }

  /** Low shelter for animals: three walls, a sloping roof, straw. */
  hut(x: number, z: number, a: number, w: number, d: number, h: number, wall = 0x6f5a45, roof = 0x5c5348) {
    const S = this.S, c = Math.cos(a), s = Math.sin(a), y = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => this.y(x + (u * d * c) / 2 + (v * w * s) / 2, z - (u * d * s) / 2 + (v * w * c) / 2))), P = (u: number, v: number, t: number) => this.p(x + u * c + v * s, y + t, z - u * s + v * c), hd = d / 2, hw = w / 2, lo = h * 0.82;
    const slab = (A: number[][], col: number, code: number) => { S.quad(A[0], A[1], A[2], A[3], col, code); S.quad(A[3], A[2], A[1], A[0], col, code); };
    slab([P(-hd, -hw, -0.4), P(-hd, hw, -0.4), P(-hd, hw, lo), P(-hd, -hw, lo)], wall, M.BOARDS);
    for (const v of [-hw, hw]) slab([P(-hd, v, -0.4), P(hd, v, -0.4), P(hd, v, h), P(-hd, v, lo)], wall, M.BOARDS);
    slab([P(-hd - 0.3, hw + 0.3, lo - 0.02), P(hd + 0.4, hw + 0.3, h + 0.06), P(hd + 0.4, -hw - 0.3, h + 0.06), P(-hd - 0.3, -hw - 0.3, lo - 0.02)], roof, M.SHINGLE);
    // Too low for people: solid, or their heads would stick out of the roof. Animals do not mind.
    if (h < 2) this.B.block([[-hd, -hw], [hd, -hw], [hd, hw], [-hd, hw]].map(([u, v]) => { const p = P(u, v, 0); return [p[0], p[2]]; }), y - 0.4, y + lo);
    else for (const [u0, v0, u1, v1] of [[-hd, -hw, -hd, hw], [-hd, -hw, hd, -hw], [-hd, hw, hd, hw]]) { const A = P(u0, v0, 0), B = P(u1, v1, 0); this.B.fence(A[0], A[2], B[0], B[2], y - 0.4, y + h); }
    return { x, z, r: Math.hypot(hw, hd) + 0.1 };
  }

  /** Picnic table with its two benches. */
  table(x: number, z: number, a: number) {
    const S = this.S, X = x - this.x0, Z = z - this.z0, y = Math.max(this.y(x, z), this.y(x + Math.cos(a) * 0.8, z - Math.sin(a) * 0.8), this.y(x - Math.cos(a) * 0.8, z + Math.sin(a) * 0.8)) + 0.17, c = Math.cos(a), s = Math.sin(a), W = 0xa07a50, q = (u: number, v: number): P2 => [X + u * c + v * s, Z - u * s + v * c];
    S.at(X, y, Z, a);
    S.box(0, 0.74, 0, 1.8, 0.06, 0.76, W, M.BOARDS); for (const v of [-0.66, 0.66]) S.box(0, 0.44, v, 1.8, 0.05, 0.28, W, M.BOARDS);
    for (const u of [-0.62, 0.62]) { S.box(u, 0.42, 0, 0.07, 0.08, 1.5, TIMBER, M.BOARDS); for (const v of [-1, 1]) S.beam([u, 0.72, v * 0.26], [u, -0.3, v * 0.6], 0.08, TIMBER, M.BOARDS); }
    S.at(0, 0, 0, 0);
    this.B.block([q(-0.9, -0.38), q(0.9, -0.38), q(0.9, 0.38), q(-0.9, 0.38)], y - 0.3, y + 0.77); for (const v of [-0.66, 0.66]) this.B.block([q(-0.9, v - 0.14), q(0.9, v - 0.14), q(0.9, v + 0.14), q(-0.9, v + 0.14)], y - 0.3, y + 0.47);
    return this;
  }

  /** Small stone, only for looks. */
  stone(x: number, z: number, r: number, h: number, y = this.y(x, z), color = ROCK) {
    const S = this.S, n = 6, s = hash(x * 5 + z * 3), at = (i: number, k: number, u: number) => { const a = (i / n) * Math.PI * 2 + s * 6, q = r * k * (0.8 + 0.4 * hash(s * 91 + (i % n))); return this.p(x + Math.cos(a) * q, u, z + Math.sin(a) * q); }, top: P2[] = [];
    for (let i = 0; i < n; i++) { S.quad(at(i + 1, 1.05, y - 0.35), at(i, 1.05, y - 0.35), at(i, 0.62, y + h), at(i + 1, 0.62, y + h), color, M.ROCK); const p = at(i, 0.62, 0); top.push([p[0] + this.x0, p[2] + this.z0]); }
    this.flat(top, y + h, color, M.ROCK);
  }

  /** Where the information boards stand, and what they are about. */
  readonly boards: [number, number, string][] = [];

  /** Information board with a name and a fact, facing the direction (nx, nz). */
  board(x: number, z: number, nx: number, nz: number, name: string) {
    this.boards.push([x, z, name]);
    const l = Math.hypot(nx, nz) || 1, n = [nx / l, nz / l], r = [n[1], -n[0]], y = this.y(x, z), w = 0.98, h = w / shapeOf(name), t = 0.62, ct = Math.cos(t), st = Math.sin(t), S = this.S, cy = y + 1.02;
    const at = (u: number, v: number, d: number) => this.p(x + r[0] * u - n[0] * st * v + n[0] * ct * d, cy + ct * v + st * d, z + r[1] * u - n[1] * st * v + n[1] * ct * d), a = w / 2 + 0.03, b = h / 2 + 0.03, D = 0x24332d;
    S.quad(at(-a, -b, -0.04), at(-a, b, -0.04), at(a, b, -0.04), at(a, -b, -0.04), D); S.quad(at(-a, -b, 0), at(a, -b, 0), at(a, b, 0), at(-a, b, 0), D);
    S.quad(at(-a, -b, -0.04), at(a, -b, -0.04), at(a, -b, 0), at(-a, -b, 0), D); S.quad(at(a, b, -0.04), at(-a, b, -0.04), at(-a, b, 0), at(a, b, 0), D);
    S.quad(at(a, -b, -0.04), at(a, b, -0.04), at(a, b, 0), at(a, -b, 0), D); S.quad(at(-a, b, -0.04), at(-a, -b, -0.04), at(-a, -b, 0), at(-a, b, 0), D);
    this.prints.add(S.v, name);
    S.quad(at(-w / 2, -h / 2, 0.012), at(w / 2, -h / 2, 0.012), at(w / 2, h / 2, 0.012), at(-w / 2, h / 2, 0.012), 0xffffff, ART);
    for (const s of [-0.36, 0.36]) { const q = at(s, 0, -0.03); S.beam([q[0], y - 0.15, q[2]], q, 0.05, D); }
    this.solid(x + r[0] * a, z + r[1] * a, x - r[0] * a, z - r[1] * a, y - 0.2, y + 1.3);
    return this;
  }

  /** Upright lettering, `w` metres wide, seen from the direction (nx, nz). Corners at a height y above the lake. */
  letters(x: number, y: number, z: number, nx: number, nz: number, w: number, name: string, lit = true, h = w / shapeOf(name), crop: P2 = [0, 1]) {
    const l = Math.hypot(nx, nz) || 1, r = [nz / l, -nx / l], S = this.S, at = (u: number, v: number) => this.p(x + r[0] * u, y + v, z + r[1] * u);
    this.prints.add(S.v, name, ...crop);
    S.quad(at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2), 0xffffff, lit ? ART_LIT : ART);
    return this;
  }

  /** Open shelter for visitors on a given outline: paving, posts, a flat roof, and glass or boards along some edges. */
  shelter(ring: P2[], o: { h?: number; top?: number; /** Height of a flat floor on posts, instead of one that follows the ground. */ level?: number; glass?: number[]; boards?: number[]; roof?: number; post?: number }) {
    const S = this.S, n = ring.length, Y = Math.max(...ring.map(([x, z]) => this.y(x, z))), top = o.top ?? (o.level ?? Y) + (o.h ?? 3), foot = (x: number, z: number) => o.level ?? this.y(x, z), roof = o.roof ?? 0x5c5348, post = o.post ?? 0x4a3d31, ccw = ring.reduce((s, [x, z], i) => { const [a, b] = ring[(i + n - 1) % n]; return s + (a * z - x * b); }, 0) > 0;
    if (o.level === undefined) this.drape(ring); else {
      this.flat(ring, o.level, WALK, M.CONCRETE);
      for (const t = earcut(ring.flat()), i = [0]; i[0] < t.length; i[0] += 3) { const v = [0, 1, 2].map((k) => ring[t[i[0] + k]]); this.B.floors.tri3([v[0][0], o.level, v[0][1]], [v[1][0], o.level, v[1][1]], [v[2][0], o.level, v[2][1]], 0.3); }
      ring.forEach(([bx, bz], i) => { const [ax, az] = ring[(i + n - 1) % n]; S.quad(this.p(ax, this.y(ax, az) - 0.8, az), this.p(bx, this.y(bx, bz) - 0.8, bz), this.p(bx, o.level!, bz), this.p(ax, o.level!, az), 0x9d978b, M.CONCRETE, true); this.solid(ax, az, bx, bz, Math.min(this.y(ax, az), this.y(bx, bz)) - 1, o.level!); }); // solid, so that nobody slips under the floor
      // Paving from the open sides out to the path.
      const open = (i: number) => !o.glass?.includes(i) && !o.boards?.includes(i), nrm = (i: number): P2 => { const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % n], m = norm(bz - az, -(bx - ax)); return ccw ? m : [-m[0], -m[1]]; }, out = (v: number, i: number): [number, number, number] => {
        const j = v === i ? (i + n - 1) % n : (i + 1) % n, e = nrm(i), f = open(j) ? nrm(j) : e, m = norm(e[0] + f[0], e[1] + f[1]), k = 2.3 / Math.max(0.6, m[0] * e[0] + m[1] * e[1]), x = ring[v][0] + m[0] * k, z = ring[v][1] + m[1] * k;
        return [x, Math.min(this.y(x, z), this.y(x + 0.8, z), this.y(x - 0.8, z), this.y(x, z + 0.8), this.y(x, z - 0.8)) - 0.07, z];
      };
      for (let i = 0; i < n; i++) if (open(i)) {
        const j = (i + 1) % n, a = [ring[i][0], o.level, ring[i][1]], b = [ring[j][0], o.level, ring[j][1]], c = out(j, i), d = out(i, i), q = [a, b, c, d].map((v) => this.p(v[0], v[1], v[2]));
        for (const t of [[0, 1, 2], [0, 2, 3]]) { const [u, v, w] = t.map((k) => q[k]), up = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]) > 0; S.quad(u, up ? v : w, up ? w : v, up ? w : v, WALK, M.CONCRETE); }
        this.B.floors.tri3(a, b, c, 0.4).tri3(a, c, d, 0.4);
      }
    }
    const wide: P2[] = ring.map(([x, z], i) => { // roof a little larger than the floor
      const [ax, az] = ring[(i + n - 1) % n], [bx, bz] = ring[(i + 1) % n], n1 = norm(z - az, -(x - ax)), n2 = norm(bz - z, -(bx - x)), m = norm(n1[0] + n2[0], n1[1] + n2[1]), k = 0.42 / Math.max(0.45, m[0] * n1[0] + m[1] * n1[1]) * (ccw ? 1 : -1);
      return [x + m[0] * k, z + m[1] * k];
    });
    this.flat(wide, top + 0.24, roof, M.SHINGLE); this.flat(wide, top, 0xb39a7c, M.BOARDS, false);
    wide.forEach(([bx, bz], i) => { const [ax, az] = wide[(i + n - 1) % n], q = [this.p(ax, top, az), this.p(bx, top, bz), this.p(bx, top + 0.24, bz), this.p(ax, top + 0.24, az)]; if (ccw) S.quad(q[1], q[0], q[3], q[2], 0x443c33); else S.quad(q[0], q[1], q[2], q[3], 0x443c33); });
    this.B.block(wide.map(([x, z]) => [x - this.x0, z - this.z0]), top, top + 0.24);
    ring.forEach(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % n], l = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(l / 3.4));
      const shut = o.glass?.includes(i) || o.boards?.includes(i);
      for (let j = 0; j < k; j++) {
        const t0 = j / k, t1 = (j + 1) / k, px = ax + (bx - ax) * t0, pz = az + (bz - az) * t0, qx = ax + (bx - ax) * t1, qz = az + (bz - az) * t1, y0 = foot(px, pz), y1 = foot(qx, qz);
        if (j === 0 || shut) { S.box(px - this.x0, (y0 + top) / 2 - 0.1, pz - this.z0, 0.16, top - y0 + 0.2, 0.16, post, M.BOARDS, 'tb'); this.B.post(px - this.x0, pz - this.z0, 0.1, y0 - 0.2, top); }
        if (!shut) continue;
        if (o.glass?.includes(i)) { this.kerb(px, pz, qx, qz, y0, y1, 0.5, 0.2, 0x8c6f52, M.BOARDS); this.glass.quad(this.p(px, y0 + 0.5, pz), this.p(qx, y1 + 0.5, qz), this.p(qx, top, qz), this.p(px, top, pz), 0xffffff); } else this.kerb(px, pz, qx, qz, y0, y1, top - Math.max(y0, y1), 0.12, 0x8c6f52, M.BOARDS);
        this.solid(px, pz, qx, qz, Math.min(y0, y1) - 0.5, top + 1.8); // nor over the roof
      }
    });
    return top;
  }

  /** The ground covered by what was built: from x, to x, from z, to z. */
  readonly panes: THREE.Mesh[] = [];
  readonly box: [number, number, number, number] = [0, 0, 0, 0];
  /** How far a place is from anything built here. */
  away(x: number, z: number) { const [a, b, c, d] = this.box; return Math.hypot(Math.max(0, a - x, x - b), Math.max(0, c - z, z - d)); }
  private shadow: NearShadow | null = null;
  /** Only things close by throw shadows, and glass far off is not worth drawing. */
  thin(x: number, z: number, glass = 70) { this.shadow?.update(x, z); const d = this.away(x, z); for (const p of this.panes) p.visible = d < glass; }

  /** The finished mesh and glass, plus anything else that belongs to the place. `dark` is how far its shadows are drawn. */
  group(dark = 26, ...extra: THREE.Object3D[]) {
    const G = new THREE.Group();
    if (this.S.v) {
      const m = zooMesh(this.S, this.prints, this.g.input.touch);
      m.geometry.computeBoundingBox();
      const { min, max } = m.geometry.boundingBox!;
      this.box.splice(0, 4, min.x + this.x0, max.x + this.x0, min.z + this.z0, max.z + this.z0);
      m.customDepthMaterial = shade(); G.add(m);
      this.shadow = new NearShadow(m, dark);
    }
    if (this.glass.v) { const m = new THREE.Mesh(geometry(this.glass.done()), PANE); m.renderOrder = 4; this.panes.push(m); G.add(m); }
    if (this.deep.v) { const m = veils(this.deep, DEEP); this.panes.push(m); G.add(m); }
    G.position.set(this.x0, 0, this.z0);
    if (extra.length) { const W = new THREE.Group(); W.position.set(-this.x0, 0, -this.z0); W.add(...extra); G.add(W); }
    return G;
  }
}
/** Triangles of a map chunk's drawn ground by square, so that a patch need not look at all of them. Kept with the chunk. */
const CELL = 8, CELLS = 32;
interface Soil { p: ArrayLike<number>; I: ArrayLike<number>; cells: number[][] }
const soils = new WeakMap<object, Soil | null>();
function soil(c: { group: THREE.Object3D }): Soil | null {
  const had = soils.get(c);
  if (had !== undefined) return had;
  const m = groundOf(c);
  if (!m) { soils.set(c, null); return null; }
  const p = m.geometry.getAttribute('position').array, n = m.geometry.getAttribute('normal').array, I = m.geometry.index!.array, cells: number[][] = [], at = (v: number) => Math.min(CELLS - 1, Math.max(0, Math.floor(v / CELL)));
  for (let i = 0; i < I.length; i += 3) {
    if (n[I[i] * 4 + 1] < 60) continue; // kerbs and banks
    const a = I[i] * 3, b = I[i + 1] * 3, d = I[i + 2] * 3, u0 = at(Math.min(p[a], p[b], p[d])), u1 = at(Math.max(p[a], p[b], p[d])), v0 = at(Math.min(p[a + 2], p[b + 2], p[d + 2])), v1 = at(Math.max(p[a + 2], p[b + 2], p[d + 2]));
    for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) (cells[v * CELLS + u] ??= []).push(i);
  }
  const s = { p, I, cells };
  soils.set(c, s);
  return s;
}
/** The drawn ground of a map chunk. */
const groundOf = (c: { group: THREE.Object3D }) => c.group.children.find((o) => o instanceof THREE.Mesh && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) as THREE.Mesh | undefined;

/** Cuts an outline along the drawn triangles of the ground and gives every piece with the height at its corners. */
export function onSoil(g: Game, ring: P2[], put: (piece: P2[], y: (x: number, z: number) => number) => void) {
  const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
  for (const c of g.world.chunks.values()) {
    if (c.x0 > x1 || c.x0 + 256 < x0 || c.z0 > z1 || c.z0 + 256 < z0) continue;
    const s = soil(c);
    if (!s) continue;
    const { p, I, cells } = s, seen = new Set<number>(), at = (v: number) => Math.min(CELLS - 1, Math.max(0, Math.floor(v / CELL)));
    for (let u = at(x0 - c.x0); u <= at(x1 - c.x0); u++) for (let v = at(z0 - c.z0); v <= at(z1 - c.z0); v++) for (const i of cells[v * CELLS + u] ?? []) {
      if (seen.has(i)) continue;
      seen.add(i);
      const A = I[i] * 3, B = I[i + 1] * 3, E = I[i + 2] * 3, ax = p[A] + c.x0, ay = p[A + 1], az = p[A + 2] + c.z0, bx = p[B] + c.x0, by = p[B + 1], bz = p[B + 2] + c.z0, cx = p[E] + c.x0, cy = p[E + 1], cz = p[E + 2] + c.z0;
      if (Math.min(ax, bx, cx) > x1 || Math.max(ax, bx, cx) < x0 || Math.min(az, bz, cz) > z1 || Math.max(az, bz, cz) < z0) continue;
      const D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(D) < 1e-6) continue;
      let P = ring;
      for (const [px, pz, qx, qz] of [[ax, az, bx, bz], [bx, bz, cx, cz], [cx, cz, ax, az]]) { const s = Math.sign(D); P = clip(P, (x, z) => ((qx - px) * (z - pz) - (qz - pz) * (x - px)) * s); if (P.length < 3) break; }
      if (P.length > 2) put(P, (x, z) => { const f = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, h = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; return f * ay + h * by + (1 - f - h) * cy; });
    }
  }
}

/** The map has no ground under its buildings. Where one of them is left out and nothing else is built, this puts the ground back,
 *  from corner to corner in world metres. It looks like the rest and lies 3 cm lower, so it stays hidden wherever there is ground. */
export function mend(g: Game, x0: number, z0: number, x1: number, z1: number) {
  const W = g.world, own = W.chunkAt(x0, z0), had = own && groundOf(own), nx = Math.ceil(x1 - x0), nz = Math.ceil(z1 - z0), n = (nx + 1) * (nz + 1), pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), cls = new Uint8Array(n), idx: number[] = [], y = (x: number, z: number) => W.surface(x, z).y;
  for (let j = 0, i = 0; j <= nz; j++) for (let k = 0; k <= nx; k++, i++) {
    const x = x0 + ((x1 - x0) * k) / nx, z = z0 + ((z1 - z0) * j) / nz, dx = (y(x + 1.5, z) - y(x - 1.5, z)) / 3, dz = (y(x, z + 1.5) - y(x, z - 1.5)) / 3, l = 127 / Math.hypot(dx, 1, dz);
    pos.set([x, y(x, z) - 0.03, z], i * 3); nrm.set([-dx * l, l, -dz * l, 0], i * 4); cls[i] = W.surface(x, z).cls;
    if (j && k) idx.push(i - nx - 2, i - 1, i, i - nx - 2, i, i - nx - 1);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); G.setAttribute('cls', new THREE.BufferAttribute(cls, 1)); G.setIndex(idx);
  const m = new THREE.Mesh(G, had?.material);
  m.receiveShadow = true;
  return m;
}
const shadeOf = (c: number, k = 0.8) => [16, 8, 0].reduce((o, s) => o | (Math.min(255, Math.round(((c >> s) & 255) * k)) << s), 0);
/** The part of an outline where f is not negative. */
function clip(P: P2[], f: (x: number, z: number) => number): P2[] {
  const Q: P2[] = [];
  for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], b = P[i], da = f(...a), db = f(...b); if (da >= 0 !== db >= 0) { const t = da / (da - db); Q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } if (db >= 0) Q.push(b); }
  return Q;
}
const norm = (x: number, z: number): P2 => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

let dark: THREE.MeshDepthMaterial | null = null;
/** For shadows: see-through mesh throws none. */
function shade() {
  if (dark) return dark;
  dark = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  dark.customProgramCacheKey = () => 'zoo-prop-depth';
  dark.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pcol;').replace('#include <begin_vertex>', `#include <begin_vertex>\nif (int(pcol.a * 255.0 + 0.5) == ${M.CHAINLINK}) transformed = vec3(0.0, -99999.0, 0.0);`); };
  return dark;
}

/** Trunks of the city's trees and lamps standing inside a ring, for animals to walk around. */
export function trunks(g: Game, ring: P2[]) {
  const R = new Float32Array(ring.flat()), out: { x: number; z: number; r: number }[] = [];
  for (const c of g.world.chunks.values()) for (const p of c.solids.posts) if (inRing(R, p.x, p.z)) out.push({ x: p.x, z: p.z, r: p.r + 0.1 });
  return out;
}
