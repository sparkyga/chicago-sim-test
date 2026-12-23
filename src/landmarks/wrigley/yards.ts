import { M } from '../../game/art';
import { C } from '../../world/classes';
import { Bay } from './bay';
import { WAY_LEFT, WAY_RIGHT } from './bowl';
import { SILLS, creases, split, yardY } from './ground';
import { Kit, PAINT, Signs, UP, shade } from './kit';
import { LOBBY, SERVICE, lobbyAt } from './outfield';
import { DECK_Y, FRAMES, SHEFFIELD_X, at, type P2 } from './plan';
import { K_LEFT, X_RIGHT, kRight } from './seats';

/** The walls on Waveland and Sheffield Avenues, the yards in both corners, the bleacher gate and the drive onto the field. */
const GREEN = shade(PAINT.steel, 1.05), CREAM = shade(PAINT.cream, 0.97);
/** Underside of the walkway behind the bleachers. */
const UNDER = DECK_Y - 0.32;
type Kind = 'brick' | 'door' | 'window' | 'gate' | 'ticket' | 'poster';

/** One stretch of street wall: brick on a stone foot, piers at both ends, and something in the middle. */
function stretch(K: Kit, signs: Signs, a: P2, b: P2, ground: number, top: number, kind: Kind, label = '') {
  const B = Bay.world(K, a, b), w = B.w, m = w / 2, lo = ground - 0.7, half = Math.min(m - 0.5, kind === 'gate' ? 2.6 : kind === 'window' ? 1.9 : 1.6), y0 = kind === 'window' ? ground + 1.1 : lo, y1 = ground + (kind === 'gate' ? 3.35 : kind === 'window' ? 3.1 : 2.75);
  const hole: [number, number, number, number][] = kind === 'gate' || kind === 'door' || kind === 'window' ? [[m - half, m + half, y0, y1]] : [];
  if (kind === 'gate') B.wall(0, w, lo, top, -0.35, 0, PAINT.brick, M.BRICK, hole); else B.skin(0, w, lo, top, 0, 0.22, PAINT.brick, M.BRICK, hole);
  for (const [u0, u1] of [[0, 0.42], [w - 0.42, w]]) B.box(u0, u1, lo, top, 0, 0.12, CREAM, M.CONCRETE, 'kb');
  for (const [u0, u1] of kind === 'gate' || kind === 'door' ? [[-0.008, m - half], [m + half, w + 0.008]] : [[-0.008, w + 0.008]]) B.box(u0, u1, lo, ground + 0.42, 0, 0.16, PAINT.stone, M.STONE, 'kb');
  if (hole.length || y1 + 1.18 < top) B.box(0, w, y1 + (hole.length ? 0 : 1), y1 + (hole.length ? 0.24 : 1.18), 0, 0.09, CREAM, M.CONCRETE); // a low wall ends below that band
  if (kind === 'door') { B.rect(m - half, m + half, lo, y1, -0.2, shade(GREEN, 1.05), M.BOARDS); B.strip(m, ground, m, y1, -0.18, 0.06, shade(GREEN, 0.6)); for (const o of [-0.16, 0.16]) B.rect(m + o - 0.03, m + o + 0.03, ground + 0.95, ground + 1.3, -0.17, PAINT.brass); }
  if (kind === 'window') { B.rect(m - half, m + half, y0, y1, -0.2, 0x2a3a3c, M.GLASS); for (let i = 0; i <= 4; i++) B.strip(m - half + (half * i) / 2, y0, m - half + (half * i) / 2, y1, -0.17, 0.07, GREEN); B.strip(m - half, y0 + 1.3, m + half, y0 + 1.3, -0.165, 0.07, GREEN); }
  // Green awnings over windows and ticket counters.
  if (kind === 'window' || kind === 'ticket') {
    const e = kind === 'window' ? half + 0.25 : 2.7, y = kind === 'window' ? y1 + 0.24 : ground + 3.32, q = [B.p(m - e, y + 0.1, 0.95), B.p(m + e, y + 0.1, 0.95), B.p(m + e, y + 0.62, 0.05), B.p(m - e, y + 0.62, 0.05)], c = 0x2c6b4a;
    K.thin.quad(q[0], q[1], q[2], q[3], c, M.FABRIC); K.thin.quad(B.p(m - e, y - 0.12, 0.95), B.p(m + e, y - 0.12, 0.95), q[1], q[0], PAINT.cream, M.FABRIC);
    for (const u of [m - e, m + e]) K.thin.quad(B.p(u, y + 0.1, 0.05), B.p(u, y + 0.1, 0.95), B.p(u, y + 0.62, 0.05), B.p(u, y + 0.62, 0.05), shade(c, 0.85), M.FABRIC);
  }
  if (kind === 'poster') { signs.put(signs.text(label.split(' '), 0.8, '#f0e9d6', '#234a39', 128, { edge: '#e8dfc7', size: 0.78 }), B.p(m, ground + 2, 0.12), B.right, UP, 1.6, 2); B.box(m - 0.88, m + 0.88, ground + 0.92, ground + 3.08, 0, 0.08, GREEN); }
  if (kind === 'ticket') { for (let i = 0; i < 3; i++) { const u = m + (i - 1) * 1.6; B.box(u - 0.55, u + 0.55, ground + 1, ground + 2.3, 0, 0.07, GREEN).rect(u - 0.45, u + 0.45, ground + 1.1, ground + 2.2, 0.08, 0x24302f, M.GLASS).box(u - 0.6, u + 0.6, ground + 0.93, ground + 1, 0, 0.3, CREAM, M.CONCRETE); } signs.put(signs.text('TICKETS', 6, '#f4efe0', '#234a39', 96), B.p(m, ground + 2.95, 0.06), B.right, UP, 3.6, 0.6, true); }
  if (kind === 'gate' && label) { const wide = Math.min(w - 1, 5.6); // On the bricks if they are high enough, else on top of the wall.
    const on = top > y1 + 1.55, sy = on ? y1 + 0.92 : top + 0.75; B.box(m - wide / 2 - 0.08, m + wide / 2 + 0.08, sy - 0.5, sy + 0.5, on ? 0 : -0.1, 0.1, GREEN, 0, on ? 'k' : ''); if (!on) for (const u of [m - wide / 3, m + wide / 3]) K.bar(B.p(u, top, -0.02), B.p(u, sy, -0.02), 0.14, GREEN); signs.put(signs.text(label, wide / 0.86, '#f4efe0', '#234a39', 88, { edge: '#5d8c75' }), B.p(m, sy, 0.13), B.right, UP, wide, 0.86, true); for (const [u, e] of [[m - half + 0.06, 1], [m + half - 0.06, -1]]) for (let i = 0; i < 6; i++) { if (!i) { const a = B.p(u, 0, -0.35), b = B.p(u, 0, -1.72); K.fence(a[0], a[2], b[0], b[2], ground - 0.5, ground + 2.5); } const d = -0.4 - i * 0.26; K.bar(B.p(u, ground + 0.06, d), B.p(u, ground + 2.5, d), 0.04, GREEN); if (!i) for (const y of [0.15, 1.3, 2.45]) K.bar(B.p(u + e * 0.001, ground + y, -0.4), B.p(u, ground + y, -1.7), 0.05, GREEN); } }
  if (kind === 'gate') B.solid(0, m - half, ground - 2, top, -0.35, 0.1).solid(m + half, w, ground - 2, top, -0.35, 0.1).solid(m - half, m + half, y1, top, -0.35, 0); else B.solid(0, w, ground - 2, top, -0.35, 0.1);
  return B;
}
/** Plain brick wall with a stone cap, seen from both sides. */
function free(K: Kit, a: P2, b: P2, lo: number, top: number, th = 0.35, hole: [number, number, number, number][] = []) {
  const B = Bay.world(K, a, b);
  B.wall(0, B.w, lo, top, -th, 0, PAINT.brick, M.BRICK, hole).box(-0.05, B.w + 0.05, top, top + 0.12, -th - 0.05, 0.05, PAINT.stone, M.CONCRETE, '');
  B.side(0, lo, top, -th, 0, PAINT.brick, M.BRICK).side(B.w, lo, top, -th, 0, PAINT.brick, M.BRICK, true);
  let u = 0; for (const h of [...hole].sort((p, q) => p[0] - q[0])) { B.solid(u, h[0], lo - 1, top + 0.1, -th, 0).solid(h[0], h[1], h[3], top + 0.1, -th, 0); u = h[1]; } B.solid(u, B.w, lo - 1, top + 0.1, -th, 0);
  return B;
}
/** Floor inside a convex ring of corners. With `cuts` it is cut along these lines first, so that it can bend there. */
function floor(K: Kit, r: P2[], y: (x: number, z: number) => number, cuts: [P2, P2][] = [], color = shade(PAINT.floor, 1.06)) {
  let list = [r.map((p) => [p[0], 0, p[1]])];
  for (const [a, b] of cuts) list = list.flatMap((c) => split(c, a[0], a[1], b[0], b[1]));
  for (const c of list) for (let i = 1; i + 1 < c.length; i++) { const t = [c[0], c[i], c[i + 1]], up = (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]) - (t[2][0] - t[0][0]) * (t[1][2] - t[0][2]) < 0 ? t : [t[0], t[2], t[1]], q = up.map((p) => K.w(p[0], y(p[0], p[2]) + 0.006, p[2])); K.draw.quad(q[0], q[1], q[2], q[2], color, M.CONCRETE); }
}

export function yards(signs: Signs): Kit {
  const K = new Kit();
  waveland(K, signs); sheffield(K, signs); leftYard(K, signs); rightYard(K, signs); lobby(K, signs);
  return K;
}

function waveland(K: Kit, signs: Signs) {
  // From the corner of the bleachers back to the left field yard, so that the street is on the right.
  const a: P2 = [-385.3, -3221.05], b: P2 = [-505.4, -3218.25], n = 21, kinds: Kind[] = ['brick', 'ticket', 'poster', 'window', 'door', 'door', 'window', 'poster', 'window', 'brick', 'door', 'window', 'poster', 'window', 'brick', 'door', 'window', 'poster', 'window', 'door', 'brick'], posters = ['BLEACHERS UPSTAIRS', 'WRIGLEY FIELD', 'IVY SINCE 1937', 'HOME RUNS LAND HERE'];
  for (let i = 0, p = 0; i < n; i++) { const q = (f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], g = 5.46 + (7.34 - 5.46) * ((i + 0.5) / n); stretch(K, signs, q(i / n), q((i + 1) / n), g, UNDER, kinds[i], kinds[i] === 'poster' ? posters[p++ % 4] : ''); }
}

function sheffield(K: Kit, signs: Signs) {
  // North part, below the walkway.
  const a: P2 = [-367.05, SERVICE.z0], b: P2 = [-368.38, -3204.66], n = 14, kinds: Kind[] = ['poster', 'window', 'brick', 'window', 'poster', 'window', 'brick', 'door', 'door', 'window', 'poster', 'window', 'door', 'brick'], posters = ['BALL HAWKS WELCOME', 'DAY BASEBALL', 'RIGHT FIELD RULES'];
  for (let i = 0, p = 0; i < n; i++) { const q = (f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], g = 5.8 - 0.55 * ((i + 0.5) / n); stretch(K, signs, q(i / n), q((i + 1) / n), g, UNDER, kinds[i], kinds[i] === 'poster' ? posters[p++ % 3] : ''); }
  // Round the corner of Waveland, left and right of the bleacher gate.
  for (const [p, q, kind] of [[[-368.38, -3204.66], [-372.2, -3210.65], 'window'], [[-372.2, -3210.65], [-374.78, -3213.8], 'brick'], [[-374.78, -3213.8], [-379.64, -3218.06], 'gate'], [[-379.64, -3218.06], [-385.3, -3221.05], 'poster']] as [P2, P2, Kind][]) {
    stretch(K, signs, p, q, 5.38, UNDER, kind, kind === 'gate' ? 'BLEACHERS' : 'BLEACHERS UPSTAIRS');
    // The walkway ends a hand's breadth inside the wall here; the top of the wall reaches under it.
    const B = Bay.world(K, p, q); if (kind !== 'gate') B.level(0, B.w, -0.32, 0, UNDER, PAINT.brick, M.BRICK); B.level(-0.1, B.w + 0.1, -0.8, -0.3, UNDER - 0.01, PAINT.stone, M.CONCRETE).level(-0.1, B.w + 0.1, -0.8, -0.3, UNDER - 0.3, shade(PAINT.cream, 0.7), M.CONCRETE, true).back(-0.1, B.w + 0.1, UNDER - 0.3, UNDER - 0.01, -0.8, shade(PAINT.cream, 0.7), M.CONCRETE).solid(-0.1, B.w + 0.1, UNDER - 0.3, UNDER - 0.01, -0.8, -0.3);
  }
  // The drive onto the field.
  const S = SERVICE, x0 = -376.3, x1 = -367.05, top = UNDER, D = K.draw, head = S.head;
  { const B = Bay.world(K, [x1, S.z1], [x1, S.z0]); B.rect(0, B.w, head, top, 0, PAINT.brick, M.BRICK).back(0, B.w, head, top, -0.35, PAINT.brick, M.BRICK).level(0, B.w, -0.35, 0, head, CREAM, M.CONCRETE, true).box(-0.3, B.w + 0.3, head, head + 0.3, 0, 0.12, CREAM, M.CONCRETE).solid(0, B.w, head, top, -0.35, 0); signs.put(signs.text('SERVICE GATE', 8, '#f4efe0', '#234a39', 64), B.p(B.w / 2, head + 0.85, 0.05), B.right, UP, 3.6, 0.45, true); }
  floor(K, [[x0 - 0.05, S.z0], [x1, S.z0], [x1, S.z1], [x0 - 0.05, S.z1]], (x) => yardY.service(x));
  D.quad(K.w(x0 + 0.4, head + 0.01, S.z0), K.w(x1 - 0.3, head + 0.01, S.z0), K.w(x1 - 0.3, head + 0.01, S.z1), K.w(x0 + 0.4, head + 0.01, S.z1), shade(PAINT.cream, 0.62), M.CONCRETE);
  // Its two side walls; the one to the south has the way into the right field yard.
  { const B = Bay.world(K, [x0 - 0.08, S.z0], [x1, S.z0]); B.rect(0, B.w, 5, head + 0.02, 0, shade(PAINT.brick, 0.85), M.BRICK).solid(0, B.w, 4, head, -0.3, 0); }
  { const B = Bay.world(K, [x1, S.z1], [x0 - 0.08, S.z1]), u0 = 3.05, u1 = 5.8, wall = shade(PAINT.brick, 0.85); B.skin(0, B.w, 5, head + 0.02, 0, 4.2, wall, M.BRICK, [[u0, u1, 5, 8.35]]); B.solid(0, u0, 4, head, -4.2, 0).solid(u1, B.w, 4, head, -4.2, 0).solid(u0, u1, 8.35, head, -4.2, 0); const p = (u: number): P2 => { const q = B.p(u, 0, 0); return [q[0] + K.x, q[2] + K.z]; }; floor(K, [[p(u1)[0], S.z1], [p(u0)[0], S.z1], [p(u0)[0], -3113.4], [p(u1)[0], -3113.4]], yardY.pass); }
  for (const x of [-374, -369.5]) D.quad(K.w(x - 0.6, head - 0.03, -3120.15), K.w(x + 0.6, head - 0.03, -3120.15), K.w(x + 0.6, head - 0.03, -3119.85), K.w(x - 0.6, head - 0.03, -3119.85), 0xfff2d8, M.LIT);
  // Between the drive and the plain wall.
  { const B = Bay.world(K, [x1, -3113.48], [x1, S.z1]); B.rect(0, B.w, 5.1, top, 0, PAINT.brick, M.BRICK).box(0, B.w, 5.1, 6.2, 0, 0.16, PAINT.stone, M.STONE, 'kb').solid(0, B.w, 4, top, -0.3, 0.1); }
  // South part: a wall with nothing behind it but a yard. It stays plain for the small locked door at SPOTS.goatDoor.
  const X = SHEFFIELD_X, T = 10.6, zs = [-3073.2, -3079.8, -3086.4, -3093, -3099.6, -3106.4];
  free(K, [X, -3073.2], [X, -3114.3], 5.1, T);
  for (let i = 0; i < zs.length; i++) { const B = Bay.world(K, [X, -3073.2], [X, -3114.3]), u = -3073.2 - zs[i]; B.box(u, u + 0.6, 5.1, T, 0, 0.14, CREAM, M.CONCRETE, 'kb'); if (i < 5) { const m = u + 3.6, g = 6.05 - i * 0.04; if (i % 2) { signs.put(signs.text((i === 1 ? 'WRIGLEY FIELD' : 'HOME OF THE IVY').split(' '), 0.8, '#f0e9d6', '#234a39', 128, { edge: '#e8dfc7', size: 0.78 }), B.p(m, g + 2, 0.12), B.right, UP, 1.6, 2); B.box(m - 0.88, m + 0.88, g + 0.92, g + 3.08, 0, 0.08, GREEN); } else { B.box(m - 1.9, m + 1.9, g + 1.2, g + 3.3, 0, 0.08, CREAM, M.CONCRETE).rect(m - 1.75, m + 1.75, g + 1.35, g + 3.15, 0.12, 0x33463f, M.LOUVER); } } }
  { const B = Bay.world(K, [X, -3073.2], [X, -3114.3]); B.box(0, 33.3, 5.1, 6.35, 0, 0.08, PAINT.stone, M.STONE, 'kb'); }
}

/** Left field: a yard between the stands and Waveland Avenue, with a stair to the bleachers. */
function leftYard(K: Kit, signs: Signs) {
  const D = K.draw, T = 11.3, x0 = -540, zN = -3217.35, xE = -505.4, g = yardY.left;
  // North wall with the gate, west wall, and the gap to the caretaker's house.
  stretch(K, signs, [-526.2, -3217.7], [x0, -3217.35], 7.78, T, 'gate', 'LEFT FIELD GATE'); stretch(K, signs, [-516, -3217.95], [-526.2, -3217.7], 7.62, T, 'poster', 'ROOFTOPS ACROSS THE STREET'); stretch(K, signs, [xE, -3218.25], [-516, -3217.95], 7.5, T, 'door');
  { const B = Bay.world(K, [xE, -3218.25], [x0, zN]); B.back(0, B.w - 6.9 - 2.6 - 4.28, 6.8, T, -0.36, PAINT.brick, M.BRICK).box(-0.05, B.w + 0.05, T, T + 0.12, -0.42, 0.14, PAINT.stone, M.CONCRETE, ''); }
  free(K, [x0, zN], [x0, -3207.85], 6.9, T);
  { const [ex, ez] = at(0, 29.6); free(K, [x0, -3208.55], [ex, ez], 6.9, T); }
  floor(K, [[x0, zN], [-495.7, -3218], [-495.7, -3209], [x0, -3209.6]], g, creases(SILLS.left)); floor(K, [[x0, -3209.65], [-495.7, -3209.05], [-495.7, -3207.9], [-543.9, -3208.4]], g); floor(K, [at(0.01, 29.5), [-543.9, -3208.5], [-532.2, -3208.5], at(0.01, 18.1)], g); // pieces that meet overlap by a few centimetres, or the light shows between them
  // Inside of the street wall behind the stair.
  { const B = Bay.world(K, [xE, -3217.9], [-496.2, -3218.1]); B.rect(0, B.w, 6.6, UNDER, 0, shade(PAINT.brick, 0.9), M.BRICK).side(0, 10, UNDER, -0.37, 0, PAINT.brick, M.BRICK).level(0, B.w, -0.37, 0, UNDER, PAINT.stone, M.CONCRETE); }
  // Stair up to the walkway behind the bleachers, closed below.
  const a: P2 = [-507.2, -3215.75], b: P2 = [-496.2, -3215.75], w = 2.9, y0 = g(a[0], a[1]);
  K.flight(K.w(a[0], y0, a[1]), K.w(b[0], DECK_Y, b[1]), w, shade(PAINT.concrete, 0.95), M.CONCRETE);
  for (const o of [-1, 1]) {
    const z = a[1] + (o * w) / 2, zz = z - o * 0.06; K.handrail(Array.from({ length: 5 }, (_, i) => K.w(a[0] + ((b[0] - a[0]) * i) / 4, y0 + ((DECK_Y - y0) * i) / 4, zz)), 1.02, GREEN);
    if (o > 0) D.quad(K.w(a[0], y0 - 0.3, z + 0.02), K.w(b[0], y0 - 0.3, z + 0.02), K.w(b[0], DECK_Y - 0.1, z + 0.02), K.w(a[0], y0 - 0.1, z + 0.02), shade(PAINT.brick, 0.95), M.BRICK);
    for (let i = 1; i < 5; i++) { const xa = a[0] + ((b[0] - a[0]) * i) / 5 + 0.4, xb = a[0] + ((b[0] - a[0]) * (i + 1)) / 5; K.block([[xa - K.x, z - K.z - 0.05], [xb - K.x, z - K.z - 0.05], [xb - K.x, z - K.z + 0.05], [xa - K.x, z - K.z + 0.05]], y0 - 1, y0 + ((DECK_Y - y0) * i) / 5 - 0.35); }
  }
  // The gap between the stair and the street wall is narrower than a person, and nobody who falls in could get out. So the wall is thick there, as high as the rail, and one can walk down on it and off its end.
  {
    const zs = a[1] - w / 2, zn = -3218.2, x0 = a[0] - 0.2, slope = (DECK_Y - y0) / (b[0] - a[0]), top = (x: number) => Math.min(UNDER, y0 + (x - a[0]) * slope + 1.02), bend = a[0] + (UNDER - 1.02 - y0) / slope, col = shade(PAINT.brick, 0.95);
    for (const [p, q] of [[x0, bend], [bend, b[0]]]) {
      D.quad(K.w(p, y0 - 0.3, zs), K.w(q, y0 - 0.3, zs), K.w(q, top(q), zs), K.w(p, top(p), zs), col, M.BRICK); D.quad(K.w(p, top(p), zs), K.w(q, top(q), zs), K.w(q, top(q), zn), K.w(p, top(p), zn), PAINT.stone, M.CONCRETE);
      K.floors.quad([p, top(p), zs], [q, top(q), zs], [q, top(q), zn], [p, top(p), zn], 0.4, C.PAVED);
    }
    D.quad(K.w(x0, y0 - 0.3, zn), K.w(x0, y0 - 0.3, zs), K.w(x0, top(x0), zs), K.w(x0, top(x0), zn), col, M.BRICK);
    for (let i = 0, n = 12; i < n; i++) { const p = x0 + ((b[0] - x0) * i) / n, q = x0 + ((b[0] - x0) * (i + 1)) / n; K.block([[p, zs], [q, zs], [q, zn], [p, zn]].map(([x, z]): [number, number] => [x - K.x, z - K.z]), y0 - 1, top(p) - 0.05); }
  }
  // End of the bleachers, from the yard up to the walkway.
  { const W = Bay.world(K, [-496.2, -3218.2], [-496.2, -3214.25]); W.rect(0, W.w, 6.6, DECK_Y - 0.3, 0, PAINT.brick, M.BRICK).side(W.w, 6.6, DECK_Y, -0.5, 0, PAINT.brick, M.BRICK, true); W.solid(0, W.w, 5.5, DECK_Y - 0.35, -0.5, 0); const F = Bay.world(K, [-496.2, -3221.4], [-496.2, -3214.25]); F.rect(0, 4.1, DECK_Y - 0.95, DECK_Y + 0.12, 0.01, GREEN).rect(4.1, F.w, DECK_Y - 0.95, DECK_Y - 0.02, 0.01, GREEN).back(0, 2.9, DECK_Y - 0.95, DECK_Y - 0.3, 0, shade(GREEN, 0.7)).back(0, 4.1, DECK_Y - 0.01, DECK_Y + 0.12, -0.03, GREEN).level(0, 4.1, -0.03, 0.01, DECK_Y + 0.12, GREEN); }
  // The stair is wider than the opening beside the seats: a landing over the end wall fills the rest.
  { const [x0, x1, z0, z1] = [-496.2, -495.7, -3215.4, -3214.25]; D.quad(K.w(x0, DECK_Y, z1), K.w(x1, DECK_Y, z1), K.w(x1, DECK_Y, z0), K.w(x0, DECK_Y, z0), shade(PAINT.floor, 1.02), M.CONCRETE); K.floors.quad([x0, DECK_Y, z1], [x1, DECK_Y, z1], [x1, DECK_Y, z0 - 0.3], [x0, DECK_Y, z0 - 0.3], 0.3, C.PAVED); K.handrail([K.w(x0, DECK_Y, z1 - 0.05), K.w(x1 - 0.08, DECK_Y, z1 - 0.05)], 1.02, GREEN); }
  // The corner between the end of the seats and the end of the ring.
  { const B = Bay.world(K, at(K_LEFT - 0.06, 18.28), at(0, 18.28)), T = 18.8; B.rect(0, B.w, 6.6, T, 0, PAINT.brick, M.BRICK).side(0, 6.6, T, -0.36, 0, PAINT.brick, M.BRICK).back(0, B.w, 12, T, -0.05, shade(PAINT.brick, 0.6), M.BRICK).level(0, B.w, -0.05, 0, T, PAINT.brick, M.BRICK).level(0, 0.4, -0.36, -0.05, T, PAINT.brick, M.BRICK).back(0, 0.4, 17, T, -0.36, shade(PAINT.brick, 0.6), M.BRICK).side(0.4, 17, T, -0.36, -0.05, shade(PAINT.brick, 0.6), M.BRICK, true).solid(0, B.w, 5, T, -0.3, 0); }
  // A pier fills the narrow corner between the stands, the bleachers and the pole.
  { const B = Bay.world(K, [-496.35, -3209.55], [-496.35, -3208.02]); B.box(0, B.w, 6.6, 9.9, -1.3, 0, PAINT.brick, M.BRICK, 'b').solid(0, B.w, 4, 9.9, -1.3, 0); }
  // Way into the concourse, with its sign, and the way up.
  const [sx, sz] = at(K_LEFT, (WAY_LEFT.s0 + WAY_LEFT.s1) / 2), [px, pz] = at(K_LEFT, WAY_LEFT.s1), [qx, qz] = at(K_LEFT, WAY_LEFT.s0), l = Math.hypot(px - qx, pz - qz); // someone in the yard has the street wall on the right
  signs.put(signs.text(['CONCOURSE', 'ALL SECTIONS'], 4.4, '#f4efe0', '#234a39', 120, { edge: '#e8dfc7' }), K.w(sx, WAY_LEFT.head + 0.7, sz - 0.36), [(px - qx) / l, 0, (pz - qz) / l], UP, 4.2, 0.95, true);
  signs.put(signs.text('BLEACHERS', 6, '#f4efe0', '#234a39', 72, { edge: '#e8dfc7' }), K.w(-507.35, y0 + 2.9, -3215.75), [0, 0, 1], UP, 2.6, 0.43, true); D.quad(K.w(-507.35, y0 + 2.685, -3214.45), K.w(-507.35, y0 + 2.685, -3217.05), K.w(-507.35, y0 + 3.115, -3217.05), K.w(-507.35, y0 + 3.115, -3214.45), GREEN); for (const o of [-1.42, 1.42]) { K.bar(K.w(-507.3, y0, -3215.75 + o), K.w(-507.3, y0 + 3.15, -3215.75 + o), 0.09, GREEN); K.post(-507.3 - K.x, -3215.75 + o - K.z, 0.06, y0 - 0.3, y0 + (o < 0 ? 0.9 : 3.15)); } K.bar(K.w(-507.3, y0 + 3.15, -3217.2), K.w(-507.3, y0 + 3.15, -3214.3), 0.09, GREEN);
}

/** Right field: a yard between the stands and Sheffield Avenue. */
function rightYard(K: Kit, signs: Signs) {
  const D = K.draw, g = yardY.right, [ex, ez] = at(FRAMES, 24.2);
  stretch(K, signs, [ex, ez], [SHEFFIELD_X, -3073.2], 6.2, 9.95, 'gate', 'RIGHT FIELD GATE');
  { const B = Bay.world(K, [ex, ez], [SHEFFIELD_X, -3073.2]); B.box(-0.05, B.w + 0.05, 9.95, 10.07, -0.42, 0.14, PAINT.stone, M.CONCRETE, ''); }
  const xi = X_RIGHT + 0.3, sill: P2 = [xi, -3073 + ((SHEFFIELD_X - xi) / (SHEFFIELD_X - ex)) * (ez + 3073)], cuts = creases(SILLS.right); // up to the sidewalk, and into the corner beside it
  floor(K, [[xi, -3113.4], [SHEFFIELD_X, -3113.4], [SHEFFIELD_X, -3073], sill], g, cuts);
  { const z = (q: number) => at(kRight(q), q)[1]; floor(K, [[X_RIGHT - 0.2, z(WAY_RIGHT.s0) - 0.3], [xi + 0.05, z(WAY_RIGHT.s0) - 0.3], [xi + 0.05, z(WAY_RIGHT.s1) + 0.3], [X_RIGHT - 0.2, z(WAY_RIGHT.s1) + 0.3]], g); } // through the wall into the concourse
  // The corner between the end of the seats and the end of the ring.
  { const [ax, az] = at(FRAMES, 18.32); floor(K, [[ex, ez], sill, [xi + 0.05, sill[1]], [xi + 0.05, -3077], [ax, az]], g, cuts); const B = Bay.world(K, [ax, az], at(kRight(18.32) + 0.061, 18.32)), T = 18.62; B.rect(0, B.w, 5.2, T, 0, PAINT.brick, M.BRICK).side(B.w, 5.2, T, -0.37, 0, PAINT.brick, M.BRICK, true).back(0, B.w, 11, T, -0.05, shade(PAINT.brick, 0.6), M.BRICK).level(0, B.w, -0.05, 0, T, PAINT.brick, M.BRICK).level(B.w - 0.4, B.w, -0.37, -0.05, T, PAINT.brick, M.BRICK).back(B.w - 0.4, B.w, 17, T, -0.37, shade(PAINT.brick, 0.6), M.BRICK).side(B.w - 0.4, 17, T, -0.37, -0.05, shade(PAINT.brick, 0.6), M.BRICK).solid(0, B.w, 4, T, -0.34, 0); }
  // Stair up to the walkway behind the bleachers.
  const x = -368.35, z0 = -3098.6, z1 = -3113.45, w = 2.75, y0 = g(x, z0);
  K.flight(K.w(x, y0, z0), K.w(x, DECK_Y, z1), w, shade(PAINT.concrete, 0.95), M.CONCRETE);
  for (const o of [-1, 1]) {
    const X = x + (o * w) / 2; K.handrail(Array.from({ length: 6 }, (_, i) => K.w(X - o * 0.06, y0 + ((DECK_Y - y0) * i) / 5, z0 + ((z1 - z0) * i) / 5)), 1.02, GREEN);
    { const Xo = X + o * 0.02, q = [K.w(Xo, y0 - 0.3, z1), K.w(Xo, y0 - 0.3, z0), K.w(Xo, y0 - 0.1, z0), K.w(Xo, DECK_Y - 0.1, z1)]; if (o > 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], shade(PAINT.brick, 0.95), M.BRICK); }
    if (o < 0) { for (let i = 1; i < 6; i++) { const a = z0 + ((z1 - z0) * i) / 6 - 0.5, b = z0 + ((z1 - z0) * (i + 1)) / 6; K.block([[X - K.x - 0.05, a - K.z], [X - K.x + 0.05, a - K.z], [X - K.x + 0.05, b - K.z], [X - K.x - 0.05, b - K.z]], y0 - 1, y0 + ((DECK_Y - y0) * i) / 6 - 0.35); } }
  }
  // North end, under the walkway: open toward the drive.
  { const B = Bay.world(K, [X_RIGHT - 0.1, -3113.5], [SHEFFIELD_X, -3113.5]), a = -372.85 - (X_RIGHT - 0.1), b = -370.1 - (X_RIGHT - 0.1); B.back(B.w - 0.5, B.w, 10.5, DECK_Y - 0.3, 0, PAINT.brick, M.BRICK).rect(0, 0.5, 5, 12.44, 0, PAINT.brick, M.BRICK).rect(0.5, a, 5, DECK_Y - 0.3, 0, PAINT.brick, M.BRICK).rect(b, B.w, 5, DECK_Y - 0.3, 0, PAINT.brick, M.BRICK).rect(a, b, 8.35, DECK_Y - 0.3, 0, PAINT.brick, M.BRICK).rect(0.5, B.w, DECK_Y - 0.3, DECK_Y + 0.02, 0.01, GREEN); B.solid(0, a, 4, DECK_Y - 0.35, -0.2, 0).solid(b, B.w, 4, DECK_Y - 0.35, -0.2, 0).solid(a, b, 8.35, DECK_Y - 0.35, -0.2, 0); }
  // Edge of the walkway over the sidewalk.
  { const B = Bay.world(K, [SHEFFIELD_X, -3113.46], [-363.95, -3113.46]); B.rect(0, B.w, DECK_Y - 0.95, DECK_Y + 0.12, 0, GREEN).back(0, B.w, DECK_Y - 0.95, DECK_Y - 0.3, -0.05, shade(GREEN, 0.7)).level(0, B.w, -0.05, 0, DECK_Y - 0.95, GREEN, 0, true).back(0, B.w, DECK_Y - 0.01, DECK_Y + 0.12, -0.04, GREEN).level(0, B.w, -0.04, 0, DECK_Y + 0.12, GREEN); }
  const m = (WAY_RIGHT.s0 + WAY_RIGHT.s1) / 2, [, sz] = at(kRight(m), m);
  signs.put(signs.text(['CONCOURSE', 'ALL SECTIONS'], 4.4, '#f4efe0', '#234a39', 120, { edge: '#e8dfc7' }), K.w(X_RIGHT + 0.34, WAY_RIGHT.head + 0.7, sz), [0, 0, -1], UP, 4.2, 0.95, true);
  signs.put(signs.text('BLEACHERS', 6, '#f4efe0', '#234a39', 72, { edge: '#e8dfc7' }), K.w(x, y0 + 2.9, z0 + 0.35), [1, 0, 0], UP, 2.5, 0.42, true); D.quad(K.w(x + 1.25, y0 + 2.69, z0 + 0.35), K.w(x - 1.25, y0 + 2.69, z0 + 0.35), K.w(x - 1.25, y0 + 3.11, z0 + 0.35), K.w(x + 1.25, y0 + 3.11, z0 + 0.35), GREEN); for (const o of [-1.36, 1.36]) { K.bar(K.w(x + o, y0, z0 + 0.3), K.w(x + o, y0 + 3.15, z0 + 0.3), 0.09, GREEN); K.post(x + o - K.x, z0 + 0.3 - K.z, 0.06, y0 - 0.3, y0 + 3.15); } K.bar(K.w(x - 1.36, y0 + 3.15, z0 + 0.3), K.w(x + 1.36, y0 + 3.15, z0 + 0.3), 0.09, GREEN);
}

/** Behind the bleacher gate: a hall under the walkway with a stair in two flights. */
function lobby(K: Kit, signs: Signs) {
  const D = K.draw, P = (q: number, r: number, y: number) => { const p = lobbyAt(q, r); return K.w(p[0], y, p[1]); }, W = (q: number, r: number, y: number) => { const p = lobbyAt(q, r); return [p[0], y, p[1]]; }, y0 = yardY.lobby, yM = 9.2, wall = shade(PAINT.cream, 0.85), R = 3.05, Q = 13.6, stone = shade(PAINT.concrete, 0.95);
  floor(K, [lobbyAt(-0.4, -3.3), lobbyAt(-0.4, 3.3), lobbyAt(Q, 3.3), lobbyAt(Q, -3.3)], () => y0);
  const upright = (q0: number, r0: number, q1: number, r1: number, a: number, b: number, c = wall, m: number = M.BRICK) => { D.quad(P(q0, r0, a), P(q1, r1, a), P(q1, r1, b), P(q0, r0, b), c, m, true); };
  for (const r of [-R, R]) { upright(0.36, r, Q, r, y0 - 0.2, UNDER); K.block([[0.36, r], [Q, r], [Q, r + Math.sign(r) * 0.2], [0.36, r + Math.sign(r) * 0.2]].map(([q, s]): [number, number] => { const p = P(q, s, 0); return [p[0], p[2]]; }), y0 - 1, UNDER); }
  upright(Q, -R, Q, R, y0 - 0.2, UNDER); K.block([[Q, -R], [Q, R], [Q + 0.2, R], [Q + 0.2, -R]].map(([q, s]): [number, number] => { const p = P(q, s, 0); return [p[0], p[2]]; }), y0 - 1, UNDER);
  // Up on the right, round the landing, and on up on the left.
  const land = 10.9;
  K.flight(P(3.5, 1.6, y0), P(land, 1.6, yM), 2.7, stone, M.CONCRETE); K.flight(P(land, -1.6, yM), P(3.5, -1.6, DECK_Y), 2.7, stone, M.CONCRETE);
  D.quad(P(land, -R, yM), P(Q, -R, yM), P(Q, R, yM), P(land, R, yM), stone, M.CONCRETE, true); D.quad(P(land + 0.012, -R, yM - 0.25), P(land + 0.012, R, yM - 0.25), P(land + 0.012, R, yM), P(land + 0.012, -R, yM), shade(stone, 0.8), M.CONCRETE, true); K.floors.quad(W(land, -R, yM), W(Q, -R, yM), W(Q, R, yM), W(land, R, yM), 0.25, C.PAVED);
  D.quad(P(3.5, -R, DECK_Y - 0.4), P(land, -R, yM - 0.4), P(land, -0.235, yM - 0.4), P(3.5, -0.235, DECK_Y - 0.4), shade(PAINT.cream, 0.6), M.CONCRETE, true);
  D.quad(P(3.5, -0.235, DECK_Y - 0.4), P(land, -0.235, yM - 0.4), P(land, -0.235, yM - 0.02), P(3.5, -0.235, DECK_Y - 0.02), shade(PAINT.cream, 0.8), M.CONCRETE, true);
  upright(3.5, -R, 3.5, -0.235, DECK_Y - 0.4, UNDER + 0.02, shade(PAINT.cream, 0.6), M.CONCRETE); upright(land, -R, land, -0.235, yM - 0.4, yM - 0.2, shade(PAINT.cream, 0.6), M.CONCRETE);
  // The first flight is closed below, on its side and at the end under the landing; rails follow both.
  upright(land - 0.012, 0.23, land - 0.012, R, y0 - 0.1, yM - 0.02); K.block([[land - 0.3, 0.2], [land, 0.2], [land, R], [land - 0.3, R]].map(([q, s]): [number, number] => { const p = P(q, s, 0); return [p[0], p[2]]; }), y0 - 1, yM - 0.6);
  D.quad(P(3.5, 0.23, y0 - 0.1), P(land, 0.23, y0 - 0.1), P(land, 0.23, yM), P(3.5, 0.23, y0), wall, M.BRICK, true);
  for (let i = 1; i < 5; i++) { const a = 3.5 + ((land - 3.5) * i) / 5 + 0.3, b = 3.5 + ((land - 3.5) * (i + 1)) / 5; K.block([[a, 0.2], [b, 0.2], [b, 0.3], [a, 0.3]].map(([q, s]): [number, number] => { const p = P(q, s, 0); return [p[0], p[2]]; }), y0 - 1, y0 + ((yM - y0) * i) / 5 - 0.35); }
  K.handrail(Array.from({ length: 4 }, (_, i) => P(3.5 + ((land - 3.5) * i) / 3, 0.28, y0 + ((yM - y0) * i) / 3)), 1.02, GREEN); K.handrail(Array.from({ length: 4 }, (_, i) => P(land - ((land - 3.5) * i) / 3, -0.28, yM + ((DECK_Y - yM) * i) / 3)), 1.02, GREEN);
  // Round the opening in the walkway above.
  K.handrail([P(3.6, -0.2, DECK_Y), P(8.65, -0.2, DECK_Y), P(8.65, -3, DECK_Y), P(3.6, -3, DECK_Y)], 1.07, GREEN);
  for (const [q0, r0, q1, r1] of [[3.5, -0.25, 8.6, -0.25], [8.6, -0.25, 8.6, -2.95], [8.6, -2.95, 3.5, -2.95]]) upright(q0, r0, q1, r1, UNDER, DECK_Y, shade(PAINT.cream, 0.7), M.CONCRETE);
  for (const [q, r] of [[1.8, 0], [7, 1.5]]) { const p = P(q, r, UNDER - 0.03); D.quad([p[0] - 0.6, p[1], p[2] - 0.15], [p[0] + 0.6, p[1], p[2] - 0.15], [p[0] + 0.6, p[1], p[2] + 0.15], [p[0] - 0.6, p[1], p[2] + 0.15], 0xfff2d8, M.LIT); }
  const p = P(Q - 0.08, 0, 0); signs.put(signs.text(['BLEACHERS', 'ANY SEAT YOU LIKE'], 4, '#f4efe0', '#234a39', 120, { edge: '#e8dfc7' }), [p[0], 7.7, p[2]], [LOBBY.rx, 0, LOBBY.rz], UP, 3.6, 0.9, true);
}
