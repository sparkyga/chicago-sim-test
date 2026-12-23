import * as THREE from 'three';
import { C, RAISE, isWater } from './classes';
import { CollisionWorld, inRing, type Post, type Prism, type Seg, type Solids } from './collision';
import { loadPack, type Arr } from './format';
import type { Manifest } from './manifest';
import { Pool } from './pool';
import { DeckGrid, type DeckPack } from './decks';
import { Walks } from './walk';
import { HeightGrid, type GroundGeo } from './build/ground';
import type { BoxGeo } from './build/buildings';
import type { FacadeGeo } from './build/facades';
import type { Instances } from './build/plants';
import type { ShapeGeo } from './build/shape';
import { roofParams } from './build/roofs';
import { bareTreeGeometry, carGeometry, farTreeGeometry, geometry, treeGeometry } from '../render/models';
import { U, carMaterial, facadeMaterial, farDeckMaterial, farGroundMaterial, farMaterial, groundMaterial, propMaterial, treeMaterial, waterMaterial } from '../render/materials';

type Role = '' | 'crown' | 'bare';

export interface Chunk {
  i: number; j: number; x0: number; z0: number;
  group: THREE.Group;
  solids: Solids;
  cls: Uint8Array | null;
  pl: Int16Array | null;
  H: HeightGrid;
  decks: DeckGrid | null;
  buildings: number;
  raw: Record<string, Arr>;
  /** Meshes shown only within a distance band: [mesh, nearest, farthest, role]. */
  lod: [THREE.Object3D, number, number, Role][];
}

export interface Surface { y: number; cls: number; water: boolean; loaded: boolean }
export interface Floor { y: number; cls: number; kind: 'ground' | 'water' | 'roof' | 'deck'; prism: Prism | null }

interface NearResult {
  ground: GroundGeo; facades: FacadeGeo | null; props: ShapeGeo; trees: Instances; cars: { sets: Instances[]; box: Float32Array };
  decks: DeckPack | null; keep: Record<string, Arr>; posts: Float32Array; ms: number;
}

const RAS = 512; // class raster cells per chunk side
const KEEP = 110; // chunks linger this far past the load radius

export class World {
  readonly root = new THREE.Group();
  readonly collision = new CollisionWorld();
  /** Floors, stairs and seating of hand-built places. */
  readonly walks = new Walks();
  readonly pool = new Pool();
  readonly chunks = new Map<number, Chunk>();
  /** Called when a chunk appears or goes, for landmark modules. */
  onChunk: ((c: Chunk, on: boolean) => void)[] = [];
  private known = new Set<number>();
  private loading = new Set<number>();
  private failed = new Map<number, number>();
  private ready: { k: number; r: NearResult }[] = [];
  readonly play: Float32Array;
  private mat = { ground: groundMaterial(), water: waterMaterial(), facade: facadeMaterial(), prop: propMaterial(), tree: treeMaterial(), trunk: treeMaterial(), car: carMaterial(), far: farMaterial(), farTree: treeMaterial(true), farDeck: farDeckMaterial() };
  private geo = { tree: [treeGeometry(0), treeGeometry(1)], bare: [bareTreeGeometry(0), bareTreeGeometry(1)], car: [0, 1, 2].map((t) => [carGeometry(t, false), carGeometry(t, true)]), farTree: farTreeGeometry() };
  private fx = 0;
  private fz = 0;
  overview!: Uint8Array;
  /** Lake or land far beyond the map: a square raster `n` cells wide, `res` metres each, centred on the origin. */
  outer!: { cls: Uint8Array; n: number; res: number; half: number };
  /** Four bytes per 4 m cell: street-lamp light, distance from shore (quarter metres), openness of the water, unused. */
  private aux!: Uint8Array;
  private rough!: Int16Array;
  stats = { buildMs: 0, built: 0, errors: 0 };

  constructor(readonly man: Manifest, readonly base: string, public radius: number) {
    for (const [i, j] of man.chunks) this.known.add(this.key(i, j));
    this.play = new Float32Array(man.play.flat());
    U.uMask.value = byteTexture(new Uint8Array(man.nx * man.nz), man.nx, man.nz);
    U.uGrid.value.set(man.x0, man.z0, man.chunk, man.nx);
  }

  key(i: number, j: number) { return j * this.man.nx + i; }
  private cell(x: number, z: number): [number, number] {
    return [Math.floor((x - this.man.x0) / this.man.chunk), Math.floor((z - this.man.z0) / this.man.chunk)];
  }

  /** Load the always-present distant layer. */
  async init() {
    const ov = await loadPack(`${this.base}/overview.bin`);
    this.overview = ov.a.cls as Uint8Array;
    this.aux = ov.a.aux as Uint8Array;
    this.rough = ov.a.hgt as Int16Array;
    const n = this.man.nx * 64, t = new THREE.DataTexture(this.aux, n, n, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    U.uAux.value = t;
    this.outer = { cls: ov.a.outer as Uint8Array, n: ov.m.on, res: ov.m.ores, half: ov.m.ohalf };
    this.farGround(ov.a.outer as Uint8Array, ov.m);
    await Promise.all([this.loadFar(), this.loadFarDecks()]);
  }

  private farGround(outer: Uint8Array, m: Record<string, number>) {
    const { w, h, res } = this.man.overview, S = this.man.chunk * this.man.nx, step = 32, k = S / step, x0 = this.man.x0, z0 = this.man.z0;
    const axis = (o: number) => {
      const a: number[] = [];
      for (let v = -m.ohalf; v < o - 700; v += 1200) a.push(v);
      for (let i = 0; i <= k; i++) a.push(o + i * step);
      for (let v = o + S + 1200; v < m.ohalf; v += 1200) a.push(v);
      a.push(m.ohalf);
      return a;
    };
    const X = axis(x0), Z = axis(z0), nx = X.length, nz = Z.length, pos = new Float32Array(nx * nz * 3), nrm = new Float32Array(nx * nz * 3), idx: number[] = [];
    const lake = (x: number, z: number) => outer[Math.min(m.on - 1, Math.max(0, Math.floor((z + m.ohalf) / m.ores))) * m.on + Math.min(m.on - 1, Math.max(0, Math.floor((x + m.ohalf) / m.ores)))] === C.LAKE;
    Z.forEach((z, j) => X.forEach((x, i) => {
      const o = (j * nx + i) * 3, inside = x >= x0 && x <= x0 + S && z >= z0 && z <= z0 + S;
      pos[o] = x; pos[o + 2] = z; nrm[o + 1] = 1;
      pos[o + 1] = (inside ? this.roughHeight(x, z) : lake(x, z) ? 0 : 5) - 0.12;
      if (i && j) { const q = j * nx + i; idx.push(q - nx - 1, q - 1, q, q - nx - 1, q, q - nx); }
    }));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, farGroundMaterial(byteTexture(this.overview, w, h), res, byteTexture(outer, m.on, m.on), m.ohalf));
    mesh.frustumCulled = false;
    this.root.add(mesh);
  }

  private async loadFarDecks() {
    const { a } = await loadPack(`${this.base}/far/decks.bin`), pos = new Float32Array(a.pos.length);
    for (let i = 0; i < pos.length; i += 3) { pos[i] = a.pos[i] / 8; pos[i + 1] = a.pos[i + 1] / 32; pos[i + 2] = a.pos[i + 2] / 8; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('cls', new THREE.BufferAttribute(a.k, 1));
    g.setAttribute('ch', new THREE.BufferAttribute(a.ch, 1));
    g.setIndex(new THREE.BufferAttribute(a.i, 1));
    const mesh = new THREE.Mesh(g, this.mat.farDeck);
    mesh.frustumCulled = false;
    this.root.add(mesh);
  }

  private async loadFar() {
    const todo = [...this.man.fars];
    const one = async () => {
      for (let f = todo.shift(); f; f = todo.shift()) {
        const r = await this.pool.run<{ boxes: BoxGeo; trees: { pos?: Float32Array; dat?: Float32Array }; m: Record<string, number> }>({ type: 'far', url: this.abs(`far/${f[0]}_${f[1]}.bin`) });
        const g = new THREE.BufferGeometry(), b = r.boxes;
        g.setAttribute('position', new THREE.BufferAttribute(b.pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(b.nrm, 4, true));
        g.setAttribute('color', new THREE.BufferAttribute(b.col, 4, true));
        g.setAttribute('ch', new THREE.BufferAttribute(b.ch, 1));
        g.setAttribute('fst', new THREE.BufferAttribute(b.fst, 2));
        g.setIndex(new THREE.BufferAttribute(b.idx, 1));
        const mesh = new THREE.Mesh(g, this.mat.far);
        mesh.position.set(r.m.cx, 0, r.m.cz);
        this.root.add(mesh);
        if (r.trees.pos) {
          const t = new THREE.InstancedBufferGeometry();
          for (const k of ['position', 'normal']) t.setAttribute(k, this.geo.farTree.getAttribute(k));
          t.setIndex(this.geo.farTree.getIndex());
          t.setAttribute('tpos', new THREE.InstancedBufferAttribute(r.trees.pos, 4));
          t.setAttribute('tdat', new THREE.InstancedBufferAttribute(r.trees.dat!, 3));
          t.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 15, 0), 780);
          const tm = new THREE.Mesh(t, this.mat.farTree);
          tm.position.copy(mesh.position);
          this.root.add(tm);
        }
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, this.pool.size - 1) }, one));
  }

  private abs(p: string) { return new URL(`${this.base}/${p}`, location.href).href; }

  /** Stream chunks around a point. Call once per frame. */
  update(x: number, z: number) {
    this.fx = x;
    this.fz = z;
    // Attach at most one finished chunk per frame so uploads do not stack up.
    const done = this.ready.shift();
    if (done) this.attach(done.k, done.r);
    const out = this.radius + KEEP, leaf = U.uLeaf.value, thin = leaf < 0.97;
    if (this.mat.farTree.alphaToCoverage !== thin) { this.mat.farTree.alphaToCoverage = thin; this.mat.farTree.needsUpdate = true; }
    for (const [k, c] of this.chunks) {
      const d = this.dist(c.i, c.j);
      if (d > out) this.detach(k); else for (const [m, a, b, role] of c.lod) { m.visible = d >= a && d < b && (role !== 'bare' || leaf < 0.95) && (role !== 'crown' || leaf > 0.03); }
    }
    if (this.pool.free > 0 && this.ready.length < 3) {
      const want: [number, number, number][] = [];
      const n = Math.ceil(this.radius / this.man.chunk) + 1;
      const [ci, cj] = this.cell(x, z);
      for (let j = cj - n; j <= cj + n; j++)
        for (let i = ci - n; i <= ci + n; i++) {
          if (i < 0 || j < 0 || i >= this.man.nx || j >= this.man.nz) continue;
          const k = this.key(i, j);
          if (!this.known.has(k) || this.chunks.has(k) || this.loading.has(k) || (this.failed.get(k) ?? 0) > 2) continue;
          const d = this.dist(i, j);
          if (d <= this.radius) want.push([d, i, j]);
        }
      want.sort((a, b) => a[0] - b[0]);
      for (const [, i, j] of want.slice(0, this.pool.free)) this.request(i, j);
    }
  }

  private dist(i: number, j: number) {
    const s = this.man.chunk, x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s;
    return Math.hypot(Math.max(x0 - this.fx, 0, this.fx - x0 - s), Math.max(z0 - this.fz, 0, this.fz - z0 - s));
  }

  private clearings: { ring: [number, number][]; box: number[]; what: number }[] = [];
  /** Leave out mapped trees, street furniture or parked cars inside a ring of world [x, z] corners. Call it while
   *  the module registers, before any chunk loads. `decks` also leaves out platforms, footbridges and raised stairs. */
  clearing(ring: [number, number][], o: { trees?: boolean; furniture?: boolean; cars?: boolean; decks?: boolean } = {}) {
    const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), { trees = true, furniture = true, cars = true, decks = false } = o;
    this.clearings.push({ ring, box: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], what: (trees ? 1 : 0) | (furniture ? 2 : 0) | (cars ? 4 : 0) | (decks ? 8 : 0) });
  }
  private cuts: number[][] = [];
  /** Lower the mapped building that stands on a spot to `top` metres above the lake, or leave it out when `top` is 0.
   *  For wrong heights and for buildings that are gone. Call it while the module registers. */
  cut(x: number, z: number, top = 0) { this.cuts.push([x, z, top]); }
  /** No wooden back porch on the mapped house that stands on a spot. */
  noPorch(x: number, z: number) { this.cuts.push([x, z, -1]); }

  private grades: { path: number[][]; under: number }[] = [];
  /** Correct mapped rails that run along a path of points: x, z, height of the rail (NaN keeps it) and 1 where it is raised on
   *  steel, then optionally how far to move it in x and z. Rails higher than `under` stay as they are. The ground is cut back beside rails that lie on it. */
  regrade(path: number[][], under: number) { this.grades.push({ path, under }); }

  private request(i: number, j: number) {
    const k = this.key(i, j);
    this.loading.add(k);
    const s = this.man.chunk, x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s;
    const clear = this.clearings.filter((c) => c.box[0] < x0 + s && c.box[1] > x0 && c.box[2] < z0 + s && c.box[3] > z0).map((c) => ({ what: c.what, ring: new Float32Array(c.ring.flatMap(([x, z]) => [x - x0, z - z0])) }));
    const cut = this.cuts.filter((c) => c[0] > x0 - 90 && c[0] < x0 + s + 90 && c[1] > z0 - 90 && c[1] < z0 + s + 90).map((c) => [c[0] - x0, c[1] - z0, c[2]]);
    const grade = this.grades.map((g) => ({ under: g.under, path: g.path.filter((q) => q[0] > x0 - 5 && q[0] < x0 + s + 5 && q[1] > z0 - 5 && q[1] < z0 + s + 5).map((q) => [q[0] - x0, q[1] - z0, ...q.slice(2)]) })).filter((g) => g.path.length);
    this.pool.run<NearResult>({ type: 'near', url: this.abs(`c/${i}_${j}.bin`), size: s, clear, cut, grade })
      .then((r) => this.ready.push({ k, r }))
      .catch((e) => {
        this.loading.delete(k);
        this.failed.set(k, (this.failed.get(k) ?? 0) + 1);
        this.stats.errors++;
        console.error(`chunk ${i},${j}:`, e);
      });
  }

  private attach(k: number, r: NearResult) {
    this.loading.delete(k);
    const i = k % this.man.nx, j = Math.floor(k / this.man.nx), s = this.man.chunk;
    if (this.dist(i, j) > this.radius + KEEP) return;
    const x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s, group = new THREE.Group(), lod: Chunk['lod'] = [];
    group.position.set(x0, 0, z0);
    const own = (g: THREE.BufferGeometry, m: THREE.Material, cast: boolean) => {
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      mesh.castShadow = cast;
      group.add(mesh);
      return mesh;
    };
    const G = r.ground, F = r.facades;
    if (G.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(G.nrm, 4, true));
      g.setAttribute('cls', new THREE.BufferAttribute(G.cls, 1));
      g.setIndex(new THREE.BufferAttribute(G.idx, 1));
      own(g, this.mat.ground, !!r.decks);
    }
    if (G.widx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.wpos, 3));
      g.setAttribute('cls', new THREE.BufferAttribute(G.wkind, 1));
      g.setIndex(new THREE.BufferAttribute(G.widx, 1));
      own(g, this.mat.water, false);
    }
    if (F && F.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(F.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(F.nrm, 4, true));
      g.setAttribute('color', new THREE.BufferAttribute(F.col, 4, true));
      g.setAttribute('wuv', new THREE.BufferAttribute(F.uv, 4));
      g.setAttribute('inf', new THREE.BufferAttribute(F.inf, 4));
      g.setIndex(new THREE.BufferAttribute(F.idx, 1));
      own(g, this.mat.facade, true).position.set(s / 2, 0, s / 2);
    }
    if (r.props.idx.length) lod.push([own(geometry(r.props), this.mat.prop, true), 0, 520, '']);
    const inst = (t: Instances, geo: THREE.BufferGeometry[], mat: THREE.Material, split: number, far: number, role: Role = '') => {
      if (!t.n) return;
      const im = new THREE.InstancedBufferAttribute(t.m, 16), ic = t.c && new THREE.InstancedBufferAttribute(t.c, 3);
      geo.forEach((g, hi) => {
        const m = new THREE.InstancedMesh(g, mat, 0);
        m.instanceMatrix = im;
        if (ic) m.instanceColor = ic;
        m.count = t.n;
        m.boundingSphere = new THREE.Sphere(new THREE.Vector3(s / 2, 12, s / 2), 196);
        m.castShadow = m.receiveShadow = true;
        group.add(m);
        lod.push(hi ? [m, 0, split, role] : [m, split, far, role]);
      });
    };
    inst(r.trees, this.geo.tree, this.mat.tree, 60, 1e9, 'crown');
    inst(r.trees, this.geo.bare, this.mat.trunk, 60, 1e9, 'bare');
    r.cars.sets.forEach((t, k) => inst(t, this.geo.car[k], this.mat.car, 90, 430));
    this.root.add(group);

    const solids: Solids = { prisms: makePrisms(r.keep, x0 + s / 2, z0 + s / 2), segs: [], posts: [] };
    const B = r.cars.box;
    for (let q = 0; q < B.length; q += 5) solids.prisms.push(carPrism(x0 + B[q], z0 + B[q + 1], B[q + 2], B[q + 3], B[q + 4]));
    for (let q = 0; q < r.posts.length; q += 5) solids.posts.push({ x: x0 + r.posts[q], z: z0 + r.posts[q + 1], r: r.posts[q + 2], y0: r.posts[q + 3], y1: r.posts[q + 4] } as Post);
    if (r.decks) for (let q = 0, g = r.decks.segs; q < g.length; q += 6) {
      const ax = x0 + g[q], az = z0 + g[q + 1], bx = x0 + g[q + 2], bz = z0 + g[q + 3];
      solids.segs.push({ ax, az, bx, bz, y0: g[q + 4], y1: g[q + 5], minX: Math.min(ax, bx), maxX: Math.max(ax, bx), minZ: Math.min(az, bz), maxZ: Math.max(az, bz) } as Seg);
    }
    this.collision.add(solids);
    const c: Chunk = {
      i, j, x0, z0, group, solids, lod, raw: r.keep, buildings: r.keep.bstyle?.length ?? 0,
      cls: (r.keep.cls as Uint8Array) ?? null, pl: (r.keep.pl as Int16Array) ?? null,
      H: new HeightGrid(r.keep.hgt as Int16Array), decks: r.decks && new DeckGrid(r.decks, x0, z0),
    };
    this.chunks.set(k, c);
    this.setMask(k, 255);
    this.stats.buildMs += r.ms;
    this.stats.built++;
    for (const f of this.onChunk) f(c, true);
  }

  private detach(k: number) {
    const c = this.chunks.get(k)!;
    for (const f of this.onChunk) f(c, false);
    this.root.remove(c.group);
    c.group.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); else if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.collision.remove(c.solids);
    this.chunks.delete(k);
    this.setMask(k, 0);
  }

  private setMask(k: number, v: number) {
    const t = U.uMask.value!;
    (t.image.data as Uint8Array)[k] = v;
    t.needsUpdate = true;
  }

  /** True when every chunk within r of the point is on screen. */
  isReady(x: number, z: number, r = 60) {
    const s = this.man.chunk;
    const [i0, j0] = this.cell(x - r, z - r), [i1, j1] = this.cell(x + r, z + r);
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const k = this.key(i, j);
        if (i < 0 || j < 0 || i >= this.man.nx || j >= this.man.nz || !this.known.has(k)) continue;
        const cx = this.man.x0 + i * s, cz = this.man.z0 + j * s;
        const d = Math.hypot(Math.max(cx - x, 0, x - cx - s), Math.max(cz - z, 0, z - cz - s));
        if (d <= r && !this.chunks.has(k) && (this.failed.get(k) ?? 0) <= 2) return false;
      }
    return true;
  }

  get pending() { return this.loading.size + this.ready.length; }

  chunkAt(x: number, z: number) {
    const [i, j] = this.cell(x, z);
    return i < 0 || j < 0 || i >= this.man.nx || j >= this.man.nz ? undefined : this.chunks.get(this.key(i, j));
  }

  /** Surface class from the 0.5 m raster, or the 2 m overview when unloaded. */
  classAt(x: number, z: number): number {
    const c = this.chunkAt(x, z);
    if (c?.cls) {
      const u = Math.min(RAS - 1, Math.max(0, Math.floor((x - c.x0) * 2))), v = Math.min(RAS - 1, Math.max(0, Math.floor((z - c.z0) * 2)));
      return c.cls[v * RAS + u];
    }
    const { w, h, res } = this.man.overview;
    const u = Math.floor((x - this.man.x0) / res), v = Math.floor((z - this.man.z0) / res);
    return u < 0 || v < 0 || u >= w || v >= h ? C.NONE : this.overview[v * w + u];
  }

  /** Terrain height from the 8 m grid that is always in memory. */
  roughHeight(x: number, z: number) {
    const n = this.man.nx * 32 + 1, u = Math.min(n - 1.001, Math.max(0, (x - this.man.x0) / 8)), v = Math.min(n - 1.001, Math.max(0, (z - this.man.z0) / 8));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.rough, o = j * n + i;
    return ((h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + n] * (1 - a) + h[o + n + 1] * a) * b) * 0.01;
  }

  /** Metres from the shoreline for points in the lake (0 on land, 60 at most). */
  shore(x: number, z: number) { return this.auxAt(x, z, 1) / 4; }

  /** 0 in harbors, lagoons and on land, 1 on the open lake. */
  open(x: number, z: number) { return this.auxAt(x, z, 2) / 255; }

  private auxAt(x: number, z: number, c: number) {
    const n = this.man.nx * 64, u = Math.min(n - 1.001, Math.max(0, (x - this.man.x0) / 4 - 0.5)), v = Math.min(n - 1.001, Math.max(0, (z - this.man.z0) / 4 - 0.5));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, g = (p: number, q: number) => this.aux[(q * n + p) * 4 + c];
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b;
  }

  /** Bare ground or water surface at a point, ignoring buildings and decks. */
  surface(x: number, z: number): Surface {
    const c = this.chunkAt(x, z), cls = this.classAt(x, z);
    if (isWater(cls)) return { y: this.waterLevel(x, z, cls), cls, water: true, loaded: !!c };
    return { y: (c ? c.H.at(x - c.x0, z - c.z0) : this.roughHeight(x, z)) + RAISE[cls], cls, water: false, loaded: !!c };
  }

  waterLevel(x: number, z: number, cls: number) {
    if (cls !== C.POND) return 0;
    const c = this.chunkAt(x, z);
    if (!c?.pl) return this.roughHeight(x, z);
    const u = Math.min(31, Math.max(0, Math.floor((x - c.x0) / 8))), v = Math.min(31, Math.max(0, Math.floor((z - c.z0) / 8)));
    return c.pl[v * 32 + u] * 0.01;
  }

  /** Depth to the bed. Beaches shelve; everything else drops off. */
  depth(x: number, z: number, cls: number) { return cls === C.LAKE ? Math.min(3.4, 0.12 + this.shore(x, z) * 0.085) : cls === C.POND ? 1.3 : 2.6; }

  /** Highest surface to stand on that is not above maxY. Ground always counts. */
  floor(x: number, z: number, maxY: number): Floor {
    const s = this.surface(x, z);
    const f: Floor = { y: s.water ? s.y - this.depth(x, z, s.cls) : s.y, cls: s.cls, kind: s.water ? 'water' : 'ground', prism: null };
    const b = this.collision.floor(x, z, maxY);
    if (b.y > f.y) { f.y = b.y; f.kind = 'roof'; f.cls = C.BUILDING; f.prism = b.prism; }
    const take = (y: number, _t: number, cls: number) => { if (y <= maxY && y > f.y) { f.y = y; f.kind = 'deck'; f.cls = cls; f.prism = null; } };
    this.chunkAt(x, z)?.decks?.each(x, z, take);
    this.walks.each(x, z, take);
    return f;
  }

  /** Lowest underside at or above minY. */
  ceiling(x: number, z: number, minY: number) {
    let y = this.collision.ceiling(x, z, minY);
    const take = (t: number, th: number) => { if (t - th >= minY && t - th < y) y = t - th; };
    this.chunkAt(x, z)?.decks?.each(x, z, take);
    this.walks.each(x, z, take);
    return y;
  }

  /** Is a deck slab in the way between y0 and y1? */
  slab(x: number, z: number, y0: number, y1: number) {
    let hit = false;
    const take = (t: number, th: number) => { if (t > y0 && t - th < y1) hit = true; };
    this.chunkAt(x, z)?.decks?.each(x, z, take);
    this.walks.each(x, z, take);
    return hit;
  }

  inPlay(x: number, z: number) { return inRing(this.play, x, z); }

  /** Nearest point inside the playable area. */
  clampToPlay(x: number, z: number): [number, number] {
    if (this.inPlay(x, z)) return [x, z];
    const p = this.play;
    let bd = Infinity, bx = x, bz = z;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const ex = p[i] - p[j], ez = p[i + 1] - p[j + 1];
      const t = Math.max(0, Math.min(1, ((x - p[j]) * ex + (z - p[j + 1]) * ez) / (ex * ex + ez * ez)));
      const qx = p[j] + ex * t, qz = p[j + 1] + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2;
      if (d < bd) { bd = d; bx = qx; bz = qz; }
    }
    return [bx, bz];
  }
}

function byteTexture(a: Uint8Array, w: number, h: number) {
  const t = new THREE.DataTexture(a, w, h, THREE.RedFormat);
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/** Box around a parked car: low bonnet and boot are ignored. */
function carPrism(x: number, z: number, a: number, y: number, type: number): Prism {
  const c = Math.cos(a), s = Math.sin(a), l = [2.3, 2.32, 2.5][type], w = [0.91, 0.91, 0.97][type], r = new Float32Array(8);
  [[l, w], [l, -w], [-l, -w], [-l, w]].forEach(([p, q], i) => { r[i * 2] = x + p * c + q * s; r[i * 2 + 1] = z - p * s + q * c; });
  const ex = Math.abs(l * c) + Math.abs(w * s), ez = Math.abs(l * s) + Math.abs(w * c);
  return { minX: x - ex, maxX: x + ex, minZ: z - ez, maxZ: z + ez, z0: y - 0.3, z1: y + [1.43, 1.72, 2.05][type], rings: [r], style: -1 };
}

function makePrisms(a: Record<string, Arr>, cx: number, cz: number): Prism[] {
  const out: Prism[] = [];
  if (!a.bstyle) return out;
  const { bp0, pr0, rv0, vxy, pz0, pz1, bstyle, bflag } = a;
  for (let b = 0; b < bstyle.length; b++) {
    if (bflag[b] & 4) continue; // landmark modules bring their own walls
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const rings: Float32Array[] = [];
      let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
      for (let r = pr0[q]; r < pr0[q + 1]; r++) {
        const s = rv0[r], n = rv0[r + 1] - s, f = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) {
          const x = (f[i * 2] = cx + vxy[(s + i) * 2] * 0.01), z = (f[i * 2 + 1] = cz + vxy[(s + i) * 2 + 1] * 0.01);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
        rings.push(f);
      }
      const z1 = pz1[q] * 0.01, canopy = bstyle[b] === 15;
      out.push({ minX, minZ, maxX, maxZ, z0: canopy ? z1 - 0.5 : pz0[q] * 0.01, z1, rings, roof: roofParams(a as never, q, cx, cz), style: bstyle[b] });
    }
  }
  return out;
}
