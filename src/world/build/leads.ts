import { C } from '../classes';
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

export class Leads {
  constructor(private S: Shape, private L: Laid, private size: number, private taken: (x: number, z: number) => boolean, readonly out: Paths) {}
  /** Metres from `d0` on along (nx, nz) to the paving, or -1: none within `most`, or a house stands before it. */
  private to(x: number, z: number, nx: number, nz: number, d0: number, most: number) {
    const at = (d: number) => PAVED[this.L.kind(x + nx * d, z + nz * d) & 255];
    if (at(d0)) return d0;
    for (let d = d0 + 0.25; d < most; d += 0.25) {
      const X = x + nx * d, Z = z + nz * d; if (X < 0 || Z < 0 || X > this.size || Z > this.size || this.taken(X, Z)) return -1;
      const k = at(d); if (!k) continue;
      let a = d - 0.25, b = d; for (let i = 0; i < 4; i++) { const m = (a + b) / 2; if (at(m)) b = m; else a = m; }
      return k === 1 ? b - BEFORE : b + OVER;
    }
    return -1;
  }
  /** A walk `hw` wide to both sides, from `d0` out of the wall at x, z. `wide`: as wide as the steps, for one that is hardly longer than a step. */
  lay(x: number, z: number, nx: number, nz: number, d0: number, hw: number, brick = -1, wide = hw, most = 30) {
    const m = this.to(x, z, nx, nz, d0, most); if (m - d0 < 0.06) return;
    if (m - d0 < 1) hw = wide;
    // Each side ends where the paving begins there, as far as that is a slanted edge and no corner.
    const ux = nz, uz = -nx, far = hw * 1.3, end = (o: number) => { const e = this.to(x + ux * o, z + uz * o, nx, nz, d0, most); return e < 0 || Math.abs(e - m) > far ? m : e; }, e0 = end(-hw + 0.03), e1 = end(hw - 0.03);
    const P = (t: number, o: number) => { const d = d0 + ((o < 0 ? e0 : e1) - d0) * t, X = x + nx * d + ux * o, Z = z + nz * d + uz * o; return [X, this.L.y(X, Z) + UP, Z]; };
    const col = brick < 0 ? STONE : CLAY[brick % CLAY.length], code = brick < 0 ? SLABS : BRICKS, S = this.S; S.at(0, 0, 0);
    /** In as many pieces as the ground asks for: none of it comes up through them, and they do not float. */
    const piece = (t0: number, t1: number, deep: number) => {
      const A = P(t0, -hw), B = P(t0, hw), D = P(t1, hw), E = P(t1, -hw), l = (t1 - t0) * (m - d0);
      if (deep && l > 0.7 && [0.25, 0.5, 0.75].some((f) => [-hw, 0, hw].some((o) => { const t = t0 + (t1 - t0) * f, u = (o + hw) / (2 * hw), y = (A[1] * (1 - f) + E[1] * f) * (1 - u) + (B[1] * (1 - f) + D[1] * f) * u, d = d0 + ((e0 * (1 - u) + e1 * u) - d0) * t, g = this.L.y(x + nx * d + ux * o, z + nz * d + uz * o); return y < g + 0.025 || y > g + 0.1; }))) { piece(t0, (t0 + t1) / 2, deep - 1); piece((t0 + t1) / 2, t1, deep - 1); return; }
      S.quad(A, B, D, E, col, code);
    };
    const n = Math.max(1, Math.round((m - d0) / 5)); for (let i = 0; i < n; i++) piece(i / n, (i + 1) / n, 3);
    const c = [P(0, -hw), P(1, -hw), P(1, hw), P(0, hw)]; for (const q of c) this.out.push(q[0], q[2]);
  }
}
