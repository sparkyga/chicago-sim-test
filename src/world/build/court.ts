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
 *  they lie in the court (s) and how far beside the middle, along u (t). `axis`: where the walk goes, `wide`: between the walls there. `loop`: two walks. */
export interface Court { b: number; x: number; z: number; ux: number; uz: number; nx: number; nz: number; half: number; deep: number; axis: number; wide: number; loop: boolean; ring: Float32Array; seed: number; doors: { s: number; t: number; side: number }[] }

/** Half the width of a walk. */
const PATH = 0.7, dice = (seed: number, k: number) => { let n = Math.imul(seed * 977 + k * 131 + 7, 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 15), 0x297a2d39); return ((n ^ (n >>> 14)) >>> 0) / 4294967296; };
export const courtsOf = (a: Pack['a']) => ((a as Record<string, unknown>).courts as Court[] | undefined) ?? [];
export const courtOf = (a: Pack['a'], b: number) => courtsOf(a).find((c) => c.b === b);
/** A place in a court, in metres from the middle of the chunk. */
const spot = (c: Court, s: number, t: number): [number, number] => [c.x - c.nx * s + c.ux * t, c.z - c.nz * s + c.uz * t];
/** How far the court is free to both sides of its walk, at a depth. */
export function across(c: Court, s: number, t = c.axis): [number, number] {
  const go = (d: number) => { let q = t; for (let k = 0; k < 160; k++) { const [x, z] = spot(c, s, q + d); if (!inRing(c.ring, x, z)) break; q += d; } return q; };
  return [go(-0.25), go(0.25)];
}

/** Find the courts of a chunk, give their walls the face of a front, and move the entrances into them. `keeps`: houses whose door on the street stays, because a page has seen it. */
export function openCourts(a: Pack['a'], size: number, keeps: (b: number) => boolean) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag, bseed, proof } = a, out: Court[] = []; (a as Record<string, unknown>).courts = out;
  for (let b = 0; b < (bstyle?.length ?? 0); b++) {
    if (bstyle[b] !== STYLE.COURTYARD || bflag[b] & 21 || proof[bp0[b]] >= 0) continue; // shops, what a module draws or has hung something on, and pitched roofs stay as they are
    const s = rv0[pr0[bp0[b]]], n = rv0[pr0[bp0[b]] + 1] - s, P = (i: number): [number, number] => [vxy[(s + (i % n)) * 2] * 0.01, vxy[(s + (i % n)) * 2 + 1] * 0.01];
    let best: Court | null = null, most = 0, chain = [0, 0], reach = 0;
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
        if (w < 30 && Math.abs(area) / 2 > most) { most = Math.abs(area) / 2; chain = [i + 1, k - 1]; reach = l; best = { b, x: (bx + px) / 2, z: (bz + pz) / 2, ux, uz, nx, nz, half: w / 2, deep, axis: 0, wide: w, loop: false, ring, seed: bseed[b], doors: [] }; }
        break;
      }
    }
    if (!best || most < 34 || !reach) continue;
    const c = best, mids: number[] = [], widths: number[] = [];
    for (let s = 1; s < c.deep * 0.8; s += 1) { const [t0, t1] = across(c, s, 0); mids.push((t0 + t1) / 2); widths.push(t1 - t0); }
    if (!mids.length) continue;
    c.axis = mids.sort((p, q) => p - q)[mids.length >> 1]; c.wide = Math.min(...widths); if (c.wide < 2.4) continue;
    c.loop = c.wide > 10.5 && c.deep > 14;
    // The walls. One entrance at least on each side of the court and at its end, more on long walls (see frontOf in look.ts).
    const sides: { i: number; l: number }[][] = [[], [], []];
    for (let k = 0; k < chain[1]; k++) {
      const i = s + ((chain[0] + k) % n); if (vf[i] & 8 || !(vf[i] & 3)) continue;
      const [ax, az] = P(chain[0] + k), [bx, bz] = P(chain[0] + k + 1), l = Math.hypot(bx - ax, bz - az), f = (-(bz - az) * c.nx + (bx - ax) * c.nz) / (l || 1); // does it look at the street?
      vf[i] = 2 | COURT | (c.wide < 9.5 ? TIGHT : 0); if (l > 3.2) (f > 0.7 ? sides[1] : f < -0.3 ? [] : (bx - ax) * c.nx + (bz - az) * c.nz < 0 ? sides[0] : sides[2]).push({ i, l });
    }
    let some = false;
    for (const W of sides) { W.sort((p, q) => q.l - p.l); W.forEach(({ i, l }, k) => { if (!k || l > 11) { vf[i] |= 4; some = true; } }); }
    // Floors that stand back on the roof look the same.
    for (let r = pr0[bp0[b]] + 1; r < pr0[bp0[b + 1]]; r++) for (let q = rv0[r], e = rv0[r + 1], i = q; i < e; i++) {
      const j = i + 1 < e ? i + 1 : q, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz) || 1;
      if (vf[i] & 3 && !(vf[i] & 8) && inRing(c.ring, ax + dx / 2 - (dz / l) * 0.6, az + dz / 2 + (dx / l) * 0.6)) vf[i] = 2 | COURT | TIGHT;
    }
    if (some && !keeps(b)) for (let i = s; i < s + n; i++) if (vf[i] & 4 && !(vf[i] & COURT)) vf[i] &= ~4;
    out.push(c);
    // The map has the middle of a crown, not the trunk. One that would stand on the walk moves beside it.
    if (a.tx) for (let i = 0, q = size / 65535; i < a.tx.length; i++) {
      const x = a.tx[i] * q - size / 2, z = a.ty[i] * q - size / 2; if (Math.abs(x - c.x) + Math.abs(z - c.z) > 90) continue;
      const S = -(x - c.x) * c.nx - (z - c.z) * c.nz, T = (x - c.x) * c.ux + (z - c.z) * c.uz; if (S < -9 || S > c.deep) continue;
      for (const t of c.loop && S > 2 ? lanes(c) : [c.axis]) if (Math.abs(T - t) < PATH + 0.55) { const to = c.loop && S > 2 ? c.axis + Math.sign(c.axis - t) * -(Math.abs(t - c.axis) - PATH - 0.9) : t + (T < t ? -1 : 1) * (PATH + 0.7), [X, Z] = spot(c, S, to); a.tx[i] = Math.round((X + size / 2) / q); a.ty[i] = Math.round((Z + size / 2) / q); break; }
    }
  }
}
/** An entrance: where it is, from the middle of the chunk, and which way it looks. */
export function noteDoor(c: Court, x: number, z: number, nx: number, nz: number) { const u = nx * c.ux + nz * c.uz; c.doors.push({ s: -(x - c.x) * c.nx - (z - c.z) * c.nz, t: (x - c.x) * c.ux + (z - c.z) * c.uz, side: u > 0.5 ? -1 : u < -0.5 ? 1 : 0 }); }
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

/** What a garden needs to know from yards.ts: class of the ground, whether a trunk or somebody's place is in the way, and where to write down walks and beds. Places in chunk metres. */
export interface Ground { size: number; at: (x: number, z: number) => number; soft: (c: number) => boolean; walk: (c: number) => boolean; blocked: (x: number, z: number, r: number) => boolean; walks: [number, number][][]; bed: (x: number, z: number, a: number, hd: number, ht: number) => void }

/** The walks, hedges, shrubs and lawn of a court. Gives the way from the opening to the sidewalk, or null if somebody else has been here. */
export function courtGarden(c: Court, S: Plot, G: Ground): number | null {
  const m = G.size / 2, a = Math.atan2(c.nz, -c.nx), P = (s: number, t: number): [number, number] => { const [x, z] = spot(c, s, t); return [x + m, z + m]; }, r = (k: number) => dice(c.seed, k), stone = [0xc4bdb0, 0xbdb6a8, 0xc9c1b2][c.seed % 3], tone = r(1);
  if (G.blocked(...P(2, c.axis), -1)) return null;
  let out = 0; while (out < 11 && !G.walk(G.at(...P(-out - 0.2, c.axis)))) { if (!G.soft(G.at(...P(-out - 0.2, c.axis)))) { if (out > 0.6) return null; break; } out += 0.25; }
  if (out >= 11) return null;
  /** A walk from depth s0 to s1 at t, or across from t0 to t1 at s. */
  const along = (s0: number, s1: number, t: number, w = PATH) => { S.fine = false; S.at(...P(0, t), a); S.slab(s0, s1, -w, w, 0.06, stone, K.SLAB, tone); G.walks.push([P(s0, t - w), P(s1, t - w), P(s1, t + w), P(s0, t + w)]); };
  const over = (t0: number, t1: number, s: number, w = 0.6) => { if (t1 - t0 < 0.3) return; S.fine = false; S.at(...P(s, 0), a - Math.PI / 2); S.slab(t0, t1, -w, w, 0.065, stone, K.SLAB, tone); G.walks.push([P(s - w, t0), P(s - w, t1), P(s + w, t1), P(s + w, t0)]); };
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
    if (r(4) < 0.75 && p1 - p0 > 3) { for (const t of [t0, t1]) lined(t, p0, p1, 9, low); if (t1 - t0 > 2) for (const s of [p0, p1]) if (free(s, c.axis, 0.2)) hedge([s, t0 + 0.3], [s, t1 - 0.3], low); }
    const q = (p0 + p1) / 2; if (r(5) < 0.6 && !G.blocked(...P(q, c.axis), 1.2)) {
      G.bed(...P(q, c.axis), a, 1.1, 1.1); S.fine = false; S.at(...P(q, c.axis), a); S.box(0, 0, 0, 0.6, 0.5, 0.6, 0xc0b8a6, K.PAINT); urn(S, 0, 0.5, 0, 0.34, r(6));
      for (let k = 0; k < 7; k++) { S.at(...P(q + Math.cos(k * 0.898) * 0.85, c.axis + Math.sin(k * 0.898) * 0.85), a); S.fine = true; S.bush(0, 0, 0.3, 0.42, k % 2 ? HERB.ROSE : HERB.BOX, r(20 + k)); }
    }
  }
  // Along the walls, clear of the doors.
  const kinds = [HERB.BOX, HERB.HYDRANGEA, HERB.SHRUB, HERB.HYDRANGEA], gap = 1.5 + r(8) * 0.6, room = c.loop ? 1.35 : w0 - PATH; S.fine = false;
  if (room > 1.1) for (let s = 1.2, k = 0; s < c.deep - 0.8; s += gap, k++) { const [q0, q1] = across(c, s); for (const [o, e] of [[1, q0], [-1, q1]] as const) { const t = e + o * 0.62; if (!free(s, t, 0.42) || Math.abs(t - c.axis) < PATH + 0.5) continue; const v = dice(c.seed + k * 3 + (o > 0 ? 1 : 0), 9); S.at(...P(s, t), a); S.fine = false; S.bush(0, 0, 0.42 + 0.14 * v, 0.55 + 0.4 * v, kinds[Math.floor(r(o > 0 ? 10 : 11) * 4 + (v < 0.2 ? 1 : 0)) % 4], v); if (k % 2) G.bed(...P(s, t), a, gap, 0.6); } }
  return out;
}

/** A stone vase with something green in it. */
export function urn(S: Plot, x: number, y: number, z: number, r: number, tone: number) {
  const h = [0xc8c0ae, 0xb9b2a4, 0xd2ccbd][Math.floor(tone * 3)];
  S.cyl(x, z, y, y + r * 0.35, r * 0.7, r * 0.34, 6, h, K.PAINT, false); S.cyl(x, z, y + r * 0.35, y + r * 1.5, r * 0.34, r, 6, h, K.PAINT, false); S.bush(x, z, r * 1.15, r * 1.9, HERB.POT, tone, y + r * 1.25);
}

/** Two pillars where the walk begins, `s` deep (before the wings it is below 0), with stone caps and by lot a lamp, an urn or a ball on them, now and then under an iron arch.
 *  `solid`: x, z, radius and height for whoever walks into them. */
export function pillars(c: Court, S: Plot, size: number, s: number, brick: number, tall: boolean, solid: (x: number, z: number, r: number, h: number) => void) {
  const m = size / 2, a = Math.atan2(c.nz, -c.nx), g = PATH + 0.42, e = 0.46, h = tall ? 1.55 + 0.35 * dice(c.seed, 30) : 0.95, on = dice(c.seed, 31), iron = 0x22262a, cap = 0xc4bba8;
  S.fine = false;
  for (const o of [-1, 1]) {
    const [x, z] = spot(c, s, c.axis + o * g); S.at(x + m, z + m, a); S.box(0, -0.15, 0, e, h + 0.15, e, brick, K.WALL); S.box(0, h, 0, e + 0.14, 0.1, e + 0.14, cap);
    if (on < 0.5 && tall) { S.box(0, h + 0.1, 0, 0.12, 0.1, 0.12, iron); S.box(0, h + 0.2, 0, 0.2, 0.3, 0.2, 0xffe2b0, K.LAMP); S.box(0, h + 0.5, 0, 0.28, 0.05, 0.28, iron, K.PAINT, ''); } else if (on < 0.78) urn(S, 0, h + 0.1, 0, 0.24, dice(c.seed, 32)); else S.cyl(0, 0, h + 0.1, h + 0.42, 0.17, 0.05, 6, cap);
    solid(x + m, z + m, e * 0.6, h);
  }
  if (tall && dice(c.seed, 33) < 0.28) { // an arch of flat iron from one to the other, with a lamp under it
    const [x, z] = spot(c, s, c.axis); S.at(x + m, z + m, a); const Q = [0, 1, 2, 3, 4, 5, 6].map((k): [number, number, number] => [0, h + 0.1 + Math.sin((k * Math.PI) / 6) * 0.95 + 0.35, -Math.cos((k * Math.PI) / 6) * g]);
    Q.unshift([0, h, -g]); Q.push([0, h, g]); for (let k = 0; k + 1 < Q.length; k++) S.bar(Q[k], Q[k + 1], 0.05, iron); S.box(0, h + 1.0, 0, 0.18, 0.28, 0.18, 0xffe2b0, K.LAMP, ''); S.box(0, h + 1.28, 0, 0.03, 0.12, 0.03, iron);
  }
}
/** How far a pillar stands beside the middle of the walk, for the fence that ends there. */
export const GATE = PATH + 0.42 + 0.23;
/** A place of the court in chunk metres, and how deep one of these lies in it. */
export const placeIn = (c: Court, size: number, s: number, t: number): [number, number] => { const [x, z] = spot(c, s, t); return [x + size / 2, z + size / 2]; };
export const depthOf = (c: Court, size: number, x: number, z: number) => -(x - size / 2 - c.x) * c.nx - (z - size / 2 - c.z) * c.nz;
