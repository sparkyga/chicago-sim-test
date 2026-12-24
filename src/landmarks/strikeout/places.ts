/** Schoolyards with a box painted on the wall. The frame of a yard starts at the foot of the wall below the box: `u` metres out from the wall, `v` metres to the right as the one who pitches sees it, y up. */
export interface Yard {
  id: string; name: string;
  /** Foot of the wall below the middle of the box, and the compass heading the wall faces, in degrees. */
  box: readonly [x: number, z: number]; faces: number;
  /** Whoever hits it farther than this on the fly has hit it out of the yard, and what lies there. */
  far: number; over: string;
  /** Parked cars of ours: u, v, turn (radians, 0 is parallel to the wall), kind. Off one of them is an out. */
  cars: readonly (readonly [u: number, v: number, turn: number, kind: 0 | 1])[];
  /** Bricks of the bay around the box. */
  brick: number;
  /** Where the camera over the windows looks out from, to the right of the box: away from walls that stand out. */
  view: number;
  /** Where the side walls are, if a ball may come back off them. */
  walls?: boolean;
}
export const YARDS: readonly Yard[] = [
  { id: 'prescott', name: 'Prescott School', box: [-1583.6, -1001.8], faces: 89, far: 60, over: 'over the fence of the sidewalk', cars: [[24, -13.5, 0.04, 0], [31, -14.2, -0.03, 1], [40.5, 15.5, 1.55, 0]], brick: 0x9a4a3a, view: 3.6 },
];
/** The box: half its width, its bottom and top; the line one pitches from, and the arcs that make one, two and three bases. */
export const BOX = { half: 0.26, low: 0.48, high: 1.12, mid: 0.80 }, LINE = 13.7, ARCS = [18, 34, 48] as const;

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
