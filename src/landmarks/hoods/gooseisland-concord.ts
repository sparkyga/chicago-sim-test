import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, glaze, volume } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { apron } from './gooseisland-river';

/** 1229 W Concord Place, Gensler 2023, the only house that was built of Lincoln Yards. After photographs of its architects: eight storeys with bands of white metal, round corners,
 *  a deep white balcony on every floor toward the river, and beside them a box of blue glass that reaches out over the terrace on three posts. 44 m high with the louvers on its roof. */
export const CONCORD: XZ[] = [[-785.69, 777.34], [-785.65, 779.19], [-780.22, 788.95], [-778.23, 787.7], [-776.75, 790.34], [-781.85, 793.03], [-774.8, 807.92], [-773.95, 808.77], [-771.09, 809.22], [-693.38, 765.45], [-692.73, 763.66], [-701.51, 747.73], [-691.26, 742.18], [-696.88, 731.4], [-699.65, 729.94], [-700.97, 730.2], [-784.93, 775.81]];
const CUT = M.CONCRETE, G = M.GLOSS, WHITE = 0xe9ebeb, UNDER = 0xdfe2e3, BLUE = 0x3f6478, PALE = 0x6f8b94;

/** A box seen from above, with its corners rounded by `r`: (x0, z0), (x0, z1), (x1, z1), (x1, z0). */
export function rounded(x0: number, x1: number, z0: number, z1: number, r: number[], n = 5): XZ[] {
  const C: XZ[] = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], out: XZ[] = [];
  C.forEach((c, i) => {
    const a = C[(i + 3) % 4], b = C[(i + 1) % 4], u = (p: XZ, q: XZ): XZ => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, d = u(a, c), e = u(c, b), R = r[i]; if (!R) { out.push(c); return; }
    for (let k = 0; k <= n; k++) { const t = (k / n) * (Math.PI / 2), s = Math.sin(t) - 1, o = 1 - Math.cos(t); out.push([c[0] + (d[0] * s + e[0] * o) * R, c[1] + (d[1] * s + e[1] * o) * R]); }
  });
  return out;
}
const wall = (D: Shape, x: number, l: number, y0: number, y1: number, c: number, m = 0) => D.quad([x, y0, l / 2], [x, y0, -l / 2], [x, y1, -l / 2], [x, y1, l / 2], c, m);

export function concord(k: Kit) {
  apron(k, CONCORD, 17, 0xbdb9b0);
  const p = k.wall(-771.09, 809.22, -693.38, 765.45, 3.75), FL = [0, 5.6, 10.2, 14.8, 19.4, 24, 28.6, 33.2, 37.8], EAST = -41.6; // +x to the south, -z to the river
  // The body: labs to the south, offices to the north, both of glass, the ground floors standing back at the river.
  const south = rounded(-19.4, 0, EAST, 47, [0, 0, 3, 4]), north = rounded(-35.8, -19.4, -46, 42.6, [4, 3, 0, 0]);
  volume(p, south, -1.6, 38.2, 0x4c636d, M.GLASS, { parapet: 0.3, roof: 0xb9bcbc }); volume(p, north, -1.6, 38.2, 0x3a5767, M.GLASS, { parapet: 0.3, roof: 0xb9bcbc });
  [south, north].forEach((ring, b) => each(p, ring, (D, l, i) => {
    const long = l > 6; if (l < 0.3) return;
    for (let f = 0; f < 8; f++) { const y0 = FL[f], y1 = FL[f + 1]; if (long) glaze(D, 0.05, y0 + (f ? 0.45 : 0.1), y1 - 0.45, -l / 2, l / 2, Math.round(l / (b ? 1.7 : 1.5)), 1, { glass: b ? BLUE : PALE, bar: b ? 0xa9b4b9 : 0xdfe3e3, lit: f ? 0.3 : 0.6, seed: b * 40 + f * 5 + i, wide: b ? 0.07 : 0.1 }); else wall(D, 0.05, l, y0 + 0.45, y1 - 0.45, b ? BLUE : PALE, G); D.box(b ? 0.1 : 0.22, y1, 0, b ? 0.22 : 0.46, b ? 0.42 : 0.9, l + (b ? 0.04 : 0.1), WHITE, 0, 'k'); }
    if (!b && l > 60) for (let i = 0; i < 28; i++) D.box(0.24, 21.7, -l / 2 + 1.6 + i * ((l - 3.2) / 27), 0.34, 32.2, 0.07, WHITE, 0, 'ktb'); // slender fins, which throw slanting shadows
  }));
  // The box that reaches out over the terrace, two storeys up.
  const box = rounded(-35.8, -19.2, -58.2, -44, [3.2, 0, 0, 2.2], 6); volume(p, box, FL[2] - 0.5, 39, 0x33536a, M.GLASS, { parapet: 0.4, roof: 0xb9bcbc });
  each(p, box, (D, l, i) => { if (Math.abs(l - 16.6) < 0.05) return; for (let f = 2; f < 8; f++) { const y0 = FL[f], y1 = FL[f + 1]; if (l > 6) glaze(D, 0.05, y0 + 0.2, y1 - 0.2, -l / 2, l / 2, Math.round(l / 1.6), 1, { glass: BLUE, bar: 0x9fb0b8, lit: 0.3, seed: 90 + f * 3 + i, wide: 0.07 }); else wall(D, 0.05, l, y0 + 0.2, y1 - 0.2, BLUE, G); wall(D, 0.07, l, y0 + 1.15, y0 + 1.22, 0x9fb0b8); D.box(0.08, y1, 0, 0.2, 0.34, l + 0.03, WHITE, 0, 'k'); } D.box(0.1, FL[2] - 0.25, 0, 0.3, 0.7, l + 0.05, WHITE, 0, 'k'); });
  under(p, box, FL[2] - 0.52); for (const [x, z] of [[-34, -55.8], [-21.2, -55.8], [-21.2, -45.6]]) { p.box(x, FL[2] / 2 - 1, z, 1.15, FL[2] + 1, 1.7, 0xd9dbda, G, 'tb'); p.draw.box(x, 4.6, z, 1.17, 0.06, 1.72, 0x9ea3a4, 0, 'tb'); }
  // Ways in from both streets: a portal of white metal set into the glass, a dark lobby behind double doors, a foot of stone beside it. Where they are is a guess.
  for (const [x, z, a] of [[-35.8, -8, Math.PI], [0, 22, 0]] as const) {
    p.frame(x, 0, z, a); const D = p.draw; D.box(0.5, 4.3, 0, 1.6, 0.45, 9, WHITE, 0); for (const e of [1, -1]) D.box(0.5, 1.6, e * 4.3, 1.6, 5.2, 0.4, WHITE, 0, 'b'); p.bump(0, 1.3, 4.1, 4.5, -1, 4.5); p.bump(0, 1.3, -4.5, -4.1, -1, 4.5); wall(D, 0.12, 8.2, -1, 4.1, 0x23282b, G);
    glaze(D, 0.14, 0.05, 4, -4, 4, 6, 2, { glass: 0x55656b, bar: 0x1f2325, lit: 1, seed: 7, wide: 0.07 }); for (const e of [0.62, -0.62]) { D.box(0.2, 1.2, e, 0.08, 2.4, 1.14, 0x1f2325, 0, 'kb'); D.quad([0.25, 0.15, e + 0.45], [0.25, 0.15, e - 0.45], [0.25, 2.25, e - 0.45], [0.25, 2.25, e + 0.45], 0x6f7f84, M.WINDOW); D.box(0.29, 1.15, e * 0.2, 0.05, 0.9, 0.05, 0xc9cccc, G); }
    for (const e of [1, -1]) D.box(0.12, 0.2, e * 12, 0.26, 1.1, 14.6, 0x6f7274, CUT, 'kb');
  }
  p.frame();
  // Balconies: slabs with a tall rounded edge of white metal, a rail of glass on it. The lowest one is longer.
  for (let f = 1; f < 9; f++) {
    const roof = f === 8, r = rounded(-19.3, 0.5, f === 1 ? -50 : -46.6, EAST + 0.1, [0, 0, 0, f === 1 ? 6 : 4.2], 7), y = FL[f]; slab(p, r, y - 0.75, y + 0.18); if (roof) continue;
    each(p, r, (D, l, i) => { if (i < 2 || l < 0.3) return; wall(D, -0.16, l, y + 0.18, y + 1.15, 0x9fb8c0, M.GLASS); D.quad([-0.16, y + 0.18, -l / 2], [-0.16, y + 0.18, l / 2], [-0.16, y + 1.15, l / 2], [-0.16, y + 1.15, -l / 2], 0x9fb8c0, M.GLASS); D.box(-0.16, y + 1.17, 0, 0.07, 0.05, l, 0xd0d5d6); p.fence(...at(p, -0.16, -l / 2), ...at(p, -0.16, l / 2), y, y + 1.15); });
  }
  // Doors behind the balconies and at the lobby.
  p.frame(-10, 0, EAST, Math.PI / 2); for (const z of [-6, 0, 6]) for (const s of [1, -1]) { p.draw.quad([0.14, 0.05, z + s * 0.62 + 0.55], [0.14, 0.05, z + s * 0.62 - 0.55], [0.14, 2.7, z + s * 0.62 - 0.55], [0.14, 2.7, z + s * 0.62 + 0.55], 0x33464f, M.WINDOW); p.draw.box(0.17, 1.35, z + s * 0.62, 0.05, 2.7, 0.06, WHITE, 0, 'kb'); } p.frame();
  // Louvers hide the machines on the roof.
  const pent = rounded(-32, -0.8, -38, 40, [1, 1, 3, 3], 3); volume(p, pent, 38, 43.9, 0xb7bdbf, M.LOUVER, { parapet: 0.6, roof: 0x9b9f9f }); each(p, pent, (D, l) => { if (l < 6) return; const n = Math.round(l / 1.5); for (let i = 0; i <= n; i++) D.box(0.12, 41, -l / 2 + (l * i) / n, 0.24, 5.8, 0.08, 0xd3d7d8, 0, 'ktb'); });
  terraces(k);
}
const at = (p: Place, x: number, z: number): [number, number] => { const [t, , v, a] = (p as unknown as { turned: number[] }).turned, c = Math.cos(a), s = Math.sin(a); return [t + c * x + s * z, v - s * x + c * z]; };
/** A slab with its under side. */
function slab(p: Place, ring: XZ[], y0: number, y1: number) { each(p, ring, (D, l, i) => { if (i < 2) return; wall(D, 0, l, y0 + 0.28, y1, WHITE); D.quad([-0.5, y0, l / 2], [-0.5, y0, -l / 2], [0, y0 + 0.28, -l / 2], [0, y0 + 0.28, l / 2], WHITE); }); flat(p.draw, ring, y1, 0xc9c5bb, CUT); under(p, ring, y0 + 0.02); p.block(ring, y0, y1); }
function under(p: Place, ring: XZ[], y: number) { const n = ring.length; for (let i = 1; i + 1 < n; i++) { const [a, b, c] = [ring[0], ring[i], ring[i + 1]]; p.draw.tri([a[0], y, a[1]], [c[0], y, c[1]], [b[0], y, b[1]], UNDER, 0); } }

/** Beds between low walls of pale concrete on the way down to the river, with lamps no higher than a knee. The lines are those of the map. */
const BEDS: XZ[][] = [[[-696.6, 750.4], [-689, 764], [-680.7, 770]], [[-693.5, 760.8], [-684.2, 745.9]], [[-688.1, 742.9], [-679.5, 761.9]], [[-693.9, 740.9], [-687.6, 730.9]], [[-690.5, 738.3], [-684.4, 728.2]], [[-704.1, 731.8], [-692.9, 725.8]]];
function terraces(k: Kit) {
  for (const L of BEDS) for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0])), l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.box(0, 0.05, 0, l, 1.1, 0.34, 0xcbc8c0, CUT, 'b'); p.draw.box(0, 0.62, 0, l + 0.04, 0.06, 0.4, 0xdad7cf, CUT, 'b'); }
  for (const [x, z] of [[-698.6, 746.2], [-694.2, 743.8], [-689.6, 741.2], [-683.6, 737.6]]) { const p = k.at(x, z, 0.5); p.draw.box(0, 0.45, 0, 0.18, 0.9, 0.18, 0x24282a); p.draw.box(0.1, 0.74, 0, 0.03, 0.16, 0.14, 0xfff0d0, M.LAMP); }
}
