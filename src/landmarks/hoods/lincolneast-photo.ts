import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, group, quarter, type Kit } from '../exteriors/kit';
import { stage, type XZ } from '../exteriors/roofs';
import { bars, front, mute, type W as Win } from './goldcoast-kit';
import { B, CUT, G, H, hedge, iron, shop } from './lincolneast-kit';
import { turret } from './lincolnwest-parts';
import { mass } from './northcenter-parts';

/** Houses of Lincoln Avenue and Halsted Street that no rule and no table can describe, after street photos of 2022 and 2023. */
const DARK = 0x26282b, SLATE = 0x4c5258;

/** One of the narrow houses of the 1970s along the south side of Lincoln Avenue: its whole front is glass that leans back between two walls of brown brick, over a low foot of boards. */
function leaning(k: Kit, a: XZ, b: XZ, h: number, o: { rail?: boolean; high?: boolean; seed?: number } = {}) {
  const p = k.wall(...a, ...b), S = p.draw, r = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, br = mute(0x7c5240), x = (y: number) => 1.45 - (y / h) * 1.3, X = (y: number, d = 0) => x(y) - 0.22 + d, mid = h * 0.52, foot = 1.15, metal = 0x7d817c;
  for (const s of [1, -1]) { const z0 = s * r, z1 = s * (r - 0.3); S.quad([-0.02, -0.5, z0], [x(0), -0.5, z0], [x(h), h, z0], [-0.02, h, z0], br, B, true); S.quad([x(0), -0.5, z1], [-0.02, -0.5, z1], [-0.02, h, z1], [x(h), h, z1], br, B, true); S.quad([x(0), -0.5, Math.max(z0, z1)], [x(0), -0.5, Math.min(z0, z1)], [x(h), h, Math.min(z0, z1)], [x(h), h, Math.max(z0, z1)], br, B); }
  const w = r - 0.3, sheet = (y0: number, y1: number, za: number, zb: number, c: number, code: number, d = 0) => S.quad([X(y0, d), y0, za], [X(y0, d), y0, zb], [X(y1, d), y1, zb], [X(y1, d), y1, za], c, code);
  sheet(-0.5, foot, w, -w, 0x6e6a60, M.BOARDS, 0.04); sheet(foot, mid - 0.2, w, -w, 0x3f5257, M.GLASS); sheet(mid - 0.2, mid + 0.25, w, -w, metal, 0, 0.03); sheet(mid + 0.25, h - 0.45, w, -w, 0x4a5f62, (o.seed ?? 0) % 2 ? M.WINDOW : M.GLASS); sheet(h - 0.45, h, w, -w, metal, 0, 0.05);
  const n = Math.max(3, Math.round((w * 2) / 1.2)); for (let i = 0; i <= n; i++) { const z = w - (2 * w * i) / n; sheet(foot, h - 0.4, z + 0.05, z - 0.05, metal, 0, 0.04); } if (o.high) sheet(mid + (h - mid) * 0.52, mid + (h - mid) * 0.52 + 0.09, w, -w, metal, 0, 0.04);
  // Curtains half drawn behind some panes.
  for (let i = 0; i < n; i++) if ((i * 5 + (o.seed ?? 0)) % 3 === 0) sheet(foot + 0.05, mid - 0.25, w - (2 * w * i) / n - 0.1, w - (2 * w * (i + 0.6)) / n, 0xb5b1a4, 0, 0.015);
  if (o.rail !== false) for (const y of [foot + 0.05, mid + 0.28]) bars(S, X(y, 0.18), w, -w, y, 0.85, DARK);
  S.box(x(h) / 2 - 0.1, h + 0.08, 0, x(h) + 0.35, 0.18, r * 2 + 0.1, metal, 0); p.block([[0, -r], [x(0), -r], [x(0), r], [0, r]], -0.5, 3);
}
export function glass(k: Kit) {
  leaning(k, [618.4, -91.3], [614.8, -94.55], 7.4, { seed: 1 }); leaning(k, [613.7, -95.55], [610.1, -98.8], 7.4, { seed: 2 });
  leaning(k, [580.7, -126.4], [577.4, -129.6], 6.4, { seed: 3 }); leaning(k, [578.2, -130.5], [574.6, -133.7], 7.7, { seed: 4, high: true });
  leaning(k, [563.7, -144], [559.9, -147.9], 7.6, { seed: 5 });
  leaning(k, [531.9, -83.9], [532.35, -78.7], 7.4, { seed: 6 }); // 2119-2121 N Larrabee, the middle part
  hedge(k, [583.2, -128.9], [577.4, -136.6], 1.3, 0.8); hedge(k, [567.2, -146.6], [563.2, -150.6], 1.2, 0.7);
}
/** 2114: a brick villa with a mansard of slate, its bay under a tower that steps up between stone caps, black iron and painted stone all over it. */
export function n2114(k: Kit) {
  const br = 0x7d4838, ST = 0xc9c2b4, E = 7.9, f = front(k, [[662.2, -45.7], [653.6, -53.5]], E, [[0.9, ST, CUT], [E, br, B]]), q = f.panels[0], L = q.l, a = 1.7, b = 6.9, m = (a + b) / 2, o: Win = { rows: [0.5], frame: 0x8d8a80, head: 0.5, trim: ST };
  q.win(9.2, 1.4, 1.15, 2.0, o).win(9.2, 4.7, 1.15, 2.1, { ...o, on: true }); q.win(0.75, 1.4, 0.8, 1.9, o).win(0.75, 4.7, 0.8, 2.1, { ...o, arch: 'round', ring: 0.2, head: 0 });
  q.oriel(a + 0.35, b - 0.35, 0.02, 7.3, 1.15, br, B, (w, i) => { for (const y of [1.35, 4.65]) { if (i === 1) w.win(w.l * 0.27, y, 0.95, 2.05, o).win(w.l * 0.73, y, 0.95, 2.05, { ...o, on: y > 3 }); else w.win(w.l / 2, y, 0.75, 2.05, o); w.box(w.l / 2, y - 0.75, w.l * 0.8, 0.35, 0.05, ST); } }, { foot: 0, slant: 0.95, capColor: DARK });
  { const S = q.go(m); S.box(0.62, 7.45, 0, 1.6, 0.5, 5.2, DARK, 0); for (let i = 0; i < 9; i++) S.box(1.3, 7.12, -2 + i * 0.5, 0.16, 0.22, 0.12, ST, CUT, 'k'); bars(S, 1.3, 2.3, -2.3, 7.7, 0.45, DARK, 0.3); f.p.frame(); }
  f.course(3.7, 3.95, 0.07, ST); f.cornice(E - 0.7, 0.7, 0.5, DARK, 0.5); q.mansard(0, L, E, E + 2.5, 0.9, SLATE, { back: 9, edge: DARK }); { const S = q.go(); bars(S, -1.0, L / 2, -L / 2, E + 2.5, 0.45, DARK, 0.34); f.p.frame(); }
  // The tower: brick with stone panels, two small windows, steps to both sides with pots on their caps.
  const T = [[a, m - 1.35, 10.9], [m - 1.35, m + 1.35, 12.6], [m + 1.35, b, 10.9]]; for (const [u, v, y] of T) { q.box((u + v) / 2, E - 0.4, v - u, y - E + 0.4, 0.34, br, B, -0.24); q.box((u + v) / 2, y - 0.75, v - u - 0.3, 0.55, 0.16, DARK, 0, 0.1); for (let i = 0; i < 3; i++) q.box(u + ((v - u) * (i + 0.5)) / 3, y - 0.62, 0.3, 0.3, 0.2, 0x3a3d40, 0, 0.1); q.box((u + v) / 2, y, v - u + 0.16, 0.16, 0.5, ST, CUT, -0.3); }
  for (const u of [a, m - 1.35, m + 1.35, b]) { const y = u === a || u === b ? 11.5 : 13.2; q.box(u, E - 0.4, 0.42, y - E + 0.4, 0.5, br, B, -0.3); q.box(u, y, 0.62, 0.2, 0.66, ST, CUT, -0.36); }
  f.done(); q.win(m - 0.55, 8.7, 0.62, 1.5, { ...o, head: 0, on_: true }).win(m + 0.55, 8.7, 0.62, 1.5, { ...o, head: 0, on_: true, on: true }); q.box(m, 10.4, 2.2, 1.1, 0.14, ST, CUT, 0.1); for (const u of [m - 2, m + 2]) q.box(u, 8.6, 0.8, 0.8, 0.12, ST, CUT, 0.1);
  iron(k, [[665.4, -47.6], [656.0, -56.2]], [[663.4, -49.4]], 1.2);
}
/** 1818 to 1828 N Halsted, about 1985: brown brick that climbs in steps to a round gable, balconies cut deep into it behind sheets of green glass. */
export function n1818(k: Kit) {
  const br = 0x8a5546, a: XZ = [120.1, 619.9], b: XZ = [119.4, 589.5], L = 30.4, at = (u: number): XZ => [a[0] + 1.0 + ((b[0] - a[0]) * u) / L, a[1] + ((b[1] - a[1]) * u) / L], cuts: [number, number, number, number][] = [[0, 4.9, 13.0, 0], [4.9, 8.9, 13.1, 1], [8.9, 13.6, 14.3, 1], [13.6, 20.7, 13.6, 2], [20.7, 24.9, 13.0, 1], [24.9, 27.6, 12.0, 1], [27.6, 30.4, 12.0, 0]], y = k.ground(123, 605);
  for (const [u, v, top, kind] of cuts) { const f = front(k, [at(u), at(v)], top, [[top, br, B]], y), q = f.panels[0], l = q.l;
    if (kind === 1) for (let j = 0; j < 5; j++) { const h = 0.1 + j * 2.55, w = l - 0.5; if (h + 2 > top - 0.3) continue; q.win(l / 2, h, w, 1.95, { cols: 1, rows: [], frame: 0x1c1f21, glass: 0x191d20, sill: false }); if (j) q.box(l / 2, h + 0.95, w, 1.0, 0.02, 0x241f1d, 0, -0.13); if (j) q.box(l / 2, h, w, 0.95, 0.05, 0x86b0a8, G, 0.02); }
    if (kind === 2) { for (let j = 0; j < 5; j++) for (const u of [0.75, l - 0.75]) q.win(u, 0.75 + j * 2.55, 0.85, 1.35, { rows: [0.5], frame: 0xb9bdbb, on: j === 3 }); const S = q.go(), n = 10; for (let i = 0; i < n; i++) { const P = (e: number): number[] => { const t = (Math.PI * e) / n; return [0, top + Math.sin(t) * 1.35, Math.cos(t) * (l / 2)]; }; S.tri([0, top, 0], P(i), P(i + 1), mute(br), B); S.quad(P(i), P(i + 1), P(i + 1).map((v, c) => (c ? v : -0.5)), P(i).map((v, c) => (c ? v : -0.5)), 0x54443c, CUT, true); } f.p.frame(); }
    if (kind !== 2) f.course(top - 0.12, top + 0.04, 0.06, 0x54443c); f.done(); }
  { const p = k.wall(...at(19.2), ...at(21.4), y), S = p.draw; S.box(0.9, 1.3, 0, 1.8, 2.7, 2.4, mute(br), B, 'b'); S.box(1.83, 1.1, 0, 0.05, 2.2, 1.3, DARK, 0, 'b'); p.block([[0, -1.2], [1.8, -1.2], [1.8, 1.2], [0, 1.2]], -0.4, 2.6); }
  hedge(k, [124.6, 617], [124.4, 607.5], 1.0, 0.9); iron(k, [[125.6, 619.8], [125.0, 590]], [[125.3, 599.6]], 1.5);
}
/** 2105 to 2115 N Clark, six of the row houses by Joseph Lyman Silsbee, 1898, after street photos of March 2024: rough brownstone below, red brick above, a steep roof of slate, and over every second pair of doors one wide gable that two neighbours share, each pair painted in its own colours. */
export function clark2105(k: Kit) {
  const a: XZ = [1050.15, -69.9], b: XZ = [1063.15, -40.1], E = 6.4, st = 0x7c6654, br = 0x8c4c40, y = k.ground(1056, -52), f = front(k, [a, b], E, [[3.25, st, H], [3.45, 0x6a5748, CUT], [E, br, B]], y), q = f.panels[0], L = q.l, hs = L / 6, S1 = 0x5c655f;
  const paint = [[0xd8cfb2, 0xe2dac2], [0x4a372c, 0x6b4a3c], [0x8b8a80, 0xb9b6a8]], o: Win = { rows: [0.5], frame: 0xd2ccba, trim: st };
  for (let i = 0; i < 6; i++) {
    const [c, d] = paint[Math.floor(i / 2)], left = i % 2 === 0, u0 = i * hs, dm = left ? u0 + 1.15 : u0 + hs - 1.15, w: Win = { ...o, frame: c === 0x4a372c ? 0x5a4436 : 0xcfc8b2 };
    q.win(dm, 1.0, 1.05, 1.9, w).win(dm, 4.0, 1.05, 1.9, { ...w, on: i % 3 === 1 });
    if (left) { // the shared part: a deep porch with two doors, two windows, the gable
      const m = u0 + hs, r = hs - 2.35, g0 = m - r, g1 = m + r; q.win(m, 0.75, r * 2 - 0.5, 2.2, { on_: true, cols: 1, rows: [], frame: 0x3a2e26, glass: 0x231d1a, sill: false }); for (const e of [-0.75, 0.75]) q.door(m + e, 0.8, 0.95, 2.05, e < 0 ? 0x4c5c44 : [0x8a8a84, 0x6a4a2a, 0x8c2f2a][i / 2], { on_: true, rows: [], frame: 0x3a2e26 }); for (const e of [-r + 0.75, r - 0.75]) q.win(m + e, 1.15, 0.7, 1.6, { ...w, on_: true });
      q.box(m, 2.95, r * 2, 0.32, 0.35, c, 0); q.stoop(m, 2.6, 0.75, { color: 0x8a7868, iron: true, x: 0.5 }); for (const e of [-1.25, 1.25]) q.win(m + e, 4.0, 1.05, 1.9, { ...w, on: e > 0 && i === 2 });
      q.box(m, E - 0.55, r * 2 + 0.2, 0.55, 0.3, c, 0); q.box(m, E - 0.05, r * 2 + 0.4, 0.2, 0.5, d, 0); q.gable(g0, g1, E + 0.1, 10.3, S1, M.SHINGLE, { trim: c, roof: S1, back: 3.6, over: 0.42 }); q.box(m, E + 0.35, 2.7, 1.75, 0.3, c, 0);
    }
    q.box(dm, E - 0.35, 2.3, 0.35, 0.22, d, 0); q.dormer(dm, E + 0.35, 0.95, 1.15, { x: -0.05, back: 1.6, wall: d, trim: d, roof: S1, top: 'round', frame: w.frame });
    q.box(left ? u0 + 2.32 : u0 + hs - 2.32, 0, 0.12, E, 0.14, 0xb9b3a0, 0); if (i % 2 && i < 5) q.box(u0 + hs, 0, 0.5, E, 0.05, 0x4e3a30, 0);
  }
  q.mansard(0, L, E, 8.7, 1.0, S1, { back: 11, edge: 0x4a4f4a }); f.done(); for (let i = 0; i < 6; i += 2) for (const e of [-0.62, 0.62]) q.win(i * hs + hs + e, E + 0.55, 0.92, 1.35, { on_: true, rows: [0.5], frame: paint[i / 2][1], sill: false, on: i === 2 });
  // The end at the alley: a round oriel on a stone foot under a bell of slate.
  turret(k, a[0] + 0.45, a[1] + 0.75, y, { r: 1.15, n: 10, y0: 3.3, y1: 6.3, sills: [4], h: 1.8, body: 0x8c4c40, trim: 0xc9c0a8, panel: 0x8c4c40, frame: 0xcfc8b2, to: Math.PI * 1.05, bowl: 0.6, crown: 'cone', top: 1.5, roof: S1, plain: true });
}
/** 2103 N Clark at Dickens, the head of the row by Silsbee: orange red brick on brownstone, a gable with a half-round window, an open arch over the door, a tower with a swollen dome at the corner. */
export function clark2103(k: Kit) {
  const st = 0x86705a, br = 0xa4503a, y = k.ground(1063, -34), f = front(k, [[1063.2, -39.15], [1067.1, -29.6]], 8.1, [[4.1, st, H], [8.1, br, B]], y), q = f.panels[0], o: Win = { rows: [0.5], frame: 0x3a3230, trim: st, head: 0.22 };
  q.win(1.6, 1.3, 1.25, 2.1, o).win(1.5, 5.0, 1.1, 2.0, o); q.door(5.0, 0.7, 1.2, 2.3, 0x9a6a30, { ...o, rows: [] }).win(6.1, 1.0, 0.6, 2.0, o); q.win(5.2, 4.7, 2.2, 2.5, { arch: 'round', ring: 0.4, trim: 0x8a4636, glass: 0x241c1a, rows: [], frame: 0x3a2a26, sill: false }); q.balcony(4.2, 6.2, 4.7, 0.3, st, {});
  { const S = q.go(5.2), c = 0x7fa79a; S.quad([1.0, 3.35, 1.3], [1.0, 3.35, -1.3], [0.05, 4.15, -1.2], [0.05, 4.15, 1.2], c, 0, true); f.p.frame(); } q.stoop(5.0, 1.6, 0.7, { color: st, x: 0.5 }); f.course(4.05, 4.3, 0.08, st); f.done();
  q.gable(0.1, 6.6, 8.1, 12.0, br, B, { trim: 0x7a3f30, roof: 0x5c655f, back: 7, over: 0.2 }); for (const u of [2.2, 3.35, 4.5]) q.win(u, 8.35, 0.85, 1.3, { ...o, head: 0.18 }); q.win(3.35, 9.95, 1.2, 0.75, { ...o, arch: 'round', rows: [], ring: 0.16, head: 0 }); q.box(3.35, 8.05, 6.4, 0.16, 0.1, st, CUT);
  const p = k.at(1069.2, -31.9, -0.4, y), S = p.draw, n = 8, r = 2.55, T = Math.PI / 8; stage(S, 0, 0, -0.6, 4.1, r + 0.06, r + 0.04, n, mute(st), H, { turn: T }); stage(S, 0, 0, 4.1, 11.2, r, r, n, mute(br), B, { turn: T }); for (const v of [4.1, 7.3, 9.7]) stage(S, 0, 0, v, v + 0.22, r + 0.08, r + 0.08, n, mute(0xc09a78), CUT, { turn: T }); stage(S, 0, 0, 11.2, 11.6, r + 0.12, r + 0.32, n, mute(0x9a5140), CUT, { turn: T, cap: true });
  stage(S, 0, 0, 11.6, 12.5, r + 0.1, r + 0.22, n, 0x77736c, M.SHINGLE, { turn: T }); stage(S, 0, 0, 12.5, 13.6, r + 0.22, r * 0.8, n, 0x7d786f, M.SHINGLE, { turn: T }); stage(S, 0, 0, 13.6, 14.2, r * 0.8, r * 0.3, n, 0x827d74, M.SHINGLE, { turn: T, cap: true });
  for (let i = 0; i < n; i++) { p.frame(0, 0, 0, (i * Math.PI) / 4); const d = Math.cos(T) * r; for (const [v, h, w] of [[1.3, 2.1, 1.1], [5.3, 1.3, 1.05], [7.9, 1.75, 1.0]]) { S.box(d + 0.03, v + h / 2, 0, 0.08, h + 0.14, w + 0.14, mute(0xc09a78), CUT, 'k'); S.box(d + 0.06, v + h / 2, 0, 0.06, h, w, 0x4a5a64, (i + v) % 3 > 1.6 ? M.WINDOW : G, 'k'); S.box(d + 0.1, v + h / 2, 0, 0.03, 0.06, w, 0x3a3230, 0, 'k'); } } p.frame();
  p.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos(T + (i * Math.PI) / 4) * r, Math.sin(T + (i * Math.PI) / 4) * r]), -0.5, 11.4);
}
/** 2338 N Clark: a black shop of one floor at the walk, and behind it the house it was built onto, red brick with broad bands of stone and a steep slate roof. */
export function clark2338(k: Kit) {
  const y = k.ground(823, -528); mass(k, [[813.2, -528.6], [816.9, -521], [823.9, -524.3], [820.2, -531.9]], y, 4.4, 0x2a2c2f, () => {}, { code: 0, low: 0.4 }); mass(k, [[796.4, -521.5], [799.8, -514.3], [815.4, -521.8], [812.1, -529]], y, 9.2, 0x9a7a62, () => {}, { low: 0.2 });
  const f = front(k, [[824.1, -524.4], [820.4, -532]], 4.4, [[4.4, 0x26282b, 0]], y); shop(f, 0.9, f.panels[0].l - 0.9, 3.3, { n: 3, doors: [2], frame: 0x26282b, sign: 0.3, foot: 0.15, in: 'rent' }); f.course(4.2, 4.4, 0.12, 0x1c1e20); f.done();
  const h = front(k, [[815.8, -521.9], [812.4, -529]], 9.2, [[9.2, 0x8c4c3e, B]], y), q = h.panels[0], o: Win = { rows: [0.5], head: 0.4, trim: 0xcbbf9f, frame: 0xc9c0a8 }; for (const v of [5.1, 7.0]) for (const u of [1.5, 3.9, 6.2]) q.win(u, v, 1.0, 1.35, { ...o, on: u === 3.9 }); for (const v of [4.8, 6.6, 8.5]) h.course(v, v + 0.3, 0.05, 0xcbbf9f); h.cornice(8.7, 0.6, 0.4, 0xcbbf9f, 0.5); q.mansard(0, q.l, 9.2, 11.8, 0.9, 0x8a8a86, { back: 10 }); for (const u of [2.2, 5.6]) q.dormer(u, 9.6, 0.95, 1.2, { x: -0.1, back: 1.3, wall: 0xcbbf9f, trim: 0xcbbf9f, roof: 0x8a8a86, top: 'round' }); h.done();
}
/** 2344 N Lincoln Park West, 1920, five flats of one floor each: brown brick between strips of limestone, a round bay of stone at the right, balconies with stone balusters, and on the roof two pavilions and a round room of glass. */
export function lpw2344(k: Kit) {
  const st = 0xcdc3ad, br = 0x80553f, Y = 18.4, y = k.ground(1101, -568), f = front(k, [[1098.35, -558.4], [1098.35, -577.5]], Y, [[4.0, st, CUT], [Y, br, B]], y), q = f.panels[0], o: Win = { rows: [0.72], frame: DARK, trim: st }, R = [[4.6, 1.75], [7.7, 2.0], [11.1, 2.0], [14.6, 2.0]];
  q.box(2.3, 4, 3.3, Y - 4, 0.12, st, CUT); q.box(16, 4, 7, Y - 4, 0.1, st, CUT);
  for (const [i, [v, h]] of R.entries()) { q.win(2.3, v, 2.3, h, { ...o, cols: 3, on_: true }).win(8.3, v, 3.0, h, { ...o, cols: 4, ring: 0.18, on: i === 2 }); for (const u of [5.2, 11.5]) q.win(u, v + 0.3, 0.7, h - 0.5, { ...o, ring: 0.14 }); }
  for (const [u, w] of [[2.3, 3], [8.3, 3.4]]) { const S = q.go(u); S.box(0.5, 14.2, 0, 1, 0.3, w, mute(st), CUT); S.box(0.92, 15.2, 0, 0.2, 0.14, w, mute(st), CUT); for (let i = 0; i < 9; i++) S.box(0.92, 14.75, -w / 2 + 0.15 + (i * (w - 0.3)) / 8, 0.12, 0.8, 0.12, mute(st), CUT, 'tb'); for (const e of [1, -1]) S.box(0.3, 13.7, e * (w / 2 - 0.3), 0.6, 0.8, 0.25, mute(st), CUT); f.p.frame(); }
  q.oriel(13.0, 18.9, 3.9, 14.3, 1.25, st, CUT, (w, i) => { if (i > 0 && i < 5) for (const [v, h] of R.slice(0, 3)) w.win(w.l / 2, v, w.l * 0.78, h, { ...o, head: 0, on: i === 2 && v > 7 }); }, { round: true, n: 6, foot: 0.05, capColor: st }); q.wins(13.3, 18.6, 3, 15, 1.4, 2.0, { ...o, on_: true });
  { const S = q.go(16); for (let i = 0; i < 11; i++) { const t = Math.PI * (0.06 + (i * 0.88) / 10); S.box(Math.sin(t) * 1.15, 14.75, Math.cos(t) * 2.75, 0.14, 0.7, 0.14, mute(st), CUT, 'tb'); } f.p.frame(); }
  q.win(2.2, 0.05, 2.6, 2.7, { arch: 'seg', on_: true, rows: [], frame: DARK, glass: 0x17191b, sill: false }).door(8.3, 0.3, 1.7, 2.5, 0x4a3226, { arch: 'seg', ring: 0.3, trim: st }); q.wins(13.3, 18.8, 3, 1.0, 1.1, 1.8, { rows: [], frame: DARK, glass: 0x1d2124, sill: false }); f.course(3.8, 4.1, 0.14, st); f.course(14.0, 14.2, 0.1, st); f.cornice(Y - 1.0, 1.0, 0.55, st, 0.5); f.done();
  const box = (u: number, x: number, w: number, d: number, y0: number, y1: number, c: number, n: number) => { const S = q.go(u); S.box(x - d / 2, (y0 + y1) / 2, 0, d, y1 - y0, w, mute(c), CUT, 'b'); S.box(x - d / 2, y1 + 0.1, 0, d + 0.5, 0.25, w + 0.5, mute(st), CUT); for (let i = 0; i < n; i++) S.box(x + 0.02, (y0 + y1) / 2 - 0.1, ((i + 0.5) / n - 0.5) * w * 0.8, 0.05, (y1 - y0) * 0.55, (w * 0.55) / n, 0x24201d, 0, 'k'); f.p.frame(); };
  box(2.4, -0.6, 4.6, 4, Y, 21.0, st, 1); box(16, -0.4, 6.2, 5, Y, 22.0, st, 3); box(6.8, -4.6, 6, 6, Y, 22.6, br, 0); const S = q.go(9.4, -3.4); stage(S, 0, 0, Y - 0.4, 20, 2.7, 2.7, 16, mute(br), B); stage(S, 0, 0, 20, 22.3, 2.55, 2.55, 16, 0x5f7f92, G); stage(S, 0, 0, 22.3, 23.3, 2.75, 2.75, 16, mute(br), B); stage(S, 0, 0, 23.3, 23.7, 2.95, 2.95, 16, mute(st), CUT, { cap: true }); for (let i = 0; i < 16; i += 2) { const t = (i * Math.PI) / 8; S.box(Math.cos(t) * 2.6, 21.15, Math.sin(t) * 2.6, 0.3, 2.3, 0.3, mute(st), CUT, 'tb'); } f.p.frame();
  iron(k, [[1102.6, -557.6], [1102.6, -578]], [[1102.6, -567]], 1.4);
}
/** 2159 N Clark at Webster: the round window of white metal, two floors high, on the rounded corner of a house of orange red brick. */
export function clark2159(k: Kit) { turret(k, 993.0, -207.7, k.ground(989, -210), { r: 2.3, n: 12, y0: 4.3, y1: 10.9, sills: [4.7, 7.9], h: 2.4, body: 0xd9dbd6, trim: 0xe9eae5, panel: 0x6d8794, frame: 0xf0f0ec, to: Math.PI * 1.25, bowl: 0.5, crown: 'flat', plain: true, span: 2.4 }); }
/** 2741 N Sheffield, 2008: two round towers of glass in grey green frames, brick balconies that swing between them. */
export function sheffield2741(k: Kit) {
  const br = 0xa06050, st = 0xb39c88, y = k.ground(-307, -1344), f = front(k, [[-304.3, -1351.1], [-304.3, -1336.8]], 14.6, [[14.6, br, B]], y), q = f.panels[0], L = q.l, r = 2.0; for (let j = 0; j < 4; j++) for (const u of [L / 2 - 1.9, L / 2 + 1.9]) q.win(u, 0.5 + j * 3.45, 1.9, 2.0, { cols: 2, rows: [], frame: 0xaab2ae, sill: false, on: j === 2 && u > 7 }); q.door(L / 2, 0.2, 1.3, 2.5, 0x6b5a4c, { leaves: 1 }); f.done();
  for (const u of [r + 0.05, L - r - 0.05]) { const S = q.go(u, 0.5), n = 14; stage(S, 0, 0, -0.5, 0.5, r, r, n, mute(br), B); stage(S, 0, 0, 0.5, 13.2, r - 0.04, r - 0.04, n, 0x6b8794, G); stage(S, 0, 0, 13.2, 15.6, r + 0.04, r + 0.04, n, mute(br), B, { cap: true }); for (let j = 1; j < 4; j++) stage(S, 0, 0, 0.1 + j * 3.45, 0.5 + j * 3.45, r + 0.08, r + 0.08, n, mute(st), CUT, { cap: true }); for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n, x = Math.cos(a) * r, z = Math.sin(a) * r; if (x > -0.6) S.box(x, 6.8, z, 0.12, 12.8, 0.12, 0xaab5b0, 0, 'tb'); } f.p.frame(); f.p.block(Array.from({ length: 8 }, (_, i): XZ => q.spot(u + Math.cos((i * Math.PI) / 4) * r, 0.5 + Math.sin((i * Math.PI) / 4) * r)), -0.5, 15); }
  const S = q.go(), h = L / 2 - r * 1.6, n = 8, P = (i: number, o = 0): [number, number] => { const z = h - (2 * h * i) / n; return [1.1 + 1.0 * (1 - (z / h) ** 2) + o, z]; }; for (const [v, e] of [[3.5, 4.75], [6.95, 8.2], [10.4, 11.65], [13.5, 15.2]]) for (let i = 0; i < n; i++) { const [a, z0] = P(i), [b, z1] = P(i + 1); S.quad([a, v, z0], [b, v, z1], [b, e, z1], [a, e, z0], mute(br), B, true); S.quad([0, v, z0], [0, v, z1], [b, v, z1], [a, v, z0], 0x6b5a50, 0, true); S.quad([a + 0.05, v - 0.02, z0], [b + 0.05, v - 0.02, z1], [b + 0.05, v + 0.25, z1], [a + 0.05, v + 0.25, z0], mute(st), CUT, true); } S.box(0.9, 7, 0, 1.6, 13.4, 0.25, mute(br), B, 'tb'); f.p.frame();
}
/** The corner of the bank at 356 W Armitage: an open arch in brick under a round lantern of pale stone with a dome of green metal. */
export function lantern356(k: Kit) {
  const y = k.ground(938, 176), p = k.at(940.3, 172.6, 0, y), S = p.draw, br = mute(0x8a5242), st = mute(0xcabfa8), T = Math.PI / 8; for (const [x, z] of [[-1.6, 1.6], [1.6, 1.6], [-1.6, -1.6]]) { S.box(x, 2.2, z, 0.7, 5, 0.7, br, B, 'b'); p.post(x, z, 0.4, -0.3, 4.6); } S.box(0, 4.35, 0, 4.4, 1.5, 4.4, br, B, 'b'); S.box(0, 5.15, 0, 4.7, 0.2, 4.7, st, CUT); S.box(0, 3.58, 0, 4.3, 0.06, 4.3, 0x4a3a32, 0);
  stage(S, 0, 0, 5.2, 5.8, 1.95, 1.9, 8, st, CUT, { turn: T }); stage(S, 0, 0, 5.8, 7.3, 1.65, 1.65, 8, 0x5d7c90, G, { turn: T }); for (let i = 0; i < 8; i++) { const a = T + (i * Math.PI) / 4; S.box(Math.cos(a) * 1.72, 6.55, Math.sin(a) * 1.72, 0.34, 1.6, 0.34, st, CUT, 'tb'); } stage(S, 0, 0, 7.3, 7.7, 1.95, 2.1, 8, st, CUT, { turn: T, cap: true }); const g = 0x66756a; stage(S, 0, 0, 7.7, 8.3, 2.05, 1.8, 8, g, 0, { turn: T }); stage(S, 0, 0, 8.3, 8.85, 1.8, 1.2, 8, g, 0, { turn: T }); stage(S, 0, 0, 8.85, 9.1, 1.2, 0.25, 8, g, 0, { turn: T, cap: true }); S.cyl(0, 0, 9.1, 9.7, 0.05, 0.02, 5, g);
}
/** 1157 W Diversey: the round corner of the flatiron, from the shop up, its windows between bands of cream terra cotta. */
export function flat1157(k: Kit) { turret(k, -693.6, -1384.3, k.ground(-698, -1386), { r: 2.2, n: 12, y0: 4.7, y1: 23.2, sills: [5.7, 8.8, 11.9, 15, 18.1, 21.0], h: 1.9, body: 0xc9b68e, trim: 0xd9caa4, panel: 0xc9b68e, frame: 0x2a2c2e, to: Math.PI, bowl: 0.8, crown: 'flat', plain: true, span: 2.1 }); }
export function photo(g: Game) {
  clearWall(g, -304.3, -1351.1, -304.3, -1336.8, 3.2, { trees: false }); group(g, 'dp-sh2741', -305, -1344, 230, sheffield2741); clearWall(g, 938.4, 174.6, 942.5, 174.6, 1.5, { trees: false }); group(g, 'le-ar356', 941, 173, 230, lantern356); group(g, 'dp-dv1157', -693, -1384, 260, flat1157);
  clearWall(g, 1098.35, -558.4, 1098.35, -577.5, 3, { trees: false }); group(g, 'le-lpw2344', 1097, -568, 260, lpw2344); group(g, 'le-cl2159', 994, -207, 230, clark2159);
  clearWall(g, 1050.15, -69.9, 1067.1, -29.6, 3.4, { trees: false }); clearWall(g, 824, -524.3, 820.3, -531.9, 1.6, { trees: false }); g.world.cut(812, -523.6);
  quarter(g, 'le-clark21', 1059, -50, [['le-cl2105', 1056, -55, 240, clark2105], ['le-cl2103', 1066, -34, 260, clark2103]]); group(g, 'le-cl2338', 815, -524, 'chunk', clark2338);
  for (const [a, b, c, d] of [[618.4, -91.3, 610.1, -98.8], [580.7, -126.4, 574.6, -133.7], [563.7, -144, 559.9, -147.9], [531.9, -83.9, 532.9, -72.5]]) clearWall(g, a, b, c, d, 3, { plants: true });
  clearWall(g, 662.2, -45.7, 653.6, -53.5, 2.6); clearWall(g, 121.1, 620, 120.4, 589.5, 4.5);
  quarter(g, 'le-glass', 588, -118, [['le-glasshouses', 590, -115, 220, glass]]); group(g, 'le-l2114', 658, -50, 230, n2114); group(g, 'le-hw1818', 121, 605, 240, n1818);
}
