import { act, button, cos, EASE, type Fabric, folds, INK, leap, lerp, max, min, type Pen, PI, type Q, rnd, seg, sin, snap, soft, sway } from './cloth';
import { faced, look, type Sock, sock, SOCK_AT_REST } from './cast';
import { thread } from './props';

/** Turns 9 to 11: under the shirts. Mittens swim in pairs, and something in long johns comes by. */
const abyss = (p: Pen) => p.kept('abyss', (q) => {
  const { c } = q; c.fillStyle = q.of('deep'); c.fillRect(0, 0, 512, 512);
  q.piece([[-30, 330], [90, 292], [220, 338], [350, 300], [560, 342], [560, 560, 1], [-30, 560, 1]], q.of('deep2'), 4, 'rgba(120,220,220,0.28)');
  q.piece([[-30, -30, 1], [560, -30, 1], [560, 96], [420, 128], [300, 88], [170, 130], [60, 92], [-30, 118]], q.of('deep3'), 4, 'rgba(190,255,240,0.35)');
  folds(q, [[120, 100, 40, 330, 20, 40], [330, 96, 250, 320, 30, 46], [470, 110, 430, 330, 16, 34]], 'rgba(180,255,240,0.12)', 'rgba(180,255,240,0.16)', 'rgba(180,255,240,0.07)');
});
/** Air, as far as there is any in a washtub: small pearl buttons that rise. */
function pearls(p: Pen, b: number, seed: number, n = 7) { for (let i = 0; i < n; i++) { const k = (rnd(seed + i * 3) + b * (0.05 + rnd(seed + i * 3 + 1) * 0.05)) % 1, x = 40 + rnd(seed + i * 3 + 2) * 432 + 9 * sin(b * 2 + i), r = 4.5 + rnd(seed + i) * 5; button(p, x, 540 - k * 580, r, 'rgba(226,250,250,0.92)', i, { ink: 2.2, holes: 2 }); } }

/** A mitten that swims: cuff behind, thumb for a fin. `beat` moves it. Its nose is at x, y + 0. */
function mitten(p: Pen, x: number, y: number, s: number, turn: number, beat: number, cloth: Fabric, trim: Fabric, dir = 1, flip = 1) {
  const { c } = p, w = sin(beat) * 0.5, tail = sin(beat - 1.2) * 13, up = sin(beat - 0.5) * 6;
  p.at(x, y, turn, dir * s, s * flip, () => {
    // Thumb.
    p.at(-60, 14, -0.72 + w * 0.8, 1, 1, () => { p.piece([[-19, -10, 1], [-21, 30], [-17, 60], [0, 73], [17, 60], [21, 30], [19, -10, 1]], p.of(cloth), 6.5); });
    p.piece([[-100, -26 + tail, 1], [-64, -37 + up * 0.6], [-18, -39], [26, -26], [40, -2], [28, 20], [-14, 31], [-64, 31 + up * 0.6], [-100, 26 + tail, 1]], p.of(cloth), 6.5);
    p.piece([[-96, -31 + tail, 1], [-96, 31 + tail, 1], [-128, 28 + tail * 1.7, 1], [-130, -28 + tail * 1.7, 1]], p.of(trim), 6);
    c.strokeStyle = 'rgba(29,23,51,0.4)'; c.lineWidth = 2.4; c.beginPath(); for (const v of [-13, 0, 13]) { c.moveTo(-95, v + tail); c.lineTo(-120, v + tail * 1.7); } c.stroke();
    look(p, 10, -11, 8, 0, '#2b2350', 0.3, [-0.42 * dir, -0.45]);
  });
  return [x - dir * s * 122 * cos(turn), y - s * 122 * sin(turn) * dir + tail * s * 1.6];
}
/** Two of them, and the string that children's mittens hang on. */
function couple(p: Pen, x: number, y: number, s: number, b: number, cloth: Fabric, trim: Fabric, dir: number, speed: number) {
  const beat = b * PI * speed, dx = 62 * s, dy = 64 * s, bob = 6 * sin(b * 1.7);
  const [ax, ay] = mitten(p, x - dir * dx, y - dy + bob, s * 0.94, dir * 0.05 * sin(b), beat - 0.7, cloth, trim, dir);
  thread(p, ax, ay, x - dir * (dx + 150 * s), y + 4, -26 * s, 5 * s + 1.5, '#fff0c0');
  const [ex, ey] = [x + dir * 6 - dir * s * 122, y + dy * 0.62 + bob * 0.6 + sin(beat - 1.2) * 20 * s];
  thread(p, x - dir * (dx + 150 * s), y + 4, ex, ey, 26 * s, 5 * s + 1.5, '#fff0c0');
  mitten(p, x + dir * 6, y + dy * 0.62 + bob * 0.6, s, -dir * 0.04, beat, cloth, trim, dir);
}
/** He floats: cuff open like a bell. */
const drift = (b: number): Partial<Sock> => ({ gape: 0.75 + 0.2 * sin(b * 2), bow: 0.06 + 0.08 * sin(b * 1.1), lean: -0.12 + 0.1 * sin(b * 1.1 - 1.2) });

/** Everybody down here has somebody. */
export function mittens(p: Pen, b: number) {
  p.put(abyss(p)); pearls(p, b, 3);
  couple(p, 700 - b * 50, 96 + 8 * sin(b), 0.36, b + 1, 'violet', 'yellow', -1, 1.1);
  const down = lerp(-40, 0, soft(b, -0.4, 2.4)), o: Sock = { ...SOCK_AT_REST, s: 1.04, x: 226, y: 418 + down * 1.6 + 6 * sin(b * 1.3), ...drift(b) };
  const q = act<Sock>(b, { ...o, nod: 0.85, curl: 0.3, turn: 0.16 }, [[1.0, { nod: 0.1, turn: 0 }, 0.8, 'soft'], [2.0, { dir: -1, nod: -0.05 }, 0.2, 'even'], [5.55, { dir: 1, nod: -0.3 }, 0.4, 'soft']]);
  // The big pair crosses from the left, and his head goes with them. Then two small ones, in a hurry.
  const x1 = -150 + (b - 1.6) * 196, y1 = 128 + 10 * sin(b * 1.4), x2 = -90 + (b - 4.3) * 262, y2 = 440 + 8 * sin(b * 3);
  const over = (x: number, wide: number) => max(-1, min(1, (x - q.x) / wide));
  if (b > 2.2 && b < 4.7) { q.dir = over(x1, 16); q.nod = 0.5 + 0.5 * max(0, 1 - Math.abs(x1 - q.x) / 190); q.curl = 0.25; }
  if (b >= 4.7 && b < 5.6) { q.dir = b < 4.83 ? 0 : over(x2, 22); q.nod = x2 < q.x - 60 ? -0.35 : -0.75; q.curl = -0.2; }
  if (b >= 5.6) { const k = act(b, { dir: 1, nod: q.nod, face: 0, lean: q.lean, bow: q.bow, shut: 0, curl: q.curl, foot: 1 }, [[5.7, { nod: 0.05, curl: 0.2, lean: 0.12, foot: 1.12 }, 0.4], [6.75, { foot: 1, lean: 0 }, 0.4, 'soft'], [7.0, { nod: -0.95, bow: 0.34, curl: -0.4, shut: 0.45 }, 0.6, 'soft']]); Object.assign(q, k); }
  faced(q); q.ex = 3 * sin(b * 2.2); q.ey = -2 + 2 * cos(b * 1.7);
  couple(p, x1, y1, 0.98, b, 'orange', 'yellow', 1, 0.8);
  // The place beside him, as wide as a sock.
  sock(p, q, undefined, 7);
  if (b > 3.9) couple(p, x2, y2, 0.5, b * 2, 'pink', 'green', 1, 1.2);
  // Something large passes far below.
  if (b > 6.6) { const k = soft(b, 6.6, 8.5); p.c.fillStyle = `rgba(6,30,52,${0.4 * k})`; p.oval(lerp(620, 330, k), 500, 250, 74, -0.06); p.c.fill(); }
}

/** Long johns the size of a whale, seen whole: neck to the left, legs for a tail. `t` moves them. */
function whale(p: Pen, x: number, y: number, s: number, t: number) {
  const { c } = p;
  p.at(x, y, 0.03 * sin(t * 0.7), s, s, () => {
    const w1 = sin(t) * 24, w2 = sin(t - 0.9) * 40, w = p.of('whale'), line = min(9, 5.6 / s + 1.5);
    // Far leg, near leg: the flukes.
    for (const [d, k] of [[-1, 0.8], [1, 1]] as const) { const a = w1 * k + d * 14, e = w2 * k + d * 32; p.piece([[196, -34 + d * 8, 1], [262, -30 + a], [330, -26 + e], [392, -30 + e * 1.15, 1], [394, 28 + e * 1.15, 1], [330, 30 + e], [262, 34 + a], [196, 40 + d * 8, 1]], w, line); p.piece([[386, -34 + e * 1.15, 1], [386, 32 + e * 1.15, 1], [418, 30 + e * 1.22, 1], [418, -32 + e * 1.22, 1]], p.of('orange'), line); }
    // Trunk: a chest that swallows, a seat at the end.
    p.piece([[-262, -34, 1], [-206, -82], [-96, -112], [40, -108], [160, -82], [232, -40], [236, 34], [168, 84], [40, 114], [-100, 116], [-206, 86], [-262, 40, 1]], w, line);
    // Sleeves for fins.
    p.at(-118, 70, 0.5 + 0.22 * sin(t * 0.9), 1, 1, () => { p.piece([[-30, -14, 1], [-22, 60], [-6, 118, 1], [36, 112, 1], [34, 50], [30, -14, 1]], w, line); p.piece([[-12, 112, 1], [40, 104, 1], [46, 130, 1], [-6, 140, 1]], p.of('orange'), line); });
    // Neck, and the buttons down the front, which is below.
    p.piece([[-258, -44, 1], [-258, 48, 1], [-286, 42, 1], [-286, -36, 1]], p.of('orange'), line);
    c.strokeStyle = 'rgba(120,70,20,0.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-256, 24); c.bezierCurveTo(-150, 88, -40, 96, 76, 88); c.stroke();
    for (const [a, v] of [[-214, 44], [-150, 66], [-78, 79], [0, 84], [66, 84]]) button(p, a, v, 13, '#fff7e2', 0.4, { ink: 4, thread: '#c0622a' });
    folds(p, [[-180, -84, 30, -96, 30, 40], [90, -84, 210, -20, 24, 40]], 'rgba(150,80,10,0.14)', 'rgba(150,80,10,0.3)');
    // Mended: a patch on the hip, and the side of the flap with its button.
    p.at(70, 16, 0.14, 1, 1, () => p.piece([[-29, -25, 1], [28, -27, 1], [30, 24, 1], [-27, 27, 1]], p.of('plaid'), 5, 'rgba(255,250,235,0.95)'));
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(160, -56); c.quadraticCurveTo(150, 0, 166, 62); c.lineTo(214, 40); c.moveTo(160, -56); c.lineTo(218, -48); c.stroke(); c.strokeStyle = 'rgba(120,70,20,0.75)'; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(170, -46); c.quadraticCurveTo(160, 0, 175, 50); c.stroke(); c.setLineDash([]); button(p, 172, -58, 13, '#fff7e2', 0.4, { ink: 4, thread: '#c0622a' });
  });
}
/** The other end of it: a seat with a flap, held by two buttons. `l` and `r` undo them, `fall` drops the flap. */
export interface Flap { x: number; y: number; s: number; l: number; r: number; fall: number; t: number; blink?: number; lookX?: number }
function seat(p: Pen, o: Flap) {
  const { c } = p;
  p.at(o.x, o.y, 0.02 * sin(o.t), o.s, o.s, () => {
    const w = p.of('whale');
    // Legs go away to the lower corners.
    for (const d of [-1, 1]) p.piece([[d * 26, 130, 1], [d * 52, 210], [d * 118, 330, 1], [d * 236, 300, 1], [d * 226, 190], [d * 214, 90, 1]], w, 7);
    p.piece([[-236, 60], [-222, -90], [-140, -196], [0, -220], [140, -196], [222, -90], [236, 60], [214, 156], [110, 196], [0, 176], [-110, 196], [-214, 156]], w, 7.5);
    c.strokeStyle = 'rgba(120,70,20,0.5)'; c.lineWidth = 4; c.setLineDash([11, 8]); c.beginPath(); c.moveTo(0, -212); c.lineTo(0, -104); c.stroke(); c.setLineDash([]);
    folds(p, [[-190, -70, -128, 150, -20, 34], [190, -70, 128, 150, 20, 34]], 'rgba(150,80,10,0.13)', 'rgba(150,80,10,0.28)');
    // What is behind the flap: nothing, and a lot of it.
    if (o.fall > 0.01) { p.piece([[-122, -84, 1], [122, -84, 1], [114, 92, 1], [-114, 92, 1]], '#1a1024', 8); c.save(); c.beginPath(); c.rect(-116, -78, 232, 166); c.clip(); c.fillStyle = '#3a1c36'; p.oval(0, 100, 150, 70); c.fill(); c.restore(); }
    const f = o.fall, top = lerp(-88, 96, f), h = lerp(182, 128, f), g = 1 - 1.9 * f, y0 = f < 0.5 ? top : 92, bend = 14 * sin(f * PI);
    // The flap hangs from its lower edge.
    p.piece(f < 0.5 ? [[-126, y0 + (o.l > 0.5 ? 20 * o.l : 0), 1], [0, y0 - 4 + 10 * (o.l + o.r)], [126, y0 + (o.r > 0.5 ? 20 * o.r : 0), 1], [120, 96, 1], [-120, 96, 1]] : [[-120, 92, 1], [120, 92, 1], [128 + bend, 92 + h * -g * 1.1, 1], [0, 98 + h * -g * 1.1], [-128 - bend, 92 + h * -g * 1.1, 1]], w, 7.5, 'rgba(120,70,20,0.55)');
    for (const [d, k] of [[-1, o.l], [1, o.r]] as const) {
      const x = d * 86, y = -104, X = x + (o.lookX ?? 0);
      if (k > 0.02 && f < 0.5) { c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 15, y0 + 40); c.lineTo(x + 15, y0 + 40); c.stroke(); }
      button(p, X, y, 33, '#fffdf4', d * 0.4, { ink: 6.5, thread: '#5b3a22', flat: 1 - (o.blink ?? 0) * 0.86 });
    }
  });
}

/** It takes a while until it has passed. */
export function passing(p: Pen, b: number) {
  p.put(abyss(p)); pearls(p, b, 40);
  // From far away and all of it, to so near that there are only buttons, buttons, buttons and the seat. It is past him. It stops. It backs up.
  const near = soft(b, 2.5, 5.4), s = lerp(lerp(0.4, 0.5, soft(b, -0.4, 2.6)), 2.05, near * near * (1.6 - 0.6 * near)), front = lerp(lerp(330, 128, soft(b, -0.4, 2.7)), -950, soft(b, 2.6, 5.7)) + 74 * [5.98, 6.52, 7.06].reduce((o, t) => o + EASE.leap(seg(b, t, t + 0.5)), 0);
  whale(p, front + 286 * s, lerp(178, 206, near), s, b * 1.5);
  const base: Sock = { ...SOCK_AT_REST, s: 0.92, x: 196, y: 446 + 5 * sin(b * 1.3), ...drift(b), dir: 1, nod: -0.95, bow: 0.34, curl: -0.4, shut: 0.45 };
  const o = act<Sock>(b, base, [[0.75, { nod: 0.45, shut: 0, bow: 0, curl: 0.2 }, 0.25], [1.5, { leg: 1.22, nod: 0.6 }, 0.2, 'snap'], [1.85, { leg: 0.94, nod: 0.7 }, 0.3], [2.9, { dir: -1, nod: 0.6 }, 0.16, 'even'], [3.5, { dir: 1, nod: 1.05, leg: 0.85, curl: 0.3 }, 0.3, 'even'], [4.95, { dir: -1, nod: 0.62, leg: 0.9 }, 0.2, 'even'], [5.45, { nod: 0.12, leg: 1.0, curl: 0.1 }, 0.35, 'soft'], [6.04, { leg: 0.86, nod: 0.3, wide: 0.7 }, 0.12, 'snap'], [6.5, { face: 1, nod: 0, curl: 0, wide: 0 }, 0.14, 'even'], [7.12, { face: 0, dir: 1, nod: 0.62, leg: 0.8, curl: 0.2 }, 0.14, 'even']]);
  faced(o); o.shut = b > 6.8 && b < 6.93 ? 1 : o.shut; o.ex = sway(b, 1.5, 7, 1.3, 1); sock(p, o, undefined, 7.2);
}

/** Two buttons look at him. Then they come undone. */
export function swallowed(p: Pen, b: number) {
  p.put(abyss(p)); pearls(p, b, 70, 5);
  const near = lerp(0.72, 0.86, soft(b, -0.4, 1.4)), l = snap(b, 3.0, 3.18), r = snap(b, 4.0, 4.18), fall = b < 6.55 ? leap(b, 4.3, 4.85) : 1 - snap(b, 6.62, 6.95), gulp = sway(b, 6.7, 0.09, 1.3, 1.4), X = 300, Y = 236;
  p.c.save(); p.c.translate(X, Y); p.c.scale(1 + gulp, 1 - gulp); p.c.translate(-X, -Y);
  seat(p, { x: X, y: Y, s: near, l: b > 6.7 ? 1 - snap(b, 7.1, 7.3) : l, r: b > 6.7 ? 1 - snap(b, 7.5, 7.7) : r, fall, t: b * 1.4, blink: (b > 1.5 && b < 1.66) || (b > 7.8) ? 1 : 0, lookX: -10 * soft(b, 0.4, 0.9) + 10 * soft(b, 6.9, 7.2) });
  p.c.restore();
  const base: Sock = { ...SOCK_AT_REST, s: 0.98, x: 104, y: 372, ...drift(b), dir: 1, nod: 0.16 };
  const o = act<Sock>(b, base, [[0.7, { nod: 0.34, curl: 0.2 }, 0.3], [1.9, { face: 1, nod: 0 }, 0.2, 'even'], [2.6, { face: 0, nod: 0.3 }, 0.2, 'even'], [3.02, { leg: 0.78, lean: -0.2 }, 0.14, 'rise'], [4.02, { leg: 0.7, lean: -0.32, nod: 0.45 }, 0.14, 'rise'], [4.9, { lean: 0.5, bow: 1.0, foot: 1.5, leg: 1.25, nod: 0.2, dir: 1 }, 0.35], [5.75, { face: 1, foot: 1, nod: 0, lean: 0.25, bow: 0.3, leg: 1.1 }, 0.12, 'even'], [6.15, { face: 0, lean: 1.15, bow: 1.45, leg: 1.6, fat: 0.7, foot: 1.5, nod: 0.05 }, 0.18, 'even']]);
  o.ex = sway(b, 3.02, 6, 1.4, 1) + sway(b, 4.02, 6, 1.4, 1);
  if (b > 5) { o.x += 26 * soft(b, 5.0, 5.7) + 3 * sin(b * 30) * soft(b, 4.9, 5.2); o.gape = 0.5; }
  const go = seg(b, 6.2, 6.6); if (go > 0) { o.x = lerp(o.x, X - 30, go * go); o.y = lerp(o.y, Y + 34, go); o.s *= 1 - 0.55 * go; }
  // Everything goes in, first of all the lint.
  if (b > 4.7 && b < 6.6) for (let i = 0; i < 12; i++) { const k = (rnd(i) + (b - 4.7) * 0.9) % 1, a = rnd(i + 20) * 1.8 - 0.9, d = 270 * (1 - k * k); p.rush([[X - cos(a) * d, Y + sin(a) * d], [X - cos(a) * (d - 34 - 30 * k), Y + sin(a) * (d - 34 - 30 * k)]], 4, `rgba(226,250,250,${0.9 * min(1, k * 4)})`, 12, 9); }
  if (go < 1) sock(p, o, undefined, 7);
  if (b > 7.15) for (let i = 0; i < 3; i++) { const k = (b - 7.15 - i * 0.14); if (k > 0) button(p, X - 40 + i * 34, Y + 40 - k * 170, 9 + i * 2, 'rgba(226,250,250,0.92)', i, { ink: 2.6, holes: 2 }); }
}
export type { Q };
