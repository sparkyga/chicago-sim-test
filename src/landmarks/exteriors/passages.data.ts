/** One stretch of a way below the ground: points of its middle as x, z and height of the floor, then half its width to the left and to the right where that differs from `half`. `roof` is the
 *  height of the ceiling at both ends where the ground stays whole above it, `steps` a stair, `face` the way along the portal at both ends where it does not stand square to the passage, `lawn` a
 *  strip of ground before a wall. Stretches may begin inside of others or open into their sides: there is no wall there. */
export interface Run { at: (readonly [number, number, number, number?, number?])[]; half: number; roof?: readonly [number, number]; steps?: true; lawn?: true; face?: readonly [readonly [number, number] | null, readonly [number, number] | null] }
/** `at` is where the site stands. `wings`: how far the walls run on beside the portals, to the left and the right of the first and of the last, metres from the middle, as one goes from the first
 *  to the last. After a change of anything here run pipeline/build_passages.py. */
export interface Passage { id: string; what: string; at: [number, number]; also?: [number, number][]; paint?: 'cream' | 'grey' | 'white'; mural?: true; wings?: readonly [readonly [number, number], readonly [number, number]]; runs: Run[] }

/** Places, widths, stairs and the lie of the walls come from the survey, OpenStreetMap and the county's pictures from the air of 2025. How it looks inside follows a photo of one of them (Wikimedia Commons, "Tunnel
 *  (2835193015)"): walls painted cream above a damp foot, a flat ceiling, round lamps high on one side, a pipe on the other. */
export const PASSAGES: Passage[] = [
  {
    id: 'north', at: [1990, 975.6], paint: 'cream', what: 'North Avenue to the beach: a ramp along the inner drive with a stair beside it, 68 m of tunnel, two ramps that part before the lawn',
    runs: [
      { half: 1.9, roof: [3.4, 3.4], at: [[1956.7, 976, 0.95], [2024, 975.1, 1]] },
      { half: 1.55, at: [[1937.7, 935, 3.98], [1940.2, 941, 3.5], [1943.7, 950, 2.8], [1947.1, 959, 2.1], [1950.7, 969, 0.96], [1953.4, 976, 0.95, 1.75, 1.75], [1956.7, 976, 0.95, 1.9, 1.9]] },
      { half: 2.3, at: [[2024, 975.1, 1, 1.9, 1.9], [2027.6, 975, 1.04, 2.5, 2.6]] },
      { half: 1.75, at: [[2026.4, 974.4, 0.99], [2030.2, 970.5, 1.4], [2036.2, 963.6, 2.2], [2042, 957.1, 3.45]] },
      { half: 1.75, at: [[2026.4, 975.8, 0.99], [2030.6, 980.4, 1.4], [2038, 987.6, 2.35], [2046.2, 995.8, 3.4]] },
      { half: 1.2, steps: true, at: [[1946, 966.2, 4.1], [1949.2, 973, 0.92]] },
      { half: 1.2, at: [[1949.2, 973, 0.92], [1952.2, 976, 0.92]] },
    ],
  },
  {
    id: 'division', at: [2101, 1751], paint: 'cream', what: 'Division Street to the lake: stairs only. One flight at the inner drive, one on the strip between the two roads, two at the lake',
    runs: [
      { half: 1.35, roof: [3.4, 3.2], at: [[2062, 1757, 1], [2079.4, 1754.9, 1], [2139.5, 1744.8, 0.9]] },
      { half: 1.2, steps: true, at: [[2061.7, 1764.1, 4], [2061, 1758.6, 1]] },
      { half: 1.2, at: [[2061, 1758.6, 1], [2060.7, 1755.6, 1]] },
      { half: 1, steps: true, at: [[2078.1, 1745.6, 4], [2079, 1751.5, 1]] },
      { half: 1, at: [[2079, 1751.5, 1], [2079.3, 1753.55, 1]] },
      { half: 1.2, steps: true, at: [[2139.05, 1737, 3.8], [2140.35, 1742.6, 0.9]] },
      { half: 1.2, at: [[2140.35, 1742.6, 0.9], [2141.3, 1746.4, 0.9]] },
      { half: 1.2, steps: true, at: [[2142.8, 1751.8, 3.7], [2141.3, 1746.4, 0.9]] },
    ],
  },
  {
    id: 'oak', at: [2204, 1998], paint: 'cream', what: 'Oak Street to the beach: a long ramp beside the road, 40 m of tunnel, a court that runs on below the Lakefront Trail',
    runs: [
      { half: 1.7, roof: [3.55, 3.3], at: [[2188.2, 2010, 1.1], [2220.4, 1985.7, 0.9]] },
      { half: 1.7, at: [[2175.3, 2068, 2.85], [2177.3, 2059, 2.6], [2179.7, 2048, 2.25], [2182.2, 2036, 1.85], [2184.9, 2022, 1.4], [2186.6, 2012.6, 1.12], [2188.2, 2010, 1.1]] },
      { half: 1.9, at: [[2220.4, 1985.7, 0.9, 1.7, 1.7], [2222.6, 1984, 0.88], [2226.4, 1980.6, 0.78]] },
    ],
  },
  {
    id: 'lasalle', at: [1719.6, 818], paint: 'white', mural: true, wings: [[13, 15], [18, 15]], what: 'The Lincoln Park Fitness Course below LaSalle Drive, the way to North Avenue Beach. Both walls are painted, one with a day and one with a night: the painting here is not that of the city',
    runs: [
      { half: 3.2, roof: [5.45, 5.35], face: [[-0.85, -0.527], [-0.921, -0.39]], at: [[1717.6, 835.9, 2.68], [1721.8, 799.9, 2.86]] },
      { half: 3.2, face: [null, [-0.85, -0.527]], at: [[1717.1, 840, 2.76], [1717.6, 835.9, 2.68]] },
      { half: 3.2, face: [[-0.921, -0.39], null], at: [[1721.8, 799.9, 2.86], [1722.3, 795.6, 2.95]] },
    ],
  },
  {
    id: 'lasallepark', at: [1575, 742], paint: 'white', wings: [[12, 14], [15, 12]], what: 'The broad path below LaSalle Drive between the statues and the park around the Farm',
    runs: [
      { half: 3.9, roof: [6.65, 6.05], face: [[0.963, 0.268], [0.957, 0.29]], at: [[1573, 724.7, 4.32], [1577.1, 759.5, 3.6]] },
      { half: 3.9, face: [null, [0.963, 0.268]], at: [[1572.5, 720.6, 4.42], [1573, 724.7, 4.32]] },
      { half: 3.7, face: [[0.957, 0.29], null], at: [[1577.1, 759.5, 3.6, 3.9, 3.9], [1577.8, 764, 3.64]] },
    ],
  },
  {
    id: 'fullerton', at: [1437, -653.8], paint: 'grey', wings: [[6, 11], [8, 8]], what: 'The Lincoln Park Fitness Course below Fullerton Avenue, a step above the water of the lagoon',
    runs: [
      { half: 3.25, roof: [3.35, 3.25], face: [[0.98, -0.197], [0.977, -0.214]], at: [[1433.9, -667.8, 0.4], [1440.2, -639.8, 0.3]] },
      { half: 3.1, face: [null, [0.98, -0.197]], at: [[1430.6, -684, 0.95], [1431.8, -678, 0.68], [1433.1, -671.5, 0.44], [1433.9, -667.8, 0.4, 3.25, 3.25]] },
      { half: 3.1, face: [[0.977, -0.214], null], at: [[1440.2, -639.8, 0.3, 3.25, 3.25], [1441.3, -634.5, 0.35], [1442.6, -628.5, 0.6], [1443.7, -623, 0.74]] },
    ],
  },
  {
    id: 'addison', at: [530, -3275], paint: 'cream', what: 'Addison Street to the lake: two narrow ramps in a trench between the inner drive and the Drive, 35 m of tunnel, a ramp to each side and a stair',
    runs: [
      { half: 1.6, roof: [3.35, 3.4], at: [[513.9, -3267.6, 1.05], [545.9, -3281.95, 0.95]] },
      { half: 1, at: [[499.6, -3296.2, 3.95], [504.7, -3285.2, 2.85], [509.4, -3275, 1.8], [512.15, -3269.1, 1.05], [513.85, -3265.4, 1.05], [517, -3258.5, 1.75], [520.8, -3249.7, 2.65], [526, -3238, 3.98]] },
      { half: 1.6, at: [[545.9, -3281.95, 0.95], [549, -3283.3, 0.98]] },
      { half: 1.5, at: [[548, -3282.2, 0.94], [546.4, -3288, 1.35], [545.1, -3292, 1.8], [543.9, -3298.5, 2.45], [542.9, -3306, 3.05], [541.6, -3314.5, 3.75]] },
      { half: 1.5, at: [[547.6, -3282, 0.94], [550.2, -3278.4, 1.2], [553.4, -3274, 1.8], [557.6, -3269, 2.4], [562.4, -3263.6, 3.05], [567, -3258.2, 3.6]] },
      { half: 1.3, steps: true, at: [[555.9, -3286.6, 4.05], [550.6, -3284.1, 0.96]] },
      { half: 1.3, at: [[550.6, -3284.1, 0.93], [548.4, -3283, 0.93]] },
    ],
  },
  {
    id: 'stockton', at: [1231.3, 45.8], paint: 'grey', wings: [[5, 5], [5, 5]], what: 'The path from the zoo below Stockton Drive',
    runs: [
      { half: 2.4, roof: [6.95, 6.95], at: [[1236.4, 42, 4.6], [1225.9, 49.9, 4.66]] },
      { half: 2.4, at: [[1239.7, 39.4, 4.62], [1236.4, 42, 4.6]] },
      { half: 2.4, at: [[1225.9, 49.9, 4.66], [1222.7, 52.3, 4.64]] },
    ],
  },
  {
    id: 'pond', at: [932.4, -1088.8], paint: 'grey', wings: [[4.5, 4.5], [4.5, 4.5]], what: 'The path to North Pond below Stockton Drive',
    runs: [
      { half: 1.5, roof: [6.4, 6.4], at: [[939.4, -1088.8, 3.9], [925.6, -1088.9, 3.82]] },
      { half: 1.5, at: [[943.6, -1088.7, 3.86], [939.4, -1088.8, 3.9]] },
      { half: 1.5, at: [[925.6, -1088.9, 3.82], [921.6, -1088.6, 3.84]] },
    ],
  },
  {
    id: 'conservatory', at: [1180.8, -379], paint: 'grey', wings: [[4.5, 4.5], [4.5, 4.5]], what: 'The path below Stockton Drive north of the zoo',
    runs: [
      { half: 1.45, roof: [5.85, 5.85], at: [[1174, -379, 3.55], [1187.4, -379, 3.55]] },
      { half: 1.45, at: [[1169.8, -379, 3.6], [1174, -379, 3.55]] },
      { half: 1.45, at: [[1187.4, -379, 3.55], [1191.6, -379, 3.58]] },
    ],
  },
];
