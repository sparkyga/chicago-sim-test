import * as THREE from 'three';
import { switchboardMaterial } from '../../render/materials';

/** 1550 North Lake Shore Drive, the wall that looks at North Avenue Beach: from its left corner to the right one as one sees it from there, and the ground floor with windows. */
export const TOWER = { id: 'w210686603', left: [1945.42, 981.23], right: [1903.14, 982.02], y: 10.07, base: 0.3, columns: 12, floors: 34, high: 88.8 / 34 } as const;
/** A concrete high-rise, and 16 times the steps of 15 cm in the wall below its first floor. */
const SEED = 63, STYLE = 11 + 16 * Math.round(TOWER.base / 0.15);
/** The colour the city gives it. The suite compares this as well. */
export const COLOUR = [159, 166, 170];
/** Half windows across. */
export const PANES = TOWER.columns * 2;
/** Every wall of it that shows from the beach, as the city draws it (the suite compares): both ends on the ground, bottom and top, and its own coordinates: length, bottom and top, height, kind, floors.
 *  The part: 0 has windows that are switched one by one, 1 goes dark by floors, 2 is the top. */
const WALLS: [number, number, number, number, number, number, number, number, number, number, number, number, number][] = [
  [1945.42, 981.23, 1903.14, 982.02, 10.77, 99.67, 42.29, 1, 89.9, 89.9, 2, 34, 0],
  [1945.94, 998.72, 1945.42, 981.23, 10.77, 99.67, 17.5, 1, 89.9, 89.9, 2, 34, 1],
  [1913.28, 981.83, 1903.14, 982.02, 99.67, 103.25, 10.14, 1, 4.58, 4.58, 2, 1, 2],
  [1945.94, 998.72, 1945.42, 981.23, 99.67, 103.25, 17.5, 1, 4.58, 4.58, 2, 1, 2],
  [1945.42, 981.23, 1936.88, 981.39, 99.67, 103.25, 8.54, 1, 4.58, 4.58, 3, 1, 2],
  [1936.62, 984.34, 1921.13, 985.03, 98.67, 103.25, 15.51, 0, 4.58, 4.58, 2, 1, 2],
  [1945.94, 998.72, 1945.42, 981.23, 103.25, 108.86, 17.5, 1, 6.61, 6.61, 2, 2, 2],
  [1945.42, 981.23, 1936.88, 981.39, 103.25, 108.86, 8.54, 1, 6.61, 6.61, 3, 2, 2],
  [1936.62, 984.34, 1921.13, 985.03, 103.25, 108.86, 15.51, 1, 6.61, 6.61, 2, 2, 2],
  [1920.88, 985.04, 1905.13, 985.73, 102.25, 108.86, 15.77, 0, 6.61, 6.61, 2, 2, 2],
];
export { WALLS };

const COLS = PANES + 1, ROWS = TOWER.floors + 1;
/** Where the middle of a window is: column 0 to 11 from the left (halves count too: 5.5 is between two), floor 0 to 33. `out` metres in front of the wall. */
export function windowAt(col: number, floor: number, out = 0): [number, number, number] {
  const [ax, az] = TOWER.left, [bx, bz] = TOWER.right, k = (col + 0.5) / TOWER.columns, l = Math.hypot(bx - ax, bz - az);
  return [ax + (bx - ax) * k - ((bz - az) / l) * out, TOWER.y + floor * TOWER.high + 0.6 + (TOWER.high - 0.95) / 2, az + (bz - az) * k + ((bx - ax) / l) * out];
}

/** Lamps that somebody at the fuse box can switch: every half window of the wall, laid over the real one. It costs nothing while nothing is switched. */
export class Wall {
  private data = new Uint8Array(COLS * ROWS * 4);
  private map = new THREE.DataTexture(this.data, COLS, ROWS, THREE.RGBAFormat);
  private out = { value: 0.1 };
  /** What each lamp should be, and what it is by now: a bulb needs a moment. */
  private want = new Float32Array(COLS * ROWS * 3); private now = new Float32Array(COLS * ROWS * 3);
  private wait = new Float32Array(COLS * ROWS);
  private own = new Uint8Array(COLS * ROWS);
  readonly mesh: THREE.Mesh;

  constructor(scene: THREE.Object3D) {
    const pos: number[] = [], nrm: number[] = [], col: number[] = [], uv: number[] = [], inf: number[] = [], look: number[] = [], part: number[] = [], idx: number[] = [], x0 = TOWER.left[0], z0 = TOWER.left[1];
    for (const [ax, az, bx, bz, y0, y1, L, v0, v1, H, kind, floors, p] of WALLS) {
      const w = pos.length / 3, l = Math.hypot(bx - ax, bz - az), n = [-(bz - az) / l, 0, (bx - ax) / l];
      pos.push(ax - x0, y0, az - z0, bx - x0, y0, bz - z0, bx - x0, y1, bz - z0, ax - x0, y1, az - z0); uv.push(0, v0, L, H, L, v0, L, H, L, v1, L, H, 0, v1, L, H);
      for (let i = 0; i < 4; i++) { nrm.push(...n); col.push(COLOUR[0] / 255, COLOUR[1] / 255, COLOUR[2] / 255); inf.push(STYLE, kind, floors, SEED); look.push(0, 128, 0, 0); part.push(p); }
      idx.push(w, w + 1, w + 2, w, w + 2, w + 3);
    }
    const g = new THREE.BufferGeometry(), put = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    put('position', pos, 3); put('normal', nrm, 3); put('color', col, 3); put('wuv', uv, 4); put('inf', inf, 4); put('lk', look, 4); put('part', part, 1); g.setIndex(idx);
    this.map.magFilter = this.map.minFilter = THREE.NearestFilter;
    this.mesh = new THREE.Mesh(g, switchboardMaterial({ value: this.map }, this.out, TOWER.columns, TOWER.floors, TOWER.high, TOWER.base));
    this.mesh.position.set(x0, 0, z0); this.mesh.visible = false; this.mesh.name = 'switchboard'; this.mesh.castShadow = false;
    scene.add(this.mesh);
  }

  /** One half window: a colour from 0 to 2, or null for the light that is there without us. `late` seconds from now. */
  set(col: number, floor: number, c: readonly number[] | null, late = 0) {
    const i = floor * COLS + col;
    if (!c) { this.own[i] = 0; this.want.fill(0, i * 3, i * 3 + 3); this.now.fill(0, i * 3, i * 3 + 3); this.wait[i] = 0; return; }
    if (!this.own[i]) { this.own[i] = 1; this.now.fill(0, i * 3, i * 3 + 3); }
    this.want[i * 3] = c[0]; this.want[i * 3 + 1] = c[1]; this.want[i * 3 + 2] = c[2]; this.wait[i] = late;
  }
  /** Both halves. */
  window(col: number, floor: number, c: readonly number[] | null, late = 0) { this.set(col * 2, floor, c, late); this.set(col * 2 + 1, floor, c, late); }
  /** A whole floor all around, 34 is the top. */
  floor(floor: number, c: readonly number[] | null) { for (let i = 0; i < COLS; i++) this.set(i, floor, c); }
  all(c: readonly number[] | null) { for (let f = 0; f < ROWS; f++) this.floor(f, c); }
  /** Is this window lit by us right now, and how brightly? */
  level(col: number, floor: number) { const i = (floor * COLS + col * 2) * 3; return this.want[i] + this.want[i + 1] + this.want[i + 2]; }
  get busy() { return this.mesh.visible; }

  /** Every frame in which something is switched. `far` is how far away the camera is. */
  update(dt: number, far: number) {
    this.out.value = 0.06 + far * 0.0014;
    let any = false;
    const { want: W, now: N, data: D } = this, up = 1 - Math.exp(-26 * dt), down = 1 - Math.exp(-13 * dt);
    for (let i = 0; i < COLS * ROWS; i++) {
      D[i * 4 + 3] = this.own[i] * 255;
      if (!this.own[i]) continue;
      any = true;
      if (this.wait[i] > 0) this.wait[i] -= dt;
      for (let k = 0; k < 3; k++) { const j = i * 3 + k; if (this.wait[i] <= 0) N[j] += (W[j] - N[j]) * (W[j] > N[j] ? up : down); D[i * 4 + k] = Math.min(255, N[j] * 127.5); }
    }
    this.mesh.visible = any; this.map.needsUpdate = true;
  }
}
