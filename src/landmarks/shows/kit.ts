import * as THREE from 'three';
import { Rest, type Room } from '../../anim/rest';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import { DISPLAY } from '../../game/art';
import { ANKLE, type Pose } from '../../game/avatar';
import type { Game } from '../../game/game';
import { PLACES } from '../../game/places';
import { QUESTS } from '../../game/quests';
import { SURFACE } from '../../render/glsl';
import { decalMaterial, lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { f32, i8, u32, u8 } from '../../world/build/mesh';
import { Shape } from '../../world/build/shape';

export type P3 = number[];
export const ease = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Repeatable random numbers, so a place looks the same on every visit. */
export const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** One colour a bit lighter or darker than another. */
export const tone = (c: number, k: number) => [16, 8, 0].reduce((o, s) => o | (Math.min(255, Math.round(((c >> s) & 255) * k)) << s), 0);

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Chicago' });
/** Beach season: June to September. */
export const warm = (g: Game) => { const m = Number(MONTH.format(g.stage.conditions.time)); return m >= 6 && m <= 9; };

/** Moves the pins of a place and its quest from the middle of the building to the street door: a teleport ends at the
 *  nearest open ground, and that should be in front of the place, not in the alley behind it. */
export function door(place: string, quest: string, x: number, z: number, r: number) {
  Object.assign(PLACES.find((p) => p.id === place) ?? {}, { x, z, r });
  Object.assign(QUESTS.find((q) => q.id === quest) ?? {}, { x, z });
}

/** An opening in a wall. With `arch` its top is round and v1 is where the curve starts. */
export interface Hole { u0: number; u1: number; v0: number; v1: number; arch?: boolean }

/** A wall seen from the front: u to the right, v up, d out of the wall toward the viewer. */
export class Face {
  readonly nx: number; readonly nz: number;
  /** Lower left corner of the wall, and the direction of its u axis in (x, z). */
  constructor(readonly S: Shape, readonly x: number, readonly y: number, readonly z: number, readonly rx: number, readonly rz: number) { this.nx = -rz; this.nz = rx; }

  p(u: number, v: number, d = 0): P3 { return [this.x + this.rx * u + this.nx * d, this.y + v, this.z + this.rz * u + this.nz * d]; }

  rect(u0: number, v0: number, u1: number, v1: number, d: number, h: number, m = 0) { this.S.quad(this.p(u0, v0, d), this.p(u1, v0, d), this.p(u1, v1, d), this.p(u0, v1, d), h, m); return this; }

  /** The same seen from the other side. */
  back(u0: number, v0: number, u1: number, v1: number, d: number, h: number, m = 0) { this.S.quad(this.p(u1, v0, d), this.p(u0, v0, d), this.p(u0, v1, d), this.p(u1, v1, d), h, m); return this; }

  /** The same cut into cells, for painted light. */
  grid(u0: number, v0: number, u1: number, v1: number, d: number, cell: number, h: number, m = 0) {
    const n = Math.max(1, Math.round((u1 - u0) / cell)), k = Math.max(1, Math.round((v1 - v0) / cell));
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) this.rect(u0 + ((u1 - u0) * i) / n, v0 + ((v1 - v0) * j) / k, u0 + ((u1 - u0) * (i + 1)) / n, v0 + ((v1 - v0) * (j + 1)) / k, d, h, m);
    return this;
  }

  /** Block standing out from d0 to d1, open at the back. `skip` leaves faces out: f front, l r t b. */
  bar(u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, h: number, m = 0, skip = '') {
    const q = (a: P3, b: P3, c: P3, d: P3) => this.S.quad(a, b, c, d, h, m), p = (u: number, v: number, d: number) => this.p(u, v, d);
    if (!skip.includes('f')) q(p(u0, v0, d1), p(u1, v0, d1), p(u1, v1, d1), p(u0, v1, d1));
    if (!skip.includes('l')) q(p(u0, v0, d0), p(u0, v0, d1), p(u0, v1, d1), p(u0, v1, d0));
    if (!skip.includes('r')) q(p(u1, v0, d1), p(u1, v0, d0), p(u1, v1, d0), p(u1, v1, d1));
    if (!skip.includes('t')) q(p(u0, v1, d1), p(u1, v1, d1), p(u1, v1, d0), p(u0, v1, d0));
    if (!skip.includes('b')) q(p(u0, v0, d0), p(u1, v0, d0), p(u1, v0, d1), p(u0, v0, d1));
    return this;
  }

  /** Wall with openings, and the inner sides of the openings going back `deep`. */
  wall(u0: number, v0: number, u1: number, v1: number, d: number, holes: Hole[], h: number, m = 0, deep = 0, hr = h, mr = m, cell = 1e9) {
    const N = 7, top = (o: Hole, u: number) => { if (!o.arch) return o.v1; const r = (o.u1 - o.u0) / 2, c = (o.u0 + o.u1) / 2; return o.v1 + Math.sqrt(Math.max(0, r * r - (u - c) ** 2)); };
    const cuts = new Set<number>([u0, u1]);
    for (const o of holes) {
      cuts.add(o.u0); cuts.add(o.u1);
      if (o.arch) for (let i = 1; i < N * 2; i++) cuts.add((o.u0 + o.u1) / 2 - Math.cos((i / (N * 2)) * Math.PI) * ((o.u1 - o.u0) / 2));
    }
    for (let u = u0 + cell; u < u1 - 0.01; u += cell) if (!holes.some((o) => u > o.u0 - 0.02 && u < o.u1 + 0.02)) cuts.add(u);
    const U = [...cuts].filter((u) => u >= u0 - 1e-6 && u <= u1 + 1e-6).sort((a, b) => a - b), q = (a: P3, b: P3, c: P3, e: P3, k = h, l = m) => this.S.quad(a, b, c, e, k, l);
    for (let i = 0; i + 1 < U.length; i++) {
      const a = U[i], b = U[i + 1], mid = (a + b) / 2;
      if (b - a < 1e-5) continue;
      let la = v0, lb = v0;
      const fill = (ta: number, tb: number) => {
        const n = Math.max(1, Math.round((Math.max(ta - la, tb - lb)) / cell));
        for (let j = 0; j < n; j++) { const f = j / n, g = (j + 1) / n; q(this.p(a, la + (ta - la) * f, d), this.p(b, lb + (tb - lb) * f, d), this.p(b, lb + (tb - lb) * g, d), this.p(a, la + (ta - la) * g, d)); }
      };
      for (const o of holes.filter((e) => e.u0 < mid && e.u1 > mid).sort((e, f) => e.v0 - f.v0)) {
        if (o.v0 - la > 1e-4) fill(o.v0, o.v0);
        la = top(o, a); lb = top(o, b);
        if (deep) q(this.p(a, la, d - deep), this.p(b, lb, d - deep), this.p(b, lb, d), this.p(a, la, d), hr, mr);
      }
      if (v1 - Math.max(la, lb) > -1e-6 && (v1 - la > 1e-4 || v1 - lb > 1e-4)) fill(v1, v1);
    }
    if (deep) for (const o of holes) {
      q(this.p(o.u0, o.v0, d), this.p(o.u0, o.v0, d - deep), this.p(o.u0, o.v1, d - deep), this.p(o.u0, o.v1, d), hr, mr);
      q(this.p(o.u1, o.v0, d - deep), this.p(o.u1, o.v0, d), this.p(o.u1, o.v1, d), this.p(o.u1, o.v1, d - deep), hr, mr);
      if (o.v0 > v0 + 1e-3) q(this.p(o.u0, o.v0, d), this.p(o.u1, o.v0, d), this.p(o.u1, o.v0, d - deep), this.p(o.u0, o.v0, d - deep), hr, mr);
    }
    return this;
  }

  /** Part of a flat ring, standing out from d0 to d1. Angles in turns: 0 is right, a quarter is up. */
  ring(cu: number, cv: number, r0: number, r1: number, d0: number, d1: number, h: number, m = 0, from = 0, to = 1, n = 20, squash = 1) {
    const at = (r: number, a: number, d: number) => this.p(cu + Math.cos(a * 6.283185) * r, cv + Math.sin(a * 6.283185) * r * squash, d);
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n;
      this.S.quad(at(r0, a, d1), at(r1, a, d1), at(r1, b, d1), at(r0, b, d1), h, m);
      this.S.quad(at(r1, a, d1), at(r1, a, d0), at(r1, b, d0), at(r1, b, d1), h, m);
      if (r0 > 0.01) this.S.quad(at(r0, a, d0), at(r0, a, d1), at(r0, b, d1), at(r0, b, d0), h, m);
    }
    return this;
  }

  /** Filled round plate. */
  disc(cu: number, cv: number, r: number, d: number, n: number, h: number, m = 0, squash = 1) { return this.poly(Array.from({ length: n }, (_, i) => [cu + Math.cos((i / n) * 6.283185) * r, cv + Math.sin((i / n) * 6.283185) * r * squash]), d, h, m); }

  /** Filled flat outline, given counter-clockwise. It may have dents. */
  poly(o: number[][], d: number, h: number, m = 0) {
    const n = o.length, turn = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), p = (q: number[]) => this.p(q[0], q[1], d);
    if (o.every((q, i) => turn(q, o[(i + 1) % n], o[(i + 2) % n]) > -1e-9)) for (let i = 1; i + 1 < n; i += 2) this.S.quad(p(o[0]), p(o[i]), p(o[i + 1]), p(o[Math.min(i + 2, n - 1)]), h, m);
    else for (const t of THREE.ShapeUtils.triangulateShape(o.map((q) => new THREE.Vector2(q[0], q[1])), [])) { const [a, b, c] = t.map((i) => o[i]); if (turn(a, b, c) > 0) this.S.quad(p(a), p(b), p(c), p(c), h, m); else this.S.quad(p(a), p(c), p(b), p(b), h, m); }
    return this;
  }

  /** An outline pushed out from d0 to d1: front and edge. */
  slab(o: number[][], d0: number, d1: number, h: number, m = 0) {
    this.poly(o, d1, h, m);
    o.forEach((a, i) => { const b = o[(i + 1) % o.length]; this.S.quad(this.p(a[0], a[1], d1), this.p(a[0], a[1], d0), this.p(b[0], b[1], d0), this.p(b[0], b[1], d1), h, m); });
    return this;
  }
}

/** Room for this many corners from the start, so a big shape does not have to grow and copy itself. */
export function roomy(S: Shape, corners: number) { S.pos = f32(corners * 3); S.nrm = i8(corners * 4); S.col = u8(corners * 4); S.idx = u32(corners * 1.6); return S; }

/** Four corners in any order around the edge, turned so that the face looks along `dir`. */
export function facing(S: Shape, a: P3, b: P3, c: P3, d: P3, dir: P3, h: number, m = 0) {
  const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
  if ((u[1] * w[2] - u[2] * w[1]) * dir[0] + (u[2] * w[0] - u[0] * w[2]) * dir[1] + (u[0] * w[1] - u[1] * w[0]) * dir[2] >= 0) S.quad(a, b, c, d, h, m); else S.quad(d, c, b, a, h, m);
}

/** Round rod along a list of points. */
export const rod = (S: Shape, pts: P3[], r: number, h: number, m = 0, n = 6) => S.tube(pts, pts.map(() => r), n, h, m);

export interface Print { l: number; b: number; r: number; t: number }
/** Signs and pictures painted on one sheet and shown as one mesh. */
export class Prints {
  readonly map: THREE.CanvasTexture;
  private c: CanvasRenderingContext2D;
  private x = 4; private y = 4; private row = 0;
  private pos: number[] = []; private uv: number[] = []; private nrm: number[] = []; private idx: number[] = [];

  constructor(readonly w = 1024, readonly h = 1024) {
    const e = document.createElement('canvas');
    e.width = w; e.height = h;
    this.c = e.getContext('2d')!;
    this.map = new THREE.CanvasTexture(e);
    this.map.anisotropy = 4;
  }

  /** Paint a picture and get its place on the sheet. */
  paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): Print {
    if (this.x + w + 4 > this.w) { this.x = 4; this.y += this.row + 8; this.row = 0; }
    if (this.y + h + 4 > this.h) console.error('sheet of prints is full', this.w, this.h);
    const c = this.c, { x, y } = this;
    c.save(); c.translate(x, y); c.beginPath(); c.rect(-3, -3, w + 6, h + 6); c.clip();
    draw(c, w, h);
    c.restore();
    this.x += w + 8; this.row = Math.max(this.row, h);
    return { l: x / this.w, r: (x + w) / this.w, t: 1 - y / this.h, b: 1 - (y + h) / this.h };
  }

  /** Put it on four corners, as the viewer sees them: lower left, lower right, upper right, upper left. */
  quad(p: Print, a: P3, b: P3, c: P3, d: P3) { return this.strip(p, [a, b], [d, c]); }

  on(F: Face, p: Print, u0: number, v0: number, u1: number, v1: number, d: number) { return this.quad(p, F.p(u0, v0, d), F.p(u1, v0, d), F.p(u1, v1, d), F.p(u0, v1, d)); }

  /** Along a curved wall: matching points at the bottom and the top, from left to right. */
  strip(p: Print, low: P3[], high: P3[]) {
    const n = low.length;
    for (let i = 0; i + 1 < n; i++) {
      const q = [low[i], low[i + 1], high[i + 1], high[i]], k = this.pos.length / 3, e = (a: P3, b: P3) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], u = e(q[0], q[2]), w = e(q[1], q[3]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(m[0], m[1], m[2]) || 1, s = (f: number) => p.l + (p.r - p.l) * f;
      q.forEach((v, j) => { this.pos.push(v[0], v[1], v[2]); this.nrm.push(m[0] / l, m[1] / l, m[2] / l); this.uv.push(s((i + (j === 1 || j === 2 ? 1 : 0)) / (n - 1)), j < 2 ? p.b : p.t); });
      this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return this;
  }

  mesh(lit = 0, both = false) {
    const g = new THREE.BufferGeometry(), mat = decalMaterial(this.map, lit, both);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    mat.userData.own = true;
    this.map.needsUpdate = true;
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    return m;
  }
}

/** Lettering that fills a box: shrinks until it fits. `x`, `y` is the middle. */
export function words(c: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, fill: string, weight = 800, font = DISPLAY, edge = '', line = 0) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `${weight} ${h}px ${font}`;
  const k = Math.min(1, w / (c.measureText(s).width || 1));
  c.font = `${weight} ${h * k}px ${font}`;
  if (edge) { c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = line; c.strokeText(s, x, y + h * k * 0.045); }
  c.fillStyle = fill;
  c.fillText(s, x, y + h * k * 0.045);
}

/** A fixed lamp whose light is worked out once and stored in the corners of the walls. */
export interface Lamp { at: P3; /** Reach in metres. */ r: number; color: number; /** Strength. */ k?: number }

/** Geometry for `bakedMaterial`: the shape plus the light that the lamps throw on it. Stops now and then. */
export function* baking(S: Shape, lamps: Lamp[]) {
  const g = geometry(S.done()), P = g.getAttribute('position').array, N = g.getAttribute('normal').array, n = P.length / 3, out = new Float32Array(n * 3), col = new THREE.Color();
  // Corners come in the order they were drawn, so a run of them lies close together. A lamp skips the runs out of its reach.
  const RUN = 192, m = Math.ceil(n / RUN), box = new Float32Array(m * 6);
  yield;
  for (let b = 0; b < m; b++) for (let k = 0; k < 3; k++) { let lo = 1e9, hi = -1e9; for (let i = b * RUN * 3 + k, e = Math.min(n, (b + 1) * RUN) * 3; i < e; i += 3) { if (P[i] < lo) lo = P[i]; if (P[i] > hi) hi = P[i]; } box[b * 6 + k] = lo; box[b * 6 + 3 + k] = hi; }
  let work = 0;
  for (const l of lamps) {
    col.setHex(l.color, THREE.SRGBColorSpace);
    const [lx, ly, lz] = l.at, R2 = l.r * l.r, k = l.k ?? 1, r = col.r * k, q = col.g * k, b = col.b * k;
    for (let c = 0; c < m; c++) {
      const o = c * 6, ex = Math.max(box[o] - lx, 0, lx - box[o + 3]), ey = Math.max(box[o + 1] - ly, 0, ly - box[o + 4]), ez = Math.max(box[o + 2] - lz, 0, lz - box[o + 5]);
      if (ex * ex + ey * ey + ez * ez > R2) continue;
      const i0 = c * RUN, i1 = Math.min(n, i0 + RUN);
      work += i1 - i0;
      for (let i = i0, p = i0 * 3, t = i0 * 4; i < i1; i++, p += 3, t += 4) {
        const dx = lx - P[p], dy = ly - P[p + 1], dz = lz - P[p + 2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > R2) continue;
        const d = Math.sqrt(d2) + 1e-4, f = 1 - d2 / R2, face = (N[t] * dx + N[t + 1] * dy + N[t + 2] * dz) / (127 * d), e = (f * f * Math.max(0, face * 0.8 + 0.2)) / (0.35 + d2 * 0.5);
        out[p] += r * e; out[p + 1] += q * e; out[p + 2] += b * e;
      }
    }
    if (work > 60000) { work = 0; yield; }
  }
  g.setAttribute('bake', new THREE.BufferAttribute(out, 3));
  return g;
}
/** The same in one go. */
export function bake(S: Shape, lamps: Lamp[]) { const it = baking(S, lamps); for (;;) { const r = it.next(); if (r.done) return r.value; } }

/** Something big that is made a little per frame while the player walks up to it. Whoever takes it early waits for the rest. */
export class Slow<T> {
  private it: Generator<void, T> | null = null;
  private made: { v: T } | null = null;
  constructor(private make: () => Generator<void, T>) {}
  /** Work on it for about this many milliseconds. */
  step(ms: number) {
    const t0 = performance.now();
    while (!this.made) { this.it ??= this.make(); const r = this.it.next(); if (r.done) { this.made = { v: r.value }; this.it = null; } if (performance.now() - t0 > ms) break; }
  }
  /** Hand it over. The next one starts from nothing. */
  take(): T { while (!this.made) this.step(1e9); const { v } = this.made; this.made = null; return v; }
  drop() { this.it = null; this.made = null; }
}

/** Inside of a room with stored lamp light. `dim` is 1 with the house lights up and 0 in the dark. A `zone` keeps its
 *  lamps on by its own dimmer: a GLSL expression of the local position `vOP`, 1 inside and 0 outside. */
export function bakedMaterial(dim: { value: number }, both = false, zone?: { level: { value: number }; inside: string }) {
  const m = lambert({
    name: `${both ? 'baked2' : 'baked'}${zone?.inside ?? ''}`, // the name keys the compiled shader
    uniforms: { uDim: dim, uZone: zone?.level ?? { value: 0 } },
    vHead: 'attribute vec4 pcol;\nattribute vec3 bake;\nvarying vec4 vCol;\nvarying vec3 vBake;\nvarying vec3 vOP;\nvarying vec3 vON;',
    vBegin: 'vCol = pcol;\nvBake = bake;\nvOP = position;\nvON = normal;',
    fHead: `varying vec4 vCol;\nvarying vec3 vBake;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform float uDim;\nuniform float uZone;\nuniform float uLeaf;\nuniform vec3 uLeafTint;\n${SURFACE}`,
    color: `int k = int(vCol.a * 255.0 + 0.5);
      float hold = 0.9, on = max(uDim, uZone * (${zone?.inside ?? '0.0'}));
      vec3 c = pow(vCol.rgb, vec3(2.2));
      if (k == 12) glow = c * 1.5 * mix(0.10, 1.0, on); // lamps go down with the house lights
      else if (k == 8) glow = c;
      else if (k == 9 || k == 10) { float f = pow(1.0 - abs(dot(n, V)), 3.0); glow = vec3(0.34, 0.27, 0.20) * f * (0.15 + 0.85 * on) * (k == 9 ? 1.0 : 0.6); }
      else if (k >= 20) surface(c, glow, k, vOP, normalize(vON), n, V, max(length(fwidth(vOP)) * 0.6, 1e-4), hold);
      diffuseColor.rgb = weathered(c, n, w, hold);
      glow += c * vBake * on;`,
    glow: '',
  }, both ? { side: THREE.DoubleSide } : {});
  m.userData.own = true;
  return m;
}

/** Window glass seen from outside: dark and reflecting by day, lit at night. The corner colour is the light behind it; black stays dark. */
export const GLAZE = lambert({
  name: 'glaze',
  vHead: 'attribute vec4 pcol;\nvarying vec3 vL;',
  vBegin: 'vL = pcol.rgb;',
  fHead: 'varying vec3 vL;',
  color: `float f = pow(1.0 - abs(dot(n, V)), 3.0);
    diffuseColor.rgb = vec3(0.022, 0.028, 0.034);
    vec3 R = reflect(-V, n);
    glow = skyAt(R) * open_(R, vWP.y) * (0.16 + 0.6 * f) * (1.0 - 0.8 * gDry) + pow(vL, vec3(2.2)) * uNight * 1.15;`,
  glow: '',
});

/** Sports net: thin cords close up, a light veil from farther away. */
export const NET = lambert({
  name: 'net',
  color: `vec2 t = normalize(vec2(-n.z, n.x) + vec2(1e-5, 0.0)), q = vec2(dot(w, t), vWP.y) / 0.1, px = max(fwidth(q), vec2(1e-4)), f = abs(fract(q) - 0.5);
    vec2 c = clamp((0.022 - (0.5 - f)) / px + 0.5, 0.0, 1.0);
    diffuseColor.a = mix(max(c.x, c.y), 0.17, smoothstep(0.25, 0.8, max(px.x, px.y)));
    if (diffuseColor.a < 0.02) discard;`,
}, { color: 0x1d2226, transparent: true, depthWrite: false, side: THREE.DoubleSide });

/** Cloth on poles. Every corner knows the pole it hangs on (`position`), how far along the cloth it is, how far down, and a phase.
 *  Flags blow with the real wind and hang when there is none; `turn` is the angle of the group they are in. */
export class Bunting {
  private pos: number[] = []; private fly: number[] = []; private uv: number[] = []; private idx: number[] = [];
  /** Flag of w by h metres with its upper corner at a point on the pole. */
  flag(p: Print, x: number, y: number, z: number, w: number, h: number, phase = 0, n = 10) {
    const k = this.pos.length / 3;
    for (let i = 0; i <= n; i++) for (const v of [0, 1]) { this.pos.push(x, y, z); this.fly.push((w * i) / n, h * v, phase, 1); this.uv.push(p.l + ((p.r - p.l) * i) / n, v ? p.b : p.t); }
    for (let i = 0; i < n; i++) { const o = k + i * 2; this.idx.push(o, o + 1, o + 3, o, o + 3, o + 2); }
    return this;
  }
  /** Pennants on a line from a to b, coloured from a strip of prints. */
  line(p: Print, colors: number, a: P3, b: P3, gap: number, size: number, sag = 0.04) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.floor(L / gap);
    for (let i = 0; i < n; i++) {
      const at = (f: number) => { const t = Math.min(1, f / n); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * L * sag, a[2] + (b[2] - a[2]) * t]; }, q = at(i + 0.12), r = at(i + 0.88), k = this.pos.length / 3, c = p.l + ((p.r - p.l) * ((i % colors) + 0.5)) / colors, v = (p.t + p.b) / 2;
      for (const [w, d] of [[q, 0], [r, 0], [[(q[0] + r[0]) / 2, (q[1] + r[1]) / 2, (q[2] + r[2]) / 2], size]] as const) { this.pos.push(w[0], w[1], w[2]); this.fly.push(0, d, i * 0.7, 0); this.uv.push(c, v); }
      this.idx.push(k, k + 2, k + 1);
    }
    return this;
  }
  mesh(map: THREE.Texture, turn: number) {
    const g = new THREE.BufferGeometry(), n = this.pos.length / 3;
    map.colorSpace = THREE.SRGBColorSpace;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('fly', new THREE.Float32BufferAttribute(this.fly, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(this.idx);
    const m = lambert({
      name: 'bunting', uniforms: { uTurn: { value: turn } },
      vHead: 'attribute vec4 fly;\nuniform float uTurn;',
      vNormal: `float sp = length(uWind), blow = smoothstep(0.6, 6.0, sp);
        vec2 wd = sp > 0.05 ? uWind / sp : vec2(1.0, 0.0);
        wd = vec2(wd.x * cos(uTurn) - wd.y * sin(uTurn), wd.x * sin(uTurn) + wd.y * cos(uTurn));
        float ph = uTime * (2.5 + sp * 0.55) + fly.z * 6.0, wv = sin(ph - fly.x * 2.6) * 0.10 * min(fly.x, 1.6) * (0.35 + blow);
        vec3 objectNormal = normalize(vec3(-wd.y, 0.25, wd.x) + vec3(wd.x, 0.0, wd.y) * cos(ph - fly.x * 2.6) * 0.45);`,
      vBegin: `if (fly.w > 0.5) { transformed = position + vec3(wd.x, 0.0, wd.y) * fly.x * mix(0.30, 0.97, blow) + vec3(-wd.y, 0.0, wd.x) * wv; transformed.y -= fly.y * mix(0.9, 1.0, blow) + fly.x * mix(0.85, 0.10, blow); }
        else { transformed = position + vec3(wd.x, 0.0, wd.y) * fly.y * (0.55 * blow + 0.12 * sin(uTime * 3.0 + fly.z * 5.0)); transformed.y -= fly.y * mix(1.0, 0.8, blow); }`,
      color: 'diffuseColor.rgb = weathered(diffuseColor.rgb, vec3(0.0, 0.0, 1.0), w, 0.0);',
    }, { map, side: THREE.DoubleSide });
    m.userData.own = true;
    const q = new THREE.Mesh(g, m);
    q.frustumCulled = false;
    return q;
  }
}

export const E = (label: string) => key('KeyE', 'E', label);
export const VIEW = key('KeyV', 'V', 'View');

/** Sitting with the seat `h` above the feet. `slouch` leans back. */
export const seated = (h = 0.45, slouch = 0, reach = 0.4): Pose => ({ hip: [0, h + 0.1, 0], lean: -slouch, look: slouch * 0.6, twist: 0, hands: [[0.26, h + 0.155, 0.13], [0.26, h + 0.155, -0.13]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.12, -0.12], [1, -0.12, 0.12]], seat: true, feet: [[reach, ANKLE, 0.11], [reach, ANKLE, -0.11]], toe: [0, 0] });

export interface Seat {
  /** Where the feet are, in the world, and which way the sitter looks (0 is north). */
  x: number; y: number; z: number; yaw: number;
  /** Seat height above the feet. */
  h?: number;
  title: string; keys?: Key[]; leave?: string;
  pose?: (t: number) => Pose;
  /** Without a pose of its own: `tight` where there is no room for long legs. */
  room?: Room;
  /** Runs every frame. Return true to stand up. */
  update?: (dt: number, t: number) => boolean | void;
  view?: (dt: number, cam: THREE.PerspectiveCamera) => boolean | 'own';
  /** E does something else at the moment: true when it did. */
  busy?: () => boolean;
  /** Always runs once, however it ends. */
  done?: () => void;
}

/** Sit the player down until E is pressed or something else ends it. There is no `why`: that would switch off the
 *  Teleport button of the map, and a teleport is a fine way to get up. */
export function sit(g: Game, s: Seat) {
  if (g.act) g.leaveAct();
  const P = g.player, from = [P.x, P.y, P.z], h = s.h ?? 0.45, rest = seated(h), life = new Rest(), room: Room = s.pose ? 'still' : s.room ?? 'free';
  let t = 0, over = false;
  // Back on one's feet where one stood, never on the seat or in the wall behind it.
  const done = () => { if (over) return; over = true; [P.x, P.y, P.z] = from; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; g.rig.cut(); s.done?.(); };
  const stand = () => { g.act = null; audio.play('mount', 0.5); done(); };
  P.yaw = s.yaw; P.pitch = 0; P.autoRun = false;
  g.rig.cut();
  audio.play('mount', 0.5);
  g.act = {
    title: s.title, keys: [...(s.keys ?? []), E(s.leave ?? 'Stand up'), VIEW],
    update: (dt) => {
      t += dt;
      P.x = s.x; P.y = s.y; P.z = s.z; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = s.y + h + 0.74;
      P.yaw += ((g.input.held('ArrowLeft') ? 1 : 0) - (g.input.held('ArrowRight') ? 1 : 0)) * 1.9 * dt;
      if (g.input.hit('KeyE')) { g.input.eat('KeyE'); if (!s.busy?.()) { stand(); return; } }
      if (s.update?.(dt, t) && !over) stand(); // it may have teleported the player meanwhile
    },
    view: s.view,
    pose: (dt) => {
      const R = g.avatar.root;
      R.visible = true;
      R.position.set(s.x, s.y, s.z); R.rotation.set(0, s.yaw + Math.PI / 2, 0);
      const q = s.pose?.(t);
      g.avatar.update(dt, 'ride', 0, { pose: q && (q.look !== undefined || q.face !== undefined || q.bar) ? q : life.pose(dt, q ?? rest, room, null, g.first) }); // whoever has something in their hands or something to look at knows best
    },
    cancel: done,
  };
  return g.act;
}

/** Notes as [start beat, MIDI pitch, beats long, loudness 0..1], sorted by start. */
export type Notes = [number, number, number, number][];
export const pitch = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** Reads a line of music: `C4:1 .:0.5 E4+G4:2`. A dot is a rest, + stacks notes. Returns notes starting at `beat`. */
export function line(s: string, beat = 0, loud = 1): Notes {
  const N: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, out: Notes = [];
  for (const w of s.trim().split(/\s+/)) {
    if (w === '|') continue;
    const [names, len = '1'] = w.split(':'), l = Number(len);
    if (names !== '.') for (const n of names.split('+')) { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) throw new Error(`note ${n}`); out.push([beat, 12 * (Number(m[3]) + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), l, loud]); }
    beat += l;
  }
  return out;
}

/** Plays notes a moment ahead of time, so it stops at once when nobody calls it any more. */
export class Tune {
  private i = 0;
  readonly length: number;
  private notes: Notes;
  constructor(parts: Notes[], readonly bpm: number, private voice: (f: number, seconds: number, level: number, at: number) => void) { this.notes = parts.flat().sort((a, b) => a[0] - b[0]); this.length = (Math.max(...this.notes.map((n) => n[0] + n[2])) * 60) / bpm; }
  /** Call every frame with the seconds since the start. */
  play(t: number, level = 1) {
    const k = 60 / this.bpm;
    for (; this.i < this.notes.length && this.notes[this.i][0] * k < t + 0.12; this.i++) { const [b, n, l, v] = this.notes[this.i], late = t - b * k; if (late < 0.3 && level > 0.01) this.voice(pitch(n), l * k, v * level, Math.max(0, -late)); }
  }
  rewind() { this.i = 0; }
}

/** Theatre organ: a held note with a slow shake, built from a falling and a rising copy so it does not fade. */
export function organ(f: number, s: number, v: number, at: number) {
  const L = v * 0.075;
  for (const [k, q] of [[1, 1], [2, 0.42], [3, 0.16], [4, 0.1]] as const) {
    if (f * k > 5200) break;
    audio.tone(f * k, L * q, s * 1.7, 'sine', at, 0.018);
    audio.tone(f * k + 5.6, L * q * 0.85, 0.12, 'sine', at, Math.max(0.03, s * 0.86));
  }
  if (f < 130) audio.tone(f, L * 0.5, s * 1.2, 'triangle', at, 0.02);
}
