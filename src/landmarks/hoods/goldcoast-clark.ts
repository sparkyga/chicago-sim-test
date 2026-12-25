import { M } from '../../game/art';
import { glaze } from '../exteriors/facade';
import { SERIF, warm, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';
import { sheet, strip } from './nearnorth-kit';

/** The two big houses on Clark Street at Division, after photos: the walls and their windows come from the pages, here is what a page cannot say. Heights over the sidewalk; the roof lies at 28.9 m. */
type Wall = [number, number, number, number];
const TOP = 28.9, BRICK = 0xa56a4a, rnd = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** 1165: big square windows deep in the brick under the roof, and a pharmacy behind a wall of dark glass two storeys high, which bends round its corner. */
export function clark1165(k: Kit) {
  for (const w of [[1596.72, 1798.35, 1552.06, 1799.21], [1552.06, 1799.21, 1552.9, 1830.7], [1552.9, 1830.7, 1589.2, 1829.4], [1596.8, 1828.1, 1596.72, 1798.35]] as Wall[]) {
    const p = k.wall(...w), S = p.draw, l = Math.hypot(w[2] - w[0], w[3] - w[1]), L = l / 2, n = Math.round(l / 4.6); p.frame(0.06);
    sheet(S, -L, L, TOP - 4, TOP - 0.05, BRICK, M.BRICK); S.box(0.06, TOP - 4.05, 0, 0.12, 0.14, l, 0x8d5236, M.BRICK, 'k');
    for (let i = 0; i < n; i++) { const z = -L + (l * (i + 0.5)) / n; sheet(S, z - 1.55, z + 1.55, TOP - 3.45, TOP - 0.95, 0x5f3a29, M.BRICK, 0.015); strip(S, z, TOP - 3.35, 2.8, 2.3, 2, { frame: 0x26292b, glass: 0x2e3a42, seed: i + l, lit: 0.4, x: 0.02 }); }
    p.frame();
  }
  const ring: XZ[] = [[1553.11, 1838.85], [1584.7, 1838], [1586.5, 1837.6], [1589.6, 1835.5], [1590.5, 1833.8], [1591.1, 1832.1]];
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]], p = k.wall(...a, ...b), S = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), L = l / 2, e = i ? L : L - 3.4; p.frame(0.06);
    if (!i) sheet(S, L - 3.4, L, -0.4, 8.2, BRICK, M.BRICK); // a pier of brick at the street
    sheet(S, -L, e, -0.4, 0.5, 0x54504a, M.CONCRETE); glaze(S, 0.03, 0.5, 7.7, -L, e, Math.max(1, Math.round((e + L) / 1.6)), 5, { glass: 0x36444b, bar: 0x8b8d8a, lit: 0.55, seed: i + 3, wide: 0.08 }); sheet(S, -L, e, 7.7, 8.25, 0xa9a396, M.CONCRETE, 0.05); p.frame();
  }
}

/** 1201, The Clark: a white line over the third floor, lighter blocks strewn between the rows of windows above it, white frames round some windows below it, balconies toward Clark Street. */
export function clark1201(k: Kit) {
  const fh = TOP / 9;
  for (const [j, w] of ([[1552.48, 1746.49, 1553.01, 1774.53], [1553.01, 1774.53, 1596.61, 1773.66]] as Wall[]).entries()) {
    const p = k.wall(...w), S = p.draw, l = Math.hypot(w[2] - w[0], w[3] - w[1]), L = l / 2, base = fh * 3; p.frame(0.06);
    S.box(0.09, base + 0.05, 0, 0.18, 0.2, l + 0.1, 0xe8e9e8, 0, ''); S.box(0.09, 4.4, 0, 0.18, 0.18, l + 0.1, 0xe8e9e8, 0, '');
    for (let f = 3; f <= 9; f++) for (let i = 0; i < Math.round(l / 1.5); i++) { const q = rnd(f * 41 + i * 7 + j * 131); if (q > 0.46) continue; const z = -L + 0.8 + ((l - 1.6) * (i + 0.5)) / Math.round(l / 1.5), h = 0.26, y = f * fh - 0.42 + (i % 2 ? h + 0.02 : 0); if (y + h > TOP - 0.1 || y < base + 0.2) continue; sheet(S, z - 0.72, z + 0.72, y, y + h, q < 0.16 ? 0xd3d6d8 : q < 0.32 ? 0xa3a7ab : 0x565a60, 0, 0.012); }
    if (j) { p.frame(); continue; }
    // Balconies: a slab as long as the bay, a rail of dark glass, white piers between them.
    const n = 3, a = -L + 0.5, b = L - 0.5, u = (b - a) / n;
    for (let f = 3; f < 9; f++) for (let i = 0; i < n; i++) { const z = a + u * (i + 0.5), y = f * fh + 0.12; S.box(0.62, y, z, 1.24, 0.2, u, 0xd9dbdb, M.CONCRETE, 'k'); sheet(S, z - u / 2 + 0.1, z + u / 2 - 0.1, y + 0.1, y + 1.1, 0x4d5c64, M.GLASS, 1.2); S.box(1.2, y + 1.12, z, 0.05, 0.06, u - 0.1, 0x2b2e31, 0, 'k'); }
    for (let i = 0; i <= n; i++) S.box(0.62, (base + TOP) / 2, a + u * i, 1.24, TOP - base, 0.26, 0xd9dbdb, M.CONCRETE, 'k');
    p.frame();
  }
  const p = k.wall(1553.01, 1774.53, 1596.61, 1773.66); p.frame(0.06); p.draw.box(0.8, 3.7, -4, 1.6, 0.18, 4.4, 0x2b2e31, M.STEEL); words(p, 'THE CLARK', 1.62, 3.95, -4, 3.2, 0.42, '#f2f1ec', '#2b2e31', { font: SERIF }); p.frame();
}

/** The pool of Sandburg Village lies on the roof of the garage at LaSalle Drive and Goethe Street, after the photo from the air of 2025: tan paving, lanes in the water, deck chairs along all sides, a railing. */
export function sandburgPool(k: Kit) {
  const p = k.at(1447, 1643, 0, k.g.world.floor(1447, 1643, 1e4).y), S = p.draw, on = warm(), X = 6, Z = 11.6; k.cast = 60;
  S.quad([-15.5, 0.03, 18], [15.5, 0.03, 18], [15.5, 0.03, -25], [-15.5, 0.03, -25], 0xcdb596, M.CONCRETE);
  S.quad([-X, 0.12, Z], [X, 0.12, Z], [X, 0.12, -Z], [-X, 0.12, -Z], on ? 0x3fb4d6 : 0x5f8f9c, on ? M.POOL : M.GLOSS);
  for (const s of [1, -1]) { S.box(s * (X + 0.25), 0.09, 0, 0.5, 0.18, Z * 2 + 1, 0xe9e4d8, M.CONCRETE, 'b'); S.box(0, 0.09, s * (Z + 0.25), X * 2, 0.18, 0.5, 0xe9e4d8, M.CONCRETE, 'b'); }
  for (const x of [-2, 2]) S.quad([x - 0.12, 0.13, Z - 1.5], [x + 0.12, 0.13, Z - 1.5], [x + 0.12, 0.13, 1.5 - Z], [x - 0.12, 0.13, 1.5 - Z], 0x1f4f7a, M.POOL);
  const T = p.thin, chair = (x: number, z: number, a: number) => { p.frame(x, 0, z, a); T.box(0.1, 0.3, 0, 1.3, 0.07, 0.6, 0xf1efe8, M.FABRIC, 'b'); T.quad([-0.55, 0.33, 0.3], [-0.55, 0.33, -0.3], [-1.05, 0.78, -0.3], [-1.05, 0.78, 0.3], 0xf1efe8, M.FABRIC, true); for (const u of [-0.5, 0.65]) T.box(u, 0.13, 0, 0.05, 0.26, 0.56, 0x9aa0a2, 0, 'tb'); p.frame(); };
  if (on) { for (let i = 0; i < 13; i++) for (const s of [1, -1]) chair(s * 8.8, -10.8 + i * 1.8, s > 0 ? Math.PI : 0); for (let i = 0; i < 6; i++) chair(-5 + i * 2, -14.4, -Math.PI / 2); }
  for (const [a, b] of [[[-15.5, 18], [15.5, 18]], [[15.5, 18], [15.5, -25]], [[15.5, -25], [-15.5, -25]], [[-15.5, -25], [-15.5, 18]]] as const) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.4); T.beam([a[0], 1.1, a[1]], [b[0], 1.1, b[1]], 0.05, 0x34393c); T.beam([a[0], 0.6, a[1]], [b[0], 0.6, b[1]], 0.03, 0x34393c); for (let i = 0; i < n; i++) { const f = i / n; T.beam([a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f], [a[0] + (b[0] - a[0]) * f, 1.1, a[1] + (b[1] - a[1]) * f], 0.045, 0x34393c); } p.fence(a[0], a[1], b[0], b[1], -0.2, 1.1); }
}
