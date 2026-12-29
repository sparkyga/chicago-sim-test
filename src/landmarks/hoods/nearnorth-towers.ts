import { M } from '../../game/art';
import { mine } from '../exteriors/facade';
import { write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { B, block, parts, sheet, strip, whole, walkIn } from './nearnorth-kit';
import { chainFence, mural } from './parts';

/** Towers of glass built since 2020, the teen center on Orleans Street, and lots that wait for the next ones. */
const FRAME = 0x24272a;

/** 920 N Wells, Hartshorne Plunkard, 2023: 21 floors of pale blue glass, a black ledge after every third floor, dark balconies at the corners that change sides with every ledge. */
export function wells920(k: Kit) {
  const ring: XZ[] = [[1260.9, 2265.5], [1262.3, 2319.5], [1267.9, 2319.4], [1269.4, 2324.1], [1290.4, 2323.4], [1289.1, 2272.1], [1285.4, 2257.7], [1266.6, 2257.9], [1266.3, 2265.4]], F0 = 5.4, fh = 3.1, N = 21, H = F0 + fh * (N - 1) + 1.2, G = 0x6b8796;
  const { p } = whole(k, { ring, y: 5.25, h: H, wall: G, coping: FRAME, parapet: 1.2, roof: 0xb9bbb8 }, (S, l, i, p) => {
    const L = l / 2, n = Math.max(1, Math.round(l / 1.55)), w = l / n, end = i === 6 || i === 1 || i === 8;
    sheet(S, -L, L, F0, H, G, M.GLASS); sheet(S, -L, L, -1, F0, 0x3b444a, 0);
    if (l > 5) { const m = Math.max(1, Math.round((l - 0.8) / 7)); parts(-L + 0.4, L - 0.4, m).forEach((z, j) => walkIn(S, p, z - (l - 0.8) / m / 2 + 0.15, z + (l - 0.8) / m / 2 - 0.15, F0 - 0.9, (['office', 'cafe', 'gym'] as const)[(j + i) % 3], j + i, { bar: 0x7f898e, door: j === m >> 1 && l > 12, slab: 0x3a3f43 })); }
    for (let f = 0; f < N - 1; f++) {
      const v = F0 + fh * f; sheet(S, -L, L, v - 0.1, v + 0.5, 0x4d616c, 0, 0.012);
      if (l > 3) for (let j = 0; j < n; j += 2) if (rnd(f * 17 + j * 3.1 + i) < 0.34) sheet(S, -L + w * j + 0.05, -L + w * Math.min(n, j + 2) - 0.05, v + 0.45, v + fh, 0x6f8a99, M.WINDOW, 0.012);
      if (end && l > 3 && Math.floor(f / 3) % 2 === (i === 6 ? 1 : 0)) { const m = Math.min(l, 9), z = i === 1 ? 0 : i === 6 ? L - m / 2 : 0; sheet(S, z - m / 2, z + m / 2, v + 0.2, v + fh, 0x2a3035, 0, 0.02); S.box(0.7, v + 0.05, z, 1.4, 0.2, m, FRAME, 0); sheet(S, z - m / 2, z + m / 2, v + 0.15, v + 1.15, 0x8ea3ac, M.GLASS, 1.38); }
    }
    for (let j = 0; j <= n; j++) sheet(S, -L + w * j - 0.03, -L + w * j + 0.03, F0, H - 0.2, 0x56666f, 0, 0.03);
    for (let f = 0; f < N; f += 3) S.box(0.25, F0 + fh * f, 0, 0.8, 0.8, l + 0.8, FRAME, M.GLOSS, 'k');
    S.box(0.3, H - 0.1, 0, 0.7, 0.5, l + 0.7, FRAME, M.GLOSS);
  });
  // The machine house that ends the roof in a second step, and glass around the deck.
  block(p, [[1268, 2282], [1268.8, 2312], [1282, 2311.6], [1281.4, 2281.6]], H - 1.5, H + 4.6, 0xa8aaa8, (S, l) => { sheet(S, -l / 2, l / 2, H - 1.5, H + 4.6, 0x3a4248, 0); for (const z of parts(-l / 2, l / 2, Math.round(l / 1.2))) sheet(S, z - 0.05, z + 0.05, H, H + 4.6, 0x59646b, 0, 0.03); });
}

/** Foundry, 1475 N Kingsbury, FitzGerald, 2023: under the tower of pale glass a foot of rust-brown brick and metal with rows of upright windows over a floor of shops. */
const FOOT: XZ[] = [[-137.6, 1320.2], [-107, 1369.5], [-102.6, 1371.9], [-79.1, 1357], [-112.5, 1303.9], [-133.3, 1313.5]];
export function foundry(k: Kit) {
  const p = k.at(-108, 1338, 0, 4.45), BR = 0x55453e, H = 16.4, c = mine(p, FOOT), wide = FOOT.map((q): XZ => [-108 + (q[0] + 108) * 1.018, 1338 + (q[1] - 1338) * 1.018]);
  block(p, wide, -0.5, H, 0x9d9a92, (S, l, i) => {
    const L = l / 2, n = Math.max(1, Math.round(l / 4.6)), w = l / n; sheet(S, -L, L, 4.6, H, BR, B); sheet(S, -L, L, -0.5, 4.6, 0x3a302c, B); if (l < 6) return;
    for (const [j, z] of parts(-L, L, n).entries()) { walkIn(S, p, z - w / 2 + 0.4, z + w / 2 - 0.4, 4, (['cafe', 'gym', 'clothes', 'office', 'art'] as const)[(j + i) % 5], j + i, { bar: 0xa58c7c, door: j % 4 === 1, slab: 0x6a564c }); for (let f = 0; f < 4; f++) for (const s of [-1, 0, 1]) { const v = 5.1 + f * 2.85; sheet(S, z + s * w * 0.31 - 0.5, z + s * w * 0.31 + 0.5, v, v + 2, f < 3 ? 0x2c2a2b : 0x40505a, f < 3 ? 0 : M.GLASS, 0.03); } S.box(0.06, (H + 4.6) / 2, z - w / 2, 0.2, H - 4.6, 0.3, 0x6a564c, B, 'kb'); }
    for (const v of [4.6, H - 0.1]) S.box(0.1, v, 0, 0.3, 0.4, l + 0.3, 0x3a302c, 0); S.box(0.6, 4.15, 0, 1.2, 0.14, l * 0.6, 0x2a2422, 0);
  });
  // White ribs all the way up the glass.
  c.forEach((q, i) => { const e = c[(i + 1) % c.length], l = Math.hypot(e[0] - q[0], e[1] - q[1]); if (l < 8) return; p.frame((q[0] + e[0]) / 2, 0, (q[1] + e[1]) / 2, Math.atan2(-(e[0] - q[0]), -(e[1] - q[1]))); for (const z of parts(-l / 2, l / 2, Math.round(l / 3.3))) p.draw.box(0.45, (H + 86.5) / 2, z - 1.6, 0.35, 86.5 - H, 0.14, 0xd5dbdd, 0, 'kb'); for (const y of [H + 0.2, 34, 51.5, 69, 86.4]) p.draw.box(0.4, y, 0, 0.35, 0.3, l, 0xc2cacd, 0); }); p.frame();
}

/** Orleans Teen Center, 1065 N Orleans, a parish school made over in 2025: a closed wall of buff brick, a long purple ledge, three tall windows and a door in purple frames, a painted wall beside them. */
export function teen(k: Kit) {
  const PUR = 0x7a3fa0, BUFF = 0xcdb98f, T = 9.95;
  { const p = k.wall(1058.48, 2003.01, 1059.11, 2020.08), S = p.draw, L = 8.54; S.box(0.08, T / 2 - 0.4, 0, 0.24, T + 0.8, L * 2, BUFF, B, 'b'); for (let i = 0; i < 9; i++) strip(S, -L + 0.9, 1.6 + i * 0.85, 0.8, 0.36, 1, { frame: 0x5a4a66, glass: 0xc9c08a, lit: 0.9, seed: i, x: 0.2 });
    S.box(0.62, 3.35, 0.4, 1.1, 0.24, L * 2 - 1.4, PUR, 0); p.board(9.4, 0.95, (c, w, h) => { write(c, 'ORLEANS TEEN CENTER', w / 2, h * 0.5, w * 0.98, h * 0.8, '#54307a', { weight: 700 }); }, 0.62, 4, 1.2, { px: 48, key: 'teen', cut: true }); }
  { const p = k.wall(1057.89, 2020.22, 1058, 2025.41), S = p.draw; S.box(0.05, T / 2, 0, 0.2, T, 5.3, 0x3a3540, 0, 'b'); for (const z of parts(-2.5, 2.5, 3)) { sheet(S, z - 0.78, z + 0.78, 0.1, T - 0.4, PUR, 0, 0.17); strip(S, z, 3.5, 1.3, 5.5, 1, { frame: PUR, glass: 0x6a5f86, lit: 0.8, seed: z, x: 0.17, rail: 0.45 }); strip(S, z, 0.15, 1.3, 2.7, z === 0 ? 2 : 1, { frame: PUR, glass: 0x4a4458, lit: 0.8, seed: z + 1, x: 0.17 }); } S.box(0.8, 3.1, 0, 1.4, 0.24, 5.6, PUR, 0); }
  { const p = k.wall(1058.91, 2025.41, 1059.29, 2052.03); mural(p, { seed: 0, w: 5.4, h: 7.8, y: 4.3, z: 10.4 }); }
}

/** A lot behind a fence with green cloth: bare ground, heaps of earth and broken brick, a box for the office. `gate` is where trucks go in. */
export function lot(k: Kit, ring: XZ[], y: number, gate: XZ, o: { ground?: boolean; heaps?: number; seed?: number; office?: boolean } = {}) {
  const n = ring.length, cx = ring.reduce((s, q) => s + q[0], 0) / n, cz = ring.reduce((s, q) => s + q[1], 0) / n, p = k.at(cx, cz, 0, y), D = p.draw, r = mine(p, ring), seed = o.seed ?? 1, G = 0x2f5a40, half = Math.max(...r.map((q) => q[0]));
  if (o.ground) for (let i = 1; i + 1 < n; i++) D.tri([r[0][0], 0.06, r[0][1]], [r[i][0], 0.06, r[i][1]], [r[i + 1][0], 0.06, r[i + 1][1]], 0xb39a7c);
  for (let i = 0; i < (o.heaps ?? 4); i++) { const a = i * 2.4 + seed, d = 5 + i * 2.3, x = Math.cos(a) * Math.min(d, half * 0.4), z = Math.sin(a) * d * 0.7, h = 0.9 + rnd(i + seed) * 1.1; D.ball(x, 0, z, 2 + h, h, 1.6 + h, 7, i % 2 ? 0x9a6f5c : 0xa98f70, i % 2 ? M.ROCK : 0); p.post(x, z, 1.4 + h * 0.5, -0.1, h * 0.8); }
  if (o.office !== false) { const x = (r[0][0] + r[n - 1][0]) / 2 * 0.62, z = (r[0][1] + r[n - 1][1]) / 2 * 0.62; p.frame(x, 0, z, 0.1); D.box(0, 1.5, 0, 2.6, 2.6, 8, 0xe6e4dc, 0); for (const u of [-2.4, 0.2]) { D.box(1.32, 1.8, u, 0.05, 0.9, 1.2, 0x3b4a53, M.GLASS); } D.box(1.32, 1.3, 2.6, 0.06, 2, 0.95, 0x8a8f92, 0); p.bump(-1.3, 1.3, -4, 4, 0, 2.8); p.frame(); }
  // The fence last: every place of its own turns the drawing frame.
  chainFence(k, [...ring, ring[0]], { h: 2, gates: [gate], color: 0x8f9799 });
  ring.forEach((a, i) => { const b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 6)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (Math.hypot(x - gate[0], z - gate[1]) < 5.5 || rnd(i * 7 + j + seed) < 0.1) continue; const q = k.at(x, z, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); for (const s of [0.05, -0.05]) q.draw.quad([s, 0.12, s > 0 ? 2.9 : -2.9], [s, 0.12, s > 0 ? -2.9 : 2.9], [s, 1.85, s > 0 ? -2.9 : 2.9], [s, 1.85, s > 0 ? 2.9 : -2.9], G, 0); } });
}

