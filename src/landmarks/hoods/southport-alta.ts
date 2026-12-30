import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { group, type Kit } from '../exteriors/kit';
import { B, CREAM, CUT, DARK, Front, WHITE } from './southport-front-kit';

/** What Alta Vista Terrace shows to Seminary Avenue, after street photos of 2024: the backs of its west row, painted white, cream and grey, with rooms of boards built on, behind wooden fences with gates. The houses themselves are in
 *  exteriors/altavista.ts. */
const BACKS: [x: number, south: number, north: number, high: number][] = [[-557.5, -3465.3, -3473.8, 7.8], [-555.5, -3473.8, -3480.5, 7.8], [-561.1, -3480.2, -3488.4, 9.2], [-557.8, -3487.8, -3495.6, 7.8], [-558, -3495.3, -3503.2, 7.7], [-556, -3502.9, -3510.3, 7.8], [-558.6, -3510.1, -3517.7, 7.6], [-558.5, -3517.4, -3525.1, 7.7], [-559.2, -3524.9, -3532, 7.8], [-556.7, -3532, -3539.9, 10.9], [-557, -3539.9, -3547.2, 10.9], [-559.5, -3547.2, -3554.2, 7.8], [-559.3, -3554.2, -3561.4, 7.8], [-557.2, -3561.4, -3569, 7.8], [-557.4, -3569, -3576.2, 7.7], [-560.6, -3576.2, -3583.4, 7.7], [-560.6, -3583.4, -3591, 7.7], [-560.1, -3591, -3598.6, 7.8], [-560.3, -3598.6, -3605.8, 7.8], [-558.3, -3605.8, -3613.6, 8.1]];
const PAINT = [0x7d8288, 0xb9a98c, 0xd9d5c8, 0x9c7a5c, 0xd6d3ca, 0xd2c7a6, 0x5c6063, 0xa38a6c, 0xcdbfa0, 0xdedbd2, 0xe0ddd4, 0xc9c0a8, 0x9a7458, 0xd8d4c6, 0xb7b2a6, 0xa38a6c, 0xcfcabb, 0x8d9296, 0xc7b797, 0xd9d5c8], WOOD = [0x6b5646, 0x8a6240, 0x5c5049, 0x9a7048, 0x3a3634, 0xb9a98a];
const LANE = -562.9;
export function backs(k: Kit) {
  BACKS.forEach(([x, s, n, H], i) => {
    const f = new Front(k, [x, n + 0.02], [x, s - 0.02]), l = f.l, c = PAINT[i], boards = i % 3 !== 1; f.x = 0.16; f.skin(-0.05, l + 0.05, -0.4, H - 0.15, c, B, 0.16, -2.6).line(0, l, H - 0.12, 0.14, 0x6f6b64, 0.2, CUT); for (const y of H > 10 ? [4.6, 7.8] : [4.6]) f.win([l * 0.24, l * 0.74], y, 0.95, 1.75, { frame: i % 4 ? WHITE : DARK, trim: c, head: 0 }).win(l * 0.5, y + 0.4, 0.5, 1.1, { frame: WHITE, trim: c });
    // A room built on: boards on brick below, or a porch of glass.
    const room = Math.max(0, x - LANE - 2.2); if (room > 1.4 && i % 5 !== 4) { const d = Math.min(room, 2.6), w = l * (boards ? 0.56 : 0.86), u0 = i % 2 ? 0.1 : l - w - 0.1, top = boards && i % 4 !== 3 ? 6.4 : 3.3, e = boards ? [0xd4d1c8, 0x55595c, 0xb3aca0][i % 3] : c; f.skin(u0, u0 + w, -0.4, top, e, boards ? M.BOARDS : B, d, 0.1); f.x = d; f.line(u0 - 0.1, u0 + w + 0.1, top, 0.16, 0x5f5b55, 0.2); f.win([u0 + w * 0.3, u0 + w * 0.72], 0.9, 1.1, 1.6, { frame: WHITE, trim: WHITE, surround: 0.08, cols: 2 }); if (top > 5) f.win(u0 + w / 2, 4.1, w * 0.62, 1.4, { cols: 4, rows: 1, frame: WHITE, trim: WHITE, surround: 0.08 }); f.x = 0.16; f.p.block([[0, f.z(u0)], [d, f.z(u0)], [d, f.z(u0 + w)], [0, f.z(u0 + w)]], -0.4, top); } else f.win(l * 0.7, 1, 1.2, 1.7, { cols: 2, frame: WHITE, trim: CREAM }).door(l * 0.28, 0.15, 0.95, 2.2, 0x4a4a48);
    // The fence toward the street, with a gate.
    if (i === 10 || i === 14 || x - LANE < 1.9) return; const g = new Front(k, [LANE, n], [LANE, s]), z0 = 0, z1 = g.l - 0.02, w = WOOD[(i * 5 + 1) % 6], h = i % 3 ? 1.85 : 2.05; g.S.box(0, h / 2 - 0.1, 0, 0.08, h + 0.2, z1 - z0, w, M.PLANKS); g.S.box(0, h + 0.02, 0, 0.16, 0.07, z1 - z0, w); for (const u of [0.06, 2.9, g.l - 0.06]) g.S.box(0.06, h / 2 + 0.1, g.z(u), 0.14, h + 0.3, 0.14, 0x2b2a29); g.S.box(0.07, 1, g.z(3.5), 0.05, 0.12, 0.05, 0xb9b4a6); g.p.fence(0, g.z(z0), 0, g.z(z1), -0.2, h);
  });
}
/** Nettelhorst toward Aldine at the corner of Broadway: tall windows over the yellow stone, and the second porch with its red doors under three great lights. */
export function aldineCorner(k: Kit) {
  const st = 0xc9b888, li = 0xc6bca4, W = { frame: 0x5b4a40, trim: li, head: 0.24 } as const, f = new Front(k, [448.27, -2416.81], [438.38, -2416.58]), l = f.l; f.sheet(0, l, -0.8, 4.2, st, M.STONE, 0.12).line(0, l, 4.25, 0.26, li, 0.24, CUT).line(0, l, 17.1, 0.34, li, 0.6, CUT).line(0, l, 16.65, 0.4, li, 0.3, CUT).line(0, l, 12.5, 0.2, li, 0.14, CUT); for (const y of [5.3, 9.4, 13.4]) f.win([3, 7.6], y, 1.25, 2.4, W); f.win([3, 7.6], 1.3, 1.1, 1.7, W);
  const t = new Front(k, [438.37, -2417.65], [431.66, -2417.55]), L = t.l, m = L / 2; t.sheet(0, L, -0.8, 4.2, st, M.STONE, 0.12).line(0, L, 17.1, 0.34, li, 0.6, CUT).line(0, L, 16.65, 0.4, li, 0.3, CUT).line(0, L, 8.9, 0.24, li, 0.16, CUT).line(0, L, 12.9, 0.24, li, 0.16, CUT); for (const y of [5.6, 9.6, 13.5]) { t.sheet(m - 2.2, m + 2.2, y - 0.15, y + 2.8, li, CUT, 0.12); t.x = 0.14; t.win([m - 1.42, m, m + 1.42], y, 1.25, 2.6, { ...W, rows: 3, head: 0 }); t.x = 0.1; }
  t.skin(m - 2.6, m + 2.6, -0.6, 4.7, li, CUT, 0.8).line(m - 2.8, m + 2.8, 4.8, 0.3, li, 1, CUT); t.sheet(m - 1.35, m + 1.35, 0, 3.1, 0x2a2623, 0, 0.82); t.x = 0.82; t.door(m - 0.62, 0.1, 1.15, 2.8, 0xa63a34).door(m + 0.62, 0.1, 1.15, 2.8, 0xa63a34); for (const s of [1, -1]) t.S.box(1, 1.9, t.z(m + s * 1.9), 0.5, 4.2, 0.6, st, M.STONE, 'b'); t.S.box(0.86, 3.75, 0, 0.06, 0.5, 3, 0x9a5a48); t.steps(m, 0.12, 3.2, 0xb9b2a4, CUT, 0.82, false);
}
export function alta(g: Game) { group(g, 'sp:altabacks1', -560, -3502, 'chunk', backs); group(g, 'sp:aldinecorner', 440, -2417, 'chunk', aldineCorner); }
