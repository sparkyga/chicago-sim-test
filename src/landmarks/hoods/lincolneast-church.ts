import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { rect } from '../exteriors/churches';
import { Q, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { flat, pitched, roofed, stage } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';

/** St. Paul's United Church of Christ at Orchard and Kemper, 1959, after photos: a wide stone front with a rose over a tall window between fields of red brick,
 *  a stone tower at its north corner with a slatted lantern and a needle of ribbed metal, along Kemper a low aisle under slate with round arches above it. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0xb0583c, LIME = 0xdccfae, SHADE = 0xb9ab8a, SLATE = 0x4d5257, METAL = 0x6c757b, DARK = 0x39424a, MID = -1.9, HALF = 6.5, EAVE = 12.2, RIDGE = 17.2, END = -38.1, AISLE = 5;
const GLASS = 0x3d4f66;

const up = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
/** Lancet or round window with leaded panes. */
const lancet = (S: Shape, y: number, z: number, w: number, h: number, lit: boolean, trim = LIME) => win(S, 0, y, z, w, h, { arch: true, cols: 2, rows: Math.max(2, Math.round(h / 1.1)), frame: DARK, trim, surround: 0.2, sill: true, glass: GLASS, lit, bar: 0.045 });

/** The same for the long walls, flat: a stone shape and a smaller one of glass on it, with one bar. Twenty triangles. */
function slim(S: Shape, y: number, z: number, w: number, h: number, lit: boolean) {
  for (const [x, e, c, m] of [[0.03, 0.17, LIME, CUT], [0.06, 0, GLASS, lit ? M.WINDOW : M.GLASS]] as const) { const r = w / 2 + e, s = y + h - w / 2; up(S, x, z - r, z + r, y - e, s, c, m); S.disc(x, s, z, r, 10, c, m); }
  up(S, 0.08, z - 0.03, z + 0.03, y, y + h - 0.1, DARK); S.box(0.08, y - 0.2, z, 0.16, 0.14, w + 0.5, LIME, CUT, 'klr');
}

function front(S: Shape, p: Place) {
  const l = 7.4, r = -11.4, g = 13.4, top = 18.7;
  // Stone wall with shoulders and a gable, a coping along all of it.
  up(S, 0, r, l, -1, 8.6, LIME, CUT); up(S, 0, MID - 7.6, MID + 7.6, 8.6, g, LIME, CUT); S.quad([0, g, MID + 7.6], [0, g, MID - 7.6], [0, top, MID], [0, top, MID], LIME, CUT);
  S.quad([-0.5, g, MID - 7.6], [-0.5, g, MID + 7.6], [-0.5, top, MID], [-0.5, top, MID], SHADE, CUT); for (const s of [1, -1]) { up(S, -0.5, MID + 7.6, MID - 7.6, 8.6, g, SHADE, CUT); S.quad([0, 8.6, MID + s * 7.6], [-0.5, 8.6, MID + s * 7.6], [-0.5, g, MID + s * 7.6], [0, g, MID + s * 7.6], LIME, CUT, true); }
  for (const s of [1, -1]) { S.beam([-0.22, g + 0.1, MID + s * 7.7], [-0.22, top + 0.12, MID], 0.62, 0xe6dbbf, CUT); S.box(-0.2, g - 0.1, MID + s * 7.3, 0.8, 0.5, 1.3, 0xe6dbbf, CUT); } S.box(-0.25, 8.7, (r + MID - 7.6) / 2, 0.7, 0.3, MID - 7.6 - r + 0.2, 0xe6dbbf, CUT); S.box(-0.2, top + 0.45, MID, 0.5, 0.9, 0.5, 0xe6dbbf, CUT);
  // Fields of brick with thin stone ribs on both sides of the middle.
  for (const s of [1, -1]) { const a = MID + s * 2.9, b = MID + s * 7, lo = Math.min(a, b), hi = Math.max(a, b); S.quad([0.05, 1.1, hi], [0.05, 1.1, lo], [0.05, 11.4, lo], [0.05, 11.4, hi], RED, B); for (let i = 1; i < 5; i++) S.box(0.1, 6.25, lo + ((hi - lo) * i) / 5, 0.2, 10.3, 0.16, i % 5 ? RED : LIME, B, 'ktb'); S.box(0.08, 11.45, (lo + hi) / 2, 0.16, 0.24, hi - lo + 0.1, 0xe6dbbf, CUT, 'k'); }
  for (const s of [1, -1]) { S.box(0.18, 6.6, MID + s * 2.65, 0.36, 15.2, 0.5, LIME, CUT, 'kb'); }
  up(S, 0.04, r + 0.4, MID - 7.8, 1.1, 7.8, RED, B);
  // The rose: a wheel of eight round lights.
  const y = 13.3, R = 1.75; S.disc(0.05, y, MID, R + 0.42, 24, 0xe6dbbf, CUT); S.disc(0.08, y, MID, R, 24, DARK); S.disc(0.11, y, MID, 0.5, 12, GLASS, M.GLASS); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; S.disc(0.11, y + Math.sin(a) * 1.14, MID + Math.cos(a) * 1.14, 0.4, 10, i % 2 ? 0x5a4a78 : 0x9a4a42, M.GLASS); }
  // Three tall lights under it, and the doors.
  lancet(S, 4.9, MID, 1.15, 6, true); for (const s of [1, -1]) lancet(S, 4.9, MID + s * 1.55, 1, 5.1, true);
  S.box(0.25, 2.1, MID, 0.5, 4.2, 5.2, LIME, CUT, 'kb'); S.box(0.3, 4.3, MID, 0.7, 0.24, 5.6, 0xe6dbbf, CUT, 'k'); for (const s of [1, 0, -1]) win(S, 0.5, 0.55, MID + s * 1.55, 1.25, 2.9, { arch: true, cols: 2, rows: 3, frame: 0x5b3524, trim: 0xe6dbbf, surround: 0.12, sill: false, glass: 0x6e412b, lit: false });
  for (let i = 0; i < 3; i++) { S.box(0.95 + i * 0.36, 0.27 - i * 0.18 - 0.2, MID, 0.36 + (i ? 0 : 1.2), 0.54 - i * 0.18 + 0.2, 6 + i * 0.7, 0x9a9a98, CUT, 'kb'); p.block(rect(i ? 0.77 + i * 0.36 : 0, 1.13 + i * 0.36, MID - 3 - i * 0.35, MID + 3 + i * 0.35), -0.5, 0.44 - i * 0.18); }
  words(p, 'ST. PAULS UNITED CHURCH OF CHRIST', 0.55, 3.86, MID, 4.6, 0.34, '#4c4333', '#dccfae', { weight: 700 });
}
/** Tower, lantern and spire: 41 metres with the cross. */
function tower(p: Place) {
  const S = p.draw, x = -3.4, z = 10.7, h = 3.25, T = 17.4; p.block(rect(x - h, x + h, z - h, z + h), -1, T);
  for (let i = 0; i < 4; i++) {
    const a = i * Q; p.frame(x + Math.cos(a) * h, 0, z - Math.sin(a) * h, a); up(S, 0, -h, h, -1, T, LIME, CUT);
    for (const s of [1, -1]) { S.box(0.18, 7.6, s * 2.75, 0.36, 17.2, 0.95, LIME, CUT, 'kb'); S.box(0.1, 16.4, s * 2.75, 0.4, 0.5, 1.1, 0xe6dbbf, CUT, 'k'); }
    if (i !== 2 && i !== 3) { lancet(S, 5.2, 0, 1, 5.6, i === 0); S.disc(0.04, 13.5, 0, 0.85, 16, 0xe6dbbf, CUT); S.disc(0.07, 13.5, 0, 0.6, 14, GLASS, M.GLASS); if (!i) up(S, 0.03, -0.7, 0.7, 1.2, 3, SHADE, CUT); }
    S.box(0.1, 1, 0, 0.36, 0.3, 6.7, 0xe6dbbf, CUT, 'k'); S.box(0.12, T - 0.5, 0, 0.5, 0.3, 6.9, 0xe6dbbf, CUT, 'k'); for (const e of [-1.6, 0, 1.6]) S.box(-0.1, T + 0.25, e, 0.5, 0.6, 0.9, LIME, CUT, 'b');
  }
  p.frame(); flat(S, rect(x - h, x + h, z - h, z + h).reverse(), T, SHADE, CUT); flat(S, rect(x - h, x + h, z - h, z + h), T, SHADE, CUT);
  for (const i of [1, -1]) for (const j of [1, -1]) { S.box(x + i * 2.85, T + 0.7, z + j * 2.85, 0.8, 1.6, 0.8, LIME, CUT, 'b'); stage(S, x + i * 2.85, z + j * 2.85, T + 1.5, T + 2.9, 0.5, 0.04, 4, 0xe6dbbf, CUT, { turn: Math.PI / 4 }); }
  const t = Math.PI / 8; stage(S, x, z, T, T + 1.4, 2.95, 2.6, 8, METAL, 0, { turn: t }); stage(S, x, z, T + 1.4, T + 6.6, 2.3, 2.3, 8, 0x2f3437, M.LOUVER, { turn: t });
  for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); S.beam([x + c * 2.42, T + 1.2, z + s * 2.42], [x + c * 2.42, T + 7, z + s * 2.42], 0.42, LIME, CUT); stage(S, x + c * 2.42, z + s * 2.42, T + 7, T + 7.9, 0.28, 0.03, 4, LIME, CUT); }
  stage(S, x, z, T + 6.6, T + 7, 2.6, 2.6, 8, LIME, CUT, { turn: t }); stage(S, x, z, T + 7, T + 8.6, 2.5, 1.5, 8, METAL, 0, { turn: t });
  const y0 = T + 8.6, y1 = T + 20.4, rr = (y: number) => 1.32 + (0.22 - 1.32) * ((y - y0) / (y1 - y0)); stage(S, x, z, y0, y1, rr(y0), rr(y1), 8, METAL, 0, { turn: t }); for (let y = y0 + 1.1; y < y1; y += 1.18) stage(S, x, z, y, y + 0.1, rr(y) + 0.06, rr(y) + 0.05, 8, 0x8d979d, 0, { turn: t });
  S.cyl(x, z, y1, y1 + 0.3, 0.34, 0.34, 8, DARK); S.ball(x, y1 + 0.5, z, 0.25, 0.25, 0.25, 8, DARK); const c = y1 + 2.6; S.beam([x, y1 + 0.4, z], [x, c + 1, z], 0.14, DARK); S.beam([x, c, z - 0.85], [x, c, z + 0.85], 0.14, DARK);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = ((i + 1) / 12) * Math.PI * 2; S.beam([x, c + Math.sin(a) * 0.52, z + Math.cos(a) * 0.52], [x, c + Math.sin(b) * 0.52, z + Math.cos(b) * 0.52], 0.1, DARK); }
}
export function stPauls(k: Kit) {
  const p = k.wall(316.45, -546.66, 316.71, -518.77, 6.95), S = p.draw;
  front(S, p); tower(p);
  // Nave: clerestory with pairs of round arches, aisles under slate, at the far end a crossing of brick with its own gables.
  const X0 = -0.4, X1 = END + 6.2, n = 8, w = (X0 - 6.2 - X1) / n;
  roofed(p, [X0, MID], [END, MID], HALF + 0.35, EAVE - 0.1, RIDGE, SLATE, M.SHINGLE, { wall: RED, wallCode: B }); p.block(rect(END, 0, -11.4, 7.6), -1, AISLE); p.block(rect(END, 0, MID - HALF, MID + HALF), AISLE, EAVE);
  for (const s of [1, -1] as const) {
    const wallZ = MID + s * HALF, out = MID + s * 9.5; p.frame(0, 0, wallZ, -s * Q); up(S, 0, s > 0 ? 0 : END, s > 0 ? -END : 0, 5, EAVE, RED, B);
    const at = (x: number) => (s > 0 ? -x : x), mid = at((X0 + END) / 2), len = X0 - END;
    S.box(0.14, EAVE - 0.35, mid, 0.28, 0.5, len, LIME, CUT, 'k'); S.box(0.06, EAVE - 0.95, mid, 0.12, 0.7, len, LIME, CUT, 'k');
    for (let i = 0; i < n; i++) { const c = X1 + w * (i + 0.5); for (const e of [0.72, -0.72]) slim(S, 7.2, at(c) + e, 0.98, 3.7, (i + (e > 0 ? 1 : 0)) % 3 === 0); S.box(0.16, 9, at(X1 + w * i), 0.32, 6, 0.6, RED, B, 'kb'); }
    p.frame(0, 0, out, -s * Q); up(S, 0, s > 0 ? 0 : END, s > 0 ? -END : 0, -1, AISLE, RED, B); S.box(0.1, 0.2, mid, 0.2, 1.2, len, LIME, CUT, 'k'); S.box(0.1, AISLE - 0.3, mid, 0.24, 0.62, len, LIME, CUT, 'k');
    for (let i = 0; i < n; i++) { const c = X1 + w * (i + 0.5); for (const e of [-0.95, 0, 0.95]) slim(S, 1.8, at(c) + e, 0.62, 1.9, i % 3 === 1); const b = at(X1 + w * i); S.box(0.35, 1.6, b, 0.7, 4.4, 0.55, RED, B, 'kb'); S.quad([0, 4.7, b + 0.32], [0.75, 3.8, b + 0.32], [0.75, 3.8, b - 0.32], [0, 4.7, b - 0.32], LIME, CUT, true); }
    // Slope of the aisle roof, from the wall down over the edge.
    S.quad([0.3, AISLE - 0.05, s > 0 ? -END : 0], [0.3, AISLE - 0.05, s > 0 ? 0 : END], [-3, 6.8, s > 0 ? 0 : END], [-3, 6.8, s > 0 ? -END : 0], SLATE, M.SHINGLE, true);
    // Crossing at the end of the nave.
    const cx = at(END + 3.1); S.quad([0.12, -1, cx + 3.1], [0.12, -1, cx - 3.1], [0.12, 12.6, cx - 3.1], [0.12, 12.6, cx + 3.1], RED, B); for (const e of [3.1, -3.1]) S.quad([0.12, 5, cx + e], [-3.2, 5, cx + e], [-3.2, 12.6, cx + e], [0.12, 12.6, cx + e], RED, B, true);
    pitched(S, [0.12, cx], [-9.5, cx], 3.1, 12.6, 14.9, SLATE, M.SHINGLE, { wall: RED, wallCode: B }); for (const e of [1, -1]) S.beam([0.1, 12.6, cx + e * 3.2], [0.1, 15.1, cx], 0.42, LIME, CUT); slim(S, 5, cx, 1.5, 5.6, s < 0); for (const e of [1, -1]) S.box(0.3, 6, cx + e * 2.75, 0.4, 13.4, 0.7, RED, B, 'kb'); p.frame();
  }
  p.frame(END, 0, MID, Math.PI); S.quad([0, -1, 9.5], [0, -1, -9.5], [0, 5, -9.5], [0, 5, 9.5], RED, B); up(S, 0, -HALF, HALF, 5, EAVE, RED, B); for (const s of [1, -1]) slim(S, 6, s * 2.6, 1.3, 5, false); p.frame();
  // The low stair at the corner of Kemper, with its three stepped slits.
  const a = -13.94, b = -11.4, h = 6.4; p.block(rect(-6, 0, a, b), -1, h); up(S, 0, a, b, -1, h, RED, B); S.box(-3, h + 0.1, (a + b) / 2, 6.3, 0.3, b - a + 0.3, LIME, CUT); p.frame(-3, 0, a, Q); up(S, 0, -3, 3, -1, h, RED, B); [0, 1, 2].forEach((i) => { up(S, 0.03, -1.9 + i * 1.3, -1.35 + i * 1.3, 2 + i * 0.9, 4 + i * 0.9, LIME, CUT); up(S, 0.06, -1.8 + i * 1.3, -1.45 + i * 1.3, 2.1 + i * 0.9, 3.9 + i * 0.9, GLASS, M.GLASS); }); p.frame(-6, 0, (a + b) / 2, Math.PI); up(S, 0, a - (a + b) / 2, b - (a + b) / 2, -1, h, RED, B); p.frame();
  // Board on the lawn at the corner.
  const sz = -11.2, sx = 3.4, y = p.under(sx, sz); S.box(sx, y + 0.95, sz, 0.18, 1.3, 2.5, 0x5a2f26, 0); for (const s of [1, -1]) S.box(sx, y + 0.8, sz + s * 1.3, 0.2, 1.8, 0.2, LIME, CUT); p.board(2.3, 1.1, (c, W, H) => { c.fillStyle = '#5a2f26'; c.fillRect(0, 0, W, H); c.fillStyle = '#f0e6cf'; c.textAlign = 'center'; c.font = `700 ${H * 0.26}px Georgia, serif`; c.fillText('St. Pauls', W / 2, H * 0.4); c.font = `400 ${H * 0.14}px Georgia, serif`; c.fillText('United Church of Christ', W / 2, H * 0.62); c.fillText('All are welcome', W / 2, H * 0.84); }, sx + 0.1, y + 0.98, sz); p.block(rect(sx - 0.1, sx + 0.1, sz - 1.3, sz + 1.3), y, y + 1.6);
}
