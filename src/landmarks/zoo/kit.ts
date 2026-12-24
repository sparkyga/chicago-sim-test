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
export const STEEL = 0x39423f, TIMBER = 0x7d5c3f, STONE = 0xa9a294, ROCK = 0x968c7e, WALK = 0xd2c6ae;
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

interface FenceOpts { style: 'mesh' | 'wood' | 'glass' | 'rail' | 'low'; h?: number; color?: number; span?: number; /** Gaps to walk through, as [x, z, half width]. */ gates?: [number, number, number][] }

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
    const S = this.S, tall = o.h ?? { mesh: 2.4, wood: 1.35, glass: 2.1, rail: 1.07, low: 1.1 }[o.style], step = o.span ?? { mesh: 2.7, wood: 2.9, glass: 2.4, rail: 2.2, low: 2.9 }[o.style], c = o.color ?? { mesh: STEEL, wood: TIMBER, glass: STEEL, rail: STEEL, low: STEEL }[o.style];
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
    if (o.style !== 'wood') for (const w of [1, -1]) for (let i = w > 0 ? 1 : pts.length - 2; i >= 0 && i < pts.length; i += w) { const j = i - w, l = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); T[i] = Math.max(T[i], Y[j] + T[j] - 0.4 * l - Y[i]); }
    const post = (i: number, h: number, w: number, code = 0) => { const [x, z] = pts[i]; S.box(x - this.x0, Y[i] + h / 2 - 0.15, z - this.z0, w, h + 0.3, w, c, code, 'b'); };
    const closed = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.1;
    for (let i = 0; i < pts.length; i++) {
      const lone = (i === 0 ? pts[1]?.[2] : i === pts.length - 1 ? pts[i][2] : pts[i][2] && pts[i + 1][2]);
      if (!(closed && i === pts.length - 1) && !lone) post(i, o.style === 'wood' ? T[i] + 0.08 : T[i] + 0.03, o.style === 'wood' ? 0.13 : 0.07, o.style === 'wood' ? M.BOARDS : 0);
      if (!i || pts[i][2]) continue;
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], ya = Y[i - 1], yb = Y[i], ta = T[i - 1], tb = T[i], a = (h: number) => this.p(ax, ya + h, az), b = (h: number) => this.p(bx, yb + h, bz);
      switch (o.style) {
        case 'mesh': case 'low': S.quad(a(-0.12), b(-0.12), b(tb), a(ta), c, M.CHAINLINK, true); S.beam(a(ta), b(tb), 0.045, c); break;
        case 'wood': for (const k of [0.36, 0.7, 1]) S.beam(a(ta * k - 0.07), b(tb * k - 0.07), 0.095, c); break;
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

  /** Boulder. Returns its flat top. */
  rock(x: number, z: number, rx: number, rz: number, h: number, o: { turn?: number; seed?: number; color?: number; base?: number; y?: number } = {}) {
    const n = 8, seed = o.seed ?? x * 1.7 + z * 2.3, t = o.turn ?? hash(seed) * 6, c = o.color ?? ROCK, S = this.S, g0 = o.y ?? this.y(x, z), y1 = g0 + h, at = (i: number, k: number, y: number, j: number): [number, number, number] => { const a = (i / n) * Math.PI * 2, r = k * (0.84 + 0.3 * hash(seed + (i % n) * 3.1 + j * 17)), u = Math.cos(a) * rx * r, v = Math.sin(a) * rz * r; return this.p(x + u * Math.cos(t) - v * Math.sin(t), y, z + u * Math.sin(t) + v * Math.cos(t)); };
    const foot: P2[] = [], top: P2[] = [];
    for (let i = 0; i < n; i++) {
      const j = i + 1, w = (o.base ?? 0.6), m0 = g0 + h * (0.42 + 0.2 * hash(seed + i + 40)), m1 = g0 + h * (0.42 + 0.2 * hash(seed + (j % n) + 40)), A = at(i, 1.08, g0 - w, 0), B = at(j, 1.08, g0 - w, 0), C = at(j, 1, m1, 1), D = at(i, 1, m0, 1), E = at(j, 0.74, y1, 2), F = at(i, 0.74, y1, 2);
      S.quad(B, A, D, C, c, M.ROCK); S.quad(C, D, F, E, c, M.ROCK);
      foot.push([D[0] + this.x0, D[2] + this.z0]); top.push([F[0] + this.x0, F[2] + this.z0]);
    }
    this.flat(top, y1, c, M.ROCK);
    this.B.block(foot.map(([a, b]) => [a - this.x0, b - this.z0]), g0 - 0.5, y1);
    return { ring: top, y: y1, x, z, r: Math.max(rx, rz) };
  }

  /** Fallen trunk. */
  log(ax: number, az: number, bx: number, bz: number, r: number, color = 0x7b634b) {
    const ya = this.y(ax, az) + r * 0.85, yb = this.y(bx, bz) + r * 0.85, mx = (ax + bx) / 2, mz = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az) || 1, nx = (-(bz - az) / l) * r, nz = ((bx - ax) / l) * r;
    this.S.tube([this.p(ax, ya, az), this.p(mx, Math.max((ya + yb) / 2, this.y(mx, mz) + r * 0.85), mz), this.p(bx, yb, bz)], [r, r * 0.92, r * 0.8], 7, color, M.BOARDS);
    this.B.block([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]].map(([x, z]) => [x - this.x0, z - this.z0]), Math.min(ya, yb) - r, Math.max(ya, yb) + r);
    return { ax, az, bx, bz, r };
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
