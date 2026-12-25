import { M } from '../../game/art';
import { each, mine, win } from '../exteriors/facade';
import { SANS, box, write, type Kit } from '../exteriors/kit';
import { arc, strip } from '../exteriors/masonry';
import { flat, pitched, walls, type XZ } from '../exteriors/roofs';
import * as P from './parts';

/** LaSalle II, Honore and Division: the old Andersen School of 1894 in red brick on a floor of grey stone, with bays at its corners; the long wing of 1953 whose north wall
 *  carries a mosaic of tiles; and before it the cone of pebbles with coloured rings. After photographs of 2009 to 2026, heights by laser: the ridge of the green roof is at 22.6 m. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0x92564a, GREY = 0xb3aa9c, STONE = 0xcfc6b4, PAINT = 0x7e4d42, WHITE = 0xe9e6dc, TAN = 0xb4754a, H = 18.5, FOOT = 3.75, FL = 4.5;
const OLD: XZ[] = [[-2046.17, 1893.99], [-2046.04, 1896.59], [-2044.68, 1898.89], [-2044.5, 1915.3], [-2045.6, 1917], [-2045.5, 1919.2], [-2044, 1921.6], [-2019.1, 1921], [-2019.2, 1903], [-2018.5, 1903], [-2018.6, 1895.1], [-2019.7, 1895.1], [-2019.5, 1891.05], [-2044.78, 1891.72]];

export function andersen(k: Kit) {
  const c0: XZ = [-2032, 1906], ring = OLD.map(([x, z]): XZ => { const d = Math.hypot(x - c0[0], z - c0[1]); return [x + ((x - c0[0]) / d) * 0.09, z + ((z - c0[1]) / d) * 0.09]; }), p = k.at(c0[0], c0[1], 0, 6.36), D = p.draw, R = mine(p, ring);
  walls(D, R, -0.6, FOOT, GREY, M.STONE); walls(D, R, FOOT, H, RED, B); const lo = p.local(-2032.4, 0, 1893), hi = p.local(-2031.8, 0, 1919.5); pitched(D, [lo[0], lo[2] - 1], [hi[0], hi[2] + 1], 13.4, H - 0.15, 22.7, 0x86b89c, 0, { hipA: 11.5, hipB: 11.5, over: 1.0 }); flat(D, R, H - 0.02, 0x8a5a48, CUT); p.block(R, 0, H);
  each(p, R, (S, l, i) => {
    const long = l > 6, n = long ? Math.max(2, Math.round(l / 2.75)) : l > 2 ? 1 : 0, ends = i === 7 || i === 9 || i === 10 || i === 11;
    S.box(0.06, 0.3, 0, 0.14, 1.6, l + 0.12, 0x9b9285, CUT, 'kb'); S.box(0.13, FOOT, 0, 0.28, 0.36, l + 0.28, PAINT, 0, 'k'); S.box(0.17, FOOT + 0.2, 0, 0.36, 0.12, l + 0.36, PAINT, 0, 'k');
    for (let f = 0; f < 3; f++) { const y = FOOT + 0.95 + f * FL; S.box(0.05, y - 0.1, 0, 0.13, 0.2, l + 0.12, STONE, CUT, 'k'); S.box(0.04, y + 2.98, 0, 0.1, 0.26, l + 0.1, f < 2 ? STONE : PAINT, f < 2 ? CUT : 0, 'k'); }
    // Sashes with small panes, painted white. The top floor has round heads.
    const w = l > 6 ? 1.5 : Math.min(1.45, l * 0.52); if (n && !ends) for (let j = 0; j < n; j++) { const z = (j - (n - 1) / 2) * (long ? (l - 1.2) / n : 0); for (let f = 0; f < 3; f++) { const y = FOOT + 0.95 + f * FL; win(S, 0.02, y, z, w, 2.95, { cols: 3, rows: 4, frame: WHITE, trim: STONE, arch: f === 2, sill: false, surround: f === 2 ? 0 : 0.09, lit: (j * 5 + f * 3 + i) % 4 === 0 }); if (f === 2) arc(S, 0, y + 2.95 - w / 2, z, w / 2 + 0.05, w / 2 + 0.36, 0.1, STONE, CUT, 0, Math.PI, 8); } win(S, 0.02, 1.2, z, w, 1.9, { cols: 2, rows: 2, frame: WHITE, trim: STONE, sill: true, lit: (j + i) % 3 === 0 }); }
    // Frieze of set brick, the cornice, a parapet.
    for (let j = 0; j < Math.round(l / 0.7); j++) S.box(0.06, H - 1.45, -l / 2 + 0.35 + j * 0.7, 0.12, 0.62, 0.3, RED, B, 'kt'); for (const [y, h, d] of [[H - 1.0, 0.26, 0.2], [H - 0.72, 0.22, 0.45], [H - 0.5, 0.2, 0.7]]) S.box(d / 2, y, 0, d, h, l + d * 2, PAINT, 0, 'k'); 
  });
  // Door toward Division Street.
  p.frame(); const d = k.wall(-2029.5, 1891.2, -2034.5, 1891.34); P.portal(d, { doors: 2, w: 1.7, h: 3.1, arch: 'round', trim: GREY, name: 'ANDERSEN SCHOOL', x: 0.08, steps: 0.6, door: 0x6e2f28 });
}

/** The north wall of the long wing: brick, windows in stone frames, and the mosaic below them. A design of our own. */
export function mosaic(k: Kit) {
  const p = k.wall(-1979.6, 1888.0, -2004.1, 1888.6), D = p.draw, l = 24.3, h = 8.5; strip(D, 0.05, -l / 2, l / 2, -0.5, h - 0.3, TAN, B); D.box(0, h - 0.12, 0, 0.4, 0.3, l + 0.5, STONE, CUT);
  for (let j = 0; j < 5; j++) { const z = (j - 2) * 4.7; win(D, 0.06, 5.0, z, 3.1, 2.1, { cols: 4, rows: 3, frame: 0x3c3f42, trim: STONE, surround: 0.2, lit: j % 2 === 0 }); }
  p.board(l - 0.6, 4.3, (c, W, Hh) => {
    const r = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }, u = Hh / 4.3, X = (m: number) => m * u, Y = (m: number) => Hh - m * u; c.clearRect(0, 0, W, Hh);
    c.beginPath(); c.moveTo(0, Hh); c.lineTo(0, Y(2.7)); for (let i = 0; i <= 60; i++) c.lineTo((W * i) / 60, Y(3 + 0.55 * Math.sin(i * 0.22 + 0.6) + 0.35 * Math.sin(i * 0.47))); c.lineTo(W, Hh); c.closePath(); c.clip();
    box(c, 0, 0, W, Hh, '#d9772f'); c.fillStyle = '#3f6fb0'; c.beginPath(); c.moveTo(X(4), Hh); c.bezierCurveTo(X(4), Y(4.6), X(9.5), Y(4.6), X(10), Hh); c.fill(); c.fillStyle = '#2f8d7c'; c.beginPath(); c.moveTo(X(9), Hh); c.bezierCurveTo(X(11), Y(3), X(17), Y(3.4), X(19), Hh); c.fill(); c.fillStyle = '#7a4fa0'; c.beginPath(); c.moveTo(X(19), Hh); c.bezierCurveTo(X(20), Y(2.6), X(23), Y(2.8), X(24), Hh); c.fill();
    const disc = (x: number, y: number, q: number, col: string[]) => col.forEach((s, i) => { c.fillStyle = s; c.beginPath(); c.arc(X(x), Y(y), q * u * (1 - i / col.length), 0, 7); c.fill(); }); disc(2, 1.7, 1.15, ['#b8402c', '#f0b040', '#d85a2e', '#f4d071']); disc(7, 1.9, 1.05, ['#8fc3e0', '#2f5f9e', '#6fa3d2']);
    // An open eye with a tree growing in it, and three hands of light.
    c.fillStyle = '#20343a'; c.beginPath(); c.moveTo(X(10.4), Y(1.7)); c.quadraticCurveTo(X(13.4), Y(4.2), X(16.4), Y(1.7)); c.quadraticCurveTo(X(13.4), Y(-0.6), X(10.4), Y(1.7)); c.fill(); disc(13.4, 1.75, 1.05, ['#e8dcc0', '#c99a3c', '#2f8d7c', '#17262a']);
    c.strokeStyle = '#6b3f28'; c.lineCap = 'round'; for (const [a, b, w] of [[0, 0, 0.3], [-0.9, 2.6, 0.14], [0.9, 2.7, 0.14], [-0.4, 3.1, 0.12], [0.5, 3.2, 0.12]]) { c.lineWidth = w * u; c.beginPath(); c.moveTo(X(20.9), Y(0)); c.quadraticCurveTo(X(20.9), Y(1.7), X(20.9 + a), Y(b || 1.8)); c.stroke(); } for (let i = 0; i < 26; i++) disc(20.9 + (r(i) - 0.5) * 3, 2 + r(i + 30) * 1.3, 0.1 + r(i + 60) * 0.12, [['#e0b83c', '#c94f3a', '#5fae74', '#6fc0d0'][i % 4]]);
    // Small tiles: every surface broken up.
    for (let i = 0; i < 2600; i++) { c.fillStyle = i % 3 ? 'rgba(255,246,224,.2)' : 'rgba(30,20,30,.2)'; c.fillRect(W * r(i), Hh * r(i + 5000), u * 0.07, u * 0.06); }
  }, 0.09, 2.2, 0, { cut: true, px: 48 });
}

/** The cone of pebbles on the lawn, with rings of blue, green and purple on its top. */
export function cone(k: Kit) {
  const p = k.at(-1990.5, 1881.2), D = p.draw; D.tube([[0, -0.2, 0], [0, 0.4, 0], [0, 1.6, 0], [0, 2.5, 0], [0, 2.62, 0]], [1.55, 1.48, 1.18, 0.95, 0.8], 14, 0xb59c88, M.ROCK); p.block(Array.from({ length: 8 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 4) * 1.35, Math.sin((i * Math.PI) / 4) * 1.35]), -0.3, 2.6);
  const ring = (r: number, y0: number, y1: number, w: number, c: number, a0: number, a1: number, x = 0) => D.tube(Array.from({ length: 17 }, (_, i) => { const e = i / 16, a = a0 + (a1 - a0) * e; return [x + Math.cos(a) * r, y0 + (y1 - y0) * e, Math.sin(a) * r]; }), Array(17).fill(w), 6, c, M.GLOSS);
  ring(1.12, 2.55, 2.55, 0.13, 0x5b4a8c, 0, Math.PI * 2); ring(0.92, 2.72, 3.12, 0.1, 0x3f9a86, 0.4, 5.6); ring(0.78, 3.12, 3.42, 0.09, 0x3c8fae, 5.6 - Math.PI * 2, 4.4);
}

export function lasalleYard(k: Kit) {
  P.ironFence(k, [[-2045.6, 1876.5], [-2014, 1875.9]], { h: 1.5, leaves: false, gates: [[-2032, 1876.2]] }); const b = k.wall(-2034.5, 1876.15, -2043.4, 1876.3); b.board(7.6, 1.05, (c, w, h) => { box(c, 0, 0, w, h, '#4b2a7a'); write(c, 'LASALLE  II', w / 2, h / 2, w * 0.8, h * 0.62, '#f2eef8', { font: SANS, weight: 800 }); }, 0.12, 0.85, 0);
  P.ironFence(k, [[-2012, 1875.5], [-1965.8, 1874.7], [-1966.1, 1887]], { h: 1.5, gates: [[-2006.5, 1875.4], [-1972, 1874.8]] });
  const d = k.wall(-1976.85, 1962.0, -1976.85, 1957.3); P.portal(d, { doors: 2, w: 1.7, h: 2.7, arch: 'flat', trim: STONE, name: 'LASALLE II MAGNET SCHOOL', steps: 0.35, door: 0x3b4a5a, x: 0.05 });
}
