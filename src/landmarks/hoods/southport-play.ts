import { M } from '../../game/art';
import { box, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';

/** Parts for the school yards and small parks of Southport and Roscoe Village: fences, signs, play equipment. Everything stands in a place that is not turned: x east, z south. */
const IRON = 0x1d2022, TAU = Math.PI * 2;
/** World point in the frame of a place. */
export const to = (p: Place, [x, z]: XZ): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };

/** Iron fence along world points: square posts, two rails, flat bars. Solid. Leave gates by ending one run and starting the next. */
export function pickets(p: Place, world: XZ[], h = 1.2, step = 0.24) {
  const D = p.draw, pts = world.map((q) => to(p, q));
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 2.4)), q = Math.max(2, Math.round(l / m / step)), ux = ((bx - ax) / l) * 0.014, uz = ((bz - az) / l) * 0.014;
    const g = (k: number) => { const x = ax + ((bx - ax) * k) / m, z = az + ((bz - az) * k) / m; return [x, p.under(x, z), z]; };
    for (let k = 0; k <= m; k++) { const a = g(k); D.box(a[0], a[1] + h / 2 + 0.02, a[2], 0.08, h + 0.24, 0.08, IRON, 0, 'b'); }
    for (let k = 0; k < m; k++) {
      const a = g(k), b = g(k + 1);
      for (const e of [0.14, h]) D.beam([a[0], a[1] + e, a[2]], [b[0], b[1] + e, b[2]], 0.045, IRON);
      for (let j = 1; j < q; j++) { const f = j / q, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = a[2] + (b[2] - a[2]) * f; D.quad([x - ux, y + 0.1, z - uz], [x + ux, y + 0.1, z + uz], [x + ux, y + h + 0.06, z + uz], [x - ux, y + h + 0.06, z - uz], IRON, 0, true); }
      p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h);
    }
  }
}

/** Colour on the ground inside a world box, following it: rubber, wood chips, a lawn. */
export function mat(p: Place, x0: number, z0: number, x1: number, z1: number, color: number, lift = 0.04, cut?: (x: number, z: number) => boolean) {
  const n = Math.max(1, Math.round((x1 - x0) / 2)), m = Math.max(1, Math.round((z1 - z0) / 2)), q = (x: number, z: number) => { const [u, v] = to(p, [x, z]); return [u, p.under(u, v) + lift, v]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, c = z0 + ((z1 - z0) * j) / m, d = z0 + ((z1 - z0) * (j + 1)) / m; if (cut && !cut((a + b) / 2, (c + d) / 2)) continue; p.draw.quad(q(a, d), q(b, d), q(b, c), q(a, c), color); }
}
/** The same as a round spot. */
export function spot(p: Place, x: number, z: number, r: number, color: number, lift = 0.05, n = 18) {
  const q = (e: number, a: number) => { const [u, v] = to(p, [x + Math.cos(a) * e, z + Math.sin(a) * e]); return [u, p.under(u, v) + lift, v]; }, c = q(0, 0);
  for (let i = 0; i < n; i++) p.draw.quad(c, c, q(r, (TAU * (i + 1)) / n), q(r, (TAU * i) / n), color);
}

/** The green name board of a city park, 2.6 m wide, on two posts or on a fence. Read from both sides. */
export function parkSign(p: Place, at: XZ, a: number, name: string, y = 1.15) {
  const [x, z] = to(p, at), g = p.under(x, z); p.frame(x, g, z, a); const S = p.draw;
  for (const s of [1, -1]) S.box(0, (y + 0.5) / 2, s * 1.12, 0.09, y + 0.5, 0.09, 0x173f2c, 0, 'b'); S.box(0, y + 0.45, 0, 0.07, 0.94, 2.66, 0x173f2c);
  const draw: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#1c4a34'); write(c, name, W / 2, H * 0.36, W * 0.9, H * 0.42, '#f6f4ea', { font: 'Overpass, Arial, sans-serif', weight: 800 }); write(c, 'chicago park district', W / 2, H * 0.74, W * 0.74, H * 0.2, '#f6f4ea', { font: 'Overpass, Arial, sans-serif', weight: 700 }); box(c, W * 0.08, H * 0.89, W * 0.84, H * 0.02, '#f6f4ea'); };
  p.board(2.6, 0.88, draw, 0.045, y + 0.45, 0, { on: true, px: 60, key: name, both: false }); p.board(2.6, 0.88, draw, -0.045, y + 0.45, 0, { on: true, px: 60, key: name, a: Math.PI });
  p.bump(-0.06, 0.06, -1.3, 1.3, 0, y + 0.9); p.frame();
}

/** A bench along local z, looking along +x. */
export function bench(p: Place, at: XZ, a: number, color = 0x2e5a44) {
  const [x, z] = to(p, at); p.frame(x, p.under(x, z), z, a); const S = p.draw;
  for (const u of [-0.1, 0.06, 0.22]) S.box(u, 0.45, 0, 0.13, 0.05, 1.8, color); for (const v of [0.64, 0.82]) S.box(-0.24, v, 0, 0.05, 0.12, 1.8, color); for (const s of [1, -1]) { S.box(0.05, 0.22, s * 0.72, 0.42, 0.44, 0.06, IRON, 0, 'b'); S.box(-0.24, 0.62, s * 0.72, 0.05, 0.6, 0.06, IRON, 0, 'b'); }
  p.bump(-0.26, 0.28, -0.9, 0.9, 0, 0.47); p.seat(1.8, 0.47); p.frame();
}

/** A tower of a climbing frame: four posts, a deck, a roof if it has a colour. In the drawing frame. */
function deck(p: Place, u: number, v: number, h: number, post: number, floor: number, roof?: number, name?: string) {
  const S = p.draw, r = 0.75, top = roof === undefined ? h + 1.05 : h + 2.15;
  for (const a of [r, -r]) for (const b of [r, -r]) S.cyl(u + a, v + b, 0, top, 0.065, 0.065, 6, post, 0, true);
  S.box(u, h, v, r * 2, 0.1, r * 2, floor); p.bump(u - r, u + r, v - r, v + r, h - 0.1, h + 0.05);
  if (roof !== undefined) { const e = r + 0.25, y = top - 0.05, t = [u, y + 0.75, v]; for (const [a, b, c, d] of [[-e, e, e, e], [e, e, e, -e], [e, -e, -e, -e], [-e, -e, -e, e]]) S.quad([u + a, y, v + b], [u + c, y, v + d], t, t, roof, 0, true); if (name) for (const s of [1, -1]) { S.box(u, y - 0.16, v + s * r, r * 2 + 0.1, 0.3, 0.05, roof); p.board(1.4, 0.22, (c, W, H) => { box(c, 0, 0, W, H, '#e8e2d0'); write(c, name, W / 2, H / 2, W * 0.9, H * 0.7, '#1c4a34'); }, u, y - 0.16, v + s * (r + 0.04), { on: true, a: -s * Math.PI / 2, px: 90, key: name }); } }
}
/** A chute from a deck at height h down along +u or -u (`dir`), with raised sides. */
function chute(p: Place, u: number, v: number, h: number, dir: 1 | -1, color: number, w = 0.55, wavy = false) {
  const S = p.draw, l = h * 1.75, n = 7, y = (t: number) => Math.max(0.28, h * (1 - t) + (wavy ? Math.sin(t * TAU) * 0.13 : 0) + 0.02), P = (t: number, e: number, d = 0) => [u + dir * l * t, y(t) + d, v + e];
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; S.quad(P(a, w / 2), P(b, w / 2), P(b, -w / 2), P(a, -w / 2), color, M.GLOSS, true); for (const e of [w / 2, -w / 2]) S.quad(P(a, e), P(b, e), P(b, e * 1.15, 0.22), P(a, e * 1.15, 0.22), color, M.GLOSS, true); }
  S.box(u + dir * l * 0.98, 0.14, v, 0.08, 0.28, 0.08, IRON, 0, 'b');
}
/** Rails between two points, for bridges and decks. */
function guard(p: Place, a: number[], b: number[], color: number, h = 0.8) { const S = p.draw, n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.25)); S.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.05, color); for (let i = 1; i < n; i++) { const f = i / n, q = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * f), dx = 0.015; S.quad([q[0] - dx, q[1], q[2]], [q[0] + dx, q[1], q[2]], [q[0] + dx, q[1] + h, q[2]], [q[0] - dx, q[1] + h, q[2]], color, 0, true); } }

/** Climbing frame: three decks in a row with a bridge that rises in the middle, chutes at both ends and at the side, a ladder, arched bars. `size` 1 is about 12 by 6 m. */
export function climber(p: Place, at: XZ, a: number, c: { post: number; panel: number; roof: number; slide: number; bar: number }, name?: string) {
  const [x, z] = to(p, at); p.frame(x, p.under(x, z), z, a); const S = p.draw, h = 1.45;
  deck(p, -3.1, 0, h, c.post, 0x4a4d4f, c.roof, name); deck(p, 1.6, 0, h, c.post, 0x4a4d4f); deck(p, 3.1, 0, h + 0.45, c.post, 0x4a4d4f, c.roof);
  { const n = 7, y = (t: number) => h + Math.sin(t * Math.PI) * 0.32, u = (t: number) => -2.35 + 3.2 * t; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; S.quad([u(t0), y(t0), 0.5], [u(t1), y(t1), 0.5], [u(t1), y(t1), -0.5], [u(t0), y(t0), -0.5], 0x4a4d4f, 0, true); for (const s of [0.5, -0.5]) guard(p, [u(t0), y(t0), s], [u(t1), y(t1), s], c.post); } p.bump(-2.35, 0.85, -0.5, 0.5, h - 0.1, h + 0.2); }
  chute(p, -3.85, 0, h, -1, c.slide, 0.6, true); for (const v of [-0.32, 0.32]) chute(p, 3.85, v, h + 0.45, 1, c.slide, 0.56);
  for (const [u, s] of [[-3.1, 1], [1.6, -1], [3.1, 1]] as const) { S.box(u, h + 0.5 + (u > 3 ? 0.45 : 0), s * 0.75, 1.36, 0.85, 0.05, c.panel); }
  // A ladder at the first deck, a net of bars at the second.
  for (const s of [0.28, -0.28]) S.beam([-3.1 + s, 0, -1.35], [-3.1 + s, h + 0.7, -0.78], 0.05, c.bar); for (let i = 1; i < 6; i++) S.beam([-3.38, (h * i) / 5, -1.35 + (0.57 * i) / 7], [-2.82, (h * i) / 5, -1.35 + (0.57 * i) / 7], 0.04, c.bar);
  for (const s of [0, 0.62, 1.24]) { const q = (t: number) => [1.05 + s, Math.sin(t * Math.PI * 0.5) * h, 0.78 + Math.cos(t * Math.PI * 0.5) * 1.35]; S.tube(Array.from({ length: 6 }, (_, i) => q(i / 5)), Array(6).fill(0.03), 5, c.bar); } for (let i = 1; i < 5; i++) { const t = i / 5, y = Math.sin(t * Math.PI * 0.5) * h, v = 0.78 + Math.cos(t * Math.PI * 0.5) * 1.35; S.beam([1.05, y, v], [2.29, y, v], 0.045, c.bar); }
  p.frame();
}

/** Swings: posts leaning to each other, a beam, `n` seats. Along local z. */
export function swings(p: Place, at: XZ, a: number, n: number, color: number) {
  const [x, z] = to(p, at); p.frame(x, p.under(x, z), z, a); const S = p.draw, l = n * 1.15 + 0.6, h = 2.5;
  for (const s of [1, -1]) for (const e of [0.85, -0.85]) { S.beam([e, 0, (s * l) / 2], [0, h, (s * l) / 2], 0.09, color); p.bump(e - 0.06, e + 0.06, (s * l) / 2 - 0.06, (s * l) / 2 + 0.06, 0, 1.2); } S.beam([0, h, -l / 2], [0, h, l / 2], 0.1, color);
  for (let i = 0; i < n; i++) { const v = -l / 2 + 0.9 + i * 1.15, d = [0.12, -0.2, 0, 0.3][i % 4]; for (const s of [0.22, -0.22]) S.beam([0, h, v + s], [d, 0.52, v + s], 0.018, 0x55585a); S.box(d, 0.5, v, 0.24, i % 2 ? 0.3 : 0.05, 0.46, 0x1f2224); }
  p.frame();
}

/** The little train of painted boards at Fellger Park: an engine and two cars. Along local -z. */
export function train(p: Place, at: XZ, a: number) {
  const [x, z] = to(p, at); p.frame(x, p.under(x, z), z, a); const S = p.draw, red = 0xd23a4a, gold = 0xe8c65a;
  const wheel = (v: number, r: number, c: number) => { for (const s of [1, -1]) S.disc(s * 0.6, r, v, r, 12, c, 0, s); };
  const wall = (v0: number, v1: number, y0: number, y1: number) => { for (const s of [1, -1]) S.box(s * 0.55, (y0 + y1) / 2, (v0 + v1) / 2, 0.06, y1 - y0, v1 - v0, red); };
  const arch = (v: number, y: number) => { for (const s of [0.5, -0.5]) S.tube(Array.from({ length: 7 }, (_, i) => { const t = (Math.PI * i) / 6; return [Math.cos(t) * 0.55, y + Math.sin(t) * 0.32, v + s * 0.9]; }), Array(7).fill(0.05), 5, gold); };
  wall(-1.1, 0.9, 0.25, 1.05); S.box(0, 0.95, -0.1, 1.1, 0.1, 2, red); S.cyl(0, 0.55, 1, 1.45, 0.12, 0.16, 8, red); S.quad([-0.55, 0.12, 1.35], [0.55, 0.12, 1.35], [0.55, 0.8, 0.9], [-0.55, 0.8, 0.9], red, 0, true); wall(-2.3, -1.1, 0.25, 1.5); S.box(0, 1.52, -1.7, 1.3, 0.08, 1.4, red); arch(-1.7, 1.52);
  wheel(0.5, 0.2, gold); wheel(-0.1, 0.2, gold); wheel(-1.25, 0.34, IRON); wheel(-2, 0.34, IRON);
  for (const v of [-3.5, -5.4]) { wall(v - 0.7, v + 0.7, 0.25, 0.85); for (const s of [1, -1]) for (const e of [0.6, 0, -0.6]) S.box(s * 0.55, 1.08, v + e, 0.06, 0.5, 0.18, red); for (const s of [1, -1]) S.box(s * 0.55, 1.36, v, 0.06, 0.1, 1.4, red); arch(v, 1.36); wheel(v + 0.42, 0.2, gold); wheel(v - 0.42, 0.2, gold); S.box(0, 0.3, v, 1.04, 0.06, 1.4, red); }
  p.bump(-0.6, 0.6, -2.35, 0.95, 0, 1); p.bump(-0.6, 0.6, -4.2, -2.8, 0, 0.85); p.bump(-0.6, 0.6, -6.1, -4.7, 0, 0.85); p.frame();
}

/** The turning net climber at Juniper Park: a mast, a double hoop with bars, ropes up to the mast and down to a round floor. */
export function spinner(p: Place, at: XZ, green = 0x45b52f) {
  const [x, z] = to(p, at); p.frame(x, p.under(x, z), z); const S = p.draw, H = 4.3, R = 1.95, r = 1.15, y0 = 2.15, n = 16, q = (e: number, y: number, i: number, m = n) => [Math.cos((TAU * i) / m) * e, y, Math.sin((TAU * i) / m) * e], ring = (e: number, y: number, w: number, c: number) => S.tube(Array.from({ length: n + 1 }, (_, i) => q(e, y, i)), Array(n + 1).fill(w), 5, c, 0, false);
  S.cyl(0, 0, 0, H, 0.12, 0.1, 10, green); ring(R, y0, 0.055, green); ring(R, y0 + 0.62, 0.055, green); for (let i = 0; i < 32; i++) S.beam(q(R, y0, i, 32), q(R, y0 + 0.62, i, 32), 0.03, green);
  ring(r, 0.32, 0.06, green); S.cyl(0, 0, 0.24, 0.3, r, r, n, 0x2a2c2e, M.CHECKER); const rope = 0x2f7f66;
  for (let i = 0; i < 12; i++) { S.beam([0, H - 0.1, 0], q(R, y0 + 0.62, i, 12), 0.028, rope); S.beam(q(R, y0, i, 12), q(r, 0.32, i + 1, 12), 0.028, rope); S.beam(q(R, y0, i, 12), q(r, 0.32, i - 1, 12), 0.028, rope); }
  for (const t of [0.35, 0.68]) S.tube(Array.from({ length: 13 }, (_, i) => q(r + (R - r) * t, 0.32 + (y0 - 0.32) * t, i, 12)), Array(13).fill(0.016), 4, rope, 0, false);
  p.block([[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map(([a, b]): XZ => [x + a, z + b]), 0, 0.35); p.post(x, z, 0.16, 0, H); p.frame();
}

/** Red arches in a row that carry nets, seats and hoops, under a blue sail: the playground at Sheil Park. Along local z. */
export function arches(p: Place, at: XZ, a: number) {
  const [x, z] = to(p, at); p.frame(x, p.under(x, z), z, a); const S = p.draw, red = 0xc8202c, teal = 0x176b5c, white = 0xe9e7e0;
  const hoop = (a0: number[], b0: number[], h: number, w = 0.075) => { const n = 9; S.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a0[0] + (b0[0] - a0[0]) * t, Math.sin(Math.PI * t) * h, a0[1] + (b0[1] - a0[1]) * t]; }), Array(n + 1).fill(w), 6, red); for (const q of [a0, b0]) p.bump(q[0] - 0.09, q[0] + 0.09, q[1] - 0.09, q[1] + 0.09, 0, 1.6); };
  // The large hoop with a net full of rings.
  hoop([-1.6, -5.6], [1.6, -5.6], 2.7); hoop([-1.6, -8.6], [1.6, -8.6], 2.7); for (const u of [-1.1, -0.4, 0.4, 1.1]) { const y = Math.sin(((u + 1.6) / 3.2) * Math.PI) * 2.7; S.beam([u, y, -5.6], [u, y, -8.6], 0.03, IRON); } for (let i = 0; i < 6; i++) { const v = -5.8 - i * 0.52; S.beam([-1.1, 2.1, v], [1.1, 0.5, v], 0.022, IRON); S.beam([1.1, 2.1, v], [-1.1, 0.5, v], 0.022, IRON); S.wheel(i % 2 ? 0.45 : -0.45, 1.35, v, 0.42, 0.16, 10, teal, red); }
  // A mast with a sail, hoops that lean on it, hanging seats.
  S.cyl(0, 0, 0, 4.6, 0.09, 0.08, 8, red); p.post(x, z, 0.1, 0, 4); for (const [c, d] of [[2.2, 0.4], [-2, 1.1], [0.3, 2.4], [-0.4, -2.4]]) { p.bump(c - 0.08, c + 0.08, d - 0.08, d + 0.08, 0, 1.6); S.tube([[0, 3, 0], [c * 0.55, 2.8, d * 0.55], [c * 0.9, 1.6, d * 0.9], [c, 0, d]], [0.07, 0.07, 0.07, 0.07], 6, red); S.ball(c * 0.55, 2.8, d * 0.55, 0.13, 0.13, 0.13, 7, white); }
  { const y = 4.1, t = [0, 4.7, 0], e = 2.3, q = [[e, y - 0.15, 0], [0, y, e], [-e, y - 0.15, 0], [0, y, -e]], m = (i: number) => { const a1 = q[i], b1 = q[(i + 1) % 4]; return [(a1[0] + b1[0]) * 0.36, y + 0.05, (a1[2] + b1[2]) * 0.36]; }; for (let i = 0; i < 4; i++) { S.quad(t, t, m(i), q[i], 0x2247b8, M.FABRIC, true); S.quad(t, t, q[(i + 1) % 4], m(i), 0x2247b8, M.FABRIC, true); } }
  for (const [c, d] of [[1.1, 1.7], [-1.2, -0.9]]) { S.beam([c * 0.6, 2.6, d * 0.6], [c, 0.5, d], 0.03, IRON); S.cyl(c, d, 0.4, 0.56, 0.5, 0.56, 12, teal, M.GLOSS); }
  // A chute, spring seats, a frame of hoops.
  p.frame(x, p.under(x, z), z, a); chute(p, 0.2, 4.2, 1.7, 1, teal, 0.6); S.box(-0.4, 1.68, 4.2, 1.1, 0.08, 0.9, teal); for (const e of [-0.9, 0.1]) for (const s of [0.42, -0.42]) S.beam([e, 0, 4.2 + s], [e, 2.6, 4.2 + s], 0.08, red); p.bump(-0.95, 0.15, 3.75, 4.65, 1.5, 1.72); for (let i = 1; i < 5; i++) S.beam([-1.35 + i * 0.09, i * 0.33, 3.85], [-1.35 + i * 0.09, i * 0.33, 4.55], 0.05, red);
  for (const [c, d] of [[1.6, 6.2], [0.2, 7.4], [-1.4, 6.6]]) { S.cyl(c, d, 0, 0.36, 0.12, 0.12, 6, red); S.cyl(c, d, 0.36, 0.46, 0.45, 0.5, 12, teal, M.GLOSS); p.bump(c - 0.2, c + 0.2, d - 0.2, d + 0.2, 0, 0.46); }
  p.frame();
}
/** A clearing for all this: no trees, benches or bins of the map in it, no hedges. */
export const yard = (k: { world: { clearing: Kit['g']['world']['clearing'] } }, r: XZ[], o: Parameters<Kit['g']['world']['clearing']>[1] = {}) => k.world.clearing(r, { cars: false, ...o });
export const rectangle = (x0: number, z0: number, x1: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
