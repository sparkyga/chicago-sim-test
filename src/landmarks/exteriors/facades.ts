import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { edges, mass, spread } from './houses';
import { box, front, glow, lamplight, SANS, SERIF, write, type Draw, type Kit, type Place } from './kit';
import { bar, type XZ } from './roofs';

// The theatres of Lake View. The Vic and Briar Street are skins a hand's breadth in front of the mapped walls and cover all of them, because the
// windows painted on those walls are not where the real ones are. Frame: +x out of the wall, the reader's right is -z.
const G = M.GLOSS, CUT = M.CONCRETE, B = M.BRICK, DARK = 0x1c1f22, GLASS = 0x2b343b;

/** Round arch of stone standing out from x0 to x1: its middle at height y, radius r inside, t thick, on legs down to y - leg. */
export function arch(D: Shape, x0: number, x1: number, y: number, z: number, r: number, t: number, color: number, leg = 0, code = 0, n = 12) {
  const q = (i: number, e: number, x: number) => { const a = (Math.PI * i) / n; return [x, y + Math.sin(a) * e, z - Math.cos(a) * e]; }, R = r + t;
  for (let i = 0; i < n; i++) { D.quad(q(i, r, x1), q(i, R, x1), q(i + 1, R, x1), q(i + 1, r, x1), color, code, true); D.quad(q(i, R, x0), q(i + 1, R, x0), q(i + 1, R, x1), q(i, R, x1), color, code, true); D.quad(q(i, r, x1), q(i + 1, r, x1), q(i + 1, r, x0), q(i, r, x0), color, code, true); }
  if (leg) for (const s of [1, -1]) D.box((x0 + x1) / 2, y - leg / 2, z + s * (r + t / 2), x1 - x0, leg, t, color, code, 'k');
}
/** The opening under it, filled flat. */
export function pane(D: Shape, x: number, y: number, z: number, r: number, leg: number, color: number, code = 0, n = 12) {
  D.quad([x, y - leg, z + r], [x, y - leg, z - r], [x, y, z - r], [x, y, z + r], color, code);
  for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, c = [x, y, z]; D.quad(c, c, [x, y + Math.sin(a) * r, z - Math.cos(a) * r], [x, y + Math.sin(b) * r, z - Math.cos(b) * r], color, code); }
}
/** Corner stones up an edge, long and short in turn. */
export function quoins(D: Shape, x: number, z: number, y0: number, y1: number, color: number, o: { a?: number; b?: number; h?: number; s?: number } = {}) {
  const { a = 0.86, b = 0.56, h = 0.5, s = 0 } = o, n = Math.round((y1 - y0) / h), e = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const w = i % 2 ? b : a; D.box(x, y0 + e * (i + 0.5), z + (s * w) / 2, 0.09, e - 0.05, w, color, CUT, 'k'); }
}
/** Small square blocks under a cornice. */
export function dentils(D: Shape, x: number, y: number, z0: number, z1: number, color: number, step = 0.42, size = 0.2) { for (let z = z0 + step / 2; z < z1; z += step) D.box(x, y, z, size, size, step * 0.52, color, 0, 'kt'); }

/** The Vic: red brick between cream terra cotta, five arches on the street and a long black canopy with red neon lines. */
export function vic(k: Kit) {
  const p = k.wall(-330.1, -2181.2, -329.2, -2154.6), D = p.draw, L = 26.6, red = 0xad5e50, cream = 0xe6dcc0, pale = 0xf0e8d2, H = 16.5, P = 3.96, X = 0.2;
  p.box(X / 2, H / 2 - 0.2, 0, X, H + 0.4, L, red, B, 'kb');
  // Street floor: cream courses with a deep joint between them, an arch in every bay and a window for tickets.
  const bay: Draw = (c, W, h) => {
    box(c, 0, 0, W, h, '#e4dabf'); for (let i = 0; i < 11; i++) box(c, 0, (h * i) / 11, W, h * 0.011, '#a99c80');
    box(c, 0, h * 0.86, W, h * 0.14, '#23211f');
    const r = W * 0.27, x = W / 2, y = h * 0.46;
    c.fillStyle = '#17181a'; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, h); c.lineTo(x - r, h); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r * 0.93, Math.PI, 0); c.lineTo(x + r * 0.93, h); c.lineTo(x - r * 0.93, h); c.clip();
    for (const s of [0, 1]) lamplight(c, x - r * 0.86 + s * r * 0.9, h * 0.55, r * 0.82, h * 0.36, '#38332d');
    lamplight(c, x - r * 0.8, y - r * 0.8, r * 1.6, h * 0.24, '#38332d'); for (const s of [-0.12, 0.1]) box(c, x + r * s, h * 0.7, r * 0.05, h * 0.1, '#c9a24a');
    c.restore();
  };
  const end: Draw = (c, W, h) => { box(c, 0, 0, W, h, '#e4dabf'); for (let i = 0; i < 11; i++) box(c, 0, (h * i) / 11, W, h * 0.011, '#a99c80'); box(c, 0, h * 0.86, W, h * 0.14, '#23211f'); box(c, W * 0.16, h * 0.24, W * 0.68, h * 0.52, '#17181a'); lamplight(c, W * 0.21, h * 0.27, W * 0.58, h * 0.46, '#40464a'); };
  for (let i = 0; i < 5; i++) { const z = (2 - i) * P; p.board(P, 4.9, bay, X + 0.02, 2.45, z, { key: 'vicbay', px: 64 }); arch(D, X, X + 0.16, 4.9 * 0.54, z, P * 0.27, 0.34, DARK, 2.7, G); D.box(X + 0.12, 4.9 * 0.54 + P * 0.27 + 0.22, z, 0.24, 0.62, 0.36, cream, CUT, 'k'); }
  for (const s of [1, -1]) p.board(3.42, 4.9, end, X + 0.02, 2.45, s * 11.6, { key: 'vicend', px: 64 });
  D.box(X + 1.05 / 2, 3.95, 11.6, 1.05, 0.8, 2.3, 0x565c60); p.board(2.2, 0.6, (c, W, h) => { box(c, 0, 0, W, h, '#565c60'); write(c, 'BOX OFFICE', W / 2, h / 2, W * 0.8, h * 0.5, '#f4efe2', { font: SANS, weight: 700 }); }, X + 1.07, 3.95, 11.6);
  D.box(X + 0.14, 5.1, 0, 0.36, 0.42, L + 0.2, cream, CUT, 'k'); D.box(X + 0.2, 5.36, 0, 0.5, 0.14, L + 0.3, pale, 0, 'k');
  for (let i = -4; i <= 4; i += 2) D.box(X + 0.02, 5.75, i * 2.8, 0.05, 0.2, 0.2, pale, 0, 'k');
  // Upper floors: five bays between fluted columns, a hooded window and a carved drop in each.
  D.box(X + 0.12, 6.2, 0, 0.3, 0.3, P * 5 + 0.9, cream, CUT, 'k');
  const post = (z: number) => {
    D.box(X + 0.16, 6.62, z, 0.36, 0.55, 0.74, cream, CUT, 'k'); D.box(X + 0.12, 9.4, z, 0.26, 5.1, 0.54, cream, CUT, 'ktb'); for (const e of [-0.16, 0, 0.16]) D.box(X + 0.255, 9.4, z + e, 0.03, 4.9, 0.05, 0xcabd9c, 0, 'ktb');
    for (const [y, w, d] of [[12.0, 0.6, 0.34], [12.2, 0.72, 0.42], [12.4, 0.84, 0.5]]) D.box(X + d / 2 - 0.02, y, z, d, 0.2, w, y > 12.1 && y < 12.3 ? 0xd8ccac : pale, 0, 'k');
  };
  for (let i = 0; i <= 5; i++) { const z = (i - 2.5) * P; if (i === 0 || i === 5) post(z); else { post(z - 0.36); post(z + 0.36); } }
  for (let i = 0; i < 5; i++) {
    const z = (i - 2) * P;
    D.box(X + 0.07, 8.2, z, 0.14, 3.7, 2.36, cream, CUT, 'k'); D.box(X + 0.16, 7.72, z, 0.04, 2.6, 1.5, 0x2b343b, (i * 3) % 5 < 2 ? M.WINDOW : M.GLASS, 'ktb'); D.box(X + 0.19, 7.72, z, 0.05, 0.1, 1.5, 0x3a3632); D.box(X + 0.18, 7.72, z, 0.05, 2.6, 0.07, 0x3a3632);
    D.box(X + 0.3, 9.86, z, 0.62, 0.16, 2.5, pale, 0, 'k'); D.box(X + 0.22, 9.68, z, 0.44, 0.22, 2.3, cream, CUT, 'k'); for (const s of [1, -1]) D.box(X + 0.22, 9.3, z + s * 0.95, 0.3, 0.6, 0.22, 0xd8ccac, 0, 'k');
    D.box(X + 0.05, 11.1, z, 0.1, 1.5, 0.34, pale, 0, 'k'); D.ball(X + 0.1, 11.72, z, 0.12, 0.24, 0.19, 8, pale); D.box(X + 0.08, 12.05, z, 0.14, 0.14, 0.56, cream, 0, 'k');
  }
  for (const s of [1, -1]) { quoins(D, X + 0.04, s * (L / 2), 5.5, 12.5, cream, { s: -s }); quoins(D, X + 0.04, s * 10.35, 5.5, 12.5, cream, { s: 1 * s, a: 0.4, b: 0.24 }); }
  // Entablature, then the brick parapet with a thin line of cream.
  D.box(X + 0.12, 12.75, 0, 0.3, 0.5, L + 0.1, cream, CUT, 'k'); D.box(X + 0.08, 13.25, 0, 0.22, 0.6, L + 0.06, 0xdccfae, CUT, 'k'); dentils(D, X + 0.26, 13.66, -L / 2, L / 2, pale); D.box(X + 0.3, 13.88, 0, 0.66, 0.24, L + 0.4, pale, 0, 'k');
  D.box(X + 0.03, 14.75, 0, 0.08, 0.16, L, cream, 0, 'k'); for (let i = 0; i < 6; i++) { const z = (i - 2.5) * 4.6; D.quad([X + 0.03, 15.3, z + 0.2], [X + 0.03, 15.1, z], [X + 0.03, 15.3, z - 0.2], [X + 0.03, 15.5, z], pale); }
  D.box(X / 2 + 0.03, H + 0.06, 0, X + 0.2, 0.16, L + 0.1, 0x6d655a);
  // The canopy.
  const w = 19, cz = -3.5, d = 3, y = 4.1, h = 1.1;
  p.box(X + d / 2, y + h / 2, cz, d, h, w, 0x141416);
  for (const e of [0.18, 0.5, 0.82]) { D.box(X + d + 0.03, y + h * e, cz - 1.6, 0.05, 0.07, w - 3.4, 0xff3a2e, M.SIGN, 'k'); D.box(X + d / 2, y + h * e, cz - w / 2 - 0.03, d - 0.1, 0.07, 0.05, 0xff3a2e, M.SIGN); }
  const nx = 4, nz = 15; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) D.ball(X + (d * (i + 0.5)) / nx, y - 0.05, cz - w / 2 + (w * (j + 0.5)) / nz, 0.09, 0.09, 0.09, 6, 0xfff1cf, M.LAMP);
  const led: Draw = (c, W, h2) => { box(c, 0, 0, W, h2, '#3a0d0c'); glow(c, W * 0.03, h2 * 0.08, W * 0.94, h2 * 0.84, '#c22a22'); write(c, 'TONIGHT', W / 2, h2 * 0.32, W * 0.8, h2 * 0.3, '#ffe9d8', { weight: 700 }); write(c, 'DOORS 7  SHOW 8', W / 2, h2 * 0.7, W * 0.84, h2 * 0.24, '#ffe9d8', { weight: 700 }); };
  D.box(X + d - 0.08, y + h / 2 + 0.1, cz + w / 2 - 1.65, 0.24, h + 0.3, 3.3, 0x3a0d0c); p.board(3.2, h + 0.2, led, X + d + 0.055, y + h / 2 + 0.1, cz + w / 2 - 1.65, { px: 100, key: 'vicled' }); p.board(2.7, h, led, X + d / 2, y + h / 2, cz + w / 2 + 0.03, { a: -Math.PI / 2, key: 'vicled' });
  D.tube([[X + d - 0.06, y + 1.15, cz - 3.4], [X + d + 0.22, y + 1.15, cz - 3.4]], [1.05, 1.05], 24, 0xd8d2c4);
  p.board(2, 2, (c, W, h2) => { c.clearRect(0, 0, W, h2); c.translate(W / 2, h2 / 2); c.fillStyle = '#f7f3e8'; c.beginPath(); c.arc(0, 0, W * 0.5, 0, 7); c.fill(); c.strokeStyle = '#b3271f'; c.lineWidth = W * 0.035; c.beginPath(); c.arc(0, 0, W * 0.44, 0, 7); c.stroke(); c.fillStyle = '#b3271f'; for (let i = 0; i < 16; i++) { c.save(); c.rotate((i / 16) * Math.PI * 2); c.beginPath(); c.moveTo(-W * 0.035, -W * 0.4); c.lineTo(W * 0.035, -W * 0.4); c.lineTo(0, -W * 0.27); c.fill(); c.restore(); } c.fillStyle = '#f7f3e8'; write(c, 'VIC', 0, 0, W * 0.5, h2 * 0.28, '#17181a', { weight: 900 }); }, X + d + 0.235, y + 1.15, cz - 3.4, { px: 110, key: 'vicstar', cut: true });
  for (const z of [5.3, 1.5, -2.5, -6.5, -10.5, -12.5]) D.beam([X + 0.1, 12.2, z], [X + d - 0.3, y + h, z], 0.07, 0x8a3a30);
  // The square sign over the north end, read from both sides.
  const sz = 11.5; D.box(X + 1.95, 9.5, sz, 2.7, 2.7, 0.66, 0x151618); for (const e of [8.4, 11.1]) D.beam([0.1, e, sz], [X + 0.7, e, sz], 0.1, 0x2a2d30); D.beam([X + 0.1, 12.6, sz], [X + 3.1, 10.9, sz], 0.05, 0x2a2d30);
  for (const s of [1, -1]) p.board(2.5, 2.5, (c, W, h2) => { glow(c, 0, 0, W, h2, '#f3efe6'); c.strokeStyle = '#e0452f'; c.lineWidth = W * 0.02; c.strokeRect(W * 0.045, W * 0.045, W * 0.91, h2 * 0.91); const f = { font: "'Trebuchet MS', Arial, sans-serif", weight: 800 }; write(c, 'the', W * 0.66, h2 * 0.27, W * 0.5, h2 * 0.25, '#b3272d', f); write(c, 'vic', W * 0.68, h2 * 0.53, W * 0.5, h2 * 0.25, '#b3272d', f); write(c, 'theatre', W * 0.5, h2 * 0.79, W * 0.78, h2 * 0.2, '#b3272d', f); }, X + 1.95, 9.5, sz + s * 0.345, { a: (-s * Math.PI) / 2, key: 'vicsign', px: 110 });
  p.block([[0.6, sz - 0.33], [3.5, sz - 0.33], [3.5, sz + 0.33], [0.6, sz + 0.33]], 8.1, 10.9);
}

/** Briar Street Theatre, after photos: a stable of 1901 for a department store's delivery horses. A dark brick box, plain below and grooved above,
 *  small windows in groups under a deep cornice, and a way in of grey limestone. */
export function briar(k: Kit) {
  const p = k.wall(73.36, -2110.27, 73.93, -2087.4), n = k.wall(111.17, -2111.19, 73.36, -2110.27, p.y), brick = 0xa4705a, clay = 0xad765c, line = 0x67443a, lime = 0xcfcabd, H = 10.9, X = 0.12;
  const R: XZ[] = [[73.36, -2110.27], [73.93, -2087.4], [111.73, -2088.33], [111.17, -2111.19]]; edges(k, R, p.y, (q, l, i) => { if (i === 0 || i === 3) return; q.draw.box(0, H / 2 - 0.3, 0, 0.1, H + 0.6, l + 0.04, 0xa88468, B, 'kbt'); q.draw.box(0, H + 0.04, 0, 0.3, 0.14, l + 0.1, clay); }); mass(k, R, p.y, -1, H - 0.7, 0x77716a);
  const side = (q: Place, L: number, up: [number, number][], low: [number, number, number, number][]) => {
    const D = q.frame().draw; q.box(X / 2, H / 2 - 0.2, 0, X, H + 0.4, L + 0.1, brick, B, 'kb');
    // A moulding at the height of the sills, a heavier one between the floors, grooves above it.
    for (const [y, h, d] of [[1.2, 0.16, 0.1], [5.45, 0.14, 0.12], [5.62, 0.2, 0.24], [5.8, 0.14, 0.16]]) D.box(X + d / 2, y, 0, d, h, L + 0.1 + d * 2, clay, 0, 'k');
    for (let i = 0; i < 9; i++) D.box(X + 0.006, 6.35 + i * 0.29, 0, 0.012, 0.045, L + 0.12, line, 0, 'k');
    const disc = Math.round(L / 3.7); for (let i = 0; i < disc; i++) { const z = -L / 2 + (L * (i + 0.5)) / disc; D.tube([[X, 9.05, z], [X + 0.05, 9.05, z]], [0.27, 0.27], 14, clay); }
    // The cornice is of dark sheet metal, and brick goes on above it.
    for (const [y, h, d] of [[9.42, 0.16, 0.16], [9.56, 0.12, 0.34], [9.72, 0.2, 0.62], [9.88, 0.12, 0.78]]) D.box(X + d / 2, y, 0, d, h, L + 0.1 + d * 2, 0x4f453d, 0, 'k');
    D.quad([X + 0.78, 9.94, L / 2 + 0.8], [X + 0.78, 9.94, -L / 2 - 0.8], [X, 10.06, -L / 2], [X, 10.06, L / 2], 0x5e544a); D.box(X / 2 + 0.02, H + 0.04, 0, X + 0.24, 0.14, L + 0.24, clay, CUT);
    for (const [z, m] of up) for (let i = 0; i < m; i++) { const e = z + (i - (m - 1) / 2) * 0.98; D.box(X + 0.02, 6.72, e, 0.05, 1.62, 0.66, 0x2e2a27, 0, 'k'); D.box(X + 0.04, 6.72, e, 0.04, 1.46, 0.52, GLASS, (Math.round(z * 3) + i) % 3 ? M.GLASS : M.WINDOW, 'k'); D.box(X + 0.05, 5.92, e, 0.12, 0.08, 0.76, clay, 0, 'k'); }
    for (const [z, w, y0, y1] of low) { D.box(X + 0.02, (y0 + y1) / 2, z, 0.05, y1 - y0, w, 0x3b322c, M.LOUVER, 'k'); D.box(X + 0.05, y0 - 0.07, z, 0.14, 0.12, w + 0.2, clay, 0, 'k'); for (let i = -3; i <= 3; i++) D.quad([X + 0.02, y1, z - i * (w / 7) + w / 14.5], [X + 0.02, y1, z - i * (w / 7) - w / 14.5], [X + 0.02, y1 + 0.34, z - i * (w / 7) * 1.35 - w / 14.5], [X + 0.02, y1 + 0.34, z - i * (w / 7) * 1.35 + w / 14.5], i % 2 ? clay : 0x9c6a52); }
  };
  side(p, 22.88, [[7.6, 3], [0.2, 3], [-7.4, 3]], [[4.0, 1.15, 1.45, 3.9], [-5.6, 1.05, 1.45, 3.9], [-7.2, 1.05, 1.45, 3.9], [-9.9, 1.05, 1.45, 3.9]]);
  side(n, 37.82, [[-15.9, 2], [-11.4, 3], [-6.6, 2], [-1.8, 3], [3.0, 2], [7.8, 3], [12.6, 2], [16.8, 1]], [[-12.2, 1.1, 1.45, 4.1], [-8.6, 1.0, 1.45, 3.9], [-4.4, 1.0, 1.45, 3.9], [0.2, 1.0, 1.45, 3.9], [5.2, 1.0, 1.45, 3.9], [10.4, 1.0, 1.45, 3.9], [15.4, 1.0, 1.45, 3.9]]);
  // Halsted Street from the corner on: a window for posters, a side door under a stone hood, then the way in.
  const D = p.frame().draw; D.box(X + 0.03, 2.65, 9.0, 0.08, 3.3, 2.0, 0xd9d2c2, 0, 'k'); D.box(X + 0.08, 0.96, 9.0, 0.24, 0.16, 2.3, lime, CUT, 'k');
  p.board(1.8, 3.1, (c, W, h) => { lamplight(c, 0, 0, W, h, '#4a4d4e'); box(c, W * 0.16, h * 0.1, W * 0.68, h * 0.72, '#f3efe4'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = W * 0.03 * Math.sqrt(i); c.fillStyle = ['#2f66c4', '#e0b02f', '#c7407a', '#38a06a'][i % 4]; c.beginPath(); c.arc(W * 0.5 + Math.cos(a) * r, h * 0.42 + Math.sin(a) * r, W * (0.03 + (i % 5) * 0.012), 0, 7); c.fill(); } box(c, W * 0.22, h * 0.7, W * 0.56, h * 0.018, '#3a3a3a'); box(c, W * 0.3, h * 0.74, W * 0.4, h * 0.014, '#8a8a8a'); }, X + 0.085, 2.65, 9.0, { px: 90 });
  D.box(X + 0.02, 1.5, 6.4, 0.06, 3.0, 1.15, 0x4a4038, 0, 'kb'); D.box(X + 0.2, 3.12, 6.4, 0.5, 0.24, 1.6, 0xc4a994, CUT, 'k'); D.box(X + 0.03, 3.72, 6.4, 0.06, 0.8, 1.0, GLASS, M.GLASS, 'k');
  const pz = -1.5; for (const s of [1, -1]) p.box(0.3, 2.6, pz + s * 1.72, 0.6, 5.4, 0.86, lime, CUT, 'kb'); p.box(0.3, 4.1, pz, 0.6, 2.4, 2.6, lime, CUT, 'k'); D.box(0.34, 5.34, pz, 0.72, 0.16, 4.5, 0xdcd7ca); D.box(0.62, 5.02, pz, 0.03, 0.05, 4.1, 0xa8a294);
  p.board(2.6, 2.9, front('dd', { wall: '#2a2622', frame: '#2a2622', glass: '#4a4438', base: '#2a2622' }), X + 0.03, 1.44, pz, { px: 90 }); D.box(0.34, 2.86, pz, 0.4, 0.05, 2.4, 0xfff1cf, M.LAMP);
  // Its name in black letters of iron, one word under the other.
  for (const [t, w, h, y] of [['BRIAR', 1.42, 0.52, 4.62], ['STREET', 1.42, 0.52, 4.05], ['THEATRE', 1.42, 0.24, 3.64]] as [string, number, number, number][]) p.board(w, h, (c, W, q) => { c.clearRect(0, 0, W, q); write(c, t, W / 2, q / 2, W, q, '#1d1c1b', { weight: 900 }); }, 0.63, y, pz, { px: 130, cut: true });
  p.board(0.62, 0.9, (c, W, h) => { box(c, 0, 0, W, h, '#23335c'); glow(c, W * 0.08, h * 0.05, W * 0.84, h * 0.9, '#5a7fc0'); for (let i = 0; i < 4; i++) box(c, W * 0.2, h * (0.2 + i * 0.16), W * (i % 2 ? 0.44 : 0.6), h * 0.05, '#e9eefb'); }, 0.63, 1.85, pz - 1.72, { px: 90 });
  // Stairs come out on the roof at the south end.
  p.box(-2.2, 11.3, -8.6, 2.8, 2.8, 3.4, 0xa87058, B, 'b'); D.box(-2.2, 12.74, -8.6, 3.0, 0.12, 3.6, clay);
  // The big case on Briar Place. The show that filled it left in 2025.
  const N = n.frame().draw, bz = -15.4; n.box(X + 0.22, 5.1, bz, 0.34, 4.1, 2.5, 0x1b1c1f); N.box(X + 0.4, 6.62, bz, 0.03, 0.04, 2.4, 0x55606a);
  n.board(2.36, 3.94, (c, W, h) => {
    box(c, 0, 0, W, h, '#1b1c1f'); write(c, 'BRIAR STREET', W * 0.5, h * 0.09, W * 0.84, h * 0.085, '#f1efe8', { weight: 900, lit: true }); write(c, 'THEATRE', W * 0.5, h * 0.18, W * 0.5, h * 0.045, '#c9c6bd', { weight: 700 });
    glow(c, W * 0.04, h * 0.25, W * 0.92, h * 0.72, '#26337a'); const cx = W / 2, cy = h * 0.6, col = ['#ff4f8b', '#ffd23f', '#3fc6ff', '#ff7a2f', '#7be06a', '#b56bff']; c.save(); c.beginPath(); c.rect(W * 0.04, h * 0.25, W * 0.92, h * 0.72); c.clip(); c.globalAlpha = 0.8;
    for (let i = 0; i < 42; i++) { const a = i * 0.618 * Math.PI * 2, r = W * (0.3 + ((i * 7) % 11) * 0.03), t = 0.05 + ((i * 5) % 4) * 0.012; c.fillStyle = col[i % 6]; c.beginPath(); c.moveTo(cx + Math.cos(a - t) * W * 0.1, cy + Math.sin(a - t) * W * 0.1); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(a + t) * W * 0.1, cy + Math.sin(a + t) * W * 0.1); c.fill(); c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, W * (0.012 + ((i * 3) % 5) * 0.006), 0, 7); c.fill(); }
    c.restore(); for (const [t, y] of [['THE PAINT', 0.55], ['HAS DRIED', 0.65]] as [string, number][]) write(c, t, cx, h * y, W * 0.72, h * 0.085, '#ffffff', { weight: 900, lit: true, outline: '#1a2050' });
  }, X + 0.41, 5.1, bz, { px: 110 });
}

/** One wide workshop window: `cols` by `rows` panes in dark bars, the outer lights and the middle one parted by thicker ones. Some have their blinds down. */
function works(D: Shape, x: number, y: number, z: number, w: number, h: number, cols: number, rows: number, code: number, frame = 0x3b342d, blind = false) {
  D.box(x + 0.03, y + h / 2, z, 0.06, h + 0.06, w + 0.06, frame, 0, 'k'); const u = w / cols;
  D.box(x + 0.065, y + h / 2, z, 0.02, h - 0.12, w - 0.12, blind ? 0xcfcbbd : GLASS, blind ? 0 : code, 'kblrt');
  for (let i = 1; i < cols; i++) D.box(x + 0.09, y + h / 2, z - w / 2 + u * i, 0.05, h, i === 1 || i === cols - 1 ? 0.13 : 0.06, frame, 0, 'ktb'); for (let j = 1; j < rows; j++) D.box(x + 0.09, y + (h * j) / rows, z, 0.05, 0.06, w, frame, 0, 'klr');
}
/** The Athenaeum, after photos: two wings of red brick and yellow limestone with wide workshop windows. Between them a lobby of dark metal and glass under a
 *  flat canopy, an elevator shaft in pale panels, and the name in red neon on an upright frame. */
export function athenaeum(k: Kit) {
  const y = k.ground(-1151, -1719), brick = 0xa06a55, lime = 0xd9cba4, dark = 0x3a322c, H = 17.4, X = 0.1;
  const R: XZ[] = [[-1218.68, -1732.39], [-1218.14, -1704.05], [-1192.08, -1704.44], [-1192.09, -1703.38], [-1184.77, -1703.47], [-1184.66, -1698.44], [-1155.25, -1698.97], [-1155.43, -1714.37], [-1161.4, -1714.35], [-1161.52, -1724.1], [-1155.65, -1724.12], [-1155.83, -1739.67], [-1185.55, -1739.14], [-1185.45, -1734.11], [-1193.22, -1734.02], [-1193.22, -1732.8]];
  /** Curved hood of limestone over a window, its field filled with brick and a small tablet. */
  const hood = (D: Shape, z: number, yy: number, w: number) => { const q: XZ[] = [[-0.5, 0], [-0.36, 0.1], [-0.27, 0.42], [-0.2, 0.92], [-0.17, 1], [0.17, 1], [0.2, 0.92], [0.27, 0.42], [0.36, 0.1], [0.5, 0]]; for (let i = 0; i + 1 < q.length; i++) bar(D, [X + 0.1, yy + q[i][1] * 0.95, z + q[i][0] * w], [X + 0.1, yy + q[i + 1][1] * 0.95, z + q[i + 1][0] * w], 0.17, lime, CUT); D.box(X + 0.04, yy + 0.4, z, 0.08, 0.26, w * 0.24, lime, 0, 'k'); D.box(X + 0.1, yy - 0.16, z, 0.2, 0.3, w + 0.24, lime, CUT, 'k'); };
  /** A shield between two tablets, on the band under the windows of the top floor. */
  const arms = (D: Shape, z: number, yy: number, w: number) => {
    D.tube([[X, yy + 0.12, z], [X + 0.13, yy + 0.12, z]], [[0.3, 0.34], [0.26, 0.3]], 10, lime, CUT); D.quad([X + 0.11, yy - 0.44, z], [X + 0.11, yy - 0.44, z], [X + 0.11, yy + 0.04, z - 0.27], [X + 0.11, yy + 0.04, z + 0.27], lime); for (const [a, c] of [[0.05, 0.34], [0.26, 0.05]]) D.box(X + 0.14, yy + 0.12, z, 0.02, c, a, 0xa8986f, 0, 'k');
    for (const s of [1, -1]) { const e = z + s * w * 0.32; D.box(X + 0.05, yy, e, 0.1, 0.8, 0.52, lime, CUT, 'k'); for (const m of [-0.12, 0, 0.12]) D.box(X + 0.105, yy, e + m, 0.02, 0.54, 0.05, 0xa8986f, 0, 'k'); for (const [h, l] of [[0.16, 0.3], [-0.2, 0.24]]) { D.box(X + 0.03, yy + h, z + s * w * 0.175, 0.06, 0.17, l, lime, 0, 'k'); D.box(X + 0.03, yy + h, z + s * w * 0.45, 0.06, 0.17, l, lime, 0, 'k'); } }
  };
  /** A wing's wall: a stone foot, three floors of windows between pairs of flat piers, stone tablets against the sky. */
  const wing = (q: Place, L: number, n: number, rich: boolean, seed: number) => {
    const D = q.draw, u = L / n, w = Math.min(3.3, u - 1.75);
    D.box(X / 2 - 0.02, H / 2 - 0.2, 0, X + 0.04, H + 0.4, L + 0.08, brick, B, 'kbt'); D.box(0.12, 0.75, 0, 0.3, 2.3, L + 0.24, 0xc5bb9c, M.STONE, 'kb'); D.box(0.16, 1.98, 0, 0.42, 0.2, L + 0.36, lime, CUT, 'k');
    D.box(X + 0.03, 10.35, 0, 0.06, 0.24, L + 0.06, lime, 0, 'k'); D.box(X / 2 + 0.02, H + 0.05, 0, X + 0.3, 0.16, L + 0.2, lime, CUT);
    for (let i = 0; i < n; i++) {
      const z = -L / 2 + u * (i + 0.5), s = i * 3 + seed;
      D.box(0.28, 1.0, z, 0.04, 0.72, w * 0.8, 0x2a2622, M.LOUVER, 'k');
      works(D, X, 2.75, z, w, 2.95, 4, 1, s % 3 === 1 ? M.WINDOW : M.GLASS, dark); D.box(X + 0.1, 4.95, z, 0.07, 0.16, w, dark, 0, 'klr'); if (s % 2) D.box(X + 0.08, 3.8, z, 0.03, 2.0, w * 0.4, 0xd5d0c0, 0, 'kblrt'); D.box(X + 0.08, 2.62, z, 0.18, 0.18, w + 0.2, lime, CUT, 'k'); hood(D, z, 6.04, w);
      works(D, X, 7.5, z, w, 2.65, 5, 3, s % 4 === 1 ? M.WINDOW : M.GLASS, dark, s % 4 === 2); D.box(X + 0.07, 7.38, z, 0.16, 0.16, w + 0.2, lime, CUT, 'k'); D.box(X + 0.05, 10.32, z, 0.1, 0.3, w + 0.12, lime, CUT, 'k');
      if (rich) arms(D, z, 11.0, w);
      works(D, X, 11.75, z, w, 2.6, 5, 3, s % 3 === 0 ? M.WINDOW : M.GLASS, dark, s % 5 === 3); D.box(X + 0.07, 11.6, z, 0.16, 0.2, w + 0.2, lime, CUT, 'k'); D.box(X + 0.05, 14.52, z, 0.1, 0.3, w + 0.12, lime, CUT, 'k');
      if (rich) { D.box(X + 0.06, 16.5, z, 0.14, 2.3, 0.66, lime, CUT, 'k'); for (const m of [-0.14, 0.14]) D.box(X + 0.135, 16.55, z + m, 0.02, 1.5, 0.07, 0xa8986f, 0, 'k'); D.box(X / 2, H + 0.18, z, X + 0.42, 0.3, 1.5, brick, B, 'b'); D.box(X / 2, H + 0.36, z, X + 0.5, 0.1, 1.6, lime, CUT); }
    }
    for (let i = 0; i <= n; i++) for (const s of i === 0 ? [1] : i === n ? [-1] : [1, -1]) { // piers, in pairs between the bays
      const z = -L / 2 + u * i + s * (i === 0 || i === n ? 0.34 : 0.42); D.box(X + 0.12, 9.2, z, 0.24, 14.4, 0.6, brick, B, 'kb'); D.box(X + 0.18, 2.9, z, 0.36, 1.7, 0.7, brick, B, 'kb'); D.box(X + 0.2, 3.8, z, 0.42, 0.2, 0.76, lime, CUT, 'k');
      if (!rich) D.box(X + 0.13, 14.6, z, 0.3, 0.24, 0.66, lime, 0, 'k'); else if (i === 0 || i === n) { D.box(X + 0.27, 16.1, z, 0.08, 1.4, 0.34, lime, CUT, 'k'); D.box(X + 0.31, 16.1, z, 0.02, 1.0, 0.06, 0xa8986f, 0, 'k'); }
    }
    // Between two bays the piers share one cap of stone, with a long drop hanging from it.
    if (rich) for (let i = 1; i < n; i++) { const z = -L / 2 + u * i; D.box(X + 0.2, 16.35, z, 0.4, 2.5, 1.5, lime, CUT, 'k'); D.box(X + 0.41, 16.3, z, 0.03, 1.7, 0.34, 0xc4b68e, 0, 'k'); for (const m of [-0.12, 0.12]) D.box(X + 0.43, 16.3, z + m, 0.02, 1.7, 0.06, 0xa8986f, 0, 'k'); D.box(X + 0.12, 13.4, z, 0.1, 3.5, 0.1, lime, 0, 'k'); D.box(X + 0.12, 11.6, z, 0.14, 0.24, 0.2, lime, 0, 'k'); D.box(X + 0.14, H + 0.2, z, 0.5, 0.2, 1.6, lime, CUT); }
  };
  edges(k, R, y, (q, l, i) => {
    if (i === 6 || i === 10) wing(q, l, 3, true, i); else if (i === 5 || i === 11) wing(q, l, 6, false, i);
    else { const D = q.draw; D.box(0, H / 2 - 0.3, 0, 0.1, H + 0.6, l + 0.04, 0xa37260, B, 'kbt'); D.box(0.05, H + 0.04, 0, 0.36, 0.14, l + 0.16, 0xb9ad90, 0); if (l > 20) for (const z of spread(l, 5.2)) { D.box(0.14, 8, z + 2.6, 0.26, 15.6, 0.7, 0xa37260, B, 'kb'); D.box(0.08, 13.2, z, 0.08, 1.6, 2.4, GLASS, M.GLASS, 'k'); } if (i === 7 || i === 9) D.box(0.06, 10.35, 0, 0.1, 0.24, l, lime, 0, 'k'); }
  });
  mass(k, R, y, -1, H, 0x6b6660);
  k.at(-1210, -1728, 0, y).box(0, H + 3, 0, 12, 6.4, 7.4, 0xa37260, B, 'b'); // over the stage
  // The shaft stands in the middle of the gap, a little back. Three arms hold the name out over the canopy.
  const p = k.wall(-1155.43, -1714.37, -1155.65, -1724.12, y), D = p.draw, sh = 0xd8d4c4, W0 = 9.75;
  p.box(-4.2, 9.5, -0.9, 3.0, 19, 3.0, sh, 0, 'b'); for (const h of [8.2, 11.8, 15.4]) for (const [x, z, a, b] of [[-2.69, -0.9, 0.02, 3.0], [-4.2, 0.61, 3.0, 0.02], [-4.2, -2.41, 3.0, 0.02]]) D.box(x, h, z, a, 0.05, b, 0xb2ad9c); D.box(-4.2, 19.05, -0.9, 3.16, 0.12, 3.16, 0xc6c1b0);
  const sx = 1.25; for (const h of [9.6, 13.3, 17.0]) { D.beam([-2.7, h - 0.1, -0.9], [sx - 0.6, h + 0.12, -0.9], 0.18, 0x3a2f2c); for (const s of [1, -1]) D.beam([-2.7, h + 0.1, -0.9 + s * 0.8], [-1.6, h, -0.9], 0.1, 0x3a2f2c); }
  p.box(sx, 13.5, -0.9, 1.2, 9.9, 0.16, 0x2b1d1b); for (const s of [1, -1]) { D.beam([sx + s * 0.62, 8.4, -0.9], [sx + s * 0.62, 18.6, -0.9], 0.14, 0x3a2522); p.board(1.1, 9.8, (c, W, h) => { box(c, 0, 0, W, h, '#2b1d1b'); [...'ATHENAEUM'].forEach((t, i) => write(c, t, W / 2, h * (0.062 + i * 0.1095), W * 0.92, h * 0.096, '#ff5644', { lit: true, font: SERIF, weight: 700 })); }, sx, 13.5, -0.9 + s * 0.095, { a: (-s * Math.PI) / 2, key: 'athneon', px: 90 }); }
  // Canopy: dark metal in steps, lamps under it and a string of bulbs along its edge.
  const cw = W0 + 1.0, cd = 8.6, x1 = 2.9; for (const [h, t, o] of [[6.35, 0.3, 0], [6.65, 0.3, 0.12], [6.95, 0.3, 0.26]]) D.box(x1 - cd / 2 + o / 2, h, 0, cd + o, t, x1 > 0 && h < 6.5 ? cw - 0.3 : cw + o, 0x3f3833, 0); p.block([[-0.5, -cw / 2], [x1 + 0.2, -cw / 2], [x1 + 0.2, cw / 2], [-0.5, cw / 2]], 6.2, 7.1); p.block([[-5.6, -W0 / 2], [0, -W0 / 2], [0, W0 / 2], [-5.6, W0 / 2]], 6.2, 7.1);
  for (let i = 0; i < 26; i++) D.ball(x1 - 0.25, 6.16, -cw / 2 + 0.5 + i * ((cw - 1) / 25), 0.05, 0.05, 0.05, 5, 0xffe2a6, M.LAMP); for (const z of [-3.6, -1.2, 1.2, 3.6]) for (const x of [0.4, 1.6]) D.box(x, 6.18, z, 0.3, 0.04, 0.3, 0xfff1cf, M.LAMP);
  // The lobby: three bays of glass from the doors up to the canopy.
  const gx = 0.95, gw = 8.5; p.box(gx - 2.4, 3.1, 0, 4.8, 6.4, gw, 0x2f2b28, 0, 'tbf'); D.box(gx - 0.02, 3.1, 0, 0.06, 6.3, gw, 0x5d5a50, M.WINDOW, 'k');
  for (let i = 0; i <= 3; i++) D.box(gx + 0.06, 3.1, -gw / 2 + (gw * i) / 3, 0.24, 6.3, 0.36, 0x37322d, 0, 'kb'); for (let i = 0; i < 3; i++) { const z = gw * ((i + 0.5) / 3 - 0.5); for (const h of [2.55, 4.85]) D.box(gx + 0.05, h, z, 0.12, 0.13, 2.6, 0x37322d, 0, 'k'); D.box(gx + 0.05, 1.25, z, 0.1, 2.6, 0.12, 0x37322d, 0, 'kb'); for (const s of [1, -1]) { D.box(gx + 0.04, 0.14, z + s * 0.62, 0.08, 0.34, 1.2, 0x37322d, 0, 'kb'); D.box(gx + 0.1, 1.2, z + s * 0.14, 0.05, 0.5, 0.04, 0xb9a36a, G); } }
  for (const s of [1, -1]) for (const h of [2.55, 4.85]) D.box(gx - 2, h, s * (gw / 2 + 0.03), 4, 0.12, 0.06, 0x55504a);
  // Old limestone on both sides of it: cheeks that sweep up to the wings, an urn on each, and a case for the programme.
  for (const s of [1, -1]) {
    const z = s * (gw / 2 + 0.62); p.box(1.35, 1.15, z, 1.05, 2.7, 1.05, 0xc5bb9c, M.STONE, 'b'); D.box(1.35, 2.56, z, 1.25, 0.18, 1.25, lime, CUT); p.box(0.45, 1.6, z, 0.9, 3.6, 0.6, 0xc5bb9c, CUT, 'b');
    for (let i = 0; i < 5; i++) { const t = i / 5, v = (i + 1) / 5, q = (e: number) => 2.6 + 1.3 * (1 - Math.sin((e * Math.PI) / 2)); D.quad([0.05 + t * 0.95, q(t), z + 0.3], [0.05 + v * 0.95, q(v), z + 0.3], [0.05 + v * 0.95, q(v), z - 0.3], [0.05 + t * 0.95, q(t), z - 0.3], lime, CUT, true); for (const e of [0.3, -0.3]) D.quad([0.05 + t * 0.95, 2.4, z + e], [0.05 + v * 0.95, 2.4, z + e], [0.05 + v * 0.95, q(v), z + e], [0.05 + t * 0.95, q(t), z + e], 0xc5bb9c, CUT, true); }
    D.cyl(1.35, z, 2.64, 2.8, 0.24, 0.12, 10, lime, CUT, false); D.cyl(1.35, z, 2.8, 3.2, 0.14, 0.46, 12, lime, CUT, false); D.cyl(1.35, z, 3.2, 3.32, 0.5, 0.5, 12, lime, CUT); D.ball(1.35, 3.3, z, 0.36, 0.2, 0.36, 8, 0x6b8a4c, M.FOLIAGE, 0, 1);
    D.box(1.9, 1.3, z, 0.06, 1.5, 0.8, 0x2a2622, 0, 'k'); p.board(0.7, 1.36, (c, W, h) => { glow(c, 0, 0, W, h, '#efe8d8'); box(c, W * 0.1, h * 0.06, W * 0.8, h * 0.42, s > 0 ? '#7c2f3a' : '#2d5b7a'); write(c, s > 0 ? 'STAGE' : 'CONCERT', W / 2, h * 0.26, W * 0.64, h * 0.1, '#f4ecd6', { font: SERIF, weight: 700 }); for (let i = 0; i < 5; i++) box(c, W * 0.14, h * (0.55 + i * 0.075), W * (i % 2 ? 0.5 : 0.7), h * 0.025, '#4a4640'); }, 1.935, 1.3, z, { px: 110 });
  }
  // Clipped yews along both wings.
  for (const [a, b] of [[-1699.6, -1713], [-1725.6, -1739]]) for (let i = 0; i < 9; i++) { const z = a + ((b - a) * (i + 0.5)) / 9, q = k.at(-1153.9, z, i * 0.7), h = 0.62 + ((i * 7) % 4) * 0.08; q.draw.ball(0, h * 0.7, 0, 0.8, h, 0.7, 8, i % 2 ? 0x4f7040 : 0x5c7d49, M.FOLIAGE); q.post(0, 0, 0.6, 0, h * 1.5); }
}

/** The pawn shop beside the Wieners Circle: its long wall of common brick, with a black sign painted on the end towards the street, belongs to every picture of the place. */
export function pawnshop(k: Kit) {
  const w = k.wall(488.61, -1128.25, 517.2, -1137.89), D = w.draw, L = 30.17, H = 5.3, tan = 0xc0a07c, y = w.y;
  w.box(0.05, H / 2 - 0.2, 0, 0.1, H + 0.4, L, tan, B, 'kb'); D.box(0.08, 0.55, 0, 0.1, 1.5, L + 0.05, 0x9b958a, CUT, 'kb'); D.box(0.02, H + 0.04, 0, 0.36, 0.14, L + 0.1, 0x8d877c, CUT); for (const z of [-3, 4.5, 11]) D.box(0.11, 2.7, z, 0.04, 2.8, 0.05, 0x7a6a5c, 0, 'k');
  w.board(3.7, 3.7, (c, W, h) => {
    box(c, 0, 0, W, h, '#c9a227'); box(c, W * 0.022, h * 0.022, W * 0.956, h * 0.956, '#17171a'); let e = 3; const rnd = () => (e = (e * 16807) % 2147483647) / 2147483647;
    for (const [t, v, s, col] of [['WE', 0.17, 0.2, '#f1efe6'], ['BUY', 0.4, 0.2, '#f1efe6'], ['GOLD', 0.64, 0.22, '#d9ad2a']] as [string, number, number, string][]) write(c, t, W / 2, h * v, W * (t === 'GOLD' ? 0.82 : 0.6), h * s, col, { font: SERIF, weight: 700 });
    c.fillStyle = '#b3362c'; c.beginPath(); for (const [x, v] of [[0.12, 0.83], [0.68, 0.83], [0.68, 0.79], [0.88, 0.865], [0.68, 0.94], [0.68, 0.9], [0.12, 0.9]]) c.lineTo(W * x, h * v); c.fill();
    for (let i = 0; i < 90; i++) { c.fillStyle = i % 3 ? '#2a2928' : '#a58a6a'; c.fillRect(rnd() * W, rnd() * h, W * 0.012, h * 0.006); } // paint comes off a brick wall sooner or later
  }, 0.125, 3.25, -L / 2 + 2.15, { px: 90 });
  const f = k.wall(517.2, -1137.89, 515.23, -1143.69, y), F = f.draw, l = 6.13;
  f.box(0.05, H / 2 - 0.2, 0, 0.1, H + 0.4, l + 0.1, 0x3a3a3c, B, 'kb'); F.box(0.02, H + 0.04, 0, 0.36, 0.14, l + 0.2, 0x55524c, CUT); F.box(0.18, 4.25, 0, 0.2, 1.5, 5.4, 0xd9d5c8, 0, 'k');
  f.board(5.3, 1.4, (c, W, h) => { glow(c, 0, 0, W, h, '#efece0'); write(c, 'CLARK PAWNERS', W / 2, h * 0.32, W * 0.92, h * 0.38, '#a8231c', { font: SERIF, weight: 700 }); write(c, 'LOANS   BUY   SELL', W / 2, h * 0.74, W * 0.84, h * 0.24, '#1f3f86', { font: SANS, weight: 700 }); }, 0.295, 4.25, 0, { px: 100 });
  f.board(4.4, 0.42, (c, W, h) => { box(c, 0, 0, W, h, '#1d3a63'); write(c, 'JEWELRY REPAIRED', W / 2, h / 2, W * 0.86, h * 0.6, '#d9b23a', { weight: 700 }); }, 0.12, 3.15, 0.3, { px: 90 });
  f.board(5.6, 2.55, (c, W, h) => { box(c, 0, 0, W, h, '#1c1c1e'); lamplight(c, W * 0.03, h * 0.08, W * 0.52, h * 0.6, '#30343a'); lamplight(c, W * 0.61, h * 0.08, W * 0.16, h * 0.9, '#2a2d32'); lamplight(c, W * 0.81, h * 0.08, W * 0.16, h * 0.6, '#30343a'); for (let i = 1; i < 14; i++) box(c, W * (0.03 + i * 0.037), h * 0.08, W * 0.004, h * 0.6, '#55585c'); for (let i = 0; i < 9; i++) { c.fillStyle = ['#d9b23a', '#c9ced2', '#7a2f2a'][i % 3]; c.beginPath(); c.arc(W * (0.07 + i * 0.054), h * 0.58, h * 0.028, 0, 7); c.fill(); } write(c, 'OPEN', W * 0.18, h * 0.25, W * 0.16, h * 0.1, '#ff5a48', { lit: true, weight: 700 }); write(c, 'WATCHES', W * 0.41, h * 0.25, W * 0.2, h * 0.09, '#6fd3ff', { lit: true, weight: 700 }); }, 0.115, 1.5, 0, { px: 90 });
}
