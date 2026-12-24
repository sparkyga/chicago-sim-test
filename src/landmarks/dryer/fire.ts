import { act, cos, type Fabric, floor, folds, hypot, INK, type Key, leap, lerp, max, type Pen, PI, type Q, rnd, seg, sin, snap, soft, sway, THREAD } from './cloth';
import { faced, type Kind, look, PAIR, type Sock, sock, SOCK_AT_REST } from './cast';
import { FACE } from './face';

/** Turns 12 to 14: inside. Forty who have lost somebody too, a fire of silk scarves, a game of cards, and the way out. */

/** Everybody at the fire: what they are knitted from, where they sit. */
const WARDROBE: readonly (readonly [Fabric, Fabric?])[] = [['bee'], ['mint'], ['argyle', 'orange'], ['berry'], ['yellow', 'violet'], ['rose'], ['night'], ['green', 'yellow'], ['plum'], ['lemon'], ['blue', 'orange'], ['pink', 'green'], ['moss'], ['sea'], ['orange', 'blue'], ['violet', 'pink'], ['hanky'], ['plaid', 'yellow'], ['pin']];
interface Guest { x: number; y: number; s: number; dir: number; kind: number; phase: number }
const GUESTS: Guest[] = (() => {
  const g: Guest[] = [], row = (n: number, y: number, s: number, x0: number, x1: number, dip: number) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, x = lerp(x0, x1, u) + (rnd(g.length * 5) - 0.5) * 9; g.push({ x, y: y + dip * (2 * u - 1) ** 2 + (rnd(g.length * 5 + 1) - 0.5) * 7, s: s * (0.93 + rnd(g.length * 5 + 2) * 0.14), dir: x < 256 ? 1 : -1, kind: (g.length * 7) % WARDROBE.length, phase: rnd(g.length * 5 + 3) }); } };
  row(14, 240, 0.42, 40, 472, 12); row(11, 292, 0.55, 30, 482, 18); row(3, 350, 0.68, 14, 122, 0); row(3, 350, 0.68, 390, 498, 0); row(3, 400, 0.78, -14, 60, 0); row(3, 400, 0.78, 452, 526, 0);
  return g.sort((a, b) => a.y - b.y);
})();
const OLD: Kind = { body: 'gray', tip: 'violet', band: 'violet', bands: [[0.7, 0.82]], old: true, eye: '#26304f' };

/** The hall inside of the long johns: ribs, seams, and what somebody has hung up to make it nice. */
const hall = (p: Pen) => p.kept('hall', (q) => {
  const { c } = q; c.fillStyle = q.of('cave'); c.fillRect(0, 0, 512, 512);
  c.strokeStyle = 'rgba(30,8,30,0.35)'; c.lineWidth = 16; for (const x of [20, 104, 408, 492]) { c.beginPath(); c.moveTo(256 + (x - 256) * 0.35, -20); c.quadraticCurveTo(x, 90, x + (x < 256 ? -16 : 16), 330); c.stroke(); }
  c.strokeStyle = 'rgba(255,190,150,0.35)'; c.lineWidth = 3; c.setLineDash([10, 8]); for (const x of [32, 116, 396, 480]) { c.beginPath(); c.moveTo(256 + (x - 256) * 0.35, -20); c.quadraticCurveTo(x, 90, x + (x < 256 ? -16 : 16), 330); c.stroke(); } c.setLineDash([]);
  // Floor.
  q.piece([[-30, 300], [120, 262], [256, 252], [392, 262], [542, 300], [542, 560, 1], [-30, 560, 1]], '#5b2434', 4, 'rgba(255,170,130,0.28)');
  folds(q, [[-20, 400, 540, 420, -30, 40]], 'rgba(20,4,20,0.25)', 'rgba(20,4,20,0.35)');
});

const FONT: Record<string, string> = { W: '10001 10001 10001 10101 10101 11011 10001', E: '1111 1000 1000 1110 1000 1000 1111', L: '1000 1000 1000 1000 1000 1000 1111', I: '111 010 010 010 010 010 111', K: '1001 1010 1100 1100 1010 1010 1001', T: '11111 00100 00100 00100 00100 00100 00100', H: '1001 1001 1001 1111 1001 1001 1001', R: '1110 1001 1001 1110 1010 1001 1001' };
/** Cross-stitch in a frame. */
const sampler = (p: Pen) => p.kept('sampler', (q) => {
  const { c } = q, W = 262, H = 118, u = 5.2; q.piece([[4, 4, 1], [W - 4, 6, 1], [W - 5, H - 4, 1], [5, H - 5, 1]], '#a5672f', 6); q.piece([[17, 17, 1], [W - 17, 18, 1], [W - 18, H - 17, 1], [18, H - 18, 1]], q.of('cream'), 4.5);
  const x = (X: number, Y: number, color: string) => { c.strokeStyle = color; c.lineWidth = 1.9; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + u - 1.3, Y + u - 1.3); c.moveTo(X + u - 1.3, Y); c.lineTo(X, Y + u - 1.3); c.stroke(); };
  const word = (s: string, y: number) => { const g = [...s].map((l) => (l === ' ' ? null : FONT[l].split(' '))), n = g.reduce((a, l) => a + (l ? l[0].length + 1 : 2), -1); let X = (W - n * u) / 2; for (const l of g) { l?.forEach((r, j) => [...r].forEach((k, i) => { if (k === '1') x(X + i * u, y + j * u, '#c9283a'); })); X += (l ? l[0].length + 1 : 2) * u; } };
  word('WE LIKE', 24); word('IT HERE', 65);
  for (let i = 0; i < 37; i++) { x(33 + i * u, 98, i % 4 === 1 ? '#2f8f5b' : i % 4 === 3 ? '#e2a02c' : 'rgba(0,0,0,0)'); }
}, 262, 118);

/** Finished portraits of the guests, eyes open and eyes shut, facing right. */
const SW = 150, SH = 170;
const portrait = (p: Pen, kind: number, shut: boolean) => p.kept(`guest${kind}${shut}`, (q) => { const [body, tip] = WARDROBE[kind]; sock(q, { ...SOCK_AT_REST, x: 48, y: 160, s: 0.98, nod: 0.02 + 0.2 * (kind % 3) / 2, leg: 0.9 + 0.2 * ((kind * 5) % 4) / 3, curl: 0.12, shut: shut ? 1 : 0 }, { body, tip, eye: '#2b2350' }, 7); }, SW, SH);
/** Draws them all. `mind` turns their heads: 1 to the fire, -1 to the one who came in from the left; `nods` shakes them. */
function company(p: Pen, b: number, o: { from?: number; to?: number; shake?: number; hop?: number; stare?: boolean } = {}) {
  const { c } = p;
  for (const g of GUESTS) {
    if (g.y < (o.from ?? 0) || g.y >= (o.to ?? 999)) continue;
    const beat = b + g.phase * 0.5, blink = (beat * 0.37 + g.phase * 7) % 1 > 0.94, dir = o.stare ? (g.x < 96 ? 1 : -1) : g.dir, sq = 1 + 0.035 * sin(b * PI * 2 + g.phase * 6), sh = o.shake ? sin((b - g.phase * 0.2) * PI * 4) * o.shake : 0;
    c.save(); c.translate(g.x, g.y - (o.hop ?? 0) * max(0, sin((b + g.phase * 0.25) * PI * 2)) * 7); c.scale(g.s * dir * (Math.abs(sh) > 0.55 ? -1 : 1) / sq, g.s * sq); p.put(portrait(p, g.kind, blink), -48, -160); c.restore();
  }
}
/** A tongue of silk. */
function flame(p: Pen, x: number, y: number, w: number, h: number, t: number, cloth: Fabric, line = 5) {
  const s1 = sin(t) * w * 0.3, s2 = sin(t - 1.3) * w * 0.55, s3 = sin(t - 2.3) * w * 0.7; p.piece([[x - w * 0.5, y, 1], [x - w * 0.62, y - h * 0.3], [x - w * 0.3 + s1, y - h * 0.58], [x - w * 0.18 + s2, y - h * 0.8], [x + s3, y - h * 1.05, 1], [x + w * 0.24 + s2, y - h * 0.72], [x + w * 0.42 + s1, y - h * 0.5], [x + w * 0.64, y - h * 0.26], [x + w * 0.5, y, 1]], p.of(cloth), line, '', INK, 1.4);
}
/** Rolled-up socks for logs, scarves for flames. */
function fire(p: Pen, x: number, y: number, k: number, b: number) {
  const { c } = p, t = b * 5;
  if (k > 0.02) { flame(p, x - 30, y - 6, 44, 88 * k, t + 1, 'red'); flame(p, x + 32, y - 6, 46, 82 * k, t + 3.1, 'red'); flame(p, x, y - 4, 62, 128 * k, t, 'orange', 5.5); flame(p, x + 3, y - 2, 34, 76 * k, t + 2, 'yellow', 4); }
  for (const [dx, dy, r, h] of [[-36, 0, 17, 'tweed'], [36, 2, 17, 'blue'], [0, 6, 19, 'tweed']] as const) { p.oval(x + dx, y + dy, r * 1.35, r); c.fillStyle = p.of(h); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.arc(x + dx, y + dy, r * 0.55, 0.3, 5); c.stroke(); }
}
/** Warm in the middle, dark all around. `k` is how far the light reaches. */
function glow(p: Pen, x: number, y: number, r: number, b: number, dark = 0.86, steady = false) {
  const flicker = 0.035 * sin(b * 9) + 0.02 * sin(b * 23);
  if (steady) { p.stamp('firelight', 0, 0, 512, 512, (q) => glow(q, x, y, r * (0.965 + ((q.two - 3) / 17) * 0.035), 0, dark), flicker < -0.018 ? 0 : flicker < 0.018 ? 1 : 2); return; } // a fire that burns: three kinds of light will do
  const { c } = p, R = r * (1 + flicker), g = c.createRadialGradient(x, y, R * 0.18, x, y, R);
  g.addColorStop(0, 'rgba(40,6,30,0)'); g.addColorStop(0.55, `rgba(40,6,30,${dark * 0.32})`); g.addColorStop(1, `rgba(24,4,28,${dark})`);
  c.fillStyle = g; c.fillRect(-10, -330, 532, 860);
}

/** A small light in a large dark. */
function night(p: Pen, x: number, y: number, r: number, dark: number) { const { c } = p, g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,190,90,0.18)'); g.addColorStop(0.62, `rgba(40,8,30,${dark * 0.28})`); g.addColorStop(0.86, `rgba(24,8,30,${dark * 0.84})`); g.addColorStop(1, `rgba(21,11,31,${dark})`); c.fillStyle = g; c.fillRect(-10, -10, 532, 532); }

/** Eyes in the dark: what is dark by day shines. */
function eyes(p: Pen, x: number, y: number, gap: number, r: number, shut: number, lookX = 0) {
  const { c } = p;
  for (const s of [-1, 1]) { const X = x + s * gap + lookX; if (shut > 0.6) { c.strokeStyle = '#efe6ff'; c.lineWidth = r * 0.3; c.beginPath(); c.moveTo(X - r * 0.8, y); c.quadraticCurveTo(X, y + r * 0.35, X + r * 0.8, y); c.stroke(); continue; } p.oval(X, y, r, r * (1 - shut)); c.fillStyle = '#fffdf4'; c.fill(); c.fillStyle = '#1a1024'; for (let i = 0; i < 4; i++) { const q = PI / 4 + (i * PI) / 2 + s * 0.4; c.beginPath(); c.arc(X + cos(q) * r * 0.32 + lookX * 0.25, y + sin(q) * r * 0.32 * (1 - shut), r * 0.13, 0, 7); c.fill(); } }
}

/** Dark. Then somebody strikes a match. */
const FIRE = { x: 256, y: 408 }, BASE = 452, LEFT = 100, RIGHT = 414;
export function match(p: Pen, b: number) {
  const { c } = p, HX = LEFT, HY = BASE - 12;
  if (b < 3) {
    c.fillStyle = '#150b1f'; c.fillRect(0, 0, 512, 512);
    // The two buttons of the flap are still there. They are his own now.
    // On the way down to him they stop for a moment where one's own face is reflected in the glass.
    const m = soft(b, 0.3, 0.62), k = soft(b, 1.42, 1.72), blink = (b > 0.8 && b < 0.95) || (b > 1.12 && b < 1.24) ? 1 : 0, side = act(b, { v: 0 }, [[1.78, { v: -9 }, 0.12], [2.08, { v: 10 }, 0.16]]).v;
    if (b > 1.9) for (const [i, g] of GUESTS.entries()) { const on = 1.95 + (i < 1 ? 0 : 0.22 + rnd(i * 3) * 0.36); if (b > on && !(b > 2.62 && b < 2.78)) eyes(p, g.x + g.dir * 13 * g.s, g.y - 100 * g.s, 15 * g.s, 11 * g.s * snap(b, on, on + 0.12), 0, -2); }
    eyes(p, lerp(lerp(300, FACE.x, m), HX + 26, k), lerp(lerp(147, FACE.y, m), HY - 122, k), lerp(lerp(74, 20, m), 20, k), lerp(lerp(28, 12.5, m), 14.5, k), b > 2.62 && b < 2.78 ? 1 : blink, side * k);
    return;
  }
  const big = snap(b, 4.72, 5.2), flare = b < 4.7 ? snap(b, 3.0, 3.2) : 0, drop = seg(b, 4.35, 4.72), mx = lerp(258, FIRE.x, drop), my = lerp(316, FIRE.y - 8, drop * drop);
  p.put(hall(p)); p.at(125, 36, -0.02, 1, 1, () => p.put(sampler(p)));
  company(p, b, { stare: b < 7.0 }); p.veil('rgba(46,10,52,0.42)');
  fire(p, FIRE.x, FIRE.y, big * (1 + 0.1 * sway(b, 4.8, 1, 1.4, 1)), b);
  const old = act<Sock>(b, { ...SOCK_AT_REST, x: RIGHT, y: BASE + 6, s: 1.06, dir: -1, nod: 0.05, leg: 0.86, bow: 0.3, lean: 0.05 }, [[4.2, { nod: -0.42, lean: 0.22, foot: 1.14 }, 0.3], [5.0, { nod: 0.2, lean: 0, foot: 1 }, 0.35], [5.9, { nod: 0.05 }, 0.3]]);
  old.shut = b > 5.55 && b < 5.7 ? 1 : 0.22; sock(p, old, OLD, 7);
  const me = act<Sock>(b, { ...SOCK_AT_REST, x: HX, y: BASE, s: 1.0, nod: 0.1, leg: 0.95 }, [[3.02, { lean: -0.26, leg: 0.84, nod: 0.24, fat: 1.05 }, 0.12, 'rise'], [4.0, { lean: 0, leg: 0.98, nod: 0.02 }, 0.4], [4.74, { leg: 1.18, fat: 0.93, nod: 0.3, lean: -0.1 }, 0.12, 'rise'], [5.2, { leg: 0.96, fat: 1, nod: 0.15, lean: 0 }, 0.4], [5.85, { nod: 0.72, curl: 0.2 }, 0.3], [6.45, { face: 1, nod: 0 }, 0.2, 'even']]);
  me.shut = b > 6.85 && b < 7.0 ? 1 : 0; me.ex = sway(b, 4.74, 8, 1.3, 1); sock(p, me, PAIR, 7);
  if (b < 4.72) {
    const R = (70 + 142 * flare + 5 * sin(b * 40)) * (1 - 0.3 * drop); night(p, mx, my - 8, R, 0.99);
    for (const g of GUESTS) { const X = g.x + g.dir * 13 * g.s, Y = g.y - 100 * g.s, k = seg(hypot(X - mx, Y - my), R * 0.74, R * 0.98); if (k > 0.05) { c.globalAlpha = k; eyes(p, X, Y, 15 * g.s, 11 * g.s, 0, g.x < 256 ? 3 : -3); c.globalAlpha = 1; } }
  } else glow(p, FIRE.x, FIRE.y - 50, lerp(200, 420, big), b, 0.72, b > 5.4);
  if (b < 4.74) { // The match itself: a stick, a flame of yellow silk.
    p.at(mx, my, -0.5 + drop * 5, 1, 1, () => { p.cord([[0, 4], [30, 40]], 5, '#f0d2a0', 3.4, 0.3); if (flare > 0) flame(p, -2, 6, 20, 42 * flare, b * 9, 'yellow', 4); });
  }
}

/** A card: what is sewn into every shirt. Four signs, and nobody knows what they mean. */
function care(p: Pen, x: number, y: number, turn: number, s: number, sign: number, flip = 1) {
  const { c } = p;
  p.at(x, y, turn, s * flip, s, () => {
    p.piece([[-21, -30, 1], [21, -30, 1], [21, 30, 1], [-21, 30, 1]], p.of('white'), 5, '', INK, 0.5); if (flip < 0.2) return;
    c.strokeStyle = sign % 2 ? '#c9283a' : INK; c.lineWidth = 4; c.beginPath();
    if (sign === 0) { c.moveTo(-14, -9); c.lineTo(-9, 11); c.lineTo(9, 11); c.lineTo(14, -9); c.moveTo(-14, -5); c.quadraticCurveTo(-7, -11, 0, -5); c.quadraticCurveTo(7, 1, 14, -5); }
    else if (sign === 1) { c.moveTo(0, -14); c.lineTo(15, 12); c.lineTo(-15, 12); c.closePath(); }
    else if (sign === 2) { c.rect(-13, -13, 26, 26); c.moveTo(9, 0); c.arc(0, 0, 9, 0, 7); }
    else { c.moveTo(-15, 11); c.lineTo(15, 11); c.lineTo(11, -4); c.lineTo(-7, -4); c.quadraticCurveTo(-13, 2, -15, 11); c.moveTo(-4, -4); c.quadraticCurveTo(-2, -13, 11, -11); }
    c.stroke();
  });
}

/** They deal him in. He has only one card to show. */
export function cards(p: Pen, b: number) {
  const { c } = p, lift = soft(b, 6.55, 8.3), up = lift * 250;
  c.save(); c.translate(0, up); p.put(hall(p)); if (up > 0) { c.fillStyle = p.of('cave'); c.fillRect(0, -300, 512, 302); }
  p.at(125, 36, -0.02 + sway(b, 4.9, 0.05, 1, 1), 1, 1, () => p.put(sampler(p)));
  const no = b > 4.55 && b < 5.75 ? soft(b, 4.55, 4.75) * (1 - soft(b, 5.5, 5.75)) : 0;
  company(p, b, { stare: b > 3.3 && b < 5.9, shake: no, hop: b < 2.2 ? 0.8 : 0 }); p.veil('rgba(46,10,52,0.42)');
  fire(p, FIRE.x, FIRE.y, 1, b);
  const old = act<Sock>(b, { ...SOCK_AT_REST, x: RIGHT, y: BASE + 6, s: 1.06, dir: -1, nod: 0.05, leg: 0.86, bow: 0.3, lean: 0.05, shut: 0.22 }, [[0.3, { nod: -0.4 }, 0.15, 'even'], [0.5, { nod: 0.3 }, 0.12, 'snap'], [0.8, { nod: -0.4 }, 0.12, 'even'], [0.95, { nod: 0.3 }, 0.12, 'snap'], [1.3, { nod: -0.4 }, 0.12, 'even'], [1.45, { nod: 0.3 }, 0.12, 'snap'], [2.0, { nod: 0.05 }, 0.3], [4.6, { nod: -0.3, shut: 0.5 }, 0.4, 'soft'], [5.7, { nod: 0, bow: 0.1, leg: 1.0, shut: 0.1 }, 0.5], [6.3, { nod: 1.15, curl: 0.35, leg: 1.12, bow: -0.1 }, 0.35, 'snap'], [6.95, { nod: 0.95 }, 0.12], [7.1, { nod: 1.2 }, 0.14, 'snap'], [7.4, { nod: 0.95 }, 0.12], [7.55, { nod: 1.2 }, 0.14, 'snap']]);
  sock(p, old, OLD, 7);
  const me = act<Sock>(b, { ...SOCK_AT_REST, x: LEFT, y: BASE, s: 1.0, leg: 0.95, nod: -0.1 }, [[1.75, { nod: -0.62, bow: 0.2 }, 0.3], [2.65, { nod: 0, bow: 0 }, 0.25], [2.95, { leg: 0.78, fat: 1.12, nod: -0.15 }, 0.2, 'rise'], [3.2, { leg: 1.5, fat: 1.06, nod: 0.12, lean: 0.04, bow: -0.08, curl: 0.3 }, 0.3, 'snap'], [4.95, { leg: 0.9, fat: 1, nod: -0.7, curl: -0.3, bow: 0.25, shut: 0.35 }, 0.6, 'soft'], [6.0, { nod: 0.1, shut: 0, bow: 0 }, 0.25], [6.7, { nod: 1.15, curl: 0.3, leg: 1.08 }, 0.35]]);
  // The stripe, and how he feels about it.
  sock(p, me, PAIR, 7);
  const shine = soft(b, 3.4, 3.6) * (1 - soft(b, 4.6, 4.9)); if (shine > 0) for (let i = 0; i < 9; i++) { const a = i < 5 ? -0.7 + i * 0.35 : PI - 0.5 + (i - 5) * 0.35, r0 = 46 + 6 * sin(b * 7 + i), r1 = r0 + 30; p.rush([[LEFT + 4 + cos(a) * r0, 384 + sin(a) * r0], [LEFT + 4 + cos(a) * r1, 384 + sin(a) * r1]], 5, `rgba(255,244,190,${shine})`, 9, 7); }
  // Three cards for him. He puts them down again.
  for (const [i, at] of [0.52, 0.97, 1.47].entries()) { const k = seg(b, at, at + 0.42), away = soft(b, 2.6, 2.85); if (k <= 0) continue; const x1 = 166 + i * 31, y1 = 430 + Math.abs(i - 1) * 5; care(p, lerp(lerp(340, x1, k), 158 + i * 40, away), lerp(lerp(350, y1, k) - sin(k * PI) * 70, 462 - i * 4, away), lerp((1 - k) * 9 + (i - 1) * 0.24, 1.25 + i * 0.5, away), 1.08, [2, 1, 3][i]); }
  // The hands of the others.
  for (const [x, y, s, n] of [[336, 440, 0.98, 3], [204, 296, 0.5, 3], [308, 296, 0.5, 2]] as const) for (let i = 0; i < n; i++) care(p, x + (i - (n - 1) / 2) * 25 * s, y + Math.abs(i - (n - 1) / 2) * 6 * s, (i - (n - 1) / 2) * 0.26, s, (i + n) % 4, 1);
  glow(p, FIRE.x, FIRE.y - 50, 420, b, 0.72, up === 0);
  // Up there: light in squares.
  if (lift > 0.02) { grid(p, 256, -118, 1, 0.2 + 0.8 * lift); }
  c.restore();
}

/** The mesh of the lint trap, half as wide and high as `w`, `h`, pushed up in the middle by `bulge`. */
function mesh(p: Pen, w: number, h: number, bulge: number) {
  const { c } = p, n = 7, push = (u: number, v: number): [number, number] => { const d = hypot(u, v), k = bulge * Math.exp(-(d * d) / 1500); return [u + u * k * 0.5, v - k * 26]; };
  c.strokeStyle = '#5a6488'; c.lineWidth = 4; c.beginPath();
  for (let i = 1; i < n * 2; i++) { const u = -w + (i * w) / n; for (let j = 0; j <= 8; j++) { const q = push(u, -h + (j * h) / 4); if (j) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } } for (let i = 1; i < n; i++) { const v = -h + (i * 2 * h) / n; for (let j = 0; j <= 14; j++) { const q = push(-w + (j * w) / 7, v); if (j) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } } c.stroke();
}
/** Fluff in its corners: that is what it is there for. */
const FLUFF = [[-104, 46, 13], [-84, 54, 10], [100, 49, 12], [78, 55, 8], [-108, -44, 9], [106, -46, 11], [20, 56, 7]] as const;
/** The lint trap from below. `behind` draws whoever is already on the other side. */
function grid(p: Pen, x: number, y: number, s: number, light: number, bulge = 0, behind?: () => void) {
  const { c } = p, w = 116, h = 58;
  p.at(x, y, 0, s, s, () => {
    const g = c.createRadialGradient(0, 0, 20, 0, 0, 250); g.addColorStop(0, `rgba(235,246,255,${0.75 * light})`); g.addColorStop(1, 'rgba(235,246,255,0)'); c.fillStyle = g; c.fillRect(-260, -260, 520, 520);
    p.piece([[-w - 13, -h - 13, 1], [w + 13, -h - 13, 1], [w + 13, h + 13, 1], [-w - 13, h + 13, 1]], '#b9c2d8', 7, '', INK, 0.6);
    c.fillStyle = '#ffffff'; c.fillRect(-w, -h, w * 2, h * 2);
    if (behind) { c.save(); c.beginPath(); c.rect(-w, -h, w * 2, h * 2); c.clip(); c.scale(1 / s, 1 / s); c.translate(-x, -y); behind(); c.restore(); c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(-w, -h, w * 2, h * 2); }
    mesh(p, w, h, bulge); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-w, -h, w * 2, h * 2);
    for (const [a, v, r] of FLUFF) { c.beginPath(); for (let i = 0; i < 4; i++) { const q = i * 1.7 + a, X = a + cos(q) * r * 0.6, Y = v + sin(q) * r * 0.45; c.moveTo(X + r * 0.72, Y); c.arc(X, Y, r * 0.72, 0, 7); } c.strokeStyle = 'rgba(70,80,120,0.7)'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#dfe6f4'; c.fill(); }
  });
}

/** Snow of lint: tufts, large and soft. None falls in front of a face, `clear` says where those are. */
export function lint(p: Pen, b: number, n: number, near = 1, seed = 0, clear: readonly (readonly [number, number])[] = []) {
  const { c } = p;
  for (let i = 0; i < n; i++) { const z = rnd(seed + i * 4), y = ((rnd(seed + i * 4 + 1) * 600 + b * (16 + z * 26) * near) % 600) - 44, u = rnd(seed + i * 4 + 2), x = (near > 1 ? (i % 2 ? u * 120 - 10 : 512 - u * 120 + 10) : u * 540 - 14) + sin(b * 0.7 + i) * (8 + z * 12), r = (4 + z * 8) * near, a = clear.reduce((o, q) => Math.min(o, seg(hypot(q[0] - x, q[1] - y), 62, 118)), 1); if (a <= 0) continue; c.globalAlpha = a; c.fillStyle = z > 0.5 ? '#ffffff' : '#e3ebf8'; c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * 1.7 + i, X = x + cos(a) * r * 0.55, Y = y + sin(a) * r * 0.45; c.moveTo(X + r * 0.7, Y); c.arc(X, Y, r * 0.7, 0, 7); } c.fill(); c.strokeStyle = 'rgba(120,140,190,0.35)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r * 0.8, 0.6 + i, 2.2 + i); c.stroke(); } c.globalAlpha = 1;
}
/** White as far as the eye goes: sheets, with the lint on them. */
export const white = (p: Pen) => p.kept('white', (q) => { const { c } = q; c.fillStyle = q.of('snow'); c.fillRect(0, 0, 512, 512); const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(176,196,236,0.55)'); g.addColorStop(1, 'rgba(236,242,252,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); q.piece([[-30, 318], [80, 300], [210, 312], [330, 298], [440, 310], [542, 300], [542, 560, 1], [-30, 560, 1]], q.of('white'), 0, 'rgba(150,175,225,0.45)'); q.line([[-20, 317], [80, 300], [210, 312], [330, 298], [440, 310], [532, 300]], 3, 'rgba(90,110,170,0.55)'); folds(q, [[-20, 392, 300, 420, 20, 26], [230, 470, 540, 410, -20, 30]], 'rgba(120,145,205,0.16)', 'rgba(120,145,205,0.30)'); });

/** Up the drawstring and through the lint trap. Then it is quiet. */
export function trap(p: Pen, b: number) {
  const { c } = p;
  if (b < 4.35) {
    // The shaft: he climbs like a caterpillar, cuff after toe.
    const n = seg(b, -0.6, 3.1) * 5, step = floor(n), f = n - step, reach = f < 0.5 ? snap(f, 0, 0.42) : 1, pull = f < 0.5 ? 0 : leap(f, 0.5, 0.95), climb = (step + pull) * 40, cam = climb * 0.72, gs = lerp(0.52, 1.12, soft(b, 0.2, 3.4)), gy = lerp(64, 92, soft(b, 0.2, 3.4)), squeeze = soft(b, 3.2, 3.9);
    c.fillStyle = p.of('cave'); c.fillRect(0, 0, 512, 512); c.save(); c.translate(0, (cam * 1.62) % 84); c.strokeStyle = 'rgba(30,8,30,0.4)'; c.lineWidth = 12; for (let y = -120; y < 560; y += 84) { c.beginPath(); c.moveTo(-10, y + 40); c.quadraticCurveTo(256, y - 14, 522, y + 40); c.stroke(); } c.restore();
    { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(200,220,255,0.30)'); g.addColorStop(0.4, 'rgba(30,8,40,0.25)'); g.addColorStop(1, 'rgba(20,4,28,0.86)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); }
    const y = 452 - climb + cam, sw = 7 * sin(b * 2.2), rope: Q[] = [[256, gy + 68 * gs], [256 + sw * 0.4, (gy + y) / 2], [256 + sw, y - 60], [256 + sw * 2.2, y + 70], [256 + sw * 3, y + 150]];
    const o: Sock = { ...SOCK_AT_REST, s: 0.98, x: 252 + sw * 1.4, y: y + 14, leg: 0.72 + 0.5 * (reach - pull), fat: 1.12 - 0.2 * (reach - pull), nod: 1.05 + 0.2 * (reach - pull), curl: 0.3, bow: 0.22 - 0.16 * (reach - pull), lean: 0.02 };
    if (squeeze > 0) { o.leg = lerp(o.leg, 1.75, squeeze); o.fat = lerp(o.fat, 0.66, squeeze); o.nod = lerp(1.3, 1.5, squeeze); o.curl = 0.3 * (1 - squeeze); o.bow = lerp(0.2, 0, squeeze); o.y = lerp(o.y, gy + 232, squeeze); o.gape = 0.4; o.foot = 1.2; }
    // Through one of the holes, thin as a finger: what is beyond it one sees through the mesh.
    const push = seg(b, 3.8, 4.3), hole = gy - 14; if (push > 0) o.y -= push * push * 310;
    grid(p, 256, gy, gs, 0.9, squeeze * 1.6, push > 0 ? () => { sock(p, { ...o }, PAIR, 7); } : undefined);
    p.cord(rope, 9, '#fff0d0', 4.4, 0.4); { const [x, Y] = rope[4]; p.piece([[x - 11, Y - 6, 1], [x + 11, Y - 6, 1], [x + 9, Y + 26, 1], [x - 9, Y + 26, 1]], '#ffd84a', 5); }
    const rx = 25, ring = (a: number, e: number) => { c.beginPath(); c.ellipse(o.x + 1, hole, rx, 8, 0, a, e); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#7d88ab'; c.lineWidth = 5; c.stroke(); };
    if (push > 0) { p.oval(o.x + 1, hole, rx, 8); c.fillStyle = '#ffffff'; c.fill(); ring(PI, PI * 2); c.save(); c.beginPath(); c.rect(-20, hole, 560, 700); c.clip(); }
    sock(p, o, PAIR, 7); if (push > 0) { c.restore(); ring(0, PI); }
    if (b > 4.2) p.veil(`rgba(255,255,255,${soft(b, 4.2, 4.36)})`);
    return;
  }
  // White.
  p.put(white(p)); lint(p, b, 34, 1);
  const pop = snap(b, 4.75, 5.05), o = act<Sock>(b, { ...SOCK_AT_REST, x: 256, y: 418 + 120 * (1 - pop), s: 0.7, nod: 0.5, leg: 1.1 }, [[5.05, { leg: 0.9, nod: 0.12 }, 0.35], [5.75, { dir: -1, nod: 0.16 }, 0.25, 'even'], [6.35, { dir: 1, nod: 0.3 }, 0.25, 'even'], [6.9, { nod: 0.85, curl: 0.25 }, 0.5, 'soft']]);
  faced(o); o.shut = b > 7.45 && b < 7.6 ? 1 : 0;
  if (pop > 0) { c.save(); c.beginPath(); c.rect(-20, -20, 560, 434); c.clip(); sock(p, o, PAIR, 8); c.restore(); p.piece([[196, 420], [214, 402], [242, 406], [262, 398], [288, 406], [310, 402], [322, 420], [300, 432], [220, 432]], p.of('white'), 0, ''); p.line([[196, 420], [214, 402], [242, 406], [262, 398], [288, 406], [310, 402], [322, 420]], 3.4, 'rgba(90,110,170,0.75)'); }
  if (b > 4.75 && b < 5.5) for (let i = 0; i < 7; i++) { const k = (b - 4.75) / 0.75, a = -2.7 + i * 0.38; p.oval(256 + cos(a) * 110 * k, 408 + sin(a) * 90 * k + 90 * k * k, 9 - 4 * k, 8 - 4 * k); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = 'rgba(90,110,170,0.6)'; c.lineWidth = 2; c.stroke(); }
  lint(p, b, 9, 2.1, 500, [[256, 350]]);
  if (b < 4.75) p.veil(`rgba(255,255,255,${1 - soft(b, 4.36, 4.75)})`);
}
export { look, THREAD };
export type { Key };
