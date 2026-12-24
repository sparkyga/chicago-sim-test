import * as THREE from 'three';
import { H, PITCH, POST, ROOM, ROWS, SPOT_, TABLES, TOP } from './plan';
import type { Shot } from './trick';

const T = TABLES[0], { tan, sin, cos, max, min, PI } = Math;
/** Where the camera stands for a picture and what it looks at, for this lens and this shape of the screen. */
export interface View { eye: THREE.Vector3; to: THREE.Vector3 }
export const view = (): View => ({ eye: new THREE.Vector3(), to: new THREE.Vector3() });
/** From the chair, high enough for everything to be in it: `w` and `h` metres around a point, seen from `up` radians above the horizon. `part` of the height is free of words and buttons. */
function over(o: View, x: number, y: number, z: number, w: number, h: number, up: number, fov: number, aspect: number, part = 0.62) {
  const v = tan(fov / 2), D = min(2.15 / sin(up), max((w / 2) / (v * aspect * 0.95), (h / 2) / (v * part)) + (h / 2) * cos(up)); o.to.set(x, y, z); o.eye.set(x + cos(up) * D, y + sin(up) * D, z);
}
export function place(shot: Shot, o: View, degrees: number, aspect: number): View {
  const fov = (degrees * PI) / 180, tall = aspect < 0.8, wide = PITCH.col * 7 + 0.02, deep = PITCH.row * 4;
  if (shot === 'table') over(o, T.x + ROWS - 0.03, TOP, T.z, wide, (deep + H * 0.7) * sin(1.16), 1.16, fov, aspect, aspect > 1.9 ? 0.82 : aspect > 1.6 ? 0.74 : 0.62);
  else if (shot === 'palm') over(o, T.x - 0.13, TOP + 0.05, T.z, 0.4, 0.3, 0.98, fov, aspect);
  else if (shot === 'wall') { o.eye.set(T.x + (tall ? 1.2 : 0.42), 1.46, T.z + (tall ? 0.5 : 0.62)); o.to.set(SPOT_.x + 0.4, 1.55, T.z + (tall ? 0.72 : 0.62)); }
  else if (shot === 'stuck') { const D = 0.23 / tan(fov / 2) / min(1, aspect * 1.2); o.eye.set(SPOT_.x + max(0.36, D), SPOT_.y - 0.02, SPOT_.z + 0.04); o.to.set(SPOT_.x, SPOT_.y - 0.012, SPOT_.z); }
  else if (shot === 'held') { const D = 0.15 / tan(fov / 2) / min(1, aspect * 1.3); o.to.set(T.x - 0.07, 1.185, T.z + 0.1); o.eye.set(T.x - 0.07 + max(0.24, D), 1.23, T.z + 0.1); }
  else if (shot === 'ceiling') { o.eye.set(SPOT_.x + 2.5, 1.5, SPOT_.z + 0.35); o.to.set(SPOT_.x + 1.1, 3.0, SPOT_.z - 0.12); }
  else if (shot === 'mine') { const D = 0.2 / tan(fov / 2) / min(1, aspect * 1.3); o.to.set(SPOT_.x + 1.25, ROOM.top, SPOT_.z - 0.15); o.eye.set(SPOT_.x + 1.25 + D * 0.5, ROOM.top - D * 0.9, SPOT_.z - 0.15 + D * 0.06); }
  else { o.eye.set(T.x + (tall ? 1.05 : 0.86), 1.3, T.z + 0.04); o.to.set(POST.x, 1.36, T.z); }
  return o;
}
