import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { SANS, type Kit, type Place } from '../exteriors/kit';
import { face, pane } from './oldtown-fronts';
import { letters, lunette, niche, rib } from './oldtown-corner';

/** The side of Moody Church on LaSalle Drive and the school beside it, after street photos of May 2024: two storeys of brown brick in sixteen bays under a row of small arches, deep stepped arches with windows or doors in them,
 *  the middle four carried up to the hall. North of a driveway the school: three storeys of smooth red brick, pairs of round-headed windows in tan stone. The walls behind are in exteriors/moody.ts. */
const B = M.BRICK, CUT = M.CONCRETE, BR = 0x8d5a49, TRIM = 0xa8644e, DEEP = 0x6f4437, FOOT = 0xb59a6c, DARK = 0x231d1b;
type Kind = 'window' | 'open' | 'door' | 'portal' | 'gate';

function bayOf(p: Place, a: number, w: number, kind: Kind, i: number) {
  const S = p.draw, z = a - w / 2, r = kind === 'portal' ? 1.75 : 1.42, y = 3.0, top = kind === 'portal' || i === 0 ? 11.2 : 10.2, sp = kind === 'gate' ? 2.9 : y;
  // Below: a deep arch in steps, each a little darker than the one before it.
  if (kind === 'open' || kind === 'gate') {
    S.box(0.02, sp / 2 - 0.1, z, 0.05, sp + 0.2, r * 2, DARK, 0, 'kb'); lunette(S, 0.045, sp, z, r, r, DARK); lunette(S, 0.055, sp + 0.1, z, r * 0.95, r * 0.9, 0xb59a72, CUT); lunette(S, 0.06, sp - 0.02, z, r * 0.98, r * 0.5, DARK); rib(S, 0.07, sp, z, r, r, 0.3, TRIM, B, 12);
    if (kind === 'open') { S.box(0.06, 1.15, z, 0.05, 2.3, r * 1.9, 0x4a2c22, 0, 'kb'); for (const e of [-0.86, 0, 0.86]) { S.box(0.09, 1.25, z + e, 0.03, 1.7, 0.62, 0x5b5340, M.WINDOW, 'k'); lunette(S, 0.09, 2.45, z + e, 0.36, 0.36, 0x5b5340, M.WINDOW, 6); } } else S.box(0.08, 1.4, z, 0.03, 2.4, 1.6, 0x3a3d40, M.WINDOW, 'k');
  } else {
    for (let j = 0; j < 4; j++) { const q = r - j * 0.14, c = j % 2 ? TRIM : DEEP; S.box(0.015 + j * 0.012, (y + 0.7) / 2, z, 0.02, y - 0.7, q * 2, c, B, 'kb'); lunette(S, 0.028 + j * 0.012, y, z, q, q, c, B); } rib(S, 0.08, y, z, r, r, 0.22, BR, B, 12);
    if (kind === 'window') { win(S, 0.08, 1.75, z, 1.7, 2.25, { arch: true, cols: 3, rows: 4, frame: 0x8a4a3a, trim: DEEP, sill: false, glass: 0x7f9384, bar: 0.05 }); for (let j = 0; j < 4; j++) S.box(0.1 + j * 0.09, 1.55 - j * 0.24, z, 0.22 + j * 0.16, 0.24, 1.8 + j * 0.24, j % 2 ? 0xa8604e : 0xb46c58, B, 'kb'); }
    else { const q = kind === 'portal' ? 0.9 : 1.0; S.box(0.08, 1.5, z, 0.03, 2.9, q * 2, DARK, 0, 'kb'); lunette(S, 0.095, 2.9, z, q, q, DARK); rib(S, 0.1, 2.9, z, q, q, 0.26, 0xb9806c, B); if (kind === 'portal') { for (let j = 0; j < 4; j++) S.box(0.75 - j * 0.24, 0.1 + j * 0.16, z, 0.26 + 0.24 * 2, 0.18, 2.2, 0xc4bca8, CUT, 'kb'); p.bump(0, 1.0, z - 1.1, z + 1.1, -0.3, 0.6); } else { S.box(0.1, 1.2, z, 0.03, 2.4, 1.5, 0x8a3f30, 0, 'kb'); S.box(0.12, 1.3, z, 0.03, 1.6, 0.9, 0x5b5340, M.WINDOW, 'k'); } }
  }
  S.box(0.09, 5.3, z, 0.2, 0.16, w, TRIM, B, 'k');
  // Above: two or three slim windows under a blind arch with a lozenge in it, small arches along the edge of the roof.
  if (kind === 'gate') { for (const e of [0.62, -0.62]) { win(S, 0.04, 6.4, z + e, 0.95, 1.9, { cols: 1, rows: 2, frame: 0x4a342c, trim: TRIM, bar: 0.08 }); } S.box(0.2, 9.0, z, 0.6, 0.18, w, 0x33302e); return; }
  const n = kind === 'portal' ? 3 : 2, s = kind === 'portal' ? 1.05 : 1.2; if (kind !== 'open') { const q = kind === 'portal' ? 1.95 : 1.45; for (const [e, c] of [[0, DEEP], [0.12, TRIM]] as const) rib(S, 0.05 + e, 8.0 + (n - 2) * 0.35, z, q - e, q - e - 0.15, 0.16, c, B, 12); S.box(0.04, 8.95 + (n - 2) * 0.6, z, 0.06, 0.34, 0.34, TRIM, B, 'k'); }
  for (let j = 0; j < n; j++) win(S, 0.04, 5.75, z + (j - (n - 1) / 2) * s, 0.85, 2.45, { arch: true, cols: 1, rows: 2, frame: 0x4a342c, trim: TRIM, glass: 0x4a5257, lit: (i + j) % 5 === 0 }); S.box(0.1, 5.6, z, 0.24, 0.14, w - 0.9, TRIM, B, 'k');
  if (top < 11) for (let j = 0; j < 5; j++) niche(S, z + (j - 2) * ((w - 0.7) / 5), 0.42, 9.0, 0.75, DARK);
  S.box(0.06, top - 0.05, z, 0.3, 0.16, w, 0xa07060, CUT, 'k');
}
/** The church, from the driveway of the school to the gas station. */
export function lasalleSide(k: Kit) {
  k.cast = 120; const p = k.wall(1412.37, 881.25, 1413.86, 940.88), S = p.draw, L = Math.hypot(1.49, 59.63) / 2, W: [number, Kind][] = [[3.95, 'window'], [5.3, 'portal'], [3.6, 'window'], [4.0, 'gate'], [3.565, 'open'], [3.565, 'open'], ...Array.from({ length: 7 }, (): [number, Kind] => [3.565, 'window']), [3.565, 'door'], [3.565, 'open'], [3.565, 'open']];
  p.frame(0.06); face(p, L, { h: 10.2, wall: BR, trim: TRIM }); S.box(0.04, 0.3, 0, 0.12, 0.8, L * 2, FOOT, CUT, 'kb'); let a = L;
  W.forEach(([w, kind], i) => { bayOf(p, a, w, kind, i); const tall = i < 3; if (tall) S.box(-0.1, 10.7, a - w / 2, 0.4, 1.2, w, BR, B, 'b'); for (const e of i === 3 ? [] : [a]) { const h = tall ? 11.6 : 10.45; S.box(0.14, h / 2 - 0.2, e - (i ? 0 : 0.2), 0.3, h + 0.4, 0.42, BR, B, 'b'); } a -= w; }); S.box(0.14, 5.0, -L + 0.2, 0.3, 10.9, 0.42, BR, B, 'b');
  // Four bays go on up to the hall.
  const u = L - 16.85 - 3.565 * 4, m = u - 3.565 * 2; p.frame(); p.box(-6.6, 13.6, m, 13.2, 7, 14.3, BR, B, 'b'); p.frame(0.06); for (let i = 0; i <= 4; i++) S.box(0.14, 13.6, u - 3.565 * i, 0.34, 7, 0.42, BR, B, 'b'); for (let i = 0; i < 4; i++) { const z = u - 3.565 * (i + 0.5); for (let j = 0; j < 7; j++) S.box(0.1, 15.9 - (j % 2) * 0.12, z + (j - 3) * 0.44, 0.22, 0.34, 0.24, DEEP, B, 'k'); } S.box(-0.1, 17.1, m, 0.7, 0.3, 14.7, 0xa07060, CUT, 'b');
  // The wall toward the gas station is bare but for the name.
  const q = k.wall(1413.86, 940.88, 1427.9, 940.6, p.y); q.frame(0.06); const M2 = 7.02; face(q, M2, { h: 10.3, wall: 0x85503f }); q.draw.box(0.05, 10.3, 0, 0.3, 0.2, M2 * 2, 0xa07060, CUT); q.draw.box(0.03, 0.3, 0, 0.12, 0.8, M2 * 2, FOOT, CUT, 'kb');
  letters(q, 'the', 0.12, 8.3, 4.6, 1.3, 0.8, '#e9e4d8', { font: SANS }); letters(q, 'MOODY', 0.12, 7.2, 1.6, 5.6, 1.5, '#e9e4d8', { font: SANS }); letters(q, 'CHURCH', 0.12, 5.7, 1.3, 5.6, 1.35, '#e9e4d8', { font: SANS });
}
/** The school at 1635 and the covered drive between it and the church. */
export function lasalleSchool(k: Kit) {
  k.cast = 120; const RED = 0xa05742, TAN = 0xc4ae84, p = k.wall(1412.92, 845.5, 1413.72, 876.36), S = p.draw, L = 15.43; p.frame(0.06); face(p, L, { h: 14.4, wall: RED, trim: TAN, bands: [[10.0, 0.22, 0x8f4b39], [14.2, 0.3, 0x8f4b39]] }); S.box(0.04, 0.3, 0, 0.12, 0.8, L * 2, 0xc9bb9c, CUT, 'kb');
  const E = [L - 0.2, 7.9, 0.8, -6.2, -L + 0.2]; for (const z of E) { S.box(0.12, 7.2, z, 0.26, 14.9, 0.62, RED, B, 'b'); S.box(0.12, 14.8, z, 0.36, 0.5, 0.8, 0x8f4b39, B, 'b'); }
  const twin = (y: number, z: number, h: number, w: number) => { for (const s of [1, -1]) win(S, 0.05, y, z + s * w * 0.27, w * 0.46, h, { arch: true, cols: 1, rows: 2, frame: 0x6b5a3e, trim: TAN, sill: false, glass: 0x6d7f7a, lit: (Math.round(z) + y) % 4 < 1 }); lunette(S, 0.04, y + h * 0.86, z, w * 0.52, w * 0.34, TAN, CUT); rib(S, 0.08, y + h * 0.82, z, w * 0.52, w * 0.4, 0.14, 0x8f4b39, B); S.box(0.1, y - 0.1, z, 0.2, 0.16, w + 0.2, TAN, CUT, 'k'); };
  for (const m of [11.6, 4.4, -2.7]) { for (const s of [1.62, -1.62]) { twin(6.0, m + s, 2.9, 2.2); for (const e of [0.72, -0.72]) win(S, 0.05, 10.8, m + s + e, 0.85, 2.0, { arch: true, cols: 1, rows: 2, frame: 0x6b5a3e, trim: TAN, glass: 0x5f7076, lit: (Math.round(m) + e) % 3 < 1 }); }
    S.box(0.1, 4.55, m, 0.24, 0.42, 6.4, 0xcf9f55, CUT, 'k'); if (m > 10) S.box(0.04, 2.1, m, 0.06, 4.4, 5.9, 0x8d8674, M.CORRUGATED, 'kb'); else { for (const s of [1.6, -1.6]) pane(p, 2.6, m + s, 2.6, 3.3, 0x8a7a58, { kind: 'bare', seed: Math.round(m), step: 1.3 }); S.box(0.14, 2.6, m, 0.28, 3.7, 0.5, 0xcf9f55, CUT, 'k'); S.ball(0.35, 0.85, m + 1.6, 0.25, 0.2, 1.3, 6, 0x6b7a4a, M.FOLIAGE); S.ball(0.35, 0.85, m - 1.6, 0.25, 0.2, 1.3, 6, 0x7a7f94, M.FOLIAGE); } }
  const z = -10.8; twin(6.0, z, 3.0, 2.5); twin(10.7, z, 2.6, 2.3); for (let j = 0; j < 3; j++) rib(S, 0.06 + j * 0.03, 2.9, z, 2.3 - j * 0.16, 1.9 - j * 0.14, 0.17, j % 2 ? 0x8f4b39 : RED, B, 14); S.box(0.05, 1.5, z, 0.06, 3.0, 3.6, 0xb59a6c, CUT, 'kb'); lunette(S, 0.08, 2.9, z, 1.8, 1.45, 0x5a5f58, M.WINDOW); S.box(0.1, 1.2, z, 0.05, 2.4, 2.2, 0x4a4030, 0, 'kb'); for (const s of [0.55, -0.55]) S.box(0.13, 1.25, z + s, 0.03, 2.0, 0.8, 0x5b5340, M.WINDOW, 'k');
  p.box(1.1, 3.15, z, 2.2, 0.36, 4.4, 0xcbb88e, 0); for (const s of [1.8, -1.8]) S.beam([0.1, 5.6, z + s * 0.4], [2.0, 3.35, z + s], 0.05, 0x8d8674);
  // Set back: two storeys over a drive that runs through.
  const d = k.wall(1419.92, 876.09, 1419.94, 881.1, p.y), D = d.draw; d.frame(0.06); face(d, 2.5, { h: 9.8, wall: RED }); D.box(0.04, 1.7, 0, 0.06, 3.9, 4.3, 0x1f1b1a, 0, 'kb'); D.box(0.06, 9.7, 0, 0.2, 0.24, 5, 0x8f4b39, B, 'k'); for (const y of [4.8, 7.2]) for (const s of [0.55, -0.55]) win(D, 0.05, y, s, 0.75, 1.6, { arch: true, cols: 1, rows: 2, frame: 0x6b5a3e, trim: TAN });
}
