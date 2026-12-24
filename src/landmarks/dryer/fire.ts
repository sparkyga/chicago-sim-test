import { act, cos, type Fabric, floor, folds, hypot, INK, type Key, leap, lerp, max, type Pen, PI, type Q, rnd, seg, sin, snap, soft, sway, THREAD } from './cloth';
import { faced, HEART, type Kind, look, missing, PAIR, type Sock, sock, SOCK_AT_REST } from './cast';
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
/** Portraits take their time. The film has them painted one by one before it begins. */
export const SITTINGS = WARDROBE.flatMap((_, i) => [false, true].map((shut) => (p: Pen) => { portrait(p, i, shut); }));
/** Draws them all. */
function company(p: Pen, b: number, o: { from?: number; to?: number; /** Beats since they began to shake their heads, for two slow shakes. */ shake?: number; hop?: number; /** Beats at which they turn to the newcomer, and back to the fire. */ stare?: readonly [number, number] } = {}) {
  const { c } = p;
  for (const g of GUESTS) {
    if (g.y < (o.from ?? 0) || g.y >= (o.to ?? 999)) continue;
    const beat = b + g.phase * 0.5, blink = (beat * 0.37 + g.phase * 7) % 1 > 0.94, sq = 1 + 0.035 * sin(b * PI * 2 + g.phase * 6), late = g.phase * 0.4, seen = o.stare ? soft(b, o.stare[0] + late, o.stare[0] + late + 0.45) * (1 - soft(b, o.stare[1] + late, o.stare[1] + late + 0.45)) : 0, no = (o.shake ?? 0) - (g.y > 280 ? 0.12 : 0), turn = lerp(g.dir, g.x < 96 ? 1 : -1, seen) * (no > 0 && no < 1.5 ? cos((no / 0.75) * PI * 2) : 1), dir = (turn < 0 ? -1 : 1) * max(0.32, Math.abs(turn)); // a head that turns is narrow for a moment
    c.save(); c.translate(g.x, g.y - (o.hop ?? 0) * max(0, sin((b + g.phase * 0.25) * PI * 2)) * 7); c.scale((g.s * dir) / sq, g.s * sq); p.put(portrait(p, g.kind, blink), -48, -160); c.restore();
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
  company(p, b, { stare: [-9, 6.6] }); p.veil('rgba(46,10,52,0.42)');
  fire(p, FIRE.x, FIRE.y, big * (1 + 0.1 * sway(b, 4.8, 1, 1.4, 1)), b);
  const old = act<Sock>(b, { ...SOCK_AT_REST, x: RIGHT, y: BASE + 6, s: 1.06, dir: -1, nod: 0.05, leg: 0.86, bow: 0.3, lean: 0.05 }, [[4.2, { nod: -0.42, lean: 0.22, foot: 1.14 }, 0.3], [5.0, { nod: 0.2, lean: 0, foot: 1 }, 0.35], [5.9, { nod: 0.05 }, 0.3]]);
  old.shut = b > 5.55 && b < 5.7 ? 1 : 0.22; sock(p, old, OLD, 7);
  const me = act<Sock>(b, { ...SOCK_AT_REST, x: HX, y: BASE, s: 1.0, nod: 0.1, leg: 0.95 }, [[3.02, { lean: -0.26, leg: 0.84, nod: 0.24, fat: 1.05 }, 0.12, 'rise'], [4.0, { lean: 0, leg: 0.98, nod: 0.02 }, 0.4], [4.74, { leg: 1.18, fat: 0.93, nod: 0.3, lean: -0.1 }, 0.12, 'rise'], [5.2, { leg: 0.96, fat: 1, nod: 0.15, lean: 0 }, 0.4], [5.85, { nod: 0.72, curl: 0.2 }, 0.3], [6.45, { face: 1, nod: 0 }, 0.2, 'even']]);
  me.shut = b > 6.85 && b < 7.0 ? 1 : 0; me.ex = sway(b, 4.74, 8, 1.3, 1); sock(p, me, PAIR, 7);
  if (b < 4.72) {
    const R = (70 + 142 * flare + 5 * sin(b * 40)) * (1 - 0.3 * drop); night(p, mx, my - 8, R, 0.99);
    for (const g of GUESTS) { const X = g.x + g.dir * 13 * g.s, Y = g.y - 100 * g.s, k = seg(hypot(X - mx, Y - my), R * 0.74, R * 0.98); if (k > 0.05) { c.globalAlpha = k; eyes(p, X, Y, 15 * g.s, 11 * g.s, 0, g.x < 256 ? 3 : -3); c.globalAlpha = 1; } }
    if (flare < 0.3) eyes(p, HX + 26, HY - 122, 20, 14.5, 0, 4);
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

/** A bit of yarn, red and white. There is only one pair of socks it can be from. */
export function yarn(p: Pen, x: number, y: number, turn: number, s = 1) {
  const { c } = p; p.at(x, y, turn, s, s, () => { const o = p.path([[-34, 5], [-24, -9], [-9, -5], [0, 8], [12, 9], [21, -5], [36, -7]], false, 0.6); c.strokeStyle = INK; c.lineWidth = 14; c.stroke(o); c.strokeStyle = '#fffaf0'; c.lineWidth = 8.4; c.stroke(o); c.strokeStyle = '#dc2f2b'; c.lineCap = 'butt'; c.setLineDash([7, 8]); c.stroke(o); c.setLineDash([]); c.lineCap = 'round'; });
}

/** They deal him in. He makes the sign that somebody has to answer, and nobody here can. Then something comes down from above. */
export function cards(p: Pen, b: number) {
  const { c } = p, lift = soft(b, 6.5, 7.6), up = lift * 224, near = 1 + 0.2 * soft(b, 1.7, 3.1) - 0.2 * soft(b, 6.5, 7.4), in1 = 16 * soft(b, 1.7, 3.1);
  c.save(); c.translate(256, 420); c.scale(near, near); c.translate(-256, -420 + up); p.put(hall(p)); if (up > 0) { c.fillStyle = p.of('cave'); c.fillRect(0, -300, 512, 302); }
  p.at(125, 36, -0.02 + sway(b, 4.1, 0.05, 1, 1), 1, 1, () => p.put(sampler(p)));
  company(p, b, { stare: [2.5, 5.7], shake: b - 3.75, hop: b < 1.8 ? 0.8 : 0 }); p.veil(`rgba(46,10,52,${0.42 + 0.16 * soft(b, 1.7, 3.0) - 0.16 * soft(b, 6.5, 7.2)})`);
  fire(p, FIRE.x, FIRE.y, 1, b);
  // The old one deals, looks, and has to shake his head: a sock shakes the whole foot. Then he knows where that came from.
  const old = act<Sock>(b, { ...SOCK_AT_REST, x: RIGHT, y: BASE + 6, s: 1.06, dir: -1, nod: 0.05, leg: 0.86, bow: 0.3, lean: 0.05, shut: 0.22 }, [[0.2, { nod: -0.4 }, 0.12, 'even'], [0.34, { nod: 0.3 }, 0.12, 'snap'], [0.6, { nod: -0.4 }, 0.12, 'even'], [0.74, { nod: 0.3 }, 0.12, 'snap'], [1.0, { nod: -0.4 }, 0.12, 'even'], [1.14, { nod: 0.3 }, 0.12, 'snap'], [1.6, { nod: 0.05 }, 0.3], [3.15, { nod: 0.2, leg: 0.95, bow: 0.15, shut: 0 }, 0.35], [3.65, { nod: 0, shut: 0.3 }, 0.15], [5.2, { nod: -0.15, leg: 0.86 }, 0.35, 'soft'], [5.55, { nod: 0.7, shut: 0, bow: 0 }, 0.25, 'snap'], [6.28, { nod: 1.15, curl: 0.35, leg: 1.12, bow: -0.1 }, 0.3, 'snap'], [6.95, { nod: 0.95 }, 0.12], [7.1, { nod: 1.2 }, 0.14, 'snap'], [7.4, { nod: 0.95 }, 0.12], [7.55, { nod: 1.2 }, 0.14, 'snap']]);
  old.x -= in1; if (b > 3.72 && b < 5.24) old.face = [0.5, 1, 1, 0.5, 0, 0][floor((b - 3.75) * 8 + 0.01) % 6] ?? 0;
  sock(p, old, OLD, 7);
  const me = act<Sock>(b, { ...SOCK_AT_REST, x: LEFT, y: BASE, s: 1.0, leg: 0.95, nod: -0.1 }, [[1.3, { nod: -0.62, bow: 0.2 }, 0.3], [2.05, { nod: 0.05, bow: 0 }, 0.25], [2.45, { leg: 0.78, fat: 1.12, nod: -0.15 }, 0.2, 'rise'], [2.72, { ...HEART, leg: 1.2, fat: 1, shut: -1, lean: 0.06 }, 0.3, 'snap'], [4.55, { shut: 0, nod: 0.68 }, 0.16], [5.02, { leg: 0.86, nod: -0.7, curl: -0.3, foot: 1, lean: 0, bow: 0.25, shut: 0.35 }, 0.42, 'soft'], [6.1, { leg: 0.78 }, 0.1, 'even'], [6.22, { nod: 0.16, shut: 0, bow: 0, leg: 0.95 }, 0.22, 'snap'], [6.5, { nod: 1.15, curl: 0.3, leg: 1.08 }, 0.3]]);
  me.x += in1; me.ex = sway(b, 4.55, 7, 1.2, 1) + sway(b, 6.1, 7, 1.5, 1.2);
  const nose = sock(p, me, PAIR, 7); missing(p, me, me.x + 44, soft(b, 2.95, 3.3) * (1 - soft(b, 4.55, 4.9)));
  // Three cards for him. He has no use for them.
  for (const [i, at] of [0.36, 0.76, 1.16].entries()) { const k = seg(b, at, at + 0.4), away = soft(b, 2.0, 2.25); if (k <= 0) continue; const x1 = 166 + i * 31, y1 = 430 + Math.abs(i - 1) * 5; care(p, lerp(lerp(340, x1, k), 158 + i * 40, away), lerp(lerp(350, y1, k) - sin(k * PI) * 70, 462 - i * 4, away), lerp((1 - k) * 9 + (i - 1) * 0.24, 1.25 + i * 0.5, away), 1.08, [2, 1, 3][i]); }
  // The hands of the others.
  for (const [x, y, s, n] of [[336 - in1, 440, 0.98, 3], [204, 296, 0.5, 3], [308, 296, 0.5, 2]] as const) for (let i = 0; i < n; i++) care(p, x + (i - (n - 1) / 2) * 25 * s, y + Math.abs(i - (n - 1) / 2) * 6 * s, (i - (n - 1) / 2) * 0.26, s, (i + n) % 4, 1);
  glow(p, FIRE.x, FIRE.y - 50, 420, b, 0.72, up === 0 && near < 1.001);
  // It sails down as a leaf does, left and right, and comes to rest on his nose.
  if (b > 4.95) { const k = seg(b, 4.95, 6.1), rest = b >= 6.1, w = sin(k * PI * 3) * (1 - k * 0.55); if (!rest) yarn(p, lerp(236, nose.toe[0] - 10, k) + w * 52, lerp(96, nose.toe[1] - 22, k) + 12 * cos(k * PI * 6), w * 0.5, 1.12); else yarn(p, nose.toe[0] - 14, nose.toe[1] - 20 + 3 * sway(b, 6.1, 1, 2, 2), -me.nod! * 0.6 + 0.1, 1.12); }
  // Up there: light in squares.
  if (lift > 0.02) { grid(p, 256, -160, 0.52, 0.2 + 0.8 * lift); }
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
  // Something moves down there. A toe. All of him.
  const o = act<Sock>(b, { ...SOCK_AT_REST, x: 206, y: 552, s: 0.7, nod: 1.0, leg: 0.9 }, [[4.78, { y: 482 }, 0.14, 'even'], [5.0, { y: 404, leg: 1.16, nod: 0.6 }, 0.2, 'rise'], [5.22, { y: 418, leg: 0.9, nod: 0.12 }, 0.3], [5.75, { dir: -1, nod: 0.16 }, 0.25, 'even'], [6.35, { dir: 1, nod: 0.3 }, 0.25, 'even'], [6.9, { nod: 0.85, curl: 0.25 }, 0.5, 'soft']]);
  faced(o); o.shut = b > 7.45 && b < 7.6 ? 1 : 0;
  if (b > 4.5) { c.save(); c.beginPath(); c.rect(-20, -20, 560, 434); c.clip(); sock(p, o, PAIR, 8); c.restore(); const h = soft(b, 4.5, 4.86) + 0.45 * sin(seg(b, 4.55, 5.1) * PI); c.save(); c.translate(0, 424); c.scale(1, max(0.02, h)); c.translate(0, -424); const m: Q[] = [[146, 420], [164, 402], [192, 406], [212, 398], [238, 406], [260, 402], [272, 420]]; p.piece([...m, [250, 432], [170, 432]], p.of('white'), 0, ''); p.line(m, 3.4, 'rgba(90,110,170,0.75)'); c.restore(); }
  if (b > 5.0 && b < 5.7) for (let i = 0; i < 7; i++) { const k = (b - 5.0) / 0.7, a = -2.7 + i * 0.38; p.oval(206 + cos(a) * 110 * k, 408 + sin(a) * 90 * k + 90 * k * k, 9 - 4 * k, 8 - 4 * k); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = 'rgba(90,110,170,0.6)'; c.lineWidth = 2; c.stroke(); }
  lint(p, b, 9, 2.1, 500, [[206, 350], [396, 290]]);
  if (b < 4.75) p.veil(`rgba(255,255,255,${1 - soft(b, 4.36, 4.75)})`);
}
export { look, THREAD };
export type { Key };
