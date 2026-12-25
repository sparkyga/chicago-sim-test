import { floods } from './floods';
import earcut from 'earcut';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { C as CLASS } from '../../world/classes';
import { person } from './figures';
import { box, SERIF, write, type Kit, type Place } from './kit';
import { endgame, slab } from './monuments';
import { lectern } from './outdoors';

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
      D.box(x, 0.32 + h / 2, 0, 0.1, h + 0.2, 0.1, iron, 0, 'b'); D.box(x, h + 0.36, 0, 0.15, 0.05, 0.15, iron); D.cyl(x, 0, h + 0.4, h + 0.66, 0.06, 0.004, 6, iron);
      // Two long links in every field, joined by bars with a small ring, and arches with spear tips over the gaps.
      const m = (0.36 + h) / 2, H = (h - 0.36) * 0.47, w = s * 0.15, link = (u: number) => { const q: P2[] = [[w, H * 0.5], [w * 0.5, H], [-w * 0.5, H], [-w, H * 0.5], [-w, -H * 0.5], [-w * 0.5, -H], [w * 0.5, -H], [w, -H * 0.5]]; q.forEach((e, i) => { const f = q[(i + 1) % 8]; D.beam([x + s * u + e[0], m + e[1], 0], [x + s * u + f[0], m + f[1], 0], 0.045, iron); }); };
      link(0.25); link(0.75); for (const [u, v] of [[0, 0.1], [0.4, 0.6], [0.9, 1]]) D.beam([x + s * u, m, 0], [x + s * v, m, 0], 0.036, iron); D.cylZ(x + s * 0.5, m, 0, 0.055, 0.06, 7, iron);
      for (const u of [0.5, 1]) for (let e = 0; e < 4; e++) { const t = (e / 4) * PI, q = ((e + 1) / 4) * PI, v = (g: number) => [x + s * u + Math.cos(g) * s * 0.13, h - 0.02 + Math.sin(g) * 0.13, 0]; D.beam(v(t), v(q), 0.034, iron); }
      for (const u of [0.25, 0.5, 0.75]) D.cyl(x + s * u, 0, h + (u === 0.5 ? 0.1 : 0), h + (u === 0.5 ? 0.3 : 0.18), 0.032, 0.004, 5, iron);
    }
    p.frame();
    p.fence(ax, az, bx, bz, -0.6, h + 0.16);
  });
}

/** Couch Tomb, 1858: smooth grey stone between corner piers with deep joints, a heavy cornice, and a raised front with the name in a panel. */
export function couch(k: Kit) {
  const p = k.at(1541.2, 785.4, -PI / 2), D = p.draw, st = 0xa8a096, lite = 0xb7afa3, dark = 0x8f8880, L = 5.6, W = 4.4, H = 2.75, X = L / 2;
  p.box(0, 0.02, 0, L + 0.5, 0.5, W + 0.5, dark, 0, 'b');
  p.box(0, 0.27 + H / 2, 0, L, H, W, st, 0, 'tb');
  // Corner piers and long blocks along the sides, with grooves between their courses.
  for (const s of [1, -1]) for (const e of [1, -1]) for (let j = 0; j < 7; j++) D.box(e * (X - 0.34), 0.27 + (H / 7) * (j + 0.5), s * (W / 2 - 0.31), 0.84, H / 7 - 0.045, 0.78, [lite, 0xb1a99d, 0xbab2a6][(j * 2 + (s > 0 ? 1 : 0)) % 3]);
  for (const s of [1, -1]) for (let j = 1; j < 7; j++) D.box(0, 0.27 + (H / 7) * j, s * W / 2, L - 1.5, 0.03, 0.02, 0x6f6961); for (const s of [1, -1]) for (let j = 0; j < 7; j++) for (const u of j % 2 ? [-0.9, 0.9] : [0]) D.box(u, 0.27 + (H / 7) * (j + 0.5), s * W / 2, 0.025, H / 7 - 0.03, 0.02, 0x6f6961);
  // Cornice in three steps, then the roof with a few weeds on it.
  let y = 0.27 + H; for (const [h, o, c] of [[0.2, 0.18, st], [0.12, 0.42, lite], [0.17, 0.62, 0xc2bdb1]] as const) { D.box(0, y + h / 2, 0, L + o, h, W + o, c, M.CONCRETE); y += h; }
  D.box(-0.1, y + 0.07, 0, L - 0.5, 0.14, W - 0.4, dark, M.CONCRETE, 'b');
  p.block([[-X - 0.3, -W / 2 - 0.3], [X + 0.3, -W / 2 - 0.3], [X + 0.3, W / 2 + 0.3], [-X - 0.3, W / 2 + 0.3]], 0.27 + H, y + 0.12);
  for (const [x, z, r] of [[-1.7, 1.2, 0.34], [-0.4, -1.3, 0.28], [0.9, 1.3, 0.3], [-2, -0.9, 0.22]]) { D.ball(x, y + 0.16, z, r, r * 0.8, r, 6, 0x5c7a3e, M.FOLIAGE, -0.3, 1); }
  // Raised front with a curved top, and a lower one at the back.
  const crest = (x: number, w: number, lo: number, hi: number, t: number) => { const N = 10, at = (i: number) => { const u = (i / N) * 2 - 1; return [u * w / 2, y + lo + (hi - lo) * (1 - Math.abs(u) ** 1.25)]; }; for (let i = 0; i < N; i++) { const [a, ya] = at(i), [b, yb] = at(i + 1); D.quad([x + t / 2, y, b], [x + t / 2, y, a], [x + t / 2, ya, a], [x + t / 2, yb, b], lite); D.quad([x - t / 2, y, a], [x - t / 2, y, b], [x - t / 2, yb, b], [x - t / 2, ya, a], lite); D.quad([x + t / 2, ya, a], [x - t / 2, ya, a], [x - t / 2, yb, b], [x + t / 2, yb, b], 0xc2bdb1, M.CONCRETE); } for (const s of [1, -1]) D.quad([x + t / 2, y, s * w / 2], [x - t / 2, y, s * w / 2], [x - t / 2, y + lo, s * w / 2], [x + t / 2, y + lo, s * w / 2], lite, 0); };
  crest(X - 0.12, 3.5, 0.62, 0.9, 0.5); crest(-X + 0.15, W - 0.9, 0.3, 0.5, 0.4);
  p.block([[X - 0.4, -W / 2 + 0.25], [X + 0.15, -W / 2 + 0.25], [X + 0.15, W / 2 - 0.25], [X - 0.4, W / 2 - 0.25]], y, y + 0.9);
  p.board(1.5, 0.42, (c, w, h) => {
    const r = h * 0.36, m = h * 0.06, shape = (e: number) => { c.beginPath(); c.moveTo(m + r + e, m + e); c.lineTo(w - m - r - e, m + e); c.arc(w - m - r * 0.75, h / 2, h / 2 - m - e, -PI / 2, PI / 2); c.lineTo(m + r + e, h - m - e); c.arc(m + r * 0.75, h / 2, h / 2 - m - e, PI / 2, PI * 1.5); c.closePath(); };
    box(c, 0, 0, w, h, '#b7afa3'); shape(0); c.fillStyle = '#6d665e'; c.fill(); shape(h * 0.045); c.fillStyle = '#9d958a'; c.fill(); for (const [d, col] of [[2.5, '#5a544d'], [-1.5, '#d6cfc3'], [0, '#aaa297']] as const) write(c, 'COUCH', w / 2 + d, h / 2 + d, w * 0.72, h * 0.56, col, { font: SERIF, weight: 700 }); }, X + 0.14, y + 0.43, 0, { px: 170 });
  // The iron door that nobody has opened in public since, and a marble shield on each side.
  for (const s of [1, -1]) { D.box(X + 0.03, 1.5, s * 0.78, 0.1, 2.46, 0.14, 0x7b746b, 0, 'b'); D.cyl(X + 0.07, s * 0.68, 0.27, 2.72, 0.1, 0.1, 9, 0xc6beb1, 0, false); } D.box(X + 0.06, 2.84, 0, 0.2, 0.3, 2.9, lite);
  D.box(X + 0.02, 1.46, 0, 0.06, 2.4, 1.2, 0x23222b, G); for (const z of [-0.29, 0.29]) for (const [a, b] of [[0.46, 1.36], [1.5, 2.5]]) D.box(X + 0.055, (a + b) / 2, z, 0.03, b - a, 0.44, 0x302f3a, G); D.box(X + 0.08, 1.42, 0.06, 0.04, 0.16, 0.05, 0x8a7a55, G);
  for (const s of [1, -1]) { const z = s * 1.32, m = 0xe6e3da; D.box(X + 0.13, 2.36, z, 0.12, 0.12, 0.74, m); D.box(X + 0.11, 1.92, z, 0.08, 0.78, 0.6, m, 0, 'b'); D.quad([X + 0.15, 1.53, z + 0.3], [X + 0.15, 1.36, z], [X + 0.15, 1.53, z - 0.3], [X + 0.15, 1.53, z - 0.3], m); D.box(X + 0.155, 1.95, z, 0.02, 0.5, 0.36, 0xd4d0c5); }
  for (const [x, z, r] of [[3.5, 2.7, 0.3], [3.7, -1.6, 0.24], [-0.6, 3.0, 0.32], [1.7, -3.0, 0.26], [-3.6, -2.2, 0.34], [-3.7, 1.4, 0.26], [3.3, 0.9, 0.18], [-2.2, 3.05, 0.22]]) D.ball(x, p.under(x, z) + 0.02, z, r, r * 0.8, r, 6, 0x5f8a40, M.FOLIAGE, -0.2, 1);
  ironwork(p, [[4.4, -3.7], [4.4, 3.7], [-4.4, 3.7], [-4.4, -3.7]], 1.12, 0x202326, 0x9c968b);
  // The marker beside it.
  const m = k.at(1546.8, 792.6, -PI / 2 + 0.35), E = m.draw, br = 0x4b2c2a;
  m.column(0, 0, -0.2, 0.95, 0.05, 0x6f7672); E.cyl(0, 0, 0.85, 1.06, 0.1, 0.06, 10, br); m.box(0, 1.55, 0, 0.07, 0.96, 1.3, br, G); E.box(0, 2.06, 0, 0.09, 0.08, 1.0, br, G);
  m.board(1.22, 0.88, (c, w, h) => { box(c, 0, 0, w, h, '#4b2c2a'); c.strokeStyle = '#cdb27a'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12); write(c, 'CITY CEMETERY', w / 2, h * 0.2, w * 0.8, h * 0.16, '#e2c98f', { font: SERIF, weight: 700 }); ['This tomb is from 1858.', 'The graves around it were moved', 'when the cemetery became a park.', 'Moving this one cost too much.'].forEach((t, i) => write(c, t, w / 2, h * (0.42 + i * 0.13), w * 0.84, h * 0.085, '#e2c98f', { font: SERIF, weight: 400 })); }, 0.04, 1.55, 0, { px: 260 });
}

/** Outline of the wings at the ends of the bench, seen from their side: the shoulder to the left, the tip at the top right. */
const WING: P2[] = [[-1.06, 0], [-1.07, 0.17], [-1.14, 0.32], [-1.28, 0.47], [-1.32, 0.64], [-1.285, 0.815], [-1.17, 1.02], [-0.97, 1.21], [-0.71, 1.38], [-0.37, 1.53], [-0.13, 1.6], [0.04, 1.58], [0.09, 1.5], [0.05, 1.36], [-0.05, 1.15], [-0.115, 0.88], [-0.12, 0.64], [-0.08, 0.34], [0, 0]];
/** Feathers in three rows, carved flat. */
const feathers = (flip: boolean): ((c: CanvasRenderingContext2D, w: number, h: number) => void) => (c, w, h) => {
  const k = h / 1.7; c.save(); c.translate(flip ? w - w * 0.93 : w * 0.93, h * 0.985); c.scale(flip ? -k : k, -k);
  c.beginPath(); for (const [x, y] of WING) c.lineTo(x * 0.985 - 0.006, y * 0.988 + 0.006); c.closePath(); c.fillStyle = '#c0b0a2'; c.fill(); c.clip(); c.lineJoin = c.lineCap = 'round';
  const row = (A: P2[], B: P2[], wide: number) => A.forEach((a, i) => { const b = B[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * wide, ny = (dx / l) * wide, path = () => { c.beginPath(); c.moveTo(a[0] + nx * 0.7, a[1] + ny * 0.7); c.quadraticCurveTo(a[0] + dx * 0.5 + nx * 1.35, a[1] + dy * 0.5 + ny * 1.35, b[0] - dx * 0.1 + nx, b[1] - dy * 0.1 + ny); c.quadraticCurveTo(b[0] + dx * 0.05 + nx * 0.6, b[1] + dy * 0.05 + ny * 0.6, b[0], b[1] - 0.01); c.lineTo(a[0] - nx * 0.7, a[1] - ny * 0.7); };
    path(); c.fillStyle = i % 2 ? '#bcab9d' : '#c5b6a8'; c.fill(); c.lineWidth = 0.028; c.strokeStyle = '#7f7065'; c.stroke(); path(); c.lineWidth = 0.011; c.strokeStyle = '#efe5da'; c.stroke(); });
  row([[-0.7, 1.3], [-0.72, 1.17], [-0.74, 1.04], [-0.78, 0.92], [-0.8, 0.8], [-0.8, 0.69], [-0.74, 0.57], [-0.66, 0.45], [-0.56, 0.34], [-0.46, 0.22]], [[0.03, 1.54], [0.02, 1.36], [-0.06, 1.18], [-0.13, 1.0], [-0.19, 0.84], [-0.2, 0.7], [-0.2, 0.56], [-0.18, 0.42], [-0.16, 0.28], [-0.14, 0.14]], 0.072);
  row([[-1.02, 1.05], [-1.06, 0.95], [-1.08, 0.86], [-1.08, 0.77], [-1.06, 0.68], [-1.0, 0.59], [-0.94, 0.5], [-0.88, 0.4]], [[-0.62, 1.26], [-0.64, 1.1], [-0.66, 0.97], [-0.68, 0.85], [-0.7, 0.74], [-0.68, 0.62], [-0.6, 0.5], [-0.52, 0.38]], 0.056);
  c.lineWidth = 0.02; for (const [x, y, r] of [[-1.16, 0.88, 0.05], [-1.2, 0.78, 0.05], [-1.21, 0.67, 0.05], [-1.17, 0.56, 0.05], [-1.09, 0.48, 0.05], [-1.0, 0.4, 0.05], [-0.92, 0.3, 0.05], [-1.12, 0.97, 0.05]]) { c.strokeStyle = '#7f7065'; c.beginPath(); c.arc(x, y, r, -0.9, 1.6); c.stroke(); c.strokeStyle = '#efe5da'; c.lineWidth = 0.008; c.beginPath(); c.arc(x - 0.008, y, r, -0.9, 1.6); c.stroke(); c.lineWidth = 0.02; }
  c.restore();
};
/** The wing itself, 0.4 m thick, in a frame with the shoulder toward -x. */
function wing(D: Shape, st: number) {
  const t = 0.2, flat = earcut(WING.flat());
  for (const f of [1, -1]) for (let i = 0; i < flat.length; i += 3) { const [a, b, c] = [flat[i], flat[i + 1], flat[i + 2]].map((e) => [WING[e][0], WING[e][1], f * t]), up = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0; if (up === f > 0) D.quad(a, b, c, c, st); else D.quad(a, c, b, b, st); }
  WING.forEach((a, i) => { const b = WING[(i + 1) % WING.length]; D.quad([a[0], a[1], t], [b[0], b[1], t], [b[0], b[1], -t], [a[0], a[1], -t], st, 0); });
}

/** Lincoln has stood up to speak: head bowed, one hand at the lapel, the other behind his back, his long coat open. Feet at the origin, +x forward. */
function speaker(D: Shape, k: number, c: number, deep: number, light: number) {
  const q = (v: number[]) => v.map((e) => e * k), hair = deep;
  person(D, { k, hips: [-0.01, 0.99, 0], chest: [0.01, 1.485, 0], look: [0.04, 0.3], rh: [-0.2, 1.02, 0.07], re: [-0.35, 0, 1], lh: [0.185, 1.34, -0.075], le: [0.1, -0.7, -1], rf: [-0.05, 0, 0.125], lf: [0.16, 0, -0.105], rk: [1, 0, 0.1], lk: [1, 0, -0.1] }, { skin: light, cloth: c, legs: c, hair, shoe: deep, bulk: 1.16, sides: 11 });
  // Hair on end, a beard along the jaw, ears.
  const H: number[] = [0.085, 1.735, 0]; for (const [x, y, z, a, b, e] of [[-0.03, 0.055, 0, 0.115, 0.1, 0.112], [0.035, 0.105, 0.03, 0.07, 0.045, 0.06], [0.02, 0.112, -0.03, 0.075, 0.045, 0.055], [-0.03, 0.015, 0.082, 0.07, 0.085, 0.035], [-0.03, 0.015, -0.082, 0.07, 0.085, 0.035], [-0.075, -0.02, 0, 0.06, 0.09, 0.085]]) D.ball((H[0] + x) * k, (H[1] + y) * k, z * k, a * k, b * k, e * k, 9, hair);
  for (const [x, y, z, r] of [[0.075, -0.115, 0, 0.042], [0.045, -0.095, 0.05, 0.035], [0.045, -0.095, -0.05, 0.035], [0.02, -0.05, 0.075, 0.03], [0.02, -0.05, -0.075, 0.03]]) D.ball((H[0] + x) * k, (H[1] + y) * k, z * k, r * k, r * 1.05 * k, r * k, 6, hair);
  // The frock coat: a shell from the shoulders to the knee, its front edges falling apart.
  const L = [[1.5, 0.085, 0.175, 0.02, 0.62], [1.43, 0.125, 0.232, 0.01, 0.42], [1.28, 0.148, 0.218, 0.01, 0.44], [1.1, 0.145, 0.19, 0, 0.44], [0.95, 0.172, 0.21, -0.012, 0.42], [0.76, 0.178, 0.235, -0.025, 0.5], [0.58, 0.19, 0.258, -0.04, 0.58]], N = 16, at = (i: number, j: number) => { const [y, dx, dz, ox, gap] = L[j], a = gap + ((Math.PI * 2 - gap * 2) * i) / N, f = j > 3 ? 1 + 0.035 * Math.sin(i * 2.7) : 1; return q([ox + Math.cos(a) * dx * f, y, Math.sin(a) * dz * f]); };
  for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < N; i++) D.quad(at(i + 1, j + 1), at(i, j + 1), at(i, j), at(i + 1, j), i === 0 || i === N - 1 ? light : (i + j) % 5 ? c : light, 0);
  // Lapels, a waistcoat with its buttons, the bow tie.
  for (const s of [1, -1]) { D.quad(q([0.085, 1.5, s * 0.05]), q([0.15, 1.36, s * 0.15]), q([0.155, 1.18, s * 0.075]), q([0.12, 1.42, s * 0.045]), light, 0); D.quad(q([0.1, 1.51, s * 0.012]), q([0.105, 1.535, s * 0.075]), q([0.105, 1.485, s * 0.075]), q([0.1, 1.505, s * 0.012]), deep, 0); }
  D.quad(q([0.13, 1.42, 0.045]), q([0.155, 1.06, 0.09]), q([0.155, 1.06, -0.09]), q([0.13, 1.42, -0.045]), light, 0); for (const s of [1, -1]) D.quad(q([0.155, 1.06, s * 0.09]), q([0.155, 1.06, 0]), q([0.158, 1.0, s * 0.03]), q([0.156, 1.02, s * 0.085]), light, 0); D.quad(q([0.152, 1.06, 0.1]), q([0.14, 0.78, 0.1]), q([0.14, 0.78, -0.1]), q([0.152, 1.06, -0.1]), c, 0); D.quad(q([0.156, 1.0, 0.004]), q([0.144, 0.79, 0.004]), q([0.144, 0.79, -0.004]), q([0.156, 1.0, -0.004]), deep, 0); for (const y of [1.36, 1.29, 1.22, 1.15]) D.ball(0.146 * k, y * k, 0, 0.011 * k, 0.011 * k, 0.008 * k, 5, deep);
  for (const y of [1.31, 1.2, 1.09]) D.ball(0.142 * k, y * k, 0.1 * k, 0.012 * k, 0.012 * k, 0.01 * k, 5, deep);
}

/** Standing Lincoln, 1887: green bronze on one block of granite, the chair behind him, and a round bench by Stanford White. Restored from April to July 2026 (page of the Park District): the stone is clean and its joints
 *  are new, the bronze has fresh wax, which makes the green deeper, and new lamps stand at the steps. How deep the green is now is a guess. */
export function lincoln(k: Kit) {
  const p = k.at(1638, 818.5, -PI / 2), D = p.draw, rose = 0xc0ac9f, st = 0xcabcae, pale = 0xd9cdc0, B = 0x64806f, BD = 0x43594e, BL = 0x819c8b;
  // Two wide steps up to the floor inside the bench.
  p.box(0.6, 0.02, 0, 15.6, 0.3, 17.4, 0xc9c0b1, M.CONCRETE, 'b');
  // Pedestal: a step, the plinth with the name, a band of palmettes that spreads towards the foot, a cord, and the block with its stars.
  p.box(0, 0.31, 0, 3.05, 0.3, 3.05, st, 0, 'b'); p.box(0, 0.72, 0, 2.5, 0.54, 2.5, rose, 0, 'b');
  const sq = (y0: number, y1: number, a: number, b: number, c: number) => { const q = (y: number, h: number, i: number) => [[h, y, h], [h, y, -h], [-h, y, -h], [-h, y, h]][i & 3]; for (let i = 0; i < 4; i++) D.quad(q(y0, a, i), q(y0, a, i + 1), q(y1, b, i + 1), q(y1, b, i), c); };
  sq(0.99, 1.05, 1.25, 1.21, pale); sq(1.05, 1.32, 1.21, 0.99, st); for (const e of [1, -1]) { D.tube([[e * 0.95, 1.36, -0.98], [e * 0.95, 1.36, 0.98]], [0.045, 0.045], 7, pale); D.tube([[-0.98, 1.36, e * 0.95], [0.98, 1.36, e * 0.95]], [0.045, 0.045], 7, pale); }
  for (let f = 0; f < 4; f++) { const a = (f * PI) / 2, c = Math.cos(a), e = Math.sin(a); for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) { const h = 1.075 + j * 0.085, r = 1.19 - j * 0.07, w = -r + 0.08 + ((r * 2 - 0.16) * (i + (j % 2 ? 0.5 : 0))) / 12; if (w > r - 0.05) continue; const v = (u: number, y: number, z: number) => [u * c + z * e, y, -u * e + z * c]; D.quad(v(r + 0.02, h, w - 0.062), v(r + 0.02, h, w + 0.062), v(r - 0.035, h + 0.075, w + 0.012), v(r - 0.035, h + 0.075, w - 0.012), (i + j) % 2 ? pale : 0xa39184); } }
  { const lo = 0.9, hi = 0.87, q = (y: number, h: number, i: number) => [[h, y, h], [h, y, -h], [-h, y, -h], [-h, y, h]][i & 3]; for (let i = 0; i < 4; i++) D.quad(q(1.4, lo, i), q(1.4, lo, i + 1), q(3.17, hi, i + 1), q(3.17, hi, i), rose); D.quad([-hi, 3.17, hi], [hi, 3.17, hi], [hi, 3.17, -hi], [-hi, 3.17, -hi], pale); }
  for (let i = 0; i < 6; i++) { const z = -0.7 + i * 0.28; for (let e = 0; e < 5; e++) { const a = PI / 2 + (e / 5) * PI * 2, v = (t: number, r: number) => [0.885 + (r < 0.03 ? 0.012 : 0), 3.04 + Math.sin(t) * r, z + Math.cos(t) * r]; D.quad(v(a, 0.055), v(a + 0.63, 0.022), v(a, 0.001), v(a - 0.63, 0.022), 0x6d5f55); } }
  D.box(0, 3.21, 0, 1.68, 0.09, 1.68, BD); D.box(0, 3.29, 0, 1.6, 0.09, 1.6, B);
  p.block([[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]], 0.9, 3.33);
  p.board(2.2, 0.24, (c, w, h) => { box(c, 0, 0, w, h, '#c0ac9f'); write(c, 'THE GIFT OF ELI BATES', w / 2 + 1.5, h / 2 + 1.5, w * 0.94, h * 0.72, '#e8dccf', { font: SERIF, weight: 400 }); write(c, 'THE GIFT OF ELI BATES', w / 2, h / 2, w * 0.94, h * 0.72, '#5d5048', { font: SERIF, weight: 400 }); }, 1.257, 0.74, 0, { px: 130 });
  p.frame(0.3, 3.33, 0); speaker(D, 1.98, B, BD, BL);
  // The chair he has just left: legs of a lion, a broad back that curls outwards.
  p.frame(-0.42, 3.33, 0);
  D.box(0.02, 0.95, 0, 0.78, 0.13, 1.42, B); D.box(0.4, 0.8, 0, 0.05, 0.2, 1.2, BD); for (const y of [0.88, 1.01]) D.tube([[0.41, y, -0.72], [0.41, y, 0.72]], [0.03, 0.03], 6, BL);
  for (const z of [-0.6, 0.6]) for (const x of [-0.32, 0.33]) { const e = Math.sign(z); D.tube([[x, 0.9, z], [x * 1.08, 0.66, z + e * 0.045], [x * 0.98, 0.36, z - e * 0.01], [x, 0.09, z]], [0.095, 0.1, 0.055, 0.055], 8, B); D.ball(x + 0.03, 0.055, z, 0.1, 0.06, 0.08, 7, BD); }
  for (const s of [1, -1]) D.tube([[-0.33, 1.0, s * 0.45], [-0.36, 1.2, s * 0.46]], [0.05, 0.05], 6, BD);
  { const n = 12, q = (u: number, t: number) => [-0.4 + u * u * 0.34 - t * 0.1 - (t > 0.9 ? 0.05 : 0), 1.16 + t * (0.66 + u * u * 0.14), u * (0.72 + t * 0.09)]; for (let i = 0; i < n; i++) { const a = (i / n) * 2 - 1, b = ((i + 1) / n) * 2 - 1; for (const [t0, t1, c] of [[0, 0.5, BD], [0.5, 0.92, B], [0.92, 1, BL]] as const) D.quad(q(b, t0), q(a, t0), q(a, t1), q(b, t1), c, 0); } }
  for (const s of [1, -1]) D.tube([[-0.04, 1.62, s * 0.78], [0.04, 1.36, s * 0.72], [0.22, 1.16, s * 0.68], [0.36, 1.02, s * 0.64]], [0.05, 0.05, 0.055, 0.06], 7, B);
  p.frame();
  // The bench, open to the south: smooth granite with a round edge on top, and a wing at either end.
  const R = 8.3, N = 18, x0 = 1.6, arc = (i: number) => PI * (0.6 + (0.8 * i) / N), on = (i: number, o: number, y: number) => [x0 + Math.cos(arc(i)) * (R + o), y, Math.sin(arc(i)) * (R + o)];
  for (let i = 0; i < N; i++) {
    const a = arc(i + 0.5), x = x0 + Math.cos(a) * R, z = Math.sin(a) * R, l = (PI * 0.8 * R) / N + 0.08, c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number): P2 => [x + c * u - s * v, z + s * u + c * v];
    p.frame(x, 0.16, z, -a);
    D.box(-0.05, 0.08, 0, 1.0, 0.18, l, 0xb5a698, 0, 'b'); D.box(-0.02, 0.36, 0, 0.6, 0.4, l, st, 0, 'b'); D.box(-0.06, 0.58, 0, 0.74, 0.1, l + 0.02, pale);
    D.box(0.36, 0.74, 0, 0.3, 1.2, l, i % 3 === 1 ? 0xbcad9f : st, 0, 'b'); if (i % 3 === 0) D.box(0.36, 0.74, l / 2, 0.32, 1.22, 0.02, 0x8d7f74, 0, 'tb');
    p.frame();
    p.block([q(-0.45, -l / 2), q(-0.45, l / 2), q(0.5, l / 2), q(0.5, -l / 2)], -0.3, 0.8); p.block([q(0.2, -l / 2), q(0.2, l / 2), q(0.5, l / 2), q(0.5, -l / 2)], 0.8, 1.62);
    if (i % 3 === 1) { p.frame(x - c * 0.24, 0.16, z - s * 0.24, PI - a).seat(l, 0.63, [0]); p.frame(); }
  }
  D.tube(Array.from({ length: N + 1 }, (_, i) => on(i, 0.36, 1.5)), Array(N + 1).fill([0.21, 0.12]), 10, pale);
  for (const s of [1, -1]) {
    const a = PI * (1 + s * 0.415), x = x0 + Math.cos(a) * R, z = Math.sin(a) * R, t = -a + PI; p.frame(x, 0.16, z, t); D.box(0, 0.24, 0, 1.6, 0.5, 0.78, st, 0, 'b'); D.box(0, 0.5, 0, 1.66, 0.06, 0.84, pale); p.bump(-0.8, 0.8, -0.39, 0.39, -0.3, 2.1);
    // The shoulder of the wing points along the bench, its tip outwards.
    p.frame(x + Math.cos(t) * 0.62, 0.68, z - Math.sin(t) * 0.62, t); wing(D, 0xc0b0a2);
    for (const f of [1, -1]) { const u = -0.0465, X = x + Math.cos(t) * u + Math.sin(t) * f * 0.21, Z = z - Math.sin(t) * u + Math.cos(t) * f * 0.21; p.board(1.55, 1.7, feathers(f < 0), X, 1.5045, Z, { a: t - (f * PI) / 2, px: 120, key: `wing${f}`, cut: true }); }
    p.frame(); // The two bronze globes stand beside the steps.
    const gx = 7.3, gz = s * 5.4; p.box(gx, 0.42, gz, 0.95, 0.6, 0.95, st, 0, 'b'); D.box(gx, 0.76, gz, 1.08, 0.1, 1.08, pale); D.cyl(gx, gz, 0.8, 0.95, 0.3, 0.22, 12, BD); D.ball(gx, 1.36, gz, 0.46, 0.46, 0.46, 16, B); for (const [y, h] of [[-0.17, 0.03], [0.1, 0.03]]) { const e = Math.sqrt(0.2116 - y * y); D.cyl(gx, gz, 1.36 + y, 1.36 + y + h, e + 0.012, e + 0.012, 16, BD); } p.post(gx, gz, 0.48, 0.5, 1.85);
  }
  // Clipped yews behind the bench, and a board at the steps.
  for (let i = 1; i < 12; i++) { const a = PI * (0.62 + (0.76 * i) / 12), x = x0 + Math.cos(a) * (R + 1.75), z = Math.sin(a) * (R + 1.75), y = p.under(x, z); D.ball(x, y + 0.42, z, 0.78, 0.62, 0.78, 8, i % 2 ? 0x3f6b35 : 0x4a7a3b, M.FOLIAGE, -0.7, 1); p.post(x, z, 0.6, y - 0.2, y + 0.9); }
  lectern(p, 8.9, p.under(8.9, -3.4), -3.4, 0, 'ABRAHAM LINCOLN', ['He has just stood up to speak.', 'That was in 1887. Restored in 2026.']);
  for (const s of [1, -1]) { const x = 5.6, z = s * 3.4, y = p.under(x, z); p.frame(x, Math.max(y, 0.17), z, s > 0 ? Math.PI * 0.82 : -Math.PI * 0.82); D.box(0, 0.1, 0, 0.16, 0.2, 0.3, 0x2b2d2e, 0, 'b'); D.box(0.02, 0.27, 0, 0.18, 0.18, 0.34, 0x2b2d2e, 0); D.box(0.12, 0.28, 0, 0.02, 0.12, 0.28, 0xffe9c4, M.LAMP); p.frame(); }
  floods(k, p, [{ x: 0.93, y: 2.3, z: 0, w: 1.9, h: 1.9, up: true, c: 0x8a7350 }, { x: 0, y: 2.3, z: 0.93, w: 1.9, h: 1.9, a: -PI / 2, up: true, c: 0x5c4c34 }, { x: 0, y: 2.3, z: -0.93, w: 1.9, h: 1.9, a: PI / 2, up: true, c: 0x5c4c34 }]);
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
  for (const [x0, x1, y1, y0, l, step] of [[2.7, 3.4, 0.48, -1, 5.9, 2.3], [3.4, 4.3, 0.02, -1, 5.9, 0], [5.0, 5.8, -0.08, -1.2, 5.9, 1.9]]) {
    p.box((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, l * 2, step ? st : dark, M.CONCRETE, 'b'); D.box((x0 + x1) / 2, y1 + 0.02, 0, x1 - x0 + 0.05, 0.05, l * 2 + 0.05, top, M.CONCRETE, 'b');
    for (let z = -l + 1.3; step && z < l - 0.6; z += step) p.board(0.6, 0.6, squares, (x0 + x1) / 2, y1 + 0.05, z, { lean: PI / 2, key: 'chessboard' });
  }
  for (const s of [1, -1]) {
    // End walls with a relief, and steps between them and the seats.
    p.box(3.7, -0.1, s * 8.7, 2.2, 1.9, 0.9, st, M.CONCRETE, 'b'); D.box(3.7, 0.88, s * 8.7, 2.3, 0.08, 1.0, top, M.CONCRETE);
    p.board(0.86, 1.3, relief(s < 0), 4.815, 0.12, s * 8.7, { px: 110, key: `relief${s}` }); p.board(1.3, 1.3, relief(s > 0), 3.7, 0.12, s * 9.165, { a: -s * PI / 2, px: 110, key: `reliefs${s}` });
    p.stairs(4.7, p.under(4.7, s * 7.1), s * 7.1, 2.8, 0, s * 7.1, 2.2, 0x7b8077, M.STONE); // slate
    p.box(6.4, p.under(6.4, s * 11) + 0.15, s * 11, 0.8, 0.9, 4.4, st, M.CONCRETE, 'b'); for (const z of [-1.2, 1.2]) p.board(0.6, 0.6, squares, 6.4, p.under(6.4, s * 11) + 0.605, s * 11 + z, { lean: PI / 2, key: 'chessboard' });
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
  grow.forEach(([x, z], i) => { const [u, w] = grow[(i + 1) % grow.length], A = p.local(x, 0, z), B = p.local(u, 0, w); D.quad([B[0], -0.9, B[2]], [A[0], -0.9, A[2]], [A[0], 0, A[2]], [B[0], 0, B[2]], dark, M.CONCRETE); });
  // The roof: thick over the piers, thin at the rim, and 1.5 m higher on the lake side.
  const under = (x: number, z: number) => 3.5 + (x + 5.8) * 0.15 + Math.max(0, -z - 6) * 0.05, thick = (x: number, z: number) => 0.16 + 0.34 * Math.max(0, 1 - Math.hypot((x + 0.4) / 5.2, z / 12.5)), n = LEAF.length, mid = (t: number): number[][] => LEAF.map(([x, z]) => [-0.3 + (x + 0.3) * t, z * t]), rows = [0, 0.5, 0.8, 1].map(mid);
  for (let r = 1; r < rows.length; r++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, q = [rows[r - 1][i], rows[r - 1][j], rows[r][j], rows[r][i]], lo = q.map(([x, z]) => [x, under(x, z), z]), hi = q.map(([x, z]) => [x, under(x, z) + thick(x, z), z]);
    D.quad(lo[0], lo[1], lo[2], lo[3], 0xa39c8f, M.CONCRETE); D.quad(hi[3], hi[2], hi[1], hi[0], conc, M.CONCRETE);
    if (r === rows.length - 1) D.quad(lo[2], lo[3], hi[3], hi[2], 0xcfc8b9, M.CONCRETE);
    const w = q.map(([x, z]) => p.world(x, under(x, z) + thick(x, z), z)); p.floors.tri3(w[0], w[2], w[1], 0.25, CLASS.PAVED); p.floors.tri3(w[0], w[3], w[2], 0.25, CLASS.PAVED);
  }
  // Marks of the boards it was cast on, and tubes of light in short holders.
  for (let i = 0; i < 11; i++) { const z = -10 + i * 2, X = LEAF.flatMap(([x0, z0], j) => { const [x1, z1] = LEAF[(j + 1) % n]; return (z0 - z) * (z1 - z) > 0 ? [] : [x0 + ((x1 - x0) * (z - z0)) / (z1 - z0 || 1)]; }), w = Math.min(...X) + 0.12, e = Math.max(...X) - 0.12; D.beam([w, under(w, z) - 0.004, z], [e, under(e, z) - 0.004, z], 0.03, 0x8c8578); }
  for (const [x, z] of [[0.6, -8.4], [2.2, -6], [0.6, -3.4], [2.2, -1], [0.6, 1.4], [2.2, 4], [0.6, 6.6], [1.8, 9]]) { D.box(x, under(x, z) - 0.05, z, 0.16, 0.09, 1.5, 0xc9c4b8); D.box(x, under(x, z) - 0.11, z, 0.09, 0.05, 1.4, 0xf4f1e6, M.LAMP); }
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
  tables(k, p); lectern(p, 7, p.under(7, -14.2), -14.2, 0, 'CHESS PAVILION, 1957', ['Paid for by a man who made', 'electric organs and liked chess.']);
}
