import { M } from '../../game/art';
import { clocks, dial } from '../exteriors/clock';
import { box, SERIF, write, type Draw, type Kit, type Place } from '../exteriors/kit';

/** What the plaza beside the ballpark got in 2026: the gate toward Clark Street (July), the clock with four faces (August), and the posts along the
 *  curbs. After photographs of November 2026 in a database of historical markers and two drawings by the architects. */
const B = M.BRICK, CUT = M.CONCRETE, BRICK = 0xc68d77, MAUVE = 0xa97c6c, STEEL = 0x3a332d, GREEN = 0x23402f, GOLD = 0x8a6d3c;

/** Letters along a circle: `a` is the angle of the middle letter from the top, `s` 1 for the upper arc, -1 for the lower one. */
function around(c: CanvasRenderingContext2D, t: string, r: number, size: number, step: number, s: 1 | -1, color: string) {
  for (let i = 0; i < t.length; i++) { c.save(); c.rotate(s * (i - (t.length - 1) / 2) * step); write(c, t[i], 0, -s * r, size, size, color, { lit: true }); c.restore(); }
}
/** The round shield over the arch: a ball in a black ring. */
const SHIELD: Draw = (c, W, H) => {
  c.clearRect(0, 0, W, H); c.translate(W / 2, H / 2); const r = W / 2, disc = (k: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * k, 0, 7); c.fill(); };
  disc(0.99, '#c2ad7c'); disc(0.94, '#1d1c1a'); disc(0.62, '#c2ad7c'); disc(0.58, '#2a2825');
  c.strokeStyle = '#c2ad7c'; c.lineWidth = r * 0.03; for (const s of [1, -1]) { c.beginPath(); c.arc(0, s * r * 0.86, r * 0.62, s > 0 ? Math.PI * 1.2 : Math.PI * 0.2, s > 0 ? Math.PI * 1.8 : Math.PI * 0.8); c.stroke(); }
  around(c, 'WORLD', r * 0.77, r * 0.24, 0.3, 1, '#efe6cb'); around(c, 'CHAMPIONS', r * 0.77, r * 0.2, 0.24, -1, '#efe6cb'); write(c, 'CHICAGO', 0, 0, r * 1.04, r * 0.32, '#efe6cb', { lit: true });
};
/** A bronze plate: a relief on the left, what happened on the right. */
const plate = (year: string, lines: string[]): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, '#8a6f45'); box(c, W * 0.015, H * 0.03, W * 0.97, H * 0.94, '#2f2821'); write(c, year, W * 0.69, H * 0.17, W * 0.4, H * 0.16, '#c9ad74', { font: SERIF });
  box(c, W * 0.05, H * 0.14, W * 0.32, H * 0.72, '#6d5638'); c.fillStyle = '#9b7d50'; for (const [x, y, k] of [[0.13, 0.4, 1], [0.21, 0.34, 1.15], [0.29, 0.42, 0.95]]) { c.beginPath(); c.arc(W * x, H * y, H * 0.065 * k, 0, 7); c.fill(); c.fillRect(W * x - H * 0.08 * k, H * (y + 0.08), H * 0.16 * k, H * 0.34); }
  lines.forEach((t, i) => write(c, t, W * 0.69, H * (0.38 + i * 0.15), W * 0.52, H * 0.085, '#b89d69', { font: SERIF, weight: 600 }));
};
/** Tall plate on a pier with the year on top and a column of names, too small to be read, as on the real one from the sidewalk. */
const roll = (year: string): Draw => (c, W, H) => { box(c, 0, 0, W, H, '#8a6f45'); box(c, W * 0.06, H * 0.02, W * 0.88, H * 0.96, '#2f2821'); if (!year) return; write(c, year, W / 2, H * 0.07, W * 0.7, H * 0.06, '#c9ad74', { font: SERIF }); for (let i = 0; i < 24; i++) { const w = W * (0.34 + ((i * 37) % 30) / 100); box(c, (W - w) / 2, H * (0.14 + i * 0.034), w, H * 0.012, '#a88d5c'); } };

/** One post of dark steel. */
function post(p: Place, x: number, z: number, h = 0.95) { const y = p.under(x, z), D = p.draw; D.cyl(x, z, y - 0.05, y + h, 0.125, 0.125, 8, STEEL, 0, false); D.cyl(x, z, y + h, y + h + 0.05, 0.125, 0.07, 8, STEEL); p.post(x, z, 0.13, y - 0.3, y + h); }

/** The gate stands in the gap between the beds on Clark Street: +x looks over the street, +z is its northern pier. */
export function championsGate(k: Kit) {
  const p = k.at(-589.7, -3125.6, -2.597), D = p.draw, W = 5.1, brick = (z: number, w: number, y0: number, y1: number, c = BRICK, m: number = B) => D.box(0, (y0 + y1) / 2, z, w, y1 - y0, w, c, m);
  for (const s of [1, -1]) {
    const z = s * W; brick(z, 1.5, -0.6, 1, BRICK); brick(z, 1.62, 0.96, 1.14, MAUVE, CUT); brick(z, 1.16, 1.1, 2.9); brick(z, 1.3, 2.86, 3.04, MAUVE, CUT); brick(z, 0.94, 3, 5.2); brick(z, 1.04, 5.16, 5.34); brick(z, 1.16, 5.3, 5.46, BRICK); brick(z, 1.32, 5.44, 5.62, MAUVE, CUT); p.block([[-0.75, z - 0.75], [0.75, z - 0.75], [0.75, z + 0.75], [-0.75, z + 0.75]], -0.6, 5.6);
    for (const f of [1, -1]) { D.box(f * 0.475, 4.1, z, 0.03, 1.7, 0.5, 0x94604c, B); p.board(0.62, 1.55, roll(s > 0 ? '2016' : f > 0 ? '1908' : '1907'), f * 0.6, 2.02, z, { a: f > 0 ? 0 : Math.PI, key: `roll${s > 0 ? 0 : f}`, px: 110 }); }
  }
  // The arch: three chords, a net of bars between them, the years on the lowest one.
  const E = W - 0.5, N = 14, low = (t: number) => 3.75 + 0.72 * (1 - t * t), mid = (t: number) => low(t) + 0.44, top = (t: number) => 4.98 + 0.26 * (1 - t * t), at = (i: number) => -1 + (2 * i) / N;
  for (const x of [0.17, -0.17]) for (let i = 0; i < N; i++) {
    const a = at(i), b = at(i + 1), m = (a + b) / 2; for (const [f, w] of [[low, 0.1], [mid, 0.06], [top, 0.1]] as const) D.beam([x, f(a), a * E], [x, f(b), b * E], w, STEEL);
    D.beam([x, low(a), a * E], [x, mid(m), m * E], 0.035, STEEL); D.beam([x, mid(m), m * E], [x, low(b), b * E], 0.035, STEEL); D.beam([x, mid(a), a * E], [x, top(b), b * E], 0.035, STEEL); D.beam([x, top(a), a * E], [x, mid(b), b * E], 0.035, STEEL); if (i) D.beam([x, mid(a), a * E], [x, top(a), a * E], 0.045, STEEL);
  }
  for (let i = 0; i <= N; i += 2) for (const f of [low, top]) D.beam([-0.17, f(at(i)), at(i) * E], [0.17, f(at(i)), at(i) * E], 0.05, STEEL);
  for (const f of [0, Math.PI]) [['1907', 0.68], ['2016', 0], ['1908', -0.68]].forEach(([t, u]) => p.board(1.05, 0.42, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, t as string, w / 2, h / 2, w * 0.96, h * 0.96, '#efe6cb'); }, f ? -0.24 : 0.24, low(u as number) + 0.2, (f ? -1 : 1) * (u as number) * E, { a: f, cut: true, key: `y${t}`, px: 110 }));
  // The shield, and leaves of ivy in pale bronze running down from it on both sides.
  D.tube([[-0.12, 5.62, 0], [0.12, 5.62, 0]], [0.74, 0.74], 20, 0x2b2824); for (const f of [0, Math.PI]) p.board(1.46, 1.46, SHIELD, f ? -0.14 : 0.14, 5.62, 0, { a: f, cut: true, key: 'shield', px: 120 });
  for (const s of [1, -1]) for (let i = 0; i < 26; i++) { const d = 0.62 + (i % 13) * 0.14, r = 0.17 - i * 0.002, z = s * d, h = top(z / E) + 0.08 + ((i * 7) % 5) * 0.09 * (1 - (d - 0.62) / 2), x = i % 2 ? 0.09 : -0.09, t = (i * 1.3) % 1.2 - 0.6; p.thin.quad([x, h - r, z + t * r], [x * 1.4, h, z - r], [x, h + r, z - t * r], [x * 1.4, h, z + r], [0xa89564, 0x8e7d52, 0xbcab78][i % 3], 0); }
  // Two walls at the foot of the piers with the story of the seasons, and posts that keep cars out.
  for (const [s, y, l] of [[1, '2016', ['103 WINS, THEN CLEVELAND', 'FOUR GAMES TO THREE', 'TEN INNINGS IN THE LAST ONE']], [-1, '1907 AND 1908', ['DETROIT, TWO YEARS RUNNING', 'EIGHT WINS, ONE LOSS', 'AND ONE GAME TOO DARK TO FINISH']]] as const) { p.frame(-1.9, 0, s * 5.15, s > 0 ? Math.PI / 2 : -Math.PI / 2); D.box(0, 0.35, 0, 0.5, 1.3, 2.3, 0x9a5a42, B); D.box(0, 1.05, 0, 0.62, 0.16, 2.42, MAUVE, CUT); p.bump(-0.25, 0.25, -1.15, 1.15, -0.4, 1.1); p.board(1.7, 0.66, plate(y, [...l]), 0.27, 0.58, 0, { on: true, px: 200 }); p.frame(); }
  for (let i = 0; i < 5; i++) post(p, 0.5, -3 + i * 1.5);
}

/** The clock at the south end of the plaza: a fluted shaft in the green of the ballpark, four faces with the right time, a small bear on top. */
export function foundersClock(k: Kit) {
  const p = k.at(-562.5, -3082.3, -Math.PI / 2 - 0.12), D = p.draw, G = GREEN, Y = Math.max(p.under(0.6, 0.6), p.under(-0.6, -0.6)), H = Y + 4.62, ring = (y: number, w: number, h: number, c = G) => D.box(0, Y + y + h / 2, 0, w, h, w, c);
  ring(-0.3, 1.5, 0.42, 0x6b6a66); ring(0.12, 1.3, 0.16); ring(0.28, 1.18, 1.16); ring(1.44, 1.28, 0.1, GOLD); ring(1.54, 1.2, 0.08); p.block([[-0.65, -0.65], [0.65, -0.65], [0.65, 0.65], [-0.65, 0.65]], Y - 0.3, Y + 6.6);
  // The shaft tapers; ribs of the same green and a line of bronze at its edges.
  const a = 0.54, b = 0.36, y0 = Y + 1.62, y1 = H; for (let i = 0; i < 4; i++) {
    p.frame(0, 0, 0, (i * Math.PI) / 2); D.quad([a, y0, a], [a, y0, -a], [b, y1, -b], [b, y1, b], G, 0);
    for (const u of [-0.66, -0.33, 0, 0.33, 0.66]) D.beam([a + 0.01, y0, u * a], [b + 0.01, y1, u * b], 0.05, 0x2f5340); D.beam([a, y0, a], [b, y1, b], 0.05, GOLD, M.GLOSS);
    p.board(0.86, 0.86, (c, W, h) => { const [t, l] = ([['1876', ['A FOUNDING CLUB OF', 'THE NATIONAL LEAGUE', 'FIVE PENNANTS', 'IN SEVEN YEARS']], ['1916', ['TO CLARK AND ADDISON', '1929 1932 1935', '1938 1945', 'A PENNANT EACH']], ['1953', ['MISTER CUB', 'NINETEEN SEASONS', 'LIGHTS SINCE 1988', 'NOT ONE DAY SOONER']], ['1990', ['TWENTY STRIKEOUTS', 'ON ONE AFTERNOON', '2016, AT LAST', 'STILL COUNTING']]] as const)[i]; box(c, 0, 0, W, h, '#9c7a3e'); box(c, W * 0.03, h * 0.03, W * 0.94, h * 0.94, '#22261f'); write(c, t, W / 2, h * 0.19, W * 0.7, h * 0.2, '#d6b878', { font: SERIF }); l.forEach((s, j) => write(c, s, W / 2, h * (0.42 + j * 0.14), W * 0.84, h * 0.085, '#c9ad74', { font: SERIF, weight: 600 })); }, 0.605, Y + 0.87, 0, { on: true, px: 220 });
  }
  p.frame(); ring(4.6, 0.86, 0.1, GOLD); for (const [h, r, q] of [[4.7, 0.3, 0.22], [4.86, 0.22, 0.42]]) D.cyl(0, 0, Y + h, Y + h + 0.17, r, q, 14, G, 0); D.cyl(0, 0, Y + 5.02, Y + 5.08, 0.5, 0.5, 14, GOLD, M.GLOSS);
  // The head: a case with cut corners, a dial on each side, a low gable with a word over it.
  const C = Y + 5.82, w = 0.74, e = 0.5; for (let i = 0; i < 4; i++) {
    p.frame(0, C, 0, (i * Math.PI) / 2); D.quad([w, -e, e], [w, -e, -e], [w, e, -e], [w, e, e], G, 0); D.quad([w, -e, -e], [e, -e, -w], [e, e, -w], [w, e, -e], G, 0); D.quad([w, e, e], [w, e, -e], [e, w, -e], [e, w, e], G, 0); D.quad([w, -e, -e], [w, -e, e], [e, -w, e], [e, -w, -e], G, 0); D.quad([w, e, -e], [e, e, -w], [e, w, -e], [e, w, -e], G, 0); D.quad([e, -w, -e], [e, -w, -e], [e, -e, -w], [w, -e, -e], G, 0);
    D.tube([[w - 0.05, 0, 0], [w + 0.06, 0, 0]], [0.66, 0.66], 22, 0x1a2f23); p.board(1.2, 1.2, (c, W, h) => { c.save(); dial(true, '#fbf9f2')(c, W, h); c.restore(); write(c, '1876', W / 2, h * 0.68, W * 0.2, h * 0.07, '#26241f'); }, w + 0.075, 0, 0, { on: true, cut: true, key: 'dial', px: 150 });
    const g = [[-0.62, 0.62], [-0.44, 0.84], [0.44, 0.84], [0.62, 0.62]]; D.quad([0.66, g[3][1], g[3][0]], [0.66, g[0][1], g[0][0]], [0.6, g[1][1], g[1][0]], [0.6, g[2][1], g[2][0]], G, 0); D.beam([0.64, 0.84, -0.46], [0.64, 0.84, 0.46], 0.05, GOLD, M.GLOSS); p.board(0.86, 0.17, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'CHICAGO', W / 2, h / 2, W * 0.96, h * 0.94, '#e2c88c'); }, 0.68, 0.735, 0, { on: true, cut: true, key: 'word', px: 170 });
  }
  p.frame(); D.box(0, C + 0.79, 0, 1.2, 0.12, 1.2, G, 0); D.cyl(0, 0, C + 0.85, C + 0.95, 0.42, 0.22, 12, G, 0);
  { const y = C + 0.95, c = 0x5c4a34, g = M.GLOSS; D.ball(-0.04, y + 0.24, 0, 0.2, 0.14, 0.12, 8, c, g); D.ball(0.19, y + 0.36, 0, 0.1, 0.095, 0.09, 8, c, g); D.ball(0.29, y + 0.33, 0, 0.055, 0.04, 0.045, 6, c, g); for (const s of [1, -1]) { D.ball(0.16, y + 0.45, s * 0.065, 0.03, 0.035, 0.03, 5, c, g); for (const x of [0.1, -0.17]) D.cyl(x + s * 0.03, s * 0.075, y, y + 0.2, 0.05, 0.045, 6, c, g); } }
  clocks(k, [0, 1, 2, 3].map((i) => { const t = (i * Math.PI) / 2, [x, y, z] = p.world(Math.cos(t) * (w + 0.08), C, -Math.sin(t) * (w + 0.08)); return { x, y, z, a: p.a + t, r: 0.55 }; }));
}

/** Posts along a curb, 1.6 m apart, along `line` in world metres, none within `r` metres of the driveways in `free`. */
export const posts = (line: [number, number][], free: [x: number, z: number, r: number][] = []) => (k: Kit) => {
  const p = k.at(line[0][0], line[0][1]); k.cast = 40; let d = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; d < l; d += 1.6) { const x = a[0] + ((b[0] - a[0]) * d) / l, z = a[1] + ((b[1] - a[1]) * d) / l; if (free.some(([u, v, r]) => Math.hypot(u - x, v - z) < r)) continue; const [X, , Z] = p.local(x, 0, z); post(p, X, Z); }
    d -= l;
  }
};
/** The curbs around the ballpark, where the posts were set in the fall of 2026, in pieces of at most a hundred metres. */
export const CURBS: [id: string, line: [number, number][], free?: [number, number, number][]][] = [
  ['clark1', [[-542.7, -3039.4], [-560.8, -3070], [-584.8, -3110]]], ['clark2', [[-585.6, -3111.4], [-602.7, -3140], [-632.3, -3190], [-638.4, -3200.6]], [[-594.4, -3126, 5.6]]],
  ['addison1', [[-530, -3030.9], [-500, -3030.8], [-452, -3032.3]]], ['addison2', [[-450.4, -3032.3], [-410, -3033.3], [-372, -3034.7]]],
  ['sheffield1', [[-362.9, -3044], [-363.8, -3082], [-364.5, -3114]]], ['sheffield2', [[-364.9, -3126], [-365.8, -3162], [-367.1, -3213]]],
  ['waveland1', [[-376, -3222], [-410, -3221.2], [-470, -3220.2]]], ['waveland2', [[-471.6, -3220.2], [-520, -3219.3], [-566, -3218.6]]], ['waveland3', [[-567.6, -3218.6], [-600, -3218.1], [-632, -3216.6]]],
];
