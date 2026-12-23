import { C } from '../../world/classes';
import { inRing } from '../../world/collision';
import type { World } from '../../world/world';
import type { Water } from './kinds';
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
const BACK = 7, HIGH = 8.2, ENOUGH = 2.5;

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

/** Posts, walls and rocks in the water draw fish: 1 beside one, 0 in the open. */
export function rough(W: World, x: number, z: number) {
  for (let i = 0; i < 8; i++) { const a = i * 0.7854; if (!wet(W, x + Math.cos(a) * 2, z + Math.sin(a) * 2)) return 1; }
  return 0;
}

interface Spot { kind: 'rings' | 'shadow' | 'weeds'; x: number; z: number; t: number; life: number; size: number; a: number; next: number; rings: { t: number; x: number; z: number; r: number }[] }

/** Signs of fish around the player: rings, a shadow, weeds, now and then a jump. */
export class Shoal {
  readonly spots: Spot[] = [];
  /** Loose rings on the water, such as those the bobber makes. */
  private loose: { t: number; x: number; z: number; r: number; s: number }[] = [];
  private wait = 0; private leap = 9;
  /** A fish jumps here. */
  onLeap: (x: number, z: number) => void = () => {};

  constructor(private W: World, private rnd: () => number = Math.random) {}

  clear() { this.spots.length = this.loose.length = 0; this.wait = 0; this.leap = 6 + 10 * this.rnd(); }

  ring(x: number, z: number, r = 0.7, s = 1) { this.loose.push({ t: 0, x, z, r, s }); if (this.loose.length > 9) this.loose.shift(); }

  /** 1 right beside a sign, 0 beyond three metres. */
  near(x: number, z: number) {
    let k = 0;
    for (const s of this.spots) if (s.life - s.t > 1) k = Math.max(k, Math.min(1, Math.max(0, 1.35 - Math.hypot(s.x - x, s.z - z) / (2.4 + (s.kind === 'weeds' ? 0.9 : 0)))));
    return k;
  }
  /** Whoever was here has been caught or scared: the sign fades. */
  spend(x: number, z: number) { for (const s of this.spots) if (s.kind !== 'weeds' && Math.hypot(s.x - x, s.z - z) < 4) s.life = Math.min(s.life, s.t + 1.5); }

  /** `max` is the longest cast, `weedy` 0..1 how much grows here now. */
  update(dt: number, x: number, z: number, yaw: number, near: number, max: number, weedy: number) {
    const { rnd, spots } = this;
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i];
      s.t += dt;
      if (s.kind === 'shadow') { s.a += Math.sin(s.t * 0.7) * 0.7 * dt; const v = 0.35 * dt, nx = s.x + Math.cos(s.a) * v, nz = s.z - Math.sin(s.a) * v; if (wet(this.W, nx + Math.cos(s.a) * 0.6, nz - Math.sin(s.a) * 0.6)) { s.x = nx; s.z = nz; } else s.a += 2.2 * dt; }
      if (s.kind === 'rings' && (s.next -= dt) <= 0 && s.life - s.t > 1) { s.next = 1.4 + 2.4 * rnd(); s.rings.push({ t: 0, x: s.x + (rnd() - 0.5) * 1.5, z: s.z + (rnd() - 0.5) * 1.5, r: 0.55 + 0.5 * rnd() }); if (s.rings.length > 3) s.rings.shift(); }
      for (const r of s.rings) r.t += dt / 1.9;
      if (s.t > s.life || Math.hypot(s.x - x, s.z - z) > max + 26) spots.splice(i, 1);
    }
    for (let i = this.loose.length - 1; i >= 0; i--) { this.loose[i].t += dt / 1.6; if (this.loose[i].t >= 1) this.loose.splice(i, 1); }
    // Keep two or three signs within reach, each somewhere new.
    if ((this.wait -= dt) <= 0) {
      this.wait = 0.8 + rnd();
      const live = spots.filter((s) => s.kind !== 'weeds').length, weeds = spots.length - live;
      if (live < 3 || (weeds < 2 && weedy > 0.2)) {
        const kind: Spot['kind'] = weeds < 2 && rnd() < weedy * 0.7 ? 'weeds' : live < 3 ? (rnd() < 0.55 ? 'rings' : 'shadow') : 'weeds', a = yaw + (rnd() - 0.5) * 2.3, d = Math.max(near + 2.5, 4.5) + rnd() ** 0.8 * Math.max(1, max - near - 4), px = x - Math.sin(a) * d, pz = z - Math.cos(a) * d;
        if ([[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]].every(([u, v]) => wet(this.W, px + u, pz + v)) && spots.every((s) => Math.hypot(s.x - px, s.z - pz) > 3.2)) spots.push({ kind, x: px, z: pz, t: 0, life: kind === 'weeds' ? 1e9 : 24 + 26 * rnd(), size: kind === 'weeds' ? 1.5 + 0.9 * rnd() : 0.34 + 0.4 * rnd() ** 2, a: rnd() * 6.28, next: 0.3, rings: [] });
      }
    }
    if ((this.leap -= dt) <= 0) {
      this.leap = 16 + 26 * rnd();
      const s = spots.find((q) => q.kind !== 'weeds' && q.life - q.t > 8);
      if (s) { this.onLeap(s.x, s.z); s.life = Math.max(s.life, s.t + 14); }
    }
  }

  /** Hand everything to the drawing, in the order it has to lie. `level(x, z)` is the height of the water. */
  paint(S: Signs, level: (x: number, z: number) => number, k = 1) {
    const fade = (s: Spot) => Math.min(1, s.t / 1.5, (s.life - s.t) / 1.5) * k;
    for (const s of this.spots) if (s.kind === 'weeds') S.add(SIGN.weeds, s.x, level(s.x, s.z), s.z, s.size, fade(s), s.a, s.a);
    for (const s of this.spots) if (s.kind === 'shadow') S.add(SIGN.shadow, s.x, level(s.x, s.z), s.z, s.size, fade(s) * 0.9, s.t * 5, s.a);
    for (const s of this.spots) for (const r of s.rings) if (r.t < 1) S.add(SIGN.ring, r.x, level(r.x, r.z), r.z, r.r, fade(s), r.t);
    for (const r of this.loose) S.add(SIGN.ring, r.x, level(r.x, r.z), r.z, r.r, r.s * k, r.t);
  }
}
