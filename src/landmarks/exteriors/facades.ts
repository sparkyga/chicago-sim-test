import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { box, front, glow, lamplight, marquee, SANS, SERIF, write, type Draw, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { bar, square } from './roofs';
import { sash } from './windows';

// Fronts of the theatres and the tavern of Lake View. Each is a skin a hand's breadth in front of the mapped wall and covers all of
// it, because the windows painted on that wall are not where the real ones are. Frame: +x out of the wall, the reader's right is -z.
const G = M.GLOSS, CUT = M.CONCRETE, B = M.BRICK, DARK = 0x1c1f22;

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
  for (const s of [1, -1]) p.board(3.3, 4.9, end, X + 0.02, 2.45, s * 11.6, { key: 'vicend', px: 64 });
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
  p.board(2, 2, (c, W, h2) => { box(c, 0, 0, W, h2, '#f7f3e8'); c.translate(W / 2, h2 / 2); c.strokeStyle = '#b3271f'; c.lineWidth = W * 0.035; c.beginPath(); c.arc(0, 0, W * 0.44, 0, 7); c.stroke(); c.fillStyle = '#b3271f'; for (let i = 0; i < 16; i++) { c.save(); c.rotate((i / 16) * Math.PI * 2); c.beginPath(); c.moveTo(-W * 0.035, -W * 0.4); c.lineTo(W * 0.035, -W * 0.4); c.lineTo(0, -W * 0.27); c.fill(); c.restore(); } c.fillStyle = '#f7f3e8'; write(c, 'VIC', 0, 0, W * 0.5, h2 * 0.28, '#17181a', { weight: 900 }); }, X + d + 0.235, y + 1.15, cz - 3.4, { px: 110, key: 'vicstar' });
  for (const z of [5.3, 1.5, -2.5, -6.5, -10.5, -12.5]) D.beam([X + 0.1, 12.2, z], [X + d - 0.3, y + h, z], 0.07, 0x8a3a30);
  // The square sign over the north end, read from both sides.
  const sz = 11.5; D.box(X + 1.95, 9.5, sz, 2.7, 2.7, 0.66, 0x151618); for (const e of [8.4, 11.1]) D.beam([0.1, e, sz], [X + 0.7, e, sz], 0.1, 0x2a2d30); D.beam([X + 0.1, 12.6, sz], [X + 3.1, 10.9, sz], 0.05, 0x2a2d30);
  for (const s of [1, -1]) p.board(2.5, 2.5, (c, W, h2) => { glow(c, 0, 0, W, h2, '#f3efe6'); c.strokeStyle = '#e0452f'; c.lineWidth = W * 0.02; c.strokeRect(W * 0.045, W * 0.045, W * 0.91, h2 * 0.91); const f = { font: "'Trebuchet MS', Arial, sans-serif", weight: 800 }; write(c, 'the', W * 0.66, h2 * 0.27, W * 0.5, h2 * 0.25, '#b3272d', f); write(c, 'vic', W * 0.68, h2 * 0.53, W * 0.5, h2 * 0.25, '#b3272d', f); write(c, 'theatre', W * 0.5, h2 * 0.79, W * 0.78, h2 * 0.2, '#b3272d', f); }, X + 1.95, 9.5, sz + s * 0.345, { a: (-s * Math.PI) / 2, key: 'vicsign', px: 110 });
  p.block([[0.6, sz - 0.33], [3.5, sz - 0.33], [3.5, sz + 0.33], [0.6, sz + 0.33]], 8.1, 10.9);
}

/** Schubas: a tied house of 1903. Bricks of two colours in a zigzag, stone round every window, a shaped gable with the brewery's globe on each street. */
export function schubas(k: Kit) {
  const p = k.wall(-1095.6, -2186.6, -1132.2, -2185.9), brick = 0xa5604c, st = 0xd9cdb0, copper = 0x6f9482, w = k.wall(-1133.54, -2184.51, -1132.99, -2178.42, p.y);
  /** Zigzag of dark bricks. */
  const zig: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#a5604c'); const u = H / 9; for (let r = 0; r < 27; r++) for (let i = 0; i * u * 0.5 < W; i++) { const y = (r * H) / 27, t = Math.abs(((i + 40) % 8) - 4) * (H / 27) * 1.0, on = (Math.round((y + t) / (H / 27))) % 5 < 1; if (on) box(c, i * u * 0.5, y, u * 0.5 - 1, H / 27 - 1, '#6d3a30'); } c.globalAlpha = 0.35; for (let r = 1; r < 27; r++) box(c, 0, (r * H) / 27, W, 1, '#d8b79c'); c.globalAlpha = 1; };
  /** Stone frame with a cross in it, as in a German town hall. */
  const cross = (D: Shape, y: number, z: number, ww: number, h: number, on: boolean) => { D.box(0.2, y + h / 2, z, 0.14, h + 0.5, ww + 0.5, st, CUT, 'k'); D.box(0.28, y + h / 2, z, 0.03, h, ww, 0x2b343b, on ? M.WINDOW : M.GLASS, 'ktb'); D.box(0.31, y + h * 0.66, z, 0.06, 0.12, ww, st, 0, 'k'); D.box(0.31, y + h / 2, z, 0.06, h, 0.1, st, 0, 'ktb'); D.box(0.26, y - 0.26, z, 0.32, 0.14, ww + 0.7, st, 0, 'k'); };
  /** Globe of terra cotta with a belt round it, on a square stone. */
  const globe = (q: Place, y: number, z: number, r: number) => {
    const E = q.frame().draw; E.box(0.24, y, z, 0.2, r * 2.7, r * 2.7, st, CUT, 'k'); E.tube([[0.3, y, z], [0.44, y, z]], [r * 1.22, r * 1.22], 26, 0xb9673f); E.ball(0.42, y, z, r * 0.5, r, r, 18, 0xc9b48a, CUT);
    for (const e of [-0.55, 0.55]) E.tube(Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 8, f = Math.sqrt(1 - e * e); return [0.43 + Math.cos(a) * r * 0.51 * f, y + e * r, z + Math.sin(a) * r * f]; }), Array(9).fill(0.03), 4, 0x8f7a55);
    for (const a of [-0.6, 0, 0.6]) E.tube(Array.from({ length: 9 }, (_, i) => { const t = -Math.PI / 2 + (Math.PI * i) / 8; return [0.43 + Math.cos(t) * r * 0.51 * Math.cos(a), y + Math.sin(t) * r, z + Math.cos(t) * r * Math.sin(a)]; }), Array(9).fill(0.022), 4, 0x8f7a55);
    E.box(0.7, y, z, 0.6, r * 0.5, r * 2.3, 0x7c2f25, 0, 'k'); q.board(r * 2.2, r * 0.44, (c, W, H) => { box(c, 0, 0, W, H, '#7c2f25'); write(c, 'SCHLITZ', W / 2, H / 2, W * 0.86, H * 0.74, '#f0e2bd', { font: SERIF, weight: 700 }); }, 1.015, y, z, { px: 130, key: 'globe' });
  };
  /** One street front of the two-storey part, from z0 to z1. */
  const face = (q: Place, z0: number, z1: number, wins: number[], gz: number, gw: number) => {
    const D = q.frame().draw, L = z1 - z0, m = (z0 + z1) / 2, top = 8.5;
    q.box(0.07, top / 2 - 0.2, m, 0.14, top + 0.4, L, brick, B, 'kb'); q.board(L, 3.4, zig, 0.155, 6.55, m, { px: Math.min(60, 900 / L) });
    D.box(0.16, 0.35, m, 0.22, 1.1, L + 0.05, 0xb3a78c, M.STONE, 'kb'); D.box(0.22, 4.7, m, 0.34, 0.3, L + 0.1, st, CUT, 'k'); D.box(0.22, top - 0.1, m, 0.4, 0.28, L + 0.14, st, CUT, 'k'); D.box(0.1, top + 0.14, m, 0.34, 0.2, L + 0.1, copper, G);
    for (const z of wins) cross(D, 5.4, z, 1.35, 2.2, Math.round(z * 3) % 2 === 0);
    // The gable: straight, in, a curve, and a small cap with a ball.
    const steps: [number, number, number][] = [[gw, top, top + 0.9], [gw * 0.76, top + 0.9, top + 2.1], [gw * 0.44, top + 2.1, top + 3.0]];
    for (const [ww, a, b] of steps) { D.box(0.1, (a + b) / 2, gz, 0.44, b - a, ww, brick, B, 'b'); D.box(0.1, b + 0.06, gz, 0.56, 0.14, ww + 0.2, st, 0); for (const s of [1, -1]) { D.tube([[-0.14, b - 0.1, gz + s * (ww / 2 + 0.1)], [0.34, b - 0.1, gz + s * (ww / 2 + 0.1)]], [0.24, 0.24], 10, st); } }
    D.box(0.1, top + 3.3, gz, 0.4, 0.34, gw * 0.24, st, CUT); D.ball(0.1, top + 3.68, gz, 0.22, 0.24, 0.22, 10, copper, G);
  };
  face(p, -18.2, -3.8, [-16.4, -14.2, -7.9, -5.6], -11, 5.2); globe(p, 8.95, -11, 0.86); face(w, -2.9, 3.05, [-2.0, 2.0], 0, 3.9); globe(w, 7.0, 0, 0.62);
  // Tavern windows, the door across the corner, and the hall with its low roof behind.
  const D = p.draw, shop = (q: Place, z: number, W0: number, code: string) => q.board(W0, 3.6, front(code, { wall: '#5a2a22', frame: '#2a1a15', glass: '#3c3a34', base: '#b3a78c', band: '#6e2a20' }), 0.16, 2.6, z, { px: Math.min(72, 950 / W0) });
  p.frame(); shop(p, -11, 13.6, 'wwwdww'); shop(w, 0.1, 5.2, 'ww');
  p.frame().box(0.06, 2.55, 7.25, 0.12, 5.5, 21.9, 0xa5604c, B, 'kb'); D.box(0.14, 5.2, 7.25, 0.3, 0.3, 22, st, CUT); for (const z of [-0.6, 3.6, 7.8, 12, 16.2]) { arch(D, 0.12, 0.22, 2.9, z, 1.1, 0.24, st, 1.9, CUT); pane(D, 0.14, 2.9, z, 1.1, 1.9, 0x2b343b, z > 5 && z < 9 ? M.GLASS : M.WINDOW); D.box(0.16, 2.9, z, 0.05, 0.1, 2.2, 0x2a1a15); D.box(0.16, 2.4, z, 0.05, 2.8, 0.08, 0x2a1a15, 0, 'b'); }
  const c = k.wall(-1132.15, -2185.86, -1133.54, -2184.51, p.y), E = c.draw; E.box(0.06, 4.2, 0, 0.16, 8.8, 2, st, CUT, 'kb'); E.box(0.17, 1.35, 0, 0.08, 2.9, 1.24, 0x4a2a1c, M.BOARDS, 'kb'); E.box(0.22, 1.75, 0, 0.03, 1.4, 0.8, 0x2b343b, M.WINDOW, 'k'); E.box(0.3, 3.02, 0, 0.5, 0.2, 1.7, st, 0, 'k'); E.box(0.22, 3.6, 0, 0.03, 0.8, 1.1, 0xc9923c, M.SIGN, 'k'); sash(E, 0.14, 5.4, 0, 0.9, 2.1, st, true);
  fascia(p.frame(), 'SCHUBAS TAVERN', -11, 4.15, 8.6, 0.74, '#f4ecd6', '#6e2a20', { font: SERIF, weight: 700, out: 0.34, border: '#d9cdb0', lit: true });
  fascia(p, 'MUSIC IN THE BACK ROOM', 7.8, 4.6, 8.4, 0.46, '#6e2a20', '#efe5cc', { out: 0.24 }); fascia(w.frame(), 'TAVERN', 0, 4.15, 4.2, 0.74, '#f4ecd6', '#6e2a20', { font: SERIF, weight: 700, out: 0.34, border: '#d9cdb0', lit: true });
  // A neon beer sign over Belmont Avenue.
  const nz = -17.3; p.frame(); D.box(1.0, 5.35, nz, 1.3, 0.9, 0.2, DARK); D.beam([0.1, 5.7, nz], [0.5, 5.7, nz], 0.07, 0x2a2d30); for (const s of [1, -1]) p.board(1.2, 0.8, (g, W, H) => { box(g, 0, 0, W, H, '#17181a'); write(g, 'BEER', W / 2, H / 2, W * 0.8, H * 0.6, '#ff7fa0', { lit: true, weight: 600, italic: true }); }, 1.0, 5.35, nz + s * 0.115, { a: (-s * Math.PI) / 2, key: 'beer', px: 120 });
}

/** Briar Street Theatre: built as a stable for a department store's delivery horses. Plain brick, wide gateways, a blue sign. */
export function briar(k: Kit) {
  const p = k.wall(73.36, -2110.27, 73.93, -2087.4), n = k.wall(111.17, -2111.19, 73.36, -2110.27, p.y), brick = 0xa3685a, lime = 0xd2c6aa, H = 10.9, X = 0.14;
  const side = (q: Place, L: number, m: number, arches: number[], doors: number[], upper: number[]) => {
    const D = q.frame().draw;
    q.box(X / 2, H / 2 - 0.2, m, X, H + 0.4, L, brick, B, 'kb'); D.box(X + 0.06, 0.3, m, 0.14, 1, L + 0.05, 0xb3a78c, M.STONE, 'kb'); D.box(X + 0.06, 5.25, m, 0.2, 0.3, L + 0.05, lime, CUT, 'k'); D.box(X + 0.08, 9.35, m, 0.2, 0.2, L + 0.05, lime, CUT, 'k');
    // Brick teeth and a stone coping.
    for (let z = m - L / 2 + 0.4; z < m + L / 2; z += 0.8) D.box(X + 0.08, 9.75, z, 0.18, 0.6, 0.4, 0x935a4c, B, 'k'); D.box(X + 0.1, 10.2, m, 0.24, 0.3, L + 0.05, 0x935a4c, B, 'k'); D.box(X / 2 + 0.06, H + 0.06, m, X + 0.4, 0.2, L + 0.2, lime, CUT);
    for (const z of arches) {
      arch(D, X, X + 0.12, 3.05, z, 1.55, 0.42, 0xb87c68, 0, B); D.box(X + 0.1, 4.8, z, 0.22, 0.62, 0.42, lime, CUT, 'k'); for (const s of [1, -1]) D.box(X + 0.08, 3.05, z + s * 1.78, 0.2, 0.3, 0.5, lime, CUT, 'k');
      if (doors.includes(z)) { pane(D, X + 0.02, 3.05, z, 1.55, 0.5, 0x2b343b, M.WINDOW); q.board(3.1, 2.6, front('dd', { wall: '#1f3f6b', frame: '#16263f', base: '#16263f' }), X + 0.03, 1.3, z, { key: 'briardoor' }); D.box(X + 0.06, 2.62, z, 0.12, 0.16, 3.1, 0x1f3f6b); }
      else { pane(D, X + 0.02, 3.05, z, 1.55, 1.9, 0x2b343b, M.GLASS); D.box(X + 0.05, 1.1, z, 0.1, 0.2, 3.1, lime, CUT, 'k'); for (const e of [-0.52, 0.52]) D.box(X + 0.04, 2.6, z + e, 0.05, 2.9, 0.08, 0x24405e, 0, 'ktb'); D.box(X + 0.04, 3.05, z, 0.05, 0.1, 3.1, 0x24405e, 0, 'k'); }
    }
    for (const z of upper) sash(D, X, 6.2, z, 1.25, 2.1, lime, Math.round(z) % 3 === 0);
  };
  side(p, 22.9, 0, [-8.6, -4.3, 0, 4.3, 8.6], [-4.3, 0, 4.3], [-10, -7.6, -5.2, -2.6, 2.6, 5.2, 7.6, 10]); side(n, 37.8, 0, [-15.6, -10.4, -5.2, 0, 5.2, 10.4, 15.6], [5.2], [-17, -14, -11, -8, -5, -2, 1, 4, 7, 10, 13, 16]);
  // The hay door in the middle, with the beam that lifted the bales.
  const D = p.frame().draw; D.box(X + 0.05, 7.25, 0, 0.12, 2.7, 1.9, lime, CUT, 'k'); D.box(X + 0.12, 7.25, 0, 0.06, 2.4, 1.6, 0x24405e, M.BOARDS, 'k'); bar(D, [0, 9.05, 0], [1.4, 9.05, 0], 0.18, 0x4a3524, M.BOARDS); D.beam([1.25, 9, 0], [1.25, 8.4, 0], 0.04, 0x2a2d30); D.box(1.25, 8.35, 0, 0.12, 0.16, 0.08, 0x2a2d30);
  marquee(p, { w: 12.6, d: 2.2, y: 4.05, h: 0.95, name: 'BRIAR STREET THEATRE', lines: [], body: 0x173a6b, css: '#173a6b', face: '#eaf4ff', gold: 0x9fb4c8 });
  fascia(n.frame(), 'BRIAR STREET THEATRE', -10.4, 5.25, 9, 0.8, '#eaf4ff', '#173a6b', { lit: true, out: X + 0.22, border: '#9fb4c8' });
  // Pipes to drum on ran along the front for years.
  p.frame(); for (let i = 0; i < 9; i++) { const h = 1.0 + 0.32 * i, z = -10.95 + i * 0.16; D.cyl(X + 0.16, z, 5.5, 5.5 + h * 0.9, 0.07, 0.07, 8, i % 2 ? 0x2c6fb5 : 0xe9eef2, G); }
}

/** The Athenaeum: parish hall and theatre in one tall brick block, with a stone porch on Southport Avenue. */
export function athenaeum(k: Kit) {
  const brick = 0xa98a68, lime = 0xd8cdb4, H = 17.5, y = k.ground(-1151, -1719), X = 0.14;
  const face = (q: Place, L: number, wins: number[], big = true) => {
    const D = q.draw;
    q.box(X / 2, H / 2 - 0.2, 0, X, H + 0.4, L, brick, B, 'kb'); D.box(X + 0.05, 0.5, 0, 0.14, 1.4, L + 0.05, lime, M.STONE, 'kb'); for (const [h, t] of [[4.9, 0.34], [14.4, 0.26]]) D.box(X + 0.06, h, 0, 0.22, t, L + 0.05, lime, CUT, 'k');
    dentils(D, X + 0.12, 15.35, -L / 2, L / 2, lime, 0.6, 0.26); D.box(X + 0.18, 15.65, 0, 0.5, 0.3, L + 0.3, lime, CUT, 'k'); D.box(X / 2 + 0.05, H + 0.06, 0, X + 0.36, 0.2, L + 0.1, lime, CUT);
    for (const z of wins) {
      sash(D, X, 1.9, z, 1.3, 2.0, lime, Math.round(z * 2) % 3 === 0);
      if (big) { arch(D, X, X + 0.14, 11.6, z, 0.95, 0.26, lime, 5.4, CUT); pane(D, X + 0.03, 11.6, z, 0.95, 5.4, 0x2b343b, Math.round(z) % 2 ? M.WINDOW : M.GLASS); for (const e of [6.2, 8.3, 9.95, 11.6]) D.box(X + 0.06, e, z, 0.05, e < 9 && e > 8 ? 0.6 : 0.1, 1.9, e < 9 && e > 8 ? 0x5c6f5e : lime, 0, 'k'); D.box(X + 0.06, 9.3, z, 0.05, 6.2, 0.1, lime, 0, 'ktb'); D.box(X + 0.1, 12.7, z, 0.26, 0.44, 0.3, lime, 0, 'k'); D.box(X + 0.1, 6.1, z, 0.26, 0.2, 2.5, lime, CUT, 'k'); }
      else { sash(D, X, 6.4, z, 1.3, 2.3, lime, false); sash(D, X, 10.4, z, 1.3, 2.3, lime, Math.round(z) % 3 === 0); }
    }
  };
  const flat = (ax: number, az: number, bx: number, bz: number, wins: number[], big = true) => face(k.wall(ax, az, bx, bz, y), Math.hypot(bx - ax, bz - az), wins, big);
  flat(-1155.65, -1724.12, -1155.83, -1739.67, [-5.2, -1.7, 1.8, 5.3]); flat(-1155.25, -1698.97, -1155.43, -1714.37, [-5.3, -1.8, 1.7, 5.2]);
  flat(-1184.66, -1698.44, -1155.25, -1698.97, [-12, -8, -4, 0, 4, 8, 12], false); flat(-1155.83, -1739.67, -1185.55, -1739.14, [-12, -8, -4, 0, 4, 8, 12], false);
  // The middle stands out: a stone porch with three doors, a great window over it, and a gable against the sky.
  const p = k.wall(-1153.59, -1714.35, -1153.82, -1724.11, y), D = p.draw, L = 9.76; for (const s of [1, -1]) p.box(-0.9, H / 2, s * (L / 2 + 0.05), 2, H + 0.4, 0.12, brick, B, 'kb');
  p.box(X / 2, H / 2 - 0.2, 0, X, H + 0.4, L, brick, B, 'kb'); p.box(0.2, 2.55, 0, 0.4, 5.5, L - 0.2, lime, M.STONE, 'kb'); D.box(0.36, 5.3, 0, 0.84, 0.34, L + 0.2, 0xe4dac4, CUT, 'k');
  p.board(7.8, 3.5, front('aaa', { wall: '#d8cdb4', frame: '#4a2f20', base: '#a89c84' }), 0.415, 1.75, 0, { px: 80 });
  for (const s of [1, -1]) { p.column(0.75, s * 4.3, 0.5, 4.7, 0.26, 0xe4dac4, CUT, 12); D.box(0.75, 0.2, s * 4.3, 0.7, 0.8, 0.7, lime, CUT, 'b'); D.box(0.75, 4.86, s * 4.3, 0.72, 0.3, 0.72, lime, CUT); D.box(0.6, 5.3, s * 4.3, 1.1, 0.34, 0.9, 0xe4dac4, CUT); D.box(0.9, 3.2, s * 3.5, 0.24, 0.5, 0.24, 0xffe2a6, M.LAMP); }
  for (const z of [-2.7, 0, 2.7]) { const r = z ? 0.85 : 1.15, l = z ? 4.6 : 5; arch(D, X, X + 0.2, 11.5, z, r, 0.3, lime, l, CUT); pane(D, X + 0.03, 11.5, z, r, l, 0x2b343b, z ? M.GLASS : M.WINDOW); for (const e of [8.2, 9.9, 11.5]) D.box(X + 0.06, e, z, 0.05, 0.1, r * 2, lime, 0, 'k'); D.box(X + 0.06, 9.4, z, 0.05, 5.6, 0.1, lime, 0, 'ktb'); }
  D.box(X + 0.1, 6.3, 0, 0.3, 0.24, 8.2, lime, CUT, 'k'); D.box(X + 0.1, 14.4, 0, 0.3, 0.3, L + 0.1, lime, CUT, 'k');
  p.board(7.4, 0.86, (c, W, h) => { box(c, 0, 0, W, h, '#d8cdb4'); write(c, 'ATHENAEUM', W / 2, h / 2, W * 0.86, h * 0.8, '#4a4336', { font: SERIF, weight: 700 }); }, X + 0.09, 15.1, 0, { px: 90 }); D.box(X + 0.03, 15.1, 0, 0.09, 1.0, 7.7, lime, CUT, 'k');
  D.box(X + 0.18, 15.8, 0, 0.6, 0.3, L + 0.4, 0xe4dac4, CUT, 'k'); D.quad([X, H + 0.1, L / 2], [X, H + 0.1, -L / 2], [X, H + 2.1, 0], [X, H + 2.1, 0], brick, B); D.quad([-0.5, H + 0.1, -L / 2], [-0.5, H + 0.1, L / 2], [-0.5, H + 2.1, 0], [-0.5, H + 2.1, 0], brick, B); for (const s of [1, -1]) { bar(D, [-0.15, H + 0.12, s * (L / 2 + 0.1)], [-0.15, H + 2.26, 0], 0.7, lime, CUT); } square(D, -0.15, 0, H + 2.2, H + 3.2, 0.3, 0.05, lime, CUT);
  D.disc(X + 0.03, H + 0.95, 0, 0.5, 16, 0x5c6f5e, G); arch(D, X, X + 0.1, H + 0.95, 0, 0.5, 0.16, lime);
  marquee(p, { w: 7.6, d: 2.3, y: 3.75, h: 0.85, name: 'ATHENAEUM CENTER', lines: [], body: 0x1d2a38, css: '#1d2a38', face: '#ffe7b0', rods: true });
  for (const [e, h] of [[1.6, 0.17], [1.2, 0.34]]) D.box(e / 2 + 0.2, h / 2 - 0.25, 0, e, h + 0.5, 7.4, 0xc3b9a4, CUT, 'kb');
}
