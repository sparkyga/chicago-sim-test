import { BLACK, BLUE, BROWN, type Crayon, crayons, GRAY, GREEN, ORANGE, PEACH, PINK, RED, SKY, VIOLET, YELLOW } from './crayon';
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
export function train(c: C, y: number) {
  const b = 1212, me = kid({ x: 868, y: 1128, h: 150, hair: BROWN, tails: true, dress: RED, arms: [[-0.24, 0.24], [0.25, 0.26]] });
  const car = (x: number, w: number): P[] => [[x, y + 116], [x + 12, y + 104], [x + w - 12, y + 102], [x + w, y + 114], [x + w + 1, y + 214], [x, y + 216]];
  const wing = (s: number): P[] => { const x = 470 + s * 26, u = (a: number, b: number): P => [x + s * a, y + b]; return [u(0, 108), u(34, 58), u(96, 14), u(186, -4), u(176, 22), u(158, 32), u(154, 50), u(130, 54), u(122, 72), u(94, 76), u(84, 94), u(56, 98)]; };
  crayons(c, 11, (k) => {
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
export function mirage(c: C, y: number) {
  const g = y + 34, sea = 1110, T: [number, number, number, string, number][] = [[150, 74, 168, BROWN, 2], [238, 62, 236, GRAY, 2], [314, 88, 150, RED, 3], [418, 92, 318, GRAY, 0], [526, 66, 196, VIOLET, 2], [606, 84, 270, BLUE, 0], [704, 72, 136, GREEN, 2], [790, 86, 210, ORANGE, 3]];
  const panes = (x: number, w: number, h: number, n: number, f: (q: P[]) => void) => { for (let v = 0; v < Math.floor((h - 22) / 36); v++) for (let u = 0; u < n; u++) { const a = x + 11 + (u * (w - 16)) / n, b = g + 20 + v * 36; f([[a, b], [a + 15, b], [a + 15, b + 19], [a, b + 19]]); } };
  crayons(c, 21, (k) => {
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
export { BLACK, PINK };
