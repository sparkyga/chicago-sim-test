import { act, cos, floor, INK, type Key, lerp, letters, max, min, needle, type Pen, PI, type Q, seg, sew, sin, snap, soft, sway } from './cloth';
import { faced, heart, look, PAIR, type Sock, sock, SOCK_AT_REST } from './cast';
import { lint, white } from './fire';
import { navy } from './line';
import { loop } from './props';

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

/** They run. With their eyes shut for joy one does not see much, and so they run past each other. One shot: the picture comes closer while they do. */
export function apart(p: Pen, b: number) {
  const { c } = p, seen: (readonly [number, number])[] = b < 1.2 ? [[396, 290]] : [], see = (q: ReturnType<typeof sock>) => { seen.push([q.x, q.y], q.toe); }, back = soft(b, 4.5, 6.0), z = soft(b, 1.9, 3.7) - 0.55 * back, S = lerp(0.7, 1.06, z), go = seg(b, 2.55, 5.85), land = b > 5.85, up = snap(b, 0.95, 1.2);
  p.at(256, 330, 0, 1 + 0.12 * z, 1 + 0.12 * z, () => p.at(-256, -330, 0, 1, 1, () => p.put(white(p)))); lint(p, b + 8, 26, 1);
  // The hole that he leaves, and crumbs of it.
  const out = soft(b, 1.95, 2.25), mound: [number, number][] = [[146, 420], [164, 402], [192, 406], [212, 398], [238, 406], [260, 402], [272, 420]], heap = () => { p.piece([...mound, [250, 432], [170, 432]], p.of('white'), 0, ''); p.line(mound, 3.4, 'rgba(90,110,170,0.75)'); };
  if (out > 0 && b < 3.4) { c.globalAlpha = 1 - soft(b, 2.9, 3.4); p.at(0, 424, 0, 1, 1 - 0.5 * out, () => p.at(0, -424, 0, 1, 1, heap)); p.oval(208, 416, 34 * out, 7 * out); c.fillStyle = 'rgba(110,130,195,0.55)'; c.fill(); c.globalAlpha = 1; }
  if (b > 2.5 && b < 3.2) for (let i = 0; i < 7; i++) { const k = (b - 2.5) / 0.7, q = -2.7 + i * 0.38; p.oval(204 + cos(q) * 96 * k, 412 + sin(q) * 84 * k + 88 * k * k, 8 - 4 * k, 7 - 4 * k); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = 'rgba(90,110,170,0.6)'; c.lineWidth = 2; c.stroke(); }
  // The other one, farther off and higher in the picture: one leap, as slow as in a dream.
  if (b > 1.42 && b < 2.2) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, k = snap(b, 1.42, 1.62); p.line([[390 + sin(a) * 48 * k, 262 - cos(a) * 36 * k], [390 + sin(a) * 66 * k, 262 - cos(a) * 54 * k]], 4.6, '#dc2f2b', 0.3); }
  if (!land) {
    if (go <= 0) {
      // Up out of the lint, a look the wrong way, a look this way, and then there is no holding.
      if (up > 0) { const o = act<Sock>(b, { ...SOCK_AT_REST, x: 396, y: 316 + 60 * (1 - up), s: 0.36, dir: 1, nod: 0.25, leg: 1.05 }, [[1.2, { dir: -1, nod: 0.1 }, 0.2, 'even'], [1.4, { leg: 1.42, fat: 0.9, foot: 1.1, nod: 0.2, wide: 0.8 }, 0.14, 'snap'], [1.8, { leg: 1.05, fat: 1, foot: 1, wide: 0 }, 0.2]]); if (b > 1.9) o.y -= 9 * Math.abs(sin(b * PI * 2)); c.save(); c.beginPath(); c.rect(300, 200, 220, 118); c.clip(); see(sock(p, faced(o), PAIR, 10)); c.restore(); const m: [number, number][] = [[362, 320], [374, 311], [394, 314], [412, 309], [430, 319]]; p.piece([...m, [410, 326], [380, 326]], p.of('white'), 0, ''); p.line(m, 2.8, 'rgba(90,110,170,0.7)'); }
      if (b > 0.95 && b < 1.6) for (let i = 0; i < 6; i++) { const k = (b - 0.95) / 0.65, a = -2.6 + i * 0.42; p.oval(396 + cos(a) * 58 * k, 306 + sin(a) * 56 * k + 52 * k * k, 6 - 3 * k, 5.4 - 3 * k); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = 'rgba(90,110,170,0.6)'; c.lineWidth = 1.8; c.stroke(); }
    } else see(runner(p, lerp(396, 146, go), lerp(312, 396, soft(b, 2.6, 5.7)), lerp(0.36, 0.76, soft(b, 2.0, 5.5)), go * 0.93, -1, false, { shut: b > 3.1 ? -1 : 0 }, 165));
  }
  const me = act<Sock>(b, { ...SOCK_AT_REST, x: 206, y: 418, s: S, nod: 0.85, curl: 0.25, leg: 0.9 }, [[0.35, { nod: 0.12, curl: 0.1 }, 0.4, 'soft'], [1.12, { leg: 0.8, nod: 0.2 }, 0.12, 'rise'], [1.28, { leg: 1.5, fat: 0.86, nod: 0.1, foot: 1.12, wide: 1 }, 0.16, 'snap'], [1.78, { leg: 1.0, fat: 1, foot: 1, wide: 0 }, 0.2], [1.95, { leg: 0.6, fat: 1.22, lean: -0.34, nod: -0.1 }, 0.35, 'rise']]);
  if (go <= 0) { me.x = 206 - 12 * soft(b, 1.95, 2.5); me.y = lerp(418, 432, z) - 26 * sin(out * PI); me.ex = sway(b, 1.28, 9, 1.5, 1); see(sock(p, me, PAIR, 8 - z)); if (out <= 0) heap(); }
  // He touches the ground just when they pass: one below, one above.
  else if (!land) see(runner(p, lerp(194, 366, go), 438 - 16 * back, S, go * 1.95, 1, true, { shut: b > 3.1 ? -1 : 0 }, 84));
  else {
    // Arrived. They lean on somebody who is not there, and it takes a moment. Then they look round.
    const K = (m: number, dir: number): Key<Sock>[] => [[5.86, { leg: 0.7, fat: 1.15, lean: -0.2 }, 0.1, 'even'], [6.0, { leg: 1.0, fat: 1, lean: 0.22, bow: 0.3, foot: 1.1, curl: 0.35, nod: 0.1 }, 0.35, 'snap'], [6.42 + m, { shut: 0 }, 0.1, 'even'], [6.64 + m, { lean: -0.12, bow: 0, foot: 0.9, curl: 0, leg: 0.92 }, 0.2, 'snap'], [6.96 + m, { dir: -dir, leg: 1.02, nod: 0.1, lean: 0, foot: 1 }, 0.22, 'even'], [7.36, { leg: 1.28, wide: 0.7 }, 0.14, 'snap'], [7.62, { leg: 1.12, wide: 0 }, 0.2]];
    const L = act<Sock>(b, { ...SOCK_AT_REST, x: 146, y: 396, s: 0.76, dir: -1, shut: -1, nod: 0.2 }, K(0.12, -1)), R = act<Sock>(b, { ...SOCK_AT_REST, x: 366, y: 420, s: 0.862, dir: 1, shut: -1, nod: 0.2 }, K(0, 1));
    for (const o of [L, R]) { faced(o); p.oval(o.x, o.y + 5, 34 * o.s, 8 * o.s); c.fillStyle = SHADOW; c.fill(); }
    see(sock(p, L, PAIR, 7.8)); R.ex = sway(b, 5.9, 10, 1.2, 1) + sway(b, 7.05, 8, 1.3, 1); see(sock(p, R, PAIR, 7.4));
  }
  lint(p, b + 8, 8, 2.1, 500, seen);
}

/** Two socks folded into each other, one of them looking out of the stripes and one out of the cuff. `turn` rolls it; `shut` and `look` are the eyes of the one, `other` and `back` those of the other; `fear` and `wide` make them large. */
export function ball(p: Pen, x: number, y: number, r: number, o: { sx?: number; sy?: number; turn?: number; shut?: number; look?: number; up?: number; cuff?: number; other?: number; back?: number; wide?: number; fear?: number }) {
  const { c } = p;
  // Flat is flat on the floor, however it has turned.
  p.at(x, y, 0, o.sx ?? 1, o.sy ?? 1, () => p.at(0, 0, o.turn ?? 0, 1, 1, () => {
    const path = p.path(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * PI * 2; return [cos(a) * r * 1.16, sin(a) * r * (0.98 + 0.04 * cos(a * 2))]; }), true, 1.1);
    c.fillStyle = p.of('sock'); c.fill(path); c.save(); c.clip(path);
    // The stripes run around, the cuff of one is pulled over both.
    for (const d of [-0.52, 0.16]) { c.beginPath(); c.moveTo(-r * 1.4, r * (d + 0.3)); c.quadraticCurveTo(0, r * (d - 0.16), r * 1.4, r * (d + 0.34)); c.lineTo(r * 1.4, r * (d + 0.66)); c.quadraticCurveTo(0, r * (d + 0.18), -r * 1.4, r * (d + 0.62)); c.closePath(); c.fillStyle = p.of('red'); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
    const w = r * 1.1 * (1 - (o.cuff ?? 1)); c.beginPath(); c.moveTo(r * 0.52 + w, -r * 1.2); c.quadraticCurveTo(r * 0.12 + w, 0, r * 0.5 + w, r * 1.2); c.lineTo(r * 1.5, r * 1.2); c.lineTo(r * 1.5, -r * 1.2); c.closePath(); c.fillStyle = p.of('sock'); c.fill(); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke();
    c.strokeStyle = 'rgba(29,23,51,0.45)'; c.lineWidth = 2.2; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(r * (0.36 + 0.02 * i * i * 0.4) + w, i * r * 0.2); c.lineTo(r * 1.2, i * r * 0.17); } c.stroke();
    c.fillStyle = 'rgba(52,44,110,0.17)'; c.beginPath(); c.ellipse(r * 0.1, r * 0.95, r * 1.3, r * 0.5, 0, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 7; c.stroke(path);
    const e = o.look ?? 0, v = -(o.up ?? 0) * r * 0.16; for (const [a, h] of [[-0.62, -0.2], [-0.16, -0.26]]) look(p, r * a + e * 7, r * (h + 0.06) + v, r * 0.2 * (1 + 0.25 * (o.fear ?? 0)), o.shut ?? 0, '#2b2350', 0.2);
    if ((o.cuff ?? 1) > 0.9) for (const [a, h] of [[0.38, -0.5], [0.7, -0.38]]) look(p, r * a + (o.back ?? 0) * 4, r * h, r * 0.155 * (1 + 0.45 * (o.wide ?? 0)), o.other ?? o.shut ?? 0, '#2b2350', 0.5);
  }));
}

/** Two of them flat on the ground, one on the other, cuffs at `x0`, and as much of them as is not rolled up yet. */
function flat(p: Pen, x0: number, x1: number, y: number, long: number, lift: number) {
  const { c } = p, h = 23;
  for (const d of [0, 1]) {
    const Y = y - d * (h - 3), X = x0 - d * 7, o: Q[] = [[X, Y - h - (d ? lift : 0), 1], [X + 40, Y - h - (d ? lift * 0.3 : 0)], [lerp(X, x1, 0.6), Y - h], [x1 - 10, Y - h], [x1 + 5, Y - h / 2], [x1 - 10, Y], [lerp(X, x1, 0.5), Y], [X, Y - (d ? lift : 0), 1]], path = p.path(o, true, 0.8);
    c.fillStyle = p.of('sock'); c.fill(path); c.save(); c.clip(path); c.strokeStyle = INK; c.lineWidth = 2.6;
    for (const [a, b] of [[0.2, 0.33], [0.43, 0.56]]) { c.beginPath(); c.rect(X + a * long, Y - h - 30, (b - a) * long, h + 60); c.fillStyle = p.of('red'); c.fill(); c.stroke(); }
    c.beginPath(); c.rect(X + 0.84 * long, Y - h - 30, long, h + 60); c.fillStyle = p.of('red'); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(29,23,51,0.45)'; c.lineWidth = 2; c.beginPath(); for (const v of [-18, -12, -6]) { c.moveTo(X, Y + v - (d ? lift : 0)); c.lineTo(X + 22, Y + v - (d ? lift * 0.6 : 0)); } c.stroke();
    c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(path);
  }
}

/** There is one thing that a pair of socks can do. */
export function together(p: Pen, b: number) {
  const { c } = p, G = 440, seen: (readonly [number, number])[] = [[256, 380]], see = (q: ReturnType<typeof sock>) => { seen.push([q.x, q.y], q.toe); };
  p.put(white(p)); lint(p, b + 16, 26, 1);
  const K = (side: number): Key<Sock>[] => [[0.2, { leg: 0.98 }, 0.3], [0.35, { x: 256 + side * 121, y: 428, s: 1.06 }, 1.4, 'soft'], [1.72, { x: 256 + side * 45, foot: 1.22, curl: 0.12, shut: -1, nod: 0.86 }, 0.4, 'soft'], [4.06, { x: 256 + side * 112, foot: 1, curl: 0.1, shut: 0, nod: 0.1 }, 0.4, 'soft'], [4.46, { leg: 0.72, fat: 1.16, nod: 0 }, 0.14, 'rise']];
  const L = act<Sock>(b, { ...SOCK_AT_REST, x: 146, y: 396, s: 0.76, dir: 1, nod: 0.1, leg: 1.12 }, K(-1)), R = act<Sock>(b, { ...SOCK_AT_REST, x: 366, y: 420, s: 0.862, dir: -1, nod: 0.1, leg: 1.12 }, K(1));
  for (const [t0, t1, h] of [[1.74, 2.12, 30], [4.08, 4.46, 28]]) { const k = sin(seg(b, t0, t1) * PI); for (const o of [L, R]) { o.y -= h * k; o.leg += 0.12 * k; } }
  // Small steps, both the same.
  if (b > 0.35 && b < 1.85) { const w = Math.abs(sin(b * PI * 2)), k = soft(b, 0.35, 0.6) * (1 - soft(b, 1.6, 1.85)); for (const o of [L, R]) { o.y -= w * 10 * k; o.leg += 0.08 * w * k; } }
  R.ex = sway(b, 2.1, 6, 1.2, 1);
  const x0 = 148, x1 = 372, jump = seg(b, 4.6, 5.03), lie = b < 5.14, roll = soft(b, 5.26, 5.98), done = b >= 6.0;
  if (jump <= 0) { for (const o of [L, R]) { p.oval(o.x, 433, 34, 8); c.fillStyle = SHADOW; c.fill(); } if (b > 1.98 && b < 4.24) { const beat = 1 + 0.07 * Math.exp(-((b % 1) * 5)) + 0.05 * Math.exp(-(((b + 0.72) % 1) * 7)); c.save(); c.translate(256, 434); c.scale(1 + (beat - 1) * 0.6, beat); c.translate(-256, -434); heart(p, L, R, 256); c.restore(); } else { see(sock(p, L, PAIR, 7)); see(sock(p, R, PAIR, 7)); } }
  else if (lie) {
    // Up, over, and down on top of each other. They land as socks, and only then are they flat.
    p.oval((x0 + x1) / 2, G + 3, lerp(60, 130, jump), 8); c.fillStyle = SHADOW; c.fill(); if (jump >= 1) { c.translate(0, G); c.scale(1.05, 0.56); c.translate(-12, -G); }
    for (const [o, d, h] of [[L, 0, 96], [R, 1, 128]] as const) { const k = jump, q: Sock = { ...o, dir: 1, leg: 1.2, fat: 0.95, foot: 1, turn: lerp(d ? -0.2 : 0.2, 1.5, soft(k, 0.1, 0.9)), x: lerp(o.x, x0 + 14, k), y: lerp(o.y, G - 20 - d * 44, k) - sin(k * PI) * h, nod: lerp(0.1, 1.35, k), bow: 0, curl: 0, shut: -1, gape: 0.7 * sin(k * PI) }; if (d) { q.dir = k < 0.25 ? -1 : 1; if (k >= 0.25 && k < 0.55) q.face = 1; } see(sock(p, q, PAIR, 7)); }
  } else if (!done) {
    p.oval((x0 + x1) / 2 - 40 * roll, G + 3, 126 - 60 * roll, 8); c.fillStyle = SHADOW; c.fill();
    const xr = lerp(x1, x0 + 44, roll), r = lerp(15, 52, Math.sqrt(roll));
    if (roll < 0.97) flat(p, x0, xr, G, x1 - x0, 26 * soft(b, 5.7, 5.98) + 9 * (1 - soft(b, 5.0, 5.3)));
    if (roll > 0.02) {
      // The roll: around and around, stripes and all.
      const a = -roll * PI * 5.2, X = xr + 4, Y = G - r; p.oval(X, Y, r, r); c.fillStyle = p.of('sock'); c.fill(); c.save(); p.oval(X, Y, r, r); c.clip(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, r + 4, a + i * 2.1, a + i * 2.1 + 0.85); c.closePath(); c.fillStyle = p.of('red'); c.fill(); } c.restore();
      c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i <= 40; i++) { const q = a + (i / 40) * PI * 2 * (1.2 + roll * 1.6), u = r * (1 - i / 42); if (i) c.lineTo(X + cos(q) * u, Y + sin(q) * u); else c.moveTo(X + cos(q) * u, Y + sin(q) * u); } c.stroke(); p.oval(X, Y, r, r); c.lineWidth = 7; c.stroke();
      p.rush([[X + r + 14, Y + r * 0.5], [X + r + 26, Y - r * 0.3], [X + r * 0.7, Y - r - 18]], 5, '#7f95cf', 14, 10, b * 160);
    }
  } else {
    // The cuff goes over the whole of it. Then it wants to go somewhere.
    const fwip = snap(b, 6.0, 6.24), hop = max(0, (b - 7.3) / 0.7), up = 159 * (1 - (1 - hop) ** 2), q = 1 + sway(b, 6.12, 0.22, 1.5, 1.7) + 0.24 * soft(b, 7.06, 7.26) * (1 - soft(b, 7.3, 7.36)) - 0.15 * max(0, 1 - hop) * soft(b, 7.3, 7.36), x = lerp(200, 256, soft(b, 6.05, 6.5));
    p.oval(x, G + 3, 62 * (1 - up / 400), 9); c.fillStyle = SHADOW; c.fill();
    ball(p, x, G - 57 - up + (1 - 1 / q) * 34, 58, { sx: q, sy: 1 / q, turn: 0.06 * sway(b, 6.1, 1, 0.8, 1) + (x - 256) * 0.012 + 0.5 * hop * hop, cuff: fwip, shut: b < 6.5 || b > 7.18 ? -1 : 0, look: 0.9 * soft(b, 6.84, 6.94), other: b < 6.7 || b > 7.18 ? -1 : 0, back: -0.9 * soft(b, 6.84, 6.94) });
  }
  lint(p, b + 16, 8, 2.1, 500, seen);
}

/** Three times, then the needle. */
const END = letters('THE END', 256, 256, 44, 58, 15, 146, 0, 14);
export function finish(p: Pen, b: number) {
  const { c } = p;
  p.put(navy(p));
  const floorY = 400, r = 58, hits = [0.98, 1.98, 2.62], hop = (t0: number, t1: number, h: number) => { const k = seg(b, t0, t1); return k > 0 && k < 1 ? 4 * h * k * (1 - k) : 0; };
  // In from the roll, up, down; lower; lower still. Long while it flies, flat when it lands.
  const n = hits.findIndex((t) => b < t), from = n < 0 ? 0 : [-1.02, ...hits][n], u = n < 0 ? 0 : (b - from) / (hits[n] - from), high = n < 0 ? 0 : [176, 122, 54][n], y = floorY - 4 * high * u * (1 - u);
  const sq = 1 + hits.reduce((s, t, i) => s + (b >= t ? 0.32 / (i * 0.6 + 1) * Math.exp(-(b - t) * 9) : 0), 0) + (b > 2.6 ? sway(b, 2.62, 0.05, 1.6, 1.8) : 0) - (high / 1000) * Math.abs(1 - 2 * u) * (u < 0.5 ? soft(u, 0.1, 0.3) : 1);
  const k = seg(b, 2.75, 5.72), prick = 6.8, jump = b > prick ? hop(prick, prick + 0.62, 96) : 0, fear = sway(b, prick, 0.24, 2.2, 2.4), sq2 = b > prick + 0.62 ? 1 + 0.24 * Math.exp(-(b - prick - 0.62) * 7) : 1;
  const [sx, sy] = b > 2.6 ? sew(p, END, k, 8) : [0, 0], a = -0.98 + 2.0 * k;
  // The needle: along the seam, then around, to finish off the thread. It takes aim, and it does not look at what.
  let nx = sx, ny = sy, turn = a + PI * 0.78;
  if (b > 2.4) {
    const come = soft(b, 2.4, 2.75), dive = soft(b, 5.8, 6.26), draw = soft(b, 6.48, 6.68), stab = seg(b, 6.68, prick), back = snap(b, 6.88, 7.12), off = soft(b, 7.15, 7.6), arc = sin(dive * PI) * 46, dip = Math.abs(sin(b * PI * 4)) * 9 * (k < 1 && k > 0 ? 1 : 0);
    const far = 62 + 20 * draw - 82 * stab; // from the point to the ball
    nx = lerp(lerp(lerp(-120, sx - sin(a) * dip, come), 290 + far * 0.6, dive), 402, back) + arc + off * 240; ny = lerp(lerp(lerp(330, sy + cos(a) * dip, come), floorY - 42 - far * 0.8, dive), 258, back) - arc * 0.4 - off * 60; turn = lerp(lerp(turn, 2 * PI - 0.93, dive), 2 * PI - 0.4, back);
  }
  const watch = b > 2.8 ? (nx < 256 ? -1 : 1) * min(1, Math.abs(nx - 256) / 120) : 0;
  p.oval(256, floorY + r + 2, 62 * (1 - min(0.5, (floorY - y + jump) / 300)), 9); c.fillStyle = 'rgba(6,8,40,0.4)'; c.fill();
  const S = sq * sq2 * (1 + fear); ball(p, 256, y - jump + (1 - 1 / S) * r * 0.8, r, { sx: S, sy: 1 / S, turn: b < 2.62 ? (0.5 - 2 * PI) * (1 - (b < 0.98 ? 0.449 * b : b < 1.98 ? 0.44 + 0.34 * (b - 0.98) : 0.78 + 0.344 * (b - 1.98))) : 0.05 * watch, shut: b < 2.7 || b > 7.62 ? -1 : b > 4.2 && b < 4.35 ? 1 : 0, look: b > 7.3 ? 0.9 : watch, up: b > 2.8 && b < 7.3 ? 0.8 : 0, fear: soft(b, 6.3, 6.42) * (1 - soft(b, 7.2, 7.3)), other: b < prick || b > 7.62 ? -1 : 0, back: b > 7.3 ? -0.9 : 0, wide: b > prick && b < prick + 0.45 ? 1 : 0 });
  if (b > prick && b < prick + 0.5) for (let i = 0; i < 6; i++) { const q = -2.6 + i * 0.42, u = snap(b, prick, prick + 0.2); p.line([[256 + cos(q) * 78 * u, y - jump + sin(q) * 74 * u], [256 + cos(q) * 104 * u, y - jump + sin(q) * 100 * u]], 5, '#ffd84a', 0.4); }
  if (b > 2.4 && nx < 640) { const ex = nx + cos(turn) * 116, ey = ny + sin(turn) * 116; loop(p, sx, sy, ex, ey, 64 * (1 - soft(b, 6, 6.4))); needle(p, nx, ny, turn, 132); }
}
