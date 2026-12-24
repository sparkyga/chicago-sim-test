import type { World } from '../../world/world';
import type { Diamond } from '../baseball/plate';

/** The ball fields of the neighborhoods, as measured from the laser data: dirt shows darker there than grass. */
export type FieldGame = 'sixteen' | 'practice' | 'derby';
export interface Field {
  id: string; name: string;
  /** Back tip of home plate, and the compass heading from there over second base, in degrees. */
  x: number; z: number; turn: number;
  games: FieldGame[];
  /** Metres between two bases, and from the plate to the pitcher. */
  base: number; mound: number;
  /** A real baseball infield: grass between the bases, a hill for the pitcher. The others are bare. */
  hard?: boolean;
  /** The bare ground: metres from the plate to its middle, and its radius. */
  dirt: [number, number];
  /** Metres from home to the line with the pennants: one number, or seven from the left foul line to the right one. */
  line: number | number[];
  /** Exit speed of a swing with everything right, in mph. */
  speed: number;
  /** What is special here: a wind from the lake (metres a second, in the face of the batter); over the line is an out because of the windows, or only one base because of the path. */
  lake?: number; over?: 'out' | 'single';
  /** Trees that are none: backstops that the laser took for some, x and z. */
  stumps?: [number, number][];
  /** Floodlights, and neighbors on folding chairs. */
  lights?: boolean;
  /** Metres from the plate to the backstop. */
  back: number;
}
/** In 16-inch softball the bases are 60 feet apart and the pitcher is 38 feet away. */
const SOFT = { base: 18.29, mound: 11.6, back: 8.4 };
export const FIELDS: Field[] = [
  { id: 'clock', name: 'Lincoln Park, clock tower', x: 560.6, z: -3422.1, turn: 31, games: ['sixteen'], ...SOFT, dirt: [22.7, 26.2], line: 66, speed: 89, lake: 3, stumps: [[558.5, -3417.5], [522.5, -3550.5], [694.5, -3449.5], [657.5, -3589.5]] },
  { id: 'south', name: 'Lincoln Park, south field', x: 1661.0, z: 641.5, turn: 134, games: ['sixteen'], ...SOFT, dirt: [22.9, 26.5], line: 66, speed: 84, stumps: [[1659.5, 640.5], [1685.5, 548.5], [1809.5, 765.5]] },
  { id: 'trebes', name: 'Trebes Park', x: -673.2, z: -253.4, turn: 134, games: ['sixteen'], ...SOFT, dirt: [12.2, 16.6], line: 41, speed: 63, over: 'out' },
  { id: 'wicker', name: 'Wicker Park', x: -2161.9, z: 1348.1, turn: 177, games: ['sixteen'], ...SOFT, dirt: [12.8, 17.5], line: 45, speed: 68.5, over: 'single' },
  { id: 'clemente', name: 'Clemente field', x: -3038.5, z: 1796.6, turn: 44, games: ['practice', 'derby'], base: 27.43, mound: 18.44, back: 11, hard: true, dirt: [18.44, 28.96], line: [94, 97, 108, 109, 110, 99, 96], speed: 94.5 },
  { id: 'hamlin', name: 'Hamlin Park', x: -2366, z: -1796, turn: 314, games: ['derby'], base: 21.34, mound: 16.0, back: 11, dirt: [21.3, 23.5], line: 104, speed: 97.6, lights: true, stumps: [[-2364.5, -1794.5], [-2366, -1796]] },
];

const D = Math.PI / 180, { abs, atan2, cos, floor, max, min, sin } = Math;
/** How far the dirt lies above the drawn grass, so that the two never fight. */
export const LIFT = 0.03;
/** Height of a pitcher's hill, and its radius. */
const HILL = 0.25, SLOPE = 2.74;
/** The diamond of a field: the ground is what one stands on, dirt and hill included. */
export function diamond(p: Field, W: World): Diamond {
  const aim = p.turn * D, s = sin(aim), c = cos(aim);
  return { x: p.x, z: p.z, aim, y: (x, z) => {
    const y = W.surface(x, z).y + LIFT;
    if (!p.hard) return y;
    const dx = x - p.x, dz = z - p.z, f = dx * s - dz * c - p.mound + 0.45, r = dx * c + dz * s, l = Math.hypot(f, r);
    return y + HILL * (1 - min(1, max(0, (l - 0.6) / (SLOPE - 0.6))));
  } };
}
/** Metres from home to the line in a direction, in radians to the right of centre. */
export function lineAt(p: Field, a: number) {
  if (typeof p.line === 'number') return p.line;
  const u = min(5.999, max(0, (a / D + 45) / 15)), i = floor(u);
  return p.line[i] + (p.line[i + 1] - p.line[i]) * (u - i);
}
/** Metres ahead of the plate and to the right, for places on the line. */
export const lineSpot = (p: Field, a: number): [number, number] => { const l = lineAt(p, a); return [l * cos(a), l * sin(a)]; };
/** The bases, first to third and home, in metres ahead of the plate and to the right. */
export const bags = (p: { base: number }): [number, number][] => { const h = p.base * Math.SQRT1_2; return [[h, h], [2 * h, 0], [h, -h], [0, 0]]; };
/** Where the lamps stand at a field that has some, and the folding chairs of the neighbors: metres ahead of the plate and to the right. */
export const LAMPS: [number, number][] = [[-5, 25], [-5, -25], [66, 74], [66, -74]];
export const CHAIRS: [number, number][] = [[-1.6, 10.2], [-3.1, 11.3], [0.3, 11.6], [-5.2, 10.8], [-1.2, -10.4], [-2.9, -11.2], [0.9, -11.9], [-4.9, -11.6], [-6.4, -10.2]];
/** Is it fair? */
export const inPlay = (f: number, r: number) => f > 0 && abs(atan2(r, f)) <= 45 * D;
