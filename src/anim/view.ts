import type { PerspectiveCamera } from 'three';
import { hyp } from './steps';

/** What the camera sees: enough to know whose bones need working out, and how often. */
export class View {
  /** Where the eye is. */ x = 0; y = 0; z = 0;
  /** How much larger everything appears than at the usual angle of view. */ zoom = 1;
  private tx = 1; private ty = 1;
  private readonly f = [0, 0, -1]; private readonly r = [1, 0, 0]; private readonly u = [0, 1, 0];

  look(cam: PerspectiveCamera) {
    cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, t = Math.tan((cam.fov * Math.PI) / 360);
    this.x = e[12]; this.y = e[13]; this.z = e[14]; this.ty = t; this.tx = t * cam.aspect; this.zoom = 0.727 / t;
    for (let i = 0; i < 3; i++) { this.r[i] = e[i]; this.u[i] = e[4 + i]; this.f[i] = -e[8 + i]; }
  }
  /** Is something of that size in the picture, or close to its edge? */
  shows(x: number, y: number, z: number, size = 1) {
    const { f, r, u } = this, dx = x - this.x, dy = y - this.y, dz = z - this.z, a = dx * f[0] + dy * f[1] + dz * f[2], w = size + 1.5;
    return a > -w && Math.abs(dx * r[0] + dy * r[1] + dz * r[2]) < a * this.tx + w && Math.abs(dx * u[0] + dy * u[1] + dz * u[2]) < a * this.ty + w;
  }
  /** Work out the bones of an animal every so many frames: all the time close by and for whoever is quick, less often farther off, and now and then for those out of the picture. */
  every(x: number, y: number, z: number, size: number, quick: boolean, few: boolean) {
    if (!this.shows(x, y, z, size)) return 8;
    const d = hyp(x - this.x, y - this.y, z - this.z) / (this.zoom * (few ? 0.7 : 1)) - size * 4;
    return d < 11 || (quick && d < 28) ? 1 : d < 32 || (quick && d < 60) ? 2 : d < 60 ? 3 : 5;
  }
}
