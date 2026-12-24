import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, rnd, words } from '../exteriors/townhouses';
import { ironFence } from './parts';

/** DePaul University College of Education at Halsted and Belden, after the picture on the university's map: rose brick with thin bands of limestone over a stone ground floor,
 *  broad dark windows in threes, stone blocks that lean out over every bay, and a corner of three faces with the entrance between heavy piers. */
const B = M.BRICK, CUT = M.CONCRETE, ROSE = 0xa86a60, SLATE = 0x676a70, LIME = 0xd8cfb8, GLASS = 0x35424e, FRAME = 0x22282d, H = 15.2, G0 = 5, F = 4.6;
export const EDU: XZ[] = [[122.75, -383.4], [123.65, -351.9], [125.01, -350.52], [154.59, -351.2], [153.55, -392.35], [131, -391.7], [126.6, -390.9], [123.4, -387.6]];
const up = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
/** Dark window: `n` panes side by side, a bar a third of the way down. */
const dark = (S: Shape, y: number, z: number, w: number, h: number, n: number, lit: boolean) => { up(S, 0.05, z - w / 2, z + w / 2, y, y + h, FRAME); for (let i = 0; i < n; i++) { const a = z - w / 2 + (w * i) / n + 0.06, b = a + w / n - 0.12; up(S, 0.07, a, b, y + 0.08, y + h * 0.68, GLASS, lit ? M.WINDOW : M.GLASS); up(S, 0.07, a, b, y + h * 0.72, y + h - 0.08, GLASS, lit ? M.WINDOW : M.GLASS); } S.box(0.08, y - 0.1, z, 0.18, 0.18, w + 0.3, LIME, CUT, 'k'); };
/** Stone that leans out over a bay, like a cornice cut in pieces. */
const lean = (S: Shape, y: number, z: number, w: number, h = 0.95) => { const d = 0.5, a = z - w / 2, b = z + w / 2; S.quad([0.06, y, b], [0.06, y, a], [d, y + h, a - 0.2], [d, y + h, b + 0.2], LIME, CUT); for (const [e, s] of [[a, -0.2], [b, 0.2]]) S.quad([0, y, e], [0.06, y, e], [d, y + h, e + s], [0, y + h, e + s], LIME, CUT, true); S.box(d / 2, y + h + 0.1, z, d + 0.1, 0.22, w + 0.55, LIME, CUT, 'k'); };
export function education(k: Kit) {
  const { p } = house(k, { ring: EDU, y: 6.05, h: H, wall: ROSE, side: ROSE, to: [[-1, 0], [0, -1], [0, 1], [1, 0]], parapet: 0.9, coping: LIME, roof: 0xb5b2a8 }, (S, l, i, q) => {
    up(S, 0, -l / 2, l / 2, G0, H, ROSE, B); up(S, 0.02, -l / 2, l / 2, -1, G0, LIME, CUT); if (i !== 2) S.box(0.1, 0.35, 0, 0.2, 0.7, l, 0xc4baa2, CUT, 'k'); if (l < 3 || i === 2) return; // the houses next door stand a hand's breadth from the south wall
    if (i > 4) { // the corner
      for (const f of [0, 1]) dark(S, G0 + 0.95 + f * F, 0, 3, 2.9, 3, rnd(i + f) > 0.4); lean(S, H - 1.15, 0, l - 0.5); for (const y of [G0 + 2, G0 + 3.4, G0 + F + 1.6, G0 + F + 3]) S.box(0.03, y, 0, 0.08, 0.12, l, LIME, CUT, 'k'); return;
    }
    const n = Math.round(l / 7), w = l / n; for (let j = 0; j < n; j++) {
      const z = -l / 2 + w * (j + 0.5); for (const f of [0, 1]) { const y = G0 + 0.95 + f * F; dark(S, y, z, 3.1, 2.8, 3, rnd(i * 7 + j * 3 + f) > 0.5); for (const s of [1, -1]) { for (const e of [0.55, 1.75]) S.box(0.05, y + e, z + s * 1.95, 0.12, 0.14, 0.62, LIME, CUT, 'k'); } }
      for (const s of [1, -1]) S.box(0.1, (G0 + H) / 2 - 0.3, z + s * 1.95, 0.2, H - G0 - 0.8, 0.56, ROSE, B, 'ktb'); lean(S, G0 - 0.95, z, 4.3, 0.85); lean(S, H - 1.15, z, 4.3); for (const s of [1, -1]) dark(S, 1.4, z + s * 0.95, 1.4, 2.4, 1, (i + j) % 3 === 0);
      // Between the bays a recess of darker brick with narrow windows.
      if (j) { const c = z - w / 2; up(S, 0.03, c - 1, c + 1, G0 - 1, H - 0.4, SLATE, B); for (const s of [1, -1]) for (const f of [0, 1]) dark(S, G0 + 0.95 + f * F, c + s * 0.48, 0.72, 2.8, 1, false); up(S, 0.05, c - 0.95, c + 0.95, 0.8, G0 - 0.9, SLATE, B); dark(S, 1.4, c, 1.3, 2.4, 1, true); }
    } void q;
  }), S = p.draw;
  // Porch at the corner: piers, a heavy stone roof, doors behind, steps.
  const at = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }, [cx, cz] = at(125.1, -389.25); p.frame(cx, 0, cz, Math.PI * 0.755);
  S.box(1.3, G0 - 0.75, 0, 3, 1.5, 10.6, LIME, CUT, 'k'); S.box(1.45, G0 + 0.05, 0, 3.5, 0.24, 11.2, 0xe6dec9, CUT, 'k'); p.bump(-0.5, 2.9, -5.3, 5.3, G0 - 1.5, G0 + 0.17); for (const z of [-4.6, -1.7, 1.7, 4.6]) { S.box(2.2, 1.9, z, 1.15, 4.6, 1.15, LIME, CUT, 'tb'); for (const y of [1, 2.2, 3.3]) S.box(2.2, y, z, 1.2, 0.14, 1.2, ROSE, 0, 'tb'); p.bump(1.6, 2.8, z - 0.6, z + 0.6, -0.5, G0 - 1.4); }
  up(S, 0.1, -2.4, 2.4, 0.5, 3.5, FRAME); for (const e of [-1.8, -0.6, 0.6, 1.8]) up(S, 0.13, e - 0.52, e + 0.52, 0.6, 2.9, GLASS, M.WINDOW); S.box(1.4, 0.18, 0, 2.9, 0.75, 9.8, 0xb9b4a8, CUT, 'kb'); p.bump(-0.5, 2.85, -4.9, 4.9, -0.5, 0.55); for (const [x, h] of [[3.05, 0.37], [3.4, 0.19]]) { S.box(x, h / 2 - 0.1, 0, 0.36, h + 0.2, 3, 0xb9b4a8, CUT, 'kb'); p.bump(x - 0.18, x + 0.18, -1.5, 1.5, -0.5, h); }
  words(p, 'COLLEGE OF EDUCATION', 2.83, G0 - 0.7, 0, 6.6, 0.55, '#3c4a5c', '#d8cfb8', { weight: 700 }); p.frame();
  ironFence(k, [[119.9, -378], [120.8, -352.5]], { h: 1.4, gates: false }); ironFence(k, [[134, -394.4], [152.5, -394.9]], { h: 1.4, gates: false });
}
