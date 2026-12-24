import * as THREE from 'three';
import type { Pose } from '../../../anim/solve';
import type { V3 } from '../../../anim/rig';
import { audio } from '../../../core/audio';
import { talk, type Voice } from '../../../core/murmur';
import { M, paint } from '../../../game/art';
import type { Game } from '../../../game/game';
import { decalMaterial } from '../../../render/materials';
import { People, WEAR } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { DOOR } from '../car';
import { FLOOR } from '../line';
import { SIT } from '../ride';
import { Bulbs, EDGE_X, rides, type Bulb } from './deck';
import { place, type Month, type Scene } from './month';
import { Worn } from './worn';

const { sin, cos, PI, max, min, hypot, atan2, abs } = Math;
const clamp = (v: number) => max(0, min(1, v)), ease = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Up at `a`, down again at `b`, `k` seconds each. */
const span = (t: number, a: number, b: number, k = 0.5) => ease((t - a) / k) * ease((b - t) / k);
const RED = 0xb01f28, WHITE = 0xf4f1ea, GOLD = 0xd8a840, WOOD = 0xb58a58, NICK: Voice = { hz: 104, rough: 0.35, quick: 0.86 };
/** Where the sleigh stands, who sits where on it, and the six in front: in the frame of the car. */
const SEAT = { x: -5.92, z: 0.36, up: 0.3 }, DEER: [number, number][] = [1.85, 0, -1.85].flatMap((x) => [[x, 0.4], [x, -0.4]] as [number, number][]);
/** Things that are remembered for as long as the page is open, so that nobody says anything twice when the train comes back into sight. */
const said = new Set<string>(), told = { bell: false, canes: 0, run: -1, stops: new Set<string>(), good: '' };

// ------------------------------------------------------------------ things --
/** Sides cut from a board, with a curl in front; runners of iron; all of it bolted to the planks. */
function sleigh() {
  const S = new Shape(), y0 = FLOOR, TOP: [number, number][] = [[-6.55, 1.2], [-6.35, 1.24], [-6.1, 1.06], [-5.8, 0.82], [-5.45, 0.7], [-5.1, 0.72], [-4.8, 0.82], [-4.62, 0.95], [-4.5, 0.98]], LOW: [number, number][] = [[-6.55, 0.3], [-6.35, 0.24], [-6.1, 0.22], [-5.8, 0.22], [-5.45, 0.22], [-5.1, 0.25], [-4.8, 0.38], [-4.62, 0.58], [-4.5, 0.78]];
  const at = (L: [number, number][], u: number) => { const f = u * (L.length - 1), i = min(L.length - 2, f | 0), k = f - i, a = L[max(0, i - 1)], b = L[i], c = L[i + 1], d = L[min(L.length - 1, i + 2)]; return [0, 1].map((e) => b[e] + 0.5 * k * (c[e] - a[e] + k * (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e] + k * (3 * (b[e] - c[e]) + d[e] - a[e])))); }, N = 22, dark = 0x8c1720;
  for (const s of [1, -1]) {
    const Z = 0.74 * s, I = 0.7 * s, rim: number[][] = [], low: number[][] = [];
    for (let i = 0; i < N; i++) {
      const [a, b, c, d] = [at(LOW, i / N), at(LOW, (i + 1) / N), at(TOP, (i + 1) / N), at(TOP, i / N)], p = (q: number[], z: number) => [q[0], y0 + q[1], z];
      if (s > 0) { S.quad(p(a, Z), p(b, Z), p(c, Z), p(d, Z), RED, M.SHOW); S.quad(p(b, I), p(a, I), p(d, I), p(c, I), dark); } else { S.quad(p(b, Z), p(a, Z), p(d, Z), p(c, Z), RED, M.SHOW); S.quad(p(a, I), p(b, I), p(c, I), p(d, I), dark); }
      rim.push(p(d, 0.72 * s)); low.push(p(a, 0.72 * s)); if (i === N - 1) { rim.push(p(c, 0.72 * s)); low.push(p(b, 0.72 * s)); }
    }
    const [e, f] = [rim[rim.length - 1], rim[0]];
    S.tube([...rim, [e[0] + 0.03, e[1] + 0.06, e[2]], [e[0] - 0.05, e[1] + 0.13, e[2]], [e[0] - 0.13, e[1] + 0.08, e[2]], [e[0] - 0.09, e[1] + 0.02, e[2]]], Array(rim.length + 4).fill(0.026), 6, GOLD, M.METAL); S.tube(low, Array(low.length).fill(0.018), 5, GOLD, M.METAL); S.ball(f[0], f[1] + 0.03, f[2], 0.045, 0.045, 0.045, 8, GOLD, M.METAL);
    // A scroll on the side.
    const scroll: number[][] = []; for (let i = 0; i <= 26; i++) { const a = i * 0.36, r = 0.17 - i * 0.0055; scroll.push([-5.86 + cos(a) * r * 1.2, y0 + 0.52 + sin(a) * r, 0.752 * s]); } S.tube(scroll, scroll.map(() => 0.009), 4, GOLD, M.METAL); S.tube([[-5.66, y0 + 0.5, 0.752 * s], [-5.4, y0 + 0.4, 0.752 * s], [-5.1, y0 + 0.5, 0.752 * s], [-4.9, y0 + 0.72, 0.752 * s]], [0.009, 0.009, 0.009, 0.004], 4, GOLD, M.METAL);
    S.tube([[-6.75, y0 + 0.045, 0.56 * s], [-5.0, y0 + 0.045, 0.56 * s], [-4.62, y0 + 0.09, 0.56 * s], [-4.42, y0 + 0.25, 0.56 * s], [-4.4, y0 + 0.44, 0.56 * s], [-4.52, y0 + 0.55, 0.56 * s], [-4.62, y0 + 0.47, 0.56 * s]], [0.03, 0.03, 0.03, 0.028, 0.026, 0.022, 0.014], 7, 0x3a3f42, M.GLOSS);
    for (const x of [-6.35, -5.75, -5.15]) { S.beam([x, y0 + 0.05, 0.56 * s], [x + 0.05, y0 + 0.27, 0.62 * s], 0.035, 0x3a3f42); S.box(x, y0 + 0.012, 0.56 * s, 0.2, 0.024, 0.2, 0x8e979b, M.METAL, 'b'); for (const e2 of [0.07, -0.07]) S.cyl(x + e2, 0.56 * s + 0.065, y0 + 0.02, y0 + 0.052, 0.019, 0.019, 6, 0xc3cbcf, M.METAL); }
  }
  S.box(-5.82, y0 + 0.27, 0, 1.4, 0.05, 1.4, 0x6b4a30, M.BOARDS);
  { const F = [[-5.2, 0.27], [-4.98, 0.33], [-4.8, 0.45], [-4.68, 0.6], [-4.61, 0.76], [-4.58, 0.9]]; for (let i = 0; i + 1 < F.length; i++) { const [a, b] = [F[i], F[i + 1]]; S.quad([a[0], y0 + a[1], 0.7], [a[0], y0 + a[1], -0.7], [b[0], y0 + b[1], -0.7], [b[0], y0 + b[1], 0.7], RED, M.SHOW); S.quad([a[0] - 0.03, y0 + a[1], -0.7], [a[0] - 0.03, y0 + a[1], 0.7], [b[0] - 0.03, y0 + b[1], 0.7], [b[0] - 0.03, y0 + b[1], -0.7], dark); } S.tube([[-4.6, y0 + 0.92, -0.72], [-4.6, y0 + 0.92, 0.72]], [0.024, 0.024], 6, GOLD, M.METAL); for (let i = 0; i < 5; i++) S.ball(-4.6, y0 + 0.72, -0.5 + i * 0.25, 0.03, 0.036, 0.036, 8, GOLD, M.METAL); } // the front between the two sides
  // The bench and its back, in green velvet with buttons.
  const V = 0x2c5b3f; S.box(-6.0, y0 + 0.5, 0, 0.5, 0.44, 1.4, dark, 0, 'tb'); S.box(-5.99, y0 + 0.71, 0, 0.56, 0.1, 1.38, V, M.FABRIC); S.quad([-6.24, y0 + 0.72, 0.69], [-6.24, y0 + 0.72, -0.69], [-6.46, y0 + 1.4, -0.69], [-6.46, y0 + 1.4, 0.69], V, M.FABRIC); S.quad([-6.5, y0 + 0.28, -0.7], [-6.5, y0 + 0.28, 0.7], [-6.5, y0 + 1.4, 0.7], [-6.5, y0 + 1.4, -0.7], RED, M.SHOW); S.tube([[-6.48, y0 + 1.41, -0.7], [-6.5, y0 + 1.5, 0], [-6.48, y0 + 1.41, 0.7]], [0.035, 0.035, 0.035], 6, GOLD, M.METAL); S.quad([-6.46, y0 + 1.39, 0.69], [-6.46, y0 + 1.39, -0.69], [-6.5, y0 + 1.49, -0.02], [-6.5, y0 + 1.49, 0.02], V, M.FABRIC);
  for (const z of [-0.5, -0.17, 0.17, 0.5]) for (const h of [0.92, 1.18]) S.ball(-6.24 - (h - 0.72) * 0.324, y0 + h, z, 0.016, 0.016, 0.016, 5, GOLD);
  // The sack behind it, tied with a rope, and what does not fit in.
  S.ball(-6.78, y0 + 0.42, 0.1, 0.25, 0.46, 0.5, 12, 0xa8875a, M.FABRIC); S.tube([[-6.78, y0 + 0.8, 0.1], [-6.78, y0 + 0.93, 0.1], [-6.76, y0 + 1.02, 0.11]], [[0.13, 0.11], [0.07, 0.07], [0.15, 0.13]], 10, 0xa8875a, M.FABRIC); S.tube([[-6.78, y0 + 0.91, 0.1], [-6.78, y0 + 0.95, 0.1]], [0.078, 0.078], 8, 0xd8c69a);
  for (const [z, h, c, r] of [[-0.62, 0.34, 0x2f6fa8, 0xf2ead8], [0.82, 0.3, 0x3f8f5b, 0xd8a840], [-0.86, 0.22, 0xe0a93b, 0xb01f28]] as const) { S.box(-6.8, y0 + h / 2, z, 0.3, h, 0.28, c, M.SHOW, 'b'); S.box(-6.8, y0 + h / 2, z, 0.31, h + 0.012, 0.045, r, 0, 'b'); S.box(-6.8, y0 + h / 2, z, 0.045, h + 0.012, 0.29, r, 0, 'b'); }
  // A brass lamp on the dash.
  S.cyl(-4.66, -0.6, y0 + 0.99, y0 + 1.11, 0.036, 0.036, 8, 0xc98a3c, M.LAMP); S.cyl(-4.66, -0.6, y0 + 1.11, y0 + 1.17, 0.05, 0.012, 8, GOLD, M.METAL); S.cyl(-4.66, -0.6, y0 + 0.93, y0 + 0.99, 0.045, 0.045, 8, GOLD, M.METAL);
  return S;
}

/** Trees in buckets: at both ends, and small ones down the middle between the reindeer. */
function forest() {
  const l: { x: number; z: number; h: number }[] = [];
  for (let i = 0; i < 6; i++) for (const s of [1, -1]) l.push({ x: 4.62 + i * 0.44, z: s * (1.0 - 0.1 * (i % 2)), h: 1.0 + 0.62 * abs(sin(i * 2.3 + s)) });
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) l.push({ x: 4.98 + i * 0.44, z: s * (0.64 + 0.04 * (i % 3)), h: 0.62 + 0.4 * abs(sin(i * 1.7 + s * 2)) });
  for (let i = 0; i < 4; i++) l.push({ x: 6.84, z: -0.36 + i * 0.24, h: 1.25 + 0.3 * sin(i * 2) });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) l.push({ x: -4.64 - i * 0.56, z: s * (1.12 - 0.02 * (i % 2)), h: 0.7 + 0.35 * abs(sin(i * 2.7 + s)) });
  for (const x of [2.72, 0.93, -0.93, -2.72]) l.push({ x, z: 0, h: 0.72 + 0.1 * sin(x * 3) }); for (const z of [1.12, -1.12]) l.push({ x: -6.86, z, h: 1.3 });
  return l;
}
function trees(l: ReturnType<typeof forest>) {
  const S = new Shape();
  l.forEach(({ x, z, h }, i) => {
    const y = FLOOR, r = h * 0.29, g = [0x2c5a3c, 0x346545, 0x27503a][i % 3], n = 7, turn = i * 0.7;
    S.cyl(x, z, y, y + 0.13, 0.075, 0.09, 7, [0xa33b2e, 0x8a6a42, 0x6f7a80][i % 3]); S.cyl(x, z, y + 0.12, y + h * 0.3, 0.018, 0.016, 4, 0x5d4632, 0, false);
    for (const [a, b, q] of [[0.2, 0.58, 1], [0.42, 0.8, 0.76], [0.64, 1.0, 0.5]]) for (let k = 0; k < n; k++) { const p = (j: number, out: number) => { const w = turn + (j / n) * 2 * PI; return [x + cos(w) * r * q * out, y + h * a - (out > 1 ? 0.03 * h : 0), z + sin(w) * r * q * out]; }; S.tri(p(k + 1, 0.86), p(k, 1.08), [x, y + h * b, z], g, M.FOLIAGE); S.tri(p(k + 1, 1.08), p(k + 1, 0.86), [x, y + h * b, z], g, M.FOLIAGE); S.tri(p(k, 1.08), p(k + 1, 0.86), [x, y + h * a + 0.05 * h, z], 0x1c3b29); }
    if (i % 5 === 0) S.ball(x, y + h + 0.03, z, 0.035, 0.035, 0.035, 5, GOLD, M.LIT);
  });
  // What holds up the reindeer: a post behind each, a foot on each side, and a crank that a wheel turns.
  for (const [x, z] of DEER) { S.box(x, y1, z, 0.9, 0.05, 0.09, WOOD, M.BOARDS, 'b'); S.box(x, y1 + 0.3, z, 0.07, 0.62, 0.045, 0x8c6a42); S.beam([x - 0.36, y1, z], [x, y1 + 0.5, z], 0.035, 0x8c6a42); S.beam([x + 0.36, y1, z], [x, y1 + 0.5, z], 0.035, 0x8c6a42); S.ball(x, y1 + 0.6, z, 0.05, 0.05, 0.05, 7, 0x8e979b, M.METAL); }
  return S;
}
const y1 = FLOOR + 0.025, CUT = 1.62;

/** A reindeer as somebody paints it on plywood. It looks to the right; the sheet is 100 by 100. */
function reindeer(c: CanvasRenderingContext2D, w: number, core: boolean) {
  c.save(); c.scale(w / 100, w / 100); c.lineCap = c.lineJoin = 'round';
  const loop = (p: number[]) => { const n = p.length / 2, P = (i: number) => [p[((i + n) % n) * 2], p[((i + n) % n) * 2 + 1]]; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 0; i < n; i++) { const [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } c.closePath(); };
  const limb = (p: number[], r: number[]) => { for (let i = 0; i + 3 < p.length; i += 2) { const k = i / 2, [ax, ay, bx, by] = [p[i], p[i + 1], p[i + 2], p[i + 3]], d = hypot(bx - ax, by - ay), nx = -(by - ay) / d, ny = (bx - ax) / d; c.beginPath(); c.moveTo(ax + nx * r[k], ay + ny * r[k]); c.lineTo(bx + nx * r[k + 1], by + ny * r[k + 1]); c.lineTo(bx - nx * r[k + 1], by - ny * r[k + 1]); c.lineTo(ax - nx * r[k], ay - ny * r[k]); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(bx, by, r[k + 1], 0, 7); c.fill(); } };
  const BODY = [90.5, 31, 84, 25, 77, 22.5, 71, 30, 62, 42.5, 46, 45.5, 28, 44, 21, 50, 21, 59, 31, 63.5, 46, 65.5, 60, 65, 69, 57, 74, 43, 81, 38, 89, 36.5], cut = '#d9b27a', edge = 2.6;
  const paintAll = (grow: number) => {
    const fill = (f: string) => { c.fillStyle = grow ? cut : f; c.strokeStyle = grow ? cut : f; c.lineWidth = grow || 0.01; };
    // Antlers, both of them side by side as on a child's drawing.
for (const [q, k] of [[-4, 0], [0, 1]]) for (const [d, p] of [[2.1, [79, 24, 73, 20, 66, 12, 72, 1.8]], [1.6, [74.6, 19.4, 78, 17, 82, 14.5, 83.5, 9.5]], [1.5, [70.4, 14.4, 75, 13, 78, 10, 78.4, 5.4]], [1.4, [69.4, 11, 64, 10, 61, 7, 60.5, 3.4]]] as [number, number[]][]) { c.strokeStyle = grow ? cut : k ? '#f0e2c4' : '#b99b70'; c.lineWidth = d + grow * 0.62; c.beginPath(); c.moveTo(p[0] + q, p[1]); c.bezierCurveTo(p[2] + q, p[3], p[4] + q, p[5], p[6] + q, p[7]); c.stroke(); }
    fill('#5b3420'); limb([63, 60, 76, 69, 71, 82, 74, 85], [5, 2.9, 2.1, 1.9]); limb([30, 56, 22, 71, 11, 79, 7, 91], [6.4, 3.3, 2.2, 2]); // the far pair
    fill('#24150e'); limb([71, 81, 75, 86.5], [2.2, 2.7]); limb([7.6, 88, 5.4, 93.5], [2.2, 2.7]);
    fill('#f3e8d2'); limb([22.5, 50, 16, 46.5], [3.4, 2.2]); // tail
    fill('#8a4f2b'); loop(BODY); c.fill(); if (grow) c.stroke();
    fill('#8a4f2b'); limb([65, 60, 71, 76, 65, 88, 67, 95], [5.8, 3.2, 2.3, 2.1]); limb([27, 55, 33, 72, 24, 83, 26, 95], [8, 3.8, 2.4, 2.2]);
    fill('#24150e'); limb([66.4, 91.5, 68, 97.4], [2.3, 3]); limb([25.6, 91.5, 27, 97.4], [2.4, 3.1]);
    fill('#6b3a1e'); c.beginPath(); c.moveTo(75, 25); c.lineTo(64.5, 22.5); c.lineTo(70, 30.5); c.closePath(); c.fill(); if (grow) c.stroke();
  };
  paintAll(edge);
  if (!core) {
    paintAll(0); loop(BODY); c.clip();
    c.fillStyle = '#efdfc2'; c.beginPath(); c.ellipse(47, 68, 27, 7.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(73, 50, 7, 13, 0.35, 0, 7); c.fill(); c.beginPath(); c.ellipse(20, 54, 5, 9, 0, 0, 7); c.fill();
    for (let i = 0; i < 60; i++) { const x = 20 + ((i * 37) % 60), y = 44 + ((i * 23) % 22); c.strokeStyle = i % 2 ? 'rgba(60,28,12,0.25)' : 'rgba(225,165,110,0.25)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 0.8); c.stroke(); } // the brush
    c.strokeStyle = '#c3202b'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(60, 38); c.quadraticCurveTo(66, 54, 61, 70); c.stroke(); c.beginPath(); c.moveTo(61, 52); c.quadraticCurveTo(44, 56, 20, 52); c.stroke(); c.beginPath(); c.moveTo(68, 32); c.lineTo(78, 41); c.stroke();
    c.fillStyle = '#e9bf55'; for (const [x, y] of [[62.4, 45], [63.6, 51], [63.4, 57], [62.4, 62.5], [52, 54.4], [43, 55], [34, 54.6], [71, 35.6], [75, 39.2]]) { c.beginPath(); c.arc(x, y, 1.55, 0, 7); c.fill(); }
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(81.4, 28.4, 2.6, 2.3, 0, 0, 7); c.fill(); c.fillStyle = '#1b120d'; c.beginPath(); c.arc(82.2, 28.6, 1.35, 0, 7); c.fill(); c.strokeStyle = '#1b120d'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(78.6, 26); c.lineTo(80.6, 25); c.stroke(); c.beginPath(); c.arc(84.5, 31.5, 4, 0.4, 1.5); c.stroke();
    c.fillStyle = '#1b120d'; c.beginPath(); c.ellipse(90, 32.2, 2.3, 2, 0, 0, 7); c.fill();
  }
  c.restore();
}
/** Four sheets behind each other: painted outside, plain wood between. */
function team() {
  const W = 512, map = paint(W * 2, W, (c) => { reindeer(c, W, false); c.translate(W, 0); reindeer(c, W, true); }), pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [], h = CUT / 2;
  for (const [z, u, s] of [[0.014, 0, 1], [0.007, 0.5, 1], [-0.007, 0.5, -1], [-0.014, 0, -1]] as const) { const k = pos.length / 3; pos.push(-h, 0, z, h, 0, z, h, CUT, z, -h, CUT, z); for (let i = 0; i < 4; i++) nrm.push(0, 0, s); uv.push(u, 0, u + 0.5, 0, u + 0.5, 1, u, 1); if (s > 0) idx.push(k, k + 1, k + 2, k, k + 2, k + 3); else idx.push(k, k + 2, k + 1, k, k + 3, k + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = decalMaterial(map, 0.1); mat.userData.own = true;
  const m = new THREE.InstancedMesh(g, mat, 6); m.frustumCulled = false; m.receiveShadow = true; return m;
}
/** Places on the sheet of a reindeer, in the frame of its foot. */
const onDeer = (u: number, v: number) => [(u / 100 - 0.5) * CUT, (1 - v / 100) * CUT];
const NOSE = onDeer(91.5, 32), TIPS = [[72, 2.4], [83.4, 9.8], [60.6, 4]].map(([u, v]) => onDeer(u, v));

function cane(S: Shape, k = 1) {
  const p: number[][] = [], n = 15; for (let i = 0; i <= n; i++) { const u = i / n, L = 0.13; if (u < 0.6) p.push([0, (u / 0.6) * L * k, 0]); else { const a = PI - ((u - 0.6) / 0.4) * PI * 1.05; p.push([(0.028 + cos(a) * 0.028) * k, (L + sin(a) * 0.028) * k, 0]); } }
  for (let i = 0; i < n; i++) S.tube([p[i], p[i + 1]], [0.0075 * k, 0.0075 * k], 6, i % 3 === 0 ? 0xd3222e : 0xfbf7ef, M.SHOW, i === 0 || i === n - 1);
}
function bell() { const S = new Shape(); S.tube([[0, -0.02, 0], [0, -0.13, 0]], [0.013, 0.016], 8, 0x4a2f1e, M.GLOSS); S.tube([[0, -0.13, 0], [0, -0.155, 0], [0, -0.2, 0], [0, -0.245, 0], [0, -0.262, 0]], [0.012, 0.03, 0.042, 0.056, 0.07], 14, 0xd9a63c, M.METAL, false); S.tube([[0, -0.262, 0], [0, -0.16, 0]], [0.066, 0.03], 14, 0x7d5c1c, 0, false); S.ball(0, -0.25, 0, 0.014, 0.014, 0.014, 6, 0x5a5f62); return rides(S, false, true); }

// ------------------------------------------------------------- the old man --
function beard(S: Shape) {
  const w = WHITE, F = M.FABRIC;
  for (const [x, y, z, a, b, c] of [[0.082, 0.022, 0, 0.056, 0.062, 0.078], [0.09, -0.04, 0, 0.056, 0.07, 0.07], [0.092, -0.105, 0, 0.044, 0.062, 0.046], [0.05, 0.05, 0.075, 0.05, 0.075, 0.03], [0.05, 0.05, -0.075, 0.05, 0.075, 0.03], [0.075, -0.015, 0.05, 0.045, 0.06, 0.038], [0.075, -0.015, -0.05, 0.045, 0.06, 0.038]]) S.ball(x, y, z, a, b, c, 14, w, F);
  for (const s of [1, -1]) { S.tube([[0.131, 0.062, 0.004 * s], [0.13, 0.058, 0.032 * s], [0.108, 0.04, 0.062 * s], [0.092, 0.05, 0.078 * s]], [0.014, 0.018, 0.013, 0.004], 7, w, F); S.tube([[0.112, 0.143, 0.018 * s], [0.113, 0.151, 0.038 * s], [0.1, 0.142, 0.06 * s]], [0.006, 0.0095, 0.005], 5, w, F); }
  S.ball(0.127, 0.088, 0, 0.018, 0.017, 0.019, 8, 0xd98b78);
  // The hat: a roll of fleece, and a point that has given up and hangs to one side.
  const X = -0.012; const roll: number[][] = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * 2 * PI; roll.push([X + cos(a) * 0.128, 0.182 + 0.012 * cos(a), sin(a) * 0.121]); } S.tube(roll, roll.map(() => 0.028), 8, w, F, false);
  S.tube([[X, 0.185, 0], [X - 0.004, 0.25, 0], [X - 0.02, 0.305, 0.012], [X - 0.05, 0.335, 0.05], [X - 0.075, 0.325, 0.1], [X - 0.085, 0.27, 0.138], [X - 0.086, 0.21, 0.152]], [[0.128, 0.121], [0.112, 0.106], [0.078, 0.074], [0.056, 0.056], [0.042, 0.042], [0.03, 0.03], [0.018, 0.018]], 12, RED, F);
  S.ball(X - 0.086, 0.185, 0.156, 0.036, 0.036, 0.036, 9, w, F);
}
function coat(S: Shape) { S.tube([[0.03, 0.225, 0], [0.012, 0.262, 0]], [[0.125, 0.11], [0.085, 0.078]], 12, WHITE, M.FABRIC); S.ball(0.045, 0.02, 0, 0.15, 0.2, 0.185, 14, RED, M.FABRIC); S.tube([[0.176, 0.21, 0], [0.198, 0.12, 0], [0.2, 0.02, 0], [0.19, -0.1, 0]], [0.026, 0.03, 0.03, 0.03], 7, WHITE, M.FABRIC); }
function belt(S: Shape) { S.ball(0.045, 0.09, 0, 0.178, 0.17, 0.2, 14, RED, M.FABRIC); S.tube([[0.03, 0.055, 0], [0.03, 0.115, 0]], [[0.2, 0.19], [0.203, 0.193]], 16, 0x17181a, M.GLOSS, false); S.box(0.232, 0.085, 0, 0.016, 0.085, 0.1, GOLD, M.METAL); S.box(0.238, 0.085, 0, 0.012, 0.045, 0.058, 0x17181a); }
const cuff = (S: Shape) => { S.tube([[0, -0.165, 0], [0, -0.232, 0]], [0.054, 0.056], 10, WHITE, M.FABRIC); S.ball(0, -0.3, 0, 0.044, 0.07, 0.034, 8, 0xf6f4ee, M.FABRIC); };

/** Santa Claus does the platforms. Plywood, forty trees, one brake light. */
export function december(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), wood = forest(), sled = new THREE.Group(), deer = team(), people = new People(1, 160, 160);
  const boxed = rides(trees(wood)), cart = rides(sleigh()); root.add(boxed); sled.matrixAutoUpdate = false; sled.add(cart, deer); world.add(sled, people.root);
  const man = people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: 0.3, scale: 1.07, keen: true, folk: { skin: 0xe8b394, hair: 0xf2f0ea, top: RED, low: RED, accent: WHITE, wear: WEAR.coat } });
  const worn = new Worn([{ p: man, bone: 'head', draw: beard }, { p: man, bone: 'chest', draw: coat }, { p: man, bone: 'hips', draw: belt }, { p: man, bone: 'foreR', draw: cuff }, { p: man, bone: 'foreL', draw: cuff }]); world.add(worn.mesh);
  // Lamps of its own: in the trees they belong to the car, on the antlers they fly along. The nose is number 0 and never goes out.
  const bulbs: Bulb[] = wood.flatMap(({ x, z, h }, i) => [0, 1, 2].map((k) => { const a = i * 2.4 + k * 2.1, y = 0.3 + 0.22 * k, r = h * 0.29 * (1 - y) * 1.05; return { at: [x + cos(a) * r, FLOOR + h * (y + 0.02), z + sin(a) * r], tone: (i + k) % 5, size: 0.62, hang: 0 }; }));
  const own: Bulb[] = [{ at: [DEER[0][0] + NOSE[0], y1 + NOSE[1], DEER[0][1]], tone: 5, size: 1.5, turn: 9 }];
  for (const [x, z] of DEER) for (const [u, v] of TIPS) own.push({ at: [x + u, y1 + v, z], tone: 6, size: 0.3 }); for (let i = 0; i <= 8; i++) for (const s of [1, -1]) own.push({ at: [-6.5 + i * 0.24, FLOOR + 0.2, 0.77 * s], tone: i % 5, size: 0.6 });
  const lamps = new Bulbs(own); lamps.tones(TONES); lamps.u.uWave.value = 0.2; sled.add(lamps.points);
  const mine = bell(), tossed = (() => { const S = new Shape(); cane(S, 1.35); const m = rides(S, false, true); m.visible = false; root.add(m); return m; })(), collar = new THREE.Group(); collar.name = 'canes';

  let rock = 0, rung = -1, rings = 0, toss = -1, gust = 0, jingle = 0, side = 1, look = 0, wasHalt: string | null = null, ringing = 0, hatOn = 0, waving = 0, asked = false, flown = false;
  const at = { x: 0, y: 0, z: 0 }, H = new THREE.Vector3(), m4 = new THREE.Matrix4(), e3 = new THREE.Euler();
  /** Says it once for each run of the train. */
  const say = (s: Scene, id: string, line: string) => { const k = `${s.tr.key}:${id}`; if (said.has(k)) return false; if (said.size > 200) said.clear(); said.add(k); talk(g, 'Santa', line, NICK, [s.q.x, s.q.z]); return true; };

  const ring = (s: Scene) => {
    rung = 0; rings++; ringing = s.until < 16 || s.halt ? 1 : 0;
    for (let i = 0; i < 6; i++) { const t = 0.05 + i * 0.21, k = i % 2 ? 1 : 1.06; audio.tone(1396 * k, 0.09, 0.9, 'sine', t, 0.002); audio.tone(2794 * k * 1.01, 0.05, 0.5, 'sine', t, 0.002); audio.tone(4310 * k, 0.026, 0.22, 'sine', t, 0.001); }
    if (!s.halt && s.until > 16) say(s, 'early', 'Nobody here. Wait until you see a platform.');
  };
  const good = async (s: Scene) => {
    const n = await g.ask('Santa', 'Have you been good?', ['Mostly', 'Yes', 'No'], 'Say nothing'); if (n === null || !s.trip) { if (s.trip) talk(g, 'Santa', 'I will write down "thinking about it".', NICK); return; }
    told.good = ['mostly', 'yes', 'no'][n]; talk(g, 'Santa', ['That is what Armitage said.', 'All year? I will have somebody look into that.', 'Good. The honest ones save me an hour.'][n], NICK);
  };
  /** A candy cane for the collar, at every stop, thrown from the sleigh. */
  const stick = () => {
    told.canes = min(6, told.canes + 1); wear();
    audio.play('pop', 0.5); g.hud.say(told.canes < 6 ? `Candy cane ${told.canes} of 6` : 'Six candy canes. The collar is full.', 2.6);
  };
  const wear = () => {
    collar.clear(); const S = new Shape(); for (let i = 0; i < told.canes; i++) { const a = [0.5, -0.5, 0.95, -0.95, 0.12, -0.16][i], T = new Shape(); cane(T, 1); const c = cos(a * 0.35), n = sin(a * 0.35); const G = T.done(), k = S.v; for (let v = 0; v < G.pos.length / 3; v++) { const X = G.pos[v * 3], Y = G.pos[v * 3 + 1], nx = G.nrm[v * 4] / 127, ny = G.nrm[v * 4 + 1] / 127, nz = G.nrm[v * 4 + 2] / 127, o = v * 4, ca = cos(-a), sa = sin(-a), tz = Y * n + X; S.put(0.02 + ca * 0.118 + sa * tz * 0.4 + Y * 0.12, 0.375 + Y * c, -sa * 0.118 + ca * tz, nx * ca, ny, nz, (G.col[o] << 16) | (G.col[o + 1] << 8) | G.col[o + 2], G.col[o + 3]); } for (const q of G.idx) S.idx.push(k + q); }
    if (told.canes) collar.add(rides(S, true)); g.avatar.part('torso').add(collar);
  };

  /** Where the sleigh goes when the lamps are out: up from the car, back over the other platform where one sees it from under the roof, and off. */
  let path: THREE.CatmullRomCurve3 | null = null;
  const plan = (s: Scene) => {
    const q = { x: 0, y: 0, z: 0, a: 0, p: 0 }, L = s.tr.line, h = L.halts[L.halts.length - 1], t0 = h.to + LIFT; L.car(L.pos(t0) + ((s.tr.cars - 1) / 2 - s.tr.flat) * 14.95, q);
    const c = cos(q.a), n = sin(q.a), p = (f: number, r: number, u: number) => new THREE.Vector3(q.x + f * c + r * n, q.y + u, q.z - f * n + r * c), v = L.speed(t0);
    path = new THREE.CatmullRomCurve3([p(0, 0, 0), p(v * 0.9, 0, 0.7), p(v * 1.9 + 3, -3, 6), p(v * 2 + 14, -14, 14), p(v * 2 + 13, -27, 17), p(0, -32, 18), p(-28, -33, 19), p(-58, -36, 26), p(-94, -50, 44), p(-116, -92, 74), p(-105, -200, 118), p(-40, -420, 190)], false, 'centripetal');
  };
  const fly = (s: Scene): boolean => {
    const t = s.gone - LIFT; if (t < 0 || t > FLIGHT) { path = null; return false; }
    if (!path) plan(s);
    const L = path!.getLength(), d = Math.min(L, 4 * t + 0.62 * t * t), u = d / L, a = path!.getPointAt(min(1, u)), b = path!.getPointAt(min(1, u + 6 / L)), o = path!.getPointAt(max(0, u - 5 / L)), yaw = atan2(-(b.z - o.z), b.x - o.x), pitch = atan2(b.y - o.y, hypot(b.x - o.x, b.z - o.z)), k = ease(t / 1.6);
    const f = path!.getPointAt(min(1, u + 14 / L)), bend = Math.atan2(sin(atan2(-(f.z - a.z), f.x - a.x) - yaw), cos(atan2(-(f.z - a.z), f.x - a.x) - yaw));
    sled.matrix.makeRotationFromEuler(e3.set(max(-0.5, min(0.5, -bend * 0.9)) * k, yaw, pitch * 0.8 * k, 'YZX')).setPosition(a.x, a.y, a.z);
    const near = max(0, 1 - hypot(a.x - g.player.x, a.y - g.player.y, a.z - g.player.z) / 210); jingle -= 0; flight.near = near;
    // He sits upright in it, a little ahead of the middle of the way.
    H.set(SEAT.x, FLOOR + SEAT.up - 0.04, -0.34).applyMatrix4(sled.matrix); man.x = H.x; man.y = H.y; man.z = H.z; man.yaw = yaw - PI / 2;
    if (!flown) { flown = true; }
    if (near > 0.3 && Math.random() < 0.35) { H.set(-7 - Math.random() * 2, 1 + Math.random(), (Math.random() - 0.5) * 1.6).applyMatrix4(sled.matrix); g.fx.add(H.x, H.y, H.z, 0, -0.4, 0, 1.6, 0.09, [0xffe9b0, 0xffffff, 0xffc46a][Math.floor(Math.random() * 3)], 0.8, -0.03, 0.6); }
    return true;
  };
  const flight = { near: 0 };

  const pose = (t: number): Pose => {
    // Hands on his knees, unless one of them has something better to do.
    const w = waving, h = hatOn, r = side > 0, bob = 0.012 * sin(t * 1.7), P: Pose = { hip: [-0.05, 0.52, 0], lean: -0.05 + 0.03 * sin(t * 0.8), hands: [[0.3, 0.68 + bob, 0.19], [0.31, 0.68 - bob, -0.19]], palm: [[0, -1, -0.1], [0, -1, 0.1]], tips: [[1, -0.2, -0.25], [1, -0.2, 0.25]], grip: [0.3, 0.3], hold: [1, 1], seat: true, feet: [[0.43, 0.08, 0.17], [0.43, 0.08, -0.17]], toe: [0, 0], out: [0.3, 0.3], knee: [0.3, 0.3], face: look, look: 0.05 + 0.03 * sin(t * 0.6) };
    const arm = (i: 0 | 1, to: V3, k: number, palm: V3, tips: V3) => { if (k <= 0.001) return; const o = P.hands[i], e = ease(k); P.hands[i] = [mix(o[0], to[0], e) + 0.12 * sin(e * PI), mix(o[1], to[1], e), mix(o[2], to[2], e) + (i ? -1 : 1) * 0.12 * sin(e * PI)]; if (e > 0.35) { P.palm![i] = palm; P.tips![i] = tips; } P.hold![i] = abs(e - 0.35) * (e > 0.35 ? 1.54 : 2.8); P.grip![i] = mix(0.3, 0.15, e); };
    const wag = sin(t * 7.5) * 0.16;
    arm(r ? 0 : 1, [0.2, 1.43, (r ? 1 : -1) * (0.36 + wag * 0.5)], w * (1 - (r ? h : 0)), [0.6, 0.1, r ? 0.8 : -0.8], [0, 1, wag * 1.6 * (r ? 1 : -1)]);
    arm(0, [0.1, 1.41 - 0.02 * gust, 0.17], h, [0, -0.9, -0.45], [-0.2, 0.22, -1]);
    const c = toss >= 0 && toss < 1 ? span(toss, 0, 0.75, 0.28) : 0; arm(1, [0.42, 1.2, 0.02], c, [0.3, 1, 0], [1, 0.3, 0]);
    P.chest = [0.0, 0.02 * sin(t * 2.2), 0.05 * h]; return P;
  };
  man.pose = pose;
  if (told.canes) wear();

  return {
    id: 12, root, world, bulbs, tones: TONES, light: 0xffcf92, wave: 0.42, sits: 'Sit',
    free: (x, z) => { const a = abs(z); if (x > DOOR + 0.62) return x > 6.45 ? false : a < 0.3; if (x < -DOOR - 0.55) return false; if (abs(abs(x) - DOOR) < 0.62) return a < 1.1; return a > 0.6 || abs(x) > 2.86; },
    seats: [[SEAT.x, SEAT.z, 0, SEAT.up]],
    does: (s) => (told.bell && !s.halt && s.out === 0 ? { label: 'Ring the bell', act: () => { if (rung < 0 || rung > 1.3) ring(s); } } : null),
    step: (_dt, s) => {
      const T = s.since, k = s.last, on = s.trip!, key = `${s.tr.key}:ask`;
      if (told.run !== s.tr.key) { told.run = s.tr.key; told.stops.clear(); asked = said.has(key); }
      // At every stop one for the collar. The first when one gets on.
      if (s.halt && s.stood > 1.1 && toss < 0 && !told.stops.has(s.halt) && told.canes < 6) { told.stops.add(s.halt); toss = 0; }
      if (s.halt || s.next === '' || g.asks) return;
      const first = on.from === k;
      if (first && T > 8.6) { const d = DAY.format(g.stage.conditions.time), n = d.startsWith('12/') ? Number(d.slice(3)) : 1; say(s, 'hello', n > 24 ? 'The roofs are done. The platforms take until New Year’s.' : n === 24 ? 'Tonight I do the roofs. The platforms come first.' : 'I do the roofs later. Tonight I do the platforms.'); }
      if (first && T > 14.5 && !told.bell) { told.bell = true; talk(g, 'Santa', 'Here. Ring it when you see a platform.', NICK); g.avatar.hold(mine); audio.tone(1396, 0.06, 0.6); g.hud.say(g.hud.how('E rings the bell', 'Ring the bell with its button', 'X rings the bell'), 4); }
      if (!first && T > 9 && !asked && s.until > 14 && k !== 'armitage') { asked = true; said.add(key); void good(s); }
      if (k === 'fullerton') { if (T > 10.5) say(s, 'hat', 'Every night, right here. It has cost me two hats.'); }
      if (s.next === 'armitage' && s.until < 9) say(s, 'armitage', told.good === 'mostly' ? 'There they are. Look at them. Mostly.' : 'Armitage. Ring it twice, they pretend not to see me.');
      if (k === 'armitage') { if (T > 14) say(s, 'wood', 'Plywood. The real ones get carsick.'); if (T > 44) say(s, 'nose', 'The nose is a brake light. Regulations.'); if (s.until < 26) say(s, 'end', 'At Sedgwick I turn the lights off. Do not watch the train. Watch the roofs.'); }
    },
    pose: (dt, s) => {
      // The bell in the right hand, and the hand up when it rings.
      if (!told.bell) return false;
      const A = g.avatar, t = s.trip!, k = rung >= 0 ? span(rung, 0, 1.45, 0.22) : 0;
      if (mine.parent !== A.hand(0)) A.hold(mine);
      if (t.seat >= 0) A.update(dt, 'ride', 0, { pose: SIT }); else A.update(dt, 'stand', 0, { on: s.q });
      A.adjust((p) => { const up = t.seat >= 0 ? -0.42 : 0, h = p.hands[0], w = 0.13 * sin(rung * 15); const rest: V3 = t.seat >= 0 ? [0.3, 0.72, 0.2] : [0.22, 1.02, 0.25]; for (const i of [0, 1, 2] as const) h[i] = mix(h[i], rest[i], 0.9); if (k) { h[0] = mix(h[0], 0.36, k); h[1] = mix(h[1], 1.62 + up + abs(w) * 0.3, k); h[2] = mix(h[2], 0.27 + w, k); } p.bar = [[0.15, 1, k ? w * 4 : 0.1], p.bar?.[1] ?? null]; p.grip = [1, p.grip?.[1] ?? 0.25]; });
      return true;
    },
    update: (dt, s) => {
      const flying = fly(s), over = s.gone > LIFT + FLIGHT, far = s.tr.near > 170 && !flying;
      sled.visible = !over && !far; man.hidden = over || far; root.visible = s.tr.near < 200;
      if (!flying) { sled.matrix.copy(s.m); place(man, s, SEAT.x, -0.34, 0, SEAT.up - 0.04); }
      sled.matrixWorldNeedsUpdate = true;
      // They gallop as long as the wheels turn.
      rock += dt * (flying ? 9 : min(8.5, s.tr.v * 0.62));
      const go = flying ? 1 : ease(s.tr.v / 6);
      DEER.forEach(([x, z], i) => { const f = rock + Math.floor(i / 2) * 1.9 + (i % 2) * PI * 0.8; m4.makeRotationFromEuler(e3.set(flying ? 0 : s.curve * 0.02, 0, 0.085 * go * sin(f))).setPosition(x + 0.02 * go * cos(f), y1 + 0.03 + (0.03 + 0.03 * cos(f)) * go, z); deer.setMatrixAt(i, m4); }); deer.instanceMatrix.needsUpdate = true;
      { const f = rock, a = 0.085 * go * sin(f), p = lamps.points.geometry.attributes.position; p.setXYZ(0, DEER[0][0] + 0.02 * go * cos(f) + NOSE[0] - NOSE[1] * a, y1 + 0.03 + (0.03 + 0.03 * cos(f)) * go + NOSE[1] + NOSE[0] * a, DEER[0][1]); p.needsUpdate = true; }
      lamps.u.uH.value = g.stage.renderer.domElement.height || 800; lamps.u.uOut.value = flying ? 0 : s.out * 1.02; lamps.u.uBig.value = flying ? 1 + 0.9 * ease((s.gone - LIFT) / 5) : 1;
      if (dt <= 0) { people.update(g.stage.camera.position); worn.update(people); return; }
      // The gust at Fullerton: he knows it, and has his hand on the hat two seconds before.
      const w = s.last === 'fullerton' && !s.halt ? s.since : -1; hatOn = span(w, 4.2, 10.4, 0.55); const blow = span(w, 6.6, 9.8, 0.7); if (blow > 0 && gust === 0) audio.hiss(420, 0.6, 0.22, 2.8, 0, 0.9); gust = blow;
      if (blow > 0.05 && s.trip) { audio.loop('wind', 0.1 + 0.3 * blow, 1 + 0.3 * blow); for (let i = 0; i < 2; i++) if (Math.random() < blow * dt * 40) { H.set(7 - Math.random() * 3, FLOOR + 0.2 + Math.random() * 2, (Math.random() - 0.5) * 2.6).applyMatrix4(s.m); const c = cos(s.q.a), n = sin(s.q.a); g.fx.add(H.x, H.y, H.z, c * (s.tr.v - 13), 0.5, -n * (s.tr.v - 13), 0.9, 0.05, 0xffffff, 0.7, 0, 0.3); } }
      boxed.rotation.x = 0; root.position.set(0, 0, 0);
      // The bell, who hears it, and his own hand.
      if (rung >= 0) { rung += dt; if (rung > 11) rung = -1; }
      if (s.halt && !wasHalt && ringing) { ringing = 2; if (s.trip) say(s, `seen${s.halt}`, ['See? Works every time.', 'They do that for no other train.', 'That one is late for something. Waved anyway.'][(rings - 1) % 3]); } wasHalt = s.halt;
      const heard = (rung >= 0 && rung < 7) || (ringing > 0 && (s.halt ? s.stood < 7 : s.until < 16)); if (!heard && ringing) ringing = 0;
      hail?.(heard, dt);
      const greet = !flying && s.out === 0 && (s.halt ? s.stood < 6.5 : s.until < 4.5) || (flying && flight.near > 0.62); side = s.tr.side; waving += ((greet && s.gone < LIFT + 9 ? 1 : 0) - waving) * (1 - Math.exp(-4 * dt));
      // Whom he looks at: the platform, or whoever is with him.
      const dx = s.me.x - SEAT.x, dz = s.me.z + 0.34, to = s.trip && !greet && hypot(dx, dz) < 9 && sin(s.since * 0.45) > -0.35 ? -atan2(dz, max(0.02, dx)) : greet ? -side * 0.9 : 0.12 * sin(s.since * 0.3); look += (max(-1.15, min(1.15, to)) - look) * (1 - Math.exp(-3.5 * dt));
      // A cane on its way.
      if (toss >= 0) {
        toss += dt; const u = (toss - 0.55) / 0.75;
        if (!s.trip) { toss = -1; tossed.visible = false; } else if (u >= 1) { toss = -1; tossed.visible = false; stick(); } else if (u > 0) { tossed.visible = true; const y = s.me.y + (s.trip.seat >= 0 ? 0.9 : 1.35); tossed.position.set(mix(SEAT.x + 0.5, s.me.x, u), mix(FLOOR + 1.55, y, u) + 1.3 * 4 * u * (1 - u) * min(1, hypot(dx, dz) / 4), mix(-0.3, s.me.z, u)); tossed.rotation.set(toss * 5, 0, toss * 11); }
      }
      // Sleigh bells: they follow the wheels and the curves.
      jingle -= dt * (0.6 + go + abs(s.curve) * 0.8);
      const loud = flying ? 0.35 + flight.near : (s.trip ? 0.55 : audio.near(s.q.x, s.q.z, 70)) * (0.25 + 0.75 * go) * (1 - s.out); if (jingle <= 0) { jingle = flying ? 0.36 : 0.62; if (loud > 0.02) for (let i = 0; i < 5; i++) { const f = 3300 + Math.random() * 2600; audio.tone(f, 0.016 * loud, 0.12 + Math.random() * 0.1, 'sine', i * 0.022 + Math.random() * 0.02, 0.001); } }
      people.update(g.stage.camera.position); worn.update(people);
    },
    peek: () => ({ bell: told.bell, canes: told.canes, flying: sled.visible && !man.hidden, y: man.y }),
    left: () => { if (told.bell) { g.avatar.hold(null); } },
    dispose: () => { hail?.(false, 0); people.dispose(); worn.dispose(); lamps.dispose(); if (told.bell && mine.parent) g.avatar.hold(null); mine.geometry.dispose(); deer.geometry.dispose(); (deer.material as THREE.MeshLambertMaterial).map?.dispose(); (deer.material as THREE.Material).dispose(); deer.dispose(); cart.geometry.dispose(); void at; void EDGE_X; },
  };
}
const DAY = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });
/** Seconds after the train has left the last stop at which the sleigh does, and for how long one sees it. */
const LIFT = 2.6, FLIGHT = 30;
const TONES = [0xffc060, 0xff3a26, 0x35d060, 0x3f8cff, 0xffa52e];
/** Set by flatcar.ts: the platform hears the bell. */
let hail: ((on: boolean, dt: number) => void) | null = null;
export const listen = (f: typeof hail) => { hail = f; };
