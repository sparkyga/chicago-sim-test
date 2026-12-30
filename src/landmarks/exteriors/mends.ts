import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { paving } from './crossings';
import { EDGEWALKS } from './edgewalks.data';
import { ironFence } from '../hoods/parts';
import { portal } from '../hoods/parts/schools';
import { group, type Kit } from './kit';
import type { XZ } from './roofs';

/** Places where the survey or the map is wrong about a street: houses that hang over it or stand in it, a tunnel that eats into it. The check for all of them
 *  is the suite `lanes`, which drives every lane of the traffic. Holes in the ground alone are mended in the data (pipeline/grade_streets.py). */
const CUT = M.CONCRETE, { abs, max, min } = Math;

/** Walkways between two houses: outline, underside, roof. */
const HANGING: { at: XZ; ring: XZ[]; under: number; top: number }[] = [
  { at: [-3012.6, 1888], ring: [[-3018.5, 1867], [-3006.8, 1867], [-3006.8, 1909], [-3018.5, 1909]], under: 11.3, top: 16.8 }, // the high school on both sides of Division Street
  { at: [995.4, -1566.2], ring: [[984.5, -1569.2], [1006.3, -1569.2], [1006.3, -1563.3], [984.5, -1563.3]], under: 9.4, top: 12.9 }, // the hospital over Commonwealth Avenue
];

/** The Drive crosses a walk that comes from the park to the harbor. Middle of the tunnel, and its frame: s along the tunnel to the harbor, t to the right of that, along the
 *  Drive. `road` is where its pavement begins and ends, `half` half the width of the tunnel. */
const TUNNEL = { x: 1161.45, z: -2041.7, u: [0.7, -0.714], v: [0.714, 0.7], road: [-15.2, 18.3], half: 4, floor: 2.85, deck: 6.12 };
const into = (x: number, z: number): XZ => { const { u, v } = TUNNEL, a = x - TUNNEL.x, b = z - TUNNEL.z; return [a * u[0] + b * u[1], a * v[0] + b * v[1]]; };

function tunnel(k: Kit) {
  const { x, z, u, road: [r0, r1], half: h, floor, deck } = TUNNEL, p = k.at(x, z, Math.atan2(-u[1], u[0]), 0), D = p.draw, P = paving(k), L = paving(k), grey = 0xb9b1a1, light = 0xc9c2b2, a = r0 - 0.5, b = r1 + 0.5, w = 16;
  const at = (s: number, y: number, t: number) => { const q = p.world(s, y, t); return [q[0], q[1], q[2]]; };
  // The road over it, with its lines; the pavement of the map lies just as high before and behind.
  P.quad(at(a, deck, -w), at(b, deck, -w), at(b, deck, w), at(a, deck, w), C.HIGHWAY); k.floors.quad(at(a, deck, -w), at(b, deck, -w), at(b, deck, w), at(a, deck, w), 0.5, C.HIGHWAY);
  D.box((a + b) / 2, deck - 0.3, 0, b - a, 0.5, w * 2 - 0.5, grey, CUT);
  const line = (s: number, t0: number, t1: number, c: number) => L.quad(at(s - 0.07, deck + 0.006, t0), at(s + 0.07, deck + 0.006, t0), at(s + 0.07, deck + 0.006, t1), at(s - 0.07, deck + 0.006, t1), c);
  for (const s of [-14, 17.1]) line(s, -w, w, C.PAINT_WHITE); for (const s of [-0.1, 3.25]) line(s, -w, w, C.PAINT_YELLOW); for (const s of [-10.5, -7, -3.5, 6.7, 10.2, 13.6]) for (const t of [-12, 0, 12]) line(s, t - 1.5, t + 1.5, C.PAINT_WHITE);
  // Below it: a floor of asphalt, as the trail has it, walls with a band of tiles, lamps along the middle.
  P.quad(at(a - 7, floor + 0.03, -h), at(b + 7, floor + 0.03, -h), at(b + 7, floor + 0.03, h), at(a - 7, floor + 0.03, h), C.TRAIL);
  for (const e of [-1, 1]) {
    p.box((a + b) / 2, (floor + deck) / 2 - 0.55, e * (h + 0.25), b - a, deck - floor + 0.5, 0.5, light, CUT); D.box((a + b) / 2, floor + 1.35, e * (h - 0.02), b - a - 0.4, 0.3, 0.05, 0x5b86a3, M.TILE);
    // At each end a wall above the opening, with a rail for whoever stands on the shoulder, and wings that hold the bank.
    for (const [s, d] of [[a - 0.2, -1], [b + 0.2, 1]]) {
      for (let i = 0; i < 6; i++) { const s0 = s + d * (0.2 + i * 1.25), y = deck + 0.25 - i * 0.52; p.box(s0 + d * 0.62, (floor - 0.8 + y) / 2, e * (h + 0.3), 1.27, y - floor + 0.8, 0.45, light, CUT); }
      p.box(s, (floor - 0.8 + deck) / 2, e * (h + 6.4), 0.4, deck - floor + 0.8, 11.8, light, CUT);
    }
  }
  for (const s of [a - 0.2, b + 0.2]) { p.box(s, deck + 0.05, 0, 0.42, 1.5, w * 2 + 1.2, light, CUT); D.box(s, deck + 0.84, 0, 0.56, 0.1, w * 2 + 1.4, 0xd6cfbf, CUT); }
  for (let s = r0 + 3; s < r1; s += 5.6) { D.box(s, deck - 0.58, 0, 1.3, 0.1, 0.3, 0x8b9094, M.STEEL); D.box(s, deck - 0.645, 0, 1.15, 0.03, 0.2, 0xffe9c0, M.LAMP); }
  P.done(); L.done(true);
}

/** Where the bridge of the Drive over LaSalle Drive ends, the slab of the map has a jagged edge, and between its teeth the ground falls toward the walk below. A strip of road closes that from beneath:
 *  x, z and height, a hand's breadth lower than what lies there. */
const SEAM = [[1975.6, 788.4, 8.77], [1971.2, 793, 8.88], [1968.6, 796, 8.91], [1966.4, 802, 8.9], [1963.6, 805, 8.83], [1959.6, 808.4, 8.72], [1957, 811, 8.68]], REACH = 1.7;
function seam(k: Kit) {
  const P = paving(k), S = SEAM.map(([x, z, y], i) => { const a = SEAM[max(0, i - 1)], b = SEAM[min(SEAM.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = ((b[1] - a[1]) / l) * REACH, v = (-(b[0] - a[0]) / l) * REACH; return [[x + u, y, z + v], [x - u, y, z - v]]; });
  for (let i = 0; i + 1 < S.length; i++) { const Q = [S[i][0], S[i][1], S[i + 1][1], S[i + 1][0]] as const; P.quad(Q[0], Q[1], Q[2], Q[3], C.HIGHWAY); k.floors.quad(Q[0], Q[1], Q[2], Q[3], 0.3, C.HIGHWAY); }
  P.done();
}

/** Legs under the walkway over Division Street, on both sidewalks. */
function legs(k: Kit) { const p = k.at(-3012.6, 1888, 0, 0), y = 11.4; for (const [o, d] of [[-16.6, 1.4], [16.6, 1.4]]) for (const s of [-3.6, 3.6]) { const g = p.under(s, o); p.box(s, (g - 0.4 + y) / 2, o, 0.9, y - g + 0.4, d, 0xb0a594, CUT); } }


/** Beyond the line the slope of a bank lies on the lanes of the Kennedy: two points on the middle of them, how far to both sides, and the height of the road. */
const MOUND = { a: [-867.5, 2256], b: [-855.5, 2292], half: 5, y: -0.12 };
/** A heap in the survey, as high as a table and right across the north sidewalk of Willow Street: from z to z how high the lawn beside it is. */
const HEAP = { x: -2400, half: 6, z: [676, 678, 680, 682, 684, 686], y: [7.4, 7.2, 6.85, 6.15, 5.74, 5.6] };

/** Where a house stands in the line of the walk, as surveyed, the paving goes on beside it, over the strip of lawn at the curb: from, to, the way to the curb, metres. The map does this by itself almost everywhere. */
const AROUND: [XZ, XZ, XZ, number][] = [
  [[-383.5, -260], [-383.5, -246], [-1, 0], 3.2], // Kenmore
  [[748.9, 832], [749.9, 863], [-1, 0], 2.3], // beside St. Michael
];

/** What the map or a rule has put where it cannot stand: the middle, half the width and half the depth of the place, and what goes. */
const AWAY: [number, number, number, number, 'trees' | 'cars' | 'fences' | 'furniture' | 'doors'][] = [
  [1263, 1007.6, 2.5, 2.5, 'cars'], // a parked car in the leg of the Old Town arch on Wells
  [1542, 1100, 8.5, 27.5, 'fences'], // chain link of the old lot, now right before the shop windows on Clark
  [1837, 2125.4, 8.5, 2.2, 'fences'], // iron before the shop windows on Rush and Oak
  [523.6, 2176, 1.8, 1.8, 'fences'], // across the door of 1001 N Crosby
  [1030.5, 729.5, 0.8, 0.8, 'trees'], // a trunk in the fence of the school yard on North Park
  [141.5, 1448.5, 0.8, 0.8, 'trees'], // one against the wall of a shop on Halsted
  [576.5, 1796.5, 1.5, 1.5, 'trees'], [587.8, 1796.9, 1.5, 1.5, 'trees'], // before the doors of Engine Company 4
  [131, 1706.5, 11, 3, 'trees'], // before the store of the gas station on Halsted
  [341.6, -1540, 2.2, 3, 'trees'], [747.6, 838.8, 1, 1, 'trees'], [748.1, 852.8, 1, 1, 'trees'], // where the walk is barely a metre wide: at the garage on Clark, beside St. Michael's
  [-979.7, -1561.3, 1.5, 1.5, 'trees'], // on the paving of an alley south of Diversey
  [-100.3, -1919.9, 0.6, 0.6, 'furniture'], // a lamp through the canopy of the tower on Nelson
  [1011.5, -479.5, 12.5, 1.6, 'trees'], [1100, -372.4, 8, 1.8, 'trees'], // where the walks into two courts go
  [7, -388.6, 92, 2, 'doors'], // and those beside the stairs on Belden, east of Fremont
  [-108.9, -918.5, 3, 1.5, 'doors'], [-94, -918.5, 4, 1.5, 'doors'], // the rule's walks to 856 and 860 W Lill, which ended at the garden wall
];
/** Pieces of lawn that ought to be paving. */
const PAVE: XZ[][] = [
  ...[92.36, 84.1, 76.1, 67.9, 49.9, 43.4, 32.6, 23.8, -18.1, -23.5, -31.2, -39.5, -53.6, -70.4, -77.2].map((x): XZ[] => [[x - 0.65, x > 0 ? -394.6 : -393.2], [x + 0.65, x > 0 ? -394.6 : -393.2], [x + 0.65, -387.6], [x - 0.65, -387.6]]), // from the gates on Belden to the stairs
  [[573.3, 1793.6], [598.9, 1792.9], [599, 1797], [572, 1797.3]], // the drive of Engine Company 4
  [[998.9, -480.3], [1024.2, -480.3], [1024.2, -478.7], [998.9, -478.7]], // into a court on Commonwealth Avenue, whose other half lies in the next block
  [[1092.1, -373.3], [1108.2, -373.3], [1108.2, -371.5], [1092.1, -371.5]], // into the court on Clark Street
  [[-104.95, -918.4], [-103.65, -918.4], [-103.65, -913.4], [-104.95, -913.4]], [[-89.75, -918.4], [-88.45, -918.4], [-88.45, -913.4], [-89.75, -913.4]], // through the gates of 856 and 860 W Lill
  [[168.2, 1781.5], [170, 1781.5], [170, 1789.5], [168.2, 1789.5]], // around the bus shelter on Halsted, which takes the whole walk
  [[1414.6, 1097.5], [1421.5, 1097.5], [1421.5, 1104.2], [1414.6, 1104.2]], // a strip of grass between two slabs on LaSalle
  [[1785, 1963.5], [1788, 1963.5], [1788, 1970], [1785, 1970]], [[1868, 1682.4], [1900, 1682.4], [1900, 1684.3], [1868, 1684.3]], // slivers of lawn at the corner of Rush and along Goethe
];

/** Other ground than the map has: outline, what becomes what. */
const RELAY: [XZ[], Record<number, number>][] = [
  [[[843, -3252], [849.4, -3252], [849.4, -3247.9], [843, -3247]], { [C.STEPS]: C.PATH }], // the end of a slab across the path at the bird sanctuary
  [[[624.9, 1859], [629.8, 1859], [629.8, 1866.4], [624.9, 1866.4]], { [C.PLAYGROUND]: C.PATH }], // rubber outside the fence of a playground near Larrabee
  [[[2391, 2122], [2460, 2122], [2460, 2136.2], [2391, 2136.2]], { [C.PARKING]: C.SERVICE }], // two drives on the Drive, each of one kind of paving
  [[[2394, 2131.4], [2466, 2129.7], [2466, 2131.5], [2394, 2133.3]], { [C.SERVICE]: C.SIDEWALK, [C.LAWN]: C.SIDEWALK }], // and the sidewalk goes on across them
  [[[1717.6, 838.3], [1720.8, 838.3], [1720.8, 841.4], [1717.6, 841.4]], { [C.PLAZA]: C.LAWN }], // a flake of paving on edge beside the tunnel at LaSalle Drive
  [[...[[18.4, -4], [32.6, -5], [32.6, 5], [18.4, 4]].map(([s, t]): XZ => [TUNNEL.x + TUNNEL.u[0] * s + TUNNEL.v[0] * t, TUNNEL.z + TUNNEL.u[1] * s + TUNNEL.v[1] * t])], { [C.PATH]: C.TRAIL, [C.GRASS]: C.TRAIL, [C.LAWN]: C.TRAIL, [C.SIDEWALK]: C.TRAIL }], // before the tunnel to the harbor: one paving instead of two paths with a wedge of lawn between them
];

export function mends(g: Game) {
  for (const [r, to] of RELAY) repave(g, r, to);
  group(g, 'mouthfence', 1492, -1391, 260, (k) => { for (const r of [[[1462, -1399.9], [1524.3, -1399.9]], [[1476.8, -1382.2], [1494.8, -1382.2]], [[1498.6, -1382.2], [1516.3, -1382.2]], [[1458.2, -1382.2], [1469.3, -1382.2]]] as XZ[][]) ironFence(k, r, { h: 1.15 }); }); // the railing at the mouth of Diversey Harbor goes on below the Drive
  group(g, 'clarkcourt', 1092, -372.4, 170, (k) => { const p = k.wall(1092.16, -369.63, 1092.05, -375.27); portal(p, { doors: 1, w: 1.5, h: 2.4, steps: 0.45, lamps: true, trim: 0xd8c9a4, door: 0x4a3020 }); });
  for (const [x, z, a, b, what] of AWAY) g.world.clearing([[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]], { trees: false, furniture: false, cars: false, [what]: true });
  for (const [a, b, c, d] of EDGEWALKS) { const l = Math.hypot(c - a, d - b), u = (0.62 * (b - d)) / l, v = (0.62 * (c - a)) / l; repave(g, [[a + u, b + v], [c + u, d + v], [c - u, d - v], [a - u, b - v]], { [C.LAWN]: C.SIDEWALK, [C.GRASS]: C.SIDEWALK, [C.FLOWERS]: C.SIDEWALK }); }
  for (const r of PAVE) repave(g, r, { [C.LAWN]: C.SIDEWALK, [C.GRASS]: C.SIDEWALK });
  for (const [a, b, n, w] of AROUND) repave(g, [a, b, [b[0] + n[0] * w, b[1] + n[1] * w], [a[0] + n[0] * w, a[1] + n[1] * w]], { [C.LAWN]: C.SIDEWALK, [C.GRASS]: C.SIDEWALK });
  const W = g.world;
  for (const { at, ring, under, top } of HANGING) { W.hang(at[0], at[1], under, top); W.clearing(ring, { trees: false, furniture: false, cars: false, doors: true }); }
  group(g, 'walkway', -3012.6, 1888, 'chunk', legs);
  W.cut(-1475.3, 352.3); W.cut(-2125, 1259.7); // the lift to the platform at Clybourn stands on the map in the middle of Ashland Avenue, the signal box over the tracks at Damen on Honore Street
  const { x, z, road: [r0, r1], half, floor } = TUNNEL;
  W.lower([x - 34, z - 34, x + 34, z + 34], (a, b) => { const [s, t] = into(a, b); const under = s > r0 - 0.9 && s < r1 + 0.9; return abs(t) < half + (under ? 7.6 : 1.4) && s > r0 - 9 && s < r1 + 9 ? floor : 1e3; }); // the ground is drawn in pieces of some metres, so it is cut wider than the tunnel where the road hides it
  W.raise([x - 34, z - 34, x + 34, z + 34], (a, b) => { const [s, t] = into(a, b); return abs(t) > half + 8 && abs(t) < 28 && s > r0 - 0.8 && s < r1 + 0.8 ? 6.1 - max(0, abs(t) - 14) * 0.008 : -99; });
  // The barriers in the middle and at the edges of the Drive had sunk with it.
  const back = (s: number, a: number): XZ => { const { u, v } = TUNNEL; return [x + u[0] * s + v[0] * a, z + u[1] * s + v[1] * a]; };
  W.level([back(r0 - 1.5, -28), back(r1 + 1.5, -28), back(r1 + 1.5, 28), back(r0 - 1.5, 28)], [...back(0, -28), ...back(0, 28)], [[0, 6], [14, 6.1], [42, 6.1], [56, 6]]);
  W.lamp(x, z, 9, 90);
  group(g, 'harbortunnel', x, z, 'chunk', tunnel).also = [[x, z - 20]]; // the border of two blocks runs across it: without the road over it one would look into a pit from afar
  W.lower([-388, -574, -383, -499], () => 6.85); // the lawn rose over the doors of Sanctuary Townhomes on Kenmore
  group(g, 'lasalleseam', 1968, 796, 'chunk', seam);
  { const { a: [x0, z0], b: [x1, z1], half: h, y } = MOUND, l = Math.hypot(x1 - x0, z1 - z0); W.lower([x0 - 8, z0, x1 + 8, z1], (a, b) => (abs((a - x0) * (z1 - z0) - (b - z0) * (x1 - x0)) / l < h ? y : 1e3)); }
  { const { x, half: h, z, y } = HEAP; W.clearing([[x - h, z[0]], [x + h, z[0]], [x + h, z[5]], [x - h, z[5]]], { trees: false, furniture: false, cars: false, plants: false, banks: true }); W.lower([x - h, z[0], x + h, z[5]], (_, b) => { const i = Math.min(4, Math.max(0, Math.floor((b - z[0]) / 2))); return y[i] + ((y[i + 1] - y[i]) * (b - z[i])) / 2; }); }
}
