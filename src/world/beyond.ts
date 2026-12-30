import * as THREE from 'three';
import { blockMaterial, carPoints, lampPoints, landMaterial, rowMaterial, setPlan, spanMaterial } from '../render/beyond';
import { U } from '../render/materials';
import { sheet, type BeyondLights, type BeyondRows, type BlockGeo, type PlanGeo, type RowGeo, type Sheet } from './build/beyond';
import type { BoxGeo } from './build/buildings';
import type { World } from './world';

/** public/data/beyond/index.json, written by pipeline/build_beyond.py. */
interface Index { tile: number; x0: number; z0: number; nx: number; nz: number; /** Tiles before the map begins, west and north. */ around: number; /** Column, row, offset and length in far.bin. */ far: [number, number, number, number][]; /** First column and row of a square, tiles along its side, and 1 if there is a file of rows and clumps for it. */ rows: [number, number, number, number][]; /** Column, row, bytes, houses. */ near: [number, number, number, number][] }
interface Spot { x: number; z: number; half: number }
/** One tile of the map or of the city around it, or four of them where it is far away: rows of houses and clumps of trees, and how many. */
interface Patch extends Spot { rows: THREE.Mesh | null; nr: number; crowns: THREE.Mesh | null; nc: number; /** Tile of single houses, if there is one. */ url: string; own: Own | null; state: 'none' | 'asked' | 'there'; failed: number; /** File of its rows and clumps, and whether it has come. */ low: string; laid: 'none' | 'asked' | 'there'; lost: number; /** Middle in tiles. */ i: number; j: number; /** The map has houses of its own here. */ mapped: boolean; /** Shows single houses now, not rows. */ single: boolean }
interface Own { houses: THREE.Mesh; trees: THREE.Mesh | null; n: number }

/** Distances in metres to the nearest side of a tile, for an eye in the street and one high up: single houses and trees to the first, rows
 *  and clumps to the second, from there on only what is tall. From the street other houses hide what is far away. */
const FULL = { one: [900, 2200], rows: [2800, 7600] }, LITE = { one: [560, 1050], rows: [1500, 3400] };
/** From this height on nobody can tell a row from its houses. */
export const HIGH = 2400;
/** Tiles along each side of a piece of the city's tall and wide buildings and lights. */
const BIG = 4;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The city around the map, to the horizon. Seen, never reached: nothing here is solid. The map itself uses its rows, clumps and lamps
 *  for its own far side too, so that near and far look the same on both sides of the line. */
export class Beyond {
  readonly root = new THREE.Group();
  /** Everything that is always there has arrived. */
  ready = false;
  /** Ground classes around the map for the map picture: every 4 m, and every 16 m to the horizon. */
  sheets: { cls: Uint8Array; w: number; h: number; x: number; z: number; res: number }[] = [];
  /** Outlines of the harbor walls in the lake, x and z of each corner. Their top is at 1.9 m. */
  walls: Float32Array[] = [];
  /** Tells whoever draws a map that there is more to draw now. */
  onReady: (() => void)[] = [];
  /** The same for `sheets`, which get finer once. */
  onSheets: (() => void)[] = [];
  private patches: Patch[] = [];
  /** Tall and wide buildings in large pieces. Close enough all are drawn, farther out only the higher ones, which come first in the index. */
  private blocks: (Spot & { mesh: THREE.Mesh; upTo: number[] })[] = [];
  private byTile = new Map<number, Patch>();
  /** Lamps and cars, drawn at night only. */
  private lights: THREE.Points[] = [];
  private mat = { land: landMaterial(), block: blockMaterial(), row: rowMaterial(), span: spanMaterial(), lamp: lampPoints(), car: carPoints() };
  private busy = 0;
  private index: Index | null = null;
  private eye = new THREE.Vector3(1e9, 0, 0);

  constructor(private world: World) { this.root.name = 'beyond'; this.root.visible = false; }

  /** Up to how far single houses, or rows of them, are drawn for an eye this high above the ground. */
  reach(up: number, what: 'one' | 'rows' = 'one') { const [a, b] = (this.world.lite ? LITE : FULL)[what]; return a + (b - a) * smooth(8, 150, up); }

  /** Fetch in the background what is seen from everywhere: the ground first, then all that is tall. Rows of houses, clumps of trees and the lights of the night come when they are needed, see `see`. */
  async load() {
    const base = `${this.world.base}/beyond`, get = async (n: string) => { const r = await fetch(`${base}/${n}`); if (!r.ok || (r.headers.get('content-type') ?? '').includes('html')) throw new Error(`${n}: HTTP ${r.status}`); return r; };
    const [index, far] = await Promise.all([get('index.json').then((r) => r.json() as Promise<Index>), get('far.bin').then((r) => r.arrayBuffer())]), T = index.tile;
    this.index = index;
    this.ground(await this.job<PlanGeo>({ type: 'plan', url: this.abs('plan.bin'), lite: this.world.lite }));
    const near = new Map(index.near.map(([i, j]) => [j * index.nx + i, `${i}_${j}.bin`])), A = index.around, inner = (i: number, j: number) => i >= A && j >= A && i < A + this.world.man.nx / this.world.man.far && j < A + this.world.man.nz / this.world.man.far;
    for (const [i, j, n, has] of index.rows) {
      const k = j * index.nx + i, p: Patch = { x: index.x0 + (i + n / 2) * T, z: index.z0 + (j + n / 2) * T, half: (T * n) / 2, rows: null, nr: 0, crowns: null, nc: 0, url: (n === 1 && near.get(k)) || '', own: null, state: 'none', failed: 0, low: has ? `r${i}_${j}.bin` : '', laid: 'none', lost: 0, i: i + n / 2, j: j + n / 2, mapped: n === 1 && inner(i, j), single: false };
      this.patches.push(p); if (n === 1) this.byTile.set(k, p);
    }
    this.eye.x = 1e9; // look at everything again
    const big = new Map<number, Index['far']>(); for (const f of index.far) { const k = Math.floor(f[1] / BIG) * 256 + Math.floor(f[0] / BIG); big.set(k, [...(big.get(k) ?? []), f]); }
    for (const [k, L] of big) {
      const x = index.x0 + ((k % 256) + 0.5) * BIG * T, z = index.z0 + (Math.floor(k / 256) + 0.5) * BIG * T;
      this.tall(x, z, await this.job<BlockGeo>({ type: 'blocks', parts: L.map((f) => ({ data: far.slice(f[2], f[2] + f[3]), x: index.x0 + (f[0] + 0.5) * T - x, z: index.z0 + (f[1] + 0.5) * T - z })) }));
    }
    this.ready = true;
    this.eye.x = 1e9;
    for (const f of [...this.onReady, ...this.onSheets]) f();
  }
  private abs(n: string) { return new URL(`${this.world.base}/beyond/${n}`, location.href).href; }

  /** Give a worker something to do, but leave most of them to the ground under the player's feet. */
  private async job<T>(j: Parameters<World['pool']['run']>[0]): Promise<T> {
    const P = this.world.pool;
    while (!P.free || this.busy > 1 || (this.world.pending > 0 && P.free < 2 && P.size > 1)) await new Promise((r) => setTimeout(r, 15));
    this.busy++;
    try { return await P.run<T>(j); } finally { this.busy--; }
  }

  private add<M extends THREE.Object3D>(o: M, x: number, y: number, z: number): M {
    o.position.set(x, y, z); o.matrixAutoUpdate = false; o.updateMatrix();
    this.root.add(o);
    return o;
  }

  private ground(p: PlanGeo) {
    const { cls } = p;
    setPlan('near', p.near, (s) => sheet(cls.near, s.of[0], s.of[1], s.box, s.of[2]).px); setPlan('wide', p.far, (s) => sheet(cls.far, s.of[0], s.of[1], s.box, s.of[2]).px);
    // The ground in four quarters. It has few triangles, and one looks at two or three of the quarters at a time.
    for (const L of [0, 1, 2, 3].map((q) => p.land.filter((g) => (g.x > 0 ? 1 : 0) + (g.z > 0 ? 2 : 0) === q)).filter((l) => l.length)) {
      const n = L.reduce((s, g) => s + g.cls.length, 0), pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), cls = new Uint8Array(n), idx = new Uint32Array(L.reduce((s, g) => s + g.idx.length, 0)), q = new THREE.BufferGeometry(); let v = 0, o = 0;
      for (const g of L) { for (let i = 0; i < g.pos.length; i += 3) { pos[v * 3 + i] = g.pos[i] + g.x; pos[v * 3 + i + 1] = g.pos[i + 1]; pos[v * 3 + i + 2] = g.pos[i + 2] + g.z; } nrm.set(g.nrm, v * 4); cls.set(g.cls, v); for (const i of g.idx) idx[o++] = v + i; v += g.cls.length; }
      q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); q.setAttribute('cls', new THREE.BufferAttribute(cls, 1)); q.setIndex(new THREE.BufferAttribute(idx, 1));
      this.add(new THREE.Mesh(q, this.mat.land), 0, 0, 0);
    }
    const d = new THREE.BufferGeometry(), P = p.decks.pos;
    d.setAttribute('position', new THREE.BufferAttribute(P, 3)); d.setAttribute('cls', new THREE.BufferAttribute(p.decks.cls, 1)); d.setIndex(new THREE.BufferAttribute(p.decks.idx, 1));
    d.computeVertexNormals();
    this.add(new THREE.Mesh(d, this.mat.span), 0, 0, 0); // all bridges together are twenty thousand triangles
    this.walls = p.walls;
    const [a, b] = [p.near, p.far];
    this.sheets = [{ cls: p.cls.far, ...size(p.cls.far, b.box), x: b.box[0], z: b.box[1] }, { cls: p.cls.near, ...size(p.cls.near, a.box), x: a.box[0], z: a.box[1] }];
    // Its programs first, or the picture would stand still while the graphics chip gets them ready.
    const some = new THREE.Group(), none = new THREE.BufferGeometry(), show = () => { this.root.visible = true; this.world.around(true); this.eye.x = 1e9; };
    for (const k of ['position', 'normal']) none.setAttribute(k, new THREE.BufferAttribute(new Float32Array(9), 3)); for (const m of [this.mat.land, this.mat.block, this.mat.row, this.mat.span]) some.add(new THREE.Mesh(none, m));
    if (this.world.warm) this.world.warm(some).then(show, show); else show();
  }

  private wide: 'none' | 'asked' | 'there' = 'none';
  private coarse = 0;
  /** The picture of the ground to the horizon in full: for whoever flies, and for the large map. From the street nobody can tell it from the coarse one. */
  async fine() {
    if (!this.ready || this.wide !== 'none' || this.coarse > 2) return; this.wide = 'asked';
    try {
      const { far, cls } = await this.job<{ far: Sheet; cls: Uint8Array }>({ type: 'wide', url: this.abs('wide.bin'), lite: this.world.lite });
      setPlan('wide', far, (s) => sheet(cls, s.of[0], s.of[1], s.box, s.of[2]).px);
      this.sheets[0] = { cls, ...size(cls, far.box), x: far.box[0], z: far.box[1] }; this.wide = 'there'; for (const f of this.onSheets) f();
    } catch (e) { this.wide = 'none'; this.coarse++; console.error('beyond wide', e); }
  }

  /** Tall and wide buildings of a large piece of the city. */
  private tall(x: number, z: number, b: BlockGeo) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b.nrm, 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(b.pcol, 4, true)); g.setAttribute('fst', new THREE.BufferAttribute(b.fst, 2));
    g.setIndex(new THREE.BufferAttribute(b.idx, 1));
    this.blocks.push({ x, z, half: (BIG / 2) * this.index!.tile, mesh: this.add(new THREE.Mesh(g, this.mat.block), x, 0, z), upTo: b.upTo });
  }

  private lit: 'none' | 'asked' | 'there' = 'none';
  private unlit = 0;
  /** Lamps and cars, asked for when it gets dark. */
  private async light() {
    this.lit = 'asked'; const q = this.index!, half = (BIG / 2) * q.tile;
    const points = (l: BeyondLights, mat: THREE.ShaderMaterial, attrs: Record<string, [Float32Array, number]>) => {
      const g = new THREE.BufferGeometry(), o = new THREE.Points(g, mat);
      for (const [n, [v, k]] of Object.entries(attrs)) g.setAttribute(n, new THREE.BufferAttribute(v, k));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 10, 0), half * 1.5);
      o.onBeforeRender = (q, _s, c) => { mat.uniforms.uScale.value = (q.getDrawingBufferSize(SIZE).y / 2) * c.projectionMatrix.elements[5]; };
      o.renderOrder = 4; o.visible = false;
      this.lights.push(this.add(o, q.x0 + l.i * q.tile + half, 0, q.z0 + l.j * q.tile + half));
    };
    try {
      for (const l of await this.job<BeyondLights[]>({ type: 'lights', url: this.abs('lights.bin'), big: BIG, tile: q.tile })) {
        if (l.lamps) points(l, this.mat.lamp, { position: [l.lamps.filter((_, i) => i % 4 < 3), 3], kind: [l.lamps.filter((_, i) => i % 4 === 3), 1] });
        if (l.cars) points(l, this.mat.car, { position: [l.cars.from, 3], way: [l.cars.way, 2], run: [l.cars.run, 3] });
      }
      this.lit = 'there';
    } catch (e) { this.lit = 'none'; this.unlit++; console.error('beyond lights', e); }
  }

  /** Patches whose rows are wanted now, the nearest first, one after the other. */
  private wanted: Patch[] = [];
  private laying = false;
  private async lay() {
    if (this.laying) return; this.laying = true; const q = this.index!;
    for (let p = this.wanted.shift(); p; p = this.wanted.shift()) {
      if (p.laid !== 'none') continue; p.laid = 'asked';
      try {
        const r = await this.job<BeyondRows>({ type: 'rows', url: this.abs(p.low), i: p.i, j: p.j, tile: q.tile });
        if (r.rows) { p.rows = this.add(new THREE.Mesh(rowGeometry(r.rows, p.half), this.mat.row), p.x, 0, p.z); p.nr = r.rows.n; }
        if (r.crowns) { p.crowns = this.add(this.world.farTreeMesh(r.crowns.pos, r.crowns.dat, p.half), p.x, 0, p.z); p.nc = r.crowns.pos.length / 4; }
        p.laid = 'there';
      } catch (e) { p.laid = 'none'; p.lost++; console.error('beyond', p.low, e); }
      this.eye.x = 1e9; // look at everything again
    }
    this.laying = false;
  }

  /** Whether the far tile of the map with this column and row is to show its single houses. Undefined while nothing else could stand in for them. */
  single(I: number, J: number): boolean | undefined {
    const q = this.index, p = q && this.byTile.get((J + q.around) * q.nx + I + q.around);
    return p && (p.single || p.laid === 'there') ? p.single : undefined;
  }

  private up = 0;
  private at(p: Spot) { const e = this.eye; return Math.hypot(Math.max(0, Math.abs(e.x - p.x) - p.half), Math.max(0, Math.abs(e.z - p.z) - p.half)); }

  /** Choose what is drawn for an eye at this place. Cheap enough for every frame; it only does something after a few metres. */
  see(eye: THREE.Vector3, up: number) {
    const dark = U.uNight.value > 0.1;
    if (up > 12) void this.fine();
    if (U.uNight.value > 0.02 && this.ready && this.lit === 'none' && this.unlit < 3) void this.light();
    if (Math.hypot(eye.x - this.eye.x, eye.z - this.eye.z) > 6 || Math.abs(up - this.up) > 3) {
      this.eye.copy(eye); this.up = up;
      const D = up > HIGH ? 0 : this.reach(up), F = this.reach(up, 'rows'), ask = F + (up > 5 ? 1500 : 400); // whoever leaves the ground will soon see farther
      this.wanted = this.patches.filter((p) => p.low && p.laid === 'none' && p.lost < 3 && this.at(p) < ask).sort((p, q) => this.at(p) - this.at(q)); if (this.wanted.length) void this.lay();
      for (const p of this.patches) {
        const d = this.at(p), r = up > HIGH ? Math.hypot(d, up) : d, here = d < D + (p.single ? 90 : 0), own = p.own;
        if (p.url && d < D + 250 && p.state === 'none' && p.failed < 3) void this.fetch(p); else if (own && d > this.reach(up) + 900) this.drop(p);
        // Until its single houses are there a tile keeps its rows. But not where blocks of the map are loaded: the rows would stand in front of
        // their houses, and a clump of trees seen from inside looks like a pyramid.
        p.single = here && (p.url ? !!own || (p.mapped && d < this.world.radius) : p.mapped);
        if (own) { own.houses.visible = here; if (own.trees) { own.trees.visible = here; this.world.thin(own.trees.geometry as THREE.InstancedBufferGeometry, own.n * this.world.share(d + p.half), d + p.half); } }
        if (p.rows) { p.rows.visible = !p.single && d < F; (p.rows.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.ceil(p.nr * (1 - 0.55 * smooth(2500, 7000, r))); } // the largest come first
        if (p.crowns) { p.crowns.visible = !p.single && d < F; this.world.thin(p.crowns.geometry as THREE.InstancedBufferGeometry, p.nc * (this.world.lite ? 0.6 : 1) * (1 - 0.7 * smooth(1800, 6000, r)), 1e9); } // the shader widens the rest
      }
      const [near, far] = this.world.lite ? [F, F + 2500] : [9000, 13000]; // from there on only what is over 20 m and over 32 m high
      for (const b of this.blocks) { const d = this.at(b), n = b.upTo[d < F ? 3 : d < near ? 2 : d < far ? 1 : 0]; b.mesh.visible = n > 0; b.mesh.geometry.setDrawRange(0, n); }
    }
    this.mat.car.uniforms.uFrom.value = this.world.lite ? 230 : 480; // up to there the cars themselves can be seen
    this.mat.lamp.uniforms.uUp.value = this.mat.car.uniforms.uUp.value = up;
    for (const o of this.lights) o.visible = dark;
  }

  private async fetch(p: Patch) {
    p.state = 'asked';
    try {
      const r = await this.job<{ boxes: BoxGeo; trees: { pos?: Float32Array; dat?: Float32Array } }>({ type: 'far', url: new URL(`${this.world.base}/beyond/${p.url}`, location.href).href });
      const houses = this.add(this.world.farHouses(r.boxes), p.x, 0, p.z), trees = r.trees.pos ? this.add(this.world.farTreeMesh(r.trees.pos, r.trees.dat!, p.half), p.x, 0, p.z) : null;
      p.own = { houses, trees, n: (r.trees.pos?.length ?? 0) / 4 };
      p.state = 'there';
    } catch (e) { p.state = 'none'; p.failed++; console.error('beyond', p.url, e); }
    this.eye.x = 1e9;
  }

  private drop(p: Patch) {
    for (const m of [p.own!.houses, p.own!.trees]) if (m) { this.root.remove(m); m.geometry.dispose(); }
    p.own = null; p.state = 'none';
  }

  /** For tests and pictures: is everything there that an eye at this place wants to see? */
  settled() { return this.ready && (this.up <= 12 || this.wide === 'there' || this.coarse > 2) && (this.lit === 'there' || this.unlit > 2 || U.uNight.value <= 0.1) && this.patches.every((p) => p.laid !== 'asked' && !(p.low && p.lost < 3 && p.laid === 'none' && this.at(p) < this.reach(this.up, 'rows'))) && this.patches.every((p) => p.state !== 'asked' && !(p.url && p.failed < 3 && p.state === 'none' && this.at(p) < this.reach(this.up))); }
}

/** One mesh as several that share its corners, so that those out of sight are not drawn. `of` gives the piece a corner belongs to. */
export function pieces(g: THREE.BufferGeometry, of: (corner: number) => number) {
  const I = g.index!, P = g.attributes.position, sets = new Map<number, number[]>(), v = new THREE.Vector3();
  for (let i = 0; i < I.count; i += 3) { const k = of(I.getX(i)); let s = sets.get(k); if (!s) sets.set(k, (s = [])); s.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
  return [...sets.values()].map((s) => {
    const q = new THREE.BufferGeometry(), box = new THREE.Box3();
    for (const n of Object.keys(g.attributes)) q.setAttribute(n, g.attributes[n]);
    q.setIndex(new THREE.BufferAttribute(new Uint32Array(s), 1));
    for (const c of s) box.expandByPoint(v.fromBufferAttribute(P, c));
    q.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    return q;
  });
}

const SIZE = new THREE.Vector2();
const size = (c: Uint8Array, box: number[]) => { const res = Math.sqrt((box[2] * box[3]) / c.length); return { res, w: Math.round(box[2] / res), h: Math.round(box[3] / res) }; };

/** The box every row is drawn with: from -1 to 1 along and across, from 0 up to 1, without a floor. */
const BOX = (() => {
  const pos: number[] = [], nrm: number[] = [], idx: number[] = [];
  for (const [n, c] of [[[1, 0, 0], [[1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]]], [[-1, 0, 0], [[-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]]], [[0, 0, 1], [[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]]], [[0, 0, -1], [[1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]]], [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]]]) {
    const k = pos.length / 3;
    for (const p of c as number[][]) { pos.push(...p); nrm.push(...(n as number[])); }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return { pos: new THREE.Float32BufferAttribute(pos, 3), nrm: new THREE.Float32BufferAttribute(nrm, 3), idx: new THREE.Uint16BufferAttribute(idx, 1) };
})();
function rowGeometry(r: RowGeo, half: number) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', BOX.pos); g.setAttribute('normal', BOX.nrm); g.setIndex(BOX.idx);
  g.setAttribute('at', new THREE.InstancedBufferAttribute(r.at, 4)); g.setAttribute('size', new THREE.InstancedBufferAttribute(r.size, 4));
  g.setAttribute('wall', new THREE.InstancedBufferAttribute(r.wall, 4, true)); g.setAttribute('roof', new THREE.InstancedBufferAttribute(r.roof, 4, true)); g.setAttribute('kind', new THREE.InstancedBufferAttribute(r.kind, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 8, 0), half * 1.45 + 60);
  return g;
}
