import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { clearWall, quarter, write, type Kit, type Place } from '../exteriors/kit';

/** What hangs on the houses along Southport Avenue and Roscoe Street, after photos: gables, balconies, signs. The walls come from their pages in the book. */
const B = M.BRICK, CUT = M.CONCRETE, IRON = 0x1f2326, STONE = 0xd3c9b2;
/** An iron balcony on brackets, `w` wide and `d` deep, its floor at y. */
function balcony(p: Place, S: Shape, z: number, w: number, y: number, d = 1.3) {
  S.box(d / 2, y - 0.07, z, d, 0.14, w, 0x4a4744); for (const s of [1, -1]) S.quad([0, y - 0.7, z + s * (w / 2 - 0.2)], [0, y - 0.14, z + s * (w / 2 - 0.2)], [d * 0.8, y - 0.14, z + s * (w / 2 - 0.2)], [0, y - 0.7, z + s * (w / 2 - 0.2)], IRON, 0, true);
  const n = Math.round(w / 0.16); for (let i = 0; i <= n; i++) { const v = z - w / 2 + (w * i) / n; S.quad([d, y, v + 0.012], [d, y, v - 0.012], [d, y + 1, v - 0.012], [d, y + 1, v + 0.012], IRON, 0, true); } for (const s of [1, -1]) for (let i = 1; i < 7; i++) { const x = (d * i) / 7; S.quad([x - 0.012, y, z + (s * w) / 2], [x + 0.012, y, z + (s * w) / 2], [x + 0.012, y + 1, z + (s * w) / 2], [x - 0.012, y + 1, z + (s * w) / 2], IRON, 0, true); }
  S.box(d, y + 1, z, 0.06, 0.05, w + 0.06, IRON); for (const s of [1, -1]) S.box(d / 2, y + 1, z + (s * w) / 2, d, 0.05, 0.06, IRON); p.block([[0, z - w / 2], [d, z - w / 2], [d, z + w / 2], [0, z + w / 2]], y - 0.14, y);
}
/** A board on an arm of iron, read from both sides. */
function hanging(p: Place, z: number, y: number, w: number, h: number, t: string, fg: string, bg: string, edge: string) {
  p.draw.beam([0, y + h / 2 + 0.12, z], [w + 0.45, y + h / 2 + 0.12, z], 0.045, IRON); for (const s of [1, -1]) p.board(w, h, (c, W, H) => { c.clearRect(0, 0, W, H); const r = H * 0.22, cut = (m: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(r + m, m); c.lineTo(W - r - m, m); c.lineTo(W - m, r + m); c.lineTo(W - m, H - r - m); c.lineTo(W - r - m, H - m); c.lineTo(r + m, H - m); c.lineTo(m, H - r - m); c.lineTo(m, r + m); c.closePath(); c.fill(); }; cut(0, edge); cut(H * 0.06, bg); write(c, t, W / 2, H / 2, W * 0.82, H * 0.5, fg, { font: 'Georgia, serif', lit: true }); }, 0.35 + w / 2, y, z + s * 0.03, { a: (-s * Math.PI) / 2, px: 80, cut: true, key: t });
}

/** 3716 to 3722: two houses in red brick, each with two gables; an arched window in every gable, balconies of brick under it. */
function gables(k: Kit) {
  const red = 0x8d4f42; for (const [a, b] of [[-3271.7, -3285.3], [-3285.3, -3303.1]]) {
    const p = k.wall(-1180.2, a, -1180.45, b), S = p.draw, l = a - b, T = 11.2; for (const s of [1, -1]) { const z = (s * l) / 4, w = 2.6;
      S.quad([0.12, 7.6, z + w], [0.12, 7.6, z - w], [0.12, T, z - w], [0.12, T, z + w], red, B); S.tri([0.12, T, z + w], [0.12, T, z - w], [0.12, 13.85, z], red, B); S.tri([-0.25, T, z - w], [-0.25, T, z + w], [-0.25, 13.85, z], red, B); for (const e of [1, -1]) { S.beam([-0.05, T - 0.05, z + e * (w + 0.1)], [-0.05, 14, z], 0.42, STONE, CUT); S.box(0, T - 0.1, z + e * (w + 0.12), 0.5, 0.5, 0.46, STONE, CUT); S.quad([0, 7.6, z + e * w], [0.12, 7.6, z + e * w], [0.12, T, z + e * w], [0, T, z + e * w], red, B, true); }
      win(S, 0.13, 8.35, z, 2.4, 3, { arch: true, cols: 3, rows: 2, frame: 0xdfe3e2, trim: STONE, surround: 0.16, lit: s > 0 }); S.box(0.16, 12.6, z, 0.1, 0.5, 0.5, STONE, CUT); S.box(0.2, 8.1, z, 0.3, 0.16, 3.2, STONE, CUT);
      // Balconies: a wall of brick, a stone lip, the room behind it in shadow.
      for (const y of [4.15, 7.4]) { S.box(0.62, y + 0.35, z, 1.1, 1.1, 4.3, red, B, 'b'); S.box(0.62, y + 0.94, z, 1.2, 0.12, 4.44, STONE, CUT); S.box(0.62, y - 0.24, z, 1.16, 0.12, 4.36, STONE, CUT); p.block([[0, z - 2.15], [1.17, z - 2.15], [1.17, z + 2.15], [0, z + 2.15]], y - 0.3, y + 1); } S.quad([0.03, 5.2, z + 1.9], [0.03, 5.2, z - 1.9], [0.03, 7.1, z - 1.9], [0.03, 7.1, z + 1.9], 0x22282c, M.GLASS); }
    // Shops between piers of pale stone.
    S.box(0.07, 3.75, 0, 0.2, 0.5, l, STONE, CUT, 'k'); const n = 5; for (let i = 0; i <= n; i++) S.box(0.1, 1.75, -l / 2 + 0.3 + ((l - 0.6) * i) / n, 0.26, 3.7, 0.6, STONE, CUT, 'kb');
  }
}
/** 3734: a tavern with a front of dark carved wood under an iron balcony, gas lamps beside it. */
function bayou(k: Kit) {
  const p = k.wall(-1181.1, -3325.3, -1181.1, -3332.6), S = p.draw, wood = 0x5a3c26, l = 7.3; S.box(0.08, 1.75, 0, 0.22, 3.7, 5.4, wood, M.BOARDS, 'kb'); for (const [z, w] of [[-1.55, 1.7], [0.45, 1.7]]) { win(S, 0.2, 0.95, z, w, 1.75, { cols: 1, rows: 1, frame: 0x3a2618, sill: false, lit: true }); win(S, 0.2, 2.8, z, w, 0.55, { cols: 3, rows: 1, frame: 0x3a2618, sill: false, lit: true }); for (const e of [0.42, -0.42]) S.box(0.21, 0.5, z + e, 0.06, 0.5, 0.68, 0x6d4a30, 0, 'k'); }
  win(S, 0.2, 0.08, 2, 1, 2.6, { cols: 1, rows: 2, frame: 0x3a2618, sill: false, lit: true }); balcony(p, S, 0, l - 0.6, 4.05, 1.5); for (const z of [-3, 3]) { S.box(0.28, 2.75, z, 0.28, 0.5, 0.28, 0xffe2a8, M.LAMP); S.cyl(0.28, z, 3, 3.25, 0.24, 0.04, 4, 0x3c5a4e); S.box(0.28, 2.47, z, 0.32, 0.06, 0.32, 0x3c5a4e); S.box(0.1, 2.5, z, 0.2, 0.05, 0.05, IRON); } hanging(p, 2.9, 3.35, 1.3, 0.75, 'BLUE BAYOU', '#d9e4e4', '#4f7d86', '#a5333a');
}
const rows: [string, number, number, number | 'chunk', (k: Kit) => void][] = [['sp:gables', -1181, -3287, 'chunk', gables], ['bayou', -1181, -3329, 170, bayou]];

export function streets(g: Game) {
  clearWall(g, -1181.1, -3325.3, -1181.1, -3332.6, 3, { trees: false }); clearWall(g, -1180.2, -3271.7, -1180.45, -3303.1, 1.6, { trees: false });
  quarter(g, 'southportrow', -1181, -3300, rows);
}
