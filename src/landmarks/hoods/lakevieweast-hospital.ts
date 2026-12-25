import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, glaze, mine } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import { flat, walls, type XZ } from '../exteriors/roofs';
import { lot, sheet } from './northcenter-parts';

/** Illinois Masonic, the Center for Advanced Care with its addition of 2025 and the bed tower over both, after the architects' photos: brick along Barry Avenue, a curved front of glass
 *  behind rows of louvers round the drive on Nelson Street, an open storey on white columns, five floors of blue glass, a white band with the name, white shafts beside the tracks. */
const CUT = M.CONCRETE, WHITE = 0xe6e8e8, BRICK = 0x9c7d66, LOUVER = 0xc9ccc9, GLASS = 0x4a76a6, BAR = 0x9fb0ba, Y = 7.1;
/** Down the west side, along Nelson Street, up the east side, back along Barry Avenue. The first DRIVE walls after the west side look at the drive. */
const WEST: XZ[] = [[-258.5, -1980], [-258.2, -1970.4], [-261.6, -1970.3], [-261.2, -1951.6], [-257.5, -1951.7]];
const DRIVE: XZ[] = [[-257.3, -1942.3], [-252.8, -1938.8], [-246.2, -1937.2], [-235.7, -1942.8], [-226.6, -1944.9], [-215.9, -1944.6], [-205, -1942.6], [-197.5, -1941.7], [-186, -1943.7], [-181.7, -1943.7], [-177.8, -1941.4], [-175.5, -1937.8], [-174.2, -1933.7], [-174.2, -1928.6], [-175.8, -1919.5], [-175.8, -1913.9]];
const EAST: XZ[] = [[-174, -1904.4], [-136.8, -1905.3], [-137.7, -1982.9]];
const BARRY: XZ[] = [[-151, -1982.4], [-153.6, -1985.2], [-154.1, -1997.1], [-179.2, -1996.9], [-178.8, -1984.6], [-191.9, -1981.9], [-208.1, -1984.3], [-245.4, -1982.8]];
export const HOSPITAL: XZ[] = [...WEST, ...DRIVE, ...EAST, ...BARRY];
export const CARE: XZ = [-169.6, -1960.1], ADDITION: XZ = [-236, -1962];
/** The bed tower: a long bar, and a rounded wing at its east end that comes forward over the drive. */
const BAR_: XZ[] = [[-257, -1980], [-256.2, -1941.2], [-246.5, -1939.4], [-216, -1945], [-187.5, -1944.4], [-187.5, -1980]], WING: XZ[] = [[-187.5, -1980], [-187.5, -1940.2], [-181, -1938.6], [-176.4, -1934.6], [-173.4, -1928.4], [-172.6, -1920.4], [-172.8, -1912.4], [-140, -1913.2], [-141.6, -1980]];
const F0 = 14.4, F1 = 18.2, F2 = 36.6, TOP = 40;

/** Rows of louvers before a wall of glass. */
const louvers = (S: Shape, l: number, ys: number[], d: number) => { for (const y of ys) S.box(d / 2 + 0.1, y, 0, d, 0.13, l + d * 0.6, LOUVER, 0, 'klr'); };
const rows = (y0: number, y1: number, n: number) => Array.from({ length: n }, (_, i) => y0 + ((y1 - y0) * (i + 0.5)) / n);
/** Tall narrow slots in twos and threes, as the brick has them. */
function slots(S: Shape, l: number, seed: number) {
  const n = Math.max(1, Math.round(l / 2.3)), c = l / n; for (const [y, h] of [[5.6, 2.9], [10, 2.9]]) for (let i = 0; i < n; i++) { if (lot(seed + i * 1.7) < 0.24) continue; const z = -l / 2 + c * (i + 0.5); sheet(S, 0.04, y - 0.12, y + h + 0.12, z - 0.5, z + 0.5, 0x4b3f38); sheet(S, 0.06, y, y + h, z - 0.38, z + 0.38, 0x33434d, lot(seed + i + y) < 0.4 ? M.WINDOW : M.GLASS); }
}
/** Upright slab with everything on top: its underside is seen from the drive. */
function slab(p: Place, ring: XZ[], y0: number, y1: number, color: number, code: number) {
  const r = mine(p, ring), D = p.draw; walls(D, r, y0, y1, color, code); flat(D, r, y1 - 0.5, 0xb9b7b0, CUT); walls(D, [...r].reverse(), y1 - 0.5, y1, color, code); p.block(r, y0, y1); return r;
}
const NAME = (c: CanvasRenderingContext2D, W: number, H: number) => { c.fillStyle = '#e6e8e8'; c.fillRect(0, 0, W, H); write(c, 'Illinois Masonic Medical Center', W / 2, H / 2, W * 0.98, H * 0.8, '#3c3f63', { weight: 700 }); };

/** Brick, glass and shafts from the street to the open storey. */
export function hospitalBase(k: Kit) {
  const p = k.at(-200, -1955, 0, Y), D = p.draw, r = mine(p, HOSPITAL), w = WEST.length, s = w + DRIVE.length; walls(D, r, -1.2, F0, WHITE, CUT); flat(D, r, F0 - 0.5, 0xb9b7b0, CUT); p.block(r, -1.2, F0 - 0.5);
  each(p, r, (S, l, i) => {
    if (i < w) return; 
    if (i < s) { glaze(S, 0.05, 0.2, F0 - 1, -l / 2, l / 2, Math.max(1, Math.round(l / 1.6)), 4, { glass: GLASS, bar: BAR, lit: 0.35, seed: i }); louvers(S, l, rows(4.4, F0 - 1, 8), 0.55); S.box(0.3, F0 - 0.5, 0, 0.6, 1, l + 0.3, WHITE, 0, 'k'); return; }
    const pavilion = i >= s + 5 && i <= s + 7; if (pavilion) { glaze(S, 0.05, 0.3, 9.4, -l / 2, l / 2, Math.max(1, Math.round(l / 1.7)), 4, { glass: 0x55717f, bar: 0x8b959a, lit: 0.45, seed: i }); sheet(S, 0.05, 9.4, F0, -l / 2, l / 2, BRICK, M.BRICK); return; }
    sheet(S, 0.02, -1.2, F0, -l / 2, l / 2, BRICK, M.BRICK); S.box(0.12, F0 - 0.15, 0, 0.24, 0.3, l + 0.2, 0xcfcabf, CUT, 'k'); if (l > 3) { slots(S, l, i * 9); S.box(0.08, 4.5, 0, 0.16, 0.3, l, 0xcfcabf, CUT, 'k'); sheet(S, 0.05, 0.9, 3.6, -l / 2 + 0.9, l / 2 - 0.9, 0x2b3338, M.GLASS); const n = Math.round(l / 3); for (let j = 1; j < n; j++) S.box(0.1, 2.2, -l / 2 + 0.9 + ((l - 1.8) * j) / n, 0.18, 2.9, 0.7, BRICK, M.BRICK, 'k'); }
  });
  // Roof over the entrance: a thin plate on two pairs of slanted columns.
  { const q = k.at(-206, -1935, 0, Y), S = q.draw; S.box(0, 4.55, 0, 26, 0.3, 9, 0xd7dcdc); q.block([[-13, -4.5], [13, -4.5], [13, 4.5], [-13, 4.5]], 4.4, 4.7); for (const x of [-8.5, 8.5]) for (const e of [1, -1]) { S.beam([x, -0.2, 2.6], [x + e * 1.4, 4.5, 2.6], 0.3, 0xe9ebea); q.post(x, 2.6, 0.25, 0, 3); } }
}
/** The open storey, the five floors of beds, the band with the name, and the shafts. */
export function hospitalTower(k: Kit) {
  const p = k.at(-200, -1960, 0, Y), D = p.draw;
  // Behind the columns the storey of machines is a plain white wall, flush with the glass toward Barry Avenue.
  const back: XZ[] = [[-257, -1980.4], [-256.4, -1949], [-187, -1951], [-180, -1946], [-179, -1921], [-141, -1921], [-142, -1980.4]], b = mine(p, back); walls(D, b, F0 - 0.6, F1, 0xd5d5d1, CUT); p.block(b, F0 - 0.6, F1);
  for (const [x, z] of [[-250, -1942.5], [-240, -1943.5], [-230, -1945.5], [-220, -1947], [-210, -1947.2], [-200, -1946.8], [-190, -1946.4], [-181, -1941.4], [-177, -1933], [-175.6, -1922], [-163, -1915.6], [-150, -1915.8]]) { const [u, , v] = p.local(x, 0, z); D.box(u, (F0 + F1) / 2 - 0.3, v, 0.7, F1 - F0 + 0.6, 0.7, WHITE, 0, 'tb'); }
  for (const [ring, up, skip] of [[BAR_, TOP, 4], [WING, TOP + 0.8, 0]] as [XZ[], number, number][]) {
    const r = slab(p, ring, F1, up, WHITE, CUT); under(D, r);
    each(p, r, (S, l, i) => {
      if (i === skip || (ring === BAR_ && i === 0)) return; const north = (ring === BAR_ && i === 5) || (ring === WING && i === 8); S.box(0.1, F1 + 0.2, 0, 0.3, 0.5, l + 0.2, WHITE, 0, 'k');
      if (ring === WING && i === 7) { glaze(S, 0.05, F1 + 0.6, F2, -l / 2 + 6, l / 2 - 1, Math.round(l / 3), 5, { glass: 0x8fa9b5, bar: 0xe0e4e4, lit: 0.3, seed: 5, wide: 0.9 }); return; }
      glaze(S, 0.05, F1 + 0.5, F2, -l / 2 + 0.2, l / 2 - 0.2, Math.max(1, Math.round(l / (north ? 2.1 : 2.4))), north ? 10 : 5, { glass: north ? 0x3d5a78 : GLASS, bar: north ? 0x7d8b95 : BAR, lit: 0.22, seed: i + 3, wide: north ? 0.15 : 0.09 });
      if (!north) louvers(S, l, rows(F1 + 0.6, F2, 15), 0.6); else { sheet(S, 0.12, F1, F2 + 0.4, l / 2 - 0.9, l / 2, 0x2b3640, M.GLASS); if (ring === BAR_) S.box(0.06, F2 + 1.6, -6, 0.1, 0.7, 14, 0x8b9094, M.LOUVER, 'k'); }
    });
  }
  // The name on the band, toward the drive and toward Barry Avenue.
  { const q = k.wall(-246.5, -1939.4, -216, -1945, Y); q.board(27, 1.9, NAME, 0.12, F2 + 1.75, 0, { px: 40, key: 'name' }); const n = k.wall(-187.5, -1980, -257, -1980, Y); n.board(27, 1.9, NAME, 0.12, F2 + 1.75, -10, { px: 40, key: 'name' }); }
  // White shafts beside the tracks, with a strip of glass between them and the bar.
  p.frame(); for (const [ring, h] of [[[[-261.6, -1970.3], [-261.2, -1951.6], [-254.4, -1951.8], [-254.6, -1970.5]], 43.2], [[[-258.5, -1980.6], [-258.2, -1970.4], [-249, -1970.6], [-249.2, -1980.8]], 41.6]] as [XZ[], number][]) { const r = slab(p, ring, F0 - 1, h, 0xeceeee, CUT); each(p, r, (S, l) => { for (let y = 6; y < h; y += 6.2) if (y > F0) sheet(S, 0.03, y, y + 0.09, -l / 2, l / 2, 0xc3c8c8); }); }
  { const q = k.wall(-257.5, -1951.7, -257.3, -1942.3, Y); glaze(q.draw, 0.08, F1, F2 + 0.6, -4.4, 4.4, 4, 5, { glass: 0x6d92b5, bar: WHITE, lit: 0.2, seed: 8, wide: 0.16 }); }
  p.frame(); for (const [x, z, a, h] of [[-225, -1966, 16, 3.2], [-160, -1955, 12, 3.6]]) { const [u, , v] = p.local(x, 0, z); p.box(u, TOP + h / 2 - 0.4, v, a, h, 9, 0xc9ccca, M.LOUVER, 'b'); }
}
/** The underside of a slab: a fan is enough, both shapes are nearly convex. */
function under(D: Shape, r: XZ[]) { for (let i = 1; i + 1 < r.length; i++) D.quad([r[0][0], F1, r[0][1]], [r[i][0], F1, r[i][1]], [r[i + 1][0], F1, r[i + 1][1]], [r[i + 1][0], F1, r[i + 1][1]], 0xd9dad6, 0, true); }
