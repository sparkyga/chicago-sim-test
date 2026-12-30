import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, group, quarter, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { bars, front, mute, type W as Win } from './goldcoast-kit';
import { B, CUT, G, hedge, iron } from './lincolneast-kit';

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
export function photo(g: Game) {
  for (const [a, b, c, d] of [[618.4, -91.3, 610.1, -98.8], [580.7, -126.4, 574.6, -133.7], [563.7, -144, 559.9, -147.9]]) clearWall(g, a, b, c, d, 3, { plants: true });
  clearWall(g, 662.2, -45.7, 653.6, -53.5, 2.6); clearWall(g, 121.1, 620, 120.4, 589.5, 4.5);
  quarter(g, 'le-glass', 588, -118, [['le-glasshouses', 590, -115, 220, glass]]); group(g, 'le-l2114', 658, -50, 230, n2114); group(g, 'le-hw1818', 121, 605, 240, n1818);
}
