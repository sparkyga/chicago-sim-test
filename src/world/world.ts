import { parkedShade, quad } from '../render/contact';
import { Halos } from '../render/halos';
import { LAMPS, P as THING } from './build/props';
import * as THREE from 'three';
import { C, RAISE, isWater } from './classes';
import { CollisionWorld, STOOP, inRing, slab, stoop, type Post, type Prism, type Seg, type Solids } from './collision';
import { loadPack, type Arr } from './format';
import type { Manifest } from './manifest';
import { Pool } from './pool';
import type { NearJob } from './worker';
import { Beyond, HIGH, pieces } from './beyond';
import { DeckGrid, type DeckPack } from './decks';
import { HUNG } from './hung';
import { LANDINGS } from './landings';
import { boreAt, boxOf, lid, roofAt, type Bore } from './bores';
import { treadAt, Walks } from './walk';
import { Green } from './green';
import { EDGE } from '../render/species';
import { BANKS, FENCES, PEN, ROOFS, TURF, WANT, type Grown } from './build/grow';
import type { Room } from './build/carve';
import { dips } from './build/mouths';
import { HeightGrid, docked, type GroundGeo, type Level } from './build/ground';
import type { BoxGeo } from './build/buildings';
import type { FacadeGeo } from './build/facades';
import type { Instances } from './build/plants';
import type { PropGeo } from './build/props';
import { ALLEY_LAMP, HAS, Lines } from './build/alleys';
import { roofParams } from './build/roofs';
import { bodies, CABINS, parkedDepth, parkedMaterial } from '../render/bodies';
import { FAR_TREE, farTreeGeometry, geometry } from '../render/models';
import { CARS } from './palette';
import { Spread } from '../render/spread';
import { U, facadeMaterial, farDeckMaterial, farGroundMaterial, farMaterial, farTreeMaterial, groundMaterial, propMaterial, thinDepth, waterMaterial } from '../render/materials';

export interface Chunk {
  i: number; j: number; x0: number; z0: number;
  group: THREE.Group;
  solids: Solids;
  cls: Uint8Array | null;
  pl: Int16Array | null;
  H: HeightGrid;
  /** How far the curb is let down at a place of the chunk, see build/mouths.ts. */
  dip: ((x: number, z: number) => number) | null;
  /** Docks that lie on the water, and the ends of the paths to them, have a height of their own. */
  level: Level | null;
  decks: DeckGrid | null;
  /** Ways that run below its ground, see `bore`. */
  bores: Bore[] | null;
  buildings: number;
  /** Front doors, four numbers each: x, z in chunk metres, the angle out, and how far one walks straight on. */
  doors: Float32Array;
  raw: Record<string, Arr>;
  /** What of it is there, bits of WANT. */
  has: number;
  /** Street furniture, rails and railings: hidden far away, and without shadows at a middle distance. */
  props: THREE.Mesh | null;
  /** How many numbers of its index are only for afar, how many only for close by, how many of tiny things, how many of words, which a phone does without, and all of them. */
  layers: { far: number; near: number; tiny: number; words: number; all: number };
  /** Walls and roofs, and how much of their index is left once cornices, crests and awnings are too far away to see. */
  walls: { g: THREE.BufferGeometry; mesh: THREE.Mesh; shell: number; all: number } | null;
  /** One matrix per tree, column-major, in chunk metres. `onChunk` callbacks may still change them. Species: `world.grove.kinds(world.key(i, j))`. */
  trees: Float32Array;
  /** Where the map has each of them, before it stepped aside: x, z, height, radius (`Instances.home`). */
  homes: Float32Array | null;
  /** Which corners of walls and props belong to which house, and to which piece of street furniture: where each begins, and where the last one ends. */
  own: { walls: Uint32Array | null; houses: Uint32Array; items: Uint32Array };
}

export interface Surface { y: number; cls: number; water: boolean; loaded: boolean }
export interface Floor { y: number; cls: number; kind: 'ground' | 'water' | 'roof' | 'deck'; prism: Prism | null }

interface NearResult {
  rooms?: Room[]; ground: GroundGeo; facades: FacadeGeo | null; props: PropGeo; trees: Instances; cars: { set: Instances; box: Float32Array };
  decks: DeckPack | null; keep: Record<string, Arr>; posts: Float32Array; steps: Float32Array; doors: Float32Array; pads: Float32Array; ms: number;
}
interface NearResult extends Grown {}

const RAS = 512; // class raster cells per chunk side
/** Metres past the line where even the last scenery is about to end. */
export const FENCE = 100;
/** What is drawn by rule gives way by a hair of depth to what was built by hand in the same plane, a wall over a wall or paving on the ground: of equal right they would flicker. */
const behind = <M extends THREE.Material>(m: M, slope: number, units: number) => { m.polygonOffset = true; m.polygonOffsetFactor = slope; m.polygonOffsetUnits = units; return m; };
/** Metres around the player within which the far tiles are there before one can start. */
const SOON = 1500;
const KEEP = 110; // chunks linger this far past the load radius
/** How far past the load radius the parts of the program are fetched that blocks there will need. */
const AHEAD = 320;
const OVER = 0.42; // the overview's part of the bytes of the distant layer
/** Outer edges of the detail bands in metres. */
const FULL = { cars: [46, 140, 400] }, LITE = { cars: [24, 80, 260] };

/** Fences of yards and posts as the collision knows them. */
const yardSegs = (g: Float32Array, x0: number, z0: number) => { const out: Seg[] = []; for (let q = 0; q < g.length; q += 7) { const ax = x0 + g[q], az = z0 + g[q + 1], bx = x0 + g[q + 2], bz = z0 + g[q + 3]; out.push({ ax, az, bx, bz, y0: g[q + 4], y1: g[q + 5], minX: Math.min(ax, bx), maxX: Math.max(ax, bx), minZ: Math.min(az, bz), maxZ: Math.max(az, bz), ...(g[q + 6] ? { blind: true } : null) } as Seg); } return out; };
const posts = (g: Float32Array, x0: number, z0: number) => { const out: Post[] = []; for (let q = 0; q < g.length; q += 5) out.push({ x: x0 + g[q], z: z0 + g[q + 1], r: g[q + 2], y0: g[q + 3], y1: g[q + 4] } as Post); return out; };

export class World {
  readonly root = new THREE.Group();
  readonly collision = new CollisionWorld();
  /** Meshes with a material for each part, whose shadow is one piece all the same: see `split` in render/stage.ts. */
  split = new Set<THREE.Mesh>();
  /** Floors, stairs and seating of hand-built places. */
  readonly walks = new Walks();
  readonly pool = new Pool();
  readonly chunks = new Map<number, Chunk>();
  /** Called when a chunk appears or goes, for landmark modules. */
  onChunk: ((c: Chunk, on: boolean) => void)[] = [];
  private known = new Set<number>();
  private loading = new Set<number>();
  /** Blocks that did not come, how often, and the ones whose turn has come again. */
  private failed = new Map<number, number>();
  private again = new Set<number>();
  private ready: { k: number; r: NearResult; want: number }[] = [];
  readonly play: Float32Array;
  /** How far the playable area reaches: least x, greatest x, least z, greatest z. */
  readonly span: [number, number, number, number];
  private mat = { ground: behind(groundMaterial(), 0.05, 2), water: waterMaterial(), facade: behind(facadeMaterial(), 0.1, 4), big: behind(facadeMaterial(true), 0.1, 4), prop: propMaterial(true, undefined, true), car: parkedMaterial(), far: farMaterial(), farTree: farTreeMaterial(), farDeck: farDeckMaterial() };
  /** Railings throw no shadow: solid sheets would, for the sun. */
  private bars = thinDepth();
  /** Gets the graphics chip ready for something in the background, see main.ts. The programs for walls are the longest ones, so they are asked for
   *  before the first chunk is there, and walls are only shown once they are done. Otherwise the page would stand still for as long. */
  warm: ((o: THREE.Object3D) => Promise<unknown>) | null = null;
  /** 0 not asked for, 1 under way, 2 there. */
  private walled = 0;
  private farTree = farTreeGeometry();
  /** The city around the map. Loads by itself once `beyond.load()` was called. */
  readonly beyond = new Beyond(this);
  /** What stands in for it until then: a coarse sheet of land and lake. */
  private horizon: THREE.Mesh | null = null;
  /** Trees, yards, small plants and the snow on them. */
  readonly green: Green;
  get grove() { return this.green.grove; }
  get yards() { return this.green.yards; }
  get sprigs() { return this.green.sprigs; }
  /** The glow around street lamps. */
  readonly halos = new Halos();
  /** Poles and wires of the alleys, once they are known. */
  lines: Lines | null = null;
  /** Parked cars. */
  readonly cars = new Spread([{ lod: [0, 1, 2].map((l) => bodies(new THREE.BufferGeometry(), l as 0)), mat: this.mat.car, depth: parkedDepth() }, { lod: [quad(), quad(), quad()], mat: parkedShade(), flat: 2 }], true, [46, 140, 400], 1);
  /** Tiles of distant buildings, the tall ones first in each, and their trees, thinned out with distance. */
  private fars: { g: THREE.BufferGeometry; tall: number; /** Those over 20 m. */ high: number; all: number; x: number; z: number; I: number; J: number; trees: THREE.InstancedBufferGeometry | null; n: number }[] = [];
  /** Fewer details for phones. */
  lite = false;
  private fx = 0;
  private fz = 0;
  overview!: Uint8Array;
  /** Lake or land far beyond the map: a square raster `n` cells wide, `res` metres each, centred on the origin. */
  outer!: { cls: Uint8Array; n: number; res: number; half: number };
  /** Four bytes per 4 m cell: street-lamp light, distance from shore and from the nearest beach (both in quarter metres, the beach in the last one), openness of the water. */
  private aux!: Uint8Array;
  private rough!: Int16Array;
  stats = { buildMs: 0, built: 0, errors: 0 };

  constructor(readonly man: Manifest, readonly base: string, public radius: number) {
    for (const [i, j] of man.chunks) this.known.add(this.key(i, j));
    this.play = new Float32Array(man.play.flat());
    { const X = man.play.map((p) => p[0]), Z = man.play.map((p) => p[1]); this.span = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; }
    addEventListener('online', () => { for (const k of this.failed.keys()) this.again.add(k); });
    this.root.add(this.cars.root, this.beyond.root, this.halos.points);
    this.green = new Green(man, this.walks, (x, z) => this.mapped(x, z));
    this.root.add(this.green.root);
    U.uMask.value = byteTexture(new Uint8Array(man.nx * (man.nz + 1)), man.nx, man.nz + 1); // the last row stays 0, for what no chunk ever hides
    U.uGrid.value.set(man.x0, man.z0, man.chunk, man.nx);
  }

  key(i: number, j: number) { return j * this.man.nx + i; }
  private cell(x: number, z: number): [number, number] {
    return [Math.floor((x - this.man.x0) / this.man.chunk), Math.floor((z - this.man.z0) / this.man.chunk)];
  }

  /** Hears how much of the distant layer has arrived, 0 to 1. */
  onLoad: (share: number) => void = () => {};
  /** Load the always-present distant layer. With a point it only waits for the tiles around it; the others follow while one can walk already. */
  async init(from?: [number, number]) {
    const ov = await loadPack(`${this.base}/overview.bin`, 4, (k) => this.onLoad(k * OVER));
    this.overview = ov.a.cls as Uint8Array;
    this.aux = ov.a.aux as Uint8Array;
    this.rough = ov.a.hgt as Int16Array;
    this.green.banks(this.overview, this.aux);
    const n = this.man.nx * 64, t = new THREE.DataTexture(this.aux, n, n, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    U.uAux.value = t;
    this.outer = { cls: ov.a.outer as Uint8Array, n: ov.m.on, res: ov.m.ores, half: ov.m.ohalf };
    this.farGround(ov.a.outer as Uint8Array, ov.m);
    void loadPack(`${this.base}/alleys.bin`).then((p) => { this.lines = new Lines(p); this.lamps(this.lines.heads().map((h) => [h[0], h[2]] as const), 0.8); }, (e) => console.warn(e));
    await Promise.all([this.loadFar(from), this.loadFarDecks().catch((e) => console.error('far decks:', e))]);
  }

  private farGround(outer: Uint8Array, m: Record<string, number>) {
    const { w, h, res } = this.man.overview, S = this.man.chunk * this.man.nx, step = 32, k = S / step, x0 = this.man.x0, z0 = this.man.z0;
    // The lake that can be sailed reaches past the chunks: there the sheet needs points of its own, or its slope to the next shore would show.
    const axis = (o: number, far: number) => {
      const a: number[] = [], end = Math.max(k, Math.ceil((far + 200 - o) / step));
      for (let v = -m.ohalf; v < o - 700; v += 1200) a.push(v);
      for (let i = 0; i <= end; i++) a.push(o + i * step);
      for (let v = o + end * step + 1200; v < m.ohalf; v += 1200) a.push(v);
      a.push(m.ohalf);
      return a;
    };
    const X = axis(x0, this.span[1]), Z = axis(z0, 0), nx = X.length, nz = Z.length, pos = new Float32Array(nx * nz * 3), nrm = new Float32Array(nx * nz * 3), idx: number[] = [], tile = this.man.chunk * 14, tiles = new Map<number, number[]>();
    const lake = (x: number, z: number) => outer[Math.min(m.on - 1, Math.max(0, Math.floor((z + m.ohalf) / m.ores))) * m.on + Math.min(m.on - 1, Math.max(0, Math.floor((x + m.ohalf) / m.ores)))] === C.LAKE;
    Z.forEach((z, j) => X.forEach((x, i) => {
      const o = (j * nx + i) * 3, inside = x >= x0 && x <= x0 + S && z >= z0 && z <= z0 + S;
      pos[o] = x; pos[o + 2] = z; nrm[o + 1] = 1;
      // Where the lake has no chunks, this is the water one floats on.
      pos[o + 1] = lake(x, z) && !this.mapped(x, z) ? 0 : (inside ? this.roughHeight(x, z) : lake(x, z) ? 0 : 5) - 0.12;
      if (!i || !j) return;
      const q = j * nx + i, u = X[i - 1], v = Z[j - 1], k = u >= x0 && v >= z0 && x <= x0 + S && z <= z0 + S ? Math.floor((v - z0) / tile) * 64 + Math.floor((u - x0) / tile) : -1; // under the map in tiles, so that only those in view are drawn
      let t = k < 0 ? idx : tiles.get(k);
      if (!t) tiles.set(k, (t = []));
      t.push(q - nx - 1, q - 1, q, q - nx - 1, q, q - nx);
    }));
    const mat = farGroundMaterial(this.far_ = byteTexture(this.overview, w, h), res, byteTexture(outer, m.on, m.on), m.ohalf);
    for (const t of [idx, ...tiles.values()]) {
      const of = new Map<number, number>(), g = new THREE.BufferGeometry(), I = t.map((q) => { let n = of.get(q); if (n === undefined) of.set(q, (n = of.size)); return n; }), P = new Float32Array(of.size * 3), N = new Float32Array(of.size * 3);
      for (const [q, n] of of) { P.set(pos.subarray(q * 3, q * 3 + 3), n * 3); N[n * 3 + 1] = 1; }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      g.setIndex(I);
      const mesh = new THREE.Mesh(g, mat);
      if (t === idx) this.horizon = mesh;
      this.root.add(mesh);
    }
  }

  /** The city around the map has arrived: take away what stood in for it. */
  around(there: boolean) { this.horizon!.visible = !there; U.uAround.value = there ? 1 : 0; }

  private async loadFarDecks() {
    const { a, m } = await loadPack(`${this.base}/far/decks.bin`), pos = new Float32Array(a.pos.length), { cx = 0, cz = 0 } = m;
    for (let i = 0; i < pos.length; i += 3) { pos[i] = a.pos[i] / 8 + cx; pos[i + 1] = a.pos[i + 1] / 32; pos[i + 2] = a.pos[i + 2] / 8 + cz; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('cls', new THREE.BufferAttribute(a.k, 1));
    g.setAttribute('ch', new THREE.BufferAttribute(a.ch, 1));
    g.setIndex(new THREE.BufferAttribute(a.i, 1));
    const n = this.man.nx, F = this.man.far * 4;
    for (const q of pieces(g, (v) => Math.floor(a.ch[v] / n / F) * 64 + Math.floor((a.ch[v] % n) / F))) this.root.add(new THREE.Mesh(q, this.mat.farDeck));
  }

  private async loadFar(from?: [number, number]) {
    const side = this.man.far * this.man.chunk, away = (f: readonly number[]) => (from ? Math.hypot(Math.max(0, Math.abs(this.man.x0 + (f[0] + 0.5) * side - from[0]) - side / 2), Math.max(0, Math.abs(this.man.z0 + (f[1] + 0.5) * side - from[1]) - side / 2)) : 0);
    const list = [...this.man.fars].sort((a, b) => away(a) - away(b)), near = from ? list.filter((f) => away(f) < SOON) : list, all = near.length;
    let n = 0;
    const load = async (todo: typeof list, later: boolean) => {
      for (let f = todo.shift(); f; f = todo.shift()) {
        while (later && (!this.pool.free || (this.pending > 0 && this.pool.free < 2 && this.pool.size > 1))) await new Promise((r) => setTimeout(r, 15)); // the ground under the player's feet comes first
        const r = await this.pool.run<{ boxes: BoxGeo; trees: { pos?: Float32Array; dat?: Float32Array }; m: Record<string, number> }>({ type: 'far', url: this.abs(`far/${f[0]}_${f[1]}.bin`), looks: this.abs('houses.bin') }).catch((e) => { console.error(`far ${f[0]},${f[1]}:`, e); return null; });
        if (!later) this.onLoad(OVER + ((1 - OVER) * ++n) / all);
        if (!r) continue; // a gap on the horizon is better than no game
        const mesh = this.farHouses(r.boxes);
        mesh.position.set(r.m.cx, 0, r.m.cz);
        this.root.add(mesh);
        if (r.trees.pos) this.green.name(r.trees.pos, r.trees.dat!, r.m.cx, r.m.cz);
        const tm = r.trees.pos ? this.farTreeMesh(r.trees.pos, r.trees.dat!, 512) : null;
        if (tm) { tm.position.copy(mesh.position); this.root.add(tm); }
        this.fars.push({ g: mesh.geometry, tall: r.boxes.tall, high: r.boxes.steps[1], all: r.boxes.idx.length, x: r.m.cx, z: r.m.cz, I: r.m.I, J: r.m.J, trees: (tm?.geometry as THREE.InstancedBufferGeometry) ?? null, n: (r.trees.pos?.length ?? 0) / 4 });
        const t = this.fars[this.fars.length - 1]; for (const l of this.lows) this.press(t, ...l); if (later) for (const f of this.onFar) f(mesh);
      }
    };
    const rest = list.filter((f) => !near.includes(f));
    await Promise.all(Array.from({ length: Math.max(1, this.pool.size - 1) }, () => load(near, false)));
    this.farther = load(rest, true);
  }

  /** Houses seen from afar, as one mesh. */
  farHouses(b: BoxGeo) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(b.nrm, 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(b.col, 4, true));
    g.setAttribute('ch', new THREE.BufferAttribute(this.shown(b.ch), 1));
    g.setAttribute('fst', new THREE.BufferAttribute(b.fst, 2));
    g.setIndex(new THREE.BufferAttribute(b.idx, 1));
    return new THREE.Mesh(g, this.mat.far);
  }
  /** Trees seen from afar, spread over a square: x, y, z and chunk of each, then height, radius and a spare. */
  farTreeMesh(pos: Float32Array, dat: Float32Array, half: number) {
    const t = new THREE.InstancedBufferGeometry(), none = this.man.nx * this.man.nz;
    for (let i = 3; i < pos.length; i += 4) if (pos[i] > none) pos[i] = none;
    for (const k of ['position', 'normal']) t.setAttribute(k, this.farTree.getAttribute(k));
    t.setIndex(this.farTree.getIndex());
    t.setAttribute('tpos', new THREE.InstancedBufferAttribute(pos, 4));
    t.setAttribute('tdat', new THREE.InstancedBufferAttribute(dat, 3));
    t.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 15, 0), half * 1.45 + 30);
    return new THREE.Mesh(t, this.mat.farTree);
  }
  /** Chunk numbers that mean "never hidden" point to the spare row of the mask. */
  private shown(ch: Uint16Array) { const none = this.man.nx * this.man.nz; for (let i = 0; i < ch.length; i++) if (ch[i] > none) ch[i] = none; return ch; }
  /** Where the world is loaded around. */
  get at() { return { x: this.fx, z: this.fz }; }
  /** Share of the far trees that is drawn at a distance. The shader widens them to make up for the missing ones. */
  share(d: number) { return Math.min(1, Math.max(0.2, (1050 / Math.max(d, 1050)) ** 1.2)) * (this.lite ? 0.6 : 1); }

  /** The eye is so high up that nothing small in the streets can be seen. */
  private high = false;
  /** Choose how much of the distance is drawn for an eye at this place. Called before every picture. */
  see(eye: THREE.Vector3) {
    const up = Math.max(0, eye.y - this.roughHeight(eye.x, eye.z));
    this.beyond.see(eye, up);
    if (up > HIGH !== this.high) { this.high = !this.high; for (const c of this.chunks.values()) if (c.props && this.high) c.props.visible = false; }
    // Farther off rows of blocks stand in for the houses. Until those have loaded, the painted ground does.
    for (const t of this.fars) {
      const d = Math.hypot(t.x - eye.x, t.z - eye.z), s = this.beyond.single(t.I, t.J);
      t.g.setDrawRange(0, s ?? d < (this.lite ? 1500 : 3400) ? t.all : this.lite && d > 4000 ? t.high : t.tall);
      const r = Math.hypot(d, Math.max(0, eye.y - 400)); // from high above, what lies right below is far away too
      if (t.trees) this.thin(t.trees, s === false ? 0 : t.n * this.share(r), r);
    }
  }
  /** Draw so many of the trees of a tile, and far away in their simplest shape. */
  thin(g: THREE.InstancedBufferGeometry, n: number, d: number) { const [from, count] = d > (this.lite ? 900 : 1500) ? FAR_TREE.simple : FAR_TREE.full; g.instanceCount = Math.ceil(n); g.setDrawRange(from, count); }

  private abs(p: string) { return new URL(`${this.base}/${p}`, location.href).href; }

  /** Stream chunks around a point. Call once per frame. */
  update(x: number, z: number) {
    this.fx = x;
    this.fz = z;
    if (this.tinted < this.greens.length) this.tint();
    // Attach at most one finished chunk per frame so uploads do not stack up.
    const done = this.ready.shift();
    if (done) { if (this.growing.has(done.k)) this.enrich(done.k, done.r, done.want); else this.attach(done.k, done.r, done.want); }
    const out = this.radius + KEEP, thin = U.uLeaf.value < 0.97;
    if (this.mat.farTree.alphaToCoverage !== thin) { this.mat.farTree.alphaToCoverage = thin; this.mat.farTree.needsUpdate = true; }
    // Walls: less behind the windows for phones, and wreaths and lights only in their weeks.
    const deco = U.uDeco.value > 0;
    for (const F of [this.mat.facade, this.mat.big]) if (this.lite !== !!F.defines?.LITE || deco !== !!F.defines?.DECO && F === this.mat.facade) { F.defines = { ...(F === this.mat.big ? { BIG: 1 } : deco ? { DECO: 1 } : {}), ...(this.lite ? { LITE: 1 } : {}) }; F.needsUpdate = true; }
    for (const F of [this.mat.water, this.mat.ground]) if (this.lite !== !!F.defines?.LITE) { F.defines = this.lite ? { LITE: 1 } : {}; F.needsUpdate = true; }
    if (!this.walled && (!this.warm || U.uDeco.value >= 0)) this.prepare();
    for (const [k, c] of this.chunks) {
      const d = this.dist(c.i, c.j);
      if (d > out) { this.detach(k); continue; }
      if (c.walls) c.walls.g.setDrawRange(0, !this.high && d < (this.lite ? 90 : 240) ? c.walls.all : c.walls.shell);
      if (c.props) {
        const { far, near, tiny, words, all } = c.layers, G = c.props.geometry, close = d < (this.lite ? 45 : 190), end = all - (this.lite || !close ? words : 0) - (this.lite && d > 12 || !close ? tiny : 0) - (close ? 0 : near);
        if (G.index!.count === all) { if (close) G.setDrawRange(far, end - far); else G.setDrawRange(0, end); } // somebody who took faces out of it gets all that is left
        else G.setDrawRange(0, Infinity);
        c.props.visible = !this.high && d < (this.lite ? 260 : 520); c.props.castShadow = d < (this.lite ? 30 : 90);
      }
    }
    U.uThin.value = this.lite ? 1.25 : 1;
    this.cars.set(this.lite ? LITE.cars : FULL.cars, 1); this.cars.update(x, z);
    this.scout();
    if (this.pool.free > 0 && this.ready.length < 3) {
      const want: [number, number, number, number][] = [];
      const n = Math.ceil(this.radius / this.man.chunk) + 1;
      const [ci, cj] = this.cell(x, z);
      for (let j = cj - n; j <= cj + n; j++)
        for (let i = ci - n; i <= ci + n; i++) {
          if (i < 0 || j < 0 || i >= this.man.nx || j >= this.man.nz) continue;
          const k = this.key(i, j);
          if (!this.known.has(k) || this.loading.has(k) || this.growing.has(k) || (this.failed.has(k) && !this.again.has(k))) continue;
          const d = this.dist(i, j), c = this.chunks.get(k);
          if (d > this.radius) continue;
          const miss = c ? this.needs(d) & ~c.has : WANT.BASE | this.needs(d);
          if (miss) want.push([c ? d + 120 : d, i, j, miss]); // what is not there at all comes first, unless it is far off
        }
      want.sort((a, b) => a[0] - b[0]);
      for (const [, i, j, w] of want.slice(0, this.pool.free)) this.request(i, j, w);
    }
  }

  /** What has to arrive before a block is built, by its number: parts of the program that shape it, see landmarks/hoods.ts. */
  private asks = new Map<number, (() => Promise<unknown> | null)[]>();
  /** The block with this number waits for `come`, which gives null once everything is there. So whatever it brings is there from the first moment, and nothing appears later. */
  need(k: number, come: () => Promise<unknown> | null) { const l = this.asks.get(k); if (l) l.push(come); else this.asks.set(k, [come]); }
  /** The same for the blocks within 30 m of a point: those that a site there waits for. */
  needAt(x: number, z: number, come: () => Promise<unknown> | null) { const [i0, j0] = this.cell(x - 30, z - 30), [i1, j1] = this.cell(x + 30, z + 30); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i >= 0 && j >= 0 && i < this.man.nx && j < this.man.nz) this.need(this.key(i, j), come); }
  /** What a block still waits for. */
  private before(k: number) {
    const l = this.asks.get(k); if (!l) return null;
    const w = l.map((f) => f()).filter((q) => q !== null); if (w.length) return Promise.all(w);
    this.asks.delete(k); return null;
  }
  private scouted = 0;
  /** Send for what the blocks a little farther on will need, once there is nothing else to do. */
  private scout() {
    if (!this.asks.size || this.pending || performance.now() - this.scouted < 500) return;
    this.scouted = performance.now();
    for (const k of [...this.asks.keys()]) if (this.dist(k % this.man.nx, Math.floor(k / this.man.nx)) < this.radius + AHEAD) this.before(k)?.catch(() => {}); // whoever needs it will ask again
  }

  /** What a block needs at this distance besides what stands on it. Yards are drawn up to 190 m, plants up to 96, snow with a thickness up to 95, half of that on phones; the rest is time to get them. */
  private needs(d: number) { return (d < (this.lite ? 190 : 300) ? WANT.GREEN : 0) | (U.uDeep.value > 0.004 && d < (this.lite ? 120 : 200) ? WANT.SNOW : 0); }
  /** Blocks that are there and get their yards, plants or snow. */
  private growing = new Set<number>();
  private enrich(k: number, r: NearResult, want: number) {
    this.growing.delete(k); this.failed.delete(k);
    const c = this.chunks.get(k); if (!c) return;
    c.has |= want;
    this.green.near(k, r, c.x0, c.z0, c.group);
    if (want & WANT.GREEN) { const more = { prisms: [], segs: yardSegs(r.yards.segs, c.x0, c.z0), posts: posts(r.posts, c.x0, c.z0) }; this.collision.add(more); c.solids.segs.push(...more.segs); c.solids.posts.push(...more.posts); } // fences and sheds
    this.stats.buildMs += r.ms;
  }

  /** One small piece of everything the first picture will have, for the graphics chip to get ready while the map is still on its way. The walls follow in prepare(), when the season is known. */
  samples() {
    const o = new THREE.Group(), geo = (...A: string[]) => { const g = new THREE.BufferGeometry(); for (const k of A) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(9), 3)); return g; }, full = geo('position', 'normal'), bare = geo('position'); // a program for a mesh without normals is another one
    for (const [k, m] of Object.entries(this.mat)) if (m instanceof THREE.Material && k !== 'facade' && k !== 'big') { const q = new THREE.Mesh(k === 'water' || k === 'farDeck' || k === 'car' ? bare : full, m); q.receiveShadow = q.castShadow = true; o.add(q); }
    return o;
  }
  private prepare() {
    const go = () => { if (this.walled === 2) return; this.walled = 2; for (const c of this.chunks.values()) if (c.walls) c.walls.mesh.visible = true; };
    if (!this.warm) { go(); return; }
    this.walled = 1;
    const g = new THREE.BufferGeometry(), o = new THREE.Group();
    for (const [k, n] of [['position', 3], ['normal', 3], ['color', 4], ['wuv', 4], ['inf', 4], ['lk', 4]] as const) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), n));
    for (const m of [this.mat.facade, this.mat.big]) { const q = new THREE.Mesh(g, m); q.receiveShadow = q.castShadow = true; o.add(q); }
    this.warm(o).then(go, go);
    setTimeout(go, 20000);
  }

  /** What depends on the camera: trees, yards, small plants and snow. Once before every picture. */
  view(cam: THREE.PerspectiveCamera, day: number, reach: number, height: number) { this.green.view(cam, day, this.lite, reach, height); }

  private dist(i: number, j: number) {
    const s = this.man.chunk, x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s;
    return Math.hypot(Math.max(x0 - this.fx, 0, this.fx - x0 - s), Math.max(z0 - this.fz, 0, this.fz - z0 - s));
  }

  private clearings: { ring: [number, number][]; box: number[]; what: number; y?: number; flat?: Float32Array }[] = [];
  /** Leave out mapped things inside a ring of world [x, z] corners. Call it while the module registers, before any chunk
   *  loads. `buildings` leaves out those whose middle is inside: the module then draws them itself, floor included, from
   *  a site with r: 'chunk'. `decks` leaves out platforms, footbridges and raised stairs, `doors` front doors and their steps. `bare` strips every wall whose
   *  middle is inside of its windows, cornice, bay and door, for modules that put a front of their own on it. `rails` hides the
   *  railings of bridges, which still hold people: the module draws others. `raised` takes painted lines and slivers of sidewalk and
   *  lawn out of a road the module paves, above that many metres; with `beside` only what is drawn of slivers, where the module has a sidewalk.
   *  `earth` turns bare earth into lawn, where the map still has a building site.
   *  `posts` leaves out the posts under a canopy and the girders under a raised railroad. `swept` keeps the blanket of snow off a convex ring, `plants` yards and small plants off any. `banks` leaves out the walls that the map has put into
   *  banks beside streets, with the ground on top of them: for somebody who cuts a bank back farther. */
  clearing(ring: [number, number][], o: { trees?: boolean; furniture?: boolean; cars?: boolean; buildings?: boolean; decks?: boolean; doors?: boolean; bare?: boolean; rails?: boolean; raised?: number; beside?: boolean; earth?: boolean; posts?: boolean; swept?: boolean; plants?: boolean; banks?: boolean; /** Nothing stands on roofs in there. */ roofs?: boolean; /** The steep pieces of a bank, which the map takes for wall, become lawn. */ turf?: boolean; /** Fences of the map and by rule. */ fences?: boolean } = {}) {
    const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), { trees = true, furniture = true, cars = true, buildings = false, decks = false, doors = false, bare = false, rails = false, raised, beside = false, earth = false, posts = false, swept = false, plants = false, banks = false, roofs = false, turf = false, fences = false } = o;
    this.clearings.push({ ring, box: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], what: (trees ? 1 : 0) | (furniture ? 2 : 0) | (cars ? 4 : 0) | (buildings ? 8 : 0) | (decks ? 16 : 0) | (doors ? 32 : 0) | (bare ? 64 : 0) | (rails ? 128 : 0) | (raised === undefined ? 0 : beside ? 512 : 256) | (earth ? 1024 : 0) | (posts ? 2048 : 0) | (swept ? 8192 : 0) | (plants ? PEN : 0) | (banks ? BANKS : 0) | (roofs ? ROOFS : 0) | (turf ? TURF : 0) | (fences ? FENCES : 0), y: raised });
  }
  /** Whether a module paves the road at a point itself, on a ring of `raised` clearing. */
  paved(x: number, z: number) { return this.clearings.some((c) => c.what & 256 && inRing(new Float32Array(c.ring.flat()), x, z)); }
  private cuts: number[][] = [];
  /** Lower the mapped building that stands on a spot to `top` metres above the lake, or leave it out when `top` is 0.
   *  For wrong heights and for buildings that are gone. Call it while the module registers. */
  cut(x: number, z: number, top = 0) { this.cuts.push([x, z, top]); }
  /** The mapped building at a spot is a walkway between two houses: it hangs over the street, from `under` to `top`. The map builds everything from the ground. */
  hang(x: number, z: number, under: number, top: number) { this.cuts.push([x, z, top, under]); }
  private pens: { ring: Float32Array; box: number[]; out: [number, number, number] }[] = [];
  /** An enclosure nobody is put into, such as a yard of animals: its outline as world [x, z] corners, and where people are let out
   *  of it (x, z, yaw). Teleports, R and vehicles that are called stay out. Call it while the module registers. */
  enclose(ring: [number, number][], out: [number, number, number]) { const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]); this.pens.push({ ring: new Float32Array(ring.flat()), box: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], out }); }
  /** Where people are let out of the enclosure around a point, or null when it is in none. */
  enclosed(x: number, z: number) { return this.pens.find(({ ring, box: b }) => x > b[0] && x < b[1] && z > b[2] && z < b[3] && inRing(ring, x, z))?.out ?? null; }
  /** Lower the plain boxes of the far view inside a ring of world [x, z] corners to `top` metres above the lake: for a building whose
   *  spire or dome a module draws for the distance, too. Call it while the module registers. */
  lowerFar(ring: [number, number][], top: number, from = top) { if (this.late) return; this.lows.push([ring, top, from]); for (const t of this.fars) this.press(t, ring, top, from); }
  /** Kept for tiles that come later. */
  private lows: [[number, number][], number, number][] = [];
  /** Hears of every far tile that comes after the start. */
  onFar: ((houses: THREE.Mesh) => void)[] = [];
  /** Done when all far tiles are there. */
  farther: Promise<void> = Promise.resolve();
  private press({ g, x, z }: { g: THREE.BufferGeometry; x: number; z: number }, ring: [number, number][], top: number, from: number) {
    const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), R = new Float32Array(ring.flat()), [x0, x1, z0, z1] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
    const w = (this.man.far * this.man.chunk) / 2 + 100; if (x1 < x - w || x0 > x + w || z1 < z - w || z0 > z + w) return;
    const q = g.getAttribute('position') as THREE.BufferAttribute, p = q.array;
    for (let i = 0; i < p.length; i += 3) if (p[i + 1] > from && p[i] > x0 - x && p[i] < x1 - x && p[i + 2] > z0 - z && p[i + 2] < z1 - z && inRing(R, p[i] + x, p[i + 2] + z)) { p[i + 1] = top; q.needsUpdate = true; }
  }
  /** No wooden back porch on the mapped house that stands on a spot. */
  noPorch(x: number, z: number) { this.cuts.push([x, z, -1]); }

  private faces: number[][] = [];
  /** Turn the mapped bench that stands on a spot: `yaw` is where somebody looks who sits there. The last word counts. Call it while the module registers. */
  face(x: number, z: number, yaw: number) { this.faces.push([x, z, yaw]); }

  private grades: { path: number[][]; under: number }[] = [];
  /** Correct mapped rails that run along a path of points: x, z, height of the rail (NaN keeps it) and 1 where it is raised on
   *  steel, then optionally how far to move it in x and z. Rails higher than `under` stay as they are. The ground is cut back beside rails that lie on it. */
  regrade(path: number[][], under: number) { this.grades.push({ path, under }); }

  private caps: { box: [number, number, number, number]; top: (x: number, z: number) => number }[] = [];
  /** Cut the ground down to `top(x, z)` metres wherever it is higher inside a box of world x0, z0, x1, z1, before streets, trees, cars and lamps
   *  are put on it. The survey knows a height every two metres, which turns upright walls into slopes and bridges into hills. Call it while the module registers. */
  lower(box: [number, number, number, number], top: (x: number, z: number) => number) { this.caps.push({ box, top }); }
  private carvings: Room[] = [];
  /** Cut the ground upright: a strip between two lines of world [x, z] points, as many on the left as on the right, with a floor at each pair, `y` metres high on the left and on the right. Inside nothing is higher than the
   *  floor, outside the ground stays as it is, up to the very edge, so a wall has to stand there. `road`: what the map took for the wall of a bank in there is roadway. For streets below bridges. Call it while the module registers. */
  carve(left: [number, number][], right: [number, number][], y: [number, number][], road = false) { const X = [...left, ...right].map((p) => p[0]), Z = [...left, ...right].map((p) => p[1]); this.carvings.push({ road, box: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)], cut: Float32Array.from(left.flatMap((p, i) => [...p, ...right[i], ...y[i]])) }); }
  private roomsIn(x0: number, z0: number): Room[] | undefined {
    const s = this.man.chunk, R = this.carvings.filter(({ box: b }) => b[0] < x0 + s && b[2] > x0 && b[1] < z0 + s && b[3] > z0);
    return R.length ? R.map(({ road, box: b, cut }) => ({ road, box: [b[0] - x0, b[1] - z0, b[2] - x0, b[3] - z0], cut: cut.map((v, i) => (i % 6 > 3 ? v : v - (i % 2 ? z0 : x0))) })) : undefined;
  }
  private lifts: { box: [number, number, number, number]; low: (x: number, z: number) => number }[] = [];
  /** The opposite of `lower`: fill the ground up to `low(x, z)` metres where it is deeper inside a box of world x0, z0, x1, z1. For streets that the survey let sink into a trench or a
   *  tunnel beside them. After `lower`, so that both may be asked for at one place. */
  raise(box: [number, number, number, number], low: (x: number, z: number) => number) { this.lifts.push({ box, low }); }
  private levels: { ring: [number, number][]; line: [number, number, number, number]; y: [number, number][]; was?: number[][]; to?: number[] }[] = [];
  /** Straighten the mapped bridge deck inside a ring: its height follows a profile, given as [metres, height] along a line from
   *  (x0, z0) to (x1, z1). Where the survey took a truss or an arch for the road. `was` is what the slab measures on the map, two cross-sections of
   *  [along, outer left, left curb, right curb, outer right], and `to` where these four lines belong. Call it while the module registers. */
  level(ring: [number, number][], line: [number, number, number, number], y: [number, number][], was?: number[][], to?: number[]) { this.levels.push({ ring, line, y, was, to }); }
  /** Ground that modules make something else of (landmarks/ground.ts): a ring, its box and which class becomes which. The workers have to know, or trees and gardens would stand on it. */
  laid: { ring: [number, number][]; box: number[]; to: Record<number, number> }[] = [];
  /** Fields of artificial turf: a ring, and the classes of the map that are turf inside it. */ private greens: [[number, number][], number[]][] = [];
  private tinted = 0; private far_: THREE.DataTexture | null = null; /** What the map has where the picture from afar shows something else. */ private under_ = new Map<number, number>();
  /** Fields of artificial turf are green from afar as well, all winter. `lay` and `repave` (landmarks/ground.ts) say so themselves; a part that comes late has it in `near.json`. */
  greenFar(ring: [number, number][], from: number[]) { if (!this.late) this.greens.push([ring, from]); }
  private tint() {
    const { w, h, res } = this.man.overview, { x0, z0 } = this.man, had = this.under_.size;
    for (; this.tinted < this.greens.length; this.tinted++) {
      const [ring, from] = this.greens[this.tinted], R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), b = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
      for (let v = Math.max(0, Math.floor((b[2] - z0) / res)); v <= Math.min(h - 1, (b[3] - z0) / res); v++) for (let u = Math.max(0, Math.floor((b[0] - x0) / res)); u <= Math.min(w - 1, (b[1] - x0) / res); u++) { const i = v * w + u; if (from.includes(this.overview[i]) && inRing(R, x0 + (u + 0.5) * res, z0 + (v + 0.5) * res)) { if (!this.under_.has(i)) this.under_.set(i, this.overview[i]); this.overview[i] = C.TURF; } }
    }
    if (this.under_.size !== had && this.far_) this.far_.needsUpdate = true;
  }
  private saplings: number[][] = [];
  /** A tree of a module's own, with its height and the radius of its crown. Its species follows from place and measures like that of a mapped one (`speciesAt` in
   *  render/species.ts): most broad ones under 6.5 m are crab apples. `clearing` does not touch it. Call it while the module registers. */
  plant(x: number, z: number, h: number, r: number) { this.saplings.push([x, z, h, r]); }
  private bores: Bore[] = [];
  /** A way below the ground, in pieces: where a piece has a `roof` the ground stays whole above it, otherwise it is cut open to the centimetre. The map keeps everything it has above; for
   *  `surface` the floor of the way is the ground there, and what lies over it is a deck, as with a bridge. The module draws floor, walls and ceiling and keeps trees and
   *  lamps out of the cut with `clearing`. Call it while the module registers. */
  bore(pieces: Bore[]) { this.bores.push(...pieces); }
  /** Those that touch the block with this corner. */
  private under(x0: number, z0: number) { const s = this.man.chunk, l = this.bores.filter((b) => { const q = boxOf(b); return q[0] < x0 + s && q[1] > x0 && q[2] < z0 + s && q[3] > z0; }); return l.length ? l : null; }
  private rafts: { line: number[]; r: number; y: number; path: number }[] = [];
  /** Put a mapped dock at a height over the lake: everything of class PIER within `r` metres of a line (ax, az, bx, bz). Call it while the module registers. */
  float(line: [number, number, number, number], r: number, y: number) { this.rafts.push({ line, r, y, path: 0 }); }
  /** The mapped ground along a line lies level at a height, `r` metres to both sides, and blends into what is around: the end of a path at a harbor wall. */
  abut(line: [number, number, number, number], r: number, y: number) { this.rafts.push({ line, r, y, path: 1 }); }

  /** Those of the block with this corner, in its own metres. */
  private afloat(x0: number, z0: number) { const s = this.man.chunk; return this.rafts.filter(({ line: l, r }) => Math.max(l[0], l[2]) + r + 3 > x0 && Math.min(l[0], l[2]) - r - 3 < x0 + s && Math.max(l[1], l[3]) + r + 3 > z0 && Math.min(l[1], l[3]) - r - 3 < z0 + s).map(({ line: l, r, y, path }) => [l[0] - x0, l[1] - z0, l[2] - x0, l[3] - z0, r, y, path]); }

  /** Everything that modules have asked of the map, in the order they did. */
  get asked(): unknown[][] { return [this.clearings, this.cuts, this.pens, this.lows, this.faces, this.grades, this.caps, this.carvings, this.lifts, this.levels, this.saplings, this.rafts, this.bores, this.laid, this.onChunk]; }
  private order: number[][] = [];
  /** Places in the order of registration for `n` modules, some of which come later: what they ask of the map, and the sites they add to `sites`, is put where it would stand if all had come at once. Where two want
   *  something different of the same spot, the order decides. */
  slots(n: number, sites: unknown[]) {
    const all = [...this.asked, sites], O = this.order, first = O.length;
    for (let i = 0; i < n; i++) O.push(all.map((l) => l.length));
    return (i: number, enter: () => void) => {
      const had = all.map((l) => l.length), at = O[first + i]; enter();
      all.forEach((l, q) => { const own = l.splice(had[q]); l.splice(at[q], 0, ...own); for (let j = first + i + 1; j < O.length; j++) O[j][q] += own.length; });
    };
  }
  /** A module that comes late is registering: what it says about the distance has been known since the start. */
  late = false;

  private request(i: number, j: number, want: number) {
    const k = this.key(i, j), base = (want & WANT.BASE) > 0, busy = base ? this.loading : this.growing;
    busy.add(k);
    this.again.delete(k);
    const lost = (e: unknown) => {
      busy.delete(k);
      this.failed.set(k, (this.failed.get(k) ?? 0) + 1);
      setTimeout(() => this.again.add(k), 4000); // the network may be back by then
      this.stats.errors++;
      console.error(`chunk ${i},${j}:`, e);
    }, wait = base ? this.before(k) : null;
    if (wait) { wait.then(() => { busy.delete(k); }, lost); return; } // its turn comes again in the next frame
    this.pool.run<NearResult>(this.job(i, j, want)).then((r) => this.ready.push({ k, r, want })).catch(lost);
  }

  /** Everything the worker has to know about a block. */
  private job(i: number, j: number, want: number): Omit<NearJob, 'id'> {
    const k = this.key(i, j), base = (want & WANT.BASE) > 0, s = this.man.chunk, x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s;
    const clear = this.clearings.filter((c) => c.box[0] < x0 + s && c.box[1] > x0 && c.box[2] < z0 + s && c.box[3] > z0).map((c) => ({ what: c.what, y: c.y, ring: new Float32Array(c.ring.flatMap(([x, z]) => [x - x0, z - z0])) }));
    for (const p of this.pens) if (p.box[0] < x0 + s && p.box[1] > x0 && p.box[2] < z0 + s && p.box[3] > z0) clear.push({ what: PEN, y: undefined, ring: p.ring.map((v, i) => v - (i % 2 ? z0 : x0)) }); // pens have a ground of their own
    const cut = this.cuts.filter((c) => c[0] > x0 - 90 && c[0] < x0 + s + 90 && c[1] > z0 - 90 && c[1] < z0 + s + 90).map((c) => [c[0] - x0, c[1] - z0, c[2], c[3] ?? -1]);
    const hung = HUNG.filter((c) => c[0] > x0 - 90 && c[0] < x0 + s + 90 && c[1] > z0 - 90 && c[1] < z0 + s + 90).map((c) => [c[0] - x0, c[1] - z0, c[2] ?? 0]);
    const grade = this.grades.map((g) => ({ under: g.under, path: g.path.filter((q) => q[0] > x0 - 5 && q[0] < x0 + s + 5 && q[1] > z0 - 5 && q[1] < z0 + s + 5).map((q) => [q[0] - x0, q[1] - z0, ...q.slice(2)]) })).filter((g) => g.path.length);
    const float = this.afloat(x0, z0), plant = this.saplings.filter(([x, z]) => x >= x0 && x < x0 + s && z >= z0 && z < z0 + s).map(([x, z, h, r]) => [x - x0, z - z0, h, r]);
    const face = this.faces.filter((c) => c[0] > x0 - 2 && c[0] < x0 + s + 2 && c[1] > z0 - 2 && c[1] < z0 + s + 2).map((c) => [c[0] - x0, c[1] - z0, c[2]]);
    const land = LANDINGS.filter(([x, z]) => x > x0 && x < x0 + s && z > z0 && z < z0 + s).map(([x, z, ...e]) => [x - x0, z - z0, ...e]);
    let cap: Int16Array | undefined;
    for (const { box: b, top } of this.caps) if (b[0] < x0 + s && b[2] > x0 && b[1] < z0 + s && b[3] > z0) {
      cap ??= new Int16Array(129 * 129).fill(32767);
      for (let v = Math.max(0, Math.ceil((b[1] - z0) / 2)); v <= Math.min(128, (b[3] - z0) / 2); v++) for (let u = Math.max(0, Math.ceil((b[0] - x0) / 2)); u <= Math.min(128, (b[2] - x0) / 2); u++) cap[v * 129 + u] = Math.min(cap[v * 129 + u], top(x0 + u * 2, z0 + v * 2) * 100);
    }
    let lift: Int16Array | undefined;
    for (const { box: b, low } of this.lifts) if (b[0] < x0 + s && b[2] > x0 && b[1] < z0 + s && b[3] > z0) {
      lift ??= new Int16Array(129 * 129).fill(-32768);
      for (let v = Math.max(0, Math.ceil((b[1] - z0) / 2)); v <= Math.min(128, (b[3] - z0) / 2); v++) for (let u = Math.max(0, Math.ceil((b[0] - x0) / 2)); u <= Math.min(128, (b[2] - x0) / 2); u++) lift[v * 129 + u] = Math.max(lift[v * 129 + u], low(x0 + u * 2, z0 + v * 2) * 100);
    }
    const level = this.levels.filter((c) => c.ring.some(([x, z]) => x > x0 - 90 && x < x0 + s + 90 && z > z0 - 90 && z < z0 + s + 90)).map((c) => ({ y: c.y, was: c.was, to: c.to, line: c.line.map((v, n) => v - (n % 2 ? z0 : x0)), ring: new Float32Array(c.ring.flatMap(([x, z]) => [x - x0, z - z0])) }));
    return { type: 'near', url: this.abs(`c/${i}_${j}.bin`), chunk: k, looks: this.abs('houses.bin'), size: s, at: [x0 + s / 2, z0 + s / 2], want, cover: base ? undefined : this.green.cover(k), clear, cut, hung, grade, level, cap, lift, face, land, float, plant, wide: this.crop(x0, z0), laid: this.laid.filter(({ box: b }) => b[0] < x0 + s && b[1] > x0 && b[2] < z0 + s && b[3] > z0).map((l) => ({ ring: new Float32Array(l.ring.flatMap(([x, z]) => [x - x0, z - z0])), to: l.to })), rooms: this.roomsIn(x0, z0), pierce: this.under(x0, z0)?.filter((b) => !b.roof).map((b) => new Float32Array(b.p.flatMap(([x, z]) => [x - x0, z - z0]))), lids: this.under(x0, z0)?.filter((b) => b.roof).map((b) => ({ ...b, run: undefined, p: b.p.map(([x, z, y]): [number, number, number] => [x - x0, z - z0, y]) })) };
  }

  private attach(k: number, r: NearResult, want: number) {
    this.loading.delete(k);
    this.failed.delete(k);
    const i = k % this.man.nx, j = Math.floor(k / this.man.nx), s = this.man.chunk;
    if (this.dist(i, j) > this.radius + KEEP) return;
    const x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s, group = new THREE.Group();
    group.position.set(x0, 0, z0);
    const own = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], cast: boolean, ball?: number[] | null) => {
      if (ball) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(ball[0], ball[1], ball[2]), ball[3]); else g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      mesh.castShadow = cast;
      group.add(mesh);
      return mesh;
    };
    // Ground and water reach two centimetres over the next block. Edge to edge the sky would shine through the seam.
    const lap = (m: THREE.Mesh) => { m.scale.x = m.scale.z = 1 + 0.04 / s; m.position.x = m.position.z = -0.02; };
    const G = r.ground, F = r.facades;
    let walls: Chunk['walls'] = null;
    if (G.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(G.nrm, 4, true));
      g.setAttribute('cls', new THREE.BufferAttribute(G.cls, 1));
      g.setIndex(new THREE.BufferAttribute(G.idx, 1));
      lap(own(g, this.mat.ground, !!r.decks, r.balls?.[0]));
    }
    if (G.widx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.wpos, 3));
      g.setAttribute('cls', new THREE.BufferAttribute(G.wkind, 1));
      g.setIndex(new THREE.BufferAttribute(G.widx, 1));
      lap(own(g, this.mat.water, false, r.balls?.[1]));
    }
    if (F && F.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(F.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(F.nrm, 4, true)); g.setAttribute('entry', g.attributes.normal); // its fourth byte says what the door is like
      g.setAttribute('color', new THREE.BufferAttribute(F.col, 4, true));
      g.setAttribute('wuv', new THREE.BufferAttribute(F.uv, 4));
      g.setAttribute('inf', new THREE.BufferAttribute(F.inf, 4));
      g.setAttribute('lk', new THREE.BufferAttribute(F.lk, 4));
      g.setIndex(new THREE.BufferAttribute(F.idx, 1));
      if (F.big) g.addGroup(0, F.big, 1);
      if (F.idx.length > F.big) g.addGroup(F.big, F.idx.length - F.big, 0);
      const mesh = own(g, [this.mat.facade, this.mat.big], true, r.balls?.[2]);
      mesh.position.set(s / 2, 0, s / 2);
      mesh.visible = this.walled === 2; this.split.add(mesh);
      walls = { g, mesh, shell: F.shell, all: F.idx.length };
    }
    const props = r.props.idx.length ? own(geometry(r.props), this.mat.prop, true, r.balls?.[3]) : null;
    if (props) props.customDepthMaterial = this.bars;
    this.green.add(k, r, x0, z0, group);
    this.cars.add(k, r.cars.set, x0, z0);
    this.root.add(group);

    const solids: Solids = { prisms: makePrisms(r.keep, x0 + s / 2, z0 + s / 2), segs: [], posts: [] };
    const B = r.cars.box;
    for (let q = 0; q < B.length; q += 5) solids.prisms.push(...carPrisms(x0 + B[q], z0 + B[q + 1], B[q + 2], B[q + 3], B[q + 4]));
    for (let q = 0, g = r.steps; q < g.length; q += STOOP.n) solids.prisms.push(...stoop(x0 + g[q], z0 + g[q + 1], g[q + 2], g[q + 3], g[q + 4], g[q + 5], g[q + 6], g[q + 7], g[q + 8]));
    for (let q = 0, g = r.pads; q < g.length; q += 9) solids.prisms.push(slab(x0 + g[q], z0 + g[q + 1], g[q + 2], g[q + 3], g[q + 4], g[q + 5], g[q + 6], g[q + 7], g[q + 8]));
    solids.posts = posts(r.posts, x0, z0);
    if (r.decks) for (let q = 0, g = r.decks.segs; q < g.length; q += 6) {
      const ax = x0 + g[q], az = z0 + g[q + 1], bx = x0 + g[q + 2], bz = z0 + g[q + 3];
      solids.segs.push({ ax, az, bx, bz, y0: g[q + 4], y1: g[q + 5], minX: Math.min(ax, bx), maxX: Math.max(ax, bx), minZ: Math.min(az, bz), maxZ: Math.max(az, bz) } as Seg);
    }
    solids.segs.push(...yardSegs(r.yards.segs, x0, z0));
    this.collision.add(solids);
    const float = this.afloat(x0, z0);
    const c: Chunk = {
      own: { walls: r.facades?.own ?? null, houses: r.props.houses, items: r.props.items }, i, j, x0, z0, group, solids, has: want, props, layers: { far: r.props.far, near: r.props.near, tiny: r.props.tiny, words: r.props.words, all: r.props.idx.length }, walls, trees: r.trees.m, homes: r.trees.home ?? null, raw: r.keep, buildings: r.keep.bstyle?.length ?? 0,
      cls: (r.keep.cls as Uint8Array) ?? null, pl: (r.keep.pl as Int16Array) ?? null,
      doors: r.doors, H: new HeightGrid(r.keep.hgt as Int16Array, 129, 2, r.rooms?.length ? r.rooms : undefined), level: float.length ? docked(float) : null, dip: r.keep.low ? dips(r.keep.low as Float32Array) : null, decks: r.decks && new DeckGrid(r.decks, x0, z0), bores: this.under(x0, z0),
    };
    this.halos.add(k, headsOf(c, s));
    this.chunks.set(k, c);
    this.setMask(k, 255);
    this.stats.buildMs += r.ms;
    this.stats.built++;
    for (const f of this.onChunk) f(c, true);
  }

  private detach(k: number) {
    const c = this.chunks.get(k)!;
    for (const f of this.onChunk) f(c, false);
    this.root.remove(c.group); if (c.walls) this.split.delete(c.walls.mesh);
    c.group.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.green.remove(k);
    this.cars.remove(k); this.halos.remove(k);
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
    if (this.walled === 1) return false;
    const s = this.man.chunk;
    const [i0, j0] = this.cell(x - r, z - r), [i1, j1] = this.cell(x + r, z + r);
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const k = this.key(i, j);
        if (i < 0 || j < 0 || i >= this.man.nx || j >= this.man.nz || !this.known.has(k)) continue;
        const cx = this.man.x0 + i * s, cz = this.man.z0 + j * s;
        const d = Math.hypot(Math.max(cx - x, 0, x - cx - s), Math.max(cz - z, 0, z - cz - s));
        const c = this.chunks.get(k);
        if (d <= r && !c) return false;
        if (c && d <= Math.min(r, 90) && this.needs(this.dist(i, j)) & ~c.has && !this.failed.has(k) && this.dist(i, j) <= this.radius) return false; // a yard that comes after the player looks like a mistake
      }
    return true;
  }

  /** Has a block near the point failed to load? It is asked for again every few seconds. */
  missing(x: number, z: number, r = 60) {
    for (const k of this.failed.keys()) {
      const i = k % this.man.nx, j = Math.floor(k / this.man.nx), s = this.man.chunk, x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s;
      if (!this.chunks.has(k) && Math.hypot(Math.max(x0 - x, 0, x - x0 - s), Math.max(z0 - z, 0, z - z0 - s)) <= r) return true;
    }
    return false;
  }
  /** Is some of the ground within r of the point still on its way? What lies too far from the player to be loaded does not count. */
  awaits(x: number, z: number, r: number) {
    const s = this.man.chunk, [i0, j0] = this.cell(x - r, z - r), [i1, j1] = this.cell(x + r, z + r);
    for (let j = Math.max(0, j0); j <= Math.min(j1, this.man.nz - 1); j++) for (let i = Math.max(0, i0); i <= Math.min(i1, this.man.nx - 1); i++) {
      const k = this.key(i, j), cx = this.man.x0 + i * s, cz = this.man.z0 + j * s;
      if (this.known.has(k) && !this.chunks.has(k) && !this.failed.has(k) && this.dist(i, j) <= this.radius && Math.hypot(Math.max(cx - x, 0, x - cx - s), Math.max(cz - z, 0, z - cz - s)) <= r) return true;
    }
    return false;
  }

  get pending() { return this.loading.size + this.growing.size + this.ready.length; }

  chunkAt(x: number, z: number) {
    const [i, j] = this.cell(x, z);
    return i < 0 || j < 0 || i >= this.man.nx || j >= this.man.nz ? undefined : this.chunks.get(this.key(i, j));
  }

  /** Surface class from the 0.5 m raster, or the 2 m overview when unloaded. Where nothing is mapped it is lake or city. */
  classAt(x: number, z: number): number {
    const c = this.chunkAt(x, z);
    if (c?.cls) {
      const u = Math.min(RAS - 1, Math.max(0, Math.floor((x - c.x0) * 2))), v = Math.min(RAS - 1, Math.max(0, Math.floor((z - c.z0) * 2))), k = c.cls[v * RAS + u];
      if (k) return k;
    }
    return this.mapped(x, z) || this.afar(x, z);
  }
  /** Class from the 2 m overview, 0 where the map has nothing. */
  private mapped(x: number, z: number): number {
    const { w, h, res } = this.man.overview, u = Math.floor((x - this.man.x0) / res), v = Math.floor((z - this.man.z0) / res);
    const k = u < 0 || v < 0 || u >= w || v >= h ? C.NONE : this.overview[v * w + u]; return k === C.TURF ? this.under_.get(v * w + u) ?? C.PITCH : k;
  }
  /** The same of a block and EDGE cells around it, for its worker. */
  private crop(x0: number, z0: number): Uint8Array {
    const { res } = this.man.overview, n = this.man.chunk / res + 2 * EDGE, out = new Uint8Array(n * n); for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) out[v * n + u] = this.mapped(x0 + (u - EDGE + 0.5) * res, z0 + (v - EDGE + 0.5) * res); return out;
  }
  /** Lake or city past the mapped area. Out on the lake there are no chunks. */
  private afar(x: number, z: number): number {
    const O = this.outer, i = O ? Math.floor((x + O.half) / O.res) : -1, j = O ? Math.floor((z + O.half) / O.res) : -1;
    return i < 0 || j < 0 || i >= O.n || j >= O.n ? C.NONE : O.cls[j * O.n + i];
  }

  /** Terrain height from the 8 m grid that is always in memory. */
  roughHeight(x: number, z: number) {
    const n = this.man.nx * 32 + 1, u = Math.min(n - 1.001, Math.max(0, (x - this.man.x0) / 8)), v = Math.min(n - 1.001, Math.max(0, (z - this.man.z0) / 8));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.rough, o = j * n + i;
    return ((h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + n] * (1 - a) + h[o + n + 1] * a) * b) * 0.01;
  }

  /** The glow on the ground around lamps that landmarks put up, spread like that of the mapped street lamps. `k` is their strength, 1 for one of those. */
  lamps(at: readonly (readonly [number, number])[], k = 1) {
    if (!this.aux || this.late) return;
    const n = this.man.nx * 64;
    for (const [x, z] of at) {
      const u = (x - this.man.x0) / 4 - 0.5, v = (z - this.man.z0) / 4 - 0.5, p0 = Math.round(u), q0 = Math.round(v);
      for (let q = Math.max(0, q0 - 6); q <= Math.min(n - 1, q0 + 6); q++) for (let p = Math.max(0, p0 - 6); p <= Math.min(n - 1, p0 + 6); p++) { const o = (q * n + p) * 4; this.aux[o] = Math.min(255, this.aux[o] + 200 * k * Math.exp(-(((p - u) ** 2 + (q - v) ** 2) * 16) / 78)); }
    }
    if (U.uAux.value) (U.uAux.value as THREE.Texture).needsUpdate = true;
  }

  /** Metres from the shoreline for points in the lake (0 on land, 60 at most). */
  shore(x: number, z: number) { return this.auxAt(x, z, 1) / 4; }

  /** 0 in harbors, lagoons and on land, 1 on the open lake. */
  open(x: number, z: number) { return this.auxAt(x, z, 2) / 255; }

  private auxAt(x: number, z: number, c: number) {
    const S = this.man.nx * this.man.chunk;
    if (x < this.man.x0 || z < this.man.z0 || x > this.man.x0 + S || z > this.man.z0 + S) return c && this.afar(x, z) === C.LAKE ? (c === 1 ? 240 : 255) : 0; // open water, as the shader has it
    const n = this.man.nx * 64, u = Math.min(n - 1.001, Math.max(0, (x - this.man.x0) / 4 - 0.5)), v = Math.min(n - 1.001, Math.max(0, (z - this.man.z0) / 4 - 0.5));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, g = (p: number, q: number) => this.aux[(q * n + p) * 4 + c];
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b;
  }

  /** One more lamp in the light that lies on the ground at night: `level` up to 255 in its middle, gone after `r` metres. Call it while the game starts, before the first picture. */
  lamp(x: number, z: number, r: number, level: number) {
    if (this.late) return;
    const n = this.man.nx * 64, u = (x - this.man.x0) / 4 - 0.5, v = (z - this.man.z0) / 4 - 0.5, k = r / 4;
    for (let j = Math.max(0, Math.ceil(v - k)); j <= Math.min(n - 1, v + k); j++) for (let i = Math.max(0, Math.ceil(u - k)); i <= Math.min(n - 1, u + k); i++) { const o = (j * n + i) * 4, d = Math.hypot(i - u, j - v) / k; if (d < 1) this.aux[o] = Math.max(this.aux[o], level * (1 - d * d) ** 1.5); }
    if (U.uAux.value) U.uAux.value.needsUpdate = true;
  }

  /** How far away along (dx, dz) the edge of a bank or a dock is drawn, from `back` metres behind the point to `far` before it, or null. The raster one walks on follows that
   *  line only by half a metre, so whatever is seen at the edge, such as hands or a ladder, has to ask here. */
  brink(x: number, z: number, dx: number, dz: number, back = 0.6, far = 1): number | null {
    const c = this.chunkAt(x, z), b = c?.raw.banks;
    if (!c || !b) return null;
    const px = x - c.x0, pz = z - c.z0; let best: number | null = null;
    for (let o = 0; o < b.length; o += 4) {
      const ax = b[o] - px, az = b[o + 1] - pz, bx = b[o + 2] - px, bz = b[o + 3] - pz, u = ax * dz - az * dx, v = bx * dz - bz * dx;
      if (u * v > 0 || u === v) continue;
      const k = u / (u - v), s = (ax + (bx - ax) * k) * dx + (az + (bz - az) * k) * dz;
      if (s > -back && s < far && (best === null || Math.abs(s) < Math.abs(best))) best = s;
    }
    return best;
  }

  /** Bare ground or water surface at a point, ignoring buildings and decks. */
  surface(x: number, z: number): Surface {
    const c = this.chunkAt(x, z), cls = this.classAt(x, z), bore = c?.bores && boreAt(c.bores, x, z);
    if (bore) return { y: bore.y, cls: bore.b.cls, water: false, loaded: true };
    if (isWater(cls)) return { y: this.waterLevel(x, z, cls), cls, water: true, loaded: !!c };
    const y = (c ? c.H.at(x - c.x0, z - c.z0) : this.roughHeight(x, z)) + RAISE[cls];
    return { y: c?.level ? c.level(x - c.x0, z - c.z0, cls, y) : c?.dip && RAISE[cls] > 0 ? y - c.dip(x - c.x0, z - c.z0) : y, cls, water: false, loaded: !!c };
  }

  /** The ground as one sees it from above: over a way that runs below it (`bore`) not that way, but what lies on top. For whatever keeps to the streets. */
  top(x: number, z: number): Surface {
    const c = this.chunkAt(x, z), q = c?.bores && boreAt(c.bores, x, z); if (!c || !q?.b.roof) return this.surface(x, z);
    const cls = this.classAt(x, z), y = lid(c.H.at(x - c.x0, z - c.z0), cls, roofAt(q.b, x, z)!); return { y, cls, water: false, loaded: true };
  }

  /** How high the snow lies on soft ground at a spot, as it is drawn close by. People sink into it, birds stand on it. */
  snow(x: number, z: number) {
    const w = this.chunkAt(x, z)?.bores; if (w && boreAt(w, x, z)) return 0;
    const d = this.green.depth(x, z, this.classAt(x, z));
    return d && this.clearings.some((c) => c.what & 8192 && x > c.box[0] && x < c.box[1] && z > c.box[2] && z < c.box[3] && inRing((c.flat ??= new Float32Array(c.ring.flat())), x, z)) ? 0 : d;
  }

  waterLevel(x: number, z: number, cls: number) {
    if (cls !== C.POND) return 0;
    const c = this.chunkAt(x, z);
    if (!c?.pl) return this.roughHeight(x, z);
    const u = Math.min(31, Math.max(0, Math.floor((x - c.x0) / 8))), v = Math.min(31, Math.max(0, Math.floor((z - c.z0) / 8)));
    return c.pl[v * 32 + u] * 0.01;
  }

  /** Depth to the bed. Beaches shelve, grassy banks drop off fast; walls, docks and rocks stand in deep water. */
  depth(x: number, z: number, cls: number) { return cls === C.LAKE ? Math.min(3.4, 0.12 + this.auxAt(x, z, 3) * 0.02125) : cls === C.POND ? 1.3 : 2.6; }

  /** Every deck over a point. Tracks reach a little way into the next chunk, so near a border the neighbours are asked too. */
  private decks(x: number, z: number, take: (y: number, th: number, cls: number) => void) {
    const c = this.chunkAt(x, z), E = 4, S = this.man.chunk;
    c?.decks?.each(x, z, take);
    const u = (((x - this.man.x0) % S) + S) % S, v = (((z - this.man.z0) % S) + S) % S, a = u < E ? -E : u > S - E ? E : 0, b = v < E ? -E : v > S - E ? E : 0;
    if (a) this.chunkAt(x + a, z)?.decks?.each(x, z, take);
    if (b) this.chunkAt(x, z + b)?.decks?.each(x, z, take);
    if (a && b) this.chunkAt(x + a, z + b)?.decks?.each(x, z, take);
    if (c?.bores) { const q = boreAt(c.bores, x, z); if (q?.b.roof) { const cls = this.classAt(x, z), r = roofAt(q.b, x, z)!, y = lid(c.H.at(x - c.x0, z - c.z0), cls, r); take(y, y - r, cls); } } // the ground over a way below it
    this.walks.each(x, z, take);
  }

  /** Highest surface to stand on that is not above maxY. Ground always counts. */
  floor(x: number, z: number, maxY: number): Floor {
    const s = this.surface(x, z);
    const f: Floor = { y: s.water ? s.y - this.depth(x, z, s.cls) : s.y, cls: s.cls, kind: s.water ? 'water' : 'ground', prism: null };
    const b = this.collision.floor(x, z, maxY);
    if (b.y > f.y) { f.y = b.y; f.kind = 'roof'; f.cls = C.BUILDING; f.prism = b.prism; }
    const take = (y: number, _t: number, cls: number) => { if (y <= maxY && y > f.y) { f.y = y; f.kind = 'deck'; f.cls = cls; f.prism = null; } };
    this.decks(x, z, take);
    return f;
  }

  /** Where a foot stands over a point: like `floor`, but on steps the way they are drawn. `from` is where somebody comes from: stairs and slopes may
   *  lead higher than `maxY` from there, walls and decks overhead do not. */
  footing(x: number, z: number, maxY: number, from: { x: number; y: number; z: number } | null = null) {
    let f = this.floor(x, z, maxY);
    if (from) {
      const far = Math.hypot(x - from.x, z - from.z), h = far > 0.15 ? this.floor(x, z, maxY + far * 0.95) : f;
      // Halfway there it has to be half as high.
      if (h.y > maxY && Math.abs(this.floor((x + from.x) / 2, (z + from.z) / 2, maxY + far * 0.5).y - (h.y + from.y) / 2) < 0.2) f = h;
    }
    const s = f.prism?.steps, t = s ? treadAt(s, x, z) : null;
    return t ?? (f.kind === 'deck' ? this.walks.step(x, z, f.y) : f.y);
  }

  /** Is there a flight of steps under a point? */
  onSteps(x: number, z: number, maxY: number) { const f = this.floor(x, z, maxY), s = f.prism?.steps; return s ? treadAt(s, x, z) !== null : f.kind === 'deck' && this.walks.step(x, z, f.y) !== f.y; }

  /** Lowest underside at or above minY. */
  ceiling(x: number, z: number, minY: number) {
    let y = this.collision.ceiling(x, z, minY);
    const take = (t: number, th: number) => { if (t - th >= minY && t - th < y) y = t - th; };
    this.decks(x, z, take);
    return y;
  }

  /** Is a deck slab in the way between y0 and y1? */
  slab(x: number, z: number, y0: number, y1: number) {
    let hit = false;
    const take = (t: number, th: number) => { if (t > y0 && t - th < y1) hit = true; };
    this.decks(x, z, take);
    return hit;
  }

  /** Is a wall, a roof, a bridge or the ground between two points? Buildings are cut exactly; ground and decks are looked at every two metres or so.
   *  The ground does not count for whoever is below it. */
  hidden(ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
    if (this.collision.between(ax, ay, az, bx, by, bz)) return true;
    const dx = bx - ax, dy = by - ay, dz = bz - az, n = Math.min(60, Math.ceil(Math.hypot(dx, dy, dz) / 2)), h = Math.abs(dy / n) / 2, S = this.slit, land = ay > this.soil(ax, az);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = ax + dx * t, z = az + dz * t, y = ay + dy * t;
      if (land && this.soil(x, z) > y + 0.15) return true;
      S.lo = y - h; S.hi = y + h; S.hit = false;
      this.decks(x, z, this.slits);
      if (S.hit) return true;
    }
    return false;
  }
  private slit = { lo: 0, hi: 0, hit: false };
  private slits = (y: number, th: number) => { const S = this.slit; if (y > S.lo && y - th < S.hi) S.hit = true; };
  /** Height of the terrain alone, in a way below it that of its floor: what lies over that is a deck. */
  private soil(x: number, z: number) { const c = this.chunkAt(x, z), q = c?.bores && boreAt(c.bores, x, z); return q ? q.y : c ? c.H.at(x - c.x0, z - c.z0) : this.roughHeight(x, z); }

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

  /** Metres outside the line around the playable area, negative inside, and the direction that leads out. */
  past(x: number, z: number): [d: number, nx: number, nz: number] {
    const p = this.play;
    let bd = Infinity, bx = 0, bz = 0, k = 0;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const ex = p[i] - p[j], ez = p[i + 1] - p[j + 1], t = Math.max(0, Math.min(1, ((x - p[j]) * ex + (z - p[j + 1]) * ez) / (ex * ex + ez * ez))), qx = p[j] + ex * t, qz = p[j + 1] + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2;
      if (d < bd) { bd = d; bx = qx; bz = qz; k = j; }
    }
    const s = this.inPlay(x, z) ? -1 : 1, d = Math.sqrt(bd);
    if (d > 0.5) return [s * d, (s * (x - bx)) / d, (s * (z - bz)) / d];
    const n = (k + 2) % p.length, ex = p[n] - p[k], ez = p[n + 1] - p[k + 1], l = Math.hypot(ex, ez), o = this.inPlay((p[k] + p[n]) / 2 + ez / l, (p[k + 1] + p[n + 1]) / 2 - ex / l) ? -1 : 1;
    return [s * d, (o * ez) / l, (-o * ex) / l];
  }
  /** Within `m` metres of the playable area, on either side of its line. */
  within(x: number, z: number, m: number) { return this.inPlay(x, z) || this.past(x, z)[0] < m; }
  /** Nobody gets farther out than this, whatever happens. Long before it `game/edge.ts` has turned them around. */
  fence(x: number, z: number): [number, number] {
    if (this.inPlay(x, z)) return [x, z];
    const [d, nx, nz] = this.past(x, z), o = d - FENCE;
    return o > 0 ? [x - nx * o, z - nz * o] : [x, z];
  }
}

function byteTexture(a: Uint8Array, w: number, h: number) {
  const t = new THREE.DataTexture(a, w, h, THREE.RedFormat);
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/** A parked car as it is drawn (render/bodies.ts): its body up to the windows, and the cabin on top of it. One can stand on either. */
export function carPrisms(x: number, z: number, a: number, y: number, type: number): Prism[] {
  const c = Math.cos(a), s = Math.sin(a), { x: X, belt, roof, half } = CABINS[type], l = CARS[type][0] / 2, box = (x0: number, x1: number, w: number, z0: number, z1: number): Prism => {
    const r = new Float32Array(8);
    [[x1, w], [x1, -w], [x0, -w], [x0, w]].forEach(([p, q], i) => { r[i * 2] = x + p * c + q * s; r[i * 2 + 1] = z - p * s + q * c; });
    return { minX: Math.min(r[0], r[2], r[4], r[6]), maxX: Math.max(r[0], r[2], r[4], r[6]), minZ: Math.min(r[1], r[3], r[5], r[7]), maxZ: Math.max(r[1], r[3], r[5], r[7]), z0, z1, rings: [r], style: -1 };
  };
  return [box(-l, l, half, y - 0.3, y + belt), box((X[0] + X[1]) / 2, (X[2] + X[3]) / 2, half - 0.1, y + belt, y + roof)];
}

function makePrisms(a: Record<string, Arr>, cx: number, cz: number): Prism[] {
  const out: Prism[] = [];
  if (!a.bstyle) return out;
  const { bp0, pr0, rv0, vxy, pz0, pz1, bstyle, bflag, bbase, bgmed } = a;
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
      // On a slope the wall goes down to the lowest ground, as it is drawn.
      const z1 = pz1[q] * 0.01, canopy = bstyle[b] === 15, foot = pz0[q] <= bgmed[b] + (q === bp0[b] ? 200 : 40) ? Math.min(bbase[b], bgmed[b]) * 0.01 - 0.5 : pz0[q] * 0.01;
      out.push({ minX, minZ, maxX, maxZ, z0: canopy ? z1 - 0.5 : foot, z1, rings, roof: roofParams(a as never, q, cx, cz), style: bstyle[b], b });
    }
  }
  return out;
}

/** Where the light of the street lamps of a chunk comes from: see furniture() in build/props.ts. */
function headsOf(c: Chunk, size: number): number[] {
  const { px, py, pt, pa, pv } = c.raw, out: number[] = [], q = size / 65535;
  if (pt) for (let i = 0; i < pt.length; i++) if (pt[i] === THING.POLE && pv[i] & HAS.LIGHT) {
    const x = px[i] * q, z = py[i] * q, a = (pa[i] / 256) * Math.PI * 2; out.push(c.x0 + x + Math.cos(a) * ALLEY_LAMP[1], c.H.at(x, z) + ALLEY_LAMP[0], c.z0 + z - Math.sin(a) * ALLEY_LAMP[1]);
  } else if (pt[i] === THING.LAMP) {
    const x = px[i] * q, z = py[i] * q, a = (pa[i] / 256) * Math.PI * 2, [, h, r] = LAMPS[pv[i]] ?? LAMPS[0], y = c.H.at(x, z) + h;
    for (const d of pv[i] === 3 ? [1, -1] : [1]) out.push(c.x0 + x + Math.cos(a) * d * (r + 0.25), y, c.z0 + z - Math.sin(a) * d * (r + 0.25));
  }
  return out;
}
