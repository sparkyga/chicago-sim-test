import earcut from 'earcut';
import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { groundMaterial, U } from '../../render/materials';
import { People } from '../../render/people';
import { dice } from '../../world/build/look';
import { P } from '../../world/build/props';
import { Shape } from '../../world/build/shape';
import { THINGS } from '../../world/build/street';
import { C, CURB_H } from '../../world/classes';
import { inPrism, inRing, type Post, type Prism, type Solids } from '../../world/collision';
import { STYLE } from '../../world/palette';
import type { Chunk } from '../../world/world';
import { CLOSED, type Shut } from '../street/closed';
import type { Card } from './cards';

const { min, max, hypot, floor, PI } = Math;
/** The year the cards were written. What was built later is not there yet. */
export const THEN = 1909;

/** Street furniture nobody had. Lamps go too, and gas lamps stand in their place. */
const MODERN = new Set<number>([P.LAMP, P.SIGNAL, P.STOP, P.BUS, P.DIVVY, P.BIKERACK, P.BIN, P.SHELTER, P.FLAG, P.MAILBOX, ...Object.values(THINGS)]);

/** Is this house younger than the card? Where the city has no date, its kind says so, and for the others a die that always falls the same way. */
export function young(style: number, year: number, seed: number): boolean {
  if (year) return year + 1800 > THEN;
  if (style === STYLE.FRAME || style === STYLE.GREYSTONE || style === STYLE.CHURCH) return false;
  if (style === STYLE.BRICK || style === STYLE.STORE) return dice(seed, 9) < 0.28;
  return true;
}

/** The same for a mapped house. Those that somebody has looked up by hand come first. */
export function ageless(card: Card, c: Chunk, b: number, ring: Float32Array) {
  const at = (l?: [number, number][]) => !!l?.some(([x, z]) => inRing(ring, x, z)), R = c.raw;
  return !at(card.old) && (at(card.young) || young(R.bstyle[b], R.byear?.[b] ?? 0, floor(ring[0] * 7 + ring[1] * 13)));
}
/** Front doors of old houses around a card, the nearest first: x, z on the wall, and the way out. */
export function doorsOf(g: Game, card: Card, reach = 70): { x: number; z: number; a: number; d: number }[] {
  const out: { x: number; z: number; a: number; d: number }[] = [];
  for (const c of g.world.chunks.values()) {
    const D = c.doors; if (!D || hypot(max(c.x0 - card.x, 0, card.x - c.x0 - 256), max(c.z0 - card.z, 0, card.z - c.z0 - 256)) > reach) continue;
    for (let i = 0; i < D.length; i += 4) {
      const x = c.x0 + D[i], z = c.z0 + D[i + 1], a = D[i + 2], d = hypot(x - card.x, z - card.z); if (d > reach) continue;
      const ix = x - 0.6 * Math.cos(a), iz = z + 0.6 * Math.sin(a), p = c.solids.prisms.find((q) => q.b !== undefined && inPrism(q, ix, iz)); if (!p || ageless(card, c, p.b!, p.rings[0]) || c.raw.bstyle[p.b!] === STYLE.GARAGE) continue;
      out.push({ x, z, a, d });
    }
  }
  return out.sort((p, q) => p.d - q.d || p.x - q.x);
}

/** A young house by itself: it goes down as one piece. */
interface House { root: THREE.Group; h: number; x: number; z: number; wait: number; long: number; dust: number; base: number }
/** One chunk in both states. */
interface Slice {
  /** `later`: masts and signs of today, by themselves. */
  c: Chunk; hides: THREE.Object3D[]; shows: THREE.Object3D[]; later: THREE.Object3D[]; own: THREE.BufferGeometry[];
  houses: House[]; gone: Prism[]; solids: Solids;
}

const ground = (() => { let m: THREE.Material | null = null; return () => (m ??= groundMaterial()); })();
/** Falls like something heavy that sinks: slow, fast, and a little sigh at the end. */
const sink = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** A round piece of the city as it was in 1909. `prepare` makes both states ready in small steps while nothing is to be seen of it, `open` changes over in one frame, `fall` lets the young
 *  houses sink, `rise` brings them back, `close` puts everything away. */
export class Past {
  readonly root = new THREE.Group();
  private slices: Slice[] = [];
  private work: Generator<void> | null = null;
  /** There is still something to prepare. */
  get busy() { return !!this.work || this.again; }
  /** Everything is ready to open. */
  ready = false;
  /** The circle is there. */
  on = false;
  private t = 0; private way: 'still' | 'down' | 'up' = 'still';
  /** Seconds until the last house is down or up again. */
  long = 0;
  private lots: THREE.Mesh | null = null;
  private hidden: THREE.Object3D[] = []; private masked: THREE.Object3D[] = [];
  private warmed: THREE.Mesh[] = [];
  private box: Shut;
  /** Crowds that belong here. */
  readonly ours = new Set<People>();
  private rumbled = 0;

  constructor(private g: Game, readonly card: Card, private from: { x: number; z: number }) {
    this.root.name = 'postcard-past';
    const [x, z] = card.mid, r = card.r;
    this.box = [x - r, x + r, z - r, z + r];
    this.work = this.make();
    g.stage.scene.add(this.root);
    g.world.onChunk.push(this.turnover);
  }

  /** A chunk comes or goes while the circle is there: begin again without it, or let go of it. */
  private turnover = (c: Chunk, on: boolean) => {
    if (!on) { const i = this.slices.findIndex((s) => s.c === c); if (i >= 0) { const [s] = this.slices.splice(i, 1); this.forget(s); } } else if (!this.on && this.near(c)) this.again = true;
  };
  private again = false;
  private near(c: Chunk) { const [x, z] = this.card.mid, s = this.g.world.man.chunk; return hypot(max(c.x0 - x, 0, x - c.x0 - s), max(c.z0 - z, 0, z - c.z0 - s)) < this.card.r; }

  /** One step of the preparations. */
  prepare(ms = 4) {
    if (this.again) { this.again = false; if (!this.on) { for (const s of this.slices.splice(0)) this.forget(s); this.lots?.removeFromParent(); this.lots?.geometry.dispose(); this.lots = null; this.ready = false; this.work = this.make(); } }
    for (const m of this.warmed.splice(0)) this.asleep(m);
    if (!this.work) return;
    const t0 = performance.now();
    while (this.work) { if (this.work.next().done) { this.work = null; this.ready = true; } if (performance.now() - t0 > ms) break; }
  }
  /** All of it at once, for a tool or a suite. */
  finish() { while (this.work || this.again) this.prepare(1e9); }

  /** Seen by nobody for one picture, so that the graphics card gets its corners before they are needed. */
  private wake(m: THREE.Mesh) { m.visible = true; m.frustumCulled = false; m.castShadow = false; m.userData.y = m.position.y; m.position.y -= 900; m.geometry.setDrawRange(0, 3); this.root.add(m); this.warmed.push(m); }
  private asleep(m: THREE.Mesh) { m.visible = false; m.frustumCulled = true; m.castShadow = true; m.position.y = m.userData.y; m.geometry.setDrawRange(0, Infinity); }

  private isYoung(c: Chunk, b: number, ring: Float32Array) { return ageless(this.card, c, b, ring); }

  private *make(): Generator<void> {
    const { g, card } = this, [mx, mz] = card.mid, W = g.world, lots = { pos: [] as number[], nrm: [] as number[], cls: [] as number[], idx: [] as number[] }, yard = new Shape();
    for (const c of [...W.chunks.values()].filter((q) => this.near(q)).sort((a, b) => hypot(a.x0 + 128 - mx, a.z0 + 128 - mz) - hypot(b.x0 + 128 - mx, b.z0 + 128 - mz))) {
      const R = c.raw, S: Slice = { c, hides: [], shows: [], later: [], own: [], houses: [], gone: [], solids: { prisms: [], segs: [], posts: [] } }, nb = R.bstyle?.length ?? 0, of = new Map<number, House>();
      // Which houses go.
      for (const p of c.solids.prisms) if (p.b !== undefined) {
        const x = (p.minX + p.maxX) / 2, z = (p.minZ + p.maxZ) / 2; let h = of.get(p.b);
        if (!h) {
          // A tall one counts when a corner of it reaches in: outside of the circle the shader lowers the towers, and half of one would look odd.
          const near = p.z1 > 21 ? hypot(max(p.minX - mx, 0, mx - p.maxX), max(p.minZ - mz, 0, mz - p.maxZ)) : hypot(x - mx, z - mz);
          if (near > card.r + (p.z1 > 21 ? 2 : 0) || !this.isYoung(c, p.b, p.rings[0])) continue;
          const root = new THREE.Group(), d = hypot(x - this.from.x, z - this.from.z); h = { root, h: 0, x, z, wait: 0.1 + (d / 130) * 2.6 + 0.35 * dice(p.b, 3), long: 0, dust: 0, base: W.surface(x, z).y }; root.visible = false; of.set(p.b, h);
          this.lot(c, p, lots, yard, dice(floor(x * 3 + z * 7), 5));
        }
        h.h = max(h.h, p.z1 - h.base + 3.5); h.long = 0.55 + min(1.7, h.h * 0.013); S.gone.push(p);
      }
      yield;
      if (nb && of.size) {
        if (c.walls && c.own.walls) yield* this.split(S, c.walls.mesh, c.own.walls, of);
        if (c.props) yield* this.split(S, c.props, c.own.houses, of, c.own.items);
      } else if (c.props) yield* this.split(S, c.props, c.own.houses, of, c.own.items);
      for (const h of of.values()) { this.root.add(h.root); S.houses.push(h); }
      // What stands in the way without them: cars, steps and porches of theirs, their fences stay, posts of what is not there yet.
      const theirs = (x: number, z: number) => S.gone.some((p) => x > p.minX - 2.5 && x < p.maxX + 2.5 && z > p.minZ - 2.5 && z < p.maxZ + 2.5 && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => inPrism(p, x + 2 * Math.cos(i * PI / 4), z + 2 * Math.sin(i * PI / 4)))), items: [number, number, number][] = [];
      if (R.px) for (let i = 0; i < R.px.length; i++) { const x = c.x0 + R.px[i] * (256 / 65535), z = c.z0 + R.py[i] * (256 / 65535), t = R.pt[i]; if (this.modern(t, R.pv[i], x, z)) items.push([x, z, t === P.DIVVY ? 8 : t === P.BUS ? 5 : 0.5]); if (t === P.LAMP && R.pv[i] < 2 && hypot(x - mx, z - mz) < card.r) this.lamps.push([x, W.surface(x, z).y, z]); }
      const inside = (x: number, z: number) => hypot(x - mx, z - mz) < card.r;
      for (const p of c.solids.prisms) if (p.b === undefined) { const x = (p.minX + p.maxX) / 2, z = (p.minZ + p.maxZ) / 2; if (inside(x, z) && (p.style === -1 || theirs(x, z))) S.gone.push(p); }
      const posts: Post[] = c.solids.posts.filter((p) => inside(p.x, p.z) && items.some((q) => hypot(q[0] - p.x, q[1] - p.z) < q[2]));
      S.solids = { prisms: S.gone, segs: [], posts };
      this.slices.push(S);
      yield;
    }
    if (lots.idx.length) {
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(lots.pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(lots.nrm, 3)); G.setAttribute('cls', new THREE.Float32BufferAttribute(lots.cls, 1)); G.setIndex(lots.idx); G.computeBoundingSphere();
      const m = (this.lots = new THREE.Mesh(G, ground())); m.receiveShadow = true; m.visible = false; m.position.set(mx, 0, mz);
      if (yard.v) { const y = solid(yard, true); m.add(y); }
      this.root.add(m);
    }
    this.long = max(0, ...this.slices.flatMap((s) => s.houses.map((h) => h.wait + h.long)));
  }

  /** Where the gas lamps go. */
  readonly lamps: [number, number, number][] = [];
  private modern(t: number, v: number, x: number, z: number) { return MODERN.has(t) && !(t === P.LAMP && v === 3) && hypot(x - this.card.mid[0], z - this.card.mid[1]) < this.card.r; }

  /** Take a mesh of a chunk apart: what stays in one piece, every young house by itself. They all go on using the corners of the whole. */
  private *split(S: Slice, mesh: THREE.Mesh, start: Uint32Array, of: Map<number, House>, items?: Uint32Array): Generator<void> {
    const G = mesh.geometry, I = G.index!.array, n = G.attributes.position.count, who = new Int32Array(n).fill(-1), R = S.c.raw, big = G.groups.find((q) => q.materialIndex === 1)?.count ?? 0, list: House[] = [...of.values()], num = [...of.keys()];
    num.forEach((b, i) => who.fill(i, start[b], start[b + 1]));
    if (items) for (let i = 0; i + 1 < items.length; i++) if (this.modern(R.pt[i], R.pv[i], S.c.x0 + R.px[i] * (256 / 65535), S.c.z0 + R.py[i] * (256 / 65535))) who.fill(-2, items[i], items[i + 1]);
    const count = new Uint32Array(list.length), bigs = new Uint32Array(list.length); let rest = 0, restBig = 0, now = 0;
    for (let i = 0; i < I.length; i += 3) { const w = who[I[i]]; if (w >= 0) { count[w] += 3; if (i < big) bigs[w] += 3; } else if (w === -1) { rest += 3; if (i < big) restBig += 3; } else now += 3; }
    if (rest === I.length) return;
    yield;
    const make = (k: number) => (n < 65536 ? new Uint16Array(k) : new Uint32Array(k)), stays = make(rest), theirs = list.map((_, i) => make(count[i])), masts = make(now), at = new Uint32Array(list.length); let o = 0, e = 0;
    for (let i = 0; i < I.length; i += 3) { const w = who[I[i]], t = w >= 0 ? theirs[w] : w === -1 ? stays : masts; let q = w >= 0 ? at[w] : w === -1 ? o : e; t[q++] = I[i]; t[q++] = I[i + 1]; t[q++] = I[i + 2]; if (w >= 0) at[w] = q; else if (w === -1) o = q; else e = q; }
    yield;
    const part = (idx: Uint16Array | Uint32Array, first: number) => {
      const q = new THREE.BufferGeometry(); for (const k in G.attributes) q.setAttribute(k, G.attributes[k]);
      q.setIndex(new THREE.BufferAttribute(idx, 1));
      if (Array.isArray(mesh.material)) { if (first) q.addGroup(0, first, 1); if (idx.length > first) q.addGroup(first, idx.length - first, 0); }
      const m = new THREE.Mesh(q, mesh.material); m.castShadow = m.receiveShadow = true; if (mesh.customDepthMaterial) m.customDepthMaterial = mesh.customDepthMaterial;
      m.position.copy(mesh.position).add(S.c.group.position); S.own.push(q);
      return m;
    };
    const whole = part(stays, restBig); whole.geometry.boundingSphere = G.boundingSphere!.clone(); this.wake(whole); S.hides.push(mesh); S.shows.push(whole);
    if (now) { const m = part(masts, 0); m.geometry.boundingSphere = G.boundingSphere!.clone(); m.visible = false; this.root.add(m); S.later.push(m); }
    yield;
    for (let i = 0; i < list.length; i++) if (theirs[i].length) {
      const h = list[i], m = part(theirs[i], bigs[i]); m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(h.x - m.position.x, h.base + h.h / 2, h.z - m.position.z), h.h / 2 + 40); h.root.add(m);
    }
  }

  /** The place where a house will stand one day: grass, and sometimes a fence or laundry. */
  private lot(c: Chunk, p: Prism, L: { pos: number[]; nrm: number[]; cls: number[]; idx: number[] }, S: Shape, r: number) {
    const [mx, mz] = this.card.mid, F = p.rings[0], t = earcut(F as unknown as number[]), k = L.pos.length / 3, y = (x: number, z: number) => c.H.at(min(255.9, max(0, x - c.x0)), min(255.9, max(0, z - c.z0))) + CURB_H - 0.004;
    let cx = 0, cz = 0, area = 0; const n = F.length / 2;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; L.pos.push(F[i * 2] - mx, y(F[i * 2], F[i * 2 + 1]), F[i * 2 + 1] - mz); L.nrm.push(0, 1, 0); L.cls.push(r < 0.2 ? C.DIRT : C.GRASS); cx += F[i * 2] / n; cz += F[i * 2 + 1] / n; area += (F[i * 2] * F[j * 2 + 1] - F[j * 2] * F[i * 2 + 1]) / 2; }
    for (let i = 0; i < t.length; i += 3) { const [a, b, d] = [t[i], t[i + 1], t[i + 2]], s = (F[b * 2] - F[a * 2]) * (F[d * 2 + 1] - F[a * 2 + 1]) - (F[d * 2] - F[a * 2]) * (F[b * 2 + 1] - F[a * 2 + 1]); if (s < 0) L.idx.push(k + a, k + b, k + d); else L.idx.push(k + a, k + d, k + b); }
    if (Math.abs(area) < 45 || Math.abs(area) > 900 || !inRing(F, cx, cz)) return;
    let bi = 0, bl = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = hypot(F[j * 2] - F[i * 2], F[j * 2 + 1] - F[i * 2 + 1]); if (l > bl) { bl = l; bi = i; } }
    const j = (bi + 1) % n, ux = (F[j * 2] - F[bi * 2]) / bl, uz = (F[j * 2 + 1] - F[bi * 2 + 1]) / bl, a = Math.atan2(-uz, ux);
    if (r > 0.42 && r < 0.72) { // laundry between two poles, along the longer side
      const w = min(7.5, bl * 0.55), Y = y(cx, cz); S.at(cx - mx, Y, cz - mz, a);
      for (const e of [-1, 1]) { S.cyl(e * w / 2, 0, 0, 2.05, 0.05, 0.04, 5, 0x7d6a55); S.box(e * w / 2, 1.98, 0, 0.06, 0.06, 0.8, 0x7d6a55); }
      for (const [z, s] of [[-0.3, 1], [0.3, 7]] as const) { const sag = (u: number) => 1.96 - 0.16 * (1 - (2 * u / w) ** 2); for (let u = -w / 2, i = 0; u < w / 2 - 0.2; i++) { const l = 0.45 + 0.75 * dice(floor(cx * 9) + i, s), h = 0.55 + 0.85 * dice(floor(cz * 9) + i, s + 1), e = min(w / 2 - 0.1, u + l); if (e - u > 0.25) S.quad([u, sag(u) - h, z + 0.03], [e, sag(e) - h, z - 0.04], [e, sag(e), z], [u, sag(u), z], [0xf0ebde, 0xe6e0d0, 0xf4f0e6, 0xcfd6d8, 0xe9dcc4][(i * 3 + s) % 5], M.FABRIC, true); S.quad([u, sag(u) - 0.01, z], [e, sag(e) - 0.01, z], [e, sag(e) + 0.01, z], [u, sag(u) + 0.01, z], 0xd8cdb8, 0, true); u = e + 0.16; } }
    } else if (r >= 0.72) { // a board fence along two sides
      for (let q = 0; q < 2; q++) { const i = (bi + q) % n, e = (i + 1) % n, l = hypot(F[e * 2] - F[i * 2], F[e * 2 + 1] - F[i * 2 + 1]), m = max(1, Math.round(l / 2.4)); for (let s = 0; s < m; s++) { const f = (v: number) => [F[i * 2] + (F[e * 2] - F[i * 2]) * v, F[i * 2 + 1] + (F[e * 2 + 1] - F[i * 2 + 1]) * v], A = f(s / m), B = f((s + 1) / m - 0.012), ya = y(A[0], A[1]), yb = y(B[0], B[1]); S.at(0, 0, 0); S.quad([A[0] - mx, ya, A[1] - mz], [B[0] - mx, yb, B[1] - mz], [B[0] - mx, yb + 1.35, B[1] - mz], [A[0] - mx, ya + 1.35, A[1] - mz], [0x9a8569, 0x8f7a60, 0xa08c70][s % 3], M.PLANKS, true); } }
    } else if (r < 0.12) { const Y = y(cx, cz); S.at(cx - mx, Y, cz - mz, a); for (let i = 0; i < 7; i++) for (let q = 0; q < 7 - (i >> 1); q++) S.cyl((i % 2) * 0.12 + q * 0.25 - 0.8, 0, i * 0.2, i * 0.2 + 0.2, 0.12, 0.12, 6, 0x8a7254); } // a pile of wood
  }

  // ---------------------------------------------------------------- change --
  /** From one frame to the next: brick, gas light, no cars, and every house in one piece still where it was. */
  open() {
    if (this.on) return;
    this.finish(); for (const m of this.warmed.splice(0)) this.asleep(m);
    this.on = true; this.t = 0; this.way = 'still';
    const { g, card } = this, W = g.world, [x, z] = card.mid, r = card.r;
    U.uPast.value.set(x, z, r, card.trees);
    for (const s of this.slices) {
      for (const o of s.hides) o.layers.mask = 0;
      for (const o of s.shows) o.visible = true;
      for (const h of s.houses) { h.root.visible = true; h.root.position.y = 0; h.dust = 0; }
    }
    if (this.lots) this.lots.visible = true;
    W.cars.without([x, z, r]);
    CLOSED.box = this.box;
    for (const [id, b] of g.sites.live) if (b.root && card.hide?.some((q) => id.startsWith(q))) { b.root.visible = false; this.hidden.push(b.root); }
    const names = (g as unknown as { street?: { names?: { mesh: THREE.Object3D } } }).street?.names?.mesh; if (names) this.mask(names);
    People.away = (c, p) => !this.ours.has(c) && hypot(p.x - x, p.z - z) < r + 20;
    for (const s of this.slices) W.collision.remove(s.solids);
  }
  /** Not drawn, though whoever looks after it goes on saying that it is to be. */
  private mask(o: THREE.Object3D) { o.layers.mask = 0; this.masked.push(o); }

  /** Down they go, from near to far. */
  fall() { this.way = 'down'; this.t = 0; }
  /** They come back, the farthest first. Nobody may stand where one of them comes up: see `refuge`. */
  rise() {
    if (this.way === 'up') return;
    this.way = 'up'; this.t = 0;
    for (const s of this.slices) if (this.g.world.chunks.get(this.g.world.key(s.c.i, s.c.j)) === s.c) this.g.world.collision.add(s.solids);
    this.back = true;
  }
  /** The walls can be run into again. */
  private back = false;
  /** They are as they should be. */
  get still() { return this.way === 'still' || this.t > this.long + 0.1; }

  update(dt: number) {
    if (!this.on || this.way === 'still') return;
    const { g } = this, was = this.t, eye = g.stage.camera.position; this.t += dt;
    let heavy = 0;
    if (was <= this.long + 0.1) for (const s of this.slices) for (const h of s.houses) {
      const wait = this.way === 'down' ? h.wait : (this.long - h.wait - h.long) * 0.8, k = sink((this.t - wait) / h.long), y = this.way === 'down' ? -k : k - 1;
      h.root.position.y = y * h.h; h.root.visible = y > -0.999;
      const moves = k > 0 && k < 1, d = hypot(h.x - eye.x, h.z - eye.z);
      for (const m of h.root.children) m.castShadow = d < 70;
      if (moves) { heavy = max(heavy, min(1, h.h / 14) / (1 + d / 45)); h.dust -= dt; if (h.dust <= 0 && d < 130) { h.dust = 0.09 + d * 0.0012; this.puff(s.gone, h, d); } }
    }
    if (heavy > 0) { audio.loop('surf', 0.55 * heavy, 0.55); if (this.t - this.rumbled > 0.16 || this.t < this.rumbled) { this.rumbled = this.t; audio.hiss(90, 0.6, 0.5 * heavy, 0.4, 0, 0.05, 'lowpass', 50); } }
  }
  /** Dust where a wall goes into the ground. */
  private puff(all: Prism[], h: House, d: number) {
    const p = all.find((q) => q.b !== undefined && h.x > q.minX && h.x < q.maxX && h.z > q.minZ && h.z < q.maxZ); if (!p) return;
    const F = p.rings[0], n = F.length / 2;
    for (let q = 0; q < (d < 50 ? 3 : 1); q++) { const i = floor(Math.random() * n), j = (i + 1) % n, t = Math.random(); this.g.fx.add(F[i * 2] + (F[j * 2] - F[i * 2]) * t, h.base + 0.3, F[i * 2 + 1] + (F[j * 2 + 1] - F[i * 2 + 1]) * t, (Math.random() - 0.5) * 1.6, 0.5 + Math.random(), (Math.random() - 0.5) * 1.6, 1.5 + Math.random(), 1.1, 0xcdbb9c, 0.4, 1.5, 0.5); }
  }

  /** The nearest spot for somebody at x, z where nothing will come up, or null when they can stay. */
  refuge(x: number, z: number): [number, number] | null {
    const gone = this.slices.flatMap((s) => s.gone), W = this.g.world, y0 = W.surface(x, z).y, hit = (a: number, b: number, r: number) => gone.some((p) => a > p.minX - r && a < p.maxX + r && b > p.minZ - r && b < p.maxZ + r && (inPrism(p, a, b) || [0, 1, 2, 3, 4, 5, 6, 7].some((i) => inPrism(p, a + r * Math.cos(i * PI / 4), b + r * Math.sin(i * PI / 4))))) || this.slices.some((s) => s.solids.posts.some((p) => hypot(p.x - a, p.z - b) < p.r + r));
    if (!hit(x, z, 0.45)) return null;
    let far: [number, number] | null = null;
    for (let r = 0.5; r < 70; r += 0.5) for (let i = 0, n = Math.ceil(r * 5); i < n; i++) {
      const a = (i / n) * 2 * PI, X = x + r * Math.cos(a), Z = z + r * Math.sin(a), s = W.surface(X, Z);
      if (s.water || s.cls === C.BUILDING || hit(X, Z, 0.7) || W.collision.blocked(X, Z, s.y + 0.4, s.y + 1.8) || W.enclosed(X, Z) || !W.inPlay(X, Z) || Math.abs(s.y - y0) > 4) continue;
      if (s.cls === C.SIDEWALK) return [X, Z];
      if (!far) far = [X, Z];
      else if (r > hypot(far[0] - x, far[1] - z) + 9) return far; // no sidewalk near by
    }
    return far;
  }

  // ------------------------------------------------------------------ away --
  /** Everything as today, at once. */
  close() {
    if (!this.on) return;
    this.on = false; this.way = 'still';
    for (const s of this.slices) {
      for (const o of s.shows) o.visible = false;
      for (const h of s.houses) { h.root.visible = false; h.root.position.y = 0; }
      if (!this.back && this.g.world.chunks.get(this.g.world.key(s.c.i, s.c.j)) === s.c) this.g.world.collision.add(s.solids);
    }
    this.back = false;
    this.today();
    for (const s of this.slices) { for (const o of s.later) o.visible = false; for (const o of s.hides) o.layers.mask = 1; }
    if (this.lots) this.lots.visible = false;
  }
  /** Cars, signs, people and hand-made places of today are there again; the young houses are still on their way. */
  today() {
    for (const o of this.masked.splice(0)) o.layers.mask = 1;
    for (const o of this.hidden.splice(0)) o.visible = true;
    for (const s of this.slices) for (const o of s.later) o.visible = this.on;
    U.uPast.value.set(0, 0, 0, 1);
    this.g.world.cars.without(null);
    if (CLOSED.box === this.box) CLOSED.box = null;
    People.away = null;
  }
  private forget(s: Slice) {
    for (const o of s.hides) o.layers.mask = 1;
    for (const o of [...s.shows, ...s.later]) o.removeFromParent();
    for (const h of s.houses) h.root.removeFromParent();
    for (const q of s.own) { for (const k in q.attributes) q.deleteAttribute(k); q.dispose(); } // the corners belong to the chunk
  }
  dispose() {
    this.close();
    const l = this.g.world.onChunk, i = l.indexOf(this.turnover); if (i >= 0) l.splice(i, 1);
    this.work = null; this.ready = false;
    for (const s of this.slices.splice(0)) this.forget(s);
    if (this.lots) { this.lots.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.lots = null; }
    this.root.removeFromParent();
  }
}
