import { M } from '../../game/art';
import { arcade, fill, lancet, opening, Q, ring } from './arches';
import { floods, type Pool } from './floods';
import { box, glow, lamplight, SERIF, write, type Kit, type Place } from './kit';
import { bead } from './openings';
import { bar, stage, type XZ } from './roofs';
import { skin } from './stages';
import { potted } from './trees';

const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, IRON = 0x24282a, BLACK = 0x1b1d1f, LAMP = 0xffe3ad;
type C = CanvasRenderingContext2D;

/** Barn lamp on a bent arm: from the wall at x, up and over, with its shade `d` out. */
const barn = (p: Place, x: number, y: number, z: number, d = 0.75, c = 0x3f4b55) => { const D = p.draw; D.tube([[x, y, z], [x + 0.05, y + 0.42, z], [x + d * 0.45, y + 0.62, z], [x + d * 0.88, y + 0.46, z], [x + d, y + 0.12, z]], [0.035, 0.035, 0.035, 0.035, 0.035], 6, c); D.cyl(x + d, z, y - 0.08, y + 0.14, 0.12, 0.09, 10, c); D.cyl(x + d, z, y - 0.3, y - 0.08, 0.33, 0.12, 14, c); D.cyl(x + d, z, y - 0.33, y - 0.27, 0.16, 0.16, 8, LAMP, M.LAMP); D.box(x + 0.02, y, z, 0.06, 0.26, 0.16, c); };
/** Round moulding on a wall that faces +x. */
const hoop = (p: Place, x: number, y: number, z: number, r: number, w: number, c: number, code = 0, n = 14) => p.draw.tube(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x, y + Math.sin(a) * r, z + Math.cos(a) * r]; }), Array(n + 1).fill(w), 4, c, code, false);

// ------------------------------------------------------------ the club ----
/** A carved head in its round frame. `turn` is where it looks, positive to the reader's right. */
function head(p: Place, x: number, y: number, z: number, turn: number, kind: 'curls' | 'beard' | 'bald' | 'wig') {
  const D = p.draw, s = 0xe0d4b8, h = 0xc6b897, dark = 0x9a8c6d, lock = (a: number, b: number, c: number, r: number, v = r) => D.ball(a, b, c, r, v, r, 5, h, CUT); D.disc(x, y, z, 0.35, 14, 0xaa9c7d, CUT); hoop(p, x + 0.01, y, z, 0.37, 0.045, 0xe6dcc3, CUT);
  p.frame(x + 0.04, y, z, turn); D.ball(0.05, 0.05, 0, 0.145, 0.185, 0.125, 10, s, CUT); D.cyl(0.02, 0, -0.24, -0.06, 0.09, 0.075, 8, s, CUT); D.ball(0, -0.3, 0, 0.15, 0.12, 0.26, 8, s, CUT, -0.2, 1);
  D.tube([[0.185, 0.09, 0], [0.225, 0.02, 0], [0.18, 0.005, 0]], [0.018, 0.03, 0.02], 5, s, CUT); for (const e of [1, -1]) { bead(D, 0.165, 0.075, e * 0.052, 0.022, 0.015, 0.026, dark); D.beam([0.18, 0.108, e * 0.02], [0.15, 0.108, e * 0.085], 0.02, h); } D.box(0.175, -0.045, 0, 0.02, 0.014, 0.055, dark);
  if (kind === 'curls' || kind === 'wig') D.ball(0.0, 0.12, 0, 0.16, 0.13, 0.15, 8, h, CUT); if (kind === 'curls') for (const e of [1, -1]) { lock(0.05, 0.14, e * 0.11, 0.055); lock(-0.01, 0.05, e * 0.13, 0.06); lock(0.11, 0.19, e * 0.05, 0.05); } if (kind === 'wig') for (const e of [1, -1]) for (const b of [0.09, 0.0, -0.09, -0.18]) lock(-0.02, b, e * (0.13 + (0.09 - b) * 0.12), 0.06, 0.05);
  if (kind === 'beard') { D.ball(0.09, -0.13, 0, 0.1, 0.14, 0.1, 8, h, CUT); D.ball(-0.01, 0.12, 0, 0.155, 0.135, 0.145, 8, h, CUT); for (const e of [1, -1]) { lock(0.1, -0.03, e * 0.09, 0.05, 0.08); lock(0.02, 0.04, e * 0.13, 0.05, 0.08); } }
  if (kind === 'bald') { for (const e of [1, -1]) { lock(-0.02, 0.05, e * 0.115, 0.06, 0.09); lock(-0.02, -0.04, e * 0.12, 0.05, 0.07); } D.cyl(0.02, 0, -0.2, -0.13, 0.2, 0.17, 12, 0xeee5cf, CUT); lock(0.14, -0.1, 0, 0.045, 0.05); }
  p.frame();
}
/** One spray of carved leaves round (x, y). */
function leaves(c: C, x: number, y: number, r: number, n: number, seed: number) {
  for (const [k, col, d] of [[1.12, '#8d8064', 0.09], [1, '#e8dcc0', 0], [0.55, '#bcae8f', 0]] as [number, string, number][]) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = seed + (i / n) * 6.283, l = r * (0.75 + 0.35 * ((i * 7 + 3) % 5) / 5) * k; c.save(); c.translate(x + r * d, y + r * d); c.rotate(a); c.beginPath(); c.ellipse(l * 0.55, 0, l * 0.5, l * 0.2, 0.25, 0, 7); c.fill(); c.restore(); } }
  c.fillStyle = '#8d8064'; c.beginPath(); c.arc(x, y, r * 0.13, 0, 7); c.fill();
}

/** The club itself: grey brick with three tall pairs of windows, over three arches that Adler and Sullivan made for a theatre downtown. Measured from a frontal photo of 2015. */
function club(p: Place, a: number, b: number) {
  const D = p.draw, c = (a + b) / 2, F = 0.45, stone = 0xd3cdc3, light = 0xe0dbd1, brick = 0xa3978e, frame = 0xbab49f, metal = 0x65594f;
  skin(p, a, b, 4.9, 18.3, brick, B, F);
  const groups = [c + 2.75, c, c - 2.75], pane = 0x3f5866;
  groups.forEach((m, i) => {
    D.box(F + 0.04, 10.65, m, 0.08, 10.2, 2.14, stone, CUT, 'k'); fill(D, F + 0.082, 15.7, m, 1.0, 0.23, stone, CUT, 14); ring(D, F, 15.93, m, 0.98, 0.3, 0, 0.17, light, CUT, { n: 16, jambs: false }); ring(D, F + 0.16, 15.93, m, 1.17, 0.1, 0, 0.07, stone, 0, { n: 16, jambs: false }); D.box(F + 0.16, 17.12, m, 0.32, 0.62, 0.32, light); D.disc(F + 0.1, 16.5, m, 0.22, 14, light, CUT); hoop(p, F + 0.1, 16.5, m, 0.23, 0.03, 0xb9b2a6, 0, 12);
    for (const e of [1.01, 0, -1.01]) { D.cyl(F + 0.12, m + e, 5.6, 15.8, 0.085, 0.085, 8, light, CUT, false); D.box(F + 0.1, 5.62, m + e, 0.2, 0.18, 0.24, light); }
    for (const s of [0.505, -0.505]) {
      const z = m + s, on = (i * 2 + (s > 0 ? 1 : 0)) % 5 === 1; opening(D, F + 0.08, 6.95, z, 0.72, 2.5, { frame, glass: pane, on }); opening(D, F + 0.08, 9.53, z, 0.72, 0.76, { frame, glass: pane, ny: 1, on });
      lancet(D, F + 0.08, 13.26, z, 0.72, 2.92, { trim: frame, band: 0.07, bars: 1, sill: false, glass: 0x4c6d8c, n: 8 });
      for (const [y, h] of [[6.3, 1.0], [10.9, 1.02], [12.6, 1.02]]) { const x = F + 0.1, w = 0.34, v = h / 2, o = [x + 0.035, y, z], q = [[x, y - v, z + w], [x, y - v, z - w], [x, y + v, z - w], [x, y + v, z + w]]; for (let j = 0; j < 4; j++) D.quad(o, o, q[j], q[(j + 1) % 4], [0xc6c0b5, 0xcec8bd, 0xdcd7cd, 0xd4cec4][j], CUT); }
      D.box(F + 0.1, 11.74, z, 0.04, 0.42, 0.66, light, 0, 'k');
    }
  });
  for (const [u, v] of [[b, groups[0] + 1.26], [groups[0] - 1.26, groups[1] + 1.26], [groups[1] - 1.26, groups[2] + 1.26], [groups[2] - 1.26, a]]) { D.box(F + 0.07, 15.52, (u + v) / 2, 0.14, 0.38, u - v, stone, CUT, 'k'); D.box(F + 0.13, 15.8, (u + v) / 2, 0.26, 0.17, u - v, light, 0, 'k'); }
  // Frieze with three long panels, and a cornice of brown metal.
  D.box(F + 0.05, 17.87, c, 0.1, 0.84, b - a, stone, CUT, 'k'); D.box(F + 0.1, 17.47, c, 0.2, 0.1, b - a, light, 0, 'k'); for (const m of groups) { for (const e of [0.34, -0.3]) D.box(F + 0.12, 17.9 + e, m, 0.05, 0.05, 2.3, 0xb0a99e, 0, 'k'); for (const e of [1.15, -1.15]) D.box(F + 0.12, 17.92, m + e, 0.05, 0.62, 0.05, 0xb0a99e, 0, 'k'); }
  D.box(0.38, 18.4, c, 0.76, 0.26, b - a, metal); D.quad([0.76, 18.5, b], [0.76, 18.5, a], [1.12, 18.98, a], [1.12, 18.98, b], 0x74675c); D.quad([0, 18.5, b], [0.76, 18.5, b], [1.12, 18.98, b], [0, 18.98, b], metal); D.quad([0.76, 18.5, a], [0, 18.5, a], [0, 18.98, a], [1.12, 18.98, a], metal); D.box(0.55, 19.1, c, 1.3, 0.24, b - a, 0x584d45);
  // Stone band with a copper ledge, four barn lamps and three small floodlights.
  D.box(0.33, 5.12, c, 0.66, 0.74, b - a, light, CUT, 'k'); D.quad([0.8, 5.46, b], [0.8, 5.46, a], [F, 5.6, a], [F, 5.6, b], 0xa3b3a2); D.box(0.4, 5.43, c, 0.82, 0.08, b - a, 0x9dac9c, 0, 'k'); for (const m of [c + 4.4, c + 1.38, c - 1.38]) { D.beam([F, 6.15, m], [F + 0.4, 6.32, m], 0.05, 0x3a3a3a); D.box(F + 0.42, 6.36, m, 0.2, 0.1, 0.3, 0x3a3a3a); }

  // The three arches from downtown: round shafts on carved blocks, heads between them, leaves all over.
  const X = 0.74, R = 1.115, P = 2.67, S = 2.7, sand = 0xd6caae, at = [c + P, c, c - P], jamb = b - (c + P + R);
  arcade(D, X, 0.6, a, b, 2.46, 4.78, at, R, S, sand, CUT, 18); for (const s of [1, -1]) D.box(X - 0.3, 1.03, c + s * (P + R + jamb / 2), 0.6, 2.86, jamb, sand, CUT, 'kt');
  for (const m of at) { ring(D, X - 0.02, S, m, R, 0.09, 0, 0.06, 0xe6dcc3, 0, { n: 18, jambs: false }); ring(D, X - 0.02, S, m, R + 0.16, 0.05, 0, 0.05, 0xe6dcc3, 0, { n: 18, jambs: false }); }
  for (const z of [c + P / 2, c - P / 2]) { D.box(X - 0.3, 0.42, z, 0.62, 1.55, 0.7, sand, CUT, 'b'); D.box(X - 0.3, 1.22, z, 0.5, 0.1, 0.56, 0xe6dcc3); D.cyl(X - 0.3, z, 1.26, 2.34, 0.165, 0.145, 14, 0xddd2b7, CUT, false); D.box(X - 0.3, 2.4, z, 0.6, 0.13, 0.58, 0xe6dcc3); p.board(0.6, 0.62, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = '#8d8064'; q.lineWidth = w * 0.035; q.strokeRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88); leaves(q, w / 2, h / 2, w * 0.36, 9, 0.3); }, X + 0.04, 0.82, z, { cut: true, key: 'sc-block', px: 130 }); p.bump(X - 0.6, X, z - 0.35, z + 0.35, -0.4, 2.46); }
  p.board(b - a, 4.7, (q, w, h) => {
    q.clearRect(0, 0, w, h); const u = w / (b - a), Y = (y: number) => h - (y - 0.06) * u, Z = (z: number) => (b - z) * u, dots = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (0.1 * u)); q.fillStyle = '#9c8f72'; for (let i = 0; i <= n; i++) q.fillRect(x0 + ((x1 - x0) * i) / n - u * 0.022, y0 + ((y1 - y0) * i) / n - u * 0.022, u * 0.044, u * 0.044); };
    for (const e of [0.07, 0.17]) { dots(e * u, h, e * u, e * u); dots(e * u, e * u, w - e * u, e * u); dots(w - e * u, e * u, w - e * u, h); }
    // A chain of rings between two lines.
    q.strokeStyle = '#a19478'; q.lineWidth = u * 0.022; for (const e of [0.23, 0.45]) { q.beginPath(); q.moveTo(e * u, h); q.lineTo(e * u, e * u); q.lineTo(w - e * u, e * u); q.lineTo(w - e * u, h); q.stroke(); } const link = (x: number, y: number, t: number) => { q.save(); q.translate(x, y); q.rotate(t); q.strokeStyle = '#a19478'; q.beginPath(); q.ellipse(0, 0, u * 0.15, u * 0.07, 0, 0, 7); q.stroke(); q.fillStyle = '#a19478'; q.beginPath(); q.arc(0, 0, u * 0.03, 0, 7); q.fill(); q.restore(); }; for (let y = 0.6; y < 4.6; y += 0.36) for (const x of [0.34 * u, w - 0.34 * u]) link(x, y * u, Q); for (let x = 0.68; x < b - a - 0.5; x += 0.36) link(x * u, 0.34 * u, 0);
    // Leaves over every arch and down both sides, none where the heads are.
    for (const m of at) for (let i = 0; i < 7; i++) { const e = (i - 3) / 3; leaves(q, Z(m + e * 0.78), Y(3.98 - Math.abs(e) ** 2 * 0.1 + (i % 2 ? 0.05 : 0)), u * 0.17, 7, i * 1.1 + m); }
    for (const s of [1, -1]) for (let i = 0; i < 9; i++) leaves(q, Z(c + s * 4.12), Y(3.18 - i * 0.24), u * 0.17, 7, i * 0.9); for (const s of [1, -1]) for (let i = 0; i < 2; i++) leaves(q, Z(c + (s * P) / 2), Y(3.2 - i * 0.2), u * (0.13 - i * 0.05), 6, i);
  }, X + 0.045, 2.41, c, { cut: true, px: 100 });
  ([['curls', 0.55], ['beard', 0.1], ['bald', -0.45], ['wig', 0.5]] as const).forEach(([t, turn], i) => { const z = c + [4.06, P / 2, -P / 2, -4.06][i]; head(p, X + 0.05, 3.86, z, turn, t); barn(p, 0.66, 5.22, z); });
  // Behind them: bills on the left, two pairs of doors on the right.
  D.box(0.06, 2.0, c, 0.1, 4.8, b - a - 0.5, 0x1a1618, 0, 'kb'); p.floor(0.1, a + 0.4, X, b - 0.4, 0.06, 0xb8b0a0, CUT, 0.4);
  p.board(P * 2 + R * 2 + 0.1, 3.8, (q, w, h) => {
    box(q, 0, 0, w, h, '#1a1618'); const u = w / (P * 2 + R * 2 + 0.1), m = (i: number) => (R + 0.05 + P * i) * u, bill = (x: number, W: number, bg: string, l: string[], round = false) => { glow(q, x, h * 0.2, W, h * 0.72, bg); box(q, x, h * 0.2, W, h * 0.07, '#a81d22'); box(q, x, h * 0.83, W, h * 0.09, '#a81d22'); if (round) { q.fillStyle = '#5a1320'; q.beginPath(); q.arc(x + W / 2, h * 0.55, W * 0.27, 0, 7); q.fill(); } l.forEach((t, i) => write(q, t, x + W / 2, h * [0.36, 0.55, 0.72, 0.875][i], W * (round && i === 1 ? 0.4 : 0.82), h * 0.07, i === 3 || (round && i === 1) ? '#fff1dc' : '#231a1c', { lit: true, weight: 800 })); };
    bill(m(0) - R * 0.98 * u, u * 0.42, '#c1262c', ['', '', '', '']); bill(m(0) - 0.6 * u, u * 1.05, '#bfe0df', ['TWO ACTS', 'NO SCRIPT', 'ONE SOFA', 'TONIGHT AT 8']); bill(m(0) + 0.52 * u, u * 0.56, '#d9c3dc', ['YOU', 'WILL BE', 'ASKED', 'LATE SHOW']);
    for (const i of [1, 2]) { lamplight(q, m(i) - R * u, h * 0.03, R * 2 * u, h * 0.17, '#544b40'); for (let j = 0; j < 5; j++) { const x = m(i) + (j - 2) * 0.4 * u; q.fillStyle = '#c9b8a0'; q.beginPath(); q.ellipse(x, h * 0.125, u * 0.09, u * 0.12, 0, 0, 7); q.fill(); q.fillStyle = '#2c2622'; q.beginPath(); q.ellipse(x, h * 0.095, u * 0.1, u * 0.07, 0, 3.1, 6.3); q.fill(); } for (const s of [-1, 0]) { const x = m(i) + s * 0.95 * u + 0.02 * u; box(q, x, h * 0.23, u * 0.9, h * 0.77, '#8d7d5e'); lamplight(q, x + u * 0.07, h * 0.26, u * 0.76, h * 0.66, '#2e2c2b'); box(q, x + (s ? u * 0.79 : u * 0.05), h * 0.56, u * 0.05, h * 0.16, '#d9c79c'); } }
    write(q, '1616', m(2), h * 0.36, u * 0.3, h * 0.06, '#efe4c8');
  }, 0.13, 1.93, c, { px: 90 });
  // The long red banner on its poles.
  const bz = a + 0.55; for (const y of [6.75, 15.45]) { D.beam([F, y, bz], [1.95, y, bz], 0.06, IRON); D.beam([F, y + 0.02, bz - 0.4], [F + 0.45, y, bz], 0.035, IRON); D.box(1.98, y, bz, 0.14, 0.1, 0.22, IRON); }
  D.box(1.18, 11.1, bz, 1.3, 8.6, 0.05, 0xa3182a, M.FABRIC);
  for (const s of [1, -1]) p.board(1.3, 8.6, (q, w, h) => { glow(q, 0, 0, w, h, '#b01a2c'); q.save(); q.translate(w * 0.47, h * 0.44); q.rotate(-Q); write(q, 'The Second City', 0, 0, h * 0.8, w * 0.78, '#16090c', { font: SERIF, weight: 800, italic: true }); q.restore(); box(q, w * 0.14, h * 0.89, w * 0.72, h * 0.075, '#16090c'); write(q, 'COMEDY', w / 2, h * 0.909, w * 0.62, h * 0.02, '#fff1dc', { lit: true }); write(q, 'SINCE 1959', w / 2, h * 0.943, w * 0.62, h * 0.02, '#fff1dc', { lit: true }); }, 1.18, 11.1, bz + s * 0.045, { a: -s * Q, key: 'sc-banner', px: 90 });
}

// ------------------------------------------------- the house with the tower ----
const BRONZE = 0x4d443d, PATINA = 0x6c8576, BLUE = 0x2c6186, DARKGLASS = 0x2f3d46;
/** Sash window in a blue frame, with coloured glass in the top light. */
function sash(p: Place, x: number, y: number, z: number, w: number, h: number, on = false, arched = false) {
  const D = p.draw, t = 0.09, top = arched ? w / 2 - t : 0; D.box(x + 0.04, y + (h - top) / 2, z, 0.1, h - top, w, BLUE, 0, 'k'); if (arched) fill(D, x + 0.09, y + h - top - 0.01, z, w / 2, 0.02, BLUE, 0, 10);
  const g = w - t * 2, up = h * 0.2; D.box(x + 0.095, y + (h - up) / 2, z, 0.03, h - up - t * 1.6, g, on ? 0x6d6a5c : DARKGLASS, on ? M.WINDOW : M.GLASS, 'k'); if (arched) fill(D, x + 0.115, y + h - up - 0.02, z, g / 2, 0.02, 0x7d8a86, G, 8); else D.box(x + 0.095, y + h - up / 2 - t * 0.7, z, 0.03, up - t * 0.8, g, 0x7d8a86, G, 'k'); D.box(x + 0.12, y + (h - up) * 0.5, z, 0.03, 0.06, g, 0x1f2629, 0, 'k');
}

/** Rock-faced stone with two storeys of iron and copper hung in front of it: a bay with slanted sides, and a round tower at the corner under a tall cone. Measured from an oblique photo of 2015. */
function house(p: Place, a: number, b: number) {
  const D = p.draw, F = 0.3, m = (a + b) / 2, rock = 0xdfcfb9; skin(p, a, b, 6.2, 17, rock, M.HEWN, F); D.box(0.23, 5.96, m, 0.46, 0.5, b - a, 0xe6decd, CUT, 'k');
  // What the map leaves out: the house behind the front is as high as its cornice.
  D.box(-6.4, 14.7, m, 12.8, 4.7, b - a, 0xa98a72, B, 'tb'); D.quad([-12.8, 17.05, b], [0, 17.05, b], [0, 17.05, a], [-12.8, 17.05, a], 0xb5b0a6, CUT); p.block([[-12.8, a], [0, a], [0, b], [-12.8, b]], 12, 17.05);
  // Metal cornice: panels between paired brackets, and a big console where the club begins.
  const z0 = a + 0.95, z1 = 18, l = z1 - z0, zm = (z0 + z1) / 2; D.box(0.3, 17.5, zm, 0.6, 1.2, l, BRONZE, 0); D.box(0.36, 16.98, zm, 0.72, 0.14, l, 0x5d5249); D.box(0.62, 18.22, zm, 1.24, 0.2, l, 0x3c342f); D.box(0.68, 18.54, zm, 1.36, 0.46, l, BRONZE); D.box(0.73, 18.83, zm, 1.48, 0.13, l, 0x63705f); D.box(0.1, 18.4, zm, 0.4, 1, l, BRONZE);
  for (let i = 0; i < 5; i++) { const z = z0 + 0.35 + (i * (l - 0.7)) / 4; for (const e of [0.17, -0.17]) { D.box(0.84, 17.94, z + e, 0.5, 0.34, 0.15, 0x3c342f); D.box(0.7, 17.62, z + e, 0.24, 0.4, 0.13, 0x3c342f); D.box(1.11, 17.94, z + e, 0.05, 0.2, 0.17, PATINA); } if (i < 4) { const u = z + (l - 0.7) / 8; D.box(0.61, 17.5, u, 0.06, 0.74, 1.12, 0x6a5e54); D.box(0.63, 17.5, u, 0.06, 0.52, 0.9, 0x37302b); } }
  for (const [y0, y1, d, w] of [[16.3, 16.7, 0.5, 0.5], [16.7, 17.3, 0.72, 0.62], [17.3, 18.3, 0.95, 0.72], [18.3, 19.25, 1.35, 0.86], [19.25, 19.55, 1.62, 1.06]]) D.box(d / 2, (y0 + y1) / 2, a + 0.45, d, y1 - y0, w, y0 > 19 ? 0x5d5249 : BRONZE, 0); D.quad([1.37, 18.4, a + 0.9], [1.37, 18.4, a], [0.96, 17.3, a], [0.96, 17.3, a + 0.9], 0x3c342f);
  // Between tower and bay a plain window on each floor.
  for (const y of [6.6, 11.85]) { D.box(F + 0.03, y + 1.55, 16.15, 0.08, 3.5, 1.2, BRONZE, 0, 'k'); sash(p, F + 0.05, y, 16.15, 0.98, 3.1, y > 8); }

  // The bay.
  const d = 1.09, W: XZ[] = [[F, 14.8], [F + d, 13.7], [F + d, 11.5], [F, 10.4]], out = (e: number): XZ[] => [[W[0][0], W[0][1] + e * 1.41], [W[1][0] + e, W[1][1] + e * 0.41], [W[2][0] + e, W[2][1] - e * 0.41], [W[3][0], W[3][1] - e * 1.41]];
  const belt = (y0: number, y1: number, e0: number, e1: number, c: number, code = 0) => { const P = out(e0), R = out(e1), v = (q: XZ, y: number) => [q[0], y, q[1]]; for (let i = 0; i < 3; i++) D.quad(v(P[i], y0), v(P[i + 1], y0), v(R[i + 1], y1), v(R[i], y1), c, code); D.quad(v(R[0], y1), v(R[1], y1), v(R[2], y1), v(R[3], y1), c, code); D.quad(v(P[3], y0), v(P[2], y0), v(P[1], y0), v(P[0], y0), c, code); };
  belt(5.5, 5.75, -0.42, -0.2, PATINA); belt(5.75, 5.95, -0.2, -0.16, 0x4b5b50); belt(5.95, 6.2, -0.1, 0.06, PATINA); belt(6.2, 6.5, 0.06, 0.1, 0x4b5b50); belt(6.5, 6.64, 0.17, 0.12, PATINA); belt(6.64, 10.0, 0, 0, 0x4a4a42); belt(10.0, 10.62, 0.05, 0.05, 0x566358); belt(10.62, 10.82, 0.12, 0.2, PATINA); belt(10.82, 11.75, 0, 0, BRONZE); belt(11.75, 12.05, 0.1, 0.18, PATINA); belt(12.05, 15.0, 0, 0, BRONZE); belt(15.0, 15.7, 0.04, 0.04, 0x574d45); belt(15.7, 15.95, 0.1, 0.22, 0x5b6a5d); belt(15.95, 16.12, 0.28, 0.28, PATINA);
  { const P = out(0.3), T: XZ[] = [[F + 0.02, 14.0], [F + 0.06, 13.4], [F + 0.06, 11.8], [F + 0.02, 11.2]], v = (q: XZ, y: number) => [q[0], y, q[1]]; for (let i = 0; i < 3; i++) { D.quad(v(P[i], 16.12), v(P[i + 1], 16.12), v(T[i + 1], 17.0), v(T[i], 17.0), 0x7f9b89); for (let j = 0; j <= 4; j++) { const t = j / 4, q = (A: XZ[], y: number) => [A[i][0] + (A[i + 1][0] - A[i][0]) * t, y, A[i][1] + (A[i + 1][1] - A[i][1]) * t]; bar(D, q(P, 16.14), q(T, 17.02), 0.045, 0x9db5a5); } } }
  const faces: [number, number, number, number][] = [[F + d, 12.6, 0, 2.2], [F + d / 2, 10.95, Q / 2, 1.55], [F + d / 2, 14.25, -Q / 2, 1.55]];
  for (const [x, z, t, w] of faces) {
    p.frame(x, 0, z, t); const u = w > 2 ? 1.16 : 0.9;
    sash(p, 0.01, 6.84, 0, u, 2.98, t !== 0); sash(p, 0.01, 12.2, 0, u, 2.62, false, w > 2); if (w > 2) ring(D, 0.02, 14.27, 0, u / 2, 0.13, 0, 0.16, PATINA, 0, { n: 10, jambs: false });
    for (const s of [1, -1]) { for (let i = 0; i < 3; i++) D.box(0.04, 8.35, s * (u / 2 + 0.09 + i * 0.09), 0.07, 2.7, 0.045, 0x5f6b5e, 0, 'k'); D.box(0.08, 9.75, s * (u / 2 + 0.18), 0.16, 0.34, 0.32, PATINA); D.disc(0.17, 9.75, s * (u / 2 + 0.18), 0.1, 10, 0x33403a); D.cyl(0.09, s * (u / 2 + 0.16), 12.1, 14.3, 0.07, 0.07, 7, 0x5f6b5e); D.box(0.1, 14.42, s * (u / 2 + 0.16), 0.2, 0.26, 0.24, PATINA); D.box(0.1, 12.72, s * (u / 2 + 0.16), 0.18, 0.12, 0.22, PATINA); }
    const n = w > 2 ? 9 : 6; for (let i = 0; i < n; i++) { D.box(0.03, 11.28, -w / 2 + (w * (i + 0.5)) / n, 0.08, 0.78, (w / n) * 0.4, 0x695d52, 0, 'k'); bead(D, 0.07, 10.3, -w / 2 + (w * (i + 0.5)) / n, 0.055, 0.14, (w / n) * 0.36, PATINA); } for (let i = 0; i < n * 2; i++) D.box(0.13, 15.62, -w / 2 + (w * (i + 0.5)) / (n * 2), 0.14, 0.12, (w / n) * 0.24, PATINA, 0, 'k');
  }
  p.frame(); p.block([W[0], W[3], W[2], W[1]], 5.5, 16.6);

  // The tower stands with its middle inside the house, so the street sees less than half of it below, and all of it above the corner building.
  const tx = -1.25, tz = 19.2, r = 2.25, N = 24; let was = -9; const drum = (y0: number, y1: number, e0: number, e1: number, c: number, code = 0) => { D.cyl(tx, tz, y0, y1, r + e0, r + e1, N, c, code); const out = e0 > was + 0.03; was = e1; if (out) for (let i = 0; i < N; i++) { const s = (i / N) * Math.PI * 2, t = ((i + 1) / N) * Math.PI * 2, R = r + e0; D.quad([tx, y0, tz], [tx, y0, tz], [tx + Math.cos(s) * R, y0, tz + Math.sin(s) * R], [tx + Math.cos(t) * R, y0, tz + Math.sin(t) * R], c); } };
  drum(5.1, 5.4, -0.3, 0.12, PATINA); drum(5.4, 5.62, 0.14, 0.16, 0x4b5b50); drum(5.62, 5.86, 0.2, 0.12, PATINA); drum(5.86, 6.2, 0.02, 0.02, 0x4b5b50); drum(6.2, 6.36, 0.2, 0.1, PATINA); drum(6.36, 9.95, 0, 0, BRONZE); drum(9.95, 10.12, 0.05, 0.13, PATINA); drum(10.12, 10.42, 0.06, 0.06, 0x3c342f); drum(10.42, 11.25, 0.01, 0.01, BRONZE); drum(11.25, 11.5, 0.06, 0.18, PATINA); drum(11.5, 14.95, 0, 0, BRONZE); drum(14.95, 15.2, 0.07, 0.2, PATINA); drum(15.2, 16.1, 0.03, 0.03, 0x574d45); drum(16.1, 16.36, 0.08, 0.2, PATINA); drum(16.36, 17.65, -0.02, -0.02, 0x3c342f); drum(17.65, 18.0, 0.05, 0.16, BRONZE); drum(18.0, 18.35, 0.2, 0.34, 0x3c342f); drum(18.35, 18.55, 0.42, 0.42, 0x5d6b60);
  for (const t of [0.42, -0.42, -1.26, -2.1]) { p.frame(tx + Math.cos(t) * (r - 0.05), 0, tz - Math.sin(t) * (r - 0.05), t); if (t > -1) { sash(p, 0, 6.5, 0, 1.12, 3.35, t < 0); sash(p, 0, 11.65, 0, 1.12, 3.1, t > 0, true); } for (const e of [0.27, -0.27]) D.box(0.06, 17.02, e, 0.06, 1.05, 0.4, DARKGLASS, M.GLASS, 'k'); D.tube([[0.12, 15.65, 0.5], [0.13, 15.8, 0.3], [0.14, 15.6, 0.12], [0.15, 15.8, 0], [0.14, 15.6, -0.12], [0.13, 15.8, -0.3], [0.12, 15.65, -0.5]], [0.03, 0.05, 0.05, 0.06, 0.05, 0.05, 0.03], 5, PATINA); }
  for (const t of [0.8, 0, -0.84, -1.68]) { for (const e of [-0.13, 0, 0.13]) { p.frame(tx, 0, tz, t + e); if (t > -1) D.box(r + 0.03, 8.1, 0, 0.12, 3.4, 0.14, 0x3c342f, 0, 'k'); D.cyl(r + 0.05, 0, 11.6, 14.3, 0.085, 0.085, 7, e ? 0x5d5249 : 0x3c342f); if (!e) { D.box(r + 0.08, 14.5, 0, 0.24, 0.34, 0.7, 0x5d5249); D.box(r + 0.06, 9.72, 0, 0.18, 0.28, 0.62, PATINA); D.cyl(r + 0.02, 0, 16.4, 17.6, 0.1, 0.1, 7, 0x5d5249); } } }
  for (let i = 0; i < 14; i++) { p.frame(tx, 0, tz, 0.8 - i * 0.125); D.box(r + 0.04, 10.83, 0, 0.08, 0.7, 0.13, 0x695d52, 0, 'k'); }
  p.frame(); stage(D, tx, tz, 18.55, 23.8, r + 0.42, 0.15, N / 2, 0x55625c, G); for (let i = 0; i < N / 2; i++) { const t = (i / (N / 2)) * Math.PI * 2; bar(D, [tx + Math.cos(t) * (r + 0.42), 18.57, tz + Math.sin(t) * (r + 0.42)], [tx + Math.cos(t) * 0.15, 23.82, tz + Math.sin(t) * 0.15], 0.05, 0x6f7f76); }
  D.cyl(tx, tz, 23.7, 24.0, 0.2, 0.16, 10, PATINA); D.cyl(tx, tz, 24.0, 24.9, 0.13, 0.04, 8, PATINA); D.ball(tx, 24.95, tz, 0.1, 0.13, 0.1, 8, PATINA); D.cyl(tx, tz, 25.0, 25.35, 0.03, 0.01, 6, PATINA); p.block(Array.from({ length: 10 }, (_, i): XZ => [tx + Math.cos((-i / 10) * Math.PI * 2) * r, tz + Math.sin((-i / 10) * Math.PI * 2) * r]), 5.1, 21.5);

  // Black iron below: pilasters, tall panes, an orange awning, an oval sign on cables.
  D.box(0.1, 2.6, m, 0.2, 6.2, b - a, BLACK, 0, 'kb'); D.box(0.3, 5.42, m, 0.6, 0.5, b - a, 0x2a2e30); D.box(0.36, 5.13, m, 0.72, 0.12, b - a, 0x35393c);
  p.board(b - a - 0.7, 5.0, (c, w, h) => { const u = w / (b - a - 0.7); box(c, 0, 0, w, h, '#1b1d1f'); for (const [x, n, door] of [[0.1, 2, 0], [2.6, 2, 0], [5.1, 2, 1], [7.6, 2, 0]] as number[][]) { for (let i = 0; i < n; i++) { const X = (x + 0.08 + i * 1.18) * u; lamplight(c, X, h * 0.05, u * 1.08, h * 0.24, '#3c4a4e'); lamplight(c, X, h * 0.33, u * 1.08, h * (door ? 0.62 : 0.5), '#35302a'); if (door) { box(c, X + u * 0.06, h * 0.75, u * 0.96, h * 0.2, '#26292b'); box(c, X + (i ? u * 0.12 : u * 0.86), h * 0.62, u * 0.05, h * 0.11, '#c9a24a'); } else { box(c, X + u * 0.52, h * 0.05, u * 0.05, h * 0.78, '#1b1d1f'); box(c, X, h * 0.86, u * 1.08, h * 0.1, '#26292b'); } } } write(c, '1612', 8.8 * u, h * 0.16, u * 0.8, h * 0.08, '#efe4c8', { lit: true }); }, 0.225, 2.55, m + 0.05, { px: 72 });
  for (const z of [a + 0.33, 12.0, 14.5, 17.0]) { D.box(0.34, 2.4, z, 0.3, 5.6, z < 10 ? 0.6 : 0.26, 0x24282b, 0, 'kb'); for (const e of z < 10 ? [0.2, 0.07, -0.07, -0.2] : [0.05, -0.05]) D.box(0.5, 2.7, z + e, 0.05, 4.6, 0.05, 0x3a3f43, 0, 'k'); D.box(0.42, 5.0, z, 0.42, 0.2, z < 10 ? 0.72 : 0.38, 0x35393c); }
  { const T = p.thin, o = 0xd9683a, y = 3.7, e = 2.55, q = 1.5, u = 17.6, v = 14.75; T.quad([0.4, y, u], [q, e, u], [q, e, v], [0.4, y, v], o, M.FABRIC); for (const s of [u, v]) T.quad([0.4, y, s], [0.4, e, s], [q, e, s], [q, e, s], o, M.FABRIC); for (let i = 0; i < 9; i++) { const s = u - ((u - v) * i) / 9, t = u - ((u - v) * (i + 1)) / 9; T.quad([q, e, s], [q, e - 0.22, s - 0.04], [q, e - 0.22, t + 0.04], [q, e, t], o, M.FABRIC); } }
  D.beam([0.4, 4.85, 16.9], [2.0, 4.85, 16.9], 0.05, IRON); for (const x of [1.0, 1.75]) D.beam([x, 4.85, 16.9], [x, 4.3, 16.9], 0.025, IRON); p.frame(1.4, 3.95, 16.9, -Q); for (const s of [1, -1]) { const n = 18; for (let i = 0; i < n; i++) { const f = (j: number) => [s * 0.05, Math.sin((j / n) * 6.2832) * 0.42, Math.cos((j / n) * 6.2832) * 0.66], g = (j: number) => { const k = f(j); return [-k[0], k[1], k[2]]; }; D.quad([s * 0.05, 0, 0], [s * 0.05, 0, 0], f(i), f(i + 1), 0x7b3b26); if (s > 0) D.quad(f(i), f(i + 1), g(i + 1), g(i), 0x7b3b26); } } p.frame();
  for (const s of [1, -1]) p.board(1.2, 0.74, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#efdcb8'; c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.49, h * 0.48, 0, 0, 7); c.fill(); write(c, 'Cantina', w / 2, h * 0.52, w * 0.74, h * 0.34, '#7b3b26', { font: SERIF, weight: 800, italic: true }); }, 1.4, 3.95, 16.9 + s * 0.075, { a: -s * Q, cut: true, key: 'cantina', px: 130 });
  p.box(1.0, 0.3, a + 1.6, 0.45, 0.62, 1.7, 0x2b2420, M.BOARDS, 'b'); for (let i = 0; i < 12; i++) D.ball(0.9 + (i % 2) * 0.2, 0.68 + (i % 3) * 0.05, a + 0.88 + i * 0.13, 0.15, 0.15, 0.15, 5, potted([0x9c2f5a, 0x5a7f3c, 0x5a7f3c])[i % 3], M.FOLIAGE);
}

// ------------------------------------------------ red brick up to the alley ----
function apartments(p: Place, a: number, b: number) {
  const D = p.draw, F = 0.78, m = (a + b) / 2, brick = 0xb5603f, clay = 0xc8876a, H = 19.9, L = b - a; skin(p, a, b, 4.95, H - 0.3, brick, B, F); D.box(0.36, H - 0.12, m, 1.0, 0.4, L + 0.1, 0xcfc7ba, CUT); D.box(-0.1, 19.3, m, 0.3, 1.2, L, brick, B, 'b');
  D.box(F / 2 + 0.03, 2.2, m, F + 0.06, 5.2, L + 0.06, 0xd3cdc2, CUT, 'kb'); D.box(F / 2 + 0.1, 4.86, m, F + 0.22, 0.2, L + 0.16, 0xe2ddd3, 0, 'k'); D.box(F / 2 + 0.06, 0.2, m, F + 0.13, 1.2, L + 0.1, 0x8f8a84, CUT, 'kb');
  const w = 2.85, pier = (L - w * 3) / 4;
  for (let i = 0; i < 3; i++) {
    const z = b - pier - w / 2 - i * (w + pier);
    for (const [j, y] of [6.8, 11.2, 15.55].entries()) {
      D.box(F + 0.02, y + 1.35, z, 0.05, 2.85, w, 0x241f1e, 0, 'k'); for (const s of [0.72, -0.72]) opening(D, F + 0.03, y, z + s, 1.3, 2.68, { frame: 0x2b2422, on: (i * 2 + j * 3 + (s > 0 ? 1 : 0)) % 5 === 1 }); D.box(F + 0.1, y - 0.12, z, 0.26, 0.16, w + 0.2, 0xd39a7c, 0, 'k'); D.box(F + 0.07, y + 2.84, z, 0.18, 0.14, w + 0.16, 0xd39a7c, 0, 'k');
      // Panel of terra cotta with a round flower and a scroll to each side.
      const v = y - 0.92; D.box(F + 0.03, v, z, 0.08, 1.4, w, clay, CUT, 'k'); for (const e of [0.64, -0.64]) D.box(F + 0.09, v + e, z, 0.07, 0.08, w, 0xd9a184, 0, 'k'); for (const e of [w / 2 - 0.05, 0.05 - w / 2]) D.box(F + 0.09, v, z + e, 0.07, 1.3, 0.08, 0xd9a184, 0, 'k');
      hoop(p, F + 0.09, v, z, 0.36, 0.05, 0xdba78c, 0, 12); hoop(p, F + 0.09, v, z, 0.17, 0.04, 0xdba78c, 0, 9); bead(D, F + 0.08, v, z, 0.07, 0.09, 0.09, 0xdba78c); for (const s of [1, -1]) D.tube([[F + 0.09, v - 0.3, z + s * 0.5], [F + 0.1, v + 0.12, z + s * 0.72], [F + 0.1, v + 0.3, z + s * 0.98], [F + 0.1, v + 0.12, z + s * 1.16], [F + 0.1, v - 0.02, z + s * 1.0], [F + 0.09, v + 0.06, z + s * 0.92]], [0.03, 0.05, 0.05, 0.045, 0.04, 0.03], 4, 0xdba78c, 0, false);
    }
    // Below it a shop window behind stone piers.
    D.box(F + 0.07, 1.95, z, 0.08, 3.5, w + 1.0, 0x2b2422, 0, 'k'); p.board(w + 0.8, 3.3, (c, W, h) => { box(c, 0, 0, W, h, '#2b2422'); const door = i === 1; for (let j = 0; j < 3; j++) { const x = W * (0.02 + j * 0.327), u = W * 0.305; lamplight(c, x, h * 0.04, u, h * 0.2, '#4a4440'); if (door && j === 1) { lamplight(c, x + u * 0.1, h * 0.3, u * 0.8, h * 0.6, '#38332f'); box(c, x + u * 0.78, h * 0.55, u * 0.06, h * 0.16, '#c9a24a'); } else { lamplight(c, x, h * 0.28, u, h * 0.66, i ? '#4a4038' : '#8c2420'); } } if (i === 0) { write(c, 'NOTHING IS', W * 0.5, h * 0.45, W * 0.86, h * 0.17, '#ffe2c0', { lit: true }); write(c, 'REHEARSED', W * 0.5, h * 0.68, W * 0.86, h * 0.17, '#ffe2c0', { lit: true }); } if (i === 2) for (let j = 0; j < 9; j++) box(c, W * (0.05 + (j % 3) * 0.327 + (j > 5 ? 0.12 : 0)), h * (0.7 - (j % 2) * 0.08), W * 0.09, h * 0.24, ['#7a4b3a', '#c9a878', '#4b6a72'][j % 3]); }, F + 0.12, 1.98, z, { px: 64 });
  }
}

// -------------------------------------------------------------- the corner ----
/** The block by North Avenue: large arches and small ones in brown brick under a row of low windows and a deep band of stone. Measured from a photo by night. `A` are the arches: how far from the reader's left, and half their width. */
function arches(q: Place, L: number, A: [number, number][], doors: Record<number, string>): Pool[] {
  const lit: Pool[] = [];
  const E = q.draw, brick = 0x8f6c55, stone = 0xd8d0c0, pale = 0xe6dfd0, S = 7.27, Z = (u: number) => L / 2 - u, over = 0.36, band = (y: number, h: number, d: number, c = stone, code: number = CUT) => E.box(d / 2, y, 0, d, h, L + d * 2, c, code, 'k');
  skin(q, -L / 2, L / 2, -0.4, 12.6, brick, B, 0.16); E.box(0.2, 0.05, 0, 0.4, 0.95, L + 0.5, 0xb7b0a2, CUT, 'kb'); band(10.95, 0.55, 0.34); band(11.3, 0.16, 0.52, pale, 0); band(10.7, 0.1, 0.42, pale, 0); band(13.1, 1.16, 0.34); band(12.56, 0.12, 0.42, pale, 0); band(13.66, 0.14, 0.5, pale, 0); E.box(-0.1, 13.3, 0, 0.5, 0.86, L, stone, CUT);
  const ends = A.flatMap(([u, r]) => [u - r - 0.02, u + r + 0.02]), piers: XZ[] = [[0, ends[0]]]; for (let i = 1; i < ends.length; i += 2) piers.push([ends[i], ends[i + 1] ?? L]);
  piers.forEach(([u, v], i) => {
    const w = v - u, z = Z((u + v) / 2), o = i === 0 || i === piers.length - 1 ? 0.2 : 0; E.box(0.18, 5.75, z, 0.24, 9.9, w - 0.5 + o, brick, B, 'k'); E.box(0.21, 0.55, z, 0.42, 0.75, w, 0xb7b0a2, CUT, 'kb'); E.box(0.24, 7.1, z, 0.28, 0.34, w, stone, CUT, 'k'); E.box(0.27, 7.29, z, 0.36, 0.1, w + 0.02, pale, 0, 'k'); E.box(0.22, 13.1, z, 0.44, 1.1, w - 0.3, stone, CUT, 'k'); E.box(0.24, 10.95, z, 0.46, 0.62, w - 0.3, stone, CUT, 'k'); E.box(0.12, 11.92, z, 0.24, 1.15, w + 0.3, brick, B, 'k');
    E.box(0.4, 4.45, z, 0.14, 0.94, 0.24, 0xfff0cf, M.LAMP); lit.push({ x: 0.33, y: 5.75, z, w: 1.3, h: 1.7, up: true, c: 0x6e5030 }, { x: 0.33, y: 3.0, z, w: 1.4, h: 1.9, c: 0x7d5c38 }); for (const e of [0.5, 0, -0.5]) E.box(0.41, 4.45 + e, z, 0.2, 0.05, 0.3, 0x2a2420); for (const e of [0.13, -0.13]) E.box(0.46, 4.45, z + e, 0.05, 1.0, 0.03, 0x2a2420);
  });
  A.forEach(([u, r], i) => {
    const z = Z(u), big = r > 2, y = 4.98, bars = 0x2a2420; fill(E, 0.18, y, z, r, S - y, 0x33434c, i % 3 === 1 ? M.WINDOW : M.GLASS, 18); ring(E, 0.15, S, z, r, 0.27, 0, 0.13, pale, CUT, { n: 20, jambs: false });
    for (const e of [0.47, -0.47]) E.box(0.21, y + (S - y + r * 0.88) / 2, z + e * r, 0.06, S - y + r * 0.88, 0.09, bars, 0, 'k'); for (const [h, w] of [[S, 1], [S - 1.15, 1]]) E.box(0.21, h, z, 0.06, 0.09, r * 2 * w, bars, 0, 'k'); E.box(0.23, y + 0.03, z, 0.14, 0.12, r * 2, pale, 0, 'k');
    const t = S + r; E.quad([0.36, t + 0.02, z + 0.16], [0.36, t + 0.02, z - 0.16], [0.36, t + (big ? 0.88 : 0.5), z - 0.26], [0.36, t + (big ? 0.88 : 0.5), z + 0.26], pale, CUT); for (const s of [1, -1]) E.quad([0.36, t + 0.02, z + s * 0.16], [0.14, t + 0.02, z + s * 0.16], [0.14, t + (big ? 0.88 : 0.5), z + s * 0.26], [0.36, t + (big ? 0.88 : 0.5), z + s * 0.26], pale, CUT);
    for (const s of [1, -1]) { E.disc(0.18, 10.02, z + s * r * 0.84, 0.25, 14, 0x241c18); hoop(q, 0.17, 10.02, z + s * r * 0.84, 0.29, 0.045, 0x7a5a45, 0, 12); }
    // A stone panel with a lattice, below it an awning over the shop, or a door with its sign.
    E.box(0.2, 4.31, z, 0.12, 1.26, r * 2, stone, CUT, 'k'); q.board(r * 2 - 0.12, 1.12, (c, w, h) => { box(c, 0, 0, w, h, '#ded6c6'); c.strokeStyle = '#a89f8d'; c.lineWidth = 2; const n = Math.round(w / (h * 0.2)); for (let j = -6; j < n + 1; j++) for (const s of [1, -1]) { c.beginPath(); c.moveTo((w * j) / n + (s < 0 ? h * 1.2 : 0), 0); c.lineTo((w * j) / n + (s < 0 ? 0 : h * 1.2), h); c.stroke(); } c.strokeStyle = '#c3baa8'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); }, 0.27, 4.31, z, { px: 56, key: `lattice${big}` });
    E.box(0.17, 1.95, z, 0.1, 3.5, r * 2, 0x1c1917, 0, 'k'); E.box(0.19, 11.92, z, 0.1, 1.14, r * 1.88, 0x29343b, i % 4 === 2 ? M.WINDOW : M.GLASS, 'k'); for (let j = 1; j < (big ? 4 : 3); j++) E.box(0.25, 11.92, z - r * 0.94 + (r * 1.88 * j) / (big ? 4 : 3), 0.05, 1.14, 0.06, bars, 0, 'k');
    const name = doors[i];
    if (name !== undefined) {
      E.box(0.3, 3.05, z, 0.24, 0.86, r * 2, 0x23392c, 0, 'k'); q.board(r * 2 - 0.1, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#23392c'); const l = name.split('|'); l.forEach((s, j) => write(c, s, w / 2, h * ((j + 0.5) / l.length), w * 0.88, (h / l.length) * 0.72, '#fbf6e8', { lit: true })); }, 0.45, 3.05, z, { px: 90, key: name });
      q.board(r * 2 - 0.1, 2.55, (c, w, h) => { box(c, 0, 0, w, h, '#1c1917'); lamplight(c, w * 0.03, h * 0.04, w * 0.94, h * 0.15, '#4a4138'); for (const x of [0.03, 0.27, 0.51, 0.75]) { const d = x > 0.2 && x < 0.7; lamplight(c, w * x, h * 0.23, w * 0.22, h * (d ? 0.68 : 0.6), '#3f372e'); if (d) box(c, w * (x < 0.4 ? 0.45 : 0.53), h * 0.5, w * 0.02, h * 0.16, '#c9b27a'); } }, 0.235, 1.33, z, { px: 64, key: 'cn-door' });
    } else {
      q.board(r * 2 - 0.1, 2.3, (c, w, h) => { box(c, 0, 0, w, h, '#1c1917'); const n = 3; for (let j = 0; j < n; j++) { const x = (w * j) / n + 4, W = w / n - 8; lamplight(c, x, 4, W, h - 8, '#4b3f33'); c.save(); c.globalCompositeOperation = 'source-atop'; for (let e = 0; e < 2; e++) { const X = x + W * (0.28 + e * 0.44); c.fillStyle = '#2a2420'; c.fillRect(X - 1, 4, 2, h * 0.22); c.fillStyle = '#ffd98f'; c.beginPath(); c.arc(X, h * 0.29, W * 0.07, 0, 7); c.fill(); c.fillStyle = '#5c4632'; c.fillRect(X - W * 0.13, h * 0.7, W * 0.26, h * 0.035); c.fillRect(X - 2, h * 0.7, 4, h * 0.28); } c.restore(); } }, 0.235, 1.7, z, { px: 56, key: `cn-shop${big}` });
      const T = q.thin, g = 0x24382c, w = r + 0.12; T.quad([over, 3.68, z + w], [1.35, 2.74, z + w], [1.35, 2.74, z - w], [over, 3.68, z - w], g, M.FABRIC); T.quad([1.35, 2.74, z + w], [1.35, 2.46, z + w], [1.35, 2.46, z - w], [1.35, 2.74, z - w], g, M.FABRIC); for (const s of [w, -w]) T.quad([over, 3.68, z + s], [over, 2.6, z + s], [1.35, 2.46, z + s], [1.35, 2.74, z + s], g, M.FABRIC);
    }
  });
  return lit;
}

/** The round sign of the alley and the canopy below it, on the North Avenue side: bulbs, stacked chevrons of white neon, and a bill that tells the truth. */
function alleySign(q: Place, z: number) {
  const D = q.draw, y = 3.1, h = 1.5, w = 5.4, d = 2.5, n = 10, X = (t: number) => 0.3 + d * Math.sin(t * Math.PI) ** 0.45, P = (i: number): XZ => { const t = i / n; return [i === 0 || i === n ? 0.3 : X(t), z + w / 2 - w * t]; };
  for (let i = 0; i < n; i++) { const [a, u] = P(i), [b, v] = P(i + 1); D.quad([a, y, u], [b, y, v], [b, y + h + 0.45, v], [a, y + h + 0.45, u], BLACK); D.quad([0.3, y, z], [0.3, y, z], [b, y, v], [a, y, u], 0xd9cba8); D.quad([0.3, y + h + 0.45, z], [0.3, y + h + 0.45, z], [a, y + h + 0.45, u], [b, y + h + 0.45, v], BLACK); for (const e of [0.03, h + 0.42]) { const l = Math.hypot(b - a, v - u), m = Math.max(1, Math.round(l / 0.28)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; bead(D, a + (b - a) * t + 0.03, y + e, u + (v - u) * t, 0.055, 0.055, 0.055, 0xffcf8c, M.SIGN); } } }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const v = z - w * 0.4 + (w * 0.8 * (i + 0.5)) / 6, x = 0.7 + j * 0.62; if (x < X((z + w / 2 - v) / w) - 0.25) D.box(x, y - 0.03, v, 0.12, 0.06, 0.12, 0xffcf8c, M.SIGN, 't'); }
  const lines: Record<number, string[]> = { 2: ['TONIGHT', 'IMPROV'], 5: ['TOMORROW', 'ALSO', 'IMPROV'] }; for (const i of [2, 5]) { const a = P(i), b = P(i + 3), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[0] - a[0], a[1] - b[1]); q.board(l - 0.16, h * 0.82, (c, W, H) => { glow(c, 0, 0, W, H, '#fbf3da'); const L = lines[i]; for (let j = 1; j < 3; j++) box(c, 0, (H * j) / 3, W, 2, '#cfc6ac'); L.forEach((s, j) => write(c, s, W / 2, H * ((j + 0.5) / L.length), W * 0.86, (H / L.length) * 0.66, '#1b1d1f', { weight: 800 })); }, (a[0] + b[0]) / 2 + Math.cos(t) * 0.22, y + 0.72, (a[1] + b[1]) / 2 + Math.sin(t) * 0.22, { a: -t, px: 90 }); }
  q.block(Array.from({ length: n + 1 }, (_, i) => P(n - i)), y, y + h + 0.45);
  // The upright: a black slab with chevrons, and a disc full of bulbs on top.
  D.box(0.75, 6.3, z, 0.9, 3.0, 0.5, BLACK); for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const e = 5.15 + i * 0.27; for (const [a, b] of [[[0.36, e], [0.75, e + 0.16]], [[0.75, e + 0.16], [1.14, e]]]) D.beam([a[0], a[1], z + s * 0.27], [b[0], b[1], z + s * 0.27], 0.045, 0xe6efff, M.SIGN); }
  q.frame(1.0, 8.6, z); for (const s of [1, -1]) { D.tube(Array.from({ length: 25 }, (_, i) => [Math.cos((i / 24) * 6.2832) * 0.82, Math.sin((i / 24) * 6.2832) * 0.82, s * 0.12]), Array(25).fill(0.05), 5, BLACK, 0, false); for (let i = 0; i < 22; i++) bead(D, Math.cos((i / 22) * 6.2832) * 0.82, Math.sin((i / 22) * 6.2832) * 0.82, s * 0.19, 0.05, 0.05, 0.05, 0xffcf8c, M.SIGN); } q.frame(); D.cyl(1.0, z, 7.7, 8.0, 0.2, 0.2, 8, BLACK);
  for (const s of [1, -1]) q.board(1.6, 1.6, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#1b1d1f'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.49, 0, 7); c.fill(); write(c, 'Pipers', W / 2, H * 0.37, W * 0.76, H * 0.27, '#ffe58a', { font: SERIF, weight: 800, italic: true, lit: true }); write(c, 'Alley', W / 2, H * 0.67, W * 0.66, H * 0.27, '#ffe58a', { font: SERIF, weight: 800, italic: true, lit: true }); }, 1.0, 8.6, z + s * 0.1, { a: -s * Q, key: 'pipers', px: 120 });
}

/** The west side of Wells Street north of North Avenue: brown arches at the corner, a stone house with a tower, the club, and red brick up to the alley. */
export function secondCity(k: Kit) {
  const p = k.wall(1253.6, 946.4, 1253.1, 910), y = p.y;
  club(p, -0.8, 9.2); floods(k, p, [4.06, 1.335, -1.335, -4.06].flatMap((e): Pool[] => [{ x: 1.12, y: 3.25, z: 4.2 + e, w: 2.9, h: 3.9, c: 0x7a603c }, { x: 0.7, y: 4.95, z: 4.2 + e, w: 1.6, h: 1.4, round: true, c: 0x5c4a34 }])); house(p, 9.2, 20); apartments(p, -18.2, -0.8);
  const w = k.wall(1255.4, 967.9, 1255, 948.2, y); floods(k, w, arches(w, 19.7, [[4.13, 2.47], [9.85, 1.65], [15.7, 2.5]], { 1: 'COFFEE' })); w.draw.box(-0.66, 6.6, -9.86, 1.64, 14.2, 0.1, 0x8f6c55, B, 'b');
  const n = k.wall(1225, 968.5, 1255.4, 967.9, y); floods(k, n, arches(n, 30.4, [[3.96, 2.46], [9.58, 1.65], [15.2, 2.46], [20.82, 1.65], [26.44, 2.46]], { 1: 'PIPERS ALLEY', 2: '', 3: 'UPSTAIRS|MORE STAGES' })); alleySign(n, 0);
}
