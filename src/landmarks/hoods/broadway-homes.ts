import { M } from '../../game/art';
import { awning, type Kit, type Place } from '../exteriors/kit';

/** The Chesterfield on Broadway, after a photo. Its walls are a page of world/book/broadway.ts. */
const CUT = M.CONCRETE, B = M.BRICK;

/** The Chesterfield, Broadway and Oakdale: a slope of green tiles along both streets, white stone between the windows, a raised corner with a carved shield, a red awning. */
export function chesterfield(k: Kit) {
  const wh = 0xddd5c2, br = 0x764438, tile = 0x5f7058, H = 12.6;
  const side = (p: Place, l: number, corner: 1 | -1, piers: number[]) => {
    const D = p.draw, e = corner * l / 2, c = 5.2, a = Math.min(-corner * l / 2, e - corner * c), b = Math.max(-corner * l / 2, e - corner * c), m = (a + b) / 2, w = b - a;
    D.box(0.1, H + 0.02, 0, 0.44, 0.36, l + 0.2, wh, CUT); D.quad([0.42, H + 0.15, b], [0.42, H + 0.15, a], [-1.3, H + 1.75, a], [-1.3, H + 1.75, b], tile, M.SHINGLE); D.quad([-1.3, H + 1.75, b], [-1.3, H + 1.75, a], [-1.34, H, a], [-1.34, H, b], 0x4f5b49); for (let i = 0; i <= Math.round(w / 1.1); i++) { const z = a + (w * i) / Math.round(w / 1.1); D.beam([0.44, H + 0.2, z], [-1.28, H + 1.79, z], 0.09, 0x53644d); } D.box(-1.3, H + 1.78, m, 0.24, 0.16, w, 0x4f5b49);
    D.box(-0.1, H + 0.95, e - corner * (c / 2), 0.5, 1.6, c, br, B, 'b'); D.box(-0.08, H + 1.8, e - corner * (c / 2), 0.66, 0.2, c + 0.2, wh, CUT);
    for (const z of piers) { D.box(0.1, 8.3, z, 0.2, 8.4, 0.4, wh, CUT, 'k'); D.box(0.12, H + 0.95, z, 0.5, 1.5, 1.2, wh, CUT); D.ball(0.32, H + 1.05, z, 0.12, 0.42, 0.34, 7, 0xc8bfaa, CUT); }
  };
  const p = k.wall(509.72, -1713.29, 488.23, -1712.7, 5.2); side(p, 21.5, -1, [2.5, 8]); awning(p, -7.4, 6, 3.1, 1.5, 0xb12a34); const q = k.wall(488.23, -1712.7, 489.47, -1658.12, 5.2); side(q, 54.6, 1, [19, -21]); awning(q, 24, 6, 3.1, 1.5, 0xb12a34); for (const [z, c] of [[10.4, 0x8a3230], [4.9, 0x27406e], [-4.1, 0xc9b636], [-14, 0x1f2224]]) awning(q, z, 5, 3, 1.2, c);
  { const D = q.draw; for (const z of [2.84, 0.6, -3.1, -5.35]) D.box(0.1, 8.3, z, 0.2, 8.4, 0.34, wh, CUT, 'k'); for (const [w, h] of [[5.4, 2.1], [2.8, 2.9]]) { D.box(-0.1, H + h / 2, -1.25, 0.7, h, w, br, B, 'b'); D.box(-0.08, H + h + 0.07, -1.25, 0.86, 0.16, w + 0.16, wh, CUT); } }
  p.frame(); const D = p.draw; D.ball(0.1, H + 2.3, -10.7, 0.5, 0.95, 0.5, 9, wh, CUT); D.ball(0.1, H + 3.2, -10.7, 0.28, 0.24, 0.28, 7, wh, CUT);
}
