import * as THREE from 'three';
import { M, PANE } from '../../game/art';
import type { Builder } from '../../game/builder';
import { geometry } from '../../render/models';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { dice, Face, facing, type P3, type Prints, rod, tone, words } from '../shows/kit';
import { goat, INK, oval, PAPER } from './cast';
import { BACK, BOOTH, LOBBY, PASS } from './plan';

type C2 = CanvasRenderingContext2D;
const CREAM = 0xf0dfba, WOOD = 0x5a3320, GOLD = 0xd6a441, NAVY = 0x14233f, RED = 0x8c1f22, TERRA = 0xe9ddc2;
const DOORS = 1.95, H = 3.9, Z0 = 0.3, Z1 = 7.82, UP: P3 = [0, 1, 0], DOWN: P3 = [0, -1, 0];
const SERIF = "Georgia, 'Times New Roman', serif";

/** Posters for films that were never made. */
export const POSTERS: ((c: C2, w: number, h: number) => void)[] = [
  (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f2c14e'); g.addColorStop(0.7, '#e07a3a'); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = '#a5432c'; c.fillRect(-4, h * 0.72, w + 8, h); c.fillStyle = '#c9583a'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(w / 2, h * 0.45); const a = (i / 16) * 6.283; c.lineTo(w / 2 + Math.cos(a) * h, h * 0.45 + Math.sin(a) * h); c.lineTo(w / 2 + Math.cos(a + 0.19) * h, h * 0.45 + Math.sin(a + 0.19) * h); c.globalAlpha = 0.22; c.fill(); } c.globalAlpha = 1; goat(c, { x: w * 0.43, y: h * 0.745, s: w / 250, holds: 'ticket', lx: 0.1, ny: -8 }); words(c, 'THE GOAT', w / 2, h * 0.1, w * 0.9, h * 0.12, '#7a1a20', 900); words(c, 'AT THE GATE', w / 2, h * 0.2, w * 0.86, h * 0.085, '#7a1a20', 900); words(c, 'He had a ticket.', w / 2, h * 0.84, w * 0.8, h * 0.06, '#fdf3dc', 700, SERIF); words(c, 'NOW SHOWING', w / 2, h * 0.93, w * 0.7, h * 0.055, '#f2c14e', 800); },
  (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16325c'); g.addColorStop(1, '#8fb6d0'); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = '#f4f7fa'; c.beginPath(); c.moveTo(0, h * 0.7); c.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.6, h * 0.69); c.quadraticCurveTo(w * 0.85, h * 0.74, w, h * 0.66); c.lineTo(w, h + 4); c.lineTo(0, h + 4); c.fill(); c.strokeStyle = '#e9e4d6'; c.lineWidth = w * 0.022; c.lineCap = 'round'; const X = w * 0.5, Y = h * 0.66, k = w * 0.2; c.beginPath(); for (const [a, b, d, e] of [[-0.9, 0, 0.7, 0], [0.7, 0, 1.1, -1.5], [-0.8, 0, 0.8, 0.9], [0.6, 0, -0.9, 0.9], [-0.8, -0.55, 0.85, -0.55]]) { c.moveTo(X + a * k, Y + b * k); c.lineTo(X + d * k, Y + e * k); } c.stroke(); c.strokeStyle = '#3f9b5c'; c.lineWidth = w * 0.03; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(X + (0.78 + i * 0.1) * k, Y - (0.25 + i * 0.36) * k); c.lineTo(X + (0.2 + i * 0.1) * k, Y - (0.25 + i * 0.36) * k); } c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc((i * 73) % w, (i * 131) % h, 1 + (i % 3) * 0.7, 0, 7); c.fill(); } words(c, 'DIBS', w / 2, h * 0.16, w * 0.86, h * 0.21, '#fdf3dc', 900); words(c, 'a winter western', w / 2, h * 0.3, w * 0.8, h * 0.055, '#dfe9f2', 600, SERIF); words(c, 'One street. One chair.', w / 2, h * 0.9, w * 0.86, h * 0.055, '#16325c', 700, SERIF); },
  (c, w, h) => { c.fillStyle = '#231a33'; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = '#f4d58a'; c.beginPath(); c.arc(w * 0.7, h * 0.26, w * 0.17, 0, 7); c.fill(); c.fillStyle = '#100c1a'; for (let i = 0; i < 9; i++) { const x = i * w * 0.12 - 4, y = h * (0.42 + ((i * 7) % 5) * 0.035); c.fillRect(x, y, w * 0.115, h); c.fillStyle = '#f4d58a'; for (let k = 0; k < 5; k++) if ((i * 3 + k) % 4 < 2) c.fillRect(x + w * 0.03, y + 14 + k * 17, 6, 9); c.fillStyle = '#100c1a'; } c.strokeStyle = '#8a3a2c'; c.lineWidth = 7; c.beginPath(); c.moveTo(-4, h * 0.72); c.lineTo(w + 4, h * 0.6); c.stroke(); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w * (0.08 + i * 0.18), h * (0.71 - i * 0.021)); c.lineTo(w * (0.08 + i * 0.18), h); c.stroke(); } c.save(); c.translate(w * 0.44, h * 0.6); c.rotate(-0.13); c.fillStyle = '#c9ccd2'; c.fillRect(-w * 0.32, -26, w * 0.64, 32); c.fillStyle = '#f7e2a0'; for (let i = 0; i < 6; i++) c.fillRect(-w * 0.29 + i * w * 0.1, -20, w * 0.07, 12); c.restore(); c.fillStyle = '#100c1a'; c.fillRect(-4, h * 0.825, w + 8, h); words(c, 'EXPRESS', w / 2, h * 0.09, w * 0.9, h * 0.13, '#e0523a', 900); words(c, 'IT DID NOT STOP', w / 2, h * 0.88, w * 0.88, h * 0.07, '#f4d58a', 800); words(c, 'eight reels, two transfers', w / 2, h * 0.95, w * 0.8, h * 0.042, '#c9ccd2', 600, SERIF); },
  (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f5f6b'); g.addColorStop(1, '#073038'); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = '#f3e6c4'; c.beginPath(); oval(c, w * 0.5, h * 0.46, w * 0.2, w * 0.24); c.fill(); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); oval(c, w * (0.5 + s * 0.08), h * 0.44, w * 0.035, w * 0.05); c.fill(); } c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(w * 0.5, h * 0.5, w * 0.07, 0.3, 2.84); c.stroke(); c.strokeStyle = '#f3e6c4'; c.lineWidth = w * 0.045; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, k = i % 3; c.beginPath(); c.moveTo(w * (0.5 + s * 0.12), h * (0.55 + k * 0.02)); c.bezierCurveTo(w * (0.5 + s * 0.3), h * (0.6 + k * 0.05), w * (0.5 + s * 0.24), h * (0.74 + k * 0.03), w * (0.5 + s * (0.42 - k * 0.09)), h * (0.72 + k * 0.05)); c.stroke(); } c.fillStyle = PAPER; words(c, 'SOMETHING', w / 2, h * 0.09, w * 0.88, h * 0.09, '#f3e6c4', 900); words(c, 'IN THE LAGOON', w / 2, h * 0.18, w * 0.88, h * 0.07, '#f3e6c4', 900); words(c, 'It wants a swan boat.', w / 2, h * 0.93, w * 0.84, h * 0.05, '#8fd0c8', 600, SERIF); },
];

/** Leaded glass with a harp, for the end wall. */
export function leaded(c: C2, w: number, h: number) {
  c.fillStyle = '#1d1712'; c.fillRect(-4, -4, w + 8, h + 8);
  const r = dice(3), P = ['#d9a441', '#c4552f', '#2f7f86', '#e8d8a0', '#5a8f4a', '#8f2f3f'];
  const cell = (x0: number, y0: number, x1: number, y1: number, k: string) => { c.fillStyle = k; c.fillRect(x0 + 1.5, y0 + 1.5, x1 - x0 - 3, y1 - y0 - 3); };
  for (let i = 0; i < 12; i++) { cell((w * i) / 12, 0, (w * (i + 1)) / 12, h * 0.1, P[i % 2 ? 0 : 1]); cell((w * i) / 12, h * 0.9, (w * (i + 1)) / 12, h, P[i % 2 ? 1 : 0]); }
  for (let j = 0; j < 8; j++) { cell(0, h * (0.1 + j * 0.1), w * 0.08, h * (0.2 + j * 0.1), P[j % 2 ? 2 : 4]); cell(w * 0.92, h * (0.1 + j * 0.1), w, h * (0.2 + j * 0.1), P[j % 2 ? 4 : 2]); }
  for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) cell(w * (0.08 + i * 0.12), h * (0.1 + j * 0.1), w * (0.2 + i * 0.12), h * (0.2 + j * 0.1), ['#e8d8a0', '#dfc98a', '#efe3b8', '#d8c07a'][Math.floor(r() * 4)]);
  c.strokeStyle = '#1d1712'; c.lineWidth = w * 0.055; c.lineCap = 'round'; const y = h * 0.52, harp = () => { c.beginPath(); c.moveTo(w * 0.36, y - h * 0.26); c.bezierCurveTo(w * 0.22, y, w * 0.3, y + h * 0.2, w * 0.5, y + h * 0.24); c.bezierCurveTo(w * 0.7, y + h * 0.2, w * 0.78, y, w * 0.64, y - h * 0.26); c.moveTo(w * 0.33, y - h * 0.14); c.lineTo(w * 0.67, y - h * 0.14); c.moveTo(w * 0.5, y + h * 0.24); c.lineTo(w * 0.5, y + h * 0.32); c.moveTo(w * 0.38, y + h * 0.33); c.lineTo(w * 0.62, y + h * 0.33); c.stroke(); };
  harp(); c.strokeStyle = '#c4552f'; c.lineWidth = w * 0.035; harp(); c.strokeStyle = '#1d1712'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * (0.42 + i * 0.04), y - h * 0.13); c.lineTo(w * (0.42 + i * 0.04), y + h * 0.2); c.stroke(); }
}

/** Entrance under the marquee, ticket booth, lobby with its counter, steps up to the hall. Returns the glass. */
export function lobby(B: Builder, art: Prints, lit: Prints): THREE.Object3D[] {
  const S = B.draw, r = dice(8), pane = new Shape(), W = (x: number, y: number, z: number) => B.world(x, y, z), xe = LOBBY.x1 + 0.35;
  // Terrazzo from the sidewalk up to the doors.
  const step = (x0: number, y0: number, x1: number, y1: number) => { for (let i = 0; i < 6; i++) facing(S, [x0, y0, 0.72 + i * 1.127], [x1, y1, 0.72 + i * 1.127], [x1, y1, 0.72 + (i + 1) * 1.127], [x0, y0, 0.72 + (i + 1) * 1.127], UP, i % 2 ? 0xd8cdb4 : 0xa8443a, M.TILE); B.floors.quad(W(x0, y0, 0.6), W(x1, y1, 0.6), W(x1, y1, 7.6), W(x0, y0, 7.6), 0.3, C.PAVED); };
  step(-0.85, -0.19, 0.5, 0); step(0.5, 0, DOORS, 0);
  const gate = (z: number, d: number) => { const F = d > 0 ? new Face(S, -0.55, 0, z, 1, 0) : new Face(S, DOORS, 0, z, -1, 0), L = DOORS + 0.55; F.rect(0, -0.3, L, 3.2, 0, TERRA); F.bar(0, -0.3, L, 0.5, 0, 0.03, NAVY); const u = d > 0 ? 1.62 : L - 1.62; F.bar(u - 0.62, 0.75, u + 0.62, 2.55, 0, 0.05, GOLD, M.GLOSS); lit.on(F, d > 0 ? P[0] : P[1], u - 0.54, 0.83, u + 0.54, 2.47, 0.06); };
  const P = POSTERS.map((f) => lit.paint(240, 364, f));
  gate(0.75, 1); gate(7.45, -1); B.block([[0.3, 0.3], [DOORS, 0.3], [DOORS, 0.76], [0.3, 0.76]], -0.3, 3.4); B.block([[0.3, 7.44], [DOORS, 7.44], [DOORS, 7.9], [0.3, 7.9]], -0.3, 3.4);
  facing(S, [-0.56, 3.16, 0.7], [DOORS, 3.16, 0.7], [DOORS, 3.16, 7.5], [-0.56, 3.16, 7.5], DOWN, 0xfff6e2);

  // Doors: brass frames, folded back, with glass above.
  const D = new Face(S, DOORS, 0, 0.72, 0, 1), wide: [number, number][] = [[0.95, 3.1], [5.1, 7.25]];
  D.wall(0, 0, 6.76, 3.2, 0, wide.map(([a, b]) => ({ u0: a - 0.72, u1: b - 0.72, v0: 0, v1: 3.05 })), NAVY, 0, 0.14, WOOD); new Face(S, DOORS + 0.14, 0, Z1, 0, -1).wall(0, 0, Z1 - Z0, H, 0, wide.map(([a, b]) => ({ u0: Z1 - b, u1: Z1 - a, v0: 0, v1: 3.05 })), CREAM);
  for (const [a, b] of wide) {
    for (const [u0, v0, u1, v1] of [[a - 0.76, 0, a - 0.68, 3.1], [b - 0.76, 0, b - 0.68, 3.1], [a - 0.72, 2.32, b - 0.72, 2.42], [a - 0.72, 3.03, b - 0.72, 3.12]]) { D.bar(u0, v0, u1, v1, -0.05, 0.05, GOLD, M.GLOSS); D.back(u0, v0, u1, v1, -0.05, GOLD, M.GLOSS); } facing(pane, [DOORS + 0.05, 2.42, a], [DOORS + 0.05, 2.42, b], [DOORS + 0.05, 3.03, b], [DOORS + 0.05, 3.03, a], [-1, 0, 0], 0xffffff);
    for (const [z, q] of [[a + 0.05, 1], [b - 0.05, -1]]) { const x0 = DOORS + 0.16, x1 = x0 + 1.0; for (const x of [x0 + 0.04, x1 - 0.04]) S.box(x, 1.16, z, 0.08, 2.28, 0.05, GOLD, M.GLOSS); for (const y of [0.1, 0.95, 2.24]) S.box((x0 + x1) / 2, y, z, 0.86, y < 0.2 ? 0.2 : 0.08, 0.05, GOLD, M.GLOSS); facing(pane, [x0 + 0.08, 0.2, z], [x1 - 0.08, 0.2, z], [x1 - 0.08, 2.2, z], [x0 + 0.08, 2.2, z], [0, 0, q], 0xffffff); B.block([[x0, z - 0.03], [x1, z - 0.03], [x1, z + 0.03], [x0, z + 0.03]], 0, 2.3); }
    B.block([[DOORS, a], [DOORS + 0.14, a], [DOORS + 0.14, b], [DOORS, b]], 2.35, 4);
  }
  for (const [a, b] of [[0.6, 0.95], [3.1, 5.1], [7.25, 7.6]]) B.block([[DOORS, a], [DOORS + 0.14, a], [DOORS + 0.14, b], [DOORS, b]], -0.2, 4);

  // Ticket booth: half an octagon between the doors.
  {
    const c = BOOTH.z, O: [number, number][] = [[DOORS, c - 0.86], [0.92, c - 0.86], [0.36, c - 0.5], [0.36, c + 0.5], [0.92, c + 0.86], [DOORS, c + 0.86]];
    for (let i = 0; i + 1 < O.length; i++) {
      const [a, b] = [O[i], O[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = new Face(S, a[0], 0, a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l), G = new Face(pane, a[0], 0, a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l), mid = i === 2;
      F.rect(0, -0.1, l, 1.06, 0, NAVY); F.bar(0.1, 0.2, l - 0.1, 0.86, 0, 0.03, RED); F.bar(0.16, 0.26, l - 0.16, 0.8, 0.03, 0.04, tone(RED, 1.25)); F.bar(-0.02, 1.0, l + 0.02, 1.1, 0, 0.1, GOLD, M.GLOSS); F.bar(-0.02, 0.0, l + 0.02, 0.12, 0, 0.04, GOLD, M.GLOSS);
      for (const u of [0, l - 0.07]) { F.bar(u, 1.1, u + 0.07, 2.3, -0.07, 0.01, GOLD, M.GLOSS); F.back(u, 1.1, u + 0.07, 2.3, -0.07, GOLD, M.GLOSS); } F.bar(-0.03, 2.3, l + 0.03, 2.72, -0.1, 0.05, NAVY); F.back(0, 2.3, l, 2.72, -0.1, NAVY); F.bar(-0.04, 2.68, l + 0.04, 2.76, -0.1, 0.09, GOLD, M.GLOSS); G.rect(0.07, mid ? 1.42 : 1.1, l - 0.07, 2.3, -0.03, 0xffffff); if (mid) { F.bar(0.07, 1.4, l - 0.07, 1.44, -0.05, 0, GOLD, M.GLOSS); F.back(0.07, 1.4, l - 0.07, 1.44, -0.05, GOLD, M.GLOSS); }
      if (mid) lit.on(F, lit.paint(300, 100, (q, w, h) => { q.fillStyle = '#14233f'; q.fillRect(-4, -4, w + 8, h + 8); words(q, 'TICKETS', w / 2, h / 2, w * 0.84, h * 0.82, '#ffd76a', 900); }), 0.04, 2.34, l - 0.04, 2.66, 0.055);
      facing(S, [a[0], 1.05, a[1]], [b[0], 1.05, b[1]], [DOORS, 1.05, c], [DOORS, 1.05, c], UP, WOOD); facing(S, [a[0], 2.72, a[1]], [b[0], 2.72, b[1]], [DOORS, 3.0, c], [DOORS, 3.0, c], [-0.2, 1, 0], RED); facing(S, [a[0], 2.32, a[1]], [b[0], 2.32, b[1]], [DOORS, 2.32, c], [DOORS, 2.32, c], DOWN, 0xffe9c0, M.LIT);
    }
    B.block(O, -0.2, 3.0); S.box(0.62, 1.09, c + 0.3, 0.2, 0.06, 0.26, 0x2f3437); S.cyl(0.6, c - 0.28, 1.06, 1.16, 0.09, 0.09, 12, 0xe2574a); S.box(0.62, 1.12, c - 0.02, 0.16, 0.12, 0.2, 0xf4efe2);
  }

  // Lobby: tiled floor with a runner, panelled walls, coffered ceiling.
  const x0 = DOORS + 0.14, xs = 13.1, xt = 14.35; facing(S, [DOORS, 0, Z0], [xs + 0.1, 0, Z0], [xs + 0.1, 0, Z1], [DOORS, 0, Z1], UP, 0xe6d6b2, M.CHECKER); B.floors.quad(W(x0 - 0.3, 0, Z0 - 0.1), W(xs + 0.2, 0, Z0 - 0.1), W(xs + 0.2, 0, Z1 + 0.1), W(x0 - 0.3, 0, Z1 + 0.1), 0.3, C.PAVED);
  facing(S, [x0 + 0.2, 0.012, 1.1], [xs, 0.012, 1.1], [xs, 0.012, 3.0], [x0 + 0.2, 0.012, 3.0], UP, RED, M.FABRIC); for (const z of [1.16, 2.9]) facing(S, [x0 + 0.2, 0.018, z], [xs, 0.018, z], [xs, 0.018, z + 0.05], [x0 + 0.2, 0.018, z + 0.05], UP, GOLD, M.FABRIC);
  B.stairs(xs, 0, (Z0 + Z1) / 2, xt, BACK, (Z0 + Z1) / 2, Z1 - Z0, 0xd8c8a4, M.STONE, C.PAVED); facing(S, [xt, BACK, Z0], [xe, BACK, Z0], [xe, BACK, Z1], [xt, BACK, Z1], UP, RED, M.FABRIC); B.floors.quad(W(xt - 0.05, BACK, Z0 - 0.1), W(xe + 0.3, BACK, Z0 - 0.1), W(xe + 0.3, BACK, Z1 + 0.1), W(xt - 0.05, BACK, Z1 + 0.1), 0.5, C.PAVED);
  for (const z of [3.95]) { const rail: P3[] = [[xs - 0.35, 0.0, z], [xs - 0.35, 0.95, z], [xs, 0.98, z], [xt, BACK + 0.98, z], [xt + 0.35, BACK + 0.98, z], [xt + 0.35, BACK, z]]; rod(S, rail, 0.025, GOLD, M.GLOSS, 7); B.fence(xs - 0.35, z, xt + 0.35, z, 0, BACK + 1); }
  for (const [z, d] of [[Z0, 1], [Z1, -1]]) {
    const F = d > 0 ? new Face(S, x0, 0, z, 1, 0) : new Face(S, xe, 0, z, -1, 0), L = xe - x0, U = (x: number) => (d > 0 ? x - x0 : xe - x);
    F.rect(0, 0, L, H, 0, CREAM); F.bar(0, 0, L, 1.1, 0, 0.03, WOOD, M.BOARDS, 'lr'); F.bar(0, 1.1, L, 1.18, 0, 0.08, tone(WOOD, 1.25), 0, 'lr'); F.bar(0, H - 0.34, L, H - 0.2, 0, 0.1, GOLD, M.GLOSS, 'lr'); F.bar(0, H - 0.2, L, H, 0, 0.18, CREAM, 0, 'lr');
    for (let x = 3.2; x < 16; x += 2.55) { if (d > 0 && x > 15) continue; /* two doors there, see walk/set.ts */ const u = U(x); F.bar(u - 0.16, 1.18, u + 0.16, H - 0.34, 0, 0.07, tone(CREAM, 0.94)); F.bar(u - 0.2, H - 0.62, u + 0.2, H - 0.34, 0, 0.12, GOLD, M.GLOSS); const q = F.p(u, 0, 0.2); S.tube([[q[0], 2.2, z + d * 0.07], [q[0], 2.12, q[2]], [q[0], 2.26, q[2]]], [0.018, 0.018, 0.05], 6, GOLD, M.GLOSS); S.ball(q[0], 2.4, q[2], 0.08, 0.12, 0.08, 9, 0xffe0a0, M.LIT); }
  }
  // Posters on the quiet side.
  { const F = new Face(S, 0, 0, Z0, 1, 0); [[4.47, 0], [7.02, 1], [9.57, 2], [12.12, 3]].forEach(([x, i]) => { F.bar(x - 0.62, 1.3, x + 0.62, 3.0, 0, 0.05, GOLD, M.GLOSS); lit.on(F, P[i], x - 0.53, 1.39, x + 0.53, 2.91, 0.06); }); }
  // Ceiling.
  const top = (a: number, b: number) => facing(S, [a, H, Z0], [b, H, Z0], [b, H, Z1], [a, H, Z1], DOWN, 0xfff2d6); top(x0 - 0.1, xe); for (let x = 3.2; x < 16.5; x += 2.55) S.box(x, H - 0.09, (Z0 + Z1) / 2, 0.24, 0.18, Z1 - Z0, tone(CREAM, 0.92)); S.box((x0 + xe) / 2, H - 0.07, (Z0 + Z1) / 2, xe - x0, 0.14, 0.22, tone(CREAM, 0.92)); B.block([[DOORS, 0], [xe, 0], [xe, 8.1], [DOORS, 8.1]], H, H + 0.3);
  for (const x of [5.75, 10.85]) { const z = 4.06; rod(S, [[x, H, z], [x, 3.25, z]], 0.02, GOLD, M.GLOSS); S.tube(Array.from({ length: 17 }, (_, i) => [x + Math.cos((i / 16) * 6.283) * 0.5, 3.05, z + Math.sin((i / 16) * 6.283) * 0.5]), Array(17).fill(0.025), 6, GOLD, M.GLOSS, false); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, px = x + Math.cos(a) * 0.5, pz = z + Math.sin(a) * 0.5; S.beam([x, 3.25, z], [px, 3.05, pz], 0.018, GOLD, M.GLOSS); S.ball(px, 3.14, pz, 0.05, 0.075, 0.05, 7, 0xffe6b0, M.LIT); } S.ball(x, 3.0, z, 0.13, 0.16, 0.13, 9, 0xffe6b0, M.LIT); }

  // End wall with the way into the hall and a leaded window.
  { const F = new Face(S, LOBBY.x1, 0, Z0, 0, 1), a = PASS[0] - Z0, b = PASS[1] - Z0, k = 1.85; F.wall(0, BACK, Z1 - Z0, H, 0, [{ u0: a, u1: b, v0: BACK, v1: k, arch: true }], CREAM, 0, 0.4, tone(CREAM, 0.85)); F.ring((a + b) / 2, k, 1.1, 1.28, 0, 0.08, GOLD, M.GLOSS, 0, 0.5, 16); for (const u of [a - 0.18, b]) F.bar(u, BACK, u + 0.18, k, 0, 0.08, GOLD, M.GLOSS);
    // Velvet pulled to both sides of the arch.
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const u = s > 0 ? a + 0.02 + i * 0.075 : b - 0.02 - i * 0.075, q = F.p(u, 0, 0.06 + (i % 2) * 0.05); S.tube([[q[0], BACK + 0.02, q[2]], [q[0], 1.6, q[2] - s * 0.02 * i], [q[0], 2.35, q[2]]], [0.055, 0.04, 0.05], 6, i % 2 ? 0x8c1f22 : 0xa8272b, M.FABRIC); }
    const c = 5.6 - Z0; F.bar(c - 1.2, 1.35, c + 1.2, 3.3, 0, 0.09, GOLD, M.GLOSS); lit.on(F, lit.paint(300, 240, leaded), c - 1.08, 1.45, c + 1.08, 3.2, 0.1); art.on(F, art.paint(300, 52, (q, w, h) => { q.fillStyle = '#8c1f22'; q.fillRect(-4, -4, w + 8, h + 8); words(q, 'AUDITORIUM', w / 2, h / 2, w * 0.86, h * 0.78, '#ffe3a0', 800); }), (a + b) / 2 - 0.75, 3.12, (a + b) / 2 + 0.75, 3.38, 0.1);
    S.box(16.2, BACK + 0.44, 5.6, 0.4, 0.06, 2.0, RED, M.FABRIC); for (const z of [4.8, 6.4]) S.box(16.2, BACK + 0.21, z, 0.34, 0.42, 0.07, WOOD); B.block([[15.98, 4.6], [16.42, 4.6], [16.42, 6.6], [15.98, 6.6]], BACK, BACK + 0.6); }

  // Concession counter: glass front, popcorn, candy. Whoever runs it is inside, watching the goat.
  {
    const a = 5.1, b = 11.3, m = (a + b) / 2, z = 6.1; S.box(m, 0.28, z + 0.33, b - a, 0.56, 0.66, WOOD, M.BOARDS); S.box(m, 1.05, z + 0.33, b - a + 0.08, 0.06, 0.74, 0xe9dcc2, M.GLOSS); for (const x of [a, (a + m) / 2, m, (m + b) / 2, b]) S.box(x, 0.8, z + 0.02, 0.05, 0.5, 0.05, GOLD, M.GLOSS); facing(pane, [a, 0.56, z], [b, 0.56, z], [b, 1.03, z], [a, 1.03, z], [0, 0, -1], 0xffffff); S.box(m, 0.8, z + 0.62, b - a, 0.48, 0.04, 0xfff0cc, M.LIT); S.box(m, 0.78, z + 0.32, b - a - 0.06, 0.02, 0.5, 0xe9dcc2); for (const x of [a, b]) S.box(x, 0.8, z + 0.34, 0.05, 0.48, 0.64, WOOD, M.BOARDS, 'tb');
    B.block([[a - 0.03, z - 0.03], [b + 0.03, z - 0.03], [b + 0.03, z + 0.7], [a - 0.03, z + 0.7]], 0, 1.08); B.block([[a, 7.45], [b, 7.45], [b, Z1], [a, Z1]], 1.2, 2.7); for (const x of [a, b]) { S.box(x, 0.52, 7.3, 0.1, 1.04, 1.05, WOOD, M.BOARDS); B.block([[x - 0.05, 6.75], [x + 0.05, 6.75], [x + 0.05, Z1], [x - 0.05, Z1]], 0, 1.05); }
    for (let i = 0; i < 38; i++) { const x = a + 0.14 + i * 0.16, k = i % 3; for (const [y, zz] of [[0.57, 0.16], [0.8, 0.22]]) { const h = 0.08 + r() * 0.1; S.box(x, y + h / 2, z + zz + r() * 0.1, 0.12, h, 0.1, [0xc4402f, 0xf2c83a, 0x3f7fb0, 0xe08bab, 0x5a8f4a, 0x7a4a2c, 0xf4efe2][Math.floor(r() * 7)], k ? M.GLOSS : 0); } }
    // Popcorn machine.
    const px = 6.0, pz = z + 0.36, py = 1.08; S.box(px, py + 0.09, pz, 0.82, 0.18, 0.6, RED, M.GLOSS); S.box(px, py + 1.02, pz, 0.9, 0.16, 0.68, RED, M.GLOSS); S.box(px, py + 1.14, pz, 0.7, 0.1, 0.5, GOLD, M.GLOSS); for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.box(px + u * 0.38, py + 0.56, pz + v * 0.27, 0.035, 0.78, 0.035, GOLD, M.GLOSS); for (const [p, q, e] of [[[px - 0.38, pz - 0.27], [px + 0.38, pz - 0.27], [0, 0, -1]], [[px - 0.38, pz - 0.27], [px - 0.38, pz + 0.27], [-1, 0, 0]], [[px + 0.38, pz - 0.27], [px + 0.38, pz + 0.27], [1, 0, 0]]] as [number[], number[], P3][]) facing(pane, [p[0], py + 0.18, p[1]], [q[0], py + 0.18, q[1]], [q[0], py + 0.94, q[1]], [p[0], py + 0.94, p[1]], e, 0xffffff);
    S.box(px, py + 0.93, pz, 0.6, 0.015, 0.4, 0xffedc0, M.LIT); S.cyl(px, pz, py + 0.62, py + 0.8, 0.13, 0.11, 10, 0xb9bec0); rod(S, [[px, py + 0.8, pz], [px, py + 0.93, pz]], 0.015, 0x8b9195); for (let i = 0; i < 110; i++) { const u = (r() - 0.5) * 0.68, v = (r() - 0.5) * 0.46, h = 0.26 * (1 - Math.abs(u) * 1.7) * (0.4 + 0.6 * r()); S.box(px + u, py + 0.19 + h, pz + v, 0.035, 0.032, 0.035, r() < 0.5 ? 0xfff3cf : 0xf7dd96, i % 4 ? 0 : M.SIGN); }
    lit.quad(lit.paint(230, 48, (q, w, h) => { q.fillStyle = '#8c1f22'; q.fillRect(-4, -4, w + 8, h + 8); words(q, 'POPCORN', w / 2, h / 2, w * 0.86, h * 0.86, '#ffe3a0', 900); }), [px + 0.42, py + 0.95, pz - 0.345], [px - 0.42, py + 0.95, pz - 0.345], [px - 0.42, py + 1.09, pz - 0.345], [px + 0.42, py + 1.09, pz - 0.345]);
    for (let i = 0; i < 6; i++) { const x = 7.0 + (i % 3) * 0.24, y = 1.08 + Math.floor(i / 3) * 0.0; S.tube([[x, y, z + 0.28 + Math.floor(i / 3) * 0.24], [x, y + 0.24, z + 0.28 + Math.floor(i / 3) * 0.24]], [0.065, 0.09], 8, i % 2 ? 0xf7f5ee : 0xc4402f); }
    S.box(10.3, 1.2, z + 0.4, 0.42, 0.24, 0.4, 0x2f3437); S.box(10.3, 1.36, z + 0.52, 0.36, 0.16, 0.08, GOLD, M.GLOSS);
    // Back wall: mirror, shelves, soda.
    S.box(m, 1.95, Z1 - 0.06, b - a - 0.4, 1.5, 0.06, WOOD); S.box(m, 1.95, Z1 - 0.1, b - a - 0.6, 1.3, 0.02, 0x9fb0b4, M.GLASS); for (const y of [1.35, 1.8, 2.25]) { S.box(m, y, Z1 - 0.2, b - a - 0.6, 0.03, 0.24, GOLD, M.GLOSS); for (let i = 0; i < 26; i++) { const x = a + 0.45 + i * 0.21, h = 0.14 + r() * 0.16; if (r() < 0.8) S.box(x, y + 0.02 + h / 2, Z1 - 0.2, 0.14, h, 0.12, [0xc4402f, 0xf2c83a, 0x3f7fb0, 0xe08bab, 0x5a8f4a, 0xf4efe2][Math.floor(r() * 6)]); } }
    const card = art.paint(260, 120, (q, w, h) => { q.fillStyle = '#fbf4e0'; q.fillRect(-4, -4, w + 8, h + 8); words(q, 'BACK AFTER THE GOAT', w / 2, h * 0.34, w * 0.88, h * 0.3, '#8c1f22', 800); words(q, 'The popcorn has been counted.', w / 2, h * 0.72, w * 0.84, h * 0.19, '#3a2a1c', 600, SERIF); }); S.box(8.6, 1.27, z + 0.3, 0.6, 0.32, 0.03, 0xfbf4e0); art.quad(card, [8.88, 1.13, z + 0.28], [8.32, 1.13, z + 0.28], [8.32, 1.41, z + 0.28], [8.88, 1.41, z + 0.28]);
  }
  const glass = new THREE.Mesh(geometry(pane.done()), PANE);
  glass.renderOrder = 3;
  return [glass];
}
