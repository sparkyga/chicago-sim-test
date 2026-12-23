import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { dice, mix } from '../halls/form';

/** One picture holds all twelve paintings, two rows of six, and under them the four words of the frieze. Pixels. */
export const ART = { size: 2048, cell: 940, words: [1884, 84] as const, names: [1972, 72] as const };
const W = ART.size / 6, H = ART.cell;
type C = CanvasRenderingContext2D;
type P = [number, number];
const { sin, cos, PI } = Math;

const INK = '#2a2230', IVORY = '#f0e4c9', GOLD = '#d9a441', SKINS = [['#e8b98f', '#c48a62'], ['#a86d45', '#7e4b2e'], ['#d79a70', '#ab6b47'], ['#7a4a30', '#573220']];
const ROBE: Record<string, [string, string]> = { blue: ['#3f6ea8', '#274a7a'], red: ['#c2543a', '#8f3527'], gold: ['#e0ae52', '#b27a2c'], green: ['#6f9a6a', '#456b47'], white: ['#f2ead6', '#c9bca0'], wine: ['#8f3a4c', '#622436'], slate: ['#6f7f95', '#49566b'], brown: ['#9a6d45', '#6d4a2c'], teal: ['#3d8a86', '#245e5c'] };

const poly = (c: C, p: P[], fill: string) => { c.fillStyle = fill; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const line = (c: C, p: P[], w: number, col: string) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const dot = (c: C, x: number, y: number, r: number, col: string, ry = r, turn = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry, turn, 0, PI * 2); c.fill(); };
const wash = (c: C, y0: number, y1: number, stops: string[]) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); };
/** Rolling land: a line of hills with a darker edge. */
function hills(c: C, y: number, amp: number, col: string, edge: string, seed: number, foot = H) {
  const r = dice(seed), a = r() * 6, b = r() * 6, at = (x: number) => y + sin(x * 0.011 + a) * amp + sin(x * 0.027 + b) * amp * 0.4;
  c.beginPath(); c.moveTo(0, foot); for (let x = 0; x <= W; x += 6) c.lineTo(x, at(x)); c.lineTo(W, foot); c.closePath(); c.fillStyle = col; c.fill();
  c.strokeStyle = edge; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 6) c.lineTo(x, at(x)); c.stroke();
  return at;
}
/** Sun or moon with flat rays, as in posters of the time. */
function rays(c: C, x: number, y: number, r: number, n: number, col: string, far = 1100, a0 = 0) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * PI * 2, w = PI / n / 1.9; c.beginPath(); c.moveTo(x + cos(a) * r, y + sin(a) * r); c.lineTo(x + cos(a - w) * far, y + sin(a - w) * far); c.lineTo(x + cos(a + w) * far, y + sin(a + w) * far); c.fill(); } }
function tree(c: C, x: number, y: number, h: number, leaf: string[], seed: number, w = 0.3) {
  const r = dice(seed); line(c, [[x, y], [x - 2, y - h * 0.5], [x + 3, y - h * 0.75]], h * 0.05, '#4d3a30'); line(c, [[x - 1, y - h * 0.45], [x + h * 0.14, y - h * 0.68]], h * 0.028, '#4d3a30');
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = Math.sqrt(r()); dot(c, x + cos(a) * q * h * w, y - h * 0.74 + sin(a) * q * h * 0.27, h * 0.052, leaf[i % leaf.length], h * 0.03, a); }
}
const poplar = (c: C, x: number, y: number, h: number, a: string, b: string) => { dot(c, x, y - h * 0.52, h * 0.105, a, h * 0.5); c.save(); c.beginPath(); c.rect(x, y - h * 1.1, h, h * 1.2); c.clip(); dot(c, x, y - h * 0.52, h * 0.105, b, h * 0.5); c.restore(); };
function wheat(c: C, x0: number, x1: number, y: number, h: number, seed: number) { const r = dice(seed); for (let x = x0; x < x1; x += 7) { const l = (r() - 0.5) * 16, t = y - h * (0.8 + r() * 0.35); line(c, [[x, y], [x + l * 0.4, (y + t) / 2], [x + l, t]], 2.4, '#b9812f'); for (let k = 0; k < 6; k++) dot(c, x + l + (k % 2 ? 3 : -3), t + k * 5, 4, k % 2 ? '#e8bd5f' : '#cf9a3e', 2.4, 1); } }

interface Who { robe: string; skin?: number; hair?: string; arms: [P, P][]; face?: number; tilt?: number; trousers?: string; bow?: number; hood?: string; halo?: boolean; kneel?: boolean }
/** Tall, calm figure. s is a hundredth of its height; arms are elbow and hand, in hundredths from the feet, x to the right. */
function person(c: C, x: number, y: number, s: number, o: Who) {
  const [lit, dark] = ROBE[o.robe], [sk, sd] = SKINS[o.skin ?? 0], f = o.face ?? 1, b = o.bow ?? 0, kn = o.kneel ? 24 : 0, q = (a: number, h: number): P => [x + (a + (h > 50 ? ((h - 50) / 40) ** 1.4 * b * 9 : 0)) * s, y - (h - (h > 30 ? kn : 0)) * s];
  if (o.halo) { dot(c, ...q(0, 91), 13 * s, '#e9c266'); dot(c, ...q(0, 91), 10.6 * s, '#f6dc97'); }
  const arm = ([e, h]: [P, P], side: number, back: boolean) => {
    const sh = q(side * 8, 76), E = q(...e), G = q(...h), col = back ? dark : lit;
    line(c, [sh, E], 9.4 * s, INK); line(c, [E, G], 7.4 * s, INK); line(c, [E, G], 5.2 * s, sk); line(c, [sh, E], 7.4 * s, col); line(c, [E, [mix(E[0], G[0], 0.42), mix(E[1], G[1], 0.42)]], 7.2 * s, col); dot(c, G[0], G[1], 3.7 * s, sk);
  };
  if (o.arms[1]) arm(o.arms[1], -1, true);
  const shape = (d: number): P[] => o.kneel ? [q(-10 - d, 76 + d), q(-13 - d, 46), q(-20 - d, 24), q(-26 - d, 0 - d), q(26 + d, 0 - d), q(24 + d, 26), q(12 + d, 48), q(10 + d, 76 + d), q(0, 80 + d)] : [q(-10 - d, 76 + d), q(-9.5 - d, 58), q(-12 - d, 34), q(-15 - d, 0 - d), q(15 + d, 0 - d), q(12 + d, 34), q(8.5 + d, 58), q(10 + d, 76 + d), q(0, 80 + d)];
  if (o.trousers) {
    const [t1, t2] = ROBE[o.trousers];
    for (const [a, col] of [[-1, t2], [1, t1]] as const) { line(c, [q(a * 4, 48), q(a * 6, 24), q(a * 8, 2)], 11 * s, INK); line(c, [q(a * 4, 48), q(a * 6, 24), q(a * 8, 2)], 8.8 * s, col); poly(c, [q(a * 8 - 5, 0), q(a * 8 + 8 * f, 0), q(a * 8 + 4, 5), q(a * 8 - 4, 5)], INK); }
    poly(c, [q(-11.4, 77.4), q(-10.6, 58), q(-10.4, 43), q(10.4, 43), q(10, 58), q(11.4, 77.4), q(0, 81.4)], INK); poly(c, [q(-10, 76), q(-9.3, 58), q(-9, 44), q(9, 44), q(8.6, 58), q(10, 76), q(0, 80)], lit); poly(c, [q(-10, 76), q(-9.3, 58), q(-9, 44), q(-1, 44), q(-2, 60), q(-1, 80)], dark);
  } else {
    poly(c, shape(1.3), INK); poly(c, shape(0), lit);
    c.save(); c.beginPath(); shape(0).forEach(([a, h], i) => (i ? c.lineTo(a, h) : c.moveTo(a, h))); c.closePath(); c.clip();
    poly(c, [q(-26, 80), q(-1, 80), q(-3, 50), q(-6, 0), q(-30, 0)], dark);
    for (const [a, d] of [[-9, -19], [2, 1], [6, 9], [9, 17]]) line(c, [q(a * 0.55, 58), q((a + d) * 0.45, 30), q(d, 0)], 1.3 * s, a < 0 ? INK : dark);
    line(c, [q(-11, 57), q(11, 57)], 2.2 * s, dark);
    c.restore();
  }
  const hx = 1.6 * f + (o.tilt ?? 0) * 3, [cx, cy] = q(hx, 90 - Math.abs(o.tilt ?? 0));
  line(c, [q(0, 78), [cx, cy]], 6 * s, INK); line(c, [q(0, 78), [cx, cy]], 4.2 * s, sd);
  dot(c, cx, cy, 6.6 * s, INK, 8.2 * s, 0.1 * f); dot(c, cx, cy, 5.4 * s, sk, 7 * s, 0.1 * f);
  c.save(); c.beginPath(); c.ellipse(cx, cy, 5.4 * s, 7 * s, 0.1 * f, 0, 7); c.clip(); c.fillStyle = sd; c.fillRect(cx - f * 7 * s - 3.4 * s, cy - 9 * s, 7 * s, 20 * s); c.restore();
  if (o.hood) { c.fillStyle = ROBE[o.hood][0]; c.strokeStyle = INK; c.lineWidth = 1.2 * s; c.beginPath(); c.ellipse(cx - f * 1.8 * s, cy - 1.4 * s, 7.8 * s, 9.6 * s, 0, PI * 0.5 + f * 0.75, PI * 2.5 - f * 0.75 + (f < 0 ? 0 : 0), false); c.lineTo(...q(-f * 9, 72)); c.fill(); c.stroke(); dot(c, cx + f * 1.6 * s, cy + 0.4 * s, 4.2 * s, sk, 5.8 * s); } else { c.fillStyle = o.hair ?? '#4a3226'; c.beginPath(); c.ellipse(cx - f * 1.3 * s, cy - 2.6 * s, 6.3 * s, 6.4 * s, 0, PI * 0.93, PI * 2.12); c.lineTo(cx - f * 6.2 * s, cy + 4 * s); c.fill(); }
  line(c, [[cx + f * 1.6 * s, cy - 0.4 * s], [cx + f * 3.6 * s, cy - 0.5 * s]], 0.9 * s, INK);
  if (o.arms[0]) arm(o.arms[0], 1, false);
}
function bird(c: C, x: number, y: number, s: number, col = IVORY) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 14 * s, y - 20 * s, x - 30 * s, y - 12 * s); c.quadraticCurveTo(x - 14 * s, y - 8 * s, x - 4 * s, y + 5 * s); c.quadraticCurveTo(x + 6 * s, y + 8 * s, x + 14 * s, y + 2 * s); c.quadraticCurveTo(x + 6 * s, y - 2 * s, x + 24 * s, y - 24 * s); c.quadraticCurveTo(x + 4 * s, y - 20 * s, x, y); c.fill(); }
function stag(c: C, x: number, y: number, s: number, col: string) { dot(c, x, y - 40 * s, 27 * s, col, 13 * s, -0.08); line(c, [[x + 20 * s, y - 45 * s], [x + 32 * s, y - 70 * s]], 11 * s, col); line(c, [[x + 32 * s, y - 72 * s], [x + 46 * s, y - 67 * s]], 7 * s, col); for (const [a, b] of [[-20, -23], [-13, -9], [14, 17], [20, 26]]) line(c, [[x + a * s, y - 34 * s], [x + b * s, y]], 4 * s, col); for (const q of [0, 7]) { line(c, [[x + (31 + q) * s, y - 76 * s], [x + (22 + q * 1.8) * s, y - 94 * s], [x + (27 + q * 2.6) * s, y - 116 * s]], 2.6 * s, col); line(c, [[x + (25 + q * 1.6) * s, y - 90 * s], [x + (37 + q) * s, y - 101 * s]], 2.2 * s, col); } }
const flame = (c: C, x: number, y: number, s: number) => { c.fillStyle = '#e88a3a'; c.beginPath(); c.moveTo(x - 9 * s, y); c.quadraticCurveTo(x - 14 * s, y - 18 * s, x + 1 * s, y - 38 * s); c.quadraticCurveTo(x + 14 * s, y - 16 * s, x + 9 * s, y); c.fill(); c.fillStyle = '#f9d877'; c.beginPath(); c.moveTo(x - 5 * s, y); c.quadraticCurveTo(x - 7 * s, y - 12 * s, x + 1 * s, y - 24 * s); c.quadraticCurveTo(x + 7 * s, y - 10 * s, x + 5 * s, y); c.fill(); };
const poppies = (c: C, y0: number, y1: number, n: number, seed: number) => { const r = dice(seed); for (let i = 0; i < n; i++) { const k = r(), x = r() * W, y = mix(y0, y1, k), s = 2.5 + k * 4; line(c, [[x, y], [x + 2, y + s * 4]], 1.6, '#4e6b3f'); dot(c, x, y, s * 1.3, '#c23a2c', s); dot(c, x, y, s * 0.4, INK); } };

/** Twelve plain allegories, told round the room from the door: a day that goes dark and comes back. */
const SCENES: ((c: C) => void)[] = [
  // Morning: a sower and the first sun.
  (c) => { wash(c, 0, 620, ['#2e5b8e', '#7fa8bf', '#f0cf8e', '#f3a95e']); rays(c, 170, 520, 60, 22, 'rgba(255,232,168,.45)'); dot(c, 170, 520, 62, '#ffe6a2'); hills(c, 560, 22, '#7d9a62', '#5d7a4a', 3); for (let i = 0; i < 5; i++) poplar(c, 26 + i * 30, 590 - i * 4, 120 - i * 9, '#4f7a56', '#345a44'); const at = hills(c, 660, 14, '#a9713d', '#7c4e29', 5); for (let i = 0; i < 9; i++) line(c, [[-20 + i * 48, H], [120 + i * 14, at(120 + i * 14) + 6]], 5, '#8a5a2f'); person(c, 180, 900, 4.6, { robe: 'white', trousers: 'brown', arms: [[[22, 62], [40, 60]], [[-16, 58], [-4, 50]]] }); poly(c, [[134, 640], [190, 640], [182, 700], [142, 704]], '#d8bd86'); const r = dice(4); for (let i = 0; i < 46; i++) dot(c, 350 - r() * 150, 640 + r() * 210, 2.6, '#f6dfa4'); for (const [x, y, s] of [[60, 210, 0.9], [120, 160, 0.7], [250, 230, 0.8]]) bird(c, x, y, s, '#f7eed8'); },
  // Harvest.
  (c) => { wash(c, 0, 560, ['#3f78a6', '#a9cbd2', '#f1ddaa']); for (const [x, y, r] of [[80, 170, 60], [150, 140, 74], [240, 180, 62]]) dot(c, x, y, r, '#f5ead2', r * 0.42); hills(c, 430, 26, '#8aa56a', '#6a8650', 8); tree(c, 268, 560, 240, ['#5b8450', '#7ca25c', '#3f6844'], 5); hills(c, 540, 10, '#dba94e', '#b27a2c', 11); wheat(c, 4, W, 700, 130, 7); person(c, 118, 890, 4.7, { robe: 'red', skin: 2, arms: [[[19, 80], [13, 101]], [[-19, 80], [-11, 101]]], hair: '#5a3524', face: 1 }); dot(c, 122, 412, 68, '#8d5f35', 23); line(c, [[56, 408], [188, 408]], 6, '#6d4727'); for (let i = 0; i < 9; i++) dot(c, 72 + i * 12.5, 394 - (i % 3) * 9, 13, ['#c8452f', '#e0a63c', '#7d9a4a'][i % 3]); person(c, 246, 905, 3.9, { robe: 'blue', trousers: 'slate', skin: 1, arms: [[[18, 56], [30, 44]], [[-10, 56], [6, 48]]], face: -1 }); c.strokeStyle = '#d6d9da'; c.lineWidth = 8; c.beginPath(); c.arc(318, 760, 52, 1.7, 4.2); c.stroke(); wheat(c, 0, W, 935, 86, 9); },
  // The gift: a cloak shared on a cold road.
  (c) => { wash(c, 0, H, ['#1f3157', '#4b5f86', '#a9a3ab', '#d9cfc2']); const r = dice(21); for (let i = 0; i < 80; i++) dot(c, r() * W, r() * 620, 2 + r() * 2.4, '#f4efe4'); poly(c, [[0, 470], [96, 380], [96, 640], [0, 640]], '#554a5c'); poly(c, [[-10, 480], [50, 360], [116, 390], [110, 420]], '#e7dfd2'); poly(c, [[34, 500], [66, 492], [66, 560], [34, 560]], '#f3c765'); hills(c, 600, 16, '#e6ddd0', '#b9aea6', 4); tree(c, 292, 640, 250, ['#8e93a5', '#c9c6cb'], 3, 0.24); hills(c, 760, 12, '#f2ebdf', '#c6bab0', 6); person(c, 116, 900, 4.8, { robe: 'red', arms: [[[20, 72], [36, 64]], [[-14, 56], [-6, 44]]], halo: true }); person(c, 236, 905, 3.9, { robe: 'brown', skin: 3, arms: [[[14, 60], [2, 52]], [[-16, 66], [-26, 76]]], face: -1, bow: -0.6, hair: '#c9c4bd' }); poly(c, [[196, 590], [250, 560], [322, 604], [330, 800], [270, 770], [236, 830], [204, 740]], '#8f3527'); poly(c, [[196, 590], [250, 560], [286, 580], [252, 700], [240, 812], [206, 738]], '#c2543a'); },
  // Even scales.
  (c) => { wash(c, 0, H, ['#14404a', '#2f7470', '#c9b57c']); rays(c, W / 2, 330, 90, 26, 'rgba(240,206,124,.30)', 1000, 0.12); dot(c, W / 2, 330, 118, '#e7c069'); dot(c, W / 2, 330, 104, '#f3d996'); for (const x of [26, W - 26]) { c.fillStyle = '#e9ddc0'; c.fillRect(x - 24, 150, 48, 700); c.fillStyle = '#c3b48f'; for (const d of [-14, 0, 14]) c.fillRect(x + d - 2.5, 176, 5, 650); c.fillStyle = '#f5ecd4'; c.fillRect(x - 34, 130, 68, 26); c.fillRect(x - 34, 840, 68, 30); } for (let i = 0; i < 4; i++) { c.fillStyle = ['#cdbd97', '#ddcfac', '#e9ddc0', '#f3e9d0'][i]; c.fillRect(-10 + i * 12, 930 - i * 24, W + 20 - i * 24, 26); } person(c, W / 2 - 24, 850, 5.6, { robe: 'white', arms: [[[19, 80], [22, 101]], [[-14, 60], [-16, 44]]], hair: '#6b4630', face: 1 }); const x = W / 2 + 99, y = 850 - 574; line(c, [[x - 48, y], [x + 48, y]], 6, INK); for (const d of [-46, 46]) { line(c, [[x + d, y], [x + d - 22, y + 82]], 2, INK); line(c, [[x + d, y], [x + d + 22, y + 82]], 2, INK); c.fillStyle = GOLD; c.beginPath(); c.ellipse(x + d, y + 82, 26, 15, 0, 0, PI); c.fill(); } line(c, [[56, 602], [58, 836]], 9, '#dfe3e6'); line(c, [[38, 622], [78, 620]], 8, GOLD); },
  // Two friends under one tree.
  (c) => { wash(c, 0, 560, ['#e2a24c', '#f0cf8b', '#f7e8c4']); hills(c, 500, 30, '#7ba08f', '#557a70', 2); hills(c, 600, 18, '#91ab62', '#6c8745', 9); line(c, [[W / 2, 780], [W / 2 - 8, 560], [W / 2 + 4, 330]], 34, '#5a4032'); for (const [a, b] of [[-90, 330], [96, 300], [-50, 240], [60, 220]]) line(c, [[W / 2, 440], [W / 2 + a * 0.6, (440 + b) / 2 + 10], [W / 2 + a, b]], 13, '#5a4032'); const r = dice(17); for (let i = 0; i < 150; i++) { const a = r() * 6.28, q = Math.sqrt(r()); dot(c, W / 2 + cos(a) * q * 176, 250 + sin(a) * q * 150, 21, ['#4e7a4a', '#6b9a54', '#8fb765', '#386240'][i % 4], 11, a); } hills(c, 770, 10, '#7f9c50', '#5f7b3a', 12); person(c, 96, 900, 4.7, { robe: 'blue', trousers: 'brown', arms: [[[18, 64], [27, 56]], [[-18, 60], [-14, 44]]] }); person(c, 246, 900, 4.7, { robe: 'gold', trousers: 'slate', skin: 3, hair: '#1d1716', arms: [[[-14, 64], [-4, 56]], [[-18, 60], [-8, 56]]], face: -1 }); dot(c, 224, 638, 13, SKINS[3][0]); dot(c, 214, 640, 12, SKINS[0][0]); },
  // The one who stays: a lamp in the window of the night.
  (c) => { wash(c, 0, H, ['#0f1a3a', '#22386a', '#3a5a86']); const r = dice(31); for (let i = 0; i < 90; i++) dot(c, r() * W, r() * 480, 1 + r() * 1.8, '#f4ecd0'); dot(c, 262, 130, 46, '#f4e6b8'); dot(c, 280, 120, 42, '#1b2c58'); poly(c, [[0, 520], [0, H], [W, H], [W, 520], [250, 470], [96, 470]], '#6a4e42'); for (let y = 500; y < H; y += 36) for (let x = (y / 36) % 2 ? -20 : -48; x < W; x += 58) { c.strokeStyle = 'rgba(30,20,28,.35)'; c.lineWidth = 2; c.strokeRect(x, y, 58, 36); } c.fillStyle = '#2b1f2a'; c.beginPath(); c.moveTo(66, H); c.lineTo(66, 520); c.arc(W / 2, 520, W / 2 - 66, PI, 0); c.lineTo(W - 66, H); c.fill(); const g = c.createRadialGradient(214, 610, 10, 214, 610, 210); g.addColorStop(0, 'rgba(255,214,120,.95)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(0, 380, W, 460); person(c, 150, 890, 5, { robe: 'teal', arms: [[[16, 66], [13, 60]], [[-12, 62], [-1, 68]]], hood: 'teal', skin: 2 }); c.fillStyle = INK; c.fillRect(200, 566, 34, 48); c.fillStyle = '#ffe6a0'; c.fillRect(205, 572, 24, 36); line(c, [[206, 566], [217, 548], [228, 566]], 3, INK); dot(c, 248, 850, 40, '#8b5e36', 28); dot(c, 280, 812, 22, '#8b5e36', 19); dot(c, 298, 818, 14, '#8b5e36', 9); dot(c, 268, 806, 8, '#5f3d22', 16, 0.3); line(c, [[262, 868], [306, 872]], 12, '#8b5e36'); dot(c, 284, 807, 2.6, INK); },
  // Leaving: a ship at the pier.
  (c) => { wash(c, 0, 640, ['#7c5a72', '#c98a70', '#ecc07f']); dot(c, 74, 500, 52, '#f8dfa0'); c.fillStyle = '#35627c'; c.fillRect(0, 560, W, 200); for (let i = 0; i < 18; i++) line(c, [[(i * 71) % W, 574 + i * 10], [((i * 71) % W) + 46, 574 + i * 10]], 3, i % 3 ? '#4f8197' : '#e8bd84'); poly(c, [[118, 420], [W, 400], [W, 640], [160, 640]], '#3b3346'); poly(c, [[118, 420], [W, 400], [W, 424], [124, 444]], '#e6d8bb'); for (let i = 0; i < 5; i++) dot(c, 176 + i * 38, 500, 9, '#f4cf80'); poly(c, [[196, 412], [196, 330], [W, 320], [W, 404]], '#d7c9ab'); for (const x of [220, 290]) { poly(c, [[x, 330], [x + 4, 200], [x + 46, 198], [x + 46, 326]], '#a8402f'); c.fillStyle = INK; c.fillRect(x + 2, 200, 45, 24); } for (let i = 0; i < 7; i++) dot(c, 236 - i * 34, 176 - i * 16 + (i % 2) * 8, 28 + i * 7, 'rgba(70,58,74,.55)', 20 + i * 4); c.fillStyle = '#8f7a5e'; c.fillRect(0, 740, W, 200); for (let x = 0; x < W; x += 34) line(c, [[x, 740], [x - 30, H]], 3, '#6f5c45'); for (const [x, s, f] of [[232, 3.5, 1], [286, 3.4, 1]]) person(c, x, 812, s, { robe: 'slate', trousers: 'slate', arms: [[[12, 60], [6, 74]], [[-10, 58], [-8, 44]]], face: f }); person(c, 104, 900, 4.8, { robe: 'wine', arms: [[[20, 86], [28, 108]], [[-14, 60], [-10, 46]]], hair: '#3a2720' }); person(c, 172, 905, 2.8, { robe: 'gold', arms: [[[16, 84], [24, 104]], [[-14, 70], [-18, 84]]], hair: '#c08a4a' }); },
  // Storm.
  (c) => { wash(c, 0, H, ['#141220', '#3a2836', '#8a3a30', '#3a2430']); rays(c, 170, 610, 30, 18, 'rgba(230,120,60,.22)', 900, 0.2); for (const [x, y, r] of [[60, 140, 90], [180, 110, 110], [300, 170, 90], [110, 240, 80], [250, 260, 84]]) dot(c, x, y, r, '#2a2434', r * 0.5); poly(c, [[196, 200], [150, 360], [186, 352], [140, 520], [226, 320], [188, 330], [232, 206]], '#f8e3a2'); hills(c, 640, 20, '#2b2028', '#120d14', 6); for (let i = 0; i < 9; i++) line(c, [[20 + i * 38, 700 - (i % 3) * 14], [44 + i * 38, 420 - (i % 2) * 40]], 6, '#0f0b12'); for (const [x, s] of [[60, 3.6], [130, 3.8], [204, 3.7], [282, 3.6]]) person(c, x, 850, s, { robe: 'slate', trousers: 'slate', arms: [[[18, 68], [30, 80]], [[-6, 60], [10, 66]]], hair: '#23262b', bow: 0.7 }); for (const x of [60, 130, 204, 282]) { c.fillStyle = '#5c6350'; c.beginPath(); c.ellipse(x + 26, 506, 27, 18, 0.1, PI, 0); c.fill(); line(c, [[x - 4, 508], [x + 56, 508]], 6, '#454b3c'); } hills(c, 850, 14, '#1d151c', '#5c2f2c', 9); for (let i = 0; i < 12; i++) { const x = i * 30 + 6; line(c, [[x, 884], [x + 16, 900]], 3, '#8d8079'); line(c, [[x + 16, 884], [x, 900]], 3, '#8d8079'); } line(c, [[0, 892], [W, 892]], 3, '#8d8079'); },
  // The field after.
  (c) => { wash(c, 0, 620, ['#46597a', '#8c98a8', '#d8cdbb']); hills(c, 540, 16, '#7f8f78', '#5f7060', 7); for (let k = 0; k < 4; k++) for (let i = 0; i < 9 - k; i++) { const s = 0.45 + k * 0.28, x = 20 + i * (36 + k * 14) + k * 6, y = 560 + k * 40; c.fillStyle = '#efe7d4'; c.fillRect(x - 3 * s, y - 34 * s, 7 * s, 40 * s); c.fillRect(x - 13 * s, y - 25 * s, 27 * s, 7 * s); } hills(c, 710, 10, '#5c7a4c', '#466038', 3); poppies(c, 720, 930, 150, 13); person(c, 150, 905, 5.2, { robe: 'wine', arms: [[[14, 58], [18, 38]], [[-10, 58], [2, 44]]], hood: 'wine', kneel: true, tilt: 1.2, bow: 0.5 }); line(c, [[262, 640], [262, 900]], 12, '#6d4a2c'); line(c, [[226, 704], [298, 704]], 11, '#6d4a2c'); c.fillStyle = '#5c6350'; c.beginPath(); c.ellipse(262, 640, 34, 25, 0, PI, 0); c.fill(); line(c, [[224, 642], [300, 642]], 7, '#454b3c'); for (let i = 0; i < 12; i++) dot(c, 262 + cos(i * 0.52) * 27, 728 + sin(i * 0.52) * 27, 9, i % 2 ? '#4f7a46' : '#6f9a5a', 5, i); bird(c, 84, 210, 0.9, '#f3ecdc'); },
  // Coming home: the lake, the city, a door open.
  (c) => { wash(c, 0, 520, ['#f0b56a', '#f6d9a0', '#cfe0da']); const r = dice(9); for (let i = 0; i < 13; i++) { const w = 20 + r() * 18, h = 90 + r() * 190, x = i * 27 - 8; c.fillStyle = ['#7f8fa6', '#98a5b5', '#6c7c95'][i % 3]; c.fillRect(x, 500 - h, w, h); if (i % 4 === 1) { poly(c, [[x, 500 - h], [x + w / 2, 460 - h], [x + w, 500 - h]], '#6c7c95'); line(c, [[x + w / 2, 460 - h], [x + w / 2, 430 - h]], 3, '#6c7c95'); } for (let q = 0; q < h - 20; q += 15) for (let k = 5; k < w - 5; k += 9) if (r() > 0.45) { c.fillStyle = '#f8e2a4'; c.fillRect(x + k, 508 - h + q, 4, 7); } } c.fillStyle = '#4c8aa0'; c.fillRect(0, 498, W, 110); for (let i = 0; i < 10; i++) line(c, [[(i * 97) % W, 510 + i * 9], [((i * 97) % W) + 60, 510 + i * 9]], 3, '#86b8c2'); hills(c, 606, 6, '#d9c08a', '#b89a62', 5); hills(c, 680, 12, '#86a862', '#658544', 8); person(c, 238, 890, 4.7, { robe: 'brown', trousers: 'brown', arms: [[[-18, 70], [-34, 76]], [[-14, 74], [-28, 88]]], face: -1, hair: '#2b211c' }); dot(c, 272, 560 + 70, 30, '#55603f', 40); person(c, 118, 895, 4.3, { robe: 'teal', arms: [[[20, 78], [36, 88]], [[16, 66], [34, 72]]], skin: 0, hair: '#7a4a2a' }); person(c, 172, 905, 2.5, { robe: 'red', arms: [[[14, 84], [18, 104]], [[-12, 84], [-16, 102]]], hair: '#7a4a2a' }); },
  // Keeping the flame.
  (c) => { wash(c, 0, H, ['#1b2450', '#4a3f74', '#b0688a', '#eeb98a']); const r = dice(41); for (let i = 0; i < 46; i++) dot(c, r() * W, r() * 300, 1.2 + r() * 1.6, '#f4ecd0'); hills(c, 560, 34, '#4e4a72', '#373458', 4); stag(c, 118, 566, 0.8, '#2c2a48'); poly(c, [[60, 900], [60, 690], [W - 60, 690], [W - 60, 900]], '#e4d9c2'); poly(c, [[60, 900], [60, 690], [120, 690], [120, 900]], '#bfb196'); c.fillStyle = '#f2ead6'; c.fillRect(44, 668, W - 88, 28); c.fillStyle = '#cfc2a6'; c.fillRect(30, 896, W - 60, 34); for (let i = 0; i < 14; i++) dot(c, W / 2 + cos(i * 0.449) * 46, 796 + sin(i * 0.449) * 46, 13, i % 2 ? '#4f7a46' : '#7ca25c', 7, i * 0.449 + 1.5); c.fillStyle = '#8b6a35'; c.fillRect(W / 2 - 6, 616, 12, 56); poly(c, [[W / 2 - 34, 604], [W / 2 + 34, 604], [W / 2 + 20, 628], [W / 2 - 20, 628]], GOLD); const g = c.createRadialGradient(W / 2, 570, 6, W / 2, 570, 170); g.addColorStop(0, 'rgba(255,226,150,.8)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 400, W, 340); flame(c, W / 2, 604, 2.1); person(c, 56, 915, 4.4, { robe: 'blue', arms: [[[14, 58], [8, 44]], [[-10, 58], [2, 46]]], tilt: 0.8, skin: 1 }); person(c, W - 56, 915, 4.4, { robe: 'white', arms: [[[-14, 58], [-6, 44]], [[-10, 58], [-2, 46]]], face: -1, tilt: -0.8 }); },
  // Peace: a round dance and an olive tree.
  (c) => { wash(c, 0, 600, ['#4f92bf', '#a9d3da', '#f5e8c0']); rays(c, 170, 250, 70, 24, 'rgba(255,244,200,.5)', 700); dot(c, 170, 250, 72, '#fff0bd'); for (const [x, y, s] of [[70, 150, 1.15], [250, 118, 1], [292, 260, 0.8], [58, 330, 0.75]]) bird(c, x, y, s); hills(c, 560, 22, '#8fb377', '#6d9156', 5); tree(c, 172, 700, 300, ['#7f9a6a', '#a3b98a', '#5e7d56'], 23, 0.36); hills(c, 700, 10, '#a4c06c', '#82a04c', 8); const r = dice(8); for (let i = 0; i < 90; i++) dot(c, r() * W, 730 + r() * 200, 3 + r() * 2.5, ['#f3f0e2', '#e8bd5f', '#d98aa0'][i % 3]); person(c, 80, 850, 3.6, { robe: 'gold', arms: [[[18, 70], [32, 80]], [[-18, 72], [-26, 88]]], hair: '#8a5a30' }); person(c, 262, 850, 3.6, { robe: 'blue', skin: 3, hair: '#1d1716', arms: [[[18, 72], [26, 88]], [[-18, 70], [-32, 80]]], face: -1 }); person(c, 170, 905, 4, { robe: 'red', skin: 2, arms: [[[20, 76], [36, 92]], [[-20, 76], [-36, 92]]], halo: false }); },
];

/** Gilded frame drawn inside the edge of each painting. */
function frame(c: C) { c.lineWidth = 16; c.strokeStyle = '#8c6223'; c.strokeRect(8, 8, W - 16, H - 16); c.lineWidth = 7; c.strokeStyle = '#e3b65c'; c.strokeRect(9, 9, W - 18, H - 18); c.lineWidth = 2; c.strokeStyle = '#5c3f16'; c.strokeRect(18, 18, W - 36, H - 36); }

let made: { t: THREE.CanvasTexture; next: number; c: C } | null = null;
/** The paintings, made once per visit. Call `step` each frame until it says it is done: one painting per call. */
export function gallery() {
  if (!made) {
    const e = document.createElement('canvas');
    e.width = e.height = ART.size;
    const t = new THREE.CanvasTexture(e);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true;
    made = { t, next: 0, c: e.getContext('2d')! };
  }
  const g = made;
  return {
    texture: g.t,
    step(): boolean {
      if (g.next > SCENES.length) return true;
      const c = g.c, i = g.next++;
      if (i < SCENES.length) {
        c.save(); c.translate((i % 6) * W, Math.floor(i / 6) * H); c.beginPath(); c.rect(0, 0, W, H); c.clip();
        SCENES[i](c); frame(c); c.restore();
        return false;
      }
      c.fillStyle = '#000'; c.fillRect(0, ART.cell * 2, ART.size, ART.size - ART.cell * 2);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 70px ${DISPLAY}`; c.letterSpacing = '7px';
      ['CHARITY', 'JUSTICE', 'BROTHERLY LOVE', 'FIDELITY'].forEach((w, k) => c.fillText(w, (k + 0.5) * (ART.size / 4), ART.words[0] + ART.words[1] * 0.54, ART.size / 4 - 24));
      c.font = `600 62px ${DISPLAY}`; c.letterSpacing = '6px';
      ['WORLD WAR I', 'WORLD WAR II', 'KOREA', 'VIETNAM'].forEach((w, k) => c.fillText(w, (k + 0.5) * (ART.size / 4), ART.names[0] + ART.names[1] * 0.54, ART.size / 4 - 30));
      g.t.needsUpdate = true;
      return true;
    },
  };
}
