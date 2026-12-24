import * as THREE from 'three';
import { Ahead } from '../halls/ahead';
import { dice } from '../halls/form';
import { emboss, Pen, SERIF, tone, type C, type P } from './pen';

const { sin, cos, PI, floor, round } = Math;
/** Side of a sheet of drawings in pixels. */
const SIZE = 2048;
/** Where each drawing of the hall lies on its sheet: x, y, width, height. Upright walls carry about 128 pixels to the metre. */
const RECTS = {
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`m${i}`, [(i % 8) * 256, floor(i / 8) * 512, 256, 512]])) as Record<`m${number}`, number[]>,
  window: [1024, 512, 256, 512], coffer: [1280, 512, 320, 320], medal: [1600, 512, 448, 176], cornice: [1600, 688, 192, 288], swag: [1792, 688, 160, 120], wreath: [1952, 688, 96, 96], grille: [1792, 808, 256, 78], egg: [1792, 886, 256, 40], vine: [1792, 926, 256, 50],
  door: [1280, 832, 104, 192], label: [1384, 832, 96, 64], lace: [1384, 896, 216, 128],
  w0: [0, 1024, 816, 208], w1: [816, 1024, 816, 208], w2: [0, 1232, 816, 208], w3: [816, 1232, 816, 208], n0: [0, 1440, 488, 208], n1: [488, 1440, 488, 208], n2: [976, 1440, 488, 208], n3: [1464, 1440, 488, 208],
  altar: [1632, 1024, 264, 416], flag: [1896, 1024, 152, 96], flag2: [1896, 1120, 152, 96],
  words: [0, 1648, 2048, 48], charity: [0, 1696, 384, 48], brothers: [384, 1696, 384, 48], fidelity: [768, 1696, 384, 48], justice: [1152, 1696, 384, 48],
  sun: [0, 1744, 304, 304], day: [304, 1744, 160, 304],
} satisfies Record<string, number[]>;
export type Cell = keyof typeof RECTS;
const NAMES = Object.keys(RECTS) as Cell[];
/** Number of a drawing, as the vertices carry it. */
export const cell = (n: Cell) => NAMES.indexOf(n);
/** The same places for the shader: offset and size from 0 to 1, y upwards, half a pixel inside the edge. */
export const cells = (R: Record<string, number[]> = RECTS, W = SIZE, H = SIZE) => Object.values(R).map(([x, y, w, h]) => new THREE.Vector4((x + 0.5) / W, 1 - (y + h - 0.5) / H, (w - 1) / W, (h - 1) / H));

const SAGE = '#b9c094', BLUE = '#9fb4c9', LILAC = '#a897bd', ROSE = '#dd9f8b', WHITE = '#efe7ce', TEAL = '#74a19a', WINE = '#7d3947', FLESH = ['#ece0ba', '#dccba0', '#e9d5b0', '#bb9069', '#805a40'];
const LEAF = ['#e9e4c8', '#cfd3a6', '#b7c08d', '#f3eeda'], DARKLEAF = ['#39565c', '#4d6f70', '#2f454f', '#668784'];

/** Gold ground, glowing towards orange below, laid on in short strokes. */
function gilt(c: C, w: number, h: number, seed: number, top = '#7f6a1f', mid = '#ad7a20', low = '#cf5f1c') {
  const g = c.createLinearGradient(0, 0, 0, h), r = dice(seed); g.addColorStop(0, top); g.addColorStop(0.42, mid); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, l = 14 + r() * 30, a = -0.7 + r() * 0.5; c.strokeStyle = r() > 0.5 ? 'rgba(255,214,120,.10)' : 'rgba(70,34,8,.11)'; c.lineWidth = 3 + r() * 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,226,140,.55)'; c.beginPath(); c.arc(r() * w, r() * h * 0.9, 0.8 + r() * 1.3, 0, 7); c.fill(); }
}

/** Twelve plain allegories for the walls between the windows: a day and a life, round the room from the door. Pale figures, close together, on gold that burns towards the foot. */
const NIGHT = '#2b2640', MIST = '#dfc9b0', BLUSH = '#dba595';
const MURALS: ((p: Pen, c: C) => Generator<void>)[] = [
  // Dawn wakes a sleeper.
  function* (p) { p.ball(214, 46, 30, '#f0cf72'); p.rays(214, 46, 36, 84, 18, '#e8b84c'); p.cloud(60, 250, 150, 60, NIGHT, 5); yield; p.person(112, 172, 32, 'soar', { skin: FLESH[0], robe: LILAC, halo: '#e4b649', wings: ['#6f6198', '#e9e4d6'], hair: '#8a4a28', scarf: WHITE }, 1, -0.2); yield; p.person(172, 318, 29, 'fly', { skin: FLESH[1], robe: SAGE, hair: '#3a261d', scarf: BLUE }, -1, 0.16); yield; p.cloud(70, 478, 220, 86, BLUSH, 8); p.person(150, 452, 30, 'lie', { skin: FLESH[2], robe: WHITE, bare: true, hair: '#4b2c20' }, -1, 0.05); p.cloud(220, 500, 130, 54, MIST, 3); },
  // Seed.
  function* (p) { p.bird(206, 60, 17, WHITE, -1); p.bird(56, 40, 14, WHITE); p.cloud(206, 150, 150, 54, NIGHT, 7); for (let i = 0; i < 6; i++) p.tube([[-10, 440 + i * 16], [120, 424 + i * 18], [270, 414 + i * 22]], [7, 10, 7], i % 2 ? '#8f4a1c' : '#6d3516'); yield; p.person(206, 300, 30, 'walk', { skin: FLESH[3], robe: BLUE, bare: true, hair: '#241815', scarf: MIST }, -1); yield; p.person(104, 296, 36, 'stride', { skin: FLESH[1], robe: SAGE, short: true, bare: true, hair: '#3d281c' }, 1); p.tube([[132, 196], [106, 250], [64, 266], [54, 222]], [10, 26, 29, 12], WHITE, { folds: 3 }); for (let i = 0; i < 26; i++) p.ball(182 + (i % 6) * 10 + sin(i * 3) * 6, 226 + i * 7, 2.8, '#f5e2a0'); yield; p.person(70, 474, 25, 'bow', { skin: FLESH[2], robe: ROSE, hair: '#6b4326' }, 1); },
  // Harvest.
  function* (p) { p.ball(52, 56, 30, '#e7a63c'); for (let i = 0; i < 12; i++) { const x = 156 + i * 9; p.tube([[x - 8, 512], [x, 350], [x + (i - 5) * 5, 224 - (i % 3) * 16]], [4, 4, 3], '#c98f2c'); for (let k = 0; k < 6; k++) p.ball(x + (i - 5) * 5 + (k % 2 ? 5 : -5), 222 - (i % 3) * 16 + k * 10, 5.4, '#f0cb62', 8); } yield; p.person(190, 330, 29, 'give', { skin: FLESH[1], robe: SAGE, hair: '#3c281e' }, -1); yield; p.person(92, 254, 35, 'reach', { skin: FLESH[2], robe: '#e0c469', hair: '#8c5a2c', crown: '#f3dc8a' }); p.ball(138, 76, 34, '#a4612c', 15); for (let i = 0; i < 9; i++) p.ball(108 + i * 7.4, 64 - (i % 2) * 9, 9, ['#d8582e', '#e6b13f', '#9db35c'][i % 3]); yield; p.person(92, 456, 31, 'bow', { skin: FLESH[3], robe: BLUE, bare: true, hair: '#211815' }, 1); p.cloud(204, 500, 130, 44, MIST, 6); },
  // Music under a tree in flower.
  function* (p) { p.tree(66, 330, 340, LEAF, 5, 0.36); yield; p.tree(236, 250, 200, LEAF, 12, 0.3); p.bird(178, 40, 14, '#cfd9df', -1); yield; p.person(58, 372, 28, 'sit', { skin: FLESH[2], robe: ROSE, hair: '#7a4a2a' }); yield; p.person(154, 326, 35, 'sway', { skin: FLESH[0], robe: '#93b5cd', bare: true, hair: '#2c1f1c' }); p.tube([[228, 202], [206, 238], [170, 258]], [3.5, 3.5, 3.5], '#6b4323'); yield; p.person(222, 446, 20, 'give', { skin: FLESH[2], robe: WHITE, short: true, hair: '#c98f4a' }, -1); p.lamb(86, 482, 26, 1); for (let i = 0; i < 20; i++) p.ball(130 + ((i * 53) % 120), 490 + ((i * 17) % 20), 4, i % 3 ? '#f3e6b8' : '#e88a5a'); },
  // The gift: bread shared, a cloak held over someone.
  function* (p) { p.tube([[20, 40], [110, 16], [210, 64], [246, 190]], [12, 46, 50, 18], NIGHT, { folds: 4 }); yield; p.person(196, 172, 26, 'soar', { skin: FLESH[1], robe: LILAC, wings: ['#6f6198', '#e9e4d6'], hair: '#5a3520' }, -1, 0.15); yield; p.person(98, 252, 36, 'give', { skin: FLESH[1], robe: '#dcc06a', halo: '#e9c25a', hair: '#6d4326', scarf: BLUE }); p.ball(174, 182, 19, '#b9783c', 11); yield; p.person(188, 418, 31, 'kneel', { skin: FLESH[4], robe: SAGE, hair: '#17110f' }, -1); yield; p.person(48, 446, 21, 'reach', { skin: FLESH[2], robe: ROSE, short: true, hair: '#a5672f' }); p.cloud(100, 510, 240, 40, BLUSH, 4); },
  // Strength led by the hand.
  function* (p) { p.tube([[250, 20], [170, 46], [70, 24], [-10, 100]], [20, 46, 54, 22], WINE, { folds: 4 }); yield; p.horse(134, 242, 40, '#e6c3ad', 1, 0.42); yield; p.person(212, 384, 28, 'reach', { skin: FLESH[1], robe: WHITE, hair: '#5a3520' }, -1); yield; p.person(92, 344, 35, 'stride', { skin: FLESH[2], robe: TEAL, short: true, bare: true, hair: '#3b2418', scarf: MIST }, 1); p.tube([[166, 242], [208, 188], [226, 160]], [3, 3, 3], '#7a4a22'); p.cloud(150, 504, 290, 56, BLUSH, 6); },
  // Peace: a wreath held up between two.
  function* (p) { p.rays(128, 72, 46, 150, 22, '#d9a53c'); p.wreath(128, 72, 34, 10, '#8fa869'); yield; p.person(58, 262, 34, 'reach', { skin: FLESH[0], robe: WHITE, hair: '#7a4a28' }, 1); yield; p.person(204, 262, 34, 'reach', { skin: FLESH[3], robe: LILAC, hair: '#241a18' }, -1); p.bird(130, 196, 19, WHITE); yield; p.person(110, 446, 27, 'sit', { skin: FLESH[2], robe: '#dcc06a', hair: '#96612f' }, 1); p.lamb(206, 486, 21, -1); p.cloud(40, 500, 130, 46, BLUSH, 9); },
  // Night draws her veil.
  function* (p, c) { p.tube([[-10, 140], [70, 46], [170, 34], [262, 140]], [34, 70, 72, 30], '#3a3358', { folds: 5 }); for (let i = 0; i < 24; i++) p.ball(14 + ((i * 61) % 232), 16 + ((i * 37) % 116), 2.6, '#f6eab8'); c.fillStyle = '#f3e3ad'; c.beginPath(); c.arc(206, 50, 24, 0.9, 5.2); c.quadraticCurveTo(183, 48, 221, 69); c.fill(); yield; p.person(158, 292, 28, 'soar', { skin: FLESH[1], robe: MIST, wings: ['#5d5588', '#dcd9d6'], hair: '#3c2a30' }, -1, 0.3); yield; p.person(104, 208, 32, 'fly', { skin: FLESH[0], robe: '#a9c6ba', hair: '#1f1a28', scarf: LILAC, halo: '#cfd8df' }, 1, -0.1); yield; p.cloud(176, 490, 210, 80, BLUSH, 9); p.person(118, 448, 31, 'lie', { skin: FLESH[4], robe: '#4d3a34', hair: '#120d0c' }, 1, 0.04); },
  // Setting out.
  function* (p) { p.tube([[204, -10], [212, 150], [218, 330]], [5, 6, 7], '#5a3418'); p.tube([[50, 10], [76, 120], [60, 250]], [12, 74, 32], WHITE, { folds: 6 }); p.tube([[210, 14], [140, 106], [56, 246]], [3, 3, 3], '#6b4323'); yield; p.person(62, 330, 28, 'bow', { skin: FLESH[3], robe: SAGE, bare: true, hair: '#261a16' }, -1); yield; p.person(152, 292, 35, 'stride', { skin: FLESH[1], robe: ROSE, short: true, bare: true, hair: '#4a2c1b', scarf: BLUE }, 1); p.poly([[-10, 384], [60, 418], [196, 418], [266, 350], [244, 460], [40, 470], [-10, 446]], '#7a4320'); p.line([[-4, 404], [60, 436], [200, 436], [254, 378]], '#c99a4a', 5); yield; p.waves(-20, 270, 456, 30, ['#6f97a3', '#9ab9b8', '#d3d8c2'], 4); p.bird(206, 74, 16, WHITE, -1); },
  // Counsel.
  function* (p) { p.poly([[150, 30], [250, 30], [250, 48], [238, 48], [238, 330], [162, 330], [162, 48], [150, 48]], '#cbbd96'); for (const x of [176, 192, 208, 224]) p.line([[x, 60], [x, 322]], '#9a8a64', 3.4); yield; p.person(178, 240, 28, 'sway', { skin: FLESH[2], robe: SAGE, hair: '#5a3620' }, -1); yield; p.person(76, 296, 36, 'sit', { skin: FLESH[1], robe: BLUE, hair: '#d9d2c2', beard: true, halo: '#dcae4a' }); p.poly([[96, 238], [150, 216], [160, 240], [106, 264]], WHITE); yield; p.person(196, 420, 31, 'kneel', { skin: FLESH[3], robe: '#dcc06a', hair: '#2b1d18' }, -1); p.ball(58, 456, 36, '#7ea1b2'); p.line([[24, 462], [92, 448]], '#e6d59a', 3.4); p.line([[50, 422], [68, 490]], '#e6d59a', 3.4); p.cloud(150, 508, 240, 44, BLUSH, 2); },
  // Coming home.
  function* (p) { p.poly([[126, 520], [126, 176], [148, 108], [208, 78], [264, 108], [270, 520]], '#6b3a24'); p.poly([[158, 520], [158, 226], [176, 184], [210, 170], [244, 190], [258, 520]], '#f2c65a'); p.tree(20, 330, 260, LEAF, 9, 0.3); yield; p.person(202, 322, 33, 'give', { skin: FLESH[2], robe: WHITE, hair: '#9a5f30' }, -1); yield; p.person(78, 312, 35, 'walk', { skin: FLESH[3], robe: SAGE, short: true, hair: '#201715', scarf: LILAC }, 1); yield; p.person(136, 446, 20, 'reach', { skin: FLESH[2], robe: ROSE, short: true, hair: '#c58a45' }, -1); p.lamb(48, 488, 20, 1); p.bird(94, 54, 16, WHITE); },
  // Keeping the flame.
  function* (p) { p.cloud(60, 214, 150, 54, NIGHT, 3); yield; p.person(150, 160, 31, 'soar', { skin: FLESH[0], robe: SAGE, wings: ['#7c6da6', '#efe9da'], halo: '#ecc75e', hair: '#5b3622', scarf: ROSE }, -1, 0.2); yield; p.poly([[84, 490], [92, 378], [172, 378], [180, 490]], '#d8caa4'); p.poly([[76, 378], [76, 360], [188, 360], [188, 378]], '#efe4c4'); for (const [h, k] of [[74, '#f07a2c'], [48, '#f8b63e'], [26, '#fdeeb0']] as const) p.tube([[133, 360], [127, 360 - h * 0.5], [137, 360 - h]], [18 * (h / 74) + 4, 14 * (h / 74) + 2, 1], k); p.wreath(133, 432, 23, 7, '#8ca367'); yield; p.person(48, 430, 31, 'kneel', { skin: FLESH[4], robe: BLUE, hair: '#15100f' }, 1); yield; p.person(222, 434, 29, 'bow', { skin: FLESH[2], robe: WHITE, hair: '#8a5a30' }, -1); p.cloud(140, 512, 280, 34, BLUSH, 5); },
];

const OLIVE = '#7a7c5a', SMOKE = '#8f8a78', DUSK = '#56616b', PINK = '#a98488', PALE = '#cfc6a8', STEEL = '#647987';
/** Mosaics over the arches: muted stone colours, the figures drawn in pale outline. The four wide ones show weather and sea, the narrow ones a guardian lying on an altar. */
const WIDE: ((p: Pen) => Generator<void>)[] = [
  // Harbor: friends between two boats that have come in.
  function* (p) { p.cloud(112, 56, 150, 50, DUSK, 3); p.cloud(700, 52, 130, 44, DUSK, 6); for (const [x, a, f] of [[196, 0.16, 1], [600, -0.14, -1]]) { p.tube([[x, 190], [x + a * 200, 18]], [5, 3], '#8a7350'); p.tube([[x + a * 150 + f * 4, 40], [x + f * 62, 96], [x + f * 58, 160]], [8, 34, 12], f > 0 ? PINK : SMOKE, { folds: 5 }); } p.wreath(372, 58, 24, 8, '#8d9a72'); p.bird(480, 50, 15, PALE, -1);
    p.person(326, 150, 18, 'sit', { skin: PALE, robe: SMOKE, hair: '#4b4238' }); yield; p.person(424, 147, 18, 'kneel', { skin: PALE, robe: STEEL, hair: '#5a4a3a' }, -1); yield; p.person(500, 114, 18, 'give', { skin: PALE, robe: PINK, hair: '#4b4238' }, -1); yield; p.person(556, 116, 17, 'sway', { skin: '#b79f7c', robe: '#7e8a6a', bare: true, hair: '#352c26' }, -1); p.waves(140, 670, 182, 26, [DUSK, STEEL, '#8197a0'], 2); },
  // Sun after rain.
  function* (p) { p.ball(222, 50, 30, PINK); p.rays(222, 50, 37, 96, 18, '#cfa345', 0, PI * 1.05); p.cloud(410, 46, 250, 50, PINK, 5); p.cloud(610, 40, 210, 42, DUSK, 8); for (let i = 0; i < 4; i++) p.tube([[170 + i * 34, 204], [236 + i * 30, 146 - (i % 2) * 14]], [12, 6], i % 2 ? STEEL : SMOKE);
    p.person(356, 114, 18, 'reach', { skin: PALE, robe: '#7e8a6a', hair: '#4b4238' }, -1); yield; p.person(440, 118, 18, 'stride', { skin: PALE, robe: SMOKE, short: true, bare: true, hair: '#5a4a3a' }, -1); yield; p.person(524, 114, 18, 'walk', { skin: '#a98a66', robe: STEEL, hair: '#352c26' }, -1); yield; p.person(592, 146, 17, 'kneel', { skin: PALE, robe: PINK, hair: '#4b4238' }, -1); p.lamb(646, 178, 15, -1); },
  // Searchlights over those who watch.
  function* (p) { for (const [a, b] of [[190, 330], [450, 280], [500, 640], [300, 540]]) p.tube([[a, 214], [b, -6]], [8, 11], '#cda545'); p.cloud(180, 80, 170, 66, SMOKE, 4); p.cloud(640, 72, 170, 66, PINK, 9); p.cloud(410, 36, 220, 36, DUSK, 6);
    p.person(276, 116, 18, 'stride', { skin: PALE, robe: STEEL, short: true, hair: '#3f3830' }); yield; p.person(356, 114, 18, 'give', { skin: PALE, robe: PINK, hair: '#5a4a3a' }); yield; p.person(462, 148, 18, 'kneel', { skin: '#a98a66', robe: '#7e8a6a', hair: '#352c26' }, -1); yield; p.person(534, 116, 18, 'stand', { skin: PALE, robe: SMOKE, hair: '#4b4238' }, -1); p.ball(602, 152, 27, STEEL); p.ball(602, 152, 16, PALE); p.ball(602, 152, 7, PINK); p.waves(150, 660, 194, 26, [DUSK, '#7a7f68'], 1); },
  // At the wheel.
  function* (p) { for (const [x, y] of [[232, 46], [300, 72], [566, 44], [634, 66]]) p.bird(x, y, 13, PALE, x > 400 ? -1 : 1); p.cloud(130, 62, 150, 54, SMOKE, 2); const X = 408; for (let i = 0; i < 8; i++) p.tube([[X, 108], [X + cos((i * PI) / 4) * 66, 108 + sin((i * PI) / 4) * 66]], [5, 4], '#8f4a3c'); p.c.strokeStyle = '#8f4a3c'; p.c.lineWidth = 9; p.c.beginPath(); p.c.arc(X, 108, 48, 0, 7); p.c.stroke(); p.ball(X, 108, 10, '#b88a4a');
    p.person(304, 118, 18, 'stride', { skin: PALE, robe: SMOKE, short: true, bare: true, hair: '#4b4238' }); yield; p.person(224, 116, 17, 'stand', { skin: '#a98a66', robe: STEEL, hair: '#352c26' }); yield; p.person(500, 116, 18, 'reach', { skin: PALE, robe: PINK, hair: '#5a4a3a' }, -1); yield; p.person(590, 150, 17, 'sit', { skin: PALE, robe: '#7e8a6a', hair: '#4b4238' }, -1); p.waves(130, 680, 180, 30, [DUSK, STEEL, '#93a29a'], 2); },
];
function guardian(p: Pen, w: number, i: number) {
  const f = i % 2 ? -1 : 1, X = w / 2; for (const s of [-1, 1]) { p.tree(X + s * 66, 204, 118, DARKLEAF, 3 + i * 2 + s, 0.34); p.cloud(X + s * 126, 56, 110, 40, DUSK, 4 + i + s); }
  p.poly([[X - 42, 206], [X - 42, 140], [X + 42, 140], [X + 42, 206]], '#9a9678'); p.poly([[X - 50, 140], [X - 50, 128], [X + 50, 128], [X + 50, 140]], '#b9b394'); for (const y of [162, 184]) p.line([[X - 40, y], [X + 40, y]], '#7d7a60', 2); p.line([[X - 10, 142], [X - 10, 162]], '#7d7a60', 2); p.line([[X + 14, 162], [X + 14, 184]], '#7d7a60', 2);
  p.person(X - f * 12, 104, 17, 'lie', { skin: i > 1 ? '#c7b38c' : PALE, robe: [PINK, '#8a94a6', '#a3a27a', '#b19a7c'][i], bare: true, halo: '#cda545', hair: '#6a4430', wings: ['#6f6b8a', '#b9bdb4'] }, f, 0);
}

/** Border of the mosaics along their slanting sides and both edges: a red line, a gold and cream key pattern, a dark line. (0, 0) is the upper left corner. */
function border(c: C, w: number, h: number, top: number) {
  // The sides are arcs round the middle of the arches beside them.
  const px = h / 1.62, R = 2.5 * px, cy = h + 0.55 * px, side = (y: number, k: number) => { const q = Math.sqrt(Math.max(0, (R + k) ** 2 - (cy - y) ** 2)); return q - Math.sqrt(R * R - cy * cy); };
  const path = (k: number) => { c.beginPath(); for (let i = 0; i <= 20; i++) { const y = k + ((h - 2 * k) * i) / 20; c.lineTo(side(y, k) + top, y); } for (let i = 20; i >= 0; i--) { const y = k + ((h - 2 * k) * i) / 20; c.lineTo(w - side(y, k) - top, y); } c.closePath(); };
  for (const [k, l, col] of [[3, 7, '#7f3a28'], [12, 11, '#c3a052'], [12, 7, '#e4dcc0'], [20, 3, '#3f3a30']] as const) { path(k); c.strokeStyle = col; c.lineWidth = l; c.stroke(); }
  path(12); c.setLineDash([4, 5]); c.strokeStyle = '#a4562f'; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
}

/** Draw a height map in this cell and light it. */
export function* carve(c: C, r: number[], lo: number[], hi: number[], draw: (p: Pen, w: number, h: number) => void | Generator<void>, o: { k?: number; wrap?: boolean; lw?: number; mid?: number[] } = {}): Generator<void> { const p = new Pen(c, true, '', o.lw ?? 1), g = round(p.floor * 255); c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(0, 0, r[2], r[3]); const d = draw(p, r[2], r[3]); if (d) yield* d; yield; yield* emboss(c, r[0], r[1], r[2], r[3], { lo, hi, ...o }); }
const STONE: [number[], number[]] = [[116, 113, 104], [236, 233, 222]];

/** Leaded glass behind iron: broad black and white borders, a blue lattice of white, pale blue and yellow panes, white ribbons that run in points towards two medallions. */
function* stained(c: C, w: number, h: number): Generator<void> {
  const r = dice(12), m = w / 2, K = '#17181b', LEAD = '#3d5f8a', arc = (x: number, y: number, q: number, a = 0, b = PI * 2) => { c.beginPath(); c.arc(x, y, q, a, b); c.stroke(); }, dia = (x: number, y: number, a: number, b: number) => { c.beginPath(); c.moveTo(x, y - b); c.lineTo(x + a, y); c.lineTo(x, y + b); c.lineTo(x - a, y); c.fill(); };
  c.fillStyle = '#eef5f7'; c.fillRect(-2, -2, w + 4, h + 4); c.lineCap = 'round';
  // Panes of the lattice, in the middle field.
  const X0 = 58, X1 = w - 58, d = 17.5; for (let j = 0; j * d < h + d; j++) for (let i = -1; X0 + i * 2 * d < X1 + d; i++) { const x = X0 + i * 2 * d + (j % 2 ? d : 0), q = r(); c.fillStyle = q > 0.93 ? '#f2cf6a' : q > 0.88 ? '#e8a690' : q > 0.55 ? '#b6d9ee' : q > 0.35 ? '#d6eaf4' : '#fbfdfc'; dia(x, j * d, d, d); }
  c.strokeStyle = LEAD; c.lineWidth = 2.6; for (let k = -30; k < 40; k++) { c.beginPath(); c.moveTo(X0, k * 2 * d); c.lineTo(X1, k * 2 * d + (X1 - X0)); c.moveTo(X1, k * 2 * d); c.lineTo(X0, k * 2 * d + (X1 - X0)); c.stroke(); } c.fillStyle = '#ffffff'; for (let j = 0; j * d < h; j++) for (let i = 0; i < 5; i++) dia(X0 + i * 2 * d + (j % 2 ? 0 : d), j * d, 4.5, 4.5);
  yield; // Borders: a chain of black lozenges and hooks on white.
  for (const x of [10, w - 56]) { c.fillStyle = '#f7faf9'; c.fillRect(x, 0, 46, h); const M = x + 23; for (let y = 22; y < h; y += 42) { c.fillStyle = '#a9cfe8'; dia(M - 14, y + 21, 6, 9); dia(M + 14, y + 21, 6, 9); c.fillStyle = K; dia(M, y, 8, 13); dia(M, y + 21, 5, 6); c.strokeStyle = K; c.lineWidth = 3.4; for (const s of [-1, 1]) { arc(M + s * 15, y - 9, 7, s > 0 ? 1.2 : -1.6, s > 0 ? 4.8 : 2.0); arc(M + s * 15, y + 9, 7, s > 0 ? 1.4 : -1.9, s > 0 ? 5.0 : 1.7); } c.lineWidth = 3; c.beginPath(); c.moveTo(M, y - 21); c.lineTo(M, y + 21); c.moveTo(M - 20, y + 21); c.lineTo(M + 20, y + 21); c.stroke(); } c.fillStyle = K; c.fillRect(x < 50 ? x + 44 : x - 2, 0, 5, h); }
  yield; // White ribbons, edged in black, from the medallions to the corners of each field; scrolls at head and foot.
  const Y = [h * 0.31, h * 0.62], rib = (P: number[][]) => { for (const [q, col] of [[12, K], [7, '#ffffff']] as const) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); c.stroke(); } };
  for (const y of Y) for (const s of [-1, 1]) { rib([[m + s * 6, y - 92], [m + s * 22, y - 52], [m + s * 68, y - 34]]); rib([[m + s * 6, y + 92], [m + s * 22, y + 52], [m + s * 68, y + 34]]); }
  for (const [y, e] of [[4, 1], [h - 4, -1]]) { c.fillStyle = '#eef6fa'; c.fillRect(X0, e > 0 ? 0 : h - 58, X1 - X0, 58); c.strokeStyle = K; for (const s of [-1, 1]) for (const [q, v, u] of [[20, 20, 13], [48, 34, 14], [22, 48, 8], [52, 12, 7]]) { c.lineWidth = 4.4; arc(m + s * q, y + e * v, u, 0.4, 5.6); c.lineWidth = 2.6; arc(m + s * q, y + e * v, u * 0.45, 2.4, 7.4); } c.lineWidth = 4; c.beginPath(); c.moveTo(X0, y + e * 57); c.lineTo(X1, y + e * 57); c.stroke(); }
  yield; // Medallions where the bars cross.
  for (const [i, y] of Y.entries()) { c.fillStyle = '#f8fbfb'; c.beginPath(); c.arc(m, y, 45, 0, 7); c.fill(); for (let k = 0; k < 8; k++) { const a = (k * PI) / 4 + PI / 8, x = m + cos(a) * 21, v = y + sin(a) * 21; c.fillStyle = k % 2 ? '#a9cfe8' : '#dbeaf2'; c.beginPath(); c.arc(x, v, 11, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 3.6; arc(x, v, 10); c.lineWidth = 2.2; arc(x, v, 4); } c.strokeStyle = K; c.lineWidth = i ? 9 : 4; arc(m, y, i ? 41 : 46); c.lineWidth = 3.4; arc(m, y, 33); if (!i) arc(m, y, 38); }
  c.fillStyle = K; for (const y of Y) c.fillRect(0, y - 7, w, 14); c.fillRect(m - 8, 0, 16, h); c.fillRect(-2, 0, 13, h); c.fillRect(w - 11, 0, 13, h); c.fillRect(0, -2, w, 12); c.fillRect(0, h - 10, w, 12);
}

/** One coffer of the dome with a quarter of a diamond in each corner, seen square on. */
function coffer(c: C, w: number) {
  const m = w / 2, oct = (a: number, col: string) => { const q = a * w, k = q * 0.4142; c.beginPath(); for (const [x, y] of [[-k, -q], [k, -q], [q, -k], [q, k], [k, q], [-k, q], [-q, k], [-q, -k]]) c.lineTo(m + x, m + y); c.closePath(); c.fillStyle = col; c.fill(); }, r = dice(31);
  c.fillStyle = '#6e5722'; c.fillRect(0, 0, w, w);
  // Gilt leaf work on the ribs.
  for (let i = 0; i < 1100; i++) { const x = r() * w, y = r() * w; c.fillStyle = ['#dcc272', '#a98a40', '#f7ebb8', '#77602a', '#33260e'][floor(r() * 5)]; c.beginPath(); c.ellipse(x, y, 2.4 + r() * 4, 1.6 + r() * 2.2, r() * 3.1, 0, 7); c.fill(); }
  const dia = (k: number, col: string) => { for (const [x, y] of [[0, 0], [w, 0], [0, w], [w, w]]) { c.beginPath(); c.moveTo(x - k * w, y); c.lineTo(x, y - k * w); c.lineTo(x + k * w, y); c.lineTo(x, y + k * w); c.closePath(); c.fillStyle = col; c.fill(); } };
  dia(0.232, '#4a3510'); dia(0.224, '#f1e8c8'); dia(0.190, '#6a4e1c'); for (const [X, Y] of [[0, 0], [w, 0], [0, w], [w, w]]) for (let i = 0; i < 28; i++) { const u = (i % 7) / 7, a = floor(i / 7) * (PI / 2), q = 0.168 * w, x = q * (1 - u), y = q * u; c.fillStyle = i % 2 ? '#f3dc94' : '#8a6a26'; c.beginPath(); c.arc(X + cos(a) * x - sin(a) * y, Y + sin(a) * x + cos(a) * y, w * 0.0095, 0, 7); c.fill(); } dia(0.146, '#4a3310'); dia(0.13, '#c08a66'); dia(0.07, '#cc9a76');
  oct(0.452, '#4a3510'); oct(0.444, '#f1e8c8'); oct(0.41, '#b39a5c'); oct(0.402, '#37230f');
  // Egg and dart down the brown sides.
  for (let s = 0; s < 8; s++) for (let i = 0; i < 9; i++) { const a = (s * PI) / 4, u = ((i + 0.5) / 9 - 0.5) * 0.31 * w, d = 0.367 * w, X = m + cos(a) * d - sin(a) * u, Y = m + sin(a) * d + cos(a) * u; c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = '#7d5824'; c.beginPath(); c.ellipse(0, 0, w * 0.022, w * 0.0125, 0, 0, 7); c.fill(); c.fillStyle = '#cfa550'; c.beginPath(); c.ellipse(-w * 0.007, -w * 0.002, w * 0.011, w * 0.006, 0, 0, 7); c.fill(); c.restore(); }
  oct(0.332, '#8a6a2a'); for (let s = 0; s < 8; s++) for (let i = 0; i < 10; i++) { const a = (s * PI) / 4, u = ((i + 0.5) / 10 - 0.5) * 0.27 * w, d = 0.326 * w; c.fillStyle = i % 2 ? '#fff2ba' : '#4d3510'; c.beginPath(); c.arc(m + cos(a) * d - sin(a) * u, m + sin(a) * d + cos(a) * u, w * 0.0088, 0, 7); c.fill(); }
  oct(0.316, '#e6d9ab'); oct(0.302, '#efe4bd'); oct(0.248, '#8f7234'); oct(0.24, '#12302f'); oct(0.222, '#1f4846'); oct(0.198, '#295652');
}

/** The rose hanging in each coffer: two rings of petals round a boss. */
function rose(c: C, w: number) {
  const m = w / 2, p = (n: number, d: number, r: number, q: number, col: string, a0 = 0, sh = 0) => { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + a0; c.save(); c.translate(m + cos(a) * d * w - sh, m + sin(a) * d * w - sh); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, r * w, q * w, 0, 0, 7); c.fill(); c.restore(); } };
  p(8, 0.104, 0.07, 0.046, '#1a1305'); p(8, 0.102, 0.062, 0.038, '#7a5a1e'); p(8, 0.1, 0.054, 0.029, '#876a30', 0, 1); p(8, 0.095, 0.032, 0.010, '#d2b670', 0, 2); p(8, 0.062, 0.036, 0.024, '#5a4012', PI / 8); p(8, 0.06, 0.029, 0.017, '#a5843e', PI / 8, 1);
  for (const [r, col] of [[0.036, '#3f2c0a'], [0.029, '#b98f3c'], [0.017, '#fbe8a8']] as const) { c.fillStyle = col; c.beginPath(); c.arc(m - 1, m - 1, r * w, 0, 7); c.fill(); }
}

const text = (c: C, t: string, x: number, y: number, px: number, col: string, wide = 0.16, max = 1e4) => { c.font = `500 ${px}px ${SERIF}`; c.letterSpacing = `${(px * wide).toFixed(1)}px`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x + (px * wide) / 2, y, max); c.letterSpacing = '0px'; };

/** Draws one cell, in its own corner of the sheet. A little spills over the edge so that small copies of the picture stay clean. */
type Draw = (c: C, w: number, h: number, r: number[]) => void | Generator<void>;
const DRAW: [Cell, Draw][] = [
  ...MURALS.map((f, i): [Cell, Draw] => [`m${i}` as Cell, function* (c, w, h) { gilt(c, w, h, 7 + i * 5, ...([['#8a7326', '#b98a2c', '#cf6a22'], ['#6f6a22', '#a98a2c', '#c0701f'], ['#93701f', '#bf7f22', '#c9551b'], ['#7c7424', '#a9812a', '#c76a22'], ['#7a5a1c', '#a8641c', '#b9461a'], ['#8a6a20', '#b5601c', '#a83c18']][i % 6] as [string, string, string])); yield; yield* f(new Pen(c, false, '#4a2f1c', 1.1), c); }]),
  ['window', stained], ['coffer', function* (c, w) { coffer(c, w); yield; rose(c, w); }],
  ['medal', (c, w, h) => { // a gilt roundel between garlands, on yellow plaster
    c.fillStyle = '#cdb983'; c.fillRect(-2, -2, w + 4, h + 4); const p = new Pen(c, false, '#6a4a14', 1), m = w / 2, y = h * 0.52;
    for (const s of [-1, 1]) { const q = (a: number, b: number): P => [m + s * a, y + b]; p.tube([q(66, -46), q(92, -40), q(108, -10), q(140, 12), q(170, -8), q(186, -44), q(206, -56)], [3, 6, 8, 9, 8, 5, 3], '#a87f2f'); for (let i = 0; i < 22; i++) { const k = i / 21, a = 78 + k * 118, b = -44 + sin(k * PI) * 58; p.ball(...q(a, b + (i % 2 ? 7 : -6)), 6.2, ['#c79f4a', '#8f6a25', '#e0c06c'][i % 3], 5); } p.tube([q(196, -52), q(200, -18), q(194, 26), q(204, 48)], [4, 7, 8, 2], '#a87f2f', { folds: 2 }); p.tube([q(66, -46), q(78, -60), q(90, -52)], [4, 4, 2], '#c79f4a'); }
    for (const [r, col] of [[64, '#7c5a22'], [60, '#d9b765'], [57, '#8d8674'], [55, '#e9e2d0'], [44, '#9a7a38'], [41, '#6f5420'], [39, '#b98a34'], [30, '#c79a42']] as const) { c.fillStyle = col; c.beginPath(); c.arc(m, y, r, 0, 7); c.fill(); }
  }],
  ['cornice', function* (c, w, h, r) { // from below: beads, teeth, brackets with roses between them, a leaf moulding, a gilt edge
    yield* carve(c, r, [66, 56, 52], [236, 222, 202], (p) => {
      const g = (y0: number, y1: number, v: number) => { const q = round(v * 255); c.fillStyle = `rgb(${q},${q},${q})`; c.fillRect(0, h - y1, w, y1 - y0); };
      g(0, 26, 0.3); for (let i = 0; i < 18; i++) { c.fillStyle = 'rgb(190,190,190)'; c.fillRect(i * (w / 18) + 1.5, h - 25, w / 18 - 4, 22); }
      g(26, 46, 0.5); for (let i = 0; i < 24; i++) p.ball((i + 0.5) * (w / 24), h - 36, 3.4, '', 6, 0, 0.95);
      g(46, 104, 0.2); for (let i = 0; i < 3; i++) { const x = (i + 0.5) * (w / 3); p.poly([[x - 16, h - 50], [x + 16, h - 50], [x + 17, h - 98], [x - 17, h - 98]], '', 0.7); p.tube([[x, h - 54], [x, h - 74], [x, h - 94]], [12, 10, 13], '', { folds: 3, high: 0.98 }); p.ball(i * (w / 3), h - 76, 9, '', 9, 0, 0.6); }
      g(104, 134, 0.92); g(134, 140, 0.4); g(140, 200, 0.42); for (let i = 0; i < 12; i++) { const x = (i + 0.5) * (w / 12); p.tube([[x, h - 144], [x, h - 170], [x, h - 196]], [6, 7, 2], '', { folds: 1, high: 0.85 }); p.tube([[x + w / 24, h - 144], [x + w / 24, h - 190]], [2, 3], '', { high: 0.7 }); }
      g(200, 214, 0.85); g(214, h, 0.3);
    }, { k: 3.6 });
    // The outermost edge belongs to the dome and is gilt.
    const q = dice(5); c.fillStyle = '#5b4716'; c.fillRect(0, 0, w, h - 216); for (let i = 0; i < 420; i++) { c.fillStyle = ['#d8b659', '#a98430', '#f0dc92', '#7c6120', '#3f3210'][floor(q() * 5)]; c.beginPath(); c.ellipse(q() * w, q() * (h - 218), 2 + q() * 3.6, 1.4 + q() * 2, q() * 3.1, 0, 7); c.fill(); } c.fillStyle = '#ece5cb'; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 222, w, 8);
  }],
  ['swag', (c, w, h, r) => carve(c, r, [88, 85, 78], [255, 253, 248], (p) => { // a garland hung between ribbons, a rose over it
    p.floor = 0.3; c.fillStyle = 'rgb(77,77,77)'; c.fillRect(0, 0, w, h); const at = (k: number): P => [w * k, 26 + sin(k * PI) * 56];
    for (const x of [0, w]) { p.tube([[x - 3, 12], [x - 7, 60], [x + 5, 112]], [6, 9, 3], '', { folds: 1, high: 0.62 }); p.tube([[x + 3, 12], [x + 8, 50], [x - 3, 86]], [5, 7, 2], '', { high: 0.55 }); p.ball(x, 18, 12, '', 10); }
    for (let i = 1; i < 21; i++) { const k = i / 21, [x, y] = at(k), e = 5 + sin(k * PI) * 13; for (const d of [-0.75, 0.75, 0]) p.ball(x + (i % 2) * 3, y + d * e, 6 + sin(k * PI) * 3.2, '', undefined, 0, d ? 0.72 : 0.98); }
    for (let i = 0; i < 8; i++) p.tube([[w / 2 + cos(i * 0.785) * 5, 22 + sin(i * 0.785) * 5], [w / 2 + cos(i * 0.785) * 17, 22 + sin(i * 0.785) * 17]], [4, 7], '', { high: 0.8 }); p.ball(w / 2, 22, 7, '');
  }, { k: 3.4, mid: [208, 205, 197], wrap: true })],
  ['wreath', function* (c, _w, _h, r) { yield* carve(c, r, [110, 100, 92], [248, 244, 232], (p) => { p.wreath(48, 48, 25, 11, ''); }, { k: 2 }); // the marble behind it is dark red
    const I = c.getImageData(...(r as [number, number, number, number])), d = I.data; for (let i = 0; i < d.length; i += 4) { const x = (i / 4) % 96 - 48, y = floor(i / 384) - 48, q = Math.hypot(x, y); if (q > 41 || q < 13) { d[i] = 74; d[i + 1] = 34; d[i + 2] = 32; } } c.putImageData(I, r[0], r[1]); }],
  ['grille', (c, _w, _h, r) => carve(c, r, [24, 17, 8], [196, 150, 74], (p, w, h) => { p.floor = 0.02; c.fillStyle = '#050505'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = (i + 0.5) * (w / 3); for (let k = 0; k < 8; k++) p.tube([[x, h / 2], [x + cos(k * 0.785) * 13, h / 2 + sin(k * 0.785) * 13]], [2, 5], '', { high: 0.9 }); for (const s of [-1, 1]) for (const d of [-1, 1]) p.tube([[x + s * 40, h / 2 + d * 30], [x + s * 34, h / 2 + d * 8], [x + s * 18, h / 2 + d * 24], [x + s * 4, h / 2 + d * 28]], [3, 5, 5, 3], '', { high: 0.8 }); } for (const [a, b] of [[[4, 5], [w - 4, 5]], [[4, h - 5], [w - 4, h - 5]], [[5, 4], [5, h - 4]], [[w - 5, 4], [w - 5, h - 4]]] as [P, P][]) p.tube([a, b], [5, 5], '', { high: 0.95, ends: false }); }, { k: 2.4 })],
  ['egg', (c, _w, _h, r) => carve(c, r, ...STONE, (p, w, h) => { for (let i = 0; i < 9; i++) { const x = (i + 0.5) * (w / 9); p.tube([[x, h - 4], [x, h * 0.55], [x, 5]], [5, 10, 9], '', { high: 0.95, folds: 1 }); p.tube([[x + w / 18, h - 4], [x + w / 18, 6]], [1.5, 3], '', { high: 0.7 }); } c.fillStyle = 'rgb(210,210,210)'; c.fillRect(0, h - 4, w, 4); c.fillRect(0, 0, w, 3); }, { k: 2.2 })],
  ['vine', (c, _w, _h, r) => carve(c, r, [150, 148, 142], [238, 236, 228], (p, w, h) => { p.floor = 0.35; c.fillStyle = 'rgb(89,89,89)'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = (i + 0.5) * (w / 4), s = i % 2 ? 1 : -1; c.strokeStyle = 'rgb(200,200,200)'; c.lineWidth = 3; c.beginPath(); c.arc(x, h / 2, 13, s, s + 5); c.stroke(); p.ball(x, h / 2, 5, ''); p.tube([[x + 14, h / 2], [x + 32, h / 2 - s * 9], [x + 50, h / 2]], [2, 5, 2], '', { high: 0.7 }); } for (let i = 0; i < 40; i++) p.ball((i + 0.5) * (w / 40), h - 6, 2.4, ''); }, { k: 1.6 })],
  ['door', (c, w, h) => { c.fillStyle = '#4a2716'; c.fillRect(-2, -2, w + 4, h + 4); for (const s of [0, 1]) for (const [y, e] of [[8, 34], [48, 70], [124, 58]]) { const x = 7 + (s * w) / 2, l = w / 2 - 13; c.fillStyle = '#2c150b'; c.fillRect(x, y, l, e); c.fillStyle = '#6a3a20'; c.fillRect(x + 3, y + 3, l - 5, e - 5); c.fillStyle = '#57301b'; c.fillRect(x + 7, y + 7, l - 13, e - 13); } c.fillStyle = '#1d0e07'; c.fillRect(w / 2 - 1, 0, 2, h); c.fillStyle = '#d8b058'; for (const s of [-6, 6]) { c.beginPath(); c.arc(w / 2 + s, 104, 2.6, 0, 7); c.fill(); } }],
  ['label', (c, w, h) => { c.fillStyle = '#17181a'; c.fillRect(-2, -2, w + 4, h + 4); c.fillStyle = '#ece9e0'; c.fillRect(3, 3, w - 6, h - 6); c.fillStyle = '#55524b'; for (let i = 0; i < 5; i++) c.fillRect(12, 16 + i * 8, w - 24 - ((i * 13) % 22), 2.4); }],
  ['lace', (c, w, h) => { // pale scrolls on the yellow vault of the lobbies
    c.fillStyle = '#cf9a35'; c.fillRect(-2, -2, w + 4, h + 4); c.strokeStyle = 'rgba(246,226,170,.75)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const x = (i + 0.5) * (w / 4), s = i % 2 ? 1 : -1; c.beginPath(); c.ellipse(x, 60, 20, 24, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(x, 60, 9, s, s + 5); c.stroke(); c.beginPath(); c.arc(x + 27, 44, 7, 0, 5); c.stroke(); c.beginPath(); c.arc(x + 27, 74, 7, 2, 7); c.stroke(); } for (const y of [100, 114, 14]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 6; x < w; x += 12) { c.beginPath(); c.arc(x, 107, 4, PI, 0); c.stroke(); } }],
  ...WIDE.map((f, i): [Cell, Draw] => [`w${i}` as Cell, function* (c, w, h) { mosaicGround(c, w, h, 40 + i); yield* f(new Pen(c, false, '#d2c9ab', 0.9)); yield; border(c, w, h, 0); }]),
  ...[0, 1, 2, 3].map((i): [Cell, Draw] => [`n${i}` as Cell, function* (c, w, h) { mosaicGround(c, w, h, 60 + i); yield; guardian(new Pen(c, false, '#d2c9ab', 0.9), w, i); yield; border(c, w, h, 0); }]),
  ['altar', (c, w, h) => { // the large painting at the end of the passage: people round an altar under a light
    const g = c.createRadialGradient(w / 2, 120, 10, w / 2, 170, 300); g.addColorStop(0, '#fbeebc'); g.addColorStop(0.35, '#c9bd9c'); g.addColorStop(0.75, '#75808c'); g.addColorStop(1, '#3f4a52'); c.fillStyle = g; c.fillRect(-2, -2, w + 4, h + 4); const p = new Pen(c, false, '#4a3c38', 0.9);
    p.cloud(60, 130, 150, 60, '#8d95a4', 3); p.cloud(214, 150, 130, 60, '#8d95a4', 7); p.person(134, 138, 21, 'reach', { skin: '#ecd9b6', robe: '#f3ead0', hair: '#a4672f', halo: '#f2d98c' }); p.branch([[162, 62], [172, 40], [190, 26]], 9, '#8fa35e', 5);
    p.poly([[84, 330], [84, 262], [184, 262], [184, 330]], '#7d7466'); p.poly([[76, 262], [76, 250], [192, 250], [192, 262]], '#a69a84'); for (const [x, r] of [[118, 9], [134, 13], [150, 9]]) p.tube([[x, 252], [x + 1, 252 - r * 1.6]], [r * 0.6, 1.5], '#f2b04a');
    p.person(46, 270, 25, 'give', { skin: '#d2a781', robe: '#a4392a', hair: '#3b251b' }); p.person(224, 270, 25, 'give', { skin: '#e6c9a4', robe: '#4c5f86', bare: true, hair: '#4a3222' }, -1); p.person(96, 372, 20, 'sit', { skin: '#e3c4a0', robe: '#c98d8a', bare: true, hair: '#5a3826' }); p.person(188, 374, 20, 'sit', { skin: '#8d6146', robe: '#5b7f8c', hair: '#201614' }, -1); p.branch([[20, 404], [130, 396], [244, 406]], 14, '#4f6a48', 14);
  }],
  ['flag', (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#e9e4d8' : '#9d1f2e'; c.fillRect(-2, (h * i) / 13, w + 4, h / 13 + 1); } c.fillStyle = '#252f57'; c.fillRect(-2, -2, w * 0.42, (h * 7) / 13 + 2); c.fillStyle = '#e9e4d8'; for (let i = 0; i < 20; i++) c.fillRect(5 + (i % 5) * 12, 6 + floor(i / 5) * 12, 4, 4); }],
  ['flag2', (c, w, h) => { c.fillStyle = '#efe9dc'; c.fillRect(-2, -2, w + 4, h + 4); c.fillStyle = '#8fbfe0'; c.fillRect(-2, h / 6, w + 4, h / 6); c.fillRect(-2, (h * 4) / 6, w + 4, h / 6); c.fillStyle = '#c4243a'; for (let i = 0; i < 4; i++) { c.beginPath(); for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2, q = k % 2 ? 5 : 11; c.lineTo(w * (0.2 + 0.2 * i) + cos(a) * q, h / 2 + sin(a) * q); } c.fill(); } }],
  ['words', (c, w, h) => { c.fillStyle = '#d3cba6'; c.fillRect(-2, -2, w + 4, h + 4); for (const [d, col] of [[1.2, '#f3ecd0'], [0, '#8a6a26']] as const) text(c, 'CHARITY  ·  JUSTICE  ·  BROTHERLY LOVE  ·  FIDELITY  ·', w / 2 + d, h * 0.54 + d, 31, col, 0.62, w - 20); }],
  ...(['charity', 'brothers', 'fidelity', 'justice'] as const).map((n, i): [Cell, (c: C, w: number, h: number) => void] => [n, (c, w, h) => { c.fillStyle = '#4b2422'; c.fillRect(-2, -2, w + 4, h + 4); const r = dice(9 + i); for (let k = 0; k < 9; k++) { c.strokeStyle = 'rgba(190,150,140,.28)'; c.lineWidth = 0.8 + r(); const x = r() * w; c.beginPath(); c.moveTo(x, -2); c.lineTo(x + (r() - 0.5) * 40, h / 2); c.lineTo(x + (r() - 0.5) * 70, h + 2); c.stroke(); } text(c, ['CHARITY', 'BROTHERLY LOVE', 'FIDELITY', 'JUSTICE'][i], w / 2, h * 0.55, i === 1 ? 33 : 40, '#dcc48a', i === 1 ? 0.06 : 0.16, w * 0.94); }]),
  ['sun', (c, w) => { // glass of the skylight: a sunburst round a gilt boss
    const m = w / 2, g = c.createRadialGradient(m, m, 20, m, m, m); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#eef6fb'); g.addColorStop(0.75, '#c3dbea'); g.addColorStop(1, '#a9c6da'); c.fillStyle = g; c.fillRect(-2, -2, w + 4, w + 4);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2; c.fillStyle = i % 2 ? 'rgba(255,255,255,.85)' : 'rgba(140,176,204,.35)'; c.beginPath(); c.moveTo(m, m); c.lineTo(m + cos(a - 0.05) * m * 0.92, m + sin(a - 0.05) * m * 0.92); c.lineTo(m + cos(a + 0.05) * m * 0.92, m + sin(a + 0.05) * m * 0.92); c.fill(); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + 0.1; c.strokeStyle = 'rgba(236,208,74,.85)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(m, m, m * (0.5 + (i % 2) * 0.07), a, a + 0.24); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(m + cos(a) * m * 0.3, m + sin(a) * m * 0.3); c.lineTo(m + cos(a + 0.1) * m * 0.46, m + sin(a + 0.1) * m * 0.46); c.stroke(); }
    c.strokeStyle = 'rgba(120,150,176,.5)'; c.lineWidth = 1.4; for (let i = 0; i < 48; i++) { const a = (i / 48) * PI * 2; c.beginPath(); c.moveTo(m + cos(a) * m * 0.2, m + sin(a) * m * 0.2); c.lineTo(m + cos(a) * m, m + sin(a) * m); c.stroke(); } for (const q of [0.38, 0.66, 0.84]) { c.beginPath(); c.arc(m, m, m * q, 0, 7); c.stroke(); }
  }],
  ['day', (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f4f9fc'); g.addColorStop(0.6, '#dbe9ef'); g.addColorStop(1, '#a9bd9c'); c.fillStyle = g; c.fillRect(-2, -2, w + 4, h + 4); c.fillStyle = '#5b2a26'; for (const x of [0, w - 22]) c.fillRect(x, 0, 22, h); c.fillStyle = '#2b2724'; c.fillRect(w / 2 - 3, 0, 6, h); for (const y of [h * 0.3, h * 0.65]) c.fillRect(0, y - 3, w, 6); c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); }],
];
function mosaicGround(c: C, w: number, h: number, seed: number) { const g = c.createLinearGradient(0, 0, 0, h), r = dice(seed); g.addColorStop(0, '#8a8b66'); g.addColorStop(1, OLIVE); c.fillStyle = g; c.fillRect(-2, -2, w + 4, h + 4); for (let i = 0; i < 160; i++) { c.fillStyle = r() > 0.5 ? 'rgba(210,200,150,.10)' : 'rgba(40,44,30,.12)'; c.fillRect(r() * w, r() * h, 10 + r() * 34, 4 + r() * 9); } }

/** A sheet of drawings, done a little per frame on the way there and kept for the rest of the visit. */
export const sheet = (w: number, h: number, list: [number[], Draw][]) => new Ahead(function* () {
  const e = document.createElement('canvas'); e.width = w; e.height = h;
  const c = e.getContext('2d', { willReadFrequently: true })!;
  /** Have it drawn now, or all of it would be drawn at once at the end. */
  const flush = (r: number[]) => { c.getImageData(r[0], r[1], 1, 1); };
  for (const [r, f] of list) { yield; c.save(); c.beginPath(); c.rect(r[0], r[1], r[2], r[3]); c.clip(); c.translate(r[0], r[1]); const g = f(c, r[2], r[3], r); if (g) for (const _ of g) { flush(r); yield; } c.restore(); flush(r); }
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.shared = true;
  return t;
});
/** All drawings of the hall. */
export const SHEET = sheet(SIZE, SIZE, DRAW.map(([n, f]) => [RECTS[n], f]));
export { text, tone };
export type { Draw };
