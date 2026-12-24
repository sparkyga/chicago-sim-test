import { act, button, cos, floor, folds, INK, type Key, leap, lerp, letters, max, min, needle, type Pen, PI, seg, sew, sin, snap, soft, sway } from './cloth';
import { look, PAIR, type Sock, sock, SOCK_AT_REST } from './cast';
import { lint, white } from './fire';
import { navy } from './line';
import { thread } from './props';

/** Turns 15 to 17: two stripes in the lint, a pair, a ball. */

/** Running, as socks run: a stretch, a landing, and a cuff that comes after. `t` in strides. Gives the pose for a sock that goes to `dir`. */
function run(t: number, dir: number): Partial<Sock> & { hop: number } {
  const u = t - floor(t), air = u < 0.72 ? sin((u / 0.72) * PI) : 0, land = u >= 0.72 ? sin(((u - 0.72) / 0.28) * PI) : 0;
  return { hop: air, dir, turn: dir * (0.34 + 0.22 * cos(u * PI * 1.3)) * (1 - land * 0.6), leg: 1 + 0.3 * air - 0.36 * land, fat: 1 - 0.1 * air + 0.2 * land, nod: 0.18 + 0.3 * air - 0.25 * land, curl: 0.25, lean: -0.1 - 0.4 * air, bow: 0.12, gape: air * 0.9, foot: 1 + 0.12 * air, shut: 0 };
}
const SHADOW = 'rgba(110,130,195,0.28)';
/** Both of them, one from the left with the loose eye, one from the right. In front of the snow, on it. */
function runner(p: Pen, x: number, y: number, s: number, t: number, dir: number, loose: boolean, more: Partial<Sock> = {}, high = 74) {
  const { hop, ...q } = run(t, dir), { c } = p; p.oval(x, y + 6, 34 * s * (1.2 - hop * 0.5), 8 * s); c.fillStyle = SHADOW; c.fill();
  const e = loose ? { ex: 7 * sin(t * PI * 2 - 1), ey: -7 * cos(t * PI * 2) } : {}; return sock(p, { ...SOCK_AT_REST, ...q, x, y: y - hop * high * s, s, ...e, ...more }, PAIR, min(9, 7 / Math.sqrt(s)));
}

/** They run. They run past each other. */
export function apart(p: Pen, b: number) {
  p.put(white(p)); lint(p, b + 8, 26, 1);
  if (b < 3.1) {
    // Far off: something red, white, red.
    const o = act<Sock>(b, { ...SOCK_AT_REST, x: 256, y: 418, s: 0.7, nod: 0.85, curl: 0.25, leg: 0.9 }, [[0.55, { dir: 1, nod: 0.05, curl: 0.1 }, 0.3, 'even'], [1.15, { leg: 1.45, fat: 0.88, nod: 0.12, foot: 1.12 }, 0.16, 'snap'], [1.7, { leg: 1.0, fat: 1, foot: 1 }, 0.3], [2.3, { leg: 0.62, fat: 1.2, lean: -0.3, nod: -0.1 }, 0.3, 'rise'], [2.72, { leg: 1.4, fat: 0.85, lean: 0.5, nod: 0.2, x: 330, y: 372, turn: 0.4, gape: 0.8 }, 0.4, 'fall']]);
    const hop = Math.abs(sin(b * PI)) * (b > 1.7 ? 7 : 0);
    sock(p, { ...SOCK_AT_REST, x: 436 - 5 * max(0, b - 1.7), y: 306 - hop, s: 0.13 + 0.012 * max(0, b), dir: -1, leg: 1.15 }, PAIR, 10);
    if (b > 0.9 && b < 1.7) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, k = snap(b, 0.95, 1.2); p.line([[436 + sin(a) * 26 * k, 288 - cos(a) * 24 * k], [436 + sin(a) * 38 * k, 288 - cos(a) * 36 * k]], 3.4, '#dc2f2b', 0.3); }
    o.shut = 0; o.ex = sway(b, 1.15, 8, 1.3, 1); if (b < 2.9) p.piece([[196, 420], [214, 402], [242, 406], [262, 398], [288, 406], [310, 402], [322, 420], [300, 432], [220, 432]], p.of('white'), 0, '');
    sock(p, o, PAIR, 8); if (b < 2.72) { p.line([[200, 420], [222, 410], [256, 416], [290, 410], [316, 420]], 3.4, 'rgba(90,110,170,0.75)'); }
  } else if (b < 6.05) {
    // Slowly, as one runs in the films. Half a stride to the beat.
    const t = (b - 3.1) * 0.52, k = (b - 3.1) / 2.95, x1 = lerp(-20, 556, k), x2 = 512 - x1, joy = b > 4.05 ? 0 : 0;
    runner(p, x2, 372, 0.92, t + 0.2, -1, false, { shut: joy }, 92); runner(p, x1, 432, 1.08, t + 0.42, 1, true, { shut: joy }, 92);
  } else {
    const s = soft(b, 6.05, 6.35), stop = act<Sock>(b, { ...SOCK_AT_REST, x: 396, y: 432, s: 1.0, dir: 1, leg: 0.8, fat: 1.1, lean: -0.3, nod: 0.2 }, [[6.25, { lean: 0, leg: 0.98, fat: 1, nod: 0.1 }, 0.3], [6.75, { nod: 0.3 }, 0.2], [7.15, { dir: -1, nod: 0.1 }, 0.16, 'even'], [7.35, { leg: 1.1 }, 0.2, 'snap']]), two = act<Sock>(b, { ...stop, x: 112, y: 404, s: 0.9, dir: -1 }, [[7.3, { dir: 1, leg: 1.1 }, 0.16, 'even']]);
    void s; for (const o of [two, stop]) { o.dir = o.dir < 0 ? -1 : 1; p.oval(o.x, o.y + 5, 34 * o.s, 8 * o.s); p.c.fillStyle = SHADOW; p.c.fill(); } sock(p, two, PAIR, 7.4); stop.ex = sway(b, 6.1, 10, 1.2, 1) + sway(b, 7.15, 8, 1.3, 1); sock(p, stop, PAIR, 7);
  }
  lint(p, b + 8, 8, 2.1, 500);
}

/** Two socks folded into each other. `turn` rolls it, `eyes` lets them look out. */
export function ball(p: Pen, x: number, y: number, r: number, o: { sx?: number; sy?: number; turn?: number; shut?: number; look?: number; up?: number }) {
  const { c } = p;
  p.at(x, y, o.turn ?? 0, o.sx ?? 1, o.sy ?? 1, () => {
    const path = p.path(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * PI * 2; return [cos(a) * r * 1.16, sin(a) * r * (0.98 + 0.04 * cos(a * 2))]; }), true, 1.1);
    c.fillStyle = p.of('sock'); c.fill(path); c.save(); c.clip(path);
    // The stripes run around, the cuff of one is pulled over both.
    for (const d of [-0.52, 0.16]) { c.beginPath(); c.moveTo(-r * 1.4, r * (d + 0.3)); c.quadraticCurveTo(0, r * (d - 0.16), r * 1.4, r * (d + 0.34)); c.lineTo(r * 1.4, r * (d + 0.66)); c.quadraticCurveTo(0, r * (d + 0.18), -r * 1.4, r * (d + 0.62)); c.closePath(); c.fillStyle = p.of('red'); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
    c.beginPath(); c.moveTo(r * 0.52, -r * 1.2); c.quadraticCurveTo(r * 0.12, 0, r * 0.5, r * 1.2); c.lineTo(r * 1.5, r * 1.2); c.lineTo(r * 1.5, -r * 1.2); c.closePath(); c.fillStyle = p.of('sock'); c.fill(); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke();
    c.strokeStyle = 'rgba(29,23,51,0.45)'; c.lineWidth = 2.2; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(r * (0.36 + 0.02 * i * i * 0.4), i * r * 0.2); c.lineTo(r * 1.2, i * r * 0.17); } c.stroke();
    c.fillStyle = 'rgba(52,44,110,0.17)'; c.beginPath(); c.ellipse(r * 0.1, r * 0.95, r * 1.3, r * 0.5, 0, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 7; c.stroke(path);
    const e = o.look ?? 0, v = -(o.up ?? 0) * r * 0.16; for (const [a, h] of [[-0.62, -0.2], [-0.16, -0.26]]) look(p, r * a + e * 7, r * h + v, r * 0.2, o.shut ?? 0, '#2b2350', 0.2);
  });
}

/** There is one thing that a pair of socks can do. */
export function together(p: Pen, b: number) {
  const { c } = p;
  p.put(white(p)); lint(p, b + 16, 26, 1);
  const K = (side: number): Key<Sock>[] => [[0.75, { leg: 0.98 }, 0.3], [1.0, { x: 256 + side * 118, y: 428, s: 1.06 }, 2.1, 'soft'], [3.2, { foot: 1.1, curl: 0.35, shut: -1, nod: 0.12 }, 0.35, 'snap'], [4.3, { foot: 1, curl: 0.1, shut: 0 }, 0.3]];
  const L = act<Sock>(b, { ...SOCK_AT_REST, x: 112, y: 404, s: 0.9, dir: 1, nod: 0.1, leg: 1.1 }, K(-1)), R = act<Sock>(b, { ...SOCK_AT_REST, x: 396, y: 432, s: 1.0, dir: -1, nod: 0.1, leg: 1.1 }, K(1));
  // Small steps, both the same.
  if (b > 1.0 && b < 3.1) { const w = Math.abs(sin(b * PI * 2)), k = soft(b, 1, 1.3) * (1 - soft(b, 2.8, 3.1)); for (const o of [L, R]) { o.y -= w * 9 * k; o.leg += 0.07 * w * k; } }
  L.ex = 0; R.ex = sway(b, 3.2, 6, 1.2, 1);
  const fold = seg(b, 4.75, 5.95);
  if (fold <= 0) { for (const o of [L, R]) { p.oval(o.x, o.y + 5, 34, 8); c.fillStyle = SHADOW; c.fill(); } sock(p, L, PAIR, 7); sock(p, R, PAIR, 7); }
  else if (fold < 1) {
    // Side by side, down, and once around.
    const near = leap(fold, 0, 0.36), lie = soft(fold, 0.34, 0.6), roll = soft(fold, 0.6, 1), s = lerp(1.06, 0.92, roll);
    if (roll < 0.62) for (const [o, d] of [[R, 1], [L, -1]] as const) { const q: Sock = { ...o, dir: 1, x: lerp(o.x, 226 + d * 9, near), y: lerp(o.y, 424 - d * 5, near) - sin(near * PI) * 50, s, turn: 1.3 * lie, nod: lerp(0.1, 1.1, lie), leg: lerp(1, 0.86, lie) * (1 - 0.5 * roll), foot: 1 - 0.35 * roll, fat: 1 + 0.25 * roll, gape: 0, shut: -1 }; if (o === L && near < 0.5) q.dir = 1; sock(p, q, PAIR, 7); }
    if (roll > 0.3) ball(p, lerp(292, 262, roll), 392 - sin(roll * PI) * 34, lerp(46, 58, roll), { turn: -PI * 2 * (1 - roll), shut: -1 });
    if (roll > 0.25) p.rush([[196, 380], [214, 330], [262, 312], [312, 330], [330, 378]], 5, '#7f95cf', 14, 10, b * 200);
  } else {
    const q = 1 + sway(b, 5.95, 0.2, 1.5, 1.7); p.oval(262, 452, 62, 10); c.fillStyle = SHADOW; c.fill();
    ball(p, 262, 394 + (1 - 1 / q) * 20, 58, { sx: q, sy: 1 / q, turn: 0.05 * sway(b, 5.95, 1, 0.8, 1), shut: b < 6.6 ? -1 : (b > 7.3 && b < 7.45) ? 1 : 0 });
  }
  lint(p, b + 16, 8, 2.1, 500);
}

/** Three times, then the needle. */
const END = letters('THE END', 256, 256, 44, 58, 15, 146, 0, 14);
export function finish(p: Pen, b: number) {
  const { c } = p;
  p.put(navy(p));
  const floorY = 400, r = 58, hits = [0.98, 1.98, 2.62], hop = (t0: number, t1: number, h: number) => { const k = seg(b, t0, t1); return k > 0 && k < 1 ? 4 * h * k * (1 - k) : 0; };
  // In from the roll, up, down; lower; lower still.
  const y = floorY - (b < hits[0] ? 176 * (1 - (max(0, (b + 0.02)) / 1) ** 2 * 0 - 0) * max(0, 4 * ((b + 0.02) / 2 + 0.5) * (1 - ((b + 0.02) / 2 + 0.5))) : hop(hits[0], hits[1], 122) + hop(hits[1], hits[2], 54)), sq = 1 + hits.reduce((s, t, i) => s + (b >= t ? 0.3 / (i * 0.7 + 1) * Math.exp(-(b - t) * 9) : 0), 0) + (b > 2.6 ? sway(b, 2.62, 0.05, 1.6, 1.8) : 0);
  const k = seg(b, 2.75, 6.0), prick = 6.42, jump = b > prick ? hop(prick, prick + 0.62, 96) : 0, fear = sway(b, prick, 0.24, 2.2, 2.4), sq2 = b > prick + 0.62 ? 1 + 0.24 * Math.exp(-(b - prick - 0.62) * 7) : 1;
  const [sx, sy] = b > 2.6 ? sew(p, END, k, 8) : [0, 0], a = -0.98 + 2.0 * k;
  // The needle: along the seam, then down, to finish off the thread. It does not look where it goes.
  let nx = sx, ny = sy, turn = a + PI * 0.78;
  if (b > 2.4) {
    const come = soft(b, 2.4, 2.75), dive = leap(b, 6.0, 6.42), back = snap(b, 6.46, 6.75), off = soft(b, 7.0, 7.6), dip = Math.abs(sin(b * PI * 4)) * 9 * (k < 1 && k > 0 ? 1 : 0);
    nx = lerp(lerp(lerp(-120, sx - sin(a) * dip, come), 292, dive), 398, back) + off * 240; ny = lerp(lerp(lerp(330, sy + cos(a) * dip, come), floorY - 40, dive), 262, back) - off * 60; turn = lerp(lerp(turn, -0.62, dive), -0.3, back);
  }
  const watch = b > 2.8 ? (nx < 256 ? -1 : 1) * min(1, Math.abs(nx - 256) / 120) : 0;
  p.oval(256, floorY + r + 2, 62 * (1 - min(0.5, (floorY - y + jump) / 300)), 9); c.fillStyle = 'rgba(6,8,40,0.4)'; c.fill();
  const S = sq * sq2 * (1 + fear); ball(p, 256, y - jump + (1 - 1 / S) * r * 0.8, r, { sx: S, sy: 1 / S, turn: b < 2.62 ? (b - 2.62) * 1.4 * (b < 0.98 ? 1 : 0.7) : 0.05 * watch, shut: b < 2.7 ? -1 : (b > prick && b < prick + 0.5) ? 0 : (b > 4.2 && b < 4.35) || b > 7.35 ? (b > 7.35 ? -1 : 1) : 0, look: watch, up: b > 2.8 ? 0.8 : 0 });
  if (b > prick && b < prick + 0.5) for (let i = 0; i < 6; i++) { const q = -2.6 + i * 0.42, u = snap(b, prick, prick + 0.2); p.line([[256 + cos(q) * 78 * u, y - jump + sin(q) * 74 * u], [256 + cos(q) * 104 * u, y - jump + sin(q) * 100 * u]], 5, '#ffd84a', 0.4); }
  if (b > 2.4 && nx < 640) { const ex = nx + cos(turn) * 104, ey = ny + sin(turn) * 104; thread(p, sx, sy, ex, ey, 30 + 40 * soft(b, 6, 6.4), 5.5); needle(p, nx, ny, turn); }
}
export { button, folds };
