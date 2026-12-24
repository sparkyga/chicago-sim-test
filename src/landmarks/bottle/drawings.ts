import { BLACK, BLUE, BROWN, type Crayon, crayons, GRAY, GREEN, ORANGE, PEACH, PINK, RED, SKY, VIOLET, YELLOW } from './crayon';
import { PAGE } from './paper';
import { type C, dice, lay, pull, write } from './pencil';

/** What Winnie drew below each letter, in page units (see paper.ts), from `y` down to the end of the page. What is important is large. */
const { sin, cos, PI, max, abs } = Math;
type P = [number, number];
const GRAPHITE = '#3b3d44';

/** Words and arrows in pencil, on top of the wax. */
function label(c: C, seed: number, list: [string, number, number, number?][], arrows: P[][] = []) {
  const r = dice(seed);
  lay(c, 'pencil', (q) => {
    q.fillStyle = GRAPHITE;
    for (const [s, x, y, size = 40] of list) write(q, s, x, y, { size, width: size * 0.095, r, wild: 1.2 });
    for (const a of arrows) {
      const [b, e] = a.slice(-2), t = Math.atan2(e[1] - b[1], e[0] - b[0]), tip = (d: number): P => [e[0] - cos(t + d) * 17, e[1] - sin(t + d) * 17];
      pull(q, curve(a), 3.8, r); pull(q, [e, tip(0.55)], 3.8, r); pull(q, [e, tip(-0.6)], 3.8, r);
    }
  });
}
const curve = (a: P[], n = 12): P[] => { if (a.length < 3) return [a[0], [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], a[1]]; const [p, q, s] = a; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * p[0] + 2 * u * t * q[0] + t * t * s[0], u * u * p[1] + 2 * u * t * q[1] + t * t * s[1]]; }); };
const wave = (x0: number, x1: number, y: number, h: number, l: number): P[] => { const out: P[] = []; for (let x = x0, i = 0; x <= x1; x += l / 2, i++) out.push([x, y + (i % 2 ? -h : h * 0.4)]); return out; };

interface Kid { x: number; y: number; h: number; hair: string; dress?: string; shirt?: string; arms: [P, P]; legs?: [P, P]; mouth?: 'smile' | 'o' | 'flat' | 'grim'; tails?: boolean; bald?: boolean; face?: string }
/** Somebody made of a circle, a triangle and five sticks. (x, y) is where the feet stand, arms and legs are given from the shoulder and the hip in shares of the height. */
function kid(o: Kid): [(k: Crayon) => void, (k: Crayon) => void] {
  const { x, y, h } = o, head: P = [x, y - h * 0.80], R = h * 0.155, neck: P = [x, y - h * 0.63], hip: P = [x, y - h * 0.32], at = (p: P, [u, v]: P): P => [p[0] + u * h, p[1] - v * h];
  const legs = o.legs ?? [[-0.09, -0.32], [0.09, -0.32]];
  return [(k) => {
    k.fill(Array.from({ length: 14 }, (_, i): P => [head[0] + cos(i * 0.449) * R, head[1] + sin(i * 0.449) * R]), PEACH, { gap: 8, w: 9, spill: 2 });
    if (o.dress) k.fill([neck, [x + h * 0.19, y - h * 0.26], [x - h * 0.19, y - h * 0.26]], o.dress, { gap: 9, w: 11, a: 1.3, spill: 2 });
    if (o.shirt) k.fill([[x - h * 0.10, neck[1]], [x + h * 0.10, neck[1]], [x + h * 0.11, hip[1]], [x - h * 0.11, hip[1]]], o.shirt, { gap: 9, w: 11, a: 0.2, spill: 2 });
  }, (k) => {
    const w = max(5, h * 0.045);
    k.ring(head[0], head[1], R, R, BLACK, w * 0.8);
    if (!o.bald) { const n = 9; for (let i = 0; i < n; i++) { const a = PI * (1.06 + (i / (n - 1)) * 0.88), p: P = [head[0] + cos(a) * R, head[1] + sin(a) * R]; k.line([p, [p[0] + cos(a) * R * 0.34, p[1] + sin(a) * R * 0.3 + (o.tails ? 0 : -2)]], o.hair, w); } }
    if (o.tails) for (const s of [-1, 1]) k.line([[head[0] + s * R * 0.9, head[1] - R * 0.35], [head[0] + s * R * 1.75, head[1] - R * 0.2], [head[0] + s * R * 1.9, head[1] + R * 0.75]], o.hair, w * 1.5);
    if (o.dress) k.line([[neck[0], neck[1]], [x + h * 0.2, y - h * 0.25], [x - h * 0.2, y - h * 0.255], [neck[0] - 1, neck[1] + 2]], o.dress, w * 0.9); else if (!o.shirt) k.line([neck, hip], BLACK, w); else k.line(`${x - h * 0.10},${neck[1]}^ ${x + h * 0.10},${neck[1]}^ ${x + h * 0.11},${hip[1]}^ ${x - h * 0.11},${hip[1]}^ ${x - h * 0.10},${neck[1]}`, o.shirt, w * 0.8);
    const foot: P = [x, y - h * (o.dress ? 0.27 : 0.32)];
    for (const l of legs) { const e = at(foot, [l[0], l[1] + (o.dress ? 0.05 : 0)]); k.line([[foot[0] + l[0] * h * 0.45, foot[1]], e, [e[0] + h * 0.055 * (l[0] < 0 ? -1 : 1), e[1] - 1]], BLACK, w); }
    for (const a of o.arms) { const s = Math.sign(a[0]) || 1, p: P = [neck[0] + s * h * 0.03, neck[1] + h * 0.05], e = at(p, a); k.line([p, e], BLACK, w); for (const t of [-0.5, 0.05, 0.6]) { const q = Math.atan2(e[1] - p[1], e[0] - p[0]) + t; k.line([e, [e[0] + cos(q) * h * 0.05, e[1] + sin(q) * h * 0.05]], BLACK, w * 0.6, 1); } }
    for (const s of [-1, 1]) k.dot(head[0] + s * R * 0.38, head[1] - R * 0.12, w * 1.05, BLACK);
    const m = head[1] + R * 0.38;
    if (o.mouth === 'o') k.ring(head[0], m + R * 0.1, R * 0.24, R * 0.28, RED, w * 0.7); else if (o.mouth === 'flat') k.line([[head[0] - R * 0.35, m + 2], [head[0] + R * 0.35, m]], RED, w * 0.7); else if (o.mouth === 'grim') k.line([[head[0] - R * 0.42, m + R * 0.24], [head[0], m - R * 0.02], [head[0] + R * 0.42, m + R * 0.24]], RED, w * 0.7); else k.line([[head[0] - R * 0.45, m - R * 0.12], [head[0], m + R * 0.28], [head[0] + R * 0.45, m - R * 0.14]], RED, w * 0.7);
  }];
}

/** 1. A train with wings, seen from Bridgman. */
export function* train(c: C, y: number) {
  const b = 1212, me = kid({ x: 868, y: 1128, h: 150, hair: BROWN, tails: true, dress: RED, arms: [[-0.24, 0.24], [0.25, 0.26]] });
  const car = (x: number, w: number): P[] => [[x, y + 116], [x + 12, y + 104], [x + w - 12, y + 102], [x + w, y + 114], [x + w + 1, y + 214], [x, y + 216]];
  const wing = (s: number): P[] => { const x = 470 + s * 26, u = (a: number, b: number): P => [x + s * a, y + b]; return [u(0, 108), u(34, 58), u(96, 14), u(186, -4), u(176, 22), u(158, 32), u(154, 50), u(130, 54), u(122, 72), u(94, 76), u(84, 94), u(56, 98)]; };
  yield* crayons(c, 11, (k) => {
    k.fill([[36, b + 16], [980, b + 10], [982, 1290], [34, 1290]], BLUE, { a: 0.05, gap: 15, w: 17 });
    k.fill([[715, b + 8], [760, 1160], [838, 1126], [905, 1124], [985, 1152], [985, b + 10]], YELLOW, { a: -0.45, gap: 13 });
    k.fill([[34, b + 10], [34, 1182], [232, 1180], [250, b + 6]], GREEN, { a: 0.2, gap: 13 });
    k.fill(car(262, 196), RED, { a: -1.1, gap: 13 }); k.fill(car(474, 206), RED, { a: -1.0, gap: 13 });
    for (const x of [283, 340, 398, 494, 552, 616]) { const w = x === 616 ? 48 : 42, q: P[] = [[x + 1, y + 124], [x + w - 1, y + 123], [x + w, y + 169], [x, y + 169]]; k.bare(q); k.fill(q, x === 616 ? SKY : YELLOW, { a: 0.8, gap: 10, w: 11, spill: 0 }); }
    for (const s of [-1, 1]) k.fill(wing(s), s < 0 ? SKY : SKY, { a: s * 0.5, gap: 13 });
    k.fill(Array.from({ length: 16 }, (_, i): P => [905 + cos(i * 0.3927) * 52, y + 34 + sin(i * 0.3927) * 50]), YELLOW, { a: 0.6, gap: 11 });
    k.fill([[102, 1038], [136, 1038], [136, 1180], [102, 1180]], GRAY, { a: 1.4 });
    me[0](k);
  }, (k) => {
    // Chicago: three houses. One has horns.
    k.box(44, 1084, 44, 98, BLACK, { line: 8 }); k.box(100, 1034, 38, 148, BLACK, { line: 8 }); k.box(150, 1112, 40, 70, BROWN, { line: 8 });
    k.line('110,1034 109,992', BLACK, 6); k.line('129,1034 131,986', BLACK, 6);
    for (const [x, y0, n] of [[58, 1104, 3], [76, 1104, 3], [112, 1058, 4], [127, 1058, 4], [162, 1130, 2], [178, 1130, 2]]) for (let i = 0; i < n; i++) k.dot(x, y0 + i * 27, 9, YELLOW);
    // Water.
    k.line(wave(36, 980, b + 12, 11, 92), BLUE, 11); k.line(wave(90, 930, b + 50, 7, 110), SKY, 9);
    k.line([[715, b + 6], [760, 1160], [838, 1126], [905, 1124], [985, 1152]], ORANGE, 10);
    // The train.
    for (const [x, w] of [[262, 196], [474, 206]]) {
      k.line(`${x},${y + 214}^ ${x + 1},${y + 116} ${x + 14},${y + 103} ${x + w - 14},${y + 101} ${x + w},${y + 116} ${x + w + 1},${y + 213}^ ${x - 2},${y + 216}`, BLACK, 11);
      for (const q of [0.22, 0.76]) { k.ring(x + w * q, y + 228, 17, 17, BLACK, 9); k.dot(x + w * q, y + 228, 8, BLACK); }
    }
    k.line(`458,${y + 196} 474,${y + 194}`, BLACK, 11);
    // Everybody looks out.
    for (const [x, m] of [[283, 0], [340, 1], [398, 0], [494, 1], [552, 0]]) {
      k.box(x, y + 124, 42, 45, BLACK, { line: 6 });
      for (const s of [13, 28]) k.dot(x + s, y + 140, 6, BLACK); if (m) k.ring(x + 21, y + 155, 4.5, 5, RED, 5); else k.line([[x + 12, y + 152], [x + 21, y + 158], [x + 31, y + 151]], RED, 5, 1);
    }
    k.box(616, y + 120, 48, 52, BLACK, { line: 6 }); // the driver has a cap
    for (const s of [632, 648]) k.dot(s, y + 146, 6, BLACK); k.line([[630, y + 158], [640, y + 163], [651, y + 157]], RED, 5, 1); k.line(`624,${y + 135} 660,${y + 134}`, BLUE, 8, 1);
    k.dot(690, y + 196, 17, YELLOW);
    for (const s of [-1, 1]) { const w = wing(s); k.line(w.concat([w[0]]), BLUE, 10, 2); }
    for (const [a, e] of [[150, 226], [176, 244], [160, 238]] as P[]) k.line([[a - 8, y + 128 + (a % 7) * 14], [e, y + 126 + (a % 7) * 14]], GRAY, 7);
    // The sun has a face.
    k.ring(905, y + 34, 54, 52, ORANGE, 10);
    for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, o = 70, e = 96 + (i % 2) * 16; k.line([[905 + cos(a) * o, y + 34 + sin(a) * o], [905 + cos(a) * e, y + 34 + sin(a) * e]], i % 2 ? YELLOW : ORANGE, 10); }
    for (const s of [-1, 1]) k.dot(905 + s * 17, y + 24, 9, BLACK); k.line([[882, y + 44], [905, y + 60], [929, y + 42]], RED, 8);
    me[1](k);
    // Whoever is on the other side. She does not know the face.
    k.line('236,1166 235,1118', BLACK, 7); k.line('208,1112 235,1130 262,1108', BLACK, 7); k.line('220,1204 236,1164 254,1203', BLACK, 7); k.ring(235, 1088, 29, 30, BLACK, 7);
  });
  label(c, 12, [['?', 224, 1107, 40], ['YOU', 270, 1186, 40], ['ME', 738, 1052, 46]], [[[800, 1044], [822, 1048], [838, 1062]]]);
}

/** 2. The city hangs upside down, and a fish looks at it. */
export function* mirage(c: C, y: number) {
  const g = y + 34, sea = 1110, T: [number, number, number, string, number][] = [[150, 74, 168, BROWN, 2], [238, 62, 236, GRAY, 2], [314, 88, 150, RED, 3], [418, 92, 318, GRAY, 0], [526, 66, 196, VIOLET, 2], [606, 84, 270, BLUE, 0], [704, 72, 136, GREEN, 2], [790, 86, 210, ORANGE, 3]];
  const panes = (x: number, w: number, h: number, n: number, f: (q: P[]) => void) => { for (let v = 0; v < Math.floor((h - 22) / 36); v++) for (let u = 0; u < n; u++) { const a = x + 11 + (u * (w - 16)) / n, b = g + 20 + v * 36; f([[a, b], [a + 15, b], [a + 15, b + 19], [a, b + 19]]); } };
  yield* crayons(c, 21, (k) => {
    k.fill([[118, g - 26], [930, g - 30], [930, g + 4], [118, g + 6]], GREEN, { a: 0.05, gap: 12 });
    T.forEach(([x, w, h, col, n], i) => { k.fill([[x, g], [x + w, g], [x + w * (i === 3 ? 0.8 : 1), g + h], [x + w * (i === 3 ? 0.2 : 0), g + h]], col, { a: i % 2 ? 1.2 : -0.9, gap: 16 });
      if (n) panes(x, w, h, n, (q) => { k.bare(q); k.fill(q, YELLOW, { gap: 8, w: 9, spill: 0 }); }); });
    k.fill([[40, sea + 12], [975, sea + 6], [976, 1290], [38, 1290]], BLUE, { a: 0.04, gap: 17, w: 17 });
    const f = fish(500, 1206, 1.12); k.bare(f); k.fill(f, ORANGE, { a: -0.5, gap: 13 });
    const e = Array.from({ length: 14 }, (_, i): P => [594 + cos(i * 0.449) * 31, 1184 + sin(i * 0.449) * 31]); k.bare(e);
  }, (k) => {
    k.line([[118, g + 4], [420, g], [930, g + 2]], GREEN, 11);
    T.forEach(([x, w, h, col], i) => {
      const e = i === 3 ? 0.2 : 0;
      k.line(`${x},${g}^ ${x + w * e},${g + h}^ ${x + w * (1 - e)},${g + h + 2}^ ${x + w},${g}`, i === 3 || col === BLACK ? BLACK : col, 10);
    });
    // The tall black one with the crosses, and its two horns, which point at the water.
    for (let i = 0; i < 4; i++) { const f = (q: number, s: number): P => { const v = g + 14 + q * 72, e = 0.2 * ((v - g) / 318); return [418 + 92 * (s ? 1 - e : e), v]; }; k.line([f(i, 0), f(i + 1, 1)], BLACK, 7); k.line([f(i, 1), f(i + 1, 0)], BLACK, 7); k.line([f(i + 1, 0), f(i + 1, 1)], BLACK, 6); }
    k.line([[449, g + 320], [450, g + 372]], BLACK, 7); k.line([[478, g + 320], [476, g + 366]], BLACK, 7);
    k.line([[648, g + 270], [648, g + 318]], BLUE, 7);
    // A bird that has noticed, and a tree that has not.
    k.line('898,968 914,982 928,970 944,984 960,968', BLACK, 7);
    k.line(`884,${g + 4} 884,${g + 34}`, BROWN, 12); k.ring(884, g + 58, 28, 26, GREEN, 13); k.ring(886, g + 56, 14, 12, GREEN, 13);
    k.line(wave(40, 975, sea + 6, 12, 96), BLUE, 11); k.line(wave(70, 340, sea + 62, 7, 104), SKY, 9); k.line(wave(700, 950, sea + 84, 7, 104), SKY, 9);
    const f = fish(500, 1206, 1.12); k.line(f.concat([f[0]]), RED, 10, 2);
    k.ring(594, 1184, 31, 31, BLACK, 8); k.dot(598, 1166, 20, BLACK); // it looks up
    k.ring(646, 1212, 8, 10, RED, 7); for (const x of [462, 500, 538]) k.line([[x + 6, 1168], [x - 9, 1204], [x + 6, 1240]], RED, 7);
  });
  label(c, 22, [['?', 676, 1172, 58]]);
}
const fish = (x: number, y: number, s: number): P[] => [[-168, -52], [-120, -14], [-70, -44], [10, -62], [88, -54], [138, -14], [142, 6], [96, 44], [18, 58], [-66, 36], [-118, 12], [-166, 50], [-150, 2]].map(([u, v]) => [x + u * s, y + v * abs(s)]);
const ring = (x: number, y: number, a: number, b = a, n = 16): P[] => Array.from({ length: n }, (_, i): P => [x + cos((i / n) * 2 * PI) * a, y + sin((i / n) * 2 * PI) * b]);

/** 3. Pete, hopping. */
export function* pete(c: C, y: number) {
  const g = 1200, x = 370, h = 430, top = max(y + 16, 590), H = g - 46 - top, s = H / h;
  const at = (u: number, v: number): P => [x + u * s, g - 46 - v * s];
  yield* crayons(c, 31, (k) => {
    k.fill([[40, g + 4], [610, g], [600, g + 42], [44, g + 46]], YELLOW, { a: 0.08, gap: 14 });
    k.fill([[640, g + 34], [975, g + 28], [976, 1290], [600, 1290]], BLUE, { a: 0.04, gap: 15, w: 16 });
    k.fill([at(-70, 262), at(66, 264), at(74, 128), at(-78, 126)], GREEN, { a: 0.3, gap: 14 });
    k.fill([at(-76, 128), at(72, 130), at(62, 84), at(4, 80), at(-2, 100), at(-14, 82), at(-70, 84)], BLUE, { a: 1.2, gap: 13 });
    k.fill(ring(...at(-2, 348), 74 * s, 78 * s), PEACH, { a: -0.5, gap: 13 });
    // The shoe he still has.
    k.fill([at(-66, 22), at(-20, 24), at(30, 10), at(34, -8), at(-66, -8)], RED, { a: 0.1, gap: 10, w: 12 });
    // And the one he has not.
    k.fill([[724, 1176], [764, 1172], [796, 1192], [852, 1200], [860, 1224], [726, 1222]], RED, { a: 0.12, gap: 10, w: 12 });
  }, (k) => {
    const w = 10;
    k.line([[40, g + 2], [320, g - 3], [612, g + 1]], ORANGE, 10); k.line(wave(628, 978, g + 34, 10, 88), BLUE, 11);
    k.ring(...at(-2, 348), 75 * s, 79 * s, BLACK, w);
    for (let i = 0; i < 9; i++) { const a = PI * (1.12 + i * 0.095), p: P = [at(-2, 348)[0] + cos(a) * 74 * s, at(-2, 348)[1] + sin(a) * 78 * s]; k.line([p, [p[0] + cos(a) * 30 * s + (i % 2 ? 8 : -6), p[1] + sin(a) * 34 * s]], BROWN, 11); }
    // He is not happy about it.
    k.line([at(-42, 382), at(-14, 366)], BLACK, 10); k.line([at(40, 384), at(12, 367)], BLACK, 10);
    k.dot(...at(-24, 352), 14, BLACK); k.dot(...at(22, 352), 14, BLACK);
    k.line([at(-34, 304), at(-2, 322), at(32, 304)], RED, 10);
    k.line(`${at(-70, 262)}^ ${at(66, 264)}^ ${at(76, 126)}^ ${at(-80, 126)}^ ${at(-71, 264)}`.replace(/ \^/g, '^'), GREEN, w);
    k.line([at(-68, 246), at(-120, 208), at(-150, 236)], BLACK, w); k.line([at(66, 248), at(126, 220), at(152, 256)], BLACK, w); // arms out, for the balance
    for (const [u, v] of [[-150, 236], [152, 256]]) for (const d of [-16, 0, 15]) k.line([at(u, v), at(u + (u < 0 ? -18 : 18), v + 14 + d)], BLACK, 7, 1);
    k.line([at(-40, 84), at(-38, 46), at(-42, 20)], BLACK, w + 1); // the leg he stands on
    k.line([at(38, 84), at(66, 56), at(36, 34)], BLACK, w + 1); k.line([at(36, 34), at(74, 26), at(92, 34)], BLACK, w); // and the other one, with toes
    for (let i = 0; i < 5; i++) k.ring(...at(92 + i * 9, 36 - i * 4), 5.5 * s, 6 * s, BLACK, 6);
    k.line([at(-66, 24), at(-20, 26), at(32, 10), at(36, -8), at(-68, -8), at(-67, 24)], BLACK, 8); for (const u of [-30, -14]) k.line([at(u, 22), at(u + 8, 8)], '#fbf8ef', 5);
    // Where he has been.
    for (const [a, b] of [[60, 178], [178, 288]] as P[]) k.line([[a, g - 14], [(a + b) / 2, g - 96], [b, g - 14]], GRAY, 7);
    for (const u of [-96, 96]) k.line([at(u, -2), at(u * 1.22, 14)], GRAY, 7);
    // A shoe on its way.
    k.line('724,1176 764,1172 796,1192 852,1200 860,1224 726,1222 724,1176', BLACK, 8); k.line([[770, 1180], [784, 1172]], BLACK, 5); k.line([[784, 1187], [797, 1178]], BLACK, 5);
    k.line([[880, 1192], [912, 1190]], GRAY, 7); k.line([[884, 1210], [928, 1210]], GRAY, 7);
  });
  label(c, 32, [['PETE', at(176, 392)[0], at(176, 392)[1], 56], ['SHOE', 716, 1098, 40], ['LEFT', 722, 1140, 32]], [[[at(170, 392)[0], at(170, 398)[1]], [at(140, 400)[0], at(140, 400)[1]], [at(104, 372)[0], at(104, 372)[1]]], [[812, 1118], [838, 1132], [826, 1172]]]);
}

/** 4. A mouth as big as the beach, and what comes out of it. */
export function* bagel(c: C) {
  const g = 1192, k0 = 1.2, X = 252, Y = g - 176 * k0, F = (u: number, v: number): P => [X + u * k0, Y + v * k0];
  const word: [string, number, number, number, string][] = [['B', 478, g - 8, 118, BROWN], ['A', 574, g - 170, 112, ORANGE], ['G', 676, g - 276, 118, RED], ['E', 790, g - 330, 108, VIOLET], ['L', 886, g - 318, 110, GREEN]];
  yield* crayons(c, 41, (k) => {
    k.fill([[36, g + 12], [36, g - 34], [180, g - 44], [430, g - 24], [470, g + 10]], YELLOW, { a: -0.3, gap: 13 });
    k.fill([[36, g + 22], [976, g + 16], [978, 1290], [34, 1290]], BLUE, { a: 0.04, gap: 15, w: 16 });
    k.fill(ring(X, Y, 168 * k0, 150 * k0, 24), PEACH, { a: -0.6, gap: 16 });
    const m = ring(...F(4, 28), 122 * k0, 92 * k0, 22); k.bare(m); k.fill(m, BLACK, { a: 0.1, gap: 11, w: 14, spill: 1 });
    const t = [F(-74, 92), F(-30, 60), F(40, 58), F(84, 88), F(30, 114), F(-34, 114)]; k.bare(t); k.fill(t, PINK, { gap: 11, w: 13, spill: 1 });
    for (let i = 0; i < 6; i++) { const u = -82 + i * 30, v = -42 - 14 * sin((i / 5) * PI); k.bare([F(u, v), F(u + 25, v - 1), F(u + 24, v + 28), F(u + 1, v + 29)]); }
    k.fill([[850, g + 12], [884, g - 8], [976, g - 14], [978, g + 14]], YELLOW, { a: 0.1, gap: 12 });
  }, (k) => {
    k.line([[36, g - 30], [180, g - 42], [430, g - 22], [470, g + 10]], ORANGE, 10); k.line(wave(420, 978, g + 18, 11, 90), BLUE, 11);
    k.ring(X, Y, 170 * k0, 152 * k0, BLACK, 12); k.ring(...F(4, 28), 125 * k0, 95 * k0, RED, 17);
    k.dot(...F(-52, -96), 20, BLACK); k.dot(...F(50, -98), 20, BLACK); // there is not much room left for eyes
    for (const q of [-1, 1]) { k.line([F(q * 128, -104), F(q * 184, -122), F(q * 202, -34)], BROWN, 20); k.line([F(q * 136, -92), F(q * 178, -100), F(q * 188, -46)], BROWN, 16); k.line([F(q * 160, -128), F(q * 172, -98)], RED, 13); }
    for (let i = 0; i < 9; i++) { const a = PI * (1.2 + i * 0.075); k.line([F(cos(a) * 168, sin(a) * 150), F(cos(a) * 196, sin(a) * 178)], BROWN, 13); }
    for (const [a, b] of [[0, 0], [-3, 26], [-9, 54]]) k.line([F(180 + a, 14 + b), F(204 + a, 6 + b * 1.1)], GRAY, 7);
    word.forEach(([ch, x, v, z, col], i) => BIG[ch].forEach((q) => k.line(q.map(([u, w]): P => [x + (u * z) / 100 + (w * (i - 1.5) * 2.4) / 100, v - (w * z) / 100]), col, 18, 1.5)));
    // The B is heavy.
    k.line([[516, g - 188], [520, g - 140]], GRAY, 7); k.line([[540, g - 176], [542, g - 138]], GRAY, 7);
    // Mr. Abbott does not think so.
    const a = kid({ x: 914, y: g - 10, h: 150, hair: GRAY, shirt: VIOLET, arms: [[-0.2, -0.08], [0.2, -0.08]], mouth: 'flat' }), e = g - 10 - 150 * 0.80; a[0](k); a[1](k);
    for (const q of [-1, 1]) k.ring(914 + q * 9.5, e - 3, 10, 10, BLACK, 5); k.line([[898, g - 82], [914, g - 75], [932, g - 82]], BLACK, 7, 1);
  });
  label(c, 42, [['MR. ABBOTT', 694, g - 178, 30]], [[[838, g - 180], [862, g - 184], [884, g - 162]]]);
}
/** Capitals as somebody draws them who has room: strokes in shares of their height. */
const BIG: Record<string, P[][]> = {
  B: [[[8, 100], [6, 50], [8, 0]], [[8, 100], [58, 94], [60, 58], [10, 52]], [[10, 52], [72, 48], [70, 4], [8, 0]]],
  A: [[[4, 0], [20, 50], [38, 100]], [[38, 100], [56, 50], [72, 0]], [[16, 36], [60, 37]]],
  G: [[[68, 84], [42, 101], [10, 78], [6, 34], [32, 0], [66, 12], [70, 44]], [[70, 44], [44, 44]]],
  E: [[[62, 100], [8, 98]], [[8, 98], [7, 50], [8, 2]], [[8, 2], [64, 0]], [[8, 52], [52, 53]]],
  L: [[[10, 100], [8, 50], [9, 2]], [[9, 2], [62, 1]]],
};

/** 5. One exclamation mark, as tall as the page, colored in. */
export function* mark(c: C) {
  const x = 520, body: P[] = [[x - 92, 96], [x - 40, 72], [x + 52, 74], [x + 100, 98], [x + 78, 460], [x + 44, 826], [x - 34, 828], [x - 70, 460]], dot = ring(x + 4, 1010, 92, 88, 18);
  yield* crayons(c, 51, (k) => { k.fill(body, RED, { a: -0.95, gap: 17, w: 20 }); k.fill(body, RED, { a: 0.5, gap: 46, w: 17 }); k.fill(dot, RED, { a: -0.9, gap: 16, w: 19 }); }, (k) => { k.line(body.concat([body[0]]), RED, 15, 4); k.ring(x + 4, 1010, 94, 90, RED, 15); });
  label(c, 52, [['the rest is on the back', 268, 1238, 44]], [[[778, 1222], [836, 1216], [884, 1226]]]);
}

/** Two dots and a very long line. */
export function* line(c: C, y: number) {
  const v = (y + 1290) / 2 + 30, a = 84, b = 930, r = dice(61);
  // Drawn along a ruler that was too short: it had to be moved once.
  lay(c, 'pencil', (q) => { q.fillStyle = GRAPHITE; pull(q, [[a, v], [300, v - 0.6], [566, v - 1.2]], 5, r, { shake: 0.12 }); pull(q, [[560, v + 4], [760, v + 3], [b, v + 2]], 5, r, { shake: 0.12 }); });
  yield* crayons(c, 62, (k) => { k.fill(ring(a, v, 30, 29), BLUE, { gap: 9, w: 12, spill: 1 }); k.fill(ring(b, v + 2, 30, 29), RED, { gap: 9, w: 12, spill: 1 }); }, (k) => { k.ring(a, v, 31, 30, BLUE, 9); k.ring(b, v + 2, 31, 30, RED, 9); });
  label(c, 63, [['YOU', a - 34, v - 56, 46], ['ME', b - 40, v - 54, 46], ['54 MILES', 402, v - 26, 46]]);
}

/** 6. The plan. By now she has an idea what somebody looks like over there: like somebody with a hat. */
export function* plan(c: C, y: number, end: number) {
  const g = end - 60, H = 286, me = kid({ x: 830, y: g - 96, h: H, hair: BROWN, tails: true, dress: RED, arms: [[-0.27, 0.05], [0.22, -0.17]] }), you = kid({ x: 172, y: g - 12, h: H, hair: BLACK, shirt: GREEN, arms: [[-0.22, -0.17], [0.27, 0.07]], bald: true });
  const hx = 172, hv = g - 12 - H * 0.80 - H * 0.055, hat: P[] = [[hx - 52, hv], [hx - 48, hv - 42], [hx - 18, hv - 72], [hx + 20, hv - 72], [hx + 48, hv - 42], [hx + 52, hv]];
  // Lamps: where each hand is.
  const A: P = [172 + H * 0.33, g - 12 - H * 0.63 - H * 0.04], B: P = [830 - H * 0.33, g - 96 - H * 0.63 - H * 0.02], mid = 492;
  yield* crayons(c, 71, (k) => {
    k.fill([[40, y + 6], [972, y], [972, y + 150], [700, y + 196], [420, y + 172], [40, y + 214]], '#3a3f7a', { a: 0.06, gap: 15, w: 18 });
    for (const [x, v] of STARS) k.bare(ring(x, y + v * 2.2, 19));
    k.fill([[40, g + 14], [972, g + 8], [972, g + 50], [40, g + 54]], BLUE, { a: 0.03, gap: 14, w: 16 });
    k.fill([[40, g + 10], [40, g - 12], [270, g - 12], [306, g + 8]], GREEN, { a: 0.2, gap: 12 }); k.fill([[600, g + 8], [690, g - 48], [780, g - 94], [890, g - 96], [972, g - 66], [972, g + 8]], YELLOW, { a: -0.4, gap: 13 });
    you[0](k); k.bare(hat); k.fill(hat, BLUE, { a: 0.1, gap: 10, w: 12, spill: 1 }); { const q: P[] = [[hx - 51, hv - 13], [hx + 51, hv - 13], [hx + 49, hv - 37], [hx - 49, hv - 37]]; k.bare(q); k.fill(q, '#a9adb4', { a: 0.02, gap: 7, w: 9, spill: 0 }); } me[0](k);
  }, (k) => {
    for (const [x, v0] of STARS) { const v = v0 * 2.2; k.line([[x - 12, y + v], [x + 12, y + v]], YELLOW, 7, 1); k.line([[x, y + v - 12], [x, y + v + 12]], YELLOW, 7, 1); }
    k.line(wave(40, 972, g + 10, 9, 92), BLUE, 10); k.line([[600, g + 6], [690, g - 48], [780, g - 94], [890, g - 96], [972, g - 66]], ORANGE, 10);
    you[1](k); me[1](k);
    k.line(hat, BLUE, 9, 1); k.dot(hx, hv - 82, 26, BLUE);
    // Light goes in straight lines. Mr. Abbott said so too.
    for (const d of [-34, 0, 34]) { k.line([[A[0] + 14, A[1] + d * 0.12], [mid - 14, A[1] - 34 + d]], YELLOW, 10, 1.5); k.line([[B[0] - 14, B[1] + d * 0.12], [mid + 14, B[1] + 48 + d]], YELLOW, 10, 1.5); }
    k.line([[A[0] - 8, A[1]], [A[0] + 12, A[1]]], BLACK, 19, 1); k.line([[B[0] - 12, B[1]], [B[0] + 8, B[1]]], BLACK, 19, 1);
    for (let i = 0; i < 3; i++) { k.dot(326 + i * 58, A[1] - 11 - i * 11, 23, ORANGE); k.dot(690 - i * 58, B[1] + 18 + i * 15, 23, ORANGE); }
  });
  label(c, 72, [['YOU', 44, hv - 112, 44], ['ME', 884, g - 96 - H * 0.98, 46], ['1', 318, A[1] - 38, 36], ['2', 374, A[1] - 52, 36], ['3', 432, A[1] - 66, 36], ['1', 684, B[1] - 14, 36], ['2', 624, B[1], 36], ['3', 566, B[1] + 14, 36], ['first', 330, A[1] + 66, 38], ['then', 590, B[1] + 118, 38]]);
}
const STARS: P[] = [[92, 40], [236, 58], [372, 30], [548, 50], [690, 28], [826, 54], [930, 34]];

/** The postcard: a lighthouse, printed a long time ago in five colors that did not quite meet. */
export function lighthouse(c: C, h: number) {
  const { w } = PAGE, r = dice(77), m = 34, x = 640, base = h - 190;
  c.save(); c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 14); c.clip(); c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
  c.save(); c.beginPath(); c.rect(m, m, w - 2 * m, h - 2 * m); c.clip();
  const sky = c.createLinearGradient(0, m, 0, base + 30); sky.addColorStop(0, '#4f93b8'); sky.addColorStop(0.55, '#bcd9cf'); sky.addColorStop(0.86, '#f7cf98'); sky.addColorStop(1, '#f2a877'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fbeccb'; for (const [a, b, s] of [[190, 150, 1], [360, 230, 0.66], [866, 190, 0.8]]) for (const [u, v, q] of [[-56, 8, 30], [-18, -8, 42], [30, -2, 37], [66, 10, 24]]) { c.beginPath(); c.ellipse(a + u * s, b + v * s, q * s * 1.25, q * s * 0.7, 0, 0, 7); c.fill(); }
  c.fillStyle = '#2f7c93'; c.fillRect(0, base, w, h); c.fillStyle = '#58a3ad'; for (let i = 0; i < 46; i++) { const v = base + 8 + (i / 46) ** 1.4 * 170, l = 30 + r() * 120; c.fillRect(r() * w - 40, v, l, 2 + (i / 46) * 5); } c.fillStyle = '#f9dfae'; for (let i = 0; i < 12; i++) c.fillRect(150 + r() * 160 - 60, base + 6 + i * 12, 60 + r() * 70, 3.4);
  // Rocks, house, tower. The red plate sits two hairs too far to the right.
  c.fillStyle = '#8d8371'; c.beginPath(); c.moveTo(396, h); c.lineTo(430, base + 74); c.lineTo(512, base + 30); c.lineTo(590, base + 12); c.lineTo(740, base + 8); c.lineTo(850, base + 20); c.lineTo(w, base - 6); c.lineTo(w, h); c.fill();
  c.fillStyle = '#6c6456'; for (let i = 0; i < 26; i++) { const a = 440 + r() * 540, b = base + 40 + r() * 130; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 26 + r() * 30, b - 10); c.lineTo(a + 60 + r() * 20, b + 14); c.lineTo(a + 14, b + 20); c.fill(); }
  c.fillStyle = '#6f9a5b'; c.beginPath(); c.moveTo(560, base + 18); c.quadraticCurveTo(700, base - 14, 1000, base - 16); c.lineTo(1000, base + 16); c.quadraticCurveTo(760, base + 12, 560, base + 18); c.fill();
  const T = base - 340; c.fillStyle = '#fbf7ea'; c.beginPath(); c.moveTo(x - 56, base + 10); c.lineTo(x - 34, T); c.lineTo(x + 34, T); c.lineTo(x + 56, base + 10); c.fill(); c.fillStyle = 'rgba(70,110,130,0.34)'; c.beginPath(); c.moveTo(x + 10, base + 10); c.lineTo(x + 8, T); c.lineTo(x + 34, T); c.lineTo(x + 56, base + 10); c.fill();
  c.fillStyle = '#c53d2c'; c.fillRect(x - 45 + 3, T - 14, 92, 15); c.fillRect(x - 22 + 3, T - 62, 46, 48); c.beginPath(); c.moveTo(x - 34 + 3, T - 62); c.lineTo(x + 3, T - 98); c.lineTo(x + 40, T - 62); c.fill(); c.fillStyle = '#ffe9a6'; c.fillRect(x - 14, T - 54, 30, 33);
  c.globalAlpha = 0.45; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x, T - 38); c.lineTo(x + q * 700, T - 118); c.lineTo(x + q * 700, T + 34); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = '#fbf7ea'; c.fillRect(806, base - 70, 124, 76); c.fillStyle = '#c53d2c'; c.beginPath(); c.moveTo(797, base - 70); c.lineTo(870, base - 122); c.lineTo(944, base - 70); c.fill(); c.fillStyle = '#4d7f95'; for (const a of [824, 888]) c.fillRect(a, base - 48, 22, 28);
  c.fillStyle = '#3c5a66'; for (const [a, b] of [[x - 12, T + 70], [x - 12, T + 170], [x - 12, T + 262]]) c.fillRect(a, b, 18, 26);
  c.restore();
  // Its lettering.
  c.save(); c.translate(262, 356); c.rotate(-0.07); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const [t, v, z, st] of [['Greetings from', -74, 58, 'italic 700'], ['LAKE ERIE', 6, 104, '900']] as const) { const f = `${st} ${z}px Georgia, 'Times New Roman', 'DejaVu Serif', serif`; c.font = f; const q = min(1, 440 / (c.measureText(t).width || 1)); c.font = f.replace(`${z}px`, `${z * q}px`); c.strokeStyle = '#27485a'; c.lineWidth = 13; c.strokeText(t, 5, v + 5); c.strokeStyle = '#fbf7ea'; c.lineWidth = 8; c.strokeText(t, 0, v); c.fillStyle = '#c53d2c'; c.fillText(t, 0, v); } c.restore();
  worn(c, h, r); c.restore();
}
const { min } = Math;
const worn = (c: C, h: number, r: () => number) => { const { w } = PAGE; for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '90,70,40'},${0.05 + r() * 0.09})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); } c.strokeStyle = 'rgba(255,252,240,0.65)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(w - 92, 0); c.lineTo(w, 74); c.stroke(); c.strokeStyle = 'rgba(110,90,60,0.3)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(w - 90, 0); c.lineTo(w, 76); c.stroke(); };

/** Its back, printed for people who write addresses. Whoever comes by bottle needs none, but a stamp is a stamp. */
export function* back(c: C, h: number) {
  const { w } = PAGE, r = dice(78);
  c.save(); c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 14); c.clip(); c.fillStyle = '#f4eedc'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(70,96,110,0.75)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "700 34px Georgia, 'Times New Roman', 'DejaVu Serif', serif"; c.fillText('POST CARD', 420, 52); c.font = "italic 400 19px Georgia, 'Times New Roman', 'DejaVu Serif', serif"; c.fillText('A lighthouse on Lake Erie, Ohio', 420, 84);
  c.strokeStyle = 'rgba(70,96,110,0.55)'; c.lineWidth = 2; c.strokeRect(822, 36, 134, 158);
  worn(c, h, r);
  // The stamp has been drawn, with teeth and all.
  yield* crayons(c, 81, (k) => { k.fill([[838, 128], [940, 126], [940, 178], [838, 180]], BLUE, { a: 0.05, gap: 11, w: 12, spill: 1 }); k.fill([[872, 84], [900, 84], [904, 142], [868, 142]], GREEN, { a: 1.3, gap: 9, w: 10, spill: 1 }); }, (k) => { const z: P[] = []; for (let i = 0; i < 9; i++) z.push([832 + i * 14.5, 48 + (i % 2) * 7]); for (let i = 0; i < 10; i++) z.push([948 - (i % 2) * 6, 52 + i * 14.5]); for (let i = 0; i < 9; i++) z.push([946 - i * 14, 186 - (i % 2) * 7]); for (let i = 0; i < 10; i++) z.push([832 + (i % 2) * 6, 184 - i * 14.6]); k.line(z, RED, 6, 1); k.line('876,142 872,110 880,96 880,76 893,76 893,96 902,110 898,142', BLACK, 6, 1); k.line(wave(838, 944, 136, 5, 34), BLUE, 7, 1); });
  c.restore();
}
