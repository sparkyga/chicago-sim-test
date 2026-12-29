/** A street below the Drive, seen along `dir` from `at`: s metres along it and o across, to the right positive. */
export interface Side { /** Along the foot of the wall: s, o and height of the roadway beside it. Both sides have as many points; pairs of them are the cross-sections of the cut. */ line: [s: number, o: number, y: number][]; /** The walk before the wall is laid as far as this o, of this ground: one number, or one for each point of the line; `curb` where the map has none and the roadway goes right up to it. */ walk: number | number[]; kind?: 'trail'; curb?: boolean; /** The wall goes on in one of `walls`, at the first or the last end, and does not come down there. */ on?: 'end' }
export interface Under {
  id: string; at: [number, number]; dir: [number, number]; left: Side; right: Side;
  /** What carries the roadway: beams of concrete, girders of steel that grow toward the walls, or an arched slab. */ span: 'beams' | 'girders' | 'arch';
  /** Colors of walls, beams and parapet. */ wall: number; beam: number; rail: number;
  /** Walls that hold the bank of the Drive farther along: x, z and height of the ground at their foot, the bank to the right (1) or left (-1) of the way. */ walls?: [side: 1 | -1, line: [x: number, z: number, y: number][]][];
  /** The other banks are lawn, as far as this from the middle. */ lawn?: number;
  /** Pictures on the walls. */ art?: 'views' | 'worlds';
}
/** The spans are those of the bridge records: at Belmont beams of concrete (1940), at Fullerton rigid frames of steel, at LaSalle Drive an arched slab. The walls stand where the survey's walks end. */
export const UNDER_DRIVE: Under[] = [
  { id: 'irving', at: [440, -3849], dir: [1, 0], span: 'beams', wall: 0xaaa496, beam: 0x97917f, rail: 0xb9b2a0, lawn: 60,
    left: { line: [[-31, -9.4, 3.5], [-21.5, -9.3, 3.3], [0, -9.6, 3.22], [21, -10.3, 3.2], [30, -10.6, 3.48]], walk: [-6.2, -6.2, -6.2, -7.7, -7.7] },
    right: { line: [[-31, 10.2, 3.5], [-21.5, 9.2, 3.3], [0, 9.0, 3.22], [21, 8.7, 3.2], [30, 8.7, 3.48]], walk: 6.3 } },
  { id: 'belmont', at: [966, -2273], dir: [0.866, -0.5], span: 'beams', wall: 0xaaa496, beam: 0xa39b87, rail: 0xbdb5a2, art: 'views',
    left: { line: [[-26, -10.6, 2.75], [-17.5, -9.4, 2.6], [-2, -9.3, 2.55], [14.5, -9.5, 2.55], [18.6, -12.95, 2.62]], walk: -6.2, on: 'end' },
    right: { line: [[-20, 13.4, 2.72], [-12, 12.2, 2.65], [2, 12.1, 2.6], [17, 12.1, 2.62], [19.6, 16.05, 2.65]], walk: 11.1, curb: true, on: 'end' },
    walls: [[-1, [[975.6, -2293.5, 2.7], [973.8, -2299.2, 2.85], [972, -2304, 2.9], [970.2, -2309, 2.95], [968.2, -2314.5, 3.05], [966.6, -2320, 3.05], [965.2, -2325, 3.1], [963.6, -2331, 3.15]]],
      [1, [[991, -2268.9, 2.65], [994.5, -2267.2, 2.75], [997, -2263.2, 2.85], [1000.2, -2259.2, 2.95], [1002.3, -2255.2, 3.0], [1004.7, -2251.2, 3.05], [1007.4, -2247.2, 3.1], [1012.4, -2243.2, 3.15], [1017.2, -2239.2, 3.2], [1020.4, -2235, 3.25], [1024, -2230.6, 3.35]]]] },
  { id: 'fullerton', at: [1554, -679], dir: [0.971, -0.238], span: 'girders', wall: 0xb0aa9b, beam: 0x5c6a60, rail: 0xc4bba6, art: 'worlds', lawn: 60,
    left: { line: [[-24, -12.3, 4.15], [-13.2, -12.1, 3.86], [0, -12.1, 3.85], [17, -12.1, 3.78], [26, -12.2, 4.05]], walk: -8.6, kind: 'trail' },
    right: { line: [[-24, 12.7, 4.05], [-13.2, 12.6, 3.9], [0, 12.6, 3.9], [17, 12.6, 3.85], [26, 12.6, 4.0]], walk: 9.4 } },
  { id: 'lasalle', at: [1964, 785], dir: [0.56, -0.829], span: 'arch', wall: 0xb5ad9b, beam: 0xaca38f, rail: 0xc4bba6, lawn: 70,
    left: { line: [[-14, -25.4, 3.9], [-5, -21.4, 3.45], [12, -21.4, 3.2], [35, -21.2, 3.1], [44, -23.5, 3.6]], walk: -20.4, curb: true },
    right: { line: [[-36, 7.6, 2.97], [-26.5, 7.9, 2.95], [-8, 8.1, 2.9], [11.5, 8.3, 2.85], [20, 8.6, 2.88]], walk: [3.5, 5, 6.5, 6.5, 7.1] } },
];

export const HARBOR_PATH: [x: number, z: number, y: number][] = [[1466.5, -1377.6, 2.2], [1472.8, -1378.9, 2.1], [1496, -1378.9, 2.15], [1517.8, -1378.8, 2.4], [1520, -1376.8, 2.5]];
/** Abutments and corners drawn by hand, as in WALLS: at Damen Avenue south of the river, the Kennedy over Fullerton Avenue, the path over the Kennedy at Milwaukee Avenue, the railroad at Augusta Boulevard,
 *  and the path below the Drive at the mouth of Diversey Harbor. */
export const ABUTMENTS: [side: 1 | -1, reach: number, line: [x: number, z: number, y: number][]][] = [
  [1, 4, [[-2343.2, -855.6, 4.35], [-2323.4, -855.6, 4.3]]],
  [-1, 4, [[-2788.2, -570.8, 5.3], [-2784.5, -574.3, 5.2], [-2782.3, -576.2, 5.1], [-2775, -576.8, 4.9], [-2766.7, -576.8, 4.75], [-2757, -576.6, 4.6], [-2746, -574.4, 4.5], [-2737, -571.2, 4.5], [-2733.3, -574.6, 4.4], [-2728, -578.6, 4.3], [-2721.6, -579.8, 4.25], [-2716, -580.4, 4.2]]],
  [1, 4, [[-2724.8, -527.3, 4.7], [-2718.5, -530.2, 4.5], [-2712, -534.6, 4.3], [-2707, -537.6, 4.2], [-2702, -535, 4.2], [-2693, -530.4, 4.2], [-2688, -531.4, 4.2], [-2682, -535, 4.05], [-2677.5, -532.6, 4.0], [-2674.2, -530.6, 3.95], [-2666.4, -530, 3.9], [-2661.4, -533.5, 3.85], [-2658.6, -536.6, 3.8], [-2656.2, -540, 3.75]]],
  [-1, 3, [[-827.8, 2218.6, 0.3], [-825.6, 2227.4, 0.05], [-823.1, 2237, 0]]],
  [1, 3, [[-878.4, 2222.4, 0.35], [-877, 2229, 0.05], [-874.6, 2239.4, 0]]],
  [1, 4, HARBOR_PATH],
  [1, 5.4, [[-658, 2246.3, 4.3], [-653.2, 2246.5, 4.05], [-645, 2247.8, 3.65], [-636.2, 2247.9, 3.55], [-635.7, 2253, 4.0], [-635.6, 2264, 4.5]]],
];
