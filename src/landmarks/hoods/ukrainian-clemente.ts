import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { rect } from '../exteriors/churches';
import { box, write, type Kit } from '../exteriors/kit';
import { glaze } from '../exteriors/facade';
import { strip } from '../exteriors/masonry';
import { flat } from '../exteriors/roofs';

/** Roberto Clemente Community Academy, Western and Division, 1974: seven floors of glass and brick bands in a frame of dark steel, on columns over an open ground floor.
 *  Drawn whole after a photograph from the southwest; heights by laser. +x is south, +z is west. */
const Q = Math.PI / 2, B = M.BRICK, STEEL = 0x565b5f, DEEP = 0x44494d, BRICK = 0xb0684a, TAN = 0xb39a78, GLASS = 0x5d5a48, X = 23.2, Z = 36.95, TOP = 35.6, LOW = 6.1, FL = (TOP - 0.35 - LOW) / 7;

/** One side: `n` bays of `w` metres on a wall that faces +x. */
function side(D: Shape, n: number, w: number, seed: number) {
  const l = n * w; D.quad([0, LOW, l / 2], [0, LOW, -l / 2], [0, TOP, -l / 2], [0, TOP, l / 2], DEEP);
  for (let f = 0; f < 7; f++) { const y = LOW + FL * f; strip(D, 0.02, -l / 2, l / 2, y + 0.85, y + 1.85, BRICK, B); D.box(0.07, y + 0.42, 0, 0.14, 0.86, l, STEEL, 0, 'k'); D.box(0.05, y + 1.88, 0, 0.1, 0.08, l, DEEP, 0, 'k');
    for (let i = 0; i < n; i++) { const c = -l / 2 + w * (i + 0.5); glaze(D, 0.025, y + 1.92, y + FL - 0.04, c - w / 2 + 0.35, c + w / 2 - 0.35, 6, 1, { glass: GLASS, bar: 0x33373a, lit: 0.45, seed: seed + f * 7 + i, wide: 0.11 }); strip(D, 0.06, c - w / 2 + 0.35, c + w / 2 - 0.35, y + 2.5, y + 2.57, 0x33373a);
      for (let j = 0; j < 6; j++) { const r = Math.abs(Math.sin((seed + f * 53 + i * 17) * 1.7 + Math.floor(j / 2) * 2.3)); if (r > 0.42) continue; const u = (w - 0.7) / 6, a = c - w / 2 + 0.35 + u * j; strip(D, 0.04, a, a + u, y + 1.95 + (r > 0.25 ? 0.9 : 0.3) , y + FL - 0.05, 0x94875f, M.TAIL); } } }
  D.box(0.1, TOP - 0.05, 0, 0.24, 0.62, l + 0.2, STEEL, 0, 'k'); for (let i = 0; i <= n; i++) D.box(0.13, (LOW + TOP) / 2, -l / 2 + w * i, 0.26, TOP - LOW, 0.62, STEEL, 0, 'ktb');
}

export function clemente(k: Kit) {
  const p = k.at(-2997.95, 1930.58, -Q - 0.0246, 6.25), D = p.draw, wx = (X * 2) / 5, wz = (Z * 2) / 8;
  p.block(rect(-X, X, -Z, Z), LOW - 0.1, TOP); flat(D, rect(-X, X, -Z, Z), TOP - 0.3, 0xa7a49b, M.CONCRETE); D.quad([-X, LOW, -Z], [X, LOW, -Z], [X, LOW, Z], [-X, LOW, Z], 0x8f8d86);
  for (const [i, [x, z, a, n, w]] of ([[X, 0, 0, 8, wz], [0, -Z, Q, 5, wx], [-X, 0, Q * 2, 8, wz], [0, Z, -Q, 5, wx]] as const).entries()) { p.frame(x, 0, z, a); side(D, n, w, i * 100); for (let j = 0; j < n; j++) D.box(-2.6, LOW - 0.04, (j - (n - 1) / 2) * w, 0.9, 0.06, 0.9, 0xfff1cf, M.LAMP, 't'); } p.frame();
  // Columns all round, their feet clad in tan brick.
  const col = (x: number, z: number) => { D.box(x, 3, z, 0.8, 6.4, 0.8, STEEL, 0, 'tb'); D.box(x, 0.8, z, 0.96, 2.4, 0.96, TAN, B, 'b'); p.block(rect(x - 0.48, x + 0.48, z - 0.48, z + 0.48), -0.6, LOW); };
  for (let i = 0; i <= 8; i++) for (const s of [1, -1]) col(s * (X - 0.45), -Z + 0.45 + ((Z * 2 - 0.9) * i) / 8); for (let i = 1; i < 5; i++) for (const s of [1, -1]) col(-X + 0.45 + ((X * 2 - 0.9) * i) / 5, s * (Z - 0.45));
  // The hall behind them: dark glass, a stair tower of tan brick at each end, doors toward Western and the plaza.
  const ix = X - 5.2, iz = Z - 6; p.block(rect(-ix, ix, -iz, iz), -0.6, LOW); for (const [x, z, a, l] of [[ix, 0, 0, iz * 2], [0, -iz, Q, ix * 2], [-ix, 0, Q * 2, iz * 2], [0, iz, -Q, ix * 2]]) { p.frame(x, 0, z, a); D.quad([0, -0.6, l / 2], [0, -0.6, -l / 2], [0, LOW, -l / 2], [0, LOW, l / 2], 0x33383a); const m = Math.round((l - 8) / 1.7); glaze(D, 0.03, 0.15, LOW - 0.5, -l / 2 + 4, l / 2 - 4, m, 3, { glass: 0x4b5458, bar: 0x2c3032, lit: 0.6, seed: x, wide: 0.12 }); for (const s of [1, -1]) D.box(0.1, LOW / 2 - 0.3, s * (l / 2 - 2), 0.3, LOW + 0.6, 4, BRICK, B, 'ktb'); for (const e of [-1.7, 1.7]) { D.box(0.12, 1.25, e, 0.12, 2.5, 2.2, 0x9aa0a2, 0, 'k'); for (const u of [0.52, -0.52]) D.box(0.19, 1.2, e + u, 0.04, 2.2, 0.92, 0x3f4a50, M.WINDOW, 'k'); } D.box(0.75, 2.85, 0, 1.6, 0.25, 6.6, DEEP); }
  p.frame(); // Machine floor on the roof.
  p.box(-1.5, TOP + 2.8, 0, 30, 5.8, 57, 0x8f6a55, B, 'b'); D.box(-1.5, TOP + 5.75, 0, 30.4, 0.4, 57.4, STEEL); for (const s of [1, -1]) for (let i = 0; i < 6; i++) D.box(-1.5 + s * 15.05, TOP + 3.4, -22 + i * 8.8, 0.12, 2, 3.4, 0x4a4e50, M.LOUVER);
}

/** On the side of Western Avenue: the flag, and the name over a board of lights. */
export function clementeSign(k: Kit) {
  const f = k.at(-3051.4, 1930.1), S = f.draw; S.cyl(0, 0, -0.3, 13.4, 0.11, 0.06, 9, 0x8d9294, M.GLOSS); S.ball(0, 13.5, 0, 0.13, 0.13, 0.13, 8, 0xc9a24a, M.GLOSS); f.post(0, 0, 0.14, 0, 13);
  f.board(2.6, 1.6, (c, w, h) => { for (let j = 0; j < 13; j++) box(c, 0, (h * j) / 13, w, h / 13 + 1, j % 2 ? '#f0ece2' : '#b22c3a'); box(c, 0, 0, w * 0.42, (h * 7) / 13, '#2f3f70'); c.fillStyle = '#f0ece2'; for (let r = 0; r < 5; r++) for (let j = 0; j < 6; j++) c.fillRect(w * (0.03 + j * 0.065), h * (0.05 + r * 0.1), w * 0.02, w * 0.02); }, 1.36, 12.4, 0, { a: -Q, both: true, px: 40 });
  const p = k.at(-3053.6, 1946.5, Math.PI), D = p.draw, y = 3.1; for (const s of [1, -1]) { D.box(0, 2.2, s * 1.2, 0.2, 5, 0.2, 0x2b3f8f); } p.block(rect(-0.15, 0.15, -1.4, 1.4), -0.3, 5.4);
  D.box(0, y + 1.15, 0, 0.44, 2.4, 4.3, 0x2b46a8); for (const e of [0, Math.PI]) {
    p.board(3.9, 1.05, (c, w, h) => { box(c, 0, 0, w, h, '#eef0ee'); write(c, 'ROBERTO CLEMENTE', w / 2, h * 0.3, w * 0.86, h * 0.3, '#2b46a8'); write(c, 'HIGH SCHOOL', w / 2, h * 0.7, w * 0.8, h * 0.36, '#2b46a8'); }, Math.cos(e) * 0.24, y + 1.72, 0, { a: e, key: 'name' });
    p.board(3.9, 0.82, (c, w, h) => { box(c, 0, 0, w, h, '#15171a'); write(c, 'HOME OF THE WILDCATS', w / 2, h / 2, w * 0.88, h * 0.42, '#ffa63a', { lit: true, weight: 700 }); }, Math.cos(e) * 0.24, y + 0.58, 0, { a: e, key: 'lights' }); }
}

/** The bridge over Division Street to the sports hall: glass between trusses of dark steel. It hangs on the mapped box. */
export function clementeBridge(k: Kit) {
  for (const [a, b, c, d] of [[-3017.515, 1869.4, -3016.63, 1907.91], [-3007.79, 1907.8, -3008.67, 1869.4]]) {
    const p = k.wall(a, b, c, d, 6.23), D = p.draw, l = Math.hypot(c - a, d - b), lo = 5.35, hi = 10.35, n = 8, w = l / n;
    strip(D, 0.04, -l / 2, l / 2, lo + 0.1, hi - 0.1, 0x3d4a50, M.WINDOW); for (const y of [lo + 0.25, hi - 0.25]) D.box(0.14, y, 0, 0.22, 0.6, l, STEEL, 0, 'k'); D.box(0.07, (lo + hi) / 2, 0, 0.1, 0.12, l, DEEP, 0, 'k');
    for (let i = 0; i <= n; i++) D.box(0.12, (lo + hi) / 2, -l / 2 + w * i, 0.2, hi - lo, 0.3, STEEL, 0, 'ktb'); for (let i = 0; i < n; i++) { const z = -l / 2 + w * i, up = i % 2 === 0; D.beam([0.14, up ? lo + 0.5 : hi - 0.5, z + 0.1], [0.14, up ? hi - 0.5 : lo + 0.5, z + w - 0.1], 0.26, STEEL); for (const e of [1, 2]) strip(D, 0.06, z + (w * e) / 3 - 0.04, z + (w * e) / 3 + 0.04, lo + 0.5, hi - 0.5, 0x2c3032); }
  }
}
