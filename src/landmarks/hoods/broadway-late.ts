import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, type Kit, type Place } from '../exteriors/kit';
import { win } from './broadway-win';
import { plainArch } from './broadway-worship';

/** Two towers of the sixties on Belmont Avenue, the wedge on Clark Street and a cottage behind a shop on Broadway, after photos. */
const CUT = M.CONCRETE, B = M.BRICK, WH = 0xddd7ca;

/** Concrete ribs up the front of a tower with a line of slabs between them. */
function ribs(p: Place, w: number, n: number, y0: number, y1: number, x: number, o: { slab: number; storey: number; rail?: number }) {
  const D = p.draw; for (let i = 0; i <= n; i++) D.box(x + 0.35, (y0 + y1) / 2, -w / 2 + (w * i) / n, 0.7, y1 - y0, 0.42, WH, CUT, i === 0 || i === n ? 'b' : 'kb');
  for (let y = y0; y < y1 - 1; y += o.storey) { D.box(x + 0.27, y, 0, 0.5, o.slab, w, o.rail ? WH : 0x57514a, CUT, 'k'); if (o.rail) D.box(x + 0.5, y + 0.95, 0, 0.05, 0.1, w, o.rail, 0, 'k'); }
}

/** Bel Harbour, 1967: ribs and balconies, white arches in a row over the ground floor, three barrel vaults before the door. */
export function belharbour(k: Kit) {
  const p = k.wall(784.7, -2254.9, 804.2, -2254.9), D = p.draw, w = 19.5; ribs(p, w, 7, 8.7, 84.6, 0.05, { slab: 0.3, storey: 2.9, rail: 0x6f6c66 });
  D.box(0.35, 8.5, 0, 0.7, 0.5, w + 0.4, WH, CUT); D.box(0.12, 6.3, 0, 0.24, 4.2, w, WH, CUT, 'k'); for (let i = 0; i < 7; i++) plainArch(D, 0.24, 4.7, -w / 2 + (w * (i + 0.5)) / 7, 1.9, 3.1, WH, { t: 0.2 });
  const r = 2.1, f = 2.7, out = 3.2, N = 8; for (const c of [-4.4, 0, 4.4]) {
    const P = (e: number, i: number, x: number) => { const a = (Math.PI * i) / N; return [x, f + Math.sin(a) * e, c + Math.cos(a) * e]; };
    for (let i = 0; i < N; i++) { D.quad(P(r + 0.16, i, out), P(r + 0.16, i, 0.1), P(r + 0.16, i + 1, 0.1), P(r + 0.16, i + 1, out), WH, CUT); D.quad(P(r, i, 0.1), P(r, i, out), P(r, i + 1, out), P(r, i + 1, 0.1), 0xc6c0b3, CUT); D.quad(P(r, i, out), P(r + 0.16, i, out), P(r + 0.16, i + 1, out), P(r, i + 1, out), WH, CUT); }
  }
  for (const z of [-6.6, -2.2, 2.2, 6.6]) for (const x of [0.25, out - 0.2]) { D.box(x, f / 2 - 0.1, z, 0.34, f + 0.2, 0.34, WH, CUT, 'b'); if (x > 1) p.block([[x - 0.17, z - 0.17], [x + 0.17, z - 0.17], [x + 0.17, z + 0.17], [x - 0.17, z + 0.17]], -0.3, f); }
  D.box(0.1, 1.5, 0, 0.12, 2.7, 4, 0x2c3a42, M.WINDOW, 'kb'); for (const z of [-2, -0.7, 0.7, 2]) D.box(0.18, 1.5, z, 0.1, 2.8, 0.1, 0x3a3834, 0, 'kb');
}

/** Belmont Tower, 1969: ribs with dark panels under every window and a long green awning. */
export function belmonttower(k: Kit) {
  const p = k.wall(577.7, -2243.9, 624.6, -2244.6), D = p.draw, w = 46.6; ribs(p, w, 11, 5.55, 64.6, 0, { slab: 0.95, storey: 2.7 });
  D.box(0.25, 4.5, 0, 0.5, 0.6, w, WH, CUT, 'k'); for (const [z, l] of [[2, 26]]) { D.quad([0.5, 4, z + l / 2], [2.2, 3, z + l / 2], [2.2, 3, z - l / 2], [0.5, 4, z - l / 2], 0x1f5a41); D.quad([2.2, 3, z + l / 2], [2.2, 2.7, z + l / 2], [2.2, 2.7, z - l / 2], [2.2, 3, z - l / 2], 0x1f5a41); D.quad([0.5, 3.95, z - l / 2], [2.2, 2.95, z - l / 2], [2.2, 2.95, z + l / 2], [0.5, 3.95, z + l / 2], 0x17442f); }
}

/** The wedge at 2850 Clark Street: a round turret on its sharp corner with a deep cornice that runs along the front. */
export function wedge(k: Kit) {
  const p = k.wall(327.6, -1562.8, 314.3, -1583.6), D = p.draw, L = 24.7, [x, , z] = p.local(326, 0, -1561.1), H = 15.4, br = 0x80604f, st = 0xc0b69f, r = 2.75;
  D.cyl(x, z, -0.4, 4, r + 0.08, r + 0.08, 12, st, CUT, false); D.cyl(x, z, 4, H, r, r, 12, br, B, false); for (const y of [4, 7.9, 11.5]) D.cyl(x, z, y - 0.15, y + 0.2, r + 0.16, r + 0.16, 12, st, CUT);
  D.cyl(x, z, H, H + 1.2, r + 0.05, r + 0.15, 12, br, B, false); D.cyl(x, z, H + 1.2, H + 1.55, r + 0.3, r + 0.75, 12, 0x5a554c, CUT, true); D.cyl(x, z, H + 1.55, H + 1.75, r + 0.75, r + 0.75, 12, 0x5a554c, CUT, true); D.cyl(x, z, H - 0.35, H, r + 0.12, r + 0.25, 12, st, CUT);
  for (const a of [-0.55, 0.35, 1.25, 2.1]) { p.frame(x, 0, z, a); const S = p.draw; for (const y of [4.9, 8.6, 12.2]) win(S, r - 0.02, y, 0, 1.05, 2.2, { cols: 1, rows: 2, trim: st, head: 0.25 }); win(S, r + 0.06, 0.9, 0, 1.15, 2.5, { cols: 1, rows: 1, trim: st, arch: true }); } p.frame();
  D.box(0.3, H + 0.1, -0.8, 0.9, 0.3, L - 2, 0x5a554c, CUT); D.box(0.16, H - 0.5, -0.8, 0.44, 0.8, L - 2, st, CUT, 'k'); for (let i = 0; i < 16; i++) D.box(0.45, H - 0.25, -11.4 + i * 1.42, 0.5, 0.3, 0.25, 0x5a554c); p.bump(-0.5, x + r, z - r, z + r, -0.4, H);
}

/** 3153 Broadway: a brick shop front of the twenties with the gable of an older cottage above it. */
export function cottage(k: Kit) {
  const p = k.wall(476.6, -2137.9, 476.8, -2128.8), D = p.draw, br = 0x754a48, cr = 0xd9ceb6, rd = 0x8a3230, gr = 0xa9a9a6, x = -10.3, w = 4.4;
  for (const s of [1, -1]) { D.box(0.1, 2.35, s * 3.95, 0.4, 5.9, 1.2, br, B, 'b'); D.box(0.1, 5.4, s * 3.95, 0.5, 0.2, 1.3, 0xb9a99a, CUT); D.box(0.32, 4.1, s * 3.95, 0.06, 0.4, 0.4, 0xe6e1d5, CUT, 'k'); }
  D.box(0.05, 3.9, 0, 0.3, 1.9, 6.7, cr, CUT, 'kb'); D.box(0.12, 4.95, 0, 0.4, 0.2, 6.7, br, B); D.quad([0.06, 0.3, 3.35], [0.06, 0.3, -3.35], [0.06, 3, -3.35], [0.06, 3, 3.35], 0x2b363c, M.WINDOW); D.box(0.12, 0.1, 0, 0.2, 0.6, 6.7, rd, 0, 'kb'); for (const z of [-3.3, -1.1, 1.1, 3.3]) D.box(0.14, 1.5, z, 0.16, 3, 0.14, rd, 0, 'kb'); D.box(0.14, 2.35, 0, 0.16, 0.12, 6.7, rd, 0, 'k');
  const N = 8; for (let i = 0; i < N; i++) { const a = -3.35 + (6.7 * i) / N, b = a + 6.7 / N, h = (z: number) => 2.9 + 0.95 * (1 - (z / 3.35) ** 2); D.quad([0.24, h(b) - 0.14, b], [0.24, h(a) - 0.14, a], [0.24, h(a) + 0.14, a], [0.24, h(b) + 0.14, b], rd); D.quad([0.21, 2.85, b], [0.21, 2.85, a], [0.21, h(a), a], [0.21, h(b), b], 0x2b363c, M.GLASS); }
  D.box(0.1, 1.2, 0, 0.12, 2.2, 0.95, 0x43201d, M.BOARDS, 'kb');
  D.quad([x, 4.4, w], [x, 4.4, -w], [x, 8.6, -w], [x, 8.6, w], gr, M.BOARDS); D.quad([x, 8.6, w], [x, 8.6, -w], [x, 12.2, 0], [x, 12.2, 0], gr, M.BOARDS); win(D, x, 5.6, 0, 1.1, 1.9, { trim: 0xe4e0d6 });
  for (const s of [1, -1]) { const a = [x + 0.4, 8.35, s * (w + 0.3)], b = [-26.5, 8.35, s * (w + 0.3)], c = [-26.5, 12.35, 0], d = [x + 0.4, 12.35, 0]; if (s > 0) D.quad(a, b, c, d, 0x5b4a43, M.SHINGLE); else D.quad(b, a, d, c, 0x5b4a43, M.SHINGLE); const e = [x + 0.42, 8.1, s * (w + 0.3)], f = [x + 0.42, 12.1, 0], g = [x + 0.42, 12.35, 0], h = [x + 0.42, 8.35, s * (w + 0.3)]; if (s > 0) D.quad(e, f, g, h, 0x6e3f35); else D.quad(f, e, h, g, 0x6e3f35); }
  D.quad([-26.4, 8.6, -w], [-26.4, 8.6, w], [-26.4, 12.2, 0], [-26.4, 12.2, 0], gr);
}

/** 614 Surf Street, 1886: a round bay of black pressed metal that hangs on the narrow stone front, with a drum on top. */
export function blackbay(k: Kit) {
  const p = k.wall(418.6, -1662.3, 424.1, -1662.5), D = p.draw, z = 1.15, x = 0.25, r = 1.2, bk = 0x35332f, lt = 0x57534b, N = 10;
  D.cyl(x, z, 1.1, 2, 0.5, r, N, bk, 0, false); for (const [a, b] of [[2, 2.7], [5.1, 6.2], [8.6, 9.3]]) D.cyl(x, z, a, b, r, r, N, bk, 0, false); D.cyl(x, z, 2.7, 5.1, r - 0.08, r - 0.08, N, 0x2b363c, M.GLASS, false); D.cyl(x, z, 6.2, 8.6, r - 0.08, r - 0.08, N, 0x2b363c, M.GLASS, false);
  for (const y of [2, 2.65, 5.1, 5.65, 6.15, 8.6]) D.cyl(x, z, y - 0.05, y + 0.08, r + 0.09, r + 0.09, N, lt, 0); for (let i = 0; i < N; i++) { const a = (Math.PI * 2 * i) / N; if (Math.cos(a) > -0.35) for (const y of [2.7, 6.2]) D.box(x + Math.cos(a) * (r - 0.03), y + 1.2, z + Math.sin(a) * (r - 0.03), 0.13, 2.4, 0.13, bk, 0, 'kb'); }
  D.cyl(x, z, 9.3, 9.5, r + 0.1, r + 0.34, N, lt, 0); D.cyl(x, z, 9.5, 10.4, r + 0.16, r + 0.16, N, bk, 0, false); D.cyl(x, z, 10.4, 10.65, r + 0.2, r + 0.42, N, lt, 0, true); p.bump(0, x + r, z - r, z + r, 1.6, 10.4);
  { const u = -1.55, st = 0xb7ae98; D.box(0.06, 2.45, u, 0.12, 2.9, 1.5, st, CUT, 'kb'); D.box(0.1, 2.2, u, 0.08, 2.4, 1.04, 0x3a2a22, 0, 'kb'); D.box(0.15, 2.55, u, 0.02, 1.2, 0.62, 0x2b363c, M.GLASS, 'kb'); D.box(0.17, 2.05, u - 0.4, 0.05, 0.12, 0.05, 0xc0a860, M.METAL);
    for (let i = 0; i < 5; i++) { const e = 1.75 - i * 0.24, y = 0.2 * (i + 1); D.box(e / 2, y / 2 - 0.2, u, e, y + 0.4, 1.5, st, CUT, 'b'); p.block([[0, u - 0.75], [e, u - 0.75], [e, u + 0.75], [0, u + 0.75]], -0.4, y); } }
  win(D, 0, 5.4, -1.3, 1.1, 2, { trim: 0xb7ae98 });
}
/** 434 Oakdale Avenue, 1891: the round greystone bay, which goes on above the cornice. */
export function roundbay(k: Kit) {
  const p = k.wall(755.8, -1744, 764.1, -1744.7), D = p.draw, z = 2, x = -0.6, r = 2.35, st = 0xc4beb0, N = 12, H = 12.4;
  D.cyl(x, z, -0.4, H, r, r, N, st, M.HEWN, false); for (const y of [0.9, 4.6, 8.2]) D.cyl(x, z, y - 0.1, y + 0.1, r + 0.08, r + 0.08, N, 0xd2ccbe, CUT); D.cyl(x, z, H - 0.6, H - 0.3, r + 0.05, r + 0.22, N, 0xd2ccbe, CUT); D.cyl(x, z, H - 0.3, H + 0.15, r + 0.3, r + 0.3, N, 0xd2ccbe, CUT, true);
  for (const a of [-0.8, 0, 0.8]) { p.frame(x, 0, z, a); for (const y of [1.6, 5.3, 8.9]) win(p.draw, r - 0.03, y, 0, 1, 2.1, { cols: 1, rows: 2, trim: 0xd2ccbe, head: 0.22 }); } p.frame(); p.bump(-0.5, x + r, z - r, z + r, -0.4, H);
}

/** A round-headed crest of terra cotta, `r` wide to each side, that stands on the edge of a roof. */
function crest(D: Shape, x: number, y: number, z: number, r: number, color: number, inner: number) {
  const N = 10, P = (e: number, i: number, d: number) => { const a = (Math.PI * i) / N; return [x + d, y + 0.5 + Math.sin(a) * e, z + Math.cos(a) * e]; };
  D.box(x, y + 0.2, z, 0.6, 0.6, r * 2 + 0.5, color, CUT); for (let i = 0; i < N; i++) { D.quad([x + 0.12, y + 0.5, z], [x + 0.12, y + 0.5, z], P(r - 0.35, i + 1, 0.12), P(r - 0.35, i, 0.12), inner, CUT); D.quad(P(r - 0.4, i, 0.26), P(r, i, 0.26), P(r, i + 1, 0.26), P(r - 0.4, i + 1, 0.26), color, CUT); D.quad(P(r, i, 0.26), P(r, i, -0.25), P(r, i + 1, -0.25), P(r, i + 1, 0.26), color, CUT); D.quad([x - 0.25, y + 0.5, z], [x - 0.25, y + 0.5, z], P(r, i, -0.25), P(r, i + 1, -0.25), color, CUT); }
  D.ball(x + 0.16, y + 0.5 + r * 0.42, z, 0.16, r * 0.24, r * 0.24, 8, color, CUT);
}
/** Broadway and Wellington, 1911: the round bay on the corner and the crests over it and over the middle of the long front. */
export function wellingtoncorner(k: Kit) {
  const p = k.wall(484.7, -1822.2, 485.9, -1781.8), D = p.draw, cr = 0xd2c8b0, lt = 0xe0d8c4, H = 11.1, [x, , z] = p.local(486.6, 0, -1822.2), r = 2.1, N = 12;
  D.cyl(x, z, 4.1, H + 0.3, r, r, N, cr, CUT, false); D.cyl(x, z, 3.5, 4.1, r - 0.7, r, N, lt, CUT, false); for (const y of [4.1, 7.6, H - 0.2]) D.cyl(x, z, y - 0.1, y + 0.12, r + 0.1, r + 0.1, N, lt, CUT); D.cyl(x, z, H + 0.2, H + 0.5, r + 0.15, r + 0.25, N, lt, CUT, true);
  for (const a of [-0.35, 0.79, 1.93]) { p.frame(x, 0, z, a); for (const y of [4.8, 8.2]) win(p.draw, r - 0.05, y, 0, 1.15, 2.1, { cols: 1, rows: 2, frame: 0xe8e4da, trim: lt, sill: false }); D.box(r - 0.02, 7.35, 0, 0.1, 0.5, 1.1, lt, CUT, 'k'); }
  p.frame(x, 0, z, 0.79); crest(p.draw, r - 0.55, H + 0.4, 0, 1.75, lt, cr); p.frame(); p.bump(-0.5, x + r, z - r, z + r, 3.5, H);
  crest(D, 0.1, H - 0.2, -4, 2.3, lt, cr); for (const s of [1, -1]) D.box(0.05, 7.6, -4 + s * 1.9, 0.1, 5, 0.14, lt, CUT, 'k'); for (const y of [5.1, 10.1]) D.box(0.05, y, -4, 0.1, 0.14, 3.94, lt, CUT, 'k');
}
/** Clark and Surf: a painted wall in turquoise, rose and black. The pattern is our own. */
export function paintedwall(k: Kit) {
  const p = k.wall(293, -1658.2, 311, -1658.8), D = p.draw, W = 16.6, H = 6.7;
  p.board(W, H, (c, w, h) => {
    box(c, 0, 0, w, h, '#2f9f9c'); const u = w / 10, C = ['#e79aa0', '#25364a', '#f1cf86', '#7fd0c4', '#8a78b8'];
    for (let i = 0; i < 10; i++) { box(c, i * u, h * 0.42, u, h * 0.09, i % 2 ? '#25364a' : '#f1e6d2'); c.fillStyle = i % 2 ? C[0] : C[2]; c.beginPath(); c.moveTo((i + 0.15) * u, h * 0.42); c.lineTo((i + 0.85) * u, h * 0.42); c.lineTo((i + 0.5) * u, h * 0.51); c.fill(); }
    for (let i = 0; i < 5; i++) { const x = (i * 2 + 1) * u, y = h * 0.8; box(c, x - u, h * 0.51, u * 2, h * 0.49, i % 2 ? '#e79aa0' : '#2f9f9c'); for (let j = 4; j > 0; j--) { c.fillStyle = C[(i + j) % 5]; c.beginPath(); c.arc(x, h, (u * 0.95 * j) / 4, Math.PI, 0); c.fill(); }
      for (let j = 0; j < 7; j++) { const a = Math.PI * (1.12 + (j * 0.76) / 6); c.strokeStyle = '#25364a'; c.lineWidth = h * 0.012; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * u * 0.8, y + Math.sin(a) * h * 0.22); c.stroke(); c.fillStyle = C[(j + 2) % 5]; c.beginPath(); c.arc(x + Math.cos(a) * u * 0.8, y + Math.sin(a) * h * 0.22, h * 0.022, 0, 7); c.fill(); } }
    for (let i = 0; i < 10; i++) { box(c, i * u, 0, u, h * 0.42, i % 2 ? '#e79aa0' : '#56b8b0'); c.fillStyle = C[(i + 1) % 5]; c.beginPath(); c.moveTo((i + 0.5) * u, h * 0.05); c.lineTo((i + 0.9) * u, h * 0.21); c.lineTo((i + 0.5) * u, h * 0.37); c.lineTo((i + 0.1) * u, h * 0.21); c.fill(); }
  }, 0.12, 3.75, 0, { px: 32 });
  for (const z of [-6, -2, 2, 6]) win(D, 0.13, 4.75, z, 1.7, 1.55, { cols: 2, rows: 2, frame: 0x24282b, trim: 0x25364a }); D.box(0.1, 7.25, 0, 0.3, 0.3, 17.8, 0xcfc5ae, CUT, 'k');
}

/** The south end of the greystone row of 1891 on Pine Grove Avenue: a broad gable with an arched window and a pier on the corner, a carved pediment with a spike, a round bay with a drum on top. */
export function greystones(k: Kit) {
  const st = 0xb7ad97, lt = 0xcac1ab, dk = 0x76726a, slate = 0x5c5d5c, HW = M.HEWN;
  const gable = (D: Shape, x: number, z: number, h: number, y0: number, y1: number, back: number, roof: boolean) => {
    D.quad([x, y0, z + h], [x, y0, z - h], [x, y1, z], [x, y1, z], st, HW); for (const s of [1, -1]) { const e = z + s * (h + 0.15), a = [x + 0.16, y0 + 0.02, e], b = [x + 0.16, y1 + 0.02, z], c = [x + 0.16, y1 + 0.32, z], d = [x + 0.16, y0 + 0.32, e], a2 = [x - (roof ? back : 0.4), y0 + 0.32, e], c2 = [x - (roof ? back : 0.4), y1 + 0.32, z]; if (s > 0) { D.quad(a, b, c, d, dk, CUT); D.quad(d, c, c2, a2, roof ? slate : dk, roof ? M.SHINGLE : CUT); } else { D.quad(b, a, d, c, dk, CUT); D.quad(c, d, a2, c2, roof ? slate : dk, roof ? M.SHINGLE : CUT); } }
    D.quad([x - back, y0, z - h], [x - back, y0, z + h], [x - back, y1, z], [x - back, y1, z], st);
  };
  { const p = k.wall(732.6, -1496.3, 732.9, -1489.9), D = p.draw; gable(D, 0.12, 0, 3.05, 9.1, 12.9, 16, true); plainArch(D, 0.12, 9.7, 0.1, 1.05, 1.9, lt, { t: 0.24 }); D.box(0.2, 9.15, 0, 0.5, 0.3, 6.3, lt, CUT, 'k');
    D.box(0.05, 10.6, -2.95, 0.9, 3.6, 0.7, st, HW, 'b'); D.box(0.05, 12.5, -2.95, 1.1, 0.24, 0.9, dk, CUT); D.box(0.05, 12.95, -2.95, 0.5, 0.7, 0.4, dk, CUT, 'b'); D.box(0.3, 8.6, -1, 0.5, 0.5, 2.4, lt, CUT); }
  { const p = k.wall(732.4, -1502.1, 732.6, -1496.3), D = p.draw, z = -1.1; D.box(0.45, 4.6, z, 0.9, 10.2, 2.9, st, HW, 'kb'); for (const [y, h] of [[1.9, 2.3], [5.9, 2.2]]) win(D, 0.9, y, z, 1.7, h, { trim: lt, head: 0.35, cols: 2, rows: 2 }); D.box(0.55, 9.55, z, 1.1, 0.3, 3.1, lt, CUT); gable(D, 0.9, z, 1.4, 9.7, 11.9, 2.2, false); D.ball(1.02, 10.45, z, 0.12, 0.42, 0.6, 8, lt, CUT); D.cyl(0.8, z, 12, 13.3, 0.13, 0.02, 6, dk, CUT); p.bump(-0.3, 0.9, z - 1.45, z + 1.45, -0.5, 9.7); }
  { const p = k.wall(730.5, -1505.6, 730.5, -1502.3), D = p.draw, r = 1.55; D.cyl(-0.2, 0, -0.4, 12, r, r, 12, st, HW, false); for (const y of [1, 4.4, 7.7, 11.1]) D.cyl(-0.2, 0, y - 0.1, y + 0.12, r + 0.1, r + 0.1, 12, lt, CUT); D.cyl(-0.2, 0, 11.9, 12.15, r + 0.18, r + 0.18, 12, lt, CUT, true);
    for (const a of [-0.8, 0, 0.8]) { p.frame(-0.2, 0, 0, a); for (const y of [1.6, 5, 8.3]) win(p.draw, r - 0.03, y, 0, 0.8, 2, { cols: 1, rows: 2, trim: lt, head: 0.22 }); } p.frame(); p.bump(-0.5, r - 0.2, -r, r, -0.4, 12); }
}
