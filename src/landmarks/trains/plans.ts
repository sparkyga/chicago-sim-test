import type { Box } from './kit';

/** One platform. Edges with trains follow the track; the rest is the mapped outline. */
export interface Plat {
  /** Route numbers in names.json: 0 and 1 Brown (north, south), 2 and 3 Red, 4 and 5 Blue (west, east). `lo` is the track
   *  on the low z side of the platform, `hi` the one on the high z side. */
  lo?: number; hi?: number;
  from: number; to: number;
  /** Outline away from the track, as [x, z] corners by rising x. */
  back?: [number, number][];
  /** Openings for stairs. */
  holes?: Box[];
  /** Canopies: from, to. */
  roofs: [number, number][];
  /** Where the glass shelter with the heat lamps stands. */
  shelter: number;
  /** Middle of a standing train, when it is not the middle of the platform. */
  stop?: number;
}
/** A flight: x, z and height at the foot and at the top, then its width. Heights are shares of the way from the street floor (0) to the platform (1). */
export type Flight = [number, number, number, number, number, number, number];
export interface House {
  box: Box;
  /** Side with the street doors: 1 at the high x end, -1 at the low one. */
  face: 1 | -1;
  /** Openings from, to: in the wall opposite the doors, and in the walls at low and high z. */
  back?: [number, number][]; lo?: [number, number][]; hi?: [number, number][];
  look: 'brick' | 'old' | 'cream' | 'glass' | 'kiosk';
  /** Open hall under the platforms, without a roof of its own. */
  hall?: boolean;
}
export interface Plan {
  id: string; name: string;
  /** Origin in world metres and turn of the frame, as in Shape.at: +x runs along the track, +z to its right. */
  x: number; z: number; a: number;
  deck: 'plank' | 'concrete';
  /** Height of the station house floor: the highest ground under it. */
  floor: number;
  plats: Plat[];
  stairs: { up: Flight[]; /** Landings: box and height. */ rest?: [...Box, number][]; /** Platform it leads to. */ to: number; cover?: boolean; moving?: boolean }[];
  house: House;
  /** Paving between the station house and the foot of the stairs. */
  yard: Box[];
  /** Pavement spot where a visitor from the map arrives, and what they look at. */
  door: [number, number]; look: [number, number];
  /** Way on foot from the door to the foot of each stair, for the tests. */
  walk: [number, number][][];
  /** Said on arrival. */
  say: string;
}

export const PLANS: Plan[] = [
  {
    id: 'sedgwick', name: 'Sedgwick', x: 917, z: 1065, a: Math.PI, deck: 'plank', floor: 5.90,
    plats: [
      { lo: 0, from: -64.8, to: 64.4, back: [[-64.8, 7.8], [-26.2, 7.1], [-26.2, 10.7], [-23.2, 10.7], [-23.2, 8.7], [-9.3, 8.5], [-5.8, 6.8], [27, 6.2], [37.8, 6.3], [64.4, 7.5]], roofs: [[-26.2, 7.1]], shelter: 12 },
      { hi: 1, from: -65.1, to: 65, back: [[-65.1, -6.2], [-26.4, -7], [-26.4, -10.5], [-23.4, -10.5], [-23.4, -8.65], [-9.5, -8.9], [-6, -7.4], [34.3, -8.2], [65, -6.6]], roofs: [[-26.4, 7]], shelter: 12 },
    ],
    stairs: [{ up: [[-9.7, 9.68, 0, -23.2, 9.75, 1, 1.7]], to: 0, cover: true }, { up: [[-9.9, -9.75, 0, -23.4, -9.6, 1, 1.65]], to: 1, cover: true }],
    house: { box: [-20, -12.4, -2.8, 2.8], face: -1, lo: [[-15.4, -13]], hi: [[-15.4, -13]], look: 'brick' },
    yard: [[-16, -7.2, -10.8, -2.8], [-16, -7.2, 2.8, 10.9], [-12.4, -7.2, -2.8, 2.8]],
    door: [-24.4, 14.5], look: [-20, 0], walk: [[[-24, 3], [-21.5, 1.2], [-14.2, 1.2], [-14.2, 5], [-8, 6], [-8, 9.7]], [[-24, 3], [-21.5, -1.2], [-14.2, -1.2], [-14.2, -5], [-8, -6], [-8, -9.75]]],
    say: 'Sedgwick. Last stop on this map. Everyone off, please.',
  },
  {
    id: 'armitage', name: 'Armitage', x: -217.5, z: 227, a: 1.5908, deck: 'plank', floor: 5.57,
    plats: [
      { lo: 0, from: -64.8, to: 64.4, back: [[-64.8, 9], [28.6, 8.5], [28.6, 13.8], [32.3, 13.8], [32.3, 11.5], [45.6, 11.5], [45.6, 8.3], [64.4, 8.2]], roofs: [[23.4, 57.2]], shelter: 8 },
      { hi: 1, from: -64.8, to: 65, back: [[-64.8, -10.4], [32.7, -11.2], [32.7, -9.7], [42.3, -9.75], [42.3, -11.3], [65, -11.4]], roofs: [[23.3, 57.5]], shelter: 8 },
    ],
    stairs: [
      { up: [[41.5, 7.6, 0, 41.5, 11.65, 0.28, 1.9], [40.5, 12.65, 0.28, 32.3, 12.65, 1, 1.9]], rest: [[40.5, 42.5, 11.65, 13.7, 0.28]], to: 0 },
      { up: [[41.6, -6.4, 0, 41.6, -9.7, 0.25, 1.8], [40.7, -10.6, 0.25, 32.7, -10.6, 1, 1.7]], rest: [[40.7, 42.5, -11.5, -9.7, 0.25]], to: 1 },
    ],
    house: { box: [28.8, 38.3, -9.4, -2.6], face: -1, back: [[-8, -3.6]], look: 'old' },
    yard: [[38.3, 43.4, -11.6, 13.9]],
    door: [26, -17], look: [28.8, -6], walk: [[[25.5, -6.6], [31, -7.2], [39.5, -5.5], [39.6, 5], [41.5, 6.2]], [[25.5, -6.6], [31, -7.2], [39.5, -5], [41.6, -4.6]]],
    say: 'Armitage.',
  },
  {
    id: 'fullerton', name: 'Fullerton', x: -233, z: -566, a: 1.5908, deck: 'concrete', floor: 6.10,
    plats: [
      { lo: 2, hi: 0, from: -66.2, to: 67.3, holes: [[17.1, 27.2, 5.25, 7.65], [-5.8, 0.6, 5.65, 7.95], [-15.1, -9, 5.7, 8]], roofs: [[-39.7, 57.9]], shelter: 40 },
      { lo: 1, hi: 3, from: -66.5, to: 67.5, holes: [[17, 27.1, -7.65, -5.25], [-5.5, 0.8, -7.45, -5.15], [-15.1, -9, -7.4, -5.1]], roofs: [[-39.7, 57.9]], shelter: 40 },
    ],
    stairs: [
      { up: [[-7.55, 3.3, 0.25, -7.55, 5.5, 0.45, 2.1], [-6.5, 6.8, 0.45, 0.6, 6.8, 1, 2.1], [-8.6, 6.85, 0.45, -15.1, 6.85, 1, 2.1]], rest: [[-8.6, -6.5, 5.5, 8, 0.45]], to: 0 },
      { up: [[-7.55, -3.3, 0.25, -7.55, -5, 0.45, 2.1], [-6.5, -6.3, 0.45, 0.8, -6.3, 1, 2.1], [-8.6, -6.25, 0.45, -15.1, -6.25, 1, 2.1]], rest: [[-8.6, -6.5, -7.6, -5, 0.45]], to: 1 },
      { up: [[-3.3, 0, 0, -6.5, 0, 0.25, 3]], rest: [[-8.6, -6.5, -3.3, 3.3, 0.25]], to: 0 },
      { up: [[16.7, 6.45, 0, 27.2, 6.45, 1, 1.5]], to: 0, moving: true }, { up: [[16.7, -6.45, 0, 27.1, -6.45, 1, 1.5]], to: 1, moving: true },
    ],
    house: { box: [-18, 20.2, -9.2, 9.2], face: 1, look: 'glass', hall: true },
    yard: [],
    door: [21.2, 16], look: [20.2, 0], walk: [[[21.4, 3], [12, 1.8], [1, 0], [-7.55, 0], [-7.55, 6.8]], [[21.4, 3], [12, 1.8], [1, 0], [-7.55, 0], [-7.55, -6.3]]],
    say: 'Fullerton. Red and Brown trains across the platform.',
  },
  {
    id: 'diversey', name: 'Diversey', x: -259.4, z: -1388, a: 1.6008, deck: 'plank', floor: 6.84,
    plats: [
      { lo: 0, from: -64.7, to: 64.8, back: [[-64.7, 9.4], [-25.8, 9.6], [-25.8, 12.6], [-22, 12.6], [-22, 9.6], [7.5, 9.8], [27.6, 10.1], [64.8, 10.4]], roofs: [[22.5, 56.6], [-26, -4]], shelter: 10 },
      { hi: 1, from: -64.6, to: 64.8, back: [[-64.6, -10.5], [-25.7, -10.2], [-25.7, -13.2], [-22, -13.2], [-22, -10.2], [11.6, -9.8], [64.8, -8.9]], roofs: [[22.5, 56.8], [-26, -4]], shelter: 10 },
    ],
    stairs: [
      { up: [[-3.4, 11.15, 0, -11.8, 11.15, 0.5, 2], [-13.6, 11.15, 0.5, -22, 11.15, 1, 2]], rest: [[-13.6, -11.8, 10.1, 12.2, 0.5]], to: 0 },
      { up: [[-3.4, -11.75, 0, -11.8, -11.75, 0.5, 2], [-13.6, -11.75, 0.5, -22, -11.75, 1, 2]], rest: [[-13.6, -11.8, -12.8, -10.7, 0.5]], to: 1 },
    ],
    house: { box: [-1.7, 7.5, -12.9, 12.3], face: 1, back: [[-12.7, -10.8], [10.2, 12.1]], look: 'old' },
    yard: [[-3.8, -1.7, 10, 12.4], [-3.8, -1.7, -12.9, -10.6]],
    door: [8.9, 16.5], look: [7.5, 2], walk: [[[8.8, 2], [5, 2], [1.5, 6], [0.6, 11.1], [-2.6, 11.15]], [[8.8, 2], [5, 0], [1.5, -6], [0.6, -11.7], [-2.6, -11.75]]],
    say: 'Diversey.',
  },
  {
    id: 'wellington', name: 'Wellington', x: -271.4, z: -1825.5, a: 1.5908, deck: 'plank', floor: 7.23,
    plats: [
      { lo: 0, from: -63.9, to: 64.1, back: [[-63.9, 10.4], [-42.4, 10.2], [-42.4, 9.1], [-19.6, 9.05], [-19.6, 11.7], [-7.1, 11.7], [-7.1, 8.8], [64.1, 8.3]], roofs: [[-38.8, -7.1]], shelter: 4 },
      { hi: 1, from: -64.1, to: 64.1, back: [[-64.1, -9.4], [-38.9, -9.1], [-20.3, -9.2], [-20.3, -11.75], [-7.2, -11.8], [-7.2, -9.6], [64.1, -10]], roofs: [[-38.8, -7.2]], shelter: 4 },
    ],
    stairs: [{ up: [[-31.5, 10.4, 0, -19.6, 10.4, 1, 2]], to: 0 }, { up: [[-31.5, -10.5, 0, -20.3, -10.5, 1, 2]], to: 1 }],
    house: { box: [-42.2, -29.6, -9.2, 9.2], face: 1, lo: [[-36.4, -32.8]], hi: [[-36.4, -32.8]], look: 'brick' },
    yard: [[-36.8, -31.2, 9.2, 11.8], [-36.8, -31.2, -11.9, -9.2]],
    door: [-24.9, 16], look: [-29.6, 1], walk: [[[-25.5, 1.4], [-31, 1.4], [-34.6, 6], [-34.6, 10.4]], [[-25.5, 1.4], [-31, 0], [-34.6, -6], [-34.6, -10.5]]],
    say: 'Wellington.',
  },
  {
    id: 'belmont', name: 'Belmont', x: -276.5, z: -2192, a: 1.6008, deck: 'concrete', floor: 7.81,
    plats: [
      { lo: 2, hi: 0, from: -64.2, to: 64.3, holes: [[1.2, 11.3, 5.9, 8.3], [-13.5, -7.2, 6.05, 8.35], [-22.9, -16.8, 6.05, 8.35]], roofs: [[-50.3, 47.3]], shelter: 26 },
      { lo: 1, hi: 3, from: -64.8, to: 64.4, holes: [[1.5, 11.5, -7.9, -5.5], [-13.2, -6.8, -7.75, -5.45], [-22.7, -16.6, -7.75, -5.45]], roofs: [[-50.3, 47.2]], shelter: 26 },
    ],
    stairs: [
      { up: [[-15.15, 3.3, 0.25, -15.15, 5.8, 0.45, 2.1], [-14.1, 7.2, 0.45, -7.2, 7.2, 1, 2.1], [-16.2, 7.2, 0.45, -22.9, 7.2, 1, 2.1]], rest: [[-16.2, -14.1, 5.8, 8.4, 0.45]], to: 0 },
      { up: [[-15.15, -3.3, 0.25, -15.15, -5.3, 0.45, 2.1], [-14.1, -6.6, 0.45, -6.8, -6.6, 1, 2.1], [-16.2, -6.6, 0.45, -22.7, -6.6, 1, 2.1]], rest: [[-16.2, -14.1, -7.9, -5.3, 0.45]], to: 1 },
      { up: [[-10.9, 0, 0, -14.1, 0, 0.25, 3]], rest: [[-16.2, -14.1, -3.3, 3.3, 0.25]], to: 0 },
      { up: [[0.4, 7.1, 0, 11.3, 7.1, 1, 1.5]], to: 0, moving: true }, { up: [[0.4, -6.7, 0, 11.5, -6.7, 1, 1.5]], to: 1, moving: true },
    ],
    house: { box: [-25.6, 12.6, -9.4, 9.6], face: 1, look: 'glass', hall: true },
    yard: [],
    door: [13, 17.5], look: [12.6, 0], walk: [[[13.6, 3], [4, 2.6], [-6, 0], [-15.1, 0], [-15.15, 7.2]], [[13.6, 3], [4, 2.6], [-6, 0], [-15.1, 0], [-15.15, -6.6]]],
    say: 'Belmont. Red Line on the inside, Brown Line on the outside.',
  },
  {
    id: 'southport', name: 'Southport', x: -1131.5, z: -2646.6, a: 3.1316, deck: 'plank', floor: 7.29,
    plats: [
      { lo: 0, from: -67.3, to: 66.6, back: [[-67.3, 8.1], [-31.1, 7], [-31.1, 9.6], [-28.5, 9.6], [-28.5, 6.9], [-10.5, 6.4], [66.6, 4]], roofs: [[-31, 12]], shelter: 22 },
      { hi: 1, from: -64.9, to: 66.5, back: [[-64.9, -4], [-31.5, -5], [-31.5, -7.75], [-29, -7.75], [-29, -5.1], [-10.8, -5.7], [66.5, -8]], roofs: [[-31, 12]], shelter: 22 },
    ],
    stairs: [{ up: [[-13.6, 8.1, 0, -28.5, 8.45, 1, 1.9]], to: 0, cover: true }, { up: [[-14.2, -7, 0, -29, -6.55, 1, 1.9]], to: 1, cover: true }],
    house: { box: [-17.2, 11.8, -5.3, 5.6], face: 1, lo: [[-13.6, -11]], hi: [[-13.2, -10.6]], look: 'brick' },
    yard: [[-14, -9.8, 5.6, 9.4], [-14.6, -10.2, -8.3, -5.3]],
    door: [14, 14.5], look: [11.8, 0], walk: [[[14.2, 1.4], [6, 1.2], [-11.9, 3.4], [-11.9, 7.6], [-12.7, 8.1]], [[14.2, 1.4], [6, 1.2], [-12.3, -3], [-12.3, -6.6], [-13.4, -7]]],
    say: 'Southport.',
  },
  {
    id: 'paulina', name: 'Paulina', x: -1728, z: -2634.7, a: 3.1216, deck: 'plank', floor: 6.66,
    plats: [
      { lo: 0, from: -68.2, to: 68.3, back: [[-68.2, 8.9], [-24.4, 7.2], [58.8, 4], [62.4, 7.2], [65.6, 7.2], [65.6, 5.1], [68.3, 5.1]], roofs: [[-12.4, 20.2], [48, 66]], shelter: 40 },
      { hi: 1, from: -68.6, to: 68.1, back: [[-68.6, -3.3], [-32.8, -4.5], [58.3, -8.1], [61.7, -11.8], [64.8, -11.8], [64.8, -9.7], [68.1, -9.8]], roofs: [[-12.4, 19.9], [48, 66]], shelter: 40 },
    ],
    stairs: [
      { up: [[77.6, -0.6, 0, 77.6, 4.9, 0.3, 2], [76.6, 6, 0.3, 65.6, 6.1, 1, 1.9]], rest: [[76.6, 78.7, 4.9, 7, 0.3]], to: 0 },
      { up: [[77.3, -5.6, 0, 77.3, -9.9, 0.24, 2], [76.2, -10.95, 0.24, 64.8, -10.75, 1, 1.9]], rest: [[76.2, 78.4, -12, -9.9, 0.24]], to: 1 },
    ],
    house: { box: [67, 75.4, -7.6, 3], face: -1, back: [[-5.8, 0.2]], look: 'glass' },
    yard: [[75.4, 79.4, -12.2, 7.2]],
    door: [55.5, -15.5], look: [67, -2.4], walk: [[[62, -6], [65, -2.5], [70, -2.4], [76.4, -2.4], [77.6, -1.6]], [[62, -6], [65, -2.5], [70, -2.4], [76.2, -3.4], [77.3, -4.6]]],
    say: 'Paulina.',
  },
  {
    id: 'addison-brown', name: 'Addison', x: -2051, z: -3025.5, a: Math.PI / 2, deck: 'plank', floor: 6.63,
    plats: [
      { lo: 0, from: -42.4, to: 83.3, back: [[-42.4, 8.9], [-22.2, 8.5], [-22.2, 6.3], [1.3, 5.8], [1.3, 8.05], [4.4, 8.05], [4.4, 5.7], [83.3, 4]], roofs: [[-20.8, 11.5]], shelter: 31.8 },
      { hi: 1, from: -85.4, to: 44.4, back: [[-85.4, -4.6], [-42.7, -5.5], [-40.7, -5.5], [-38.1, -7.8], [-22.5, -8.2], [-22.5, -5.8], [1, -6.4], [1, -7.95], [4.1, -8], [4.1, -6.5], [44.4, -7.5]], roofs: [[-21.2, 11.3]], shelter: 31.6 },
    ],
    stairs: [{ up: [[-13.3, 7.25, 0, 1.3, 6.95, 1, 1.85]], to: 0, cover: true }, { up: [[-13.5, -6.75, 0, 1, -7.2, 1, 1.4]], to: 1, cover: true }],
    house: { box: [-22.4, -14.2, -9.2, 12.8], face: -1, back: [[-7.55, -5.95], [6.2, 8.3]], look: 'glass' },
    yard: [[-14.2, -12.4, 6, 8.5], [-14.2, -12.6, -7.7, -5.8]],
    door: [-25.6, -13.5], look: [-22.4, 0], walk: [[[-24.4, 1.6], [-20, 1.6], [-16, 5], [-15.8, 7.2], [-14.2, 7.25]], [[-24.4, 1.6], [-20, 1.6], [-16, -4], [-15.8, -6.75], [-14.3, -6.75]]],
    say: 'Addison, on the Brown Line. The ballpark is on the Red one.',
  },
  {
    id: 'irving-park', name: 'Irving Park', x: -2068.2, z: -3788.5, a: Math.PI / 2, deck: 'plank', floor: 6.84,
    plats: [
      { lo: 0, from: -64.7, to: 64.7, back: [[-64.7, 7], [-20.2, 6.15], [-20.2, 8.3], [-17.5, 8.3], [-17.5, 6.1], [18.4, 6], [34.3, 5.3], [64.7, 4.8]], roofs: [[-20, 14]], shelter: -34, stop: -19.5 },
      { hi: 1, from: -64.9, to: 64.5, back: [[-64.9, -4.3], [-20.2, -5.4], [-20.2, -8], [-17.5, -8], [-17.5, -5.5], [11.1, -6.2], [33.8, -6.7], [64.5, -7.4]], roofs: [[-20, 14]], shelter: -34, stop: -19.5 },
    ],
    stairs: [{ up: [[-4.4, 7.25, 0, -17.5, 7.2, 1, 1.9]], to: 0, cover: true }, { up: [[-4.4, -7.35, 0, -17.5, -6.95, 1, 1.9]], to: 1, cover: true }],
    house: { box: [-13.5, -4.6, -3.5, 3.9], face: 1, look: 'brick' },
    yard: [[-4.6, -3, 5.9, 8.6], [-4.6, -3, -8.6, -6]],
    door: [-2.2, 14.5], look: [-4.4, 7.2], walk: [[[-2.4, 7.25], [-3.6, 7.25]], [[-2.4, 0], [-2.4, -7.35], [-3.6, -7.35]]],
    say: 'Irving Park. Last stop on this map. Everyone off, please.',
  },
  {
    id: 'addison-red', name: 'Addison', x: -301, z: -3054.5, a: 1.5958, deck: 'concrete', floor: 6.18,
    plats: [{ lo: 3, hi: 2, from: -65.2, to: 65.4, holes: [[-16.3, -9, -0.7, 1], [13.5, 20.8, -0.55, 1.15]], roofs: [[-46, 46]], shelter: 30 }],
    stairs: [{ up: [[-4.9, 0.15, 0, -16.3, 0.15, 1, 1.5]], to: 0 }, { up: [[9.9, 0.3, 0, 20.8, 0.3, 1, 1.5]], to: 0 }],
    house: { box: [-16.4, 21, -13.8, -5.7], face: -1, hi: [[-3.6, 8.6]], look: 'glass' },
    yard: [[-4.6, 9.8, -5.7, 2]],
    door: [-18.6, -18.5], look: [-16.4, -9.6], walk: [[[-18.4, -9.6], [-12, -9.6], [-0.5, -7.5], [-1, -0.6], [-4, 0.15]], [[-18.4, -9.6], [-12, -9.6], [4, -7.5], [7, -0.5], [8.8, 0.3]]],
    say: 'Addison. Get off here for the ballpark, like everyone else.',
  },
  {
    id: 'sheridan', name: 'Sheridan', x: -433.5, z: -3764.7, a: Math.PI, deck: 'plank', floor: 4.89,
    plats: [
      { lo: 2, from: -63, to: 70, back: [[-63, 5.5], [-50.3, 7.7], [-44.1, 7.9], [70, 5.9]], holes: [[-18.5, -12.2, 4.7, 6.4]], roofs: [[-46, 20]], shelter: 30, stop: 0 },
      { hi: 3, from: -71, to: 62.9, back: [[-71, -6.1], [-60.4, -6], [53.7, -7.9], [62.9, -7.3]], holes: [[-18.5, -12.3, -5.85, -4.15]], roofs: [[-46, 20]], shelter: 30, stop: -2 },
    ],
    stairs: [{ up: [[-23, 5.55, 0, -12.2, 5.55, 1, 1.5]], to: 0 }, { up: [[-23.1, -5, 0, -12.3, -5, 1, 1.5]], to: 1 }],
    house: { box: [-46, -24.2, -9.4, 11.4], face: -1, back: [[-6.4, -3.6], [4.2, 6.9]], look: 'cream' },
    yard: [[-24.2, -22.2, -6.6, -3.5], [-24.2, -22.2, 4, 7.1]],
    door: [-49.4, -16], look: [-46, 1], walk: [[[-48.6, 1], [-42, 1], [-28, 5], [-24, 5.55]], [[-48.6, 1], [-42, 1], [-28, -4.6], [-24, -5]]],
    say: 'Sheridan. Last stop on this map. Everyone off, please.',
  },
  {
    id: 'damen', name: 'Damen', x: -2287.5, z: 1128, a: 2.4, deck: 'plank', floor: 6.78,
    plats: [
      { lo: 4, from: -67.4, to: 60, back: [[-67.4, 5.2], [-36.9, 4], [-36.9, 6.1], [9.5, 4.4], [9.5, 2.75], [15.7, 2.65], [15.7, 4.1], [35.7, 3.4], [35.7, 1.9], [60, 1.4]], roofs: [[-3.7, 23]], shelter: -20 },
      { hi: 5, from: -91, to: 34.9, back: [[-91, -4.35], [-33.7, -6], [-33.7, -7.6], [-4, -8.6], [9.5, -8.95], [9.5, -7.5], [16, -7.65], [16, -9.2], [34.9, -9.9]], roofs: [[-4, 22.7]], shelter: -20 },
    ],
    stairs: [
      { up: [[16.2, 1.5, 0, 9.5, 1.6, 0.48, 1.6], [9.5, 3.6, 0.48, 15.7, 3.45, 1, 1.4]], rest: [[7.6, 9.5, 0.7, 4.4, 0.48]], to: 0 },
      { up: [[16.4, -6.6, 0, 9.5, -6.45, 0.48, 1.6], [9.5, -8.35, 0.48, 16, -8.45, 1, 1.4]], rest: [[7.6, 9.5, -9.15, -5.6, 0.48]], to: 1 },
    ],
    house: { box: [5.4, 20.6, -5.2, 0.5], face: -1, lo: [[17, 19.8]], hi: [[17, 19.8]], look: 'brick' },
    yard: [[16.3, 20.6, -7.7, -5.2], [16.1, 20.6, 0.5, 2.6]],
    door: [2, 11], look: [5.4, -2], walk: [[[3.4, -2], [8, -2.2], [18.4, -2], [18.4, 1.2], [17.2, 1.5]], [[3.4, -2], [8, -2.2], [18.4, -3.4], [18.4, -6.4], [17.3, -6.6]]],
    say: 'Damen. Last stop on this map. Everyone off, please.',
  },
  {
    id: 'western', name: 'Western', x: -3061.7, z: 450.6, a: 2.43, deck: 'plank', floor: 6.91,
    plats: [
      { lo: 4, from: -68.2, to: 63.3, back: [[-68.2, 5.3], [63.3, 6.1]], holes: [[12, 19.4, 4.15, 5.75]], roofs: [[-46, 46]], shelter: -14 },
      { hi: 5, from: -68.3, to: 63.3, back: [[-68.3, -8.9], [9.2, -8.7], [9.2, -10.9], [12, -10.9], [12, -8.65], [63.3, -8.4]], roofs: [[-46, 46]], shelter: -14 },
    ],
    stairs: [{ up: [[26, 4.95, 0, 12, 4.95, 1, 1.4]], to: 0 }, { up: [[26, -9.8, 0, 12, -9.8, 1, 1.8]], to: 1, cover: true }],
    house: { box: [13.6, 26.6, -7.8, 3.4], face: 1, look: 'glass' },
    yard: [[25.8, 28, 3.7, 6.2], [25.8, 28, -11.2, -8.6]],
    door: [31, 11], look: [26, 4], walk: [[[28.6, 5], [27, 4.95]], [[30, 0], [30, -9.8], [27, -9.8]]],
    say: 'Western. Last stop on this map. Everyone off, please.',
  },
];

/** Colour of each line's name on signs, by route number. */
export const LINES = ['Brown', 'Brown', 'Red', 'Red', 'Blue', 'Blue'];
/** What signs say about each route. */
export const TO = ['Kimball', 'the Loop', 'Howard', '95th', "O'Hare", 'Forest Park'];
