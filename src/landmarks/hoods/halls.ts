import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { each, mine, win } from '../exteriors/facade';
import { vacate } from '../exteriors/house';
import { clearWall, group, quarter, type Kit, type Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { plain, rnd, stoop, words } from '../exteriors/townhouses';
import { RING } from './halls.data';
import { goodsOf, inside, type Inside } from './northcenter-shops';

/** Large halls: works, warehouses, garages for trucks, showrooms. The rules give a long hall one bay over and over, with the name of its company on every corner; here every
 *  wall that looks at a street is written down bay by bay. In the frame of a wall +x points out of it and the reader's left is +z. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS, SHEET = M.CORRUGATED;

/** A stretch of a front. `s` has one letter a bay from the reader's left to the right, the upper floor first, floors parted by `|`:
 *  w steel window, W one with a round head, h strip of glass under the roof, R low ribbon of glass that runs on into the next bay, b glass blocks, x window bricked up, k small office window, G glass from floor to ceiling, s shop window,
 *  o way in with glass and a canopy, p steel door, g gate for cars, d dock for trucks, l louver, v open deck behind parapets, r round window, u pair of sashes, q the same in a square bay, t front door of a town house on its steps, a its garage, . bare wall. `n`: how wide it is against the others, the bays of its first floor without it.
 *  `up`: its wall ends that much higher or lower, in one step or as a curve over the roof trusses. */
export interface Seg { s: string; n?: number; wall?: number; code?: number; up?: number; bow?: boolean; base?: number; door?: number; cap?: number }
export interface Hall {
  id: string; /** What it is and what that rests on. */ what: string; ring: string; h: number; wall: number; code?: number; side?: number; sideCode?: number; roof?: number;
  coping?: number; trim?: number; frame?: number; /** Paint of gates and doors, in turn. */ doors?: number[]; /** Height of the upper floors over the ground. */ levels?: number[];
  /** Piers between the bays: how wide, how far out. */ pier?: [number, number]; /** Seams between slabs of concrete. */ seams?: boolean; /** Bands along the fronts: bottom, height, colour. */ bands?: [number, number, number][];
  base?: number; baseH?: number; glass?: number; fronts: Record<number, string | Seg[]>; /** Coolers and vents on the roof. */ units?: number; /** What stands behind the shop windows, or it is drawn by lot. */ goods?: Inside;
  /** Names: edge, place along it from the reader's left (0 to 1), height, size, letters, ground (none: letters cut out). */ signs?: [number, number, number, number, number, string, string, string][];
}

const sheet = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => { if (hi > lo) S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m); };
const within = (r: XZ[], x: number, z: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

/** One bay between z = a and b from y0 to y1; `g` is the ground before it. */
function bay(p: Place, S: Shape, c: string, a: number, b: number, y0: number, y1: number, g: number, seed: number, o: Hall, wall: number, door: number) {
  const w = b - a, m = (a + b) / 2, H = y1 - y0, low = y0 < 0.01, lo = low ? g : y0, frame = o.frame ?? 0x33383a, trim = o.trim ?? 0xbdb4a1, glass = o.glass ?? 0x262f34, lit = rnd(seed) > 0.55, X = 0.02;
  const pane = (z: number, u: number, y: number, h: number, cols: number, rows: number, sill = true, head = 0.16) => { if (u < 0.4 || h < 0.4) return; win(S, X, y, z, u, h, { cols, rows, frame, sill, glass, lit, trim, head, bar: 0.1 }); };
  const slab = (z: number, u: number, y: number, h: number, t: number, col: number) => S.box(t / 2, y + h / 2, z, t, h, u, col, CUT, 'k');
  switch (c) {
    case 'w': case 'W': { const u = Math.min(w - 0.9, c === 'W' ? 2.3 : 5.4), y = lo + (low ? 1.15 : 0.75), h = Math.min(y1 - y - 0.75, 2.9); if (c === 'W') win(S, X, y, m, u, h, { cols: Math.max(2, Math.round(u / 1.1)), rows: 3, frame, glass, lit, trim, arch: true, bar: 0.1 }); else pane(m, u, y, h, Math.max(2, Math.round(u / 1.3)), h > 1.9 ? 3 : 2); break; }
    case 'h': { const h = Math.min(1.15, H * 0.4), y = y1 - h - 0.7, u = w - 0.8; pane(m, u, y, h, Math.max(2, Math.round(u / 1.2)), 1, true, 0); break; }
    case 'R': { const y = lo + 1.5, h = Math.min(1.05, H - 2.4); sheet(S, X, a, b, y - 0.08, y + h + 0.08, frame); sheet(S, X + 0.02, a, b, y, y + h, glass, lit ? M.WINDOW : G); const n = Math.max(1, Math.round(w / 1.5)); for (let i = 0; i < n; i++) sheet(S, X + 0.04, a + (w * i) / n - 0.05, a + (w * i) / n + 0.05, y, y + h, frame); S.box(0.06, y - 0.16, m, 0.14, 0.14, w, trim, CUT, 'k'); break; }
    case 'b': { const u = Math.min(w - 1, 4.4), y = lo + (low ? 1.2 : 0.8), h = Math.min(y1 - y - 0.8, 2.5); sheet(S, X + 0.02, m - u / 2, m + u / 2, y, y + h, 0x8a9a97, lit ? M.WINDOW : M.GLOSS); for (let i = 1; i < 8; i++) sheet(S, X + 0.03, m - u / 2 + (u * i) / 8 - 0.015, m - u / 2 + (u * i) / 8 + 0.015, y, y + h, 0x6b7c7a); for (let i = 1; i < 5; i++) sheet(S, X + 0.03, m - u / 2, m + u / 2, y + (h * i) / 5 - 0.015, y + (h * i) / 5 + 0.015, 0x6b7c7a); slab(m, u + 0.3, y - 0.16, 0.16, 0.12, trim); pane(m, Math.min(1.2, u * 0.3), y + h * 0.45, h * 0.35, 1, 1, false, 0); break; }
    case 'x': { const u = Math.min(w - 1, 4.4), y = lo + (low ? 1.2 : 0.8), h = Math.min(y1 - y - 0.8, 2.5), k = ((wall >> 16) & 255) > 150 ? 0xa89a86 : 0x94604c; sheet(S, X, m - u / 2, m + u / 2, y, y + h, k, B); slab(m, u + 0.3, y - 0.16, 0.16, 0.14, trim); slab(m, u + 0.5, y + h, 0.24, 0.08, trim); break; }
    case 'k': { const n = w > 4.4 ? 2 : 1; for (let i = 0; i < n; i++) pane(m + (n === 2 ? (i ? -1 : 1) * w * 0.24 : 0), Math.min(1.5, w / n - 0.7), lo + (low ? 1.1 : 0.9), Math.min(1.55, H - 1.9), 2, 1); break; }
    case 'G': { const u = w - 0.3; sheet(S, X, a + 0.15, b - 0.15, lo + 0.12, y1 - 0.4, glass, lit ? M.WINDOW : G); const n = Math.max(1, Math.round(u / 1.9)), rows = Math.max(1, Math.round((H - 0.5) / 2.2)); for (let i = 0; i <= n; i++) { const z = a + 0.15 + (u * i) / n; S.box(0.06, (lo + y1 - 0.28) / 2, z, 0.1, y1 - lo - 0.5, 0.13, frame, 0, 'ktb'); } for (let i = 0; i <= rows; i++) S.box(0.06, lo + 0.14 + ((y1 - lo - 0.55) * i) / rows, m, 0.1, 0.12, u, frame, 0, 'k'); break; }
    case 's': { const u = w - 0.7, y = lo + 0.55, h = Math.min(2.5, H - 1.3); slab(m, u + 0.1, lo - 0.3, 0.8, 0.08, frame); pane(m, u, y, h, Math.max(1, Math.round(u / 1.6)), 1, false, 0); inside(p, o.goods ?? goodsOf('', seed), 0.05, y + 0.05, y + h - 0.05, m - u / 2, m + u / 2, seed % 3); break; }
    case 'o': { const u = Math.min(w - 0.5, 3.2); sheet(S, X, m - u / 2, m + u / 2, lo - 0.3, lo + 3, frame); win(S, X + 0.02, lo + 0.04, m, Math.min(2, u - 0.3), 2.2, { cols: 2, rows: 1, frame: 0x9aa0a2, sill: false, glass, lit: true, bar: 0.09 }); win(S, X + 0.02, lo + 2.36, m, u - 0.25, 0.5, { cols: 3, rows: 1, frame: 0x9aa0a2, sill: false, glass, lit: true }); S.box(0.7, lo + 3.12, m, 1.4, 0.2, u + 0.7, o.trim ?? 0x3a3e40, 0); S.box(0.06, lo + 1.05, m - 0.08, 0.05, 0.5, 0.04, 0xd8d8d2, M.METAL); break; }
    case 'p': { sheet(S, X, m - 0.62, m + 0.62, lo - 0.3, lo + 2.3, trim, CUT); S.box(0.05, lo + 1.06, m, 0.06, 2.1, 0.98, door, 0, 'k'); S.box(0.1, lo + 1.02, m - 0.36, 0.06, 0.06, 0.12, 0xc9c9c2, M.METAL); S.box(0.16, lo + 2.62, m, 0.3, 0.14, 0.26, 0x34383a); sheet(S, X + 0.16 + 0.16, m - 0.1, m + 0.1, lo + 2.56, lo + 2.62, 0xffe6b8, M.LAMP); if (w > 4.6) pane(a + w * 0.2, 1.1, lo + 1.3, 1.1, 2, 1); break; }
    case 'g': { const u = Math.min(w - 1, 4.2), h = Math.min(4, y1 - lo - 0.9); for (const s of [1, -1]) { S.box(0.07, lo + h / 2, m + s * (u / 2 + 0.11), 0.14, h, 0.22, trim, CUT, 'k'); S.cyl(0.32, m + s * (u / 2 + 0.12), lo - 0.2, lo + 1, 0.09, 0.09, 6, 0xd9a521); } slab(m, u + 0.6, lo + h, 0.26, 0.16, trim); sheet(S, X + 0.01, m - u / 2, m + u / 2, lo - 0.3, lo + h, door, SHEET); if (rnd(seed + 3) > 0.45) for (let i = 0; i < 3; i++) sheet(S, X + 0.03, m - u * 0.34 + i * u * 0.25, m - u * 0.34 + i * u * 0.25 + u * 0.17, lo + 1.45, lo + 1.85, 0x2c353b, G); break; }
    case 'd': { const u = Math.min(w - 1, 2.7), y = lo + 1.15, h = Math.min(2.9, y1 - y - 0.6); sheet(S, X, m - u / 2 - 0.35, m + u / 2 + 0.35, lo - 0.3, y, 0x8d887d, CUT); for (const s of [1, -1]) { S.box(0.18, y + h / 2, m + s * (u / 2 + 0.17), 0.36, h + 0.3, 0.34, 0x1d1f20, 0, 'k'); S.box(0.12, y - 0.28, m + s * u * 0.36, 0.24, 0.45, 0.26, 0x151617); } S.box(0.18, y + h + 0.18, m, 0.36, 0.36, u + 0.68, 0x1d1f20); sheet(S, X + 0.02, m - u / 2, m + u / 2, y, y + h, door, SHEET); S.box(0.14, y + h + 0.6, m + u * 0.4, 0.26, 0.14, 0.24, 0x34383a); break; }
    case 'u': pane(m, Math.min(w - 0.7, 1.75), lo + (low ? 1.5 : 0.7), Math.min(1.5, H - 1.2), 2, 1, true, 0.22); break;
    case 'q': { const u = Math.min(w - 0.4, 2.5), d = 0.62, f = low ? lo - 0.3 : lo; S.box(d / 2, (f + y1) / 2, m, d, y1 - f, u, wall, B, 'kb'); S.box(d / 2 + 0.03, y1 - 0.12, m, d + 0.12, 0.24, u + 0.14, trim, CUT, 'k'); win(S, d + 0.01, lo + (low ? 1.45 : 0.6), m, u - 0.5, Math.min(1.55, H - 1.25), { cols: 2, rows: 1, frame, glass, lit, trim, bar: 0.09 }); break; }
    case 't': { const y = lo + 0.74, u = Math.min(w - 0.3, 1.9); stoop(p, S, m, 1.7, y, 0xb9b1a0); S.box(0.06, y + 1.35, m, 0.12, 2.7, u, trim, CUT, 'k'); win(S, 0.13, y + 2.18, m, 1.05, 0.36, { cols: 1, rows: 1, frame, sill: false, glass, lit: true }); S.box(0.15, y + 1.05, m, 0.06, 2.1, 1, door, 0, 'k'); S.box(0.19, y + 1, m - 0.36, 0.05, 0.08, 0.08, 0xc9a53a, M.METAL); S.box(0.35, y + 2.78, m, 0.7, 0.14, u + 0.2, trim, CUT); S.box(0.16, y + 1.8, m + u / 2 - 0.16, 0.12, 0.26, 0.14, 0xffe6b8, M.LAMP); break; }
    case 'a': { const u = Math.min(w - 0.7, 2.7); S.box(0.05, lo + 1.15, m, 0.1, 2.3, u + 0.24, trim, 0, 'k'); sheet(S, 0.11, m - u / 2, m + u / 2, lo - 0.2, lo + 2.2, door); for (let i = 1; i < 4; i++) sheet(S, 0.12, m - u / 2, m + u / 2, lo + i * 0.55 - 0.02, lo + i * 0.55 + 0.02, 0x6d6f6b); break; }
    case 'l': { const u = Math.min(w - 1.2, 3), y = y1 - 2.3, h = 1.5; sheet(S, X, m - u / 2, m + u / 2, Math.max(lo + 0.5, y), y + h, 0x6d706d, M.LOUVER); break; }
    case 'v': { for (let y = lo + 1.3; y + 1.7 < y1; y += 3.3) sheet(S, X, a, b, y, y + 1.6, 0x24282a); break; }
    case 'r': { const r = Math.min(w * 0.3, 0.9), y = lo + H * 0.6; S.disc(X + 0.03, y, m, r, 18, glass, G); break; }
  }
}

/** Draw a hall from its outline. */
export function hall(k: Kit, o: Hall) {
  const { ring } = RING[o.ring], n = ring.length, cx = ring.reduce((s, q) => s + q[0], 0) / n, cz = ring.reduce((s, q) => s + q[1], 0) / n;
  // It stands as high as the walks before its fronts are on the average.
  const out = (i: number, t: number, d = 1.2): XZ => { const a = ring[i], b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * d, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * d]; };
  const E = Object.keys(o.fronts).map(Number), y = E.flatMap((i) => [0.2, 0.5, 0.8].map((t) => k.ground(...out(i, t)))).reduce((s, v) => s + v, 0) / (E.length * 3), p = k.at(cx, cz, 0, y), r = mine(p, ring), { h, code = B, side = 0x9b8676, sideCode = code, coping = 0xb9b2a2, doors = [0x6a7378, 0x54646b, 0x8a8f8c] } = o, T = h - 0.7;
  // From the steps of a town house to the sidewalk.
  const walk = (S: Shape, z: number, l: number, i: number) => { for (let d = 1.9; d < 11; d += 0.5) { const [X, Z] = out(i, 0.5 - z / l, d + 0.25), q = k.g.world.surface(X, Z); if (q.cls !== C.LAWN) return; S.box(d + 0.25, q.y - y + 0.01, z, 0.52, 0.07, 1.25, 0xb7b2a6, CUT, 'b'); } };
  each(p, r, (S, l, i) => {
    const f = o.fronts[i], up0: [number, number, number][] = [];
    if (!f) {
      sheet(S, 0, -l / 2, l / 2, -1.4, h, side, sideCode); up0.push([-l / 2, l / 2, 0]);
      if (sideCode === B) for (let e = 0, m = Math.floor(l / 7); e < m; e++) if (rnd(i * 31 + e) > 0.35) plain(S, Math.min(h - 2.6, 1.9), -l / 2 + (l * (e + 0.5)) / m, 1.5, 1.2, rnd(i + e * 3) > 0.6);
      if (sideCode === SHEET) sheet(S, 0.02, -l / 2, l / 2, -1.4, 1.2, 0x8f8a7f, CUT);
    } else {
      const segs: Seg[] = typeof f === 'string' ? [{ s: f }] : f, size = (q: Seg) => q.n ?? Math.max(...q.s.split('|').map((v) => v.length)), sum = segs.reduce((s, q) => s + size(q), 0); let z = l / 2, seed = i * 37 + (o.h * 10 | 0);
      const ground = (at: number) => Math.max(-1, Math.min(1.2, k.ground(...out(i, 0.5 - at / l)) - y));
      for (const q of segs) {
        const u = (l * size(q)) / sum, z1 = z, z0 = z - u, m = (z0 + z1) / 2, wall = q.wall ?? o.wall, cd = q.code ?? code, up = q.up ?? 0, floors = q.s.split('|').reverse(), top = h + (q.bow ? 0 : up), Y = [0, ...(o.levels ?? []).slice(0, floors.length - 1), h + Math.min(0, up)]; if (Y.length < floors.length + 1) for (let j = 1; j < floors.length; j++) Y[j] = (h * j) / floors.length; Y[floors.length] = h + Math.min(0, up);
        sheet(S, 0, z0, z1, -1.4, top, wall, cd); up0.push([z0, z1, q.bow ? 0 : up]);
        if (q.bow) { const N = 10, R = (t: number) => h + up * (1 - (2 * t - 1) ** 2); for (let j = 0; j < N; j++) { const s = j / N, e = (j + 1) / N, za = z0 + u * s, zb = z0 + u * e; S.quad([0, h, zb], [0, h, za], [0, R(s), za], [0, R(e), zb], wall, cd); S.quad([-0.3, h, za], [-0.3, h, zb], [-0.3, R(e), zb], [-0.3, R(s), za], wall, cd); S.quad([0.06, R(e), zb], [0.06, R(s), za], [-0.34, R(s), za], [-0.34, R(e), zb], q.cap ?? coping, CUT); } }
        const base = q.base ?? o.base; if (base !== undefined) sheet(S, 0.012, z0, z1, -1.4, o.baseH ?? 1, base, cd);
        for (const [y0, t, c] of o.bands ?? []) if (y0 < top) S.box(0.05, y0 + t / 2, m, 0.1, t, u, c, CUT, 'k');
        floors.forEach((row, j) => { const w = u / row.length; [...row].forEach((c, e) => { const zb = z1 - w * e, za = zb - w; seed++; if (c === 't') walk(S, (za + zb) / 2, l, i); if (c !== '.') bay(p, S, c, za, zb, Y[j], Y[j + 1], ground((za + zb) / 2), seed, o, wall, q.door ?? doors[(seed * 7) % doors.length]); }); });
        const row = floors[0].length, w = u / row; if (o.pier) for (let e = 0; e <= row; e++) S.box(o.pier[1] / 2, top / 2 - 0.35, Math.max(-l / 2 + o.pier[0] / 2, Math.min(l / 2 - o.pier[0] / 2, z1 - w * e)), o.pier[1], top + 0.3, o.pier[0], wall, cd, 'k');
        if (o.seams) for (let e = 1; e < row; e++) sheet(S, 0.012, z1 - w * e - 0.025, z1 - w * e + 0.025, -1, top, 0x77756e);
        if (segs.length > 1 && z0 > -l / 2 + 0.1) sheet(S, 0.015, z0 - 0.03, z0 + 0.03, -1, h, 0x5f5a52);
        z = z0;
      }
    }
    for (const [z0, z1, up] of up0) { const t = h + up; S.quad([-0.3, T, z0], [-0.3, T, z1], [-0.3, t, z1], [-0.3, t, z0], side, sideCode); if (up > 0) for (const e of [z0, z1]) S.quad([0, h, e], [-0.3, h, e], [-0.3, t, e], [0, t, e], side, sideCode, true); S.box(-0.14, t + 0.04, (z0 + z1) / 2, 0.42, 0.1, z1 - z0, coping, CUT); }
    p.fence(r[i][0], r[i][1], r[(i + 1) % n][0], r[(i + 1) % n][1], T - 0.2, h + 0.05);
    for (const [e, t, sy, w, H, text, fg, bg] of o.signs ?? []) if (e === i) { const z = l / 2 - l * t, x = (o.pier?.[1] ?? 0) + 0.08; if (bg) S.box(x / 2, sy, z, x, H + 0.1, w + 0.1, parseInt(bg.slice(1), 16), 0, 'k'); words(p, text, x + 0.02, sy, z, w, H, fg, bg || '#0000', { weight: 700 }); }
  });
  flat(p.draw, r, T, o.roof ?? 0xb9b5aa, CUT); p.block(r, -1.4, T);
  const X = r.map((q) => q[0]), Z = r.map((q) => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
  for (let i = 0, c = 0; i < 80 && c < (o.units ?? 0); i++) { const x = x0 + (x1 - x0) * rnd(i * 7 + h), z = z0 + (z1 - z0) * rnd(i * 13 + h * 3); if (![[2, 2], [-2, 2], [2, -2], [-2, -2]].every(([u, v]) => within(r, x + u, z + v))) continue; c++; if (c % 3) { p.draw.box(x, T + 0.75, z, 2.4, 1.3, 1.6, 0xb4b5b0, 0, 'b'); p.draw.box(x, T + 0.75, z, 2.44, 0.7, 1.3, 0x7d807d, M.LOUVER, 'tb'); } else { p.draw.cyl(x, z, T, T + 0.9, 0.35, 0.35, 8, 0x9da09c); p.draw.cyl(x, z, T + 0.9, T + 1.15, 0.6, 0.45, 8, 0x8a8d89); } }
}

/** Take the mapped buildings away and draw the halls instead. Those that stand close together have their names and shop windows on one sheet. */
export function halls(g: Game, list: Hall[]) {
  const near: { x: number; z: number; of: Parameters<typeof quarter>[4] }[] = [];
  for (const o of list) {
    const { at, ring: r } = RING[o.ring], x = r.reduce((s, q) => s + q[0], 0) / r.length, z = r.reduce((s, q) => s + q[1], 0) / r.length; vacate(g, r, at); g.world.cut(at[0], at[1]);
    // No fence of the map before gates and doors.
    for (const i of Object.keys(o.fronts).map(Number)) { const f = o.fronts[i], a = r[i], b = r[(i + 1) % r.length]; if (/[gdosGta]/.test(typeof f === 'string' ? f : f.map((q) => q.s).join(''))) clearWall(g, a[0], a[1], b[0], b[1], 3.5, { trees: false, furniture: false, cars: false }); }
    const c = near.find((q) => Math.hypot(q.x - x, q.z - z) < 170) ?? (near.push({ x, z, of: [] }), near[near.length - 1]); c.of.push([`hall-${o.id}`, x, z, 'chunk', (k) => hall(k, o)]);
  }
  near.forEach((q) => (q.of.length > 1 ? quarter(g, `halls-${q.of[0][0]}-`, q.x, q.z, q.of) : group(g, ...q.of[0])));
}
