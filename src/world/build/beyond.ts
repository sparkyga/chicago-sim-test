import earcut from 'earcut';
import { C, PALETTE } from '../classes';
import { parsePack, unzip, type Pack } from '../format';
import { buildingColor, roofColor, sideColor } from '../palette';
import { buildFar, capIndices } from './buildings';
import { f32, i8, packIndex, u8, u32 } from './mesh';

/** Tall and wide buildings of several tiles in one buffer, the highest first. `upTo` says how much of the index covers those of at least 32, 20 and 12.5 m, and all. */
export interface BlockGeo { pos: Float32Array; nrm: Int8Array; pcol: Uint8Array; fst: Uint8Array; idx: Uint16Array | Uint32Array; upTo: number[] }
/** Rows of houses, one box each, the largest first. at: x, foot, z, turn. size: half length, half width, height, number of lots. wall and roof: colour, then seed and share of pitched roofs. */
export interface RowGeo { at: Float32Array; size: Float32Array; wall: Uint8Array; roof: Uint8Array; kind: Uint8Array; n: number }
export interface BeyondTile {
  solid: BlockGeo | null; rows: RowGeo | null; crowns: { pos: Float32Array; dat: Float32Array } | null;
  /** x, y, z and kind of each lamp: 0 street, 1 red. */
  lamps: Float32Array | null;
  /** Lights of cars: where a stretch of road starts, the way along it, and its length, metres per second and how far along the car is. */
  cars: { from: Float32Array; way: Float32Array; run: Float32Array } | null;
}
/** `high`: tall and wide buildings and lights. Otherwise rows of houses and clumps of trees. `x`, `z`: how far the middle of a tile lies from the middle of the mesh. */
export interface BlockJob { id: number; type: 'blocks'; high: boolean; parts: { data: ArrayBuffer; x: number; z: number }[] }
export interface PlanJob { id: number; type: 'plan'; url: string; /** Half the detail, for phones. */ lite: boolean }
export interface LandGeo { x: number; z: number; pos: Float32Array; nrm: Int8Array; cls: Uint8Array; idx: Uint16Array | Uint32Array }
export interface PlanGeo { near: Sheet; far: Sheet; land: LandGeo[]; decks: { pos: Float32Array; cls: Uint8Array; idx: Uint32Array }; /** Outlines of the walls in the lake. */ walls: Float32Array[]; cls: { near: Uint8Array; far: Uint8Array } }
/** A picture of the ground: colours, and in alpha what kind of ground it is. */
export interface Sheet { px: Uint8Array; w: number; h: number; box: [number, number, number, number]; /** Width and height of the map it was made of, and of how many points one was taken. */ of: [number, number, number] }

/** What the alpha of the ground picture says. */
export const ROAD = 170, WET = 100;

/** Species of the clumps, as common as they are in the streets, by the numbers of render/species.ts: elm, maple, oak, honey locust, pear, cottonwood. 16 more says "a clump". */
const CROWNS = [1, 3, 0, 1, 3, 4, 2, 1, 6, 0, 3];

export async function buildBlocks(j: BlockJob): Promise<BeyondTile> {
  const pos = f32(1 << 16), nrm = i8(1 << 16), col = u8(1 << 16), fst = u8(1 << 15), sorts = [15, 15, 15, 14].map((n) => u32(1 << n));
  const tp: number[] = [], td: number[] = [], lamps: number[] = [], from: number[] = [], way: number[] = [], run: number[] = [], long: { a: Pack['a']; i: number; x: number; z: number; size: number }[] = [];
  let v = 0;
  for (const part of j.parts) {
    const p = parsePack(await unzip(part.data), 'tile'), a = p.a;
    if (j.high && a.bstyle) {
      const b = buildFar(withChunks(p)), n = b.pos.length / 3;
      for (let i = 0; i < n; i++) {
        pos.push(b.pos[i * 3] + part.x, b.pos[i * 3 + 1], b.pos[i * 3 + 2] + part.z); nrm.push(b.nrm[i * 4], b.nrm[i * 4 + 1], b.nrm[i * 4 + 2], 0);
        col.push(b.col[i * 4], b.col[i * 4 + 1], b.col[i * 4 + 2], 255); fst.push(b.fst[i * 2], b.fst[i * 2 + 1]);
      }
      const cuts = [0, ...b.steps, b.tall, b.idx.length];
      sorts.forEach((s, k) => { for (let i = cuts[k]; i < cuts[k + 1]; i++) s.push(b.idx[i] + v); });
      v += n;
    }
    if (j.high) {
      if (a.mx) for (let i = 0; i < a.mx.length; i++) lamps.push(a.mx[i] * 0.02 + part.x, a.my[i] * 0.02, a.mz[i] * 0.02 + part.z, a.mk[i]);
      if (a.vx) for (let i = 0; i < a.vx.length; i++) {
        const u = a.vu[i] * 0.05, w = a.vw[i] * 0.05, l = Math.hypot(u, w), n = Math.max(1, Math.round(l / (a.vs[i] > 15 ? 42 : 95)));
        for (let k = 0; k < n; k++) { from.push(a.vx[i] * 0.05 + part.x, a.vy[i] * 0.02, a.vz[i] * 0.05 + part.z); way.push(u / l, w / l); run.push(l, a.vs[i], ((k + 0.5 * (((i * 7919 + k * 104729) % 97) / 97)) / n) * l); }
      }
      continue;
    }
    if (a.rx) for (let i = 0; i < a.rx.length; i++) long.push({ a, i, x: part.x, z: part.z, size: a.rl[i] * a.rw[i] * (20 + a.rh[i]) });
    if (a.kx) for (let i = 0; i < a.kx.length; i++) { tp.push(a.kx[i] * 0.02 + part.x, a.kg[i] * 0.01, a.ky[i] * 0.02 + part.z, NOWHERE); td.push(a.kh[i] * 0.2, a.kr[i] * 0.05, 16 + CROWNS[(i * 7919 + a.kx[i]) % CROWNS.length] + 0.9 * (((a.kx[i] * 31 + a.ky[i] * 17) % 97) / 97)); }
  }
  const idx = u32(sorts.reduce((n, s) => n + s.n, 0)), upTo = sorts.map((s) => { for (let i = 0; i < s.n; i++) idx.push(s.a[i]); return idx.n; });
  const solid = v ? { pos: pos.done() as Float32Array, nrm: nrm.done() as Int8Array, pcol: col.done() as Uint8Array, fst: fst.done() as Uint8Array, idx: packIndex(idx.done() as Uint32Array, v), upTo } : null;
  return { solid, rows: long.length ? rows(long.sort((p, q) => q.size - p.size)) : null, crowns: tp.length ? mixed(tp, td) : null, lamps: lamps.length ? new Float32Array(lamps) : null, cars: run.length ? { from: new Float32Array(from), way: new Float32Array(way), run: new Float32Array(run) } : null };
}

/** Number of a chunk that never loads: nothing hides what carries it. World leaves it a place in the mask. */
export const NOWHERE = 65535;
const withChunks = (p: Pack): Pack => { if (!p.a.bch) p.a.bch = new Uint16Array(p.a.bstyle.length).fill(NOWHERE); return p; };

/** In mixed order, so that drawing only the first part of the list thins the trees evenly. */
function mixed(p: number[], d: number[]) {
  const n = p.length / 4, pos = new Float32Array(n * 4), dat = new Float32Array(n * 3), mix = Uint32Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1, q = 7; i > 0; i--) { q = (q * 16807) % 2147483647; const k = q % (i + 1), t = mix[i]; mix[i] = mix[k]; mix[k] = t; }
  for (let k = 0; k < n; k++) { const i = mix[k]; for (let e = 0; e < 4; e++) pos[k * 4 + e] = p[i * 4 + e]; for (let e = 0; e < 3; e++) dat[k * 3 + e] = d[i * 3 + e]; }
  return { pos, dat };
}

/** Rows of houses as boxes: the shader draws the single lots on them. */
function rows(L: { a: Pack['a']; i: number; x: number; z: number }[]): RowGeo {
  const n = L.length, at = new Float32Array(n * 4), size = new Float32Array(n * 4), wall = new Uint8Array(n * 4), roof = new Uint8Array(n * 4), kind = new Uint8Array(n);
  L.forEach(({ a, i, x, z }, k) => {
    const st = a.rs[i], sd = a.rd[i], f = buildingColor(st, sd, (sd * 37) & 1023, sd), e = sideColor(st, sd, f), l = a.rl[i] * 0.01, lots = Math.max(1, Math.round((l * 2) / 7.62));
    at.set([a.rx[i] * 0.02 + x, a.ry[i] * 0.01 - 1.4, a.rz[i] * 0.02 + z, (a.ra[i] / 256) * Math.PI], k * 4); size.set([l, a.rw[i] * 0.01, a.rh[i] * 0.1 + 1.4, lots], k * 4);
    wall.set([...f.map((q, c) => (q + e[c]) / 2), sd], k * 4); roof.set([...roofColor(st, sd), a.rp[i]], k * 4);
    kind[k] = st;
  });
  return { at, size, wall, roof, kind, n };
}

const LAND = 4096;
/** The ground around the map: two coloured pictures of it, and land and water as meshes cut into squares. */
export function buildPlan(p: Pack, lite: boolean): PlanGeo {
  const { a, m } = p, near = sheet(a.a as Uint8Array, m.aw, m.ah, [m.ax, m.az, m.aw * m.ar, m.ah * m.ar], lite ? 2 : 1), far = sheet(a.b as Uint8Array, m.bw, m.bh, [m.bx, m.bz, m.bw * m.br, m.bh * m.br], lite ? 2 : 1);
  const G = new Map<number, { x: number; z: number; pos: number[]; nrm: number[]; cls: number[]; idx: number[] }>();
  const group = (x: number, z: number) => { const s = Math.max(Math.abs(x), Math.abs(z)) > 4096 ? LAND * 2 : LAND, i = Math.floor(x / s), j = Math.floor(z / s), k = (s === LAND ? 0 : 1e6) + (i + 64) * 256 + j + 64; let g = G.get(k); if (!g) G.set(k, (g = { x: (i + 0.5) * s, z: (j + 0.5) * s, pos: [], nrm: [], cls: [], idx: [] })); return g; };
  const seam = (u: number, v: number) => u === v; // both ends on the same grid line
  const lay = (xy: Int16Array, y: Int16Array | null, n: ArrayLike<number>, kinds: Uint8Array, stone: boolean) => {
    for (let i = 0, o = 0; i < n.length;) {
      const kind = kinds[i] & 15, flat: number[] = [], holes: number[] = [], ys: number[] = [], own = kind === 1 ? C.LAKE : kind === 2 ? C.RIVER : 0;
      const g = group(xy[o * 2] * m.unit, xy[o * 2 + 1] * m.unit);
      const put = (x: number, h: number, z: number, nx: number, ny: number, nz: number, k: number) => { g.pos.push(x - g.x, h, z - g.z); g.nrm.push(nx * 127, ny * 127, nz * 127, 0); g.cls.push(k); return g.pos.length / 3 - 1; };
      do {
        if (kinds[i] & 16) holes.push(flat.length / 2);
        const c = n[i];
        for (let k = 0; k < c; k++) {
          const p0 = (o + k) * 2, p1 = (o + ((k + 1) % c)) * 2, x = xy[p0] * m.unit, z = xy[p0 + 1] * m.unit, u = xy[p1] * m.unit, w = xy[p1 + 1] * m.unit, h = stone ? 1.9 : y![o + k] * 0.01, e = stone ? 1.9 : y![o + ((k + 1) % c)] * 0.01;
          flat.push(x, z); ys.push(h);
          if (kind || (seam(xy[p0], xy[p1]) && xy[p0] % 128 === 0) || (seam(xy[p0 + 1], xy[p1 + 1]) && xy[p0 + 1] % 128 === 0)) continue; // water, or the border of a square: no wall
          const l = Math.hypot(u - x, w - z) || 1, nx = -(w - z) / l, nz = (u - x) / l, q = put(x, -1.5, z, nx, 0, nz, C.WALL);
          put(u, -1.5, w, nx, 0, nz, C.WALL); put(u, e, w, nx, 0, nz, C.WALL); put(x, h, z, nx, 0, nz, C.WALL);
          g.idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
        }
        o += c; i++;
      } while (i < n.length && kinds[i] & 16);
      const k = g.pos.length / 3;
      for (let e = 0; e < ys.length; e++) put(flat[e * 2], ys[e], flat[e * 2 + 1], 0, 1, 0, stone ? C.ROCK : own);
      capIndices(flat, earcut(flat, holes), k, g.idx);
    }
  };
  lay(a.lx as Int16Array, a.ly as Int16Array, a.ln, a.lk as Uint8Array, false);
  lay(a.wx as Int16Array, null, a.wn, a.wk as Uint8Array, true);
  const walls: Float32Array[] = [];
  for (let i = 0, o = 0; i < a.wn.length; o += a.wn[i++]) if (!(a.wk[i] & 16)) walls.push(Float32Array.from({ length: a.wn[i] * 2 }, (_, k) => a.wx[o * 2 + k] * m.unit));
  const land = [...G.values()].map((g): LandGeo => ({ x: g.x, z: g.z, pos: new Float32Array(g.pos), nrm: new Int8Array(g.nrm), cls: new Uint8Array(g.cls), idx: packIndex(new Uint32Array(g.idx), g.pos.length / 3) }));
  return { near, far, land, decks: { pos: (a.dp as Float32Array).slice(), cls: (a.dk as Uint8Array).slice(), idx: (a.di as Uint32Array).slice() }, walls, cls: { near: (a.a as Uint8Array).slice(), far: (a.b as Uint8Array).slice() } };
}

/** Colours for a raster of ground classes. Roofs differ from cell to cell. `step` 2 makes one pixel of four. */
export function sheet(cls: Uint8Array, w: number, h: number, box: Sheet['box'], step: number): Sheet {
  const W = w / step, H = h / step, px = new Uint8Array(W * H * 4), R = PALETTE.map((c) => (c >> 16) & 255), G = PALETTE.map((c) => (c >> 8) & 255), B = PALETTE.map((c) => c & 255);
  for (const [k, c] of [[C.BUILDING, 0xa39c92], [C.LAKE, 0xb9b4aa], [C.RIVER, 0xa8a497]]) { R[k] = c >> 16; G[k] = (c >> 8) & 255; B[k] = c & 255; } // water is drawn by itself: its colour here must not stain the shore
  const alpha = new Uint8Array(256).fill(255);
  for (const k of [C.STREET, C.HIGHWAY, C.PARKING]) alpha[k] = ROAD;
  alpha[C.POND] = WET;
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
    let r = 0, g = 0, b = 0, q = 0;
    for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
      const at = (y * step + j) * w + x * step + i, k = cls[at], f = k === C.BUILDING ? 0.82 + 0.05 * ((((x * step + i) >> 1) * 7919 + ((y * step + j) >> 1) * 104729) >> 3 & 7) : 1;
      r += R[k] * f; g += G[k] * f; b += B[k] * f; q += alpha[k];
    }
    const n = step * step;
    px[o] = Math.min(255, r / n); px[o + 1] = Math.min(255, g / n); px[o + 2] = Math.min(255, b / n); px[o + 3] = q / n;
  }
  return { px, w: W, h: H, box, of: [w, h, step] };
}
