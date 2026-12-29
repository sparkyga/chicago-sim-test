import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, rect } from '../exteriors/churches';
import { SERIF, box, write, type Kit, type Place } from '../exteriors/kit';
import { fan, run, steps, strip } from '../exteriors/masonry';
import { apron } from '../exteriors/arches';
import { bar, flat, pitched, roofed } from '../exteriors/roofs';
import { half, hood } from './ukrainian-volodymyr';

/** The church at Augusta and Hoyne, built in 1893 for English-speaking Lutherans, since 1984 the Moorish Science Temple. Red brick under a steep red roof, a short tower on the
 *  corner. Drawn whole after photographs of 2015; ridge and eaves are the laser's. +x is Hoyne, +z is Augusta. */
const Q = Math.PI / 2, B = M.BRICK, CUT = M.CONCRETE, STAIN = M.TAIL;
const RED = 0xa4503c, SOFT = 0xb4604a, DARK = 0x7c3a2c, STONE = 0xcfc2a8, ROOF = 0x8c5449, TEAL = [0x3f6c70, 0x47777a, 0x386167], WOOD = 0x5a3a30, BLOCK = 0xaab4ae;
const L = -23.2, H = 7.23, EAVE = 8.5, TOP = 16.05, T = { x: -1.85, z: 5.45, h: 1.98 };

/** Pointed window in brick arches, teal glass, a rail. */
function light(D: Shape, x: number, y: number, z: number, w: number, h: number, tone = 0, sill = true) {
  const f = h - w * 0.866, L0 = half(w, f, 0, 4), P = (s: number, v: number) => [x + 0.03, y + v, z + s]; for (let i = 0; i < 4; i++) strip(D, x + 0.03, z - w / 2, z + w / 2, y + (f * i) / 4, y + (f * (i + 1)) / 4, TEAL[(tone + i) % 3], STAIN); for (let i = 0; i < 4; i++) D.quad(P(L0[i][0], L0[i][1]), P(-L0[i][0], L0[i][1]), P(-L0[i + 1][0], L0[i + 1][1]), P(L0[i + 1][0], L0[i + 1][1]), TEAL[(tone + i) % 3], STAIN);
  hood(D, x, y, z, w, h, 0.08, 0.06, { jamb: f, color: WOOD, code: 0 }); hood(D, x, y, z, w + 0.16, h + 0.14, 0.24, 0.07, { color: DARK, code: B }); hood(D, x, y, z, w + 0.64, h + 0.55, 0.1, 0.1, { color: SOFT, code: B }); strip(D, x + 0.05, z - w / 2, z + w / 2, y + h * 0.4, y + h * 0.4 + 0.08, WOOD); if (sill) D.box(x + 0.08, y - 0.08, z, 0.2, 0.16, w + 0.3, STONE, CUT, 'k');
}
/** Cellar window of glass blocks under a flat arch. */
function cellar(D: Shape, z: number, w: number, y: number, h: number, bricked = false) { strip(D, 0.02, z - w / 2, z + w / 2, y, y + h, bricked ? SOFT : BLOCK, bricked ? B : M.WINDOW); run(D, 0, [[z - w / 2 - 0.2, y + h - 0.1], [z, y + h + 0.26], [z + w / 2 + 0.2, y + h - 0.1]], 0.2, 0.07, DARK, B); D.box(0.05, y - 0.06, z, 0.14, 0.12, w + 0.2, STONE, CUT, 'k'); }
/** Buttress with two stone weatherings. */
function buttress(p: Place, z: number, top = 6.6) { const D = p.draw, w = 0.62; for (const [y0, y1, d] of [[-0.6, 3.75, 0.62], [3.7, top, 0.36], [top, EAVE - 0.1, 0.12]]) { D.box(d / 2, (y0 + y1) / 2, z, d, y1 - y0, w, RED, B, 'ktb'); if (d > 0.2) { D.quad([d + 0.07, y1, z + w / 2 + 0.06], [d + 0.07, y1, z - w / 2 - 0.06], [d - 0.27, y1 + 0.42, z - w / 2 - 0.06], [d - 0.27, y1 + 0.42, z + w / 2 + 0.06], STONE, CUT); D.box(d / 2 + 0.03, y1 - 0.1, z, d + 0.1, 0.22, w + 0.13, STONE, CUT, 'kt'); for (const s of [1, -1]) { const q = [[d + 0.07, y1, z + s * 0.37], [0, y1, z + s * 0.37], [0, y1 + 0.42, z + s * 0.37], [d - 0.27, y1 + 0.42, z + s * 0.37]]; D.quad(q[0], q[1], q[2], q[3], STONE, CUT, true); } } } p.bump(0, 0.6, z - 0.31, z + 0.31, -0.6, 3.9); }

export function temple(k: Kit) {
  const p = k.wall(-2466.56, 2265.71, -2466.91, 2251.24, 6.31), D = p.draw;
  p.block(rect(L, 0, -H, H), -0.6, EAVE); D.box(L / 2, 3.9, 0, -L, 9, H * 2, RED, B, 'tb'); D.box(L / 2 + 0.05, 0.1, 0, -L + 0.2, 0.9, H * 2 + 0.16, 0xb5a78f, CUT, 'b');
  roofed(p, [-0.25, 0], [L, 0], H, EAVE, TOP, ROOF, M.SHINGLE, { wall: RED, wallCode: B, over: 0.22 }); D.box(-21.6, 13, 3.4, 0.7, 3.4, 0.7, RED, B, 'b'); D.box(-21.6, 14.7, 3.4, 0.86, 0.16, 0.86, STONE, CUT);
  // Long sides: a stone belt, five bays, brick teeth under the eaves.
  for (const s of [1] as const) { // the house to the north stands against the other side
    const xs = [-5.95, -9.75, -13.55, -17.35, -21.15]; p.frame(0, 0, s * H, -s * Q);
    xs.forEach((x, i) => { const v = -s * x; light(D, 0, 4.15, v, 1.12, 3.15, i); cellar(D, v, 1.05, 0.85, 1.35, i === 0); });
    for (const x of [-4.05, -7.85, -11.65, -15.45, -19.25, -22.9]) if (x < -5) buttress(p, -s * x);
    const m = (-s * L) / 2, l = -L; D.box(0.06, 3.93, m, 0.16, 0.24, l, STONE, CUT, 'k'); for (let i = 0; i < 48; i++) D.box(0.08, EAVE - 0.42, m - l / 2 + (l * (i + 0.5)) / 48, 0.16, 0.34, 0.2, RED, B, 'kt'); D.box(0.12, EAVE - 0.17, m, 0.26, 0.2, l, DARK, B, 'k'); D.box(0.26, EAVE - 0.02, m, 0.16, 0.16, l + 0.2, 0x4c3a34, 0);
    p.frame();
  }
  // Back: plain, with two windows.
  p.frame(L, 0, 0, Math.PI); for (const z of [-3.4, 3.4]) light(D, 0, 4.15, z, 1.12, 3.15, 1); p.frame();
  front(p); tower(p); yard(p); apron(p, -7.2, 7.4, 3.9);
}

function front(p: Place) {
  const D = p.draw, x = 0.16; p.block(rect(-0.3, x, -H, H), -0.6, EAVE);
  // The gable stands up over the roof, with stone on its edge and a square shoulder on the north.
  const e = 3.5, y = TOP + 0.35 - e * 1.06; fan(D, [[x, -0.6, e], [x, -0.6, -H - 0.1], [x, EAVE + 0.35, -H - 0.1], [x, EAVE + 0.35, -H + 0.95], [x, TOP + 0.35, 0], [x, y, e]], RED, B); D.quad([x, -0.6, -H - 0.1], [-0.6, -0.6, -H - 0.1], [-0.6, EAVE + 0.35, -H - 0.1], [x, EAVE + 0.35, -H - 0.1], RED, B); D.quad([-0.45, EAVE + 0.4, -H], [-0.45, EAVE + 0.4, H - 0.3], [-0.45, TOP + 0.35, 0], [-0.45, TOP + 0.35, 0], RED, B);
  bar(D, [-0.13, y + 0.05, e], [-0.13, TOP + 0.4, 0], 0.62, STONE, CUT); bar(D, [-0.13, EAVE + 0.95, -H + 0.65], [-0.13, TOP + 0.4, 0], 0.62, STONE, CUT); D.box(-0.13, EAVE + 0.42, -H + 0.42, 0.74, 0.2, 1.2, STONE, CUT);
  for (const [z, h] of [[-0.8, 1.35], [0, 1.95], [0.8, 1.35]]) { light(D, x, 12, z, 0.36, h, 1, false); } D.box(x + 0.07, 11.88, 0, 0.18, 0.16, 2.6, STONE, CUT, 'k');
  // Tall blind arch over the door.
  const c = -0.55; hood(D, x, 5.6, c, 3.9, 5.6, 0.3, 0.12, { jamb: 2.2, color: DARK, code: B, n: 6 }); hood(D, x, 5.6, c, 4.5, 6.1, 0.14, 0.18, { jamb: 2.4, color: SOFT, code: B, n: 6 });
  for (const z of [-4.35, -6.2]) light(D, x, 4.15, z, 0.62, 2.9, 2); for (const z of [-4.3, -6.2]) cellar(shift(p, x), z, 0.62, 0.95, 1.7);
  // The porch: a block of brick with a stone cornice, a deep pointed arch on two columns.
  const w = 4.5, d = 1.02, y1 = 5.3, X = x + d; D.box(x + d / 2, y1 / 2 - 0.3, c, d, y1 + 0.6, w, RED, B, 'k'); p.block(rect(x, X, c - w / 2, c + w / 2), -0.6, y1 + 0.1); D.box(x + d / 2 + 0.06, y1 + 0.05, c, d + 0.26, 0.28, w + 0.3, STONE, CUT); D.box(x + d / 2 + 0.02, y1 - 0.24, c, d + 0.16, 0.14, w + 0.14, SOFT, B); strip(D, X + 0.02, c - 1.75, c + 1.75, y1 - 0.72, y1 - 0.36, STONE, CUT);
  const Y = 0.52, dw = 1.75, dh = 3.55, f = dh - dw * 0.866, q = half(dw, f, 0, 5), P = (s: number, v: number, e = 0.03) => [X + e, Y + v, c + s]; strip(D, X + 0.03, c - dw / 2, c + dw / 2, Y, Y + f, WOOD); for (let i = 0; i < 5; i++) D.quad(P(q[i][0], q[i][1]), P(-q[i][0], q[i][1]), P(-q[i + 1][0], q[i + 1][1]), P(q[i + 1][0], q[i + 1][1]), TEAL[1], STAIN);
  for (const [a, r] of [[0, 0.34], [-0.42, 0.21], [0.42, 0.21]]) D.disc(X + 0.05, Y + f + (a ? 0.32 : 0.85), c + a, r, 10, TEAL[a ? 2 : 0], STAIN); for (const s of [1, -1]) { D.box(X + 0.06, Y + 1.02, c + s * dw * 0.24, 0.06, 2, dw * 0.44, 0x6b4a3d, M.PLANKS, 'k'); D.box(X + 0.1, Y + 1, c + s * 0.1, 0.05, 0.3, 0.05, 0xc9a24a, M.GLOSS); } D.box(X + 0.07, Y + f - 0.05, c, 0.1, 0.12, dw, WOOD, 0, 'k');
  hood(D, X, Y, c, dw, dh, 0.16, 0.16, { jamb: f, color: SOFT, code: B, n: 5 }); hood(D, X, Y, c, dw + 0.32, dh + 0.26, 0.24, 0.26, { color: RED, code: B, n: 5 }); hood(D, X, Y, c, dw + 0.8, dh + 0.62, 0.2, 0.34, { color: DARK, code: B, n: 5 });
  for (const s of [1, -1]) { const z = c + s * 1.42; D.cyl(X + 0.24, z, Y + 0.3, Y + 2.0, 0.17, 0.15, 10, STONE, CUT); D.box(X + 0.24, Y + 0.12, z, 0.46, 0.36, 0.46, STONE, CUT); D.cyl(X + 0.24, z, Y + 1.95, Y + 2.3, 0.16, 0.27, 8, STONE, CUT); D.box(X + 0.18, Y + 2.38, z + s * 0.2, 0.62, 0.2, 0.95, STONE, CUT); D.disc(X + 0.03, Y + 3.15, c + s * 1.75, 0.24, 12, STONE, CUT); }
  p.bump(X, X + 0.45, c - 1.95, c - 1.15, 0, 3).bump(X, X + 0.45, c + 1.15, c + 1.95, 0, 3); p.box(X + 0.35, Y / 2 - 0.3, c, 0.7, Y + 0.6, 4.2, 0xb9b0a0, CUT, 'kb'); { const g = (a: number, b: number) => p.world(a, Y, b); p.floors.quad(g(X, c + 2.1), g(X + 0.72, c + 2.1), g(X + 0.72, c - 2.1), g(X, c - 2.1)); } p.frame(0, 0, c); steps(p, X + 0.7, X + 1.4, Y, 0.04, 4.2, 0xb9b0a0, [], false); p.frame();
  // Two boards over the porch, a small plate beside it.
  p.board(3.7, 0.98, (g, a, b) => { box(g, 0, 0, a, b, '#e6d3a0'); box(g, b * 0.04, b * 0.04, a - b * 0.08, b * 0.92, '#b3273a'); write(g, 'Moorish Science', a / 2, b * 0.27, a * 0.8, b * 0.34, '#f2dfa6', { font: SERIF, outline: '#4a1a1c' }); write(g, 'Temple of America', a / 2, b * 0.7, a * 0.88, b * 0.34, '#f2dfa6', { font: SERIF, outline: '#4a1a1c' }); }, x + 0.1, 6.75, c);
  p.board(3.7, 0.72, (g, a, b) => { box(g, 0, 0, a, b, '#f0eee8'); box(g, 0, b * 0.06, a, b * 0.12, '#1f7a56'); box(g, 0, b * 0.86, a, b * 0.1, '#1f7a56'); write(g, 'MOORISH SCIENCE TEMPLE', a / 2, b * 0.4, a * 0.68, b * 0.24, '#8f2433', { font: SERIF }); write(g, 'LOVE  TRUTH  PEACE  FREEDOM  JUSTICE', a / 2, b * 0.68, a * 0.72, b * 0.14, '#5a5650', { font: SERIF, weight: 700 }); }, x + 0.1, 5.86, c);
  D.box(x + 0.04, 6.32, c, 0.08, 1.75, 3.8, 0x4a3a34, 0, 'k'); D.box(x + 0.05, 2.15, 2.2, 0.08, 0.7, 0.62, 0xe5e2da); D.box(x + 0.08, 2.15, 2.2, 0.06, 0.58, 0.5, 0x23272a);
}
/** The shape of a place, moved out along x. */
function shift(p: Place, x: number) { p.frame(x, 0, 0); return p.draw; }

function tower(p: Place) {
  p.frame(); const D = p.draw, { x, z, h } = T, top = 11.75; D.box(x, top / 2 - 0.3, z, h * 2, top + 0.6, h * 2, RED, B, 'tb'); p.block(rect(x - h, x + h, z - h, z + h), -0.6, 12.4); flat(D, rect(x - h, x + h, z - h, z + h), 11.8, 0x6b6660); D.box(x, 0.1, z, h * 2 + 0.2, 0.9, h * 2 + 0.2, 0xb5a78f, CUT, 'b');
  around(p, x, z, h, (S, i) => {
    if (i === 0 || i === 3) { light(S, 0, 4.15, 0, 0.92, 3.1, i); for (const s of i ? [0.42, -0.42] : [0]) { light(S, 0, 1, s, i ? 0.46 : 0.6, i ? 1.35 : 1.9, 1, false); } S.box(0.06, 3.93, 0, 0.16, 0.24, h * 2 + 0.04, STONE, CUT, 'k'); }
    // Belfry: two pointed openings on a stone column. Then a row of pointed corbels, a stone band and a plain parapet.
    for (const s of [0.42, -0.42]) { hood(S, 0, 8.2, s, 0.6, 1.62, 0.16, 0.08, { color: DARK, code: B }); const f = 1.62 - 0.52, q = half(0.6, f, 0, 3); strip(S, 0.02, s - 0.3, s + 0.3, 8.2, 8.2 + f, 0x3c4448, M.WINDOW); for (let j = 0; j < 3; j++) S.quad([0.02, 8.2 + q[j][1], s + q[j][0]], [0.02, 8.2 + q[j][1], s - q[j][0]], [0.02, 8.2 + q[j + 1][1], s - q[j + 1][0]], [0.02, 8.2 + q[j + 1][1], s + q[j + 1][0]], 0x3c4448); hood(S, 0, 8.2, s, 1.02, 2, 0.09, 0.11, { color: SOFT, code: B, n: 3 }); } S.cyl(0.08, 0, 8.3, 9.15, 0.09, 0.09, 8, STONE, CUT); S.box(0.08, 9.22, 0, 0.26, 0.18, 0.26, STONE, CUT); S.box(0.1, 8.1, 0, 0.22, 0.17, 1.7, STONE, CUT, 'k');
    const n = 6, w = (h * 2 + 0.2) / n; S.box(0.12, 11.35, 0, 0.24, 0.55, h * 2 + 0.24, RED, B, 'k'); for (let j = 0; j < n; j++) { const c = (j - (n - 1) / 2) * w; for (const s of [1, -1]) S.quad([0.24, 11.1, c + (s > 0 ? w / 2 : 0)], [0.24, 11.1, c - (s > 0 ? 0 : w / 2)], [0.24, 11.1 - (s > 0 ? 0 : 0.5), c - (s > 0 ? 0 : w / 2)], [0.24, 11.1 - (s > 0 ? 0.5 : 0), c + (s > 0 ? w / 2 : 0)], RED, B, true); S.box(0.12, 10.62, c + w / 2, j < n - 1 ? 0.24 : 0.01, 0.5, 0.17, RED, B, 'k'); strip(S, 0.012, c - w / 2 + 0.1, c + w / 2 - 0.1, 10.7, 11.1, DARK, B); }
    S.box(0.14, 11.68, 0, 0.42, 0.16, h * 2 + 0.42, STONE, CUT); S.box(-0.08, 12.05, 0, 0.3, 0.7, h * 2 - 0.02, SOFT, B); S.box(-0.08, 12.42, 0, 0.4, 0.12, h * 2 + 0.14, STONE, CUT);
  });
  for (const a of [1, -1]) for (const b of [1, -1]) D.tube([[x + a * (h + 0.1), 11.3, z + b * (h + 0.1)], [x + a * (h + 0.1), 11.5, z + b * (h + 0.1)], [x + a * (h + 0.1), 11.9, z + b * (h + 0.1)]], [0.1, 0.24, 0.26], 8, STONE, CUT);
  for (const [a, px, pz] of [[0, x + h, z + h - 0.36], [-Q, x + h - 0.36, z + h]] as const) { p.frame(px, 0, pz, a); buttress(p, 0); } p.frame();
}

/** A clipped hedge at the wall along Augusta, between the buttresses, so that the walk stays free, and two flags at its west end. */
function yard(p: Place) {
  const D = p.draw; for (let i = 0; i < 9; i++) { const x = -4.9 - i * 2.1, z = H + 0.42, y = p.under(x, H + 1); D.box(x, y + 0.5, z, 2.14, 1.15 + (i % 3) * 0.05, 0.62 + (i % 2) * 0.06, i % 2 ? 0x55803c : 0x4d7738, M.FOLIAGE, 'b'); } p.block(rect(-22.8, -3.85, H, H + 0.75), -0.6, 1.1);
  for (const [i, x] of [-20.9, -23.4].entries()) { const z = H + 0.92, y = p.under(x, z), t = y + 8.6; D.cyl(x, z, y - 0.2, t, 0.07, 0.045, 8, 0xb9bcbc, M.GLOSS); D.ball(x, t + 0.1, z, 0.1, 0.1, 0.1, 8, 0xc9a24a, M.GLOSS); p.post(x, z, 0.09, y, t);
    p.board(1.5, 0.95, (c, w, h) => { if (i) { box(c, 0, 0, w, h, '#b8232f'); c.strokeStyle = '#1e6b45'; c.lineWidth = h * 0.05; c.beginPath(); for (let j = 0; j <= 5; j++) { const a = -Q + j * Math.PI * 0.8; c.lineTo(w / 2 + Math.cos(a) * h * 0.26, h / 2 + Math.sin(a) * h * 0.26); } c.stroke(); } else { for (let j = 0; j < 13; j++) box(c, 0, (h * j) / 13, w, h / 13 + 1, j % 2 ? '#f0ece2' : '#b22c3a'); box(c, 0, 0, w * 0.42, (h * 7) / 13, '#2f3f70'); c.fillStyle = '#f0ece2'; for (let r = 0; r < 5; r++) for (let j = 0; j < 6; j++) c.fillRect(w * (0.03 + j * 0.065), h * (0.05 + r * 0.1), w * 0.02, w * 0.02); } }, x + 0.8, t - 0.6, z, { a: -Q, both: true, key: `flag${i}` });
  }
}

export function templeFar(S: Shape) {
  S.at(-2466.735, 6.31, 2258.475, Math.atan2(0.35, 14.47) * -1); S.box(L / 2, 3.9, 0, -L, 9, H * 2, RED, B, 'tb'); pitched(S, [0, 0], [L, 0], H, EAVE, TOP + 0.2, ROOF, M.SHINGLE, { wall: RED, wallCode: B }); S.box(T.x, 5.9, T.z, T.h * 2 + 0.1, 13, T.h * 2 + 0.1, RED, B, 'b');
}
