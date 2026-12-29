import { C } from '../classes';
import { LEADENDS } from './leadends';
import type { Laid } from './ground';
import type { Shape } from './shape';

/** Front walks: from the foot of the steps to where the paving of the map begins, by its own outline and on the ground as it is drawn. One sheet for each, of concrete or brick,
 *  so that nothing lies on anything else. */

/** Corners of a walk in chunk metres, eight numbers: foot and end of the one side, end and foot of the other. For gardens, small plants and snow. */
export type Paths = number[];
/** Surface codes of a walk of slabs and of one of brick, see render/glsl.ts. */
const SLABS = 60, BRICKS = 62, STONE = 0xc4bdb0, CLAY = [0x9c5a48, 0x8f5444, 0xa0644c];
/** Where a walk ends. The roadway is one, if there is no sidewalk; 1 for what lies lower than the lawn. */
const PAVED = new Uint8Array(256);
for (const c of [C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]) PAVED[c] = 1;
for (const c of [C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT, C.SIDEWALK, C.PLAZA, C.PATH, C.TRAIL, C.STEPS, C.PIER, C.DECK, C.PAVED, C.CURB, C.TACTILE, C.COURT, C.PLAYGROUND, C.PLATFORM, C.BOARDWALK, C.REDBRICK, C.YELLOWBRICK, C.BRICKS]) PAVED[c] = 2;
/** How high it lies over the lawn, how far it reaches over the edge of the paving, how far it ends before the curb. */
const UP = 0.05, OVER = 0.04, BEFORE = 0.16;

/** The ends of walks that lie in the next block of the map: a worker knows only the ground of its own. */
let ENDS: number[][] | null = null;

export class Leads {
  private ends: number[][];
  constructor(private S: Shape, private L: Laid, private size: number, private taken: (x: number, z: number) => boolean, readonly out: Paths, x0: number, z0: number) {
    this.ends = (ENDS ??= LEADENDS.split(' ').filter(Boolean).map((t) => t.split(',').map((v, i) => (i < 2 ? +v / 10 : +v)))).map(([x, z, k]) => [x - x0, z - z0, k]).filter(([x, z]) => x > -30 && z > -30 && x < size + 30 && z < size + 30 && (x < 0 || z < 0 || x > size || z > size));
  }
  /** Metres from `d0` on along (nx, nz) to the paving, or -1: none within `most`, or a house stands before it. */
  private to(x: number, z: number, nx: number, nz: number, d0: number, most: number) {
    const at = (d: number) => PAVED[this.L.kind(x + nx * d, z + nz * d) & 255];
    if (at(d0)) return d0;
    for (let d = d0 + 0.25; d < most; d += 0.25) {
      const X = x + nx * d, Z = z + nz * d; if (X < 0 || Z < 0 || X > this.size || Z > this.size) {
        for (const [u, v, low] of this.ends) { const e = (u - x) * nx + (v - z) * nz; if (e > d - 0.3 && e < most && Math.abs((v - z) * nx - (u - x) * nz) < 0.25) return low ? e - BEFORE : e + OVER; }
        return -1;
      }
      if (this.taken(X, Z)) return -1;
      const k = at(d); if (!k) continue;
      let a = d - 0.25, b = d; for (let i = 0; i < 4; i++) { const m = (a + b) / 2; if (at(m)) b = m; else a = m; }
      return k === 1 ? b - BEFORE : b + OVER;
    }
    return -1;
  }
  /** A walk `hw` wide to both sides, from `d0` out of the wall at x, z. `wide`: as wide as the steps, for one that is hardly longer than a step. Where the way straight out leads nowhere,
   *  it turns along the house to the nearer paving. Gives how far out it goes, 0 if there is none. */
  lay(x: number, z: number, nx: number, nz: number, d0: number, hw: number, brick = -1, wide = hw, most = 30): number {
    const m = this.to(x, z, nx, nz, d0, most);
    if (m >= 0) { if (m - d0 > 0.06) this.straight(x, z, nx, nz, d0, m, m - d0 < 1 ? wide : hw, brick, most); return Math.max(d0, m); }
    let best = 24, turn = 0, out = 0;
    for (const o of [0.7, 1.5, 3]) {
      const d = d0 + hw + o, X = x + nx * d, Z = z + nz * d; if (this.shut(x, z, nx, nz, d0 + 0.2, d + hw)) break;
      for (const s of [1, -1]) { const e = this.to(X, Z, nz * s, -nx * s, hw, 24); if (e > hw && e + o < best && !this.shut(X, Z, nz * s, -nx * s, hw, e, hw)) { best = e + o; turn = s; out = d; } }
    }
    if (!turn) return 0;
    this.strip(x, z, nx, nz, d0, out + hw, out + hw, -hw, hw, brick);
    this.straight(x + nx * out, z + nz * out, nz * turn, -nx * turn, hw, best - (out - d0 - hw), hw, brick, 24); return out + hw;
  }
  /** Is a stretch of way not free: a house on it, or the edge of the block? `w`: to both sides. */
  private shut(x: number, z: number, nx: number, nz: number, d0: number, d1: number, w = 0) { for (let d = d0; d <= d1; d += 0.5) for (const o of w ? [-w, 0, w] : [0]) { const X = x + nx * d + nz * o, Z = z + nz * d - nx * o; if (X < 0 || Z < 0 || X > this.size || Z > this.size || this.taken(X, Z)) return true; } return false; }
  private straight(x: number, z: number, nx: number, nz: number, d0: number, m: number, hw: number, brick: number, most: number) {
    // Paving that runs along beside the way, such as a drive, takes the place of so much of it.
    const ux = nz, uz = -nx, mid = (d0 + m) / 2, beside = (o: number) => [d0 + 0.05, mid].every((d) => PAVED[this.L.kind(x + nx * d + ux * o, z + nz * d + uz * o) & 255]), side = (s: number) => { let o = hw; while (o > 0.05 && beside(s * (o - 0.02))) o -= 0.05; return s * o; }, a = side(-1), b = side(1);
    if (b - a < Math.min(0.5, hw)) return;
    // Each side ends where the paving begins there, as far as that is a slanted edge and no corner.
    const far = hw * 1.3, end = (o: number) => { const e = this.to(x + ux * o, z + uz * o, nx, nz, d0, most); return e < 0 || Math.abs(e - m) > far ? m : e; };
    this.strip(x, z, nx, nz, d0, end(a + 0.03), end(b - 0.03), a, b, brick);
  }
  /** The sheet itself: from d0 to e0 on the side a and to e1 on the side b. */
  private strip(x: number, z: number, nx: number, nz: number, d0: number, e0: number, e1: number, a: number, b: number, brick: number) {
    const ux = nz, uz = -nx, m = (e0 + e1) / 2, P = (t: number, o: number) => { const d = d0 + ((o === a ? e0 : e1) - d0) * t, X = x + nx * d + ux * o, Z = z + nz * d + uz * o; return [X, this.L.y(X, Z) + UP, Z]; };
    const col = brick < 0 ? STONE : CLAY[brick % CLAY.length], code = brick < 0 ? SLABS : BRICKS, S = this.S; S.at(0, 0, 0);
    /** In as many pieces as the ground asks for: none of it comes up through them, and they do not float. */
    const piece = (t0: number, t1: number, deep: number) => {
      const A = P(t0, a), B = P(t0, b), D = P(t1, b), E = P(t1, a), l = (t1 - t0) * (m - d0);
      if (deep && l > 0.7 && [0.25, 0.5, 0.75].some((f) => [a, (a + b) / 2, b].some((o) => { const t = t0 + (t1 - t0) * f, u = (o - a) / (b - a), y = (A[1] * (1 - f) + E[1] * f) * (1 - u) + (B[1] * (1 - f) + D[1] * f) * u, d = d0 + ((e0 * (1 - u) + e1 * u) - d0) * t, g = this.L.y(x + nx * d + ux * o, z + nz * d + uz * o); return y < g + 0.025 || y > g + 0.1; }))) { piece(t0, (t0 + t1) / 2, deep - 1); piece((t0 + t1) / 2, t1, deep - 1); return; }
      S.quad(A, B, D, E, col, code);
    };
    const n = Math.max(1, Math.round((m - d0) / 5)); for (let i = 0; i < n; i++) piece(i / n, (i + 1) / n, 3);
    for (const q of [P(0, a), P(1, a), P(1, b), P(0, b)]) this.out.push(q[0], q[2]);
  }
}
