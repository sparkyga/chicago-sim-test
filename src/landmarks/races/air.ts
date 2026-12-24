import type { Course, Gate } from '../../game/race';
import type { Vehicle } from '../../game/vehicles';

/** Bank from level, 0 to a half turn, whichever way. */
const bank = (v: Vehicle | null) => (v ? Math.abs(Math.atan2(Math.sin(v.roll), Math.cos(v.roll))) : 0);
/** Blue pylons are passed with level wings, orange ones on edge. */
const BLUE = 0x2f7fd0, ORANGE = 0xf0691e;
const N = 0, S = Math.PI, W = Math.PI / 2, E = -Math.PI / 2, SE = -2.356, NE = -0.785, SW = 2.356;
type Y = [number, number];
const flat = (x: number, z: number, yaw: number, y: Y): Gate => ({ x, z, yaw, y, mark: 'pylons', tint: BLUE, rule: (v) => (bank(v) > 0.75 ? 'Wings level at the blue ones' : null) });
const edge = (x: number, z: number, yaw: number, y: Y): Gate => ({ x, z, yaw, y, mark: 'pylons', tint: ORANGE, rule: (v) => (Math.abs(bank(v) - Math.PI / 2) > 0.65 ? 'On edge at the orange ones: hold the trick key' : null) });
/** A ring by its middle: metres above the ground or water there, and how wide it is. Low ones over water stand in it like an arch. */
const ring = (x: number, z: number, y: number, yaw?: number, w = 44): Gate => ({ x, z, yaw, w, mark: 'ring', y: [y - w / 2, y + w / 2] });
/** What one has just flown over, for the split time. */
const over = (name: string, g: Gate): Gate => ({ ...g, name });
/** A single pylon to go round, left or right of it. */
const round = (x: number, z: number, side: 'left' | 'right', yaw: number, y: Y): Gate => ({ x, z, yaw, mark: side, y });

/** Where the boards stand, and the way they face: 0 east, a quarter turn north. Whoever comes stands before the board and sees the course behind it. */
export const BOARDS: Record<string, { x: number; z: number; a: number }> = {
  pylons: { x: 1731, z: -621.5, a: 2.6 }, postcards: { x: 1724.5, z: -632.5, a: 2.9 }, edges: { x: 2262, z: 756, a: 2.4 }, shore: { x: 1321, z: -2376, a: S },
  towers: { x: 2099.4, z: 1004, a: S }, river: { x: -1700, z: -330, a: W }, lamps: { x: 2226, z: 1812, a: 2.2 },
};
const at = (id: string) => { const b = BOARDS[id], c = Math.cos(b.a), s = Math.sin(b.a), k = 0.75; return { x: b.x + c * 2.1 + s * k, z: b.z - s * 2.1 + c * k, look: [b.x - c * 9 + s * k * 1.6, b.z + s * 9 + c * k * 1.6] as [number, number] }; };
const LOW: Y = [0, 27];

/** Courses for the seaplane, the easy ones first, in world metres on the real map. All of them start afloat, so that everybody has the same takeoff. */
export const AIR: Course[] = [
  {
    id: 'pylons', name: 'Pylon laps', kind: 'air', rides: ['plane'], laps: 2, w: 36, mark: 'pylons', miss: 3, sea: 3,
    line: 'Twice around two pylons off the jetty, with a slalom on the way back. Low is fast.',
    at: at('pylons'), start: { x: 1945, z: -330, yaw: N },
    gates: [
      { x: 1945, z: -640, yaw: N, y: LOW }, round(2045, -850, 'right', E, LOW),
      round(2145, -690, 'left', S, LOW), round(2145, -565, 'right', S, LOW), round(2145, -440, 'left', S, LOW),
      round(2045, -300, 'right', W, LOW), { x: 1945, z: -455, yaw: N, w: 40, y: [0, 22], mark: 'arch' },
    ],
    medals: [94, 66, 55, 48.5],
  },
  {
    id: 'shore', name: 'Shoreline run', kind: 'air', rides: ['plane'], w: 38, mark: 'pylons', miss: 3, sea: 3,
    line: 'Belmont to Oak Street along the stones, inside the breakwater and over the towels.',
    at: at('shore'), start: { x: 1462, z: -2440, yaw: S + 0.04 },
    gates: [
      ...([[1448, -2150], [1555, -1870], [1712, -1560, 'Diversey Harbor'], [1696, -1290], [1660, -1070], [1772, -810, 'Theater on the Lake'], [1842, -575]] as [number, number, string?][]).map(([x, z, name]) => ({ x, z, y: [0, 24] as Y, ...(name ? { name } : {}) })),
      ring(1838, -235, 12, S + 0.12, 38), ring(1884, 65, 12, undefined, 38), ring(1992, 330, 12, undefined, 38), over('North Avenue Beach', ring(2160, 560, 13, undefined, 38)), ring(2345, 722, 16, S + 0.75, 40),
      ...([[2345, 885], [2205, 1050], [2142, 1240], [2172, 1460], [2240, 1660]] as const).map(([x, z]) => ({ x, z, y: [0, 24] as Y })),
      { x: 2345, z: 1830, w: 42, y: [0, 22], mark: 'arch' },
    ],
    medals: [136, 99, 79, 72.5],
  },
  {
    id: 'towers', name: 'Gold Coast slalom', kind: 'air', rides: ['plane'], w: 40, mark: 'ring', miss: 4, sea: 3,
    line: 'In and out between the towers at the height of the penthouses. Wave to nobody in particular.',
    at: at('towers'), start: { x: 2440, z: 1012, yaw: W - 0.05 },
    gates: [
      { x: 1928, z: 1054, yaw: W, y: [84, 124] }, { x: 1850, z: 1190, yaw: S, y: [84, 124] }, { x: 1950, z: 1375, yaw: E, y: [84, 124] },
      { x: 2068, z: 1480, yaw: S, y: [80, 120] }, { x: 2012, z: 1592, yaw: W, w: 38, y: [78, 116] }, { x: 1958, z: 1700, yaw: S, y: [82, 122] }, { x: 2050, z: 1818, yaw: E, y: [82, 122] },
      { x: 2350, z: 1822, yaw: E, w: 46, y: [0, 24], mark: 'arch' },
    ],
    medals: [70, 50, 40.5, 33.2],
  },
  {
    id: 'river', name: 'River run', kind: 'air', rides: ['plane'], w: 38, mark: 'ring', miss: 4, sea: 1,
    line: 'Down the North Branch and away along the canal. Over the bridges or under them. Under is faster.',
    at: at('river'), start: { x: -1902, z: -380, yaw: -2.35 },
    // The dotted line goes over the bridges: under them there are 6 m of air, and piers in the stream. The first is the railroad's, 17 m high.
    // At North Avenue it runs between the pylons, where the cables hang low.
    gates: ([[-1788, -283, 19], [-1648, -264, 23], [-1501, -212, 16, 'Ashland Avenue'], [-1428, -78, 12, 'Webster Avenue'], [-1298, 112, 11], [-1207, 238, 14], [-1160, 425, 13, 'Cortland Street'], [-1040, 492, 9, 'Bloomingdale Line'], [-915, 430, 11], [-755, 565, 10], [-652, 790, 9], [-590, 940, 13], [-562, 1022, 16, 'North Avenue'], [-448, 1082, 14], [-340, 1190, 11], [-215, 1408, 9], [-88, 1628, 8]] as [number, number, number, string?][])
      .map(([x, z, y, name]) => ({ ...ring(x, z, 13, undefined, 38), line: [0, y] as [number, number], ...(name ? { name } : {}) })),
    medals: [92, 68, 54.5, 48.9],
  },
  {
    id: 'edges', name: 'Knife and butter', kind: 'air', rides: ['plane'], laps: 3, w: 26, mark: 'pylons', miss: 3, sea: 3,
    line: 'A figure eight before the Gold Coast. Level through the blue square, on edge through the orange gates.',
    // The two blue gates are two sides of a square, so that nobody finds the pylons of the other one in the way.
    at: at('edges'), start: { x: 2262, z: 1488, yaw: NE },
    gates: [
      edge(2492, 1226, -0.32, LOW), round(2420, 1120, 'left', W, LOW), flat(2411, 1321, SE, LOW),
      edge(2492, 1434, S + 0.32, LOW), round(2420, 1540, 'right', W, LOW), flat(2411, 1339, NE, LOW),
    ],
    medals: [138, 91, 76.5, 63.5],
  },
  {
    id: 'lamps', name: 'String of lamps', kind: 'air', rides: ['plane'], w: 36, mark: 'ring', miss: 3, sea: 2, hour: 22,
    line: 'Up past the lit towers in a wide spiral, and down again in a tight one. Always at night.',
    at: at('lamps'), start: { x: 2600, z: 860, yaw: 2.4 },
    gates: [
      ring(2425, 1070, 24, undefined, 36), ring(2262, 1290, 50, undefined, 36), ring(2232, 1540, 86, undefined, 36), ring(2360, 1750, 122, undefined, 36), ring(2590, 1790, 158, undefined, 36), ring(2770, 1640, 192, undefined, 36),
      ring(2780, 1410, 222, undefined, 36), ring(2610, 1270, 206, undefined, 36), ring(2430, 1290, 148, undefined, 36), ring(2310, 1430, 92, undefined, 36), ring(2360, 1590, 46, undefined, 36), { x: 2560, z: 1620, w: 42, y: [0, 24], mark: 'arch' },
    ],
    medals: [96, 74, 56, 47.2],
  },
  {
    id: 'postcards', name: 'Postcard run', kind: 'air', rides: ['plane'], w: 46, mark: 'ring', miss: 4, sea: 3,
    line: 'The sights in one go: the conservatory, the Elks, the L at roof height, through the ballpark, and home past two harbors.',
    at: at('postcards'), start: { x: 2060, z: -770, yaw: W + 0.05 },
    gates: [
      over('Theater on the Lake', ring(1610, -792, 34)), over('Conservatory', ring(1262, -520, 36)), ring(1098, -690, 24), over('North Pond', ring(1010, -960, 22)), over('Elks memorial', ring(890, -1262, 40)), ring(560, -1040, 76, SW - 0.35), over('Biograph Theater', ring(75, -745, 42)),
      over('The L', ring(-246, -1090, 28, 0.02)), ring(-226, -1390, 42), ring(-246, -1690, 26), ring(-312, -1990, 44), over('Belmont station', ring(-250, -2290, 28)), ring(-306, -2570, 38), ring(-292, -2850, 30, -0.02),
      ring(-368, -3112, 34, 1.15, 40), over('The ballpark', ring(-446, -3152, 23, 0.75, 38)), ring(-486, -3246, 36, 0.05, 40), ring(-330, -3370, 46, E),
      ring(130, -3170, 66), ring(588, -2952, 74, undefined, 42), over('Dog beach', ring(842, -2786, 30)), over('Belmont Harbor', ring(1000, -2606, 26)), ring(1222, -2446, 20, undefined, 40),
      { x: 1478, z: -2220, w: 40, y: [0, 27], mark: 'pylons' }, { x: 1640, z: -1720, w: 40, y: [0, 27], mark: 'pylons' }, { x: 1745, z: -1330, w: 40, y: [0, 27], mark: 'pylons' }, { x: 1800, z: -930, w: 40, y: [0, 27], mark: 'pylons' }, { x: 1880, z: -560, w: 42, y: [0, 22], mark: 'arch' },
    ],
    medals: [285, 208, 165, 149],
  },
];
