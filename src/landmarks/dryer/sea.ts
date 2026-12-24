import { act, button, cos, floor, folds, type Key, leap, lerp, max, min, type Pen, PI, rnd, seg, sin, snap, soft, sway } from './cloth';
import { faced, HEART, missing, type Sock, sock, SOCK_AT_REST } from './cast';
import { cap, cloud, cuff, sail, shirts, sky, sleeve, swell, type Swell, umbrella, zipper } from './props';

/** Turns 5 to 8: a flat cap goes to sea, the waves wave, an umbrella opens over the sky and it rains buttons. */
const dawn = (p: Pen) => p.kept('dawn', (q) => { q.c.fillStyle = q.of('sheet'); q.c.fillRect(0, 0, 512, 512); folds(q, [[-20, 60, 540, 130, 40, 40], [80, -20, 60, 300, 20, 30], [420, -20, 460, 300, -20, 30]], 'rgba(190,110,20,0.12)', 'rgba(190,110,20,0.25)'); });
const dusk = (p: Pen) => p.kept('dusk', (q) => { q.c.fillStyle = q.of('storm'); q.c.fillRect(0, 0, 512, 512); folds(q, [[-20, 150, 540, 240, -30, 60], [-20, 250, 540, 210, 30, 40]], 'rgba(20,16,60,0.2)', 'rgba(20,16,60,0.4)'); });

/** The sea from the waterline. `t` is its time in beats, `wild` how high it goes. */
function rows(t: number, wild: number, dark = false): Swell[] {
  return [{ y: 296, w: 84, t: t * 0.6 + 4, amp: 5 * wild, cloth: dark ? 'far2' : 'far', drift: t * 4, line: 3.6 }, { y: 332, w: 122, t: t * 0.65 + 2, amp: 9 * wild, cloth: dark ? 'pin2' : 'pin', drift: -t * 7, line: 4.6 }, { y: 424, w: 196, t: t * 0.7, amp: 14 * wild, cloth: dark ? 'shirt2' : 'shirt', drift: t * 11, line: 6 }];
}
interface Arm { x: number; from: number; to: number; s?: number; y?: number; flip?: number }
/** Cuffs of the waves: up at `from`, down again at `to`, and all of them in time. */
function arms(p: Pen, b: number, list: readonly Arm[], y = 0) {
  for (const a of list) { const up = snap(b, a.from, a.from + 0.45) * (1 - soft(b, a.to, a.to + 0.28)); if (up > 0.01) cuff(p, a.x, (a.y ?? 414) + y + 6 * sin(b * 2 + a.x), up, sin((b - a.from) * PI * 2) * 0.52 * min(1, up), a.s ?? 1.25, 'pin', a.flip ?? 1); }
}
/** Boat and crew: he stands in the middle of the cap, the mast behind him. */
interface Crew { me: Sock; x: number; y: number; tilt: number; wind: number; flap: number; s?: number; /** What lies in front of him. It gets the end of his toe. */ more?: (toe: [number, number]) => void; under?: () => void; bare?: boolean; gone?: number }
function boat(p: Pen, o: Crew) {
  cap(p, o.x, o.y, o.tilt, o.s ?? 0.9, () => { sail(p, -34, 4, 268, o.wind, o.flap, 0.96, o.bare, o.gone); o.under?.(); const { toe } = sock(p, o.me, undefined, 7); o.more?.(toe); });
}
const ME: Sock = { ...SOCK_AT_REST, x: 26, y: 6, s: 1.06, leg: 0.96 };
/** Toe up and down: he has nothing else to wave with. */
const nods = (b: number, from: number, to: number, hz = 1) => (b > from && b < to ? 0.36 - 0.42 * cos((b - from) * PI * 2 * hz) : 0);

/** Off he goes. The waves are shirts, so they wave. He has manners. */
export function waves(p: Pen, b: number) {
  p.put(dawn(p));
  button(p, 398, 150, 40, '#ffb52e', b * 0.05, { thread: '#e0661e', ink: 6 }); cloud(p, 96 + b * 3, 176, 0.8);
  const S = rows(b, 1), x = 246, y = S[1].y + 22 + swell(S[1], x) * 0.9 + sway(b, 0.34, 20, 0.9, 1.3), tilt = 0.05 * sin(b * 1.3) + sway(b, 0.34, 0.07, 0.8, 1);
  shirts(p, S[0]); shirts(p, S[1]);
  const drop = 1 - min(1, max(0, (b + 0.55) / 0.89)), o = act<Sock>(b, { ...ME, leg: 1.3, fat: 0.88, nod: 0.5, gape: 0.8 }, [[0.34, { leg: 0.58, fat: 1.28, nod: -0.25, gape: 0 }, 0.12, 'rise'], [0.52, { leg: 1.12, fat: 0.95, nod: 0.3 }, 0.3, 'snap'], [0.9, { leg: 0.96, fat: 1, nod: 0.16, lean: -0.1, curl: 0.22 }, 0.4], ...K5]);
  o.y -= drop * 300 / 0.9; o.nod += nods(b, 2.75, 3.7) + nods(b, 4.55, 5.35) + nods(b, 6.0, 6.6, 1.6) + nods(b, 7.15, 8.6, 1.6); faced(o); o.ex = sway(b, 0.34, 9, 1.3, 1);
  arms(p, b, [{ x: 88, from: 1.7, to: 3.7, s: 1.25 }, { x: 424, from: 3.5, to: 5.3, s: 1.25, flip: -1 }], -8);
  boat(p, { me: o, x, y, tilt, wind: 0.9 + 0.1 * sin(b * 2.2), flap: sin(b * 5) });
  arms(p, b, [{ x: 112, from: 5.25, to: 8.9, s: 1.1, y: 440 }, { x: 46, from: 5.4, to: 8.9, s: 1.0, y: 410 }, { x: 414, from: 6.45, to: 9, s: 1.1, y: 436, flip: -1 }, { x: 470, from: 6.6, to: 9, s: 1.0, y: 408, flip: -1 }]);
  shirts(p, S[2]);
}
const K5: Key<Sock>[] = [[2.3, { dir: -1, leg: 1.14, lean: -0.06 }, 0.22, 'even'], [2.55, { leg: 0.96, curl: 0.3 }, 0.25], [4.05, { dir: 1, leg: 1.12 }, 0.2, 'even'], [4.3, { leg: 0.96 }, 0.25], [5.6, { dir: -1, leg: 1.1 }, 0.16, 'even'], [5.8, { leg: 0.96 }, 0.2], [6.8, { dir: 1, leg: 1.1 }, 0.16, 'even'], [7.0, { leg: 0.96 }, 0.2]];

/** Every single one of them. And among all the blue ones something with red stripes. */
export function manners(p: Pen, b: number) {
  const { c } = p, z = 1.3;
  p.put(dawn(p));
  c.save(); c.translate(256, 330); c.scale(z, z); c.translate(-256, -318);
  button(p, 420, 168, 34, '#ffb52e', 0.4 + b * 0.05, { thread: '#e0661e', ink: 5.5 });
  const S = rows(b + 8, 1), x = 246, y = S[1].y + 22 + swell(S[1], x) * 0.9, stop = max(soft(b, 6.55, 6.62), soft(b, 2.9, 3.1) * (1 - soft(b, 5.0, 5.3))), pats = [5.98, 6.42], pat = pats.reduce((o, t) => o + (b >= t ? Math.exp(-(b - t) * 6) : 0), 0);
  shirts(p, S[0]); shirts(p, S[1]);
  // They wave until they see something. Then they duck, one after the other.
  const duck = (x0: number) => 6.8 + ((x0 * 7) % 5) * 0.045, L = (x0: number, on: number, s = 1, y0 = 0): void => { const gone = duck(x0), u = snap(b, on, on + 0.4) * (1 + 0.12 * soft(b, gone - 0.14, gone) - 1.12 * soft(b, gone, gone + 0.34)); if (u > 0.01) cuff(p, x0, 408 + y0 + 5 * sin(b * 2 + x0), u, sin(b * PI * 2 + (x0 > 256 ? PI : 0)) * 0.55 * (1 - stop), s, 'pin', x0 > 256 ? -1 : 1); };
  L(96, -1); L(446, -1, 0.95, -8); L(62, 1.4, 0.9, -14);
  // He greets left and right. Something red and white: he makes the sign that only one can answer. It is a sleeve. It is a kind one.
  const o = act<Sock>(b, { ...ME, curl: 0.3 }, [[0.45, { dir: -1, leg: 1.08 }, 0.12, 'even'], [1.45, { dir: 1, leg: 1.08 }, 0.12, 'even'], [2.05, { dir: -1 }, 0.12, 'even'], [2.72, { dir: 1, leg: 0.86, nod: 0.02, curl: 0.05 }, 0.2, 'rise'], [2.95, { leg: 1.34, fat: 0.9, nod: 0.14, foot: 1.04 }, 0.18, 'snap'], [3.5, { ...HEART, shut: -1, leg: 1.12, fat: 1, lean: 0.3 }, 0.28, 'snap'], [4.86, { shut: 0, leg: 1.18, lean: 0.12 }, 0.12], [5.2, { nod: -0.72, curl: -0.3, foot: 1, leg: 0.84, lean: -0.05, bow: 0.18 }, 0.42, 'soft'], [5.8, { face: 1, nod: 0, curl: 0, bow: 0.04, leg: 0.84 }, 0.1, 'even'], [7.35, { face: 0, nod: 0.95, leg: 1.1, curl: 0.3 }, 0.25]]);
  if (b < 2.7) { const at = [-0.5, 0.45, 1.45, 2.05].filter((t) => t <= b).pop()!; o.nod += 0.36 - 0.42 * cos((b - at) * PI * 2 * 1.5); }
  faced(o); o.ex = sway(b, 2.95, 8, 1.4, 1) + sway(b, 5.2, 8, 1.1, 1.1); if (b > 5.8 && b < 7.2) { o.leg -= 0.13 * min(1, pat); o.fat += 0.08 * min(1, pat); if (pats.some((t) => b >= t && b < t + 0.16)) o.shut = 1; }
  const gust = b > 7.42 ? seg(b, 7.42, 8.2) : 0;
  boat(p, { me: o, x, y: y + 5 * pat, tilt: 0.05 * sin(b * 1.3 + 2) + 0.05 * soft(b, 3.4, 3.8) * (1 - soft(b, 5.1, 5.5)), wind: 1 - 0.8 * soft(b, 6.9, 7.3) - 0.85 * soft(b, 2.95, 3.5) * (1 - soft(b, 5.1, 5.6)), flap: sin(b * 5), gone: gust, more: () => missing(p, o, o.x + 46, soft(b, 3.72, 4.1) * (1 - soft(b, 4.66, 4.86))) });
  L(112, 0.9, 1.1, 26);
  if (b > 2.35) {
    // First only its elbow, which bobs on the water as the other one did. Then the rest of it.
    const bob = 7 * sin(b * PI * 1.5), q = act(b, { sx: 350, sy: 470, ex: 384, ey: 490, wx: 436, wy: 500 }, [[2.3, { ey: 292, wx: 442, wy: 430 }, 0.5, 'soft'], [4.42, { ey: 326 }, 0.14, 'rise'], [4.56, { sx: 372, ex: 420, ey: 300, wx: 446, wy: 300 }, 0.16, 'even'], [4.72, { sx: 384, ex: 390, ey: 316, wx: 392, wy: 226 }, 0.3, 'snap'], [5.62, { sx: 396, ex: 386, ey: 256, wx: 308, wy: 206 }, 0.36, 'soft'], [6.86, { ey: 520, wy: 520, wx: 400 }, 0.36, 'soft']]), wave = soft(b, 4.8, 5.0) * (1 - soft(b, 5.45, 5.65)) * sin(b * PI * 3.4) * 30, k = 26 * pats.reduce((o, t) => max(o, b < t ? soft(b, t - 0.13, t) : 1 - soft(b, t, t + 0.2)), 0);
    sleeve(p, [q.sx, q.sy], [q.ex + wave * 0.2, q.ey + (b < 4.5 ? bob : 0)], [q.wx + wave, q.wy + Math.abs(wave) * 0.25 + k], 45);
  }
  shirts(p, S[2]);
  c.restore();
  if (b > 7.0) p.veil(`rgba(52,40,120,${0.42 * soft(b, 7.0, 7.7)})`, 'multiply');
}

/** The sky is an umbrella. It opens, and somebody pulls a zipper across it. */
const BOLT1 = [[92, 62], [168, 96], [132, 136], [214, 214]], BOLT2 = [[424, 58], [338, 100], [382, 132], [300, 218]];
const flash = (b: number, at: number) => (b < at ? 0 : max(0, 1 - (b - at) / 0.42));
export function umbrellas(p: Pen, b: number) {
  p.put(dusk(p));
  const open = b < 0.3 ? 0 : leap(b, 0.3, 1.05), S = rows(b + 16, 1.25, true), x = 246, y = S[1].y + 22 + swell(S[1], x) * 0.9, light = max(flash(b, 2.95), flash(b, 5.85)), t = b * 1.1;
  if (open > 0) p.cord([[256, 40], [256, 330]], 7, '#8d88b8', 4, 0.3); if (b > 1.4) sky(p, t); else { const w = lerp(92, 330, open), h = lerp(136, 236, open); umbrella(p, lerp(222, 256, open), lerp(84, -14, open), w, h, open < 1 ? 1.6 * open : 0.6 * sin(t * 3)); }
  if (b > 1.75) zipper(p, BOLT1, soft(b, 2.0, 2.92), 15, light); if (b > 4.65) zipper(p, BOLT2, soft(b, 4.9, 5.8), 15, light);
  shirts(p, S[0]); shirts(p, S[1]);
  // Up, down, up again.
  const o = act<Sock>(b, { ...ME, nod: 0.95, curl: 0.3, leg: 1.1 }, [[1.0, { nod: 0.75, leg: 1 }, 0.3], [2.1, { nod: 0.6, dir: -1 }, 0.2, 'even'], [2.95, { leg: 1.4, fat: 0.86, nod: 0.9, dir: 1 }, 0.1, 'even'], [3.15, { y: 62, leg: 0.5, fat: 1.06, nod: 0.05, curl: 0, foot: 0.6 }, 0.22, 'rise'], [4.1, { y: 40, leg: 0.6, face: 1 }, 0.35, 'soft'], [4.95, { face: 0, nod: 0.5, y: 34, foot: 1 }, 0.2], [5.85, { y: 66, leg: 0.34, nod: 0, foot: 0.55 }, 0.12, 'even'], [6.5, { y: 36, leg: 0.72, nod: 0.12, foot: 1 }, 0.4, 'soft'], [7.02, { leg: 0.5, fat: 1.16, nod: -0.3 }, 0.08, 'even'], [7.2, { leg: 0.95, fat: 1, nod: 0.8, y: 30, curl: 0.2 }, 0.25], [7.62, { leg: 0.7, nod: -0.1 }, 0.08, 'even'], [7.75, { leg: 0.9, nod: 0.6 }, 0.2]]);
  faced(o); o.ex = sway(b, 2.95, 9, 1.4, 1) + sway(b, 7.05, 9, 1.4, 1); if (b > 3.3 && b < 4.9) o.x += sin(b * 40) * 1.6;
  boat(p, { me: o, x, y, tilt: 0.08 * sin(b * 1.7), wind: 0, flap: 0, bare: true });
  // The first one hits him on the head. He looks up, and that is where the others are.
  for (const [i, at] of [7.05, 7.66, 7.9].entries()) { const k = b - at; if (k < -0.6 || k > 1.2) continue; const hit = i < 2, x0 = [262, 268, 330][i], y1 = [296, 268, 360][i], yy = k < 0 ? y1 + k * 640 : y1 - (hit ? 330 * k - 520 * k * k : 0), xx = k < 0 ? x0 : x0 + [-150, 130, 0][i] * k; button(p, xx, yy, 14, ['#4fd1a5', '#ffd23f', '#ff8fb1'][i], b * 9, { ink: 3 }); }
  shirts(p, S[2]);
  if (light > 0) p.veil(`rgba(255,250,214,${0.72 * light * light})`);
}
const COLORS = ['#ff5a4e', '#ffd23f', '#4fd1a5', '#ff8fb1', '#fff4d6', '#ff9f3a', '#9ad7ff', '#c79bff'];

/** Rain, and what comes of it. */
const HEAP = Array.from({ length: 34 }, (_, i) => ({ x: -92 + rnd(i * 3 + 5) * 184, y: rnd(i * 3 + 6), r: 11 + rnd(i * 3 + 7) * 5, c: COLORS[i % COLORS.length], a: rnd(i) * 6 })).sort((a, b) => b.y - a.y);
export function rain(p: Pen, b: number) {
  p.put(dusk(p));
  const S = rows(b + 24, 1.3, true), x = 246, sink = 15 * max(0, b) + 62 * soft(b, 4.2, 6.4) + 190 * soft(b, 5.9, 7.8), y = S[1].y + 22 + swell(S[1], x) * 0.7 + sink, light = flash(b, 3.4);
  p.cord([[256, 40], [256, 330]], 7, '#8d88b8', 4, 0.3); sky(p, b * 1.7);
  zipper(p, BOLT1, 1, 15, light); zipper(p, BOLT2, 1, 15, light);
  shirts(p, S[0]);
  const drops = (n: number, seed: number, r: number, speed: number, low: number, clear = 0) => { for (let i = 0; i < n; i++) { const w = seed + i * 7, far = low + 120, yy = (((rnd(w) * far + (b + 1) * speed * (0.85 + rnd(w + 1) * 0.3)) % far) + far) % far - 60, xx = rnd(w + 2 + floor(((b + 1) * speed * (0.85 + rnd(w + 1) * 0.3) + rnd(w) * far) / far) * 31) * 540 - 14 + yy * 0.08; if (yy > low || (clear && yy > 90 && Math.abs(xx - 268) < clear)) continue; p.rush([[xx - 3, yy - r - 26], [xx - 1, yy - r - 5]], 3, 'rgba(255,255,255,0.8)', 7, 6); button(p, xx, yy, r, COLORS[(i * 5 + seed) % COLORS.length], b * 5 + i, { ink: r * 0.22 }); } };
  drops(16, 11, 7.5, 330, 300, b < 4.3 ? 60 : 0);
  shirts(p, S[1]);
  // He bails them out as fast as he can: down, a toe full of buttons, and out. They come in a little faster.
  const o = act<Sock>(b, { ...ME, y: 30, nod: 0.6, curl: 0.2, leg: 0.9 }, [...SHOVEL, [4.3, { face: 1, nod: 0, leg: 0.96, dir: 1, y: 16, curl: 0 }, 0.2, 'even'], [5.15, { face: 0, leg: 0.6, fat: 1.2, nod: -0.4 }, 0.25], [5.42, { leg: 1.45, fat: 0.85, nod: 0.7, gape: 0.8, y: -150, x: -16 }, 0.35, 'rise'], [5.8, { leg: 0.66, fat: 1.15, gape: 0, y: -262, x: -30, nod: -0.3 }, 0.3, 'fall'], [6.08, { leg: 0.96, fat: 1, nod: -0.7 }, 0.25], [6.55, { face: 1, nod: 0 }, 0.16, 'even']]);
  faced(o); o.shut = b > 6.95 && b < 7.08 ? 1 : 0; o.ex = sway(b, 5.9, 8, 1.4, 1);
  const full = min(1, 0.12 + b / 5);
  boat(p, { me: o, x, y, tilt: 0.05 * sin(b * 2.3) - 0.02 * b, wind: 0, flap: 0, bare: true, more: (toe) => { const s = SCOOPS.find((q) => b >= q[0] + 0.12 && b < q[1] + 0.02); if (s) for (let j = 0; j < 5; j++) button(p, toe[0] + (j - 2) * 11 - o.dir * 14, toe[1] - 9 - (j % 2) * 9, 11, COLORS[(s[2] * 3 + j) % COLORS.length], j, { ink: 2.8 }); for (const [i, q] of HEAP.entries()) if (i / HEAP.length < full) button(p, q.x * (0.86 + 0.14 * full), 12 - (1 - q.y) * 46 * full, q.r, q.c, q.a, { ink: 2.8 }); } });
  for (const [, at, i] of SCOOPS) for (let j = 0; j < 5; j++) { const k = b - at - 0.05 - j * 0.02; if (k < 0 || k > 1.25) continue; const d = i % 2 ? -1 : 1; button(p, x + 20 + d * (54 + k * (150 + j * 46)), y - 104 - (j % 2) * 10 - (330 - j * 24) * k + 400 * k * k, 12, COLORS[(i * 3 + j) % COLORS.length], j + k * 12, { ink: 3 }); }
  shirts(p, { ...S[2], y: S[2].y });
  drops(15, 40, 13, 520, 540, b < 4.3 ? 118 : 0);
  if (b > 7.1) for (let i = 0; i < 5; i++) { const k = (b - 7.15 - i * 0.12) * 1.4; if (k > 0 && k < 1) { const { c } = p; p.oval(236 + i * 13, 384 - k * 26, 5 + i % 3 * 3, 5 + i % 3 * 3); c.fillStyle = 'rgba(220,240,255,0.55)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.stroke(); } }
  if (light > 0) p.veil(`rgba(255,250,214,${0.6 * light * light})`);
}
/** Down at the first beat, out at the second. */
const SCOOPS: readonly (readonly [number, number, number])[] = [[0.42, 0.98, 0], [1.3, 1.84, 1], [2.12, 2.6, 2], [2.84, 3.26, 3], [3.48, 3.84, 4]];
const SHOVEL: Key<Sock>[] = SCOOPS.flatMap(([t, out, i]): Key<Sock>[] => [[t, { nod: -0.62, curl: 0.5, lean: 0.12, bow: 0.42, dir: i % 2 ? -1 : 1, leg: 0.8 }, 0.18, 'rise'], [t + 0.24, { nod: -0.3, leg: 0.86 }, 0.2, 'soft'], [out, { nod: 1.0, curl: 0.2, lean: -0.16, bow: -0.15, leg: 1.18 }, 0.14, 'snap']]);
