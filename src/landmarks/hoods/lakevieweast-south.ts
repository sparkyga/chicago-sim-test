import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { SANS, box, group, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { door, sheet, win, type Win } from './northcenter-homes';
import { goodsOf, inside, type Inside } from './northcenter-shops';

/** Lake View south of Belmont: low stores with fronts of glass, and the corner tavern at Sheffield and Barry. The walls are pages in world/book/lakevieweast-south.ts. */
const DARK = 0x2a2d30, B = M.BRICK, CUT = M.CONCRETE;

interface Shop { /** Left and right end as seen from outside, in metres from the left end of the wall. */ a: number; b: number; n?: string; goods?: Inside; ink?: string; board?: string; /** Its door, from 0 at its left end to 1. */ at?: number }
/** One straight piece of a low row: a foot of brick, panes between thin posts, a door in every shop, a pale band with the names, a metal edge. `h` is the height of the wall. */
function row(k: Kit, a: XZ, b: XZ, h: number, shops: Shop[], o: { wall: number; band: number; cope?: number; frame?: number }) {
  const p = k.wall(...a, ...b), S = p.draw, L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = L / 2, frame = o.frame ?? DARK, H = 2.95;
  S.box(0.06, h - 0.62, 0, 0.12, 1.1, L, o.band, CUT, 'k'); S.box(0.1, h - 0.03, 0, 0.3, 0.12, L + 0.1, o.cope ?? 0x8a8780, 0, 'k'); S.box(0.05, 3.1, 0, 0.1, 0.16, L, frame, 0, 'k');
  shops.forEach((s, i) => {
    const l = r - s.a, e = r - s.b, w = l - e, d = l - w * (s.at ?? 0.5), g = s.goods ?? goodsOf(s.n, i); S.box(0.07, H / 2, l, 0.16, H + 0.2, 0.46, o.wall, B, 'k'); S.box(0.07, H / 2, e, 0.16, H + 0.2, 0.46, o.wall, B, 'k');
    // Panes to both sides of the door, about two metres wide each.
    for (const [z1, z0] of [[l - 0.24, d + 0.6], [d - 0.6, e + 0.24]]) { const n = Math.max(1, Math.round((z1 - z0) / 2.1)), u = (z1 - z0) / n; if (z1 - z0 < 0.6) continue; sheet(S, 0.03, 0, H, z0, z1, frame); inside(p, g, 0.045, 0.5, H - 0.55, z0 + 0.05, z1 - 0.05, i); sheet(S, 0.045, H - 0.45, H - 0.08, z0 + 0.05, z1 - 0.05, 0x46555c, M.GLASS); for (let j = 1; j < n; j++) S.box(0.06, H / 2, z0 + u * j, 0.05, H, 0.07, frame, 0, 'k'); S.box(0.06, 0.24, (z0 + z1) / 2, 0.1, 0.48, z1 - z0, o.wall, B, 'k'); }
    door(S, 0.05, d, 1.0, frame, { c: 0, g: 'full', h: 2.3, over: 0.5 }, 0.03);
    if (s.n) { const W = Math.min(w - 0.8, 1.2 + s.n.length * 0.42); p.board(W, 0.72, (c, x, y) => { box(c, 0, 0, x, y, s.board ?? '#ece6d8'); write(c, s.n!, x / 2, y / 2, x * 0.9, y * 0.6, s.ink ?? '#2b2e31', { font: SANS, weight: 800, lit: true }); }, 0.15, h - 0.6, (l + e) / 2, { px: 56 }); }
  });
  return { p, L };
}

/** 3001 to 3025 N Clark: eight shops in a low row that bends round its car park. */
function clark3001(k: Kit) {
  const o = { wall: 0xb09a7c, band: 0xe2dccd };
  row(k, [137, -1916.4], [146.2, -1901.4], 4.4, [{ a: 0.4, b: 8.6, n: 'JUST SALAD', goods: 'cafe', ink: '#2f6b3c' }, { a: 8.6, b: 17.2, goods: 'cafe' }], o);
  row(k, [146.2, -1901.4], [171.7, -1901.8], 4.4, [{ a: 0.4, b: 9, goods: 'cafe' }, { a: 9, b: 17, n: 'THE UPS STORE', goods: 'shelves', ink: '#5a3d22' }, { a: 17, b: 25.2, goods: 'blinds' }], o);
  row(k, [182.1, -1903.7], [187.6, -1893.6], 4.4, [{ a: 1.6, b: 11.1, n: 'SUBWAY', goods: 'cafe', ink: '#2f6b3c' }], o);
  row(k, [187.6, -1893.6], [188.3, -1868.7], 4.4, [{ a: 0.4, b: 8, n: 'VERIZON', goods: 'art', ink: '#a5262a' }, { a: 8, b: 24.5, n: 'ULTA BEAUTY', goods: 'shelves', ink: '#c2562c' }], o);
  row(k, [188.3, -1868.7], [196.3, -1855.7], 4.4, [{ a: 0.4, b: 14.8, n: 'PALM BEACH TAN', goods: 'art', ink: '#a8742a' }], o);
  row(k, [196.3, -1855.7], [196.8, -1836.5], 4.4, [{ a: 0.4, b: 8, n: 'PIZZA HUT', goods: 'cafe', ink: '#a5262a' }, { a: 8, b: 18.8, n: 'FEDEX OFFICE', goods: 'shelves', ink: '#4a3a78' }], o);
}

/** 740 W Diversey: a drug store, its door on the cut corner by the car park, high panes with blinds between piers of brick along Diversey and Burling. */
function drugs(k: Kit) {
  const wall = 0xbda883, o = { wall, band: 0xd9cfb8, cope: 0x7d7a74 };
  const c = row(k, [139.5, -1427.8], [142.8, -1424.6], 5, [], { ...o, band: 0x9c3a30 }); door(c.p.draw, 0.05, 0, 2.2, DARK, { c: 0, g: 'full', h: 2.4, over: 0.6 }, 0.04); c.p.draw.box(0.8, 3.2, 0, 1.6, 0.16, 4.4, 0x9c3a30, 0, 'b');
  const panes = (p: Place, L: number, w: number) => { const S = p.draw, n = Math.round(L / w), u = L / n; S.box(0.06, 4.35, 0, 0.12, 1.05, L, o.band, CUT, 'k'); S.box(0.1, 4.95, 0, 0.3, 0.14, L + 0.1, o.cope, 0, 'k'); S.box(0.06, 0.5, 0, 0.14, 1.0, L, 0x9a876a, B, 'k'); for (let i = 0; i <= n; i++) S.box(0.09, 1.95, L / 2 - u * i, 0.2, 3.9, 0.6, wall, B, 'k'); for (let i = 0; i < n; i++) { const z = L / 2 - u * (i + 0.5), h = u / 2 - 0.35; sheet(S, 0.03, 1.0, 3.5, z - h, z + h, DARK); if (i % 3 === 1) inside(p, 'shelves', 0.045, 1.08, 3.42, z - h + 0.06, z + h - 0.06, i); else sheet(S, 0.045, 1.08, 3.42, z - h + 0.06, z + h - 0.06, 0x46555c, M.GLASS); for (const q of [-h / 3, h / 3]) S.box(0.06, 2.25, z + q, 0.05, 2.5, 0.07, DARK, 0, 'k'); } };
  const d = k.wall(142.8, -1424.6, 182.8, -1425.4); panes(d, 40, 6.6); d.board(7.4, 0.8, (x, w, h) => { box(x, 0, 0, w, h, '#d9cfb8'); write(x, 'WALGREENS', w / 2, h / 2, w * 0.94, h * 0.76, '#a5262a', { font: SANS, weight: 800, lit: true }); }, 0.15, 4.36, 15.4, { px: 60 });
  panes(k.wall(182.8, -1425.4, 182, -1465.5), 40.1, 6.7);
}

/** 3101 N Sheffield at Barry: a round bay of slate grey metal on the corner, an oriel of the same beside it, a black tavern front with an awning that goes round the corner. The side on Sheffield is in racine-sheffield.ts. Street camera of October 2022. */
function matilda(k: Kit) {
  const SL = 0x3f4854, LI = 0x55606d, INK = 0x1f2224, W: Win = { c: LI, t: 0.09, f: 0xd9dbda, n: 1, sill: false }, p = k.wall(-324.4, -2018.6, -311.2, -2018.6), S = p.draw, r = 6.6;
  // The oriel on Barry: three sides, two floors.
  const oz = 0.6, ow = 1.25, od = 0.8; for (const y of [4.75, 8.05]) win(S, y, oz, 1.35, 1.85, W, od); S.box(od / 2, 7.4, oz, od, 7.0, ow * 1.5, SL, 0, 'krl'); for (const s of [1, -1]) { S.quad([0, 3.9, oz + s * ow * 1.35], [od, 3.9, oz + s * ow * 0.75], [od, 10.9, oz + s * ow * 0.75], [0, 10.9, oz + s * ow * 1.35], SL); S.quad([od, 3.9, oz + s * ow * 0.75], [0, 3.9, oz + s * ow * 1.35], [0, 10.9, oz + s * ow * 1.35], [od, 10.9, oz + s * ow * 0.75], SL); }
  for (const y of [3.95, 7.05, 10.3, 10.85]) S.box((od + 0.1) / 2, y, oz, od + 0.1, 0.16, ow * 1.9, LI, 0, 'krlt');
  // Black front, panes, the cloth.
  sheet(S, 0.15, 0, 3.6, -1.2, r - 0.3, INK); for (const [z0, z1, g] of [[3.6, r - 0.6, 'cafe'], [-0.9, 2.1, 'cafe']] as [number, number, Inside][]) inside(p, g, 0.17, 0.7, 3.0, z0, z1, 3); door(S, 0.1, 2.85, 1.0, INK, { c: 0, g: 'full', h: 2.3, over: 0.4 }, 0.16);
  const cloth = (q: Place, z0: number, z1: number) => { const D = q.draw, y = 3.55, d = 1.25; D.quad([0.05, y + 0.45, z1], [d, y - 0.35, z1], [d, y - 0.35, z0], [0.05, y + 0.45, z0], 0x202326); D.quad([d, y - 0.75, z1], [d, y - 0.75, z0], [d, y - 0.35, z0], [d, y - 0.35, z1], 0x202326); q.thin.quad([0.05, y + 0.44, z0], [d, y - 0.36, z0], [d, y - 0.36, z1], [0.05, y + 0.44, z1], 0x17191b); q.board(3.0, 0.34, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'MATILDA', w / 2, h / 2, w * 0.96, h * 0.9, '#f0ede4', { weight: 700 }); }, d + 0.02, y - 0.55, (z0 + z1) / 2, { px: 64, cut: true }); };
  cloth(p, -1.2, r - 0.1);
  // Corner: a drum of twelve sides. Drawn last, because a new place moves the frame the others draw in.
  const cx = -325.4, cz = -2019.9, R = 1.75, y0 = 3.75, y1 = 11.5, ring = Array.from({ length: 13 }, (_, i): XZ => { const a = (i / 12) * Math.PI * 2; return [cx + Math.sin(a) * R, cz + Math.cos(a) * R]; });
  for (let i = 0; i < 12; i++) { const a = ring[i + 1], b = ring[i], m: XZ = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cz]; if (m[0] > 0.9 || m[1] < -0.9) continue; const q = k.wall(...b, ...a, p.y), D = q.draw, l = Math.hypot(a[0] - b[0], a[1] - b[1]); sheet(D, 0, y0, y1, -l / 2, l / 2, SL); for (const y of [4.75, 8.05]) { win(D, y, 0, l - 0.24, 1.85, W, 0.01); sheet(D, 0.02, y - 0.72, y - 0.22, -l / 2 + 0.12, l / 2 - 0.12, LI); } for (const [y, t, e] of [[y0 + 0.1, 0.24, 0.12], [7.05, 0.2, 0.09], [10.3, 0.2, 0.09], [y1 - 0.12, 0.3, 0.22]]) D.box(e / 2, y, 0, e, t, l + e * 0.55, LI, 0, 'k'); }
  const at = k.at(cx, cz, 0, p.y); at.draw.cyl(0, 0, y1, y1 + 0.5, R + 0.12, R * 0.4, 12, 0x33393f); at.draw.cyl(0, 0, y0 - 0.55, y0, 0.7, R, 12, SL);
}

export function south(g: Game) {
  group(g, 'lv2-clark3001', 180, -1880, 'chunk', clark3001);
  group(g, 'lv2-drugs', 160, -1440, 'chunk', drugs);
  group(g, 'lv2-matilda', -319, -2022, 'chunk', matilda);
}
