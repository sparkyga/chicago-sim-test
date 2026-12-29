/** One stretch of a way below the ground: points of its middle as x, z and height of the floor, then half its width to the left and to the right where that differs from `half`. `roof` is the
 *  height of the ceiling at both ends where the ground stays whole above it, `steps` a stair, `face` the way along the portal at both ends where it does not stand square to the passage, `lawn` a
 *  strip of ground before a wall, `free` a side on which the ground comes down to the way by itself. Stretches may begin inside of others or open into their sides: there is no wall there. */
export interface Run { at: (readonly [number, number, number, number?, number?])[]; half: number; roof?: readonly [number, number]; steps?: true; lawn?: true; free?: 'left' | 'right'; face?: readonly [readonly [number, number] | null, readonly [number, number] | null] }
/** `at` is where the site stands. `wings`: how far the walls run on beside the portals, to the left and the right of the first and of the last, metres from the middle, as one goes from the first
 *  to the last. `tidy`: so many metres beside the way no
 *  mapped wall or fence and no yard stays, 2.6 if nothing is said. After a change of anything here run pipeline/build_passages.py. */
export interface Passage { id: string; what: string; at: [number, number]; also?: [number, number][]; paint?: 'cream' | 'grey' | 'white'; mural?: true; tidy?: number; wings?: readonly [readonly [number, number], readonly [number, number]]; runs: Run[] }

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
      { half: 1.35, roof: [3.4, 3.2], face: [null, [0.243, 0.97]], at: [[2062.05, 1757, 1], [2079.4, 1754.9, 1], [2139.69, 1744.89, 0.9]] },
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
{ half: 1.9, face: [null, [0.602, 0.799]], at: [[2171.9, 2117.5, 3.82], [2172.2, 2110, 3.95], [2173.2, 2101, 4.15], [2174.6, 2090, 4.3], [2175.9, 2078, 4.38], [2178, 2060, 4.4], [2180.5, 2048, 4.4], [2182.7, 2037.4, 4.3], [2184.2, 2030, 3.2], [2186.3, 2020, 2], [2187.5, 2013.5, 1.15], [2188.2, 2010, 1.1, 1.7, 1.7]] },
      { half: 2.4, at: [[2220.4, 1985.7, 0.9, 2.2, 2.2], [2226.4, 1980.6, 0.78], [2229.4, 1977.9, 0.68], [2232, 1975.6, 0.58]] },
    ],
  },
  {
    id: 'lasalle', at: [1719.6, 818], paint: 'white', mural: true, wings: [[13, 15], [18, 15]], what: 'The Lincoln Park Fitness Course below LaSalle Drive, the way to North Avenue Beach. Both walls are painted, one with a day and one with a night: the painting here is not that of the city',
    runs: [
      { half: 3.2, roof: [5.45, 5.35], face: [[-0.85, -0.527], [-0.921, -0.39]], at: [[1717.6, 835.9, 2.68], [1721.8, 799.9, 2.86]] },
      { half: 3.2, face: [null, [-0.85, -0.527]], at: [[1717.2, 839.3, 2.75], [1717.6, 835.9, 2.68]] },
      { half: 3.2, face: [[-0.921, -0.39], null], at: [[1721.8, 799.9, 2.86], [1722.2, 796.4, 2.92]] },
    ],
  },
  {
    id: 'lasallepark', at: [1575, 742], paint: 'white', wings: [[12, 14], [15, 12]], what: 'The broad path below LaSalle Drive between the statues and the park around the Farm',
    runs: [
      { half: 3.9, roof: [6.65, 6.05], face: [[0.963, 0.268], [0.957, 0.29]], at: [[1573, 724.7, 4.32], [1577.1, 759.5, 3.6]] },
      { half: 3.9, face: [null, [0.963, 0.268]], at: [[1572.6, 721.2, 4.4], [1573, 724.7, 4.32]] },
      { half: 3.7, face: [[0.957, 0.29], null], at: [[1577.1, 759.5, 3.6, 3.9, 3.9], [1577.7, 763, 3.63]] },
    ],
  },
  {
    id: 'fullerton', at: [1437, -653.8], paint: 'grey', wings: [[11, 0], [9, 11]], what: 'The Lincoln Park Fitness Course below Fullerton Avenue, a step above the water of the lagoon, along the wall of the terrace; a stair leads down from the sidewalk',
    runs: [
      { half: 3.25, roof: [3.35, 3.25], face: [[0.98, -0.197], [0.977, -0.214]], at: [[1433.9, -667.8, 0.4], [1440.2, -639.8, 0.3]] },
      { half: 3.1, free: 'right', face: [null, [0.98, -0.197]], at: [[1427.4, -700, 1.75, 3.3, 1.4], [1429.1, -692, 1.35, 3.1, 1.4], [1430.6, -684, 0.95, 3.1, 1.4], [1431.8, -678, 0.68, 3.1, 1.4], [1433.1, -671.5, 0.44, 3.1, 1.8], [1433.9, -667.8, 0.4, 3.25, 3.25]] },
      { half: 3.1, free: 'right', face: [[0.977, -0.214], null], at: [[1440.2, -639.8, 0.3, 3.25, 3.25], [1440.9, -636.6, 0.32, 3.1, 2.2], [1441.3, -634.5, 0.35, 3.1, 1.9], [1442.6, -628.5, 0.6, 3.1, 1.6], [1443.7, -623, 0.74, 3.1, 1.6], [1446.4, -612, 1.15, 3.1, 1.6], [1449.1, -600, 1.78, 3.1, 1.6], [1451.3, -590, 2.25, 3.1, 1.6], [1452.9, -583, 2.65, 3.1, 1.6]] },
      { half: 1.4, steps: true, at: [[1422.6, -667.7, 4], [1430.2, -669.1, 0.55]] },
      { half: 1.4, at: [[1430.2, -669.1, 0.5], [1431.4, -669.3, 0.45]] },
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
    id: 'stockton', tidy: 6, at: [1231.3, 45.8], paint: 'grey', wings: [[0, 0], [8.4, 7.5]], what: 'The path from the zoo below Stockton Drive',
    runs: [
      { half: 2.5, roof: [6.95, 6.95], at: [[1236.8, 41.35, 4.6], [1225.9, 50.25, 4.66]] },
      { half: 2.5, at: [[1240, 38.8, 4.62, 4.8, 3.3], [1238.5, 40, 4.61], [1236.8, 41.35, 4.6]] },
      { half: 2.5, at: [[1225.9, 50.25, 4.66], [1223.1, 52.5, 4.64]] },
    ],
  },
  {
    id: 'pond', tidy: 6, at: [932.4, -1089.2], paint: 'grey', what: 'The path to North Pond below Stockton Drive, its walls bent outward at both ends',
    runs: [
      { half: 1.5, roof: [6.4, 6.4], at: [[939.4, -1089.2, 3.88], [925.4, -1089.2, 3.82]] },
      { half: 3, at: [[944.2, -1089.2, 3.92, 5, 5.4], [943.3, -1089.2, 3.9, 3.7, 4.2], [941.8, -1089.2, 3.88, 2.9, 3.3], [939.4, -1089.2, 3.88, 2.9, 3.2]] },
      { half: 2.8, at: [[925.4, -1089.2, 3.82, 2.8, 2.4], [922.6, -1089.2, 3.82, 2.8, 2.5], [921.2, -1089.2, 3.84, 3.9, 3.4], [920.6, -1089.2, 3.85, 4.9, 4.6]] },
    ],
  },
  {
    id: 'conservatory', tidy: 6, at: [1180.4, -379.3], paint: 'grey', what: 'The path below Stockton Drive north of the zoo, its walls bent outward at both ends',
    runs: [
      { half: 1.45, roof: [5.85, 5.85], at: [[1173.6, -379.3, 3.58], [1187, -379.3, 3.55]] },
      { half: 2.5, at: [[1168.9, -379.3, 3.7, 4.8, 4.8], [1169.7, -379.3, 3.66, 3.1, 3.3], [1171, -379.3, 3.6, 2.5, 2.6], [1173.6, -379.3, 3.58, 2.5, 2.4]] },
      { half: 2.5, at: [[1187, -379.3, 3.55, 2.9, 2.3], [1189.7, -379.3, 3.55, 2.9, 2.6], [1190.9, -379.3, 3.56, 3.8, 3.3], [1191.6, -379.3, 3.6, 5, 4.6]] },
    ],
  },
  // The station of the Metra at Clybourn: a court between the two railroads, and from it a tunnel to each of the outer platforms, where a stair goes up.
  {
    id: 'clybourn', at: [-1509, 296], also: [[-1520, 304]], paint: 'white', wings: [[6.9, 9], [0, 0]], what: 'Clybourn station, to the platform of the Kenosha line',
    runs: [
      { half: 1.3, roof: [7, 7], at: [[-1515.6, 299.55, 4.45], [-1501.9, 292.2, 4.45]] },
      { half: 1.3, at: [[-1521.45, 302.55, 4.47], [-1515.6, 299.55, 4.45]] },
      { half: 1.05, roof: [7, 7], at: [[-1502.25, 291.9, 4.44], [-1500.65, 296.2, 4.44]] },
      { half: 1.05, steps: true, at: [[-1498.55, 301.9, 8.25], [-1500.65, 296.2, 4.44]] },
    ],
  },
  {
    id: 'clybournwest', at: [-1534, 309], also: [[-1520, 304]], paint: 'white', wings: [[9, 6.5], [0, 0]], what: 'Clybourn station, to the platform of the Harvard line',
    runs: [
      { half: 1.3, roof: [7, 7], at: [[-1527.3, 305.55, 4.45], [-1541, 312.05, 4.45]] },
      { half: 1.3, at: [[-1521.45, 302.55, 4.47], [-1527.3, 305.55, 4.45]] },
      { half: 1.05, roof: [7, 7], at: [[-1541.35, 311.7, 4.44], [-1538.6, 315.8, 4.44]] },
      { half: 1.05, steps: true, at: [[-1535.1, 321, 8.25], [-1538.6, 315.8, 4.44]] },
    ],
  },
];
