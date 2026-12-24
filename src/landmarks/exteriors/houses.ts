import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { arch, dentils, pane } from './facades';
import { person } from './figures';
import { box, front, lamplight, plinth, SERIF, write, type Kit, type Place } from './kit';
import { flat, inset, pitched, roofed, skirt, type XZ } from './roofs';
import { cut } from './statues';
import { sash } from './windows';

// Houses and halls drawn from their measured outlines. Outlines are in world coordinates and run so that `Kit.wall` faces out of every edge.
const G = M.GLOSS, CUT = M.CONCRETE, B = M.BRICK, DARK = 0x1c1f22, GLASS = 0x2b343b;

/** Every wall of an outline in turn, as a place facing out of it: `f` gets the place, its length and its number. */
export function edges(k: Kit, ring: XZ[], y: number, f: (p: Place, l: number, i: number) => void) { ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; f(k.wall(a[0], a[1], b[0], b[1], y), Math.hypot(b[0] - a[0], b[1] - a[1]), i); }); }
/** A place at the middle of an outline, turned like the world, and the outline in its frame. */
function on(k: Kit, ring: XZ[], y: number): [Place, XZ[]] { const x = ring.reduce((s, q) => s + q[0], 0) / ring.length, z = ring.reduce((s, q) => s + q[1], 0) / ring.length; return [k.at(x, z, 0, y), ring.map(([a, b]): XZ => [a - x, b - z])]; }
/** Closed block on an outline, with its roof. `foot` is how far the walls go into the ground. */
export function mass(k: Kit, ring: XZ[], y: number, y0: number, y1: number, roof: number, code = 0) { const [p, R] = on(k, ring, y); flat(p.draw, R, y1, roof, code); p.block(R, y0, y1); }
export const spread = (l: number, step: number, edge = 0) => { const n = Math.max(0, Math.round((l - edge) / step)); return Array.from({ length: n }, (_, i) => -(l - edge) / 2 + ((l - edge) * (i + 0.5)) / n); };

// -------------------------------------------------------------- Brewster ----
/** The Brewster: eight floors of rough brown granite, round turrets on the corners towards Pine Grove, and a black top floor set back from the edge. */
export function brewster(k: Kit) {
  const y = k.ground(697, -1436.5), st = 0x93857e, light = 0xa6978f, trim = 0xb09c8f, F = 4.7, S = 3.72, TOP = F + 7 * S, H = 32.6, U = M.ROCK;
  const R: XZ[] = [[688.88, -1485.46], [689.27, -1476.32], [690.63, -1476.31], [690.89, -1470.06], [689.22, -1470.07], [689.45, -1461.54], [690.66, -1460.46], [689.58, -1459.4], [689.71, -1455.9], [691.08, -1455.89], [691.2, -1452.08], [689.53, -1451.93], [689.65, -1447.97], [690.85, -1446.74], [689.48, -1445.53], [689.88, -1438.51], [706.9, -1439.0], [706.7, -1485.9]];
  const win = (D: Shape, x: number, yy: number, z: number, w: number, h: number, on2: boolean) => { D.box(x + 0.02, yy + h / 2, z, 0.05, h, w, GLASS, on2 ? M.WINDOW : M.GLASS, 'ktb'); D.box(x + 0.05, yy + h * 0.5, z, 0.04, 0.09, w, 0x241f1d, 0, 'k'); D.box(x + 0.06, yy - 0.12, z, 0.16, 0.24, w + 0.3, light, CUT, 'k'); D.box(x + 0.05, yy + h + 0.17, z, 0.12, 0.34, w + 0.4, light, U, 'k'); };
  const some = (a: number, b: number) => (a * 7 + b * 13) % 9 < 3;
  edges(k, R, y, (p, l, i) => {
    const D = p.draw; D.box(0, F / 2 - 0.3, 0, 0.1, F + 0.6, l + 0.04, light, U, 'kbt'); D.box(-0.02, (F + H) / 2, 0, 0.1, H - F, l + 0.04, st, U, 'kbt');
    for (const [h, t, o] of [[F, 0.34, 0.2], [TOP - S + 0.1, 0.3, 0.16]]) D.box(o / 2, h, 0, o + 0.06, t, l + 0.1, trim, CUT, 'k');
    if (l > 3) for (let e = -l / 2 + 0.3; e < l / 2; e += 0.62) D.box(0.12, TOP - S - 0.2, e, 0.2, 0.3, 0.3, light, 0, 'k');
    // Carved frieze and the cornice.
    D.box(0.06, TOP + 0.95, 0, 0.16, 1.5, l + 0.08, trim, CUT, 'k'); if (l > 3) for (const e of spread(l, 0.95)) { D.disc(0.16, TOP + 0.95, e, 0.33, 8, 0x8a7365); D.disc(0.18, TOP + 0.95, e, 0.14, 6, trim); }
    D.box(0.24, H - 0.62, 0, 0.56, 0.24, l + 0.5, trim, CUT, 'k'); D.box(0.4, H - 0.34, 0, 0.9, 0.36, l + 0.9, light, CUT, 'k'); D.box(0.1, H - 0.05, 0, 0.3, 0.3, l + 0.1, 0x5d5049);
    if (i === 16) return; // Pine Grove Avenue has its bays below
    if (l > 1.4) for (let f = 1; f < 8; f++) for (const z of l > 2.6 ? spread(l, 2.05, 0.7) : [0]) win(D, 0.03, F + (f - 1) * S + 1.0, z, l > 2.6 ? 1.05 : 0.8, 2.05, some(f + i, Math.round(z)));
  });
  const [p, L] = on(k, R, y), D = p.draw; flat(D, L, H - 0.1, 0x6b6660); p.block(L, -1, H);
  // Pine Grove Avenue: three shallow bays from the second floor to the seventh, windows in pairs between them.
  const e = k.wall(706.9, -1439.0, 706.7, -1485.9, y), E = e.draw, bays = [11.6, 0, -11.6];
  for (const z of bays) {
    const w = 2.0, o = 1.15, a = 1.2, y0 = F + 0.1, y1 = TOP - 0.4, pts: XZ[] = [[0, z + w + a], [o, z + w], [o, z - w], [0, z - w - a]];
    for (let i = 0; i < 3; i++) { const [q, r] = [pts[i], pts[i + 1]]; E.quad([q[0], y0, q[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [q[0], y1, q[1]], st, U); E.quad([0, y0 - 1.1, z], [0, y0 - 1.1, z], [r[0], y0, r[1]], [q[0], y0, q[1]], light, CUT); E.quad([0, y1 + 1.0, z], [0, y1 + 1.0, z], [q[0], y1, q[1]], [r[0], y1, r[1]], 0x9a6a52, M.SHINGLE); }
    e.block([[0, z + w + a], [o, z + w], [o, z - w], [0, z - w - a]], y0, y1);
    const an = Math.atan2(o, a) ? Math.PI / 2 - Math.atan2(a, o) : 0;
    for (let f = 1; f < 8; f++) { const h = F + (f - 1) * S + 1.0; if (h + 2 > y1) continue; for (const s of [1, -1]) win(E, o, h, z + s * 0.95, 1.05, 2.05, some(f, Math.round(z) + s)); for (const s of [1, -1]) { e.frame(o / 2, 0, z + s * (w + a / 2), -s * an); win(E, 0.03, h, 0, 0.8, 2.05, some(f + 3, Math.round(z) - s)); e.frame(); } }
  }
  for (const z of [19.4, 17.1, 7.0, 4.7, -4.7, -7.0, -17.1, -19.4]) for (let f = 1; f < 8; f++) win(E, 0.03, F + (f - 1) * S + 1.0, z, 1.05, 2.05, some(f, Math.round(z)));
  // Street floor: shops behind black awnings at the corner, windows along the rest and the old way in under an arch.
  for (const z of [18.6, 14.4]) { E.box(0.08, 1.9, z, 0.08, 2.9, 2.9, DARK); E.box(0.12, 1.9, z, 0.04, 2.6, 2.6, GLASS, M.WINDOW, 'k'); e.thin.quad([0.06, 4.1, z + 1.6], [1.1, 3.05, z + 1.6], [1.1, 3.05, z - 1.6], [0.06, 4.1, z - 1.6], 0x17181a, M.FABRIC); e.thin.quad([1.1, 3.05, z + 1.6], [1.1, 2.75, z + 1.6], [1.1, 2.75, z - 1.6], [1.1, 3.05, z - 1.6], 0x17181a, M.FABRIC); }
  for (const z of [9.6, 7.2, 4.8, -4.8, -7.2, -9.6, -12, -14.4, -16.8, -19.2]) win(E, 0.07, 1.35, z, 1.15, 2.2, z > 6);
  arch(E, 0.05, 0.5, 2.5, 0, 1.35, 0.7, light, 2.9, U); pane(E, 0.1, 2.5, 0, 1.35, 2.8, 0x33231c); E.box(0.14, 1.2, 0, 0.06, 2.6, 2.3, 0x4a3126, M.BOARDS, 'k'); for (const s of [1, -1]) E.box(0.18, 1.45, s * 0.58, 0.04, 1.5, 0.8, GLASS, M.WINDOW, 'k');
  // Round turrets on both corners.
  for (const [x, z, n] of [[706.2, -1440.1, 0], [705.9, -1484.9, 1]] as [number, number, number][]) {
    const q = k.at(x, z, 0, y), T = q.draw, r = 2.15, a0 = n ? Math.PI * 0.25 : -Math.PI * 0.25;
    T.cyl(0, 0, F - 0.9, F + 0.15, 0.7, r + 0.05, 16, light, CUT, false); T.cyl(0, 0, F, H, r, r, 16, st, U, false); for (const [h, t, o] of [[F, 0.34, 0.12], [TOP - S + 0.1, 0.3, 0.1], [TOP + 0.95, 1.5, 0.1], [H - 0.6, 0.24, 0.4], [H - 0.3, 0.4, 0.62]]) T.cyl(0, 0, h - t / 2, h + t / 2, r + o, r + o, 16, trim, CUT); T.cyl(0, 0, H - 0.1, H + 0.7, r + 0.1, r - 0.5, 16, 0x5d5049);
    q.post(0, 0, r, F - 0.5, H + 0.6);
    for (let f = 1; f < 9; f++) for (const t of [-0.95, -0.32, 0.32, 0.95]) { const a = a0 + t; q.frame(Math.cos(a) * (r - 0.02), 0, -Math.sin(a) * (r - 0.02), a); if (f < 8) win(q.draw, 0.02, F + (f - 1) * S + 1.0, 0, 0.86, 2.05, some(f, Math.round(t * 4))); q.frame(); }
  }
  // The top floor under black metal, all windows.
  const t: XZ[] = [[691.6, -1484.6], [692.4, -1440.4], [705.9, -1440.8], [705.6, -1484.6]];
  edges(k, t, y, (q, w) => { q.draw.box(0, H + 1.45, 0, 0.1, 3.1, w, 0x2b2d2f, M.LOUVER, 'kb'); for (const z of spread(w, 2.6, 1)) { q.draw.box(0.08, H + 1.6, z, 0.06, 1.5, 2.0, GLASS, some(Math.round(w), Math.round(z)) ? M.WINDOW : M.GLASS, 'k'); q.draw.box(0.12, H + 1.6, z, 0.04, 1.5, 0.08, DARK, 0, 'k'); } q.draw.box(0.12, H + 3.08, 0, 0.4, 0.2, w + 0.4, 0x1f2123, 0); }); mass(k, t, y, H - 0.5, H + 3.05, 0x54514d);
  for (const z of [-1452, -1466, -1476]) k.at(700, z, 0, y).draw.box(0, H + 3.7, 0, 1.3, 1.5, 0.8, 0x9a5b47, B, 'b');
  // The way in on Diversey Parkway, between polished columns.
  const v = k.wall(689.9, -1438.51, 704.4, -1438.95, y), V = v.draw, pol = 0x7a453c;
  v.box(0.35, 2.55, 0, 0.7, 5.5, 7, light, U, 'kb'); V.box(0.45, 5.45, 0, 1, 0.36, 7.5, trim, CUT, 'k');
  v.board(2.6, 3.5, (c, W, h) => { box(c, 0, 0, W, h, '#2b1d18'); c.fillStyle = '#4a3126'; c.fillRect(W * 0.08, h * 0.3, W * 0.4, h * 0.7); c.fillRect(W * 0.52, h * 0.3, W * 0.4, h * 0.7); for (const x of [0.13, 0.57]) lamplight(c, W * x, h * 0.36, W * 0.3, h * 0.38); lamplight(c, W * 0.08, h * 0.05, W * 0.84, h * 0.2); }, 0.715, 1.7, 0, { px: 90 });
  for (const s of [1, -1]) { v.column(1.05, s * 1.85, 0.5, 3.5, 0.24, pol, G, 16); V.box(1.05, 0.2, s * 1.85, 0.7, 0.8, 0.7, light, U, 'b'); V.box(1.05, 3.62, s * 1.85, 0.66, 0.28, 0.66, trim, CUT); v.block([[0.7, s * 1.85 - 0.35], [1.4, s * 1.85 - 0.35], [1.4, s * 1.85 + 0.35], [0.7, s * 1.85 + 0.35]], -0.2, 0.6); V.box(0.76, 2.6, s * 2.9, 0.2, 0.5, 0.2, 0xffe2a6, M.LAMP); }
  V.box(0.98, 4.05, 0, 0.9, 0.62, 5, trim, CUT); cut(v, 'THE BREWSTER', 4.6, 0.46, 1.445, 4.05, 0, '#b09c8f', '#33241f');
  for (const z of [5.4, -5.4]) { V.box(0.1, 1.9, z, 0.08, 2.9, 2.7, DARK); V.box(0.14, 1.9, z, 0.04, 2.6, 2.4, GLASS, M.WINDOW, 'k'); v.thin.quad([0.06, 4.1, z + 1.45], [1.1, 3.05, z + 1.45], [1.1, 3.05, z - 1.45], [0.06, 4.1, z - 1.45], 0x17181a, M.FABRIC); }
}

// ----------------------------------------------------------------- Dewes ----
/** Dewes Mansion: pale stone with a garland over every window, a slate mansard, and a stone man and woman holding up an iron balcony. */
export function dewes(k: Kit) {
  const y = k.ground(695, -1163.5), st = 0xcfc9ba, pale = 0xe2ddd0, fig = 0xf1ede2, slate = 0x4f565c, H = 11.0, css = '#cfc9ba';
  const R: XZ[] = [[691.25, -1159.99], [699.47, -1140.56], [713.24, -1146.4], [711.73, -1149.92], [710.21, -1149.32], [708.27, -1153.9], [708.73, -1155.43], [707.98, -1157.26], [706.47, -1157.58], [704.67, -1162.01], [705.6, -1164.6], [701.65, -1166.31], [701.03, -1164.18]];
  /** Tall window in a carved frame. */
  const tall = (D: Shape, yy: number, z: number, w: number, h: number, on2: boolean, hood: number) => {
    D.box(0.13, yy + h / 2, z, 0.12, h + 0.4, w + 0.56, pale, CUT, 'k'); D.box(0.2, yy + h / 2, z, 0.04, h, w, GLASS, on2 ? M.WINDOW : M.GLASS, 'ktb'); D.box(0.22, yy + h * 0.68, z, 0.05, 0.1, w, 0x7f9a93); D.box(0.22, yy + h / 2, z, 0.05, h, 0.08, 0x7f9a93, 0, 'ktb'); D.box(0.22, yy - 0.16, z, 0.36, 0.18, w + 0.8, pale, 0, 'k');
    if (hood) { arch(D, 0.08, 0.36, yy + h + 0.12, z, w * 0.42, 0.2, pale, 0, CUT, 8); D.ball(0.26, yy + h + 0.42, z, 0.1, 0.24, 0.2, 7, fig); for (const s of [1, -1]) D.tube([[0.22, yy + h + 0.3, z + s * 0.24], [0.24, yy + h + 0.18, z + s * w * 0.34], [0.22, yy + h - 0.2, z + s * (w * 0.5 + 0.12)]], [0.11, 0.09, 0.05], 6, fig); }
    else { D.box(0.24, yy + h + 0.32, z, 0.42, 0.16, w + 0.8, pale, 0, 'k'); D.ball(0.2, yy + h + 0.1, z, 0.1, 0.17, 0.3, 7, fig); }
  };
  edges(k, R, y, (p, l, i) => {
    const D = p.draw, E = l + 0.04;
    D.box(0.12, 0.65, 0, 0.24, 2.3, E + 0.2, 0xb5afa0, M.STONE, 'kb'); D.box(0.02, H / 2 + 0.6, 0, 0.12, H - 1.2, E, st, CUT, 'kbt'); for (let h = 2.25; h < 5.6; h += 0.56) D.box(0.075, h, 0, 0.03, 0.05, E, 0xa39d8f, 0, 'k');
    D.box(0.14, 1.85, 0, 0.36, 0.2, E + 0.3, pale, 0, 'k'); D.box(0.16, 5.95, 0, 0.36, 0.34, E + 0.3, pale, CUT, 'k'); if (l > 2) dentils(D, 0.2, H - 0.62, -l / 2, l / 2, pale, 0.5, 0.26); D.box(0.12, H - 0.95, 0, 0.26, 0.3, E + 0.2, pale, CUT, 'k'); D.box(0.36, H - 0.24, 0, 0.84, 0.3, E + 0.8, pale, 0, 'k'); D.box(0.2, H, 0, 0.5, 0.2, E + 0.4, 0x6e7f78, G, 'k');
    if (i === 0) return; // the brother's house stands against this side
    const z = i === 12 ? [-3.7, 3.7] : l > 9 ? spread(l, 3.2, 1) : l > 3 ? spread(l, 2.2) : l > 1.9 ? [0] : [];
    for (const q of z) { const w = l > 3 ? 1.25 : 1.0; tall(D, 2.35, q, w, 2.75, (i + Math.round(q)) % 3 === 0, 1); tall(D, 6.95, q, w, 2.2, (i + Math.round(q)) % 4 === 1, 0); if (l > 3) D.box(0.27, 0.7, q, 0.04, 0.6, 0.9, GLASS, M.GLASS, 'k'); }
  });
  const [p, L] = on(k, R, y); p.block(L, -1, H + 0.1); const top = skirt(p.draw, inset(L, 0.1), H + 0.05, 14.1, 0.95, slate, M.SHINGLE, 0x6b7074); p.block(top, H, 14.1);
  // Dormers with round windows and a scroll on each side, iron cresting along the edge of the roof.
  edges(k, R, y, (q, l, i) => {
    if (i === 0 || l < 3) return; const D = q.draw;
    for (const z of i === 12 ? [-3.2, 0, 3.2] : spread(l, 3.6, 0.6)) {
      D.box(-0.75, 12.35, z, 1.5, 2.1, 1.5, pale, CUT, 'kb'); D.tube([[-0.05, 12.45, z], [0.05, 12.45, z]], [0.54, 0.54], 16, st); D.disc(0.06, 12.45, z, 0.42, 16, GLASS, z ? M.GLASS : M.WINDOW); D.box(0.07, 12.45, z, 0.03, 0.84, 0.06, 0x7f9a93, 0, 'k'); D.box(0.07, 12.45, z, 0.03, 0.06, 0.84, 0x7f9a93, 0, 'k');
      arch(D, -1.4, 0.16, 13.35, z, 0.5, 0.3, pale, 0, CUT, 8); pane(D, 0.02, 13.35, z, 0.52, 0, st, 0, 8); for (const s of [1, -1]) D.tube([[-0.5, 11.75, z + s * 0.95], [0.06, 11.75, z + s * 0.95]], [0.26, 0.26], 10, pale);
    }
  });
  edges(k, inset(R, 1.1), y, (q, l) => { q.draw.box(0, 14.18, 0, 0.12, 0.12, l, DARK); for (const z of spread(l, 0.5)) q.draw.box(0, 14.4, z, 0.04, 0.4, 0.04, DARK, 0, 'b'); });
  // The front door.
  const d = k.wall(701, -1164.2, 691.2, -1160, y), D = d.draw;
  d.box(0.12, 2.3, 0, 0.24, 4.7, 5.34, st, M.STONE, 'k');
  d.board(2.3, 3.5, (c, W, h) => { box(c, 0, 0, W, h, css); c.fillStyle = '#3a2418'; c.beginPath(); c.moveTo(W * 0.06, h); c.lineTo(W * 0.06, h * 0.33); c.arc(W / 2, h * 0.33, W * 0.44, Math.PI, 0); c.lineTo(W * 0.94, h); c.fill(); for (const x of [0.13, 0.54]) { lamplight(c, W * x, h * 0.42, W * 0.33, h * 0.34); box(c, W * x, h * 0.8, W * 0.33, h * 0.13, '#5a3a26'); } c.save(); c.beginPath(); c.arc(W / 2, h * 0.31, W * 0.36, Math.PI, 0); c.clip(); lamplight(c, 0, 0, W, h * 0.36); c.restore(); }, 0.25, 2.1, 0, { px: 90 });
  for (const s of [1, -1]) {
    plinth(d, 0.95, s * 1.85, 0.8, 0.8, 1.35, pale); d.frame(0.98, 1.35, s * 1.85);
    person(D, { k: 1.24, chest: [0.09, 1.44, 0], rh: [0.1, 1.98, 0.17], lh: [0.1, 1.98, -0.17], re: [0.5, 0.1, 1], le: [0.5, 0.1, -1], rf: [0.1, 0, 0.1], lf: [-0.06, 0, -0.1], look: [s * 0.25, 0.35] }, s > 0 ? { skin: fig, cloth: fig, code: CUT, bare: true, sleeve: 0, hem: 0.52, flare: 1.05, bulk: 1.12, beard: true } : { skin: fig, cloth: fig, code: CUT, hem: 0.06, flare: 1.25, long: true, bare: true, sleeve: 0 });
    d.frame();
  }
  // Balcony: a curved slab on their hands, with a bellied iron rail.
  const N = 12, q = (i: number, r: number, yy: number) => { const a = Math.PI * (i / N - 0.5); return [0.1 + Math.cos(a) * 1.75 * r, yy, -Math.sin(a) * 2.75 * r]; };
  d.block(Array.from({ length: N + 1 }, (_, i): XZ => { const v = q(i, 1, 0); return [v[0], v[2]]; }), 3.85, 4.2);
  for (let i = 0; i < N; i++) { D.quad([0.1, 4.2, 0], [0.1, 4.2, 0], q(i, 1.03, 4.2), q(i + 1, 1.03, 4.2), pale, CUT); D.quad([0.1, 3.85, 0], [0.1, 3.85, 0], q(i + 1, 0.95, 3.85), q(i, 0.95, 3.85), pale); D.quad(q(i + 1, 0.95, 3.85), q(i, 0.95, 3.85), q(i, 1.03, 4.2), q(i + 1, 1.03, 4.2), pale, CUT, true); for (const h of [4.32, 5.1]) D.beam(q(i, h > 5 ? 0.98 : 0.94, h), q(i + 1, h > 5 ? 0.98 : 0.94, h), h > 5 ? 0.08 : 0.05, DARK); for (const e of [0, 0.5]) D.tube([q(i + e, 0.94, 4.2), q(i + e, 1.03, 4.5), q(i + e, 0.95, 4.85), q(i + e, 0.98, 5.1)], [0.025, 0.025, 0.025, 0.025], 4, DARK); }
  D.box(0.3, 5.55, 0, 0.2, 2.9, 1.5, 0x7f9a93, 0, 'k'); for (const s of [1, -1]) D.box(0.42, 5.6, s * 0.36, 0.04, 2.5, 0.56, GLASS, M.WINDOW, 'k'); arch(D, 0.08, 0.5, 6.9, 0, 0.75, 0.24, pale, 2.7, CUT, 10); pane(D, 0.38, 6.9, 0, 0.75, 0, GLASS, M.WINDOW, 10); tall(D, 7.9, 0, 1.25, 1.5, false, 0);
  for (const [e, h] of [[1.9, 0.12], [1.5, 0.26], [1.1, 0.4]]) D.box(e / 2 + 0.24, h / 2 - 0.15, 0, e, h + 0.3, 2.6, 0xb5afa0, CUT, 'kb');
}

// -------------------------------------------------------- Terra Cotta Row ----
/** Two of the houses the terra cotta works built for its own people: number 1048 of buff brick with stepped gables, and number 1054 of
 *  red brick under a tiled roof. They replace the mapped ones, which are clad in white boards. */
export function terracotta(k: Kit) {
  const gy = 7.4, red = 0xa8685a, buff = 0xcdb78e, clay = 0xb86c52, sand = 0xc49a70, tile = 0x9c6353;
  const tiles = (ink: string, bg: string, joint: string) => (c: CanvasRenderingContext2D, W: number, H: number) => {
    box(c, 0, 0, W, H, joint); const n = Math.max(1, Math.round(W / H)), w = W / n;
    for (let i = 0; i < n; i++) { const m = w * 0.05, cx = w * (i + 0.5), cy = H / 2, r = Math.min(w, H) * 0.42; box(c, w * i + m, m, w - m * 2, H - m * 2, bg); c.fillStyle = ink; for (let e = 0; e < 8; e++) { c.save(); c.translate(cx, cy); c.rotate((e / 8) * Math.PI * 2); c.beginPath(); if (i % 2) c.ellipse(0, -r * 0.6, r * 0.14, r * 0.4, 0.5, 0, 7); else c.ellipse(0, -r * 0.58, r * 0.19, r * 0.36, 0, 0, 7); c.fill(); c.restore(); } c.beginPath(); c.arc(cx, cy, r * 0.2, 0, 7); c.fill(); }
  };
  const win = (D: Shape, y: number, z: number, w: number, h: number, t: number, on2: boolean) => { D.box(0.09, y + h / 2, z, 0.14, h + 0.5, w + 0.5, t, 0, 'k'); D.box(0.17, y + h / 2, z, 0.04, h, w, GLASS, on2 ? M.WINDOW : M.GLASS, 'ktb'); D.box(0.2, y + h * 0.6, z, 0.05, 0.09, w, 0xe6dcc4, 0, 'k'); if (w > 1.2) D.box(0.2, y + h / 2, z, 0.05, h, 0.09, 0xe6dcc4, 0, 'ktb'); D.box(0.16, y - 0.28, z, 0.3, 0.14, w + 0.7, t, 0, 'k'); };
  const shell2 = (R: XZ[], H: number, brick: number, t: number, wins: (l: number, i: number) => number[]) => {
    edges(k, R, gy, (p, l, i) => { const D = p.draw; D.box(0, H / 2 - 0.3, 0, 0.1, H + 0.6, l + 0.04, brick, B, 'kbt'); D.box(0.06, 0.3, 0, 0.16, 1.2, l + 0.14, 0xb0a48e, M.STONE, 'kb'); for (const h of [3.7, 4.55]) D.box(0.08, h, 0, 0.18, 0.12, l + 0.16, t, 0, 'k'); p.board(l, 0.72, tiles(t === clay ? '#8a4936' : '#a5623a', t === clay ? '#c07a5c' : '#d6ab74', t === clay ? '#8a4936' : '#b48550'), 0.08, 4.12, 0, { px: 60, key: `row${t}${l.toFixed(1)}` }); D.box(0.12, H - 0.1, 0, 0.3, 0.24, l + 0.2, t, 0, 'k'); for (const z of wins(l, i)) { win(D, 1.15, z, l > 5 ? 1.5 : 1.05, 1.9, t, (i + Math.round(z)) % 2 === 0); win(D, 5.0, z, 1.1, 1.65, t, (i + Math.round(z)) % 3 === 1); } });
    const [q, L] = on(k, R, gy); q.block(L, -1, H); flat(q.draw, L, H - 0.05, 0x77706a);
  };
  // 1048 West Oakdale: German gables in steps, with a row of brick teeth under each.
  { const R: XZ[] = [[-491.69, -1735.29], [-491.49, -1723.71], [-489.8, -1723.84], [-489.69, -1719.28], [-483.13, -1719.38], [-483.26, -1722.87], [-481.89, -1722.86], [-481.86, -1726.22], [-482.93, -1726.23], [-483.06, -1728.97], [-480.46, -1729.11], [-480.57, -1735.5]];
    shell2(R, 7.2, buff, sand, (l, i) => (i === 3 ? [-1.7, 1.7] : l > 9 ? [-3.8, 0, 3.8] : l > 6 ? [-1.7, 1.7] : l > 4 ? [0] : []));
    const gable = (p: Place, w: number, h: number) => { const D = p.draw, n = 5; for (let i = 0; i < n; i++) { const ww = w * (1 - i / n) + 0.3 * (i ? 1 : 0), y0 = 7.1 + (h * i) / n, hh = h / n; D.box(-0.12, y0 + hh / 2, 0, 0.44, hh, ww, buff, B, 'b'); D.box(-0.12, y0 + hh + 0.05, 0, 0.6, 0.12, ww + 0.16, sand, 0); } dentils(D, 0.14, 7.35, -w / 2, w / 2, 0xb89a6a, 0.5, 0.2); win(D, 7.75, 0, 1.0, 1.35, sand, true); D.ball(-0.12, 7.1 + h + 0.35, 0, 0.18, 0.24, 0.18, 8, sand); p.block([[-0.34, -w / 2], [0.1, -w / 2], [0.1, w / 2], [-0.34, w / 2]], 7, 7.1 + h * 0.6); };
    gable(k.wall(-489.69, -1719.28, -483.13, -1719.38, gy), 6.5, 4.0); gable(k.wall(-491.69, -1735.29, -491.49, -1723.71, gy), 11.2, 4.6);
    const p = k.at(-486.4, -1727.5, -Math.PI / 2, gy), H = 7.1; roofed(p, [7.9, 0], [-7.8, 0], 3.3, H, 10.6, tile, M.TILE, { wall: buff, wallCode: B, over: 0.1 }); const [ax, , az] = p.local(-491.2, gy, -1729.5), [bx, , bz] = p.local(-481, gy, -1729.5); roofed(p, [ax, az], [bx, bz], 5.4, H, 11.2, tile, M.TILE, { wall: buff, wallCode: B, over: 0.1 });
    p.draw.box(-3.2, 10.6, -3.4, 1.1, 4.4, 0.8, buff, B, 'b'); p.draw.box(-3.2, 12.85, -3.4, 1.3, 0.2, 1, sand);
    // The door is in the corner beside the front gable.
    const d = k.wall(-483.26, -1722.87, -481.89, -1722.86, gy), D = d.draw; D.box(0.1, 1.55, 0, 0.12, 2.9, 1.3, sand, 0, 'k'); D.box(0.17, 1.45, 0, 0.06, 2.3, 0.95, 0x4a2a1c, M.BOARDS, 'k'); D.box(0.21, 1.9, 0, 0.04, 0.8, 0.6, GLASS, M.WINDOW, 'k'); pitched(D, [1.0, 0], [0, 0], 0.95, 3.1, 3.75, tile, M.TILE, { wall: sand, over: 0.1 }); for (const [e, h] of [[0.5, 0.36], [0.95, 0.18]]) D.box(e / 2, h / 2 - 0.2, 0, e, h + 0.4, 1.3, 0xb0a48e, CUT, 'kb'); }
  // 1054 West Oakdale.
  { const R: XZ[] = [[-514.57, -1732.57], [-514.38, -1718.7], [-504.93, -1718.78], [-505.05, -1724.28], [-503.06, -1724.25], [-503.18, -1728.83], [-502.11, -1728.97], [-502.08, -1732.78]];
    shell2(R, 7.1, red, clay, (l, i) => (i === 1 ? [2.6] : l > 9 ? [-4.4, 0, 4.4] : l > 4 ? [0] : []));
    const p = k.at(-509.6, -1718.75, -Math.PI / 2, gy), D = p.draw; roofed(p, [0.05, 0.05], [-13.9, 0.05], 4.85, 6.95, 11.2, tile, M.TILE, { wall: red, wallCode: B, over: 0.5 }); roofed(p, [-9.8, -7.4], [-9.8, 0], 4.1, 6.95, 10, tile, M.TILE, { wall: red, wallCode: B, over: 0.45 }); roofed(p, [-7, 5.05], [-7, 0], 3.3, 6.95, 9.9, tile, M.TILE, { wall: red, wallCode: B, over: 0.45 });
    D.box(-11.6, 10.6, -1.6, 0.95, 4.4, 0.75, red, B, 'b'); D.box(-11.6, 12.85, -1.6, 1.15, 0.2, 0.95, clay);
    const f = k.wall(-514.38, -1718.7, -504.93, -1718.78, gy), F = f.draw; f.board(5.2, 2.3, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.lineTo(W / 2, 0); c.closePath(); c.clip(); tiles('#8a4936', '#c07a5c', '#8a4936')(c, W, H); for (let j = 0; j < 3; j++) { c.save(); c.translate(0, (H * j) / 3); tiles('#8a4936', '#c07a5c', '#8a4936')(c, W, H / 3); c.restore(); } c.restore(); }, 0.12, 9.15, 0, { px: 80, cut: true });
    for (const z of [-2.6, 0]) win(F, 5.0, z, 1.1, 1.65, clay, z === 0); win(F, 1.15, 2.6, 1.5, 1.9, clay, true);
    const z = -2.2; F.box(0.1, 1.75, z, 0.14, 2.7, 1.7, clay, 0, 'k'); F.box(0.18, 1.6, z, 0.06, 2.2, 1.05, 0x3b2418, M.BOARDS, 'k'); F.box(0.22, 2.1, z, 0.04, 0.8, 0.6, GLASS, M.WINDOW, 'k');
    pitched(F, [1.5, z], [0, z], 1.25, 3.05, 3.85, tile, M.TILE, { wall: clay, over: 0.12 }); for (const s of [1, -1]) { F.cyl(1.35, z + s * 1.0, 0.5, 3.05, 0.11, 0.09, 8, clay); f.post(1.35, z + s * 1.0, 0.12, 0, 3); }
    f.floor(0, z - 1.2, 1.6, z + 1.2, 0.52, 0xb0a48e, CUT, 0.7); f.stairs(2.6, -0.05, z, 1.6, 0.52, z, 1.8, 0xb0a48e, CUT); }
  // The low walls along the sidewalk are of terra cotta too, posts with a ball on top and panels of leaves between them.
  const low = (x0: number, x1: number, z: number, t: number, ink: string, bg: string) => { const n = Math.round(Math.abs(x1 - x0) / 2.2), p = k.at(Math.min(x0, x1), z, -Math.PI / 2, k.ground((x0 + x1) / 2, z)), D = p.draw, u = Math.abs(x1 - x0) / n; for (let i = 0; i <= n; i++) { const e = -u * i; p.box(0, 0.45, e, 0.36, 1.3, 0.36, t, CUT, 'b'); D.box(0, 1.14, e, 0.48, 0.12, 0.48, t); D.ball(0, 1.34, e, 0.17, 0.18, 0.17, 9, t); if (i < n) { p.box(0, 0.3, e - u / 2, 0.22, 0.95, u - 0.36, t, 0, 'b'); D.box(0, 0.82, e - u / 2, 0.32, 0.1, u - 0.34, t); for (const a of [0, Math.PI]) p.board(u - 0.5, 0.52, tiles(ink, bg, ink), a ? -0.12 : 0.12, 0.44, e - u / 2, { a, px: 90, key: `low${t}` }); } } };
  low(-492.2, -483.6, -1714.6, sand, '#a5623a', '#d6ab74'); low(-505.4, -499.4, -1714.6, clay, '#8a4936', '#c07a5c');
}

// --------------------------------------------------------- Nature museum ----
/** Peggy Notebaert Nature Museum: smooth pale walls and glass laid out like dunes, a stack of rough limestone at the corner towards the
 *  pond, grass on the roofs, and a leaning glasshouse for the butterflies. */
export function notebaert(k: Kit) {
  const y = k.ground(1240, -692), wall = 0xd9d2c0, H = 10.3, LOW = 6.0, white = 0xf1efe8, stone = 0xb0a48f;
  const A: XZ[] = [[1240.15, -722.26], [1229.1, -715.33], [1219.12, -705.29], [1211.28, -694.2], [1258.78, -700.64], [1261.27, -697.75], [1270.94, -698.44], [1269.52, -702.09], [1274.34, -702.73], [1261, -723.67], [1251.3, -744.95], [1247.26, -742.76], [1232.86, -733.2]], N: XZ[] = [[1181.78, -806.47], [1214.9, -721.46], [1232.86, -733.2], [1247.26, -742.76], [1198.72, -813.61]];
  const glass = (D: Shape, z: number, w: number, y0: number, h: number, nx: number, ny: number, x = 0.06, code: number = M.GLASS) => { D.box(x, y0 + h / 2, z, 0.05, h, w, 0x46606c, code, 'k'); for (let i = 0; i <= nx; i++) D.box(x + 0.05, y0 + h / 2, z - w / 2 + (w * i) / nx, 0.08, h, 0.09, white, 0, 'k'); for (let i = 0; i <= ny; i++) D.box(x + 0.05, y0 + (h * i) / ny, z, 0.08, 0.09, w, white, 0, 'k'); };
  const skin = (R: XZ[], h: number, f: (p: Place, l: number, i: number) => void) => { edges(k, R, y, (p, l, i) => { p.draw.box(0, h / 2 - 0.6, 0, 0.1, h + 1.2, l + 0.04, wall, 0, 'kbt'); for (const e of spread(l, 4.6)) if (Math.abs(e) > 1) p.draw.box(0.055, h / 2, e + 2.3, 0.02, h, 0.035, 0xb9b2a1, 0, 'ktb'); p.draw.box(0.1, h + 0.1, 0, 0.44, 0.44, l + 0.3, white, 0); f(p, l, i); }); const [q, L] = on(k, R, y); q.block(L, -2, h); flat(q.draw, L, h + 0.12, 0x8fae63, M.MOWN); };
  skin(A, H, (p, l, i) => {
    const D = p.draw;
    // Towards the pond: glass on two floors behind a terrace with white rails.
    if (i < 3) { glass(D, 0, l - 1.4, 0.4, 3.6, Math.round(l / 1.8), 1); glass(D, 0, l - 2.6, 5.4, 3.4, Math.round(l / 2.2), 2); p.box(0.9, 4.55, 0, 1.8, 0.3, l, white); for (let e = 0; e < 5; e++) D.box(1.72, 4.9 + e * 0.2, 0, 0.04, 0.045, l, white); for (const z of spread(l, 1.8)) D.box(1.72, 5.2, z, 0.06, 1.05, 0.06, white); }
    if (i === 8 || i === 9) { glass(D, 0, l - 4, 1.2, 2.2, Math.round(l / 2), 1); glass(D, 0, l - 6, 5.8, 2.2, Math.round(l / 2.4), 1); }
    if (i === 5) glass(D, 0, 5.6, 0.6, 8, 3, 4);
  });
  skin(N, LOW, (p, l, i) => { if (i === 0 || i === 4) return; glass(p.draw, 0, l - 8, 1.6, 2.2, Math.round(l / 2.4), 1); });
  // Fullerton Parkway: the hall of glass between a smooth wall and a pier of limestone, with a roof reaching over it.
  const p = k.wall(1211.28, -694.2, 1258.78, -700.64, y), D = p.draw, z = -3, W = 9;
  D.box(0.12, H / 2 + 0.1, z, 0.16, H, W, 0x33424a, 0, 'k'); glass(D, z, W, 3.7, H - 3.9, 4, 4, 0.22, M.WINDOW); p.box(0.8, 3.45, z, 1.6, 0.34, W + 0.4, white); D.box(0.24, 1.6, z, 0.1, 3.3, W, 0x23282b, 0, 'kb');
  p.board(W - 0.6, 2.9, front('wdddw', { wall: '#23282b', frame: '#cfcabd', glass: '#5a666b', base: '#23282b' }), 0.31, 1.45, z, { px: 70 });
  for (const [t, h, yy] of [['THE PEGGY NOTEBAERT', 0.62, 4.75], ['NATURE MUSEUM', 0.86, 4.02]] as [string, number, number][]) p.board(7.4, h, (c, w, q) => { c.clearRect(0, 0, w, q); write(c, t, w / 2, q / 2, w * 0.98, q * 0.92, '#2b57a8', { font: SERIF, weight: 700, outline: '#eef1ec' }); }, 1.62, yy, z, { cut: true, px: 110 });
  D.box(1.55, 3.68, z, 0.06, 0.1, 7.4, 0x55606a); D.box(0.2, H / 2, z + W / 2 + 0.7, 0.1, H - 0.4, 0.5, 0x3f6f9c, M.GLASS, 'k');
  const pier = (q: Place, x0: number, x1: number, a: number, b: number, h: number) => { const n = Math.round(h / 0.34); for (let i = 0; i < n; i++) { const o = (((i * 7) % 5) - 2) * 0.07, u = (((i * 5) % 4) - 1.5) * 0.09; q.draw.box((x0 + x1) / 2 + o / 2, (h * (i + 0.5)) / n - 0.3, (a + b) / 2, x1 - x0 + o + 0.1, h / n - 0.03, b - a + u, [stone, 0xc0b49d, 0x9c917e, 0xb8a98c][(i * 3) % 4], M.ROCK, i === n - 1 ? '' : 'b'); } q.block([[x0, a], [x1, a], [x1, b], [x0, b]], -0.5, h); };
  pier(p, 0, 2.2, z - W / 2 - 1.7, z - W / 2 - 0.1, H - 1.9);
  // The roof runs on past the pier on open beams.
  p.box(1.7, H + 0.02, z - 2.2, 3.4, 0.3, W + 6, white); for (let i = 0; i < 6; i++) D.box(4.2, H + 0.02, z + W / 2 + 0.6 - i * 2.9, 1.8, 0.2, 0.24, white); D.box(5.1, H + 0.02, z - 2.2, 0.26, 0.34, W + 6, white); for (const s of [z + W / 2 + 0.6, z - W / 2 - 0.9]) D.box(3.1, (H * 1.8) / 2 - 0.1, s, 0.16, H * 0.2, 0.16, white);
  // Vines on wires beside it.
  for (let i = 0; i < 9; i++) { const e = z - W / 2 - 3 - i * 1.05, h = 3.4 + ((i * 5) % 4) * 0.7; D.box(0.1, h / 2, e, 0.2, h, 0.66, i % 2 ? 0x55793f : 0x64864a, M.IVY, 'kb'); D.box(0.09, h + 0.4, e + 0.1, 0.16, 0.9, 0.3, 0x64864a, M.IVY); }
  // The stack of limestone on the corner.
  pier(p, -4.5, 0.9, 17.6, 23.9, H + 0.35); pier(p, 0.6, 1.9, 16.4, 19.6, 3.2);
  // The butterfly house leans out over the prairie.
  const b = k.wall(1181.78, -806.47, 1214.9, -721.46, y), Q = b.draw, bz = -30, bw = 17, top = 10.2, foot = 2.4, lean = 1.9;
  b.box(1.5, foot / 2 - 0.8, bz, 3, foot + 1.6, bw, 0xd8c4ab, CUT); const nz = 9, ny = 5, X = (t: number) => 3 + lean * t;
  Q.quad([3, foot, bz + bw / 2], [3, foot, bz - bw / 2], [3 + lean, top, bz - bw / 2], [3 + lean, top, bz + bw / 2], 0x5a7f8a, M.GLASS); for (const s of [1, -1]) { const c = [[0, foot], [3, foot], [3 + lean, top], [0, top]].map(([u, v]) => [u, v, bz + (s * bw) / 2]); if (s > 0) Q.quad(c[0], c[1], c[2], c[3], 0x5a7f8a, M.GLASS); else Q.quad(c[1], c[0], c[3], c[2], 0x5a7f8a, M.GLASS); }
  Q.quad([0, top, bz + bw / 2], [3 + lean, top, bz + bw / 2], [3 + lean, top, bz - bw / 2], [0, top, bz - bw / 2], 0x7f9ea6, M.GLASS); b.block([[0, bz - bw / 2], [3 + lean, bz - bw / 2], [3 + lean, bz + bw / 2], [0, bz + bw / 2]], foot + 1, top);
  for (let i = 0; i <= nz; i++) { const e = bz - bw / 2 + (bw * i) / nz; Q.beam([3.02, foot, e], [3.02 + lean, top, e], 0.09, white); Q.beam([0, top + 0.03, e], [3 + lean, top + 0.03, e], 0.07, white); } for (let j = 0; j <= ny; j++) { const t = j / ny, h = foot + (top - foot) * t; Q.box(X(t) + 0.02, h, bz, 0.09, 0.09, bw, white); for (const s of [1, -1]) Q.box(X(t) / 2, h, bz + (s * bw) / 2, X(t), 0.07, 0.07, white); }
  for (let i = 0; i < 6; i++) { const e = bz - bw / 2 + 1.6 + i * 2.8, f = 4.4 + ((i * 3) % 4) * 0.7, s = 0.42, c = [0xe8862c, 0x3f7fc4, 0xe6c13a][i % 3], x = X((f - foot) / (top - foot)) + 0.1; for (const m of [1, -1]) { Q.quad([x, f, e], [x + 0.16, f + 0.1, e - m * s], [x + 0.2, f + s * 0.95, e - m * s * 0.9], [x + 0.06, f + 0.16, e], c, 0, true); Q.quad([x, f, e], [x + 0.14, f - s * 0.6, e - m * s * 0.6], [x + 0.16, f - 0.02, e - m * s * 0.85], [x, f + 0.05, e], c, 0, true); } }
  // Prairie flowers by the wall and three benches at the way in.
  for (let i = 0; i < 60; i++) { const e = 22 - ((i * 7.3) % 15), x = 2.6 + ((i * 3.7) % 5), h = 0.5 + ((i * 11) % 7) * 0.09, g = p.under(x, e); D.cyl(x, e, g, g + h, 0.02, 0.015, 3, 0x7d9150, 0, false); D.ball(x, g + h, e, 0.13, 0.1, 0.13, 5, [0xe3bd3c, 0xd9a92f, 0x9f7fb4][i % 3]); }
  for (let i = 0; i < 3; i++) { const e = z + W / 2 + 1.4, x = 3 + i * 2.1, g = p.under(x, e); D.box(x, g + 0.45, e, 1.9, 0.07, 0.5, 0xc79f6b, M.BOARDS); D.box(x, g + 0.78, e + 0.27, 1.9, 0.5, 0.06, 0xc79f6b, M.BOARDS); for (const s of [0.85, -0.85]) D.box(x + s, g + 0.22, e, 0.06, 0.46, 0.5, DARK); p.block([[x - 0.95, e - 0.25], [x + 0.95, e - 0.25], [x + 0.95, e + 0.3], [x - 0.95, e + 0.3]], g, g + 0.95); }
}

// ---------------------------------------------------- Theater on the Lake ----
/** Theater on the Lake: a low prairie hall of brown brick, its piers and tall openings under one wide roof, with a raised strip of windows along the ridge. */
export function onTheLake(k: Kit) {
  const y = k.ground(1598, -820), p = k.at(1605, -788.3, Math.atan2(-61.3, 44.5), y), D = p.draw, L = 37.9, H = 15.3, roof = 0x6b6455, e = 9.95 - y, brick = 0xa37c66, lime = 0xd6cbb2;
  const R: XZ[] = [[1570.27, -810], [1587.35, -786.44], [1576.87, -778.9], [1587.78, -763.84], [1597.98, -771.17], [1614.41, -748.49], [1639.55, -766.57], [1595.12, -827.87]];
  edges(k, R, y, (q, l, i) => {
    const E = q.draw, n = Math.max(1, Math.round((l - 1) / 4.7)), u = (l - 1) / n;
    E.box(0.05, e / 2 - 0.3, 0, 0.12, e + 0.6, l + 0.1, brick, B, 'kbt'); E.box(0.12, 0.25, 0, 0.24, 1.0, l + 0.2, 0xa89c86, M.STONE, 'kb'); E.box(0.13, e - 0.55, 0, 0.26, 0.24, l + 0.2, lime, CUT, 'k');
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + 0.5 + u * (j + 0.5), w = u - 1.5, door = i === 6 ? j % 4 === 1 : i === 2 && j === 1;
      E.box(0.1, 2.35, z, 0.1, 3.5, w + 0.2, lime, CUT, 'kb'); E.box(0.16, 2.35, z, 0.05, 3.3, w, GLASS, (i + j) % 3 ? M.WINDOW : M.GLASS, 'kb'); for (const s of [-1, 0, 1]) E.box(0.2, 2.35, z + (s * w) / 4, 0.05, 3.3, 0.08, 0x3a4a48, 0, 'ktb'); E.box(0.2, 3.1, z, 0.05, 0.1, w, 0x3a4a48, 0, 'k'); if (!door) E.box(0.2, 0.85, z, 0.14, 0.5, w + 0.1, brick, B, 'k'); E.box(0.24, 1.12, z, 0.24, 0.12, door ? 0.01 : w + 0.3, lime, 0, 'k');
    }
    for (let j = 0; j <= n; j++) { const z = -l / 2 + 0.5 + u * j; q.box(0.2, e / 2 - 0.4, z, 0.4, e + 0.3, 0.95, brick, B, 'kb'); E.box(0.24, 3.75, z, 0.46, 0.14, 1.05, lime, 0, 'k'); E.box(0.42, 3.2, z, 0.06, 0.75, 0.36, 0x5c7f72, 0, 'k'); if (j % 2) { E.box(0.52, 2.45, z, 0.2, 0.4, 0.2, 0xffe2a6, M.LAMP); E.box(0.5, 2.7, z, 0.28, 0.08, 0.28, DARK); } }
  });
  p.frame(); roofed(p, [-L - 0.2, 0], [L + 0.2, 0], H, e, e + 5.2, roof, M.SHINGLE, { hipA: 11, hipB: 11, over: 1.3 });
  const [cx, , cz] = p.local(1582.35, y, -771.35);
  roofed(p, [cx, cz], [cx, cz > 0 ? 3 : -3], 9.35, e, e + 3.6, roof, M.SHINGLE, { hipA: 6.5, over: 1.2 });
  // Windows along the ridge and the ends of the steel arches that carry the roof.
  D.box(0, e + 4.95, 0, L * 1.24, 1.5, 4.6, 0x3f4f4c, 0, 'tb'); for (const s of [1, -1]) for (let i = 0; i < 16; i++) { p.frame(-L * 0.58 + i * L * 0.0773, 0, s * 2.31, -s * Math.PI / 2); D.box(0, e + 5.2, 0, 0.05, 0.8, 2.4, GLASS, i % 3 ? M.WINDOW : M.GLASS, 'k'); } p.frame(); pitched(D, [-L * 0.62, 0], [L * 0.62, 0], 2.4, e + 5.72, e + 6.7, roof, M.SHINGLE, { hipA: 1.8, hipB: 1.8, over: 0.55 });
  for (const s of [1, -1]) D.beam([s * L * 0.62, e + 6.6, 0], [s * L * 0.62, e + 8.4, 0], 0.08, DARK);
  // Name towards the lake and towards the drive, on the eave.
  for (const [q, w] of [[k.wall(1639.55, -766.57, 1595.12, -827.87, y), 15], [k.wall(1576.87, -778.9, 1587.78, -763.84, y), 12]] as [Place, number][]) { q.draw.box(1.5, e - 0.42, 0, 0.12, 0.92, w + 0.2, 0x3a4a48); q.board(w, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#3a4a48'); write(c, 'THEATER ON THE LAKE', W / 2, h / 2, W * 0.94, h * 0.72, '#f3ead2', { lit: true }); }, 1.575, e - 0.42, 0, { px: 64 }); }
  // Tables on the terrace towards the lake, out from spring to autumn.
  const s = k.wall(1639.55, -766.57, 1595.12, -827.87, y), S = s.draw;
  for (let i = 0; i < 5; i++) { const z = 24 - i * 3.6 - (i > 2 ? 26 : 0), x = 4.6, g = s.under(x, z); S.cyl(x, z, g, g + 0.72, 0.05, 0.05, 6, DARK, 0, false); S.cyl(x, z, g + 0.7, g + 0.75, 0.5, 0.5, 12, 0xdad4c6); S.cyl(x, z, g + 0.75, g + 2.3, 0.03, 0.03, 5, 0xd5dadb, 0, false); s.thin.cyl(x, z, g + 2.15, g + 2.65, 1.35, 0.05, 8, i % 2 ? 0x3f7f8c : 0xf0e8d6, M.FABRIC, false); s.post(x, z, 0.5, g, g + 0.8); for (const a of [0.6, 2.7, 4.8]) { const X = x + Math.cos(a) * 0.85, Z = z + Math.sin(a) * 0.85; S.box(X, g + 0.44, Z, 0.4, 0.05, 0.4, 0x55606a); for (const [m, n] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.box(X + m * 0.17, g + 0.22, Z + n * 0.17, 0.03, 0.44, 0.03, 0x55606a); } }
}

// ---------------------------------------------------------- Lathrop Homes ----
const COURTS: { h: number; r: XZ[] }[] = [
  { h: 0, r: [[-2452.18, -1183.97], [-2452.1, -1175.13], [-2446.77, -1175.25], [-2446.2, -1151.16], [-2451.53, -1151.05], [-2451.29, -1142.52], [-2446.12, -1142.63], [-2446.0, -1137.9], [-2437.31, -1138.14], [-2437.75, -1159.17], [-2420.07, -1159.64], [-2419.97, -1153.24], [-2411.28, -1153.47], [-2411.38, -1159.72], [-2404.37, -1159.97], [-2404.45, -1168.66], [-2411.46, -1168.41], [-2411.72, -1174.82], [-2420.41, -1174.57], [-2420.16, -1168.18], [-2437.99, -1167.86], [-2438.59, -1188.74], [-2447.12, -1188.51], [-2447.0, -1184.09]] },
  { h: 5.7, r: [[-2437.79, -1135.09], [-2437.55, -1126.55], [-2412.25, -1127.11], [-2411.66, -1105.32], [-2436.96, -1104.76], [-2436.73, -1096.22], [-2407.61, -1096.9], [-2407.6, -1098.73], [-2404.1, -1098.71], [-2404.33, -1106.63], [-2403.12, -1106.77], [-2403.57, -1126.29], [-2404.94, -1126.3], [-2405.03, -1134.37], [-2408.54, -1134.25], [-2408.68, -1135.77]] },
  { h: 5.7, r: [[-2440.07, -1230.82], [-2439.84, -1222.29], [-2414.38, -1222.84], [-2413.95, -1201.04], [-2439.4, -1200.48], [-2439.17, -1191.95], [-2409.9, -1192.63], [-2410.04, -1194.31], [-2406.54, -1194.43], [-2406.62, -1202.36], [-2405.25, -1202.5], [-2405.71, -1221.85], [-2407.23, -1221.86], [-2407.32, -1229.95], [-2410.82, -1229.82], [-2410.96, -1231.5]] },
];
/** Lathrop Homes: brown-red brick with bands of stone, round arches from house to house, and lawns inside. The map still has the building site of the years when it was repaired. */
export function lathrop(k: Kit) {
  const brick = 0xa8735f, lime = 0xe0d8c4, W = k.g.world;
  for (const { h, r } of COURTS) {
    const y = k.ground(-2402.5, r[0][1]);
    edges(k, r, y, (p, l, i) => {
      const D = p.draw, T = h || 9.6; if (l < 0.4) return;
      D.box(0.03, T / 2 - 0.4, 0, 0.14, T + 0.8, l + 0.1, brick, B, 'kb'); D.box(0.08, 0.35, 0, 0.18, 0.9, l + 0.2, 0xb7ab93, M.STONE, 'kb'); D.box(0.1, T - 0.25, 0, 0.26, 0.4, l + 0.24, lime, CUT, 'k'); D.box(0.06, T + 0.05, 0, 0.44, 0.16, l + 0.3, lime, 0); if (l < 3) return;
      const F = h ? 2 : 3, S = (T - 0.6) / F, zs = spread(l, 3.1, 0.4);
      for (let f = 0; f < F; f++) for (const [j, z] of zs.entries()) if (f || j !== Math.floor(zs.length / 2) || l < 7) sash(D, 0.1, 1.05 + f * S, z, 1.15, S - 1.45, lime, (i + j * 2 + f) % 5 === 0);
      if (l >= 7) { const z = zs[Math.floor(zs.length / 2)]; D.box(0.16, 1.45, z, 0.16, 2.9, 1.9, lime, CUT, 'kb'); D.box(0.26, 1.15, z, 0.06, 2.3, 1.05, 0x2f5a4a, 0, 'kb'); D.box(0.3, 1.6, z, 0.03, 0.8, 0.6, GLASS, M.WINDOW, 'k'); D.box(0.6, 2.95, z, 1.0, 0.16, 2.2, lime, 0, 'k'); D.box(0.55, 2.8, z, 0.24, 0.08, 0.24, 0xfff1cf, M.LAMP); D.box(0.12, h ? 4.6 : 7.9, z, 0.08, 0.5, 0.9, lime, 0, 'k'); }
    });
  }
  // Arches of brick across the mouth of each court on Hoyne Avenue, with the name over the middle one.
  for (const [a, b] of [[-1192.2, -1168.6], [-1159.6, -1135]]) {
    const L = b - a, p = k.at(-2405.6, (a + b) / 2), D = p.draw, n = 7, u = (L - 1) / n, r = u / 2 - 0.42, y0 = Math.min(p.under(0, L / 2), p.under(0, -L / 2)) - 0.2, sp = 2.15, T = 4.35, X = 0.3;
    for (let i = 0; i <= n; i++) { const z = -L / 2 + 0.5 + u * i, w = i % n ? 0.84 : 1.0; p.box(0, (sp + y0) / 2, z, X * 2, sp - y0, w, brick, B, 'b'); D.box(0, sp + 0.02, z, X * 2 + 0.16, 0.18, w + 0.12, lime, CUT); D.box(0, 0.12, z, X * 2 + 0.14, 0.7, w + 0.12, 0xb7ab93, CUT, 'b'); if (i % n) { for (const s of [1, -1]) D.box(s * (X + 0.05), 3.35, z, 0.06, 0.6, 0.6, lime, CUT); } }
    for (let i = 0; i < n; i++) {
      const z = -L / 2 + 0.5 + u * (i + 0.5), N = 12;
      for (let j = 0; j < N; j++) { const q = (e: number, x: number, t: number) => { const c = Math.cos((Math.PI * e) / N) * r; return [x, t ? T : sp + 0.1 + Math.sin((Math.PI * e) / N) * r, z - c]; }; D.quad(q(j + 1, X, 0), q(j, X, 0), q(j, X, 1), q(j + 1, X, 1), brick, B, false); D.quad(q(j, -X, 0), q(j + 1, -X, 0), q(j + 1, -X, 1), q(j, -X, 1), brick, B); D.quad(q(j, X, 0), q(j + 1, X, 0), q(j + 1, -X, 0), q(j, -X, 0), 0x966553, B, true); }
      for (const s of [1, -1]) { arch(D, s > 0 ? X : -X - 0.06, s > 0 ? X + 0.06 : -X, sp + 0.1, z, r, 0.24, 0xbc8a74, 0, B); D.box(s * (X + 0.06), sp + r + 0.24, z, 0.12, 0.46, 0.3, lime, 0); }
      for (const e of [z - u / 2, z + u / 2]) { const m = e < z ? 1 : -1, g = 0.42; for (const s of [1, -1]) { const c = [[s * X, sp + 0.1, e], [s * X, sp + 0.1, e + m * g], [s * X, T, e + m * g], [s * X, T, e]]; D.quad(c[0], c[1], c[2], c[3], brick, B, true); } }
    }
    p.block([[-X, -L / 2], [X, -L / 2], [X, L / 2], [-X, L / 2]], sp + r + 0.1, T); D.box(0, T + 0.1, 0, X * 2 + 0.36, 0.24, L + 0.1, lime, CUT);
    for (const z of [-L / 2 + 0.5, L / 2 - 0.5, 0]) { D.box(0, T + 0.36, z, 0.5, 0.3, 0.5, lime, CUT); D.ball(0, T + 0.78, z, 0.27, 0.32, 0.27, 10, lime); }
    for (const f of [0, Math.PI]) { D.box(f ? -X - 0.03 : X + 0.03, T - 0.35, 0, 0.06, 0.5, 6.4, lime); p.board(6.2, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#e0d8c4'); write(c, 'JULIA C. LATHROP HOMES', w / 2, h / 2, w * 0.92, h * 0.76, '#5a5040', { font: SERIF, weight: 700 }); }, f ? -X - 0.07 : X + 0.07, T - 0.35, 0, { a: f, px: 100, key: 'lathrop' }); }
  }
  // Grass where the map has bare earth, and walks through the courts.
  const q = k.at(-2430, -1164, 0), D = q.draw, x0 = -2462, z0 = -1290, s = 2.5, nx = 27, nz = 99, h: (number | null)[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * s, z = z0 + j * s, f = W.surface(x, z); k.look(x, z); h.push(f.cls === C.DIRT || f.cls === C.LAWN || f.cls === C.BUILDING ? f.y - q.y + 0.07 : null); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const at = (a: number, b: number) => h[(j + b) * (nx + 1) + i + a], a = at(0, 1), b = at(1, 1), c = at(1, 0), d = at(0, 0); if (a === null || b === null || c === null || d === null) continue;
    const X = x0 + i * s + 2430, Z = z0 + j * s + 1164; if (W.classAt(x0 + (i + 0.5) * s, z0 + (j + 0.5) * s) !== C.DIRT) continue;
    D.quad([X, a, Z + s], [X + s, b, Z + s], [X + s, c, Z], [X, d, Z], 0x90b56b, M.MOWN); for (let e = D.nrm.n - 16; e < D.nrm.n; e += 4) { D.nrm.a[e] = D.nrm.a[e + 2] = 0; D.nrm.a[e + 1] = 127; } // lit as one lawn
  }
  const walk = (pts: XZ[], w = 1.7) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 2.5), ux = ((b[0] - a[0]) / l) * w / 2, uz = ((b[1] - a[1]) / l) * w / 2; for (let j = 0; j < n; j++) { const e = (t: number, m: number) => { const x = a[0] + ((b[0] - a[0]) * t) / n - uz * m, z = a[1] + ((b[1] - a[1]) * t) / n + ux * m; return [x + 2430, k.ground(x, z) - q.y + 0.11, z + 1164]; }; const c = [e(j, 1), e(j + 1, 1), e(j + 1, -1), e(j, -1)]; D.quad(c[0], c[1], c[2], c[3], 0xd3ccbf, CUT); } } };
  walk([[-2400.8, -1180.6], [-2436, -1180.6]]); walk([[-2400.8, -1147.4], [-2434.5, -1147.4]]); walk([[-2403, -1189.8], [-2440, -1189.8]], 1.4); walk([[-2403, -1137], [-2434.5, -1137]], 1.4); walk([[-2415, -1112], [-2450, -1112]]); walk([[-2417, -1212], [-2450, -1212]]);
}
