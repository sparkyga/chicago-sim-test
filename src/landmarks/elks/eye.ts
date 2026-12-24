import * as THREE from 'three';
import { GATE, HALL } from './plan';

const { sin, cos, acos, asin, atan2, atan, abs, hypot, max, min, sqrt, PI } = Math, DEG = PI / 180;
/** What is known about the eye when a picture is made, in the building's frame: its place, how steeply the highest direction in the picture goes up (radians), and whether a box is in the picture. */
export interface Eye { x: number; y: number; z: number; steep: number; sees: (b: THREE.Box3) => boolean }
const VIEW = new THREE.Frustum(), TURN = new THREE.Matrix4(), EYE: Eye = { x: 0, y: 0, z: 0, steep: 0, sees: (b) => VIEW.intersectsBox(b) };

/** The building's frame as an object that is told about the eye just before it is drawn (three.js asks objects with levels of detail then, but not groups).
 *  So what it hides is right for this very picture, after a jump too. */
export class Watched extends THREE.Object3D {
  readonly isLOD = true; readonly autoUpdate = true;
  constructor(private look: (e: Eye) => void) { super(); this.position.set(HALL.x, 0, HALL.z); this.rotation.y = HALL.a; }
  update(c: THREE.Camera) {
    const a = cos(HALL.a), b = sin(HALL.a), x = c.position.x - HALL.x, z = c.position.z - HALL.z, m = c.matrixWorld.elements, p = c.projectionMatrix.elements, h = 1 / p[0], v = 1 / p[5];
    EYE.x = x * a - z * b; EYE.y = c.position.y; EYE.z = x * b + z * a;
    // Straight up is in the picture, or the highest direction is at a corner or the middle of a side.
    let s = -1; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) s = max(s, (i * h * m[1] + j * v * m[5] - m[9]) / hypot(1, i * h, j * v));
    EYE.steep = m[9] < 0 && abs(m[1]) < -m[9] * h && abs(m[5]) < -m[9] * v ? PI / 2 : asin(min(1, s));
    VIEW.setFromProjectionMatrix(TURN.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).multiply(this.matrixWorld));
    this.look(EYE);
  }
}

/** The open door. From inside the outside shows only through it, and the other way round. */
export const DOOR = new THREE.Box3(new THREE.Vector3(14.2, 8.5, -1.75), new THREE.Vector3(16.4, 15.5, 1.75));
/** 0: in the hall (`within`) or on the way in. 1: between the leaves of the door. 2: outside. */
export const where = (e: Eye, within: boolean, built: boolean) => { const way = e.x > 0 && abs(e.z) < 1.9 && e.y > 8 && e.y < 15; return within || (built && way && e.x < 14.9) ? 0 : way && e.x < 16.25 ? 1 : 2; };

/** The round part comes in a front and a back piece that meet here (radians from the door): from most places in front only the front one is seen. */
export const CUT = 105 * DEG;
/** Which pieces of the round part an eye outside can see: base in front, base behind, the storey of the columns in front and behind. */
export function drum(e: Eye) {
  const { x, y, z } = e, d = hypot(x, z), t = abs(atan2(z, x));
  /** How far round one sees things at radius r that stand before a round wall of radius q. */
  const arc = (q: number, r: number) => (d > r ? acos(q / d) + acos(q / r) : PI), lo = y > 24 ? PI : y > 16.4 ? arc(13.4, 16.75) : arc(16.15, 16.9), hi = y > 29 ? PI : arc(13.4, 16.3);
  // From close below, the cornice of the base hides everything over it. It does so least at the sides, where one looks along it past the feet of the columns.
  const over = y > 15.9 || e.steep > atan2(16 - y, max(0.02, sqrt(max(0, d * d - 261)) - 4)) - 0.05, front = CUT + 8.5 * DEG, back = CUT - 1.5 * DEG;
  return [t - lo < front, t + lo > back, over && t - hi < front, over && t + hi > back];
}

/** Which parts of the hall can be seen: all of them from inside; from the way in and the steps what lies in line with the arch behind the door, and the door itself; nothing from anywhere else.
 *  A sector goes from one arch to the next, `from` to `to` in degrees from the door. */
export function hall(e: Eye, at: number, within: boolean) {
  const { x, y, z } = e;
  if (within || (at === 0 && x < 12)) return { core: true, dome: true, sector: () => true };
  if (x < 12 || (at === 2 && (x < GATE.x || !e.sees(DOOR)))) return { core: false, dome: false, sector: () => false };
  /** Where the line past an edge at (u, v) meets the far wall, 0 to 360 degrees. */
  const far = (u: number, v: number) => { const dx = u - x, dz = v - z, a = dx * dx + dz * dz, b = x * dx + z * dz, t = (-b + sqrt(max(0, b * b - a * (x * x + z * z - 121)))) / a; return ((atan2(z + dz * t, x + dx * t) / DEG) + 360) % 360; }, out = x > GATE.x + 0.1;
  const a = max(far(9.6, 1.45), out ? far(GATE.x, 1.2) : 0) - 14, b = min(far(9.6, -1.45), out ? far(GATE.x, -1.2) : 360) + 14;
  // The ring under the dome shows under the crown of the arch and the head of the door, or not at all.
  const up = min((14.35 - y) / (x - 9.6), out ? (12.1 - y) / (x - GATE.x) : 99);
  return { core: true, dome: atan(up) > atan((23.2 - y) / (x + 11)) - 0.03, sector: (from: number, to: number) => from < 1 || to > 359 || (from < b && to > a) };
}
