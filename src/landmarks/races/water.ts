import type { Course, Gate } from '../../game/race';
import type { Vehicle } from '../../game/vehicles';
import { birds } from './birds';
import { CHART, stars } from './stars';
import { warden } from './warden';

/** Courses on the water, in world metres on the real map. Green cans stay on the left, red cones on the right. */
const N = 0, S = Math.PI, E = -Math.PI / 2, W = Math.PI / 2;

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
  at: { x: 2317.6, z: 786, look: [2318, 800] },
  start: { x: 2288, z: 868, yaw: S },
  gates: [
    { x: 2286, z: 990 },
    { x: 2322, z: 1068, mark: 'left', yaw: S + 0.55 }, { x: 2376, z: 1068, mark: 'left', yaw: -0.75 },
    { x: 2412, z: 975 },
    { x: 2376, z: 872, mark: 'left', yaw: 0.55 }, { x: 2322, z: 872, mark: 'left', yaw: S - 0.75 },
    { x: 2286, z: 890, yaw: S, w: 26 },
  ],
  medals: [130, 110, 95, 88],
};

/** Buoys at the ends of narrow lanes, 28 m apart: by wheel alone the boat needs 60 m to come round. Whoever goes wide still gets there. */
const hairpins: Course = {
  id: 'hairpins', name: 'Four hairpins', kind: 'water', rides: ['boat'], laps: 2, w: 20, sea: 4,
  line: 'Off the mouth of Diversey Harbor. Turn the wheel and hold Space: the stern swings round and the boat slides about the buoy.',
  at: { x: 1597, z: -1452, look: [1640, -1400] },
  start: { x: 1704, z: -1328, yaw: E },
  gates: [
    { x: 1802, z: -1342, mark: 'left', yaw: N, w: 80, must: true },
    { x: 1722, z: -1370, mark: 'right', yaw: N, w: 80, must: true },
    { x: 1802, z: -1398, mark: 'left', yaw: N, w: 80, must: true },
    { x: 1684, z: -1396, mark: 'left', yaw: S, w: 60, must: true },
    { x: 1684, z: -1352, mark: 'left', yaw: S + 0.3, w: 40 },
    { x: 1742, z: -1328, yaw: E, w: 24 },
  ],
  medals: [130, 110, 95, 88],
};

const harbor: Course = {
  id: 'harbor', name: 'Harbor sprint', kind: 'water', rides: ['boat'], w: 16, sea: 2,
  line: 'Through Belmont Harbor from end to end. The sign says no wake. So does the harbormaster.',
  at: { x: 700, z: -3125, look: [690, -3080] },
  start: { x: 693, z: -3072, yaw: S + 0.72 },
  gates: [
    { x: 735, z: -3020, w: 16 }, { x: 786, z: -2958, w: 16 }, { x: 838, z: -2896, w: 18 },
    { x: 829, z: -2739, mark: 'left', yaw: S + 0.15, w: 24 },
    { x: 873, z: -2652, mark: 'left', yaw: S + 0.45, w: 24 },
    { x: 940, z: -2590, w: 18 },
    { x: 1006, z: -2505, mark: 'left', yaw: E - 0.6, w: 34 },
    { x: 1098, z: -2472, mark: 'right', yaw: E, w: 40 },
    { x: 1229, z: -2457, mark: 'left', yaw: E - 0.1, w: 26 },
    { x: 1332, z: -2441, w: 26, yaw: E },
  ],
  scene: warden,
  medals: [130, 110, 95, 88],
};

const bridges: Course = {
  id: 'bridges', name: 'Under the bridges', kind: 'water', rides: ['boat'], w: 16, sea: 1,
  line: 'The North Branch from Ashland Avenue to the turning basin, five bridges on the way. The one at Cortland Street was the first of its kind.',
  at: { x: -1590, z: -320, look: [-1590, -290] },
  start: { x: -1634, z: -270, yaw: E - 0.35 },
  gates: [
    { x: -1580, z: -245, w: 16, yaw: E - 0.25 },
    { x: -1533, z: -236, w: 13, yaw: E - 0.25, name: 'Ashland Avenue' }, { x: -1470, z: -178, w: 14, yaw: S + 0.2, name: 'Webster Avenue' },
    { x: -1448, z: -108, mark: 'left', w: 30 }, { x: -1412, z: -46, mark: 'right', w: 30 }, { x: -1356, z: 22, mark: 'left', w: 18 }, { x: -1317, z: 92, mark: 'right', w: 20 }, { x: -1268, z: 172, mark: 'left', w: 18 },
    { x: -1187, z: 300, w: 15 }, { x: -1181, z: 365, w: 15, name: 'Cortland Street' },
    { x: -1088, z: 500, w: 18, name: 'Bloomingdale Line' }, { x: -1010, z: 460, mark: 'left', w: 28 }, { x: -930, z: 428, mark: 'right', w: 28 }, { x: -850, z: 462, mark: 'left', w: 28 }, { x: -776, z: 524, mark: 'right', w: 28 }, { x: -704, z: 602, mark: 'left', w: 28 },
    { x: -655, z: 690, w: 18 }, { x: -637, z: 780, mark: 'right', w: 24 }, { x: -617, z: 868, mark: 'left', w: 24 }, { x: -590, z: 948, mark: 'right', w: 24 },
    { x: -578, z: 1016, w: 15, yaw: S, name: 'North Avenue' },
    { x: -650, z: 1110, mark: 'left', yaw: S, w: 34 }, { x: -600, z: 1172, mark: 'left', yaw: E, w: 34 },
    { x: -520, z: 1120, w: 22, yaw: E + 0.6 },
  ],
  medals: [200, 170, 150, 140],
};

/** Seven stars on the water, one degree of sky for every 17 m, and Polaris where the two at the end of the bowl point to. */
const dipper: Course = {
  id: 'dipper', name: 'The Big Dipper', kind: 'water', rides: ['boat'], w: 20, sea: 3, hour: 22,
  line: 'Seven stars on the black lake, and the boat draws the line from one to the next. The last two point to the finish, as they always have.',
  at: { x: 2145, z: 1640, look: [2300, 1600] },
  start: { x: 2222, z: 1700, yaw: -0.67 },
  gates: [
    { x: 2252, z: 1662, name: 'Alkaid' }, { x: 2342, z: 1567, name: 'Mizar' }, { x: 2419, z: 1548, name: 'Alioth' }, { x: 2513, z: 1531, name: 'Megrez' },
    { x: 2563, z: 1587, name: 'Phecda' }, { x: 2684, z: 1542, name: 'Merak' }, { x: 2660, z: 1451, name: 'Dubhe' },
    { x: 2548, z: 983, w: 26, name: 'Polaris' },
  ],
  scene: stars, fly: { ...CHART, s: 5.5 },
  medals: [100, 80, 70, 62],
};

const lakefront: Course = {
  id: 'lakefront', name: 'Oak Street and back', kind: 'water', rides: ['jetski'], w: 26, sea: 5,
  line: 'Down along the shore, back across the open lake. Longer than it looks from the path.',
  at: { x: 1345, z: -2405, look: [1420, -2430] },
  start: { x: 1410, z: -2392, yaw: E },
  gates: [
    { x: 1470, z: -2380 }, { x: 1480, z: -2090 }, { x: 1580, z: -1800 }, { x: 1690, z: -1505, name: 'Diversey Harbor' }, { x: 1640, z: -1220 }, { x: 1685, z: -920 }, { x: 1800, z: -610, name: 'Theater on the Lake' }, { x: 1880, z: -320 }, { x: 1905, z: -20 },
    { x: 2010, z: 250 }, { x: 2180, z: 440 }, { x: 2505, z: 560, name: 'North Avenue' }, { x: 2475, z: 800 }, { x: 2290, z: 960 }, { x: 2130, z: 1230 }, { x: 2190, z: 1520 },
    { x: 2310, z: 1700, mark: 'left', yaw: E, w: 60, must: true, name: 'Oak Street' },
    { x: 2420, z: 1470 }, { x: 2530, z: 1120 }, { x: 2590, z: 740, name: 'North Avenue' }, { x: 2440, z: 400 }, { x: 2220, z: 110 }, { x: 2070, z: -250 }, { x: 1950, z: -620, name: 'Theater on the Lake' }, { x: 1840, z: -980 }, { x: 1830, z: -1340 }, { x: 1780, z: -1680, name: 'Diversey Harbor' }, { x: 1670, z: -2000 }, { x: 1570, z: -2280 },
    { x: 1450, z: -2440, yaw: W, w: 28 },
  ],
  medals: [500, 430, 390, 360],
};

const waves: Course = {
  id: 'waves', name: 'Rough water', kind: 'water', rides: ['jetski'], laps: 2, w: 20, sea: 5,
  line: 'Ramps, booms to hop over, and a patch of steep waves off Theater on the Lake. A jet ski is provided. So is the water.',
  at: { x: 1752, z: -640, look: [1850, -650] },
  start: { x: 1902, z: -545, yaw: N },
  over: {
    ramps: [{ x: 1902, z: -676, yaw: N, l: 13, w: 9, h: 2.3 }, { x: 2076, z: -872, yaw: E, l: 13, w: 9, h: 2.3 }, { x: 2090, z: -512, yaw: W, l: 13, w: 9, h: 2.3 }],
    swell: { x: 2190, z: -690, yaw: N, l: 95, w: 52, h: 1.3, every: 17 },
    booms: [{ x: 1902, z: -632, yaw: N, w: 16 }, { x: 1922, z: -770, yaw: N, w: 16 }],
  },
  gates: [
    { x: 1902, z: -698, yaw: N, mark: 'ring', w: 11, y: [0, 7], rule: jumped },
    { x: 1950, z: -830, mark: 'right', yaw: E + 0.75, w: 34 },
    { x: 2098, z: -872, yaw: E, mark: 'ring', w: 11, y: [0, 7], rule: jumped },
    { x: 2170, z: -816, mark: 'right', yaw: E - 0.8, w: 34 },
    { x: 2204, z: -735, mark: 'left', yaw: S, w: 30 }, { x: 2178, z: -652, mark: 'right', yaw: S, w: 30 },
    { x: 2166, z: -556, mark: 'right', yaw: S - 0.8, w: 34 },
    { x: 2068, z: -512, yaw: W, mark: 'ring', w: 11, y: [0, 7], rule: jumped },
    { x: 1944, z: -548, mark: 'right', yaw: W - 0.8, w: 34 },
    { x: 1902, z: -588, yaw: N, w: 24 },
  ],
  medals: [130, 110, 95, 88],
};

const swans: Course = {
  id: 'swans', name: 'Swan boat derby', kind: 'water', rides: ['swan'], laps: 2, w: 12, sea: 1,
  line: 'Twice around the island in South Pond at a brisk pedal. The real swans were here first.',
  at: { x: 1466, z: 264, look: [1470, 290] },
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
  medals: [130, 110, 95, 88],
};

export const WATER: Course[] = [
  oval, hairpins, harbor, waves, swans, bridges, dipper, lakefront,
  back(oval, 'oval-back', 'Last laps', 'The first course the other way round. Everything you know is on the wrong side.', { x: 2286, z: 915, yaw: N }, [130, 110, 95, 88]),
  back(hairpins, 'hairpins-back', 'Four hairpins, reversed', 'The same buoys from the other side. The tight end now comes first.', { x: 1758, z: -1330, yaw: W }, [130, 110, 95, 88]),
  back(harbor, 'harbor-back', 'Late for supper', 'From the lake into the harbor, and still at full speed at the last dock.', { x: 1375, z: -2441, yaw: W }, [130, 110, 95, 88], { x: 690, z: -3076, w: 18, yaw: 0.72, mark: 'arch' }),
];
