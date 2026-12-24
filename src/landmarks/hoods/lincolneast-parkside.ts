import { M } from '../../game/art';
import { rect } from '../exteriors/churches';
import { mine } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { plinth } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { rim } from '../exteriors/townhouses';

/** The Shakespeare, 2230-2258 N Lincoln Park West, 1909, after a photo: a frieze of red brown brick, flat eaves that reach a metre out over the walls, and low
 *  attics of tan brick on the two ends of the middle court. */
const CUT = M.CONCRETE, EAVE = 0x7a5a48, TILE = 0x96543e;
const RING: XZ[] = [[1062.89, -348.99], [1063.02, -333.06], [1105.48, -333.49], [1105.64, -339.65], [1108.85, -340.24], [1108.34, -353.05], [1105.14, -352.62], [1104.74, -360.55], [1091.93, -360.03], [1091.82, -364.91], [1095.17, -365.03], [1095.06, -369.45], [1092.16, -369.63], [1092.05, -375.27], [1095.26, -375.55], [1094.99, -380.13], [1091.64, -380], [1091.22, -385.04], [1104.33, -385.08], [1104.08, -392.25], [1107.44, -392.52], [1107.39, -405.48], [1104.04, -405.35], [1103.94, -412.97], [1077.71, -412.29], [1077.95, -402.36], [1091.67, -402.55], [1092.88, -401.63], [1096.54, -401.75], [1096.65, -396.42], [1092.68, -396.3], [1091.91, -395.24], [1084.29, -395.14], [1084.51, -385.09], [1070.49, -384.89], [1070.55, -373.93], [1082.29, -374.13], [1082.42, -370.93], [1070.84, -370.56], [1070.9, -359.9], [1085.08, -360.09], [1085.46, -350.18], [1092.46, -350.27], [1093.83, -348.89], [1097.79, -349.17], [1097.9, -343.67], [1094.09, -343.71], [1092.86, -342.35], [1079.6, -342.45], [1078.09, -344.14], [1075.05, -344.01], [1074.12, -342.8], [1072.14, -342.81], [1072.03, -349.07]];
export function shakespeare(k: Kit) {
  const p = k.at(1088, -369, 0, 5.78), S = p.draw, r = mine(p, RING); rim(S, r, 9.9, 11.05, 0.06, -0.02, TILE); rim(S, r, 11.05, 11.3, 0.95, 0.3, EAVE); rim(S, r, 11.3, 11.42, 1.02, 0.3, 0x9c7a62);
}

/** The gate of the Brighton, 2322-2330 N Lincoln Park West, after a photo: two short balustrades of limestone with urns, lamps on both sides of the steps. */
export function brighton(k: Kit) {
  const p = k.at(1099.6, -513.6, 0), S = p.draw, LIME = 0xd8cfb8;
  for (const s of [1, -1]) { const a = 1.6, b = 3.7, m = s * (a + b) / 2, w = b - a; S.box(0, 0.2, m, 0.42, 0.5, w, LIME, CUT, 'b'); S.box(0, 1.05, m, 0.4, 0.16, w, LIME, CUT); for (let i = 0; i < 7; i++) S.cyl(0, s * a + (s * w * (i + 0.5)) / 7, 0.44, 0.98, 0.09, 0.07, 6, LIME, CUT, false); p.block(rect(-0.2, 0.2, Math.min(s * a, s * b), Math.max(s * a, s * b)), -0.5, 1.13);
    plinth(p, 0, s * a, 0.55, 0.55, 1.15, LIME, CUT); S.cyl(0, s * a, 1.15, 1.35, 0.14, 0.2, 10, LIME, CUT, false); S.cyl(0, s * a, 1.35, 1.75, 0.2, 0.42, 10, LIME, CUT); S.ball(0, 1.85, s * a, 0.4, 0.26, 0.4, 8, 0x5f8a45, M.FOLIAGE); S.cyl(0.0, s * b, 1.1, 2.6, 0.05, 0.05, 6, 0x24282a); S.box(0, 2.82, s * b, 0.28, 0.46, 0.28, 0xffe2a6, M.LAMP); S.box(0, 3.09, s * b, 0.4, 0.1, 0.4, 0x24282a); }
}
