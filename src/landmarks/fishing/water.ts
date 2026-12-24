import { C } from '../../world/classes';
import { inRing } from '../../world/collision';
import type { World } from '../../world/world';
import { GOLDEN, type Water } from './kinds';
import type { Catch } from './odds';
import { SIGN, type Signs } from './tackle';

const ring = (...p: number[]) => new Float32Array(p);
/** Outlines from the map, a few metres wider, as x, z pairs. Ponds one may fish: North Pond and South Pond. The zoo's
 *  pools, the lily pool, the bird sanctuary and the fountains are left alone. */
const PONDS = [
  ring(940, -927, 946, -966, 968, -1007, 976, -1066, 1025, -1090, 1030, -1078, 1038, -1085, 1071, -1032, 1110, -999, 1105, -915, 1146, -867, 1159, -782, 1207, -714, 1212, -671, 1188, -662, 1137, -677, 1115, -729, 1087, -756, 1066, -824, 1015, -852, 988, -881, 969, -884),
  ring(1348, 139, 1352, 86, 1373, 61, 1394, 93, 1426, 118, 1411, 175, 1452, 262, 1468, 268, 1508, 258, 1556, 275, 1565, 306, 1554, 374, 1467, 406, 1418, 405, 1401, 360, 1391, 290, 1402, 276, 1400, 248, 1381, 160, 1374, 145),
];
/** The South Lagoon and the harbors have the lake's water class and level, but other fish. */
const LAGOON = ring(1425, -678, 1488, -690, 1502, -610, 1535, -516, 1530, -499, 1542, -496, 1636, -231, 1667, -127, 1699, 73, 1783, 360, 1779, 381, 1761, 397, 1723, 386, 1682, 268, 1593, -41, 1541, -294, 1492, -419, 1440, -667);
const HARBORS = [
  ring(1224, -1278, 1240, -1387, 1289, -1434, 1428, -1448, 1454, -1409, 1526, -1407, 1534, -1448, 1602, -1456, 1603, -1400, 1621, -1380, 1566, -1386, 1555, -1369, 1449, -1367, 1435, -1263, 1442, -1098, 1457, -1030, 1470, -754, 1489, -672, 1438, -662, 1425, -726, 1370, -775, 1338, -824, 1298, -985, 1236, -1162),
  ring(643, -3097, 650, -3116, 667, -3121, 718, -3095, 767, -3046, 826, -2960, 858, -2934, 923, -2932, 1055, -2872, 1104, -2781, 1091, -2765, 1154, -2586, 1171, -2561, 1203, -2555, 1253, -2586, 1276, -2588, 1310, -2574, 1330, -2550, 1345, -2491, 1360, -2472, 1298, -2420, 1298, -2393, 1277, -2376, 1271, -2294, 1261, -2295, 1245, -2238, 1212, -2203, 1154, -2185, 1081, -2187, 1033, -2243, 953, -2374, 946, -2489, 922, -2554, 879, -2606, 857, -2614, 781, -2766, 783, -2801, 804, -2810, 798, -2828, 818, -2877, 674, -3039),
];

/** How far from the edge one may stand, how high above the water, and how much water it takes. */
const BACK = 2.2, HIGH = 8.2, ENOUGH = 2.5;

/** Open water at a point, with nothing built over it. Seen from a bridge, the bridge itself counts: give the height of the feet. */
export function wet(W: World, x: number, z: number, y = -99) {
  const s = W.surface(x, z);
  return s.water && W.floor(x, z, Math.max(s.y + 2.6, y + 0.5)).kind === 'water';
}

/** Which water this is, or null where nobody fishes. */
export function waterAt(W: World, x: number, z: number): Water | null {
  switch (W.classAt(x, z)) {
    case C.RIVER: return 'river';
    case C.POND: return PONDS.some((r) => inRing(r, x, z)) ? 'pond' : null;
    case C.LAKE: return inRing(LAGOON, x, z) ? 'lagoon' : HARBORS.some((r) => inRing(r, x, z)) ? 'harbor' : 'lake';
    default: return null;
  }
}

/** Nobody fishes from the middle of a street. */
const TRAFFIC = new Set<number>([C.STREET, C.HIGHWAY, C.ALLEY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
export const street = (W: World, x: number, z: number, y: number) => { const s = W.surface(x, z); return TRAFFIC.has(s.cls) && Math.abs(s.y - y) < 0.5; };

/** The stretch of open water ahead: where it begins and ends, up to `max` metres, or null. `y` is the height of the feet. */
export function reach(W: World, x: number, y: number, z: number, yaw: number, max: number, back = BACK): [number, number] | null {
  const sx = -Math.sin(yaw), sz = -Math.cos(yaw), step = 0.5;
  let near = -1, far = 0;
  for (let d = 0.5; d <= max + 0.8; d += step) {
    const px = x + sx * d, pz = z + sz * d;
    if (wet(W, px, pz, y)) { if (near < 0) { if (y - W.surface(px, pz).y > HIGH) return null; near = d; } far = d; continue; }
    if (near >= 0) { if (far - near >= ENOUGH) break; near = -1; } // too little to fish in, maybe there is more behind the dock
    // Not from behind a wall, a parked car or a deck that hides the water.
    if (d > back || W.collision.blocked(px, pz, y + 1.4, y + 2.1) || W.floor(px, pz, y + 2.2).y > y + 0.75) return null;
  }
  return near >= 0 && far - near >= ENOUGH ? [near, far] : null;
}

/** Metres one can walk toward the water until the ground ends or a rail stands in the way, up to `max`. Looks a little to both sides, where the shoes are. */
export function brink(W: World, x: number, y: number, z: number, yaw: number, max: number): { d: number; rail: boolean } {
  const sx = -Math.sin(yaw), sz = -Math.cos(yaw);
  let h = y;
  for (let d = 0.1; d <= max; d += 0.1) {
    const px = x + sx * d, pz = z + sz * d, f = W.floor(px, pz, h + 0.4);
    if (f.kind === 'water' || h - f.y > 0.3 || f.y - h > 0.3) return { d, rail: false };
    if (W.collision.blocked(px, pz, f.y + 0.3, f.y + 1.5)) return { d, rail: true };
    h = f.y;
  }
  return { d: max, rail: false };
}
/** Can somebody stand here with the water in front of them, coming from a place as high as `y`? */
export function stands(W: World, x: number, z: number, y: number, yaw: number) {
  const f = W.floor(x, z, y + 0.35);
  if (f.kind === 'water' || Math.abs(f.y - y) > 0.2 || W.surface(x, z).cls === C.STREET) return false;
  for (let i = 0; i < 6; i++) { const a = i * 1.0472, u = x + Math.cos(a) * 0.26, v = z + Math.sin(a) * 0.26, g = W.floor(u, v, f.y + 0.35); if (g.kind === 'water' || Math.abs(g.y - f.y) > 0.3 || W.collision.blocked(u, v, f.y + 0.25, f.y + 1.7)) return false; }
  const b = brink(W, x, f.y, z, yaw, 2.4);
  return b.d > 0.35 && b.d < 2.2;
}

/** Posts, walls and rocks in the water draw fish: 1 beside one, 0 in the open. */
export function rough(W: World, x: number, z: number) {
  for (let i = 0; i < 8; i++) { const a = i * 0.7854; if (!wet(W, x + Math.cos(a) * 2, z + Math.sin(a) * 2)) return 1; }
  return 0;
}

/** A sign of fish. `who` is the fish whose shadow it is, `leaps` when it jumps, `to` where it is heading. */
export interface Spot {
  kind: 'rings' | 'shadow' | 'weeds'; x: number; z: number; t: number; life: number; size: number; a: number; next: number;
  rings: { t: number; x: number; z: number; r: number }[];
  who: Catch | null; leaps: number; to: { x: number; z: number; t: number } | null; gone: boolean; gold?: boolean; /** Out of reach for a cast. */ off?: boolean;
}

/** Half the length of the drawn shadow for a fish this many inches long: about twice the fish, or nobody would see it
 *  from a low shore. */
export const shade = (inches: number) => 0.13 + inches * 0.024;

/** Signs of fish around the player: rings where small ones feed, weeds, and now and then the shadow of one certain fish. */
export class Shoal {
  readonly spots: Spot[] = [];
  /** Loose rings on the water, such as those the bobber makes. */
  private loose: { t: number; x: number; z: number; r: number; s: number }[] = [];
  private wait = 0; private skip = 9; private visit = 9;
  /** Picks the fish for the next shadow. */
  who: () => Catch | null = () => null;
  /** Can a cast get there, with no wall or jetty in between? */
  can: (x: number, z: number) => boolean = () => true;
  /** A shadow has appeared, before it jumps. */
  onShow: (s: Spot) => void = () => {};
  /** It jumps. Without a spot it is only somebody small breaking the surface. */
  onLeap: (x: number, z: number, s: Spot | null) => void = () => {};

  constructor(private W: World, private rnd: () => number = Math.random) {}

  clear() { this.spots.length = this.loose.length = 0; this.wait = 0; this.skip = 5 + 10 * this.rnd(); this.visit = 7 + 9 * this.rnd(); }

  ring(x: number, z: number, r = 0.7, s = 1) { this.loose.push({ t: 0, x, z, r, s }); if (this.loose.length > 9) this.loose.shift(); }

  /** 1 right beside a sign, 0 beyond three metres. */
  near(x: number, z: number) {
    let k = 0;
    for (const s of this.spots) if (!s.gone && s.life - s.t > 1) k = Math.max(k, Math.min(1, Math.max(0, 1.35 - Math.hypot(s.x - x, s.z - z) / (2.4 + (s.kind === 'weeds' ? 0.9 : 0)))));
    return k;
  }
  /** The fish whose shadow is right here. */
  at(x: number, z: number) { return this.spots.find((s) => s.who && !s.gone && s.life - s.t > 1.5 && Math.hypot(s.x - x, s.z - z) < 2.4)?.who ?? null; }
  /** Take a fish out of the picture, because it is on its way to the bait. */
  take(c: Catch) { const i = this.spots.findIndex((s) => s.who === c); return i < 0 ? null : this.spots.splice(i, 1)[0]; }
  /** A bait that moves a little makes them curious. */
  lure(x: number, z: number) { for (const s of this.spots) if (s.who && !s.gone && Math.hypot(s.x - x, s.z - z) < 6) s.to = { x, z, t: 5 }; }
  /** Too much of it, and they are off. */
  scare(x: number, z: number) { for (const s of this.spots) if (s.who && Math.hypot(s.x - x, s.z - z) < 7) this.bolt(s, x, z); }
  /** Swim away from a point and fade. */
  private bolt(s: Spot, x: number, z: number) { s.gone = true; s.life = s.t + 1.6; s.a = Math.atan2(z - s.z, s.x - x) + (this.rnd() - 0.5); }
  /** A fish that got away, or thought better of it. */
  flee(x: number, z: number, a: number, c: Catch) { const gold = c.kind === GOLDEN; this.spots.push({ kind: 'shadow', x, z, t: 1.5, life: 3, size: gold ? 1.3 : shade(c.len), a, next: 0, rings: [], who: null, leaps: 1e9, to: null, gone: true, gold }); }
  /** Whoever was here has been caught or scared: the sign fades. */
  spend(x: number, z: number) { for (const s of this.spots) if (s.kind === 'rings' && Math.hypot(s.x - x, s.z - z) < 4) s.life = Math.min(s.life, s.t + 1.5); }

  private free(x: number, z: number) { return [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]].every(([u, v]) => wet(this.W, x + u, z + v)) && this.spots.every((s) => Math.hypot(s.x - x, s.z - z) > 3.2) && this.can(x, z); }

  /** A shadow swims: idly about, toward a bait, or away. When it leaves the reach of the rod it turns back to the open water ahead. */
  private swim(s: Spot, dt: number, x: number, z: number, yaw: number, near: number, max: number) {
    if ((s.next -= dt) <= 0) { s.next = 1.2; const d = Math.hypot(s.x - x, s.z - z); s.off = d > max - 1 || d < near + 2 || !this.can(s.x, s.z); }
    const mid = (near + max) / 2, goal = s.gone ? null : s.to ? [s.to.x, s.to.z] : s.off ? [x - Math.sin(yaw) * mid, z - Math.cos(yaw) * mid] : null, v = (s.gone ? 2.6 : s.to ? 0.9 : 0.36) * dt;
    if (s.to && (s.to.t -= dt) <= 0) s.to = null;
    if (goal) { let q = (Math.atan2(s.z - goal[1], goal[0] - s.x) - s.a) % (Math.PI * 2); if (q > Math.PI) q -= Math.PI * 2; else if (q < -Math.PI) q += Math.PI * 2; s.a += Math.max(-1, Math.min(1, q)) * (s.to ? 3.4 : 2.2) * dt; } else if (!s.gone) s.a += Math.sin(s.t * 0.7) * 0.7 * dt;
    const nx = s.x + Math.cos(s.a) * v, nz = s.z - Math.sin(s.a) * v;
    if (wet(this.W, nx + Math.cos(s.a) * 0.6, nz - Math.sin(s.a) * 0.6)) { s.x = nx; s.z = nz; } else if (s.gone) s.life = Math.min(s.life, s.t + 0.4); else s.a += 2.2 * dt;
  }

  /** `max` is the longest cast, `weedy` 0..1 how much grows here now. */
  update(dt: number, x: number, z: number, yaw: number, near: number, max: number, weedy: number) {
    const { rnd, spots } = this;
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i];
      s.t += dt;
      if (s.kind === 'shadow') { this.swim(s, dt, x, z, yaw, near, max); if (s.t > s.leaps && !s.gone) { s.leaps = 1e9; this.onLeap(s.x, s.z, s); s.life = Math.max(s.life, s.t + 14); } }
      if (s.kind === 'rings' && (s.next -= dt) <= 0 && s.life - s.t > 1) { s.next = 1.4 + 2.4 * rnd(); s.rings.push({ t: 0, x: s.x + (rnd() - 0.5) * 1.5, z: s.z + (rnd() - 0.5) * 1.5, r: 0.55 + 0.5 * rnd() }); if (s.rings.length > 3) s.rings.shift(); }
      for (const r of s.rings) r.t += dt / 1.9;
      if (s.t > s.life || Math.hypot(s.x - x, s.z - z) > max + 26) spots.splice(i, 1);
    }
    for (let i = this.loose.length - 1; i >= 0; i--) { this.loose[i].t += dt / 1.6; if (this.loose[i].t >= 1) this.loose.splice(i, 1); }
    const place = (wide: number, lo: number, hi: number): [number, number] => { const a = yaw + (rnd() - 0.5) * wide, d = lo + rnd() ** 0.8 * Math.max(1, hi - lo); return [x - Math.sin(a) * d, z - Math.cos(a) * d]; };
    const add = (kind: Spot['kind'], [px, pz]: [number, number], life: number, size: number, who: Catch | null = null) => { const s: Spot = { kind, x: px, z: pz, t: 0, life, size, a: rnd() * 6.28, next: 0.3, rings: [], who, leaps: 1e9, to: null, gone: false }; spots.push(s); return s; };
    // Two places where small ones feed, and what grows here, each somewhere new.
    if ((this.wait -= dt) <= 0) {
      this.wait = 0.8 + rnd();
      const rings = spots.filter((s) => s.kind === 'rings').length, weeds = spots.filter((s) => s.kind === 'weeds').length, at = place(2.3, Math.max(near + 2.5, 4.5), max - 1.5);
      if (weeds < 2 && rnd() < weedy * 0.7 && this.free(...at)) add('weeds', at, 1e9, 1.5 + 0.9 * rnd()); else if (rings < 2 && this.free(...at)) add('rings', at, 24 + 26 * rnd(), 1);
    }
    // Every two minutes or so somebody bigger passes, and stays for half a minute.
    if (!spots.some((s) => s.who && !s.gone) && (this.visit -= dt) <= 0) {
      const at = place(1.7, Math.max(near + 3, 6), max - 2), who = this.free(...at) ? this.who() : null;
      this.visit = who ? 70 + 80 * rnd() : 2;
      if (who) { const s = add('shadow', at, 28 + 16 * rnd(), shade(who.len), who); if (who.kind!.fight !== 'sulk' && rnd() < 0.55) s.leaps = 3 + 12 * rnd(); this.onShow(s); }
    }
    if ((this.skip -= dt) <= 0) { this.skip = 9 + 16 * rnd(); const s = spots.find((q) => q.kind === 'rings' && q.life - q.t > 3); if (s) this.onLeap(s.x + rnd() - 0.5, s.z + rnd() - 0.5, null); }
  }

  /** Hand everything to the drawing, in the order it has to lie. `level(x, z)` is the height of the water. */
  paint(S: Signs, level: (x: number, z: number) => number, k = 1) {
    const fade = (s: Spot) => Math.min(1, s.t / 1.5, (s.life - s.t) / 1.5) * k;
    for (const s of this.spots) if (s.kind === 'weeds') S.add(SIGN.weeds, s.x, level(s.x, s.z), s.z, s.size, fade(s), s.a, s.a);
    for (const s of this.spots) if (s.kind === 'shadow') S.add(s.gold ? SIGN.glow : SIGN.shadow, s.x, level(s.x, s.z), s.z, s.size, fade(s) * 0.95, s.t * (s.gone ? 16 : s.to ? 8 : 5), s.a);
    for (const s of this.spots) for (const r of s.rings) if (r.t < 1) S.add(SIGN.ring, r.x, level(r.x, r.z), r.z, r.r, fade(s), r.t);
    for (const r of this.loose) S.add(SIGN.ring, r.x, level(r.x, r.z), r.z, r.r, r.s * k, r.t);
  }
}
