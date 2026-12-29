import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { box, group, write, type Kit, type Place } from '../exteriors/kit';
import { lay } from '../ground';

/** Lots where houses of the map are gone by December 2026, and what stands there now. After the permits and wrecking permits of the city, the photo from the air of 2025 and the papers of 2026.
 *  How far a building site has come is a guess, and so are its fence and its board. */
type XZ = [number, number];
const BLOCK = 0x9c9b95, MORTAR = 0x84827c, DECK = 0xb4b0a6, PIPE = 0xa7adb0, PLANK = 0xa5865a;

/** A fence of pipes with green cloth between two world points; `open` leaves a gate of 4 m ajar at that share of its length. */
function screen(k: Kit, a: XZ, b: XZ, open?: number, cloth = 0x35604a) {
  const p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3)), h = 2.1, Y = (x: number, z: number, e: number) => [x, p.under(x, z) + e, z];
  const at = (t: number, e: number) => Y(a[0] + (b[0] - a[0]) * t - p.x, a[1] + (b[1] - a[1]) * t - p.z, e), gap = open === undefined ? -1 : Math.min(n - 1, Math.floor(open * n));
  for (let i = 0; i <= n; i++) {
    p.draw.beam(at(i / n, -0.1), at(i / n, h + 0.05), 0.055, PIPE); if (i === n) break;
    const s = i / n, e = (i + 1) / n; if (i === gap) { const g = at(s, 0), x = g[0] + ((b[1] - a[1]) / l) * 2.2, z = g[2] - ((b[0] - a[0]) / l) * 2.2; p.draw.beam(at(s, h), Y(x, z, h), 0.045, PIPE); p.thin.quad(at(s, 0.1), Y(x, z, 0.1), Y(x, z, h), at(s, h), PIPE, M.CHAINLINK); continue; }
    p.draw.beam(at(s, h), at(e, h), 0.045, PIPE); p.thin.quad(at(s, 0.08), at(e, 0.08), at(e, h - 0.04), at(s, h - 0.04), cloth, M.FABRIC); const u = at(s, 0), v = at(e, 0); p.fence(u[0], u[2], v[0], v[2], u[1] - 0.5, u[1] + h);
  }
}
/** A board on two posts that says what comes: dark head, plain lines. It looks along +x turned by `a`. */
function board(k: Kit, x: number, z: number, a: number, head: string, lines: string[], y = 1.3) {
  const p = k.at(x, z, a), g = p.under(0, 0); for (const s of [1.1, -1.1]) p.draw.box(-0.06, g + (y + 1.6) / 2, s, 0.09, y + 1.6, 0.09, PLANK, M.BOARDS, 'b'); p.draw.box(0, g + y + 0.8, 0, 0.06, 1.6, 2.7, 0xe9e6dd); p.post(-0.06, 1.1, 0.08, g, g + y); p.post(-0.06, -1.1, 0.08, g, g + y);
  p.board(2.6, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#f1ede2'); box(c, 0, 0, w, h * 0.28, '#27405a'); write(c, head, w / 2, h * 0.14, w * 0.92, h * 0.15, '#f1ede2'); lines.forEach((t, i) => write(c, t, w / 2, h * (0.45 + i * 0.2), w * 0.88, h * 0.13, '#2b2824')); }, 0.04, g + y + 0.8, 0, { px: 90 });
}
/** Heap of earth and broken brick. */
function heap(p: Place, x: number, z: number, r: number, brick = false) {
  const g = p.under(x, z); p.draw.ball(x, g - 0.1, z, r, r * 0.5, r * 0.9, 8, brick ? 0x99705c : 0x86705a, M.ROCK, 0); p.post(x, z, r * 0.75, g - 0.5, g + r * 0.4);
  if (brick) for (let i = 0; i < 8; i++) { const t = i * 2.4, e = r * (0.5 + 0.55 * ((i * 0.37) % 1)); p.draw.box(x + Math.cos(t) * e, g + 0.08 + (r - e) * 0.32, z + Math.sin(t) * e, 0.34, 0.16, 0.2, i % 3 ? 0xa0553f : 0xc9bb9d, 0, 'b'); }
}
/** A wall of blocks along an axis from a to b at `z` or `x`, with holes [from, to, sill, head] in it. */
function blocks(p: Place, S: Shape, along: 'x' | 'z', at: number, a: number, b: number, y0: number, y1: number, holes: [number, number, number, number][] = []) {
  const put = (u: number, v: number, lo: number, hi: number) => { if (v - u < 0.02 || hi - lo < 0.02) return; const m = (u + v) / 2, y = (lo + hi) / 2; if (along === 'x') { S.box(m, y, at, v - u, hi - lo, 0.3, BLOCK, M.BRICK); p.bump(u, v, at - 0.15, at + 0.15, lo, hi); } else { S.box(at, y, m, 0.3, hi - lo, v - u, BLOCK, M.BRICK); p.bump(at - 0.15, at + 0.15, u, v, lo, hi); } };
  let u = a; for (const [s, e, lo, hi] of holes) { put(u, s, y0, y1); put(s, e, y0, lo); put(s, e, hi, y1); if (along === 'x') S.box((s + e) / 2, hi + 0.1, at, e - s + 0.4, 0.2, 0.34, MORTAR, M.CONCRETE); else S.box(at, hi + 0.1, (s + e) / 2, 0.34, 0.2, e - s + 0.4, MORTAR, M.CONCRETE); u = e; } put(u, b, y0, y1);
}

/** 3600 N Southport, at the corner of Addison: the bank with its drive-through came down in spring 2026; four floors with a shop and ten homes are going up. The ground floor stands, the walls of the next are half as high as they will be. */
function corner(k: Kit) {
  const y = 7.42, p = k.at(-1187.5, -3032.4, 0, y), S = p.draw, W = 10.6, L = 11.4, H = 4.3;
  S.box(0, 0.04, 0, W * 2 + 0.6, 0.32, L * 2 + 0.6, DECK, M.CONCRETE); p.bump(-W - 0.3, W + 0.3, -L - 0.3, L + 0.3, -0.6, 0.2);
  // East and south, where the shop comes, are open between posts of steel; north and west are walls of block.
  for (const z of [-L, -L / 2, 0, L / 2, L]) { S.box(W, H / 2 + 0.1, z, 0.28, H, 0.28, 0x8a3f2f); p.post(W, z, 0.2, 0, H); } S.box(W, H - 0.1, 0, 0.3, 0.42, L * 2 + 0.3, 0x8a3f2f); for (const x of [-W / 3, W / 3]) { S.box(x, H / 2 + 0.1, L, 0.28, H, 0.28, 0x8a3f2f); p.post(x, L, 0.2, 0, H); } S.box(W / 3, H - 0.1, L, (W * 4) / 3, 0.42, 0.3, 0x8a3f2f);
  blocks(p, S, 'x', L, -W, -W / 3, 0.2, H, [[-W + 1.6, -W + 2.7, 0.2, 2.5]]); blocks(p, S, 'x', -L, -W, W, 0.2, H); blocks(p, S, 'z', -W, -L, L, 0.2, H, [[-L + 3, -L + 5.6, 0.2, 2.7], [2, 3.4, 1, 2.6], [6.4, 7.8, 1, 2.6]]);
  S.box(0, H + 0.2, 0, W * 2 + 0.3, 0.28, L * 2 + 0.3, DECK, M.CONCRETE); p.bump(-W - 0.15, W + 0.15, -L - 0.15, L + 0.15, H + 0.06, H + 0.34); for (let i = 1; i < 6; i++) S.box(-W + (W * 2 * i) / 6, H - 0.08, 0, 0.16, 0.3, L * 2 - 0.4, 0x7d4a3a, 0, 'k');
  // The walls of the second floor: whole at the back, in steps toward the corner.
  const h2 = H + 0.34; blocks(p, S, 'z', -W, -L, L, h2, h2 + 2.6, [[-L + 2, -L + 3.6, h2 + 0.9, h2 + 2.3], [-1, 0.6, h2 + 0.9, h2 + 2.3], [5, 6.6, h2 + 0.9, h2 + 2.3]]); blocks(p, S, 'x', -L, -W, 2, h2, h2 + 2.4); blocks(p, S, 'x', -L, 2, 6.4, h2, h2 + 1.4); blocks(p, S, 'x', L, -W, -2.5, h2, h2 + 1.6, [[-7.4, -5.8, h2 + 0.8, h2 + 1.6]]); blocks(p, S, 'x', L, -2.5, 3, h2, h2 + 0.8);
  // Pallets of block on the deck, planks along its open edges, a scaffold before the south wall.
  for (const [x, z, n] of [[4.5, -6, 3], [6.6, -6.4, 2], [-3, 3.4, 3], [2.6, 5.6, 1]]) { S.box(x, h2 + 0.08, z, 1.2, 0.16, 1, PLANK, M.BOARDS); S.box(x, h2 + 0.16 + n * 0.2, z, 1.1, n * 0.4, 0.9, BLOCK, M.BRICK, 'b'); p.bump(x - 0.6, x + 0.6, z - 0.5, z + 0.5, h2, h2 + 0.16 + n * 0.4); }
  for (const e of [0.5, 1.05]) { S.beam([W, h2 + e, -L], [W, h2 + e, L], 0.09, PLANK, M.BOARDS); S.beam([3, h2 + e, L], [W, h2 + e, L], 0.09, PLANK, M.BOARDS); } for (let i = 0; i <= 8; i++) S.box(W, h2 + 0.55, -L + (L * i) / 4, 0.08, 1.1, 0.08, PLANK, M.BOARDS, 'b'); p.fence(W, -L, W, L, h2, h2 + 1.1); p.fence(3, L, W, L, h2, h2 + 1.1);
  { const z0 = L + 0.35, z1 = L + 1.35, T = p.thin; for (let i = 0; i <= 3; i++) { const x = -W + 0.4 + i * 2.3; for (const z of [z0, z1]) S.beam([x, 0, z], [x, 6.6, z], 0.05, 0xc79a34); for (const e of [2.1, 4.2, 6.3]) S.beam([x, e, z0], [x, e, z1], 0.04, 0xc79a34); if (i < 3) { S.beam([x, 0.2, z1], [x + 2.3, 2.1, z1], 0.035, 0xc79a34); S.beam([x, 2.1, z1], [x + 2.3, 4.2, z1], 0.035, 0xc79a34); for (const e of [2.1, 4.2]) S.box(x + 1.15, e, (z0 + z1) / 2, 2.3, 0.06, 0.9, PLANK, M.BOARDS); T.quad([x, 4.3, z1 + 0.03], [x + 2.3, 4.3, z1 + 0.03], [x + 2.3, 6.3, z1 + 0.03], [x, 6.3, z1 + 0.03], 0xd9713a, M.FABRIC); } } p.fence(-W, z1, -W + 7.4, z1, -0.3, 2); }
  { const q = k.at(-1207.5, -3034, 0, y); heap(q, 0, -4, 1.7); heap(q, 1.6, 4.5, 1.2, true); q.draw.box(-1, q.under(-1, 10) + 0.75, 10, 1.9, 1.5, 4.4, 0x3f6a4d, 0, 'b'); q.bump(-1.95, -0.05, 7.8, 12.2, -0.5, 1.5); }
  screen(k, [-1214.6, -3018.9], [-1175.7, -3018.9], 0.12); screen(k, [-1175.7, -3018.9], [-1175.7, -3045.6]); board(k, -1175.3, -3036, 0, '3600 NORTH SOUTHPORT', ['A SHOP AND TEN HOMES', 'FOUR FLOORS', 'READY IN 2027'], 2.2);
}
/** 3347 N Southport: two houses came down in 2020. Permits for five floors were given in 2023, 2024 and once more since, but in autumn 2026 nothing was built. Weeds, a heap, some planks behind the boards at the sidewalk. */
function idle(k: Kit) {
  const p = k.at(-1129, -2555.2), S = p.draw; heap(p, 5.5, 2.6, 1.6); heap(p, 8.4, -2, 1.1, true); for (let i = 0; i < 5; i++) S.box(1.5 + i * 0.12, p.under(1.5, -3.5) + 0.06 + i * 0.07, -3.6 + i * 0.05, 3.2, 0.06, 0.24, PLANK, M.BOARDS);
  screen(k, [-1140.5, -2561.7], [-1140.3, -2547.7], undefined, 0x54606a); board(k, -1139.9, -2551.4, Math.PI, '3347 NORTH SOUTHPORT', ['TWENTY-SEVEN HOMES', 'AND A SHOP', 'SOME DAY'], 2.2);
}

/** Ground where a large house stood: under it the map has none, one would look through to the sky. `rects` are [x0, z0, x1, z1] in the world. */
function filled(k: Kit, rects: [number, number, number, number][], color: number) {
  for (const [x0, z0, x1, z1] of rects) { const p = k.at((x0 + x1) / 2, (z0 + z1) / 2), n = Math.ceil((x1 - x0) / 5), m = Math.ceil((z1 - z0) / 5), v = (i: number, j: number) => { const x = x0 + ((x1 - x0) * i) / n - p.x, z = z0 + ((z1 - z0) * j) / m - p.z; return [x, p.under(x, z) + 0.025, z]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) p.draw.quad(v(i, j + 1), v(i + 1, j + 1), v(i + 1, j), v(i, j), color); }
}
/** The swimming pool on the roof of the athletic club at 3212 N Broadway, as the photo from the air of 2025 shows it: blue water with lines for the lanes, a pale deck, a rail. */
function pool(k: Kit) {
  const p = k.at(412.3, -2273.9, 0, 27.5), S = p.draw; k.cast = 0; S.box(-3.6, 0.25, 0, 8.6, 0.5, 20.4, 0xd9d4c8, M.CONCRETE, 'b'); S.quad([-6.9, 0.52, 9], [-0.7, 0.52, 9], [-0.7, 0.52, -9], [-6.9, 0.52, -9], 0x6cc3dc, M.GLOSS);
  for (let i = 1; i < 4; i++) { const x = -6.9 + i * 1.55; S.quad([x - 0.12, 0.54, 8], [x + 0.12, 0.54, 8], [x + 0.12, 0.54, -8], [x - 0.12, 0.54, -8], 0x2c6f96); }
  for (const x of [-7.8, 0.6]) { S.beam([x, 1.6, -10], [x, 1.6, 10], 0.05, PIPE); for (let i = 0; i <= 8; i++) S.beam([x, 0.4, -10 + i * 2.5], [x, 1.6, -10 + i * 2.5], 0.04, PIPE); }
}
const GRACE: [number, number, number, number][] = [[-630.3, -3492.4, -606.3, -3477.5], [-606.3, -3501.3, -593, -3478.7], [-613.9, -3545, -600.4, -3516.5], [-610.5, -3565, -597, -3545], [-617.5, -3571.5, -603.5, -3565], [-633.5, -3584.5, -603.4, -3571.5], [-611, -3592, -599, -3584.5], [-638.4, -3550.5, -630.6, -3528.5]];
const gone = (g: Game, r: XZ[], under: number, trees = true) => { g.world.clearing(r, { trees, cars: false, buildings: true, doors: true, plants: true, roofs: true }); g.world.lowerFar(r, under); };
export function sites(g: Game) {
  group(g, 'w:clubpool', 412, -2274, 'chunk', pool);
  const C1: XZ[] = [[-1214.8, -3046.2], [-1175.4, -3046.2], [-1175.4, -3018.6], [-1214.8, -3018.6]], C2: XZ[] = [[-1140.6, -2562], [-1117, -2562], [-1117, -2547.6], [-1140.6, -2547.6]], C3: XZ[] = [[-639.6, -3611], [-585.6, -3612], [-582.6, -3467], [-636.4, -3466.6]], C4: XZ[] = [[105.2, -3071.9], [114.4, -3071.6], [114.4, -3045.8], [105.6, -3045.8]];
  const ALL = [C.LAWN, C.GRASS, C.PAVED, C.PLAZA, C.PARKING, C.SERVICE, C.BUILDING, C.CITY, C.DIRT, C.PATH, C.PLAYGROUND, C.LOT_PAINT];
  gone(g, C1, 6.4); lay(g, C1, C.DIRT, C.DIRT, ALL); group(g, 'sp:corner3600', -1190, -3032, 'chunk', corner);
  gone(g, C2, 5.8); lay(g, C2, C.DIRT, C.DIRT, ALL); group(g, 'sp:lot3347', -1130, -2555, 220, idle);
  // 1114 W Grace: the three houses of the sisters behind their wall came down from April 2026. The ball club wants to park cars there and still needs a yes from the city.
  gone(g, C3, 7, false); lay(g, C3, C.DIRT, C.DIRT, ALL.filter((c) => c !== C.LAWN && c !== C.GRASS)); group(g, 'sp:grace1114', -612, -3520, 260, (k) => { filled(k, GRACE, 0x66523a); const p = k.at(-612, -3530); heap(p, -6, 30, 2.2, true); heap(p, 4, -20, 1.8); heap(p, -10, -34, 1.5, true); });
  // 736 W Addison: torn down in summer 2026, more room for the cars next to it.
  gone(g, C4, 3.4); lay(g, C4, C.PARKING, C.PARKING, ALL);
  // Two houses torn down in February and March 2026, no permit for new ones yet: 3621 N Greenview, 1939 W Patterson.
  for (const [i, x0, z0, x1, z1, y] of [[0, -1352.5, -3081.5, -1331.5, -3070.5, 7.4], [1, -2307.4, -3073.8, -2298.4, -3057.8, 6.3]]) { const r: XZ[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; gone(g, r, y - 1, false); lay(g, r, C.DIRT, C.DIRT, ALL); group(g, `sp:bare${i}`, (x0 + x1) / 2, (z0 + z1) / 2, 200, (k) => { k.cast = 0; filled(k, [[x0 + 0.6, z0 + 0.6, x1 - 0.6, z1 - 0.6]], 0x66523a); heap(k.at((x0 + x1) / 2, (z0 + z1) / 2), 2, 1, 1.3, true); }); }
}
