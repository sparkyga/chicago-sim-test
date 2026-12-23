import * as THREE from 'three';

/** Part of a list of corners, and where it stands: foot, reach to the sides, height. */
export interface Block { from: number; to: number; x: number; y: number; z: number; r: number; h: number }

interface Maps { getCamera(i?: number): THREE.Camera; _cascadeData?: THREE.Vector4[] }
let maps: Maps | null = null, sun: THREE.Vector3 | null = null;
/** The light whose shadows this is about. */
export function shine(light: THREE.Object3D & { shadow: unknown }) { maps = light.shadow as Maps; sun = light.position; }

const p = new THREE.Vector3();
/** The sun keeps two shadow maps, one for what is near the eye and one for the rest, and offers everything to both.
 *  This finds the blocks that the map being drawn really needs, as one range, so that nothing is drawn twice. */
export function needed(blocks: Iterable<Block>, eye: THREE.Camera, map: THREE.Camera): [number, number] {
  const c = maps?._cascadeData?.[0], far = map !== maps?.getCamera(0), s = sun, w = s && s.y > 0.05 ? 1 / s.y : 20;
  let a = Infinity, b = 0;
  for (const q of blocks) {
    if (c && s) {
      // How deep it stands in the picture, and how deep its shadow ends.
      const l = Math.min(80, q.h * w), d = -p.set(q.x, q.y, q.z).applyMatrix4(eye.matrixWorldInverse).z, e = -p.set(q.x - s.x * l, q.y, q.z - s.z * l).applyMatrix4(eye.matrixWorldInverse).z;
      if (far ? Math.max(d, e) + q.r < c.z : Math.min(d, e) - q.r > c.y) continue;
    }
    a = Math.min(a, q.from); b = Math.max(b, q.to);
  }
  return b > a ? [a, b] : [1, 0]; // less than nothing: the renderer then skips the call
}
