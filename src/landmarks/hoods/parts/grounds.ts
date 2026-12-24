import { M } from '../../../game/art';
import type { Shape } from '../../../world/build/shape';
import { hoops } from '../../exteriors/bloomingdale/props';
import { each } from '../../exteriors/facade';
import { warm, type Place } from '../../exteriors/kit';
import { strip } from '../../exteriors/masonry';
import { flat, pitched, roofed, walls, type XZ } from '../../exteriors/roofs';
import { nameStone, portal, type Portal } from './schools';
import { B, bow, CUT, filled, G, IRON, moulding, PALE, RED, RISE, rnd, SAND, TAU, wide } from './stone';

/** More for parks: field house, ball field, water, small things. */
const STEEL = 0x9aa1a3, ALU = 0xc3c8c9, WOOD = 0x8a6a48;

/** Window with a stone surround, bars as flat strips. */
function pane(S: Shape, z: number, w: number, y: number, h: number, arch: boolean, trim: number, frame: number, lit: boolean) {
  const kind = arch ? 'round' : 'flat', s = y + h - RISE[kind] * w, m = y + (s - y) * (arch ? 1 : 0.62); filled(S, 0.02, bow(kind, z, w, s, 6), y, 0x39434a, lit ? M.WINDOW : M.GLASS); moulding(S, 0, kind, z, w, y, s, 0.17, 0.1, trim, 6, true);
  strip(S, 0.05, z - 0.035, z + 0.035, y, y + h, frame); strip(S, 0.05, z - w / 2, z + w / 2, m - 0.04, m + 0.04, frame); if (arch) strip(S, 0.05, z - w / 2, z + w / 2, (y + s) / 2 - 0.025, (y + s) / 2 + 0.025, frame); S.box(0.1, y - 0.1, z, 0.2, 0.2, w + 0.6, trim, CUT, 'k');
}
/** Field house: brick, tiled hip roof with wide eaves, arched windows all round, portico or portal. The place is the middle of its front, it reaches `d` back from there. Solid; take the mapped one away with `clear(…, { buildings: true })`. Gives the height of its ridge. */
export function fieldhouse(p: Place, o: { w?: number; d?: number; /** Height of the eaves. */ h?: number; rise?: number; wall?: number; roof?: number; trim?: number; frame?: number; arch?: boolean; name?: string; /** Columns and a gable before the door, or a stone portal. */ front?: 'portico' | 'portal' | 'none'; door?: Portal; chimney?: boolean } = {}) {
  const { w = 26, d = 13, h = 5.2, wall = RED, roof = 0x9a5a42, trim = SAND, frame = 0x3a3f39, arch = true, name = '', front = 'portico', door, chimney = true } = o, D = p.draw, m = Math.min(w, d) / 2, rise = o.rise ?? m * 0.62, ring: XZ[] = [[-d, -w / 2], [-d, w / 2], [0, w / 2], [0, -w / 2]];
  walls(D, ring, -0.6, h - 0.02, wall, B); p.block(ring, -0.6, h); flat(D, ring, h - 0.12, 0x6a5a48);
  each(p, ring, (S, l, i) => {
    S.box(0.05, 0.1, 0, 0.1, 1.4, l + 0.1, trim, CUT, 'kb'); S.box(0.05, h - 0.36, 0, 0.1, 0.28, l + 0.1, trim, CUT, 'k');
    const n = Math.max(1, Math.round((l - 0.8) / 3)), u = (l - 0.8) / n; for (let j = 0; j < n; j++) { const z = -l / 2 + 0.4 + u * (j + 0.5); if (i === 2 && front !== 'none' && Math.abs(z) < (front === 'portico' ? 2.2 : 2.6)) continue; pane(S, z, Math.min(1.8, u * 0.62), 1.25, h - 2.15, arch, trim, frame, rnd(i * 7 + j) > 0.5); }
  });
  if (w >= d) roofed(p, [-d / 2, -w / 2], [-d / 2, w / 2], d / 2, h, h + rise, roof, M.SHINGLE, { hipA: m, hipB: m, over: 0.9 }); else roofed(p, [-d, 0], [0, 0], w / 2, h, h + rise, roof, M.SHINGLE, { hipA: m, hipB: m, over: 0.9 });
  if (chimney) p.box(-d * 0.72, h + rise * 0.75, w * 0.27, 0.9, rise * 1.1, 0.9, wall, B, 'b').draw.box(-d * 0.72, h + rise * 1.3 + 0.06, w * 0.27, 1.1, 0.14, 1.1, trim, CUT);
  if (front === 'portico') { // four columns on a low step carry a gable
    const W = 6.4, X = 2.3; portal(p, { arch: 'flat', w: 1.9, h: 2.9, lamps: false, steps: 0.16, d: 0.2, trim, ...door }); p.floor(0, -W / 2, X + 0.3, W / 2, 0.17, PALE, CUT, 0.5);
    for (const z of [-W / 2 + 0.4, -1.45, 1.45, W / 2 - 0.4]) { D.box(X - 0.1, 0.28, z, 0.56, 0.22, 0.56, trim, 0, 'b'); D.cyl(X - 0.1, z, 0.39, h - 0.95, 0.21, 0.17, 9, trim, 0, false); D.box(X - 0.1, h - 0.85, z, 0.52, 0.2, 0.52, trim, 0, 't'); p.post(X - 0.1, z, 0.22, 0, h); }
    D.box(X / 2 + 0.05, h - 0.45, 0, X + 0.3, 0.62, W, trim, CUT, 'k'); D.box(X / 2 + 0.12, h - 0.06, 0, X + 0.5, 0.18, W + 0.4, trim, 0, 'k'); pitched(D, [X + 0.2, 0], [-d * 0.32, 0], W / 2 + 0.2, h + 0.03, h + 1.45, roof, M.SHINGLE, { wall: trim, wallCode: CUT, over: 0.15 }); p.bump(0, X + 0.2, -W / 2, W / 2, h - 0.76, h + 0.05); p.bump(0, X, -W / 4, W / 4, h, h + 0.8);
    if (name) nameStone(p, name, { x: X + 0.2, y: h - 0.44, h: 0.4, w: wide(name, 0.4, W - 0.4) });
  } else if (front === 'portal') portal(p, { name, trim, steps: 0.16, ...door });
  return h + rise;
}

/** Backstop of a ball field: three panels of chain link and a hood that leans in. Home plate lies about 4 m before it, along +x. */
export function backstop(p: Place, o: { w?: number; h?: number; wing?: number } = {}) {
  const { w = 5, h = 4.2, wing = 3.6 } = o, D = p.draw, T = p.thin, P: XZ[] = [[wing * 0.72, -w / 2 - wing * 0.7], [0, -w / 2], [0, w / 2], [wing * 0.72, w / 2 + wing * 0.7]], y = P.map(([x, z]) => p.under(x, z)), top = Math.max(...y) + h, hood = (i: number): number[] => [P[i][0] + 1.3, top + 0.75, P[i][1] * 0.86];
  P.forEach(([x, z], i) => { D.cyl(x, z, y[i] - 0.1, top, 0.06, 0.06, 6, STEEL, G, false); p.post(x, z, 0.07, y[i] - 0.2, top); D.beam([x, top, z], hood(i), 0.06, STEEL, G); });
  for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[i + 1]], q = (r: XZ, v: number) => [r[0], v, r[1]]; T.quad(q(a, y[i] + 0.04), q(b, y[i + 1] + 0.04), q(b, top), q(a, top), STEEL, M.CHAINLINK); T.quad(q(a, top), q(b, top), hood(i + 1), hood(i), STEEL, M.CHAINLINK); for (const f of [0.33, 0.66, 1]) D.beam(q(a, y[i] + (top - y[i]) * f), q(b, y[i + 1] + (top - y[i + 1]) * f), 0.045, STEEL, G); D.beam(hood(i), hood(i + 1), 0.045, STEEL, G); p.fence(a[0], a[1], b[0], b[1], Math.min(y[i], y[i + 1]) - 0.3, top, true); }
}
/** Aluminium benches in rising rows, `w` long. One looks along +x, the lowest row is in front. */
export function bleachers(p: Place, o: { w?: number; rows?: number } = {}) {
  const { w = 4.6, rows = 4 } = o, D = p.draw, y = Math.max(p.under(0, w / 2), p.under(0, -w / 2), p.under(-rows * 0.65, 0)), g = Math.min(p.under(0, w / 2), p.under(0, -w / 2), p.under(-rows * 0.65, 0)) - 0.05;
  for (let r = 0; r < rows; r++) { const x = -r * 0.65, h = y + 0.44 + r * 0.32; D.box(x, h, 0, 0.27, 0.05, w, ALU, G); if (r) D.box(x + 0.32, h - 0.42, 0, 0.27, 0.04, w, ALU, G); p.bump(x - 0.14, x + (r ? 0.46 : 0.14), -w / 2, w / 2, g, r ? h - 0.4 : h + 0.02); if (r) p.bump(x - 0.14, x + 0.14, -w / 2, w / 2, h - 0.4, h + 0.02); p.frame(x, y, 0).seat(w, h + 0.025 - y).frame(); }
  const n = Math.max(2, Math.round(w / 1.8) + 1), X = -(rows - 1) * 0.65; for (let i = 0; i < n; i++) { const z = -w / 2 + 0.15 + ((w - 0.3) * i) / (n - 1); D.beam([0.1, g, z], [X, y + 0.4 + (rows - 1) * 0.32, z], 0.05, STEEL, G); D.beam([X, g, z], [X, y + 0.4 + (rows - 1) * 0.32, z], 0.05, STEEL, G); }
}

/** Spray pool: a round of coloured concrete with hoops, a mushroom and nozzles. From spring to autumn water runs. */
export function sprayPool(p: Place, o: { r?: number; seed?: number } = {}) {
  const { r = 5, seed = 0 } = o, D = p.draw, n = 20, C = [[0x7fb0c4, 0x3f7f9f, 0xe0a63a, 0xc8553d], [0x8fb9a8, 0x3f8f7a, 0xd9603a, 0x3a6ea5], [0xa9b9c4, 0x4a5f9f, 0xf0c040, 0x2fa39a]][((seed % 3) + 3) % 3], on = warm();
  const at = (a: number, q: number, up: number) => { const x = Math.cos(a) * q, z = Math.sin(a) * q; return [x, p.under(x, z) + up, z]; };
  const ring = (a: number, b: number, c: number, code: number) => { const m = Math.max(1, Math.round((b - a) / 1.8)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const t = (i / n) * TAU, u = ((i + 1) / n) * TAU, q0 = a + ((b - a) * j) / m, q1 = a + ((b - a) * (j + 1)) / m; D.quad(at(t, q1, 0.06), at(t, q0, 0.06), at(u, q0, 0.06), at(u, q1, 0.06), c, code); } };
  ring(0.45, r * 0.62, C[0], on ? G : CUT); ring(r * 0.62, r * 0.76, C[1], 0); ring(r * 0.76, r, 0xc3beb2, CUT); D.cyl(0, 0, p.under(0, 0) - 0.05, p.under(0, 0) + 0.07, 0.47, 0.45, 10, STEEL, G);
  for (let i = 0; i < 3; i++) { // hoops one runs through, in a row
    const x = (i - 1) * r * 0.34, z = -r * 0.3, y = p.under(x, z), w = 0.95, L = Array.from({ length: 9 }, (_, j) => { const a = (j / 8) * Math.PI; return [x, y + 0.9 + Math.sin(a) * w, z + Math.cos(a) * w]; }); D.tube([[x, y, z + w], ...L, [x, y, z - w]], Array(11).fill(0.05), 5, C[1 + (i % 3)], G, false); for (const s of [1, -1]) p.post(x, z + s * w, 0.06, y - 0.2, y + 1);
    if (on) for (let j = 1; j < 8; j += 2) D.beam(L[j], [x, y + 0.08, L[j][2] * 0.96 + z * 0.04], 0.018, 0xd9ecf2, G, 0);
  }
  { const x = r * 0.12, z = r * 0.34, y = p.under(x, z); D.cyl(x, z, y, y + 2.2, 0.09, 0.09, 7, C[2], G, false); D.cyl(x, z, y + 2.15, y + 2.6, 1, 0.12, 10, C[3], G); p.post(x, z, 0.1, y - 0.2, y + 2.4); if (on) for (let j = 0; j < 14; j++) { const a = (j / 14) * TAU; D.beam([x + Math.cos(a), y + 2.15, z + Math.sin(a)], [x + Math.cos(a) * 1.12, y + 0.08, z + Math.sin(a) * 1.12], 0.018, 0xd9ecf2, G, 0); } }
  // Thin arcs from nozzles in the coloured ring toward the middle.
  if (on) for (let j = 0; j < 5; j++) { const a = (j / 5) * TAU + 0.3, L = Array.from({ length: 8 }, (_, i) => { const f = i / 7, [x, y, z] = at(a, r * (0.66 - 0.42 * f), 0.06); return [x, y + 4 * f * (1 - f) * 1.3, z]; }); D.tube(L, L.map((_, i) => 0.012 + i * 0.0018), 3, 0xd9ecf2, G, false); }
}

/** Drinking fountain of green iron with a steel bowl and a low one beside it. */
export function drinkingFountain(p: Place, o: { color?: number } = {}) { const D = p.draw, c = o.color ?? 0x2f4a3c; D.cyl(0, 0, -0.05, 0.1, 0.26, 0.22, 8, c, G); D.cyl(0, 0, 0.1, 0.86, 0.13, 0.11, 8, c, G, false); D.cyl(0, 0, 0.86, 0.96, 0.13, 0.25, 10, ALU, G); D.beam([0, 0.6, 0.1], [0, 0.6, 0.38], 0.09, c, G); D.cyl(0, 0.44, 0.58, 0.67, 0.1, 0.19, 9, ALU, G); D.beam([-0.16, 0.94, 0], [-0.1, 1.04, 0], 0.035, ALU, G); p.post(0, 0, 0.24, -0.1, 0.96); p.post(0, 0.42, 0.17, 0.5, 0.67); }
/** Steel hoops for bikes, `n` in a row along z. */
export const bikeRack = (p: Place, o: { n?: number } = {}) => hoops(p, o.n ?? 5);
/** Park bench: wooden slats on iron, one sits looking along +x. */
export function bench(p: Place, o: { w?: number; color?: number; iron?: number } = {}) {
  const { w = 1.8, color = WOOD, iron = IRON } = o, D = p.draw;
  for (const s of w > 2.6 ? [1, 0, -1] : [1, -1]) { const z = s * (w / 2 - 0.12); D.beam([0.2, -0.05, z], [0.2, 0.62, z], 0.055, iron); D.beam([-0.2, -0.05, z], [-0.34, 0.92, z], 0.055, iron); D.beam([-0.24, 0.42, z], [0.22, 0.42, z], 0.05, iron); D.beam([-0.27, 0.62, z], [0.24, 0.62, z], 0.05, iron); }
  for (let i = 0; i < 4; i++) D.box(-0.16 + i * 0.12, 0.465, 0, 0.1, 0.035, w, color, M.PLANKS, 'b'); for (let i = 0; i < 3; i++) D.box(-0.245 - i * 0.02, 0.58 + i * 0.13, 0, 0.035, 0.1, w, color, M.PLANKS);
  p.bump(-0.34, 0.24, -w / 2, w / 2, -0.1, 0.48).seat(w, 0.48);
}
