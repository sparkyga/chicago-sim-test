import type { Draw } from './kit';

/** One stretch of a way below the ground: points of its middle as x, z and height of the floor, then half its width to the left and to the right where that differs from `half`. `roof` is the
 *  height of the ceiling where the ground stays whole above it, `steps` a stair. Stretches may begin inside of others: then there is no wall between them. */
export interface Run { at: (readonly [number, number, number, number?, number?])[]; half: number; roof?: number; steps?: true }
/** `at` is where the site stands, `also` other blocks from which one looks at it. `mural` is painted on the walls, left and right. After a change of the runs: pipeline/build_passages.py. */
export interface Passage { id: string; what: string; at: [number, number]; also?: [number, number][]; paint?: 'cream' | 'grey' | 'white'; mural?: [Draw, Draw]; runs: Run[] }

export const PASSAGES: Passage[] = [
  {
    id: 'north', at: [1990, 975.6], paint: 'cream',
    what: 'North Avenue to the beach: a ramp along the inner drive with a stair beside it, 68 m of tunnel, and two ramps that part before the lawn. Places, widths and heights from the survey and the county\'s pictures from the air of 2025',
    runs: [
      { half: 1.55, at: [[1937.7, 935, 3.98], [1940.2, 941, 3.5], [1943.7, 950, 2.8], [1947.1, 959, 2.1], [1950.7, 969, 0.96], [1953.4, 976, 0.95, 1.75, 1.75], [1956.7, 976, 0.95, 1.9, 1.9]] },
      { half: 1.9, roof: 3.4, at: [[1956.7, 976, 0.95], [2024, 975.1, 1]] },
      { half: 2.3, at: [[2024, 975.1, 1, 1.9, 1.9], [2027.6, 975, 1.04, 2.5, 2.6]] },
      { half: 1.75, at: [[2026.4, 974.4, 0.99], [2030.2, 970.5, 1.4], [2036.2, 963.6, 2.2], [2042, 957.1, 3.45]] },
      { half: 1.75, at: [[2026.4, 975.8, 0.99], [2030.6, 980.4, 1.4], [2038, 987.6, 2.35], [2046.2, 995.8, 3.4]] },
      { half: 1.2, steps: true, at: [[1946, 966.2, 4.1], [1949.2, 973, 0.92]] },
      { half: 1.2, at: [[1949.2, 973, 0.92], [1952.2, 976, 0.92]] },
    ],
  },
];
