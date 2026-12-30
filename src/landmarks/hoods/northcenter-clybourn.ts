import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { BR, CUT, sheet, win, type Win } from './northcenter-homes';
import { mass } from './northcenter-parts';
import { inside, pavedTo } from './northcenter-shops';
import { ironFence } from './parts';

/** 2901 to 2915 N Clybourn, flats of 2006 in the wedge between Clybourn and Hoyne, after photographs of 2025: tan brick with fields of dark brown, stacks of black balconies on slanted struts,
 *  shops in blue steel under a canopy round the sharp corner, a clock over it. */
const TAN = 0xb39470, DARK = 0x5f5350, COPE = 0xe3ddcc, BLUE = 0x2f5f86, STEEL = 0x2c2f34, FLOORS = [4.7, 7.8, 10.9], TOP = 14.1;
const W: Win = { c: 0, f: 0xddd8c8, sill: false, one: true, bars: [1, 2] };
/** Three balconies over each other, `w` wide, with the doors behind them. Middle at z. */
function stack(S: Shape, p: Place, at: (x: number, z: number) => number[], z: number, w: number, d = 1.35) {
  for (const y of FLOORS) { win(S, y + 0.05, z, w * 0.66, 2.15, { ...W, n: 2 }); S.box(d / 2, y - 0.1, z, d, 0.2, w, STEEL); S.box(d - 0.03, y + 0.5, z, 0.05, 0.8, w - 0.1, 0x34373c, 0, 'tb'); for (const s of [1, -1]) S.box(d / 2, y + 0.5, z + s * (w / 2 - 0.03), d, 0.8, 0.05, 0x34373c, 0, 'tb'); S.box(d - 0.03, y + 1.04, z, 0.06, 0.06, w, STEEL); for (const s of [1, -1]) S.beam([0, y + 1.04, z + s * (w / 2 - 0.03)], [d, y + 1.04, z + s * (w / 2 - 0.03)], 0.06, STEEL, 0, 0); const q = (x: number, v: number) => at(x, z + v), A = [q(0, -w / 2), q(d, -w / 2), q(d, w / 2), q(0, w / 2)]; const [a, b, c, e] = A.map(([X, Z]) => p.world(X, y, Z)); p.floors.quad(a, b, c, e, 0.2); for (let i = 0; i < 3; i++) p.fence(A[i][0], A[i][1], A[i + 1][0], A[i + 1][1], y - 0.2, y + 1.06); }
  for (const s of [1, -1]) { const u = z + s * (w / 2 - 0.06); S.box(d - 0.08, (FLOORS[0] + FLOORS[2]) / 2 + 0.45, u, 0.1, FLOORS[2] - FLOORS[0] + 1.2, 0.1, STEEL, 0, 'tb'); for (const y of FLOORS.slice(1)) S.beam([0.05, y - 1.9, u], [d - 0.1, y - 0.15, u], 0.08, STEEL); }
}
const field = (S: Shape, y0: number, y1: number, a: number, b: number) => sheet(S, 0.025, y0, y1, Math.min(a, b), Math.max(a, b), DARK, BR);
/** A column of paired windows with dark brick between the floors. */
const column = (S: Shape, z: number, w: number, n = 2) => { for (const [i, y] of FLOORS.entries()) { win(S, y + 0.75, z, w, 1.6, { ...W, n }, 0.03); if (i) field(S, y - 0.75, y + 0.75, z - w / 2, z + w / 2); S.box(0.06, y + 0.68, z, 0.12, 0.09, w + 0.1, 0xcfc4ab, CUT, 'k'); } };
/** Shop windows in blue steel from a to b, a door in every other bay. */
function shops(S: Shape, p: Place, a: number, b: number, bays: number, doors: number[]) {
  const w = (b - a) / bays; sheet(S, 0.02, 0, 4.0, a, b, 0x23282d); S.box(0.12, 3.15, (a + b) / 2, 0.22, 0.22, b - a, BLUE, 0, 'k'); S.box(0.12, 3.95, (a + b) / 2, 0.24, 0.3, b - a, BLUE, 0, 'k');
  for (let i = 0; i <= bays; i++) S.box(0.13, 2.0, a + w * i, 0.28, 4.0, 0.42, BLUE, 0, 'kb'); for (let i = 0; i < bays; i++) { const u = a + w * i + 0.28, v = u + w - 0.56, dr = doors.includes(i); if (!dr) S.box(0.1, 0.35, (u + v) / 2, 0.2, 0.7, v - u, 0x24282c, 0, 'kb'); if (dr) sheet(S, 0.06, 0.1, 3.02, u, v, 0x4d5f69, M.WINDOW); else inside(p, i % 3 === 1 ? 'plants' : 'shelves', 0.07, 0.75, 3.02, u, v, i); sheet(S, 0.06, 3.3, 3.78, u, v, 0x4d5f69, M.GLASS); if (dr) { S.box(0.1, 1.25, (u + v) / 2, 0.06, 2.4, 1.9, BLUE, 0, 'k'); for (const s of [0.47, -0.47]) sheet(S, 0.14, 0.4, 2.3, (u + v) / 2 + s - 0.36, (u + v) / 2 + s + 0.36, 0x4d5f69, M.WINDOW); } else S.box(0.09, 1.9, (u + v) / 2, 0.05, 2.3, 0.06, BLUE, 0, 'k'); }
}
/** Steel canopy on rods. */
const roof = (S: Shape, a: number, b: number, y = 4.3, d = 1.25) => { S.box(d / 2, y, (a + b) / 2, d, 0.2, b - a, STEEL); S.box(d, y + 0.04, (a + b) / 2, 0.08, 0.34, b - a, STEEL); const n = Math.max(2, Math.round((b - a) / 3.2)); for (let i = 0; i < n; i++) { const z = a + ((b - a) * (i + 0.5)) / n; S.beam([0.02, y + 1.0, z], [d - 0.15, y + 0.1, z], 0.04, STEEL, 0, 0); } };
/** On Hoyne Avenue, metres from the corner and how much of the wall they take: the door of the flats, the garage. */ const HOLES = [[25.7, 2.4], [52.0, 4.4]];
/** Counter-clockwise on the map: the corner, Hoyne Avenue, the alley, the neighbor, Clybourn Avenue. */
const RING: XZ[] = [[-2553.58, -1592.74], [-2550.54, -1594.04], [-2552.39, -1656.13], [-2587.85, -1655.22], [-2602.93, -1641.11]];
export function wedge(k: Kit) {
  const { p } = mass(k, RING, k.ground(-2549.5, -1625), TOP, TAN, (S, l, i, q) => {
    const A = mid(i), at = (x: number, z: number) => { const c = Math.cos(A.a), s = Math.sin(A.a); return [A.x + c * x + s * z, A.z - s * x + c * z]; };
    if (i === 4) S.box(0.05, TOP + 0.02, -10.8, 0.5, 0.34, l - 21.6, COPE, CUT); else if (i === 1) S.box(0.05, TOP + 0.02, -8, 0.5, 0.34, l - 16, COPE, CUT); else if (i === 3) S.box(0.05, TOP + 0.02, 0, 0.5, 0.34, l, COPE, CUT); S.box(0.03, 0.3, 0, 0.08, 0.6, l, 0xcfc4ab, CUT, 'kb');
    if (i === 4) { // Clybourn Avenue, from the corner at the reader's right
      const z = (s: number) => -l / 2 + s; field(S, 4.95, 12.9, z(0), z(8.6)); for (const y of FLOORS) { win(S, y + 0.55, z(4), 3.1, 1.85, { ...W, n: 3 }, 0.03); win(S, y + 0.9, z(7.7), 0.7, 0.9, { ...W, bars: undefined }, 0.03); }
      field(S, 6.4, 11.6, z(11.1), z(12.0)); for (const y of FLOORS) win(S, y + 0.9, z(11.55), 0.6, 0.95, { ...W, bars: undefined }, 0.04); column(S, z(15.4), 1.7); column(S, z(18.8), 1.7); S.box(-0.2, TOP + 0.55, z(10.8), 0.5, 1.1, 21.6, TAN, BR); S.box(-0.18, TOP + 1.2, z(10.8), 0.75, 0.34, 21.8, COPE, CUT); shops(S, q, z(0.1), z(18.4), 5, [2]); roof(S, z(-0.6), z(20.6));
      field(S, 10.6, TOP - 0.16, z(21.7), z(35)); S.box(0.06, 10.55, z(28.4), 0.12, 0.2, 13.2, 0xcbb491, CUT, 'k'); stack(S, q, at, z(24), 2.6); for (const y of FLOORS.slice(0, 2)) win(S, y + 0.7, z(29.8), 2.6, 1.65, { ...W, n: 2 }); for (let j = 0; j < 4; j++) win(S, 11.6, z(28 + j * 1.6), 0.7, 1.35, W, 0.03); win(S, 1.2, z(26.5), 2.2, 1.7, { ...W, n: 2 }); win(S, 1.2, z(30.5), 2.2, 1.7, { ...W, n: 2 });
      for (let j = 0; j < 5; j++) { const s = 37.4 + j * 7.1; if (s < l - 1.6) stack(S, q, at, z(s), 2.7); if (s + 3.6 < l - 1.2) { column(S, z(s + 3.55), 1.8); if (j !== 1) win(S, 1.3, z(s + 3.55), 1.9, 1.6, { ...W, n: 2 }); } if (j !== 1) win(S, 1.0, z(s), 0.45, 1.9, { ...W, bars: undefined }); }
      const e = z(44.5); S.box(0.03, 1.6, e, 0.1, 3.2, 2.9, STEEL, 0, 'k'); sheet(S, 0.09, 0.1, 2.4, e - 1.3, e + 1.3, 0x6d7c84, M.WINDOW); sheet(S, 0.09, 2.5, 3.1, e - 1.3, e + 1.3, 0x3a4248, M.GLASS); for (const s of [-1.35, 0, 1.35]) S.box(0.1, 1.25, e + s, 0.06, 2.4, 0.09, BLUE, 0, 'k'); roof(S, e - 2.1, e + 2.1, 3.45, 1.4); q.board(1.1, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#3a4248'); write(c, '2915', w / 2, h / 2, w * 0.9, h * 0.8, '#d9d6cc', { font: 'Overpass, sans-serif', weight: 700 }); }, 0.11, 2.8, e, { on: true, px: 90 }); S.box(0.05, 4.1, z(51.5), 0.1, 0.12, 33, 0xcbb491, CUT, 'k');
    } else if (i === 0) { // the corner: three balconies, the clock, a door under a sign
      field(S, 4.95, 12.6, -l / 2, l / 2); stack(S, q, at, 0, l - 0.1, 1.5); S.box(-0.2, TOP + 0.55, 0, 0.5, 1.1, l + 0.3, TAN, BR); S.box(-0.18, TOP + 1.2, 0, 0.75, 0.34, l + 0.5, COPE, CUT); shops(S, q, -l / 2, l / 2, 1, [0]); roof(S, -l / 2 - 0.9, l / 2 + 0.9); q.board(l - 0.7, 0.85, (c, w, h) => { box(c, 0, 0, w, h, '#efe9da'); box(c, 0, h * 0.86, w, h * 0.14, '#5b3f6b'); write(c, 'MARKET', w / 2, h * 0.43, w * 0.8, h * 0.56, '#4a3a2c', { font: 'Overpass, sans-serif', weight: 800 }); }, 0.28, 3.55, 0, { on: true, px: 64 });
      q.board(1.35, 1.35, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#efe9da'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.48, 0, 7); c.fill(); c.strokeStyle = '#8a7f6b'; c.lineWidth = w * 0.05; c.beginPath(); c.arc(w / 2, w / 2, w * 0.45, 0, 7); c.stroke(); c.strokeStyle = '#2a2c30'; for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6; c.lineWidth = w * 0.025; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * w * 0.34, w / 2 + Math.sin(a) * w * 0.34); c.lineTo(w / 2 + Math.cos(a) * w * 0.4, w / 2 + Math.sin(a) * w * 0.4); c.stroke(); } for (const [a, e, t] of [[-0.9, 0.22, 0.045], [2.2, 0.33, 0.03]]) { c.lineWidth = w * t; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + Math.cos(a) * w * e, w / 2 + Math.sin(a) * w * e); c.stroke(); } }, 0.09, 14.1, 0, { on: true, px: 90, cut: true });
    } else if (i === 1) { // Hoyne Avenue, from the corner at the reader's left
      const z = (s: number) => l / 2 - s; field(S, 4.95, 12.9, z(0), z(8.6)); for (const y of FLOORS) { win(S, y + 0.55, z(4), 3.1, 1.85, { ...W, n: 3 }, 0.03); win(S, y + 0.9, z(7.7), 0.7, 0.9, { ...W, bars: undefined }, 0.03); } S.box(-0.2, TOP + 0.55, z(8), 0.5, 1.1, 16, TAN, BR); S.box(-0.18, TOP + 1.2, z(8), 0.75, 0.34, 16.2, COPE, CUT); shops(S, q, z(9.4), z(0.1), 3, []); roof(S, z(10.6), z(-0.6));
      for (let s = 12.5; s < l - 2; s += 4.4) { const dark = s > 17 && s < 32; column(S, z(s), 1.9); if (dark) field(S, 10.6, 11.6, z(s - 2.2), z(s + 2.2)); if (s > 20 && !HOLES.some((h) => Math.abs(h[0] - s) < h[1])) win(S, 1.3, z(s), 1.9, 1.6, { ...W, n: 2 }); }
      // As on Clybourn Avenue: stacks of balconies between the columns, a door under a small roof, and the roll door of the garage near the alley.
      for (const s of [18.9, 32.1, 45.3]) stack(S, q, at, z(s), 2.5, 1.2); { const e = z(HOLES[0][0]); S.box(0.03, 1.6, e, 0.1, 3.2, 2.5, STEEL, 0, 'k'); sheet(S, 0.09, 0.1, 2.4, e - 1.1, e + 1.1, 0x6d7c84, M.WINDOW); sheet(S, 0.09, 2.5, 3.1, e - 1.1, e + 1.1, 0x3a4248, M.GLASS); for (const t of [-1.15, 0, 1.15]) S.box(0.1, 1.25, e + t, 0.06, 2.4, 0.09, BLUE, 0, 'k'); roof(S, e - 1.7, e + 1.7, 3.45, 1.1); }
      { const e = z(HOLES[1][0]); S.box(0.03, 1.5, e, 0.06, 3.0, 5.2, COPE, CUT, 'k'); for (let j = 0; j < 5; j++) sheet(S, 0.07, 0.04 + j * 0.56, 0.57 + j * 0.56, e - 2.45, e + 2.45, 0x8d8a80); } S.box(0.05, 4.1, z(36), 0.1, 0.12, l - 22, 0xcbb491, CUT, 'k');
    } else if (i === 2) { // the alley: a blind ground floor with the doors of the garage, dark brick over it
      field(S, 4.4, TOP - 0.4, -l / 2, l / 2); S.box(0.03, 4.3, 0, 0.1, 0.24, l, COPE, CUT, 'k'); for (const z of [-l / 2 + 5, l / 2 - 6]) { S.box(0.03, 1.4, z, 0.06, 2.8, 4.8, 0xcfcabd, 0, 'k'); for (const y of [0.7, 1.4, 2.1]) sheet(S, 0.065, y - 0.02, y + 0.02, z - 2.4, z + 2.4, 0x8d8a80); } for (let z = -l / 2 + 3; z < l / 2 - 1; z += 4.6) for (const y of FLOORS) win(S, y + 0.7, z, 2.0, 1.6, { ...W, n: 2 }, 0.03);
    } else { field(S, 4.4, TOP - 0.4, -l / 2, l / 2); for (const z of [-6, -2, 2, 6]) for (const y of FLOORS) win(S, y + 0.7, z, 1.6, 1.6, { ...W, n: 2 }, 0.03); }
  }, { low: 0.7, roof: 0xe6e6e0 });
  /** Where the middle of a wall is, and how it is turned. */
  function mid(i: number) { const R = RING.map(([x, z]): XZ => { const c = [RING.reduce((s, q) => s + q[0], 0) / 5, RING.reduce((s, q) => s + q[1], 0) / 5]; return [x - c[0], z - c[1]]; }), a = R[i], b = R[(i + 1) % 5]; return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, a: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }; }
  p.frame(); // The house of the stairs and the elevator with its terrace, and the strip of green along Hoyne Avenue behind a low fence.
  const [x, , z] = p.local(-2560, 0, -1634); p.box(x, TOP + 1.2, z, 7, 3.8, 6.5, 0xb9b3a6, M.CONCRETE, 'b'); p.draw.box(x + 1.2, TOP - 0.6, z + 11, 8, 0.12, 13, 0xa8673f, M.PLANKS);
  const E = [[-2550.15, -1602.5], [-2549.95, -1595.5]] as XZ[]; ironFence(k, [[-2551.0, -1602.5], E[0], E[1], [-2550.7, -1595.5]], { h: 0.75, gates: false }); const s = k.at(-2550.4, -1599), D = s.draw; for (let i = 0; i < 7; i++) D.ball((i % 2) * 0.1 - 0.05, 0.3, -2.9 + i * 0.95, 0.3, 0.5, 0.55, 6, i % 3 ? 0x5a7a45 : 0x7a8f4a, M.FOLIAGE, -0.6);
}
/** The mapped building goes; the group itself is registered with the houses beside it. */
export function clybourn(g: Game) {
  g.world.clearing([[-2611.5, -1543], [-2605.5, -1543], [-2605.5, -1537], [-2611.5, -1537]], { furniture: false, cars: false }); // a tree in the middle of the broad walk of the Lathrop Homes
  g.world.clearing([[-2604, -1641], [-2588, -1657], [-2551.6, -1657], [-2549.8, -1591.5], [-2554, -1591.5]], { buildings: true, doors: true, cars: false, trees: false }); pavedTo(g, [-2553.58, -1592.74], [-2550.54, -1594.04], 1.8);
}
