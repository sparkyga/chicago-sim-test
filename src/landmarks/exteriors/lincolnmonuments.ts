import earcut from 'earcut';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { C as CLASS } from '../../world/classes';
import { person } from './figures';
import { box, SERIF, write, type Kit, type Place } from './kit';
import { endgame, slab } from './monuments';
import { bar } from './roofs';
import { cut } from './statues';

const G = M.GLOSS, PI = Math.PI;
type P2 = [number, number];

/** Cast iron fence of upright ovals between posts with spear tips, on a stone curb. Solid. */
function ironwork(p: Place, ring: P2[], h: number, iron: number, curb: number) {
  const D = p.draw;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length], l = Math.hypot(bx - ax, bz - az), a = Math.atan2(-(bz - az), bx - ax), n = Math.max(1, Math.round(l / 1.45)), s = l / n;
    p.frame((ax + bx) / 2, p.under((ax + bx) / 2, (az + bz) / 2), (az + bz) / 2, a);
    D.box(0, 0.06, 0, l + 0.3, 0.42, 0.3, curb, M.CONCRETE, 'b');
    for (const y of [0.4, h]) D.box(0, y, 0, l, 0.045, 0.04, iron);
    for (let j = 0; j < n; j++) {
      const x = -l / 2 + s * j;
      D.box(x, 0.27 + h / 2, 0, 0.075, h + 0.1, 0.075, iron, 0, 'b'); D.cyl(x, 0, h + 0.3, h + 0.5, 0.05, 0.004, 5, iron);
      // Two ovals and a ring between them in every field.
      for (const u of [0.28, 0.72]) for (let e = 0; e < 8; e++) { const t = (e / 8) * PI * 2, q = ((e + 1) / 8) * PI * 2, v = (w: number) => [x + s * u + Math.cos(w) * s * 0.17, (0.4 + h) / 2 + Math.sin(w) * (h - 0.4) * 0.48, 0]; D.beam(v(t), v(q), 0.034, iron); }
      for (const u of [0, 0.5, 1]) if (u === 0.5) D.beam([x + s * 0.45, (0.4 + h) / 2, 0], [x + s * 0.55, (0.4 + h) / 2, 0], 0.05, iron); else D.beam([x + s * (u ? 0.89 : 0.11), (0.4 + h) / 2, 0], [x + s * u, (0.4 + h) / 2, 0], 0.034, iron);
      for (const u of [0.28, 0.5, 0.72]) D.cyl(x + s * u, 0, h, h + 0.17, 0.028, 0.004, 4, iron);
    }
    p.frame();
    p.fence(ax, az, bx, bz, -0.6, h + 0.3);
  });
}

/** Couch Tomb, 1858: grey ashlar, a heavy cornice under a flat roof, and a raised front with the name in a panel. */
export function couch(k: Kit) {
  const p = k.at(1541.2, 785.4, -PI / 2), D = p.draw, st = 0xa9a49b, lite = 0xb9b4a9, dark = 0x8f8a81, L = 5.6, W = 4.4, H = 2.75, X = L / 2;
  p.box(0, 0.02, 0, L + 0.5, 0.5, W + 0.5, dark, M.STONE, 'b');
  p.box(0, 0.27 + H / 2, 0, L, H, W, st, M.STONE, 'tb');
  // Deep joints between the courses, and the corner piers a little forward of them.
  for (const y of [0.82, 1.37, 1.92, 2.47]) D.box(0, y, 0, L + 0.012, 0.035, W + 0.012, 0x77726a, 0, 'tb');
  for (const s of [1, -1]) for (const e of [1, -1]) D.box(e * (X - 0.32), 0.27 + H / 2, s * (W / 2 - 0.3), 0.76, H, 0.72, lite, M.STONE, 'tb');
  // Cornice in three steps, then the roof with a few weeds on it.
  let y = 0.27 + H; for (const [h, o, c] of [[0.2, 0.18, st], [0.12, 0.42, lite], [0.17, 0.62, 0xc2bdb1]] as const) { D.box(0, y + h / 2, 0, L + o, h, W + o, c, M.CONCRETE); y += h; }
  D.box(-0.1, y + 0.07, 0, L - 0.5, 0.14, W - 0.4, dark, M.CONCRETE, 'b');
  p.block([[-X - 0.3, -W / 2 - 0.3], [X + 0.3, -W / 2 - 0.3], [X + 0.3, W / 2 + 0.3], [-X - 0.3, W / 2 + 0.3]], 0.27 + H, y + 0.12);
  for (const [x, z, r] of [[-1.7, 1.2, 0.34], [-0.4, -1.3, 0.28], [0.9, 1.3, 0.3], [-2, -0.9, 0.22]]) { D.ball(x, y + 0.16, z, r, r * 0.8, r, 6, 0x5c7a3e, M.FOLIAGE, -0.3, 1); }
  // Raised front with a curved top, and a lower one at the back.
  const crest = (x: number, w: number, lo: number, hi: number, t: number) => { const N = 10, at = (i: number) => { const u = (i / N) * 2 - 1; return [u * w / 2, y + lo + (hi - lo) * (1 - u * u)]; }; for (let i = 0; i < N; i++) { const [a, ya] = at(i), [b, yb] = at(i + 1); D.quad([x + t / 2, y, b], [x + t / 2, y, a], [x + t / 2, ya, a], [x + t / 2, yb, b], lite, M.STONE); D.quad([x - t / 2, y, a], [x - t / 2, y, b], [x - t / 2, yb, b], [x - t / 2, ya, a], lite, M.STONE); D.quad([x + t / 2, ya, a], [x - t / 2, ya, a], [x - t / 2, yb, b], [x + t / 2, yb, b], 0xc2bdb1, M.CONCRETE, true); } for (const s of [1, -1]) D.quad([x + t / 2, y, s * w / 2], [x - t / 2, y, s * w / 2], [x - t / 2, y + lo, s * w / 2], [x + t / 2, y + lo, s * w / 2], lite, M.STONE, true); };
  crest(X - 0.12, W - 0.5, 0.62, 0.98, 0.5); crest(-X + 0.15, W - 0.9, 0.3, 0.5, 0.4);
  p.block([[X - 0.4, -W / 2 + 0.25], [X + 0.15, -W / 2 + 0.25], [X + 0.15, W / 2 - 0.25], [X - 0.4, W / 2 - 0.25]], y, y + 0.9);
  D.box(X + 0.145, y + 0.45, 0, 0.03, 0.46, 1.78, 0x8b867d, 0, 'k');
  p.board(1.62, 0.38, (c, w, h) => { box(c, 0, 0, w, h, '#8b867d'); for (const [d, col] of [[2, '#5e5a53'], [0, '#c9c4b8']] as const) write(c, 'COUCH', w / 2 + d, h / 2 + d, w * 0.9, h * 0.72, col, { font: SERIF, weight: 700 }); }, X + 0.175, y + 0.45, 0, { px: 150 });
  // The iron door that nobody has opened in public since, and a marble shield on each side.
  for (const s of [1, -1]) D.box(X + 0.06, 1.5, s * 0.72, 0.2, 2.46, 0.24, lite, M.CONCRETE, 'b'); D.box(X + 0.06, 2.78, 0, 0.22, 0.24, 1.7, lite, M.CONCRETE);
  D.box(X + 0.02, 1.46, 0, 0.06, 2.4, 1.2, 0x23222b, G); for (const z of [-0.29, 0.29]) for (const [a, b] of [[0.46, 1.36], [1.5, 2.5]]) D.box(X + 0.055, (a + b) / 2, z, 0.03, b - a, 0.44, 0x302f3a, G); D.box(X + 0.08, 1.42, 0.06, 0.04, 0.16, 0.05, 0x8a7a55, G);
  for (const s of [1, -1]) { const z = s * 1.32, m = 0xe6e3da; D.box(X + 0.13, 2.36, z, 0.12, 0.12, 0.74, m); D.box(X + 0.11, 1.92, z, 0.08, 0.78, 0.6, m, 0, 'b'); D.quad([X + 0.15, 1.53, z + 0.3], [X + 0.15, 1.36, z], [X + 0.15, 1.53, z - 0.3], [X + 0.15, 1.53, z - 0.3], m); D.box(X + 0.155, 1.95, z, 0.02, 0.5, 0.36, 0xd4d0c5); }
  ironwork(p, [[4.4, -3.7], [4.4, 3.7], [-4.4, 3.7], [-4.4, -3.7]], 1.12, 0x202326, 0x9c968b);
  // The marker beside it.
  const m = k.at(1546.8, 792.6, -PI / 2 + 0.35), E = m.draw, br = 0x4b2c2a;
  m.column(0, 0, -0.2, 0.95, 0.05, 0x6f7672); E.cyl(0, 0, 0.85, 1.06, 0.1, 0.06, 10, br); m.box(0, 1.55, 0, 0.07, 0.96, 1.3, br, G); E.box(0, 2.06, 0, 0.09, 0.08, 1.0, br, G);
  m.board(1.22, 0.88, (c, w, h) => { box(c, 0, 0, w, h, '#4b2c2a'); c.strokeStyle = '#cdb27a'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12); write(c, 'CITY CEMETERY', w / 2, h * 0.2, w * 0.8, h * 0.16, '#e2c98f', { font: SERIF, weight: 700 }); ['This tomb is from 1858.', 'The graves around it were moved', 'when the cemetery became a park.', 'Moving this one cost too much.'].forEach((t, i) => write(c, t, w / 2, h * (0.42 + i * 0.13), w * 0.84, h * 0.085, '#e2c98f', { font: SERIF, weight: 400 })); }, 0.04, 1.55, 0, { px: 260 });
}

/** Feathers cut into the end of a stone bench: rises from the seat to a tip that curls outwards. */
function wing(D: Shape, st: number) {
  const pts: P2[] = [[-1.0, 0], [-1.28, 0.55], [-1.1, 1.0], [-0.62, 1.42], [0.05, 1.78], [0.62, 1.96], [0.72, 1.8], [0.5, 1.3], [0.42, 0.75], [0.62, 0]], t = 0.24, flat = earcut(pts.flat());
  for (const f of [1, -1]) for (let i = 0; i < flat.length; i += 3) { const v = [flat[i], flat[i + 1], flat[i + 2]].map((e) => [pts[e][0], pts[e][1], f * t]); const [a, b, c] = v, up = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0; if (up === f > 0) D.quad(a, b, c, c, st, M.CONCRETE); else D.quad(a, c, b, b, st, M.CONCRETE); }
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; D.quad([a[0], a[1], t], [b[0], b[1], t], [b[0], b[1], -t], [a[0], a[1], -t], st, M.CONCRETE, true); });
  // Rows of feathers on both faces.
  for (const f of [1, -1]) for (let i = 0; i < 7; i++) { const e = i / 6; D.beam([-1.02 + e * 0.5, 0.5 + e * 0.1 - e * 0.35, f * (t + 0.005)], [0.52 - e * 0.12, 1.84 - e * 1.35, f * (t + 0.005)], 0.05, i % 2 ? 0xa79d8f : 0xd8d0c2); }
}

/** Standing Lincoln: green bronze on a tall block of granite, the chair behind him, and a round bench by Stanford White. */
export function lincoln(k: Kit) {
  const p = k.at(1638, 818.5, -PI / 2), D = p.draw, pink = 0xb7a99c, st = 0xc3b9ab, B = 0x55796c, BD = 0x3f5d54;
  // Two wide steps up to the floor inside the bench.
  p.box(0.6, 0.02, 0, 15.6, 0.3, 17.4, 0xc9c0b1, M.CONCRETE, 'b');
  // Pedestal: plinth, a carved moulding that spreads towards the foot, the block, and bronze studs under the edge.
  p.box(0, 0.36, 0, 3.3, 0.42, 3.3, st, M.STONE, 'b'); p.box(0, 0.82, 0, 2.7, 0.52, 2.7, pink, M.STONE, 'b');
  const sq = (y0: number, y1: number, a: number, b: number, c: number) => { const q = (y: number, h: number, i: number) => [[h, y, h], [h, y, -h], [-h, y, -h], [-h, y, h]][i & 3]; for (let i = 0; i < 4; i++) D.quad(q(y0, a, i), q(y0, a, i + 1), q(y1, b, i + 1), q(y1, b, i), c, M.CONCRETE); };
  sq(1.08, 1.32, 1.32, 1.1, 0xa3968a); sq(1.32, 1.44, 1.1, 1.04, 0xc7bbad);
  for (let i = 0; i < 9; i++) for (const [x, z] of [[1.24, -1.08 + i * 0.27], [-1.08 + i * 0.27, 1.24], [-1.08 + i * 0.27, -1.24]]) D.ball(x, 1.21, z, 0.09, 0.09, 0.09, 5, 0xc7bbad);
  D.box(0, 2.27, 0, 2.04, 1.7, 2.04, pink, M.STONE, 'tb'); D.box(0, 3.16, 0, 2.1, 0.1, 2.1, 0xc7bbad, M.CONCRETE); D.box(0, 3.27, 0, 2.0, 0.12, 2.0, B, G);
  for (let i = 0; i < 6; i++) D.ball(1.03, 3.0, -0.8 + i * 0.32, 0.045, 0.045, 0.045, 6, BD, G);
  p.block([[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05]], 1, 3.33);
  cut(p, 'ABRAHAM LINCOLN', 2.3, 0.26, 1.365, 0.83, 0, '#b7a99c');
  p.frame(0.38, 3.33, 0);
  person(D, { k: 1.93, chest: [0.03, 1.46, 0], look: [0.05, 0.36], rh: [-0.19, 0.98, 0.09], re: [-0.6, 0, 1], lh: [0.19, 1.34, -0.09], le: [0, -0.5, -1], lf: [0.2, 0, -0.1], rf: [-0.04, 0, 0.11] }, { skin: B, cloth: B, hair: BD, shoe: BD, code: G, beard: true });
  // His long coat, open over the waistcoat.
  const K = 1.93, C = (q: number[]) => q.map((e) => e * K);
  for (const s of [1, -1]) { const e = [[0.15, 1.42, s * 0.05], [0.17, 1.12, s * 0.075], [0.18, 0.9, s * 0.1], [0.14, 0.52, s * 0.13]], o = [[0.02, 1.42, s * 0.2], [0.02, 1.12, s * 0.17], [0.0, 0.9, s * 0.2], [-0.02, 0.52, s * 0.24]], b = [[-0.12, 1.42, s * 0.12], [-0.13, 1.12, s * 0.1], [-0.17, 0.9, s * 0.12], [-0.2, 0.5, s * 0.14]]; for (let i = 0; i < 3; i++) for (const [u, v] of [[e, o], [o, b]]) D.quad(C(u[i]), C(v[i]), C(v[i + 1]), C(u[i + 1]), i ? B : BD, G, true); }
  for (let i = 0; i < 3; i++) D.quad(C([-0.12 - [0, 0.01, 0.05][i], [1.42, 1.12, 0.9][i], 0.12]), C([-0.12 - [0, 0.01, 0.05][i], [1.42, 1.12, 0.9][i], -0.12]), C([-0.13 - [0, 0.04, 0.07][i], [1.12, 0.9, 0.5][i], -0.13]), C([-0.13 - [0, 0.04, 0.07][i], [1.12, 0.9, 0.5][i], 0.13]), B, G, true);
  for (const y of [1.36, 1.27, 1.18, 1.09]) D.ball(0.17 * K, y * K, 0, 0.018 * K, 0.018 * K, 0.018 * K, 5, 0x86a598, G); D.box(0.13 * K, 1.5 * K, 0, 0.05 * K, 0.04 * K, 0.13 * K, BD, G);
  // The chair he has just left, its back curling outwards.
  p.frame(-0.5, 3.33, 0);
  D.box(0, 0.86, 0, 0.8, 0.16, 1.3, B, G); D.box(0.36, 0.72, 0, 0.08, 0.26, 1.3, BD, G); for (const z of [-0.57, 0.57]) for (const x of [-0.32, 0.32]) { D.tube([[x, 0, z], [x * 1.06, 0.2, z * 1.03], [x * 0.92, 0.5, z * 0.94], [x, 0.8, z]], [0.09, 0.06, 0.07, 0.1], 7, B, G); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 - 1, b = ((i + 1) / 8) * 2 - 1, q = (u: number, y: number) => [-0.34 + u * u * 0.3 - (y > 1 ? 0.1 : 0), y - (y > 1.3 ? u * u * 0.12 : 0), u * 0.78]; D.quad(q(b, 0.92), q(a, 0.92), q(a, 1.78), q(b, 1.78), i % 2 ? B : 0x4c6e62, G, true); }
  for (const s of [1, -1]) D.tube([[-0.05, 1.68, s * 0.8], [0.0, 1.35, s * 0.72], [0.2, 1.2, s * 0.68], [0.34, 0.95, s * 0.62]], [0.09, 0.06, 0.06, 0.07], 7, B, G);
  p.frame();
  // The bench, open to the south, with wings at its ends.
  const R = 8.3, N = 18, x0 = 1.6;
  for (let i = 0; i < N; i++) {
    const a = PI * (0.6 + (0.8 * (i + 0.5)) / N), x = x0 + Math.cos(a) * R, z = Math.sin(a) * R, l = (PI * 0.8 * R) / N + 0.08, c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number): P2 => [x + c * u - s * v, z + s * u + c * v];
    p.frame(x, 0.16, z, -a);
    D.box(-0.05, 0.08, 0, 1.0, 0.18, l, 0xb5ab9c, M.CONCRETE, 'b'); D.box(-0.02, 0.36, 0, 0.6, 0.4, l, st, M.STONE, 'b'); D.box(-0.06, 0.58, 0, 0.72, 0.09, l + 0.02, 0xd0c7b8, M.CONCRETE);
    D.box(0.36, 0.72, 0, 0.26, 1.24, l, st, M.STONE, 'b'); D.box(0.36, 1.4, 0, 0.42, 0.14, l + 0.02, 0xd0c7b8, M.CONCRETE);
    p.frame();
    p.block([q(-0.45, -l / 2), q(-0.45, l / 2), q(0.5, l / 2), q(0.5, -l / 2)], -0.3, 0.8); p.block([q(0.2, -l / 2), q(0.2, l / 2), q(0.5, l / 2), q(0.5, -l / 2)], 0.8, 1.62);
  }
  for (const s of [1, -1]) {
    const a = PI * (1 + s * 0.415), x = x0 + Math.cos(a) * R, z = Math.sin(a) * R;
    p.frame(x, 0.16, z, -a + PI); D.box(0, 0.24, 0, 1.5, 0.5, 0.72, st, M.STONE, 'b'); p.bump(-0.75, 0.75, -0.36, 0.36, -0.3, 2.2); p.frame(x, 0.62, z, -a + PI); wing(D, 0xcbc2b4);
    p.frame(); // The two bronze globes stand beside the steps.
    const gx = 7.3, gz = s * 5.4; p.box(gx, 0.42, gz, 0.95, 0.6, 0.95, st, M.STONE, 'b'); D.box(gx, 0.76, gz, 1.08, 0.1, 1.08, 0xd0c7b8, M.CONCRETE); D.cyl(gx, gz, 0.8, 0.95, 0.3, 0.22, 12, BD, G); D.ball(gx, 1.36, gz, 0.46, 0.46, 0.46, 14, B, G); for (const y of [-0.16, 0.1, 0.28]) D.box(gx, 1.36 + y, gz, 2 * Math.sqrt(0.2116 - y * y) + 0.012, 0.03, 0.4, BD, G); p.post(gx, gz, 0.48, 0.5, 1.85);
  }
  cut(p, 'ERECTED 1887', 1.5, 0.16, 1.035, 1.9, 0, '#b7a99c');
}

const squares = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#c9c2b3'); const s = W / 10; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) box(c, s * (i + 1), s * (j + 1), s, s, (i + j) % 2 ? '#3f3c38' : '#e9e4d8'); };

/** King or queen cut into the end wall as a shallow relief. */
const relief = (king: boolean) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  box(c, 0, 0, W, H, '#c4bdae');
  const f = (d: number, col: string) => {
    c.fillStyle = col; c.save(); c.translate(W / 2 + d, H * 0.94 + d); c.scale(H * 0.9, -H * 0.9);
    const P: P2[] = king ? [[0.3, 0], [0.26, 0.14], [0.17, 0.2], [0.13, 0.5], [0.22, 0.58], [0.15, 0.62], [0.24, 0.8], [0.06, 0.86], [0.06, 1]] : [[0.32, 0], [0.27, 0.13], [0.16, 0.22], [0.1, 0.5], [0.2, 0.57], [0.13, 0.62], [0.25, 0.9], [0.13, 0.8], [0.05, 0.93]];
    c.beginPath(); for (const [x, y] of P) c.lineTo(x, y); for (const [x, y] of [...P].reverse()) c.lineTo(-x, y); c.closePath(); c.fill(); c.restore();
  };
  f(3, '#8b8476'); f(-2, '#e3dccd'); f(0, '#b1aa9b');
};

/** Tables on the upper floor, and rows of seats that step down to the trail, with boards let into them. */
function tables(k: Kit, p: Place) {
  const D = p.draw, st = 0xc4bdae, top = 0xd0c9ba, dark = 0xaaa395;
  for (const [x, z] of [[-0.6, -4.6], [-0.4, 4.4], [1.2, -0.4]]) {
    p.box(x, 0.35, z, 0.5, 0.74, 0.5, dark, M.CONCRETE, 'b'); p.box(x, 0.75, z, 0.92, 0.1, 0.92, top, M.CONCRETE);
    p.board(0.84, 0.84, squares, x, 0.803, z, { lean: PI / 2, key: 'chessboard' });
    for (const s of [1, -1]) p.box(x, 0.22, z + s * 0.95, 0.95, 0.46, 0.42, st, M.CONCRETE, 'b');
    if (z === -4.6) { endgame(k, p, x, z); continue; }
    // A game that somebody left standing.
    for (let i = 0; i < 9; i++) { const u = ((i * 5) % 8) - 3.5, v = ((i * 3 + (x > 0 ? 1 : 0)) % 8) - 3.5, s = 0.084, c = i % 2 ? 0x2b2622 : 0xf3eee0; D.cyl(x + u * s, z + v * s, 0.805, 0.86 + (i % 3) * 0.02, 0.022, 0.012, 7, c, G); D.ball(x + u * s, 0.87 + (i % 3) * 0.02, z + v * s, 0.015, 0.018, 0.015, 6, c, G); }
  }
  // Tier by tier towards the lake: top edge above its floor, back and front.
  for (const [x0, x1, y1, y0, l, step] of [[2.7, 3.4, 0.48, -1, 5.9, 2.3], [3.4, 4.3, 0.02, -1, 5.9, 0], [5.0, 5.8, -0.08, -1.2, 6.6, 1.9]]) {
    p.box((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, l * 2, step ? st : dark, M.CONCRETE, 'b'); D.box((x0 + x1) / 2, y1 + 0.02, 0, x1 - x0 + 0.05, 0.05, l * 2 + 0.05, top, M.CONCRETE, 'b');
    for (let z = -l + 1.3; step && z < l - 0.6; z += step) p.board(0.6, 0.6, squares, (x0 + x1) / 2, y1 + 0.05, z, { lean: PI / 2, key: 'chessboard' });
  }
  for (const s of [1, -1]) {
    // End walls with a relief, and steps between them and the seats.
    p.box(3.7, -0.1, s * 8.7, 2.2, 1.9, 0.9, st, M.CONCRETE, 'b'); D.box(3.7, 0.88, s * 8.7, 2.3, 0.08, 1.0, top, M.CONCRETE);
    p.board(0.86, 1.3, relief(s < 0), 4.815, 0.12, s * 8.7, { px: 110, key: `relief${s}` }); p.board(1.3, 1.3, relief(s > 0), 3.7, 0.12, s * 9.165, { a: -s * PI / 2, px: 110, key: `reliefs${s}` });
    p.stairs(4.7, p.under(4.7, s * 7.1), s * 7.1, 2.8, 0, s * 7.1, 2.2, dark, M.CONCRETE);
    p.box(6.4, p.under(6.4, s * 10.2) + 0.15, s * 10.2, 0.8, 0.9, 4.4, st, M.CONCRETE, 'b'); for (const z of [-1.2, 1.2]) p.board(0.6, 0.6, squares, 6.4, p.under(6.4, s * 10.2) + 0.605, s * 10.2 + z, { lean: PI / 2, key: 'chessboard' });
  }
}

/** Outline of the roof in the pavilion's frame: a leaf with a point at each end, straight to the lake and round to the west. */
const LEAF: [number, number][] = [[3.4, -13.4], [1.2, -12.7], [-1.6, -10.9], [-3.8, -8.2], [-5.3, -4.6], [-5.8, -0.6], [-5.5, 3.6], [-4.3, 7.4], [-2.2, 10.4], [0.4, 12.4], [2.6, 13.5], [3.5, 9.5], [4.0, 5], [4.2, 0], [4.1, -5], [3.8, -9.6]];

/** Chess Pavilion, 1957: one leaf of concrete on two flared piers, tilted up towards the lake, over stone benches with boards. */
export function chess(k: Kit) {
  const y = Math.max(...[[2070.1, 965.2], [2072.6, 971], [2077.5, 973.8], [2076.1, 954.9], [2071.6, 958.8]].map(([x, z]) => k.ground(x, z))) + 0.1, p = k.at(2074.6, 964.5, 0.07, y), D = p.draw, conc = 0xb9b2a4, dark = 0x9d9689;
  // Upper floor, the size of the mapped building.
  const ring: P2[] = [[2070.1, 965.2], [2070.5, 967.3], [2072.6, 971], [2074.3, 972.5], [2077.5, 973.8], [2076.1, 954.9], [2073, 957.1], [2071.6, 958.8], [2070.6, 960.8]], grow = ring.map(([x, z]): P2 => { const dx = x - 2075.6, dz = z - 964.4, l = Math.hypot(dx, dz); return [x + (dx / l) * 0.6, z + (dz / l) * 0.6]; });
  slab(p, grow, 0, 0xaaa396, M.CONCRETE, 0.5);
  grow.forEach(([x, z], i) => { const [u, w] = grow[(i + 1) % grow.length], A = p.local(x, 0, z), B = p.local(u, 0, w); D.quad([B[0], -0.9, B[2]], [A[0], -0.9, A[2]], [A[0], 0, A[2]], [B[0], 0, B[2]], dark, M.CONCRETE, true); });
  // The roof: thick over the piers, thin at the rim, and 1.5 m higher on the lake side.
  const under = (x: number, z: number) => 3.5 + (x + 5.8) * 0.15 + Math.max(0, -z - 6) * 0.05, thick = (x: number, z: number) => 0.16 + 0.34 * Math.max(0, 1 - Math.hypot((x + 0.4) / 5.2, z / 12.5)), n = LEAF.length, mid = (t: number): number[][] => LEAF.map(([x, z]) => [-0.3 + (x + 0.3) * t, z * t]), rows = [0, 0.5, 0.8, 1].map(mid);
  for (let r = 1; r < rows.length; r++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, q = [rows[r - 1][i], rows[r - 1][j], rows[r][j], rows[r][i]], lo = q.map(([x, z]) => [x, under(x, z), z]), hi = q.map(([x, z]) => [x, under(x, z) + thick(x, z), z]);
    D.quad(lo[0], lo[1], lo[2], lo[3], 0xa39c8f, M.CONCRETE, true); D.quad(hi[3], hi[2], hi[1], hi[0], conc, M.CONCRETE, true);
    if (r === rows.length - 1) D.quad(lo[2], lo[3], hi[3], hi[2], 0xcfc8b9, M.CONCRETE, true);
    const w = q.map(([x, z]) => p.world(x, under(x, z) + thick(x, z), z)); p.floors.tri3(w[0], w[2], w[1], 0.25, CLASS.PAVED); p.floors.tri3(w[0], w[3], w[2], 0.25, CLASS.PAVED);
  }
  // Ribs across the underside.
  for (const z of [-7.6, -2.6, 2.6, 7.6]) bar(D, [-3.4, under(-3.4, z) - 0.04, z], [3.2, under(3.2, z) - 0.04, z], 0.2, 0x958e81, M.CONCRETE);
  // Two piers that spread like tree trunks into the slab.
  for (const s of [1, -1]) {
    const z = s * 5.1, N = 7, X = -2.2, prof = (t: number) => 0.42 + 2.1 * t ** 3.4;
    for (let i = 0; i < N; i++) {
      const t = i / N, u = (i + 1) / N, h = (q: number, x: number) => Math.min(under(x, z) + 0.04, q * (under(X, z) + 0.06)), a = prof(t), b = prof(u), wa = 0.5 + t ** 3 * 0.5, wb = 0.5 + u ** 3 * 0.5;
      const c = (sx: number, sz: number, w: number, d: number, q: number) => { const x = X + sx * w + (sx > 0 ? (q > 0.55 ? (q - 0.55) * 2.4 : 0) : 0); return [x, q >= 0.999 ? under(x, z + sz * d) + 0.05 : h(q, X), z + sz * d]; };
      for (const [p0, p1] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) D.quad(c(p0[0], p0[1], wa, a, t), c(p1[0], p1[1], wa, a, t), c(p1[0], p1[1], wb, b, u), c(p0[0], p0[1], wb, b, u), i % 2 ? conc : 0xb5aea0, M.CONCRETE);
    }
    p.block([[X - 0.5, z - 0.5], [X + 0.5, z - 0.5], [X + 0.5, z + 0.5], [X - 0.5, z + 0.5]], -0.5, 3);
  }
  tables(k, p);
}
