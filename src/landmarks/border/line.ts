import type { Atlas } from '../../game/atlas';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import { MAIN, type Net } from '../street/net';

/** Fences and barricades stand this many metres outside the line around the map: just past the far sidewalk of the last street. */
export const OUT = 4;

/** One straight side of the outline, walked with the city on the left or right as it comes. `n` points out of the map. */
export interface Side { x: number; z: number; ux: number; uz: number; nx: number; nz: number; l: number }
export type Way = 'street' | 'alley' | 'fast' | 'rail' | 'river' | 'trail';
/** Where something leads out of the map. */
export interface Opening {
  way: Way; side: Side;
  /** From and to, in metres along the side, and the middle at `OUT` metres outside. */
  s0: number; s1: number; x: number; z: number;
  /** Name of the street, or ''. */
  name: string;
  /** How far the street drifts along the side for each metre outward: 0 when it crosses at a right angle. */
  skew: number;
  /** Cars go on driving through. */
  open: boolean;
  /** Counts openings of the same way, all around the map. */
  i: number;
}
/** A piece of the line that is built in one go. */
export interface Stretch { side: Side; s0: number; s1: number; x: number; z: number; list: Opening[] }

const ROAD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]), RAIL = new Set<number>([C.BALLAST, C.TIES, C.PLATFORM]);
const wayOf = (c: number): Way | null => (ROAD.has(c) ? 'street' : c === C.HIGHWAY ? 'fast' : c === C.ALLEY ? 'alley' : c === C.RIVER ? 'river' : c === C.TRAIL ? 'trail' : RAIL.has(c) ? 'rail' : null);
export const point = (S: Side, s: number, d = OUT): [number, number] => [S.x + S.ux * s + S.nx * d, S.z + S.uz * s + S.nz * d];

/** The sides of the outline. */
export function sides(W: World): Side[] {
  const p = W.play, out: Side[] = [];
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const l = Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]), ux = (p[i] - p[j]) / l, uz = (p[i + 1] - p[j + 1]) / l, k = W.inPlay(p[j] + (ux * l) / 2 + uz, p[j + 1] + (uz * l) / 2 - ux) ? -1 : 1;
    out.push({ x: p[j], z: p[j + 1], ux, uz, nx: uz * k, nz: -ux * k, l });
  }
  return out;
}

/** Walk along the line over land and note everything that leads out, from the map's own data: it stays right when the map is rebuilt. */
export function survey(W: World, A: Atlas): { openings: Opening[]; stretches: Stretch[] } {
  const openings: Opening[] = [], stretches: Stretch[] = [], count = new Map<Way, number>();
  for (const S of sides(W)) {
    const n = Math.floor(S.l), at = (s: number, d = OUT) => { const [x, z] = point(S, s, d); return W.classAt(x, z); }, cls = Array.from({ length: n }, (_, s) => at(s + 0.5));
    // What the street looks like a little farther out counts too: a crosswalk or a strip of a median is no reason to split it.
    const way = cls.map((c, s) => wayOf(c) ?? (wayOf(at(s + 0.5, OUT + 2)) && wayOf(at(s + 0.5, OUT - 2)) ? wayOf(at(s + 0.5, OUT + 2)) : null)), list: Opening[] = [];
    for (let s = 0; s < n;) {
      const w = way[s];
      if (!w) { s++; continue; }
      let e = s + 1;
      while (e < n && (way[e] === w || way[e + 1] === w || way[e + 2] === w || way[e + 3] === w || (w === 'street' && way[e + 4] === w))) e++;
      const wide = e - s, [x, z] = point(S, (s + e) / 2);
      if (wide >= (w === 'street' ? 5 : w === 'river' ? 8 : 3) || w === 'trail') {
        const o: Opening = { way: w, side: S, s0: s, s1: e, x, z, name: '', skew: 0, open: w === 'fast' || w === 'rail' || w === 'river', i: 0 };
        name(o, A);
        if (w === 'trail' && !/Trail/.test(o.name)) { s = e; continue; } // a painted lane at the side of a street
        // A piece of the last street itself, where the line touches its kerb, leads nowhere.
        if (w !== 'street' || wide < 45) { o.i = count.get(w) ?? 0; count.set(w, o.i + 1); list.push(o); }
      }
      s = e;
    }
    openings.push(...list);
    // Pieces of about 110 m, never cut through an opening, and none out on the lake.
    for (let a = 0; a < n;) {
      let b = Math.min(n, a + 110);
      for (const o of list) if (o.s0 - 4 < b && o.s1 + 4 > b) b = Math.min(n, Math.ceil(o.s1 + 5));
      if (n - b < 30) b = n;
      let wet = true;
      for (let s = a; s < b && wet; s += 3) wet = cls[s] === C.LAKE || cls[s] === C.NONE;
      if (!wet) { const [x, z] = point(S, (a + b) / 2); stretches.push({ side: S, s0: a, s1: b, x, z, list: list.filter((o) => o.s0 >= a - 5 && o.s1 <= b + 5) }); }
      a = b;
    }
  }
  return { openings, stretches };
}

/** Name and direction of the mapped street that goes through an opening. */
function name(o: Opening, A: Atlas) {
  const { side: S } = o;
  let best = 14;
  for (const l of A.lines) for (let i = 1; i + 3 < l.length; i += 2) {
    const ax = l[i] - o.x, az = l[i + 1] - o.z, bx = l[i + 2] - o.x, bz = l[i + 3] - o.z;
    if (Math.min(ax, bx) > 40 || Math.max(ax, bx) < -40 || Math.min(az, bz) > 40 || Math.max(az, bz) < -40) continue;
    const da = ax * S.nx + az * S.nz, db = bx * S.nx + bz * S.nz, ta = ax * S.ux + az * S.uz, tb = bx * S.ux + bz * S.uz, out = db - da, along = tb - ta;
    if (Math.abs(out) < Math.abs(along) * 0.45) continue; // runs with the line, not through it
    const f = Math.max(0, Math.min(1, -da / out)), q = Math.hypot(da + out * f, ta + along * f);
    if (q < best) { best = q; o.name = A.names[l[0]]; o.skew = Math.max(-1.6, Math.min(1.6, along / out)); }
  }
}

/** Find out which streets stay open to cars, and take the others out of the traffic: cars turn at the last corner. */
export function close(N: Net, openings: Opening[]) {
  const near: number[] = [], shut = N.shut;
  for (const o of openings) {
    if (o.way !== 'street' && o.way !== 'alley') continue;
    const S = o.side, half = (o.s1 - o.s0) / 2 + 1, ways: number[] = [];
    N.near(o.x + S.nx * 18, o.z + S.nz * 18, 45, near);
    for (const l of near) for (const w of [l * 2, l * 2 + 1]) {
      const t = N.first(w);
      if (t < 0) continue;
      const P = N.path(t);
      let hit = false;
      for (let i = 1; i < P.n && !hit; i++) {
        // Does it pass some 12 to 24 m outside, within the width of the street, and lead out rather than along?
        const d = (k: number) => (P.x[k] - o.x) * S.nx + (P.z[k] - o.z) * S.nz, u = (k: number) => (P.x[k] - o.x) * S.ux + (P.z[k] - o.z) * S.uz - d(k) * o.skew, da = d(i - 1), db = d(i);
        if (Math.min(da, db) > 24 || Math.max(da, db) < 12 || Math.abs(db - da) < 0.4 * Math.hypot(P.x[i] - P.x[i - 1], P.z[i] - P.z[i - 1])) continue;
        hit = Math.min(Math.abs(u(i - 1)), Math.abs(u(i))) < half || u(i - 1) * u(i) < 0;
      }
      if (hit) ways.push(w);
    }
    o.open = ways.some((w) => N.kind[w >> 1] <= MAIN);
    if (!o.open) for (const w of ways) shut[w] = 1;
  }
  // A way that only leads into closed ones is of no use either.
  for (let again = true, turn = 0; again && turn < 6; turn++) {
    again = false;
    for (let w = 0; w < shut.length; w++) {
      const a = N.first(w);
      if (shut[w] || a < 0 || N.joint(w) === 65535) continue;
      let some = false, moves = 0;
      for (let t = a; t < a + N.count(w) && !some; t++) for (let m = N.m0[t]; m < N.m0[t + 1]; m++) { moves++; if (!shut[N.way[N.out[m]]]) { some = true; break; } }
      if (moves && !some) { shut[w] = 1; again = true; }
    }
  }
}
