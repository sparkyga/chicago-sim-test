import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { canopy, win } from '../exteriors/facade';
import { box, clearWall, group, quarter, write, type Kit, type Place } from '../exteriors/kit';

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
/** 3552: a ground floor of smooth grey stone with black windows, a wide awning of pale blue cloth, tables behind white pickets. */
function grocery(k: Kit) {
  const p = k.wall(-1173.75, -2964, -1174, -2978.4), S = p.draw, l = 14.4, X = 0.12; S.box(0.03, 1.8, 0, 0.18, 4.2, l, 0xaaa396, CUT, 'kb'); S.box(0.1, 3.95, 0, 0.32, 0.18, l + 0.1, 0xb9b2a4, CUT, 'k'); for (let i = 0; i < 5; i++) S.quad([X + 0.01, 0.3 + i * 0.75, l / 2], [X + 0.01, 0.3 + i * 0.75, -l / 2], [X + 0.01, 0.33 + i * 0.75, -l / 2], [X + 0.01, 0.33 + i * 0.75, l / 2], 0x8f897d);
  for (const [z, w] of [[5.6, 2.2], [2.3, 2.2], [-1.6, 2.1], [-4.1, 2.1]]) win(S, X, z > 0 ? 0.4 : 1.1, z, w, z > 0 ? 2.8 : 2.1, { cols: 1, rows: 1, frame: 0x1c1f21, sill: z < 0, trim: 0xb9b2a4, lit: z > 0 }); win(S, X, 0.08, 3.95, 1, 2.7, { cols: 1, rows: 2, frame: 0x1c1f21, sill: false, lit: true }); win(S, X, 0.08, -6.3, 0.95, 2.9, { cols: 1, rows: 1, frame: 0x1c1f21, sill: false });
  canopy(p, 0.12, 4, 5.9, 2.75, 1.05, 2.3, 0x86adb8, 0.22, 0x6f98a4); for (const s of [2.7, -2.7]) S.beam([2.25, 0, 4 + s], [2.25, 2.75, 4 + s], 0.05, 0xdedcd4);
  // White pickets round four tables, with a gap toward the door.
  const T = p.thin, rail = (a: [number, number], b: [number, number]) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.14), y = (x: number, z: number) => p.under(x, z); S.beam([a[0], y(...a) + 0.9, a[1]], [b[0], y(...b) + 0.9, b[1]], 0.05, 0xf0eee6); for (let i = 0; i <= n; i++) { const f = i / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, g = y(x, z), e = a[0] === b[0]; T.quad([x - (e ? 0 : 0.03), g + 0.06, z + (e ? 0.03 : 0)], [x + (e ? 0 : 0.03), g + 0.06, z - (e ? 0.03 : 0)], [x + (e ? 0 : 0.03), g + 0.88, z - (e ? 0.03 : 0)], [x - (e ? 0 : 0.03), g + 0.88, z + (e ? 0.03 : 0)], 0xf0eee6); } p.fence(...a, ...b, -0.2, 0.95); };
  rail([2.5, 7], [2.5, 4.7]); rail([2.5, 3.2], [2.5, 1]); rail([0.3, 1], [2.5, 1]); rail([0.3, 7], [2.5, 7]); for (const z of [6.2, 1.9]) { const g = p.under(1.4, z); S.cyl(1.4, z, g + 0.7, g + 0.74, 0.36, 0.36, 12, 0xc9ccca, M.GLOSS); S.cyl(1.4, z, g, g + 0.7, 0.03, 0.03, 5, 0x9a9d9b); for (const s of [0.62, -0.62]) { S.box(1.4, g + 0.44, z + s, 0.38, 0.05, 0.38, 0xc9ccca, M.GLOSS); S.box(1.4, g + 0.66, z + s * 1.28, 0.38, 0.4, 0.04, 0xc9ccca, M.GLOSS); S.box(1.4, g + 0.2, z + s, 0.3, 0.44, 0.3, 0x8b8e8c, 0, 'tb'); } p.post(1.4, z, 0.4, 0, 0.75); }
  p.board(1.05, 1.7, (c, w, h) => { box(c, 0, 0, w, h, '#2a2523'); box(c, w * 0.1, h * 0.26, w * 0.34, h * 0.48, '#5f93a6'); box(c, w * 0.56, h * 0.26, w * 0.34, h * 0.48, '#b4553c'); write(c, 'CAFE', w / 2, h * 0.14, w * 0.7, h * 0.1, '#f0ead8', { lit: true }); write(c, 'GROCERY', w / 2, h * 0.86, w * 0.8, h * 0.1, '#f0ead8', { lit: true }); }, 0.95, 5.3, 5.75, { a: -Math.PI / 2, px: 72, key: 'cafe', both: true }); S.box(0.95, 5.3, 5.72, 1.08, 1.74, 0.05, 0x2a2523); S.beam([0, 6.05, 5.72], [1.4, 6.05, 5.72], 0.05, IRON);
}
/** 1845 W Roscoe: a tavern in a house of cream siding, a round awning of dark blue cloth, a sign with a yellow moon. */
function moon(k: Kit) {
  const p = k.wall(-2133.25, -2569.7, -2135.6, -2569.55), S = p.draw; win(S, 0.02, 0.1, 0, 1.7, 2.3, { cols: 2, rows: 3, frame: 0xeae7de, trim: 0xeae7de, surround: 0.12, sill: false, lit: true });
  const N = 6, P = (i: number, z: number) => { const a = (i / N) * (Math.PI / 2); return [0.04 + Math.sin(a) * 1.05, 2.62 + Math.cos(a) * 0.95, z]; }; for (let i = 0; i < N; i++) { p.thin.quad(P(i + 1, 1.05), P(i + 1, -1.05), P(i, -1.05), P(i, 1.05), i % 2 ? 0x24447c : 0x2a4c88, M.FABRIC); for (const z of [1.05, -1.05]) p.thin.quad([0.04, 2.62, z], [0.04, 2.62, z], P(i, z), P(i + 1, z), 0x24447c, M.FABRIC); }
  const z = 0.75, y = 4.55; S.beam([0, y + 0.95, z], [1.8, y + 0.95, z], 0.045, IRON); S.beam([0, y + 1.6, z], [1.6, y + 0.95, z], 0.025, IRON); S.box(1.05, y, z, 1.2, 1.7, 0.1, 0x20223a); for (const s of [1, -1]) p.board(1.16, 1.66, (c, w, h) => { box(c, 0, 0, w, h, '#23253f'); c.fillStyle = '#f2c530'; c.beginPath(); c.arc(w * 0.52, h * 0.31, w * 0.33, 0, 7); c.fill(); c.fillStyle = '#23253f'; c.beginPath(); c.ellipse(w * 0.7, h * 0.3, w * 0.24, w * 0.3, 0.2, 0, 7); c.fill(); write(c, 'FOUR MOON', w / 2, h * 0.63, w * 0.78, h * 0.1, '#f2c530', { lit: true }); box(c, w * 0.04, h * 0.745, w * 0.92, h * 0.02, '#6d6f8c'); write(c, 'TAVERN', w / 2, h * 0.86, w * 0.7, h * 0.12, '#f2c530', { lit: true }); }, 1.05, y, z + s * 0.06, { a: (-s * Math.PI) / 2, px: 72, key: 'moon' });
}
/** 2055 W Roscoe: the tavern's sign hangs on chains over the sidewalk, white letters on red and blue. */
function tap(k: Kit) {
  const p = k.wall(-2535.7, -2564.5, -2542.5, -2564.4), S = p.draw; S.beam([0, 5.1, 0.6], [2.7, 5.1, 0.6], 0.05, IRON); for (const y of [6.6, 5.9]) S.beam([0, y, 0.6], [2.5, 5.12, 0.6], 0.02, IRON);
  for (const s of [1, -1]) p.board(2, 1.15, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#8a2f35'; c.beginPath(); c.moveTo(w * 0.5, 0); c.lineTo(w * 0.8, h * 0.36); c.lineTo(w * 0.5, h * 0.98); c.lineTo(w * 0.2, h * 0.36); c.closePath(); c.fill(); box(c, 0, h * 0.2, w, h * 0.28, '#e6d9c0'); box(c, w * 0.012, h * 0.225, w * 0.976, h * 0.23, '#a23a3e'); write(c, 'VILLAGE TAP', w / 2, h * 0.34, w * 0.86, h * 0.18, '#f4ead2', { lit: true }); c.fillStyle = '#2f6fa0'; c.beginPath(); c.roundRect(w * 0.12, h * 0.55, w * 0.76, h * 0.24, h * 0.12); c.fill(); write(c, 'BAR & GRILL', w / 2, h * 0.67, w * 0.62, h * 0.14, '#f4f0e4', { lit: true }); }, 1.6, 4.45, 0.6 + s * 0.05, { a: (-s * Math.PI) / 2, px: 72, cut: true, key: 'tap' }); S.box(1.6, 4.6, 0.6, 1.9, 0.26, 0.07, 0x7c2b30); S.box(1.6, 4.27, 0.6, 1.4, 0.2, 0.07, 0x2f6fa0);
}
/** 3630: the long side of the grocery of 2010 after the drawing of its architects: red piers, panels of tan stone, windows two floors high, black awnings, glass at the corners. */
function market(k: Kit) {
  const p = k.wall(-1176.04, -3063.72, -1179.1, -3198.78), S = p.draw, l = 135.1, n = 15, u = l / n, H = 9.2, X = 0.1, red = 0x96513f, tan = 0xc9b48c, kinds = 'gwawwawewawwawg', q = (z0: number, z1: number, y0: number, y1: number, c: number, m = 0, x = X) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
  q(-l / 2, l / 2, -0.6, H - 0.7, tan, M.STONE); S.box(0.1, H - 0.35, 0, 0.5, 0.7, l, red, B, 'k'); S.box(0.16, H + 0.04, 0, 0.72, 0.14, l + 0.1, STONE, CUT); S.box(0.12, 0.35, 0, 0.3, 1.1, l, 0x7f4536, B, 'kb'); S.box(0.16, 0.95, 0, 0.36, 0.14, l, STONE, CUT, 'k');
  for (let i = 0; i <= n; i++) { const z = Math.max(-l / 2 + 0.7, Math.min(l / 2 - 0.7, -l / 2 + u * i)); S.box(0.24, H / 2 + 0.1, z, 0.6, H + 0.9, 1.4, red, B, 'kb'); S.box(0.26, H + 0.6, z, 0.76, 0.16, 1.6, STONE, CUT); S.box(0.56, H - 1.1, z, 0.06, 0.6, 0.6, tan, CUT, 'k'); }
  const pane = (z: number, w: number, y0: number, y1: number, m: number, rows: number, c = 0x33444c) => { q(z - w / 2, z + w / 2, y0, y1, c, M.GLASS, X + 0.03); for (let j = 0; j <= m; j++) { const v = z - w / 2 + (w * j) / m; q(v - 0.05, v + 0.05, y0, y1, 0xd9dcd6, 0, X + 0.05); } for (let j = 0; j <= rows; j++) { const v = y0 + ((y1 - y0) * j) / rows; q(z - w / 2, z + w / 2, v - 0.05, v + 0.05, 0xd9dcd6, 0, X + 0.055); } };
  [...kinds].forEach((t, i) => { const z = -l / 2 + u * (i + 0.5), w = u - 2.2;
    if (t === 'g') pane(z, u - 1.6, 1.1, 8, 5, 5, 0x3a5058); else if (t === 'w') { pane(z, w, 1.1, 3.9, 4, 1); pane(z, w, 4.9, 7.6, 4, 2); q(z - w / 2, z + w / 2, 4.05, 4.75, red, B, X + 0.04); }
    else { pane(z, w, 1.1, 3.4, t === 'e' ? 6 : 4, 1); canopy(p, X, z, w + 0.4, 3.35, 1.1, 1.3, 0x24272a, 0.2); if (t === 'a') q(z - 1.6, z + 1.6, 5.2, 7.2, red, B, X + 0.03); }
    if (t === 'e') { q(z - 1.5, z + 1.5, 0.02, 2.9, 0x23292c, M.WINDOW, X + 0.3); for (const e of [-1.5, 0, 1.5]) S.box(X + 0.33, 1.45, z + e, 0.08, 2.9, 0.08, 0xd9dcd6); S.box(0.3, 6.2, z, 0.3, 2.6, w + 0.6, red, B, 'k'); p.board(5.2, 1.3, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'MARKET', W / 2, h / 2, W * 0.94, h * 0.84, '#f3ead4', { lit: true }); }, 0.48, 6.2, z, { cut: true, px: 48 }); } });
}
/** 3341 N Western: a tavern with a front of mixed boards and stone, golden letters on a wooden sign, one small window with an anchor of neon in it. After a description. */
function liberty(k: Kit) {
  const p = k.wall(-3147.4, -2503.4, -3147.2, -2496.5), S = p.draw, l = 6.9, woods = [0x6b4a30, 0x7d5a3a, 0x5a3d28, 0x8a6847]; S.box(0.05, 0.6, 0, 0.24, 2.6, l, 0x9a9084, M.ROCK, 'kb'); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) S.box(0.06, 2.02 + i * 0.22, -l / 2 + (l * (j + 0.5)) / 4 + (i % 2 ? 0.02 : -0.02), 0.2, 0.2, l / 4 - 0.02, woods[(i * 3 + j) % 4], M.BOARDS, 'k');
  win(S, 0.2, 1.35, -1.3, 1.3, 0.95, { cols: 1, rows: 1, frame: 0x2a1d14, trim: 0x5a3d28, lit: true }); win(S, 0.2, 0.05, 1.7, 1, 2.3, { cols: 1, rows: 1, frame: 0x2a1d14, glass: 0x3a2618, sill: false }); S.box(0.14, 4.02, 0, 0.4, 0.14, l + 0.1, 0x3d2a1c);
  p.board(1.1, 0.8, (c, w, h) => { c.clearRect(0, 0, w, h); const g = (f: () => void) => { c.strokeStyle = '#ff6a5a'; c.lineWidth = h * 0.05; c.lineCap = 'round'; f(); c.stroke(); }; write(c, 'LIBERTY', w / 2, h * 0.2, w * 0.7, h * 0.22, '#8fd0ff', { lit: true }); c.beginPath(); g(() => { c.moveTo(w / 2, h * 0.42); c.lineTo(w / 2, h * 0.88); c.moveTo(w * 0.42, h * 0.52); c.lineTo(w * 0.58, h * 0.52); c.moveTo(w * 0.34, h * 0.68); c.quadraticCurveTo(w * 0.36, h * 0.9, w / 2, h * 0.9); c.quadraticCurveTo(w * 0.64, h * 0.9, w * 0.66, h * 0.68); }); }, 0.27, 1.83, -1.3, { px: 90 });
  S.box(0.24, 3.25, 0, 0.12, 0.8, 4.6, 0x4a3020, M.BOARDS); p.board(4.4, 0.7, (c, w, h) => { box(c, 0, 0, w, h, '#4a3020'); write(c, 'LIBERTY LOUNGE', w / 2, h / 2, w * 0.92, h * 0.62, '#dcb552', { font: 'Georgia, serif', lit: true }); }, 0.315, 3.25, 0, { px: 80 });
}
const rows: [string, number, number, number | 'chunk', (k: Kit) => void][] = [['gables', -1181, -3287, 'chunk', gables], ['bayou', -1181, -3329, 170, bayou]], more: typeof rows = [['grocery', -1172, -2971, 170, grocery], ['moon', -2137, -2572, 150, moon], ['tap', -2539, -2566, 150, tap], ['liberty', -3147, -2500, 150, liberty], ['market', -1178, -3131, 'chunk', market]];

export function streets(g: Game) {
  g.world.clearing([[-1175.2, -3063.4], [-1177.4, -3063.4], [-1180.4, -3199.2], [-1178.2, -3199.2]], { trees: false, furniture: false, cars: false, bare: true, doors: true });
  clearWall(g, -1181.1, -3325.3, -1181.1, -3332.6, 3, { trees: false }); clearWall(g, -1180.2, -3271.7, -1180.45, -3303.1, 1.6, { trees: false });
  clearWall(g, -1173.75, -2964, -1174, -2978.4, 3, { trees: false }); clearWall(g, -2133.25, -2569.7, -2135.6, -2569.55, 2.4, { trees: false }); for (const [n, x, z, r, f] of more) group(g, `row${n}`, x, z, r, f);
  quarter(g, 'southportrow', -1181, -3300, rows);
}
