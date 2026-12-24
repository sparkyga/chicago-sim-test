import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, each, mine } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { flat, roofed, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';
import { win } from './lakeviewwest-win';
import { ironFence } from './parts';

/** Burley School, 1630 West Barry Avenue, William August Fiedler, 1896, after photos: a floor of rough limestone, three of red brick over it, five arches under the roof in the middle,
 *  the balcony with the name over it, a copper cornice gone green, and on both sides a bay with round windows that stands on a low stone block with the doors. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0x92493b, HOOD = 0xa3553f, LIME = 0xcdc0a2, ROUGH = 0xc9bd9f, COPPER = 0x4c7f70, FRAME = 0xd8d0bb, DOOR = 0x5a2a22;
const FOOT = 4.4, EAVES = 17.1, TOP = 19.3, Y = 5.95;
const RING: XZ[] = [[-1672.08, -2019.17], [-1671.63, -1998.14], [-1654.87, -1998.47], [-1654.88, -1997.4], [-1629.58, -1997.96], [-1629.56, -1999.18], [-1614.02, -1999.51], [-1614.77, -2020.09], [-1620.25, -2019.98], [-1620.48, -2030.35], [-1663.16, -2029.47], [-1662.93, -2019.4]];
const BAYS: [bay: XZ[], low: XZ[], door: number][] = [
  [[[-1671.95, -2012.4], [-1673.95, -2010.4], [-1673.9, -2007.4], [-1671.8, -2005.4]], [[-1671.97, -2014.14], [-1675.78, -2014.02], [-1675.56, -2003.36], [-1671.75, -2003.48]], 2],
  [[[-1614.2, -2005.9], [-1612.1, -2007.9], [-1612.2, -2010.9], [-1614.4, -2013]], [[-1614.2, -2004.2], [-1610.3, -2004.3], [-1610.55, -2015.1], [-1614.6, -2015]], 0],
];

const belt = (S: Shape, y: number, h: number, l: number, out = 0.14, z = 0) => S.box(out / 2, y + h / 2, z, out, h, l, LIME, CUT, 'k');
/** Two tall sashes with a stone post between them. */
function pair(S: Shape, y: number, z: number, w: number, h: number, seed: number) {
  const r = w / 2 + 0.16; S.quad([0.04, y - 0.05, z + r], [0.04, y - 0.05, z - r], [0.04, y + h + 0.3, z - r], [0.04, y + h + 0.3, z + r], LIME, CUT);
  for (const s of [1, -1]) win(S, 0.05, y, z + s * (w / 4 + 0.07), w / 2 - 0.16, h, { cols: 2, rows: 2, frame: FRAME, sill: false, lit: rnd(seed + s) > 0.5 });
  S.box(0.09, y + h / 2, z, 0.14, h + 0.1, 0.24, LIME, CUT, 'ktb'); S.box(0.1, y - 0.1, z, 0.2, 0.2, w + 0.5, LIME, CUT, 'k');
}
const one = (S: Shape, y: number, z: number, w: number, h: number, seed: number) => win(S, 0.02, y, z, w, h, { cols: 2, rows: 2, frame: FRAME, trim: LIME, head: 0.26, lit: rnd(seed) > 0.5 });
/** What every wall has: the stone floor, brick with joints drawn deep on the second storey, bands, cornice and parapet. */
function wall(S: Shape, l: number, o: { eaves?: number; top?: number } = {}) {
  const { eaves = EAVES, top = TOP } = o, q = (x: number, lo: number, hi: number, c: number, m: number) => S.quad([x, lo, l / 2], [x, lo, -l / 2], [x, hi, -l / 2], [x, hi, l / 2], c, m);
  q(0, FOOT, top, RED, B); S.quad([0.12, -1.2, l / 2 + 0.12], [0.12, -1.2, -l / 2 - 0.12], [0.12, FOOT, -l / 2 - 0.12], [0.12, FOOT, l / 2 + 0.12], ROUGH, M.STONE);
  S.box(0.12, 0.35, 0, 0.34, 0.9, l + 0.3, LIME, M.STONE, 'k'); belt(S, FOOT - 0.18, 0.4, l + 0.36, 0.3);
  if (l < 2) return;
  for (let i = 0; i < 6; i++) q(0.015, FOOT + 0.62 + i * 0.6, FOOT + 0.68 + i * 0.6, 0x6d2f26, 0);
  belt(S, 8.45, 0.42, l + 0.16); cornice(S, 0, eaves, 0, l, 0.95, 1.05, COPPER, { step: 1.4, ends: 0.55 }); S.box(0.03, eaves - 0.25, 0, 0.12, 0.3, l, LIME, CUT, 'k');
}
const low = (S: Shape, z: number, w = 0.9) => { for (const s of [1, -1]) win(S, 0.13, 1.3, z + s * (w / 2 + 0.17), w, 1.75, { cols: 1, rows: 2, frame: 0x2f2b28, sill: false, lit: s > 0 }); S.box(0.18, 1.2, z, 0.16, 0.22, w * 2 + 0.7, LIME, CUT, 'k'); S.box(0.17, 3.2, z, 0.12, 0.34, w * 2 + 0.7, LIME, CUT, 'k'); };

/** The top storey of the middle: an arch over two sashes, a hood of terracotta with a keystone. */
function arch(S: Shape, z: number, w: number, y = 13.2) {
  const R = w / 2, sp = 15.35, N = 10, P = (t: number, e: number, d: number) => [d, sp + Math.sin(t) * e, z + Math.cos(t) * e]; pair(S, y, z, w - 0.2, 1.75, z);
  for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = (Math.PI * (j + 1)) / N, c = [0.05, sp, z]; S.quad(c, c, P(b, R - 0.08, 0.05), P(a, R - 0.08, 0.05), 0x2c353b, M.GLASS); S.quad(P(a, R - 0.1, 0.12), P(a, R + 0.08, 0.12), P(b, R + 0.08, 0.12), P(b, R - 0.1, 0.12), LIME, CUT); S.quad(P(a, R + 0.08, 0.22), P(a, R + 0.42, 0.22), P(b, R + 0.42, 0.22), P(b, R + 0.08, 0.22), HOOD, B); S.quad(P(a, R + 0.42, 0.22), P(a, R + 0.42, 0), P(b, R + 0.42, 0), P(b, R + 0.42, 0.22), HOOD); }
  // The trefoil in the arch: a ring on two half ones.
  for (const [u, v, r] of [[0, 0.62, 0.36], [0.62, 0.12, 0.34], [-0.62, 0.12, 0.34]]) { S.disc(0.07, sp + v, z + u, r, 12, LIME, CUT); S.disc(0.085, sp + v, z + u, r - 0.1, 12, 0x2c353b, M.GLASS); }
  S.box(0.09, sp - 0.02, z, 0.16, 0.16, w + 0.1, LIME, CUT, 'k'); S.box(0.2, sp + R + 0.28, z, 0.42, 0.62, 0.36, HOOD);
}

function middle(S: Shape, l: number, p: Place) {
  const w = l / 5; for (const j of [-2, -1, 0, 1, 2]) { const z = j * w; arch(S, z, 2.7); pair(S, 9.35, z, 2.5, 2.5, j + 3); pair(S, 5.15, z, j ? 2.9 : 2.5, 2.75, j + 9); if (j) low(S, z); }
  belt(S, 12.55, 0.18, l, 0.08); for (const s of [1, -1]) for (const e of [0.5, 1.5]) S.box(0.06, 11, s * w * e, 0.12, 4.2, 0.9, RED, B, 'k');
  // The name between two scrolls, the balcony on five brackets, the door below it.
  S.box(0.2, 8.62, 0, 0.42, 0.95, 5, LIME, CUT, 'k'); S.box(0.26, 9.15, 0, 0.56, 0.16, 5.3, LIME, CUT, 'k');
  p.board(4.7, 0.74, (c, W, H) => { box(c, 0, 0, W, H, '#c9bc9d'); write(c, 'AUGUSTUS BURLEY', W / 2, H * 0.52, W * 0.56, H * 0.46, '#5a4c38', { font: 'Georgia, serif', weight: 700 }); c.strokeStyle = '#7d6d53'; c.lineWidth = H * 0.05; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(W / 2 + s * W * (0.34 + i * 0.055), H * (0.5 + (i % 2 ? 0.1 : -0.08)), H * (0.24 - i * 0.045), 0, Math.PI * 1.7); c.stroke(); } }, 0.425, 8.64, 0, { on: true, px: 90 });
  const y = FOOT + 0.02; S.box(0.75, y, 0, 1.5, 0.28, 5.7, LIME, CUT); S.box(0.7, y - 0.24, 0, 1.3, 0.2, 5.4, LIME, CUT, 'k'); for (const z of [-2.3, -0.8, 0.8, 2.3]) for (const [d, h, v] of [[1.15, 0.42, 0.5], [0.8, 0.42, 0.85], [0.45, 0.4, 1.2]]) S.box(d / 2, y - v, z, d, h, 0.32, LIME, CUT, 'k');
  S.box(1.38, y + 0.95, 0, 0.26, 0.16, 5.7, LIME, CUT); for (const s of [1, -1]) S.box(0.72, y + 0.95, s * 2.72, 1.4, 0.16, 0.24, LIME, CUT); for (const z of [-2.7, 0, 2.7]) S.box(1.38, y + 0.55, z, 0.3, 0.86, 0.34, LIME, CUT, 'b');
  for (let i = 0; i < 12; i++) { const z = -2.32 + (i + (i > 5 ? 0.55 : -0.05)) * 0.4; S.quad([1.38, y + 0.14, z + 0.07], [1.38, y + 0.14, z - 0.07], [1.38, y + 0.9, z - 0.07], [1.38, y + 0.9, z + 0.07], LIME, CUT, true); S.disc(1.4, y + 0.52, z + 0.2, 0.17, 8, 0xb9ac8e, CUT); }
  win(S, 0.13, 0.35, 0, 2, 2.75, { cols: 2, rows: 3, frame: DOOR, sill: false, surround: 0.35, trim: LIME, lit: true }); S.box(0.7, 0.12, 0, 1.4, 0.3, 3.2, LIME, CUT, 'k'); p.bump(0, 1.5, -2.85, 2.85, FOOT - 1.4, FOOT + 1.05);
}

export function burley(k: Kit) {
  const { p } = house(k, { ring: RING, y: Y, h: TOP, wall: RED, side: RED, to: [[0, 1], [1, 0], [-1, 0], [0, -1]], parapet: 1.1, coping: LIME }, (S, l, i, q) => {
    wall(S, l);
    if (i === 3) middle(S, l, q);
    else if (i === 1 || i === 5) { const s = i === 1 ? 1 : -1, at = [s * (l / 2 - 1.7), s * (l / 2 - 5.6), s * (l / 2 - 10.6)]; at.forEach((z, j) => { if (j) { pair(S, 5.15, z, 3.1, 2.75, j + i); pair(S, 9.35, z, 2.9, 2.5, j * 2 + i); pair(S, 13.25, z, 2.9, 2.4, j * 3 + i); low(S, z); } else { for (const y of [5.3, 9.5, 13.4]) one(S, y, z, 1.1, 2.2, y + i); win(S, 0.13, 1.3, z, 0.9, 1.75, { cols: 1, rows: 2, frame: 0x2f2b28, trim: LIME }); } }); for (const f of [12.6]) belt(S, f, 0.18, l, 0.08); }
    else if (i === 0 || i === 6) { // beside the bay: two rows of small windows with brick lattice between them, blind panels on the other side
      const s = l / 2; for (const z of [s - 1.7, s - 4.2]) { one(S, 5.6, z, 1.05, 1.6, z); one(S, 9.6, z, 1.05, 1.9, z + 1); one(S, 13.7, z, 1.05, 1.8, z + 2); lattice(S, z, 12.05, 13.3); win(S, 0.13, 1.3, z, 0.85, 1.6, { cols: 1, rows: 2, frame: 0x2f2b28, trim: LIME, head: 0.3 }); }
      for (const z of [-s + 1.6, -s + 4]) { S.box(0.03, 12.6, z, 0.06, 6, 1.3, 0x8b3c2e, B, 'k'); lattice(S, z, 13.3, 15); S.box(0.05, 9.5, z, 0.12, 0.16, 1.5, LIME, CUT, 'k'); }
      for (const z of [s - 3, -s + 2.8]) S.box(0.12, 10.7, z + (z > 0 ? 0.05 : 0), 0.14, 12.4, 0.14, i ? 0x5c2f28 : COPPER, 0, 'k');
    } else if (l > 9) { const n = Math.round(l / 5.4); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; pair(S, 5.15, z, 2.7, 2.75, j); pair(S, 9.35, z, 2.7, 2.5, j + 7); pair(S, 13.25, z, 2.7, 2.4, j + 5); low(S, z); } }
    else if (l > 4) for (const y of [5.3, 9.5, 13.4]) one(S, y, 0, 1.2, 2.2, y);
  });
  // A brick stage over the middle of the front and the chimney behind it.
  const mid = mine(p, [[-1645, -2002.6], [-1644.9, -1998.1], [-1639.6, -1998.2], [-1639.7, -2002.7]]); each(p, mid, (S, l) => { S.quad([0, TOP - 1.2, l / 2], [0, TOP - 1.2, -l / 2], [0, TOP + 0.75, -l / 2], [0, TOP + 0.75, l / 2], RED, B); S.box(0, TOP + 0.8, 0, 0.3, 0.16, l + 0.3, LIME, CUT); }); flat(p.draw, mid, TOP + 0.75, 0x9d978b, CUT);
  { const [x, , z] = p.local(-1624.5, 0, -2024.5); p.box(x, TOP + 0.8, z, 1.7, 4.2, 1.7, RED, B, 'b'); p.draw.box(x, TOP + 2.8, z, 2.1, 0.35, 2.1, LIME, CUT); }
  for (const [bay, base, door] of BAYS) {
    const b = mine(p, base), q = mine(p, bay), T = FOOT + 0.95; p.block(b, -1, T); p.block(q, FOOT, TOP);
    each(p, b, (S, l, i) => { if (i === 3) return; S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, FOOT, -l / 2], [0, FOOT, l / 2], ROUGH, M.STONE); S.quad([-0.12, FOOT, l / 2], [-0.12, FOOT, -l / 2], [-0.12, T, -l / 2], [-0.12, T, l / 2], RED, B); S.box(0.1, FOOT, 0, 0.5, 0.36, l + 0.4, LIME, CUT, 'k'); S.box(-0.1, T, 0, 0.4, 0.14, l + 0.1, LIME, CUT); S.box(0.03, 0.35, 0, 0.24, 0.9, l + 0.2, LIME, M.STONE, 'k');
      if (i === door) { win(S, 0.04, 0.15, 0, 1.9, 3.3, { arch: true, cols: 2, rows: 3, frame: DOOR, trim: LIME, surround: 0.3, sill: false, lit: true }); S.quad([0.1, 0.15, 0.95], [0.1, 0.15, -0.95], [0.1, 1.15, -0.95], [0.1, 1.15, 0.95], DOOR); S.box(0.25, 3.75, 0, 0.4, 0.5, 0.34, LIME, CUT, 'k'); S.box(0.5, 0.04, 0, 1.1, 0.24, 2.8, LIME, CUT, 'k'); }
      else if (l > 8) for (const s of [1, -1]) win(S, 0.02, 1.4, s * 1.05, 1.25, 1.9, { cols: 1, rows: 2, frame: 0x2f2b28, trim: LIME, head: 0.3, bar: 0.16, lit: s > 0 }); });
    p.frame(); flat(p.draw, b, FOOT + 0.3, 0x9d978b, CUT);
    each(p, q, (S, l, i) => { if (i === 3) return; S.quad([0, FOOT, l / 2], [0, FOOT, -l / 2], [0, TOP + 0.5, -l / 2], [0, TOP + 0.5, l / 2], RED, B); const w = Math.min(1.3, l - 1); one(S, 5.6, 0, w, 2.4, i + 1); one(S, 10, 0, w, 2.5, i + 4); for (const y of [5.25, 8.45, 9.65, 12.85]) belt(S, y, 0.28, l + 0.1, 0.1);
      S.disc(0.05, 14.9, 0, 0.82, 18, LIME, CUT); S.disc(0.07, 14.9, 0, 0.58, 18, 0x2c353b, M.GLASS); S.box(0.08, 14.9, 0, 0.03, 0.05, 1.16, FRAME, 0, 'k'); S.box(0.08, 14.9, 0, 0.03, 1.16, 0.05, FRAME, 0, 'k'); belt(S, 16.1, 0.2, l + 0.1, 0.08);
      cornice(S, 0, EAVES, 0, l, 0.95, 1.05, COPPER, { step: 1.1, ends: 0.4 }); S.box(0, TOP + 0.55, 0, 0.3, 0.14, l + 0.15, LIME, CUT); });
    p.frame(); flat(p.draw, q, TOP + 0.45, 0x9d978b, CUT);
  }
  p.frame(); garden(k); shelter(k);
}
/** Bricks set as a lattice, light and dark. */
function lattice(S: Shape, z: number, y0: number, y1: number) { const n = Math.round((y1 - y0) / 0.3); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) S.quad([0.075, y0 + i * 0.3, z - 0.52 + j * 0.27 + 0.26], [0.075, y0 + i * 0.3, z - 0.52 + j * 0.27], [0.075, y0 + i * 0.3 + 0.2, z - 0.52 + j * 0.27], [0.075, y0 + i * 0.3 + 0.2, z - 0.52 + j * 0.27 + 0.26], 0x5f2a22); }

/** The strip toward Barry Avenue: an iron fence with openings at the doors, shrubs, and the sign on its red post at the corner of the parking lot. */
function garden(k: Kit) {
  const p = k.at(-1642, -1995.1), S = p.draw, at = (x: number): XZ => [x + 1642, 0.0215 * -(x + 1642)];
  const w = (x: number): XZ => [x, -1995.1 - 0.0215 * (x + 1642)]; ironFence(k, [w(-1669.5), w(-1606), [-1606.1, -2002.2]], { h: 1.25, gates: [w(-1642), w(-1615.3)], gap: 4.4 }); p.frame(); // the fence has a place of its own, and only one place draws at a time
  for (let i = 0; i < 22; i++) { const x = -1668 + i * 2.5; if (Math.abs(x + 1642) < 3.4 || Math.abs(x + 1615.3) < 2.4) continue; const [u, v] = at(x), y = p.under(u, v - 1.3), r = 0.55 + rnd(i) * 0.35; S.ball(u, y + 0.2, v - 1.3, r, 0.55 + rnd(i + 9) * 0.6, r, 6, i % 3 ? 0x4c7a3a : 0x5d8a45, M.FOLIAGE); }
  S.quad(...([[-1613, -1996.2], [-1606.8, -1996.4], [-1606.8, -2001.4], [-1613, -2001.2]].map(([X, Z]) => { const u = X + 1642, v = Z + 1995.1; return [u, p.under(u, v) + 0.03, v]; }).reverse() as [number[], number[], number[], number[]]), 0x5b4636, CUT, true); for (const [X, Z, r] of [[-1611.6, -1997.4, 0.75], [-1607.8, -1997.6, 0.6], [-1611.9, -2000, 0.6], [-1607.9, -2000.2, 0.8], [-1610, -2000.6, 0.5]]) { const u = X + 1642, v = Z + 1995.1; S.ball(u, p.under(u, v) + 0.25, v, r, r * 0.95, r, 6, 0x4c7a3a, M.FOLIAGE); }
  const [x, z] = at(-1609.6), y = p.under(x, z - 2); p.box(x, y + 1.5, z - 2, 0.42, 3.2, 0.5, 0x8e1f28); S.box(x, y + 3.7, z - 2, 0.42, 1.55, 3, 0x8e1f28);
  const sign = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#8e1f28'); write(c, 'BURLEY', W / 2, H * 0.2, W * 0.86, H * 0.3, '#f4c431', { weight: 900, font: 'Georgia, serif' }); write(c, 'ELEMENTARY SCHOOL', W / 2, H * 0.44, W * 0.86, H * 0.13, '#f4c431', { weight: 800 }); box(c, W * 0.2, H * 0.55, W * 0.75, H * 0.37, '#eceae2'); for (let i = 1; i < 4; i++) box(c, W * 0.2, H * (0.55 + i * 0.0925), W * 0.75, 1.5, '#b9b6ab'); box(c, W * 0.05, H * 0.55, W * 0.12, H * 0.37, '#2c5fa8'); box(c, W * 0.085, H * 0.62, W * 0.05, H * 0.22, '#f4c431'); };
  p.board(2.84, 1.42, sign, x + 0.23, y + 3.7, z - 2, { key: 'burley' }); p.board(2.84, 1.42, sign, x - 0.23, y + 3.7, z - 2, { a: Math.PI, key: 'burley' });
}
/** The shelter of 1916 in the yard: brick, open toward the school, under a wide hipped roof. */
function shelter(k: Kit) {
  const p = k.at(-1644, -2070, 0.02), S = p.draw, w = 14.2, d = 4.1; p.box(0, 1.5, 0, w * 2 - 1.6, 3.1, d * 2 - 1.6, 0x8b4638, B, 'tb'); S.box(0, 0.2, 0, w * 2 - 1.4, 0.6, d * 2 - 1.4, LIME, CUT, 'b');
  roofed(p, [-w, 0], [w, 0], d, 3, 5, 0x9a4a38, M.SHINGLE, { hipA: d, hipB: d, over: 0.5 }); S.quad([-w, 3, -d], [w, 3, -d], [w, 3, d], [-w, 3, d], 0xcfc6b2);
  for (const s of [1, -1]) { p.frame(0, 0, s * (d - 0.8), (-s * Math.PI) / 2); for (const z of [-11, -7.5, -4, 4, 7.5, 11]) win(S, 0.02, 1.1, z, 1.3, 1.4, { cols: 2, rows: 2, trim: LIME, frame: 0x34302c }); win(S, 0.03, 0.1, 0, 1.8, 2.4, { cols: 2, rows: 2, frame: 0x37573f, sill: false, trim: LIME, surround: 0.2 }); p.frame(); }
}
