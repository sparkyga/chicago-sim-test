import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { Builder } from '../../game/builder';
import { part, type Part as File } from '../../core/part';
import type { Game } from '../../game/game';
import type { Built, Site } from '../../game/sites';
import { lambert, propMaterial, U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape, type ShapeGeo } from '../../world/build/shape';
import type { Solids } from '../../world/collision';
import { Floors } from '../../world/walk';
import { SEAT, seat } from '../benches/seats';
import { Bulk } from './bulk';
import { apart } from '../../world/build/apart';
import { Layered, SIGN_PX, Sized, sortBySize, type Closed } from './layers';

export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
type V = [number, number, number];

/** Flat artwork of one group of places, all on one canvas. Whatever is painted half see-through glows at night. */
class Boards {
  private list: { w: number; h: number; draw: Draw; x: number; y: number }[] = [];
  private byKey = new Map<string, number>();
  /** Pictures with the same key are painted once, but only within a part: two groups on one sheet may both have a sign called `name`. */
  part = 0;
  private faces: { i: number; c: V; r: V; u: V; cut: boolean }[] = [];

  /** `c` is the middle, `r` and `u` point to the right and top edge as the reader sees them. */
  add(w: number, h: number, draw: Draw, c: V, r: V, u: V, key = '', cut = false) {
    if (key) key = `${this.part} ${key}`;
    let i = key ? this.byKey.get(key) : undefined;
    if (i === undefined) { i = this.list.push({ w: Math.max(4, Math.round(w)), h: Math.max(4, Math.round(h)), draw, x: 0, y: 0 }) - 1; if (key) this.byKey.set(key, i); }
    this.faces.push({ i, c, r, u, cut });
  }
  /** Is one of them within r metres of a point, seen from above? */
  near(x: number, z: number, r: number) { return this.faces.some(({ c }) => Math.hypot(c[0] - x, c[2] - z) < r); }

  /** The mesh stays hidden until `paint` has run through all pictures. It stops after `ms` milliseconds and says whether it is done.
   *  The largest signs come first in it, `from` says how much of it is at least `w` metres wide. */
  mesh(): { mesh: THREE.Mesh; paint: (ms: number) => boolean; from: (w: number) => number } | null {
    if (!this.faces.length) return null;
    const wide = (f: { r: V; u: V }) => 2 * Math.min(Math.hypot(...f.r), Math.hypot(...f.u)), sizes = this.faces.sort((a, b) => wide(b) - wide(a)).map(wide);
    // Shelves, tallest first.
    const P = 4, W = Math.max(1024, ...this.list.map((b) => b.w + P * 2)), order = [...this.list].sort((a, b) => b.h - a.h);
    let x = 0, y = 0, row = 0;
    for (const b of order) { if (x + b.w + P * 2 > W) { x = 0; y += row; row = 0; } b.x = x + P; b.y = y + P; x += b.w + P * 2; row = Math.max(row, b.h + P * 2); }
    const H = y + row, todo = [...this.list];
    let c!: CanvasRenderingContext2D;
    const map = paint(W, H, (q) => { c = q; });
    const one = (b: (typeof todo)[number]) => {
      c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip(); c.translate(b.x, b.y);
      lit = false; b.draw(c, b.w, b.h);
      c.restore();
      if (lit) this.faces.forEach((f, k) => { if (f.cut && this.list[f.i] === b) { cuts.fill(2, k * 4, k * 4 + 4); cutAt.needsUpdate = true; } }); // letters without a ground, lit
      // Repeat the border outside, so that small versions of the picture do not mix in the neighbour.
      const e = c.canvas;
      c.drawImage(e, b.x, b.y, b.w, 1, b.x, b.y - P, b.w, P); c.drawImage(e, b.x, b.y + b.h - 1, b.w, 1, b.x, b.y + b.h, b.w, P);
      c.drawImage(e, b.x, b.y - P, 1, b.h + P * 2, b.x - P, b.y - P, P, b.h + P * 2); c.drawImage(e, b.x + b.w - 1, b.y - P, 1, b.h + P * 2, b.x + b.w, b.y - P, P, b.h + P * 2);
    };
    const n = this.faces.length, pos = new Float32Array(n * 12), nrm = new Float32Array(n * 12), uv = new Float32Array(n * 8), cuts = new Float32Array(n * 4), cutAt = new THREE.BufferAttribute(cuts, 1), idx: number[] = [];
    this.faces.forEach(({ i, c, r, u, cut }, f) => {
      const b = this.list[i], N = [r[1] * u[2] - r[2] * u[1], r[2] * u[0] - r[0] * u[2], r[0] * u[1] - r[1] * u[0]], l = Math.hypot(N[0], N[1], N[2]) || 1;
      ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).forEach(([p, q], k) => {
        for (let e = 0; e < 3; e++) { pos[f * 12 + k * 3 + e] = c[e] + r[e] * p + u[e] * q + (N[e] / l) * 0.008; /* before what `apart` has brought forward */ nrm[f * 12 + k * 3 + e] = N[e] / l; }
        uv[f * 8 + k * 2] = (b.x + ((p + 1) / 2) * b.w) / W; uv[f * 8 + k * 2 + 1] = 1 - (b.y + ((1 - q) / 2) * b.h) / H;
      });
      if (cut) cuts.fill(1, f * 4, f * 4 + 4);
      idx.push(f * 4, f * 4 + 1, f * 4 + 2, f * 4, f * 4 + 2, f * 4 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('cut', cutAt); g.setIndex(idx);
    map.colorSpace = THREE.SRGBColorSpace;
    const mat = lambert({
      name: 'board',
      vHead: 'attribute float cut;\nvarying float vCut;', vBegin: 'vCut = cut;', fHead: 'varying float vCut;',
      color: 'if (diffuseColor.a < 0.3 + 0.15 * min(vCut, 1.0)) discard;\nglow = diffuseColor.rgb * clamp((0.95 - diffuseColor.a) * 3.0, 0.0, 1.0) * (0.10 + 1.25 * uNight) * abs(1.0 - vCut);',
    }, { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    mat.userData.own = true;
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.visible = false;
    return { mesh: m, from: (w) => { let i = sizes.length; while (i && sizes[i - 1] < w) i--; return i * 6; }, paint(ms) { const t0 = performance.now(); while (todo.length && performance.now() - t0 < ms) one(todo.pop()!); return (m.visible = !todo.length); } };
  }
}

/** The shared material for solid things, but seen from both sides: a jetpack gets behind every sign and under every eave, and
 *  not every shape is closed there. Some sheets are drawn twice, once for each side, so both have to come out the same. */
const BOTH = propMaterial(true), patch = BOTH.onBeforeCompile;
BOTH.shadowSide = THREE.BackSide;
BOTH.customProgramCacheKey = () => 'prop2x';
BOTH.onBeforeCompile = (s, r) => { patch.call(BOTH, s, r); s.fragmentShader = s.fragmentShader.replaceAll('normalize(vON)', '(gl_FrontFacing ? 1.0 : -1.0) * normalize(vON)'); };
function hull(g: ShapeGeo) { const m = new THREE.Mesh(geometry(g), BOTH); m.castShadow = m.receiveShadow = true; return m; }
export const shell = (S: Shape) => { const g = S.done(); apart(g); return hull(g); };

/** A builder that shares its buffers with the other places of the group. Finish one place before starting the next. */
export class Place extends Builder {
  readonly kit!: Kit;
  private boards!: Boards;
  private home!: V;
  private turned = [0, 0, 0, 0];
  static in(kit: Kit, boards: Boards, x: number, y: number, z: number, a: number) {
    const p = new Place(x, y, z, a);
    Object.assign(p, { kit, draw: kit.S, thin: kit.T, solids: kit.solids, floors: kit.floors, boards, home: [kit.x, kit.y, kit.z] });
    return p.frame();
  }
  /** Height of the ground at a point of this place, from its origin. */
  under(x: number, z: number) { const [X, , Z] = this.world(x, 0, z); return this.kit.ground(X, Z) - this.y; }
  /** Where a point of the drawing frame is on the map. */
  spot(x: number, z: number): [number, number] { const [u, , v, a] = this.turned, c = Math.cos(a), s = Math.sin(a), [X, , Z] = this.world(u + c * x + s * z, 0, v - s * x + c * z); return [X, Z]; }
  /** Turn the drawing frame to a point of this place, for statues and other things with a front. No arguments: back to the origin. */
  frame(x = 0, y = 0, z = 0, a = 0) {
    this.turned = [x, y, z, a];
    const [X, Y, Z] = this.world(x, y, z);
    this.draw.at(X - this.home[0], Y - this.home[1], Z - this.home[2], this.a + a); this.thin.at(X - this.home[0], Y - this.home[1], Z - this.home[2], this.a + a);
    return this;
  }
  /** Solid box in the drawing frame, for things drawn with `frame`: from x0 to x1, z0 to z1 and y0 to y1. */
  bump(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) {
    const [x, y, z, a] = this.turned, c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number): [number, number] => [x + c * u + s * v, z - s * u + c * v];
    return this.block([q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)], y + y0, y + y1);
  }
  /** What is drawn in the drawing frame is a bench `w` metres long with its seat `h` over the ground: people can sit down there and look along +x. `places`:
   *  metres along z from its middle, the best first, where arms divide it or it is short. */
  seat(w: number, h = SEAT, places?: number[]) {
    const [x, y, z, a] = this.turned, [X, Y, Z] = this.world(x, y, z);
    this.kit.gone.push(seat({ x: X, y: Y + h - SEAT, z: Z, yaw: this.a + a - Math.PI / 2, half: w / 2, places })); return this;
  }
  /** Something to land on: the volume under a pitched roof with its ridge from a to b, `half` metres from ridge to eaves. `hip`
   *  is the length of the slope at the ends, 0 for gables. */
  slopes(a: [number, number], b: [number, number], half: number, y0: number, y1: number, hip = 0) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, q = (d: number, s: number): [number, number] => [a[0] + ux * d - uz * s, a[1] + uz * d + ux * s];
    this.block([q(0, -half), q(l, -half), q(l, half), q(0, half)], y0 - 0.4, y1);
    const [cx, , cz] = this.world((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2), [ex, , ez] = this.world(b[0], 0, b[1]);
    this.solids.prisms[this.solids.prisms.length - 1].roof = { cx, cz, ca: (ex - cx) / (l / 2), sa: -(ez - cz) / (l / 2), off: 0, slope: (y1 - y0) / half, top: this.y + y1, t0: 0, hipk: hip ? l / 2 - hip : -1, min: this.y + y0 };
    return this;
  }
  /** Artwork `w` by `h` metres with its middle at (x, y, z), facing local +x turned by `a`. `lean` tips it back, `cut` is
   *  for shapes on an empty ground, which must not glow at their edges. `on` takes the position in the drawing frame of `frame`. */
  board(w: number, h: number, draw: Draw, x: number, y: number, z: number, o: { a?: number; lean?: number; px?: number; key?: string; both?: boolean; cut?: boolean; on?: boolean } = {}): this {
    if (o.on) { const [fx, fy, fz, fa] = this.turned, c = Math.cos(fa), s = Math.sin(fa); return this.board(w, h, draw, fx + c * x + s * z, fy + y, fz - s * x + c * z, { ...o, on: false, a: (o.a ?? 0) + fa }); }
    const { a = 0, lean = 0, px = 72, key, cut } = o, one = (t: number) => {
      const s = Math.sin(this.a + t), c = Math.cos(this.a + t), [X, Y, Z] = this.world(x, y, z), k = Math.cos(lean), e = Math.sin(lean);
      this.boards.add(w * px, h * px, draw, [X - this.home[0], Y - this.home[1], Z - this.home[2]], [-s * w / 2, 0, -c * w / 2], [-c * e * h / 2, k * h / 2, s * e * h / 2], key, cut);
    };
    one(a);
    if (o.both) one(a + Math.PI);
    return this;
  }
}

/** Add a shape of thin sheets to a solid one, each face twice, so that both sides show without a second material. */
function fold(S: Sized, T: Sized) {
  const g = T.done(), k = S.v, n = T.v, o = S.idx.n;
  for (let i = 0; i < T.whole.length; i += 3) S.whole.push(o + T.whole[i] * 2, o + T.whole[i + 1] * 2, T.whole[i + 2]);
  for (const d of [1, -1]) for (let i = 0; i < n; i++) { S.pos.push(g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]); S.nrm.push(g.nrm[i * 4] * d, g.nrm[i * 4 + 1] * d, g.nrm[i * 4 + 2] * d, 0); S.col.push(g.col[i * 4], g.col[i * 4 + 1], g.col[i * 4 + 2], g.col[i * 4 + 3]); }
  for (let i = 0; i < g.idx.length; i += 3) S.idx.push(k + g.idx[i], k + g.idx[i + 1], k + g.idx[i + 2], k + n + g.idx[i], k + n + g.idx[i + 2], k + n + g.idx[i + 1]);
  S.v += n * 2;
}

/** Models that took their time, finished once and kept for the next visit. */
const kept = new Map<string, ShapeGeo>();

/** A group of outdoor details, 150 to 250 m across: signs, statues, small structures. Two draw calls, more only for what moves. */
export class Kit {
  readonly S = new Sized(); readonly T = new Sized();
  readonly solids: Solids = { prisms: [], segs: [], posts: [] };
  readonly floors = new Floors();
  readonly y: number;
  readonly boards = new Boards();
  /** Blocks closed on all sides, in the frame of the group: what is inside them is left out. */
  readonly closed: Closed[] = [];
  readonly each: ((dt: number, dist: number) => void)[] = [];
  readonly extra: THREE.Object3D[] = [];
  /** How near the player has to be for the solid parts to throw shadows. Every caster is drawn twice more, so small and distant things had better not. */
  cast = Infinity;
  /** What has to be put away when the group goes, apart from its meshes. */
  readonly gone: (() => void)[] = [];
  /** Has a parent as soon as it is in the picture. */
  readonly root = new THREE.Group();

  /** `only`: just the models of a group without its signs, or just the signs. See `quarter`. */
  constructor(readonly g: Game, readonly x: number, readonly z: number, private only?: 'models' | 'signs') { this.y = g.world.surface(x, z).y; }

  /** Places looked up before their map chunk had arrived. The group is built again when they have. */
  readonly early = new Map<string, [number, number]>();
  /** Note a place whose ground, class or trees matter for what is being built. */
  look(x: number, z: number) { if (!this.g.world.chunkAt(x, z)) this.early.set(`${Math.floor(x / 64)},${Math.floor(z / 64)}`, [x, z]); }
  ground(x: number, z: number) { this.look(x, z); return this.g.world.surface(x, z).y; }
  /** Something free-standing. */
  at(x: number, z: number, a = 0, y = this.ground(x, z)) { return Place.in(this, this.boards, x, y, z, a); }
  /** A mapped wall from corner to corner: +x points out of it, the origin is its middle at street level, and the reader's right is -z. */
  wall(ax: number, az: number, bx: number, bz: number, y?: number) {
    const l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l, x = (ax + bx) / 2, z = (az + bz) / 2;
    return this.at(x, z, Math.atan2(-nz, nx), y ?? this.ground(x + nx * 1.5, z + nz * 1.5));
  }

  /** Something at the place of `p` that moves, or comes and goes: shapes, signs, walls and floors of its own. `mesh()` gives the meshes on a group whose middle is the place's origin, not
   *  turned; whoever asked puts it where it belongs. Walls and floors are in the world and theirs to add and to take away. */
  part(p: Place) {
    const S = new Sized(), T = new Sized(), boards = new Boards(), solids: Solids = { prisms: [], segs: [], posts: [] }, floors = new Floors(), q = Place.in(this, boards, p.x, p.y, p.z, p.a);
    Object.assign(q, { draw: S, thin: T, solids, floors, home: [p.x, p.y, p.z] }); q.frame(); p.frame();
    return { q, solids, floors, mesh: () => {
      const o = new THREE.Group(), b = boards.mesh(); if (T.v) fold(S, T); if (S.v) o.add(shell(S));
      if (b) { o.add(b.mesh); this.each.push((dt, d) => { if (!b.mesh.visible) b.paint(d < 110 || !this.g.settled ? Infinity : Math.max(3, dt * 250)); }); }
      return o;
    } };
  }

  private jobs: { key: string; S: Shape; work: Generator<unknown> }[] = [];
  /** Modelling that takes longer than a frame may. `f` draws at the same place as `p`, into a mesh of its own, and gives way now and then. It runs
   *  a little at a time while the player is still on the way, at once when he is near or on a jump, and only once: the result is kept under `key`. */
  slow(key: string, p: Place, f: (q: Place) => Generator<unknown>) {
    const S = new Shape(), q = Place.in(this, this.boards, p.x, p.y, p.z, p.a); Object.assign(q, { draw: S, thin: S }); q.frame(); p.frame(); this.jobs.push({ key, S, work: f(q) });
  }

  /** A patch of plants or something else that never moves, for a player from `from` to `to` metres from the middle of the group: a fine one close by, a plain one from there on.
   *  The patches of all groups are drawn together. */
  patch(m: THREE.Mesh, from = 0, to = Infinity) { m.userData.still = true; m.userData.span = [from, to]; this.extra.push(m); const range = m.userData.range as ((d: number) => [number, number]) | undefined; this.each.push((_, d) => { m.visible = d >= from && d < to; if (range) m.geometry.setDrawRange(...range(d)); }); }

  /** Keep nothing but the signs. */
  bare() { this.S.v = this.T.v = this.each.length = this.extra.length = this.jobs.length = this.gone.length = 0; }

  built(): Built {
    const { root } = this, b = this.only === 'models' ? null : this.boards.mesh(), camera = this.g.stage.camera, view = this.g.stage.renderer.domElement, eye = new THREE.Vector3();
    /** How wide one metre at a distance of one metre is on the screen, in pixels. */
    const focal = (high = view.height || 1080) => (camera.projectionMatrix.elements[5] * high) / 2;
    let body: Layered | null = null, signs: Layered | null = null; const bulks = new Set<Bulk>(), bulk = (m: THREE.Mesh, spare = false) => { m.userData.still = true; const b = Bulk.of(this.g, m.material as THREE.Material); if (b) { b.take(m, root, spare); bulks.add(b); } };
    if (this.T.v) { fold(this.S, this.T); this.T.let(); }
    if (this.S.v) { const g = this.S.done(); apart(g); const sizes = sortBySize(g, this.S.whole, this.closed), m = hull(g), far = this.cast; this.S.let(); root.add(m); bulk(m, true); body = new Layered(m, sizes.from); if (far <= 0) m.castShadow = false; else if (far < Infinity) this.each.push((_, d) => { m.castShadow = d < far; }); }
    // Signs are painted a little at a time while the player is still on the way, and at once when he is near one of them or on a jump.
    const P = this.g.player, close = () => this.boards.near(P.x - this.x, P.z - this.z, 90);
    if (b) { let done = false; root.add(b.mesh); signs = new Layered(b.mesh, b.from, SIGN_PX); this.each.unshift((dt) => { if (!done) done = b.paint(!this.g.settled || close() ? Infinity : Math.max(3, dt * 250)); if (done) b.mesh.visible = signs!.see(eye, focal()); }); }
    // Only what is large enough on the screen is drawn.
    this.each.unshift(() => { eye.copy(camera.position).sub(root.position); if (body) body.mesh.visible = body.see(eye, focal()); for (const o of this.extra) if (o.userData.reach) o.visible = near(o, eye); });
    if (this.extra.length) root.add(...this.extra);
    for (const o of this.extra) if (o.userData.still) bulk(o as THREE.Mesh);
    for (const j of this.jobs) {
      const show = () => { const m = new THREE.Mesh(geometry(kept.get(j.key)!), BOTH); m.castShadow = m.receiveShadow = true; root.add(m); }; let busy = !kept.has(j.key); if (!busy) { show(); continue; }
      this.each.push((_dt, d) => { if (!busy) return; const end = d < 60 || !this.g.settled ? Infinity : performance.now() + 3; if (kept.has(j.key)) { busy = false; show(); return; } do if (j.work.next().done) { kept.set(j.key, j.S.done()); if (end === Infinity) { busy = false; show(); } return; } while (performance.now() < end); });
    }
    root.position.set(this.x, this.y, this.z);
    /** For tests: triangles and draw calls for an eye at a point of the world, in a picture `high` pixels high. `shared` are the calls it has in common with all other groups, see bulk.ts. */
    root.userData.drawn = (x: number, y: number, z: number, high?: number) => { const e = new THREE.Vector3(x, y, z).sub(root.position), n = [body, signs].map((l) => (l ? l.count(e, focal(high)) / 3 : 0)); let tri = n[0] + n[1], calls = n[1] ? 1 : 0; const shared = new Set<string>(); if (n[0]) shared.add('hulls'); for (const o of this.extra) if (o.userData.span ? Math.hypot(e.x, e.z) >= o.userData.span[0] && Math.hypot(e.x, e.z) < o.userData.span[1] : !o.userData.reach || near(o, e)) o.traverse((q) => { if (q instanceof THREE.Mesh) { if (o.userData.still) shared.add((q.material as THREE.Material).name); else calls++; tri += ((q.userData.range?.(Math.hypot(e.x, e.z))[1] ?? q.geometry.index?.count ?? q.geometry.attributes.position.count) / 3) * (q instanceof THREE.InstancedMesh ? q.count : 1); } }); return { tri, calls, shared: [...shared] }; };
    return { root, ...(this.only === 'signs' ? {} : { solids: this.solids, floors: this.floors }), update: (dt, d) => { for (const f of this.each) f(dt, d); }, dispose: this.gone.length || bulks.size ? () => { for (const f of this.gone) f(); for (const b of bulks) b.leave(root); } : undefined };
  }
}

/** Things that move are drawn only within their `userData.reach`, if they have one: metres from their middle, which is `userData.mid` or their position. */
const near = (o: THREE.Object3D, eye: THREE.Vector3) => eye.distanceTo((o.userData.mid as THREE.Vector3 | undefined) ?? o.position) < o.userData.reach;

let asked = false;
/** Fountains run and boats are out from spring to autumn. A group that has asked is built again when that changes. */
export const warm = () => { asked = true; return U.uLeaf.value > 0.35; };

const FILES = new WeakMap<Part, File<unknown>>();
/** The drawings in a file that the browser fetches when somebody comes near a group they belong to: the `import()` of that file, and nothing else, or what `part` has made of it. */
export function later<M extends object>(from: (() => Promise<M>) | File<M>) {
  const file = typeof from === 'function' ? part(from, (m) => m) : from, made = new Map<string, Part>();
  /** For drawings that have to be told something first, such as where they begin. */
  const by = (pick: (m: M) => Part) => { let own: Part | null = null; const f: Part = (k) => { (own ??= pick(file.it!))(k); }; FILES.set(f, file); return f; };
  return new Proxy({ by }, { get(_, n: string) {
    if (n === 'by') return by;
    let f = made.get(n); if (!f) { made.set(n, (f = (k) => { (file.it as Record<string, Part>)[n](k); })); FILES.set(f, file); }
    return f;
  } }) as { [K in keyof M as M[K] extends Part ? K : never]: Part } & { by: typeof by };
}

/** Register a group. `r` is how near the player has to be, 'chunk' for buildings drawn here instead of the mapped ones. */
export function group(g: Game, id: string, x: number, z: number, r: number | 'chunk', ...parts: Part[]): Site { return site(g, id, x, z, r, parts); }
type Part = (k: Kit) => void;
function site(g: Game, id: string, x: number, z: number, r: number | 'chunk', parts: Part[], only?: 'models' | 'signs'): Site {
  const name = `ext:${id}`;
  const s: Site = { id: name, x, z, r, files: [...new Set(parts.flatMap((f) => FILES.get(f) ?? []))], build() {
    const k = new Kit(g, x, z, only);
    asked = false;
    for (const f of parts) { f(k); if (only) k.boards.part++; }
    if (only === 'signs') k.bare();
    if (asked) { const w = warm(); k.each.push(() => { if (warm() !== w) g.sites.renew(name); }); }
    // Built before all of its ground had arrived: it is built again as soon as the rest is there, or as much of it as can be loaded from here. A landing waits for
    // that, or the place would vanish for a moment in front of the player. No clock while landing: time stands still then.
    const ground = [...k.early.values()], here = () => ground.some(([a, c]) => g.world.chunkAt(a, c)), coming = () => ground.some(([a, c]) => g.world.awaits(a, c, 1)); let t = 0;
    if (ground.length) k.each.push((dt) => { if (dt && g.settled && (t += dt) < 0.5) return; t = 0; if (here() && !coming()) g.sites.renew(name); });
    const b = k.built(); b.root!.name = name; if (ground.length) b.waits = () => here() || coming();
    return b;
  } };
  g.sites.add(s); return s;
}
/** Groups that stand close together. All their signs are painted on one sheet and drawn at once; every sheet of its own would be a draw call more. */
export function quarter(g: Game, id: string, x: number, z: number, groups: [id: string, x: number, z: number, r: number | 'chunk', ...parts: Part[]][]) {
  for (const [n, a, b, r, ...parts] of groups) site(g, n, a, b, r, parts, 'models');
  site(g, `${id}signs`, x, z, 'chunk', groups.flatMap(([, , , , ...parts]) => parts), 'signs');
}

/** For groups that are only to look at, such as grass: animals do not wait for them. */
export const scenery = (s: Site) => { s.soft = true; };

/** Keep mapped trees, furniture or cars (or a whole building) away from a round spot. */
export function clear(g: Game, x: number, z: number, r: number, o: Parameters<Game['world']['clearing']>[1] = {}) { g.world.clearing(Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 0.5236) * r, z + Math.sin(i * 0.5236) * r]), { cars: false, ...o }); }

/** The same for the strip in front of a wall, `deep` metres out from it, mapped front doors included. */
export function clearWall(g: Game, ax: number, az: number, bx: number, bz: number, deep = 7, o: Parameters<Game['world']['clearing']>[1] = {}) { const l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l, q = (x: number, z: number, d: number): [number, number] => [x + nx * d, z + nz * d]; g.world.clearing([q(ax, az, -1), q(bx, bz, -1), q(bx, bz, deep), q(ax, az, deep)], { cars: false, doors: true, ...o }); }

// ------------------------------------------------------------- painting ----
export const SERIF = "Georgia, 'Times New Roman', serif", SANS = "Overpass, Arial, sans-serif", DISP = DISPLAY;
export interface Type { font?: string; weight?: number; lit?: boolean; size?: number; stretch?: number; outline?: string; italic?: boolean }

/** Has something lit been written since the last picture? */
let lit = false;
/** Text centred on (x, y), as large as fits into w by h. `lit` makes the letters glow at night. */
export function write(c: CanvasRenderingContext2D, t: string, x: number, y: number, w: number, h: number, color: string, o: Type = {}) {
  const { font = DISP, weight = 800, stretch = 1 } = o;
  c.save();
  c.translate(x, y); c.scale(stretch, 1);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const set = (s: number) => { c.font = `${o.italic ? 'italic ' : ''}${weight} ${s}px ${font}`; };
  let s = o.size ?? h * 1.25;
  set(s);
  const m = c.measureText(t), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, k = Math.min(1, w / stretch / m.width, h / (up + dn));
  s *= k; set(s);
  const base = ((up - dn) * k) / 2, go = () => { c.fillText(t, 0, base); };
  if (o.outline) { c.strokeStyle = o.outline; c.lineWidth = s * 0.14; c.lineJoin = 'round'; c.strokeText(t, 0, base); }
  c.fillStyle = color; go();
  if (o.lit) { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.4; go(); lit = true; } // seen through a little, on empty ground as well: that says it is lit
  c.restore();
}
/** Letters one under another. */
export function column(c: CanvasRenderingContext2D, t: string, x: number, y0: number, w: number, h: number, color: string, o: Type = {}) { const n = t.length, s = h / n; for (let i = 0; i < n; i++) if (t[i] !== ' ') write(c, t[i], x, y0 + s * (i + 0.5), w, s * 0.8, color, o); }
/** Panel lit from inside. */
export function glow(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) { c.clearRect(x, y, w, h); c.globalAlpha = 0.62; c.fillStyle = color; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
/** Window glass: dark by day, warm at night. */
export function lamplight(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, glass = '#3a4146') { glow(c, x, y, w, h, glass); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,226,170,.55)'); g.addColorStop(0.55, 'rgba(255,214,150,.18)'); g.addColorStop(1, 'rgba(255,224,170,.45)'); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); }
export function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) { c.fillStyle = color; c.fillRect(x, y, w, h); }
/** Plain name board: letters on a colour, with an optional border. */
export const label = (t: string, fg: string, bg: string, o: Type & { border?: string; pad?: number } = {}): Draw => (c, w, h) => {
  box(c, 0, 0, w, h, o.border ?? bg);
  const b = o.border ? Math.max(2, h * 0.05) : 0, p = o.pad ?? 0.16;
  box(c, b, b, w - b * 2, h - b * 2, bg);
  write(c, t, w / 2, h / 2, w - b * 2 - h * p * 1.6, h * (1 - p * 2) - b * 2, fg, o);
};

/** Ground floor painted bay by bay: d doors, p poster case, w window, t ticket window, b plain wall, a arched doors. */
export const front = (bays: string, o: { wall?: string; frame?: string; glass?: string; base?: string; band?: string; posters?: string[] } = {}): Draw => (c, W, H) => {
  const { wall = '#cbbfa8', frame = '#2b2a28', glass = '#3a4146', base = '#8d8577', posters = ['#a63c2e', '#2d5b7a', '#c79a35', '#3f6b4f', '#6a3f63'] } = o, n = [...bays].reduce((s, b) => s + (b === 'd' || b === 'a' || b === 'w' ? 1.5 : 1), 0), u = W / n;
  box(c, 0, 0, W, H, wall); box(c, 0, H * 0.93, W, H * 0.07, base);
  if (o.band) box(c, 0, 0, W, H * 0.08, o.band);
  let x = 0, k = 0;
  const pane = (a: number, b: number, w: number, h: number) => lamplight(c, a, b, w, h, glass);
  for (const b of bays) {
    const w = u * (b === 'd' || b === 'a' || b === 'w' ? 1.5 : 1), m = w * 0.09, top = H * 0.2, bot = H * 0.93;
    if (b === 'd' || b === 'a') {
      box(c, x + m, top, w - m * 2, H - top, frame);
      if (b === 'a') { c.fillStyle = frame; c.beginPath(); c.arc(x + w / 2, top + 1, (w - m * 2) / 2, Math.PI, 0); c.fill(); }
      const dw = (w - m * 2) / 2;
      for (const i of [0, 1]) { pane(x + m + dw * i + dw * 0.1, top + H * 0.13, dw * 0.8, H * 0.55); box(c, x + m + dw * (i ? 1.06 : 0.86), H * 0.6, dw * 0.08, H * 0.14, '#c9b27a'); }
      pane(x + m + dw * 0.1, top + H * 0.025, dw * 1.8, H * 0.08);
    } else if (b === 'w') { box(c, x + m * 0.6, top, w - m * 1.2, bot - top - H * 0.1, frame); pane(x + m, top + H * 0.03, w - m * 2, bot - top - H * 0.16); box(c, x + w / 2 - 2, top, 4, bot - top - H * 0.1, frame); }
    else if (b === 'p') { box(c, x + m, H * 0.26, w - m * 2, H * 0.52, frame); glow(c, x + m * 1.6, H * 0.285, w - m * 3.2, H * 0.47, '#efe8d8'); box(c, x + m * 2.2, H * 0.31, w - m * 4.4, H * 0.27, posters[k % posters.length]); for (let i = 0; i < 4; i++) box(c, x + m * 2.6, H * (0.62 + i * 0.03), (w - m * 5.2) * (i % 2 ? 0.7 : 1), H * 0.012, '#4a4640'); k++; }
    else if (b === 't') { box(c, x + m, H * 0.3, w - m * 2, H * 0.4, frame); pane(x + m * 1.8, H * 0.33, w - m * 3.6, H * 0.3); box(c, x + m * 0.5, H * 0.68, w - m, H * 0.035, base); }
    x += w;
  }
};

/** Row of tall windows on a wall, arched or square, with trim round them. `lit` is the share with a light on. */
export const windows = (n: number, o: { wall: string; trim: string; arch?: boolean; lit?: number; mull?: number; bars?: number; w?: number; top?: number; foot?: number; glass?: string }): Draw => (c, W, H) => {
  const { wall, trim, arch = false, lit = 0.5, mull = 1, bars = 3, w: f = 0.62, top = 0.1, foot = 0.92, glass = '#2f3940' } = o, u = W / n, w = u * f, t = Math.max(2, w * 0.09);
  box(c, 0, 0, W, H, wall);
  for (let i = 0; i < n; i++) {
    const x = u * (i + 0.5) - w / 2, y0 = H * top, y1 = H * foot, r = w / 2, path = (m: number) => { c.beginPath(); c.moveTo(x + m, y1 - m); if (arch) { c.lineTo(x + m, y0 + r); c.arc(x + r, y0 + r, r - m, Math.PI, 0); } else { c.lineTo(x + m, y0 + m); c.lineTo(x + w - m, y0 + m); } c.lineTo(x + w - m, y1 - m); c.closePath(); };
    c.fillStyle = trim; path(-t); c.fill(); box(c, x - t * 1.6, y1, w + t * 3.2, t * 0.9, trim);
    c.save(); path(0); c.clip(); if (((i * 7 + n * 3) % 10) / 10 < lit) lamplight(c, x, y0, w, y1 - y0, glass); else box(c, x, y0, w, y1 - y0, glass);
    c.fillStyle = trim; for (let m = 1; m <= mull; m++) c.fillRect(x + (w * m) / (mull + 1) - t * 0.2, y0, t * 0.4, y1 - y0); for (let b = 1; b <= bars; b++) c.fillRect(x, y0 + ((y1 - y0) * b) / (bars + 1) - t * 0.2, w, t * 0.4);
    c.restore();
  }
};

// ------------------------------------------------------------ structures ----
const LAMP = 1;
/** Theatre canopy: letter boards on three sides, lamps underneath, two rods to the wall. */
export function marquee(p: Place, o: { z?: number; w: number; d: number; y?: number; h: number; name: string; lines: string[]; body: number; css: string; ink?: string; paper?: string; gold?: number; face?: string; rods?: boolean }) {
  const { z = 0, w, d, y = 3.5, h, body, gold = 0xc9a24a, paper = '#f6edd6', ink = '#1c1a18' } = o, D = p.draw;
  p.box(d / 2, y + h / 2, z, d, h, w, body);
  for (const e of [0, h]) { D.box(d + 0.05, y + e, z, 0.14, 0.14, w + 0.28, gold, 10); for (const s of [1, -1]) D.box(d / 2, y + e, z + s * (w / 2 + 0.05), d, 0.14, 0.14, gold, 10); }
  // Lamps under it, a rod at each side.
  D.quad([0.15, y - 0.02, z - w / 2 + 0.15], [d - 0.15, y - 0.02, z - w / 2 + 0.15], [d - 0.15, y - 0.02, z + w / 2 - 0.15], [0.15, y - 0.02, z + w / 2 - 0.15], 0xd9cba8);
  const n = Math.max(2, Math.round(w / 1.2)), k = Math.max(1, Math.round(d / 1.2));
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = z - w / 2 + (w * (i + 0.5)) / n, b = (d * (j + 0.5)) / k; D.quad([b - 0.14, y - 0.05, a - 0.14], [b + 0.14, y - 0.05, a - 0.14], [b + 0.14, y - 0.05, a + 0.14], [b - 0.14, y - 0.05, a + 0.14], 0xfff1cf, LAMP); }
  if (o.rods !== false) for (const s of [1, -1]) D.beam([0.05, y + h + 1.7, z + s * w * 0.36], [d * 0.8, y + h, z + s * w * 0.36], 0.06, 0x3a3a3a);
  const face = (m: string[]): Draw => (c, W, H) => {
    box(c, 0, 0, W, H, o.css);
    const top = o.name ? H * (m.length ? 0.42 : 0.94) : 0;
    if (o.name) write(c, o.name, W / 2, top * 0.54, W * 0.9, top * 0.74, o.face ?? '#ffe7b0', { lit: true });
    if (!m.length) return;
    glow(c, W * 0.03, top + H * 0.02, W * 0.94, H - top - H * 0.06, paper);
    m.forEach((t, i) => write(c, t, W / 2, top + H * 0.02 + ((H - top - H * 0.06) * (i + 0.5)) / m.length, W * 0.86, ((H - top) / m.length) * 0.58, ink, { weight: 700 }));
  };
  p.board(w, h, face(o.lines), d + 0.04, y + h / 2, z);
  const e = d > 2.2 ? 0.4 : 0.1; // the front behind it may stand out from the wall
  for (const s of [1, -1]) p.board(d - e, h, face(d > 2.2 ? o.lines.slice(0, 2) : []), (d + e) / 2, y + h / 2, z + s * (w / 2 + 0.04), { a: (-s * Math.PI) / 2, key: `mq:${o.name}:${d}` });
}

/** Upright sign standing out from the wall, read from both sides. */
export function blade(p: Place, t: string, o: { z?: number; y: number; h: number; d?: number; body: number; css: string; color: string; gap?: number; wide?: number; edge?: number }) {
  const { z = 0, y, h, d = 1.3, gap = 0.35, wide = 0.34, edge } = o, D = p.draw;
  D.box(gap + d / 2, y + h / 2, z, d, h, wide, o.body);
  if (edge) for (const e of [y, y + h]) D.box(gap + d / 2, e, z, d + 0.1, 0.1, wide + 0.1, edge, 10);
  for (const e of [0.15, 0.85]) D.box(gap / 2, y + h * e, z, gap, 0.12, 0.12, 0x3a3a3a);
  const draw: Draw = (c, W, H) => { box(c, 0, 0, W, H, o.css); column(c, t, W / 2, H * 0.03, W * 0.74, H * 0.94, o.color, { lit: true }); };
  for (const s of [1, -1]) p.board(d, h, draw, gap + d / 2, y + h / 2, z + s * (wide / 2 + 0.03), { a: (-s * Math.PI) / 2, key: `bl:${t}` });
  p.block([[gap, z - wide / 2], [gap + d, z - wide / 2], [gap + d, z + wide / 2], [gap, z + wide / 2]], y, y + h);
}

/** Cloth awning over a window or door, striped if two colours are given. */
export function awning(p: Place, z: number, w: number, y: number, d: number, a: number, b = a) {
  const n = a === b ? 1 : Math.max(3, Math.round(w / 0.45)), T = p.thin, s = w / n, h = d * 0.62;
  for (let i = 0; i < n; i++) {
    const u = z - w / 2 + s * i, v = u + s, c = i % 2 ? b : a;
    T.quad([0.04, y + h, v], [d, y, v], [d, y, u], [0.04, y + h, u], c, 26); T.quad([d, y - 0.28, v], [d, y - 0.28, u], [d, y, u], [d, y, v], c, 26);
  }
  for (const e of [z - w / 2, z + w / 2]) T.quad([0.04, y + h, e], [0.04, y, e], [d, y, e], [d, y, e], a, 26);
}

/** Stone block to stand something on, with a foot and a cap. Solid. */
export function plinth(p: Place, x: number, z: number, w: number, d: number, h: number, color: number, code = 21) {
  const D = p.draw;
  p.box(x, h / 2 - 0.15, z, w, h + 0.3, d, color, code, 'tb');
  D.box(x, 0.09, z, w + 0.36, 0.48, d + 0.36, color, code, 'b'); D.box(x, h - 0.09, z, w + 0.2, 0.18, d + 0.2, color, 23);
}

/** Iron fence: posts, two rails and upright bars. Solid. */
export function railing(p: Place, pts: [number, number][], h = 1.2, color = 0x24282a, closed = false) {
  const D = p.draw, n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 2.4)), q = Math.max(1, Math.round(l / m / 0.2)), ux = ((bx - ax) / l) * 0.018, uz = ((bz - az) / l) * 0.018;
    const g = (k: number): [number, number, number] => { const x = ax + ((bx - ax) * k) / m, z = az + ((bz - az) * k) / m; return [x, p.under(x, z), z]; };
    for (let k = 0; k < m; k++) {
      const a = g(k), b = g(k + 1);
      D.beam([a[0], a[1] - 0.1, a[2]], [a[0], a[1] + h + 0.12, a[2]], 0.07, color);
      if (k === m - 1 && !closed) D.beam([b[0], b[1] - 0.1, b[2]], [b[0], b[1] + h + 0.12, b[2]], 0.07, color);
      for (const e of [0.12, h]) D.beam([a[0], a[1] + e, a[2]], [b[0], b[1] + e, b[2]], 0.045, color);
      for (let j = 1; j < q; j++) { const f = j / q, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = a[2] + (b[2] - a[2]) * f; D.quad([x - ux, y + 0.1, z - uz], [x + ux, y + 0.1, z + uz], [x + ux, y + h + 0.07, z + uz], [x - ux, y + h + 0.07, z - uz], color, 0, true); }
      p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h);
    }
  }
}
