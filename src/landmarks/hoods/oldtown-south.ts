import { M } from '../../game/art';
import { box, write, type Kit } from '../exteriors/kit';
import { shop } from '../exteriors/townhouses';

const B = M.BRICK;
/** Carl Street Studios, 155 West Burton Place, after photos: the round corner of old brick, on every floor a wide curved window of many small panes. */
export function burton(k: Kit) {
  k.cast = 90;
  const p = k.wall(1356.9, 1213.4, 1349.5, 1213.6), S = p.draw, r = 2.75, cx = 0.1, cz = -0.75, H = 11.9, N = 14, BR = 0xa3806a, P = (a: number, y: number, e = 0) => [cx + Math.cos(a) * (r + e), y, cz + Math.sin(a) * (r + e)];
  const A = (i: number) => Math.PI / 2 - (Math.PI * i) / N, open = [[0.7, 3.2], [4.2, 7.2], [8.3, 11]];
  p.block(Array.from({ length: 8 }, (_, i): [number, number] => { const a = -Math.PI / 2 + (Math.PI * i) / 7; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }), -0.4, H);
  for (let i = 0; i < N; i++) { const a = A(i), b = A(i + 1), glass = i > 1 && i < N - 2; let y = -0.4;
    const wall = (y0: number, y1: number) => S.quad(P(a, y0), P(b, y0), P(b, y1), P(a, y1), BR, B);
    if (!glass) wall(y, H); else { for (const [lo, hi] of open) { wall(y, lo); S.quad(P(a, lo, -0.12), P(b, lo, -0.12), P(b, hi, -0.12), P(a, hi, -0.12), 0x46545a, M.WINDOW); S.beam(P(a, lo, -0.08), P(a, hi, -0.08), 0.05, 0x24262a); for (let j = 0; j <= 5; j++) { const v = lo + ((hi - lo) * j) / 5; S.beam(P(a, v, -0.08), P(b, v, -0.08), j % 5 ? 0.045 : 0.12, 0x24262a); } y = hi; } wall(y, H); }
    S.quad(P(a, H), P(b, H), [cx, H, cz], [cx, H, cz], 0x6b6259); S.beam(P(a, H - 0.05, 0.02), P(b, H - 0.05, 0.02), 0.22, 0x8a6a56, B); if (glass) for (const [lo] of open) S.quad(P(a, lo - 0.02, 0.05), P(b, lo - 0.02, 0.05), P(b, lo, -0.12), P(a, lo, -0.12), 0x8a6a56, B); }
  // The low door on the left with its mosaic number.
  S.box(0.06, 1.15, 2.75, 0.14, 2.3, 1.05, 0x6b3a2a, M.BOARDS, 'k'); S.box(0.1, 2.4, 2.75, 0.2, 0.2, 1.5, 0xd9cfb8, M.CONCRETE, 'k');
  p.board(0.42, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#24406e'); const s = w / 7, C = ['#2f5f9a', '#c0533a', '#3f8f94', '#e4dcc6']; for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) box(c, i * s + 1, j * s + 1, s - 2, s - 2, i > 0 && i < 6 && j > 0 && j < 7 ? '#eae6da' : C[(i * 3 + j) % 3]); write(c, '155', w / 2, h / 2, w * 0.6, h * 0.3, '#c0402c'); }, 0.08, 1.7, 3.55, { key: 'mosaic' });
}
/** The House of Glunz: a front of dark wood, gold letters on the board over it. */
export function glunz(k: Kit) {
  k.cast = 0;
  const p = k.wall(1275.3, 1776.1, 1275.1, 1760.5), S = p.draw, W = 0x2c211b;
  shop(p, S, { z: [-7.6, 7.6], name: 'THE HOUSE OF GLUNZ', fg: '#d9b45a', bg: '#1d1916', frame: W, door: 2.6, top: 4.35 });
}
