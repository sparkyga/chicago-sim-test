import { builder, IN, seatAt } from '../musicbox/plan';
import type { Look } from './body';

export type XZ = [number, number];
/** Where one of them is, which note it has, and how it goes home. Everything about places is in this table, so that a spot can move when its street changes. */
export interface Stray {
  /** 1 to 17: its number at the pool, and its place in the song. */ n: number;
  hood: string;
  /** 60 is C4. */ midi: number;
  /** Beats its note lasts, and how many beats after the first note it begins. */ beats: number; on: number;
  look: Look;
  at: XZ; /** Which way it faces: as in Shape.at, 0 is east and a quarter turn north. */ a: number;
  /** Where a player stands who says hello, and how far away that works. */ stand: XZ; reach: number;
  /** The way off: along walks, to a corner. */ way: XZ[];
}

const BULL = (size: number, hex: number, bull = 1): Look => ({ size, hex, bull }), COW = (size: number, hex: number): Look => ({ size, hex }), PUP = (size: number, hex: number): Look => ({ size, hex });
const DARK = 0x5a3e2e, BROWN = 0x6b4a35, TAN = 0x86643f, SAND = 0x9a7650, E = 0, N = Math.PI / 2, W = Math.PI, S = -Math.PI / 2;

/** Row five, seat eleven of the Music Box, and the way from there: along the row, up the aisle and out through the lobby. */
export const SEAT: XZ = [4, 10];
const BOX = builder(), box = (x: number, z: number): XZ => { const [X, , Z] = BOX.world(x, 0, z); return [X, Z]; }, chair = seatAt(...SEAT), HALL = BOX.a - N;

/** In the order of the song: big ones are low, small ones high. */
export const STRAYS: Stray[] = [
  { n: 1, hood: 'Old Town', midi: 60, beats: 2, on: 0, look: BULL(1.08, DARK), at: [1520.7, 1325.6], a: S, stand: [1518.7, 1326.4], reach: 4.5, way: [[1520.2, 1333], [1508.6, 1344], [1502, 1344.6]] },
  { n: 2, hood: 'Southport Corridor', midi: 72, beats: 1, on: 2, look: PUP(0.62, TAN), at: box(chair.x, chair.z - 0.02), a: HALL, stand: box(chair.x, chair.z + 0.9), reach: 3.4, way: [box(23.2, chair.z + 0.35), box(22.36, chair.z), box(22.36, 3.6), box(IN.x0 + 1, 2.1), box(IN.x0 - 3, 2.1), box(6, 3)] },
  { n: 3, hood: 'Wrigleyville', midi: 69, beats: 1, on: 3, look: COW(0.78, BROWN), at: [-455.5, -3105.6], a: 2.52, stand: [-458, -3108.5], reach: 5, way: [[-457, -3097], [-470, -3093.5], [-473, -3091], [-473.2, -3087.9], [-477, -3085.5]] },
  { n: 4, hood: 'Lake View', midi: 67, beats: 1, on: 4, look: COW(0.86, DARK), at: [-263.35, -1837.5], a: W, stand: [-263.3, -1840], reach: 4.5, way: [[-263.2, -1820], [-262, -1810], [-261, -1805.5], [-260.9, -1796], [-260.9, -1787]] },
  { n: 5, hood: 'Goose Island', midi: 64, beats: 1, on: 5, look: BULL(0.95, BROWN, 0.4), at: [-250.5, 1834.45], a: S, stand: [-248.3, 1833.4], reach: 4.5, way: [[-243, 1833.6], [-240.5, 1835.5], [-235.5, 1841.5], [-236, 1858], [-243, 1866]] },
  { n: 6, hood: 'North Center', midi: 67, beats: 3, on: 6, look: { ...COW(0.84, BROWN), wet: true }, at: [-2497, -1940], a: 0.81, stand: [-2486.8, -1941.6], reach: 27, way: [[-2490.4, -1946.6], [-2487, -1955.5], [-2479, -1963]] },
  { n: 7, hood: 'Wicker Park', midi: 62, beats: 3, on: 9, look: { ...BULL(1.0, 0x4a4038, 0.6), wet: true }, at: [-2217.6, 1366.2], a: E, stand: [-2211.4, 1366.2], reach: 9, way: [[-2210.7, 1366.2], [-2212.4, 1361.2], [-2206.4, 1354.6], [-2202, 1347], [-2201, 1318], [-2212, 1313.5]] },
  { n: 8, hood: 'Sheffield & DePaul', midi: 60, beats: 2, on: 12, look: BULL(1.05, BROWN), at: [84.45, -974.4], a: W, stand: [86, -972.8], reach: 4.5, way: [[84.3, -977], [83.6, -1000.5], [77, -1002]] },
  { n: 9, hood: 'Bucktown', midi: 72, beats: 1, on: 14, look: PUP(0.95, SAND), at: [-1818.7, 481.35], a: S, stand: [-1818.7, 512], reach: 45, way: [] },
  { n: 10, hood: 'Roscoe Village', midi: 69, beats: 1, on: 15, look: COW(0.75, TAN), at: [-2842, -2582.72], a: N, stand: [-2840, -2581], reach: 4.5, way: [[-2846, -2582.4], [-2854.6, -2582.6], [-2855.2, -2595]] },
  { n: 11, hood: 'Northalsted', midi: 67, beats: 1, on: 16, look: { ...COW(0.88, BROWN), wet: true }, at: [306.5, -2236.4], a: N, stand: [308.5, -2235], reach: 4.5, way: [[308.5, -2233.4], [323.6, -2233.4], [324.4, -2239.5], [324, -2247]] },
  { n: 12, hood: 'East Village', midi: 64, beats: 1, on: 17, look: { ...BULL(0.92, DARK, 0.3), wet: true }, at: [-2042.4, 2255.3], a: -0.75, stand: [-2041, 2257.4], reach: 5, way: [[-2042.6, 2254.2], [-2042.6, 2251.6], [-2043.1, 2249.6], [-2043.1, 2240.4], [-2041.4, 2239], [-2033, 2239]] },
  { n: 13, hood: 'Near North Side', midi: 67, beats: 6, on: 18, look: COW(0.84, TAN), at: [145.78, 1629], a: N, stand: [148.2, 1629], reach: 6, way: [[147.5, 1626.2], [147.4, 1618], [146.9, 1612], [140, 1610.5]] },
  { n: 14, hood: 'Ukrainian Village', midi: 69, beats: 1, on: 24, look: COW(0.78, DARK), at: [-2703.8, 1919.7], a: E, stand: [-2699, 1919.7], reach: 5, way: [[-2687.8, 1946.7], [-2687.8, 1955]] },
  { n: 15, hood: 'Gold Coast', midi: 68, beats: 1, on: 25, look: COW(0.82, BROWN), at: [1989.75, 1757], a: E, stand: [2000.5, 1757], reach: 30, way: [] },
  { n: 16, hood: 'Lakeview East', midi: 69, beats: 1, on: 26, look: COW(0.74, SAND), at: [803, -2801], a: S, stand: [802, -2806], reach: 5.5, way: [[796, -2796.8], [792.5, -2795.3], [788.5, -2795.2], [779, -2799], [760, -2808], [730, -2814]] },
  { n: 17, hood: 'West Town', midi: 64, beats: 1, on: 27, look: BULL(0.98, BROWN, 0.5), at: [-801.33, 1447], a: E, stand: [-804, 1449], reach: 4.5, way: [[-801.6, 1440.6], [-794, 1438.8], [-787, 1438.6]] },
];
/** Beats a minute, and the seconds between two waltz steps. */
export const BEAT = 60 / 152;
/** What the eighteenth would bring in, one beat after number 17. */
export const LAST = { midi: 65, on: 28, beats: 2, at: [2760, 640] as XZ, look: { ...BULL(1.02, 0x55493f), gray: 1 } as Look };
export const stray = (n: number) => STRAYS[n - 1];
