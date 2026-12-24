import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, glaze, volume } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';

/** The Theatre School of DePaul University, Fullerton and Racine, Pelli Clarke Pelli 2013, after photographs: storeys of white stone with narrow windows in no
 *  regular order, a glass corner at the street, and on top a long box that reaches out over the entrance and ends in one large blue window. */
const CUT = M.CONCRETE, WHITE = 0xe4e3de, PALE = 0xf0efeb, DARK = 0x3a434b, BLUE = 0x2f5f96, BAR = 0x9aa3a8;
/** An outline in the order of the mapped ones. Its edges face -x, +z, +x, -z. */
export const ring4 = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Narrow windows from z = a to b, in groups with gaps of different length. */
function slits(D: Shape, y: number, h: number, a: number, b: number, seed: number) {
  let z = a + 1.2, n = 0; while (z < b - 1.6) { const w = 0.75 + rnd(seed + n) * 0.7, lit = rnd(seed * 3 + n) > 0.45; D.quad([0.04, y, z + w], [0.04, y, z], [0.04, y + h, z], [0.04, y + h, z + w], lit ? 0x6c6a58 : 0x33414b, lit ? M.WINDOW : M.GLASS); D.quad([0.07, y, z + w / 2 + 0.03], [0.07, y, z + w / 2 - 0.03], [0.07, y + h, z + w / 2 - 0.03], [0.07, y + h, z + w / 2 + 0.03], BAR); D.box(0.05, y - 0.05, z + w / 2, 0.12, 0.1, w, PALE, 0, 'k'); z += w + (rnd(seed * 7 + n) > 0.55 ? 0.45 : 1.6 + rnd(seed * 5 + n) * 2.2); n++; }
}
/** Joints between the slabs of stone, and a shadow line at every floor. */
function joints(D: Shape, l: number, y0: number, y1: number, floors: number[] = []) { for (let y = y0 + 1.4; y < y1 - 0.4; y += 1.4) D.quad([0.02, y, l / 2], [0.02, y, -l / 2], [0.02, y + 0.03, -l / 2], [0.02, y + 0.03, l / 2], 0xc6c6c2); for (const y of floors) D.box(0.04, y, 0, 0.1, 0.16, l, PALE, 0, 'k'); }

export function theatre(k: Kit) {
  const p = k.wall(-711.03, -571.4, -748.72, -570.43), W = 18.85, L = -86, F2 = 4.9, F3 = 9.4, T = 14.4;
  // Three storeys on the whole plot. The street corner is cut back on the ground, with glass behind it.
  const low = ring4(L, 0, -W, W), cut: XZ[] = [[L, -W], [L, W], [-22, W], [-22, W - 1.6], [-1.6, W - 1.6], [-1.6, -4], [0, -4], [0, -W]]; volume(p, low, F2, T, WHITE, CUT, { parapet: 0.6, roof: 0xc9c8c2 }); volume(p, cut, -1, F2, WHITE, CUT, { parapet: 0 });
  p.draw.box(-0.8 - 10.2, F2 - 0.02, W - 0.8, 20.4 + 1.6, 0.06, 1.6, PALE); p.draw.box(-0.8, F2 - 0.02, (W - 4) / 2, 1.6, 0.06, W + 4, PALE);
  each(p, low, (D, l, i) => {
    joints(D, l, F2, T, [F2 + 0.1, F3, T - 0.1]); if (!i) { slits(D, F2 + 0.9, 2.5, -l / 2 + 3, l / 2 - 3, 5); return; }
    if (i === 2) { // Fullerton: glass over two storeys beside the corner
      slits(D, F2 + 1, 2.6, 5.5, l / 2, 11); slits(D, F3 + 0.9, 3.2, -l / 2, l / 2 - 1, 12); glaze(D, 0.06, F2 + 0.2, F3 - 0.2, -10.6, 4.6, 8, 3, { glass: 0x5c6a66, bar: BAR, lit: 0.6, seed: 4 });
    } else { slits(D, F2 + 1, 2.6, -l / 2, l / 2, 20 + i); slits(D, F3 + 0.9, 3.2, -l / 2, l / 2, 30 + i); }
  });
  each(p, cut, (D, l, i) => {
    if (i === 4 || i === 3) { glaze(D, 0.05, 0.1, F2 - 0.05, -l / 2 + 0.1, l / 2 - 0.1, Math.round(l / 1.7), 2, { glass: 0x746d52, bar: BAR, lit: 0.75, seed: i }); return; }
    if (i === 6) { D.box(0.05, 0.3, 0, 0.12, 1.4, l, PALE, CUT, 'k'); slits(D, 1.2, 2.8, 1, l / 2, 40); glaze(D, 0.06, 0.1, F2, -l / 2 + 0.4, 0.4, 5, 2, { glass: 0x5c6a66, bar: BAR, lit: 0.7, seed: 9 }); return; }
    if (i === 1 && l > 30) { for (let j = 0; j < 7; j++) D.box(0.05, 2.1, -l / 2 + 6 + j * 8.4, 0.1, 3, 4.2, j % 3 ? 0x3a464d : 0xa2a7a5, j % 3 ? M.GLASS : M.LOUVER, 'k'); }
  });
  for (const [x, z] of [[-0.5, W - 0.5], [-0.5, 6], [-12, W - 0.5]]) p.column(x, z, -0.5, F2, 0.24, PALE, 0, 10);
  // The name runs over the glass, round the corner.
  p.board(11.6, 0.62, (c, w, h) => { c.fillStyle = 'rgba(178,74,28,0.7)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,226,150,0.6)'; c.font = `700 ${h * 0.58}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('The Theatre School at DePaul University', w / 2, h * 0.54, w * 0.95); }, 0.14, F2 - 0.36, W - 6); p.draw.box(0.02, F2 - 0.36, W - 6, 0.2, 0.7, 11.8, 0x9b3f1c);
  // The fourth storey stands back, behind glass rails.
  const up = ring4(L + 14, -3.6, -W + 3, 6); volume(p, up, T - 0.5, T + 4.4, WHITE, CUT, { parapet: 0.5, roof: 0xc9c8c2 }); each(p, up, (D, l, i) => { joints(D, l, T, T + 4.4); slits(D, T + 0.7, 2.7, -l / 2, l / 2, 50 + i); });
  for (const [a, b] of [[[-0.3, -W + 0.3], [-0.3, 3.4]], [[-0.3, -W + 0.3], [L + 14, -W + 0.3]]] as [XZ, XZ][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.2); for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; p.draw.beam([x, T - 0.1, z], [x, T + 1.1, z], 0.05, BAR); } for (const y of [T + 0.45, T + 0.78, T + 1.1]) p.draw.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.045, BAR); }
  // The stage house, and the upper floors over Racine Avenue.
  const mid = ring4(-74, -44, -7, 13); volume(p, mid, T - 0.5, 24.2, WHITE, CUT, { parapet: 0.6, roof: 0xb9b8b2 }); each(p, mid, (D, l) => joints(D, l, T, 24.2)); const east = ring4(-68, -36, 13, W); volume(p, east, T - 0.5, T + 4.6, WHITE, CUT, { parapet: 0.5, roof: 0xc9c8c2 }); each(p, east, (D, l, i) => { joints(D, l, T, T + 4.6); glaze(D, 0.05, T + 0.5, T + 4, -l / 2 + 0.4, l / 2 - 0.4, Math.max(2, Math.round(l / 1.8)), 2, { glass: 0x4f6470, bar: BAR, lit: 0.4, seed: 60 + i }); });
  // The box: blank white slabs, a dark frame, blue behind the glass.
  const y0 = 13.4, y1 = 26.8, x1 = 4, z0 = 3.4, z1 = W + 0.35, top = ring4(-27, x1, z0, z1); volume(p, top, y0, y1, PALE, CUT, { parapet: 0.3, roof: 0xd6d5d0 }); p.draw.quad([-27, y0, z0], [x1, y0, z0], [x1, y0, z1], [-27, y0, z1], 0xc9c8c4, CUT); each(p, top, (D, l, i) => { if (i !== 2) { for (let y = y0 + 1.34; y < y1 - 0.4; y += 1.34) D.quad([0.02, y, l / 2], [0.02, y, -l / 2], [0.02, y + 0.03, -l / 2], [0.02, y + 0.03, l / 2], 0xd0d0cc); for (let z = -l / 2 + 2.6; z < l / 2 - 0.5; z += 2.6) D.quad([0.02, y0, z + 0.015], [0.02, y0, z - 0.015], [0.02, y1, z - 0.015], [0.02, y1, z + 0.015], 0xd0d0cc); return; }
    for (const s of [1, -1]) { D.box(0.2, (y0 + y1) / 2, s * (l / 2 - 0.3), 0.5, y1 - y0, 0.6, DARK); D.box(0.2, s > 0 ? y1 - 0.4 : y0 + 0.5, 0, 0.5, s > 0 ? 0.8 : 1, l - 1.2, DARK); }
    const a = -l / 2 + 0.6, b = l / 2 - 0.6; D.quad([0.05, y0 + 1, b], [0.05, y0 + 1, a], [0.05, y1 - 0.8, a], [0.05, y1 - 0.8, b], BLUE, M.WINDOW); for (let j = 1; j < 4; j++) D.box(0.12, y0 + 1 + ((y1 - y0 - 1.8) * j) / 4, 0, 0.08, 0.1, b - a, 0x25374a, 0, 'k'); for (let j = 1; j < 7; j++) { const z = a + ((b - a) * j) / 7; D.quad([0.1, y0 + 1, z + 0.03], [0.1, y0 + 1, z - 0.03], [0.1, y1 - 0.8, z - 0.03], [0.1, y1 - 0.8, z + 0.03], 0x25374a); }
  });
}
