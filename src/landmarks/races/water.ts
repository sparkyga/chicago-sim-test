import type { Course, Gate } from '../../game/race';
import type { Stand } from '../../game/race/stand';
import type { Vehicle } from '../../game/vehicles';
import { birds } from './birds';
import { CHART, stars } from './stars';
import { warden } from './warden';

/** Courses on the water, in world metres on the real map. Green cans stay on the left, red cones on the right.
 *  Medals: the fourth is just above what the best known line takes, gold is a good run without mistakes, silver needs some practice, and bronze is for
 *  everybody who gets round. They were measured with three kinds of simulated people: node tests/tools/race.mjs people 6 */
const N = 0, S = Math.PI, E = -Math.PI / 2, W = Math.PI / 2;

/** Where one enters, by course: on the shore close to the start, with a jetty down to the boat. In Belmont Harbor there are docks enough. */
export const STANDS = {
  oval: { x: 2318, z: 789, a: -W, jetty: 9.5 },
  hairpins: { x: 1599.4, z: -1414, a: 0, jetty: 9 },
  harbor: { x: 700.5, z: -3106, a: W / 2 },
  waves: { x: 1748.4, z: -640, a: 0, jetty: 9 },
  swans: { x: 1459, z: 275.4, a: -W, jetty: 4.5 },
  bridges: { x: -1605, z: -303, a: -W, jetty: 11 },
  dipper: { x: 2156.5, z: 1640, a: 0, jetty: 9.5 },
  lakefront: { x: 1337.6, z: -2380, a: 0, jetty: 9 },
} satisfies Record<string, Stand>;
/** In front of a board, looking at it and past it over the water. */
const before = (s: Stand): Course['at'] => { const c = Math.cos(s.a), k = Math.sin(s.a), p = (u: number, v: number): [number, number] => [s.x + c * u + k * v, s.z - k * u + c * v], [x, z] = s.jetty ? p(-3, 0.6) : p(2.7, 0.2); return { x, z, look: s.jetty ? p(11, 0.6) : p(-4, 0) }; };

/** `n` buoys in a row from a to b, `off` metres to the left and right of the line by turns, so that one has to swing round every one of them. */
const weave = ([x0, z0]: [number, number], [x1, z1]: [number, number], n: number, off: number): Gate[] => { const l = Math.hypot(x1 - x0, z1 - z0), rx = -(z1 - z0) / l, rz = (x1 - x0) / l; return Array.from({ length: n }, (_, i) => { const k = i / (n - 1), s = i % 2 ? -off : off; return { x: Math.round(x0 + (x1 - x0) * k + rx * s), z: Math.round(z0 + (z1 - z0) * k + rz * s), mark: i % 2 ? 'right' : 'left', w: 40 }; }); };

const jumped = (v: Vehicle | null) => (v && v.y < 0.9 ? 'Over the ramp, not around it' : null);

/** The same marks the other way round. Opens with gold. */
function back(c: Course, id: string, name: string, line: string, start: Course['start'], medals: Course['medals'], finish?: Gate): Course {
  const turn = (g: Gate): Gate => ({ ...g, ...(g.yaw === undefined ? {} : { yaw: g.yaw + Math.PI }), ...(g.mark === 'left' ? { mark: 'right' as const } : g.mark === 'right' ? { mark: 'left' as const } : {}) });
  const g = c.gates.map(turn).reverse(), loop = (c.laps ?? 1) > 1;
  // On a round the finish stays where it is; on a run to a finish the old one becomes the first gate.
  const gates = loop ? [...g.slice(1), g[0]] : finish ? [...g.map((q) => ({ ...q, mark: q.mark === 'arch' ? undefined : q.mark })), finish] : g;
  return { ...c, id, name, line, start, medals, gates, after: c.id };
}

const oval: Course = {
  id: 'oval', name: 'First laps', kind: 'water', rides: ['boat'], laps: 2, w: 24, sea: 3,
  line: 'Twice around four green cans. Hold a turn, then straighten up: the boat shoots out of it.',
  at: before(STANDS.oval),
  start: { x: 2288, z: 868, yaw: S },
  gates: [
    { x: 2286, z: 990 },
    { x: 2322, z: 1068, mark: 'left', yaw: S + 0.55 }, { x: 2376, z: 1068, mark: 'left', yaw: -0.75 },
    { x: 2412, z: 975 },
    { x: 2376, z: 872, mark: 'left', yaw: 0.55 }, { x: 2322, z: 872, mark: 'left', yaw: S - 0.75 },
    { x: 2286, z: 890, yaw: S, w: 26 },
  ],
  medals: [82, 67, 61, 57.5],
};

/** Buoys at the ends of lanes 32 m apart: at full speed and by wheel alone the boat needs 60 m to come round. Whoever slows down gets there, too. */
const hairpins: Course = {
  id: 'hairpins', name: 'Four hairpins', kind: 'water', rides: ['boat'], laps: 2, w: 20, sea: 4,
  line: 'Off the mouth of Diversey Harbor. Turn the wheel and hold Space: the stern swings round and the boat slides about the buoy.',
  at: before(STANDS.hairpins),
  start: { x: 1704, z: -1328, yaw: E },
  gates: [
    { x: 1802, z: -1342, mark: 'left', yaw: N, w: 80, must: true },
    { x: 1722, z: -1374, mark: 'right', yaw: N, w: 80, must: true },
    { x: 1802, z: -1406, mark: 'left', yaw: N, w: 80, must: true },
    { x: 1684, z: -1404, mark: 'left', yaw: S, w: 60, must: true },
    { x: 1684, z: -1352, mark: 'left', yaw: S + 0.3, w: 40 },
    { x: 1742, z: -1328, yaw: E, w: 24 },
  ],
  medals: [112, 88, 78, 70],
};

/** Out of the narrow north end, in an S through the star moorings, along the ends of the docks, round the basin and past the spit. */
const harbor: Course = {
  id: 'harbor', name: 'Harbor sprint', kind: 'water', rides: ['boat'], w: 16, sea: 2,
  line: 'Through Belmont Harbor from end to end, between moored boats. The sign says no wake. So does the harbormaster.',
  at: before(STANDS.harbor),
  start: { x: 693, z: -3072, yaw: S + 0.72 },
  gates: [
    { x: 735, z: -3020, w: 14 }, { x: 786, z: -2958, w: 14 }, { x: 838, z: -2896, w: 16 },
    { x: 844, z: -2832, mark: 'right', w: 26 },
    // An S around two star moorings: left about the first, through the gap, right about the second.
    { x: 831, z: -2744, mark: 'left', w: 22, yaw: S }, { x: 859.5, z: -2716, w: 14, yaw: E + 0.35 }, { x: 886, z: -2692, mark: 'right', w: 26, yaw: S + 0.2 },
    { x: 909, z: -2652, mark: 'right', w: 24, yaw: S + 0.4 },
    { x: 950, z: -2590, w: 16 },
    { x: 1007, z: -2505, mark: 'left', yaw: E - 0.35, w: 34 },
    { x: 1120, z: -2496, mark: 'right', yaw: E, w: 40 }, { x: 1168, z: -2512, mark: 'right', yaw: E - 0.7, w: 24 },
    { x: 1229, z: -2456, mark: 'left', yaw: E - 0.35, w: 26 },
    { x: 1332, z: -2441, w: 26, yaw: E },
  ],
  scene: warden,
  medals: [75, 61, 55, 52.5],
};

const bridges: Course = {
  id: 'bridges', name: 'Under the bridges', kind: 'water', rides: ['boat'], w: 14, sea: 1,
  line: 'The North Branch from Ashland Avenue to the turning basin, five bridges on the way. The one at Cortland Street was the first of its kind.',
  at: before(STANDS.bridges),
  start: { x: -1634, z: -270, yaw: E - 0.35 },
  gates: [
    { x: -1578, z: -256, w: 16 },
    { x: -1533, z: -236, w: 13, yaw: E - 0.25, name: 'Ashland Avenue' }, { x: -1470, z: -178, w: 14, yaw: S + 0.2, name: 'Webster Avenue' },
    // Left and right every 54 m: that can be done at full throttle, for whoever finds the rhythm and begins every turn early.
    { x: -1457, z: -107, mark: 'left', w: 24 }, { x: -1422, z: -67, mark: 'right', w: 24 }, { x: -1391, z: -22, mark: 'left', w: 24 }, { x: -1350, z: 15, mark: 'right', w: 24 }, { x: -1333, z: 68, mark: 'left', w: 24 }, { x: -1298, z: 110, mark: 'right', w: 24 },
    { x: -1275, z: 157 }, { x: -1187, z: 300, w: 15 }, { x: -1181, z: 365, w: 15, name: 'Cortland Street' },
    { x: -1088, z: 500, w: 18, name: 'Bloomingdale Line' },
    { x: -1039, z: 493, mark: 'left', w: 28 }, { x: -998, z: 455, mark: 'right', w: 28 }, { x: -947, z: 438, mark: 'left', w: 28 }, { x: -896, z: 439, mark: 'right', w: 28 }, { x: -858, z: 479, mark: 'left', w: 28 },
    // Wider apart and from bank to bank.
    { x: -792, z: 511, mark: 'right', w: 28 }, { x: -758, z: 565, mark: 'left', w: 28 }, { x: -702, z: 598, mark: 'right', w: 28 }, { x: -682, z: 660, mark: 'left', w: 28 },
    { x: -652, z: 713 },
    { x: -632, z: 766, mark: 'right', w: 28 }, { x: -630, z: 819, mark: 'left', w: 28 }, { x: -605, z: 866, mark: 'right', w: 28 }, { x: -603, z: 919, mark: 'left', w: 28 }, { x: -577, z: 966, mark: 'right', w: 28 },
    { x: -578, z: 1016, w: 15, yaw: S, name: 'North Avenue' },
    { x: -650, z: 1110, mark: 'left', yaw: S, w: 34 }, { x: -600, z: 1172, mark: 'left', yaw: E, w: 34 },
    { x: -520, z: 1120, w: 22, yaw: E + 0.6 },
  ],
  medals: [180, 146, 128, 112],
};

/** The northern sky on the water, one degree for every 17 m: the Big Dipper, the tip of the dragon's tail, and the handle of the Little Dipper up to Polaris. */
const dipper: Course = {
  id: 'dipper', name: 'The Big Dipper', kind: 'water', rides: ['boat'], w: 18, sea: 3, hour: 22,
  line: 'Both dippers and the tail of the dragon between them, laid out on the black lake. The boat draws the lines. Polaris is the finish.',
  at: before(STANDS.dipper),
  start: { x: 2222, z: 1700, yaw: -0.67 },
  gates: [
    { x: 2252, z: 1662, name: 'Alkaid' }, { x: 2342, z: 1567, name: 'Mizar' }, { x: 2419, z: 1548, name: 'Alioth' }, { x: 2513, z: 1531, name: 'Megrez' },
    { x: 2563, z: 1587, name: 'Phecda' }, { x: 2684, z: 1542, name: 'Merak' }, { x: 2660, z: 1451, name: 'Dubhe' },
    { x: 2586, z: 1339, name: 'Giausar' }, { x: 2492, z: 1336, name: 'Kappa Draconis' },
    { x: 2354, z: 1204, name: 'Kochab' }, { x: 2363, z: 1120, name: 'Zeta' }, { x: 2407, z: 1041, name: 'Epsilon' }, { x: 2481, z: 1002, name: 'Yildun' },
    { x: 2548, z: 983, w: 24, name: 'Polaris' },
  ],
  scene: stars, fly: { ...CHART, s: 5.5 },
  medals: [98, 80, 73.5, 70],
};

/** The long one: slaloms along the shore, round a buoy off Oak Street, and home over the rollers of the open lake. */
const lakefront: Course = {
  id: 'lakefront', name: 'Oak Street and back', kind: 'water', rides: ['jetski'], w: 20, sea: 5,
  line: 'Down along the shore, back across the open lake with the rollers. Longer than it looks from the path.',
  at: before(STANDS.lakefront),
  start: { x: 1410, z: -2392, yaw: E },
  over: { swell: { x: 2255, z: 75, yaw: 0.518, l: 330, w: 75, h: 1, every: 27 } },
  gates: [
    { x: 1470, z: -2380 }, { x: 1484, z: -2150 }, { x: 1548, z: -1880 },
    ...weave([1580, -1800], [1676, -1540], 6, 7), { x: 1702, z: -1480, name: 'Diversey Harbor' },
    { x: 1640, z: -1220 }, { x: 1685, z: -920 }, { x: 1800, z: -610, name: 'Theater on the Lake' }, { x: 1880, z: -320 }, { x: 1905, z: -20 },
    ...weave([1950, 100], [2170, 420], 8, 8), { x: 2270, z: 500 },
    { x: 2512, z: 560, mark: 'right', yaw: E - 0.7, w: 40, name: 'North Avenue' }, { x: 2492, z: 800 }, { x: 2300, z: 960 }, { x: 2140, z: 1230 },
    ...weave([2170, 1340], [2250, 1590], 5, 7),
    { x: 2310, z: 1700, mark: 'left', yaw: E, w: 60, must: true, name: 'Oak Street' },
    { x: 2420, z: 1470 }, { x: 2530, z: 1120 }, { x: 2590, z: 740, name: 'North Avenue' }, { x: 2440, z: 400 }, { x: 2300, z: 165 }, { x: 2210, z: -5 }, { x: 2070, z: -250 }, { x: 1950, z: -620, name: 'Theater on the Lake' },
    ...weave([1880, -860], [1838, -1260], 9, 8), { x: 1830, z: -1360 }, { x: 1780, z: -1680, name: 'Diversey Harbor' }, { x: 1670, z: -2000 }, { x: 1570, z: -2280 },
    { x: 1450, z: -2440, yaw: W, w: 28 },
  ],
  medals: [480, 395, 358, 344],
};

const waves: Course = {
  id: 'waves', name: 'Rough water', kind: 'water', rides: ['jetski'], laps: 2, w: 20, sea: 5,
  line: 'Ramps, booms to hop over, and a patch of steep waves off Theater on the Lake. A jet ski is provided. So is the water.',
  at: before(STANDS.waves),
  start: { x: 1902, z: -545, yaw: N },
  over: {
    ramps: [{ x: 1902, z: -676, yaw: N, l: 13, w: 9, h: 2.3 }, { x: 2076, z: -872, yaw: E, l: 13, w: 9, h: 2.3 }, { x: 2090, z: -512, yaw: W, l: 13, w: 9, h: 2.3 }],
    swell: { x: 2190, z: -690, yaw: N, l: 95, w: 52, h: 1.3, every: 17 },
    booms: [{ x: 1902, z: -632, yaw: N, w: 16 }, { x: 1922, z: -770, yaw: N, w: 16 }],
  },
  gates: [
    { x: 1902, z: -688, yaw: N, mark: 'ring', w: 11, y: [0, 7], rule: jumped },
    { x: 1950, z: -830, mark: 'right', yaw: E + 0.75, w: 34 },
    { x: 2088, z: -872, yaw: E, mark: 'ring', w: 11, y: [0, 7], rule: jumped },
    { x: 2170, z: -816, mark: 'right', yaw: E - 0.8, w: 34 },
    { x: 2204, z: -735, mark: 'left', yaw: S, w: 30 }, { x: 2178, z: -652, mark: 'right', yaw: S, w: 30 },
    { x: 2166, z: -556, mark: 'right', yaw: S - 0.8, w: 34 },
    { x: 2078, z: -512, yaw: W, mark: 'ring', w: 11, y: [0, 7], rule: jumped },
    { x: 1944, z: -548, mark: 'right', yaw: W - 0.8, w: 34 },
    { x: 1902, z: -588, yaw: N, w: 24 },
  ],
  medals: [120, 98, 88.5, 84.5],
};

const swans: Course = {
  id: 'swans', name: 'Swan boat derby', kind: 'water', rides: ['swan'], laps: 2, w: 12, sea: 1,
  line: 'Twice around the island in South Pond at a brisk pedal. The real swans were here first.',
  at: before(STANDS.swans),
  start: { x: 1452, z: 293, yaw: E },
  gates: [
    { x: 1500, z: 289 },
    { x: 1531, z: 301, mark: 'right', yaw: E - 0.8, w: 20 }, { x: 1535, z: 340, mark: 'right', yaw: S - 0.4, w: 14 },
    { x: 1500, z: 376, w: 9, yaw: W - 0.15 },
    { x: 1474, z: 362, mark: 'right', yaw: W - 0.7, w: 14 },
    { x: 1468, z: 326, yaw: N, w: 12 },
    { x: 1470, z: 306, mark: 'right', yaw: N - 0.6, w: 16 },
    { x: 1484, z: 291, yaw: E, w: 12 },
  ],
  scene: birds,
  medals: [155, 126, 114, 107.5],
};

export const WATER: Course[] = [
  oval, hairpins, harbor, waves, swans, bridges, dipper, lakefront,
  back(oval, 'oval-back', 'Last laps', 'The first course the other way round. Everything you know is on the wrong side.', { x: 2286, z: 915, yaw: N }, [82, 67.5, 61.5, 58]),
  back(hairpins, 'hairpins-back', 'Four hairpins, reversed', 'The same buoys from the other side. The tight end now comes first.', { x: 1758, z: -1330, yaw: W }, [114, 90, 81, 75.8]),
  back(harbor, 'harbor-back', 'Late for supper', 'From the lake into the harbor, and still at full speed at the last dock.', { x: 1375, z: -2441, yaw: W }, [78, 63, 57.5, 54.8], { x: 690, z: -3076, w: 18, yaw: 0.72, mark: 'arch' }),
];
