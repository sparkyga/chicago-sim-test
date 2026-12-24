import { Quaternion, Vector3 } from 'three';
import type { Game } from './game';

const p = new Vector3(), aside = new Vector3(), turn = new Quaternion();

/** Can the player see it? A ball around x, y, z, `r` in radius, that reaches into the camera's picture with no wall, roof or ground in between. Measured
 *  from the camera and not from the figure. Leaves, railings, people and whatever drives count as air, glass as a wall. True as soon as any part of it
 *  shows: for things that change when nobody looks take a generous `r`, for things somebody should have noticed a small one, and how long. */
export function seen(g: Game, x: number, y: number, z: number, r = 0.6): boolean {
  const cam = g.stage.camera, { x: cx, y: cy, z: cz } = cam.position, W = g.world;
  p.set(x - cx, y - cy, z - cz);
  const far = p.length();
  if (far < r) return true;
  p.applyQuaternion(turn.copy(cam.quaternion).invert());
  // Distance to the four sides of the picture.
  const up = Math.tan((cam.fov * Math.PI) / 360), side = up * cam.aspect, deep = -p.z;
  if (deep < -r || (Math.abs(p.x) - deep * side) / Math.hypot(1, side) > r || (Math.abs(p.y) - deep * up) / Math.hypot(1, up) > r) return false;
  if (!W.hidden(cx, cy, cz, x, y, z)) return true;
  // Its middle is hidden. Perhaps the top or one of its sides looks out, as long as that is not through the wall it stands at.
  const e = r * 0.8, l = Math.hypot(x - cx, z - cz) || 1;
  aside.set(((z - cz) / l) * e, 0, (-(x - cx) / l) * e);
  for (let i = 0; i < 3; i++) {
    const s = i === 1 ? 1 : i === 2 ? -1 : 0, X = x + aside.x * s, Y = i ? y : y + e, Z = z + aside.z * s;
    if (!W.hidden(x, y, z, X, Y, Z) && !W.hidden(cx, cy, cz, X, Y, Z)) return true;
  }
  return false;
}
