import { NO_CARS } from '../gap/closed';
import type { Atlas } from '../../game/atlas';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import { BIKE, MAIN, RAMP, THROUGH, type Net } from '../street/net';
import type { Front } from './fronts';
import type { Zone } from './parts';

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
  /** Big enough for that, or a ramp, but no lane of the traffic leads through it. */
  idle?: boolean;
  /** Counts openings of the same way, all around the map. */
  i: number;
  /** Climbs the bank of a railroad, which closes it well enough: nothing is built in it, but cars keep out. */
  steep: boolean;
  /** What closes it, from `plan` in `zones.ts`. */
  plan?: Plan;
}
export interface Plan { name: string; /** On the sign in front. */ text: string[]; front: Front | null; /** Where along the row the sign hangs, from 0 to 1. */ sign?: number; build: (Z: Zone, h: number, m: number) => void }
/** A piece of the line that is built in one go. */
export interface Stretch { side: Side; s0: number; s1: number; x: number; z: number; list: Opening[] }

/** Wider than any street that leads out: that one runs along the line. */
const WIDE = 40;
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

/** The part of a street that neither climbs the bank of the railroad beside it nor drops into the cut of the expressway, from the coarse heights that are
 *  always there. */
function level(W: World, S: Side, s0: number, s1: number): [number, number] {
  const h = Array.from({ length: s1 - s0 }, (_, i) => W.roughHeight(...point(S, s0 + i + 0.5)));
  // Most of it is level: then that part is the street. Otherwise what lies lowest.
  for (let l = h.length; l >= h.length * 0.75; l--) for (let i = 0; i + l <= h.length; i++) { const q = h.slice(i, i + l); if (Math.max(...q) - Math.min(...q) < 0.9) return [s0 + i, s0 + i + l]; }
  const top = Math.min(...h) + 0.9;
  let a = 0, b = h.length;
  while (a < b && h[a] > top) a++;
  while (b > a && h[b - 1] > top) b--;
  return [s0 + a, s0 + b];
}

/** Walk along the line over land and note everything that leads out, from the map's own data: it stays right when the map is rebuilt. */
export function survey(W: World, A: Atlas): { openings: Opening[]; stretches: Stretch[] } {
  const all = sides(W), openings: Opening[] = [], stretches: Stretch[] = [], count = new Map<Way, number>(), lists: Opening[][] = [], from = all.map(() => 0), ground: number[][] = [];
  for (const S of all) {
    const n = Math.floor(S.l), at = (s: number, d = OUT) => { const [x, z] = point(S, s, d); return W.classAt(x, z); }, cls = Array.from({ length: n }, (_, s) => at(s + 0.5));
    // What the street looks like a little farther out counts too: a crosswalk or a strip of a median is no reason to split it.
    const way = cls.map((c, s) => wayOf(c) ?? (wayOf(at(s + 0.5, OUT + 2)) && wayOf(at(s + 0.5, OUT - 2)) ? wayOf(at(s + 0.5, OUT + 2)) : null)), list: Opening[] = [];
    for (let s = 0; s < n;) {
      const w = way[s];
      if (!w) { s++; continue; }
      let e = s + 1;
      while (e < n && (way[e] === w || way[e + 1] === w || way[e + 2] === w || way[e + 3] === w || (w === 'street' && way[e + 4] === w))) e++;
      const wide = e - s, [a, b] = w === 'street' && wide < WIDE ? level(W, S, s, e) : [s, e], steep = b - a < wide && b - a < 5, [s0, s1] = steep ? [s, e] : [a, b], [x, z] = point(S, (s0 + s1) / 2);
      if (wide >= (w === 'street' ? 5 : w === 'river' ? 8 : 3) || w === 'trail') {
        const o: Opening = { way: w, side: S, s0, s1, x, z, name: '', skew: 0, open: w === 'fast' || w === 'rail' || w === 'river', i: 0, steep };
        name(o, A);
        if (w === 'trail' && !/Trail/.test(o.name)) { s = e; continue; } // a painted lane at the side of a street
        // A piece of the last street itself, where the line touches its kerb, leads nowhere, and neither does a strip of pavement in front of a house.
        const on = [6, 10, 15].filter((e) => [0.25, 0.5, 0.75].some((f) => { const c = wayOf(at(s0 + (s1 - s0) * f + o.skew * e, OUT + e)); return c === 'street' || c === 'alley' || c === 'fast'; })).length;
        if (w !== 'street' && w !== 'alley' ? true : wide < WIDE && on > 1 && (w !== 'street' || o.name || wide < 20)) list.push(o); // a wide one without a name is the turning lanes under the expressway
      }
      s = e;
    }
    // The roadways of one expressway are one way out, with what the map shows between them: medians, and street in another color below a bridge.
    for (let k = 0; k < list.length; k++) if (list[k].way === 'fast') for (let q = list.length - 1; q > k; q--) {
      const o = list[k], r = list[q];
      if (r.way !== 'fast' || r.s0 - o.s1 > 24 || Math.min(o.s1 - o.s0, r.s1 - r.s0) < 12) continue; // a ramp beside it is a way out of its own
      o.s1 = r.s1; [o.x, o.z] = point(S, (o.s0 + o.s1) / 2); list.splice(k + 1, q - k); name(o, A);
      break;
    }
    // A strip of expressway along the side of a street is part of it: the map has merely drawn it in another color. A narrow one by itself is a ramp, and
    // closed like a street.
    for (let k = list.length - 1; k >= 0; k--) {
      const o = list[k], q = [list[k - 1], list[k + 1]].find((q) => q?.way === 'street' && (Math.abs(q.s1 - o.s0) < 2 || Math.abs(q.s0 - o.s1) < 2));
      if (o.way !== 'fast' || o.s1 - o.s0 >= 12) continue;
      if (!q) { o.way = 'street'; o.open = false; o.idle = true; continue; }
      q.s0 = Math.min(q.s0, o.s0); q.s1 = Math.max(q.s1, o.s1); [q.x, q.z] = point(S, (q.s0 + q.s1) / 2); name(q, A);
      list.splice(k, 1);
    }
    lists.push(list); ground.push(cls);
  }
  // A street that the outline meets at one of its faint corners is still one street.
  all.forEach((S, i) => {
    const j = (i + 1) % all.length, T = all[j], o = lists[i].at(-1), q = lists[j][0];
    if (!o || !q || o.way !== q.way || o.name !== q.name || o.s1 < Math.floor(S.l) - 2 || q.s0 > 2 || S.ux * T.ux + S.uz * T.uz < 0.99) return;
    from[j] = q.s1; o.s1 = Math.round(S.l) + q.s1; [o.x, o.z] = point(S, (o.s0 + o.s1) / 2);
    lists[j].shift();
    name(o, A);
  });
  all.forEach((S, k) => {
    const list = lists[k], cls = ground[k], n = cls.length;
    for (const o of list) if (!o.idle) { o.i = count.get(o.way) ?? 0; count.set(o.way, o.i + 1); }
    openings.push(...list);
    // Pieces of about 110 m, never cut through an opening, and none out on the lake.
    for (let a = from[k]; a < n;) {
      let b = Math.min(n, a + 110);
      for (const o of list) if (o.s0 - 4 < b && o.s1 + 4 > b) b = Math.min(n, Math.ceil(o.s1 + 5));
      if (n - b < 30) b = n;
      let wet = true;
      for (let s = a; s < b && wet; s += 3) wet = cls[s] === C.LAKE || cls[s] === C.NONE;
      if (!wet) { const [x, z] = point(S, (a + b) / 2); stretches.push({ side: S, s0: a, s1: Math.max(b, ...list.filter((o) => o.s0 < n && o.s1 > n && b === n).map((o) => o.s1)), x, z, list: list.filter((o) => o.s0 >= a - 5 && Math.min(o.s1, n) <= b + 5) }); }
      a = b;
    }
  });
  for (const o of openings) if (o.idle) { o.i = count.get(o.way) ?? 0; count.set(o.way, o.i + 1); }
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

/** Alleys that lead through an archway in a row of houses, which the map builds without one: no car takes them. */
const PASSAGES = [[-1343, -1268.4]];
/** Find out which streets stay open to cars, and take the others out of the traffic: cars turn at the last corner. */
export function close(N: Net, openings: Opening[], past: (x: number, z: number) => number) {
  const near: number[] = [], shut = N.shut;
  for (const [x, z] of [...PASSAGES, ...NO_CARS]) for (const l of N.near(x, z, 10, near)) for (const w of [l * 2, l * 2 + 1]) { const t = N.first(w); if (t < 0) continue; const P = N.path(t); for (let i = 0; i < P.n; i++) if (Math.hypot(P.x[i] - x, P.z[i] - z) < 6) { shut[w] = 1; break; } }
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
    // The expressway passes over or beside some of them. Those lanes are not theirs, and a bicycle lane alone does not keep a street open.
    const own = ways.filter((w) => N.kind[w >> 1] > RAMP), cars = (w: number) => { for (let t = N.first(w); t < N.first(w) + N.count(w); t++) if (N.sort[t] !== BIKE) return true; return false; };
    o.open = own.some((w) => N.kind[w >> 1] === MAIN && cars(w));
    o.idle = !o.open && (o.idle || ways.some((w) => N.kind[w >> 1] <= MAIN));
    if (!o.open) for (const w of own) shut[w] = 1;
  }
  // A way from which every move leads into closed ones is of no use either. Nor is a single lane like that, with the turn lanes that branch off it:
  // nobody takes it, and turns into it go into the lane beside it, so that nobody has to change lanes at the last corner. Well outside the line cars
  // may come to an end.
  const { dead, out, m0 } = N, works = shut.slice(), bike = (t: number) => N.sort[t] === BIKE, far = (t: number) => { const P = N.path(t); return past(P.x[P.n - 1], P.z[P.n - 1]) > 20; };
  const good = (m: number) => !shut[N.way[out[m]]] && !dead[out[m]];
  for (let more = true; more;) {
    more = false; shut.set(works); dead.fill(0);
    for (let again = true; again;) {
      again = false;
      for (let w = 0; w < shut.length; w++) {
        const a = N.first(w), b = a + N.count(w);
        if (shut[w] || a < 0 || N.joint(w) === 65535) continue;
        let left = false;
        for (let t = a; t < b; t++) {
          if (dead[t]) continue;
          let n = 0, k = 0;
          for (let u = a; u < b; u++) if (N.base[u] === N.base[t] && bike(u) === bike(t)) for (let m = m0[u]; m < m0[u + 1]; m++) { n++; if (good(m)) k++; }
          if (n && !k && !far(t)) { dead[t] = 1; again = true; } else left = true;
        }
        if (!left) { shut[w] = 1; again = true; }
      }
    }
    for (let m = 0; m < N.moves; m++) {
      const w = N.way[out[m]], from = N.way[N.start[m]], a = N.first(w), c = N.first(from);
      if (!dead[out[m]] || shut[w] || shut[from] || bike(out[m])) continue;
      const taken = (t: number) => { for (let k = m0[c]; k < m0[c + N.count(from)]; k++) if (N.way[out[k]] === w && !bike(out[k]) && N.base[out[k]] === N.base[t]) return true; return false; };
      for (let t = a; t < a + N.count(w); t++) if (!dead[t] && N.sort[t] === THROUGH && !taken(t)) { out[m] = t; more = true; break; }
    }
  }
}
