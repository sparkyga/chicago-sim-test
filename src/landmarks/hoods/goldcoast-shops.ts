import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { curtain, mine, volume, win } from '../exteriors/facade';
import { SANS, SERIF, awning, blade, clear, clearWall, group, quarter, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';
import { inside, type Inside } from './northcenter-shops';
import { clark1165, clark1201, sandburgPool } from './goldcoast-clark';
import { bay } from './oldtown-fronts';
import { ironFence } from './parts';

/** The shopping and going-out streets of the Gold Coast at street level: Rush, Oak, Division and State Street. Who is behind which door is from the city's list of business licences
 *  and its permits for signs, read in December 2026; plain letters, no trade marks. A shop that is in neither list has no name. Upper floors stay with the pages, only the three
 *  houses around Mariano Park that everybody knows are drawn whole. */
type Wall = [ax: number, az: number, bx: number, bz: number];
/** One shop from the reader's left to the right: its name, its share of the wall, what stands behind the glass, colours of front, frames and letters, awnings, where the door is, a sign across the sidewalk. */
export interface Shop { n?: string; w?: number; k?: Inside; c?: number; g?: number; fg?: string; aw?: number; aw2?: number; d?: 'l' | 'm' | 'r' | 'n'; f?: string; bl?: string; sz?: number }
export interface Row { at: Wall; top?: number; /** Metres out from the wall, where piers stand before it. */ x?: number; shops: Shop[] }
const CUT = M.CONCRETE, INK = 0x1d1f20, css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const STONE = 0xcfc9bb, WHITE = 0xe4e1d8, COAL = 0x26282a, BLACK = 0x1b1c1e, MOSS = 0x2c423a, TAN = 0xb9a888, dark = '#26231f', pale = '#f2ede0';

/** A shop front between z = a (left) and b (right) up to `top`: a plain board for the name, glass with the shop behind it, a door with a light over it. */
export function shop(p: Place, a: number, b: number, top: number, s: Shop, seed: number) {
  const S = p.draw, { k = 'clothes', c = COAL, g = INK, fg = pale, d = 'm', sz = 0.46 } = s, w = a - b, m = (a + b) / 2, board = 0.8, H = top - board, pier = Math.min(0.34, w * 0.06), low = 0.32, D = 1.05;
  S.box(0.02, top / 2 - 0.3, m, 0.04, top + 0.6, w, c, 0, 'kb'); for (const e of [a - pier / 2, b + pier / 2]) S.box(0.11, H / 2 - 0.3, e, 0.22, H + 0.6, pier, c, 0, 'kb');
  S.box(0.12, top - board / 2, m, 0.24, board, w, c, 0, 'k'); S.box(0.16, top + 0.04, m, 0.36, 0.1, w, g, 0, 'k');
  if (s.n) words(p, s.n, 0.255, top - board / 2, m, Math.min(w - 0.4, s.n.length * 0.34 + 0.5), sz, fg, css(c), { font: s.f ?? SANS });
  const z = d === 'l' ? a - pier - 0.1 - D / 2 : d === 'r' ? b + pier + 0.1 + D / 2 : m, L: [number, number][] = d === 'n' ? [[a - pier, b + pier]] : [[a - pier, z + D / 2 + 0.06], [z - D / 2 - 0.06, b + pier]];
  L.forEach(([u, v], i) => {
    const l = u - v; if (l < 0.5) { if (l > 0) S.box(0.08, H / 2, (u + v) / 2, 0.12, H, l, c, 0, 'kb'); return; } const n = Math.max(1, Math.round(l / 1.8));
    inside(p, k === 'blinds' && (i + seed) % 2 ? (seed % 3 ? 'plants' : 'art') : k, 0.075, low, H, v, u, seed + i); S.box(0.1, low / 2 - 0.3, (u + v) / 2, 0.14, low + 0.6, l, c, 0, 'kb');
    for (let j = 0; j <= n; j++) S.box(0.11, (low + H) / 2, v + (l * j) / n, 0.07, H - low, j % n ? 0.05 : 0.08, g, 0, 'ktb'); S.box(0.11, H - 0.03, (u + v) / 2, 0.07, 0.07, l, g, 0, 'k');
  });
  if (d !== 'n') { S.box(0.07, H / 2, z, 0.08, H, D + 0.12, g, 0, 'kb'); S.box(0.12, 1.3, z, 0.02, 1.9, D - 0.26, 0x55503f, M.WINDOW, 'k'); S.box(0.12, (2.4 + H) / 2, z, 0.02, H - 2.55, D - 0.1, 0x55503f, M.WINDOW, 'k'); S.box(0.17, 1.15, z - 0.32, 0.05, 0.5, 0.04, 0xb9b3a4, M.GLOSS, 'k'); }
  if (s.aw !== undefined) awning(p, m, w - pier * 2, H - 0.62, 1.0, s.aw, s.aw2);
  if (s.bl) blade(p, s.bl, { z: a - 0.5, y: top + 0.5, h: s.bl.length * 0.4 + 0.3, d: 0.75, body: c, css: css(c), color: fg });
}
/** All shops of one mapped wall. */
export const row = (o: Row) => (k: Kit) => {
  const [ax, az, bx, bz] = o.at, p = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az), sum = o.shops.reduce((s, q) => s + (q.w ?? 1), 0); p.frame(0.06 + (o.x ?? 0)); let a = l / 2;
  o.shops.forEach((q, i) => { const b = a - (l * (q.w ?? 1)) / sum; shop(p, a, b, o.top ?? 4.2, q, Math.round(Math.abs(ax * 3 + az)) % 90 + i * 3); a = b; }); p.frame();
};
/** The drawing frame at an edge from a to b, as the reader stands before it: +x points at the reader. Points in the frame of the place. */
const edge = (p: Place, a: XZ, b: XZ, f: (l: number) => void) => { p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); f(Math.hypot(b[0] - a[0], b[1] - a[1])); p.frame(); };

/** Gibsons, 1028 N Rush: two floors of brown brick with a cut corner, green cloths over the windows upstairs, a glazed porch under a roof of green metal around the corner, a dark board with the name above it. */
function gibsons(k: Kit) {
  const BR = 0x75604f, GR = 0x6f9080, DK = 0x25332c, A: XZ = [1806.17, 2059.38], B: XZ = [1823.75, 2059.09], C: XZ = [1827.97, 2061.32], E: XZ = [1833.05, 2074.48], p = k.at(1823.75, 2059.09, 0), S = p.draw, [a, b, c, e] = mine(p, [A, B, C, E]);
  // The wall itself with its windows upstairs, none behind the board.
  for (const [u, v] of [[b, a], [c, b], [e, c]] as [XZ, XZ][]) edge(p, u, v, (l) => {
    S.box(0.09, 4.35, 0, 0.2, 9.7, l, BR, M.BRICK, 'kb'); S.box(0.11, 6.8, 0, 0.24, 4.8, l + 0.2, BR, M.BRICK, 'k'); S.box(0.16, 9.2, 0, 0.42, 0.24, l + 0.3, 0x5b4a3e, CUT, 'k'); const n = Math.max(1, Math.round(l / 4.6));
    for (let i = 0; i < n; i++) { if (u === e && i === n - 1) continue; const z = l / 2 - (l * (i + 0.5)) / n; win(S, 0.23, 5.6, z, 2.0, 1.45, { cols: 3, rows: 1, frame: DK, trim: 0x9a8a74, lit: i % 2 === 0 }); awning(p, z, 2.3, 6.75, 0.85, 0x2c463c); }
  });
  // The porch: panes between posts on a low wall, 3 m out, and its roof up to the wall.
  const G: XZ = [c[0] + (e[0] - c[0]) * 0.42, c[1] + (e[1] - c[1]) * 0.42], a2: XZ = [a[0] + 0.2, a[1] - 3], b2: XZ = [b[0] + 0.8, b[1] - 3], c2: XZ = [c[0] + 2.5, c[1] - 1.7], g2: XZ = [G[0] + 2.8, G[1] - 1.1];
  for (const [i, [u, v, x, y]] of ([[g2, c2, G, c], [c2, b2, c, b], [b2, a2, b, a]] as XZ[][]).entries()) {
    edge(p, u, v, (l) => { const n = Math.max(1, Math.round(l / 2.2)); S.box(0, 0.2, 0, 0.16, 1.2, l, DK, M.BOARDS, 'b'); S.box(0.02, 2.95, 0, 0.24, 0.34, l + 0.1, DK); inside(p, 'cafe', 0.02, 0.8, 2.8, -l / 2, l / 2, 40 + i); for (let j = 0; j <= n; j++) S.box(0.03, 1.8, -l / 2 + (l * j) / n, 0.16, 2.1, 0.13, DK, 0, 'tb'); });
    const o = (q: XZ, h: number, t = 0): number[] => [q[0] + (q[0] - (q === u || q === v ? (q === u ? x : y)[0] : q[0])) * t, h, q[1] + (q[1] - (q === u || q === v ? (q === u ? x : y)[1] : q[1])) * t]; S.quad(o(u, 3.05, 0.12), o(v, 3.05, 0.12), o(y, 4.7), o(x, 4.7), GR, M.CORRUGATED, true);
  }
  for (const [u, v] of [[g2, G], [a, a2]] as XZ[][]) { S.quad([u[0], -0.3, u[1]], [v[0], -0.3, v[1]], [v[0], 4.7, v[1]], [u[0], 3.05, u[1]], DK, M.BOARDS, true); } S.quad([a2[0], 3.05, a2[1]], [a2[0], 3.05, a2[1]], [a[0], 3.05, a[1]], [a[0], 4.7, a[1]], DK, M.BOARDS, true);
  p.block([a, a2, b2, c2, g2, G, c, b], -0.3, 3.1);
  // The way in from Rush Street under a cloth of its own, tall panes to its left; the sign over both.
  const N: XZ = [0.13, -0.05], out = (q: XZ): XZ => [q[0] + N[0], q[1] + N[1]]; // before the brick
  edge(p, out(e), out(c), (l) => {
    const z = 0.6; S.box(0.1, 1.2, z, 0.1, 2.5, 1.9, INK, 0, 'kb'); S.box(0.16, 1.25, z, 0.03, 1.95, 1.5, 0x5a4a34, M.WINDOW, 'k'); awning(p, z, 3.2, 3.0, 2.6, 0x2c463c); words(p, 'GIBSONS', 2.63, 2.87, z, 1.9, 0.22, '#efe8d2', '#23483a', { font: SERIF });
    inside(p, 'cafe', 0.1, 0.9, 3.0, z + 2.0, l / 2 - 0.4, 45); S.box(0.13, 0.85, (z + 2 + l / 2 - 0.4) / 2, 0.1, 0.1, l / 2 - 2.4 - z, DK, 0, 'k');
    S.box(0.36, 6.6, -l / 2 + 2.7, 0.27, 3.2, 4.4, BLACK); p.board(4.2, 3.0, (x, w, h) => { x.fillStyle = '#17181a'; x.fillRect(0, 0, w, h); for (const [t, y, a, b] of [['BAR', 0.17, 0.3, 0.13], ['GIBSONS', 0.48, 0.86, 0.24], ['STEAKS AND FISH', 0.82, 0.8, 0.12]] as const) write(x, t, w / 2, h * y, w * a, h * b, '#f1efe6', { font: SANS, weight: 700, lit: true }); }, 0.5, 6.6, -l / 2 + 2.7, { on: true, key: 'gc-gibsons' });
  });
}

/** 1043 N Rush, 2024: one tall floor of pale brick with three flat arches and a square bay, a terrace behind a rail of glass, a second floor set back with windows in strips. Carmine's is upstairs since January 2026. */
function carmines(k: Kit) {
  const BR = 0xd3cabb, A: XZ = [1824.4, 1991.2], B: XZ = [1831.95, 2012.9], R: XZ[] = [A, B, [1852.4, 2012.6], [1851.9, 1990.3]], p = k.wall(...A, ...B), r = mine(p, R), L = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2, S = p.draw, H = 6.2; p.frame();
  volume(p, r, -0.5, H, BR, M.BRICK, { roof: 0x9b958a, parapet: 0.3 });
  const T: XZ[] = [[-4.6, L - 0.2], [-4.6, -L + 0.2], [r[2][0] + 0.4, r[2][1] + 0.2], [r[3][0] + 0.4, r[3][1] - 0.2]]; volume(p, T, H - 0.3, 10.7, 0xcfc6b7, M.BRICK, { roof: 0xb3aea4 }); p.frame(-4.54); for (const z of [8.2, 3, -2.6, -8]) { S.box(0.02, 8.4, z, 0.04, 1.7, 4.1, INK, 0, 'k'); curtain(S, 0.05, 7.6, 9.2, z - 2, z + 2, 3, 1, { glass: 0x4a5a60, bar: INK, lit: 0.5 }); S.box(0.5, 9.45, z, 1.1, 0.1, 4.5, 0x3a3d40); }
  // The street: piers, arches, black glass behind them.
  p.frame(0.03); S.box(0.06, H - 0.12, 0, 0.3, 0.24, L * 2, 0xe0d9cb, CUT, 'k'); S.box(0.03, 5.25, 0, 0.12, 0.12, L * 2, 0xc3b9a8, M.BRICK, 'k');
  const bays: [number, number, Shop][] = [[L - 0.5, L - 6.4, { n: 'ON', k: 'clothes' }], [L - 7.2, L - 13, { k: 'clothes' }], [L - 13.8, L - 19.6, { k: 'clothes' }]];
  bays.forEach(([a, b, s], i) => { const m = (a + b) / 2, w = a - b, N = 8, y = 3.5, h = 1.15, q = (t: number) => [0.03, y + h * Math.sin((Math.PI * t) / N), m + (w / 2) * Math.cos((Math.PI * t) / N)]; shop(p, a, b, y, { ...s, c: BLACK }, 60 + i * 3); for (let t = 0; t < N; t++) S.quad([0.03, y, m], [0.03, y, m], q(t + 1), q(t), 0x3a464c, M.WINDOW); for (const e of [-1, 0, 1]) S.box(0.06, y + h * 0.45, m + (e * w) / 4, 0.06, h * (e ? 0.86 : 1), 0.06, INK, 0, 'k'); for (let t = 0; t < N; t++) S.beam(q(t), q(t + 1), 0.24, 0xc3b9a8, M.BRICK); });
  { const a = L - 20.3, b = -L + 0.35; shop(p, a, b, 4.8, { n: "CARMINE'S", k: 'cafe', c: BLACK, fg: '#e9d7ae', f: SERIF, d: 'm' }, 70); }
  // The rail of the terrace.
  p.frame(-0.25); S.box(0, H + 0.45, 0, 0.03, 0.9, L * 2 - 0.4, 0x9fb4ba, M.GLASS); S.box(0, H + 0.93, 0, 0.06, 0.06, L * 2 - 0.4, INK); for (let i = 0; i <= 10; i++) S.box(0, H + 0.45, -L + 0.2 + ((L * 2 - 0.4) * i) / 10, 0.06, 0.95, 0.05, INK, 0, 'tb'); p.frame(); p.fence(-0.25, -L, -0.25, L, H - 0.3, H + 1);
  for (const [z, h] of [[8.5, 0.8], [4, 1.0], [-0.6, 0.7], [-5.4, 0.95], [-9, 0.8]]) { S.box(-1.0, H, z, 0.6, 0.6, 1.4, 0x4a4b4a, 0, 'b'); S.ball(-1.0, H + 0.3 + h / 2, z, 0.5, h / 2 + 0.1, 0.8, 7, 0x5f7f48, M.FOLIAGE); }
}

/** The Bellevue, 1031 N Rush at Bellevue Place, made over in 2023: two floors of pale plaster over smooth stone, yellow cloths over both, a balcony, a black sign that stands upright, a low black roof over the door. */
function bellevue(k: Kit) {
  const P0 = 0xd9d3c6, Y = 0xd99a2e, W: XZ[] = [[1832.14, 2013.14], [1837.8, 2030.1], [1841.58, 2035], [1853.46, 2034.79]];
  W.slice(0, 3).forEach((a, i) => {
    const b = W[i + 1], p = k.wall(...a, ...b), L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, S = p.draw; p.frame(0.06); S.box(-0.05, 8.1, 0, 0.3, 7.9, L * 2 + 0.1, P0, CUT, 'kb'); S.box(-0.02, 1.9, 0, 0.3, 4.8, L * 2 + 0.1, 0xc9c1b0, M.STONE, 'kb'); S.box(0.16, 4.35, 0, 0.44, 0.3, L * 2 + 0.2, P0, CUT, 'k'); S.box(0.28, 11.85, 0, 0.75, 0.4, L * 2 + 0.4, 0xb7ae9d, CUT, 'k'); S.box(0.18, 11.45, 0, 0.5, 0.4, L * 2 + 0.2, 0xc6beae, CUT, 'k'); p.frame(0.2);
    const n = i === 1 ? 1 : i ? 3 : 4, a0 = i ? L - 0.3 : L - 4.6, u = (a0 + L - 0.3) / n; for (let j = 0; j < n; j++) { const z = a0 - u * (j + 0.5), w = u - 0.7; inside(p, 'cafe', 0.03, 0.75, 3.5, z - w / 2, z + w / 2, 75 + i * 4 + j); for (let t = 0; t <= 3; t++) S.box(0.06, 2.12, z - w / 2 + (w * t) / 3, 0.07, 2.8, 0.07, INK, 0, 'ktb'); S.box(0.06, 3.5, z, 0.07, 0.09, w, INK, 0, 'k'); if (i !== 1) awning(p, z, w + 0.3, 2.9, 1.5, Y); win(S, 0, 5.3, z, w, 2.6, { cols: 4, rows: 1, frame: INK, sill: false, lit: j % 2 === 0 }); if (i !== 1) awning(p, z, w + 0.3, 7.5, 0.8, Y); }
    if (i === 1) return; S.box(0.35, 4.95, (a0 - L + 0.3) / 2, 0.9, 0.14, a0 + L - 0.4, P0, CUT, 'k'); for (let j = 0, m = Math.round((a0 + L) / 0.24); j <= m; j++) S.box(0.75, 5.5, -L + 0.4 + ((a0 + L - 0.5) * j) / m, 0.03, 0.95, 0.03, INK, 0, 'tbk'); S.box(0.75, 5.98, (a0 - L + 0.3) / 2, 0.06, 0.06, a0 + L - 0.4, INK);
    if (i) return; const d = L - 2.4; S.box(0.06, 1.25, d, 0.1, 2.6, 1.9, INK, 0, 'kb'); S.box(0.12, 1.3, d, 0.03, 2.0, 1.5, 0x5a4a34, M.WINDOW, 'k'); p.frame(); for (let t = 0; t < 6; t++) { const y = (e: number) => 3.1 + 0.75 * Math.sin((Math.PI * e) / 6), z = (e: number) => d + 1.9 - (3.8 * e) / 6; p.thin.quad([0.2, y(t), z(t)], [2.4, y(t) - 0.2, z(t)], [2.4, y(t + 1) - 0.2, z(t + 1)], [0.2, y(t + 1), z(t + 1)], BLACK, M.FABRIC); }
    blade(p, 'BELLEVUE', { z: L - 0.7, y: 5.2, h: 4.6, d: 0.95, gap: 0.5, body: BLACK, css: '#1b1c1e', color: '#f2ede0' });
  });
}
/** 1045 N Rush: a flat front of grey stone, one great window of dark squares over a glass door. */
function proof(k: Kit) { const p = k.wall(1819.07, 1976.39, 1824.16, 1990.95), S = p.draw, L = 7.71, C = 0x7f8487; p.frame(0.06); S.box(0, 4, 0, 0.1, 9.2, L * 2, C, CUT, 'kb'); S.box(0.08, 8.5, 0, 0.3, 0.3, L * 2 + 0.1, 0x6b7073, CUT, 'k'); curtain(S, 0.08, 4.1, 7.8, -3.9, 5.1, 6, 4, { glass: 0x3f6460, bar: 0x2a2d30, lit: 0.35 }); shop(p, 5.4, -4.2, 3.6, { n: 'PROOF', k: 'blinds', c: 0x3a3d40, d: 'm' }, 81); words(p, '1045', 0.07, 2.2, -5.9, 0.9, 0.3, '#e9e6dc', css(C)); }

const BR = { c: BLACK, k: 'cafe' as const };
/** Rush Street from Cedar Street to Walton Street. */
const RUSH: Row[] = [
  { at: [1816.72, 1969.38, 1819.07, 1976.39], shops: [{ k: 'blinds', c: 0x5b4038 }] },
  { at: [1847.5, 2058.67, 1856.4, 2082.86], x: 0.42, shops: [{ n: 'TAVERN ON RUSH', w: 14, k: 'cafe', c: 0x3b3e42, f: SERIF, aw: 0x6a2f2b }, { w: 6, k: 'cafe', c: 0x3b3e42 }, { w: 5, k: 'blinds', c: 0x3b3e42 }] },
  { at: [1856.4, 2082.86, 1862.4, 2099.32], shops: [{ n: 'ALICE + OLIVIA', w: 9, c: WHITE, fg: dark, k: 'clothes' }, { n: "DIMITRA'S BRIDAL", w: 8, c: WHITE, fg: dark, f: SERIF }] },
  { at: [1862.4, 2099.32, 1865.43, 2107.97], shops: [{ n: "ARC'TERYX", c: BLACK, k: 'clothes' }] },
  { at: [1865.43, 2107.97, 1868.23, 2115.92], shops: [{ n: 'VUORI', c: STONE, fg: dark, k: 'clothes' }] },
  { at: [1868.23, 2115.92, 1870.28, 2121.8], shops: [{ n: 'PRADA', c: WHITE, fg: dark, d: 'n' }] },
  { at: [1846.33, 2110.99, 1833.89, 2076.75], x: 0.14, shops: [{ n: 'SKIMS', w: 10, c: TAN, fg: dark, k: 'clothes' }, { w: 6, k: 'blinds', c: 0x5b544c }, { n: "HUGO'S FROG BAR", w: 14, k: 'cafe', c: MOSS, f: SERIF, aw: 0x2c463c, bl: "HUGO'S" }] },
  { at: [1880.55, 2150.79, 1891.06, 2179.98], shops: [{ n: 'ARMANI', w: 13, c: 0xd2ccbe, fg: dark }, { w: 9, c: 0xd2ccbe }, { n: 'HERMÈS', w: 9, c: 0xd2ccbe, fg: dark, f: SERIF, k: 'art' }] },
  { at: [1892.31, 2183.02, 1894.83, 2190.31], shops: [{ n: 'SUITSUPPLY', c: COAL }] },
  { at: [1894.83, 2190.31, 1897.39, 2198.12], shops: [{ n: 'CELINE', c: 0xd8d4c8, fg: dark }] },
  { at: [1897.39, 2198.12, 1903.21, 2214.21], shops: [{ n: 'BRUNELLO CUCINELLI', w: 8, c: STONE, fg: dark, f: SERIF }, { n: 'DIOR', w: 9, c: WHITE, fg: dark, f: SERIF }] },
  { at: [1872.97, 2185.77, 1862.09, 2153.26], shops: [{ n: 'BALENCIAGA', w: 11, c: 0x3d3e40, aw: 0x2a2b2d }, { n: 'MONTBLANC', w: 9, c: BLACK, f: SERIF, k: 'art' }, { n: 'CARTIER', w: 12, c: 0x4f2b2e, f: SERIF, k: 'art' }] },
  { at: [1877.03, 2198.15, 1872.97, 2185.77], shops: [{ w: 1, c: STONE, k: 'art' }, { w: 1, c: STONE, k: 'clothes' }] },
  { at: [1879.89, 2206.62, 1877.03, 2198.15], shops: [{ n: 'META LAB', c: WHITE, fg: dark, k: 'art' }] },
  { at: [1882.93, 2215.67, 1879.89, 2206.62], shops: [{ n: 'LULULEMON', c: WHITE, fg: dark }] },
  { at: [1910.85, 2235.97, 1933.51, 2300.67], shops: [{ n: 'ARITZIA', w: 20, c: STONE, fg: dark, sz: 0.55 }, { w: 10, c: STONE, k: 'art' }, { n: 'PARKING', w: 12, c: 0x5b544c, k: 'blinds' }, { w: 10, c: STONE, k: 'plants', d: 'n' }, { n: 'COZEY', w: 9, c: 0xd9d5ca, fg: dark, k: 'art' }, { n: 'MEJURI', w: 7.5, c: 0xd9d5ca, fg: dark, k: 'art' }] },
  { at: [1902.24, 2268.75, 1889.35, 2236.15], shops: [{ w: 8, c: STONE, k: 'plants' }, { n: 'WATCHES', w: 11, c: 0x2c3444, k: 'art' }, { n: 'SAINT LAURENT', w: 16, c: BLACK }] },
  { at: [1903.21, 2214.21, 1944.81, 2213.36], shops: [{ w: 8, c: WHITE, d: 'n' }, { w: 7, c: STONE, k: 'art' }, { w: 7, c: COAL }, { w: 7, c: STONE }, { w: 7, c: COAL }, { n: 'AMIRI', w: 6, c: BLACK }] },
];
/** Oak Street between State Street and Michigan Avenue. */
const OAK: Row[] = [
  { at: [1809.63, 2125.58, 1844.47, 2124.92], shops: [{ w: 9, c: 0x6a625a }, { w: 9, c: 0x6a625a, k: 'blinds' }, { w: 8, c: 0x6a625a }, { n: 'SKIMS', w: 9, c: TAN, fg: dark, d: 'r' }] },
  { at: [1879.77, 2123.95, 1888.94, 2123.72], shops: [{ n: 'PRADA', c: WHITE, fg: dark, k: 'art' }] },
  { at: [1901.67, 2123.33, 1910.75, 2123.18], shops: [{ n: 'BRILLIANT EARTH', c: 0x6f787d, k: 'art' }] },
  { at: [1910.75, 2123.18, 1938.7, 2122.79], x: 0.24, shops: [{ w: 5, c: 0xcbc4b2, k: 'art' }, { w: 4, c: 0xcbc4b2, k: 'blinds' }, { n: 'GOLDEN GOOSE', w: 9, c: 0xcbc4b2, fg: dark }, { w: 9, c: 0xcbc4b2 }] },
  { at: [1938.68, 2122.38, 1947.15, 2122.29], shops: [{ n: 'COS', c: 0xc3beb1, fg: dark }] },
  { at: [1947.15, 2122.29, 1954.99, 2122.39], shops: [{ n: 'ELEVENTY', c: 0x3a3632 }] },
  { at: [2011.22, 2121.06, 2030.55, 2120.48], shops: [{ n: 'CAROLINA HERRERA', w: 7, c: WHITE, fg: dark, f: SERIF }, { n: 'LUGANO', w: 6, c: BLACK, k: 'art' }, { w: 6, c: STONE }] },
  { at: [2030.55, 2120.48, 2041.64, 2120.23], shops: [{ n: 'ANNE FONTAINE', c: 0x3c3d3e, w: 6 }, { n: 'CHARLES IFERGAN', w: 5, c: 0x3c3d3e, k: 'blinds', f: SERIF }] },
  { at: [2041.64, 2120.23, 2047.83, 2120.24], shops: [{ c: STONE, k: 'art' }] },
  { at: [2047.83, 2120.24, 2053.88, 2120.14], shops: [{ n: 'GENEVA SEAL', c: STONE, fg: dark, f: SERIF, k: 'art' }] },
  { at: [2053.88, 2120.14, 2059.88, 2120.1], shops: [{ n: 'GRAFF', c: STONE, fg: dark, f: SERIF, k: 'art' }] },
  { at: [2059.88, 2120.1, 2066.08, 2120.01], shops: [{ c: TAN, k: 'rent' }] },
  { at: [2066.11, 2119.61, 2082.88, 2119.25], shops: [{ n: 'BURDEEN', c: 0xc4bcaa, fg: dark, f: SERIF, k: 'art', aw: 0x2c4a40 }, { c: 0xc4bcaa, k: 'art', aw: 0x2c4a40 }] },
  { at: [1853.42, 2149.13, 1834.85, 2150.49], shops: [{ n: 'CARTIER', w: 10, c: 0x4f2b2e, f: SERIF, k: 'art' }, { n: 'ARLA', w: 8, c: 0x3a3630, k: 'cafe' }] },
  { at: [1927.41, 2147.74, 1882.12, 2148.66], shops: [{ n: 'LAFAYETTE 148', w: 10, c: 0xd2ccbe, fg: dark }, { n: 'HERMÈS', w: 13, c: 0xd2ccbe, fg: dark, f: SERIF, k: 'art' }, { w: 9, c: 0xd2ccbe }, { n: 'ARMANI', w: 13, c: 0xd2ccbe, fg: dark }] },
  { at: [1934.02, 2147.68, 1927.41, 2147.74], shops: [{ n: 'BOTTEGA VENETA', c: 0x465444, d: 'r' }] },
  { at: [1940.61, 2150.92, 1934.1, 2151.07], shops: [{ n: 'WEDDING BANDS & CO', c: 0x8f8a80, fg: dark, k: 'art' }] },
  { at: [1947.69, 2150.92, 1940.61, 2150.92], shops: [{ n: 'TORY BURCH', c: 0xd8d4ca, fg: dark, aw: 0xa8694a }] },
  { at: [1958.08, 2150.73, 1947.69, 2150.92], shops: [{ n: 'VRAI', w: 5, c: 0x51423b, k: 'art' }, { n: 'LE LABO', w: 5, c: 0x51423b, k: 'shelves' }] },
  { at: [1972.26, 2146.7, 1965.04, 2146.99], shops: [{ n: 'HARRY WINSTON', c: 0xcac4b6, fg: dark, f: SERIF, k: 'art' }] },
  { at: [1992.14, 2146.97, 1976.45, 2147.29], shops: [{ n: 'MONCLER', w: 9, c: 0x33353a }, { n: 'LE COLONIAL', w: 6, c: 0x35463c, k: 'cafe', f: SERIF }] },
  { at: [2004.76, 2146.42, 1992.29, 2146.3], shops: [{ n: 'VAN CLEEF & ARPELS', w: 6, c: 0xd8d5cc, fg: dark, f: SERIF, k: 'art' }, { n: 'CHANEL', w: 7, c: BLACK }] },
  { at: [2022.14, 2148.47, 2015.51, 2148.64], shops: [{ c: 0xcdc3a8, k: 'blinds' }] },
  { at: [2030.02, 2145.4, 2022.14, 2145.53], shops: [{ c: 0x8a5a48, k: 'art' }] },
  { at: [2052.56, 2146.46, 2044.94, 2146.56], shops: [{ n: 'RAZNY JEWELERS', c: 0x2f3b45, k: 'art', f: SERIF }] },
  { at: [2060.05, 2144.88, 2053.19, 2144.97], shops: [{ n: 'A BATHING APE', c: 0x4a5236 }] },
];
/** Division Street from State Street to Clark Street, the corner at Clark and LaSalle, and State Street down to Elm. */
const DIVISION: Row[] = [
  { at: [1758.85, 1793.92, 1745.62, 1794.17], top: 4.15, shops: [{ n: 'BROWN BAG SEAFOOD', w: 7, c: 0x9b9384, fg: dark, k: 'cafe', d: 'l' }, { n: 'HIDEAWAY', w: 6, c: BLACK, k: 'cafe' }] },
  { at: [1745.62, 1794.17, 1732.42, 1794.09], top: 4.15, shops: [{ n: 'GOLD COAST SOCIAL', w: 7, ...BR }, { n: 'GALERIA', w: 6, c: 0x37303c, k: 'cafe' }] },
  { at: [1716.64, 1794.5, 1709.53, 1794.68], shops: [{ n: 'HOPSMITH', c: 0x33302b, k: 'cafe', aw: 0x2b2d2f }] },
  { at: [1702.42, 1794.92, 1675.07, 1795.32], top: 4.2, shops: [{ n: 'THE LODGE', w: 8, c: 0x4a3324, k: 'cafe', f: SERIF, fg: '#e8c878' }, { w: 6, c: 0x5b5247, k: 'blinds' }, { n: 'STARBUCKS', w: 13, c: 0x2f3432, k: 'cafe', d: 'r' }] },
  { at: [1732.51, 1772.26, 1757.58, 1771.94], shops: [{ w: 9, c: 0xb8b2a5, k: 'blinds' }, { w: 7, c: 0xb8b2a5, k: 'cafe' }, { n: 'SWEETGREEN', w: 9, c: 0xdfe0d2, fg: '#23402c', k: 'cafe', d: 'r' }] },
  { at: [1718.37, 1772.42, 1732.51, 1772.26], shops: [{ n: "SHE-NANNIGAN'S", w: 8, c: MOSS, k: 'cafe', f: SERIF, aw: 0x2c463c }, { w: 6, ...BR }] },
  { at: [1672.46, 1774.55, 1712.76, 1774.11], top: 4.3, shops: [{ k: 'shelves', w: 13, c: 0x4b4b4a }, { n: 'EYEGLASSES', w: 5, c: 0x4b4b4a, k: 'shelves' }, { n: 'MOTHER\'S', w: 9, c: 0x55302b, k: 'cafe', aw: 0x6e352f, f: SERIF }, { n: "BUTCH McGUIRE'S", w: 13, c: 0x2a3a31, fg: '#ecd9a0', k: 'cafe', f: SERIF, aw: 0x2c463c }] },
  { at: [1672.07, 1738.18, 1672.46, 1774.55], top: 4.3, shops: [{ w: 9, c: 0x4b4b4a, k: 'blinds' }, { n: 'OPTICIANS', w: 9, c: 0x35424c, k: 'shelves' }, { w: 9, c: 0x4b4b4a, k: 'art' }, { w: 9, c: 0x4b4b4a, k: 'shelves', d: 'n' }] },
  { at: [1648.02, 1767.67, 1647.81, 1756.24], shops: [{ w: 11, c: 0xb9b2a2, k: 'shelves', d: 'n' }] },
  { at: [1647.84, 1751.66, 1647.43, 1745.57], shops: [{ w: 6, c: 0xb9b2a2, k: 'shelves', d: 'n' }] },
  { at: [1649.02, 1813.85, 1648.71, 1795.71], shops: [{ w: 9, c: 0x4a4238, k: 'blinds' }, { w: 9, c: 0x4a3322, k: 'shelves', d: 'n' }] },
  { at: [1648.71, 1795.71, 1603.43, 1796.72], shops: [{ n: 'THE UPS STORE', w: 9, c: 0x4a3322, fg: '#f0b437', k: 'shelves' }, { n: 'WINGSTOP', w: 8, c: 0x2e443c, k: 'cafe' }, { n: 'THE HALAL GUYS', w: 9, c: 0x7c3a30, fg: '#f0d470', k: 'cafe' }, { n: "JIMMY JOHN'S", w: 10, c: BLACK, fg: '#e8e2d2', k: 'cafe' }, { w: 9, c: 0x4a4238, k: 'rent' }] },
  { at: [1596.72, 1798.35, 1552.06, 1799.21], shops: [{ w: 9, c: 0x5b646a, k: 'blinds' }, { n: 'PHONES', w: 9, c: BLACK, k: 'shelves' }, { w: 9, c: 0x5b646a, k: 'blinds' }, { n: 'CVS PHARMACY', w: 18, c: 0xd9d7d0, fg: '#b0261f', k: 'shelves', d: 'r' }] },
  { at: [1553.01, 1774.53, 1596.61, 1773.66], shops: [{ n: "DUNKIN'", w: 9, c: 0xe2dfd6, fg: '#d9661f', k: 'cafe' }, { w: 11, c: 0x5b646a, k: 'blinds' }, { w: 11, c: 0x5b646a, k: 'blinds' }, { w: 12, c: 0x5b646a, k: 'art' }] },
  { at: [1609.39, 1775.9, 1640.64, 1775.38], shops: [{ w: 8, c: 0xb9b2a2, k: 'shelves', d: 'n' }, { n: 'WALGREENS', w: 14, c: 0xb9b2a2, fg: '#a8261f', k: 'shelves', d: 'r', f: SERIF }, { w: 9, c: 0xb9b2a2, k: 'shelves', d: 'n' }] },
];
/** Clark Street and LaSalle Drive between Oak Street and North Avenue. */
const CLARK: Row[] = [
  { at: [1532.12, 2006.02, 1530.85, 1955.41], shops: [{ w: 9, c: 0x4a4440, k: 'art' }, { w: 9, c: STONE, k: 'blinds' }, { w: 10, c: 0x4a4440, k: 'plants', d: 'n' }, { w: 9, c: STONE, k: 'art' }, { w: 9, c: 0x4a4440, k: 'blinds' }] },
  { at: [1530.63, 2117.8, 1529.04, 2048.21], shops: [{ n: 'BARBERSHOP', w: 9, c: BLACK, k: 'blinds' }, { n: 'HAIR', w: 9, c: STONE, fg: dark, k: 'plants' }, { w: 9, c: 0x4a4440, k: 'art' }, { w: 9, c: STONE, k: 'blinds' }, { n: 'PHYSICAL THERAPY', w: 11, c: 0x2f4a66, k: 'plants' }, { n: 'FITNESS', w: 14, c: COAL, k: 'blinds' }, { w: 8, c: COAL, k: 'art', d: 'n' }] },
  { at: [1554.23, 1885.05, 1555.08, 1945.19], top: 4.6, shops: [{ w: 14, c: WHITE, k: 'plants', d: 'n' }, { n: 'HONDA', w: 18, c: WHITE, fg: '#a8261f', k: 'plants', sz: 0.6 }, { w: 14, c: WHITE, k: 'plants', d: 'n' }, { w: 14, c: WHITE, k: 'blinds', d: 'n' }] },
  { at: [1555.08, 1945.19, 1555.94, 2005.88], top: 4.6, shops: [{ w: 14, c: COAL, k: 'plants', d: 'n' }, { n: 'VOLKSWAGEN', w: 18, c: COAL, k: 'plants', sz: 0.6 }, { w: 14, c: COAL, k: 'plants', d: 'n' }, { w: 14, c: COAL, k: 'blinds', d: 'n' }] },
  { at: [1556.83, 2026.23, 1558.46, 2094.17], top: 4.4, shops: [{ w: 14, c: COAL, k: 'plants', d: 'n' }, { n: 'MOTOR CARS', w: 16, c: COAL, k: 'plants' }, { w: 14, c: COAL, k: 'plants', d: 'n' }, { w: 12, c: 0x5b4038, k: 'blinds' }, { w: 12, c: 0x5b4038, k: 'plants', d: 'n' }] },
  { at: [1558.46, 2094.17, 1559.06, 2119.2], shops: [{ w: 9, c: STONE, k: 'art' }, { n: 'KAREN NAILS', w: 8, c: 0x5e4a58, k: 'plants' }, { w: 8, c: STONE, k: 'blinds' }] },
  { at: [1552.48, 1746.49, 1553.01, 1774.53], shops: [{ w: 10, c: 0x5b646a, k: 'plants' }, { w: 9, c: 0x5b646a, k: 'blinds' }, { n: "DUNKIN'", w: 9, c: 0xe2dfd6, fg: '#d9661f', k: 'cafe' }] },
  { at: [1552.06, 1799.21, 1553.11, 1838.85], shops: [{ n: 'CVS PHARMACY', w: 16, c: 0xd9d7d0, fg: '#b0261f', k: 'shelves', d: 'l' }, { w: 12, c: 0xd9d7d0, k: 'shelves', d: 'n' }, { w: 11, c: 0x5b646a, k: 'plants' }] },
  { at: [1525.52, 1776.22, 1523.61, 1671.21], shops: [{ w: 14, c: 0xb9c4c4, k: 'shelves', d: 'n' }, { n: 'JEWEL-OSCO', w: 15, c: 0xe9e8e2, fg: '#b3221e', k: 'shelves', sz: 0.6 }, { w: 14, c: 0xb9c4c4, k: 'shelves', d: 'n' }, { w: 14, c: 0xb9c4c4, k: 'plants', d: 'n' }, { w: 16, c: 0x4a5257, k: 'blinds' }, { w: 16, c: 0x4a5257, k: 'art', d: 'n' }, { w: 16, c: 0x4a5257, k: 'blinds', d: 'n' }] },
  { at: [1432.79, 1747.89, 1433.63, 1777.56], shops: [{ w: 15, c: 0x4a5257, k: 'blinds' }, { w: 15, c: 0x4a5257, k: 'plants', d: 'n' }] },
  { at: [1413.99, 997.28, 1415.15, 1021.49], top: 4.15, shops: [{ n: 'GOODVETS', w: 10, c: 0x35565a, k: 'plants' }, { n: 'DOG GROOMING', w: 7, c: 0x5b5247, k: 'shelves' }, { w: 7, c: 0x5b5247, k: 'blinds' }] },
  { at: [1536.8, 1074.26, 1537.61, 1125.63], top: 3.75, shops: [{ w: 12, c: 0x4a4440, k: 'shelves', d: 'n' }, { n: 'POTASH MARKET', w: 16, c: MOSS, k: 'shelves', sz: 0.5 }, { w: 12, c: 0x4a4440, k: 'plants', d: 'n' }, { w: 11, c: 0x4a4440, k: 'blinds' }] },
  { at: [1381.63, 1012.36, 1381.36, 993.27], top: 4.15, shops: [{ w: 9, c: 0x5b4038, k: 'art' }, { w: 10, c: 0x5b4038, k: 'plants' }] },
];
const STATE: Row[] = [
  { at: [1785.39, 2002.24, 1784.95, 1978.74], shops: [{ w: 8, c: 0x3c3b39 }, { n: 'URBAN OUTFITTERS', w: 16, c: 0x3c3b39 }] },
  { at: [1779.56, 1795.73, 1779.89, 1819.93], shops: [{ w: 8, c: 0x8a8272, k: 'blinds' }, { n: 'BLUEMERCURY', w: 9, c: 0x2c3b4c, k: 'shelves' }, { w: 7, c: 0x8a8272, k: 'blinds' }] },
  { at: [1789.61, 1887.43, 1791.49, 1894.24], shops: [{ n: 'ABERCROMBIE & FITCH', c: 0x3d4248 }] },
  { at: [1791.49, 1894.24, 1793.86, 1901.87], shops: [{ n: 'DR. MARTENS', c: BLACK, fg: '#e8c648' }] },
  { at: [1795.06, 1905.24, 1800.12, 1919.76], shops: [{ w: 7, c: STONE, k: 'blinds' }, { n: 'WARBY PARKER', w: 7, c: 0xdfe3e6, fg: '#23507a', k: 'shelves' }] },
  { at: [1759.43, 1825.18, 1758.85, 1793.92], top: 4.15, shops: [{ n: 'CHIPOTLE', w: 8, c: 0x4a2f24, k: 'cafe' }, { n: 'CHICAGO TEAHOUSE', w: 7, c: 0x3a4a3e, k: 'cafe' }, { n: 'PURE GREEN', w: 5, c: 0xdfe0d2, fg: '#2f6a3a', k: 'cafe' }, { n: 'NAILS & SPA', w: 5, c: 0x6a5561, k: 'blinds' }, { n: 'BROWN BAG', w: 6, c: 0x9b9384, fg: dark, k: 'cafe', d: 'r' }] },
];
/** Bays over the shops: black metal on the ochre house at 1164 N Dearborn, a white one with a pointed cap at 1007 N Rush. */
function bays1164(k: Kit) { for (const [w, Z] of [[[1648.71, 1795.71, 1603.43, 1796.72], [18.9, 6.3, -6.3, -18.9]], [[1649.02, 1813.85, 1648.71, 1795.71], [4.6, -4.6]]] as [Wall, number[]][]) { const p = k.wall(...w); p.frame(0.06); for (const z of Z) bay(p, z, 4.4, 0.75, 4.9, 16.2, 4, 0x24272a, { square: true, wh: 1.9, frame: 0xcfc8b6, cap: 0.3 }); p.frame(); } }
function bay1007(k: Kit) { const p = k.wall(1862.4, 2099.32, 1865.43, 2107.97); p.frame(0.06); bay(p, -1.7, 3.2, 1.0, 4.8, 9.6, 2, 0xd9d6cd, { wh: 1.6, frame: 0xf0ede4, cap: 1.5, trim: 0x6d6a66 }); p.frame(); }

/** The supermarket at Division and Clark in the foot of the Sinclair, 2017: two floors of clear glass under a white slab, the name on a plain board. */
function market(k: Kit) {
  const F: Wall[] = [[1433.63, 1777.56, 1525.52, 1776.22]]; for (const w of F) {
    const p = k.wall(...w), l = Math.hypot(w[2] - w[0], w[3] - w[1]), S = p.draw, L = l / 2; p.frame(0.06); const a = -L + 0.4, b = -L + 52; curtain(S, 0.05, 0.4, 9.2, a, b, 24, 4, { glass: 0x6f8f96, bar: 0xdfe3e2, lit: 0.6 }); for (let i = 0; i < 6; i++) inside(p, i % 3 === 1 ? 'plants' : 'shelves', 0.07, 0.5, 2.7, i < 2 ? a + 0.2 + i * 5.6 : a + 17 + (i - 2) * 8.6, i < 2 ? a + 5.4 + i * 5.6 : a + 25 + (i - 2) * 8.6, 7 + i); S.box(0.5, 9.5, (a + b) / 2, 1.4, 0.5, b - a + 0.4, 0xe9e8e2, CUT, 'k'); S.box(0.06, 0.1, (a + b) / 2, 0.16, 0.7, b - a, 0xb9b8b2, CUT, 'kb');
    words(p, 'JEWEL-OSCO', 0.4, 7.4, a + 7, 9, 1.3, '#f2ede0', '#4a3230', { font: SANS });
    S.box(0.14, 1.35, a + 14, 0.1, 2.7, 4.4, 0x3a4246, 0, 'kb'); for (const z of [-1, 1]) S.box(0.2, 1.4, a + 14 + z, 0.02, 2.2, 1.7, 0x5d6d70, M.WINDOW, 'k'); S.box(0.8, 3.1, a + 14, 1.8, 0.2, 5.4, 0xb3221e, M.STEEL);
    const s = L - 0.2, e = b + 0.6, n = 5; for (let i = 0; i < n; i++) shop(p, s - ((s - e) * i) / n, s - ((s - e) * (i + 1)) / n, 4.2, { c: 0x4a5257, k: i % 2 ? 'blinds' : 'art' }, 20 + i);
  }
}

/** Rows of shops as one group of a quarter. */
export function part(id: string, L: Row[]): [string, number, number, number, ...((k: Kit) => void)[]] { const n = L.length * 2, x = L.reduce((s, r) => s + r.at[0] + r.at[2], 0) / n, z = L.reduce((s, r) => s + r.at[1] + r.at[3], 0) / n; return [id, x, z, 230, (k) => { k.cast = 60; }, ...L.map(row)]; }
/** Mapped trees, posts and doors that would stand in what is drawn here. */
export function shopsGround(g: Game) {
  g.world.clearing([[1840, 1284.4], [1850.4, 1284.4], [1850.4, 1300], [1840, 1300]], { trees: false, cars: false }); // boards by rule before a garden on Astor Street: iron there
  clearWall(g, 1831.95, 2012.9, 1851, 2012.6, 2); clearWall(g, 1824.4, 1991.2, 1831.95, 2012.9, 1.2); for (const [x, z, r] of [[1830, 1998, 3], [1833, 2006, 3], [1815, 2057, 2], [1825.5, 2057.6, 2.4], [1831, 2063, 2.2]]) clear(g, x, z, r);
}
export function shops(g: Game) {
  shopsGround(g);
    quarter(g, 'gc-shops1', 1835, 2020, [['gc-rush1031', 1836, 2015, 260, carmines, bellevue, proof], ['gc-gibsons', 1822, 2064, 260, gibsons], ['gc-bay1007', 1864, 2104, 230, bay1007], part('gc-rushn', RUSH.filter((r) => r.at[1] < 2125))]);
  quarter(g, 'gc-shops2', 1900, 2160, [part('gc-rushs', RUSH.filter((r) => r.at[1] >= 2125)), part('gc-oakw', OAK.filter((r) => r.at[0] < 1960)), part('gc-oake', OAK.filter((r) => r.at[0] >= 1960))]);
  quarter(g, 'gc-shops3', 1690, 1790, [part('gc-divbars', DIVISION.filter((r) => r.at[0] > 1660)), part('gc-divw', DIVISION.filter((r) => r.at[0] < 1660 && r.at[0] > 1540)), ['gc-market', 1490, 1777, 260, market], ['gc-bays1164', 1626, 1797, 230, bays1164], part('gc-state11', STATE)]);
  quarter(g, 'gc-shops5', 1545, 1900, [['gc-clark1165', 1575, 1814, 260, clark1165], ['gc-clark1201', 1575, 1760, 260, clark1201], part('gc-clarkn', CLARK.filter((r) => r.at[1] < 1850 && r.at[1] > 1500)), part('gc-clarks', CLARK.filter((r) => r.at[1] >= 1850))]);
  g.world.clearing([[1430, 1616], [1463, 1616], [1463, 1662], [1430, 1662]], { trees: false, furniture: false, cars: false, roofs: true }); group(g, 'gc-pool', 1447, 1643, 260, sandburgPool);
  quarter(g, 'gc-shops6', 1460, 1050, [part('gc-lasalle1565', CLARK.filter((r) => r.at[1] < 1100))]);
  quarter(g, 'gc-shops4', 1848, 1292, [['gc-garden1416', 1848, 1292, 150, (k) => { k.cast = 0; ironFence(k, [[1848.2, 1297.8], [1848, 1285.6]], { h: 1.5, gates: [[1848.1, 1295.4]] }); }]]);
}
