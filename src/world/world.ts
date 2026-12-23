import * as THREE from 'three';
import { C, RAISE, isWater } from './classes';
import { CollisionWorld, inRing, type Prism, type RoofParams } from './collision';
import { loadPack, type Arr } from './format';
import type { Manifest } from './manifest';
import { Pool } from './pool';
import { FLAT_WATER, HeightGrid, type GroundGeo } from './build/ground';
import type { BoxGeo } from './build/buildings';
import { U, boxMaterial, farGroundMaterial, farMaterial, groundMaterial, waterMaterial } from '../render/materials';

export interface Chunk {
  i: number; j: number; x0: number; z0: number;
  group: THREE.Group;
  prisms: Prism[];
  cls: Uint8Array | null;
  H: HeightGrid;
  buildings: number;
}

export interface Surface { y: number; cls: number; water: boolean; loaded: boolean }

interface NearResult { ground: GroundGeo; boxes: BoxGeo; keep: Record<string, Arr>; ms: number }

const RAS = 512; // class raster cells per chunk side
const FAR_DROP = 0.35; // the distant ground sits slightly low so it never pokes through

export class World {
  readonly root = new THREE.Group();
  readonly collision = new CollisionWorld();
  readonly pool = new Pool();
  readonly chunks = new Map<number, Chunk>();
  private known = new Set<number>();
  private loading = new Set<number>();
  private failed = new Map<number, number>();
  private ready: { k: number; r: NearResult }[] = [];
  private play: Float32Array;
  private mat = { ground: groundMaterial(), water: waterMaterial(), box: boxMaterial(), far: farMaterial() };
  private fx = 0;
  private fz = 0;
  overview!: Uint8Array;
  stats = { buildMs: 0, built: 0, errors: 0 };

  constructor(readonly man: Manifest, readonly base: string, public radius: number) {
    for (const [i, j] of man.chunks) this.known.add(this.key(i, j));
    this.play = new Float32Array(man.play.flat());
    U.mask.value = new THREE.DataTexture(new Uint8Array(man.nx * man.nz), man.nx, man.nz, THREE.RedFormat);
    U.mask.value.unpackAlignment = 1;
    U.mask.value.needsUpdate = true;
    U.grid.value.set(man.x0, man.z0, man.chunk, man.nx);
  }

  key(i: number, j: number) { return j * this.man.nx + i; }
  private cell(x: number, z: number): [number, number] {
    return [Math.floor((x - this.man.x0) / this.man.chunk), Math.floor((z - this.man.z0) / this.man.chunk)];
  }

  /** Load the always-present distant layer. */
  async init() {
    const ov = await loadPack(`${this.base}/overview.bin`);
    this.overview = ov.a.cls as Uint8Array;
    const { w, h, res } = this.man.overview;
    const size = ov.m.ohalf * 2;
    const g = new THREE.PlaneGeometry(size, size, 1, 1).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, farGroundMaterial(byteTexture(this.overview, w, h), res, byteTexture(ov.a.outer as Uint8Array, ov.m.on, ov.m.on), ov.m.ohalf));
    m.position.y = FLAT_WATER - FAR_DROP;
    m.receiveShadow = true;
    this.root.add(m);
    await this.loadFar();
  }

  private async loadFar() {
    const todo = [...this.man.fars];
    const one = async () => {
      for (let f = todo.shift(); f; f = todo.shift()) {
        const r = await this.pool.run<{ boxes: BoxGeo; m: Record<string, number> }>({ type: 'far', url: this.abs(`far/${f[0]}_${f[1]}.bin`), flat: this.man.flat });
        const mesh = this.boxMesh(r.boxes, this.mat.far);
        mesh.position.set(r.m.cx, 0, r.m.cz);
        this.root.add(mesh);
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, this.pool.size - 1) }, one));
  }

  private abs(p: string) { return new URL(`${this.base}/${p}`, location.href).href; }

  private boxMesh(b: BoxGeo, mat: THREE.Material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(b.nrm, 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(b.col, 4, true));
    if (b.ch) g.setAttribute('ch', new THREE.BufferAttribute(b.ch, 1));
    g.setIndex(new THREE.BufferAttribute(b.idx, 1));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    m.matrixAutoUpdate = true;
    return m;
  }

  /** Stream chunks around a point. Call once per frame. */
  update(x: number, z: number) {
    this.fx = x;
    this.fz = z;
    // Attach at most one finished chunk per frame so uploads do not stack up.
    const done = this.ready.shift();
    if (done) this.attach(done.k, done.r);
    const out = this.radius + 110;
    for (const [k, c] of this.chunks) if (this.dist(c.i, c.j) > out) this.detach(k);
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

  private request(i: number, j: number) {
    const k = this.key(i, j);
    this.loading.add(k);
    this.pool.run<NearResult>({ type: 'near', url: this.abs(`c/${i}_${j}.bin`), size: this.man.chunk, flat: this.man.flat })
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
    if (this.dist(i, j) > this.radius + 110) return;
    const x0 = this.man.x0 + i * s, z0 = this.man.z0 + j * s;
    const group = new THREE.Group();
    group.position.set(x0, 0, z0);
    const G = r.ground;
    if (G.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(G.nrm, 4, true));
      g.setAttribute('cls', new THREE.BufferAttribute(G.cls, 1));
      g.setIndex(new THREE.BufferAttribute(G.idx, 1));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.mat.ground);
      m.receiveShadow = true;
      group.add(m);
    }
    if (G.widx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.wpos, 3));
      g.setAttribute('cls', new THREE.BufferAttribute(G.wkind, 1));
      g.setIndex(new THREE.BufferAttribute(G.widx, 1));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.mat.water);
      m.receiveShadow = true;
      group.add(m);
    }
    if (r.boxes.idx.length) {
      const m = this.boxMesh(r.boxes, this.mat.box);
      m.position.set(s / 2, 0, s / 2);
      m.castShadow = m.receiveShadow = true;
      group.add(m);
    }
    this.root.add(group);
    const prisms = makePrisms(r.keep, x0 + s / 2, z0 + s / 2);
    this.collision.add(prisms);
    this.chunks.set(k, {
      i, j, x0, z0, group, prisms, buildings: r.keep.bstyle?.length ?? 0,
      cls: (r.keep.cls as Uint8Array) ?? null,
      H: new HeightGrid(this.man.flat ? null : (r.keep.hgt as Int16Array)),
    });
    this.setMask(k, 255);
    this.stats.buildMs += r.ms;
    this.stats.built++;
  }

  private detach(k: number) {
    const c = this.chunks.get(k)!;
    this.root.remove(c.group);
    c.group.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.collision.remove(c.prisms);
    this.chunks.delete(k);
    this.setMask(k, 0);
  }

  private setMask(k: number, v: number) {
    const t = U.mask.value!;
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

  /** Bare ground or water surface at a point, ignoring buildings and decks. */
  surface(x: number, z: number): Surface {
    const c = this.chunkAt(x, z);
    const cls = this.classAt(x, z);
    if (isWater(cls)) return { y: this.waterLevel(x, z, cls), cls, water: true, loaded: !!c };
    return { y: (c ? c.H.at(x - c.x0, z - c.z0) : 0) + RAISE[cls], cls, water: false, loaded: !!c };
  }

  waterLevel(_x: number, _z: number, _cls: number) { return this.man.flat ? FLAT_WATER : 0; }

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

function makePrisms(a: Record<string, Arr>, cx: number, cz: number): Prism[] {
  const out: Prism[] = [];
  if (!a.bstyle) return out;
  const { bp0, pr0, rv0, vxy, pz0, pz1, proof, roof, bstyle } = a;
  for (let b = 0; b < bstyle.length; b++)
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
      let rf: RoofParams | undefined;
      const o = proof[q] * 8;
      if (o >= 0) rf = {
        cx: cx + roof[o], cz: cz - roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3],
        slope: roof[o + 4], top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: pz1[q] * 0.01,
      };
      out.push({ minX, minZ, maxX, maxZ, z0: pz0[q] * 0.01, z1: pz1[q] * 0.01, rings, roof: rf, style: bstyle[b] });
    }
  return out;
}
