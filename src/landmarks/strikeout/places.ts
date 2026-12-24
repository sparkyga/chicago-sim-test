/** Schoolyards with a box painted on the wall. The frame of a yard starts at the foot of the wall below the box: `u` metres out from the wall, `v` metres to the right as the one who pitches sees it, y up. */
export interface Yard {
  id: string; name: string;
  /** Foot of the wall below the middle of the box, and the compass heading the wall faces, in degrees: measured, so that the bay lies flat on it. */
  box: readonly [x: number, z: number]; faces: number;
  /** Chalk arcs that make one, two and three bases. */
  arcs: readonly [number, number, number];
  /** Whoever hits it farther than this on the fly has hit it out of the yard, and where it is then. */
  far: number; over: string;
  /** The corners of what has to be free of trees, posts and parked cars: u, v, all round. */
  clear: readonly (readonly [u: number, v: number])[];
  /** Parked cars of ours: u, v, turn (radians, 0 is parallel to the wall), kind. Off one of them is an out. */
  cars: readonly (readonly [u: number, v: number, turn: number, kind: 0 | 1])[];
  /** Bricks of the bay around the box, and the chalk: a colour one can see on this ground. */
  brick: number; chalk: number;
  /** Where the camera over the windows looks out from, to the right of the box: away from walls that stand out. */
  view: number;
  /** How much of the wind gets in; 1 is usual. */
  wind?: number;
}
const WIDE = [18, 34, 48] as const;
export const YARDS: readonly Yard[] = [
  { id: 'prescott', name: 'Prescott School', box: [-1583.56, -1001.8], faces: 88.9, arcs: WIDE, far: 60, over: 'Into Ashland Avenue', clear: [[-0.4, -7], [14, -11], [52, -26], [52, 26], [14, 15], [-0.4, 15]], cars: [[24, -13.5, 0.04, 0], [31, -14.2, -0.03, 1], [40.5, 15.5, 1.55, 0]], brick: 0x9a4a3a, chalk: 0xe9e7df, view: 3.6 },
  // A courtyard: the walls at both sides give the ball back.
  { id: 'mayer', name: 'Mayer School', box: [-628.81, -317.2], faces: 268.56, arcs: WIDE, far: 60, over: 'Into Racine Avenue', clear: [[-0.4, -12], [14, -20], [54, -24], [54, 24], [36, 24], [34, 8.5], [-0.4, 8.5]], cars: [], brick: 0x8d5a40, chalk: 0xf0c437, view: -3.6 },
  // The widest yard, and nothing that stops the wind.
  { id: 'lasalle', name: 'LaSalle II', box: [-1997.76, 2001.4], faces: 268.66, arcs: [18, 34, 46], far: 54, over: 'Into Wolcott Avenue', clear: [[-0.4, -16], [14, -20], [47, -30], [47, 14], [-0.4, 14]], cars: [], brick: 0x93603d, chalk: 0x2f6aa8, view: 3.6, wind: 1.6 },
  // A small one: the chalk ends at the kerb, and across the street is gone.
  { id: 'nettelhorst', name: 'Nettelhorst School', box: [408.2, -2387.22], faces: 179.06, arcs: [16, 26, 36], far: 47, over: 'Across Melrose Street', clear: [[-0.4, -11], [31, -18], [31, 26], [12, 26], [-0.4, 7]], cars: [], brick: 0x7d4438, chalk: 0xb8452f, view: -3.6 },
];
/** The box: half its width, its bottom and top; and the line one pitches from. */
export const BOX = { half: 0.26, low: 0.48, high: 1.12, mid: 0.80 }, LINE = 13.7;

/** Between a yard and the world. */
export class Frame {
  /** Out from the wall, and to the right of whoever looks at it. */
  readonly ox: number; readonly oz: number; readonly rx: number; readonly rz: number; readonly aim: number;
  constructor(readonly yard: Yard) { const a = (this.aim = (yard.faces * Math.PI) / 180); this.ox = Math.sin(a); this.oz = -Math.cos(a); this.rx = this.oz; this.rz = -this.ox; }
  x(u: number, v: number) { return this.yard.box[0] + this.ox * u + this.rx * v; }
  z(u: number, v: number) { return this.yard.box[1] + this.oz * u + this.rz * v; }
  uv(x: number, z: number): [number, number] { const dx = x - this.yard.box[0], dz = z - this.yard.box[1]; return [dx * this.ox + dz * this.oz, dx * this.rx + dz * this.rz]; }
  /** Yaw of somebody who looks along (du, dv). */
  yaw(du: number, dv: number) { return Math.atan2(-(this.ox * du + this.rx * dv), -(this.oz * du + this.rz * dv)); }
}
