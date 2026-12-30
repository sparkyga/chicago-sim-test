import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { curtain } from '../exteriors/facade';
import { type Kit, SANS, write } from '../exteriors/kit';

/** The bank at North Avenue and Clark Street, built in 1961 for North Federal Savings by Naess & Murphy: a dark grey frame of steel around the whole house, its flat roof far over walls that stand
 *  back behind the posts. The west side with its white panels, grey fins, two strips of glass and the roof over the drive is after a photo of 2020 (Commons, Moody Church Chicago 2020-9487).
 *  Toward the two streets it is of glass, so that one sees the bank at work: that is in the brief for its protection, how the panes are divided is a guess. The posts stand as in the county's photo of 2025. */
const FRAME = 0x646d76, WHITE = 0xe6e7e4, FIN = 0x9ba1a5, PALE = 0xd5d8d9, ROOF = 0xaaa699, POST = 0xb4b09a, BLUE = 0x22397c, YELLOW = 0xe0b32c;
const H = 8.2, D = 17.8, L = 21.35, IN = 1.6, END = 1.2, TOP = 7.15;
export function northfederal(k: Kit) {
  k.cast = 100; const p = k.wall(1453.04, 971.34, 1495.72, 970.45), S = p.draw; p.frame(); // +x to North Avenue, -z to Clark Street
  p.floor(-D, -L, 0.1, L, 0.12, 0xc6c1b6, M.CONCRETE, 0.6); p.block([[-IN, -L + END], [-IN, L - END], [-D + IN, L - END], [-D + IN, -L + END]], 0, H);
  S.box(-D / 2, 7.68, 0, D, 0.84, L * 2, FRAME); S.box(-D / 2, 8.15, 0, D + 0.16, 0.12, L * 2 + 0.16, 0x4d555d); S.box(-D / 2, 8.2, 0, D - 0.5, 0.06, L * 2 - 0.5, ROOF, 0, 'b'); S.box(-D / 2, 7.23, 0, D - 0.3, 0.1, L * 2 - 0.3, 0xe9e9e4);
  S.box(-D / 2 + 1, 8.75, 9.5, 2.3, 1.1, 14, 0xdadcdb, M.LOUVER, 'b'); // the long cooler on the roof
  for (let i = 0; i <= 7; i++) for (const x of [-0.18, -D + 0.18]) p.box(x, 3.66, L - 0.18 - ((L * 2 - 0.36) * i) / 7, 0.3, 7.3, 0.3, FRAME, 0, 'tb');
  const side = (x: number, z: number, a: number, l: number, cols: number, name: number) => {
    p.frame(x, 0.12, z, a); curtain(S, 0, 0, TOP - 0.1, -l, l, cols, 2, { glass: 0x3d625f, bar: FIN, lit: 0.45, seed: cols, frost: 0x4a706c });
    S.box(0.09, 3.52, 0, 0.18, 0.5, l * 2, PALE); S.box(0.06, 0.12, 0, 0.16, 0.24, l * 2, FRAME);
    for (const z0 of [-0.95, 0.95]) S.box(0.1, 1.2, z0, 0.12, 2.4, 0.1, FRAME); S.box(0.1, 2.4, 0, 0.14, 0.12, 2, FRAME); S.box(0.1, 1.2, 0, 0.1, 2.4, 0.06, FRAME); for (const z0 of [-0.16, 0.16]) S.box(0.2, 1.15, z0, 0.05, 1, 0.04, 0xc9cdce);
    p.board(6.2, 0.5, (c, w, h) => write(c, 'WINTRUST BANK', w / 2, h * 0.54, w * 0.98, h * 0.94, '#f3f4f2', { font: SANS, weight: 700, lit: true }), (a ? END : IN) + 0.02, 7.56, name, { cut: true, on: true });
  };
  side(-IN, 0, 0, L - END, 28, 10); side(-D / 2, -L + END, Math.PI / 2, D / 2 - IN, 10, 0);
  const panels = (x: number, z: number, a: number, l: number, glass: number) => {
    p.frame(x, 0.12, z, a); const n = Math.round((l * 2) / 1.22), w = (l * 2) / n; S.box(-0.05, TOP / 2, 0, 0.1, TOP, l * 2, WHITE, 0, 'kb');
    for (let i = 0; i < glass; i++) { const m = l - (i + 0.5) * w; S.quad([0.02, 0.5, m + w * 0.4], [0.02, 0.5, m - w * 0.4], [0.02, 6.6, m - w * 0.4], [0.02, 6.6, m + w * 0.4], 0x4f8482, M.WINDOW); S.box(0.03, 3.52, m, 0.06, 0.4, w * 0.8, FIN, 0, 'k'); }
    for (let i = 0; i <= n; i++) S.box(0.1, TOP / 2, l - i * w, 0.2, TOP, 0.12, FIN, 0, 'kb'); S.box(0.02, 6.62, 0, 0.05, 0.06, l * 2, 0xcfd2d1, 0, 'k');
  };
  panels(-D / 2, L - END, -Math.PI / 2, D / 2 - IN, 2); panels(-D + IN, 0, Math.PI, L - END, 2); p.frame();
  // The roof over the drive, on round posts, with two machines for people in cars.
  const q = k.at(1449.1, 957.9), T = q.draw; T.box(0, 3.62, 0, 7.4, 0.62, 7.4, 0xd9dcdc); T.box(0, 3.96, 0, 7.5, 0.1, 7.5, 0xc3c8ca); T.box(0, 3.42, 0, 7.46, 0.06, 7.46, 0xbfc4c6);
  for (const [x, z] of [[-1.7, 2.6], [-1.7, -2.6], [2.0, 2.6], [2.0, -2.6]]) { q.box(x, 0.06, z, 1.1, 0.24, 1.6, 0xbdb9ae, M.CONCRETE, 'b'); q.column(x, z, 0.1, 3.4, 0.3, POST); }
  for (const x of [-1.7, 2.0]) { q.box(x, 0.06, 0, 1.1, 0.24, 3.4, 0xbdb9ae, M.CONCRETE, 'b'); q.box(x, 1.08, 0.2, 0.75, 1.9, 0.95, BLUE); T.box(x - 0.39, 1.25, 0.2, 0.04, 0.9, 0.62, 0xc9cccd); T.box(x - 0.42, 1.45, 0.2, 0.03, 0.26, 0.36, 0x6f8fa0, M.LIT); for (const z of [-0.75, 1.15]) q.column(x - 0.2, z, 0.1, 1.1, 0.08, YELLOW, 0, 8); }
}
export function bankGround(g: Game) {
  g.world.clearing([[1452, 952], [1496.3, 951.6], [1496.3, 971.2], [1452, 972]], { trees: false, furniture: false, cars: false, buildings: true, doors: true, roofs: true });
  g.world.clearing([[1445.4, 953.6], [1452.9, 953.6], [1452.9, 962], [1445.4, 962]], { trees: false, furniture: false, cars: false, buildings: true, doors: true, posts: true });
}
