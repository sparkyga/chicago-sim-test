import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { SANS, box, write, type Kit, type Place } from '../exteriors/kit';
import { DARK, Front } from './photo-kit';

/** The large new buildings of the last twenty years, and the large old ones that were turned into something else. No photo of them may be used, so these are the parts that such buildings have here,
 *  at the places that the permits give: metal bays, balconies with a glass rail, a shop, a lobby and a garage door below. */
const G = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2, SHOP = 4.2;
const sheet = (p: Place, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => p.draw.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);

/** Panes side by side in a dark frame, each a shade of its own, so that they read as glass from across the street too. */
function panes(p: Place, x: number, z: number, y: number, w: number, h: number, cols: number, rows: number, o: { frame?: number; gap?: number; code?: number; tint?: number[] } = {}) {
  const { frame = 0x17181a, gap = 0.1, code = M.GLASS, tint = [0x2a343b, 0x3d4a52, 0x33414a, 0x465156] } = o; sheet(p, x, z - w / 2, z + w / 2, y, y + h, frame);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const a = z - w / 2 + gap / 2 + (w * i) / cols, b = y + gap / 2 + (h * j) / rows; sheet(p, x + 0.025, a, a + w / cols - gap, b, b + h / rows - gap, tint[(i * 7 + j * 3 + Math.floor(Math.abs(y * 3 + z * 5))) % tint.length], code); }
}
/** Letters on a narrow board or, without `bg`, cut out one by one. `z` is its middle, everything in the drawing frame. */
export function letters(p: Place, text: string, w: number, h: number, x: number, y: number, z: number, ink: string, bg?: string) {
  p.board(w, h, (c, W, H) => { if (bg) box(c, 0, 0, W, H, bg); else c.clearRect(0, 0, W, H); write(c, text, W / 2, H / 2, W * (bg ? 0.88 : 0.98), H * (bg ? 0.6 : 0.86), ink, { font: SANS, weight: 700, lit: true }); }, x, y, z, { on: true, cut: !bg, px: 52, key: `wpn:${text}:${w}` });
}

export type Ground = ['shop' | 'lobby' | 'garage' | 'wall' | 'panes', number, string?];
export interface Mid {
  /** Height of the wall, floors with the ground floor, and what the ground floor takes. */ h: number; floors: number; base?: number;
  /** Middles of metal bays and their width; balconies between them. */ bays?: number[]; w?: number; bal?: number[]; bw?: number;
  metal?: number; wall?: number; /** From the reader's left to the right, in shares of the front. */ ground?: Ground[]; /** The first floor with bays. */ from?: number; cap?: number; no?: string; brick?: number;
}
/** What stands before the front of a new block of flats. */
export function mid(k: Kit, a: number, b: number, c: number, d: number, o: Mid) {
  const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b), { h, floors, base = SHOP, bays = [], w = 3.3, bal = [], bw = 2.7, metal = 0x33363a, wall = 0x55524f, ground, from = 1, cap = metal, brick = wall } = o, u = (h - base - 0.8) / (floors - 1), Y = (i: number) => base + u * (i - 1);
  for (const z of bays) {
    const lo = Y(from) + 0.12, hi = Y(floors) + 0.25; D.box(0.32, (lo + hi) / 2, z, 0.64, hi - lo, w, metal, 0, 'k'); p.bump(0, 0.64, z - w / 2, z + w / 2, lo, hi);
    for (let i = from; i < floors; i++) { panes(p, 0.66, z, Y(i) + 0.5, w - 0.5, u - 0.8, 2, 1); panes(p, 0.69, z + (i % 2 ? 1 : -1) * (w - 0.5) / 4, Y(i) + 0.5, (w - 0.5) / 2, 0.75, 1, 1); for (const e of [1, -1]) { p.frame(0.32, 0, z + e * w / 2, -e * Q); sheet(p, 0.02, -0.2, 0.2, Y(i) + 0.55, Y(i) + u - 0.3, 0x2c353b, M.GLASS); p.frame(); } }
    for (let i = from + 1; i < floors; i++) D.box(0.67, Y(i) + 0.18, z, 0.05, 0.12, w, 0x1c1d1f);
  }
  for (const z of bal) for (let i = 1; i < floors; i++) {
    const y = Y(i); D.box(0.68, y - 0.06, z, 1.36, 0.16, bw, 0x8d8a83, CUT); p.bump(0, 1.36, z - bw / 2, z + bw / 2, y - 0.14, y + 0.02);
    D.box(0.07, y + 1.18, z, 0.14, 2.3, 1.9, 0x1b1c1e, 0, 'k'); sheet(p, 0.16, z - 0.86, z - 0.04, y + 0.1, y + 2.24, 0x2f3a41, M.GLASS); sheet(p, 0.16, z + 0.04, z + 0.86, y + 0.1, y + 2.24, 0x2f3a41, M.GLASS);
    D.box(1.32, y + 1.08, z, 0.06, 0.06, bw, 0x1d1e20); for (const e of [1, -1]) D.box(0.68, y + 1.08, z + e * (bw / 2 - 0.03), 1.3, 0.06, 0.06, 0x1d1e20);
    for (const d of [0, 1]) { const a = z - bw / 2 + 0.05 + (d * bw) / 2, b = a + bw / 2 - 0.1; p.thin.quad([1.33, y + 0.1, b], [1.33, y + 0.1, a], [1.33, y + 1.02, a], [1.33, y + 1.02, b], 0x8fa0a4); }
    p.bump(1.28, 1.36, z - bw / 2, z + bw / 2, y, y + 1.1);
  }
  D.box(0.1, h + 0.02, 0, 0.36, 0.2, l + 0.16, cap, 0);
  if (ground) floor(p, l, base, ground, brick, o.no);
  return p;
}
/** The ground floor, laid over the made-up shops of the rules. */
function floor(p: Place, l: number, base: number, ground: Ground[], brick: number, no?: string) {
  const D = p.draw, sum = ground.reduce((s, g) => s + g[1], 0), H = base - 0.15; let z = l / 2; D.box(0.1, base + 0.02, 0, 0.3, 0.3, l + 0.06, 0x2a2b2d);
  for (const [what, share, text] of ground) {
    const w = (l * share) / sum, m = z - w / 2; z -= w; D.box(0.07, H / 2 - 0.2, m, 0.14, H + 0.4, w, brick, M.BRICK, 'kb'); const iw = w - 0.7;
    if (what === 'shop' || what === 'panes') {
      const n = Math.max(1, Math.round(iw / 1.9)), s = iw / n, at = what === 'shop' ? Math.floor(n / 2) : -1; panes(p, 0.15, m, 0.4, iw, 2.6, n, 1, { code: what === 'shop' ? M.WINDOW : M.GLASS, tint: what === 'shop' ? [0x3b3a33, 0x4a453a, 0x35383a] : [0x5e696c, 0x4b575c, 0x6d7573] }); D.box(0.19, 0.2, m, 0.12, 0.42, iw, 0x1d1e20, 0, 'k');
      for (let i = 0; i <= n; i++) D.box(0.2, 1.65, m - iw / 2 + s * i, 0.1, 2.8, 0.08, 0x1d1e20, 0, 'kt'); D.box(0.2, 3.04, m, 0.12, 0.1, iw, 0x1d1e20, 0, 'k'); D.box(0.2, 2.4, m, 0.07, 0.06, iw, 0x1d1e20, 0, 'k');
      if (at >= 0) { const q = m - iw / 2 + s * (at + 0.5); sheet(p, 0.2, q - s / 2 + 0.06, q + s / 2 - 0.06, 0.04, 2.34, 0x39464c, M.GLASS); D.box(0.27, 1.1, q + s * 0.28, 0.06, 0.6, 0.04, 0xb9bbb8, G); }
      if (text) letters(p, text, Math.min(iw, text.length * 0.42 + 0.8), 0.6, 0.3, 3.45, m, '#f2efe6', '#26282b');
    } else if (what === 'lobby') {
      D.box(0.12, 1.9, m, 0.24, 3.8, w - 0.3, 0x8a6242, M.BOARDS, 'kb'); D.box(0.26, 1.3, m, 0.1, 2.6, 2.1, 0x1d1e20, 0, 'kb'); for (const e of [1, -1]) { sheet(p, 0.33, m + e * 0.5 - 0.42, m + e * 0.5 + 0.42, 0.12, 2.4, 0x3a474d, M.WINDOW); D.box(0.38, 1.1, m + e * 0.1, 0.05, 0.7, 0.04, 0xb9bbb8, G); }
      D.box(0.75, 3, m, 1.5, 0.16, Math.min(w, 3.2), 0x26282a); p.bump(0, 1.5, m - Math.min(w, 3.2) / 2, m + Math.min(w, 3.2) / 2, 2.92, 3.08); if (no) letters(p, no, 1.5, 0.5, 0.3, 3.42, m, '#f2efe6');
    } else if (what === 'garage') {
      const g = Math.min(iw, 5.2); D.box(0.17, 1.4, m, 0.08, 2.8, g, 0x6f7376, 0, 'kb'); for (let i = 1; i < 6; i++) D.box(0.215, i * 0.47, m, 0.03, 0.05, g, 0x4e5154, 0, 'kt'); for (let i = 0; i < 4; i++) sheet(p, 0.225, m - g / 2 + (g * (i + 0.18)) / 4, m - g / 2 + (g * (i + 0.82)) / 4, 1.95, 2.28, 0x2b343a, M.GLASS); D.box(0.2, 2.86, m, 0.16, 0.14, g + 0.2, 0x1d1e20); D.ball(0.3, 3.3, m, 0.1, 0.1, 0.1, 6, 0xffb45a, M.LAMP);
    }
  }
}

/** The twins of 2023 and 2025 at 1335 and 1325 N Western: nineteen flats, one shop and nineteen cars each, says the permit. The second has paler metal. */
export function twins(k: Kit) {
  mid(k, -3063.64, 1563.41, -3063.04, 1587.91, { h: 18.4, floors: 5, bays: [9.4, 0, -9.4], w: 3.6, bal: [4.7, -4.7], bw: 3.4, metal: 0x9a6a44, wall: 0x55524f, ground: [['shop', 9], ['lobby', 4], ['panes', 4], ['garage', 6.5]], no: '1335' });
  mid(k, -3062.97, 1591.63, -3062.31, 1619.22, { h: 18.4, floors: 5, bays: [10.8, 0, -10.8], w: 3.8, bal: [5.4, -5.4], bw: 3.6, metal: 0xa9adae, wall: 0x55524f, ground: [['garage', 6.5], ['panes', 5], ['lobby', 4], ['shop', 11]], no: '1325' });
}
export const n1355 = (k: Kit) => { mid(k, -3064.63, 1498.31, -3064.49, 1510.45, { h: 15.3, floors: 4, bays: [3.7], w: 3.4, bal: [-0.6], bw: 3.6, metal: 0x3a3d41, wall: 0xc8c2b4, brick: 0x3f4144, ground: [['shop', 8], ['lobby', 4]], no: '1355' }); };
/** 1523 N Western stands behind its shops, which reach a metre farther to the street. */
export const n1523 = (k: Kit) => { mid(k, -3070.61, 1187.42, -3070.05, 1209.19, { h: 18, floors: 5, bays: [7.6, -7.6], w: 3.6, bal: [2.6, -2.6], bw: 3.2, metal: 0x2f3236, wall: 0x7d4d3f }); };
export const n1509 = (k: Kit) => { mid(k, -3069.94, 1228.55, -3069.49, 1248.47, { h: 16.4, floors: 4, bays: [6.4, -6.4], w: 4, bal: [0], bw: 3.8, metal: 0x3a3d40, wall: 0x6f5747, brick: 0x6f5747, ground: [['panes', 8], ['lobby', 4], ['garage', 6.5]], no: '1509' }); };
/** 1667 N Western at Wabansia, after street pictures of 2023: red brown brick, windows flush with it and crossed by pale bars, balconies as dark holes behind a grey plate, shops in grey stone below. */
const W1667 = 0x744c3c, HOLES: [u: number, w: number, hole: boolean][] = [[1.7, 2.1, true], [3.9, 1, true], [6.5, 2.3, false], [8.9, 1, false], [11.3, 2.3, false], [13.8, 1, true], [16, 2.1, true]];
function holed(f: Front, halves: [number, number][]) {
  f.sheet(0, f.l, 4.1, 16, W1667, M.BRICK); f.sheet(0, f.l, -0.4, 4.1, 0x918c81, CUT); f.bar(0, f.l, 4, 4.25, 0.12, 0x8c877d, CUT); f.bar(0, f.l, 15.7, 16.2, 0.16, 0x8c877d, CUT);
  for (const [u0, s] of halves) for (const y of [5.2, 8.9, 12.6]) for (const [d, w, hole] of HOLES) { const u = u0 + s * d; if (hole) { f.sheet(u - w / 2, u + w / 2, y, y + 2.4, 0x1f1c1a, 0, 0.06); f.bar(u - w / 2 - 0.05, u + w / 2 + 0.05, y, y + 0.85, 0.12, 0x8a8c8c, 0); } else f.wins([u], y, w, 2.3, { cols: w > 2 ? 2 : 1, rows: 2, frame: 0xc9c6bd, trim: 0x8c877d }); }
}
export function n1667(k: Kit) {
  { const f = new Front(k, [-3078.41, 833.89, -3077.18, 871.1]); holed(f, [[0.4, 1], [f.l - 0.4, -1]]); for (const u of [5, 13, 24, 32.5]) f.glass(u - 2.8, u + 2.8, 0.45, 3.1, 4, { lit: 0.8, door: u - 1.9 }); f.glass(17.6, 20, 0.05, 3, 2, { door: 18.8, lit: 1 }); f.sign(13, 3.5, 5.4, 0.55, 'SCHOONER LEARNING', 0xf4f1ea, 0xa83a50); f.lamps([1, 9, 16.6, 21, 28.2, 36.2], 2.5); }
  { const f = new Front(k, [-3046.69, 832.85, -3078.41, 833.89]); holed(f, [[0, 1], [f.l, -1]].map(([a, b]) => [a ? a - 0.2 : 0.2, b]) as [number, number][]); for (const u of [12, 19, 27]) f.glass(u - 2.6, u + 2.6, 0.45, 3.1, 4, { lit: 0.8 }); f.D.box(0.08, 1.5, f.z(4.6), 0.1, 3, 5.4, 0x8a8c8c, M.CORRUGATED, 'kb'); }
}
/** 1741, after a street picture of 2023: dark grey plates at the left, orange brown brick with tall dark windows at the right, one dark band over a floor of glass. */
export function n1741(k: Kit) {
  const f = new Front(k, [-3079.21, 733.3, -3078.64, 753.73]), l = f.l, D = 0x3c434b, m = 8.2; f.sheet(m, l, 4, 14.4, 0xa0714f, M.BRICK); f.sheet(0, m, 4, 14.4, D, 0, 0.12); f.bar(0, l, 3.3, 4.7, 0.2, D); f.sheet(0, l, -0.4, 3.3, 0x2b2f33, 0); f.bar(0, l, 14.2, 14.6, 0.16, D);
  for (let y = 5.6; y < 14; y += 1.1) f.sheet(0, m, y, y + 0.03, 0x333940, 0, 0.13); for (const y of [5.4, 8.5, 11.6]) { for (const [u, w] of [[2, 2.2], [5.6, 2.2]]) f.glass(u - w / 2, u + w / 2, y, y + 2, 2, { x: 0.14, lit: 0.4 }); f.wins([9.8, 12, 15.4, 17.6, 19.4], y - 0.2, 1, 2.3, { rows: 1, frame: DARK, trim: 0xb58a68 }); }
  for (const [a, b] of [[0.6, 6.4], [6.8, 9], [9.6, 14.6], [15, l - 0.6]]) f.glass(a, b, 0.25, 2.9, Math.round((b - a) / 1.3), { lit: 0.8, ...(b - a < 3 ? { door: (a + b) / 2 } : {}) });
}

/** The store at 1360 N Ashland: brick piers under a dark band all round, the entrance block toward the parking lot, a loading end, and a yard for plants behind a high fence. */
export function lowes(k: Kit) {
  const TAN = 0xa8967c, BLUE = 0x2b3f63;
  for (const [a, b, c, d] of [[-1572.14, 1523.93, -1473.22, 1522.28], [-1641.66, 1525.81, -1579.31, 1524.48], [-1473.22, 1522.28, -1474.24, 1458.42], [-1474.24, 1458.42, -1524.23, 1459.24], [-1539.78, 1459.57, -1650.9, 1461.89], [-1650.9, 1461.89, -1649.55, 1523.16]]) {
    const p = k.wall(a, b, c, d), l = Math.hypot(c - a, d - b), n = Math.max(2, Math.round(l / 9)); p.draw.box(0.09, 5.9, 0, 0.2, 1.2, l + 0.1, 0x6f6a62, CUT, 'k'); p.draw.box(0.1, 6.55, 0, 0.3, 0.16, l + 0.2, 0x4b4a47); p.draw.box(0.07, 0.45, 0, 0.16, 1.3, l, 0x7f7263, CUT, 'kb');
    for (let i = 0; i <= n; i++) p.draw.box(0.12, 2.6, -l / 2 + 0.35 + ((l - 0.7) * i) / n, 0.26, 5.4, 0.7, TAN, M.BRICK, 'kbt');
  }
  // Toward Paulina, and round the corner to the end of the parking lot: every other bay a wide dark pane under a flat awning, the others a sunk panel of paler brick. Guessed.
  for (const [a, b, c, d, gate] of [[-1650.9, 1461.89, -1649.55, 1523.16, 5], [-1641.66, 1525.81, -1579.31, 1524.48, -1]]) {
    const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b), n = Math.max(2, Math.round(l / 9)), s = (l - 0.7) / n;
    for (let i = 0; i < n; i++) {
      const z = -l / 2 + 0.35 + s * (i + 0.5), w = s - 1.9; D.box(0.07, 3.15, z, 0.14, 4.1, w + 0.9, 0x9d8b72, M.BRICK, 'kb');
      if (i === gate) { D.box(0.18, 1.7, z, 0.1, 3.4, 4.2, 0x5d6164, 0, 'kb'); for (let j = 1; j < 7; j++) D.box(0.235, j * 0.48, z, 0.03, 0.05, 4.2, 0x44474a, 0, 'kt'); D.box(0.2, 3.5, z, 0.2, 0.2, 4.5, 0x4b4a47); }
      else if (i % 2) { sheet(p, 0.16, z - w / 2, z + w / 2, 1.3, 4.9, 0xb7a68a, M.BRICK); D.box(0.18, 1.24, z, 0.12, 0.16, w + 0.2, 0xcfc6b4, CUT, 'k'); }
      else { panes(p, 0.16, z, 1.15, w, 2.7, 4, 2); D.box(0.2, 1.06, z, 0.16, 0.16, w + 0.2, 0xcfc6b4, CUT, 'k'); D.box(0.7, 4.15, z, 1.2, 0.14, w + 0.5, 0x2b3f63); p.bump(0.1, 1.3, z - w / 2 - 0.25, z + w / 2 + 0.25, 4.08, 4.22); }
    }
  }
  { // Entrance.
    const p = k.wall(-1572.14, 1523.93, -1473.22, 1522.28); p.frame(0, 0, 14, 0); const D = p.draw; D.box(1.1, 4.4, 0, 2.6, 8.8, 17, BLUE, CUT, 'b'); p.bump(-0.2, 2.4, -8.5, 8.5, 0, 8.8); D.box(1.1, 8.9, 0, 2.8, 0.22, 17.3, 0xd5d3cb);
    D.box(2.44, 1.9, 0, 0.12, 3.8, 11, 0x1d1e20, 0, 'kb'); for (let i = 0; i < 6; i++) sheet(p, 2.52, -5.4 + i * 1.8, -5.4 + i * 1.8 + 1.7, 0.1, i === 2 || i === 3 ? 2.5 : 3.6, 0x39464c, M.WINDOW); D.box(3.4, 4.1, 0, 2, 0.24, 13, 0xd5d3cb); p.bump(2.4, 4.4, -6.5, 6.5, 3.98, 4.22);
    letters(p, 'LOWE’S', 8.6, 2.1, 2.43, 6.4, 0, '#f4f2ea'); for (const z of [-6.2, 6.2]) { D.cyl(4.1, z, 0, 4, 0.14, 0.14, 8, 0xd5d3cb, G); p.post(4.1, z, 0.18, -0.2, 4); }
  }
  { const p = k.wall(-1473.22, 1522.28, -1474.24, 1458.42); letters(p, 'LOWE’S', 6, 1.4, 0.24, 4.6, 20, '#2b3f63'); }
}

/** The rental lockers in the old warehouse of Wieboldt's: a pale band and the name high on the walls toward the parking lot and Ashland. */
export function lockers(k: Kit) {
  { const p = k.wall(-1541.9, 1601.27, -1563.09, 1626.9); p.draw.box(0.08, 21, 0, 0.2, 0.5, 33.2, 0x4e7a52, 0, 'k'); }
  { const p = k.wall(-1517.83, 1618.58, -1539.81, 1599.61), D = p.draw; D.box(0.08, 21, 0, 0.2, 0.5, 29, 0x4e7a52, 0, 'k'); letters(p, 'STORAGE STAR', 13, 1.7, 0.16, 19.2, 0, '#f4f2ea', '#2f5236'); D.box(0.12, 1.9, 0, 0.24, 3.8, 5, 0x2f5236, 0, 'kb'); sheet(p, 0.27, -1.9, 1.9, 0.1, 2.9, 0x39464c, M.WINDOW); D.box(0.8, 3.2, 0, 1.4, 0.18, 5.4, 0xd9d6cc); }
  { const p = k.wall(-1498.02, 1635.38, -1508.03, 1626.85); letters(p, 'STORAGE STAR', 9.4, 1.3, 0.16, 19, 0, '#f4f2ea', '#2f5236'); }
}

/** The old garage hall at 1742 N Milwaukee, a shuffleboard bar since 2017: piers, dark glass behind steel bars where the cars drove in, a row of warm lamps. */
export function hall(k: Kit) {
  const p = k.wall(-2629.52, 778.03, -2670.23, 742.5), D = p.draw, l = 54, n = 9, s = l / n, H = 6.3; D.box(0.06, H / 2, 0, 0.16, H, l, 0x8d5c49, M.BRICK, 'kb');
  for (let i = 0; i <= n; i++) { const z = -l / 2 + s * i; D.box(0.16, H / 2, Math.max(-l / 2 + 0.35, Math.min(l / 2 - 0.35, z)), 0.34, H, 0.7, 0x7c4e3e, M.BRICK, 'kb'); D.box(0.2, H + 0.1, Math.max(-l / 2 + 0.35, Math.min(l / 2 - 0.35, z)), 0.5, 0.24, 0.9, 0xbdb29b, CUT); }
  D.box(0.14, 4.85, 0, 0.24, 0.24, l, 0xbdb29b, CUT, 'k'); D.box(0.12, H + 0.02, 0, 0.36, 0.16, l, 0xbdb29b, CUT);
  for (let i = 0; i < n; i++) { const z = l / 2 - s * (i + 0.5), w = s - 1.3, door = i === 4; panes(p, 0.16, z, door ? 0.1 : 0.9, w, door ? 3.6 : 2.9, door ? 4 : 5, door ? 2 : 3, { gap: 0.13, code: i % 3 === 1 ? M.GLASS : M.WINDOW }); if (!door) D.box(0.22, 0.82, z, 0.2, 0.16, w + 0.2, 0xbdb29b, CUT, 'k'); D.beam([0.3, 4.4, z], [0.85, 4.5, z], 0.05, 0x1d1e20); D.cyl(0.85, z, 4.22, 4.46, 0.24, 0.06, 8, 0x1d1e20); D.ball(0.85, 4.2, z, 0.08, 0.08, 0.08, 6, 0xffe2a0, M.LAMP); }
  letters(p, 'SHUFFLEBOARD', 8.4, 0.95, 0.38, 5.5, 0, '#f2efe6', '#26282b');
}

/** Winston Manor, 2155 W Pierce: a canopy to the drive, the name beside it, bands of concrete. */
export function manor(k: Kit) {
  const p = k.wall(-2624.95, 1198.85, -2670.83, 1199.85), D = p.draw; p.frame(0, 0, 0, 0); for (const z of [-15.5, 15.5]) D.box(0.12, 8, z, 0.3, 16.6, 3, 0xa39f94, CUT, 'kb'); D.box(0.12, 16.75, 0, 0.4, 0.3, 46, 0xa39f94, CUT);
  letters(p, 'WINSTON MANOR', 6.4, 0.9, 0.12, 3.1, 7.4, '#f2efe6', '#3a4a44');
}
/** The Linden House, 2315 W Le Moyne: bands of pale concrete at two floors and the name over the door. */
export function linden(k: Kit) {
  const p = k.wall(-2894.35, 1288.45, -2949.83, 1289.69), D = p.draw; for (const z of [-27.4, -9.2, 9.2, 27.4]) D.box(0.14, 9.9, z, 0.34, 19.9, 0.7, 0x8a6450, M.BRICK, 'kb'); D.box(0.12, 19.95, 0, 0.42, 0.34, 55.8, 0xcdc2a3, CUT);
  letters(p, 'THE LINDEN HOUSE', 6.6, 0.8, 0.16, 3.2, 6, '#f2efe6', '#3f4a3a');
}
/** Saint Elizabeth Hospital: the canopy over the doors on Claremont, with the name. */
export function elizabeth(k: Kit) {
  { const p = k.wall(-2963.98, 1320.62, -2963.41, 1365.04), D = p.draw; p.frame(0, 0, 6); D.box(1.5, 3.9, 0, 3, 0.8, 9, 0xd5d3cb, CUT); p.bump(0, 3, -4.5, 4.5, 3.55, 3.85); D.box(0.1, 1.6, 0, 0.2, 3.2, 6.4, 0x1d1e20, 0, 'kb'); for (let i = 0; i < 4; i++) sheet(p, 0.22, -3.1 + i * 1.56, -3.1 + i * 1.56 + 1.46, 0.1, 2.9, 0x39464c, M.WINDOW); letters(p, 'SAINT ELIZABETH HOSPITAL', 8.6, 0.66, 3.03, 3.9, 0, '#f4f2ea', '#2f4a63'); for (const z of [-4, 4]) { D.cyl(2.7, z, 0, 3.6, 0.12, 0.12, 8, 0xd5d3cb, G); p.post(2.7, z, 0.16, -0.2, 3.6); } }
}
/** Felt and Tarrant: the name of the makers in stone over the door on Paulina, brick piers from the ground to the top on both streets. */
export function comptometer(k: Kit) {
  const RED = 0x844d3d; for (const [a, b, c, d, h] of [[-1666.64, 721.69, -1664.95, 795.92, 17.2], [-1584.25, 786.51, -1585.03, 749.77, 19.5]]) {
    const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b), n = Math.round(l / 6.2); for (let i = 0; i <= n; i++) D.box(0.13, h / 2, -l / 2 + 0.4 + ((l - 0.8) * i) / n, 0.3, h, 0.62, RED, M.BRICK, 'kb');
    const z = l > 50 ? (l - 0.8) / n / 2 : (l - 0.8) / n / (n % 2 ? 1e9 : 2); D.box(0.2, 2, z, 0.5, 4, 3.6, 0xbdb29b, CUT, 'b'); D.box(0.42, 1.35, z, 0.12, 2.7, 2.1, 0x24372e, 0, 'kb'); for (const e of [1, -1]) sheet(p, 0.5, z + e * 0.5 - 0.4, z + e * 0.5 + 0.4, 0.7, 2.4, 0x39464c, M.WINDOW);
    if (l > 50) letters(p, 'COMPTOMETER', 3.1, 0.42, 0.47, 3.4, z, '#5d5345');
  }
}
export const n1628 = (k: Kit) => { mid(k, -2290.3, 970.22, -2290.61, 956.34, { h: 15.3, floors: 4, bays: [4.4], w: 4, bal: [-2.9], bw: 5.4, metal: 0x3a3d41, wall: 0x8a5a48, brick: 0x3f4144, ground: [['shop', 10], ['lobby', 3.6]], no: '1628' }); };
/** 2154 W Division at Leavitt, 2007, after its page: white balconies all along both streets under a wide flat roof. */
export function n2154(k: Kit) {
  const H = 14.2, u = (H - SHOP - 0.6) / 3, W = 0xdfe2e1; let first = true;
  for (const [a, b, c, d] of [[-2657.58, 1860.17, -2641.46, 1859.66], [-2657.79, 1832.91, -2657.58, 1860.17]]) {
    const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b), n = first ? 3 : 5, s = l / n;
    floor(p, l, SHOP, first ? [['shop', 7, 'VIKTORIA SPA'], ['shop', 6], ['lobby', 3.4]] : [['shop', 9], ['panes', 9], ['garage', 6]], 0xb9b6ad, first ? '2154' : undefined);
    for (let i = 0; i < 3; i++) { const y = SHOP + u * i + 0.06; D.box(0.7, y, 0, 1.4, 0.26, l + (first ? 1.4 : 0), W, CUT); p.bump(0, 1.4, -l / 2, l / 2, y - 0.13, y + 0.13); for (let j = 0; j < n; j++) { const z = -l / 2 + s * (j + 0.5); p.thin.quad([1.36, y + 0.2, z + s / 2 - 0.15], [1.36, y + 0.2, z - s / 2 + 0.15], [1.36, y + 1.08, z - s / 2 + 0.15], [1.36, y + 1.08, z + s / 2 - 0.15], 0xa9bcc0); D.box(1.36, y + 1.12, z, 0.07, 0.06, s, W); D.box(0.7, y + u / 2, z + s / 2, 1.3, u - 0.2, 0.14, W, CUT, 'kb'); panes(p, 0.05, z, y + 0.15, s - 0.5, u - 0.5, 3, 1); } p.bump(1.3, 1.42, -l / 2, l / 2, y, y + 1.12); }
    D.box(0.85, H + 0.05, 0, 1.9, 0.3, l + (first ? 1.9 : 0), W, CUT); first = false;
  }
}
/** 1940 W North, 2018, after its page: a dark ground floor with two shops and the door between them. */
export function n1940(k: Kit) { const p = k.wall(-2224.58, 1043.9, -2209.51, 1043.7); floor(p, 15.1, SHOP, [['shop', 6], ['lobby', 3], ['shop', 6]], 0x3a3b3d, '1940'); p.draw.box(0.2, 14.1, 0, 0.5, 0.24, 15.3, 0x26282a); }
/** 2351 W North, 2021: six flats over a shop. The long side to the west has an alley. */
export const n2351 = (k: Kit) => { mid(k, -3052.71, 1083.54, -3064.68, 1083.59, { h: 14.8, floors: 4, bays: [3.6], w: 3.8, bal: [-2.2], bw: 5.4, metal: 0x38383b, wall: 0x434346, brick: 0x3f4144, ground: [['lobby', 3.4], ['shop', 8]], no: '2351' }); };
/** The top floor of 1759 W Division on Wood Street: the survey saw a roof deck behind it and left the wall out. */
export function wood1759(k: Kit) {
  const p = k.wall(-1847.72, 1896.9, -1847.55, 1905.8, 5.59), D = p.draw; D.box(-0.12, 9.7, 0, 0.34, 5.2, 9, 0x814c40, M.BRICK, 'b'); p.bump(-0.3, 0.05, -4.5, 4.5, 7.1, 12.3);
  for (const z of [-3, 0, 3]) { win(D, 0.06, 8.1, z, 1.05, 2.3, { cols: 1, rows: 2, frame: 0x24372e, arch: true, surround: 0.12, trim: 0x74503f }); }
}
/** The hotel at Ashland and North, 2020: a glass ground floor round the corner, the drive into the garage on Ashland, its name over the door and high on both walls. */
export function hotel(k: Kit) {
  for (const [a, b, c, d, g] of [[-1452.53, 1049.85, -1452.06, 1083.46, [['shop', 12], ['lobby', 4], ['panes', 10], ['garage', 7]]], [-1419.93, 1049.39, -1452.53, 1049.85, [['panes', 14], ['shop', 18]]]] as [number, number, number, number, Ground[]][]) {
    const p = k.wall(a, b, c, d), l = Math.hypot(c - a, d - b); floor(p, l, 3.9, g, 0x3a3c3e, g.length > 2 ? '1551' : undefined); letters(p, 'HYATT PLACE', 9.5, 1.3, 0.16, 26.6, l / 2 - 6.2, '#f4f2ea', '#2b3440');
  }
}

/** Club Lucky at Wabansia and Honore, after a street picture of 2019: a board that hangs out at the corner, the first word across, the second going down, and one dark band over the windows of both streets. */
export function lucky(k: Kit) {
  const p = k.at(-1969.2, 837.6, -3 * Math.PI / 4), D = p.draw, K = 0x1c1d22, P = 0xb23a5c; D.box(1.15, 6.3, 0, 1.9, 0.8, 0.24, K); D.box(1.45, 4.75, 0, 0.8, 2.4, 0.24, K); D.box(1.15, 6.74, 0, 2, 0.08, 0.3, P); D.box(1.45, 3.52, 0, 0.9, 0.08, 0.3, P); for (const y of [6.5, 5]) D.box(0.4, y, 0, 1.1, 0.07, 0.07, K); p.bump(0.2, 2.1, -0.15, 0.15, 3.5, 6.8);
  for (const s of [1, -1]) { p.frame(0, 0, s * 0.13, -s * Q); const x = -s * 1.15, x2 = -s * 1.45; letters(p, 'CLUB', 1.6, 0.6, 0.02, 6.3, x, '#ffd9e4'); [...'LUCKY'].forEach((c, i) => letters(p, c, 0.62, 0.5, 0.02, 5.66 - i * 0.46, x2, '#ffd9e4')); p.frame(); }
  // One dark band over the windows of both streets, in place of the made-up shop names.
  for (const [a, b, c, d] of [[-1968.9, 837.3, -1954.4, 836.9], [-1969.5, 812.7, -1968.9, 837.3]]) { const q = k.wall(a, b, c, d), l = Math.hypot(c - a, d - b); q.draw.box(0.16, 3.42, 0, 0.34, 1.05, l, 0x1c1d22, 0, 'k'); q.draw.box(0.2, 3.97, 0, 0.42, 0.08, l + 0.1, 0xb23a5c); if (l < 20) letters(q, 'RESTAURANT', 4.6, 0.55, 0.36, 3.42, -1.5, '#f2efe6'); }
}
/** The day nursery at 2129 W North, 2016: slate above, cast stone below, tiles like wood round the door, says its architects' page; which part is where is a guess. */
export function nursery(k: Kit) {
  const p = k.wall(-2574.3, 1073.7, -2603.4, 1074.5), D = p.draw; floor(p, 29.1, 3.9, [['panes', 9], ['lobby', 5], ['panes', 9], ['panes', 6]], 0xb9b4a8); letters(p, 'JCYS LUTZ FAMILY CENTER', 7.6, 0.56, 0.3, 3.45, 9.6, '#2c3a4a', '#d8d3c6'); D.box(0.12, 8.05, 0, 0.36, 0.2, 29.3, 0x3a3d40);
}

/** Street doors for long fronts whose only door the rules put round the corner: along the wall in shares of its length, a surround of stone or a dark frame under a slab, a pane over the door, one step. */
type Doors = [ax: number, az: number, bx: number, bz: number, at: number[], stone: number, leaf: number, late?: boolean];
export const DOORS: Record<string, Doors> = {
  hoyne1322: [-2480.28, 1596.71, -2480.98, 1569.26, [0.17, 0.5, 0.83], 0xcabfa6, 0x4a2f22], leavitt1307: [-2661.79, 1642.74, -2661.35, 1664.23, [0.5], 0xcabfa6, 0x24372e], hirsch2354: [-3064.96, 1470.28, -3032.95, 1469.78, [0.25, 0.75], 0xcabfa6, 0x5a2a22],
  lemoyne1757: [-1840.74, 1223.8, -1859.04, 1224.16, [0.5], 0x3a3c40, 0x8a6242, true], potomac2214: [-2761.25, 1665.34, -2724.98, 1664.41, [0.13, 0.38, 0.62, 0.87], 0xcabfa6, 0x3a2a22], schiller1909: [-2065.44, 1433.56, -2083.02, 1433.8, [0.5], 0x2a2b2d, 0xa9794c, true],
  wood1652: [-1886.3, 880.27, -1886.62, 863.5, [0.5], 0xcabfa6, 0x24372e], wood1311: [-1822.36, 1574.21, -1837.28, 1591.31, [0.5], 0xcabfa6, 0x4a2f22], leavitt1335: [-2659.82, 1539.8, -2659.7, 1543.76, [0.5], 0x8d8a83, 0x5a3c28, true],
  lemoyneA: [-2656.39, 1300.41, -2651.66, 1300.29, [0.5], 0xb9ab8f, 0x5a2a22, true], lemoyneB: [-2636.58, 1300.1, -2632.15, 1299.98, [0.5], 0xb9ab8f, 0x24372e, true],
};
export const doors = ([ax, az, bx, bz, at, stone, leaf, late]: Doors) => (k: Kit) => {
  const l = Math.hypot(bx - ax, bz - az), p = k.wall(ax, az, bx, bz), D = p.draw;
  for (const t of at) {
    const z = (t - 0.5) * l, w = late ? 1.7 : 2; D.box(0.09, 1.75, z, 0.18, 4, w, stone, CUT, 'b'); D.box(0.2, 1.45, z, 0.06, 2.6, 1.24, 0x17181a, 0, 'kb'); D.box(0.24, 1.28, z, 0.05, 2.12, 1.04, leaf, late ? 0 : M.BOARDS, 'kb'); sheet(p, 0.24, z - 0.5, z + 0.5, 2.4, 2.7, 0x39464c, M.WINDOW);
    if (!late) sheet(p, 0.275, z - 0.32, z + 0.32, 1.3, 2.15, 0x39464c, M.WINDOW); D.box(0.29, 1.25, z + 0.4, 0.05, late ? 0.6 : 0.12, 0.05, 0xb9bbb8, G); D.box(late ? 0.55 : 0.2, late ? 3 : 3.55, z, late ? 1.1 : 0.4, late ? 0.14 : 0.3, w + 0.3, late ? 0x2a2b2d : stone, CUT);
    D.box(0.42, 0.02, z, 0.84, 0.36, w - 0.2, 0xb5b0a4, CUT, 'b'); if (!late) for (const e of [1, -1]) D.box(0.22, 1.7, z + e * (w / 2 - 0.16), 0.12, 3.3, 0.3, stone, CUT, 'kb');
  }
};
