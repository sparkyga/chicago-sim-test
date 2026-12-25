import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { SERIF, box, quarter, write, type Kit } from '../exteriors/kit';
import { flat, inset, stage, walls, type XZ } from '../exteriors/roofs';
import { flemish, scroll } from './lakeviewwest-gable';
import { mine } from '../exteriors/facade';
import { BARS, BR, CUT, sheet, win, type Win } from './northcenter-homes';
import { mass } from './northcenter-parts';
import { inside, pavedTo, type Inside } from './northcenter-shops';

/** Large new houses of North Center, after photographs of 2024 to 2026. Two of them stand on lots that are still empty on the map; their outlines are from the county's aerial picture of 2025. Outlines run counter-clockwise on the map, the street front comes last. */
const BLACK = 0x2a2b2f, PANE: Win = { c: 0, f: 0x1f2124, sill: false, one: true }, LIME = 0xcfc6b2;
/** A bay of deep balconies drawn flat: dark glass, the edges of the floors, rails with boxes of plants. */
function loggia(S: Shape, T: Shape, z: number, w: number, ys: number[], h: number, green: boolean, edge = 0x3a3330) {
  sheet(S, 0.03, ys[0] - 0.1, ys[ys.length - 1] + h, z - w / 2, z + w / 2, 0x1c1e21); for (const y of ys) { const n = Math.max(1, Math.round(w / 2.2)); for (let i = 0; i < n; i++) { const c = w / n, a = z - w / 2 + c * i; sheet(S, 0.05, y + 0.15, y + h - 0.65, a + 0.12, a + c - 0.12, 0x3c464c, i % 2 ? M.WINDOW : M.GLASS); } S.box(0.12, y - 0.08, z, 0.24, 0.22, w, edge, 0, 'k'); T.quad([0.22, y + 0.05, z + w / 2], [0.22, y + 0.05, z - w / 2], [0.22, y + 1.0, z - w / 2], [0.22, y + 1.0, z + w / 2], 0x24262a, BARS); S.box(0.22, y + 1.02, z, 0.05, 0.05, w, 0x24262a, 0, 'k'); if (green) for (const s of [-0.22, 0.22]) { S.box(0.32, y + 0.92, z + s * w, 0.2, 0.2, w * 0.36, 0x33363a, 0, 'k'); S.box(0.33, y + 1.12, z + s * w, 0.26, 0.26, w * 0.34, 0x6d8a4b, M.FOLIAGE, 'k'); } }
}
/** Belfield, 3924 N Lincoln, 2025, by Space Architects: dark red brick with fluted piers over shops framed in pale stone, a fifth floor of black panels set back behind terraces. */
const BELFIELD: XZ[] = [[-2338.94, -3685.72], [-2356.36, -3676.75], [-2372, -3676.4], [-2371.51, -3632.77], [-2351.43, -3632.77], [-2351.62, -3641.38], [-2342.72, -3641.63], [-2342.53, -3637.32], [-2335.98, -3627.15], [-2314.56, -3638.23]];
function belfield(k: Kit) {
  const brick = 0x6d4840, TOP = 14.2, F = [4.85, 7.95, 11.05], y = k.ground(-2322, -3664), { p } = mass(k, BELFIELD, y, TOP, brick, (S, l, i, q) => {
    S.box(0.1, TOP - 0.35, 0, 0.2, 0.5, l, LIME, CUT, 'k'); S.box(0.16, TOP + 0.02, 0, 0.42, 0.16, l + 0.1, 0xe0d9c8, CUT);
    const panes = (z: number, w: number, n: number) => { const c = w / n; for (let j = 0; j < n; j++) { const a = z - w / 2 + c * (j + 0.5); for (const v of F) win(S, v + 0.45, a, 1.05, 1.95, { ...PANE, bars: [2, 2] }, 0.02); } for (let j = 0; j <= n; j++) for (const e of [-0.09, 0.09]) S.box(0.09, 9.2, z - w / 2 + c * j + e, 0.18, 9, 0.11, brick, BR, 'tbk'); for (let j = 0; j <= n; j++) S.box(0.12, 13.55, z - w / 2 + c * j, 0.2, 0.3, 0.34, LIME, CUT, 'k'); };
    if (i === 9) { // Lincoln Avenue, from the reader's left
      let s = l / 2; for (const [kind, w, n] of [['w', 4.6, 2], ['b', 6.6, 0], ['w', 8.4, 4], ['b', 6.4, 0], ['w', 8.8, 4], ['b', 6.6, 0], ['w', 4.4, 2], ['b', 3.8, 0], ['w', l - 49.6, 2]] as const) { const z = s - w / 2; if (kind === 'w') panes(z, w - 0.3, n); else loggia(S, q.thin, z, w - 0.2, F, 2.95, true); s -= w; }
      S.box(0.06, 4.35, 0, 0.14, 0.62, l, LIME, CUT, 'k'); sheet(S, 0.02, 0, 4.1, -l / 2, l / 2, 0x26292c); const n = 13; for (let j = 0; j <= n; j++) S.box(0.08, 2.05, -l / 2 + (l * j) / n, 0.2, 4.1, 0.75, LIME, CUT, 'tbk'); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n, w = l / n - 1.0; inside(q, (['cafe', 'cafe', 'rent', 'rent', 'clothes', 'clothes', 'shelves', 'blinds', 'plants', 'plants', 'rent', 'rent', 'rent'] as Inside[])[j], 0.045, 0.45, 3.0, z - w / 2, z + w / 2, j); sheet(S, 0.04, 3.15, 3.95, z - w / 2, z + w / 2, 0x4a555b, M.GLASS); if (j % 4 === 1) for (const e of [-0.55, 0.55]) S.box(0.08, 1.3, z + e, 0.06, 2.6, 0.08, 0x1f2124, 0, 'k'); }
    } else if (i === 2) { // Damen Avenue
      for (let z = l / 2 - 3.4, j = 0; z > -l / 2 + 3; z -= 6.2, j++) if (j % 3 === 1) loggia(S, q.thin, z, 4.6, F, 2.95, false); else panes(z, 3.6, 2); S.box(0.06, 4.35, 0, 0.14, 0.5, l, LIME, CUT, 'k'); for (let z = l / 2 - 3.4, j = 0; z > -l / 2 + 3; z -= 6.2, j++) if (j === 5) { S.box(0.05, 1.5, z, 0.08, 3, 4.6, 0x3a3d40, 0, 'k'); } else win(S, 1.1, z, 2.6, 2.2, { ...PANE, n: 2 });
    } else { S.box(0.06, 7.5, 0, 0.1, 0.24, l, LIME, CUT, 'k'); for (let z = -l / 2 + 3; z < l / 2 - 2; z += 5.4) for (const v of F) win(S, v + 0.45, z, 1.7, 1.9, { ...PANE, n: 2 }); }
  }, { low: 0.3, roof: 0xb9b5aa });
  const r = mine(p, inset(BELFIELD, 1.9)), H = 17.7, D = p.draw; walls(D, r, TOP - 0.3, H, BLACK, 0); flat(D, r, H - 0.12, 0x7f9a55, M.MOWN); p.block(r, TOP - 0.3, H); r.forEach((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); D.box(0, H, 0, 0.5, 0.26, l + 0.3, 0x35363a, 0, 'b'); const n = Math.floor(l / 2.7); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; sheet(D, 0.03, TOP + 0.15, H - 0.75, z - 0.95, z + 0.95, 0x46535a, j % 3 ? M.GLASS : M.WINDOW); } }); p.frame();
  const e = mine(p, inset(BELFIELD, 0.18)); for (const i of [9, 2]) { const a = e[i], b = e[(i + 1) % e.length]; p.thin.quad([a[0], TOP + 0.1, a[1]], [b[0], TOP + 0.1, b[1]], [b[0], TOP + 1.05, b[1]], [a[0], TOP + 1.05, a[1]], 0x24262a, BARS); p.fence(a[0], a[1], b[0], b[1], TOP - 0.2, TOP + 1.1); }
  for (let j = 0; j < 9; j++) { const [x, , z] = p.local(-2318.6 - j * 2.35, 0, -3641.6 - j * 4.55); D.ball(x, TOP + 0.4, z, 0.5, 0.45, 0.6, 6, [0x6d8a4b, 0x4f7a45, 0x9aa45a][j % 3], M.FOLIAGE); }
  const [cx, , cz] = p.local(-2346, 0, -3657); D.box(cx, H + 1.2, cz, 6, 2.6, 4.4, 0x3a3b3f); p.block([[cx - 3, cz - 2.2], [cx + 3, cz - 2.2], [cx + 3, cz + 2.2], [cx - 3, cz + 2.2]], H - 0.2, H + 2.5); for (let j = 0; j < 14; j++) D.box(cx - 6 + (j % 7) * 1.5, H + 0.35, cz + (j < 7 ? 4.2 : 5.8), 0.9, 0.8, 0.9, 0xc9ccca);
}
/** What shows beside it on the same pictures: the curved gables of the small house at 3932 N Lincoln over a skirt of copper, and bays of silver sheet metal with eight-sided caps at 3907 N Damen and 3912 N Lincoln. */
function beside(k: Kit) {
  const w = k.wall(-2339.12, -3686.0, -2342.27, -3692.12), D = w.draw, yellow = 0xaa946e; scroll(D, 0.08, 7.7, 1.55, 1.75, flemish(1.75, 2.9), yellow, BR, 0xd3c08e); scroll(D, 0.08, 7.7, -1.95, 1.35, flemish(1.35, 1.9), yellow, BR, 0xd3c08e); D.quad([0.75, 6.75, 3.4], [0.75, 6.75, -3.4], [0.05, 7.75, -3.4], [0.05, 7.75, 3.4], 0xa3664a, M.SHINGLE, true); D.box(0.4, 6.7, 0, 0.8, 0.12, 6.9, 0x8a5238, 0);
  const silver = 0xaab3b8, dark = 0x8d979d, bay = (x: number, z: number, y0: number, y1: number, r: number, a: number, floors: number[]) => { const p = k.at(x, z, a), S = p.draw, t = Math.PI / 8; stage(S, 0, 0, y0, y1, r, r, 8, silver, 0, { turn: t }); for (const y of [y0 - 0.2, ...floors.slice(1).map((v) => v - 0.7), y1 - 0.25]) stage(S, 0, 0, y, y + 0.35, r + 0.02, r + 0.16, 8, dark, 0, { turn: t, cap: true }); stage(S, 0, 0, y1 + 0.1, y1 + 1.9, r + 0.12, r * 0.35, 8, dark, M.CORRUGATED, { turn: t, cap: true }); for (let i = -2; i <= 2; i++) { p.frame(0, 0, 0, (i * Math.PI) / 4); for (const y of floors) win(S, y, 0, 0.8, 1.8, { ...PANE, f: 0xc9d0d3 }, r * Math.cos(t) + 0.02); } p.frame(); p.post(0, 0, r, y0, y1); };
  bay(-2369.6, -3627.4, 4.0, 11.9, 1.6, Math.PI * 0.75, [4.7, 8.5]); bay(-2314.6, -3637.6, 4.0, 10.4, 1.3, 0.2, [4.6, 7.9]);
}
/** The old Lincoln Trust & Savings Bank, 3934 N Lincoln: red brown brick behind two giant columns of pale stone, its name on the beam under a wide pediment, windows in stone frames. After the same pictures, where its right half is cut off: that half mirrors the left. */
function trust(k: Kit) {
  const w = k.wall(-2342.11, -3692.58, -2349.02, -3705.89), D = w.draw, L = 15.0, st = 0xe2dccd, brick = 0x7d4a40, r = L / 2 - 0.05; D.box(0.12, 0.45, 0, 0.24, 1.7, L, st, CUT, 'k'); D.box(0.3, 6.95, 0, 0.6, 1.1, L, st, CUT); D.box(0.5, 7.62, 0, 1.0, 0.3, L + 0.5, st, CUT); for (const y of [6.5, 7.35]) D.box(0.64, y, 0, 0.06, 0.1, L, 0xc9c1ae, CUT, 'k');
  D.quad([0.35, 7.75, r], [0.35, 7.75, -r], [0.35, 9.6, 0], [0.35, 9.6, 0], brick, BR); D.quad([-0.4, 7.75, -r], [-0.4, 7.75, r], [-0.4, 9.6, 0], [-0.4, 9.6, 0], brick, BR); for (const s of [1, -1]) { D.beam([0.4, 7.9, s * (r + 0.2)], [0.4, 9.75, 0], 0.42, st, CUT); D.quad([0.6, 8.05, s * (r + 0.2)], [-0.6, 8.05, s * (r + 0.2)], [-0.6, 9.95, 0], [0.6, 9.95, 0], 0xd3ccbc, CUT, true); }
  for (const z of [2.45, -2.45]) { D.box(0.75, 0.75, z, 1.2, 1.1, 1.2, st, CUT, 'b'); D.cyl(0.75, z, 1.3, 1.55, 0.56, 0.5, 14, st, CUT); D.cyl(0.75, z, 1.55, 6.0, 0.44, 0.37, 14, st, CUT); D.box(0.75, 6.2, z, 0.9, 0.42, 1.05, st, CUT); for (const s of [0.5, -0.5]) D.cyl(0.75, z + s, 5.92, 6.28, 0.17, 0.17, 8, 0xd3ccbc, CUT); w.post(0.75, z, 0.55, 0, 6.4); } D.box(0.6, 6.42, 0, 1.2, 0.3, 6.2, st, CUT);
  for (const z of [5.0, -5.0]) { D.box(0.07, 5.25, z, 0.14, 2.3, 2.1, st, CUT, 'k'); win(D, 4.4, z, 1.35, 1.65, { ...PANE, f: 0x3a3f42 }, 0.14); D.box(0.16, 6.35, z, 0.32, 0.16, 2.5, st, CUT); D.box(0.07, 2.35, z, 0.14, 2.6, 2.1, st, CUT, 'k'); win(D, 1.4, z, 1.35, 1.8, { ...PANE, f: 0x3a3f42 }, 0.14); for (const s of [1, -1]) D.beam([0.2, 3.72, z + s * 1.3], [0.2, 4.25, z], 0.16, st, CUT); D.box(0.16, 3.66, z, 0.32, 0.14, 2.6, st, CUT); }
  D.box(0.08, 2.3, 0, 0.16, 3.6, 2.6, st, CUT, 'k'); sheet(D, 0.18, 0.3, 3.2, -0.95, 0.95, 0x3f4a50, M.WINDOW); for (const z of [-0.95, 0, 0.95]) D.box(0.2, 1.75, z, 0.06, 2.9, 0.1, 0x2c2f33, 0, 'k'); win(D, 4.45, 0, 2.2, 1.6, { ...PANE, n: 3, f: 0x3a3f42 }, 0.03);
  w.board(11.5, 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#e2dccd'); write(c, 'LINCOLN TRUST & SAVINGS BANK', W / 2, H / 2, W * 0.96, H * 0.84, '#6b6558', { font: SERIF, weight: 700 }); }, 0.63, 6.93, 0, { px: 56 });
}
/** 3140 N Clybourn, 2024: five floors in ribbed black metal, tall white windows in pairs, one bay of balconies; brick and glass on the ground, a low garage behind. */
const RIBBED: XZ[] = [[-3073.5, -2068.6], [-3092.4, -2050], [-3067.5, -2024.7], [-3046.6, -2042.5]], LOW: XZ[] = [[-3092.4, -2050], [-3099, -2041.6], [-3078, -2020.9], [-3067.5, -2024.7]];
function ribbed(k: Kit) {
  const TOP = 17.4, F = [4.75, 7.9, 11.05, 14.2], dark = 0x3a3c40, y = k.ground(-3058, -2057), sash: Win = { c: 0, f: 0xe6e6e2, sill: false, one: true };
  mass(k, RIBBED, y, TOP, dark, (S, l, i, q) => {
    S.box(0.04, TOP + 0.02, 0, 0.3, 0.14, l, 0x2a2b2f);
    if (i === 3) { for (const s of [1.5, 3.2, 10.9, 12.6, 15.8, 17.5, 20.7, 22.4, 25.6, 27.3, 30.5, 32.2, 35.4]) for (const [j, v] of F.entries()) win(S, v + 0.3, l / 2 - s - (j % 2 ? 0.35 : 0), 1.05, 2.3, sash, 0.02); loggia(S, q.thin, l / 2 - 6.9, 4.6, F, 3.0, false, 0x2a2b2f); sheet(S, 0.025, 0, 4.2, -l / 2, l / 2, 0x2a2b2f); sheet(S, 0.04, 0, 4.2, l / 2 - 4.4, l / 2, 0x7a4a40, BR); S.box(0.35, 4.25, -2, 0.7, 0.14, l - 5, 0x2a2b2f); for (let j = 0; j < 10; j++) { const z = l / 2 - 6.2 - j * 3.1; inside(q, j < 4 ? 'rent' : j < 6 ? 'blinds' : j < 8 ? 'cafe' : 'shelves', 0.055, 0.3, 3.7, z - 1.35, z + 1.35, j % 4); } }
    else if (i === 2) { for (const v of F) for (const z of [l / 2 - 11.5, l / 2 - 14, l / 2 - 16.5]) win(S, v + 0.3, z, 1.1, 2.2, sash, 0.02); }
    else if (i === 1) { for (const v of F) for (let z = -l / 2 + 3; z < l / 2 - 2; z += 4.4) win(S, v + 0.3, z, 2.2, 2.2, { ...sash, n: 2 }, 0.02); }
  }, { low: 0.35, roof: 0xe9e9e4, code: M.CORRUGATED });
  mass(k, LOW, y, 4.6, dark, (S, l, i) => { if (i === 1) S.box(0.05, 1.6, l / 2 - 6, 0.08, 3.2, 5.4, 0x5b5e62, 0, 'k'); }, { low: 0.3, roof: 0xdfdfda, code: M.CORRUGATED });
}
/** 4010 N Lincoln, 2022: piers of orange tan brick, long rows of panes with pale panels between them, shops of glass, a deck on the roof. */
const LINCOLN4010: XZ[] = [[-2423.6, -3848.8], [-2446.2, -3836.8], [-2443.6, -3831.2], [-2437.6, -3833.8], [-2430.4, -3820.4], [-2413.4, -3829.2]];
function lincoln4010(k: Kit) {
  const TOP = 17.2, F = [4.6, 7.75, 10.9, 14.05], brick = 0xa9785c, panel = 0xc9ccce, { p } = mass(k, LINCOLN4010, k.ground(-2415, -3840), TOP, brick, (S, l, i, q) => {
    S.box(0.05, TOP + 0.02, 0, 0.36, 0.2, l, 0xb9b3a6, CUT); if (i !== 5) { for (const v of F) for (let z = -l / 2 + 2.4; z < l / 2 - 1.6; z += 4.6) win(S, v + 0.8, z, 1.8, 1.6, { ...PANE, n: 2 }); return; }
    const n = 3, w = (l - 1.4) / n; for (let j = 0; j < n; j++) { const z = -l / 2 + 0.7 + w * (j + 0.5), a = w - 1.5; for (const v of F) { win(S, v + 0.7, z + 0.5, a - 0.9, 1.75, { ...PANE, n: 4 }, 0.02); sheet(S, 0.03, v + 0.7, v + 2.45, z - a / 2 - 0.35, z - a / 2 + 0.45, panel); } win(S, 0.5, z, a + 0.4, 3.2, { ...PANE, n: 3, bars: [1, 2] }, 0.02); const t = (a + 0.4) / 3; for (let m = 0; m < 3; m++) inside(q, (['plants', 'shelves', 'cafe'] as Inside[])[j], 0.05, 0.6, 3.6, z - t * 1.5 + t * m + 0.07, z - t * 1.5 + t * (m + 1) - 0.07, m); } S.box(0.06, 4.15, 0, 0.14, 0.4, l, 0xb9b3a6, CUT, 'k');
  }, { low: 0.9, roof: 0xa58a66 }); const [x, , z] = p.local(-2430, 0, -3838); p.box(x, TOP + 0.9, z, 4.5, 3.2, 3.4, 0x4a4d50, 0, 'b');
}
export function newer(g: Game) {
  for (const ring of [BELFIELD, [...RIBBED.slice(0, 2), ...LOW.slice(1, 3), RIBBED[3]], LINCOLN4010]) { const c: XZ = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length]; g.world.clearing(ring.map(([x, z]): XZ => [c[0] + (x - c[0]) * 1.03, c[1] + (z - c[1]) * 1.03]), { buildings: true, doors: true, roofs: true }); }
  pavedTo(g, [-2314.56, -3638.23], [-2338.94, -3685.72], 1.9); pavedTo(g, [-2413.4, -3829.2], [-2423.6, -3848.8], 1.9); pavedTo(g, [-3046.6, -2042.5], [-3073.5, -2068.6], 1.9);
  quarter(g, 'nc-new', -2380, -3745, [['nc-belfield', -2345, -3655, 'chunk', belfield, beside, trust], ['nc-4010', -2430, -3835, 'chunk', lincoln4010]]); quarter(g, 'nc-ribbed', -3072, -2045, [['nc-ribs', -3072, -2045, 'chunk', ribbed]]);
}
