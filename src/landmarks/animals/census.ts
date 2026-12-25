import { PARTERRE } from '../conservatory/parterre';
import { C } from '../../world/classes';
import type { Band } from './band';
import { YARD } from './carts';
import { Cardinal, Flock, Gulls } from './flock';
import { Monarchs } from './garden';
import type { KindId } from './kinds';
import { HARD, SOFT, type Land, type Spot } from './land';
import { smooth, TAU } from './moves';
import { Ducks, Geese } from './pond';
import { Cat, Coyote, Rabbit, Rat, Squirrel } from './wild';

/** What decides who is about. */
export interface Weather { /** Elevation of the sun in degrees. */ sun: number; /** 1 to 12, with the day as a fraction. */ month: number; rain: number; snow: number; wind: number; night: boolean; /** Coats and no leaves. */ winter: boolean }
type Dice = () => number;
interface Rule {
  kind: KindId;
  /** Side of the squares they are counted in, and how far from the player they are kept. */ cell: number; reach: number;
  /** How well the moment suits them, 0 to 1. */ when: (w: Weather) => number;
  /** How well a square suits them, 0 to 1. It costs a few looks at the map. */ fit: (l: Land, x: number, z: number, size: number, d: Dice) => number;
  /** Settle down in the square. Nothing if there turns out to be no room. */ home: (l: Land, x: number, z: number, size: number, d: Dice, w: Weather, more: number) => Band[];
}

const within = (x: number, z: number, size: number, d: Dice): [number, number] => [x + d() * size, z + d() * size];
/** Share of some random places in the square that lie on certain ground. */
const share = (l: Land, x: number, z: number, size: number, d: Dice, on: Set<number>, n = 14) => { let k = 0; for (let i = 0; i < n; i++) if (on.has(l.cls(...within(x, z, size, d)))) k++; return k / n; };
const YARDS = new Set<number>([C.ALLEY, C.LAWN, C.PAVED, C.BRICKS]), WALKS = new Set<number>([C.SIDEWALK, C.PLAZA, C.PATH, C.PAVED, C.BRICKS]), PLAZA = new Set<number>([C.PLAZA, C.BRICKS]), SHORE = new Set<number>([C.SAND, C.PIER, C.ROCK, C.PLAZA, C.PAVED, C.PATH, C.TRAIL, C.GRASS]), WATER = new Set<number>([C.POND, C.LAKE, C.RIVER]), FLOWERY = new Set<number>([C.FLOWERS, C.MEADOW]);

/** Distance to water around a point in steps, and the way to it. */
function water(l: Land, x: number, z: number, far: number, on: Set<number>): { d: number; a: number } | null {
  for (let d = 4; d <= far; d += d < 20 ? 4 : d < 60 ? 10 : 20) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (on.has(l.cls(px, pz))) return { d, a }; }
  return null;
}
const LAKE = new Set<number>([C.LAKE]);

export const RULES: Rule[] = [
  {
    kind: 'pigeon', cell: 64, reach: 125, when: (w) => (w.sun > -3 ? 1 : 0.35) * (1 - 0.72 * w.rain) * (1 - 0.35 * w.snow),
    fit: (l, x, z, n, d) => {
      const net = l.g.street?.net, near: number[] = [];
      let busy = 0;
      if (net) { net.walksNear(x + n / 2, z + n / 2, n * 0.6, near); for (const w of near) busy = Math.max(busy, net.busy[w] / 255); }
      const under = l.tracks(x, z, n).length ? 0.3 : 0, plaza = share(l, x, z, n, d, PLAZA) > 0.2 ? 0.45 : 0, walks = share(l, x, z, n, d, WALKS);
      return walks < 0.05 && !under ? 0 : Math.min(0.8, 0.07 + 0.3 * busy * busy + under + plaza);
    },
    home: (l, x, z, n, d, w, more) => {
      const flock = Math.max(5, Math.min(14, Math.round((5 + 9 * d() * d()) * more))), T = l.tracks(x, z, n);
      for (let i = 0; i < 26; i++) {
        let [px, pz] = within(x, z, n, d);
        if (T.length && i < 14) { const t = T[Math.floor(d() * T.length)]; px = t.x + (d() - 0.5) * 5; pz = t.z + (d() - 0.5) * 5; }
        if (!WALKS.has(l.cls(px, pz)) && l.cls(px, pz) !== C.ALLEY) continue;
        // Up on a roof at night and in the rain, and once in a while for the view.
        if (w.sun < -3 || d() < 0.10 + 0.3 * w.rain) { const e = l.ledge(px, pz, 26, flock, 0.28, d); if (e.length > 4) return [new Flock('pigeon', l, e, flock, d, true)]; continue; }
        if (i < 8 && d() < 0.3) { const e = l.row(px, pz, 30, flock, 0.17, d); if (e.length > 4) return [new Flock('pigeon', l, e, flock, d, true)]; }
        if (!l.free(px, pz, 0.35)) continue;
        const s = l.patch(px, pz, 3.4, flock + 6, 0.34, new Set([...HARD, C.GRASS, C.LAWN]), d);
        if (s.length >= flock) return [new Flock('pigeon', l, s, flock, d)];
      }
      return [];
    },
  }, {
    kind: 'sparrow', cell: 52, reach: 58, when: (w) => (w.sun > 0 ? 1 : 0) * (1 - 0.8 * w.rain) * (w.winter ? 0.35 : 1),
    fit: (l, x, z, n, d) => (share(l, x, z, n, d, WALKS) > 0.07 ? 0.4 : 0),
    home: (l, x, z, n, d, _w, more) => { const k = Math.round((3 + 4 * d()) * more); if (d() < 0.35) { const e = l.row(x + n / 2, z + n / 2, n * 0.6, k, 0.1, d); if (e.length > 2) return [new Flock('sparrow', l, e, k, d, true)]; } for (let i = 0; i < 12; i++) { const [px, pz] = within(x, z, n, d); if (!l.free(px, pz, 0.25, WALKS)) continue; const s = l.patch(px, pz, 1.7, k + 5, 0.2, new Set([...HARD, ...SOFT]), d); if (s.length >= k) return [new Flock('sparrow', l, s, k, d)]; } return []; },
  }, {
    kind: 'gull', cell: 92, reach: 240, when: (w) => (w.night ? 0.5 : 1) * (1 - 0.45 * w.rain),
    fit: (l, x, z, n, d) => { const W = l.g.world; let sand = 0, shore = 0; for (let i = 0; i < 16; i++) { const [px, pz] = within(x, z, n, d), k = l.cls(px, pz); if (!SHORE.has(k)) continue; const q = water(l, px, pz, k === C.SAND ? 190 : 24, LAKE); if (q && W.open(px + Math.cos(q.a) * (q.d + 14), pz + Math.sin(q.a) * (q.d + 14)) > 0.08) { shore++; if (k === C.SAND) sand++; } } return sand > 1 ? 0.55 : shore > 1 ? 0.25 : 0; },
    home: (l, x, z, n, d, _w, more) => {
      const W = l.g.world;
      for (let i = 0; i < 40; i++) {
        const [px, pz] = within(x, z, n, d), k = l.cls(px, pz);
        if (!SHORE.has(k) || (k === C.GRASS && i < 30)) continue;
        const q = water(l, px, pz, k === C.SAND ? 190 : 24, LAKE);
        if (!q || !l.free(px, pz, 0.3)) continue;
        // They wheel over the water, or halfway there where the beach is wide.
        const out = q.d > 45 ? q.d * 0.6 : q.d + 46, sx = px + Math.cos(q.a) * out, sz = pz + Math.sin(q.a) * out, birds = Math.round((k === C.SAND ? 4 + 5 * d() : 2 + 3 * d()) * more);
        if (W.open(px + Math.cos(q.a) * (q.d + 14), pz + Math.sin(q.a) * (q.d + 14)) < 0.08 || (q.d <= 45 && !LAKE.has(l.cls(sx, sz)))) continue;
        const s = l.patch(px, pz, k === C.SAND ? 11 : 6, birds + 8, 0.9, new Set([k, C.SAND, C.PIER, C.ROCK, C.PLAZA]), d);
        if (s.length >= birds) return [new Gulls(l, s, l.lamps(px, pz, 75).sort(() => d() - 0.5).slice(0, 7), { x: sx, z: sz }, birds, d)];
      }
      return [];
    },
  }, {
    kind: 'goose', cell: 112, reach: 175, when: (w) => (w.night ? 0.8 : 1) * (1 - 0.2 * w.rain),
    fit: (l, x, z, n, d) => { const g = share(l, x, z, n, d, SOFT, 20), p = share(l, x, z, n, d, new Set([C.POND]), 20); if (p > 0.12) return 0.3; if (g < 0.55) return 0; return water(l, x + n / 2, z + n / 2, 110, WATER) ? 0.4 : g > 0.8 ? 0.18 : 0.04; },
    home: (l, x, z, n, d, _w, more) => {
      const k = Math.round((4 + 7 * d()) * more), swim = d() < 0.4;
      for (let i = 0; i < 34; i++) {
        const [px, pz] = within(x, z, n, d);
        if (swim && i < 18) { if (l.cls(px, pz) !== C.POND || !l.wet(px, pz, 1.5)) continue; const s = l.pool(px, pz, 5, Math.min(7, k) + 5, 1.05, d); if (s.length >= Math.min(7, k)) return [new Geese(l, s, Math.min(7, k), d, true)]; continue; }
        if (!SOFT.has(l.cls(px, pz)) || !l.free(px, pz, 1) || !l.open(px, pz, 14)) continue;
        // Not on somebody's front lawn: grass on all sides, and they like to see who is coming.
        let room = 0; for (let e = 0; e < 8; e++) if (SOFT.has(l.cls(px + Math.cos(e * 0.785) * 9, pz + Math.sin(e * 0.785) * 9))) room++;
        if (room < 7) continue;
        const s = l.patch(px, pz, 5.5, k + 6, 1.1, SOFT, d);
        if (s.length >= k) return [new Geese(l, s, k, d, false)];
      }
      return [];
    },
  }, {
    kind: 'mallard', cell: 84, reach: 130, when: (w) => (w.winter ? 0 : 1) * (1 - 0.15 * w.rain),
    fit: (l, x, z, n, d) => { const p = share(l, x, z, n, d, new Set([C.POND]), 24); if (p > 0.05) return 0.9; const w = share(l, x, z, n, d, WATER, 24); return w > 0.08 && w < 0.97 && l.g.world.open(x + n / 2, z + n / 2) < 0.3 ? 0.4 : 0; },
    home: (l, x, z, n, d, w, more) => {
      const young = w.month > 5 && w.month < 6.95 && d() < 0.6 ? 4 + Math.floor(d() * 5) : 0;
      for (let i = 0; i < 40; i++) { const [px, pz] = within(x, z, n, d); if (!WATER.has(l.cls(px, pz)) || !l.wet(px, pz, 1.4)) continue; const s = l.pool(px, pz, 5, 9, 0.9, d); if (s.length >= 5) return [new Ducks(l, s, Math.round((1 + d() * 1.6) * more), young, d)]; }
      return [];
    },
  }, {
    kind: 'squirrel', cell: 42, reach: 85, when: (w) => (w.sun > 1 ? 1 : 0) * (1 - 0.6 * w.rain) * (1 - 0.5 * w.snow) * (w.winter ? 0.75 : 1),
    fit: (l, x, z, n, d) => { const t = l.trees(x + n / 2, z + n / 2, n / 2).filter((q) => q.h > 7).length, g = share(l, x, z, n, d, SOFT); return t < 2 || g < 0.12 ? 0 : Math.min(0.62, 0.05 + 0.05 * t + 0.25 * g); },
    home: (l, x, z, n, d, w) => { for (const t of l.trees(x + n / 2, z + n / 2, n / 2).filter((q) => q.h > 7).sort(() => d() - 0.5).slice(0, 7)) for (let i = 0; i < 6; i++) { const a = d() * TAU, r = 1.2 + d() * 4, px = t.x + Math.cos(a) * r, pz = t.z + Math.sin(a) * r; if (l.free(px, pz, 0.15, SOFT)) { const a = new Squirrel({ x: px, y: l.ground(px, pz), z: pz }, d); if (d() > (w.winter ? 0.6 : 0.4)) return [a]; const s = l.patch(px, pz, 4, 1, 0.5, SOFT, d)[0]; if (!s || Math.hypot(s.x - px, s.z - pz) < 0.5) return [a]; const b = new Squirrel(s, d); a.pal = b; b.pal = a; return [a, b]; } } return []; },
  }, {
    kind: 'rabbit', cell: 58, reach: 92, when: (w) => (w.winter ? 0.7 * smooth(-9, -4, w.sun) * (1 - smooth(2, 7, w.sun)) + (w.sun <= -9 ? 0.2 : 0) : smooth(-9, -4, w.sun) * (1 - smooth(5, 11, w.sun)) + (w.sun <= -9 ? 0.3 : w.sun > 11 ? 0.03 : 0)) * (1 - 0.7 * w.rain),
    fit: (l, x, z, n, d) => (share(l, x, z, n, d, SOFT, 18) > 0.5 ? 0.3 : 0),
    home: (l, x, z, n, d) => { const out: Band[] = []; for (let i = 0; i < 24 && out.length < 3; i++) { const [px, pz] = out.length ? [out[0].x + (d() - 0.5) * 9, out[0].z + (d() - 0.5) * 9] : within(x, z, n, d); if (l.free(px, pz, 0.5, SOFT)) out.push(new Rabbit({ x: px, y: l.ground(px, pz), z: pz }, d)); if (out.length && d() < 0.4) break; } return out; },
  }, {
    kind: 'rat', cell: YARD, reach: 60, when: (w) => (w.sun < -5 ? 1 : 0) * (1 - 0.4 * w.rain) * (w.winter ? 0.55 : 1),
    fit: (l, x, z, n) => (l.carts.at(Math.round(x / n), Math.round(z / n)).length ? 0.8 : 0),
    home: (l, x, z, n, d) => { const c = l.carts.at(Math.round(x / n), Math.round(z / n)); return c.length ? Array.from({ length: 1 + Math.floor(d() * 2.6) }, () => new Rat(c, l, d)) : []; },
  }, {
    kind: 'cat', cell: 74, reach: 68, when: (w) => (w.rain > 0.1 || w.snow > 0.3 ? 0 : w.winter ? 0.45 : 1) * (w.sun > -8 ? 1 : 0.6),
    fit: (l, x, z, n, d) => (share(l, x, z, n, d, YARDS, 16) > 0.12 && !l.open(x + n / 2, z + n / 2, 18) ? 0.3 : 0),
    // With a wall at its back.
    home: (l, x, z, n, d) => { const K = l.g.world.collision; for (let i = 0; i < 40; i++) { const [px, pz] = within(x, z, n, d), y = l.ground(px, pz); if (!YARDS.has(l.cls(px, pz)) || !l.free(px, pz, 0.28)) continue; for (let e = 0; e < 8; e++) if (K.blocked(px + Math.cos(e * 0.785) * 0.7, pz + Math.sin(e * 0.785) * 0.7, y + 0.2, y + 0.6)) return [new Cat({ x: px, y, z: pz }, d)]; } return []; },
  }, {
    kind: 'cardinal', cell: 88, reach: 72, when: (w) => (w.sun > -2 ? 1 : 0) * (1 - 0.7 * w.rain) * (w.winter ? 0.6 : 1),
    fit: (l, x, z, n, d) => (share(l, x, z, n, d, SOFT, 18) > 0.45 && l.trees(x + n / 2, z + n / 2, n / 2).length > 4 ? 0.5 : 0),
    home: (l, x, z, n, d, w) => { const P = perches(l, x + n / 2, z + n / 2, n * 0.62, w, d); return P.length > 2 ? [new Cardinal(P[Math.floor(d() * P.length)], P, d)] : []; },
  }, {
    kind: 'monarch', cell: 38, reach: 44, when: (w) => (w.month > 6.4 && w.month < 10.1 && w.sun > 10 ? 1 : 0) * (w.rain > 0.02 || w.wind > 9 ? 0 : 1),
    fit: (l, x, z, n, d) => (beds(x, z, n).length ? 0.9 : share(l, x, z, n, d, FLOWERY, 18) > 0.25 ? 0.55 : 0),
    home: (l, x, z, n, d, _w, more) => {
      const B = beds(x, z, n), k = Math.round((2 + 2.5 * d()) * more);
      if (B.length) { const b = B[Math.floor(d() * B.length)]; return [new Monarchs(l, b[0], b[1], k, 4.5, 0.24, d)]; }
      for (let i = 0; i < 16; i++) { const [px, pz] = within(x, z, n, d); if (FLOWERY.has(l.cls(px, pz)) && l.free(px, pz, 0.5) && l.sky(px, l.ground(px, pz) + 1, pz, 3)) return [new Monarchs(l, px, pz, k, 3.4, 0.02, d)]; }
      return [];
    },
  },
];

/** Flower beds of the formal garden that lie in a square: their middles. */
const MIDDLES = PARTERRE.map(([out]) => [out.reduce((s, p) => s + p[0], 0) / out.length, out.reduce((s, p) => s + p[1], 0) / out.length] as [number, number]);
const beds = (x: number, z: number, n: number) => MIDDLES.filter(([a, b]) => a >= x && a < x + n && b >= z && b < z + n);

/** Lamps, and the tops of small trees while they have leaves. */
function perches(l: Land, x: number, z: number, r: number, w: Weather, d: Dice): Spot[] {
  const out = l.lamps(x, z, r).filter(() => d() < 0.6);
  if (!w.winter) for (const t of l.trees(x, z, r)) if (t.h > 3.5 && t.h < 9.5 && d() < 0.5 && l.wild(t.x, t.z)) out.push({ x: t.x, y: t.y + t.h * 0.985, z: t.z, yaw: d() * TAU, slim: true });
  for (let i = 0; i < 8; i++) { const a = d() * TAU, q = r * Math.sqrt(d()), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (l.free(px, pz, 0.4, SOFT)) out.push({ x: px, y: l.ground(px, pz), z: pz, yaw: a }); }
  return out;
}

/** Places well known for something, where it can always be found when the moment is right. A new player looks straight at the second one. */
export const HAUNTS: [kind: KindId, x: number, z: number, /** Metres they may be off it, 11 if left out. */ off?: number][] = [
  ['gull', 2112, 603], ['gull', 2068, 672, 1], ['gull', 2210, 690], ['gull', 2290, 1850], ['gull', 1880, 260],
  ['pigeon', -1430, 1816], ['pigeon', -307, -2215], ['pigeon', -2217, 1350], ['pigeon', -573, -3134], ['pigeon', -480, -2958], ['pigeon', -236, -580], ['pigeon', 1355, 120],
  ['goose', 1575, 340], ['goose', 975, -800], ['goose', 1560, -60], ['goose', 1690, -800], ['mallard', 1056, -851], ['mallard', 960, -910], ['mallard', 1502, 271], ['mallard', 1324, -587],
  ['squirrel', 400, -150], ['squirrel', 959, -1268], ['squirrel', -2252, 1338], ['squirrel', 1265, 290], ['squirrel', 1650, 860], ['cardinal', 850, -3230], ['cardinal', 1290, -520], ['rabbit', 1700, 600], ['rabbit', 990, -1180], ['monarch', 1249, -289], ['monarch', 1205, -288],
];

/** Where a coyote makes its rounds: Lincoln Park, the river, Wunder's Cemetery. */
const RANGE: [number, number, number][] = [[1100, -900, 330], [1500, 620, 230], [1330, -1760, 260], [820, -3420, 330], [1240, -2100, 200], [-740, -3710, 130], [-2560, -1330, 160], [-1500, -160, 150], [-520, 1190, 170], [1640, -900, 200]];
export const roams = (x: number, z: number) => RANGE.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
/** One coyote, well away and just out of sight. */
export function coyote(l: Land, x: number, z: number, d: Dice): Coyote | null {
  for (let i = 0; i < 30; i++) {
    const a = l.g.stage.camera.rotation.y + (d() < 0.5 ? 1 : -1) * (i < 20 ? 1 + d() : d() * 3.1), r = 38 + d() * 24, px = x - Math.sin(a) * r, pz = z - Math.cos(a) * r;
    if (!roams(px, pz) || !l.free(px, pz, 0.6, new Set([...SOFT, C.PATH, C.WOODS, C.DIRT, C.TRAIL])) || !l.unseen(px, l.ground(px, pz) + 0.5, pz, 0.55)) continue;
    // Nowhere it could not get away from.
    let ways = 0; for (let e = 0; e < 8; e++) if (l.clear(px, pz, px + Math.cos(e * 0.785) * 11, pz + Math.sin(e * 0.785) * 11, 0.3)) ways++;
    if (ways < 4) continue;
    return new Coyote({ x: px, y: l.ground(px, pz), z: pz }, { x, z }, d);
  }
  return null;
}
