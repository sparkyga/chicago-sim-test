import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { quarter, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { BR, CUT, H, House, IRON, WHITE, door, sheet, win, type Win } from './northcenter-homes';
import { dull, hedge } from './northcenter-oakley';
import { inside } from './northcenter-shops';
import { lintel, north, south } from './northcenter-village';
import { backs } from './diversey-wrightwood';

/** The crossing of Diversey Parkway and Lakewood Avenue, all four corners, after pictures of a street camera of October 2022. The white frame house at 1256 is a page of the book. */
const STEEL: Win = { c: 0, f: 0x2b2e31, sill: false, one: true };

/** 1301 to 1309 W Diversey: four frames of pale grey panels that stand forward from walls of dark brick, two floors of large panes in each and a terrace behind glass on top. */
function n1301(k: Kit) {
  const h = north(k, -969.0, -936.6, -1374.2, 28, -1380.8), S = h.S, p = h.p, r = h.w / 2, pale = 0xb9b8b6, dark = 0x4f4540; h.body(9.7, dark, BR, { side: dark }); h.body(12.7, 0x6d655f, BR, { x: -3.2, d: 21.6, from: 9.6 }).flat(12.7, { x: -3.2, d: 21.6, cope: pale }); S.quad([-3.2, 9.76, r], [0.3, 9.76, r], [0.3, 9.76, -r], [-3.2, 9.76, -r], 0x9a8f80, M.PLANKS); S.quad([-28, 9.76, r], [-24.8, 9.76, r], [-24.8, 9.76, -r], [-28, 9.76, -r], 0x9a8f80, M.PLANKS);
  const w = 5.9, gap = (h.w - w * 4) / 3;
  const frame = (c: number, W: number, x: number) => { // The frame: posts, beams and what is between them.
    for (const z of [c + W / 2 - 0.3, c - W / 2 + 0.3]) S.box(x / 2, 7.95, z, x, 9.9, 0.6, pale, 0, 'b'); for (const [y, t] of [[3.15, 0.5], [6.25, 0.45], [9.4, 0.5], [12.7, 0.45]]) S.box(x / 2 - (y > 12 ? 0.9 : 0), y, c, x + (y > 12 ? 1.8 : 0), t, W, pale, 0); for (const y of [3.45, 6.55]) { win(S, y, c, W - 1.5, 2.6, { ...STEEL, n: 3, bars: [1, 2] }, x - 0.55); for (const s of [1, -1]) sheet(S, x - 0.5, y - 0.05, y + 2.7, c + (s * (W - 1.35)) / 2 - 0.35, c + (s * (W - 1.35)) / 2 + 0.35, 0x8d8c8a); } p.thin.quad([x - 0.15, 9.75, c + W / 2 - 0.6], [x - 0.15, 9.75, c - W / 2 + 0.6], [x - 0.15, 10.8, c - W / 2 + 0.6], [x - 0.15, 10.8, c + W / 2 - 0.6], 0x9fb4b8, M.GLASS); S.beam([x - 0.15, 10.82, c + W / 2 - 0.6], [x - 0.15, 10.82, c - W / 2 + 0.6], 0.05, 0xc9cccd);
  };
  for (let i = 0; i < 4; i++) { const c = r - w / 2 - i * (w + gap); frame(c, w, 1.0); win(S, 9.85, c, 3.6, 2.3, { ...STEEL, n: 3 }, -3.2); if (i < 3) { const z = c - w / 2 - gap / 2; for (const y of [3.6, 6.7]) win(S, y, z, 1.3, 1.9, STEEL); door(S, 0.15, z, 1.1, 0x2b2e31, { c: pale, g: 'full', h: 2.4 }); S.box(0.6, 2.75, z, 1.2, 0.16, 2.0, pale); } }
  p.block([[0, r], [0, -r], [1, -r], [1, r]], 2.9, 9.7); for (let i = 0; i < 4; i++) { const c = r - w / 2 - i * (w + gap); win(S, 1.0, c, 4.2, 1.3, { ...STEEL, n: 3 }, 0.01); for (let j = 0; j < 7; j++) S.beam([2.4, 0.2 + j * 0.17, c + w / 2], [2.4, 0.2 + j * 0.17, c - w / 2], 0.05, 0x4a4038); p.fence(2.4, c + w / 2, 2.4, c - w / 2, -0.2, 1.3); hedge(h, 1.6, c + 2.6, c - 2.6, 0.7, 0.8); }
  // Toward Lakewood: a frame at each end, dark boards with slots of glass between them.
  p.frame(0, 0, r, -Math.PI / 2); frame(-(-4.2), 8.0, 0.8); frame(23.4, 8.2, 0.8); S.box(0.03, 6.2, 13.7, 0.06, 7.0, 10.2, 0x63503f, H, 'k'); for (const y of [4.6, 7.8]) win(S, y, 13.7, 3.4, 0.7, { ...STEEL, n: 3 }, 0.05); door(S, 0.15, 13.7, 1.6, 0x2b2e31, { c: pale, g: 'full', h: 2.5 }, 0.05); p.frame(); S.box(-14, 13.9, 3, 6, 2.4, 5, 0x6d655f, BR, 'b'); S.box(-14, 13.9, -9, 6, 2.4, 5, 0x6d655f, BR, 'b');
  h.on('r', (D, z) => { for (const s of [4, 10, 18, 24]) for (const y of [3.7, 6.8]) win(D, y, z(s), 1.6, 1.8, { ...STEEL, n: 2 }); }).on('b', (D, z) => { for (let i = 0; i < 6; i++) for (const y of [3.6, 6.7]) win(D, y, z(3 + i * 5.3), 2.4, 2.0, { ...STEEL, n: 3 }); for (let i = 0; i < 6; i++) D.box(0.04, 1.25, z(3 + i * 5.3), 0.08, 2.4, 3.6, 0x8d8c8a, 0, 'k'); });
}
/** 1255 W Diversey: homes over shops, orange tan brick in a grid of pale stone, along Diversey a front of blue grey metal under a wide flat roof. */
function n1255(k: Kit) {
  const h = north(k, -912.2, -889.2, -1381.2, 39.6, -1381.5), S = h.S, r = h.w / 2, brick = dull(0xd09a6e), stone = 0xdad3c2, metal = 0x74848f, F: Win = { c: 0, f: 0xe4e2da, sill: false }; h.body(15.4, brick, BR).flat(15.4, { cope: stone }); const bays = (D: typeof S, z: (s: number) => number, n: number, first: number, step: number, shops: number) => {
    for (let i = 0; i < n; i++) { const c = z(first + i * step); for (const y of [4.6, 8.1, 11.6]) { for (const q of [0.62, -0.62]) win(D, y, c + q, 0.72, 2.0, F); for (const [a, b] of [[y - 0.18, 0.16], [y + 2.12, 0.16]]) D.box(0.05, a, c, 0.1, b, 2.3, stone, CUT, 'k'); } if (i < shops) { sheet(D, 0.05, 0.6, 3.15, c - 1.5, c + 1.5, 0x46555c, M.WINDOW); for (const q of [0.5, -0.5]) sheet(D, 0.06, 0.6, 3.15, c + q - 0.04, c + q + 0.04, 0x2b2e31); sheet(D, 0.06, 2.5, 2.58, c - 1.5, c + 1.5, 0x2b2e31); for (const q of [1.6, -1.6]) D.box(0.06, 1.8, c + q, 0.14, 3.0, 0.24, stone, CUT, 'k'); D.box(0.08, 3.2, c, 0.16, 0.24, 3.4, 0x2b2e31, 0, 'k'); } else { win(D, 0.9, c, 1.5, 1.9, { ...F, n: 2 }); } D.box(0.03, 8.0, c + step / 2, 0.06, 14.8, 0.34, stone, CUT, 'k'); }
  };
  h.band(3.55, 0.36, stone, { code: CUT, d: 0.1 }); for (const y of [7.2, 10.7, 14.4]) h.band(y, 0.22, stone, { code: CUT }); bays(S, (s) => -r + 0 + s, 2, 2.2, 4.2, 2);
  // The metal part: ribs, a tall strip of panes, the roof far out on both sides.
  S.box(0.35, 8.9, 4.0, 0.7, 13.6, 12.6, metal, M.CORRUGATED, 'k'); h.p.block([[0, 10.3], [0, -2.3], [0.7, -2.3], [0.7, 10.3]], 2.4, 15.6); for (const y of [4.3, 7.8, 11.3]) for (const z of [8.4, 5.0, 1.5, -1.2]) win(S, y, z, z === 5.0 ? 2.8 : 1.5, 2.1, { ...F, f: 0xc9cfd2, n: z === 5.0 ? 3 : 2 }, 0.7); S.box(0.1, 15.95, 4.0, 3.2, 0.2, 14.4, 0x59656d); inside(h.p, 'cafe', 0.05, 0.6, 3.1, 5.6, 9.6, 1); inside(h.p, 'shelves', 0.05, 0.6, 3.1, -1.8, 2.2, 2); door(S, 0.15, 3.9, 1.7, 0x2b2e31, { c: stone, g: 'full', h: 2.4, over: 0.5 }); S.box(1.0, 3.35, 3.9, 2.0, 0.18, 3.4, 0x59656d);
  h.on('r', (D, z) => { bays(D, z, 9, 2.5, 4.3, 2); for (const y of [3.55, 7.2, 10.7, 14.4]) D.box(0.05, y + 0.12, z(19.8), 0.1, 0.24, 39.6, stone, CUT, 'k'); }).on('l', (D, z) => { for (let i = 0; i < 5; i++) for (const y of [4.6, 8.1, 11.6]) win(D, y, z(17 + i * 4.4), 1.4, 1.8, { ...F, n: 2 }); });
  h.body(15.4, metal, M.CORRUGATED, { w: 12.8, z: r + 6.4, d: 9.6, side: brick, sideCode: BR }).flat(15.4, { w: 12.8, z: r + 6.4, d: 9.6, cope: 0x59656d }); for (const y of [4.3, 7.8, 11.3]) for (const s of [2.6, 6.4, 10.2]) win(S, y, r + s, 1.5, 2.1, { ...F, f: 0xc9cfd2, n: 2 }); sheet(S, 0.05, 0.6, 3.1, r + 1.0, r + 11.8, 0x46555c, M.WINDOW); for (let i = 0; i < 5; i++) S.box(0.08, 1.85, r + 1.0 + i * 2.7, 0.14, 2.6, 0.18, 0x2b2e31, 0, 'k'); h.body(15.4, brick, BR, { x: -14.2, w: 12.8, z: r + 6.4, d: 21.6 }).flat(15.4, { x: -14.2, w: 12.8, z: r + 6.4, d: 21.6, cope: stone }); hedge(h, 0.9, -r + 6, -r + 0.5, 0.6, 0.7);
  S.box(-20, 16.6, 0, 7, 2.4, 6, 0x9aa0a4, M.LOUVER, 'b');
}
/** 1252 and 1254, twins of about 1895: cream brick, a slanted bay on each up to a heavy dark cornice, porches with white columns. */
const twins = (n: number, x0: number, x1: number, s: 1 | -1) => (k: Kit) => {
  const h = south(k, x0, x1, -1407.0, 18.6, -1402.3), S = h.S, r = h.w / 2, brick = dull(0xe0c492), dark = 0x3f3b3a, stone = 0xe6dcc4, base = 1.5, F: Win = { c: 0, f: 0x4a4644, sill: false }; h.body(10.3, brick, BR, { side: 0xc3ad88, foot: [1.2, 0xc9bda6, CUT] }).flat(10.3, { cope: dark, low: 0.4 });
  h.bay(s * 1.35, 3.4, 1.05, 0.95, 0, 10.5, brick, BR, (D, l, i) => { for (const y of [2.1, 5.2, 8.1]) { const w = i === 1 ? 1.05 : 0.7, t = y > 8 ? 1.55 : 1.9; win(D, y, 0, w, t, F); lintel(D, y, 0, w, t, stone); } D.box(0.03, 1.25, 0, 0.06, 0.2, l, stone, CUT, 'k'); D.box(0.2, 10.4, 0, 0.45, 0.35, l + 0.25, dark); D.box(0.08, 10.0, 0, 0.18, 0.45, l + 0.05, 0x55504d, 0, 'k'); }, { edge: dark });
  const z = -s * (r - 1.35); for (const y of [5.2, 8.1]) { win(S, y, z, 0.95, y > 8 ? 1.55 : 1.9, F); lintel(S, y, z, 0.95, y > 8 ? 1.55 : 1.9, stone); } S.box(0.2, 10.4, z, 0.45, 0.35, 2.7, dark); S.box(0.1, 10.0, z, 0.2, 0.45, 2.7, 0x55504d, 0, 'k'); door(S, base, z, 1.0, 0x4a3026, { c: stone, g: 'half', over: 0.45 }); h.p.floor(0, z - 1.25, 1.5, z + 1.25, base, 0xc9bda6, CUT, 1.6); for (const q of [1.05, -1.05]) { S.cyl(1.3, z + q, base, base + 2.5, 0.12, 0.1, 8, WHITE); h.p.post(1.3, z + q, 0.14, base, base + 2.5); } S.box(0.75, base + 2.65, z, 1.65, 0.34, 2.6, WHITE); S.box(0.75, base + 2.88, z, 1.8, 0.12, 2.8, 0x8d9093);
  h.steps(1.5, z, 1.8, base, 0xc9bda6, { code: CUT, rail: IRON, side: 0xb9ab8e, run: 2.1 }); h.number(n, 0.05, base + 1.7, z + s * 0.85, 0.28); h.iron(z, { h: 1.35, l: r, r }); h.row(2.6, s * 0.2, s * 2.8, 4, 0.4, 0x5a7a45, 0.7); h.sides([[6, 2.2], [6, 5.3], [6, 8.1], [12, 2.2], [12, 5.3], [12, 8.1]], F); backs(h, [1.5, 4.6, 7.5], 0x9a7b58);
};
/** 2804 N Lakewood: a workshop of two floors turned into offices, red brown brick at the corner and tan brick behind it, bands of steel windows that go round the corner, glass blocks under them. */
function loft(k: Kit) {
  const h = new House(k, -934.0, -1419.4, 36.4, 26.8, 0.9, 0), S = h.S, r = h.w / 2, red = dull(0x9a5a42), tan = dull(0xb8a084), black: Win = { ...STEEL, f: 0x24272a }; h.body(8.2, tan, BR).flat(8.2, { cope: 0xb5ada0 }); h.body(8.2, red, BR, { x: -26.8, d: 15.4, w: 27.8, z: r - 13.9 }).flat(8.2, { x: -26.8, d: 15.4, w: 27.8, z: r - 13.9, cope: 0xb5ada0 }); const cut = 8.6;
  sheet(S, 0.025, -0.3, 8.2, r - cut, r, red, BR); const pane = (D: typeof S, z: number, w: number, n: number) => { win(D, 1.45, z, w, 1.95, { ...black, n, one: false }, 0.02); D.box(0.05, 1.15, z, 0.08, 0.5, w, 0xc3d3cf, M.TILE, 'k'); win(D, 5.0, z, w, 1.95, { ...black, n, bars: [1, 2] }, 0.02); D.box(0.08, 0.82, z, 0.18, 0.14, w + 0.3, 0xc9c0b0, CUT, 'k'); D.box(0.07, 4.9, z, 0.16, 0.12, w + 0.3, 0xc9c0b0, CUT, 'k'); };
  pane(S, r - 2.0, 3.8, 4); pane(S, r - 6.2, 2.6, 3); for (let i = 0; i < 5; i++) pane(S, r - 11.4 - i * 5.0, 3.7, 4); door(S, 0.12, -r + 1.2, 1.1, 0x24272a, { c: 0, g: 'half', over: 0.5 });
  h.on('l', (D, z) => { sheet(D, 0.02, -0.3, 8.2, z(42), z(0), red, BR); pane(D, z(2.0), 3.8, 4); door(D, 0.12, z(5.6), 1.0, 0x24272a, { c: 0, g: 'full', h: 2.3, over: 0.3 }, 0.03); for (let i = 0; i < 7; i++) pane(D, z(9.4 + i * 4.8), 3.4, 4); D.box(0.04, 8.0, z(21), 0.1, 0.16, 42, 0x8a5240, BR, 'k'); }); S.box(-9, 9.4, 4, 5, 2.4, 6, 0xe4e5e2, M.CORRUGATED, 'b'); S.box(-30, 9.1, 9, 3, 1.8, 3, 0x9aa0a4, M.LOUVER, 'b');
  for (let i = 0; i < 9; i++) h.bush(-3 - i * 1.1, r + 0.75, 0.5, 1.0 + (i % 3) * 0.3, i % 4 === 1 ? 0xc9b23a : 0x5f8a4b);
}

export function lakewood(g: Game) {
  const box = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  for (const b of [box(-969.6, -935.4, -1380, -1344.2), box(-912.6, -875.6, -1381.9, -1341), box(-905.9, -892, -1427, -1402.6), box(-976.6, -933.4, -1438.4, -1399.4)]) g.world.clearing(b, { buildings: true, doors: true, cars: false, trees: false, plants: true });
  quarter(g, 'dv-lake', -925, -1392, [['dv-lake1', -950, -1372, 'chunk', n1301], ['dv-lake2', -896, -1372, 'chunk', n1255], ['dv-lake3', -898, -1408, 'chunk', twins(1254, -905.6, -899.0, 1), twins(1252, -898.9, -892.3, -1)], ['dv-lake4', -948, -1410, 'chunk', loft]]);
}
