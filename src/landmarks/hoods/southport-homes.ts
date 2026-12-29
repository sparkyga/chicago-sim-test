import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { label, quarter, type Kit } from '../exteriors/kit';
import { BLACK, BR, CUT, H, House, Q, SH, WHITE, door, rail, sheet, win, type Win } from './northcenter-homes';
import { HOMES } from './southport-lots';
import { inside } from './northcenter-shops';

/** A house drawn whole on its lot. The numbers come from the survey, everything else from the photograph of the address. */
export interface Home {
  n: number; /** West, north, east and south edge on the map; which way it looks; from its front wall to the sidewalk. */ box: [number, number, number, number]; face: 'n' | 'e' | 's' | 'w'; edge: number;
  /** So far the wall stands back behind the outline, which counts porch and stairs as house. */ back?: number;
  eave: number; top: number; /** No gable to the street but a level edge, in this color. */ flat?: number; floors: number; base: number;
  wall: number; of?: 'brick' | 'stone'; foot?: number; trim?: number; sash?: number; roof?: number; /** Shingles in the gable, and its window. */ peak?: number; attic?: 'one' | 'pair' | 'three' | 'round' | 'fan' | '';
  /** Side of the front door, seen from the street, its color, and two of them side by side. */ door: 'l' | 'r' | 'm'; leaf?: number; twin?: boolean;
  bay?: 'slant' | 'square'; /** The bay ends under the second floor. */ low?: boolean; tint?: number; /** Without a bay: windows side by side in one frame. */ wide?: number;
  front?: 'stack' | 'posts' | 'veranda' | 'hood'; post?: number; step?: number; bars?: number; /** A small gable over the porch. */ gabled?: boolean;
  shop?: [text: string, body: number, cloth: number]; fence?: 'iron' | 'pickets' | ''; green?: number; /** A neighbor stands within half a metre. Something stands close behind. */ tight?: boolean; shut?: boolean; /** Sides that look into a gap between two walls: no windows there. */ corner?: boolean; blind?: 'l' | 'r' | 'lr'; /** From the front wall to where the fence between two gardens begins. */ side?: number; /** Another house stands a step behind it: nothing on the back, and the crack between them is closed. */ heel?: boolean;
}
const TURN = { e: 0, n: Q, w: Math.PI, s: -Q }, TIP = 0.0185, STONE = 0xcdc2a8;
/** Stone over and under a window in a wall of brick. */
const lintel = (S: Shape, y: number, z: number, w: number, h: number, c: number) => { S.box(0.05, y + h + 0.12, z, 0.1, 0.24, w + 0.26, c, CUT, 'k'); S.box(0.07, y - 0.07, z, 0.14, 0.13, w + 0.2, c, CUT, 'k'); };
/** Where the wall of the front stands and how wide and deep the house is, turned as the streets are. */
export function plot(o: Home) {
  const [x0, z0, x1, z1] = o.box, side = o.face === 'e' || o.face === 'w', W = side ? z1 - z0 : x1 - x0, L = side ? x1 - x0 : z1 - z0, deep = o.front === 'stack' || o.front === 'veranda' ? 1.6 : o.front ? 1.25 : 0.9;
  const back = o.back ?? Math.min(2.6, Math.max(0, (o.shop ? 0 : deep + o.base * 1.45 + 0.3) - o.edge)), x = o.face === 'e' ? x1 - back : o.face === 'w' ? x0 + back : (x0 + x1) / 2, z = o.face === 's' ? z1 - back : o.face === 'n' ? z0 + back : (z0 + z1) / 2;
  const w = W - L * TIP - 0.04, r = w / 2, hand = o.door === 'r' ? -1 : 1, zd = o.door === 'm' ? 0 : hand * (r - (o.twin ? 1.35 : 1.15)), pw = o.twin ? 2.7 : 2.2, a = Math.min(r - 0.02, zd + pw / 2), b = Math.max(-r + 0.02, zd - pw / 2), sw = o.twin ? 1.7 : 1.35;
  return { x, z, w, d: L - W * TIP - back, edge: o.edge + back, deep, /** Middle of the door, edges of the porch, width and middle of the stairs. */ zd, a, b, sw, zs: Math.max(b + sw / 2, Math.min(a - sw / 2, zd)) };
}
/** Houses whose side stands on a second street, and which side that is, by number and west edge. */
const STREET: Record<string, 'l' | 'r'> = { '3257,-1133': 'l', '3301,-1139': 'r', '1300,-971': 'r', '1757,-1947': 'r', '1900,-2177': 'r', '1901,-2176': 'l', '1757,-1945': 'r', '1901,-2174': 'l', '1800,-2003': 'r', '1846,-2146': 'l', '1847,-2144': 'r', '3301,-2443': 'r', '3301,-2545': 'r', '3456,-2596': 'r', '3300,-2688': 'l', '3456,-2797': 'r', '3500,-1297': 'l', '3501,-1244': 'r' };
export function home(k: Kit, o: Home) {
  const { x, z, w, d, edge, deep, zd, a, b, sw, zs } = plot(o), h = new House(k, x, z, w, d, edge, TURN[o.face]), S = h.S, p = h.p, r = w / 2, masonry = !!o.of, code = o.of === 'brick' ? BR : o.of === 'stone' ? M.STONE : H, trim = o.trim ?? (masonry ? STONE : WHITE), sash = o.sash ?? 0xe3e1d8;
  const s = o.door === 'r' ? -1 : 1, E = o.flat === undefined ? o.eave : o.top - 0.45, base = o.base, first = o.shop ? 3.7 : base, tall = (E - first) / Math.max(1, o.floors - (o.shop ? 1 : 0)), ys = Array.from({ length: o.floors }, (_, i) => (o.shop ? (i ? first + (i - 1) * tall : 0) : base + i * tall)), up = o.shop ? ys.slice(1) : ys, wh = Math.min(1.75, tall - 1.05), sill = 0.72;
  const V: Win = masonry ? { c: 0, f: sash, sill: false } : { c: trim, f: sash }, post = o.post ?? (masonry ? 0xe6e2d6 : trim), one = (D: Shape, y: number, u: number, ww: number, n = 1) => { win(D, y + sill, u, ww, wh, { ...V, n }); if (masonry) lintel(D, y + sill, u, ww, wh, trim); };
  h.body(E, o.wall, code, base > 0.5 && !o.shop ? { foot: [base - 0.12, o.foot ?? (masonry ? o.wall : 0x9a958a), o.foot === undefined && !masonry ? CUT : BR] } : {});
  if (o.flat === undefined) h.gable({ y: E, top: o.top, color: o.roof ?? 0x6c6f73, gable: o.peak ?? o.wall, code: o.peak === undefined ? code : SH, trim, over: o.tight ? 0.06 : 0.3 });
  else { h.flat(o.top - 0.05, { cope: o.flat, low: 0.4 }); h.body(o.top - 0.05, o.wall, code, { d: 0.3, from: E - 0.1 }); S.box(0.14, o.top - 0.35, 0, 0.3, 0.42, w + 0.04, o.flat, 0, 'k'); S.box(0.24, o.top - 0.08, 0, 0.52, 0.14, w + (o.tight ? 0.06 : 0.3), o.flat, 0); }
  if (o.heel) p.block([[-d - 0.5, r], [-d - 0.5, -r], [-d, -r], [-d, r]], -0.8, 3);
  if (!masonry) h.corners(o.shop ? 3.7 : base, E, trim).band(base > 0.5 ? base - 0.18 : 0.1, 0.16, trim);
  // The gable: its window, a board under it.
  if (o.flat === undefined && o.attic !== '') {
    const y = E + 0.35, m = o.top - E, a = o.attic ?? 'one', g = Math.min(1.35, m * 0.42); if (m > 1.8) h.band(E - 0.02, 0.14, trim);
    if (a === 'round' || a === 'fan') { const R = a === 'fan' ? 0.75 : 0.5, y0 = a === 'fan' ? y + 0.15 : y + g - 0.45; if (a === 'round') win(S, y, 0, R * 2, g - 0.45, { ...V, sill: true }); for (let i = 0; i < 8; i++) { const t = (Math.PI * i) / 8, u = (Math.PI * (i + 1)) / 8, P = (v: number, q: number, X: number) => [X, y0 + Math.sin(v) * q, -Math.cos(v) * q]; S.quad(P(t, R + 0.12, 0.05), P(t, R, 0.05), P(u, R, 0.05), P(u, R + 0.12, 0.05), trim, 0, true); S.quad([0.045, y0, 0], P(t, R, 0.045), P(u, R, 0.045), P(u, R, 0.045), 0x46555c, M.WINDOW, true); } }
    else win(S, y, 0, a === 'three' ? 1.9 : a === 'pair' ? 1.4 : 0.75, g, { ...V, n: a === 'three' ? 3 : a === 'pair' ? 2 : 1 });
  }
  // What the doors do not need belongs to the bay or the windows.
  const bw = Math.min(o.bay === 'square' ? 3.1 : 3.5, w * 0.52), zb = -s * (r - bw / 2 - 0.22), zw = -s * r * 0.4;
  if (o.shop) {
    const [t, body, cloth] = o.shop; sheet(S, 0.05, 0, 3.5, -r + 0.1, r - 0.1, body); const n = 3, u = (w - 1.7) / n, a = s > 0 ? -r + 0.2 : -r + 1.5; for (let i = 0; i < n; i++) { sheet(S, 0.07, 0.6, 2.75, a + u * i + 0.07, a + u * (i + 1) - 0.07, 0x4a555b, M.WINDOW); sheet(S, 0.07, 2.85, 3.3, a + u * i + 0.07, a + u * (i + 1) - 0.07, 0x4a555b, M.GLASS); }
    door(S, 0.05, s * (r - 0.8), 0.9, o.leaf ?? 0x4a3b30, { c: 0, g: 'half', over: 0.5 }, 0.06); if (cloth) { p.thin.quad([0.08, 3.6, r - 0.1], [0.08, 3.6, -r + 0.1], [1.05, 2.75, -r + 0.1], [1.05, 2.75, r - 0.1], cloth, M.FABRIC); p.thin.quad([1.05, 2.75, r - 0.1], [1.05, 2.75, -r + 0.1], [1.05, 2.5, -r + 0.1], [1.05, 2.5, r - 0.1], cloth, M.FABRIC); } S.box(0.07, 3.62, 0, 0.18, 0.16, w, trim, 0, 'k');
    p.board(Math.min(w - 1, t.length * 0.34), 0.42, label(t, '#f1ece0', `#${(cloth || body).toString(16).padStart(6, '0')}`), cloth ? 1.07 : 0.1, cloth ? 2.63 : 3.42, 0, { px: 64 });
  } else {
    for (const u of o.twin ? [zd + 0.52, zd - 0.52] : [zd]) door(S, base, u, 0.9, o.leaf ?? 0x5a4a3c, { c: masonry ? 0 : trim, g: o.twin ? 'half' : 'top', over: 0.35 });
    if (base > 0.9) win(S, 0.35, o.bay ? zb : zw, o.bay ? 0.9 : 1.3, Math.min(0.75, base - 0.65), { c: 0, f: sash, n: o.bay ? 1 : 2, one: true, sill: false }, o.bay ? (o.bay === 'square' ? 0.72 : 0.9) : 0.05);
  }
  const over = o.front === 'stack' ? 1 : 0; up.forEach((y, i) => { if (i || o.shop) { if (over && !o.shop) door(S, y, zd, 0.85, o.leaf ?? 0x5a4a3c, { c: masonry ? 0 : trim, g: 'full' }); else one(S, y, o.shop ? s * r * 0.5 : zd, 0.85); } if (!o.bay || (o.low && i) || (o.shop && i < 0)) { if (o.wide) one(S, y, o.shop ? -s * r * 0.4 : zw, o.wide * 0.72, o.wide); else for (const q of w > 6.4 && !o.shop ? [0.12, 0.62] : [0.45]) one(S, y, -s * r * (q + 0.02), 0.85); } });
  if (o.bay && !o.shop) {
    const y1 = o.low ? ys[1] ?? E : E, cap = o.flat === undefined || o.low, dep = o.bay === 'square' ? 0.65 : 0.85, c = o.tint ?? o.wall;
    h.bay(zb, bw, dep, o.bay === 'square' ? 0.02 : 0.78, 0, y1 - (cap ? 0.3 : 0), c, code, (D, l, i) => {
      if (base > 0.5) sheet(D, 0.02, -0.5, base - 0.14, -l / 2, l / 2, o.foot ?? (masonry ? o.wall : 0x9a958a), o.foot === undefined && !masonry ? CUT : BR);
      ys.forEach((y, j) => { if (o.low && j) return; if (o.bay === 'square') { if (i === 1) one(D, y, 0, l - 0.7, 3); } else one(D, y, 0, i === 1 ? Math.min(1.05, l - 0.5) : 0.6); if (j) D.box(0.03, y - 0.05, 0, 0.08, 0.26, l, masonry ? trim : c, masonry ? CUT : 0, 'k'); });
      if (!cap) { D.box(0.12, o.top - 0.35, 0, 0.26, 0.42, l + 0.2, o.flat!, 0, 'k'); D.box(0.2, o.top - 0.08, 0, 0.46, 0.14, l + 0.36, o.flat!, 0); } else if (!masonry) for (const e of [1, -1]) D.box(0.02, (base + y1) / 2 - 0.1, (e * l) / 2, 0.08, y1 - base - 0.3, 0.1, trim, 0, 'tb');
    }, cap ? { roof: o.roof ?? 0x6c6f73, rise: 0.4, edge: trim } : { edge: o.flat! });
  }
  // The side on a second street is a front too: a window every three metres on every floor, stone over them in brick, a foot, a board or a band under the eave.
  const second = STREET[`${o.n},${Math.floor(o.box[0])}`], blind = second ? (o.blind === 'lr' || o.blind && o.blind !== second ? 'lr' : second) : o.blind;
  if (second) h.on(second, (D, at) => { const m = Math.max(3, Math.round((d - 1.6) / 3.1)), u = (d - 1.6) / m, z0 = Math.min(at(0), at(d)), z1 = Math.max(at(0), at(d)); sheet(D, 0.03, -0.5, Math.max(0.35, (o.shop ? 0.5 : base) - 0.12), z0, z1, o.foot ?? (masonry ? 0xa79f90 : 0x9a958a), CUT); D.box(0.06, E - 0.2, (z0 + z1) / 2, 0.14, 0.3, d, masonry ? STONE : trim, masonry ? CUT : 0, 'k');
    ys.forEach((y, i) => { for (let j = 0; j < m; j++) { const z = at(0.8 + u * (j + 0.5)), wide = (j + i) % 4 === 1 && u > 2.6 ? 1.5 : 0.95, y0 = y + 0.75, hh = Math.min(1.65, tall - 1.15); if (y0 + hh > E - 0.4) continue; win(D, y0, z, wide, hh, { ...V, t: 0.1, sill: !masonry, n: wide > 1 ? 2 : 1 }); if (masonry) lintel(D, y0, z, wide, hh, STONE); } }); });
  const flanks = (at: [number, number][]) => (blind === 'lr' ? h : h.sides(at, blind ? { ...V, only: blind === 'l' ? 'r' : 'l' } : V));
  if (o.shop) { flanks([[4, ys[1] + 0.8], [9, ys[1] + 0.8], [9, 1.2]]); if (!o.heel) h.rear(ys.map((y) => y + 0.1), { ...V, deck: 0 }); return; }
  // Porch, stairs and what one walks past.
  const pw = a - b, step = o.step ?? (masonry ? 0xb5afa2 : 0x8d9297), bars = o.bars ?? (masonry ? BLACK : trim), wood = step !== 0xb5afa2;
  if (o.front === 'veranda') { const n = [r - 0.14, -r + 0.14, zs + s * -(sw / 2 + 0.14)]; h.porch(-r + 0.05, r - 0.05, deep, base, { posts: n, post, gap: [zs + sw / 2 + 0.03, zs - sw / 2 - 0.03], h: 2.35, floor: wood ? step : 0x9a958a, skirt: 0xc9c5ba }); h.shed(-r + 0.05, r - 0.05, deep + 0.05, base + 2.6, 0.7, { roof: o.roof ?? 0x6c6f73, trim: post }); }
  else if (o.front === 'stack' || o.front === 'posts') {
    const last = o.front === 'stack' ? ys.length - 1 : 0; h.porch(b, a, deep, base, { posts: [a - 0.12, b + 0.12], post, gap: [zs + sw / 2 + 0.03, zs - sw / 2 - 0.03], rail: bars, h: Math.min(2.45, tall - 0.5), floor: step, skirt: wood ? 0xc9c5ba : step });
    for (let i = 1; i <= last; i++) h.porch(b, a, deep, ys[i], { posts: [a - 0.12, b + 0.12], post, rail: bars, h: Math.min(2.35, tall - 0.45), floor: step, skirt: -1 });
    const t = ys[last] + Math.min(o.front === 'stack' && last ? 2.35 : 2.45, tall - 0.5) + 0.22; if (o.gabled ?? !last) h.hood((a + b) / 2, a - b, deep + 0.05, t, 0.7, { roof: o.roof ?? 0x6c6f73, trim: post }); else h.shed(b, a, deep + 0.05, t, 0.4, { roof: o.roof ?? 0x6c6f73, trim: post });
  } else { p.floor(0, b + 0.2, deep, a - 0.2, base, step, wood ? M.PLANKS : CUT, wood ? 0.16 : base + 0.5); if (wood && base > 0.6) for (const u of [a - 0.28, b + 0.28]) S.box(deep - 0.08, base / 2 - 0.2, u, 0.12, base + 0.3, 0.12, post, 0, 'tb'); if (base > 0.5) for (const u of [a - 0.24, b + 0.24]) rail(p, [0.02, base, u], [deep, base, u], 0.92, bars); if (o.front === 'hood') h.hood(zd, pw - 0.1, 1.15, base + 2.6, 0.65, { roof: o.roof ?? 0x6c6f73, trim: post, brackets: true }); }
  const end = h.steps(deep, zs, sw, base, step, { rail: bars, side: wood ? undefined : step, code: wood ? 0 : CUT, run: Math.max(base * 1.05, Math.min(base * 1.62, edge - deep - 0.25)) });
  h.number(o.n, 0.06, base + 1.75, zd - s * (o.twin ? 1.15 : 0.68), 0.32); flanks(ys.flatMap((y) => [3.6, 9.2, ...(o.corner ? Array.from({ length: Math.max(0, Math.floor((d - 10.5) / 4.6)) }, (_, i) => 13.8 + i * 4.6) : [])].map((x): [number, number] => [x, y + 0.8]))); if (!o.heel) h.rear(ys, { ...V, deck: d > 9 && !o.shut ? 1.4 : 0 });
  if (edge - end > 0.4) h.walk(zs, 1.2, end, edge + 0.1);
  if (edge > 2) { const G = o.green ?? 0x55753f, n = Math.max(2, Math.round((r - s * zs) * 0.7)); h.row(Math.min(edge - 0.9, (o.bay ? 0.95 : 0.3) + 0.55), -s * (r - 0.5), -s * -(s * zs - 1.4), n, 0.4, G, 0.75); if (edge > 3.6) h.row(edge - 0.75, -s * (r - 0.4), -s * -(s * zs - 1.2), n + 1, 0.32, 0x6a7f3c, 0.5); }
  const gap = Math.max(1.2, sw - 0.1); if (o.fence === 'pickets') h.pickets(zs, { l: r + 0.35, r: r + 0.35, gap, color: 0xf0eee6 }); else if (o.fence !== '' && edge > 1.2) h.iron(zs, { h: 1.25, l: r + (o.tight ? 0.05 : 0.3), r: r + (o.tight ? 0.05 : 0.3), gap, sides: (o.side ?? 0) < o.edge - 0.8 ? 'r' : '', back: Math.max(0.6, (o.side ?? 0) + edge - o.edge) });
}

/** Built on Southport Avenue after the map was made: outline and height are measured, four floors are in the permits. How the fronts look is not known, so they are plain, with glass and no name at the sidewalk.
 *  Nothing stands out below the second floor: along 3647 a man of light walks at night, a hand's breadth before the wall. */
const NEWER: { n: number; box: [number, number, number, number]; face: 'e' | 'w'; top: number; wall: number; code: number; glass: boolean }[] = [
  { n: 3647, box: [-1153.33, -3174.4, -1122, -3159.5], face: 'w', top: 14.8, wall: 0x8c7a6c, code: BR, glass: true },
  { n: 3714, box: [-1205, -3271.2, -1181.4, -3264.6], face: 'e', top: 14.6, wall: 0x9a938a, code: BR, glass: true },
  { n: 3542, box: [-1200.5, -2948.1, -1175.8, -2941.7], face: 'e', top: 15.6, wall: 0xdad7ce, code: M.CONCRETE, glass: false },
];
function newer(k: Kit, o: (typeof NEWER)[number]) {
  const [x0, z0, x1, z1] = o.box, d = x1 - x0 - (z1 - z0) * TIP, w = z1 - z0 - d * TIP - 0.04, h = new House(k, o.face === 'e' ? x1 : x0, (z0 + z1) / 2, w, d, 5, TURN[o.face]), S = h.S, r = w / 2, V: Win = { c: 0, f: 0x2a2c2e, sill: false, one: true, n: 2 }, cols = Math.max(2, Math.round(w / 3.3)), at = (i: number) => -r + (w * (i + 0.5)) / cols;
  h.body(o.top - 0.05, o.wall, o.code).flat(o.top - 0.05, { cope: 0x3a3c3e, low: 0.5 }); for (const y of [5.2, 8.35, 11.5]) for (let i = 0; i < cols; i++) win(S, y, at(i), 1.9, 1.95, V); for (const y of [4.3, 7.6, 10.75]) h.band(y, 0.22, STONE, { d: 0.05, code: CUT });
  if (o.glass) { sheet(S, 0.02, 0, 3.9, -r + 0.35, r - 0.35, 0x2a2c2e); const n = Math.round(w / 2.1), u = (w - 0.9) / n; for (let i = 0; i < n; i++) { const a = -r + 0.45 + u * i; sheet(S, 0.035, i === n - 1 ? 0.12 : 0.5, 2.9, a + 0.06, a + u - 0.06, 0x4a555b, M.WINDOW); sheet(S, 0.035, 3.0, 3.75, a + 0.06, a + u - 0.06, 0x4a555b, M.GLASS); if (i < n - 1) inside(h.p, o.n === 3647 ? 'cafe' : 'art', 0.045, 0.5, 2.9, a + 0.06, a + u - 0.06, i % 2); } }
  h.rear([0.2, 5.0, 8.2, 11.3], { ...V, n: 1, deck: 0 });
}

/** Whole rows, block by block: a site for every five or six houses, so that only what is near is made. */
export function homes(g: Game) {
  for (const { box: [a, n, b, s] } of NEWER) g.world.clearing([[a - 0.1, n - 0.1], [b + 0.1, n - 0.1], [b + 0.1, s + 0.1], [a - 0.1, s + 0.1]], { buildings: true, doors: true, cars: false, furniture: false });
  for (const o of NEWER) quarter(g, `sph-new${o.n}`, (o.box[0] + o.box[2]) / 2, (o.box[1] + o.box[3]) / 2, [[`sph-new${o.n}`, (o.box[0] + o.box[2]) / 2, (o.box[1] + o.box[3]) / 2, 'chunk', (k: Kit) => newer(k, o)]]);
  for (const [id, rows] of Object.entries(HOMES)) {
    for (const o of rows) { const [a, n, b, s] = o.box, e = 0.12; g.world.clearing([[a - e, n - e], [b + e, n - e], [b + e, s + e], [a - e, s + e]], { buildings: true, doors: true, cars: false, furniture: false });
      // The garden before it is made here too, so the rules put no fence and no plants of their own there.
      const f = o.edge + 0.15, q = 0.9, t = 0.4, [x0, z0, x1, z1] = o.face === 'e' ? [b - q, n - t, b + f, s + t] : o.face === 'w' ? [a - f, n - t, a + q, s + t] : o.face === 's' ? [a - t, s - q, b + t, s + f] : [a - t, n - f, b + t, n + q]; g.world.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { trees: false, furniture: false, cars: false, doors: true });
      // No tree of the map grows through the porch or the stairs.
      const v = plot(o), A = TURN[o.face] + TIP, at = (u: number, w: number): [number, number] => [v.x + u * Math.cos(A) + w * Math.sin(A), v.z - u * Math.sin(A) + w * Math.cos(A)], ring = (u0: number, u1: number, w0: number, w1: number) => g.world.clearing([at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)], { cars: false, furniture: false });
      ring(-0.5, v.deep + 0.5, -v.w / 2, v.w / 2); if (!o.shop) ring(0, v.edge, v.zs - v.sw / 2 - 0.4, v.zs + v.sw / 2 + 0.4);
    }
    const parts: Home[][] = []; for (let i = 0; i < rows.length; i += 5) parts.push(rows.slice(i, i + 5)); const mid = (R: Home[], i: 0 | 1) => R.reduce((t, o) => t + (o.box[i] + o.box[i + 2]) / 2, 0) / R.length;
    quarter(g, `sph-${id}`, mid(rows, 0), mid(rows, 1), parts.map((R, i) => [`sph-${id}-${i}`, mid(R, 0), mid(R, 1), 'chunk' as const, (k: Kit) => { k.cast = 90; }, ...R.map((o) => (k: Kit) => home(k, o))]));
  }
}
