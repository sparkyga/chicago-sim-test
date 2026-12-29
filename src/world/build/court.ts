import { inRing } from '../collision';
import type { Pack } from '../format';
import { STYLE } from '../palette';
import { HERB, K, type Plot } from './plot';
import type { Shape } from './shape';

/** Apartment houses round a court that opens to the street, the most common large house of the North Side between 1905 and 1930. The map only has their outline, so the
 *  court is found in it. Its walls are fronts of the good brick, the entrances lie in it, one for about every six flats, and a walk leads to them from the sidewalk.
 *  Seen on photos of courts in Chicago and Evanston and from the air: narrow courts have one walk in the middle, wide ones two along the sides with a lawn between them. */

/** Bit in the wall flags (`vf`): this wall looks at a court. */
export const COURT = 16;
/** And this one has no room for bays. */
const TIGHT = 32;
export const tight = (f: number) => (f & TIGHT) > 0;

/** `x`, `z`: middle of its opening, in metres from the middle of the chunk. `ux`, `uz`: along the opening, `nx`, `nz`: out to the street. From here on places are given by how deep
 *  they lie in the court (s) and how far beside the middle, along u (t). `axis`: where the walk goes, `wide`: between the walls there. `loop`: two walks. `shut`: something stands in it, there is no way through. */
export interface Court { b: number; x: number; z: number; ux: number; uz: number; nx: number; nz: number; half: number; deep: number; axis: number; wide: number; loop: boolean; shut: boolean; ring: Float32Array; seed: number; doors: { s: number; t: number; side: number }[] }

/** Half the width of a walk. */
const PATH = 0.7, dice = (seed: number, k: number) => { let n = Math.imul(seed * 977 + k * 131 + 7, 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 15), 0x297a2d39); return ((n ^ (n >>> 14)) >>> 0) / 4294967296; };
/** This wall has the lobby of a house on stilts. */
export const LOBBY = 64;
/** A "four plus one": built by the hundred between 1960 and 1979, four floors of small flats over a low open floor with parked cars and a lobby. The records tell them by year, height and
 *  number of flats. */
function onStilts(a: Pack['a'], b: number) {
  const st = a.bstyle[b], y = a.byear?.[b] ?? 0, h = (a.pz1[a.bp0[b]] - a.bgmed[b]) / 100;
  return (st === STYLE.COURTYARD || st === STYLE.BRICK) && !(a.bflag[b] & 21) && a.proof[a.bp0[b]] < 0 && y >= 160 && y < 180 && ((a.bhome?.[b] ?? 0) & 15) >= 12 && h > 12.6 && h < 15.2;
}
export const stands = (a: Pack['a'], b: number) => !!((a as Record<string, unknown>).stilts as Set<number> | undefined)?.has(b);
export const courtsOf = (a: Pack['a']) => ((a as Record<string, unknown>).courts as Court[] | undefined) ?? [];
export const courtOf = (a: Pack['a'], b: number, x?: number, z?: number) => courtsOf(a).find((c) => c.b === b && (x === undefined || inRing(c.ring, x, z!)));
/** A place in a court, in metres from the middle of the chunk. */
const spot = (c: Court, s: number, t: number): [number, number] => [c.x - c.nx * s + c.ux * t, c.z - c.nz * s + c.uz * t];
/** How far the court is free to both sides of its walk, at a depth. */
export function across(c: Court, s: number, t = c.axis): [number, number] {
  const go = (d: number) => { let q = t; for (let k = 0; k < 160; k++) { const [x, z] = spot(c, s, q + d); if (!inRing(c.ring, x, z)) break; q += d; } return q; };
  return [go(-0.25), go(0.25)];
}

/** Find the courts of a chunk, give their walls the face of a front, and move the entrances into them. `paged`: 0 without a page, 1 with one, 2 if it has seen the door on the street, which then stays. */
export function openCourts(a: Pack['a'], size: number, paged: (b: number) => number, told: (b: number) => boolean) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag, bseed, proof } = a, out: Court[] = [], stilts = new Set<number>(); Object.assign(a, { courts: out, stilts });
  for (let b = 0; b < (bstyle?.length ?? 0); b++) {
    if (paged(b) < 2 && onStilts(a, b) && !told(b)) { stilts.add(b); for (let i = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; i < e; i++) if ((vf[i] & 7) === 6) vf[i] = 2 | LOBBY; continue; }
    if (bstyle[b] !== STYLE.COURTYARD || bflag[b] & 21 || proof[bp0[b]] >= 0) continue; // shops, what a module draws or has hung something on, and pitched roofs stay as they are
    const s = rv0[pr0[bp0[b]]], n = rv0[pr0[bp0[b]] + 1] - s, P = (i: number): [number, number] => [vxy[(s + (i % n)) * 2] * 0.01, vxy[(s + (i % n)) * 2 + 1] * 0.01];
    const found: { c: Court; area: number; from: number; len: number }[] = [];
    for (let i = 0; i < n; i++) { // from the end of one wing along the walls to the next one that looks the same way
      if ((vf[s + i] & 11) !== 2) continue;
      const [ax, az] = P(i), [bx, bz] = P(i + 1), l = Math.hypot(bx - ax, bz - az); if (l < 2.5) continue;
      const ux = (bx - ax) / l, uz = (bz - az) / l, nx = -uz, nz = ux; let deep = 0;
      for (let k = 2; k < n - 1; k++) {
        const [px, pz] = P(i + k), [qx, qz] = P(i + k + 1), w = (px - bx) * ux + (pz - bz) * uz, d = (px - bx) * nx + (pz - bz) * nz, m = Math.hypot(qx - px, qz - pz); if (d > 1.5) break;
        deep = Math.max(deep, -d);
        if (m < 2.5 || ((qx - px) * ux + (qz - pz) * uz) / m < 0.98 || Math.abs(d) > 1.5 || w < 3 || deep < 7) continue;
        const ring = new Float32Array(k * 2); let area = 0;
        for (let q = 0; q < k; q++) { const [x, z] = P(i + 1 + q); ring[q * 2] = x; ring[q * 2 + 1] = z; }
        for (let q = 0, o = k - 1; q < k; o = q++) area += ring[o * 2] * ring[q * 2 + 1] - ring[q * 2] * ring[o * 2 + 1];
        if (w < 30 && Math.abs(area) > 68) found.push({ c: { b, x: (bx + px) / 2, z: (bz + pz) / 2, ux, uz, nx, nz, half: w / 2, deep, axis: 0, wide: w, loop: false, shut: false, ring, seed: bseed[b] + i, doors: [] }, area: Math.abs(area) / 2, from: i + 1, len: k - 1 });
        break;
      }
    }
    // A long house may have several, side by side or on two streets. What two of them claim belongs to the larger one.
    const mine = new Set<number>(); let some = false;
    for (const { c, from, len } of found.sort((p, q) => q.area - p.area)) {
      const walls = Array.from({ length: len }, (_, k) => (from + k) % n); if (walls.some((i) => mine.has(i))) continue;
      const mids: number[] = [], widths: number[] = [];
      for (let s = 1; s < c.deep * 0.8; s += 1) { const [t0, t1] = across(c, s, 0); mids.push((t0 + t1) / 2); widths.push(t1 - t0); }
      if (!mids.length) continue;
      c.axis = mids.sort((p, q) => p - q)[mids.length >> 1]; c.wide = Math.min(...widths); if (c.wide < 2.4) continue;
      for (const i of walls) mine.add(i);
      c.loop = c.wide > 10.5 && c.deep > 14; c.shut = !aside(a, c);
      // The walls. One entrance at least on each side of the court and at its end, more on long walls (see frontOf in look.ts).
      const sides: { i: number; l: number }[][] = [[], [], []];
      for (const k of walls) {
        const i = s + k; if (vf[i] & 8 || !(vf[i] & 3)) continue;
        const [ax, az] = P(k), [bx, bz] = P(k + 1), l = Math.hypot(bx - ax, bz - az), f = (-(bz - az) * c.nx + (bx - ax) * c.nz) / (l || 1); // does it look at the street?
        vf[i] = 2 | COURT | (c.wide < 9.5 ? TIGHT : 0); if (l > 3.2) (f > 0.7 ? sides[1] : f < -0.3 ? [] : (bx - ax) * c.nx + (bz - az) * c.nz < 0 ? sides[0] : sides[2]).push({ i, l });
      }
      for (const W of sides) { W.sort((p, q) => q.l - p.l); W.forEach(({ i, l }, k) => { if (!k || l > 11) { vf[i] |= 4; some = true; } }); }
      out.push(c); plantAside(a, c, size);
    }
    if (some && paged(b) < 2) for (let i = 0; i < n; i++) { const [ax, az] = P(i), [bx, bz] = P(i + 1); if (vf[s + i] & 4 && !(vf[s + i] & COURT) && Math.hypot(bx - ax, bz - az) < 16) vf[s + i] &= ~4; } // the end of a wing has none, a long front keeps its own
    // Floors that stand back on the roof look the same.
    for (let r = pr0[bp0[b]] + 1; r < pr0[bp0[b + 1]]; r++) for (let q = rv0[r], e = rv0[r + 1], i = q; i < e; i++) {
      const j = i + 1 < e ? i + 1 : q, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz) || 1;
      if (vf[i] & 3 && !(vf[i] & 8) && out.some((c) => c.b === b && inRing(c.ring, ax + dx / 2 - (dz / l) * 0.6, az + dz / 2 + (dx / l) * 0.6))) vf[i] = 2 | COURT | TIGHT;
    }
  }
}
/** Something else that stands in the court, such as a shed: the walk goes round it. False if there is no way. */
function aside(a: Pack['a'], c: Court): boolean {
  const { bp0, pr0, rv0, vxy, bstyle } = a, rings: Float32Array[] = [];
  for (let b = 0; b < bstyle.length; b++) {
    if (b === c.b) continue; const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; if (Math.abs(vxy[s * 2] * 0.01 - c.x) + Math.abs(vxy[s * 2 + 1] * 0.01 - c.z) > 90) continue;
    const r = Float32Array.from(vxy.subarray(s * 2, e * 2), (v) => v * 0.01); for (let i = 0; i < r.length; i += 2) if (inRing(c.ring, r[i], r[i + 1])) { rings.push(r); break; }
  }
  if (!rings.length) return true;
  c.loop = false; const most = c.wide / 2 - 1.2, was = c.axis;
  for (let o = 0; o <= most; o += 0.5) for (const t of o ? [was - o, was + o] : [was]) { let ok = true; for (let s = -2; ok && s < c.deep; s += 0.5) for (const e of [-1, 0, 1]) { const [x, z] = spot(c, s, t + e); if (rings.some((r) => inRing(r, x, z))) ok = false; } if (ok) { c.axis = t; return true; } }
  return false;
}
/** The map has the middle of a crown, not the trunk. One that would stand on the walk moves beside it. */
function plantAside(a: Pack['a'], c: Court, size: number) {
  if (!a.tx || c.shut) return;
  for (let i = 0, q = size / 65535; i < a.tx.length; i++) {
    const x = a.tx[i] * q - size / 2, z = a.ty[i] * q - size / 2; if (Math.abs(x - c.x) + Math.abs(z - c.z) > 90) continue;
    const S = -(x - c.x) * c.nx - (z - c.z) * c.nz, T = (x - c.x) * c.ux + (z - c.z) * c.uz; if (S < -9 || S > c.deep) continue;
    for (const t of c.loop && S > 2 ? lanes(c) : [c.axis]) if (Math.abs(T - t) < PATH + 0.55) { const to = c.loop && S > 2 ? t + Math.sign(c.axis - t) * (PATH + 0.9) : t + (T < t ? -1 : 1) * (PATH + 0.7), [X, Z] = spot(c, S, to); a.tx[i] = Math.max(0, Math.min(65535, Math.round((X + size / 2) / q))); a.ty[i] = Math.max(0, Math.min(65535, Math.round((Z + size / 2) / q))); break; }
  }
}
/** An entrance: where it is, from the middle of the chunk, and which way it looks. */
export function noteDoor(c: Court | undefined, x: number, z: number, nx: number, nz: number) { if (!c) return; const u = nx * c.ux + nz * c.uz; c.doors.push({ s: -(x - c.x) * c.nx - (z - c.z) * c.nz, t: (x - c.x) * c.ux + (z - c.z) * c.uz, side: u > 0.5 ? -1 : u < -0.5 ? 1 : 0 }); }
/** Where the two walks of a wide court run. */
const lanes = (c: Court) => [c.axis - c.wide / 2 + 2.3, c.axis + c.wide / 2 - 2.3];

/** Stone around an entrance in the court, standing out a little: two flat pillars, a beam over them, and by lot a gable, a parapet with a stone urn or nothing on it. `y`: ground,
 *  `top`: over the opening. The frame of S is that of the door. */
export function surround(S: Shape, seed: number, top: number, stone: number, STONE: number) {
  const how = Math.floor(dice(seed, 7) * 4), w = 1.62, d = 0.16, h = top + 0.62;
  for (const o of [1, -1]) S.box(d / 2, (top + 0.12) / 2, o * (w - 0.16), d, top + 0.12, 0.34, stone, STONE, 'bkt');
  S.box(d / 2 + 0.05, top + 0.37, 0, d + 0.1, 0.5, w * 2 + 0.16, stone, STONE, 'k');
  if (how === 0) { const y = h, A = [d + 0.06, y, w], B = [d + 0.06, y, -w], T = [d + 0.06, y + 0.85, 0]; S.quad(A, B, T, T, stone, STONE); S.quad([0, y, w], A, T, [0, y + 0.85, 0], stone); S.quad(B, [0, y, -w], [0, y + 0.85, 0], T, stone); }
  else if (how === 1) { S.box(0.09, h + 0.3, 0, 0.18, 0.6, 1.5, stone, STONE, 'bk'); for (const o of [1, -1]) S.quad([0.18, h, o * 0.75], [0.18, h, o * w], [0.18, h + 0.55, o * 0.75], [0.18, h + 0.55, o * 0.75], stone, STONE, true); }
  else if (how === 2) for (const o of [1, -1]) { S.box(0.13, h + 0.12, o * (w - 0.16), 0.26, 0.24, 0.3, stone, 0, 'bk'); S.box(0.13, h + 0.42, o * (w - 0.16), 0.22, 0.36, 0.22, stone, 0, 'bk'); }
}

/** Tiles along the edge of a flat roof, green or red, as on many houses of the twenties: a small slope before the parapet from u0 to u1, or round a bay that ends under it. S stands at the
 *  beginning of the wall, u runs to the left of its heading. `y`: top of the parapet. */
export function tiles(S: Shape, L: number, bays: { u: number; w: number; d: number; kind: number }[], y: number, seed: number, stone: number, TILE: number) {
  const col = dice(seed, 62) < 0.62 ? [0x47705a, 0x3f6650, 0x58785e][seed % 3] : [0x9a4e38, 0x8a4431, 0xa65f45][seed % 3], y0 = y - 0.52, yl = y - 0.98, y1 = y - 0.03, D = 0.72, cuts = bays.filter((q) => q.kind < 3).sort((p, q) => p.u - q.u); let from = 0.12;
  const run = (u: number, v: number) => { if (v - u < 0.5) return; S.quad([D, yl, -u], [D, yl, -v], [0.02, y1, -v], [0.02, y1, -u], col, TILE); S.quad([0, yl - 0.06, -u], [0, yl - 0.06, -v], [D, yl, -v], [D, yl, -u], stone);
    for (const w of [u, v]) if (w < 0.2 || w > L - 0.2) S.box(D / 2 + 0.03, (yl + y) / 2 + 0.1, -w, D + 0.06, y - yl + 0.5, 0.34, stone, 0, 'k'); }; // at the ends of the wall stone that rises a little over the edge
  for (const { u, w, d, kind } of cuts) {
    const a = u - w / 2 - 0.12, b = u + w / 2 + 0.12, e = kind === 2 ? 0.05 : Math.min(0.85, w * 0.28), o = d + 0.24, F = [[0, y0, -a], [o, y0, -(a + e)], [o, y0, -(b - e)], [0, y0, -b]], P = [0.02, y1, -(a + e + 0.3)], Q = [0.02, y1, -(b - e - 0.3)];
    run(from, a); from = b; S.quad(F[1], F[2], Q, P, col, TILE); S.quad(F[0], F[1], P, P, col, TILE); S.quad(F[2], F[3], Q, Q, col, TILE); S.quad(F[3], F[2], F[1], F[0], stone);
  }
  run(from, L - 0.12);
}

/** The low floor of a house on stilts, seen from outside: dark bays between pillars, with a grille before some. At `lobby` metres along the wall there is glass with a door in it, lit at night,
 *  under a thin slab, and a panel of rough stone beside it. The frame of S stands at the beginning of the wall, u runs to the left. Codes: bars, stone, glass with light behind it. */
export function undercroft(S: Shape, L: number, high: number, seed: number, lobby: number, [BARS, STONE, LIT]: number[]) {
  const face = (u: number, v: number, y0: number, y1: number, d: number, c: number, code = 0, both = false) => S.quad([d, y0, -u], [d, y0, -v], [d, y1, -v], [d, y1, -u], c, code, both), n = Math.max(1, Math.round(L / 5.4)), w = L / n, grille = dice(seed, 71) < 0.55, top = high - 0.22;
  /** What one makes out in there: the floor in the light from outside, the ceiling with a tube, a pillar, the tails of the cars. Flat, but no black hole. */
  const inside = (u: number, v: number, k: number) => {
    face(u, v, 0.42, top, 0.025, 0x2b2e2f); face(u, v, 0.42, 0.58, 0.028, 0x3d3d3b); face(u, v, top - 0.2, top, 0.028, 0x343533); if (v - u < 2.4) return;
    const d = (q: number) => dice(seed + k * 7, 80 + q), m = (u + v) / 2; face(m - 0.6, m + 0.6, top - 0.26, top - 0.21, 0.032, 0xdfe6d4, 1); face(m - 0.12, m + 0.12, 0.5, top - 0.2, 0.03, 0x33342f);
    for (const o of [-1, 1]) if (v - u > 4.2 && d(o + 1) < 0.72) { // from behind: the body, the window over it, two lamps
      const c = m + o * ((v - u) / 4 + 0.05), t = [0x54575a, 0x3a2726, 0x27303b, 0x686863, 0x2b2d2f, 0x44443c][Math.floor(d(o + 5) * 6)];
      face(c - 0.86, c + 0.86, 0.5, 1.02, 0.034, t); face(c - 0.68, c + 0.68, 1.02, 1.42, 0.034, t); face(c - 0.58, c + 0.58, 1.06, 1.35, 0.038, 0x101315); for (const q of [-0.72, 0.72]) face(c + q - 0.11, c + q + 0.11, 0.8, 0.94, 0.038, 0x5e1a17);
    }
  };
  for (let k = 0; k < n; k++) { const u = k * w + 0.34, v = (k + 1) * w - 0.34; if (lobby >= 0 && v > lobby - 2.9 && u < lobby + 2.9 || v - u < 1) continue; inside(u, v, k); if (grille) face(u, v, 0.42, top, 0.06, 0x3a3d3f, BARS, true); }
  if (lobby < 0) return;
  const metal = [0xa9acad, 0x55504a, 0x2c2e30][seed % 3], l = lobby, side = seed & 1 ? 1 : -1, rough = [0xb9ad98, 0x9a9186, 0xc9c2b2][seed % 3 === 0 ? 2 : seed % 2];
  face(l - 1.7, l + 1.7, 0.02, top, 0.03, 0x1b2226, LIT); for (const u of [-1.7, -0.52, 0.52, 1.7]) face(l + u - 0.035, l + u + 0.035, 0.02, top, 0.05, metal); for (const y of [0.02, top - 0.07]) face(l - 1.7, l + 1.7, y, y + 0.07, 0.05, metal); face(l - 0.52, l + 0.52, 2.02, 2.08, 0.05, metal); face(l + 0.34, l + 0.4, 0.9, 1.25, 0.07, metal);
  const A = side > 0 ? [l + 1.74, l + 2.86] : [l - 2.86, l - 1.74]; S.box(0.09, high / 2 - 0.1, -(A[0] + A[1]) / 2, 0.18, high + 0.2, 1.12, rough, STONE, 'kb');
  S.box(0.95, high + 0.02, -l, 1.9, 0.16, 4.2, 0xd9d6cd, 0, 'k'); for (const o of [-1.9, 1.9]) S.box(1.75, high / 2, -(l + o), 0.07, high, 0.07, metal, 0, 'tb');
}

/** What a garden needs to know from yards.ts: class of the ground, whether a trunk or somebody's place is in the way, and where to write down walks and beds. Places in chunk metres. */
export interface Ground { size: number; at: (x: number, z: number) => number; soft: (c: number) => boolean; walk: (c: number) => boolean; blocked: (x: number, z: number, r: number) => boolean; walks: [number, number][][]; bed: (x: number, z: number, a: number, hd: number, ht: number) => void }

/** The walks, hedges, shrubs and lawn of a court. Gives the way from the opening to the sidewalk, or null if somebody else has been here. */
export function courtGarden(c: Court, S: Plot, G: Ground): number | null {
  const m = G.size / 2, a = Math.atan2(c.nz, -c.nx), P = (s: number, t: number): [number, number] => { const [x, z] = spot(c, s, t); return [x + m, z + m]; }, r = (k: number) => dice(c.seed, k), stone = [0xc4bdb0, 0xbdb6a8, 0xc9c1b2][c.seed % 3], tone = r(1);
  if (c.shut || G.blocked(...P(2, c.axis), -1)) return null;
  const known = (s: number, t: number) => G.at(...P(s, t)) !== -1; let hard = 0; for (let s = 1; s < c.deep - 1; s++) if (known(s, c.axis) && !G.soft(G.at(...P(s, c.axis)))) hard++;
  if (hard > c.deep * 0.5) return null; // paved from wall to wall, a drive or a path of the map
  let out = 0; for (let k = 0; out < 11 && !G.walk((k = G.at(...P(-out - 0.2, c.axis)))); out += 0.25) if (!G.soft(k)) { if (out > 0.6 && k !== -1) return null; break; } // beyond the edge of the block nothing is known
  if (out >= 11) return null;
  /** A walk from depth s0 to s1 at t, or across from t0 to t1 at s. */
  const along = (s0: number, s1: number, t: number, w = PATH) => { while (s0 < s1 && !(known(s0, t - w) && known(s0, t + w))) s0 += 0.5; while (s1 > s0 && !(known(s1, t - w) && known(s1, t + w))) s1 -= 0.5; if (s1 - s0 < 0.5) return; S.fine = false; S.at(...P(0, t), a); S.slab(s0, s1, -w, w, 0.04, stone, K.SLAB, tone); G.walks.push([P(s0, t - w), P(s1, t - w), P(s1, t + w), P(s0, t + w)]); };
  const over = (t0: number, t1: number, s: number, w = 0.6) => { if (t1 - t0 < 0.3 || ![s - w, s + w].every((q) => known(q, t0) && known(q, t1))) return; S.fine = false; S.at(...P(s, 0), a - Math.PI / 2); S.slab(t0, t1, -w, w, 0.045, stone, K.SLAB, tone); G.walks.push([P(s - w, t0), P(s - w, t1), P(s + w, t1), P(s + w, t0)]); };
  const [l0, l1] = lanes(c), back = c.doors.filter((d) => !d.side), last = Math.max(0, ...c.doors.map((d) => d.s)), wall = (t: number) => { let s = 1; while (s < c.deep + 1) { const [x, z] = spot(c, s, t); if (!inRing(c.ring, x, z)) break; s += 0.25; } return s - 0.25; };
  const end = back.length ? wall(c.axis) : Math.min(last + 0.6, wall(c.axis)), free = (s: number, t: number, q: number) => { const [x, z] = spot(c, s, t); return inRing(c.ring, x, z) && G.soft(G.at(...P(s, t))) && !G.blocked(...P(s, t), q) && c.doors.every((d) => (d.side ? Math.abs(d.s - s) : Math.abs(d.t - t)) > 1.15 + q || (d.side ? (t - c.axis) * d.side < 0 : d.s - s > 3.5)); };
  const herb = [HERB.BOX, HERB.BOX, HERB.SHRUB][Math.floor(r(2) * 3)], hedge = (A: [number, number], B: [number, number], h: number) => { S.fine = false; S.hedge([P(...A), P(...B)], 0.42, h, herb, tone); };
  /** A hedge beside a walk, open where a way to a door crosses it. */
  const lined = (t: number, s0: number, s1: number, side: number, h: number) => {
    const cuts = c.doors.filter((d) => d.side === side && d.s > s0 - 1 && d.s < s1 + 1).map((d) => d.s).sort((p, q) => p - q); let from = s0;
    for (const s of [...cuts, s1 + 0.95]) { const to = s - 0.95; for (let p = from, q = from; p < to; p = q + 0.6) { q = p; while (q < to && free(q, t, 0.1)) q += 0.4; if (q - p > 1.2) hedge([p, t], [Math.min(q, to), t], h); if (q === p) q += 0.2; } from = s + 0.95; }
  };
  const w0 = c.wide / 2, low = 0.42 + 0.2 * r(3);
  if (!c.loop) {
    along(-out - 0.1, end, c.axis, c.wide < 4.5 ? 0.62 : PATH);
    for (const d of c.doors) if (d.side) d.side < 0 ? over(d.t + 0.1, c.axis - PATH + 0.02, d.s) : over(c.axis + PATH - 0.02, d.t - 0.1, d.s); else if (Math.abs(d.t - c.axis) > 0.7) over(Math.min(d.t, c.axis), Math.max(d.t, c.axis), Math.max(1, end - 0.8));
    if (w0 > 2.6 && r(4) < 0.72) for (const o of [-1, 1]) lined(c.axis + o * (PATH + 0.38), 0.9, end - 1.2, o, low);
  } else {
    const s0 = 2.4, s1 = Math.max(s0 + 6, Math.min(end, wall(c.axis)) - 1.9);
    along(-out - 0.1, s0 + 0.6, c.axis, 0.85); over(l0 - PATH, l1 + PATH, s0, 0.7); over(l0 - PATH, l1 + PATH, s1, 0.7); along(s0 + 0.6, s1 - 0.6, l0); along(s0 + 0.6, s1 - 0.6, l1);
    for (const d of c.doors) if (d.side < 0) over(d.t + 0.1, l0 - PATH + 0.02, d.s); else if (d.side > 0) over(l1 + PATH - 0.02, d.t - 0.1, d.s); else along(s1 + 0.6, wall(d.t), d.t);
    // The lawn between them: a hedge around it, and in the middle a round bed with an urn, or nothing where trees stand.
    const t0 = l0 + PATH + 0.45, t1 = l1 - PATH - 0.45, p0 = s0 + 1.2, p1 = s1 - 1.2;
    if (r(4) < 0.8 && p1 - p0 > 3) { for (const t of [t0, t1]) lined(t, p0, p1, 9, low); if (t1 - t0 > 2) for (const s of [p0, p1]) if (free(s, c.axis, 0.2)) hedge([s, t0 + 0.3], [s, t1 - 0.3], low); }
    const q = (p0 + p1) / 2; if ((r(5) < 0.6 || r(4) >= 0.8) && known(q, c.axis) && !G.blocked(...P(q, c.axis), 1.2)) {
      G.bed(...P(q, c.axis), a, 1.1, 1.1); S.fine = false; S.at(...P(q, c.axis), a); if (r(12) < 0.35) { S.cyl(0, 0, -0.1, 0.46, 1.3, 1.3, 10, 0xbcb4a4, K.PAINT, false); S.cyl(0, 0, 0.3, 0.46, 1.12, 1.3, 10, 0xc6beae, K.PAINT, false); S.cyl(0, 0, 0.2, 0.34, 1.2, 1.18, 10, 0x4a3a2c); } // the basin of a fountain that is a flower bed now
      S.box(0, 0, 0, 0.6, 0.5, 0.6, 0xc0b8a6, K.PAINT); urn(S, 0, 0.5, 0, 0.34, r(6));
      for (let k = 0; k < 7; k++) { S.at(...P(q + Math.cos(k * 0.898) * 0.85, c.axis + Math.sin(k * 0.898) * 0.85), a); S.fine = true; S.bush(0, 0, 0.3, 0.42, k % 2 ? HERB.ROSE : HERB.BOX, r(20 + k), r(12) < 0.35 ? 0.3 : 0); }
    }
  }
  // Along the walls, clear of the doors.
  const kinds = [HERB.BOX, HERB.HYDRANGEA, HERB.SHRUB, HERB.HYDRANGEA], gap = 1.5 + r(8) * 0.6, room = c.loop ? 1.35 : w0 - PATH - (c.wide < 9.5 ? 0 : 0.85); S.fine = false;
  if (room > 1.1) for (let s = 1.2, k = 0; s < c.deep - 0.8; s += gap, k++) { const [q0, q1] = across(c, s); for (const [o, e] of [[1, q0], [-1, q1]] as const) { const t = e + o * (c.wide < 9.5 ? 0.62 : 1.42); if (!free(s, t, 0.42) || Math.abs(t - c.axis) < PATH + 0.5) continue; const v = dice(c.seed + k * 3 + (o > 0 ? 1 : 0), 9); S.at(...P(s, t), a); S.fine = false; S.bush(0, 0, 0.42 + 0.14 * v, 0.55 + 0.4 * v, kinds[Math.floor(r(o > 0 ? 10 : 11) * 4 + (v < 0.2 ? 1 : 0)) % 4], v); if (k % 2) G.bed(...P(s, t), a, gap, 0.6); } }
  return out;
}

/** A stone vase with something green in it. */
export function urn(S: Plot, x: number, y: number, z: number, r: number, tone: number) {
  const h = [0xc8c0ae, 0xb9b2a4, 0xd2ccbd][Math.floor(tone * 3)];
  S.cyl(x, z, y, y + r * 0.35, r * 0.7, r * 0.34, 6, h, K.PAINT, false); S.cyl(x, z, y + r * 0.35, y + r * 1.5, r * 0.34, r, 6, h, K.PAINT, false); S.bush(x, z, r * 1.15, r * 1.9, HERB.POT, tone, y + r * 1.25);
}

/** A lantern of iron and glass, 0.45 m high, on the frame of S. */
function lamp(S: Plot, y: number) { const iron = 0x22262a; S.box(0, y, 0, 0.14, 0.06, 0.14, iron); S.box(0, y + 0.06, 0, 0.15, 0.25, 0.15, 0xc99a5a, K.LAMP, 'tb'); S.box(0, y + 0.06, 0, 0.17, 0.25, 0.02, iron, K.PAINT, 'tb'); S.box(0, y + 0.06, 0, 0.02, 0.25, 0.17, iron, K.PAINT, 'tb'); S.cyl(0, 0, y + 0.31, y + 0.42, 0.16, 0.02, 4, iron, K.PAINT, false); }
/** Two pillars where the walk begins, `s` deep (before the wings it is below 0), with stone caps and by lot a lamp, an urn or a ball on them, now and then under an iron arch.
 *  `solid`: x, z, radius and height for whoever walks into them. */
export function pillars(c: Court, S: Plot, size: number, s: number, brick: number, tall: boolean, solid: (x: number, z: number, r: number, h: number) => void) {
  const m = size / 2, a = Math.atan2(c.nz, -c.nx), g = PATH + 0.42, e = 0.46, h = tall ? 1.55 + 0.35 * dice(c.seed, 30) : 0.95, on = dice(c.seed, 31), iron = 0x22262a, cap = 0xc4bba8;
  S.fine = false;
  for (const o of [-1, 1]) {
    const [x, z] = spot(c, s, c.axis + o * g); S.at(x + m, z + m, a); S.box(0, -0.15, 0, e, h + 0.15, e, brick, K.WALL); S.box(0, h, 0, e + 0.14, 0.1, e + 0.14, cap);
    if (on < 0.5 && tall) { lamp(S, h + 0.1); } else if (on < 0.78) urn(S, 0, h + 0.1, 0, 0.24, dice(c.seed, 32)); else S.cyl(0, 0, h + 0.1, h + 0.42, 0.17, 0.05, 6, cap);
    solid(x + m, z + m, e * 0.6, h);
  }
  if (tall && dice(c.seed, 33) < 0.28) { // an arch of flat iron from one to the other, with a lamp under it
    const [x, z] = spot(c, s, c.axis); S.at(x + m, z + m, a); const Q = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k): [number, number, number] => [0, h + 0.45 + Math.sin((k * Math.PI) / 8) * 0.95, -Math.cos((k * Math.PI) / 8) * g]);
    Q.unshift([0, h, -g]); Q.push([0, h, g]); for (let k = 0; k + 1 < Q.length; k++) S.bar(Q[k], Q[k + 1], 0.035, iron); lamp(S, h + 0.98);
  }
}
/** How far a pillar stands beside the middle of the walk, for the fence that ends there. */
export const GATE = PATH + 0.42 + 0.23;
/** A place of the court in chunk metres, and how deep one of these lies in it. */
export const placeIn = (c: Court, size: number, s: number, t: number): [number, number] => { const [x, z] = spot(c, s, t); return [x + size / 2, z + size / 2]; };
export const depthOf = (c: Court, size: number, x: number, z: number) => -(x - size / 2 - c.x) * c.nx - (z - size / 2 - c.z) * c.nz;
