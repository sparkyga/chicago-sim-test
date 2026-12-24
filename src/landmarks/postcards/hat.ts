import { hat, type Scalp } from '../../anim/wardrobe';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';

const { sin, cos, PI, max } = Math, BLUE = 0x2f4468, DARK = 0x1c2433, BRASS = 0xcaa44e;

/** The cap of a mail carrier of 1909: a band, a crown that leans forward a little, a short peak and a number of brass. */
function cap(S: Shape, on: Scalp) {
  const n = 28, at = (i: number, r: number, y: number, lean = 0) => { const a = (i / n) * 2 * PI; return [on.x + cos(a) * (on.ahead + r) + lean, y - lean * cos(a) * 0.8, sin(a) * (on.side + r)]; };
  const rows: [number, number, number, number][] = [[0.010, 0.140, 0, DARK], [0.013, 0.178, 0, BLUE], [0.030, 0.206, 0.004, BLUE], [0.034, 0.232, 0.008, BLUE], [0.022, 0.250, 0.010, BLUE], [-0.05, 0.258, 0.010, BLUE], [-0.118, 0.259, 0.010, BLUE]];
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) { const [r0, y0, l0, c] = rows[k], [r1, y1, l1] = rows[k + 1]; S.quad(at(i + 1, r0, y0, l0), at(i, r0, y0, l0), at(i, r1, y1, l1), at(i + 1, r1, y1, l1), c, M.FABRIC); }
  for (let i = 0; i < n; i++) S.quad(at(i + 1, 0.0165, 0.170), at(i, 0.0165, 0.170), at(i, 0.0165, 0.177), at(i + 1, 0.0165, 0.177), BRASS, M.METAL);
  const m = 12, rim = (j: number, k: number) => { const a = (j / m - 0.5) * 2.0, r = 0.012 + 0.062 * k * max(0, cos(a * 1.45)) ** 0.6; return [on.x + cos(a) * (on.ahead + r), 0.147 - 0.014 * k * cos(a), sin(a) * (on.side + r)]; };
  for (let j = 0; j < m; j++) for (const [k0, k1] of [[0, 0.5], [0.5, 1]]) { const lo = (p: number[]) => [p[0], p[1] - 0.004, p[2]]; S.quad(rim(j, k1), rim(j, k0), rim(j + 1, k0), rim(j + 1, k1), DARK, M.GLOSS); S.quad(lo(rim(j, k0)), lo(rim(j, k1)), lo(rim(j + 1, k1)), lo(rim(j + 1, k0)), DARK, M.GLOSS); }
  const x = on.x + on.ahead + 0.017; S.box(x, 0.160, 0, 0.006, 0.030, 0.058, BRASS, M.METAL); for (const z of [-0.016, 0, 0.016]) S.box(x + 0.0035, 0.160, z, 0.002, 0.016, z ? 0.006 : 0.004, DARK);
}
/** For whoever has delivered all eight. */
export const carrier = () => hat({ id: 'carrier', name: `Mail carrier's cap`, color: BLUE, need: { quest: 'postcards', text: 'For whoever delivers all the old mail' } }, cap);
