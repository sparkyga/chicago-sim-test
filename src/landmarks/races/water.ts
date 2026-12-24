import type { Course } from '../../game/race';

/** Courses on the water, in world metres on the real map. */
export const WATER: Course[] = [
  {
    id: 'oval', name: 'First laps', kind: 'water', rides: ['boat'], laps: 2, w: 24, sea: 3,
    line: 'Twice around four green cans below North Avenue Beach. Wide water and plenty of room for mistakes.',
    at: { x: 2317.6, z: 786, look: [2318, 800] },
    start: { x: 2288, z: 868, yaw: Math.PI },
    gates: [
      { x: 2286, z: 990 },
      { x: 2322, z: 1068, mark: 'left', yaw: Math.PI + 0.55 }, { x: 2376, z: 1068, mark: 'left', yaw: -0.75 },
      { x: 2412, z: 975 },
      { x: 2376, z: 872, mark: 'left', yaw: 0.55 }, { x: 2322, z: 872, mark: 'left', yaw: Math.PI - 0.75 },
      { x: 2286, z: 890, yaw: Math.PI, w: 26 },
    ],
    // Guesses until a bot has driven it.
    medals: [130, 110, 95, 88],
  },
];
