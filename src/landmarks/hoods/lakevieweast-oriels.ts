import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { each, win } from '../exteriors/facade';
import { group, type Kit, type Place } from '../exteriors/kit';
import { flat, pitched, type XZ } from '../exteriors/roofs';
import { doors, iron, rim } from '../exteriors/townhouses';
import { arc, lot, sheet } from './northcenter-parts';
import { ORIELS } from './lakevieweast-oriels.data';
import { decks } from './lakevieweast-decks';

/** What people know the corners and flats of Lake View by: oriels of painted metal or stone over the shops, round towers at the corner with a cone, small gables, arched doors of stone, iron balconies. They stand
 *  on the walls that a page of the book gives (`made`), each house is a line of data after a street photo. In the frame of a front z runs to the reader's left; `t` is metres from its left end. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x2b2c2e, STONE = 0xcfc5ae, GLASS = 0x27303a;
export interface Oriel { t: number; w: number; /** How far it stands out. */ d?: number; y: [number, number]; /** Sills of its windows, and how high these are. */ ys: number[]; h?: number; c: number; /** Panels under the windows. */ b?: number; trim?: number; frame?: number; code?: number;
  /** Three sides, or a round of so many. */ n?: number; /** At the corner, 1 left and -1 right: `w` is how wide it is across, `cx` how far its middle stands before the wall. */ at?: 1 | -1; cx?: number; /** It stands on the ground. */ foot?: true; top?: 'cone' | 'dome' | 'gable' | 'crest'; up?: number; tc?: number }
export interface Gable { t: number; w: number; y: number; h: number; c: number; code?: number; roof?: number; eye?: 'round' | 'pair' | 'none'; deep?: number }
export interface Arch { t: number; w: number; h: number; c: number; leaf?: number; /** A flat stone porch before it: two columns and a beam. */ porch?: true }
export interface Rail { t: number; w: number; ys: number[]; d?: number; c?: number; /** A door behind each. */ door?: true }
export interface Panel { t: number; w: number; y: [number, number]; c: number; code?: number; x?: number }
export interface Climb { t: number; w: number; y: number; out: number; c: number }
export interface House { a: XZ; b: XZ; y: number; oriels?: Oriel[]; gables?: Gable[]; arches?: Arch[]; rails?: Rail[]; panels?: Panel[]; climbs?: Climb[]; /** Round windows in a square of stone: from the left end, height, radius. */ /** Cloth over the shop, striped with a second colour: foot of the wall end, how far it drops and stands out. */ cloths?: { t: number; w: number; y: number; drop: number; out: number; c: number; c2?: number }[]; /** A steep strip of roof on the edge of the wall, with dormers. */ steeps?: { t: number; w: number; y: number; h: number; c: number; n?: number; round?: true }[]; /** Dark timber on plaster. */ timbers?: { t: number; w: number; y: [number, number]; c: number }[]; eyes?: [t: number, y: number, r: number][]; /** A band along the whole edge of the roof: foot, height, how far out. */ crown?: [y: number, h: number, d: number, c: number] }

function oriel(p: Place, L: number, o: Oriel, seed: number) {
  const { w, d = 0.85, y: [y0, y1], ys, h = 1.85, c, b, trim = STONE, frame = DARK, code = 0, n = 3, up = 0, tc = 0x4a4c50 } = o, z = L / 2 - o.t; let r: XZ[];
  if (o.at) { const R = w / 2, zc = o.cx === undefined ? o.at * (L / 2 - R * 0.35) : z, x0 = o.cx ?? -R * 0.35, k = Math.max(8, n); r = Array.from({ length: k }, (_, i): XZ => { const a = ((i + 0.5) * Math.PI * 2) / k; return [x0 + Math.sin(a) * R, zc + Math.cos(a) * R]; }); }
  else if (n === 3) { const s = Math.min(w * 0.3, d * 0.85); r = [[0, z + w / 2], [d, z + w / 2 - s], [d, z - w / 2 + s], [0, z - w / 2]]; }
  else r = Array.from({ length: n + 1 }, (_, i): XZ => { const a = (Math.PI * i) / n; return [Math.sin(a) * d, z + (Math.cos(a) * w) / 2]; });
  const S = p.frame().draw, N = r.length, cx = r.reduce((s, q) => s + q[0], 0) / N, cz = r.reduce((s, q) => s + q[1], 0) / N, foot = o.foot ? -0.6 : y0;
  const out = (q: XZ, m: XZ) => !o.at || (q[0] + m[0]) / 2 > 0.02 || Math.abs((q[1] + m[1]) / 2) > L / 2 + 0.02;
  each(p, r, (E, l, i) => {
    if (!o.at && i === N - 1 || !out(r[i], r[(i + 1) % N])) return; sheet(E, 0, foot, y1, -l / 2, l / 2, c, code);
    if (l > 0.55) ys.forEach((s, j) => { win(E, 0.01, s, 0, Math.min(l > 2.4 ? 1.9 : 1.35, l - 0.22), h, { cols: l > 2.1 ? 2 : 1, rows: 2, frame, trim, sill: false, glass: GLASS, lit: lot(seed + s + i) < 0.35 }); if (b !== undefined) { const lo = j ? ys[j - 1] + h + 0.3 : y0 + 0.16, hi = s - 0.26; if (hi - lo > 0.2) sheet(E, 0.02, Math.max(lo, hi - 0.95), hi, -l / 2 + 0.12, l / 2 - 0.12, b); } });
  });
  const band = b ?? trim; for (const s of ys) rim(S, r, s - 0.2, s - 0.06, 0.07, 0, trim, 0); rim(S, r, y1 - 0.42, y1 - 0.2, 0.1, 0, band, 0); rim(S, r, y1 - 0.2, y1, 0.26, 0.02, c, 0); flat(S, r, y1 - 0.01, c);
  if (!o.foot) { rim(S, r, y0, y0 + 0.14, 0.08, 0, trim, 0); const q = r.map(([x, u]): XZ => [o.at ? cx + (x - cx) * 0.62 : x * 0.35, cz + (u - cz) * 0.62]); r.forEach((a, i) => { const e = (i + 1) % N; if (!o.at && i === N - 1) return; S.quad([a[0], y0, a[1]], [q[i][0], y0 - 0.55, q[i][1]], [q[e][0], y0 - 0.55, q[e][1]], [r[e][0], y0, r[e][1]], c, 0, true); }); flat(S, [...q].reverse(), y0 - 0.55, c); }
  const over = (e: number): XZ[] => r.map(([x, u]) => { const l = Math.hypot(x - cx, u - cz) || 1; return [x + ((x - cx) / l) * e, u + ((u - cz) / l) * e]; }), tip = (q: XZ[], ya: number, k: number, yb: number) => q.forEach((a, i) => { const e = q[(i + 1) % q.length], m = (v: XZ): number[] => [cx + (v[0] - cx) * k, yb, cz + (v[1] - cz) * k]; S.quad([a[0], ya, a[1]], [e[0], ya, e[1]], m(e), m(a), tc, k > 0.02 ? 0 : M.SHINGLE, true); });
  if (o.top === 'cone') { tip(over(0.24), y1 - 0.02, 0.01, y1 + up); S.box(cx, y1 + up + 0.25, cz, 0.07, 0.6, 0.07, tc); }
  else if (o.top === 'dome') { const q = over(0.1); tip(q, y1, 0.82, y1 + up * 0.38); tip(q.map(([x, u]): XZ => [cx + (x - cx) * 0.82, cz + (u - cz) * 0.82]), y1 + up * 0.38, 0.5, y1 + up * 0.62); tip(q.map(([x, u]): XZ => [cx + (x - cx) * 0.41, cz + (u - cz) * 0.41]), y1 + up * 0.62, 0.01, y1 + up); }
  else if (o.top === 'gable') pitched(S, [d + 0.12, z], [-1.6, z], w / 2 + 0.1, y1, y1 + up, tc, M.SHINGLE, { wall: c, wallCode: code, over: 0.12 });
  else if (o.top === 'crest') { const m = 8; for (let i = 0; i < m; i++) { const u = (i + 0.5) / m, e = Math.sin(Math.PI * u); S.box(d * 0.5, y1 + (up * e) / 2, z + (u - 0.5) * w * 0.9, 0.3, up * e, (w * 0.9) / m + 0.01, c, code, 'b'); } }
  p.frame().block(r, foot, y1);
}
export function front(k: Kit, o: House) {
  const p = k.wall(...o.a, ...o.b, o.y), L = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), H = L / 2, seed = Math.abs(Math.round(o.a[0] * 3 + o.a[1])) % 89, S: Shape = p.draw;
  if (o.crown) { const [y, h, d, c] = o.crown; S.box(d / 2, y + h * 0.7, 0, d, h * 0.6, L - 0.06, c, 0, 'k'); S.box(d * 0.3, y + h * 0.2, 0, d * 0.6, h * 0.4, L - 0.06, c, 0, 'k'); const n = Math.round(L / 0.7); for (let i = 0; i < n; i++) S.box(d * 0.42, y + h * 0.26, H - (L * (i + 0.5)) / n, d * 0.7, h * 0.34, 0.16, c, 0, 'kt'); }
  for (const g of o.cloths ?? []) { const z1 = H - g.t + g.w / 2, n = g.c2 === undefined ? 1 : Math.max(3, Math.round(g.w / 0.7)), T = p.thin; for (let i = 0; i < n; i++) { const u = z1 - (g.w * i) / n, v = z1 - (g.w * (i + 1)) / n, k = i % 2 ? g.c2! : g.c, y = g.y - g.drop; T.quad([0.1, g.y, u], [g.out, y, u], [g.out, y, v], [0.1, g.y, v], k, M.FABRIC); T.quad([g.out, y, u], [g.out, y - 0.26, u], [g.out, y - 0.26, v], [g.out, y, v], k, M.FABRIC); } for (const e of [z1, z1 - g.w]) T.quad([0.1, g.y, e], [0.1, g.y - g.drop, e], [g.out, g.y - g.drop, e], [g.out, g.y - g.drop, e], g.c, M.FABRIC); }
  for (const g of o.steeps ?? []) { const z = H - g.t, a = z + g.w / 2, b = z - g.w / 2; S.quad([0.28, g.y, a], [0.28, g.y, b], [-0.75, g.y + g.h, b], [-0.75, g.y + g.h, a], g.c, M.SHINGLE, true); S.box(-1.4, g.y + g.h / 2 - 0.1, z, 1.3, g.h, g.w - 0.1, g.c, 0, 'b'); S.box(0.16, g.y - 0.06, z, 0.36, 0.16, g.w, STONE, 0, 'k'); for (let i = 0; i < (g.n ?? 0); i++) { const e = a - (g.w * (i + 0.5)) / g.n!, w = Math.min(1.7, g.w / g.n! - 0.6), h = g.h * 0.72; S.box(-0.2, g.y + h / 2 + 0.1, e, 0.8, h, w + 0.4, STONE, 0, 'b'); win(S, 0.21, g.y + 0.3, e, w, h - 0.4, { cols: 2, rows: 2, frame: DARK, trim: STONE, sill: false, glass: GLASS, arch: g.round }); } }
  for (const g of o.timbers ?? []) { const z1 = H - g.t + g.w / 2, n = Math.max(2, Math.round(g.w / 1.05)); for (const y of [g.y[0], g.y[1]]) S.box(0.04, y, z1 - g.w / 2, 0.1, 0.2, g.w, g.c, 0, 'k'); for (let i = 0; i <= n; i++) S.box(0.04, (g.y[0] + g.y[1]) / 2, z1 - (g.w * i) / n, 0.1, g.y[1] - g.y[0], 0.16, g.c, 0, 'k'); }
  for (const [t, y, r] of o.eyes ?? []) { sheet(S, 0.09, y - r * 1.6, y + r * 1.6, H - t - r * 1.6, H - t + r * 1.6, STONE, CUT); S.disc(0.11, y, H - t, r, 18, DARK); S.disc(0.13, y, H - t, r * 0.9, 18, 0x39434a, M.GLASS); for (const s of [0, 1]) S.box(0.15, y, H - t, 0.03, s ? r * 1.8 : 0.08, s ? 0.08 : r * 1.8, DARK); }
  for (const g of o.panels ?? []) sheet(S, g.x ?? 0.03, g.y[0], g.y[1], H - g.t - g.w / 2, H - g.t + g.w / 2, g.c, g.code ?? 0);
  for (const g of o.gables ?? []) { const z = H - g.t; pitched(S, [0.16, z], [-(g.deep ?? 2.2), z], g.w / 2, g.y, g.y + g.h, g.roof ?? g.c, g.roof === undefined ? 0 : M.SHINGLE, { wall: g.c, wallCode: g.code ?? B, over: 0.14 }); if (g.eye === 'round') { S.disc(0.2, g.y + g.h * 0.4, z, Math.min(0.42, g.h * 0.24) + 0.1, 12, STONE); S.disc(0.23, g.y + g.h * 0.4, z, Math.min(0.42, g.h * 0.24), 12, 0x39434a, M.GLASS); } else if (g.eye === 'pair') for (const s of [0.42, -0.42]) win(S, 0.17, g.y + g.h * 0.16, z + s, 0.62, g.h * 0.44, { cols: 1, rows: 2, trim: STONE, frame: DARK }); }
  for (const g of o.arches ?? []) {
    const z = H - g.t, r = g.w / 2, y = g.h - r; sheet(S, 0.05, -0.2, y, z - r, z + r, DARK); for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, e = (Math.PI * (i + 1)) / 8; S.quad([0.05, y, z], [0.05, y, z], [0.05, y + Math.sin(e) * r, z + Math.cos(e) * r], [0.05, y + Math.sin(a) * r, z + Math.cos(a) * r], DARK, 0, true); } arc(S, 0.07, y, z, r, 0.34, g.c, CUT, 9);
    for (const s of [1, -1]) sheet(S, 0.07, -0.2, y, z + (s > 0 ? r : -r - 0.34), z + (s > 0 ? r + 0.34 : -r), g.c, CUT); for (const s of [1, -1]) { sheet(S, 0.075, 0.04, y - 0.06, z + (s * r) / 2 - r * 0.46, z + (s * r) / 2 + r * 0.46, g.leaf ?? 0x6b4a30); sheet(S, 0.09, y * 0.42, y * 0.86, z + (s * r) / 2 - r * 0.28, z + (s * r) / 2 + r * 0.28, 0x39434a, M.GLASS); }
    if (g.porch) { for (const s of [1, -1]) { S.cyl(0.62, z + s * (r + 0.42), 0, g.h + 0.35, 0.19, 0.16, 10, g.c, CUT); p.post(0.62, z + s * (r + 0.42), 0.2, 0, g.h); } S.box(0.45, g.h + 0.6, z, 0.95, 0.5, g.w + 1.5, g.c, CUT, 'k'); S.box(0.5, g.h + 0.92, z, 1.15, 0.16, g.w + 1.8, g.c, CUT, 'k'); }
  }
  for (const g of o.rails ?? []) for (const y of g.ys) { const z = H - g.t, d = g.d ?? 1.2, c = g.c ?? 0x24262a; S.box(d / 2, y - 0.09, z, d, 0.16, g.w, c, 0, 'k'); iron(S, d - 0.04, z - g.w / 2, z + g.w / 2, y, 1.02, c, 0.24); for (const s of [1, -1]) { S.box(d / 2, y + 1.02, z + (s * g.w) / 2, d, 0.06, 0.05, c); S.box(d / 2, y + 0.5, z + (s * g.w) / 2, d, 0.04, 0.04, c); S.beam([0.05, y - 0.9, z + s * (g.w / 2 - 0.2)], [d * 0.85, y - 0.15, z + s * (g.w / 2 - 0.2)], 0.07, c); } if (g.door) doors(S, z, Math.min(1.9, g.w - 0.5), y, 2.2, 2, DARK, lot(seed + y) < 0.4)(0.02); }
  for (const g of o.climbs ?? []) { const z = H - g.t, n = Math.round(g.y / 0.2); for (let i = 0; i < n; i++) S.box(g.out * (1 - (i + 0.5) / n), g.y * ((i + 1) / n) - 0.03, z, g.out / n + 0.04, 0.06, g.w, g.c); for (const s of [1, -1]) { const e = z + (s * g.w) / 2; S.beam([g.out, 0.02, e], [0, g.y - 0.12, e], 0.16, g.c); S.beam([g.out, 1, e], [0, g.y + 0.92, e], 0.07, g.c); S.box(g.out, 0.5, e, 0.1, 1.05, 0.1, g.c, 0, 'b'); } p.block([[0, z + g.w / 2], [g.out, z + g.w / 2], [g.out, z - g.w / 2], [0, z - g.w / 2]], -0.3, g.y * 0.5); }
  (o.oriels ?? []).forEach((q, i) => oriel(p, L, q, seed + i * 5));
}

/** These and the houses with open balconies, one group for a square of 128 m. */
export function oriels(g: Game) {
  const G = new Map<string, [XZ, (k: Kit) => void][]>(), all: [XZ, (k: Kit) => void][] = [...ORIELS.map((d): [XZ, (k: Kit) => void] => [d.a, (k) => front(k, d)]), ...decks(g)];
  for (const d of all) { const n = `lve-fronts${Math.floor(d[0][0] / 128)}:${Math.floor(d[0][1] / 128)}`; (G.get(n) ?? G.set(n, []).get(n)!).push(d); }
  for (const [n, l] of G) group(g, n, Math.round(l.reduce((s, q) => s + q[0][0], 0) / l.length), Math.round(l.reduce((s, q) => s + q[0][1], 0) / l.length), 'chunk', ...l.map((d) => d[1]));
}
