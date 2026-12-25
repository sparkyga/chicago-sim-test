import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { pave, Q } from './arches';
import { floods } from './floods';
import { box, railing, SANS, SERIF, write, type Draw, type Kit, type Place } from './kit';
import { face, glazed, hole, pierced, type Face, type Hole } from './openings';
import { flat, walls, type XZ } from './roofs';

const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, BRONZE = 0x26292c, LAMP = 0xffe9c4;

/** A side that faces the neighbours, which no photo shows: the brick of the front with a plain window every few metres. */
export function plain(p: Place, a: XZ, b: XZ, y1: number, rows: [y: number, h: number][], step: number, w: number, c: number, side: number, o: { frame?: number; sill?: number; y0?: number; glass?: number } = {}) {
  const f = face(p, a, b), S = f.go(), n = Math.max(1, Math.floor(f.l / step)), H = rows.flatMap(([y, h]) => Array.from({ length: n }, (_, i) => hole(f.h - (f.l * (i + 0.5)) / n, w, y, y + h, 0.2))), { frame = BRONZE, sill, y0 = -0.6, glass = 0x3a4752 } = o;
  pierced(S, 0, -f.h, f.h, y0, y1, H, c, B, { side }); H.forEach((h, i) => { glazed(S, 0, h, { frame, glass, cols: [0.5], on: i % 6 === 2, blind: i % 4 === 1 ? 0.35 : 0 }); if (sill !== undefined) S.box(0.03, h.y0 - 0.06, (h.z0 + h.z1) / 2, 0.14, 0.12, w + 0.16, sill, 0, 'k'); });
  return f;
}

/** The flag of the country on a still day: it hangs down beside the pole in folds. */
const flag: Draw = (c, w, h) => {
  c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.5, h * 0.1); c.quadraticCurveTo(w * 0.95, h * 0.55, w * 0.78, h * 0.96); c.lineTo(w * 0.42, h); c.lineTo(w * 0.16, h * 0.86); c.lineTo(0, h * 0.62); c.closePath(); c.clip();
  box(c, 0, 0, w, h, '#e9e4d8'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e9e4d8' : '#a8232f'; c.beginPath(); c.moveTo(w * (0.02 + i * 0.17), 0); c.lineTo(w * (0.19 + i * 0.17), 0); c.lineTo(w * (0.24 + i * 0.16), h); c.lineTo(w * (0.08 + i * 0.16), h); c.closePath(); c.fill(); }
  c.fillStyle = '#28345f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.62, 0); c.lineTo(w * 0.62, h * 0.34); c.lineTo(0, h * 0.42); c.closePath(); c.fill(); c.fillStyle = '#e9e4d8'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(w * (0.08 + (i % 4) * 0.14), h * (0.09 + Math.floor(i / 4) * 0.075), w * 0.022, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(20,16,24,.28)'; for (const x of [0.2, 0.46, 0.72]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * (x + 0.07), 0); c.lineTo(w * (x + 0.05), h); c.lineTo(w * (x - 0.02), h); c.closePath(); c.fill(); }
};

// ------------------------------------------------------- upper school ----
/** The Upper School of 1969 on the corner of North Boulevard and Clark Street: dark brick with rows of slots and an overhang two metres deep, a glass storey of 2007 on top, a glazed corner under a white canopy. Measured from photos of 2013 and 2026; the south and east sides follow its rules. */
export function upperSchool(k: Kit) {
  const p = k.at(1554, 1026, 0, 6.62), D = p.draw, brick = 0xad7460, side = 0x8a5a4a, sill = 0xa59a8c, T = 0.55, TOP = 17.4, ROOF = 20.45, glass = 0x3e5060;
  /** From the corner of the two streets: `e` metres along North Boulevard, `s` metres back from it. */
  const u = (e: number, s: number): XZ => [1535.6 + e * 0.99987 + s * 0.016 - 1554, 994.4 - e * 0.016 + s * 0.99987 - 1026];

  /** Four rows of openings above each other: wide windows between brick piers, seven slots, windows in pairs. */
  const rows = (f: Face, z0: number, z1: number, mids: number[], wins: number[], more: Hole[] = [], n = 0) => {
    const W = 5.26, slots = mids.flatMap((m) => Array.from({ length: 7 }, (_, i) => hole(m + 2.43 - i * 0.81, 0.41, 5.95, 8.65, 0.42))), wide = mids.map((m) => hole(m, W, -0.6, 5, 0.5)), high = wins.map((m) => hole(m, 2.3, 9.55, 12.2, 0.36)), S = f.go();
    pierced(S, 0, z0, z1, -0.6, TOP, [...wide, ...slots, ...high, ...more], brick, B, { side });
    mids.forEach((m, i) => {
      S.quad([-0.3, -0.6, m + W / 2], [-0.3, -0.6, m - W / 2], [-0.3, 3, m - W / 2], [-0.3, 3, m + W / 2], brick, B); S.box(-0.4, 3.02, m, 0.26, 0.08, W, sill, 0, 'klr');
      glazed(S, 0, hole(m, W, 3.05, 5, 0.5), { cols: [0.44, 0.58], frame: BRONZE, glass, on: (i + n) % 4 === 1, blind: (i + n) % 3 === 0 ? 0.3 : 0 });
    });
    slots.forEach((h, i) => glazed(S, 0, h, { frame: BRONZE, glass, t: 0.045, rows: i % 4 === 1 ? [0.3] : [], on: Math.floor(i / 7) % 3 === n % 3 }));
    high.forEach((h, i) => { glazed(S, 0, h, { frame: BRONZE, glass: 0x51646f, cols: [1 / 3, 2 / 3], hopper: true, blind: i % 2 ? 0.2 : 0.32, on: (i + n) % 5 === 2 }); S.box(-0.05, 9.52, (h.z0 + h.z1) / 2, 0.16, 0.06, 2.34, sill, 0, 'k'); });
  };
  /** The overhang: a brick box with slanting ends under a lean-to of old metal. On the wall it runs from a0 to b0, at its front from a1 to b1. */
  const jut = (f: Face, a0: number, b0: number, a1: number, b1: number) => {
    const S = f.go(), X = 2.05, lo = 12.8, hi = 14.7, up = 16.65; S.quad([X, lo, a1], [X, lo, b1], [X, hi, b1], [X, hi, a1], brick, B); S.quad([0, lo, a0], [X, lo, a1], [X, hi, a1], [0, up, a0], brick, B); S.quad([X, lo, b1], [0, lo, b0], [0, up, b0], [X, hi, b1], brick, B);
    S.quad([0, lo, b0], [X, lo, b1], [X, lo, a1], [0, lo, a0], 0xb9ad98, CUT); const n = Math.round((a1 - b1) / 2.4); for (let i = 1; i < n; i++) S.box(X / 2, lo - 0.01, b1 + ((a1 - b1) * i) / n, X - 0.1, 0.02, 0.05, 0x8d8474, 0, 'tfk');
    S.quad([X + 0.1, hi + 0.04, a1], [X + 0.1, hi + 0.04, b1], [0, up + 0.05, b0], [0, up + 0.05, a0], 0x7f7a70, 0, true); S.box(X + 0.06, hi - 0.02, (a1 + b1) / 2, 0.1, 0.09, a1 - b1 + 0.1, 0xd8d5cb, 0, 'k'); S.box(X + 0.08, hi + 0.06, (a1 + b1) / 2, 0.1, 0.08, a1 - b1 + 0.1, 0x3b3d3c, 0, 'k');
    const m = Math.round((a0 - b0) / 0.55); for (let i = 0; i <= m; i++) { const q = i / m; const u0 = a1 + (b1 - a1) * q, u1 = a0 + (b0 - a0) * q; S.quad([X + 0.12, hi + 0.07, u0 + 0.03], [X + 0.12, hi + 0.07, u0 - 0.03], [0.02, up + 0.08, u1 - 0.03], [0.02, up + 0.08, u1 + 0.03], 0x67635b); } S.box(0.05, up + 0.06, (a0 + b0) / 2, 0.12, 0.1, a0 - b0, 0x9c988c, 0, 'k');
    f.block(0, X, b1, a1, lo, up - 0.8);
  };
  /** The glass storey: wide panes between narrow ones, under a row of darker glass. */
  const crown = (a: XZ, b: XZ, n = 0) => {
    const f = face(p, a, b), S = f.go(), m = Math.max(1, Math.round(f.l / 6)), w = f.l / m, y0 = TOP - 0.05, y1 = 19.5, short = f.l < 3.5;
    for (let i = 0; i < m; i++) {
      const z = f.h - i * w; S.quad([0, y0, z], [0, y0, z - w], [0, y1, z - w], [0, y1, z], 0x4f6c86, (i + n) % 4 === 1 ? M.WINDOW : M.GLASS); S.quad([0, y1, z], [0, y1, z - w], [0, ROOF, z - w], [0, ROOF, z], 0x343f47, M.GLASS);
      for (const q of short ? [0.33, 0.67] : [0.16, 0.5, 0.84]) S.box(-0.02, (y0 + y1) / 2, z - w * q, 0.1, y1 - y0, 0.07, BRONZE, 0, 'ktblr'); for (let j = 1; j < (short ? 3 : 6); j++) S.box(-0.01, (y1 + ROOF) / 2, z - (w * j) / (short ? 3 : 6), 0.08, ROOF - y1, 0.06, BRONZE, 0, 'ktblr');
      if (!short) for (const q of [0.08, 0.92]) S.box(-0.01, y0 + 0.62, z - w * q, 0.08, 0.07, w * 0.16, BRONZE, 0, 'ktblr'); S.box(0.05, (y0 + ROOF) / 2, z, 0.14, ROOF - y0, 0.18, BRONZE, 0, 'ktb');
    }
    S.box(0.05, (y0 + ROOF) / 2, -f.h, 0.14, ROOF - y0, 0.18, BRONZE, 0, 'ktb'); for (const [y, t] of [[y0 + 0.05, 0.12], [y1, 0.1], [ROOF - 0.02, 0.2]]) S.box(0.05, y, 0, 0.14, t, f.l + 0.1, BRONZE, 0, 'klr');
  };

  // The front on the boulevard. Its corner block stands half a metre forward, and one column of windows turns from one plane to the other.
  const n = face(p, u(37.5, 0.3), u(9.36, 0.3)), E = (e: number) => e - 23.43;
  rows(n, -n.h, n.h, [30.73, 24.74, 18.84, 12.89].map(E), [29.11, 26.08, 17.27, 14.28].map(E)); jut(n, E(33.06), E(10.29), E(32.13), E(11.52));
  { const S = n.go(), a = E(33.03); S.quad([0, TOP, n.h], [0, TOP, a], [0, 19.45, a], [0, 19.45, n.h], brick, B); S.quad([0, TOP, a], [-0.6, TOP, a], [-0.6, 19.45, a], [0, 19.45, a], side, B); S.box(-4, 19.47, (n.h + a) / 2, 8.1, 0.1, n.h - a, 0x8f8d86); S.quad([0, -0.6, -n.h], [-0.9, -0.6, -n.h], [-0.9, 5, -n.h], [0, 5, -n.h], side, B); }
  const bend = face(p, u(9.19, 0.45), u(6.69, -0.16)), three = [[5.85, 8.15], [9.45, 11.8], [13.05, 15.4]].map(([a, b]) => hole(0, 2.34, a, b, 0.22));
  { const S = bend.go(); pierced(S, 0, -bend.h, bend.h, 5, TOP, three, brick, B, { side }); three.forEach((h, i) => glazed(S, 0, h, { frame: BRONZE, glass: 0x5b7080, cols: [1 / 3, 2 / 3], hopper: true, blind: 0.2, on: i === 1 })); D.quad([0, 5, bend.h + 0.24], [0, 5, bend.h], [0, TOP, bend.h], [0, TOP, bend.h + 0.24], side, B); }
  const c = face(p, u(6.69, -0.16), u(0, -0.16)), C = (e: number) => e - 3.345, w = face(p, u(0, -0.16), u(0, 58.5)), W = (b: number) => w.h - b;
  c.go(); D.quad([0, 5, c.h], [0, 5, -c.h], [0, TOP, -c.h], [0, TOP, c.h], brick, B);

  // Clark Street: three arches of glass under two groups of slots, then a second stretch like the front.
  const base = [[0.85, 5.35], [6.2, 11.6], [12.4, 17.8]].map(([a, b]): Hole => ({ z0: W(b), z1: W(a), y0: T + 0.35, y1: 5, deep: 0.55 })), over = [8.9, 15.1].flatMap((m) => Array.from({ length: 7 }, (_, i) => hole(W(m - 2.43 + i * 0.81), 0.41, 5.95, 8.65, 0.42))), tall = [7.7, 18.4].flatMap((m) => [hole(W(m), 2.2, 9.45, 11.8, 0.36), hole(W(m), 2.2, 13.05, 15.4, 0.36)]), slit = hole(W(25), 0.9, 5.95, 11.8, 0.6), far = [29.6, 35.6, 41.6, 47.6, 53.6];
  rows(w, -w.h, w.h, far.map(W), [30.6, 33.6, 42.6, 45.6, 52].map(W), [...base, ...over, ...tall, slit], 1); jut(w, W(31), W(56.6), W(32.2), W(55.4));
  { const S = w.go(); base.forEach((h, i) => { glazed(S, 0, h, { frame: BRONZE, glass: 0x2b343b, cols: [0.33, 0.67], rows: [0.52], on: i < 2 }); S.box(0.04, T + 0.28, (h.z0 + h.z1) / 2, 0.3, 0.14, h.z1 - h.z0 + 0.1, sill, CUT, 'k'); }); over.forEach((h, i) => glazed(S, 0, h, { frame: BRONZE, glass, t: 0.045, on: i > 9 })); tall.forEach((h, i) => glazed(S, 0, h, { frame: BRONZE, glass: 0x51646f, cols: [1 / 3, 2 / 3], hopper: true, blind: 0.25, on: i === 2 })); glazed(S, 0, slit, { frame: BRONZE, glass, rows: [0.25, 0.5, 0.75] }); }
  w.board(3.1, 0.36, (g, x, y) => { box(g, 0, 0, x, y, '#cfc8b6'); write(g, 'LATIN SCHOOL OF CHICAGO', x / 2, y / 2, x * 0.9, y * 0.5, '#5d574c', { font: SERIF, weight: 700 }); }, 0.05, 2.5, W(21.6));

  // Under the corner: two brick piers, glass between them, a soffit with lamps.
  c.go(); for (const [a, b] of [[5.87, 6.75], [0, 0.82]]) { D.box(-0.42, 2.2, C((a + b) / 2), 0.84, 5.6, b - a, brick, B, 'tb'); c.block(-0.84, 0, C(a), C(b), -0.6, 5); } D.box(-0.5, 5.02, C(4.7), 1.1, 0.06, 9.4, 0xc4bfb2, 0, 't');
  { const X = -0.55, dark = 0x222a30, door = (z: number, wd: number) => { D.box(X + 0.05, T + 1.1, z, 0.08, 2.2, wd, 0x3a3f43, G, 'kb'); D.box(X + 0.1, T + 1.15, z, 0.02, 1.8, wd - 0.3, 0x35434d, M.WINDOW, 'k'); D.box(X + 0.13, T + 1.05, z + wd * 0.36, 0.05, 0.4, 0.04, 0xb9bdbd, G); };
    glazed(D, 0, { z0: C(6.75), z1: C(9.2), y0: T, y1: 5, deep: 0.55 }, { frame: BRONZE, glass: dark, on: true, rows: [0.52], cols: [0.5] }); door(C(8.55), 1.1); door(C(7.4), 1.1);
    glazed(D, 0, { z0: C(0.82), z1: C(5.87), y0: T, y1: 5, deep: 0.55 }, { frame: BRONZE, glass: dark, on: true, rows: [0.52], cols: [0.22, 0.42, 0.63, 0.82] }); door(C(5.3), 1.05); }
  // White canopy with the name, and the name again in silver letters above it.
  D.box(0.75, 5.24, C(5), 1.5, 0.56, 9.7, 0xe4e6e3, 0); D.box(0.75, 4.95, C(5), 1.38, 0.02, 9.5, 0xcfd0cb, 0, 't'); for (const e of [1.4, 3.4, 5.2, 7.4, 8.8]) D.box(0.8, 4.94, C(e), 0.24, 0.02, 0.24, LAMP, M.LAMP, 't'); c.block(0, 1.5, C(0.15), C(9.85), 4.95, 5.52);
  c.board(9.7, 0.56, (g, x, y) => { box(g, 0, 0, x, y, '#e4e6e3'); const o = { font: SERIF, weight: 700 }; for (const q of [0.2, 0.735]) box(g, x * q, 0, 2, y, '#b9bcb8'); write(g, 'FIDELITAS', x * 0.1, y * 0.5, x * 0.17, y * 0.42, '#a3a6a3', o); write(g, 'LATIN SCHOOL OF CHICAGO', x * 0.467, y * 0.5, x * 0.47, y * 0.42, '#8f9390', o); write(g, 'EST. 1888', x * 0.865, y * 0.5, x * 0.17, y * 0.42, '#a3a6a3', o); }, 1.53, 5.24, C(5));
  const letters = (col: string): Draw => (g, x, y) => { g.clearRect(0, 0, x, y); write(g, 'LATIN', x / 2, y * 0.38, x * 0.98, y * 0.72, col, { font: SERIF, weight: 400 }); write(g, 'SCHOOL of CHICAGO', x / 2, y * 0.9, x * 0.98, y * 0.17, col, { font: SERIF, weight: 700 }); };
  c.board(4.95, 2.05, letters('#4a3a34'), 0.05, 7.47, C(3.32), { cut: true, key: 'latin-shadow' }); c.board(4.95, 2.05, letters('#dfe2e3'), 0.13, 7.5, C(3.35), { cut: true });

  // A terrace four steps up, a ramp with a black railing along the wall, a flag.
  const [tx0, tz0] = u(-0.75, 0.6), [tx1, tz1] = u(11, -2.3); p.frame(); p.floor(tx0, tz1, tx1, tz0, T, 0xbdb5a5, CUT, 1.1); p.stairs(...((q: XZ, r: XZ): [number, number, number, number, number, number] => [q[0], 0, q[1], r[0], T, r[1]])(u(5.1, -3.7), u(5.1, -2.3)), 11.6, 0xc5bdad, CUT);
  for (const e of [11.03, -0.78]) { c.go(); D.box(1.5, T - 0.35, C(e), 4.1, 0.7, 0.06, 0xb0a898, CUT); } for (const e of [8.1, -0.55]) { c.go(); D.tube([[3.6, 0.02, C(e)], [3.6, 0.95, C(e)], [2.3, 1.5, C(e)], [2.3, T, C(e)]], [0.03, 0.03, 0.03, 0.03], 5, 0x2a2c2e); }
  { const [ax, az] = u(20.4, -1.1), [bx, bz] = u(11, -1.1); p.frame(); p.stairs(ax, 0.02, az, bx, T, bz, 1.7, 0xbdb5a5, CUT); railing(p, [u(20.6, -2.0), u(11.1, -2.0)], 1.35, 0x1f2123); }
  c.go(); D.ball(1.0, 0.55, C(-1.7), 0.85, 0.75, 0.8, 9, 0x4f7a37, M.FOLIAGE); D.ball(0.8, 0.45, C(-2.9), 0.7, 0.6, 0.7, 8, 0x5a8540, M.FOLIAGE);
  { const [x, z] = u(15.9, -3.4), y = p.under(x, z); p.frame(); D.cyl(x, z, y, y + 10, 0.075, 0.045, 8, 0x74706a, G); D.ball(x, y + 10.05, z, 0.1, 0.1, 0.1, 6, 0xc9a94a, G); D.cyl(x, z, y, y + 0.16, 0.24, 0.2, 10, 0xa8a294, CUT); p.post(x, z, 0.12, y, y + 10); p.board(1.05, 2.3, flag, x + 0.55, y + 8.7, z, { a: Q, both: true, cut: true, px: 60 }); }
  // Mailbox at the curb, as in the photo of 2026.
  { const [x, z] = u(4.6, -6.6), y = p.under(x, z); p.frame(x, y, z, Q); D.box(0, 0.62, 0, 0.5, 0.86, 0.52, 0x2c5597, G, 'b'); D.tube([[-0.25, 1.05, 0], [0.25, 1.05, 0]], [0.26, 0.26], 12, 0x2c5597, G); for (const a of [0.18, -0.18]) for (const b of [0.2, -0.2]) D.box(a, 0.1, b, 0.06, 0.24, 0.06, 0x24487f); D.box(0.255, 1.0, 0, 0.02, 0.05, 0.4, 0x1c3868); p.bump(-0.25, 0.25, -0.26, 0.26, 0, 1.3); }

  // The sides towards the neighbours, the roof with its hall, and what is solid.
  plain(p, u(0, 58.5), u(2.7, 58.5), TOP, [], 9, 1, brick, side); plain(p, u(2.7, 58.5), u(2.7, 64.5), TOP, [[5.95, 2.6], [9.5, 2.6], [13, 2.4]], 6, 2.3, brick, side); plain(p, u(2.7, 64.5), u(42.5, 64.5), TOP, [[4.6, 1.9], [9.5, 2.6], [13, 2.4]], 4.4, 2.3, brick, side, { sill }); plain(p, u(42.5, 64.5), u(42.5, 8.8), TOP, [[2.6, 2.2], [9.5, 2.6], [13, 2.4]], 5.4, 2.3, brick, side, { sill }); plain(p, u(42.5, 8.8), u(37.5, 8.8), TOP, [], 9, 1, brick, side); plain(p, u(37.5, 8.8), u(37.5, 0.3), 19.45, [[9.5, 2.6]], 8, 2.3, brick, side);
  crown(u(33.03, 0.55), u(9.36, 0.55)); crown(u(9.36, 0.55), u(6.6, 0.05), 2); crown(u(6.6, 0.05), u(0.22, 0.05), 1); crown(u(0.22, 0.05), u(0.22, 58.3), 3); crown(u(2.9, 64.3), u(42.3, 64.3)); crown(u(42.3, 64.3), u(42.3, 8.9), 1); crown(u(42.3, 8.9), u(33.1, 8.9)); crown(u(0.22, 58.3), u(2.9, 58.3)); crown(u(2.9, 58.3), u(2.9, 64.3), 2);
  p.frame(); const top = [u(33.03, 0.5), u(9.36, 0.5), u(6.6, 0), u(0.2, 0), u(0.2, 58.4), u(2.9, 58.4), u(2.9, 64.4), u(42.4, 64.4), u(42.4, 8.8), u(33.03, 8.8)]; flat(D, top, ROOF + 0.06, 0x97948b); const hall = [u(30.4, 9), u(4.2, 9), u(4.2, 46.7), u(30.4, 46.7)]; walls(D, hall, ROOF, 25.3, 0x7f8a93, M.CORRUGATED); flat(D, hall, 25.3, 0x8b8a84); D.box((hall[0][0] + hall[1][0]) / 2, 25.36, hall[0][1], 26.4, 0.12, 0.2, 0x6f7a83);
  p.block([u(37.5, 0.3), u(9.36, 0.3), u(9.36, 0.45), u(0, 0.45), u(0, 58.5), u(2.7, 58.5), u(2.7, 64.5), u(42.5, 64.5), u(42.5, 8.8), u(37.5, 8.8)], -0.6, 5); p.block([u(37.5, 0.3), u(9.36, 0.3), u(6.69, -0.16), u(0, -0.16), u(0, 58.5), u(2.7, 58.5), u(2.7, 64.5), u(42.5, 64.5), u(42.5, 8.8), u(37.5, 8.8)], 5, ROOF + 0.06); p.block(hall, ROOF, 25.35);
  // Solar panels in rows that lean to the south, and a small wind wheel with upright blades.
  for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const [x, z] = u(6 + i * 1.72, 3.2 + j * 2); D.quad([x - 0.8, ROOF + 0.3, z + 0.7], [x + 0.8, ROOF + 0.3, z + 0.7], [x + 0.8, ROOF + 0.85, z - 0.4], [x - 0.8, ROOF + 0.85, z - 0.4], 0x1d2740, G, true); D.quad([x - 0.76, ROOF + 0.325, z + 0.66], [x + 0.76, ROOF + 0.325, z + 0.66], [x + 0.76, ROOF + 0.35, z + 0.61], [x - 0.76, ROOF + 0.35, z + 0.61], 0xb9c0c4); D.quad([x - 0.02, ROOF + 0.32, z + 0.68], [x + 0.02, ROOF + 0.32, z + 0.68], [x + 0.02, ROOF + 0.87, z - 0.42], [x - 0.02, ROOF + 0.87, z - 0.42], 0x9aa4ab); }
  { const [x, z] = u(35, 12), wheel = new Shape(); D.cyl(x, z, ROOF, ROOF + 4.4, 0.09, 0.07, 8, 0xc9ccca, G); p.post(x, z, 0.5, ROOF, ROOF + 4.4); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.2832, X = Math.cos(a), Z = Math.sin(a); wheel.at(X * 1.15, 0, Z * 1.15, -a); wheel.box(0, 2.9, 0, 0.07, 2.6, 0.34, 0xf0f1ee, G); wheel.at(0, 0, 0); for (const y of [2.1, 3.7]) wheel.beam([0, y, 0], [X * 1.15, y, Z * 1.15], 0.05, 0x9fd0c8); }
    const m = solid(wheel), [X, , Z] = p.world(x, 0, z); m.position.set(X - k.x, p.y + ROOF - k.y, Z - k.z); k.extra.push(m); k.each.push((dt, d) => { m.visible = d < 260; if (m.visible) m.rotation.y += dt * 1.7; }); }
  floods(k, p, [c.pool(0.2, 7.5, C(3.35), 6.2, 4.6, { c: 0x5c5246, round: true }), ...[2.2, 6.3].map((e) => c.pool(0.04, 2.7, C(e), 2.6, 4.6, { c: 0x4a3c28 })), ...[8.9, 15.1].map((b) => w.pool(0.06, 2.9, W(b), 3.6, 4.6, { c: 0x40331f }))]);
  p.frame(); const P = (e: number, s: number): XZ => { const [x, z] = u(e, s), [X, , Z] = p.world(x, 0, z); return [X, Z]; }; pave(k, [P(38, 0.28), P(11.05, 0.28), P(11.05, -7.2), P(38, -7.2)], 0xcdbfa2);
}

// ------------------------------------------------------ middle school ----
/** Shelf of white slats that keeps the sun off a window, `w` wide, its lower edge at y. It starts a little to the reader's left of the window and ends with it. */
function shelf(D: Shape, z1: number, z0: number, y: number) { const w = z1 - z0; for (let i = 0; i < 4; i++) D.box(0.14 + i * 0.21, y + 0.05 + i * 0.035, (z0 + z1) / 2, 0.15, 0.04, w, i === 3 ? 0xf0eee4 : 0xdfdccd, 0, 'klr'); for (let i = 0; i < 3; i++) D.beam([0, y - 0.02, z0 + 0.12 + ((w - 0.24) * i) / 2], [0.88, y + 0.13, z0 + 0.12 + ((w - 0.24) * i) / 2], 0.05, 0x7d6a55); }

/** The Middle School of 2007 on North Boulevard and Dearborn: tan brick on a stone foot, three bays with sun shelves over a raised terrace, small glass blocks in the joints between them. Both street fronts are measured from a photo of that year. */
export function middleSchool(k: Kit) {
  const p = k.at(1606, 1011, 0, 6.6), D = p.draw, tan = 0xcfa478, side = 0xae8a64, stone = 0xd9ceb4, pale = 0xe4dcc6, alu = 0xc4bba3, glass = 0x232c32, T = 1.25, TOP = 20.2, CAP = 20.5;
  /** From the corner next to the Upper School: `e` metres along North Boulevard, `s` metres back from it. */
  const v = (e: number, s: number): XZ => [1585.6 + e * 0.99978 + s * 0.0209 - 1606, 988.75 - e * 0.0209 + s * 0.99978 - 1011], K = 0.9645;
  /** Stone foot, string course and coping along a stretch of wall from z0 to z1 at x; `cap` is the top. */
  const trim = (S: Shape, x: number, z0: number, z1: number, cap = CAP, string = 15.66) => { const m = (z0 + z1) / 2, l = z1 - z0; S.box(x + 0.05, cap - 0.14, m, 0.34, 0.32, l + 0.1, pale, 0, ''); if (string) S.box(x + 0.05, string - 0.12, m, 0.1, 0.24, l + 0.04, pale, 0, 'k'); };
  /** A window with one wide and one narrow pane, or a wide one between two narrow ones; `left` puts the narrow one to the reader's left. */
  const pane = (S: Shape, x: number, h: Hole, left: boolean, on = false) => { const w = h.z1 - h.z0; glazed(S, x, h, { frame: alu, glass, t: 0.09, on, cols: w > 2.6 ? [0.2, 0.78] : [left ? 0.34 : 0.66] }); };

  // Dearborn. `U` turns metres from the south end into a place on the wall.
  const f = face(p, v(40, 45), v(40, 1.5)), U = (m: number) => f.h - m * K, span = (a: number, b: number, y0: number, y1: number): Hole => ({ z0: U(b), z1: U(a), y0, y1, deep: 0.24 });
  const BAYS: { a: number; b: number; low: XZ[]; top: XZ[]; foot: XZ[] }[] = [
    { a: 0, b: 10.07, low: [[0.88, 3.09], [4, 6.16], [7.05, 9.26]], top: [[0.95, 4.5], [5.7, 9.2]], foot: [[1.7, 8.4]] }, { a: 12.84, b: 32.12, low: [[13.66, 15.81], [16.6, 18.84], [19.6, 21.82], [23.15, 25.33], [26.14, 28.34], [29.13, 31.36]], top: [[13.66, 17.25], [18.25, 21.82], [23.15, 26.75], [27.75, 31.36]], foot: [[14.46, 21.06], [23.9, 30.5]] },
    { a: 34.94, b: 45.1, low: [[35.76, 38.03], [38.9, 41.16], [42.07, 44.33]], top: [[35.76, 39.45], [40.6, 44.3]], foot: [[36.7, 43.3]] }];
  BAYS.forEach(({ a, b, low, top, foot }, i) => {
    const S = f.go(), z0 = U(b), z1 = U(a), H = [...low.flatMap(([q, r]) => [span(q, r, 7.2, 9.45), span(q, r, 11.5, 13.75)]), ...top.map(([q, r]) => span(q, r, 15.66, 17.97))], F = foot.map(([q, r]) => span(q, r, T, 4.7));
    pierced(S, 0, z0, z1, 4.94, TOP, H, tan, B, { side: stone, sideCode: 0 }); pierced(S, 0.03, z0, z1, T - 0.4, 4.94, F, stone, CUT, { side: pale, sideCode: 0 }); trim(S, 0, z0, z1);
    H.forEach((h, j) => { pane(S, 0, h, (h.z0 + h.z1) / 2 < 0, (i + j) % 5 === 1); const m = (h.z0 + h.z1) / 2, w = h.z1 - h.z0; if (h.y0 < 15) S.box(0.07, h.y0 - 0.09, m, 0.2, 0.18, w + 0.12, pale, 0, 'k'); S.box(0.03, h.y1 + 0.17, m, 0.06, 0.34, w + 0.1, pale, 0, 'k'); shelf(S, h.z1 + 0.55, h.z0 - 0.05, h.y1 + 0.02); });
    F.forEach((h, j) => { const m = (h.z0 + h.z1) / 2, w = h.z1 - h.z0; glazed(S, 0.03, h, { frame: alu, glass: 0x4d6a62, t: 0.09, cols: [0.33, 0.66], rows: [0.62], on: j === 0 && i !== 1 }); S.box(0.06, 5.12, m, 0.1, 0.72, w + 0.8, pale, CUT, 'k'); S.box(0.5, 3.36, m + 0.2, 0.9, 0.1, w + 0.5, 0xefece2); S.box(0.24, 3.25, m + 0.2, 0.4, 0.05, w + 0.3, 0x8f8574, 0, 't'); });
    for (const s of [1, -1]) { const z = s > 0 ? z1 : z0; if (i === (s > 0 ? 0 : 2)) continue; for (const [y0, y1, c, g] of [[T - 0.4, 4.94, stone, CUT], [4.94, TOP, tan, B]] as const) if (s > 0) S.quad([0, y0, z], [-1.2, y0, z], [-1.2, y1, z], [0, y1, z], c, g, true); else S.quad([-1.2, y0, z], [0, y0, z], [0, y1, z], [-1.2, y1, z], c, g, true); S.box(-0.6, CAP - 0.14, z, 1.3, 0.32, 0.34, pale); }
    for (const m of [(z0 + z1) / 2 + (z1 - z0) * 0.42]) { S.box(0.12, 3.5, m - (z1 - z0) * 0.84, 0.2, 0.5, 0.24, 0xe8e6dc); S.box(0.13, 3.2, m - (z1 - z0) * 0.84, 0.16, 0.06, 0.2, LAMP, M.LAMP); }
  });
  for (const [a, b] of [[10.07, 12.84], [32.12, 34.94]]) { const S = f.go(), z0 = U(b), z1 = U(a), m = (z0 + z1) / 2; S.quad([-1.2, 4.94, z1], [-1.2, 4.94, z0], [-1.2, TOP, z0], [-1.2, TOP, z1], tan, B); S.quad([-1.2, T - 0.4, z1], [-1.2, T - 0.4, z0], [-1.2, 4.94, z0], [-1.2, 4.94, z1], stone, CUT); trim(S, -1.2, z0, z1); for (const y of [7.35, 8.2, 9.05, 11.6, 12.45, 13.3, 15.95, 16.8, 17.65]) for (const e of [0.55, -0.55]) { S.box(-1.18, y, m + e, 0.06, 0.4, 0.4, pale, 0, 'k'); S.box(-1.15, y, m + e, 0.02, 0.27, 0.27, 0x1f272b, M.GLASS, 'k'); } S.box(-1.17, 2.9, m, 0.06, 1.6, 0.6, 0x2a3136, M.GLASS, 'k'); }

  // North Boulevard: a plain wing, one that stands forward with the entrance, and a lower end.
  const north = (a: XZ, b: XZ, off: number, holes: [number, number, number, number][], y0: number, cap: number, string: number) => {
    const g = face(p, a, b), S = g.go(), H = holes.map(([q, r, lo, hi]): Hole => ({ z0: g.h - (r - off) * K, z1: g.h - (q - off) * K, y0: lo, y1: hi, deep: 0.22 }));
    pierced(S, 0, -g.h, g.h, y0, cap - 0.3, H, tan, B, { side: stone, sideCode: 0 }); trim(S, 0, -g.h, g.h, cap, string); H.forEach((h, i) => { const m = (h.z0 + h.z1) / 2, w = h.z1 - h.z0; pane(S, 0, h, i % 3 === 1, i % 4 === 2); S.box(0.03, h.y1 + 0.19, m, 0.06, 0.38, w + 0.12, stone, 0, 'k'); if (Math.abs(h.y0 - string) > 0.4) S.box(0.06, h.y0 - 0.09, m, 0.18, 0.18, w + 0.12, pale, 0, 'k'); });
    return { g, S };
  };
  { const { g, S } = north(v(40, 1.5), v(25.26, 1.5), 0, [[2.19, 5, 15.66, 17.97], [6.49, 9.27, 15.66, 17.97], [10.74, 13.6, 15.66, 17.97], [2.23, 4.46, 11.5, 13.75], [11.52, 13.67, 11.5, 13.75], [2.23, 4.46, 7.2, 9.45], [11.52, 13.67, 7.2, 9.45]], 4.94, CAP, 15.66), F = ([[2.27, 6.62], [9.05, 13.56]] as XZ[]).map(([q, r]): Hole => ({ z0: g.h - r * K, z1: g.h - q * K, y0: T, y1: 4.75, deep: 0.3 }));
    pierced(S, 0.03, -g.h, g.h, -0.4, 4.94, F, stone, CUT, { side: pale, sideCode: 0 }); F.forEach((h) => { glazed(S, 0.03, h, { frame: 0x3d4a48, glass: 0x3c5850, t: 0.09, cols: [0.5], rows: [0.17, 0.62], on: true }); S.box(0.06, 5.14, (h.z0 + h.z1) / 2, 0.1, 0.78, h.z1 - h.z0 + 0.7, stone, CUT, 'k'); }); S.beam([0.02, 11.05, g.h - 0.9], [0.4, 11.15, g.h - 0.9], 0.08, 0x44423c); S.ball(0.45, 11.02, g.h - 0.9, 0.17, 0.2, 0.17, 8, 0xf2f0e6, M.LAMP);
    // A bed of shrubs behind a low brick wall, as deep as the next wing stands forward.
    S.box(1.4, 0.25, 0, 0.24, 1.7, g.l, tan, B, 'kb'); S.box(1.38, 1.14, 0, 0.36, 0.12, g.l + 0.04, pale); S.box(0.7, 0.92, 0, 1.3, 0.1, g.l, 0x5a4a38, 0, 'b'); for (let i = 0; i < 16; i++) S.ball(0.72 + (i % 3) * 0.14, 1.2 + (i % 2) * 0.12, g.h - 0.6 - i * 0.9, 0.5, 0.42, 0.52, 6, i % 4 ? 0x5e8246 : 0x7b9150, M.FOLIAGE); for (const e of [3.2, -2.6]) { S.ball(0.9, 2.4, e, 0.62, 1.9, 0.62, 8, 0x4b7040, M.FOLIAGE); S.ball(0.9, 3.9, e, 0.36, 1.1, 0.36, 6, 0x557a45, M.FOLIAGE); } g.block(0, 1.52, -g.h, g.h, -0.6, 1.2); }
  plain(p, v(25.26, 1.5), v(25.26, 0), TOP, [], 9, 1, tan, side); { const S = face(p, v(25.26, 1.5), v(25.26, 0)).go(); trim(S, 0, -0.75, 0.75); S.quad([0.03, -0.4, 0.75], [0.03, -0.4, -0.75], [0.03, 4.94, -0.75], [0.03, 4.94, 0.75], stone, CUT); }
  { const { g, S } = north(v(25.26, 0), v(10.37, 0), 15.28, [[16.7, 19.35, 15.66, 17.97], [21.21, 24.71, 15.66, 17.97], [26.42, 29.32, 15.66, 17.97], ...[7.2, 11.5].flatMap((y) => [[16.83, 18.93], [20, 22.29], [23.72, 25.94], [26.98, 29.27]].map(([q, r]): [number, number, number, number] => [q, r, y, y + 2.25]))], 4.94, CAP, 15.66), Z = (m: number) => g.h - (m - 15.28) * K, a = Z(16.68), b = Z(29.89), c = Z(24.7);
    // The entrance: a wide opening, glass on the left, steps on the right that go up inside.
    pierced(S, 0.03, -g.h, g.h, -0.4, 4.94, [{ z0: b, z1: a, y0: -0.4, y1: 4.75, deep: 4.2 }], stone, CUT, { side: 0xc7bca3, sideCode: CUT }); S.box(0.06, 5.12, (a + b) / 2, 0.1, 0.74, a - b + 0.7, stone, CUT, 'k'); S.box(-2.1, 4.74, (a + b) / 2, 4.1, 0.04, a - b, 0x8d8677, 0, 't'); for (const q of [0.25, 0.6]) S.box(-1.6, 4.7, b + (a - b) * q, 0.3, 0.03, 0.3, LAMP, M.LAMP, 't');
    glazed(S, 0, { z0: c, z1: a, y0: T, y1: 4.75, deep: 1.1 }, { frame: alu, glass: 0x4a5f66, t: 0.09, cols: [0.25, 0.5, 0.75], rows: [0.62], on: true }); S.box(-0.55, 0.42, (a + c) / 2, 1.14, 1.64, a - c, tan, B, 'kb'); S.box(-0.5, T + 0.02, (a + c) / 2, 1.2, 0.1, a - c, pale); S.quad([-4.2, T, c], [-1.1, T, c], [-1.1, 4.75, c], [-4.2, 4.75, c], 0x9fb0b0, M.GLASS);
    glazed(S, 0, { z0: b, z1: c, y0: T, y1: 4.75, deep: 4.15 }, { frame: alu, glass: 0x33424a, t: 0.09, cols: [0.24, 0.5, 0.76], rows: [0.68], on: true }); for (const e of [0.37, 0.63]) S.box(-4.02, T + 1.1, c + (b - c) * e, 0.05, 0.5, 0.05, 0xc9ccca, G);
    const m = (b + c) / 2, [x0, z0] = g.to(-2.5, m), [x1, z1] = g.to(0.25, m), A = g.to(-4.2, c), Bz = g.to(-2.5, b); p.frame(); p.stairs(x1, 0.02, z1, x0, T, z0, c - b - 0.1, 0xc8bfac, CUT); p.floor(Math.min(A[0], Bz[0]), Math.min(A[1], Bz[1]), Math.max(A[0], Bz[0]), Math.max(A[1], Bz[1]), T, 0xc8bfac, CUT, 0.3); g.go(); D.tube([[0.3, 0.05, m], [0.3, 0.95, m], [-2.5, T + 0.95, m], [-2.5, T, m]], [0.03, 0.03, 0.03, 0.03], 5, 0x8f948f, G);
    g.block(-4.3, 0.1, c, g.h, -0.6, 4.94); g.block(-4.3, 0.1, -g.h, b, -0.6, 4.94); }
  { const { g, S } = north(v(10.37, 0), v(0.8, 0), 30.72, [[31.06, 33.79, 14.5, 16.8], [35.17, 37.84, 14.5, 16.8], [36, 38.2, 11.5, 13.75], [36, 38.2, 7.2, 9.45]], 4.94, 19.3, 14.5), F: Hole[] = [{ z0: g.h - 2.2, z1: g.h - 1.6, y0: 1.8, y1: 4.6, deep: 0.2 }, { z0: g.h - 7.6, z1: g.h - 4.6, y0: 1.8, y1: 4.75, deep: 0.2 }]; pierced(S, 0.03, -g.h, g.h, -0.4, 4.94, F, stone, CUT, { side: pale, sideCode: 0 }); F.forEach((h, i) => glazed(S, 0.03, h, { frame: alu, glass: 0x4d6a62, t: 0.08, cols: i ? [0.5] : [] }));
    S.box(0.12, 0.35, 0, 0.18, 1.7, g.l, tan, B, 'kb'); S.box(0.13, 1.24, 0, 0.26, 0.1, g.l, pale, 0, 'k'); g.board(6.4, 0.3, (c, x, y) => { c.clearRect(0, 0, x, y); write(c, 'LATIN SCHOOL OF CHICAGO', x / 2, y / 2, x * 0.98, y * 0.86, '#d3d6d4', { font: SANS, weight: 700 }); }, 0.24, 0.72, 0.6, { cut: true }); g.block(0, 0.24, -g.h, g.h, -0.6, 1.3); }
  // West and south sides; the top floor to the south is clad in ribbed metal.
  plain(p, v(0.8, 0), v(0.8, 45), 19, [[2, 2.4], [7.2, 2.25], [11.5, 2.25], [15.66, 2.3]], 5, 2.1, tan, side, { frame: alu, sill: pale, glass }); { const g = plain(p, v(0.8, 45), v(40, 45), 15.66, [[7.2, 2.25], [11.5, 2.25]], 6.4, 2.1, tan, side, { frame: alu, sill: pale, glass }), S = g.go(); S.quad([0, 15.66, g.h], [0, 15.66, -g.h], [0, TOP, -g.h], [0, TOP, g.h], 0xa9b0aa, M.CORRUGATED); trim(S, 0, -g.h, g.h, CAP, 15.66); const n = 6; for (let i = 0; i < n; i++) for (const y of [9.45, 13.75]) { const z = g.h - (g.l * (i + 0.5)) / n; if (i > 2) shelf(S, z + 1.4, z - 1.1, y + 0.02); } }
  { const S = face(p, v(0.8, 0), v(0.8, 45)).go(); trim(S, 0, -22.5, 22.5, 19.3, 0); const h = face(p, v(10.37, 0), v(10.37, 14)).go(); h.quad([0, 18.9, 7], [0, 18.9, -7], [0, TOP, -7], [0, TOP, 7], tan, B); }

  // Roof: two levels, the plant behind louvres, and the garden the school keeps up there.
  p.frame(); flat(D, [v(40, 1.5), v(25.26, 1.5), v(25.26, 0), v(10.37, 0), v(10.37, 45), v(40, 45)], TOP - 0.05, 0x9b978c); flat(D, [v(10.37, 0), v(0.8, 0), v(0.8, 45), v(10.37, 45)], 19, 0x9b978c);
  const house = (e0: number, e1: number, s0: number, s1: number, y0: number, y1: number, c: number, code: number) => { const R = [v(e1, s0), v(e0, s0), v(e0, s1), v(e1, s1)]; walls(D, R, y0, y1, c, code); flat(D, R, y1, 0x8f8d85); p.block(R, y0, y1); }; house(22, 35, 5, 15, TOP - 0.1, 23, 0xb4b2a2, M.LOUVER); house(1.6, 9.8, 3, 24, 18.9, 22.4, 0x7a858e, M.CORRUGATED);
  { const R = [v(37.5, 19), v(14, 19), v(14, 42), v(37.5, 42)]; flat(D, R, TOP + 0.02, 0xc3b9a2, CUT); for (const [e, s, a, b, c] of [[19, 24, 8, 7, 0x7d9150], [31.5, 24, 9, 7, 0x8c9a57], [19, 36, 8, 8, 0x8f8a4c], [31.5, 36, 9, 8, 0x768d4d]]) { const Z = [v(e + a / 2, s - b / 2), v(e - a / 2, s - b / 2), v(e - a / 2, s + b / 2), v(e + a / 2, s + b / 2)]; walls(D, Z, TOP, TOP + 0.3, 0xb7ad97); flat(D, Z, TOP + 0.3, c, M.FOLIAGE); for (let i = 0; i < 7; i++) { const [x, z] = v(e + ((i * 5) % 7) * a * 0.13 - a * 0.4, s + ((i * 3) % 7) * b * 0.13 - b * 0.4); D.ball(x, TOP + 0.42, z, 0.5, 0.26, 0.5, 5, i % 2 ? 0x6b8a45 : 0xa7a05a, M.FOLIAGE); } } for (const s of [30, 41.2]) { const [x, z] = v(25.3, s); D.box(x, TOP + 0.44, z, 1.8, 0.08, 0.5, 0x9a7a52, M.BOARDS); for (const q of [0.7, -0.7]) D.box(x + q, TOP + 0.22, z, 0.1, 0.4, 0.44, 0x55585a); } }
  p.block([v(40, 1.5), v(25.26, 1.5), v(25.26, 0), v(10.37, 0), v(10.37, 45), v(40, 45)], 4.94, CAP); p.block([v(10.37, 0), v(0.8, 0), v(0.8, 45), v(10.37, 45)], -0.6, 19.3); p.block([v(40, 1.5), v(25.26, 1.5), v(25.26, 4.2), v(10.37, 4.2), v(10.37, 45), v(40, 45)], -0.6, 5);

  // The terrace on Dearborn: brick, a stone edge, a light railing, tables behind it. In front of it a narrow bed.
  { const S = f.go(), X = 4.25, z1 = f.h, z0 = -f.h + 1.2, m = (z0 + z1) / 2, l = z1 - z0; S.box(X / 2, T - 0.95, m, X, 1.9, l, tan, B, 'bkt'); S.box(X / 2 - 0.1, T - 0.03, m, X, 0.06, l, 0xcabfa8, CUT, 'bk'); S.box(X - 0.1, T + 0.04, m, 0.36, 0.16, l + 0.1, pale); f.block(0, X, z0, z1, -0.8, T);
    const n = Math.round(l / 0.24); for (const y of [T + 0.2, T + 1.12]) S.box(X - 0.12, y, m, 0.06, 0.05, l - 0.2, 0xa39c7e); for (let i = 0; i <= n; i++) S.box(X - 0.12, T + 0.66, z0 + 0.1 + ((l - 0.2) * i) / n, 0.03, 0.92, 0.03, 0xa39c7e, 0, 'tbl'); f.block(X - 0.2, X - 0.05, z0, z1, T, T + 1.15);
    for (let i = 0; i < 6; i++) { const z = z1 - 4 - i * 6.6; S.cyl(2.2, z, T + 0.7, T + 0.74, 0.5, 0.5, 12, 0x6d7276, G); S.cyl(2.2, z, T, T + 0.7, 0.05, 0.05, 6, 0x4a4e51); for (const [a, b] of [[0.85, 0], [-0.85, 0], [0, 0.85]]) { S.box(2.2 + a, T + 0.44, z + b, 0.38, 0.04, 0.38, 0x7f8487, G); for (const q of [0.15, -0.15]) S.box(2.2 + a + q, T + 0.22, z + b, 0.04, 0.44, 0.3, 0x5a5f62); } }
    for (let i = 0; i < 34; i++) S.ball(X + 0.45 + (i % 2) * 0.16, p.under(...f.to(X + 0.5, z1 - 0.7 - i * 1.22)) + 0.1, z1 - 0.7 - i * 1.22, 0.4, 0.3 + (i % 3) * 0.06, 0.55, 5, i % 5 ? 0x6b8a48 : 0xb0a45a, M.FOLIAGE); }
  // Two bridges to the Upper School, one above the other.
  for (const y of [6.3, 10.7]) { const g = face(p, v(0.85, 24), v(-7.3, 24)), S = g.go(); S.box(-1.5, y, 0, 3.1, 0.3, g.l, 0x5b6167); S.box(-1.5, y + 3.1, 0, 3.2, 0.24, g.l, 0x5b6167); for (const x of [0, -3]) { S.quad([x, y + 0.15, g.h], [x, y + 0.15, -g.h], [x, y + 3, -g.h], [x, y + 3, g.h], 0x49616f, y > 8 ? M.WINDOW : M.GLASS); for (let i = 0; i <= 5; i++) S.box(x, y + 1.55, g.h - (g.l * i) / 5, 0.1, 3, 0.09, 0x3a4046, 0, x ? 'tbf' : 'tbk'); } g.block(-3.05, 0.05, -g.h, g.h, y - 0.15, y + 3.2); }
  floods(k, p, [...[0, 1, 2].map((i) => f.pool(0.1, 3.0, U([5, 22.5, 40][i]) + [-4.2, -8, -4.2][i], 2.4, 3.2, { c: 0x6a5230 }))]);
}

/** Sign for a street that carries a second, honorary name. */
export function streetSign(k: Kit, x: number, z: number, t: string, a: number) { const p = k.at(x, z), D = p.draw; p.frame(0, 0, 0, a); D.cyl(0, 0, 0, 3.25, 0.035, 0.03, 6, 0x8b9094, G); D.box(0, 3.12, 0, 0.03, 0.24, 1.35, 0x5d2f22); p.board(1.33, 0.22, (c, w, h) => { box(c, 0, 0, w, h, '#5d2f22'); write(c, t, w / 2, h / 2, w * 0.92, h * 0.62, '#f3ece0', { font: SANS, weight: 700 }); }, 0, 3.12, 0, { a, both: true }); p.frame(); p.post(0, 0, 0.05, 0, 3.2); }
export const boulevard = (k: Kit) => streetSign(k, 1529.6, 990.9, 'LATIN SCHOOL BLVD', 0);
