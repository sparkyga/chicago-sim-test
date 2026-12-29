import { C } from '../../../world/classes';
import { M } from '../../../game/art';
import { box, SANS, write, type Kit, type Place } from '../../exteriors/kit';
import { pave } from '../../exteriors/masonry';
import { bar, type XZ } from '../../exteriors/roofs';
import { fine, G, IRON, Q, rnd, TAU } from './stone';

/** Parks: name board, fences with gates, playground. Fences take the kit and corners in world metres, as the map tool prints them; everything else takes a place. */
/** The board with the name at the entrance of a park, on two posts, read from both sides. `lines` stand smaller under the name. Looks along +x. */
export function parkSign(p: Place, o: { name?: string; lines?: string[]; w?: number; css?: string; ink?: string; post?: number } = {}) {
  const { name = 'PARK', lines = ['CHICAGO PARK DISTRICT'], css = '#24513c', ink = '#f3eedc', post = 0x3b3f3a } = o, w = o.w ?? Math.min(3.4, Math.max(1.9, name.length * 0.17 + 0.5)), D = p.draw, y = p.under(0, 0), H = lines.length ? 1.05 + 0.12 * lines.length : 0.95, m = y + 0.75 + H / 2;
  for (const s of [1, -1]) { D.box(0, y + (0.85 + H) / 2 - 0.1, s * (w / 2 + 0.07), 0.14, 1.05 + H, 0.14, post, 0, 'b'); D.box(0, y + 0.94 + H, s * (w / 2 + 0.07), 0.2, 0.07, 0.2, post); } D.box(0, m, 0, 0.07, H, w, post, 0, 'lr'); p.bump(-0.1, 0.1, -w / 2 - 0.14, w / 2 + 0.14, y - 0.2, y + 0.9 + H);
  const f = (c: CanvasRenderingContext2D, W: number, K: number) => { box(c, 0, 0, W, K, ink); const e = K * 0.035; box(c, e, e, W - e * 2, K - e * 2, css); const top = lines.length ? 0.62 : 1; write(c, name, W / 2, K * (0.06 + top * 0.47), W * 0.88, K * top * 0.6, ink, { font: SANS, weight: 700 }); if (lines.length) box(c, W * 0.1, K * 0.665, W * 0.8, Math.max(1, K * 0.012), ink); lines.forEach((t, i) => write(c, t, W / 2, K * (0.7 + (0.24 * (i + 0.5)) / lines.length), W * 0.8, (K * 0.15) / Math.max(1, lines.length * 0.8), ink, { font: SANS, weight: 600 })); };
  for (const s of [1, -1]) p.board(w - 0.02, H - 0.02, f, s * 0.05, m, 0, { on: true, a: s > 0 ? 0 : Math.PI, px: fine(w), key: `pk:${name}:${lines.join()}` });
}

/** Upright bars 13 cm apart that one can see through: a code of the surface shader (`thin upright bars` in render/glsl.ts), for `thin` sheets. */
const BARS = 40;
export interface Fence {
  /** Height. */ h?: number; color?: number;
  /** Where people get through: points of the world on or near the line, or metres along it. Without this there is one in the middle of the longest side. `false` only for a line with open ends that one can walk around. */
  gates?: (XZ | number)[] | false; /** Width of a gate. */ gap?: number; /** The line comes back to its first corner. */ closed?: boolean; /** Stands open: leaves are drawn, folded back. */ leaves?: boolean;
}
type Look = { h: number; code: number; color: number; step: number; post: (k: Kit, x: number, y: number, z: number, h: number, big: boolean) => void; rails: number[]; r: number; stand: number };
/** The line without its gates: stretches from metre to metre along it, and where the gates are. */
export function stretches(line: XZ[], o: Pick<Fence, 'gates' | 'gap' | 'closed'>) {
  const P = o.closed ? [...line, line[0]] : line, at = [0], gap = o.gap ?? 2.4; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = at[at.length - 1], point = (s: number): XZ => { let i = 1; while (i < P.length - 1 && at[i] < s) i++; const f = (s - at[i - 1]) / (at[i] - at[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; };
  const along = ([x, z]: XZ) => { let best = 0, d = Infinity; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = at[i] - at[i - 1] || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l ** 2)), q = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z); if (q < d) { d = q; best = at[i - 1] + l * t; } } return best; };
  let long = 1; for (let i = 2; i < P.length; i++) if (at[i] - at[i - 1] > at[long] - at[long - 1]) long = i;
  // A gate keeps to one side of the line: at a corner it moves along until it fits.
  const mids = o.gates === false ? [] : (o.gates?.length ? o.gates.map((g) => (typeof g === 'number' ? g : along(g))) : [(at[long] + at[long - 1]) / 2]).map((s) => { let i = 1; while (i < P.length - 1 && at[i] < s) i++; const a = at[i - 1] + gap / 2, b = at[i] - gap / 2; return a > b ? (at[i - 1] + at[i]) / 2 : Math.max(a, Math.min(b, s)); }).sort((a, b) => a - b);
  const cuts = [...at.slice(1, -1).map((s) => [s, s]), ...mids.map((s) => [Math.max(0, s - gap / 2), Math.min(L, s + gap / 2)])].sort((a, b) => a[0] - b[0]), runs: [number, number][] = []; let s = 0;
  for (const [a, b] of cuts) { if (a - s > 0.05) runs.push([s, a]); s = Math.max(s, b); } if (L - s > 0.05) runs.push([s, L]);
  return { runs, gates: mids, point, length: L, gap };
}
function fence(k: Kit, line: XZ[], o: Fence, look: Look) {
  const { runs, gates, point, gap } = stretches(line, o), { h, code, color, step, rails, r } = look, p = k.at(line[0][0], line[0][1], 0), S = p.draw, T = p.thin, near = new Set(gates.flatMap((g) => [g - gap / 2, g + gap / 2]).map((s) => s.toFixed(1))), seen = new Set<string>();
  const at = (s: number): [number, number, number] => { const [X, Z] = point(s), [x, , z] = p.local(X, 0, Z); return [x, p.under(x, z), z]; };
  for (const [a, b] of runs) {
    const n = Math.max(1, Math.round((b - a) / step)), Q0 = Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n));
    Q0.forEach(([x, y, z], i) => { const key = `${x.toFixed(1)},${z.toFixed(1)}`; if (seen.has(key)) return; seen.add(key); const s = a + ((b - a) * i) / n; look.post(k, x, y, z, h, near.has(s.toFixed(1))); });
    // Where the ground is even one sheet and one rail go over several posts.
    for (let i = 0; i < n;) {
      let j = i + 1; const u = Q0[i]; while (j < n && (j - i) * ((b - a) / n) < 9) { const v = Q0[j + 1]; let flat = true; for (let m = i + 1; m <= j; m++) if (Math.abs(u[1] + ((v[1] - u[1]) * (m - i)) / (j + 1 - i) - Q0[m][1]) > 0.05) flat = false; if (!flat) break; j++; }
      const v = Q0[j], q = (w: number[], e: number) => [w[0], w[1] + e, w[2]];
      T.quad(q(u, look.stand), q(v, look.stand), q(v, h), q(u, h), color, code); for (const e of rails) S.beam(q(u, h * e), q(v, h * e), r, color, 0, 0);
      p.fence(u[0], u[2], v[0], v[2], Math.min(u[1], v[1]) - 0.4, Math.max(u[1], v[1]) + h); i = j;
    }
  }
  // Each leaf stands open at a right angle to the line, all of a gate to one side: the left one, unless that is the sidewalk or the roadway and the other is not.
  const walk = (x: number, z: number) => { const [X, , Z] = p.world(x, 0, z), W = k.g.world; if (!W.chunkAt(X, Z)) return false; const c = W.surface(X, Z).cls; return c === C.SIDEWALK || c === C.STREET; };
  if (o.leaves !== false) for (const g of gates) { const [u, v] = [at(g - gap / 2), at(g + gap / 2)], l = Math.hypot(v[0] - u[0], v[2] - u[2]) || 1, a = (-(v[2] - u[2]) / l) * gap * -0.45, b = ((v[0] - u[0]) / l) * gap * -0.45, m = at(g), turn = walk(m[0] + a, m[2] + b) && !walk(m[0] - a, m[2] - b) ? -1 : 1; for (const s of [1, -1]) {
    const e = at(g + (s * gap) / 2), l = Math.hypot(m[0] - e[0], m[2] - e[2]) || 1, w = gap / 2 - 0.06, nx = -((m[2] - e[2]) / l) * s * turn, nz = ((m[0] - e[0]) / l) * s * turn, H = Math.min(h, 2.1), y = Math.max(e[1], p.under(e[0] + nx * w, e[2] + nz * w)), q = (f: number, v: number) => [e[0] + nx * w * f, y + v, e[2] + nz * w * f];
    T.quad(q(0, 0.12), q(1, 0.12), q(1, H - 0.06), q(0, H - 0.06), color, code); for (const v of [0.12, H - 0.06]) S.beam(q(0, v), q(1, v), 0.04, color, 0, 0); S.beam(q(1, 0.08), q(1, H - 0.04), 0.05, color); p.fence(e[0], e[2], q(1, 0)[0], q(1, 0)[2], y - 0.2, y + H);
  } }
  return gates.map((g) => point(g));
}
/** Black iron fence round parks and school yards, waist to head high. Gives the middle of each gate, in world metres. */
export function ironFence(k: Kit, line: XZ[], o: Fence = {}) {
  const { h = 1.4, color = IRON } = o;
  return fence(k, line, o, { h, color, code: BARS, step: 3, rails: [0.12, 0.93], r: 0.045, stand: 0.06, post: (q, x, y, z, H, big) => { const w = big ? 0.14 : 0.07; q.S.box(x, y + H / 2, z, w, H + (big ? 0.24 : 0.1), w, color, 0, 'b'); if (big) q.S.box(x, y + H + 0.15, z, 0.2, 0.06, 0.2, color); } });
}
/** Chain link on steel posts: ball fields, courts (3 m and more), school lots. */
export function chainFence(k: Kit, line: XZ[], o: Fence = {}) {
  const { h = 1.8, color = 0x9aa1a3 } = o;
  return fence(k, line, o, { h, color, code: M.CHAINLINK, step: 3.2, rails: h > 2.6 ? [0.5, 0.99] : [0.985], r: 0.04, stand: 0.05, post: (q, x, y, z, H, big) => q.S.cyl(x, z, y - 0.1, y + H + 0.04, big ? 0.05 : 0.035, big ? 0.05 : 0.035, 5, color, G, false) });
}

const TINT = [[0x2f6f8f, 0xe0a63a, 0xc8453a, 0x3f7f5a], [0x2f7a55, 0xe2b13c, 0x7a4a2e, 0x3a6ea5], [0x4a4e8f, 0xf0b93a, 0x3a9a93, 0xd9603a], [0x7a4a2e, 0x2fa39a, 0xd8b04a, 0x3f7f5a], [0xb8433a, 0x3a6ea5, 0xf0c040, 0x5d6468]], RUBBER = [[0x6d8fa3, 0xb58d62], [0x9b7a58, 0x5f8a6d], [0x5e7f96, 0x9b9a90], [0xa9835c, 0x7d9aa8], [0x7e8a86, 0xb0705a]];
export interface Play { size?: 1 | 2 | 3; seed?: number; /** Rubber ground with an island in a second colour, posts, slides and roofs from the seed unless given. */ ground?: number | false; tint?: number[]; w?: number; d?: number }
/** Playground: 1 for a small one (12 by 9 m), 2 with two towers and a bridge (18 by 13), 3 with a climbing net and bars too (25 by 17). x is its long side. Steps, decks and slides can be walked. Gives its size. */
export function playground(p: Place, o: Play = {}) {
  const { size = 2, seed = 1 } = o, L = o.w ?? [12, 18, 25][size - 1], W = o.d ?? [9, 13, 17][size - 1], [post, slide, roof, extra] = o.tint ?? TINT[((seed % 5) + 5) % 5], R = RUBBER[(((seed * 3) % 5) + 5) % 5], D = p.draw, T = p.thin, deck = 0x8d9294, STEEL = 0x9aa1a3;
  if (o.ground !== false) { const g = o.ground ?? R[0]; pave(p, -L / 2, L / 2, -W / 2, W / 2, g, 0, 2.6, 0.05); pave(p, -L / 2 + 0.8, -L / 2 + 0.8 + L * 0.5, -W / 2 + 0.7, -W / 2 + 0.7 + W * 0.5, R[1], 0, 2.6, 0.075); }
  const Y = (x: number, z: number) => p.under(x, z) + 0.05, legs = (x: number, z: number, y: number, a: number, h: number, c = post) => { for (const i of [1, -1]) for (const j of [1, -1]) { D.cyl(x + i * a, z + j * a, y, y + h, 0.06, 0.06, 5, c, G, false); p.post(x + i * a, z + j * a, 0.07, y - 0.2, y + h); } };
  /** Deck on four posts with a roof. `shut` names the sides that have a panel: e, w, n, s for +x, -x, -z, +z. */
  const tower = (x: number, z: number, h: number, shut: string, c: number) => {
    const y = Y(x, z), a = 0.75; legs(x, z, y, a, h + 2.0); p.floor(x - a, z - a, x + a, z + a, y + h, deck, 0, 0.12, C.PAVED); const e = y + h + 1.95, m = a + 0.25; for (let i = 0; i < 4; i++) { const u = i * Q, q = (s: number, r: number, v: number) => [x + Math.cos(u) * r - Math.sin(u) * s, v, z + Math.sin(u) * r + Math.cos(u) * s]; T.quad(q(m, m, e), q(-m, m, e), q(0, 0, e + 0.75), q(0, 0, e + 0.75), c, G); }
    for (const [n, x0, z0, x1, z1] of [['e', a, -a, a, a], ['w', -a, -a, -a, a], ['n', -a, -a, a, -a], ['s', -a, a, a, a]] as const) if (shut.includes(n)) { T.quad([x + x0, y + h + 0.1, z + z0], [x + x1, y + h + 0.1, z + z1], [x + x1, y + h + 0.85, z + z1], [x + x0, y + h + 0.85, z + z0], extra, 0); p.fence(x + x0, z + z0, x + x1, z + z1, y + h - 0.1, y + h + 0.9); }
    return y + h;
  };
  /** Chute from the deck at height h, along +x or -x (s), walked or slid down. */
  const chute = (x: number, z: number, y: number, s: 1 | -1) => { const l = (y - Y(x + s * 2.4, z)) * 1.45, g = Y(x + s * (l + 0.5), z) + 0.18, P = [[0, y], [l * 0.18, y - 0.08], [l * 0.85, g + 0.12], [l + 0.5, g]], q = (i: number, e: number, u = 0) => [x + s * P[i][0], P[i][1] + u, z + e]; for (let i = 0; i < 3; i++) { T.quad(q(i, 0.3), q(i, -0.3), q(i + 1, -0.3), q(i + 1, 0.3), slide, G); for (const e of [0.3, -0.3]) T.quad(q(i, e), q(i + 1, e), q(i + 1, e, 0.2), q(i, e, 0.2), slide, G); } const a = p.world(x, y, z), b = p.world(x + s * (l + 0.5), g - 0.1, z); p.floors.ramp(b[0], b[1], b[2], a[0], a[1], a[2], 0.6, 0.15, C.PAVED); D.box(x + s * (l + 0.3), g - 0.1, z, 0.08, 0.2, 0.3, STEEL, 0, 'b'); };
  /** Open steps up to a deck, along x. */
  const climb = (x: number, z: number, y: number, s: 1 | -1) => { const g = Y(x + s * 1.9, z) - 0.05, l = (y - g) * 1.25; p.stairs(x + s * l, g, z, x, y, z, 0.9, deck, 0); for (const e of [0.47, -0.47]) D.beam([x + s * l, g + 0.8, z + e], [x, y + 0.85, z + e], 0.045, post, G); };
  /** Frame with `n` swings along x. */
  const swings = (x: number, z: number, n: number) => { const w = n * 1.5 + 0.4, y = Y(x, z), H = 2.5; for (const s of [1, -1]) for (const e of [1, -1]) { D.beam([x + (s * w) / 2, y, z + e * 0.95], [x + (s * w) / 2, y + H, z], 0.09, post, G); p.post(x + (s * w) / 2, z + e * 0.7, 0.07, y - 0.2, y + 1.6); } D.beam([x - w / 2, y + H, z], [x + w / 2, y + H, z], 0.1, post, G); for (let i = 0; i < n; i++) { const c = x - w / 2 + 0.2 + 1.5 * (i + 0.5), a = (rnd(seed + i) - 0.5) * 0.24, b = z + Math.sin(a) * 1.95, v = y + H - Math.cos(a) * 1.95; for (const s of [1, -1]) D.beam([c + s * 0.25, y + H, z], [c + s * 0.23, v, b], 0.028, 0xb4babb, 0, 0); D.box(c, v, b, 0.52, 0.05, 0.2, 0x26292b); } };
  /** Animal on a spring: body, head, saddle in one colour, seen from the side. */
  const spring = (x: number, z: number, c: number, i: number) => { const y = Y(x, z), a = rnd(seed * 3 + i) * TAU, u = Math.cos(a), v = Math.sin(a), q = (f: number, h: number, s = 0) => [x + u * f - v * s, y + h, z + v * f + u * s]; D.cyl(x, z, y, y + 0.36, 0.11, 0.11, 6, 0x4a4f52, M.CORRUGATED, false); for (const [e, f, w] of [[q(-0.42, 0.56), q(0.34, 0.52), 0.26], [q(0.28, 0.5), q(0.44, 0.94), 0.17], [q(0.32, 0.96), q(0.66, 0.9), 0.18], [q(-0.38, 0.6), q(-0.58, 0.8), 0.09]] as const) bar(D, e, f, w, c, G); D.beam(q(0.4, 0.84, 0.26), q(0.4, 0.84, -0.26), 0.045, 0x26292b); p.post(x, z, 0.24, y - 0.2, y + 0.95); };
  const h = size === 1 ? 1.2 : 1.5, tx = -L * 0.22, tz = -W * 0.18, y1 = tower(tx, tz, h, 'ns', roof); climb(tx - 0.75, tz, y1, -1);
  if (size === 1) chute(tx + 0.75, tz, y1, 1);
  else { // the second tower at the same height, and a bridge with chains between them
    const x2 = tx + 5, y2 = tower(x2, tz, y1 - Y(x2, tz), 'n', slide), a = p.world(tx + 0.7, y1 - 0.01, tz), b = p.world(x2 - 0.7, y2 - 0.01, tz); chute(x2 + 0.75, tz, y2, 1);
    p.floors.ramp(a[0], a[1], a[2], b[0], b[1], b[2], 0.9, 0.12, C.PAVED); for (let i = 0; i < 7; i++) D.box(tx + 1 + i * 0.5, (y1 + y2) / 2 - 0.05, tz, 0.4, 0.07, 0.9, 0x9a7a55, M.PLANKS, 'b'); for (const s of [1, -1]) { D.beam([tx + 0.75, y1 + 0.85, tz + s * 0.47], [x2 - 0.75, y2 + 0.85, tz + s * 0.47], 0.05, post, G); T.quad([tx + 0.75, y1, tz + s * 0.47], [x2 - 0.75, y2, tz + s * 0.47], [x2 - 0.75, y2 + 0.85, tz + s * 0.47], [tx + 0.75, y1 + 0.85, tz + s * 0.47], STEEL, M.CHAINLINK); p.fence(tx + 0.75, tz + s * 0.47, x2 - 0.75, tz + s * 0.47, y1 - 0.1, y1 + 0.9); }
    // A pole to slide down on the open side of the second tower.
    D.beam([x2, Y(x2, tz + 1.3), tz + 1.3], [x2, y2 + 1.9, tz + 1.3], 0.06, STEEL, G); D.beam([x2, y2 + 1.88, tz + 0.75], [x2, y2 + 1.88, tz + 1.3], 0.05, STEEL, G); p.post(x2, tz + 1.3, 0.05, y1 - 2, y2 + 1.9);
  }
  swings(L * (size === 1 ? 0.18 : -0.22), W * 0.3, size === 1 ? 2 : 4);
  for (let i = 0; i <= size; i++) spring(L * (size === 1 ? 0.36 : 0.12) + i * 1.7 * (size === 1 ? 0.6 : 1), W * (size === 1 ? -0.3 + i * 0.22 : 0.3) + (i % 2) * 1.1, [slide, extra, roof, post][i], i);
  if (size === 3) {
    // Net of ropes round a mast, and a row of bars.
    const x = L * 0.35, z = -W * 0.2, y = Y(x, z), r = 2.6, H = 3.6; D.cyl(x, z, y, y + H, 0.08, 0.06, 6, post, G); p.post(x, z, 0.1, y, y + H); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, b = ((i + 1) / 6) * TAU, q = (t: number, f: number): number[] => [x + Math.cos(t) * r * (1 - f), y + 0.15 + (H - 0.3) * f, z + Math.sin(t) * r * (1 - f)]; D.beam(q(a, 0), q(a, 0.98), 0.035, extra, 0, 0); for (const f of [0.02, 0.24, 0.46, 0.68]) D.beam(q(a, f), q(b, f), 0.028, extra, 0, 0); p.post(q(a, 0)[0], q(a, 0)[2], 0.07, y - 0.2, y + 0.7); }
    const bx = L * 0.2, bz = W * 0.02, by = Y(bx, bz); for (const s of [1, -1]) { for (const e of [1, -1]) { D.beam([bx + s * 1.8, by, bz + e * 0.45], [bx + s * 1.8, by + 2.15, bz + e * 0.45], 0.08, post, G); p.post(bx + s * 1.8, bz + e * 0.45, 0.06, by - 0.2, by + 2.1); } D.beam([bx - 1.8, by + 2.15, bz + s * 0.45], [bx + 1.8, by + 2.15, bz + s * 0.45], 0.06, post, G); } for (let i = 0; i < 9; i++) D.beam([bx - 1.6 + i * 0.4, by + 2.15, bz - 0.45], [bx - 1.6 + i * 0.4, by + 2.15, bz + 0.45], 0.035, STEEL, G);
  }
  return { w: L, d: W };
}

