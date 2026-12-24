import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';

/** Crilly Court, after photos: twelve narrow houses of tan stone. Over the windows with an arch stand gables full of little squares, always two side by side;
 *  the houses between them have plain windows and a black rail along the roof. All woodwork is black. At the south end a stone post says that the street is private. */
const CUT = M.CONCRETE, WALL = 0xc4b18c, TRIM = 0xd3c29d, ROUGH = 0xb09c78, BLACK = 0x26262a, HOLE = 0x6f6250;
/** Where one house ends and the next begins on Crilly Court, from Eugenie Street north, and what is on top: an arch on the right, plain, or an arch on the left. */
const Z = [783.2, 777.7, 772.7, 766.7, 761.7, 756.7, 751.4, 745.6, 740.9, 735.2, 730, 724.7, 719.1], TOPS = 'rprlplrprlpl', DOOR = [0.22, 0.16, 0.22, 0.16, 0.16, 0.16, 0.22, 0.16, 0.84, 0.78, 0.84, 0.78]; // the paper round counts on these doors
const FLOOR = 5, H = 9.05;

/** A ring of rough stones over an opening, from its middle at (y, z). */
function stones(S: Shape, x: number, y: number, z: number, r: number, w: number, n = 9) {
  const P = (a: number, e: number) => [x, y + Math.sin(a) * e, z + Math.cos(a) * e];
  for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n - 0.02; S.quad(P(a, r), P(a, r + w), P(b, r + w), P(b, r), i % 2 ? ROUGH : TRIM, CUT); }
}
/** Pointed gable with a cap of stone, sunk squares in rows. */
function gable(S: Shape, z: number, half: number, y: number, h: number) {
  const x = 0.42, at = (v: number) => half * (1 - (v - y) / h);
  S.quad([x, y, z + half], [x, y, z - half], [x, y + h, z], [x, y + h, z], WALL, CUT); S.quad([0.05, y, z + half], [x, y, z + half], [x, y + h, z], [0.05, y + h, z], TRIM, CUT); S.quad([x, y, z - half], [0.05, y, z - half], [0.05, y + h, z], [x, y + h, z], TRIM, CUT);
  S.quad([0.05, y, z - half], [0.05, y, z + half], [0.05, y + h, z], [0.05, y + h, z], ROUGH, CUT); // from the roof
  for (const s of [1, -1]) S.beam([x + 0.03, y + 0.04, z + s * half], [x + 0.03, y + h + 0.06, z], 0.17, TRIM, CUT);
  for (let r = 0; r < 3; r++) { const v = y + 0.2 + r * 0.44, n = Math.floor((at(v + 0.34) * 2 - 0.35) / 0.44); for (let i = 0; i < n; i++) { const c = z + (i - (n - 1) / 2) * 0.44; S.quad([x + 0.015, v, c + 0.15], [x + 0.015, v, c - 0.15], [x + 0.015, v + 0.3, c - 0.15], [x + 0.015, v + 0.3, c + 0.15], HOLE); } }
}

export function crilly(k: Kit) {
  k.cast = 90;
  for (let i = 0; i < 12; i++) {
    const zs = Z[i], zn = Z[i + 1], X = (z: number) => 1169.31 + (z - 719.14) * 0.0172, p = k.wall(X(zs), zs, X(zn), zn), S = p.draw, L = zs - zn, d = L / 2 - Math.min(Math.max(L * DOOR[i], 1.15), L - 1.15), t = TOPS[i], sheet = (a: number, b: number, y0: number, y1: number, c = WALL) => S.quad([0.05, y0, b], [0.05, y0, a], [0.05, y1, a], [0.05, y1, b], c, CUT);
    // The door stays the one of the house. Beside it the wide window of the parlor.
    const [a, b] = d > 0.4 ? [-L / 2, d - 0.78] : d < -0.4 ? [d + 0.78, L / 2] : [-L / 2, d - 0.78];
    sheet(a, b, 1.25, FLOOR); if (Math.abs(d) <= 0.4) { sheet(d + 0.78, L / 2, 1.25, FLOOR); win(S, 0.05, 1.9, (d + 0.78 + L / 2) / 2, 1, 2.1, { cols: 1, rows: 2, frame: BLACK, trim: TRIM }); } else if (L / 2 - Math.abs(d) > 0.8) d > 0 ? sheet(d + 0.78, L / 2, 1.25, FLOOR) : sheet(-L / 2, d - 0.78, 1.25, FLOOR);
    const m = (a + b) / 2, w = Math.min(2.1, b - a - 0.5); win(S, 0.05, 1.75, m, w, 2.35, { cols: Math.abs(d) <= 0.4 ? 1 : 3, rows: 2, frame: BLACK, trim: TRIM, bar: 0.09, lit: i % 3 !== 1 }); S.box(0.1, 4.24, m, 0.14, 0.3, w + 0.5, ROUGH, CUT, 'k'); S.box(0.1, 3.4, m, 0.08, 0.1, w, BLACK, 0, 'k');
    sheet(d - 0.78, d + 0.78, 4.05, FLOOR); stones(S, 0.09, 3.72, d, 0.72, 0.42);
    S.box(0.1, FLOOR, 0, 0.2, 0.26, L, TRIM, CUT, 'klr'); S.box(0.08, FLOOR - 0.42, 0, 0.1, 0.12, L, ROUGH, CUT, 'klr');
    sheet(-L / 2, L / 2, FLOOR, H + 0.35);
    const small = (z: number) => win(S, 0.05, 7.35, z, 0.85, 0.72, { cols: 2, rows: 1, frame: BLACK, trim: TRIM, bar: 0.08 });
    if (t === 'p') {
      for (const s of [1, -1]) win(S, 0.05, 5.75, s * 0.78, 0.98, 2.35, { cols: 1, rows: 2, frame: BLACK, trim: TRIM, bar: 0.08, lit: i % 2 === 0 });
      S.box(0.3, H + 0.42, 0, 0.5, 0.16, L, BLACK, 0, 'k'); S.box(0.24, H + 1.05, 0, 0.36, 0.14, L, BLACK, 0); for (const s of [1, 0, -1]) S.box(0.26, H + 0.85, s * (L / 2 - 0.2), 0.42, 0.95, 0.36, BLACK); for (let j = 0; j < 8; j++) if (j % 4 !== 3) S.box(0.24, H + 0.75, (j - 3.5) * (L / 8.6), 0.1, 0.5, 0.42, 0x34343a, 0, 'k');
    } else {
      const s = t === 'r' ? -1 : 1, z = s * (L / 2 - 1.62); // the arch lies toward the twin
      win(S, 0.05, 5.7, z, 1.75, 2.75, { arch: true, cols: 2, rows: 2, frame: BLACK, trim: TRIM, bar: 0.09, lit: i % 4 === 2 }); stones(S, 0.09, 5.7 + 2.75 - 0.875, z, 0.95, 0.4, 11); small(-s * (L / 2 - 1.05));
      gable(S, z, 1.75, H + 0.1, 1.95); S.box(0.3, H + 0.02, z, 0.55, 0.2, 3.7, TRIM, CUT, 'k'); S.box(0.28, H + 0.3, -s * (L / 2 - 0.8), 0.45, 0.3, 1.6, BLACK, 0, 'k');
      if (s < 0) { S.box(0.42, H + 0.6, -L / 2, 0.3, 1.5, 0.34, TRIM, CUT); S.cyl(0.42, -L / 2, H + 1.35, H + 1.65, 0.2, 0.05, 6, TRIM, CUT); } // between the two gables
    }
  }
  // A post on each side where the court leaves Eugenie Street.
  for (const x of [1175.4, 1185.6]) { const q = k.at(x, 785.6, -Math.PI / 2), S = q.draw; S.box(0, 0.15, 0, 1, 0.5, 1, TRIM, CUT); S.box(0, 1.1, 0, 0.78, 1.5, 0.78, WALL, CUT); S.box(0, 1.95, 0, 0.98, 0.18, 0.98, TRIM, CUT); S.box(0, 2.12, 0, 1.12, 0.16, 1.12, ROUGH, CUT); q.block([[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]], -0.3, 2.2);
  for (const a of [0, Math.PI]) q.board(0.68, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#c4b18c'); write(c, 'CRILLY COURT', w / 2, h * 0.32, w * 0.9, h * 0.24, '#8a7858'); write(c, 'PRIVATE', w / 2, h * 0.7, w * 0.62, h * 0.24, '#8a7858'); }, a ? -0.4 : 0.4, 1.5, 0, { a, key: 'crilly' });
  }
}
