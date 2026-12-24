import { inRing } from './collision';
import { loadPack, type Pack } from './format';
import { HeightGrid, buildGround } from './build/ground';
import { buildFar } from './build/buildings';
import { PLAIN, buildFacades } from './build/facades';
import { cutCorners, dress, settle } from './build/look';
import { buildProps, P } from './build/props';
import { buildCars, buildTrees } from './build/plants';
import { grow } from './build/grow';
import { buildDecks } from './decks';
import { flush, land } from './landings';

/** A ring in chunk metres and what to leave out inside it: 1 trees, 2 street furniture, 4 parked cars, 8 buildings, 16 decks, 32 front doors, 64 everything on a wall. */
export interface Clearing { ring: Float32Array; what: number }
export interface NearJob { id: number; type: 'near'; url: string; size: number; /** Number of the chunk, and the file that says how its houses are dressed. */ chunk: number; looks: string; clear?: Clearing[]; /** Spots in chunk metres and the height the building there may have, 0 for none. */ cut?: number[][]; /** Spots in chunk metres in buildings that carry hand-made things (see hung.ts). */ hung?: number[][]; /** Corrected rails: points in chunk metres with height, 1 where raised, and the way to move them. */ grade?: { path: number[][]; under: number }[]; /** Benches to turn: x, z, yaw. */ face?: number[][]; /** Ends of bridges to put right, in chunk metres. */ land?: number[][] }
export interface FarJob { id: number; type: 'far'; url: string; looks: string }
export type Job = NearJob | FarJob;

const buffers = (o: unknown, out: Set<ArrayBuffer>) => {
  if (ArrayBuffer.isView(o)) out.add(o.buffer as ArrayBuffer);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) buffers(v, out);
  return out;
};

/** How the houses are dressed. Without the file they still get clothes, by lottery. */
let looks: Promise<Pack['a'] | null> | null = null;
const looksOf = (url: string) => (looks ??= loadPack(url).then((p) => p.a, (e) => { console.warn(e); looks = null; return null; }));

/** Drop trees, furniture and cars where a hand-built place stands. */
function clear(a: Record<string, any>, rings: Clearing[], size: number) {
  const q = size / 65535;
  for (const [bit, X, Z, names] of [[1, 'tx', 'ty', ['tx', 'ty', 'th', 'tr']], [2, 'px', 'py', ['px', 'py', 'pt', 'pa', 'pv']], [4, 'cx', 'cy', ['cx', 'cy', 'ca', 'cv']]] as const) {
    const R = rings.filter((c) => c.what & bit), x = a[X], z = a[Z];
    if (!R.length || !x) continue;
    const keep: number[] = [];
    for (let i = 0; i < x.length; i++) if (!R.some((c) => inRing(c.ring, x[i] * q, z[i] * q))) keep.push(i);
    if (keep.length < x.length) for (const n of names) if (a[n]) a[n] = a[n].constructor.from(keep, (i: number) => a[n][i]);
  }
  // A building whose middle is in the ring gets the flag of the custom ones, which nothing here draws or makes solid.
  // Corners are in centimetres from the middle of the chunk.
  const B = rings.filter((c) => c.what & 104), at = (bit: number, x: number, z: number) => B.some((c) => c.what & bit && inRing(c.ring, x / 100 + size / 2, z / 100 + size / 2)), bare = B.some((c) => c.what & 64);
  const hung = rings.filter((c) => c.what & 32);
  if (B.length && a.bstyle) for (let b = 0; b < a.bstyle.length; b++) {
    // A wall that a module covers becomes a party wall, on every part of the building: no windows, cornice, bay or door comes through.
    if (bare) for (let r = a.pr0[a.bp0[b]]; r < a.pr0[a.bp0[b + 1]]; r++) for (let s = a.rv0[r], e = a.rv0[r + 1], i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; if (a.vf[i] & 7 && at(64, (a.vxy[i * 2] + a.vxy[j * 2]) / 2, (a.vxy[i * 2 + 1] + a.vxy[j * 2 + 1]) / 2)) a.vf[i] &= ~7; }
    const r = a.pr0[a.bp0[b]], s = a.rv0[r], n = a.rv0[r + 1] - s;
    let x = 0, z = 0;
    for (let i = s; i < s + n; i++) {
      const j = i + 1 < s + n ? i + 1 : s;
      x += a.vxy[i * 2]; z += a.vxy[i * 2 + 1];
      if (a.vf[i] & 4 && at(32, (a.vxy[i * 2] + a.vxy[j * 2]) / 2, (a.vxy[i * 2 + 1] + a.vxy[j * 2 + 1]) / 2)) a.vf[i] &= ~4; // a wall with a front door
      if (hung.length && [0.08, 0.3, 0.5, 0.7, 0.92].some((t) => { const x = (a.vxy[i * 2] * (1 - t) + a.vxy[j * 2] * t) / 100 + size / 2, z = (a.vxy[i * 2 + 1] * (1 - t) + a.vxy[j * 2 + 1] * t) / 100 + size / 2; return hung.some((c) => inRing(c.ring, x, z)); })) a.vf[i] |= PLAIN;
    }
    if (at(8, x / n, z / n)) a.bflag[b] |= 4;
  }
}

/** Nothing may stick out of walls that another module has hung something on. */
function keepFlat(a: Record<string, any>, spots: number[][], size: number) {
  for (let b = 0; b < (a.bstyle?.length ?? 0); b++) {
    const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], ring = Float32Array.from(a.vxy.subarray(s * 2, e * 2), (v: number) => size / 2 + v * 0.01);
    if (spots.some((h) => !h[2] && inRing(ring, h[0], h[1]))) { a.bflag[b] |= 16; for (let i = a.rv0[a.pr0[a.bp0[b]]], n = a.rv0[a.pr0[a.bp0[b + 1]]]; i < n; i++) a.vf[i] |= PLAIN; continue; }
    for (let i = s; i < e; i++) { const j = i + 1 < e ? i - s + 1 : 0, k = i - s, x = (ring[k * 2] + ring[j * 2]) / 2, z = (ring[k * 2 + 1] + ring[j * 2 + 1]) / 2; if (spots.some((h) => h[2] && Math.hypot(h[0] - x, h[1] - z) < 0.3)) a.vf[i] |= PLAIN; }
  }
}

/** Drop platforms, footbridges and raised stairs, with their edges and railings. */
function clearDecks(a: Record<string, any>, rings: Clearing[], size: number) {
  const q = size / 65535, R = rings.filter((c) => c.what & 16), hit = (x: number, z: number) => R.some((c) => inRing(c.ring, x * q, z * q));
  if (!R.length || !a.di) return;
  const tri: number[] = [], xy = a.dxy;
  for (let i = 0; i < a.di.length; i += 3) { const [m, n, o] = [a.di[i], a.di[i + 1], a.di[i + 2]]; if (!hit((xy[m * 2] + xy[n * 2] + xy[o * 2]) / 3, (xy[m * 2 + 1] + xy[n * 2 + 1] + xy[o * 2 + 1]) / 3)) tri.push(m, n, o); }
  a.di = a.di.constructor.from(tri);
  for (const [X, per] of [['dkbx', { dkbx: 4, dkbz: 2 }], ['dex', { dex: 4, dez: 2, dek: 1, det: 1 }]] as const) {
    if (!a[X]) continue;
    const keep: number[] = [];
    for (let i = 0; i * 4 < a[X].length; i++) if (!hit((a[X][i * 4] + a[X][i * 4 + 2]) / 2, (a[X][i * 4 + 1] + a[X][i * 4 + 3]) / 2)) keep.push(i);
    for (const [n, k] of Object.entries(per)) a[n] = a[n].constructor.from(keep.flatMap((i) => Array.from({ length: k }, (_, e) => a[n][i * k + e])));
  }
}

/** Lower the buildings that stand on the given spots, or leave them out. */
function cutDown(a: Record<string, any>, cuts: number[][], size: number) {
  for (let b = 0; b < (a.bstyle?.length ?? 0); b++) {
    const s = a.rv0[a.pr0[a.bp0[b]]], ring = Float32Array.from(a.vxy.subarray(s * 2, a.rv0[a.pr0[a.bp0[b]] + 1] * 2), (v: number) => size / 2 + v * 0.01), on = cuts.filter((k) => inRing(ring, k[0], k[1])), c = on.find((k) => k[2] >= 0);
    if (on.some((k) => k[2] < 0)) a.bflag[b] |= 8; // no back porch
    if (!c) continue;
    if (!c[2]) { a.bflag[b] |= 4; continue; }
    for (let p = a.bp0[b], top = Math.round(c[2] * 100); p < a.bp0[b + 1]; p++, top -= 5) if (a.pz1[p] > top) { a.pz1[p] = top; a.pz0[p] = Math.min(a.pz0[p], top); a.proof[p] = -1; }
  }
}

/** Give rails that run along a path its heights, or move them sideways, and clear the ground beside rails that lie on it. */
function regrade(a: Record<string, any>, grades: NonNullable<NearJob['grade']>, size: number) {
  const near = (path: number[][], x: number, z: number, r: number) => { let b: number[] | null = null, d = r; for (const q of path) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; b = q; } } return { q: b, d }; };
  const was = new HeightGrid(a.hgt.slice()), now = new HeightGrid(a.hgt), k0 = size / 65535;
  for (const { path, under } of grades) {
    for (let i = 0; i < (a.tz?.length ?? 0); i++) {
      const { q } = a.tz[i] > under * 100 ? { q: null } : near(path, size / 2 + a.txy[i * 2] * 0.01, size / 2 + a.txy[i * 2 + 1] * 0.01, 1.6);
      if (q && q[2] === q[2]) { a.tz[i] = Math.round(q[2] * 100); a.tf[i] = (a.tf[i] & ~1) | q[3]; }
      if (q?.[4] !== undefined) { a.txy[i * 2] += Math.round(q[4] * 100); a.txy[i * 2 + 1] += Math.round(q[5] * 100); }
    }
    if (path[0][2] === path[0][2]) for (let k = 0; k < a.hgt.length; k++) { const { q, d } = near(path, (k % 129) * 2, Math.floor(k / 129) * 2, 3.1); if (q && !q[3]) { const y = Math.round((q[2] - 0.3) * 100); a.hgt[k] = d < 1.7 ? y : Math.min(a.hgt[k], y); } }
  }
  for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.COLUMN) { const x = a.px[i] * k0, z = a.py[i] * k0; a.pv[i] = Math.min(255, a.pv[i] + Math.round((was.at(x, z) - now.at(x, z)) * 10)); } // legs still reach the girders
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const j = e.data;
  try {
    const p = await loadPack(j.url, j.type === 'near' ? 1 : 4), a = p.a;
    let res: Record<string, unknown>;
    if (a.bstyle) dress(a, await looksOf(j.looks), j.type === 'near' ? j.chunk : -1);
    if (j.type === 'near') {
      if (j.clear?.length) { clear(a, j.clear, j.size); clearDecks(a, j.clear, j.size); }
      if (j.cut?.length) cutDown(a, j.cut, j.size);
      if (j.hung?.length) keepFlat(a, j.hung, j.size);
      if (j.grade?.length) regrade(a, j.grade, j.size);
      // Benches that somebody has turned: x, z, and where one looks who sits there.
      for (const [x, z, yaw] of j.face ?? []) for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.BENCH && Math.hypot((a.px[i] * j.size) / 65535 - x, (a.py[i] * j.size) / 65535 - z) < 1.2) a.pa[i] = Math.round(((yaw + Math.PI / 2) / Math.PI) * 128) & 255;
      if (j.land?.length) land(a, j.land, j.size);
      flush(a, j.size);
      if (a.bstyle) { cutCorners(a); settle(a, j.size); }
      const t0 = performance.now(), H = new HeightGrid(a.hgt as Int16Array), posts: number[] = [], steps: number[] = [], doors: number[] = [], pads: number[] = [];
      const ground = buildGround(p, j.size), facades = a.bstyle ? buildFacades(p) : null, props = buildProps(p, j.size, H, posts, steps, doors, pads);
      const trees = buildTrees(p, j.size, H, posts, steps), cars = buildCars(p, j.size, H), decks = buildDecks(p, j.size);
      const green = await grow(p, j, H, ground, trees, posts, steps, doors, pads); // before the posts are packed: sheds and grills are solid
      const keep: Record<string, unknown> = {};
      for (const k of ['cls', 'hgt', 'pl', 'vxy', 'rv0', 'pr0', 'pz0', 'pz1', 'proof', 'roof', 'bp0', 'bstyle', 'bflag', 'bbase', 'bgmed', 'px', 'py', 'pt', 'pa', 'pv', 't0', 'txy', 'tz', 'tf']) if (a[k]) keep[k] = a[k];
      res = { ground, facades, props, trees, cars, decks, keep, posts: new Float32Array(posts), steps: new Float32Array(steps), doors: new Float32Array(doors), pads: new Float32Array(pads), ms: performance.now() - t0 };
      Object.assign(res, green);
    } else {
      const t: Record<string, unknown> = {};
      if (a.tx) {
        const n = a.tx.length, pos = new Float32Array(n * 4), dat = new Float32Array(n * 3);
        // In mixed order, so that drawing only the first part of the list thins the trees evenly.
        const mix = Uint32Array.from({ length: n }, (_, i) => i);
        let q = 7;
        for (let i = n - 1; i > 0; i--) { q = (q * 16807) % 2147483647; const j = q % (i + 1), v = mix[i]; mix[i] = mix[j]; mix[j] = v; }
        for (let k = 0; k < n; k++) { const i = mix[k]; pos.set([a.tx[i] * 0.02, a.tg[i] * 0.01, a.ty[i] * 0.02, a.tc[i]], k * 4); dat.set([a.th[i] * 0.2, a.tr[i] * 0.05, 0], k * 3); }
        t.pos = pos; t.dat = dat;
      }
      res = { boxes: buildFar(p), trees: t, m: p.m };
    }
    (self as unknown as Worker).postMessage({ id: j.id, res }, [...buffers(res, new Set())]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: j.id, error: String(err instanceof Error ? err.stack : err) });
  }
};
