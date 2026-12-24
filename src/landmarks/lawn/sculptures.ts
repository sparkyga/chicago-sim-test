import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { DINER, DOTS, FORK, GATES, LEGS, PLATES, SHOP, WAVE } from './artgolf';
import { P, patch } from './arty';
import { label, PIECES, written, type Walls } from './gallery';
import { cos, hypot, max, min, mix, PI, sin, type V3 } from './kit';
import { smooth, type P2 } from './putt';

/** What the nine artists have put on their lanes. Everything stands in the frame of the hole: x along the lane, z to the right, y up from the felt. */
export interface Solid { block: (id: number, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => void; post: (id: number, x: number, z: number, r: number, h: number) => void }
type Local = (id: number, x: number, z: number) => P2;
const RED = 0xdb3420, STEEL = 0x24272b;

/** The same way in short pieces, rounded at its corners, with the radii that go with it. */
function smoothly(p: V3[], w: [number, number][], n = 5): [V3[], [number, number][]] {
  const q: V3[] = [], r: [number, number][] = [], at = (l: number[][], i: number, k: number, t: number) => { const [a, b, c, d] = [-1, 0, 1, 2].map((e) => l[max(0, min(l.length - 1, i + e))][k]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); };
  for (let i = 0; i + 1 < p.length; i++) for (let j = 0; j < n; j++) { q.push([0, 1, 2].map((k) => at(p, i, k, j / n)) as V3); r.push([0, 1].map((k) => max(0.004, at(w, i, k, j / n))) as [number, number]); }
  q.push(p[p.length - 1]); r.push(w[w.length - 1]); return [q, r];
}
/** A stabile of bent steel plates: four legs, a neck, a tail over the cup. */
export function bird(S: Shape, solid: Solid) {
  const plate = (p: V3[], w: [number, number][]) => { const [q, r] = smoothly(p, w); S.tube(q, r, 8, RED, P.FAINT); }, [a, b, c, d] = LEGS;
  for (const [x, z, r] of LEGS) { S.cyl(x, z, 0, 0.035, r, r, 16, RED, P.GLOW); S.cyl(x, z, 0.035, 0.12, r * 0.9, r * 0.62, 14, RED, P.FAINT, false); solid.post(12, x, z, r + 0.02, 1.9); }
  plate([[a[0], 0.05, a[1]], [a[0] - 0.16, 0.85, a[1] + 0.03], [a[0] + 0.02, 1.7, a[1] + 0.18], [4.35, 2.3, -0.02]], [[0.06, 0.075], [0.03, 0.1], [0.025, 0.13], [0.025, 0.2]]);
  plate([[b[0], 0.05, b[1]], [b[0] - 0.02, 0.85, b[1] - 0.04], [b[0] + 0.16, 1.7, b[1] - 0.2], [4.6, 2.32, 0.03]], [[0.06, 0.075], [0.03, 0.1], [0.025, 0.13], [0.025, 0.2]]);
  plate([[c[0], 0.05, c[1]], [c[0] + 0.1, 0.95, c[1] - 0.02], [c[0] + 0.02, 1.8, c[1] - 0.1], [5.45, 2.4, 0.02]], [[0.08, 0.1], [0.035, 0.12], [0.03, 0.16], [0.025, 0.22]]);
  plate([[d[0], 0.05, d[1]], [d[0] + 0.2, 0.9, d[1] + 0.06], [d[0] + 0.05, 1.6, d[1] + 0.26], [6.0, 2.16, -0.02]], [[0.06, 0.075], [0.03, 0.1], [0.025, 0.13], [0.025, 0.2]]);
  // Beak, neck, back and tail in one sweep.
  plate([[2.0, 1.72, 0], [2.16, 2.12, 0], [2.6, 2.62, 0], [3.3, 2.86, 0], [4.1, 2.6, 0], [4.9, 2.46, 0], [5.7, 2.4, 0], [6.5, 2.02, 0.02], [7.2, 1.76, 0.08], [7.8, 1.86, 0.14], [8.2, 2.24, 0.18]], [[0.012, 0.012], [0.02, 0.06], [0.025, 0.11], [0.03, 0.14], [0.03, 0.2], [0.03, 0.25], [0.03, 0.22], [0.03, 0.17], [0.025, 0.12], [0.02, 0.07], [0.01, 0.012]]);
  plate([[4.7, 2.5, 0], [5.0, 2.95, 0], [5.6, 3.2, 0], [6.2, 3.1, 0]], [[0.025, 0.16], [0.02, 0.12], [0.018, 0.08], [0.008, 0.01]]);
}

const HAND: P2[] = [[-0.09, -0.15], [-0.09, -0.02], [-0.14, 0.04], [-0.12, 0.065], [-0.065, 0.025], [-0.065, 0.13], [-0.03, 0.13], [-0.03, 0.03], [-0.025, 0.16], [0.01, 0.16], [0.01, 0.03], [0.015, 0.145], [0.05, 0.145], [0.05, 0.02], [0.055, 0.1], [0.085, 0.1], [0.085, -0.06], [0.055, -0.15], [-0.09, -0.15]];
const WALKER: P2[][] = [[[0.005, 0.085], [-0.01, -0.02], [0.05, -0.085], [0.055, -0.155]], [[-0.01, -0.02], [-0.045, -0.09], [-0.1, -0.145]], [[0.005, 0.08], [0.065, 0.02]], [[0.005, 0.08], [-0.06, 0.045], [-0.075, -0.005]]];
/** Neon that closes one half of the lane and opens the other, and says so over the head. */
export function gates(S: Shape, solid: Solid) {
  GATES.x.forEach((x, i) => {
    const hw = 0.98, tube = (p: V3[], c: number, k: number, r = 0.0105) => S.tube(p, p.map(() => r), 6, c, P.TUBE + i * 2 + k);
    for (const s of [-1, 1]) { S.box(x, 0.98, s * hw, 0.07, 2.0, 0.07, STEEL); solid.post(13, x, s * hw, 0.06, 2.1); }
    S.box(x, 1.86, 0, 0.13, 0.52, hw * 2 + 0.07, STEEL); S.box(x - 0.068, 1.86, 0, 0.005, 0.44, 0.012, 0x4a4f55);
    for (const [k, s] of [[0, -1], [1, 1]] as const) {
      // Bars of light from the middle to the border.
      for (let j = 0; j < 4; j++) { const y = 0.045 + j * 0.095; tube([[x, y, s * -0.02], [x, y, s * 0.8]], 0xff4a1c, k, 0.0125); }
      for (const z of [0, 0.8]) S.box(x, 0.19, s * z, 0.03, 0.4, 0.03, STEEL);
      // The hand over the closed half; somebody walks over the open one, lit by the tubes of the other side.
      const at = ([u, v]: P2): V3 => [x - 0.085, 1.86 + v * 1.12, s * 0.49 + u * 1.12];
      tube(HAND.map(at), 0xff4a1c, k, 0.0085);
      for (const l of WALKER) tube(l.map(at), 0xe9f2ff, 1 - k, 0.0095); tube(Array.from({ length: 9 }, (_, q): V3 => at([0.012 + cos((q / 8) * PI * 2) * 0.028, 0.13 + sin((q / 8) * PI * 2) * 0.028])), 0xe9f2ff, 1 - k, 0.0085);
    }
    // Stripes to cross the street on.
    for (let j = 0; j < 7; j++) { const z = -0.69 + j * 0.23; S.box(x + 0.0, 0.003, z, 0.7, 0.005, 0.12, 0xd9dadb, P.FAINT, 'b'); }
  });
}

/** A diner after midnight, at a third of its size. In at the door, out at the kitchen. */
export function diner(S: Shape, solid: Solid, art: Walls, local: Local, base: number) {
  const { x0, x1, door, z } = DINER, f = 0.1, TILE = 0x2f7d72, CREAM = 0xece2c6, WOOD = 0x7b3f25, xm = (x0 + x1) / 2, out = -0.4, hw = 0.95, roof = 0.98;
  solid.block(14, x0, x1, -hw, hw, 0, roof + 0.12); solid.block(14, x0 + 0.05, x0 + 0.2, -0.78, 0.78, roof, roof + 0.55);
  S.box(xm, f + 0.004, 0, x1 - x0, 0.008, hw * 2, 0xd8cdb0, M.CHECKER);
  const low = 0.3, high = 0.76, band = (ax: number, az: number, bx: number, bz: number) => { // wall below and above the glass, and thin posts in it
    const l = hypot(bx - ax, bz - az), n = max(1, Math.round(l / 0.32)), mx = (ax + bx) / 2, mz = (az + bz) / 2, along = Math.abs(bx - ax) > Math.abs(bz - az), sx = along ? l : 0.05, sz = along ? 0.05 : l;
    S.box(mx, (f + low) / 2, mz, sx, low - f, sz, TILE, M.GLOSS); S.box(mx, low + 0.01, mz, sx + 0.02, 0.025, sz + 0.02, 0xd9dcdc, M.GLOSS); S.box(mx, (high + roof - 0.06) / 2, mz, sx, roof - 0.06 - high, sz, CREAM);
    for (let i = 0; i <= n; i++) S.box(mix(ax, bx, i / n), (low + high) / 2, mix(az, bz, i / n), 0.03, high - low, 0.03, 0xd9dcdc, M.GLOSS);
  };
  band(x0 + 0.025, -hw, x0 + 0.025, z - door); band(x0 + 0.025, z + door, x0 + 0.025, hw); band(x0, -hw + 0.025, x1, -hw + 0.025); band(x0, hw - 0.025, x1, hw - 0.025);
  // Door frame, and the wall of the kitchen with its swing doors.
  S.box(x0 + 0.025, (0.56 + roof - 0.06) / 2, z, 0.05, roof - 0.62, door * 2, CREAM); for (const s of [-1, 1]) S.box(x0 + 0.02, (f + 0.56) / 2, z + s * (door + 0.012), 0.07, 0.56 - f, 0.024, 0xc4202c); S.box(x0 + 0.02, 0.57, z, 0.07, 0.024, door * 2 + 0.05, 0xc4202c);
  for (const [a, b] of [[-hw, out - door], [out + door, hw]]) S.box(x1 - 0.025, (f + roof - 0.06) / 2, (a + b) / 2, 0.05, roof - 0.06 - f, b - a, TILE, M.GLOSS); S.box(x1 - 0.025, (0.56 + roof - 0.06) / 2, out, 0.05, roof - 0.62, door * 2, TILE, M.GLOSS);
  for (const s of [-1, 1]) { S.box(x1 + 0.03, 0.39, out + s * (door - 0.045), 0.012, 0.3, 0.085, 0xc9cdcd, M.GLOSS); }
  // Inside there is always light: back wall, counter, stools, two urns, three lamps, a pie.
  S.quad([x1 - 0.055, f, hw - 0.06], [x1 - 0.055, f, -hw + 0.06], [x1 - 0.055, roof - 0.08, -hw + 0.06], [x1 - 0.055, roof - 0.08, hw - 0.06], 0xc79a52, P.ON);
  S.box(5.12, f + 0.14, -0.4, 0.2, 0.28, 0.95, WOOD, M.BOARDS); S.box(5.12, f + 0.29, -0.4, 0.27, 0.025, 1.0, 0xa85f38, M.GLOSS); S.box(5.42, f + 0.14, -0.78, 0.7, 0.28, 0.2, WOOD, M.BOARDS); S.box(5.42, f + 0.29, -0.78, 0.7, 0.025, 0.27, 0xa85f38, M.GLOSS);
  for (let i = 0; i < 4; i++) { const q = -0.75 + i * 0.24; S.cyl(4.84, q, f, f + 0.18, 0.012, 0.012, 6, 0xc9cdcd, M.GLOSS); S.cyl(4.84, q, f + 0.18, f + 0.205, 0.06, 0.06, 12, 0xc4202c); }
  for (const q of [-0.62, -0.46]) { S.cyl(5.84, q, f + 0.02, f + 0.42, 0.055, 0.055, 12, 0xd9dcdc, M.GLOSS); S.ball(5.84, f + 0.43, q, 0.055, 0.03, 0.055, 8, 0xd9dcdc, M.GLOSS); } S.cyl(5.12, -0.1, f + 0.303, f + 0.345, 0.05, 0.06, 12, 0xd99a4a); S.ball(5.12, f + 0.36, -0.1, 0.055, 0.02, 0.055, 8, 0xf3ead2);
  for (const q of [-0.7, -0.4, -0.1]) { S.cyl(5.12, q, 0.78, roof - 0.05, 0.004, 0.004, 4, STEEL); S.cyl(5.12, q, 0.72, 0.78, 0.06, 0.015, 10, 0x1f6b52); S.ball(5.12, 0.72, q, 0.03, 0.02, 0.03, 6, 0xffe9b8, P.ON); }
  // The roof with a rounded edge, a chimney, and the name in lights.
  S.box(xm, roof, 0, x1 - x0 + 0.16, 0.07, hw * 2 + 0.12, 0xc4202c, P.FAINT); S.box(xm, roof + 0.045, 0, x1 - x0 + 0.06, 0.03, hw * 2 + 0.04, 0x55585a); S.box(5.6, roof + 0.16, -0.55, 0.2, 0.24, 0.2, 0x8d9396, M.LOUVER);
  for (const s of [-0.45, 0.45]) S.box(4.32, roof + 0.13, s, 0.025, 0.18, 0.025, STEEL);
  const s = art.art(1.5, 0.3, 200, (c, w, h) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, w, h); written('DINER, LATE', '#ffd98a')(c, w, h); }, (c, w, h) => written('DINER, LATE', '#ffd23c')(c, w, h)), [X, Z] = local(14, 4.29, 0); S.box(4.31, roof + 0.36, 0, 0.03, 0.34, 1.54, STEEL); art.hang(s, X, base + roof + 0.36, Z, PI);
}

/** A fork nobody has a plate for. Its tines lie on the lane, the ball goes between them and under the neck. */
export function fork(S: Shape, art: Walls, local: Local, base: number, solid: Solid) {
  const SILVER = 0xdde6ec, y = 0.07 + FORK.r, k = P.GLOW;
  const bent = (p: V3[], w: [number, number][]) => { const [q, r] = smoothly(p, w, 3); S.tube(q, r, 10, SILVER, k); };
  for (const z of FORK.z) bent([[FORK.x0 - 0.05, y - 0.012, z], [FORK.x0 + 0.05, y, z], [5.45, y, z], [5.75, y + 0.05, z], [5.98, y + 0.24, z * 0.985], [6.1, y + 0.46, z * 0.93]], [[0.008, 0.01], [0.026, 0.028], [FORK.r, FORK.r], [FORK.r, 0.04], [0.042, 0.045], [0.05, 0.05]]);
  S.tube([[6.09, y + 0.43, -0.6], [6.17, y + 0.57, -0.44], [6.22, y + 0.64, -0.15], [6.22, y + 0.64, 0.15], [6.17, y + 0.57, 0.44], [6.09, y + 0.43, 0.6]], [0.045, 0.062, 0.072, 0.072, 0.062, 0.045], 10, SILVER, k);
  bent([[6.2, y + 0.62, 0], [6.36, y + 0.92, 0], [6.7, 1.52, 0], [7.15, 2.2, 0], [7.5, 2.72, 0], [7.72, 3.02, 0]], [[0.08, 0.06], [0.055, 0.05], [0.05, 0.045], [0.075, 0.05], [0.11, 0.055], [0.05, 0.04]]);
  // The board to put one's face in, behind the cup.
  const q = PIECES.people, s = art.art(q.w, q.h, q.px, q.day, q.ink), [X, Z] = local(15, 9.0, 0); art.hang(s, X, base + 1.06, Z, PI);
  for (const e of [-0.6, 0.6]) { S.box(9.05, 0.62, e, 0.05, 1.28, 0.07, 0x8a6a48, M.BOARDS); S.beam([9.07, 0.9, e], [9.6, 0.0, e], 0.05, 0x8a6a48, M.BOARDS); } S.box(9.0, 0.03, 0, 0.12, 0.06, 1.8, 0x8a6a48, M.BOARDS); solid.block(15, 8.98, 9.08, -0.86, 0.86, 0, 2);
}

/** Bumpers and a floor full of dots, a parasol for whoever minds the sun. */
export function sunday(S: Shape, solid: Solid, rnd: () => number) {
  const C = [0xe0503a, 0xf2b632, 0x3f7fc4, 0xf7f4ea, 0xc85fa8, 0x2f6b3a, 0xf08a3c, 0x7fc4e8], hex = (x: number, z: number, r: number, c: number) => patch(S, Array.from({ length: 8 }, (_, i): P2 => [x + cos((i / 8) * PI * 2) * r, z + sin((i / 8) * PI * 2) * r]), 0.005, c, P.FAINT), laid: [number, number, number][] = [[7.0, 0.05, 0.16], [0, 0, 0.34], ...DOTS.map(([x, z]): [number, number, number] => [x, z, 0.12])];
  DOTS.forEach(([x, z], i) => { const c = C[i % C.length]; S.cyl(x, z, 0, 0.3, 0.09, 0.09, 16, c, P.GLOW, false); S.ball(x, 0.3, z, 0.09, 0.055, 0.09, 12, c, P.GLOW); solid.post(16, x, z, 0.1, 0.4); });
  for (let n = 0, t = 0; n < 330 && t < 3000; t++) { const x = -0.5 + rnd() * 8.8, z = (rnd() - 0.5) * 2.22, r = 0.018 + rnd() ** 2 * 0.045; if (laid.some(([a, b, q]) => hypot(x - a, z - b) < r + q + 0.008) || Math.abs(z) > 1.14 - r || x < -0.58 + r || x > 8.38 - r) continue; laid.push([x, z, r]); hex(x, z, r, C[Math.floor(rnd() * C.length)]); n++; }
  const px = 3.1, pz = 1.95; S.cyl(px, pz, -0.03, 2.15, 0.02, 0.02, 8, 0xe9e2cf); solid.post(16, px, pz, 0.1, 2.2);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, b = ((i + 1) / 12) * PI * 2, r = 0.95, c = i % 2 ? 0xf7f4ea : 0xe0503a, p = (q: number, w: number, y: number): V3 => [px + cos(q) * w, y, pz + sin(q) * w]; S.quad(p(b, r, 1.86), p(a, r, 1.86), p(a, 0.02, 2.24), p(b, 0.02, 2.24), c, P.FAINT, true); S.quad(p(b, r, 1.78), p(a, r, 1.78), p(a, r, 1.86), p(b, r, 1.86), c, P.FAINT, true); }
  S.box(px + 0.2, -0.02, pz + 0.1, 1.5, 0.01, 1.0, 0xc4402f, P.FAINT); S.box(px + 0.2, -0.012, pz + 0.1, 1.5, 0.01, 0.16, 0xf7f4ea, P.FAINT); S.box(px + 0.5, 0.1, pz + 0.2, 0.34, 0.2, 0.24, 0xb98a52, M.BOARDS);
}

/** Two plates that swing across the lane, and their quieter relatives under the ceiling. */
export function mobile(S: Shape, high: number) {
  const leaf = (at: (u: number, v: number) => V3, w: number, h: number, t: V3, c: number, k: number) => { // a rounded plate: u across, v up
    const n = 14, p = Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2, e = cos(a), f = sin(a); return [e * w * (1 - 0.16 * f), h * (0.5 + 0.5 * f)] as P2; }), q = (i: number, s: number): V3 => { const [x, y, z] = at(...p[(i + n) % n]); return [x + t[0] * s, y + t[1] * s, z + t[2] * s]; };
    for (const s of [-1, 1]) for (let i = 1; i + 1 < n; i += 2) { const a = q(0, s), b = q(i, s), d = q(i + 1, s), e = q(min(i + 2, n), s); if (s < 0) S.quad(a, b, d, e, c, k); else S.quad(a, e, d, b, c, k); }
    for (let i = 0; i < n; i++) S.quad(q(i, 1), q(i + 1, 1), q(i + 1, -1), q(i, -1), c, k, true);
  };
  PLATES.forEach((p, i) => { const k = P.PLATE + i; leaf((u, v) => [p.x, 0.02 + v, u], p.w, 0.42, [0.009, 0, 0], i ? 0x2f6fc4 : RED, k); S.tube([[p.x, 0.43, 0], [p.x, high - 0.55, 0]], [0.006, 0.006], 5, STEEL, k); S.box(p.x, high - 0.52, 0, 0.05, 0.05, 0.05, STEEL, k); S.box(p.x, high - 0.48, 0, 0.03, 0.03, 1.5, STEEL); });
  // The big one turns slowly about its hook.
  const X = 4.65, T = P.TURN, rod = (a: V3, b: V3, r = 0.008) => S.tube([a, b], [r, r], 5, STEEL, T), flat = (x: number, y: number, z: number, w: number, l: number, turn: number, c: number) => leaf((u, v) => { const e = v - l / 2; return [x + cos(turn) * e - sin(turn) * u, y + e * 0.22, z + sin(turn) * e + cos(turn) * u]; }, w, l, [0, 0.008, 0], c, T);
  rod([X, high - 0.02, 0], [X, high - 0.42, 0]); rod([X - 1.35, high - 0.5, 0.1], [X + 1.05, high - 0.36, -0.1], 0.011); rod([X - 1.35, high - 0.5, 0.1], [X - 1.35, high - 0.86, 0.1]); rod([X - 1.75, high - 0.9, -0.35], [X - 0.9, high - 0.82, 0.55]); rod([X + 1.05, high - 0.36, -0.1], [X + 1.05, high - 0.72, -0.1]); rod([X + 0.75, high - 0.7, 0.6], [X + 1.35, high - 0.76, -0.75]);
  flat(X - 1.85, high - 0.93, -0.5, 0.2, 0.62, 0.9, RED); flat(X - 0.8, high - 0.86, 0.72, 0.14, 0.44, 0.7, 0x24272b); flat(X + 0.7, high - 0.73, 0.78, 0.17, 0.5, -1.1, 0xf2b61f); flat(X + 1.42, high - 0.8, -0.92, 0.22, 0.6, -1.2, 0x2f6fc4); flat(X - 0.3, high - 0.5, 0.02, 0.1, 0.34, 0.1, 0xf7f4ea);
}

/** A slow wave between two beaches, with waves of plywood beside it as on a stage, and a lighthouse. */
export function lake(S: Shape, solid: Solid) {
  const { x0, x1 } = WAVE, n = 80, k = S.v;
  for (let i = 0; i <= n; i++) for (const z of [-0.95, 0, 0.95]) S.at0([mix(x0, x1, i / n), 0.06, z], [0, 1, 0], 0x1f5f8f, P.WAVE);
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const q = k + i * 3 + j, r = q + 3; S.idx.push(q, r + 1, r, q, q + 1, r + 1); }
  for (const [z, h, c, w] of [[1.16, 0.2, 0x2f7fb4, 0], [1.24, 0.27, 0x1f5f93, 1], [1.32, 0.34, 0x174a78, 0]] as const) for (const s of [-1, 1]) {
    const m = 44, top = (x: number) => h * (0.62 + 0.38 * Math.abs(sin((x + z * 3) * 2.6))), a = 1.75, b = 7.65;
    for (let i = 0; i < m; i++) { const p = mix(a, b, i / m), q = mix(a, b, (i + 1) / m), Z = s * z; for (const f of [-1, 1]) { const d = Z + f * 0.008, A: V3 = [p, -0.02, d], B: V3 = [q, -0.02, d], D: V3 = [q, top(q), d], E: V3 = [p, top(p), d]; if (f > 0) S.quad(A, B, D, E, c, P.STAGE + w); else S.quad(B, A, E, D, c, P.STAGE + w); } S.quad([p, top(p), Z + 0.008], [q, top(q), Z + 0.008], [q, top(q), Z - 0.008], [p, top(p), Z - 0.008], 0xe9f4f7, P.STAGE + w); }
  }
  // A harbor light, at the height of a child.
  const X = 9.1, Z = 1.42; for (const [y0, y1, r0, r1, c] of [[-0.03, 0.12, 0.24, 0.22, 0xb9b4a9], [0.12, 0.42, 0.17, 0.155, 0xf7f4ea], [0.42, 0.62, 0.155, 0.145, 0xd8432f], [0.62, 0.9, 0.145, 0.13, 0xf7f4ea], [0.9, 0.94, 0.19, 0.19, 0x24272b], [0.94, 1.12, 0.09, 0.09, 0xffe9a8], [1.12, 1.26, 0.13, 0.01, 0xd8432f]] as const) S.cyl(X, Z, y0, y1, r0, r1, 16, c, c === 0xffe9a8 ? P.ON : P.FAINT); solid.post(18, X, Z, 0.24, 1.3);
}

/** Up a pink ramp into a plate with a view on it, and shelves with what is left over. */
export function shop(S: Shape, solid: Solid, art: Walls, local: Local, base: number, rnd: () => number) {
  const { lip, bowl, r, high } = SHOP, top = high * smooth(1.8, 4.6, lip), rise = (q: number) => 0.12 - SHOP.deep * (1 - max(q, 0.05) / r);
  S.quad([lip, -0.03, 0.7], [lip, -0.03, -0.7], [lip, top, -0.7], [lip, top, 0.7], 0xf6f4ee); // the end of the ramp
  for (let i = 0; i < 8; i++) { const a = PI - 0.5 + i * 0.125, p = (q: number, y: number): V3 => [bowl + cos(q) * r, y, sin(q) * r]; S.quad(p(a, -0.03), p(a + 0.125, -0.03), p(a + 0.125, 0.12), p(a, 0.12), 0xf6f4ee); }
  // The picture on the plate, laid over the felt piece by piece.
  const s = art.art(2.8, 2.8, 150, (c, w) => { const m = w / 2, B = '#2f5f9f'; c.translate(m, m); c.strokeStyle = B; for (const [q, l] of [[0.97, 5], [0.92, 2], [0.72, 3]]) { c.lineWidth = l; c.beginPath(); c.arc(0, 0, m * q, 0, 7); c.stroke(); } c.lineWidth = 3; for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2; c.beginPath(); c.arc(cos(a) * m * 0.82, sin(a) * m * 0.82, m * 0.055, 0, 7); c.stroke(); c.fillStyle = B; c.beginPath(); c.arc(cos(a) * m * 0.82, sin(a) * m * 0.82, m * 0.018, 0, 7); c.fill(); }
    c.fillStyle = B; c.beginPath(); c.moveTo(-m * 0.56, m * 0.24); c.lineTo(-m * 0.6, -m * 0.1); c.lineTo(m * 0.5, -m * 0.26); c.lineTo(m * 0.52, m * 0.24); c.fill(); c.fillStyle = '#f2efe8'; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) c.fillRect(-m * 0.5 + i * m * 0.142, -m * 0.06 + j * m * 0.1 - i * m * 0.012, m * 0.08, m * 0.06); c.fillStyle = B; c.fillRect(-m * 0.62, m * 0.27, m * 1.24, m * 0.02); c.translate(-m * 0.45, m * 0.31); written('GREETINGS', B)(c, m * 0.9, m * 0.2); }, (c, w) => { const m = w / 2; c.translate(m, m); c.strokeStyle = '#4aa8ff'; for (const q of [0.97, 0.72]) { c.lineWidth = 4; c.beginPath(); c.arc(0, 0, m * q, 0, 7); c.stroke(); } for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2; c.lineWidth = 3; c.beginPath(); c.arc(cos(a) * m * 0.82, sin(a) * m * 0.82, m * 0.055, 0, 7); c.stroke(); } });
  for (let i = 0; i < 32; i++) for (let j = 0; j < 5; j++) { const c = ([[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]] as P2[]).map(([a, b]) => { const e = (a / 32) * PI * 2, q = (b / 5) * (r - 0.05), x = cos(e) * q, z = sin(e) * q, [X, Z] = local(19, bowl + x, z); return { p: [X, base + rise(q) + 0.006, Z] as V3, t: [0.5 + z / 2.8, 0.5 + x / 2.8] }; }); art.quad(s, c[3].p, c[2].p, c[1].p, c[0].p, [c[3].t, c[2].t, c[1].t, c[0].t]); }
  // Shelves on the wall behind: mugs in every colour, plates, a row of small birds.
  const zw = -3.27, C = [0xe0503a, 0xf2b632, 0x3f7fc4, 0xf7f4ea, 0x2f7d72, 0xc85fa8];
  for (let j = 0; j < 3; j++) { const y = 0.75 + j * 0.42; S.box(5, y, zw + 0.13, 5.2, 0.035, 0.26, 0xd9b98a, M.BOARDS); for (let i = 0; i < 19; i++) { const x = 2.65 + i * 0.262, c = C[Math.floor(rnd() * 6)]; if (rnd() < 0.12) continue; if (j === 0) { S.cyl(x, zw + 0.13, y + 0.018, y + 0.12, 0.04, 0.043, 10, c, P.FAINT); S.box(x + 0.05, y + 0.07, zw + 0.13, 0.03, 0.05, 0.012, c, P.FAINT); } else if (j === 1) { if (i % 2) continue; S.cylZ(x, y + 0.135, zw + 0.06, 0.115, 0.012, 16, i % 4 ? 0xf7f4ea : c, P.FAINT); S.cylZ(x, y + 0.135, zw + 0.07, 0.07, 0.012, 14, c, P.FAINT); } else { S.tube([[x - 0.05, y + 0.1, zw + 0.13], [x, y + 0.12, zw + 0.13], [x + 0.07, y + 0.07, zw + 0.13]], [[0.004, 0.01], [0.006, 0.03], [0.004, 0.006]], 6, RED, P.FAINT); for (const e of [-0.012, 0.02]) S.beam([x + e, y + 0.018, zw + 0.13], [x + e, y + 0.1, zw + 0.13], 0.007, RED, P.FAINT); } } }
  const [X, Z] = local(19, 5, zw + 0.01); art.hang(art.art(2.9, 0.3, 130, written('EVERYTHING ENDS HERE', '#17181a'), written('EVERYTHING ENDS HERE', '#ff62b8')), X, base + 2.24, Z, -PI / 2);
  // The till, with a note, and a shirt on a stand.
  S.box(9.8, 0.47, 1.7, 0.6, 1.0, 1.3, 0xf6f4ee); S.box(9.8, 0.99, 1.7, 0.7, 0.05, 1.4, 0xd9b98a, M.BOARDS); S.box(9.85, 1.13, 1.45, 0.34, 0.22, 0.36, 0x3a3f45); S.box(9.72, 1.29, 1.45, 0.03, 0.16, 0.3, 0x24272b); solid.block(19, 9.45, 10.15, 1.0, 2.4, 0, 1.2);
  { const [a, b] = local(19, 9.49, 1.7); art.hang(art.art(0.95, 0.5, 200, label('Please pay attention', 'We also take cards.')), a, base + 0.62, b, PI); }
}
