import { act, atan2, button, cos, folds, type Key, leap, lerp, letters, max, min, needle, peg, type Pen, PI, rnd, seg, sew, sin, snap, soft, sway } from './cloth';
import { faced, HEART, heart, missing, type Sock, sock, SOCK_AT_REST } from './cast';
import { cap, cloud, loop, rope, sail, shirts, swell, type Swell, thread } from './props';

/** Turns 1 to 4: the title, the line, the empty peg, the sea below. All of them take the beat within the turn, 0 to 8, and a little before and after. */
const TITLE = letters('THE OTHER SOCK', 256, 256, 35, 50, 11, 158, 0, 14);
export const navy = (p: Pen) => p.kept('navy', (q) => { q.c.fillStyle = q.of('navy'); q.c.fillRect(0, 0, 512, 512); folds(q, [[-20, 360, 540, 470, -46, 46], [60, -20, 200, 540, 40, 40], [470, -10, 380, 530, -34, 34]], 'rgba(6,8,40,0.22)', 'rgba(6,8,40,0.35)', 'rgba(170,190,255,0.10)'); });

/** Where a sock has to look to see x, y: which way, and how far up. */
export function toward(o: Sock, x: number, y: number): Partial<Sock> { const fx = o.x + 14 * o.s * o.dir, fy = o.y - 104 * o.s * o.leg, dir = x < o.x ? -1 : 1, a = atan2(fy - y, Math.abs(x - fx) + 26); return { dir, nod: max(-1.1, min(1.25, a)) }; }

/** A needle sews the title around the rim, and two who have nothing else to do watch it. */
export function title(p: Pen, b: number) {
  const k = seg(b, 0.2, 6.0), out = leap(b, 6.15, 7.3);
  p.put(navy(p));
  const [sx, sy] = sew(p, TITLE, k, 7.2);
  // When it is done, the needle pulls the thread straight through the middle of the picture.
  const a = -1.6 + 3.2 * k, dip = Math.abs(sin(b * PI * 4)) * 9 * (k < 1 ? 1 : 0), wx = sx - sin(a) * dip, wy = sy + cos(a) * dip, nx = lerp(wx, 610, out), ny = lerp(wy, 112, min(1, out * 1.6)), turn = lerp(a + PI * 0.78, PI, soft(out, 0, 0.5));
  const base: Sock = { ...SOCK_AT_REST, s: 1.16, leg: 1.06 };
  for (const s of [-1, 1]) {
    // First there is only the needle. Then one comes up to see what is going on, then the other. Both follow it, one a little behind. At the end they remember each other.
    const t = b - (s > 0 ? 0.16 : 0), kk = seg(t, 0.2, 6.0), aa = -1.6 + 3.2 * kk, o: Sock = { ...base, x: 256 + s * 117, y: 512 + 236 * (1 - snap(b, s < 0 ? 0.98 : 1.6, s < 0 ? 1.55 : 2.15)) }, e = leap(t, 6.15, 7.3), gaze = toward(o, lerp(256 + sin(aa) * 185, 620, e), lerp(256 - cos(aa) * 185, 112, min(1, e * 1.6)));
    Object.assign(o, gaze); o.lean = o.dir * 0.1 * (1 - Math.abs(o.nod!) * 0.5); o.bow = o.nod > 0.7 ? -0.2 : 0.06; o.shut = (b > 2.5 && b < 2.68) || (b > 4.9 && b < 5.05) ? 1 : 0;
    // The last letter is sewn right over somebody's head. He makes himself small.
    if (s > 0) { const duck = soft(b, 5.1, 5.5) * (1 - soft(b, 6.4, 6.7)); o.leg = 1.06 - 0.34 * duck; o.fat = 1 + 0.12 * duck; o.nod = lerp(o.nod!, 0.55, duck); o.lean -= 0.14 * duck; o.wide = 0.5 * duck; }
    const kiss = snap(b, 7.2, 7.56); if (b > 7.06) Object.assign(o, { dir: lerp(1, -s, seg(b, 7.06, 7.22)), nod: lerp(o.nod, 0.02, kiss), foot: lerp(0.94, 1.02, kiss), lean: lerp(-0.12, 0, kiss), bow: 0.05 });
    sock(p, faced(o), undefined, 6.5);
  }
  if (out > 0) thread(p, -20, lerp(sy, 108, min(1, out * 1.4)), nx, ny, 60 * (1 - min(1, out * 1.3)) + 6, 6); else { const [ex, ey] = [nx + cos(turn) * 132, ny + sin(turn) * 132]; loop(p, sx, sy, ex, ey, 74 + 10 * sin(b * 4)); }
  needle(p, nx, ny, turn, 150);
}

/** The line and the sky behind it. */
const LINE = 104, SPAN = 142;
const line = (b: number, gust: number, tilt = 0) => (x: number) => LINE + 10 * sin((x / 512) * PI) + sway(b, gust, 9, 1.1, 1.0) * sin((x / 512) * PI) + tilt * (x - 256) * (1 - soft(Math.abs(x - 256), 90, 250));
function sky(p: Pen, b: number, turn: number) {
  p.put(p.kept('sky', (q) => { q.c.fillStyle = q.of('sky'); q.c.fillRect(0, 0, 512, 512); folds(q, [[-20, 210, 300, 540, -50, 60], [200, -20, 540, 330, 60, 60], [330, 540, 540, 420, -20, 40]]); }));
  const t = turn * 8 + b; button(p, 404, 392, 44, '#ffc933', t * 0.05, { thread: '#e07b1e', ink: 6 });
  cloud(p, 128 + t * 2.4, 420, 1.05); cloud(p, 262 + t * 1.4, 476, 0.72);
}
/** Hangs from the peg at `x`, foot to the middle. */
const hang = (x: number, y: number, side: number, more: Partial<Sock>): Sock => ({ ...SOCK_AT_REST, x, y, s: 1.32, dir: side, turn: PI, leg: 0.98, hung: 1, bow: -0.02, ...more, ...(more.turn !== undefined ? { turn: PI + more.turn } : {}) });
/** Wind, as stitches. */
const wind = (p: Pen, b: number, at: number, y: number, long = 0.9) => { const k = seg(b, at, at + long); if (k <= 0 || k >= 1) return; const x = lerp(-240, 560, k); p.rush([[x, y], [x + 90, y - 16], [x + 190, y + 12], [x + 260, y - 4]], 5, '#ffffff', 15, 11); };

/** How far from the middle they hang when they hold on to each other. */
const NEAR = 72;
/** Two on a line, toes touching. A peg gives way, and they have their eyes shut. */
export function pair(p: Pen, b: number) {
  // Once they hold on to each other the wind rocks both as one, line and all.
  const gust = sway(b, 5.0, 0.36, 0.8, 0.9), at = line(b, 5.0, gust), air = 0.045 * sin(b * PI * 0.5) * (1 - soft(b, 3, 3.6));
  sky(p, b, 0);
  wind(p, b, 4.7, 176); wind(p, b, 4.95, 316);
  rope(p, at);
  // One nudges, the other nudges back, toe to toe. Then both draw back and there is no more room between them.
  const L = act(b, { nod: 0.02, curl: 0.05, shut: 0, turn: 0, foot: 1 }, [[0.85, { nod: 0.1, turn: 0.05, foot: 0.94 }, 0.35, 'rise'], [1.25, { foot: 1.1, curl: 0.3, turn: -0.06 }, 0.3, 'snap'], [1.75, { foot: 1, curl: 0.1, turn: 0 }, 0.4], [3.08, { nod: 0.42, turn: 0.07, foot: 0.94 }, 0.25, 'rise'], [3.4, { shut: -1, ...HEART, turn: -0.04 }, 0.3, 'snap']]);
  const R = act(b, { nod: 0.02, curl: 0.05, shut: 0, turn: 0, foot: 1 }, [[1.33, { turn: 0.08, foot: 0.92 }, 0.2, 'snap'], [1.75, { turn: 0, foot: 1 }, 0.4], [2.2, { turn: -0.05, foot: 0.94 }, 0.35, 'rise'], [2.55, { foot: 1.1, curl: 0.3, turn: 0.06, shut: -1 }, 0.3, 'snap'], [3.08, { nod: 0.42, turn: -0.07, foot: 0.94, curl: 0.1 }, 0.25, 'rise'], [3.4, { ...HEART, turn: 0.04 }, 0.3, 'snap']]);
  L.turn -= 0.08 * soft(b, 2.6, 2.72) * (1 - soft(b, 2.85, 3.1)); L.foot -= 0.07 * soft(b, 2.6, 2.72) * (1 - soft(b, 2.85, 3.1));
  // They slide together on the line. Much later one jaw of a peg gives way, then the other.
  const slip = 0.4 * snap(b, 6.1, 6.3) + 0.6 * snap(b, 7.05, 7.25), slide = (SPAN - NEAR) * snap(b, 3.34, 3.6), xl = 256 - SPAN + slide, xr = 256 + SPAN - slide;
  const l = hang(xl, at(xl) + 12, -1, { ...L, turn: L.turn + air + gust, ex: sway(b, 1.25, 5, 1.3, 1) + sway(b, 5.1, 7, 1.3, 0.9), ey: 1.5 }), r = hang(xr, at(xr) + 12 + slip * 15, 1, { ...R, turn: R.turn + air + gust + slip * 0.13 });
  if (b < 3.47) { sock(p, r); sock(p, l); } else heart(p, l, r, 256, gust);
  peg(p, xl, at(xl) + 20, air * 0.6 + gust, 0, 1.12); peg(p, xr, at(xr) + 20, gust + slip * 0.32 + sway(b, 6.1, 0.16, 2, 2) + sway(b, 7.05, 0.2, 2, 2), 0.25 * slip + (b > 7.05 ? 0.4 : 0), 1.12);
}

/** One on a line, and a peg that still swings. */
export function gone(p: Pen, b: number) {
  const at = line(b, -0.5), xl = 256 - NEAR, xr = 256 + NEAR, swing = 0.95 * Math.exp(-max(0, b) * 0.26) * cos(max(0, b) * PI);
  sky(p, b, 1);
  rope(p, at);
  // Eyes shut, still leaning on somebody. Nobody there. The peg. This way, that way. Us. Down.
  const K: Key<Sock>[] = [[0.35, { turn: -0.17 }, 0.7, 'soft'], [1.15, { shut: 0, turn: -0.12 }, 0.12], [1.75, { turn: 0.14, foot: 0.8, curl: -0.2, leg: 0.86 }, 0.3, 'snap'], [2.35, { nod: 0.62, foot: 1, leg: 0.98, turn: 0.02, curl: 0.25 }, 0.3], [4.05, { nod: 0.05, turn: 0.12, dir: 1 }, 0.25], [4.7, { dir: -1, turn: -0.05, nod: 0.1 }, 0.25], [5.3, { face: 1, turn: 0, curl: 0 }, 0.22, 'even'], [6.85, { face: 0, nod: -0.75, curl: -0.45, bow: -0.2 }, 0.4]];
  const o = act<Sock>(b, hang(xl, 0, -1, { shut: -1, ...HEART, turn: -0.04 }), K.map(([t, q, d, e]) => [t, { ...q, ...(q.turn !== undefined ? { turn: PI + q.turn } : {}) }, d, e]));
  // While the peg swings, the head goes with it.
  if (b > 2.4 && b < 4.05) o.nod += 0.16 * cos((b - 0.12) * PI);
  o.y = at(xl) + 12; faced(o); o.shut = (b > 5.9 && b < 6.05) || (b > 6.25 && b < 6.4) ? 1 : o.shut; o.ex = sway(b, 1.8, 9, 1.2, 0.8) + sway(b, 5.35, 8, 1.2, 0.9);
  sock(p, o); missing(p, { ...o, ...HEART, turn: PI - 0.04 }, 256, 1 - soft(b, 1.2, 1.8)); // half a heart, and the other half only in stitches. When he looks, the thread is pulled out
  peg(p, xl, at(xl) + 20, 0, 0, 1.12); p.at(xr, at(xr) + 2, 0, 1, 1, () => peg(p, sin(swing) * -18, 18 * cos(swing), swing, 0, 1.12));
}

/** Far below: shirts, as far as one can see, and something striped that drifts away. */
export function below(p: Pen, b: number) {
  const { c } = p, z = lerp(1, 0.47, soft(b, 0.1, 1.9)), hx = 212, t = b * 0.7 + 3, X = (x: number) => hx + (x - (256 - NEAR)) * z, Y = (y: number) => 60 + (y - 60) * lerp(1, 0.8, 1 - z);
  p.put(p.kept('dawn', (q) => { q.c.fillStyle = q.of('sheet'); q.c.fillRect(0, 0, 512, 512); folds(q, [[-20, 60, 540, 130, 40, 40], [80, -20, 60, 300, 20, 30], [420, -20, 460, 300, -20, 30]], 'rgba(190,110,20,0.12)', 'rgba(190,110,20,0.25)'); }));
  const lift = 260 * (1 - soft(b, -0.4, 1.5));
  const far: Swell = { y: 262 + lift * 0.6, w: 74, t, amp: 7, cloth: 'far', drift: b * 5, line: 3.6 }, mid: Swell = { y: 322 + lift * 0.8, w: 112, t: t + 1, amp: 11, cloth: 'pin', drift: -b * 7, line: 4.4 }, near: Swell = { y: 402 + lift, w: 178, t: t + 2, amp: 15, cloth: 'shirt', drift: b * 9, line: 5.4 };
  // The other one, on its way to the horizon.
  const ox = 320 + b * 15, os = lerp(0.42, 0.18, soft(b, 1.5, 6.4)), oy = far.y + swell(far, ox) - 2, wave = b > 2.2 && b < 5.6 ? 0.5 * sin(b * PI * 2) : 0;
  shirts(p, { ...far, y: far.y - 22, w: 58, cloth: 'far', t: t + 4, amp: 5, line: 3 });
  if (b < 6.6) sock(p, { ...SOCK_AT_REST, x: ox, y: oy + 16 + soft(b, 5.4, 6.4) * 26, s: os, dir: -1, nod: 0.25 + wave, turn: 0.12 * sin(b * 3) }, undefined, 9);
  shirts(p, far); shirts(p, mid);
  const at = (x: number) => Y(LINE) + 8 * sin((x / 512) * PI) + sway(b, 6.96, 9, 1.6, 1.2);
  const free = b > 6.45, drop = max(0, b - 6.98), fall = min(150, drop * drop * 235 + drop * 24);
  const o = act<Sock>(b, { ...hang(hx, 0, -1, {}), nod: -0.75, curl: -0.45, bow: -0.2 }, [[2.15, { nod: 0.3, curl: 0.3, foot: 1.15, bow: 0 }, 0.3, 'snap'], [3.1, { turn: PI - 0.38, foot: 1.4, nod: 0.12, leg: 1.16 }, 0.5], [4.4, { turn: PI + 0.05, foot: 1, leg: 1, nod: 1.0, curl: 0.4 }, 0.35], [5.0, { leg: 1.3, nod: -0.5, curl: -0.2 }, 0.2, 'snap'], [5.4, { leg: 0.9 }, 0.2], [5.65, { leg: 1.4 }, 0.2, 'snap'], [5.95, { leg: 0.92, nod: -0.85, curl: -0.5 }, 0.25], [6.3, { leg: 0.95, face: 1, nod: 0, curl: 0 }, 0.16, 'even'], [6.96, { face: 0, leg: 1.35, fat: 0.86, nod: 0.5, turn: PI + 0.06, gape: 0.9 }, 0.2, 'even'], [7.62, { leg: 0.5, fat: 1.2, nod: 0.9 }, 0.1, 'even']]);
  o.s = 1.32 * z; o.x = X(256 - NEAR); o.y = at(o.x) + 12 * z + fall; o.dir = -1; o.ex = sway(b, 6.3, 9, 1.2, 0.8); o.shut = b > 6.66 && b < 6.79 ? 1 : 0;
  // A cap comes by, with everything a cap needs to put to sea. He lets go when it is under him.
  const into = b > 7.3;
  if (b > 4.9) {
    const x = lerp(-40, 222, soft(b, 4.9, 7.1)), y = mid.y + swell(mid, x) - 2 + 9 * soft(b, 7.6, 7.75), M = c.getTransform();
    cap(p, x, y, 0.07 * sin(b * 2.2), 0.42, () => { sail(p, -34, 4, 268, 0.8 + 0.2 * sin(b * 2), sin(b * 5), 0.96); if (into) { const N = c.getTransform(); c.setTransform(M); sock(p, o, undefined, lerp(7, 8.5, 1 - z)); c.setTransform(N); } });
  }
  shirts(p, near);
  rope(p, at);
  if (!into) sock(p, o, undefined, lerp(7, 8.5, 1 - z));
  if (free) for (const s of [-1, 1]) if (drop > 0.05) p.rush([[o.x + s * 26 * z, o.y - 26], [o.x + s * 26 * z, o.y - 86 - drop * 30]], 4, '#ffffff', 11, 9);
  peg(p, o.x, at(o.x) + 20 * z, free ? sway(b, 6.96, 0.7, 1.2, 0.7) : 0, free ? soft(b, 6.45, 6.6) - soft(b, 7.2, 7.4) * 0.9 : (b > 5 ? 0.12 + 0.14 * max(0, sin(b * PI * 3.4)) : 0), 1.12 * z);
  { const x = X(256 + NEAR), sw = 0.2 * cos(b * PI); p.at(x, at(x), 0, 1, 1, () => peg(p, sin(sw) * -9, 9 * cos(sw), sw, 0, 1.12 * z)); }
  c.globalAlpha = 1;
}
export { rnd };
