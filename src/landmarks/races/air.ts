import type { Course, Gate } from '../../game/race';
import type { Vehicle } from '../../game/vehicles';

/** Bank from level, 0 to a half turn, whichever way. */
const bank = (v: Vehicle | null) => (v ? Math.abs(Math.atan2(Math.sin(v.roll), Math.cos(v.roll))) : 0);
/** Blue pylons are passed with level wings, orange ones on edge. */
const BLUE = 0x2f7fd0, ORANGE = 0xf0691e;
const flat = (x: number, z: number, yaw?: number): Gate => ({ x, z, yaw, tint: BLUE, rule: (v) => (bank(v) > 0.7 ? 'Wings level at the blue ones' : null) });
const edge = (x: number, z: number, yaw?: number): Gate => ({ x, z, yaw, tint: ORANGE, rule: (v) => (Math.abs(bank(v) - Math.PI / 2) > 0.6 ? 'On edge at the orange ones: hold the trick key' : null) });
const N = 0, S = Math.PI, W = Math.PI / 2, E = -Math.PI / 2;

/** On the grass by the seaplane jetty. */
const HOME = { x: 1726, z: -622, look: [1750, -612] as [number, number] };

/** Courses for the seaplane, in world metres on the real map. All of them start afloat, so that everybody has the same takeoff. */
export const AIR: Course[] = [
  {
    id: 'pylons', name: 'Pylon laps', kind: 'air', rides: ['plane'], laps: 2, w: 40, mark: 'pylons', miss: 3, sea: 3,
    line: 'Twice around the lake off North Avenue. Low is fast, and there is nothing out there to hit.',
    at: HOME, start: { x: 2180, z: 130, yaw: N },
    gates: [
      { x: 2180, z: -400, yaw: N }, { x: 2300, z: -560, yaw: E }, { x: 2420, z: -400, yaw: S }, { x: 2420, z: 10, yaw: S }, { x: 2300, z: 170, yaw: W },
      { x: 2180, z: 10, yaw: N },
    ].map((g) => ({ ...g, y: [0, 27] as [number, number] })),
    medals: [102, 79, 65, 60],
  },
  {
    id: 'edges', name: 'Knife and butter', kind: 'air', rides: ['plane'], laps: 2, w: 28, mark: 'pylons', miss: 3, sea: 3,
    line: 'Level through the blue gates, on edge through the orange ones. The beach is watching.',
    at: { x: 2300, z: 742, look: [2420, 560] }, start: { x: 2560, z: 830, yaw: N },
    gates: [flat(2560, 600, N), edge(2560, 420, N), flat(2560, 220, N), flat(2700, 40, E), flat(2840, 220, S), edge(2840, 420, S), flat(2840, 640, S), flat(2700, 800, W)].map((g) => ({ ...g, y: [0, 27] as [number, number] })),
    medals: [110, 85, 68, 62],
  },
  {
    id: 'shore', name: 'Shoreline run', kind: 'air', rides: ['plane'], w: 46, mark: 'pylons', miss: 3, sea: 3,
    line: 'Belmont to Oak Street with the floats nearly in the water. Mind the hook at North Avenue.',
    at: { x: 1322, z: -2372, look: [1420, -2400] }, start: { x: 1560, z: -2560, yaw: S + 0.12 },
    gates: [[1610, -2230], [1690, -1900], [1880, -1530], [1810, -1240], [1840, -1000], [1990, -700], [2010, -400], [2070, -60], [2210, 280], [2540, 560], [2470, 860], [2210, 1080], [2170, 1400], [2310, 1740]].map(([x, z]) => ({ x, z, y: [0, 24] as [number, number] })),
    medals: [130, 96, 80, 73.5],
  },
  {
    id: 'towers', name: 'Gold Coast slalom', kind: 'air', rides: ['plane'], w: 40, mark: 'ring', miss: 4, sea: 3,
    line: 'In and out between the towers at the height of the penthouses. Wave to nobody in particular.',
    at: { x: 2106, z: 1000, look: [2200, 1010] }, start: { x: 2560, z: 1010, yaw: W - 0.05 },
    gates: [
      { x: 1928, z: 1054, yaw: W, y: [84, 124] }, { x: 1850, z: 1190, yaw: S, y: [84, 124] }, { x: 1950, z: 1375, yaw: E, y: [84, 124] },
      { x: 2068, z: 1480, yaw: S, y: [80, 120] }, { x: 2012, z: 1592, yaw: W, w: 38, y: [78, 116] }, { x: 1958, z: 1700, yaw: S, y: [82, 122] }, { x: 2050, z: 1818, yaw: E, y: [82, 122] },
      { x: 2340, z: 1820, yaw: E, w: 46, y: [0, 27], mark: 'pylons' },
    ],
    medals: [56, 47, 38.5, 35.5],
  },
  {
    id: 'river', name: 'River run', kind: 'air', rides: ['plane'], w: 38, mark: 'ring', miss: 4, sea: 1,
    line: 'Down the North Branch, over every bridge, round the turning basin and away along the canal.',
    at: { x: -1700, z: -330, look: [-1690, -270] }, start: { x: -1902, z: -380, yaw: -2.35 },
    gates: [[-1790, -284], [-1545, -245], [-1420, -60], [-1215, 215], [-1165, 420], [-1040, 490], [-920, 415], [-740, 590], [-640, 820], [-575, 1010], [-470, 1062], [-370, 1140], [-210, 1420], [-70, 1650]].map(([x, z]) => ({ x, z, y: [4, 42] as [number, number] })),
    medals: [88, 68, 56, 51.5],
  },
  {
    id: 'lamps', name: 'String of lamps', kind: 'air', rides: ['plane'], w: 34, mark: 'ring', miss: 3, sea: 2, hour: 22,
    line: 'Ten bright rings over the black lake, up and down between Belmont and Diversey. Always at night.',
    at: { x: 1748, z: -1532, look: [1850, -1540] }, start: { x: 1960, z: -1240, yaw: N },
    gates: ([[1960, -1600, 22], [2020, -1880, 48], [2160, -2080, 80], [2360, -2160, 58], [2520, -2020, 34], [2540, -1780, 62], [2420, -1600, 96], [2240, -1520, 70], [2100, -1380, 38], [1960, -1200, 20]] as const).map(([x, z, y]) => ({ x, z, y: [y - 17, y + 17] as [number, number] })),
    medals: [67, 55, 46, 42.5],
  },
  {
    id: 'postcards', name: 'Postcard run', kind: 'air', rides: ['plane'], w: 60, mark: 'ring', miss: 5, sea: 3,
    line: 'The long way round: the conservatory, the Elks, the Biograph, the ballpark, two harbors, and home. About three minutes.',
    at: HOME, start: { x: 2240, z: -840, yaw: W },
    gates: ([[1598, -798, 45], [1223, -426, 60], [858, -1369, 88], [19, -717, 55], [-462, -3128, 75], [990, -2600, 60], [1380, -1056, 50]] as const).map(([x, z, y]) => ({ x, z, y: [y - 30, y + 30] as [number, number] } as Gate)).concat({ x: 2330, z: 250, yaw: S, w: 46, y: [0, 27], mark: 'pylons' }),
    medals: [245, 212, 178, 166],
  },
];
