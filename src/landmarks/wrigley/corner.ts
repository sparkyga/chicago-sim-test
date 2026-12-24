import * as THREE from 'three';
import { DISPLAY, M } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { Bay } from './bay';
import { Kit, PAINT, Signs, UP, shade } from './kit';
import { BOARD, DECK_Y, type P2 } from './plan';

/** The corner of Waveland and Sheffield, seen from the street: green grilles under open steelwork, the long BLEACHERS board, and the
 *  pale back of the scoreboard with its pennant. What is solid here stays where the old brick wall had it. */
const GREEN = shade(PAINT.steel, 1.05), STEEL = 0xd6d2c4, DIM = 0x35332d, GROUND = 5.38;
const UNDER = DECK_Y - 0.32;

/** Steelwork in the gap between the top of a street wall and the walkway over it: pale posts and beams in front of a dark hollow. */
export function steelwork(B: Bay, lo: number, hi = UNDER, o: { ends?: boolean; pipes?: number; step?: number; deep?: number } = {}) {
  const { ends = true, pipes = 2, step = 3.1, deep = 1.3 } = o, w = B.w, n = Math.max(1, Math.round(w / step)), K = B.K;
  B.rect(0, w, lo, hi, -deep, DIM).level(0, w, -deep, 0, lo, shade(DIM, 1.5), M.CONCRETE).level(0, w, -deep, 0, hi - 0.005, shade(STEEL, 0.5), M.BOARDS, true).side(0, lo, hi, -deep, 0, DIM, 0, true).side(w, lo, hi, -deep, 0, DIM);
  B.rect(0, w, hi - 0.34, hi, -deep + 0.5, shade(STEEL, 0.62));
  for (let i = ends ? 0 : 1; i <= n - (ends ? 0 : 1); i++) { const u = (w * i) / n; B.box(Math.max(0, u - 0.13), Math.min(w, u + 0.13), lo, hi, -0.4, -0.12, STEEL); if (hi - lo > 1.2) for (const s of [1, -1]) if (u + s * 0.7 > 0 && u + s * 0.7 < w) B.strip(u, hi - 0.8, u + s * 0.75, hi - 0.1, -0.14, 0.12, STEEL); }
  for (let i = 0; i < pipes; i++) { const y = lo + (hi - lo) * (0.34 + i * 0.26); K.bar(B.p(0, y, -0.6), B.p(w, y + (i % 2 ? 0.1 : -0.06), -0.6), 0.1 + (i % 2) * 0.05, shade(STEEL, 0.8), 0, 0); }
  for (let i = 0; i < n; i++) { const u = (w * (i + 0.5)) / n; B.level(u - 0.13, u + 0.13, -0.5, -0.24, hi - 0.02, 0xfff0d0, M.LAMP, true); }
}

/** Upright bars with two bands of lattice, from u0 to u1. */
export function grille(B: Bay, u0: number, u1: number, lo: number, hi: number, d = 0) {
  const T = B.K.thin, w = u1 - u0, n = Math.max(2, Math.round(w / 0.17)), q = (a: number, b: number, y0: number, y1: number, e = d) => T.quad(B.p(a, y0, e), B.p(b, y0, e), B.p(b, y1, e), B.p(a, y1, e), GREEN);
  for (let i = 1; i < n; i++) { const u = u0 + (w * i) / n; q(u - 0.022, u + 0.022, lo + 0.12, hi); }
  for (const y of [lo + 0.12, lo + 0.75, lo + 1.45, hi - 0.45, hi]) B.box(u0, u1, y - 0.04, y + 0.04, d - 0.04, d + 0.04, GREEN);
  const m = Math.max(1, Math.round(w / 0.34)); for (const [a, b] of [[lo + 0.16, lo + 0.71], [hi - 0.41, hi - 0.04]]) for (let i = 0; i < m; i++) { const x = u0 + (w * i) / m, y = u0 + (w * (i + 1)) / m; B.strip(x, a, y, b, d + 0.03, 0.035, GREEN).strip(x, b, y, a, d + 0.03, 0.035, GREEN); }
}

/** One stretch of the corner. `gate` leaves the way in open; the others look the same but are shut. */
export function gateway(K: Kit, signs: Signs, a: P2, b: P2, kind: 'gate' | 'bars', number = '') {
  const B = Bay.world(K, a, b), w = B.w, m = w / 2, g = GROUND, top = g + 3.35, half = Math.min(m - 0.5, 2.6);
  // Behind the bars it is dark; one sees that there is a building, not what is in it.
  if (kind === 'bars') B.rect(0, w, g - 0.5, top + 0.2, -1.6, 0x37362f, M.BRICK).level(0, w, -1.6, 0, g + 0.02, 0x4a4842, M.CONCRETE).side(0, g - 0.5, top + 0.2, -1.6, 0, DIM, 0, true).side(w, g - 0.5, top + 0.2, -1.6, 0, DIM).solid(0, w, g - 2, UNDER, -0.35, 0.1);
  else B.rect(0, m - half, g - 0.5, top + 0.2, -0.42, 0x3a3933).rect(m + half, w, g - 0.5, top + 0.2, -0.42, 0x3a3933).side(m - half, g - 0.5, top + 0.2, -0.42, 0, DIM, 0, true).side(m + half, g - 0.5, top + 0.2, -0.42, 0, DIM).level(m - half, m + half, -0.42, 0, top + 0.02, DIM, 0, true).solid(0, m - half, g - 2, UNDER, -0.35, 0.1).solid(m + half, w, g - 2, UNDER, -0.35, 0.1).solid(m - half, m + half, top, UNDER, -0.35, 0);
  B.box(0, w, g - 0.7, g + 0.1, -0.1, 0.1, PAINT.stone, M.STONE, 'kb');
  const runs: [number, number][] = kind === 'gate' ? [[0.2, m - half], [m + half, w - 0.2]] : [[0.2, w - 0.2]];
  for (const [u0, u1] of runs) { const n = Math.max(1, Math.round((u1 - u0) / 1.9)); for (let i = 0; i < n; i++) grille(B, u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n, g + 0.02, top); for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; B.box(u - 0.07, u + 0.07, g, top + 0.14, -0.08, 0.08, GREEN, 0, 'b'); } }
  B.box(0, w, top + 0.04, top + 0.3, -0.12, 0.1, GREEN, 0, '');
  steelwork(B, top + 0.3, UNDER, { step: w / 2, pipes: 3, deep: kind === 'bars' ? 1.6 : 0.42 });
  for (const u of [0.02, w - 0.02]) B.box(Math.max(-0.2, u - 0.2), Math.min(w + 0.2, u + 0.2), g - 0.4, UNDER, -0.2, 0.16, STEEL, 0, 'b');
  if (number) { B.box(m - 0.75, m + 0.75, top - 0.75, top + 0.75, 0.08, 0.2, GREEN); signs.put(signs.text(['GATE', number], 1.08, '#f4efe0', '#234a39', 128, { edge: '#5d8c75', size: 0.82 }), B.p(m, top, 0.22), B.right, UP, 1.4, 1.36, true); }
  if (kind === 'gate') {
    // The board runs over the whole gate, in letters that are easy to find from the train.
    B.box(-0.5, w + 0.5, top + 0.32, top + 1.52, 0.12, 0.42, GREEN, 0, ''); signs.put(signs.text('B L E A C H E R S', (w + 0.8) / 1.1, '#ffffff', '#234a39', 96, { weight: 800, size: 0.86 }), B.p(m, top + 0.92, 0.45), B.right, UP, w + 0.8, 1.1, true);
    // Both leaves stand open.
    for (const u of [m - half + 0.06, m + half - 0.06]) for (let i = 0; i < 6; i++) { if (!i) { const p = B.p(u, 0, -0.45), q = B.p(u, 0, -1.72); K.fence(p[0], p[2], q[0], q[2], g - 0.5, g + 2.5); for (const y of [0.15, 1.3, 2.45]) K.bar(B.p(u, g + y, -0.45), B.p(u, g + y, -1.7), 0.05, GREEN); } const d = -0.45 - i * 0.25; K.bar(B.p(u, g + 0.06, d), B.p(u, g + 2.5, d), 0.04, GREEN); }
  }
  // The top of the wall reaches in under the walkway, which ends a hand's breadth inside.
  B.level(-0.1, w + 0.1, -0.8, -0.3, UNDER - 0.01, PAINT.stone, M.CONCRETE).level(-0.1, w + 0.1, -0.8, -0.3, UNDER - 0.3, shade(PAINT.cream, 0.7), M.CONCRETE, true).back(-0.1, w + 0.1, UNDER - 0.3, UNDER - 0.01, -0.8, shade(PAINT.cream, 0.7), M.CONCRETE).solid(-0.1, w + 0.1, UNDER - 0.3, UNDER - 0.01, -0.8, -0.3);
}

/** Pale sheet metal on the back of the scoreboard. */
export const PALE = 0xdcdeda;
/** Below the scoreboard's floor a band of screens and green rails follows the same curve. */
export function apron(K: Kit, shell: P2[]) {
  const y1 = BOARD.y0, y0 = y1 - 2.3;
  for (let i = 0; i + 1 < shell.length; i++) {
    const B = Bay.world(K, shell[i + 1], shell[i]), w = B.w, n = Math.max(1, Math.round(w / 1.6)), d = -0.35;
    B.rect(0, w, y0 + 0.3, y1, d, 0x2f3936).back(0, w, y0 + 0.3, y1, d - 0.05, 0x2f3936).box(0, w, y0, y0 + 0.34, d - 0.1, d + 0.14, GREEN, 0, '').box(0, w, y1 - 0.3, y1 - 0.02, d - 0.1, d + 0.2, GREEN, 0, '');
    for (let j = 0; j <= n; j++) B.box((w * j) / n - 0.05, (w * j) / n + 0.05, y0 + 0.3, y1, d, d + 0.1, GREEN, 0, 'tb');
    B.solid(0, w, y0, y1, d - 0.1, d + 0.14);
  }
}
/** The pennant: a dark blue flag on a white pole, painted on the curve, with letters that glow red at night. */
export function pennant(shell: P2[]): THREE.Mesh {
  const W = 1024, H = 420, e = document.createElement('canvas'); e.width = W; e.height = H;
  const c = e.getContext('2d')!, flag = (g: number) => { c.beginPath(); c.moveTo(70 + g, 22 + g); c.lineTo(960 - g * 2.2, 60 + g); c.lineTo(830 - g, 196); c.lineTo(985 - g * 2.2, 318 - g); c.lineTo(150 + g * 0.6, 392 - g); c.closePath(); };
  c.fillStyle = '#b3262e'; flag(0); c.fill(); c.fillStyle = '#1c2c55'; flag(9); c.fill(); c.strokeStyle = '#f4f3ee'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(58, 12); c.lineTo(143, 404); c.stroke();
  const line = (t: string, x: number, y: number, px: number, w: number) => { c.save(); c.translate(x, y); c.rotate(-0.012); c.font = `800 ${px}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const k = w / c.measureText(t).width; c.scale(k, 1); c.strokeStyle = '#c9342f'; c.lineWidth = px * 0.085; c.strokeText(t, 0, 0); c.fillStyle = '#f6f1e6'; c.fillText(t, 0, 0); c.restore(); };
  line('CHICAGO', 480, 98, 104, 420); line('CUBS', 470, 246, 232, 520);
  // Follow the shell from its left end as the street sees it, 12 cm in front.
  const pts = [...shell].reverse(), L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = L.reduce((a, b) => a + b, 0), w = 15.4, h = (w * H) / W, s0 = total / 2 - w / 2 - 0.4, y0 = (BOARD.y0 + BOARD.y1) / 2 - h / 2 + 0.1, pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [];
  const at = (s: number): [number, number, number, number] => { let i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; const [p, q] = [pts[i], pts[i + 1]], ux = (q[0] - p[0]) / L[i], uz = (q[1] - p[1]) / L[i]; return [p[0] + ux * s, p[1] + uz * s, -uz, ux]; };
  const N = 24; for (let i = 0; i <= N; i++) { const [x0, z0, ax, az] = at(s0 + (w * (i + 0.01)) / (N + 0.02)), [, , bx, bz] = at(s0 + (w * (i + 0.6)) / N), [, , ex, ez] = at(s0 + (w * (i - 0.6)) / N), nx = ax + bx + ex, nz = az + bz + ez, l = Math.hypot(nx, nz); for (const v of [0, 1]) { pos.push(x0 + (nx / l) * 0.14, y0 + h * v, z0 + (nz / l) * 0.14); nrm.push(nx / l, 0, nz / l); uv.push(i / N, v); } if (i) { const k = i * 2; idx.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const t = new THREE.CanvasTexture(e); t.anisotropy = 4; const mat = decalMaterial(t, 0.85, true); mat.userData.own = true;
  return new THREE.Mesh(g, mat);
}

/** Under the screens the back of the upper bleachers steps down toward the street: a balcony on the curve of the scoreboard, with menu boards hanging
 *  from its edge and pale trusses above it. One walks below it. */
export function skirtRing(K: Kit, shell: P2[], signs: Signs) {
  const chain = [...shell].reverse().slice(1, -1).map(([x, z]): P2 => [x - K.x, z - K.z]), y0 = 15.75, y1 = 16.6, yT = 19.1, y2 = BOARD.y0 - 2.3, pale = 0x9fb0a4, D0 = 2.3, mid = (chain.length - 1) / 2 - 0.5;
  for (let i = 0; i + 1 < chain.length; i++) {
    const B = Bay.chain(K, chain, i), w = B.w, n = Math.max(2, Math.round(B.p(w, 0, D0)[0] === 0 ? 2 : w / 1.5));
    // Edge of the balcony: flanges, pale panels, a rail with mesh.
    B.box(0, w, y0, y0 + 0.12, D0 - 0.5, D0 + 0.1, GREEN, 0, 'lr').rect(0, w, y0 + 0.12, y1 - 0.12, D0 - 0.05, pale).box(0, w, y1 - 0.12, y1, D0 - 0.5, D0 + 0.1, GREEN, 0, 'lrk').level(0, w, -0.4, D0 - 0.4, y1 - 0.005, PAINT.floor, M.CONCRETE).level(0, w, -0.4, D0, y0 + 0.13, shade(PAINT.cream, 0.6), M.BOARDS, true).back(0, w, y0 + 0.1, y1, D0 - 0.5, shade(GREEN, 0.8));
    for (let j = 0; j <= n; j++) { const u = (w * j) / n; B.box(u - 0.06, u + 0.06, y0 + 0.1, y1 - 0.1, D0 - 0.05, D0 + 0.07, GREEN, 0, 'ktb').strip(u, y1, u, y1 + 1.05, D0, 0.07, GREEN); }
    K.bar(B.p(0, y1 + 1.05, D0), B.p(w, y1 + 1.05, D0), 0.08, GREEN); K.thin.quad(B.p(0, y1 + 0.1, D0), B.p(w, y1 + 0.1, D0), B.p(w, y1 + 1.05, D0), B.p(0, y1 + 1.05, D0), GREEN, M.CHAINLINK);
    // Menu boards hung below the edge.
    B.rect(0.12, w - 0.12, y0 - 0.62, y0, D0 - 0.3, shade(PAINT.cream, 0.96), M.BOARDS).back(0.12, w - 0.12, y0 - 0.62, y0, D0 - 0.36, shade(PAINT.cream, 0.7), M.BOARDS);
    const names = ['PEANUTS', 'HOT DOGS', 'PLATFORM 14', 'COLD BEER', 'POPCORN'], main = Math.abs(i - mid) < 0.6; signs.put(signs.text(names[(i + 2) % 5], 7, '#f4f1e6', main ? '#1c2c55' : '#2f5b45', 60, { weight: 800 }), B.p(w / 2, y0 - 0.31, D0 - 0.28), B.right, UP, Math.min(w - 0.5, main ? 3.4 : 2.4), main ? 0.5 : 0.36, true);
    // Trusses: out over the balcony below, in to the screens above.
    B.box(0, w, yT - 0.16, yT + 0.16, 0.75, 1.05, STEEL, 0, 'lr').box(0, w, y2 - 0.02, y2 + 0.24, 0.05, 0.35, GREEN, 0, 'lr');
    for (const u of i ? [w] : [0, w]) K.bar(B.p(u, y1, D0 - 0.25), B.p(u, yT, 0.92), 0.24, STEEL).bar(B.p(u, yT, 0.92), B.p(u, y2 + 0.1, 0.2), 0.2, STEEL);
    K.bar(B.p(0, y1 + 0.1, D0 - 0.3), B.p(w / 2, yT - 0.1, 0.92), 0.15, STEEL).bar(B.p(w, y1 + 0.1, D0 - 0.3), B.p(w / 2, yT - 0.1, 0.92), 0.15, STEEL); B.rect(0, w, y1, y2, -0.3, 0x2c342f);
    B.solid(0, w, y0, y1, -0.4, D0 + 0.05).solid(0, w, y1, y1 + 1.05, D0 - 0.06, D0 + 0.03).solid(0, w, y1, y2, -0.35, -0.2);
    { const q = [[0, -0.4], [w, -0.4], [w, D0 - 0.4], [0, D0 - 0.4]].map(([u, d]) => { const v = B.p(u, y1, d); return [v[0] + K.x, v[1], v[2] + K.z]; }); K.floors.quad(q[0], q[1], q[2], q[3], 0.4); }
  }
}
