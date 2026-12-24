import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win as deep, type Win } from '../exteriors/facade';

/** The window of facade.ts for schools with two hundred of them: panes lie on a sheet in the color of the frame, sill and head are strips. A third of the triangles, and from the street one sees no difference.
 *  Round heads keep the deep frame. */
export function win(S: Shape, x: number, y: number, z: number, w: number, h: number, o: Win = {}) {
  if (o.arch) { deep(S, x, y, z, w, h, o); return; }
  const { trim = 0xd9cdb0, frame = 0x2c2a27, cols = 2, rows = 2, lit = false, sill = true, head = 0, surround = 0, glass = 0x2c353b, bar = 0.055 } = o, m = lit ? M.WINDOW : M.GLASS, r = w / 2;
  const sheet = (d: number, a: number, b: number, c: number, e: number, color: number, code = 0) => S.quad([x + d, c, b], [x + d, c, a], [x + d, e, a], [x + d, e, b], color, code);
  if (surround) sheet(0.015, z - r - surround, z + r + surround, y - surround * 0.5, y + h + surround, trim, M.CONCRETE);
  if (cols * rows <= 6) { const t = bar * 0.8, u = (w - t) / cols, v = (h - t) / rows; sheet(0.035, z - r - t, z + r + t, y - t, y + h + t, frame); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) sheet(0.06, z - r + t + u * i, z - r + u * (i + 1), y + t + v * j, y + v * (j + 1), glass, m); }
  else { sheet(0.035, z - r, z + r, y, y + h, glass, m); for (let i = 0; i <= cols; i++) { const u = z - r + (w * i) / cols, e = (i % cols ? 0.5 : 0.8) * bar; sheet(0.06, u - e, u + e, y, y + h, frame); } for (let i = 0; i <= rows; i++) { const v = y + (h * i) / rows, e = (i % rows ? 0.5 : 0.8) * bar; sheet(0.065, z - r - e, z + r + e, v - e, v + e, frame); } }
  if (head) sheet(0.07, z - r - 0.15, z + r + 0.15, y + h + 0.03, y + h + head, trim, M.CONCRETE);
  if (sill) { const a = z - r - 0.15 - surround / 2, b = z + r + 0.15 + surround / 2; S.quad([x + 0.16, y - 0.18, b], [x + 0.16, y - 0.18, a], [x + 0.16, y - 0.03, a], [x + 0.16, y - 0.03, b], trim, M.CONCRETE); S.quad([x + 0.16, y - 0.03, b], [x + 0.16, y - 0.03, a], [x, y, a], [x, y, b], trim, M.CONCRETE); }
}
