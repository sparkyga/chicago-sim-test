import { cells, sheet, carve, text, type Draw } from './paint';
import type { C, Look, P, Pen, PoseName } from './pen';

const { sin, cos, PI, floor } = Math;
const W = 2048, H = 1792;
/** Where the carved and cast work of the outside lies on its sheet: x, y, width, height. Stone carries about 165 pixels to the metre. */
const RECTS = {
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`f${i}`, [(i % 2) * 1024, floor(i / 2) * 256, 1024, 256]])) as Record<`f${number}`, number[]>,
  fan: [0, 1024, 512, 400], leaf: [512, 1024, 176, 552], strip: [688, 1024, 76, 552], p0: [768, 1024, 240, 240], p1: [1008, 1024, 240, 240], p2: [1248, 1024, 240, 240], p3: [1488, 1024, 240, 240], palm: [1728, 1024, 96, 240], soffit: [1824, 1024, 128, 128], wreath: [1824, 1152, 96, 96],
  discs: [768, 1264, 512, 112], scroll: [1280, 1264, 256, 64], key: [1536, 1264, 96, 128], card: [1632, 1264, 64, 88], arc0: [768, 1376, 640, 60], arc1: [1408, 1376, 640, 60], sign: [768, 1440, 1024, 180], plaque: [1792, 1440, 256, 100], words0: [0, 1640, 2048, 64], words1: [0, 1704, 2048, 64],
} satisfies Record<string, number[]>;
export type Cut = keyof typeof RECTS;
const NAMES = Object.keys(RECTS) as Cut[];
/** Number of a drawing, as the vertices carry it. */
export const cut = (n: Cut) => NAMES.indexOf(n);
export const CUTS = cells(RECTS, W, H);

const LO = [92, 83, 68], MID = [203, 195, 180], HI = [255, 250, 238], FOOT = 252;
/** How high the hips are in each pose, in heads. */
const HIP: Record<PoseName, number> = { stand: 3.95, sway: 3.85, reach: 3.95, give: 3.95, walk: 3.75, stride: 3.6, kneel: 2.1, bow: 1.75, sit: 1.95, lie: 0.55, fly: 5, soar: 4.6 };
type One = [x: number, pose: PoseName, flip?: number, look?: Look, s?: number];
/** People standing on the lower edge, one row behind the other. */
function* crowd(p: Pen, L: One[], lift: number, s = 27): Generator<void> { for (let i = 0; i < L.length; i++) { const [x, pose, flip = 1, look = {}, k = s] = L[i]; p.lift = lift; p.person(x, FOOT - HIP[pose] * k, k, pose, look, flip); p.lift = 1; if (i % 3 === 2) yield; } yield; }
const spear = (p: Pen, x: number, a: number) => p.tube([[x - sin(a) * 120, 250], [x + sin(a) * 110, 14]], [3, 3], '', { high: 0.7 });
const shield = (p: Pen, x: number, y: number, r = 34) => { p.ball(x, y, r, '', r * 1.12, 0.1, 0.85); p.ball(x, y, r * 0.35, '', undefined, 0, 1); };
const N: Look = { bare: true, short: true }, G: Look = {}, T: Look = { short: true }, WING: Look = { bare: true, wings: ['', ''] };

/** A third row, so far back that only heads and arms show between the others. */
const far = (p: Pen, seed: number) => crowd(p, Array.from({ length: 9 }, (_, i): One => [30 + i * 118 + ((i * 37 + seed * 53) % 40), (['walk', 'reach', 'stand', 'give', 'sway', 'stride'] as const)[(i * 5 + seed) % 6], (i + seed) % 3 ? 1 : -1, i % 2 ? T : G]), 0.36, 24);
/** The triumphs of war on the right of the door, those of peace on the left: people of no time in particular. */
const SCENES: ((p: Pen) => Generator<void>)[] = [
  // Beside the door: a winged mourner with a sword laid down, the fallen, the ones who go on.
  function* (p) { yield* far(p, 1); yield* crowd(p, [[330, 'walk', 1, G], [520, 'reach', 1, G], [700, 'stride', 1, T], [880, 'reach', -1, G]], 0.6, 25); p.tube([[34, 40], [60, 150], [70, 244]], [5, 9, 3], '', { high: 0.95 }); p.tube([[34, 84], [82, 70]], [5, 5], ''); yield* crowd(p, [[150, 'sit', -1, WING, 30], [318, 'lie', 1, N], [452, 'kneel', -1, G], [590, 'stride', 1, N], [742, 'bow', 1, N], [900, 'stride', 1, T], [1000, 'kneel', -1, N]], 1); shield(p, 650, 150); spear(p, 660, 0.25); spear(p, 850, 0.32); shield(p, 960, 140, 30); },
  // Horses.
  function* (p) { yield* far(p, 2); yield* crowd(p, [[120, 'stride', 1, T], [470, 'reach', -1, G], [800, 'stride', 1, T]], 0.6, 25); for (const [x, r, l] of [[330, 0.3, 0.7], [250, 0.18, 1], [660, 0.34, 0.75], [590, 0.2, 1]] as const) { p.lift = l; p.horse(x, 138, 34, '', 1, r); yield; } p.lift = 1; p.person(236, 74, 21, 'sit', N, 1); p.person(570, 72, 21, 'sit', T, 1); spear(p, 300, 0.5); spear(p, 640, 0.52); yield* crowd(p, [[60, 'stride', 1, N], [420, 'lie', -1, N], [800, 'lie', 1, N], [880, 'stride', 1, N], [990, 'bow', -1, G]], 1); shield(p, 936, 128); },
  // Those who march.
  function* (p) { yield* far(p, 3); yield* crowd(p, Array.from({ length: 8 }, (_, i): One => [70 + i * 128, 'walk', 1, T]), 0.6, 25); for (let i = 0; i < 8; i++) spear(p, 90 + i * 128, 0.16); yield* crowd(p, [[20, 'walk', 1, T], [150, 'walk', 1, N], [285, 'stride', 1, T], [430, 'walk', 1, N], [560, 'bow', 1, G], [690, 'give', -1, G], [840, 'walk', 1, T], [975, 'stride', 1, N]], 1); shield(p, 330, 136); shield(p, 880, 140); },
  // Those who are left.
  function* (p) { yield* far(p, 4); p.lift = 0.6; p.cloud(300, 60, 360, 90, '', 3); p.cloud(760, 50, 380, 80, '', 8); p.poly([[470, 250], [470, 90], [520, 70], [528, 250]], '', 0.55); p.poly([[560, 250], [560, 170], [620, 140], [640, 250]], '', 0.5); p.lift = 1; yield* crowd(p, [[150, 'walk', 1, G], [380, 'give', 1, G], [860, 'reach', -1, G]], 0.65, 25); yield* crowd(p, [[60, 'bow', 1, G], [240, 'walk', 1, G], [318, 'walk', 1, T, 17], [440, 'sit', 1, G], [560, 'kneel', -1, G], [700, 'lie', 1, N], [800, 'kneel', -1, G], [950, 'stand', -1, G]], 1); },
  // Beside the door again: a winged guest lets a dove go, a child looks on.
  function* (p) { yield* far(p, 5); p.lift = 0.5; p.rays(1000, 60, 30, 170, 15, '', PI * 0.55, PI * 1.45); p.lift = 1; p.bird(962, 56, 22, '', 1); yield* crowd(p, [[130, 'sway', 1, G], [330, 'reach', 1, G], [560, 'give', 1, G]], 0.6, 25); yield* crowd(p, [[860, 'sit', 1, WING, 30], [716, 'kneel', 1, T, 19], [600, 'reach', 1, G], [490, 'sway', -1, G], [390, 'sway', 1, G], [230, 'walk', 1, G], [130, 'walk', 1, T, 18], [40, 'stride', 1, N]], 1); p.branch([[640, 40], [676, 74], [690, 130]], 11, ''); },
  // Harvest.
  function* (p) { yield* far(p, 6); p.lift = 0.7; p.tree(150, 250, 240, [''], 5, 0.4); yield; p.tree(870, 250, 230, [''], 9, 0.42); p.lift = 1; yield* crowd(p, [[420, 'reach', 1, G], [660, 'walk', -1, G]], 0.62, 25); for (const x of [520, 580]) for (let i = -5; i <= 5; i++) p.tube([[x + i * 2, 250], [x + i * 1.4, 170], [x + i * 9, 96 + (i % 2) * 10]], [4, 5, 7], '', { high: 0.75 }); yield; p.horse(300, 146, 32, '', 1, 0); yield* crowd(p, [[70, 'kneel', 1, G], [420, 'stride', -1, N], [680, 'bow', -1, N], [790, 'give', -1, G], [950, 'reach', -1, G]], 1); p.ball(752, 124, 24, '', 12); for (let i = 0; i < 6; i++) p.ball(734 + i * 7, 112 - (i % 2) * 7, 8, ''); },
  // Song and dance.
  function* (p) { yield* far(p, 7); yield* crowd(p, [[90, 'sway', 1, G], [300, 'sway', -1, G], [500, 'sway', 1, G], [900, 'stand', -1, G]], 0.62, 25); yield* crowd(p, [[40, 'sit', 1, G], [190, 'reach', -1, G], [300, 'stride', 1, G], [410, 'reach', 1, G], [520, 'stride', -1, G], [640, 'sway', 1, N], [780, 'sit', -1, N], [950, 'walk', -1, G]], 1); p.lamb(872, 224, 24, -1); p.tube([[716, 90], [700, 140], [716, 190]], [5, 7, 5], ''); p.tube([[716, 90], [752, 82], [760, 176], [716, 190]], [4, 5, 5, 4], ''); },
  // Builders and readers.
  function* (p) { yield* far(p, 8); p.lift = 0.6; for (const [x, y, w, h] of [[420, 170, 90, 80], [512, 170, 90, 80], [466, 88, 92, 80], [560, 88, 70, 80]]) p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '', 0.6); p.poly([[820, 250], [820, 40], [900, 40], [900, 250]], '', 0.5); p.lift = 1; yield* crowd(p, [[180, 'reach', 1, G], [700, 'give', -1, T]], 0.65, 25); yield* crowd(p, [[70, 'sit', 1, G], [250, 'give', 1, G], [370, 'stride', 1, N], [640, 'stride', -1, N], [760, 'kneel', 1, N], [900, 'stand', -1, G], [990, 'sit', -1, G]], 1); p.poly([[118, 150], [160, 140], [164, 180], [122, 188]], '', 0.9); },
];

/** Seated figures in the square panels under the eaves. */
const SEATED: ((p: Pen) => void)[] = [
  (p) => { shield(p, 60, 150, 42); p.person(132, 176, 29, 'sit', G, 1); p.tube([[204, 60], [206, 226]], [4, 4], ''); },
  (p) => { p.person(104, 176, 29, 'sit', G, 1); p.person(186, 190, 17, 'give', T, -1); p.wreath(190, 62, 22, 8, ''); },
  (p) => { p.person(136, 176, 29, 'sit', G, -1); p.tube([[52, 70], [36, 130], [58, 190]], [6, 8, 6], ''); p.tube([[52, 70], [92, 62], [94, 176], [58, 190]], [5, 6, 6, 5], ''); for (const x of [66, 76, 86]) p.line([[x, 76], [x, 182]], 'rgb(200,200,200)', 2); },
  (p) => { p.poly([[178, 226], [178, 60], [214, 60], [214, 226]], '', 0.5); p.person(100, 176, 29, 'sit', { beard: true }, 1); p.poly([[146, 128], [186, 116], [192, 146], [152, 158]], '', 0.95); },
];
const BLACK = [3, 4, 3], CAST = [68, 71, 64];
/** Bronze ornament: a rod frame, a chain of rings along it, flowers, scrolls. */
const rod = (p: Pen, a: P, b: P, w = 5) => p.tube([a, b], [w, w], '', { high: 0.95, ends: false });
const chain = (p: Pen, a: P, b: P, n: number, r: number) => { const h = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; p.ball(x, y, h ? r * 1.7 : r, '', h ? r : r * 1.7, 0, 0.7); p.ball(x, y, h ? r * 0.9 : r * 0.45, '', h ? r * 0.45 : r * 0.9, 0, 0.12); } };
const flower = (p: Pen, x: number, y: number, r: number) => { for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; p.tube([[x + cos(a) * r * 0.2, y + sin(a) * r * 0.2], [x + cos(a) * r, y + sin(a) * r]], [r * 0.12, r * 0.32], '', { high: 0.85 }); } p.ball(x, y, r * 0.3, ''); };
const curl = (p: Pen, x: number, y: number, r: number, a0: number, d: number) => { const q: P[] = []; for (let i = 0; i <= 9; i++) { const k = i / 9, a = a0 + d * k * 5.6; q.push([x + cos(a) * r * (1 - k * 0.75), y + sin(a) * r * (1 - k * 0.75)]); } p.tube(q, q.map((_, i) => 5 - i * 0.28), '', { high: 0.85 }); };
const urn = (p: Pen, x: number, y: number, s: number) => { p.tube([[x, y + s], [x, y + s * 0.7], [x, y + s * 0.3], [x, y - s * 0.3], [x, y - s * 0.6], [x, y - s * 0.8]], [s * 0.3, s * 0.12, s * 0.4, s * 0.42, s * 0.2, s * 0.36], '', { folds: 3, high: 0.95 }); for (const d of [-1, 1]) { curl(p, x + d * s * 0.95, y + s * 0.1, s * 0.5, d > 0 ? PI : 0, d); curl(p, x + d * s * 0.62, y - s * 1.15, s * 0.42, d > 0 ? PI * 0.6 : PI * 0.4, d); } flower(p, x, y - s * 1.35, s * 0.36); };

/** Letters cut into limestone: dark in the groove, light on the lower edge. */
const cutText = (c: C, w: number, h: number, t: string, px: number, wide: number, bg = '#d2c6aa') => { c.fillStyle = bg; c.fillRect(-2, -2, w + 4, h + 4); for (const [d, col] of [[1.4, '#efe5cd'], [0, '#7a6c52']] as const) text(c, t, w / 2 + d, h * 0.54 + d, px, col, wide, w - 12); };
const stone = (draw: (p: Pen, w: number, h: number) => void | Generator<void>, o: { k?: number; wrap?: boolean } = {}): Draw => (c, _w, _h, r) => carve(c, r, LO, HI, draw, { k: 3.6, mid: MID, ...o });
const bronze = (draw: (p: Pen, w: number, h: number) => Generator<void>): Draw => (c, _w, _h, r) => carve(c, r, BLACK, CAST, function* (p, w, h) { p.floor = 0.04; c.fillStyle = 'rgb(8,8,8)'; c.fillRect(0, 0, w, h); yield* draw(p, w, h); }, { k: 2.6 });

const DRAW: [Cut, Draw][] = [
  ...SCENES.map((f, i): [Cut, Draw] => [`f${i}` as Cut, stone(f)]), ...SEATED.map((f, i): [Cut, Draw] => [`p${i}` as Cut, stone(f)]),
  ['palm', stone((p) => { p.branch([[48, 236], [44, 130], [50, 8]], 21, '', 13); })],
  ['soffit', stone((p) => { p.c.fillStyle = 'rgb(140,140,140)'; p.c.fillRect(0, 0, 128, 128); p.c.fillStyle = 'rgb(20,20,20)'; p.c.fillRect(12, 12, 104, 104); p.c.fillStyle = 'rgb(60,60,60)'; p.c.fillRect(22, 22, 84, 84); for (const r of [40, 27]) for (let i = 0; i < 8; i++) { const a = (i * PI) / 4 + (r < 30 ? PI / 8 : 0); p.tube([[64 + cos(a) * r * 0.3, 64 + sin(a) * r * 0.3], [64 + cos(a) * r, 64 + sin(a) * r]], [r * 0.12, r * 0.33], '', { folds: 1, high: r < 30 ? 0.95 : 0.7 }); } p.ball(64, 64, 9, ''); })],
  ['wreath', stone((p) => p.wreath(48, 48, 26, 11, ''))],
  ['discs', stone((p, w) => { p.c.fillStyle = 'rgb(190,190,190)'; p.c.fillRect(0, 0, w, 6); for (let i = 0; i < 21; i++) p.ball((i + 0.5) * (w / 21), 16, 9, '', 10, 0, 0.9); for (let i = 0; i < 5; i++) { const x = (i + 0.5) * (w / 5); for (const d of [-1, 1]) { p.tube([[x + d * 50, 106], [x + d * 46, 70], [x + d * 52, 36]], [6, 9, 4], '', { folds: 1, high: 0.7 }); p.tube([[x + d * 50, 92], [x + d * 38, 104]], [5, 3], '', { high: 0.6 }); p.tube([[x + d * 50, 44], [x + d * 38, 34]], [5, 3], '', { high: 0.6 }); } p.ball(x, 70, 33, '', 33, 0, 0.8); p.ball(x, 70, 21, '', 21, 0, 0.95); } }, { wrap: true })],
  ['scroll', stone((p, w) => { p.floor = 0.4; p.c.fillStyle = 'rgb(102,102,102)'; p.c.fillRect(0, 0, w, 64); for (let i = 0; i < 4; i++) { const x = i * 64; p.tube([[x - 34, 54], [x, 52], [x + 26, 34], [x + 34, 18], [x + 46, 14], [x + 54, 26], [x + 44, 34]], [4, 5, 5, 5, 5, 4, 3], '', { high: 0.85 }); } }, { k: 2, wrap: true })],
  ['key', stone((p) => { p.poly([[14, 124], [6, 4], [90, 4], [82, 124]], '', 0.3); p.wreath(48, 66, 24, 9, ''); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * PI * 2) / 5; p.tube([[48, 66], [48 + cos(a) * 15, 66 + sin(a) * 15]], [6, 1], '', { high: 0.95 }); } for (const d of [-1, 1]) curl(p, 48 + d * 25, 20, 13, d > 0 ? 0 : PI, -d); })],
  ['arc0', (c, w, h) => cutText(c, w, h, 'THE TRIUMPHS OF PEACE ENDURE', 40, 0.1)], ['arc1', (c, w, h) => cutText(c, w, h, 'THE TRIUMPHS OF WAR PERISH', 40, 0.14)],
  ['words0', (c, w, h) => cutText(c, w, h, 'BY THE BENEVOLENT AND PROTECTIVE ORDER OF ELKS OF', 56, 0.2)], ['words1', (c, w, h) => cutText(c, w, h, 'THE UNITED STATES OF AMERICA IN HONOR OF THOSE WHO SERVED', 56, 0.1)],
  ['fan', bronze(function* (p, w, h) { // half round light over the door: rays, flowers and a chain round the edge
    const x = w / 2, y = 260, R = 250; for (let i = 0; i <= 24; i++) { const a = PI + (i / 24) * PI; for (const [r, s] of [[R - 6, 7], [R - 62, 5]]) if (i < 24) { const b = PI + ((i + 1) / 24) * PI; p.tube([[x + cos(a) * r, y + sin(a) * r], [x + cos(b) * r, y + sin(b) * r]], [s, s], '', { high: 0.95, ends: false }); } }
    yield; for (let i = 0; i < 15; i++) { const a = PI + ((i + 0.5) / 15) * PI; flower(p, x + cos(a) * (R - 34), y + sin(a) * (R - 34), 17); } yield; for (let i = 0; i < 22; i++) { const a = PI + ((i + 0.5) / 22) * PI; p.ball(x + cos(a) * (R - 78), y + sin(a) * (R - 78), 9, '', 9, 0, 0.7); }
    yield; for (let i = 0; i < 7; i++) { const a = PI + ((i + 0.5) / 7) * PI; p.tube([[x + cos(a) * 42, y + sin(a) * 42], [x + cos(a) * 100, y + sin(a) * 100], [x + cos(a) * 156, y + sin(a) * 156]], [5, 8, 15], '', { folds: 2 }); if (i < 6) { const b = PI + ((i + 1) / 7) * PI; for (const d of [-1, 1]) curl(p, x + cos(b) * 132 + d * sin(b) * 16, y + sin(b) * 132 - d * cos(b) * 16, 17, b + PI / 2, d); } } p.ball(x, y - 4, 40, '', 34, 0, 0.6); p.wreath(x, y - 6, 26, 8, '');
    yield; for (const v of [y + 8, y + 78, h - 8]) rod(p, [0, v], [w, v], 6); for (let i = 0; i < 7; i++) { const q = 40 + i * 72; if (i !== 3) { curl(p, q - 14, y + 43, 20, 0, 1); curl(p, q + 16, y + 43, 20, PI, -1); } } urn(p, x, y + 48, 26); chain(p, [0, h - 34], [w, h - 34], 18, 8); for (const v of [76, w - 76]) rod(p, [v, y + 8], [v, h], 6);
  })],
  ['leaf', bronze(function* (p, w, h) { for (const v of [5, w - 5]) rod(p, [v, 0], [v, h], 5); for (const v of [6, 262, 440, h - 6]) rod(p, [0, v], [w, v], 6); for (const v of [30, 238, 286, 418, 464, h - 28]) chain(p, [36, v], [w - 36, v], 7, 6); yield; for (const [a, b] of [[14, 254], [270, 432]]) for (const v of [21, w - 21]) chain(p, [v, a], [v, b], Math.round((b - a) / 26), 6); yield; for (const [x, y] of [[21, 22], [w - 21, 22], [21, 246], [w - 21, 246], [21, 280], [w - 21, 280], [21, 424], [w - 21, 424]]) flower(p, x, y, 12); yield; urn(p, w / 2, 168, 40); flower(p, w / 2, 66, 17); yield; urn(p, w / 2, 372, 34); for (const d of [-1, 1]) { curl(p, w / 2 + d * 42, 506, 24, d > 0 ? PI : 0, d); } urn(p, w / 2, 508, 18); })],
  ['strip', bronze(function* (p, w, h) { for (const v of [5, w - 5]) rod(p, [v, 0], [v, h], 5); for (const v of [6, 262, 440, h - 6]) rod(p, [0, v], [w, v], 6); yield; urn(p, w / 2, 170, 24); flower(p, w / 2, 70, 16); flower(p, w / 2, 230, 14); urn(p, w / 2, 368, 22); urn(p, w / 2, 508, 17); })],
  ['sign', (c, w, h) => { c.fillStyle = '#1d1e20'; c.fillRect(-2, -2, w + 4, h + 4); text(c, 'NATIONAL MEMORIAL', w / 2, h * 0.34, 74, '#d9d3c2', 0.12, w - 60); text(c, 'AND HEADQUARTERS', w / 2, h * 0.75, 50, '#d9d3c2', 0.16, w - 60); }],
  ['plaque', (c, w, h) => { c.fillStyle = '#c0a262'; c.fillRect(-2, -2, w + 4, h + 4); c.fillStyle = '#25241f'; c.fillRect(4, 4, w - 8, h - 8); text(c, 'VETERANS MEMORIAL', w / 2, h * 0.36, 23, '#cfb26e', 0.06, w - 24); text(c, 'AND NATIONAL HEADQUARTERS', w / 2, h * 0.68, 17, '#cfb26e', 0.05, w - 24); }],
  ['card', (c, w, h) => { c.fillStyle = '#26272a'; c.fillRect(-2, -2, w + 4, h + 4); c.fillStyle = '#f3f1ea'; c.fillRect(3, 3, w - 6, h - 6); ['OPEN', 'TO THE', 'PUBLIC'].forEach((t, i) => text(c, t, w / 2, 22 + i * 21, 17, '#202226', 0.02, w - 10)); }],
];
/** Everything carved or cast on the outside. */
export const RELIEF = sheet(W, H, DRAW.map(([n, f]) => [RECTS[n], f]));
